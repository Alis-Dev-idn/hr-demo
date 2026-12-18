import { useCallback, useRef, useState } from 'react';

export function useOnDemandList<T>(fetcher: () => Promise<T[]>) {
  const [items, setItems] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const loadedRef = useRef(false);
  const inflightRef = useRef<Promise<T[]> | null>(null);

  const ensureLoaded = useCallback(async (): Promise<T[]> => {
    if (loadedRef.current) return items;
    if (inflightRef.current) return inflightRef.current;
    setIsLoading(true);
    const req = fetcher()
      .then((res) => {
        loadedRef.current = true;
        setItems(res);
        return res;
      })
      .catch(() => [] as T[])
      .finally(() => {
        inflightRef.current = null;
        setIsLoading(false);
      });
    inflightRef.current = req;
    return req;
  }, [fetcher, items]);

  return { items, setItems, isLoading, ensureLoaded };
}
