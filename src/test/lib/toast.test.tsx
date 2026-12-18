import { act, renderHook } from '@testing-library/react';
import { toast } from 'react-toastify';
import { describe, expect, it, vi } from 'vitest';
import { notify, useFeedback } from '../../main/lib/toast';

vi.mock('lottie-react', () => ({
  LottieLight: () => null,
}));

describe('lib/toast', () => {
  it('calls react-toastify methods for all variants', () => {
    const s = vi.spyOn(toast, 'success').mockReturnValue('1');
    const e = vi.spyOn(toast, 'error').mockReturnValue('2');
    const w = vi.spyOn(toast, 'warning').mockReturnValue('3');
    const i = vi.spyOn(toast, 'info').mockReturnValue('4');
    const l = vi.spyOn(toast, 'loading').mockReturnValue('5');
    const u = vi.spyOn(toast, 'update').mockImplementation(() => {});

    notify.success('ok');
    notify.error('err');
    notify.warning('warn');
    notify.info('info');
    const id = notify.loading('load');
    notify.update(id, 'success', 'done');

    expect(s).toHaveBeenCalled();
    expect(e).toHaveBeenCalled();
    expect(w).toHaveBeenCalled();
    expect(i).toHaveBeenCalled();
    expect(l).toHaveBeenCalled();
    expect(u).toHaveBeenCalled();
  });

  it('useFeedback updates state and triggers notify', () => {
    const s = vi.spyOn(toast, 'success').mockReturnValue('1');
    const { result } = renderHook(() => useFeedback());

    act(() => {
      result.current[1]({ variant: 'success', message: 'Saved' });
    });
    expect(result.current[0]).toEqual({ variant: 'success', message: 'Saved' });
    expect(s).toHaveBeenCalledWith('Saved', expect.any(Object));

    act(() => {
      result.current[1](null);
    });
    expect(result.current[0]).toBeNull();
  });
});
