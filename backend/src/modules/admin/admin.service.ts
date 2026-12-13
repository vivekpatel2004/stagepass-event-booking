import {adminRepository} from './admin.repository.js';
export const adminService={
 async dashboard(){
  const data=await adminRepository.dashboardData(new Date());
  return {
   metrics:{
    totalEvents:data.events._count._all,
    upcomingEvents:data.upcomingEventCount,
    totalBookings:data.totalBookings,
    ticketsSold:data.confirmedBookings._sum.tickets??0,
    availableSeats:data.events._sum.availableSeats??0
   },
   recentBookings:data.recentBookings.map(b=>({...b,totalPrice:Number(b.totalPrice)})),
   upcomingCapacity:data.upcomingCapacity.map(e=>({...e,ticketPrice:Number(e.ticketPrice)}))
  };
 },
 async listEvents(page:number,limit:number){
  const data=await adminRepository.listEvents(page,limit);
  return {
   events:data.events.map(e=>({...e,ticketPrice:Number(e.ticketPrice)})),
   pagination:{page,limit,total:data.total,totalPages:Math.ceil(data.total/limit)}
  };
 }
};
