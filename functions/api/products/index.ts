import { isAdmin, type Env } from '../../_lib/auth';
import { badRequest, json, readJson, unauthorized } from '../../_lib/http';
import { rowToProduct } from '../../_lib/mappers';

/* eslint-disable @typescript-eslint/no-explicit-any */

const toRow = (p: any) => ({
  id: p.id,
  name: p.name,
  tamil_name: p.tamilName ?? null,
  brand: p.brand ?? null,
  description: p.description ?? null,
  image_url: p.imageUrl ?? null,
  category_id: p.categoryId,
  variants: JSON.stringify(p.variants ?? []),
  tags: JSON.stringify(p.tags ?? []),
  is_available: p.isAvailable === false ? 0 : 1,
  is_bestseller: p.isBestseller ? 1 : 0,
});

export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  const { results } = await env.DB.prepare('select * from products order by name').all();
  return json((results ?? []).map(rowToProduct));
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdmin(request, env))) return unauthorized();

  const body = await readJson<any>(request);
  if (!body) return badRequest('Invalid JSON body');

  // A bulk array is how the admin panel seeds the starter catalog.
  const incoming = Array.isArray(body) ? body : [body];
  if (incoming.length === 0) return badRequest('No products supplied');
  if (incoming.some((p) => !p?.name || !p?.categoryId)) {
    return badRequest('Every product needs a name and categoryId');
  }

  const statement = env.DB.prepare(
    `insert into products
       (id, name, tamil_name, brand, description, image_url, category_id, variants, tags, is_available, is_bestseller)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     on conflict(id) do update set
       name = excluded.name, tamil_name = excluded.tamil_name, brand = excluded.brand,
       description = excluded.description, image_url = excluded.image_url,
       category_id = excluded.category_id, variants = excluded.variants, tags = excluded.tags,
       is_available = excluded.is_available, is_bestseller = excluded.is_bestseller`,
  );

  await env.DB.batch(
    incoming.map((product) => {
      const row = toRow({ ...product, id: product.id ?? crypto.randomUUID() });
      return statement.bind(
        row.id, row.name, row.tamil_name, row.brand, row.description, row.image_url,
        row.category_id, row.variants, row.tags, row.is_available, row.is_bestseller,
      );
    }),
  );

  return json({ ok: true, count: incoming.length }, 201);
};

/* eslint-enable @typescript-eslint/no-explicit-any */
