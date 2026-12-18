import { demoHttpError, registerDemoRoute } from '../demoAdapter';
import { deleteDemoFile, getDemoFileUrl, saveDemoFile } from '../demoFileStore';
import { generateDemoId, type DemoAny } from '../demoStore';

const DEMO_REGIONS: Record<string, Array<{ code: string; name: string; level: string; parentCode?: string }>> = {
  province: [
    { code: '31', name: 'DKI JAKARTA', level: 'province' },
    { code: '32', name: 'JAWA BARAT', level: 'province' },
  ],
  regency: [
    { code: '3171', name: 'KOTA ADM. JAKARTA SELATAN', level: 'regency', parentCode: '31' },
    { code: '3273', name: 'KOTA BANDUNG', level: 'regency', parentCode: '32' },
  ],
  district: [
    { code: '317106', name: 'KEBAYORAN BARU', level: 'district', parentCode: '3171' },
    { code: '327319', name: 'COBLONG', level: 'district', parentCode: '3273' },
  ],
  village: [
    { code: '3171061001', name: 'SENAYAN', level: 'village', parentCode: '317106' },
    { code: '3273191001', name: 'DAGO', level: 'village', parentCode: '327319' },
  ],
  postal_code: [
    { code: '12190', name: '12190', level: 'postal_code', parentCode: '3171061001' },
    { code: '40135', name: '40135', level: 'postal_code', parentCode: '3273191001' },
  ],
};

function createCrudHandlers(
  basePath: string,
  key: 'departments' | 'positions' | 'grades' | 'locations',
  codePrefix: string,
) {
  registerDemoRoute('GET', basePath, ({ query, db }) => {
    let items: DemoAny[] = [...db[key]];
    if (query.departmentId && key === 'positions') {
      items = items.filter((p) => p.departmentId === query.departmentId);
    }
    return items;
  });

  registerDemoRoute('POST', basePath, ({ body, db, save }) => {
    const nextNum = String(db[key].length + 1).padStart(7, '0');
    const item = {
      _id: generateDemoId(key.slice(0, 3)),
      code: `${codePrefix}${nextNum}`,
      isActive: true,
      ...body,
    };
    db[key].unshift(item);
    save();
    return item;
  });

  registerDemoRoute('PATCH', `${basePath}/:id`, ({ params, body, db, save }) => {
    const item = db[key].find((x: DemoAny) => x._id === params.id);
    if (!item) demoHttpError(404, 'NOT_FOUND', 'Data tidak ditemukan');
    Object.assign(item, body);
    save();
    return item;
  });

  registerDemoRoute('DELETE', `${basePath}/:id`, ({ params, db, save }) => {
    db[key] = db[key].filter((x: DemoAny) => x._id !== params.id);
    save();
    return { ok: true };
  });
}

export function buildDemoCompanyProfile(db: DemoAny, source?: DemoAny) {
  const base = source ?? db.companyProfile;
  const logos = Array.isArray(base?.logos)
    ? base.logos.map((l: DemoAny) => {
        const id = l._id ?? l.id ?? generateDemoId('logo');
        return {
          ...l,
          _id: id,
          id,
          label: l.label ?? l.fileName ?? 'Logo Perusahaan',
          url: getDemoFileUrl(l.fileId) ?? l.url ?? '',
          fileName: l.fileName ?? l.label ?? 'logo.png',
          mimeType: l.mimeType ?? 'image/png',
          sizeBytes: typeof l.sizeBytes === 'number' ? l.sizeBytes : 0,
          isPrimary: Boolean(l.isPrimary),
          uploadedAt: l.uploadedAt ?? l.createdAt,
        };
      })
    : [];
  return { ...base, logos };
}

export function registerSettingsDemoRoutes(): void {
  const buildCompanyProfile = (db: DemoAny) => buildDemoCompanyProfile(db);

  // Company Profile
  registerDemoRoute('GET', '/settings/company', ({ db }) => buildCompanyProfile(db));
  registerDemoRoute('PUT', '/settings/company', ({ body, db, save }) => {
    Object.assign(db.companyProfile, body);
    save();
    return buildCompanyProfile(db);
  });
  registerDemoRoute('POST', '/settings/company/logos', async ({ body, query, db, save }) => {
    const file = body?.file;
    if (!(file instanceof Blob)) {
      demoHttpError(400, 'VALIDATION_ERROR', 'File logo perusahaan tidak ditemukan.');
    }
    const stored = await saveDemoFile(file, 'company-logo.png');
    db.companyProfile.logos = Array.isArray(db.companyProfile.logos) ? db.companyProfile.logos : [];
    const isFirst = db.companyProfile.logos.length === 0;
    const id = generateDemoId('logo');
    db.companyProfile.logos.push({
      _id: id,
      id,
      fileId: stored.fileId,
      label: query?.label?.trim() || stored.fileName,
      fileName: stored.fileName,
      mimeType: stored.mimeType,
      sizeBytes: stored.size,
      isPrimary: isFirst,
      uploadedAt: stored.createdAt,
    });
    save();
    return buildCompanyProfile(db);
  });
  registerDemoRoute('PATCH', '/settings/company/logos/:id', ({ params, body, db, save }) => {
    const logos = Array.isArray(db.companyProfile.logos) ? db.companyProfile.logos : [];
    for (const logo of logos) {
      if ((logo._id ?? logo.id) === params.id) {
        if (body?.label !== undefined) logo.label = body.label;
        if (body?.isPrimary === true) logo.isPrimary = true;
      } else if (body?.isPrimary === true) {
        logo.isPrimary = false;
      }
    }
    save();
    return buildCompanyProfile(db);
  });
  registerDemoRoute('DELETE', '/settings/company/logos/:id', ({ params, db, save }) => {
    const logos = Array.isArray(db.companyProfile.logos) ? db.companyProfile.logos : [];
    const target = logos.find((l: DemoAny) => (l._id ?? l.id) === params.id);
    if (target?.fileId) deleteDemoFile(target.fileId);
    db.companyProfile.logos = logos.filter((l: DemoAny) => (l._id ?? l.id) !== params.id);
    save();
    return buildCompanyProfile(db);
  });

  // Branding
  const defaultBranding: DemoAny = {
    appName: 'UpaJiwa',
    logoFileId: null as string | null,
    logoUrl: null as string | null,
    primaryColor: '#155e3b',
    primaryHoverColor: '#10492e',
    secondaryColor: '#d97706',
    tertiaryColor: '#10b981',
    surfaceColor: '#edf4f0',
  };
  registerDemoRoute('GET', '/settings/branding', ({ db }) => {
    const branding = { ...defaultBranding, ...(db.appBranding ?? {}) };
    return {
      ...branding,
      logoUrl: getDemoFileUrl(branding.logoFileId) ?? branding.logoUrl ?? null,
    };
  });
  registerDemoRoute('PUT', '/settings/branding', ({ body, db, save }) => {
    const updated = { ...defaultBranding, ...(db.appBranding ?? {}), ...(body ?? {}) };
    db.appBranding = updated;
    save();
    return {
      ...updated,
      logoUrl: getDemoFileUrl(updated.logoFileId) ?? updated.logoUrl ?? null,
    };
  });
  registerDemoRoute('POST', '/settings/branding/logo', async ({ body, db, save }) => {
    const file = body?.file;
    if (!(file instanceof Blob)) {
      demoHttpError(400, 'VALIDATION_ERROR', 'File logo branding tidak ditemukan.');
    }
    const stored = await saveDemoFile(file, 'app-logo.png');
    db.appBranding = { ...defaultBranding, ...(db.appBranding ?? {}), logoFileId: stored.fileId };
    save();
    return { fileId: stored.fileId, logoUrl: stored.dataUrl };
  });

  // System Rules
  registerDemoRoute('GET', '/settings/rules', ({ db }) => db.systemRules);
  registerDemoRoute('PUT', '/settings/rules', ({ body, db, save }) => {
    Object.assign(db.systemRules, body);
    save();
    return db.systemRules;
  });

  // Regions
  registerDemoRoute('GET', '/settings/regions', ({ query }) => {
    const level = query.level ?? 'province';
    const list = DEMO_REGIONS[level] ?? [];
    if (query.parentCode) {
      return list.filter((r) => r.parentCode === query.parentCode);
    }
    return list;
  });
  registerDemoRoute('GET', '/settings/regions/browse', ({ query }) => {
    const level = query.level ?? 'province';
    const items = DEMO_REGIONS[level] ?? [];
    return { items, pagination: { page: 1, limit: 50, total: items.length, totalPages: 1 } };
  });
  registerDemoRoute('GET', '/settings/regions/status', () => ({
    totalRegions: 10,
    lastSyncedAt: Date.now() - 86400000,
    source: 'demo-seed',
  }));
  registerDemoRoute('POST', '/settings/regions/sync', () => ({
    ok: true,
    synced: 10,
    message: 'Mode Demo: Sinkronisasi wilayah simulasi selesai.',
  }));

  // Master Data CRUD
  createCrudHandlers('/settings/departments', 'departments', 'DPN');
  createCrudHandlers('/settings/positions', 'positions', 'JBT');
  createCrudHandlers('/settings/grades', 'grades', 'GOL');
  createCrudHandlers('/settings/locations', 'locations', 'LKS');
}
