import { sdk } from '@libs/util/server/client.server';
import { getStorefrontBaseUrl } from '@libs/util/server/seo.server';
import { SitemapUrl, buildSitemapUrlSetXML } from '@libs/util/xml/sitemap-builder';
import { LoaderFunctionArgs } from 'react-router';

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { collections } = await sdk.store.collection.list({
    limit: 1000,
  });

  const baseUrl = getStorefrontBaseUrl(request);

  const collectionUrls: SitemapUrl[] = collections.map(({ handle, updated_at }) => ({
    loc: `${baseUrl}/collections/${encodeURIComponent(handle)}`,
    lastmod: updated_at ? new Date(updated_at).toISOString() : undefined,
    priority: 0.8,
    changefreq: 'weekly',
  }));

  const content = buildSitemapUrlSetXML(collectionUrls);

  return new Response(content, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
