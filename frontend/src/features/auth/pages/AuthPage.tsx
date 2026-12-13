import {useEffect,useState} from 'react';
import type {FormEvent} from 'react';
import {useNavigate,useLocation,Link,useSearchParams} from 'react-router-dom';
import {Eye,EyeOff,ArrowRight,Ticket,KeyRound} from 'lucide-react';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {z} from 'zod';
import {authApi} from '../auth.api';
import {tokenStore} from '../../../lib/api-client';
import {useAuthStore} from '../auth.store';
import {Button} from '../../../components/ui/Button';
import styles from './AuthPage.module.css';

const authSchema=z.object({name:z.string().optional(),email:z.string().email(),password:z.string().min(1).max(128)});
type Values={name?:string;email:string;password:string};
type Mode='login'|'register'|'reset'|'new-password';

export function AuthPage(){
 const [searchParams,setSearchParams]=useSearchParams(),resetToken=searchParams.get('resetToken');
 const [mode,setMode]=useState<Mode>(resetToken?'new-password':'login');
 const [showPassword,setShowPassword]=useState(false),[serverError,setServerError]=useState('');
 const [resetEmail,setResetEmail]=useState(''),[resetFeedback,setResetFeedback]=useState('');
 const [resetError,setResetError]=useState(''),[resetBusy,setResetBusy]=useState(false);
 const [newPassword,setNewPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState('');
 const navigate=useNavigate(),location=useLocation(),setUser=useAuthStore(s=>s.setUser),clearUser=useAuthStore(s=>s.clear);
 const form=useForm<Values>({resolver:zodResolver(authSchema),defaultValues:{name:'',email:'',password:''}});
 useEffect(()=>{if(resetToken)setMode('new-password');},[resetToken]);

 async function submit(values:Values){
  setServerError('');
  if(mode==='register'&&(!values.name||values.name.trim().length<2)){setServerError('Please enter your full name (at least 2 characters).');return;}
  if(mode==='register'&&values.password.length<10){setServerError('Password must contain at least 10 characters.');return;}
  try{
   const user=mode==='login'
    ?await authApi.login({email:values.email,password:values.password})
    :await authApi.register({name:values.name!,email:values.email,password:values.password});
   setUser(user);
   const target=(location.state as {from?:string}|null)?.from||'/';
   navigate(target,{replace:true});
  }catch(e){setServerError((e as Error).message);}
 }
 async function requestReset(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setResetError('');setResetFeedback('');setResetBusy(true);
  try{const result=await authApi.requestPasswordReset(resetEmail);setResetFeedback(result.message);}
  catch(error){setResetError((error as Error).message);}
  finally{setResetBusy(false);}
 }
 async function updatePassword(e:FormEvent<HTMLFormElement>){
  e.preventDefault();setResetError('');setResetFeedback('');
  if(!resetToken){setResetError('This password reset link is missing or invalid. Request a new link.');return;}
  if(newPassword.length<10){setResetError('Password must contain at least 10 characters.');return;}
  if(newPassword!==confirmPassword){setResetError('The passwords do not match.');return;}
  setResetBusy(true);
  try{
   const result=await authApi.resetPassword(resetToken,newPassword);
   setResetFeedback(result.message);tokenStore.set(null);clearUser();setMode('login');setSearchParams({}, {replace:true});
   setNewPassword('');setConfirmPassword('');
  }catch(error){setResetError((error as Error).message);}
  finally{setResetBusy(false);}
 }
 const title=mode==='login'?'Good to see you.':mode==='register'?'Your next story starts here.':mode==='reset'?'Reset your password.':'Choose a new password.';
 const intro=mode==='login'?'Sign in to find your next unforgettable moment.':mode==='register'?'Create an account to book the moments that matter.':mode==='reset'?'Enter the email associated with your StagePass account and we will send a password reset link.':'Your reset link is valid for 30 minutes.';
 return <div className={styles.wrap}><section className={styles.card}>
  <div className={styles.brandMark}>{mode==='reset'||mode==='new-password'?<KeyRound size={21}/>:<Ticket size={21}/>}</div>
  <div className={styles.eyebrow}>WELCOME TO STAGEPASS</div>
  <h1>{title}</h1><p className={styles.intro}>{intro}</p>
  {resetFeedback&&<div className={styles.success} role="status">{resetFeedback}</div>}
  {(mode==='login'||mode==='register')&&<>
   <form onSubmit={form.handleSubmit(submit)} noValidate>
    {mode==='register'&&<label>Full name<input autoComplete="name" required minLength={2} {...form.register('name')}/>{form.formState.errors.name&&<small>{form.formState.errors.name.message}</small>}</label>}
    <label>Email address<input type="email" autoComplete="email" placeholder="you@example.com" {...form.register('email')}/>{form.formState.errors.email&&<small>{form.formState.errors.email.message}</small>}</label>
    <label>Password<div className={styles.password}><input type={showPassword?'text':'password'} autoComplete={mode==='login'?'current-password':'new-password'} placeholder={mode==='login'?'Your password':'At least 10 characters'} {...form.register('password')}/><button type="button" onClick={()=>setShowPassword(v=>!v)} aria-label={showPassword?'Hide password':'Show password'}>{showPassword?<EyeOff size={17}/>:<Eye size={17}/>}</button></div>{form.formState.errors.password&&<small>{form.formState.errors.password.message}</small>}</label>
    {mode==='login'&&<button type="button" className={styles.forgot} onClick={()=>{setMode('reset');setResetEmail(form.getValues('email'));setResetFeedback('');setResetError('');}}>Forgot password?</button>}
    {serverError&&<div className={styles.error} role="alert">{serverError}</div>}
    <Button type="submit" disabled={form.formState.isSubmitting} className={styles.submit}>{form.formState.isSubmitting?'Please wait...':mode==='login'?'Sign in':'Create account'} <ArrowRight size={16}/></Button>
   </form>
   <p className={styles.switch}>{mode==='login'?"New to StagePass?":"Already have an account?"} <button onClick={()=>{setMode(v=>v==='login'?'register':'login');form.reset();setServerError('');}}>{mode==='login'?'Create account':'Sign in'}</button></p>
   <p className={styles.note}>Administrator accounts are provisioned securely by the system administrator.</p>
  </>}
  {mode==='reset'&&<form onSubmit={requestReset} className={styles.resetForm}>
   <label>Email address<input type="email" required autoComplete="email" placeholder="you@example.com" value={resetEmail} onChange={e=>setResetEmail(e.target.value)}/></label>
   {resetError&&<div className={styles.error} role="alert">{resetError}</div>}
   <Button type="submit" className={styles.submit} disabled={resetBusy}>{resetBusy?'Sending...':'Send Reset Link'}</Button>
   <button type="button" className={styles.backButton} onClick={()=>{setMode('login');setResetError('');setResetFeedback('');}}>Back to Sign In</button>
  </form>}
  {mode==='new-password'&&<form onSubmit={updatePassword} className={styles.resetForm}>
   <label>New password<input type="password" required minLength={10} autoComplete="new-password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder="At least 10 characters"/></label>
   <label>Confirm new password<input type="password" required minLength={10} autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Enter password again"/></label>
   {resetError&&<div className={styles.error} role="alert">{resetError}</div>}
   <Button type="submit" className={styles.submit} disabled={resetBusy}>{resetBusy?'Updating...':'Update Password'}</Button>
   <button type="button" className={styles.backButton} onClick={()=>{setMode('reset');setSearchParams({}, {replace:true});}}>Request another reset link</button>
  </form>}
  <Link to="/" className={styles.back}>← Back to discovering events</Link>
 </section></div>;
}
