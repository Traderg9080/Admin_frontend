'use client';
import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {Activity,CalendarDays,ChartNoAxesCombined,Newspaper,Plus,RefreshCw,Pencil,Trash2,Server,TestTube2,X,Save} from 'lucide-react';
import {toast} from 'sonner';
import {marketDataService,type MarketConfig,type MarketKind,type MarketRecord,type MarketProvider,type MarketProviderInput,type Instrument,type NewsSource,type CalendarSource} from '@/services/api/market-data.service';

export function Switch({enabled,disabled,onClick,label}:{enabled:boolean;disabled?:boolean;onClick:()=>void;label:string}){return <button type="button" role="switch" aria-checked={enabled} aria-label={`${enabled?'Disable':'Enable'} ${label}`} onClick={onClick} disabled={disabled} className="inline-flex items-center gap-2 text-xs disabled:opacity-50"><span className={`inline-flex h-6 w-11 items-center rounded-full ${enabled?'bg-emerald-600':'bg-gray-300'}`}><span className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${enabled?'translate-x-6':'translate-x-1'}`}/></span><span className={enabled?'text-emerald-700':'text-gray-500'}>{enabled?'Enabled':'Disabled'}</span></button>}
