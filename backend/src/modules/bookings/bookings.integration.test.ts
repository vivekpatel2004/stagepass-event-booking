import {beforeAll,afterAll,beforeEach,afterEach,describe,it,expect} from 'vitest';
import {randomUUID} from 'node:crypto';
import bcrypt from 'bcryptjs';
import {prisma} from '../../config/database.js';
import {bookingsService} from './bookings.service.js';
const enabled=Boolean(process.env.TEST_DATABASE_URL);
describe.skipIf(!enabled)('booking database integration',()=>{
 let userId='',eventId='',extraUserIds:string[]=[];
 beforeAll(async()=>{
  await prisma.$connect();
 });
 beforeEach(async()=>{
  extraUserIds=[];
  const unique=randomUUID();
  const user=await prisma.user.create({data:{name:'Test Attendee',email:`attendee-${unique}@example.test`,passwordHash:await bcrypt.hash('test-password-123',10)}});
  const event=await prisma.event.create({data:{code:`TST-${unique}`,name:'Integration Event',description:'Test event',venue:'Test Venue',category:'Concert',startsAt:new Date(Date.now()+86400000),ticketPrice:100,totalSeats:5,availableSeats:5}});
  userId=user.id;eventId=event.id;
 });
 afterEach(async()=>{
  await prisma.booking.deleteMany({where:{eventId}});
  await prisma.event.deleteMany({where:{id:eventId}});
  await prisma.user.deleteMany({where:{id:{in:[userId,...extraUserIds]}}});
 });
 afterAll(async()=>{await prisma.$disconnect();});
 it('creates a booking, snapshots price and decrements available seats',async()=>{
  const booking=await bookingsService.create(userId,eventId,2);
  const event=await prisma.event.findUniqueOrThrow({where:{id:eventId}});
  expect(booking.tickets).toBe(2);expect(booking.totalPrice).toBe(200);expect(event.availableSeats).toBe(3);
  await prisma.event.update({where:{id:eventId},data:{ticketPrice:250}});
  const saved=await prisma.booking.findUniqueOrThrow({where:{id:booking.id}});
  expect(Number(saved.unitPrice)).toBe(100);
  expect(Number(saved.totalPrice)).toBe(200);
 });
 it('does not oversell the last seat when requests race',async()=>{
  await prisma.event.update({where:{id:eventId},data:{availableSeats:1,totalSeats:1}});
  const results=await Promise.allSettled([bookingsService.create(userId,eventId,1),bookingsService.create(userId,eventId,1)]);
  expect(results.filter(r=>r.status==='fulfilled')).toHaveLength(1);
  expect((await prisma.event.findUniqueOrThrow({where:{id:eventId}})).availableSeats).toBe(0);
 });
 it('restores seats once when the owner cancels before event start',async()=>{
  const booking=await bookingsService.create(userId,eventId,2);
  await bookingsService.cancel(userId,booking.id);
  expect((await prisma.event.findUniqueOrThrow({where:{id:eventId}})).availableSeats).toBe(5);
  await expect(bookingsService.cancel(userId,booking.id)).rejects.toThrow(/already been cancelled/i);
 });

 it('does not allow a different attendee to cancel another user booking',async()=>{
  const booking=await bookingsService.create(userId,eventId,1);
  const other=await prisma.user.create({data:{name:'Other Attendee',email:`other-${randomUUID()}@example.test`,passwordHash:await bcrypt.hash('test-password-123',10)}});
  extraUserIds.push(other.id);
  await expect(bookingsService.cancel(other.id,booking.id)).rejects.toThrow(/not found/i);
  expect((await prisma.event.findUniqueOrThrow({where:{id:eventId}})).availableSeats).toBe(4);
 });
 it('rejects booking an event that has already started',async()=>{
  await prisma.event.update({where:{id:eventId},data:{startsAt:new Date(Date.now()-1000)}});
  await expect(bookingsService.create(userId,eventId,1)).rejects.toThrow(/started/i);
  expect((await prisma.event.findUniqueOrThrow({where:{id:eventId}})).availableSeats).toBe(5);
 });
 it('rejects fractional ticket quantities',async()=>{
  await expect(bookingsService.create(userId,eventId,1.5)).rejects.toThrow(/whole number/i);
 });
 it('rejects quantities above the assignment maximum of 20',async()=>{
  await expect(bookingsService.create(userId,eventId,21)).rejects.toThrow(/between 1 and 20/i);
  expect((await prisma.event.findUniqueOrThrow({where:{id:eventId}})).availableSeats).toBe(5);
 });
 it('rejects booking quantities greater than current availability without decrementing seats',async()=>{
  await expect(bookingsService.create(userId,eventId,6)).rejects.toThrow();
  expect((await prisma.event.findUniqueOrThrow({where:{id:eventId}})).availableSeats).toBe(5);
 });
 it('rejects cancellation after the event starts without restoring seats',async()=>{
  const booking=await bookingsService.create(userId,eventId,1);
  await prisma.event.update({where:{id:eventId},data:{startsAt:new Date(Date.now()-1000)}});
  await expect(bookingsService.cancel(userId,booking.id)).rejects.toThrow(/before the event starts/i);
  expect((await prisma.event.findUniqueOrThrow({where:{id:eventId}})).availableSeats).toBe(4);
  expect((await prisma.booking.findUniqueOrThrow({where:{id:booking.id}})).status).toBe('CONFIRMED');
 });
});
