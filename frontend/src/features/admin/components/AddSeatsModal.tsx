import {useState} from 'react';
import {useMutation,useQueryClient} from '@tanstack/react-query';
import {eventsApi} from '../../events/events.api';
import type {Event} from '../../../types/api';
import {Modal} from '../../../components/ui/Modal';
import {Button} from '../../../components/ui/Button';
import styles from './AddSeatsModal.module.css';
export function AddSeatsModal({event,onClose,onSaved}:{event:Event;onClose:()=>void;onSaved:()=>void}){
 const client=useQueryClient(),[seats,setSeats]=useState(''),[error,setError]=useState('');
 const mutation=useMutation({mutationFn:()=>eventsApi.addSeats(event.id,Number(seats)),onSuccess:()=>{void client.invalidateQueries({queryKey:['events']});onSaved();},onError:e=>setError(e.message)});
 return <Modal title="Add event capacity" onClose={onClose}><div className={styles.body}><p>Increase available seats for <b>{event.name}</b>.</p><div className={styles.current}>Current availability <strong>{event.availableSeats} / {event.totalSeats}</strong></div><label>Additional seats<input type="number" min="1" max="1000000" step="1" value={seats} onChange={e=>setSeats(e.target.value)} placeholder="e.g. 50"/></label>{error&&<p className={styles.error}>{error}</p>}<div className={styles.actions}><Button variant="ghost" onClick={onClose}>Cancel</Button><Button disabled={!Number.isInteger(Number(seats))||Number(seats)<1||mutation.isPending} onClick={()=>mutation.mutate()}>{mutation.isPending?'Updating...':'Add seats'}</Button></div></div></Modal>;
}
