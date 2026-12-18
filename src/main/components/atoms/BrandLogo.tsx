import logoImg from '../../assets/img/logo.png';
import { env } from '../../config/env';
import { useBranding } from '../../features/settings/branding.context';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  tone?: 'default' | 'on-primary';
  src?: string | null;
  className?: string;
}

const IMG_SIZES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'max-h-8 w-auto max-w-[96px] object-contain',
  md: 'max-h-9 w-auto max-w-[112px] object-contain',
  lg: 'max-h-14 w-auto max-w-[180px] object-contain',
};

export function BrandLogo({
  size = 'md',
  showText = false,
  tone = 'default',
  src,
  className = '',
}: BrandLogoProps) {
  const { branding } = useBranding();
  const displayAppName = branding.appName?.trim() || env.VITE_APP_NAME;
  const displayLogo = src !== undefined ? src || logoImg : branding.logoUrl || logoImg;
  const isOnPrimary = tone === 'on-primary';
  const textColor = isOnPrimary ? 'text-white' : 'text-neutral';
  return (
    <div className={`inline-flex min-w-0 max-w-full items-center gap-2.5 ${className}`}>
      <span
        className={
          isOnPrimary
            ? 'inline-flex shrink-0 items-center justify-center rounded-xl bg-white/95 p-1.5 shadow-xs'
            : 'inline-flex shrink-0 items-center justify-center'
        }
      >
        <img
          src={displayLogo}
          alt={`${displayAppName} Logo`}
          className={`${IMG_SIZES[size]} object-contain`}
        />
      </span>
      {showText ? (
        <span
          title={displayAppName}
          className={`min-w-0 font-display font-bold leading-tight tracking-tight line-clamp-2 break-words ${
            size === 'lg' ? 'text-lg' : 'text-[15px]'
          } ${textColor}`}
        >
          {displayAppName}
        </span>
      ) : null}
    </div>
  );
}
