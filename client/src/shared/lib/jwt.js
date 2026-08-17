function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const paddingLength = (4 - (normalized.length % 4)) % 4;
  return atob(normalized.padEnd(normalized.length + paddingLength, '='));
}

export function decodeJwtPayload(token) {
  const [, payload] = token.split('.');

  if (!payload) {
    return null;
  }

  try {
    const parsed = JSON.parse(decodeBase64Url(payload));

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function isJwtExpired(token) {
  const payload = decodeJwtPayload(token);
  const expiresAt = payload?.exp;

  if (typeof expiresAt !== 'number') {
    return true;
  }

  return expiresAt * 1000 <= Date.now();
}
