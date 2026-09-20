import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { formatINR } from '@/lib/config';

/** Sticky bottom bar, hidden when the cart is empty or already open. */
export const CartBar = () => {
  const { totals, isOpen, setOpen } = useCart();

  if (totals.itemCount === 0 || isOpen) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 p-3 sm:p-4">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mx-auto flex w-full max-w-2xl items-center justify-between rounded-xl bg-primary px-4 py-3 text-primary-foreground shadow-elegant transition-transform active:scale-[0.99]"
      >
        <span className="flex items-center gap-2 text-sm font-medium">
          <ShoppingCart className="h-4 w-4" />
          {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
          <span className="opacity-60">·</span>
          {formatINR(totals.grandTotal)}
        </span>
        <span className="text-sm font-bold uppercase tracking-wide">View Cart</span>
      </button>
    </div>
  );
};
