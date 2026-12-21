'use client';

import { useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { IconHeart, IconComment, IconShare } from '@/components/shared/icons';
import { toast } from 'sonner';
import { tap } from '@/lib/haptics';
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
        if (err.name !== 'AbortError') toast.error('Could not share this article.');
      }
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied.');
    }
  };

  const handleLike = async () => {
    if (!session) {
      toast('Sign in to like this article.', {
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
    if (!liked) {
      setPopKey(k => k + 1);
      tap();
    }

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
        aria-label={liked ? 'Remove like' : 'Like this article'}
        className="pill"
      >
        <IconHeart
          key={popKey}
          size={24}
          weight={liked ? 'fill' : 'duotone'}
          className={liked && popKey > 0 ? 'heart-pop' : ''}
        />
        <span className="min-w-4 text-[0.95rem] tabular-nums">{ready ? totalLikes || '' : ''}</span>
      </button>

      <a
        href="#comments"
        aria-label="Go to comments"
        className="pill"
      >
        <IconComment size={24} />
        <span className="min-w-4 tabular-nums">{commentCount || ''}</span>
      </a>

      <button
        onClick={handleShare}
        aria-label="Share this article"
        className="pill ml-auto"
      >
        <IconShare size={24} />
      </button>
    </div>
  );
}
