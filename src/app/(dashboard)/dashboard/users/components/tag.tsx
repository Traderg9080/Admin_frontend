'use client';
import {useMemo,useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {Search,Users,Clock3,ShieldAlert,CheckCircle2,X,ChevronLeft,ChevronRight,RefreshCw,Mail,CalendarDays,Wallet,Activity,ShieldCheck} from 'lucide-react';
import {usersService,type AdminUser,type UserStatus} from '@/services/api/users.service';
import {toast} from 'sonner';

export function Tag({status}:{status:UserStatus}){return <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${status==='ACTIVE'?'bg-emerald-50 text-emerald-700':status==='SUSPENDED'?'bg-red-50 text-red-700':'bg-amber-50 text-amber-700'}`}>{status}</span>}
