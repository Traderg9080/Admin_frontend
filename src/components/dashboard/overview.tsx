'use client';
import Link from 'next/link';
import {useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Area,AreaChart,Bar,BarChart,CartesianGrid,Cell,Legend,Pie,PieChart,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {Activity,ArrowUpRight,BookUser,BrainCircuit,Building2,ChartColumnIncreasing,Coins,Database,FileText,Layers3,RefreshCcw,Trophy,Users,UsersRound,Wallet,ClipboardList} from 'lucide-react';
import {reportsService} from '@/services/api/reports.service';
import {usersService} from '@/services/api/users.service';
import {brokersService} from '@/services/api/brokers.service';
import {propFirmsService} from '@/services/api/prop-firms.service';
import {aiToolsService} from '@/services/api/ai-tools.service';
import {marketDataService} from '@/services/api/market-data.service';
import {knowledgeBaseService} from '@/services/api/knowledge-base.service';
import {creditsService} from '@/services/api/credits.service';
import {subscriptionsService} from '@/services/api/subscriptions.service';
import {cryptoPaymentsService} from '@/services/api/crypto-payments.service';
import {salesLeadsService} from '@/services/api/sales-leads.service';

const demo=process.env.NEXT_PUBLIC_USE_MOCK_API==='true';
const number=(n:number)=>new Intl.NumberFormat('en-IN',{notation:n>=100000?'compact':'standard',maximumFractionDigits:1}).format(n);
const currency=(n:number,c:string)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:c,maximumFractionDigits:0}).format(n);
const month=(s:string)=>new Date(s+'T00:00:00Z').toLocaleDateString('en-GB',{month:'short',year:'2-digit',timeZone:'UTC'});
type Key='reports'|'users'|'brokers'|'firms'|'ai'|'market'|'knowledge'|'credits'|'subscriptions'|'crypto'|'sales';
const keys:Key[]=['reports','users','brokers','firms','ai','market','knowledge','credits','subscriptions','crypto','sales'];
type Sources={
 reports?:Awaited<ReturnType<typeof reportsService.getReports>>;
 users?:Awaited<ReturnType<typeof usersService.list>>;
 brokers?:Awaited<ReturnType<typeof brokersService.list>>;
 firms?:Awaited<ReturnType<typeof propFirmsService.list>>;
 ai?:Awaited<ReturnType<typeof aiToolsService.getConfig>>;
 market?:Awaited<ReturnType<typeof marketDataService.getConfig>>;
 knowledge?:Awaited<ReturnType<typeof knowledgeBaseService.getConfig>>;
 credits?:Awaited<ReturnType<typeof creditsService.getConfig>>;
 subscriptions?:Awaited<ReturnType<typeof subscriptionsService.getConfig>>;
 crypto?:Awaited<ReturnType<typeof cryptoPaymentsService.getConfig>>;
 sales?:Awaited<ReturnType<typeof salesLeadsService.getConfig>>;
};
async function load(days:number){
 const to=new Date(),from=new Date(to);from.setUTCDate(from.getUTCDate()-days);
 const period={from:from.toISOString().slice(0,10),to:to.toISOString().slice(0,10)};
 const requests=[reportsService.getReports(period),usersService.list({page:1,pageSize:100,status:'ALL'}),brokersService.list({page:1,pageSize:100,search:'',status:'ALL'}),propFirmsService.list({page:1,pageSize:100,search:'',status:'ALL'}),aiToolsService.getConfig(),marketDataService.getConfig(),knowledgeBaseService.getConfig(),creditsService.getConfig(),subscriptionsService.getConfig(),cryptoPaymentsService.getConfig(),salesLeadsService.getConfig()];
 const settled=await Promise.allSettled(requests);
 const values:Record<string,unknown>={},failed:Key[]=[];
 keys.forEach((k,i)=>{const r=settled[i];if(r.status==='fulfilled')values[k]=r.value;else failed.push(k)});
 return {sources:values as Sources,failed};
}
const modules=[
 ['User Management','/dashboard/users','users',Users],
 ['Trader Passports','/dashboard/trader-passports','passports',BookUser],
 ['Broker Management','/dashboard/brokers','brokers',Building2],
 ['Prop Firm Management','/dashboard/prop-firms','firms',Trophy],
 ['AI Tool Management','/dashboard/ai-tools','ai',BrainCircuit],
 ['Market Data Management','/dashboard/market-data','market',Database],
 ['AI Knowledge Base','/dashboard/knowledge-base','knowledge',FileText],
 ['Credits Management','/dashboard/credits','credits',Coins],
 ['Subscription & Plans','/dashboard/subscriptions','subscriptions',Layers3],
 ['Crypto Payments','/dashboard/crypto-payments','crypto',Wallet],
 ['Sales & Leads','/dashboard/sales-leads','sales',UsersRound],
 ['Reports & Analytics','/dashboard/reports','reports',ChartColumnIncreasing]
] as const;
const palette=['#34373c','#688b7c','#c7a86b','#8d9bb4','#bd8c84','#96a1a8'];
function Panel({title,note,children}:{title:string;note:string;children:React.ReactNode}){return <div className="panel-card"><h3 className="panel-title">{title}</h3><p className="subtle mt-1">{note}</p><div className="mt-5 h-64">{children}</div></div>}
function NoData(){return <div className="flex h-full items-center justify-center text-sm text-gray-400">No analytics available in this period.</div>}
export function Overview(){
 const [days,setDays]=useState(365);
 const {data,isPending,isFetching,refetch}=useQuery({queryKey:['admin','consolidated-overview',days],queryFn:()=>load(days),refetchOnWindowFocus:false});
 const s=data?.sources;const reports=s?.reports,users=s?.users,brokers=s?.brokers,firms=s?.firms,ai=s?.ai,market=s?.market,knowledge=s?.knowledge,credits=s?.credits,subs=s?.subscriptions,crypto=s?.crypto,sales=s?.sales;
 const pendingSubs=subs?.requests.filter(r=>r.status==='PENDING'||r.status==='VERIFIED').length;
 const pendingCrypto=crypto?.requests.filter(r=>['PENDING','VERIFYING','VERIFIED'].includes(r.status)).length;
 const metrics=[
  ['Registered users',users?number(users.total):'—',users?`${users.items.filter(x=>x.status==='ACTIVE').length} active in loaded page`:'Users unavailable','/dashboard/users',Users,'#e8eefb'],
  ['Net revenue',reports?currency(reports.kpis.netRevenue,reports.currency):'—',`Last ${days} days`,'/dashboard/reports',Wallet,'#e8f3ec'],
  ['Paid subscriptions',reports?number(reports.kpis.paidSubscriptions):'—','Currently active paid subscriptions','/dashboard/subscriptions',Layers3,'#f3edf9'],
  ['AI requests',reports?number(reports.kpis.aiRequests):'—',`Last ${days} days`,'/dashboard/ai-tools',BrainCircuit,'#edf3fa'],
  ['Credit balance',credits?number(credits.overview.totalOutstanding):'—',credits?`${credits.overview.wallets} user wallets`:'Credits unavailable','/dashboard/credits',Coins,'#fbf1df'],
  ['Pending approvals',pendingSubs===undefined&&pendingCrypto===undefined?'—':number((pendingSubs??0)+(pendingCrypto??0)),`${pendingSubs??'—'} subscriptions · ${pendingCrypto??'—'} crypto`,'/dashboard/subscriptions',Activity,'#faebea'],
  ['Brokers / prop firms',brokers||firms?`${brokers?.total??'—'} / ${firms?.total??'—'}`:'—','Directory entries','/dashboard/brokers',Building2,'#edf2f3'],
  ['Sales leads',sales?number(sales.leads.length):'—',sales?`${sales.leads.filter(x=>x.status==='WON').length} won`:'Sales unavailable','/dashboard/sales-leads',UsersRound,'#f4edeb']
 ] as const;
 const summaries:Record<string,string>={
  users:users?`${users.total} users`:'Unavailable',
  passports:'Open dynamic passport builder and user passport records',
  brokers:brokers?`${brokers.total} brokers`:'Unavailable',
  firms:firms?`${firms.total} prop firms`:'Unavailable',
  ai:ai?`${ai.providers.filter(x=>x.enabled).length} active providers · ${ai.tools.length} tools`:'Unavailable',
  market:market?`${market.instruments.length} instruments · ${market.overview.providersOnline} online providers`:'Unavailable',
  knowledge:knowledge?`${knowledge.overview.documents} documents · ${knowledge.overview.faqs} FAQs`:'Unavailable',
  credits:credits?`${credits.overview.wallets} wallets · ${credits.transactions.length} transactions`:'Unavailable',
  subscriptions:subs?`${subs.plans.length} plans · ${subs.subscriptions.length} subscriptions`:'Unavailable',
  crypto:crypto?`${crypto.wallets.length} admin wallets · ${crypto.requests.length} requests`:'Unavailable',
  sales:sales?`${sales.leads.length} leads · ${sales.enquiries.length} enquiries`:'Unavailable',
  reports:reports?`${reports.revenue.length} revenue data points`:'Unavailable'
 };
 const activity=[
  ...(subs?.requests.map(x=>({id:'s'+x.id,date:x.submittedAt,title:'Subscription '+x.status,detail:x.txid,href:'/dashboard/subscriptions'}))??[]),
  ...(crypto?.requests.map(x=>({id:'c'+x.id,date:x.submittedAt,title:'Crypto payment '+x.status,detail:x.txid,href:'/dashboard/crypto-payments'}))??[]),
  ...(sales?.leads.map(x=>({id:'l'+x.id,date:x.updatedAt,title:'Lead: '+x.name,detail:x.status,href:'/dashboard/sales-leads'}))??[])
 ].filter(x=>Number.isFinite(new Date(x.date).getTime())).sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime()).slice(0,6);
 const rev=reports?.revenue.map(x=>({month:month(x.date),net:x.netRevenue,refunds:x.refunds}))??[];
 const growth=reports?.users.map(x=>({month:month(x.date),total:x.totalUsers,active:x.activeUsers}))??[];
 const usage=reports?.ai.map(x=>({month:month(x.date),requests:x.requests}))??[];
 const flow=reports?.credits.map(x=>({month:month(x.date),allocated:x.allocated,consumed:x.consumed}))??[];
 return <div className="space-y-6 pb-8">
  <div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-2xl font-semibold">Dashboard Overview</h2><p className="subtle mt-1">Your users, trading services, AI, payments, subscriptions and sales in one place.</p></div><div className="flex items-center gap-2"><select aria-label="Reporting period" className="rounded-xl border border-gray-200 bg-white p-2 text-sm" value={days} onChange={e=>setDays(Number(e.target.value))}><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option><option value={365}>Last 365 days</option></select><button className="btn" disabled={isFetching} onClick={()=>refetch()}><RefreshCcw size={14} className={isFetching?'animate-spin':''}/> Refresh all</button></div></div>
  {demo&&<div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"><strong>Demo preview:</strong> These are fictional sample records and illustrative analytics, not actual platform revenue or user activity. Connect the backend to display real data.</div>}
  {!!data?.failed.length&&<div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">Could not load: {data.failed.join(', ')}. Missing values display as —; available modules still render.</div>}
  {isPending?<div className="panel-card">Loading module summaries and charts…</div>:<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(([name,value,note,href,Icon,bg])=><Link href={href} key={name} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"><div className="flex items-center justify-between"><span className="text-sm text-gray-500">{name}</span><span className="rounded-xl p-2" style={{background:bg}}><Icon size={19}/></span></div><div className="mt-3 text-2xl font-semibold">{value}</div><div className="mt-2 flex items-center justify-between gap-2 text-xs text-gray-500"><span>{note}</span><ArrowUpRight size={15}/></div></Link>)}</div>}
  {!isPending&&<>
   <div className="flex items-end justify-between gap-3"><div><h3 className="text-lg font-semibold">Platform performance</h3><p className="subtle">Analytics from your Reports & Analytics service.</p></div><Link href="/dashboard/reports" className="text-sm underline underline-offset-4">Full reports</Link></div>
   <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
    <Panel title="Revenue trend" note="Net revenue and refunds">{rev.length?<ResponsiveContainer width="100%" height="100%"><AreaChart data={rev}><CartesianGrid stroke="#eceef0" vertical={false}/><XAxis dataKey="month" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}} width={48}/><Tooltip/><Legend/><Area name="Net revenue" type="monotone" dataKey="net" fill="#dcebe3" stroke="#537969" strokeWidth={2}/><Area name="Refunds" type="monotone" dataKey="refunds" fill="transparent" stroke="#c7a86b"/></AreaChart></ResponsiveContainer>:<NoData/>}</Panel>
    <Panel title="User growth" note="Total registered and active users">{growth.length?<ResponsiveContainer width="100%" height="100%"><AreaChart data={growth}><CartesianGrid stroke="#eceef0" vertical={false}/><XAxis dataKey="month" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}} width={48}/><Tooltip/><Legend/><Area name="Total users" type="monotone" dataKey="total" stroke="#344257" fill="#dce6f3" strokeWidth={2}/><Area name="Active users" type="monotone" dataKey="active" stroke="#6a9988" fill="transparent"/></AreaChart></ResponsiveContainer>:<NoData/>}</Panel>
    <Panel title="AI usage" note="Model requests over time">{usage.length?<ResponsiveContainer width="100%" height="100%"><BarChart data={usage}><CartesianGrid stroke="#eceef0" vertical={false}/><XAxis dataKey="month" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}} width={48}/><Tooltip/><Bar name="AI requests" dataKey="requests" fill="#7f91aa" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer>:<NoData/>}</Panel>
    <Panel title="AI credits" note="Allocations versus consumption">{flow.length?<ResponsiveContainer width="100%" height="100%"><BarChart data={flow}><CartesianGrid stroke="#eceef0" vertical={false}/><XAxis dataKey="month" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}} width={48}/><Tooltip/><Legend/><Bar name="Allocated" dataKey="allocated" fill="#7eaa99" radius={[4,4,0,0]}/><Bar name="Consumed" dataKey="consumed" fill="#c9a66f" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer>:<NoData/>}</Panel>
   </div>
   <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
    <div className="panel-card xl:col-span-2"><h3 className="panel-title">Subscription mix</h3><p className="subtle mt-1">Active subscriptions by plan.</p><div className="mt-4 h-64">{reports?.plans.length?<ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={reports.plans} dataKey="activeSubscriptions" nameKey="planName" cx="50%" cy="45%" innerRadius={48} outerRadius={80} paddingAngle={3}>{reports.plans.map((x,i)=><Cell key={x.planId} fill={palette[i%palette.length]}/>)}</Pie><Tooltip/><Legend verticalAlign="bottom"/></PieChart></ResponsiveContainer>:<NoData/>}</div></div>
    <div className="panel-card xl:col-span-3"><h3 className="panel-title">Recent activity</h3><p className="subtle mt-1">Latest subscription requests, crypto payments and sales records.</p><div className="mt-4 divide-y divide-gray-100">{activity.length?activity.map(x=><Link href={x.href} key={x.id} className="flex items-center justify-between gap-3 py-3 hover:bg-gray-50"><div className="min-w-0"><div className="truncate text-sm font-medium">{x.title}</div><div className="truncate text-xs text-gray-500">{x.detail}</div></div><span className="shrink-0 text-xs text-gray-500">{new Date(x.date).toLocaleDateString('en-GB')}</span><ArrowUpRight size={15}/></Link>):<p className="subtle py-8 text-center">No recent records.</p>}</div></div>
   </div>
   <div><h3 className="text-lg font-semibold">All connected modules</h3><p className="subtle mt-1">Quick access and current module totals.</p></div>
   <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">{modules.map(([label,href,key,Icon])=><Link key={href} href={href} className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 transition hover:border-gray-400 hover:shadow-sm"><span className="rounded-lg bg-gray-100 p-2"><Icon size={19}/></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{label}</span><span className="block truncate text-xs text-gray-500" title={summaries[key]}>{summaries[key]}</span></span><span className={`h-2 w-2 rounded-full ${key==='passports'||!data?.failed.includes(key as Key)?'bg-emerald-500':'bg-rose-400'}`}/><ArrowUpRight size={15} className="text-gray-400"/></Link>)}<Link href="/dashboard/polling" className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 transition hover:border-gray-400 hover:shadow-sm"><span className="rounded-lg bg-gray-100 p-2"><ClipboardList size={19}/></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">Polling &amp; Feedback</span><span className="block truncate text-xs text-gray-500">Poll responses and voter details</span></span><ArrowUpRight size={15} className="text-gray-400"/></Link></div>
   <p className="text-xs text-gray-500">Reporting metrics cover the selected period; directory totals are current. Active-user count is based on the first loaded page, and passport totals require a dedicated backend endpoint. Refresh to fetch updated information.</p>
  </>}
 </div>;
}
