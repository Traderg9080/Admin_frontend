import {useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {UsersRound,MessageSquareText,CalendarClock,TrendingUp,Plus,RefreshCw,Pencil,Eye,X,Save,CheckCircle2,Undo2} from 'lucide-react';
import {toast} from 'sonner';
import {salesLeadsService,type Lead,type LeadInput,type LeadStatus,type LeadSource,type Enquiry,type EnquiryInput,type FollowUp,type FollowUpInput} from '@/services/api/sales-leads.service';
export const colors:Record<LeadStatus,string>={NEW:'bg-blue-50 text-blue-800 border-blue-200',CONTACTED:'bg-indigo-50 text-indigo-800 border-indigo-200',QUALIFIED:'bg-violet-50 text-violet-800 border-violet-200',PROPOSAL:'bg-amber-50 text-amber-800 border-amber-200',NEGOTIATION:'bg-orange-50 text-orange-800 border-orange-200',WON:'bg-emerald-50 text-emerald-800 border-emerald-200',LOST:'bg-red-50 text-red-800 border-red-200'};
