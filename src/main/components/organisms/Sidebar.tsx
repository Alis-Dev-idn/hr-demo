import {
  BarChart3,
  Briefcase,
  Building2,
  CalendarClock,
  CalendarDays,
  CalendarOff,
  ChevronDown,
  ClipboardCheck,
  Clock,
  Coins,
  Database,
  FileSignature,
  FileSpreadsheet,
  FileText,
  Gift,
  LayoutDashboard,
  LogOut,
  Network,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Shield,
  Sliders,
  Timer,
  TrendingUp,
  UserCircle,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { SPRING_SHEET } from '../../lib/motion';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import type { UserProfile } from '../../features/auth/auth.schema';
import { hasPermission, isActualSuperAdmin, isAdminOrSuperAdmin, isFeatureEnabled, isStandaloneMode, isSuperAdmin } from '../../lib/rbac';
import { BrandLogo } from '../atoms/BrandLogo';
import { NavItem } from '../molecules/NavItem';

interface SidebarProps {
  user: UserProfile | null;
  isOpen: boolean;
  onClose: () => void;
  onRequestLogout: () => void;
}

let savedDesktopScrollTop = 0;
let savedMobileScrollTop = 0;
let savedDesktopCollapsed = false;
let savedUserId: string | null = null;
const savedGroupOpen = {
  users: false,
  payroll: false,
  attendance: false,
  employees: false,
  settings: false,
  reports: false,
  profile: false,
};

export function resetSidebarState() {
  savedDesktopScrollTop = 0;
  savedMobileScrollTop = 0;
  savedDesktopCollapsed = false;
  savedUserId = null;
  savedGroupOpen.users = false;
  savedGroupOpen.payroll = false;
  savedGroupOpen.attendance = false;
  savedGroupOpen.employees = false;
  savedGroupOpen.settings = false;
  savedGroupOpen.reports = false;
  savedGroupOpen.profile = false;
}

function isRouteMatch(pathname: string, basePath: string): boolean {
  return pathname === basePath || pathname.startsWith(`${basePath}/`);
}

const OTHER_EMPLOYEE_SUBROUTES = [
  '/employees/org-chart',
  '/employees/contracts',
  '/employees/documents',
  '/employees/onboarding',
  '/employees/promotions',
];

function isEmployeeListActive(pathname: string): boolean {
  if (isRouteMatch(pathname, '/employees/list') || isRouteMatch(pathname, '/employees/import')) {
    return true;
  }
  return (
    pathname.startsWith('/employees/') &&
    !OTHER_EMPLOYEE_SUBROUTES.some((sub) => isRouteMatch(pathname, sub))
  );
}

function getActiveGroupKey(pathname: string): keyof typeof savedGroupOpen | null {
  if (
    pathname.startsWith('/users') ||
    pathname.startsWith('/roles') ||
    pathname.startsWith('/audit-logs') ||
    pathname.startsWith('/data-dump')
  ) {
    return 'users';
  }
  if (pathname.startsWith('/settings') || pathname.startsWith('/attendance/approval-settings')) return 'settings';
  if (pathname.startsWith('/payroll')) return 'payroll';
  if (pathname.startsWith('/attendance')) return 'attendance';
  if (pathname.startsWith('/employees')) return 'employees';
  if (pathname.startsWith('/reports')) return 'reports';
  if (pathname.startsWith('/profile')) return 'profile';
  return null;
}

export function Sidebar({ user, isOpen, onClose, onRequestLogout }: SidebarProps) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const desktopNavRef = useRef<HTMLElement | null>(null);
  const mobileNavRef = useRef<HTMLElement | null>(null);
  const activeGroup = getActiveGroupKey(pathname);
  const [isCollapsed, setIsCollapsed] = useState(() => savedDesktopCollapsed);

  const [usersGroupOpen, setUsersGroupOpen] = useState(
    () => savedGroupOpen.users || activeGroup === 'users',
  );
  const [payrollGroupOpen, setPayrollGroupOpen] = useState(
    () => savedGroupOpen.payroll || activeGroup === 'payroll',
  );
  const [attendanceGroupOpen, setAttendanceGroupOpen] = useState(
    () => savedGroupOpen.attendance || activeGroup === 'attendance',
  );
  const [employeesGroupOpen, setEmployeesGroupOpen] = useState(
    () => savedGroupOpen.employees || activeGroup === 'employees',
  );
  const [settingsGroupOpen, setSettingsGroupOpen] = useState(
    () => savedGroupOpen.settings || activeGroup === 'settings',
  );
  const [reportsGroupOpen, setReportsGroupOpen] = useState(
    () => savedGroupOpen.reports || activeGroup === 'reports',
  );

  useEffect(() => {
    const currentUserId = user?.id ?? null;
    if (!currentUserId || (savedUserId !== null && savedUserId !== currentUserId)) {
      resetSidebarState();
      setIsCollapsed(false);
      setUsersGroupOpen(activeGroup === 'users');
      setPayrollGroupOpen(activeGroup === 'payroll');
      setAttendanceGroupOpen(activeGroup === 'attendance');
      setEmployeesGroupOpen(activeGroup === 'employees');
      setSettingsGroupOpen(activeGroup === 'settings');
      setReportsGroupOpen(activeGroup === 'reports');
    }
    savedUserId = currentUserId;
  }, [user?.id, activeGroup]);

  useEffect(() => {
    if (!activeGroup) return;
    savedGroupOpen[activeGroup] = true;
    if (activeGroup === 'users') setUsersGroupOpen(true);
    if (activeGroup === 'payroll') setPayrollGroupOpen(true);
    if (activeGroup === 'attendance') setAttendanceGroupOpen(true);
    if (activeGroup === 'employees') setEmployeesGroupOpen(true);
    if (activeGroup === 'settings') setSettingsGroupOpen(true);
    if (activeGroup === 'reports') setReportsGroupOpen(true);
  }, [pathname, activeGroup]);

  useLayoutEffect(() => {
    if (desktopNavRef.current) {
      desktopNavRef.current.scrollTop = savedDesktopScrollTop;
    }
    if (mobileNavRef.current) {
      mobileNavRef.current.scrollTop = savedMobileScrollTop;
    }
  }, [pathname, isOpen]);

  const saasSuperAdmin = isActualSuperAdmin(user) && !isStandaloneMode(user);
  const standaloneAdmin = isStandaloneMode(user) && isSuperAdmin(user);

  const canSeeUsers = hasPermission(user, PermissionSubMenuCode.MENU_LIST_USERS, PermissionActionCode.READ);
  const canSeeRoles =
    hasPermission(user, PermissionSubMenuCode.MENU_ROLE_PERMISSION, PermissionActionCode.READ) ||
    hasPermission(user, PermissionSubMenuCode.MENU_LIST_USERS, PermissionActionCode.READ);
  const canSeeAuditLogs =
    saasSuperAdmin ||
    standaloneAdmin ||
    hasPermission(user, PermissionSubMenuCode.MENU_AUDIT_LOG, PermissionActionCode.READ);
  const canSeeDataDump =
    saasSuperAdmin ||
    standaloneAdmin ||
    hasPermission(user, PermissionSubMenuCode.MENU_DATA_DUMP, PermissionActionCode.READ);
  const showUsersGroup = canSeeUsers || canSeeRoles || canSeeAuditLogs || canSeeDataDump;

  const canRead = (code: PermissionSubMenuCode) =>
    !saasSuperAdmin && hasPermission(user, code, PermissionActionCode.READ);

  const canSeeEmpList = canRead(PermissionSubMenuCode.MENU_LIST_PEGAWAI);
  const canSeeOrgChart = canRead(PermissionSubMenuCode.MENU_STRUKTUR_ORGANISASI);
  const canSeeContracts = canRead(PermissionSubMenuCode.MENU_KONTRAK_MUTASI);
  const canSeeDocs = canRead(PermissionSubMenuCode.MENU_DOKUMEN_PEGAWAI);
  const canSeeOnboarding = canRead(PermissionSubMenuCode.MENU_ONBOARDING_OFFBOARDING);
  const canSeePromotions = canRead(PermissionSubMenuCode.MENU_KENAIKAN_JABATAN);
  const showEmployeesGroup = canSeeEmpList || canSeeOrgChart || canSeeContracts || canSeeDocs || canSeeOnboarding || canSeePromotions;

  const canSeeCompany = canRead(PermissionSubMenuCode.MENU_PROFIL_PERUSAHAAN);
  const canSeeRules = canRead(PermissionSubMenuCode.MENU_ATURAN_SISTEM);
  const canSeeMaster = canRead(PermissionSubMenuCode.MENU_MASTER_DATA);
  const canSeeApprovalSettings = canRead(PermissionSubMenuCode.MENU_PENGATURAN_APPROVAL);
  const canSeeBranding = isAdminOrSuperAdmin(user);
  const showSettingsGroup =
    canSeeCompany || canSeeRules || canSeeMaster || canSeeApprovalSettings || canSeeBranding;

  const canSeeEmpReport = canRead(PermissionSubMenuCode.MENU_LAPORAN_PEGAWAI);
  const canSeeAttReport = canRead(PermissionSubMenuCode.MENU_LAPORAN_ABSENSI);
  const canSeePayrollReport = canRead(PermissionSubMenuCode.MENU_LAPORAN_PAYROLL);
  const showReportsGroup = canSeeEmpReport || canSeeAttReport || canSeePayrollReport;

  const canSeePayrollProcess = canRead(PermissionSubMenuCode.MENU_PROSES_PAYROLL);
  const canSeePayrollPayslips = canRead(PermissionSubMenuCode.MENU_SLIP_GAJI);
  const canSeePayrollComponents = canRead(PermissionSubMenuCode.MENU_KOMPONEN_GAJI);
  const canSeePayrollTaxBpjs =
    isFeatureEnabled(user, 'payrollTaxBpjsEnabled') && canRead(PermissionSubMenuCode.MENU_PAJAK_BPJS);
  const canSeePayrollReimbursements =
    isFeatureEnabled(user, 'payrollReimbursementEnabled') && canRead(PermissionSubMenuCode.MENU_REIMBURSEMENT);
  const canSeePayrollThrBonus =
    isFeatureEnabled(user, 'payrollThrBonusEnabled') && canRead(PermissionSubMenuCode.MENU_THR_BONUS);
  const canSeePayrollApprovals = canRead(PermissionSubMenuCode.MENU_APPROVAL_PAYROLL);
  const canSeeSppd = canRead(PermissionSubMenuCode.MENU_SPPD);
  const showPayrollGroup =
    canSeePayrollProcess ||
    canSeePayrollPayslips ||
    canSeePayrollComponents ||
    canSeePayrollTaxBpjs ||
    canSeePayrollThrBonus ||
    canSeePayrollApprovals ||
    canSeeSppd ||
    canSeePayrollReimbursements;

  const canSeeLogs = !saasSuperAdmin && hasPermission(user, PermissionSubMenuCode.MENU_LOG_ABSENSI, PermissionActionCode.READ);
  const canSeeShifts = !saasSuperAdmin && hasPermission(user, PermissionSubMenuCode.MENU_SHIFT_JADWAL, PermissionActionCode.READ);
  const canSeeMyShifts = !saasSuperAdmin && hasPermission(user, PermissionSubMenuCode.MENU_SHIFT_SAYA, PermissionActionCode.READ);
  const canSeeHolidays = !saasSuperAdmin && hasPermission(user, PermissionSubMenuCode.MENU_KALENDER_LIBUR, PermissionActionCode.READ);
  const canSeeLeaves = !saasSuperAdmin && hasPermission(user, PermissionSubMenuCode.MENU_CUTI_IZIN, PermissionActionCode.READ);
  const canSeeOvertimes = !saasSuperAdmin && hasPermission(user, PermissionSubMenuCode.MENU_LEMBUR, PermissionActionCode.READ);
  const canSeeLeaveQuotas = !saasSuperAdmin && hasPermission(user, PermissionSubMenuCode.MENU_KUOTA_CUTI, PermissionActionCode.READ);
  const showAttendanceGroup =
    canSeeLogs ||
    canSeeShifts ||
    canSeeMyShifts ||
    canSeeHolidays ||
    canSeeLeaves ||
    canSeeOvertimes ||
    canSeeLeaveQuotas;

  const toggleDesktopCollapse = () => {
    setIsCollapsed((prev) => {
      savedDesktopCollapsed = !prev;
      return !prev;
    });
  };

  const renderGroupHeader = (
    key: keyof typeof savedGroupOpen,
    label: string,
    icon: React.ReactNode,
    isExpanded: boolean,
    setExpanded: React.Dispatch<React.SetStateAction<boolean>>,
    collapsed: boolean,
  ) => (
    <button
      type="button"
      aria-expanded={!collapsed && isExpanded}
      title={collapsed ? label : undefined}
      aria-label={collapsed ? label : undefined}
      onClick={() => {
        if (collapsed) {
          savedDesktopCollapsed = false;
          setIsCollapsed(false);
          savedGroupOpen[key] = true;
          setExpanded(true);
          return;
        }
        setExpanded((prev) => {
          savedGroupOpen[key] = !prev;
          return !prev;
        });
      }}
      className={`flex w-full items-center ${
        collapsed ? 'h-11 justify-center px-0 text-white/85' : 'justify-between px-3 py-2 text-left text-xs font-bold uppercase tracking-wider text-white/70'
      } rounded-xl transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary/60`}
    >
      {collapsed ? (
        <span className="shrink-0" aria-hidden="true">{icon}</span>
      ) : (
        <>
          <span className="truncate">{label}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${
              isExpanded ? 'rotate-0' : '-rotate-90'
            }`}
            aria-hidden="true"
          />
        </>
      )}
    </button>
  );

  const renderContent = (isMobile: boolean) => {
    const closeIfMobile = isMobile ? onClose : undefined;
    const collapsed = !isMobile && isCollapsed;

    return (
      <div className="flex h-full flex-col overflow-hidden rounded-3xl bg-primary text-white">
        <div
          className={`flex min-h-16 shrink-0 items-center gap-2 border-b border-white/15 py-2.5 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <BrandLogo
            size={collapsed ? 'sm' : 'md'}
            showText={!collapsed}
            tone="on-primary"
            className="min-w-0 flex-1"
          />
          {isMobile ? (
            <button
              type="button"
              onClick={onClose}
              aria-label={t.common.closeMenu}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary/60 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          ) : null}
        </div>

        <nav
          ref={isMobile ? mobileNavRef : desktopNavRef}
          onScroll={(e) => {
            if (isMobile) {
              savedMobileScrollTop = e.currentTarget.scrollTop;
            } else {
              savedDesktopScrollTop = e.currentTarget.scrollTop;
            }
          }}
          className={`sidebar-scrollbar min-h-0 flex-1 space-y-2 overflow-y-auto ${collapsed ? 'p-2.5' : 'p-4'}`}
          aria-label="Main navigation"
        >
          <NavItem
            label={t.nav.dashboard}
            icon={<LayoutDashboard className="h-4 w-4" />}
            active={isRouteMatch(pathname, '/dashboard')}
            tone="on-primary"
            collapsed={collapsed}
            to="/dashboard"
            onClick={closeIfMobile}
          />

          {showEmployeesGroup ? (
            <div className="pt-2">
              {renderGroupHeader('employees', t.nav.employeesGroup, <Briefcase className="h-4 w-4" />, employeesGroupOpen, setEmployeesGroupOpen, collapsed)}
              {!collapsed && employeesGroupOpen ? (
                <div className="mt-1 space-y-1 pl-1">
                  {canSeeEmpList ? (
                    <NavItem label={t.nav.employeesList} icon={<Briefcase className="h-4 w-4" />} active={isEmployeeListActive(pathname)} tone="on-primary" to="/employees/list" onClick={closeIfMobile} />
                  ) : null}
                  {canSeeOrgChart ? (
                    <NavItem label={t.nav.employeesOrgChart} icon={<Network className="h-4 w-4" />} active={isRouteMatch(pathname, '/employees/org-chart')} tone="on-primary" to="/employees/org-chart" onClick={closeIfMobile} />
                  ) : null}
                  {canSeeContracts ? (
                    <NavItem label={t.nav.employeesContracts} icon={<FileSignature className="h-4 w-4" />} active={isRouteMatch(pathname, '/employees/contracts')} tone="on-primary" to="/employees/contracts" onClick={closeIfMobile} />
                  ) : null}
                  {canSeeDocs ? (
                    <NavItem label={t.nav.employeesDocuments} icon={<FileText className="h-4 w-4" />} active={isRouteMatch(pathname, '/employees/documents')} tone="on-primary" to="/employees/documents" onClick={closeIfMobile} />
                  ) : null}
                  {canSeeOnboarding ? (
                    <NavItem label={t.nav.employeesOnboarding} icon={<ClipboardCheck className="h-4 w-4" />} active={isRouteMatch(pathname, '/employees/onboarding')} tone="on-primary" to="/employees/onboarding" onClick={closeIfMobile} />
                  ) : null}
                  {canSeePromotions ? (
                    <NavItem label={t.nav.employeesPromotions} icon={<TrendingUp className="h-4 w-4" />} active={isRouteMatch(pathname, '/employees/promotions')} tone="on-primary" to="/employees/promotions" onClick={closeIfMobile} />
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {showAttendanceGroup ? (
            <div className="pt-2">
              {renderGroupHeader('attendance', t.nav.attendanceGroup, <Clock className="h-4 w-4" />, attendanceGroupOpen, setAttendanceGroupOpen, collapsed)}

              {!collapsed && attendanceGroupOpen ? (
                <div className="mt-1 space-y-1 pl-1">
                  {canSeeLogs ? (
                    <NavItem
                      label={t.nav.attendanceLogs}
                      icon={<Clock className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/attendance/logs') || isRouteMatch(pathname, '/attendance/import')}
                      tone="on-primary"
                      to="/attendance/logs"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                  {canSeeShifts || canSeeMyShifts ? (
                    <NavItem
                      label={t.nav.attendanceShifts}
                      icon={<CalendarClock className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/attendance/shifts') || isRouteMatch(pathname, '/attendance/my-shifts')}
                      tone="on-primary"
                      to="/attendance/shifts"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                  {canSeeHolidays ? (
                    <NavItem
                      label={t.nav.attendanceHolidays}
                      icon={<CalendarDays className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/attendance/holidays')}
                      tone="on-primary"
                      to="/attendance/holidays"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                  {canSeeLeaves || canSeeLeaveQuotas ? (
                    <NavItem
                      label={t.nav.attendanceLeaves}
                      icon={<CalendarOff className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/attendance/leaves') || isRouteMatch(pathname, '/attendance/leave-quotas')}
                      tone="on-primary"
                      to="/attendance/leaves"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                  {canSeeOvertimes ? (
                    <NavItem
                      label={t.nav.attendanceOvertimes}
                      icon={<Timer className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/attendance/overtimes')}
                      tone="on-primary"
                      to="/attendance/overtimes"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {showPayrollGroup ? (
            <div className="pt-2">
              {renderGroupHeader('payroll', t.nav.payrollGroup, <Wallet className="h-4 w-4" />, payrollGroupOpen, setPayrollGroupOpen, collapsed)}
              {!collapsed && payrollGroupOpen ? (
                <div className="mt-1 space-y-1 pl-1">
                  {canSeePayrollProcess || canSeePayrollApprovals ? (
                    <NavItem
                      label={t.nav.payrollGroup}
                      icon={<Play className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/payroll/process') || isRouteMatch(pathname, '/payroll/approvals')}
                      tone="on-primary"
                      to="/payroll/process"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                  {canSeePayrollPayslips ? (
                    <NavItem
                      label={t.nav.payrollPayslips}
                      icon={<FileSpreadsheet className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/payroll/payslips')}
                      tone="on-primary"
                      to="/payroll/payslips"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                  {canSeePayrollThrBonus ? (
                    <NavItem
                      label={t.nav.payrollThrBonus}
                      icon={<Gift className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/payroll/thr-bonus')}
                      tone="on-primary"
                      to="/payroll/thr-bonus"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                  {canSeePayrollComponents || canSeePayrollTaxBpjs ? (
                    <NavItem
                      label={t.nav.payrollComponents}
                      icon={<Coins className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/payroll/components') || isRouteMatch(pathname, '/payroll/tax-bpjs')}
                      tone="on-primary"
                      to="/payroll/components"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                  {canSeeSppd || canSeePayrollReimbursements ? (
                    <NavItem
                      label="SPPD & Reimbursement"
                      icon={<Briefcase className="h-4 w-4" />}
                      active={
                        isRouteMatch(pathname, '/payroll/sppd') ||
                        isRouteMatch(pathname, '/attendance/sppd') ||
                        isRouteMatch(pathname, '/payroll/reimbursements')
                      }
                      tone="on-primary"
                      to="/payroll/sppd"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {showReportsGroup ? (
            <div className="pt-2">
              {renderGroupHeader('reports', t.nav.reportsGroup, <BarChart3 className="h-4 w-4" />, reportsGroupOpen, setReportsGroupOpen, collapsed)}
              {!collapsed && reportsGroupOpen ? (
                <div className="mt-1 space-y-1 pl-1">
                  {canSeeEmpReport ? (
                    <NavItem label="Laporan Pegawai" icon={<Users className="h-4 w-4" />} active={isRouteMatch(pathname, '/reports/employees')} tone="on-primary" to="/reports/employees" onClick={closeIfMobile} />
                  ) : null}
                  {canSeeAttReport ? (
                    <NavItem label={t.nav.reportsAttendance} icon={<BarChart3 className="h-4 w-4" />} active={isRouteMatch(pathname, '/reports/attendance')} tone="on-primary" to="/reports/attendance" onClick={closeIfMobile} />
                  ) : null}
                  {canSeePayrollReport ? (
                    <NavItem label="Laporan Payroll" icon={<Wallet className="h-4 w-4" />} active={isRouteMatch(pathname, '/reports/payroll')} tone="on-primary" to="/reports/payroll" onClick={closeIfMobile} />
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {showUsersGroup ? (
            <div className="pt-2">
              {renderGroupHeader('users', t.nav.usersGroup, <Users className="h-4 w-4" />, usersGroupOpen, setUsersGroupOpen, collapsed)}

              {!collapsed && usersGroupOpen ? (
                <div className="mt-1 space-y-1 pl-1">
                  {canSeeUsers ? (
                    <NavItem
                      label={t.nav.userList}
                      icon={<Users className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/users')}
                      tone="on-primary"
                      to="/users"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                  {canSeeRoles ? (
                    <NavItem
                      label={t.nav.rolePermission}
                      icon={<Shield className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/roles')}
                      tone="on-primary"
                      to="/roles"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                  {canSeeAuditLogs ? (
                    <NavItem
                      label={t.nav.auditLogs}
                      icon={<FileText className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/audit-logs')}
                      tone="on-primary"
                      to="/audit-logs"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                  {canSeeDataDump ? (
                    <NavItem
                      label={t.nav.dataDump}
                      icon={<Database className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/data-dump')}
                      tone="on-primary"
                      to="/data-dump"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          {showSettingsGroup ? (
            <div className="pt-2">
              {renderGroupHeader('settings', t.nav.settingsGroup, <Sliders className="h-4 w-4" />, settingsGroupOpen, setSettingsGroupOpen, collapsed)}
              {!collapsed && settingsGroupOpen ? (
                <div className="mt-1 space-y-1 pl-1">
                  {canSeeCompany ? (
                    <NavItem label={t.nav.settingsCompany} icon={<Building2 className="h-4 w-4" />} active={isRouteMatch(pathname, '/settings/company')} tone="on-primary" to="/settings/company" onClick={closeIfMobile} />
                  ) : null}
                  {canSeeRules ? (
                    <NavItem label={t.nav.settingsRules} icon={<Sliders className="h-4 w-4" />} active={isRouteMatch(pathname, '/settings/rules')} tone="on-primary" to="/settings/rules" onClick={closeIfMobile} />
                  ) : null}
                  {canSeeMaster ? (
                    <NavItem label={t.nav.settingsMasterData} icon={<Database className="h-4 w-4" />} active={isRouteMatch(pathname, '/settings/master-data')} tone="on-primary" to="/settings/master-data" onClick={closeIfMobile} />
                  ) : null}
                  {canSeeApprovalSettings ? (
                    <NavItem
                      label={t.nav.attendanceApprovalSettings}
                      icon={<Shield className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/settings/approval-settings')}
                      tone="on-primary"
                      to="/settings/approval-settings"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                  {canSeeBranding ? (
                    <NavItem
                      label={t.nav.settingsBranding}
                      icon={<Palette className="h-4 w-4" />}
                      active={isRouteMatch(pathname, '/settings/branding')}
                      tone="on-primary"
                      to="/settings/branding"
                      onClick={closeIfMobile}
                    />
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="pt-2">
            <NavItem
              label={t.nav.profile}
              icon={<UserCircle className="h-4 w-4" />}
              active={pathname.startsWith('/profile')}
              tone="on-primary"
              collapsed={collapsed}
              to="/profile"
              onClick={closeIfMobile}
            />
          </div>
        </nav>

        <div className={`shrink-0 border-t border-white/15 ${collapsed ? 'p-2.5' : 'p-4'}`}>
          <button
            type="button"
            onClick={onRequestLogout}
            title={collapsed ? t.common.logout : undefined}
            aria-label={collapsed ? t.common.logout : undefined}
            className={`flex h-11 w-full items-center ${
              collapsed ? 'justify-center px-0' : 'gap-3 px-3.5'
            } rounded-xl text-sm font-semibold text-white/90 transition-colors duration-150 hover:bg-danger hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary/60`}
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed ? <span className="truncate">{t.common.logout}</span> : null}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`relative hidden shrink-0 rounded-3xl border border-primary-hover/80 bg-primary shadow-xl transition-[width] duration-300 ease-out lg:sticky lg:top-3 lg:z-40 lg:my-3 lg:ml-3 lg:block lg:h-[calc(100vh-1.5rem)] ${
          isCollapsed ? 'lg:w-20' : 'lg:w-80'
        }`}
      >
        <button
          type="button"
          onClick={toggleDesktopCollapse}
          aria-label={isCollapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
          title={isCollapsed ? 'Perluas sidebar' : 'Perkecil sidebar'}
          className="hidden"
        >
          {isCollapsed ? (
            <PanelLeftOpen className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
        {renderContent(false)}
      </aside>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            key="mobile-sidebar-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-40 bg-neutral/40 backdrop-blur-[1px] lg:hidden"
            onClick={onClose}
            aria-hidden="true"
          />
        ) : null}
        {isOpen ? (
          <motion.aside
            key="mobile-sidebar-drawer"
            initial={{ x: 'calc(-100% - 1.5rem)' }}
            animate={{ x: 0 }}
            exit={{ x: 'calc(-100% - 1.5rem)' }}
            transition={SPRING_SHEET}
            className="fixed inset-y-2.5 left-2.5 z-50 h-[calc(100dvh-1.25rem)] max-h-[calc(100%-1.25rem)] w-80 max-w-[85vw] overflow-hidden rounded-3xl border border-primary-hover/80 bg-primary shadow-2xl will-change-transform lg:hidden"
          >
            {renderContent(true)}
          </motion.aside>
        ) : null}
      </AnimatePresence>
    </>
  );
}
