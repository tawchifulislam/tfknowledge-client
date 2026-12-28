'use client';

import { useRef } from 'react';

// Shows the article the way a reader will see it, before it is sent.
export default function PreviewButton({ values }) {
  const dialog = useRef(null);

  return (
    <>
      <button type="button" onClick={() => dialog.current.showModal()} className="btn btn-ghost btn-sm flex-1 sm:flex-none">
        Preview
      </button>

      <dialog
        ref={dialog}
        aria-label="Article preview"
        className="m-auto h-[92dvh] max-h-none w-[min(48rem,100%-1rem)] max-w-none overflow-y-auto rounded-2xl border border-border bg-surface p-0 text-left text-text backdrop:bg-black/50"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-5 py-3">
          <span className="text-sm text-text-muted">Preview</span>
          <button type="button" onClick={() => dialog.current.close()} className="cursor-pointer text-sm text-accent">
            Back to writing
          </button>
        </div>
        <article lang={values.language} className="px-5 py-6 sm:px-10">
          {values.coverImage && <img src={values.coverImage} alt="" className="mb-6 aspect-video w-full rounded-xl object-cover" />}
          <h2 className="font-display text-3xl leading-snug text-text sm:text-4xl">{values.title || 'Untitled'}</h2>
          {values.content ? (
            <div className="article-body mt-6" dangerouslySetInnerHTML={{ __html: values.content }} />
          ) : (
            <p className="mt-6 text-text-muted">Nothing written yet.</p>
          )}
        </article>
      </dialog>
    </>
  );
}
