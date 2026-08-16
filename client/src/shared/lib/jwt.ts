type JwtPayload = Record<string, unknown>;

function decodeBase64Url(value: string): string {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const paddingLength = (4 - (normalized.length % 4)) % 4;
  return atob(normalized.padEnd(normalized.length + paddingLength, '='));
}

export function decodeJwtPayload(token: string): JwtPayload | null {
  const [, payload] = token.split('.');

  if (!payload) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(decodeBase64Url(payload));

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return null;
    }

    return parsed as JwtPayload;
  } catch {
    return null;
  }
}

export function isJwtExpired(token: string): boolean {
  const payload = decodeJwtPayload(token);
  const expiresAt = payload?.exp;

  if (typeof expiresAt !== 'number') {
    return true;
  }

  return expiresAt * 1000 <= Date.now();
}
