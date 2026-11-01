'use client';
import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {BrainCircuit,Server,Boxes,FileText,Wrench,Gauge,Activity,Plus,Pencil,ShieldCheck,Eye,EyeOff,RefreshCw,CheckCircle2,X} from 'lucide-react';
import {toast} from 'sonner';
import {aiToolsService,type AiConfig,type Provider,type ProviderInput,type AiModel,type AiPrompt,type AiTool,type AiLimits} from '@/services/api/ai-tools.service';

export function StatusSwitch({enabled,disabled,onToggle,label}:{enabled:boolean;disabled:boolean;onToggle:()=>void;label:string}){return <button type="button" role="switch" aria-checked={enabled} aria-label={`${enabled?'Disable':'Enable'} ${label}`} title={`${enabled?'Disable':'Enable'} ${label}`} disabled={disabled} onClick={onToggle} className="inline-flex items-center gap-2 text-xs font-medium disabled:opacity-50"><span className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${enabled?'bg-emerald-600':'bg-gray-300'}`}><span className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${enabled?'translate-x-6':'translate-x-1'}`}/></span><span className={enabled?'text-emerald-700':'text-gray-600'}>{enabled?'Enabled':'Disabled'}</span></button>}
