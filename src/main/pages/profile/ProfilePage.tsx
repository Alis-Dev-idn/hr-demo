import { AlertTriangle, Briefcase, Camera, KeyRound, UserCircle } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Card, Input } from '../../components/atoms';
import { ActionMenu, AlertBanner, FormField, InfoTooltip, PageHeader, QuotaMeter } from '../../components/molecules';
import { AvatarCropModal, ConfirmDialog, PromotionReminderCard } from '../../components/organisms';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import {
  getMyPromotionsApi,
  type PromotionItemDto,
} from '../../features/promotions/promotions.api';
import { deactivateMeApi, updateMeApi, uploadMyAvatarApi } from '../../features/users/users.api';
import { createProfilePasswordSchema } from '../../features/users/users.schema';
import { extractApiErrorMessage } from '../../lib/error';
import { hasPermission, isStandaloneMode, isSuperAdmin } from '../../lib/rbac';
import { notify } from '../../lib/toast';
import { useUnsavedChanges } from '../../lib/unsaved-changes';

export function ProfilePage() {
  const { t } = useI18n();
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const canSeeMyEmpProfile = hasPermission(
    user,
    PermissionSubMenuCode.MENU_ESS_PROFIL,
    PermissionActionCode.READ
  );

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdErrors, setPwdErrors] = useState<Record<string, string>>({});
  const [pwdFeedback, setPwdFeedback] = useState<{
    variant: 'success' | 'error';
    message: string;
  } | null>(null);
  const [isSavingPwd, setIsSavingPwd] = useState(false);

  const [isDeactivateOpen, setIsDeactivateOpen] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [myPromotions, setMyPromotions] = useState<PromotionItemDto[]>([]);

  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const [cropFile, setCropFile] = useState<File | null>(null);

  const isPwdDirty = Boolean(currentPassword || newPassword || confirmPassword);
  useUnsavedChanges(isPwdDirty);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const handleAvatarFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type.toLowerCase())) {
      notify.error('Foto profil hanya boleh berupa gambar (PNG, JPG, WebP).');
      return;
    }
    setCropFile(file);
  };

  const handleConfirmAvatar = async (compressedBlob: Blob) => {
    setIsUploadingAvatar(true);
    const toastId = notify.loading('Mengunggah foto profil...');
    try {
      await uploadMyAvatarApi(compressedBlob);
      await refreshUser();
      setCropFile(null);
      notify.update(toastId, 'success', 'Foto profil berhasil diperbarui.');
    } catch (error) {
      notify.update(
        toastId,
        'error',
        extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      );
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  useEffect(() => {
    document.title = t.profile.pageTitle;
  }, [t.profile.pageTitle]);

  useEffect(() => {
    void getMyPromotionsApi()
      .then((res) => setMyPromotions(res.items.filter((x) => x.status === 'active')))
      .catch(() => setMyPromotions([]));
  }, []);

  const handleSavePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPwdErrors({});
    setPwdFeedback(null);

    const parsed = createProfilePasswordSchema(t).safeParse({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!next[key]) next[key] = issue.message;
      }
      setPwdErrors(next);
      return;
    }

    setIsSavingPwd(true);
    try {
      await updateMeApi({
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPwdFeedback({ variant: 'success', message: t.profile.passwordUpdated });
    } catch (error) {
      setPwdFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsSavingPwd(false);
    }
  };

  const handleDeactivateSelf = async () => {
    setIsDeactivating(true);
    try {
      await deactivateMeApi();
      await logout();
    } finally {
      setIsDeactivating(false);
      setIsDeactivateOpen(false);
    }
  };

  return (
    <DashboardLayout user={user} onLogout={logout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={t.profile.title}
          subtitle={t.profile.subtitle}
          action={
            canSeeMyEmpProfile ? (
              <ActionMenu
                alwaysMenu
                size="md"
                triggerVariant="ghost"
                items={[
                  {
                    key: 'my-employee-profile',
                    label: 'Informasi Detail',
                    icon: <Briefcase className="h-4 w-4" aria-hidden="true" />,
                    onClick: () => navigate('/profile/employee'),
                  },
                ]}
              />
            ) : undefined
          }
        />

        {/* Identity Summary Card */}
        <Card padding="lg" className="animate-card-enter">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-primary/10 font-display text-lg font-bold uppercase text-primary">
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.username}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    user?.username.slice(0, 2) ?? <UserCircle className="h-7 w-7" />
                  )}
                </div>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  title="Ubah Foto Profil"
                  aria-label="Ubah Foto Profil"
                  className="absolute -bottom-1.5 -right-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full border border-border bg-white text-primary shadow-sm transition-colors hover:bg-surface"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-neutral">@{user?.username}</h2>
                <p className="text-sm text-neutral/65">{user?.email ?? t.users.noEmail}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {user?.roles.map((role) => (
                <Badge key={role} variant="secondary">
                  {role}
                </Badge>
              ))}
              <Badge variant="tertiary">
                <span className="h-1.5 w-1.5 rounded-full bg-tertiary" aria-hidden="true" />
                {t.dashboard.statusOnline}
              </Badge>
            </div>
          </div>
        </Card>

        {!isStandaloneMode(user) && !isSuperAdmin(user) && (user?.quotaInfo || user?.employeeQuotaInfo) ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {user?.quotaInfo ? (
              <QuotaMeter quotaInfo={user.quotaInfo} variant="banner" className="animate-card-enter" />
            ) : null}
            {user?.employeeQuotaInfo ? (
              <QuotaMeter
                quotaInfo={user.employeeQuotaInfo}
                variant="banner"
                title={t.users.empQuotaTitle}
                hint={t.users.empQuotaActiveOnlyHint}
                fullMessage={t.users.empQuotaFull}
                exceededMessage={t.users.empQuotaExceeded}
                className="animate-card-enter"
              />
            ) : null}
          </div>
        ) : null}

          {/* Password Security Form */}
          <Card padding="lg" className="animate-card-enter space-y-4">
            <div className="flex items-center gap-1.5">
              <h3 className="font-display text-base font-bold text-neutral">
                {t.profile.passwordTitle}
              </h3>
              <InfoTooltip content={t.profile.passwordDesc} />
            </div>

            {pwdFeedback ? (
              <AlertBanner variant={pwdFeedback.variant} message={pwdFeedback.message} />
            ) : null}

            <form onSubmit={handleSavePassword} className="space-y-4" noValidate>
              <FormField
                id="profile-current-pwd"
                label={t.profile.currentPassword}
                required
                error={pwdErrors.currentPassword}
              >
                <Input
                  id="profile-current-pwd"
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  hasError={Boolean(pwdErrors.currentPassword)}
                  disabled={isSavingPwd}
                />
              </FormField>

              <FormField
                id="profile-new-pwd"
                label={t.profile.newPassword}
                required
                error={pwdErrors.newPassword}
              >
                <Input
                  id="profile-new-pwd"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  hasError={Boolean(pwdErrors.newPassword)}
                  disabled={isSavingPwd}
                />
              </FormField>

              <FormField
                id="profile-confirm-pwd"
                label={t.profile.confirmPassword}
                required
                error={pwdErrors.confirmPassword}
              >
                <Input
                  id="profile-confirm-pwd"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  hasError={Boolean(pwdErrors.confirmPassword)}
                  disabled={isSavingPwd}
                />
              </FormField>

              <div className="pt-2">
                <Button type="submit" isLoading={isSavingPwd} loadingText={t.common.saving}>
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>{t.profile.savePassword}</span>
                </Button>
              </div>
            </form>
          </Card>

        {myPromotions.length > 0 ? (
          <PromotionReminderCard
            title="Pengingat Kenaikan Jabatan Saya"
            items={myPromotions}
            showEmployeeName={false}
          />
        ) : null}

        {/* Danger Zone */}
        <Card padding="lg" className="border-danger/30 bg-danger/5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-1.5">
              <h3 className="font-display text-base font-bold text-danger">
                {t.profile.dangerTitle}
              </h3>
              <InfoTooltip content={t.profile.dangerDesc} />
            </div>
            <Button variant="danger" onClick={() => setIsDeactivateOpen(true)}>
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              <span>{t.profile.deactivateSelf}</span>
            </Button>
          </div>
        </Card>
      </div>

      <AvatarCropModal
        isOpen={Boolean(cropFile)}
        imageFile={cropFile}
        isUploading={isUploadingAvatar}
        onClose={() => setCropFile(null)}
        onConfirm={handleConfirmAvatar}
      />

      <ConfirmDialog
        isOpen={isDeactivateOpen}
        variant="danger"
        icon={<AlertTriangle className="h-5 w-5" aria-hidden="true" />}
        title={t.profile.deactivateConfirmTitle}
        description={t.profile.deactivateConfirmDesc}
        confirmLabel={t.profile.deactivateSelf}
        cancelLabel={t.common.cancel}
        isLoading={isDeactivating}
        onConfirm={handleDeactivateSelf}
        onCancel={() => setIsDeactivateOpen(false)}
      />
    </DashboardLayout>
  );
}
