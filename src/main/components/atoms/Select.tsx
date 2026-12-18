import { useState } from 'react';
import ReactSelect, { type StylesConfig } from 'react-select';
import { buildSelectStyles } from './select-theme';

export interface SelectOption {
  value: string;
  label: string;
  isDisabled?: boolean;
}

interface SelectProps {
  id?: string;
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hasError?: boolean;
  disabled?: boolean;
  isSearchable?: boolean;
  isClearable?: boolean;
  isLoading?: boolean;
  onMenuOpen?: () => void;
  ariaLabel?: string;
  className?: string;
}

export function Select({
  id,
  options,
  value,
  onChange,
  placeholder,
  hasError = false,
  disabled = false,
  isSearchable = false,
  isClearable = true,
  isLoading = false,
  onMenuOpen,
  ariaLabel,
  className = '',
}: SelectProps) {
  const [isFocused, setIsFocused] = useState(false);
  const emptyOption = options.find((opt) => opt.value === '');
  const selectableOptions = options.filter((opt) => opt.value !== '');
  const resolvedPlaceholder = placeholder ?? emptyOption?.label ?? 'Pilih...';
  const selectedOption = value
    ? (selectableOptions.find((opt) => opt.value === value) ?? null)
    : null;

  const customStyles: StylesConfig<SelectOption, false> = buildSelectStyles({
    disabled,
    hasError,
    isFocused,
    dimOnSearch: true,
  });

  return (
    <ReactSelect<SelectOption, false>
      inputId={id}
      aria-label={ariaLabel}
      options={selectableOptions}
      value={selectedOption}
      onChange={(option) => onChange(option?.value ?? '')}
      placeholder={resolvedPlaceholder}
      isDisabled={disabled}
      isSearchable={isSearchable}
      isClearable={isClearable}
      isLoading={isLoading}
      loadingMessage={() => 'Memuat data...'}
      onMenuOpen={onMenuOpen}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      styles={customStyles}
      menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
      menuPosition="fixed"
      className={className}
    />
  );
}

interface MultiSelectProps {
  id?: string;
  options: SelectOption[];
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  hasError?: boolean;
  disabled?: boolean;
  isSearchable?: boolean;
  onMenuOpen?: () => void;
  ariaLabel?: string;
  className?: string;
}

export function MultiSelect({
  id,
  options,
  values,
  onChange,
  placeholder,
  hasError = false,
  disabled = false,
  isSearchable = true,
  onMenuOpen,
  ariaLabel,
  className = '',
}: MultiSelectProps) {
  const selectedOptions = options.filter((opt) => values.includes(opt.value));

  const customStyles: StylesConfig<SelectOption, true> = {
    control: (base, state) => ({
      ...base,
      minHeight: '44px',
      borderRadius: '0.75rem',
      backgroundColor: disabled ? 'rgba(237, 244, 240, 0.6)' : '#ffffff',
      borderColor: hasError
        ? '#dc2626'
        : state.isFocused
          ? '#155e3b'
          : '#d6e3dc',
      boxShadow: state.isFocused
        ? hasError
          ? '0 0 0 2px rgba(220, 38, 38, 0.2)'
          : '0 0 0 2px rgba(21, 94, 59, 0.2)'
        : 'none',
      fontSize: '0.875rem',
      cursor: disabled ? 'not-allowed' : 'pointer',
      transition: 'border-color 150ms ease, box-shadow 150ms ease',
      '&:hover': {
        borderColor: hasError ? '#dc2626' : '#155e3b',
      },
    }),
    valueContainer: (base) => ({
      ...base,
      padding: '4px 10px',
      gap: '4px',
    }),
    multiValue: (base) => ({
      ...base,
      borderRadius: '9999px',
      backgroundColor: 'rgba(21, 94, 59, 0.1)',
      paddingLeft: '4px',
      paddingRight: '2px',
    }),
    multiValueLabel: (base) => ({
      ...base,
      color: '#155e3b',
      fontWeight: 600,
      fontSize: '0.75rem',
    }),
    multiValueRemove: (base) => ({
      ...base,
      color: '#155e3b',
      borderRadius: '9999px',
      '&:hover': {
        backgroundColor: '#155e3b',
        color: '#ffffff',
      },
    }),
    placeholder: (base) => ({
      ...base,
      color: 'rgba(19, 35, 27, 0.45)',
    }),
    indicatorSeparator: () => ({
      display: 'none',
    }),
    menuPortal: (base) => ({
      ...base,
      zIndex: 60,
    }),
    menu: (base) => ({
      ...base,
      borderRadius: '0.75rem',
      border: '1px solid #d6e3dc',
      boxShadow: '0 10px 25px -5px rgba(19, 35, 27, 0.12)',
      overflow: 'hidden',
      backgroundColor: '#ffffff',
      marginTop: '6px',
    }),
    menuList: (base) => ({
      ...base,
      padding: '4px',
    }),
    option: (base, state) => ({
      ...base,
      borderRadius: '0.5rem',
      fontSize: '0.875rem',
      padding: '8px 12px',
      cursor: state.isDisabled ? 'not-allowed' : 'pointer',
      backgroundColor: state.isSelected
        ? '#155e3b'
        : state.isFocused
          ? '#edf4f0'
          : 'transparent',
      color: state.isSelected ? '#ffffff' : '#13231b',
    }),
  };

  return (
    <ReactSelect<SelectOption, true>
      isMulti
      inputId={id}
      aria-label={ariaLabel}
      options={options}
      value={selectedOptions}
      onChange={(opts) => onChange(opts.map((o) => o.value))}
      placeholder={placeholder}
      isDisabled={disabled}
      isSearchable={isSearchable}
      onMenuOpen={onMenuOpen}
      styles={customStyles}
      menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
      menuPosition="fixed"
      className={className}
    />
  );
}
