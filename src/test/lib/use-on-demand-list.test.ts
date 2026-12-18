import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useOnDemandList } from '../../main/lib/use-on-demand-list';

describe('lib/use-on-demand-list', () => {
  it('loads items once and deduplicates concurrent calls', async () => {
    const fetcher = vi.fn().mockResolvedValue(['a', 'b']);
    const { result } = renderHook(() => useOnDemandList(fetcher));

    let p1!: Promise<string[]>;
    let p2!: Promise<string[]>;
    await act(async () => {
      p1 = result.current.ensureLoaded();
      p2 = result.current.ensureLoaded();
      await Promise.all([p1, p2]);
    });

    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(result.current.items).toEqual(['a', 'b']);

    await act(async () => {
      const cached = await result.current.ensureLoaded();
      expect(cached).toEqual(['a', 'b']);
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('returns empty array on fetcher failure', async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error('fail'));
    const { result } = renderHook(() => useOnDemandList(fetcher));

    await act(async () => {
      const res = await result.current.ensureLoaded();
      expect(res).toEqual([]);
    });
    expect(result.current.isLoading).toBe(false);
  });
});
