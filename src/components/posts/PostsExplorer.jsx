'use client';

import { useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, X, Loader2 } from 'lucide-react';

// The server does the searching and filtering across ALL posts, so results
// are complete and the URL can be shared. This component only holds the
// search box and the tag chips.
export default function PostsExplorer({ initialQuery = '', activeTag = null, tags = [] }) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (query.trim() === initialQuery) return;
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (activeTag) params.set('tag', activeTag);
      const text = params.toString();
      startTransition(() => {
        router.replace(text ? `/posts?${text}` : '/posts', { scroll: false });
      });
    }, 350);
    return () => clearTimeout(timer);
  }, [query, initialQuery, activeTag, router]);

  const tagHref = tag => {
    const params = new URLSearchParams();
    if (tag) params.set('tag', tag);
    if (query.trim()) params.set('q', query.trim());
    const text = params.toString();
    return text ? `/posts?${text}` : '/posts';
  };

  return (
    <div className="mt-6">
      <div className="relative">
        <Search
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"
        />
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search posts"
          aria-label="Search posts"
          className="field rounded-full pl-11 pr-11"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {pending ? (
            <Loader2 size={16} className="animate-spin text-text-muted" />
          ) : query ? (
            <button
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="flex h-8 w-8 items-center justify-center rounded-full text-text-muted hover:bg-surface-2"
            >
              <X size={16} />
            </button>
          ) : null}
        </div>
      </div>

      {tags.length > 0 && (
        <div className="no-scrollbar -mx-4 mt-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
          <Link
            href={tagHref(null)}
            scroll={false}
            data-active={!activeTag}
            className="chip-tag snap-start"
          >
            All
          </Link>
          {tags.map(({ tag, count }) => (
            <Link
              key={tag}
              href={tagHref(tag)}
              scroll={false}
              data-active={activeTag === tag}
              className="chip-tag snap-start"
            >
              {tag}
              <span className="ml-1.5 text-xs opacity-60">{count}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
