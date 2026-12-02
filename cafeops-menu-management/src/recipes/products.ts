/**
 * Products: items a menu slot serves as bought, not cooked from a recipe (plain
 * yoghurt, tortillas, rice noodles, bamboo shoots…). CafeOps doesn't enrich them
 * and they need no certifying. The week's menu links them by name, like recipes.
 *
 * What we know depends on where it came from:
 *  - The menu sheet gives only the name, the distributor's item number and,
 *    sometimes, the GTIN ("Rice Noodle · Charlies Item #017-05035 · Gtin: 602569000097").
 *  - Once a case is scanned at the dock with the CafeOps scanner, the label data
 *    is known: QR, PO, pack, storage, allergens, ingredients… (Figma 790:40431).
 */

/** From the CafeOps scanner, when a case was received and scanned */
export interface ProductScan {
  /** The scanner's QR code on the case */
  qr: string;
  /** Purchase order it came in on */
  po: string;
  /** "05.12.2026 4:45PM" */
  received: string;
  /** How it's bought: "32 oz tub · 6 per case" */
  pack: string;
  /** One serving on the line */
  portion: string;
  utensil: string;
  storage: string;
  /** Contains, from the label */
  allergens: string[];
  dietLabels: string[];
  /** The label's ingredient statement */
  ingredients: string;
}

export interface Product {
  id: string;
  name: string;
  /** From the menu sheet: "Sysco" and "#4850954" */
  distributor?: string;
  itemNumber?: string;
  /** GTIN-14, when the menu sheet has it */
  gtin?: string;
  /** Present once the product has been scanned in */
  scan?: ProductScan;
}

export const PRODUCTS: Product[] = [
  {
    id: 'plain-yoghurt',
    name: 'Plain Yoghurt',
    distributor: 'Bay Foodservice',
    itemNumber: '#4719305',
    gtin: '00041383090714',
    scan: {
      qr: '38391',
      po: '3821394u',
      received: '05.12.2026 4:45PM',
      pack: '32 oz tub · 6 per case',
      portion: '6 oz',
      utensil: '6 oz scoop',
      storage: 'Refrigerated, 33–40 °F',
      allergens: ['Milk'],
      dietLabels: ['Vegetarian', 'Gluten-free'],
      ingredients: 'Cultured pasteurized grade A milk, live and active cultures (S. thermophilus, L. bulgaricus, L. acidophilus, Bifidobacterium).',
    },
  },
  // As the menu sheet lists it: name, item number and GTIN; not scanned yet
  { id: 'fresh-fruit-cup', name: 'Fresh Fruit Cup', distributor: 'Sysco', itemNumber: '#7230215', gtin: '79999459493' },
];

export const PRODUCT_BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));
export const PRODUCT_BY_NAME = new Map(PRODUCTS.map((p) => [p.name.toLowerCase(), p.id]));
