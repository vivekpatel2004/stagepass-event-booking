import {useState} from 'react';
import {useNavigate,useLocation} from 'react-router-dom';
import {CalendarDays,MapPin,Minus,Plus,CheckCircle2,Ticket} from 'lucide-react';
import type {Event} from '../../../types/api';
import {formatDate,formatMoney} from '../../../lib/format';
import {useAuthStore} from '../../auth/auth.store';
import {useCreateBooking} from '../use-bookings';
import {Modal} from '../../../components/ui/Modal';
import {Button} from '../../../components/ui/Button';
import styles from './BookingModal.module.css';

export function BookingModal({event,onClose}:{event:Event;onClose:()=>void}){
 const [tickets,setTickets]=useState(1),[reference,setReference]=useState('');
 const {user}=useAuthStore(),navigate=useNavigate(),location=useLocation(),booking=useCreateBooking();
 async function confirm(){
  if(!user){onClose();navigate('/auth',{state:{from:location.pathname}});return;}
  try{const result=await booking.mutateAsync({eventId:event.id,tickets});setReference(result.reference);}
  catch{/* Mutation error is rendered below. */}
 }
 return <Modal title={reference?'Booking confirmed':event.name} onClose={onClose}>
  {reference?(
   <div className={styles.success}><span><CheckCircle2 size={30}/></span><h3>Your tickets are reserved.</h3><p>Your booking reference</p><strong>{reference}</strong><div className={styles.successMeta}>{tickets} ticket(s) · {formatMoney(event.ticketPrice*tickets)}</div><Button onClick={()=>{onClose();navigate('/bookings',{state:{bookingReference:reference}});}}>View My Bookings</Button></div>
  ):(
   <div className={styles.body}>
    <div className={styles.eventMeta}><span><MapPin size={15}/>{event.venue}</span><span><CalendarDays size={15}/>{formatDate(event.startsAt)}</span></div>
    <div className={styles.availability}><span>Available seats</span><strong>{event.availableSeats}</strong></div>
    <div className={styles.quantity}><div><b>Number of tickets</b><small>{formatMoney(event.ticketPrice)} per ticket · Whole numbers only</small></div><div className={styles.stepper}><button aria-label="Decrease ticket count" disabled={tickets<=1} onClick={()=>setTickets(v=>Math.max(1,v-1))}><Minus size={14}/></button><strong>{tickets}</strong><button aria-label="Increase ticket count" disabled={tickets>=Math.min(20,event.availableSeats)} onClick={()=>setTickets(v=>Math.min(20,event.availableSeats,v+1))}><Plus size={14}/></button></div></div>
    <div className={styles.total}><span>Total price</span><strong>{formatMoney(event.ticketPrice*tickets)}</strong></div>
    {booking.isError&&<p className={styles.error} role="alert">{booking.error.message}</p>}
    <div className={styles.actions}><Button variant="ghost" onClick={onClose}>Cancel</Button><Button disabled={booking.isPending||tickets<1||tickets>event.availableSeats||new Date(event.startsAt)<=new Date()} onClick={confirm}>{booking.isPending?'Reserving seats...':user?'Confirm booking':'Sign in to book'}</Button></div>
    <p className={styles.note}><Ticket size={14}/> Seats are reserved only after the server confirms your booking.</p>
   </div>
  )}
 </Modal>;
}
