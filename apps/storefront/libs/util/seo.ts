import type { StoreProduct } from '@medusajs/types';
import { getCheapestProductVariant, getVariantFinalPrice } from './prices';

export const DEFAULT_BRAND_NAME = 'Kira Parfums';
export const DEFAULT_SITE_TITLE = 'Kira Parfums | Nước Hoa Niche Việt Nam – Luxury Fragrances';
export const DEFAULT_SITE_DESCRIPTION =
  'Kira Parfums – Thương hiệu nước hoa niche độc lập từ Việt Nam với các mùi hương tinh tế như Matcha Latte, Rice Milk, Phin, Peach Milk Tea. Khám phá nước hoa chính hãng thủ công.';
export const DEFAULT_OG_IMAGE_PATH = '/assets/images/og-default.jpg';

const PLACEHOLDER_DESCRIPTION_PATTERNS = [/barrio\s+decaf/i, /medium\s+roast\s+crafted/i, /without\s+the\s+caffeine/i];

export const stripHtml = (input?: string | null): string => {
  if (!input) return '';
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

export const truncateMetaDescription = (input?: string | null, maxLength = 160): string => {
  const cleaned = stripHtml(input);
  if (!cleaned) return '';
  if (cleaned.length <= maxLength) return cleaned;
  return `${cleaned.slice(0, maxLength - 1).trimEnd()}…`;
};

export const isPlaceholderDescription = (input?: string | null): boolean => {
  if (!input) return true;
  return PLACEHOLDER_DESCRIPTION_PATTERNS.some((pattern) => pattern.test(input));
};

export const getSafeProductDescription = (
  product: Pick<StoreProduct, 'title' | 'description' | 'subtitle'>,
  notesFallback?: string | null,
): string => {
  const rawDescription = stripHtml(product.description);
  if (rawDescription && !isPlaceholderDescription(rawDescription)) {
    return truncateMetaDescription(rawDescription);
  }

  const notes = stripHtml(notesFallback);
  if (notes) {
    return truncateMetaDescription(`Nước hoa ${product.title} từ ${DEFAULT_BRAND_NAME}. ${notes}`);
  }

  const subtitle = stripHtml(product.subtitle);
  if (subtitle && !isPlaceholderDescription(subtitle)) {
    return truncateMetaDescription(`Nước hoa ${product.title} – ${subtitle} | ${DEFAULT_BRAND_NAME}`);
  }

  return truncateMetaDescription(
    `Khám phá nước hoa ${product.title} chính hãng từ ${DEFAULT_BRAND_NAME} – thương hiệu nước hoa niche độc lập Việt Nam.`,
  );
};

export const toAbsoluteUrl = (pathOrUrl: string | undefined, origin?: string): string | undefined => {
  if (!pathOrUrl) return undefined;
  try {
    if (/^https?:\/\//i.test(pathOrUrl)) {
      return new URL(pathOrUrl).toString();
    }
    if (!origin) return undefined;
    return new URL(pathOrUrl, origin).toString();
  } catch {
    return undefined;
  }
};

export const buildOrganizationJsonLd = (origin: string, logoPath = '/logo-dark.svg') => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: DEFAULT_BRAND_NAME,
  alternateName: 'Kira Parfum',
  url: origin,
  logo: toAbsoluteUrl(logoPath, origin),
  description: DEFAULT_SITE_DESCRIPTION,
});

export const buildWebsiteJsonLd = (origin: string) => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: DEFAULT_BRAND_NAME,
  url: origin,
  inLanguage: ['vi-VN', 'en-US'],
});

export const buildBreadcrumbJsonLd = (items: Array<{ name: string; url: string }>) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url,
  })),
});

export const buildProductJsonLd = ({
  product,
  origin,
  currencyCode,
  description,
}: {
  product: StoreProduct;
  origin: string;
  currencyCode?: string;
  description: string;
}) => {
  const defaultVariant = getCheapestProductVariant(product);
  const price = defaultVariant ? getVariantFinalPrice(defaultVariant) : undefined;
  const images = [
    ...(product.thumbnail ? [product.thumbnail] : []),
    ...(product.images?.map((img) => img.url).filter(Boolean) ?? []),
  ].filter((url, index, arr) => arr.indexOf(url) === index);

  const productUrl = toAbsoluteUrl(`/products/${product.handle}`, origin);

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description,
    image: images.length ? images : undefined,
    sku: defaultVariant?.sku || product.handle,
    brand: {
      '@type': 'Brand',
      name: DEFAULT_BRAND_NAME,
    },
    offers:
      typeof price === 'number' && price > 0 && currencyCode
        ? {
            '@type': 'Offer',
            url: productUrl,
            priceCurrency: currencyCode.toUpperCase(),
            price,
            availability: 'https://schema.org/InStock',
            seller: {
              '@type': 'Organization',
              name: DEFAULT_BRAND_NAME,
            },
          }
        : undefined,
  };
};

export const buildArticleJsonLd = ({
  title,
  description,
  url,
  image,
  datePublished,
  dateModified,
  origin,
}: {
  title: string;
  description: string;
  url: string;
  image?: string;
  datePublished?: string;
  dateModified?: string;
  origin: string;
}) => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: title,
  description,
  image: image ? [image] : undefined,
  mainEntityOfPage: {
    '@type': 'WebPage',
    '@id': url,
  },
  datePublished,
  dateModified: dateModified || datePublished,
  author: {
    '@type': 'Organization',
    name: DEFAULT_BRAND_NAME,
    url: origin,
  },
  publisher: {
    '@type': 'Organization',
    name: DEFAULT_BRAND_NAME,
    logo: {
      '@type': 'ImageObject',
      url: toAbsoluteUrl('/logo-dark.svg', origin),
    },
  },
});
