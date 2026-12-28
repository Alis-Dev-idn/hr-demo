import { Gauge } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Button, Checkbox, Input, Select, Switch } from '../../components/atoms';
import { AlertBanner, FormField, FormSection, QuotaMeter } from '../../components/molecules';
import { Modal } from '../../components/organisms';
import { useI18n } from '../../config/i18n/context';
import { extractApiErrorMessage } from '../../lib/error';
import type { UserQuotaInfo } from '../auth/auth.schema';
import type { RoleDto } from '../roles/roles.schema';
import { createUserApi, updateUserApi } from './users.api';
import { createUserFormSchema, type UserDto } from './users.schema';

interface UserFormModalProps {
  isOpen: boolean;
  editingUser: UserDto | null;
  roles: RoleDto[];
  actorIsSuperAdmin: boolean;
  actorIsActualSuperAdmin?: boolean;
  saasMode?: boolean;
  actorQuotaInfo?: UserQuotaInfo | null;
  actorId?: string;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function UserFormModal({
  isOpen,
  editingUser,
  roles,
  actorIsSuperAdmin,
  actorIsActualSuperAdmin = false,
  saasMode = true,
  actorQuotaInfo = null,
  actorId,
  onClose,
  onSuccess,
}: UserFormModalProps) {
  const { t } = useI18n();
  const isEdit = Boolean(editingUser);
  const isSelfRoleLocked = Boolean(
    isEdit && editingUser && !actorIsSuperAdmin && actorId && editingUser.idUser === actorId,
  );

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [idRole, setIdRole] = useState('');
  const [password, setPassword] = useState('');
  const [sendRandomPasswordEmail, setSendRandomPasswordEmail] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [isUnlimitedQuota, setIsUnlimitedQuota] = useState(true);
  const [userQuotaInput, setUserQuotaInput] = useState('10');
  const [isUnlimitedEmpQuota, setIsUnlimitedEmpQuota] = useState(true);
  const [empQuotaInput, setEmpQuotaInput] = useState('50');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectableRoles = roles.filter((role) => {
    if (actorIsSuperAdmin) return true;
    const normalized = role.name.trim().toLowerCase();
    return normalized !== 'superadmin' && normalized !== 'admin';
  });

  const selectedRole = roles.find((r) => r.id === idRole);
  const selectedRoleName =
    selectedRole?.name.trim().toLowerCase() ??
    (typeof editingUser?.idRole === 'object' && editingUser?.idRole !== null
      ? editingUser.idRole.name.trim().toLowerCase()
      : '');
  const selectedRoleIsAdmin =
    Boolean(selectedRole?.isAdmin) ||
    selectedRoleName === 'admin' ||
    Boolean(editingUser?.isTenantAdmin || editingUser?.isAdmin);
  const showQuotaConfig =
    saasMode &&
    actorIsActualSuperAdmin &&
    Boolean(selectedRoleName) &&
    selectedRoleName !== 'superadmin' &&
    selectedRoleIsAdmin;
  const showActorQuotaBanner = !isEdit && saasMode && !actorIsSuperAdmin && Boolean(actorQuotaInfo);
  const isCreateBlockedByQuota = showActorQuotaBanner && Boolean(actorQuotaInfo?.isExceeded);

  useEffect(() => {
    if (!isOpen) return;

    if (editingUser) {
      const currentRoleId =
        typeof editingUser.idRole === 'string'
          ? editingUser.idRole
          : (editingUser.idRole._id ?? editingUser.idRole.id ?? '');
      setUsername(editingUser.username);
      setEmail(editingUser.email ?? '');
      setIdRole(currentRoleId);
      setPassword('');
      setIsActive(editingUser.isActive);
      const existingQuota = editingUser.userQuota ?? editingUser.quotaInfo?.limit ?? null;
      setIsUnlimitedQuota(existingQuota === null);
      setUserQuotaInput(existingQuota === null ? '10' : String(existingQuota));
      const existingEmpQuota =
        editingUser.employeeQuota ?? editingUser.employeeQuotaInfo?.limit ?? null;
      setIsUnlimitedEmpQuota(existingEmpQuota === null);
      setEmpQuotaInput(existingEmpQuota === null ? '50' : String(existingEmpQuota));
    } else {
      setUsername('');
      setEmail('');
      setIdRole(selectableRoles[0]?.id ?? '');
      setPassword('');
      setSendRandomPasswordEmail(false);
      setIsActive(true);
      setIsUnlimitedQuota(false);
      setUserQuotaInput('10');
      setIsUnlimitedEmpQuota(false);
      setEmpQuotaInput('50');
    }
    setFieldErrors({});
    setServerError(null);
  }, [isOpen, editingUser]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setServerError(null);

    const schema = createUserFormSchema(t, isEdit);
    const parsed = schema.safeParse({
      username,
      email,
      sendRandomPasswordEmail,
      idRole,
      password,
      isActive,
    });

    const nextErrors: Record<string, string> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
    }

    let resolvedQuota: number | null | undefined;
    let resolvedEmpQuota: number | null | undefined;
    if (showQuotaConfig) {
      if (isUnlimitedQuota) {
        resolvedQuota = null;
      } else {
        const parsedNum = Number(userQuotaInput);
        if (
          userQuotaInput.trim() === '' ||
          !Number.isInteger(parsedNum) ||
          parsedNum < 0
        ) {
          nextErrors.userQuota = t.users.quotaInvalid;
        } else {
          resolvedQuota = parsedNum;
        }
      }
      if (isUnlimitedEmpQuota) {
        resolvedEmpQuota = null;
      } else {
        const parsedEmp = Number(empQuotaInput);
        if (
          empQuotaInput.trim() === '' ||
          !Number.isInteger(parsedEmp) ||
          parsedEmp < 0
        ) {
          nextErrors.employeeQuota = t.users.quotaInvalid;
        } else {
          resolvedEmpQuota = parsedEmp;
        }
      }
    }

    if (Object.keys(nextErrors).length > 0 || !parsed.success) {
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit && editingUser) {
        await updateUserApi(editingUser.idUser, {
          username: parsed.data.username,
          email: parsed.data.email,
          idRole: parsed.data.idRole,
          isActive: parsed.data.isActive,
          ...(showQuotaConfig
            ? { userQuota: resolvedQuota, employeeQuota: resolvedEmpQuota }
            : {}),
          ...(parsed.data.password ? { password: parsed.data.password } : {}),
        });
        onSuccess(t.users.updateSuccess);
      } else {
        const created = await createUserApi({
          username: parsed.data.username,
          email: parsed.data.email || undefined,
          sendRandomPasswordEmail,
          idRole: parsed.data.idRole,
          password: parsed.data.password,
          ...(showQuotaConfig
            ? { userQuota: resolvedQuota, employeeQuota: resolvedEmpQuota }
            : {}),
        });
        if (sendRandomPasswordEmail) {
          if (created.emailSent) {
            onSuccess(`${t.users.createSuccess} Password acak telah dikirim ke email.`);
          } else {
            onSuccess(
              `${t.users.createSuccess} Menggunakan password default (email gagal dikirim: ${created.emailError ?? 'SMTP tidak tersedia'}).`
            );
          }
        } else {
          onSuccess(t.users.createSuccess);
        }
      }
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
      title={isEdit ? t.users.editUser : t.users.addUser}
      size="md"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {showActorQuotaBanner && actorQuotaInfo ? (
          <QuotaMeter quotaInfo={actorQuotaInfo} variant="compact" />
        ) : null}
        {serverError ? <AlertBanner variant="error" message={serverError} /> : null}

        <FormField
          id="user-username"
          label={t.users.formUsername}
          required
          error={fieldErrors.username}
        >
          <Input
            id="user-username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={t.auth.login.usernamePlaceholder}
            hasError={Boolean(fieldErrors.username)}
            disabled={isSubmitting}
          />
        </FormField>

        <FormField
          id="user-email"
          label={t.users.formEmail}
          required={!isEdit && sendRandomPasswordEmail}
          error={fieldErrors.email}
        >
          <Input
            id="user-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t.users.formEmailPlaceholder}
            hasError={Boolean(fieldErrors.email)}
            disabled={isSubmitting}
          />
        </FormField>

        <FormField
          id="user-role"
          label={t.users.formRole}
          required
          hint={isSelfRoleLocked ? t.users.selfRoleLocked : undefined}
          error={fieldErrors.idRole}
        >
          <Select
            id="user-role"
            value={idRole}
            onChange={setIdRole}
            placeholder={t.users.formRolePlaceholder}
            hasError={Boolean(fieldErrors.idRole)}
            disabled={isSubmitting || isSelfRoleLocked}
            isSearchable
            options={selectableRoles.map((role) => ({
              value: role.id,
              label:
                saasMode && actorIsActualSuperAdmin && role.name.trim().toLowerCase() !== 'superadmin'
                  ? `${role.name} (${role.isAdmin ? 'Admin Tenant' : 'Non-Admin'})`
                  : role.name,
            }))}
          />
        </FormField>

        {!isEdit ? (
          <div className="rounded-xl border border-border bg-surface/40 p-3">
            <Checkbox
              id="user-send-random-email"
              checked={sendRandomPasswordEmail}
              onChange={(e) => setSendRandomPasswordEmail(e.target.checked)}
              disabled={isSubmitting}
              label="Kirim password acak langsung ke email"
            />
            <p className="mt-1 pl-6 text-xs text-neutral/65">
              Sistem akan membuat password acak dan mengirimkannya ke email di atas. Jika pengiriman email gagal, password default di bawah akan digunakan.
            </p>
          </div>
        ) : null}

        <FormField
          id="user-password"
          label={
            !isEdit && sendRandomPasswordEmail
              ? 'Password Default (Fallback jika email gagal)'
              : t.users.formPassword
          }
          required={!isEdit}
          hint={isEdit ? t.users.formPasswordEditHint : undefined}
          error={fieldErrors.password}
        >
          <Input
            id="user-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.auth.login.passwordPlaceholder}
            hasError={Boolean(fieldErrors.password)}
            disabled={isSubmitting}
          />
        </FormField>

        {showQuotaConfig ? (
          <FormSection title="Batas Kuota (User & Pegawai)" icon={<Gauge className="h-4 w-4" />} defaultOpen>
            {(
              [
                {
                  switchId: 'user-quota-unlimited',
                  unlimited: isUnlimitedQuota,
                  onUnlimitedChange: setIsUnlimitedQuota,
                  toggleLabel: t.users.quotaUnlimitedToggle,
                  inputId: 'user-quota-limit',
                  fieldLabel: t.users.quotaFieldLabel,
                  hint: t.users.quotaHint,
                  error: fieldErrors.userQuota,
                  value: userQuotaInput,
                  onChange: setUserQuotaInput,
                  wrapperClass: '',
                },
                {
                  switchId: 'emp-quota-unlimited',
                  unlimited: isUnlimitedEmpQuota,
                  onUnlimitedChange: setIsUnlimitedEmpQuota,
                  toggleLabel: t.users.empQuotaUnlimitedToggle,
                  inputId: 'emp-quota-limit',
                  fieldLabel: t.users.empQuotaFieldLabel,
                  hint: t.users.empQuotaHint,
                  error: fieldErrors.employeeQuota,
                  value: empQuotaInput,
                  onChange: setEmpQuotaInput,
                  wrapperClass: 'border-t border-border pt-3 space-y-3',
                },
              ] as const
            ).map((q) => (
              <div key={q.switchId} className={q.wrapperClass}>
                <Switch
                  id={q.switchId}
                  checked={q.unlimited}
                  onChange={q.onUnlimitedChange}
                  disabled={isSubmitting}
                  label={q.toggleLabel}
                />
                {!q.unlimited ? (
                  <FormField id={q.inputId} label={q.fieldLabel} hint={q.hint} error={q.error}>
                    <Input
                      id={q.inputId}
                      type="number"
                      min={0}
                      step={1}
                      value={q.value}
                      onChange={(e) => q.onChange(e.target.value)}
                      hasError={Boolean(q.error)}
                      disabled={isSubmitting}
                      className="tabular-nums"
                    />
                  </FormField>
                ) : null}
              </div>
            ))}
          </FormSection>
        ) : null}

        {isEdit ? (
          <div className="rounded-xl border border-border bg-surface/50 p-3.5">
            <Switch
              id="user-active"
              checked={isActive}
              onChange={setIsActive}
              disabled={isSubmitting}
              label={t.users.formActiveLabel}
              description={t.users.formActiveDesc}
            />
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            {t.common.cancel}
          </Button>
          <Button
            type="submit"
            isLoading={isSubmitting}
            loadingText={t.common.saving}
            disabled={isCreateBlockedByQuota}
          >
            {t.common.save}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
