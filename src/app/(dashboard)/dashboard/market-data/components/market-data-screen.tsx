'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Activity, CalendarDays, ChartNoAxesCombined, Newspaper, Plus, RefreshCw,
  Pencil, Trash2, Server, TestTube2, X, Save, ShieldCheck
} from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from './switch';
import { Field } from './field';
import { SelectField } from './select-field';
import { AssetPicker } from './asset-picker';
import {
  marketDataService,
  type MarketKind,
  type MarketRecord,
  type MarketProvider,
  type MarketProviderInput,
  type Instrument,
  type NewsSource,
  type CalendarSource,
  type AssetSearchItem
} from '@/services/api/market-data.service';

type Tab = MarketKind;
type Editor = { kind: Tab; value: MarketRecord | MarketProviderInput };

const tabs = [
  { id: 'providers' as const, label: 'Data Providers', icon: Server },
  { id: 'instruments' as const, label: 'Markets & Prices', icon: ChartNoAxesCombined },
  { id: 'news-sources' as const, label: 'News APIs', icon: Newspaper },
  { id: 'calendar-sources' as const, label: 'Economic Calendars', icon: CalendarDays }
];

const providerCategories = ['PRICES', 'NEWS', 'CALENDAR', 'MULTI'];
const markets = ['FOREX', 'CRYPTO', 'STOCKS', 'INDICES', 'COMMODITIES', 'FUTURES'];
const date = (value: string | null | undefined) => value ? new Date(value).toLocaleString('en-IN') : 'Not synced';

const providerPresets: Record<string, Partial<MarketProviderInput>> = {
  BINANCE: {
    name: 'Binance Spot', vendor: 'BINANCE', category: 'PRICES',
    baseUrl: 'https://data-api.binance.vision', enabled: false,
    rateLimitPerMinute: 600, refreshSeconds: 5, priority: 1, apiKey: ''
  },
  GOLD_API: {
    name:'Gold API', vendor:'GOLD_API', category:'PRICES',baseUrl:'https://api.gold-api.com',
    enabled:false,rateLimitPerMinute:6,refreshSeconds:60,priority:2,apiKey:''
  },
  EIA_DAILY: {
    name:'EIA Daily', vendor:'EIA_DAILY',category:'PRICES',baseUrl:'https://api.eia.gov',
    enabled:false,rateLimitPerMinute:5,refreshSeconds:3600,priority:2,apiKey:''
  },
  TWELVE_DATA: {
    name: 'Twelve Data', vendor: 'TWELVE_DATA', category: 'PRICES',
    baseUrl: 'https://api.twelvedata.com', enabled: false,
    rateLimitPerMinute: 8, refreshSeconds: 60, priority: 1, apiKey: ''
  },
  COINGECKO: {
    name: 'CoinGecko Demo', vendor: 'COINGECKO', category: 'PRICES',
    baseUrl: 'https://api.coingecko.com/api/v3', enabled: false,
    rateLimitPerMinute: 60, refreshSeconds: 60, priority: 2, apiKey: ''
  },
  FRANKFURTER: {
    name: 'Frankfurter FX Reference', vendor: 'FRANKFURTER', category: 'PRICES',
    baseUrl: 'https://api.frankfurter.dev/v2', enabled: false,
    rateLimitPerMinute: 30, refreshSeconds: 3600, priority: 2, apiKey: ''
  },
  OANDA: {
    name: 'OANDA Practice', vendor: 'OANDA', category: 'PRICES',
    baseUrl: 'https://api-fxpractice.oanda.com', enabled: false,
    rateLimitPerMinute: 60, refreshSeconds: 5, priority: 3, apiKey: ''
  },
  ALPHA_VANTAGE: {
    name: 'Alpha Vantage', vendor: 'ALPHA_VANTAGE', category: 'PRICES',
    baseUrl: 'https://www.alphavantage.co', enabled: false,
    rateLimitPerMinute: 5, refreshSeconds: 3600, priority: 4, apiKey: ''
  },
  KRAKEN: {
    name: 'Kraken Public Market Data', vendor: 'KRAKEN', category: 'PRICES',
    baseUrl: 'https://api.kraken.com', enabled: false,
    rateLimitPerMinute: 60, refreshSeconds: 10, priority: 3, apiKey: ''
  },
  COINBASE: {
    name: 'Coinbase Exchange', vendor: 'COINBASE', category: 'PRICES',
    baseUrl: 'https://api.exchange.coinbase.com', enabled: false,
    rateLimitPerMinute: 60, refreshSeconds: 10, priority: 3, apiKey: ''
  },
  SHOWMYTRADES: {
    name: 'ShowMyTrades Calendar', vendor: 'SHOWMYTRADES', category: 'CALENDAR',
    baseUrl: 'https://showmytrades.com/api/public/calendar/v1', enabled: false,
    rateLimitPerMinute: 1, refreshSeconds: 900, priority: 1, apiKey: ''
  }
};

const providerPresetOptions = [
  { value: 'BINANCE', label: 'Binance Spot · Crypto · No API key' },
  { value: 'GOLD_API', label: 'Gold API · Gold & Silver · No key' },
  { value: 'EIA_DAILY', label: 'EIA Daily · Oil & gas · Free key' },
  { value: 'TWELVE_DATA', label: 'Twelve Data · Multiple markets · API key' },
  { value: 'COINGECKO', label: 'CoinGecko Demo · Crypto · API key' },
  { value: 'FRANKFURTER', label: 'Frankfurter · FX reference rates · No API key' },
  { value: 'OANDA', label: 'OANDA Practice · Forex · API token' },
  { value: 'ALPHA_VANTAGE', label: 'Alpha Vantage · Forex/FX fallback · API key' },
  { value: 'KRAKEN', label: 'Kraken · Crypto · No API key' },
  { value: 'COINBASE', label: 'Coinbase Exchange · Crypto · No API key' }
];

const suggestDecimals = (market: string, quote: string) => {
  if (market === 'FOREX') return quote === 'JPY' ? 3 : 5;
  if (market === 'CRYPTO') return quote === 'BTC' || quote === 'ETH' ? 6 : 2;
  return 2;
};
const pairMarkets = ['FOREX', 'CRYPTO'];

const blank = (kind: Tab): MarketRecord | MarketProviderInput => {
  if (kind === 'providers') return {
    id: '', name: '', category: 'PRICES', vendor: 'Custom', baseUrl: '', enabled: false,
    rateLimitPerMinute: 60, refreshSeconds: 60, priority: 1, apiKey: ''
  };
  if (kind === 'instruments') return {
    id: '', symbol: '', name: '', market: 'FOREX', baseCurrency: '', quoteCurrency: '',
    providerId: '', enabled: false, priceDecimals: 5, refreshSeconds: 30,
    bid: null, ask: null, lastPrice: null, priceUpdatedAt: null
  };
  if (kind === 'news-sources') return {
    id: '', name: '', providerId: '', category: 'Markets', language: 'en', region: 'Global',
    feedUrl: '', enabled: false, refreshMinutes: 15, lastFetchedAt: null
  };
  return {
    id: '', name: '', providerId: '', countries: [], impactLevels: ['HIGH', 'MEDIUM'],
    timezone: 'UTC', enabled: false, refreshMinutes: 60, lastFetchedAt: null
  };
};

export default function MarketDataPage() {
  const qc = useQueryClient();
  const [tab, setTab] = useState<Tab>('providers');
  const [editor, setEditor] = useState<Editor | null>(null);
  const [reveal, setReveal] = useState(false);
  const pairRequest = useRef(0);
  const [failures, setFailures] = useState<Array<{instrumentId: string; symbol: string; message: string}>>([]);
  const [assetMode, setAssetMode] = useState<'single' | 'pair'>('single');
  const [pairBase, setPairBase] = useState<AssetSearchItem | null>(null);
  const [pairQuote, setPairQuote] = useState<AssetSearchItem | null>(null);
  const [resolvingPair, setResolvingPair] = useState(false);
  const [search, setSearch] = useState('');
  const [testing, setTesting] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<{ kind: Tab; id: string; name: string } | null>(null);
  const isEditing = Boolean(editor);

  useEffect(() => {
    if (!isEditing) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setEditor(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isEditing]);

  const query = useQuery({ queryKey: ['market-data-config'], queryFn: marketDataService.getConfig, retry: 1 });
  const refresh = () => qc.invalidateQueries({ queryKey: ['market-data-config'] });

  const save = useMutation({
    mutationFn: ({ kind, value }: Editor) => marketDataService.save(kind, value),
    onSuccess: async () => { await refresh(); setEditor(null); toast.success('Market data configuration saved'); },
    onError: (error) => toast.error(marketDataService.errorMessage(error))
  });
  const remove = useMutation({
    mutationFn: ({ kind, id }: { kind: Tab; id: string }) => marketDataService.remove(kind, id),
    onSuccess: async () => { await refresh(); setConfirmDelete(null); toast.success('Entry deleted'); },
    onError: (error) => toast.error(marketDataService.errorMessage(error))
  });
  const test = useMutation({
    mutationFn: marketDataService.testProvider,
    onSuccess: async (result) => { toast[result.ok ? 'success' : 'error'](result.message); await refresh(); },
    onError: (error) => toast.error(marketDataService.errorMessage(error)),
    onSettled: () => setTesting('')
  });
  const sync = useMutation({
    mutationFn: marketDataService.sync,
    onSuccess: async (result, kind) => {
      if (kind === 'prices') setFailures((result.results ?? []).filter(row => row.ok === false));
      toast[result.success ? 'success' : 'error'](result.message);
      await refresh();
    },
    onError: (error) => toast.error(marketDataService.errorMessage(error))
  });

  const config = query.data;
  const providers = config?.providers || [];
  const rows = tab === 'providers' ? providers : tab === 'instruments' ? config?.instruments || [] : tab === 'news-sources' ? config?.newsSources || [] : config?.calendarSources || [];
  const filtered = useMemo(() => rows.filter((row) => Object.values(row).some((value) => typeof value === 'string' && value.toLowerCase().includes(search.toLowerCase()))), [rows, search]);

  const edit = (kind: Tab, value: MarketRecord | MarketProviderInput) => { pairRequest.current++; setResolvingPair(false); setReveal(false); setAssetMode('single'); setPairBase(null); setPairQuote(null); setEditor({ kind, value: { ...value } as MarketRecord }); };
  const change = (update: Record<string, unknown>) => setEditor((old) => old ? { ...old, value: { ...old.value, ...update } as MarketRecord } : null);
  const toggle = (kind: Tab, value: MarketRecord) => save.mutate({ kind, value: { ...value, enabled: !value.enabled } as MarketRecord });

  const applyAsset = (item: AssetSearchItem) => change({
    symbol: item.symbol,
    name: item.name,
    market: item.market,
    baseCurrency: item.baseCurrency,
    quoteCurrency: item.quoteCurrency,
    priceDecimals: suggestDecimals(item.market, item.quoteCurrency)
  });

  const resolvePair = async (base: AssetSearchItem, quote: AssetSearchItem, providerId: string, market: Instrument['market']) => {
    const request = ++pairRequest.current;
    setResolvingPair(true);
    try {
      const pair = await marketDataService.resolvePair({ providerId, market, base: base.symbol, quote: quote.symbol });
      if (request === pairRequest.current) applyAsset(pair);
    } catch (error) {
      if (request === pairRequest.current) toast.error(marketDataService.errorMessage(error));
    } finally {
      if (request === pairRequest.current) setResolvingPair(false);
    }
  };

  const submit = () => {
    if (!editor) return;
    const value = editor.value;
    if (editor.kind === 'instruments' && !(value as Instrument).symbol) { toast.error('Choose a listed instrument and provider first.'); return; }
    const name = ('name' in value ? value.name : '').trim();
    if (!name) { toast.error('Name is required'); return; }

    if (editor.kind === 'providers') {
      const provider = value as MarketProviderInput;
      if (!provider.vendor.trim()) { toast.error('Provider vendor is required'); return; }
      if (!/^https?:\/\//i.test(provider.baseUrl)) { toast.error('Enter a valid REST API base URL'); return; }
      if (provider.rateLimitPerMinute < 1 || provider.refreshSeconds < 1 || provider.priority < 1) { toast.error('Rate limit, refresh interval and priority must be at least 1'); return; }
    }
    if (editor.kind === 'instruments') {
      const instrument = value as Instrument;
      if (config?.instruments.some(row => row.id !== instrument.id && row.market === instrument.market && row.symbol.toUpperCase() === instrument.symbol.trim().toUpperCase())) {
        toast.error('This instrument already exists. Edit its current entry.'); return;
      }
      if (!instrument.symbol.trim() || !instrument.providerId) { toast.error('Symbol and price provider are required'); return; }
      if (!/^[A-Za-z0-9._:^\/=-]+$/.test(instrument.symbol.trim())) { toast.error('Symbol must be a market code like BTC, USDT, EUR/USD or AAPL (no spaces). Pick it from the search list.'); return; }
    }
    if (editor.kind === 'news-sources' && !(value as NewsSource).providerId) { toast.error('Select a news provider'); return; }
    if (editor.kind === 'calendar-sources' && !(value as CalendarSource).providerId) { toast.error('Select a calendar provider'); return; }
    save.mutate(editor);
  };

  const providerOptions = providers.map((provider) => ({ value: provider.id, label: `${provider.name} (${provider.category})` }));
  const overview = config?.overview;

  return <div className="space-y-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-xl font-semibold">Market Data Management</h2>
        <p className="subtle mt-2">Manage Forex, Crypto, Stocks, Indices, Commodities, Futures, news and economic calendars.</p>
      </div>
      <button className="btn" onClick={() => void refresh()}><RefreshCw size={14}/> Refresh</button>
    </div>

    <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs text-blue-900 flex gap-2">
      <ShieldCheck size={16} className="shrink-0 mt-0.5"/>
      <div><strong>Live Admin API mode.</strong> Provider, instrument, news-source and calendar-source configurations are saved in the shared backend. API keys are encrypted server-side. Provider tests check connectivity; the separate live feed workers are not started by this configuration module.</div>
    </div>

    {overview && <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
      {[
        ['Enabled providers', providers.filter(p => p.enabled).length],
        ['Enabled instruments', overview.instrumentsTracked],
        ['Active news sources', overview.newsSourcesActive],
        ['Active calendars', overview.calendarSourcesActive]
      ].map(([label, value]) => <div key={label} className="stat-card"><div className="stat-title">{label}</div><div className="stat-value">{value}</div></div>)}
    </div>}

    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
      {tabs.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => { setTab(id); setSearch(''); }} className={`border rounded-xl p-3 text-xs font-semibold text-left flex items-center gap-2 ${id === tab ? 'bg-[#30343a] border-[#30343a] text-white' : 'bg-white text-gray-600'}`}><Icon size={16}/>{label}</button>)}
    </div>

    {query.isPending ? <div className="panel-card">Loading market configuration...</div> : query.isError ? <div className="panel-card text-sm text-red-600">Unable to load market data. Verify the backend is running, Admin session is valid and CORS allows port 3001.</div> : config && <div className="panel-card">
      <div className="flex flex-wrap justify-between items-start gap-3 mb-5">
        <div><h3 className="font-semibold">{tabs.find((item) => item.id === tab)?.label}</h3><p className="subtle mt-1">Create, edit, enable, test and remove configurations stored in the shared backend.</p></div>
        <div className="flex flex-wrap gap-2">
          <button className="btn primary" onClick={() => edit(tab, blank(tab))}><Plus size={14}/> Add {tab === 'providers' ? 'Provider' : tab === 'instruments' ? 'Instrument' : tab === 'news-sources' ? 'News Source' : 'Calendar'}</button>
          {tab !== 'providers' && <button className="btn" disabled={sync.isPending} onClick={() => sync.mutate(tab === 'instruments' ? 'prices' : tab === 'news-sources' ? 'news' : 'calendar')}><RefreshCw size={14}/> Sync now</button>}
        </div>
      </div>
      {tab === 'instruments' && failures.length > 0 && <div role="alert" className="mb-4 rounded-xl border border-red-300 p-3 text-sm">
        <strong>Last manual sync · {failures.length} failed</strong>
        {failures.map(row => {
          const instrument=config?.instruments.find(i=>i.id===row.instrumentId);
          const metal=['XAU/USD','XAG/USD'].includes(row.symbol);
          const energy=['WTI/USD','BRENT/USD','NG/USD'].includes(row.symbol);
          const denied=instrument?.market==='COMMODITIES' && /not available with your plan|not included in your plan/i.test(row.message);
          const alternative=providers.find(p=>p.enabled && p.category==='PRICES' && p.vendor===(metal?'GOLD_API':'EIA_DAILY'));
          return <div key={row.instrumentId} className="mt-2 break-words">
            <b>{row.symbol}</b> · {denied?'Twelve Data plan does not include this instrument.':row.message.replaceAll('**','')}
            {denied && (metal||energy) && (alternative && instrument ?
              <button type="button" className="btn ml-2" onClick={()=>edit('instruments',{...instrument,providerId:alternative.id,symbol:'',name:'',baseCurrency:'',quoteCurrency:''})}>Choose {metal?'Gold API':'EIA daily'} symbol</button>
              : <button type="button" className="btn ml-2" onClick={()=>edit('providers',{...blank('providers'),...providerPresets[metal?'GOLD_API':'EIA_DAILY']} as MarketProviderInput)}>Set up {metal?'Gold API':'EIA daily'}</button>)}
          </div>;
        })}
      </div>}
      <div className="mb-4"><input className="w-full max-w-sm border rounded-xl p-3 text-xs" value={search} placeholder="Search entries..." onChange={(event) => setSearch(event.target.value)}/></div>
      <div className="space-y-3">
        {filtered.map((row) => <div key={row.id} className="rounded-xl border p-4 flex flex-wrap items-center gap-3">
          <div className="h-10 w-10 bg-gray-100 rounded-xl grid place-items-center">{tab === 'providers' ? <Server size={17}/> : tab === 'instruments' ? <Activity size={17}/> : tab === 'news-sources' ? <Newspaper size={17}/> : <CalendarDays size={17}/>}</div>
          <div className="flex-1 min-w-44">
            <div className="font-semibold text-sm">{tab === 'instruments' ? `${(row as Instrument).symbol} · ` : ''}{row.name}</div>
            <p className="text-gray-500 text-xs mt-1">
              {tab === 'providers'
                ? `${(row as MarketProvider).vendor} · ${(row as MarketProvider).category} · ${(row as MarketProvider).credentialConfigured ? 'Credential configured' : 'No API key configured'} · ${row.enabled ? 'Enabled' : 'Disabled'}`
                : tab === 'instruments'
                  ? `${(row as Instrument).market} · Last: ${(row as Instrument).lastPrice ?? 'No feed price'} · Updated: ${date((row as Instrument).priceUpdatedAt)}`
                  : tab === 'news-sources'
                    ? `${(row as NewsSource).category} · ${(row as NewsSource).language} · Fetched: ${date((row as NewsSource).lastFetchedAt)}`
                    : `${(row as CalendarSource).countries.join(', ') || 'All countries'} · Fetched: ${date((row as CalendarSource).lastFetchedAt)}`}
            </p>
            {tab === 'providers' && (row as MarketProvider).lastError && <p className="text-xs text-red-600 mt-1">Last provider error: {(row as MarketProvider).lastError}</p>}
            {tab === 'providers' && (row as MarketProvider).lastSyncAt && <p className="text-xs text-gray-400 mt-1">Last provider sync: {date((row as MarketProvider).lastSyncAt)}</p>}
          </div>
          <Switch enabled={row.enabled} disabled={save.isPending} label={row.name} onClick={() => toggle(tab, row)}/>
          {tab === 'providers' && <button className="btn" disabled={!!testing || test.isPending} onClick={() => { setTesting(row.id); test.mutate(row.id); }}><TestTube2 size={14}/>{testing === row.id ? 'Testing...' : 'Test connection'}</button>}
          <button className="btn" onClick={() => edit(tab, tab === 'providers' ? { ...row, apiKey: '' } as MarketProviderInput : row)}><Pencil size={14}/> Edit</button>
          <button className="btn text-red-600" title="Delete" onClick={() => setConfirmDelete({ kind: tab, id: row.id, name: row.name })}><Trash2 size={14}/></button>
        </div>)}
        {!filtered.length && <div className="text-gray-500 text-sm text-center py-8">No entries found. Add a configuration to begin.</div>}
      </div>
    </div>}

    {editor && typeof document !== 'undefined' && createPortal(<div
      className="market-editor-overlay"
      role="presentation"
      onMouseDown={(event) => { if (event.currentTarget === event.target) setEditor(null); }}
    >
      <section className="market-editor-dialog" role="dialog" aria-modal="true" aria-labelledby="market-editor-title">
        <div className="market-editor-header">
          <div className="min-w-0">
            <div className="market-editor-eyebrow">TRADER BRIDGE · MARKET DATA</div>
            <h3 id="market-editor-title" className="market-editor-title">
              {editor.value.id ? 'Edit' : 'Add'} {tabs.find((item) => item.id === editor.kind)?.label}
            </h3>
            <p className="market-editor-description">Configure the connection details. Changes are saved to your shared backend.</p>
          </div>
          <button className="market-editor-close" type="button" onClick={() => setEditor(null)} aria-label="Close editor"><X size={18}/></button>
        </div>

        <form
          id="market-editor-form"
          className="market-editor-form"
          onSubmit={(event) => { event.preventDefault(); submit(); }}
        >
          <div className="market-editor-body">
            {editor.kind === 'providers' && (() => {
              const value = editor.value as MarketProviderInput;
              return <>
                <div className="market-form-section-heading">
                  <span className="market-form-step">01</span>
                  <div><h4>Provider details</h4><p>Choose a preset or enter a custom REST provider.</p></div>
                </div>
                {!value.id && <div className="market-form-span"><SelectField label="Provider preset" value="" options={providerPresetOptions} onChange={(key) => {
                  const preset = providerPresets[key];
                  if (preset) { change(preset as Record<string, unknown>); toast.info(`${preset.name} preset loaded. Review all fields before saving.`); }
                }} helperText="Presets fill the suggested provider name, vendor and base URL. You can edit every field."/></div>}
                <div className="market-form-grid">
                  <Field label="Provider name" value={value.name} onChange={(name) => change({ name })} placeholder="e.g. Binance Spot" required/>
                  <Field label="Vendor code" value={value.vendor} onChange={(vendor) => change({ vendor })} placeholder="BINANCE, TWELVE_DATA" required helperText="Used by the backend to select the provider test adapter."/>
                  <SelectField label="Feed category" value={value.category} options={providerCategories.map((item) => ({ value: item, label: item === 'PRICES' ? 'Market prices' : item }))} onChange={(category) => change({ category })} helperText="Choose the data service this provider supplies."/>
                  <div className="market-form-span">
                    <Field label="REST API base URL" value={value.baseUrl} onChange={(baseUrl) => change({ baseUrl })} placeholder="https://api.example.com" type="url" required helperText="Enter the base URL only. Do not include an API key, query string or secret."/>
                  </div>
                </div>

                {value.vendor === 'GOLD_API' && <p className="market-inline-note market-form-span">Leave the key blank. Enabling Gold API also enables automatic fallback for XAU/USD and XAG/USD when Twelve Data rejects plan access. USD per troy ounce.</p>}
                {value.vendor === 'EIA_DAILY' && <p className="market-inline-note market-form-span">Daily reference prices only. <a className="underline" href="https://www.eia.gov/opendata/v1/register.php" target="_blank" rel="noreferrer">Register for a free EIA API key</a> and paste it below.</p>}
                <div className="market-form-section-heading market-form-section-spaced">
                  <span className="market-form-step">02</span>
                  <div><h4>Authentication</h4><p>Credentials are write-only and encrypted by the backend.</p></div>
                </div>
                <div className="market-form-span">
                  <label className="field market-field">
                    API key / token <span className="market-field-hint">Optional for public market-data endpoints</span>
                    <div className="market-secret-wrap">
                      <input type={reveal ? 'text' : 'password'} autoComplete="new-password" value={value.apiKey || ''} onChange={(event) => change({ apiKey: event.target.value })} placeholder={value.id ? 'Leave blank to keep the existing key' : 'Paste provider API key or token'} maxLength={4096}/>
                      <button className="market-secret-toggle" type="button" onClick={() => setReveal((current) => !current)}>{reveal ? 'Hide' : 'Show'}</button>
                    </div>
                    <span className="market-field-hint">Existing credentials are never returned to the browser. Leave empty when the provider does not require a key.</span>
                  </label>
                </div>

                <div className="market-form-section-heading market-form-section-spaced">
                  <span className="market-form-step">03</span>
                  <div><h4>Usage and priority</h4><p>Set the provider's request budget and preferred order.</p></div>
                </div>
                <div className="market-form-grid market-form-grid-three">
                  <Field label="Requests per minute" type="number" min={1} max={100000} step={1} value={value.rateLimitPerMinute} onChange={(input) => change({ rateLimitPerMinute: Number(input) })} required helperText="Configured rate limit"/>
                  <Field label="Refresh interval (seconds)" type="number" min={1} max={86400} step={1} value={value.refreshSeconds} onChange={(input) => change({ refreshSeconds: Number(input) })} required helperText="Minimum 1 second"/>
                  <Field label="Priority" type="number" min={1} max={100000} step={1} value={value.priority} onChange={(input) => change({ priority: Number(input) })} required helperText="1 = preferred"/>
                </div>
                <div className="market-editor-info market-form-span">
                  <ShieldCheck size={17}/>
                  <div>
                    <strong>Secure provider configuration</strong>
                    <p>API keys are encrypted server-side using MARKET_DATA_ENCRYPTION_KEY. REST connection tests are supported by the current backend. WebSocket streaming and scheduled feed workers must be enabled in a later adapter phase.</p>
                  </div>
                </div>
              </>;
            })()}

            {editor.kind === 'instruments' && (() => {
              const value = editor.value as Instrument;
              const isNew = !value.id;
              const priceProviders = providers.filter(p => {
                const vendor = p.vendor.toLowerCase().replace(/[^a-z0-9]/g, '');
                return ['PRICES','MULTI'].includes(p.category) && (vendor.includes('twelvedata') || (value.market === 'COMMODITIES' && ['goldapi','eiadaily'].includes(vendor)) || (value.market === 'CRYPTO' && vendor.includes('binance')));
              }).map(p => ({value:p.id, label:p.name + (p.enabled ? '' : ' (disabled)')}));
              const selectedProvider = providers.find(p => p.id === value.providerId);
              const reference = selectedProvider?.vendor.toLowerCase().includes('binance') ? 'USDT' : 'USD';
              const canPair = pairMarkets.includes(value.market);
              const mode = canPair ? assetMode : 'single';
              const ready = Boolean(value.providerId && value.market);
              const commodity = value.market === 'COMMODITIES';
              const resetPair = () => {
                pairRequest.current++;
                setResolvingPair(false);
                setPairBase(null);
                setPairQuote(null);
              };
              const switchMode = (next: 'single' | 'pair') => {
                if (mode === next) return;
                resetPair();
                setAssetMode(next);
                change({ symbol: '', name: '', baseCurrency: '', quoteCurrency: '' });
              };
              return <>
                <div className="market-form-section-heading"><span className="market-form-step">01</span><div><h4>Instrument details</h4><p>Pick the market and provider, then search a real asset from the provider.</p></div></div>
                <div className="market-form-grid">
                  <SelectField label="Asset market" value={value.market} options={markets.map((item) => ({ value: item, label: item }))} onChange={(market) => { setAssetMode('single'); change({ market, providerId: '', symbol: '', name: '', baseCurrency: '', quoteCurrency: '' }); resetPair(); }}/>
                  <SelectField label="Price data provider" value={value.providerId} options={priceProviders} helperText={!priceProviders.length ? 'Configure a compatible price provider in Data Providers first.' : selectedProvider && !selectedProvider.enabled ? 'This provider is disabled. Enable it before syncing.' : undefined} onChange={(providerId) => { change({ providerId, symbol: '', name: '', baseCurrency: '', quoteCurrency: '' }); resetPair(); }} required/>
                </div>

                {isNew && canPair && <div className="market-form-span asset-mode-tabs" role="tablist" aria-label="Instrument type">
                  <button type="button" role="tab" aria-selected={mode === 'single'} className={`asset-mode-tab ${mode === 'single' ? 'active' : ''}`} onClick={() => switchMode('single')}>Single</button>
                  <button type="button" role="tab" aria-selected={mode === 'pair'} disabled={!canPair} title={canPair ? '' : 'Pairs are available for Forex and Crypto only'} className={`asset-mode-tab ${mode === 'pair' ? 'active' : ''}`} onClick={() => switchMode('pair')}>Pair</button>
                </div>}

                {(isNew || commodity) && mode === 'single' && <div className="market-form-span">
                  <AssetPicker
                    key={value.market + value.providerId}
                    label={commodity ? 'Search commodity and currency' : 'Search asset'}
                    placeholder={selectedProvider?.vendor==='EIA_DAILY'?'Search WTI, Brent or Natural Gas':selectedProvider?.vendor==='GOLD_API'?'Search Gold, Silver, XAU or XAG':commodity ? 'Search Gold Gram, GAU or GAU/USD' : value.market === 'STOCKS' ? 'Search e.g. AAPL' : value.market === 'INDICES' ? 'Search index name or symbol' : value.market === 'FUTURES' ? 'Search a listed contract' : value.market === 'FOREX' ? 'Search e.g. EUR' : 'Search e.g. BTC or USDT'}
                    params={ready ? { providerId: value.providerId, market: value.market, mode: 'single' } : null}
                    disabledReason="Choose a market and provider first"
                    selectedLabel={value.symbol ? `${value.symbol} · ${value.name}` : ''}
                    onSelect={applyAsset}
                    onClear={() => change({ symbol: '', name: '', baseCurrency: '', quoteCurrency: '' })}
                    helperText={selectedProvider?.vendor==='EIA_DAILY'?'Daily spot prices only. The date is the EIA observation date, not a live quote.':selectedProvider?.vendor==='GOLD_API'?'Gold and silver in USD per troy ounce.':commodity ? 'Choose one full provider symbol. GAU/USD means Gold Gram priced in USD. No second entry is needed.' : canPair ? 'Single prices use ' + reference + '. Choose Pair for a different quote.' : 'Choose a listed symbol.'}
                  />
                </div>}

                {isNew && mode === 'pair' && <div className="market-form-grid">
                  <AssetPicker
                    label="Base asset"
                    placeholder="Search e.g. BTC or EUR"
                    params={ready ? { providerId: value.providerId, market: value.market, mode: 'base' } : null}
                    disabledReason="Choose a market and provider first"
                    selectedLabel={pairBase ? `${pairBase.symbol} · ${pairBase.name}` : ''}
                    onSelect={(item) => { resetPair(); setPairBase(item); setPairQuote(null); change({ symbol: '', name: '', baseCurrency: '', quoteCurrency: '' }); }}
                    onClear={() => { resetPair(); change({ symbol: '', name: '', baseCurrency: '', quoteCurrency: '' }); }}
                  />
                  <AssetPicker
                    label="Quote asset"
                    placeholder="Search e.g. USDT or USD"
                    params={ready && pairBase ? { providerId: value.providerId, market: value.market, mode: 'quote', base: pairBase.symbol } : null}
                    disabledReason="Select the base asset first"
                    selectedLabel={pairQuote ? `${pairQuote.symbol} · ${pairQuote.name}` : ''}
                    onSelect={(item) => { change({ symbol: '', name: '', baseCurrency: '', quoteCurrency: '' }); setPairQuote(item); if (pairBase) void resolvePair(pairBase, item, value.providerId, value.market); }}
                    onClear={() => { pairRequest.current++; setResolvingPair(false); setPairQuote(null); change({ symbol: '', name: '', baseCurrency: '', quoteCurrency: '' }); }}
                    helperText="Only quotes this provider actually lists for the chosen base."
                  />
                </div>}

                {isNew && (value.symbol ? <div className="market-form-span asset-selected-chip"><strong>{value.symbol}</strong><span>{value.name}</span></div> : resolvingPair ? <p className="market-inline-note market-form-span">Resolving pair...</p> : null)}

                <div className="market-form-grid">
                  <Field label="Market symbol" disabled={isNew || commodity} value={value.symbol} onChange={(symbol) => change({ symbol })} placeholder="EUR/USD or BTC/USDT" required/>
                  <Field label="Instrument name" value={value.name} onChange={(name) => change({ name })} placeholder="Euro / US Dollar" required/>
                  <Field label="Base currency / asset" disabled={isNew || commodity} value={value.baseCurrency} onChange={(baseCurrency) => change({ baseCurrency })} placeholder="EUR or BTC"/>
                  <Field label="Quote currency" disabled={isNew || commodity} value={value.quoteCurrency} onChange={(quoteCurrency) => change({ quoteCurrency })} placeholder="USD or USDT"/>
                  <Field label="Price decimals" type="number" min={0} max={12} step={1} value={value.priceDecimals} onChange={(input) => change({ priceDecimals: Number(input) })}/>
                  <Field label="Refresh seconds" type="number" min={1} max={86400} step={1} value={value.refreshSeconds} onChange={(input) => change({ refreshSeconds: Number(input) })}/>
                </div>
                <p className="market-inline-note market-form-span">Bid, ask and last price are feed-owned values. This form defines the instrument and selected provider only.</p>
              </>;
            })()}

            {editor.kind === 'news-sources' && (() => {
              const value = editor.value as NewsSource;
              return <div className="market-form-grid">
                <Field label="Source name" value={value.name} onChange={(name) => change({ name })} required/>
                <SelectField label="News provider" value={value.providerId} options={providerOptions.filter((item) => ['NEWS', 'MULTI'].includes(providers.find((provider) => provider.id === item.value)?.category || ''))} onChange={(providerId) => change({ providerId })}/>
                <Field label="Category" value={value.category} onChange={(category) => change({ category })}/>
                <Field label="Language" value={value.language} onChange={(language) => change({ language })}/>
                <Field label="Region" value={value.region} onChange={(region) => change({ region })}/>
                <Field label="Feed URL" value={value.feedUrl} onChange={(feedUrl) => change({ feedUrl })} type="url" placeholder="https://..."/>
                <Field label="Refresh minutes" type="number" min={1} max={10080} value={value.refreshMinutes} onChange={(input) => change({ refreshMinutes: Number(input) })}/>
              </div>;
            })()}

            {editor.kind === 'calendar-sources' && (() => {
              const value = editor.value as CalendarSource;
              return <div className="market-form-grid">
                <Field label="Calendar source name" value={value.name} onChange={(name) => change({ name })} required/>
                <SelectField label="Calendar provider" value={value.providerId} options={providerOptions.filter((item) => ['CALENDAR', 'MULTI'].includes(providers.find((provider) => provider.id === item.value)?.category || ''))} onChange={(providerId) => change({ providerId })}/>
                <div className="market-form-span"><Field label="Countries (comma-separated codes)" value={value.countries.join(', ')} onChange={(input) => change({ countries: input.split(',').map((item) => item.trim().toUpperCase()).filter(Boolean) })} placeholder="US, GB, EU"/></div>
                <div className="market-form-span"><Field label="Impact levels (comma-separated)" value={value.impactLevels.join(', ')} onChange={(input) => change({ impactLevels: input.split(',').map((item) => item.trim().toUpperCase()).filter(Boolean) })} placeholder="HIGH, MEDIUM, LOW"/></div>
                <Field label="Timezone" value={value.timezone} onChange={(timezone) => change({ timezone })} placeholder="Asia/Kolkata"/>
                <Field label="Refresh minutes" type="number" min={1} max={10080} value={value.refreshMinutes} onChange={(input) => change({ refreshMinutes: Number(input) })}/>
              </div>;
            })()}
          </div>

          <div className="market-editor-footer">
            <label className="market-enabled-control"><input type="checkbox" checked={editor.value.enabled} onChange={(event) => change({ enabled: event.target.checked })}/><span className="market-enabled-indicator"/><span><strong>{editor.value.enabled ? 'Provider / source enabled' : 'Keep disabled until tested'}</strong><small>Disabled entries are saved but not selected for downstream use.</small></span></label>
            <div className="market-editor-actions">
              <button className="btn" type="button" onClick={() => setEditor(null)}>Cancel</button>
              <button className="btn primary market-save-button" type="submit" disabled={save.isPending}><Save size={15}/>{save.isPending ? 'Saving...' : 'Save configuration'}</button>
            </div>
          </div>
        </form>
      </section>
    </div>, document.body)}

    {confirmDelete && <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4"><div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl"><h3 className="text-lg font-semibold">Delete {confirmDelete.name}?</h3><p className="subtle mt-2">This removes the selected configuration. Linked instruments or source records may lose their provider link.</p><div className="flex gap-2 mt-5"><button className="btn primary" disabled={remove.isPending} onClick={() => remove.mutate({ kind: confirmDelete.kind, id: confirmDelete.id })}>Confirm delete</button><button className="btn" onClick={() => setConfirmDelete(null)}>Cancel</button></div></div></div>}
  </div>;
}
