import { isAdmin, type Env } from '../../_lib/auth';
import { json, notFound, readJson, unauthorized } from '../../_lib/http';
import { rowToProduct } from '../../_lib/mappers';

/* eslint-disable @typescript-eslint/no-explicit-any */

const COLUMNS: Record<string, (value: any) => unknown> = {
  name: (v) => v,
  tamilName: (v) => v ?? null,
  brand: (v) => v ?? null,
  description: (v) => v ?? null,
  imageUrl: (v) => v ?? null,
  categoryId: (v) => v,
  variants: (v) => JSON.stringify(v ?? []),
  tags: (v) => JSON.stringify(v ?? []),
  isAvailable: (v) => (v ? 1 : 0),
  isBestseller: (v) => (v ? 1 : 0),
};

const SQL_COLUMN: Record<string, string> = {
  name: 'name',
  tamilName: 'tamil_name',
  brand: 'brand',
  description: 'description',
  imageUrl: 'image_url',
  categoryId: 'category_id',
  variants: 'variants',
  tags: 'tags',
  isAvailable: 'is_available',
  isBestseller: 'is_bestseller',
};

export const onRequestPatch: PagesFunction<Env> = async ({ request, env, params }) => {
  if (!(await isAdmin(request, env))) return unauthorized();

  const body = await readJson<Record<string, any>>(request);
  if (!body) return notFound();

  // Only known keys reach the SQL string; values always go through bind().
  const keys = Object.keys(body).filter((key) => key in SQL_COLUMN);
  if (keys.length === 0) return notFound();

  const assignments = keys.map((key) => `${SQL_COLUMN[key]} = ?`).join(', ');
  const values = keys.map((key) => COLUMNS[key](body[key]));

  const row = await env.DB.prepare(`update products set ${assignments} where id = ? returning *`)
    .bind(...values, params.id)
    .first();

  return row ? json(rowToProduct(row)) : notFound();
};

export const onRequestDelete: PagesFunction<Env> = async ({ request, env, params }) => {
  if (!(await isAdmin(request, env))) return unauthorized();

  await env.DB.prepare('delete from products where id = ?').bind(params.id).run();
  return json({ ok: true });
};

/* eslint-enable @typescript-eslint/no-explicit-any */
