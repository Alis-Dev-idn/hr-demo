import { AlertTriangle, Bell, CheckCheck, CheckCircle2, Clock, Info } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useI18n } from '../../config/i18n/context';
import {
  listNotificationsApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  type NotificationItemDto,
} from '../../features/notifications/notifications.api';
import { Spinner } from '../atoms/Spinner';
import { subscribeRealtimeEvent } from '../../lib/ws';

export function NotificationBell() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState<NotificationItemDto[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const loadNotifications = useCallback(async (showSpinner = false) => {
    if (showSpinner) setIsLoading(true);
    try {
      const res = await listNotificationsApi({ page: 1, limit: 5 });
      setItems(res.items);
      setUnreadCount(res.unreadCount);
    } catch {
      // Abaikan error polling latar belakang
    } finally {
      if (showSpinner) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNotifications(false);
  }, [pathname, loadNotifications]);

  useEffect(() => {
    return subscribeRealtimeEvent('notification:new', () => {
      void loadNotifications(false);
    });
  }, [loadNotifications]);

  useEffect(() => {
    if (!isOpen) return;
    void loadNotifications(true);
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, loadNotifications]);

  const handleItemClick = async (item: NotificationItemDto) => {
    if (!item.isRead) {
      setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, isRead: true } : x)));
      setUnreadCount((c) => Math.max(0, c - 1));
      try {
        await markNotificationReadApi(item.id);
      } catch {
        // abaikan
      }
    }
    setIsOpen(false);
    if (item.link) void navigate(item.link);
  };

  const handleMarkAllRead = async () => {
    setItems((prev) => prev.map((x) => ({ ...x, isRead: true })));
    setUnreadCount(0);
    try {
      await markAllNotificationsReadApi();
    } catch {
      void loadNotifications(false);
    }
  };

  const renderSeverityIcon = (severity: NotificationItemDto['severity']) => {
    if (severity === 'red') return <AlertTriangle className="h-4 w-4 text-red-600" />;
    if (severity === 'yellow') return <Clock className="h-4 w-4 text-amber-600" />;
    if (severity === 'green') return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
    return <Info className="h-4 w-4 text-primary" />;
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={`${t.nav.notifications}${unreadCount > 0 ? ` (${unreadCount})` : ''}`}
        aria-expanded={isOpen}
        className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 active:scale-95 motion-reduce:transition-none sm:h-11 sm:w-11"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-[20px] items-center justify-center rounded-full bg-danger px-1.5 py-0.5 text-[11px] font-bold leading-none text-white tabular-nums shadow">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        ) : null}
      </button>

      {isOpen ? (
        <div
          role="dialog"
          aria-label={t.notifications.title}
          className="animate-card-enter fixed inset-x-3 top-[4.5rem] z-50 mx-auto max-w-[440px] overflow-hidden rounded-2xl border border-border bg-card text-neutral shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-13 sm:w-[420px] md:w-[440px]"
        >
          <div className="flex items-center justify-between border-b border-border/70 px-5 py-3.5">
            <p className="font-display text-sm font-bold text-neutral sm:text-base">
              {t.notifications.title}
            </p>
            {unreadCount > 0 ? (
              <button
                type="button"
                onClick={() => void handleMarkAllRead()}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                <CheckCheck className="h-4 w-4" />
                <span>{t.notifications.markAllRead}</span>
              </button>
            ) : null}
          </div>

          <div className="max-h-[380px] overflow-y-auto divide-y divide-border/50">
            {isLoading && items.length === 0 ? (
              <div className="flex items-center justify-center py-8">
                <Spinner />
              </div>
            ) : items.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-neutral/65">
                {t.notifications.emptyDesc}
              </div>
            ) : (
              items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void handleItemClick(item)}
                  className={`flex w-full items-start gap-3.5 px-5 py-3.5 text-left transition-colors hover:bg-surface/60 ${
                    !item.isRead ? 'bg-primary/[0.04]' : ''
                  }`}
                >
                  <div className="mt-0.5 shrink-0">{renderSeverityIcon(item.severity)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-neutral">{item.title}</p>
                      {!item.isRead ? (
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                      ) : null}
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral/75">
                      {item.message}
                    </p>
                    {item.createdAt ? (
                      <p className="mt-1.5 text-[11px] text-neutral/50">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    ) : null}
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="border-t border-border/70 bg-surface/40 px-5 py-3 text-center">
            <Link
              to="/notifications"
              onClick={() => setIsOpen(false)}
              className="text-xs font-semibold text-primary hover:underline sm:text-sm"
            >
              {t.notifications.viewAll} &rarr;
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
