import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCatalog } from '@/context/CatalogContext';
import { updateProduct } from '@/lib/db';
import { api, isApiEnabled } from '@/lib/api';
import { compressImage } from '@/lib/image';

interface Photo {
  key: string;
  url: string;
  name: string;
  uploadedAt: string;
}

export const AdminPhotos = () => {
  const { products, categories, refresh } = useCatalog();
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [filter, setFilter] = useState('');

  const load = useCallback(async () => {
    if (!isApiEnabled) {
      setLoading(false);
      return;
    }
    try {
      setPhotos(await api.get<Photo[]>('/uploads'));
    } catch {
      toast.error('Could not load photos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const uploadMany = async (files: FileList) => {
    const list = Array.from(files);
    setProgress({ done: 0, total: list.length });

    let failed = 0;
    for (const [index, file] of list.entries()) {
      try {
        // Shrink in the browser so multi-megabyte camera shots never hit the size cap.
        const blob = await compressImage(file);
        const response = await fetch('/api/uploads', {
          method: 'POST',
          body: blob,
          credentials: 'same-origin',
          headers: { 'x-photo-name': file.name.replace(/[^\w.\- ]/g, '') },
        });
        if (!response.ok) throw new Error(String(response.status));
      } catch {
        failed += 1;
      }
      setProgress({ done: index + 1, total: list.length });
    }

    setProgress(null);
    await load();

    const ok = list.length - failed;
    if (ok) toast.success(`Uploaded ${ok} photo${ok === 1 ? '' : 's'}`);
    if (failed) toast.error(`${failed} failed — HEIC photos may need to be shot as JPEG`);
  };

  const assign = async (url: string, productId: string) => {
    if (!productId) return;
    await updateProduct(productId, { imageUrl: url });
    toast.success('Photo assigned');
    await refresh();
  };

  const remove = async (key: string) => {
    await api.delete(`/images/${key}`);
    setPhotos((current) => current.filter((p) => p.key !== key));
    toast.success('Photo deleted');
  };

  if (!isApiEnabled) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        Photo uploads need the deployed site — they are unavailable in local preview mode.
      </p>
    );
  }

  const usedUrls = new Set(products.map((p) => p.imageUrl).filter(Boolean));
  const visible = photos.filter((p) => p.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="flex h-10 cursor-pointer items-center gap-2 rounded-md border px-3 text-sm font-medium hover:bg-muted">
          <Upload className="h-4 w-4" />
          {progress ? `Uploading ${progress.done}/${progress.total}…` : 'Upload photos'}
          <input
            type="file"
            multiple
            accept="image/*"
            capture={undefined}
            className="hidden"
            disabled={progress !== null}
            onChange={(e) => {
              if (e.target.files?.length) void uploadMany(e.target.files);
              e.target.value = '';
            }}
          />
        </label>

        <Input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter by filename…"
          className="max-w-xs"
        />
        <span className="text-xs text-muted-foreground">{visible.length} photos</span>
      </div>

      <p className="text-xs text-muted-foreground">
        Pick several photos at once — they are resized to 600×600 on this device before uploading,
        so large camera shots are fine. Assign each one to a product below; you can do it later.
      </p>

      {loading ? (
        <p className="py-12 text-center text-sm">Loading photos…</p>
      ) : visible.length === 0 ? (
        <p className="py-12 text-center text-sm text-muted-foreground">
          No photos yet. Upload a few from the shop.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {visible.map((photo) => (
            <div key={photo.key} className="space-y-1.5 rounded-xl border p-2">
              <img
                src={photo.url}
                alt={photo.name}
                loading="lazy"
                className="aspect-square w-full rounded-md object-contain"
              />
              <p className="truncate text-[11px] text-muted-foreground" title={photo.name}>
                {usedUrls.has(photo.url) ? '✓ in use · ' : ''}
                {photo.name}
              </p>

              <select
                defaultValue=""
                onChange={(e) => {
                  void assign(photo.url, e.target.value);
                  e.target.value = '';
                }}
                className="w-full rounded-md border bg-background px-1.5 py-1 text-xs"
              >
                <option value="">Assign to product…</option>
                {categories.map((category) => (
                  <optgroup key={category.id} label={category.name}>
                    {products
                      .filter((p) => p.categoryId === category.id)
                      .map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>

              <button
                type="button"
                onClick={() => remove(photo.key)}
                className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-3 w-3" />
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {photos.length > 0 && (
        <Button variant="outline" size="sm" onClick={() => void load()}>
          Refresh
        </Button>
      )}
    </div>
  );
};
