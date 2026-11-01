'use client';
import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {Trophy,Plus,Search,Eye,Pencil,Trash2,Upload,X,Save,ChevronLeft,ChevronRight,ShieldCheck,ExternalLink,ArrowLeft} from 'lucide-react';
import {toast} from 'sonner';
import {propFirmsService,emptyFirm,emptyPlan,type PropFirm,type ChallengePlan} from '@/services/api/prop-firms.service';
import {BrokerRowActions} from '@/components/dashboard/broker-row-actions';

export function Check({label,value,onChange}:{label:string;value:boolean;onChange:(v:boolean)=>void}){return <label className="border rounded-xl p-3 flex gap-2 items-center text-xs"><input type="checkbox" checked={value} onChange={e=>onChange(e.target.checked)}/>{label}</label>}
