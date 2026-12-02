'use client';
import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {Coins,Wallet,History,Gift,Settings,Plus,RefreshCw,Pencil,X,Save,ArrowUpRight,ArrowDownLeft,Eye} from 'lucide-react';
import {toast} from 'sonner';
import {creditsService,type Wallet as UserWallet,type CreditTransaction,type AdjustCredits,type RewardRule,type RewardRuleInput,type CreditSettings} from '@/services/api/credits.service';

export function NumberField({label,value,onChange,min=0,step=1}:{label:string;value:number;onChange:(v:number)=>void;min?:number;step?:number}){return <label className="field">{label}<input type="number" min={min} step={step} value={value} onChange={e=>onChange(Number(e.target.value))}/></label>}
