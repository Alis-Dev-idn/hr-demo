import { Plus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../../config/i18n/context';
import type { PermissionActionCode } from '../../data';
import type { PermissionDto } from '../../features/roles/roles.schema';
import { Button, Select } from '../atoms';

interface PermissionPickerProps {
  permissions: PermissionDto[];
  existingCodes: Set<number>;
  actorIsSuperAdmin: boolean;
  actorPermMap: Map<number, Set<PermissionActionCode>>;
  disabled?: boolean;
  hideExistingParents?: boolean;
  onAddCodes: (codes: number[], parentCode: number) => void;
}

const ALL_SUBMENUS_VALUE = '__ALL__';

export function PermissionPicker({
  permissions,
  existingCodes,
  actorIsSuperAdmin,
  actorPermMap,
  disabled = false,
  hideExistingParents = false,
  onAddCodes,
}: PermissionPickerProps) {
  const { t } = useI18n();
  const [selectedParent, setSelectedParent] = useState('');
  const [selectedTarget, setSelectedTarget] = useState('');

  const allowedPermissions = useMemo(
    () => permissions.filter((p) => actorIsSuperAdmin || actorPermMap.has(p.code)),
    [permissions, actorIsSuperAdmin, actorPermMap],
  );

  const parentMenus = useMemo(() => {
    const parents = allowedPermissions
      .filter((p) => p.type === 'menu')
      .sort((a, b) => a.code - b.code);

    if (hideExistingParents) {
      const existingParentCodes = new Set<number>();
      for (const code of existingCodes) {
        const matched = allowedPermissions.find((item) => item.code === code);
        const parentCode =
          matched?.type === 'menu'
            ? matched.code
            : (matched?.parentCode ?? Math.floor(code / 100) * 100);
        existingParentCodes.add(parentCode);
      }
      return parents.filter((parent) => !existingParentCodes.has(parent.code));
    }

    return parents.filter((parent) => {
      const parentAvailable = !existingCodes.has(parent.code);
      const hasAvailableChild = allowedPermissions.some(
        (sub) => sub.type === 'submenu' && sub.parentCode === parent.code && !existingCodes.has(sub.code),
      );
      return parentAvailable || hasAvailableChild;
    });
  }, [allowedPermissions, existingCodes, hideExistingParents]);

  const childOptions = useMemo(() => {
    if (!selectedParent) return [];
    const parentCode = Number(selectedParent);
    const parentObj = allowedPermissions.find((p) => p.code === parentCode && p.type === 'menu');
    const availableSubs = allowedPermissions
      .filter(
        (p) =>
          p.type === 'submenu' &&
          p.parentCode === parentCode &&
          !existingCodes.has(p.code),
      )
      .sort((a, b) => a.code - b.code);

    const options: Array<{ value: string; label: string }> = [];
    const totalToAddCount =
      (parentObj && !existingCodes.has(parentObj.code) ? 1 : 0) + availableSubs.length;

    if (totalToAddCount > 1) {
      options.push({
        value: ALL_SUBMENUS_VALUE,
        label: t.roles.pickAllSubmenus.replace('{count}', String(availableSubs.length)),
      });
    }

    if (parentObj && !existingCodes.has(parentObj.code)) {
      options.push({
        value: String(parentObj.code),
        label: `${parentObj.code} — ${parentObj.name} (${t.roles.permTypeMenu})`,
      });
    }

    for (const sub of availableSubs) {
      options.push({
        value: String(sub.code),
        label: `${sub.code} — ${sub.name}`,
      });
    }

    return options;
  }, [selectedParent, allowedPermissions, existingCodes, t.roles.pickAllSubmenus, t.roles.permTypeMenu]);

  useEffect(() => {
    if (!selectedParent) {
      setSelectedTarget('');
      return;
    }
    if (childOptions.length > 0 && childOptions[0]) {
      setSelectedTarget(childOptions[0].value);
    } else {
      setSelectedTarget('');
    }
  }, [selectedParent, childOptions]);

  const handleAdd = () => {
    if (disabled || !selectedParent || !selectedTarget) return;
    const parentCode = Number(selectedParent);
    const codesToAdd: number[] = [];

    if (selectedTarget === ALL_SUBMENUS_VALUE) {
      if (!existingCodes.has(parentCode)) {
        const hasParent = allowedPermissions.some((p) => p.code === parentCode);
        if (hasParent) codesToAdd.push(parentCode);
      }
      for (const p of allowedPermissions) {
        if (p.type === 'submenu' && p.parentCode === parentCode && !existingCodes.has(p.code)) {
          codesToAdd.push(p.code);
        }
      }
    } else {
      const targetCode = Number(selectedTarget);
      if (Number.isFinite(targetCode)) {
        if (
          targetCode !== parentCode &&
          !existingCodes.has(parentCode) &&
          allowedPermissions.some((p) => p.code === parentCode)
        ) {
          codesToAdd.push(parentCode);
        }
        codesToAdd.push(targetCode);
      }
    }

    if (codesToAdd.length > 0) {
      onAddCodes(codesToAdd, parentCode);
      setSelectedParent('');
      setSelectedTarget('');
    }
  };

  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
      <div className="flex-1">
        <Select
          value={selectedParent}
          onChange={setSelectedParent}
          isSearchable
          placeholder={t.roles.pickParentPlaceholder}
          ariaLabel={t.roles.pickParentPlaceholder}
          disabled={disabled || parentMenus.length === 0}
          options={parentMenus.map((p) => ({
            value: String(p.code),
            label: `${p.code} — ${p.name}`,
          }))}
        />
      </div>

      {selectedParent ? (
        <div className="flex-1 animate-card-enter">
          <Select
            value={selectedTarget}
            onChange={setSelectedTarget}
            isSearchable
            placeholder={t.roles.pickSubmenuPlaceholder}
            ariaLabel={t.roles.pickSubmenuPlaceholder}
            disabled={disabled || childOptions.length === 0}
            options={childOptions}
          />
        </div>
      ) : null}

      <Button
        type="button"
        onClick={handleAdd}
        disabled={!selectedParent || !selectedTarget || disabled}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span>{t.roles.roleAddPermBtn}</span>
      </Button>
    </div>
  );
}
