'use client';

import { useState } from 'react';
import { ChevronUp, ChevronDown, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth-client';
import { castVote, deleteTopicRequest, updateTopicStatus } from '@/lib/api';
import { timeAgo } from '@/lib/format';
import ConfirmDialog from '@/components/shared/ConfirmDialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'Being written' },
  { value: 'written', label: 'Published' },
];

export const STATUS_STYLES = {
  pending: 'bg-surface-2 text-text-muted',
  'in-progress': 'bg-gold-soft text-gold',
  written: 'bg-accent/15 text-accent',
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
          className={`flex h-11 w-11 items-center justify-center rounded-lg ${
            userVote === 1 ? 'text-accent' : 'text-text-muted active:text-text'
          }`}
        >
          <ChevronUp size={22} strokeWidth={userVote === 1 ? 3 : 2} />
        </button>
        <span className="text-sm font-medium tabular-nums text-text">{score}</span>
        <button
          onClick={() => handleVote(-1)}
          disabled={voting}
          aria-label="Downvote"
          aria-pressed={userVote === -1}
          className={`flex h-11 w-11 items-center justify-center rounded-lg ${
            userVote === -1 ? 'text-destructive' : 'text-text-muted active:text-text'
          }`}
        >
          <ChevronDown size={22} strokeWidth={userVote === -1 ? 3 : 2} />
        </button>
      </div>

      <div className="min-w-0 flex-1 py-1">
        <div className="flex items-start justify-between gap-2">
          <h3 lang="bn" className="break-words font-display text-lg text-text">
            {topic.title}
          </h3>

          <div className="flex shrink-0 items-center gap-1">
            {isAdmin ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={`rounded-full px-3 py-1.5 text-xs font-medium ${STATUS_STYLES[status]}`}
                >
                  {statusLabel}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40 p-1">
                  {STATUS_OPTIONS.map(option => (
                    <DropdownMenuItem
                      key={option.value}
                      onClick={() => handleStatusChange(option.value)}
                      className="py-2 text-sm"
                    >
                      {option.label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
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
                className="flex h-10 w-10 items-center justify-center rounded-full text-text-muted hover:bg-surface-2 hover:text-destructive"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>

        <p lang="bn" className="mt-1 whitespace-pre-wrap break-words text-sm text-text-muted">
          {topic.reason}
        </p>
        <p className="mt-2 text-xs text-text-muted">
          {topic.requestedByName} &middot; {timeAgo(topic.createdAt)}
        </p>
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
