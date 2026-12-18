import { Briefcase, Download, Eye, EyeOff, FileSpreadsheet, KeyRound, Plus, ShieldCheck, Trash2, UserCog, UserPlus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AsyncSelect, Badge, Button, Card, Checkbox, DatePicker, Input, MultiSelect, Select, Skeleton, Switch } from '../../components/atoms';
import { loadEmployeeSelectOptions, loadUserSelectOptions } from '../../lib/async-options';
import { AlertBanner, EmptyState, FormField, PageHeader, Pagination, QuotaMeter, RegionAddressFields, SearchInput, Tabs } from '../../components/molecules';
import { ConfirmDialog, Modal, ResponsiveFilterBar } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import {
  buildEmployeeExtendedPayload,
  INITIAL_EMPLOYEE_EXT,
  type EmployeeExtFormState,
} from '../../features/employees/employee-form.helper';
import {
  createEmployeeApi,
  deleteEmployeeApi,
  exportEmployeesExcelApi,
  listEmployeesApi,
  updateEmployeeApi,
} from '../../features/employees/employees.api';
import { downloadJobFileApi, pollAsyncJobUntilDone } from '../../features/jobs/jobs.api';
import { formatWorkTenure, type EmployeeDto, type EmploymentStatus } from '../../features/employees/employees.schema';
import {
  listDepartmentsApi,
  listGradesApi,
  listLocationsApi,
  listPositionsApi,
} from '../../features/settings/settings.api';
import { listRolesApi } from '../../features/roles/roles.api';
import type { PaginationMeta } from '../../features/users/users.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { buildReturnState, syncUrlSearchParams } from '../../lib/navigation';
import { hasPermission, isStandaloneMode, isSuperAdmin } from '../../lib/rbac';
import { notify, useFeedback } from '../../lib/toast';
import { useMobileFilterDraft } from '../../lib/use-mobile-filter-draft';
import { useOnDemandList } from '../../lib/use-on-demand-list';

const PAGE_LIMIT = 5;

function generateRandomPassword(length = 12): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  const bytes = new Uint32Array(length);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

export function EmployeesPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, logout, refreshUser } = useAuth();
  const showEmpQuota = !isStandaloneMode(user) && !isSuperAdmin(user) && Boolean(user?.employeeQuotaInfo);
  const isEmpQuotaFull = Boolean(showEmpQuota && user?.employeeQuotaInfo?.isExceeded);
  const isUserQuotaFull = Boolean(!isStandaloneMode(user) && !isSuperAdmin(user) && user?.quotaInfo?.isExceeded);

  const initialSearch = searchParams.get('search') ?? '';
  const [items, setItems] = useState<EmployeeDto[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({ page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 });
  const [search, setSearch] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [filterStatus, setFilterStatus] = useState<'' | EmploymentStatus>(
    (searchParams.get('status') as '' | EmploymentStatus) || '',
  );
  const [filterDeptId, setFilterDeptId] = useState(searchParams.get('dept') ?? '');
  const [filterPosId, setFilterPosId] = useState(searchParams.get('pos') ?? '');
  const [page, setPage] = useState(() => Math.max(1, Number(searchParams.get('page')) || 1));

  const {
    items: departments,
    isLoading: isLoadingDepts,
    ensureLoaded: ensureDepartments,
  } = useOnDemandList(listDepartmentsApi);
  const {
    items: positions,
    isLoading: isLoadingPositions,
    ensureLoaded: ensurePositions,
  } = useOnDemandList(listPositionsApi);
  const {
    items: grades,
    isLoading: isLoadingGrades,
    ensureLoaded: ensureGrades,
  } = useOnDemandList(listGradesApi);
  const {
    items: locations,
    ensureLoaded: ensureLocations,
  } = useOnDemandList(listLocationsApi);
  const {
    items: roles,
    isLoading: isLoadingRoles,
    ensureLoaded: ensureRoles,
  } = useOnDemandList(listRolesApi);

  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useFeedback();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [editing, setEditing] = useState<EmployeeDto | null>(null);
  const [nip, setNip] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [deptId, setDeptId] = useState('');
  const [posId, setPosId] = useState('');
  const [locationIds, setLocationIds] = useState<string[]>([]);
  const [managerId, setManagerId] = useState('');
  const [idUser, setIdUser] = useState('');
  const [joinDate, setJoinDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [tenureYears, setTenureYears] = useState('');
  const [tenureMonths, setTenureMonths] = useState('');
  const [status, setStatus] = useState<EmploymentStatus>('permanent');
  const [isFlexibleHours, setIsFlexibleHours] = useState(false);
  const [createAccount, setCreateAccount] = useState(true);
  const [accountUsername, setAccountUsername] = useState('');
  const [isUsernameDirty, setIsUsernameDirty] = useState(false);
  const [accountPassword, setAccountPassword] = useState('');
  const [sendRandomPasswordEmail, setSendRandomPasswordEmail] = useState(false);
  const [showAccountPassword, setShowAccountPassword] = useState(false);
  const [accountRoleId, setAccountRoleId] = useState('');
  const [roleSyncedFromPos, setRoleSyncedFromPos] = useState(false);
  const [syncRoleFromPosition, setSyncRoleFromPosition] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [modalTab, setModalTab] = useState<'core' | 'personal' | 'history'>('core');
  const [ext, setExt] = useState<EmployeeExtFormState>(INITIAL_EMPLOYEE_EXT);

  const [deleting, setDeleting] = useState<EmployeeDto | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_LIST_PEGAWAI, PermissionActionCode.CREATE);
  const canImportEmployees = hasPermission(user, PermissionSubMenuCode.MENU_LIST_PEGAWAI, PermissionActionCode.IMPORT);
  const canExportEmployees = hasPermission(user, PermissionSubMenuCode.MENU_LIST_PEGAWAI, PermissionActionCode.EXPORT);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_LIST_PEGAWAI, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_LIST_PEGAWAI, PermissionActionCode.DELETE);
  const canReadUsers = hasPermission(user, PermissionSubMenuCode.MENU_LIST_USERS, PermissionActionCode.READ);

  useEffect(() => {
    document.title = `${t.hrMod.employeesTitle} | ${t.common.appName}`;
  }, [t.hrMod.employeesTitle, t.common.appName]);

  useEffect(() => {
    if (search === debouncedSearch) return;
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search, debouncedSearch]);

  useEffect(() => {
    syncUrlSearchParams(searchParams, setSearchParams, {
      search: debouncedSearch,
      status: filterStatus,
      dept: filterDeptId,
      pos: filterPosId,
      page,
    });
  }, [debouncedSearch, filterStatus, filterDeptId, filterPosId, page, searchParams, setSearchParams]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await listEmployeesApi({
        page,
        limit: PAGE_LIMIT,
        search: debouncedSearch,
        departmentId: filterDeptId,
        positionId: filterPosId,
        employmentStatus: filterStatus,
      });
      setItems(res.items);
      setPagination(res.pagination);
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, filterDeptId, filterPosId, filterStatus, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const ensureMastersLoaded = useCallback(async () => {
    // Master data dropdown (dept, jabatan, lokasi, role) dimuat on-demand saat Select dibuka.
    if (!accountRoleId && roles.length > 0) {
      const defaultUserRole = roles.find((role) => role.name.toLowerCase() === 'user') ?? roles[0];
      if (defaultUserRole) setAccountRoleId(defaultUserRole.id);
    }
  }, [accountRoleId, roles]);

  const _openModal = (item?: EmployeeDto) => {
    setModalError(null);
    setModalTab('core');
    if (item) {
      setEditing(item);
      setNip(item.employeeNumber);
      setFullName(item.fullName);
      setEmail(item.email ?? '');
      setPhone(item.phone ?? '');
      setDeptId(item.departmentId ?? '');
      setPosId(item.positionId ?? '');
      const mergedLocs =
        item.locationIds && item.locationIds.length > 0
          ? item.locationIds
          : item.locationId
            ? [item.locationId]
            : [];
      setLocationIds(mergedLocs);
      setManagerId(item.managerId ?? '');
      setIdUser(item.idUser ?? '');
      setJoinDate(item.joinDate);
      if (typeof item.workTenureMonths === 'number' && item.workTenureMonths >= 0) {
        setTenureYears(String(Math.floor(item.workTenureMonths / 12)));
        setTenureMonths(String(item.workTenureMonths % 12));
      } else {
        setTenureYears('');
        setTenureMonths('');
      }
      setStatus(item.employmentStatus);
      setIsFlexibleHours(Boolean(item.isFlexibleHours));
      setCreateAccount(false);
      setSendRandomPasswordEmail(false);
      setExt({
        nikKtp: item.nikKtp ?? '',
        gender: item.gender ?? '',
        birthPlace: item.birthPlace ?? '',
        birthDate: item.birthDate ?? '',
        gradeId: item.gradeId ?? '',
        rankGrade: item.rankGrade ?? '',
        educationLevel: item.educationLevel ?? '',
        educationMajor: item.educationMajor ?? '',
        motherName: item.motherName ?? '',
        bloodType: item.bloodType ?? '',
        street: item.addressDetail?.street ?? '',
        rt: item.addressDetail?.rt ?? '',
        rw: item.addressDetail?.rw ?? '',
        provinceCode: item.addressDetail?.provinceCode ?? '',
        provinceName: item.addressDetail?.provinceName ?? '',
        regencyCode: item.addressDetail?.regencyCode ?? '',
        regencyName: item.addressDetail?.regencyName ?? '',
        districtCode: item.addressDetail?.districtCode ?? '',
        villageCode: item.addressDetail?.villageCode ?? '',
        village: item.addressDetail?.village ?? '',
        district: item.addressDetail?.district ?? '',
        postalCode: item.addressDetail?.postalCode ?? '',
        contractDate: item.contractDate ?? '',
        honorDate: item.honorDate ?? '',
        capegDate: item.capegDate ?? '',
        permanentDate: item.permanentDate ?? '',
        bankAccountNumber: item.bankAccountNumber ?? '',
        maritalTaxStatus: item.maritalTaxStatus ?? '',
      });
    } else {
      if (isUserQuotaFull) {
        notify.warning(t.hrMod.userQuotaFullCreateHint);
      }
      setEditing(null);
      setNip('');
      setFullName('');
      setEmail('');
      setPhone('');
      setDeptId('');
      setPosId('');
      setLocationIds([]);
      setManagerId('');
      setIdUser('');
      setJoinDate(new Date().toISOString().slice(0, 10));
      setTenureYears('');
      setTenureMonths('');
      setStatus('permanent');
      setIsFlexibleHours(false);
      setCreateAccount(!isUserQuotaFull);
      setAccountUsername('');
      setIsUsernameDirty(false);
      setAccountPassword('');
      setSendRandomPasswordEmail(false);
      setShowAccountPassword(false);
      setRoleSyncedFromPos(false);
      setSyncRoleFromPosition(true);
      setExt(INITIAL_EMPLOYEE_EXT);
      const defaultUserRole = roles.find((role) => role.name.toLowerCase() === 'user') ?? roles[0];
      setAccountRoleId(defaultUserRole?.id ?? '');
    }
    setIsModalOpen(true);
    void ensureMastersLoaded();
  };

  const handlePositionChange = (nextPosId: string) => {
    setPosId(nextPosId);
    const matchedPos = positions.find((p) => p._id === nextPosId);
    if (matchedPos?.gradeId) {
      setExt((prev) =>
        prev.gradeId && editing
          ? prev
          : {
              ...prev,
              gradeId: matchedPos.gradeId ?? '',
              rankGrade: matchedPos.grade?.name ?? prev.rankGrade,
            }
      );
    }
    if (matchedPos?.defaultRoleId) {
      setAccountRoleId(matchedPos.defaultRoleId);
      setRoleSyncedFromPos(true);
    } else {
      setRoleSyncedFromPos(false);
    }
  };

  void _openModal;

  const handleNipChange = (value: string) => {
    setNip(value);
    if (!editing && !isUsernameDirty) {
      setAccountUsername(value.trim().toLowerCase());
    }
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!deptId || !posId) {
      setModalError('Departemen dan Jabatan wajib dipilih.');
      setModalTab('core');
      return;
    }
    if (!editing && createAccount && sendRandomPasswordEmail && !email.trim()) {
      setModalError('Email pegawai wajib diisi jika memilih kirim password acak ke email.');
      setModalTab('core');
      return;
    }
    setIsSaving(true);
    setFeedback(null);
    setModalError(null);
    try {
      const hasTenureInput = tenureYears.trim() !== '' || tenureMonths.trim() !== '';
      const computedTenureMonths = hasTenureInput
        ? Math.max(0, Math.min(960, (Number(tenureYears) || 0) * 12 + (Number(tenureMonths) || 0)))
        : null;
      const basePayload = {
        employeeNumber: nip.trim(),
        fullName: fullName.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        departmentId: deptId,
        positionId: posId,
        locationId: locationIds[0] ?? null,
        locationIds,
        managerId: managerId || null,
        joinDate,
        workTenureMonths: computedTenureMonths,
        employmentStatus: status,
        isFlexibleHours,
        ...buildEmployeeExtendedPayload(ext),
      };
      if (editing) {
        await updateEmployeeApi(editing.id, { ...basePayload, idUser: idUser || null });
        setFeedback({ variant: 'success', message: t.hrMod.employeeSaved });
      } else if (createAccount) {
        const created = await createEmployeeApi({
          ...basePayload,
          createAccount: {
            username: accountUsername.trim().toLowerCase(),
            password: accountPassword,
            idRole: accountRoleId || undefined,
            sendRandomPasswordEmail,
          },
        });
        if (sendRandomPasswordEmail) {
          if (created.emailSent) {
            setFeedback({
              variant: 'success',
              message: `${t.hrMod.employeeSaved} Password acak telah dikirim ke email pegawai.`,
            });
          } else {
            notify.warning(
              `Pegawai & akun dibuat dengan password default (gagal kirim email: ${created.emailError ?? 'SMTP tidak tersedia'}).`
            );
            setFeedback({ variant: 'success', message: t.hrMod.employeeSaved });
          }
        } else {
          setFeedback({ variant: 'success', message: t.hrMod.employeeSaved });
        }
      } else {
        await createEmployeeApi({
          ...basePayload,
          idUser: idUser || null,
          syncRoleFromPosition: Boolean(idUser && syncRoleFromPosition),
        });
        setFeedback({ variant: 'success', message: t.hrMod.employeeSaved });
      }
      setIsModalOpen(false);
      await loadData();
      void refreshUser();
    } catch (error) {
      const msg = extractApiErrorMessage(error, t.errors.unexpected, t.errors.network);
      setModalError(msg);
      notify.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleEmployeeActive = async (item: EmployeeDto) => {
    if (!canUpdate) return;
    const nextStatus: EmploymentStatus = item.employmentStatus === 'inactive' ? 'permanent' : 'inactive';
    try {
      await updateEmployeeApi(item.id, { employmentStatus: nextStatus });
      setFeedback({ variant: 'success', message: t.hrMod.employeeSaved });
      await loadData();
      void refreshUser();
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await deleteEmployeeApi(deleting.id);
      setDeleting(null);
      setFeedback({ variant: 'success', message: t.hrMod.employeeDeleted });
      await loadData();
      void refreshUser();
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setIsDeleting(false);
    }
  };

  const [isExporting, setIsExporting] = useState(false);
  const [confirmExportOpen, setConfirmExportOpen] = useState(false);

  const handleExportEmployeesExcel = async () => {
    if (isExporting) return;
    setConfirmExportOpen(false);
    setIsExporting(true);
    const toastId = notify.loading('Menyiapkan export Excel pegawai via worker...');
    try {
      const started = await exportEmployeesExcelApi({
        search,
        departmentId: filterDeptId,
        positionId: filterPosId,
        employmentStatus: filterStatus,
      });
      const doneState = await pollAsyncJobUntilDone(
        started.jobId,
        (job) => notify.progress(toastId, job.message, job.progress),
        ['completed']
      );
      const fileName =
        (doneState.result?.fileName as string | undefined) ??
        `daftar-pegawai-${new Date().toISOString().slice(0, 10)}.xlsx`;
      await downloadJobFileApi(started.jobId, fileName);
      notify.update(toastId, 'success', 'File Excel daftar pegawai berhasil diunduh.');
    } catch (error) {
      notify.update(
        toastId,
        'error',
        extractApiErrorMessage(error, t.errors.unexpected, t.errors.network)
      );
    } finally {
      setIsExporting(false);
    }
  };

  const statusLabel = (s: EmploymentStatus) =>
    s === 'permanent'
      ? t.hrMod.statusPermanent
      : s === 'contract'
        ? t.hrMod.statusContract
        : s === 'intern'
          ? t.hrMod.statusIntern
          : s === 'honor'
            ? 'Honor'
            : s === 'capeg'
              ? 'Capeg'
              : s === 'director'
                ? 'Direksi'
                : t.hrMod.statusInactive;

  const appliedEmpFilters = useMemo(
    () => ({ filterDeptId, filterPosId, filterStatus }),
    [filterDeptId, filterPosId, filterStatus]
  );

  const {
    draft: draftEmpFilters,
    setDraft: setDraftEmpFilters,
    openMobileFilters,
    applyMobileFilters,
  } = useMobileFilterDraft(appliedEmpFilters, (next) => {
    setFilterDeptId(next.filterDeptId);
    setFilterPosId(next.filterPosId);
    setFilterStatus(next.filterStatus);
    setPage(1);
  });

  const activeEmpFilterCount =
    (filterDeptId ? 1 : 0) + (filterPosId ? 1 : 0) + (filterStatus ? 1 : 0);

  const resetEmpFilters = () => {
    setSearch('');
    setFilterDeptId('');
    setFilterPosId('');
    setFilterStatus('');
    setPage(1);
  };

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={t.hrMod.employeesTitle}
          subtitle={t.hrMod.employeesSubtitle}
          action={
            <div className="flex flex-wrap items-center gap-2">
              {canExportEmployees ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setConfirmExportOpen(true)}
                  isLoading={isExporting}
                  className="h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Export Excel</span>
                </Button>
              ) : null}
              {canImportEmployees ? (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => navigate('/employees/import')}
                  disabled={isEmpQuotaFull}
                  className="h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm"
                >
                  <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                  <span>Import Excel</span>
                </Button>
              ) : null}
              {canCreate ? (
                <Button
                  onClick={() => navigate('/employees/new')}
                  disabled={isEmpQuotaFull}
                  className="h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{t.hrMod.addEmployee}</span>
                </Button>
              ) : null}
            </div>
          }
        />

        {showEmpQuota && user?.employeeQuotaInfo ? (
          <QuotaMeter
            quotaInfo={user.employeeQuotaInfo}
            variant="banner"
            title={t.users.empQuotaTitle}
            hint={t.users.empQuotaActiveOnlyHint}
            hideUnlimitedLabel
            fullMessage={t.users.empQuotaFull}
            exceededMessage={t.users.empQuotaExceeded}
          />
        ) : null}

        {feedback ? <AlertBanner variant={feedback.variant} message={feedback.message} /> : null}

        <Card padding="none" className="overflow-hidden">
          <ResponsiveFilterBar
            activeFilterCount={activeEmpFilterCount}
            onOpenMobileFilters={openMobileFilters}
            onApplyMobileFilters={applyMobileFilters}
            onResetFilters={resetEmpFilters}
            modalTitle="Filter Pegawai"
            search={
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder={t.users.searchPlaceholder}
                clearLabel={t.common.clear}
              />
            }
            renderFilters={() => (
              <>
                <Select
                  value={draftEmpFilters.filterDeptId}
                  onChange={(val) => {
                    let nextPos = draftEmpFilters.filterPosId;
                    if (val && nextPos) {
                      const matched = positions.find((p) => p._id === nextPos);
                      if (matched && matched.departmentId !== val) {
                        nextPos = '';
                      }
                    }
                    setDraftEmpFilters((prev) => ({
                      ...prev,
                      filterDeptId: val,
                      filterPosId: nextPos,
                    }));
                  }}
                  isSearchable
                  isLoading={isLoadingDepts}
                  onMenuOpen={() => void ensureDepartments()}
                  ariaLabel={t.hrMod.departmentLabel}
                  options={[
                    { value: '', label: '— Semua Departemen —' },
                    ...departments.map((d) => ({ value: d._id, label: d.name })),
                  ]}
                  className="w-full"
                />
                <Select
                  value={draftEmpFilters.filterPosId}
                  onChange={(val) =>
                    setDraftEmpFilters((prev) => ({ ...prev, filterPosId: val }))
                  }
                  isSearchable
                  isLoading={isLoadingPositions}
                  onMenuOpen={() => void ensurePositions()}
                  ariaLabel={t.hrMod.positionLabel}
                  options={[
                    { value: '', label: '— Semua Jabatan —' },
                    ...(draftEmpFilters.filterDeptId
                      ? positions.filter((p) => p.departmentId === draftEmpFilters.filterDeptId)
                      : positions
                    ).map((p) => ({ value: p._id, label: p.name })),
                  ]}
                  className="w-full"
                />
                <Select
                  value={draftEmpFilters.filterStatus}
                  onChange={(val) =>
                    setDraftEmpFilters((prev) => ({
                      ...prev,
                      filterStatus: val as '' | EmploymentStatus,
                    }))
                  }
                  ariaLabel={t.hrMod.statusLabel}
                  options={[
                    { value: '', label: t.users.filterStatus },
                    { value: 'permanent', label: t.hrMod.statusPermanent },
                    { value: 'contract', label: t.hrMod.statusContract },
                    { value: 'capeg', label: 'Capeg' },
                    { value: 'honor', label: 'Honor' },
                    { value: 'director', label: 'Direksi' },
                    { value: 'intern', label: t.hrMod.statusIntern },
                    { value: 'inactive', label: t.hrMod.statusInactive },
                  ]}
                  className="w-full"
                />
              </>
            )}
          />

          {isLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14 w-full" />)}
            </div>
          ) : items.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={<Briefcase className="h-5 w-5" />} title={t.hrMod.employeesEmpty} description={t.hrMod.employeesSubtitle} />
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                    <tr>
                      <th className="px-6 py-3.5">{t.hrMod.nipLabel}</th>
                      <th className="px-6 py-3.5">{t.hrMod.fullNameLabel}</th>
                      <th className="px-6 py-3.5">{t.hrMod.departmentLabel}</th>
                      <th className="px-6 py-3.5">{t.hrMod.positionLabel}</th>
                      <th className="px-6 py-3.5">{t.hrMod.statusLabel}</th>
                      <th className="px-6 py-3.5 text-right">{t.common.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-white">
                    {items.map((item) => (
                      <tr key={item.id} className="hover:bg-surface/40">
                        <td className="px-6 py-4"><Badge variant="neutral" className="tabular-nums">{item.employeeNumber}</Badge></td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-neutral">{item.fullName}</p>
                          {item.user || item.email ? (
                            <p className="text-xs text-neutral/60">
                              {item.user ? `@${item.user.username}` : item.email}
                            </p>
                          ) : null}
                        </td>
                        <td className="px-6 py-4 text-xs text-neutral/75">{item.department?.name ?? '—'}</td>
                        <td className="px-6 py-4 text-xs text-neutral/75">
                          <div>{item.position?.name ?? '—'}</div>
                          <div className="text-[11px] text-neutral/55">
                            Masa kerja: {formatWorkTenure(item.workTenureMonths, item.joinDate)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2.5">
                            {canUpdate ? (
                              <Switch
                                id={`emp-status-${item.id}`}
                                checked={item.employmentStatus !== 'inactive'}
                                onChange={() => void handleToggleEmployeeActive(item)}
                              />
                            ) : null}
                            <Badge variant={item.employmentStatus === 'inactive' ? 'neutral' : 'tertiary'}>
                              {statusLabel(item.employmentStatus)}
                            </Badge>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                navigate(`/employees/${item.id}`, {
                                  state: buildReturnState(location, 'Kembali ke Daftar Pegawai'),
                                })
                              }
                              title={canUpdate ? 'Detail / Edit' : 'Detail'}
                              aria-label={`${canUpdate ? 'Detail / Edit' : 'Detail'} ${item.fullName}`}
                              className="h-8 w-8 p-0 text-primary hover:bg-primary/10"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </Button>
                            {item.idUser && canReadUsers ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  navigate(`/users/${item.idUser}`, {
                                    state: buildReturnState(location, 'Kembali ke Daftar Pegawai'),
                                  })
                                }
                                title="Atur Akun User"
                                aria-label={`Atur Akun User ${item.fullName}`}
                                className="h-8 w-8 p-0 text-secondary hover:bg-secondary/10"
                              >
                                <UserCog className="h-4 w-4" aria-hidden="true" />
                              </Button>
                            ) : null}
                            {canDelete ? (
                              <Button variant="ghost" onClick={() => setDeleting(item)} className="h-8 w-8 p-0 text-danger hover:bg-danger/10">
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </Button>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                total={pagination.total}
                limit={pagination.limit}
                summaryText={t.users.paginationSummary
                  .replace('{from}', String(pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1))
                  .replace('{to}', String(Math.min(pagination.page * pagination.limit, pagination.total)))
                  .replace('{total}', String(pagination.total))}
                prevLabel={t.common.previous}
                nextLabel={t.common.next}
                onPageChange={setPage}
              />
            </>
          )}
        </Card>
      </div>

      <Modal isOpen={isModalOpen} title={editing ? t.hrMod.editEmployee : t.hrMod.addEmployee} size="lg" onClose={() => setIsModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          {modalError ? (
            <AlertBanner variant="error" message={modalError} />
          ) : null}
          <Tabs
            variant="segmented"
            activeId={modalTab}
            onChange={(id) => setModalTab(id as 'core' | 'personal' | 'history')}
            items={[
              { id: 'core', label: 'Kepegawaian' },
              { id: 'personal', label: 'Data Pribadi & Alamat' },
              { id: 'history', label: 'Riwayat & Rekening' },
            ]}
          />
          {modalTab === 'personal' ? (
            <div className="animate-card-enter grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="emp-nik-ktp" label="NIK KTP">
                <Input id="emp-nik-ktp" value={ext.nikKtp} onChange={(e) => setExt((p) => ({ ...p, nikKtp: e.target.value }))} />
              </FormField>
              <FormField id="emp-gender" label="Jenis Kelamin">
                <Select
                  id="emp-gender"
                  value={ext.gender}
                  onChange={(val) => setExt((p) => ({ ...p, gender: val as '' | 'male' | 'female' }))}
                  options={[
                    { value: '', label: '— Pilih —' },
                    { value: 'male', label: 'Laki - laki' },
                    { value: 'female', label: 'Perempuan' },
                  ]}
                />
              </FormField>
              <FormField id="emp-birth-place" label="Tempat Lahir">
                <Input id="emp-birth-place" value={ext.birthPlace} onChange={(e) => setExt((p) => ({ ...p, birthPlace: e.target.value }))} />
              </FormField>
              <FormField id="emp-birth-date" label="Tanggal Lahir">
                <DatePicker id="emp-birth-date" value={ext.birthDate} onChange={(val) => setExt((p) => ({ ...p, birthDate: val }))} ariaLabel="Tanggal Lahir" />
              </FormField>
              <FormField id="emp-blood" label="Golongan Darah">
                <Select
                  id="emp-blood"
                  value={ext.bloodType}
                  onChange={(val) => setExt((p) => ({ ...p, bloodType: val }))}
                  options={[
                    { value: '', label: '— Pilih —' },
                    { value: 'A', label: 'A' },
                    { value: 'B', label: 'B' },
                    { value: 'AB', label: 'AB' },
                    { value: 'O', label: 'O' },
                  ]}
                />
              </FormField>
              <FormField id="emp-mother" label="Nama Ibu Kandung">
                <Input id="emp-mother" value={ext.motherName} onChange={(e) => setExt((p) => ({ ...p, motherName: e.target.value }))} />
              </FormField>
              <FormField id="emp-edu" label="Pendidikan Terakhir">
                <Input id="emp-edu" value={ext.educationLevel} onChange={(e) => setExt((p) => ({ ...p, educationLevel: e.target.value }))} placeholder="Contoh: S1, D3, SMA, PASCASARJANA" />
              </FormField>
              <FormField id="emp-major" label="Jurusan">
                <Input id="emp-major" value={ext.educationMajor} onChange={(e) => setExt((p) => ({ ...p, educationMajor: e.target.value }))} />
              </FormField>
              <div className="sm:col-span-2">
                <FormField id="emp-street" label="Alamat (Jalan)">
                  <Input id="emp-street" value={ext.street} onChange={(e) => setExt((p) => ({ ...p, street: e.target.value }))} />
                </FormField>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormField id="emp-rt" label="RT">
                  <Input id="emp-rt" value={ext.rt} onChange={(e) => setExt((p) => ({ ...p, rt: e.target.value }))} />
                </FormField>
                <FormField id="emp-rw" label="RW">
                  <Input id="emp-rw" value={ext.rw} onChange={(e) => setExt((p) => ({ ...p, rw: e.target.value }))} />
                </FormField>
              </div>
              <RegionAddressFields
                idPrefix="emp"
                value={{
                  provinceCode: ext.provinceCode,
                  provinceName: ext.provinceName,
                  regencyCode: ext.regencyCode,
                  regencyName: ext.regencyName,
                  districtCode: ext.districtCode,
                  district: ext.district,
                  villageCode: ext.villageCode,
                  village: ext.village,
                  postalCode: ext.postalCode,
                }}
                onChange={(reg) => setExt((p) => ({ ...p, ...reg }))}
              />
            </div>
          ) : null}

          {modalTab === 'history' ? (
            <div className="animate-card-enter grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="emp-grade" label="Golongan">
                <Select
                  id="emp-grade"
                  value={ext.gradeId}
                  onChange={(val) => {
                    const selected = grades.find((g) => g._id === val);
                    setExt((p) => ({
                      ...p,
                      gradeId: val,
                      rankGrade: selected ? selected.name : val ? p.rankGrade : '',
                    }));
                  }}
                  isSearchable
                  isLoading={isLoadingGrades}
                  onMenuOpen={() => void ensureGrades()}
                  options={[
                    { value: '', label: '— Pilih Golongan —' },
                    ...(grades.length > 0
                      ? grades
                          .filter((g) => g.isActive || g._id === ext.gradeId)
                          .map((g) => ({ value: g._id, label: g.name }))
                      : editing?.grade
                        ? [{ value: editing.grade.id, label: editing.grade.name }]
                        : []),
                  ]}
                />
              </FormField>
              <FormField id="emp-kw" label="Status KW / TKW">
                <Input id="emp-kw" value={ext.maritalTaxStatus} onChange={(e) => setExt((p) => ({ ...p, maritalTaxStatus: e.target.value }))} placeholder="Contoh: K/2, T/K" />
              </FormField>
              <FormField id="emp-bank" label="Nomor Rekening">
                <Input id="emp-bank" value={ext.bankAccountNumber} onChange={(e) => setExt((p) => ({ ...p, bankAccountNumber: e.target.value }))} />
              </FormField>
              <FormField id="emp-tgl-kontrak" label="Tanggal Kontrak">
                <DatePicker id="emp-tgl-kontrak" value={ext.contractDate} onChange={(val) => setExt((p) => ({ ...p, contractDate: val }))} ariaLabel="Tanggal Kontrak" />
              </FormField>
              <FormField id="emp-tgl-honor" label="Tanggal Honor">
                <DatePicker id="emp-tgl-honor" value={ext.honorDate} onChange={(val) => setExt((p) => ({ ...p, honorDate: val }))} ariaLabel="Tanggal Honor" />
              </FormField>
              <FormField id="emp-tgl-capeg" label="Tanggal Capeg">
                <DatePicker id="emp-tgl-capeg" value={ext.capegDate} onChange={(val) => setExt((p) => ({ ...p, capegDate: val }))} ariaLabel="Tanggal Capeg" />
              </FormField>
              <FormField id="emp-tgl-pegawai" label="Tanggal Pegawai Tetap">
                <DatePicker id="emp-tgl-pegawai" value={ext.permanentDate} onChange={(val) => setExt((p) => ({ ...p, permanentDate: val }))} ariaLabel="Tanggal Pegawai Tetap" />
              </FormField>
            </div>
          ) : null}

          <div className={modalTab === 'core' ? 'space-y-4' : 'hidden'}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="emp-nip" label={t.hrMod.nipLabel} required>
              <Input id="emp-nip" value={nip} onChange={(e) => handleNipChange(e.target.value)} required />
            </FormField>
            <FormField id="emp-name" label={t.hrMod.fullNameLabel} required>
              <Input id="emp-name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </FormField>
            <FormField id="emp-email" label="Email" required={!editing && createAccount && sendRandomPasswordEmail}>
              <Input id="emp-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required={!editing && createAccount && sendRandomPasswordEmail} />
            </FormField>
            <FormField id="emp-phone" label={t.hrMod.phone}>
              <Input id="emp-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            </FormField>
            <FormField id="emp-dept" label={t.hrMod.departmentLabel} required>
              <Select id="emp-dept" value={deptId} onChange={setDeptId} isSearchable isLoading={isLoadingDepts} onMenuOpen={() => void ensureDepartments()} options={[{ value: '', label: '— Pilih Departemen —' }, ...departments.map((d) => ({ value: d._id, label: d.name }))]} />
            </FormField>
            <FormField id="emp-pos" label={t.hrMod.positionLabel} required>
              <Select id="emp-pos" value={posId} onChange={handlePositionChange} isSearchable isLoading={isLoadingPositions} onMenuOpen={() => void ensurePositions()} options={[{ value: '', label: '— Pilih Jabatan —' }, ...positions.map((p) => ({ value: p._id, label: p.defaultRole ? `${p.name} (Role: ${p.defaultRole.name})` : p.name }))]} />
            </FormField>
            <FormField id="emp-join" label={t.hrMod.joinDateLabel} required>
              <DatePicker id="emp-join" value={joinDate} onChange={setJoinDate} ariaLabel={t.hrMod.joinDateLabel} />
            </FormField>
            <FormField id="emp-tenure-years" label="Lama Masa Kerja (Opsional)">
              <div className="grid grid-cols-2 gap-2">
                <Input
                  id="emp-tenure-years"
                  type="number"
                  min={0}
                  max={80}
                  value={tenureYears}
                  onChange={(e) => setTenureYears(e.target.value)}
                  placeholder="Tahun (mis. 3)"
                />
                <Input
                  id="emp-tenure-months"
                  type="number"
                  min={0}
                  max={11}
                  value={tenureMonths}
                  onChange={(e) => setTenureMonths(e.target.value)}
                  placeholder="Bulan (0-11)"
                />
              </div>
            </FormField>
            <FormField id="emp-status" label={t.hrMod.statusLabel} required>
              <Select
                id="emp-status"
                value={status}
                onChange={(val) => setStatus(val as EmploymentStatus)}
                options={[
                  { value: 'permanent', label: t.hrMod.statusPermanent },
                  { value: 'contract', label: t.hrMod.statusContract },
                  { value: 'capeg', label: 'Capeg' },
                  { value: 'honor', label: 'Honor' },
                  { value: 'director', label: 'Direksi' },
                  { value: 'intern', label: t.hrMod.statusIntern },
                  { value: 'inactive', label: t.hrMod.statusInactive },
                ]}
              />
            </FormField>
            <div className="sm:col-span-2">
              <FormField id="emp-manager" label="Atasan Langsung (Leader)">
                <AsyncSelect
                  id="emp-manager"
                  value={managerId}
                  staticPrefixOptions={[{ value: '', label: '— Tidak Ada Atasan —' }]}
                  onChange={(val) => setManagerId(val)}
                  loadOptions={(p) =>
                    loadEmployeeSelectOptions(p, {
                      excludeId: editing?.id,
                    })
                  }
                  reloadKey={editing?.id ?? (isModalOpen ? 'new' : 'closed')}
                  placeholder="Pilih atasan (khusus Leader)..."
                />
              </FormField>
            </div>
            <div className="sm:col-span-2">
              <Switch
                id="emp-flexible"
                checked={isFlexibleHours}
                onChange={setIsFlexibleHours}
                label="Jam Kerja Fleksibel (bebas dari aturan keterlambatan jam masuk)"
              />
            </div>
            <div className="sm:col-span-2">
              <FormField id="emp-loc" label={t.hrMod.locationLabel}>
                <MultiSelect
                  id="emp-loc"
                  values={locationIds}
                  onChange={setLocationIds}
                  onMenuOpen={() => void ensureLocations()}
                  options={locations.map((loc) => ({ value: loc._id, label: loc.name }))}
                  placeholder="Pilih lokasi kerja..."
                />
              </FormField>
            </div>
          </div>

          {editing && status === 'inactive' && editing.idUser ? (
            <AlertBanner variant="info" message={t.hrMod.inactiveWillDisableUser} />
          ) : null}

          {!editing ? (
            <div className="space-y-3 rounded-2xl border border-border bg-surface/60 p-4 transition-all duration-200 ease-out">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-neutral">Akun Login Pegawai</p>
                    <p className="text-xs text-neutral/65">Pilih buat akun baru atau tautkan ke akun user yang sudah ada.</p>
                  </div>
                </div>
                <Tabs
                  variant="segmented"
                  activeId={createAccount ? 'new' : 'existing'}
                  onChange={(mode) => setCreateAccount(mode === 'new')}
                  items={[
                    { id: 'new', label: 'Buat Akun Baru' },
                    { id: 'existing', label: 'Pilih User Tersedia' },
                  ]}
                />
              </div>

              {createAccount && isUserQuotaFull ? (
                <AlertBanner variant="info" message={t.hrMod.userQuotaFullCreateHint} />
              ) : null}

              {createAccount ? (
                <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                  <FormField id="emp-acc-username" label={t.hrMod.accountUsernameLabel} required>
                    <Input
                      id="emp-acc-username"
                      value={accountUsername}
                      onChange={(e) => {
                        setIsUsernameDirty(true);
                        setAccountUsername(e.target.value);
                      }}
                      required={createAccount}
                      minLength={3}
                    />
                  </FormField>
                  <FormField id="emp-acc-role" label={t.hrMod.accountRoleLabel} required>
                    <Select
                      id="emp-acc-role"
                      value={accountRoleId}
                      onChange={(val) => {
                        setAccountRoleId(val);
                        setRoleSyncedFromPos(false);
                      }}
                      isSearchable
                      isLoading={isLoadingRoles}
                      onMenuOpen={() => void ensureRoles()}
                      options={roles.map((r) => ({ value: r.id, label: r.name }))}
                    />
                    {roleSyncedFromPos ? (
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                        Otomatis dari jabatan (dapat diubah)
                      </p>
                    ) : null}
                  </FormField>
                  <div className="sm:col-span-2 space-y-3">
                    <div className="rounded-xl border border-border bg-card/70 p-3">
                      <Checkbox
                        id="emp-send-random-email"
                        checked={sendRandomPasswordEmail}
                        onChange={(e) => setSendRandomPasswordEmail(e.target.checked)}
                        label="Kirim password acak langsung ke email"
                      />
                      <p className="mt-1 pl-6 text-xs text-neutral/65">
                        Jika pengiriman email gagal, password default di bawah akan digunakan sebagai fallback.
                      </p>
                    </div>
                    <FormField
                      id="emp-acc-password"
                      label={
                        sendRandomPasswordEmail
                          ? 'Password Default (Fallback jika email gagal)'
                          : t.hrMod.accountPasswordLabel
                      }
                      required
                    >
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <Input
                            id="emp-acc-password"
                            type={showAccountPassword ? 'text' : 'password'}
                            value={accountPassword}
                            onChange={(e) => setAccountPassword(e.target.value)}
                            required={createAccount}
                            minLength={6}
                            className="pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowAccountPassword((prev) => !prev)}
                            aria-label={showAccountPassword ? t.auth.login.hidePassword : t.auth.login.showPassword}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-neutral/55 hover:bg-surface hover:text-neutral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                          >
                            {showAccountPassword ? (
                              <EyeOff className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setAccountPassword(generateRandomPassword());
                            setShowAccountPassword(true);
                          }}
                          className="h-11 shrink-0"
                        >
                          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.hrMod.generatePassword}</span>
                        </Button>
                      </div>
                    </FormField>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 pt-1">
                  <FormField id="emp-user" label={t.hrMod.linkedUserLabel}>
                    <AsyncSelect
                      id="emp-user"
                      value={idUser}
                      staticPrefixOptions={[{ value: '', label: '— Tidak Tertaut —' }]}
                      onChange={(val) => setIdUser(val)}
                      loadOptions={(p) => loadUserSelectOptions(p, { unlinkedOnly: true })}
                      reloadKey={isModalOpen ? 'new' : 'closed'}
                      placeholder="Cari user..."
                    />
                  </FormField>
                  {idUser ? (
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral/80">
                      <input
                        type="checkbox"
                        checked={syncRoleFromPosition}
                        onChange={(e) => setSyncRoleFromPosition(e.target.checked)}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary/40"
                      />
                      <span>Sinkronkan Role user sesuai Role Default Jabatan (jika tersedia)</span>
                    </label>
                  ) : null}
                </div>
              )}
            </div>
          ) : null}
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)} disabled={isSaving}>{t.common.cancel}</Button>
            <Button type="submit" isLoading={isSaving} loadingText={t.common.saving}>{t.common.save}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleting)}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" />}
        title="Hapus Data Pegawai?"
        description={`Menghapus ${deleting?.fullName ?? ''} (${deleting?.employeeNumber ?? ''}) akan menghapus permanen kontrak, dokumen, onboarding, jadwal kenaikan jabatan, struktur gaji, serta data cuti, lembur, WFA, SPPD, shift, dan log absensi. Akun user tertaut (jika ada) akan dinonaktifkan, atasan bawahan dilepas, dan riwayat payroll yang sudah dibayar tetap dipertahankan.`}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
      <ConfirmDialog
        isOpen={confirmExportOpen}
        variant="primary"
        title="Export Data Pegawai?"
        description="Data pegawai sesuai filter aktif akan diekspor ke file Excel (.xlsx) melalui worker."
        confirmLabel="Export Excel"
        cancelLabel={t.common.cancel}
        isLoading={isExporting}
        onConfirm={() => void handleExportEmployeesExcel()}
        onCancel={() => setConfirmExportOpen(false)}
      />
    </DashboardLayout>
  );
}
