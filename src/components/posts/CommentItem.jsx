'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  IconTrash,
  IconEdit,
  IconClose,
  IconCheck,
  IconSpinner,
  IconReply,
} from '@/components/shared/icons';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth-client';
import { deleteComment, updateComment } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import Avatar from '@/components/shared/Avatar';

// One comment or one reply. Both behave the same: reply, edit, delete.
function CommentBody({ comment, onReply, onDeleted, onEdited, replying, onToggleReply }) {
  const { data: session } = useSession();
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const isOwner = session?.user?.id === comment.authorId;
  const isAdmin = session?.user?.role === 'admin';

  const handleSave = async () => {
    if (!editText.trim() || saving) return;
    setSaving(true);
    try {
      const updated = await updateComment(comment._id, editText);
      onEdited(comment._id, updated.content);
      setEditing(false);
      toast.success('Comment updated.');
    } catch (err) {
      toast.error(err.message || 'Could not update the comment.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteComment(comment._id);
      onDeleted(comment._id);
      toast.success('Comment deleted.');
    } catch (err) {
      toast.error(err.message || 'Could not delete the comment.');
    } finally {
      setConfirmOpen(false);
    }
  };

  // The server sends the commenter's profile name and photo when they have
  // filled one in; new comments fall back to what was saved with the comment.
  const who = comment.author;
  const name = who?.name || comment.authorName || 'Unknown';
  const photo = who ? who.photo : comment.authorImage;
  const profileHref = `/readers/${who?.id || comment.authorId}`;

  return (
    <div className="flex gap-3">
      {comment.isDeleted ? (
        <Avatar name={name} image={photo} />
      ) : (
        <Link href={profileHref} aria-label={`${name}, view profile`} className="shrink-0 self-start">
          <Avatar name={name} image={photo} />
        </Link>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          {comment.isDeleted ? (
            <p lang="bn" className="truncate text-sm font-medium text-text">{name}</p>
          ) : (
            <Link
              href={profileHref}
              lang="bn"
              className="truncate text-sm font-medium text-text hover:text-accent hover:underline"
            >
              {name}
            </Link>
          )}
          <span className="shrink-0 text-xs text-text-muted">
            {timeAgo(comment.createdAt)}
          </span>
        </div>

        {editing ? (
          <div className="mt-2">
            <textarea
              value={editText}
              onChange={e => setEditText(e.target.value)}
              maxLength={1000}
              rows={3}
              className="field resize-none"
            />
            <div className="mt-2 flex gap-2">
              <button onClick={handleSave} disabled={saving} className="btn btn-primary btn-sm">
                {saving ? <IconSpinner size={14} className="animate-spin" /> : <IconCheck size={14} />}
                Save
              </button>
              <button
                onClick={() => {
                  setEditing(false);
                  setEditText(comment.content);
                }}
                className="btn btn-ghost btn-sm"
              >
                <IconClose size={14} />
                Cancel
              </button>
            </div>
          </div>
        ) : comment.isDeleted ? (
          <p className="mt-1 text-sm italic text-text-muted">This comment was deleted.</p>
        ) : (
          <p data-no-translate className="mt-1 whitespace-pre-wrap break-words text-[0.95rem] text-text">
            {comment.content}
            {comment.isEdited && (
              <span className="ml-1.5 text-xs text-text-muted">(edited)</span>
            )}
          </p>
        )}

        {!comment.isDeleted && !editing && (
          <div className="mt-1 flex items-center gap-1 text-xs text-text-muted">
            {session && (
              <button
                onClick={onToggleReply}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 transition-colors hover:bg-surface-2 hover:text-text active:scale-95"
              >
                <IconReply size={16} />
                {replying ? 'Cancel' : 'Reply'}
              </button>
            )}
            {isOwner && (
              <button
                onClick={() => setEditing(true)}
                aria-label="Edit comment"
                className="icon-btn h-10 w-10"
              >
                <IconEdit size={18} />
              </button>
            )}
            {(isOwner || isAdmin) && (
              <button
                onClick={() => setConfirmOpen(true)}
                aria-label="Delete comment"
                className="icon-btn h-10 w-10 hover:text-destructive"
              >
                <IconTrash size={18} />
              </button>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete comment?"
        description="This comment will be marked as deleted and can't be recovered."
        onConfirm={handleDelete}
      />
    </div>
  );
}

export default function CommentItem({ comment, replies, onReply, onDeleted, onEdited }) {
  const [replyTarget, setReplyTarget] = useState(null); // id of the comment being answered
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);

  const toggleReply = id => {
    setReplyTarget(current => (current === id ? null : id));
    setReplyText('');
  };

  const handleSend = async () => {
    if (!replyText.trim() || sending) return;
    setSending(true);
    try {
      await onReply(replyText, replyTarget);
      setReplyText('');
      setReplyTarget(null);
    } catch (err) {
      toast.error(err.message || 'Could not post your reply.');
    } finally {
      setSending(false);
    }
  };

  const shared = { onReply, onDeleted, onEdited };

  return (
    <li className="py-5">
      <CommentBody
        comment={comment}
        {...shared}
        replying={replyTarget === comment._id}
        onToggleReply={() => toggleReply(comment._id)}
      />

      {replies.length > 0 && (
        <ul className="ml-4 mt-4 space-y-5 border-l border-border pl-4 sm:ml-12">
          {replies.map(reply => (
            <li key={reply._id}>
              <CommentBody
                comment={reply}
                {...shared}
                replying={replyTarget === reply._id}
                onToggleReply={() => toggleReply(reply._id)}
              />
            </li>
          ))}
        </ul>
      )}

      {replyTarget && (
        <div className="ml-4 mt-4 sm:ml-12">
          <textarea
            value={replyText}
            onChange={e => setReplyText(e.target.value)}
            maxLength={1000}
            rows={2}
            autoFocus
            placeholder="Write a reply"
            aria-label="Write a reply"
            className="field resize-none"
          />
          <div className="mt-2 flex justify-end">
            <button
              onClick={handleSend}
              disabled={sending || !replyText.trim()}
              className="btn btn-primary btn-sm"
            >
              {sending && <IconSpinner size={14} className="animate-spin" />}
              Post reply
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
