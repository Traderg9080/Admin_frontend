'use client';
import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {Wallet,ShieldCheck,RefreshCw,Plus,Pencil,Copy,Coins,CheckCircle2,ExternalLink,X,Save,FileImage,UserRound} from 'lucide-react';
import {toast} from 'sonner';
import {cryptoPaymentsService,type CryptoWallet,type CryptoWalletInput,type CryptoRequest,type CryptoRequestInput,type CryptoRequestStatus} from '@/services/api/crypto-payments.service';

export function Input({label,value,onChange,type='text'}:{label:string;value:string|number;onChange:(v:string)=>void;type?:string}){return <label className="field">{label}<input value={value} type={type} onChange={e=>onChange(e.target.value)} maxLength={500}/></label>}
