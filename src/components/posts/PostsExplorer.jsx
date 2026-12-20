'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  IconSearch,
  IconClose,
  IconSpinner,
  IconFilter,
} from '@/components/shared/icons';

// How many tags show in the row. The rest wait behind "All tags".
const VISIBLE_TAGS = 5;
// Past this many tags the panel also gets a small search box.
const SEARCHABLE_AFTER = 14;

// The server does the searching and filtering across ALL posts, so results
// are complete and the URL can be shared. This component only holds the
// search box and the tag chips.
export default function PostsExplorer({
  initialQuery = '',
  activeTag = null,
  activeKind = '',
  tags = [],
  tabs = null,
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [panelOpen, setPanelOpen] = useState(false);
  const [tagFilter, setTagFilter] = useState('');
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    if (query.trim() === initialQuery) return;
    const timer = setTimeout(() => {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (activeTag) params.set('tag', activeTag);
      if (activeKind) params.set('kind', activeKind);
      const text = params.toString();
      startTransition(() => {
        router.replace(text ? `/posts?${text}` : '/posts', { scroll: false });
      });
    }, 350);
    return () => clearTimeout(timer);
  }, [query, initialQuery, activeTag, activeKind, router]);

  // The most used tags, but the tag you picked is always visible too
  const visibleTags = useMemo(() => {
    const top = tags.slice(0, VISIBLE_TAGS);
    if (!activeTag || top.some(t => t.tag === activeTag)) return top;
    const active = tags.find(t => t.tag === activeTag) ?? { tag: activeTag, count: null };
    return [active, ...top.slice(0, VISIBLE_TAGS - 1)];
  }, [tags, activeTag]);

  const panelTags = useMemo(() => {
    const needle = tagFilter.trim().toLowerCase();
    return needle ? tags.filter(t => t.tag.toLowerCase().includes(needle)) : tags;
  }, [tags, tagFilter]);

  const tagHref = tag => {
    const params = new URLSearchParams();
    if (tag) params.set('tag', tag);
    if (query.trim()) params.set('q', query.trim());
    if (activeKind) params.set('kind', activeKind);
    const text = params.toString();
    return text ? `/posts?${text}` : '/posts';
  };

  const hasMore = tags.length > VISIBLE_TAGS;

  return (
    <div className="mt-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {tabs}
        <div className="relative sm:w-72">
        <IconSearch
          size={20}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"
        />
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search posts"
          aria-label="Search posts"
          className="field rounded-full pl-12 pr-12"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2">
          {pending ? (
            <span className="flex h-10 w-10 items-center justify-center">
              <IconSpinner size={18} className="animate-spin text-text-muted" />
            </span>
          ) : query ? (
            <button
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="icon-btn h-10 w-10"
            >
              <IconClose size={16} />
            </button>
          ) : null}
        </div>
        </div>
      </div>

      {tags.length > 0 && (
        <>
          <div className="no-scrollbar -mx-4 mt-2.5 flex scroll-pl-4 snap-x gap-2 overflow-x-auto px-4 pb-3 pt-1.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            <Link
              href={tagHref(null)}
              scroll={false}
              data-active={!activeTag}
              className="chip-tag snap-start"
            >
              All
            </Link>

            {hasMore && (
              <button
                type="button"
                onClick={() => setPanelOpen(open => !open)}
                aria-expanded={panelOpen}
                aria-controls="all-tags"
                className="chip-tag snap-start"
              >
                <IconFilter size={16} />
                All tags
                <span className="text-xs opacity-60">{tags.length}</span>
              </button>
            )}

            {visibleTags.map(({ tag, count }) => (
              <Link
                key={tag}
                href={tagHref(tag)}
                scroll={false}
                data-active={activeTag === tag}
                className="chip-tag snap-start"
              >
                {tag}
                {count != null && <span className="text-xs opacity-60">{count}</span>}
              </Link>
            ))}
          </div>

          {hasMore && (
            <div
              id="all-tags"
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                panelOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
              inert={!panelOpen}
            >
              <div className="overflow-hidden">
                <div className="depth-1 mt-3 rounded-3xl border border-border bg-surface p-4">
                  {tags.length > SEARCHABLE_AFTER && (
                    <input
                      type="search"
                      value={tagFilter}
                      onChange={e => setTagFilter(e.target.value)}
                      placeholder="Find a tag"
                      aria-label="Find a tag"
                      className="field mb-3 rounded-full py-2"
                    />
                  )}

                  <div className="flex max-h-64 flex-wrap gap-2 overflow-y-auto overscroll-contain pr-1">
                    {panelTags.length === 0 ? (
                      <p className="px-1 text-sm text-text-muted">No tag matches.</p>
                    ) : (
                      panelTags.map(({ tag, count }) => (
                        <Link
                          key={tag}
                          href={tagHref(tag)}
                          scroll={false}
                          onClick={() => setPanelOpen(false)}
                          data-active={activeTag === tag}
                          className="chip-tag"
                        >
                          {tag}
                          <span className="text-xs opacity-60">{count}</span>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
