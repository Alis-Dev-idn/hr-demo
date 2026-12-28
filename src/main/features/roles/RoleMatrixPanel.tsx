import { ChevronDown, Lock, Plus, Save, ShieldCheck, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Card, Checkbox, Input, Select, Switch } from '../../components/atoms';
import { AlertBanner, EmptyState, InfoTooltip, PermissionPicker, SubmenuCapabilityTree } from '../../components/molecules';
import { useI18n } from '../../config/i18n/context';
import { ALL_CRUD_ACTIONS, PermissionActionCode } from '../../data';
import { extractApiErrorMessage } from '../../lib/error';
import {
  buildActorPermissionMap,
  isActualSuperAdmin,
  isStandaloneMode,
  isSuperAdmin,
  removePermissionFromDraft,
  togglePermissionActionInDraft,
} from '../../lib/rbac';
import { useUnsavedChanges } from '../../lib/unsaved-changes';
import { useAuth } from '../auth/auth.context';
import { updateRoleApi } from './roles.api';
import type { PermissionDto, RoleDto, RolePermissionPayloadItem } from './roles.schema';

interface RoleMatrixPanelProps {
  role: RoleDto;
  permissions: PermissionDto[];
  canUpdate: boolean;
  canDelete: boolean;
  onUpdated: (updated: RoleDto, message: string) => void;
  onRequestDelete: (role: RoleDto) => void;
}

interface PermissionGroup {
  parentCode: number;
  parentName: string;
  items: PermissionDto[];
}

function buildInitialDraft(role: RoleDto): Record<number, PermissionActionCode[]> {
  const map: Record<number, PermissionActionCode[]> = {};
  for (const item of role.permission) {
    map[item.code] = [...item.actions];
  }
  return map;
}

export function RoleMatrixPanel({
  role,
  permissions,
  canUpdate,
  canDelete,
  onUpdated,
  onRequestDelete,
}: RoleMatrixPanelProps) {
  const { t } = useI18n();
  const { user } = useAuth();
  const actorIsSuperAdmin = isSuperAdmin(user);
  const actorPermMap = useMemo(() => buildActorPermissionMap(user), [user]);
  const normalizedName = role.name.trim().toLowerCase();
  const isSuperAdminRole = normalizedName === 'superadmin';
  const isProtectedRole = isSuperAdminRole || normalizedName === 'admin';
  const isReadOnlyMatrix = isSuperAdminRole || !canUpdate;
  const canToggleAdmin =
    isActualSuperAdmin(user) && !isStandaloneMode(user) && !role.ownerId && !isProtectedRole;

  const [roleName, setRoleName] = useState(role.name);
  const [isAdmin, setIsAdmin] = useState(Boolean(role.isAdmin));
  const [draft, setDraft] = useState<Record<number, PermissionActionCode[]>>(() =>
    buildInitialDraft(role),
  );
  const [expandedGroups, setExpandedGroups] = useState<Record<number, boolean>>({});
  const [expandedSubmenus, setExpandedSubmenus] = useState<Record<number, boolean>>({});
  const [inlineSubSelection, setInlineSubSelection] = useState<Record<number, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setRoleName(role.name);
    setIsAdmin(Boolean(role.isAdmin));
    setDraft(buildInitialDraft(role));
    setExpandedGroups({});
    setInlineSubSelection({});
    setErrorMsg(null);
  }, [role]);

  const permissionByCode = useMemo(() => {
    const map = new Map<number, PermissionDto>();
    for (const perm of permissions) {
      map.set(perm.code, perm);
    }
    return map;
  }, [permissions]);

  const activeItems = useMemo(() => {
    if (isSuperAdminRole) {
      return [...permissions].sort((a, b) => a.code - b.code);
    }
    return Object.keys(draft)
      .map(Number)
      .sort((a, b) => a - b)
      .map((code) => {
        const master = permissionByCode.get(code);
        if (master) return master;
        const fromRole = role.permission.find((p) => p.code === code);
        return {
          id: fromRole?.permissionId ?? String(code),
          code,
          name: fromRole?.name ?? `CODE_${code}`,
          type: (code % 100 === 0 ? 'menu' : 'submenu') as 'menu' | 'submenu',
          parentCode: code % 100 === 0 ? null : Math.floor(code / 100) * 100,
          actions: ALL_CRUD_ACTIONS,
        } satisfies PermissionDto;
      });
  }, [draft, isSuperAdminRole, permissionByCode, permissions, role.permission]);

  const groups = useMemo<PermissionGroup[]>(() => {
    const groupMap = new Map<number, PermissionGroup>();

    for (const item of activeItems) {
      const parentCode =
        item.type === 'menu'
          ? item.code
          : (item.parentCode ?? Math.floor(item.code / 100) * 100);
      const parentMaster = permissionByCode.get(parentCode);
      const existing = groupMap.get(parentCode);

      if (existing) {
        existing.items.push(item);
      } else {
        groupMap.set(parentCode, {
          parentCode,
          parentName: parentMaster?.name ?? (item.type === 'menu' ? item.name : `MENU_${parentCode}`),
          items: [item],
        });
      }
    }

    return Array.from(groupMap.values()).sort((a, b) => a.parentCode - b.parentCode);
  }, [activeItems, permissionByCode]);

  const existingCodes = useMemo(() => new Set(Object.keys(draft).map(Number)), [draft]);

  const isDirty = useMemo(() => {
    if (roleName.trim() !== role.name.trim()) return true;
    if (canToggleAdmin && !isProtectedRole && isAdmin !== Boolean(role.isAdmin)) return true;
    const original = buildInitialDraft(role);
    const allCodes = new Set([
      ...Object.keys(original).map(Number),
      ...Object.keys(draft).map(Number),
    ]);
    for (const code of allCodes) {
      const inOrig = code in original;
      const inDraft = code in draft;
      if (inOrig !== inDraft) return true;
      const a = [...(original[code] ?? [])].sort((x, y) => String(x).localeCompare(String(y))).join(',');
      const b = [...(draft[code] ?? [])].sort((x, y) => String(x).localeCompare(String(y))).join(',');
      if (a !== b) return true;
    }
    return false;
  }, [canToggleAdmin, draft, isAdmin, isProtectedRole, role, roleName]);

  const activeModuleCount = useMemo(
    () => Object.values(draft).filter((acts) => acts.length > 0).length,
    [draft],
  );

  useUnsavedChanges(isDirty && !isReadOnlyMatrix);

  const handleAddPermissions = (codes: number[], parentCode: number) => {
    if (isReadOnlyMatrix || codes.length === 0) return;
    setDraft((prev) => {
      const next = { ...prev };
      for (const code of codes) {
        if (!next[code]) {
          next[code] = [PermissionActionCode.READ];
        }
      }
      return next;
    });
    setExpandedGroups((prev) => ({
      ...prev,
      [parentCode]: true,
    }));
  };

  const handleRemovePermission = (code: number) => {
    if (isReadOnlyMatrix) return;
    setDraft((prev) => removePermissionFromDraft(prev, code, permissionByCode));
  };

  const toggleAction = (code: number, action: PermissionActionCode) => {
    if (isReadOnlyMatrix) return;
    setDraft((prev) => togglePermissionActionInDraft(prev, code, action));
  };

  const toggleGroupAll = (group: PermissionGroup) => {
    if (isReadOnlyMatrix) return;
    const subItems = group.items.filter((item) => item.type !== 'menu');
    const targets = subItems.length > 0 ? subItems : group.items;
    const allChecked = targets.every((item) => {
      const selected = draft[item.code] ?? [];
      return ALL_CRUD_ACTIONS.every((act) => selected.includes(act));
    });

    setDraft((prev) => {
      const next = { ...prev };
      for (const item of group.items) {
        if (item.type === 'menu') {
          next[item.code] = [PermissionActionCode.READ];
          continue;
        }
        if (allChecked) {
          next[item.code] = [];
        } else {
          const allowed = actorIsSuperAdmin
            ? ALL_CRUD_ACTIONS
            : ALL_CRUD_ACTIONS.filter((act) => actorPermMap.get(item.code)?.has(act));
          next[item.code] = [...allowed];
        }
      }
      return next;
    });
  };

  const handleSave = async () => {
    if (isReadOnlyMatrix) return;
    const trimmedName = roleName.trim();
    if (trimmedName.length < 2) {
      setErrorMsg(t.validation.nameMin);
      return;
    }

    setErrorMsg(null);
    setIsSaving(true);
    try {
      const permissionPayload: RolePermissionPayloadItem[] = [];
      for (const [codeStr, selected] of Object.entries(draft)) {
        const code = Number(codeStr);
        if (selected.length === 0) continue;
        const perm = permissionByCode.get(code);
        permissionPayload.push({
          ...(perm ? { permissionId: perm.id, name: perm.name } : {}),
          code,
          actions: selected,
        });
      }

      const updated = await updateRoleApi(role.id, {
        ...(isProtectedRole ? {} : { name: trimmedName }),
        ...(canToggleAdmin && !isProtectedRole ? { isAdmin } : {}),
        permission: permissionPayload,
      });
      onUpdated(updated, t.roles.updateSuccess);
    } catch (error) {
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card padding="lg" className="animate-card-enter space-y-5">
      <div className="space-y-3 border-b border-border pb-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-neutral/60">
                {t.roles.roleNameLabel}
              </span>
              {isProtectedRole ? (
                <Badge variant="secondary">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.roles.systemBadge}
                </Badge>
              ) : null}
              <Badge variant="tertiary" className="tabular-nums">
                {t.roles.activePermCount.replace('{count}', String(activeModuleCount))}
              </Badge>
              {isDirty && !isReadOnlyMatrix ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/12 px-2.5 py-0.5 text-xs font-medium text-secondary">
                  <span className="h-2 w-2 rounded-full bg-secondary" aria-hidden="true" />
                  {t.roles.unsavedChanges}
                </span>
              ) : null}
            </div>

            <Input
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              disabled={isProtectedRole || !canUpdate || isSaving}
              className="max-w-md font-display font-semibold"
              aria-label={t.roles.roleNameLabel}
            />
            {isProtectedRole && !isSuperAdminRole ? (
              <p className="text-xs text-neutral/60">{t.roles.adminNameLocked}</p>
            ) : null}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pt-5">
            {canDelete && !isProtectedRole ? (
              <Button
                variant="danger-ghost"
                onClick={() => onRequestDelete(role)}
                disabled={isSaving}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>{t.roles.deleteRole}</span>
              </Button>
            ) : null}
            {!isReadOnlyMatrix ? (
              <Button
                onClick={handleSave}
                disabled={!isDirty}
                isLoading={isSaving}
                loadingText={t.common.saving}
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{t.roles.saveChanges}</span>
              </Button>
            ) : null}
          </div>
        </div>

        {canToggleAdmin ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface/50 px-3.5 py-2.5">
            <div className="min-w-0">
              <label
                htmlFor={`role-admin-${role.id}`}
                className="block text-xs font-semibold text-neutral"
              >
                Role Admin (Tenant)
              </label>
              <p className="text-[11px] text-neutral/60">
                User dengan role ini bertindak sebagai Admin tenant (kuota &amp; modul sesuai paket).
              </p>
            </div>
            <Switch
              id={`role-admin-${role.id}`}
              checked={isAdmin}
              disabled={!canUpdate || isSaving}
              onChange={() => setIsAdmin((prev) => !prev)}
            />
          </div>
        ) : null}
      </div>

      {isSuperAdminRole ? (
        <AlertBanner
          variant="info"
          message={t.roles.superAdminLocked}
          className="border-primary/20 bg-primary/5 text-primary"
        />
      ) : null}

      {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

      {!isReadOnlyMatrix ? (
        <div className="flex items-start gap-2 rounded-2xl border border-border bg-surface/50 p-4">
          <div className="min-w-0 flex-1">
            <PermissionPicker
              permissions={permissions}
              existingCodes={existingCodes}
              actorIsSuperAdmin={actorIsSuperAdmin}
              actorPermMap={actorPermMap}
              disabled={isSaving}
              hideExistingParents
              onAddCodes={handleAddPermissions}
            />
          </div>
          <InfoTooltip content={t.roles.roleFreeActionsHint} className="mt-2.5" />
        </div>
      ) : null}

      {groups.length === 0 ? (
        <EmptyState
          icon={<Lock className="h-5 w-5" />}
          title={t.roles.roleEmptyPerms}
          description={t.roles.roleFreeActionsHint}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border divide-y divide-border bg-white">
          {groups.map((group) => {
            const isExpanded = expandedGroups[group.parentCode] ?? false;
            const subItems = group.items.filter((item) => item.type !== 'menu');
            const checkTargets = subItems.length > 0 ? subItems : group.items;
            const allChecked = checkTargets.every((item) =>
              ALL_CRUD_ACTIONS.every((act) => (draft[item.code] ?? []).includes(act)),
            );
            const someChecked =
              !allChecked &&
              checkTargets.some((item) => (draft[item.code] ?? []).length > 0);
            const missingSubmenus = permissions
              .filter(
                (p) =>
                  p.type === 'submenu' &&
                  p.parentCode === group.parentCode &&
                  !existingCodes.has(p.code) &&
                  (actorIsSuperAdmin || actorPermMap.has(p.code)),
              )
              .sort((a, b) => a.code - b.code);
            const selectedInlineSub =
              inlineSubSelection[group.parentCode] ??
              (missingSubmenus.length > 1
                ? '__ALL__'
                : missingSubmenus[0]
                  ? String(missingSubmenus[0].code)
                  : '');

            return (
              <div key={group.parentCode}>
                <div className="flex items-center justify-between gap-3 bg-surface/55 px-4 py-2.5 transition-colors hover:bg-surface/80">
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() =>
                      setExpandedGroups((prev) => ({
                        ...prev,
                        [group.parentCode]: !isExpanded,
                      }))
                    }
                    className="flex min-w-0 flex-1 items-center gap-2 rounded-lg py-0.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                  >
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-neutral/60 transition-transform duration-200 motion-reduce:transition-none ${
                        isExpanded ? 'rotate-0' : '-rotate-90'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-xs font-semibold text-primary tabular-nums">
                      {group.parentCode}
                    </span>
                    <span className="truncate font-display text-sm font-bold text-neutral">
                      {group.parentName}
                    </span>
                    <span className="hidden rounded-full bg-surface px-2 py-0.5 text-[11px] font-medium text-neutral/60 sm:inline-block">
                      {subItems.length} submenu
                    </span>
                  </button>

                  {!isReadOnlyMatrix ? (
                    <div className="flex shrink-0 items-center gap-2">
                      {subItems.length > 0 ? (
                        <Checkbox
                          id={`group-all-${group.parentCode}`}
                          label={t.roles.selectAllModule}
                          checked={allChecked}
                          indeterminate={someChecked}
                          onChange={() => toggleGroupAll(group)}
                        />
                      ) : null}
                      <button
                        type="button"
                        onClick={() => handleRemovePermission(group.parentCode)}
                        disabled={isSaving}
                        aria-label={`Hapus modul ${group.parentName} beserta submenunya`}
                        title="Hapus modul induk & seluruh submenunya"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral/55 transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/35"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : null}
                </div>

                {isExpanded ? (
                  <div className="border-t border-border/60 bg-white py-2 pl-5 pr-3 sm:pl-7 sm:pr-4">
                    <div className="space-y-1.5 border-l-2 border-primary/20 pl-3.5">
                      {!isReadOnlyMatrix && missingSubmenus.length > 0 ? (
                        <div className="mb-2 flex flex-col gap-2 rounded-xl border border-border/70 bg-primary/[0.03] p-2.5 sm:flex-row sm:items-center">
                          <div className="flex-1">
                            <Select
                              value={selectedInlineSub}
                              onChange={(val) =>
                                setInlineSubSelection((prev) => ({
                                  ...prev,
                                  [group.parentCode]: val,
                                }))
                              }
                              isSearchable
                              ariaLabel={`Tambah submenu ke ${group.parentName}`}
                              placeholder="Pilih submenu yang ingin ditambahkan..."
                              options={[
                                ...(missingSubmenus.length > 1
                                  ? [
                                      {
                                        value: '__ALL__',
                                        label: `Semua submenu tersisa (${missingSubmenus.length})`,
                                      },
                                    ]
                                  : []),
                                ...missingSubmenus.map((sub) => ({
                                  value: String(sub.code),
                                  label: `${sub.code} — ${sub.name}`,
                                })),
                              ]}
                            />
                          </div>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            disabled={isSaving || !selectedInlineSub}
                            onClick={() => {
                              const codesToAdd =
                                selectedInlineSub === '__ALL__'
                                  ? missingSubmenus.map((s) => s.code)
                                  : [Number(selectedInlineSub)].filter(Number.isFinite);
                              if (codesToAdd.length > 0) {
                                handleAddPermissions(codesToAdd, group.parentCode);
                                setInlineSubSelection((prev) => ({
                                  ...prev,
                                  [group.parentCode]: '',
                                }));
                              }
                            }}
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Tambah Submenu</span>
                          </Button>
                        </div>
                      ) : null}

                      {group.items.map((item) => {
                        const selectedActions = isSuperAdminRole
                          ? ALL_CRUD_ACTIONS
                          : (draft[item.code] ?? []);
                        const isParent = item.type === 'menu';
                        if (isParent) return null;

                        const isSubExpanded = expandedSubmenus[item.code] ?? false;
                        const crudCount = ALL_CRUD_ACTIONS.filter((a) =>
                          selectedActions.includes(a),
                        ).length;
                        const extraCount = selectedActions.filter(
                          (a) => !ALL_CRUD_ACTIONS.includes(a),
                        ).length;

                        return (
                          <div
                            key={item.code}
                            className="rounded-xl border border-border/60 bg-surface/20 transition-colors hover:bg-surface/40"
                          >
                            <div className="flex items-center justify-between gap-2 px-3 py-2">
                              <button
                                type="button"
                                aria-expanded={isSubExpanded}
                                onClick={() =>
                                  setExpandedSubmenus((prev) => ({
                                    ...prev,
                                    [item.code]: !isSubExpanded,
                                  }))
                                }
                                className="flex min-w-0 flex-1 items-center gap-2 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                              >
                                <ChevronDown
                                  className={`h-3.5 w-3.5 shrink-0 text-neutral/55 transition-transform duration-200 motion-reduce:transition-none ${
                                    isSubExpanded ? 'rotate-0' : '-rotate-90'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span className="shrink-0 font-mono text-xs font-semibold text-neutral/60 tabular-nums">
                                  {item.code}
                                </span>
                                <span className="truncate text-xs font-semibold text-neutral/90 sm:text-sm">
                                  {item.name}
                                </span>
                                <Badge
                                  variant={crudCount > 0 ? 'tertiary' : 'neutral'}
                                  className="ml-auto shrink-0 text-[10px] tabular-nums"
                                >
                                  {crudCount}/{ALL_CRUD_ACTIONS.length} CRUD
                                  {extraCount > 0 ? ` · +${extraCount} khusus` : ''}
                                </Badge>
                              </button>

                              {!isReadOnlyMatrix ? (
                                <button
                                  type="button"
                                  onClick={() => handleRemovePermission(item.code)}
                                  disabled={isSaving}
                                  aria-label={`${t.roles.roleRemovePerm} ${item.name}`}
                                  title={t.roles.roleRemovePerm}
                                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-neutral/50 transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/35"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              ) : null}
                            </div>

                            {isSubExpanded ? (
                              <div className="border-t border-border/50 px-3 pb-2.5 pt-2">
                                <div className="space-y-2.5 border-l-2 border-border pl-3.5">
                                  <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:max-w-lg sm:grid-cols-4 sm:gap-x-5">
                                    {ALL_CRUD_ACTIONS.map((action) => {
                                      const actionAllowed =
                                        actorIsSuperAdmin ||
                                        Boolean(actorPermMap.get(item.code)?.has(action));
                                      return (
                                        <Checkbox
                                          key={action}
                                          id={`perm-${role.id}-${item.code}-${action}`}
                                          label={action}
                                          checked={selectedActions.includes(action)}
                                          disabled={isReadOnlyMatrix || isSaving || !actionAllowed}
                                          onChange={() => toggleAction(item.code, action)}
                                        />
                                      );
                                    })}
                                  </div>
                                  <SubmenuCapabilityTree
                                    code={item.code}
                                    selectedActions={selectedActions}
                                    isReadOnly={isReadOnlyMatrix || isSaving}
                                    actorIsSuperAdmin={actorIsSuperAdmin}
                                    allowedActions={actorPermMap.get(item.code)}
                                    idPrefix={`perm-${role.id}`}
                                    onToggleAction={(action) => toggleAction(item.code, action)}
                                  />
                                </div>
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
