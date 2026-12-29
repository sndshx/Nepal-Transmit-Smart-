import type { ReactNode } from 'react';

/** Standard page heading with optional Devanagari subtitle and right-side actions. */
export default function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="page-title">{title}</h1>{subtitle && <p className="subtle mt-0.5">{subtitle}</p>}</div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
