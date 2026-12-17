'use client';

import { useEffect, useState } from 'react';
import { getPostReactions, getPostComments } from '@/lib/api';
import ReactionBar from './ReactionBar';
import CommentSection from './CommentSection';

// Loads likes and comments together, once, and shares the numbers between
// the like bar and the comment list (the comment count used to need a second
// download of every comment).
export default function PostEngagement({ postId }) {
  const [reactions, setReactions] = useState(null);
  const [comments, setComments] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getPostReactions(postId), getPostComments(postId)])
      .then(([r, c]) => {
        if (cancelled) return;
        setReactions(r);
        setComments(c);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [postId]);

  const liveComments = comments ? comments.filter(c => !c.isDeleted) : null;

  return (
    <div className="mt-12">
      <ReactionBar
        postId={postId}
        reactions={reactions}
        onReactionsChange={setReactions}
        commentCount={liveComments ? liveComments.length : null}
      />

      <CommentSection
        postId={postId}
        comments={comments}
        onCommentsChange={setComments}
        failed={failed}
      />
    </div>
  );
}
