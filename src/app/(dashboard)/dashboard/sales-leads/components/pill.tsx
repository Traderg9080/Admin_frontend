'use client';
import {colors} from './shared';
import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {UsersRound,MessageSquareText,CalendarClock,TrendingUp,Plus,RefreshCw,Pencil,Eye,X,Save,CheckCircle2,Undo2} from 'lucide-react';
import {toast} from 'sonner';
import {salesLeadsService,type Lead,type LeadInput,type LeadStatus,type LeadSource,type Enquiry,type EnquiryInput,type FollowUp,type FollowUpInput} from '@/services/api/sales-leads.service';

export function Pill({status}:{status:LeadStatus}){return <span className={`border rounded-full text-xs px-3 py-1 font-semibold ${colors[status]}`}>{status}</span>}
