import {subscriptionsService} from './subscriptions.service';
import {cryptoPaymentsService} from './crypto-payments.service';
import {salesLeadsService} from './sales-leads.service';
import {supportService} from './support.service';

export type AdminAlert={id:string;title:string;description:string;date:string;href:string;category:string};

const SEEN_ALERTS_KEY = 'trader-bridge-admin-alerts-seen-v1';
export const ADMIN_ALERTS_SEEN_EVENT = 'trader-bridge-admin-alerts-seen';

/** Read alert acknowledgements shared by the header and sidebar in this Admin browser. */
export function getSeenAdminAlertIds(): string[] {
 if (typeof window === 'undefined') return [];
 try {
  const parsed: unknown = JSON.parse(window.localStorage.getItem(SEEN_ALERTS_KEY) ?? '[]');
  return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string').slice(-1000) : [];
 } catch {
  return [];
 }
}

/** Persist seen IDs and notify mounted Admin navigation components immediately. */
export function markAdminAlertsSeen(ids: string[]): string[] {
 if (typeof window === 'undefined') return [];
 const merged = new Set([...getSeenAdminAlertIds(), ...ids.filter((id) => typeof id === 'string' && id.length > 0)]);
 const next = [...merged].slice(-1000);
 try {
  window.localStorage.setItem(SEEN_ALERTS_KEY, JSON.stringify(next));
  window.dispatchEvent(new Event(ADMIN_ALERTS_SEEN_EVENT));
 } catch {
  // The current page still updates even when browser storage is unavailable.
 }
 return next;
}

export async function getAdminAlerts():Promise<{alerts:AdminAlert[];unavailable:string[]}>{
 const results=await Promise.allSettled([subscriptionsService.getConfig(),cryptoPaymentsService.getConfig(),salesLeadsService.getConfig(),supportService.list()]);
 const alerts:AdminAlert[]=[],unavailable:string[]=[];
 const [sub,crypto,sales,support]=results;
 if(sub.status==='fulfilled'){
  for(const r of sub.value.requests.filter(r=>r.status==='PENDING'||r.status==='VERIFIED')){
   alerts.push({id:'subscription-'+r.id,title:'Subscription approval needed',description:`TXID: ${r.txid} · ${r.status}`,date:r.submittedAt,href:'/dashboard/subscriptions',category:'Subscriptions'});
  }
 }else unavailable.push('Subscriptions');
 if(crypto.status==='fulfilled'){
  for(const r of crypto.value.requests.filter(r=>['PENDING','VERIFYING','VERIFIED'].includes(r.status))){
   alerts.push({id:'crypto-'+r.id,title:'Crypto payment review',description:`TXID: ${r.txid} · ${r.status}`,date:r.submittedAt,href:'/dashboard/crypto-payments',category:'Crypto payments'});
  }
 }else unavailable.push('Crypto payments');
 if(sales.status==='fulfilled'){
  for(const e of sales.value.enquiries.filter(e=>e.status==='OPEN')){
   alerts.push({id:'enquiry-'+e.id,title:'Open sales enquiry',description:e.subject,date:e.receivedAt,href:'/dashboard/sales-leads',category:'Sales'});
  }
  for(const f of sales.value.followUps.filter(f=>f.status==='SCHEDULED'&&new Date(f.dueAt).getTime()<=Date.now())){
   alerts.push({id:'followup-'+f.id,title:'Sales follow-up due',description:f.title,date:f.dueAt,href:'/dashboard/sales-leads',category:'Sales'});
  }
 }else unavailable.push('Sales');
 if(support.status==='fulfilled'){
  // A user-created ticket or newest user reply creates a fresh alert ID. Once opened,
  // that ID is acknowledged locally; a later user reply has a different message ID.
  for(const ticket of support.value.tickets){
   const latestMessage=ticket.messages?.[0];
   const needsAdminAttention=(ticket.status==='OPEN'||ticket.status==='IN_PROGRESS')&&latestMessage?.senderType==='USER';
   if(!needsAdminAttention) continue;
   alerts.push({
    id:'support-'+ticket.id+'-'+(latestMessage?.id??ticket.updatedAt),
    title:ticket.status==='OPEN'?'New support request':'User replied to support',
    description:`${ticket.user?.name??'User'} · ${ticket.subject} · ${ticket.ticketNumber}`,
    date:latestMessage?.createdAt??ticket.updatedAt,
    href:'/dashboard/support',
    category:'Support'
   });
  }
 }else unavailable.push('Support');
 alerts.sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime());
 return {alerts,unavailable};
}
