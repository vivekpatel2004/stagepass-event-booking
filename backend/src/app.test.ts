import {describe,it,expect} from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import {app} from './app.js';
describe('StagePass HTTP foundation',()=>{
 it('reports API health',async()=>{const r=await request(app).get('/health');expect(r.status).toBe(200);expect(r.body.status).toBe('ok');});
 it('returns a consistent JSON 404',async()=>{const r=await request(app).get('/api/no-such-route');expect(r.status).toBe(404);expect(r.body.error.code).toBe('NOT_FOUND');});
 it('validates registration before database access',async()=>{const r=await request(app).post('/api/auth/register').set('Origin','http://localhost:5173').send({email:'invalid',password:'short'});expect(r.status).toBe(400);expect(r.body.error.code).toBe('BAD_REQUEST');});
 it('does not allow public requests to use protected booking endpoints',async()=>{const r=await request(app).get('/api/bookings/me');expect(r.status).toBe(401);});
 it('rejects an attendee token from administrator endpoints',async()=>{
  const token=jwt.sign({role:'ATTENDEE'},process.env.JWT_ACCESS_SECRET!,{subject:'attendee-id',expiresIn:'5m'});
  for(const path of ['/api/admin/dashboard','/api/admin/events']){
   const r=await request(app).get(path).set('Authorization',`Bearer ${token}`);
   expect(r.status).toBe(403);
  }
 });
 it('rejects requests with a missing, malformed, or expired access token',async()=>{
  const expired=jwt.sign({role:'ATTENDEE'},process.env.JWT_ACCESS_SECRET!,{subject:'attendee-id',expiresIn:-1});
  for(const authorization of [undefined,'Bearer not-a-jwt',`Bearer ${expired}`]){
   let call=request(app).get('/api/bookings/me');
   if(authorization) call=call.set('Authorization',authorization);
   const r=await call;
   expect(r.status).toBe(401);
   expect(r.body.error.code).toBe('UNAUTHORIZED');
  }
 });
 it('rejects tokens with an unsupported role or an invalid signature',async()=>{
  const unsupported=jwt.sign({role:'OWNER'},process.env.JWT_ACCESS_SECRET!,{subject:'owner-id'});
  const invalidSignature=jwt.sign({role:'ADMIN'},'not-the-configured-secret',{subject:'admin-id'});
  for(const token of [unsupported,invalidSignature]){
   const r=await request(app).get('/api/admin/dashboard').set('Authorization',`Bearer ${token}`);
   expect(r.status).toBe(401);
   expect(r.body.error.code).toBe('UNAUTHORIZED');
  }
 });
 it('rejects booking quantities outside the assignment range before database access',async()=>{
  const token=jwt.sign({role:'ATTENDEE'},process.env.JWT_ACCESS_SECRET!,{subject:'attendee-id',expiresIn:'5m'});
  for(const tickets of [0,1.5,21]){
   const r=await request(app).post('/api/events/event-id/book').set('Authorization',`Bearer ${token}`).send({tickets});
   expect(r.status).toBe(400);
   expect(r.body.error.code).toBe('BAD_REQUEST');
  }
 });
});
