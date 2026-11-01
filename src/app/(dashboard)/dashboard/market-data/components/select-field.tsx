'use client';
import {useState} from 'react';
import {useMutation,useQuery,useQueryClient} from '@tanstack/react-query';
import {Activity,CalendarDays,ChartNoAxesCombined,Newspaper,Plus,RefreshCw,Pencil,Trash2,Server,TestTube2,X,Save} from 'lucide-react';
import {toast} from 'sonner';
import {marketDataService,type MarketConfig,type MarketKind,type MarketRecord,type MarketProvider,type MarketProviderInput,type Instrument,type NewsSource,type CalendarSource} from '@/services/api/market-data.service';

export function SelectField({label,value,options,onChange}:{label:string;value:string;options:{value:string;label:string}[];onChange:(v:string)=>void}){return <label className="field">{label}<select value={value} onChange={e=>onChange(e.target.value)}><option value="">Choose...</option>{options.map(v=><option key={v.value} value={v.value}>{v.label}</option>)}</select></label>}
