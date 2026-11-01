'use client';
import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {Coins,Wallet,History,Gift,Settings,Plus,RefreshCw,Pencil,X,Save,ArrowUpRight,ArrowDownLeft,Eye} from 'lucide-react';
import {toast} from 'sonner';
import {creditsService,type Wallet as UserWallet,type CreditTransaction,type AdjustCredits,type RewardRule,type RewardRuleInput,type CreditSettings} from '@/services/api/credits.service';

export function Switch({enabled,onToggle,disabled,label}:{enabled:boolean;onToggle:()=>void;disabled:boolean;label:string}){return <button type="button" role="switch" aria-checked={enabled} aria-label={`${enabled?'Disable':'Enable'} ${label}`} disabled={disabled} onClick={onToggle} className="inline-flex items-center gap-2 text-xs disabled:opacity-50"><span className={`rounded-full h-6 w-11 inline-flex items-center ${enabled?'bg-emerald-600':'bg-gray-300'}`}><span className={`h-4 w-4 bg-white rounded-full shadow transition-transform ${enabled?'translate-x-6':'translate-x-1'}`}/></span>{enabled?'Enabled':'Disabled'}</button>}
