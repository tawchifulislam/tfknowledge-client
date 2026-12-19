'use client';

import { IconPlus, IconTrash } from '@/components/shared/icons';

const MAX = 40;

// A list of sources. Each one is marked primary (the original record or text)
// or secondary (someone else's study of it), because that difference is what
// lets a reader judge the work.
export default function SourcesEditor({ sources, onChange, minSources }) {
  const update = (index, patch) =>
    onChange(sources.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  const remove = index => onChange(sources.filter((_, i) => i !== index));
  const add = () =>
    onChange([...sources, { title: '', url: '', kind: 'secondary' }]);

  return (
    <div>
      <ul className="space-y-3">
        {sources.map((source, index) => (
          <li
            key={index}
            className="rounded-2xl border border-border bg-surface-2/50 p-3"
          >
            <div className="flex items-start gap-2">
              <input
                type="text"
                lang="bn"
                value={source.title}
                maxLength={200}
                onChange={e => update(index, { title: e.target.value })}
                placeholder="Title, author, year"
                aria-label={`Source ${index + 1} title`}
                className="field"
              />
              <button
                type="button"
                onClick={() => remove(index)}
                aria-label={`Remove source ${index + 1}`}
                className="icon-btn shrink-0 hover:text-destructive"
              >
                <IconTrash size={20} />
              </button>
            </div>

            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <div
                role="group"
                aria-label="Source type"
                className="flex shrink-0 rounded-full border border-border bg-surface p-0.5"
              >
                {[
                  ['primary', 'Primary'],
                  ['secondary', 'Secondary'],
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={source.kind === value}
                    onClick={() => update(index, { kind: value })}
                    className={`min-h-10 flex-1 rounded-full px-4 text-sm transition-colors ${
                      source.kind === value
                        ? 'bg-accent text-accent-ink'
                        : 'text-text-muted hover:text-text'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <input
                type="url"
                value={source.url || ''}
                onChange={e => update(index, { url: e.target.value })}
                placeholder="Link (optional, https://...)"
                aria-label={`Source ${index + 1} link`}
                className="field py-2"
              />
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={add}
          disabled={sources.length >= MAX}
          className="btn btn-ghost btn-sm"
        >
          <IconPlus size={14} />
          Add a source
        </button>
        <span className="text-xs text-text-muted">
          {sources.filter(s => s.title.trim()).length} of {minSources} needed
        </span>
      </div>
    </div>
  );
}
