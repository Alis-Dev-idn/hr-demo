import { Search, X } from 'lucide-react';
import { useEffect, useRef, type KeyboardEvent } from 'react';
import type { UserProfile } from '../../features/auth/auth.schema';
import { useNavbarSearch } from '../../lib/navbar-search';

interface GlobalMenuSearchProps {
  user?: UserProfile | null;
}

export function GlobalMenuSearch(_props: GlobalMenuSearchProps) {
  const { query, setNavbarQuery } = useNavbarSearch();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleGlobalKey = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleGlobalKey);
    return () => document.removeEventListener('keydown', handleGlobalKey);
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      if (query) {
        setNavbarQuery('');
      } else {
        inputRef.current?.blur();
      }
    }
  };

  return (
    <div className="relative flex items-center">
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
        className="h-8 w-32 rounded-full border border-white/25 bg-white/15 pl-8 pr-7 text-xs text-white placeholder:text-white/75 transition-all focus:w-44 focus:border-white/50 focus:bg-white/20 focus:outline-none sm:w-44 sm:focus:w-56 md:w-52"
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
  );
}
