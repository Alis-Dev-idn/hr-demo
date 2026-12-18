import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { env } from '../config/env';
import { initDemoMode } from '../demo';
import { demoAdapter } from '../demo/demoAdapter';

initDemoMode();

let inMemoryAccessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

export function setAccessToken(token: string | null): void {
  inMemoryAccessToken = token;
}

export function getAccessToken(): string | null {
  return inMemoryAccessToken;
}

export function setOnUnauthorized(handler: (() => void) | null): void {
  onUnauthorizedCallback = handler;
}

export const http = axios.create({
  baseURL: env.VITE_API_BASE_URL,
  withCredentials: true,
  adapter: demoAdapter,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

http.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (inMemoryAccessToken && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${inMemoryAccessToken}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

const AUTH_BYPASS_PATHS = ['/auth/login', '/auth/refresh', '/auth/forgot-password', '/auth/logout'];

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

async function performRefresh(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = http
      .post<{ success: boolean; data?: { token?: string } }>('/auth/refresh')
      .then((res) => {
        const token = res.data?.data?.token ?? null;
        setAccessToken(token);
        return token;
      })
      .catch(() => {
        setAccessToken(null);
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetriableConfig | undefined;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url ?? '';

    const shouldSkipRefresh = AUTH_BYPASS_PATHS.some((path) => requestUrl.includes(path));

    if (status === 401 && originalRequest && !originalRequest._retry && !shouldSkipRefresh) {
      originalRequest._retry = true;
      const newToken = await performRefresh();

      if (newToken) {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        if (originalRequest.data instanceof FormData) {
          delete originalRequest.headers['Content-Type'];
        }
        return http(originalRequest);
      }

      onUnauthorizedCallback?.();
    }

    return Promise.reject(error);
  },
);
