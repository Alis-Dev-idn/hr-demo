import { getAccessToken } from './http';

type RealtimeListener = (payload: unknown) => void;

const listeners = new Map<string, Set<RealtimeListener>>();
let socket: WebSocket | null = null;
let isConnected = false;
let reconnectTimer: number | null = null;
let pingTimer: number | null = null;
let reconnectAttempt = 0;

function resolveWsUrl(): string {
  const apiBase = import.meta.env.VITE_API_BASE_URL as string | undefined;
  let baseWsUrl: string;
  if (apiBase && /^https?:\/\//i.test(apiBase)) {
    const u = new URL(apiBase);
    const proto = u.protocol === 'https:' ? 'wss:' : 'ws:';
    const basePath = u.pathname.replace(/\/+$/, '');
    baseWsUrl = `${proto}//${u.host}${basePath}/ws`;
  } else {
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    baseWsUrl = `${proto}//${window.location.host}/api/ws`;
  }
  const token = getAccessToken();
  return token ? `${baseWsUrl}?token=${encodeURIComponent(token)}` : baseWsUrl;
}

function clearTimers() {
  if (reconnectTimer !== null) {
    window.clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (pingTimer !== null) {
    window.clearInterval(pingTimer);
    pingTimer = null;
  }
}

function scheduleReconnect() {
  if (reconnectTimer !== null || listeners.size === 0) return;
  const delayMs = Math.min(15000, 1000 * Math.pow(2, Math.min(reconnectAttempt, 4)));
  reconnectAttempt += 1;
  reconnectTimer = window.setTimeout(() => {
    reconnectTimer = null;
    ensureWsConnected();
  }, delayMs);
}

export function ensureWsConnected(): void {
  // Mode Demo: tidak membuka koneksi WebSocket ke backend
  if (typeof window === 'undefined' || typeof WebSocket === 'undefined') return;
  if (socket !== null && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
    return;
  }
  return;

  try {
    const ws = new WebSocket(resolveWsUrl());
    socket = ws;

    ws.onopen = () => {
      isConnected = true;
      reconnectAttempt = 0;
      clearTimers();
      pingTimer = window.setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send('ping');
        }
      }, 30000);
    };

    ws.onmessage = (evt) => {
      if (evt.data === 'pong') return;
      try {
        const parsed = JSON.parse(String(evt.data)) as { event?: string; payload?: unknown };
        if (!parsed.event) return;
        const set = listeners.get(parsed.event);
        if (!set) return;
        for (const fn of set) {
          fn(parsed.payload);
        }
      } catch {
        // Abaikan pesan non-JSON
      }
    };

    ws.onclose = () => {
      isConnected = false;
      clearTimers();
      if (socket === ws) socket = null;
      scheduleReconnect();
    };

    ws.onerror = () => {
      isConnected = false;
    };
  } catch {
    isConnected = false;
    scheduleReconnect();
  }
}

export function isWsConnected(): boolean {
  return isConnected;
}

export async function waitForWsReady(timeoutMs = 1500): Promise<boolean> {
  if (isConnected) return true;
  ensureWsConnected();
  if (!socket) return false;
  if (socket.readyState === WebSocket.OPEN) {
    isConnected = true;
    return true;
  }
  if (socket.readyState !== WebSocket.CONNECTING) return false;

  return new Promise<boolean>((resolve) => {
    const currentSocket = socket;
    const timer = window.setTimeout(() => {
      cleanup();
      resolve(isConnected);
    }, timeoutMs);
    const onOpen = () => {
      cleanup();
      resolve(true);
    };
    const onCloseOrErr = () => {
      cleanup();
      resolve(false);
    };
    const cleanup = () => {
      window.clearTimeout(timer);
      currentSocket?.removeEventListener('open', onOpen);
      currentSocket?.removeEventListener('close', onCloseOrErr);
      currentSocket?.removeEventListener('error', onCloseOrErr);
    };
    currentSocket?.addEventListener('open', onOpen);
    currentSocket?.addEventListener('close', onCloseOrErr);
    currentSocket?.addEventListener('error', onCloseOrErr);
  });
}

export function subscribeRealtimeEvent(event: string, listener: RealtimeListener): () => void {
  let set = listeners.get(event);
  if (!set) {
    set = new Set();
    listeners.set(event, set);
  }
  set.add(listener);
  ensureWsConnected();

  return () => {
    set?.delete(listener);
    if (set && set.size === 0) {
      listeners.delete(event);
    }
    if (listeners.size === 0 && socket) {
      clearTimers();
      socket.close();
      socket = null;
      isConnected = false;
    }
  };
}
