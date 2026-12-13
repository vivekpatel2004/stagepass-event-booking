export const MAX_TICKETS_PER_BOOKING=20;
export function isValidTicketCount(tickets:number,availableSeats:number){
 return Number.isInteger(tickets)&&tickets>=1&&tickets<=availableSeats;
}
export function canBookEvent(startsAt:Date,now=new Date()){
 return startsAt.getTime()>now.getTime();
}
export function canCancelBooking(status:'CONFIRMED'|'CANCELLED',startsAt:Date,now=new Date()){
 return status==='CONFIRMED'&&startsAt.getTime()>now.getTime();
}
