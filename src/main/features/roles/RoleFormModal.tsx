import { Copy } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Button, Input, Switch } from '../../components/atoms';
import { AlertBanner, FormField } from '../../components/molecules';
import { Modal } from '../../components/organisms';
import { useI18n } from '../../config/i18n/context';
import { extractApiErrorMessage } from '../../lib/error';
import { isActualSuperAdmin, isStandaloneMode } from '../../lib/rbac';
import { useAuth } from '../auth/auth.context';
import { createRoleApi } from './roles.api';
import {
  createRoleNameSchema,
  type PermissionDto,
  type RoleDto,
  type RolePermissionPayloadItem,
} from './roles.schema';

interface RoleFormModalProps {
  isOpen: boolean;
  duplicateFromRole?: RoleDto | null;
  permissions?: PermissionDto[];
  existingRoleNames?: string[];
  onClose: () => void;
  onCreated: (role: RoleDto) => void;
}

export function RoleFormModal({
  isOpen,
  duplicateFromRole = null,
  permissions = [],
  existingRoleNames = [],
  onClose,
  onCreated,
}: RoleFormModalProps) {
  const { t } = useI18n();
  const { user } = useAuth();
  const canToggleTemplate = false; // Template global dinonaktifkan sementara (SE-145/SE-198)
  const canToggleAdmin = isActualSuperAdmin(user) && !isStandaloneMode(user);
  const [name, setName] = useState('');
  const [isTemplate, setIsTemplate] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDuplicateMode = Boolean(duplicateFromRole);

  const copiedPermissions = useMemo<RolePermissionPayloadItem[]>(() => {
    if (!duplicateFromRole) return [];
    const isSuperAdminSource = duplicateFromRole.name.trim().toLowerCase() === 'superadmin';
    if (isSuperAdminSource && duplicateFromRole.permission.length === 0) {
      return permissions.map((perm) => ({
        permissionId: perm.id,
        code: perm.code,
        name: perm.name,
        actions: perm.actions,
      }));
    }
    return duplicateFromRole.permission
      .filter((item) => item.actions.length > 0)
      .map((item) => ({
        ...(item.permissionId ? { permissionId: item.permissionId } : {}),
        code: item.code,
        name: item.name,
        actions: [...item.actions],
      }));
  }, [duplicateFromRole, permissions]);

  useEffect(() => {
    if (!isOpen) return;
    setName('');
    setIsTemplate(false);
    setIsAdmin(Boolean(duplicateFromRole?.isAdmin));
    setFieldError(undefined);
    setServerError(null);
  }, [isOpen, duplicateFromRole]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldError(undefined);
    setServerError(null);

    const parsed = createRoleNameSchema(t).safeParse({ name });
    if (!parsed.success) {
      setFieldError(parsed.error.issues[0]?.message);
      return;
    }

    const normalizedNewName = parsed.data.name.trim().toLowerCase();
    const isDuplicateName = existingRoleNames.some(
      (existing) => existing.trim().toLowerCase() === normalizedNewName,
    );
    if (isDuplicateName) {
      setFieldError(t.roles.duplicateNameExists);
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createRoleApi({
        name: parsed.data.name,
        permission: copiedPermissions,
        ...(canToggleTemplate ? { isTemplate } : {}),
        ...(canToggleAdmin ? { isAdmin } : {}),
      });
      onCreated(created);
      onClose();
    } catch (error) {
      setServerError(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={isDuplicateMode ? t.roles.duplicateRoleTitle : t.roles.addRole}
      subtitle={isDuplicateMode ? t.roles.duplicateRoleSubtitle : t.roles.addRoleSubtitle}
      size="sm"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {serverError ? <AlertBanner variant="error" message={serverError} /> : null}

        {duplicateFromRole ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-primary/20 bg-primary/5 px-3.5 py-2.5 text-xs font-medium text-primary">
            <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {t.roles.duplicateSourceInfo
                .replace('{count}', String(copiedPermissions.length))
                .replace('{name}', duplicateFromRole.name)}
            </span>
          </div>
        ) : null}

        <FormField id="new-role-name" label={t.roles.roleNameLabel} required error={fieldError}>
          <Input
            id="new-role-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={
              duplicateFromRole ? `Contoh: ${duplicateFromRole.name} 2` : 'e.g. HR Staff'
            }
            hasError={Boolean(fieldError)}
            disabled={isSubmitting}
            autoFocus
          />
        </FormField>

        {canToggleTemplate ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface/60 px-3.5 py-2.5">
            <div className="min-w-0">
              <label
                htmlFor="new-role-template"
                className="block text-sm font-medium text-neutral"
              >
                Jadikan Template Global
              </label>
              <p className="text-xs text-neutral/60">
                Aktifkan agar role ini muncul sebagai template default bagi seluruh Admin.
              </p>
            </div>
            <Switch
              id="new-role-template"
              checked={isTemplate}
              disabled={isSubmitting}
              onChange={() => setIsTemplate((prev) => !prev)}
            />
          </div>
        ) : null}

        {canToggleAdmin ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface/60 px-3.5 py-2.5">
            <div className="min-w-0">
              <label
                htmlFor="new-role-admin"
                className="block text-sm font-medium text-neutral"
              >
                Role Admin (Tenant)
              </label>
              <p className="text-xs text-neutral/60">
                Tandai jika user dengan role ini bertindak sebagai Admin tenant (mendapat kuota, kontrol modul, dan akses manajemen user/role sesuai paket).
              </p>
            </div>
            <Switch
              id="new-role-admin"
              checked={isAdmin}
              disabled={isSubmitting}
              onChange={() => setIsAdmin((prev) => !prev)}
            />
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            {t.common.cancel}
          </Button>
          <Button type="submit" isLoading={isSubmitting} loadingText={t.common.saving}>
            {t.common.save}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
