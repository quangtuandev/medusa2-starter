import { getStorefrontBaseUrl } from '@libs/util/server/seo.server';
import { SitemapUrl } from '@libs/util/xml/sitemap-builder';
import { LoaderFunctionArgs } from 'react-router';

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const baseUrl = getStorefrontBaseUrl(request);

  const urls: SitemapUrl[] = [
    { loc: `${baseUrl}/sitemap-products.xml` },
    { loc: `${baseUrl}/sitemap-collections.xml` },
    { loc: `${baseUrl}/sitemap-blogs.xml` },
    { loc: `${baseUrl}/sitemap-pages.xml` },
  ];

  const content = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(({ loc }) => `  <sitemap><loc>${loc}</loc></sitemap>`).join('\n')}
</sitemapindex>`;

  return new Response(content, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
