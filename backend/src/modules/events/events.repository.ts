import {Prisma} from '@prisma/client';
import {prisma} from '../../config/database.js';
export const eventsRepository={
 list:async(where:Prisma.EventWhereInput,skip:number,take:number)=>Promise.all([
  prisma.event.findMany({where,orderBy:{startsAt:'asc'},skip,take}),
  prisma.event.count({where})
 ]),
 findById:(id:string)=>prisma.event.findUnique({where:{id}}),
 create:(data:Prisma.EventCreateInput)=>prisma.event.create({data}),
 update:(id:string,data:Prisma.EventUpdateInput)=>prisma.event.update({where:{id},data}),
 delete:(id:string)=>prisma.event.delete({where:{id}})
};
