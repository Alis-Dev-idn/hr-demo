import { AxiosError, AxiosHeaders, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { ensureDemoFilesHydrated } from './demoFileStore';
import { getDemoDb, saveDemoDb, type DemoDatabase } from './demoStore';

export interface DemoRequestContext {
  method: string;
  path: string;
  params: Record<string, string>;
  query: Record<string, string>;
  body: any;
  db: DemoDatabase;
  save: () => void;
}

export interface DemoTemplateResponse {
  __templateFile: string;
  fallbackName?: string;
  fallbackContent: string;
  fallbackMime: string;
}

export type DemoRouteHandler = (ctx: DemoRequestContext) => unknown | Promise<unknown>;

interface RegisteredRoute {
  method: string;
  pattern: string;
  regex: RegExp;
  paramNames: string[];
  handler: DemoRouteHandler;
}

const routes: RegisteredRoute[] = [];

export function demoHttpError(status: number, code: string, message: string): never {
  throw { __demoError: true, status, code, message };
}

export function registerDemoRoute(
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  pattern: string,
  handler: DemoRouteHandler,
): void {
  const normalized = pattern.startsWith('/') ? pattern : `/${pattern}`;
  const paramNames: string[] = [];
  const regexStr = normalized
    .split('/')
    .map((seg) => {
      if (seg.startsWith(':')) {
        paramNames.push(seg.slice(1));
        return '([^/]+)';
      }
      return seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    })
    .join('/');
  routes.push({
    method,
    pattern: normalized,
    regex: new RegExp(`^${regexStr}$`),
    paramNames,
    handler,
  });
}

function parseBody(data: unknown): any {
  if (data === undefined || data === null) return {};
  if (typeof FormData !== 'undefined' && data instanceof FormData) {
    const out: Record<string, any> = {};
    data.forEach((val, key) => {
      out[key] = val;
    });
    return out;
  }
  if (typeof data === 'string') {
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  }
  return data;
}

function parseUrlAndQuery(config: InternalAxiosRequestConfig): {
  path: string;
  query: Record<string, string>;
} {
  const rawUrl = config.url ?? '/';
  const [pathnameRaw = '/', qsRaw] = rawUrl.split('?');
  let path = pathnameRaw.replace(/^https?:\/\/[^/]+/i, '');
  if (path.startsWith('/api/')) {
    path = path.slice(4);
  } else if (path === '/api') {
    path = '/';
  }
  if (!path.startsWith('/')) {
    path = `/${path}`;
  }

  const query: Record<string, string> = {};
  if (qsRaw) {
    const sp = new URLSearchParams(qsRaw);
    sp.forEach((v, k) => {
      query[k] = v;
    });
  }
  if (config.params && typeof config.params === 'object') {
    for (const [k, v] of Object.entries(config.params as Record<string, unknown>)) {
      if (v !== undefined && v !== null && v !== '') {
        query[k] = String(v);
      }
    }
  }
  return { path, query };
}

async function resolveTemplateBlob(spec: DemoTemplateResponse): Promise<Blob> {
  try {
    const res = await window.fetch(
      `${import.meta.env.BASE_URL}demo-templates/${spec.fallbackName ?? spec.__templateFile}`,
    );
    const contentType = res.headers.get('content-type') ?? '';
    if (res.ok && !contentType.includes('text/html')) {
      return await res.blob();
    }
  } catch {
    // Fallback to generated sample blob
  }
  return new Blob([spec.fallbackContent], { type: spec.fallbackMime });
}

function buildAxiosError(
  config: InternalAxiosRequestConfig,
  status: number,
  code: string,
  message: string,
): AxiosError {
  const response: AxiosResponse = {
    data: {
      success: false,
      error: { code, message },
      message,
    },
    status,
    statusText: String(status),
    headers: new AxiosHeaders(),
    config,
  };
  return new AxiosError(message, code, config, undefined, response);
}

export const demoAdapter: AxiosAdapter = async (config) => {
  await ensureDemoFilesHydrated();
  // Simulasi latensi jaringan ringan agar UI loading state terlihat alami
  await new Promise((r) => window.setTimeout(r, 80));

  const method = (config.method ?? 'GET').toUpperCase();
  const { path, query } = parseUrlAndQuery(config);
  const body = parseBody(config.data);
  const db = getDemoDb();

  let matched: RegisteredRoute | undefined;
  let params: Record<string, string> = {};

  for (const route of routes) {
    if (route.method !== method) continue;
    const m = route.regex.exec(path);
    if (m) {
      matched = route;
      params = {};
      route.paramNames.forEach((name, idx) => {
        params[name] = decodeURIComponent(m[idx + 1] ?? '');
      });
      break;
    }
  }

  if (!matched) {
    throw buildAxiosError(
      config,
      404,
      'NOT_FOUND',
      `[Demo] Endpoint belum tersedia: ${method} ${path}`,
    );
  }

  try {
    const result = await matched.handler({
      method,
      path,
      params,
      query,
      body,
      db,
      save: () => saveDemoDb(db),
    });

    if (
      result &&
      typeof result === 'object' &&
      '__templateFile' in (result as Record<string, unknown>)
    ) {
      const blob = await resolveTemplateBlob(result as DemoTemplateResponse);
      return {
        data: blob,
        status: 200,
        statusText: 'OK',
        headers: new AxiosHeaders({ 'content-type': blob.type }),
        config,
      };
    }

    const payload =
      result && typeof result === 'object' && 'success' in (result as Record<string, unknown>)
        ? result
        : { success: true, data: result };

    return {
      data: payload,
      status: 200,
      statusText: 'OK',
      headers: new AxiosHeaders({ 'content-type': 'application/json' }),
      config,
    };
  } catch (err: any) {
    if (err && err.__demoError) {
      throw buildAxiosError(config, err.status ?? 400, err.code ?? 'DEMO_ERROR', err.message ?? 'Error');
    }
    throw buildAxiosError(
      config,
      500,
      'INTERNAL_ERROR',
      err instanceof Error ? err.message : 'Terjadi kesalahan pada mode demo',
    );
  }
};
