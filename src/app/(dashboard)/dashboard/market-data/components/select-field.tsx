'use client';

type Option = { value: string; label: string };

type SelectFieldProps = {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  helperText?: string;
  required?: boolean;
};

export function SelectField({ label, value, options, onChange, helperText, required = false }: SelectFieldProps) {
  return (
    <label className="field market-field">
      <span className="market-field-label">{label}{required && <span className="market-required"> *</span>}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)} required={required}>
        <option value="">Choose...</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {helperText && <span className="market-field-hint">{helperText}</span>}
    </label>
  );
}
