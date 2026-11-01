'use client';
import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {BrainCircuit,Server,Boxes,FileText,Wrench,Gauge,Activity,Plus,Pencil,ShieldCheck,Eye,EyeOff,RefreshCw,CheckCircle2,X} from 'lucide-react';
import {toast} from 'sonner';
import {aiToolsService,type AiConfig,type Provider,type ProviderInput,type AiModel,type AiPrompt,type AiTool,type AiLimits} from '@/services/api/ai-tools.service';

export function Toggle({checked,onChange,label}:{checked:boolean;onChange:(v:boolean)=>void;label:string}){return <label className="flex items-center gap-3 text-xs"><input type="checkbox" checked={checked} onChange={e=>onChange(e.target.checked)}/>{label}</label>}
