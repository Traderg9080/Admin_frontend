import {api} from './client';
export type LoginPayload={email:string;password:string};
export type RegisterPayload=LoginPayload&{name:string};
const mock=process.env.NEXT_PUBLIC_USE_MOCK_API==='true';
const key='twai_admin_preview';
export const authService={
 async login(body:LoginPayload){if(mock){sessionStorage.setItem(key,body.email);return;}await api.post('/auth/login',body);},
 async register(body:RegisterPayload){if(mock)return;await api.post('/auth/register',body);},
 async me(){if(mock){const email=sessionStorage.getItem(key);if(!email)throw Error('Not signed in');return {email};}const {data}=await api.get('/auth/me');return data;},
 async logout(){if(mock){sessionStorage.removeItem(key);return;}await api.post('/auth/logout');},
 async forgotPassword(email:string){if(mock)return;await api.post('/auth/forgot-password',{email});},
 async resetPassword(token:string,password:string){if(mock)throw Error('Password reset is unavailable in preview mode.');await api.post('/auth/reset-password',{token,password});},
 errorMessage(err:unknown){const e=err as {userMessage?:string;response?:{data?:{message?:string}}};return e?.response?.data?.message||e?.userMessage||'Request failed. Please try again.';}
};
