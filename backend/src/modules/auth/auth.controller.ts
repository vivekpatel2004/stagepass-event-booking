import type {Response} from 'express';
import {asyncHandler} from '../../shared/utils/async-handler.js';
import {authService} from './auth.service.js';
import {env} from '../../config/env.js';
const cookieOptions=()=>({httpOnly:true,secure:env.COOKIE_SECURE==='true',sameSite:env.COOKIE_SAME_SITE as 'strict'|'lax'|'none',path:'/api/auth',maxAge:env.REFRESH_TOKEN_DAYS*86400000});
const setRefresh=(res:Response,token:string)=>res.cookie('stagepass_refresh',token,cookieOptions());
export const authController={
 forgotPassword:asyncHandler(async(req,res)=>{await authService.requestPasswordReset(req.body.email);res.status(202).json({message:'If an account exists for that email, a password reset link will be sent.'});}),
 resetPassword:asyncHandler(async(req,res)=>{await authService.resetPassword(req.body.token,req.body.password);res.clearCookie('stagepass_refresh',{httpOnly:true,secure:env.COOKIE_SECURE==='true',sameSite:env.COOKIE_SAME_SITE as 'strict'|'lax'|'none',path:'/api/auth'});res.json({message:'Password updated. Sign in with your new password.'});}),
 register:asyncHandler(async(req,res)=>{const result=await authService.register(req.body);setRefresh(res,result.refreshToken);res.status(201).json({user:result.user,accessToken:result.accessToken});}),
 login:asyncHandler(async(req,res)=>{const result=await authService.login(req.body);setRefresh(res,result.refreshToken);res.json({user:result.user,accessToken:result.accessToken});}),
 refresh:asyncHandler(async(req,res)=>{const token=req.cookies?.stagepass_refresh;if(!token) return res.status(401).json({error:{code:'UNAUTHORIZED',message:'Refresh session missing'}});const result=await authService.refresh(token);setRefresh(res,result.refreshToken);res.json({user:result.user,accessToken:result.accessToken});}),
 logout:asyncHandler(async(req,res)=>{await authService.logout(req.cookies?.stagepass_refresh);res.clearCookie('stagepass_refresh',{httpOnly:true,secure:env.COOKIE_SECURE==='true',sameSite:env.COOKIE_SAME_SITE as 'strict'|'lax'|'none',path:'/api/auth'});res.status(204).send();}),
 me:asyncHandler(async(req,res)=>{res.json({user:await authService.me(req.auth!.userId)});})
};
