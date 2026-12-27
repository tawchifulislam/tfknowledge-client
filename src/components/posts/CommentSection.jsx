'use client';

import useMyPhoto from '@/lib/useMyPhoto';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconSpinner } from '@/components/shared/icons';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth-client';
import { createComment } from '@/lib/api';
import CommentItem from './CommentItem';
import Avatar from '@/components/shared/Avatar';
import Skeleton from '@/components/shared/Skeleton';

const MAX = 1000;

export default function CommentSection({ postId, comments, onCommentsChange, failed }) {
  const { data: session } = useSession();
  const myPhoto = useMyPhoto(session?.user);
  const pathname = usePathname();
  const [text, setText] = useState('');
  const [posting, setPosting] = useState(false);

  const loading = comments === null && !failed;

  const { topLevel, repliesByParent, liveCount } = useMemo(() => {
    const list = comments || [];
    const byParent = {};
    const top = [];
    for (const c of list) {
      if (c.parentCommentId) {
        (byParent[c.parentCommentId] ||= []).push(c);
      } else {
        top.push(c);
      }
    }
    return {
      topLevel: top,
      repliesByParent: byParent,
      liveCount: list.filter(c => !c.isDeleted).length,
    };
  }, [comments]);

  const handleSubmit = async () => {
    if (!text.trim() || posting) return;
    setPosting(true);
    try {
      const created = await createComment(postId, text, null);
      onCommentsChange([...(comments || []), created]);
      setText('');
      toast.success('Comment posted.');
    } catch (err) {
      toast.error(err.message || 'Could not post your comment.');
    } finally {
      setPosting(false);
    }
  };

  const handleReply = async (content, parentCommentId) => {
    const created = await createComment(postId, content, parentCommentId);
    onCommentsChange([...(comments || []), created]);
  };

  const handleDeleted = id =>
    onCommentsChange(
      comments.map(c => (c._id === id ? { ...c, isDeleted: true, content: '' } : c)),
    );

  const handleEdited = (id, content) =>
    onCommentsChange(
      comments.map(c => (c._id === id ? { ...c, content, isEdited: true } : c)),
    );

  return (
    <section id="comments" className="scroll-mt-24 pt-10">
      <h2 className="font-display text-3xl text-text">
        {loading || failed ? 'Comments' : `Comments (${liveCount})`}
      </h2>

      {session ? (
        <div className="mt-5 flex gap-3">
          <div className="hidden pt-1 sm:block">
            <Avatar name={session.user.name} image={myPhoto} />
          </div>
          <div className="min-w-0 flex-1">
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') handleSubmit();
            }}
            maxLength={MAX}
            rows={3}
            placeholder="Add to the discussion"
            aria-label="Write a comment"
            className="field resize-none"
          />
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-text-muted">
              {text.length > MAX * 0.8 ? `${text.length}/${MAX}` : ''}
            </span>
            <button
              onClick={handleSubmit}
              disabled={posting || !text.trim()}
              className="btn btn-primary"
            >
              {posting && <IconSpinner size={14} className="animate-spin" />}
              Post comment
            </button>
          </div>
          </div>
        </div>
      ) : (
        <div className="mt-5 flex flex-col items-start gap-3 rounded-2xl border border-dashed border-border p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-text-muted">Sign in to join the discussion.</p>
          <Link
            href={`/sign-in?next=${encodeURIComponent(pathname)}`}
            className="btn btn-ghost btn-sm"
          >
            Sign in
          </Link>
        </div>
      )}

      <div className="mt-6">
        {failed ? (
          <p className="text-sm text-text-muted">
            Comments could not be loaded. Refresh the page to try again.
          </p>
        ) : loading ? (
          <div className="space-y-5">
            {[1, 2].map(i => (
              <div key={i} className="flex gap-3">
                <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
                <div className="flex-1">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="mt-3 h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : topLevel.length === 0 ? (
          <p className="text-sm text-text-muted">No comments yet. Start the discussion.</p>
        ) : (
          <ul className="divide-y divide-border">
            {topLevel.map(comment => (
              <CommentItem
                key={comment._id}
                comment={comment}
                replies={repliesByParent[comment._id] || []}
                onReply={handleReply}
                onDeleted={handleDeleted}
                onEdited={handleEdited}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
