import {api} from './client';
import {stats,activity} from '@/data/mock-data';
const mock=process.env.NEXT_PUBLIC_USE_MOCK_API!=='false';
type DashboardData={stats:typeof stats;activity:typeof activity};
export const dashboardService={async overview():Promise<DashboardData>{if(mock)return {stats,activity};const {data}=await api.get<DashboardData>('/admin/dashboard');return data;}};
