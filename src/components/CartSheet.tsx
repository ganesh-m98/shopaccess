import { useNavigate } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useCatalog } from '@/context/CatalogContext';
import { formatINR } from '@/lib/config';
import { ProductImage } from './ProductImage';
import { QtyStepper } from './QtyStepper';

export const CartSheet = () => {
  const { lines, totals, isOpen, setOpen, increment, decrement, setQty, clear } = useCart();
  const { settings } = useCatalog();
  const navigate = useNavigate();

  const goToCheckout = () => {
    setOpen(false);
    navigate('/checkout');
  };

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-4 py-3 text-left">
          <SheetTitle className="flex items-center gap-2 text-base">
            <ShoppingCart className="h-4 w-4" />
            Your Cart
            {totals.itemCount > 0 && (
              <span className="text-sm font-normal text-muted-foreground">
                ({totals.itemCount} items)
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingCart className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Your cart is empty</p>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Start shopping
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
              {lines.map((line) => (
                <div key={`${line.productId}-${line.variantId}`} className="flex gap-3">
                  <ProductImage
                    src={line.product.imageUrl}
                    alt={line.product.name}
                    categoryId={line.product.categoryId}
                    className="h-14 w-14 shrink-0 rounded-md border"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-medium">{line.product.name}</p>
                    <p className="text-xs text-muted-foreground">{line.variant.label}</p>
                    <div className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5">
                      <span className="text-sm font-semibold">{formatINR(line.lineTotal)}</span>
                      {line.variant.mrp > line.variant.price && (
                        <span className="text-[11px] text-muted-foreground">
                          MRP <s>{formatINR(line.variant.mrp * line.qty)}</s>
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex w-24 flex-col items-end gap-1">
                    <QtyStepper
                      qty={line.qty}
                      onAdd={() => increment(line.productId, line.variantId)}
                      onIncrement={() => increment(line.productId, line.variantId)}
                      onDecrement={() => decrement(line.productId, line.variantId)}
                    />
                    <button
                      type="button"
                      onClick={() => setQty(line.productId, line.variantId, 0)}
                      className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={clear}
                className="text-xs text-muted-foreground underline hover:text-destructive"
              >
                Clear cart
              </button>
            </div>

            <div className="border-t bg-muted/30 px-4 py-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Bill Details
              </p>
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Item total</span>
                  <span>{formatINR(totals.itemTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Delivery fee</span>
                  <span>
                    {totals.deliveryFee === 0 ? (
                      <span className="font-medium text-primary">FREE</span>
                    ) : (
                      formatINR(totals.deliveryFee)
                    )}
                  </span>
                </div>
                {totals.deliveryFee > 0 && (
                  <p className="text-[11px] text-muted-foreground">
                    Share your location at checkout for the exact fee
                    ({formatINR(settings.ratePerKm)}/km).
                  </p>
                )}
                {totals.savings > 0 && (
                  <div className="flex justify-between text-primary">
                    <span>You save</span>
                    <span>{formatINR(totals.savings)}</span>
                  </div>
                )}
                <Separator className="my-1" />
                <div className="flex justify-between text-base font-bold">
                  <span>To pay</span>
                  <span>{formatINR(totals.grandTotal)}</span>
                </div>
              </div>

              {!totals.meetsMinimum && (
                <p className="mt-2 rounded-md bg-secondary/15 px-2 py-1.5 text-xs text-secondary-foreground">
                  Add {formatINR(totals.shortfall)} more to reach the{' '}
                  {formatINR(settings.minOrderValue)} minimum order.
                </p>
              )}
              {totals.deliveryFee > 0 && settings.freeDeliveryAbove > 0 && (
                <p className="mt-2 text-xs text-muted-foreground">
                  Add {formatINR(settings.freeDeliveryAbove - totals.itemTotal)} more for free
                  delivery.
                </p>
              )}

              <Button
                className="mt-3 w-full"
                size="lg"
                disabled={!totals.meetsMinimum || !settings.isOpen}
                onClick={goToCheckout}
              >
                {settings.isOpen ? 'Proceed to Checkout' : 'Store is closed'}
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};
