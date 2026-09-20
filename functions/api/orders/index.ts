import { isAdmin, type Env } from '../../_lib/auth';
import { badRequest, json, readJson, unauthorized } from '../../_lib/http';
import { loadSettings, rowToOrder, rowToProduct } from '../../_lib/mappers';

interface IncomingItem {
  productId: string;
  variantId: string;
  qty: number;
}

interface IncomingOrder {
  items: IncomingItem[];
  customer: {
    name: string;
    phone: string;
    address: string;
    landmark?: string;
    pincode: string;
  };
  slot: string;
  paymentMethod: 'COD' | 'UPI';
  note?: string;
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  // Orders hold names, phone numbers and addresses, so only staff may read them.
  if (!(await isAdmin(request, env))) return unauthorized();

  const { results } = await env.DB.prepare(
    'select * from orders order by created_at desc limit 500',
  ).all();
  return json((results ?? []).map(rowToOrder));
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const body = await readJson<IncomingOrder>(request);

  if (!body?.items?.length) return badRequest('Cart is empty');
  if (body.items.length > 100) return badRequest('Too many items');
  if (!body.customer?.name?.trim()) return badRequest('Name is required');
  if (!/^[6-9]\d{9}$/.test(body.customer?.phone ?? '')) return badRequest('Invalid phone number');
  if (!body.customer?.address?.trim()) return badRequest('Address is required');
  if (body.paymentMethod !== 'COD' && body.paymentMethod !== 'UPI') {
    return badRequest('Invalid payment method');
  }

  const settings = await loadSettings(env);
  if (!settings.isOpen) return badRequest('The store is currently closed');
  if (!settings.servicePincodes.includes(body.customer.pincode)) {
    return badRequest(`We deliver only to ${settings.servicePincodes.join(', ')}`);
  }

  // Prices are recomputed from the database — never trusted from the browser.
  const ids = [...new Set(body.items.map((i) => i.productId))];
  const placeholders = ids.map(() => '?').join(', ');
  const { results } = await env.DB.prepare(
    `select * from products where id in (${placeholders})`,
  )
    .bind(...ids)
    .all();

  const products = new Map((results ?? []).map((row) => {
    const product = rowToProduct(row);
    return [product.id, product];
  }));

  const items = [];
  for (const item of body.items) {
    const qty = Math.floor(Number(item.qty));
    if (!Number.isFinite(qty) || qty < 1 || qty > 99) return badRequest('Invalid quantity');

    const product = products.get(item.productId);
    const variant = product?.variants.find((v) => v.id === item.variantId);
    if (!product || !variant) return badRequest('A product in your cart is no longer available');
    if (!product.isAvailable || variant.stock < qty) {
      return badRequest(`${product.name} is out of stock`);
    }

    items.push({
      productId: product.id,
      variantId: variant.id,
      name: product.name,
      variantLabel: variant.label,
      price: variant.price,
      qty,
      lineTotal: variant.price * qty,
    });
  }

  const itemTotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  if (itemTotal < settings.minOrderValue) {
    return badRequest(`Minimum order is ₹${settings.minOrderValue}`);
  }

  const deliveryFee =
    settings.freeDeliveryAbove > 0 && itemTotal >= settings.freeDeliveryAbove
      ? 0
      : settings.deliveryFee;

  const order = {
    id: `TM${Date.now().toString().slice(-8)}`,
    items,
    customer: {
      name: body.customer.name.trim().slice(0, 100),
      phone: body.customer.phone,
      address: body.customer.address.trim().slice(0, 500),
      landmark: body.customer.landmark?.trim().slice(0, 200),
      pincode: body.customer.pincode,
    },
    slot: String(body.slot ?? '').slice(0, 100),
    paymentMethod: body.paymentMethod,
    itemTotal,
    deliveryFee,
    grandTotal: itemTotal + deliveryFee,
    note: body.note?.trim().slice(0, 500),
  };

  await env.DB.prepare(
    `insert into orders
       (id, items, customer, slot, payment_method, item_total, delivery_fee, grand_total, note)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      order.id,
      JSON.stringify(order.items),
      JSON.stringify(order.customer),
      order.slot,
      order.paymentMethod,
      order.itemTotal,
      order.deliveryFee,
      order.grandTotal,
      order.note ?? null,
    )
    .run();

  const now = new Date().toISOString();
  return json({ ...order, status: 'placed', createdAt: now, updatedAt: now }, 201);
};
