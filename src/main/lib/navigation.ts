import type { Location, SetURLSearchParams } from 'react-router-dom';

export interface ReturnNavigationState {
  returnTo?: string;
  backLabel?: string;
  parentReturnTo?: string;
  feedback?: { variant: 'success' | 'error'; message: string };
}

/**
 * Menyusun router state untuk menyimpan URL asal (termasuk query filter) saat berpindah ke halaman detail/form.
 */
export function buildReturnState(
  location: Pick<Location, 'pathname' | 'search'>,
  backLabel?: string,
  parentReturnTo?: string,
): ReturnNavigationState {
  return {
    returnTo: `${location.pathname}${location.search}`,
    ...(backLabel ? { backLabel } : {}),
    ...(parentReturnTo ? { parentReturnTo } : {}),
  };
}

/**
 * Membaca `returnTo`, `backLabel`, dan `parentReturnTo` dari `location.state` dengan fallback aman.
 */
export function getReturnState(
  state: unknown,
  fallbackPath: string,
): { returnTo: string; backLabel?: string; parentReturnTo?: string } {
  const typed = (state ?? null) as ReturnNavigationState | null;
  return {
    returnTo: typed?.returnTo || fallbackPath,
    backLabel: typed?.backLabel,
    parentReturnTo: typed?.parentReturnTo,
  };
}

/**
 * Menyinkronkan pasangan key/value filter ke URLSearchParams tanpa menumpuk parameter kosong/default.
 */
export function syncUrlSearchParams(
  currentParams: URLSearchParams,
  setSearchParams: SetURLSearchParams,
  entries: Record<string, string | number | undefined | null>,
  defaults: Record<string, string | number> = { page: 1 },
): void {
  const next = new URLSearchParams(currentParams);
  let changed = false;

  for (const [key, rawValue] of Object.entries(entries)) {
    const strValue = rawValue === undefined || rawValue === null ? '' : String(rawValue);
    const defaultVal = defaults[key] !== undefined ? String(defaults[key]) : '';
    const prev = next.get(key) ?? '';

    if (!strValue || strValue === defaultVal) {
      if (next.has(key)) {
        next.delete(key);
        changed = true;
      }
    } else if (prev !== strValue) {
      next.set(key, strValue);
      changed = true;
    }
  }

  if (changed) {
    setSearchParams(next, { replace: true });
  }
}
