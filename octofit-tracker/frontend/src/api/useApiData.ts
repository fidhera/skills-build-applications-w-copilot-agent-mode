import { useEffect, useState } from 'react';

type ApiData<T> = {
  items: T[] | null;
  loading: boolean;
  error: string | null;
};

export function useApiData<T>(load: () => Promise<T[]>): ApiData<T> {
  const [items, setItems] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setItems(null);
    setLoading(true);
    setError(null);

    load()
      .then((result) => {
        if (!Array.isArray(result)) throw new Error('The server returned an invalid list.');
        if (active) setItems(result);
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'Unknown request error.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [load]);

  return { items, loading, error };
}
