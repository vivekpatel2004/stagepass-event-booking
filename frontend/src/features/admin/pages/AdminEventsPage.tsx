import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {Plus,Pencil,Trash2,Armchair} from 'lucide-react';
import {eventsApi} from '../../events/events.api';
import type {Event} from '../../../types/api';
import {formatDate,formatMoney} from '../../../lib/format';
import {Button} from '../../../components/ui/Button';
import {Modal} from '../../../components/ui/Modal';
import {Spinner} from '../../../components/ui/Spinner';
import {EventFormModal} from '../components/EventFormModal';
import {AddSeatsModal} from '../components/AddSeatsModal';
import styles from './AdminEventsPage.module.css';
import {AdminLayout} from '../../../components/layout/AdminLayout';
export function AdminEventsPage(){
 const [page,setPage]=useState(1);const client=useQueryClient(),{data,isLoading,error}=useQuery({queryKey:['admin','events',page],queryFn:()=>eventsApi.adminList(page)});
 const [editing,setEditing]=useState<Event|null|undefined>(undefined),[seatEvent,setSeatEvent]=useState<Event|null>(null),[deleting,setDeleting]=useState<Event|null>(null),[feedback,setFeedback]=useState('');
 const remove=useMutation({mutationFn:(id:string)=>eventsApi.remove(id),onSuccess:()=>{void client.invalidateQueries({queryKey:['admin']});setDeleting(null);setFeedback('Event deleted successfully.');}});
 if(isLoading)return <AdminLayout><Spinner label="Loading event management..."/></AdminLayout>;
 if(error||!data)return <AdminLayout><div className="error-state">{(error as Error)?.message||'Events unavailable'}</div></AdminLayout>;
 return <AdminLayout><section className={styles.page}>
  <div className={styles.heading}><div><div className={styles.eyebrow}>EVENT OPERATIONS</div><h1>Event management</h1><p>Create, update and manage event capacity.</p></div><Button onClick={()=>setEditing(null)}><Plus size={16}/> Create event</Button></div>
  {feedback&&<div className={styles.feedback} role="status">{feedback}<button onClick={()=>setFeedback('')}>×</button></div>}
  <div className={styles.tableWrap}><table><thead><tr><th>Event</th><th>Event code</th><th>Date & time</th><th>Ticket price</th><th>Available / total</th><th>Actions</th></tr></thead><tbody>
   {data.events.map(e=><tr key={e.id}><td><b>{e.name}</b><small>{e.venue}</small></td><td className={styles.code}>{e.code}</td><td>{formatDate(e.startsAt)}</td><td>{formatMoney(e.ticketPrice)}</td><td>{e.availableSeats} / {e.totalSeats}</td><td><div className={styles.actions}><button title="Edit event" onClick={()=>setEditing(e)}><Pencil size={16}/></button><button title="Add seats" onClick={()=>setSeatEvent(e)}><Armchair size={16}/></button><button title="Delete event" onClick={()=>setDeleting(e)}><Trash2 size={16}/></button></div></td></tr>)}
  </tbody></table>{!data.events.length&&<p className={styles.empty}>No events have been created yet.</p>}
  </div>
  {data.pagination.totalPages>1&&<div className={styles.pagination}><button disabled={page<=1} onClick={()=>setPage(v=>Math.max(1,v-1))}>Previous</button><span>Page {page} of {data.pagination.totalPages}</span><button disabled={page>=data.pagination.totalPages} onClick={()=>setPage(v=>v+1)}>Next</button></div>}
  {editing!==undefined&&<EventFormModal event={editing} onClose={()=>setEditing(undefined)} onSaved={()=>{setEditing(undefined);void client.invalidateQueries({queryKey:['admin']});setFeedback('Event saved successfully.');}}/>}
  {seatEvent&&<AddSeatsModal event={seatEvent} onClose={()=>setSeatEvent(null)} onSaved={()=>{setSeatEvent(null);void client.invalidateQueries({queryKey:['admin']});setFeedback('Event capacity updated.');}}/>}
  {deleting&&<Modal title="Delete event?" onClose={()=>setDeleting(null)}><p className={styles.confirm}>Delete <b>{deleting.name}</b>? Events with booking history cannot be deleted.</p>{remove.isError&&<p className="error-state">{remove.error.message}</p>}<div className={styles.confirmActions}><Button variant="ghost" onClick={()=>setDeleting(null)}>Keep event</Button><Button variant="danger" disabled={remove.isPending} onClick={()=>remove.mutate(deleting.id)}>{remove.isPending?'Deleting...':'Delete event'}</Button></div></Modal>}
 </section></AdminLayout>;
}
