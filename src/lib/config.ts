import type { StoreSettings } from './types';

export const STORE = {
  name: 'TM Sons Store',
  tamilName: 'டி.எம். சன்ஸ் மளிகை ஸ்டோர்',
  tagline: 'Groceries, Fancy & Stationery — delivered to your door',
  /** E.164 digits only, used to build wa.me links. */
  whatsappPrimary: '919486112294',
  whatsappAlternate: '919080651197',
  phonePrimary: '+91 94861 12294',
  phoneAlternate: '+91 90806 51197',
  heroImage: '/shop/storefront.jpeg',
  deliverySlots: [
    'Today 9 AM – 12 PM',
    'Today 12 PM – 4 PM',
    'Today 4 PM – 8 PM',
    'Tomorrow 9 AM – 12 PM',
  ],
} as const;

export const DEFAULT_SETTINGS: StoreSettings = {
  isOpen: true,
  deliveryFee: 30,
  minOrderValue: 500,
  freeDeliveryAbove: 1000,
  servicePincodes: ['636453'],
  upiId: '',
  // 11°46'54.2"N 77°56'02.0"E
  shopLat: 11.781722,
  shopLng: 77.933889,
  ratePerKm: 6,
  minDeliveryFee: 6,
  maxDistanceKm: 5,
  roadFactor: 1,
};

export const formatINR = (value: number): string =>
  `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
