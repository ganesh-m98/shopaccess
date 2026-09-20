import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getMyOrder } from '@/lib/db';
import { STORE, formatINR } from '@/lib/config';
import { whatsappOrderUrl } from '@/lib/whatsapp';
import type { Order } from '@/lib/types';

const STATUS_LABELS: Record<Order['status'], string> = {
  placed: 'Order placed',
  packed: 'Packed',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

const OrderConfirmation = () => {
  const { orderId = '' } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void getMyOrder(orderId).then((result) => {
      setOrder(result ?? null);
      setLoading(false);
    });
  }, [orderId]);

  if (loading) return <p className="px-4 py-16 text-center text-sm">Loading…</p>;

  if (!order) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-sm text-muted-foreground">Order not found.</p>
        <Button className="mt-4" asChild>
          <Link to="/">Back to shop</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 py-6">
      <div className="rounded-xl border bg-primary/5 p-5 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-primary" />
        <h1 className="mt-2 text-lg font-bold">Order {order.id} placed</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Status: <span className="font-semibold text-foreground">{STATUS_LABELS[order.status]}</span>
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{order.slot}</p>
      </div>

      <div className="rounded-xl border p-4">
        <h2 className="mb-2 text-sm font-semibold">Items</h2>
        <ul className="space-y-1.5 text-sm">
          {order.items.map((item) => (
            <li key={`${item.productId}-${item.variantId}`} className="flex justify-between gap-3">
              <span className="min-w-0">
                {item.name}{' '}
                <span className="text-muted-foreground">
                  ({item.variantLabel}) × {item.qty}
                </span>
              </span>
              <span className="shrink-0 font-medium">{formatINR(item.lineTotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t pt-2 text-base font-bold">
          <span>To pay ({order.paymentMethod})</span>
          <span>{formatINR(order.grandTotal)}</span>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="outline" asChild>
          <a href={whatsappOrderUrl(order)} target="_blank" rel="noopener noreferrer">
            <MessageCircle className="mr-2 h-4 w-4" />
            Resend on WhatsApp
          </a>
        </Button>
        <Button variant="outline" asChild>
          <a href={`tel:+${STORE.whatsappPrimary}`}>
            <Phone className="mr-2 h-4 w-4" />
            Call the shop
          </a>
        </Button>
      </div>

      <div className="flex justify-center gap-4 text-sm">
        <Link to="/" className="text-primary hover:underline">
          Continue shopping
        </Link>
        <Link to="/orders" className="text-primary hover:underline">
          My orders
        </Link>
      </div>
    </div>
  );
};

export default OrderConfirmation;
