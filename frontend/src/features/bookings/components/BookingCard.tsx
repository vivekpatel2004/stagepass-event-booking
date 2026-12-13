import {CalendarDays,MapPin,Ticket} from 'lucide-react';
import type {Booking} from '../../../types/api';
import {formatDate,formatMoney} from '../../../lib/format';
import {Button} from '../../../components/ui/Button';
import styles from './BookingCard.module.css';
export function BookingCard({booking,onCancel,busy}:{booking:Booking;onCancel:(id:string)=>void;busy:boolean}){
 const cancellable=booking.status==='CONFIRMED'&&new Date(booking.event.startsAt)>new Date();
 return <article className={styles.card}>
  <div className={styles.body}><div className={styles.reference}>{booking.reference}</div><h3>{booking.event.name}</h3>
   <div className={styles.details}><span><CalendarDays size={14}/>{formatDate(booking.event.startsAt)}</span><span><MapPin size={14}/>{booking.event.venue}</span></div>
   <div className={styles.meta}><span><Ticket size={14}/>{booking.tickets} ticket(s)</span><span>Booked {formatDate(booking.bookedAt)}</span><strong>{formatMoney(booking.totalPrice)}</strong><span className={`${styles.status} ${booking.status==='CANCELLED'?styles.cancelled:cancellable?styles.confirmed:styles.started}`}>{booking.status==='CANCELLED'?'CANCELLED':cancellable?'CONFIRMED':'EVENT STARTED'}</span></div>
  </div>
  {cancellable&&<Button variant="danger" size="sm" disabled={busy} onClick={()=>onCancel(booking.id)}>Cancel booking</Button>}
 </article>;
}
