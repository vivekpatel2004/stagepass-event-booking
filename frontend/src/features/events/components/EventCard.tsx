import {CalendarDays,MapPin,ArrowUpRight} from 'lucide-react';
import {Link} from 'react-router-dom';
import type {Event} from '../../../types/api';
import {formatDate,formatMoney,isEventBookable} from '../../../lib/format';
import styles from './EventCard.module.css';
import {Button} from '../../../components/ui/Button';
export function EventCard({event,onBook}:{event:Event;onBook:(event:Event)=>void}){
 const bookable=isEventBookable(event.startsAt,event.availableSeats);
 return <article className={styles.card}>
  <Link to={`/events/${event.id}`} className={styles.imageLink} aria-label={`View ${event.name}`}>
   <img className={styles.image} src={event.imageUrl||'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200'} alt="" loading="lazy"/>
   <span className={styles.category}>{event.category}</span>
   {event.availableSeats>0&&event.availableSeats<25&&<span className={styles.scarcity}>Only {event.availableSeats} left</span>}
  </Link>
  <div className={styles.content}>
   <div className={styles.code}>{event.code}</div><h3><Link to={`/events/${event.id}`}>{event.name}</Link></h3>
   <div className={styles.info}><span><CalendarDays size={15}/>{formatDate(event.startsAt)}</span><span><MapPin size={15}/>{event.venue}</span></div>
   <div className={styles.bottom}><div><strong>{formatMoney(event.ticketPrice)}</strong><small>{event.availableSeats} seats available</small></div><div className={styles.actions}><Link className={styles.details} to={`/events/${event.id}`}>Details <ArrowUpRight size={14}/></Link><Button size="sm" disabled={!bookable} onClick={()=>onBook(event)}>{event.availableSeats===0?'Sold out':bookable?'Book tickets':'Event started'}</Button></div></div>
  </div>
 </article>;
}
