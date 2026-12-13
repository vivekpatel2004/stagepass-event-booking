import {useQuery} from '@tanstack/react-query';
import {adminApi} from './admin.api';
export const useAdminDashboard=()=>useQuery({queryKey:['admin','dashboard'],queryFn:adminApi.dashboard});
