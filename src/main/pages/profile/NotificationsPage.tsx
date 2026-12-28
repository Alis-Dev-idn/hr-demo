import { AlertTriangle, Bell, CheckCheck, CheckCircle2, Clock, Info } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Skeleton } from '../../components/atoms';
import { ActionMenu, AlertBanner, EmptyState, PageHeader, Pagination, Tabs } from '../../components/molecules';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { useAuth } from '../../features/auth/auth.context';
import {
  listNotificationsApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  type NotificationItemDto,
} from '../../features/notifications/notifications.api';
import { extractApiErrorMessage } from '../../lib/error';
import { notify } from '../../lib/toast';

export function NotificationsPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'unread' | 'all'>('unread');
  const [items, setItems] = useState<NotificationItemDto[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    document.title = t.notifications.pageTitle;
  }, [t.notifications.pageTitle]);

  const loadNotifications = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await listNotificationsApi({
        unreadOnly: tab === 'unread',
        page,
        limit: 5,
      });
      setItems(res.items);
      setUnreadCount(res.unreadCount);
      setTotal(res.pagination.total);
      setTotalPages(res.pagination.totalPages);
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [tab, page, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  const handleMarkAll = async () => {
    try {
      await markAllNotificationsReadApi();
      notify.success('Semua notifikasi ditandai sudah dibaca.');
      await loadNotifications();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleOpenItem = async (item: NotificationItemDto) => {
    if (!item.isRead) {
      try {
        await markNotificationReadApi(item.id);
      } catch {
        // abaikan
      }
    }
    if (item.link) {
      void navigate(item.link);
    } else {
      await loadNotifications();
    }
  };

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  const renderIcon = (severity: NotificationItemDto['severity']) => {
    if (severity === 'red') return <AlertTriangle className="h-5 w-5 text-red-600" />;
    if (severity === 'yellow') return <Clock className="h-5 w-5 text-amber-600" />;
    if (severity === 'green') return <CheckCircle2 className="h-5 w-5 text-emerald-600" />;
    return <Info className="h-5 w-5 text-primary" />;
  };

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-6">
        <PageHeader
          title={t.notifications.title}
          subtitle={t.notifications.subtitle}
          action={
            unreadCount > 0 ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'mark-all-read',
                    label: t.notifications.markAllRead,
                    icon: <CheckCheck className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => void handleMarkAll(),
                  },
                ]}
              />
            ) : undefined
          }
        />

        <Tabs
          activeId={tab}
          onChange={(id) => {
            setTab(id as 'unread' | 'all');
            setPage(1);
          }}
          items={[
            { id: 'unread', label: `${t.notifications.tabUnread} (${unreadCount})` },
            { id: 'all', label: t.notifications.tabAll },
          ]}
        />

        {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

        <Card padding="md">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-10 w-10 text-primary/60" />}
            title={t.notifications.emptyTitle}
            description={t.notifications.emptyDesc}
          />
        ) : (
          <div className="space-y-2.5">
            {items.map((item) => {
              const accent =
                item.severity === 'red'
                  ? 'border-l-4 border-l-red-500'
                  : item.severity === 'yellow'
                    ? 'border-l-4 border-l-amber-500'
                    : item.severity === 'green'
                      ? 'border-l-4 border-l-emerald-500'
                      : 'border-l-4 border-l-primary';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void handleOpenItem(item)}
                  className={`flex w-full items-start gap-3 rounded-xl border border-border/70 p-4 text-left transition-colors hover:bg-surface/60 ${accent} ${
                    !item.isRead ? 'bg-primary/[0.03]' : 'bg-card'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">{renderIcon(item.severity)}</div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-neutral">{item.title}</p>
                      {!item.isRead ? (
                        <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-neutral/75">{item.message}</p>
                    {item.createdAt ? (
                      <p className="mt-1.5 text-[11px] text-neutral/50">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {totalPages > 1 ? (
          <div className="mt-4">
            <Pagination
              page={page}
              totalPages={totalPages}
              total={total}
              limit={5}
              summaryText={`${total} ${t.nav.notifications.toLowerCase()}`}
              prevLabel={t.common.previous}
              nextLabel={t.common.next}
              onPageChange={setPage}
            />
          </div>
        ) : null}
      </Card>
      </div>
    </DashboardLayout>
  );
}
