'use client';
import {useRef,useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {BookOpen,FileText,MessageCircleQuestion,Plus,UploadCloud,RefreshCw,Pencil,Trash2,X,Save,RotateCcw,ExternalLink} from 'lucide-react';
import {toast} from 'sonner';
import {knowledgeBaseService,type KnowledgeItem,type KnowledgeType,type KnowledgeInput,type KnowledgeFaq,type KnowledgeFaqInput,type KnowledgeStatus} from '@/services/api/knowledge-base.service';

export function Switch({enabled,disabled,onToggle,label}:{enabled:boolean;disabled:boolean;onToggle:()=>void;label:string}){return <button role="switch" type="button" aria-checked={enabled} aria-label={`${enabled?'Unpublish':'Publish'} ${label}`} disabled={disabled} onClick={onToggle} className="inline-flex items-center gap-2 text-xs disabled:opacity-50"><span className={`inline-flex h-6 w-11 items-center rounded-full ${enabled?'bg-emerald-600':'bg-gray-300'}`}><span className={`w-4 h-4 rounded-full bg-white shadow transition-transform ${enabled?'translate-x-6':'translate-x-1'}`}/></span><span className={enabled?'text-emerald-700':'text-gray-500'}>{enabled?'Published':'Draft'}</span></button>}
