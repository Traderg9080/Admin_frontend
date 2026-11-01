'use client';
import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {Trophy,Plus,Search,Eye,Pencil,Trash2,Upload,X,Save,ChevronLeft,ChevronRight,ShieldCheck,ExternalLink,ArrowLeft} from 'lucide-react';
import {toast} from 'sonner';
import {propFirmsService,emptyFirm,emptyPlan,type PropFirm,type ChallengePlan} from '@/services/api/prop-firms.service';
import {BrokerRowActions} from '@/components/dashboard/broker-row-actions';

export function TextField({label,value,onChange,placeholder}:{label:string;value:string;onChange:(v:string)=>void;placeholder?:string}){return <label className="field">{label}<input maxLength={300} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></label>}
