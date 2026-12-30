'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth-client';
import {
  getMyProfile,
  getMyResearch,
  getResearchCriteria,
  withdrawResearch,
  deleteResearch,
} from '@/lib/api';
import Container from '@/components/layout/Container';
import Skeleton from '@/components/shared/Skeleton';
import ResearchForm from '@/components/research/ResearchForm';
import StatusChip from '@/components/research/StatusChip';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import { IconHourglass, IconSeal, IconUndoArrow, IconTrash } from '@/components/shared/icons';

export default function ResearchDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [state, setState] = useState(null);
  const [error, setError] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const signedIn = !!session;

  useEffect(() => {
    if (!signedIn) return;
    let cancelled = false;
    Promise.all([getMyResearch(params.id), getMyProfile(), getResearchCriteria()])
      .then(([post, profile, criteria]) => {
        if (!cancelled) setState({ post, profile, criteria });
      })
      .catch(() => {
        if (!cancelled) setError(true);
      });
    return () => {
      cancelled = true;
    };
  }, [signedIn, params.id]);

  const handleWithdraw = async () => {
    try {
      await withdrawResearch(params.id);
      toast.success('Moved back to drafts.');
      router.refresh();
      setState(null);
      setError(false);
      const [post, profile, criteria] = await Promise.all([
        getMyResearch(params.id),
        getMyProfile(),
        getResearchCriteria(),
      ]);
      setState({ post, profile, criteria });
    } catch (err) {
      toast.error(err.message || 'Could not withdraw.');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteResearch(params.id);
      toast.success('Article deleted.');
      router.push('/profile/research');
    } catch (err) {
      toast.error(err.message || 'Could not delete.');
    } finally {
      setConfirmDelete(false);
    }
  };

  if (!isPending && !session) {
    return (
      <Container className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <p className="text-text-muted">Sign in to see this article.</p>
        <Link href="/sign-in?next=/profile/research" className="btn btn-primary">
          Sign in
        </Link>
      </Container>
    );
  }

  const post = state?.post;
  const editable = post && ['draft', 'changes_requested'].includes(post.status);

  return (
    <Container className="max-w-7xl py-6 sm:py-10">
      {error ? (
        <p className="text-text-muted">This article could not be loaded.</p>
      ) : !state ? (
        <div className="space-y-4">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      ) : (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-3xl text-text sm:text-4xl">Your article</h1>
            <StatusChip status={post.status} />
          </div>

          {post.status === 'pending' && (
            <div className="depth-1 max-w-2xl rounded-3xl border border-border bg-surface p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
                <IconHourglass size={26} />
              </span>
              <h2 data-no-translate lang={post.language} className="mt-4 font-display text-2xl text-text">{post.title}</h2>
              <p className="mt-2 text-sm text-text-muted">
                This article is waiting for review. You cannot edit it while it is in
                review. If you want to change something, move it back to drafts.
              </p>
              <button onClick={handleWithdraw} className="btn btn-ghost mt-5">
                <IconUndoArrow size={16} />
                Move back to drafts
              </button>
            </div>
          )}

          {post.status === 'published' && (
            <div className="depth-1 max-w-2xl rounded-3xl border border-border bg-surface p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
                <IconSeal size={26} />
              </span>
              <h2 data-no-translate lang={post.language} className="mt-4 font-display text-2xl text-text">{post.title}</h2>
              <p className="mt-2 text-sm text-text-muted">
                This article is published under your name. To change it, ask the
                editor, since published work is kept as it was reviewed.
              </p>
              <Link href={`/articles/${post.slug}`} className="btn btn-primary mt-5">
                Read it on the site
              </Link>
            </div>
          )}

          {editable && (
            <>
              <ResearchForm
                post={post}
                criteria={state.criteria}
                profileReady={state.profile.canSubmitResearch}
              />
              <div className="mt-10 border-t border-border pt-6">
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="btn btn-ghost text-destructive"
                >
                  <IconTrash size={18} />
                  Delete this draft
                </button>
              </div>
            </>
          )}

          <ConfirmDialog
            open={confirmDelete}
            onOpenChange={setConfirmDelete}
            title="Delete this draft?"
            description="The article and everything in it will be permanently deleted."
            onConfirm={handleDelete}
          />
        </>
      )}
    </Container>
  );
}
