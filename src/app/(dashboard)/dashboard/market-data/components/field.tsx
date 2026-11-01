'use client';
import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {Activity,CalendarDays,ChartNoAxesCombined,Newspaper,Plus,RefreshCw,Pencil,Trash2,Server,TestTube2,X,Save} from 'lucide-react';
import {toast} from 'sonner';
import {marketDataService,type MarketConfig,type MarketKind,type MarketRecord,type MarketProvider,type MarketProviderInput,type Instrument,type NewsSource,type CalendarSource} from '@/services/api/market-data.service';

export function Field({label,value,onChange,type='text',placeholder}:{label:string;value:string|number;onChange:(s:string)=>void;type?:string;placeholder?:string}){return <label className="field">{label}<input value={value} type={type} placeholder={placeholder} onChange={e=>onChange(e.target.value)} maxLength={400}/></label>}
