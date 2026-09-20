import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { MapPin, Package, Search, ShoppingCart } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useCart } from '@/context/CartContext';
import { useCatalog } from '@/context/CatalogContext';
import { STORE } from '@/lib/config';

export const Header = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { totals, setOpen } = useCart();
  const { settings } = useCatalog();
  const [query, setQuery] = useState(searchParams.get('q') ?? '');

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '');
  }, [searchParams]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto max-w-6xl px-3 py-2.5 sm:px-4">
        <div className="flex items-center gap-3">
          <Link to="/" className="shrink-0">
            <p className="text-lg font-extrabold leading-none text-primary sm:text-xl">
              TM Sons
            </p>
            <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {settings.servicePincodes.join(', ')}
            </p>
          </Link>

          <form onSubmit={submit} className="relative hidden flex-1 sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search "rice", "shampoo", "arisi"...'
              className="pl-9"
            />
          </form>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open cart"
            className="relative ml-auto flex h-10 w-10 items-center justify-center rounded-lg border sm:ml-0"
          >
            <ShoppingCart className="h-5 w-5" />
            {totals.itemCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-bold text-primary-foreground">
                {totals.itemCount}
              </span>
            )}
          </button>

          <Link
            to="/orders"
            aria-label="My orders"
            className="flex h-10 w-10 items-center justify-center rounded-lg border"
          >
            <Package className="h-5 w-5" />
          </Link>
        </div>

        <form onSubmit={submit} className="relative mt-2 sm:hidden">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Search "rice", "shampoo", "arisi"...'
            className="pl-9"
          />
        </form>
      </div>

      {!settings.isOpen && (
        <p className="bg-destructive px-4 py-1.5 text-center text-xs font-medium text-destructive-foreground">
          Store is currently closed. Call {STORE.phonePrimary} for urgent orders.
        </p>
      )}
    </header>
  );
};
