import { ChevronRight, KeyRound, Pencil, Plus, Trash2 } from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';
import { Badge, Button, Card } from '../../components/atoms';
import { AlertBanner, EmptyState, SearchInput } from '../../components/molecules';
import { ConfirmDialog } from '../../components/organisms';
import { useI18n } from '../../config/i18n/context';
import { extractApiErrorMessage } from '../../lib/error';
import { useFeedback } from '../../lib/toast';
import { PermissionFormModal } from './PermissionFormModal';
import { deletePermissionApi } from './roles.api';
import type { PermissionDto } from './roles.schema';

interface PermissionMasterTabProps {
  permissions: PermissionDto[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  onRefresh: () => Promise<void>;
}

export function PermissionMasterTab({
  permissions,
  canCreate,
  canUpdate,
  canDelete,
  onRefresh,
}: PermissionMasterTabProps) {
  const { t } = useI18n();
  const hasAnyAction = canCreate || canUpdate || canDelete;
  const [search, setSearch] = useState('');
  const [expandedMenus, setExpandedMenus] = useState<Record<number, boolean>>({});
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPerm, setEditingPerm] = useState<PermissionDto | null>(null);
  const [initialType, setInitialType] = useState<'menu' | 'submenu'>('menu');
  const [initialParentCode, setInitialParentCode] = useState<number | null>(null);
  const [deletingPerm, setDeletingPerm] = useState<PermissionDto | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [feedback, setFeedback] = useFeedback();

  const menus = useMemo(
    () => permissions.filter((item) => item.type === 'menu').sort((a, b) => a.code - b.code),
    [permissions],
  );

  const submenusByParent = useMemo(() => {
    const map = new Map<number, PermissionDto[]>();
    for (const item of permissions) {
      if (item.type !== 'submenu' || !item.parentCode) continue;
      const list = map.get(item.parentCode) ?? [];
      list.push(item);
      map.set(item.parentCode, list);
    }
    for (const [, list] of map) {
      list.sort((a, b) => a.code - b.code);
    }
    return map;
  }, [permissions]);

  const filteredMenus = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return menus;
    return menus.filter((menu) => {
      if (menu.name.toLowerCase().includes(q) || String(menu.code).includes(q)) return true;
      const children = submenusByParent.get(menu.code) ?? [];
      return children.some(
        (sub) => sub.name.toLowerCase().includes(q) || String(sub.code).includes(q),
      );
    });
  }, [menus, submenusByParent, search]);

  const toggleExpand = (menuCode: number) => {
    setExpandedMenus((prev) => ({ ...prev, [menuCode]: !prev[menuCode] }));
  };

  const openAddMenu = () => {
    setEditingPerm(null);
    setInitialType('menu');
    setInitialParentCode(null);
    setIsFormOpen(true);
  };

  const openAddSubmenu = (parentCode: number) => {
    setEditingPerm(null);
    setInitialType('submenu');
    setInitialParentCode(parentCode);
    setIsFormOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingPerm) return;
    setIsDeleting(true);
    try {
      await deletePermissionApi(deletingPerm.id);
      setDeletingPerm(null);
      setFeedback({ variant: 'success', message: t.roles.permDeleteSuccess });
      await onRefresh();
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="animate-card-enter space-y-4">
      {feedback ? <AlertBanner variant={feedback.variant} message={feedback.message} /> : null}

      <Card padding="md" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-neutral">
              {t.roles.masterMenuListTitle}
            </h2>
            <p className="text-xs text-neutral/65">{t.roles.masterMenuListSubtitle}</p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder={t.roles.permSearchPlaceholder}
              clearLabel={t.common.clear}
              className="w-full sm:w-64"
            />
            {canCreate ? (
              <Button onClick={openAddMenu}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t.roles.addMenu}</span>
              </Button>
            ) : null}
          </div>
        </div>

        {filteredMenus.length === 0 ? (
          <EmptyState
            icon={<KeyRound className="h-5 w-5" />}
            title={t.roles.noPermissionsMaster}
            description={t.roles.masterMenuListSubtitle}
          />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-surface/75 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                <tr>
                  <th className="w-12 px-3 py-3" aria-label={t.roles.expandSubmenus} />
                  <th className="px-4 py-3">{t.roles.permCode}</th>
                  <th className="px-4 py-3">{t.roles.permName}</th>
                  <th className="px-4 py-3">{t.roles.permDescription}</th>
                  <th className="px-4 py-3">{t.roles.permTypeSubmenu}</th>
                  {hasAnyAction ? (
                    <th className="px-4 py-3 text-right">{t.common.actions}</th>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-white">
                {filteredMenus.map((menu) => {
                  const children = submenusByParent.get(menu.code) ?? [];
                  const isExpanded = Boolean(expandedMenus[menu.code]);

                  return (
                    <Fragment key={menu.id}>
                      <tr className="transition-colors hover:bg-surface/45">
                        <td className="px-3 py-3">
                          <button
                            type="button"
                            onClick={() => toggleExpand(menu.code)}
                            aria-expanded={isExpanded}
                            aria-label={`${t.roles.expandSubmenus} ${menu.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral/65 transition-colors hover:bg-surface hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                          >
                            <ChevronRight
                              className={`h-4 w-4 transition-transform duration-200 motion-reduce:transition-none ${
                                isExpanded ? 'rotate-90 text-primary' : 'rotate-0'
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        </td>
                        <td
                          onClick={() => toggleExpand(menu.code)}
                          className="cursor-pointer px-4 py-3 font-mono text-xs font-semibold text-primary tabular-nums"
                        >
                          {menu.code}
                        </td>
                        <td
                          onClick={() => toggleExpand(menu.code)}
                          className="cursor-pointer px-4 py-3 font-semibold text-neutral"
                        >
                          {menu.name}
                        </td>
                        <td className="px-4 py-3 text-xs text-neutral/75">
                          {menu.description || '—'}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="tertiary" className="tabular-nums">
                            {t.roles.submenuCountLabel.replace('{count}', String(children.length))}
                          </Badge>
                        </td>
                        {hasAnyAction ? (
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-1">
                              {canCreate ? (
                                <Button
                                  variant="ghost"
                                  onClick={() => openAddSubmenu(menu.code)}
                                  className="h-8 px-2.5 text-xs"
                                >
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span className="hidden sm:inline">{t.roles.addSubmenu}</span>
                                </Button>
                              ) : null}
                              {canUpdate ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingPerm(menu);
                                    setIsFormOpen(true);
                                  }}
                                  aria-label={`${t.common.edit} ${menu.name}`}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-neutral/70 transition-colors hover:bg-surface hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                                >
                                  <Pencil className="h-4 w-4" aria-hidden="true" />
                                </button>
                              ) : null}
                              {canDelete ? (
                                <button
                                  type="button"
                                  onClick={() => setDeletingPerm(menu)}
                                  aria-label={`${t.common.delete} ${menu.name}`}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-neutral/70 transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/35"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                </button>
                              ) : null}
                            </div>
                          </td>
                        ) : null}
                      </tr>

                      {isExpanded ? (
                        <tr className="bg-surface/55">
                          <td colSpan={hasAnyAction ? 6 : 5} className="px-4 py-3 sm:pl-14">
                            {children.length === 0 ? (
                              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-border bg-white/80 px-4 py-3 text-xs text-neutral/65">
                                <span>{t.roles.noSubmenusInMenu}</span>
                                {canCreate ? (
                                  <Button
                                    variant="ghost"
                                    onClick={() => openAddSubmenu(menu.code)}
                                    className="h-8 px-2.5 text-xs"
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{t.roles.addSubmenu}</span>
                                  </Button>
                                ) : null}
                              </div>
                            ) : (
                              <div className="overflow-hidden rounded-xl border border-border bg-white">
                                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                                  <thead className="bg-surface/70 text-[11px] font-semibold uppercase tracking-wide text-neutral/65">
                                    <tr>
                                      <th className="px-4 py-2">{t.roles.permCode}</th>
                                      <th className="px-4 py-2">{t.roles.permTypeSubmenu}</th>
                                      <th className="px-4 py-2">{t.roles.permDescription}</th>
                                      {hasAnyAction ? (
                                        <th className="px-4 py-2 text-right">{t.common.actions}</th>
                                      ) : null}
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-border/70">
                                    {children.map((sub) => (
                                      <tr
                                        key={sub.id}
                                        className="transition-colors hover:bg-surface/35"
                                      >
                                        <td className="px-4 py-2.5 font-mono text-xs font-semibold text-primary tabular-nums">
                                          {sub.code}
                                        </td>
                                        <td className="px-4 py-2.5 font-medium text-neutral">
                                          {sub.name}
                                        </td>
                                        <td className="px-4 py-2.5 text-xs text-neutral/75">
                                          {sub.description || '—'}
                                        </td>
                                        {hasAnyAction ? (
                                          <td className="px-4 py-2.5 text-right">
                                            <div className="inline-flex items-center gap-1">
                                              {canUpdate ? (
                                                <button
                                                  type="button"
                                                  onClick={() => {
                                                    setEditingPerm(sub);
                                                    setIsFormOpen(true);
                                                  }}
                                                  aria-label={`${t.common.edit} ${sub.name}`}
                                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral/70 transition-colors hover:bg-surface hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                                                >
                                                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                                </button>
                                              ) : null}
                                              {canDelete ? (
                                                <button
                                                  type="button"
                                                  onClick={() => setDeletingPerm(sub)}
                                                  aria-label={`${t.common.delete} ${sub.name}`}
                                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral/70 transition-colors hover:bg-danger/10 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/35"
                                                >
                                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                                </button>
                                              ) : null}
                                            </div>
                                          </td>
                                        ) : null}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <PermissionFormModal
        isOpen={isFormOpen}
        editingPermission={editingPerm}
        initialType={initialType}
        initialParentCode={initialParentCode}
        menuOptions={menus}
        onClose={() => setIsFormOpen(false)}
        onSuccess={(message) => {
          setFeedback({ variant: 'success', message });
          void onRefresh();
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingPerm)}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" aria-hidden="true" />}
        title={t.roles.permDeleteTitle}
        description={
          deletingPerm ? `${t.roles.permDeleteDescPrefix} ${deletingPerm.name} (${deletingPerm.code})` : ''
        }
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingPerm(null)}
      />
    </div>
  );
}
