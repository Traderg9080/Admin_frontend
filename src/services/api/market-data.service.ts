import { api } from "./client";

export type MarketProvider = {
  id: string;
  name: string;
  category: "PRICES" | "NEWS" | "CALENDAR" | "MULTI";
  vendor: string;
  baseUrl: string;
  enabled: boolean;
  credentialConfigured: boolean;
  rateLimitPerMinute: number;
  refreshSeconds: number;
  priority: number;
  lastSyncAt: string | null;
  lastError: string | null;
};

export type MarketProviderInput = Omit<MarketProvider, "credentialConfigured" | "lastSyncAt" | "lastError"> & {
  apiKey?: string;
};

export type Instrument = {
  id: string;
  symbol: string;
  name: string;
  market: "FOREX" | "CRYPTO" | "STOCKS" | "INDICES" | "COMMODITIES" | "FUTURES";
  baseCurrency: string;
  quoteCurrency: string;
  providerId: string;
  enabled: boolean;
  priceDecimals: number;
  refreshSeconds: number;
  bid: number | null;
  ask: number | null;
  lastPrice: number | null;
  priceUpdatedAt: string | null;
};

export type NewsSource = {
  id: string;
  name: string;
  providerId: string;
  category: string;
  language: string;
  region: string;
  feedUrl: string;
  enabled: boolean;
  refreshMinutes: number;
  lastFetchedAt: string | null;
};

export type CalendarSource = {
  id: string;
  name: string;
  providerId: string;
  countries: string[];
  impactLevels: string[];
  timezone: string;
  enabled: boolean;
  refreshMinutes: number;
  lastFetchedAt: string | null;
};

export type MarketOverview = {
  providersOnline: number;
  instrumentsTracked: number;
  newsSourcesActive: number;
  calendarSourcesActive: number;
  lastSyncAt: string | null;
};

export type MarketConfig = {
  providers: MarketProvider[];
  instruments: Instrument[];
  newsSources: NewsSource[];
  calendarSources: CalendarSource[];
  overview: MarketOverview;
};

export type AssetSearchItem = {
  symbol: string;
  name: string;
  market: Instrument["market"];
  baseCurrency: string;
  quoteCurrency: string;
};

export type AssetSearchParams = {
  providerId: string;
  market: Instrument["market"];
  mode: "single" | "base" | "quote";
  q?: string;
  base?: string;
  limit?: number;
};

export type MarketKind = "providers" | "instruments" | "news-sources" | "calendar-sources";
export type MarketRecord = MarketProvider | Instrument | NewsSource | CalendarSource;

type ApiFailure = {
  userMessage?: string;
  response?: { data?: { message?: string } };
  message?: string;
};

export const marketDataService = {
  async getConfig(): Promise<MarketConfig> {
    const { data } = await api.get<MarketConfig>("/admin/market-data/config");
    return data;
  },

  async searchAssets(params: AssetSearchParams): Promise<{ items: AssetSearchItem[]; total: number }> {
    const { data } = await api.get<{ items: AssetSearchItem[]; total: number }>("/admin/market-data/assets/search", {
      params: { ...params, q: params.q ?? "", base: params.base ?? "", limit: params.limit ?? 25 },
      timeout: 60_000
    });
    return data;
  },

  async resolvePair(params: { providerId: string; market: Instrument["market"]; base: string; quote: string }): Promise<AssetSearchItem> {
    const { data } = await api.get<AssetSearchItem>("/admin/market-data/assets/resolve-pair", { params });
    return data;
  },

  async save(kind: MarketKind, input: MarketRecord | MarketProviderInput): Promise<MarketRecord> {
    const path = `/admin/market-data/${kind}`;
    const payload = { ...input, id: input.id || undefined };
    const { data } = input.id
      ? await api.patch<MarketRecord>(`${path}/${encodeURIComponent(input.id)}`, payload)
      : await api.post<MarketRecord>(path, payload);
    return data;
  },

  async remove(kind: MarketKind, id: string): Promise<void> {
    await api.delete(`/admin/market-data/${kind}/${encodeURIComponent(id)}`);
  },

  async testProvider(id: string): Promise<{ ok: boolean; message: string; latencyMs?: number }> {
    const { data } = await api.post<{ ok: boolean; message: string; latencyMs?: number }>(
      `/admin/market-data/providers/${encodeURIComponent(id)}/test`
    );
    return data;
  },

  async sync(kind: "prices" | "news" | "calendar"): Promise<{
    success: boolean;
    message: string;
    providersProcessed?: number;
    instrumentsProcessed?: number;
    instrumentsUpdated?: number;
    instrumentsFailed?: number;
    results?: Array<{ instrumentId: string; symbol: string; ok: boolean; message: string }>;
    sourcesProcessed?: number;
    articlesFetched?: number;
    articlesStored?: number;
    eventsFetched?: number;
    eventsStored?: number;
  }> {
    const { data } = await api.post<{
      success: boolean;
      message: string;
      providersProcessed?: number;
      instrumentsProcessed?: number;
      instrumentsUpdated?: number;
      instrumentsFailed?: number;
    results?: Array<{ instrumentId: string; symbol: string; ok: boolean; message: string }>;
      sourcesProcessed?: number;
      articlesFetched?: number;
      articlesStored?: number;
      eventsFetched?: number;
      eventsStored?: number;
    }>(`/admin/market-data/sync/${kind}`, {}, { timeout: 120_000 });
    return data;
  },

  errorMessage(error: unknown): string {
    const value = error as ApiFailure;
    return value.response?.data?.message || value.userMessage || value.message || "Market data API request failed.";
  }
};
