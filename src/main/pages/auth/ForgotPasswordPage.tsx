import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input } from '../../components/atoms';
import { AlertBanner, FormField } from '../../components/molecules';
import { AuthCard } from '../../components/organisms';
import { AuthLayout } from '../../components/templates';
import { useI18n } from '../../config/i18n/context';
import { forgotPasswordApi, normalizeApiError } from '../../features/auth/auth.api';
import { createForgotPasswordSchema } from '../../features/auth/auth.schema';

export function ForgotPasswordPage() {
  const { t } = useI18n();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    document.title = t.auth.forgot.pageTitle;
  }, [t.auth.forgot.pageTitle]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setApiError(null);

    const schema = createForgotPasswordSchema(t);
    const parsed = schema.safeParse({ email });

    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setEmailError(flat.email?.[0]);
      return;
    }

    setEmailError(undefined);
    setIsSubmitting(true);

    try {
      await forgotPasswordApi(parsed.data);
      setIsSuccess(true);
    } catch (error) {
      setApiError(normalizeApiError(error, t).message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <AuthCard title={t.auth.forgot.title} subtitle={t.auth.forgot.subtitle}>
        {isSuccess ? (
          <div className="space-y-5 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-tertiary/15 text-tertiary">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-bold text-neutral">
                {t.auth.forgot.successTitle}
              </h2>
              <p className="text-sm leading-relaxed text-neutral/70">
                {t.auth.forgot.successMessage}
              </p>
            </div>
            <Link
              to="/login"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-white shadow-sm shadow-primary/20 transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t.common.backToLogin}</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {apiError ? <AlertBanner variant="error" message={apiError} /> : null}

            <FormField id="email" label={t.auth.forgot.emailLabel} error={emailError}>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) {
                    setEmailError(undefined);
                  }
                }}
                placeholder={t.auth.forgot.emailPlaceholder}
                hasError={Boolean(emailError)}
                aria-invalid={Boolean(emailError)}
                aria-describedby={emailError ? 'email-error' : undefined}
                leftIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
                disabled={isSubmitting}
              />
            </FormField>

            <div className="pt-2 space-y-3">
              <Button
                type="submit"
                variant="primary"
                fullWidth
                isLoading={isSubmitting}
                loadingText={t.auth.forgot.submitting}
              >
                {t.auth.forgot.submit}
              </Button>

              <Link
                to="/login"
                className="flex h-10 items-center justify-center gap-1.5 rounded-xl text-sm font-medium text-neutral/70 transition-colors hover:bg-surface hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{t.common.backToLogin}</span>
              </Link>
            </div>
          </form>
        )}
      </AuthCard>
    </AuthLayout>
  );
}
