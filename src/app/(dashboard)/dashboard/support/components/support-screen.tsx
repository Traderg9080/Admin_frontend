"use client";
import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CalendarDays, CheckCircle2, Clock3, ExternalLink, LifeBuoy, Mail, MapPin, MessageSquareText, Phone, RefreshCw, Search, Send, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { supportService, type SupportPriority, type SupportStatus, type SupportTicket } from "@/services/api/support.service";
import { passportBuilderService } from "@/services/api/passport-builder.service";
import { UserPassportCard } from "../../trader-passports/components/user-passport-card";

const statuses: Array<"ALL" | SupportStatus> = ["ALL", "OPEN", "IN_PROGRESS", "WAITING_FOR_USER", "RESOLVED", "CLOSED"];
const priorities: Array<"ALL" | SupportPriority> = ["ALL", "LOW", "MEDIUM", "HIGH", "URGENT"];
const label = (value: string) => value.toLowerCase().replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const dateTime = (value: string) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
const errorMessage = (error: unknown) => {
  if (error && typeof error === "object" && "userMessage" in error) return String((error as { userMessage: unknown }).userMessage);
  return error instanceof Error ? error.message : "The support action could not be completed.";
};

function StatusPill({ status }: { status: string }) {
  const style = status === "RESOLVED" || status === "CLOSED" ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : status === "WAITING_FOR_USER" ? "bg-amber-50 text-amber-700 ring-amber-200" : "bg-sky-50 text-sky-700 ring-sky-200";
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${style}`}>{label(status)}</span>;
}

function ProfileAvatar({ name, src, size = 56 }: { name: string; src?: string | null; size?: number }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  const initials = (name || "U").split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "U";
  if (src && !failed) {
    return <img src={src} alt={`${name || "User"} profile`} onError={() => setFailed(true)} className="shrink-0 rounded-full border border-white/20 bg-white/10 object-cover shadow-sm" style={{ width: size, height: size }} />;
  }
  return <div aria-label={`${name || "User"} profile placeholder`} className="grid shrink-0 place-items-center rounded-full border border-white/20 bg-white/15 font-bold text-white shadow-sm" style={{ width: size, height: size, fontSize: Math.max(11, size * 0.27) }}>{initials}</div>;
}

export default function SupportScreen() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<"ALL" | SupportStatus>("ALL");
  const [priority, setPriority] = useState<"ALL" | SupportPriority>("ALL");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [reply, setReply] = useState("");
  const [notice, setNotice] = useState("");
  const [showUserDetails, setShowUserDetails] = useState(false);

  const listQuery = useQuery({ queryKey: ["admin", "support", status, priority, search], queryFn: () => supportService.list({ status, priority, search }), refetchInterval: 15000, refetchOnWindowFocus: true });
  const tickets = listQuery.data?.tickets ?? [];
  useEffect(() => { if (!selectedId && tickets.length) setSelectedId(tickets[0].id); else if (selectedId && !tickets.some((ticket) => ticket.id === selectedId) && tickets.length) setSelectedId(tickets[0].id); }, [tickets, selectedId]);
  const assigneesQuery = useQuery({ queryKey: ["admin", "support", "assignees"], queryFn: supportService.assignees, staleTime: 60000 });
  const detailQuery = useQuery({ queryKey: ["admin", "support", "ticket", selectedId], queryFn: () => supportService.get(selectedId), enabled: Boolean(selectedId), refetchInterval: selectedId ? 12000 : false, refetchOnWindowFocus: true });
  const selected = detailQuery.data;
  const passportLookupQuery = useQuery({
    queryKey: ["admin", "support", "user-passport", selected?.user?.id],
    queryFn: async () => {
      const userId = selected?.user?.id;
      if (!userId) return null;
      const page = await passportBuilderService.listSubmissions({ page: 1, pageSize: 100, search: userId });
      const match = page.items.find((submission) => submission.userId === userId);
      return match ? passportBuilderService.getSubmission(match.id) : null;
    },
    enabled: showUserDetails && Boolean(selected?.user?.id),
    staleTime: 30000,
  });
  const passportFieldsQuery = useQuery({
    queryKey: ["admin", "support", "passport-fields"],
    queryFn: passportBuilderService.listFields,
    enabled: showUserDetails,
    staleTime: 60000,
  });
  const stats = listQuery.data?.stats ?? { total: 0, open: 0, waiting: 0, resolved: 0 };

  const refresh = async () => { await queryClient.invalidateQueries({ queryKey: ["admin", "support"] }); };
  const updateMutation = useMutation({ mutationFn: (values: Partial<Pick<SupportTicket, "status" | "priority" | "assignedAdminId">>) => supportService.update(selectedId, values), onSuccess: async (ticket) => { queryClient.setQueryData(["admin", "support", "ticket", selectedId], ticket); await refresh(); toast.success("Support ticket updated."); }, onError: (error) => toast.error(errorMessage(error)) });
  const replyMutation = useMutation({ mutationFn: (message: string) => supportService.reply(selectedId, message), onSuccess: async (ticket) => { queryClient.setQueryData(["admin", "support", "ticket", selectedId], ticket); setReply(""); await refresh(); toast.success("Reply sent to the user."); }, onError: (error) => toast.error(errorMessage(error)) });

  async function submitReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (reply.trim().length < 2) { setNotice("Write at least 2 characters before sending."); return; }
    setNotice(""); replyMutation.mutate(reply.trim());
  }

  return <main className="space-y-5 p-4 md:p-6">
    <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3"><div className="grid h-11 w-11 place-items-center rounded-xl bg-slate-900 text-white"><LifeBuoy size={21}/></div><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-slate-400">CUSTOMER CARE</p><h1 className="text-xl font-bold tracking-tight text-slate-900">Help &amp; Support</h1><p className="text-xs text-slate-500">Manage user support tickets and reply from one workspace.</p></div></div>
      <button onClick={() => void refresh()} disabled={listQuery.isFetching} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"><RefreshCw size={14} className={listQuery.isFetching ? "animate-spin" : ""}/> Refresh</button>
    </header>

    <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {[{ label: "All tickets", value: stats.total, icon: MessageSquareText }, { label: "Open / In progress", value: stats.open, icon: AlertCircle }, { label: "Waiting for user", value: stats.waiting, icon: Clock3 }, { label: "Resolved", value: stats.resolved, icon: CheckCircle2 }].map((item) => <article key={item.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><div className="flex items-center justify-between text-xs text-slate-500"><span>{item.label}</span><item.icon size={16}/></div><strong className="mt-2 block text-2xl font-bold text-slate-900">{item.value}</strong></article>)}
    </section>

    <section className="grid min-h-[620px] grid-cols-1 gap-4 xl:grid-cols-[390px_minmax(0,1fr)]">
      <aside className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-3 border-b border-slate-100 p-4"><div className="flex items-center justify-between"><h2 className="font-bold text-slate-900">Inbox</h2><span className="text-[11px] text-slate-400">{tickets.length} shown</span></div><div className="relative"><Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search ticket, subject or user" className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-xs text-slate-800 outline-none focus:border-slate-400"/></div><div className="grid grid-cols-2 gap-2"><select value={status} onChange={(event) => setStatus(event.target.value as typeof status)} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-[11px] text-slate-700">{statuses.map((value) => <option key={value} value={value}>{value === "ALL" ? "All statuses" : label(value)}</option>)}</select><select value={priority} onChange={(event) => setPriority(event.target.value as typeof priority)} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-[11px] text-slate-700">{priorities.map((value) => <option key={value} value={value}>{value === "ALL" ? "All priorities" : label(value)}</option>)}</select></div></div>
        <div className="flex-1 overflow-y-auto p-2">{listQuery.isLoading ? <p className="p-6 text-center text-xs text-slate-400">Loading support inbox…</p> : listQuery.isError ? <p className="p-6 text-center text-xs text-rose-600">{errorMessage(listQuery.error)}</p> : tickets.length ? tickets.map((ticket) => <button key={ticket.id} onClick={() => setSelectedId(ticket.id)} className={`mb-1 w-full rounded-xl border p-3 text-left transition ${selectedId === ticket.id ? "border-slate-400 bg-slate-50" : "border-transparent hover:bg-slate-50"}`}><div className="flex items-center justify-between gap-2"><span className="text-[10px] font-bold tracking-wide text-slate-400">{ticket.ticketNumber}</span><StatusPill status={ticket.status}/></div><strong className="mt-2 block truncate text-sm text-slate-900">{ticket.subject}</strong><div className="mt-2 flex items-center justify-between gap-2"><div className="flex min-w-0 items-center gap-2"><ProfileAvatar name={ticket.user?.name ?? "User"} src={ticket.user?.avatarUrl} size={30}/><div className="min-w-0"><span className="block truncate text-[11px] text-slate-600">{ticket.user?.name ?? "User"} · {label(ticket.category)}</span><span className="block truncate text-[10px] text-slate-400">{ticket.user?.email ?? "Email not available"}</span></div></div><span className="shrink-0 text-[10px] text-slate-400">{new Date(ticket.updatedAt).toLocaleDateString("en-IN")}</span></div><p className="mt-2 truncate text-[11px] text-slate-400">{ticket.messages?.[0]?.body ?? "No messages"}</p></button>) : <div className="p-8 text-center text-xs text-slate-400">No support tickets match these filters.</div>}</div>
      </aside>

      <section className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {selected ? <>
          <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 p-4 md:p-5"><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">{selected.ticketNumber}</p><h2 className="mt-1 break-words text-lg font-bold text-slate-900">{selected.subject}</h2><div className="mt-2 flex flex-wrap items-center gap-2"><StatusPill status={selected.status}/><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">{label(selected.priority)} priority</span><span className="text-[10px] text-slate-400">{label(selected.category)}</span></div></div><div className="grid min-w-[300px] grid-cols-3 gap-2"><label className="text-[10px] font-semibold text-slate-500">Status<select value={selected.status} onChange={(event) => updateMutation.mutate({ status: event.target.value as SupportStatus })} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-800">{statuses.filter((value) => value !== "ALL").map((value) => <option key={value} value={value}>{label(value)}</option>)}</select></label><label className="text-[10px] font-semibold text-slate-500">Priority<select value={selected.priority} onChange={(event) => updateMutation.mutate({ priority: event.target.value as SupportPriority })} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-800">{priorities.filter((value) => value !== "ALL").map((value) => <option key={value} value={value}>{label(value)}</option>)}</select></label><label className="text-[10px] font-semibold text-slate-500">Assigned to<select value={selected.assignedAdminId ?? ""} onChange={(event) => updateMutation.mutate({ assignedAdminId: event.target.value || null })} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs text-slate-800"><option value="">Unassigned</option>{(assigneesQuery.data ?? []).map((admin) => <option key={admin.id} value={admin.id}>{admin.name}</option>)}</select></label></div></header>
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-3 text-xs"><div className="grid h-8 w-8 place-items-center rounded-full bg-white text-slate-500 ring-1 ring-slate-200"><UserRound size={15}/></div><div className="min-w-0"><strong className="block truncate text-slate-800">{selected.user?.name ?? "Unknown user"}</strong><a className="block truncate text-[10px] text-slate-600 hover:underline" href={selected.user?.email ? `mailto:${selected.user.email}` : undefined}>{selected.user?.email ?? "No email"}</a></div><button type="button" onClick={() => setShowUserDetails(true)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-slate-700 hover:bg-slate-100">View user details <ExternalLink size={11}/></button><span className="ml-auto text-[10px] text-slate-400">Created {dateTime(selected.createdAt)}</span></div>
          <div className="flex-1 space-y-4 overflow-y-auto p-4 md:p-5">{(selected.messages ?? []).map((message) => <article key={message.id} className={`max-w-[86%] rounded-2xl border p-4 ${message.senderType === "ADMIN" ? "ml-auto border-slate-800 bg-slate-900 text-white" : "border-slate-200 bg-slate-50 text-slate-800"}`}><div className="flex items-center justify-between gap-4 text-[10px]"><strong>{message.senderType === "ADMIN" ? message.senderName || "Support team" : message.senderName || selected.user?.name || "User"}</strong><time className={message.senderType === "ADMIN" ? "text-slate-400" : "text-slate-400"}>{dateTime(message.createdAt)}</time></div><p className="mt-2 whitespace-pre-wrap break-words text-xs leading-6">{message.body}</p>{Array.isArray(message.attachments) && message.attachments.map((attachment, index) => <a key={`${message.id}-${index}`} href={attachment.data} download={attachment.name} target="_blank" rel="noreferrer" className="mt-2 block text-[10px] underline">Attachment: {attachment.name}</a>)}</article>)}</div>
          <form onSubmit={submitReply} className="border-t border-slate-100 p-4"><textarea value={reply} onChange={(event) => setReply(event.target.value)} rows={3} maxLength={8000} placeholder="Write a response to the user…" className="w-full resize-y rounded-xl border border-slate-200 p-3 text-xs text-slate-800 outline-none focus:border-slate-400"/><div className="mt-2 flex items-center justify-between gap-3"><span className="text-[10px] text-slate-400">The user will receive a notification when you reply.</span><button disabled={replyMutation.isPending || reply.trim().length < 2} className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-700 disabled:opacity-40">{replyMutation.isPending ? "Sending…" : "Send reply"}<Send size={14}/></button></div>{notice && <p className="mt-2 text-[11px] text-rose-600">{notice}</p>}</form>
        </> : <div className="m-auto max-w-sm p-8 text-center"><LifeBuoy size={28} className="mx-auto text-slate-300"/><h3 className="mt-3 font-bold text-slate-800">Choose a support ticket</h3><p className="mt-1 text-xs leading-5 text-slate-500">Select a conversation from the inbox to review the issue and reply to the user.</p></div>}
        {detailQuery.isFetching && selected && <div className="flex items-center justify-center gap-2 border-t border-slate-100 py-2 text-[10px] text-slate-400"><RefreshCw size={11} className="animate-spin"/> Syncing latest messages</div>}
      </section>
    </section>
    {showUserDetails && selected && <div className="fixed inset-0 z-[90] flex justify-end bg-black/40" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowUserDetails(false); }}>
      <section role="dialog" aria-modal="true" aria-label="User details and trader passport" className="h-full w-full max-w-2xl overflow-y-auto bg-[#f8f9fb] p-5 shadow-2xl sm:p-8">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-gray-400">TRADER BRIDGE · SUPPORT</p><h3 className="mt-1 text-lg font-semibold text-slate-900">User details &amp; Trader Passport</h3><p className="mt-1 text-xs text-slate-500">Account information and submitted passport answers</p></div>
          <button className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50" aria-label="Close user details" onClick={() => setShowUserDetails(false)}><X size={18}/></button>
        </div>

        <section className="mb-5 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-[#20262f] p-5 text-white sm:p-6">
            <div className="flex items-start justify-between gap-3"><div className="text-[10px] font-semibold uppercase tracking-[.22em] text-gray-300">Requester profile</div><span className="rounded-full bg-white/15 px-3 py-1 text-[9px] font-semibold tracking-wide">SUPPORT USER</span></div>
            <div className="mt-5 flex items-center gap-4"><ProfileAvatar name={selected.user?.name ?? "Unknown user"} src={selected.user?.avatarUrl} size={68}/><div className="min-w-0"><h4 className="break-words text-lg font-semibold">{selected.user?.name ?? "Unknown user"}</h4><p className="mt-1 break-all text-xs text-gray-300">{selected.user?.email ?? "Email not available"}</p><p className="mt-2 break-all text-[10px] text-gray-400">{selected.user?.id ?? "User ID not available"}</p>{selected.user?.avatarUrl ? <a href={selected.user.avatarUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex text-[10px] font-semibold text-gray-200 underline underline-offset-2">Open profile photo</a> : <span className="mt-2 block text-[10px] text-gray-400">No profile photo uploaded</span>}</div></div>
          </div>
          <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5">
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="flex items-center gap-1.5 text-[10px] text-slate-500"><Mail size={12}/> Email</span>{selected.user?.email ? <a className="mt-1 block break-all text-xs font-semibold text-slate-800 hover:underline" href={`mailto:${selected.user.email}`}>{selected.user.email}</a> : <p className="mt-1 text-xs text-slate-400">Not provided</p>}</div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="flex items-center gap-1.5 text-[10px] text-slate-500"><Phone size={12}/> Phone</span>{selected.user?.phone ? <a className="mt-1 block break-all text-xs font-semibold text-slate-800 hover:underline" href={`tel:${selected.user.phone}`}>{selected.user.phone}</a> : <p className="mt-1 text-xs text-slate-400">Not provided</p>}</div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="text-[10px] text-slate-500">WhatsApp number</span><p className="mt-1 break-all text-xs font-semibold text-slate-800">{selected.user?.whatsappNumber || "Not provided"}</p></div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="text-[10px] text-slate-500">Career / Profession</span><p className="mt-1 break-words text-xs font-semibold text-slate-800">{selected.user?.career || "Not provided"}</p></div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="flex items-center gap-1.5 text-[10px] text-slate-500"><MapPin size={12}/> Country</span><p className="mt-1 text-xs font-semibold text-slate-800">{selected.user?.country ?? "Not provided"}</p></div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="text-[10px] text-slate-500">Account status</span><p className="mt-1 text-xs font-semibold text-slate-800">{selected.user?.status ? label(selected.user.status) : "Not available"}</p></div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="text-[10px] text-slate-500">Subscription plan</span><p className="mt-1 text-xs font-semibold text-slate-800">{selected.user?.planLabel || "None"}</p></div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="text-[10px] text-slate-500">Available credits</span><p className="mt-1 text-xs font-semibold text-slate-800">{typeof selected.user?.credits === "number" ? selected.user.credits.toLocaleString("en-IN") : "Not available"}</p></div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="text-[10px] text-slate-500">AI requests</span><p className="mt-1 text-xs font-semibold text-slate-800">{typeof selected.user?.aiRequests === "number" ? selected.user.aiRequests.toLocaleString("en-IN") : "Not available"}</p></div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="text-[10px] text-slate-500">Email verification</span><p className="mt-1 text-xs font-semibold text-slate-800">{typeof selected.user?.emailVerified === "boolean" ? (selected.user.emailVerified ? "Verified" : "Not verified") : "Not available"}</p></div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="flex items-center gap-1.5 text-[10px] text-slate-500"><CalendarDays size={12}/> Joined</span><p className="mt-1 text-xs font-semibold text-slate-800">{selected.user?.joinedAt ? dateTime(selected.user.joinedAt) : "Not available"}</p></div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="text-[10px] text-slate-500">Last login</span><p className="mt-1 text-xs font-semibold text-slate-800">{selected.user?.lastLoginAt ? dateTime(selected.user.lastLoginAt) : "Not available"}</p></div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="text-[10px] text-slate-500">Last active</span><p className="mt-1 text-xs font-semibold text-slate-800">{selected.user?.lastActiveAt ? dateTime(selected.user.lastActiveAt) : "Not available"}</p></div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3"><span className="text-[10px] text-slate-500">Subscription ends</span><p className="mt-1 text-xs font-semibold text-slate-800">{selected.user?.subscriptionEndsAt ? dateTime(selected.user.subscriptionEndsAt) : "Not available"}</p></div>
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-3 sm:col-span-2"><span className="text-[10px] text-slate-500">Account created</span><p className="mt-1 text-xs font-semibold text-slate-800">{selected.user?.createdAt ? dateTime(selected.user.createdAt) : "Not available"}</p></div>
          </div>
        </section>

        <div className="mb-3 flex items-center justify-between gap-3"><div><h4 className="text-sm font-semibold text-slate-900">Trader Passport</h4><p className="mt-1 text-[11px] text-slate-500">The same passport card used in Trader Passport Management</p></div><span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[9px] font-semibold text-slate-500">USER RECORD</span></div>
        {passportLookupQuery.isPending || passportFieldsQuery.isPending ? <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">Loading passport details…</div> : null}
        {passportLookupQuery.isError || passportFieldsQuery.isError ? <div className="rounded-2xl border border-rose-200 bg-white p-5 text-xs text-rose-600">Unable to load the user's passport details. Please refresh and try again.</div> : null}
        {!passportLookupQuery.isPending && !passportLookupQuery.isError && passportLookupQuery.data === null ? <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><UserRound size={24} className="mx-auto text-slate-300"/><h5 className="mt-3 text-sm font-semibold text-slate-800">No Trader Passport submitted</h5><p className="mt-1 text-xs leading-5 text-slate-500">This user has not submitted a Trader Passport yet.</p></div> : null}
        {passportLookupQuery.data && <UserPassportCard submission={passportLookupQuery.data} fields={passportFieldsQuery.data ?? []}/>}
      </section>
    </div>}
  </main>;
}
