'use client';
import {useMemo,useState} from 'react';
import {useQuery,useMutation,useQueryClient} from '@tanstack/react-query';
import {Search,Users,Clock3,ShieldAlert,CheckCircle2,X,ChevronLeft,ChevronRight,RefreshCw,Mail,CalendarDays,Wallet,Activity,ShieldCheck} from 'lucide-react';
import {usersService,type AdminUser,type UserStatus} from '@/services/api/users.service';
import {toast} from 'sonner';

export function Field({label,value}:{label:string;value:React.ReactNode}){return <div className="rounded-xl bg-gray-50 border border-gray-100 p-3"><div className="text-[10px] text-gray-500 mb-1">{label}</div><div className="text-xs font-semibold break-words">{value}</div></div>}
