// Downloads a stock photo for every product in src/lib/catalog.ts into public/products/.
// Sources: Open Food Facts (real FMCG pack shots), then Wikimedia Commons.
// Run with: npm run images   (add --force to re-download existing files)

import { mkdir, readFile, readdir, writeFile, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = join(ROOT, 'public', 'products');
const CATALOG_DIR = join(ROOT, 'src', 'lib', 'catalog');

const FORCE = process.argv.includes('--force');
const MAX_BYTES = 2 * 1024 * 1024;
const UA = 'TMSonsStore/1.0 (catalog image fetcher)';

const exists = async (path) => access(path).then(() => true, () => false);

// Search terms for items whose catalog name alone returns nothing useful.
const ALIASES = {
  'sakthi-chilli-powder': ['red chilli powder', 'chili powder spice'],
  'sakthi-coriander-powder': ['coriander powder', 'ground coriander'],
  'sakthi-sambar-powder': ['sambar masala', 'sambar powder spice'],
  'sakthi-rasam-powder': ['rasam powder', 'rasam masala'],
  'aachi-chicken-masala': ['chicken masala powder', 'curry masala'],
  'rich-garlic-pickle': ['garlic pickle', 'indian pickle jar'],
  curd: ['yogurt', 'plain curd dahi'],
  paneer: ['paneer cheese', 'indian cottage cheese'],
  'le-scoope-cup': ['vanilla ice cream cup', 'ice cream'],
  tomato: ['tomatoes', 'tomato fruit'],
  'ponvandu-shampoo': ['shampoo sachet', 'shampoo bottle'],
  'exo-dishwash-bar': ['dishwashing bar soap', 'dish soap bar'],
  'vim-liquid': ['dishwashing liquid', 'dish soap'],
  'toilet-cleaner': ['toilet cleaner bottle', 'bathroom cleaner'],
  fevikwik: ['super glue', 'cyanoacrylate adhesive'],
  'kumkum-sandal': ['kumkum powder', 'sindoor'],
  'hair-band': ['hair tie', 'elastic hair band'],
  'amirdha-gold-rice': ['rice sack', 'white rice grains'],
  'rag-ponni-rice': ['ponni rice', 'white rice grains'],
  'aa-ppt-ponni-rice': ['ponni rice', 'raw rice grains'],
  'aa-white-ponni-rice': ['white rice', 'rice grains'],
};

const readCatalogSource = async () => {
  const files = await readdir(CATALOG_DIR);
  const parts = await Promise.all(
    files.filter((f) => f.endsWith('.ts')).map((f) => readFile(join(CATALOG_DIR, f), 'utf8')),
  );
  return parts.join('\n');
};

const parseCatalog = async () => {
  const source = await readCatalogSource();
  const entries = [];

  for (const line of source.split('\n')) {
    const id = line.match(/\bid:\s*['"]([^'"]+)['"]/)?.[1];
    const name = line.match(/\bname:\s*['"]([^'"]+)['"]/)?.[1];
    if (!id || !name || !line.includes('categoryId')) continue;

    const brand = line.match(/\bbrand:\s*['"]([^'"]+)['"]/)?.[1];
    // Narrowest query first, then progressively broader ones.
    const queries = [
      brand ? `${brand} ${name}` : null,
      name,
      ...(ALIASES[id] ?? []),
    ].filter(Boolean);

    entries.push({ id, queries });
  }
  return entries;
};

const fromOpenFoodFacts = async (query) => {
  const url =
    'https://world.openfoodfacts.org/cgi/search.pl' +
    `?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=5`;

  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return null;

  const data = await res.json();
  const hit = (data.products ?? []).find((p) => p.image_front_url || p.image_url);
  return hit ? hit.image_front_url || hit.image_url : null;
};

const fromWikimedia = async (query) => {
  const url =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*' +
    `&generator=search&gsrnamespace=6&gsrlimit=1&gsrsearch=${encodeURIComponent(query)}` +
    '&prop=imageinfo&iiprop=url&iiurlwidth=600';

  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return null;

  const pages = (await res.json())?.query?.pages ?? {};
  const first = Object.values(pages)[0];
  return first?.imageinfo?.[0]?.thumburl ?? null;
};

const download = async (url, destination) => {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) return false;

  if (!(res.headers.get('content-type') ?? '').startsWith('image/')) return false;

  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.byteLength === 0 || buffer.byteLength > MAX_BYTES) return false;

  await writeFile(destination, buffer);
  return true;
};

const main = async () => {
  await mkdir(OUT_DIR, { recursive: true });
  const products = await parseCatalog();
  console.log(`Found ${products.length} products in the catalog.`);

  let downloaded = 0;
  let skipped = 0;
  const missing = [];

  for (const { id, queries } of products) {
    const destination = join(OUT_DIR, `${id}.jpg`);

    if (!FORCE && (await exists(destination))) {
      skipped += 1;
      continue;
    }

    let saved = false;
    for (const query of queries) {
      try {
        const url = (await fromOpenFoodFacts(query)) ?? (await fromWikimedia(query));
        if (url && (await download(url, destination))) {
          saved = true;
          break;
        }
      } catch (error) {
        console.warn(`  ! ${id} ("${query}"): ${error.cause?.code ?? error.message}`);
      }
      await new Promise((resolve) => setTimeout(resolve, 350));
    }

    if (saved) {
      downloaded += 1;
      console.log(`  + ${id}`);
    } else {
      missing.push(id);
      console.log(`  - ${id} (no image found)`);
    }

    // Be polite to the public APIs.
    await new Promise((resolve) => setTimeout(resolve, 350));
  }

  console.log(`\nDownloaded ${downloaded}, skipped ${skipped}, missing ${missing.length}.`);
  if (missing.length) {
    console.log('Add images for these manually via /admin:\n  ' + missing.join('\n  '));
  }
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
