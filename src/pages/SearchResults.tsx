import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '@/components/ProductCard';
import { useCatalog } from '@/context/CatalogContext';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const { search } = useCatalog();

  const results = search(query);

  return (
    <div className="mx-auto max-w-6xl px-3 py-4 sm:px-4">
      <h1 className="mb-1 text-lg font-bold">Results for “{query}”</h1>
      <p className="mb-4 text-xs text-muted-foreground">
        {results.length} {results.length === 1 ? 'product' : 'products'} found
      </p>

      {results.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          Nothing matched. Try a shorter word like “rice” or “soap”.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchResults;
