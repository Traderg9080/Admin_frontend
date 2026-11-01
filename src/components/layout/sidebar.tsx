'use client';
import Link from 'next/link';
import {usePathname,useRouter} from 'next/navigation';
import {LayoutDashboard,Users,BookUser,Building2,Trophy,BrainCircuit,ChartNoAxesCombined,LibraryBig,Coins,Layers3,Bitcoin,UsersRound,ChartColumnIncreasing,PanelLeftClose,PanelLeftOpen,X,LogOut} from 'lucide-react';
import {useUIStore} from '@/store/ui-store';
import {authService} from '@/services/api/auth.service';
import {toast} from 'sonner';

const links=[
 {href:'/dashboard',label:'Dashboard Overview',icon:LayoutDashboard},
 {href:'/dashboard/users',label:'User Management',icon:Users},
 {href:'/dashboard/trader-passports',label:'Trader Passports',icon:BookUser},
 {href:'/dashboard/brokers',label:'Broker Management',icon:Building2},
 {href:'/dashboard/prop-firms',label:'Prop Firm Management',icon:Trophy},
 {href:'/dashboard/ai-tools',label:'AI Tool Management',icon:BrainCircuit},
 {href:'/dashboard/market-data',label:'Market Data Management',icon:ChartNoAxesCombined},
 {href:'/dashboard/knowledge-base',label:'AI Knowledge Base',icon:LibraryBig},
 {href:'/dashboard/credits',label:'Credits Management',icon:Coins},
 {href:'/dashboard/subscriptions',label:'Subscription & Plans',icon:Layers3},
 {href:'/dashboard/crypto-payments',label:'Crypto Payments',icon:Bitcoin},
 {href:'/dashboard/sales-leads',label:'Sales & Lead Management',icon:UsersRound},
 {href:'/dashboard/reports',label:'Reports & Analytics',icon:ChartColumnIncreasing},
];
export function Sidebar({mobile=false}:{mobile?:boolean}){
 const router=useRouter(),path=usePathname();
 const {collapsed,setCollapsed,setMobileOpen}=useUIStore();
 async function signOut(){try{await authService.logout();router.replace('/login');router.refresh()}catch(e){toast.error(authService.errorMessage(e))}}
 const compact=collapsed&&!mobile;
 return <aside className={`sidebar ${compact?'sidebar-collapsed':''}`} aria-label="Admin modules">
  <div className={`flex items-center ${compact?'flex-col gap-3':'justify-between'}`}><div className="brand">{compact?'TW':<>TW<span>AI</span></>}</div><button type="button" className="icon-btn" onClick={()=>mobile?setMobileOpen(false):setCollapsed(!collapsed)} aria-label={mobile?'Close navigation':compact?'Expand sidebar':'Collapse sidebar'} title={mobile?'Close navigation':compact?'Expand sidebar':'Collapse sidebar'}>{mobile?<X size={16}/>:compact?<PanelLeftOpen size={16}/>:<PanelLeftClose size={16}/>}</button></div>
  <div className="nav-label">{compact?'MENU':'Workspace · Admin modules'}</div>
  <nav aria-label="Main navigation">{links.map(({href,label,icon:Icon})=><Link title={compact?label:undefined} aria-label={label} key={href} className={`nav-link ${path===href?'active':''} ${compact?'justify-center px-2':''}`} href={href} onClick={()=>setMobileOpen(false)}><Icon size={18} className="shrink-0"/>{!compact&&label}</Link>)}</nav>
  <div className="side-bottom"><button title={compact?'Sign out':undefined} type="button" className={`nav-link w-full ${compact?'justify-center px-2':''}`} onClick={signOut}><LogOut size={18}/>{!compact&&'Sign out'}</button></div>
 </aside>;
}
