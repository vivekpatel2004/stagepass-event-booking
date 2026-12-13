import {apiRequest} from '../../lib/api-client';
import type {Event,EventFilters} from '../../types/api';
export type EventSearchResponse={events:Event[];pagination:{page:number;limit:number;total:number;totalPages:number}};
const params=(filters:EventFilters)=>{const p=new URLSearchParams();Object.entries(filters).forEach(([k,v])=>{if(v!==undefined&&v!==''&&v!=='All')p.set(k,String(v));});return p.toString();};
export const eventsApi={
 search:(filters:EventFilters)=>apiRequest<EventSearchResponse>(`/events/search?${params(filters)}`),
 get:(id:string)=>apiRequest<{event:Event}>(`/events/${id}`).then(x=>x.event),
 adminList:(page=1)=>apiRequest<{events:Event[];pagination:{page:number;limit:number;total:number;totalPages:number}}>(`/admin/events?page=${page}`),
 create:(input:Record<string,unknown>)=>apiRequest<{event:Event}>('/events',{method:'POST',body:JSON.stringify(input)}),
 update:(id:string,input:Record<string,unknown>)=>apiRequest<{event:Event}>(`/events/${id}`,{method:'PUT',body:JSON.stringify(input)}),
 remove:(id:string)=>apiRequest<void>(`/events/${id}`,{method:'DELETE'}),
 addSeats:(id:string,seats:number)=>apiRequest<{event:Event}>(`/events/${id}/add-seats`,{method:'POST',body:JSON.stringify({seats})})
};
