import { getStorefrontBaseUrl } from '@libs/util/server/seo.server';
import type { LoaderFunctionArgs } from 'react-router';

export const loader = ({ request }: LoaderFunctionArgs) => {
  const baseUrl = getStorefrontBaseUrl(request);
  const robotText = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /orders',
    'Disallow: /orders/',
    'Disallow: /checkout',
    'Disallow: /checkout/',
    'Disallow: /preview/',
    'Disallow: /api/',
    'Disallow: /_auth/',
    `Sitemap: ${baseUrl}/sitemap.xml`,
    '',
  ].join('\n');

  return new Response(robotText, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
