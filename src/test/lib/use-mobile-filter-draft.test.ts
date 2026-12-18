import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useMobileFilterDraft } from '../../main/lib/use-mobile-filter-draft';

describe('lib/use-mobile-filter-draft', () => {
  it('syncs draft on open and applies draft on apply', () => {
    const onApply = vi.fn();
    const { result, rerender } = renderHook(
      ({ applied }) => useMobileFilterDraft(applied, onApply),
      { initialProps: { applied: { search: 'a', page: 1 } } },
    );

    act(() => {
      result.current.setDraft({ search: 'b', page: 2 });
    });
    expect(result.current.draft).toEqual({ search: 'b', page: 2 });

    act(() => {
      result.current.applyMobileFilters();
    });
    expect(onApply).toHaveBeenCalledWith({ search: 'b', page: 2 });

    rerender({ applied: { search: 'c', page: 3 } });
    act(() => {
      result.current.openMobileFilters();
    });
    expect(result.current.draft).toEqual({ search: 'c', page: 3 });
  });
});
