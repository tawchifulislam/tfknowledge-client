'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { claimTopic, releaseTopic } from '@/lib/api';
import { useSession } from '@/lib/auth-client';

// One reader at a time can reserve a topic for seven days and write it.
export default function TopicClaim({ topic }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [claim, setClaim] = useState(topic.claim);
  const [busy, setBusy] = useState(false);
  const isAdmin = session?.user?.role === 'admin';

  if (topic.status === 'written') return null;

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

  let body;
  if (claim && !claim.mine) {
    body = (
      <p className="flex flex-wrap gap-1 text-sm text-accent">
        <span>Being researched by</span>
        <span lang="bn" className="font-medium">{claim.name}</span>
        {isAdmin && (
          <button type="button" onClick={release} disabled={busy} className="ml-2 cursor-pointer text-text-muted underline">
            Release
          </button>
        )}
      </p>
    );
  } else if (!session) {
    body = (
      <Link href="/sign-in" className="text-sm text-accent hover:underline">
        Sign in to write this
      </Link>
    );
  } else if (isAdmin) {
    return null;
  } else {
    body = (
      <div className="flex flex-wrap items-center gap-3">
        <button id={`claim-${topic._id}`} type="button" onClick={write} disabled={busy} className="btn btn-ghost btn-sm">
          {claim ? 'Continue writing' : 'I will write this'}
        </button>
        {claim && (
          <>
            <span className="flex gap-1 text-xs text-text-muted">
              <span>Reserved for you until</span>
              <span>{new Date(claim.until).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span>
            </span>
            <button type="button" onClick={release} disabled={busy} className="cursor-pointer text-sm text-text-muted underline">
              Release
            </button>
          </>
        )}
      </div>
    );
  }

  return <div className="mt-3">{body}</div>;
}
