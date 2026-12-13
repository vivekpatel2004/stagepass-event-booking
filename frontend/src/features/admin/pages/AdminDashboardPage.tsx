import {Link} from 'react-router-dom';
import {CalendarDays,Ticket,Armchair,Wallet,ArrowUpRight,Plus} from 'lucide-react';
import {useAdminDashboard} from '../use-admin-dashboard';
import {formatDate,formatMoney} from '../../../lib/format';
import {Spinner} from '../../../components/ui/Spinner';
import styles from './AdminDashboardPage.module.css';
import {AdminLayout} from '../../../components/layout/AdminLayout';
export function AdminDashboardPage(){
 const {data,isLoading,error}=useAdminDashboard();
 if(isLoading)return <AdminLayout><Spinner label="Loading your control room..."/></AdminLayout>;
 if(error||!data)return <AdminLayout><div className="error-state">{(error as Error)?.message||'Dashboard unavailable'}</div></AdminLayout>;
 const m=data.metrics;
 const cards=[{label:'Total events',value:m.totalEvents,icon:CalendarDays},{label:'Upcoming events',value:m.upcomingEvents,icon:CalendarDays},{label:'Total bookings',value:m.totalBookings,icon:Ticket},{label:'Tickets sold',value:m.ticketsSold,icon:Armchair},{label:'Available seats',value:m.availableSeats,icon:Wallet}];
 return <AdminLayout><section className={styles.page}>
  <div className={styles.heading}><div><div className={styles.eyebrow}>CONTROL ROOM</div><h1>Good things are happening.</h1><p>Here's how StagePass is performing today.</p></div><Link to="/admin/events" className={styles.manageLink}><Plus size={16}/> Manage events</Link></div>
  <div className={styles.metrics}>{cards.map(({label,value,icon:Icon})=><article key={label}><span className={styles.icon}><Icon size={18}/></span><small>{label}</small><strong>{value}</strong></article>)}</div>
  <div className={styles.columns}><section className={styles.panel}><header><div><h2>Recent bookings</h2><p>Latest ticket activity</p></div><Ticket size={18}/></header>
   {data.recentBookings.length?data.recentBookings.map(b=><div className={styles.booking} key={b.id}><div><b>{b.user.name}</b><small>{b.event.name} · {b.reference}</small></div><div><strong>{formatMoney(b.totalPrice)}</strong><small>{b.tickets} ticket(s)</small></div></div>):<p className={styles.empty}>No bookings yet.</p>}
  </section><section className={styles.panel}><header><div><h2>Upcoming events</h2><p>Capacity at a glance</p></div><CalendarDays size={18}/></header>
   {data.upcomingCapacity.map(e=><div className={styles.event} key={e.id}><div><b>{e.name}</b><small>{formatDate(e.startsAt)}</small></div><div className={styles.capacity}><strong>{e.availableSeats}/{e.totalSeats}</strong><small>seats left</small><span><i style={{width:`${e.totalSeats?100*e.availableSeats/e.totalSeats:0}%`}}/></span></div></div>)}
   <Link to="/admin/events" className={styles.viewAll}>View event management <ArrowUpRight size={14}/></Link>
  </section></div>
 </section></AdminLayout>;
}
