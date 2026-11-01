'use client';
import {useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import {Area,AreaChart,Bar,BarChart,CartesianGrid,Legend,Line,LineChart,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {BarChart3,Wallet,Users,Layers3,BrainCircuit,Coins,Download,RefreshCw,CalendarDays} from 'lucide-react';
import {toast} from 'sonner';
import {reportsService,type ReportPeriod,type ReportsData} from '@/services/api/reports.service';

export function ChartBox({title,subtitle,children}:{title:string;subtitle:string;children:React.ReactNode}){return <div className="panel-card"><h3 className="text-sm font-semibold">{title}</h3><p className="subtle mt-1">{subtitle}</p><div className="h-72 mt-5">{children}</div></div>}
