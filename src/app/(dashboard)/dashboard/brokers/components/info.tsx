'use client';
import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {Building2,Plus,Search,Eye,Pencil,Trash2,Upload,X,Save,ChevronLeft,ChevronRight,ShieldCheck,Globe2,Wallet,ExternalLink,ArrowLeft} from 'lucide-react';
import {toast} from 'sonner';
import {brokersService,blankBroker,type Broker,type BrokerAccountType,type BrokerRegulation} from '@/services/api/brokers.service';
import {BrokerRowActions} from '@/components/dashboard/broker-row-actions';

export function Info({label,value}:{label:string;value:string|number|boolean}){return <div className="border rounded-xl p-3 bg-gray-50"><div className="text-[10px] text-gray-500">{label}</div><div className="text-xs font-semibold mt-1 break-words">{typeof value==='boolean'?(value?'Yes':'No'):value||'Not provided'}</div></div>}
