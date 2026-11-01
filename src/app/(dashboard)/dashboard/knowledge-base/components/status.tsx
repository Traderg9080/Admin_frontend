'use client';
import {useRef,useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {BookOpen,FileText,MessageCircleQuestion,Plus,UploadCloud,RefreshCw,Pencil,Trash2,X,Save,RotateCcw,ExternalLink} from 'lucide-react';
import {toast} from 'sonner';
import {knowledgeBaseService,type KnowledgeItem,type KnowledgeType,type KnowledgeInput,type KnowledgeFaq,type KnowledgeFaqInput,type KnowledgeStatus} from '@/services/api/knowledge-base.service';

export function Status({value}:{value:KnowledgeStatus}){const color=value==='READY'?'bg-emerald-50 text-emerald-700':value==='FAILED'?'bg-red-50 text-red-700':value==='PROCESSING'?'bg-blue-50 text-blue-700':'bg-gray-100 text-gray-600';return <span className={`rounded-full px-3 py-1 text-[10px] font-semibold ${color}`}>{value}</span>}
