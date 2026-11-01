'use client';
import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {BadgeCheck,CalendarDays,CircleDollarSign,FileImage,Plus,Pencil,RefreshCw,Save,ShieldCheck,UserRound,View,X} from 'lucide-react';
import {toast} from 'sonner';
import {subscriptionsService,type PlanInput,type PlanField,type PlanTier,type SubscriptionPlan,type SubscriptionRequest,type RequestInput,type SubscriptionUser} from '@/services/api/subscriptions.service';

export function Switch({checked,onClick,label,disabled}:{checked:boolean;onClick:()=>void;label:string;disabled?:boolean}){return <button type="button" role="switch" aria-checked={checked} aria-label={`${checked?'Disable':'Enable'} ${label}`} disabled={disabled} onClick={onClick} className="flex items-center gap-2 text-xs disabled:opacity-50"><span className={`inline-flex items-center h-6 w-11 rounded-full ${checked?'bg-emerald-600':'bg-gray-300'}`}><span className={`h-4 w-4 bg-white rounded-full shadow transition-transform ${checked?'translate-x-6':'translate-x-1'}`}/></span>{checked?'Active':'Inactive'}</button>}
