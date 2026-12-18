import { useCallback, useEffect, useState } from 'react';
import { Input, Select, type SelectOption } from '../../components/atoms';
import { FormField } from '../../components/molecules';
import { SettingsPageShell } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import { CompanyLogoGallery } from '../../features/settings/CompanyLogoGallery';
import {
  getCompanyProfileApi,
  listRegionsApi,
  upsertCompanyProfileApi,
} from '../../features/settings/settings.api';
import type {
  CompanyLogoItemDto,
  MasterRegionDto,
} from '../../features/settings/settings.schema';
import { hasPermission } from '../../lib/rbac';
import { useUnsavedChanges } from '../../lib/unsaved-changes';
import { useSettingsForm } from '../../lib/use-settings-form';

function toOptions(items: MasterRegionDto[], placeholder: string): SelectOption[] {
  return [
    { value: '', label: placeholder },
    ...items.map((item) => ({ value: item.code, label: item.name })),
  ];
}

export function CompanyProfilePage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_PROFIL_PERUSAHAAN, PermissionActionCode.UPDATE);

  const [companyName, setCompanyName] = useState('');
  const [companyCode, setCompanyCode] = useState('');
  const [industry, setIndustry] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [provinceCode, setProvinceCode] = useState('');
  const [provinceName, setProvinceName] = useState('');
  const [regencyCode, setRegencyCode] = useState('');
  const [regencyName, setRegencyName] = useState('');
  const [districtCode, setDistrictCode] = useState('');
  const [districtName, setDistrictName] = useState('');
  const [villageCode, setVillageCode] = useState('');
  const [villageName, setVillageName] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [taxId, setTaxId] = useState('');
  const [website, setWebsite] = useState('');
  const [logos, setLogos] = useState<CompanyLogoItemDto[]>([]);

  const [provinces, setProvinces] = useState<MasterRegionDto[]>([]);
  const [regencies, setRegencies] = useState<MasterRegionDto[]>([]);
  const [districts, setDistricts] = useState<MasterRegionDto[]>([]);
  const [villages, setVillages] = useState<MasterRegionDto[]>([]);

  const loadRegionChildren = useCallback(
    async (
      level: 'province' | 'regency' | 'district' | 'village',
      parentCode?: string
    ): Promise<MasterRegionDto[]> => {
      if (level !== 'province' && !parentCode) return [];
      try {
        return await listRegionsApi({ level, parentCode });
      } catch {
        return [];
      }
    },
    []
  );

  const refreshRegionBase = useCallback(async () => {
    const provList = await loadRegionChildren('province');
    setProvinces(provList);
  }, [loadRegionChildren]);

  useEffect(() => {
    void refreshRegionBase();
  }, [refreshRegionBase]);

  const { isLoading, isSaving, isDirty, setIsDirty, feedback, handleSubmit } = useSettingsForm({
    pageTitle: t.hrMod.companyTitle,
    loadFn: getCompanyProfileApi,
    onLoaded: (data) => {
      setCompanyName(data.companyName ?? '');
      setCompanyCode(data.companyCode ?? '');
      setIndustry(data.industry ?? '');
      setEmail(data.email ?? '');
      setPhone(data.phone ?? '');
      setAddress(data.address ?? '');
      setProvinceCode(data.provinceCode ?? '');
      setProvinceName(data.provinceName ?? '');
      setRegencyCode(data.regencyCode ?? '');
      setRegencyName(data.regencyName ?? '');
      setDistrictCode(data.districtCode ?? '');
      setDistrictName(data.districtName ?? '');
      setVillageCode(data.villageCode ?? '');
      setVillageName(data.villageName ?? '');
      setPostalCode(data.postalCode ?? '');
      setTaxId(data.taxId ?? '');
      setWebsite(data.website ?? '');
      setLogos(data.logos ?? []);

      if (data.provinceCode) {
        void loadRegionChildren('regency', data.provinceCode).then(setRegencies);
      }
      if (data.regencyCode) {
        void loadRegionChildren('district', data.regencyCode).then(setDistricts);
      }
      if (data.districtCode) {
        void loadRegionChildren('village', data.districtCode).then(setVillages);
      }
    },
    saveFn: () =>
      upsertCompanyProfileApi({
        companyName: companyName.trim(),
        companyCode: companyCode.trim() || undefined,
        industry: industry.trim() || undefined,
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        provinceCode: provinceCode || undefined,
        provinceName: provinceName || undefined,
        regencyCode: regencyCode || undefined,
        regencyName: regencyName || undefined,
        districtCode: districtCode || undefined,
        districtName: districtName || undefined,
        villageCode: villageCode || undefined,
        villageName: villageName || undefined,
        postalCode: postalCode.trim() || undefined,
        taxId: taxId.trim() || undefined,
        website: website.trim() || undefined,
      }),
    savedMessage: t.hrMod.companySaved,
  });

  useUnsavedChanges(isDirty);

  const handleProvinceChange = (nextCode: string) => {
    const selected = provinces.find((p) => p.code === nextCode);
    setProvinceCode(nextCode);
    setProvinceName(selected?.name ?? '');
    setRegencyCode('');
    setRegencyName('');
    setDistrictCode('');
    setDistrictName('');
    setVillageCode('');
    setVillageName('');
    setPostalCode('');
    setRegencies([]);
    setDistricts([]);
    setVillages([]);
    if (nextCode) {
      void loadRegionChildren('regency', nextCode).then(setRegencies);
    }
  };

  const handleRegencyChange = (nextCode: string) => {
    const selected = regencies.find((r) => r.code === nextCode);
    setRegencyCode(nextCode);
    setRegencyName(selected?.name ?? '');
    setDistrictCode('');
    setDistrictName('');
    setVillageCode('');
    setVillageName('');
    setPostalCode('');
    setDistricts([]);
    setVillages([]);
    if (nextCode) {
      void loadRegionChildren('district', nextCode).then(setDistricts);
    }
  };

  const handleDistrictChange = (nextCode: string) => {
    const selected = districts.find((d) => d.code === nextCode);
    setDistrictCode(nextCode);
    setDistrictName(selected?.name ?? '');
    setVillageCode('');
    setVillageName('');
    setPostalCode('');
    setVillages([]);
    if (nextCode) {
      void loadRegionChildren('village', nextCode).then(setVillages);
    }
  };

  const handleVillageChange = (nextCode: string) => {
    const selected = villages.find((v) => v.code === nextCode);
    setVillageCode(nextCode);
    setVillageName(selected?.name ?? '');
    if (selected?.postalCode) {
      setPostalCode(selected.postalCode);
    }
  };

  return (
    <SettingsPageShell
      user={user}
      onLogout={logout}
      title={t.hrMod.companyTitle}
      subtitle={t.hrMod.companySubtitle}
      formId="company-profile-form"
      canUpdate={canUpdate}
      isLoading={isLoading}
      isSaving={isSaving}
      feedback={feedback}
      onSubmit={handleSubmit}
      onDirty={() => setIsDirty(true)}
      footer={
        !isLoading ? <CompanyLogoGallery logos={logos} canUpdate={canUpdate} onUpdated={setLogos} /> : null
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField id="comp-name" label={t.hrMod.companyName} required>
          <Input id="comp-name" value={companyName} onChange={(e) => setCompanyName(e.target.value)} required disabled={!canUpdate} />
        </FormField>
        <FormField id="comp-code" label={t.hrMod.companyCode}>
          <Input id="comp-code" value={companyCode} onChange={(e) => setCompanyCode(e.target.value)} disabled={!canUpdate} />
        </FormField>
        <FormField id="comp-ind" label={t.hrMod.industry}>
          <Input id="comp-ind" value={industry} onChange={(e) => setIndustry(e.target.value)} disabled={!canUpdate} />
        </FormField>
        <FormField id="comp-tax" label={t.hrMod.taxId}>
          <Input id="comp-tax" value={taxId} onChange={(e) => setTaxId(e.target.value)} disabled={!canUpdate} />
        </FormField>
        <FormField id="comp-email" label="Email">
          <Input id="comp-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={!canUpdate} />
        </FormField>
        <FormField id="comp-phone" label={t.hrMod.phone}>
          <Input id="comp-phone" value={phone} onChange={(e) => setPhone(e.target.value)} disabled={!canUpdate} />
        </FormField>
      </div>

      <FormField id="comp-web" label={t.hrMod.website}>
        <Input id="comp-web" value={website} onChange={(e) => setWebsite(e.target.value)} disabled={!canUpdate} />
      </FormField>

      <div className="rounded-lg border border-border-subtle bg-surface-subtle/40 p-4 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-text-primary">Wilayah & Kode Pos</h3>
          <p className="text-xs text-text-muted">Data wilayah Indonesia (dikelola melalui menu Master Data)</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField id="comp-province" label="Provinsi">
            <Select
              id="comp-province"
              value={provinceCode}
              onChange={(val) => handleProvinceChange(val)}
              options={toOptions(provinces, '-- Pilih Provinsi --')}
              disabled={!canUpdate}
              isSearchable
            />
          </FormField>
          <FormField id="comp-regency" label="Kabupaten / Kota">
            <Select
              id="comp-regency"
              value={regencyCode}
              onChange={(val) => handleRegencyChange(val)}
              options={toOptions(regencies, '-- Pilih Kabupaten / Kota --')}
              disabled={!canUpdate || !provinceCode}
              isSearchable
            />
          </FormField>
          <FormField id="comp-district" label="Kecamatan">
            <Select
              id="comp-district"
              value={districtCode}
              onChange={(val) => handleDistrictChange(val)}
              options={toOptions(districts, '-- Pilih Kecamatan --')}
              disabled={!canUpdate || !regencyCode}
              isSearchable
            />
          </FormField>
          <FormField id="comp-village" label="Desa / Kelurahan">
            <Select
              id="comp-village"
              value={villageCode}
              onChange={(val) => handleVillageChange(val)}
              options={toOptions(villages, '-- Pilih Desa / Kelurahan --')}
              disabled={!canUpdate || !districtCode}
              isSearchable
            />
          </FormField>
          <FormField id="comp-postal" label="Kode Pos">
            <Input
              id="comp-postal"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              placeholder="Otomatis terisi dari desa/kelurahan"
              disabled={!canUpdate}
            />
          </FormField>
        </div>

        <FormField id="comp-addr" label="Alamat Lengkap (Jalan / Gedung / RT-RW)">
          <Input id="comp-addr" value={address} onChange={(e) => setAddress(e.target.value)} disabled={!canUpdate} />
        </FormField>
      </div>
    </SettingsPageShell>
  );
}
