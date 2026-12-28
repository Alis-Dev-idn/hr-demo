import { Building2, Crown, GitBranch, Network, UserCog, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Badge, Button, Card, Checkbox, Select, Skeleton } from '../../components/atoms';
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
import { Modal, OrgHierarchyTree } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import { getOrgChartApi, updateEmployeeApi } from '../../features/employees/employees.api';
import type { EmployeeDto } from '../../features/employees/employees.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { hasPermission } from '../../lib/rbac';
import { useFeedback } from '../../lib/toast';

const DEPT_PAGE_SIZE = 12;

export function OrgChartPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const [viewMode, setViewMode] = useState<'hierarchy' | 'leaders' | 'department'>('hierarchy');
  const [items, setItems] = useState<EmployeeDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useFeedback();

  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [modalDeptKey, setModalDeptKey] = useState('');
  const [editingLeaderId, setEditingLeaderId] = useState<string | null>(null);
  const [selectedManagerId, setSelectedManagerId] = useState('');
  const [selectedSubIds, setSelectedSubIds] = useState<string[]>([]);
  const [subSearch, setSubSearch] = useState('');
  const [deptMemberSearch, setDeptMemberSearch] = useState('');
  const [selectedDeptKey, setSelectedDeptKey] = useState('');
  const [deptPage, setDeptPage] = useState(1);
  const [isSavingTeam, setIsSavingTeam] = useState(false);

  const canUpdate =
    hasPermission(user, PermissionSubMenuCode.MENU_STRUKTUR_ORGANISASI, PermissionActionCode.UPDATE) ||
    hasPermission(user, PermissionSubMenuCode.MENU_LIST_PEGAWAI, PermissionActionCode.UPDATE);

  useEffect(() => {
    document.title = `${t.hrMod.orgChartTitle} | ${t.common.appName}`;
  }, [t.hrMod.orgChartTitle, t.common.appName]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      setItems(await getOrgChartApi());
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const deptGroups = useMemo(() => {
    const map = new Map<string, { key: string; deptName: string; members: EmployeeDto[] }>();
    for (const emp of items) {
      const key = emp.department?.id ?? '__none__';
      const deptName = emp.department?.name ?? t.hrMod.noDepartment;
      const group = map.get(key);
      if (group) group.members.push(emp);
      else map.set(key, { key, deptName, members: [emp] });
    }
    return Array.from(map.values()).sort((a, b) => {
      if (a.key === '__none__') return 1;
      if (b.key === '__none__') return -1;
      return a.deptName.localeCompare(b.deptName);
    });
  }, [items, t.hrMod.noDepartment]);

  useEffect(() => {
    if (deptGroups.length === 0) {
      if (selectedDeptKey !== '') setSelectedDeptKey('');
      return;
    }
    if (!deptGroups.some((g) => g.key === selectedDeptKey)) {
      setSelectedDeptKey(deptGroups[0]?.key ?? '');
    }
  }, [deptGroups, selectedDeptKey]);

  useEffect(() => {
    setDeptPage(1);
  }, [selectedDeptKey, deptMemberSearch]);

  const activeDeptGroup = useMemo(
    () => deptGroups.find((g) => g.key === selectedDeptKey) ?? deptGroups[0] ?? null,
    [deptGroups, selectedDeptKey]
  );

  const filteredDeptMembers = useMemo(() => {
    if (!activeDeptGroup) return [];
    const q = deptMemberSearch.trim().toLowerCase();
    if (!q) return activeDeptGroup.members;
    return activeDeptGroup.members.filter(
      (emp) =>
        emp.fullName.toLowerCase().includes(q) ||
        emp.employeeNumber.toLowerCase().includes(q) ||
        (emp.position?.name ?? '').toLowerCase().includes(q)
    );
  }, [activeDeptGroup, deptMemberSearch]);

  const totalDeptPages = Math.max(1, Math.ceil(filteredDeptMembers.length / DEPT_PAGE_SIZE));
  const safeDeptPage = Math.min(deptPage, totalDeptPages);
  const pagedDeptMembers = useMemo(() => {
    const start = (safeDeptPage - 1) * DEPT_PAGE_SIZE;
    return filteredDeptMembers.slice(start, start + DEPT_PAGE_SIZE);
  }, [filteredDeptMembers, safeDeptPage]);

  const { leaders, leaderIdSet, teamCountByLeaderId } = useMemo(() => {
    const childrenMap = new Map<string, EmployeeDto[]>();
    const empById = new Map(items.map((e) => [e.id, e]));

    for (const emp of items) {
      if (emp.managerId && empById.has(emp.managerId)) {
        const list = childrenMap.get(emp.managerId) ?? [];
        list.push(emp);
        childrenMap.set(emp.managerId, list);
      }
    }

    const leaderList = items.filter((emp) => (childrenMap.get(emp.id)?.length ?? 0) > 0);
    const lSet = new Set(leaderList.map((l) => l.id));
    const countMap = new Map<string, number>();
    for (const [lid, subs] of childrenMap.entries()) {
      countMap.set(lid, subs.length);
    }

    return {
      leaders: leaderList,
      leaderIdSet: lSet,
      teamCountByLeaderId: countMap,
    };
  }, [items]);

  const leadersByDept = useMemo(() => {
    const map = new Map<string, { key: string; deptName: string; leaders: EmployeeDto[] }>();
    for (const leader of leaders) {
      const key = leader.department?.id ?? '__none__';
      const deptName = leader.department?.name ?? t.hrMod.noDepartment;
      const group = map.get(key);
      if (group) group.leaders.push(leader);
      else map.set(key, { key, deptName, leaders: [leader] });
    }
    return Array.from(map.values()).sort((a, b) => {
      if (a.key === '__none__') return 1;
      if (b.key === '__none__') return -1;
      return a.deptName.localeCompare(b.deptName);
    });
  }, [leaders, t.hrMod.noDepartment]);

  const openTeamModal = (presetLeaderId?: string) => {
    if (presetLeaderId) {
      const leaderObj = items.find((e) => e.id === presetLeaderId);
      setModalMode('edit');
      setEditingLeaderId(presetLeaderId);
      setModalDeptKey(leaderObj?.department?.id ?? '__none__');
      setSelectedManagerId(presetLeaderId);
      setSelectedSubIds(
        items.filter((e) => e.managerId === presetLeaderId).map((e) => e.id),
      );
    } else {
      setModalMode('add');
      setEditingLeaderId(null);
      setModalDeptKey('');
      setSelectedManagerId('');
      setSelectedSubIds([]);
    }
    setSubSearch('');
    setIsTeamModalOpen(true);
  };

  const handleModalDeptChange = (nextDeptKey: string) => {
    setModalDeptKey(nextDeptKey);
    if (modalMode === 'add') {
      setSelectedManagerId('');
      setSelectedSubIds([]);
    }
    setSubSearch('');
  };

  // Saat mode 'edit', mengganti atasan TIDAK menghapus daftar bawahan yang sedang diedit.
  const handleManagerChange = (nextMgrId: string) => {
    setSelectedManagerId(nextMgrId);
    if (modalMode === 'edit') {
      // Pastikan atasan baru tidak sekaligus menjadi bawahan dirinya sendiri
      setSelectedSubIds((prev) => prev.filter((id) => id !== nextMgrId));
    }
  };

  const toggleSubordinate = (empId: string) => {
    setSelectedSubIds((prev) =>
      prev.includes(empId) ? prev.filter((x) => x !== empId) : [...prev, empId],
    );
  };

  const handleSaveTeam = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedManagerId) return;

    const prevOwnerId = modalMode === 'edit' ? editingLeaderId : selectedManagerId;
    const currentSubs = new Set(
      prevOwnerId
        ? items.filter((emp) => emp.managerId === prevOwnerId).map((emp) => emp.id)
        : [],
    );
    const nextSubs = new Set(selectedSubIds.filter((id) => id !== selectedManagerId));

    const toAssign = Array.from(nextSubs).filter(
      (id) => !currentSubs.has(id) || selectedManagerId !== prevOwnerId,
    );
    const toUnassign = Array.from(currentSubs).filter((id) => !nextSubs.has(id));

    if (toAssign.length === 0 && toUnassign.length === 0) {
      setIsTeamModalOpen(false);
      return;
    }

    setIsSavingTeam(true);
    setFeedback(null);
    try {
      await Promise.all([
        ...toAssign.map((empId) => updateEmployeeApi(empId, { managerId: selectedManagerId })),
        ...toUnassign.map((empId) => updateEmployeeApi(empId, { managerId: null })),
      ]);
      setIsTeamModalOpen(false);
      setFeedback({ variant: 'success', message: 'Struktur tim atasan & bawahan berhasil diperbarui.' });
      await loadData();
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsSavingTeam(false);
    }
  };

  const modalDeptMembers = useMemo(() => {
    if (!modalDeptKey) return [];
    return items.filter((emp) => (emp.department?.id ?? '__none__') === modalDeptKey);
  }, [items, modalDeptKey]);

  const candidateManagers = useMemo(() => {
    const excluded =
      modalMode === 'add'
        ? leaderIdSet
        : new Set(Array.from(leaderIdSet).filter((id) => id !== editingLeaderId));
    return modalDeptMembers.filter((emp) => !excluded.has(emp.id));
  }, [modalDeptMembers, modalMode, leaderIdSet, editingLeaderId]);

  const candidateSubordinates = useMemo(() => {
    const q = subSearch.trim().toLowerCase();
    return modalDeptMembers.filter((emp) => {
      if (emp.id === selectedManagerId) return false;
      if (!q) return true;
      return (
        emp.fullName.toLowerCase().includes(q) ||
        emp.employeeNumber.toLowerCase().includes(q) ||
        (emp.position?.name ?? '').toLowerCase().includes(q)
      );
    });
  }, [modalDeptMembers, selectedManagerId, subSearch]);

  const empNameById = useMemo(
    () => new Map(items.map((e) => [e.id, e.fullName])),
    [items],
  );

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={t.hrMod.orgChartTitle}
          subtitle={t.hrMod.orgChartSubtitle}
          action={
            canUpdate && items.length > 1 ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'manage-team',
                    label: 'Atur Tim / Bawahan',
                    icon: <UserCog className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => openTeamModal(),
                  },
                ]}
              />
            ) : null
          }
        />

        <Tabs
          variant="segmented"
          activeId={viewMode}
          onChange={(id) => setViewMode(id as 'hierarchy' | 'leaders' | 'department')}
          items={[
            {
              id: 'hierarchy',
              label: 'Hierarki Tim',
              icon: <GitBranch className="h-3.5 w-3.5 sm:h-4 sm:w-4" />,
              badge: leaders.length > 0 ? leaders.length : undefined,
            },
            {
              id: 'leaders',
              label: 'Leader Departemen',
              icon: <Crown className="h-3.5 w-3.5 sm:h-4 sm:w-4" />,
              badge: leadersByDept.length > 0 ? leadersByDept.length : undefined,
            },
            {
              id: 'department',
              label: 'Per Departemen',
              icon: <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4" />,
            },
          ]}
        />

        {feedback ? <AlertBanner variant={feedback.variant} message={feedback.message} /> : null}
        {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-36 w-full" />)}
          </div>
        ) : items.length === 0 ? (
          <Card className="p-6">
            <EmptyState icon={<Network className="h-5 w-5" />} title={t.hrMod.orgChartEmpty} description={t.hrMod.orgChartSubtitle} />
          </Card>
        ) : viewMode === 'hierarchy' ? (
          <div className="space-y-4">
            {leaders.length > 0 ? (
              <AlertBanner
                variant="info"
                message="Hierarki tim ditampilkan sebagai flowchart tree. Cabang dengan lebih dari 3 anggota otomatis diringkas menjadi grup — klik grup untuk menampilkan seluruh anggotanya."
              />
            ) : null}

            <OrgHierarchyTree
              items={items}
              canUpdate={canUpdate}
              onEditTeam={(leaderId) => openTeamModal(leaderId)}
              noDepartmentLabel={t.hrMod.noDepartment}
            />
          </div>
        ) : viewMode === 'leaders' ? (
          leadersByDept.length === 0 ? (
            <Card className="p-6">
              <EmptyState
                icon={<Crown className="h-5 w-5" />}
                title="Belum ada leader antar departemen"
                description="Tambahkan tim dan atasan terlebih dahulu agar daftar leader tiap departemen tampil di sini."
              />
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {leadersByDept.map((group) => (
                <Card key={group.key} className="animate-card-enter overflow-hidden p-4">
                  <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Building2 className="h-4 w-4" aria-hidden="true" />
                      </div>
                      <h2 className="truncate font-display text-sm font-bold text-neutral">
                        {group.deptName}
                      </h2>
                    </div>
                    <Badge variant="primary" className="shrink-0 text-xs tabular-nums">
                      {group.leaders.length} leader
                    </Badge>
                  </div>
                  <div className="mt-3 space-y-2">
                    {group.leaders.map((leader) => (
                      <div
                        key={leader.id}
                        className="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-surface/35 px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Crown className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
                            <p className="truncate text-xs font-semibold text-neutral">
                              {leader.fullName}
                            </p>
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-neutral/65">
                            {leader.position?.name ?? '—'} · {leader.employeeNumber}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <Badge variant="neutral" className="text-[11px] tabular-nums">
                            {teamCountByLeaderId.get(leader.id) ?? 0} anggota
                          </Badge>
                          {canUpdate ? (
                            <Button
                              type="button"
                              variant="ghost"
                              onClick={() => openTeamModal(leader.id)}
                              className="h-7 px-2 text-[11px]"
                            >
                              Ubah
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="w-full sm:max-w-xs">
                <Select
                  id="org-dept-select"
                  options={deptGroups.map((g) => ({
                    value: g.key,
                    label: `${g.deptName} (${g.members.length})`,
                  }))}
                  value={selectedDeptKey}
                  onChange={setSelectedDeptKey}
                  isSearchable={deptGroups.length > 5}
                  placeholder="Pilih departemen..."
                  ariaLabel="Pilih departemen"
                />
              </div>
              <div className="w-full sm:max-w-xs">
                <SearchInput
                  value={deptMemberSearch}
                  onChange={setDeptMemberSearch}
                  placeholder="Cari nama, NIP, jabatan..."
                  clearLabel={t.common.clear}
                />
              </div>
            </div>

            {!activeDeptGroup ? (
              <Card className="p-6">
                <EmptyState
                  icon={<Building2 className="h-5 w-5" />}
                  title="Tidak ada data departemen"
                  description="Belum ada pegawai pada departemen yang dapat ditampilkan."
                />
              </Card>
            ) : (
              <Card className="animate-card-enter overflow-hidden p-4">
                <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-3">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Building2 className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <h2 className="truncate font-display text-sm font-bold text-neutral">
                      {activeDeptGroup.deptName}
                    </h2>
                  </div>
                  <Badge variant="primary" className="shrink-0 text-xs tabular-nums">
                    {filteredDeptMembers.length} org
                  </Badge>
                </div>

                {filteredDeptMembers.length === 0 ? (
                  <div className="py-6">
                    <EmptyState
                      icon={<Users className="h-5 w-5" />}
                      title="Tidak ada pegawai yang cocok"
                      description="Coba kata kunci pencarian lain pada departemen ini."
                    />
                  </div>
                ) : (
                  <>
                    <div className="mt-3 max-h-[420px] overflow-y-auto pr-1">
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {pagedDeptMembers.map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-surface/35 px-3 py-2"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-neutral">
                                {m.fullName}
                              </p>
                              <p className="truncate text-xs text-neutral/60">
                                {m.position?.name ?? '—'}
                              </p>
                            </div>
                            <span className="shrink-0 text-[11.5px] tabular-nums text-neutral/55">
                              {m.employeeNumber}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-3 border-t border-border/70 pt-3">
                      <Pagination
                        page={safeDeptPage}
                        totalPages={totalDeptPages}
                        total={filteredDeptMembers.length}
                        limit={DEPT_PAGE_SIZE}
                        summaryText={`Halaman ${safeDeptPage} dari ${totalDeptPages} · ${filteredDeptMembers.length} pegawai`}
                        prevLabel="Sebelumnya"
                        nextLabel="Berikutnya"
                        onPageChange={setDeptPage}
                      />
                    </div>
                  </>
                )}
              </Card>
            )}
          </div>
        )}
      </div>

      <Modal
        isOpen={isTeamModalOpen}
        title={modalMode === 'edit' ? 'Ubah Tim / Atasan' : 'Atur Tim / Bawahan Baru'}
        subtitle={
          modalMode === 'edit'
            ? 'Mengganti atasan akan memindahkan tim bawahan yang dipilih ke atasan baru tanpa mengubah daftar bawahan.'
            : 'Pilih pegawai yang belum menjadi leader, lalu pilih bawahannya.'
        }
        size="md"
        onClose={() => !isSavingTeam && setIsTeamModalOpen(false)}
      >
        <form onSubmit={handleSaveTeam} className="space-y-4">
          <FormField id="org-modal-dept" label="Departemen" required>
            <Select
              id="org-modal-dept"
              value={modalDeptKey}
              onChange={handleModalDeptChange}
              isSearchable
              placeholder="— Pilih Departemen Terlebih Dahulu —"
              options={[
                { value: '', label: '— Pilih Departemen Terlebih Dahulu —' },
                ...deptGroups.map((g) => ({
                  value: g.key,
                  label: `${g.deptName} (${g.members.length} pegawai)`,
                })),
              ]}
            />
          </FormField>

          {!modalDeptKey ? (
            <div className="rounded-xl border border-dashed border-border bg-surface/40 p-5 text-center text-xs text-neutral/65">
              Pilih departemen terlebih dahulu untuk menampilkan semua pegawai di departemen tersebut.
            </div>
          ) : (
            <>
              <FormField id="org-manager-select" label="Atasan / Leader" required>
                <Select
                  id="org-manager-select"
                  value={selectedManagerId}
                  onChange={handleManagerChange}
                  isSearchable
                  placeholder="— Pilih Atasan / Leader —"
                  options={[
                    { value: '', label: '— Pilih Atasan / Leader —' },
                    ...candidateManagers.map((emp) => ({
                      value: emp.id,
                      label: `${emp.fullName} (${emp.employeeNumber})${emp.position?.name ? ` · ${emp.position.name}` : ''}`,
                    })),
                  ]}
                />
              </FormField>

              <div className="space-y-2">
                {(() => {
                  const ownerTeamId = modalMode === 'edit' ? editingLeaderId : selectedManagerId;
                  const unlockedIds = candidateSubordinates
                    .filter((emp) => {
                      const isOtherLeader = leaderIdSet.has(emp.id) && emp.id !== editingLeaderId;
                      const belongsToOtherTeam = Boolean(emp.managerId && emp.managerId !== ownerTeamId);
                      return !isOtherLeader && !belongsToOtherTeam;
                    })
                    .map((emp) => emp.id);
                  const allSelected =
                    unlockedIds.length > 0 && unlockedIds.every((id) => selectedSubIds.includes(id));

                  const handleToggleSelectAll = () => {
                    if (allSelected) {
                      const removeSet = new Set(unlockedIds);
                      setSelectedSubIds((prev) => prev.filter((id) => !removeSet.has(id)));
                    } else {
                      setSelectedSubIds((prev) => Array.from(new Set([...prev, ...unlockedIds])));
                    }
                  };

                  return (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-neutral/70">
                        Daftar Bawahan Langsung ({selectedSubIds.length} dipilih)
                      </span>
                      <Checkbox
                        id="org-sub-select-all"
                        checked={allSelected}
                        disabled={unlockedIds.length === 0}
                        onChange={handleToggleSelectAll}
                        label="Pilih Semua"
                      />
                    </div>
                  );
                })()}
                <SearchInput
                  value={subSearch}
                  onChange={setSubSearch}
                  placeholder="Cari nama, NIP, atau jabatan..."
                  clearLabel={t.common.clear}
                />
                <div className="max-h-64 space-y-1.5 overflow-y-auto rounded-xl border border-border bg-surface/40 p-2.5">
                  {candidateSubordinates.length === 0 ? (
                    <p className="py-4 text-center text-xs text-neutral/55">Tidak ada pegawai yang cocok di departemen ini.</p>
                  ) : (
                    candidateSubordinates.map((emp) => {
                      const checked = selectedSubIds.includes(emp.id);
                      const isOtherLeader = leaderIdSet.has(emp.id) && emp.id !== editingLeaderId;
                      const ownerTeamId = modalMode === 'edit' ? editingLeaderId : selectedManagerId;
                      const belongsToOtherTeam = Boolean(emp.managerId && emp.managerId !== ownerTeamId);
                      const isLocked = isOtherLeader || belongsToOtherTeam;
                      const lockReason = isOtherLeader
                        ? 'Sudah jadi Leader (lepas dulu)'
                        : belongsToOtherTeam
                          ? `Tim: ${empNameById.get(emp.managerId!) ?? 'Lain'} (lepas dulu)`
                          : null;

                      return (
                        <label
                          key={emp.id}
                          className={`flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs transition-colors ${
                            isLocked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:bg-primary/5'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <Checkbox
                              id={`sub-${emp.id}`}
                              checked={checked}
                              disabled={isLocked}
                              onChange={() => !isLocked && toggleSubordinate(emp.id)}
                            />
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-neutral">{emp.fullName}</p>
                              <p className="truncate text-[11px] text-neutral/60">
                                {emp.employeeNumber} · {emp.position?.name ?? '—'}
                              </p>
                            </div>
                          </div>
                          {lockReason ? (
                            <Badge variant="neutral" className="shrink-0 text-[10px]">
                              {lockReason}
                            </Badge>
                          ) : null}
                        </label>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setIsTeamModalOpen(false)} disabled={isSavingTeam}>
              {t.common.cancel}
            </Button>
            <Button type="submit" isLoading={isSavingTeam} loadingText={t.common.saving} disabled={!modalDeptKey || !selectedManagerId}>
              {t.common.save}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
