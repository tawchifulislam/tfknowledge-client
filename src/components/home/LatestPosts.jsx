import Link from 'next/link';
import { connection } from 'next/server';
import { getAllPosts } from '@/lib/api';
import PostCard from '@/components/posts/PostCard';

export default async function LatestPosts() {
  // Render per request, not at build time, so a sleeping API cannot break
  // a deploy. getAllPosts is still cached for 60s, so this stays fast.
  await connection();

  let posts = [];
  let failed = false;
  try {
    ({ posts } = await getAllPosts({ page: 1, limit: 3 }));
  } catch {
    failed = true;
  }

  if (failed) {
    return (
      <section className="pb-16 pt-4">
        <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-text-muted">
          The latest articles could not be loaded right now. Refresh in a few
          seconds.
        </p>
      </section>
    );
  }

  if (posts.length === 0) return null;

  return (
    <section className="pb-16 pt-4">
      <div className="mb-6 flex items-end justify-between">
        <h2 className="font-display text-3xl text-text">Latest articles</h2>
        <Link
          href="/articles"
          className="flex min-h-11 items-center text-sm text-accent hover:underline"
        >
          View all
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post, index) => (
          <PostCard
            key={post.slug}
            post={post}
            featured={index === 0 && posts.length === 3}
            priority={index === 0}
            index={index}
          />
        ))}
      </div>
    </section>
  );
}
