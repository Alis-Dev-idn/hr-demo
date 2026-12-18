import { PERMISSION_CATALOG } from '../../data/permissions.data';
import { demoHttpError, registerDemoRoute } from '../demoAdapter';
import { getDemoFileUrl, saveDemoFile } from '../demoFileStore';
import { generateDemoId, type DemoAny, type DemoDatabase } from '../demoStore';

function getCurrentDemoUser(db: DemoDatabase): DemoAny | null {
  if (!db.currentUserId) return null;
  return db.users.find((u) => u.idUser === db.currentUserId) ?? null;
}

export function getActorOrThrow(db: DemoDatabase): DemoAny {
  const user = getCurrentDemoUser(db);
  if (!user) {
    demoHttpError(401, 'UNAUTHORIZED', 'Sesi demo berakhir. Silakan login kembali.');
  }
  return user;
}

function resolveUserRole(db: DemoDatabase, user: DemoAny): DemoAny | null {
  const roleId = typeof user.idRole === 'string' ? user.idRole : user.idRole?._id ?? user.idRole?.id;
  return db.roles.find((r) => r.id === roleId) ?? null;
}

export function buildUserProfile(db: DemoDatabase, user: DemoAny): DemoAny {
  const role = resolveUserRole(db, user);
  const rolePerms: DemoAny[] = Array.isArray(role?.permission) ? role.permission : [];
  const customPerms: DemoAny[] = Array.isArray(user.customPermissions) ? user.customPermissions : [];

  const permMap = new Map<number, DemoAny>();
  for (const p of rolePerms) {
    permMap.set(Number(p.code), { ...p, actions: [...(p.actions ?? [])] });
  }
  for (const p of customPerms) {
    permMap.set(Number(p.code), { ...p, actions: [...(p.actions ?? [])] });
  }

  return {
    id: user.idUser,
    username: user.username,
    email: user.email ?? null,
    avatarUrl: getDemoFileUrl(user.avatarFileId) ?? user.avatarUrl ?? null,
    roles: role ? [role.name] : ['Pegawai'],
    isAdmin: Boolean(role?.isAdmin),
    permissions: Array.from(permMap.values()),
    systemMode: 'standalone',
    featureFlags: {
      selfAttendanceEnabled: db.systemRules.selfAttendanceEnabled ?? true,
      payrollTaxBpjsEnabled: db.systemRules.payrollTaxBpjsEnabled ?? true,
      payrollReimbursementEnabled: db.systemRules.payrollReimbursementEnabled ?? true,
      payrollThrBonusEnabled: db.systemRules.payrollThrBonusEnabled ?? true,
    },
    quotaInfo: { limit: null, used: db.users.length, remaining: null, isExceeded: false },
    employeeQuotaInfo: { limit: null, used: db.employees.length, remaining: null, isExceeded: false },
  };
}

function paginate<T>(items: T[], query: Record<string, string>) {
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

export function registerAuthAndUserDemoRoutes(): void {
  // ── Auth ───────────────────────────────────────────────────────────────────
  registerDemoRoute('POST', '/auth/login', ({ body, db, save }) => {
    const username = String(body?.username ?? '').trim().toLowerCase();
    const password = String(body?.password ?? '');
    if (!username || password.length < 6) {
      demoHttpError(400, 'VALIDATION_ERROR', 'Username dan password wajib diisi (min. 6 karakter).');
    }
    const user = db.users.find(
      (u) => u.username.toLowerCase() === username || String(u.email ?? '').toLowerCase() === username,
    );
    if (!user) {
      demoHttpError(401, 'INVALID_CREDENTIALS', 'Username atau password tidak ditemukan di data demo.');
    }
    if (!user.isActive) {
      demoHttpError(403, 'ACCOUNT_INACTIVE', 'Akun ini sedang nonaktif.');
    }
    db.currentUserId = user.idUser;
    save();
    return { token: `demo-token-${user.idUser}` };
  });

  registerDemoRoute('POST', '/auth/refresh', ({ db }) => {
    const user = getCurrentDemoUser(db);
    if (!user) {
      demoHttpError(401, 'UNAUTHORIZED', 'Belum login');
    }
    return { token: `demo-token-${user.idUser}` };
  });

  registerDemoRoute('POST', '/auth/logout', ({ db, save }) => {
    db.currentUserId = null;
    save();
    return { ok: true, message: 'Logout berhasil' };
  });

  registerDemoRoute('POST', '/auth/forgot-password', () => ({
    ok: true,
    message: 'Mode Demo: Instruksi reset password disimulasikan terkirim.',
  }));

  // ── Users ──────────────────────────────────────────────────────────────────
  registerDemoRoute('GET', '/users/me', ({ db }) => {
    const user = getActorOrThrow(db);
    return { ok: true, user: buildUserProfile(db, user) };
  });

  registerDemoRoute('PATCH', '/users/me', ({ body, db, save }) => {
    const user = getActorOrThrow(db);
    if (body?.email !== undefined) user.email = body.email;
    if (body?.username !== undefined) user.username = body.username;
    save();
    return { ok: true, user: buildUserProfile(db, user) };
  });

  registerDemoRoute('POST', '/users/me/avatar', async ({ body, db, save }) => {
    const user = getActorOrThrow(db);
    const file = body?.file;
    if (!(file instanceof Blob)) {
      demoHttpError(400, 'VALIDATION_ERROR', 'File avatar tidak ditemukan.');
    }
    const stored = await saveDemoFile(file, 'avatar.webp');
    user.avatarFileId = stored.fileId;
    save();
    return {
      ok: true,
      fileId: stored.fileId,
      fileName: stored.fileName,
      mimeType: stored.mimeType,
      size: stored.size,
      avatarUrl: stored.dataUrl,
    };
  });

  registerDemoRoute('GET', '/users/me/theme', ({ db }) => {
    const user = getActorOrThrow(db);
    const prefs = user.themePreferences ?? null;
    if (!prefs) return { themePreferences: null };
    return {
      themePreferences: {
        ...prefs,
        logoUrl: getDemoFileUrl(prefs.logoFileId) ?? prefs.logoUrl ?? null,
      },
    };
  });
  registerDemoRoute('PUT', '/users/me/theme', ({ body, db, save }) => {
    const user = getActorOrThrow(db);
    user.themePreferences = {
      ...(user.themePreferences ?? {}),
      ...(body ?? {}),
    };
    save();
    return {
      themePreferences: {
        ...user.themePreferences,
        logoUrl: getDemoFileUrl(user.themePreferences.logoFileId) ?? user.themePreferences.logoUrl ?? null,
      },
    };
  });
  registerDemoRoute('POST', '/users/me/theme/logo', async ({ body, db, save }) => {
    const user = getActorOrThrow(db);
    const file = body?.file;
    if (!(file instanceof Blob)) {
      demoHttpError(400, 'VALIDATION_ERROR', 'File logo tema tidak ditemukan.');
    }
    const stored = await saveDemoFile(file, 'theme-logo.png');
    user.themePreferences = {
      ...(user.themePreferences ?? {}),
      logoFileId: stored.fileId,
    };
    save();
    return {
      fileId: stored.fileId,
      themePreferences: {
        ...user.themePreferences,
        logoUrl: stored.dataUrl,
      },
    };
  });
  registerDemoRoute('DELETE', '/users/me/theme', ({ db, save }) => {
    const user = getActorOrThrow(db);
    user.themePreferences = null;
    save();
    return { ok: true };
  });

  registerDemoRoute('GET', '/users', ({ query, db }) => {
    getActorOrThrow(db);
    let list: DemoAny[] = db.users.map((u) => {
      const role = resolveUserRole(db, u);
      const emp = db.employees.find((e) => e.idUser === u.idUser);
      return {
        ...u,
        idRole: role ? { _id: role.id, id: role.id, name: role.name, isAdmin: Boolean(role.isAdmin) } : u.idRole,
        employee: emp ? { id: emp.id, fullName: emp.fullName, employeeNumber: emp.employeeNumber } : null,
      };
    });
    if (query.search) {
      const q = query.search.toLowerCase();
      list = list.filter(
        (u) =>
          u.username.toLowerCase().includes(q) ||
          String(u.email ?? '').toLowerCase().includes(q),
      );
    }
    const { items, pagination } = paginate(list, query);
    return { items, pagination };
  });

  registerDemoRoute('GET', '/users/:id', ({ params, db }) => {
    getActorOrThrow(db);
    const u = db.users.find((x) => x.idUser === params.id);
    if (!u) demoHttpError(404, 'NOT_FOUND', 'User tidak ditemukan');
    const role = resolveUserRole(db, u);
    return {
      ...u,
      idRole: role ? { _id: role.id, id: role.id, name: role.name, isAdmin: Boolean(role.isAdmin) } : u.idRole,
    };
  });

  registerDemoRoute('POST', '/users', ({ body, db, save }) => {
    getActorOrThrow(db);
    if (Array.isArray(body?.users)) {
      const created = body.users.map((item: DemoAny) => {
        const u = {
          idUser: generateDemoId('u'),
          idRole: item.idRole || 'role-staff',
          username: item.username,
          email: item.email ?? null,
          isActive: item.isActive ?? true,
          isSystemDefault: false,
          customPermissions: item.customPermissions ?? [],
          createdAt: Date.now(),
        };
        db.users.push(u);
        return u;
      });
      save();
      return { ok: true, users: created };
    }
    const u = {
      idUser: generateDemoId('u'),
      idRole: body.idRole || 'role-staff',
      username: body.username,
      email: body.email ?? null,
      isActive: body.isActive ?? true,
      isSystemDefault: false,
      customPermissions: body.customPermissions ?? [],
      createdAt: Date.now(),
    };
    db.users.unshift(u);
    save();
    return u;
  });

  registerDemoRoute('PATCH', '/users/:id', ({ params, body, db, save }) => {
    getActorOrThrow(db);
    const u = db.users.find((x) => x.idUser === params.id);
    if (!u) demoHttpError(404, 'NOT_FOUND', 'User tidak ditemukan');
    Object.assign(u, body);
    save();
    return u;
  });

  registerDemoRoute('DELETE', '/users/:id', ({ params, db, save }) => {
    getActorOrThrow(db);
    const u = db.users.find((x) => x.idUser === params.id);
    if (u) u.isActive = false;
    save();
    return { ok: true, idUser: params.id, isActive: false, message: 'User dinonaktifkan' };
  });

  registerDemoRoute('GET', '/users/:id/permanent-impact', () => ({
    ok: true,
    subUsersCount: 0,
    linkedEmployee: null,
  }));

  registerDemoRoute('DELETE', '/users/:id/permanent', ({ params, db, save }) => {
    getActorOrThrow(db);
    db.users = db.users.filter((x) => x.idUser !== params.id);
    save();
    return { ok: true, id: params.id };
  });

  registerDemoRoute('GET', '/users/:id/feature-flags', ({ db }) => ({
    ok: true,
    featureFlags: {
      selfAttendanceEnabled: db.systemRules.selfAttendanceEnabled ?? true,
      payrollTaxBpjsEnabled: db.systemRules.payrollTaxBpjsEnabled ?? true,
      payrollReimbursementEnabled: db.systemRules.payrollReimbursementEnabled ?? true,
      payrollThrBonusEnabled: db.systemRules.payrollThrBonusEnabled ?? true,
    },
  }));

  registerDemoRoute('PUT', '/users/:id/feature-flags', ({ body, db, save }) => {
    Object.assign(db.systemRules, body);
    save();
    return { ok: true, featureFlags: body };
  });

  // ── Roles & Permissions ────────────────────────────────────────────────────
  registerDemoRoute('GET', '/role', ({ db }) => {
    getActorOrThrow(db);
    return db.roles;
  });

  registerDemoRoute('POST', '/role', ({ body, db, save }) => {
    getActorOrThrow(db);
    const role = {
      id: generateDemoId('role'),
      name: body.name,
      sortOrder: db.roles.length + 1,
      isAdmin: Boolean(body.isAdmin),
      isTemplate: false,
      ownerId: null,
      permission: body.permission ?? body.permissions ?? [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    db.roles.push(role);
    save();
    return role;
  });

  registerDemoRoute('PATCH', '/role/reorder', ({ body, db, save }) => {
    const ids: string[] = Array.isArray(body?.roleIds) ? body.roleIds : [];
    ids.forEach((id, idx) => {
      const r = db.roles.find((x) => x.id === id);
      if (r) r.sortOrder = idx + 1;
    });
    db.roles.sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
    save();
    return db.roles;
  });

  registerDemoRoute('PATCH', '/role/:id', ({ params, body, db, save }) => {
    getActorOrThrow(db);
    const role = db.roles.find((r) => r.id === params.id);
    if (!role) demoHttpError(404, 'NOT_FOUND', 'Role tidak ditemukan');
    Object.assign(role, body, { updatedAt: Date.now() });
    save();
    return role;
  });

  registerDemoRoute('DELETE', '/role/:id', ({ params, db, save }) => {
    getActorOrThrow(db);
    db.roles = db.roles.filter((r) => r.id !== params.id);
    save();
    return { ok: true, id: params.id, message: 'Role dihapus' };
  });

  registerDemoRoute('GET', '/role/permission', () =>
    PERMISSION_CATALOG.map((p) => ({
      id: `perm-${p.code}`,
      code: p.code,
      name: p.name,
      description: p.name,
      type: p.type,
      parentCode: p.parentCode ?? null,
      actions: [...p.actions],
    })),
  );

  // ── Notifications & Audit Logs ─────────────────────────────────────────────
  registerDemoRoute('GET', '/notifications', ({ query, db }) => {
    getActorOrThrow(db);
    const unreadCount = db.notifications.filter((n) => !n.isRead).length;
    const filtered =
      query.unreadOnly === 'true'
        ? db.notifications.filter((n) => !n.isRead)
        : db.notifications;
    const { items, pagination } = paginate(filtered, query);
    return {
      items,
      unreadCount,
      pagination,
    };
  });

  registerDemoRoute('PATCH', '/notifications/:id/read', ({ params, db, save }) => {
    const n = db.notifications.find((x) => x.id === params.id);
    if (n) {
      n.isRead = true;
      n.readAt = Date.now();
    }
    save();
    return { id: params.id, isRead: true };
  });

  registerDemoRoute('POST', '/notifications/read-all', ({ db, save }) => {
    let updatedCount = 0;
    const now = Date.now();
    db.notifications.forEach((n) => {
      if (!n.isRead) {
        n.isRead = true;
        n.readAt = now;
        updatedCount += 1;
      }
    });
    save();
    return { updatedCount };
  });

  registerDemoRoute('GET', '/audit-logs', ({ query, db }) => {
    getActorOrThrow(db);
    const { items, pagination } = paginate(db.auditLogs, query);
    return { ok: true, items, pagination };
  });

  registerDemoRoute('GET', '/audit-logs/daily', ({ db }) => ({
    items: [
      {
        date: new Date().toISOString().slice(0, 10),
        totalActions: db.auditLogs.length,
        createCount: db.auditLogs.filter((a) => a.action === 'CREATE').length,
        updateCount: db.auditLogs.filter((a) => a.action === 'UPDATE').length,
        deleteCount: db.auditLogs.filter((a) => a.action === 'DELETE').length,
        actorsCount: 2,
        modules: ['payroll', 'attendance'],
        latestAt: Date.now(),
      },
    ],
    pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
  }));
}
