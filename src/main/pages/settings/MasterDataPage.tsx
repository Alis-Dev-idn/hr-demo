import { Database, MapPin, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Badge, Button, Card, Input, MultiSelect, Select, Skeleton, Switch } from '../../components/atoms';
import { ActionMenu, AlertBanner, EmptyState, FormField, MapLocationPicker, PageHeader, SearchInput, Tabs } from '../../components/molecules';
import { ConfirmDialog, LocationPreviewModal, Modal, type LocationPreviewData } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { filterMasterByOrgLinks } from '../../lib/master-data-filter';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import {
  createDepartmentApi,
  createGradeApi,
  createLocationApi,
  createPositionApi,
  deleteDepartmentApi,
  deleteGradeApi,
  deleteLocationApi,
  deletePositionApi,
  listDepartmentsApi,
  listGradesApi,
  listLocationsApi,
  listPositionsApi,
  updateDepartmentApi,
  updateGradeApi,
  updateLocationApi,
  updatePositionApi,
} from '../../features/settings/settings.api';
import type {
  MasterDepartmentDto,
  MasterGradeDto,
  MasterLocationDto,
  MasterPositionDto,
} from '../../features/settings/settings.schema';
import { listRolesApi } from '../../features/roles/roles.api';
import type { RoleDto } from '../../features/roles/roles.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { hasPermission, isSuperAdmin } from '../../lib/rbac';
import { useFeedback } from '../../lib/toast';
import { RegionMasterTab } from '../../features/settings/RegionMasterTab';

type MasterTab = 'departments' | 'positions' | 'grades' | 'locations' | 'regions';

export function MasterDataPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();

  const [tab, setTab] = useState<MasterTab>('departments');
  const [departments, setDepartments] = useState<MasterDepartmentDto[]>([]);
  const [positions, setPositions] = useState<MasterPositionDto[]>([]);
  const [grades, setGrades] = useState<MasterGradeDto[]>([]);
  const [locations, setLocations] = useState<MasterLocationDto[]>([]);
  const [roles, setRoles] = useState<RoleDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useFeedback();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [extra, setExtra] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [gradeId, setGradeId] = useState('');
  const [linkedDepartmentIds, setLinkedDepartmentIds] = useState<string[]>([]);
  const [linkedPositionIds, setLinkedPositionIds] = useState<string[]>([]);
  const [filterDepartmentId, setFilterDepartmentId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [defaultRoleId, setDefaultRoleId] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [radiusMeters, setRadiusMeters] = useState<number>(100);
  const [isActive, setIsActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [previewLocation, setPreviewLocation] = useState<LocationPreviewData | null>(null);

  const canCreate = hasPermission(user, PermissionSubMenuCode.MENU_MASTER_DATA, PermissionActionCode.CREATE);
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_MASTER_DATA, PermissionActionCode.UPDATE);
  const canDelete = hasPermission(user, PermissionSubMenuCode.MENU_MASTER_DATA, PermissionActionCode.DELETE);

  useEffect(() => {
    document.title = `${t.hrMod.masterTitle} | ${t.common.appName}`;
  }, [t.hrMod.masterTitle, t.common.appName]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [d, p, g, l, r] = await Promise.all([
        listDepartmentsApi(),
        listPositionsApi(),
        listGradesApi(),
        listLocationsApi(),
        listRolesApi().catch(() => []),
      ]);
      setDepartments(d);
      setPositions(p);
      setGrades(g);
      setLocations(l);
      const actorIsSuper = isSuperAdmin(user);
      setRoles(
        actorIsSuper
          ? r
          : r.filter((role) => !['superadmin', 'admin'].includes(role.name.trim().toLowerCase()))
      );
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setIsLoading(false);
    }
  }, [t.errors.unexpected, t.errors.network, user]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const openModal = (item?: MasterDepartmentDto | MasterPositionDto | MasterGradeDto | MasterLocationDto) => {
    if (item) {
      setEditId(item._id);
      setCode(item.code);
      setName(item.name);
      setExtra('description' in item ? (item.description ?? '') : 'level' in item ? (item.level ?? '') : 'address' in item ? (item.address ?? '') : '');
      setDepartmentId('departmentId' in item ? (item.departmentId ?? '') : '');
      setGradeId('gradeId' in item ? (item.gradeId ?? '') : '');
      setLinkedDepartmentIds(
        'departmentIds' in item && Array.isArray(item.departmentIds) ? item.departmentIds : []
      );
      setLinkedPositionIds(
        'positionIds' in item && Array.isArray(item.positionIds) ? item.positionIds : []
      );
      setDefaultRoleId('defaultRoleId' in item ? (item.defaultRoleId ?? '') : '');
      setLatitude('latitude' in item ? (item.latitude ?? null) : null);
      setLongitude('longitude' in item ? (item.longitude ?? null) : null);
      setRadiusMeters('radiusMeters' in item && typeof item.radiusMeters === 'number' ? item.radiusMeters : 100);
      setIsActive(item.isActive);
    } else {
      setEditId(null);
      setCode('');
      setName('');
      setExtra('');
      setDepartmentId(tab === 'positions' ? filterDepartmentId : '');
      setGradeId('');
      setLinkedDepartmentIds([]);
      setLinkedPositionIds([]);
      setDefaultRoleId('');
      setLatitude(null);
      setLongitude(null);
      setRadiusMeters(100);
      setIsActive(true);
    }
    setIsModalOpen(true);
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);
    try {
      const codePayload = editId && code.trim() ? { code: code.trim() } : {};
      if (tab === 'departments') {
        const payload = { ...codePayload, name: name.trim(), description: extra.trim() || undefined, isActive };
        if (editId) await updateDepartmentApi(editId, payload);
        else await createDepartmentApi(payload);
      } else if (tab === 'positions') {
        if (!departmentId) {
          setFeedback({ variant: 'error', message: 'Departemen wajib dipilih untuk jabatan.' });
          setIsSaving(false);
          return;
        }
        const selectedGrade = grades.find((g) => g._id === gradeId);
        const payload = {
          departmentId,
          gradeId: gradeId || null,
          ...codePayload,
          name: name.trim(),
          level: selectedGrade ? selectedGrade.name : undefined,
          defaultRoleId: defaultRoleId || null,
          isActive,
        };
        if (editId) await updatePositionApi(editId, payload);
        else await createPositionApi(payload);
      } else if (tab === 'grades') {
        const payload = {
          ...codePayload,
          name: name.trim(),
          description: extra.trim() || undefined,
          departmentIds: linkedDepartmentIds,
          positionIds: linkedPositionIds,
          isActive,
        };
        if (editId) await updateGradeApi(editId, payload);
        else await createGradeApi(payload);
      } else {
        const payload = {
          ...codePayload,
          name: name.trim(),
          address: extra.trim() || undefined,
          latitude,
          longitude,
          radiusMeters: Number.isFinite(radiusMeters) && radiusMeters >= 10 ? radiusMeters : 100,
          departmentIds: linkedDepartmentIds,
          positionIds: linkedPositionIds,
          isActive,
        };
        if (editId) await updateLocationApi(editId, payload);
        else await createLocationApi(payload);
      }
      setIsModalOpen(false);
      setFeedback({ variant: 'success', message: t.hrMod.masterSaved });
      await loadData();
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (row: MasterDepartmentDto | MasterPositionDto | MasterGradeDto | MasterLocationDto) => {
    if (!canUpdate) return;
    const nextActive = !row.isActive;
    try {
      if (tab === 'departments') await updateDepartmentApi(row._id, { isActive: nextActive });
      else if (tab === 'positions') await updatePositionApi(row._id, { isActive: nextActive });
      else if (tab === 'grades') await updateGradeApi(row._id, { isActive: nextActive });
      else await updateLocationApi(row._id, { isActive: nextActive });
      setFeedback({ variant: 'success', message: t.hrMod.masterSaved });
      await loadData();
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      if (tab === 'departments') await deleteDepartmentApi(deleteId);
      else if (tab === 'positions') await deletePositionApi(deleteId);
      else if (tab === 'grades') await deleteGradeApi(deleteId);
      else await deleteLocationApi(deleteId);
      setDeleteId(null);
      setFeedback({ variant: 'success', message: t.hrMod.masterDeleted });
      await loadData();
    } catch (error) {
      setFeedback({ variant: 'error', message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network) });
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredPositions = filterDepartmentId
    ? positions.filter((p) => p.departmentId === filterDepartmentId)
    : positions;
  const rawRows =
    tab === 'departments'
      ? departments
      : tab === 'positions'
        ? filteredPositions
        : tab === 'grades'
          ? grades
          : locations;
  const q = searchQuery.trim().toLowerCase();
  const currentRows = q
    ? rawRows.filter((row) => {
        const extraText =
          'description' in row
            ? (row.description ?? '')
            : 'level' in row
              ? `${row.level ?? ''} ${row.department?.name ?? ''} ${row.grade?.name ?? ''} ${row.defaultRole?.name ?? ''}`
              : 'address' in row
                ? (row.address ?? '')
                : '';
        return (
          row.code.toLowerCase().includes(q) ||
          row.name.toLowerCase().includes(q) ||
          extraText.toLowerCase().includes(q)
        );
      })
    : rawRows;

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={t.hrMod.masterTitle}
          subtitle={t.hrMod.masterSubtitle}
          action={
            canCreate && tab !== 'regions' ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'add-item',
                    label: t.hrMod.addItem,
                    icon: <Plus className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => openModal(),
                  },
                ]}
              />
            ) : null
          }
        />

        <Tabs
          variant="segmented"
          activeId={tab}
          onChange={(id) => setTab(id as MasterTab)}
          items={[
            { id: 'departments', label: t.hrMod.tabDepartments },
            { id: 'positions', label: t.hrMod.tabPositions },
            { id: 'grades', label: 'Golongan' },
            { id: 'locations', label: t.hrMod.tabLocations },
            { id: 'regions', label: 'Wilayah & Kode Pos' },
          ]}
        />

        {tab === 'regions' ? (
          <RegionMasterTab canUpdate={canUpdate} />
        ) : (
          <>
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-sm">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={
                tab === 'departments'
                  ? 'Cari kode atau nama departemen...'
                  : tab === 'positions'
                    ? 'Cari kode, jabatan, departemen, golongan, atau role...'
                    : tab === 'grades'
                      ? 'Cari kode atau nama golongan...'
                      : 'Cari kode, nama, atau alamat lokasi...'
              }
              clearLabel={t.common.clear}
            />
          </div>
          {tab === 'positions' ? (
            <div className="w-full sm:w-72">
              <Select
                id="filter-pos-dept"
                value={filterDepartmentId}
                onChange={setFilterDepartmentId}
                isSearchable
                options={[
                  { value: '', label: '— Semua Departemen —' },
                  ...departments.map((d) => ({ value: d._id, label: d.name })),
                ]}
              />
            </div>
          ) : null}
        </div>

        {feedback ? <AlertBanner variant={feedback.variant} message={feedback.message} /> : null}

        <Card padding="none" className="overflow-hidden">
          {isLoading ? (
            <div className="space-y-3 p-5">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : currentRows.length === 0 ? (
            <div className="p-6">
              <EmptyState icon={<Database className="h-5 w-5" />} title={t.hrMod.masterEmpty} description={t.hrMod.masterSubtitle} />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                  <tr>
                    <th className="px-6 py-3.5">{t.hrMod.codeLabel}</th>
                    <th className="px-6 py-3.5">{t.hrMod.nameLabel}</th>
                    {tab === 'positions' ? <th className="px-6 py-3.5">Departemen</th> : null}
                    <th className="px-6 py-3.5">{tab === 'positions' ? 'Golongan' : tab === 'locations' ? t.hrMod.address : t.hrMod.descLabel}</th>
                    <th className="px-6 py-3.5">{t.users.colStatus}</th>
                    <th className="px-6 py-3.5 text-right">{t.common.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-white">
                  {currentRows.map((row) => (
                    <tr key={row._id} className="hover:bg-surface/40">
                      <td className="px-6 py-4"><Badge variant="neutral" className="tabular-nums">{row.code}</Badge></td>
                      <td className="px-6 py-4 font-semibold text-neutral">{row.name}</td>
                      {tab === 'positions' ? (
                        <td className="px-6 py-4 text-xs text-neutral/80">
                          {'department' in row && row.department ? row.department.name : '—'}
                        </td>
                      ) : null}
                      <td className="px-6 py-4 text-xs text-neutral/70">
                        <div className="space-y-1">
                          <p>
                            {tab === 'positions'
                              ? ('grade' in row && row.grade ? row.grade.name : 'level' in row ? (row.level || '—') : '—')
                              : 'description' in row
                                ? (row.description || '—')
                                : 'address' in row
                                  ? (row.address || '—')
                                  : '—'}
                          </p>
                          {(tab === 'grades' || tab === 'locations') &&
                          'departments' in row &&
                          'positions' in row &&
                          ((row.departments?.length ?? 0) > 0 || (row.positions?.length ?? 0) > 0) ? (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {(row.departments ?? []).map((d) => (
                                <Badge key={`d-${d.id}`} variant="neutral">Dept: {d.name}</Badge>
                              ))}
                              {(row.positions ?? []).map((p) => (
                                <Badge key={`p-${p.id}`} variant="neutral">Jab: {p.name}</Badge>
                              ))}
                            </div>
                          ) : null}
                          {'defaultRole' in row && row.defaultRole ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                              Role: {row.defaultRole.name}
                            </span>
                          ) : null}
                          {'latitude' in row && row.latitude != null && row.longitude != null ? (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewLocation({
                                  title: `Lokasi Kantor: ${row.name}`,
                                  locationName: row.address || row.name,
                                  latitude: row.latitude as number,
                                  longitude: row.longitude as number,
                                  radiusMeters: row.radiusMeters ?? 100,
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary transition-colors hover:bg-primary/20 tabular-nums"
                            >
                              <MapPin className="h-3 w-3" aria-hidden="true" />
                              Radius {row.radiusMeters ?? 100} m · Lihat Peta
                            </button>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <Switch
                            id={`master-status-${row._id}`}
                            checked={row.isActive}
                            onChange={() => void handleToggleActive(row)}
                            disabled={!canUpdate}
                          />
                          <Badge variant={row.isActive ? 'tertiary' : 'neutral'}>
                            {row.isActive ? t.common.active : t.common.inactive}
                          </Badge>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <ActionMenu
                          items={[
                            {
                              key: 'edit',
                              label: t.common.edit,
                              icon: <Pencil className="h-4 w-4" aria-hidden="true" />,
                              onClick: () => openModal(row),
                              hidden: !canUpdate,
                            },
                            {
                              key: 'delete',
                              label: t.common.delete,
                              icon: <Trash2 className="h-4 w-4" aria-hidden="true" />,
                              variant: 'danger',
                              onClick: () => setDeleteId(row._id),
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
          </>
        )}
      </div>

      <Modal
        isOpen={isModalOpen}
        title={editId ? t.hrMod.editItem : t.hrMod.addItem}
        size={tab === 'locations' ? 'xl' : tab === 'grades' ? 'lg' : 'md'}
        onClose={() => setIsModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className={editId ? 'grid grid-cols-1 gap-4 sm:grid-cols-2' : 'space-y-4'}>
            {editId ? (
              <FormField id="m-code" label={t.hrMod.codeLabel}>
                <Input id="m-code" value={code} disabled readOnly />
              </FormField>
            ) : null}
            <FormField id="m-name" label={t.hrMod.nameLabel} required>
              <Input id="m-name" value={name} onChange={(e) => setName(e.target.value)} required />
            </FormField>
          </div>
          <div className={tab === 'locations' ? 'grid grid-cols-1 gap-4 sm:grid-cols-3' : 'space-y-4'}>
            {tab === 'positions' ? (
              <FormField id="m-dept" label="Departemen" required>
                <Select
                  id="m-dept"
                  value={departmentId}
                  onChange={setDepartmentId}
                  isSearchable
                  options={[
                    { value: '', label: '— Pilih Departemen —' },
                    ...departments.map((d) => ({ value: d._id, label: d.name })),
                  ]}
                />
              </FormField>
            ) : null}
            {tab !== 'positions' ? (
              <div className={tab === 'locations' ? 'sm:col-span-2' : ''}>
                <FormField id="m-extra" label={tab === 'locations' ? t.hrMod.address : t.hrMod.descLabel}>
                  <Input id="m-extra" value={extra} onChange={(e) => setExtra(e.target.value)} />
                </FormField>
              </div>
            ) : null}
            {tab === 'locations' ? (
              <FormField id="m-radius" label="Radius Absen (meter)" required>
                <Input
                  id="m-radius"
                  type="number"
                  min={10}
                  max={50000}
                  value={radiusMeters}
                  onChange={(e) => setRadiusMeters(Number(e.target.value) || 100)}
                  required
                />
              </FormField>
            ) : null}
          </div>
          {tab === 'positions' ? (
            <div className="space-y-4">
              <FormField id="m-grade" label="Golongan">
                <Select
                  id="m-grade"
                  value={gradeId}
                  onChange={setGradeId}
                  isSearchable
                  options={[
                    { value: '', label: '— Tanpa Golongan —' },
                    ...filterMasterByOrgLinks(
                      grades.filter((g) => g.isActive || g._id === gradeId),
                      { departmentId, positionId: editId ?? undefined, positions },
                    ).map((g) => ({ value: g._id, label: g.name })),
                  ]}
                />
              </FormField>
              <FormField id="m-role" label="Role Default (Hak Akses)">
                <Select
                  id="m-role"
                  value={defaultRoleId}
                  onChange={setDefaultRoleId}
                  isSearchable
                  options={[
                    { value: '', label: '— Tanpa Role Default —' },
                    ...roles.map((r) => ({ value: r.id, label: r.name })),
                  ]}
                />
              </FormField>
            </div>
          ) : null}
          {tab === 'grades' || tab === 'locations' ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="m-link-depts" label="Departemen Terkait (Opsional)">
                <MultiSelect
                  id="m-link-depts"
                  values={linkedDepartmentIds}
                  onChange={(nextDeptIds) => {
                    setLinkedDepartmentIds(nextDeptIds);
                    if (nextDeptIds.length > 0) {
                      const validPos = new Set(
                        positions
                          .filter((p) => p.departmentId && nextDeptIds.includes(p.departmentId))
                          .map((p) => p._id),
                      );
                      setLinkedPositionIds((prev) => prev.filter((id) => validPos.has(id)));
                    }
                  }}
                  placeholder="Semua Departemen (Umum)"
                  options={departments
                    .filter((d) => d.isActive || linkedDepartmentIds.includes(d._id))
                    .map((d) => ({ value: d._id, label: d.name }))}
                />
              </FormField>
              <FormField id="m-link-pos" label="Jabatan Terkait (Opsional)">
                <MultiSelect
                  id="m-link-pos"
                  values={linkedPositionIds}
                  onChange={(nextPosIds) => {
                    setLinkedPositionIds(nextPosIds);
                    if (linkedDepartmentIds.length === 0 && nextPosIds.length > 0) {
                      const autoDepts = Array.from(
                        new Set(
                          nextPosIds
                            .map((pid) => positions.find((p) => p._id === pid)?.departmentId)
                            .filter((did): did is string => Boolean(did)),
                        ),
                      );
                      if (autoDepts.length > 0) {
                        setLinkedDepartmentIds(autoDepts);
                      }
                    }
                  }}
                  placeholder="Semua Jabatan (Umum)"
                  options={positions
                    .filter(
                      (p) =>
                        (p.isActive || linkedPositionIds.includes(p._id)) &&
                        (linkedDepartmentIds.length === 0 ||
                          (p.departmentId && linkedDepartmentIds.includes(p.departmentId))),
                    )
                    .map((p) => ({ value: p._id, label: p.name }))}
                />
              </FormField>
            </div>
          ) : null}
          {tab === 'locations' ? (
            <MapLocationPicker
              latitude={latitude}
              longitude={longitude}
              radiusMeters={radiusMeters}
              showRadius
              onChange={(lat, lng, resolvedName) => {
                setLatitude(lat);
                setLongitude(lng);
                if (resolvedName) {
                  setExtra(resolvedName);
                  if (!name.trim()) {
                    setName(resolvedName.split(',')[0]?.trim() || resolvedName);
                  }
                }
              }}
            />
          ) : null}
          <Switch id="m-active" checked={isActive} onChange={setIsActive} label={t.common.active} />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="ghost" onClick={() => setIsModalOpen(false)} disabled={isSaving}>{t.common.cancel}</Button>
            <Button type="submit" isLoading={isSaving} loadingText={t.common.saving}>{t.common.save}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" />}
        title={t.common.delete}
        description={t.hrMod.masterSubtitle}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />

      <LocationPreviewModal
        isOpen={Boolean(previewLocation)}
        location={previewLocation}
        onClose={() => setPreviewLocation(null)}
      />
    </DashboardLayout>
  );
}
