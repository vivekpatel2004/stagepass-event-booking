import {Prisma} from '@prisma/client';
import {prisma} from '../../config/database.js';
import {badRequest,conflict,notFound} from '../../shared/errors/app-error.js';
import {createBookingReference} from '../../shared/utils/crypto.js';
import {canBookEvent,canCancelBooking,isValidTicketCount,MAX_TICKETS_PER_BOOKING} from '../../shared/utils/booking-rules.js';
import {bookingsRepository} from './bookings.repository.js';

export const bookingsService={
 async create(userId:string,eventId:string,tickets:number){
  if(!isValidTicketCount(tickets,MAX_TICKETS_PER_BOOKING))throw badRequest(`Ticket quantity must be a whole number between 1 and ${MAX_TICKETS_PER_BOOKING}`);
  return prisma.$transaction(async tx=>{
   const event=await tx.event.findUnique({where:{id:eventId}});
   if(!event)throw notFound('Event not found');
   const now=new Date();
   if(!canBookEvent(event.startsAt,now))throw conflict('Tickets cannot be booked after an event has started');
   if(!isValidTicketCount(tickets,event.availableSeats))throw conflict('Not enough seats are available');
   const changed=await tx.event.updateMany({where:{id:eventId,startsAt:{gt:now},availableSeats:{gte:tickets}},data:{availableSeats:{decrement:tickets}}});
   if(changed.count!==1)throw conflict('Tickets are no longer available in the requested quantity');
   const unitPrice=new Prisma.Decimal(event.ticketPrice);
   const booking=await tx.booking.create({data:{
    reference:createBookingReference(),userId,eventId,tickets,unitPrice,
    totalPrice:unitPrice.mul(tickets),status:'CONFIRMED'
   },include:{event:true}});
   return serializeBooking(booking);
  });
 },
 async list(userId:string){return (await bookingsRepository.forUser(userId)).map(serializeBooking);},
 async cancel(userId:string,bookingId:string){
  return prisma.$transaction(async tx=>{
   const booking=await tx.booking.findFirst({where:{id:bookingId,userId}});
   if(!booking)throw notFound('Booking not found');
   if(booking.status!=='CONFIRMED')throw conflict('Booking has already been cancelled');
   const event=await tx.event.findUnique({where:{id:booking.eventId}});
   if(!event)throw notFound('Event not found');
   if(!canCancelBooking(booking.status,event.startsAt,new Date()))throw conflict('Bookings can only be cancelled before the event starts');
   const updated=await tx.booking.updateMany({where:{id:bookingId,userId,status:'CONFIRMED'},data:{status:'CANCELLED',cancelledAt:new Date()}});
   if(updated.count!==1)throw conflict('Booking has already been cancelled');
   await tx.event.update({where:{id:booking.eventId},data:{availableSeats:{increment:booking.tickets}}});
   const result=await tx.booking.findUniqueOrThrow({where:{id:bookingId},include:{event:true}});
   return serializeBooking(result);
  });
 }
};
type BookingWithEvent=Prisma.BookingGetPayload<{include:{event:true}}>;
function serializeBooking(b:BookingWithEvent){return {...b,unitPrice:Number(b.unitPrice),totalPrice:Number(b.totalPrice),event:{...b.event,ticketPrice:Number(b.event.ticketPrice)}};}
