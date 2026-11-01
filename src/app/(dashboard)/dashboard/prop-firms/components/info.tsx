'use client';
import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {Trophy,Plus,Search,Eye,Pencil,Trash2,Upload,X,Save,ChevronLeft,ChevronRight,ShieldCheck,ExternalLink,ArrowLeft} from 'lucide-react';
import {toast} from 'sonner';
import {propFirmsService,emptyFirm,emptyPlan,type PropFirm,type ChallengePlan} from '@/services/api/prop-firms.service';
import {BrokerRowActions} from '@/components/dashboard/broker-row-actions';

export function Info({label,value}:{label:string;value:string|boolean}){return <div className="rounded-xl bg-gray-50 border p-3"><div className="text-[10px] text-gray-500">{label}</div><div className="text-xs font-semibold mt-1 break-words">{typeof value==='boolean'?(value?'Allowed / Yes':'Not allowed / No'):value||'Not provided'}</div></div>}
