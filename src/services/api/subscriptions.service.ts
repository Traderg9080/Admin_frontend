import {api} from './client';
import {frontendModuleCatalog, type FrontendModuleCategory} from '@/data/frontend-module-catalog';

export type PlanTier='STARTER'|'TRADER_PRO'|'ELITE'|'ULTIMATE'|'MODULE'|'CUSTOM';
export type PlanField={id:string;label:string;type:'TEXT'|'NUMBER'|'BOOLEAN'|'SELECT';value:string;options:string[];showOnCard:boolean};
export type SubscriptionPlan={id:string;name:string;tier:PlanTier;description:string;price:number;currency:'INR'|'USD';durationDays:number;trialDays:number;credits:number;modules:string[];features:string[];fields:PlanField[];enabled:boolean;featured:boolean;isDefaultFree?:boolean;aiAnalysesPerDay?:number|null;aiTokensPerDay?:number|null;aiTokensPerMonth?:number|null;aiMonthlyBudgetUsd?:number|null;updatedAt:string;compareAtPrice?:number;badgeText?:string;badgeColor?:string;accentColor?:string;ctaLabel?:string;customCategory?:string;highlightText?:string;maxSubscribers?:number;sortOrder?:number};
export type PlanInput=Omit<SubscriptionPlan,'updatedAt'>;
export type SubscriptionUser={id:string;name:string;email:string;avatarUrl:string|null;status:'ACTIVE'|'SUSPENDED'};
export type ManualRequestStatus='PENDING'|'VERIFIED'|'APPROVED'|'REJECTED';
export type SubscriptionRequest={id:string;userId:string;planId:string;status:ManualRequestStatus;txid:string;paymentMethod:'CRYPTO'|'BANK'|'UPI'|'OTHER';amount:number;currency:string;proofUrl:string|null;proofName:string|null;notes:string;requestedDays:number;submittedAt:string;verifiedAt:string|null;verifiedBy:string|null;approvedAt:string|null;expiresAt:string|null;activationWarning?: string | null;};
export type UserSubscription={id:string;userId:string;planId:string;planName:string;startAt:string;expiresAt:string;status:'ACTIVE'|'EXPIRED'|'CANCELLED';source:'MANUAL'|'AUTOMATIC'};
export type FrontendSubscriptionModule=FrontendModuleCategory;
function mergeSubscriptionModuleCatalog(remote: FrontendSubscriptionModule[]): FrontendSubscriptionModule[] {
  const merged = new Map<string, FrontendSubscriptionModule>();
  for (const category of frontendModuleCatalog) {
    merged.set(category.slug, { ...category, groups: [...category.groups], items: [...category.items] });
  }
  for (const incoming of remote) {
    const existing = merged.get(incoming.slug);
    if (!existing) {
      merged.set(incoming.slug, { ...incoming, enabled: true });
      continue;
    }
    const itemsBySlug = new Map(existing.items.map((item) => [item.slug, item] as const));
    for (const item of incoming.items) {
      itemsBySlug.set(item.slug, { ...(itemsBySlug.get(item.slug) ?? {}), ...item });
    }
    const remoteSlugs = new Set(incoming.items.map((item) => item.slug));
    merged.set(incoming.slug, {
      ...existing,
      ...incoming,
      groups: [...new Set([...existing.groups, ...incoming.groups])],
      items: [
        ...incoming.items.map((item) => itemsBySlug.get(item.slug)!).filter(Boolean),
        ...existing.items.filter((item) => !remoteSlugs.has(item.slug)),
      ],
      enabled: true,
    });
  }
  return [...merged.values()].map((category) => ({ ...category, enabled: true }));
}
export type SubscriptionConfig={plans:SubscriptionPlan[];modules?:FrontendSubscriptionModule[];users:SubscriptionUser[];requests:SubscriptionRequest[];subscriptions:UserSubscription[]};
export type RequestInput=Pick<SubscriptionRequest,'userId'|'planId'|'txid'|'paymentMethod'|'amount'|'currency'|'notes'|'requestedDays'>;
const demo=process.env.NEXT_PUBLIC_USE_MOCK_API==='true';
const now=()=>new Date().toISOString();let sequence=30;
const basic=(tier:PlanTier,name:string,price:number,credits:number,featured=false):SubscriptionPlan=>({id:`demo-${tier.toLowerCase()}`,name,tier,description:`Example ${name} subscription package — edit before publishing.`,price,currency:'INR',durationDays:28,trialDays:0,credits,modules:[],features:['Trading dashboard','Learning resources'],fields:[],enabled:false,featured,updatedAt:now(),compareAtPrice:price?Math.round(price*1.25):0,badgeText:featured?'MOST POPULAR':'',badgeColor:'#fff0db',accentColor:'#30343a',ctaLabel:'Choose Plan',customCategory:'',highlightText:'',maxSubscribers:0,sortOrder:0});
const seededPlans:SubscriptionPlan[]=[
 {...basic('STARTER','Free',0,0),description:'Free access to the essential workspace with 2 AI analyses per day.',isDefaultFree:true,aiAnalysesPerDay:2,modules:['overview','ai-assistant','tool-library','trader-passport','watchlist','alerts','journal','credits-usage','subscriptions','help-resources'],features:['2 AI analyses per day','Essential workspace','Upgrade any time'],badgeText:'FREE FOREVER',customCategory:'Free plan',sortOrder:0,enabled:true},
 {...basic('TRADER_PRO','Plus',0,0,true),description:'Full access to every Trader World module. Set the price before enabling.',aiAnalysesPerDay:null,modules:frontendModuleCatalog.flatMap(category=>category.items.map(item=>item.slug)),features:['All dashboard modules','Global AI quotas apply','Full research workspace'],badgeText:'FULL ACCESS DRAFT',customCategory:'Plus',sortOrder:1},
 {...basic('STARTER','Starter',299,100),badgeText:'BEGINNER',modules:['overview','trader-passport'],sortOrder:2},
 {...basic('TRADER_PRO','Trader Pro',799,500,true),modules:['watchlist','alerts','chart-strategy-ai'],sortOrder:3},
 {...basic('ELITE','Elite',1499,1500),badgeText:'ADVANCED',modules:['ai-assistant','trading-news-ai','economic-calendar'],sortOrder:4},
 {...basic('ULTIMATE','Ultimate',2499,5000),badgeText:'ALL ACCESS',modules:frontendModuleCatalog.flatMap(category=>category.items.map(item=>item.slug)),sortOrder:5},
 {...basic('MODULE','AI Market Brief',199,100),customCategory:'AI Modules',badgeText:'ADD-ON',modules:['daily-market-brief'],sortOrder:5},
 {...basic('MODULE','Risk Calculator Plus',149,50),customCategory:'Risk Tools',modules:['calculators'],sortOrder:6,id:'demo-module-risk'},
 {...basic('MODULE','Trading News Pro',199,100),customCategory:'Market Intelligence',modules:['trading-news-ai'],sortOrder:7,id:'demo-module-news'},
 {...basic('CUSTOM','Custom Trader Bundle',999,700),customCategory:'Custom Trader Package',badgeText:'BUILD YOUR OWN',sortOrder:8}
];
const daysAgo=(days:number)=>new Date(Date.now()-days*86400000).toISOString();
const daysFromNow=(days:number)=>new Date(Date.now()+days*86400000).toISOString();
const demoUsers:SubscriptionUser[]=[
 {id:'demo-user-1',name:'Aarav Shah (Demo)',email:'aarav.demo@example.com',avatarUrl:null,status:'ACTIVE'},
 {id:'demo-user-2',name:'Priya Patel (Demo)',email:'priya.demo@example.com',avatarUrl:null,status:'ACTIVE'},
 {id:'demo-user-3',name:'Kabir Mehta (Demo)',email:'kabir.demo@example.com',avatarUrl:null,status:'ACTIVE'},
 {id:'demo-user-4',name:'Sara Khan (Demo)',email:'sara.demo@example.com',avatarUrl:null,status:'ACTIVE'}
];
const demoRequests:SubscriptionRequest[]=[
 {id:'demo-request-pending',userId:'demo-user-1',planId:'demo-trader_pro',status:'PENDING',txid:'DEMO-UPI-101',paymentMethod:'UPI',amount:799,currency:'INR',proofUrl:null,proofName:'demo-payment-101.png (not stored)',notes:'Illustrative request awaiting payment verification.',requestedDays:28,submittedAt:daysAgo(1),verifiedAt:null,verifiedBy:null,approvedAt:null,expiresAt:null},
 {id:'demo-request-verified',userId:'demo-user-2',planId:'demo-elite',status:'VERIFIED',txid:'DEMO-CRYPTO-202',paymentMethod:'CRYPTO',amount:1499,currency:'INR',proofUrl:null,proofName:'demo-payment-202.pdf (not stored)',notes:'Illustrative request marked verified for workflow testing only.',requestedDays:28,submittedAt:daysAgo(2),verifiedAt:daysAgo(1),verifiedBy:'demo-admin',approvedAt:null,expiresAt:null},
 {id:'demo-request-approved',userId:'demo-user-3',planId:'demo-starter',status:'APPROVED',txid:'DEMO-BANK-303',paymentMethod:'BANK',amount:299,currency:'INR',proofUrl:null,proofName:'demo-bank-proof-303.jpg (not stored)',notes:'Illustrative approved subscription, no real payment.',requestedDays:28,submittedAt:daysAgo(10),verifiedAt:daysAgo(9),verifiedBy:'demo-admin',approvedAt:daysAgo(9),expiresAt:daysFromNow(19)},
 {id:'demo-request-rejected',userId:'demo-user-4',planId:'demo-ultimate',status:'REJECTED',txid:'DEMO-UPI-404',paymentMethod:'UPI',amount:2499,currency:'INR',proofUrl:null,proofName:null,notes:'Illustrative rejected request — no valid payment evidence.',requestedDays:28,submittedAt:daysAgo(3),verifiedAt:daysAgo(2),verifiedBy:'demo-admin',approvedAt:null,expiresAt:null}
];
let state:SubscriptionConfig={plans:seededPlans,users:demoUsers,requests:demoRequests,subscriptions:[{id:'demo-subscription-active',userId:'demo-user-3',planId:'demo-starter',planName:'Starter',startAt:daysAgo(9),expiresAt:daysFromNow(19),status:'ACTIVE',source:'MANUAL'},{id:'demo-subscription-expired',userId:'demo-user-1',planId:'demo-module-risk',planName:'Risk Calculator Plus',startAt:daysAgo(60),expiresAt:daysAgo(32),status:'EXPIRED',source:'MANUAL'}]};
const clone=<T>(v:T):T=>JSON.parse(JSON.stringify(v)) as T;
export const subscriptionsService={
 async getProofBlob(id:string):Promise<Blob>{const {data}=await api.get<Blob>(`/admin/subscriptions/manual-requests/${id}/proof`,{responseType:'blob',headers:{Accept:'*/*'}});return data},
 async getConfig():Promise<SubscriptionConfig>{
  if(demo)return {...clone(state),modules:clone(frontendModuleCatalog)};
  const {data}=await api.get<SubscriptionConfig>('/admin/subscriptions/config');
  // The live menu catalog is served by the user frontend, so the admin never
  // needs a separate manually maintained list of user-facing menu entries.
  const userFrontendUrl=process.env.NEXT_PUBLIC_USER_APP_URL?.replace(/\/+$/,'');
  if(userFrontendUrl){
   try{
    const response=await fetch(`${userFrontendUrl}/api/subscription-modules`,{cache:'no-store',headers:{Accept:'application/json'}});
    if(response.ok){
     const payload=await response.json() as {success?:boolean;data?:{categories?:FrontendSubscriptionModule[]}};
     if(payload.success&&Array.isArray(payload.data?.categories)){
      return {...data,modules:mergeSubscriptionModuleCatalog(payload.data.categories)};
     }
    }
   }catch(error){console.warn('Could not refresh the user frontend module catalog; using the bundled fallback.',error);}
  }
  return {...data,modules:clone(frontendModuleCatalog)};
 },
 async savePlan(input:PlanInput):Promise<SubscriptionPlan>{if(demo){const old=state.plans.find(v=>v.id===input.id);const item:SubscriptionPlan={...input,id:old?.id||`plan-${sequence++}`,updatedAt:now()};state.plans=old?state.plans.map(v=>v.id===item.id?item:v):[...state.plans,item];return clone(item);}const {data}=input.id?await api.patch<SubscriptionPlan>(`/admin/subscriptions/plans/${encodeURIComponent(input.id)}`,input):await api.post<SubscriptionPlan>('/admin/subscriptions/plans',input);return data;},
 async createRequest(input:RequestInput,proof:File|null):Promise<SubscriptionRequest>{if(demo){const req:SubscriptionRequest={...input,id:`demo-request-${sequence++}`,status:'PENDING',proofUrl:null,proofName:proof?.name||null,submittedAt:now(),verifiedAt:null,verifiedBy:null,approvedAt:null,expiresAt:null};state.requests=[req,...state.requests];return clone(req);}const form=new FormData();form.append('metadata',JSON.stringify(input));if(proof)form.append('proof',proof);const {data}=await api.post<SubscriptionRequest>('/admin/subscriptions/manual-requests',form,{headers:{'Content-Type':undefined},timeout:120000});return data;},
 async verifyRequest(id:string,action:'VERIFY'|'REJECT'|'REOPEN',note:string):Promise<SubscriptionRequest>{if(demo){state.requests=state.requests.map(v=>v.id===id?{...v,status:action==='REOPEN'?'PENDING':action==='VERIFY'?'VERIFIED':'REJECTED',verifiedAt:action==='REOPEN'?null:now(),verifiedBy:action==='REOPEN'?null:'demo-admin',notes:note||v.notes}:v);return clone(state.requests.find(v=>v.id===id)!);}const {data}=await api.post<SubscriptionRequest>(`/admin/subscriptions/manual-requests/${encodeURIComponent(id)}/verify`,{action,note});return data;},
 async approveRequest(id:string,days:number,idempotencyKey:string):Promise<SubscriptionRequest>{if(demo){const req=state.requests.find(v=>v.id===id);if(!req||req.status!=='VERIFIED')throw new Error('Only verified requests can be approved');const plan=state.plans.find(v=>v.id===req.planId);if(!plan)throw new Error('Plan missing');const expiry=new Date(Date.now()+days*86400000).toISOString();req.status='APPROVED';req.requestedDays=days;req.approvedAt=now();req.expiresAt=expiry;state.subscriptions=[{id:`subscription-${sequence++}`,userId:req.userId,planId:req.planId,planName:plan.name,startAt:now(),expiresAt:expiry,status:'ACTIVE',source:'MANUAL'},...state.subscriptions];return clone(req);}const {data}=await api.post<SubscriptionRequest>(`/admin/subscriptions/manual-requests/${encodeURIComponent(id)}/approve`,{days,idempotencyKey},{headers:{'Idempotency-Key':idempotencyKey}});return data;},
 async sendActiveReminder(id:string,message:string):Promise<{notification:{id:string;createdAt:string};user:{id:string;name:string;email:string};subscription:{id:string;planName:string;expiresAt:string}}>{if(demo)throw new Error('Disable NEXT_PUBLIC_USE_MOCK_API in the Admin environment to send real user reminders.');const {data}=await api.post<{notification:{id:string;createdAt:string};user:{id:string;name:string;email:string};subscription:{id:string;planName:string;expiresAt:string}}>(`/admin/subscriptions/active/${encodeURIComponent(id)}/remind`,{message});return data;}
};
