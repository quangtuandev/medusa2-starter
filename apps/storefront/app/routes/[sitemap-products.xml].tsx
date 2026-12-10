import { sdk } from '@libs/util/server/client.server';
import { getStorefrontBaseUrl } from '@libs/util/server/seo.server';
import { SitemapUrl, buildSitemapUrlSetXML } from '@libs/util/xml/sitemap-builder';
import { LoaderFunctionArgs } from 'react-router';

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { products } = await sdk.store.product.list({
    limit: 1000,
  });

  const baseUrl = getStorefrontBaseUrl(request);

  const urls: SitemapUrl[] = products.map(({ handle, updated_at }) => ({
    loc: `${baseUrl}/products/${encodeURIComponent(handle)}`,
    lastmod: updated_at ? new Date(updated_at).toISOString() : undefined,
    priority: 0.9,
    changefreq: 'daily',
  }));

  const content = buildSitemapUrlSetXML(urls);

  return new Response(content, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
