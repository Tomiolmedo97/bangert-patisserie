import crypto from 'node:crypto';
import { get, put } from '@vercel/blob';

export const SESSION_COOKIE_NAME = 'bp_presupuestos_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 días
const AUTH_BLOB_PATHNAME = 'presupuestos/auth.json';

function sha256Buffer(value) {
  return crypto.createHash('sha256').update(String(value || ''), 'utf8').digest();
}

function safeEqual(a, b) {
  return crypto.timingSafeEqual(sha256Buffer(a), sha256Buffer(b));
}

function getSessionSecret() {
  const secret = process.env.PRESUPUESTOS_SESSION_SECRET;
  if (!secret) {
    throw new Error('PRESUPUESTOS_SESSION_SECRET is not configured');
  }
  return secret;
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { salt, passwordHash: derived };
}

export function verifyPasswordHash(password, salt, expectedHash) {
  if (!salt || !expectedHash) return false;
  const derived = crypto.scryptSync(String(password || ''), salt, 64);
  const expected = Buffer.from(String(expectedHash), 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export async function readStoredAuth() {
  try {
    const result = await get(AUTH_BLOB_PATHNAME, {
      access: 'private',
      useCache: false,
    });
    if (!result || result.statusCode !== 200) {
      return null;
    }
    return await new Response(result.stream).json();
  } catch (err) {
    const status = err?.statusCode || err?.status;
    if (status === 404 || String(err?.name || '').includes('NotFound')) {
      return null;
    }
    console.error('readStoredAuth error:', err);
    return null;
  }
}

export async function saveStoredPassword(username, newPassword) {
  const normalizedUser = String(username || '').trim().toLowerCase();
  const { salt, passwordHash } = hashPassword(newPassword);
  const updatedAt = new Date().toISOString();

  const payload = {
    version: 1,
    username: normalizedUser,
    salt,
    passwordHash,
    updatedAt,
  };

  await put(AUTH_BLOB_PATHNAME, JSON.stringify(payload, null, 2), {
    access: 'private',
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: 'application/json',
  });

  return { updatedAt };
}

export async function verifyCredentials(username, password) {
  const expectedUser = (process.env.PRESUPUESTOS_USER || '').trim().toLowerCase();
  const expectedPass = process.env.PRESUPUESTOS_PASS || '';

  if (!expectedUser || !expectedPass) {
    throw new Error('PRESUPUESTOS_USER or PRESUPUESTOS_PASS is not configured');
  }

  const normalizedInputUser = String(username || '').trim().toLowerCase();
  const inputPass = String(password || '');

  const stored = await readStoredAuth();
  if (stored?.salt && stored?.passwordHash) {
    const validUser = safeEqual(normalizedInputUser, stored.username || expectedUser);
    const validPass = verifyPasswordHash(inputPass, stored.salt, stored.passwordHash);
    return validUser && validPass;
  }

  return safeEqual(normalizedInputUser, expectedUser) && safeEqual(inputPass, expectedPass);
}

export function createSessionToken(username) {
  const secret = getSessionSecret();
  const now = Date.now();
  const payload = {
    u: String(username || '').trim().toLowerCase(),
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');

  return `${encodedPayload}.${signature}`;
}

export function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;

  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

export function verifySessionRequest(request) {
  try {
    const secret = getSessionSecret();
    const cookieHeader = request.headers.get('cookie') || '';
    const cookies = parseCookies(cookieHeader);
    const token = cookies[SESSION_COOKIE_NAME];

    if (!token || !token.includes('.')) {
      return { authenticated: false };
    }

    const [encodedPayload, providedSig] = token.split('.');
    if (!encodedPayload || !providedSig) {
      return { authenticated: false };
    }

    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(encodedPayload)
      .digest('base64url');

    if (!safeEqual(providedSig, expectedSig)) {
      return { authenticated: false };
    }

    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (!payload?.u || !payload?.exp || Date.now() > Number(payload.exp)) {
      return { authenticated: false };
    }

    return { authenticated: true, user: payload.u };
  } catch (err) {
    console.error('Session verification error:', err);
    return { authenticated: false };
  }
}

function isSecureRequest(request) {
  const proto = request.headers.get('x-forwarded-proto') || '';
  if (proto) return proto.includes('https');
  try {
    return new URL(request.url).protocol === 'https:';
  } catch {
    return true;
  }
}

export function makeSessionCookie(request, token) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_MAX_AGE_SECONDS}`,
  ];
  if (isSecureRequest(request)) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function makeClearSessionCookie(request) {
  const parts = [
    `${SESSION_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isSecureRequest(request)) {
    parts.push('Secure');
  }
  return parts.join('; ');
}
