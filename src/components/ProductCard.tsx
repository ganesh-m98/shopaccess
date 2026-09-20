import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/config";
import { ProductImage } from "./ProductImage";
import { QtyStepper } from "./QtyStepper";
import type { Product } from "@/lib/types";

export const ProductCard = ({ product }: { product: Product }) => {
  const { qtyOf, increment, decrement } = useCart();
  const [variantId, setVariantId] = useState(product.variants[0]?.id ?? "");

  const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
  if (!variant) return null;

  const qty = qtyOf(product.id, variant.id);
  const discount =
    variant.mrp > variant.price
      ? Math.round(((variant.mrp - variant.price) / variant.mrp) * 100)
      : 0;
  const soldOut = !product.isAvailable || variant.stock <= 0;

  return (
    <div className="relative flex flex-col rounded-xl border bg-card p-2.5 transition-shadow hover:shadow-card">
      {discount > 0 && (
        <span className="absolute left-0 top-2 z-10 rounded-r-md bg-secondary px-1.5 py-0.5 text-[10px] font-bold text-secondary-foreground">
          {discount}% OFF
        </span>
      )}

      <ProductImage
        src={product.imageUrl}
        alt={product.name}
        categoryId={product.categoryId}
        className="mx-auto h-28 w-full rounded-lg sm:h-32"
      />

      <div className="mt-2 flex flex-1 flex-col gap-1.5">
        {product.brand && (
          <p className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
            {product.brand}
          </p>
        )}
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{product.name}</h3>
        {product.tamilName && (
          <p className="line-clamp-1 text-xs text-muted-foreground">{product.tamilName}</p>
        )}

        {product.variants.length > 1 ? (
          <select
            value={variant.id}
            onChange={(e) => setVariantId(e.target.value)}
            aria-label={`Pack size for ${product.name}`}
            className="mt-auto w-full rounded-md border bg-background px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {product.variants.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>
        ) : (
          <p className="mt-auto text-xs text-muted-foreground">{variant.label}</p>
        )}

        <div className="pt-1 leading-tight">
          <div className="flex flex-wrap items-baseline gap-x-1.5">
            <span className="text-sm font-bold">{formatINR(variant.price)}</span>
            {discount > 0 && (
              <span className="text-[11px] text-muted-foreground">
                MRP <s>{formatINR(variant.mrp)}</s>
              </span>
            )}
          </div>
          {discount > 0 && (
            <p className="text-[10px] font-semibold text-primary">
              You save {formatINR(variant.mrp - variant.price)}
            </p>
          )}
        </div>

        <QtyStepper
          qty={qty}
          disabled={soldOut}
          onAdd={() => increment(product.id, variant.id)}
          onIncrement={() => increment(product.id, variant.id)}
          onDecrement={() => decrement(product.id, variant.id)}
        />
      </div>
    </div>
  );
};
