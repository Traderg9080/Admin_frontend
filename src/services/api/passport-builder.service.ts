import {api} from './client';
export type FieldType='text'|'email'|'number'|'date'|'textarea'|'select'|'radio'|'checkbox'|'file';
export type PassportField={id:string;label:string;key:string;type:FieldType;required:boolean;placeholder:string;options:string[];order:number;active:boolean;imageUrl?:string};
export type PassportSubmission={id:string;userId:string;userName:string;email:string;submittedAt:string;updatedAt:string;answers:Record<string,string|string[]|boolean|number|null>};
export type SubmissionPage={items:PassportSubmission[];total:number;page:number;pageSize:number};
const mock=process.env.NEXT_PUBLIC_USE_MOCK_API==='true';
let fieldCounter=8;
let fields:PassportField[]=[
 {id:'f1',key:'experience',label:'Trading Experience',type:'select',required:true,placeholder:'Choose experience',options:['Beginner','Intermediate','Advanced','Professional'],order:0,active:true},
 {id:'f2',key:'markets',label:'Markets You Trade',type:'checkbox',required:true,placeholder:'',options:['Forex','Crypto','Stocks','Indices','Commodities'],order:1,active:true},
 {id:'f3',key:'style',label:'Trading Style',type:'radio',required:true,placeholder:'',options:['Scalping','Day Trading','Swing Trading','Position Trading'],order:2,active:true},
 {id:'f4',key:'risk',label:'Risk Tolerance',type:'select',required:true,placeholder:'Choose risk tolerance',options:['Low','Moderate','High'],order:3,active:true},
 {id:'f5',key:'platform',label:'Preferred Trading Platform',type:'text',required:false,placeholder:'e.g. TradingView',options:[],order:4,active:true},
 {id:'f6',key:'capital',label:'Trading Capital (USD)',type:'number',required:false,placeholder:'Enter amount',options:[],order:5,active:true},
 {id:'f7',key:'goals',label:'Your Trading Goals',type:'textarea',required:false,placeholder:'Describe your goals',options:[],order:6,active:true}
];
const users=['Aarav Sharma','Zoya Khan','Riya Patel','Kabir Mehta','Ananya Rao','Dev Shah','Neha Singh','Vikram Nair','Sara Ali','Ishaan Verma'];
const responses:PassportSubmission[]=users.map((name,i)=>({id:`submission-${i+1}`,userId:`demo-user-${String(i+1).padStart(3,'0')}`,userName:name,email:`demo.user${i+1}@example.com`,submittedAt:new Date(Date.UTC(2026,8,2+i,9,30)).toISOString(),updatedAt:new Date(Date.UTC(2026,9,29-i,14,30)).toISOString(),answers:{experience:['Beginner','Intermediate','Advanced','Professional'][i%4],markets:i%2?['Forex','Crypto']:['Stocks','Indices'],style:['Day Trading','Swing Trading','Scalping'][i%3],risk:['Low','Moderate','High'][i%3],platform:i%2?'MetaTrader 5':'TradingView',capital:1000+i*1500,goals:'Improve consistency and build a reliable trading strategy'}}));
export const passportBuilderService={
 async listFields():Promise<PassportField[]>{if(mock)return fields.map(f=>({...f,options:[...f.options]}));const {data}=await api.get<PassportField[]>('/admin/trader-passport/fields');return data;},
 async saveField(field:PassportField):Promise<PassportField>{if(mock){const existing=fields.some(f=>f.id===field.id);const saved={...field,id:existing?field.id:`f${fieldCounter++}`};fields=existing?fields.map(f=>f.id===field.id?saved:f):[...fields,saved];return saved;}const existing=!!field.id;const {data}=existing?await api.patch<PassportField>(`/admin/trader-passport/fields/${encodeURIComponent(field.id)}`,field):await api.post<PassportField>('/admin/trader-passport/fields',field);return data;},
 async removeField(id:string):Promise<void>{if(mock){fields=fields.filter(f=>f.id!==id);return;}await api.delete(`/admin/trader-passport/fields/${encodeURIComponent(id)}`);},
 async reorderFields(ids:string[]):Promise<void>{if(mock){fields=fields.map(f=>({...f,order:ids.indexOf(f.id)}));return;}await api.patch('/admin/trader-passport/fields/order',{fieldIds:ids});},
 async uploadImage(file:File):Promise<string>{if(mock)return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(Error('Unable to read image'));reader.readAsDataURL(file);});const form=new FormData();form.append('image',file);const {data}=await api.post<{url:string}>('/admin/trader-passport/uploads',form,{headers:{'Content-Type':undefined}});return data.url;},
 async listSubmissions(params:{page:number;pageSize:number;search:string}):Promise<SubmissionPage>{if(mock){const q=params.search.toLowerCase();const all=responses.filter(s=>[s.userName,s.email,s.userId].some(v=>v.toLowerCase().includes(q)));return {items:all.slice((params.page-1)*params.pageSize,params.page*params.pageSize),total:all.length,page:params.page,pageSize:params.pageSize};}const {data}=await api.get<SubmissionPage>('/admin/trader-passport/submissions',{params});return data;},
 async getSubmission(id:string):Promise<PassportSubmission>{if(mock){const found=responses.find(s=>s.id===id);if(!found)throw Error('Submission not found');return found;}const {data}=await api.get<PassportSubmission>(`/admin/trader-passport/submissions/${encodeURIComponent(id)}`);return data;}
};
