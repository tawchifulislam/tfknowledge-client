'use client';

import { useEffect, useRef, useState } from 'react';
import Readiness, { firstLines } from '@/components/shared/Readiness';
import SourcesEditor from '@/components/research/SourcesEditor';
import { toast } from 'sonner';
import { IconImage, IconClose, IconSpinner } from '@/components/shared/icons';
import { uploadImage } from '@/lib/uploadImage';
import { cdnImage } from '@/lib/images';
import Editor from '@/components/admin/Editor';

const DRAFT_KEY = 'tfk-draft-new';

const emptyValues = {
  title: '',
  excerpt: '',
  tags: '',
  sources: [],
  content: '',
  coverImage: null,
  language: 'bn',
};

// One form for writing and for editing. When "autosaveDraft" is on, what you
// type is kept on this device, so a dropped connection or a closed tab does
// not lose a long article.
export default function PostForm({
  initial,
  onSubmit,
  submitting,
  publishLabel = 'Publish',
  autosaveDraft = false,
}) {
  const [values, setValues] = useState(() => ({ ...emptyValues, ...initial }));
  const [uploading, setUploading] = useState(false);
  const [editorKey, setEditorKey] = useState(0);
  const restored = useRef(false);

  const set = (field, value) => setValues(prev => ({ ...prev, [field]: value }));

  // restore an unsaved draft once
  useEffect(() => {
    if (!autosaveDraft || restored.current) return;
    restored.current = true;
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (saved && (saved.title || saved.content)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setValues({ ...emptyValues, ...saved });
        setEditorKey(k => k + 1);
        toast('Restored your unsaved draft.', {
          action: {
            label: 'Discard',
            onClick: () => {
              localStorage.removeItem(DRAFT_KEY);
              setValues(emptyValues);
              setEditorKey(k => k + 1);
            },
          },
        });
      }
    } catch {
      // ignore a damaged draft
    }
  }, [autosaveDraft]);

  // save while typing
  useEffect(() => {
    if (!autosaveDraft || !restored.current) return;
    const timer = setTimeout(() => {
      try {
        if (values.title || values.content) {
          localStorage.setItem(DRAFT_KEY, JSON.stringify(values));
        }
      } catch {
        // storage full or unavailable
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [values, autosaveDraft]);

  const handleCover = async event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      set('coverImage', await uploadImage(file));
    } catch (err) {
      toast.error(err.message || 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const submit = async status => {
    if (!values.title.trim() || !values.content.trim()) {
      toast.error('A title and some text are required.');
      return;
    }
    const tagCount = new Set(
      values.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean),
    ).size;
    if (tagCount > 3) {
      toast.error('Please keep to 3 tags.');
      return;
    }

    const ok = await onSubmit({
      title: values.title,
      excerpt: values.excerpt.trim() || firstLines(values.content),
      content: values.content,
      coverImage: values.coverImage,
      sources: (values.sources || [])
        .filter(s => s.title.trim())
        .map(s => ({ title: s.title.trim(), url: s.url || '', kind: s.kind })),
      language: values.language,
      tags: values.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean),
      status,
    });

    if (ok && autosaveDraft) {
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        // nothing to clean
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-2" role="group" aria-label="Article language">
        {[
          ['bn', 'বাংলা'],
          ['en', 'English'],
        ].map(([code, label]) => (
          <button
            key={code}
            type="button"
            onClick={() => set('language', code)}
            aria-pressed={values.language === code}
            className="chip-tag"
            data-active={values.language === code}
          >
            {label}
          </button>
        ))}
      </div>

      <input
        type="text"
        lang={values.language}
        placeholder="Title *"
        aria-label="Title (required)"
        value={values.title}
        maxLength={200}
        onChange={e => set('title', e.target.value)}
        className="w-full rounded-xl border border-border bg-transparent px-4 py-3 leading-normal font-display text-2xl text-text placeholder:text-text-muted/50 focus:border-accent focus:outline-none sm:text-3xl"
      />

      <div>
        <textarea
          lang={values.language}
          placeholder="Summary (left empty, the first lines are used)"
          aria-label="Summary (optional)"
          value={values.excerpt}
          maxLength={200}
          onChange={e => set('excerpt', e.target.value)}
          rows={2}
          className="field resize-none"
        />
        <p className="mt-1 text-right text-xs text-text-muted">{values.excerpt.length}/200</p>
      </div>

      <input
        type="text"
        placeholder="Up to 3 tags, separated by commas"
        aria-label="Tags"
        value={values.tags}
        onChange={e => set('tags', e.target.value)}
        className="field"
      />

      <div>
        {values.coverImage ? (
          <div className="relative overflow-hidden rounded-2xl">
            <img
              src={cdnImage(values.coverImage, { w: 900 })}
              alt="Cover preview"
              className="aspect-[16/9] w-full object-cover"
            />
            <button
              type="button"
              onClick={() => set('coverImage', null)}
              aria-label="Remove cover image"
              className="icon-btn absolute right-3 top-3 bg-black/55 text-white hover:bg-black/75 hover:text-white"
            >
              <IconClose size={18} />
            </button>
          </div>
        ) : (
          <label className="flex h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border text-text-muted transition-colors hover:border-accent hover:bg-surface-2 hover:text-text">
            {uploading ? <IconSpinner size={26} className="animate-spin" /> : <IconImage size={30} />}
            <span className="text-sm">{uploading ? 'Uploading...' : 'Add a cover image'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleCover}
              className="hidden"
              disabled={uploading}
            />
          </label>
        )}
      </div>

      <section className="space-y-3 rounded-2xl border border-border bg-surface p-4">
        <div>
          <h2 className="font-display text-xl text-text">Sources</h2>
          <p className="text-sm text-text-muted">Where did your information come from?</p>
        </div>
        <SourcesEditor sources={values.sources || []} onChange={sources => setValues(old => ({ ...old, sources }))} />
      </section>

      <Readiness
        title="Before you publish"
        items={[
          ['Title', values.title.trim()],
          ['Text', values.content.trim()],
          ['Cover image', values.coverImage],
          ['Tags', values.tags.trim()],
        ]}
      />
      <Editor
        key={editorKey}
        content={values.content}
        language={values.language}
        onChange={html => set('content', html)}
      />

      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => submit('draft')}
          disabled={submitting}
          className="btn btn-ghost"
        >
          Save as draft
        </button>
        <button
          type="button"
          onClick={() => submit('published')}
          disabled={submitting}
          className="btn btn-primary"
        >
          {submitting && <IconSpinner size={16} className="animate-spin" />}
          {publishLabel}
        </button>
      </div>
    </div>
  );
}
