import {useMemo,useState} from 'react';
import {useLocation,Link} from 'react-router-dom';
import {useBookings,useCancelBooking} from '../use-bookings';
import {BookingCard} from '../components/BookingCard';
import {EmptyState} from '../../../components/ui/EmptyState';
import {Spinner} from '../../../components/ui/Spinner';
import {Button} from '../../../components/ui/Button';
import {Modal} from '../../../components/ui/Modal';
import type {Booking} from '../../../types/api';
import styles from './MyBookingsPage.module.css';
type Tab='All'|'Upcoming'|'Past'|'Cancelled';
export function MyBookingsPage(){
 const [tab,setTab]=useState<Tab>('All'),[pending,setPending]=useState<Booking|null>(null);const location=useLocation();const bookingReference=(location.state as {bookingReference?:string}|null)?.bookingReference;
 const {data:bookings=[],isLoading,error}=useBookings(),cancel=useCancelBooking();
 const filtered=useMemo(()=>bookings.filter(b=>{
  if(tab==='Cancelled')return b.status==='CANCELLED';
  if(b.status==='CANCELLED')return tab==='All';
  const future=new Date(b.event.startsAt)>new Date();
  if(tab==='Upcoming')return future;
  if(tab==='Past')return !future;
  return true;
 }),[bookings,tab]);
 async function confirmCancel(){if(!pending)return;try{await cancel.mutateAsync(pending.id);setPending(null);}catch{/* Mutation error is rendered in the confirmation dialog. */}}
 return <section className={styles.page}>
  {bookingReference&&<div className={styles.confirmedBanner} role="status"><b>Booking confirmed</b><span>Your reference is {bookingReference}</span></div>}<div className={styles.eyebrow}>YOUR STAGEPASS</div><h1>My bookings</h1><p className={styles.subtitle}>Every ticket is a story waiting to happen.</p>
  {!isLoading&&<div className={styles.summary}>
   <article><small>Confirmed bookings</small><strong>{bookings.filter(b=>b.status==='CONFIRMED').length}</strong></article>
   <article><small>Active tickets</small><strong>{bookings.filter(b=>b.status==='CONFIRMED'&&new Date(b.event.startsAt)>new Date()).reduce((sum,b)=>sum+b.tickets,0)}</strong></article>
   <article><small>Cancelled</small><strong>{bookings.filter(b=>b.status==='CANCELLED').length}</strong></article>
  </div>}
  <div className={styles.tabs}>{(['All','Upcoming','Past','Cancelled'] as Tab[]).map(t=><button key={t} className={tab===t?styles.active:undefined} onClick={()=>setTab(t)}>{t}<span>{t==='All'?bookings.length:bookings.filter(b=>t==='Cancelled'?b.status==='CANCELLED':t==='Upcoming'?b.status==='CONFIRMED'&&new Date(b.event.startsAt)>new Date():t==='Past'?b.status==='CONFIRMED'&&new Date(b.event.startsAt)<=new Date():false).length}</span></button>)}</div>
  {isLoading?<Spinner label="Loading your bookings..."/>:error?<div className="error-state">{(error as Error).message}</div>:filtered.length?<div className={styles.list}>{filtered.map(b=><BookingCard key={b.id} booking={b} onCancel={()=>setPending(b)} busy={cancel.isPending&&cancel.variables===b.id}/>)}</div>:<EmptyState title="Nothing here just yet" message={tab==='All'?"You haven't booked an event yet. Explore the lineup and find your next experience.":`No ${tab.toLowerCase()} bookings to show.`} action={<Link to="/">Browse Events</Link>}/>}
  {pending&&<Modal title="Cancel this booking?" onClose={()=>setPending(null)}><p className={styles.confirmText}>Are you sure you want to cancel <b>{pending.reference}</b> for {pending.event.name}? The tickets will be returned to availability.</p>{cancel.isError&&<p className="error-state">{cancel.error.message}</p>}<div className={styles.confirmActions}><Button variant="ghost" onClick={()=>setPending(null)}>Keep booking</Button><Button variant="danger" disabled={cancel.isPending} onClick={confirmCancel}>{cancel.isPending?'Cancelling...':'Cancel booking'}</Button></div></Modal>}
 </section>;
}
