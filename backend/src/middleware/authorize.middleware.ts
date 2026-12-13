import type {Request,Response,NextFunction} from 'express';
import {forbidden,unauthorized} from '../shared/errors/app-error.js';
export function requireAdmin(req:Request,_res:Response,next:NextFunction) {
 if(!req.auth) return next(unauthorized());
 if(req.auth.role!=='ADMIN') return next(forbidden('Administrator access required'));
 next();
}
