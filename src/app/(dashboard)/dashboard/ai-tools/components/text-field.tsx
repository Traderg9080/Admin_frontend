'use client';
import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {BrainCircuit,Server,Boxes,FileText,Wrench,Gauge,Activity,Plus,Pencil,ShieldCheck,Eye,EyeOff,RefreshCw,CheckCircle2,X} from 'lucide-react';
import {toast} from 'sonner';
import {aiToolsService,type AiConfig,type Provider,type ProviderInput,type AiModel,type AiPrompt,type AiTool,type AiLimits} from '@/services/api/ai-tools.service';

export function TextField({label,value,onChange,type='text',placeholder}:{label:string;value:string|number;onChange:(v:string)=>void;type?:string;placeholder?:string}){return <label className="field">{label}<input type={type} value={value} maxLength={600} placeholder={placeholder} onChange={e=>onChange(e.target.value)}/></label>}
