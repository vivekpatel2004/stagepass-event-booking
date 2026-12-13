import {useQuery} from '@tanstack/react-query';
import {eventsApi} from './events.api';
import type {EventFilters} from '../../types/api';
export const useEvents=(filters:EventFilters)=>useQuery({queryKey:['events',filters],queryFn:()=>eventsApi.search(filters)});
export const useEvent=(id:string)=>useQuery({queryKey:['event',id],queryFn:()=>eventsApi.get(id),enabled:Boolean(id)});
