export type DemoAny = Record<string, any>;

export interface DemoDatabase {
  version: number;
  currentUserId: string | null;
  users: DemoAny[];
  roles: DemoAny[];
  companyProfile: DemoAny;
  appBranding?: DemoAny;
  departments: DemoAny[];
  positions: DemoAny[];
  grades: DemoAny[];
  locations: DemoAny[];
  approvalRules: DemoAny[];
  systemRules: DemoAny;
  employees: DemoAny[];
  promotions: DemoAny[];
  attendanceLogs: DemoAny[];
  shifts: DemoAny[];
  shiftAssignments: DemoAny[];
  holidays: DemoAny[];
  leaveRequests: DemoAny[];
  leaveQuotas: DemoAny[];
  overtimes: DemoAny[];
  wfaRequests: DemoAny[];
  payrollComponents: DemoAny[];
  salaryStructures: DemoAny[];
  taxBpjsConfig: DemoAny;
  payrollRuns: DemoAny[];
  payslips: DemoAny[];
  reimbursements: DemoAny[];
  sppds: DemoAny[];
  thrBonuses: DemoAny[];
  notifications: DemoAny[];
  auditLogs: DemoAny[];
  dataDumpHistory: DemoAny[];
  dataDumpSchedule: DemoAny;
  jobs: Record<string, DemoAny>;
}

const STORAGE_KEY = 'hr_demo_db_v1';
const DB_VERSION = 9;

let seedFactory: (() => DemoDatabase) | null = null;
let memoryDb: DemoDatabase | null = null;

export function registerDemoSeedFactory(factory: () => DemoDatabase): void {
  seedFactory = factory;
}

function createInitialDb(): DemoDatabase {
  if (seedFactory) {
    return seedFactory();
  }
  return {
    version: DB_VERSION,
    currentUserId: null,
    users: [],
    roles: [],
    companyProfile: {},
    departments: [],
    positions: [],
    grades: [],
    locations: [],
    approvalRules: [],
    systemRules: {},
    employees: [],
    promotions: [],
    attendanceLogs: [],
    shifts: [],
    shiftAssignments: [],
    holidays: [],
    leaveRequests: [],
    leaveQuotas: [],
    overtimes: [],
    wfaRequests: [],
    payrollComponents: [],
    salaryStructures: [],
    taxBpjsConfig: {},
    payrollRuns: [],
    payslips: [],
    reimbursements: [],
    sppds: [],
    thrBonuses: [],
    notifications: [],
    auditLogs: [],
    dataDumpHistory: [],
    dataDumpSchedule: {
      enabled: false,
      targetUserId: 'all',
      format: 'zip',
      intervalDays: 7,
      runTime: '02:00',
      lastRunAt: null,
      nextRunAt: null,
      updatedAt: null,
    },
    jobs: {},
  };
}

export function getDemoDb(): DemoDatabase {
  if (memoryDb) return memoryDb;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DemoDatabase;
        if (parsed && parsed.version === DB_VERSION) {
          memoryDb = parsed;
          return memoryDb;
        }
      }
    } catch {
      // Fallback to fresh seed if localStorage is corrupted
    }
  }
  memoryDb = createInitialDb();
  saveDemoDb(memoryDb);
  return memoryDb;
}

export function saveDemoDb(db: DemoDatabase): void {
  memoryDb = db;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }
}

export function resetDemoDb(): DemoDatabase {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  memoryDb = createInitialDb();
  saveDemoDb(memoryDb);
  return memoryDb;
}

export function generateDemoId(prefix = 'demo'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
