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
import { GuestRoute, PermissionRoute, ProtectedRoute } from './components/templates/RouteGuards';
import { LanguageProvider } from './config/i18n/context';
import { PermissionSubMenuCode } from './data';
import { AuthProvider } from './features/auth/auth.context';
import { BrandingProvider } from './features/settings/branding.context';
import { useResponsiveTableLabels } from './lib/responsive-table';
import { UnsavedChangesBlocker, UnsavedChangesProvider } from './lib/unsaved-changes';
import { ApprovalSettingsPage } from './pages/settings/ApprovalSettingsPage';
import { AttendanceImportPage } from './pages/attendance/AttendanceImportPage';
import { AttendanceLogPage } from './pages/attendance/AttendanceLogPage';
import { AttendanceReportPage } from './pages/attendance/AttendanceReportPage';
import { AuditLogsPage } from './pages/system/AuditLogsPage';
import { BrandingSettingsPage } from './pages/settings/BrandingSettingsPage';
import { CompanyProfilePage } from './pages/settings/CompanyProfilePage';
import { ContractsPage } from './pages/employees/ContractsPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { DataDumpPage } from './pages/system/DataDumpPage';
import { EmployeeDocumentsPage } from './pages/employees/EmployeeDocumentsPage';
import { EmployeeImportPage } from './pages/employees/EmployeeImportPage';
import { EmployeeReportPage } from './pages/employees/EmployeeReportPage';
import { EmployeesPage } from './pages/employees/EmployeesPage';
import { EmployeeCreatePage } from './pages/employees/EmployeeCreatePage';
import { EmployeeDetailPage } from './pages/employees/EmployeeDetailPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { HolidayCalendarPage } from './pages/attendance/HolidayCalendarPage';
import { LeaveRequestPage } from './pages/attendance/LeaveRequestPage';
import { LoginPage } from './pages/auth/LoginPage';
import { MasterDataPage } from './pages/settings/MasterDataPage';
import { MonitoringDashboardPage } from './pages/dashboard/MonitoringDashboardPage';
import { MyEmployeeProfilePage } from './pages/profile/MyEmployeeProfilePage';
import { NotificationsPage } from './pages/profile/NotificationsPage';
import { PayrollComponentsPage } from './pages/payroll/PayrollComponentsPage';
import { PayrollPayslipsPage } from './pages/payroll/PayrollPayslipsPage';
import { PayrollProcessDetailPage } from './pages/payroll/PayrollProcessDetailPage';
import { PayrollProcessFormPage } from './pages/payroll/PayrollProcessFormPage';
import { PayrollProcessPage } from './pages/payroll/PayrollProcessPage';
import { PayrollReportPage } from './pages/payroll/PayrollReportPage';
import { PayrollThrBonusFormPage } from './pages/payroll/PayrollThrBonusFormPage';
import { PayrollThrBonusPage } from './pages/payroll/PayrollThrBonusPage';
import { OnboardingPage } from './pages/employees/OnboardingPage';
import { OrgChartPage } from './pages/employees/OrgChartPage';
import { OvertimePage } from './pages/attendance/OvertimePage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { PromotionsPage } from './pages/employees/PromotionsPage';
import { RolesPage } from './pages/roles/RolesPage';
import { ShiftSchedulePage } from './pages/attendance/ShiftSchedulePage';
import { SppdPage } from './pages/payroll/SppdPage';
import { SystemRulesPage } from './pages/settings/SystemRulesPage';
import { UserCreatePage } from './pages/users/UserCreatePage';
import { UserDetailPage } from './pages/users/UserDetailPage';
import { UsersPage } from './pages/users/UsersPage';

function RootLayout() {
  return (
    <UnsavedChangesProvider>
      <Outlet />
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
