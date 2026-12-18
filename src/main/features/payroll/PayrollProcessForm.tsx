import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AsyncSelect, Button, Checkbox, DatePicker, Input, Select, Skeleton } from '../../components/atoms';
import { FormField, SearchInput, Tabs } from '../../components/molecules';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { loadEmployeeSelectOptions } from '../../lib/async-options';
import { extractApiErrorMessage } from '../../lib/error';
import { hasModuleAccess, hasPermission, isAdminOrSuperAdmin } from '../../lib/rbac';
import { notify } from '../../lib/toast';
import { useAuth } from '../auth/auth.context';
import { listEmployeesApi } from '../employees/employees.api';
import type { EmployeeDto } from '../employees/employees.schema';
import { listDepartmentsApi, listPositionsApi } from '../settings/settings.api';
import type { MasterDepartmentDto, MasterPositionDto } from '../settings/settings.schema';
import {
  createPayrollRunApi,
  updatePayrollRunApi,
} from './payroll.api';

const MONTH_OPTIONS = [
  { value: '1', label: 'Januari (1)' },
  { value: '2', label: 'Februari (2)' },
  { value: '3', label: 'Maret (3)' },
  { value: '4', label: 'April (4)' },
  { value: '5', label: 'Mei (5)' },
  { value: '6', label: 'Juni (6)' },
  { value: '7', label: 'Juli (7)' },
  { value: '8', label: 'Agustus (8)' },
  { value: '9', label: 'September (9)' },
  { value: '10', label: 'Oktober (10)' },
  { value: '11', label: 'November (11)' },
  { value: '12', label: 'Desember (12)' },
];

export function getMonthCutoffRange(year: number, month: number): { start: string; end: string } {
  const safeYear = Number.isFinite(year) ? Math.max(2020, Math.min(2100, Math.trunc(year))) : new Date().getFullYear();
  const safeMonth = Number.isFinite(month) ? Math.max(1, Math.min(12, Math.trunc(month))) : new Date().getMonth() + 1;
  const pad = (n: number) => String(n).padStart(2, '0');
  const lastDay = new Date(safeYear, safeMonth, 0).getDate();
  return {
    start: `${safeYear}-${pad(safeMonth)}-01`,
    end: `${safeYear}-${pad(safeMonth)}-${pad(lastDay)}`,
  };
}

export interface PayrollProcessFormProps {
  mode: 'create' | 'edit';
  runId?: string;
  initialValues?: {
    periodMonth: number;
    periodYear: number;
    cutoffStartDate: string;
    cutoffEndDate: string;
    includeReimbursements: boolean;
    includeThrBonuses: boolean;
    supervisorEmployeeId?: string | null;
    supervisorLabel?: string;
    selectedEmployees?: Array<{ id: string; label: string }>;
    notes?: string | null;
  };
  onCancel: () => void;
  onSuccess: (runId: string) => void;
}

export function PayrollProcessForm({
  mode,
  runId,
  initialValues,
  onCancel,
  onSuccess,
}: PayrollProcessFormProps) {
  const { t } = useI18n();
  const { user } = useAuth();
  const canAssignSupervisor =
    isAdminOrSuperAdmin(user) ||
    hasPermission(user, PermissionSubMenuCode.MENU_PROSES_PAYROLL, PermissionActionCode.SUPERVISOR);
  const canIncludeReimbursement = hasModuleAccess(
    user,
    'payrollReimbursementEnabled',
    PermissionSubMenuCode.MENU_REIMBURSEMENT,
    PermissionActionCode.READ,
  );
  const canIncludeThrBonus = hasModuleAccess(
    user,
    'payrollThrBonusEnabled',
    PermissionSubMenuCode.MENU_THR_BONUS,
    PermissionActionCode.READ,
  );
  const now = new Date();
  const initMonth = initialValues?.periodMonth ?? now.getMonth() + 1;
  const initYear = initialValues?.periodYear ?? now.getFullYear();
  const defaultRange = getMonthCutoffRange(initYear, initMonth);

  const [periodMonth, setPeriodMonth] = useState(String(initMonth));
  const [periodYear, setPeriodYear] = useState(String(initYear));
  const [cutoffStart, setCutoffStart] = useState(initialValues?.cutoffStartDate ?? defaultRange.start);
  const [cutoffEnd, setCutoffEnd] = useState(initialValues?.cutoffEndDate ?? defaultRange.end);

  const [targetScope, setTargetScope] = useState<'all' | 'selected'>(
    initialValues?.selectedEmployees && initialValues.selectedEmployees.length > 0 ? 'selected' : 'all'
  );
  const [selectedEmployees, setSelectedEmployees] = useState<
    Array<{
      id: string;
      label: string;
      employeeNumber?: string;
      departmentName?: string;
      positionName?: string;
    }>
  >(initialValues?.selectedEmployees ?? []);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [targetSearch, setTargetSearch] = useState('');
  const [debouncedTargetSearch, setDebouncedTargetSearch] = useState('');
  const [targetDeptId, setTargetDeptId] = useState('');
  const [targetPosId, setTargetPosId] = useState('');
  const [targetList, setTargetList] = useState<EmployeeDto[]>([]);
  const [targetPage, setTargetPage] = useState(1);
  const [targetHasMore, setTargetHasMore] = useState(false);
  const [targetTotal, setTargetTotal] = useState(0);
  const [isLoadingTargetList, setIsLoadingTargetList] = useState(false);
  const [attendancePreviewMap, setAttendancePreviewMap] = useState<
    Record<string, { presentDays: number; absentDays: number }>
  >({});
  const targetScrollRef = useRef<HTMLDivElement | null>(null);
  const targetSentinelRef = useRef<HTMLDivElement | null>(null);

  const [supervisorEmployeeId, setSupervisorEmployeeId] = useState(initialValues?.supervisorEmployeeId ?? '');
  const [supervisorLabel, setSupervisorLabel] = useState(initialValues?.supervisorLabel ?? '');
  const [supDeptId, setSupDeptId] = useState('');
  const [supPosId, setSupPosId] = useState('');

  const [includeReimb, setIncludeReimb] = useState(initialValues?.includeReimbursements ?? true);
  const [includeThr, setIncludeThr] = useState(initialValues?.includeThrBonuses ?? true);
  const [notes, setNotes] = useState(initialValues?.notes ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [departments, setDepartments] = useState<MasterDepartmentDto[]>([]);
  const [positions, setPositions] = useState<MasterPositionDto[]>([]);

  useEffect(() => {
    void listDepartmentsApi().then((list) => setDepartments(list.filter((d) => d.isActive))).catch(() => undefined);
    void listPositionsApi().then((list) => setPositions(list.filter((p) => p.isActive))).catch(() => undefined);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedTargetSearch(targetSearch.trim());
    }, 250);
    return () => window.clearTimeout(timer);
  }, [targetSearch]);

  const fetchTargetEmployees = useCallback(
    async (pageNum: number, append: boolean) => {
      setIsLoadingTargetList(true);
      try {
        const hasCutoff = Boolean(cutoffStart && cutoffEnd);
        const res = await listEmployeesApi({
          page: pageNum,
          limit: 5,
          search: debouncedTargetSearch || undefined,
          departmentId: targetDeptId || undefined,
          positionId: targetPosId || undefined,
          includeAttendanceSummary: hasCutoff,
          cutoffStartDate: hasCutoff ? cutoffStart : undefined,
          cutoffEndDate: hasCutoff ? cutoffEnd : undefined,
        });
        setTargetList((prev) => (append ? [...prev, ...res.items] : res.items));
        const pageSummary: Record<string, { presentDays: number; absentDays: number }> = {};
        for (const emp of res.items) {
          if (emp.attendanceSummary) {
            pageSummary[emp.id] = emp.attendanceSummary;
          }
        }
        setAttendancePreviewMap((prev) => (append ? { ...prev, ...pageSummary } : pageSummary));
        setTargetPage(pageNum);
        setTargetHasMore(res.pagination.page < res.pagination.totalPages);
        setTargetTotal(res.pagination.total);
      } catch {
        // ignore silently
      } finally {
        setIsLoadingTargetList(false);
      }
    },
    [debouncedTargetSearch, targetDeptId, targetPosId, cutoffStart, cutoffEnd]
  );

  useEffect(() => {
    if (targetScope !== 'selected') return;
    void fetchTargetEmployees(1, false);
  }, [targetScope, fetchTargetEmployees]);

  useEffect(() => {
    if (targetScope !== 'selected' || !targetHasMore || !targetSentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isLoadingTargetList) {
          void fetchTargetEmployees(targetPage + 1, true);
        }
      },
      { root: targetScrollRef.current, threshold: 0.1 }
    );
    observer.observe(targetSentinelRef.current);
    return () => observer.disconnect();
  }, [targetScope, targetHasMore, isLoadingTargetList, targetPage, fetchTargetEmployees]);

  const selectedEmployeeIdSet = useMemo(
    () => new Set(selectedEmployees.map((e) => e.id)),
    [selectedEmployees]
  );

  const toggleTargetEmployee = (emp: {
    id: string;
    fullName: string;
    employeeNumber: string;
    departmentName?: string;
    positionName?: string;
  }) => {
    const label = `${emp.fullName} (${emp.employeeNumber})`;
    setSelectedEmployees((prev) =>
      prev.some((x) => x.id === emp.id)
        ? prev.filter((x) => x.id !== emp.id)
        : [
            ...prev,
            {
              id: emp.id,
              label,
              employeeNumber: emp.employeeNumber,
              departmentName: emp.departmentName,
              positionName: emp.positionName,
            },
          ]
    );
  };

  const handleSelectAllLoaded = () => {
    setSelectedEmployees((prev) => {
      const existing = new Set(prev.map((x) => x.id));
      const additions = targetList
        .filter((emp) => !existing.has(emp.id))
        .map((emp) => ({
          id: emp.id,
          label: `${emp.fullName} (${emp.employeeNumber})`,
          employeeNumber: emp.employeeNumber,
          departmentName: emp.department?.name ?? '-',
          positionName: emp.position?.name ?? '-',
        }));
      return [...prev, ...additions];
    });
  };

  const displayedTargetRows = useMemo(() => {
    if (!showSelectedOnly) {
      return targetList.map((emp) => ({
        id: emp.id,
        fullName: emp.fullName,
        employeeNumber: emp.employeeNumber,
        departmentName: emp.department?.name ?? '-',
        positionName: emp.position?.name ?? '-',
      }));
    }
    const targetById = new Map(targetList.map((e) => [e.id, e]));
    const q = debouncedTargetSearch.toLowerCase();
    return selectedEmployees
      .map((sel) => {
        const match = targetById.get(sel.id);
        if (match) {
          return {
            id: match.id,
            fullName: match.fullName,
            employeeNumber: match.employeeNumber,
            departmentName: match.department?.name ?? '-',
            positionName: match.position?.name ?? '-',
          };
        }
        const m = sel.label.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
        return {
          id: sel.id,
          fullName: m ? (m[1] ?? sel.label) : sel.label,
          employeeNumber: sel.employeeNumber ?? (m ? (m[2] ?? '-') : '-'),
          departmentName: sel.departmentName ?? '-',
          positionName: sel.positionName ?? '-',
        };
      })
      .filter((row) =>
        !q
          ? true
          : row.fullName.toLowerCase().includes(q) ||
            row.employeeNumber.toLowerCase().includes(q)
      );
  }, [showSelectedOnly, targetList, selectedEmployees, debouncedTargetSearch]);

  const deptOptions = useMemo(
    () => [
      { value: '', label: 'Semua Departemen' },
      ...departments.map((d) => ({ value: d._id, label: d.name })),
    ],
    [departments]
  );

  const targetPosOptions = useMemo(() => {
    const filtered = targetDeptId
      ? positions.filter((p) => p.departmentId === targetDeptId)
      : positions;
    return [
      { value: '', label: 'Semua Jabatan' },
      ...filtered.map((p) => ({ value: p._id, label: p.name })),
    ];
  }, [positions, targetDeptId]);

  const supPosOptions = useMemo(() => {
    const filtered = supDeptId
      ? positions.filter((p) => p.departmentId === supDeptId)
      : positions;
    return [
      { value: '', label: 'Semua Jabatan' },
      ...filtered.map((p) => ({ value: p._id, label: p.name })),
    ];
  }, [positions, supDeptId]);

  const handleMonthChange = (nextMonthStr: string) => {
    setPeriodMonth(nextMonthStr);
    const y = Number(periodYear);
    const m = Number(nextMonthStr);
    if (y >= 2020 && y <= 2100 && m >= 1 && m <= 12) {
      const range = getMonthCutoffRange(y, m);
      setCutoffStart(range.start);
      setCutoffEnd(range.end);
    }
  };

  const handleYearChange = (nextYearStr: string) => {
    setPeriodYear(nextYearStr);
    const y = Number(nextYearStr);
    const m = Number(periodMonth);
    if (y >= 2020 && y <= 2100 && m >= 1 && m <= 12) {
      const range = getMonthCutoffRange(y, m);
      setCutoffStart(range.start);
      setCutoffEnd(range.end);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (targetScope === 'selected' && selectedEmployees.length === 0) {
      notify.error('Pilih minimal 1 pegawai terlebih dahulu');
      return;
    }
    setIsSubmitting(true);
    const payload = {
      periodMonth: Number(periodMonth),
      periodYear: Number(periodYear),
      cutoffStartDate: cutoffStart,
      cutoffEndDate: cutoffEnd,
      supervisorEmployeeId: canAssignSupervisor ? (supervisorEmployeeId || undefined) : undefined,
      employeeIds: targetScope === 'selected' ? selectedEmployees.map((x) => x.id) : undefined,
      includeReimbursements: canIncludeReimbursement ? includeReimb : false,
      includeThrBonuses: canIncludeThrBonus ? includeThr : false,
      notes: notes.trim() || null,
    };

    try {
      if (mode === 'edit' && runId) {
        await updatePayrollRunApi(runId, payload);
        notify.success('Proses payroll berhasil diperbarui & dihitung ulang');
        onSuccess(runId);
      } else {
        const res = await createPayrollRunApi(payload);
        notify.success('Proses payroll berhasil dibuat (Draft)');
        onSuccess(res.id);
      }
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-6">
      {/* Periode & Cut-off */}
      <div className="space-y-4 rounded-xl border border-border bg-surface/30 p-4 sm:p-5">
        <div>
          <h3 className="text-sm font-semibold text-neutral">Periode &amp; Tanggal Cut-off</h3>
          <p className="text-xs text-neutral/60">
            Tanggal cut-off otomatis menyesuaikan bulan dan tahun yang dipilih, dan dapat disesuaikan manual jika perlu.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FormField id="pr-m" label="Bulan" required>
            <Select
              id="pr-m"
              value={periodMonth}
              onChange={handleMonthChange}
              options={MONTH_OPTIONS}
            />
          </FormField>
          <FormField id="pr-y" label="Tahun" required>
            <Input
              id="pr-y"
              type="number"
              min={2020}
              max={2100}
              value={periodYear}
              onChange={(e) => handleYearChange(e.target.value)}
              required
            />
          </FormField>
          <FormField id="pr-cs" label="Cut-off Mulai" required>
            <DatePicker id="pr-cs" value={cutoffStart} onChange={setCutoffStart} />
          </FormField>
          <FormField id="pr-ce" label="Cut-off Selesai" required>
            <DatePicker id="pr-ce" value={cutoffEnd} onChange={setCutoffEnd} min={cutoffStart} />
          </FormField>
        </div>
      </div>

      {/* Target Pegawai */}
      <div className="space-y-3 rounded-xl border border-border bg-surface/30 p-4 sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-neutral">Target Pegawai</h3>
            <p className="text-xs text-neutral/60">
              Pilih seluruh pegawai aktif atau saring berdasarkan departemen dan jabatan.
            </p>
          </div>
          <Tabs
            variant="segmented"
            activeId={targetScope}
            onChange={(id) => setTargetScope(id as 'all' | 'selected')}
            items={[
              { id: 'all', label: 'Seluruh Pegawai' },
              { id: 'selected', label: `Pilih Pegawai (${selectedEmployees.length})` },
            ]}
          />
        </div>

        {targetScope === 'selected' ? (
          <div className="space-y-3 rounded-xl border border-border bg-white p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <FormField id="pr-target-search" label="Cari Pegawai">
                <SearchInput
                  value={targetSearch}
                  onChange={setTargetSearch}
                  placeholder="Nama atau NIP..."
                  clearLabel={t.common.clear}
                />
              </FormField>
              <FormField id="pr-target-dept" label="Filter Departemen">
                <Select
                  id="pr-target-dept"
                  value={targetDeptId}
                  onChange={(val) => {
                    setTargetDeptId(val);
                    setTargetPosId('');
                  }}
                  options={deptOptions}
                />
              </FormField>
              <FormField id="pr-target-pos" label="Filter Jabatan">
                <Select
                  id="pr-target-pos"
                  value={targetPosId}
                  onChange={setTargetPosId}
                  options={targetPosOptions}
                />
              </FormField>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <Checkbox
                  id="pr-target-selected-only"
                  checked={showSelectedOnly}
                  onChange={(e) => setShowSelectedOnly(e.target.checked)}
                  label={`Tampilkan terpilih saja (${selectedEmployees.length})`}
                />
                {!showSelectedOnly ? (
                  <span className="font-medium text-neutral/70 tabular-nums">
                    {targetTotal} pegawai sesuai filter
                  </span>
                ) : null}
              </div>
              <div className="flex items-center gap-2">
                {!showSelectedOnly && targetList.length > 0 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleSelectAllLoaded}
                  >
                    Pilih Semua Tampil ({targetList.length})
                  </Button>
                ) : null}
                {selectedEmployees.length > 0 ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedEmployees([])}
                  >
                    Bersihkan Pilihan
                  </Button>
                ) : null}
              </div>
            </div>

            <div
              ref={targetScrollRef}
              className="max-h-72 overflow-y-auto rounded-xl border border-border"
            >
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 z-10 border-b border-border bg-surface text-xs uppercase text-neutral/65">
                  <tr>
                    <th className="w-10 px-3 py-2.5 text-center">Pilih</th>
                    <th className="px-3 py-2.5">Pegawai</th>
                    <th className="px-3 py-2.5">Departemen</th>
                    <th className="px-3 py-2.5">Jabatan</th>
                    <th className="px-3 py-2.5 text-right">Hadir (Periode)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {displayedTargetRows.length === 0 && (showSelectedOnly || !isLoadingTargetList) ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-xs text-neutral/60">
                        {showSelectedOnly
                          ? 'Belum ada pegawai yang dipilih.'
                          : 'Tidak ada pegawai yang sesuai filter.'}
                      </td>
                    </tr>
                  ) : (
                    displayedTargetRows.map((emp) => {
                      const isChecked = selectedEmployeeIdSet.has(emp.id);
                      const attSummary = attendancePreviewMap[emp.id];
                      return (
                        <tr
                          key={emp.id}
                          onClick={() => toggleTargetEmployee(emp)}
                          className={`cursor-pointer transition-colors hover:bg-surface/60 ${
                            isChecked ? 'bg-primary/5' : ''
                          }`}
                        >
                          <td
                            className="px-3 py-2.5 text-center"
                            onClick={(ev) => ev.stopPropagation()}
                          >
                            <Checkbox
                              id={`pr-emp-chk-${emp.id}`}
                              checked={isChecked}
                              onChange={() => toggleTargetEmployee(emp)}
                            />
                          </td>
                          <td className="px-3 py-2.5">
                            <p className="font-medium text-neutral">{emp.fullName}</p>
                            <p className="text-xs text-neutral/60">{emp.employeeNumber}</p>
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral/75">
                            {emp.departmentName}
                          </td>
                          <td className="px-3 py-2.5 text-xs text-neutral/75">
                            {emp.positionName}
                          </td>
                          <td className="px-3 py-2.5 text-right text-xs tabular-nums">
                            {attSummary ? (
                              <span
                                className={
                                  attSummary.presentDays > 0
                                    ? 'font-semibold text-primary'
                                    : 'text-neutral/50'
                                }
                              >
                                {attSummary.presentDays} hr
                              </span>
                            ) : isLoadingTargetList ? (
                              <span className="text-neutral/40">...</span>
                            ) : (
                              <span className="text-neutral/40">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
              {!showSelectedOnly && isLoadingTargetList ? (
                <div className="space-y-2 p-3">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-full" />
                </div>
              ) : null}
              {!showSelectedOnly && targetHasMore ? (
                <div ref={targetSentinelRef} className="h-4" />
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {/* Penanggung Jawab / Supervisor */}
      {canAssignSupervisor ? (
      <div className="space-y-3 rounded-xl border border-border bg-surface/30 p-4 sm:p-5">
        <div>
          <h3 className="text-sm font-semibold text-neutral">
            Penanggung Jawab / Supervisor Slip Gaji (Opsional)
          </h3>
          <p className="text-xs text-neutral/60">
            Kosongkan untuk otomatis memakai nama &amp; jabatan akun pegawai pembuat proses payroll.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FormField id="pr-sup-dept" label="Filter Departemen">
            <Select
              id="pr-sup-dept"
              value={supDeptId}
              onChange={(val) => {
                setSupDeptId(val);
                setSupPosId('');
              }}
              options={deptOptions}
            />
          </FormField>
          <FormField id="pr-sup-pos" label="Filter Jabatan">
            <Select
              id="pr-sup-pos"
              value={supPosId}
              onChange={setSupPosId}
              options={supPosOptions}
            />
          </FormField>
        </div>

        <FormField id="pr-sup" label="Pilih Penanggung Jawab">
          <AsyncSelect
            id="pr-sup"
            value={supervisorEmployeeId}
            selectedOption={
              supervisorEmployeeId && supervisorLabel
                ? { value: supervisorEmployeeId, label: supervisorLabel }
                : null
            }
            staticPrefixOptions={[{ value: '', label: '— Otomatis (Akun Pembuat) —' }]}
            reloadKey={`${supDeptId}-${supPosId}`}
            onChange={(val, opt) => {
              setSupervisorEmployeeId(val);
              setSupervisorLabel(val ? (opt?.label ?? val) : '');
            }}
            loadOptions={(p) =>
              loadEmployeeSelectOptions(p, {
                departmentId: supDeptId || undefined,
                positionId: supPosId || undefined,
              })
            }
            placeholder="Pilih supervisor (opsional)..."
          />
        </FormField>
      </div>
      ) : null}

      {/* Opsi & Catatan */}
      <div className="space-y-4 rounded-xl border border-border bg-surface/30 p-4 sm:p-5">
        {(canIncludeReimbursement || canIncludeThrBonus) ? (
        <div className="flex flex-col gap-2">
          {canIncludeReimbursement ? (
            <Checkbox
              id="pr-reimb"
              checked={includeReimb}
              onChange={(e) => setIncludeReimb(e.target.checked)}
              label="Sertakan Reimbursement yang sudah disetujui"
            />
          ) : null}
          {canIncludeThrBonus ? (
            <Checkbox
              id="pr-thr"
              checked={includeThr}
              onChange={(e) => setIncludeThr(e.target.checked)}
              label="Sertakan THR / Bonus yang sudah disetujui di periode ini"
            />
          ) : null}
        </div>
        ) : null}
        <FormField id="pr-notes" label="Catatan (Opsional)">
          <Input
            id="pr-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Catatan tambahan untuk proses payroll ini..."
          />
        </FormField>
      </div>

      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="button" variant="ghost" onClick={onCancel}>
          {t.common.cancel}
        </Button>
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {isSubmitting
            ? 'Menghitung...'
            : mode === 'edit'
              ? 'Simpan & Hitung Ulang'
              : 'Hitung Payroll'}
        </Button>
      </div>
    </form>
  );
}
