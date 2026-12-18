import { ChevronDown, ChevronRight, KeyRound, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Checkbox } from '../../components/atoms';
import { AlertBanner, EmptyState, PermissionPicker, SubmenuCapabilityTree } from '../../components/molecules';
import { ConfirmDialog, Modal } from '../../components/organisms';
import { useI18n } from '../../config/i18n/context';
import { ALL_CRUD_ACTIONS, PermissionActionCode } from '../../data';
import { extractApiErrorMessage } from '../../lib/error';
import {
  buildActorPermissionMap,
  isSuperAdmin,
  removePermissionFromDraft,
  togglePermissionActionInDraft,
} from '../../lib/rbac';
import { useAuth } from '../auth/auth.context';
import type { PermissionDto, RolePermissionPayloadItem } from '../roles/roles.schema';
import { updateUserApi } from './users.api';
import type { UserDto } from './users.schema';

interface UserPermissionModalProps {
  isOpen: boolean;
  targetUser: UserDto | null;
  roleName: string;
  rolePermissions?: RolePermissionPayloadItem[];
  permissions: PermissionDto[];
  onClose: () => void;
  onSuccess: (message: string) => void;
}

function sameActions(a: PermissionActionCode[], b: PermissionActionCode[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((val, idx) => val === sb[idx]);
}

export function UserPermissionModal({
  isOpen,
  targetUser,
  roleName,
  rolePermissions = [],
  permissions,
  onClose,
  onSuccess,
}: UserPermissionModalProps) {
  const { t } = useI18n();
  const { user } = useAuth();
  const actorIsSuperAdmin = isSuperAdmin(user);
  const actorPermMap = useMemo(() => buildActorPermissionMap(user), [user]);
  const [draft, setDraft] = useState<Record<number, PermissionActionCode[]>>({});
  const [expandedGroups, setExpandedGroups] = useState<Record<number, boolean>>({});
  const [expandedSubmenus, setExpandedSubmenus] = useState<Record<number, boolean>>({});
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const rolePermMap = useMemo(() => {
    const map = new Map<number, PermissionActionCode[]>();
    for (const item of rolePermissions) {
      if (item.code !== undefined && item.actions.length > 0) {
        map.set(item.code, [...item.actions]);
      }
    }
    return map;
  }, [rolePermissions]);

  useEffect(() => {
    if (!isOpen || !targetUser) return;
    const next: Record<number, PermissionActionCode[]> = {};
    for (const [code, actions] of rolePermMap.entries()) {
      next[code] = [...actions];
    }
    for (const item of targetUser.customPermissions ?? []) {
      if (item.actions.length === 0) {
        delete next[item.code];
      } else {
        next[item.code] = [...item.actions];
      }
    }
    setDraft(next);
    setExpandedGroups({});
    setIsConfirmOpen(false);
    setErrorMsg(null);
  }, [isOpen, targetUser, rolePermMap]);

  const permissionByCode = useMemo(() => {
    const map = new Map<number, PermissionDto>();
    for (const perm of permissions) {
      map.set(perm.code, perm);
    }
    return map;
  }, [permissions]);

  const activeRows = useMemo(
    () =>
      Object.keys(draft)
        .map(Number)
        .sort((a, b) => a - b)
        .map((code) => ({
          code,
          master: permissionByCode.get(code),
          actions: draft[code] ?? [],
        })),
    [draft, permissionByCode],
  );

  const existingCodes = useMemo(() => new Set(Object.keys(draft).map(Number)), [draft]);

  const groupedRows = useMemo(() => {
    const groupsMap = new Map<
      number,
      {
        parentCode: number;
        parentMaster?: PermissionDto;
        hasParentEntry: boolean;
        submenus: typeof activeRows;
      }
    >();

    for (const row of activeRows) {
      const isParent = row.master?.type === 'menu' || row.code % 100 === 0;
      const parentCode = isParent
        ? row.code
        : (row.master?.parentCode ?? Math.floor(row.code / 100) * 100);
      let group = groupsMap.get(parentCode);
      if (!group) {
        group = {
          parentCode,
          parentMaster: permissionByCode.get(parentCode),
          hasParentEntry: false,
          submenus: [],
        };
        groupsMap.set(parentCode, group);
      }
      if (isParent) {
        group.hasParentEntry = true;
        group.parentMaster = row.master ?? group.parentMaster;
      } else {
        group.submenus.push(row);
      }
    }

    return Array.from(groupsMap.values()).sort((a, b) => a.parentCode - b.parentCode);
  }, [activeRows, permissionByCode]);

  const toggleGroup = (parentCode: number) => {
    setExpandedGroups((prev) => ({ ...prev, [parentCode]: !prev[parentCode] }));
  };

  const allExpanded =
    groupedRows.length > 0 && groupedRows.every((g) => Boolean(expandedGroups[g.parentCode]));

  const handleToggleAllGroups = () => {
    const nextState = !allExpanded;
    const next: Record<number, boolean> = {};
    for (const g of groupedRows) {
      next[g.parentCode] = nextState;
    }
    setExpandedGroups(next);
  };

  const handleAddCodes = (codes: number[]) => {
    if (codes.length === 0) return;
    setDraft((prev) => {
      const next = { ...prev };
      for (const code of codes) {
        if (!next[code]) {
          next[code] = [PermissionActionCode.READ];
        }
      }
      return next;
    });
  };

  const handleRemoveRow = (code: number) => {
    setDraft((prev) => removePermissionFromDraft(prev, code, permissionByCode));
  };

  const toggleAction = (code: number, action: PermissionActionCode) => {
    setDraft((prev) => togglePermissionActionInDraft(prev, code, action));
  };

  const customDiffPayload = useMemo<RolePermissionPayloadItem[]>(() => {
    const allCodes = new Set<number>([
      ...Object.keys(draft).map(Number),
      ...Array.from(rolePermMap.keys()),
    ]);
    const diff: RolePermissionPayloadItem[] = [];
    for (const code of Array.from(allCodes).sort((a, b) => a - b)) {
      const draftActions = draft[code] ?? [];
      const roleActions = rolePermMap.get(code) ?? [];
      if (sameActions(draftActions, roleActions)) continue;
      const master = permissionByCode.get(code);
      diff.push({
        ...(master ? { permissionId: master.id, name: master.name } : {}),
        code,
        actions: draftActions,
      });
    }
    return diff;
  }, [draft, rolePermMap, permissionByCode]);

  const handleResetToRole = () => {
    const next: Record<number, PermissionActionCode[]> = {};
    for (const [code, actions] of rolePermMap.entries()) {
      next[code] = [...actions];
    }
    setDraft(next);
  };

  const handleSave = async () => {
    if (!targetUser) return;
    setIsSaving(true);
    setErrorMsg(null);
    try {
      await updateUserApi(targetUser.idUser, { customPermissions: customDiffPayload });
      setIsConfirmOpen(false);
      onSuccess(t.users.customPermsSuccess);
      onClose();
    } catch (error) {
      setIsConfirmOpen(false);
      setErrorMsg(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={`${t.users.customPermsTitle}${targetUser ? ` — @${targetUser.username}` : ''}`}
      size="lg"
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface/60 px-4 py-3">
          <p className="text-xs text-neutral/75">
            Menampilkan gabungan akses bawaan Role dan penyesuaian user. Perubahan hanya disimpan sebagai selisih (prioritas user).
          </p>
          <div className="flex items-center gap-2">
            <Badge variant="primary">
              {t.users.customPermsRoleInfo.replace('{role}', roleName)}
            </Badge>
            {customDiffPayload.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isSaving}
                onClick={handleResetToRole}
                className="h-7 px-2 text-xs"
              >
                <RotateCcw className="mr-1 h-3.5 w-3.5" aria-hidden="true" />
                Reset ke Role
              </Button>
            ) : null}
          </div>
        </div>

        {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

        <PermissionPicker
          permissions={permissions}
          existingCodes={existingCodes}
          actorIsSuperAdmin={actorIsSuperAdmin}
          actorPermMap={actorPermMap}
          disabled={isSaving}
          onAddCodes={handleAddCodes}
        />

        {activeRows.length === 0 ? (
          <EmptyState
            icon={<KeyRound className="h-5 w-5" />}
            title={t.users.customPermsEmpty}
            description={t.users.customPermsSubtitle}
          />
        ) : (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs text-neutral/65">
              <span>{groupedRows.length} kelompok menu induk</span>
              <button
                type="button"
                onClick={handleToggleAllGroups}
                className="font-semibold text-primary hover:underline"
              >
                {allExpanded ? 'Tutup Semua' : 'Tampilkan Semua'}
              </button>
            </div>

            <div className="max-h-[50vh] space-y-3 overflow-y-auto pr-1">
              {groupedRows.map((group) => {
                const isExpanded = Boolean(expandedGroups[group.parentCode]);
                const parentRoleActions = rolePermMap.get(group.parentCode);
                const parentDraftActions = draft[group.parentCode];
                const isParentSameAsRole =
                  group.hasParentEntry &&
                  parentRoleActions &&
                  parentDraftActions &&
                  sameActions(parentDraftActions, parentRoleActions);

                return (
                  <div
                    key={group.parentCode}
                    className="overflow-hidden rounded-xl border border-border bg-white shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-surface/50 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleGroup(group.parentCode)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left focus-visible:outline-none"
                      >
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="h-4 w-4 shrink-0 text-neutral/60" aria-hidden="true" />
                        )}
                        <span className="shrink-0 font-mono text-xs font-bold text-primary tabular-nums">
                          {group.parentCode}
                        </span>
                        <span className="min-w-0 truncate text-sm font-bold text-neutral">
                          {group.parentMaster?.name ?? `MENU_${group.parentCode}`}
                        </span>
                      </button>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <Badge variant="neutral" className="whitespace-nowrap">
                          {group.submenus.length} submenu
                        </Badge>
                        {group.hasParentEntry ? (
                          <Badge
                            variant={isParentSameAsRole ? 'neutral' : 'secondary'}
                            className="whitespace-nowrap"
                          >
                            {isParentSameAsRole ? 'Dari Role' : 'Custom'}
                          </Badge>
                        ) : null}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleGroup(group.parentCode)}
                          className="h-7 px-2 text-xs"
                        >
                          {isExpanded ? 'Hide' : 'Show'}
                        </Button>
                        {group.hasParentEntry ? (
                          <button
                            type="button"
                            onClick={() => handleRemoveRow(group.parentCode)}
                            disabled={isSaving}
                            title={t.users.customPermsRemoveRow}
                            aria-label={`${t.users.customPermsRemoveRow} ${group.parentMaster?.name ?? group.parentCode}`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-neutral/55 transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/35"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        ) : null}
                      </div>
                    </div>

                    {isExpanded ? (
                      group.submenus.length === 0 ? (
                        <div className="border-t border-border px-4 py-3 text-xs text-neutral/60">
                          Menu induk (flag tampil) — belum ada submenu terpilih di grup ini.
                        </div>
                      ) : (
                        <div className="border-t border-border/60 bg-white py-2 pl-4 pr-3 sm:pl-6 sm:pr-4">
                          <div className="space-y-1.5 border-l-2 border-primary/20 pl-3.5">
                            {group.submenus.map(({ code, master, actions }) => {
                              const isSubExpanded = expandedSubmenus[code] ?? false;
                              const roleActions = rolePermMap.get(code);
                              const isSameAsRole =
                                roleActions && sameActions(actions, roleActions);
                              const crudCount = ALL_CRUD_ACTIONS.filter((a) =>
                                actions.includes(a),
                              ).length;
                              const extraCount = actions.filter(
                                (a) => !ALL_CRUD_ACTIONS.includes(a),
                              ).length;

                              return (
                                <div
                                  key={code}
                                  className="rounded-xl border border-border/60 bg-surface/20 transition-colors hover:bg-surface/40"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                                    <button
                                      type="button"
                                      aria-expanded={isSubExpanded}
                                      onClick={() =>
                                        setExpandedSubmenus((prev) => ({
                                          ...prev,
                                          [code]: !isSubExpanded,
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
                                      <span className="shrink-0 font-mono text-xs font-semibold text-primary tabular-nums">
                                        {code}
                                      </span>
                                      <span className="min-w-0 truncate text-xs font-semibold text-neutral sm:text-sm">
                                        {master?.name ?? `CODE_${code}`}
                                      </span>
                                      <Badge
                                        variant={crudCount > 0 ? 'tertiary' : 'neutral'}
                                        className="ml-auto shrink-0 text-[10px] tabular-nums"
                                      >
                                        {crudCount}/{ALL_CRUD_ACTIONS.length} CRUD
                                        {extraCount > 0 ? ` · +${extraCount} khusus` : ''}
                                      </Badge>
                                    </button>

                                    <div className="flex shrink-0 items-center gap-1.5">
                                      <Badge
                                        variant={isSameAsRole ? 'neutral' : 'secondary'}
                                        className="whitespace-nowrap text-[10px]"
                                      >
                                        {isSameAsRole ? 'Dari Role' : 'Custom'}
                                      </Badge>
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveRow(code)}
                                        disabled={isSaving}
                                        title={t.users.customPermsRemoveRow}
                                        aria-label={`${t.users.customPermsRemoveRow} ${master?.name ?? code}`}
                                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-neutral/55 transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/35"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                    </div>
                                  </div>

                                  {isSubExpanded ? (
                                    <div className="border-t border-border/50 px-3 pb-2.5 pt-2">
                                      <div className="space-y-2.5 border-l-2 border-border pl-3.5">
                                        <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:flex sm:flex-wrap sm:items-center sm:gap-5">
                                          {ALL_CRUD_ACTIONS.map((action) => {
                                            const actionAllowed =
                                              actorIsSuperAdmin ||
                                              Boolean(actorPermMap.get(code)?.has(action));
                                            return (
                                              <Checkbox
                                                key={action}
                                                id={`user-perm-${code}-${action}`}
                                                label={action}
                                                checked={actions.includes(action)}
                                                disabled={isSaving || !actionAllowed}
                                                onChange={() => toggleAction(code, action)}
                                              />
                                            );
                                          })}
                                        </div>
                                        <SubmenuCapabilityTree
                                          code={code}
                                          selectedActions={actions}
                                          isReadOnly={isSaving}
                                          actorIsSuperAdmin={actorIsSuperAdmin}
                                          allowedActions={actorPermMap.get(code)}
                                          idPrefix="user-perm"
                                          onToggleAction={(action) => toggleAction(code, action)}
                                        />
                                      </div>
                                    </div>
                                  ) : null}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="ghost" onClick={onClose} disabled={isSaving}>
            {t.common.cancel}
          </Button>
          <Button onClick={() => setIsConfirmOpen(true)} isLoading={isSaving} loadingText={t.common.saving}>
            {t.common.save}
          </Button>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isConfirmOpen}
        title="Konfirmasi Simpan Hak Akses User"
        description={`Simpan penyesuaian hak akses untuk @${targetUser?.username ?? ''}? (${customDiffPayload.length} penyesuaian dari bawaan Role)`}
        confirmLabel="Ya, Simpan"
        cancelLabel={t.common.cancel}
        isLoading={isSaving}
        onConfirm={() => void handleSave()}
        onCancel={() => setIsConfirmOpen(false)}
      />
    </Modal>
  );
}
