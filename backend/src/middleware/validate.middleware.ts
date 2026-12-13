import type {Request,Response,NextFunction} from 'express';
import type {ZodSchema} from 'zod';
import {badRequest} from '../shared/errors/app-error.js';
export const validate=(schema:ZodSchema)=>(req:Request,res:Response,next:NextFunction)=>{
 const parsed=schema.safeParse({body:req.body,query:req.query,params:req.params});
 if(!parsed.success) return next(badRequest(parsed.error.issues.map(i=>`${i.path.join('.')}: ${i.message}`).join('; ')));
 const data=parsed.data as {body?:unknown;query?:unknown;params?:unknown};
 res.locals.validated=data;
 if(data.body!==undefined) req.body=data.body;
 next();
};
