import { AlertTriangle, Bell, CheckCheck, CheckCircle2, Clock, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useI18n } from '../../config/i18n/context';
import {
  listNotificationsApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  type NotificationItemDto,
} from '../../features/notifications/notifications.api';
import { SPRING_POPOVER } from '../../lib/motion';
import { Spinner } from '../atoms/Spinner';
import { BottomSheet } from '../molecules';
import { subscribeRealtimeEvent } from '../../lib/ws';

export function NotificationBell() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState<NotificationItemDto[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isMobileView, setIsMobileView] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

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
    setIsMobileView(typeof window !== 'undefined' && window.innerWidth < 640);
    void loadNotifications(true);
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (containerRef.current?.contains(target) || sheetRef.current?.contains(target)) {
        return;
      }
      setIsOpen(false);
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

  const panelBody = (maxHeightClass: string) => (
    <>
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

      <div className={`${maxHeightClass} overflow-y-auto divide-y divide-border/50`}>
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
    </>
  );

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

      <BottomSheet
        isOpen={isOpen && isMobileView}
        onClose={() => setIsOpen(false)}
        ariaLabel={t.notifications.title}
        zIndexClass="z-[70]"
        maxHeightClass="max-h-[80vh]"
        sheetRef={sheetRef}
      >
        {panelBody('max-h-[65vh]')}
      </BottomSheet>

      <AnimatePresence>
        {isOpen && !isMobileView ? (
          <motion.div
            key="notif-desktop-popover"
            role="dialog"
            aria-label={t.notifications.title}
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -6 }}
            transition={SPRING_POPOVER}
            className="absolute right-0 top-full mt-3 z-50 w-[420px] origin-top-right overflow-hidden rounded-2xl border border-border bg-card text-neutral shadow-xl md:w-[440px]"
          >
            {panelBody('max-h-[380px]')}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
