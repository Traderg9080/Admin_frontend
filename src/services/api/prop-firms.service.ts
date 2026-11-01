import {api} from './client';
export type FirmStatus='DRAFT'|'PUBLISHED'|'ARCHIVED';
export type ChallengePlan={
 id:string;name:string;steps:string;accountSize:string;entryFee:string;currency:string;
 profitTargetPhase1:string;profitTargetPhase2:string;maxDailyDrawdown:string;maxTotalDrawdown:string;
 drawdownType:'Static'|'Trailing'|'End-of-day'|'Not specified';minimumTradingDays:string;
 maximumTradingDays:string;leverage:string;profitSplit:string;refundableFee:boolean;notes:string;
};
export type PropFirm={
 id:string;name:string;status:FirmStatus;isActive:boolean;website:string;referralUrl:string;logoUrl:string;
 headquarters:string;foundedYear:string;description:string;supportEmail:string;
 platformNames:string[];markets:string[];supportedCountries:string[];restrictedCountries:string[];
 payoutFrequency:string;firstPayoutAfter:string;payoutMethods:string[];minimumPayout:string;
 scalingPlan:string;newsTradingAllowed:boolean;overnightHoldingAllowed:boolean;weekendHoldingAllowed:boolean;
 eaAllowed:boolean;copyTradingAllowed:boolean;consistencyRule:string;prohibitedStrategies:string;kycRequirements:string;
 challengePlans:ChallengePlan[];bestFor:string[];disclosures:string;createdAt:string;updatedAt:string;
};
export type FirmList={items:PropFirm[];total:number;page:number;pageSize:number};
export const emptyPlan=():ChallengePlan=>({id:crypto.randomUUID(),name:'',steps:'2-Step',accountSize:'',entryFee:'',currency:'USD',profitTargetPhase1:'',profitTargetPhase2:'',maxDailyDrawdown:'',maxTotalDrawdown:'',drawdownType:'Not specified',minimumTradingDays:'',maximumTradingDays:'',leverage:'',profitSplit:'',refundableFee:false,notes:''});
export const emptyFirm=():PropFirm=>({id:'',name:'',status:'DRAFT',isActive:false,website:'',referralUrl:'',logoUrl:'',headquarters:'',foundedYear:'',description:'',supportEmail:'',platformNames:[],markets:['Forex'],supportedCountries:[],restrictedCountries:[],payoutFrequency:'',firstPayoutAfter:'',payoutMethods:[],minimumPayout:'',scalingPlan:'',newsTradingAllowed:false,overnightHoldingAllowed:false,weekendHoldingAllowed:false,eaAllowed:false,copyTradingAllowed:false,consistencyRule:'',prohibitedStrategies:'',kycRequirements:'',challengePlans:[],bestFor:[],disclosures:'',createdAt:'',updatedAt:''});
const mock=process.env.NEXT_PUBLIC_USE_MOCK_API==='true';
const clone=<T>(v:T):T=>JSON.parse(JSON.stringify(v)) as T;
let nextId=2;
let demo:PropFirm[]=[{...emptyFirm(),id:'demo-firm-1',name:'Example Prop Firm',status:'DRAFT',website:'https://example.com',description:'Fictional prop firm for UI testing. No pricing, payout or performance claims are verified.',markets:['Forex','Indices'],platformNames:['MetaTrader 5'],challengePlans:[{...emptyPlan(),name:'Example 2-Step',accountSize:'$10,000',entryFee:'Not verified',profitTargetPhase1:'Not verified',profitTargetPhase2:'Not verified',maxDailyDrawdown:'Not verified',maxTotalDrawdown:'Not verified',profitSplit:'Not verified'}],createdAt:'2026-10-01T10:00:00Z',updatedAt:'2026-10-30T10:00:00Z'}];
export const propFirmsService={
 async list(params:{page:number;pageSize:number;search:string;status:string}):Promise<FirmList>{if(mock){const q=params.search.toLowerCase();const all=demo.filter(v=>(!q||[v.name,...v.markets].some(s=>s.toLowerCase().includes(q)))&&(params.status==='ALL'||v.status===params.status));return {items:clone(all.slice((params.page-1)*params.pageSize,params.page*params.pageSize)),total:all.length,page:params.page,pageSize:params.pageSize};}const {data}=await api.get<FirmList>('/admin/prop-firms',{params});return data;},
 async get(id:string):Promise<PropFirm>{if(mock){const firm=demo.find(v=>v.id===id);if(!firm)throw Error('Firm not found');return clone(firm);}const {data}=await api.get<PropFirm>(`/admin/prop-firms/${encodeURIComponent(id)}`);return data;},
 async save(firm:PropFirm):Promise<PropFirm>{if(mock){const old=demo.find(v=>v.id===firm.id);const now=new Date().toISOString();const item={...clone(firm),id:old?firm.id:`demo-firm-${nextId++}`,createdAt:old?.createdAt||now,updatedAt:now};demo=old?demo.map(v=>v.id===item.id?item:v):[item,...demo];return clone(item);}if(firm.id){const {data}=await api.patch<PropFirm>(`/admin/prop-firms/${encodeURIComponent(firm.id)}`,firm);return data;}const {data}=await api.post<PropFirm>('/admin/prop-firms',firm);return data;},
 async setActive(id:string,isActive:boolean):Promise<PropFirm>{if(mock){demo=demo.map(v=>v.id===id?{...v,isActive,updatedAt:new Date().toISOString()}:v);return this.get(id);}const {data}=await api.patch<PropFirm>(`/admin/prop-firms/${encodeURIComponent(id)}/activation`,{isActive});return data;},
 async archive(id:string):Promise<void>{if(mock){demo=demo.map(v=>v.id===id?{...v,status:'ARCHIVED',isActive:false}:v);return;}await api.delete(`/admin/prop-firms/${encodeURIComponent(id)}`);},
 async deletePermanent(id:string):Promise<void>{if(mock){demo=demo.filter(v=>v.id!==id);return;}await api.delete(`/admin/prop-firms/${encodeURIComponent(id)}/permanent`);},
 async uploadLogo(file:File):Promise<string>{if(mock)return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(Error('Logo read failed'));reader.readAsDataURL(file)});const form=new FormData();form.append('logo',file);const {data}=await api.post<{url:string}>('/admin/prop-firms/uploads',form);return data.url;}
};
