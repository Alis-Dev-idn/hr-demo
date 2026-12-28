import { ArrowLeft, CheckSquare, Percent, Send, Sparkles, Square } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AsyncSelect, Badge, Button, Card, CurrencyInput, Input, Select, Skeleton } from '../../components/atoms';
import { AlertBanner, FormField, PageHeader, SearchInput, Tabs } from '../../components/molecules';
import { ConfirmDialog } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { useAuth } from '../../features/auth/auth.context';
import { listEmployeesApi } from '../../features/employees/employees.api';
import type { EmployeeDto } from '../../features/employees/employees.schema';
import {
  createThrBonusApi,
  generateThrMassApi,
  getThrBonusByIdApi,
  listSalaryStructuresApi,
  updateThrBonusApi,
} from '../../features/payroll/payroll.api';
import type { ThrBonusDto } from '../../features/payroll/payroll.schema';
import { listDepartmentsApi } from '../../features/settings/settings.api';
import type { MasterDepartmentDto } from '../../features/settings/settings.schema';
import { loadEmployeeSelectOptions } from '../../lib/async-options';
import { extractApiErrorMessage } from '../../lib/error';
import { getReturnState } from '../../lib/navigation';
import { notify } from '../../lib/toast';
import { formatRp } from '../../utils';

type FormMode = 'bonus' | 'thr';
type BonusValueMode = 'fixed' | 'percentage';
type ThrTargetMode = 'all' | 'selected';

export function PayrollThrBonusFormPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { returnTo } = getReturnState(location.state, '/payroll/thr-bonus');
  const { id: editId } = useParams<{ id: string }>();
  const isEditMode = Boolean(editId);

  const [editingItem, setEditingItem] = useState<ThrBonusDto | null>(null);
  const [isLoadingEdit, setIsLoadingEdit] = useState(Boolean(editId));
  const [confirmEditSubmitAsApproval, setConfirmEditSubmitAsApproval] = useState<boolean | null>(
    null
  );
  const isLocked = Boolean(isEditMode && editingItem && editingItem.status !== 'draft');

  const [mode, setMode] = useState<FormMode>('bonus');
  const [departments, setDepartments] = useState<MasterDepartmentDto[]>([]);

  // Shared period
  const [periodMonth, setPeriodMonth] = useState(String(new Date().getMonth() + 1));
  const [periodYear, setPeriodYear] = useState(String(new Date().getFullYear()));

  // Mode: Bonus (satuan per pegawai, angka tetap atau persentase gaji)
  const [employeeId, setEmployeeId] = useState('');
  const [bonusTitle, setBonusTitle] = useState('');
  const [bonusValueMode, setBonusValueMode] = useState<BonusValueMode>('fixed');
  const [amount, setAmount] = useState('');
  const [percentage, setPercentage] = useState('100');
  const [empBaseSalary, setEmpBaseSalary] = useState<number | null>(null);
  const [basisNote, setBasisNote] = useState('');
  const [isSavingBonus, setIsSavingBonus] = useState(false);

  // Mode: Tahunan / THR (proporsional masa kerja; seluruh pegawai atau check select)
  const [thrTitle, setThrTitle] = useState('THR Keagamaan');
  const [thrTargetMode, setThrTargetMode] = useState<ThrTargetMode>('all');
  const [departmentId, setDepartmentId] = useState('');
  const [empSearch, setEmpSearch] = useState('');
  const [debouncedEmpSearch, setDebouncedEmpSearch] = useState('');
  const [employees, setEmployees] = useState<EmployeeDto[]>([]);
  const [empPage, setEmpPage] = useState(1);
  const [empHasMore, setEmpHasMore] = useState(true);
  const [isEmpLoading, setIsEmpLoading] = useState(false);
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);
  const [isGeneratingThr, setIsGeneratingThr] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.title = `${isEditMode ? 'Edit Draft THR / Bonus' : 'Buat THR / Bonus'} | ${t.common.appName}`;
  }, [isEditMode, t.common.appName]);

  useEffect(() => {
    if (!editId) return;
    setIsLoadingEdit(true);
    void getThrBonusByIdApi(editId)
      .then((item) => {
        setEditingItem(item);
        setMode('bonus');
        setEmployeeId(item.employeeId);
        setBonusTitle(item.title);
        setPeriodMonth(String(item.periodMonth));
        setPeriodYear(String(item.periodYear));
        setAmount(String(item.amount));
        setBasisNote(item.basisNote ?? '');
      })
      .catch((err) => {
        notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
        void navigate(returnTo);
      })
      .finally(() => setIsLoadingEdit(false));
  }, [editId, navigate, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void listDepartmentsApi().then(setDepartments).catch(() => undefined);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedEmpSearch(empSearch), 300);
    return () => window.clearTimeout(timer);
  }, [empSearch]);

  // Preview gaji pokok pegawai yang dipilih pada mode Bonus persentase
  useEffect(() => {
    if (!employeeId) {
      setEmpBaseSalary(null);
      return;
    }
    let active = true;
    void listSalaryStructuresApi({ page: 1, limit: 20 })
      .then((res) => {
        if (!active) return;
        const found = res.items.find((s) => s.employeeId === employeeId);
        setEmpBaseSalary(found ? found.baseSalary : null);
      })
      .catch(() => {
        if (active) setEmpBaseSalary(null);
      });
    return () => {
      active = false;
    };
  }, [employeeId]);

  const loadEmployees = useCallback(
    async (pageNum: number, append: boolean) => {
      setIsEmpLoading(true);
      try {
        const res = await listEmployeesApi({
          page: pageNum,
          limit: 5,
          search: debouncedEmpSearch || undefined,
          departmentId: departmentId || undefined,
        });
        setEmployees((prev) => {
          if (!append) return res.items;
          const seen = new Set(prev.map((e) => e.id));
          return [...prev, ...res.items.filter((e) => !seen.has(e.id))];
        });
        setEmpHasMore(pageNum < res.pagination.totalPages);
        setEmpPage(pageNum);
      } catch (err) {
        notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
      } finally {
        setIsEmpLoading(false);
      }
    },
    [debouncedEmpSearch, departmentId, t.errors.unexpected, t.errors.network]
  );

  useEffect(() => {
    if (mode === 'thr' && thrTargetMode === 'selected') {
      void loadEmployees(1, false);
    }
  }, [mode, thrTargetMode, loadEmployees]);

  useEffect(() => {
    if (mode !== 'thr' || thrTargetMode !== 'selected' || !empHasMore || isEmpLoading) return;
    const node = sentinelRef.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadEmployees(empPage + 1, true);
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [mode, thrTargetMode, empHasMore, isEmpLoading, empPage, loadEmployees]);

  const toggleEmployee = (id: string) => {
    setSelectedEmployeeIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const validateBonusForm = (): { pctNum: number } | null => {
    if (!employeeId) {
      notify.error('Pilih pegawai terlebih dahulu');
      return null;
    }
    if (!bonusTitle.trim()) {
      notify.error('Judul wajib diisi');
      return null;
    }
    const pctNum = Number(percentage);
    if (bonusValueMode === 'percentage' && (!Number.isFinite(pctNum) || pctNum <= 0)) {
      notify.error('Masukkan persentase gaji yang valid (> 0%)');
      return null;
    }
    if (bonusValueMode === 'fixed' && (Number(amount) || 0) <= 0) {
      notify.error('Masukkan nominal yang valid (> Rp 0)');
      return null;
    }
    return { pctNum };
  };

  const handleSaveBonus = async (submitAsApproval: boolean) => {
    if (isLocked) return;
    const valid = validateBonusForm();
    if (!valid) return;

    if (isEditMode && confirmEditSubmitAsApproval === null) {
      setConfirmEditSubmitAsApproval(submitAsApproval);
      return;
    }

    setIsSavingBonus(true);
    try {
      if (isEditMode && editId) {
        await updateThrBonusApi(editId, {
          title: bonusTitle.trim(),
          periodMonth: Number(periodMonth),
          periodYear: Number(periodYear),
          amountMode: bonusValueMode,
          amount: bonusValueMode === 'fixed' ? Math.max(0, Number(amount) || 0) : 0,
          percentage: bonusValueMode === 'percentage' ? valid.pctNum : undefined,
          basisNote: basisNote.trim() || null,
          submitAsApproval,
        });
        setConfirmEditSubmitAsApproval(null);
        notify.success(
          submitAsApproval
            ? 'THR / Bonus berhasil di-submit untuk persetujuan'
            : 'Perubahan draft THR / Bonus berhasil disimpan'
        );
      } else {
        await createThrBonusApi({
          employeeId,
          kind: 'bonus',
          title: bonusTitle.trim(),
          periodMonth: Number(periodMonth),
          periodYear: Number(periodYear),
          amountMode: bonusValueMode,
          amount: bonusValueMode === 'fixed' ? Math.max(0, Number(amount) || 0) : 0,
          percentage: bonusValueMode === 'percentage' ? valid.pctNum : undefined,
          basisNote: basisNote.trim() || null,
          submitAsApproval,
        });
        notify.success(
          submitAsApproval ? 'Bonus berhasil di-submit untuk persetujuan' : 'Bonus disimpan sebagai Draft'
        );
      }
      void navigate(returnTo);
    } catch (err) {
      setConfirmEditSubmitAsApproval(null);
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSavingBonus(false);
    }
  };

  const handleGenerateThr = async (submitAsApproval: boolean) => {
    if (!thrTitle.trim()) {
      notify.error('Judul THR wajib diisi');
      return;
    }
    if (thrTargetMode === 'selected' && selectedEmployeeIds.length === 0) {
      notify.error('Pilih minimal 1 pegawai terlebih dahulu');
      return;
    }
    setIsGeneratingThr(true);
    try {
      const res = await generateThrMassApi({
        title: thrTitle.trim(),
        periodMonth: Number(periodMonth),
        periodYear: Number(periodYear),
        departmentId: departmentId || undefined,
        employeeIds: thrTargetMode === 'selected' ? selectedEmployeeIds : undefined,
        submitAsApproval,
      });
      const skipDetails: string[] = [];
      if (res.skippedNoSalaryCount > 0) {
        skipDetails.push(`${res.skippedNoSalaryCount} belum punya gaji pokok`);
      }
      if (res.skippedDuplicateCount > 0) {
        skipDetails.push(`${res.skippedDuplicateCount} sudah ada pada periode/judul ini`);
      }
      if (res.createdCount === 0 && skipDetails.length > 0) {
        notify.info(`Tidak ada THR dibuat (${skipDetails.join(', ')}).`);
      } else if (skipDetails.length > 0) {
        notify.success(`${res.createdCount} THR dibuat (${skipDetails.join(', ')})`);
      } else {
        notify.success(
          submitAsApproval
            ? `${res.createdCount} THR tahunan berhasil di-submit untuk persetujuan`
            : `${res.createdCount} draft THR tahunan berhasil dibuat`
        );
      }
      void navigate(returnTo);
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsGeneratingThr(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  const estimatedBonusFromPct =
    empBaseSalary && Number(percentage) > 0
      ? Math.round(empBaseSalary * (Number(percentage) / 100))
      : null;

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-6">
        <PageHeader
          title={isEditMode ? 'Edit Draft THR / Bonus' : 'Buat THR / Bonus'}
          subtitle={
            isEditMode
              ? 'Perbarui data draft atau langsung Submit untuk diajukan ke persetujuan.'
              : 'Pilih mode Bonus (nominal tetap atau persentase gaji per pegawai) atau Tahunan/THR (hitungan proporsional masa kerja).'
          }
          action={
            <Button variant="ghost" onClick={() => navigate(returnTo)}>
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Kembali
            </Button>
          }
        />

        {isLocked ? (
          <AlertBanner
            variant="info"
            message="Data THR / Bonus ini sudah diajukan dan terkunci, sehingga tidak dapat diedit lagi."
          />
        ) : null}

        {isLoadingEdit ? (
          <Card className="space-y-4 p-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-32 w-full" />
          </Card>
        ) : (
        <Card className="space-y-6 p-5 sm:p-6">
          {!isEditMode ? (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold text-neutral">Jenis Pemberian</p>
                <p className="text-xs text-neutral/60">
                  Bonus diinput per pegawai; Tahunan menghitung THR proporsional masa kerja.
                </p>
              </div>
              <Tabs
                variant="segmented"
                mobilePlacement="inline"
                activeId={mode}
                onChange={(id) => setMode(id as FormMode)}
                items={[
                  { id: 'bonus', label: 'Bonus' },
                  { id: 'thr', label: 'Tahunan (THR)' },
                ]}
              />
            </div>
          ) : editingItem ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface/50 px-4 py-3">
              <div>
                <p className="text-xs text-neutral/60">Pegawai Penerima</p>
                <p className="text-sm font-bold text-neutral">
                  {editingItem.fullName} ({editingItem.employeeNumber})
                </p>
              </div>
              <Badge variant={editingItem.kind === 'thr' ? 'secondary' : 'primary'}>
                {editingItem.kind === 'thr' ? 'Tahunan (THR)' : 'Bonus'}
              </Badge>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="thr-bonus-month" label="Bulan Payroll" required>
              <Input
                id="thr-bonus-month"
                type="number"
                min={1}
                max={12}
                value={periodMonth}
                onChange={(e) => setPeriodMonth(e.target.value)}
                required
              />
            </FormField>
            <FormField id="thr-bonus-year" label="Tahun" required>
              <Input
                id="thr-bonus-year"
                type="number"
                min={2020}
                max={2100}
                value={periodYear}
                onChange={(e) => setPeriodYear(e.target.value)}
                required
              />
            </FormField>
          </div>

          {mode === 'bonus' ? (
            <div className="space-y-5 border-t border-border pt-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {!isEditMode ? (
                  <FormField id="bonus-emp" label="Pegawai" required>
                    <AsyncSelect
                      id="bonus-emp"
                      value={employeeId}
                      onChange={setEmployeeId}
                      loadOptions={loadEmployeeSelectOptions}
                      placeholder="Cari nama atau NIP pegawai..."
                    />
                  </FormField>
                ) : null}
                <FormField id="bonus-title" label="Judul" required>
                  <Input
                    id="bonus-title"
                    value={bonusTitle}
                    onChange={(e) => setBonusTitle(e.target.value)}
                    placeholder="Contoh: Bonus Kinerja Q4"
                    disabled={isLocked}
                    required
                  />
                </FormField>
              </div>

              <div className="space-y-3 rounded-2xl border border-border bg-surface/40 p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-neutral/70">
                    Metode Perhitungan Nilai Bonus
                  </p>
                  <Tabs
                    variant="segmented"
                    mobilePlacement="inline"
                    activeId={bonusValueMode}
                    onChange={(id) => setBonusValueMode(id as BonusValueMode)}
                    items={[
                      { id: 'fixed', label: 'Nominal (Rp)' },
                      { id: 'percentage', label: 'Persentase Gaji (%)' },
                    ]}
                  />
                </div>

                {bonusValueMode === 'fixed' ? (
                  <FormField id="bonus-amount" label="Nominal Bonus (Rp)" required>
                    <CurrencyInput
                      id="bonus-amount"
                      mode="currency"
                      value={amount}
                      onChange={setAmount}
                      required
                    />
                  </FormField>
                ) : (
                  <div className="space-y-2">
                    <FormField
                      id="bonus-pct"
                      label="Persentase dari Gaji Pokok (%)"
                      hint="Contoh: 100 = 100% gaji pokok pegawai terpilih, 50 = 50% gaji pokok."
                      required
                    >
                      <div className="relative">
                        <Input
                          id="bonus-pct"
                          type="number"
                          min={1}
                          max={1000}
                          step="0.5"
                          value={percentage}
                          onChange={(e) => setPercentage(e.target.value)}
                          className="pr-10"
                          required
                        />
                        <Percent
                          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral/50"
                          aria-hidden="true"
                        />
                      </div>
                    </FormField>
                    {estimatedBonusFromPct !== null ? (
                      <p className="text-xs font-medium text-primary tabular-nums">
                        Estimasi nilai bonus: {formatRp(estimatedBonusFromPct)} (dari gaji pokok{' '}
                        {formatRp(empBaseSalary ?? 0)})
                      </p>
                    ) : null}
                  </div>
                )}
              </div>

              <FormField id="bonus-note" label="Catatan Dasar (Opsional)">
                <Input
                  id="bonus-note"
                  value={basisNote}
                  onChange={(e) => setBasisNote(e.target.value)}
                  placeholder="Keterangan tambahan atau dasar perhitungan..."
                />
              </FormField>

              <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigate(returnTo)}
                >
                  {t.common.cancel}
                </Button>
                {!isLocked ? (
                  <>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={isSavingBonus}
                      onClick={() => void handleSaveBonus(false)}
                    >
                      Simpan Draft
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      disabled={isSavingBonus}
                      onClick={() => void handleSaveBonus(true)}
                    >
                      <Send className="mr-1.5 h-3.5 w-3.5" />
                      Submit
                    </Button>
                  </>
                ) : null}
              </div>
            </div>
          ) : (
            <div className="space-y-5 border-t border-border pt-5">
              <AlertBanner
                variant="info"
                message="Perhitungan Tahunan (THR) otomatis mengikuti masa kerja: masa kerja ≥ 12 bulan mendapat 100% Gaji Pokok; < 12 bulan dihitung proporsional (bulan kerja / 12 × Gaji Pokok)."
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField id="thr-title" label="Judul THR Tahunan" required>
                  <Input
                    id="thr-title"
                    value={thrTitle}
                    onChange={(e) => setThrTitle(e.target.value)}
                    placeholder="THR Keagamaan / Tahunan"
                    required
                  />
                </FormField>
                <FormField id="thr-dept" label="Filter Departemen (Opsional)">
                  <Select
                    id="thr-dept"
                    value={departmentId}
                    onChange={setDepartmentId}
                    options={[
                      { value: '', label: 'Semua Departemen' },
                      ...departments.map((d) => ({ value: d._id, label: d.name })),
                    ]}
                  />
                </FormField>
              </div>

              <div className="space-y-3 rounded-2xl border border-border bg-surface/40 p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral/70">
                      Target Penerima THR Tahunan
                    </p>
                    <p className="text-xs text-neutral/60">
                      Buat untuk seluruh pegawai aktif atau pilih satuan lewat daftar ceklis.
                    </p>
                  </div>
                  <Tabs
                    variant="segmented"
                    mobilePlacement="inline"
                    activeId={thrTargetMode}
                    onChange={(id) => setThrTargetMode(id as ThrTargetMode)}
                    items={[
                      { id: 'all', label: 'Seluruh Pegawai' },
                      { id: 'selected', label: 'Pilih Pegawai' },
                    ]}
                  />
                </div>

                {thrTargetMode === 'selected' ? (
                  <div className="space-y-3 pt-2">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <SearchInput
                        value={empSearch}
                        onChange={setEmpSearch}
                        placeholder="Cari nama atau NIP pegawai..."
                        clearLabel={t.common.clear}
                        className="flex-1"
                      />
                      <div className="flex items-center gap-2">
                        <Badge variant="primary" className="tabular-nums">
                          {selectedEmployeeIds.length} dipilih
                        </Badge>
                        {selectedEmployeeIds.length > 0 ? (
                          <Button
                            type="button"
                            variant="ghost"
                            className="h-9 px-3 text-xs"
                            onClick={() => setSelectedEmployeeIds([])}
                          >
                            Bersihkan
                          </Button>
                        ) : null}
                      </div>
                    </div>

                    <div className="max-h-80 overflow-y-auto rounded-xl border border-border bg-white divide-y divide-border/70">
                      {employees.length === 0 && isEmpLoading ? (
                        <div className="space-y-2 p-4">
                          {[1, 2, 3].map((i) => (
                            <Skeleton key={i} className="h-10 w-full" />
                          ))}
                        </div>
                      ) : employees.length === 0 ? (
                        <p className="p-6 text-center text-xs text-neutral/60">
                          Tidak ada pegawai ditemukan.
                        </p>
                      ) : (
                        employees.map((emp) => {
                          const checked = selectedEmployeeIds.includes(emp.id);
                          return (
                            <button
                              key={emp.id}
                              type="button"
                              onClick={() => toggleEmployee(emp.id)}
                              className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-surface/60 ${
                                checked ? 'bg-primary/5' : ''
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                {checked ? (
                                  <CheckSquare className="h-4 w-4 shrink-0 text-primary" />
                                ) : (
                                  <Square className="h-4 w-4 shrink-0 text-neutral/40" />
                                )}
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-neutral">
                                    {emp.fullName}
                                  </p>
                                  <p className="truncate text-xs text-neutral/60">
                                    {emp.employeeNumber || '-'} · {emp.position?.name || '-'} ·{' '}
                                    {emp.department?.name || '-'}
                                  </p>
                                </div>
                              </div>
                              <Badge variant={checked ? 'primary' : 'neutral'}>
                                {checked ? 'Terpilih' : 'Pilih'}
                              </Badge>
                            </button>
                          );
                        })
                      )}
                      {empHasMore ? (
                        <div ref={sentinelRef} className="p-3 text-center text-xs text-neutral/50">
                          {isEmpLoading ? 'Memuat pegawai...' : 'Gulir untuk memuat lebih banyak'}
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigate(returnTo)}
                >
                  {t.common.cancel}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isGeneratingThr}
                  onClick={() => void handleGenerateThr(false)}
                >
                  <Sparkles className="mr-1.5 h-4 w-4" />
                  {isGeneratingThr ? 'Memproses...' : 'Buat Draft THR'}
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  disabled={isGeneratingThr}
                  onClick={() => void handleGenerateThr(true)}
                >
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                  {isGeneratingThr ? 'Memproses...' : 'Submit'}
                </Button>
              </div>
            </div>
          )}
        </Card>
        )}
      </div>

      <ConfirmDialog
        isOpen={confirmEditSubmitAsApproval !== null}
        title={confirmEditSubmitAsApproval ? 'Konfirmasi Submit THR / Bonus' : 'Konfirmasi Simpan Draft'}
        description={
          confirmEditSubmitAsApproval
            ? 'Submit data ini untuk langsung diajukan ke persetujuan? Setelah di-submit, data tidak dapat diedit lagi.'
            : 'Simpan perubahan pada draft THR / Bonus ini?'
        }
        confirmLabel={confirmEditSubmitAsApproval ? 'Ya, Submit' : 'Ya, Simpan'}
        cancelLabel={t.common.cancel}
        isLoading={isSavingBonus}
        onConfirm={() => void handleSaveBonus(Boolean(confirmEditSubmitAsApproval))}
        onCancel={() => setConfirmEditSubmitAsApproval(null)}
      />
    </DashboardLayout>
  );
}
