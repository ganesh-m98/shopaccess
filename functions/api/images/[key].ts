import type { Env } from '../../_lib/auth';
import { notFound } from '../../_lib/http';

export const onRequestGet: PagesFunction<Env> = async ({ env, params }) => {
  const key = String(params.key);
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(key)) return notFound();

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
