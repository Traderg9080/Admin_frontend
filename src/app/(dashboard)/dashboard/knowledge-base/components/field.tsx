'use client';
import {useRef,useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {BookOpen,FileText,MessageCircleQuestion,Plus,UploadCloud,RefreshCw,Pencil,Trash2,X,Save,RotateCcw,ExternalLink} from 'lucide-react';
import {toast} from 'sonner';
import {knowledgeBaseService,type KnowledgeItem,type KnowledgeType,type KnowledgeInput,type KnowledgeFaq,type KnowledgeFaqInput,type KnowledgeStatus} from '@/services/api/knowledge-base.service';

export function Field({label,value,onChange,placeholder,type='text'}:{label:string;value:string;onChange:(v:string)=>void;placeholder?:string;type?:string}){return <label className="field">{label}<input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} type={type} maxLength={400}/></label>}
