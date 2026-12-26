'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from '@/lib/auth-client';
import { getPendingResearch } from '@/lib/api';
import { formatDate } from '@/lib/format';
import AdminGate from '@/components/admin/AdminGate';
import Container from '@/components/layout/Container';
import Skeleton from '@/components/shared/Skeleton';
import { IconSeal, IconNext } from '@/components/shared/icons';

export default function ReviewQueuePage() {
  return (
    <AdminGate>
      <ReviewQueue />
    </AdminGate>
  );
}

function ReviewQueue() {
  const { data: session } = useSession();
  const [items, setItems] = useState(null);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    getPendingResearch()
      .then(list => {
        if (!cancelled) setItems(list);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  return (
    <Container className="max-w-3xl py-6 sm:py-10">
      <h1 className="font-display text-3xl text-text sm:text-4xl">Review submissions</h1>
      <p className="mt-2 text-sm text-text-muted">
        Oldest submissions first. Open one to read it, then approve it or send it
        back with a note.
      </p>

      <div className="mt-8">
        {items === null ? (
          <div className="space-y-3">
            {[1, 2].map(i => (
              <Skeleton key={i} className="h-24 w-full rounded-2xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border py-14 text-center">
            <IconSeal size={44} className="mx-auto text-text-muted/60" />
            <p className="mt-3 text-text-muted">Nothing is waiting for review.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {items.map(item => (
              <li key={item._id}>
                <Link
                  href={`/admin/review/${item._id}`}
                  className="depth-1 flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 transition-transform duration-200 active:scale-[0.99]"
                >
                  <div className="min-w-0 flex-1">
                    <h2 lang={item.language} className="truncate font-display text-xl text-text">
                      {item.title}
                    </h2>
                    <p lang="bn" className="mt-0.5 truncate text-sm text-text-muted">
                      by {item.authorName || 'Unknown'}
                    </p>
                    <p className="mt-1 text-xs text-text-muted">
                      Sent {formatDate(item.submittedAt, 'en', 'short')}
                    </p>
                  </div>
                  <IconNext size={18} className="shrink-0 text-text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Container>
  );
}
