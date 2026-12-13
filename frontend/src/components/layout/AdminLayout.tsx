import type {ReactNode} from 'react';
import {NavLink,Link} from 'react-router-dom';
import {LayoutDashboard,CalendarDays,Store,ReceiptText} from 'lucide-react';
import styles from './AdminLayout.module.css';
export function AdminLayout({children}:{children:ReactNode}){
 return <div className={styles.layout}>
  <aside className={styles.sidebar}>
   <div className={styles.label}>ADMIN PORTAL</div>
   <NavLink to="/admin" end><LayoutDashboard size={17}/>Dashboard</NavLink>
   <NavLink to="/admin/events"><CalendarDays size={17}/>Manage Events</NavLink>
   <NavLink to="/bookings"><ReceiptText size={17}/>My Bookings</NavLink>
   <Link to="/"><Store size={17}/>Public Catalog</Link>
  </aside>
  <div className={styles.content}>{children}</div>
 </div>;
}
