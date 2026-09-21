// Emits the bundled catalog as SQL so it can be loaded straight into D1:
//   node scripts/export-catalog-sql.mjs
//   npx wrangler d1 execute tmsons --remote --file=tmp/catalog.sql
//
// Upserts by product id, so re-running refreshes names, prices and categories
// without creating duplicates or disturbing anything the shop added by hand.

import { mkdir, writeFile, rm } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TMP = join(ROOT, 'tmp');
const BUNDLE = join(TMP, 'catalog.bundle.mjs');
const OUT = join(TMP, 'catalog.sql');

const sqlText = (value) =>
  value === undefined || value === null ? 'null' : `'${String(value).replace(/'/g, "''")}'`;

const main = async () => {
  await mkdir(TMP, { recursive: true });

  await build({
    entryPoints: [join(ROOT, 'src', 'lib', 'catalog', 'index.ts')],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: BUNDLE,
    logLevel: 'error',
  });

  const { SEED_PRODUCTS } = await import(pathToFileURL(BUNDLE).href);

  const statements = SEED_PRODUCTS.map((p) =>
    'insert into products (id, name, tamil_name, brand, description, image_url, category_id, ' +
    'variants, tags, is_available, is_bestseller) values (' +
    [
      sqlText(p.id),
      sqlText(p.name),
      sqlText(p.tamilName),
      sqlText(p.brand),
      sqlText(p.description),
      sqlText(p.imageUrl),
      sqlText(p.categoryId),
      sqlText(JSON.stringify(p.variants)),
      sqlText(JSON.stringify(p.tags)),
      p.isAvailable ? 1 : 0,
      p.isBestseller ? 1 : 0,
    ].join(', ') +
    ') on conflict(id) do update set name = excluded.name, tamil_name = excluded.tamil_name, ' +
    'brand = excluded.brand, description = excluded.description, image_url = excluded.image_url, ' +
    'category_id = excluded.category_id, variants = excluded.variants, tags = excluded.tags, ' +
    'is_bestseller = excluded.is_bestseller;',
  );

  await writeFile(OUT, statements.join('\n'), 'utf8');
  await rm(BUNDLE, { force: true });

  console.log(`Wrote ${statements.length} products to ${OUT}`);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
