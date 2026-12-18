import { Save } from 'lucide-react';
import type { FormEvent, ReactNode } from 'react';
import { useI18n } from '../../config/i18n/context';
import type { UserDto } from '../../features/auth/auth.schema';
import type { FeedbackState } from '../../lib/toast';
import { Button, Card, Skeleton } from '../atoms';
import { AlertBanner, PageHeader } from '../molecules';
import { DashboardLayout } from './DashboardLayout';

interface SettingsPageShellProps {
  user: UserDto | null;
  onLogout: () => Promise<void>;
  title: string;
  subtitle: string;
  formId: string;
  canUpdate: boolean;
  isLoading: boolean;
  isSaving: boolean;
  feedback: FeedbackState | null;
  onSubmit: (e: FormEvent<HTMLFormElement>) => void;
  onDirty: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export function SettingsPageShell({
  user,
  onLogout,
  title,
  subtitle,
  formId,
  canUpdate,
  isLoading,
  isSaving,
  feedback,
  onSubmit,
  onDirty,
  children,
  footer,
}: Readonly<SettingsPageShellProps>) {
  const { t } = useI18n();

  return (
    <DashboardLayout user={user} onLogout={onLogout}>
      <div className="w-full space-y-4 sm:space-y-6">
        <PageHeader
          title={title}
          subtitle={subtitle}
          action={
            canUpdate && !isLoading ? (
              <Button type="submit" form={formId} isLoading={isSaving} loadingText={t.common.saving}>
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Simpan</span>
              </Button>
            ) : undefined
          }
        />
        {feedback ? <AlertBanner variant={feedback.variant} message={feedback.message} /> : null}
        <Card padding="lg" className="animate-card-enter">
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <form id={formId} onSubmit={onSubmit} onInputCapture={onDirty} className="space-y-4">
              {children}
            </form>
          )}
        </Card>
        {footer}
      </div>
    </DashboardLayout>
  );
}
