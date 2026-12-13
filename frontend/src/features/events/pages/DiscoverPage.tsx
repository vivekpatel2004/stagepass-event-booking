import {useState} from 'react';
import type {Event} from '../../../types/api';
import {BookingModal} from '../../bookings/components/BookingModal';
import {ArrowRight,CalendarDays,Ticket} from 'lucide-react';
import {useEvents} from '../use-events';
import {EventCard} from '../components/EventCard';
import {EventFilters} from '../components/EventFilters';
import {Spinner} from '../../../components/ui/Spinner';
import {EmptyState} from '../../../components/ui/EmptyState';
import type {EventFilters as Filters} from '../../../types/api';
import styles from './DiscoverPage.module.css';

export function DiscoverPage(){
 const [filters,setFilters]=useState<Filters>({page:1,limit:12}),[selectedEvent,setSelectedEvent]=useState<Event|null>(null);
 const {data,isLoading,isError,error}=useEvents(filters);
 return (
  <div className={styles.page}>
   <section className={styles.hero}>
    <div className={styles.eyebrow}><span/> THE CITY IS YOURS</div>
    <h1>Make room for<br/><em>the extraordinary.</em></h1>
    <p>Find your people. Discover what moves you. Book the moments you'll remember.</p>
    <div className={styles.heroMeta}>
     <span><CalendarDays size={16}/> Curated experiences</span>
     <span><Ticket size={16}/> Instant booking</span>
    </div>
    <div className={styles.heroMark}>LIVE</div>
   </section>
   <section className={styles.heading}>
    <div><div className={styles.eyebrow}>THE LINEUP</div><h2>Upcoming events</h2><p>Good things happen when you show up.</p></div>
    <span className={styles.count}>{data?.pagination.total??0} events</span>
   </section>
   <EventFilters value={filters} onChange={setFilters}/>
   {isLoading&&<Spinner label="Finding your next experience..."/>}
   {isError&&<div className="error-state">{(error as Error).message}</div>}
   {!isLoading&&!isError&&data&&data.events.length>0&&(
    <>
     <div className={styles.grid}>{data.events.map(event=><EventCard key={event.id} event={event} onBook={setSelectedEvent}/>)}</div>
     {data.pagination.totalPages>1&&(
      <div className={styles.pagination}>
       <button disabled={filters.page===1} onClick={()=>setFilters(v=>({...v,page:Math.max(1,(v.page||1)-1)}))}>Previous</button>
       <span>Page {data.pagination.page} of {data.pagination.totalPages}</span>
       <button disabled={data.pagination.page===data.pagination.totalPages} onClick={()=>setFilters(v=>({...v,page:(v.page||1)+1}))}>Next <ArrowRight size={14}/></button>
      </div>
     )}
    </>
   )}
   {!isLoading&&!isError&&data&&data.events.length===0&&<EmptyState title="No events found" message="Try changing your search or filters."/>}
   {selectedEvent&&<BookingModal event={selectedEvent} onClose={()=>setSelectedEvent(null)}/>}
  </div>
 );
}
