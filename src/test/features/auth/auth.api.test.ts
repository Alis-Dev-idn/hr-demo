import axios from 'axios';
import { describe, expect, it, vi } from 'vitest';
import { id } from '../../../main/config/i18n/id';
import { http } from '../../../main/lib/http';
import {
  ApiRequestError,
  fetchMeApi,
  forgotPasswordApi,
  loginApi,
  logoutApi,
  normalizeApiError,
} from '../../../main/features/auth/auth.api';

describe('features/auth/auth.api', () => {
  it('normalizes axios and generic errors', () => {
    const netErr = new axios.AxiosError('Net');
    expect(normalizeApiError(netErr, id).message).toBe(id.errors.network);

    const unauthErr = new axios.AxiosError('401', '401', undefined, undefined, {
      status: 401,
      statusText: 'Unauthorized',
      headers: {},
      config: {} as never,
      data: { success: false, error: { code: 'UNAUTHORIZED', message: 'Bad' } },
    });
    expect(normalizeApiError(unauthErr, id)).toBeInstanceOf(ApiRequestError);
    expect(normalizeApiError(unauthErr, id).status).toBe(401);

    const apiErr = new axios.AxiosError('400', '400', undefined, undefined, {
      status: 400,
      statusText: 'Bad',
      headers: {},
      config: {} as never,
      data: { success: false, error: { code: 'BAD_INPUT', message: 'Invalid' } },
    });
    expect(normalizeApiError(apiErr, id).message).toBe('Invalid');

    expect(normalizeApiError(new Error('other'), id).message).toBe(id.errors.unexpected);
  });

  it('calls login, forgotPassword, fetchMe, and logout endpoints', async () => {
    vi.spyOn(http, 'post').mockResolvedValueOnce({
      data: { success: true, data: { token: 'jwt-token' } },
    });
    expect(await loginApi({ username: 'admin', password: 'secret12' })).toBe('jwt-token');

    vi.spyOn(http, 'post').mockResolvedValueOnce({
      data: { success: true, data: { ok: true, message: 'Sent' } },
    });
    expect(await forgotPasswordApi({ email: 'a@b.com' })).toEqual({ ok: true, message: 'Sent' });

    vi.spyOn(http, 'get').mockResolvedValueOnce({
      data: {
        success: true,
        data: {
          ok: true,
          user: { id: 'u1', username: 'admin', roles: ['admin'] },
        },
      },
    });
    const me = await fetchMeApi();
    expect(me.username).toBe('admin');

    vi.spyOn(http, 'post').mockResolvedValueOnce({ data: {} });
    await logoutApi();
  });
});
