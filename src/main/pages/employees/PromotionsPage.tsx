import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Pencil,
  Plus,
  Settings2,
  Trash2,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AsyncSelect,
  Badge,
  Button,
  Card,
  DatePicker,
  Input,
  Select,
  Skeleton,
} from '../../components/atoms';
import {
  ActionMenu,
  AlertBanner,
  EmptyState,
  FormField,
  PageHeader,
  Pagination,
  PromotionSignalBadge,
  SearchInput,
} from '../../components/molecules';
import { ConfirmDialog, Modal } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { filterMasterByOrgLinks } from '../../lib/master-data-filter';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import { listEmployeesApi } from '../../features/employees/employees.api';
import {
  applyPromotionApi,
  createPromotionApi,
  deletePromotionApi,
  dismissPromotionApi,
  getPromotionSettingsApi,
  listPromotionsApi,
  updatePromotionApi,
  updatePromotionSettingsApi,
  type PromotionItemDto,
  type PromotionMode,
  type PromotionSignal,
  type PromotionStatus,
  type PromotionSummaryDto,
} from '../../features/promotions/promotions.api';
import { listDepartmentsApi, listGradesApi, listPositionsApi } from '../../features/settings/settings.api';
import { extractApiErrorMessage, runNotifyAction } from '../../lib/error';
import { useOnDemandList } from '../../lib/use-on-demand-list';
import { hasPermission } from '../../lib/rbac';
import { notify } from '../../lib/toast';

function addMonthsIso(baseIso: string, months: number): string {
  const parts = baseIso.split('-').map(Number);
  const year = parts[0] || new Date().getFullYear();
  const month = (parts[1] || 1) - 1;
  const day = parts[2] || 1;
  const target = new Date(year, month + months, day);
  return `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-${String(target.getDate()).padStart(2, '0')}`;
}

export function PromotionsPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_KENAIKAN_JABATAN, PermissionActionCode.CREATE);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_KENAIKAN_JABATAN, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_KENAIKAN_JABATAN, PermissionActionCode.DELETE);

  const [items, setItems] = useState<PromotionItemDto[]>([]);
  const [summary, setSummary] = useState<PromotionSummaryDto>({ red: 0, yellow: 0, green: 0, totalActive: 0 });
  const [yellowThresholdDays, setYellowThresholdDays] = useState(30);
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

  const [search, setSearch] = useState('');
  const [signalFilter, setSignalFilter] = useState<PromotionSignal | ''>('');
  const [modeFilter, setModeFilter] = useState<PromotionMode | ''>('');
  const [statusFilter, setStatusFilter] = useState<PromotionStatus | ''>('active');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modal Tambah/Edit
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PromotionItemDto | null>(null);
  const [formDepartmentId, setFormDepartmentId] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [employeeLabel, setEmployeeLabel] = useState('');
  const [selectedEmpGradeId, setSelectedEmpGradeId] = useState('');
  const [toPositionId, setToPositionId] = useState('');
  const [toGradeId, setToGradeId] = useState('');
  const [mode, setMode] = useState<PromotionMode>('manual');
  const [intervalPreset, setIntervalPreset] = useState('12');
  const [customMonths, setCustomMonths] = useState('12');
  const [baseDate, setBaseDate] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Modal Pengaturan
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingYellowDays, setSettingYellowDays] = useState('30');
  const [settingDesignatedIds, setSettingDesignatedIds] = useState<string[]>([]);
  const [pickDesignatedId, setPickDesignatedId] = useState('');
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Confirm Dialogs
  const [applyTarget, setApplyTarget] = useState<PromotionItemDto | null>(null);
  const [dismissTarget, setDismissTarget] = useState<PromotionItemDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PromotionItemDto | null>(null);
  const [isActing, setIsActing] = useState(false);



  useEffect(() => {
    document.title = t.promotions.pageTitle;
  }, [t.promotions.pageTitle]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await listPromotionsApi({
        signal: signalFilter || undefined,
        mode: modeFilter || undefined,
        status: statusFilter || undefined,
        search: search.trim() || undefined,
        page,
        limit: 5,
      });
      setItems(res.items);
      setSummary(res.summary);
      setYellowThresholdDays(res.yellowThresholdDays);
      setTotal(res.pagination.total);
      setTotalPages(res.pagination.totalPages);
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [signalFilter, modeFilter, statusFilter, search, page, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const departmentOptions = useMemo(
    () => [
      { value: '', label: 'Semua Departemen' },
      ...departments.map((d) => ({ value: d._id, label: d.name })),
    ],
    [departments]
  );

  const positionOptions = useMemo(
    () => positions.map((p) => ({ value: p._id, label: p.name })),
    [positions]
  );

  const filteredPositionOptions = useMemo(() => {
    if (!formDepartmentId) return positionOptions;
    return positions
      .filter((p) => !p.departmentId || p.departmentId === formDepartmentId)
      .map((p) => ({ value: p._id, label: p.name }));
  }, [formDepartmentId, positions, positionOptions]);

  const loadEmployeeOptions = useCallback(
    async ({ search: q, page: p }: { search: string; page: number }) => {
      const res = await listEmployeesApi({
        search: q,
        departmentId: formDepartmentId || undefined,
        excludeActivePromotion: !editingItem ? true : undefined,
        page: p,
        limit: 5,
      });
      return {
        options: res.items.map((e) => ({
          value: e.id,
          label: `${e.fullName} (${e.employeeNumber})`,
          joinDate: e.joinDate,
          gradeId: e.gradeId ?? '',
        })),
        hasMore: p < res.pagination.totalPages,
      };
    },
    [formDepartmentId, editingItem]
  );

  const effectiveMonths = intervalPreset === 'custom' ? Math.max(1, Number(customMonths) || 12) : Number(intervalPreset);

  useEffect(() => {
    if (mode === 'auto' && baseDate && effectiveMonths > 0) {
      setTargetDate(addMonthsIso(baseDate, effectiveMonths));
    }
  }, [mode, baseDate, effectiveMonths]);

  const openCreateModal = () => {
    setEditingItem(null);
    setFormDepartmentId('');
    setEmployeeId('');
    setEmployeeLabel('');
    setSelectedEmpGradeId('');
    setToPositionId('');
    setToGradeId('');
    setMode('manual');
    setIntervalPreset('12');
    setCustomMonths('12');
    setBaseDate(new Date().toISOString().slice(0, 10));
    setTargetDate('');
    setNotes('');
    setIsFormOpen(true);
  };

  const openEditModal = (item: PromotionItemDto) => {
    setEditingItem(item);
    setFormDepartmentId('');
    setEmployeeId(item.employeeId);
    setEmployeeLabel(`${item.employeeName} (${item.employeeNumber})`);
    setSelectedEmpGradeId(item.fromGradeId ?? '');
    setToPositionId(item.toPositionId);
    setToGradeId(item.toGradeId ?? item.fromGradeId ?? '');
    setMode(item.mode);
    const m = item.intervalMonths ?? 12;
    if (['6', '12', '24', '36', '48'].includes(String(m))) {
      setIntervalPreset(String(m));
    } else {
      setIntervalPreset('custom');
      setCustomMonths(String(m));
    }
    setBaseDate(item.baseDate ?? new Date().toISOString().slice(0, 10));
    setTargetDate(item.targetDate);
    setNotes(item.notes ?? '');
    setIsFormOpen(true);
  };

  const handleSaveForm = async (e: FormEvent) => {
    e.preventDefault();
    if (!employeeId || !toPositionId || !targetDate) {
      notify.error('Pegawai, jabatan tujuan, dan tanggal target wajib diisi.');
      return;
    }
    setIsSaving(true);
    try {
      if (editingItem) {
        await updatePromotionApi(editingItem.id, {
          toPositionId,
          toGradeId: toGradeId || null,
          mode,
          intervalMonths: mode === 'auto' ? effectiveMonths : null,
          baseDate: mode === 'auto' ? baseDate : null,
          targetDate,
          notes,
        });
        notify.success('Jadwal kenaikan jabatan berhasil diperbarui.');
      } else {
        await createPromotionApi({
          employeeId,
          toPositionId,
          toGradeId: toGradeId || null,
          mode,
          intervalMonths: mode === 'auto' ? effectiveMonths : null,
          baseDate: mode === 'auto' ? baseDate : null,
          targetDate,
          notes,
        });
        notify.success('Jadwal kenaikan jabatan berhasil ditambahkan.');
      }
      setIsFormOpen(false);
      await loadData();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSaving(false);
    }
  };

  const openSettingsModal = async () => {
    try {
      const s = await getPromotionSettingsApi();
      setSettingYellowDays(String(s.yellowThresholdDays));
      setSettingDesignatedIds(s.designatedPositionIds);
      setPickDesignatedId('');
      setIsSettingsOpen(true);
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    const days = Math.min(180, Math.max(1, Number(settingYellowDays) || 30));
    setIsSavingSettings(true);
    try {
      await updatePromotionSettingsApi({
        yellowThresholdDays: days,
        designatedPositionIds: settingDesignatedIds,
      });
      notify.success('Pengaturan pengingat kenaikan jabatan disimpan.');
      setIsSettingsOpen(false);
      await loadData();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleConfirmApply = async () => {
    if (!applyTarget) return;
    setIsActing(true);
    try {
      await applyPromotionApi(applyTarget.id);
      notify.success(`Jabatan ${applyTarget.employeeName} berhasil diperbarui ke ${applyTarget.toPositionName}.`);
      setApplyTarget(null);
      await loadData();
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsActing(false);
    }
  };

  const handleConfirmDismiss = async () => {
    if (!dismissTarget) return;
    await runNotifyAction(() => dismissPromotionApi(dismissTarget.id), {
      setBusy: setIsActing,
      successMessage: 'Pengingat kenaikan jabatan ditandai selesai.',
      unexpectedError: t.errors.unexpected,
      networkError: t.errors.network,
      onSuccess: async () => {
        setDismissTarget(null);
        await loadData();
      },
    });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    await runNotifyAction(() => deletePromotionApi(deleteTarget.id), {
      setBusy: setIsActing,
      successMessage: 'Jadwal kenaikan jabatan dihapus.',
      unexpectedError: t.errors.unexpected,
      networkError: t.errors.network,
      onSuccess: async () => {
        setDeleteTarget(null);
        await loadData();
      },
    });
  };

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  const toggleSignalCard = (sig: PromotionSignal) => {
    setPage(1);
    setStatusFilter('active');
    setSignalFilter((prev) => (prev === sig ? '' : sig));
  };

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-6">
        <PageHeader
          title={t.promotions.title}
          subtitle={t.promotions.subtitle}
          action={
            canUpdate || canCreate ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'add',
                    label: t.promotions.addBtn,
                    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                    onClick: openCreateModal,
                    hidden: !canCreate,
                  },
                  {
                    key: 'settings',
                    label: t.promotions.settingsBtn,
                    icon: <Settings2 className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => void openSettingsModal(),
                    hidden: !canUpdate,
                  },
                ]}
              />
            ) : null
          }
        />

        {/* 3 Signal KPI Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => toggleSignalCard('red')}
          className={`rounded-2xl border bg-card p-4 text-left transition-all hover:shadow-sm ${
            signalFilter === 'red' ? 'border-red-500 ring-2 ring-red-500/30' : 'border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-red-700">
              {t.promotions.signalRed} (H-0 / Lewat)
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-neutral tabular-nums">
            {summary.red}
          </p>
        </button>

        <button
          type="button"
          onClick={() => toggleSignalCard('yellow')}
          className={`rounded-2xl border bg-card p-4 text-left transition-all hover:shadow-sm ${
            signalFilter === 'yellow' ? 'border-amber-500 ring-2 ring-amber-500/30' : 'border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-amber-700">
              {t.promotions.signalYellow} (&le; {yellowThresholdDays} Hari)
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-neutral tabular-nums">
            {summary.yellow}
          </p>
        </button>

        <button
          type="button"
          onClick={() => toggleSignalCard('green')}
          className={`rounded-2xl border bg-card p-4 text-left transition-all hover:shadow-sm ${
            signalFilter === 'green' ? 'border-emerald-500 ring-2 ring-emerald-500/30' : 'border-border'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
              {t.promotions.signalGreen} (&gt; {yellowThresholdDays} Hari)
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-neutral tabular-nums">
            {summary.green}
          </p>
        </button>
      </div>

      {/* Filter Toolbar */}
      <Card padding="md">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SearchInput
            value={search}
            onChange={(val) => {
              setSearch(val);
              setPage(1);
            }}
            placeholder="Cari nama atau NIP pegawai..."
          />
          <Select
            value={signalFilter}
            onChange={(val) => {
              setSignalFilter(val as PromotionSignal | '');
              setPage(1);
            }}
            options={[
              { value: '', label: 'Semua Kode Warna' },
              { value: 'red', label: `Merah — ${t.promotions.signalRed}` },
              { value: 'yellow', label: `Kuning — ${t.promotions.signalYellow}` },
              { value: 'green', label: `Hijau — ${t.promotions.signalGreen}` },
            ]}
          />
          <Select
            value={modeFilter}
            onChange={(val) => {
              setModeFilter(val as PromotionMode | '');
              setPage(1);
            }}
            options={[
              { value: '', label: 'Semua Mode' },
              { value: 'manual', label: t.promotions.modeManual },
              { value: 'auto', label: t.promotions.modeAuto },
            ]}
          />
          <Select
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val as PromotionStatus | '');
              setPage(1);
            }}
            options={[
              { value: '', label: 'Semua Status' },
              { value: 'active', label: t.promotions.statusActive },
              { value: 'applied', label: t.promotions.statusApplied },
              { value: 'dismissed', label: t.promotions.statusDismissed },
            ]}
          />
        </div>
      </Card>

      {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

      <Card padding="md">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<TrendingUp className="h-10 w-10 text-primary/60" />}
            title={t.promotions.emptyTitle}
            description={t.promotions.emptyDesc}
            action={
              canCreate ? (
                <Button onClick={openCreateModal}>
                  <Plus className="h-4 w-4" />
                  <span>{t.promotions.addBtn}</span>
                </Button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="space-y-3 md:hidden">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-border bg-white p-3.5 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-neutral">{item.employeeName}</p>
                      <p className="mt-0.5 truncate text-xs text-neutral/65">
                        {item.employeeNumber} &bull; {item.departmentName}
                      </p>
                    </div>
                    <div className="shrink-0">
                      {item.status === 'active' ? (
                        <PromotionSignalBadge
                          signal={item.signal}
                          daysRemaining={item.daysRemaining}
                        />
                      ) : (
                        <Badge variant={item.status === 'applied' ? 'tertiary' : 'neutral'}>
                          {item.status === 'applied'
                            ? t.promotions.statusApplied
                            : t.promotions.statusDismissed}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 rounded-xl bg-surface/70 px-3 py-2 text-xs">
                    <p className="font-medium text-neutral/60">Kenaikan Jabatan</p>
                    <p className="mt-0.5 text-sm text-neutral">
                      <span className="text-neutral/75">{item.fromPositionName}</span>{' '}
                      <span className="text-neutral/40">&rarr;</span>{' '}
                      <span className="font-semibold text-neutral">{item.toPositionName}</span>
                    </p>
                    {(item.fromGradeName && item.fromGradeName !== '—') ||
                    (item.toGradeName && item.toGradeName !== '—') ? (
                      <p className="mt-1 text-neutral/65">
                        Golongan: {item.fromGradeName ?? '—'} &rarr;{' '}
                        <span className="font-medium text-neutral">{item.toGradeName ?? '—'}</span>
                      </p>
                    ) : null}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <p className="text-neutral/55">Mode</p>
                      <div className="mt-1">
                        <Badge variant="neutral">
                          {item.mode === 'auto'
                            ? `Otomatis (${item.intervalMonths ?? 12} bln)`
                            : 'Manual'}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-neutral/55">Tanggal Target</p>
                      <p className="mt-1 font-semibold text-neutral tabular-nums">
                        {item.targetDate}
                      </p>
                    </div>
                  </div>

                  {(canUpdate && item.status === 'active') || canDelete ? (
                    <div className="mt-3 flex flex-wrap items-center justify-end gap-1.5 border-t border-border/60 pt-2.5">
                      {canUpdate && item.status === 'active' ? (
                        <>
                          <Button
                            size="sm"
                            onClick={() => setApplyTarget(item)}
                            title={t.promotions.applyBtn}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Terapkan</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => openEditModal(item)}
                            title="Edit"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setDismissTarget(item)}
                            title={t.promotions.dismissBtn}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                          </Button>
                        </>
                      ) : null}
                      {canDelete ? (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setDeleteTarget(item)}
                          title="Hapus"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-neutral/60">
                  <th className="px-3 py-3">Pegawai</th>
                  <th className="px-3 py-3">Jabatan Sekarang &rarr; Tujuan</th>
                  <th className="px-3 py-3">Mode</th>
                  <th className="px-3 py-3">Tanggal Target</th>
                  <th className="px-3 py-3">Indikator / Status</th>
                  <th className="px-3 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-surface/40">
                    <td className="px-3 py-3">
                      <p className="font-semibold text-neutral">{item.employeeName}</p>
                      <p className="text-xs text-neutral/65">
                        {item.employeeNumber} &bull; {item.departmentName}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <div>
                        <span className="text-neutral/70">{item.fromPositionName}</span>{' '}
                        <span className="text-neutral/40">&rarr;</span>{' '}
                        <span className="font-semibold text-neutral">{item.toPositionName}</span>
                      </div>
                      {(item.fromGradeName && item.fromGradeName !== '—') || (item.toGradeName && item.toGradeName !== '—') ? (
                        <div className="mt-0.5 text-xs text-neutral/65">
                          Golongan: {item.fromGradeName ?? '—'} &rarr;{' '}
                          <span className="font-medium text-neutral">{item.toGradeName ?? '—'}</span>
                        </div>
                      ) : null}
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant="neutral">
                        {item.mode === 'auto'
                          ? `Otomatis (${item.intervalMonths ?? 12} bln)`
                          : 'Manual'}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 tabular-nums">{item.targetDate}</td>
                    <td className="px-3 py-3">
                      {item.status === 'active' ? (
                        <PromotionSignalBadge
                          signal={item.signal}
                          daysRemaining={item.daysRemaining}
                        />
                      ) : (
                        <Badge variant={item.status === 'applied' ? 'tertiary' : 'neutral'}>
                          {item.status === 'applied'
                            ? t.promotions.statusApplied
                            : t.promotions.statusDismissed}
                        </Badge>
                      )}
                    </td>
                    <td className="px-3 py-3 text-right">
                      <ActionMenu
                        items={[
                          {
                            key: 'apply',
                            label: 'Terapkan',
                            icon: <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />,
                            onClick: () => setApplyTarget(item),
                            hidden: !(canUpdate && item.status === 'active'),
                          },
                          {
                            key: 'edit',
                            label: 'Edit',
                            icon: <Pencil className="h-4 w-4" aria-hidden="true" />,
                            onClick: () => openEditModal(item),
                            hidden: !(canUpdate && item.status === 'active'),
                          },
                          {
                            key: 'dismiss',
                            label: t.promotions.dismissBtn,
                            icon: <XCircle className="h-4 w-4" aria-hidden="true" />,
                            onClick: () => setDismissTarget(item),
                            hidden: !(canUpdate && item.status === 'active'),
                          },
                          {
                            key: 'delete',
                            label: 'Hapus',
                            icon: <Trash2 className="h-4 w-4" aria-hidden="true" />,
                            variant: 'danger',
                            onClick: () => setDeleteTarget(item),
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
          </>
        )}

        {totalPages > 1 ? (
          <div className="mt-4">
            <Pagination
              page={page}
              totalPages={totalPages}
              total={total}
              limit={5}
              summaryText={`${total} jadwal`}
              prevLabel={t.common.previous}
              nextLabel={t.common.next}
              onPageChange={setPage}
            />
          </div>
        ) : null}
      </Card>

      </div>

      {/* Modal Tambah / Edit */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingItem ? 'Edit Jadwal Kenaikan Jabatan' : t.promotions.addBtn}
      >
        <form onSubmit={(e) => void handleSaveForm(e)} className="space-y-4">
          <FormField id="promo-dept" label="Filter Departemen (Opsional)">
            <Select
              id="promo-dept"
              value={formDepartmentId}
              onChange={(val) => {
                setFormDepartmentId(val);
                if (!editingItem) {
                  setEmployeeId('');
                  setEmployeeLabel('');
                }
                if (toPositionId && val) {
                  const pos = positions.find((p) => p._id === toPositionId);
                  if (pos?.departmentId && pos.departmentId !== val) {
                    setToPositionId('');
                  }
                }
              }}
              options={departmentOptions}
              isLoading={isLoadingDepts}
              onMenuOpen={() => void ensureDepartments()}
              placeholder="Semua Departemen"
            />
          </FormField>

          <FormField id="promo-emp" label="Pegawai" required>
            {editingItem ? (
              <Input id="promo-emp" value={employeeLabel} disabled />
            ) : (
              <AsyncSelect
                id="promo-emp"
                reloadKey={formDepartmentId}
                value={employeeId}
                selectedOption={employeeId ? { value: employeeId, label: employeeLabel } : null}
                onChange={(val, opt) => {
                  setEmployeeId(val);
                  setEmployeeLabel(opt?.label ?? '');
                  const empMeta = opt as { joinDate?: string; gradeId?: string } | undefined;
                  if (empMeta?.joinDate) setBaseDate(empMeta.joinDate);
                  const empGid = empMeta?.gradeId ?? '';
                  setSelectedEmpGradeId(empGid);
                  const matchedPos = positions.find((p) => p._id === toPositionId);
                  setToGradeId(matchedPos?.gradeId || empGid);
                }}
                loadOptions={loadEmployeeOptions}
                placeholder="Pilih pegawai..."
              />
            )}
          </FormField>

          <FormField id="promo-pos" label="Jabatan Tujuan" required>
            <Select
              id="promo-pos"
              value={toPositionId}
              onChange={(nextPosId) => {
                setToPositionId(nextPosId);
                const matchedPos = positions.find((p) => p._id === nextPosId);
                // Golongan di jabatan bersifat opsional: jika kosong, fallback ke golongan milik pegawai
                setToGradeId(matchedPos?.gradeId || selectedEmpGradeId);
              }}
              options={filteredPositionOptions}
              isLoading={isLoadingPositions}
              onMenuOpen={() => void ensurePositions()}
              placeholder="Pilih jabatan tujuan..."
            />
          </FormField>

          <FormField
            id="promo-grade"
            label="Golongan Tujuan"
            hint="Otomatis mengikuti golongan jabatan bila ada, atau golongan pegawai saat ini."
          >
            <Select
              id="promo-grade"
              value={toGradeId}
              onChange={setToGradeId}
              options={[
                { value: '', label: '— Pertahankan Golongan Pegawai —' },
                ...filterMasterByOrgLinks(
                  grades.filter((g) => g.isActive || g._id === toGradeId),
                  {
                    departmentId: formDepartmentId,
                    positionId: toPositionId,
                    positions,
                  },
                ).map((g) => ({ value: g._id, label: g.name })),
              ]}
              isSearchable
              isLoading={isLoadingGrades}
              onMenuOpen={() => void ensureGrades()}
              placeholder="Pilih golongan tujuan..."
            />
          </FormField>

          <FormField id="promo-mode" label="Mode Penjadwalan" required>
            <Select
              id="promo-mode"
              value={mode}
              onChange={(val) => setMode(val as PromotionMode)}
              options={[
                { value: 'manual', label: t.promotions.modeManual },
                { value: 'auto', label: t.promotions.modeAuto },
              ]}
            />
          </FormField>

          {mode === 'auto' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FormField id="promo-interval" label="Rentang Waktu" required>
                <Select
                  id="promo-interval"
                  value={intervalPreset}
                  onChange={setIntervalPreset}
                  options={[
                    { value: '6', label: '6 Bulan' },
                    { value: '12', label: '12 Bulan (1 Tahun)' },
                    { value: '24', label: '24 Bulan (2 Tahun)' },
                    { value: '36', label: '36 Bulan (3 Tahun)' },
                    { value: '48', label: '48 Bulan (4 Tahun)' },
                    { value: 'custom', label: 'Custom (Bulan)' },
                  ]}
                />
              </FormField>
              {intervalPreset === 'custom' ? (
                <FormField id="promo-custom-months" label="Jumlah Bulan" required>
                  <Input
                    id="promo-custom-months"
                    type="number"
                    min={1}
                    max={240}
                    value={customMonths}
                    onChange={(e) => setCustomMonths(e.target.value)}
                  />
                </FormField>
              ) : null}
              <FormField id="promo-base-date" label="Tanggal Mulai Dihitung">
                <DatePicker id="promo-base-date" value={baseDate} onChange={setBaseDate} />
              </FormField>
            </div>
          ) : null}

          <FormField
            id="promo-target-date"
            label="Tanggal Target Pengingat"
            hint={mode === 'auto' ? 'Terhitung otomatis, masih bisa disesuaikan manual.' : undefined}
            required
          >
            <DatePicker id="promo-target-date" value={targetDate} onChange={setTargetDate} />
          </FormField>

          <FormField id="promo-notes" label="Catatan">
            <Input
              id="promo-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Opsional, mis. evaluasi kinerja tahunan..."
            />
          </FormField>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsFormOpen(false)}>
              Batal
            </Button>
            <Button type="submit" isLoading={isSaving}>
              Simpan Jadwal
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Pengaturan Pengingat */}
      <Modal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        title={t.promotions.settingsBtn}
      >
        <form onSubmit={(e) => void handleSaveSettings(e)} className="space-y-4">
          <FormField
            id="promo-yellow-days"
            label="Ambang Batas Warna Kuning (Hari sebelum target)"
            hint="Default 30 hari: H-30 s/d H-1 berwarna Kuning, H-0 atau lewat berwarna Merah."
            required
          >
            <Input
              id="promo-yellow-days"
              type="number"
              min={1}
              max={180}
              value={settingYellowDays}
              onChange={(e) => setSettingYellowDays(e.target.value)}
            />
          </FormField>

          <FormField
            id="promo-designated-pos"
            label="Jabatan yang Ditunjuk Menerima Pengingat"
            hint="Selain Admin & pegawai bersangkutan, pegawai dengan jabatan ini juga dapat memantau pengingat & menerima notifikasi."
          >
            <div className="space-y-2">
              <Select
                id="promo-designated-pos"
                value={pickDesignatedId}
                onChange={(val) => {
                  if (val && !settingDesignatedIds.includes(val)) {
                    setSettingDesignatedIds((prev) => [...prev, val]);
                  }
                  setPickDesignatedId('');
                }}
                options={positionOptions.filter((p) => !settingDesignatedIds.includes(p.value))}
                placeholder="Tambah jabatan yang ditunjuk..."
              />
              {settingDesignatedIds.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {settingDesignatedIds.map((pid) => {
                    const label = positions.find((p) => p._id === pid)?.name ?? pid;
                    return (
                      <span
                        key={pid}
                        className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary"
                      >
                        <span>{label}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setSettingDesignatedIds((prev) => prev.filter((x) => x !== pid))
                          }
                          className="ml-1 hover:text-danger"
                          aria-label={`Hapus ${label}`}
                        >
                          &times;
                        </button>
                      </span>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-neutral/60">Belum ada jabatan tambahan yang ditunjuk.</p>
              )}
            </div>
          </FormField>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setIsSettingsOpen(false)}>
              Batal
            </Button>
            <Button type="submit" isLoading={isSavingSettings}>
              Simpan Pengaturan
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Apply */}
      <ConfirmDialog
        isOpen={Boolean(applyTarget)}
        onCancel={() => setApplyTarget(null)}
        onConfirm={() => void handleConfirmApply()}
        title="Terapkan Kenaikan Jabatan?"
        description={
          applyTarget
            ? `Jabatan ${applyTarget.employeeName} akan diperbarui menjadi ${applyTarget.toPositionName} dan dicatat ke riwayat kontrak/mutasi.`
            : ''
        }
        confirmLabel="Ya, Terapkan"
        isLoading={isActing}
      />

      {/* Confirm Dismiss */}
      <ConfirmDialog
        isOpen={Boolean(dismissTarget)}
        onCancel={() => setDismissTarget(null)}
        onConfirm={() => void handleConfirmDismiss()}
        title="Tandai Selesai?"
        description="Pengingat ini akan ditutup tanpa mengubah jabatan pegawai saat ini."
        confirmLabel="Ya, Tandai Selesai"
        isLoading={isActing}
      />

      {/* Confirm Delete */}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
        title="Hapus Jadwal Kenaikan?"
        description="Jadwal kenaikan jabatan ini akan dihapus permanen."
        confirmLabel="Hapus"
        variant="danger"
        isLoading={isActing}
      />
    </DashboardLayout>
  );
}
