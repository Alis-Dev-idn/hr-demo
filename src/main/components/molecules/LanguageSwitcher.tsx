import { Globe } from 'lucide-react';
import { SUPPORTED_LOCALES } from '../../config/i18n';
import { useI18n } from '../../config/i18n/context';

interface LanguageSwitcherProps {
  tone?: 'default' | 'on-primary';
}

export function LanguageSwitcher({ tone = 'default' }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useI18n();
  const isOnPrimary = tone === 'on-primary';

  return (
    <div
      role="group"
      aria-label={t.common.languageLabel}
      className={`inline-flex items-center gap-0.5 rounded-full border p-1 ${
        isOnPrimary ? 'border-white/10 bg-primary-hover/85' : 'border-border bg-white/90 shadow-xs'
      }`}
    >
      <span
        className={`hidden pl-2 pr-1 sm:inline-flex ${isOnPrimary ? 'text-white/75' : 'text-neutral/55'}`}
        aria-hidden="true"
      >
        <Globe className="h-3.5 w-3.5" />
      </span>
      {SUPPORTED_LOCALES.map((item) => {
        const isActive = locale === item.code;
        const buttonStateClass = isOnPrimary
          ? isActive
            ? 'bg-surface text-primary font-bold shadow-xs'
            : 'text-white/85 hover:bg-white/10 hover:text-white'
          : isActive
            ? 'bg-primary text-white shadow-xs'
            : 'text-neutral/70 hover:bg-surface hover:text-neutral';
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => setLocale(item.code)}
            aria-pressed={isActive}
            className={`min-w-[32px] rounded-full px-2.5 py-1 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 sm:min-w-[36px] ${
              isOnPrimary ? 'focus-visible:ring-tertiary/60' : 'focus-visible:ring-primary/35'
            } ${buttonStateClass}`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
