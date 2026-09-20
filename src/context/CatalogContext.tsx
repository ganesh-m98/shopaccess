import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { listProducts, getSettings } from '@/lib/db';
import { CATEGORIES } from '@/lib/catalog';
import { DEFAULT_SETTINGS } from '@/lib/config';
import type { Category, Product, StoreSettings } from '@/lib/types';

interface CatalogValue {
  products: Product[];
  categories: Category[];
  settings: StoreSettings;
  loading: boolean;
  refresh: () => Promise<void>;
  search: (query: string) => Product[];
  byCategory: (categoryId: string) => Product[];
}

const CatalogContext = createContext<CatalogValue | null>(null);

export const CatalogProvider = ({ children }: { children: React.ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [loadedProducts, loadedSettings] = await Promise.all([listProducts(), getSettings()]);
    setProducts(loadedProducts);
    setSettings(loadedSettings);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const search = useCallback(
    (query: string) => {
      const q = query.trim().toLowerCase();
      if (!q) return [];

      const categoryNames = new Map(CATEGORIES.map((c) => [c.id, c.name.toLowerCase()]));
      return products.filter((p) => {
        const haystack = [
          p.name,
          p.tamilName ?? '',
          p.brand ?? '',
          categoryNames.get(p.categoryId) ?? '',
          ...p.tags,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      });
    },
    [products],
  );

  const byCategory = useCallback(
    (categoryId: string) => products.filter((p) => p.categoryId === categoryId),
    [products],
  );

  const value = useMemo(
    () => ({ products, categories: CATEGORIES, settings, loading, refresh, search, byCategory }),
    [products, settings, loading, refresh, search, byCategory],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
};

export const useCatalog = () => {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
};
