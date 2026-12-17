import { useEffect, useState, type ReactNode } from 'react';
import { getJson } from '../api/client.js';

type Props<T> = {
  title: string;
  description: string;
  endpoint: string;
  responseKey: string;
  emptyMessage: string;
  renderItem: (item: T, index: number) => ReactNode;
};

export function CapabilityCard<T>({
  title,
  description,
  endpoint,
  responseKey,
  emptyMessage,
  renderItem,
}: Props<T>) {
  const [items, setItems] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let active = true;
    setItems(null);
    setLoading(true);
    setHasError(false);

    getJson<Record<string, T[]>>(endpoint)
      .then((response) => {
        const result = response[responseKey];
        if (!Array.isArray(result)) throw new Error(`Response is missing ${responseKey}`);
        if (active) setItems(result);
      })
      .catch(() => {
        if (active) setHasError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [endpoint, responseKey]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {loading && <p role="status">Loading {title.toLowerCase()}...</p>}
        {!loading && hasError && <p role="alert">Unable to load {title.toLowerCase()}. Please try again.</p>}
        {!loading && !hasError && items?.length === 0 && <p>{emptyMessage}</p>}
        {!loading && !hasError && items && items.length > 0 && (
          <ul className="list-group list-group-flush">{items.map(renderItem)}</ul>
        )}
      </div>
    </section>
  );
}
