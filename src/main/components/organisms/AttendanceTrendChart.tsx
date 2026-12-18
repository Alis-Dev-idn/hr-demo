import { BarChart3 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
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
  getAttendanceTrendsApi,
  type AttendanceTrendsData,
  type TrendPeriod,
} from '../../features/reports/reports.api';
import { extractApiErrorMessage } from '../../lib/error';
import { Card, Skeleton } from '../atoms';
import { AlertBanner, Tabs } from '../molecules';

export function AttendanceTrendChart({ subtitle }: { subtitle?: string } = {}) {
  const { t } = useI18n();
  const [period, setPeriod] = useState<TrendPeriod>('daily');
  const [data, setData] = useState<AttendanceTrendsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadTrends = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await getAttendanceTrendsApi(period);
      setData(res);
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [period, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadTrends();
  }, [loadTrends]);

  return (
    <Card className="animate-card-enter space-y-4 p-5 sm:p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BarChart3 className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-neutral">
              {t.hrMod.trendTitle}
            </h2>
            <p className="text-xs text-neutral/65">{subtitle ?? t.hrMod.trendSubtitle}</p>
          </div>
        </div>

        <Tabs
          variant="segmented"
          activeId={period}
          onChange={(id) => setPeriod(id as TrendPeriod)}
          className="w-full sm:w-full lg:inline-grid lg:w-auto"
          items={[
            { id: 'daily', label: t.hrMod.periodDaily },
            { id: 'weekly', label: t.hrMod.periodWeekly },
            { id: 'monthly', label: t.hrMod.periodMonthly },
            { id: 'yearly', label: t.hrMod.periodYearly },
          ]}
        />
      </div>

      {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

      {isLoading ? (
        <Skeleton className="h-72 w-full" />
      ) : (
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data?.items ?? []}
              margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#d6e3dc" vertical={false} />
              <XAxis
                dataKey="label"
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
                  backgroundColor: '#ffffff',
                  borderColor: '#d6e3dc',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
              <Bar
                dataKey="present"
                name={t.attendance.statusPresent}
                fill="#155e3b"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="late"
                name={t.attendance.statusLate}
                fill="#d97706"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="leaveOrExcused"
                name={`${t.attendance.statusLeave} / ${t.attendance.statusExcused}`}
                fill="#10b981"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="absent"
                name={t.attendance.statusAbsent}
                fill="#dc2626"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
