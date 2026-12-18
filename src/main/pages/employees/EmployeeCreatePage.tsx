import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Plus,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { filterMasterByOrgLinks, filterPositionsByDepartment } from '../../lib/master-data-filter';
import {
  AsyncSelect,
  Badge,
  Button,
  Card,
  Checkbox,
  DatePicker,
  Input,
  MultiSelect,
  Select,
  Switch,
} from '../../components/atoms';
import {
  AlertBanner,
  FormField,
  PageHeader,
  QuotaMeter,
  RegionAddressFields,
  Tabs,
} from '../../components/molecules';
import { Modal } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { useAuth } from '../../features/auth/auth.context';
import {
  buildEmployeeExtendedPayload,
  INITIAL_EMPLOYEE_EXT,
  type EmployeeExtFormState,
} from '../../features/employees/employee-form.helper';
import { createEmployeeApi } from '../../features/employees/employees.api';
import type { EmploymentStatus } from '../../features/employees/employees.schema';
import { listRolesApi } from '../../features/roles/roles.api';
import {
  listDepartmentsApi,
  listGradesApi,
  listLocationsApi,
  listPositionsApi,
} from '../../features/settings/settings.api';
import { loadEmployeeSelectOptions, loadUserSelectOptions } from '../../lib/async-options';
import { extractApiErrorMessage } from '../../lib/error';
import { isStandaloneMode, isSuperAdmin } from '../../lib/rbac';
import { notify } from '../../lib/toast';
import { useOnDemandList } from '../../lib/use-on-demand-list';

function generateRandomPassword(length = 12): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  const bytes = new Uint32Array(length);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

function buildUsernameFromFullName(fullName: string): string {
  return fullName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '');
}

interface EmployeeEntryDraft {
  localId: string;
  activeTab: 'core' | 'personal' | 'history';
  nip: string;
  fullName: string;
  email: string;
  phone: string;
  deptId: string;
  posId: string;
  locationIds: string[];
  managerId: string;
  joinDate: string;
  tenureYears: string;
  tenureMonths: string;
  status: EmploymentStatus;
  isFlexibleHours: boolean;
  createAccount: boolean;
  accountUsername: string;
  isUsernameDirty: boolean;
  accountPassword: string;
  showAccountPassword: boolean;
  sendRandomPasswordEmail: boolean;
  accountRoleId: string;
  roleSyncedFromPos: boolean;
  idUser: string;
  syncRoleFromPosition: boolean;
  ext: EmployeeExtFormState;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
  statusMessage?: string;
}

function createEmptyEmployeeEntry(defaultCreateAccount: boolean): EmployeeEntryDraft {
  return {
    localId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    activeTab: 'core',
    nip: '',
    fullName: '',
    email: '',
    phone: '',
    deptId: '',
    posId: '',
    locationIds: [],
    managerId: '',
    joinDate: new Date().toISOString().slice(0, 10),
    tenureYears: '',
    tenureMonths: '',
    status: 'permanent',
    isFlexibleHours: false,
    createAccount: defaultCreateAccount,
    accountUsername: '',
    isUsernameDirty: false,
    accountPassword: '',
    showAccountPassword: false,
    sendRandomPasswordEmail: false,
    accountRoleId: '',
    roleSyncedFromPos: false,
    idUser: '',
    syncRoleFromPosition: false,
    ext: { ...INITIAL_EMPLOYEE_EXT },
    saveStatus: 'idle',
  };
}

export function EmployeeCreatePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { user, logout, refreshUser } = useAuth();

  const showLimitedEmpQuota =
    !isStandaloneMode(user) &&
    !isSuperAdmin(user) &&
    Boolean(user?.employeeQuotaInfo) &&
    user?.employeeQuotaInfo?.limit !== null;
  const isEmpQuotaFull = Boolean(showLimitedEmpQuota && user?.employeeQuotaInfo?.isExceeded);
  const isUserQuotaFull = Boolean(
    !isStandaloneMode(user) && !isSuperAdmin(user) && user?.quotaInfo?.isExceeded
  );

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
  const { items: locations, ensureLoaded: ensureLocations } = useOnDemandList(listLocationsApi);
  const {
    items: roles,
    isLoading: isLoadingRoles,
    ensureLoaded: ensureRoles,
  } = useOnDemandList(listRolesApi);

  const [useDefaultPassword, setUseDefaultPassword] = useState(false);
  const [defaultRoleId, setDefaultRoleId] = useState('');
  const [defaultPassword, setDefaultPassword] = useState('');
  const [showDefaultPassword, setShowDefaultPassword] = useState(false);
  const [entries, setEntries] = useState<EmployeeEntryDraft[]>(() => [
    createEmptyEmployeeEntry(!isUserQuotaFull),
  ]);
  const [detailEntryId, setDetailEntryId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pageFeedback, setPageFeedback] = useState<{
    variant: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  useEffect(() => {
    document.title = `${t.hrMod.addEmployee} · ${t.hrMod.employeesTitle}`;
  }, [t.hrMod.addEmployee, t.hrMod.employeesTitle]);

  useEffect(() => {
    void ensureDepartments();
    void ensurePositions();
  }, [ensureDepartments, ensurePositions]);

  const detailEntry = entries.find((e) => e.localId === detailEntryId) ?? null;

  const updateEntry = (localId: string, patch: Partial<EmployeeEntryDraft>) => {
    setEntries((prev) =>
      prev.map((item) => (item.localId === localId ? { ...item, ...patch } : item))
    );
  };

  const handleToggleDefaultPassword = (checked: boolean) => {
    setUseDefaultPassword(checked);
    if (checked) {
      void ensureRoles();
      setEntries((prev) =>
        prev.map((item) =>
          item.saveStatus === 'saved'
            ? item
            : {
                ...item,
                createAccount: true,
                sendRandomPasswordEmail: false,
                accountUsername: buildUsernameFromFullName(item.fullName),
                isUsernameDirty: false,
                idUser: '',
              }
        )
      );
    }
  };

  const handleAddEntry = () => {
    setEntries((prev) => [
      ...prev,
      createEmptyEmployeeEntry(useDefaultPassword ? true : !isUserQuotaFull),
    ]);
  };

  const handleRemoveEntry = (localId: string) => {
    setEntries((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((item) => item.localId !== localId);
    });
    if (detailEntryId === localId) {
      setDetailEntryId(null);
    }
  };

  const handleFullNameChange = (entry: EmployeeEntryDraft, val: string) => {
    const patch: Partial<EmployeeEntryDraft> = { fullName: val };
    if (useDefaultPassword) {
      patch.accountUsername = buildUsernameFromFullName(val);
    }
    updateEntry(entry.localId, patch);
  };

  const handleNipChange = (entry: EmployeeEntryDraft, val: string) => {
    const patch: Partial<EmployeeEntryDraft> = { nip: val };
    if (!useDefaultPassword && !entry.isUsernameDirty) {
      patch.accountUsername = val.trim().toLowerCase();
    }
    updateEntry(entry.localId, patch);
  };

  const handleDepartmentChange = (entry: EmployeeEntryDraft, newDeptId: string) => {
    const currentPos = positions.find((p) => p._id === entry.posId);
    const keepPos = Boolean(entry.posId && (!newDeptId || currentPos?.departmentId === newDeptId));
    const nextPosId = keepPos ? entry.posId : '';
    const patch: Partial<EmployeeEntryDraft> = {
      deptId: newDeptId,
      posId: nextPosId,
    };
    if (!keepPos && entry.roleSyncedFromPos) {
      patch.accountRoleId = '';
      patch.roleSyncedFromPos = false;
    }
    const validLocIds = new Set(
      filterMasterByOrgLinks(locations, {
        departmentId: newDeptId,
        positionId: nextPosId,
        positions,
      }).map((l) => l._id),
    );
    patch.locationIds = entry.locationIds.filter((id) => validLocIds.has(id));

    const validGradeIds = new Set(
      filterMasterByOrgLinks(grades, {
        departmentId: newDeptId,
        positionId: nextPosId,
        positions,
      }).map((g) => g._id),
    );
    if (entry.ext.gradeId && !validGradeIds.has(entry.ext.gradeId)) {
      patch.ext = { ...entry.ext, gradeId: '', rankGrade: '' };
    }
    updateEntry(entry.localId, patch);
  };

  const handlePositionChange = (entry: EmployeeEntryDraft, newPosId: string) => {
    const selectedPos = positions.find((p) => p._id === newPosId);
    const nextDeptId = !entry.deptId && selectedPos?.departmentId ? selectedPos.departmentId : entry.deptId;
    const patch: Partial<EmployeeEntryDraft> = {
      posId: newPosId,
      ...(nextDeptId !== entry.deptId ? { deptId: nextDeptId } : {}),
    };

    if (selectedPos?.defaultRole && (useDefaultPassword || entry.createAccount)) {
      patch.accountRoleId = selectedPos.defaultRole.id;
      patch.roleSyncedFromPos = true;
    } else if (!selectedPos?.defaultRole && entry.roleSyncedFromPos) {
      patch.accountRoleId = '';
      patch.roleSyncedFromPos = false;
    }

    const validLocIds = new Set(
      filterMasterByOrgLinks(locations, {
        departmentId: nextDeptId,
        positionId: newPosId,
        positions,
      }).map((l) => l._id),
    );
    patch.locationIds = entry.locationIds.filter((id) => validLocIds.has(id));

    if (selectedPos?.grade) {
      patch.ext = {
        ...entry.ext,
        gradeId: selectedPos.grade._id,
        rankGrade: selectedPos.grade.name,
      };
    } else if (entry.ext.gradeId) {
      const validGradeIds = new Set(
        filterMasterByOrgLinks(grades, {
          departmentId: nextDeptId,
          positionId: newPosId,
          positions,
        }).map((g) => g._id),
      );
      if (!validGradeIds.has(entry.ext.gradeId)) {
        patch.ext = { ...entry.ext, gradeId: '', rankGrade: '' };
      }
    }

    updateEntry(entry.localId, patch);
  };

  const pendingEntries = entries.filter((entry) => entry.saveStatus !== 'saved');

  const handleSaveAll = async () => {
    if (pendingEntries.length === 0 || isEmpQuotaFull) return;
    setPageFeedback(null);

    if (useDefaultPassword && !defaultRoleId) {
      const msg = 'Role default wajib dipilih sebelum menyimpan.';
      setPageFeedback({ variant: 'error', message: msg });
      notify.error(msg);
      return;
    }
    if (useDefaultPassword && defaultPassword.length < 6) {
      const msg = 'Password default minimal 6 karakter sebelum menyimpan.';
      setPageFeedback({ variant: 'error', message: msg });
      notify.error(msg);
      return;
    }

    const seenNips = new Set<string>();
    const seenUsernames = new Set<string>();
    let hasValidationError = false;

    const validated = entries.map((entry) => {
      if (entry.saveStatus === 'saved') return entry;

      let errMsg: string | undefined;
      const trimmedNip = entry.nip.trim();
      const trimmedName = entry.fullName.trim();
      const effectiveCreateAccount = useDefaultPassword ? true : entry.createAccount;
      const effectiveUsername = useDefaultPassword
        ? buildUsernameFromFullName(trimmedName)
        : entry.accountUsername.trim().toLowerCase();
      const effectivePassword = useDefaultPassword ? defaultPassword : entry.accountPassword;

      if (!trimmedNip) {
        errMsg = `${t.hrMod.nipLabel} wajib diisi.`;
      } else if (seenNips.has(trimmedNip.toLowerCase())) {
        errMsg = `${t.hrMod.nipLabel} duplikat dalam daftar tabel.`;
      } else if (!trimmedName) {
        errMsg = `${t.hrMod.fullNameLabel} wajib diisi.`;
      } else if (!entry.deptId || !entry.posId) {
        errMsg = 'Departemen dan Jabatan wajib dipilih.';
      } else if (!entry.joinDate) {
        errMsg = `${t.hrMod.joinDateLabel} wajib diisi (lengkapi di Detail).`;
      } else if (effectiveCreateAccount) {
        if (effectiveUsername.length < 3) {
          errMsg = useDefaultPassword
            ? 'Nama pegawai menghasilkan username < 3 karakter.'
            : 'Username akun minimal 3 karakter (lengkapi di Detail).';
        } else if (seenUsernames.has(effectiveUsername)) {
          errMsg = `Username "${effectiveUsername}" duplikat dalam daftar tabel.`;
        } else if (effectivePassword.length < 6) {
          errMsg = 'Password akun minimal 6 karakter (lengkapi di Detail).';
        } else if (!useDefaultPassword && entry.sendRandomPasswordEmail && !entry.email.trim()) {
          errMsg = 'Email pegawai wajib diisi di Detail jika memilih kirim password acak ke email.';
        }
        if (!errMsg) {
          seenUsernames.add(effectiveUsername);
        }
      }

      if (trimmedNip && !errMsg) {
        seenNips.add(trimmedNip.toLowerCase());
      }

      if (errMsg) {
        hasValidationError = true;
        return {
          ...entry,
          saveStatus: 'error' as const,
          statusMessage: errMsg,
        };
      }

      return {
        ...entry,
        saveStatus: 'idle' as const,
        statusMessage: undefined,
      };
    });

    setEntries(validated);
    if (hasValidationError) {
      const msg =
        'Penyimpanan ditolak: masih ada baris yang belum lengkap atau duplikat. Silakan lengkapi dan perbaiki terlebih dahulu.';
      setPageFeedback({ variant: 'error', message: msg });
      notify.error(msg);
      return;
    }

    setIsSubmitting(true);
    let successCount = 0;
    let failCount = 0;

    for (const entry of validated) {
      if (entry.saveStatus === 'saved') continue;
      updateEntry(entry.localId, { saveStatus: 'saving', statusMessage: undefined });

      const hasTenureInput = entry.tenureYears.trim() !== '' || entry.tenureMonths.trim() !== '';
      const computedTenureMonths = hasTenureInput
        ? Math.max(
            0,
            Math.min(
              960,
              (Number(entry.tenureYears) || 0) * 12 + (Number(entry.tenureMonths) || 0)
            )
          )
        : null;

      const basePayload = {
        employeeNumber: entry.nip.trim(),
        fullName: entry.fullName.trim(),
        email: entry.email.trim() || undefined,
        phone: entry.phone.trim() || undefined,
        departmentId: entry.deptId,
        positionId: entry.posId,
        locationId: entry.locationIds[0] ?? null,
        locationIds: entry.locationIds,
        managerId: entry.managerId || null,
        joinDate: entry.joinDate,
        workTenureMonths: computedTenureMonths,
        employmentStatus: entry.status,
        isFlexibleHours: entry.isFlexibleHours,
        ...buildEmployeeExtendedPayload(entry.ext),
      };

      const effectiveCreateAccount = useDefaultPassword ? true : entry.createAccount;
      const effectiveUsername = useDefaultPassword
        ? buildUsernameFromFullName(entry.fullName)
        : entry.accountUsername.trim().toLowerCase();
      const effectivePassword = useDefaultPassword ? defaultPassword : entry.accountPassword;
      const effectiveSendEmail = useDefaultPassword ? false : entry.sendRandomPasswordEmail;

      try {
        if (effectiveCreateAccount) {
          const created = await createEmployeeApi({
            ...basePayload,
            createAccount: {
              username: effectiveUsername,
              password: effectivePassword,
              idRole: useDefaultPassword ? defaultRoleId : entry.accountRoleId || undefined,
              sendRandomPasswordEmail: effectiveSendEmail,
            },
          });

          let msg = t.hrMod.employeeSaved;
          if (effectiveSendEmail) {
            msg = created.emailSent
              ? `${t.hrMod.employeeSaved} Password acak dikirim ke email.`
              : `${t.hrMod.employeeSaved} Menggunakan password default (email gagal: ${created.emailError ?? 'SMTP tidak tersedia'}).`;
          }
          updateEntry(entry.localId, { saveStatus: 'saved', statusMessage: msg });
        } else {
          await createEmployeeApi({
            ...basePayload,
            idUser: entry.idUser || null,
            syncRoleFromPosition: Boolean(entry.idUser && entry.syncRoleFromPosition),
          });
          updateEntry(entry.localId, {
            saveStatus: 'saved',
            statusMessage: t.hrMod.employeeSaved,
          });
        }
        successCount += 1;
      } catch (error) {
        const errMsg = extractApiErrorMessage(error, t.errors.unexpected, t.errors.network);
        updateEntry(entry.localId, { saveStatus: 'error', statusMessage: errMsg });
        failCount += 1;
      }
    }

    await refreshUser();
    setIsSubmitting(false);

    if (failCount === 0 && successCount > 0) {
      const msg = `${successCount} pegawai berhasil ditambahkan.`;
      notify.success(msg);
      setPageFeedback({ variant: 'success', message: msg });
    } else if (successCount > 0 && failCount > 0) {
      const msg = `${successCount} pegawai berhasil ditambahkan, ${failCount} gagal. Perbaiki baris yang gagal lalu simpan ulang.`;
      notify.warning(msg);
      setPageFeedback({ variant: 'info', message: msg });
    } else if (failCount > 0) {
      setPageFeedback({
        variant: 'error',
        message: `${failCount} pegawai gagal ditambahkan. Periksa keterangan error di masing-masing baris.`,
      });
    }
  };

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="space-y-6">
        <div className="space-y-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/employees/list')}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Daftar Pegawai</span>
          </Button>

          <PageHeader
            title={`${t.hrMod.addEmployee} (Multiple)`}
            subtitle="Isi data utama langsung pada tabel, lalu buka Detail untuk melengkapi data pribadi, riwayat, atau akun."
            action={
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isSubmitting || isEmpQuotaFull}
                  onClick={handleAddEntry}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Tambah Baris</span>
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  isLoading={isSubmitting}
                  disabled={isSubmitting || pendingEntries.length === 0 || isEmpQuotaFull}
                  onClick={() => void handleSaveAll()}
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>Simpan Semua ({pendingEntries.length})</span>
                </Button>
              </div>
            }
          />
        </div>

        {showLimitedEmpQuota && user?.employeeQuotaInfo ? (
          <QuotaMeter quotaInfo={user.employeeQuotaInfo} variant="compact" />
        ) : null}

        <Card padding="md">
          <div className="space-y-4">
            <div className="space-y-1">
              <Switch
                id="global-default-password-toggle"
                checked={useDefaultPassword}
                disabled={isSubmitting || isUserQuotaFull}
                onChange={handleToggleDefaultPassword}
                label="Atur Role & Password Default untuk Semua Pegawai Baru"
              />
              <p className="text-xs text-neutral/65">
                Jika aktif, akun user otomatis dibuat dengan username dari nama pegawai serta role dan password default di bawah. Pengaturan Akun Login Pegawai pada Detail disembunyikan.
              </p>
            </div>
            {useDefaultPassword ? (
              <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
                <FormField id="global-default-role" label="Role Akun Default" required>
                  <Select
                    id="global-default-role"
                    value={defaultRoleId}
                    disabled={isSubmitting}
                    onChange={setDefaultRoleId}
                    isSearchable
                    isLoading={isLoadingRoles}
                    onMenuOpen={() => void ensureRoles()}
                    placeholder="— Pilih Role Default —"
                    options={[
                      { value: '', label: '— Pilih Role Default —' },
                      ...roles.map((r) => ({ value: r.id, label: r.name })),
                    ]}
                  />
                </FormField>
                <FormField
                  id="global-default-password-input"
                  label="Password Default"
                  required
                >
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Input
                        id="global-default-password-input"
                        type={showDefaultPassword ? 'text' : 'password'}
                        value={defaultPassword}
                        disabled={isSubmitting}
                        onChange={(e) => setDefaultPassword(e.target.value)}
                        placeholder="Password default (min. 6 karakter)"
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowDefaultPassword((prev) => !prev)}
                        aria-label={
                          showDefaultPassword
                            ? t.auth.login.hidePassword
                            : t.auth.login.showPassword
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-neutral/55 hover:bg-surface hover:text-neutral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                      >
                        {showDefaultPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() => {
                        setDefaultPassword(generateRandomPassword());
                        setShowDefaultPassword(true);
                      }}
                      className="h-11 shrink-0"
                    >
                      <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Acak</span>
                    </Button>
                  </div>
                </FormField>
              </div>
            ) : null}
          </div>
        </Card>

        {pageFeedback ? (
          <AlertBanner variant={pageFeedback.variant} message={pageFeedback.message} />
        ) : null}

        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1220px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface/60 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                  <th className="w-12 px-4 py-3.5">No.</th>
                  <th className="w-40 px-3 py-3.5">{t.hrMod.nipLabel} *</th>
                  <th className="min-w-[200px] px-3 py-3.5">{t.hrMod.fullNameLabel} *</th>
                  <th className="min-w-[200px] px-3 py-3.5">{t.hrMod.departmentLabel} *</th>
                  <th className="min-w-[200px] px-3 py-3.5">{t.hrMod.positionLabel} *</th>
                  <th className="w-40 px-3 py-3.5">{t.hrMod.statusLabel} *</th>
                  <th className="w-40 px-3 py-3.5">Akun Login</th>
                  <th className="w-28 px-3 py-3.5">Validasi</th>
                  <th className="w-36 px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {entries.map((entry, idx) => {
                  const isSaved = entry.saveStatus === 'saved';
                  const effectiveUsername = useDefaultPassword
                    ? buildUsernameFromFullName(entry.fullName)
                    : entry.accountUsername.trim().toLowerCase();

                  return (
                    <tr
                      key={entry.localId}
                      className={
                        entry.saveStatus === 'error'
                          ? 'bg-danger/5 align-top'
                          : isSaved
                            ? 'bg-tertiary/5 align-top'
                            : 'align-top hover:bg-surface/40'
                      }
                    >
                      <td className="px-4 py-3.5 text-xs font-semibold text-neutral/70 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-3">
                        <Input
                          value={entry.nip}
                          disabled={isSubmitting || isSaved}
                          onChange={(e) => handleNipChange(entry, e.target.value)}
                          placeholder="NIP"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <Input
                          value={entry.fullName}
                          disabled={isSubmitting || isSaved}
                          onChange={(e) => handleFullNameChange(entry, e.target.value)}
                          placeholder="Nama Lengkap"
                        />
                        {entry.statusMessage ? (
                          <p
                            className={`mt-1 text-[11px] font-medium ${
                              isSaved ? 'text-primary' : 'text-danger'
                            }`}
                          >
                            {entry.statusMessage}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-3 py-2.5">
                        <Select
                          value={entry.deptId}
                          disabled={isSubmitting || isSaved}
                          onChange={(val) => handleDepartmentChange(entry, val)}
                          isSearchable
                          isLoading={isLoadingDepts}
                          onMenuOpen={() => void ensureDepartments()}
                          options={[
                            { value: '', label: '— Departemen —' },
                            ...departments.map((d) => ({ value: d._id, label: d.name })),
                          ]}
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <Select
                          value={entry.posId}
                          disabled={isSubmitting || isSaved}
                          onChange={(val) => handlePositionChange(entry, val)}
                          isSearchable
                          isLoading={isLoadingPositions}
                          onMenuOpen={() => void ensurePositions()}
                          options={[
                            { value: '', label: '— Jabatan —' },
                            ...filterPositionsByDepartment(positions, entry.deptId).map((p) => ({
                              value: p._id,
                              label: p.name,
                            })),
                          ]}
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <Select
                          value={entry.status}
                          disabled={isSubmitting || isSaved}
                          onChange={(val) =>
                            updateEntry(entry.localId, { status: val as EmploymentStatus })
                          }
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
                      </td>
                      <td className="px-3 py-3 text-xs">
                        {useDefaultPassword ? (
                          <span className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2 py-1 font-medium text-primary">
                            <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                            <span className="truncate max-w-[110px]">
                              {effectiveUsername ? `@${effectiveUsername}` : 'Dari nama'}
                            </span>
                          </span>
                        ) : entry.createAccount ? (
                          <span className="inline-flex items-center rounded-lg bg-surface px-2 py-1 font-medium text-neutral">
                            {effectiveUsername ? `@${effectiveUsername}` : 'Atur di Detail'}
                          </span>
                        ) : entry.idUser ? (
                          <Badge variant="primary">User Tertaut</Badge>
                        ) : (
                          <Badge variant="neutral">Tanpa Akun</Badge>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        {isSaved ? (
                          <Badge variant="tertiary">
                            <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                            Simpan
                          </Badge>
                        ) : entry.saveStatus === 'error' ? (
                          <Badge variant="secondary">
                            <XCircle className="mr-1 h-3 w-3" aria-hidden="true" />
                            Lengkapi
                          </Badge>
                        ) : (
                          <Badge variant="neutral">Draf</Badge>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => setDetailEntryId(entry.localId)}
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Detail</span>
                          </Button>
                          {entries.length > 1 && !isSaved ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={isSubmitting}
                              aria-label="Hapus Baris"
                              onClick={() => handleRemoveEntry(entry.localId)}
                            >
                              <Trash2 className="h-4 w-4 text-danger" aria-hidden="true" />
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Modal
        isOpen={Boolean(detailEntry)}
        title={
          detailEntry
            ? `Detail Pegawai${detailEntry.fullName.trim() ? ` — ${detailEntry.fullName.trim()}` : ''}`
            : 'Detail Pegawai'
        }
        size="lg"
        onClose={() => setDetailEntryId(null)}
      >
        {detailEntry ? (
          (() => {
            const isSaved = detailEntry.saveStatus === 'saved';
            return (
              <div className="space-y-4">
                <Tabs
                  variant="segmented"
                  activeId={detailEntry.activeTab}
                  onChange={(tab) =>
                    updateEntry(detailEntry.localId, {
                      activeTab: tab as 'core' | 'personal' | 'history',
                    })
                  }
                  items={[
                    { id: 'core', label: 'Kepegawaian' },
                    { id: 'personal', label: 'Data Pribadi & Alamat' },
                    { id: 'history', label: 'Riwayat & Rekening' },
                  ]}
                />

                {detailEntry.activeTab === 'personal' ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField id="detail-nik" label="NIK KTP">
                      <Input
                        id="detail-nik"
                        value={detailEntry.ext.nikKtp}
                        disabled={isSubmitting || isSaved}
                        onChange={(e) =>
                          updateEntry(detailEntry.localId, {
                            ext: { ...detailEntry.ext, nikKtp: e.target.value },
                          })
                        }
                      />
                    </FormField>
                    <FormField id="detail-gender" label="Jenis Kelamin">
                      <Select
                        id="detail-gender"
                        value={detailEntry.ext.gender}
                        disabled={isSubmitting || isSaved}
                        onChange={(val) =>
                          updateEntry(detailEntry.localId, {
                            ext: { ...detailEntry.ext, gender: val as '' | 'male' | 'female' },
                          })
                        }
                        options={[
                          { value: '', label: '— Pilih —' },
                          { value: 'male', label: 'Laki - laki' },
                          { value: 'female', label: 'Perempuan' },
                        ]}
                      />
                    </FormField>
                    <FormField id="detail-birth-place" label="Tempat Lahir">
                      <Input
                        id="detail-birth-place"
                        value={detailEntry.ext.birthPlace}
                        disabled={isSubmitting || isSaved}
                        onChange={(e) =>
                          updateEntry(detailEntry.localId, {
                            ext: { ...detailEntry.ext, birthPlace: e.target.value },
                          })
                        }
                      />
                    </FormField>
                    <FormField id="detail-birth-date" label="Tanggal Lahir">
                      <DatePicker
                        id="detail-birth-date"
                        value={detailEntry.ext.birthDate}
                        disabled={isSubmitting || isSaved}
                        onChange={(val) =>
                          updateEntry(detailEntry.localId, {
                            ext: { ...detailEntry.ext, birthDate: val },
                          })
                        }
                        ariaLabel="Tanggal Lahir"
                      />
                    </FormField>
                    <FormField id="detail-blood" label="Golongan Darah">
                      <Select
                        id="detail-blood"
                        value={detailEntry.ext.bloodType}
                        disabled={isSubmitting || isSaved}
                        onChange={(val) =>
                          updateEntry(detailEntry.localId, {
                            ext: { ...detailEntry.ext, bloodType: val },
                          })
                        }
                        options={[
                          { value: '', label: '— Pilih —' },
                          { value: 'A', label: 'A' },
                          { value: 'B', label: 'B' },
                          { value: 'AB', label: 'AB' },
                          { value: 'O', label: 'O' },
                        ]}
                      />
                    </FormField>
                    <FormField id="detail-mother" label="Nama Ibu Kandung">
                      <Input
                        id="detail-mother"
                        value={detailEntry.ext.motherName}
                        disabled={isSubmitting || isSaved}
                        onChange={(e) =>
                          updateEntry(detailEntry.localId, {
                            ext: { ...detailEntry.ext, motherName: e.target.value },
                          })
                        }
                      />
                    </FormField>
                    <FormField id="detail-edu" label="Pendidikan Terakhir">
                      <Input
                        id="detail-edu"
                        value={detailEntry.ext.educationLevel}
                        disabled={isSubmitting || isSaved}
                        onChange={(e) =>
                          updateEntry(detailEntry.localId, {
                            ext: { ...detailEntry.ext, educationLevel: e.target.value },
                          })
                        }
                        placeholder="Contoh: S1, D3, SMA, PASCASARJANA"
                      />
                    </FormField>
                    <FormField id="detail-major" label="Jurusan">
                      <Input
                        id="detail-major"
                        value={detailEntry.ext.educationMajor}
                        disabled={isSubmitting || isSaved}
                        onChange={(e) =>
                          updateEntry(detailEntry.localId, {
                            ext: { ...detailEntry.ext, educationMajor: e.target.value },
                          })
                        }
                      />
                    </FormField>
                    <div className="sm:col-span-2">
                      <FormField id="detail-street" label="Alamat (Jalan)">
                        <Input
                          id="detail-street"
                          value={detailEntry.ext.street}
                          disabled={isSubmitting || isSaved}
                          onChange={(e) =>
                            updateEntry(detailEntry.localId, {
                              ext: { ...detailEntry.ext, street: e.target.value },
                            })
                          }
                        />
                      </FormField>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <FormField id="detail-rt" label="RT">
                        <Input
                          id="detail-rt"
                          value={detailEntry.ext.rt}
                          disabled={isSubmitting || isSaved}
                          onChange={(e) =>
                            updateEntry(detailEntry.localId, {
                              ext: { ...detailEntry.ext, rt: e.target.value },
                            })
                          }
                        />
                      </FormField>
                      <FormField id="detail-rw" label="RW">
                        <Input
                          id="detail-rw"
                          value={detailEntry.ext.rw}
                          disabled={isSubmitting || isSaved}
                          onChange={(e) =>
                            updateEntry(detailEntry.localId, {
                              ext: { ...detailEntry.ext, rw: e.target.value },
                            })
                          }
                        />
                      </FormField>
                    </div>
                    <RegionAddressFields
                      idPrefix={`detail-${detailEntry.localId}`}
                      disabled={isSubmitting || isSaved}
                      value={{
                        provinceCode: detailEntry.ext.provinceCode,
                        provinceName: detailEntry.ext.provinceName,
                        regencyCode: detailEntry.ext.regencyCode,
                        regencyName: detailEntry.ext.regencyName,
                        districtCode: detailEntry.ext.districtCode,
                        district: detailEntry.ext.district,
                        villageCode: detailEntry.ext.villageCode,
                        village: detailEntry.ext.village,
                        postalCode: detailEntry.ext.postalCode,
                      }}
                      onChange={(reg) =>
                        updateEntry(detailEntry.localId, {
                          ext: { ...detailEntry.ext, ...reg },
                        })
                      }
                    />
                  </div>
                ) : null}

                {detailEntry.activeTab === 'history' ? (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField id="detail-grade" label="Golongan">
                      <Select
                        id="detail-grade"
                        value={detailEntry.ext.gradeId}
                        disabled={isSubmitting || isSaved}
                        onChange={(val) => {
                          const selected = grades.find((g) => g._id === val);
                          updateEntry(detailEntry.localId, {
                            ext: {
                              ...detailEntry.ext,
                              gradeId: val,
                              rankGrade: selected
                                ? selected.name
                                : val
                                  ? detailEntry.ext.rankGrade
                                  : '',
                            },
                          });
                        }}
                        isSearchable
                        isLoading={isLoadingGrades}
                        onMenuOpen={() => void ensureGrades()}
                        options={[
                          { value: '', label: '— Pilih Golongan —' },
                          ...filterMasterByOrgLinks(
                            grades.filter((g) => g.isActive || g._id === detailEntry.ext.gradeId),
                            {
                              departmentId: detailEntry.deptId,
                              positionId: detailEntry.posId,
                              positions,
                            },
                          ).map((g) => ({ value: g._id, label: g.name })),
                        ]}
                      />
                    </FormField>
                    <FormField id="detail-kw" label="Status KW / TKW">
                      <Input
                        id="detail-kw"
                        value={detailEntry.ext.maritalTaxStatus}
                        disabled={isSubmitting || isSaved}
                        onChange={(e) =>
                          updateEntry(detailEntry.localId, {
                            ext: { ...detailEntry.ext, maritalTaxStatus: e.target.value },
                          })
                        }
                        placeholder="Contoh: K/2, T/K"
                      />
                    </FormField>
                    <FormField id="detail-bank" label="Nomor Rekening">
                      <Input
                        id="detail-bank"
                        value={detailEntry.ext.bankAccountNumber}
                        disabled={isSubmitting || isSaved}
                        onChange={(e) =>
                          updateEntry(detailEntry.localId, {
                            ext: { ...detailEntry.ext, bankAccountNumber: e.target.value },
                          })
                        }
                      />
                    </FormField>
                    <FormField id="detail-tgl-kontrak" label="Tanggal Kontrak">
                      <DatePicker
                        id="detail-tgl-kontrak"
                        value={detailEntry.ext.contractDate}
                        disabled={isSubmitting || isSaved}
                        onChange={(val) =>
                          updateEntry(detailEntry.localId, {
                            ext: { ...detailEntry.ext, contractDate: val },
                          })
                        }
                        ariaLabel="Tanggal Kontrak"
                      />
                    </FormField>
                    <FormField id="detail-tgl-honor" label="Tanggal Honor">
                      <DatePicker
                        id="detail-tgl-honor"
                        value={detailEntry.ext.honorDate}
                        disabled={isSubmitting || isSaved}
                        onChange={(val) =>
                          updateEntry(detailEntry.localId, {
                            ext: { ...detailEntry.ext, honorDate: val },
                          })
                        }
                        ariaLabel="Tanggal Honor"
                      />
                    </FormField>
                    <FormField id="detail-tgl-capeg" label="Tanggal Capeg">
                      <DatePicker
                        id="detail-tgl-capeg"
                        value={detailEntry.ext.capegDate}
                        disabled={isSubmitting || isSaved}
                        onChange={(val) =>
                          updateEntry(detailEntry.localId, {
                            ext: { ...detailEntry.ext, capegDate: val },
                          })
                        }
                        ariaLabel="Tanggal Capeg"
                      />
                    </FormField>
                    <FormField id="detail-tgl-pegawai" label="Tanggal Pegawai Tetap">
                      <DatePicker
                        id="detail-tgl-pegawai"
                        value={detailEntry.ext.permanentDate}
                        disabled={isSubmitting || isSaved}
                        onChange={(val) =>
                          updateEntry(detailEntry.localId, {
                            ext: { ...detailEntry.ext, permanentDate: val },
                          })
                        }
                        ariaLabel="Tanggal Pegawai Tetap"
                      />
                    </FormField>
                  </div>
                ) : null}

                {detailEntry.activeTab === 'core' ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <FormField
                        id="detail-email"
                        label="Email"
                        required={
                          !useDefaultPassword &&
                          detailEntry.createAccount &&
                          detailEntry.sendRandomPasswordEmail
                        }
                      >
                        <Input
                          id="detail-email"
                          type="email"
                          value={detailEntry.email}
                          disabled={isSubmitting || isSaved}
                          onChange={(e) =>
                            updateEntry(detailEntry.localId, { email: e.target.value })
                          }
                        />
                      </FormField>
                      <FormField id="detail-phone" label={t.hrMod.phone}>
                        <Input
                          id="detail-phone"
                          value={detailEntry.phone}
                          disabled={isSubmitting || isSaved}
                          onChange={(e) =>
                            updateEntry(detailEntry.localId, { phone: e.target.value })
                          }
                        />
                      </FormField>
                      <FormField id="detail-join" label={t.hrMod.joinDateLabel} required>
                        <DatePicker
                          id="detail-join"
                          value={detailEntry.joinDate}
                          disabled={isSubmitting || isSaved}
                          onChange={(val) =>
                            updateEntry(detailEntry.localId, { joinDate: val })
                          }
                          ariaLabel={t.hrMod.joinDateLabel}
                        />
                      </FormField>
                      <FormField id="detail-tenure" label="Lama Masa Kerja (Opsional)">
                        <div className="grid grid-cols-2 gap-2">
                          <Input
                            id="detail-tenure-y"
                            type="number"
                            min={0}
                            max={80}
                            value={detailEntry.tenureYears}
                            disabled={isSubmitting || isSaved}
                            onChange={(e) =>
                              updateEntry(detailEntry.localId, { tenureYears: e.target.value })
                            }
                            placeholder="Tahun"
                          />
                          <Input
                            id="detail-tenure-m"
                            type="number"
                            min={0}
                            max={11}
                            value={detailEntry.tenureMonths}
                            disabled={isSubmitting || isSaved}
                            onChange={(e) =>
                              updateEntry(detailEntry.localId, { tenureMonths: e.target.value })
                            }
                            placeholder="Bulan"
                          />
                        </div>
                      </FormField>
                      <FormField id="detail-manager" label="Atasan Langsung (Leader)">
                        <AsyncSelect
                          id="detail-manager"
                          value={detailEntry.managerId}
                          disabled={isSubmitting || isSaved}
                          staticPrefixOptions={[{ value: '', label: '— Tidak Ada Atasan —' }]}
                          onChange={(val) =>
                            updateEntry(detailEntry.localId, { managerId: val })
                          }
                          loadOptions={(p) => loadEmployeeSelectOptions(p)}
                          reloadKey={detailEntry.localId}
                          placeholder="Pilih atasan (khusus Leader)..."
                        />
                      </FormField>
                      <FormField id="detail-loc" label={t.hrMod.locationLabel}>
                        <MultiSelect
                          id="detail-loc"
                          values={detailEntry.locationIds}
                          disabled={isSubmitting || isSaved}
                          onChange={(vals) =>
                            updateEntry(detailEntry.localId, { locationIds: vals })
                          }
                          onMenuOpen={() => void ensureLocations()}
                          options={filterMasterByOrgLinks(locations, {
                            departmentId: detailEntry.deptId,
                            positionId: detailEntry.posId,
                            positions,
                          }).map((loc) => ({ value: loc._id, label: loc.name }))}
                          placeholder="Pilih lokasi kerja..."
                        />
                      </FormField>
                    </div>

                    <Switch
                      id="detail-flexible"
                      checked={detailEntry.isFlexibleHours}
                      disabled={isSubmitting || isSaved}
                      onChange={(checked) =>
                        updateEntry(detailEntry.localId, { isFlexibleHours: checked })
                      }
                      label="Jam Kerja Fleksibel (bebas dari aturan keterlambatan jam masuk)"
                    />

                    {!useDefaultPassword ? (
                      <div className="space-y-3 rounded-2xl border border-border bg-surface/60 p-4">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            {useDefaultPassword ? (
                              <Lock className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <UserPlus className="h-4 w-4" aria-hidden="true" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-neutral">Akun Login Pegawai</p>
                            <p className="text-xs text-neutral/65">
                              {useDefaultPassword
                                ? 'Terkunci oleh mode Set Password Default (username dari nama pegawai).'
                                : 'Pilih buat akun baru atau tautkan ke akun user yang sudah ada.'}
                            </p>
                          </div>
                        </div>
                        {!useDefaultPassword ? (
                          <Tabs
                            variant="segmented"
                            activeId={detailEntry.createAccount ? 'new' : 'existing'}
                            onChange={(mode) =>
                              updateEntry(detailEntry.localId, {
                                createAccount: mode === 'new',
                              })
                            }
                            items={[
                              { id: 'new', label: 'Buat Akun Baru' },
                              { id: 'existing', label: 'Pilih User Tersedia' },
                            ]}
                          />
                        ) : (
                          <Badge variant="primary">
                            <Lock className="mr-1 h-3 w-3" aria-hidden="true" />
                            Terkunci (Password Default)
                          </Badge>
                        )}
                      </div>

                      {useDefaultPassword ? (
                        <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                          <FormField
                            id="detail-acc-username-locked"
                            label={t.hrMod.accountUsernameLabel}
                          >
                            <Input
                              id="detail-acc-username-locked"
                              value={buildUsernameFromFullName(detailEntry.fullName)}
                              disabled
                            />
                          </FormField>
                          <FormField id="detail-acc-role-locked" label={t.hrMod.accountRoleLabel}>
                            <Select
                              id="detail-acc-role-locked"
                              value={detailEntry.accountRoleId}
                              disabled={isSubmitting || isSaved}
                              onChange={(val) =>
                                updateEntry(detailEntry.localId, {
                                  accountRoleId: val,
                                  roleSyncedFromPos: false,
                                })
                              }
                              isSearchable
                              isLoading={isLoadingRoles}
                              onMenuOpen={() => void ensureRoles()}
                              options={roles.map((r) => ({ value: r.id, label: r.name }))}
                            />
                          </FormField>
                        </div>
                      ) : detailEntry.createAccount ? (
                        <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
                          <FormField
                            id="detail-acc-username"
                            label={t.hrMod.accountUsernameLabel}
                            required
                          >
                            <Input
                              id="detail-acc-username"
                              value={detailEntry.accountUsername}
                              disabled={isSubmitting || isSaved}
                              onChange={(e) =>
                                updateEntry(detailEntry.localId, {
                                  isUsernameDirty: true,
                                  accountUsername: e.target.value,
                                })
                              }
                            />
                          </FormField>
                          <FormField
                            id="detail-acc-role"
                            label={t.hrMod.accountRoleLabel}
                            required
                          >
                            <Select
                              id="detail-acc-role"
                              value={detailEntry.accountRoleId}
                              disabled={isSubmitting || isSaved}
                              onChange={(val) =>
                                updateEntry(detailEntry.localId, {
                                  accountRoleId: val,
                                  roleSyncedFromPos: false,
                                })
                              }
                              isSearchable
                              isLoading={isLoadingRoles}
                              onMenuOpen={() => void ensureRoles()}
                              options={roles.map((r) => ({ value: r.id, label: r.name }))}
                            />
                            {detailEntry.roleSyncedFromPos ? (
                              <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-primary">
                                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                Otomatis dari jabatan (dapat diubah)
                              </p>
                            ) : null}
                          </FormField>
                          <div className="space-y-3 sm:col-span-2">
                            <div className="rounded-xl border border-border bg-card/70 p-3">
                              <Checkbox
                                id="detail-send-random-email"
                                checked={detailEntry.sendRandomPasswordEmail}
                                disabled={isSubmitting || isSaved}
                                onChange={(e) =>
                                  updateEntry(detailEntry.localId, {
                                    sendRandomPasswordEmail: e.target.checked,
                                  })
                                }
                                label="Kirim password acak langsung ke email"
                              />
                            </div>
                            <FormField
                              id="detail-acc-password"
                              label={
                                detailEntry.sendRandomPasswordEmail
                                  ? 'Password Default (Fallback jika email gagal)'
                                  : t.hrMod.accountPasswordLabel
                              }
                              required
                            >
                              <div className="flex items-center gap-2">
                                <div className="relative flex-1">
                                  <Input
                                    id="detail-acc-password"
                                    type={detailEntry.showAccountPassword ? 'text' : 'password'}
                                    value={detailEntry.accountPassword}
                                    disabled={isSubmitting || isSaved}
                                    onChange={(e) =>
                                      updateEntry(detailEntry.localId, {
                                        accountPassword: e.target.value,
                                      })
                                    }
                                    className="pr-10"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateEntry(detailEntry.localId, {
                                        showAccountPassword: !detailEntry.showAccountPassword,
                                      })
                                    }
                                    aria-label={
                                      detailEntry.showAccountPassword
                                        ? t.auth.login.hidePassword
                                        : t.auth.login.showPassword
                                    }
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-neutral/55 hover:bg-surface hover:text-neutral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                                  >
                                    {detailEntry.showAccountPassword ? (
                                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                                    ) : (
                                      <Eye className="h-4 w-4" aria-hidden="true" />
                                    )}
                                  </button>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  disabled={isSubmitting || isSaved}
                                  onClick={() =>
                                    updateEntry(detailEntry.localId, {
                                      accountPassword: generateRandomPassword(),
                                      showAccountPassword: true,
                                    })
                                  }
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
                          <FormField id="detail-user" label={t.hrMod.linkedUserLabel}>
                            <AsyncSelect
                              id="detail-user"
                              value={detailEntry.idUser}
                              disabled={isSubmitting || isSaved}
                              staticPrefixOptions={[{ value: '', label: '— Tidak Tertaut —' }]}
                              onChange={(val) =>
                                updateEntry(detailEntry.localId, { idUser: val })
                              }
                              loadOptions={(p) => loadUserSelectOptions(p, { unlinkedOnly: true })}
                              reloadKey={detailEntry.localId}
                              placeholder="Cari user..."
                            />
                          </FormField>
                          {detailEntry.idUser ? (
                            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral/80">
                              <input
                                type="checkbox"
                                checked={detailEntry.syncRoleFromPosition}
                                disabled={isSubmitting || isSaved}
                                onChange={(e) =>
                                  updateEntry(detailEntry.localId, {
                                    syncRoleFromPosition: e.target.checked,
                                  })
                                }
                                className="h-4 w-4 rounded border-border text-primary focus:ring-primary/40"
                              />
                              <span>
                                Sinkronkan Role user sesuai Role Default Jabatan (jika tersedia)
                              </span>
                            </label>
                          ) : null}
                        </div>
                      )}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <div className="flex justify-end pt-2">
                  <Button type="button" variant="primary" onClick={() => setDetailEntryId(null)}>
                    Selesai
                  </Button>
                </div>
              </div>
            );
          })()
        ) : null}
      </Modal>
    </DashboardLayout>
  );
}
