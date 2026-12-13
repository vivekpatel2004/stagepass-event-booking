import type {Request,Response,NextFunction} from 'express';
import {env} from '../config/env.js';
import {forbidden} from '../shared/errors/app-error.js';
const allowed=new Set(env.CORS_ORIGIN.split(',').map(origin=>origin.trim()));
export function requireTrustedOrigin(req:Request,_res:Response,next:NextFunction){
 const origin=req.header('origin');
 if(!origin||allowed.has(origin)){next();return;}
 next(forbidden('Request origin is not allowed'));
}
