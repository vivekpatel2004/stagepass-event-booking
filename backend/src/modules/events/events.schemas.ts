import {z} from 'zod';
const eventFields={
 code:z.string().trim().min(3).max(32).regex(/^[A-Za-z0-9-]+$/),
 name:z.string().trim().min(3).max(120),
 description:z.string().trim().max(5000).default(''),
 venue:z.string().trim().min(2).max(180),
 category:z.enum(['Concert','Conference','Sports','Theatre','Other']),
 imageUrl:z.union([z.string().url(),z.literal('')]).optional(),
 startsAt:z.coerce.date().refine(d=>d.getTime()>Date.now(),'Event must be in the future'),
 ticketPrice:z.coerce.number().finite().min(0).max(10000000),
 totalSeats:z.coerce.number().int().min(1).max(1000000)
};
export const createEventSchema=z.object({body:z.object(eventFields)});
export const updateEventSchema=z.object({params:z.object({id:z.string().min(1)}),body:z.object({
 code:eventFields.code.optional(),name:eventFields.name.optional(),description:eventFields.description.optional(),
 venue:eventFields.venue.optional(),category:eventFields.category.optional(),imageUrl:eventFields.imageUrl,
 startsAt:z.coerce.date().optional(),ticketPrice:z.coerce.number().finite().min(0).max(10000000).optional(),
 totalSeats:z.coerce.number().int().min(1).max(1000000).optional()
}).refine(v=>Object.keys(v).length>0,'Provide at least one field to update')});
export const idParamSchema=z.object({params:z.object({id:z.string().min(1)})});
export const addSeatsSchema=z.object({params:z.object({id:z.string().min(1)}),body:z.object({seats:z.coerce.number().int().min(1).max(1000000)})});
export const searchEventsSchema=z.object({query:z.object({
 q:z.string().trim().max(120).optional(),category:z.enum(['Concert','Conference','Sports','Theatre','Other']).optional(),
 dateFrom:z.coerce.date().optional(),dateTo:z.coerce.date().optional(),
 minPrice:z.coerce.number().min(0).optional(),maxPrice:z.coerce.number().min(0).optional(),
 page:z.coerce.number().int().min(1).default(1),limit:z.coerce.number().int().min(1).max(50).default(12)
}).refine(v=>v.minPrice===undefined||v.maxPrice===undefined||v.minPrice<=v.maxPrice,'Minimum price cannot exceed maximum price').refine(v=>!v.dateFrom||!v.dateTo||v.dateFrom<=v.dateTo,'Start date cannot be after end date')});
