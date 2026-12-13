import {createHash,randomBytes,randomUUID} from 'node:crypto';
export const hashToken=(token:string)=>createHash('sha256').update(token).digest('hex');
export const createRefreshToken=()=>randomBytes(48).toString('base64url');
export const createBookingReference=()=>`SP-${new Date().getUTCFullYear()}-${randomUUID().slice(0,8).toUpperCase()}`;
