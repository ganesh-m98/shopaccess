import { isAdmin, type Env } from '../_lib/auth';
import { badRequest, json, readJson, unauthorized } from '../_lib/http';
import { loadSettings, rowToSettings } from '../_lib/mappers';

interface SettingsBody {
  isOpen?: boolean;
  deliveryFee?: number;
  minOrderValue?: number;
  freeDeliveryAbove?: number;
  servicePincodes?: string[];
  upiId?: string;
  shopLat?: number;
  shopLng?: number;
  ratePerKm?: number;
  minDeliveryFee?: number;
  maxDistanceKm?: number;
  roadFactor?: number;
}

export const onRequestGet: PagesFunction<Env> = async ({ env }) => json(await loadSettings(env));

export const onRequestPatch: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await isAdmin(request, env))) return unauthorized();

  const body = await readJson<SettingsBody>(request);
  if (!body) return badRequest('Invalid JSON body');

  const money = (value: unknown) => {
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 && n <= 100000 ? n : null;
  };

  const bounded = (value: unknown, min: number, max: number) => {
    const n = Number(value);
    return Number.isFinite(n) && n >= min && n <= max ? n : null;
  };

  const updates: Record<string, unknown> = {};
  if (body.isOpen !== undefined) updates.is_open = body.isOpen ? 1 : 0;
  if (body.deliveryFee !== undefined) updates.delivery_fee = money(body.deliveryFee);
  if (body.minOrderValue !== undefined) updates.min_order_value = money(body.minOrderValue);
  if (body.freeDeliveryAbove !== undefined) {
    updates.free_delivery_above = money(body.freeDeliveryAbove);
  }
  if (body.shopLat !== undefined) updates.shop_lat = bounded(body.shopLat, -90, 90);
  if (body.shopLng !== undefined) updates.shop_lng = bounded(body.shopLng, -180, 180);
  if (body.ratePerKm !== undefined) updates.rate_per_km = money(body.ratePerKm);
  if (body.minDeliveryFee !== undefined) updates.min_delivery_fee = money(body.minDeliveryFee);
  if (body.maxDistanceKm !== undefined) {
    updates.max_distance_km = bounded(body.maxDistanceKm, 0.1, 100);
  }
  if (body.roadFactor !== undefined) updates.road_factor = bounded(body.roadFactor, 1, 3);
  if (body.servicePincodes !== undefined) {
    const pincodes = body.servicePincodes.filter((p) => /^\d{6}$/.test(p));
    if (pincodes.length === 0) return badRequest('At least one valid 6-digit pincode is required');
    updates.service_pincodes = JSON.stringify(pincodes);
  }
  if (body.upiId !== undefined) updates.upi_id = String(body.upiId).slice(0, 100);

  if (Object.values(updates).some((v) => v === null)) return badRequest('Invalid amount');
  if (Object.keys(updates).length === 0) return json(await loadSettings(env));

  const assignments = Object.keys(updates).map((column) => `${column} = ?`).join(', ');
  const row = await env.DB.prepare(
    `update store_settings set ${assignments} where id = 1 returning *`,
  )
    .bind(...Object.values(updates))
    .first();

  return json(rowToSettings(row));
};
