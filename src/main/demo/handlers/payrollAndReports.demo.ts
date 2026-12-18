import { demoHttpError, registerDemoRoute } from '../demoAdapter';
import { getDemoFileUrl } from '../demoFileStore';
import { generateDemoId, type DemoDatabase } from '../demoStore';
import { getActorOrThrow } from './authAndUsers.demo';
import { buildDemoCompanyProfile } from './settings.demo';

function paginateList<T>(items: T[], query: Record<string, string>) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(query.limit) || 10));
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  return {
    items: items.slice(start, start + limit),
    pagination: { page, limit, total, totalPages },
  };
}

function enqueueTemplateJob(
  db: DemoDatabase,
  type: string,
  templateFile: string,
  fileName: string,
  fallbackContent: string,
  fallbackMime: string,
) {
  const jobId = generateDemoId('job');
  db.jobs[jobId] = {
    jobId,
    type,
    status: 'completed',
    progress: 100,
    message: 'File siap diunduh (Template Demo)',
    result: { fileName, templateFile, fallbackContent, fallbackMime },
    updatedAt: Date.now(),
  };
  return { jobId, status: 'queued' };
}

export function registerPayrollAndReportsDemoRoutes(): void {
  // ── Payroll Components ─────────────────────────────────────────────────────
  registerDemoRoute('GET', '/payroll/components', ({ query, db }) => {
    let list = [...db.payrollComponents];
    if (query.type) list = list.filter((c) => c.type === query.type);
    if (query.search) {
      const q = query.search.toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase().includes(q));
    }
    return list;
  });
  registerDemoRoute('POST', '/payroll/components', ({ body, db, save }) => {
    const nextNum = String(db.payrollComponents.length + 1).padStart(7, '0');
    const c = {
      id: generateDemoId('cmp'),
      code: body.code || `KMP${nextNum}`,
      isActive: true,
      ...body,
    };
    db.payrollComponents.unshift(c);
    save();
    return c;
  });
  registerDemoRoute('PATCH', '/payroll/components/:id', ({ params, body, db, save }) => {
    const c = db.payrollComponents.find((x) => x.id === params.id);
    if (!c) demoHttpError(404, 'NOT_FOUND', 'Komponen gaji tidak ditemukan');
    Object.assign(c, body);
    save();
    return c;
  });
  registerDemoRoute('DELETE', '/payroll/components/:id', ({ params, db, save }) => {
    db.payrollComponents = db.payrollComponents.filter((x) => x.id !== params.id);
    save();
    return { ok: true };
  });

  // ── Salary Structures ──────────────────────────────────────────────────────
  registerDemoRoute('GET', '/payroll/salary-structures', ({ query, db }) => {
    let list = [...db.salaryStructures];
    if (query.departmentId) {
      list = list.filter((s) => s.departmentId === query.departmentId);
    }
    if (query.positionId) {
      list = list.filter((s) => s.positionId === query.positionId);
    }
    if (query.search) {
      const q = query.search.toLowerCase();
      list = list.filter(
        (s) =>
          s.employeeName.toLowerCase().includes(q) ||
          s.employeeNumber.toLowerCase().includes(q),
      );
    }
    const { items, pagination } = paginateList(list, query);
    return { items, pagination };
  });
  registerDemoRoute('PUT', '/payroll/salary-structures/:employeeId', ({ params, body, db, save }) => {
    const existing = db.salaryStructures.find((s) => s.employeeId === params.employeeId);
    if (existing) {
      Object.assign(existing, body, { updatedAt: Date.now() });
    } else {
      db.salaryStructures.unshift({
        id: generateDemoId('ss'),
        employeeId: params.employeeId,
        ...body,
        updatedAt: Date.now(),
      });
    }
    save();
    return { ok: true };
  });

  // ── Tax & BPJS ─────────────────────────────────────────────────────────────
  registerDemoRoute('GET', '/payroll/tax-bpjs-settings', ({ db }) => db.taxBpjsConfig);
  registerDemoRoute('PUT', '/payroll/tax-bpjs-settings', ({ body, db, save }) => {
    Object.assign(db.taxBpjsConfig, body);
    save();
    return db.taxBpjsConfig;
  });
  registerDemoRoute('POST', '/payroll/tax-bpjs-settings/simulate', ({ body }) => {
    const gross = Number(body?.grossSalary) || 10000000;
    const pph21 = Math.round(gross * 0.035);
    const bpjsKes = Math.round(gross * 0.01);
    const bpjsTk = Math.round(gross * 0.03);
    const totalDeduction = pph21 + bpjsKes + bpjsTk;
    return {
      grossSalary: gross,
      pph21,
      bpjsKesehatanEmployee: bpjsKes,
      bpjsKetenagakerjaanEmployee: bpjsTk,
      totalDeduction,
      netSalary: gross - totalDeduction,
    };
  });

  // ── Reimbursements ─────────────────────────────────────────────────────────
  registerDemoRoute('GET', '/payroll/reimbursements', ({ query, db }) => {
    const resolved = db.reimbursements.map((r) => ({
      ...r,
      receiptUrl: getDemoFileUrl(r.receiptFileId) ?? r.receiptUrl ?? null,
    }));
    const { items, pagination } = paginateList(resolved, query);
    return { items, pagination };
  });
  registerDemoRoute('POST', '/payroll/reimbursements', ({ body, db, save }) => {
    const actor = getActorOrThrow(db);
    const emp = db.employees.find((e) => e.idUser === actor.idUser);
    const r = {
      id: generateDemoId('rmb'),
      employeeId: emp?.id ?? 'emp-budi',
      employeeName: emp?.fullName ?? actor.username,
      employeeNumber: emp?.employeeNumber ?? 'EMP-DEMO',
      departmentName: emp?.departmentName ?? 'IT & Engineering',
      status: 'pending',
      createdAt: Date.now(),
      ...body,
    };
    db.reimbursements.unshift(r);
    save();
    return r;
  });
  registerDemoRoute('PATCH', '/payroll/reimbursements/:id/review', ({ params, body, db, save }) => {
    const r = db.reimbursements.find((x) => x.id === params.id);
    if (!r) demoHttpError(404, 'NOT_FOUND', 'Reimbursement tidak ditemukan');
    r.status = body.status ?? body.decision ?? 'approved';
    r.reviewNotes = body.notes ?? '';
    save();
    return r;
  });
  registerDemoRoute('DELETE', '/payroll/reimbursements/:id', ({ params, db, save }) => {
    db.reimbursements = db.reimbursements.filter((x) => x.id !== params.id);
    save();
    return { ok: true };
  });

  // ── THR & Bonus ────────────────────────────────────────────────────────────
  registerDemoRoute('GET', '/payroll/thr-bonuses', ({ query, db }) => {
    let list = [...db.thrBonuses];
    if (query.kind) list = list.filter((t) => t.kind === query.kind);
    if (query.status) list = list.filter((t) => t.status === query.status);
    return list;
  });
  registerDemoRoute('GET', '/payroll/thr-bonuses/:id', ({ params, db }) => {
    const item = db.thrBonuses.find((x) => x.id === params.id);
    if (!item) demoHttpError(404, 'NOT_FOUND', 'Data THR/Bonus tidak ditemukan');
    return {
      ...item,
      items: db.employees.map((e) => ({
        employeeId: e.id,
        fullName: e.fullName,
        employeeNumber: e.employeeNumber,
        amount: 3000000,
      })),
    };
  });
  registerDemoRoute('POST', '/payroll/thr-bonuses', ({ body, db, save }) => {
    const item = { id: generateDemoId('thr'), status: 'draft', createdAt: Date.now(), ...body };
    db.thrBonuses.unshift(item);
    save();
    return item;
  });
  registerDemoRoute('PATCH', '/payroll/thr-bonuses/:id', ({ params, body, db, save }) => {
    const item = db.thrBonuses.find((x) => x.id === params.id);
    if (item) Object.assign(item, body);
    save();
    return item;
  });
  registerDemoRoute('POST', '/payroll/thr-bonuses/generate-thr', ({ body, db, save }) => {
    const item = {
      id: generateDemoId('thr'),
      title: body.title || 'THR Hari Raya (Demo)',
      type: 'thr',
      periodYear: body.periodYear ?? new Date().getFullYear(),
      status: 'draft',
      totalEmployees: db.employees.length,
      totalAmount: db.employees.length * 5000000,
      createdAt: Date.now(),
    };
    db.thrBonuses.unshift(item);
    save();
    return { item, skipped: [] };
  });
  registerDemoRoute('POST', '/payroll/thr-bonuses/:id/submit', ({ params, db, save }) => {
    const item = db.thrBonuses.find((x) => x.id === params.id);
    if (item) item.status = 'pending';
    save();
    return { ok: true };
  });
  registerDemoRoute('PATCH', '/payroll/thr-bonuses/:id/review', ({ params, body, db, save }) => {
    const item = db.thrBonuses.find((x) => x.id === params.id);
    if (item) item.status = body.status ?? 'approved';
    save();
    return { ok: true };
  });
  registerDemoRoute('PATCH', '/payroll/thr-bonuses/:id/approve', ({ params, db, save }) => {
    const item = db.thrBonuses.find((x) => x.id === params.id);
    if (item) item.status = 'approved';
    save();
    return { ok: true };
  });
  registerDemoRoute('DELETE', '/payroll/thr-bonuses/:id', ({ params, db, save }) => {
    db.thrBonuses = db.thrBonuses.filter((x) => x.id !== params.id);
    save();
    return { ok: true };
  });

  // ── Payroll Runs & Payslips ────────────────────────────────────────────────
  registerDemoRoute('GET', '/payroll/attendance-summary', ({ db }) => ({
    items: db.employees.map((e) => ({
      employeeId: e.id,
      presentDays: 20,
      lateDays: 1,
      leaveDays: 1,
      alphaDays: 0,
    })),
  }));

  registerDemoRoute('GET', '/payroll/runs', ({ db }) => db.payrollRuns);

  registerDemoRoute('GET', '/payroll/runs/:id', ({ params, db }) => {
    const run = db.payrollRuns.find((r) => r.id === params.id);
    if (!run) demoHttpError(404, 'NOT_FOUND', 'Proses payroll tidak ditemukan');
    const slips = db.payslips.filter((p) => p.payrollRunId === run.id || run.id === 'pr-2');
    return {
      run,
      slips,
      payrollTaxBpjsEnabled: true,
      company: buildDemoCompanyProfile(db, run.company),
    };
  });

  registerDemoRoute('POST', '/payroll/runs', ({ body, db, save }) => {
    const run = {
      id: generateDemoId('pr'),
      code: `PAY-DEMO-${db.payrollRuns.length + 1}`,
      status: 'draft',
      totalEmployees: db.employees.length,
      totalGross: 58500000,
      totalNet: 54000000,
      company: buildDemoCompanyProfile(db),
      createdAt: Date.now(),
      ...body,
    };
    db.payrollRuns.unshift(run);
    save();
    return { run };
  });

  registerDemoRoute('PATCH', '/payroll/runs/:id', ({ params, body, db, save }) => {
    const run = db.payrollRuns.find((r) => r.id === params.id);
    if (run) Object.assign(run, body);
    save();
    return { run };
  });
  registerDemoRoute('POST', '/payroll/runs/:id/recalculate', () => ({ ok: true }));
  registerDemoRoute('POST', '/payroll/runs/:id/submit', ({ params, db, save }) => {
    const run = db.payrollRuns.find((r) => r.id === params.id);
    if (run) run.status = 'pending';
    save();
    return { ok: true };
  });
  registerDemoRoute('POST', '/payroll/runs/:id/approve', ({ params, db, save }) => {
    const run = db.payrollRuns.find((r) => r.id === params.id);
    if (run) run.status = 'paid';
    save();
    return { ok: true };
  });
  registerDemoRoute('POST', '/payroll/runs/:id/reject', ({ params, body, db, save }) => {
    const run = db.payrollRuns.find((r) => r.id === params.id);
    if (run) {
      run.status = 'rejected';
      run.rejectionReason = body?.rejectionReason ?? '';
    }
    save();
    return { ok: true };
  });
  registerDemoRoute('DELETE', '/payroll/runs/:id', ({ params, db, save }) => {
    db.payrollRuns = db.payrollRuns.filter((r) => r.id !== params.id);
    save();
    return { ok: true };
  });

  registerDemoRoute('POST', '/payroll/runs/:id/export-excel', ({ params, db, save }) => {
    const job = enqueueTemplateJob(
      db,
      'payroll_run_excel',
      'proses-payroll-template.xlsx',
      `payroll-${params.id}-demo.xlsx`,
      'Pegawai,Gaji Pokok,Tunjangan,Potongan,Take Home Pay\nBudi Santoso,10500000,2500000,872500,12127500\n',
      'text/csv;charset=utf-8',
    );
    save();
    return job;
  });

  registerDemoRoute('GET', '/payroll/payslips', ({ query, db }) => {
    const actor = getActorOrThrow(db);
    let list = [...db.payslips];
    if (actor.username === 'budi.santoso') {
      list = list.filter((p) => p.employeeId === 'emp-budi');
    }
    if (query.search) {
      const q = query.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.fullName.toLowerCase().includes(q) ||
          p.employeeNumber.toLowerCase().includes(q),
      );
    }
    const { items, pagination } = paginateList(list, query);
    return { items, pagination, company: buildDemoCompanyProfile(db) };
  });

  registerDemoRoute('POST', '/payroll/payslips/:id/export-pdf', ({ params, db, save }) => {
    const slip = db.payslips.find((p) => p.id === params.id);
    const job = enqueueTemplateJob(
      db,
      'payslip_pdf_export',
      'slip-gaji-template.pdf',
      `slip-gaji-${slip?.fullName ?? params.id}-demo.pdf`,
      `SLIP GAJI (MODE DEMO)\nNama: ${slip?.fullName ?? '-'}\nTake Home Pay: Rp ${slip?.netSalary ?? 0}\n`,
      'text/plain;charset=utf-8',
    );
    save();
    return job;
  });

  // ── Reports & Dashboard ────────────────────────────────────────────────────
  registerDemoRoute('GET', '/reports/dashboard', ({ db }) => {
    const actor = getActorOrThrow(db);
    const todayStr = new Date().toISOString().slice(0, 10);
    const myLog = db.attendanceLogs.find((l) => l.date === todayStr && l.idUser === actor.idUser);
    return {
      scope: actor.username === 'budi.santoso' ? 'personal' : 'company',
      users: {
        active: db.users.filter((u) => u.isActive).length,
        inactive: db.users.filter((u) => !u.isActive).length,
      },
      employees: {
        active: db.employees.filter((e) => e.isActive).length,
        permanent: db.employees.filter((e) => e.employmentStatus === 'permanent').length,
        contract: db.employees.filter((e) => e.employmentStatus === 'contract').length,
        intern: db.employees.filter((e) => e.employmentStatus === 'intern').length,
        onboardingActive: 0,
      },
      attendanceToday: {
        date: todayStr,
        present: db.attendanceLogs.filter((l) => l.date === todayStr && l.status === 'present').length,
        late: db.attendanceLogs.filter((l) => l.date === todayStr && l.status === 'late').length,
        leaveOrExcused: db.leaveRequests.filter((l) => l.status === 'approved').length,
        myClockInAt: myLog?.clockInAt ?? null,
        myClockOutAt: myLog?.clockOutAt ?? null,
        myStatus: myLog?.status ?? null,
      },
      approvals: {
        pendingLeaves: db.leaveRequests.filter((l) => l.status === 'pending').length,
        pendingOvertimes: db.overtimes.filter((o) => o.status === 'pending').length,
      },
      master: {
        departments: db.departments.length,
        positions: db.positions.length,
        locations: db.locations.length,
        shifts: db.shifts.length,
        upcomingHoliday: db.holidays[0]
          ? { date: db.holidays[0].date, name: db.holidays[0].name, type: db.holidays[0].type }
          : null,
      },
    };
  });

  registerDemoRoute('GET', '/reports/monitoring', ({ db }) => ({
    totalAdmins: 1,
    activeAdmins: 1,
    nearLimitAdmins: 0,
    exceededLimitAdmins: 0,
    adminQuotas: [
      {
        idUser: 'u-admin',
        username: 'admin',
        email: 'admin@nusantarahr.demo',
        isActive: true,
        userQuota: null,
        employeeQuota: null,
        usersUsed: db.users.length,
        employeesUsed: db.employees.length,
      },
    ],
  }));

  registerDemoRoute('GET', '/reports/attendance-trends', ({ query }) => ({
    period: query.period || 'weekly',
    items: [
      { key: 'mon', label: 'Sen', present: 4, late: 1, leaveOrExcused: 0, absent: 0 },
      { key: 'tue', label: 'Sel', present: 5, late: 0, leaveOrExcused: 0, absent: 0 },
      { key: 'wed', label: 'Rab', present: 4, late: 0, leaveOrExcused: 1, absent: 0 },
      { key: 'thu', label: 'Kam', present: 4, late: 1, leaveOrExcused: 0, absent: 0 },
      { key: 'fri', label: 'Jum', present: 5, late: 0, leaveOrExcused: 0, absent: 0 },
    ],
  }));

  registerDemoRoute('GET', '/reports/attendance', ({ db }) => {
    const rows = db.employees.map((e) => ({
      idUser: e.idUser,
      user: {
        idUser: e.idUser,
        username: e.user?.username ?? e.fullName,
        fullName: e.fullName,
        email: e.email ?? null,
      },
      department: e.department ?? null,
      present: 20,
      late: 1,
      excused: 0,
      sick: 0,
      leave: 1,
      absent: 0,
      totalWorkMinutes: 9600,
      totalLateMinutes: 7,
    }));
    const deptStats = db.departments.map((d) => ({
      departmentId: d._id,
      departmentName: d.name,
      departmentCode: d.code,
      employeeCount: db.employees.filter((e) => e.departmentId === d._id).length,
      totalLogs: 22,
      present: 20,
      late: 1,
      excused: 0,
      sick: 0,
      leave: 1,
      absent: 0,
      totalWorkMinutes: 9600,
      presentRate: 95.5,
    }));
    return {
      summary: {
        totalLogs: db.attendanceLogs.length,
        present: db.attendanceLogs.filter((l) => l.status === 'present').length,
        late: db.attendanceLogs.filter((l) => l.status === 'late').length,
        excused: 0,
        sick: 1,
        leave: 1,
        absent: 0,
        totalWorkMinutes: 983,
        totalLateMinutes: 7,
      },
      rows,
      pagination: { page: 1, limit: 10, total: rows.length, totalPages: 1 },
      departmentStats: {
        allDepartments: deptStats,
        topDiligent: deptStats.slice(0, 2),
        leastDiligent: deptStats.slice(-1),
      },
    };
  });

  registerDemoRoute('GET', '/reports/employees', ({ db }) => ({
    summary: {
      totalEmployees: db.employees.length,
      activeEmployees: db.employees.filter((e) => e.isActive).length,
      inactiveEmployees: db.employees.filter((e) => !e.isActive).length,
      maleCount: db.employees.filter((e) => e.gender === 'male').length,
      femaleCount: db.employees.filter((e) => e.gender === 'female').length,
      flexibleHoursCount: db.employees.filter((e) => e.isFlexibleHours).length,
    },
    statusBreakdown: [
      { status: 'permanent', count: db.employees.filter((e) => e.employmentStatus === 'permanent').length },
      { status: 'contract', count: db.employees.filter((e) => e.employmentStatus === 'contract').length },
    ],
    departmentBreakdown: db.departments.map((d) => ({
      departmentId: d._id,
      departmentName: d.name,
      count: db.employees.filter((e) => e.departmentId === d._id).length,
      activeCount: db.employees.filter((e) => e.departmentId === d._id && e.isActive).length,
    })),
    rows: db.employees.map((e) => ({
      id: e.id,
      employeeNumber: e.employeeNumber,
      fullName: e.fullName,
      email: e.email ?? null,
      phone: e.phone ?? null,
      departmentName: e.departmentName ?? '-',
      positionName: e.positionName ?? '-',
      locationName: e.location?.name ?? 'Kantor Pusat Jakarta',
      employmentStatus: e.employmentStatus,
      gender: e.gender ?? null,
      joinDate: e.joinDate,
      isFlexibleHours: Boolean(e.isFlexibleHours),
    })),
    pagination: { page: 1, limit: 20, total: db.employees.length, totalPages: 1 },
  }));

  registerDemoRoute('GET', '/reports/payroll', ({ db }) => {
    const slips = db.payslips;
    const totalBaseSalary = slips.reduce((s, p) => s + p.baseSalary, 0);
    const totalEarnings = slips.reduce((s, p) => s + p.totalEarnings, 0);
    const totalAllowance = totalEarnings - totalBaseSalary;
    const totalDeductions = slips.reduce((s, p) => s + p.totalDeductions, 0);
    const totalBpjsEmployee = slips.reduce((s, p) => s + p.bpjsEmployee, 0);
    const totalBpjsCompany = slips.reduce((s, p) => s + p.bpjsCompany, 0);
    const totalPph21 = slips.reduce((s, p) => s + p.pph21Amount, 0);
    const totalNetTakeHomePay = slips.reduce((s, p) => s + p.netTakeHomePay, 0);
    const issuedCount = slips.filter((p) => p.status === 'issued').length;
    const draftCount = slips.filter((p) => p.status === 'draft').length;

    const firstSlip = slips[0];
    const pYear = firstSlip?.periodYear ?? new Date().getFullYear();
    const pMonth = firstSlip?.periodMonth ?? new Date().getMonth() + 1;

    return {
      payrollTaxBpjsEnabled: true,
      summary: {
        slipCount: slips.length,
        issuedCount,
        draftCount,
        totalBaseSalary,
        totalAllowance,
        totalEarnings,
        totalDeductions,
        totalBpjsEmployee,
        totalBpjsCompany,
        totalPph21,
        totalNetTakeHomePay,
      },
      departmentBreakdown: db.departments.map((d) => {
        const dSlips = slips.filter((p) => p.departmentName === d.name);
        return {
          departmentName: d.name,
          slipCount: dSlips.length,
          totalGross: dSlips.reduce((s, p) => s + p.totalEarnings, 0),
          totalNet: dSlips.reduce((s, p) => s + p.netTakeHomePay, 0),
          totalTax: dSlips.reduce((s, p) => s + p.pph21Amount, 0),
          totalBpjs: dSlips.reduce((s, p) => s + p.bpjsEmployee, 0),
        };
      }),
      monthlyTrend: [
        {
          periodKey: `${pYear}-${String(pMonth).padStart(2, '0')}`,
          periodYear: pYear,
          periodMonth: pMonth,
          slipCount: slips.length,
          totalGross: totalEarnings,
          totalNet: totalNetTakeHomePay,
        },
      ],
      rows: slips.map((p) => ({
        id: p.id,
        payrollRunId: p.payrollRunId,
        employeeNumber: p.employeeNumber,
        fullName: p.fullName,
        departmentName: p.departmentName ?? '-',
        positionName: p.positionName ?? '-',
        periodMonth: p.periodMonth,
        periodYear: p.periodYear,
        baseSalary: p.baseSalary,
        totalAllowance: p.totalEarnings - p.baseSalary,
        totalEarnings: p.totalEarnings,
        totalDeductions: p.totalDeductions,
        bpjsEmployee: p.bpjsEmployee,
        bpjsCompany: p.bpjsCompany,
        pph21Amount: p.pph21Amount,
        netTakeHomePay: p.netTakeHomePay,
        status: p.status === 'issued' ? 'issued' : 'draft',
        issuedAt: p.issuedAt ?? null,
      })),
      pagination: { page: 1, limit: 10, total: slips.length, totalPages: 1 },
    };
  });

  registerDemoRoute('POST', '/reports/attendance/export', ({ body, db, save }) => {
    const ext = body?.format === 'pdf' ? 'pdf' : 'xlsx';
    const job = enqueueTemplateJob(
      db,
      'attendance_report_export',
      `laporan-absensi-template.${ext}`,
      `laporan-absensi-demo.${ext}`,
      'Tanggal,Nama,Status,Jam Masuk,Jam Pulang\n2026-12-18,Budi Santoso,Hadir,07:55,-\n',
      'text/csv;charset=utf-8',
    );
    save();
    return job;
  });

  registerDemoRoute('POST', '/reports/employees/export', ({ db, save }) => {
    const job = enqueueTemplateJob(
      db,
      'employee_report_export',
      'laporan-pegawai-template.xlsx',
      'laporan-pegawai-demo.xlsx',
      'NIP,Nama,Departemen,Jabatan,Hadir,Terlambat\nEMP-2024-003,Budi Santoso,IT & Engineering,Software Engineer,20,1\n',
      'text/csv;charset=utf-8',
    );
    save();
    return job;
  });

  registerDemoRoute('POST', '/reports/payroll/export', ({ db, save }) => {
    const job = enqueueTemplateJob(
      db,
      'payroll_report_export',
      'laporan-payroll-template.xlsx',
      'laporan-payroll-demo.xlsx',
      'NIP,Nama,Gaji Pokok,Tunjangan,Potongan,Gaji Bersih\nEMP-2024-003,Budi Santoso,10500000,2500000,872500,12127500\n',
      'text/csv;charset=utf-8',
    );
    save();
    return job;
  });

  // ── Jobs (Template Download) ───────────────────────────────────────────────
  registerDemoRoute('GET', '/jobs/:jobId', ({ params, db }) => {
    const jobId = params.jobId ?? 'demo-job';
    const job = db.jobs[jobId];
    if (!job) {
      return {
        jobId,
        type: 'demo_export',
        status: 'completed',
        progress: 100,
        message: 'Selesai (Mode Demo)',
        result: { fileName: 'demo-export.txt' },
        updatedAt: Date.now(),
      };
    }
    return job;
  });

  registerDemoRoute('GET', '/jobs/:jobId/download', ({ params, db }) => {
    const jobId = params.jobId ?? 'demo-job';
    const job = db.jobs[jobId];
    const templateFile = job?.result?.templateFile ?? 'demo-export.txt';
    return {
      __templateFile: templateFile,
      fallbackContent: job?.result?.fallbackContent ?? 'File contoh mode demo.\n',
      fallbackMime: job?.result?.fallbackMime ?? 'text/plain;charset=utf-8',
    };
  });

  // ── Data Dump ──────────────────────────────────────────────────────────────
  registerDemoRoute('GET', '/data-dump/targets', ({ query, db }) => {
    let targets = db.users.map((u) => ({
      id: u.idUser,
      username: u.username,
      email: u.email ?? null,
      isActive: u.isActive,
      createdAt: u.createdAt ?? null,
    }));
    if (query.search) {
      const q = query.search.toLowerCase();
      targets = targets.filter((t) => t.username.toLowerCase().includes(q));
    }
    return {
      ok: true,
      allowAllDump: true,
      targets,
      pagination: { page: 1, limit: 20, total: targets.length, totalPages: 1 },
    };
  });

  registerDemoRoute('GET', '/data-dump/:userId/preview', ({ params, db }) => {
    const targetUser =
      params.userId === 'all'
        ? { id: 'all', username: 'all-system', email: null }
        : (() => {
            const u = db.users.find((x) => x.idUser === params.userId);
            return u
              ? { id: u.idUser, username: u.username, email: u.email ?? null }
              : { id: params.userId, username: 'demo-user', email: null };
          })();
    const counts = {
      users: db.users.length,
      roles: db.roles.length,
      employees: db.employees.length,
      attendanceLogs: db.attendanceLogs.length,
      departments: db.departments.length,
      positions: db.positions.length,
      locations: db.locations.length,
      payrollRuns: db.payrollRuns.length,
      payslips: db.payslips.length,
    };
    const totalRecords = Object.values(counts).reduce((s, n) => s + n, 0);
    return { ok: true, target: targetUser, counts, totalRecords };
  });

  registerDemoRoute('POST', '/data-dump/:userId/export', ({ params, body, db, save }) => {
    const fmt = body?.format === 'excel' ? 'excel' : 'zip';
    const ext = fmt === 'excel' ? 'xlsx' : 'zip';
    const templateFile = `backup-data-template.${ext}`;
    const job = enqueueTemplateJob(
      db,
      'data_dump_export',
      templateFile,
      `backup-${params.userId}-demo.${ext}`,
      JSON.stringify({ demo: true, target: params.userId, exportedAt: new Date().toISOString() }, null, 2),
      'application/json',
    );
    db.dataDumpHistory.unshift({
      id: generateDemoId('dump-hist'),
      jobId: job.jobId,
      targetUserId: params.userId,
      targetUsername: params.userId === 'all' ? 'all-system' : params.userId,
      format: fmt,
      fileName: `backup-${params.userId}-demo.${ext}`,
      mimeType: fmt === 'excel' ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : 'application/zip',
      size: 128000,
      totalRecords: db.employees.length + db.users.length,
      status: 'completed',
      isAuto: false,
      createdBy: { id: 'u-admin', username: 'admin' },
      createdAt: Date.now(),
      completedAt: Date.now(),
    });
    save();
    return job;
  });

  registerDemoRoute('GET', '/data-dump/history', ({ db }) => ({
    ok: true,
    items: db.dataDumpHistory,
  }));

  registerDemoRoute('GET', '/data-dump/history/:id/download', ({ params, db }) => {
    const item = db.dataDumpHistory.find((h) => h.id === params.id);
    const ext = item?.format === 'excel' ? 'xlsx' : 'zip';
    return {
      __templateFile: `backup-data-template.${ext}`,
      fallbackContent: JSON.stringify({ demo: true, historyId: params.id }, null, 2),
      fallbackMime: 'application/json',
    };
  });

  registerDemoRoute('DELETE', '/data-dump/history/:id', ({ params, db, save }) => {
    db.dataDumpHistory = db.dataDumpHistory.filter((h) => h.id !== params.id);
    save();
    return { ok: true };
  });

  registerDemoRoute('GET', '/data-dump/schedule', ({ db }) => ({
    ok: true,
    schedule: db.dataDumpSchedule,
  }));

  registerDemoRoute('PUT', '/data-dump/schedule', ({ body, db, save }) => {
    Object.assign(db.dataDumpSchedule, body, { updatedAt: Date.now() });
    save();
    return { ok: true, schedule: db.dataDumpSchedule };
  });
}
