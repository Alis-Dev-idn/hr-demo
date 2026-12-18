import { useEffect, useState } from 'react';
import { Input, Select, type SelectOption } from '../atoms';
import { FormField } from './FormField';
import { listRegionsApi } from '../../features/settings/settings.api';
import type { MasterRegionDto } from '../../features/settings/settings.schema';

export interface RegionAddressValue {
  provinceCode: string;
  provinceName: string;
  regencyCode: string;
  regencyName: string;
  districtCode: string;
  district: string;
  villageCode: string;
  village: string;
  postalCode: string;
}

interface RegionAddressFieldsProps {
  value: RegionAddressValue;
  onChange: (next: RegionAddressValue) => void;
  disabled?: boolean;
  idPrefix?: string;
}

function toRegionOptions(items: MasterRegionDto[], placeholder: string): SelectOption[] {
  return [
    { value: '', label: placeholder },
    ...items.map((item) => ({ value: item.code, label: item.name })),
  ];
}

export function RegionAddressFields({
  value,
  onChange,
  disabled = false,
  idPrefix = 'region',
}: RegionAddressFieldsProps) {
  const [provinces, setProvinces] = useState<MasterRegionDto[]>([]);
  const [regencies, setRegencies] = useState<MasterRegionDto[]>([]);
  const [districts, setDistricts] = useState<MasterRegionDto[]>([]);
  const [villages, setVillages] = useState<MasterRegionDto[]>([]);

  useEffect(() => {
    void listRegionsApi({ level: 'province' }).then(setProvinces).catch(() => {});
  }, []);

  useEffect(() => {
    if (!value.provinceCode) {
      setRegencies([]);
      return;
    }
    void listRegionsApi({ level: 'regency', parentCode: value.provinceCode })
      .then(setRegencies)
      .catch(() => setRegencies([]));
  }, [value.provinceCode]);

  useEffect(() => {
    if (!value.regencyCode) {
      setDistricts([]);
      return;
    }
    void listRegionsApi({ level: 'district', parentCode: value.regencyCode })
      .then(setDistricts)
      .catch(() => setDistricts([]));
  }, [value.regencyCode]);

  useEffect(() => {
    if (!value.districtCode) {
      setVillages([]);
      return;
    }
    void listRegionsApi({ level: 'village', parentCode: value.districtCode })
      .then(setVillages)
      .catch(() => setVillages([]));
  }, [value.districtCode]);

  const handleProvinceChange = (code: string) => {
    const selected = provinces.find((p) => p.code === code);
    onChange({
      provinceCode: code,
      provinceName: selected?.name ?? '',
      regencyCode: '',
      regencyName: '',
      districtCode: '',
      district: '',
      villageCode: '',
      village: '',
      postalCode: '',
    });
  };

  const handleRegencyChange = (code: string) => {
    const selected = regencies.find((r) => r.code === code);
    onChange({
      ...value,
      regencyCode: code,
      regencyName: selected?.name ?? '',
      districtCode: '',
      district: '',
      villageCode: '',
      village: '',
      postalCode: '',
    });
  };

  const handleDistrictChange = (code: string) => {
    const selected = districts.find((d) => d.code === code);
    onChange({
      ...value,
      districtCode: code,
      district: selected?.name ?? '',
      villageCode: '',
      village: '',
      postalCode: '',
    });
  };

  const handleVillageChange = (code: string) => {
    const selected = villages.find((v) => v.code === code);
    onChange({
      ...value,
      villageCode: code,
      village: selected?.name ?? '',
      postalCode: selected?.postalCode ?? value.postalCode,
    });
  };

  return (
    <>
      <FormField id={`${idPrefix}-province`} label="Provinsi">
        <Select
          id={`${idPrefix}-province`}
          value={value.provinceCode}
          onChange={handleProvinceChange}
          options={toRegionOptions(provinces, '-- Pilih Provinsi --')}
          isSearchable
          disabled={disabled}
        />
      </FormField>
      <FormField id={`${idPrefix}-regency`} label="Kabupaten / Kota">
        <Select
          id={`${idPrefix}-regency`}
          value={value.regencyCode}
          onChange={handleRegencyChange}
          options={toRegionOptions(regencies, '-- Pilih Kabupaten / Kota --')}
          isSearchable
          disabled={disabled || !value.provinceCode}
        />
      </FormField>
      <FormField id={`${idPrefix}-district`} label="Kecamatan">
        <Select
          id={`${idPrefix}-district`}
          value={value.districtCode}
          onChange={handleDistrictChange}
          options={toRegionOptions(districts, '-- Pilih Kecamatan --')}
          isSearchable
          disabled={disabled || !value.regencyCode}
        />
      </FormField>
      <FormField id={`${idPrefix}-village`} label="Desa / Kelurahan">
        <Select
          id={`${idPrefix}-village`}
          value={value.villageCode}
          onChange={handleVillageChange}
          options={toRegionOptions(villages, '-- Pilih Desa / Kelurahan --')}
          isSearchable
          disabled={disabled || !value.districtCode}
        />
      </FormField>
      <FormField id={`${idPrefix}-postal`} label="Kode Pos">
        <Input
          id={`${idPrefix}-postal`}
          value={value.postalCode}
          onChange={(e) => onChange({ ...value, postalCode: e.target.value })}
          placeholder="Otomatis terisi dari desa/kelurahan"
          disabled={disabled}
        />
      </FormField>
    </>
  );
}
