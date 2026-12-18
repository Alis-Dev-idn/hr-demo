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
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const hasActiveQuery = query.trim().length > 0;

  useEffect(() => {
    if (!isMobileExpanded) return;

    const focusTimer = window.setTimeout(() => {
      mobileInputRef.current?.focus();
    }, 60);

    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsMobileExpanded(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isMobileExpanded]);

  useEffect(() => {
    const handleGlobalKey = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (window.innerWidth < 640) {
          setIsMobileExpanded(true);
          mobileInputRef.current?.focus();
          return;
        }
        desktopInputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleGlobalKey);
    return () => document.removeEventListener('keydown', handleGlobalKey);
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && isMobileExpanded) {
      setIsMobileExpanded(false);
      mobileInputRef.current?.blur();
      return;
    }
    if (event.key === 'Escape') {
      if (query) {
        setNavbarQuery('');
      } else if (isMobileExpanded) {
        setIsMobileExpanded(false);
        mobileInputRef.current?.blur();
      } else {
        desktopInputRef.current?.blur();
      }
    }
  };

  return (
    <div ref={containerRef} className="relative flex items-center">
      <div
        className={`relative flex h-9 items-center overflow-hidden rounded-full border transition-[width,background-color,border-color] duration-250 ease-out motion-reduce:transition-none sm:hidden ${
          isMobileExpanded
            ? 'w-36 border-white/30 bg-white/15'
            : 'w-9 border-transparent bg-transparent hover:bg-white/15'
        }`}
      >
        <button
          type="button"
          onClick={() => setIsMobileExpanded((prev) => !prev)}
          aria-label={isMobileExpanded ? 'Tutup pencarian' : 'Buka pencarian'}
          aria-expanded={isMobileExpanded}
          className="relative z-10 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary/60 motion-reduce:transition-none"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span
            className={`absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-tertiary ring-2 ring-primary transition-all duration-200 motion-reduce:transition-none ${
              hasActiveQuery && !isMobileExpanded ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
            }`}
            aria-hidden="true"
          />
        </button>

        <input
          ref={mobileInputRef}
          type="text"
          value={query}
          onChange={(e) => setNavbarQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          tabIndex={isMobileExpanded ? 0 : -1}
          placeholder="Cari..."
          aria-label="Cari di halaman aktif"
          className={`h-full w-full bg-transparent pr-7 text-xs text-white placeholder:text-white/75 transition-opacity duration-200 ease-out focus:outline-none motion-reduce:transition-none ${
            isMobileExpanded ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        />

        <button
          type="button"
          onClick={() => {
            setNavbarQuery('');
            mobileInputRef.current?.focus();
          }}
          tabIndex={isMobileExpanded && query ? 0 : -1}
          aria-label="Hapus pencarian"
          className={`absolute right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full text-white/80 transition-all duration-150 hover:bg-white/20 hover:text-white motion-reduce:transition-none ${
            isMobileExpanded && query ? 'scale-100 opacity-100' : 'pointer-events-none scale-75 opacity-0'
          }`}
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      </div>

      <div className="relative hidden items-center sm:flex">
        <Search
          className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-white/80"
          aria-hidden="true"
        />
        <input
          ref={desktopInputRef}
          type="text"
          value={query}
          onChange={(e) => setNavbarQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Cari..."
          aria-label="Cari di halaman aktif"
          className="h-8 w-44 rounded-full border border-white/25 bg-white/15 pl-8 pr-7 text-xs text-white placeholder:text-white/75 transition-all duration-200 ease-out focus:w-56 focus:border-white/50 focus:bg-white/20 focus:outline-none motion-reduce:transition-none md:w-52"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setNavbarQuery('');
              desktopInputRef.current?.focus();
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
