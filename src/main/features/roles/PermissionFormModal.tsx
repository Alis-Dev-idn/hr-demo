import { useEffect, useState, type FormEvent } from 'react';
import { Button, Input, Select } from '../../components/atoms';
import { AlertBanner, FormField } from '../../components/molecules';
import { Modal } from '../../components/organisms';
import { useI18n } from '../../config/i18n/context';
import { extractApiErrorMessage } from '../../lib/error';
import { createPermissionApi, updatePermissionApi } from './roles.api';
import { createPermissionFormSchema, type PermissionDto } from './roles.schema';

interface PermissionFormModalProps {
  isOpen: boolean;
  editingPermission: PermissionDto | null;
  initialType?: 'menu' | 'submenu';
  initialParentCode?: number | null;
  menuOptions?: PermissionDto[];
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export function PermissionFormModal({
  isOpen,
  editingPermission,
  initialType = 'menu',
  initialParentCode = null,
  menuOptions = [],
  onClose,
  onSuccess,
}: PermissionFormModalProps) {
  const { t } = useI18n();
  const isEdit = Boolean(editingPermission);

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState<'menu' | 'submenu'>(initialType);
  const [parentCode, setParentCode] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingPermission) {
      setCode(String(editingPermission.code));
      setName(editingPermission.name);
      setType(editingPermission.type);
      setParentCode(editingPermission.parentCode ? String(editingPermission.parentCode) : '');
    } else {
      setCode('');
      setName('');
      setType(initialType);
      setParentCode(initialParentCode ? String(initialParentCode) : '');
    }
    setFieldErrors({});
    setServerError(null);
  }, [isOpen, editingPermission, initialType, initialParentCode]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setServerError(null);

    const parsedCode = Number(code);
    const parsedParent = type === 'submenu' && parentCode.trim() !== '' ? Number(parentCode) : null;

    const schema = createPermissionFormSchema(t);
    const parsed = schema.safeParse({
      name,
      code: Number.isFinite(parsedCode) ? parsedCode : 0,
      type,
      parentCode: parsedParent,
      actions: editingPermission ? editingPermission.actions : [],
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit && editingPermission) {
        await updatePermissionApi(editingPermission.id, {
          name: parsed.data.name,
          type: parsed.data.type,
          parentCode: parsed.data.type === 'menu' ? null : (parsed.data.parentCode ?? null),
        });
        onSuccess(t.roles.permUpdateSuccess);
      } else {
        await createPermissionApi({
          code: parsed.data.code,
          name: parsed.data.name,
          type: parsed.data.type,
          ...(parsed.data.type === 'submenu' && parsed.data.parentCode
            ? { parentCode: parsed.data.parentCode }
            : {}),
          actions: [],
        });
        onSuccess(t.roles.permCreateSuccess);
      }
      onClose();
    } catch (error) {
      setServerError(extractApiErrorMessage(error, t.errors.unexpected, t.errors.network));
    } finally {
      setIsSubmitting(false);
    }
  };

  const parentSelectOptions = menuOptions
    .slice()
    .sort((a, b) => a.code - b.code)
    .map((m) => ({
      value: String(m.code),
      label: `${m.code} — ${m.name}`,
    }));

  return (
    <Modal
      isOpen={isOpen}
      title={isEdit ? t.roles.editPermission : t.roles.addPermission}
      size="md"
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {serverError ? <AlertBanner variant="error" message={serverError} /> : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField id="perm-code" label={t.roles.permCode} required error={fieldErrors.code}>
            <Input
              id="perm-code"
              type="number"
              min={1}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. 205"
              hasError={Boolean(fieldErrors.code)}
              disabled={isEdit || isSubmitting}
            />
          </FormField>

          <FormField id="perm-type" label={t.roles.permType} required>
            <Select
              id="perm-type"
              value={type}
              onChange={(val) => setType(val as 'menu' | 'submenu')}
              disabled={isSubmitting}
              options={[
                { value: 'menu', label: t.roles.permTypeMenu },
                { value: 'submenu', label: t.roles.permTypeSubmenu },
              ]}
            />
          </FormField>
        </div>

        <FormField id="perm-name" label={t.roles.permName} required error={fieldErrors.name}>
          <Input
            id="perm-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. MENU_AUDIT_LOG"
            hasError={Boolean(fieldErrors.name)}
            disabled={isSubmitting}
          />
        </FormField>

        {type === 'submenu' ? (
          <FormField
            id="perm-parent"
            label={t.roles.permParentCode}
            error={fieldErrors.parentCode}
          >
            {parentSelectOptions.length > 0 ? (
              <Select
                id="perm-parent"
                value={parentCode}
                onChange={setParentCode}
                disabled={isSubmitting}
                isSearchable
                options={parentSelectOptions}
              />
            ) : (
              <Input
                id="perm-parent"
                type="number"
                min={1}
                value={parentCode}
                onChange={(e) => setParentCode(e.target.value)}
                placeholder="e.g. 200"
                hasError={Boolean(fieldErrors.parentCode)}
                disabled={isSubmitting}
              />
            )}
          </FormField>
        ) : null}

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            {t.common.cancel}
          </Button>
          <Button type="submit" isLoading={isSubmitting} loadingText={t.common.saving}>
            {t.common.save}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
