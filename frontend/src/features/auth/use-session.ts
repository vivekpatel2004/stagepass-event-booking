import {useEffect} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {initializeSession} from '../../lib/api-client';
import {authApi} from './auth.api';
import {useAuthStore} from './auth.store';
export function useSession(){
 const {setUser,setReady}=useAuthStore(),client=useQueryClient();
 useEffect(()=>{let active=true;const onExpired=()=>{setUser(null);client.clear();};window.addEventListener('stagepass:auth-expired',onExpired);(async()=>{
  try{if(await initializeSession()){const user=await authApi.me();if(active)setUser(user);}}
  catch{if(active)setUser(null);}
  finally{if(active)setReady(true);}
 })();return()=>{active=false;window.removeEventListener('stagepass:auth-expired',onExpired);};},[setUser,setReady,client]);
}
