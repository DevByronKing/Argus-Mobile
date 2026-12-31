/**
 * Extrai com segurança tokens OAuth de URLs de callback (fragmento #hash ou ?query),
 * suportando argus-app://auth/callback e argus-app:///auth/callback.
 */
export function extractOAuthTokenFromUrl(url?: string | null): string | null {
  if (!url || typeof url !== 'string') return null;

  const parseSegment = (segment: string): string | null => {
    if (!segment) return null;
    const params = segment.split('&');
    for (const pair of params) {
      const eqIdx = pair.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = pair.slice(0, eqIdx).trim().toLowerCase();
      if (key === 'access_token' || key === 'token') {
        const raw = pair.slice(eqIdx + 1).trim();
        if (!raw) continue;
        try {
          const decoded = decodeURIComponent(raw);
          if (decoded.length >= 16 && !/[\s<>'"]/.test(decoded)) {
            return decoded;
          }
        } catch {
          if (raw.length >= 16 && !/[\s<>'"]/.test(raw)) {
            return raw;
          }
        }
      }
    }
    return null;
  };

  const hashIdx = url.indexOf('#');
  if (hashIdx >= 0) {
    const hashToken = parseSegment(url.slice(hashIdx + 1));
    if (hashToken) return hashToken;
  }

  const queryIdx = url.indexOf('?');
  if (queryIdx >= 0) {
    const queryEnd = hashIdx > queryIdx ? hashIdx : url.length;
    const queryToken = parseSegment(url.slice(queryIdx + 1, queryEnd));
    if (queryToken) return queryToken;
  }

  return null;
}

export function isOAuthCallbackUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return false;
  const lower = url.toLowerCase();
  return (
    lower.includes('auth/callback') ||
    lower.includes('access_token=') ||
    lower.includes('refresh_token=') ||
    lower.includes('provider_token=')
  );
}
