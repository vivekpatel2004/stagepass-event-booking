import {afterAll,afterEach,beforeAll,beforeEach,describe,expect,it} from 'vitest';
import {randomUUID} from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import {prisma} from '../../config/database.js';
import {app} from '../../app.js';

const enabled=Boolean(process.env.TEST_DATABASE_URL);
const secret=process.env.JWT_ACCESS_SECRET!;
const adminToken=jwt.sign({role:'ADMIN'},secret,{subject:'test-admin',expiresIn:'5m'});
const attendeeToken=jwt.sign({role:'ATTENDEE'},secret,{subject:'test-attendee',expiresIn:'5m'});

describe.skipIf(!enabled)('event HTTP/database integration',()=>{
 let eventIds:string[]=[],userIds:string[]=[];

 beforeAll(async()=>{await prisma.$connect();});
 beforeEach(()=>{eventIds=[];userIds=[];});
 afterEach(async()=>{
  await prisma.booking.deleteMany({where:{eventId:{in:eventIds}}});
  await prisma.event.deleteMany({where:{id:{in:eventIds}}});
  await prisma.user.deleteMany({where:{id:{in:userIds}}});
 });
 afterAll(async()=>{await prisma.$disconnect();});

 async function createEvent(overrides:Partial<{
  code:string;name:string;category:string;venue:string;ticketPrice:number;totalSeats:number;availableSeats:number;startsAt:Date
 }>={}){
  const suffix=randomUUID();
  const event=await prisma.event.create({data:{
   code:`EVT-${suffix}`,name:'Integration Event',description:'Integration test fixture',venue:'Test Hall',
   category:'Concert',startsAt:new Date(Date.now()+86400000),ticketPrice:100,totalSeats:8,availableSeats:8,
   ...overrides
  }});
  eventIds.push(event.id);
  return event;
 }

 it('creates, updates, adds seats to, and deletes an event through admin routes',async()=>{
  const created=await request(app).post('/api/events')
   .set('Authorization',`Bearer ${adminToken}`)
   .send({code:' ci-test-01 ',name:'CI Test Event',description:'Created by integration test',venue:'Test Hall',category:'Concert',startsAt:new Date(Date.now()+86400000).toISOString(),ticketPrice:120,totalSeats:10});
  expect(created.status).toBe(201);
  expect(created.body.event.code).toBe('CI-TEST-01');
  const id=created.body.event.id as string;
  eventIds.push(id);

  const updated=await request(app).put(`/api/events/${id}`)
   .set('Authorization',`Bearer ${adminToken}`)
   .send({ticketPrice:150,totalSeats:12});
  expect(updated.status).toBe(200);
  expect(updated.body.event.ticketPrice).toBe(150);
  expect(updated.body.event.availableSeats).toBe(12);

  const expanded=await request(app).post(`/api/events/${id}/add-seats`)
   .set('Authorization',`Bearer ${adminToken}`)
   .send({seats:3});
  expect(expanded.status).toBe(200);
  expect(expanded.body.event.totalSeats).toBe(15);
  expect(expanded.body.event.availableSeats).toBe(15);

  const removed=await request(app).delete(`/api/events/${id}`).set('Authorization',`Bearer ${adminToken}`);
  expect(removed.status).toBe(204);
  expect(await prisma.event.findUnique({where:{id}})).toBeNull();
 });

 it('requires an administrator for event mutations',async()=>{
  const payload={code:'DENIED-01',name:'Denied Event',description:'',venue:'Test Hall',category:'Concert',startsAt:new Date(Date.now()+86400000).toISOString(),ticketPrice:20,totalSeats:5};
  const anonymous=await request(app).post('/api/events').send(payload);
  const attendee=await request(app).post('/api/events').set('Authorization',`Bearer ${attendeeToken}`).send(payload);
  expect(anonymous.status).toBe(401);
  expect(attendee.status).toBe(403);
  expect(await prisma.event.count({where:{code:'DENIED-01'}})).toBe(0);
 });

 it('searches upcoming events by text, category, price, and pagination',async()=>{
  const alpha=await createEvent({name:'Searchable Alpha',category:'Concert',ticketPrice:80});
  await createEvent({name:'Searchable Beta',category:'Concert',ticketPrice:120});
  await createEvent({name:'Searchable Beta Two',category:'Concert',ticketPrice:120});
  await createEvent({name:'Searchable Gamma',category:'Sports',ticketPrice:120});
  await createEvent({name:'Past Searchable',category:'Concert',ticketPrice:120,startsAt:new Date(Date.now()-86400000)});

  const first=await request(app).get('/api/events/search?q=searchable&category=Concert&minPrice=100&maxPrice=150&page=1&limit=1');
  expect(first.status).toBe(200);
  expect(first.body.events).toHaveLength(1);
  expect(first.body.events[0].name).toBe('Searchable Beta');
  expect(first.body.pagination).toMatchObject({page:1,limit:1,total:2,totalPages:2});
  const second=await request(app).get('/api/events/search?q=searchable&category=Concert&minPrice=100&maxPrice=150&page=2&limit=1');
  expect(second.body.events[0].name).toBe('Searchable Beta Two');
  const byCode=await request(app).get(`/api/events/search?q=${encodeURIComponent(alpha.code.toLowerCase())}`);
  expect(byCode.body.events.map((result:{id:string})=>result.id)).toContain(alpha.id);

  const venueMatch=await request(app).get('/api/events?q=Test%20Hall');
  expect(venueMatch.status).toBe(200);
  expect(venueMatch.body.events.length).toBeGreaterThanOrEqual(4);
 });

 it('rejects duplicate event codes and invalid capacity changes',async()=>{
  const event=await createEvent({code:'UNIQUE-CODE',totalSeats:5,availableSeats:3});
  const user=await prisma.user.create({data:{name:'Ticket Holder',email:`holder-${randomUUID()}@example.test`,passwordHash:await bcrypt.hash('test-password-123',10)}});
  userIds.push(user.id);
  await prisma.booking.create({data:{reference:`REF-${randomUUID()}`,userId:user.id,eventId:event.id,tickets:2,unitPrice:100,totalPrice:200}});

  const duplicate=await request(app).post('/api/events')
   .set('Authorization',`Bearer ${adminToken}`)
   .send({code:'UNIQUE-CODE',name:'Duplicate Event',description:'',venue:'Test Hall',category:'Concert',startsAt:new Date(Date.now()+86400000).toISOString(),ticketPrice:10,totalSeats:5});
  expect(duplicate.status).toBe(409);

  const reduced=await request(app).put(`/api/events/${event.id}`)
   .set('Authorization',`Bearer ${adminToken}`)
   .send({totalSeats:1});
  expect(reduced.status).toBe(400);
  expect(reduced.body.error.message).toMatch(/tickets already sold/i);

  const deleted=await request(app).delete(`/api/events/${event.id}`).set('Authorization',`Bearer ${adminToken}`);
  expect(deleted.status).toBe(409);
 });
});
