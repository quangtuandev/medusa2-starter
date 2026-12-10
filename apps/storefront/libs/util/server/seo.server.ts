import { config } from './config.server';

const LOCALHOST_HOSTS = new Set(['localhost', '127.0.0.1', '0.0.0.0', '[::1]']);

const normalizeOrigin = (rawUrl: string): string | undefined => {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return undefined;
    }

    if (parsed.protocol === 'http:' && !LOCALHOST_HOSTS.has(parsed.hostname)) {
      parsed.protocol = 'https:';
    }

    return parsed.origin;
  } catch {
    return undefined;
  }
};

/**
 * Resolves the canonical storefront origin (always https:// in production),
 * accounting for reverse-proxy headers (x-forwarded-proto / x-forwarded-host).
 */
export const getStorefrontBaseUrl = (request: Request): string => {
  const configuredOrigin = normalizeOrigin(config.STOREFRONT_URL || '');
  if (configuredOrigin) return configuredOrigin;

  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const host = forwardedHost || request.headers.get('host')?.trim();
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();

  if (host) {
    const hostname = host.split(':')[0];
    const proto = forwardedProto || (LOCALHOST_HOSTS.has(hostname) ? 'http' : 'https');
    const headerOrigin = normalizeOrigin(`${proto}://${host}`);
    if (headerOrigin) return headerOrigin;
  }

  return normalizeOrigin(request.url) || 'https://kiraparfums.com';
};
