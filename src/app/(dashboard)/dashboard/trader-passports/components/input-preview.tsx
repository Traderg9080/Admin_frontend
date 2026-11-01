'use client';
import {optionsNeeded} from './shared';
import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {BookUser,Users,Plus,Search,Pencil,Trash2,Eye,X,Save,ChevronLeft,ChevronRight,GripVertical,ArrowUp,ArrowDown,ImagePlus,Upload,CheckCircle2} from 'lucide-react';
import {toast} from 'sonner';
import {passportBuilderService,type PassportField,type PassportSubmission,type FieldType} from '@/services/api/passport-builder.service';

export function InputPreview({field}:{field:PassportField}){
 const control='w-full border rounded-lg p-2.5 mt-2 text-xs bg-white';
 return <div className="rounded-xl border bg-white p-4">
  {field.imageUrl&&<img src={field.imageUrl} alt={field.label} className="rounded-lg w-full max-h-48 object-contain mb-3 bg-gray-50"/>}
  <div className="text-xs font-semibold">{field.label||'Untitled field'}{field.required&&<span className="text-red-500 ml-1">*</span>}</div>
  {field.type==='textarea'?<textarea disabled rows={3} className={control} placeholder={field.placeholder||'Your answer'}/>:
   field.type==='select'?<select disabled className={control}><option>{field.placeholder||'Choose one'}</option>{field.options.map(o=><option key={o}>{o}</option>)}</select>:
   optionsNeeded(field.type)?<div className="mt-3 space-y-2">{field.options.map(o=><label key={o} className="flex gap-2 items-center text-xs text-gray-600"><input disabled type={field.type}/>{o}</label>)}</div>:
   field.type==='file'?<input disabled type="file" accept="image/*,.pdf" className={control}/>:
   <input disabled type={field.type} className={control} placeholder={field.placeholder||'Your answer'}/>}
 </div>;
}
