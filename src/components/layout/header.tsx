'use client';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Bell,CheckCheck,Menu,Moon,RefreshCcw,Sun} from 'lucide-react';
import {useTheme} from 'next-themes';
import {useUIStore} from '@/store/ui-store';
import {ADMIN_ALERTS_SEEN_EVENT,getAdminAlerts,getSeenAdminAlertIds,markAdminAlertsSeen} from '@/services/api/admin-alerts.service';

export function Header({title,subtitle}:{title:string;subtitle?:string}){
 const {theme,setTheme}=useTheme();
 const {setMobileOpen}=useUIStore();
 const [showAlerts,setShowAlerts]=useState(false);
 const [readIds,setReadIds]=useState<string[]>([]);
 useEffect(()=>{
  const syncSeen=()=>setReadIds(getSeenAdminAlertIds());
  syncSeen();
  window.addEventListener(ADMIN_ALERTS_SEEN_EVENT,syncSeen);
  window.addEventListener('storage',syncSeen);
  return()=>{window.removeEventListener(ADMIN_ALERTS_SEEN_EVENT,syncSeen);window.removeEventListener('storage',syncSeen)};
 },[]);
 const menuRef=useRef<HTMLDivElement>(null);
 const {data,refetch,isFetching}=useQuery({queryKey:['admin','action-alerts'],queryFn:getAdminAlerts,refetchInterval:60000,refetchOnWindowFocus:true});
 const newAlerts=data?.alerts.filter(a=>!readIds.includes(a.id))??[];
 useEffect(()=>{
  function close(e:MouseEvent){if(menuRef.current&&!menuRef.current.contains(e.target as Node))setShowAlerts(false)}
  function escape(e:KeyboardEvent){if(e.key==='Escape')setShowAlerts(false)}
  document.addEventListener('mousedown',close);document.addEventListener('keydown',escape);
  return()=>{document.removeEventListener('mousedown',close);document.removeEventListener('keydown',escape)};
 },[]);
 return <header className="topbar">
  <div className="flex min-w-0 items-center gap-3"><button type="button" className="icon-btn mobile-menu" onClick={()=>setMobileOpen(true)} aria-label="Open navigation"><Menu size={18}/></button><div className="min-w-0"><div className="eyebrow">Trader Bridge / Admin</div><h1 className="page-title">{title}</h1>{subtitle&&<div className="subtle mt-1">{subtitle}</div>}</div></div>
  <div className="flex shrink-0 items-center gap-2">
   <div className="relative" ref={menuRef}>
    <button type="button" className="icon-btn relative" onClick={()=>setShowAlerts(v=>!v)} aria-label={`Notifications: ${newAlerts.length} needing review`} aria-expanded={showAlerts}><Bell size={18}/>{newAlerts.length>0&&<span className="notification-count">{newAlerts.length>99?'99+':newAlerts.length}</span>}</button>
    {showAlerts&&<div className="notification-popover" role="dialog" aria-label="Admin notifications">
     <div className="flex items-center justify-between gap-2 border-b border-gray-200 p-4"><div><h2 className="text-sm font-semibold">Action notifications</h2><p className="mt-1 text-xs text-gray-500">{newAlerts.length} needing review</p></div><div className="flex gap-1"><button className="icon-btn" title="Refresh notifications" aria-label="Refresh notifications" disabled={isFetching} onClick={()=>refetch()}><RefreshCcw size={14} className={isFetching?'animate-spin':''}/></button><button className="icon-btn" title="Mark all as seen" aria-label="Mark all as seen" onClick={()=>setReadIds(markAdminAlertsSeen(data?.alerts.map(a=>a.id)??[]))}><CheckCheck size={15}/></button></div></div>
     {data?.unavailable.length?<p className="bg-amber-50 px-4 py-2 text-xs text-amber-800">Unable to check: {data.unavailable.join(', ')}</p>:null}
     <div className="max-h-80 overflow-y-auto">{data?.alerts.length?data.alerts.slice(0,30).map(a=><Link key={a.id} href={a.href} className={`notification-item ${readIds.includes(a.id)?'notification-seen':''}`} onClick={()=>{setReadIds(markAdminAlertsSeen([a.id]));setShowAlerts(false)}}><span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${readIds.includes(a.id)?'bg-gray-300':'bg-red-500'}`}/><span className="min-w-0 flex-1"><span className="block text-sm font-medium">{a.title}</span><span className="block truncate text-xs text-gray-500">{a.description}</span><span className="mt-1 block text-[11px] text-gray-400">{a.category} · {new Date(a.date).toLocaleDateString('en-GB')}</span></span></Link>):<div className="p-6 text-center text-xs text-gray-500">{data?'No current requests to review.':'Loading notifications…'}</div>}</div>
     <div className="border-t border-gray-200 p-3 text-center text-[11px] text-gray-500">Alerts reflect current pending records. Seen status is remembered in this browser; a new user reply creates a fresh alert.</div>
    </div>}
   </div>
   <button className="icon-btn" onClick={()=>setTheme(theme==='dark'?'light':'dark')} aria-label="Toggle theme">{theme==='dark'?<Sun size={17}/>:<Moon size={17}/>}</button>
   <div className="avatar">AD</div><div className="hide-mobile text-xs font-semibold">Administrator</div>
  </div>
 </header>;
}
