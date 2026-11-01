'use client';
import {Trash2} from 'lucide-react';
export function BrokerRowActions({name,isActive,disabled,onToggle,onDelete,onView}:{name:string;isActive:boolean;disabled:boolean;onToggle:()=>void;onDelete:()=>void;onView:()=>void}){
 return <div className="flex items-center gap-3 flex-wrap min-w-64">
  <button type="button" role="switch" aria-checked={isActive} aria-label={`${name}: ${isActive?'Active':'Inactive'} — click to toggle`} disabled={disabled} onClick={onToggle} className={`relative w-10 h-6 rounded-full transition-colors ${isActive?'bg-emerald-600':'bg-gray-300'} disabled:opacity-50`}><span className={`absolute top-1 left-1 h-4 w-4 rounded-full bg-white shadow transition-transform ${isActive?'translate-x-4':''}`}/></button>
  <span className={`text-[11px] font-semibold ${isActive?'text-emerald-700':'text-gray-500'}`}>{isActive?'Active':'Inactive'}</span>
  <button type="button" className="text-xs font-semibold underline" onClick={onView}>View details</button>
  <button type="button" className="icon-btn text-red-600" aria-label={`Delete ${name}`} onClick={onDelete}><Trash2 size={15}/></button>
 </div>;
}
