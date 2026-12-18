import type { InputHTMLAttributes } from 'react';

interface CurrencyInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  value: string | number;
  onChange: (rawValue: string) => void;
  mode?: 'currency' | 'percent';
  hasError?: boolean;
}

function formatThousandsId(raw: string): string {
  if (!raw) return '';
  const digitsOnly = raw.replace(/\D/g, '');
  if (!digitsOnly) return '';
  return Number(digitsOnly).toLocaleString('id-ID');
}

export function CurrencyInput({
  value,
  onChange,
  mode = 'currency',
  hasError = false,
  disabled = false,
  className = '',
  placeholder,
  ...rest
}: CurrencyInputProps) {
  const strVal = value === null || value === undefined ? '' : String(value);

  const displayValue =
    mode === 'currency'
      ? formatThousandsId(strVal.split('.')[0] ?? strVal)
      : strVal;

  const handleChange = (next: string) => {
    if (mode === 'currency') {
      const digits = next.replace(/\D/g, '');
      onChange(digits === '' ? '' : String(Number(digits)));
      return;
    }
    const normalized = next.replace(',', '.').replace(/[^0-9.]/g, '');
    const parts = normalized.split('.');
    const clean = parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : normalized;
    onChange(clean);
  };

  return (
    <div
      className={`flex min-h-[44px] w-full items-center overflow-hidden rounded-xl border bg-white transition-colors focus-within:ring-2 ${
        hasError
          ? 'border-danger focus-within:border-danger focus-within:ring-danger/20'
          : 'border-border focus-within:border-primary focus-within:ring-primary/20'
      } ${disabled ? 'cursor-not-allowed bg-surface/60 opacity-75' : ''} ${className}`}
    >
      {mode === 'currency' ? (
        <span className="flex h-full select-none items-center border-r border-border bg-surface/70 px-3 text-xs font-semibold text-neutral/70">
          Rp
        </span>
      ) : null}
      <input
        {...rest}
        type="text"
        inputMode={mode === 'currency' ? 'numeric' : 'decimal'}
        disabled={disabled}
        value={displayValue}
        placeholder={placeholder ?? '0'}
        onChange={(e) => handleChange(e.target.value)}
        className="w-full min-w-0 bg-transparent px-3 py-2 text-sm text-neutral tabular-nums outline-none placeholder:text-neutral/40 disabled:cursor-not-allowed"
      />
      {mode === 'percent' ? (
        <span className="flex h-full select-none items-center border-l border-border bg-surface/70 px-3 text-xs font-semibold text-neutral/70">
          %
        </span>
      ) : null}
    </div>
  );
}
