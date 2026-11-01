import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {BookUser,Users,Plus,Search,Pencil,Trash2,Eye,X,Save,ChevronLeft,ChevronRight,GripVertical,ArrowUp,ArrowDown,ImagePlus,Upload,CheckCircle2} from 'lucide-react';
import {toast} from 'sonner';
import {passportBuilderService,type PassportField,type PassportSubmission,type FieldType} from '@/services/api/passport-builder.service';
export const optionsNeeded=(t:FieldType)=>['select','radio','checkbox'].includes(t);
export const fmt=(s:string)=>new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(new Date(s));
export const displayValue=(v:unknown):string=>v===null||v===undefined||v===''?'Not answered':Array.isArray(v)?v.join(', '):typeof v==='boolean'?(v?'Yes':'No'):String(v);
