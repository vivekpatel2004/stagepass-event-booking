import {z} from 'zod';
export const createBookingSchema=z.object({params:z.object({id:z.string().min(1)}),body:z.object({tickets:z.coerce.number().int().min(1).max(20)})});
export const cancelBookingSchema=z.object({params:z.object({id:z.string().min(1)})});
