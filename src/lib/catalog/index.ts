import type { Product, Variant } from '../types';
import type { ProductSeed, VariantSeed } from './types';
import { CATEGORIES } from './categories';
import { STAPLES, DALS } from './staples';
import { OILS, MASALA } from './cooking';
import { DAIRY, SNACKS } from './dairy-snacks';
import { PRODUCE, PERSONAL } from './produce-personal';
import { HOME, BABY, HEALTH } from './home-baby-health';
import { POOJA, STATIONERY } from './pooja-stationery';

export { CATEGORIES, getCategory } from './categories';

/**
 * Ids that have a downloaded photo in public/products. Everything else renders
 * the category icon until the shop uploads its own picture from /admin.
 */
const WITH_PHOTO = new Set([
  'a4-sheets', 'aa-ppt-ponni-rice', 'aa-white-ponni-rice', 'aachi-biryani-masala',
  'aachi-chicken-masala', 'aachi-garam-masala', 'aavin-milk', 'agarbatti', 'amirdha-gold-rice',
  'ball-pen', 'banana', 'bangles', 'basmati-rice', 'bath-soap', 'black-chana', 'broom', 'butter',
  'camphor', 'chana-dal', 'chik-shampoo', 'chocolate', 'clinic-plus-shampoo', 'coconut-oil',
  'coconut', 'coffee-powder', 'comfort-fabric-conditioner', 'coriander-leaves', 'cotton-wicks',
  'cream-biscuit', 'cumin-seeds', 'curd', 'curry-leaves', 'dalda-vanaspati', 'detergent-bar',
  'detergent-powder', 'duets-ice-cream', 'exo-dishwash-bar', 'fenugreek', 'fevikwik',
  'garbage-bags', 'garlic', 'geometry-box', 'ghee', 'gillette-guard-blade', 'gingelly-oil',
  'ginger', 'glow-lovely-cream', 'green-chilli', 'green-gram', 'groundnut', 'hair-band',
  'hair-clips', 'hair-oil', 'horlicks', 'jaggery', 'kulfi', 'kumkum-sandal', 'le-scoope-cup',
  'lemon', 'maida', 'marie-biscuit', 'matchbox', 'mineral-water', 'mixture', 'moong-dal',
  'mosquito-coil', 'mr-idli-rice', 'murukku', 'mustard-seeds', 'notebook-long', 'notebook-short',
  'onion', 'paneer', 'pass-pass', 'pencil-box', 'pepper', 'pepsi', 'phenyl', 'poha',
  'ponni-boiled-rice', 'ponvandu-shampoo', 'pooja-oil', 'potato-chips', 'potato', 'rag-ponni-rice',
  'ragi-flour', 'rava', 'rich-garlic-pickle', 'rusk', 'sakthi-chilli-powder',
  'sakthi-coriander-powder', 'sakthi-rasam-powder', 'sakthi-sambar-powder',
  'sakthi-turmeric-powder', 'salt', 'sanitary-pads', 'school-bag', 'scrub-pad', 'small-onion',
  'sugar', 'sunflower-oil', 'sv-ponni-rice', 'talcum-powder', 'tamarind', 'tea-powder',
  'toilet-cleaner', 'tomato', 'toor-dal', 'toothbrush', 'toothpaste', 'toys', 'urad-dal',
  'vibhuti', 'vim-liquid', 'wheat-flour',
]);

const ALL_SEEDS: ProductSeed[] = [
  ...STAPLES, ...DALS, ...OILS, ...MASALA, ...DAIRY, ...SNACKS,
  ...PRODUCE, ...PERSONAL, ...HOME, ...BABY, ...HEALTH, ...POOJA, ...STATIONERY,
];

const buildVariants = (productId: string, seeds: VariantSeed[]): Variant[] =>
  seeds.map(([label, price, mrp], index) => ({
    id: `${productId}-v${index + 1}`,
    label,
    price,
    mrp: mrp ?? price,
    stock: 50,
  }));

export const SEED_PRODUCTS: Product[] = ALL_SEEDS.map((seed) => ({
  id: seed.id,
  name: seed.name,
  tamilName: seed.tamilName,
  brand: seed.brand,
  description: seed.description,
  imageUrl: WITH_PHOTO.has(seed.id) ? `/products/${seed.id}.jpg` : undefined,
  categoryId: seed.categoryId,
  variants: buildVariants(seed.id, seed.variants),
  tags: seed.tags ?? [],
  isAvailable: true,
  isBestseller: seed.bestseller ?? false,
  createdAt: new Date('2026-01-01').toISOString(),
}));

const duplicates = ALL_SEEDS.map((s) => s.id).filter((id, i, all) => all.indexOf(id) !== i);
if (duplicates.length) {
  throw new Error(`Duplicate product ids in catalog: ${duplicates.join(', ')}`);
}

const knownCategories = new Set(CATEGORIES.map((c) => c.id));
const orphans = ALL_SEEDS.filter((s) => !knownCategories.has(s.categoryId)).map((s) => s.id);
if (orphans.length) {
  throw new Error(`Products pointing at unknown categories: ${orphans.join(', ')}`);
}
