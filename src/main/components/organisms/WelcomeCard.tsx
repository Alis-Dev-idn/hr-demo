import { Mail, ShieldCheck } from 'lucide-react';
import { useI18n } from '../../config/i18n/context';
import type { UserProfile } from '../../features/auth/auth.schema';
import { Badge } from '../atoms/Badge';
import { Card } from '../atoms/Card';

interface WelcomeCardProps {
  user: UserProfile | null;
}

export function WelcomeCard({ user }: WelcomeCardProps) {
  const { t } = useI18n();

  return (
    <Card withAccentStrip>
      <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-neutral/60">{t.dashboard.welcomePrefix}</p>
          <h1 className="font-display text-2xl font-bold tracking-tight text-neutral sm:text-3xl">
            {user?.username ?? '-'}
          </h1>
          {user?.email ? (
            <p className="inline-flex items-center gap-1.5 text-sm text-neutral/65">
              <Mail className="h-4 w-4 text-primary" aria-hidden="true" />
              <span>{user.email}</span>
            </p>
          ) : null}
        </div>

        {user?.roles.length ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-neutral/60">{t.dashboard.roleLabel}:</span>
            {user.roles.map((role) => (
              <Badge key={role} variant="secondary">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{role}</span>
              </Badge>
            ))}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
