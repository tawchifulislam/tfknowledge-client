import { getAllPosts } from '@/lib/api';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

async function loadAllPosts() {
  const all = [];
  try {
    let page = 1;
    let totalPages = 1;
    do {
      const data = await getAllPosts({ page, limit: 50 });
      all.push(...data.posts);
      totalPages = data.totalPages;
      page += 1;
    } while (page <= totalPages && page <= 20);
  } catch {
    // If the API is asleep the sitemap still lists the main pages.
  }
  return all;
}

export default async function sitemap() {
  const posts = await loadAllPosts();

  const postUrls = posts.map(post => ({
    url: `${SITE_URL}/articles/${post.slug}`,
    lastModified: post.publishedAt,
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  return [
    { url: SITE_URL, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/articles`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/requests`, changeFrequency: 'daily', priority: 0.6 },
    { url: `${SITE_URL}/about`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/contact`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/guidelines`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: 'yearly', priority: 0.3 },
    ...postUrls,
  ];
}
