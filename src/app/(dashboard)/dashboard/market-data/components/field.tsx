'use client';

import type { InputHTMLAttributes } from 'react';

type FieldProps = {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  helperText?: string;
  required?: boolean;
  min?: number;
  max?: number;
  step?: number;
} & Pick<InputHTMLAttributes<HTMLInputElement>, 'autoComplete' | 'maxLength' | 'disabled'>;

export function Field({
  label, value, onChange, type = 'text', placeholder, helperText,
  required = false, min, max, step, autoComplete, maxLength = 400, disabled
}: FieldProps) {
  return (
    <label className="field market-field">
      <span className="market-field-label">{label}{required && <span className="market-required"> *</span>}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        min={min}
        max={max}
        step={step}
        autoComplete={autoComplete}
        maxLength={maxLength}
        disabled={disabled}
      />
      {helperText && <span className="market-field-hint">{helperText}</span>}
    </label>
  );
}
