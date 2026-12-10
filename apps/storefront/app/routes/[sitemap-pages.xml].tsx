import { listPublishedPages } from '@libs/util/server/pages.server';
import { getStorefrontBaseUrl } from '@libs/util/server/seo.server';
import { SitemapUrl, buildSitemapUrlSetXML } from '@libs/util/xml/sitemap-builder';
import { LoaderFunctionArgs } from 'react-router';

const STATIC_PAGES: Array<{ path: string; priority: number; changefreq: string }> = [
  { path: '/', priority: 1.0, changefreq: 'daily' },
  { path: '/products', priority: 0.9, changefreq: 'daily' },
  { path: '/collections', priority: 0.9, changefreq: 'weekly' },
  { path: '/blogs', priority: 0.8, changefreq: 'weekly' },
  { path: '/about-us', priority: 0.7, changefreq: 'monthly' },
  { path: '/stories', priority: 0.7, changefreq: 'monthly' },
  { path: '/store', priority: 0.7, changefreq: 'monthly' },
  { path: '/contact', priority: 0.6, changefreq: 'monthly' },
];

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const baseUrl = getStorefrontBaseUrl(request);

  const staticUrls: SitemapUrl[] = STATIC_PAGES.map(({ path, priority, changefreq }) => ({
    loc: path === '/' ? `${baseUrl}/` : `${baseUrl}${path}`,
    priority,
    changefreq,
  }));

  let cmsUrls: SitemapUrl[] = [];
  try {
    const publishedPages = await listPublishedPages('en');
    cmsUrls = publishedPages
      .filter((page) => Boolean(page?.slug))
      .map((page) => ({
        loc: `${baseUrl}/pages/${encodeURIComponent(page.slug)}`,
        priority: 0.6,
        changefreq: 'monthly',
      }));
  } catch {
    cmsUrls = [];
  }

  const content = buildSitemapUrlSetXML([...staticUrls, ...cmsUrls]);

  return new Response(content, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
