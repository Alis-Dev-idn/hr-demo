import { AlertTriangle, BarChart3, Database, FileText, RotateCw, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useI18n } from '../../config/i18n/context';
import {
  getMonitoringSummaryApi,
  type MonitoringSummaryData,
} from '../../features/reports/reports.api';
import { extractApiErrorMessage } from '../../lib/error';
import { SPRING_SNAPPY, STAGGER_CONTAINER_VARIANTS, STAGGER_ITEM_VARIANTS } from '../../lib/motion';
import { Badge, Button, Card, RollingNumber, Skeleton } from '../atoms';
import { ActionMenu, AlertBanner, EmptyState, InfoTooltip, PageHeader } from '../molecules';

function QuotaCell({
  used,
  limit,
  isExceeded,
  unlimitedLabel,
  exceededLabel,
}: {
  used: number;
  limit: number | null;
  isExceeded: boolean;
  unlimitedLabel: string;
  exceededLabel: string;
}) {
  if (limit === null) {
    return (
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs font-semibold text-neutral tabular-nums">{used} / ∞</span>
        <Badge variant="tertiary">{unlimitedLabel}</Badge>
      </div>
    );
  }

  const ratio = limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : used > 0 ? 100 : 0;
  const isWarning = !isExceeded && ratio >= 80;
  const barColor = isExceeded ? 'bg-danger' : isWarning ? 'bg-secondary' : 'bg-primary';

  return (
    <div className="min-w-[140px] space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-neutral tabular-nums">
          {used} / {limit}
        </span>
        {isExceeded ? (
          <Badge variant="secondary">{exceededLabel}</Badge>
        ) : (
          <span className="text-neutral/60 tabular-nums">{ratio}%</span>
        )}
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${ratio}%` }}
        />
      </div>
    </div>
  );
}

export function MonitoringDashboardView() {
  const { t } = useI18n();
  const navigate = useNavigate();

  const [data, setData] = useState<MonitoringSummaryData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadMonitoring = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await getMonitoringSummaryApi();
      setData(res);
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadMonitoring();
  }, [loadMonitoring]);

  const quotaChartData = useMemo(
    () =>
      (data?.adminQuotas ?? []).map((admin) => ({
        name: admin.username,
        userUsed: admin.userQuota.used,
        userLimit: admin.userQuota.limit ?? 0,
        userUnlimited: admin.userQuota.limit === null,
        empUsed: admin.employeeQuota.used,
        empLimit: admin.employeeQuota.limit ?? 0,
        empUnlimited: admin.employeeQuota.limit === null,
      })),
    [data?.adminQuotas],
  );

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title={t.monitoringDashboard.title}
        subtitle={t.monitoringDashboard.subtitle}
        action={
          <ActionMenu
            alwaysMenu
            size="md"
            triggerVariant="ghost"
            items={[
              {
                key: 'retry',
                label: t.common.retry,
                icon: <RotateCw className="h-4 w-4" aria-hidden="true" />,
                disabled: isLoading,
                onClick: () => void loadMonitoring(),
              },
            ]}
          />
        }
      />

      {errorMsg ? (
        <AlertBanner
          variant="error"
          message={errorMsg}
          action={
            <Button variant="ghost" onClick={() => void loadMonitoring()} className="h-9 px-3 text-xs">
              {t.common.retry}
            </Button>
          }
        />
      ) : null}

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[1, 2].map((i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : data ? (
        <>
          <motion.div
            variants={STAGGER_CONTAINER_VARIANTS}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <motion.div variants={STAGGER_ITEM_VARIANTS} layout>
              <Card className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral/60">
                      {t.monitoringDashboard.totalAdmins}
                    </p>
                    <p className="mt-2 font-display text-3xl font-bold text-neutral tabular-nums">
                      <RollingNumber value={data.totalAdmins} />
                    </p>
                    <p className="mt-1 text-xs text-neutral/60">
                      {t.monitoringDashboard.activeInactiveRatio
                        .replace('{active}', String(data.activeAdmins))
                        .replace('{inactive}', String(data.inactiveAdmins))}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>
              </Card>
            </motion.div>

            <motion.div variants={STAGGER_ITEM_VARIANTS} layout>
              <Card className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral/60">
                      {t.monitoringDashboard.nearOrExceededLimit}
                    </p>
                    <p className="mt-2 font-display text-3xl font-bold text-neutral tabular-nums">
                      <RollingNumber value={data.nearLimitAdmins + data.exceededLimitAdmins} />
                    </p>
                    <p className="mt-1 text-xs text-neutral/60">
                      {t.monitoringDashboard.exceededCountLabel.replace(
                        '{count}',
                        String(data.exceededLimitAdmins),
                      )}
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary/15 text-secondary">
                    <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                  </div>
                </div>
              </Card>
            </motion.div>
          </motion.div>

          <Card className="animate-card-enter space-y-4 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <BarChart3 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="flex min-w-0 items-center gap-1.5">
                <h2 className="font-display text-base font-bold text-neutral">
                  Grafik Limit User &amp; Pegawai per Admin Tenant
                </h2>
                <InfoTooltip content="Perbandingan pemakaian dan batas kuota user serta pegawai pada setiap admin tenant (0 pada limit berarti tanpa batas)." />
              </div>
            </div>

            {quotaChartData.length === 0 ? (
              <EmptyState
                icon={<Users className="h-6 w-6" />}
                title={t.monitoringDashboard.emptyTitle}
                description={t.monitoringDashboard.emptyDesc}
              />
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={quotaChartData}
                    margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#d6e3dc" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#13231b', fontSize: 11 }}
                      axisLine={{ stroke: '#d6e3dc' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#13231b', fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '12px',
                        border: '1px solid #d6e3dc',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="userUsed" name="User Terpakai" fill="#155e3b" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="userLimit" name="Limit User" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="empUsed" name="Pegawai Terpakai" fill="#d97706" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="empLimit" name="Limit Pegawai" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          <Card className="animate-card-enter overflow-hidden p-0">
            <div className="border-b border-border px-5 py-4 sm:px-6">
              <h2 className="font-display text-base font-bold text-neutral">
                {t.monitoringDashboard.quotaTableTitle}
              </h2>
              <p className="mt-0.5 text-xs text-neutral/60">
                {t.monitoringDashboard.quotaTableSubtitle}
              </p>
            </div>

            {data.adminQuotas.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<Users className="h-6 w-6" />}
                  title={t.monitoringDashboard.emptyTitle}
                  description={t.monitoringDashboard.emptyDesc}
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-surface/60 text-xs font-semibold uppercase tracking-wider text-neutral/70">
                      <th className="px-5 py-3">{t.monitoringDashboard.colAdmin}</th>
                      <th className="px-4 py-3">{t.monitoringDashboard.colStatus}</th>
                      <th className="px-4 py-3">{t.monitoringDashboard.colUserLimit}</th>
                      <th className="px-4 py-3">{t.monitoringDashboard.colEmployeeLimit}</th>
                      <th className="px-5 py-3 text-right">{t.monitoringDashboard.colActions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.adminQuotas.map((admin, idx) => (
                      <motion.tr
                        key={admin.id}
                        layout
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ ...SPRING_SNAPPY, delay: Math.min(idx, 10) * 0.035 }}
                        className="transition-colors hover:bg-surface/40"
                      >
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-neutral">{admin.username}</div>
                          <div className="text-xs text-neutral/60">{admin.email ?? '—'}</div>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={admin.isActive ? 'tertiary' : 'secondary'}>
                            {admin.isActive
                              ? t.monitoringDashboard.statusActive
                              : t.monitoringDashboard.statusInactive}
                          </Badge>
                        </td>
                        <td className="px-4 py-3.5">
                          <QuotaCell
                            used={admin.userQuota.used}
                            limit={admin.userQuota.limit}
                            isExceeded={admin.userQuota.isExceeded}
                            unlimitedLabel={t.monitoringDashboard.unlimited}
                            exceededLabel={t.monitoringDashboard.exceeded}
                          />
                        </td>
                        <td className="px-4 py-3.5">
                          <QuotaCell
                            used={admin.employeeQuota.used}
                            limit={admin.employeeQuota.limit}
                            isExceeded={admin.employeeQuota.isExceeded}
                            unlimitedLabel={t.monitoringDashboard.unlimited}
                            exceededLabel={t.monitoringDashboard.exceeded}
                          />
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <ActionMenu
                            items={[
                              {
                                key: 'logs',
                                label: t.monitoringDashboard.actionLogs,
                                icon: <FileText className="h-4 w-4" aria-hidden="true" />,
                                onClick: () => navigate(`/audit-logs?actorId=${encodeURIComponent(admin.id)}`),
                              },
                              {
                                key: 'dump',
                                label: t.monitoringDashboard.actionDump,
                                icon: <Database className="h-4 w-4" aria-hidden="true" />,
                                onClick: () => navigate(`/data-dump?userId=${encodeURIComponent(admin.id)}`),
                              },
                            ]}
                          />
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      ) : null}
    </div>
  );
}
