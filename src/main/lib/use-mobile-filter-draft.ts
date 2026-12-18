import { useCallback, useState } from 'react';

/**
 * Menyimpan salinan sementara (draft) filter untuk modal mobile sehingga
 * pencarian/query hanya dijalankan ketika tombol "Terapkan" ditekan.
 */
export function useMobileFilterDraft<T extends Record<string, unknown>>(
  applied: T,
  onApply: (next: T) => void
) {
  const [draft, setDraft] = useState<T>(applied);

  const openMobileFilters = useCallback(() => {
    setDraft(applied);
  }, [applied]);

  const applyMobileFilters = useCallback(() => {
    onApply(draft);
  }, [draft, onApply]);

  return { draft, setDraft, openMobileFilters, applyMobileFilters };
}
