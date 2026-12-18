import { Link } from 'react-router-dom';
import { Badge } from '../atoms/Badge';

interface UserChipProps {
  username: string;
  role?: string;
  to?: string;
  title?: string;
  tone?: 'default' | 'on-primary';
  className?: string;
}

export function UserChip({
  username,
  role,
  to,
  title,
  tone = 'default',
  className = '',
}: UserChipProps) {
  const isOnPrimary = tone === 'on-primary';
  const baseClass = `inline-flex items-center gap-2 rounded-full border py-1 pl-3 pr-2 transition-colors ${
    isOnPrimary
      ? `border-white/20 bg-white/10 ${
          to
            ? 'hover:border-white/40 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary/60'
            : ''
        }`
      : `border-border bg-surface/70 ${
          to
            ? 'hover:border-primary/40 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35'
            : ''
        }`
  } ${className}`;

  const content = (
    <>
      <span className={`text-xs font-semibold ${isOnPrimary ? 'text-white' : 'text-neutral'}`}>
        {username}
      </span>
      {role ? <Badge variant="secondary">{role}</Badge> : null}
    </>
  );

  if (to) {
    return (
      <Link to={to} title={title} className={baseClass}>
        {content}
      </Link>
    );
  }

  return <div className={baseClass}>{content}</div>;
}
