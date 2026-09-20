import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { listMyOrders } from '@/lib/db';
import { formatINR } from '@/lib/config';
import type { Order } from '@/lib/types';

const STATUS_LABELS: Record<Order['status'], string> = {
  placed: 'Order placed',
  packed: 'Packed',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const Orders = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void listMyOrders().then((result) => {
      setOrders(result);
      setLoading(false);
    });
  }, []);

  if (loading) return <p className="px-4 py-16 text-center text-sm">Loading…</p>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-5">
      <h1 className="mb-4 text-lg font-bold">My orders</h1>

      {orders.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm text-muted-foreground">You haven't placed any orders yet.</p>
          <Button className="mt-4" asChild>
            <Link to="/">Start shopping</Link>
          </Button>
        </div>
      ) : (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                to={`/order/${order.id}`}
                className="flex items-center justify-between gap-3 rounded-xl border p-4 transition-colors hover:border-primary"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{order.id}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleString('en-IN')} ·{' '}
                    {order.items.length} items
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-bold">{formatINR(order.grandTotal)}</p>
                  <Badge variant="secondary" className="mt-1 text-[10px]">
                    {STATUS_LABELS[order.status]}
                  </Badge>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Orders;
