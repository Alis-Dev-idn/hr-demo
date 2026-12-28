import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, RollingNumber, Skeleton } from '../../components/atoms';
import { SPRING_SNAPPY, STAGGER_CONTAINER_VARIANTS, STAGGER_ITEM_VARIANTS } from '../../lib/motion';
import { AlertBanner, QuotaMeter } from '../../components/molecules';
import { AttendanceTrendChart, MonitoringDashboardView, PromotionReminderCard, WelcomeCard } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import {
  getDashboardPromotionRemindersApi,
  type DashboardPromotionRemindersDto,
} from '../../features/promotions/promotions.api';
import {
  getDashboardSummaryApi,
  type DashboardSummaryData,
} from '../../features/reports/reports.api';
import { extractApiErrorMessage } from '../../lib/error';
import { hasPermission, isActualSuperAdmin, isStandaloneMode, isSuperAdmin } from '../../lib/rbac';

function formatShortTime(epoch?: number | null): string {
  if (!epoch) return '—';
  const d = new Date(epoch);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function DashboardPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const saasSuperAdmin = isActualSuperAdmin(user) && !isStandaloneMode(user);

  const [summary, setSummary] = useState<DashboardSummaryData | null>(null);
  const [promoReminders, setPromoReminders] = useState<DashboardPromotionRemindersDto | null>(null);
  const [isLoading, setIsLoading] = useState(!saasSuperAdmin);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    document.title = saasSuperAdmin ? t.monitoringDashboard.pageTitle : t.dashboard.pageTitle;
  }, [saasSuperAdmin, t.monitoringDashboard.pageTitle, t.dashboard.pageTitle]);

  const loadSummary = useCallback(async () => {
    if (saasSuperAdmin) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [data, reminders] = await Promise.all([
        getDashboardSummaryApi(),
        getDashboardPromotionRemindersApi().catch(() => null),
      ]);
      setSummary(data);
      setPromoReminders(reminders);
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [saasSuperAdmin, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    if (!saasSuperAdmin) {
      void loadSummary();
    }
  }, [saasSuperAdmin, loadSummary]);

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  if (saasSuperAdmin) {
    return (
      <DashboardLayout user={user} onLogout={handleLogout}>
        <MonitoringDashboardView />
      </DashboardLayout>
    );
  }

  const showQuotaMeter =
    !isStandaloneMode(user) &&
    !isSuperAdmin(user) &&
    Boolean(user?.quotaInfo || user?.employeeQuotaInfo);

  const canSeeCompanyDashboard = hasPermission(
    user,
    PermissionSubMenuCode.MENU_DASHBOARD_PERUSAHAAN,
    PermissionActionCode.READ
  );
  const isCompanyDashboard = summary
    ? summary.scope
      ? summary.scope === 'company'
      : canSeeCompanyDashboard
    : canSeeCompanyDashboard;
  const canSeeLogs = hasPermission(
    user,
    PermissionSubMenuCode.MENU_LOG_ABSENSI,
    PermissionActionCode.READ
  );

  const quickLinks = [
    {
      label: t.nav.attendanceLogs,
      path: '/attendance/logs',
      code: PermissionSubMenuCode.MENU_LOG_ABSENSI,
      icon: Clock,
    },
    {
      label: t.nav.employeesList,
      path: '/employees/list',
      code: PermissionSubMenuCode.MENU_LIST_PEGAWAI,
      icon: Briefcase,
    },
    {
      label: t.nav.userList,
      path: '/users',
      code: PermissionSubMenuCode.MENU_LIST_USERS,
      icon: Users,
    },
    {
      label: t.nav.reportsAttendance,
      path: '/reports/attendance',
      code: PermissionSubMenuCode.MENU_LAPORAN_ABSENSI,
      icon: BarChart3,
    },
    {
      label: t.nav.settingsMasterData,
      path: '/settings/master-data',
      code: PermissionSubMenuCode.MENU_MASTER_DATA,
      icon: Building2,
    },
  ].filter((link) => hasPermission(user, link.code, PermissionActionCode.READ));

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-6">
        <WelcomeCard user={user} />

        {showQuotaMeter ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {user?.quotaInfo ? (
              <QuotaMeter
                quotaInfo={user.quotaInfo}
                variant="banner"
                hideHint
                hideUnlimitedLabel
                className="animate-card-enter"
              />
            ) : null}
            {user?.employeeQuotaInfo ? (
              <QuotaMeter
                quotaInfo={user.employeeQuotaInfo}
                variant="banner"
                title={t.users.empQuotaTitle}
                hideHint
                hideUnlimitedLabel
                fullMessage={t.users.empQuotaFull}
                exceededMessage={t.users.empQuotaExceeded}
                className="animate-card-enter"
              />
            ) : null}
          </div>
        ) : null}

        {errorMsg ? (
          <AlertBanner
            variant="error"
            message={errorMsg}
            action={
              <Button variant="ghost" onClick={() => void loadSummary()} className="h-9 px-3 text-xs">
                {t.common.retry}
              </Button>
            }
          />
        ) : null}

        {isLoading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-28 w-full" />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Skeleton className="h-56 w-full" />
              <Skeleton className="h-56 w-full" />
            </div>
          </div>
        ) : summary && !isCompanyDashboard ? (
          <>
            {/* Personal Dashboard Summary Cards */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Card className="animate-card-enter flex flex-col justify-between gap-3 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-neutral/60">
                    {t.dashboard.myAttendanceToday}
                  </p>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-bold text-neutral tabular-nums">
                    {!summary.attendanceToday.myClockInAt
                      ? t.attendance.notClockedIn
                      : summary.attendanceToday.myClockOutAt
                        ? `${t.attendance.clockedInAt.replace('{time}', formatShortTime(summary.attendanceToday.myClockInAt))} · ${t.attendance.clockedOutAt.replace('{time}', formatShortTime(summary.attendanceToday.myClockOutAt))}`
                        : t.attendance.clockedInAt.replace('{time}', formatShortTime(summary.attendanceToday.myClockInAt))}
                  </p>
                  <p className="mt-1 text-xs text-neutral/60 tabular-nums">
                    {summary.attendanceToday.date}
                  </p>
                </div>
                {canSeeLogs ? (
                  <Button
                    variant="secondary"
                    onClick={() => navigate('/attendance/logs')}
                    className="h-8 w-fit px-3 text-xs"
                  >
                    <span>{t.nav.attendanceLogs}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                ) : null}
              </Card>

              <Card className="animate-card-enter flex flex-col justify-between gap-3 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-neutral/60">
                    Pengajuan Pribadi Tertunda
                  </p>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary/15 text-secondary">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
                <div>
                  <p className="font-display text-3xl font-bold text-secondary tabular-nums">
                    <RollingNumber value={summary.approvals.pendingLeaves + summary.approvals.pendingOvertimes} />
                  </p>
                  <p className="mt-1 text-xs text-neutral/65 tabular-nums">
                    {t.dashboard.kpiApprovalsSub
                      .replace('{leaves}', String(summary.approvals.pendingLeaves))
                      .replace('{overtimes}', String(summary.approvals.pendingOvertimes))}
                  </p>
                </div>
              </Card>

              <Card className="animate-card-enter flex flex-col justify-between gap-3 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-neutral/60">
                    {t.dashboard.upcomingHolidayLabel}
                  </p>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-tertiary/15 text-primary">
                    <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-semibold text-neutral">
                    {summary.master.upcomingHoliday
                      ? `${summary.master.upcomingHoliday.date} — ${summary.master.upcomingHoliday.name}`
                      : t.dashboard.noUpcomingHoliday}
                  </p>
                </div>
              </Card>
            </div>

            {promoReminders && promoReminders.myReminders.length > 0 ? (
              <PromotionReminderCard
                title="Pengingat Kenaikan Jabatan Saya"
                items={promoReminders.myReminders}
                actionLink="/profile"
                actionLabel="Lihat di Profil"
                showEmployeeName={false}
              />
            ) : null}

            <AttendanceTrendChart subtitle="Grafik tren kehadiran Anda" />

            {quickLinks.length > 0 ? (
              <Card className="animate-card-enter space-y-3 p-5 sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral/60">
                  {t.dashboard.quickLinksLabel}
                </p>
                <motion.div
                  variants={STAGGER_CONTAINER_VARIANTS}
                  initial="hidden"
                  animate="visible"
                  className="flex flex-wrap gap-2"
                >
                  {quickLinks.map((item) => {
                    const Icon = item.icon;
                    return (
                      <motion.div key={item.path} variants={STAGGER_ITEM_VARIANTS} layout>
                        <Button
                          variant="ghost"
                          onClick={() => navigate(item.path)}
                          className="h-9 border border-border bg-white px-3 text-xs hover:border-primary/40 hover:bg-primary/5"
                        >
                          <Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                          <span>{item.label}</span>
                        </Button>
                      </motion.div>
                    );
                  })}
                </motion.div>
              </Card>
            ) : null}
          </>
        ) : summary ? (
          <>
            {/* 4 KPI Cards */}
            <motion.div
              variants={STAGGER_CONTAINER_VARIANTS}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            >
              {[
                {
                  to: '/users',
                  label: t.dashboard.kpiUsers,
                  icon: <Users className="h-4 w-4" aria-hidden="true" />,
                  iconWrap: 'bg-primary/10 text-primary',
                  value: summary.users.active,
                  valueClass: 'text-neutral',
                  sub: t.dashboard.kpiUsersSub.replace('{inactive}', String(summary.users.inactive)),
                },
                {
                  to: '/employees/list',
                  label: t.dashboard.kpiEmployees,
                  icon: <Briefcase className="h-4 w-4" aria-hidden="true" />,
                  iconWrap: 'bg-tertiary/15 text-primary',
                  value: summary.employees.active,
                  valueClass: 'text-neutral',
                  sub: t.dashboard.kpiEmployeesSub
                    .replace('{perm}', String(summary.employees.permanent))
                    .replace('{contract}', String(summary.employees.contract))
                    .replace('{intern}', String(summary.employees.intern)),
                },
                {
                  to: '/attendance/logs',
                  label: t.dashboard.kpiAttendanceToday,
                  icon: <Clock className="h-4 w-4" aria-hidden="true" />,
                  iconWrap: 'bg-primary/10 text-primary',
                  value: summary.attendanceToday.present + summary.attendanceToday.late,
                  valueClass: 'text-primary',
                  sub: t.dashboard.kpiAttendanceSub
                    .replace('{late}', String(summary.attendanceToday.late))
                    .replace('{leave}', String(summary.attendanceToday.leaveOrExcused)),
                },
                {
                  to: '/attendance/leaves',
                  label: t.dashboard.kpiApprovals,
                  icon: <CheckCircle2 className="h-4 w-4" aria-hidden="true" />,
                  iconWrap: 'bg-secondary/15 text-secondary',
                  value: summary.approvals.pendingLeaves + summary.approvals.pendingOvertimes,
                  valueClass: 'text-secondary',
                  sub: t.dashboard.kpiApprovalsSub
                    .replace('{leaves}', String(summary.approvals.pendingLeaves))
                    .replace('{overtimes}', String(summary.approvals.pendingOvertimes)),
                },
              ].map((kpi) => (
                <motion.button
                  key={kpi.to}
                  variants={STAGGER_ITEM_VARIANTS}
                  layout
                  transition={SPRING_SNAPPY}
                  type="button"
                  onClick={() => navigate(kpi.to)}
                  className="w-full rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                >
                  <Card className="h-full p-5 transition-shadow hover:shadow-md">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wide text-neutral/60">
                        {kpi.label}
                      </p>
                      <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${kpi.iconWrap}`}>
                        {kpi.icon}
                      </div>
                    </div>
                    <p className={`mt-2 font-display text-3xl font-bold tabular-nums ${kpi.valueClass}`}>
                      <RollingNumber value={kpi.value} />
                    </p>
                    <p className="mt-1 text-xs text-neutral/65 tabular-nums">{kpi.sub}</p>
                  </Card>
                </motion.button>
              ))}
            </motion.div>

            {promoReminders && (promoReminders.orgReminders.length > 0 || promoReminders.myReminders.length > 0) ? (
              <div
                className={`grid grid-cols-1 gap-4 ${
                  promoReminders.orgReminders.length > 0 && promoReminders.myReminders.length > 0
                    ? 'lg:grid-cols-2'
                    : ''
                }`}
              >
                {promoReminders.orgReminders.length > 0 ? (
                  <PromotionReminderCard
                    title="Pengingat Kenaikan Jabatan (Tim & Perusahaan)"
                    items={promoReminders.orgReminders}
                    actionLink="/employees/promotions"
                    actionLabel="Kelola Kenaikan Jabatan"
                  />
                ) : null}
                {promoReminders.myReminders.length > 0 ? (
                  <PromotionReminderCard
                    title="Pengingat Kenaikan Jabatan Saya"
                    items={promoReminders.myReminders}
                    actionLink="/profile"
                    actionLabel="Lihat di Profil"
                    showEmployeeName={false}
                  />
                ) : null}
              </div>
            ) : null}

            {/* Attendance Trend Chart */}
            <AttendanceTrendChart />

            {/* 2 Detail Panels */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Attendance Today Panel */}
              <Card className="animate-card-enter space-y-4 p-6">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <h2 className="font-display text-base font-bold text-neutral">
                    {t.dashboard.panelAttendanceTitle}
                  </h2>
                  <Badge variant="neutral" className="tabular-nums">
                    {summary.attendanceToday.date}
                  </Badge>
                </div>

                <div className="rounded-xl border border-border bg-surface/50 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-neutral/60">
                    {t.dashboard.myAttendanceToday}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-neutral tabular-nums">
                      {!summary.attendanceToday.myClockInAt
                        ? t.attendance.notClockedIn
                        : summary.attendanceToday.myClockOutAt
                          ? `${t.attendance.clockedInAt.replace('{time}', formatShortTime(summary.attendanceToday.myClockInAt))} · ${t.attendance.clockedOutAt.replace('{time}', formatShortTime(summary.attendanceToday.myClockOutAt))}`
                          : t.attendance.clockedInAt.replace('{time}', formatShortTime(summary.attendanceToday.myClockInAt))}
                    </p>
                    <Button
                      variant="secondary"
                      onClick={() => navigate('/attendance/logs')}
                      className="h-8 px-3 text-xs"
                    >
                      <span>{t.nav.attendanceLogs}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-border px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <CalendarDays className="h-4 w-4 text-secondary" aria-hidden="true" />
                    <div>
                      <p className="text-xs font-medium text-neutral/60">
                        {t.dashboard.upcomingHolidayLabel}
                      </p>
                      <p className="text-sm font-semibold text-neutral">
                        {summary.master.upcomingHoliday
                          ? `${summary.master.upcomingHoliday.date} — ${summary.master.upcomingHoliday.name}`
                          : t.dashboard.noUpcomingHoliday}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Organization & Quick Links Panel */}
              <Card className="animate-card-enter space-y-4 p-6">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <h2 className="font-display text-base font-bold text-neutral">
                    {t.dashboard.panelOrgTitle}
                  </h2>
                  <Badge variant="tertiary" className="tabular-nums">
                    <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                    {summary.master.shifts} {t.nav.attendanceShifts}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="min-w-0 rounded-xl border border-border bg-surface/40 p-3">
                    <p className="break-words text-xs text-neutral/60">{t.hrMod.tabDepartments}</p>
                    <p className="mt-1 font-display text-xl font-bold text-neutral tabular-nums">
                      {summary.master.departments}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl border border-border bg-surface/40 p-3">
                    <p className="break-words text-xs text-neutral/60">{t.hrMod.tabPositions}</p>
                    <p className="mt-1 font-display text-xl font-bold text-neutral tabular-nums">
                      {summary.master.positions}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl border border-border bg-surface/40 p-3">
                    <p className="break-words text-xs text-neutral/60">{t.hrMod.tabLocations}</p>
                    <p className="mt-1 font-display text-xl font-bold text-neutral tabular-nums">
                      {summary.master.locations}
                    </p>
                  </div>
                  <div className="min-w-0 rounded-xl border border-border bg-surface/40 p-3">
                    <p className="break-words text-xs text-neutral/60">{t.dashboard.onboardingCountLabel}</p>
                    <p className="mt-1 font-display text-xl font-bold text-primary tabular-nums">
                      {summary.employees.onboardingActive}
                    </p>
                  </div>
                </div>

                {quickLinks.length > 0 ? (
                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral/60">
                      {t.dashboard.quickLinksLabel}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {quickLinks.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Button
                            key={item.path}
                            variant="ghost"
                            onClick={() => navigate(item.path)}
                            className="h-9 border border-border bg-white px-3 text-xs hover:border-primary/40 hover:bg-primary/5"
                          >
                            <Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                            <span>{item.label}</span>
                          </Button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </Card>
            </div>
          </>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
