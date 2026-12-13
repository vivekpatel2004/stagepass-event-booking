import {apiRequest} from '../../lib/api-client';
import type {Event} from '../../types/api';
export type RecentBooking={id:string;reference:string;tickets:number;totalPrice:number;status:string;bookedAt:string;user:{name:string;email:string};event:{name:string;startsAt:string;venue:string}};
export type DashboardData={metrics:{totalEvents:number;upcomingEvents:number;totalBookings:number;ticketsSold:number;availableSeats:number};recentBookings:RecentBooking[];upcomingCapacity:Event[]};
export const adminApi={dashboard:()=>apiRequest<DashboardData>('/admin/dashboard')};
