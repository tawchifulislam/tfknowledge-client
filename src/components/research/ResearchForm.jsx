'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Readiness, { firstLines } from '@/components/shared/Readiness';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { createResearch, updateResearch, submitResearch } from '@/lib/api';
import { uploadImage } from '@/lib/uploadImage';
import { cdnImage } from '@/lib/images';
import { countWords } from '@/lib/format';
import Editor from '@/components/admin/Editor';
import SourcesEditor from './SourcesEditor';
import WritingTips from './WritingTips';
import Req from '@/components/shared/Req';
import {
  IconImage,
  IconClose,
  IconSpinner,
  IconSend,
  IconWarning,
  IconDone,
  IconIdea,
  IconDown,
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
};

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
});

export default function ResearchForm({ post, criteria, profileReady }) {
  const router = useRouter();
  const minWords = criteria.rules.minWords;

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
  const tooManyTags = tagList.length > 3;
  const namedSources = values.sources.filter(s => s.title.trim());
  const words = useMemo(() => countWords(values.content), [values.content]);

  // What blocks sending. Only three things can, and the message says which.
  const blocker = !profileReady
    ? 'profile'
    : values.title.trim().length < 5
      ? 'Add a title to send it.'
      : tooManyTags
        ? 'Please keep to 3 tags.'
      : words < minWords
        ? `${minWords - words} more ${minWords - words === 1 ? 'word' : 'words'} to go before you can send it.`
        : null;

  // Gentle ideas. None of them stops anyone from sending.
  const suggestions = [];
  if (words > 0) {
    if (namedSources.length === 0) {
      suggestions.push('Add a source or two. Even one helps readers see where your ideas come from.');
    } else if (namedSources.length < 3) {
      suggestions.push('A few more sources would make the article stronger.');
    }
    if (namedSources.length > 0 && !namedSources.some(s => s.kind === 'primary')) {
      suggestions.push('If you used an original record, letter or text, mark it as a primary source.');
    }
    if (words >= minWords && words < 300) {
      suggestions.push('Most strong articles run 300 words or more, which leaves room to show the evidence.');
    }
    if (!values.timeframe.trim() && !values.methodology.trim()) {
      suggestions.push('Under "More details", say which period this covers and how you researched it.');
    }
    if (tagList.length === 0) {
      suggestions.push('Add a tag or two so readers can find your article.');
    }
  }
  const shownIdeas = suggestions.slice(0, 3);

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
  });

  // returns the id of the saved article, or null if saving failed
  const persist = async () => {
    if (!values.title.trim()) {
      toast.error('Add a title before saving.');
      return null;
    }
    if (tooManyTags) {
      toast.error('Please keep to 3 tags.');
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
    if (blocker) return;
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
      toast.error(err.message || 'Could not send it.');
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
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_17.5rem] lg:items-start lg:gap-10">
      <div className="space-y-6">
        <div className="lg:hidden">
          <WritingTips collapsible />
        </div>

        {post?.status === 'changes_requested' && post.reviewNote && (
          <div className="flex gap-3 rounded-2xl border border-destructive/30 bg-destructive/8 p-4">
            <IconWarning size={24} className="mt-0.5 shrink-0 text-destructive" />
            <div>
              <p className="text-sm font-medium text-text">The editor asked for a few changes</p>
              <p lang="bn" className="mt-1 whitespace-pre-wrap text-sm text-text-muted">
                {post.reviewNote}
              </p>
            </div>
          </div>
        )}

        {!profileReady && (
          <p className="rounded-2xl bg-surface-2 p-4 text-sm text-text-muted">
            Save your profile with your full name so readers know who wrote this. You can
            keep writing meanwhile.{' '}
            <Link href="/profile/edit" className="font-medium text-accent underline underline-offset-4">
              Edit profile
            </Link>
          </p>
        )}

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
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
          <span className="text-xs text-text-muted">
            <Req /> required
          </span>
          </div>

          <input
            type="text"
            lang={values.language}
            placeholder="Title *"
            aria-label="Title (required)"
            value={values.title}
            maxLength={200}
            onChange={e => set('title', e.target.value)}
            className="w-full border-b border-border bg-transparent pb-3 font-display text-3xl text-text placeholder:text-text-muted/50 focus:border-accent focus:outline-none sm:text-4xl"
          />

          <p className="text-sm font-medium text-text">
            Your article
            <Req />
            <span className="ml-2 text-xs font-normal text-text-muted">at least {minWords} words</span>
          </p>
          <Editor
            key={editorKey}
            content={values.content}
            language={values.language}
            onChange={html => set('content', html)}
          />
        </div>

        <Readiness
          title="Strengthen your research"
          items={[
            ['Sources', namedSources.length > 0, '#sources'],
            ['Summary', values.excerpt.trim(), '[aria-label="Summary"]'],
            ['Cover image', values.coverImage, '#extras input[type=file]'],
            ['Tags', tagList.length > 0, '[aria-label="Tags"]'],
            ['Time period', values.timeframe.trim(), '[aria-label="Time period"]'],
            ['Method', values.methodology.trim(), '[aria-label="How you researched this"]'],
          ]}
        />

        <section id="sources" className="space-y-3">
          <div>
            <h2 className="font-display text-2xl text-text">Sources</h2>
            <p className="text-sm text-text-muted">
              Optional, but they help readers trust your work. Mark each as primary
              (an original record or text) or secondary (a later study of it).
            </p>
          </div>
          <SourcesEditor
            sources={values.sources}
            onChange={list => set('sources', list)}
          />
        </section>

        <div id="extras" className="rounded-3xl border border-border bg-surface">
          <div className="px-5 pt-5">
            <h2 className="font-display text-2xl text-text">Help readers find and trust it</h2>
            <p className="text-sm text-text-muted">Optional. Each takes less than a minute.</p>
          </div>
          <div className="space-y-4 px-5 pb-5">
            <div>
              <textarea
                lang={values.language}
                placeholder="Short summary shown in previews (we use the first lines if you skip this)"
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

            {!values.excerpt.trim() && values.content && (
              <button type="button" onClick={() => set('excerpt', firstLines(values.content))} className="cursor-pointer text-sm text-accent hover:underline">
                Use my first lines as the summary
              </button>
            )}
            <div className="flex flex-wrap gap-2">
              {['ইতিহাস', 'মুক্তিযুদ্ধ', 'সাহিত্য', 'ব্যক্তিত্ব', 'ঐতিহ্য']
                .filter(tag => !tagList.includes(tag))
                .map(tag => (
                  <button key={tag} type="button" lang="bn" disabled={tagList.length >= 3} onClick={() => set('tags', [...tagList, tag].join(', '))} className="cursor-pointer rounded-full border border-border px-3 py-1 text-sm text-text-muted hover:text-accent disabled:opacity-40">
                    + {tag}
                  </button>
                ))}
            </div>
            <input
              type="text"
              placeholder="Up to 3 tags, separated by commas"
              aria-label="Tags"
              value={values.tags}
              onChange={e => set('tags', e.target.value)}
              className="field"
            />
            {tooManyTags && (
              <p className="-mt-2 text-xs text-destructive">Please keep to 3 tags ({tagList.length} now).</p>
            )}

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

            <textarea
              lang="bn"
              placeholder="How did you research this? Which records, books or people?"
              aria-label="How you researched this"
              value={values.methodology}
              maxLength={1500}
              onChange={e => set('methodology', e.target.value)}
              rows={3}
              className="field resize-none"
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
              <label className="flex h-28 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-border text-text-muted transition-colors hover:border-accent hover:bg-surface-2 hover:text-text">
                {uploading ? <IconSpinner size={24} className="animate-spin" /> : <IconImage size={28} />}
                <span className="text-sm">{uploading ? 'Uploading...' : 'Add a cover image'}</span>
                <input type="file" accept="image/*" onChange={handleCover} disabled={uploading} className="hidden" />
              </label>
            )}
          </div>
        </div>

        <div className="rounded-3xl bg-surface-2/70 p-4">
          {shownIdeas.length > 0 ? (
            <>
              <p className="flex items-center gap-2 text-sm font-medium text-text">
                <IconIdea size={20} className="text-accent" />
                Ideas to make it stronger
              </p>
              <ul className="mt-2 space-y-1.5 pl-7 text-sm text-text-muted">
                {shownIdeas.map(idea => (
                  <li key={idea} className="list-disc marker:text-accent">
                    {idea}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="flex items-center gap-2 text-sm text-text-muted">
              <IconDone size={20} className="text-accent" />
              {words === 0
                ? 'Start writing whenever you are ready. Your work is kept on this device as you type.'
                : 'Looking good. Send it whenever you are ready.'}
            </p>
          )}
        </div>

        <div className="depth-2 sticky bottom-3 z-20 rounded-3xl border border-border bg-surface/95 p-3 backdrop-blur sm:p-4">
          <div className="mb-2 flex items-center justify-between gap-3 px-1 text-xs text-text-muted">
            <span className="tabular-nums">
              {words} {words === 1 ? 'word' : 'words'}
            </span>
            <span className="text-right">
              {blocker === 'profile' ? (
                <Link href="/profile/edit" className="text-accent underline underline-offset-4">
                  Add your name to send
                </Link>
              ) : (
                blocker || 'Ready to send'
              )}
            </span>
          </div>
          <div className="flex gap-2 sm:justify-end">
            <button
              type="button"
              onClick={handleSave}
              disabled={busy !== null}
              className="btn btn-ghost btn-sm flex-1 sm:flex-none"
            >
              {busy === 'save' && <IconSpinner size={16} className="animate-spin" />}
              Save draft
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={busy !== null || Boolean(blocker)}
              className="btn btn-primary btn-sm flex-1 sm:flex-none"
            >
              {busy === 'submit' ? (
                <IconSpinner size={16} className="animate-spin" />
              ) : (
                <IconSend size={18} />
              )}
              Send for review
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-text-muted">
          By sending, you confirm this is your own work. The editor reads every
          article before it goes live.
        </p>
      </div>

      <aside className="hidden lg:sticky lg:top-24 lg:block">
        <WritingTips />
      </aside>
    </div>
  );
}
