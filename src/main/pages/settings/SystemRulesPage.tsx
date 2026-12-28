import { Clock, Sliders } from 'lucide-react';
import { useState } from 'react';
import { Input, Switch, TimePicker } from '../../components/atoms';
import { FormField, FormSection } from '../../components/molecules';
import { SettingsPageShell } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { PermissionActionCode, PermissionSubMenuCode } from '../../data';
import { useAuth } from '../../features/auth/auth.context';
import { getSystemRulesApi, upsertSystemRulesApi } from '../../features/settings/settings.api';
import { hasPermission } from '../../lib/rbac';
import { useUnsavedChanges } from '../../lib/unsaved-changes';
import { useSettingsForm } from '../../lib/use-settings-form';

export function SystemRulesPage() {
  const { t } = useI18n();
  const { user, logout } = useAuth();
  const canUpdate = hasPermission(user, PermissionSubMenuCode.MENU_ATURAN_SISTEM, PermissionActionCode.UPDATE);

  const [workStartTime, setWorkStartTime] = useState('09:00');
  const [workEndTime, setWorkEndTime] = useState('17:00');
  const [lateTol, setLateTol] = useState('15');
  const [workHours, setWorkHours] = useState('8');
  const [leaveDays, setLeaveDays] = useState('12');
  const [requireLoc, setRequireLoc] = useState(false);
  const [autoAlpha, setAutoAlpha] = useState(false);

  const { isLoading, isSaving, isDirty, setIsDirty, feedback, handleSubmit } = useSettingsForm({
    pageTitle: t.hrMod.rulesTitle,
    loadFn: getSystemRulesApi,
    onLoaded: (data) => {
      setWorkStartTime(data.defaultWorkStartTime ?? '09:00');
      setWorkEndTime(data.defaultWorkEndTime ?? '17:00');
      setLateTol(String(data.defaultLateToleranceMinutes));
      setWorkHours(String(data.standardWorkHoursPerDay));
      setLeaveDays(String(data.defaultAnnualLeaveDays));
      setRequireLoc(data.requireClockInLocation);
      setAutoAlpha(data.autoAlphaEnabled);
    },
    saveFn: async () => {
      return upsertSystemRulesApi({
        defaultWorkStartTime: workStartTime || '09:00',
        defaultWorkEndTime: workEndTime || '17:00',
        defaultLateToleranceMinutes: Math.max(0, Number(lateTol) || 0),
        standardWorkHoursPerDay: Math.max(1, Number(workHours) || 8),
        defaultAnnualLeaveDays: Math.max(0, Number(leaveDays) || 12),
        requireClockInLocation: requireLoc,
        autoAlphaEnabled: autoAlpha,
      });
    },
    savedMessage: t.hrMod.rulesSaved,
  });

  useUnsavedChanges(isDirty);

  return (
    <SettingsPageShell
      user={user}
      onLogout={logout}
      title={t.hrMod.rulesTitle}
      subtitle={t.hrMod.rulesSubtitle}
      formId="system-rules-form"
      canUpdate={canUpdate}
      isLoading={isLoading}
      isSaving={isSaving}
      feedback={feedback}
      onSubmit={handleSubmit}
      onDirty={() => setIsDirty(true)}
    >
              <div className="space-y-4">
                <FormSection title="Jam Kerja & Cuti Default" icon={<Clock className="h-4 w-4" />} defaultOpen>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    <FormField id="rule-start" label="Jam Masuk Default">
                      <TimePicker id="rule-start" value={workStartTime} onChange={setWorkStartTime} disabled={!canUpdate} ariaLabel="Jam Masuk Default" />
                    </FormField>
                    <FormField id="rule-end" label="Jam Pulang Default">
                      <TimePicker id="rule-end" value={workEndTime} onChange={setWorkEndTime} disabled={!canUpdate} ariaLabel="Jam Pulang Default" />
                    </FormField>
                    <FormField id="rule-late" label={t.hrMod.defaultLateTol}>
                      <Input id="rule-late" type="number" min={0} value={lateTol} onChange={(e) => setLateTol(e.target.value)} disabled={!canUpdate} />
                    </FormField>
                    <FormField id="rule-hours" label={t.hrMod.standardWorkHours}>
                      <Input id="rule-hours" type="number" min={1} max={24} value={workHours} onChange={(e) => setWorkHours(e.target.value)} disabled={!canUpdate} />
                    </FormField>
                    <FormField id="rule-leave" label={t.hrMod.defaultAnnualLeave}>
                      <Input id="rule-leave" type="number" min={0} value={leaveDays} onChange={(e) => setLeaveDays(e.target.value)} disabled={!canUpdate} />
                    </FormField>
                  </div>
                </FormSection>

                <FormSection title="Aturan Absensi & Otomatisasi" icon={<Sliders className="h-4 w-4" />} defaultOpen>
                  <div className="space-y-3">
                    <Switch id="rule-loc" checked={requireLoc} onChange={setRequireLoc} disabled={!canUpdate} label={t.hrMod.requireLocation} />
                    <Switch id="rule-alpha" checked={autoAlpha} onChange={setAutoAlpha} disabled={!canUpdate} label={t.hrMod.autoAlpha} />
                  </div>
                </FormSection>
              </div>
    </SettingsPageShell>
  );
}
