export interface Env {
  DB: D1Database;
  IMAGES: KVNamespace;
  ADMIN_USERNAME: string;
  ADMIN_PASSWORD_HASH: string;
  SESSION_SECRET: string;
}

const encoder = new TextEncoder();
const SESSION_COOKIE = 'tm_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

const toBase64Url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const fromBase64Url = (value: string) => {
  const padded = value.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
};

export const sha256Hex = async (value: string): Promise<string> => {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

/** Length-independent comparison so a wrong password can't be found by timing. */
const constantTimeEqual = (a: string, b: string): boolean => {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
};

const sign = async (secret: string, payload: string): Promise<string> => {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return toBase64Url(new Uint8Array(signature));
};

export const createSession = async (env: Env): Promise<string> => {
  const payload = toBase64Url(encoder.encode(JSON.stringify({ exp: Date.now() + SESSION_TTL_MS })));
  return `${payload}.${await sign(env.SESSION_SECRET, payload)}`;
};

const verifySession = async (env: Env, token: string): Promise<boolean> => {
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;

  if (!constantTimeEqual(signature, await sign(env.SESSION_SECRET, payload))) return false;

  try {
    const { exp } = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    return typeof exp === 'number' && Date.now() < exp;
  } catch {
    return false;
  }
};

export const verifyCredentials = async (
  env: Env,
  username: string,
  password: string,
): Promise<boolean> => {
  if (!env.ADMIN_PASSWORD_HASH || !env.SESSION_SECRET) return false;

  const usernameOk = constantTimeEqual(username, env.ADMIN_USERNAME ?? 'admin');
  const passwordOk = constantTimeEqual(await sha256Hex(password), env.ADMIN_PASSWORD_HASH);
  return usernameOk && passwordOk;
};

export const isAdmin = async (request: Request, env: Env): Promise<boolean> => {
  const cookie = request.headers.get('Cookie') ?? '';
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE}=([^;]+)`));
  return match ? verifySession(env, decodeURIComponent(match[1])) : false;
};

/** `secure` is off only for local http development; production is always HTTPS. */
export const sessionCookie = (token: string | null, secure = true): string => {
  const flags = `Path=/; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`;
  const base = `${SESSION_COOKIE}=${token ?? ''}; ${flags}`;
  return token ? `${base}; Max-Age=${SESSION_TTL_MS / 1000}` : `${base}; Max-Age=0`;
};
