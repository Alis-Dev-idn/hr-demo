import { Search, X } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { UserProfile } from '../../features/auth/auth.schema';
import { useNavbarSearch } from '../../lib/navbar-search';

interface GlobalMenuSearchProps {
  user?: UserProfile | null;
}

export function GlobalMenuSearch(_props: GlobalMenuSearchProps) {
  const { query, setNavbarQuery } = useNavbarSearch();
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasActiveQuery = query.trim().length > 0;

  useEffect(() => {
    if (!isMobileExpanded) return;
    inputRef.current?.focus();

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsMobileExpanded(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isMobileExpanded]);

  useEffect(() => {
    const handleGlobalKey = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (window.innerWidth < 640 && !isMobileExpanded) {
          setIsMobileExpanded(true);
          return;
        }
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleGlobalKey);
    return () => document.removeEventListener('keydown', handleGlobalKey);
  }, [isMobileExpanded]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && isMobileExpanded) {
      setIsMobileExpanded(false);
      return;
    }
    if (event.key === 'Escape') {
      if (query) {
        setNavbarQuery('');
      } else if (isMobileExpanded) {
        setIsMobileExpanded(false);
      } else {
        inputRef.current?.blur();
      }
    }
  };

  return (
    <div ref={containerRef} className="relative flex items-center">
      {isMobileExpanded ? (
        <div className="relative flex items-center sm:hidden">
          <button
            type="button"
            onClick={() => setIsMobileExpanded(false)}
            aria-label="Tutup pencarian"
            className="absolute left-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/20 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 motion-reduce:transition-none"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setNavbarQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Cari..."
            aria-label="Cari di halaman aktif"
            className="h-9 w-36 rounded-full border border-white/30 bg-white/15 pl-8 pr-7 text-xs text-white placeholder:text-white/75 transition-all duration-200 ease-out focus:border-white/50 focus:bg-white/20 focus:outline-none motion-reduce:transition-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setNavbarQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Hapus pencarian"
              className="absolute right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-white/80 hover:bg-white/20 hover:text-white"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsMobileExpanded(true)}
          aria-label="Buka pencarian"
          className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary/60 active:scale-95 motion-reduce:transition-none sm:hidden"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          {hasActiveQuery ? (
            <span
              className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-tertiary ring-2 ring-primary"
              aria-hidden="true"
            />
          ) : null}
        </button>
      )}

      <div className="relative hidden items-center sm:flex">
        <Search
          className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-white/80"
          aria-hidden="true"
        />
        <input
          ref={isMobileExpanded ? undefined : inputRef}
          type="text"
          value={query}
          onChange={(e) => setNavbarQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Cari..."
          aria-label="Cari di halaman aktif"
          className="h-8 w-44 rounded-full border border-white/25 bg-white/15 pl-8 pr-7 text-xs text-white placeholder:text-white/75 transition-all focus:w-56 focus:border-white/50 focus:bg-white/20 focus:outline-none motion-reduce:transition-none md:w-52"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setNavbarQuery('');
              inputRef.current?.focus();
            }}
            aria-label="Hapus pencarian"
            className="absolute right-2 inline-flex h-4 w-4 items-center justify-center rounded-full text-white/80 hover:bg-white/20 hover:text-white"
          >
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </div>
  );
}
