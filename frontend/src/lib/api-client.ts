const API_URL=(import.meta.env.VITE_API_URL||'http://localhost:4000/api').replace(/\/$/,'');
let accessToken:string|null=null;
let refreshPromise:Promise<boolean>|null=null;
let expirationNotified=false;
export const tokenStore={get:()=>accessToken,set:(token:string|null)=>{accessToken=token;}};

async function refreshAccessToken(notifyOnFailure=true):Promise<boolean>{
 if(!refreshPromise){
  expirationNotified=false;
  refreshPromise=(async()=>{
  try{
   const response=await fetch(`${API_URL}/auth/refresh`,{method:'POST',credentials:'include',headers:{'Content-Type':'application/json'}});
   if(!response.ok){accessToken=null;return false;}
   const data=await response.json() as {accessToken:string};
   accessToken=data.accessToken;return true;
  }catch{
   accessToken=null;return false;
  }finally{refreshPromise=null;}
  })();
 }
 const refreshed=await refreshPromise;
 if(!refreshed&&notifyOnFailure&&!expirationNotified){
  expirationNotified=true;
  window.dispatchEvent(new Event('stagepass:auth-expired'));
 }
 return refreshed;
}

export async function apiRequest<T>(path:string,options:RequestInit={}):Promise<T>{
 const makeRequest=()=>{
  const headers=new Headers(options.headers);
  if(!headers.has('Content-Type'))headers.set('Content-Type','application/json');
  if(accessToken)headers.set('Authorization',`Bearer ${accessToken}`);
  return fetch(`${API_URL}${path}`,{...options,credentials:'include',headers});
 };
 let response=await makeRequest();
 if(response.status===401&&!['/auth/login','/auth/register','/auth/forgot-password','/auth/reset-password','/auth/refresh','/auth/logout'].includes(path)){
  if(await refreshAccessToken())response=await makeRequest();
 }
 if(response.status===204)return undefined as T;
 const data=await response.json().catch(()=>({error:{message:'Unexpected server response'}})) as {error?:{message?:string}};
 if(!response.ok)throw new Error(data?.error?.message||`Request failed (${response.status})`);
 return data as T;
}
export async function initializeSession(){return refreshAccessToken(false);}
