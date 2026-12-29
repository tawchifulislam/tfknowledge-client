import { notFound } from 'next/navigation';
import Link from 'next/link';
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
import AuthorCard from '@/components/posts/AuthorCard';
import ResearchInfo from '@/components/posts/ResearchInfo';
import ReadTracker from '@/components/posts/ReadTracker';
import BackToTop from '@/components/posts/BackToTop';
import ArticleOutline from '@/components/posts/ArticleOutline';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  let post = null;
  try {
    post = await getPostBySlug(slug);
  } catch {
    return { title: 'Article' };
  }

  if (!post) {
    return { title: 'Article not found' };
  }

  const image = post.coverImage ? cdnImage(post.coverImage, { w: 1200 }) : null;

  return {
    title: post.title,
    description: post.excerpt || '',
    alternates: { canonical: `${SITE_URL}/articles/${slug}` },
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
      <ArticleOutline />

      <Container className="max-w-3xl py-6 sm:py-10">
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

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <AuthorByline
              author={post.author}
              editor={post.kind !== 'research'}
              subline={[
                post.kind === 'research' ? post.author?.affiliation : '',
                formatDate(post.publishedAt, language),
                readingLabel(minutes, language),
              ]
                .filter(Boolean)
                .join(' · ')}
            />
            <ReaderControls />
          </div>

          <div
            id="article-body"
            className="article-body mt-10"
            dangerouslySetInnerHTML={{ __html: optimizeContentImages(content) }}
          />

          {tags.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-2">
              {tags.slice(0, 5).map(tag => (
                <Link
                  key={tag}
                  href={`/articles?tag=${encodeURIComponent(tag)}`}
                  className="chip-tag"
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}
        </article>

        <ResearchInfo research={post.research} language={language} />
        <a
          href={`mailto:thirstyforknowledge26@gmail.com?subject=${encodeURIComponent(`Correction: ${SITE_URL}/articles/${post.slug}`)}`}
          className="mt-4 inline-block text-sm text-text-muted underline-offset-4 hover:underline"
        >
          Report a mistake
        </a>
        {post.kind === 'research' && <AuthorCard author={post.author} />}

        <PostEngagement postId={post._id} />
      </Container>
    </>
  );
}
