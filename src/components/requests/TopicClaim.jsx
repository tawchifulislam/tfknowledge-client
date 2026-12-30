'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { claimTopic, releaseTopic } from '@/lib/api';
import { useSession } from '@/lib/auth-client';

const link = 'cursor-pointer text-sm text-text-muted underline-offset-4 hover:underline';

// One reader at a time can reserve a topic for seven days and write it.
export default function TopicClaim({ topic, status }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [claim, setClaim] = useState(topic.claim);
  const [busy, setBusy] = useState(false);
  const [now] = useState(() => Date.now());
  const isAdmin = session?.user?.role === 'admin';
  const mine = Boolean(claim?.mine);

  // an editor's "written" or "in progress" mark closes the topic to new writers
  if (status === 'written' || (status === 'in-progress' && !claim)) return null;

  const run = async action => {
    setBusy(true);
    try {
      await action();
    } catch (error) {
      toast.error(error.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };
  const write = () =>
    run(async () => {
      const result = await claimTopic(topic._id);
      setClaim(result.claim);
      router.push(`/profile/research/${result.draftId}`);
    });
  const release = () => run(async () => setClaim((await releaseTopic(topic._id)).claim));

  if (!claim) {
    if (isAdmin) return null;
    return (
      <div className="mt-3">
        {session ? (
          <button id={`claim-${topic._id}`} type="button" onClick={write} disabled={busy} className="btn btn-ghost btn-sm">
            Write on this topic
          </button>
        ) : (
          <Link href="/sign-in" className="text-sm text-accent hover:underline">
            Sign in to write this
          </Link>
        )}
      </div>
    );
  }

  const daysLeft = Math.max(1, Math.ceil((new Date(claim.until).getTime() - now) / 86400000));

  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent-soft px-3 py-2.5">
      <div className="min-w-0">
        <p className="flex flex-wrap gap-1 text-sm font-medium text-accent">
          <span>{mine ? 'Reserved for you' : 'Being researched by'}</span>
          {!mine && <span lang="bn">{claim.name}</span>}
        </p>
        <p className="flex gap-1 text-xs text-text-muted">
          <span>{daysLeft}</span>
          <span>days left</span>
        </p>
      </div>
      {(mine || isAdmin) && (
        <div className="flex items-center gap-4">
          <button type="button" onClick={release} disabled={busy} className={link}>
            Release
          </button>
          {mine && (
            <button id={`claim-${topic._id}`} type="button" onClick={write} disabled={busy} className="btn btn-primary btn-sm">
              Continue writing
            </button>
          )}
        </div>
      )}
    </div>
  );
}
