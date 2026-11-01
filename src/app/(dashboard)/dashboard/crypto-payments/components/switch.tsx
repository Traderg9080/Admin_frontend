'use client';
import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {Wallet,ShieldCheck,RefreshCw,Plus,Pencil,Copy,Coins,CheckCircle2,ExternalLink,X,Save,FileImage,UserRound} from 'lucide-react';
import {toast} from 'sonner';
import {cryptoPaymentsService,type CryptoWallet,type CryptoWalletInput,type CryptoRequest,type CryptoRequestInput,type CryptoRequestStatus} from '@/services/api/crypto-payments.service';

export function Switch({checked,onClick,disabled,label}:{checked:boolean;onClick:()=>void;disabled?:boolean;label:string}){return <button type="button" role="switch" aria-checked={checked} aria-label={`${checked?'Disable':'Enable'} ${label}`} disabled={disabled} onClick={onClick} className="flex items-center gap-2 text-xs disabled:opacity-50"><span className={`flex items-center w-11 h-6 rounded-full ${checked?'bg-emerald-600':'bg-gray-300'}`}><span className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${checked?'translate-x-6':'translate-x-1'}`}/></span>{checked?'Enabled':'Disabled'}</button>}
