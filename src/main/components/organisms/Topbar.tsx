import { LogOut, Menu, Palette, Settings, UserCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useI18n } from '../../config/i18n/context';
import type { UserProfile } from '../../features/auth/auth.schema';
import { isAdminOrSuperAdmin } from '../../lib/rbac';
import { Badge } from '../atoms/Badge';
import { GlobalMenuSearch } from '../molecules/GlobalMenuSearch';
import { NotificationBell } from './NotificationBell';

interface TopbarProps {
  user: UserProfile | null;
  onOpenMenu: () => void;
  onRequestLogout: () => void;
}

export function Topbar({ user, onOpenMenu, onRequestLogout }: TopbarProps) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const primaryRole = user?.roles[0];
  const initials = user?.username ? user.username.slice(0, 2).toUpperCase() : 'U';
  const isAdminOrSuper = isAdminOrSuperAdmin(user);
  const settingsPath = '/profile';

  const pageHeading = (() => {
    if (pathname === '/users/new') return t.users.addUser;
    if (pathname.startsWith('/users/')) return t.users.detailTitle;
    if (pathname === '/users') return t.nav.userList;
    if (pathname.startsWith('/roles')) return t.nav.rolePermission;
    if (pathname.startsWith('/attendance/logs')) return t.nav.attendanceLogs;
    if (pathname.startsWith('/attendance/shifts')) return t.nav.attendanceShifts;
    if (pathname.startsWith('/attendance/holidays')) return t.nav.attendanceHolidays;
    if (pathname.startsWith('/attendance/leaves')) return t.nav.attendanceLeaves;
    if (pathname.startsWith('/attendance/overtimes')) return t.nav.attendanceOvertimes;
    if (pathname.startsWith('/attendance/leave-quotas')) return t.nav.attendanceLeaveQuotas;
    if (
      pathname.startsWith('/payroll/sppd') ||
      pathname.startsWith('/attendance/sppd') ||
      pathname.startsWith('/payroll/reimbursements')
    ) {
      return 'SPPD & Reimbursement';
    }
    if (pathname.startsWith('/attendance/my-shifts')) return t.nav.attendanceShifts;
    if (
      pathname.startsWith('/settings/approval-settings') ||
      pathname.startsWith('/attendance/approval-settings')
    ) {
      return t.nav.attendanceApprovalSettings;
    }
    if (pathname.startsWith('/audit-logs')) return t.nav.auditLogs;
    if (pathname.startsWith('/payroll/process') || pathname.startsWith('/payroll/approvals')) {
      return t.nav.payrollGroup;
    }
    if (pathname.startsWith('/payroll/payslips')) return t.nav.payrollPayslips;
    if (pathname.startsWith('/payroll/thr-bonus')) return t.nav.payrollThrBonus;
    if (pathname.startsWith('/payroll/components') || pathname.startsWith('/payroll/tax-bpjs')) {
      return t.nav.payrollComponents;
    }
    if (pathname.startsWith('/data-dump') || pathname.startsWith('/backup')) return t.nav.dataDump;
    if (pathname === '/employees/new') return t.hrMod.addEmployee;
    if (
      pathname.startsWith('/employees/list') ||
      pathname.startsWith('/employees/import') ||
      /^\/employees\/[a-f0-9]{24}$/i.test(pathname)
    ) {
      return t.nav.employeesList;
    }
    if (pathname.startsWith('/employees/org-chart')) return t.nav.employeesOrgChart;
    if (pathname.startsWith('/employees/contracts')) return t.nav.employeesContracts;
    if (pathname.startsWith('/employees/documents')) return t.nav.employeesDocuments;
    if (pathname.startsWith('/employees/onboarding')) return t.nav.employeesOnboarding;
    if (pathname.startsWith('/employees/promotions')) return t.nav.employeesPromotions;
    if (pathname.startsWith('/notifications')) return t.nav.notifications;
    if (pathname.startsWith('/reports/employees')) return 'Laporan Pegawai';
    if (pathname.startsWith('/reports/attendance')) return t.nav.reportsAttendance;
    if (pathname.startsWith('/reports/payroll')) return 'Laporan Payroll';
    if (pathname.startsWith('/settings/company')) return t.nav.settingsCompany;
    if (pathname.startsWith('/settings/rules')) return t.nav.settingsRules;
    if (pathname.startsWith('/settings/master-data')) return t.nav.settingsMasterData;
    if (pathname.startsWith('/settings/branding')) return t.nav.settingsBranding;
    if (pathname.startsWith('/profile/employee')) return 'Informasi Detail Saya';
    if (pathname.startsWith('/profile')) return t.nav.profile;
    return t.nav.dashboard;
  })();

  useEffect(() => {
    setIsMenuOpen(false);
    setIsMobileSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isMenuOpen]);

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-surface/90 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
      {isMobileSearchOpen ? (
        <div className="flex w-full items-center rounded-full bg-primary px-2.5 py-1.5 text-white shadow-md shadow-primary/15 sm:hidden">
          <GlobalMenuSearch
            user={user}
            isMobileExpanded
            onMobileCollapse={() => setIsMobileSearchOpen(false)}
          />
        </div>
      ) : null}

      <div
        className={`min-w-0 flex-1 items-center gap-2.5 sm:gap-3 ${
          isMobileSearchOpen ? 'hidden sm:flex' : 'flex'
        }`}
      >
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label={t.common.menu}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-border/70 bg-white text-primary shadow-sm transition-colors hover:bg-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 sm:h-11 sm:w-11 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate font-display text-base font-bold tracking-tight text-neutral sm:text-xl lg:text-3xl">
            {pageHeading}
          </h1>
        </div>
      </div>

      <div
        className={`shrink-0 items-center gap-2 rounded-full bg-primary px-2.5 py-1.5 text-white shadow-md shadow-primary/15 sm:gap-4 sm:px-5 sm:py-2 ${
          isMobileSearchOpen ? 'hidden sm:flex' : 'flex'
        }`}
      >
        <GlobalMenuSearch
          user={user}
          isMobileExpanded={false}
          onMobileExpand={() => setIsMobileSearchOpen(true)}
        />

        <span className="h-6 w-px bg-white/20" aria-hidden="true" />

        <div className="relative flex items-center gap-3" ref={menuRef}>
          {user ? (
            <div className="hidden text-right leading-tight sm:block">
              <p className="max-w-[180px] truncate text-xs font-semibold text-white md:max-w-[240px]">
                {user.username}
              </p>
              {primaryRole ? (
                <p className="max-w-[180px] truncate text-[11px] text-white/75 md:max-w-[240px]">
                  {primaryRole}
                </p>
              ) : null}
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
            aria-label={t.nav.profileMenuLabel}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-white/15 font-display text-xs font-bold uppercase text-white transition-colors hover:border-tertiary hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary/60"
          >
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.username}
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </button>

          {isMenuOpen ? (
            <div
              role="menu"
              aria-label={t.nav.profileMenuLabel}
              className="animate-dialog-enter absolute right-0 top-full mt-3 w-60 origin-top-right overflow-hidden rounded-2xl border border-border bg-white text-neutral shadow-xl"
            >
              {user ? (
                <div className="border-b border-border bg-surface/60 px-4 py-3">
                  <p className="truncate text-sm font-bold text-neutral">@{user.username}</p>
                  {primaryRole ? (
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-neutral/60">
                        {t.nav.accountType}
                      </span>
                      <Badge variant="secondary">{primaryRole}</Badge>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="p-1.5">
                <Link
                  to="/profile"
                  role="menuitem"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-neutral transition-colors hover:bg-surface hover:text-primary focus-visible:bg-surface focus-visible:outline-none"
                >
                  <UserCircle className="h-4 w-4 shrink-0 text-neutral/65" aria-hidden="true" />
                  <span>{t.nav.profile}</span>
                </Link>

                {isAdminOrSuper ? (
                  <Link
                    to="/settings/branding"
                    role="menuitem"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-neutral transition-colors hover:bg-surface hover:text-primary focus-visible:bg-surface focus-visible:outline-none"
                  >
                    <Palette className="h-4 w-4 shrink-0 text-neutral/65" aria-hidden="true" />
                    <span>{t.nav.settingsBranding}</span>
                  </Link>
                ) : null}
                <Link
                  to={settingsPath}
                  role="menuitem"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-neutral transition-colors hover:bg-surface hover:text-primary focus-visible:bg-surface focus-visible:outline-none"
                >
                  <Settings className="h-4 w-4 shrink-0 text-neutral/65" aria-hidden="true" />
                  <span>{t.nav.settings}</span>
                </Link>
              </div>

              <div className="border-t border-border p-1.5">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false);
                    onRequestLogout();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-danger transition-colors hover:bg-danger/10 focus-visible:bg-danger/10 focus-visible:outline-none"
                >
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t.common.logout}</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <NotificationBell />
      </div>
    </header>
  );
}
