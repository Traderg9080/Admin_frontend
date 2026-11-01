'use client';
import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {Building2,Plus,Search,Eye,Pencil,Trash2,Upload,X,Save,ChevronLeft,ChevronRight,ShieldCheck,Globe2,Wallet,ExternalLink,ArrowLeft} from 'lucide-react';
import {toast} from 'sonner';
import {brokersService,blankBroker,type Broker,type BrokerAccountType,type BrokerRegulation} from '@/services/api/brokers.service';
import {BrokerRowActions} from '@/components/dashboard/broker-row-actions';

export function Check({label,checked,onChange}:{label:string;checked:boolean;onChange:(v:boolean)=>void}){return <label className="border rounded-xl p-3 text-xs flex gap-2 items-center"><input type="checkbox" checked={checked} onChange={e=>onChange(e.target.checked)}/>{label}</label>}
