import {useState} from 'react';
import {useNavigate,useParams,Link,useLocation} from 'react-router-dom';
import {ArrowLeft,CalendarDays,MapPin,Minus,Plus,Ticket,ShieldCheck} from 'lucide-react';
import {useEvent} from '../use-events';
import {useCreateBooking} from '../../bookings/use-bookings';
import {useAuthStore} from '../../auth/auth.store';
import {formatDate,formatMoney,isEventBookable} from '../../../lib/format';
import {Button} from '../../../components/ui/Button';
import {Spinner} from '../../../components/ui/Spinner';
import styles from './EventDetailsPage.module.css';
export function EventDetailsPage(){
 const {id=''}=useParams(),navigate=useNavigate(),location=useLocation(),{data:event,isLoading,error}=useEvent(id),{user}=useAuthStore();
 const [tickets,setTickets]=useState(1),booking=useCreateBooking();
 if(isLoading)return <Spinner label="Loading event details..."/>;
 if(!event)return <div className="error-state">{(error as Error)?.message||'Event not found'}</div>;
 const eventId=event.id,bookable=isEventBookable(event.startsAt,event.availableSeats);
 async function reserve(){if(!user){navigate('/auth',{state:{from:location.pathname}});return;}try{const result=await booking.mutateAsync({eventId,tickets});navigate('/bookings',{state:{bookingReference:result.reference}});}catch{}}
 return <div className={styles.page}>
  <Link to="/" className={styles.back}><ArrowLeft size={16}/> Back to events</Link>
  <div className={styles.layout}>
   <div className={styles.main}><div className={styles.cover}><img src={event.imageUrl||'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1400'} alt={event.name}/><span>{event.category}</span></div><div className={styles.code}>{event.code}</div><h1>{event.name}</h1><p className={styles.description}>{event.description||'Get ready for an unforgettable experience. Join us and make the moment yours.'}</p>
    <div className={styles.facts}><div><CalendarDays/><span><small>DATE & TIME</small><b>{formatDate(event.startsAt)}</b></span></div><div><MapPin/><span><small>VENUE</small><b>{event.venue}</b></span></div><div><Ticket/><span><small>AVAILABILITY</small><b>{event.availableSeats} of {event.totalSeats} seats</b></span></div></div>
   </div>
   <aside className={styles.booking}><div className={styles.eyebrow}>YOUR EXPERIENCE STARTS HERE</div><div className={styles.price}>{formatMoney(event.ticketPrice)} <small>/ ticket</small></div><div className={styles.quantity}><div><b>Tickets</b><small>Up to 20 per booking</small></div><div className={styles.stepper}><button disabled={tickets<=1} onClick={()=>setTickets(v=>Math.max(1,v-1))} aria-label="Decrease tickets"><Minus size={15}/></button><strong>{tickets}</strong><button disabled={tickets>=Math.min(20,event.availableSeats)} onClick={()=>setTickets(v=>Math.min(20,event.availableSeats,v+1))} aria-label="Increase tickets"><Plus size={15}/></button></div></div><div className={styles.total}><span>Total</span><strong>{formatMoney(event.ticketPrice*tickets)}</strong></div>
    <Button className={styles.reserve} disabled={!bookable||booking.isPending} onClick={reserve}>{!bookable?(event.availableSeats===0?'Sold out':'Event has started'):booking.isPending?'Confirming booking':'Book tickets'}</Button>
    {booking.isError&&<p className={styles.error}>{booking.error.message}</p>}
    <p className={styles.secure}><ShieldCheck size={15}/> Seats are confirmed only after successful server processing.</p>
   </aside>
  </div>
 </div>;
}
