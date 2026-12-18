'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth-client';
import { getAllTopicRequests, createTopicRequest } from '@/lib/api';
import Container from '@/components/layout/Container';
import TopicRequestCard from '@/components/requests/TopicRequestCard';
import Skeleton from '@/components/shared/Skeleton';
import { IconSpinner, IconIdea } from '@/components/shared/icons';

const TITLE_MAX = 150;
const REASON_MAX = 500;

export default function RequestsPage() {
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id ?? null;

  const [topics, setTopics] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  const [title, setTitle] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Loads again when the visitor signs in or out, because each card also
  // carries that visitor's own vote.
  useEffect(() => {
    if (isPending) return;
    let cancelled = false;
    getAllTopicRequests(1)
      .then(data => {
        if (cancelled) return;
        setTopics(data.topics);
        setTotal(data.total);
        setPage(1);
        setTotalPages(data.totalPages);
        setError(null);
      })
      .catch(err => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isPending, userId]);

  const loadMore = useCallback(async () => {
    setLoadingMore(true);
    try {
      const data = await getAllTopicRequests(page + 1);
      setTopics(prev => {
        const seen = new Set(prev.map(t => t._id));
        return [...prev, ...data.topics.filter(t => !seen.has(t._id))];
      });
      setPage(page + 1);
      setTotalPages(data.totalPages);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoadingMore(false);
    }
  }, [page]);

  const canSubmit = title.trim() && reason.trim() && !submitting;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const created = await createTopicRequest(title, reason);
      setTopics(prev => [created, ...prev]);
      setTotal(t => t + 1);
      setTitle('');
      setReason('');
      toast.success('Request submitted.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleted = id => {
    setTopics(prev => prev.filter(t => t._id !== id));
    setTotal(t => Math.max(0, t - 1));
  };

  return (
    <Container className="max-w-2xl py-8 sm:py-12">
      <div className="text-center">
        <h1 className="font-display text-4xl text-text sm:text-5xl">
          Request a topic
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-text-muted sm:text-base">
          Ask for the history or literature you want examined next, and vote on
          ideas from other readers.
        </p>
      </div>

      {session ? (
        <div className="depth-2 mt-8 space-y-3 rounded-3xl border border-border bg-surface p-4 sm:mt-10 sm:p-5">
          <input
            type="text"
            lang="bn"
            placeholder="What should we write about?"
            aria-label="Topic title"
            value={title}
            maxLength={TITLE_MAX}
            onChange={e => setTitle(e.target.value)}
            className="field"
          />
          <textarea
            lang="bn"
            placeholder="Why does this topic deserve a closer look?"
            aria-label="Why this topic"
            value={reason}
            maxLength={REASON_MAX}
            onChange={e => setReason(e.target.value)}
            rows={3}
            className="field resize-none"
          />
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-text-muted">
              {reason.length > REASON_MAX * 0.8 ? `${reason.length}/${REASON_MAX}` : ''}
            </span>
            <button onClick={handleSubmit} disabled={!canSubmit} className="btn btn-primary">
              {submitting && <IconSpinner size={16} className="animate-spin" />}
              Submit request
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 flex flex-col items-center gap-3 rounded-3xl border border-dashed border-border p-6 text-center sm:mt-10">
          <p className="text-sm text-text-muted">Sign in to request a topic and vote.</p>
          <Link href="/sign-in?next=/requests" className="btn btn-primary">
            Sign in
          </Link>
        </div>
      )}

      <div className="mt-10 sm:mt-12">
        {!loading && !error && (
          <h2 className="font-display text-2xl text-text">
            {total} {total === 1 ? 'request' : 'requests'}
          </h2>
        )}

        <div className="mt-4">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex gap-4 rounded-2xl border border-border bg-surface p-4">
                  <Skeleton className="h-28 w-11" />
                  <div className="flex-1">
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="mt-3 h-4 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-text-muted">
              {error}
            </p>
          ) : topics.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-12 text-center">
              <IconIdea size={44} className="mx-auto mb-3 text-text-muted/60" />
              <p className="text-text-muted">No requests yet.</p>
              <p className="mt-1 text-sm text-text-muted/80">
                Be the first to suggest a topic.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {topics.map(topic => (
                  <TopicRequestCard key={topic._id} topic={topic} onDeleted={handleDeleted} />
                ))}
              </div>
              {page < totalPages && (
                <div className="mt-6 flex justify-center">
                  <button onClick={loadMore} disabled={loadingMore} className="btn btn-ghost">
                    {loadingMore && <IconSpinner size={16} className="animate-spin" />}
                    Show more
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </Container>
  );
}
