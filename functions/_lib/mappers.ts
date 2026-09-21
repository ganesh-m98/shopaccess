import type { Env } from './auth';

export interface VariantRow {
  id: string;
  label: string;
  mrp: number;
  price: number;
  stock: number;
}

/* eslint-disable @typescript-eslint/no-explicit-any */

export const rowToProduct = (row: any) => ({
  id: row.id,
  name: row.name,
  tamilName: row.tamil_name ?? undefined,
  brand: row.brand ?? undefined,
  description: row.description ?? undefined,
  imageUrl: row.image_url ?? undefined,
  categoryId: row.category_id,
  variants: JSON.parse(row.variants ?? '[]') as VariantRow[],
  tags: JSON.parse(row.tags ?? '[]') as string[],
  isAvailable: row.is_available === 1,
  isBestseller: row.is_bestseller === 1,
  createdAt: row.created_at,
});

export const rowToOrder = (row: any) => ({
  id: row.id,
  items: JSON.parse(row.items),
  customer: JSON.parse(row.customer),
  slot: row.slot,
  paymentMethod: row.payment_method,
  itemTotal: row.item_total,
  deliveryFee: row.delivery_fee,
  grandTotal: row.grand_total,
  distanceKm: row.distance_km ?? undefined,
  status: row.status,
  note: row.note ?? undefined,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

export const rowToSettings = (row: any) => ({
  isOpen: row.is_open === 1,
  deliveryFee: row.delivery_fee,
  minOrderValue: row.min_order_value,
  freeDeliveryAbove: row.free_delivery_above,
  servicePincodes: JSON.parse(row.service_pincodes ?? '[]') as string[],
  upiId: row.upi_id ?? '',
  shopLat: row.shop_lat,
  shopLng: row.shop_lng,
  ratePerKm: row.rate_per_km,
  minDeliveryFee: row.min_delivery_fee,
  maxDistanceKm: row.max_distance_km,
  roadFactor: row.road_factor,
});

/* eslint-enable @typescript-eslint/no-explicit-any */

export const loadSettings = async (env: Env) => {
  const row = await env.DB.prepare('select * from store_settings where id = 1').first();
  if (!row) throw new Error('store_settings row missing — run the migration');
  return rowToSettings(row);
};
