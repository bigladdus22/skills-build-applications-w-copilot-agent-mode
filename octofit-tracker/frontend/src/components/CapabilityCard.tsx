import type { ReactNode } from 'react';

type Props = {
  title: string;
  description: string;
  status?: 'loading';
  error?: string;
  empty?: boolean;
  emptyText?: string;
  children?: ReactNode;
};

export function CapabilityCard({ title, description, status, error, empty, emptyText, children }: Props) {
  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {status === 'loading' && <p role="status">Loading {title.toLowerCase()}...</p>}
        {error && <p role="alert">Unable to load {title.toLowerCase()}: {error}</p>}
        {!status && !error && empty && <p>{emptyText}</p>}
        {!status && !error && !empty && children}
      </div>
    </section>
  );
}
