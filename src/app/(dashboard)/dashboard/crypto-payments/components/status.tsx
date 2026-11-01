'use client';
import {colors} from './shared';
import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {Wallet,ShieldCheck,RefreshCw,Plus,Pencil,Copy,Coins,CheckCircle2,ExternalLink,X,Save,FileImage,UserRound} from 'lucide-react';
import {toast} from 'sonner';
import {cryptoPaymentsService,type CryptoWallet,type CryptoWalletInput,type CryptoRequest,type CryptoRequestInput,type CryptoRequestStatus} from '@/services/api/crypto-payments.service';

export function Status({value}:{value:CryptoRequestStatus}){return <span className={`rounded-full px-3 py-1 border text-xs font-semibold ${colors[value].light}`}>{value}</span>}
