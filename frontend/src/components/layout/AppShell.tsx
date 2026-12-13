import {useState} from 'react';
import type {ReactNode} from 'react';
import {Link,NavLink,useNavigate,useLocation} from 'react-router-dom';
import {Menu,X,LogOut,UserRound} from 'lucide-react';
import {useAuthStore} from '../../features/auth/auth.store';
import {authApi} from '../../features/auth/auth.api';
import {queryClient} from '../../lib/query-client';
import styles from './AppShell.module.css';
export function AppShell({children}:{children:ReactNode}){
 const [open,setOpen]=useState(false),{user,clear}=useAuthStore(),navigate=useNavigate(),location=useLocation();
 const adminRoute=location.pathname.startsWith('/admin');
 async function logout(){try{await authApi.logout();}catch{/* Local session is cleared even if the server session is already expired. */}finally{clear();queryClient.clear();navigate('/');setOpen(false);}}
 const nav=<><NavLink to="/" end onClick={()=>setOpen(false)}>Discover</NavLink>{user&&<NavLink to="/bookings" onClick={()=>setOpen(false)}>My bookings</NavLink>}{user?.role==='ADMIN'&&<><NavLink to="/admin" onClick={()=>setOpen(false)}>Dashboard</NavLink><NavLink to="/admin/events" onClick={()=>setOpen(false)}>Manage events</NavLink></>}</>;
 return <div className={styles.shell}>
  <header className={styles.header}><Link to="/" className={styles.brand}><span className={styles.mark}>S</span>stagepass<span className={styles.dot}>.</span></Link>
   <nav className={`${styles.nav} ${open?styles.navOpen:''}`} aria-label="Main navigation"><span className="sr-only">Main navigation</span>{adminRoute?null:nav}</nav>
   <div className={styles.actions}>{user?<><span className={styles.user}><UserRound size={15}/>{user.name}</span><button className={styles.iconButton} onClick={logout} aria-label="Sign out"><LogOut size={17}/></button></>:<Link className={styles.signin} to="/auth">Sign in <span>↗</span></Link>}
    {!adminRoute&&<button className={styles.menuButton} onClick={()=>setOpen(!open)} aria-label="Toggle menu">{open?<X/>:<Menu/>}</button>}
   </div>
  </header>
  <main className={styles.main}>{children}</main>
  <footer className={styles.footer}><Link to="/" className={styles.brand}><span className={styles.mark}>S</span>stagepass<span className={styles.dot}>.</span></Link><span>Make the moment yours.</span><span>© {new Date().getFullYear()} StagePass</span></footer>
 </div>;
}
