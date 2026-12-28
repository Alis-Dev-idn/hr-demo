import { formatRp } from '../../utils';
import { Coins, Pencil, Plus, Trash2, Wallet } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AsyncSelect,
  Badge,
  Button,
  Card,
  Checkbox,
  CurrencyInput,
  Input,
  Select,
  Skeleton,
  Switch,
} from '../../components/atoms';
import {
  ActionMenu,
  AlertBanner,
  EmptyState,
  FormField,
  PageHeader,
  Pagination,
  SearchInput,
  Tabs,
} from '../../components/molecules';
import { ConfirmDialog, Modal, ResponsiveFilterBar } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import { listDepartmentsApi, listPositionsApi } from '../../features/settings/settings.api';
import type { MasterDepartmentDto, MasterPositionDto } from '../../features/settings/settings.schema';
import { useMobileFilterDraft } from '../../lib/use-mobile-filter-draft';
import {
  createPayrollComponentApi,
  deletePayrollComponentApi,
  listPayrollComponentsApi,
  listSalaryStructuresApi,
  simulateTaxBpjsApi,
  updatePayrollComponentApi,
  upsertSalaryStructureApi,
} from '../../features/payroll/payroll.api';
import type {
  BpjsScheme,
  PayrollComponentDto,
  PtkpStatus,
  SalaryStructureDto,
  TaxBpjsSimulationDto,
  TaxScheme,
} from '../../features/payroll/payroll.schema';
import { loadEmployeeSelectOptions } from '../../lib/async-options';
import { extractApiErrorMessage } from '../../lib/error';
import { hasModuleAccess, hasPermission } from '../../lib/rbac';
import { notify } from '../../lib/toast';
import { PayrollTaxBpjsPage } from './PayrollTaxBpjsPage';

const PTKP_OPTIONS: Array<{ value: PtkpStatus; label: string }> = [
  { value: 'TK/0', label: 'TK/0 (Tidak Kawin, 0 Tanggungan)' },
  { value: 'TK/1', label: 'TK/1 (Tidak Kawin, 1 Tanggungan)' },
  { value: 'TK/2', label: 'TK/2 (Tidak Kawin, 2 Tanggungan)' },
  { value: 'TK/3', label: 'TK/3 (Tidak Kawin, 3 Tanggungan)' },
  { value: 'K/0', label: 'K/0 (Kawin, 0 Tanggungan)' },
  { value: 'K/1', label: 'K/1 (Kawin, 1 Tanggungan)' },
  { value: 'K/2', label: 'K/2 (Kawin, 2 Tanggungan)' },
  { value: 'K/3', label: 'K/3 (Kawin, 3 Tanggungan)' },
];

export interface PayrollComponentsPageProps {
  defaultTab?: 'components' | 'structures' | 'tax-bpjs';
}

export function PayrollComponentsPage({ defaultTab = 'components' }: PayrollComponentsPageProps) {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const canReadComponents = hasPermission(user, PermissionSubMenuCode.MENU_KOMPONEN_GAJI, PermissionActionCode.READ);
  const canReadTaxBpjs = hasModuleAccess(
    user,
    'payrollTaxBpjsEnabled',
    PermissionSubMenuCode.MENU_PAJAK_BPJS,
    PermissionActionCode.READ,
  );
  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_KOMPONEN_GAJI, PermissionActionCode.CREATE);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_KOMPONEN_GAJI, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_KOMPONEN_GAJI, PermissionActionCode.DELETE);

  const initialTab: 'components' | 'structures' | 'tax-bpjs' =
    defaultTab === 'tax-bpjs' && canReadTaxBpjs
      ? 'tax-bpjs'
      : canReadComponents
        ? (defaultTab === 'structures' ? 'structures' : 'components')
        : 'tax-bpjs';
  const [activeTab, setActiveTab] = useState<'components' | 'structures' | 'tax-bpjs'>(initialTab);

  // Tab 1: Komponen Gaji
  const [components, setComponents] = useState<PayrollComponentDto[]>([]);
  const [isLoadingComp, setIsLoadingComp] = useState(true);
  const [compSearch, setCompSearch] = useState('');
  const [compTypeFilter, setCompTypeFilter] = useState<'' | 'allowance' | 'deduction'>('');
  const [compError, setCompError] = useState<string | null>(null);

  const [isCompModalOpen, setIsCompModalOpen] = useState(false);
  const [editingComp, setEditingComp] = useState<PayrollComponentDto | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<'allowance' | 'deduction'>('allowance');
  const [calcMethod, setCalcMethod] = useState<'fixed' | 'percentage_base' | 'per_attendance_day'>('fixed');
  const [defaultAmount, setDefaultAmount] = useState('0');
  const [isTaxable, setIsTaxable] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [description, setDescription] = useState('');
  const [isSavingComp, setIsSavingComp] = useState(false);
  const [deletingComp, setDeletingComp] = useState<PayrollComponentDto | null>(null);
  const [isDeletingComp, setIsDeletingComp] = useState(false);

  // Tab 2: Struktur Gaji Pegawai
  const [structures, setStructures] = useState<SalaryStructureDto[]>([]);
  const [structPage, setStructPage] = useState(1);
  const [structTotalPages, setStructTotalPages] = useState(1);
  const [structTotal, setStructTotal] = useState(0);
  const [structSearch, setStructSearch] = useState('');
  const [structPtkpFilter, setStructPtkpFilter] = useState<'' | PtkpStatus>('');
  const [structDeptFilter, setStructDeptFilter] = useState('');
  const [structPosFilter, setStructPosFilter] = useState('');
  const [departments, setDepartments] = useState<MasterDepartmentDto[]>([]);
  const [positions, setPositions] = useState<MasterPositionDto[]>([]);
  const [isLoadingStruct, setIsLoadingStruct] = useState(false);
  const [structError, setStructError] = useState<string | null>(null);

  const [isStructModalOpen, setIsStructModalOpen] = useState(false);
  const [isStructEmployeeLocked, setIsStructEmployeeLocked] = useState(false);
  const [structEmployeeId, setStructEmployeeId] = useState('');
  const [structEmployeeLabel, setStructEmployeeLabel] = useState('');
  const [baseSalary, setBaseSalary] = useState('0');
  const [ptkpStatus, setPtkpStatus] = useState<PtkpStatus>('TK/0');
  const [participateBpjsKes, setParticipateBpjsKes] = useState(true);
  const [participateBpjsTk, setParticipateBpjsTk] = useState(true);
  const [taxScheme, setTaxScheme] = useState<TaxScheme>('gross');
  const [taxGrossUpPct, setTaxGrossUpPct] = useState('50');
  const [bpjsScheme, setBpjsScheme] = useState<'' | BpjsScheme>('');
  const [structCompMap, setStructCompMap] = useState<
    Record<string, { isEnabled: boolean; amount: string }>
  >({});
  const [structNotes, setStructNotes] = useState('');
  const [simPresentDays, setSimPresentDays] = useState('22');
  const [simAbsentDays, setSimAbsentDays] = useState('0');
  const [taxSim, setTaxSim] = useState<TaxBpjsSimulationDto | null>(null);
  const [isSavingStruct, setIsSavingStruct] = useState(false);

  useEffect(() => {
    document.title = `${t.nav.payrollComponents} | ${t.common.appName}`;
  }, [t.nav.payrollComponents, t.common.appName]);

  const loadComponents = useCallback(async () => {
    setIsLoadingComp(true);
    setCompError(null);
    try {
      const data = await listPayrollComponentsApi({
        search: compSearch || undefined,
        type: compTypeFilter || undefined,
      });
      setComponents(data);
    } catch (err) {
      setCompError(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoadingComp(false);
    }
  }, [compSearch, compTypeFilter, t.errors.unexpected, t.errors.network]);

  const loadStructures = useCallback(async () => {
    setIsLoadingStruct(true);
    setStructError(null);
    try {
      const res = await listSalaryStructuresApi({
        page: structPage,
        limit: 5,
        search: structSearch || undefined,
        ptkpStatus: structPtkpFilter || undefined,
        departmentId: structDeptFilter || undefined,
        positionId: structPosFilter || undefined,
      });
      setStructures(res.items);
      setStructTotalPages(res.pagination.totalPages);
      setStructTotal(res.pagination.total);
    } catch (err) {
      setStructError(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoadingStruct(false);
    }
  }, [
    structPage,
    structSearch,
    structPtkpFilter,
    structDeptFilter,
    structPosFilter,
    t.errors.unexpected,
    t.errors.network,
  ]);

  useEffect(() => {
    void loadComponents();
  }, [loadComponents]);

  useEffect(() => {
    if (activeTab === 'structures') {
      void loadStructures();
      if (departments.length === 0) {
        void listDepartmentsApi()
          .then((list) => setDepartments(list.filter((d) => d.isActive)))
          .catch(() => undefined);
      }
      if (positions.length === 0) {
        void listPositionsApi()
          .then((list) => setPositions(list.filter((p) => p.isActive)))
          .catch(() => undefined);
      }
    }
  }, [activeTab, loadStructures, departments.length, positions.length]);

  const appliedStructFilters = useMemo(
    () => ({ structDeptFilter, structPosFilter, structPtkpFilter }),
    [structDeptFilter, structPosFilter, structPtkpFilter]
  );

  const {
    draft: draftStructFilters,
    setDraft: setDraftStructFilters,
    openMobileFilters: openStructFilters,
    applyMobileFilters: applyStructFilters,
  } = useMobileFilterDraft(appliedStructFilters, (next) => {
    setStructDeptFilter(next.structDeptFilter);
    setStructPosFilter(next.structPosFilter);
    setStructPtkpFilter(next.structPtkpFilter);
    setStructPage(1);
  });

  const activeStructFilterCount =
    (structDeptFilter ? 1 : 0) + (structPosFilter ? 1 : 0) + (structPtkpFilter ? 1 : 0);

  const resetStructFilters = () => {
    setStructSearch('');
    setStructDeptFilter('');
    setStructPosFilter('');
    setStructPtkpFilter('');
    setStructPage(1);
  };

  const openCompModal = (item?: PayrollComponentDto) => {
    if (item) {
      setEditingComp(item);
      setCode(item.code);
      setName(item.name);
      setType(item.type);
      setCalcMethod(item.calcMethod);
      setDefaultAmount(String(item.defaultAmount));
      setIsTaxable(item.isTaxable);
      setIsActive(item.isActive);
      setDescription(item.description ?? '');
    } else {
      setEditingComp(null);
      setCode('');
      setName('');
      setType('allowance');
      setCalcMethod('fixed');
      setDefaultAmount('0');
      setIsTaxable(true);
      setIsActive(true);
      setDescription('');
    }
    setIsCompModalOpen(true);
  };

  const handleSaveComp = async (e: FormEvent) => {
    e.preventDefault();
    setIsSavingComp(true);
    try {
      const basePayload = {
        name: name.trim(),
        type,
        calcMethod,
        defaultAmount: Math.max(0, Number(defaultAmount) || 0),
        isTaxable,
        isActive,
        description: description.trim() || null,
      };
      if (editingComp) {
        await updatePayrollComponentApi(editingComp.id, {
          ...basePayload,
          ...(code.trim() ? { code: code.trim().toUpperCase() } : {}),
        });
        notify.success('Komponen gaji diperbarui');
      } else {
        await createPayrollComponentApi(basePayload);
        notify.success('Komponen gaji ditambahkan');
      }
      setIsCompModalOpen(false);
      await loadComponents();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSavingComp(false);
    }
  };

  const handleToggleCompActive = async (item: PayrollComponentDto, nextVal: boolean) => {
    try {
      await updatePayrollComponentApi(item.id, { isActive: nextVal });
      setComponents((prev) => prev.map((c) => (c.id === item.id ? { ...c, isActive: nextVal } : c)));
      notify.success(`Komponen ${item.name} ${nextVal ? 'diaktifkan' : 'dinonaktifkan'}`);
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleDeleteComp = async () => {
    if (!deletingComp) return;
    setIsDeletingComp(true);
    try {
      await deletePayrollComponentApi(deletingComp.id);
      setDeletingComp(null);
      notify.success('Komponen gaji dihapus');
      await loadComponents();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsDeletingComp(false);
    }
  };

  const openStructModal = (item?: SalaryStructureDto) => {
    const activeComps = components.filter((c) => c.isActive);
    const nextMap: Record<string, { isEnabled: boolean; amount: string }> = {};
    for (const c of activeComps) {
      const existing = item?.components.find((x) => x.componentId === c.id);
      nextMap[c.id] = {
        isEnabled: existing ? existing.isEnabled : false,
        amount: existing ? String(existing.amount) : String(c.defaultAmount),
      };
    }

    if (item) {
      setIsStructEmployeeLocked(true);
      setStructEmployeeId(item.employeeId);
      setStructEmployeeLabel(`${item.fullName} (${item.employeeNumber})`);
      setBaseSalary(String(item.baseSalary));
      setPtkpStatus(item.ptkpStatus);
      setParticipateBpjsKes(item.participateBpjsKes);
      setParticipateBpjsTk(item.participateBpjsTk);
      setTaxScheme(item.taxScheme ?? 'gross');
      setTaxGrossUpPct(String(item.taxGrossUpPct ?? 50));
      setBpjsScheme(item.bpjsScheme ?? '');
      setStructNotes(item.notes ?? '');
    } else {
      setIsStructEmployeeLocked(false);
      setStructEmployeeId('');
      setStructEmployeeLabel('');
      setBaseSalary('0');
      setPtkpStatus('TK/0');
      setParticipateBpjsKes(true);
      setParticipateBpjsTk(true);
      setTaxScheme('gross');
      setTaxGrossUpPct('50');
      setBpjsScheme('');
      setStructNotes('');
    }
    setStructCompMap(nextMap);
    setIsStructModalOpen(true);
  };

  const livePreview = useMemo(() => {
    const base = Math.max(0, Number(baseSalary) || 0);
    const presentDays = Math.max(0, Number(simPresentDays) || 0);
    const absentDays = Math.max(0, Number(simAbsentDays) || 0);

    const earningLines: Array<{ label: string; amount: number; note?: string; isTaxable: boolean }> = [];
    const deductionLines: Array<{ label: string; amount: number; note?: string }> = [];

    if (base > 0) {
      earningLines.push({ label: 'Gaji Pokok', amount: base, isTaxable: true });
    }

    let allowances = 0;
    let taxableAllowances = 0;
    let deductions = 0;

    for (const comp of components) {
      if (!comp.isActive) continue;
      const entry = structCompMap[comp.id];
      if (!entry?.isEnabled) continue;
      const val = Math.max(0, Number(entry.amount) || 0);
      let computed = val;
      let note: string | undefined;

      if (comp.calcMethod === 'percentage_base') {
        computed = Math.round((base * val) / 100);
        note = `${val}% × Gaji Pokok`;
      } else if (comp.calcMethod === 'per_attendance_day') {
        computed = Math.round(val * presentDays);
        note = `${presentDays} hr × ${formatRp(val)}`;
      }

      if (comp.type === 'allowance') {
        allowances += computed;
        if (comp.isTaxable) taxableAllowances += computed;
        earningLines.push({ label: comp.name, amount: computed, note, isTaxable: comp.isTaxable });
      } else {
        deductions += computed;
        deductionLines.push({ label: comp.name, amount: computed, note });
      }
    }

    const absentCut = absentDays > 0 && base > 0 ? Math.round((base / 22) * absentDays) : 0;
    if (absentCut > 0) {
      deductions += absentCut;
      deductionLines.push({
        label: `Potongan Alpha (${absentDays} hari)`,
        amount: absentCut,
        note: `${absentDays}/22 × Gaji Pokok`,
      });
    }

    const kesEmp = participateBpjsKes ? Math.round(Math.min(base, 12_000_000) * 0.01) : 0;
    const jhtEmp = participateBpjsTk ? Math.round(base * 0.02) : 0;
    const jpEmp = participateBpjsTk ? Math.round(Math.min(base, 10_042_300) * 0.01) : 0;
    const bpjsKesEmployee = kesEmp;
    const bpjsTkEmployee = jhtEmp + jpEmp;
    const bpjsEmployee = bpjsKesEmployee + bpjsTkEmployee;

    const totalEarnings = base + allowances;
    const taxableGross = base + taxableAllowances;
    const totalDeductions = deductions + bpjsEmployee;
    const netTakeHomePay = Math.max(0, totalEarnings - totalDeductions);

    return {
      base,
      allowances,
      deductions,
      bpjsEmployee,
      bpjsKesEmployee,
      bpjsTkEmployee,
      totalEarnings,
      taxableGross,
      totalDeductions,
      netTakeHomePay,
      earningLines,
      deductionLines,
    };
  }, [baseSalary, components, structCompMap, simPresentDays, simAbsentDays, participateBpjsKes, participateBpjsTk]);

  useEffect(() => {
    if (!isStructModalOpen || livePreview.taxableGross <= 0) {
      setTaxSim(null);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void simulateTaxBpjsApi({
        grossMonthly: livePreview.taxableGross,
        ptkpStatus,
        participateBpjsKes,
        participateBpjsTk,
        bpjsScheme: bpjsScheme || undefined,
        taxScheme,
        taxGrossUpPct: Math.max(0, Math.min(100, Number(taxGrossUpPct) || 0)),
      })
        .then((res) => {
          if (!cancelled) setTaxSim(res);
        })
        .catch(() => {
          if (!cancelled) setTaxSim(null);
        });
    }, 250);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    isStructModalOpen,
    livePreview.taxableGross,
    ptkpStatus,
    participateBpjsKes,
    participateBpjsTk,
    bpjsScheme,
    taxScheme,
    taxGrossUpPct,
  ]);

  const effectiveBpjsScheme: BpjsScheme = taxSim?.bpjs.bpjsScheme ?? (bpjsScheme || 'gross');
  const isBpjsNet = effectiveBpjsScheme === 'net';
  const effectiveBpjsKesEmp = isBpjsNet
    ? 0
    : taxSim
      ? taxSim.bpjs.kesEmployee
      : livePreview.bpjsKesEmployee;
  const effectiveBpjsTkEmp = isBpjsNet
    ? 0
    : taxSim
      ? taxSim.bpjs.jhtEmployee + taxSim.bpjs.jpEmployee
      : livePreview.bpjsTkEmployee;
  const effectiveBpjsEmp = effectiveBpjsKesEmp + effectiveBpjsTkEmp;
  const effectiveBpjsAllowance = taxSim?.bpjs.employeeAllowance ?? 0;
  const effectiveTaxAllowance = taxSim?.pph21.taxAllowance ?? 0;
  const effectivePph21 = taxSim
    ? (taxSim.pph21.taxEmployeeDeducted ?? taxSim.pph21.taxMonthly)
    : 0;
  const effectivePph21CompanyBorne = taxSim?.pph21.taxCompanyBorne ?? 0;
  const effectiveTotalEarnings =
    livePreview.totalEarnings + effectiveBpjsAllowance + effectiveTaxAllowance;
  const effectiveTotalDeductions = livePreview.deductions + effectiveBpjsEmp + effectivePph21;
  const effectiveTakeHomePay = Math.max(0, effectiveTotalEarnings - effectiveTotalDeductions);

  const handleSaveStruct = async (e: FormEvent) => {
    e.preventDefault();
    if (!structEmployeeId) {
      notify.error('Silakan pilih pegawai terlebih dahulu');
      return;
    }
    setIsSavingStruct(true);
    try {
      const compItems = Object.entries(structCompMap)
        .filter(([, v]) => v.isEnabled)
        .map(([componentId, v]) => ({
          componentId,
          amount: Math.max(0, Number(v.amount) || 0),
          isEnabled: true,
        }));
      await upsertSalaryStructureApi(structEmployeeId, {
        baseSalary: Math.max(0, Number(baseSalary) || 0),
        ptkpStatus,
        participateBpjsKes,
        participateBpjsTk,
        bpjsScheme: bpjsScheme || null,
        taxScheme,
        taxGrossUpPct: Math.max(0, Math.min(100, Number(taxGrossUpPct) || 0)),
        components: compItems,
        notes: structNotes.trim() || null,
      });
      notify.success('Struktur gaji pegawai berhasil disimpan');
      setIsStructModalOpen(false);
      await loadStructures();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSavingStruct(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-6">
        <PageHeader
          title={t.nav.payrollComponents}
          subtitle="Kelola katalog tunjangan/potongan dan struktur gaji pokok per pegawai."
          action={
            activeTab === 'components' && canCreate ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'add-component',
                    label: 'Tambah Komponen',
                    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => openCompModal(),
                  },
                ]}
              />
            ) : activeTab === 'structures' && canUpdate ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'manage-structure',
                    label: 'Atur Gaji Pegawai',
                    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => openStructModal(),
                  },
                ]}
              />
            ) : undefined
          }
        />

        <Tabs
          items={[
            ...(canReadComponents
              ? [
                  { id: 'components', label: 'Komponen Gaji' },
                  { id: 'structures', label: 'Struktur Gaji Pegawai' },
                ]
              : []),
            ...(canReadTaxBpjs ? [{ id: 'tax-bpjs', label: t.nav.payrollTaxBpjs }] : []),
          ]}
          activeId={activeTab}
          onChange={(id) => setActiveTab(id as 'components' | 'structures' | 'tax-bpjs')}
        />

        {activeTab === 'tax-bpjs' ? (
          <PayrollTaxBpjsPage embedded />
        ) : activeTab === 'components' ? (
          <Card padding="none" className="overflow-hidden">
            <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
              <SearchInput
                value={compSearch}
                onChange={setCompSearch}
                placeholder="Cari kode atau nama komponen..."
                clearLabel={t.common.clear}
                className="flex-1"
              />
              <Select
                value={compTypeFilter}
                onChange={(v) => setCompTypeFilter(v as '' | 'allowance' | 'deduction')}
                options={[
                  { value: '', label: 'Semua Tipe' },
                  { value: 'allowance', label: 'Tunjangan (+)' },
                  { value: 'deduction', label: 'Potongan (-)' },
                ]}
                className="sm:w-48"
              />
            </div>

            {compError ? <AlertBanner variant="error" message={compError} className="m-4" /> : null}

            {isLoadingComp ? (
              <div className="space-y-3 p-5">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : components.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<Coins className="h-6 w-6" />}
                  title="Belum ada komponen gaji"
                  description="Tambahkan tunjangan atau potongan sebagai dasar perhitungan payroll."
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-surface/60 text-xs uppercase text-neutral/65">
                    <tr>
                      <th className="px-4 py-3">Kode</th>
                      <th className="px-4 py-3">Nama Komponen</th>
                      <th className="px-4 py-3">Tipe</th>
                      <th className="px-4 py-3">Metode</th>
                      <th className="px-4 py-3">Nilai Default</th>
                      <th className="px-4 py-3">PPh 21</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {components.map((item) => (
                      <tr key={item.id} className="hover:bg-surface/40">
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-neutral">
                          {item.code}
                        </td>
                        <td className="px-4 py-3 font-medium text-neutral">{item.name}</td>
                        <td className="px-4 py-3">
                          <Badge variant={item.type === 'allowance' ? 'primary' : 'secondary'}>
                            {item.type === 'allowance' ? 'Tunjangan' : 'Potongan'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-xs text-neutral/75">
                          {item.calcMethod === 'fixed'
                            ? 'Nominal Tetap'
                            : item.calcMethod === 'percentage_base'
                              ? '% Gaji Pokok'
                              : 'Per Hari Hadir'}
                        </td>
                        <td className="px-4 py-3 font-medium tabular-nums text-neutral">
                          {item.calcMethod === 'percentage_base'
                            ? `${item.defaultAmount}%`
                            : formatRp(item.defaultAmount)}
                        </td>
                        <td className="px-4 py-3 text-xs text-neutral/75">
                          {item.isTaxable ? 'Kena Pajak' : 'Non-Pajak'}
                        </td>
                        <td className="px-4 py-3">
                          <Switch
                            checked={item.isActive}
                            disabled={!canUpdate}
                            onChange={(val) => void handleToggleCompActive(item, val)}
                            aria-label={`Status ${item.name}`}
                          />
                        </td>
                        <td className="px-4 py-3 text-right">
                          <ActionMenu
                            items={[
                              {
                                key: 'edit',
                                label: 'Edit komponen',
                                icon: <Pencil className="h-4 w-4" aria-hidden="true" />,
                                onClick: () => openCompModal(item),
                                hidden: !canUpdate,
                              },
                              {
                                key: 'delete',
                                label: 'Hapus komponen',
                                icon: <Trash2 className="h-4 w-4" aria-hidden="true" />,
                                variant: 'danger',
                                onClick: () => setDeletingComp(item),
                                hidden: !canDelete,
                              },
                            ]}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        ) : (
          <Card padding="none" className="overflow-hidden">
            <ResponsiveFilterBar
              activeFilterCount={activeStructFilterCount}
              onOpenMobileFilters={openStructFilters}
              onApplyMobileFilters={applyStructFilters}
              onResetFilters={resetStructFilters}
              modalTitle="Filter Struktur Gaji"
              search={
                <SearchInput
                  value={structSearch}
                  onChange={(val) => {
                    setStructSearch(val);
                    setStructPage(1);
                  }}
                  placeholder="Cari nama atau NIP pegawai..."
                  clearLabel={t.common.clear}
                />
              }
              renderFilters={() => {
                const filteredPos = draftStructFilters.structDeptFilter
                  ? positions.filter((p) => p.departmentId === draftStructFilters.structDeptFilter)
                  : positions;
                return (
                  <>
                    <Select
                      value={draftStructFilters.structDeptFilter}
                      onChange={(val) => {
                        let nextPos = draftStructFilters.structPosFilter;
                        if (val && nextPos) {
                          const matched = positions.find((p) => p._id === nextPos);
                          if (matched && matched.departmentId !== val) {
                            nextPos = '';
                          }
                        }
                        setDraftStructFilters((prev) => ({
                          ...prev,
                          structDeptFilter: val,
                          structPosFilter: nextPos,
                        }));
                      }}
                      isSearchable
                      ariaLabel="Filter Departemen"
                      options={[
                        { value: '', label: 'Semua Departemen' },
                        ...departments.map((d) => ({ value: d._id, label: d.name })),
                      ]}
                      className="w-full"
                    />
                    <Select
                      value={draftStructFilters.structPosFilter}
                      onChange={(val) =>
                        setDraftStructFilters((prev) => ({ ...prev, structPosFilter: val }))
                      }
                      isSearchable
                      ariaLabel="Filter Jabatan"
                      options={[
                        { value: '', label: 'Semua Jabatan' },
                        ...filteredPos.map((p) => ({ value: p._id, label: p.name })),
                      ]}
                      className="w-full"
                    />
                    <Select
                      value={draftStructFilters.structPtkpFilter}
                      onChange={(val) =>
                        setDraftStructFilters((prev) => ({
                          ...prev,
                          structPtkpFilter: val as '' | PtkpStatus,
                        }))
                      }
                      ariaLabel="Filter Status PTKP"
                      options={[
                        { value: '', label: 'Semua Status PTKP' },
                        ...PTKP_OPTIONS.map((o) => ({ value: o.value, label: o.value })),
                      ]}
                      className="w-full"
                    />
                  </>
                );
              }}
            />

            {structError ? (
              <AlertBanner variant="error" message={structError} className="m-4" />
            ) : null}

            {isLoadingStruct ? (
              <div className="space-y-3 p-5">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : structures.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<Wallet className="h-6 w-6" />}
                  title="Belum ada data pegawai"
                  description="Tambahkan pegawai terlebih dahulu di menu Pegawai."
                />
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-surface/60 text-xs uppercase text-neutral/65">
                      <tr>
                        <th className="px-4 py-3">Pegawai</th>
                        <th className="px-4 py-3">PTKP</th>
                        <th className="px-4 py-3">Gaji Pokok</th>
                        <th className="px-4 py-3">Tunjangan (+)</th>
                        <th className="px-4 py-3">Potongan (-)</th>
                        <th className="px-4 py-3">Estimasi Bruto</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {structures.map((item) => (
                        <tr key={item.employeeId} className="hover:bg-surface/40">
                          <td className="px-4 py-3">
                            <p className="font-medium text-neutral">{item.fullName}</p>
                            <p className="text-xs text-neutral/60">{item.employeeNumber}</p>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge variant="tertiary">{item.ptkpStatus}</Badge>
                              <Badge variant="secondary">
                                {TAX_SCHEME_LABEL[item.taxScheme ?? 'gross']}
                                {item.taxScheme === 'mixed'
                                  ? ` (${item.taxGrossUpPct ?? 50}%)`
                                  : ''}
                              </Badge>
                            </div>
                          </td>
                          <td className="px-4 py-3 font-medium tabular-nums text-neutral">
                            {formatRp(item.baseSalary)}
                          </td>
                          <td className="px-4 py-3 tabular-nums text-primary">
                            +{formatRp(item.totalAllowances)}
                          </td>
                          <td className="px-4 py-3 tabular-nums text-danger">
                            -{formatRp(item.totalDeductions)}
                          </td>
                          <td className="px-4 py-3 font-semibold tabular-nums text-neutral">
                            {formatRp(item.estimatedGross)}
                          </td>
                          <td className="px-4 py-3 text-right">
                            {canUpdate ? (
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => openStructModal(item)}
                              >
                                Atur Gaji
                              </Button>
                            ) : null}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="border-t border-border p-4">
                  <Pagination
                    page={structPage}
                    totalPages={structTotalPages}
                    total={structTotal}
                    limit={5}
                    prevLabel={t.common.previous}
                    nextLabel={t.common.next}
                    onPageChange={setStructPage}
                    summaryText={`Total ${structTotal} pegawai`}
                  />
                </div>
              </>
            )}
          </Card>
        )}
      </div>

      {/* Modal Komponen Gaji */}
      <Modal
        isOpen={isCompModalOpen}
        onClose={() => setIsCompModalOpen(false)}
        title={editingComp ? 'Edit Komponen Gaji' : 'Tambah Komponen Gaji'}
      >
        <form onSubmit={(e) => void handleSaveComp(e)} className="space-y-4">
          {editingComp ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="comp-code" label="Kode" required>
                <Input
                  id="comp-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="TJ_TRANSPORT"
                  required
                />
              </FormField>
              <FormField id="comp-name" label="Nama Komponen" required>
                <Input
                  id="comp-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tunjangan Transportasi"
                  required
                />
              </FormField>
            </div>
          ) : (
            <FormField id="comp-name" label="Nama Komponen" required>
              <Input
                id="comp-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Tunjangan Transportasi"
                required
              />
            </FormField>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="comp-type" label="Tipe" required>
              <Select
                id="comp-type"
                value={type}
                onChange={(v) => setType(v as 'allowance' | 'deduction')}
                options={[
                  { value: 'allowance', label: 'Tunjangan (+)' },
                  { value: 'deduction', label: 'Potongan (-)' },
                ]}
              />
            </FormField>
            <FormField id="comp-method" label="Metode Hitung" required>
              <Select
                id="comp-method"
                value={calcMethod}
                onChange={(v) =>
                  setCalcMethod(v as 'fixed' | 'percentage_base' | 'per_attendance_day')
                }
                options={[
                  { value: 'fixed', label: 'Nominal Tetap (Rp)' },
                  { value: 'percentage_base', label: 'Persentase Gaji Pokok (%)' },
                  { value: 'per_attendance_day', label: 'Per Hari Hadir (Rp)' },
                ]}
              />
            </FormField>
          </div>
          <FormField
            id="comp-amt"
            label={calcMethod === 'percentage_base' ? 'Persentase Default (%)' : 'Nominal Default (Rp)'}
            required
          >
            <CurrencyInput
              id="comp-amt"
              mode={calcMethod === 'percentage_base' ? 'percent' : 'currency'}
              value={defaultAmount}
              onChange={setDefaultAmount}
              required
            />
          </FormField>
          <div className="flex flex-wrap gap-6 pt-1">
            <Checkbox
              id="comp-taxable"
              checked={isTaxable}
              onChange={(e) => setIsTaxable(e.target.checked)}
              label="Kena Pajak PPh 21"
            />
            <Checkbox
              id="comp-active"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              label="Komponen Aktif"
            />
          </div>
          <div className="flex justify-end gap-2 pt-3">
            <Button type="button" variant="ghost" onClick={() => setIsCompModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="primary" disabled={isSavingComp}>
              {isSavingComp ? 'Menyimpan...' : t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Struktur Gaji Pegawai */}
      <Modal
        isOpen={isStructModalOpen}
        onClose={() => setIsStructModalOpen(false)}
        title="Atur Struktur Gaji Pegawai"
        size="xl"
      >
        <form onSubmit={(e) => void handleSaveStruct(e)} className="space-y-4">
          <FormField id="str-emp" label="Pegawai" required>
            <AsyncSelect
              id="str-emp"
              value={structEmployeeId}
              selectedOption={
                structEmployeeId && structEmployeeLabel
                  ? { value: structEmployeeId, label: structEmployeeLabel }
                  : null
              }
              onChange={(val, opt) => {
                if (isStructEmployeeLocked) return;
                setStructEmployeeId(val);
                setStructEmployeeLabel(opt?.label ?? '');
              }}
              loadOptions={(p) => loadEmployeeSelectOptions(p)}
              placeholder="Pilih pegawai..."
              disabled={isStructEmployeeLocked}
              isClearable={!isStructEmployeeLocked}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="str-base" label="Gaji Pokok (Rp)" required>
              <CurrencyInput
                id="str-base"
                mode="currency"
                value={baseSalary}
                onChange={setBaseSalary}
                required
              />
            </FormField>
            <FormField id="str-ptkp" label="Status PTKP" required>
              <Select
                id="str-ptkp"
                value={ptkpStatus}
                onChange={(v) => setPtkpStatus(v as PtkpStatus)}
                options={PTKP_OPTIONS}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id="str-bpjs-scheme" label="Skema BPJS">
              <Select
                id="str-bpjs-scheme"
                value={bpjsScheme}
                onChange={(v) => setBpjsScheme(v as '' | BpjsScheme)}
                options={BPJS_STRUCTURE_SCHEME_OPTIONS}
              />
            </FormField>
            <FormField id="str-tax-scheme" label="Skema Pajak (PPh 21)" required>
              <Select
                id="str-tax-scheme"
                value={taxScheme}
                onChange={(v) => setTaxScheme(v as TaxScheme)}
                options={TAX_SCHEME_OPTIONS}
              />
            </FormField>
            {taxScheme === 'mixed' ? (
              <FormField id="str-grossup-pct" label="Subsidi Gross Up (%)">
                <Input
                  id="str-grossup-pct"
                  type="number"
                  min={0}
                  max={100}
                  step="1"
                  value={taxGrossUpPct}
                  onChange={(e) => setTaxGrossUpPct(e.target.value)}
                />
              </FormField>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-6">
            <Checkbox
              id="str-bpjs-kes"
              checked={participateBpjsKes}
              onChange={(e) => setParticipateBpjsKes(e.target.checked)}
              label="Ikut BPJS Kesehatan"
            />
            <Checkbox
              id="str-bpjs-tk"
              checked={participateBpjsTk}
              onChange={(e) => setParticipateBpjsTk(e.target.checked)}
              label="Ikut BPJS Ketenagakerjaan (JHT/JP/JKK/JKM)"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral/70">
              Komponen Tunjangan & Potongan Tetap
            </p>
            <div className="max-h-56 space-y-2 overflow-y-auto rounded-xl border border-border p-3">
              {components.filter((c) => c.isActive).length === 0 ? (
                <p className="text-xs text-neutral/60">Belum ada komponen gaji aktif.</p>
              ) : (
                components
                  .filter((c) => c.isActive)
                  .map((c) => {
                    const entry = structCompMap[c.id] ?? {
                      isEnabled: false,
                      amount: String(c.defaultAmount),
                    };
                    return (
                      <div
                        key={c.id}
                        className="flex flex-col gap-2 rounded-lg bg-surface/50 p-2.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <Checkbox
                          id={`str-comp-${c.id}`}
                          checked={entry.isEnabled}
                          onChange={(e) =>
                            setStructCompMap((prev) => ({
                              ...prev,
                              [c.id]: { ...entry, isEnabled: e.target.checked },
                            }))
                          }
                          label={`${c.name} (${c.type === 'allowance' ? '+' : '-'})`}
                        />
                        <CurrencyInput
                          mode={c.calcMethod === 'percentage_base' ? 'percent' : 'currency'}
                          disabled={!entry.isEnabled}
                          value={entry.amount}
                          onChange={(val) =>
                            setStructCompMap((prev) => ({
                              ...prev,
                              [c.id]: { ...entry, amount: val },
                            }))
                          }
                          className="sm:w-52"
                        />
                      </div>
                    );
                  })
              )}
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Simulasi Rincian Gaji
              </p>
              <div className="flex items-center gap-3 text-xs">
                <label className="flex items-center gap-1.5 text-neutral/75">
                  <span>Hadir (hr):</span>
                  <Input
                    type="number"
                    min={0}
                    max={31}
                    value={simPresentDays}
                    onChange={(e) => setSimPresentDays(e.target.value)}
                    className="h-8 w-16 px-2 py-1 text-xs"
                  />
                </label>
                <label className="flex items-center gap-1.5 text-neutral/75">
                  <span>Alpha (hr):</span>
                  <Input
                    type="number"
                    min={0}
                    max={31}
                    value={simAbsentDays}
                    onChange={(e) => setSimAbsentDays(e.target.value)}
                    className="h-8 w-16 px-2 py-1 text-xs"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div className="space-y-1 rounded-lg bg-white/80 p-3 border border-border">
                <p className="font-semibold text-primary uppercase">Pendapatan (+)</p>
                {livePreview.earningLines.map((line, i) => (
                  <div key={i} className="flex items-center justify-between gap-2">
                    <span className="text-neutral/80">
                      {line.label}{' '}
                      <span className="text-[10px] text-neutral/55">
                        [{line.isTaxable ? 'Pajak' : 'Non-Pajak'}]
                        {line.note ? ` · ${line.note}` : ''}
                      </span>
                    </span>
                    <span className="font-medium tabular-nums">{formatRp(line.amount)}</span>
                  </div>
                ))}
                {effectiveBpjsAllowance > 0 ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-neutral/80">
                      Tunjangan BPJS{' '}
                      <span className="text-[10px] text-neutral/55">[Gross Up]</span>
                    </span>
                    <span className="font-medium tabular-nums text-primary">
                      {formatRp(effectiveBpjsAllowance)}
                    </span>
                  </div>
                ) : null}
                {effectiveTaxAllowance > 0 ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-neutral/80">
                      Tunjangan Lainnya{' '}
                      <span className="text-[10px] text-neutral/55">[Pajak]</span>
                    </span>
                    <span className="font-medium tabular-nums text-primary">
                      {formatRp(effectiveTaxAllowance)}
                    </span>
                  </div>
                ) : null}
                <div className="flex justify-between border-t border-border pt-1.5 font-semibold">
                  <span>
                    Total Bruto (Kena Pajak:{' '}
                    {formatRp(livePreview.taxableGross + effectiveBpjsAllowance + effectiveTaxAllowance)})
                  </span>
                  <span className="tabular-nums text-primary">{formatRp(effectiveTotalEarnings)}</span>
                </div>
              </div>

              <div className="space-y-1 rounded-lg bg-white/80 p-3 border border-border">
                <p className="font-semibold text-danger uppercase">Potongan, BPJS &amp; Pajak (-)</p>
                {livePreview.deductionLines.map((line, i) => (
                  <div key={i} className="flex items-center justify-between gap-2">
                    <span className="text-neutral/80">
                      {line.label}
                      {line.note ? <span className="text-[10px] text-neutral/55"> · {line.note}</span> : null}
                    </span>
                    <span className="font-medium tabular-nums text-danger">-{formatRp(line.amount)}</span>
                  </div>
                ))}
                <div className="flex justify-between">
                  <span className="text-neutral/80">Est. BPJS Kesehatan</span>
                  <span className="font-medium tabular-nums text-danger">
                    {isBpjsNet ? 'Rp 0 (Nett)' : `-${formatRp(effectiveBpjsKesEmp)}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/80">Est. BPJS Ketenagakerjaan</span>
                  <span className="font-medium tabular-nums text-danger">
                    {isBpjsNet ? 'Rp 0 (Nett)' : `-${formatRp(effectiveBpjsTkEmp)}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral/80">
                    Est. PPh 21 ({ptkpStatus} · {TAX_SCHEME_LABEL[taxScheme]})
                  </span>
                  <span className="font-medium tabular-nums text-danger">
                    {effectivePph21 > 0 ? `-${formatRp(effectivePph21)}` : 'Rp 0 (Nett)'}
                  </span>
                </div>
                {effectivePph21CompanyBorne > 0 ? (
                  <div className="flex justify-between text-[11px] text-neutral/60">
                    <span>PPh 21 Ditanggung Perusahaan</span>
                    <span className="tabular-nums">{formatRp(effectivePph21CompanyBorne)}</span>
                  </div>
                ) : null}
                <div className="flex justify-between border-t border-border pt-1.5 font-semibold">
                  <span>Total Potongan</span>
                  <span className="tabular-nums text-danger">-{formatRp(effectiveTotalDeductions)}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-primary/10 px-3 py-2 text-sm">
              <span className="font-semibold text-primary">
                Estimasi Take-Home Pay (setelah PPh 21 {ptkpStatus})
              </span>
              <span className="font-bold tabular-nums text-primary">
                {formatRp(effectiveTakeHomePay)}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsStructModalOpen(false)}>
              {t.common.cancel}
            </Button>
            <Button type="submit" variant="primary" disabled={isSavingStruct}>
              {isSavingStruct ? 'Menyimpan...' : t.common.save}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingComp)}
        onCancel={() => setDeletingComp(null)}
        onConfirm={() => void handleDeleteComp()}
        title="Hapus Komponen Gaji"
        description={`Yakin ingin menghapus komponen "${deletingComp?.name ?? ''}"?`}
        confirmLabel={t.common.delete}
        isLoading={isDeletingComp}
      />
    </DashboardLayout>
  );
}

const BPJS_STRUCTURE_SCHEME_OPTIONS = [
  { value: '', label: 'Ikut Pengaturan Global' },
  { value: 'gross', label: 'Gross (Dipotong dari Gaji)' },
  { value: 'net', label: 'Nett (Ditanggung Perusahaan)' },
  { value: 'gross_up', label: 'Gross Up (Tunjangan BPJS 100%)' },
];

const TAX_SCHEME_OPTIONS = [
  { value: 'gross', label: 'Gross (Ditanggung Karyawan)' },
  { value: 'net', label: 'Nett (Ditanggung Perusahaan)' },
  { value: 'gross_up', label: 'Gross Up (Tunjangan Pajak 100%)' },
  { value: 'mixed', label: 'Kombinasi (Subsidi Parsial)' },
];

const TAX_SCHEME_LABEL: Record<TaxScheme, string> = {
  gross: 'Gross',
  net: 'Nett',
  gross_up: 'Gross Up',
  mixed: 'Kombinasi',
};
