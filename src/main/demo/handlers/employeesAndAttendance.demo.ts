import { demoHttpError, registerDemoRoute } from '../demoAdapter';
import { deleteDemoFile, getDemoFileRecord, getDemoFileUrl, saveDemoFile } from '../demoFileStore';
import { generateDemoId, type DemoAny, type DemoDatabase } from '../demoStore';
import { getActorOrThrow } from './authAndUsers.demo';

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

function getActorEmployee(db: DemoDatabase, userId: string): DemoAny | null {
  return db.employees.find((e) => e.idUser === userId) ?? null;
}

function createDemoJob(db: DemoDatabase, type: string, templateFile: string, fileName: string) {
  const jobId = generateDemoId('job');
  db.jobs[jobId] = {
    jobId,
    type,
    status: 'completed',
    progress: 100,
    message: 'File siap diunduh (Template Demo)',
    result: { fileName, templateFile },
    updatedAt: Date.now(),
  };
  return { jobId, status: 'queued' };
}

export function registerEmployeesAndAttendanceDemoRoutes(): void {
  // ── Employees ──────────────────────────────────────────────────────────────
  registerDemoRoute('GET', '/employees/me', ({ db }) => {
    const actor = getActorOrThrow(db);
    return getActorEmployee(db, actor.idUser);
  });

  registerDemoRoute('PATCH', '/employees/me', ({ body, db, save }) => {
    const actor = getActorOrThrow(db);
    const emp = getActorEmployee(db, actor.idUser);
    if (!emp) demoHttpError(404, 'NOT_FOUND', 'Data pegawai tidak ditemukan');
    Object.assign(emp, body);
    save();
    return emp;
  });

  registerDemoRoute('GET', '/employees/org-chart', ({ db }) => {
    getActorOrThrow(db);
    return db.employees;
  });

  registerDemoRoute('POST', '/employees/upload', async ({ body }) => {
    const file = body?.file;
    if (!(file instanceof Blob)) {
      demoHttpError(400, 'VALIDATION_ERROR', 'File tidak ditemukan dalam permintaan.');
    }
    const stored = await saveDemoFile(file, 'lampiran');
    return {
      fileId: stored.fileId,
      fileName: stored.fileName,
      mimeType: stored.mimeType,
      size: stored.size,
    };
  });

  registerDemoRoute('GET', '/files/:fileId', ({ params }) => {
    const stored = getDemoFileRecord(params.fileId ?? '');
    if (!stored) {
      demoHttpError(404, 'NOT_FOUND', 'File demo tidak ditemukan.');
    }
    return stored;
  });

  const serializeContract = (e: DemoAny, c: DemoAny) => ({
    ...c,
    id: c.id ?? c._id,
    fileUrl: getDemoFileUrl(c.fileId) ?? c.fileUrl ?? null,
    employeeId: e.id,
    employee: {
      id: e.id,
      employeeNumber: e.employeeNumber,
      fullName: e.fullName,
      departmentName: e.departmentName ?? null,
      positionName: e.positionName ?? null,
    },
  });

  const serializeDocument = (e: DemoAny, d: DemoAny) => ({
    ...d,
    id: d.id ?? d._id,
    fileUrl: getDemoFileUrl(d.fileId) ?? d.fileUrl ?? '',
    employeeId: e.id,
    employee: {
      id: e.id,
      employeeNumber: e.employeeNumber,
      fullName: e.fullName,
    },
  });

  registerDemoRoute('GET', '/employees/contracts', ({ db }) => {
    getActorOrThrow(db);
    return db.employees.flatMap((e) =>
      (e.contracts ?? []).map((c: DemoAny) => serializeContract(e, c)),
    );
  });

  registerDemoRoute('POST', '/employees/contracts', ({ body, db, save }) => {
    const emp = db.employees.find((e) => e.id === body.employeeId);
    if (!emp) demoHttpError(404, 'NOT_FOUND', 'Pegawai tidak ditemukan');
    const id = generateDemoId('ctr');
    const c = { _id: id, id, status: 'active', ...body };
    emp.contracts = emp.contracts ?? [];
    emp.contracts.unshift(c);
    save();
    return serializeContract(emp, c);
  });

  registerDemoRoute('POST', '/employees/contracts/:id/sign', ({ params, body, db, save }) => {
    for (const e of db.employees) {
      const c = (e.contracts ?? []).find((x: DemoAny) => (x.id ?? x._id) === params.id);
      if (c) {
        if (body?.signatureDataUrl !== undefined) c.signatureDataUrl = body.signatureDataUrl;
        c.signedAt = Date.now();
        save();
        return serializeContract(e, c);
      }
    }
    demoHttpError(404, 'NOT_FOUND', 'Kontrak tidak ditemukan');
  });

  registerDemoRoute('DELETE', '/employees/contracts/:id', ({ params, db, save }) => {
    for (const e of db.employees) {
      const target = (e.contracts ?? []).find((x: DemoAny) => (x.id ?? x._id) === params.id);
      if (target?.fileId) deleteDemoFile(target.fileId);
      e.contracts = (e.contracts ?? []).filter((x: DemoAny) => (x.id ?? x._id) !== params.id);
    }
    save();
    return { ok: true };
  });

  registerDemoRoute('GET', '/employees/documents', ({ db }) => {
    getActorOrThrow(db);
    return db.employees.flatMap((e) =>
      (e.documents ?? []).map((d: DemoAny) => serializeDocument(e, d)),
    );
  });

  registerDemoRoute('POST', '/employees/documents', ({ body, db, save }) => {
    const emp = db.employees.find((e) => e.id === body.employeeId);
    if (!emp) demoHttpError(404, 'NOT_FOUND', 'Pegawai tidak ditemukan');
    const id = generateDemoId('doc');
    const d = { _id: id, id, createdAt: Date.now(), ...body };
    emp.documents = emp.documents ?? [];
    emp.documents.unshift(d);
    save();
    return serializeDocument(emp, d);
  });

  registerDemoRoute('PATCH', '/employees/documents/:id/activate-signature', ({ params, db, save }) => {
    for (const e of db.employees) {
      const d = (e.documents ?? []).find((x: DemoAny) => (x.id ?? x._id) === params.id);
      if (d) {
        d.isActiveSignature = true;
        save();
        return serializeDocument(e, d);
      }
    }
    return { ok: true };
  });

  registerDemoRoute('DELETE', '/employees/documents/:id', ({ params, db, save }) => {
    for (const e of db.employees) {
      const target = (e.documents ?? []).find((x: DemoAny) => (x.id ?? x._id) === params.id);
      if (target?.fileId) deleteDemoFile(target.fileId);
      e.documents = (e.documents ?? []).filter((x: DemoAny) => (x.id ?? x._id) !== params.id);
    }
    save();
    return { ok: true };
  });

  registerDemoRoute('GET', '/employees/onboarding', () => []);
  registerDemoRoute('POST', '/employees/onboarding', ({ body }) => ({ _id: generateDemoId('onb'), ...body }));
  registerDemoRoute('PATCH', '/employees/onboarding/:id', ({ body }) => body);
  registerDemoRoute('DELETE', '/employees/onboarding/:id', () => ({ ok: true }));

  registerDemoRoute('POST', '/employees/export', ({ db, save }) => {
    const job = createDemoJob(db, 'employee_export', 'export-pegawai-template.xlsx', 'data-pegawai-demo.xlsx');
    save();
    return job;
  });

  registerDemoRoute('GET', '/employees', ({ query, db }) => {
    getActorOrThrow(db);
    let list = [...db.employees];
    if (query.search) {
      const q = query.search.toLowerCase();
      list = list.filter(
        (e) =>
          e.fullName.toLowerCase().includes(q) ||
          e.employeeNumber.toLowerCase().includes(q) ||
          String(e.departmentName ?? '').toLowerCase().includes(q),
      );
    }
    if (query.departmentId) {
      list = list.filter((e) => e.departmentId === query.departmentId);
    }
    if (query.positionId) {
      list = list.filter((e) => e.positionId === query.positionId);
    }
    if (query.includeAttendanceSummary === 'true') {
      list = list.map((e) => ({
        ...e,
        attendanceSummary: { presentDays: 20, lateDays: 1, leaveDays: 1, alphaDays: 0 },
      }));
    }
    const { items, pagination } = paginateList(list, query);
    return { items, pagination };
  });

  registerDemoRoute('GET', '/employees/:id', ({ params, db }) => {
    getActorOrThrow(db);
    const emp = db.employees.find((e) => e.id === params.id);
    if (!emp) demoHttpError(404, 'NOT_FOUND', 'Pegawai tidak ditemukan');
    return emp;
  });

  registerDemoRoute('GET', '/employees/:id/performance', ({ params, db }) => {
    const emp = db.employees.find((e) => e.id === params.id);
    return {
      employee: emp ?? null,
      attendance: { present: 20, late: 1, leave: 1, absent: 0 },
      overtimeHours: 5,
      leaveUsed: 2,
    };
  });

  registerDemoRoute('POST', '/employees', ({ body, db, save }) => {
    getActorOrThrow(db);
    const dept = db.departments.find((d) => d._id === body.departmentId);
    const pos = db.positions.find((p) => p._id === body.positionId);
    const grd = db.grades.find((g) => g._id === body.gradeId);
    const emp = {
      id: generateDemoId('emp'),
      employeeNumber: body.employeeNumber || `EMP-2026-${String(db.employees.length + 1).padStart(3, '0')}`,
      departmentName: dept?.name ?? null,
      positionName: pos?.name ?? null,
      gradeName: grd?.name ?? null,
      locations: [],
      locationIds: body.locationIds ?? [],
      isFlexibleHours: Boolean(body.isFlexibleHours),
      isActive: true,
      contracts: [],
      documents: [],
      ...body,
    };
    db.employees.unshift(emp);
    save();
    return emp;
  });

  registerDemoRoute('PATCH', '/employees/:id', ({ params, body, db, save }) => {
    const emp = db.employees.find((e) => e.id === params.id);
    if (!emp) demoHttpError(404, 'NOT_FOUND', 'Pegawai tidak ditemukan');
    Object.assign(emp, body);
    save();
    return emp;
  });

  registerDemoRoute('DELETE', '/employees/:id', ({ params, db, save }) => {
    db.employees = db.employees.filter((e) => e.id !== params.id);
    save();
    return { ok: true };
  });

  // ── Promotions ─────────────────────────────────────────────────────────────
  registerDemoRoute('GET', '/promotions', ({ query, db }) => {
    const active = db.promotions.filter((p) => p.status === 'active');
    const summary = {
      red: active.filter((p) => p.signal === 'red').length,
      yellow: active.filter((p) => p.signal === 'yellow').length,
      green: active.filter((p) => p.signal === 'green').length,
      totalActive: active.length,
    };
    const { items, pagination } = paginateList(db.promotions, query);
    return { items, summary, yellowThresholdDays: 30, pagination };
  });
  registerDemoRoute('GET', '/promotions/reminders', ({ db }) => {
    const actor = getActorOrThrow(db);
    const emp = getActorEmployee(db, actor.idUser);
    const active = db.promotions.filter((p) => p.status === 'active');
    return {
      canViewOrg: true,
      isDesignated: true,
      yellowThresholdDays: 30,
      orgReminders: active,
      myReminders: emp ? active.filter((p) => p.employeeId === emp.id) : [],
    };
  });
  registerDemoRoute('GET', '/promotions/my', ({ db }) => {
    const actor = getActorOrThrow(db);
    const emp = getActorEmployee(db, actor.idUser);
    return {
      items: emp ? db.promotions.filter((p) => p.employeeId === emp.id) : [],
      yellowThresholdDays: 30,
    };
  });
  registerDemoRoute('GET', '/promotions/employee/:id', ({ params, db }) => ({
    items: db.promotions.filter((p) => p.employeeId === params.id),
    yellowThresholdDays: 30,
  }));
  registerDemoRoute('GET', '/promotions/settings', () => ({
    yellowThresholdDays: 30,
    designatedPositionIds: ['pos-hr-mgr', 'pos-eng-spv'],
  }));
  registerDemoRoute('PUT', '/promotions/settings', ({ body }) => body);
  registerDemoRoute('POST', '/promotions', ({ body, db, save }) => {
    const emp = db.employees.find((e) => e.id === body.employeeId);
    const toPos = db.positions.find((p) => p._id === body.toPositionId);
    const toGrd = db.grades.find((g) => g._id === body.toGradeId);
    const p = {
      id: generateDemoId('prm'),
      employeeId: body.employeeId,
      employeeName: emp?.fullName ?? 'Pegawai Demo',
      employeeNumber: emp?.employeeNumber ?? 'EMP-DEMO',
      departmentName: emp?.departmentName ?? '-',
      fromPositionId: emp?.positionId ?? null,
      fromPositionName: emp?.positionName ?? '-',
      toPositionId: body.toPositionId,
      toPositionName: toPos?.name ?? '-',
      fromGradeId: emp?.gradeId ?? null,
      fromGradeName: emp?.gradeName ?? '-',
      toGradeId: body.toGradeId ?? null,
      toGradeName: toGrd?.name ?? '-',
      mode: body.mode ?? 'manual',
      intervalMonths: body.intervalMonths ?? null,
      baseDate: body.baseDate ?? null,
      targetDate: body.targetDate ?? new Date().toISOString().slice(0, 10),
      status: 'active',
      signal: 'green',
      daysRemaining: 30,
      notes: body.notes ?? '',
      appliedAt: null,
      dismissedAt: null,
      createdAt: Date.now(),
    };
    db.promotions.unshift(p);
    save();
    return p;
  });
  registerDemoRoute('PATCH', '/promotions/:id', ({ params, body, db, save }) => {
    const p = db.promotions.find((x) => x.id === params.id);
    if (!p) demoHttpError(404, 'NOT_FOUND', 'Data promosi tidak ditemukan');
    Object.assign(p, body);
    save();
    return p;
  });
  registerDemoRoute('POST', '/promotions/:id/apply', ({ params, db, save }) => {
    const p = db.promotions.find((x) => x.id === params.id);
    if (p) p.status = 'applied';
    save();
    return p ?? { ok: true };
  });
  registerDemoRoute('POST', '/promotions/:id/dismiss', ({ params, db, save }) => {
    const p = db.promotions.find((x) => x.id === params.id);
    if (p) p.status = 'dismissed';
    save();
    return p ?? { ok: true };
  });
  registerDemoRoute('DELETE', '/promotions/:id', ({ params, db, save }) => {
    db.promotions = db.promotions.filter((x) => x.id !== params.id);
    save();
    return { ok: true };
  });

  // ── Attendance ─────────────────────────────────────────────────────────────
  registerDemoRoute('GET', '/attendance/today', ({ db }) => {
    const actor = getActorOrThrow(db);
    const todayStr = new Date().toISOString().slice(0, 10);
    const emp = getActorEmployee(db, actor.idUser);
    const log = db.attendanceLogs.find(
      (l) => l.date === todayStr && (l.idUser === actor.idUser || (emp && l.employeeId === emp.id)),
    ) ?? null;
    const approvedWfaToday =
      db.wfaRequests.find(
        (r) => r.idUser === actor.idUser && r.date === todayStr && r.status === 'approved',
      ) ?? null;
    return {
      date: todayStr,
      isWorkingDay: true,
      selfAttendanceEnabled: db.systemRules.selfAttendanceEnabled ?? true,
      canAttend: true,
      attendanceBlockReason: null,
      isAdminExempt: actor.username === 'admin',
      holiday: null,
      shift: db.shifts[0] ?? null,
      log,
      approvedWfaToday,
    };
  });

  registerDemoRoute('POST', '/attendance/clock-in', ({ body, db, save }) => {
    const actor = getActorOrThrow(db);
    const emp = getActorEmployee(db, actor.idUser);
    const nowTs = Date.now();
    const todayStr = new Date(nowTs).toISOString().slice(0, 10);
    const existing = db.attendanceLogs.find((l) => l.date === todayStr && l.idUser === actor.idUser);
    if (existing) {
      return existing;
    }
    const approvedWfa =
      db.wfaRequests.find(
        (r) => r.idUser === actor.idUser && r.date === todayStr && r.status === 'approved',
      ) ?? null;
    const workMode = approvedWfa?.type ?? body?.workMode ?? 'wfo';
    const fallbackCoord =
      typeof body?.latitude === 'number' && typeof body?.longitude === 'number'
        ? `${body.latitude.toFixed(6)}, ${body.longitude.toFixed(6)}`
        : 'Kantor Pusat Jakarta';
    const resolvedLocation = approvedWfa
      ? `${approvedWfa.type.toUpperCase()}: ${approvedWfa.locationName}`
      : body?.location ?? body?.locationName ?? fallbackCoord;
    const resolvedAddress = approvedWfa
      ? approvedWfa.address ?? body?.address ?? resolvedLocation
      : body?.address ?? resolvedLocation;
    const log = {
      id: generateDemoId('att'),
      ownerId: null,
      idUser: actor.idUser,
      user: {
        idUser: actor.idUser,
        username: actor.username,
        email: actor.email ?? null,
        fullName: emp?.fullName ?? actor.username,
        employeeNumber: emp?.employeeNumber ?? '-',
      },
      date: todayStr,
      workMode,
      clockInAt: nowTs,
      clockOutAt: null,
      status: 'present',
      lateMinutes: 0,
      workMinutes: 0,
      locationName: resolvedLocation,
      clockInLocation: resolvedLocation,
      clockInAddress: resolvedAddress,
      clockInLat: typeof body?.latitude === 'number' ? body.latitude : null,
      clockInLng: typeof body?.longitude === 'number' ? body.longitude : null,
      notes: body?.notes ?? null,
      source: 'self',
      createdAt: nowTs,
      updatedAt: nowTs,
    };
    db.attendanceLogs.unshift(log);
    save();
    return log;
  });

  registerDemoRoute('POST', '/attendance/clock-out', ({ body, db, save }) => {
    const actor = getActorOrThrow(db);
    const nowTs = Date.now();
    const todayStr = new Date(nowTs).toISOString().slice(0, 10);
    const log = db.attendanceLogs.find((l) => l.date === todayStr && l.idUser === actor.idUser);
    if (!log) {
      demoHttpError(400, 'NOT_CLOCKED_IN', 'Anda belum melakukan absen masuk hari ini.');
    }
    const approvedWfa =
      db.wfaRequests.find(
        (r) => r.idUser === actor.idUser && r.date === todayStr && r.status === 'approved',
      ) ?? null;
    const fallbackCoord =
      typeof body?.latitude === 'number' && typeof body?.longitude === 'number'
        ? `${body.latitude.toFixed(6)}, ${body.longitude.toFixed(6)}`
        : 'Kantor Pusat Jakarta';
    const resolvedOutLoc = approvedWfa
      ? `${approvedWfa.type.toUpperCase()}: ${approvedWfa.locationName}`
      : body?.location ?? body?.locationName ?? fallbackCoord;
    const resolvedOutAddr = approvedWfa
      ? approvedWfa.address ?? body?.address ?? resolvedOutLoc
      : body?.address ?? resolvedOutLoc;

    log.clockOutAt = nowTs;
    log.clockOutLocation = resolvedOutLoc;
    log.clockOutAddress = resolvedOutAddr;
    log.clockOutLat = typeof body?.latitude === 'number' ? body.latitude : null;
    log.clockOutLng = typeof body?.longitude === 'number' ? body.longitude : null;
    log.workMinutes = Math.max(1, Math.round((nowTs - Number(log.clockInAt || nowTs)) / 60000));
    if (body?.notes) log.notes = body.notes;
    log.updatedAt = nowTs;
    save();
    return log;
  });

  registerDemoRoute('GET', '/attendance/logs', ({ query, db }) => {
    getActorOrThrow(db);
    const { items, pagination } = paginateList(db.attendanceLogs, query);
    return {
      items,
      summary: {
        present: db.attendanceLogs.filter((l) => l.status === 'present').length,
        late: db.attendanceLogs.filter((l) => l.status === 'late').length,
        excused: 0,
        sick: 1,
        leave: 1,
        absent: 0,
        notLogged: 0,
      },
      hasSubordinates: true,
      pagination,
    };
  });
  registerDemoRoute('POST', '/attendance/logs', ({ body, db, save }) => {
    const log = { id: generateDemoId('att'), ...body };
    db.attendanceLogs.unshift(log);
    save();
    return { log };
  });
  registerDemoRoute('PATCH', '/attendance/logs/:id', ({ params, body, db, save }) => {
    const log = db.attendanceLogs.find((l) => l.id === params.id);
    if (log) Object.assign(log, body);
    save();
    return { log };
  });
  registerDemoRoute('DELETE', '/attendance/logs/:id', ({ params, db, save }) => {
    db.attendanceLogs = db.attendanceLogs.filter((l) => l.id !== params.id);
    save();
    return { ok: true };
  });

  // Shifts & Holidays
  registerDemoRoute('GET', '/attendance/shifts', ({ db }) => db.shifts);
  registerDemoRoute('POST', '/attendance/shifts', ({ body, db, save }) => {
    const s = { id: generateDemoId('shf'), isActive: true, ...body };
    db.shifts.unshift(s);
    save();
    return { shift: s };
  });
  registerDemoRoute('PATCH', '/attendance/shifts/:id', ({ params, body, db, save }) => {
    const s = db.shifts.find((x) => x.id === params.id);
    if (s) Object.assign(s, body);
    save();
    return { shift: s };
  });
  registerDemoRoute('DELETE', '/attendance/shifts/:id', ({ params, db, save }) => {
    db.shifts = db.shifts.filter((x) => x.id !== params.id);
    save();
    return { ok: true };
  });

  registerDemoRoute('GET', '/attendance/shift-assignments', ({ db }) => db.shiftAssignments);
  registerDemoRoute('POST', '/attendance/shift-assignments', ({ body, db, save }) => {
    db.shiftAssignments.unshift({ id: generateDemoId('sa'), ...body });
    save();
    return { ok: true };
  });
  registerDemoRoute('GET', '/attendance/shift-assignments/me', ({ db }) => {
    const actor = getActorOrThrow(db);
    const raw =
      db.shiftAssignments.find((a) => a.idUser === actor.idUser) ??
      db.shiftAssignments[0] ??
      null;
    const shift = raw
      ? db.shifts.find((s) => s.id === raw.shiftId) ?? db.shifts[0] ?? null
      : db.shifts[0] ?? null;
    const assignment = raw
      ? {
          id: raw.id ?? generateDemoId('asg'),
          idUser: raw.idUser ?? actor.idUser,
          shiftId: raw.shiftId ?? shift?.id ?? '',
          effectiveDate: raw.effectiveDate ?? new Date().toISOString().slice(0, 10),
          updatedAt: raw.updatedAt ?? null,
        }
      : null;
    return { assignment, shift };
  });

  registerDemoRoute('GET', '/attendance/holidays', ({ db }) => db.holidays);
  registerDemoRoute('POST', '/attendance/holidays', ({ body, db, save }) => {
    const h = { id: generateDemoId('hol'), ...body };
    db.holidays.unshift(h);
    save();
    return { holiday: h };
  });
  registerDemoRoute('PATCH', '/attendance/holidays/:id', ({ params, body, db, save }) => {
    const h = db.holidays.find((x) => x.id === params.id);
    if (h) Object.assign(h, body);
    save();
    return { holiday: h };
  });
  registerDemoRoute('DELETE', '/attendance/holidays/:id', ({ params, db, save }) => {
    db.holidays = db.holidays.filter((x) => x.id !== params.id);
    save();
    return { ok: true };
  });

  // Leave, Overtime, WFA, SPPD
  registerDemoRoute('GET', '/attendance/leave-quotas', ({ db }) => db.leaveQuotas);
  registerDemoRoute('POST', '/attendance/leave-quotas', ({ body, db, save }) => {
    db.leaveQuotas.unshift({ id: generateDemoId('lq'), ...body });
    save();
    return { ok: true };
  });

  const registerRequestCrud = (
    basePath: string,
    key: 'leaveRequests' | 'overtimes' | 'wfaRequests' | 'sppds',
  ) => {
    registerDemoRoute('GET', basePath, ({ query, db }) => {
      const { items, pagination } = paginateList(db[key], query);
      return { items, pagination };
    });
    registerDemoRoute('POST', basePath, ({ body, db, save }) => {
      const actor = getActorOrThrow(db);
      const emp = getActorEmployee(db, actor.idUser);
      const item = {
        id: generateDemoId(key.slice(0, 3)),
        employeeId: emp?.id ?? 'emp-budi',
        employeeName: emp?.fullName ?? actor.username,
        employeeNumber: emp?.employeeNumber ?? 'EMP-DEMO',
        departmentName: emp?.departmentName ?? 'IT & Engineering',
        status: 'pending',
        createdAt: Date.now(),
        ...body,
      };
      db[key].unshift(item);
      save();
      return { item };
    });
    registerDemoRoute('PATCH', `${basePath}/:id/review`, ({ params, body, db, save }) => {
      const actor = getActorOrThrow(db);
      const item = db[key].find((x: DemoAny) => x.id === params.id);
      if (!item) demoHttpError(404, 'NOT_FOUND', 'Pengajuan tidak ditemukan');
      item.status = body.status ?? body.decision ?? 'approved';
      item.reviewNotes = body.notes ?? body.reviewNotes ?? '';
      item.reviewedByName = actor.username;
      save();
      return { item };
    });
    registerDemoRoute('DELETE', `${basePath}/:id`, ({ params, db, save }) => {
      db[key] = db[key].filter((x: DemoAny) => x.id !== params.id);
      save();
      return { ok: true };
    });
  };

  registerRequestCrud('/attendance/leaves', 'leaveRequests');
  registerRequestCrud('/attendance/overtimes', 'overtimes');
  registerRequestCrud('/attendance/wfa', 'wfaRequests');
  registerRequestCrud('/attendance/sppd', 'sppds');

  // Approval Rules
  registerDemoRoute('GET', '/attendance/approval-permissions/me', () => ({
    canApproveWfa: true,
    canApproveLeave: true,
    canApproveOvertime: true,
    canApproveReimbursement: true,
    canApproveSppd: true,
    canApprovePayroll: true,
    canApproveThr: true,
  }));
  registerDemoRoute('GET', '/attendance/approval-rules', ({ query, db }) => {
    const deptId = query.departmentId || db.approvalRules[0]?.departmentId || 'dept-it';
    const matched = db.approvalRules.find((r) => r.departmentId === deptId) ?? db.approvalRules[0] ?? {
      departmentId: deptId,
      positionHierarchyIds: [],
      wfaPositionIds: [],
      leavePositionIds: [],
      overtimePositionIds: [],
      shiftPositionIds: [],
      sppdPositionIds: [],
      reimbursementPositionIds: [],
      thrPositionIds: [],
      payrollPositionIds: [],
    };
    return {
      ...matched,
      departmentRules: db.approvalRules,
      employeeRefs: {},
    };
  });
  registerDemoRoute('PUT', '/attendance/approval-rules', ({ body, db, save }) => {
    const deptId = body?.departmentId ?? 'dept-it';
    const idx = db.approvalRules.findIndex((r) => r.departmentId === deptId);
    const updated = { ...(idx >= 0 ? db.approvalRules[idx] : {}), ...body };
    if (idx >= 0) db.approvalRules[idx] = updated;
    else db.approvalRules.push(updated);
    save();
    return {
      ...updated,
      departmentRules: db.approvalRules,
      employeeRefs: {},
    };
  });
}
