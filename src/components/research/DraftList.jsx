'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useSession } from '@/lib/auth-client';

const OPEN = ['draft', 'changes_requested'];
const chip = 'rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent';

// Every unfinished article in one place, including ones started from a topic request.
export default function DraftList({ items }) {
  const { data: session } = useSession();
  const loaded = items !== null;

  // the menu links to #drafts, which exists only once the list has arrived
  useEffect(() => {
    if (loaded && window.location.hash === '#drafts') {
      document.getElementById('drafts')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [loaded]);

  if (!loaded || session?.user?.role === 'admin') return null;
  const drafts = items.filter(item => OPEN.includes(item.status));

  return (
    <section id="drafts" className="mt-4 scroll-mt-24 rounded-2xl border border-border bg-surface p-5 sm:p-6">
      <h2 className="font-display text-2xl text-text">Your drafts</h2>
      {drafts.length === 0 ? (
        <p className="mt-2 text-sm text-text-muted">No drafts yet. Anything you save appears here.</p>
      ) : (
        <ul className="mt-2 divide-y divide-border">
          {drafts.map(draft => (
            <li key={draft._id} className="flex flex-col items-start gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <div className="min-w-0">
                {draft.title ? (
                  <p data-no-translate lang={draft.language} className="break-words font-display text-lg text-text">
                    {draft.title}
                  </p>
                ) : (
                  <p className="text-text-muted">Untitled draft</p>
                )}
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-text-muted">
                  {draft.requestId && <span className={chip}>Requested topic</span>}
                  {draft.status === 'changes_requested' && <span className={chip}>Needs changes</span>}
                  <span>Last edited</span>
                  <span>{new Date(draft.updatedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
                </div>
              </div>
              <Link href={`/profile/research/${draft._id}`} className="btn btn-ghost btn-sm shrink-0">
                Continue
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
