import { Eye, EyeOff, Lock, User } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Input } from '../../components/atoms';
import { AlertBanner, DemoBanner, FormField } from '../../components/molecules';
import { AuthCard } from '../../components/organisms';
import { AuthLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { normalizeApiError } from '../../features/auth/auth.api';
import { useAuth } from '../../features/auth/auth.context';
import { createLoginSchema } from '../../features/auth/auth.schema';

interface FieldErrors {
  username?: string;
  password?: string;
}

export function LoginPage() {
  const { t } = useI18n();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    document.title = t.auth.login.pageTitle;
  }, [t.auth.login.pageTitle]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setApiError(null);

    const schema = createLoginSchema(t);
    const parsed = schema.safeParse({ username, password });

    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        username: flat.username?.[0],
        password: flat.password?.[0],
      });
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      await login(parsed.data);
      void navigate('/dashboard', { replace: true });
    } catch (error) {
      setApiError(normalizeApiError(error, t).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const DEMO_ACCOUNTS = [
    { username: 'admin', label: 'Admin', role: 'Akses Penuh' },
    { username: 'hr.manager', label: 'HR Manager', role: 'HR & Payroll' },
    { username: 'supervisor', label: 'Supervisor', role: 'Approver' },
    { username: 'budi.santoso', label: 'Pegawai', role: 'ESS / Staf' },
  ];

  const handleQuickDemoLogin = async (demoUsername: string) => {
    setApiError(null);
    setFieldErrors({});
    setUsername(demoUsername);
    setPassword('Demo123!');
    setIsSubmitting(true);
    try {
      await login({ username: demoUsername, password: 'Demo123!' });
      void navigate('/dashboard', { replace: true });
    } catch (error) {
      setApiError(normalizeApiError(error, t).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="flex w-full max-w-md flex-col gap-4">
        <DemoBanner compact />
        <AuthCard title={t.auth.login.title} subtitle={t.auth.login.subtitle}>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {apiError ? <AlertBanner variant="error" message={apiError} /> : null}

          <FormField id="username" label={t.auth.login.usernameLabel} error={fieldErrors.username}>
            <Input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (fieldErrors.username) {
                  setFieldErrors((prev) => ({ ...prev, username: undefined }));
                }
              }}
              placeholder={t.auth.login.usernamePlaceholder}
              hasError={Boolean(fieldErrors.username)}
              aria-invalid={Boolean(fieldErrors.username)}
              aria-describedby={fieldErrors.username ? 'username-error' : undefined}
              leftIcon={<User className="h-4 w-4" aria-hidden="true" />}
              disabled={isSubmitting}
            />
          </FormField>

          <FormField
            id="password"
            label={t.auth.login.passwordLabel}
            error={fieldErrors.password}
            rightLabelSlot={
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-primary hover:text-primary-hover hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 rounded"
              >
                {t.auth.login.forgotLink}
              </Link>
            }
          >
            <Input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
              placeholder={t.auth.login.passwordPlaceholder}
              hasError={Boolean(fieldErrors.password)}
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'password-error' : undefined}
              leftIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? t.auth.login.hidePassword : t.auth.login.showPassword}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral/50 hover:bg-surface hover:text-neutral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              }
              disabled={isSubmitting}
            />
          </FormField>

          <div className="pt-2">
            <Button
              type="submit"
              variant="primary"
              fullWidth
              isLoading={isSubmitting}
              loadingText={t.auth.login.submitting}
            >
              {t.auth.login.submit}
            </Button>
          </div>
        </form>

        <div className="mt-5 border-t border-border pt-4">
          <p className="mb-2.5 text-center text-xs font-semibold uppercase tracking-wider text-neutral/60">
            Masuk Cepat Akun Demo (Password: Demo123!)
          </p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.username}
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleQuickDemoLogin(acc.username)}
                className="flex flex-col items-start rounded-xl border border-border bg-surface/60 px-3 py-2 text-left transition hover:border-primary/40 hover:bg-primary/5 disabled:opacity-60"
              >
                <span className="text-xs font-bold text-neutral">{acc.label}</span>
                <span className="text-[11px] text-neutral/60">
                  {acc.username} · {acc.role}
                </span>
              </button>
            ))}
          </div>
        </div>
      </AuthCard>
      </div>
    </AuthLayout>
  );
}
