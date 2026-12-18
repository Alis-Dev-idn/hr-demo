import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

interface NavbarSearchContextValue {
  query: string;
  version: number;
  setNavbarQuery: (next: string) => void;
}

const NavbarSearchContext = createContext<NavbarSearchContextValue>({
  query: '',
  version: 0,
  setNavbarQuery: () => {},
});

export function NavbarSearchProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [query, setQuery] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    setQuery('');
  }, [pathname]);

  const setNavbarQuery = useCallback((next: string) => {
    setQuery(next);
    setVersion((v) => v + 1);
  }, []);

  return (
    <NavbarSearchContext.Provider value={{ query, version, setNavbarQuery }}>
      {children}
    </NavbarSearchContext.Provider>
  );
}

export function useNavbarSearch(): NavbarSearchContextValue {
  return useContext(NavbarSearchContext);
}
