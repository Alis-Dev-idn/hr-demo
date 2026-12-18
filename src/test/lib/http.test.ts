import { describe, expect, it, vi } from 'vitest';
import { http, setAccessToken, setOnUnauthorized } from '../../main/lib/http';

describe('lib/http', () => {
  it('attaches Bearer token and strips Content-Type for FormData', async () => {
    setAccessToken('abc123');
    const reqHandlers = (http.interceptors.request as unknown as { handlers: Array<{ fulfilled: (c: Record<string, unknown>) => Record<string, unknown> }> }).handlers;
    const fulfilled = reqHandlers[0]!.fulfilled;

    const cfg = fulfilled({ headers: { 'Content-Type': 'application/json' }, data: new FormData() });
    expect((cfg.headers as Record<string, string>).Authorization).toBe('Bearer abc123');
    expect((cfg.headers as Record<string, string>)['Content-Type']).toBeUndefined();
    setAccessToken(null);
  });

  it('handles 401 refresh failure by calling onUnauthorized', async () => {
    const onUnauth = vi.fn();
    setOnUnauthorized(onUnauth);
    vi.spyOn(http, 'post').mockRejectedValueOnce(new Error('refresh failed'));

    const resHandlers = (http.interceptors.response as unknown as { handlers: Array<{ rejected: (e: unknown) => Promise<unknown> }> }).handlers;
    const rejected = resHandlers[0]!.rejected;

    await expect(
      rejected({
        response: { status: 401 },
        config: { url: '/users', headers: {} },
      }),
    ).rejects.toBeTruthy();

    expect(onUnauth).toHaveBeenCalled();
    setOnUnauthorized(null);
  });
});
