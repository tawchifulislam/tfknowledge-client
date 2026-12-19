'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth-client';
import { startRead, completeRead } from '@/lib/api';

const NEEDED_SCROLL = 0.7;

// Counts a read for signed-in readers. A read needs two things: reaching most
// of the article, and enough time on the page. The time is measured by the
// server from the moment the article was opened, so it cannot be skipped by
// sending a quick request.
export default function ReadTracker({ postId, targetId }) {
  const { data: session } = useSession();
  const userId = session?.user?.id;

  useEffect(() => {
    if (!userId) return;

    let cancelled = false;
    let tracking = false;
    let finished = false;
    let busy = false;
    let retryTimer = 0;
    let deepest = 0;

    const target = document.getElementById(targetId);
    if (!target) return;

    const measure = () => {
      const rect = target.getBoundingClientRect();
      const seen = window.innerHeight - rect.top;
      deepest = Math.max(deepest, Math.min(1, Math.max(0, seen / rect.height)));
    };

    const tryComplete = async () => {
      if (cancelled || finished || busy || !tracking) return;
      if (deepest < NEEDED_SCROLL) return;
      busy = true;
      try {
        const result = await completeRead(postId, Number(deepest.toFixed(3)));
        if (result.counted) {
          finished = true;
          result.newBadges?.forEach(badge => {
            toast.success(`New badge: ${badge.name}`, { description: badge.gloss });
          });
        } else if (result.already) {
          finished = true;
        } else if (result.reason === 'too_fast') {
          // try again once enough time has passed
          clearTimeout(retryTimer);
          retryTimer = setTimeout(tryComplete, (result.retryAfter + 1) * 1000);
        }
      } catch {
        // a missed read is not worth an error message
      } finally {
        busy = false;
      }
    };

    const onScroll = () => {
      measure();
      tryComplete();
    };

    startRead(postId)
      .then(result => {
        if (cancelled) return;
        tracking = Boolean(result.tracking);
        measure();
        tryComplete();
      })
      .catch(() => {});

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [userId, postId, targetId]);

  return null;
}
