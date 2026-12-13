import type {Request,Response,NextFunction} from 'express';
import jwt from 'jsonwebtoken';
import {env} from '../config/env.js';
import {unauthorized} from '../shared/errors/app-error.js';
export function authenticate(req:Request,_res:Response,next:NextFunction) {
 const header=req.header('authorization');
 if(!header?.startsWith('Bearer ')) return next(unauthorized());
 try {
  const payload=jwt.verify(header.slice(7),env.JWT_ACCESS_SECRET) as jwt.JwtPayload;
  if(typeof payload.sub!=='string'||(payload.role!=='ADMIN'&&payload.role!=='ATTENDEE')) return next(unauthorized());
  req.auth={userId:payload.sub,role:payload.role}; next();
 } catch { next(unauthorized('Access token is invalid or expired')); }
}
