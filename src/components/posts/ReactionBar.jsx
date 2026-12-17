'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Heart, MessageCircle, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth-client';
import { toggleReaction } from '@/lib/api';

export default function ReactionBar({
  postId,
  reactions,
  onReactionsChange,
  commentCount,
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const [busy, setBusy] = useState(false);
  const [popKey, setPopKey] = useState(0);

  const ready = reactions !== null;
  const liked = reactions?.userReaction === 'like';
  const totalLikes = reactions?.total ?? 0;

  const handleShare = async () => {
    const shareData = { title: document.title, url: window.location.href };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if (err.name !== 'AbortError') toast.error('Could not share this post.');
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied.');
    }
  };

  const handleLike = async () => {
    if (!session) {
      toast('Sign in to like this post.', {
        action: {
          label: 'Sign in',
          onClick: () => router.push(`/sign-in?next=${encodeURIComponent(pathname)}`),
        },
      });
      return;
    }
    if (!ready || busy) return;

    setBusy(true);
    const previous = reactions;
    const delta = liked ? -1 : 1;

    // Show the change immediately, undo it if the server refuses
    onReactionsChange({
      ...previous,
      total: previous.total + delta,
      userReaction: liked ? null : 'like',
    });
    if (!liked) setPopKey(k => k + 1);

    try {
      await toggleReaction(postId, 'like');
    } catch (err) {
      onReactionsChange(previous);
      toast.error(err.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-2 border-y border-border py-2">
      <button
        onClick={handleLike}
        aria-pressed={liked}
        aria-label={liked ? 'Remove like' : 'Like this post'}
        className={`flex min-h-12 items-center gap-2 rounded-full px-4 text-sm transition-colors ${
          liked ? 'bg-gold-soft text-gold' : 'text-text-muted hover:bg-surface-2 hover:text-text'
        }`}
      >
        <Heart
          key={popKey}
          size={20}
          fill={liked ? 'currentColor' : 'none'}
          className={liked && popKey > 0 ? 'heart-pop' : ''}
        />
        <span className="min-w-4 tabular-nums">{ready ? totalLikes || '' : ''}</span>
      </button>

      <a
        href="#comments"
        aria-label="Go to comments"
        className="flex min-h-12 items-center gap-2 rounded-full px-4 text-sm text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
      >
        <MessageCircle size={20} />
        <span className="min-w-4 tabular-nums">{commentCount || ''}</span>
      </a>

      <button
        onClick={handleShare}
        aria-label="Share this post"
        className="ml-auto flex min-h-12 items-center gap-2 rounded-full px-4 text-sm text-text-muted transition-colors hover:bg-surface-2 hover:text-text"
      >
        <Share2 size={20} />
      </button>
    </div>
  );
}
