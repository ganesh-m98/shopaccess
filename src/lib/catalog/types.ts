export type VariantSeed = [label: string, price: number, mrp?: number];

export interface ProductSeed {
  id: string;
  name: string;
  tamilName?: string;
  brand?: string;
  categoryId: string;
  variants: VariantSeed[];
  tags?: string[];
  bestseller?: boolean;
  description?: string;
}
