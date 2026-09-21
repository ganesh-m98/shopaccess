import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useCatalog } from '@/context/CatalogContext';
import { changeAdminCredentials, importStarterCatalog, saveSettings } from '@/lib/db';
import { isApiEnabled } from '@/lib/api';

export const AdminSettings = () => {
  const { settings, refresh } = useCatalog();
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState('');
  const [form, setForm] = useState({
    isOpen: settings.isOpen,
    deliveryFee: String(settings.deliveryFee),
    minOrderValue: String(settings.minOrderValue),
    freeDeliveryAbove: String(settings.freeDeliveryAbove),
    servicePincodes: settings.servicePincodes.join(', '),
    upiId: settings.upiId,
    shopLat: String(settings.shopLat),
    shopLng: String(settings.shopLng),
    ratePerKm: String(settings.ratePerKm),
    minDeliveryFee: String(settings.minDeliveryFee),
    maxDistanceKm: String(settings.maxDistanceKm),
    roadFactor: String(settings.roadFactor),
  });
  const [creds, setCreds] = useState({
    currentPassword: '',
    newUsername: '',
    newPassword: '',
    confirmPassword: '',
  });

  const saveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveSettings({
      isOpen: form.isOpen,
      deliveryFee: Number(form.deliveryFee),
      minOrderValue: Number(form.minOrderValue),
      freeDeliveryAbove: Number(form.freeDeliveryAbove),
      servicePincodes: form.servicePincodes.split(',').map((p) => p.trim()).filter(Boolean),
      upiId: form.upiId.trim(),
      shopLat: Number(form.shopLat),
      shopLng: Number(form.shopLng),
      ratePerKm: Number(form.ratePerKm),
      minDeliveryFee: Number(form.minDeliveryFee),
      maxDistanceKm: Number(form.maxDistanceKm),
      roadFactor: Number(form.roadFactor),
    });
    toast.success('Store settings saved');
    await refresh();
  };

  const saveCreds = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creds.newPassword !== creds.confirmPassword) {
      toast.error("Passwords don't match");
      return;
    }
    if (creds.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    const ok = await changeAdminCredentials(
      creds.currentPassword,
      creds.newUsername,
      creds.newPassword,
    );
    if (ok) {
      toast.success('Admin credentials updated');
      setCreds({ currentPassword: '', newUsername: '', newPassword: '', confirmPassword: '' });
    } else {
      toast.error('Current password is incorrect');
    }
  };

  const importCatalog = async () => {
    setImporting(true);
    try {
      const count = await importStarterCatalog((done, total) =>
        setImportProgress(`${done}/${total}`),
      );
      toast.success(`Imported ${count} products`);
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Import failed');
    } finally {
      setImporting(false);
      setImportProgress('');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3 rounded-xl border p-4 lg:col-span-2">
        <h2 className="text-sm font-semibold">Backend</h2>
        <p className="text-sm">
          {isApiEnabled ? (
            <span className="text-primary">
              Connected to Cloudflare D1 — products and orders are shared across all devices.
            </span>
          ) : (
            <span className="text-destructive">
              Running in local preview mode. Data lives only in this browser, so customer orders
              will not reach you. Deploy to Cloudflare Pages for the shared database.
            </span>
          )}
        </p>
        {isApiEnabled && (
          <Button variant="outline" size="sm" onClick={importCatalog} disabled={importing}>
            {importing ? `Importing ${importProgress}…` : 'Import starter catalog'}
          </Button>
        )}
      </div>

      <form onSubmit={saveStore} className="space-y-4 rounded-xl border p-4">
        <h2 className="text-sm font-semibold">Store settings</h2>

        <label className="flex items-center gap-3 text-sm">
          <Switch
            checked={form.isOpen}
            onCheckedChange={(v) => setForm({ ...form, isOpen: v })}
          />
          Store is open for orders
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <Label htmlFor="fee">Delivery fee (₹)</Label>
            <Input
              id="fee"
              type="number"
              min={0}
              value={form.deliveryFee}
              onChange={(e) => setForm({ ...form, deliveryFee: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="min">Minimum order (₹)</Label>
            <Input
              id="min"
              type="number"
              min={0}
              value={form.minOrderValue}
              onChange={(e) => setForm({ ...form, minOrderValue: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="free">Free delivery above (₹)</Label>
            <Input
              id="free"
              type="number"
              min={0}
              value={form.freeDeliveryAbove}
              onChange={(e) => setForm({ ...form, freeDeliveryAbove: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="upi">UPI ID</Label>
            <Input
              id="upi"
              placeholder="shop@upi"
              value={form.upiId}
              onChange={(e) => setForm({ ...form, upiId: e.target.value })}
            />
          </div>
        </div>

        <div>
          <Label htmlFor="pins">Serviceable pincodes (comma separated)</Label>
          <Input
            id="pins"
            value={form.servicePincodes}
            onChange={(e) => setForm({ ...form, servicePincodes: e.target.value })}
          />
          <p className="mt-1 text-[11px] text-muted-foreground">
            Used only when the customer does not share their location.
          </p>
        </div>

        <div className="space-y-3 rounded-lg border p-3">
          <h3 className="text-sm font-semibold">Distance-based delivery</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="lat">Shop latitude</Label>
              <Input
                id="lat"
                value={form.shopLat}
                onChange={(e) => setForm({ ...form, shopLat: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="lng">Shop longitude</Label>
              <Input
                id="lng"
                value={form.shopLng}
                onChange={(e) => setForm({ ...form, shopLng: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="rate">Rate per km (₹)</Label>
              <Input
                id="rate"
                type="number"
                min={0}
                value={form.ratePerKm}
                onChange={(e) => setForm({ ...form, ratePerKm: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="minfee">Minimum delivery fee (₹)</Label>
              <Input
                id="minfee"
                type="number"
                min={0}
                value={form.minDeliveryFee}
                onChange={(e) => setForm({ ...form, minDeliveryFee: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="maxkm">Maximum distance (km)</Label>
              <Input
                id="maxkm"
                type="number"
                min={0.1}
                step={0.1}
                value={form.maxDistanceKm}
                onChange={(e) => setForm({ ...form, maxDistanceKm: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="roadf">Road factor</Label>
              <Input
                id="roadf"
                type="number"
                min={1}
                max={3}
                step={0.05}
                value={form.roadFactor}
                onChange={(e) => setForm({ ...form, roadFactor: e.target.value })}
              />
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Distance is measured in a straight line from the shop. Raise the road factor above 1
            if real routes run noticeably longer — 1.3 adds 30%. Orders beyond the maximum
            distance are refused.
          </p>
        </div>

        <Button type="submit">Save settings</Button>
      </form>

      <form onSubmit={saveCreds} className="space-y-4 rounded-xl border p-4">
        <h2 className="text-sm font-semibold">Admin credentials</h2>
        {isApiEnabled ? (
          <p className="text-sm text-muted-foreground">
            The admin password is stored as a Cloudflare secret, not in the database. Change it in
            the Pages dashboard under Settings → Environment variables →{' '}
            <code className="rounded bg-muted px-1">ADMIN_PASSWORD_HASH</code>, using the SHA-256
            hash of the new password.
          </p>
        ) : (
          <>
        <div>
          <Label htmlFor="cur">Current password *</Label>
          <Input
            id="cur"
            type="password"
            required
            autoComplete="current-password"
            value={creds.currentPassword}
            onChange={(e) => setCreds({ ...creds, currentPassword: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="newuser">New username (optional)</Label>
          <Input
            id="newuser"
            value={creds.newUsername}
            onChange={(e) => setCreds({ ...creds, newUsername: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="newpass">New password *</Label>
          <Input
            id="newpass"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={creds.newPassword}
            onChange={(e) => setCreds({ ...creds, newPassword: e.target.value })}
          />
        </div>
        <div>
          <Label htmlFor="confpass">Confirm new password *</Label>
          <Input
            id="confpass"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={creds.confirmPassword}
            onChange={(e) => setCreds({ ...creds, confirmPassword: e.target.value })}
          />
        </div>
        <Button type="submit" variant="outline">
          Update credentials
        </Button>
        <p className="text-[11px] text-muted-foreground">
          Local preview only. In production the password is a Cloudflare secret.
        </p>
          </>
        )}
      </form>
    </div>
  );
};
