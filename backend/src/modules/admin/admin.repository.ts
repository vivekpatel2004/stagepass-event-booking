import {prisma} from '../../config/database.js';
export const adminRepository={
 async dashboardData(now:Date){
  const [events,upcomingEventCount,totalBookings,confirmedBookings,recentBookings,upcomingCapacity]=await Promise.all([
   prisma.event.aggregate({_count:{_all:true},_sum:{totalSeats:true,availableSeats:true}}),
   prisma.event.count({where:{startsAt:{gt:now}}}),
   prisma.booking.count(),
   prisma.booking.aggregate({_sum:{tickets:true},where:{status:'CONFIRMED'}}),
   prisma.booking.findMany({take:4,orderBy:{bookedAt:'desc'},include:{user:{select:{name:true,email:true}},event:{select:{name:true,startsAt:true,venue:true}}}}),
   prisma.event.findMany({where:{startsAt:{gt:now}},orderBy:{startsAt:'asc'},take:6})
  ]);
  return {events,upcomingEventCount,totalBookings,confirmedBookings,recentBookings,upcomingCapacity};
 },
 async listEvents(page:number,limit:number){
  const [events,total]=await Promise.all([
   prisma.event.findMany({orderBy:{startsAt:'desc'},skip:(page-1)*limit,take:limit}),
   prisma.event.count()
  ]);
  return {events,total};
 }
};
