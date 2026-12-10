import { listPosts, normalizePostSlug } from '@libs/util/server/posts.server';
import { getStorefrontBaseUrl } from '@libs/util/server/seo.server';
import { SitemapUrl, buildSitemapUrlSetXML } from '@libs/util/xml/sitemap-builder';
import { LoaderFunctionArgs } from 'react-router';

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const baseUrl = getStorefrontBaseUrl(request);

  const [enData, viData] = await Promise.allSettled([listPosts('en'), listPosts('vi')]);

  const seenSlugs = new Set<string>();
  const urls: SitemapUrl[] = [];

  for (const result of [enData, viData]) {
    if (result.status !== 'fulfilled') continue;
    const posts = Array.isArray(result.value) ? result.value : result.value?.posts || [];
    for (const post of posts) {
      const slug = normalizePostSlug(post.slug, post.id);
      if (!slug || seenSlugs.has(slug)) continue;
      seenSlugs.add(slug);
      urls.push({
        loc: `${baseUrl}/blogs/${encodeURIComponent(slug)}`,
        lastmod: post.updated_at ? new Date(post.updated_at).toISOString() : undefined,
        priority: 0.7,
        changefreq: 'weekly',
      });
    }
  }

  const content = buildSitemapUrlSetXML(urls);

  return new Response(content, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
