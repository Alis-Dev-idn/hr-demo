import { Suspense, lazy, type ComponentType } from 'react';
import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Outlet,
  Route,
  RouterProvider,
} from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Spinner } from './components/atoms';
import { GuestRoute, PermissionRoute, ProtectedRoute } from './components/templates/RouteGuards';
import { LanguageProvider, useI18n } from './config/i18n/context';
import { PermissionSubMenuCode } from './data';
import { AuthProvider } from './features/auth/auth.context';
import { BrandingProvider } from './features/settings/branding.context';
import { useResponsiveTableLabels } from './lib/responsive-table';
import { UnsavedChangesBlocker, UnsavedChangesProvider } from './lib/unsaved-changes';

function lazyPage<T extends Record<string, ComponentType<any>>, K extends keyof T>(
  loader: () => Promise<T>,
  name: K,
) {
  return lazy(async () => {
    const mod = await loader();
    return { default: mod[name] };
  });
}

const ApprovalSettingsPage = lazyPage(() => import('./pages/settings/ApprovalSettingsPage'), 'ApprovalSettingsPage');
const AttendanceImportPage = lazyPage(() => import('./pages/attendance/AttendanceImportPage'), 'AttendanceImportPage');
const AttendanceLogPage = lazyPage(() => import('./pages/attendance/AttendanceLogPage'), 'AttendanceLogPage');
const AttendanceReportPage = lazyPage(() => import('./pages/attendance/AttendanceReportPage'), 'AttendanceReportPage');
const AuditLogsPage = lazyPage(() => import('./pages/system/AuditLogsPage'), 'AuditLogsPage');
const BrandingSettingsPage = lazyPage(() => import('./pages/settings/BrandingSettingsPage'), 'BrandingSettingsPage');
const CompanyProfilePage = lazyPage(() => import('./pages/settings/CompanyProfilePage'), 'CompanyProfilePage');
const ContractsPage = lazyPage(() => import('./pages/employees/ContractsPage'), 'ContractsPage');
const DashboardPage = lazyPage(() => import('./pages/dashboard/DashboardPage'), 'DashboardPage');
const DataDumpPage = lazyPage(() => import('./pages/system/DataDumpPage'), 'DataDumpPage');
const EmployeeDocumentsPage = lazyPage(() => import('./pages/employees/EmployeeDocumentsPage'), 'EmployeeDocumentsPage');
const EmployeeImportPage = lazyPage(() => import('./pages/employees/EmployeeImportPage'), 'EmployeeImportPage');
const EmployeeReportPage = lazyPage(() => import('./pages/employees/EmployeeReportPage'), 'EmployeeReportPage');
const EmployeesPage = lazyPage(() => import('./pages/employees/EmployeesPage'), 'EmployeesPage');
const EmployeeCreatePage = lazyPage(() => import('./pages/employees/EmployeeCreatePage'), 'EmployeeCreatePage');
const EmployeeDetailPage = lazyPage(() => import('./pages/employees/EmployeeDetailPage'), 'EmployeeDetailPage');
const ForgotPasswordPage = lazyPage(() => import('./pages/auth/ForgotPasswordPage'), 'ForgotPasswordPage');
const HolidayCalendarPage = lazyPage(() => import('./pages/attendance/HolidayCalendarPage'), 'HolidayCalendarPage');
const LeaveRequestPage = lazyPage(() => import('./pages/attendance/LeaveRequestPage'), 'LeaveRequestPage');
const LoginPage = lazyPage(() => import('./pages/auth/LoginPage'), 'LoginPage');
const MasterDataPage = lazyPage(() => import('./pages/settings/MasterDataPage'), 'MasterDataPage');
const MonitoringDashboardPage = lazyPage(() => import('./pages/dashboard/MonitoringDashboardPage'), 'MonitoringDashboardPage');
const MyEmployeeProfilePage = lazyPage(() => import('./pages/profile/MyEmployeeProfilePage'), 'MyEmployeeProfilePage');
const NotificationsPage = lazyPage(() => import('./pages/profile/NotificationsPage'), 'NotificationsPage');
const PayrollComponentsPage = lazyPage(() => import('./pages/payroll/PayrollComponentsPage'), 'PayrollComponentsPage');
const PayrollPayslipsPage = lazyPage(() => import('./pages/payroll/PayrollPayslipsPage'), 'PayrollPayslipsPage');
const PayrollProcessDetailPage = lazyPage(() => import('./pages/payroll/PayrollProcessDetailPage'), 'PayrollProcessDetailPage');
const PayrollProcessFormPage = lazyPage(() => import('./pages/payroll/PayrollProcessFormPage'), 'PayrollProcessFormPage');
const PayrollProcessPage = lazyPage(() => import('./pages/payroll/PayrollProcessPage'), 'PayrollProcessPage');
const PayrollReportPage = lazyPage(() => import('./pages/payroll/PayrollReportPage'), 'PayrollReportPage');
const PayrollThrBonusFormPage = lazyPage(() => import('./pages/payroll/PayrollThrBonusFormPage'), 'PayrollThrBonusFormPage');
const PayrollThrBonusPage = lazyPage(() => import('./pages/payroll/PayrollThrBonusPage'), 'PayrollThrBonusPage');
const OnboardingPage = lazyPage(() => import('./pages/employees/OnboardingPage'), 'OnboardingPage');
const OrgChartPage = lazyPage(() => import('./pages/employees/OrgChartPage'), 'OrgChartPage');
const OvertimePage = lazyPage(() => import('./pages/attendance/OvertimePage'), 'OvertimePage');
const ProfilePage = lazyPage(() => import('./pages/profile/ProfilePage'), 'ProfilePage');
const PromotionsPage = lazyPage(() => import('./pages/employees/PromotionsPage'), 'PromotionsPage');
const RolesPage = lazyPage(() => import('./pages/roles/RolesPage'), 'RolesPage');
const ShiftSchedulePage = lazyPage(() => import('./pages/attendance/ShiftSchedulePage'), 'ShiftSchedulePage');
const SppdPage = lazyPage(() => import('./pages/payroll/SppdPage'), 'SppdPage');
const SystemRulesPage = lazyPage(() => import('./pages/settings/SystemRulesPage'), 'SystemRulesPage');
const UserCreatePage = lazyPage(() => import('./pages/users/UserCreatePage'), 'UserCreatePage');
const UserDetailPage = lazyPage(() => import('./pages/users/UserDetailPage'), 'UserDetailPage');
const UsersPage = lazyPage(() => import('./pages/users/UsersPage'), 'UsersPage');

function FullscreenPageLoader() {
  const { t } = useI18n();
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex min-h-screen flex-col items-center justify-center gap-4 bg-surface/95 px-6 text-neutral backdrop-blur-xs"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-md shadow-primary/10 ring-1 ring-border/60">
        <Spinner size="lg" className="text-primary" />
      </div>
      <div className="flex flex-col items-center gap-2">
        <p className="font-display text-sm font-semibold text-neutral">{t.common.loading}</p>
        <div className="h-1 w-40 overflow-hidden rounded-full bg-primary/15">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}

function RootLayout() {
  return (
    <UnsavedChangesProvider>
      <Suspense fallback={<FullscreenPageLoader />}>
        <Outlet />
      </Suspense>
      <UnsavedChangesBlocker />
      <ToastContainer
        position="top-right"
        autoClose={3800}
        newestOnTop
        closeOnClick
        pauseOnHover
        draggable
        limit={4}
        theme="light"
      />
    </UnsavedChangesProvider>
  );
}

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<RootLayout />}>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/dashboard/monitoring" element={<MonitoringDashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route element={<PermissionRoute requiredCodes={[PermissionSubMenuCode.MENU_ESS_PROFIL]} />}>
                <Route path="/profile/employee" element={<MyEmployeeProfilePage />} />
              </Route>
              <Route path="/appearance" element={<Navigate to="/settings/branding" replace />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/employees/promotions" element={<PromotionsPage />} />

              {(
                [
                  [[PermissionSubMenuCode.MENU_AUDIT_LOG], [['/audit-logs', <AuditLogsPage />]]],
                  [
                    [PermissionSubMenuCode.MENU_PROSES_PAYROLL, PermissionSubMenuCode.MENU_APPROVAL_PAYROLL],
                    [
                      ['/payroll/process', <PayrollProcessPage />],
                      ['/payroll/process/new', <PayrollProcessFormPage />],
                      ['/payroll/process/:id', <PayrollProcessDetailPage />],
                    ],
                  ],
                  [[PermissionSubMenuCode.MENU_APPROVAL_PAYROLL], [['/payroll/approvals', <PayrollProcessPage defaultTab="approvals" />]]],
                  [[PermissionSubMenuCode.MENU_SLIP_GAJI], [['/payroll/payslips', <PayrollPayslipsPage />]]],
                  [[PermissionSubMenuCode.MENU_REIMBURSEMENT], [['/payroll/reimbursements', <SppdPage defaultTab="reimbursements" />]]],
                  [
                    [PermissionSubMenuCode.MENU_THR_BONUS],
                    [
                      ['/payroll/thr-bonus', <PayrollThrBonusPage />],
                      ['/payroll/thr-bonus/new', <PayrollThrBonusFormPage />],
                      ['/payroll/thr-bonus/:id/edit', <PayrollThrBonusFormPage />],
                    ],
                  ],
                  [[PermissionSubMenuCode.MENU_KOMPONEN_GAJI, PermissionSubMenuCode.MENU_PAJAK_BPJS], [['/payroll/components', <PayrollComponentsPage />]]],
                  [[PermissionSubMenuCode.MENU_PAJAK_BPJS], [['/payroll/tax-bpjs', <PayrollComponentsPage defaultTab="tax-bpjs" />]]],
                  [[PermissionSubMenuCode.MENU_DATA_DUMP], [['/data-dump', <DataDumpPage />]]],
                  [
                    [PermissionSubMenuCode.MENU_LIST_USERS],
                    [
                      ['/users', <UsersPage />],
                      ['/users/new', <UserCreatePage />],
                      ['/users/:id', <UserDetailPage />],
                    ],
                  ],
                  [[PermissionSubMenuCode.MENU_ROLE_PERMISSION], [['/roles', <RolesPage />]]],
                  [
                    [PermissionSubMenuCode.MENU_LOG_ABSENSI],
                    [
                      ['/attendance/logs', <AttendanceLogPage />],
                      ['/attendance/import', <AttendanceImportPage />],
                    ],
                  ],
                  [[PermissionSubMenuCode.MENU_SHIFT_JADWAL, PermissionSubMenuCode.MENU_SHIFT_SAYA], [['/attendance/shifts', <ShiftSchedulePage />]]],
                  [[PermissionSubMenuCode.MENU_KALENDER_LIBUR], [['/attendance/holidays', <HolidayCalendarPage />]]],
                  [[PermissionSubMenuCode.MENU_CUTI_IZIN, PermissionSubMenuCode.MENU_KUOTA_CUTI], [['/attendance/leaves', <LeaveRequestPage />]]],
                  [[PermissionSubMenuCode.MENU_LEMBUR], [['/attendance/overtimes', <OvertimePage />]]],
                  [[PermissionSubMenuCode.MENU_KUOTA_CUTI], [['/attendance/leave-quotas', <LeaveRequestPage defaultTab="quotas" />]]],
                  [
                    [PermissionSubMenuCode.MENU_SPPD, PermissionSubMenuCode.MENU_REIMBURSEMENT],
                    [
                      ['/payroll/sppd', <SppdPage />],
                      ['/attendance/sppd', <Navigate to="/payroll/sppd" replace />],
                    ],
                  ],
                  [[PermissionSubMenuCode.MENU_SHIFT_SAYA], [['/attendance/my-shifts', <ShiftSchedulePage defaultTab="my-shifts" />]]],
                  [
                    [PermissionSubMenuCode.MENU_PENGATURAN_APPROVAL],
                    [
                      ['/settings/approval-settings', <ApprovalSettingsPage />],
                      ['/attendance/approval-settings', <Navigate to="/settings/approval-settings" replace />],
                    ],
                  ],
                  [
                    [PermissionSubMenuCode.MENU_LIST_PEGAWAI],
                    [
                      ['/employees/list', <EmployeesPage />],
                      ['/employees/new', <EmployeeCreatePage />],
                      ['/employees/import', <EmployeeImportPage />],
                      ['/employees/:id', <EmployeeDetailPage />],
                    ],
                  ],
                  [[PermissionSubMenuCode.MENU_STRUKTUR_ORGANISASI], [['/employees/org-chart', <OrgChartPage />]]],
                  [[PermissionSubMenuCode.MENU_KONTRAK_MUTASI], [['/employees/contracts', <ContractsPage />]]],
                  [[PermissionSubMenuCode.MENU_DOKUMEN_PEGAWAI], [['/employees/documents', <EmployeeDocumentsPage />]]],
                  [[PermissionSubMenuCode.MENU_ONBOARDING_OFFBOARDING], [['/employees/onboarding', <OnboardingPage />]]],
                  [[PermissionSubMenuCode.MENU_PROFIL_PERUSAHAAN], [['/settings/company', <CompanyProfilePage />]]],
                  [[PermissionSubMenuCode.MENU_ATURAN_SISTEM], [['/settings/rules', <SystemRulesPage />]]],
                  [[PermissionSubMenuCode.MENU_MASTER_DATA], [['/settings/master-data', <MasterDataPage />]]],
                  [[PermissionSubMenuCode.MENU_LAPORAN_PEGAWAI], [['/reports/employees', <EmployeeReportPage />]]],
                  [[PermissionSubMenuCode.MENU_LAPORAN_ABSENSI], [['/reports/attendance', <AttendanceReportPage />]]],
                  [[PermissionSubMenuCode.MENU_LAPORAN_PAYROLL], [['/reports/payroll', <PayrollReportPage />]]],
                ] as const
              ).map(([codes, routes]) => (
                <Route key={routes[0][0]} element={<PermissionRoute requiredCodes={[...codes]} />}>
                  {routes.map(([path, element]) => (
                    <Route key={path} path={path} element={element} />
                  ))}
                </Route>
              ))}
              <Route path="/settings/branding" element={<BrandingSettingsPage />} />
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Route>,
  ),
  { basename: import.meta.env.BASE_URL },
);

export function App() {
  useResponsiveTableLabels();
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrandingProvider>
          <RouterProvider router={router} />
        </BrandingProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
