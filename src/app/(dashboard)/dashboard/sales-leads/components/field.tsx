'use client';
import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {UsersRound,MessageSquareText,CalendarClock,TrendingUp,Plus,RefreshCw,Pencil,Eye,X,Save,CheckCircle2,Undo2} from 'lucide-react';
import {toast} from 'sonner';
import {salesLeadsService,type Lead,type LeadInput,type LeadStatus,type LeadSource,type Enquiry,type EnquiryInput,type FollowUp,type FollowUpInput} from '@/services/api/sales-leads.service';

export function Field({label,value,onChange,type='text'}:{label:string;value:string|number;onChange:(v:string)=>void;type?:string}){return <label className="field">{label}<input value={value} type={type} onChange={e=>onChange(e.target.value)} maxLength={500}/></label>}
