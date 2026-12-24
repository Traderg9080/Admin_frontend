'use client';
import Link from 'next/link';
import {usePathname,useRouter} from 'next/navigation';
import {LayoutDashboard,Users,BookUser,Building2,Trophy,BrainCircuit,ChartNoAxesCombined,LibraryBig,Coins,Layers3,Bitcoin,UsersRound,ChartColumnIncreasing,ClipboardList,PlusCircle,LifeBuoy,Target,PanelLeftClose,PanelLeftOpen,X,LogOut} from 'lucide-react';
import {useUIStore} from '@/store/ui-store';
import {authService} from '@/services/api/auth.service';
import {toast} from 'sonner';
import {useEffect,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {ADMIN_ALERTS_SEEN_EVENT,getAdminAlerts,getSeenAdminAlertIds,markAdminAlertsSeen} from '@/services/api/admin-alerts.service';

const links=[
 {href:'/dashboard',label:'Dashboard Overview',icon:LayoutDashboard},
 {href:'/dashboard/users',label:'User Management',icon:Users},
 {href:'/dashboard/trader-passports',label:'Trader Passports',icon:BookUser},
 {href:'/dashboard/brokers',label:'Broker Management',icon:Building2},
 {href:'/dashboard/prop-firms',label:'Prop Firm Management',icon:Trophy},
 {href:'/dashboard/ai-tools',label:'AI Tool Management',icon:BrainCircuit},
 
 {href:'/dashboard/ai-signal',label:'AI Signal Management',icon:Target},
 {href:'/dashboard/market-data',label:'Market Data Management',icon:ChartNoAxesCombined},
 {href:'/dashboard/knowledge-base',label:'AI Knowledge Base',icon:LibraryBig},
 {href:'/dashboard/credits',label:'Credits Management',icon:Coins},
 {href:'/dashboard/subscriptions',label:'Subscription & Plans',icon:Layers3},
 {href:'/dashboard/crypto-payments',label:'Crypto Payments',icon:Bitcoin},
 {href:'/dashboard/sales-leads',label:'Sales & Lead Management',icon:UsersRound},
 {href:'/dashboard/support',label:'Help & Support',icon:LifeBuoy},
 {href:'/dashboard/reports',label:'Reports & Analytics',icon:ChartColumnIncreasing},
];
export function Sidebar({mobile=false}:{mobile?:boolean}){
 const router=useRouter(),path=usePathname();
 const {collapsed,setCollapsed,setMobileOpen}=useUIStore();
 async function signOut(){try{await authService.logout();router.replace('/login');router.refresh()}catch(e){toast.error(authService.errorMessage(e))}}
 const compact=collapsed&&!mobile;
 const {data:alertData}=useQuery({queryKey:['admin','action-alerts'],queryFn:getAdminAlerts,refetchInterval:60000,refetchOnWindowFocus:true});
 const [seenAlertIds,setSeenAlertIds]=useState<string[]>([]);
 useEffect(()=>{
  const syncSeen=()=>setSeenAlertIds(getSeenAdminAlertIds());
  syncSeen();
  window.addEventListener(ADMIN_ALERTS_SEEN_EVENT,syncSeen);
  window.addEventListener('storage',syncSeen);
  return()=>{window.removeEventListener(ADMIN_ALERTS_SEEN_EVENT,syncSeen);window.removeEventListener('storage',syncSeen)};
 },[]);
 // Opening Help & Support acknowledges the current support notifications. A later
 // user reply receives a new message ID, so it appears as a fresh notification.
 useEffect(()=>{
  if(path!=='/dashboard/support'||!alertData?.alerts.length) return;
  const supportIds=alertData.alerts.filter(a=>a.category==='Support').map(a=>a.id);
  if(supportIds.length) setSeenAlertIds(markAdminAlertsSeen(supportIds));
 },[path,alertData?.alerts]);
 const pending=(href:string)=>alertData?.alerts.filter(a=>a.href===href&&!seenAlertIds.includes(a.id)).length??0;
 return <aside className={`sidebar ${compact?'sidebar-collapsed':''}`} aria-label="Admin modules">
  <div className={`flex items-center ${compact?'flex-col gap-3':'justify-between'}`}><div className={`brand ${compact?"brand-compact":""}`}><img src="/trader-bridge-logo.png" alt="Trader Bridge" style={{display:"block",width:compact?42:154,height:"auto",maxHeight:48,objectFit:"contain",background:"#fff",borderRadius:8,padding:4}} /></div><button type="button" className="icon-btn" onClick={()=>mobile?setMobileOpen(false):setCollapsed(!collapsed)} aria-label={mobile?'Close navigation':compact?'Expand sidebar':'Collapse sidebar'} title={mobile?'Close navigation':compact?'Expand sidebar':'Collapse sidebar'}>{mobile?<X size={16}/>:compact?<PanelLeftOpen size={16}/>:<PanelLeftClose size={16}/>}</button></div>
  <div className="nav-label">{compact?'MENU':'Workspace · Admin modules'}</div>
  <nav aria-label="Main navigation">
   {links.map(({href,label,icon:Icon})=>{const count=pending(href);return <Link title={compact?label:undefined} aria-label={count?`${label}: ${count} pending`:label} key={href} className={`nav-link relative ${path===href?'active':''} ${compact?'justify-center px-2':''}`} href={href} onClick={()=>setMobileOpen(false)}><Icon size={18} className="shrink-0"/>{!compact&&label}{count>0&&(compact?<span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"/>:<span className="ml-auto grid min-w-[20px] place-items-center rounded-full bg-red-500 px-1.5 text-[10px] font-semibold leading-5 text-white">{count>99?'99+':count}</span>)}</Link>})}
   <div className="mt-2">
    <div className={`nav-label flex items-center gap-2 ${compact?'justify-center px-0':''}`}>{!compact&&<ClipboardList size={14} className="shrink-0"/>}{!compact?'Polling':<ClipboardList size={18}/>}</div>
    <div className={compact?'':'ml-3 border-l border-gray-200 pl-2'}>
     <Link title={compact?'View Polls':undefined} aria-label="View Polls" className={`nav-link ${path==='/dashboard/polling'?'active':''} ${compact?'justify-center px-2':''}`} href="/dashboard/polling" onClick={()=>setMobileOpen(false)}><ClipboardList size={18} className="shrink-0"/>{!compact&&'View Polls'}</Link>
     <Link title={compact?'Create Poll':undefined} aria-label="Create Poll" className={`nav-link ${path==='/dashboard/polling/create'?'active':''} ${compact?'justify-center px-2':''}`} href="/dashboard/polling/create" onClick={()=>setMobileOpen(false)}><PlusCircle size={18} className="shrink-0"/>{!compact&&'Create Poll'}</Link>
    </div>
   </div>
  </nav>
  <div className="side-bottom"><button title={compact?'Sign out':undefined} type="button" className={`nav-link w-full ${compact?'justify-center px-2':''}`} onClick={signOut}><LogOut size={18}/>{!compact&&'Sign out'}</button></div>
 </aside>;
}
