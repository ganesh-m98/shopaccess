import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/context/CartContext';
import { useCatalog } from '@/context/CatalogContext';
import { createOrder } from '@/lib/db';
import { STORE, formatINR } from '@/lib/config';
import { whatsappOrderUrl } from '@/lib/whatsapp';
import type { PaymentMethod } from '@/lib/types';

const Checkout = () => {
  const navigate = useNavigate();
  const { lines, totals, clear } = useCart();
  const { settings } = useCatalog();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    landmark: '',
    pincode: settings.servicePincodes[0] ?? '',
    slot: STORE.deliverySlots[0],
    payment: 'COD' as PaymentMethod,
    note: '',
  });

  const set = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  if (lines.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-sm text-muted-foreground">Your cart is empty.</p>
        <Button className="mt-4" onClick={() => navigate('/')}>
          Start shopping
        </Button>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      toast.error('Enter a valid 10-digit mobile number');
      return;
    }
    if (!settings.servicePincodes.includes(form.pincode)) {
      toast.error(`We currently deliver only to ${settings.servicePincodes.join(', ')}`);
      return;
    }
    if (!totals.meetsMinimum) {
      toast.error(`Minimum order is ${formatINR(settings.minOrderValue)}`);
      return;
    }

    setSubmitting(true);
    try {
      const order = await createOrder({
        items: lines.map((line) => ({
          productId: line.productId,
          variantId: line.variantId,
          qty: line.qty,
        })),
        customer: {
          name: form.name,
          phone: form.phone,
          address: form.address,
          landmark: form.landmark || undefined,
          pincode: form.pincode,
        },
        slot: form.slot,
        paymentMethod: form.payment,
        note: form.note || undefined,
      });

      window.open(whatsappOrderUrl(order), '_blank', 'noopener,noreferrer');
      clear();
      navigate(`/order/${order.id}`, { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not place the order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-5 px-4 py-5">
      <h1 className="text-lg font-bold">Checkout</h1>

      <section className="space-y-3 rounded-xl border p-4">
        <h2 className="text-sm font-semibold">Delivery details</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="name">Full name *</Label>
            <Input id="name" required value={form.name} onChange={(e) => set('name', e.target.value)} />
          </div>
          <div>
            <Label htmlFor="phone">Mobile number *</Label>
            <Input
              id="phone"
              required
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit number"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value.replace(/\D/g, ''))}
            />
          </div>
        </div>
        <div>
          <Label htmlFor="address">Address *</Label>
          <Textarea
            id="address"
            required
            rows={3}
            placeholder="House no, street, area"
            value={form.address}
            onChange={(e) => set('address', e.target.value)}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="landmark">Landmark</Label>
            <Input id="landmark" value={form.landmark} onChange={(e) => set('landmark', e.target.value)} />
          </div>
          <div>
            <Label htmlFor="pincode">Pincode *</Label>
            <Input
              id="pincode"
              required
              inputMode="numeric"
              maxLength={6}
              value={form.pincode}
              onChange={(e) => set('pincode', e.target.value.replace(/\D/g, ''))}
            />
            <p className="mt-1 text-[11px] text-muted-foreground">
              Delivering to {settings.servicePincodes.join(', ')} only
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3 rounded-xl border p-4">
        <h2 className="text-sm font-semibold">Delivery slot</h2>
        <select
          value={form.slot}
          onChange={(e) => set('slot', e.target.value)}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
        >
          {STORE.deliverySlots.map((slot) => (
            <option key={slot} value={slot}>
              {slot}
            </option>
          ))}
        </select>
      </section>

      <section className="space-y-2 rounded-xl border p-4">
        <h2 className="text-sm font-semibold">Payment</h2>
        {(['COD', 'UPI'] as PaymentMethod[]).map((method) => (
          <label
            key={method}
            className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5"
          >
            <input
              type="radio"
              name="payment"
              value={method}
              checked={form.payment === method}
              onChange={() => set('payment', method)}
              className="accent-primary"
            />
            {method === 'COD' ? 'Cash on delivery' : 'UPI on delivery'}
          </label>
        ))}
        <Textarea
          rows={2}
          placeholder="Any note for the shop (optional)"
          value={form.note}
          onChange={(e) => set('note', e.target.value)}
        />
      </section>

      <section className="space-y-1.5 rounded-xl border bg-muted/30 p-4 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Item total</span>
          <span>{formatINR(totals.itemTotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Delivery fee</span>
          <span>{totals.deliveryFee === 0 ? 'FREE' : formatINR(totals.deliveryFee)}</span>
        </div>
        <Separator className="my-1" />
        <div className="flex justify-between text-base font-bold">
          <span>To pay</span>
          <span>{formatINR(totals.grandTotal)}</span>
        </div>
      </section>

      <Button type="submit" size="lg" className="w-full" disabled={submitting}>
        {submitting ? 'Placing order…' : `Place order · ${formatINR(totals.grandTotal)}`}
      </Button>
      <p className="text-center text-[11px] text-muted-foreground">
        Your order is also sent to the shop on WhatsApp for confirmation.
      </p>
    </form>
  );
};

export default Checkout;
