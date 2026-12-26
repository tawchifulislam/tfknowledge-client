'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from '@/lib/auth-client';
import { getMyResearchList } from '@/lib/api';
import { formatDate } from '@/lib/format';
import Container from '@/components/layout/Container';
import Skeleton from '@/components/shared/Skeleton';
import StatusChip from '@/components/research/StatusChip';
import { IconCollection, IconPlus } from '@/components/shared/icons';

export default function MyResearchPage() {
  const { data: session, isPending } = useSession();
  const [items, setItems] = useState(null);
  const signedIn = !!session;

  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    getMyResearchList()
      .then(list => {
        if (!cancelled) setItems(list);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, [signedIn]);

  if (!isPending && !session) {
    return (
      <Container className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <p className="text-text-muted">Sign in to see your research.</p>
        <Link href="/sign-in?next=/profile/research" className="btn btn-primary">
          Sign in
        </Link>
      </Container>
    );
  }

  return (
    <Container className="max-w-2xl py-6 sm:py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-3xl text-text sm:text-4xl">Your articles</h1>
        <Link href="/profile/research/new" className="btn btn-primary">
          <IconPlus size={16} />
          New article
        </Link>
      </div>

      <div className="mt-8">
        {items === null ? (
          <div className="space-y-3">
            {[1, 2].map(i => (
              <Skeleton key={i} className="h-24 w-full rounded-2xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border py-12 text-center">
            <IconCollection size={44} className="mx-auto text-text-muted/60" />
            <p className="mt-3 text-text-muted">Nothing here yet.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map(item => (
              <li key={item._id}>
                <Link
                  href={`/profile/research/${item._id}`}
                  className="depth-1 block rounded-2xl border border-border bg-surface p-4 transition-transform duration-200 active:scale-[0.99]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 lang={item.language} className="min-w-0 font-display text-xl text-text">
                      {item.title}
                    </h2>
                    <StatusChip status={item.status} />
                  </div>
                  {item.excerpt && (
                    <p lang={item.language} className="mt-1 line-clamp-2 text-sm text-text-muted">
                      {item.excerpt}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-text-muted">
                    Updated {formatDate(item.updatedAt, 'en', 'short')}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Container>
  );
}
