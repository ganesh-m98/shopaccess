import { Link } from 'react-router-dom';
import { ProductCard } from '@/components/ProductCard';
import { useCatalog } from '@/context/CatalogContext';
import { STORE, formatINR } from '@/lib/config';

const Home = () => {
  const { products, categories, settings, loading } = useCatalog();

  const bestsellers = products.filter((p) => p.isBestseller);
  const rails = categories
    .slice(0, 4)
    .map((category) => ({
      category,
      items: products.filter((p) => p.categoryId === category.id).slice(0, 8),
    }))
    .filter((rail) => rail.items.length > 0);

  if (loading) {
    return (
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-3 py-4 sm:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-56 animate-pulse rounded-xl bg-muted" />
        ))}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-3 py-4 sm:px-4">
      <section className="relative overflow-hidden rounded-2xl">
        <img
          src={STORE.heroImage}
          alt={STORE.name}
          className="h-40 w-full object-cover sm:h-60"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/75 to-transparent p-4">
          <h1 className="text-xl font-extrabold text-white sm:text-3xl">{STORE.name}</h1>
          <p className="text-xs text-white/90 sm:text-sm">{STORE.tagline}</p>
          <p className="mt-1 text-[11px] text-white/80">
            Min order {formatINR(settings.minOrderValue)} · Free delivery above{' '}
            {formatINR(settings.freeDeliveryAbove)}
          </p>
        </div>
      </section>

      <section className="mt-5">
        <h2 className="mb-3 text-base font-bold">Shop by category</h2>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-11">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/category/${category.id}`}
              className="flex flex-col items-center gap-1 rounded-xl border bg-card p-2 text-center transition-colors hover:border-primary"
            >
              <span className="text-2xl">{category.icon}</span>
              <span className="text-[10px] font-medium leading-tight">{category.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {bestsellers.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-3 text-base font-bold">Bestsellers</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {bestsellers.slice(0, 12).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {rails.map(({ category, items }) => (
        <section key={category.id} className="mt-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold">
              {category.icon} {category.name}
            </h2>
            <Link
              to={`/category/${category.id}`}
              className="text-xs font-semibold text-primary hover:underline"
            >
              See all
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export default Home;
