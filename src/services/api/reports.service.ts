import {api} from './client';

export type ReportPeriod={from:string;to:string};
export type RevenuePoint={date:string;grossRevenue:number;refunds:number;netRevenue:number;newPaidSubscriptions:number};
export type UserPoint={date:string;newUsers:number;activeUsers:number;totalUsers:number};
export type AiPoint={date:string;requests:number;inputTokens:number;outputTokens:number;costUsd:number};
export type CreditPoint={date:string;allocated:number;consumed:number;refunded:number;bonus:number};
export type PlanBreakdown={planId:string;planName:string;activeSubscriptions:number;newSubscriptions:number;revenue:number;churned:number};
export type ProviderBreakdown={providerId:string;providerName:string;requests:number;tokens:number;costUsd:number};
export type ReportKpis={grossRevenue:number;netRevenue:number;refunds:number;newUsers:number;totalUsers:number;activeUsers:number;paidSubscriptions:number;aiRequests:number;aiCostUsd:number;creditsConsumed:number;creditsAllocated:number};
export type ReportsData={currency:'INR'|'USD';timezone:string;from:string;to:string;generatedAt:string;kpis:ReportKpis;revenue:RevenuePoint[];users:UserPoint[];ai:AiPoint[];credits:CreditPoint[];plans:PlanBreakdown[];providers:ProviderBreakdown[]};

const demo=process.env.NEXT_PUBLIC_USE_MOCK_API==='true';
const seedMonths=Array.from({length:12},(_,i)=>{const d=new Date();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()-(11-i));return d.toISOString().slice(0,10)});
const revenue:RevenuePoint[]=seedMonths.map((date,i)=>{const grossRevenue=6500+i*2200+(i%3)*350;const refunds=i%4===0?350:0;return {date,grossRevenue,refunds,netRevenue:grossRevenue-refunds,newPaidSubscriptions:6+i*2}});
const users:UserPoint[]=seedMonths.map((date,i)=>({date,newUsers:24+i*7,activeUsers:75+i*29,totalUsers:125+i*85}));
const ai:AiPoint[]=seedMonths.map((date,i)=>({date,requests:750+i*175,inputTokens:1000000+i*220000,outputTokens:450000+i*125000,costUsd:12.5+i*3.75}));
const credits:CreditPoint[]=seedMonths.map((date,i)=>({date,allocated:1500+i*220,consumed:1150+i*165,refunded:i%3===0?100:40,bonus:150+i*30}));
const sum=<T>(data:T[],field:keyof T)=>data.reduce((n,row)=>n+Number(row[field]||0),0);
const clone=<T>(v:T):T=>JSON.parse(JSON.stringify(v)) as T;
export const reportsService={
 async getReports(period:ReportPeriod):Promise<ReportsData>{
  if(demo){
   const rev=revenue.filter(x=>x.date>=period.from&&x.date<=period.to);
   const usr=users.filter(x=>x.date>=period.from&&x.date<=period.to);
   const usage=ai.filter(x=>x.date>=period.from&&x.date<=period.to);
   const cr=credits.filter(x=>x.date>=period.from&&x.date<=period.to);
   const last=usr[usr.length-1];
   const net=sum(rev,'netRevenue');const cost=sum(usage,'costUsd');
   return clone({currency:'INR',timezone:'Asia/Kolkata',from:period.from,to:period.to,generatedAt:new Date().toISOString(),kpis:{grossRevenue:sum(rev,'grossRevenue'),netRevenue:net,refunds:sum(rev,'refunds'),newUsers:sum(usr,'newUsers'),totalUsers:last?.totalUsers??0,activeUsers:last?.activeUsers??0,paidSubscriptions:sum(rev,'newPaidSubscriptions'),aiRequests:sum(usage,'requests'),aiCostUsd:cost,creditsConsumed:sum(cr,'consumed'),creditsAllocated:sum(cr,'allocated')},revenue:rev,users:usr,ai:usage,credits:cr,plans:[{planId:'demo-starter',planName:'Starter (demo)',activeSubscriptions:78,newSubscriptions:18,revenue:Math.round(net*.2),churned:5},{planId:'demo-trader-pro',planName:'Trader Pro (demo)',activeSubscriptions:42,newSubscriptions:14,revenue:Math.round(net*.45),churned:3},{planId:'demo-elite',planName:'Elite (demo)',activeSubscriptions:17,newSubscriptions:7,revenue:Math.round(net*.25),churned:1},{planId:'demo-ultimate',planName:'Ultimate (demo)',activeSubscriptions:5,newSubscriptions:2,revenue:Math.round(net*.1),churned:0}],providers:[{providerId:'demo-groq',providerName:'Groq (demo)',requests:Math.round(sum(usage,'requests')*.6),tokens:Math.round(sum(usage,'inputTokens')*.6),costUsd:Number((cost*.55).toFixed(2))},{providerId:'demo-openai',providerName:'OpenAI (demo)',requests:Math.round(sum(usage,'requests')*.4),tokens:Math.round(sum(usage,'inputTokens')*.4),costUsd:Number((cost*.45).toFixed(2))}]});
  }
  const {data}=await api.get<ReportsData>('/admin/reports/analytics',{params:period});return data;
 }
};
