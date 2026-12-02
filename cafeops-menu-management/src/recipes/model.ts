/**
 * The recipe as shown and edited on the dish page.
 *
 * Every value remembers where it came from: the spreadsheet ('sheet'), the
 * CafeOps enrichment ('cafeops'), or a person editing the page ('user').
 * Editing a CafeOps value makes it the user's.
 */
import type { DishIcon } from '../maitreg/components/DishCardIcon/dish-icons';
import { iconForProtein } from './rules';
import type { ImportedRecipe, IngredientLink } from './types';
import { fmt, parsePortion } from './units';

export type Source = 'sheet' | 'cafeops' | 'user';
export interface Field<T> {
  value: T;
  source: Source;
}

export interface IngredientRow {
  uid: string;
  kind: 'item' | 'heading';
  name: string;
  link?: IngredientLink;
  prep: string;
  /** As typed; parsed for conversions. */
  amount: string;
  unit: string;
  upc: string;
}

export interface StepRow {
  uid: string;
  kind: 'step' | 'heading';
  text: string;
}

export interface Recipe {
  id: string;
  tab: string;
  /** Set only by Certify Recipe (optional on Recipes, required in the menu review); editing CafeOps values never certifies */
  certified?: boolean;
  title: Field<string>;
  concept: Field<string>;
  mealPeriod: Field<string>;
  chef: Field<string>;
  date: Field<string>;
  photo: Field<string | null>;
  ingredients: IngredientRow[];
  ingredientNotes: Field<string>;
  allergens: Field<string[]>; // as on the recipe card
  standardAllergens: Field<string[]>; // CafeOps: normalized to the major allergens
  dietLabels: Field<string[]>; // CafeOps
  steps: StepRow[];
  yieldAmount: Field<string>;
  yieldUnit: Field<string>;
  servings: Field<string>;
  servingAmount: Field<string>;
  servingUnit: Field<string>;
  /** One serving, e.g. 4 oz (the sheet's free text, split into amount + unit) */
  portionAmount: Field<string>;
  portionUnit: Field<string>;
  utensil: Field<string>;
  chefNotes: Field<string>;
  additionalNotes: Field<string>;
  // Googler
  description: Field<string>;
  dinerIngredients: Field<string>;
  mainFlavour: Field<string>;
  cuisine: Field<string>;
  mainProtein: Field<string>;
  prepTime: Field<string>;
  recipeCategory: Field<string>;
  googleStation: Field<string>;
  productionArea: Field<string>;
  /** MaitreG dish artwork shown as the diner thumbnail and on dish cards. */
  dishIcon: Field<DishIcon>;
}

let n = 0;
export const uid = () => `u${++n}`;

const sheet = <T>(value: T): Field<T> => ({ value, source: 'sheet' });
const cafeops = <T>(value: T): Field<T> => ({ value, source: 'cafeops' });

export function fromImport(r: ImportedRecipe): Recipe {
  const e = r.enrichment;
  return {
    id: r.id,
    tab: r.tab,
    title: sheet(r.title),
    concept: sheet(r.concept),
    mealPeriod: sheet(r.mealPeriod),
    chef: sheet(r.chef),
    date: sheet(r.date),
    photo: sheet(r.photo),
    ingredients: r.ingredients.map((i) => ({
      uid: uid(),
      kind: i.kind,
      name: i.name,
      link: i.link,
      prep: i.prep,
      amount: i.amount === null ? '' : fmt(i.amount, 4),
      unit: i.unit,
      upc: i.upc,
    })),
    ingredientNotes: sheet(r.ingredientNotes),
    allergens: sheet(r.allergens),
    standardAllergens: cafeops(e.allergens),
    dietLabels: cafeops(e.dietLabels),
    steps: r.procedure.map((p) => ({ uid: uid(), kind: p.kind, text: p.text })),
    yieldAmount: sheet(r.yield.amount === null ? '' : fmt(r.yield.amount, 4)),
    yieldUnit: sheet(r.yield.unit),
    servings: sheet(r.servings.count === null ? '' : fmt(r.servings.count, 0)),
    servingAmount: sheet(r.servings.weight.amount === null ? '' : fmt(r.servings.weight.amount, 4)),
    servingUnit: sheet(r.servings.weight.unit),
    portionAmount: sheet(parsePortion(r.portionSize).amount),
    portionUnit: sheet(parsePortion(r.portionSize).unit),
    utensil: sheet(r.utensil),
    chefNotes: sheet(r.chefNotes),
    additionalNotes: sheet(r.platingInstructions),
    description: cafeops(e.description),
    dinerIngredients: cafeops(e.ingredients),
    mainFlavour: cafeops(e.flavor.join(', ')),
    cuisine: cafeops(e.cuisine),
    mainProtein: cafeops(e.primaryProtein),
    // Entered by hand on the recipe sheet, not CafeOps data: plain sheet value, no CafeOps marker, nothing to accept
    prepTime: sheet(e.prepTime === null ? '' : fmt(e.prepTime, 0)),
    recipeCategory: sheet(r.categories.recipeCategory),
    googleStation: sheet(r.categories.googleStation),
    productionArea: sheet(r.categories.productionArea),
    dishIcon: cafeops(iconForProtein(e.primaryProtein)),
  };
}

/** Keys of Recipe whose values are Field<…>. */
export type FieldKey = {
  [K in keyof Recipe]-?: Recipe[K] extends Field<unknown> ? K : never;
}[keyof Recipe];
