import {api} from './client';
import {rows} from '@/data/mock-data';
const mock=process.env.NEXT_PUBLIC_USE_MOCK_API!=='false';
const cache:Record<string,Record<string,unknown>[]>= {};
function seed(slug:string){if(!cache[slug])cache[slug]=rows.map((r,i)=>({id:String(i+1),name:r[0],email:r[1],plan:r[2],created:r[3],status:r[4]}));return cache[slug];}
export const moduleService={
 async list(slug:string){if(mock)return seed(slug);const {data}=await api.get(`/admin/${slug}`);return data;},
 async create(slug:string,payload:Record<string,unknown>){if(mock){const record={id:globalThis.crypto?.randomUUID?.()??String(Date.now()),...payload};seed(slug).unshift(record);return record;}const {data}=await api.post(`/admin/${slug}`,payload);return data;},
 async update(slug:string,id:string,payload:Record<string,unknown>){if(mock){const list=seed(slug);const index=list.findIndex(x=>String(x.id)===id);if(index>=0)list[index]={...list[index],...payload};return {id,...payload};}const {data}=await api.patch(`/admin/${slug}/${id}`,payload);return data;},
 async remove(slug:string,id:string){if(mock){cache[slug]=seed(slug).filter(x=>String(x.id)!==id);return;}await api.delete(`/admin/${slug}/${id}`);}
};
