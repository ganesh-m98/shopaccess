import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '@/components/ProductCard';
import { useCatalog } from '@/context/CatalogContext';
import { cn } from '@/lib/utils';

const Category = () => {
  const { categoryId = '' } = useParams();
  const { categories, byCategory, loading } = useCatalog();

  const active = categories.find((c) => c.id === categoryId);
  const products = byCategory(categoryId);

  return (
    <div className="mx-auto flex max-w-6xl gap-3 px-2 py-3 sm:px-4">
      <nav className="sticky top-32 h-fit w-20 shrink-0 space-y-1 sm:w-28">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/category/${category.id}`}
            className={cn(
              'flex flex-col items-center gap-1 rounded-lg border p-2 text-center transition-colors',
              category.id === categoryId
                ? 'border-primary bg-primary/10 font-semibold text-primary'
                : 'bg-card hover:bg-muted',
            )}
          >
            <span className="text-xl">{category.icon}</span>
            <span className="text-[10px] leading-tight">{category.name}</span>
          </Link>
        ))}
      </nav>

      <div className="min-w-0 flex-1">
        <h1 className="mb-1 text-lg font-bold">{active?.name ?? 'Category'}</h1>
        {active && <p className="mb-3 text-xs text-muted-foreground">{active.tamilName}</p>}

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-56 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            No products in this category yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Category;
