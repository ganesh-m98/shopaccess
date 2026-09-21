import { isAdmin, type Env } from '../_lib/auth';
import { badRequest, json, unauthorized } from '../_lib/http';
const MAX_BYTES = 3 * 1024 * 1024;

// Trust the file's magic bytes, not the Content-Type header the client sends.
const SIGNATURES: Array<{ type: string; ext: string; match: (b: Uint8Array) => boolean }> = [
  { type: 'image/jpeg', ext: 'jpg', match: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  {
    type: 'image/png',
    ext: 'png',
    match: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47,
  },
  {
    type: 'image/webp',
    ext: 'webp',
    match: (b) =>
      b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 &&
      b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50,
  },
];

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdmin(request, env))) return unauthorized();

  const listing = await env.IMAGES.list<{ name?: string; uploadedAt?: string }>({ limit: 1000 });
  const photos = listing.keys
    .map((entry) => ({
      key: entry.name,
      url: `/api/images/${entry.name}`,
      name: entry.metadata?.name ?? entry.name,
      uploadedAt: entry.metadata?.uploadedAt ?? '',
    }))
    .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));

  return json(photos);
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdmin(request, env))) return unauthorized();

  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (contentLength > MAX_BYTES) return badRequest('Image must be under 3 MB');

  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.byteLength === 0) return badRequest('Empty upload');
  if (bytes.byteLength > MAX_BYTES) return badRequest('Image must be under 3 MB');

  const signature = SIGNATURES.find((s) => s.match(bytes));
  if (!signature) return badRequest('Only JPEG, PNG or WebP images are accepted');

  // Key is generated server-side so a crafted filename can't escape the namespace.
  const key = `${crypto.randomUUID()}.${signature.ext}`;
  const name = (request.headers.get('x-photo-name') ?? '').slice(0, 120);

  await env.IMAGES.put(key, bytes, {
    metadata: {
      contentType: signature.type,
      name: name || key,
      uploadedAt: new Date().toISOString(),
    },
  });

  return json({ key, url: `/api/images/${key}` }, 201);
};
