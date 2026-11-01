import {api} from './client';

export type Wallet={userId:string;email:string;name:string;balance:number;lifetimeEarned:number;lifetimeSpent:number;status:'ACTIVE'|'SUSPENDED';updatedAt:string};
export type CreditTransaction={id:string;userId:string;email:string;type:'ALLOCATION'|'DEDUCTION'|'BONUS'|'DAILY_REWARD'|'REFUND'|'AI_USAGE';amount:number;balanceAfter:number;reason:string;referenceId:string|null;createdAt:string;adminId:string|null};
export type RewardRule={id:string;name:string;kind:'DAILY_LOGIN'|'SIGNUP'|'REFERRAL'|'PROMOTION';credits:number;enabled:boolean;cooldownHours:number;maxClaimsPerUser:number|null;startAt:string|null;endAt:string|null};
export type CreditSettings={dailyClaimEnabled:boolean;dailyRewardCredits:number;dailyClaimCooldownHours:number;maxWalletBalance:number;allowNegativeBalances:boolean};
export type CreditOverview={totalOutstanding:number;creditsAllocatedToday:number;creditsSpentToday:number;creditsRefundedToday:number;wallets:number;transactionsToday:number};
export type CreditConfig={wallets:Wallet[];transactions:CreditTransaction[];rewardRules:RewardRule[];settings:CreditSettings;overview:CreditOverview};
export type AdjustCredits={userId:string;type:'ALLOCATION'|'DEDUCTION'|'BONUS'|'REFUND';amount:number;reason:string;referenceId?:string;idempotencyKey:string};
export type RewardRuleInput=Omit<RewardRule,'id'>;
const demo=process.env.NEXT_PUBLIC_USE_MOCK_API==='true';
const now=()=>new Date().toISOString();
let seq=20;
let state:CreditConfig={
 wallets:[{userId:'demo-user-1',email:'demo.trader@example.com',name:'Example Trader (demo)',balance:120,lifetimeEarned:200,lifetimeSpent:80,status:'ACTIVE',updatedAt:now()}],
 transactions:[],
 rewardRules:[{id:'demo-reward-1',name:'Daily Login',kind:'DAILY_LOGIN',credits:5,enabled:false,cooldownHours:24,maxClaimsPerUser:null,startAt:null,endAt:null}],
 settings:{dailyClaimEnabled:false,dailyRewardCredits:5,dailyClaimCooldownHours:24,maxWalletBalance:100000,allowNegativeBalances:false},
 overview:{totalOutstanding:120,creditsAllocatedToday:0,creditsSpentToday:0,creditsRefundedToday:0,wallets:1,transactionsToday:0}
};
const clone=<T>(value:T):T=>JSON.parse(JSON.stringify(value)) as T;
const overview=():CreditOverview=>({totalOutstanding:state.wallets.reduce((s,w)=>s+w.balance,0),creditsAllocatedToday:state.transactions.filter(x=>['ALLOCATION','BONUS','DAILY_REWARD'].includes(x.type)&&x.createdAt.slice(0,10)===now().slice(0,10)).reduce((s,x)=>s+Math.max(x.amount,0),0),creditsSpentToday:-state.transactions.filter(x=>['DEDUCTION','AI_USAGE'].includes(x.type)&&x.createdAt.slice(0,10)===now().slice(0,10)).reduce((s,x)=>s+Math.min(x.amount,0),0),creditsRefundedToday:state.transactions.filter(x=>x.type==='REFUND'&&x.createdAt.slice(0,10)===now().slice(0,10)).reduce((s,x)=>s+Math.max(x.amount,0),0),wallets:state.wallets.length,transactionsToday:state.transactions.filter(x=>x.createdAt.slice(0,10)===now().slice(0,10)).length});
const adjustDemo=(input:AdjustCredits):CreditTransaction=>{
 const wallet=state.wallets.find(x=>x.userId===input.userId);
 if(!wallet)throw new Error('Wallet not found');
 const previous=state.transactions.find(x=>x.referenceId===`request:${input.idempotencyKey}`);
 if(previous)return clone(previous);
 const amount=input.type==='DEDUCTION'?-input.amount:input.amount;
 const next=wallet.balance+amount;
 if(next<0&&!state.settings.allowNegativeBalances)throw new Error('Insufficient credits');
 if(next>state.settings.maxWalletBalance)throw new Error('Exceeds wallet balance limit');
 wallet.balance=next;wallet.updatedAt=now();
 if(amount>0)wallet.lifetimeEarned+=amount;else wallet.lifetimeSpent+=-amount;
 const item:CreditTransaction={id:`demo-tx-${seq++}`,userId:wallet.userId,email:wallet.email,type:input.type,amount,balanceAfter:next,reason:input.reason,referenceId:`request:${input.idempotencyKey}`,createdAt:now(),adminId:'demo-admin'};
 state.transactions=[item,...state.transactions];return clone(item);
};
export const creditsService={
 async getConfig():Promise<CreditConfig>{if(demo)return clone({...state,overview:overview()});const {data}=await api.get<CreditConfig>('/admin/credits/config');return data;},
 async adjust(input:AdjustCredits):Promise<CreditTransaction>{if(demo)return adjustDemo(input);const {data}=await api.post<CreditTransaction>('/admin/credits/adjustments',input,{headers:{'Idempotency-Key':input.idempotencyKey}});return data;},
 async saveSettings(input:CreditSettings):Promise<CreditSettings>{if(demo){state.settings=clone(input);return clone(input);}const {data}=await api.put<CreditSettings>('/admin/credits/settings',input);return data;},
 async saveRule(id:string|undefined,input:RewardRuleInput):Promise<RewardRule>{if(demo){const item:RewardRule={...input,id:id||`demo-rule-${seq++}`};state.rewardRules=id?state.rewardRules.map(x=>x.id===id?item:x):[...state.rewardRules,item];return clone(item);}const {data}=id?await api.patch<RewardRule>(`/admin/credits/reward-rules/${encodeURIComponent(id)}`,input):await api.post<RewardRule>('/admin/credits/reward-rules',input);return data;}
};
