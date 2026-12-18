import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavbarSearch } from '../../lib/navbar-search';
import { Input } from '../atoms/Input';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  debounceMs?: number;
  placeholder?: string;
  clearLabel?: string;
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  debounceMs = 350,
  placeholder,
  clearLabel = 'Clear',
  className = '',
}: SearchInputProps) {
  const [localValue, setLocalValue] = useState(value);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const { query: navbarQuery, version: navbarVersion } = useNavbarSearch();
  const lastVersionRef = useRef(navbarVersion);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    if (navbarVersion === lastVersionRef.current) return;
    lastVersionRef.current = navbarVersion;
    setLocalValue(navbarQuery);
    if (navbarQuery === '') {
      onChangeRef.current('');
    }
  }, [navbarQuery, navbarVersion]);

  useEffect(() => {
    if (localValue === value) return;
    const timer = window.setTimeout(() => {
      onChangeRef.current(localValue);
    }, debounceMs);
    return () => window.clearTimeout(timer);
  }, [localValue, value, debounceMs]);

  return (
    <div className={`relative ${className}`}>
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 z-10 h-4 w-4 -translate-y-1/2 text-neutral/45"
        aria-hidden="true"
      />
      <Input
        type="search"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        placeholder={placeholder}
        className="pl-10 pr-10"
      />
      {localValue.length > 0 ? (
        <button
          type="button"
          onClick={() => {
            setLocalValue('');
            onChangeRef.current('');
          }}
          aria-label={clearLabel}
          className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-neutral/50 transition-colors hover:bg-surface hover:text-neutral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
