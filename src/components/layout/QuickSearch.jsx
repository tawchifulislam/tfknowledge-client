'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { IconSearch } from '@/components/shared/icons';

// Search from any page: results appear while typing. Ctrl or Cmd + K opens it.
export default function QuickSearch() {
  const dialogRef = useRef(null);
  const [query, setQuery] = useState('');
  const [result, setResult] = useState({ term: '', posts: [], failed: false });
  const term = query.trim();

  const open = () => {
    if (!dialogRef.current.open) dialogRef.current.showModal();
  };
  const close = () => dialogRef.current.close();

  useEffect(() => {
    const onKey = event => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!term) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/posts?q=${encodeURIComponent(term)}&limit=6`, { signal: controller.signal });
        if (!res.ok) throw new Error(res.statusText);
        const data = await res.json();
        setResult({ term, posts: data.posts ?? [], failed: false });
      } catch (error) {
        if (error.name !== 'AbortError') setResult({ term, posts: [], failed: true });
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term]);

  const waiting = term && result.term !== term;
  let status = '';
  if (waiting) status = 'Searching…';
  else if (term && result.failed) status = 'Search is unavailable right now.';
  else if (term && result.posts.length === 0) status = 'No articles found.';

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="Search articles"
        className="flex h-10 min-w-10 cursor-pointer items-center justify-center gap-2 rounded-full text-sm text-text-muted hover:text-text lg:justify-start lg:border lg:border-border lg:bg-surface lg:pl-3 lg:pr-2"
      >
        <IconSearch size={19} />
        <span className="hidden lg:inline">Search</span>
        <kbd className="hidden rounded-md bg-surface-2 px-1.5 py-0.5 text-[0.65rem] lg:inline">Ctrl K</kbd>
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Search articles"
        onClick={event => event.target === event.currentTarget && close()}
        className="mx-auto mt-[10vh] w-[min(36rem,calc(100%-2rem))] rounded-3xl border border-border bg-surface p-0 text-text shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <IconSearch size={20} />
          <input
            autoFocus
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search articles…"
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none"
          />
          <button type="button" onClick={close} className="cursor-pointer text-sm text-text-muted">
            Close
          </button>
        </div>
        <div className="max-h-[55vh] overflow-y-auto p-2" aria-live="polite">
          {!term && <p className="p-3 text-sm text-text-muted">Type a title, topic or word.</p>}
          {status && <p className="p-3 text-sm text-text-muted">{status}</p>}
          {term && !waiting &&
            result.posts.map(post => (
              <Link data-no-translate
                key={post.slug}
                href={`/articles/${post.slug}`}
                onClick={close}
                className="block rounded-2xl px-3 py-3 font-display text-lg hover:bg-surface-2"
              >
                {post.title}
              </Link>
            ))}
        </div>
      </dialog>
    </>
  );
}
