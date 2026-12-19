import { notFound } from 'next/navigation';
import Link from 'next/link';
import { IconIdea } from '@/components/shared/icons';
import Container from '@/components/layout/Container';
import { getPostBySlug } from '@/lib/api';
import { cdnImage, cdnSrcSet, optimizeContentImages } from '@/lib/images';
import {
  formatDate,
  readingLabel,
  estimateReadingMinutes,
} from '@/lib/format';
import { SITE_URL, SITE_NAME } from '@/lib/site';
import PostEngagement from '@/components/posts/PostEngagement';
import ReadingProgress from '@/components/posts/ReadingProgress';
import ReaderControls from '@/components/posts/ReaderControls';
import AuthorByline from '@/components/posts/AuthorByline';
import ResearchInfo from '@/components/posts/ResearchInfo';
import ReadTracker from '@/components/posts/ReadTracker';
import BackToTop from '@/components/posts/BackToTop';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  let post = null;
  try {
    post = await getPostBySlug(slug);
  } catch {
    return { title: 'Post' };
  }

  if (!post) {
    return { title: 'Post not found' };
  }

  const image = post.coverImage ? cdnImage(post.coverImage, { w: 1200 }) : null;

  return {
    title: post.title,
    description: post.excerpt || '',
    alternates: { canonical: `${SITE_URL}/posts/${slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt || '',
      ...(image && { images: [image] }),
      type: 'article',
      publishedTime: post.publishedAt,
      locale: post.language === 'en' ? 'en_US' : 'bn_BD',
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt || '',
      ...(image && { images: [image] }),
    },
  };
}

export default async function SinglePostPage({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const tags = post.tags || [];
  const content = post.content || '';
  const language = post.language || 'bn';
  const minutes = post.readingMinutes || estimateReadingMinutes(content);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt || '',
    image: post.coverImage || undefined,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    inLanguage: language,
    author:
      post.kind === 'research' && post.author?.fullName
        ? { '@type': 'Person', name: post.author.fullName }
        : { '@type': 'Organization', name: SITE_NAME },
  };

  return (
    <>
      <ReadingProgress targetId="article-body" />
      <ReadTracker postId={post._id} targetId="article-body" />
      <BackToTop />

      <Container className="max-w-3xl py-8 sm:py-12">
        <article lang={language}>
          <script
            type="application/ld+json"
            // "<" is escaped so post text can never close the script tag
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
            }}
          />

          {post.coverImage && (
            <div className="depth-2 relative mb-8 aspect-[16/9] overflow-hidden rounded-3xl bg-surface-2">
              <img
                src={cdnImage(post.coverImage, { w: 1100 })}
                srcSet={cdnSrcSet(post.coverImage, [480, 800, 1100, 1600])}
                sizes="(min-width: 768px) 768px, 100vw"
                alt=""
                fetchPriority="high"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
          )}

          <h1 className="font-display text-[2.1rem] leading-[1.25] text-text sm:text-5xl">
            {post.title}
          </h1>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-text-muted">
              {[formatDate(post.publishedAt, language), readingLabel(minutes, language)]
                .filter(Boolean)
                .join(' · ')}
            </p>
            <ReaderControls />
          </div>

          {post.kind === 'research' && <AuthorByline author={post.author} />}

          {tags.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {tags.slice(0, 5).map(tag => (
                <Link
                  key={tag}
                  href={`/posts?tag=${encodeURIComponent(tag)}`}
                  className="chip-tag"
                >
                  {tag}
                </Link>
              ))}
              {tags.length > 5 && (
                <span className="chip-tag">+{tags.length - 5} more</span>
              )}
            </div>
          )}

          <div
            id="article-body"
            className="article-body mt-10"
            dangerouslySetInnerHTML={{ __html: optimizeContentImages(content) }}
          />
        </article>

        {post.kind === 'research' && (
          <ResearchInfo research={post.research} language={language} />
        )}

        <aside className="depth-1 mt-14 flex flex-col gap-4 rounded-3xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-soft text-gold">
              <IconIdea size={22} />
            </span>
            <div>
              <p className="font-display text-xl text-text">
                Want a deeper look at something?
              </p>
              <p className="mt-1 text-sm text-text-muted">
                Tell us a topic and readers can vote it up.
              </p>
            </div>
          </div>
          <Link href="/requests" className="btn btn-primary shrink-0">
            Request a topic
          </Link>
        </aside>

        <PostEngagement postId={post._id} />
      </Container>
    </>
  );
}
