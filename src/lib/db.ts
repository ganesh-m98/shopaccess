import { SEED_PRODUCTS } from './catalog';
import { DEFAULT_SETTINGS } from './config';
import { api, isApiEnabled } from './api';
import { quoteDelivery } from './geo';
import type {
  CustomerDetails,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  StoreSettings,
} from './types';

/**
 * Data access layer for the storefront.
 *
 * Calls the Cloudflare Pages Functions API (backed by D1) in production, and falls
 * back to localStorage for `npm run dev` so the UI runs without a backend.
 */

const KEYS = {
  products: 'tmsons_products',
  orders: 'tmsons_orders',
  myOrders: 'tmsons_my_orders',
  settings: 'tmsons_settings',
  admin: 'tmsons_admin_credentials',
  session: 'tmsons_admin_session',
  seedVersion: 'tmsons_seed_version',
} as const;

/** Bump to push a new seed catalog to browsers that already have the old one. */
const SEED_VERSION = '2026-09-21-supermarket';

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

const read = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const write = (key: string, value: unknown) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const ensureSeeded = () => {
  if (localStorage.getItem(KEYS.seedVersion) === SEED_VERSION) return;

  const existing = read<Product[]>(KEYS.products, []);
  const customIds = new Set(SEED_PRODUCTS.map((p) => p.id));
  // Keep anything the shop owner added by hand; refresh the seeded rows.
  const ownerAdded = existing.filter((p) => !customIds.has(p.id));

  write(KEYS.products, [...SEED_PRODUCTS, ...ownerAdded]);
  localStorage.setItem(KEYS.seedVersion, SEED_VERSION);
};

const sha256 = async (value: string): Promise<string> => {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

const newId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// ---------------------------------------------------------------- products

export const listProducts = async (): Promise<Product[]> => {
  if (isApiEnabled) return api.get<Product[]>('/products');

  ensureSeeded();
  return read<Product[]>(KEYS.products, []);
};

export const getProduct = async (id: string): Promise<Product | undefined> =>
  (await listProducts()).find((p) => p.id === id);

export const createProduct = async (
  input: Omit<Product, 'id' | 'createdAt'>,
): Promise<Product> => {
  const id = newId('prod');
  const product: Product = { ...input, id, createdAt: new Date().toISOString() };

  if (isApiEnabled) {
    await api.post('/products', product);
    return product;
  }

  const products = await listProducts();
  write(KEYS.products, [product, ...products]);
  return product;
};

export const updateProduct = async (
  id: string,
  updates: Partial<Omit<Product, 'id' | 'createdAt'>>,
): Promise<Product | null> => {
  if (isApiEnabled) return api.patch<Product>(`/products/${id}`, updates);

  const products = await listProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;

  products[index] = { ...products[index], ...updates };
  write(KEYS.products, products);
  return products[index];
};

export const deleteProduct = async (id: string): Promise<boolean> => {
  if (isApiEnabled) {
    await api.delete(`/products/${id}`);
    return true;
  }

  const products = await listProducts();
  const remaining = products.filter((p) => p.id !== id);
  if (remaining.length === products.length) return false;

  write(KEYS.products, remaining);
  return true;
};

/** One-off import of the bundled starter catalog into D1. */
export const importStarterCatalog = async (
  onProgress?: (done: number, total: number) => void,
): Promise<number> => {
  if (!isApiEnabled) throw new Error('The API backend is not enabled');

  // Sent in chunks: 470+ products in a single request would risk both the
  // request size limit and the D1 batch limit.
  const CHUNK = 50;
  for (let index = 0; index < SEED_PRODUCTS.length; index += CHUNK) {
    await api.post('/products', SEED_PRODUCTS.slice(index, index + CHUNK));
    onProgress?.(Math.min(index + CHUNK, SEED_PRODUCTS.length), SEED_PRODUCTS.length);
  }

  return SEED_PRODUCTS.length;
};

// ------------------------------------------------------------------ orders

/** Staff view of every order. Requires an authenticated admin session. */
export const listOrders = async (): Promise<Order[]> => {
  if (isApiEnabled) return api.get<Order[]>('/orders');

  return read<Order[]>(KEYS.orders, []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

/**
 * The shopper's own order history. Orders hold personal details so the API never
 * serves them to anonymous callers — this reads the copy kept in their browser.
 */
export const listMyOrders = async (): Promise<Order[]> =>
  read<Order[]>(KEYS.myOrders, []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export const getMyOrder = async (id: string): Promise<Order | undefined> =>
  (await listMyOrders()).find((o) => o.id === id);

export interface NewOrderInput {
  items: { productId: string; variantId: string; qty: number }[];
  customer: CustomerDetails;
  slot: string;
  paymentMethod: PaymentMethod;
  note?: string;
}

const rememberOrder = (order: Order) => {
  write(KEYS.myOrders, [order, ...read<Order[]>(KEYS.myOrders, [])]);
  return order;
};

export const createOrder = async (input: NewOrderInput): Promise<Order> => {
  // The server reprices every line from the database, so the browser only sends ids.
  if (isApiEnabled) return rememberOrder(await api.post<Order>('/orders', input));

  const [products, settings] = await Promise.all([listProducts(), getSettings()]);
  const items = input.items.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId);
    const variant = product?.variants.find((v) => v.id === item.variantId);
    if (!product || !variant) return [];

    return [{
      productId: product.id,
      variantId: variant.id,
      name: product.name,
      variantLabel: variant.label,
      price: variant.price,
      qty: item.qty,
      lineTotal: variant.price * item.qty,
    }];
  });

  const itemTotal = items.reduce((sum, i) => sum + i.lineTotal, 0);
  const quote =
    input.customer.lat !== undefined && input.customer.lng !== undefined
      ? quoteDelivery(settings, input.customer.lat, input.customer.lng)
      : null;

  const deliveryFee =
    settings.freeDeliveryAbove > 0 && itemTotal >= settings.freeDeliveryAbove
      ? 0
      : (quote?.fee ?? settings.deliveryFee);
  const now = new Date().toISOString();

  const order: Order = {
    ...input,
    id: `TM${Date.now().toString().slice(-8)}`,
    items,
    itemTotal,
    deliveryFee,
    grandTotal: itemTotal + deliveryFee,
    distanceKm: quote ? Number(quote.distanceKm.toFixed(2)) : undefined,
    status: 'placed',
    createdAt: now,
    updatedAt: now,
  };

  write(KEYS.orders, [order, ...read<Order[]>(KEYS.orders, [])]);
  return rememberOrder(order);
};

export const updateOrderStatus = async (
  id: string,
  status: OrderStatus,
): Promise<Order | null> => {
  if (isApiEnabled) return api.patch<Order>(`/orders/${id}`, { status });

  const orders = read<Order[]>(KEYS.orders, []);
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return null;

  orders[index] = { ...orders[index], status, updatedAt: new Date().toISOString() };
  write(KEYS.orders, orders);
  return orders[index];
};

// ---------------------------------------------------------------- settings

export const getSettings = async (): Promise<StoreSettings> => {
  if (isApiEnabled) return api.get<StoreSettings>('/settings');

  return { ...DEFAULT_SETTINGS, ...read<Partial<StoreSettings>>(KEYS.settings, {}) };
};

export const saveSettings = async (updates: Partial<StoreSettings>): Promise<StoreSettings> => {
  if (isApiEnabled) return api.patch<StoreSettings>('/settings', updates);

  const next = { ...(await getSettings()), ...updates };
  write(KEYS.settings, next);
  return next;
};

// ------------------------------------------------------------------- admin

/**
 * Against the API this is real server-side authentication — the password never
 * leaves the Worker and the session lives in an HttpOnly cookie. The localStorage
 * branch is only a dev-mode gate.
 */
const DEFAULT_ADMIN = { username: 'admin', password: 'admin123' };

export const validateAdmin = async (username: string, password: string): Promise<boolean> => {
  if (isApiEnabled) {
    try {
      await api.post('/auth/session', { username, password });
      return true;
    } catch {
      return false;
    }
  }

  const stored = read<{ username: string; passwordHash: string } | null>(KEYS.admin, null);
  if (!stored) {
    return username === DEFAULT_ADMIN.username && password === DEFAULT_ADMIN.password;
  }
  return username === stored.username && (await sha256(password)) === stored.passwordHash;
};

export const changeAdminCredentials = async (
  currentPassword: string,
  newUsername: string,
  newPassword: string,
): Promise<boolean> => {
  if (isApiEnabled) {
    throw new Error(
      'Admin credentials are Cloudflare secrets. Update ADMIN_PASSWORD_HASH in the Pages dashboard.',
    );
  }

  const stored = read<{ username: string; passwordHash: string } | null>(KEYS.admin, null);
  const currentUsername = stored?.username ?? DEFAULT_ADMIN.username;

  if (!(await validateAdmin(currentUsername, currentPassword))) return false;

  write(KEYS.admin, {
    username: newUsername || currentUsername,
    passwordHash: await sha256(newPassword),
  });
  return true;
};

export const setAdminSession = async (authenticated: boolean) => {
  if (isApiEnabled) {
    // Logging in already set the cookie; only logout needs a call.
    if (!authenticated) await api.delete('/auth/session');
    return;
  }

  if (authenticated) {
    write(KEYS.session, { authenticated: true, timestamp: Date.now() });
  } else {
    localStorage.removeItem(KEYS.session);
  }
};

export const isAdminAuthenticated = async (): Promise<boolean> => {
  if (isApiEnabled) {
    try {
      const { authenticated } = await api.get<{ authenticated: boolean }>('/auth/session');
      return authenticated;
    } catch {
      return false;
    }
  }

  const session = read<{ authenticated: boolean; timestamp: number } | null>(KEYS.session, null);
  if (!session?.authenticated) return false;

  if (Date.now() - session.timestamp > SESSION_TTL_MS) {
    await setAdminSession(false);
    return false;
  }
  return true;
};
