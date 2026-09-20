import { isAdmin, type Env } from '../../_lib/auth';
import { badRequest, json, notFound, readJson, unauthorized } from '../../_lib/http';
import { rowToOrder } from '../../_lib/mappers';

const STATUSES = ['placed', 'packed', 'out_for_delivery', 'delivered', 'cancelled'];

export const onRequestPatch: PagesFunction<Env> = async ({ request, env, params }) => {
  if (!(await isAdmin(request, env))) return unauthorized();

  const body = await readJson<{ status?: string }>(request);
  if (!body?.status || !STATUSES.includes(body.status)) return badRequest('Invalid status');

  const row = await env.DB.prepare(
    "update orders set status = ?, updated_at = datetime('now') where id = ? returning *",
  )
    .bind(body.status, params.id)
    .first();

  return row ? json(rowToOrder(row)) : notFound();
};
