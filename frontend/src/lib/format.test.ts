import {describe,it,expect} from 'vitest';
import {bookingTotal,isEventBookable} from './format';
describe('display and booking rules',()=>{
 it('calculates ticket totals',()=>expect(bookingTotal(1200,3)).toBe(3600));
 it('blocks sold-out and started events',()=>{
  expect(isEventBookable('2030-01-01T00:00:00Z',0,new Date('2029-01-01'))).toBe(false);
  expect(isEventBookable('2020-01-01T00:00:00Z',10,new Date('2021-01-01'))).toBe(false);
 });
 it('allows a future event with available seats',()=>expect(isEventBookable('2030-01-01T00:00:00Z',1,new Date('2029-01-01'))).toBe(true));
});
