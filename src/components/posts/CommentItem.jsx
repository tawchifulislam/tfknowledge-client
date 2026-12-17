'use client';

import { useState } from 'react';
import { Trash2, Pencil, X, Check, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth-client';
import { deleteComment, updateComment } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import ConfirmDialog from '@/components/shared/ConfirmDialog';

function Avatar({ name, image }) {
  if (image) {
    return (
      <img
        src={image}
        alt=""
        referrerPolicy="no-referrer"
        loading="lazy"
        className="h-9 w-9 shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-2 text-sm font-medium text-text-muted">
      {(name || '?').trim().charAt(0).toUpperCase()}
    </span>
  );
}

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

  return (
    <div className="flex gap-3">
      <Avatar name={comment.authorName} image={comment.authorImage} />

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <p className="truncate text-sm font-medium text-text">
            {comment.authorName || 'Unknown'}
          </p>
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
              <button onClick={handleSave} disabled={saving} className="btn btn-primary min-h-10 px-4">
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                Save
              </button>
              <button
                onClick={() => {
                  setEditing(false);
                  setEditText(comment.content);
                }}
                className="btn btn-ghost min-h-10 px-4"
              >
                <X size={14} />
                Cancel
              </button>
            </div>
          </div>
        ) : comment.isDeleted ? (
          <p className="mt-1 text-sm italic text-text-muted">This comment was deleted.</p>
        ) : (
          <p className="mt-1 whitespace-pre-wrap break-words text-[0.95rem] text-text">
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
                className="min-h-9 rounded-full px-2.5 hover:bg-surface-2 hover:text-text"
              >
                {replying ? 'Cancel reply' : 'Reply'}
              </button>
            )}
            {isOwner && (
              <button
                onClick={() => setEditing(true)}
                aria-label="Edit comment"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-surface-2 hover:text-text"
              >
                <Pencil size={14} />
              </button>
            )}
            {(isOwner || isAdmin) && (
              <button
                onClick={() => setConfirmOpen(true)}
                aria-label="Delete comment"
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-surface-2 hover:text-destructive"
              >
                <Trash2 size={14} />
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
              className="btn btn-primary min-h-10 px-5"
            >
              {sending && <Loader2 size={14} className="animate-spin" />}
              Post reply
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
