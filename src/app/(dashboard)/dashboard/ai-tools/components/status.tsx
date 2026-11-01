'use client';
import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {BrainCircuit,Server,Boxes,FileText,Wrench,Gauge,Activity,Plus,Pencil,ShieldCheck,Eye,EyeOff,RefreshCw,CheckCircle2,X} from 'lucide-react';
import {toast} from 'sonner';
import {aiToolsService,type AiConfig,type Provider,type ProviderInput,type AiModel,type AiPrompt,type AiTool,type AiLimits} from '@/services/api/ai-tools.service';

export function Status({enabled}:{enabled:boolean}){return <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${enabled?'bg-emerald-50 text-emerald-700':'bg-gray-100 text-gray-600'}`}>{enabled?'Enabled':'Disabled'}</span>}
