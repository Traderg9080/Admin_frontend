'use client';
import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {BadgeCheck,CalendarDays,CircleDollarSign,FileImage,Plus,Pencil,RefreshCw,Save,ShieldCheck,UserRound,View,X} from 'lucide-react';
import {toast} from 'sonner';
import {subscriptionsService,type PlanInput,type PlanField,type PlanTier,type SubscriptionPlan,type SubscriptionRequest,type RequestInput,type SubscriptionUser} from '@/services/api/subscriptions.service';

export function Input({label,value,onChange,type='text',min}:{label:string;value:string|number;onChange:(v:string)=>void;type?:string;min?:number}){return <label className="field">{label}<input type={type} min={min} value={value} onChange={e=>onChange(e.target.value)} maxLength={500}/></label>}
