import axios from 'axios';
import type { TranslationSchema } from '../../config/i18n';
import { http, setAccessToken } from '../../lib/http';
import {
  apiErrorSchema,
  loginResponseSchema,
  meResponseSchema,
  okMessageResponseSchema,
  type ForgotPasswordFormValues,
  type LoginFormValues,
  type UserProfile,
} from './auth.schema';

export class ApiRequestError extends Error {
  public readonly status?: number;
  public readonly code?: string;

  constructor(message: string, status?: number, code?: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

export function normalizeApiError(error: unknown, t: TranslationSchema): ApiRequestError {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return new ApiRequestError(t.errors.network);
    }

    const status = error.response.status;
    const parsed = apiErrorSchema.safeParse(error.response.data);

    if (status === 401) {
      return new ApiRequestError(t.errors.unauthorized, status, parsed.success ? parsed.data.error.code : 'UNAUTHORIZED');
    }

    if (parsed.success) {
      return new ApiRequestError(parsed.data.error.message, status, parsed.data.error.code);
    }

    return new ApiRequestError(t.errors.unexpected, status);
  }

  return new ApiRequestError(t.errors.unexpected);
}

export async function loginApi(payload: LoginFormValues): Promise<string> {
  const response = await http.post('/auth/login', payload);
  const parsed = loginResponseSchema.parse(response.data);
  setAccessToken(parsed.data.token);
  return parsed.data.token;
}

export async function forgotPasswordApi(payload: ForgotPasswordFormValues): Promise<{ ok: boolean; message: string }> {
  const response = await http.post('/auth/forgot-password', payload);
  const parsed = okMessageResponseSchema.parse(response.data);
  return parsed.data;
}

export async function logoutApi(): Promise<void> {
  try {
    await http.post('/auth/logout');
  } finally {
    setAccessToken(null);
  }
}

export async function fetchMeApi(): Promise<UserProfile> {
  const response = await http.get('/users/me');
  const parsed = meResponseSchema.parse(response.data);
  return parsed.data.user;
}
