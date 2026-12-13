import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import {env} from '../../config/env.js';
import {authRepository} from './auth.repository.js';
import {prisma} from '../../config/database.js';
import {badRequest,conflict,unauthorized} from '../../shared/errors/app-error.js';
import {sendPasswordResetEmail} from './password-reset.mailer.js';
import {createRefreshToken,hashToken} from '../../shared/utils/crypto.js';

function issueAccess(user:{id:string;role:string}){
 return jwt.sign({role:user.role},env.JWT_ACCESS_SECRET,{subject:user.id,expiresIn:env.JWT_ACCESS_TTL as jwt.SignOptions['expiresIn']});
}
async function issueRefresh(userId:string){
 const token=createRefreshToken();
 const expiresAt=new Date(Date.now()+env.REFRESH_TOKEN_DAYS*86400000);
 await authRepository.saveRefresh({tokenHash:hashToken(token),userId,expiresAt});
 return token;
}
export const authService={
 async register(input:{name:string;email:string;password:string}){
  const email=input.email.toLowerCase();
  if(await authRepository.findByEmail(email)) throw conflict('An account with this email already exists');
  const passwordHash=await bcrypt.hash(input.password,env.BCRYPT_ROUNDS);
  const user=await authRepository.create({name:input.name,email,passwordHash});
  return {user,accessToken:issueAccess(user),refreshToken:await issueRefresh(user.id)};
 },
 async login(input:{email:string;password:string}){
  const user=await authRepository.findByEmail(input.email.toLowerCase());
  if(!user||!(await bcrypt.compare(input.password,user.passwordHash))) throw unauthorized('Email or password is incorrect');
  const publicUser={id:user.id,name:user.name,email:user.email,role:user.role,createdAt:user.createdAt};
  return {user:publicUser,accessToken:issueAccess(user),refreshToken:await issueRefresh(user.id)};
 },
 async refresh(rawToken:string){
  const record=await authRepository.findRefresh(hashToken(rawToken));
  if(!record||record.revokedAt||record.expiresAt<=new Date()) throw unauthorized('Refresh session expired; please sign in again');
  const revoked=await authRepository.revokeRefresh(record.tokenHash);
  if(revoked.count!==1) throw unauthorized('Refresh session has already been used');
  return {user:{id:record.user.id,name:record.user.name,email:record.user.email,role:record.user.role,createdAt:record.user.createdAt},
    accessToken:issueAccess(record.user),refreshToken:await issueRefresh(record.user.id)};
 },
 async requestPasswordReset(email:string){
  const user=await authRepository.findByEmail(email.toLowerCase());
  if(!user)return;
  await authRepository.invalidatePasswordResets(user.id);
  const rawToken=createRefreshToken();
  await authRepository.createPasswordReset({tokenHash:hashToken(rawToken),userId:user.id,expiresAt:new Date(Date.now()+30*60*1000)});
  const resetUrl=`${env.CLIENT_URL.replace(/\/$/,'')}/auth?resetToken=${encodeURIComponent(rawToken)}`;
  try{await sendPasswordResetEmail(user.email,resetUrl);}catch(error){console.error('Password reset email delivery failed',error);}
 },
 async resetPassword(rawToken:string,password:string){
  const record=await authRepository.findPasswordReset(hashToken(rawToken));
  if(!record||record.usedAt||record.expiresAt<=new Date())throw badRequest('Password reset link is invalid or expired');
  const passwordHash=await bcrypt.hash(password,env.BCRYPT_ROUNDS);
  await prisma.$transaction(async tx=>{
   const consumed=await tx.passwordResetToken.updateMany({where:{id:record.id,usedAt:null,expiresAt:{gt:new Date()}},data:{usedAt:new Date()}});
   if(consumed.count!==1)throw badRequest('Password reset link is invalid or expired');
   await tx.user.update({where:{id:record.userId},data:{passwordHash}});
   await tx.refreshToken.updateMany({where:{userId:record.userId,revokedAt:null},data:{revokedAt:new Date()}});
   await tx.passwordResetToken.updateMany({where:{userId:record.userId,usedAt:null},data:{usedAt:new Date()}});
  });
 },
 async logout(rawToken?:string){if(rawToken) await authRepository.revokeRefresh(hashToken(rawToken));},
 async me(userId:string){const user=await authRepository.findById(userId);if(!user) throw unauthorized();return user;}
};
