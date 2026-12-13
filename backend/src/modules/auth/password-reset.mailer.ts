import nodemailer from 'nodemailer';
import {env} from '../../config/env.js';

export async function sendPasswordResetEmail(to:string,resetUrl:string){
 if(!env.SMTP_HOST){
  console.info(`[StagePass development password-reset link] ${to}: ${resetUrl}`);
  return;
 }
 const transporter=nodemailer.createTransport({
  host:env.SMTP_HOST,port:env.SMTP_PORT,secure:env.SMTP_SECURE==='true',
  ...(env.SMTP_USER?{auth:{user:env.SMTP_USER,pass:env.SMTP_PASSWORD||''}}:{})
 });
 await transporter.sendMail({
  from:env.SMTP_FROM,to,subject:'Reset your StagePass password',
  text:`Use this link to reset your StagePass password. It expires in 30 minutes: ${resetUrl}`,
  html:`<p>We received a request to reset your StagePass password.</p><p><a href="${resetUrl}">Reset password</a></p><p>This link expires in 30 minutes. If you did not request this, you can ignore this email.</p>`
 });
}
