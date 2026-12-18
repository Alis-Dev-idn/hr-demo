import { demoHttpError, registerDemoRoute } from '../demoAdapter';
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

export function registerSettingsDemoRoutes(): void {
  // Company Profile
  registerDemoRoute('GET', '/settings/company', ({ db }) => db.companyProfile);
  registerDemoRoute('PUT', '/settings/company', ({ body, db, save }) => {
    Object.assign(db.companyProfile, body);
    save();
    return db.companyProfile;
  });
  registerDemoRoute('POST', '/settings/company/logos', ({ db }) => db.companyProfile);
  registerDemoRoute('PATCH', '/settings/company/logos/:id', ({ db }) => db.companyProfile);
  registerDemoRoute('DELETE', '/settings/company/logos/:id', ({ db }) => db.companyProfile);

  // Branding
  registerDemoRoute('GET', '/settings/branding', () => ({
    appName: 'UpaJiwa',
    logoUrl: null,
    primaryColor: '#155e3b',
    primaryHoverColor: '#10492e',
    secondaryColor: '#d97706',
    tertiaryColor: '#10b981',
    surfaceColor: '#edf4f0',
  }));
  registerDemoRoute('PUT', '/settings/branding', ({ body }) => body);
  registerDemoRoute('POST', '/settings/branding/logo', () => ({ ok: true }));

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
