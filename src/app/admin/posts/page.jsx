'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth-client';
import { getAllPostsForAdmin, deletePost } from '@/lib/api';
import AdminGate from '@/components/admin/AdminGate';
import Container from '@/components/layout/Container';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import StatusChip from '@/components/research/StatusChip';
import Skeleton from '@/components/shared/Skeleton';
import { IconEdit, IconTrash, IconOpen, IconSeal } from '@/components/shared/icons';

export default function ManagePostsPage() {
  return (
    <AdminGate>
      <ManagePosts />
    </AdminGate>
  );
}

function ManagePosts() {
  const { data: session } = useSession();
  const [posts, setPosts] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    getAllPostsForAdmin()
      .then(data => {
        if (!cancelled) setPosts(data);
      })
      .catch(() => {
        if (!cancelled) setPosts([]);
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  const handleDelete = async () => {
    if (!confirmTarget) return;
    try {
      await deletePost(confirmTarget);
      setPosts(prev => prev.filter(p => p._id !== confirmTarget));
      toast.success('Article deleted.');
    } catch (err) {
      toast.error(err.message || 'Could not delete the article.');
    } finally {
      setConfirmTarget(null);
    }
  };

  return (
    <Container className="max-w-3xl py-6 sm:py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-3xl text-text sm:text-4xl">Manage articles</h1>
        <Link href="/admin/write" className="btn btn-primary">
          New article
        </Link>
      </div>

      <div className="mt-8">
        {posts === null ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="rounded-2xl border border-border bg-surface p-4">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="mt-3 h-3 w-1/4" />
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <p className="text-text-muted">No articles yet.</p>
        ) : (
          <div className="space-y-3">
            {posts.map(post => (
              <div
                key={post._id}
                className="depth-1 flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4"
              >
                <div className="min-w-0">
                  <h3 data-no-translate lang={post.language} className="truncate font-medium text-text">
                    {post.title}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-text-muted">
                    <StatusChip status={post.status} />
                    {post.kind === 'research' && (
                      <span lang="bn" className="rounded-full bg-surface-2 px-2.5 py-0.5 text-text-muted">
                        by {post.authorName || 'unknown'}
                      </span>
                    )}
                    <span>{new Date(post.createdAt).toLocaleDateString('en-GB')}</span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center">
                  {post.status === 'pending' && (
                    <Link
                      href={`/admin/review/${post._id}`}
                      aria-label="Review submission"
                      className="icon-btn text-accent"
                    >
                      <IconSeal size={20} />
                    </Link>
                  )}
                  {post.status === 'published' && (
                    <Link
                      href={`/articles/${post.slug}`}
                      aria-label="View article"
                      className="icon-btn"
                    >
                      <IconOpen size={20} />
                    </Link>
                  )}
                  <Link
                    href={`/admin/edit/${post._id}`}
                    aria-label="Edit article"
                    className="icon-btn"
                  >
                    <IconEdit size={20} />
                  </Link>
                  <button
                    onClick={() => setConfirmTarget(post._id)}
                    aria-label="Delete article"
                    className="icon-btn hover:text-destructive"
                  >
                    <IconTrash size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!confirmTarget}
        onOpenChange={open => !open && setConfirmTarget(null)}
        title="Delete this article?"
        description="The article and all of its comments and likes will be permanently deleted."
        onConfirm={handleDelete}
      />
    </Container>
  );
}
