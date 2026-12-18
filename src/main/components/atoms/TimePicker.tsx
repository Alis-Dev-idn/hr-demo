import { Clock } from 'lucide-react';
import { useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useFloatingPopover } from '../../lib/use-floating-popover';
import { useI18n } from '../../config/i18n/context';
import { PickerTriggerButton } from './PickerTriggerButton';

interface TimePickerProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hasError?: boolean;
  disabled?: boolean;
  isClearable?: boolean;
  minuteStep?: number;
  ariaLabel?: string;
  className?: string;
}

function parseTimeParts(value: string): { hour: string; minute: string } | null {
  if (!/^\d{2}:\d{2}$/.test(value)) return null;
  const [hour = '08', minute = '00'] = value.split(':');
  return { hour, minute };
}

export function TimePicker({
  id,
  value,
  onChange,
  placeholder,
  hasError = false,
  disabled = false,
  isClearable = false,
  minuteStep = 1,
  ariaLabel,
  className = '',
}: TimePickerProps) {
  const { locale } = useI18n();
  const { isOpen, setIsOpen, coords, triggerRef, popoverRef } = useFloatingPopover(270, 232);

  const parsed = parseTimeParts(value);
  const selectedHour = parsed?.hour ?? '08';
  const selectedMinute = parsed?.minute ?? '00';

  const hours = useMemo(
    () => Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')),
    []
  );
  const minutes = useMemo(() => {
    const step = Math.max(1, Math.min(30, minuteStep));
    const list: string[] = [];
    for (let m = 0; m < 60; m += step) {
      list.push(String(m).padStart(2, '0'));
    }
    if (parsed?.minute && !list.includes(parsed.minute)) {
      list.push(parsed.minute);
      list.sort((a, b) => a.localeCompare(b));
    }
    return list;
  }, [minuteStep, parsed?.minute]);

  return (
    <div className={`relative ${className}`}>
      <PickerTriggerButton
        triggerRef={triggerRef}
        id={id}
        disabled={disabled}
        ariaLabel={ariaLabel}
        isOpen={isOpen}
        hasError={hasError}
        icon={<Clock className="h-4 w-4 shrink-0 text-neutral/50" aria-hidden="true" />}
        displayValue={value}
        placeholder={placeholder || 'HH:mm'}
        isClearable={isClearable}
        hasValue={Boolean(value)}
        clearAriaLabel={locale === 'id' ? 'Hapus waktu' : 'Clear time'}
        onToggle={() => !disabled && setIsOpen((o) => !o)}
        onClear={() => onChange('')}
      />

      {isOpen && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={popoverRef}
              role="dialog"
              aria-label={locale === 'id' ? 'Pemilih Waktu' : 'Time Picker'}
              style={{ top: coords.top, left: coords.left, width: coords.width }}
              className="animate-dialog-enter fixed z-[60] rounded-2xl border border-border bg-white p-3 shadow-[0_12px_32px_-8px_rgba(19,35,27,0.18)]"
            >
              <div className="mb-2 grid grid-cols-2 gap-2 text-center text-[11px] font-semibold uppercase tracking-wide text-neutral/55">
                <span>{locale === 'id' ? 'Jam' : 'Hour'}</span>
                <span>{locale === 'id' ? 'Menit' : 'Min'}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="h-44 overflow-y-auto rounded-xl border border-border/70 bg-surface/35 p-1">
                  {hours.map((h) => {
                    const active = value ? h === selectedHour : false;
                    return (
                      <button
                        key={h}
                        type="button"
                        onClick={() => onChange(`${h}:${selectedMinute}`)}
                        className={`block w-full rounded-lg py-1.5 text-center text-xs font-medium tabular-nums transition-colors ${
                          active
                            ? 'bg-primary font-semibold text-white'
                            : 'text-neutral hover:bg-white'
                        }`}
                      >
                        {h}
                      </button>
                    );
                  })}
                </div>
                <div className="h-44 overflow-y-auto rounded-xl border border-border/70 bg-surface/35 p-1">
                  {minutes.map((m) => {
                    const active = value ? m === selectedMinute : false;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => {
                          onChange(`${selectedHour}:${m}`);
                          setIsOpen(false);
                        }}
                        className={`block w-full rounded-lg py-1.5 text-center text-xs font-medium tabular-nums transition-colors ${
                          active
                            ? 'bg-primary font-semibold text-white'
                            : 'text-neutral hover:bg-white'
                        }`}
                      >
                        {m}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="mt-2.5 flex items-center justify-between border-t border-border pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    const hh = String(now.getHours()).padStart(2, '0');
                    const mm = String(now.getMinutes()).padStart(2, '0');
                    onChange(`${hh}:${mm}`);
                    setIsOpen(false);
                  }}
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/10"
                >
                  {locale === 'id' ? 'Sekarang' : 'Now'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg px-2 py-1 text-xs font-medium text-neutral/65 transition-colors hover:bg-surface"
                >
                  {locale === 'id' ? 'Selesai' : 'Done'}
                </button>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
