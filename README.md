# TM Sons Store

Quick-commerce storefront for **TM SONS மளிகை ஸ்டோர்** — a grocery, fancy and stationery shop
delivering to pincode 636453. Customers browse a Blinkit-style catalog, build a cart and place
orders; the shop owner manages products, prices and order status from an admin panel.

Runs entirely on Cloudflare's free tier: **Pages** for the app, **Pages Functions** for the API,
**D1** (SQLite) for the database.

---

## Features

### Storefront
- Category browsing across 11 categories with a sticky side rail
- Search across product name, Tamil name, brand and transliterations (typing `arisi` finds rice)
- Multiple pack sizes per product (5 kg / 26 kg / 75 kg rice sacks, sachet vs bottle, etc.)
- Blinkit-style `ADD` button that becomes a `− qty +` stepper
- Sticky cart bar and slide-in cart with a full bill breakdown
- Live delivery-fee and minimum-order feedback ("add ₹120 more for free delivery")
- Checkout with address, delivery slot, COD/UPI, and phone + pincode validation
- Every order also opens a pre-filled **WhatsApp message** to the shop as a delivery-safety net
- Order history and status tracking for the customer

### Admin (`/admin`)
- **Orders** — live list, status flow (Placed → Packed → Out for delivery → Delivered → Cancelled),
  today's order count and revenue
- **Products** — create/edit/delete, per-variant price, MRP and stock, photo upload from the
  phone, availability and bestseller flags, one-click starter-catalog import
- **Settings** — delivery fee, minimum order, free-delivery threshold, serviceable pincodes,
  UPI ID, and a store open/closed switch

### Catalog
115 products seeded from the shop's own shelves and handwritten rate board, including the rice
prices (Ponni, Amirdha Gold, RAG, AA PPT, AA White, SV, MR Idli Rice). All 115 have product
photos.

To replace the stock photos with the shop's own, drop phone photos into `photos-inbox/` named
after the product id and run `npm run photos` — they are auto-cropped to square, resized to
600x600 and optimised. The owner can also upload a photo per product directly from `/admin`.

---

## Tech stack

| Layer | Choice |
|---|---|
| UI | React 18, TypeScript, Vite 5, Tailwind CSS, shadcn/ui |
| Routing | React Router 6 |
| API | Cloudflare Pages Functions |
| Database | Cloudflare D1 (SQLite) |
| Image storage | Cloudflare KV |
| Auth | HMAC-signed session in an HttpOnly cookie |

---

## Project structure

```
functions/              Cloudflare Pages Functions (the API)
  _lib/                 auth, HTTP helpers, row mappers
  api/                  route handlers
migrations/             D1 schema migrations
public/
  products/             downloaded product photos
  shop/                 photos of the actual shop
scripts/
  fetch-product-images.mjs   downloads product photos
  smoke-api.ps1              end-to-end API test
src/
  components/           storefront + admin components
  context/              catalog and cart providers
  lib/                  types, config, catalog seed, data layer, API client
  pages/                routed pages
```

---

## Local development

**Requirements:** Node 22 (Wrangler needs it). Node 18 is the minimum for Vite.

```powershell
nvm use 22.11.0
npm install
```

### UI only — fast iteration

```powershell
npm run dev          # http://localhost:8080
```

No backend. The data layer falls back to `localStorage` seeded from
[src/lib/catalog.ts](src/lib/catalog.ts), so the UI is fully clickable. Orders stay in the browser.

### Full stack — API + D1

```powershell
npm run db:migrate:local    # once, creates the local SQLite database
npm run dev:cf              # http://localhost:8788
```

Local secrets live in `.dev.vars` (gitignored). Admin login is whatever password hash you put there.

### Smoke test

```powershell
powershell -ExecutionPolicy Bypass -File scripts/smoke-api.ps1
```

Exercises login, bad-password rejection, catalog import, order placement, minimum-order and
pincode validation, staff-only order reads, status updates and logout.

---

## API

Base path `/api`. Responses are JSON. Admin routes require the session cookie.

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `GET` | `/api/products` | public | List all products |
| `POST` | `/api/products` | admin | Create or upsert (accepts a single product or an array) |
| `PATCH` | `/api/products/:id` | admin | Update a product |
| `DELETE` | `/api/products/:id` | admin | Delete a product |
| `GET` | `/api/orders` | **admin** | List all orders |
| `POST` | `/api/orders` | public | Place an order |
| `PATCH` | `/api/orders/:id` | admin | Update order status |
| `GET` | `/api/settings` | public | Read store settings |
| `PATCH` | `/api/settings` | admin | Update store settings |
| `POST` | `/api/auth/session` | public | Log in, sets the session cookie |
| `GET` | `/api/auth/session` | public | Check whether the caller is signed in |
| `DELETE` | `/api/auth/session` | public | Log out, clears the cookie |
| `POST` | `/api/uploads` | admin | Upload a product photo, returns its URL |
| `GET` | `/api/images/:key` | public | Serve an uploaded photo |

### Placing an order

The browser sends **only ids and quantities**. The server looks every line up in D1 and recomputes
prices, delivery fee and total, so a tampered request cannot change what is charged.

```jsonc
POST /api/orders
{
  "items": [{ "productId": "ponni-boiled-rice", "variantId": "ponni-boiled-rice-v3", "qty": 1 }],
  "customer": {
    "name": "...", "phone": "9876543210",
    "address": "...", "landmark": "...", "pincode": "636453"
  },
  "slot": "Today 4 PM – 8 PM",
  "paymentMethod": "COD",
  "note": "optional"
}
```

Server-side rejections: store closed, unserviceable pincode, invalid phone, unknown or unavailable
product, insufficient stock, quantity outside 1–99, and item total below the minimum order value.

---

## Database

Three tables, defined in [migrations/0001_init.sql](migrations/0001_init.sql):

- **`products`** — catalog. `variants` and `tags` are JSON columns.
- **`orders`** — `items` and `customer` are JSON snapshots taken at order time, so later price
  edits never rewrite order history.
- **`store_settings`** — single row holding fees, thresholds and serviceable pincodes.

---

## Deployment

```powershell
nvm use 22.11.0
npx wrangler login
npx wrangler d1 create tmsons          # copy the id into wrangler.toml
npm run db:migrate                     # apply schema to remote D1
npx wrangler pages project create tmsons-store
npm run deploy
```

Then in **Pages → Settings → Environment variables**, add three secrets:

| Variable | Value |
|---|---|
| `ADMIN_USERNAME` | e.g. `admin` |
| `ADMIN_PASSWORD_HASH` | SHA-256 hex of the admin password |
| `SESSION_SECRET` | 32 random bytes, hex encoded |

Generate the last two:

```powershell
node -e "const c=require('crypto');console.log(c.createHash('sha256').update('YOUR_PASSWORD').digest('hex'));console.log(c.randomBytes(32).toString('hex'))"
```

Bind the D1 database under **Pages → Settings → Functions → D1 bindings**: variable `DB` → database
`tmsons`.

Finally open `/admin` → **Settings** → **Import starter catalog** to load the 115 products.

---

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Vite dev server, localStorage backend |
| `npm run dev:cf` | Build then serve with Wrangler (API + local D1) |
| `npm run build` | Production build into `dist/` |
| `npm run lint` | ESLint |
| `npm run images` | Download stock product photos into `public/products/` |
| `npm run photos` | Convert the shop's own phone photos in `photos-inbox/` into product images |
| `npm run db:migrate:local` | Apply migrations to the local D1 database |
| `npm run db:migrate` | Apply migrations to the remote D1 database |
| `npm run deploy` | Build and deploy to Cloudflare Pages |

---

## Security notes

- **Server-side pricing.** Order totals are always recalculated from the database.
- **Order privacy.** Orders hold names, phone numbers and addresses, so `GET /api/orders` is
  staff-only. Customers read their own orders from a copy in their browser rather than from an
  endpoint that could leak other people's data.
- **Credentials.** The admin password never reaches the database or the browser bundle — only its
  SHA-256 hash exists, as a Cloudflare secret. Comparison is constant-time.
- **Sessions.** HMAC-signed, 12-hour expiry, `HttpOnly` + `SameSite=Strict`. `Secure` is set on
  HTTPS and omitted on local HTTP so development works.
- **SQL.** All values are passed through `bind()`. The single place column names are interpolated
  uses a fixed allow-list.
- **Uploads.** Admin only, 3 MB cap, and the file type is decided by inspecting magic bytes rather
  than trusting the `Content-Type` header. Storage keys are generated server-side, so a crafted
  filename cannot escape the namespace.

### Not yet addressed

- **No rate limiting on login.** Add a Cloudflare WAF rate-limit rule on `/api/auth/session`
  before the site gets public traffic; the free plan includes one rule.
- **Stock is not decremented** when an order is placed; it is only validated.
- **No payment gateway.** COD and UPI are recorded as intent, collected on delivery.

---

## Known limitations

- Product photos come from Open Food Facts and Wikimedia Commons under their own licences.
  Replace them with the shop's own photos before commercial use — Open Food Facts images are
  CC-BY-SA, which carries attribution and share-alike obligations.
- Uploaded photos are stored in Workers KV rather than R2, because R2 needs billing enabled.
  That is fine at this scale; switch to R2 if the catalog grows into thousands of images.
- Tamil variety names on the rice rate board were transcribed from a photo and should be confirmed
  with the shop owner.
- The corporate network intercepts TLS. If `npm run images` fails with `fetch failed`, point Node
  at the Windows root certificates: `setx NODE_EXTRA_CA_CERTS "$env:USERPROFILE\corp-ca.pem"`.
