'use client';

import TopicClaim from './TopicClaim';
import TopicArticle from './TopicArticle';
import { useState } from 'react';
import { IconUp, IconDown, IconTrash } from '@/components/shared/icons';
import { toast } from 'sonner';
import { tap } from '@/lib/haptics';
import { useSession } from '@/lib/auth-client';
import { castVote, deleteTopicRequest, updateTopicStatus } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import { Menu, MenuTrigger, MenuContent, MenuItem } from '@/components/shared/Menu';

export const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'Being written' },
  { value: 'written', label: 'Published' },
];

export const STATUS_STYLES = {
  pending: 'bg-surface-2 text-text-muted',
  'in-progress': 'bg-surface-2 text-text',
  written: 'bg-accent-soft text-accent',
};

export default function TopicRequestCard({ topic, onDeleted }) {
  const { data: session } = useSession();
  const [score, setScore] = useState(topic.voteScore);
  const [userVote, setUserVote] = useState(topic.myVote ?? 0);
  const [status, setStatus] = useState(topic.status);
  const [voting, setVoting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // isMine is worked out by the server, so no user ids are sent to the browser
  const isAdmin = session?.user?.role === 'admin';
  const canDelete = topic.isMine || isAdmin;

  const handleVote = async value => {
    if (!session) {
      toast.error('Sign in to vote.');
      return;
    }
    if (voting) return;

    setVoting(true);
    tap();
    const previousVote = userVote;
    const previousScore = score;
    const nextVote = previousVote === value ? 0 : value;

    setUserVote(nextVote);
    setScore(previousScore + (nextVote - previousVote));

    try {
      const result = await castVote(topic._id, value);
      // the server's numbers are the truth
      setScore(result.voteScore);
      setUserVote(result.myVote);
    } catch (err) {
      setUserVote(previousVote);
      setScore(previousScore);
      toast.error(err.message || 'Could not save your vote.');
    } finally {
      setVoting(false);
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTopicRequest(topic._id);
      onDeleted(topic._id);
      toast.success('Request deleted.');
    } catch (err) {
      toast.error(err.message || 'Could not delete the request.');
    } finally {
      setConfirmOpen(false);
    }
  };

  const handleStatusChange = async next => {
    if (next === status) return;
    const previous = status;
    setStatus(next);
    try {
      await updateTopicStatus(topic._id, next);
      toast.success('Status updated.');
    } catch (err) {
      setStatus(previous);
      toast.error(err.message || 'Could not update the status.');
    }
  };

  const statusLabel = STATUS_OPTIONS.find(o => o.value === status)?.label;

  return (
    <div className="depth-1 flex gap-3 rounded-2xl border border-border bg-surface p-3 sm:gap-4 sm:p-4">
      <div className="flex w-11 shrink-0 flex-col items-center rounded-xl bg-surface-2 py-1">
        <button
          onClick={() => handleVote(1)}
          disabled={voting}
          aria-label="Upvote"
          aria-pressed={userVote === 1}
          className={`icon-btn h-11 w-11 ${userVote === 1 ? 'text-accent' : ''}`}
        >
          <IconUp size={22} weight={userVote === 1 ? 'fill' : 'bold'} />
        </button>
        <span className="text-sm font-medium tabular-nums text-text">{score}</span>
        <button
          onClick={() => handleVote(-1)}
          disabled={voting}
          aria-label="Downvote"
          aria-pressed={userVote === -1}
          className={`icon-btn h-11 w-11 ${userVote === -1 ? 'text-destructive' : ''}`}
        >
          <IconDown size={22} weight={userVote === -1 ? 'fill' : 'bold'} />
        </button>
      </div>

      <div className="min-w-0 flex-1 py-1">
        <div className="flex items-start justify-between gap-2">
          <h3 data-no-translate lang="bn" onClick={() => document.getElementById(`claim-${topic._id}`)?.click()} className="cursor-pointer break-words font-display text-lg text-text">
            {topic.title}
          </h3>

          <div className="flex shrink-0 items-center gap-1">
            {isAdmin ? (
              <Menu>
                <MenuTrigger
                  className={`inline-flex min-h-9 items-center gap-1 rounded-full px-3.5 text-xs font-medium transition-transform active:scale-95 ${STATUS_STYLES[status]}`}
                >
                  {statusLabel}
                  <IconDown size={12} />
                </MenuTrigger>
                <MenuContent align="end" className="w-44">
                  {STATUS_OPTIONS.map(option => (
                    <MenuItem
                      key={option.value}
                      onClick={() => handleStatusChange(option.value)}
                    >
                      {option.label}
                    </MenuItem>
                  ))}
                </MenuContent>
              </Menu>
            ) : (
              status !== 'pending' && (
                <span
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${STATUS_STYLES[status]}`}
                >
                  {statusLabel}
                </span>
              )
            )}

            {canDelete && (
              <button
                onClick={() => setConfirmOpen(true)}
                aria-label="Delete request"
                className="icon-btn h-10 w-10 hover:text-destructive"
              >
                <IconTrash size={20} />
              </button>
            )}
          </div>
        </div>

        <p data-no-translate lang="bn" className="mt-1 whitespace-pre-wrap break-words text-sm text-text-muted">
          {topic.reason}
        </p>
        <p className="mt-2 text-xs text-text-muted">
          {topic.requestedByName} &middot; {timeAgo(topic.createdAt)}
        </p>
        <TopicClaim topic={topic} status={status} />
        <TopicArticle topic={topic} status={status} />
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete this request?"
        description="This topic request and its votes will be permanently removed."
        onConfirm={handleDelete}
      />
    </div>
  );
}
