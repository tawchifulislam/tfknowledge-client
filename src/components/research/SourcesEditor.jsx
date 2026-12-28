'use client';

import { useState } from 'react';
import { IconTrash } from '@/components/shared/icons';

const MAX = 40;

// Type or paste one source and press Enter. A link is recognised by itself.
// "Primary" means the original record; everything else is a later study.
export default function SourcesEditor({ sources, onChange }) {
  const [draft, setDraft] = useState('');
  const update = (index, patch) => onChange(sources.map((s, i) => (i === index ? { ...s, ...patch } : s)));

  const addDraft = () => {
    const text = draft.trim();
    if (!text || sources.length >= MAX) return;
    const url = text.match(/https?:\/\/\S+/)?.[0] ?? '';
    onChange([...sources, { title: text.slice(0, 200), url, kind: 'secondary' }]);
    setDraft('');
  };

  return (
    <div className="space-y-3">
      {sources.length > 0 && (
        <ol className="divide-y divide-border">
          {sources.map((source, index) => (
            <li key={index} className="py-2">
              <div className="flex items-center gap-2">
                <span className="w-5 shrink-0 text-sm text-text-muted">{index + 1}.</span>
                <input
                  type="text"
                  value={source.title}
                  maxLength={200}
                  onChange={e => update(index, { title: e.target.value })}
                  aria-label={`Source ${index + 1} title`}
                  className="min-w-0 flex-1 bg-transparent py-2 text-text outline-none focus:underline"
                />
                <button type="button" onClick={() => onChange(sources.filter((_, i) => i !== index))} aria-label={`Remove source ${index + 1}`} className="icon-btn shrink-0 hover:text-destructive">
                  <IconTrash size={18} />
                </button>
              </div>
              <label className="ml-7 flex w-fit cursor-pointer items-center gap-2 text-sm text-text-muted">
                <input type="checkbox" checked={source.kind === 'primary'} onChange={e => update(index, { kind: e.target.checked ? 'primary' : 'secondary' })} className="accent-accent" />
                Original record (primary)
              </label>
            </li>
          ))}
        </ol>
      )}

      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addDraft();
            }
          }}
          onBlur={addDraft}
          placeholder="Book, document or link"
          aria-label="New source"
          className="field min-w-0 flex-1"
        />
        <button type="button" onClick={addDraft} className="btn btn-ghost btn-sm shrink-0">
          Add
        </button>
      </div>
    </div>
  );
}
