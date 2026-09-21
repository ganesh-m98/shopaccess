// Turns the shop's own phone photos into web-ready product images.
//
//   1. Drop photos into  photos-inbox/  named after the product id, e.g.
//        photos-inbox/toor-dal.jpg
//        photos-inbox/aavin-milk.png
//   2. npm run photos
//
// Each photo is centre-cropped to a square, resized to 600x600, white-matted
// (so transparent PNGs don't go grey on the card) and written to
// public/products/<id>.jpg, replacing any stock image already there.
//
// Use --dry-run to see what would happen without writing anything.

import { mkdir, readdir, readFile, writeFile, access } from 'node:fs/promises';
import { join, dirname, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const INBOX = join(ROOT, 'photos-inbox');
const OUT_DIR = join(ROOT, 'public', 'products');
const CATALOG_DIR = join(ROOT, 'src', 'lib', 'catalog');

const DRY_RUN = process.argv.includes('--dry-run');
const SIZE = 600;
const ACCEPTED = new Set(['.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif']);

const knownProductIds = async () => {
  const files = await readdir(CATALOG_DIR);
  const parts = await Promise.all(
    files.filter((f) => f.endsWith('.ts')).map((f) => readFile(join(CATALOG_DIR, f), 'utf8')),
  );
  const ids = new Set();

  for (const line of parts.join('\n').split('\n')) {
    const id = line.match(/\bid:\s*['"]([^'"]+)['"]/)?.[1];
    if (id && line.includes('categoryId')) ids.add(id);
  }
  return ids;
};

const process_ = async (file, ids) => {
  const id = basename(file, extname(file));
  const source = join(INBOX, file);
  const destination = join(OUT_DIR, `${id}.jpg`);

  const image = sharp(source).rotate(); // honours EXIF orientation from phones
  const { width, height } = await image.metadata();
  const side = Math.min(width, height);

  if (DRY_RUN) {
    return { id, note: `${width}x${height} -> ${SIZE}x${SIZE}`, known: ids.has(id) };
  }

  const output = await image
    .extract({
      left: Math.floor((width - side) / 2),
      top: Math.floor((height - side) / 2),
      width: side,
      height: side,
    })
    .resize(SIZE, SIZE, { fit: 'cover' })
    .flatten({ background: '#ffffff' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();

  await writeFile(destination, output);
  return { id, note: `${Math.round(output.byteLength / 1024)} KB`, known: ids.has(id) };
};

const main = async () => {
  if (!(await access(INBOX).then(() => true, () => false))) {
    await mkdir(INBOX, { recursive: true });
    console.log(`Created ${INBOX}\nDrop photos named <product-id>.jpg in there, then re-run.`);
    return;
  }

  await mkdir(OUT_DIR, { recursive: true });
  const ids = await knownProductIds();
  const files = (await readdir(INBOX)).filter((f) => ACCEPTED.has(extname(f).toLowerCase()));

  if (files.length === 0) {
    console.log(`No images found in ${INBOX}`);
    return;
  }

  console.log(`${DRY_RUN ? '[dry run] ' : ''}Processing ${files.length} photo(s)…\n`);

  const unknown = [];
  let done = 0;

  for (const file of files) {
    try {
      const { id, note, known } = await process_(file, ids);
      if (!known) unknown.push(id);
      console.log(`  ${known ? '+' : '?'} ${id.padEnd(28)} ${note}`);
      done += 1;
    } catch (error) {
      console.log(`  ! ${file}: ${error.message}`);
    }
  }

  console.log(`\n${DRY_RUN ? 'Would process' : 'Processed'} ${done} photo(s).`);

  if (unknown.length) {
    console.log(
      `\n? These filenames do not match a product id in catalog.ts, so nothing will show them:\n  ${unknown.join('\n  ')}\n` +
        '  Rename the file to the product id, or add the product in /admin and set its image URL.',
    );
  }
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
