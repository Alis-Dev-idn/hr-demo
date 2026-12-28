import { Palette, RotateCcw, Save, Sparkles, Trash2, Upload } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { BrandLogo, Button, Card, Input } from '../../components/atoms';
import { ActionMenu, ColorPickerField, FormField, PageHeader, Tabs } from '../../components/molecules';
import { DashboardLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { useAuth } from '../../features/auth/auth.context';
import { DEFAULT_BRANDING, useBranding } from '../../features/settings/branding.context';
import {
  uploadAppBrandingLogoApi,
  upsertAppBrandingApi,
  type AppBrandingDto,
} from '../../features/settings/settings.api';
import {
  resetMyThemeApi,
  updateMyThemeApi,
  uploadMyThemeLogoApi,
  type UserThemePreferencesDto,
} from '../../features/users/users.api';
import { extractApiErrorMessage } from '../../lib/error';
import { isActualSuperAdmin, isAdminOrSuperAdmin, isStandaloneMode } from '../../lib/rbac';
import { notify } from '../../lib/toast';

type ColorKey =
  | 'primaryColor'
  | 'primaryHoverColor'
  | 'secondaryColor'
  | 'tertiaryColor'
  | 'surfaceColor';

const PRESET_THEMES: Array<{
  name: string;
  colors: Pick<UserThemePreferencesDto, ColorKey>;
}> = [
  {
    name: 'Hijau Korporat',
    colors: {
      primaryColor: '#155e3b',
      primaryHoverColor: '#10492e',
      secondaryColor: '#d97706',
      tertiaryColor: '#10b981',
      surfaceColor: '#edf4f0',
    },
  },
  {
    name: 'Biru Samudra',
    colors: {
      primaryColor: '#1d4ed8',
      primaryHoverColor: '#1e40af',
      secondaryColor: '#f59e0b',
      tertiaryColor: '#0ea5e9',
      surfaceColor: '#eff6ff',
    },
  },
  {
    name: 'Indigo Modern',
    colors: {
      primaryColor: '#4338ca',
      primaryHoverColor: '#3730a3',
      secondaryColor: '#ec4899',
      tertiaryColor: '#8b5cf6',
      surfaceColor: '#eef2ff',
    },
  },
  {
    name: 'Teal Tenang',
    colors: {
      primaryColor: '#0f766e',
      primaryHoverColor: '#115e59',
      secondaryColor: '#f97316',
      tertiaryColor: '#14b8a6',
      surfaceColor: '#f0fdfa',
    },
  },
];

export function BrandingSettingsPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { branding, globalBranding, userTheme, setBranding, setUserTheme } = useBranding();

  const canManageGlobalBranding =
    isActualSuperAdmin(user) ||
    (isStandaloneMode(user) &&
      (user?.roles ?? []).some((r) => /^(admin|superadmin)$/i.test(r.trim())));

  const [scopeTab, setScopeTab] = useState<'global' | 'personal'>(
    canManageGlobalBranding ? 'global' : 'personal'
  );
  const activeScope = canManageGlobalBranding ? scopeTab : 'personal';

  const [globalForm, setGlobalForm] = useState<AppBrandingDto>(globalBranding);
  const [personalForm, setPersonalForm] = useState<UserThemePreferencesDto>({
    appName: userTheme?.appName ?? '',
    logoUrl: userTheme?.logoUrl ?? null,
    primaryColor: branding.primaryColor,
    primaryHoverColor: branding.primaryHoverColor,
    secondaryColor: branding.secondaryColor,
    tertiaryColor: branding.tertiaryColor,
    surfaceColor: branding.surfaceColor,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [pendingLogoFile, setPendingLogoFile] = useState<File | null>(null);
  const [pendingLogoPreviewUrl, setPendingLogoPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (pendingLogoPreviewUrl) {
        URL.revokeObjectURL(pendingLogoPreviewUrl);
      }
    };
  }, [pendingLogoPreviewUrl]);

  const clearPendingLogo = () => {
    if (pendingLogoPreviewUrl) {
      URL.revokeObjectURL(pendingLogoPreviewUrl);
    }
    setPendingLogoFile(null);
    setPendingLogoPreviewUrl(null);
  };

  useEffect(() => {
    setGlobalForm(globalBranding);
  }, [globalBranding]);

  useEffect(() => {
    setPersonalForm({
      appName: userTheme?.appName ?? '',
      logoUrl: userTheme?.logoUrl ?? null,
      primaryColor: branding.primaryColor,
      primaryHoverColor: branding.primaryHoverColor,
      secondaryColor: branding.secondaryColor,
      tertiaryColor: branding.tertiaryColor,
      surfaceColor: branding.surfaceColor,
    });
  }, [branding, userTheme]);

  useEffect(() => {
    document.title = `${t.nav.settingsBranding} | ${branding.appName || 'UpaJiwa'}`;
  }, [t.nav.settingsBranding, branding.appName]);

  const handleLogout = async () => {
    await logout();
    void navigate('/login', { replace: true });
  };

  const handleLogoSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (pendingLogoPreviewUrl) {
      URL.revokeObjectURL(pendingLogoPreviewUrl);
    }
    setPendingLogoFile(file);
    setPendingLogoPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      if (activeScope === 'global') {
        if (!globalForm.appName.trim()) {
          notify.error('Nama aplikasi wajib diisi.');
          return;
        }
        let nextLogoUrl = globalForm.logoUrl;
        if (pendingLogoFile) {
          const uploaded = await uploadAppBrandingLogoApi(pendingLogoFile);
          nextLogoUrl = uploaded.logoUrl;
        }
        const saved = await upsertAppBrandingApi({
          ...globalForm,
          logoUrl: nextLogoUrl,
          appName: globalForm.appName.trim(),
        });
        setGlobalForm(saved);
        setBranding(saved);
        clearPendingLogo();
        notify.success('Branding & tema default aplikasi berhasil disimpan.');
      } else {
        let nextLogoUrl = personalForm.logoUrl?.trim() || null;
        if (pendingLogoFile) {
          const uploaded = await uploadMyThemeLogoApi(pendingLogoFile);
          nextLogoUrl = uploaded.logoUrl;
        }
        const saved = await updateMyThemeApi({
          ...personalForm,
          appName: personalForm.appName?.trim() || null,
          logoUrl: nextLogoUrl,
        });
        setUserTheme(saved);
        clearPendingLogo();
        notify.success('Brand & tema tampilan pribadi Anda berhasil disimpan.');
      }
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    setIsSaving(true);
    try {
      clearPendingLogo();
      if (activeScope === 'global') {
        const saved = await upsertAppBrandingApi(DEFAULT_BRANDING);
        setGlobalForm(saved);
        setBranding(saved);
        notify.success('Branding & warna tema default dikembalikan ke bawaan.');
      } else {
        await resetMyThemeApi();
        setUserTheme(null);
        notify.success('Brand & tema pribadi dikembalikan ke default aplikasi.');
      }
    } catch (err) {
      notify.error(extractApiErrorMessage(err, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSaving(false);
    }
  };

  const applyPreset = (colors: Pick<UserThemePreferencesDto, ColorKey>) => {
    if (activeScope === 'global') {
      setGlobalForm((p) => ({ ...p, ...colors }));
    } else {
      setPersonalForm((p) => ({ ...p, ...colors }));
    }
  };

  const updateColor = (key: ColorKey, nextColor: string) => {
    if (activeScope === 'global') {
      setGlobalForm((p) => ({ ...p, [key]: nextColor }));
    } else {
      setPersonalForm((p) => ({ ...p, [key]: nextColor }));
    }
  };

  const colorFields: Array<{ key: ColorKey; label: string; desc: string }> = [
    {
      key: 'primaryColor',
      label: 'Warna Utama (Primary)',
      desc: 'Sidebar, Topbar pill, tombol utama, & aksen fokus',
    },
    {
      key: 'primaryHoverColor',
      label: 'Warna Hover Utama',
      desc: 'Warna saat tombol utama diarahkan kursor',
    },
    {
      key: 'secondaryColor',
      label: 'Warna Aksen (Secondary)',
      desc: 'Badge peringatan & tombol aksi sekunder',
    },
    {
      key: 'tertiaryColor',
      label: 'Warna Sukses/Tersier',
      desc: 'Indikator sukses & badge aktif',
    },
    {
      key: 'surfaceColor',
      label: 'Warna Latar (Surface)',
      desc: 'Latar belakang halaman utama aplikasi',
    },
  ];

  const activeColors = activeScope === 'global' ? globalForm : personalForm;
  const previewAppName =
    activeScope === 'global'
      ? globalForm.appName?.trim() || 'UpaJiwa'
      : personalForm.appName?.trim() || globalBranding.appName || 'UpaJiwa';
  const previewLogoUrl =
    pendingLogoPreviewUrl ||
    (activeScope === 'global'
      ? globalForm.logoUrl
      : personalForm.logoUrl || globalBranding.logoUrl);

  if (user && !isAdminOrSuperAdmin(user)) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <DashboardLayout user={user} onLogout={handleLogout}>
      <div className="w-full space-y-6">
        <PageHeader
          title={t.nav.settingsBranding}
          subtitle={
            canManageGlobalBranding
              ? 'Kelola branding & tema default seluruh aplikasi atau sesuaikan brand dan warna pribadi akun Anda.'
              : 'Sesuaikan nama brand, ikon/logo, dan palet warna tampilan aplikasi untuk akun Anda (juga digunakan pada header export).'
          }
          action={
            <ActionMenu
              alwaysMenu
              size="md"
              triggerVariant="ghost"
              items={[
                {
                  key: 'save',
                  label: 'Simpan',
                  icon: <Save className="h-4 w-4" aria-hidden="true" />,
                  isLoading: isSaving,
                  disabled: isSaving,
                  onClick: () => {
                    const form = document.getElementById('branding-settings-form') as HTMLFormElement | null;
                    form?.requestSubmit();
                  },
                },
                {
                  key: 'reset',
                  label: activeScope === 'global' ? 'Reset Default' : 'Pakai Default',
                  icon: <RotateCcw className="h-4 w-4" aria-hidden="true" />,
                  disabled: isSaving,
                  onClick: () => void handleReset(),
                  hidden: !(activeScope === 'global' || userTheme),
                },
              ]}
            />
          }
        />

        {canManageGlobalBranding ? (
          <Tabs
            items={[
              { id: 'global', label: 'Branding Default (Global)' },
              { id: 'personal', label: 'Brand & Tema Pribadi Saya' },
            ]}
            activeId={scopeTab}
            onChange={(id) => {
              clearPendingLogo();
              setScopeTab(id as 'global' | 'personal');
            }}
          />
        ) : null}

        <Card padding="md" className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h2 className="font-display text-sm font-bold text-neutral">Preset Cepat</h2>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PRESET_THEMES.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => applyPreset(preset.colors)}
                className="flex items-center justify-between rounded-xl border border-border bg-surface/50 p-3 text-left transition-all hover:border-primary/50 hover:shadow-xs"
              >
                <span className="text-xs font-semibold text-neutral">{preset.name}</span>
                <span className="flex items-center gap-1">
                  <span
                    className="h-4 w-4 rounded-full border border-white shadow-xs"
                    style={{ backgroundColor: preset.colors.primaryColor }}
                  />
                  <span
                    className="h-4 w-4 rounded-full border border-white shadow-xs"
                    style={{ backgroundColor: preset.colors.secondaryColor }}
                  />
                  <span
                    className="h-4 w-4 rounded-full border border-white shadow-xs"
                    style={{ backgroundColor: preset.colors.tertiaryColor }}
                  />
                </span>
              </button>
            ))}
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card padding="md" className="lg:col-span-2">
            <form id="branding-settings-form" onSubmit={(e) => void handleSave(e)} className="space-y-5">
              {activeScope === 'global' ? (
                <FormField
                  id="brand-app-name"
                  label="Nama Aplikasi Default (Web & Header Title)"
                  hint="Nama ini tampil sebagai default di Sidebar, Login, dan judul tab browser."
                  required
                >
                  <Input
                    id="brand-app-name"
                    value={globalForm.appName}
                    onChange={(e) => setGlobalForm((p) => ({ ...p, appName: e.target.value }))}
                    placeholder="Contoh: HR Portal Nusantara"
                  />
                </FormField>
              ) : (
                <FormField
                  id="personal-brand-name"
                  label="Nama Brand / Aplikasi Pribadi"
                  hint="Kosongkan untuk mengikuti nama default global aplikasi."
                >
                  <Input
                    id="personal-brand-name"
                    value={personalForm.appName ?? ''}
                    onChange={(e) => setPersonalForm((p) => ({ ...p, appName: e.target.value }))}
                    placeholder={globalBranding.appName || 'UpaJiwa'}
                  />
                </FormField>
              )}

              <div className="space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral/70">
                  {activeScope === 'global' ? 'Logo Aplikasi Default' : 'Icon / Logo Brand Pribadi'}
                </label>
                <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-surface/50 p-4">
                  <div className="inline-flex min-h-14 max-w-[220px] items-center justify-center overflow-hidden rounded-xl bg-primary px-3 py-2">
                    <BrandLogo size="md" tone="on-primary" src={previewLogoUrl} />
                  </div>
                  <div className="space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      className="hidden"
                      onChange={handleLogoSelect}
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <Upload className="h-4 w-4" />
                        <span>Pilih Logo</span>
                      </Button>
                      {pendingLogoFile ? (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={clearPendingLogo}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Batal</span>
                        </Button>
                      ) : activeScope === 'personal' && personalForm.logoUrl ? (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setPersonalForm((p) => ({ ...p, logoUrl: null }))}
                        >
                          <Trash2 className="h-4 w-4" />
                          <span>Pakai Logo Default</span>
                        </Button>
                      ) : null}
                    </div>
                    <p className="text-xs text-neutral/65">
                      {pendingLogoFile
                        ? `Logo dipilih: ${pendingLogoFile.name} (klik Simpan di atas untuk menerapkan).`
                        : 'Format PNG, JPG, WebP, atau SVG.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 border-t border-border pt-4">
                <div className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-primary" />
                  <h3 className="font-display text-sm font-bold text-neutral">
                    Palet Warna Tema
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {colorFields.map((cf) => (
                    <ColorPickerField
                      key={cf.key}
                      id={`color-${activeScope}-${cf.key}`}
                      label={cf.label}
                      description={cf.desc}
                      value={activeColors[cf.key]}
                      onChange={(nextColor) => updateColor(cf.key, nextColor)}
                    />
                  ))}
                </div>
              </div>

            </form>
          </Card>

          <Card padding="md" className="space-y-4 self-start">
            <h3 className="font-display text-sm font-bold text-neutral">Pratinjau Langsung</h3>
            <div
              className="space-y-3 rounded-2xl border border-border p-4"
              style={{ backgroundColor: activeColors.surfaceColor }}
            >
              <div
                className="flex items-center justify-between rounded-xl px-4 py-3 text-white"
                style={{ backgroundColor: activeColors.primaryColor }}
              >
                <div className="flex items-center gap-2.5">
                  <BrandLogo
                    size="sm"
                    src={previewLogoUrl}
                    className="rounded-lg bg-white/95 p-0.5"
                  />
                  <span className="font-display text-sm font-bold">{previewAppName}</span>
                </div>
                <span
                  className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white"
                  style={{ backgroundColor: activeColors.secondaryColor }}
                >
                  Aksen
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <span
                  className="rounded-xl px-3 py-1.5 text-xs font-semibold text-white"
                  style={{ backgroundColor: activeColors.primaryColor }}
                >
                  Tombol Utama
                </span>
                <span
                  className="rounded-xl px-3 py-1.5 text-xs font-semibold text-white"
                  style={{ backgroundColor: activeColors.tertiaryColor }}
                >
                  Badge Aktif
                </span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
