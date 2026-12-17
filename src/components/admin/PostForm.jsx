'use client';

import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ImagePlus, X, Loader2 } from 'lucide-react';
import { uploadImage } from '@/lib/uploadImage';
import { cdnImage } from '@/lib/images';
import Editor from '@/components/admin/Editor';

const DRAFT_KEY = 'tfk-draft-new';

const emptyValues = {
  title: '',
  excerpt: '',
  tags: '',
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
    if (!values.title.trim() || !values.excerpt.trim() || !values.content.trim()) {
      toast.error('Title, excerpt and content are required.');
      return;
    }

    const ok = await onSubmit({
      title: values.title,
      excerpt: values.excerpt,
      content: values.content,
      coverImage: values.coverImage,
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
      <div className="flex gap-2" role="group" aria-label="Post language">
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
        placeholder="Post title"
        aria-label="Post title"
        value={values.title}
        maxLength={200}
        onChange={e => set('title', e.target.value)}
        className="w-full border-b border-border bg-transparent pb-3 font-display text-3xl text-text placeholder:text-text-muted/50 focus:border-accent focus:outline-none sm:text-4xl"
      />

      <div>
        <textarea
          lang={values.language}
          placeholder="Short excerpt, shown in previews"
          aria-label="Excerpt"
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
        placeholder="Tags, separated by commas"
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
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border text-text-muted hover:bg-surface-2">
            {uploading ? <Loader2 size={20} className="animate-spin" /> : <ImagePlus size={20} />}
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
          {submitting && <Loader2 size={14} className="animate-spin" />}
          {publishLabel}
        </button>
      </div>
    </div>
  );
}
