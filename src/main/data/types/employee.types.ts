import type {
  EmployeeAddressDetail,
  EmploymentStatus,
} from '../../features/employees/employees.schema';

export interface EmployeeProfilePayloadFields {
  gradeId?: string | null;
  nikKtp?: string;
  gender?: 'male' | 'female' | null;
  birthPlace?: string;
  birthDate?: string | null;
  rankGrade?: string;
  gradeIsNew?: boolean;
  educationLevel?: string;
  educationMajor?: string;
  motherName?: string;
  bloodType?: string;
  addressDetail?: EmployeeAddressDetail;
  contractDate?: string | null;
  honorDate?: string | null;
  capegDate?: string | null;
  permanentDate?: string | null;
  bankAccountNumber?: string;
  maritalTaxStatus?: string;
}

export interface EmployeeImportPreviewRow {
  rowNumber: number;
  employeeNumber: string;
  fullName: string;
  email?: string;
  phone?: string;
  departmentName?: string;
  departmentIsNew: boolean;
  positionName?: string;
  positionIsNew: boolean;
  locationName?: string;
  locationIsNew: boolean;
  joinDate: string;
  workTenureMonths?: number | null;
  employmentStatus: EmploymentStatus;
  nikKtp?: string;
  gender?: 'male' | 'female' | null;
  birthPlace?: string;
  birthDate?: string;
  rankGrade?: string;
  gradeIsNew?: boolean;
  educationLevel?: string;
  educationMajor?: string;
  motherName?: string;
  bloodType?: string;
  addressDetail?: EmployeeAddressDetail;
  contractDate?: string;
  honorDate?: string;
  capegDate?: string;
  permanentDate?: string;
  bankAccountNumber?: string;
  maritalTaxStatus?: string;
  warnings: string[];
}

export interface EmployeeImportPreviewResponse {
  sheetName: string;
  totalRows: number;
  missingMasters: {
    departments: string[];
    positions: string[];
    locations: string[];
    grades?: string[];
  };
  rows: EmployeeImportPreviewRow[];
}

export interface CreatedAccountInfo {
  employeeNumber: string;
  fullName: string;
  username: string;
  email: string | null;
  password: string;
  roleName: string;
}

export interface EmployeeImportApplyResponse {
  total: number;
  created: number;
  updated: number;
  accountsCreated: number;
  createdAccounts?: CreatedAccountInfo[];
  mastersCreated: number;
  failed: number;
  errors: { rowNumber: number; fullName: string; reason: string }[];
}
