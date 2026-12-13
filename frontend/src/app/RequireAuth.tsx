import type {ReactNode} from 'react';
import {Navigate,useLocation} from 'react-router-dom';
import {useAuthStore} from '../features/auth/auth.store';
import {Spinner} from '../components/ui/Spinner';
export function RequireAuth({children,admin=false}:{children:ReactNode;admin?:boolean}){
 const {user,ready}=useAuthStore(),location=useLocation();
 if(!ready)return <Spinner label="Preparing your StagePass session..."/>;
 if(!user)return <Navigate to="/auth" replace state={{from:location.pathname}}/>;
 if(admin&&user.role!=='ADMIN')return <Navigate to="/" replace/>;
 return <>{children}</>;
}
