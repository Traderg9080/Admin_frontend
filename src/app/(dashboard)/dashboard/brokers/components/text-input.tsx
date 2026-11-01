'use client';
import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {Building2,Plus,Search,Eye,Pencil,Trash2,Upload,X,Save,ChevronLeft,ChevronRight,ShieldCheck,Globe2,Wallet,ExternalLink,ArrowLeft} from 'lucide-react';
import {toast} from 'sonner';
import {brokersService,blankBroker,type Broker,type BrokerAccountType,type BrokerRegulation} from '@/services/api/brokers.service';
import {BrokerRowActions} from '@/components/dashboard/broker-row-actions';

export function TextInput({label,value,onChange,placeholder,type='text'}:{label:string;value:string;onChange:(v:string)=>void;placeholder?:string;type?:string}){return <label className="field">{label}<input type={type} value={value} maxLength={300} placeholder={placeholder} onChange={e=>onChange(e.target.value)}/></label>}
