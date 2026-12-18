import { ArrowLeft, Search, X } from 'lucide-react';
import { useEffect, useRef, type KeyboardEvent } from 'react';
import type { UserProfile } from '../../features/auth/auth.schema';
import { useNavbarSearch } from '../../lib/navbar-search';

interface GlobalMenuSearchProps {
  user?: UserProfile | null;
  isMobileExpanded?: boolean;
  onMobileExpand?: () => void;
  onMobileCollapse?: () => void;
}

export function GlobalMenuSearch({
  isMobileExpanded = false,
  onMobileExpand,
  onMobileCollapse,
}: GlobalMenuSearchProps) {
  const { query, setNavbarQuery } = useNavbarSearch();
  const inputRef = useRef<HTMLInputElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const hasActiveQuery = query.trim().length > 0;

  useEffect(() => {
    if (isMobileExpanded) {
      inputRef.current?.focus();
    }
  }, [isMobileExpanded]);

  useEffect(() => {
    const handleGlobalKey = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (window.innerWidth < 640 && onMobileExpand && !isMobileExpanded) {
          onMobileExpand();
          return;
        }
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleGlobalKey);
    return () => document.removeEventListener('keydown', handleGlobalKey);
  }, [isMobileExpanded, onMobileExpand]);

  const handleCollapse = () => {
    onMobileCollapse?.();
    requestAnimationFrame(() => {
      mobileTriggerRef.current?.focus();
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      if (query) {
        setNavbarQuery('');
      } else if (isMobileExpanded && onMobileCollapse) {
        handleCollapse();
      } else {
        inputRef.current?.blur();
      }
    }
  };

  if (isMobileExpanded) {
    return (
      <div className="flex w-full items-center gap-2">
        <button
          type="button"
          onClick={handleCollapse}
          aria-label="Tutup pencarian"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 active:scale-95 motion-reduce:transition-none"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="relative flex flex-1 items-center">
          <Search
            className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-white/80"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setNavbarQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Cari..."
            aria-label="Cari di halaman aktif"
            className="h-9 w-full rounded-full border border-white/25 bg-white/15 pl-8 pr-8 text-xs text-white placeholder:text-white/75 transition-colors focus:border-white/50 focus:bg-white/20 focus:outline-none motion-reduce:transition-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setNavbarQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Hapus pencarian"
              className="absolute right-2 inline-flex h-5 w-5 items-center justify-center rounded-full text-white/80 hover:bg-white/20 hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <>
      <button
        ref={mobileTriggerRef}
        type="button"
        onClick={onMobileExpand}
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

      <div className="relative hidden items-center sm:flex">
        <Search
          className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-white/80"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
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
    </>
  );
}
