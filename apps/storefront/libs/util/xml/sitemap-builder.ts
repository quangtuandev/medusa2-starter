export interface SitemapUrl {
  loc: string;
  lastmod?: string;
  changefreq?: string;
  priority?: number;
}

const escapeXml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

export const buildSitemapUrlSetXML = (urls: SitemapUrl[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => buildSiteMapUrlXML(url)).join('\n')}
</urlset>`;

export const buildSiteMapUrlXML = (url: SitemapUrl) => {
  const parts = [`  <url>`, `    <loc>${escapeXml(url.loc)}</loc>`];
  if (url.lastmod) parts.push(`    <lastmod>${escapeXml(url.lastmod)}</lastmod>`);
  if (url.changefreq) parts.push(`    <changefreq>${escapeXml(url.changefreq)}</changefreq>`);
  if (typeof url.priority === 'number') parts.push(`    <priority>${url.priority.toFixed(1)}</priority>`);
  parts.push(`  </url>`);
  return parts.join('\n');
};
