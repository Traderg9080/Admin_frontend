import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {Wallet,ShieldCheck,RefreshCw,Plus,Pencil,Copy,Coins,CheckCircle2,ExternalLink,X,Save,FileImage,UserRound} from 'lucide-react';
import {toast} from 'sonner';
import {cryptoPaymentsService,type CryptoWallet,type CryptoWalletInput,type CryptoRequest,type CryptoRequestInput,type CryptoRequestStatus} from '@/services/api/crypto-payments.service';
const statuses=['ALL','PENDING','VERIFYING','VERIFIED','APPROVED','REJECTED'] as const;
export const colors:{[K in (typeof statuses)[number]]:{light:string;active:string}}={ALL:{light:'bg-gray-50 text-gray-700 border-gray-200',active:'bg-[#30343a] text-white border-[#30343a]'},PENDING:{light:'bg-amber-50 text-amber-800 border-amber-200',active:'bg-amber-600 text-white border-amber-600'},VERIFYING:{light:'bg-purple-50 text-purple-800 border-purple-200',active:'bg-purple-600 text-white border-purple-600'},VERIFIED:{light:'bg-blue-50 text-blue-800 border-blue-200',active:'bg-blue-600 text-white border-blue-600'},APPROVED:{light:'bg-emerald-50 text-emerald-800 border-emerald-200',active:'bg-emerald-600 text-white border-emerald-600'},REJECTED:{light:'bg-red-50 text-red-800 border-red-200',active:'bg-red-600 text-white border-red-600'}};
