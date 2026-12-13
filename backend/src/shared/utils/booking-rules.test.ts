import {describe,it,expect} from 'vitest';
import {canBookEvent,canCancelBooking,isValidTicketCount} from './booking-rules.js';
import {bookingsService} from '../../modules/bookings/bookings.service.js';
describe('booking business rules',()=>{
 it('accepts only positive whole ticket counts within availability',()=>{
  expect(isValidTicketCount(1,1)).toBe(true);expect(isValidTicketCount(2,1)).toBe(false);
  expect(isValidTicketCount(1.5,5)).toBe(false);expect(isValidTicketCount(0,5)).toBe(false);
  expect(isValidTicketCount(20,20)).toBe(true);
 });
 it('rejects events that have started',()=>{
  expect(canBookEvent(new Date('2030-01-01'),new Date('2029-01-01'))).toBe(true);
  expect(canBookEvent(new Date('2020-01-01'),new Date('2021-01-01'))).toBe(false);
 });
 it('only allows a confirmed booking to be cancelled before start',()=>{
  const future=new Date('2030-01-01'),past=new Date('2020-01-01'),now=new Date('2025-01-01');
  expect(canCancelBooking('CONFIRMED',future,now)).toBe(true);
  expect(canCancelBooking('CANCELLED',future,now)).toBe(false);
  expect(canCancelBooking('CONFIRMED',past,now)).toBe(false);
 });
 it('enforces the assignment limit of 20 tickets before opening a database transaction',async()=>{
  await expect(bookingsService.create('user-id','event-id',21)).rejects.toMatchObject({statusCode:400});
 });
});
