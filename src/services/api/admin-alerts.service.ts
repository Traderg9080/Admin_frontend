import {subscriptionsService} from './subscriptions.service';
import {cryptoPaymentsService} from './crypto-payments.service';
import {salesLeadsService} from './sales-leads.service';

export type AdminAlert={id:string;title:string;description:string;date:string;href:string;category:string};
export async function getAdminAlerts():Promise<{alerts:AdminAlert[];unavailable:string[]}>{
 const results=await Promise.allSettled([subscriptionsService.getConfig(),cryptoPaymentsService.getConfig(),salesLeadsService.getConfig()]);
 const alerts:AdminAlert[]=[],unavailable:string[]=[];
 const [sub,crypto,sales]=results;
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
 alerts.sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime());
 return {alerts,unavailable};
}
