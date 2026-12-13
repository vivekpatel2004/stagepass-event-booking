import {useState} from 'react';
import {useMutation,useQueryClient} from '@tanstack/react-query';
import {eventsApi} from '../../events/events.api';
import type {Event,EventCategory} from '../../../types/api';
import {Modal} from '../../../components/ui/Modal';
import {Button} from '../../../components/ui/Button';
import styles from './EventFormModal.module.css';
const localDateTime=(iso:string)=>{const d=new Date(iso);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16);};
export function EventFormModal({event,onClose,onSaved}:{event:Event|null;onClose:()=>void;onSaved:()=>void}){
 const client=useQueryClient(),[error,setError]=useState('');
 const save=useMutation({mutationFn:(data:Record<string,unknown>)=>event?eventsApi.update(event.id,data):eventsApi.create(data),onSuccess:()=>{void client.invalidateQueries({queryKey:['events']});onSaved();},onError:e=>setError(e.message)});
 function submit(form:FormData){
  const startsAt=new Date(String(form.get('startsAt')));
  const payload={code:String(form.get('code')).trim().toUpperCase(),name:String(form.get('name')).trim(),description:String(form.get('description')||''),venue:String(form.get('venue')).trim(),category:String(form.get('category')) as EventCategory,imageUrl:String(form.get('imageUrl')||''),startsAt:startsAt.toISOString(),ticketPrice:Number(form.get('ticketPrice')),totalSeats:Number(form.get('totalSeats'))};
  if(!Number.isFinite(startsAt.getTime())||startsAt<=new Date()){setError('Choose a future date and time.');return;}
  if(!Number.isFinite(payload.ticketPrice)||payload.ticketPrice<0||!Number.isInteger(payload.totalSeats)||payload.totalSeats<1){setError('Enter a valid price and whole-number seat capacity.');return;}
  save.mutate(payload);
 }
 return <Modal title={event?'Edit event':'Create event'} onClose={onClose}>
  <form className={styles.form} onSubmit={e=>{e.preventDefault();submit(new FormData(e.currentTarget));}}>
   <label>Event name<input name="name" required minLength={3} maxLength={120} defaultValue={event?.name}/></label>
   <label>Event code<input name="code" required minLength={3} maxLength={32} defaultValue={event?.code} placeholder="CON-2027-01"/></label>
   <label>Category<select name="category" defaultValue={event?.category||'Concert'}>{['Concert','Conference','Sports','Theatre','Other'].map(v=><option key={v}>{v}</option>)}</select></label>
   <label>Venue<input name="venue" required minLength={2} defaultValue={event?.venue}/></label>
   <label>Date & time<input name="startsAt" type="datetime-local" required defaultValue={event?localDateTime(event.startsAt):''}/></label>
   <label>Ticket price (INR)<input name="ticketPrice" type="number" min="0" step="0.01" required defaultValue={event?.ticketPrice}/></label>
   <label>Total seats<input name="totalSeats" type="number" min="1" step="1" required defaultValue={event?.totalSeats}/></label>
   <label>Cover image URL<input name="imageUrl" type="url" defaultValue={event?.imageUrl||''}/></label>
   <label className={styles.full}>Description<textarea name="description" rows={3} maxLength={5000} defaultValue={event?.description}/></label>
   {event&&<p className={styles.hint}>Sold tickets are preserved. Total capacity cannot be reduced below tickets already sold.</p>}
   {error&&<p className={styles.error} role="alert">{error}</p>}
   <div className={styles.actions}><Button type="button" variant="ghost" onClick={onClose}>Discard</Button><Button type="submit" disabled={save.isPending}>{save.isPending?'Saving...':event?'Save changes':'Create event'}</Button></div>
  </form>
 </Modal>;
}
