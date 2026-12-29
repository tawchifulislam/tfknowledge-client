'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { updateTopicStatus } from '@/lib/api';
import { useSession } from '@/lib/auth-client';
import { SITE_URL } from '@/lib/site';

// Under a published request: the link for everyone, and a box for admins to set it.
export default function TopicArticle({ topic, status }) {
  const { data: session } = useSession();
  const [url, setUrl] = useState(topic.articleUrl || '');
  const [draft, setDraft] = useState(topic.articleUrl || '');
  const [busy, setBusy] = useState(false);
  if (status !== 'written') return null;

  const save = async () => {
    // a pasted link to our own article is stored as a short path
    const value = draft.trim().replace(`${SITE_URL}/articles/`, '/articles/');
    setBusy(true);
    try {
      await updateTopicStatus(topic._id, 'written', value);
      setUrl(value);
      toast.success('Saved');
    } catch (error) {
      toast.error(error.message || 'Could not save the link.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-3 space-y-2">
      {url && (
        <a href={url} className="inline-block text-sm font-medium text-accent hover:underline">
          Read the article
        </a>
      )}
      {session?.user?.role === 'admin' && (
        <div className="flex gap-2">
          <input
            type="text"
            value={draft}
            onChange={e => setDraft(e.target.value)}
            placeholder="Article link (optional)"
            aria-label="Article link (optional)"
            className="field min-w-0 flex-1"
          />
          <button type="button" onClick={save} disabled={busy} className="btn btn-ghost btn-sm shrink-0">
            Save link
          </button>
        </div>
      )}
    </div>
  );
}
