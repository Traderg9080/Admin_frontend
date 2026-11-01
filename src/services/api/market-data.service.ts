import {api} from './client';

export type MarketProvider={id:string;name:string;category:'PRICES'|'NEWS'|'CALENDAR'|'MULTI';vendor:string;baseUrl:string;enabled:boolean;credentialConfigured:boolean;rateLimitPerMinute:number;refreshSeconds:number;priority:number;lastSyncAt:string|null;lastError:string|null};
export type MarketProviderInput=Omit<MarketProvider,'credentialConfigured'|'lastSyncAt'|'lastError'>&{apiKey?:string};
export type Instrument={id:string;symbol:string;name:string;market:'FOREX'|'CRYPTO'|'STOCKS'|'INDICES'|'COMMODITIES'|'FUTURES';baseCurrency:string;quoteCurrency:string;providerId:string;enabled:boolean;priceDecimals:number;refreshSeconds:number;bid:number|null;ask:number|null;lastPrice:number|null;priceUpdatedAt:string|null};
export type NewsSource={id:string;name:string;providerId:string;category:string;language:string;region:string;feedUrl:string;enabled:boolean;refreshMinutes:number;lastFetchedAt:string|null};
export type CalendarSource={id:string;name:string;providerId:string;countries:string[];impactLevels:string[];timezone:string;enabled:boolean;refreshMinutes:number;lastFetchedAt:string|null};
export type MarketOverview={providersOnline:number;instrumentsTracked:number;newsSourcesActive:number;calendarSourcesActive:number;lastSyncAt:string|null};
export type MarketConfig={providers:MarketProvider[];instruments:Instrument[];newsSources:NewsSource[];calendarSources:CalendarSource[];overview:MarketOverview};
export type MarketKind='providers'|'instruments'|'news-sources'|'calendar-sources';
export type MarketRecord=MarketProvider|Instrument|NewsSource|CalendarSource;
const demo=process.env.NEXT_PUBLIC_USE_MOCK_API==='true';
const initial:MarketConfig={
 providers:[{id:'demo-market-provider',name:'Example Price Feed',category:'PRICES',vendor:'Custom',baseUrl:'',enabled:false,credentialConfigured:false,rateLimitPerMinute:60,refreshSeconds:30,priority:1,lastSyncAt:null,lastError:null}],
 instruments:[{id:'demo-eurusd',symbol:'EUR/USD',name:'Euro / US Dollar (example)',market:'FOREX',baseCurrency:'EUR',quoteCurrency:'USD',providerId:'demo-market-provider',enabled:false,priceDecimals:5,refreshSeconds:30,bid:null,ask:null,lastPrice:null,priceUpdatedAt:null}],
 newsSources:[],calendarSources:[],overview:{providersOnline:0,instrumentsTracked:0,newsSourcesActive:0,calendarSourcesActive:0,lastSyncAt:null}
};
let state:MarketConfig=JSON.parse(JSON.stringify(initial));let sequence=10;
const clone=<T>(v:T):T=>JSON.parse(JSON.stringify(v)) as T;
const overview=():MarketOverview=>({providersOnline:0,instrumentsTracked:state.instruments.filter(v=>v.enabled).length,newsSourcesActive:state.newsSources.filter(v=>v.enabled).length,calendarSourcesActive:state.calendarSources.filter(v=>v.enabled).length,lastSyncAt:null});
const collection=(kind:MarketKind)=>kind==='providers'?'providers':kind==='instruments'?'instruments':kind==='news-sources'?'newsSources':'calendarSources';
const modifyDemo=(kind:MarketKind,input:MarketRecord)=>{
 const key=collection(kind);const list=state[key] as MarketRecord[];
 const id=input.id||`market-${sequence++}`;
 const existing=list.find(v=>v.id===id);
 let saved:MarketRecord={...input,id};
 if(kind==='providers'){
  const p=input as MarketProviderInput;
  saved={...input,id,credentialConfigured:!!p.apiKey||(existing as MarketProvider|undefined)?.credentialConfigured||false,lastSyncAt:(existing as MarketProvider|undefined)?.lastSyncAt||null,lastError:null} as MarketProvider;
  delete (saved as MarketProviderInput).apiKey;
 }
 state={...state,[key]:existing?list.map(v=>v.id===id?saved:v):[...list,saved]};
 state.overview=overview();return clone(saved);
};
export const marketDataService={
 async getConfig():Promise<MarketConfig>{if(demo)return clone({...state,overview:overview()});const {data}=await api.get<MarketConfig>('/admin/market-data/config');return data;},
 async save(kind:MarketKind,input:MarketRecord|MarketProviderInput):Promise<MarketRecord>{if(demo)return modifyDemo(kind,input as MarketRecord);const payload={...input,id:input.id||undefined};const path=`/admin/market-data/${kind}`;const {data}=input.id?await api.patch<MarketRecord>(`${path}/${encodeURIComponent(input.id)}`,payload):await api.post<MarketRecord>(path,payload);return data;},
 async remove(kind:MarketKind,id:string):Promise<void>{if(demo){const key=collection(kind);state={...state,[key]:(state[key] as MarketRecord[]).filter(v=>v.id!==id)};return;}await api.delete(`/admin/market-data/${kind}/${encodeURIComponent(id)}`);},
 async testProvider(id:string):Promise<{ok:boolean;message:string;latencyMs?:number}>{if(demo)return {ok:false,message:'Demo mode cannot test live market data connections.'};const {data}=await api.post<{ok:boolean;message:string;latencyMs?:number}>(`/admin/market-data/providers/${encodeURIComponent(id)}/test`);return data;},
 async sync(kind:'prices'|'news'|'calendar'):Promise<{message:string}>{if(demo)return {message:'Demo mode does not fetch real market data.'};const {data}=await api.post<{message:string}>(`/admin/market-data/sync/${kind}`);return data;}
};
