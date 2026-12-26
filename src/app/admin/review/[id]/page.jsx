'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth-client';
import {
  getResearchForReview,
  approveResearch,
  requestResearchChanges,
} from '@/lib/api';
import { optimizeContentImages } from '@/lib/images';
import { countWords } from '@/lib/format';
import AdminGate from '@/components/admin/AdminGate';
import Container from '@/components/layout/Container';
import Skeleton from '@/components/shared/Skeleton';
import AuthorByline from '@/components/posts/AuthorByline';
import ResearchInfo from '@/components/posts/ResearchInfo';
import StatusChip from '@/components/research/StatusChip';
import { IconSeal, IconEdit, IconWarning, IconSpinner } from '@/components/shared/icons';

export default function ReviewDetailPage() {
  return (
    <AdminGate>
      <ReviewDetail />
    </AdminGate>
  );
}

function ReviewDetail() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [note, setNote] = useState('');
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    getResearchForReview(params.id)
      .then(result => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [session, params.id]);

  const handleApprove = async () => {
    setBusy('approve');
    try {
      const post = await approveResearch(params.id);
      toast.success('Published under the author\u2019s name.');
      router.push(`/articles/${post.slug}`);
    } catch (err) {
      toast.error(err.message || 'Could not publish.');
      setBusy(null);
    }
  };

  const handleChanges = async () => {
    if (!note.trim()) {
      toast.error('Write a note so the author knows what to change.');
      return;
    }
    setBusy('changes');
    try {
      await requestResearchChanges(params.id, note);
      toast.success('Sent back to the author.');
      router.push('/admin/review');
    } catch (err) {
      toast.error(err.message || 'Could not send it back.');
      setBusy(null);
    }
  };

  if (error) {
    return (
      <Container className="py-16 text-center">
        <p className="text-text-muted">This submission could not be loaded.</p>
      </Container>
    );
  }

  if (!data) {
    return (
      <Container className="max-w-3xl py-12">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="mt-6 h-64 w-full" />
      </Container>
    );
  }

  const { post, author } = data;
  const pending = post.status === 'pending';

  return (
    <Container className="max-w-3xl py-8 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/review" className="text-sm text-accent hover:underline">
          Back to the queue
        </Link>
        <StatusChip status={post.status} />
      </div>

      <h1 lang={post.language} className="mt-6 font-display text-[2rem] leading-[1.25] text-text sm:text-5xl">
        {post.title}
      </h1>
      <p lang={post.language} className="mt-3 text-text-muted">{post.excerpt}</p>

      <AuthorByline
        author={{
          id: String(post.authorId),
          fullName: author?.fullName || post.authorName,
          photo: author?.photo,
          affiliation: author?.affiliation,
          hasProfile: Boolean(author?.fullName),
        }}
      />

      {author?.bio && (
        <p lang="bn" className="mt-4 text-sm text-text-muted">{author.bio}</p>
      )}

      <p className="mt-4 text-xs text-text-muted">
        {countWords(post.content)} words &middot; {post.research?.sources?.length || 0} sources
      </p>

      <article lang={post.language} className="mt-8">
        <div
          id="review-body"
          className="article-body"
          dangerouslySetInnerHTML={{ __html: optimizeContentImages(post.content || '') }}
        />
      </article>

      <ResearchInfo research={post.research} language={post.language} />

      {pending ? (
        <div className="depth-2 sticky bottom-3 z-20 mt-10 rounded-3xl border border-border bg-surface/95 p-4 backdrop-blur">
          {asking ? (
            <div>
              <label htmlFor="note" className="flex items-center gap-2 text-sm font-medium text-text">
                <IconWarning size={18} className="text-destructive" />
                What should the author change?
              </label>
              <textarea
                id="note"
                lang="bn"
                value={note}
                onChange={e => setNote(e.target.value)}
                maxLength={1000}
                rows={4}
                autoFocus
                className="field mt-2 resize-none"
              />
              <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-end">
                <button onClick={() => setAsking(false)} className="btn btn-ghost">
                  Cancel
                </button>
                <button onClick={handleChanges} disabled={busy !== null} className="btn btn-danger">
                  {busy === 'changes' && <IconSpinner size={16} className="animate-spin" />}
                  Send back
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href={`/admin/edit/${post._id}`}
                aria-label="Edit first"
                className="btn btn-ghost btn-sm px-4"
              >
                <IconEdit size={18} />
                <span className="hidden sm:inline">Edit first</span>
              </Link>
              <div className="flex flex-1 gap-2 sm:justify-end">
                <button onClick={() => setAsking(true)} className="btn btn-ghost btn-sm flex-1 sm:flex-none">
                  <span className="sm:hidden">Changes</span>
                  <span className="hidden sm:inline">Request changes</span>
                </button>
                <button
                  onClick={handleApprove}
                  disabled={busy !== null}
                  className="btn btn-primary btn-sm flex-1 sm:flex-none"
                >
                  {busy === 'approve' ? (
                    <IconSpinner size={16} className="animate-spin" />
                  ) : (
                    <IconSeal size={18} />
                  )}
                  <span className="sm:hidden">Approve</span>
                  <span className="hidden sm:inline">Approve and publish</span>
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="mt-10 rounded-2xl bg-surface-2 p-4 text-sm text-text-muted">
          This article is not waiting for review any more.
        </p>
      )}
    </Container>
  );
}
