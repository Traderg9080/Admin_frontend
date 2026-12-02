'use client';

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Activity, BarChart3, CalendarDays, CheckCircle2, Clock3, RefreshCw, Search, Users, XCircle, Archive, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdminPoll, pollingService } from "@/services/api/polling.service";

type Voter = { id: string; userId: string; name: string; email: string | null; choices: Array<{id:string;label:string}>; votedAt: string };
const dateLabel = (value: string | null) => value ? new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"}).format(new Date(value)) : "Not scheduled";
const statusClass: Record<string,string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700",
  DRAFT: "bg-amber-50 text-amber-700",
  CLOSED: "bg-gray-100 text-gray-600",
  ARCHIVED: "bg-rose-50 text-rose-700"
};

export default function PollingScreen() {
  const [polls,setPolls]=useState<AdminPoll[]>([]);
  const [loading,setLoading]=useState(true);
  const [refreshing,setRefreshing]=useState(false);
  const [search,setSearch]=useState("");
  const [filter,setFilter]=useState("ALL");
  const [selected,setSelected]=useState<AdminPoll|null>(null);
  const [voters,setVoters]=useState<Voter[]>([]);
  const [votersLoading,setVotersLoading]=useState(false);

  async function load(showSpinner=true) {
    if(showSpinner) setLoading(true); else setRefreshing(true);
    try { setPolls(await pollingService.list()); }
    catch(e) { toast.error(e instanceof Error ? e.message : "Could not load polls from the backend."); }
    finally { setLoading(false); setRefreshing(false); }
  }
  useEffect(()=>{ void load(); },[]);

  async function openPoll(poll:AdminPoll) {
    setSelected(poll); setVoters([]); setVotersLoading(true);
    try {
      const result=await pollingService.voters(poll.id);
      setVoters(result.voters);
    } catch(e) { toast.error(e instanceof Error ? e.message : "Could not load voter records."); }
    finally { setVotersLoading(false); }
  }
  async function archive(poll:AdminPoll) {
    if(!window.confirm(`Archive "${poll.question}"? Existing votes will remain saved.`)) return;
    try {
      await pollingService.archive(poll.id);
      toast.success("Poll archived.");
      setSelected(null);
      await load(false);
    } catch(e) { toast.error(e instanceof Error ? e.message : "Could not archive poll."); }
  }

  async function permanentlyDelete(poll:AdminPoll) {
    const warning = `Permanently delete "${poll.question}"? This also deletes all votes and voter records. This cannot be undone.`;
    if(!window.confirm(warning)) return;
    try {
      await pollingService.deletePermanently(poll.id);
      toast.success("Poll and its vote records permanently deleted.");
      if(selected?.id===poll.id) setSelected(null);
      await load(false);
    } catch(e) { toast.error(e instanceof Error ? e.message : "Could not permanently delete poll."); }
  }

  const filtered=useMemo(()=>polls.filter(p=>{
    const match=`${p.question} ${p.description} ${p.category}`.toLowerCase().includes(search.toLowerCase());
    return match && (filter==="ALL" || p.status===filter);
  }),[polls,search,filter]);
  const active=polls.filter(p=>p.status==="ACTIVE").length;
  const responses=polls.reduce((n,p)=>n+p.totalVotes,0);

  if(selected) return <div className="space-y-5 pb-8">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><button onClick={()=>setSelected(null)} className="mb-2 text-xs font-semibold text-gray-500 hover:text-gray-900">← Back to all polls</button><h2 className="text-xl font-semibold">Poll results</h2><p className="subtle mt-1">Live results and real voter records from the database.</p></div>
      <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusClass[selected.status]??statusClass.CLOSED}`}>{selected.status}</span>
    </div>
    <section className="panel-card space-y-3">
      <div className="text-xs font-semibold uppercase tracking-wider text-gray-400">{selected.category}</div>
      {selected.bannerImage && <img src={selected.bannerImage} alt="Poll banner" className="h-44 w-full rounded-xl object-cover"/>}
      <h3 className="text-lg font-semibold">{selected.icon ? `${selected.icon} ` : ""}{selected.question}</h3>
      {selected.description&&<p className="text-sm text-gray-500">{selected.description}</p>}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-gray-50 p-3"><div className="text-xs text-gray-500">Total responses</div><div className="mt-1 text-2xl font-semibold">{selected.totalVotes}</div></div>
        <div className="rounded-xl bg-gray-50 p-3"><div className="text-xs text-gray-500">Answer options</div><div className="mt-1 text-2xl font-semibold">{selected.options.length}</div></div>
        <div className="rounded-xl bg-gray-50 p-3"><div className="text-xs text-gray-500">Voting closes</div><div className="mt-2 text-sm font-semibold">{dateLabel(selected.endsAt)}</div></div>
      </div>
      <div className="space-y-4 border-t pt-4">
        <div className="flex items-center justify-between"><h4 className="text-sm font-semibold">Answer distribution</h4><span className="text-xs text-gray-500">{selected.totalVotes} voters</span></div>
        {selected.options.map(option=>{
          const pct=selected.totalVotes?Math.round(option.votes/selected.totalVotes*100):0;
          return <div key={option.id} className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-sm"><span className="flex min-w-0 items-center gap-2">{option.imageData && <img src={option.imageData} alt="" className="h-9 w-12 rounded-md object-cover"/>}{option.label}</span><span className="shrink-0 text-gray-500">{option.votes} votes · {pct}%</span></div>
            <div className="h-2 overflow-hidden rounded-full bg-gray-100"><div className="h-full rounded-full bg-slate-700" style={{width:`${pct}%`}}/></div>
          </div>;
        })}
        {!selected.options.length&&<p className="text-sm text-gray-400">No options found for this poll.</p>}
      </div>
    </section>
    <section className="panel-card">
      <div className="mb-4 flex items-center justify-between"><div><h3 className="text-sm font-semibold">Voter records</h3><p className="subtle mt-1">Loaded from poll ballots and registered user accounts.</p></div><span className="text-xs text-gray-500">{voters.length} shown</span></div>
      {votersLoading?<p className="py-8 text-center text-sm text-gray-500">Loading voter records…</p>:voters.length?
        <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-xs"><thead><tr className="border-b text-[10px] uppercase text-gray-400"><th className="p-3">Voter</th><th className="p-3">Selected answer</th><th className="p-3">Voted at</th></tr></thead><tbody>{voters.map(v=><tr key={v.id} className="border-b last:border-0"><td className="p-3"><div className="font-semibold">{v.name}</div><div className="mt-1 text-gray-500">{v.email??"No email"}</div></td><td className="p-3">{v.choices.map(c=>c.label).join(", ")||"—"}</td><td className="p-3 text-gray-500">{dateLabel(v.votedAt)}</td></tr>)}</tbody></table></div>
        :<p className="py-8 text-center text-sm text-gray-400">No one has voted in this poll yet.</p>}
    </section>
    <div className="flex flex-wrap justify-end gap-2">
      {selected.status!=="ARCHIVED"&&<button className="btn" onClick={()=>void archive(selected)}><Archive size={14}/> Archive poll</button>}
      <button className="btn border border-red-200 text-red-700 hover:bg-red-50" onClick={()=>void permanentlyDelete(selected)}><Trash2 size={14}/> Delete permanently</button>
    </div>
  </div>;

  return <div className="space-y-5 pb-8">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-xl font-semibold">Polling &amp; Community Feedback</h2><p className="subtle mt-1">Manage live polls, create new polls, and review actual user votes.</p></div><div className="flex gap-2"><button className="btn" disabled={refreshing} onClick={()=>void load(false)}><RefreshCw size={14} className={refreshing?"animate-spin":""}/> Refresh</button><Link className="btn primary" href="/dashboard/polling/create">＋ Create poll</Link></div></div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="stat-card"><BarChart3 size={17} className="text-gray-400"/><div className="stat-value">{polls.length}</div><div className="stat-title">Total polls</div></div>
      <div className="stat-card"><Activity size={17} className="text-gray-400"/><div className="stat-value">{active}</div><div className="stat-title">Active polls</div></div>
      <div className="stat-card"><Users size={17} className="text-gray-400"/><div className="stat-value">{responses}</div><div className="stat-title">Total responses</div></div>
    </div>
    <section className="panel-card">
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="flex min-w-48 flex-1 items-center gap-2 rounded-xl border bg-white px-3"><Search size={15} className="text-gray-400"/><input className="w-full py-3 text-xs outline-none" placeholder="Search question or category…" value={search} onChange={e=>setSearch(e.target.value)}/></div>
        <select className="rounded-xl border bg-white p-3 text-xs" value={filter} onChange={e=>setFilter(e.target.value)}><option value="ALL">All statuses</option><option value="ACTIVE">Active</option><option value="DRAFT">Draft</option><option value="CLOSED">Closed</option><option value="ARCHIVED">Archived</option></select>
      </div>
      {loading?<p className="py-12 text-center text-sm text-gray-500">Loading polls from backend…</p>:filtered.length?
        <div className="space-y-3">{filtered.map(p=><article key={p.id} className="rounded-2xl border border-gray-200 bg-white p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusClass[p.status]??statusClass.CLOSED}`}>{p.status}</span><span className="text-[10px] text-gray-400">{p.category}</span><span className="text-[10px] text-gray-400">{p.allowMultiple?"Multiple choice":"Single choice"}</span></div><h3 className="mt-2 font-semibold">{p.question}</h3><p className="mt-1 line-clamp-2 text-xs text-gray-500">{p.description||"No description"}</p><div className="mt-3 flex flex-wrap gap-4 text-[10px] text-gray-500"><span className="inline-flex items-center gap-1"><Users size={12}/>{p.totalVotes} responses</span><span className="inline-flex items-center gap-1"><CalendarDays size={12}/>Start: {dateLabel(p.startsAt)}</span><span className="inline-flex items-center gap-1"><Clock3 size={12}/>End: {dateLabel(p.endsAt)}</span></div></div>
            <div className="flex shrink-0 flex-wrap gap-2"><button className="btn primary" onClick={()=>void openPoll(p)}><BarChart3 size={14}/> View results</button>{p.status!=="ARCHIVED"&&<button className="btn" title="Archive poll" onClick={()=>void archive(p)}><Archive size={14}/> Archive</button>}<button className="btn border border-red-200 text-red-700 hover:bg-red-50" title="Permanently delete poll and all votes" onClick={()=>void permanentlyDelete(p)}><Trash2 size={14}/> Delete</button></div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">{p.options.map(o=><span key={o.id} className="rounded-lg bg-gray-50 px-2.5 py-1.5 text-[10px] text-gray-600">{o.label} · {o.votes}</span>)}</div>
        </article>)}</div>
        :<div className="py-12 text-center"><div className="text-sm font-semibold">No polls found</div><p className="mt-1 text-xs text-gray-500">Create a poll to publish a real question for users.</p><Link className="btn primary mt-4 inline-flex" href="/dashboard/polling/create">Create first poll</Link></div>}
    </section>
  </div>;
}
