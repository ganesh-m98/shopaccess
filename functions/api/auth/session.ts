import { createSession, isAdmin, sessionCookie, verifyCredentials, type Env } from '../../_lib/auth';
import { badRequest, json, readJson, unauthorized } from '../../_lib/http';

interface LoginBody {
  username?: string;
  password?: string;
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await readJson<LoginBody>(request);
  if (!body?.username || !body?.password) return badRequest('Username and password are required');

  if (!(await verifyCredentials(env, body.username, body.password))) {
    return unauthorized();
  }

  const secure = new URL(request.url).protocol === 'https:';
  return json({ ok: true }, 200, {
    'Set-Cookie': sessionCookie(await createSession(env), secure),
  });
};

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) =>
  json({ authenticated: await isAdmin(request, env) });

export const onRequestDelete: PagesFunction<Env> = async ({ request }) => {
  const secure = new URL(request.url).protocol === 'https:';
  return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(null, secure) });
};
