import type {ReactNode} from 'react';
import {Routes,Route} from 'react-router-dom';
import {useSession} from '../features/auth/use-session';
import {AppShell} from '../components/layout/AppShell';
import {RequireAuth} from './RequireAuth';
import {DiscoverPage} from '../features/events/pages/DiscoverPage';
import {EventDetailsPage} from '../features/events/pages/EventDetailsPage';
import {AuthPage} from '../features/auth/pages/AuthPage';
import {MyBookingsPage} from '../features/bookings/pages/MyBookingsPage';
import {AdminDashboardPage} from '../features/admin/pages/AdminDashboardPage';
import {AdminEventsPage} from '../features/admin/pages/AdminEventsPage';
function SessionBootstrap({children}:{children:ReactNode}){useSession();return <>{children}</>;}
export default function App(){
 return <SessionBootstrap><AppShell><Routes>
  <Route path="/" element={<DiscoverPage/>}/>
  <Route path="/events/:id" element={<EventDetailsPage/>}/>
  <Route path="/auth" element={<AuthPage/>}/>
  <Route path="/bookings" element={<RequireAuth><MyBookingsPage/></RequireAuth>}/>
  <Route path="/admin" element={<RequireAuth admin><AdminDashboardPage/></RequireAuth>}/>
  <Route path="/admin/events" element={<RequireAuth admin><AdminEventsPage/></RequireAuth>}/>
  <Route path="*" element={<main className="not-found"><h1>Page not found</h1><a href="/">Return to StagePass</a></main>}/>
 </Routes></AppShell></SessionBootstrap>;
}
