import {api} from './client';
export type Provider={id:string;name:string;kind:'OpenAI'|'Anthropic'|'Google'|'Groq'|'OpenRouter'|'Ollama'|'Custom';baseUrl:string;enabled:boolean;apiKeyConfigured:boolean;updatedAt:string};
export type ProviderInput=Omit<Provider,'apiKeyConfigured'|'updatedAt'>&{apiKey?:string};
export type AiModel={id:string;providerId:string;modelId:string;displayName:string;enabled:boolean;contextTokens:number;maxOutputTokens:number;inputCostPerMillion:string;outputCostPerMillion:string;tasks:string[]};
export type AiPrompt={id:string;name:string;purpose:string;version:number;content:string;enabled:boolean;updatedAt:string};
export type AiTool={id:string;name:string;description:string;enabled:boolean;modelId:string;timeoutMs:number;maxCallsPerUserDay:number};
export type AiTextGenerationSettings={enabled:boolean;modelId:string;promptId:string};
export type AiLimits={requestsPerMinute:number;requestsPerUserDay:number;tokensPerUserDay:number;tokensPerUserMonth:number;monthlyBudgetUsd:number;maxConcurrentRequests:number};
export type AiUsage={requestsToday:number;tokensToday:number;estimatedCostTodayUsd:number;failedToday:number;activeUsersToday:number;providerStats:{providerId:string;requests:number;tokens:number}[]};
export type UserAiUsage={userId:string;email:string;requests:number;inputTokens:number;outputTokens:number;estimatedCostUsd:number;lastUsedAt:string};
export type AiConfig={providers:Provider[];models:AiModel[];prompts:AiPrompt[];tools:AiTool[];limits:AiLimits;usage:AiUsage;textGeneration:AiTextGenerationSettings};
const mock=process.env.NEXT_PUBLIC_USE_MOCK_API==='true';
const now=()=>new Date().toISOString();
let state:AiConfig={
 providers:[{id:'demo-groq',name:'Demo Groq',kind:'Groq',baseUrl:'',enabled:false,apiKeyConfigured:false,updatedAt:now()},{id:'demo-ollama',name:'Demo Ollama',kind:'Ollama',baseUrl:'http://127.0.0.1:11434',enabled:false,apiKeyConfigured:false,updatedAt:now()}],
 models:[{id:'demo-model-1',providerId:'demo-groq',modelId:'openai/gpt-oss-20b',displayName:'GPT OSS 20B (example)',enabled:false,contextTokens:8192,maxOutputTokens:2048,inputCostPerMillion:'',outputCostPerMillion:'',tasks:['Chat']}],
 prompts:[{id:'demo-prompt-1',name:'Trading Education',purpose:'Educational explanations',version:1,content:'Provide educational information; avoid guarantees and personalized financial recommendations.',enabled:false,updatedAt:now()}],
 tools:[{id:'demo-tool-1',name:'Market Brief',description:'Summarizes trading-related information.',enabled:false,modelId:'demo-model-1',timeoutMs:30000,maxCallsPerUserDay:10}],
 limits:{requestsPerMinute:20,requestsPerUserDay:50,tokensPerUserDay:100000,tokensPerUserMonth:2000000,monthlyBudgetUsd:100,maxConcurrentRequests:3},
 textGeneration:{enabled:false,modelId:"",promptId:""},
 usage:{requestsToday:0,tokensToday:0,estimatedCostTodayUsd:0,failedToday:0,activeUsersToday:0,providerStats:[]}
};
let counter=100;
const clone=<T>(v:T):T=>JSON.parse(JSON.stringify(v)) as T;
export const aiToolsService={
 async getConfig():Promise<AiConfig>{if(mock)return clone(state);const {data}=await api.get<AiConfig>('/admin/ai/config');return data;},
 async getUserUsage(period:'today'|'7d'|'30d'):Promise<UserAiUsage[]>{if(mock)return [];const {data}=await api.get<UserAiUsage[]>('/admin/ai/usage/users',{params:{period}});return data;},
 async saveProvider(input:ProviderInput):Promise<Provider>{if(mock){const old=state.providers.find(v=>v.id===input.id);const saved:Provider={id:old?.id||`p-${counter++}`,name:input.name,kind:input.kind,baseUrl:input.baseUrl,enabled:input.enabled,apiKeyConfigured:!!input.apiKey||!!old?.apiKeyConfigured,updatedAt:now()};state.providers=old?state.providers.map(v=>v.id===saved.id?saved:v):[...state.providers,saved];return clone(saved);}const payload={...input,id:input.id||undefined};const {data}=input.id?await api.patch<Provider>(`/admin/ai/providers/${encodeURIComponent(input.id)}`,payload):await api.post<Provider>('/admin/ai/providers',payload);return data;},
 async testProvider(id:string):Promise<{ok:boolean;message:string;latencyMs?:number}>{if(mock)return {ok:false,message:'Demo mode does not connect to provider APIs.'};const {data}=await api.post<{ok:boolean;message:string;latencyMs?:number}>(`/admin/ai/providers/${encodeURIComponent(id)}/test`);return data;},
 async saveModel(input:AiModel):Promise<AiModel>{if(mock){const item={...input,id:input.id||`m-${counter++}`};state.models=input.id?state.models.map(v=>v.id===input.id?item:v):[...state.models,item];return clone(item);}const {data}=input.id?await api.patch<AiModel>(`/admin/ai/models/${encodeURIComponent(input.id)}`,input):await api.post<AiModel>('/admin/ai/models',input);return data;},
 async savePrompt(input:AiPrompt):Promise<AiPrompt>{if(mock){const old=state.prompts.find(v=>v.id===input.id);const item={...input,id:input.id||`prompt-${counter++}`,version:old?old.version+1:1,updatedAt:now()};state.prompts=old?state.prompts.map(v=>v.id===item.id?item:v):[...state.prompts,item];return clone(item);}const {data}=input.id?await api.patch<AiPrompt>(`/admin/ai/prompts/${encodeURIComponent(input.id)}`,input):await api.post<AiPrompt>('/admin/ai/prompts',input);return data;},
 async saveTool(input:AiTool):Promise<AiTool>{if(mock){const item={...input,id:input.id||`tool-${counter++}`};state.tools=input.id?state.tools.map(v=>v.id===input.id?item:v):[...state.tools,item];return clone(item);}const {data}=input.id?await api.patch<AiTool>(`/admin/ai/tools/${encodeURIComponent(input.id)}`,input):await api.post<AiTool>('/admin/ai/tools',input);return data;},
 async saveLimits(input:AiLimits):Promise<AiLimits>{if(mock){state.limits=clone(input);return clone(input);}const {data}=await api.put<AiLimits>('/admin/ai/limits',input);return data;},
 async saveTextGeneration(input:AiTextGenerationSettings):Promise<AiTextGenerationSettings>{if(mock){state.textGeneration=clone(input);return clone(input);}const {data}=await api.put<AiTextGenerationSettings>('/admin/ai/text-generation',input);return data;}
};
