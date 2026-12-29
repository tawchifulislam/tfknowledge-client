'use client';

import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { saveTopicLink } from '@/lib/api';
import { useSession } from '@/lib/auth-client';
import { SITE_URL } from '@/lib/site';

// Under a published request. Editors and the writer can also add or fix the link.
export default function TopicArticle({ topic, status }) {
  const { data: session } = useSession();
  const [url, setUrl] = useState(topic.articleUrl || '');
  const [draft, setDraft] = useState(topic.articleUrl || '');
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  if (status !== 'written') return null;

  const canEdit = session?.user?.role === 'admin' || topic.canEditLink;
  const showForm = canEdit && (editing || !url);

  const save = async event => {
    event.preventDefault();
    // a pasted link to our own article is stored as a short path
    const value = draft.trim().replace(`${SITE_URL}/articles/`, '/articles/');
    setBusy(true);
    try {
      await saveTopicLink(topic._id, value);
      setUrl(value);
      setDraft(value);
      setEditing(false);
      toast.success('Saved');
    } catch (error) {
      toast.error(error.message || 'Could not save the link.');
    } finally {
      setBusy(false);
    }
  };

  if (showForm) {
    return (
      <form onSubmit={save} className="mt-3 flex flex-wrap gap-2">
        <input
          type="text"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          placeholder="Article link (optional)"
          aria-label="Article link (optional)"
          className="field min-w-0 flex-1 basis-56"
        />
        <button type="submit" disabled={busy} className="btn btn-primary btn-sm">
          Save link
        </button>
        {url && (
          <button type="button" onClick={() => { setDraft(url); setEditing(false); }} className="btn btn-ghost btn-sm">
            Cancel
          </button>
        )}
      </form>
    );
  }

  if (!url) return null;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <Link href={url} className="btn btn-primary btn-sm">
        Read the article
      </Link>
      {canEdit && (
        <button type="button" onClick={() => setEditing(true)} className="btn btn-ghost btn-sm">
          Edit link
        </button>
      )}
    </div>
  );
}
