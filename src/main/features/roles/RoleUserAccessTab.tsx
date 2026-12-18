import { KeyRound, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Card, Skeleton } from '../../components/atoms';
import { AlertBanner, EmptyState, Pagination, SearchInput } from '../../components/molecules';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { extractApiErrorMessage } from '../../lib/error';
import { hasPermission, isSuperAdmin } from '../../lib/rbac';
import { useAuth } from '../auth/auth.context';
import { UserPermissionModal } from '../users/UserPermissionModal';
import { listUsersApi } from '../users/users.api';
import type { UserDto } from '../users/users.schema';
import type { PermissionDto, RoleDto } from './roles.schema';

interface RoleUserAccessTabProps {
  roles: RoleDto[];
  permissions: PermissionDto[];
  onFeedback: (fb: { variant: 'success' | 'error'; message: string }) => void;
}

export function RoleUserAccessTab({ roles, permissions, onFeedback }: RoleUserAccessTabProps) {
  const { t } = useI18n();
  const { user: actor, refreshUser } = useAuth();
  const actorIsSuperAdmin = isSuperAdmin(actor);
  const canUpdateUsers = hasPermission(
    actor,
    PermissionSubMenuCode.MENU_LIST_USERS,
    PermissionActionCode.UPDATE,
  );

  const [items, setItems] = useState<UserDto[]>([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<UserDto | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await listUsersApi({
        page,
        limit: 5,
        search: debouncedSearch || undefined,
      });
      setItems(res.items);
      setTotalPages(res.pagination.totalPages);
      setTotal(res.pagination.total);
    } catch (err) {
      setErrorMsg(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  const findRoleForUser = (idRole: UserDto['idRole']): RoleDto | undefined => {
    const key =
      typeof idRole === 'string'
        ? idRole
        : (idRole.id ?? idRole._id ?? idRole.name);
    const keyLower = key.trim().toLowerCase();
    return roles.find(
      (r) => r.id === key || r.name.trim().toLowerCase() === keyLower,
    );
  };

  const getRoleFallbackLabel = (idRole: UserDto['idRole']): string =>
    typeof idRole === 'string' ? idRole : idRole.name;

  const editingRole = editingUser ? findRoleForUser(editingUser.idRole) : undefined;

  return (
    <div className="space-y-4">
      {errorMsg ? <AlertBanner variant="error" message={errorMsg} /> : null}

      <Card padding="none" className="overflow-hidden">
        <div className="border-b border-border p-4">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Cari username atau email user..."
            clearLabel={t.common.clear}
          />
        </div>

        {isLoading ? (
          <div className="space-y-3 p-6">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-8">
            <EmptyState
              icon={<Users className="h-7 w-7" />}
              title="Tidak ada user ditemukan"
              description="Coba ubah kata kunci pencarian Anda."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface/60 text-xs font-semibold uppercase tracking-wide text-neutral/60">
                <tr>
                  <th className="px-6 py-3.5">User</th>
                  <th className="px-4 py-3.5">Role Dasar</th>
                  <th className="px-4 py-3.5">Penyesuaian Custom</th>
                  <th className="px-6 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-white">
                {items.map((item) => {
                  const roleObj = findRoleForUser(item.idRole);
                  const roleLabel = roleObj?.name ?? getRoleFallbackLabel(item.idRole);
                  const roleLower = roleLabel.trim().toLowerCase();
                  const isPrivileged =
                    roleLower === 'superadmin' ||
                    roleLower === 'admin' ||
                    Boolean(item.isAdmin || item.isTenantAdmin);
                  const canEditTarget =
                    canUpdateUsers && (actorIsSuperAdmin || !isPrivileged) && item.idUser !== actor?.id;
                  return (
                    <tr key={item.idUser} className="transition-colors hover:bg-surface/40">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-neutral">@{item.username}</p>
                        <p className="text-xs text-neutral/60">{item.email || '—'}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="primary">{roleLabel}</Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        {item.customPermissions.length > 0 ? (
                          <Badge variant="secondary">
                            {item.customPermissions.length} override
                          </Badge>
                        ) : (
                          <span className="text-xs text-neutral/55">Mengikuti Role</span>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={!canEditTarget}
                          onClick={() => setEditingUser(item)}
                        >
                          <KeyRound className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                          Atur Akses
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Pagination
        page={page}
        limit={5}
        totalPages={totalPages}
        total={total}
        summaryText={`${total} user`}
        prevLabel={t.common.previous}
        nextLabel={t.common.next}
        onPageChange={setPage}
      />

      <UserPermissionModal
        isOpen={Boolean(editingUser)}
        targetUser={editingUser}
        roleName={
          editingRole?.name ??
          (editingUser ? getRoleFallbackLabel(editingUser.idRole) : '')
        }
        rolePermissions={editingRole?.permission ?? []}
        permissions={permissions}
        onClose={() => setEditingUser(null)}
        onSuccess={(message) => {
          onFeedback({ variant: 'success', message });
          void loadUsers();
          void refreshUser();
        }}
      />
    </div>
  );
}
