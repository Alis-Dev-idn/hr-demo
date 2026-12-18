import type { EmployeeProfilePayloadFields } from '../../data/types/employee.types';

export interface EmployeeExtFormState {
  nikKtp: string;
  gender: '' | 'male' | 'female';
  birthPlace: string;
  birthDate: string;
  gradeId: string;
  rankGrade: string;
  educationLevel: string;
  educationMajor: string;
  motherName: string;
  bloodType: string;
  street: string;
  rt: string;
  rw: string;
  provinceCode: string;
  provinceName: string;
  regencyCode: string;
  regencyName: string;
  districtCode: string;
  villageCode: string;
  village: string;
  district: string;
  postalCode: string;
  contractDate: string;
  honorDate: string;
  capegDate: string;
  permanentDate: string;
  bankAccountNumber: string;
  maritalTaxStatus: string;
}

export const INITIAL_EMPLOYEE_EXT: EmployeeExtFormState = {
  nikKtp: '',
  gender: '',
  birthPlace: '',
  birthDate: '',
  gradeId: '',
  rankGrade: '',
  educationLevel: '',
  educationMajor: '',
  motherName: '',
  bloodType: '',
  street: '',
  rt: '',
  rw: '',
  provinceCode: '',
  provinceName: '',
  regencyCode: '',
  regencyName: '',
  districtCode: '',
  villageCode: '',
  village: '',
  district: '',
  postalCode: '',
  contractDate: '',
  honorDate: '',
  capegDate: '',
  permanentDate: '',
  bankAccountNumber: '',
  maritalTaxStatus: '',
};

export function buildEmployeeExtendedPayload(
  ext: EmployeeExtFormState,
): EmployeeProfilePayloadFields {
  return {
    nikKtp: ext.nikKtp.trim() || undefined,
    gender: ext.gender || null,
    birthPlace: ext.birthPlace.trim() || undefined,
    birthDate: ext.birthDate || null,
    gradeId: ext.gradeId || null,
    rankGrade: ext.rankGrade.trim() || undefined,
    educationLevel: ext.educationLevel.trim() || undefined,
    educationMajor: ext.educationMajor.trim() || undefined,
    motherName: ext.motherName.trim() || undefined,
    bloodType: ext.bloodType.trim() || undefined,
    addressDetail: {
      street: ext.street.trim() || undefined,
      rt: ext.rt.trim() || undefined,
      rw: ext.rw.trim() || undefined,
      provinceCode: ext.provinceCode.trim() || undefined,
      provinceName: ext.provinceName.trim() || undefined,
      regencyCode: ext.regencyCode.trim() || undefined,
      regencyName: ext.regencyName.trim() || undefined,
      districtCode: ext.districtCode.trim() || undefined,
      villageCode: ext.villageCode.trim() || undefined,
      village: ext.village.trim() || undefined,
      district: ext.district.trim() || undefined,
      postalCode: ext.postalCode.trim() || undefined,
    },
    contractDate: ext.contractDate || null,
    honorDate: ext.honorDate || null,
    capegDate: ext.capegDate || null,
    permanentDate: ext.permanentDate || null,
    bankAccountNumber: ext.bankAccountNumber.trim() || undefined,
    maritalTaxStatus: ext.maritalTaxStatus.trim() || undefined,
  };
}
