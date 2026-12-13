import type {Request,Response,NextFunction} from 'express';
import {Prisma} from '@prisma/client';
import {ZodError} from 'zod';
import {AppError} from '../shared/errors/app-error.js';
export function notFoundHandler(_req:Request,res:Response):void {
 res.status(404).json({error:{code:'NOT_FOUND',message:'Route not found'}});
}
export function errorHandler(error:unknown,_req:Request,res:Response,_next:NextFunction):void {
 if(error instanceof AppError){res.status(error.statusCode).json({error:{code:error.code,message:error.message}});return;}
 if(error instanceof ZodError){res.status(400).json({error:{code:'VALIDATION_ERROR',message:error.issues.map(i=>i.message).join('; ')}});return;}
 if(error instanceof Prisma.PrismaClientKnownRequestError){
  if(error.code==='P2002'){res.status(409).json({error:{code:'CONFLICT',message:'A record with this unique value already exists'}});return;}
  if(error.code==='P2025'){res.status(404).json({error:{code:'NOT_FOUND',message:'Record not found'}});return;}
  if(error.code==='P2003'){res.status(409).json({error:{code:'RELATION_CONFLICT',message:'The operation conflicts with related records'}});return;}
 }
 console.error(error);
 res.status(500).json({error:{code:'INTERNAL_ERROR',message:'An unexpected error occurred'}});
}
