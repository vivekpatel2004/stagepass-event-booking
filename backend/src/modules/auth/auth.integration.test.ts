import {beforeAll,afterAll,beforeEach,afterEach,describe,it,expect} from 'vitest';
import {randomUUID} from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import {prisma} from '../../config/database.js';
import {app} from '../../app.js';
import {authService} from './auth.service.js';
import {createRefreshToken,hashToken} from '../../shared/utils/crypto.js';
const enabled=Boolean(process.env.TEST_DATABASE_URL);
describe.skipIf(!enabled)('authentication and password-reset database integration',()=>{
 let userId='',userEmail='',extraUserIds:string[]=[];
 beforeAll(async()=>{await prisma.$connect();});
 beforeEach(async()=>{
  extraUserIds=[];
  userEmail=`reset-${randomUUID()}@example.test`;
  const user=await prisma.user.create({data:{name:'Reset Test',email:userEmail,passwordHash:await bcrypt.hash('old-password-123',10)}});
  userId=user.id;
 });
 afterEach(async()=>{
  const userIds=[userId,...extraUserIds];
  await prisma.passwordResetToken.deleteMany({where:{userId:{in:userIds}}});
  await prisma.refreshToken.deleteMany({where:{userId:{in:userIds}}});
  await prisma.user.deleteMany({where:{id:{in:userIds}}});
 });
 afterAll(async()=>{await prisma.$disconnect();});
 it('registers attendees only, issues a verifiable JWT, and sets a secure refresh cookie',async()=>{
  const email=`register-${randomUUID()}@example.test`;
  const response=await request(app).post('/api/auth/register')
   .set('Origin','http://localhost:5173')
   .send({name:'New Attendee',email,password:'new-attendee-password',role:'ADMIN'});
  expect(response.status).toBe(201);
  expect(response.body.user.role).toBe('ATTENDEE');
  const payload=jwt.verify(response.body.accessToken,process.env.JWT_ACCESS_SECRET!) as jwt.JwtPayload;
  expect(payload.sub).toBe(response.body.user.id);
  expect(payload.role).toBe('ATTENDEE');
  expect(response.headers['set-cookie'][0]).toMatch(/stagepass_refresh=.*Path=\/api\/auth.*HttpOnly.*SameSite=Lax/i);
  extraUserIds.push(response.body.user.id);
 });
 it('authenticates with a password and rotates refresh tokens exactly once',async()=>{
  const login=await request(app).post('/api/auth/login')
   .set('Origin','http://localhost:5173')
   .send({email:userEmail,password:'old-password-123'});
  expect(login.status).toBe(200);
  const loginCookie=(login.headers['set-cookie'] as string[])[0]!;
  const oldRefresh=loginCookie.match(/stagepass_refresh=([^;]+)/)![1]!;
  const payload=jwt.verify(login.body.accessToken,process.env.JWT_ACCESS_SECRET!) as jwt.JwtPayload;
  expect(payload.sub).toBe(userId);
  expect(payload.role).toBe('ATTENDEE');

  const refresh=await request(app).post('/api/auth/refresh').set('Origin','http://localhost:5173').set('Cookie',`stagepass_refresh=${oldRefresh}`);
  expect(refresh.status).toBe(200);
  const rotatedCookie=(refresh.headers['set-cookie'] as string[])[0]!;
  const newRefresh=rotatedCookie.match(/stagepass_refresh=([^;]+)/)![1]!;
  expect(newRefresh).not.toBe(oldRefresh);

  const reused=await request(app).post('/api/auth/refresh').set('Origin','http://localhost:5173').set('Cookie',`stagepass_refresh=${oldRefresh}`);
  expect(reused.status).toBe(401);
 });
 it('rejects duplicate registration and incorrect passwords',async()=>{
  const duplicate=await request(app).post('/api/auth/register')
   .set('Origin','http://localhost:5173')
   .send({name:'Duplicate Attendee',email:userEmail,password:'another-password-123'});
  expect(duplicate.status).toBe(409);

  const incorrect=await request(app).post('/api/auth/login')
   .set('Origin','http://localhost:5173')
   .send({email:userEmail,password:'wrong-password-123'});
  expect(incorrect.status).toBe(401);
  expect(incorrect.body.error.code).toBe('UNAUTHORIZED');
  expect(incorrect.headers['set-cookie']).toBeUndefined();
 });
 it('updates the password, consumes the reset token and revokes refresh sessions',async()=>{
  const rawToken=createRefreshToken();
  await prisma.passwordResetToken.create({data:{tokenHash:hashToken(rawToken),userId,expiresAt:new Date(Date.now()+60000)}});
  const refresh=createRefreshToken();
  await prisma.refreshToken.create({data:{tokenHash:hashToken(refresh),userId,expiresAt:new Date(Date.now()+86400000)}});
  await authService.resetPassword(rawToken,'new-password-456');
  const user=await prisma.user.findUniqueOrThrow({where:{id:userId}});
  expect(await bcrypt.compare('new-password-456',user.passwordHash)).toBe(true);
  expect(await prisma.refreshToken.count({where:{userId,revokedAt:{not:null}}})).toBe(1);
  await expect(authService.resetPassword(rawToken,'another-password-789')).rejects.toThrow(/invalid or expired/i);
 });
 it('rejects an expired reset token',async()=>{
  const rawToken=createRefreshToken();
  await prisma.passwordResetToken.create({data:{tokenHash:hashToken(rawToken),userId,expiresAt:new Date(Date.now()-1000)}});
  await expect(authService.resetPassword(rawToken,'new-password-456')).rejects.toThrow(/invalid or expired/i);
 });
 it('does not reveal whether an email address exists when requesting reset',async()=>{
  await expect(authService.requestPasswordReset('not-registered@example.test')).resolves.toBeUndefined();
 });
});
