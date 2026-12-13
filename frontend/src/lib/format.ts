export const formatMoney=(value:number)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
export const formatDate=(value:string)=>new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value));
export const isEventBookable=(startsAt:string,availableSeats:number,now=new Date())=>new Date(startsAt)>now&&availableSeats>0;
export const bookingTotal=(unitPrice:number,tickets:number)=>unitPrice*tickets;
