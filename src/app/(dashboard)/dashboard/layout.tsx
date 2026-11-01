import {DashboardLayout} from '@/components/layout/dashboard-layout';
export default function Layout({children}:{children:React.ReactNode}){return <DashboardLayout title="Admin workspace" subtitle="Manage your trading platform">{children}</DashboardLayout>}
