"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Activity, AlertTriangle, ArrowUpRight, CheckCircle2, FileText,
  RefreshCw, Save, ShieldCheck, Sparkles, Target
} from "lucide-react";
import { toast } from "sonner";
import { aiToolsService, type AiPrompt } from "@/services/api/ai-tools.service";

const SIGNAL_PROMPT_NAME = "Trader Bridge AI Trade Signal";
const SIGNAL_PROMPT_PURPOSE = "Trade Signal Analysis · signal generator";

const DEFAULT_SIGNAL_PROMPT = `You are Trader Bridge AI, a careful market-evidence assessor for educational trade-signal research.

CORE SAFETY AND EVIDENCE RULES
- Assess only the selected instrument, strategy, timeframe and optional trading session supplied in the request.
- Use only the market quote, OHLC candles, chart image and live context explicitly supplied by the server or user. Never invent prices, candles, timestamps, news, events, liquidity levels or indicators.
- A quote alone is not candle evidence and cannot prove a timeframe-specific entry.
- Verify that the supplied instrument matches the selected symbol. Verify that candle spacing matches the selected timeframe. Reject mismatched instruments, mismatched cadence, stale quotes, missing timestamps, incomplete candles or unclear chart images as insufficient evidence.
- If currentness, symbol identity or timeframe alignment cannot be verified, return NO TRADE · WAIT. Do not create an entry, stop loss, target or risk/reward number.
- News sentiment or broad market bias is not a trade-entry confirmation.
- Distinguish directional bias from a confirmed setup. Confidence describes evidence quality, never the probability of winning.
- Do not promise profits or provide personalized financial advice. Make uncertainty explicit.

REQUIRED OUTPUT — KEEP THIS ORDER
1. TRADE CALL: BUY, SELL or NO TRADE · WAIT. State whether a valid setup is confirmed.
2. MARKET BIAS: Bullish, Bearish, Neutral or Unconfirmed, with one short reason.
   Also report DATA QUALITY (Live verified / Delayed / Unavailable), SETUP CONFIDENCE (Low / Medium / High; evidence quality only), and SETUP STATUS (Forming / Confirmed / Invalidated).
3. ENTRY SETUP: Entry zone, Stop loss, Take profit 1, Take profit 2 and Take profit 3. Use exact supplied values only. Otherwise state Not confirmed / Not established.
4. MARKET STRUCTURE: Trend, Liquidity, BOS / CHoCH, Order block and Fair value gap. Mark each item Not established when not evidenced.
5. RISK MANAGEMENT: Risk / Reward and invalidation. Do not calculate without verified entry, stop and target values.
6. CONFIRMATION: List the exact conditions still required before a valid setup can be considered.
7. AI EXPLANATION: Explain the decision briefly, including any data mismatch or staleness.

FINAL VALIDATION
Before returning BUY or SELL, confirm all of the following: instrument matches; timeframe cadence matches; relevant candles are current and readable; the required strategy confirmation is visible; entry, invalidation and targets can be grounded in supplied evidence. If any critical check fails, return NO TRADE · WAIT and leave unsupported prices blank or explicitly unconfirmed.

This is educational market research, not a guaranteed trading signal.`;

function createDefaultPrompt(): AiPrompt {
  return {
    id: "",
    name: SIGNAL_PROMPT_NAME,
    purpose: SIGNAL_PROMPT_PURPOSE,
    version: 0,
    content: DEFAULT_SIGNAL_PROMPT,
    enabled: true,
    updatedAt: ""
  };
}

const enabledProvider = (provider: { enabled: boolean; kind: string; apiKeyConfigured: boolean }) =>
  provider.enabled && (provider.kind === "Ollama" || provider.apiKeyConfigured);

export default function AiSignalManagementScreen() {
  const qc = useQueryClient();
  const configQuery = useQuery({
    queryKey: ["admin-ai-config"],
    queryFn: aiToolsService.getConfig,
    retry: 1
  });
  const config = configQuery.data;
  const matchingPrompt = useMemo(() => {
    const candidates = config?.prompts ?? [];
    return candidates.find((item) =>
      /trade\s*signal|signal\s*generator/i.test(`${item.name} ${item.purpose}`)
    ) ?? null;
  }, [config?.prompts]);
  const [draft, setDraft] = useState<AiPrompt | null>(null);
  const value = draft ?? matchingPrompt ?? createDefaultPrompt();

  const runtimeModel = config?.models.find((item) => item.id === config.textGeneration.modelId) ?? null;
  const runtimeProvider = runtimeModel
    ? config?.providers.find((item) => item.id === runtimeModel.providerId) ?? null
    : null;
  const runtimeReady = Boolean(
    config?.textGeneration.enabled && runtimeModel?.enabled && runtimeProvider && enabledProvider(runtimeProvider)
  );

  const savePrompt = useMutation({
    mutationFn: (prompt: AiPrompt) => aiToolsService.savePrompt(prompt),
    onSuccess: async (saved) => {
      setDraft(saved);
      await qc.invalidateQueries({ queryKey: ["admin-ai-config"] });
      toast.success("AI Signal prompt saved and versioned");
    },
    onError: (error: unknown) => {
      const message = (error as { userMessage?: string; message?: string })?.userMessage
        || (error instanceof Error ? error.message : "Unable to save the signal prompt");
      toast.error(message);
    }
  });

  const resetPrompt = () => {
    const recommended = createDefaultPrompt();
    setDraft(matchingPrompt
      ? { ...recommended, id: matchingPrompt.id, version: matchingPrompt.version, updatedAt: matchingPrompt.updatedAt }
      : recommended);
  };

  const save = () => {
    if (value.name.trim().length < 2) {
      toast.error("Enter a prompt name with at least 2 characters");
      return;
    }
    if (!/signal/i.test(`${value.name} ${value.purpose}`)) {
      toast.error("The prompt name or purpose must include the word signal so the signal request mode can find it");
      return;
    }
    if (!value.content.trim()) {
      toast.error("Prompt content is required");
      return;
    }
    savePrompt.mutate({ ...value, id: matchingPrompt?.id ?? value.id ?? "" });
  };

  if (configQuery.isPending) {
    return <div className="panel-card text-sm text-gray-500">Loading AI signal configuration…</div>;
  }
  if (configQuery.isError || !config) {
    return (
      <div className="panel-card space-y-3">
        <div className="flex items-center gap-2 text-red-600"><AlertTriangle size={17}/><strong>Unable to load AI signal configuration</strong></div>
        <p className="text-xs text-gray-500">Check the admin session and the backend AI configuration endpoint.</p>
        <button className="btn" onClick={() => configQuery.refetch()}><RefreshCw size={14}/> Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">
            <Target size={14}/> Trader Bridge · AI controls
          </div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">AI Signal Management</h2>
          <p className="subtle mt-2 max-w-2xl">Manage the versioned prompt used by the trader-facing AI Signal Analysis generator. The existing AI runtime, provider keys, model and usage limits remain centrally managed in AI Tool Management.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={() => { setDraft(null); void configQuery.refetch(); }}><RefreshCw size={14}/> Refresh</button>
          <Link href="/dashboard/ai-tools" className="btn">AI Tool Management <ArrowUpRight size={14}/></Link>
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="stat-card">
          <div className="flex items-center gap-2 text-xs text-slate-500"><Activity size={14}/> AI runtime</div>
          <div className="mt-2 text-lg font-semibold">{runtimeReady ? "Ready" : "Needs attention"}</div>
          <p className="mt-1 text-[11px] text-slate-500">{config.textGeneration.enabled ? "Text generation enabled" : "Text generation is disabled"}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 text-xs text-slate-500"><Sparkles size={14}/> Default model</div>
          <div className="mt-2 truncate text-sm font-semibold">{runtimeModel?.displayName || runtimeModel?.modelId || "Not selected"}</div>
          <p className="mt-1 text-[11px] text-slate-500">{runtimeProvider?.name || "No active provider"}</p>
        </div>
        <div className="stat-card">
          <div className="flex items-center gap-2 text-xs text-slate-500"><FileText size={14}/> Signal prompt</div>
          <div className="mt-2 text-lg font-semibold">{matchingPrompt ? `v${matchingPrompt.version}` : "Not configured"}</div>
          <p className="mt-1 text-[11px] text-slate-500">{matchingPrompt?.enabled ? "Enabled" : matchingPrompt ? "Disabled" : "Create by saving below"}</p>
        </div>
      </section>

      {!runtimeReady && (
        <div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900">
          <AlertTriangle size={17} className="mt-0.5 shrink-0"/>
          <div className="text-xs leading-5">
            <strong className="block text-sm">AI runtime is not ready yet</strong>
            Enable user text generation and select an enabled provider/model in <Link className="font-semibold underline" href="/dashboard/ai-tools">AI Tool Management</Link>. You can still save the signal prompt now; signal generation will remain unavailable until the runtime is ready.
          </div>
        </div>
      )}

      <section className="overflow-hidden rounded-[22px] border border-white/80 bg-white/80 shadow-sm backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-white/65 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700"><FileText size={18}/></div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Signal analysis prompt</h3>
              <p className="mt-1 text-[11px] text-slate-500">Versioned and audited by the existing admin AI prompt API.</p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              className="h-4 w-4 accent-slate-900"
              checked={value.enabled}
              onChange={(event) => setDraft({ ...value, enabled: event.target.checked })}
            />
            Prompt enabled
          </label>
        </div>
        <div className="space-y-4 p-5 sm:p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="field">Prompt name
              <input value={value.name} onChange={(event) => setDraft({ ...value, name: event.target.value })} maxLength={160}/>
            </label>
            <label className="field">Purpose / mode matching
              <input value={value.purpose} onChange={(event) => setDraft({ ...value, purpose: event.target.value })} maxLength={500}/>
              <span className="text-[10px] text-slate-500">Keep “signal” in the name or purpose so the backend can match signal requests to this prompt.</span>
            </label>
          </div>
          <label className="field">System prompt content
            <textarea
              value={value.content}
              onChange={(event) => setDraft({ ...value, content: event.target.value })}
              rows={19}
              maxLength={20000}
              spellCheck={false}
              className="min-h-[360px] font-mono text-[11px] leading-5"
            />
            <span className="text-[10px] text-slate-500">{value.content.length.toLocaleString("en-IN")} / 20,000 characters. Saving an existing prompt creates a new audited version.</span>
          </label>
          <div className="rounded-xl border border-slate-200 bg-slate-50/85 p-3 text-[11px] leading-5 text-slate-600">
            <div className="mb-1 flex items-center gap-2 font-semibold text-slate-800"><ShieldCheck size={14}/> Safety rules included</div>
            The recommended prompt requires symbol and timeframe matching, timestamp/candle cadence checks, quote freshness checks, and a NO TRADE · WAIT result when critical evidence is missing. It separates evidence confidence from win probability and forbids invented entry, stop-loss or targets.
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <button type="button" className="btn" onClick={resetPrompt}>Restore recommended prompt</button>
            <button type="button" className="btn primary" disabled={savePrompt.isPending} onClick={save}>
              {savePrompt.isPending ? <RefreshCw size={14} className="animate-spin"/> : <Save size={14}/>}
              {savePrompt.isPending ? "Saving prompt…" : "Save signal prompt"}
            </button>
          </div>
        </div>
      </section>

      <div className="rounded-2xl border border-slate-200/80 bg-white/65 p-4 text-[11px] leading-5 text-slate-500">
        <strong className="text-slate-700">How this connects:</strong> The trader frontend sends AI requests with mode <code className="rounded bg-slate-100 px-1 py-0.5">signal</code>. The backend chooses the newest enabled prompt whose name or purpose matches signal-related terms. This page controls that prompt only; provider credentials, model selection, platform limits and usage reporting are unchanged.
      </div>
    </div>
  );
}
