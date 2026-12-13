import {apiRequest} from '../../lib/api-client';
import type {Booking} from '../../types/api';
export const bookingsApi={
 mine:()=>apiRequest<{bookings:Booking[]}>('/bookings/me').then(x=>x.bookings),
 create:(eventId:string,tickets:number)=>apiRequest<{booking:Booking}>(`/events/${eventId}/book`,{method:'POST',body:JSON.stringify({tickets})}).then(x=>x.booking),
 cancel:(id:string)=>apiRequest<{booking:Booking}>(`/bookings/${id}/cancel`,{method:'POST'}).then(x=>x.booking)
};
