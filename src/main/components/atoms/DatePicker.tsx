import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '../../config/i18n/context';
import { useFloatingPopover } from '../../lib/use-floating-popover';
import { PickerTriggerButton } from './PickerTriggerButton';

interface DatePickerProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hasError?: boolean;
  disabled?: boolean;
  isClearable?: boolean;
  min?: string;
  max?: string;
  ariaLabel?: string;
  className?: string;
}

const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const DAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function parseDateParts(value: string): { year: number; month: number; day: number } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split('-').map(Number);
  if (!y || !m || !d) return null;
  return { year: y, month: m - 1, day: d };
}

function toYYYYMMDD(year: number, monthZeroBased: number, day: number): string {
  return `${year}-${String(monthZeroBased + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder,
  hasError = false,
  disabled = false,
  isClearable = false,
  min,
  max,
  ariaLabel,
  className = '',
}: DatePickerProps) {
  const { locale } = useI18n();
  const months = locale === 'id' ? MONTHS_ID : MONTHS_EN;
  const days = locale === 'id' ? DAYS_ID : DAYS_EN;

  const { isOpen, setIsOpen, coords, triggerRef, popoverRef } = useFloatingPopover(330, 288);

  const parsed = parseDateParts(value);
  const today = useMemo(() => new Date(), []);
  const todayStr = toYYYYMMDD(today.getFullYear(), today.getMonth(), today.getDate());

  const [viewYear, setViewYear] = useState(() => parsed?.year ?? today.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => parsed?.month ?? today.getMonth());
  const [pickerMode, setPickerMode] = useState<'day' | 'month' | 'year'>('day');
  const [yearPageStart, setYearPageStart] = useState(
    () => Math.floor((parsed?.year ?? today.getFullYear()) / 12) * 12,
  );

  useEffect(() => {
    if (isOpen) {
      setPickerMode('day');
      if (parsed) {
        setViewYear(parsed.year);
        setViewMonth(parsed.month);
        setYearPageStart(Math.floor(parsed.year / 12) * 12);
      } else {
        setYearPageStart(Math.floor(viewYear / 12) * 12);
      }
    }
  }, [isOpen, value]); // eslint-disable-line react-hooks/exhaustive-deps

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number | null; dateStr: string | null }> = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push({ day: null, dateStr: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, dateStr: toYYYYMMDD(viewYear, viewMonth, d) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const displayValue = useMemo(() => {
    if (!parsed) return '';
    return `${String(parsed.day).padStart(2, '0')} ${(months[parsed.month] ?? '').slice(0, 3)} ${parsed.year}`;
  }, [parsed, months]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const isDisabledDate = (dateStr: string) => {
    if (min && dateStr < min) return true;
    if (max && dateStr > max) return true;
    return false;
  };

  return (
    <div className={`relative ${className}`}>
      <PickerTriggerButton
        triggerRef={triggerRef}
        id={id}
        disabled={disabled}
        ariaLabel={ariaLabel}
        isOpen={isOpen}
        hasError={hasError}
        icon={<Calendar className="h-4 w-4 shrink-0 text-neutral/50" aria-hidden="true" />}
        displayValue={displayValue}
        placeholder={placeholder || (locale === 'id' ? 'Pilih tanggal' : 'Select date')}
        isClearable={isClearable}
        hasValue={Boolean(value)}
        clearAriaLabel={locale === 'id' ? 'Hapus tanggal' : 'Clear date'}
        onToggle={() => !disabled && setIsOpen((o) => !o)}
        onClear={() => onChange('')}
      />

      {isOpen && typeof document !== 'undefined'
        ? createPortal(
            <div
              ref={popoverRef}
              role="dialog"
              aria-label={locale === 'id' ? 'Pemilih Tanggal' : 'Date Picker'}
              style={{ top: coords.top, left: coords.left, width: coords.width }}
              className="animate-dialog-enter fixed z-[60] rounded-2xl border border-border bg-white p-3.5 shadow-[0_12px_32px_-8px_rgba(19,35,27,0.18)]"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (pickerMode === 'year') {
                      setYearPageStart((y) => y - 12);
                    } else if (pickerMode === 'month') {
                      setViewYear((y) => y - 1);
                    } else {
                      prevMonth();
                    }
                  }}
                  aria-label={
                    pickerMode === 'year'
                      ? locale === 'id' ? 'Dekade sebelumnya' : 'Previous years'
                      : pickerMode === 'month'
                        ? locale === 'id' ? 'Tahun sebelumnya' : 'Previous year'
                        : locale === 'id' ? 'Bulan sebelumnya' : 'Previous month'
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-neutral/70 transition-colors hover:bg-surface hover:text-primary"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPickerMode((m) => (m === 'month' ? 'day' : 'month'))}
                    className={`rounded-lg px-2 py-1 font-display text-sm font-bold transition-colors ${
                      pickerMode === 'month'
                        ? 'bg-primary/10 text-primary'
                        : 'text-neutral hover:bg-surface hover:text-primary'
                    }`}
                  >
                    {months[viewMonth]}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setYearPageStart(Math.floor(viewYear / 12) * 12);
                      setPickerMode((m) => (m === 'year' ? 'day' : 'year'));
                    }}
                    className={`rounded-lg px-2 py-1 font-display text-sm font-bold tabular-nums transition-colors ${
                      pickerMode === 'year'
                        ? 'bg-primary/10 text-primary'
                        : 'text-neutral hover:bg-surface hover:text-primary'
                    }`}
                  >
                    {viewYear}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (pickerMode === 'year') {
                      setYearPageStart((y) => y + 12);
                    } else if (pickerMode === 'month') {
                      setViewYear((y) => y + 1);
                    } else {
                      nextMonth();
                    }
                  }}
                  aria-label={
                    pickerMode === 'year'
                      ? locale === 'id' ? 'Dekade berikutnya' : 'Next years'
                      : pickerMode === 'month'
                        ? locale === 'id' ? 'Tahun berikutnya' : 'Next year'
                        : locale === 'id' ? 'Bulan berikutnya' : 'Next month'
                  }
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-neutral/70 transition-colors hover:bg-surface hover:text-primary"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {pickerMode === 'month' ? (
                <div className="grid grid-cols-3 gap-1.5 py-1">
                  {months.map((mName, idx) => {
                    const isSelectedMonth = idx === viewMonth;
                    return (
                      <button
                        key={mName}
                        type="button"
                        onClick={() => {
                          setViewMonth(idx);
                          setPickerMode('day');
                        }}
                        className={`rounded-xl px-2 py-2.5 text-xs font-semibold transition-colors ${
                          isSelectedMonth
                            ? 'bg-primary text-white'
                            : 'text-neutral hover:bg-surface hover:text-primary'
                        }`}
                      >
                        {mName.slice(0, 3)}
                      </button>
                    );
                  })}
                </div>
              ) : pickerMode === 'year' ? (
                <div className="grid grid-cols-3 gap-1.5 py-1">
                  {Array.from({ length: 12 }, (_, i) => yearPageStart + i).map((yr) => {
                    const isSelectedYear = yr === viewYear;
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => {
                          setViewYear(yr);
                          setPickerMode('day');
                        }}
                        className={`rounded-xl px-2 py-2.5 text-xs font-semibold tabular-nums transition-colors ${
                          isSelectedYear
                            ? 'bg-primary text-white'
                            : 'text-neutral hover:bg-surface hover:text-primary'
                        }`}
                      >
                        {yr}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <>
                  <div className="mb-1.5 grid grid-cols-7 text-center">
                    {days.map((d) => (
                      <span
                        key={d}
                        className="py-1 text-[11px] font-semibold uppercase tracking-wide text-neutral/50"
                      >
                        {d}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {calendarCells.map((cell, idx) => {
                      if (!cell.day || !cell.dateStr) {
                        return <span key={`empty-${idx}`} className="h-8" />;
                      }
                      const selected = cell.dateStr === value;
                      const isToday = cell.dateStr === todayStr;
                      const dateDisabled = isDisabledDate(cell.dateStr);
                      return (
                        <button
                          key={cell.dateStr}
                          type="button"
                          disabled={dateDisabled}
                          onClick={() => {
                            onChange(cell.dateStr!);
                            setIsOpen(false);
                          }}
                          className={`flex h-8 w-full items-center justify-center rounded-lg text-xs font-medium tabular-nums transition-colors ${
                            selected
                              ? 'bg-primary font-semibold text-white'
                              : isToday
                                ? 'border border-primary/40 bg-primary/5 font-semibold text-primary hover:bg-primary/15'
                                : dateDisabled
                                  ? 'cursor-not-allowed text-neutral/25'
                                  : 'text-neutral hover:bg-surface'
                          }`}
                        >
                          {cell.day}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5">
                <button
                  type="button"
                  disabled={isDisabledDate(todayStr)}
                  onClick={() => {
                    onChange(todayStr);
                    setIsOpen(false);
                  }}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/10 disabled:opacity-40"
                >
                  {locale === 'id' ? 'Hari Ini' : 'Today'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg px-2.5 py-1 text-xs font-medium text-neutral/65 transition-colors hover:bg-surface"
                >
                  {locale === 'id' ? 'Tutup' : 'Close'}
                </button>
              </div>
            </div>,
            document.body
          )
        : null}
    </div>
  );
}
