import {api} from './client';
export type Market='Forex'|'Crypto'|'Stocks'|'Indices'|'Commodities'|'Futures';
export type TraderStyle='Scalping'|'Day Trading'|'Swing Trading'|'Position Trading'|'Investing';
export type RiskProfile='Conservative'|'Moderate'|'Aggressive';
export type TraderPassport={
 id:string;userId:string;name:string;email:string;status:'COMPLETE'|'INCOMPLETE';
 experience:'Beginner'|'Intermediate'|'Advanced'|'Professional';markets:Market[];
 style:TraderStyle;riskProfile:RiskProfile;instruments:string[];
 capitalRange:string;preferredSession:string;timeframe:string;platform:string;
 broker:string;objectives:string;updatedAt:string;createdAt:string;
};
export type PassportList={items:TraderPassport[];total:number;page:number;pageSize:number};
const mock=process.env.NEXT_PUBLIC_USE_MOCK_API==='true';
const names=['Aarav Sharma','Zoya Khan','Riya Patel','Kabir Mehta','Ananya Rao','Dev Shah','Neha Singh','Vikram Nair','Sara Ali','Ishaan Verma','Mira Joshi','Rohan Kapoor'];
let passports:TraderPassport[]=names.map((name,i)=>({
 id:`passport-${i+1}`,userId:`demo-user-${String(i+1).padStart(3,'0')}`,name,email:`demo.user${i+1}@example.com`,
 status:i%4===0?'INCOMPLETE':'COMPLETE',
 experience:(['Beginner','Intermediate','Advanced','Professional'] as const)[i%4],
 markets:(i%3===0?['Forex','Crypto']:i%3===1?['Stocks','Indices']:['Commodities','Futures']) as Market[],
 style:(['Day Trading','Swing Trading','Scalping','Position Trading','Investing'] as TraderStyle[])[i%5],
 riskProfile:(['Moderate','Conservative','Aggressive'] as RiskProfile[])[i%3],
 instruments:i%2===0?['EUR/USD','BTC/USD']:['NIFTY 50','Gold'],
 capitalRange:(['Below $1,000','$1,000–$5,000','$5,000–$25,000','$25,000+'])[i%4],
 preferredSession:(['London','New York','Asia','Flexible'])[i%4],
 timeframe:(['5m','15m','1h','4h','Daily'])[i%5],
 platform:i%2===0?'TradingView':'MetaTrader 5',
 broker:i%3===0?'Not specified':'Broker selected',
 objectives:i%2===0?'Improve consistency and risk management':'Build a long-term trading strategy',
 createdAt:new Date(Date.UTC(2026,8,i+1)).toISOString(),
 updatedAt:new Date(Date.UTC(2026,9,30-i,12,30)).toISOString()
}));
export const passportService={
 async list(params:{page:number;pageSize:number;search?:string;market?:string;status?:string}):Promise<PassportList>{
  if(mock){const q=(params.search||'').toLowerCase();const all=passports.filter(p=>(!q||[p.name,p.email,p.userId].some(v=>v.toLowerCase().includes(q)))&&(!params.market||params.market==='ALL'||p.markets.includes(params.market as Market))&&(!params.status||params.status==='ALL'||p.status===params.status));return {items:all.slice((params.page-1)*params.pageSize,params.page*params.pageSize),total:all.length,page:params.page,pageSize:params.pageSize};}
  const {data}=await api.get<PassportList>('/admin/trader-passports',{params});return data;
 },
 async get(id:string):Promise<TraderPassport>{
  if(mock){const found=passports.find(p=>p.id===id);if(!found)throw Error('Passport not found');return {...found,markets:[...found.markets],instruments:[...found.instruments]};}
  const {data}=await api.get<TraderPassport>(`/admin/trader-passports/${encodeURIComponent(id)}`);return data;
 },
 async update(id:string,changes:Pick<TraderPassport,'experience'|'markets'|'style'|'riskProfile'|'instruments'|'capitalRange'|'preferredSession'|'timeframe'|'platform'|'broker'|'objectives'>):Promise<TraderPassport>{
  if(mock){passports=passports.map(p=>p.id===id?{...p,...changes,status:'COMPLETE',updatedAt:new Date().toISOString()}:p);return this.get(id);}
  const {data}=await api.patch<TraderPassport>(`/admin/trader-passports/${encodeURIComponent(id)}`,changes);return data;
 }
};
