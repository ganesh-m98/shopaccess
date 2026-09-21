import { STORE, formatINR } from './config';
import type { Order } from './types';

const buildMessage = (order: Order): string => {
  const lines = order.items.map(
    (item, i) =>
      `${i + 1}. ${item.name} (${item.variantLabel}) x${item.qty} — ${formatINR(item.lineTotal)}`,
  );

  return [
    `*New Order ${order.id}*`,
    `_${STORE.name}_`,
    '',
    ...lines,
    '',
    `Item total: ${formatINR(order.itemTotal)}`,
    `Delivery: ${order.deliveryFee === 0 ? 'FREE' : formatINR(order.deliveryFee)}`,
    `*To pay: ${formatINR(order.grandTotal)}* (${order.paymentMethod})`,
    '',
    `Name: ${order.customer.name}`,
    `Phone: ${order.customer.phone}`,
    `Address: ${order.customer.address}`,
    order.customer.landmark ? `Landmark: ${order.customer.landmark}` : '',
    `Pincode: ${order.customer.pincode}`,
    order.customer.lat !== undefined && order.customer.lng !== undefined
      ? `Map: https://www.google.com/maps?q=${order.customer.lat},${order.customer.lng}`
      : '',
    order.distanceKm !== undefined ? `Distance: ${order.distanceKm.toFixed(1)} km` : '',
    `Slot: ${order.slot}`,
    order.note ? `Note: ${order.note}` : '',
  ]
    .filter(Boolean)
    .join('\n');
};

export const whatsappOrderUrl = (order: Order, to = STORE.whatsappPrimary): string =>
  `https://wa.me/${to}?text=${encodeURIComponent(buildMessage(order))}`;
