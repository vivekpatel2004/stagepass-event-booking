import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {apiRequest,initializeSession,tokenStore} from './api-client';

describe('API session handling',()=>{
 const onExpired=vi.fn();

 beforeEach(()=>{
  tokenStore.set(null);
  window.addEventListener('stagepass:auth-expired',onExpired);
 });
 afterEach(()=>{
  window.removeEventListener('stagepass:auth-expired',onExpired);
  vi.unstubAllGlobals();
 });

 it('does not expire an already-anonymous session during initial bootstrap',async()=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:false,status:401}));

  await expect(initializeSession()).resolves.toBe(false);

  expect(onExpired).not.toHaveBeenCalled();
 });

 it('announces expiry when a protected API request cannot refresh its token',async()=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue({
   ok:false,
   status:401,
   json:async()=>({error:{message:'Unauthorized'}})
  }));

  await expect(apiRequest('/bookings/me')).rejects.toThrow('Unauthorized');

  expect(onExpired).toHaveBeenCalledTimes(1);
 });
});
