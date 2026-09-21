import { useState } from 'react';
import { toast } from 'sonner';
import { Plus, Pencil, Trash2, X, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { ProductImage } from '@/components/ProductImage';
import { useCatalog } from '@/context/CatalogContext';
import { createProduct, deleteProduct, updateProduct } from '@/lib/db';
import { isApiEnabled } from '@/lib/api';
import { compressImage } from '@/lib/image';
import { formatINR } from '@/lib/config';
import { cn } from '@/lib/utils';
import type { Product, Variant } from '@/lib/types';

const emptyVariant = (): Variant => ({
  id: `v-${Math.random().toString(36).slice(2, 8)}`,
  label: '',
  mrp: 0,
  price: 0,
  stock: 50,
});

const blankForm = (categoryId: string) => ({
  name: '',
  tamilName: '',
  brand: '',
  description: '',
  imageUrl: '',
  categoryId,
  tags: '',
  isAvailable: true,
  isBestseller: false,
  variants: [emptyVariant()],
});

export const AdminProducts = () => {
  const { products, categories, refresh } = useCatalog();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'in' | 'out'>('all');
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState(blankForm(categories[0]?.id ?? ''));

  const visible = products.filter((p) => {
    if (categoryFilter && p.categoryId !== categoryFilter) return false;
    if (stockFilter === 'in' && !p.isAvailable) return false;
    if (stockFilter === 'out' && p.isAvailable) return false;
    return `${p.name} ${p.tamilName ?? ''} ${p.brand ?? ''}`
      .toLowerCase()
      .includes(filter.toLowerCase());
  });

  const toggleStock = async (product: Product) => {
    await updateProduct(product.id, { isAvailable: !product.isAvailable });
    await refresh();
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(blankForm(categories[0]?.id ?? ''));
    setDialogOpen(true);
  };

  const openEdit = (product: Product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      tamilName: product.tamilName ?? '',
      brand: product.brand ?? '',
      description: product.description ?? '',
      imageUrl: product.imageUrl ?? '',
      categoryId: product.categoryId,
      tags: product.tags.join(', '),
      isAvailable: product.isAvailable,
      isBestseller: product.isBestseller ?? false,
      variants: product.variants.length ? product.variants : [emptyVariant()],
    });
    setDialogOpen(true);
  };

  const setVariant = (index: number, patch: Partial<Variant>) =>
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === index ? { ...v, ...patch } : v)),
    }));

  const uploadImage = async (file: File) => {
    setUploading(true);
    try {
      // Resized on-device first, so a large camera photo never hits the upload cap.
      const blob = await compressImage(file);
      const response = await fetch('/api/uploads', {
        method: 'POST',
        body: blob,
        credentials: 'same-origin',
        headers: { 'x-photo-name': file.name.replace(/[^\w.\- ]/g, '') },
      });
      const body = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !body.url) throw new Error(body.error ?? 'Upload failed');

      setForm((prev) => ({ ...prev, imageUrl: body.url! }));
      toast.success('Photo uploaded');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const variants = form.variants
      .filter((v) => v.label.trim() && v.price > 0)
      .map((v) => ({ ...v, mrp: v.mrp || v.price }));

    if (!form.name.trim() || variants.length === 0) {
      toast.error('Name and at least one pack size with a price are required');
      return;
    }

    const underpriced = variants.find((v) => v.mrp < v.price);
    if (underpriced) {
      toast.error(`${underpriced.label}: MRP cannot be lower than our price`);
      return;
    }

    const payload = {
      name: form.name.trim(),
      tamilName: form.tamilName.trim() || undefined,
      brand: form.brand.trim() || undefined,
      description: form.description.trim() || undefined,
      imageUrl: form.imageUrl.trim() || undefined,
      categoryId: form.categoryId,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      isAvailable: form.isAvailable,
      isBestseller: form.isBestseller,
      variants,
    };

    if (editingId) {
      await updateProduct(editingId, payload);
      toast.success('Product updated');
    } else {
      await createProduct(payload);
      toast.success('Product added');
    }

    setDialogOpen(false);
    await refresh();
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    await deleteProduct(deleteId);
    setDeleteId(null);
    toast.success('Product deleted');
    await refresh();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Search products…"
          className="max-w-xs"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="h-10 rounded-md border bg-background px-2 text-sm"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value as 'all' | 'in' | 'out')}
          className="h-10 rounded-md border bg-background px-2 text-sm"
        >
          <option value="all">All stock</option>
          <option value="in">In stock</option>
          <option value="out">Out of stock</option>
        </select>
        <span className="text-xs text-muted-foreground">
          {visible.length} of {products.length}
        </span>
        <Button onClick={openCreate} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          Add product
        </Button>
      </div>

      <div className="divide-y rounded-xl border">
        {visible.map((product) => (
          <div key={product.id} className="flex items-center gap-3 p-3">
            <ProductImage
              src={product.imageUrl}
              alt={product.name}
              categoryId={product.categoryId}
              className="h-12 w-12 shrink-0 rounded-md border"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{product.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {product.variants.map((v) => `${v.label} ${formatINR(v.price)}`).join(' · ')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void toggleStock(product)}
              className={cn(
                'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors',
                product.isAvailable
                  ? 'bg-primary/10 text-primary hover:bg-primary/20'
                  : 'bg-destructive/10 text-destructive hover:bg-destructive/20',
              )}
            >
              {product.isAvailable ? 'In stock' : 'Out of stock'}
            </button>
            <Button size="icon" variant="ghost" onClick={() => openEdit(product)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button size="icon" variant="ghost" onClick={() => setDeleteId(product.id)}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit product' : 'Add product'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <Label htmlFor="p-name">Name *</Label>
                <Input
                  id="p-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="p-tamil">Tamil name</Label>
                <Input
                  id="p-tamil"
                  value={form.tamilName}
                  onChange={(e) => setForm({ ...form, tamilName: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="p-brand">Brand</Label>
                <Input
                  id="p-brand"
                  value={form.brand}
                  onChange={(e) => setForm({ ...form, brand: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="p-category">Category</Label>
                <select
                  id="p-category"
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="p-image">Photo</Label>
              <div className="flex items-start gap-3">
                <ProductImage
                  src={form.imageUrl}
                  alt="Product preview"
                  categoryId={form.categoryId}
                  className="h-20 w-20 shrink-0 rounded-md border"
                />
                <div className="flex-1 space-y-2">
                  {isApiEnabled && (
                    <label className="flex h-9 w-fit cursor-pointer items-center gap-2 rounded-md border px-3 text-sm hover:bg-muted">
                      <Upload className="h-4 w-4" />
                      {uploading ? 'Uploading\u2026' : 'Upload photo'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploading}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void uploadImage(file);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  )}
                  <Input
                    id="p-image"
                    placeholder="/products/rice.jpg or https://\u2026"
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div>
              <Label htmlFor="p-desc">Description</Label>
              <Textarea
                id="p-desc"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="p-tags">Search keywords (comma separated)</Label>
              <Input
                id="p-tags"
                placeholder="arisi, ponni, rice"
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Pack sizes & prices *</Label>
              <div className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2 text-[11px] text-muted-foreground">
                <span>Pack size</span>
                <span>Our price</span>
                <span>MRP on pack</span>
                <span>Stock</span>
                <span className="w-9" />
              </div>
              {form.variants.map((variant, index) => (
                <div key={variant.id} className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2">
                  <Input
                    placeholder="1 kg"
                    value={variant.label}
                    onChange={(e) => setVariant(index, { label: e.target.value })}
                  />
                  <Input
                    type="number"
                    min={0}
                    placeholder="Price"
                    value={variant.price || ''}
                    onChange={(e) => setVariant(index, { price: Number(e.target.value) })}
                  />
                  <Input
                    type="number"
                    min={0}
                    placeholder="MRP"
                    value={variant.mrp || ''}
                    onChange={(e) => setVariant(index, { mrp: Number(e.target.value) })}
                  />
                  <Input
                    type="number"
                    min={0}
                    placeholder="Stock"
                    value={variant.stock}
                    onChange={(e) => setVariant(index, { stock: Number(e.target.value) })}
                  />
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        variants: prev.variants.filter((_, i) => i !== index),
                      }))
                    }
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <p className="text-[11px] text-muted-foreground">
                Enter the MRP exactly as printed on the pack. Leave it blank for loose goods like
                rice or vegetables — the discount badge only appears when MRP is above our price.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setForm((prev) => ({ ...prev, variants: [...prev.variants, emptyVariant()] }))
                }
              >
                <Plus className="mr-2 h-3 w-3" />
                Add pack size
              </Button>
            </div>

            <div className="flex flex-wrap gap-6">
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={form.isAvailable}
                  onCheckedChange={(v) => setForm({ ...form, isAvailable: v })}
                />
                Available
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Switch
                  checked={form.isBestseller}
                  onCheckedChange={(v) => setForm({ ...form, isBestseller: v })}
                />
                Bestseller
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingId ? 'Save changes' : 'Add product'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this product?</AlertDialogTitle>
            <AlertDialogDescription>
              It will be removed from the storefront. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
