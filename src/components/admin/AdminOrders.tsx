import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Phone, MapPin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { listOrders, updateOrderStatus } from '@/lib/db';
import { formatINR } from '@/lib/config';
import { ORDER_STATUSES, type Order, type OrderStatus } from '@/lib/types';

const STATUS_LABELS: Record<OrderStatus, string> = {
  placed: 'Placed',
  packed: 'Packed',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const AdminOrders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () =>
    listOrders().then((result) => {
      setOrders(result);
      setLoading(false);
    });

  useEffect(() => {
    void load();
  }, []);

  const changeStatus = async (id: string, status: OrderStatus) => {
    await updateOrderStatus(id, status);
    toast.success(`Order ${id} → ${STATUS_LABELS[status]}`);
    await load();
  };

  const today = new Date().toDateString();
  const todaysOrders = orders.filter((o) => new Date(o.createdAt).toDateString() === today);
  const todaysRevenue = todaysOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.grandTotal, 0);
  const pending = orders.filter((o) => o.status === 'placed' || o.status === 'packed').length;

  if (loading) return <p className="py-12 text-center text-sm">Loading orders…</p>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {[
          ['Orders today', String(todaysOrders.length)],
          ['Revenue today', formatINR(todaysRevenue)],
          ['Pending', String(pending)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border p-3">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-lg font-bold">{value}</p>
          </div>
        ))}
      </div>

      {orders.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">No orders yet.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="rounded-xl border p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-bold">{order.id}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleString('en-IN')} · {order.slot}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold">{formatINR(order.grandTotal)}</p>
                  <Badge variant="secondary" className="text-[10px]">
                    {order.paymentMethod}
                  </Badge>
                </div>
              </div>

              <div className="mt-2 text-xs text-muted-foreground">
                <p className="font-medium text-foreground">{order.customer.name}</p>
                <p>
                  {order.customer.address}
                  {order.customer.landmark ? `, ${order.customer.landmark}` : ''} —{' '}
                  {order.customer.pincode}
                </p>
                <a
                  href={`tel:${order.customer.phone}`}
                  className="mt-1 inline-flex items-center gap-1 text-primary hover:underline"
                >
                  <Phone className="h-3 w-3" />
                  {order.customer.phone}
                </a>
                {order.customer.lat !== undefined && order.customer.lng !== undefined && (
                  <a
                    href={`https://www.google.com/maps?q=${order.customer.lat},${order.customer.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-3 inline-flex items-center gap-1 text-primary hover:underline"
                  >
                    <MapPin className="h-3 w-3" />
                    Open map
                    {order.distanceKm !== undefined && ` (${order.distanceKm.toFixed(1)} km)`}
                  </a>
                )}
              </div>

              <ul className="mt-2 space-y-0.5 text-xs">
                {order.items.map((item) => (
                  <li key={`${item.productId}-${item.variantId}`} className="flex justify-between">
                    <span>
                      {item.name} ({item.variantLabel}) × {item.qty}
                    </span>
                    <span>{formatINR(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>

              {order.note && (
                <p className="mt-2 rounded-md bg-muted px-2 py-1 text-xs">Note: {order.note}</p>
              )}

              <select
                value={order.status}
                onChange={(e) => changeStatus(order.id, e.target.value as OrderStatus)}
                className="mt-3 h-9 w-full rounded-md border bg-background px-2 text-sm sm:w-56"
              >
                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_LABELS[status]}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
