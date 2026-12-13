import {describe,it,expect} from 'vitest';
import {addSeatsSchema,createEventSchema,searchEventsSchema,updateEventSchema} from './events.schemas.js';
describe('event request validation',()=>{
 it('rejects duplicate-format issues such as too-short event codes',()=>{
  const result=createEventSchema.safeParse({body:{code:'A',name:'Event Name',description:'',venue:'Hall',category:'Concert',startsAt:'2035-01-01T10:00:00Z',ticketPrice:10,totalSeats:10}});
  expect(result.success).toBe(false);
 });
 it('coerces page and price filters',()=>{
  const result=searchEventsSchema.safeParse({query:{page:'2',limit:'10',minPrice:'100'}});
  expect(result.success).toBe(true);
  if(result.success){expect(result.data.query.page).toBe(2);expect(result.data.query.minPrice).toBe(100);}
 });
 it('rejects reversed date and price filter ranges',()=>{
  expect(searchEventsSchema.safeParse({query:{minPrice:'200',maxPrice:'100'}}).success).toBe(false);
  expect(searchEventsSchema.safeParse({query:{dateFrom:'2035-02-01',dateTo:'2035-01-01'}}).success).toBe(false);
 });
 it('requires non-empty event updates and positive whole additional seats',()=>{
  expect(updateEventSchema.safeParse({params:{id:'event-1'},body:{}}).success).toBe(false);
  expect(addSeatsSchema.safeParse({params:{id:'event-1'},body:{seats:'0'}}).success).toBe(false);
  expect(addSeatsSchema.safeParse({params:{id:'event-1'},body:{seats:'1.5'}}).success).toBe(false);
 });
});
