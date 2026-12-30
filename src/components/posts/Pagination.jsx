import Link from 'next/link';
import { IconPrev, IconNext } from '@/components/shared/icons';

export default function Pagination({ currentPage, totalPages, params = {} }) {
  if (totalPages <= 1) return null;

  const href = page => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) search.set(key, value);
    });
    if (page > 1) search.set('page', String(page));
    const text = search.toString();
    return text ? `/articles?${text}` : '/articles';
  };

  const disabledClass = 'pointer-events-none opacity-40';

  return (
    <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-3">
      <Link
        href={href(currentPage - 1)}
        aria-disabled={currentPage <= 1}
        tabIndex={currentPage <= 1 ? -1 : undefined}
        className={`btn btn-ghost btn-sm ${currentPage <= 1 ? disabledClass : ''}`}
      >
        <IconPrev size={14} />
        Previous
      </Link>

      <span className="min-w-20 text-center text-sm tabular-nums text-text-muted">
        {currentPage} / {totalPages}
      </span>

      <Link
        href={href(currentPage + 1)}
        aria-disabled={currentPage >= totalPages}
        tabIndex={currentPage >= totalPages ? -1 : undefined}
        className={`btn btn-ghost btn-sm ${currentPage >= totalPages ? disabledClass : ''}`}
      >
        Next
        <IconNext size={14} />
      </Link>
    </nav>
  );
}
