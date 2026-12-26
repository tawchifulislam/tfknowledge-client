import Link from 'next/link';
import Tilt from '@/components/3d/Tilt';
import Avatar from '@/components/shared/Avatar';
import EditorMark from '@/components/shared/EditorMark';
import { cdnImage, cdnSrcSet } from '@/lib/images';
import { formatDate, readingLabel, firstLetter } from '@/lib/format';
import { EDITOR_LABEL } from '@/lib/site';

// One quiet line under the title: who wrote it, when, and how long it takes.
// Articles by the owner show the site mark and the word "Editor".
export default function PostCard({
  post,
  featured = false,
  priority = false,
  index = 0,
  hideAuthor = false,
}) {
  const lang = post.language || 'bn';
  const isReader = post.kind === 'research';
  const sizes = featured
    ? '(min-width: 1024px) 66vw, 100vw'
    : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw';
  const when = [formatDate(post.publishedAt, lang, 'short'), readingLabel(post.readingMinutes, lang)]
    .filter(Boolean)
    .join(' · ');

  return (
    <Tilt
      index={index}
      className={featured ? 'lg:col-span-2 lg:row-span-2' : ''}
    >
      <Link
        href={`/articles/${post.slug}`}
        lang={lang}
        className="depth-1 flex h-full flex-col gap-4 rounded-2xl border border-border bg-surface p-3 sm:p-4"
      >
        <div
          className={`relative overflow-hidden rounded-xl bg-surface-2 ${
            featured ? 'aspect-[16/10] lg:aspect-auto lg:min-h-64 lg:flex-1' : 'aspect-[16/10]'
          }`}
        >
          {isReader && (
            <span className="absolute bottom-2 right-2 z-10 inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-accent shadow">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#f42a41]" />
              {lang === 'bn' ? 'যাচাইকৃত' : 'Verified'}
            </span>
          )}
          {post.coverImage ? (
            <img
              src={cdnImage(post.coverImage, { w: 640 })}
              srcSet={cdnSrcSet(post.coverImage)}
              sizes={sizes}
              alt=""
              loading={priority ? 'eager' : 'lazy'}
              fetchPriority={priority ? 'high' : 'auto'}
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#14604a] to-[#082e22]">
              <span className="font-display text-7xl text-[#bfeadb]">
                {firstLetter(post.title)}
              </span>
            </div>
          )}
        </div>

        <div className="tilt-pop flex flex-col gap-2 px-1 pb-1">
          <h3
            className={`font-display text-text ${
              featured ? 'text-2xl sm:text-3xl' : 'text-xl'
            }`}
          >
            {post.title}
          </h3>
          <p
            className={`text-sm text-text-muted ${
              featured ? 'line-clamp-3' : 'line-clamp-2'
            }`}
          >
            {post.excerpt}
          </p>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-muted">
            {!hideAuthor && (
              <span className="inline-flex items-center gap-1.5 text-text">
                {isReader ? (
                  <Avatar name={post.authorName} size={20} />
                ) : (
                  <EditorMark size={20} />
                )}
                <span lang="bn" className="font-medium">
                  {isReader ? post.authorName || 'Reader' : EDITOR_LABEL}
                </span>
              </span>
            )}
            {!hideAuthor && when && <span aria-hidden="true">&middot;</span>}
            {when && <span>{when}</span>}
          </div>
        </div>
      </Link>
    </Tilt>
  );
}
