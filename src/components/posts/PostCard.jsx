import Link from 'next/link';
import Tilt from '@/components/3d/Tilt';
import { cdnImage, cdnSrcSet } from '@/lib/images';
import { formatDate, readingLabel, firstLetter } from '@/lib/format';
import { IconSeal } from '@/components/shared/icons';

export default function PostCard({
  post,
  featured = false,
  priority = false,
  index = 0,
  hideAuthor = false,
}) {
  const lang = post.language || 'bn';
  const sizes = featured
    ? '(min-width: 1024px) 66vw, 100vw'
    : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw';
  const meta = [formatDate(post.publishedAt, lang, 'short'), readingLabel(post.readingMinutes, lang)]
    .filter(Boolean)
    .join(' · ');

  return (
    <Tilt
      index={index}
      className={featured ? 'lg:col-span-2 lg:row-span-2' : ''}
    >
      <Link
        href={`/posts/${post.slug}`}
        lang={lang}
        className="depth-1 flex h-full flex-col gap-4 rounded-2xl border border-border bg-surface p-3 sm:p-4"
      >
        <div
          className={`relative overflow-hidden rounded-xl bg-surface-2 ${
            featured ? 'aspect-[16/10] lg:aspect-auto lg:min-h-64 lg:flex-1' : 'aspect-[16/10]'
          }`}
        >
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
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-accent/90 to-[#082e22]">
              <span className="font-display text-7xl text-[#e2b35c]">
                {firstLetter(post.title)}
              </span>
            </div>
          )}
        </div>

        <div className="tilt-pop flex flex-col gap-2 px-1 pb-1">
          {post.kind === 'research' && (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-gold-soft px-2.5 py-1 text-[0.7rem] font-medium text-gold">
              <IconSeal size={14} />
              Reader research
            </span>
          )}
          {meta && <span className="text-xs text-text-muted">{meta}</span>}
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
          {post.kind === 'research' && post.authorName && !hideAuthor && (
            <p lang="bn" className="text-xs text-text-muted">
              by <span className="text-text">{post.authorName}</span>
            </p>
          )}
          {post.tags?.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1.5">
              {post.tags.slice(0, 2).map(tag => (
                <span
                  key={tag}
                  className="rounded-full bg-gold-soft px-2.5 py-0.5 text-xs text-gold"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>
    </Tilt>
  );
}
