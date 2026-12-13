import {apiRequest,tokenStore} from '../../lib/api-client';
import type {User} from '../../types/api';
type AuthResponse={user:User;accessToken:string};
export const authApi={
 async login(input:{email:string;password:string}){const data=await apiRequest<AuthResponse>('/auth/login',{method:'POST',body:JSON.stringify(input)});tokenStore.set(data.accessToken);return data.user;},
 async register(input:{name:string;email:string;password:string}){const data=await apiRequest<AuthResponse>('/auth/register',{method:'POST',body:JSON.stringify(input)});tokenStore.set(data.accessToken);return data.user;},
 async me(){const data=await apiRequest<{user:User}>('/auth/me');return data.user;},
 async requestPasswordReset(email:string){return apiRequest<{message:string}>('/auth/forgot-password',{method:'POST',body:JSON.stringify({email})});},
 async resetPassword(token:string,password:string){return apiRequest<{message:string}>('/auth/reset-password',{method:'POST',body:JSON.stringify({token,password})});},
 async logout(){try{await apiRequest('/auth/logout',{method:'POST'});}finally{tokenStore.set(null);}}
};
