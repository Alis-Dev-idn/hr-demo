import { Check, ChevronDown, Pipette } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Input } from '../atoms';

interface ColorPickerFieldProps {
  id: string;
  label: string;
  description?: string;
  value: string;
  onChange: (nextColor: string) => void;
  swatches?: string[];
}

const DEFAULT_SWATCHES = [
  '#155e3b',
  '#10492e',
  '#0f766e',
  '#1d4ed8',
  '#4338ca',
  '#7c3aed',
  '#d97706',
  '#f59e0b',
  '#10b981',
  '#e11d48',
  '#0f172a',
  '#edf4f0',
];

export function ColorPickerField({
  id,
  label,
  description,
  value,
  onChange,
  swatches = DEFAULT_SWATCHES,
}: ColorPickerFieldProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const nativeInputRef = useRef<HTMLInputElement | null>(null);

  const safeColor = /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#155e3b';

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="relative space-y-2.5 rounded-2xl border border-border bg-surface/40 p-3.5 transition-colors hover:border-primary/35"
    >
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-neutral">
          {label}
        </label>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-label={`Pilih ${label}`}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-2.5 py-1.5 text-xs font-semibold text-neutral shadow-xs transition-all hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <span
            className="h-4 w-4 rounded-full border border-black/10 shadow-inner"
            style={{ backgroundColor: safeColor }}
          />
          <span className="font-mono text-[11px] uppercase">{safeColor}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-neutral/60 transition-transform ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {isOpen ? (
        <div className="absolute right-3 top-12 z-30 w-60 rounded-2xl border border-border bg-white p-3 shadow-lg">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-neutral/60">
            Palet Pilihan
          </p>
          <div className="grid grid-cols-6 gap-2">
            {swatches.map((hex) => {
              const selected = safeColor.toLowerCase() === hex.toLowerCase();
              return (
                <button
                  key={hex}
                  type="button"
                  onClick={() => {
                    onChange(hex);
                    setIsOpen(false);
                  }}
                  title={hex.toUpperCase()}
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 ${
                    selected ? 'border-primary ring-2 ring-primary/30' : 'border-black/15'
                  }`}
                  style={{ backgroundColor: hex }}
                >
                  {selected ? (
                    <Check
                      className={`h-3.5 w-3.5 ${
                        hex.toLowerCase() === '#edf4f0' ? 'text-neutral' : 'text-white'
                      }`}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="mt-3 border-t border-border pt-2.5">
            <input
              ref={nativeInputRef}
              type="color"
              value={safeColor}
              onChange={(e) => onChange(e.target.value)}
              className="sr-only"
              tabIndex={-1}
            />
            <button
              type="button"
              onClick={() => nativeInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-surface/60 px-3 py-1.5 text-xs font-semibold text-neutral transition-colors hover:border-primary/40 hover:bg-surface hover:text-primary"
            >
              <Pipette className="h-3.5 w-3.5" />
              <span>Warna Kustom Bebas...</span>
            </button>
          </div>
        </div>
      ) : null}

      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="#155e3b"
      />
      {description ? <p className="text-[11px] text-neutral/60">{description}</p> : null}
    </div>
  );
}
