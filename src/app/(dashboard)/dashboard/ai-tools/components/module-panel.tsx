'use client';
import {useState} from 'react';
import {useQuery,useMutation} from '@tanstack/react-query';
import {toast} from 'sonner';
import {api} from '@/services/api/client';
import type {AiConfig} from '@/services/api/ai-tools.service';

const names:Record<string,string>={
  general:'General chat',chart:'Chart & strategy',signal:'Signal analysis',risk:'Risk planner',
  news:'Trading news',calendar:'Economic calendar',brief:'Daily market brief',broker:'Brokers & prop firms',
  journal:'Account auditor',overview:'Overview',watchlist:'Watchlist',calculator:'Calculators',
  checklist:'Pre-trade checklist',moving:'Why market moving?',central:'Central bank intelligence',
  impact:'News impact',prediction:'Price prediction'
};
type Rule={module:string;modelId:string;promptId:string;historyTurns:number;outputLimit:number};
type Route=Rule & {configured:boolean;instruction:string};
type Stat={module:string|null;apiModel:string|null;providerLabel:string|null;promptLabel:string|null;
  tokenSource:string|null;costSource:string|null;succeeded:boolean;inputRate:number|null;outputRate:number|null;
  _sum:{requestCount:number;inputTokens:number;outputTokens:number;estimatedCostUsd:number}};
const usd=(n:number)=>'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:9});

export default function ModulePanel({config}:{config:AiConfig}){
  const [key,choose]=useState('general');
  const [period,setPeriod]=useState('today');
  const [all,setAll]=useState(false);
  const [draft,edit]=useState<Rule|null>(null);
  const q=useQuery({queryKey:['ai-module-routes',period],queryFn:async()=>
    (await api.get<{routes:Route[];usage:Stat[]}>('/admin/ai/modules',{params:{period}})).data,
    staleTime:0,refetchOnMount:'always'});
  const save=useMutation({mutationFn:(body:Rule)=>api.put('/admin/ai/modules',body),
    onSuccess:async()=>{await q.refetch();edit(null);toast.success('Module saved');},
    onError:(e:unknown)=>toast.error(e instanceof Error?e.message:'Unable to save module')});
  const saved=q.data?.routes.find(r=>r.module===key);
  if(q.isError)return <div role="alert">Unable to load module settings. Check the backend migration and admin session. <button onClick={()=>q.refetch()}>Retry</button></div>;
  if(!saved)return <p>Loading modules…</p>;
  const value=draft??saved;
  const patch=(change:Partial<Rule>)=>edit({...value,...change});
  const model=config.models.find(m=>m.id===(value.modelId||config.textGeneration.modelId));
  const provider=config.providers.find(p=>p.id===model?.providerId);
  const prompt=config.prompts.find(p=>p.id===value.promptId);
  const rows=(q.data?.usage??[]).filter(r=>all||r.module===key);
  const sum=(f:(r:Stat)=>number)=>rows.reduce((n,r)=>n+f(r),0);
  return <div className="space-y-4">
    <form className="panel-card space-y-4" onSubmit={e=>{
      e.preventDefault();
      const {module,modelId,promptId,historyTurns,outputLimit}=value;
      save.mutate({module,modelId,promptId,historyTurns,outputLimit});
    }}>
      <h3 className="font-semibold">Module routing</h3>
      <p className="subtle">Choose a model to use its provider key and USD rates. Manage keys under API Providers and prices under AI Models.</p>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="field">Module<select disabled={save.isPending} value={key} onChange={e=>{choose(e.target.value);edit(null);}}>
          {q.data?.routes.map(r=><option key={r.module} value={r.module}>{names[r.module]||r.module}{r.configured?' • saved':''}</option>)}
        </select></label>
        <label className="field">Provider / model<select value={value.modelId} onChange={e=>patch({modelId:e.target.value})}>
          <option value="">Follow default model</option>
          {config.models.map(m=>{const p=config.providers.find(v=>v.id===m.providerId);
            return <option key={m.id} value={m.id} disabled={!m.enabled||!p?.enabled}>{p?.name} / {m.modelId}</option>;})}
        </select></label>
        <label className="field">Module prompt<select value={value.promptId} onChange={e=>patch({promptId:e.target.value})}>
          <option value="">Compact built-in instructions</option>
          {config.prompts.map(p=><option key={p.id} value={p.id} disabled={!p.enabled}>{p.name} v{p.version}</option>)}
        </select></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="field">Prior turns<input type="number" required min={0} max={6} value={value.historyTurns} onChange={e=>patch({historyTurns:Number(e.target.value)})}/></label>
          <label className="field">Output cap<input type="number" required min={64} max={32768} value={value.outputLimit} onChange={e=>patch({outputLimit:Number(e.target.value)})}/></label>
        </div>
      </div>
      <div className="rounded-xl border p-4 text-sm space-y-2">
        <strong>{provider?.name||'No provider'} / {model?.modelId||'No model'}</strong>
        <p>API key {provider?.kind==='Ollama'?'optional':provider?.apiKeyConfigured?'configured':'missing'} · USD per million tokens · Input {model?.inputCostPerMillion||'—'} · Output {model?.outputCostPerMillion||'—'}</p>
        <p>{saved.instruction}</p>
        {!saved.configured&&<p>Unconfigured modules may use a short or numbered global prompt. Saving here replaces that fallback.</p>}
        {prompt&&<details><summary>Preview selected template · {prompt.content.length} characters</summary><pre className="whitespace-pre-wrap max-h-48 overflow-auto">{prompt.content}</pre></details>}
        <p>Set prior turns to 0 for independent questions. Model and plan limits still apply.</p>
      </div>
      <button className="btn primary" disabled={save.isPending}>{save.isPending?'Saving…':'Save module'}</button>
    </form>
    <section className="panel-card space-y-4">
      <div className="flex flex-wrap gap-3 items-center">
        <h3 className="font-semibold">{all?'All modules':names[key]} usage</h3>
        <select aria-label="Period" value={period} onChange={e=>setPeriod(e.target.value)}>
          <option value="today">Today (UTC)</option><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option>
        </select>
        <label><input type="checkbox" checked={all} onChange={e=>setAll(e.target.checked)}/> All modules</label>
        <button onClick={()=>q.refetch()}>Refresh</button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Object.entries({'Requests':sum(r=>r._sum.requestCount),'Total tokens':sum(r=>r._sum.inputTokens+r._sum.outputTokens),
          'Provider cost':usd(sum(r=>r.costSource==='provider'?r._sum.estimatedCostUsd:0)),
          'Estimated cost':usd(sum(r=>r.costSource==='estimated'||!r.costSource?r._sum.estimatedCostUsd:0))}).map(([label,n])=>
          <div className="border rounded-xl p-3" key={label}><small>{label}</small><div className="font-semibold">{n.toLocaleString()}</div></div>)}
      </div>
      <div className="overflow-x-auto"><table className="w-full text-xs text-left whitespace-nowrap">
        <thead><tr>{['Module','Provider / model','Prompt','Requests','Input','Output','Total','Tokens','USD / 1M in · out','Cost','Source'].map(t=><th className="p-2" key={t}>{t}</th>)}</tr></thead>
        <tbody>{rows.map((r,i)=>{const s=r._sum;return <tr className="border-t" key={i}>
          {[names[r.module||'']||'Legacy',(r.providerLabel||'—')+' / '+(r.apiModel||'—'),r.promptLabel||'—',
            s.requestCount+(r.succeeded?'':' failed'),s.inputTokens,s.outputTokens,s.inputTokens+s.outputTokens,r.tokenSource||'legacy',
            r.inputRate==null?'—':r.inputRate+' · '+r.outputRate,
            ['unknown','unpriced'].includes(r.costSource||'')?'—':usd(s.estimatedCostUsd),r.costSource||'legacy estimate']
            .map((v,j)=><td className="p-2" key={j}>{v}</td>)}</tr>;})}</tbody>
      </table></div>
      {!rows.length&&<p>No requests in this period.</p>}
      <p className="subtle">Provider cost uses reported OpenRouter charges. Estimates use saved rates at request time. Unknown and unpriced requests are excluded from cost totals. Legacy entries appear under All modules.</p>
    </section>
  </div>;
}
