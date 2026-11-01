import {api} from './client';

export type UserStatus='ACTIVE'|'INACTIVE'|'SUSPENDED';
export type UserPlan='Starter'|'Trader Pro'|'Elite'|'Ultimate'|'None';
export type AdminUser={
 id:string;name:string;email:string;phone?:string;country?:string;status:UserStatus;
 plan:UserPlan;joinedAt:string;lastLoginAt:string|null;subscriptionEndsAt?:string|null;
 credits:number;aiRequests:number;lastActiveAt?:string|null;emailVerified:boolean;
};
export type UserList={items:AdminUser[];total:number;page:number;pageSize:number};
const mock=process.env.NEXT_PUBLIC_USE_MOCK_API==='true';
const names=['Aarav Sharma','Zoya Khan','Riya Patel','Kabir Mehta','Ananya Rao','Dev Shah','Neha Singh','Vikram Nair','Sara Ali','Ishaan Verma','Mira Joshi','Rohan Kapoor'];
const seed:AdminUser[]=names.map((name,i)=>({
 id:`demo-user-${String(i+1).padStart(3,'0')}`,name,email:`demo.user${i+1}@example.com`,
 phone:`+91 90000 ${String(10000+i).padStart(5,'0')}`,country:'India',
 status:(i%7===0?'SUSPENDED':i%5===0?'INACTIVE':'ACTIVE') as UserStatus,
 plan:(['Trader Pro','Starter','Elite','Ultimate','None'] as UserPlan[])[i%5],
 joinedAt:new Date(Date.UTC(2026,8,1+i,10,30)).toISOString(),
 lastLoginAt:i%5===0?null:new Date(Date.UTC(2026,9,30-i,11,10)).toISOString(),
 lastActiveAt:i%5===0?null:new Date(Date.UTC(2026,9,31-i,15,45)).toISOString(),
 subscriptionEndsAt:i%5===4?null:new Date(Date.UTC(2026,10,15+i)).toISOString(),
 credits:500-i*21,aiRequests:120+i*31,emailVerified:i%6!==0
}));
let demoUsers=seed;
export const usersService={
 async list(params:{page:number;pageSize:number;search?:string;status?:string}):Promise<UserList>{
  if(mock){const q=params.search?.toLowerCase().trim()||'';const filtered=demoUsers.filter(u=>(!q||[u.name,u.email,u.id].some(v=>v.toLowerCase().includes(q)))&&(!params.status||params.status==='ALL'||u.status===params.status));return {items:filtered.slice((params.page-1)*params.pageSize,params.page*params.pageSize),total:filtered.length,page:params.page,pageSize:params.pageSize};}
  const {data}=await api.get<UserList>('/admin/users',{params});return data;
 },
 async get(id:string):Promise<AdminUser>{
  if(mock){const found=demoUsers.find(u=>u.id===id);if(!found)throw Error('User not found');return found;}
  const {data}=await api.get<AdminUser>(`/admin/users/${encodeURIComponent(id)}`);return data;
 },
 async setStatus(id:string,status:UserStatus,reason:string):Promise<AdminUser>{
  if(mock){demoUsers=demoUsers.map(u=>u.id===id?{...u,status}:u);return this.get(id);}
  const {data}=await api.patch<AdminUser>(`/admin/users/${encodeURIComponent(id)}/status`,{status,reason});return data;
 }
};
