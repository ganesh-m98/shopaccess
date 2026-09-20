import { useState } from 'react';
import { cn } from '@/lib/utils';
import { getCategory } from '@/lib/catalog';

interface ProductImageProps {
  src?: string;
  alt: string;
  categoryId: string;
  className?: string;
}

/** Falls back to the category emoji when a product photo is missing or fails to load. */
export const ProductImage = ({ src, alt, categoryId, className }: ProductImageProps) => {
  const [failed, setFailed] = useState(false);
  const icon = getCategory(categoryId)?.icon ?? '🛒';

  if (!src || failed) {
    return (
      <div
        className={cn('flex items-center justify-center bg-muted text-4xl', className)}
        role="img"
        aria-label={alt}
      >
        {icon}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn('object-contain', className)}
    />
  );
};
