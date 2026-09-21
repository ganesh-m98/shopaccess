export interface Variant {
  id: string;
  label: string;
  mrp: number;
  price: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  tamilName?: string;
  brand?: string;
  description?: string;
  imageUrl?: string;
  categoryId: string;
  variants: Variant[];
  /** Extra search terms, e.g. transliterations like "arisi", "sakkarai". */
  tags: string[];
  isAvailable: boolean;
  isBestseller?: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  tamilName: string;
  icon: string;
  order: number;
}

export interface CartItem {
  productId: string;
  variantId: string;
  qty: number;
}

/** Cart line resolved against the catalog, ready for rendering and billing. */
export interface CartLine extends CartItem {
  product: Product;
  variant: Variant;
  lineTotal: number;
}

export interface CartTotals {
  itemCount: number;
  itemTotal: number;
  savings: number;
  deliveryFee: number;
  grandTotal: number;
  meetsMinimum: boolean;
  shortfall: number;
}

export interface CustomerDetails {
  name: string;
  phone: string;
  address: string;
  landmark?: string;
  pincode: string;
  /** Captured from the browser when the shopper shares their location. */
  lat?: number;
  lng?: number;
  accuracyM?: number;
}

export type PaymentMethod = 'COD' | 'UPI';

export const ORDER_STATUSES = [
  'placed',
  'packed',
  'out_for_delivery',
  'delivered',
  'cancelled',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Price and name are copied at order time so later catalog edits don't rewrite history. */
export interface OrderItem {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  price: number;
  qty: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  customer: CustomerDetails;
  slot: string;
  paymentMethod: PaymentMethod;
  itemTotal: number;
  deliveryFee: number;
  grandTotal: number;
  distanceKm?: number;
  status: OrderStatus;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoreSettings {
  isOpen: boolean;
  /** Charged when the shopper does not share a location. */
  deliveryFee: number;
  minOrderValue: number;
  freeDeliveryAbove: number;
  servicePincodes: string[];
  upiId: string;
  shopLat: number;
  shopLng: number;
  ratePerKm: number;
  minDeliveryFee: number;
  maxDistanceKm: number;
  roadFactor: number;
}
