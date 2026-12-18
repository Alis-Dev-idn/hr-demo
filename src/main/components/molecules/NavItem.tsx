import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface NavItemProps {
  label: string;
  icon: ReactNode;
  active?: boolean;
  tone?: 'default' | 'on-primary';
  collapsed?: boolean;
  to?: string;
  href?: string;
  onClick?: () => void;
}

export function NavItem({
  label,
  icon,
  active = false,
  tone = 'default',
  collapsed = false,
  to,
  href = '#',
  onClick,
}: NavItemProps) {
  const isOnPrimary = tone === 'on-primary';
  const stateClasses = isOnPrimary
    ? active
      ? 'bg-tertiary text-neutral font-bold shadow-sm'
      : 'text-white/85 hover:bg-white/10 hover:text-white'
    : active
      ? 'bg-primary text-white shadow-sm shadow-primary/20'
      : 'text-neutral/75 hover:bg-surface hover:text-neutral';

  const classes = `flex h-11 items-center ${collapsed ? 'justify-center px-0' : 'gap-3 px-3.5'} rounded-xl text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 ${
    isOnPrimary ? 'focus-visible:ring-tertiary/60' : 'focus-visible:ring-primary/35'
  } ${stateClasses}`;

  if (to) {
    return (
      <Link
        to={to}
        onClick={onClick}
        title={collapsed ? label : undefined}
        aria-label={collapsed ? label : undefined}
        aria-current={active ? 'page' : undefined}
        className={classes}
      >
        <span className="shrink-0" aria-hidden="true">
          {icon}
        </span>
        {!collapsed ? <span className="truncate">{label}</span> : null}
      </Link>
    );
  }

  return (
    <a
      href={href}
      onClick={(e) => {
        if (href === '#' || href.startsWith('#')) {
          e.preventDefault();
        }
        onClick?.();
      }}
      title={collapsed ? label : undefined}
      aria-label={collapsed ? label : undefined}
      aria-current={active ? 'page' : undefined}
      className={classes}
    >
      <span className="shrink-0" aria-hidden="true">
        {icon}
      </span>
      {!collapsed ? <span className="truncate">{label}</span> : null}
    </a>
  );
}
