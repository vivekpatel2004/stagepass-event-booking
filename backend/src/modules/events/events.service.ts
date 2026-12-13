import {Prisma} from '@prisma/client';
import {prisma} from '../../config/database.js';
import {eventsRepository} from './events.repository.js';
import {badRequest,conflict,notFound} from '../../shared/errors/app-error.js';

export type EventInput={code:string;name:string;description:string;venue:string;category:string;imageUrl?:string;startsAt:Date;ticketPrice:number;totalSeats:number};
export const eventsService={
 async search(filters:{q?:string;category?:string;dateFrom?:Date;dateTo?:Date;minPrice?:number;maxPrice?:number;page:number;limit:number}){
  const now=new Date();
  const where:Prisma.EventWhereInput={startsAt:{gt:now}};
  if(filters.category) where.category=filters.category;
  if(filters.q) where.OR=[
   {name:{contains:filters.q,mode:'insensitive'}},
   {venue:{contains:filters.q,mode:'insensitive'}},
   {code:{contains:filters.q,mode:'insensitive'}}
  ];
  if(filters.dateFrom||filters.dateTo){
   const end=filters.dateTo?new Date(filters.dateTo):undefined;
   if(end) end.setUTCHours(23,59,59,999);
   where.startsAt={gt:now,...(filters.dateFrom?{gte:filters.dateFrom}:{}),...(end?{lte:end}:{})};
  }
  if(filters.minPrice!==undefined||filters.maxPrice!==undefined) where.ticketPrice={...(filters.minPrice!==undefined?{gte:filters.minPrice}:{}),...(filters.maxPrice!==undefined?{lte:filters.maxPrice}:{})};
  const [events,total]=await eventsRepository.list(where,(filters.page-1)*filters.limit,filters.limit);
  return {events:events.map(serializeEvent),pagination:{page:filters.page,limit:filters.limit,total,totalPages:Math.ceil(total/filters.limit)}};
 },
 async get(id:string){const event=await eventsRepository.findById(id);if(!event)throw notFound('Event not found');return serializeEvent(event);},
 async create(input:EventInput){
  if(input.startsAt<=new Date()) throw badRequest('Event must be scheduled in the future');
  const normalizedCode=input.code.trim().toUpperCase();
  if(await prisma.event.findUnique({where:{code:normalizedCode}})) throw conflict('Event code already exists');
  const {imageUrl,...rest}=input;
  return serializeEvent(await eventsRepository.create({...rest,code:normalizedCode,availableSeats:input.totalSeats,ticketPrice:new Prisma.Decimal(input.ticketPrice),...(imageUrl?{imageUrl}:{})}));
 },
 async update(id:string,input:Partial<EventInput>){
  return prisma.$transaction(async tx=>{
   // Lock the event row so capacity edits cannot overwrite a concurrent booking decrement.
   await tx.$queryRaw`SELECT "id" FROM "Event" WHERE "id" = ${id} FOR UPDATE`;
   const current=await tx.event.findUnique({where:{id}});
   if(!current)throw notFound('Event not found');
   if(input.startsAt&&input.startsAt<=new Date())throw badRequest('Event must be scheduled in the future');
   const normalizedCode=input.code?.trim().toUpperCase();
   if(normalizedCode&&normalizedCode!==current.code&&await tx.event.findUnique({where:{code:normalizedCode}}))throw conflict('Event code already exists');
   const sold=current.totalSeats-current.availableSeats;
   if(input.totalSeats!==undefined&&input.totalSeats<sold)throw badRequest(`Total seats cannot be less than ${sold} tickets already sold`);
   const update:Prisma.EventUpdateInput={...input,...(normalizedCode?{code:normalizedCode}:{})};
   if(input.ticketPrice!==undefined)update.ticketPrice=new Prisma.Decimal(input.ticketPrice);
   if(input.totalSeats!==undefined)update.availableSeats=input.totalSeats-sold;
   return serializeEvent(await tx.event.update({where:{id},data:update}));
  });
 },
 async addSeats(id:string,seats:number){
  return prisma.$transaction(async tx=>{
   await tx.$queryRaw`SELECT "id" FROM "Event" WHERE "id" = ${id} FOR UPDATE`;
   const event=await tx.event.findUnique({where:{id}});if(!event)throw notFound('Event not found');
   if(event.totalSeats+seats>1000000)throw badRequest('Event capacity cannot exceed 1,000,000 seats');
   const updated=await tx.event.update({where:{id},data:{totalSeats:{increment:seats},availableSeats:{increment:seats}}});
   return serializeEvent(updated);
  });
 },
 async remove(id:string){
  const event=await prisma.event.findUnique({where:{id},include:{_count:{select:{bookings:true}}}});
  if(!event)throw notFound('Event not found');
  if(event._count.bookings>0)throw conflict('Events with booking history cannot be deleted');
  await eventsRepository.delete(id);
 }
};
type EventRecord=Prisma.EventGetPayload<{}>;
function serializeEvent(e:EventRecord){
 return {...e,ticketPrice:Number(e.ticketPrice)};
}
