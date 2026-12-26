import Link from 'next/link';
import Container from '@/components/layout/Container';
import { IconPosts, IconClose } from '@/components/shared/icons';
import PostCard from '@/components/posts/PostCard';
import PostsExplorer from '@/components/posts/PostsExplorer';
import Pagination from '@/components/posts/Pagination';
import { getAllPosts, getTags } from '@/lib/api';

export const metadata = {
  title: 'Articles',
  description: 'Sourced articles on history and literature from a Bangladeshi platform.',
};

export default async function PostsPage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params?.page, 10) || 1);
  const q = typeof params?.q === 'string' ? params.q.slice(0, 80) : '';
  const tag = typeof params?.tag === 'string' ? params.tag.slice(0, 30) : '';

  const [postsResult, tagsResult] = await Promise.allSettled([
    getAllPosts({ page, limit: 9, q, tag }),
    getTags(),
  ]);

  const failed = postsResult.status === 'rejected';
  const { posts = [], total = 0, totalPages = 1, currentPage = 1 } = failed ? {} : postsResult.value;
  const tags = tagsResult.status === 'fulfilled' ? tagsResult.value : [];

  return (
    <Container className="py-8 sm:py-12">
      <h1 className="font-display text-4xl text-text sm:text-5xl">Articles</h1>

      <PostsExplorer initialQuery={q} activeTag={tag || null} tags={tags} />

      {!failed && (q || tag) && (
        <p className="mt-6 flex flex-wrap items-center gap-2 text-sm text-text-muted">
          <span>
            {total} {total === 1 ? 'result' : 'results'}
            {q && <> for &ldquo;{q}&rdquo;</>}
            {tag && <> in {tag}</>}
          </span>
          <Link href="/articles" className="inline-flex min-h-9 items-center gap-1 rounded-full border border-border bg-surface px-3 text-text hover:bg-surface-2">
            <IconClose size={12} />
            Clear
          </Link>
        </p>
      )}

      {failed ? (
        <p className="mt-10 rounded-2xl border border-dashed border-border p-8 text-center text-sm text-text-muted">
          Articles could not be loaded right now. The server may be waking up, so
          try again in a few seconds.
        </p>
      ) : posts.length === 0 ? (
        <div className="mt-12 flex flex-col items-center gap-3 py-12 text-center">
          <IconPosts size={44} className="text-text-muted/60" />
          <p className="text-text-muted">
            {q || tag ? 'No articles match your search.' : 'No articles yet.'}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <PostCard key={post.slug} post={post} priority={index < 3} index={index} />
          ))}
        </div>
      )}

      <Pagination currentPage={currentPage} totalPages={totalPages} params={{ q, tag }} />
    </Container>
  );
}
