export function formatRp(val: number): string {
  return `Rp ${Math.round(val).toLocaleString('id-ID')}`;
}

export function formatDuration(minutes: number, emptyValue = '—'): string {
  if (!minutes || minutes <= 0) return emptyValue;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}j ${m}m` : `${m}m`;
}

export function formatTime(epoch?: number | null): string {
  if (!epoch) return '—';
  const d = new Date(epoch);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function formatTimeWithSeconds(date: Date = new Date()): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
}

export function toTimeInputValue(epoch?: number | null): string {
  if (!epoch) return '';
  const d = new Date(epoch);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function toLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatEpochDate(
  epoch?: number | null,
  locale: 'id' | 'en' = 'id',
  withTime = false
): string {
  if (!epoch) return '—';
  const loc = locale === 'id' ? 'id-ID' : 'en-US';
  if (withTime) {
    return new Intl.DateTimeFormat(loc, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(epoch));
  }
  return new Intl.DateTimeFormat(loc, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(epoch));
}
