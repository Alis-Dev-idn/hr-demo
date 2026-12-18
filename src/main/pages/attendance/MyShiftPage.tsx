import { CalendarClock, Clock, ShieldCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge, Card, Skeleton } from '../../components/atoms';
import { AlertBanner, EmptyState, PageHeader } from '../../components/molecules';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { getMyShiftAssignmentApi } from '../../features/attendance/attendance.api';
import type { MyShiftAssignmentData } from '../../features/attendance/attendance.schema';
import { useAuth } from '../../features/auth/auth.context';
import { extractApiErrorMessage } from '../../lib/error';

const DAY_LABELS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const DAY_LABELS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function MyShiftPage({ embedded = false }: { embedded?: boolean }) {
  const { t, locale } = useI18n();
  const { user, logout } = useAuth();
  const dayLabels = locale === 'id' ? DAY_LABELS_ID : DAY_LABELS_EN;
  const todayDayIndex = new Date().getDay();

  const [data, setData] = useState<MyShiftAssignmentData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!embedded) {
      document.title = `Jadwal Shift Saya | ${t.common.appName}`;
    }
  }, [embedded, t.common.appName]);

  const loadMyShift = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await getMyShiftAssignmentApi();
      setData(res);
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadMyShift();
  }, [loadMyShift]);

  const shift = data?.shift ?? null;
  const assignment = data?.assignment ?? null;

  const content = (
      <div className="w-full space-y-4 sm:space-y-6">
        {!embedded ? (
          <PageHeader
            title="Jadwal Shift Saya"
            subtitle="Informasi jadwal kerja pribadi Anda. Jadwal pegawai lain tidak ditampilkan demi privasi."
            action={
              <Badge variant="neutral">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hanya Jadwal Pribadi</span>
              </Badge>
            }
          />
        ) : (
          <div className="flex justify-end">
            <Badge variant="neutral">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Hanya Jadwal Pribadi</span>
            </Badge>
          </div>
        )}

        {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

        {isLoading ? (
          <Card className="p-6">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="mt-3 h-5 w-72" />
            <Skeleton className="mt-5 h-12 w-full rounded-xl" />
          </Card>
        ) : !shift ? (
          <Card className="p-6">
            <EmptyState
              icon={<CalendarClock className="h-5 w-5" />}
              title="Belum ada jadwal shift yang ditugaskan"
              description="Belum ada jadwal shift yang ditugaskan kepada Anda. Hubungi admin atau HR untuk penugasan shift."
            />
          </Card>
        ) : (
          <Card className="animate-card-enter border-primary/20 bg-gradient-to-br from-primary/5 via-card to-card p-5 sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="primary">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{shift.code}</span>
                  </Badge>
                  {assignment ? (
                    <Badge variant="tertiary">Penugasan Khusus</Badge>
                  ) : (
                    <Badge variant="neutral">Shift Default Perusahaan</Badge>
                  )}
                  <Badge variant={shift.isActive ? 'primary' : 'neutral'}>
                    {shift.isActive ? 'Aktif' : 'Nonaktif'}
                  </Badge>
                </div>

                <h2 className="font-display text-2xl font-bold text-neutral">{shift.name}</h2>

                <div className="flex flex-wrap items-center gap-4 text-sm text-neutral/80">
                  <span>
                    Jam Kerja:{' '}
                    <strong className="font-semibold text-neutral tabular-nums">
                      {shift.startTime} – {shift.endTime}
                    </strong>
                  </span>
                  <span>
                    Toleransi Terlambat:{' '}
                    <strong className="font-semibold text-neutral tabular-nums">
                      {shift.lateToleranceMinutes} menit
                    </strong>
                  </span>
                  {assignment?.effectiveDate ? (
                    <span>
                      Berlaku Sejak:{' '}
                      <strong className="font-semibold text-neutral tabular-nums">
                        {assignment.effectiveDate}
                      </strong>
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral/55">
                  Hari Kerja Mingguan
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {dayLabels.map((label, idx) => {
                    const isWorkDay = shift.workDays.includes(idx);
                    const isToday = idx === todayDayIndex;
                    return (
                      <span
                        key={label}
                        className={`inline-flex h-9 min-w-[2.75rem] items-center justify-center rounded-xl px-2.5 text-xs font-semibold transition-colors ${
                          isWorkDay
                            ? 'bg-primary text-white'
                            : 'border border-border bg-white text-neutral/45'
                        } ${isToday ? 'ring-2 ring-secondary ring-offset-2' : ''}`}
                      >
                        {label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
  );

  if (embedded) return content;

  return (
    <DashboardLayout user={user} onLogout={logout}>
      {content}
    </DashboardLayout>
  );
}
