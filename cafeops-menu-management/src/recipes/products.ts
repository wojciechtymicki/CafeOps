/**
 * Products: items a menu slot serves as bought, not cooked from a recipe (plain
 * yoghurt, tortillas, grated cheese, lime wedges…). They come from the product
 * catalogue with their label data, so CafeOps doesn't enrich them at import and
 * they need no certifying. The week's menu links them by name, like recipes.
 */

export interface Product {
  id: string;
  name: string;
  /** GTIN-14 from the case label */
  gtin: string;
  /** Packshot */
  image: string;
  brand: string;
  /** How it's bought: "32 oz tub · 6 per case" */
  pack: string;
  /** One serving on the line */
  portion: string;
  utensil: string;
  storage: string;
  /** Contains, from the label */
  allergens: string[];
  /** "May contain" statement, from the label */
  mayContain: string[];
  dietLabels: string[];
  /** The label's ingredient statement */
  ingredients: string;
  supplier: string;
  itemNumber: string;
}

export const PRODUCTS: Product[] = [
  {
    id: 'plain-yoghurt',
    name: 'Plain Yoghurt',
    gtin: '00041383090714',
    image: '/product-photos/plain-yoghurt.svg',
    brand: 'Meadowfold Dairy',
    pack: '32 oz tub · 6 per case',
    portion: '6 oz',
    utensil: '6 oz scoop',
    storage: 'Refrigerated, 33–40 °F',
    allergens: ['Milk'],
    mayContain: [],
    dietLabels: ['Vegetarian', 'Gluten-free'],
    ingredients: 'Cultured pasteurized grade A milk, live and active cultures (S. thermophilus, L. bulgaricus, L. acidophilus, Bifidobacterium).',
    supplier: 'Bay Foodservice',
    itemNumber: '4719305',
  },
];

export const PRODUCT_BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));
export const PRODUCT_BY_NAME = new Map(PRODUCTS.map((p) => [p.name.toLowerCase(), p.id]));
