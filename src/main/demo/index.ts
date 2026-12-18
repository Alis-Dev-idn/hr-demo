import { registerDemoSeedFactory } from './demoStore';
import { createDemoSeedData } from './demoSeed';
import { registerAuthAndUserDemoRoutes } from './handlers/authAndUsers.demo';
import { registerSettingsDemoRoutes } from './handlers/settings.demo';
import { registerEmployeesAndAttendanceDemoRoutes } from './handlers/employeesAndAttendance.demo';
import { registerPayrollAndReportsDemoRoutes } from './handlers/payrollAndReports.demo';

let initialized = false;

export function initDemoMode(): void {
  if (initialized) return;
  initialized = true;
  registerDemoSeedFactory(createDemoSeedData);
  registerAuthAndUserDemoRoutes();
  registerSettingsDemoRoutes();
  registerEmployeesAndAttendanceDemoRoutes();
  registerPayrollAndReportsDemoRoutes();
}
