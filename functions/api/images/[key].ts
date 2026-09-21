import { isAdmin, type Env } from '../../_lib/auth';
import { json, notFound, unauthorized } from '../../_lib/http';

const KEY_PATTERN = /^[a-f0-9-]{36}\.(jpg|png|webp)$/;

export const onRequestGet: PagesFunction<Env> = async ({ env, params }) => {
  const key = String(params.key);
  if (!KEY_PATTERN.test(key)) return notFound();

  const object = await env.IMAGES.getWithMetadata<{ contentType?: string }>(key, 'arrayBuffer');
  if (!object.value) return notFound();

  return new Response(object.value, {
    headers: {
      'content-type': object.metadata?.contentType ?? 'image/jpeg',
      // Keys are unique per upload, so the bytes at a key never change.
      'cache-control': 'public, max-age=31536000, immutable',
    },
  });
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env, params }) => {
  if (!(await isAdmin(request, env))) return unauthorized();

  const key = String(params.key);
  if (!KEY_PATTERN.test(key)) return notFound();

  await env.IMAGES.delete(key);
  return json({ ok: true });
};
