import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

/** Auto breadcrumbs from the current pathname. */
export default function Breadcrumbs() {
  const { pathname } = useLocation();
  const parts = pathname.split('/').filter(Boolean);
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
      {parts.map((p, i) => {
        const to = '/' + parts.slice(0, i + 1).join('/');
        const label = p.replace(/-/g, ' ');
        const last = i === parts.length - 1;
        return (
          <span key={to} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="h-3 w-3" aria-hidden />}
            {last ? <span aria-current="page" className="font-bold capitalize text-slate-800 dark:text-white">{label}</span> : <Link to={to} className="capitalize hover:text-primary">{label}</Link>}
          </span>
        );
      })}
    </nav>
  );
}
