import {api} from './client';
export type BrokerStatus='DRAFT'|'PUBLISHED'|'ARCHIVED';
export type BrokerAccountType={id:string;name:string;minDeposit:string;spreadFrom:string;commissionPerLot:string;leverage:string;notes:string};
export type BrokerRegulation={id:string;authority:string;jurisdiction:string;licenseNumber:string;legalEntity:string;verificationUrl:string};
export type Broker={
 id:string;name:string;status:BrokerStatus;isActive:boolean;website:string;referralUrl:string;logoUrl:string;
 headquarters:string;foundedYear:string;description:string;bestFor:string[];
 markets:string[];platforms:string[];supportedCountries:string[];restrictedCountries:string[];
 baseCurrencies:string[];depositMethods:string[];withdrawalMethods:string[];
 depositFee:string;withdrawalFee:string;inactivityFee:string;swapFee:string;
 executionModel:string;negativeBalanceProtection:boolean;segregatedFunds:boolean;
 demoAccount:boolean;islamicAccount:boolean;copyTrading:boolean;
 accountTypes:BrokerAccountType[];regulations:BrokerRegulation[];
 supportChannels:string[];supportHours:string;kycRequirements:string;disclosures:string;
 createdAt:string;updatedAt:string;
};
export type BrokerList={items:Broker[];total:number;page:number;pageSize:number};
export const blankBroker=():Broker=>({
 id:'',name:'',status:'DRAFT',isActive:false,website:'',referralUrl:'',logoUrl:'',headquarters:'',foundedYear:'',description:'',bestFor:[],
 markets:['Forex'],platforms:[],supportedCountries:[],restrictedCountries:[],baseCurrencies:[],depositMethods:[],withdrawalMethods:[],
 depositFee:'',withdrawalFee:'',inactivityFee:'',swapFee:'',executionModel:'',negativeBalanceProtection:false,segregatedFunds:false,
 demoAccount:false,islamicAccount:false,copyTrading:false,accountTypes:[],regulations:[],supportChannels:[],supportHours:'',kycRequirements:'',disclosures:'',
 createdAt:'',updatedAt:''
});
const mock=process.env.NEXT_PUBLIC_USE_MOCK_API==='true';
let nextId=2;
let demo:BrokeSafe[]=[{
 ...blankBroker(),id:'demo-broker-1',name:'Example Forex Broker',website:'https://example.com',status:'DRAFT',isActive:false,
 description:'Fictional broker entry for testing the admin workflow. All numbers below are illustrative and not verified.',
 markets:['Forex','Indices','Commodities'],platforms:['MetaTrader 5','Web Trader'],headquarters:'Sample jurisdiction',foundedYear:'2024',
 bestFor:['Demo accounts','Platform testing'],supportedCountries:['Sample Country'],baseCurrencies:['USD','EUR'],
 depositMethods:['Bank Transfer','Card'],withdrawalMethods:['Bank Transfer'],depositFee:'Not verified',withdrawalFee:'Not verified',inactivityFee:'Not verified',
 executionModel:'Not verified',demoAccount:true,
 accountTypes:[{id:'demo-acct-1',name:'Standard',minDeposit:'Not verified',spreadFrom:'Not verified',commissionPerLot:'Not verified',leverage:'Not verified',notes:'Illustrative entry only'}],
 createdAt:'2026-10-01T08:00:00Z',updatedAt:'2026-10-30T08:00:00Z'
}];
type BrokeSafe=Broker;
const clone=<T>(obj:T):T=>JSON.parse(JSON.stringify(obj)) as T;
export const brokersService={
 async list(params:{page:number;pageSize:number;search:string;status:string}):Promise<BrokerList>{
  if(mock){const q=params.search.toLowerCase();const filtered=demo.filter(b=>(!q||b.name.toLowerCase().includes(q)||b.markets.join(' ').toLowerCase().includes(q))&&(params.status==='ALL'||b.status===params.status));return {items:clone(filtered.slice((params.page-1)*params.pageSize,params.page*params.pageSize)),total:filtered.length,page:params.page,pageSize:params.pageSize};}
  const {data}=await api.get<BrokerList>('/admin/brokers',{params});return data;
 },
 async get(id:string):Promise<Broker>{if(mock){const b=demo.find(v=>v.id===id);if(!b)throw Error('Broker not found');return clone(b);}const {data}=await api.get<Broker>(`/admin/brokers/${encodeURIComponent(id)}`);return data;},
 async save(input:Broker):Promise<Broker>{
  if(mock){const now=new Date().toISOString();const existing=demo.find(v=>v.id===input.id);const item={...clone(input),id:existing?input.id:`demo-broker-${nextId++}`,createdAt:existing?.createdAt||now,updatedAt:now};demo=existing?demo.map(b=>b.id===item.id?item:b):[item,...demo];return clone(item);}
  if(input.id){const {data}=await api.patch<Broker>(`/admin/brokers/${encodeURIComponent(input.id)}`,input);return data;}
  const {data}=await api.post<Broker>('/admin/brokers',input);return data;
 },
 async archive(id:string):Promise<void>{if(mock){demo=demo.map(b=>b.id===id?{...b,status:'ARCHIVED',updatedAt:new Date().toISOString()}:b);return;}await api.delete(`/admin/brokers/${encodeURIComponent(id)}`);},
 async setActive(id:string,isActive:boolean):Promise<Broker>{if(mock){demo=demo.map(b=>b.id===id?{...b,isActive,updatedAt:new Date().toISOString()}:b);return this.get(id);}const {data}=await api.patch<Broker>(`/admin/brokers/${encodeURIComponent(id)}/activation`,{isActive});return data;},
 async deletePermanent(id:string):Promise<void>{if(mock){demo=demo.filter(b=>b.id!==id);return;}await api.delete(`/admin/brokers/${encodeURIComponent(id)}/permanent`);},
 async uploadLogo(file:File):Promise<string>{if(mock)return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(Error('Could not read logo'));reader.readAsDataURL(file)});const form=new FormData();form.append('logo',file);const {data}=await api.post<{url:string}>('/admin/brokers/uploads',form);return data.url;}
};
