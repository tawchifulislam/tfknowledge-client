import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ currentPage, totalPages, params = {} }) {
  if (totalPages <= 1) return null;

  const href = page => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value) search.set(key, value);
    });
    if (page > 1) search.set('page', String(page));
    const text = search.toString();
    return text ? `/posts?${text}` : '/posts';
  };

  const base =
    'btn btn-ghost min-h-11 px-4 text-sm';

  return (
    <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-3">
      <Link
        href={href(currentPage - 1)}
        aria-disabled={currentPage <= 1}
        tabIndex={currentPage <= 1 ? -1 : undefined}
        className={`${base} ${currentPage <= 1 ? 'pointer-events-none opacity-40' : ''}`}
      >
        <ChevronLeft size={16} />
        Prev
      </Link>

      <span className="min-w-24 text-center text-sm text-text-muted">
        {currentPage} / {totalPages}
      </span>

      <Link
        href={href(currentPage + 1)}
        aria-disabled={currentPage >= totalPages}
        tabIndex={currentPage >= totalPages ? -1 : undefined}
        className={`${base} ${currentPage >= totalPages ? 'pointer-events-none opacity-40' : ''}`}
      >
        Next
        <ChevronRight size={16} />
      </Link>
    </nav>
  );
}
