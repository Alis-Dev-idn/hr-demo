import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ReactSelect, { type InputActionMeta, type StylesConfig } from 'react-select';
import { buildSelectStyles } from './select-theme';
import type { SelectOption } from './Select';

export interface AsyncSelectLoaderResult {
  options: SelectOption[];
  hasMore: boolean;
}

export interface AsyncSelectProps {
  id?: string;
  value: string;
  selectedOption?: SelectOption | null;
  onChange: (value: string, option?: SelectOption | null) => void;
  loadOptions: (params: {
    search: string;
    page: number;
    limit: number;
  }) => Promise<AsyncSelectLoaderResult>;
  limit?: number;
  debounceMs?: number;
  staticPrefixOptions?: SelectOption[];
  placeholder?: string;
  hasError?: boolean;
  disabled?: boolean;
  isClearable?: boolean;
  ariaLabel?: string;
  className?: string;
  reloadKey?: string | number;
}

export function AsyncSelect({
  id,
  value,
  selectedOption = null,
  onChange,
  loadOptions,
  limit = 10,
  debounceMs = 350,
  staticPrefixOptions = [],
  placeholder,
  hasError = false,
  disabled = false,
  isClearable = true,
  ariaLabel,
  className = '',
  reloadKey,
}: AsyncSelectProps) {
  const [options, setOptions] = useState<SelectOption[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  const loadRef = useRef(loadOptions);
  loadRef.current = loadOptions;
  const reqCounterRef = useRef(0);
  const skipNextSearchRef = useRef(false);

  const fetchPage = useCallback(
    async (nextSearch: string, nextPage: number, append: boolean) => {
      const reqId = ++reqCounterRef.current;
      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
      }
      try {
        const res = await loadRef.current({
          search: nextSearch,
          page: nextPage,
          limit,
        });
        if (reqId !== reqCounterRef.current) return;
        setOptions((prev) => {
          if (!append) return res.options;
          const seen = new Set(prev.map((o) => o.value));
          const merged = [...prev];
          for (const opt of res.options) {
            if (!seen.has(opt.value)) {
              seen.add(opt.value);
              merged.push(opt);
            }
          }
          return merged;
        });
        setPage(nextPage);
        setHasMore(res.hasMore);
      } catch {
        if (reqId === reqCounterRef.current && !append) {
          setOptions([]);
          setHasMore(false);
        }
      } finally {
        if (reqId === reqCounterRef.current) {
          setIsLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [limit],
  );

  // Reset saat reloadKey berubah (fetch ulang hanya saat user membuka menu lagi)
  useEffect(() => {
    setOptions([]);
    setPage(1);
    setHasMore(false);
    setSearchInput('');
    setHasOpened(false);
  }, [reloadKey]);

  // Debounced search saat user mengetik di dropdown
  useEffect(() => {
    if (!hasOpened) return;
    if (skipNextSearchRef.current) {
      skipNextSearchRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      void fetchPage(searchInput.trim(), 1, false);
    }, debounceMs);
    return () => window.clearTimeout(timer);
  }, [searchInput, debounceMs, hasOpened, fetchPage]);

  const handleMenuOpen = () => {
    if (!hasOpened) {
      skipNextSearchRef.current = true;
      setHasOpened(true);
      void fetchPage(searchInput.trim(), 1, false);
    }
  };

  const handleMenuScrollToBottom = () => {
    if (!hasMore || isLoading || isLoadingMore) return;
    void fetchPage(searchInput.trim(), page + 1, true);
  };

  const handleInputChange = (nextVal: string, meta: InputActionMeta) => {
    if (meta.action === 'input-change') {
      setSearchInput(nextVal);
    } else if (meta.action === 'menu-close' || meta.action === 'set-value') {
      setSearchInput('');
    }
  };

  const emptyPrefixOption = staticPrefixOptions.find((o) => o.value === '');
  const selectablePrefixOptions = useMemo(
    () => staticPrefixOptions.filter((o) => o.value !== ''),
    [staticPrefixOptions],
  );
  const resolvedPlaceholder = placeholder ?? emptyPrefixOption?.label ?? 'Pilih...';

  const mergedOptions = useMemo(() => {
    const base = [...selectablePrefixOptions, ...options];
    if (hasMore) {
      base.push({
        value: '__loading_more__',
        label: isLoadingMore ? 'Memuat data berikutnya...' : 'Gulir untuk memuat lainnya...',
        isDisabled: true,
      });
    }
    return base;
  }, [selectablePrefixOptions, options, hasMore, isLoadingMore]);

  const resolvedValue = useMemo(() => {
    if (!value) {
      return null;
    }
    return (
      selectablePrefixOptions.find((o) => o.value === value) ??
      options.find((o) => o.value === value) ??
      (selectedOption && selectedOption.value === value ? selectedOption : null) ??
      { value, label: value }
    );
  }, [value, selectablePrefixOptions, options, selectedOption]);

  const customStyles: StylesConfig<SelectOption, false> = buildSelectStyles({
    disabled,
    hasError,
    menuMaxHeight: '240px',
  });

  return (
    <ReactSelect<SelectOption, false>
      inputId={id}
      aria-label={ariaLabel}
      options={mergedOptions}
      value={resolvedValue}
      inputValue={searchInput}
      onInputChange={handleInputChange}
      onChange={(option) => onChange(option?.value ?? '', option)}
      onMenuOpen={handleMenuOpen}
      onMenuScrollToBottom={handleMenuScrollToBottom}
      filterOption={() => true}
      isLoading={isLoading || isLoadingMore}
      loadingMessage={() => 'Memuat data...'}
      noOptionsMessage={() => 'Tidak ada data yang cocok'}
      placeholder={resolvedPlaceholder}
      isDisabled={disabled}
      isSearchable
      isClearable={isClearable}
      styles={customStyles}
      menuPortalTarget={typeof document !== 'undefined' ? document.body : undefined}
      menuPosition="fixed"
      className={className}
    />
  );
}
