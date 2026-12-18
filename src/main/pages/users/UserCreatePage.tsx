import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Plus,
  Save,
  SlidersHorizontal,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, Checkbox, Input, Select, Switch } from '../../components/atoms';
import { AlertBanner, FormField, PageHeader, QuotaMeter } from '../../components/molecules';
import { Modal } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { useAuth } from '../../features/auth/auth.context';
import { listRolesApi } from '../../features/roles/roles.api';
import type { RoleDto } from '../../features/roles/roles.schema';
import { createUserApi } from '../../features/users/users.api';
import { createUserFormSchema } from '../../features/users/users.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { isActualSuperAdmin, isStandaloneMode, isSuperAdmin } from '../../lib/rbac';
import { notify } from '../../lib/toast';

function generateRandomPassword(length = 12): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  const bytes = new Uint32Array(length);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

interface UserEntryDraft {
  localId: string;
  username: string;
  email: string;
  idRole: string;
  password: string;
  showPassword: boolean;
  sendRandomPasswordEmail: boolean;
  isUnlimitedQuota: boolean;
  userQuotaInput: string;
  isUnlimitedEmpQuota: boolean;
  empQuotaInput: string;
  status: 'idle' | 'saving' | 'saved' | 'error';
  statusMessage?: string;
}

function createEmptyUserEntry(defaultRoleId: string): UserEntryDraft {
  return {
    localId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    username: '',
    email: '',
    idRole: defaultRoleId,
    password: '',
    showPassword: false,
    sendRandomPasswordEmail: false,
    isUnlimitedQuota: false,
    userQuotaInput: '10',
    isUnlimitedEmpQuota: false,
    empQuotaInput: '50',
    status: 'idle',
  };
}

export function UserCreatePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { user, logout, refreshUser } = useAuth();

  const actorIsSuperAdmin = isSuperAdmin(user);
  const actorIsActualSuperAdmin = isActualSuperAdmin(user);
  const saasMode = !isStandaloneMode(user);
  const actorQuotaInfo = user?.quotaInfo ?? null;
  const showLimitedActorQuotaBanner =
    saasMode &&
    !actorIsSuperAdmin &&
    Boolean(actorQuotaInfo) &&
    actorQuotaInfo?.limit !== null;
  const isCreateBlockedByQuota =
    saasMode && !actorIsSuperAdmin && Boolean(actorQuotaInfo?.isExceeded);

  const [roles, setRoles] = useState<RoleDto[]>([]);
  const [isLoadingRoles, setIsLoadingRoles] = useState(true);
  const [useDefaultCreds, setUseDefaultCreds] = useState(false);
  const [defaultRoleId, setDefaultRoleId] = useState('');
  const [defaultPassword, setDefaultPassword] = useState('');
  const [showDefaultPassword, setShowDefaultPassword] = useState(false);
  const [entries, setEntries] = useState<UserEntryDraft[]>(() => [createEmptyUserEntry('')]);
  const [detailEntryId, setDetailEntryId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pageFeedback, setPageFeedback] = useState<{
    variant: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  useEffect(() => {
    document.title = `${t.users.addUser} · ${t.users.title}`;
  }, [t.users.addUser, t.users.title]);

  const selectableRoles = useMemo(
    () =>
      roles.filter((role) => {
        if (actorIsSuperAdmin) return true;
        const normalized = role.name.trim().toLowerCase();
        return normalized !== 'superadmin' && normalized !== 'admin';
      }),
    [roles, actorIsSuperAdmin]
  );

  const loadRoles = useCallback(async () => {
    setIsLoadingRoles(true);
    try {
      const res = await listRolesApi();
      setRoles(res);
      const firstSelectable = res.find((role) => {
        if (actorIsSuperAdmin) return true;
        const normalized = role.name.trim().toLowerCase();
        return normalized !== 'superadmin' && normalized !== 'admin';
      });
      if (firstSelectable) {
        setDefaultRoleId((prev) => prev || firstSelectable.id);
        setEntries((prev) =>
          prev.map((entry) => (entry.idRole ? entry : { ...entry, idRole: firstSelectable.id }))
        );
      }
    } catch (error) {
      setPageFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsLoadingRoles(false);
    }
  }, [actorIsSuperAdmin, t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadRoles();
  }, [loadRoles]);

  const detailEntry = entries.find((e) => e.localId === detailEntryId) ?? null;

  const updateEntry = (localId: string, patch: Partial<UserEntryDraft>) => {
    setEntries((prev) =>
      prev.map((item) => (item.localId === localId ? { ...item, ...patch } : item))
    );
  };

  const handleAddEntry = () => {
    const firstRoleId = selectableRoles[0]?.id ?? '';
    setEntries((prev) => [...prev, createEmptyUserEntry(firstRoleId)]);
  };

  const handleRemoveEntry = (localId: string) => {
    setEntries((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((item) => item.localId !== localId);
    });
    if (detailEntryId === localId) {
      setDetailEntryId(null);
    }
  };

  const pendingEntries = entries.filter((entry) => entry.status !== 'saved');

  const handleSaveAll = async () => {
    if (pendingEntries.length === 0 || isCreateBlockedByQuota) return;
    setPageFeedback(null);

    if (useDefaultCreds && !defaultRoleId) {
      const msg = 'Role default wajib dipilih sebelum menyimpan.';
      setPageFeedback({ variant: 'error', message: msg });
      notify.error(msg);
      return;
    }
    if (useDefaultCreds && defaultPassword.length < 6) {
      const msg = 'Password default minimal 6 karakter sebelum menyimpan.';
      setPageFeedback({ variant: 'error', message: msg });
      notify.error(msg);
      return;
    }

    const schema = createUserFormSchema(t, false);
    const seenUsernames = new Set<string>();
    const seenEmails = new Set<string>();
    let hasValidationError = false;

    const validated = entries.map((entry) => {
      if (entry.status === 'saved') return entry;

      const effectiveRoleId = useDefaultCreds ? defaultRoleId : entry.idRole;
      const effectivePassword = useDefaultCreds ? defaultPassword : entry.password;
      const effectiveSendRandomEmail = useDefaultCreds ? false : entry.sendRandomPasswordEmail;

      let errMsg: string | undefined;
      const parsed = schema.safeParse({
        username: entry.username,
        email: entry.email,
        idRole: effectiveRoleId,
        password: effectivePassword,
        sendRandomPasswordEmail: effectiveSendRandomEmail,
      });

      if (!parsed.success) {
        errMsg = parsed.error.issues[0]?.message ?? 'Isian belum valid.';
      }

      const normUser = entry.username.trim().toLowerCase();
      if (!errMsg && normUser) {
        if (seenUsernames.has(normUser)) {
          errMsg = `Username "${normUser}" duplikat dalam daftar tabel.`;
        } else {
          seenUsernames.add(normUser);
        }
      }

      const normEmail = entry.email.trim().toLowerCase();
      if (!errMsg && normEmail) {
        if (seenEmails.has(normEmail)) {
          errMsg = `Email "${normEmail}" duplikat dalam daftar tabel.`;
        } else {
          seenEmails.add(normEmail);
        }
      }

      if (errMsg) {
        hasValidationError = true;
        return {
          ...entry,
          status: 'error' as const,
          statusMessage: errMsg,
        };
      }

      return {
        ...entry,
        status: 'idle' as const,
        statusMessage: undefined,
      };
    });

    setEntries(validated);
    if (hasValidationError) {
      const msg =
        'Penyimpanan ditolak: masih ada baris user yang belum lengkap atau duplikat. Silakan lengkapi dan perbaiki terlebih dahulu.';
      setPageFeedback({ variant: 'error', message: msg });
      notify.error(msg);
      return;
    }

    setIsSubmitting(true);
    let successCount = 0;
    let failCount = 0;

    for (const entry of validated) {
      if (entry.status === 'saved') continue;
      updateEntry(entry.localId, { status: 'saving', statusMessage: undefined });

      const effectiveRoleId = useDefaultCreds ? defaultRoleId : entry.idRole;
      const effectivePassword = useDefaultCreds ? defaultPassword : entry.password;
      const effectiveSendRandomEmail = useDefaultCreds ? false : entry.sendRandomPasswordEmail;

      const selectedRole = roles.find((r) => r.id === effectiveRoleId);
      const roleName = selectedRole?.name.trim().toLowerCase() ?? '';
      const roleIsAdmin = Boolean(selectedRole?.isAdmin) || roleName === 'admin';
      const showQuotaConfig =
        saasMode &&
        actorIsActualSuperAdmin &&
        Boolean(roleName) &&
        roleName !== 'superadmin' &&
        roleIsAdmin;

      const parsedQuota = entry.isUnlimitedQuota ? null : Number(entry.userQuotaInput);
      const userQuotaPayload = showQuotaConfig
        ? parsedQuota === null || Number.isNaN(parsedQuota)
          ? null
          : Math.max(0, Math.floor(parsedQuota))
        : undefined;
      const parsedEmpQuota = entry.isUnlimitedEmpQuota ? null : Number(entry.empQuotaInput);
      const employeeQuotaPayload = showQuotaConfig
        ? parsedEmpQuota === null || Number.isNaN(parsedEmpQuota)
          ? null
          : Math.max(0, Math.floor(parsedEmpQuota))
        : undefined;

      try {
        const created = await createUserApi({
          username: entry.username.trim(),
          email: entry.email.trim() || undefined,
          idRole: effectiveRoleId,
          password: effectivePassword,
          sendRandomPasswordEmail: effectiveSendRandomEmail,
          ...(userQuotaPayload !== undefined ? { userQuota: userQuotaPayload } : {}),
          ...(employeeQuotaPayload !== undefined ? { employeeQuota: employeeQuotaPayload } : {}),
        });

        let msg = t.users.createSuccess;
        if (effectiveSendRandomEmail) {
          msg = created.emailSent
            ? `${t.users.createSuccess} Password acak dikirim ke email.`
            : `${t.users.createSuccess} Menggunakan password default (email gagal: ${created.emailError ?? 'SMTP tidak tersedia'}).`;
        }
        updateEntry(entry.localId, { status: 'saved', statusMessage: msg });
        successCount += 1;
      } catch (error) {
        const errMsg = extractApiErrorMessage(error, t.errors.unexpected, t.errors.network);
        updateEntry(entry.localId, { status: 'error', statusMessage: errMsg });
        failCount += 1;
      }
    }

    await refreshUser();
    setIsSubmitting(false);

    if (failCount === 0 && successCount > 0) {
      const msg = `${successCount} user berhasil ditambahkan.`;
      notify.success(msg);
      setPageFeedback({ variant: 'success', message: msg });
    } else if (successCount > 0 && failCount > 0) {
      const msg = `${successCount} user berhasil ditambahkan, ${failCount} gagal. Perbaiki baris yang gagal lalu simpan ulang.`;
      notify.warning(msg);
      setPageFeedback({ variant: 'info', message: msg });
    } else if (failCount > 0) {
      setPageFeedback({
        variant: 'error',
        message: `${failCount} user gagal ditambahkan. Periksa keterangan error di masing-masing baris.`,
      });
    }
  };

  const roleOptions = selectableRoles.map((role) => ({
    value: role.id,
    label:
      saasMode && actorIsActualSuperAdmin && role.name.trim().toLowerCase() !== 'superadmin'
        ? `${role.name} (${role.isAdmin ? 'Admin Tenant' : 'Non-Admin'})`
        : role.name,
  }));

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="space-y-6">
        <div className="space-y-3">
          <Button variant="ghost" size="sm" onClick={() => navigate('/users')}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Kembali ke Daftar User</span>
          </Button>

          <PageHeader
            title={`${t.users.addUser} (Multiple)`}
            subtitle="Isi data utama langsung pada tabel, lalu buka Detail untuk mengatur password atau kuota."
            action={
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isSubmitting || isCreateBlockedByQuota}
                  onClick={handleAddEntry}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Tambah Baris</span>
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  isLoading={isSubmitting}
                  disabled={
                    isSubmitting ||
                    isLoadingRoles ||
                    pendingEntries.length === 0 ||
                    isCreateBlockedByQuota
                  }
                  onClick={() => void handleSaveAll()}
                >
                  <Save className="h-4 w-4" aria-hidden="true" />
                  <span>Simpan Semua ({pendingEntries.length})</span>
                </Button>
              </div>
            }
          />
        </div>

        {showLimitedActorQuotaBanner && actorQuotaInfo ? (
          <QuotaMeter quotaInfo={actorQuotaInfo} variant="compact" />
        ) : null}

        <Card padding="md">
          <div className="space-y-4">
            <div className="space-y-1">
              <Switch
                id="global-user-default-creds-toggle"
                checked={useDefaultCreds}
                disabled={isSubmitting || isCreateBlockedByQuota}
                onChange={setUseDefaultCreds}
                label="Atur Role & Password Default untuk Semua User Baru"
              />
              <p className="text-xs text-neutral/65">
                Jika aktif, seluruh user baru menggunakan role dan password default di bawah. Pengaturan role &amp; password pada tiap baris/Detail akan terkunci.
              </p>
            </div>
            {useDefaultCreds ? (
              <div className="grid grid-cols-1 gap-4 border-t border-border pt-4 sm:grid-cols-2">
                <FormField id="global-user-default-role" label="Role Akun Default" required>
                  <Select
                    id="global-user-default-role"
                    value={defaultRoleId}
                    disabled={isSubmitting || isLoadingRoles}
                    onChange={setDefaultRoleId}
                    isSearchable
                    isLoading={isLoadingRoles}
                    placeholder="— Pilih Role Default —"
                    options={roleOptions}
                  />
                </FormField>
                <FormField id="global-user-default-password" label="Password Default" required>
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                      <Input
                        id="global-user-default-password"
                        type={showDefaultPassword ? 'text' : 'password'}
                        value={defaultPassword}
                        disabled={isSubmitting}
                        onChange={(e) => setDefaultPassword(e.target.value)}
                        placeholder="Password default (min. 6 karakter)"
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowDefaultPassword((prev) => !prev)}
                        aria-label={
                          showDefaultPassword
                            ? t.auth.login.hidePassword
                            : t.auth.login.showPassword
                        }
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-neutral/55 hover:bg-surface hover:text-neutral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                      >
                        {showDefaultPassword ? (
                          <EyeOff className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() => {
                        setDefaultPassword(generateRandomPassword());
                        setShowDefaultPassword(true);
                      }}
                      className="h-11 shrink-0"
                    >
                      <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Acak</span>
                    </Button>
                  </div>
                </FormField>
              </div>
            ) : null}
          </div>
        </Card>

        {pageFeedback ? (
          <AlertBanner variant={pageFeedback.variant} message={pageFeedback.message} />
        ) : null}

        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface/60 text-xs font-semibold uppercase tracking-wide text-neutral/70">
                  <th className="w-12 px-4 py-3.5">No.</th>
                  <th className="min-w-[190px] px-3 py-3.5">{t.users.formUsername} *</th>
                  <th className="min-w-[210px] px-3 py-3.5">{t.users.formEmail}</th>
                  <th className="min-w-[220px] px-3 py-3.5">{t.users.formRole} *</th>
                  <th className="w-28 px-3 py-3.5">Validasi</th>
                  <th className="w-36 px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {entries.map((entry, idx) => {
                  const isSaved = entry.status === 'saved';
                  const effectiveRoleId = useDefaultCreds ? defaultRoleId : entry.idRole;
                  const roleName =
                    roles.find((r) => r.id === effectiveRoleId)?.name ?? '— Pilih Role —';

                  return (
                    <tr
                      key={entry.localId}
                      className={
                        entry.status === 'error'
                          ? 'bg-danger/5 align-top'
                          : isSaved
                            ? 'bg-tertiary/5 align-top'
                            : 'align-top hover:bg-surface/40'
                      }
                    >
                      <td className="px-4 py-3.5 text-xs font-semibold text-neutral/70 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-3">
                        <Input
                          value={entry.username}
                          disabled={isSubmitting || isSaved}
                          onChange={(e) =>
                            updateEntry(entry.localId, { username: e.target.value })
                          }
                          placeholder={t.auth.login.usernamePlaceholder}
                        />
                        {entry.statusMessage ? (
                          <p
                            className={`mt-1 text-[11px] font-medium ${
                              isSaved ? 'text-primary' : 'text-danger'
                            }`}
                          >
                            {entry.statusMessage}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-3 py-3">
                        <Input
                          type="email"
                          value={entry.email}
                          disabled={isSubmitting || isSaved}
                          onChange={(e) => updateEntry(entry.localId, { email: e.target.value })}
                          placeholder={t.users.formEmailPlaceholder}
                        />
                      </td>
                      <td className="px-3 py-3">
                        {useDefaultCreds ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1.5 text-xs font-medium text-primary">
                            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">{roleName}</span>
                          </span>
                        ) : (
                          <Select
                            value={entry.idRole}
                            disabled={isSubmitting || isSaved || isLoadingRoles}
                            onChange={(val) => updateEntry(entry.localId, { idRole: val })}
                            isSearchable
                            isLoading={isLoadingRoles}
                            placeholder={t.users.formRolePlaceholder}
                            options={roleOptions}
                          />
                        )}
                      </td>
                      <td className="px-3 py-3">
                        {isSaved ? (
                          <Badge variant="tertiary">
                            <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                            Simpan
                          </Badge>
                        ) : entry.status === 'error' ? (
                          <Badge variant="secondary">
                            <XCircle className="mr-1 h-3 w-3" aria-hidden="true" />
                            Lengkapi
                          </Badge>
                        ) : (
                          <Badge variant="neutral">Draf</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => setDetailEntryId(entry.localId)}
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Detail</span>
                          </Button>
                          {entries.length > 1 && !isSaved ? (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={isSubmitting}
                              aria-label="Hapus Baris"
                              onClick={() => handleRemoveEntry(entry.localId)}
                            >
                              <Trash2 className="h-4 w-4 text-danger" aria-hidden="true" />
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <Modal
        isOpen={Boolean(detailEntry)}
        title={
          detailEntry
            ? `Detail User${detailEntry.username.trim() ? ` — @${detailEntry.username.trim()}` : ''}`
            : 'Detail User'
        }
        size="md"
        onClose={() => setDetailEntryId(null)}
      >
        {detailEntry ? (
          (() => {
            const isSaved = detailEntry.status === 'saved';
            const effectiveRoleId = useDefaultCreds ? defaultRoleId : detailEntry.idRole;
            const selectedRole = roles.find((r) => r.id === effectiveRoleId);
            const roleName = selectedRole?.name.trim().toLowerCase() ?? '';
            const roleIsAdmin = Boolean(selectedRole?.isAdmin) || roleName === 'admin';
            const showQuotaConfig =
              saasMode &&
              actorIsActualSuperAdmin &&
              Boolean(roleName) &&
              roleName !== 'superadmin' &&
              roleIsAdmin;

            return (
              <div className="space-y-4">
                {!useDefaultCreds ? (
                  <div className="space-y-4">
                    <div className="rounded-xl border border-border bg-surface/40 p-3">
                      <Checkbox
                        id="detail-user-send-random-email"
                        checked={detailEntry.sendRandomPasswordEmail}
                        disabled={isSubmitting || isSaved}
                        onChange={(e) =>
                          updateEntry(detailEntry.localId, {
                            sendRandomPasswordEmail: e.target.checked,
                          })
                        }
                        label="Kirim password acak langsung ke email"
                      />
                      <p className="mt-1 pl-6 text-xs text-neutral/65">
                        Email wajib diisi di tabel jika opsi ini aktif. Jika pengiriman gagal, password default di bawah akan digunakan.
                      </p>
                    </div>

                    <FormField
                      id="detail-user-password"
                      label={
                        detailEntry.sendRandomPasswordEmail
                          ? 'Password Default (Cadangan Jika Gagal Email)'
                          : t.users.formPassword
                      }
                      required
                    >
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <Input
                            id="detail-user-password"
                            type={detailEntry.showPassword ? 'text' : 'password'}
                            value={detailEntry.password}
                            disabled={isSubmitting || isSaved}
                            onChange={(e) =>
                              updateEntry(detailEntry.localId, { password: e.target.value })
                            }
                            placeholder="Minimal 6 karakter"
                            className="pr-10"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateEntry(detailEntry.localId, {
                                showPassword: !detailEntry.showPassword,
                              })
                            }
                            aria-label={
                              detailEntry.showPassword
                                ? t.auth.login.hidePassword
                                : t.auth.login.showPassword
                            }
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-neutral/55 hover:bg-surface hover:text-neutral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                          >
                            {detailEntry.showPassword ? (
                              <EyeOff className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isSubmitting || isSaved}
                          onClick={() =>
                            updateEntry(detailEntry.localId, {
                              password: generateRandomPassword(),
                              showPassword: true,
                            })
                          }
                          className="h-11 shrink-0"
                        >
                          <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Acak</span>
                        </Button>
                      </div>
                    </FormField>
                  </div>
                ) : (
                  <AlertBanner
                    variant="info"
                    message="Role dan Password menggunakan pengaturan Default di bagian atas halaman."
                  />
                )}

                {showQuotaConfig ? (
                  <div className="space-y-4 rounded-xl border border-border bg-surface/50 p-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-neutral">
                          {t.users.quotaFieldLabel}
                        </span>
                        <Switch
                          checked={detailEntry.isUnlimitedQuota}
                          onChange={(checked) =>
                            updateEntry(detailEntry.localId, { isUnlimitedQuota: checked })
                          }
                          label={t.users.quotaUnlimited}
                          disabled={isSubmitting || isSaved}
                        />
                      </div>
                      {!detailEntry.isUnlimitedQuota ? (
                        <Input
                          type="number"
                          min={0}
                          value={detailEntry.userQuotaInput}
                          onChange={(e) =>
                            updateEntry(detailEntry.localId, { userQuotaInput: e.target.value })
                          }
                          disabled={isSubmitting || isSaved}
                        />
                      ) : null}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-neutral">
                          {t.users.empQuotaFieldLabel}
                        </span>
                        <Switch
                          checked={detailEntry.isUnlimitedEmpQuota}
                          onChange={(checked) =>
                            updateEntry(detailEntry.localId, { isUnlimitedEmpQuota: checked })
                          }
                          label={t.users.quotaUnlimited}
                          disabled={isSubmitting || isSaved}
                        />
                      </div>
                      {!detailEntry.isUnlimitedEmpQuota ? (
                        <Input
                          type="number"
                          min={0}
                          value={detailEntry.empQuotaInput}
                          onChange={(e) =>
                            updateEntry(detailEntry.localId, { empQuotaInput: e.target.value })
                          }
                          disabled={isSubmitting || isSaved}
                        />
                      ) : null}
                    </div>
                  </div>
                ) : null}

                <div className="flex justify-end pt-2">
                  <Button type="button" variant="primary" onClick={() => setDetailEntryId(null)}>
                    Selesai
                  </Button>
                </div>
              </div>
            );
          })()
        ) : null}
      </Modal>
    </DashboardLayout>
  );
}
