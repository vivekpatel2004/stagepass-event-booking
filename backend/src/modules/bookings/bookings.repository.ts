import {prisma} from '../../config/database.js';
export const bookingsRepository={
 forUser:(userId:string)=>prisma.booking.findMany({where:{userId},include:{event:true},orderBy:{bookedAt:'desc'}}),
 findForOwner:(id:string,userId:string)=>prisma.booking.findFirst({where:{id,userId}})
};
