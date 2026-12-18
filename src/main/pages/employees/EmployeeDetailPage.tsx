import { ArrowLeft, BarChart3, Briefcase, Clock, Pencil, Save, Trash2, UserCheck, UserCog, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { AsyncSelect, Badge, Button, Card, DatePicker, Input, MultiSelect, Select, Skeleton, Switch } from '../../components/atoms';
import { loadEmployeeSelectOptions, loadUserSelectOptions } from '../../lib/async-options';
import { AlertBanner, EmptyState, FormField, RegionAddressFields, Tabs } from '../../components/molecules';
import { ConfirmDialog, PromotionReminderCard } from '../../components/organisms';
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
  getEmployeePromotionsApi,
  type PromotionItemDto,
} from '../../features/promotions/promotions.api';
import {
  deleteEmployeeApi,
  getEmployeePerformanceApi,
  updateEmployeeApi,
} from '../../features/employees/employees.api';
import { formatWorkTenure, type EmployeePerformanceData, type EmploymentStatus } from '../../features/employees/employees.schema';
import {
  listDepartmentsApi,
  listGradesApi,
  listLocationsApi,
  listPositionsApi,
} from '../../features/settings/settings.api';
import { extractApiErrorMessage } from '../../lib/error';
import { buildReturnState, getReturnState } from '../../lib/navigation';
import { filterMasterByOrgLinks, filterPositionsByDepartment } from '../../lib/master-data-filter';
import { useOnDemandList } from '../../lib/use-on-demand-list';
import { hasPermission } from '../../lib/rbac';
import { notify, useFeedback } from '../../lib/toast';
import { useUnsavedChanges } from '../../lib/unsaved-changes';

type DetailTab = 'profile' | 'performance';

export function EmployeeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { returnTo } = getReturnState(location.state, '/employees/list');
  const { t } = useI18n();
  const { user, logout, refreshUser } = useAuth();

  const [activeTab, setActiveTab] = useState<DetailTab>('profile');
  const [perfData, setPerfData] = useState<EmployeePerformanceData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useFeedback();

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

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
  const [isEditing, setIsEditing] = useState(false);

  const [nip, setNip] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [deptId, setDeptId] = useState('');
  const [posId, setPosId] = useState('');
  const [managerId, setManagerId] = useState('');
  const [locationIds, setLocationIds] = useState<string[]>([]);
  const [idUser, setIdUser] = useState('');
  const [joinDate, setJoinDate] = useState('');
  const [tenureYears, setTenureYears] = useState('');
  const [tenureMonths, setTenureMonths] = useState('');
  const [ext, setExt] = useState<EmployeeExtFormState>(INITIAL_EMPLOYEE_EXT);
  const [status, setStatus] = useState<EmploymentStatus>('permanent');
  const [isFlexibleHours, setIsFlexibleHours] = useState(false);
  const [syncRoleFromPosition, setSyncRoleFromPosition] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [empPromotions, setEmpPromotions] = useState<PromotionItemDto[]>([]);

  useUnsavedChanges(isEditing);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_LIST_PEGAWAI, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_LIST_PEGAWAI, PermissionActionCode.DELETE);
  const canReadUsers = hasPermission(user, PermissionSubMenuCode.MENU_LIST_USERS, PermissionActionCode.READ);

  const loadData = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const perf = await getEmployeePerformanceApi(id, {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      setPerfData(perf);

      const emp = perf.employee;
      setNip(emp.employeeNumber);
      setFullName(emp.fullName);
      setEmail(emp.email ?? '');
      setPhone(emp.phone ?? '');
      setDeptId(emp.departmentId ?? '');
      setPosId(emp.positionId ?? '');
      setManagerId(emp.managerId ?? '');
      const mergedLocs =
        emp.locationIds && emp.locationIds.length > 0
          ? emp.locationIds
          : emp.locationId
            ? [emp.locationId]
            : [];
      setLocationIds(mergedLocs);
      setIdUser(emp.idUser ?? '');
      setJoinDate(emp.joinDate);
      if (typeof emp.workTenureMonths === 'number' && emp.workTenureMonths >= 0) {
        setTenureYears(String(Math.floor(emp.workTenureMonths / 12)));
        setTenureMonths(String(emp.workTenureMonths % 12));
      } else {
        setTenureYears('');
        setTenureMonths('');
      }
      setStatus(emp.employmentStatus);
      setIsFlexibleHours(Boolean(emp.isFlexibleHours));
      setExt({
        nikKtp: emp.nikKtp ?? '',
        gender: emp.gender ?? '',
        birthPlace: emp.birthPlace ?? '',
        birthDate: emp.birthDate ?? '',
        gradeId: emp.gradeId ?? '',
        rankGrade: emp.rankGrade ?? '',
        educationLevel: emp.educationLevel ?? '',
        educationMajor: emp.educationMajor ?? '',
        motherName: emp.motherName ?? '',
        bloodType: emp.bloodType ?? '',
        street: emp.addressDetail?.street ?? '',
        rt: emp.addressDetail?.rt ?? '',
        rw: emp.addressDetail?.rw ?? '',
        provinceCode: emp.addressDetail?.provinceCode ?? '',
        provinceName: emp.addressDetail?.provinceName ?? '',
        regencyCode: emp.addressDetail?.regencyCode ?? '',
        regencyName: emp.addressDetail?.regencyName ?? '',
        districtCode: emp.addressDetail?.districtCode ?? '',
        villageCode: emp.addressDetail?.villageCode ?? '',
        village: emp.addressDetail?.village ?? '',
        district: emp.addressDetail?.district ?? '',
        postalCode: emp.addressDetail?.postalCode ?? '',
        contractDate: emp.contractDate ?? '',
        honorDate: emp.honorDate ?? '',
        capegDate: emp.capegDate ?? '',
        permanentDate: emp.permanentDate ?? '',
        bankAccountNumber: emp.bankAccountNumber ?? '',
        maritalTaxStatus: emp.maritalTaxStatus ?? '',
      });
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [id, startDate, endDate, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    if (!id) return;
    void getEmployeePromotionsApi(id)
      .then((res) => setEmpPromotions(res.items.filter((x) => x.status === 'active')))
      .catch(() => setEmpPromotions([]));
  }, [id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (perfData?.employee) {
      document.title = `${perfData.employee.fullName} | ${t.common.appName}`;
    }
  }, [perfData, t.common.appName]);

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!id) return;
    if (!deptId || !posId) {
      notify.error('Departemen dan Jabatan wajib dipilih.');
      return;
    }
    setIsSaving(true);
    setFeedback(null);
    try {
      await updateEmployeeApi(id, {
        employeeNumber: nip.trim(),
        fullName: fullName.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        departmentId: deptId,
        positionId: posId,
        managerId: managerId || null,
        locationId: locationIds[0] ?? null,
        locationIds,
        idUser: idUser || null,
        syncRoleFromPosition: Boolean(idUser && syncRoleFromPosition),
        joinDate,
        workTenureMonths:
          tenureYears.trim() !== '' || tenureMonths.trim() !== ''
            ? Math.max(0, Math.min(960, (Number(tenureYears) || 0) * 12 + (Number(tenureMonths) || 0)))
            : null,
        employmentStatus: status,
        isFlexibleHours,
        ...buildEmployeeExtendedPayload(ext),
      });
      setIsEditing(false);
      setFeedback({ variant: 'success', message: t.hrMod.employeeSaved });
      await loadData();
      void refreshUser();
    } catch (error) {
      const msg = extractApiErrorMessage(error, t.errors.unexpected, t.errors.network);
      setFeedback({ variant: 'error', message: msg });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setIsDeleting(true);
    try {
      await deleteEmployeeApi(id);
      notify.success(t.hrMod.employeeDeleted);
      void navigate(returnTo);
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setIsDeleting(false);
    }
  };

  const pieData = useMemo(() => {
    if (!perfData) return [];
    const s = perfData.summary;
    return [
      { name: t.attendance.statusPresent, value: s.present, color: '#155e3b' },
      { name: t.attendance.statusLate, value: s.late, color: '#d97706' },
      { name: t.attendance.statusLeave, value: s.excused + s.sick + s.leave, color: '#10b981' },
      { name: t.attendance.statusAbsent, value: s.absent, color: '#dc2626' },
    ].filter((d) => d.value > 0);
  }, [perfData, t]);

  const emp = perfData?.employee;

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate(returnTo)}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Daftar Pegawai</span>
          </Button>
          {canDelete && emp ? (
            <Button
              variant="danger"
              size="sm"
              onClick={() => setIsDeleteOpen(true)}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Hapus Pegawai</span>
            </Button>
          ) : null}
        </div>

        {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}
        {feedback ? <AlertBanner variant={feedback.variant} message={feedback.message} /> : null}

        {isLoading && !perfData ? (
          <div className="space-y-4">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-80 w-full" />
          </div>
        ) : emp ? (
          <>
            <Card className="p-5 sm:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-white shadow-sm">
                    {emp.fullName.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="font-display text-xl font-bold text-neutral sm:text-2xl">{emp.fullName}</h1>
                      <Badge variant="neutral" className="tabular-nums">{emp.employeeNumber}</Badge>
                      <Badge variant={emp.employmentStatus === 'inactive' ? 'neutral' : 'tertiary'}>
                        {emp.employmentStatus}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-neutral/70">
                      {emp.department?.name ?? 'Belum ada departemen'} • {emp.position?.name ?? 'Belum ada jabatan'}
                      {emp.user ? ` • @${emp.user.username}` : ' • Belum tertaut akun'}
                    </p>
                  </div>
                </div>
                <Tabs
                  variant="segmented"
                  activeId={activeTab}
                  onChange={(tabId) => setActiveTab(tabId as DetailTab)}
                  items={[
                    { id: 'profile', label: 'Profil & Edit Data', icon: <Briefcase className="h-3.5 w-3.5" /> },
                    { id: 'performance', label: 'Performa Absensi', icon: <BarChart3 className="h-3.5 w-3.5" /> },
                  ]}
                />
              </div>
            </Card>

            {activeTab === 'profile' ? (
              <Card className="animate-card-enter space-y-5 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <h2 className="font-display text-base font-bold text-neutral">Informasi Detail Pegawai</h2>
                    <p className="text-xs text-neutral/60">
                      {isEditing ? 'Mode edit aktif — silakan ubah data lalu simpan.' : 'Tekan Ubah Data untuk mengedit informasi pegawai.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {emp.idUser && canReadUsers && !isEditing ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() =>
                          navigate(`/users/${emp.idUser}`, {
                            state: buildReturnState(location, 'Kembali ke Detail Pegawai', returnTo),
                          })
                        }
                      >
                        <UserCog className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Atur Akun</span>
                      </Button>
                    ) : null}
                    {canUpdate && !isEditing ? (
                      <Button size="sm" onClick={() => setIsEditing(true)}>
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ubah Data</span>
                      </Button>
                    ) : null}
                  </div>
                  {canUpdate && isEditing ? (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setIsEditing(false);
                          void loadData();
                        }}
                        disabled={isSaving}
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                        <span>{t.common.cancel}</span>
                      </Button>
                      <Button
                        size="sm"
                        type="submit"
                        form="employee-detail-form"
                        isLoading={isSaving}
                        loadingText={t.common.saving}
                      >
                        <Save className="h-4 w-4" aria-hidden="true" />
                        <span>Simpan</span>
                      </Button>
                    </div>
                  ) : null}
                </div>
                <form id="employee-detail-form" onSubmit={handleSave} className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <FormField id="det-nip" label={t.hrMod.nipLabel} required>
                      <Input id="det-nip" value={nip} onChange={(e) => setNip(e.target.value)} disabled={!canUpdate || !isEditing} required />
                    </FormField>
                    <FormField id="det-name" label={t.hrMod.fullNameLabel} required>
                      <Input id="det-name" value={fullName} onChange={(e) => setFullName(e.target.value)} disabled={!canUpdate || !isEditing} required />
                    </FormField>
                    <FormField id="det-email" label="Email">
                      <Input id="det-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={!canUpdate || !isEditing} />
                    </FormField>
                    <FormField id="det-phone" label={t.hrMod.phone}>
                      <Input id="det-phone" value={phone} onChange={(e) => setPhone(e.target.value)} disabled={!canUpdate || !isEditing} />
                    </FormField>
                    <FormField id="det-dept" label={t.hrMod.departmentLabel} required>
                      <Select
                        id="det-dept"
                        value={deptId}
                        onChange={(nextDeptId) => {
                          setDeptId(nextDeptId);
                          const currentPos = positions.find((p) => p._id === posId);
                          const keepPos = Boolean(posId && (!nextDeptId || currentPos?.departmentId === nextDeptId));
                          const nextPosId = keepPos ? posId : '';
                          if (!keepPos) setPosId('');
                          const validLocIds = new Set(
                            filterMasterByOrgLinks(locations, {
                              departmentId: nextDeptId,
                              positionId: nextPosId,
                              positions,
                            }).map((l) => l._id),
                          );
                          setLocationIds((prev) => prev.filter((id) => validLocIds.has(id)));
                          if (ext.gradeId) {
                            const validGradeIds = new Set(
                              filterMasterByOrgLinks(grades, {
                                departmentId: nextDeptId,
                                positionId: nextPosId,
                                positions,
                              }).map((g) => g._id),
                            );
                            if (!validGradeIds.has(ext.gradeId)) {
                              setExt((p) => ({ ...p, gradeId: '', rankGrade: '' }));
                            }
                          }
                        }}
                        disabled={!canUpdate || !isEditing}
                        isSearchable
                        isLoading={isLoadingDepts}
                        onMenuOpen={() => void ensureDepartments()}
                        options={[
                          { value: '', label: '— Pilih Departemen —' },
                          ...(departments.length > 0
                            ? departments.map((d) => ({ value: d._id, label: d.name }))
                            : perfData?.employee.department
                              ? [{ value: perfData.employee.department.id, label: perfData.employee.department.name }]
                              : []),
                        ]}
                      />
                    </FormField>
                    <FormField id="det-pos" label={t.hrMod.positionLabel} required>
                      <Select
                        id="det-pos"
                        value={posId}
                        onChange={(nextPosId) => {
                          setPosId(nextPosId);
                          const matchedPos = positions.find((p) => p._id === nextPosId);
                          const nextDeptId = !deptId && matchedPos?.departmentId ? matchedPos.departmentId : deptId;
                          if (nextDeptId !== deptId) setDeptId(nextDeptId);
                          const validLocIds = new Set(
                            filterMasterByOrgLinks(locations, {
                              departmentId: nextDeptId,
                              positionId: nextPosId,
                              positions,
                            }).map((l) => l._id),
                          );
                          setLocationIds((prev) => prev.filter((id) => validLocIds.has(id)));
                          if (matchedPos?.gradeId) {
                            setExt((p) =>
                              p.gradeId
                                ? p
                                : {
                                    ...p,
                                    gradeId: matchedPos.gradeId ?? '',
                                    rankGrade: matchedPos.grade?.name ?? p.rankGrade,
                                  }
                            );
                          }
                        }}
                        disabled={!canUpdate || !isEditing}
                        isSearchable
                        isLoading={isLoadingPositions}
                        onMenuOpen={() => void ensurePositions()}
                        options={[
                          { value: '', label: '— Pilih Jabatan —' },
                          ...(positions.length > 0
                            ? filterPositionsByDepartment(positions, deptId).map((p) => ({
                                value: p._id,
                                label: p.defaultRole ? `${p.name} (Role: ${p.defaultRole.name})` : p.name,
                              }))
                            : perfData?.employee.position
                              ? [{ value: perfData.employee.position.id, label: perfData.employee.position.name }]
                              : []),
                        ]}
                      />
                    </FormField>
                    <FormField id="det-manager" label="Atasan Langsung (Leader)">
                      <AsyncSelect
                        id="det-manager"
                        value={managerId}
                        staticPrefixOptions={[{ value: '', label: '— Tidak Ada Atasan —' }]}
                        onChange={(val) => setManagerId(val)}
                        disabled={!canUpdate || !isEditing}
                        loadOptions={(p) =>
                          loadEmployeeSelectOptions(p, {
                            excludeId: id,
                          })
                        }
                        reloadKey={id}
                        placeholder="Pilih atasan (khusus Leader)..."
                      />
                    </FormField>
                    <FormField id="det-join" label={t.hrMod.joinDateLabel} required>
                      <DatePicker id="det-join" value={joinDate} onChange={setJoinDate} disabled={!canUpdate || !isEditing} ariaLabel={t.hrMod.joinDateLabel} />
                    </FormField>
                    <FormField id="det-tenure-years" label="Lama Masa Kerja">
                      {isEditing ? (
                        <div className="grid grid-cols-2 gap-2">
                          <Input
                            id="det-tenure-years"
                            type="number"
                            min={0}
                            max={80}
                            disabled={!canUpdate}
                            value={tenureYears}
                            onChange={(e) => setTenureYears(e.target.value)}
                            placeholder="Tahun"
                          />
                          <Input
                            id="det-tenure-months"
                            type="number"
                            min={0}
                            max={11}
                            disabled={!canUpdate}
                            value={tenureMonths}
                            onChange={(e) => setTenureMonths(e.target.value)}
                            placeholder="Bulan"
                          />
                        </div>
                      ) : (
                        <Input
                          id="det-tenure-years"
                          value={formatWorkTenure(
                            tenureYears !== '' || tenureMonths !== ''
                              ? (Number(tenureYears) || 0) * 12 + (Number(tenureMonths) || 0)
                              : null,
                            joinDate
                          )}
                          disabled
                        />
                      )}
                    </FormField>
                    <FormField id="det-status" label={t.hrMod.statusLabel} required>
                      <Select
                        id="det-status"
                        value={status}
                        onChange={(val) => setStatus(val as EmploymentStatus)}
                        disabled={!canUpdate || !isEditing}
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
                    <FormField id="det-user" label={t.hrMod.linkedUserLabel}>
                      <AsyncSelect
                        id="det-user"
                        value={idUser}
                        selectedOption={
                          emp?.user && emp.user.idUser === idUser
                            ? {
                                value: emp.user.idUser,
                                label: `@${emp.user.username}`,
                              }
                            : null
                        }
                        staticPrefixOptions={[{ value: '', label: '— Tidak Tertaut —' }]}
                        onChange={(val) => setIdUser(val)}
                        disabled={!canUpdate || !isEditing}
                        loadOptions={(p) => loadUserSelectOptions(p)}
                        placeholder="Cari user..."
                      />
                    </FormField>
                  </div>

                  {(() => {
                    const extDisabled = !canUpdate || !isEditing;
                    const renderExtInput = (id: string, label: string, key: keyof typeof ext) => (
                      <FormField id={id} label={label}>
                        <Input
                          id={id}
                          value={ext[key]}
                          onChange={(e) => setExt((p) => ({ ...p, [key]: e.target.value }))}
                          disabled={extDisabled}
                        />
                      </FormField>
                    );
                    const renderExtDate = (id: string, label: string, key: keyof typeof ext) => (
                      <FormField id={id} label={label}>
                        <DatePicker
                          id={id}
                          value={ext[key]}
                          onChange={(val) => setExt((p) => ({ ...p, [key]: val }))}
                          disabled={extDisabled}
                          ariaLabel={label}
                        />
                      </FormField>
                    );
                    return (
                      <>
                        <div className="border-t border-border pt-4">
                          <h3 className="mb-3 font-display text-sm font-bold text-neutral">Data Pribadi, Pendidikan & Alamat</h3>
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {renderExtInput('det-nik-ktp', 'NIK KTP', 'nikKtp')}
                            <FormField id="det-gender" label="Jenis Kelamin">
                              <Select
                                id="det-gender"
                                value={ext.gender}
                                onChange={(val) => setExt((p) => ({ ...p, gender: val as '' | 'male' | 'female' }))}
                                disabled={extDisabled}
                                options={[
                                  { value: '', label: '— Pilih —' },
                                  { value: 'male', label: 'Laki - laki' },
                                  { value: 'female', label: 'Perempuan' },
                                ]}
                              />
                            </FormField>
                            <FormField id="det-blood" label="Golongan Darah">
                              <Select
                                id="det-blood"
                                value={ext.bloodType}
                                onChange={(val) => setExt((p) => ({ ...p, bloodType: val }))}
                                disabled={extDisabled}
                                options={[
                                  { value: '', label: '— Pilih —' },
                                  { value: 'A', label: 'A' },
                                  { value: 'B', label: 'B' },
                                  { value: 'AB', label: 'AB' },
                                  { value: 'O', label: 'O' },
                                ]}
                              />
                            </FormField>
                            {renderExtInput('det-birth-place', 'Tempat Lahir', 'birthPlace')}
                            {renderExtDate('det-birth-date', 'Tanggal Lahir', 'birthDate')}
                            {renderExtInput('det-mother', 'Nama Ibu Kandung', 'motherName')}
                            {renderExtInput('det-edu', 'Pendidikan Terakhir', 'educationLevel')}
                            {renderExtInput('det-major', 'Jurusan', 'educationMajor')}
                            <RegionAddressFields
                              idPrefix="det"
                              disabled={extDisabled}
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
                            {renderExtInput('det-street', 'Jalan / Alamat Lengkap', 'street')}
                            <div className="grid grid-cols-2 gap-3">
                              {renderExtInput('det-rt', 'RT', 'rt')}
                              {renderExtInput('det-rw', 'RW', 'rw')}
                            </div>
                          </div>
                        </div>

                        <div className="border-t border-border pt-4">
                          <h3 className="mb-3 font-display text-sm font-bold text-neutral">Riwayat Kepegawaian, Golongan & Rekening</h3>
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <FormField id="det-grade" label="Golongan">
                              <Select
                                id="det-grade"
                                value={ext.gradeId}
                                onChange={(val) => {
                                  const selected = grades.find((g) => g._id === val);
                                  setExt((p) => ({
                                    ...p,
                                    gradeId: val,
                                    rankGrade: selected ? selected.name : val ? p.rankGrade : '',
                                  }));
                                }}
                                disabled={extDisabled}
                                isSearchable
                                isLoading={isLoadingGrades}
                                onMenuOpen={() => void ensureGrades()}
                                options={[
                                  { value: '', label: '— Pilih Golongan —' },
                                  ...(grades.length > 0
                                    ? filterMasterByOrgLinks(
                                        grades.filter((g) => g.isActive || g._id === ext.gradeId),
                                        { departmentId: deptId, positionId: posId, positions },
                                      ).map((g) => ({ value: g._id, label: g.name }))
                                    : perfData?.employee.grade
                                      ? [{ value: perfData.employee.grade.id, label: perfData.employee.grade.name }]
                                      : []),
                                ]}
                              />
                            </FormField>
                            {renderExtInput('det-kw', 'Status KW / TKW', 'maritalTaxStatus')}
                            {renderExtInput('det-bank', 'Nomor Rekening', 'bankAccountNumber')}
                            {renderExtDate('det-tgl-kontrak', 'Tanggal Kontrak', 'contractDate')}
                            {renderExtDate('det-tgl-honor', 'Tanggal Honor', 'honorDate')}
                            {renderExtDate('det-tgl-capeg', 'Tanggal Capeg', 'capegDate')}
                            {renderExtDate('det-tgl-pegawai', 'Tanggal Pegawai Tetap', 'permanentDate')}
                          </div>
                        </div>
                      </>
                    );
                  })()}

                  {idUser && isEditing ? (
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral/80">
                      <input
                        type="checkbox"
                        checked={syncRoleFromPosition}
                        onChange={(e) => setSyncRoleFromPosition(e.target.checked)}
                        className="h-4 w-4 rounded border-border text-primary focus:ring-primary/40"
                      />
                      <span>Sinkronkan Role akun user sesuai Role Default Jabatan saat menyimpan</span>
                    </label>
                  ) : null}

                  <Switch
                    id="det-flexible"
                    checked={isFlexibleHours}
                    onChange={setIsFlexibleHours}
                    disabled={!canUpdate || !isEditing}
                    label="Jam Kerja Fleksibel (bebas dari aturan keterlambatan jam masuk)"
                  />

                  <FormField id="det-loc" label={t.hrMod.locationLabel}>
                    <MultiSelect
                      id="det-loc"
                      values={locationIds}
                      onChange={setLocationIds}
                      disabled={!canUpdate || !isEditing}
                      onMenuOpen={() => void ensureLocations()}
                      options={filterMasterByOrgLinks(locations, {
                        departmentId: deptId,
                        positionId: posId,
                        positions,
                      }).map((loc) => ({ value: loc._id, label: loc.name }))}
                      placeholder="Pilih lokasi kerja..."
                    />
                  </FormField>

                </form>
              </Card>
            ) : (
              <div className="animate-card-enter space-y-4 sm:space-y-6">
                {!perfData.hasUserAccount ? (
                  <AlertBanner
                    variant="info"
                    message="Pegawai ini belum ditautkan ke akun user login sehingga belum memiliki catatan absensi."
                  />
                ) : null}

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  <Card className="p-4">
                    <p className="text-xs font-medium uppercase text-neutral/55">Present Rate</p>
                    <p className="mt-1 font-display text-2xl font-bold text-primary tabular-nums">{perfData.summary.presentRate}%</p>
                  </Card>
                  <Card className="p-4">
                    <p className="text-xs font-medium uppercase text-neutral/55">{t.attendance.statusPresent}</p>
                    <p className="mt-1 font-display text-2xl font-bold text-primary tabular-nums">{perfData.summary.present}</p>
                  </Card>
                  <Card className="p-4">
                    <p className="text-xs font-medium uppercase text-neutral/55">{t.attendance.statusLate}</p>
                    <p className="mt-1 font-display text-2xl font-bold text-secondary tabular-nums">{perfData.summary.late}</p>
                  </Card>
                  <Card className="p-4">
                    <p className="text-xs font-medium uppercase text-neutral/55">{t.attendance.statusLeave}</p>
                    <p className="mt-1 font-display text-2xl font-bold text-neutral tabular-nums">
                      {perfData.summary.excused + perfData.summary.sick + perfData.summary.leave}
                    </p>
                  </Card>
                  <Card className="p-4">
                    <p className="text-xs font-medium uppercase text-neutral/55">{t.attendance.statusAbsent}</p>
                    <p className="mt-1 font-display text-2xl font-bold text-danger tabular-nums">{perfData.summary.absent}</p>
                  </Card>
                  <Card className="p-4">
                    <p className="text-xs font-medium uppercase text-neutral/55">{t.hrMod.totalWorkHours}</p>
                    <p className="mt-1 font-display text-2xl font-bold text-primary tabular-nums">
                      {(perfData.summary.totalWorkMinutes / 60).toFixed(1)}j
                    </p>
                  </Card>

                  {empPromotions.length > 0 ? (
                    <PromotionReminderCard
                      title="Jadwal Kenaikan Jabatan"
                      items={empPromotions}
                      actionLink="/employees/promotions"
                      actionLabel="Kelola Kenaikan Jabatan"
                      showEmployeeName={false}
                    />
                  ) : null}
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <Card className="p-5">
                    <div className="mb-3 flex items-center gap-2">
                      <UserCheck className="h-4 w-4 text-primary" aria-hidden="true" />
                      <h3 className="font-display text-sm font-bold text-neutral">Distribusi Kehadiran</h3>
                    </div>
                    {pieData.length === 0 ? (
                      <div className="flex h-52 items-center justify-center text-xs text-neutral/55">
                        Belum ada data absensi pada periode ini.
                      </div>
                    ) : (
                      <div className="h-56 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={pieData}
                              dataKey="value"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={48}
                              outerRadius={78}
                              paddingAngle={3}
                            >
                              {pieData.map((entry) => (
                                <Cell key={entry.name} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </Card>

                  <Card padding="none" className="overflow-hidden lg:col-span-2">
                    <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-primary" aria-hidden="true" />
                        <h3 className="font-display text-sm font-bold text-neutral">Riwayat Absensi Pegawai</h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <DatePicker value={startDate} onChange={setStartDate} isClearable placeholder="Dari" className="w-40" ariaLabel="Start date" />
                        <DatePicker value={endDate} onChange={setEndDate} isClearable placeholder="Sampai" className="w-40" ariaLabel="End date" />
                      </div>
                    </div>

                    {perfData.logs.length === 0 ? (
                      <div className="p-6">
                        <EmptyState icon={<Clock className="h-5 w-5" />} title="Belum ada log absensi" description="Riwayat absensi pegawai akan tampil di sini." />
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full border-collapse text-left text-sm">
                          <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                            <tr>
                              <th className="px-4 py-3">Tanggal</th>
                              <th className="px-4 py-3">Mode</th>
                              <th className="px-4 py-3">Status</th>
                              <th className="px-4 py-3 text-right">Telat</th>
                              <th className="px-4 py-3 text-right">Durasi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-border bg-white">
                            {perfData.logs.map((log) => (
                              <tr key={log.id} className="hover:bg-surface/40">
                                <td className="px-4 py-3 font-medium tabular-nums">{log.date}</td>
                                <td className="px-4 py-3 uppercase text-xs text-neutral/70">{log.workMode ?? 'wfo'}</td>
                                <td className="px-4 py-3">
                                  <Badge
                                    variant={log.status === 'present' ? 'tertiary' : log.status === 'late' || log.status === 'absent' ? 'secondary' : 'neutral'}
                                    className={log.status === 'absent' ? '!bg-danger/10 !text-danger !border-danger/25' : undefined}
                                  >
                                    {log.status}
                                  </Badge>
                                </td>
                                <td className="px-4 py-3 text-right tabular-nums text-xs">{log.lateMinutes}m</td>
                                <td className="px-4 py-3 text-right tabular-nums text-xs font-semibold text-primary">
                                  {(log.workDurationMinutes / 60).toFixed(1)}j
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </Card>

                  {empPromotions.length > 0 ? (
                    <PromotionReminderCard
                      title="Jadwal Kenaikan Jabatan"
                      items={empPromotions}
                      actionLink="/employees/promotions"
                      actionLabel="Kelola Kenaikan Jabatan"
                      showEmployeeName={false}
                    />
                  ) : null}
                </div>
              </div>
            )}
          </>
        ) : null}
      </div>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" />}
        title="Hapus Data Pegawai?"
        description={`Menghapus ${emp?.fullName ?? ''} (${emp?.employeeNumber ?? ''}) akan menghapus permanen kontrak, dokumen, onboarding, jadwal kenaikan jabatan, struktur gaji, serta data cuti, lembur, WFA, SPPD, shift, dan log absensi. Akun user tertaut (jika ada) akan dinonaktifkan, atasan bawahan dilepas, dan riwayat payroll yang sudah dibayar tetap dipertahankan.`}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </DashboardLayout>
  );
}
