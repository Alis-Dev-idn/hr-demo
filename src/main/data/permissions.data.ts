export enum PermissionMenuCode {
  MENU_PEGAWAI = 100,
  MENU_USERS = 200,
  MENU_PAYROLL = 300,
  MENU_ABSENSI = 400,
  MENU_SETTING = 500,
  MENU_PERFORMANCE = 700,
  MENU_REPORT = 800,
  MENU_ESS = 900,
}

export enum PermissionSubMenuCode {
  // 100 - Kepegawaian
  MENU_LIST_PEGAWAI = 101,
  MENU_STRUKTUR_ORGANISASI = 102,
  MENU_KONTRAK_MUTASI = 103,
  MENU_DOKUMEN_PEGAWAI = 104,
  MENU_ONBOARDING_OFFBOARDING = 105,
  MENU_STRUKTUR_SEMUA_DEPARTEMEN = 106,
  MENU_KENAIKAN_JABATAN = 107,

  // 200 - Manajemen User & Akses
  MENU_LIST_USERS = 201,
  MENU_ROLE_PERMISSION = 202,
  MENU_AUDIT_LOG = 203,
  MENU_ADMIN_QUOTA = 204,
  MENU_DATA_DUMP = 205,

  // 300 - Payroll
  MENU_PROSES_PAYROLL = 301,
  MENU_SLIP_GAJI = 302,
  MENU_KOMPONEN_GAJI = 303,
  MENU_PAJAK_BPJS = 304,
  MENU_REIMBURSEMENT = 305,
  MENU_THR_BONUS = 306,
  MENU_APPROVAL_PAYROLL = 307,
  MENU_SPPD = 308,

  // 400 - Absensi, Shift & Cuti
  MENU_LOG_ABSENSI = 401,
  MENU_SHIFT_JADWAL = 402,
  MENU_CUTI_IZIN = 403,
  MENU_LEMBUR = 404,
  MENU_KUOTA_CUTI = 405,
  MENU_KALENDER_LIBUR = 406,
  MENU_SHIFT_SAYA = 407,
  MENU_ABSENSI_MANDIRI = 409,

  // 500 - Pengaturan
  MENU_PROFIL_PERUSAHAAN = 501,
  MENU_ATURAN_SISTEM = 502,
  MENU_MASTER_DATA = 503,
  MENU_BRANDING_TEMA = 504,
  MENU_PENGATURAN_APPROVAL = 505,

  // 700 - Kinerja & Pelatihan
  MENU_KPI_OKR = 701,
  MENU_APPRAISAL = 702,
  MENU_TRAINING = 703,

  // 800 - Laporan & Analitik
  MENU_LAPORAN_PEGAWAI = 801,
  MENU_LAPORAN_ABSENSI = 802,
  MENU_LAPORAN_PAYROLL = 803,
  MENU_DASHBOARD_PERUSAHAAN = 804,

  // 900 - Portal Pegawai (ESS)
  MENU_ESS_PROFIL = 901,
}

export enum PermissionActionCode {
  CREATE = 'CREATE',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  IMPORT = 'IMPORT',
  EXPORT = 'EXPORT',
  MANUAL = 'MANUAL',
  SUPERVISOR = 'SUPERVISOR',
  VIEW_ALL = 'VIEW_ALL',
  VIEW_SUBORDINATES = 'VIEW_SUBORDINATES',
}

export interface SubmenuCapabilityItem {
  action: PermissionActionCode;
  label: string;
  description: string;
}

export const SUBMENU_CAPABILITIES: Partial<Record<number, SubmenuCapabilityItem[]>> = {
  [PermissionSubMenuCode.MENU_LIST_PEGAWAI]: [
    {
      action: PermissionActionCode.IMPORT,
      label: 'Import Excel Pegawai',
      description: 'Unggah & impor massal data pegawai dari file Excel',
    },
    {
      action: PermissionActionCode.EXPORT,
      label: 'Export Excel Pegawai',
      description: 'Unduh daftar pegawai ke format Excel',
    },
  ],
  [PermissionSubMenuCode.MENU_SLIP_GAJI]: [
    {
      action: PermissionActionCode.VIEW_ALL,
      label: 'Lihat Slip Semua Pegawai',
      description: 'Melihat slip gaji seluruh pegawai dalam satu perusahaan/tenant',
    },
    {
      action: PermissionActionCode.VIEW_SUBORDINATES,
      label: 'Lihat Slip Bawahan',
      description: 'Melihat slip gaji diri sendiri dan bawahan di bawahnya (mis. Ketua Tim)',
    },
  ],
  [PermissionSubMenuCode.MENU_PROSES_PAYROLL]: [
    {
      action: PermissionActionCode.IMPORT,
      label: 'Import Payroll Excel',
      description: 'Impor proses payroll & slip gaji dari file Excel',
    },
    {
      action: PermissionActionCode.EXPORT,
      label: 'Export Excel Payroll',
      description: 'Unduh rincian proses payroll ke Excel',
    },
    {
      action: PermissionActionCode.SUPERVISOR,
      label: 'Penanggung Jawab Slip Gaji',
      description: 'Menentukan penanggung jawab / supervisor pada slip gaji proses payroll',
    },
  ],
  [PermissionSubMenuCode.MENU_LOG_ABSENSI]: [
    {
      action: PermissionActionCode.IMPORT,
      label: 'Import Excel Absensi',
      description: 'Unggah & impor massal log absensi dari Excel',
    },
    {
      action: PermissionActionCode.MANUAL,
      label: 'Catat Absensi Manual',
      description: 'Tambah log absensi pegawai secara manual',
    },
  ],
  [PermissionSubMenuCode.MENU_LAPORAN_PEGAWAI]: [
    {
      action: PermissionActionCode.EXPORT,
      label: 'Export Laporan Pegawai',
      description: 'Unduh laporan pegawai ke Excel',
    },
  ],
  [PermissionSubMenuCode.MENU_LAPORAN_ABSENSI]: [
    {
      action: PermissionActionCode.EXPORT,
      label: 'Export Laporan Absensi',
      description: 'Unduh laporan absensi ke Excel/PDF',
    },
  ],
  [PermissionSubMenuCode.MENU_LAPORAN_PAYROLL]: [
    {
      action: PermissionActionCode.EXPORT,
      label: 'Export Laporan Payroll',
      description: 'Unduh laporan payroll tahunan ke Excel',
    },
  ],
};

export type PermissionResourceType = 'menu' | 'submenu';

export interface PermissionCatalogItem {
  code: PermissionMenuCode | PermissionSubMenuCode;
  name: string;
  type: PermissionResourceType;
  parentCode?: PermissionMenuCode;
  actions: PermissionActionCode[];
}

export const ALL_CRUD_ACTIONS: PermissionActionCode[] = [
  PermissionActionCode.CREATE,
  PermissionActionCode.READ,
  PermissionActionCode.UPDATE,
  PermissionActionCode.DELETE,
];

const READ_ONLY_ACTIONS: PermissionActionCode[] = [PermissionActionCode.READ];
const READ_UPDATE_ACTIONS: PermissionActionCode[] = [
  PermissionActionCode.READ,
  PermissionActionCode.UPDATE,
];

/**
 * Katalog definisi menu, submenu, dan aksi yang didukung oleh sistem.
 * Disinkronkan dengan katalog permission pada backend (`hr-backend`).
 */
export const PERMISSION_CATALOG: PermissionCatalogItem[] = [
  // 100 - Kepegawaian
  {
    code: PermissionMenuCode.MENU_PEGAWAI,
    name: 'MENU_PEGAWAI',
    type: 'menu',
    actions: READ_ONLY_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_LIST_PEGAWAI,
    name: 'MENU_LIST_PEGAWAI',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PEGAWAI,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_STRUKTUR_ORGANISASI,
    name: 'MENU_STRUKTUR_ORGANISASI',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PEGAWAI,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_KONTRAK_MUTASI,
    name: 'MENU_KONTRAK_MUTASI',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PEGAWAI,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_DOKUMEN_PEGAWAI,
    name: 'MENU_DOKUMEN_PEGAWAI',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PEGAWAI,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_ONBOARDING_OFFBOARDING,
    name: 'MENU_ONBOARDING_OFFBOARDING',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PEGAWAI,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_STRUKTUR_SEMUA_DEPARTEMEN,
    name: 'MENU_STRUKTUR_SEMUA_DEPARTEMEN',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PEGAWAI,
    actions: READ_ONLY_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_KENAIKAN_JABATAN,
    name: 'MENU_KENAIKAN_JABATAN',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PEGAWAI,
    actions: ALL_CRUD_ACTIONS,
  },

  // 200 - Manajemen User & Akses
  {
    code: PermissionMenuCode.MENU_USERS,
    name: 'MENU_USERS',
    type: 'menu',
    actions: READ_ONLY_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_LIST_USERS,
    name: 'MENU_LIST_USERS',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_USERS,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_ROLE_PERMISSION,
    name: 'MENU_ROLE_PERMISSION',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_USERS,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_AUDIT_LOG,
    name: 'MENU_AUDIT_LOG',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_USERS,
    actions: READ_ONLY_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_ADMIN_QUOTA,
    name: 'MENU_ADMIN_QUOTA',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_USERS,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_DATA_DUMP,
    name: 'MENU_DATA_DUMP',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_USERS,
    actions: READ_ONLY_ACTIONS,
  },

  // 300 - Payroll
  {
    code: PermissionMenuCode.MENU_PAYROLL,
    name: 'MENU_PAYROLL',
    type: 'menu',
    actions: READ_ONLY_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_PROSES_PAYROLL,
    name: 'MENU_PROSES_PAYROLL',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PAYROLL,
    actions: [
      ...ALL_CRUD_ACTIONS,
      PermissionActionCode.IMPORT,
      PermissionActionCode.EXPORT,
      PermissionActionCode.SUPERVISOR,
    ],
  },
  {
    code: PermissionSubMenuCode.MENU_SLIP_GAJI,
    name: 'MENU_SLIP_GAJI',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PAYROLL,
    actions: [
      PermissionActionCode.CREATE,
      PermissionActionCode.READ,
      PermissionActionCode.DELETE,
      PermissionActionCode.VIEW_ALL,
      PermissionActionCode.VIEW_SUBORDINATES,
    ],
  },
  {
    code: PermissionSubMenuCode.MENU_KOMPONEN_GAJI,
    name: 'MENU_KOMPONEN_GAJI',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PAYROLL,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_PAJAK_BPJS,
    name: 'MENU_PAJAK_BPJS',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PAYROLL,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_REIMBURSEMENT,
    name: 'MENU_REIMBURSEMENT',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PAYROLL,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_THR_BONUS,
    name: 'MENU_THR_BONUS',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PAYROLL,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_APPROVAL_PAYROLL,
    name: 'MENU_APPROVAL_PAYROLL',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PAYROLL,
    actions: READ_UPDATE_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_SPPD,
    name: 'MENU_SPPD',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PAYROLL,
    actions: ALL_CRUD_ACTIONS,
  },

  // 400 - Absensi, Shift & Cuti
  {
    code: PermissionMenuCode.MENU_ABSENSI,
    name: 'MENU_ABSENSI',
    type: 'menu',
    actions: READ_ONLY_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_LOG_ABSENSI,
    name: 'MENU_LOG_ABSENSI',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_ABSENSI,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_SHIFT_JADWAL,
    name: 'MENU_SHIFT_JADWAL',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_ABSENSI,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_CUTI_IZIN,
    name: 'MENU_CUTI_IZIN',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_ABSENSI,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_LEMBUR,
    name: 'MENU_LEMBUR',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_ABSENSI,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_KUOTA_CUTI,
    name: 'MENU_KUOTA_CUTI',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_ABSENSI,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_KALENDER_LIBUR,
    name: 'MENU_KALENDER_LIBUR',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_ABSENSI,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_SHIFT_SAYA,
    name: 'MENU_SHIFT_SAYA',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_ABSENSI,
    actions: READ_ONLY_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_ABSENSI_MANDIRI,
    name: 'MENU_ABSENSI_MANDIRI',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_ABSENSI,
    actions: READ_ONLY_ACTIONS,
  },

  // 500 - Pengaturan
  {
    code: PermissionMenuCode.MENU_SETTING,
    name: 'MENU_SETTING',
    type: 'menu',
    actions: READ_ONLY_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_PROFIL_PERUSAHAAN,
    name: 'MENU_PROFIL_PERUSAHAAN',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_SETTING,
    actions: READ_UPDATE_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_ATURAN_SISTEM,
    name: 'MENU_ATURAN_SISTEM',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_SETTING,
    actions: READ_UPDATE_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_MASTER_DATA,
    name: 'MENU_MASTER_DATA',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_SETTING,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_BRANDING_TEMA,
    name: 'MENU_BRANDING_TEMA',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_SETTING,
    actions: READ_UPDATE_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_PENGATURAN_APPROVAL,
    name: 'MENU_PENGATURAN_APPROVAL',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_SETTING,
    actions: READ_UPDATE_ACTIONS,
  },

  // 700 - Kinerja & Pelatihan
  {
    code: PermissionMenuCode.MENU_PERFORMANCE,
    name: 'MENU_PERFORMANCE',
    type: 'menu',
    actions: READ_ONLY_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_KPI_OKR,
    name: 'MENU_KPI_OKR',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PERFORMANCE,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_APPRAISAL,
    name: 'MENU_APPRAISAL',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PERFORMANCE,
    actions: ALL_CRUD_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_TRAINING,
    name: 'MENU_TRAINING',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_PERFORMANCE,
    actions: ALL_CRUD_ACTIONS,
  },

  // 800 - Laporan & Analitik
  {
    code: PermissionMenuCode.MENU_REPORT,
    name: 'MENU_REPORT',
    type: 'menu',
    actions: READ_ONLY_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_LAPORAN_PEGAWAI,
    name: 'MENU_LAPORAN_PEGAWAI',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_REPORT,
    actions: READ_ONLY_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_LAPORAN_ABSENSI,
    name: 'MENU_LAPORAN_ABSENSI',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_REPORT,
    actions: READ_ONLY_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_LAPORAN_PAYROLL,
    name: 'MENU_LAPORAN_PAYROLL',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_REPORT,
    actions: READ_ONLY_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_DASHBOARD_PERUSAHAAN,
    name: 'MENU_DASHBOARD_PERUSAHAAN',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_REPORT,
    actions: READ_ONLY_ACTIONS,
  },

  // 900 - Portal Pegawai (ESS)
  {
    code: PermissionMenuCode.MENU_ESS,
    name: 'MENU_ESS',
    type: 'menu',
    actions: READ_ONLY_ACTIONS,
  },
  {
    code: PermissionSubMenuCode.MENU_ESS_PROFIL,
    name: 'MENU_ESS_PROFIL',
    type: 'submenu',
    parentCode: PermissionMenuCode.MENU_ESS,
    actions: READ_UPDATE_ACTIONS,
  },
];
