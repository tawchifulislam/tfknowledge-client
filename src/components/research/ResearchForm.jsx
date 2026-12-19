'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  createResearch,
  updateResearch,
  submitResearch,
} from '@/lib/api';
import { uploadImage } from '@/lib/uploadImage';
import { cdnImage } from '@/lib/images';
import { countWords } from '@/lib/format';
import Editor from '@/components/admin/Editor';
import SourcesEditor from './SourcesEditor';
import {
  IconImage,
  IconClose,
  IconSpinner,
  IconSend,
  IconDone,
  IconTodo,
  IconWarning,
} from '@/components/shared/icons';

const NEW_KEY = 'tfk-research-new';

const emptyValues = {
  title: '',
  excerpt: '',
  tags: '',
  content: '',
  coverImage: null,
  language: 'bn',
  timeframe: '',
  methodology: '',
  sources: [],
  checklist: { original: false, sourced: false, respectful: false },
};

const CONFIRMATIONS = [
  ['original', 'This is my own work. Nothing is copied without permission.'],
  ['sourced', 'Claims are backed by the sources above, and facts are kept apart from opinion.'],
  ['respectful', 'I wrote respectfully about people and views I disagree with.'],
];

const fromPost = post => ({
  title: post.title || '',
  excerpt: post.excerpt || '',
  tags: (post.tags || []).join(', '),
  content: post.content || '',
  coverImage: post.coverImage || null,
  language: post.language || 'bn',
  timeframe: post.research?.timeframe || '',
  methodology: post.research?.methodology || '',
  sources: (post.research?.sources || []).map(s => ({
    title: s.title,
    url: s.url || '',
    kind: s.kind,
  })),
  checklist: { ...emptyValues.checklist, ...(post.research?.checklist || {}) },
});

export default function ResearchForm({ post, criteria, profileReady }) {
  const router = useRouter();
  const rules = criteria.rules;

  const [values, setValues] = useState(() => (post ? fromPost(post) : emptyValues));
  const [id, setId] = useState(post?._id || null);
  const [busy, setBusy] = useState(null); // 'save' | 'submit'
  const [uploading, setUploading] = useState(false);
  const [editorKey, setEditorKey] = useState(0);
  const restored = useRef(false);

  const set = (field, value) => setValues(prev => ({ ...prev, [field]: value }));

  // A brand-new article is kept on this device while you type
  useEffect(() => {
    if (post || restored.current) return;
    restored.current = true;
    try {
      const saved = JSON.parse(localStorage.getItem(NEW_KEY) || 'null');
      if (saved && (saved.title || saved.content)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setValues({ ...emptyValues, ...saved });
        setEditorKey(k => k + 1);
        toast('Restored your unsaved draft.', {
          action: {
            label: 'Discard',
            onClick: () => {
              localStorage.removeItem(NEW_KEY);
              setValues(emptyValues);
              setEditorKey(k => k + 1);
            },
          },
        });
      }
    } catch {
      // ignore a damaged copy
    }
  }, [post]);

  useEffect(() => {
    if (post || !restored.current) return;
    const timer = setTimeout(() => {
      try {
        if (values.title || values.content) {
          localStorage.setItem(NEW_KEY, JSON.stringify(values));
        }
      } catch {
        // storage full or unavailable
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [values, post]);

  const tagList = values.tags
    .split(',')
    .map(t => t.trim())
    .filter(Boolean);
  const namedSources = values.sources.filter(s => s.title.trim());
  const words = useMemo(() => countWords(values.content), [values.content]);

  const checks = [
    {
      ok: profileReady,
      label: 'Full name and short bio on your profile',
      action: !profileReady && (
        <Link href="/profile/edit" className="text-accent underline underline-offset-4">
          Edit profile
        </Link>
      ),
    },
    { ok: values.title.trim().length >= 5, label: 'A clear title' },
    {
      ok: values.excerpt.trim().length >= rules.minSummaryChars,
      label: `A summary of at least ${rules.minSummaryChars} characters`,
    },
    {
      ok: words >= rules.minWords,
      label: `At least ${rules.minWords} words`,
      detail: `${words} so far`,
    },
    { ok: tagList.length >= rules.minTags, label: 'At least one tag' },
    {
      ok: values.timeframe.trim().length >= rules.minTimeframeChars,
      label: 'The time period or context it covers',
    },
    {
      ok: values.methodology.trim().length >= rules.minMethodologyChars,
      label: 'A short note on how you researched it',
    },
    {
      ok: namedSources.length >= rules.minSources,
      label: `At least ${rules.minSources} sources`,
      detail: `${namedSources.length} listed`,
    },
    {
      ok: CONFIRMATIONS.every(([key]) => values.checklist[key]),
      label: 'The three confirmations',
    },
  ];
  const doneCount = checks.filter(c => c.ok).length;
  const ready = doneCount === checks.length;

  const buildPayload = () => ({
    title: values.title,
    excerpt: values.excerpt,
    content: values.content,
    coverImage: values.coverImage,
    tags: tagList,
    language: values.language,
    timeframe: values.timeframe,
    methodology: values.methodology,
    sources: namedSources.map(s => ({
      title: s.title.trim(),
      url: s.url?.trim() || null,
      kind: s.kind,
    })),
    checklist: values.checklist,
  });

  // returns the id of the saved article, or null if saving failed
  const persist = async () => {
    if (!values.title.trim()) {
      toast.error('Add a title before saving.');
      return null;
    }
    const badLink = namedSources.find(
      s => s.url?.trim() && !/^https:\/\//i.test(s.url.trim()),
    );
    if (badLink) {
      toast.error('Source links must start with https://');
      return null;
    }

    try {
      if (id) {
        await updateResearch(id, buildPayload());
        return id;
      }
      const created = await createResearch(buildPayload());
      setId(created._id);
      try {
        localStorage.removeItem(NEW_KEY);
      } catch {
        // nothing to clean
      }
      return created._id;
    } catch (err) {
      toast.error(err.message || 'Could not save.');
      return null;
    }
  };

  const handleSave = async () => {
    setBusy('save');
    const savedId = await persist();
    setBusy(null);
    if (!savedId) return;
    toast.success('Draft saved.');
    if (!post) router.replace(`/profile/research/${savedId}`);
  };

  const handleSubmit = async () => {
    if (!ready) return;
    setBusy('submit');
    const savedId = await persist();
    if (!savedId) {
      setBusy(null);
      return;
    }
    try {
      await submitResearch(savedId);
      toast.success('Sent for review. You will see the decision here.');
      router.push('/profile/research');
      router.refresh();
    } catch (err) {
      toast.error(err.message || 'Could not submit.');
      setBusy(null);
    }
  };

  const handleCover = async event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      set('coverImage', await uploadImage(file));
    } catch (err) {
      toast.error(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      {post?.status === 'changes_requested' && post.reviewNote && (
        <div className="flex gap-3 rounded-2xl border border-destructive/30 bg-destructive/8 p-4">
          <IconWarning size={24} className="mt-0.5 shrink-0 text-destructive" />
          <div>
            <p className="text-sm font-medium text-text">The reviewer asked for changes</p>
            <p lang="bn" className="mt-1 whitespace-pre-wrap text-sm text-text-muted">
              {post.reviewNote}
            </p>
          </div>
        </div>
      )}

      <p className="rounded-2xl bg-surface-2 p-4 text-sm text-text-muted">
        These checks are about how the work is made, not about what it argues.
        Contested and uncomfortable topics are welcome when the article shows
        its sources and its method.
      </p>

      <Section number="1" title="The article">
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
          placeholder="Title"
          aria-label="Title"
          value={values.title}
          maxLength={200}
          onChange={e => set('title', e.target.value)}
          className="w-full border-b border-border bg-transparent pb-3 font-display text-3xl text-text placeholder:text-text-muted/50 focus:border-accent focus:outline-none sm:text-4xl"
        />

        <div>
          <textarea
            lang={values.language}
            placeholder="Summary shown in previews"
            aria-label="Summary"
            value={values.excerpt}
            maxLength={200}
            onChange={e => set('excerpt', e.target.value)}
            rows={2}
            className="field resize-none"
          />
          <p className="mt-1 text-right text-xs tabular-nums text-text-muted">
            {values.excerpt.length}/200
          </p>
        </div>

        <input
          type="text"
          placeholder="Tags, separated by commas"
          aria-label="Tags"
          value={values.tags}
          onChange={e => set('tags', e.target.value)}
          className="field"
        />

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
          <label className="flex h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border text-text-muted transition-colors hover:border-accent hover:bg-surface-2 hover:text-text">
            {uploading ? <IconSpinner size={26} className="animate-spin" /> : <IconImage size={30} />}
            <span className="text-sm">{uploading ? 'Uploading...' : 'Add a cover image (optional)'}</span>
            <input type="file" accept="image/*" onChange={handleCover} disabled={uploading} className="hidden" />
          </label>
        )}

        <Editor
          key={editorKey}
          content={values.content}
          language={values.language}
          onChange={html => set('content', html)}
        />
      </Section>

      <Section number="2" title="Time and method">
        <input
          type="text"
          lang="bn"
          placeholder="Time period or context, for example 1947 to 1971"
          aria-label="Time period"
          value={values.timeframe}
          maxLength={80}
          onChange={e => set('timeframe', e.target.value)}
          className="field"
        />
        <div>
          <textarea
            lang="bn"
            placeholder="How did you research this? Which records, books or interviews, and how did you read them?"
            aria-label="How you researched this"
            value={values.methodology}
            maxLength={1500}
            onChange={e => set('methodology', e.target.value)}
            rows={4}
            className="field resize-none"
          />
          <p className="mt-1 text-right text-xs tabular-nums text-text-muted">
            {values.methodology.length}/1500
          </p>
        </div>
      </Section>

      <Section number="3" title="Sources">
        <p className="-mt-1 text-sm text-text-muted">
          Mark each source as primary (an original record, text or testimony) or
          secondary (a later study of it).
        </p>
        <SourcesEditor
          sources={values.sources}
          onChange={list => set('sources', list)}
          minSources={rules.minSources}
        />
      </Section>

      <Section number="4" title="Before you send it">
        <ul className="space-y-2">
          {CONFIRMATIONS.map(([key, text]) => (
            <li key={key}>
              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-surface p-3.5 transition-colors hover:bg-surface-2">
                <input
                  type="checkbox"
                  checked={values.checklist[key]}
                  onChange={e =>
                    set('checklist', { ...values.checklist, [key]: e.target.checked })
                  }
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-accent)]"
                />
                <span className="text-sm text-text">{text}</span>
              </label>
            </li>
          ))}
        </ul>
      </Section>

      <div className="depth-2 sticky bottom-3 z-20 rounded-3xl border border-border bg-surface/95 p-4 backdrop-blur">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
            <span className="text-sm text-text">
              <span className="font-medium tabular-nums">{doneCount}</span> of {checks.length} checks ready
            </span>
            <span className="text-xs text-text-muted group-open:hidden">Show checklist</span>
            <span className="hidden text-xs text-text-muted group-open:inline">Hide</span>
          </summary>
          <ul className="mt-3 max-h-56 space-y-1.5 overflow-y-auto">
            {checks.map(check => (
              <li key={check.label} className="flex items-start gap-2 text-sm">
                {check.ok ? (
                  <IconDone size={18} className="mt-0.5 shrink-0 text-accent" />
                ) : (
                  <IconTodo size={18} className="mt-0.5 shrink-0 text-text-muted" />
                )}
                <span className={check.ok ? 'text-text-muted' : 'text-text'}>
                  {check.label}
                  {check.detail && <span className="text-text-muted"> ({check.detail})</span>}
                  {check.action && <> &middot; {check.action}</>}
                </span>
              </li>
            ))}
          </ul>
        </details>

        <div className="mt-3 flex gap-2 sm:justify-end">
          <button type="button" onClick={handleSave} disabled={busy !== null} className="btn btn-ghost btn-sm flex-1 sm:flex-none">
            {busy === 'save' && <IconSpinner size={16} className="animate-spin" />}
            Save draft
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={busy !== null || !ready}
            className="btn btn-primary btn-sm flex-1 sm:flex-none"
          >
            {busy === 'submit' ? (
              <IconSpinner size={16} className="animate-spin" />
            ) : (
              <IconSend size={18} />
            )}
            Submit for review
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ number, title, children }) {
  return (
    <section className="space-y-4">
      <h2 className="flex items-center gap-3 font-display text-2xl text-text">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-soft font-sans text-sm text-gold">
          {number}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}
