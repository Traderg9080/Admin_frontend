'use client';

import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, Loader2, Search } from 'lucide-react';
import { marketDataService, type AssetSearchItem, type AssetSearchParams } from '@/services/api/market-data.service';

type AssetPickerProps = {
  label: string;
  placeholder: string;
  params: Omit<AssetSearchParams, 'q'> | null; // null = not ready (e.g. no provider chosen)
  selectedLabel?: string;
  disabledReason?: string;
  onSelect: (item: AssetSearchItem) => void;
  onClear?: () => void;
  helperText?: string;
};

export function AssetPicker({ label, placeholder, params, selectedLabel = '', disabledReason, onSelect, onClear, helperText }: AssetPickerProps) {
  const [text, setText] = useState('');
  const [debounced, setDebounced] = useState('');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(text.trim()), 250);
    return () => clearTimeout(timer);
  }, [text]);

  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const ready = Boolean(params);
  const query = useQuery({
    queryKey: ['market-asset-search', params, debounced],
    queryFn: () => marketDataService.searchAssets({ ...(params as AssetSearchParams), q: debounced }),
    enabled: ready && open,
    staleTime: 60_000,
    retry: false
  });

  const pick = (item: AssetSearchItem) => {
    onSelect(item);
    setText('');
    setDebounced('');
    setOpen(false);
  };

  const errorText = query.isError ? marketDataService.errorMessage(query.error) : '';

  return (
    <div className="field market-field asset-picker" ref={wrapRef}>
      <span className="market-field-label">{label}</span>
      <div className="asset-picker-input">
        <Search size={14} />
        <input
          value={open ? text : (selectedLabel || text)}
          placeholder={ready ? placeholder : (disabledReason || 'Choose a provider first')}
          disabled={!ready}
          autoComplete="off"
          onFocus={() => { setOpen(true); setText(''); }}
          onChange={(event) => { setText(event.target.value); setOpen(true); if (selectedLabel && onClear) onClear(); }}
          onKeyDown={(event) => { if (event.key === 'Escape') setOpen(false); }}
        />
        {query.isFetching ? <Loader2 size={14} className="animate-spin" /> : <ChevronDown size={14} />}
      </div>
      {open && ready && (
        <div className="asset-picker-menu" role="listbox">
          {errorText && <div className="asset-picker-empty asset-picker-error">{errorText}</div>}
          {!errorText && query.isPending && <div className="asset-picker-empty">Loading from provider...</div>}
          {!errorText && query.data && !query.data.items.length && <div className="asset-picker-empty">{params?.market === 'FUTURES' ? (debounced ? 'No matching futures contract returned. Check the symbol and provider coverage.' : 'Type a contract symbol to search for futures.') : 'No matching assets.'}</div>}
          {query.data?.items.map((item) => (
            <button
              key={`${item.symbol}-${item.baseCurrency}-${item.quoteCurrency}`}
              type="button"
              role="option"
              className="asset-picker-option"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => pick(item)}
            >
              <strong>{item.symbol}</strong>
              <span>{item.name}</span>
            </button>
          ))}
          {query.data && query.data.total > query.data.items.length && (
            <div className="asset-picker-empty">Showing {query.data.items.length} of {query.data.total}. Type to narrow.</div>
          )}
        </div>
      )}
      {helperText && <span className="market-field-hint">{helperText}</span>}
    </div>
  );
}
