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
  const [form, setForm] = useState({
    isOpen: settings.isOpen,
    deliveryFee: String(settings.deliveryFee),
    minOrderValue: String(settings.minOrderValue),
    freeDeliveryAbove: String(settings.freeDeliveryAbove),
    servicePincodes: settings.servicePincodes.join(', '),
    upiId: settings.upiId,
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
      const count = await importStarterCatalog();
      toast.success(`Imported ${count} products`);
      await refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Import failed');
    } finally {
      setImporting(false);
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
            {importing ? 'Importing…' : 'Import starter catalog'}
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
