import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {bookingsApi} from './bookings.api';
export const useBookings=()=>useQuery({queryKey:['bookings','me'],queryFn:bookingsApi.mine});
export function useCreateBooking(){const client=useQueryClient();return useMutation({mutationFn:({eventId,tickets}:{eventId:string;tickets:number})=>bookingsApi.create(eventId,tickets),onSuccess:()=>{void client.invalidateQueries({queryKey:['bookings']});void client.invalidateQueries({queryKey:['events']});void client.invalidateQueries({queryKey:['event']});}});}
export function useCancelBooking(){const client=useQueryClient();return useMutation({mutationFn:(id:string)=>bookingsApi.cancel(id),onSuccess:()=>{void client.invalidateQueries({queryKey:['bookings']});void client.invalidateQueries({queryKey:['events']});void client.invalidateQueries({queryKey:['admin']});}});}
