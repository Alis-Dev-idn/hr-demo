import type { StylesConfig } from 'react-select';
import type { SelectOption } from './Select';

interface BuildSelectStylesOptions {
  disabled: boolean;
  hasError: boolean;
  isFocused?: boolean;
  dimOnSearch?: boolean;
  menuMaxHeight?: string;
}

function getControlBorderColor(hasError: boolean, isFocused: boolean): string {
  if (hasError) return '#dc2626';
  return isFocused ? '#155e3b' : '#d6e3dc';
}

function getControlBoxShadow(hasError: boolean, isFocused: boolean): string {
  if (!isFocused) return 'none';
  return hasError
    ? '0 0 0 2px rgba(220, 38, 38, 0.2)'
    : '0 0 0 2px rgba(21, 94, 59, 0.2)';
}

function getOptionBackground(isSelected: boolean, isFocused: boolean): string {
  if (isSelected) return '#155e3b';
  return isFocused ? '#edf4f0' : 'transparent';
}

function getOptionColor(isDisabled: boolean, isSelected: boolean): string {
  if (isDisabled) return 'rgba(19, 35, 27, 0.45)';
  return isSelected ? '#ffffff' : '#13231b';
}

export function buildSelectStyles({
  disabled,
  hasError,
  isFocused = false,
  dimOnSearch = false,
  menuMaxHeight,
}: BuildSelectStylesOptions): StylesConfig<SelectOption, false> {
  return {
    control: (base, state) => ({
      ...base,
      minHeight: '44px',
      borderRadius: '0.75rem',
      backgroundColor: disabled ? 'rgba(237, 244, 240, 0.6)' : '#ffffff',
      borderColor: getControlBorderColor(hasError, state.isFocused),
      boxShadow: getControlBoxShadow(hasError, state.isFocused),
      fontSize: '0.875rem',
      cursor: disabled ? 'not-allowed' : 'pointer',
      transition: 'border-color 150ms ease, box-shadow 150ms ease',
      '&:hover': {
        borderColor: hasError ? '#dc2626' : '#155e3b',
      },
    }),
    valueContainer: (base) => ({
      ...base,
      padding: '2px 12px',
    }),
    singleValue: (base, state) => ({
      ...base,
      color:
        dimOnSearch && state.selectProps.isSearchable && (isFocused || state.selectProps.menuIsOpen)
          ? 'rgba(19, 35, 27, 0.45)'
          : '#13231b',
    }),
    placeholder: (base) => ({
      ...base,
      color: 'rgba(19, 35, 27, 0.45)',
    }),
    indicatorSeparator: () => ({
      display: 'none',
    }),
    clearIndicator: (base) => ({
      ...base,
      color: 'rgba(19, 35, 27, 0.45)',
      padding: '0 4px',
      cursor: 'pointer',
      '&:hover': {
        color: '#dc2626',
      },
    }),
    dropdownIndicator: (base) => ({
      ...base,
      color: 'rgba(19, 35, 27, 0.55)',
      paddingRight: '10px',
      '&:hover': {
        color: '#155e3b',
      },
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
      ...(menuMaxHeight ? { maxHeight: menuMaxHeight } : {}),
    }),
    option: (base, state) => ({
      ...base,
      borderRadius: '0.5rem',
      fontSize: '0.875rem',
      padding: '8px 12px',
      cursor: state.isDisabled ? 'not-allowed' : 'pointer',
      backgroundColor: getOptionBackground(state.isSelected, state.isFocused),
      color: getOptionColor(state.isDisabled, state.isSelected),
      '&:active': {
        backgroundColor: state.isSelected ? '#155e3b' : 'rgba(21, 94, 59, 0.12)',
      },
    }),
  };
}
