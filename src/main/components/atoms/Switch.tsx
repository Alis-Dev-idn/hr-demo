interface SwitchProps {
  id?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  description?: string;
}

export function Switch({
  id,
  checked,
  onChange,
  disabled = false,
  label,
  description,
}: SwitchProps) {
  return (
    <div className="flex items-center justify-between gap-3">
      {label || description ? (
        <div className="min-w-0">
          {label ? (
            <label
              htmlFor={id}
              className={`block text-sm font-medium text-neutral ${
                disabled ? 'opacity-60' : 'cursor-pointer'
              }`}
            >
              {label}
            </label>
          ) : null}
          {description ? <p className="text-xs text-neutral/65">{description}</p> : null}
        </div>
      ) : null}

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none ${
          checked ? 'border-primary bg-primary' : 'border-border bg-surface'
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out motion-reduce:transition-none ${
            checked ? 'translate-x-5.5' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );
}
