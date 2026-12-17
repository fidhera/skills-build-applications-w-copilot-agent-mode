import type { ReactNode } from 'react';

type Props<T> = {
  title: string;
  description: string;
  items: T[] | null;
  loading: boolean;
  error: string | null;
  emptyMessage: string;
  renderItem: (item: T, index: number) => ReactNode;
};

export function CapabilityCard<T>({
  title,
  description,
  items,
  loading,
  error,
  emptyMessage,
  renderItem,
}: Props<T>) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {loading && <p role="status">Loading {title.toLowerCase()}...</p>}
        {!loading && error && <p role="alert">Unable to load {title.toLowerCase()}: {error}</p>}
        {!loading && !error && items?.length === 0 && <p>{emptyMessage}</p>}
        {!loading && !error && items && items.length > 0 && (
          <ul className="list-group list-group-flush">{items.map(renderItem)}</ul>
        )}
      </div>
    </section>
  );
}
