import { PERMISSION_CATALOG } from '../data/permissions.data';
import type { DemoAny, DemoDatabase } from './demoStore';

function buildFullPermissions(): DemoAny[] {
  return PERMISSION_CATALOG.map((item) => ({
    permissionId: `perm-${item.code}`,
    code: item.code,
    name: item.name,
    actions: [...item.actions],
  }));
}

function buildPermissionsForCodes(
  entries: Array<{ code: number; actions: string[] }>,
): DemoAny[] {
  const byCode = new Map(PERMISSION_CATALOG.map((p) => [p.code, p]));
  return entries
    .map((e): DemoAny | null => {
      const master = byCode.get(e.code);
      if (!master) return null;
      return {
        permissionId: `perm-${e.code}`,
        code: e.code,
        name: master.name,
        actions: e.actions,
      };
    })
    .filter((item): item is DemoAny => item !== null);
}

export function createDemoSeedData(): DemoDatabase {
  const now = Date.now();
  const todayDate = new Date();
  const yyyy = todayDate.getFullYear();
  const mm = String(todayDate.getMonth() + 1).padStart(2, '0');
  const dd = String(todayDate.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  const dayOffsetStr = (deltaDays: number) => {
    const d = new Date(todayDate);
    d.setDate(d.getDate() + deltaDays);
    return d.toISOString().slice(0, 10);
  };

  const fullPerms = buildFullPermissions();
  const hrPerms = buildPermissionsForCodes([
    { code: 100, actions: ['READ'] },
    { code: 101, actions: ['READ', 'CREATE', 'UPDATE', 'EXPORT'] },
    { code: 102, actions: ['READ', 'CREATE', 'UPDATE'] },
    { code: 103, actions: ['READ', 'CREATE', 'UPDATE'] },
    { code: 104, actions: ['READ'] },
    { code: 105, actions: ['READ', 'CREATE', 'UPDATE'] },
    { code: 300, actions: ['READ'] },
    { code: 301, actions: ['READ', 'CREATE', 'UPDATE', 'SUPERVISOR', 'EXPORT'] },
    { code: 302, actions: ['READ', 'EXPORT'] },
    { code: 303, actions: ['READ', 'CREATE', 'UPDATE'] },
    { code: 304, actions: ['READ', 'UPDATE'] },
    { code: 305, actions: ['READ', 'CREATE', 'UPDATE'] },
    { code: 306, actions: ['READ', 'CREATE', 'UPDATE'] },
    { code: 307, actions: ['READ', 'UPDATE'] },
    { code: 308, actions: ['READ', 'CREATE', 'UPDATE'] },
    { code: 400, actions: ['READ'] },
    { code: 401, actions: ['READ', 'CREATE', 'UPDATE', 'EXPORT'] },
    { code: 402, actions: ['READ', 'CREATE', 'UPDATE'] },
    { code: 403, actions: ['READ', 'CREATE', 'UPDATE'] },
    { code: 404, actions: ['READ', 'CREATE', 'UPDATE'] },
    { code: 405, actions: ['READ', 'CREATE', 'UPDATE'] },
    { code: 406, actions: ['READ', 'CREATE', 'UPDATE'] },
    { code: 407, actions: ['READ'] },
    { code: 409, actions: ['READ', 'CREATE'] },
    { code: 500, actions: ['READ'] },
    { code: 501, actions: ['READ', 'UPDATE'] },
    { code: 502, actions: ['READ', 'CREATE', 'UPDATE'] },
    { code: 800, actions: ['READ'] },
    { code: 801, actions: ['READ', 'EXPORT'] },
    { code: 802, actions: ['READ', 'EXPORT'] },
    { code: 803, actions: ['READ', 'EXPORT'] },
    { code: 900, actions: ['READ'] },
    { code: 901, actions: ['READ', 'UPDATE'] },
    { code: 905, actions: ['READ'] },
  ]);

  const supervisorPerms = buildPermissionsForCodes([
    { code: 100, actions: ['READ'] },
    { code: 101, actions: ['READ'] },
    { code: 104, actions: ['READ'] },
    { code: 300, actions: ['READ'] },
    { code: 302, actions: ['READ', 'EXPORT'] },
    { code: 305, actions: ['READ', 'CREATE'] },
    { code: 308, actions: ['READ', 'CREATE'] },
    { code: 400, actions: ['READ'] },
    { code: 401, actions: ['READ', 'CREATE'] },
    { code: 402, actions: ['READ'] },
    { code: 403, actions: ['READ', 'CREATE'] },
    { code: 404, actions: ['READ', 'CREATE'] },
    { code: 406, actions: ['READ'] },
    { code: 407, actions: ['READ'] },
    { code: 409, actions: ['READ', 'CREATE'] },
    { code: 800, actions: ['READ'] },
    { code: 802, actions: ['READ'] },
    { code: 900, actions: ['READ'] },
    { code: 901, actions: ['READ', 'UPDATE'] },
    { code: 905, actions: ['READ'] },
  ]);

  const staffPerms = buildPermissionsForCodes([
    { code: 300, actions: ['READ'] },
    { code: 302, actions: ['READ', 'EXPORT'] },
    { code: 305, actions: ['READ', 'CREATE'] },
    { code: 308, actions: ['READ', 'CREATE'] },
    { code: 400, actions: ['READ'] },
    { code: 401, actions: ['READ', 'CREATE'] },
    { code: 402, actions: ['READ'] },
    { code: 403, actions: ['READ', 'CREATE'] },
    { code: 404, actions: ['READ', 'CREATE'] },
    { code: 406, actions: ['READ'] },
    { code: 407, actions: ['READ'] },
    { code: 409, actions: ['READ', 'CREATE'] },
    { code: 900, actions: ['READ'] },
    { code: 901, actions: ['READ', 'UPDATE'] },
  ]);

  const roles = [
    {
      id: 'role-admin',
      name: 'Admin',
      sortOrder: 1,
      isAdmin: true,
      isTemplate: false,
      ownerId: null,
      permission: fullPerms,
      createdAt: now - 86400000 * 60,
      updatedAt: now,
    },
    {
      id: 'role-hr',
      name: 'HR Manager',
      sortOrder: 2,
      isAdmin: false,
      isTemplate: false,
      ownerId: null,
      permission: hrPerms,
      createdAt: now - 86400000 * 50,
      updatedAt: now,
    },
    {
      id: 'role-supervisor',
      name: 'Supervisor',
      sortOrder: 3,
      isAdmin: false,
      isTemplate: false,
      ownerId: null,
      permission: supervisorPerms,
      createdAt: now - 86400000 * 40,
      updatedAt: now,
    },
    {
      id: 'role-staff',
      name: 'Pegawai',
      sortOrder: 4,
      isAdmin: false,
      isTemplate: false,
      ownerId: null,
      permission: staffPerms,
      createdAt: now - 86400000 * 30,
      updatedAt: now,
    },
  ];

  const users = [
    {
      idUser: 'u-admin',
      idRole: 'role-admin',
      username: 'admin',
      email: 'admin@nusantarahr.demo',
      isActive: true,
      isSystemDefault: true,
      customPermissions: [],
      createdAt: now - 86400000 * 60,
    },
    {
      idUser: 'u-hr',
      idRole: 'role-hr',
      username: 'hr.manager',
      email: 'siti.rahmawati@nusantarahr.demo',
      isActive: true,
      isSystemDefault: false,
      customPermissions: [],
      createdAt: now - 86400000 * 45,
    },
    {
      idUser: 'u-spv',
      idRole: 'role-supervisor',
      username: 'supervisor',
      email: 'hendra.wijaya@nusantarahr.demo',
      isActive: true,
      isSystemDefault: false,
      customPermissions: [],
      createdAt: now - 86400000 * 40,
    },
    {
      idUser: 'u-budi',
      idRole: 'role-staff',
      username: 'budi.santoso',
      email: 'budi.santoso@nusantarahr.demo',
      isActive: true,
      isSystemDefault: false,
      customPermissions: [],
      createdAt: now - 86400000 * 30,
    },
    {
      idUser: 'u-dewi',
      idRole: 'role-staff',
      username: 'dewi.lestari',
      email: 'dewi.lestari@nusantarahr.demo',
      isActive: true,
      isSystemDefault: false,
      customPermissions: [],
      createdAt: now - 86400000 * 25,
    },
    {
      idUser: 'u-andi',
      idRole: 'role-staff',
      username: 'andi.pratama',
      email: 'andi.pratama@nusantarahr.demo',
      isActive: true,
      isSystemDefault: false,
      customPermissions: [],
      createdAt: now - 86400000 * 20,
    },
  ];

  const departments = [
    { _id: 'dept-it', code: 'DPN0000001', name: 'IT & Engineering', description: 'Pengembangan aplikasi & infrastruktur', isActive: true },
    { _id: 'dept-hr', code: 'DPN0000002', name: 'Human Resources & GA', description: 'Pengelolaan SDM, payroll, dan umum', isActive: true },
    { _id: 'dept-fin', code: 'DPN0000003', name: 'Finance & Accounting', description: 'Keuangan, akuntansi, dan perpajakan', isActive: true },
    { _id: 'dept-ops', code: 'DPN0000004', name: 'Operations', description: 'Operasional lapangan & layanan pelanggan', isActive: true },
  ];

  const grades = [
    { _id: 'grd-1', code: 'GOL0000001', name: 'Golongan I (Junior)', description: 'Staf pemula 0–2 tahun', departmentIds: [], positionIds: [], isActive: true },
    { _id: 'grd-2', code: 'GOL0000002', name: 'Golongan II (Middle)', description: 'Staf berpengalaman 2–5 tahun', departmentIds: [], positionIds: [], isActive: true },
    { _id: 'grd-3', code: 'GOL0000003', name: 'Golongan III (Senior)', description: 'Senior / Lead / Supervisor', departmentIds: [], positionIds: [], isActive: true },
    { _id: 'grd-4', code: 'GOL0000004', name: 'Golongan IV (Managerial)', description: 'Manager & Head of Department', departmentIds: [], positionIds: [], isActive: true },
  ];

  const positions = [
    { _id: 'pos-swe', code: 'JBT0000001', name: 'Software Engineer', departmentId: 'dept-it', gradeId: 'grd-2', defaultRoleId: 'role-staff', isActive: true },
    { _id: 'pos-uiux', code: 'JBT0000002', name: 'UI/UX Designer', departmentId: 'dept-it', gradeId: 'grd-2', defaultRoleId: 'role-staff', isActive: true },
    { _id: 'pos-eng-spv', code: 'JBT0000003', name: 'Engineering Supervisor', departmentId: 'dept-it', gradeId: 'grd-3', defaultRoleId: 'role-supervisor', isActive: true },
    { _id: 'pos-hr-mgr', code: 'JBT0000004', name: 'HR Manager', departmentId: 'dept-hr', gradeId: 'grd-4', defaultRoleId: 'role-hr', isActive: true },
    { _id: 'pos-fin', code: 'JBT0000005', name: 'Finance Specialist', departmentId: 'dept-fin', gradeId: 'grd-2', defaultRoleId: 'role-staff', isActive: true },
    { _id: 'pos-ops', code: 'JBT0000006', name: 'Operations Staff', departmentId: 'dept-ops', gradeId: 'grd-1', defaultRoleId: 'role-staff', isActive: true },
  ];

  const locations = [
    {
      _id: 'loc-jkt',
      code: 'LKS0000001',
      name: 'Kantor Pusat Jakarta',
      address: 'Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan',
      latitude: -6.2246,
      longitude: 106.8097,
      radiusMeters: 200,
      departmentIds: [],
      positionIds: [],
      isActive: true,
    },
    {
      _id: 'loc-bdg',
      code: 'LKS0000002',
      name: 'Kantor Cabang Bandung',
      address: 'Jl. Asia Afrika No. 112, Bandung',
      latitude: -6.9218,
      longitude: 107.6109,
      radiusMeters: 150,
      departmentIds: ['dept-it', 'dept-ops'],
      positionIds: [],
      isActive: true,
    },
  ];

  const locRef = (l: DemoAny | undefined) =>
    l
      ? {
          id: l._id,
          name: l.name,
          code: l.code,
          latitude: l.latitude,
          longitude: l.longitude,
          radiusMeters: l.radiusMeters,
        }
      : null;

  const companyProfile = {
    _id: 'comp-1',
    ownerId: null,
    companyCode: 'NHR-DEMO',
    companyName: 'PT Nusantara Digital Sejahtera (Demo)',
    industry: 'Teknologi Informasi & Layanan HR',
    email: 'hr@nusantarahr.demo',
    phone: '021-5550-1234',
    website: 'https://nusantarahr.demo',
    address: 'Jl. Jend. Sudirman Kav. 52-53, Senayan, Kebayoran Baru',
    provinceCode: '31',
    provinceName: 'DKI JAKARTA',
    regencyCode: '3171',
    regencyName: 'KOTA ADM. JAKARTA SELATAN',
    districtCode: '317106',
    districtName: 'KEBAYORAN BARU',
    villageCode: '3171061001',
    villageName: 'SENAYAN',
    postalCode: '12190',
    taxId: '01.234.567.8-012.000',
    logos: [],
  };

  const systemRules = {
    _id: 'sys-rule-1',
    ownerId: null,
    defaultWorkStartTime: '08:00',
    defaultWorkEndTime: '17:00',
    defaultLateToleranceMinutes: 15,
    standardWorkHoursPerDay: 8,
    defaultAnnualLeaveDays: 12,
    requireClockInLocation: true,
    autoAlphaEnabled: false,
    selfAttendanceEnabled: true,
    payrollTaxBpjsEnabled: true,
    payrollReimbursementEnabled: true,
    payrollThrBonusEnabled: true,
  };

  const approvalRules = [
    {
      departmentId: 'dept-it',
      positionHierarchyIds: ['pos-eng-spv', 'pos-hr-mgr'],
      wfaPositionIds: ['pos-eng-spv'],
      leavePositionIds: ['pos-eng-spv', 'pos-hr-mgr'],
      overtimePositionIds: ['pos-eng-spv'],
      shiftPositionIds: [],
      sppdPositionIds: ['pos-eng-spv', 'pos-hr-mgr'],
      reimbursementPositionIds: ['pos-eng-spv', 'pos-hr-mgr'],
      thrPositionIds: ['pos-hr-mgr'],
      payrollPositionIds: ['pos-hr-mgr'],
    },
  ];

  const employees = [
    {
      id: 'emp-hr',
      idUser: 'u-hr',
      user: { idUser: 'u-hr', username: 'hr.manager' },
      employeeNumber: 'EMP-2024-001',
      fullName: 'Siti Rahmawati',
      email: 'siti.rahmawati@nusantarahr.demo',
      phone: '081234567801',
      gender: 'female',
      departmentId: 'dept-hr',
      department: { id: 'dept-hr', name: 'Human Resources & GA', code: 'DPN0000002' },
      departmentName: 'Human Resources & GA',
      positionId: 'pos-hr-mgr',
      position: { id: 'pos-hr-mgr', name: 'HR Manager', code: 'JBT0000004', gradeId: 'grd-4', defaultRoleId: 'role-hr' },
      positionName: 'HR Manager',
      gradeId: 'grd-4',
      grade: { id: 'grd-4', name: 'Golongan IV (Managerial)', code: 'GOL0000004' },
      gradeName: 'Golongan IV (Managerial)',
      locationId: 'loc-jkt',
      location: locRef(locations[0]),
      locationIds: ['loc-jkt'],
      locations: [locRef(locations[0])],
      joinDate: '2022-03-01',
      employmentStatus: 'permanent',
      isFlexibleHours: false,
      isActive: true,
      workTenureMonths: 57,
      contracts: [
        {
          id: 'ctr-1',
          _id: 'ctr-1',
          contractNumber: 'PKWTT/2022/001',
          type: 'new_contract',
          startDate: '2022-03-01',
          endDate: null,
          status: 'active',
          notes: 'Kontrak Karyawan Tetap HR Manager',
        },
      ],
      documents: [],
    },
    {
      id: 'emp-spv',
      idUser: 'u-spv',
      user: { idUser: 'u-spv', username: 'supervisor' },
      employeeNumber: 'EMP-2024-002',
      fullName: 'Hendra Wijaya',
      email: 'hendra.wijaya@nusantarahr.demo',
      phone: '081234567802',
      gender: 'male',
      departmentId: 'dept-it',
      department: { id: 'dept-it', name: 'IT & Engineering', code: 'DPN0000001' },
      departmentName: 'IT & Engineering',
      positionId: 'pos-eng-spv',
      position: { id: 'pos-eng-spv', name: 'Engineering Supervisor', code: 'JBT0000003', gradeId: 'grd-3', defaultRoleId: 'role-supervisor' },
      positionName: 'Engineering Supervisor',
      gradeId: 'grd-3',
      grade: { id: 'grd-3', name: 'Golongan III (Senior)', code: 'GOL0000003' },
      gradeName: 'Golongan III (Senior)',
      locationId: 'loc-jkt',
      location: locRef(locations[0]),
      locationIds: ['loc-jkt', 'loc-bdg'],
      locations: [locRef(locations[0]), locRef(locations[1])],
      joinDate: '2023-01-15',
      employmentStatus: 'permanent',
      isFlexibleHours: false,
      isActive: true,
      workTenureMonths: 47,
      contracts: [
        {
          id: 'ctr-2',
          _id: 'ctr-2',
          contractNumber: 'PKWTT/2023/002',
          type: 'new_contract',
          startDate: '2023-01-15',
          endDate: null,
          status: 'active',
        },
      ],
      documents: [],
    },
    {
      id: 'emp-budi',
      idUser: 'u-budi',
      user: { idUser: 'u-budi', username: 'budi.santoso' },
      employeeNumber: 'EMP-2024-003',
      fullName: 'Budi Santoso',
      email: 'budi.santoso@nusantarahr.demo',
      phone: '081234567803',
      gender: 'male',
      departmentId: 'dept-it',
      department: { id: 'dept-it', name: 'IT & Engineering', code: 'DPN0000001' },
      departmentName: 'IT & Engineering',
      positionId: 'pos-swe',
      position: { id: 'pos-swe', name: 'Software Engineer', code: 'JBT0000001', gradeId: 'grd-2', defaultRoleId: 'role-staff' },
      positionName: 'Software Engineer',
      gradeId: 'grd-2',
      grade: { id: 'grd-2', name: 'Golongan II (Middle)', code: 'GOL0000002' },
      gradeName: 'Golongan II (Middle)',
      locationId: 'loc-jkt',
      location: locRef(locations[0]),
      locationIds: ['loc-jkt'],
      locations: [locRef(locations[0])],
      joinDate: '2024-02-01',
      employmentStatus: 'permanent',
      isFlexibleHours: false,
      isActive: true,
      workTenureMonths: 34,
      contracts: [
        {
          id: 'ctr-3',
          _id: 'ctr-3',
          contractNumber: 'PKWTT/2024/003',
          type: 'new_contract',
          startDate: '2024-02-01',
          endDate: null,
          status: 'active',
        },
      ],
      documents: [],
    },
    {
      id: 'emp-dewi',
      idUser: 'u-dewi',
      user: { idUser: 'u-dewi', username: 'dewi.lestari' },
      employeeNumber: 'EMP-2024-004',
      fullName: 'Dewi Lestari',
      email: 'dewi.lestari@nusantarahr.demo',
      phone: '081234567804',
      gender: 'female',
      departmentId: 'dept-it',
      department: { id: 'dept-it', name: 'IT & Engineering', code: 'DPN0000001' },
      departmentName: 'IT & Engineering',
      positionId: 'pos-uiux',
      position: { id: 'pos-uiux', name: 'UI/UX Designer', code: 'JBT0000002', gradeId: 'grd-2', defaultRoleId: 'role-staff' },
      positionName: 'UI/UX Designer',
      gradeId: 'grd-2',
      grade: { id: 'grd-2', name: 'Golongan II (Middle)', code: 'GOL0000002' },
      gradeName: 'Golongan II (Middle)',
      locationId: 'loc-bdg',
      location: locRef(locations[1]),
      locationIds: ['loc-bdg'],
      locations: [locRef(locations[1])],
      joinDate: '2024-06-10',
      employmentStatus: 'contract',
      isFlexibleHours: true,
      isActive: true,
      workTenureMonths: 30,
      contracts: [
        {
          id: 'ctr-4',
          _id: 'ctr-4',
          contractNumber: 'PKWT/2024/004',
          type: 'renewal',
          startDate: '2024-06-10',
          endDate: dayOffsetStr(45),
          status: 'active',
        },
      ],
      documents: [],
    },
    {
      id: 'emp-andi',
      idUser: 'u-andi',
      user: { idUser: 'u-andi', username: 'andi.pratama' },
      employeeNumber: 'EMP-2025-005',
      fullName: 'Andi Pratama',
      email: 'andi.pratama@nusantarahr.demo',
      phone: '081234567805',
      gender: 'male',
      departmentId: 'dept-fin',
      department: { id: 'dept-fin', name: 'Finance & Accounting', code: 'DPN0000003' },
      departmentName: 'Finance & Accounting',
      positionId: 'pos-fin',
      position: { id: 'pos-fin', name: 'Finance Specialist', code: 'JBT0000005', gradeId: 'grd-2', defaultRoleId: 'role-staff' },
      positionName: 'Finance Specialist',
      gradeId: 'grd-2',
      grade: { id: 'grd-2', name: 'Golongan II (Middle)', code: 'GOL0000002' },
      gradeName: 'Golongan II (Middle)',
      locationId: 'loc-jkt',
      location: locRef(locations[0]),
      locationIds: ['loc-jkt'],
      locations: [locRef(locations[0])],
      joinDate: '2025-01-06',
      employmentStatus: 'contract',
      isFlexibleHours: false,
      isActive: true,
      workTenureMonths: 23,
      contracts: [],
      documents: [],
    },
  ];

  const shifts = [
    {
      id: 'shf-reg',
      ownerId: null,
      name: 'Shift Reguler Kantor',
      code: 'REG-08',
      startTime: '08:00',
      endTime: '17:00',
      lateToleranceMinutes: 15,
      workDays: [1, 2, 3, 4, 5],
      isDefault: true,
      isActive: true,
      createdAt: now - 86400000 * 30,
    },
    {
      id: 'shf-flex',
      ownerId: null,
      name: 'Shift Siang Operasional',
      code: 'OPS-13',
      startTime: '13:00',
      endTime: '21:00',
      lateToleranceMinutes: 15,
      workDays: [1, 2, 3, 4, 5],
      isDefault: false,
      isActive: true,
      createdAt: now - 86400000 * 30,
    },
  ];

  const shiftAssignments = employees.map((e, idx) => ({
    id: `sa-${idx + 1}`,
    idUser: e.idUser,
    user: {
      idUser: e.idUser,
      username: e.user.username,
      email: e.email,
      fullName: e.fullName,
      employeeNumber: e.employeeNumber,
    },
    shiftId: 'shf-reg',
    shift: {
      id: 'shf-reg',
      name: 'Shift Reguler Kantor',
      code: 'REG-08',
      startTime: '08:00',
      endTime: '17:00',
    },
    effectiveDate: '2025-01-01',
    updatedAt: now - 86400000 * 10,
  }));

  const holidays = [
    { id: 'hol-1', ownerId: null, date: `${yyyy}-12-25`, name: 'Hari Raya Natal', type: 'national', description: 'Libur Nasional' },
    { id: 'hol-2', ownerId: null, date: `${yyyy + 1}-01-01`, name: 'Tahun Baru Masehi', type: 'national', description: 'Libur Nasional' },
  ];

  const attendanceLogs = [
    {
      id: 'att-2',
      ownerId: null,
      idUser: 'u-dewi',
      user: { idUser: 'u-dewi', username: 'dewi.lestari', email: 'dewi.lestari@nusantarahr.demo', fullName: 'Dewi Lestari', employeeNumber: 'EMP-2024-004' },
      date: todayStr,
      workMode: 'wfo',
      clockInAt: now - 3600000 * 1.5,
      clockOutAt: null,
      status: 'late',
      lateMinutes: 7,
      workMinutes: 0,
      locationName: 'Kantor Cabang Bandung',
      notes: 'Terlambat 7 menit',
    },
    {
      id: 'att-3',
      ownerId: null,
      idUser: 'u-spv',
      user: { idUser: 'u-spv', username: 'supervisor', email: 'hendra.wijaya@nusantarahr.demo', fullName: 'Hendra Wijaya', employeeNumber: 'EMP-2024-002' },
      date: dayOffsetStr(-1),
      workMode: 'wfo',
      clockInAt: now - 86400000 - 3600000 * 3,
      clockOutAt: now - 86400000 + 3600000 * 5,
      status: 'present',
      lateMinutes: 0,
      workMinutes: 500,
      locationName: 'Kantor Pusat Jakarta',
      notes: '',
    },
    {
      id: 'att-4',
      ownerId: null,
      idUser: 'u-budi',
      user: { idUser: 'u-budi', username: 'budi.santoso', email: 'budi.santoso@nusantarahr.demo', fullName: 'Budi Santoso', employeeNumber: 'EMP-2024-003' },
      date: dayOffsetStr(-1),
      workMode: 'wfo',
      clockInAt: now - 86400000 - 3600000 * 2.8,
      clockOutAt: now - 86400000 + 3600000 * 5,
      status: 'present',
      lateMinutes: 0,
      workMinutes: 483,
      locationName: 'Kantor Pusat Jakarta',
      notes: '',
    },
  ];

  const leaveQuotas = employees.map((e) => ({
    id: `lq-${e.id}`,
    idUser: e.idUser,
    user: { idUser: e.idUser, username: e.user.username, fullName: e.fullName, employeeNumber: e.employeeNumber },
    year: yyyy,
    totalDays: 12,
    usedDays: e.id === 'emp-budi' ? 3 : 1,
    remainingDays: e.id === 'emp-budi' ? 9 : 11,
  }));

  const leaveRequests = [
    {
      id: 'lv-1',
      idUser: 'u-budi',
      user: { idUser: 'u-budi', username: 'budi.santoso', fullName: 'Budi Santoso', employeeNumber: 'EMP-2024-003' },
      leaveType: 'annual',
      startDate: dayOffsetStr(5),
      endDate: dayOffsetStr(6),
      totalDays: 2,
      reason: 'Acara keluarga di luar kota',
      status: 'pending',
      createdAt: now - 3600000 * 4,
    },
    {
      id: 'lv-2',
      idUser: 'u-dewi',
      user: { idUser: 'u-dewi', username: 'dewi.lestari', fullName: 'Dewi Lestari', employeeNumber: 'EMP-2024-004' },
      leaveType: 'sick',
      startDate: dayOffsetStr(-3),
      endDate: dayOffsetStr(-3),
      totalDays: 1,
      reason: 'Demam & istirahat sesuai anjuran dokter',
      status: 'approved',
      reviewNotes: 'Semoga lekas sembuh',
      createdAt: now - 86400000 * 4,
    },
  ];

  const overtimes = [
    {
      id: 'ot-1',
      idUser: 'u-budi',
      user: { idUser: 'u-budi', username: 'budi.santoso', fullName: 'Budi Santoso', employeeNumber: 'EMP-2024-003' },
      date: dayOffsetStr(1),
      startTime: '17:30',
      endTime: '20:30',
      durationMinutes: 180,
      reason: 'Deployment rilis fitur akhir tahun',
      status: 'pending',
      createdAt: now - 3600000 * 2,
    },
    {
      id: 'ot-2',
      idUser: 'u-andi',
      user: { idUser: 'u-andi', username: 'andi.pratama', fullName: 'Andi Pratama', employeeNumber: 'EMP-2025-005' },
      date: dayOffsetStr(-2),
      startTime: '17:30',
      endTime: '19:30',
      durationMinutes: 120,
      reason: 'Rekonsiliasi laporan pajak bulanan',
      status: 'approved',
      createdAt: now - 86400000 * 3,
    },
  ];

  const wfaRequests = [
    {
      id: 'wfa-1',
      idUser: 'u-dewi',
      user: { idUser: 'u-dewi', username: 'dewi.lestari', fullName: 'Dewi Lestari', employeeNumber: 'EMP-2024-004' },
      date: dayOffsetStr(2),
      type: 'wfa',
      locationName: 'Coworking Space Dago, Bandung',
      latitude: -6.8915,
      longitude: 107.6107,
      reason: 'Koordinasi desain dengan vendor eksternal',
      status: 'pending',
      createdAt: now - 3600000 * 5,
    },
  ];

  const promotions = [
    {
      id: 'prm-1',
      employeeId: 'emp-budi',
      employeeName: 'Budi Santoso',
      employeeNumber: 'EMP-2024-003',
      departmentName: 'IT & Engineering',
      fromPositionId: 'pos-swe',
      fromPositionName: 'Software Engineer',
      toPositionId: 'pos-eng-spv',
      toPositionName: 'Engineering Supervisor',
      fromGradeId: 'grd-2',
      fromGradeName: 'Golongan II (Middle)',
      toGradeId: 'grd-3',
      toGradeName: 'Golongan III (Senior)',
      mode: 'manual',
      intervalMonths: null,
      baseDate: null,
      targetDate: dayOffsetStr(14),
      status: 'active',
      signal: 'yellow',
      daysRemaining: 14,
      notes: 'Kinerja sangat baik selama tahun berjalan',
      appliedAt: null,
      dismissedAt: null,
      createdAt: now - 86400000 * 5,
    },
  ];

  const payrollComponents = [
    { id: 'cmp-1', code: 'KMP0000001', name: 'Gaji Pokok', type: 'allowance', calcMethod: 'fixed', isTaxable: true, defaultAmount: 8000000, isActive: true },
    { id: 'cmp-2', code: 'KMP0000002', name: 'Tunjangan Jabatan', type: 'allowance', calcMethod: 'fixed', isTaxable: true, defaultAmount: 1500000, isActive: true },
    { id: 'cmp-3', code: 'KMP0000003', name: 'Tunjangan Transportasi & Makan', type: 'allowance', calcMethod: 'fixed', isTaxable: true, defaultAmount: 1000000, isActive: true },
    { id: 'cmp-4', code: 'KMP0000004', name: 'Potongan Keterlambatan', type: 'deduction', calcMethod: 'fixed', isTaxable: false, defaultAmount: 50000, isActive: true },
  ];

  const salaryMap: Record<string, number> = {
    'emp-hr': 16000000,
    'emp-spv': 14000000,
    'emp-budi': 10500000,
    'emp-dewi': 9500000,
    'emp-andi': 8500000,
  };

  const salaryStructures = employees.map((e) => {
    const baseSalary = salaryMap[e.id] ?? 8000000;
    const totalAllowances = 2500000;
    return {
      employeeId: e.id,
      employeeNumber: e.employeeNumber,
      fullName: e.fullName,
      employmentStatus: e.employmentStatus,
      hasStructure: true,
      baseSalary,
      ptkpStatus: 'TK/0',
      participateBpjsKes: true,
      participateBpjsTk: true,
      taxScheme: 'gross',
      taxGrossUpPct: 0,
      bpjsScheme: 'gross',
      components: [
        { componentId: 'cmp-2', code: 'KMP0000002', name: 'Tunjangan Jabatan', type: 'allowance', calcMethod: 'fixed', amount: 1500000, isEnabled: true },
        { componentId: 'cmp-3', code: 'KMP0000003', name: 'Tunjangan Transportasi & Makan', type: 'allowance', calcMethod: 'fixed', amount: 1000000, isEnabled: true },
      ],
      totalAllowances,
      totalDeductions: 0,
      estimatedGross: baseSalary + totalAllowances,
      notes: null,
      updatedAt: now - 86400000 * 10,
    };
  });

  const taxBpjsConfig = {
    bpjs: {
      bpjsScheme: 'gross',
      kesEmployeePct: 1,
      kesCompanyPct: 4,
      kesSalaryCap: 12000000,
      jhtEmployeePct: 2,
      jhtCompanyPct: 3.7,
      jpEmployeePct: 1,
      jpCompanyPct: 2,
      jpSalaryCap: 10042300,
      jkkCompanyPct: 0.24,
      jkmCompanyPct: 0.3,
    },
    pph21: {
      method: 'ter',
      taxScheme: 'gross',
      biayaJabatanPct: 5,
      biayaJabatanMaxMonthly: 500000,
      ptkpValues: {
        'TK/0': 54000000,
        'TK/1': 58500000,
        'TK/2': 63000000,
        'TK/3': 67500000,
        'K/0': 58500000,
        'K/1': 63000000,
        'K/2': 67500000,
        'K/3': 72000000,
      },
    },
    updatedAt: now - 86400000 * 10,
  };

  const prevMonthDate = new Date(todayDate.getFullYear(), todayDate.getMonth() - 1, 1);
  const prevMonth = prevMonthDate.getMonth() + 1;
  const prevYear = prevMonthDate.getFullYear();
  const prevCutoffStart = `${prevYear}-${String(prevMonth).padStart(2, '0')}-01`;
  const prevCutoffEnd = `${prevYear}-${String(prevMonth).padStart(2, '0')}-28`;

  const payslips = employees.map((e) => {
    const baseSalary = salaryMap[e.id] ?? 8000000;
    const totalAllowance = 2500000;
    const grossSalary = baseSalary + totalAllowance;
    const pph21 = Math.round(grossSalary * 0.035);
    const bpjsKes = Math.round(baseSalary * 0.01);
    const bpjsTk = Math.round(baseSalary * 0.03);
    const totalDeduction = pph21 + bpjsKes + bpjsTk;
    const netSalary = grossSalary - totalDeduction;
    return {
      id: `ps-${prevYear}-${prevMonth}-${e.id}`,
      payrollRunId: 'pr-1',
      employeeId: e.id,
      employeeNumber: e.employeeNumber,
      fullName: e.fullName,
      departmentName: e.departmentName,
      positionName: e.positionName,
      employmentStatus: e.employmentStatus,
      supervisorName: 'Siti Rahmawati',
      supervisorTitle: 'Human Resources & GA - HR Manager',
      ptkpStatus: 'TK/0',
      periodMonth: prevMonth,
      periodYear: prevYear,
      cutoffStartDate: prevCutoffStart,
      cutoffEndDate: prevCutoffEnd,
      attendanceSummary: {
        presentDays: 20,
        absentDays: 0,
        overtimeMinutes: 0,
      },
      baseSalary,
      earnings: [
        { label: 'Gaji Pokok', amount: baseSalary, category: 'base' },
        { label: 'Tunjangan Jabatan', amount: 1500000, category: 'allowance' },
        { label: 'Tunjangan Transportasi & Makan', amount: 1000000, category: 'allowance' },
      ],
      deductions: [
        { label: 'PPh 21 (TER)', amount: pph21, category: 'tax' },
        { label: 'BPJS Kesehatan (1%)', amount: bpjsKes, category: 'bpjs' },
        { label: 'BPJS Ketenagakerjaan (3%)', amount: bpjsTk, category: 'bpjs' },
      ],
      totalEarnings: grossSalary,
      totalDeductions: totalDeduction,
      bpjsEmployee: bpjsKes + bpjsTk,
      bpjsKesEmployee: bpjsKes,
      bpjsTkEmployee: bpjsTk,
      bpjsCompany: Math.round((bpjsKes + bpjsTk) * 1.8),
      pph21Amount: pph21,
      netTakeHomePay: netSalary,
      status: 'issued',
      issuedAt: now - 86400000 * 15,
      payrollTaxBpjsEnabled: true,
      signatures: {
        approvers: [
          {
            name: 'Siti Rahmawati',
            title: 'Human Resources & GA - HR Manager',
            nip: 'EMP-2024-001',
            signatureImageUrl: null,
          },
        ],
        creator: {
          name: 'Siti Rahmawati',
          title: 'Human Resources & GA - HR Manager',
          nip: 'EMP-2024-001',
          signatureImageUrl: null,
        },
      },
    };
  });

  const totalGrossRun1 = payslips.reduce((s, p) => s + p.totalEarnings, 0);
  const totalDedRun1 = payslips.reduce((s, p) => s + p.totalDeductions, 0);
  const totalTaxRun1 = payslips.reduce((s, p) => s + p.pph21Amount, 0);
  const totalBpjsRun1 = payslips.reduce((s, p) => s + p.bpjsEmployee, 0);
  const totalNetRun1 = payslips.reduce((s, p) => s + p.netTakeHomePay, 0);

  const summaryRun1 = {
    employeeCount: payslips.length,
    totalGross: totalGrossRun1,
    totalDeductions: totalDedRun1,
    totalTax: totalTaxRun1,
    totalBpjsEmployee: totalBpjsRun1,
    totalBpjsCompany: Math.round(totalBpjsRun1 * 1.8),
    totalNet: totalNetRun1,
  };

  const payrollRuns = [
    {
      id: 'pr-1',
      periodMonth: prevMonth,
      periodYear: prevYear,
      cutoffStartDate: `${prevYear}-${String(prevMonth).padStart(2, '0')}-01`,
      cutoffEndDate: `${prevYear}-${String(prevMonth).padStart(2, '0')}-28`,
      includeReimbursements: true,
      includeThrBonuses: false,
      status: 'approved',
      summary: summaryRun1,
      supervisorEmployeeId: 'emp-hr',
      supervisorName: 'Siti Rahmawati',
      supervisorTitle: 'Human Resources & GA - HR Manager',
      company: {
        companyName: companyProfile.companyName,
        address: companyProfile.address,
        phone: companyProfile.phone,
        email: companyProfile.email,
        taxId: companyProfile.taxId,
      },
      createdAt: now - 86400000 * 16,
    },
    {
      id: 'pr-2',
      periodMonth: Number(mm),
      periodYear: yyyy,
      cutoffStartDate: `${yyyy}-${mm}-01`,
      cutoffEndDate: `${yyyy}-${mm}-25`,
      includeReimbursements: true,
      includeThrBonuses: false,
      status: 'draft',
      summary: summaryRun1,
      supervisorEmployeeId: 'emp-hr',
      supervisorName: 'Siti Rahmawati',
      supervisorTitle: 'Human Resources & GA - HR Manager',
      company: {
        companyName: companyProfile.companyName,
        address: companyProfile.address,
        phone: companyProfile.phone,
        email: companyProfile.email,
        taxId: companyProfile.taxId,
      },
      createdAt: now - 86400000 * 2,
    },
  ];

  const reimbursements = [
    {
      id: 'rmb-1',
      employeeId: 'emp-budi',
      employeeNumber: 'EMP-2024-003',
      fullName: 'Budi Santoso',
      category: 'other',
      expenseDate: dayOffsetStr(-2),
      amount: 350000,
      description: 'Klaim Internet & Kuota Kerja WFA',
      status: 'pending',
      createdAt: now - 86400000 * 2,
    },
    {
      id: 'rmb-2',
      employeeId: 'emp-dewi',
      employeeNumber: 'EMP-2024-004',
      fullName: 'Dewi Lestari',
      category: 'transport',
      expenseDate: dayOffsetStr(-6),
      amount: 185000,
      description: 'Transportasi Meeting Klien Bandung',
      status: 'approved',
      createdAt: now - 86400000 * 6,
    },
  ];

  const sppds = [
    {
      id: 'sppd-1',
      idUser: 'u-spv',
      user: { idUser: 'u-spv', username: 'supervisor', fullName: 'Hendra Wijaya', employeeNumber: 'EMP-2024-002' },
      destination: 'Bandung — Kantor Cabang',
      purpose: 'Audit Infrastruktur & Sinkronisasi Tim Cabang',
      startDate: dayOffsetStr(7),
      endDate: dayOffsetStr(9),
      totalDays: 3,
      estimatedBudget: 2500000,
      status: 'pending',
      createdAt: now - 86400000,
    },
  ];

  const thrBonuses = [
    {
      id: 'thr-1',
      employeeId: 'emp-budi',
      employeeNumber: 'EMP-2024-003',
      fullName: 'Budi Santoso',
      kind: 'bonus',
      title: `Bonus Kinerja Akhir Tahun ${yyyy}`,
      periodMonth: Number(mm),
      periodYear: yyyy,
      amount: 3000000,
      basisNote: 'Bonus evaluasi kinerja tahunan',
      status: 'draft',
      createdAt: now - 86400000 * 3,
    },
  ];

  const notifications = [
    {
      id: 'ntf-1',
      title: 'Pengajuan Cuti Baru',
      message: 'Budi Santoso mengajukan cuti tahunan 2 hari.',
      type: 'leave',
      severity: 'info',
      isRead: false,
      createdAt: now - 3600000 * 4,
    },
    {
      id: 'ntf-2',
      title: 'Pengingat Kontrak Pegawai',
      message: 'Kontrak Dewi Lestari akan berakhir dalam 45 hari.',
      type: 'contract',
      severity: 'warning',
      isRead: false,
      createdAt: now - 86400000,
    },
    {
      id: 'ntf-3',
      title: 'Payroll November Selesai',
      message: 'Slip gaji periode lalu telah diterbitkan ke seluruh pegawai.',
      type: 'payroll',
      severity: 'success',
      isRead: true,
      createdAt: now - 86400000 * 15,
    },
  ];

  const auditLogs = [
    {
      id: 'aud-1',
      actorId: 'u-hr',
      actorUsername: 'hr.manager',
      actorRoles: ['HR Manager'],
      actorScope: 'admin',
      action: 'UPDATE',
      module: 'payroll',
      method: 'POST',
      path: '/api/payroll/runs/pr-1/approve',
      targetId: 'pr-1',
      statusCode: 200,
      summary: `Finalisasi payroll periode ${String(prevMonth).padStart(2, '0')}/${prevYear}`,
      changes: [],
      createdAt: now - 86400000 * 15,
    },
    {
      id: 'aud-2',
      actorId: 'u-spv',
      actorUsername: 'supervisor',
      actorRoles: ['Supervisor'],
      actorScope: 'employee',
      action: 'UPDATE',
      module: 'attendance',
      method: 'PATCH',
      path: '/api/attendance/leaves/lv-2/review',
      targetId: 'lv-2',
      statusCode: 200,
      summary: 'Menyetujui cuti sakit Dewi Lestari',
      changes: [],
      createdAt: now - 86400000 * 3,
    },
  ];

  const dataDumpHistory = [
    {
      id: 'dump-hist-1',
      jobId: 'dump-seed-1',
      targetUserId: 'all',
      targetUsername: 'all-system',
      format: 'zip',
      fileName: 'backup-demo-all-system.zip',
      mimeType: 'application/zip',
      size: 245760,
      totalRecords: 142,
      status: 'completed',
      isAuto: false,
      createdBy: { id: 'u-admin', username: 'admin' },
      createdAt: now - 86400000 * 2,
      completedAt: now - 86400000 * 2 + 1500,
    },
  ];

  return {
    version: 8,
    currentUserId: null,
    users,
    roles,
    companyProfile,
    departments,
    positions,
    grades,
    locations,
    approvalRules,
    systemRules,
    employees,
    promotions,
    attendanceLogs,
    shifts,
    shiftAssignments,
    holidays,
    leaveRequests,
    leaveQuotas,
    overtimes,
    wfaRequests,
    payrollComponents,
    salaryStructures,
    taxBpjsConfig,
    payrollRuns,
    payslips,
    reimbursements,
    sppds,
    thrBonuses,
    notifications,
    auditLogs,
    dataDumpHistory,
    dataDumpSchedule: {
      enabled: false,
      targetUserId: 'all',
      format: 'zip',
      intervalDays: 7,
      runTime: '02:00',
      lastRunAt: now - 86400000 * 2,
      nextRunAt: null,
      updatedAt: now - 86400000 * 2,
    },
    jobs: {},
  };
}
