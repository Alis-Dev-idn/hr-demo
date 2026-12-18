import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { SUBMENU_CAPABILITIES, type PermissionActionCode } from '../../data';
import { Badge, Checkbox } from '../atoms';

interface SubmenuCapabilityTreeProps {
  code: number;
  selectedActions: PermissionActionCode[];
  isReadOnly?: boolean;
  actorIsSuperAdmin: boolean;
  allowedActions?: Set<string>;
  idPrefix: string;
  onToggleAction: (action: PermissionActionCode) => void;
  className?: string;
}

export function SubmenuCapabilityTree({
  code,
  selectedActions,
  isReadOnly = false,
  actorIsSuperAdmin,
  allowedActions,
  idPrefix,
  onToggleAction,
  className = '',
}: Readonly<SubmenuCapabilityTreeProps>) {
  const capabilities = SUBMENU_CAPABILITIES[code];
  const activeCount = capabilities
    ? capabilities.filter((cap) => selectedActions.includes(cap.action)).length
    : 0;
  const [isExpanded, setIsExpanded] = useState(activeCount > 0);

  if (!capabilities || capabilities.length === 0) {
    return null;
  }

  return (
    <div className={`border-l-2 border-primary/20 pl-3.5 ${className}`}>
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="inline-flex items-center gap-1.5 rounded-md py-1 text-xs font-medium text-neutral/75 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
      >
        {isExpanded ? (
          <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>Sub-fitur / Hak Akses Khusus</span>
        <Badge variant={activeCount > 0 ? 'primary' : 'neutral'} className="text-[10px]">
          {activeCount}/{capabilities.length}
        </Badge>
      </button>

      {isExpanded ? (
        <div className="mt-1.5 space-y-2 pl-2">
          {capabilities.map((cap) => {
            const actionAllowed = actorIsSuperAdmin || Boolean(allowedActions?.has(cap.action));
            return (
              <div key={cap.action} className="flex flex-col gap-0.5">
                <Checkbox
                  id={`${idPrefix}-${code}-${cap.action}`}
                  label={cap.label}
                  checked={selectedActions.includes(cap.action)}
                  disabled={isReadOnly || !actionAllowed}
                  onChange={() => onToggleAction(cap.action)}
                />
                <span className="pl-6 text-[11px] text-neutral/55">{cap.description}</span>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
