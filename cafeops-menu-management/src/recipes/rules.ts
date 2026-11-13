/** Reference data and rules: allergens, diet labels, MaitreG dish cards. */
import type { DishIcon } from '../maitreg/components/DishCardIcon/dish-icons';
import type { ImportedRecipe } from './types';

/** US major allergens, named as the CafeOps enrichment names them. */
export const MAJOR_ALLERGENS = ['Milk', 'Eggs', 'Fish', 'Shellfish', 'Tree Nuts', 'Peanuts', 'Wheat', 'Soybeans', 'Sesame'];

export const DIET_LABELS = ['Halal', 'Vegan', 'Vegetarian', 'Pescatarian', 'Gluten-free', 'Dairy-free', 'Nut-free'];

/** Diet label -> allergens it can't coexist with. */
export const DIET_CONFLICTS: Record<string, string[]> = {
  'Gluten-free': ['Wheat'],
  'Dairy-free': ['Milk'],
  'Nut-free': ['Tree Nuts', 'Peanuts'],
  Vegetarian: ['Fish', 'Shellfish'],
  Vegan: ['Fish', 'Shellfish', 'Milk', 'Eggs'],
};

export function conflictsOf(label: string, allergens: string[]): string[] {
  const set = new Set(allergens.map((a) => a.toLowerCase()));
  return (DIET_CONFLICTS[label] ?? []).filter((a) => set.has(a.toLowerCase()));
}

/** Diet labels still valid with these allergens (conflicting ones are hidden). */
export function visibleDietLabels(labels: string[], allergens: string[]): string[] {
  return labels.filter((l) => conflictsOf(l, allergens).length === 0);
}

/* ---------- MaitreG dish cards ---------- */


/** The enrichment's Primary Protein → MaitreG's dish icon (its Figma variant). */
const PROTEIN_ICONS: Record<string, DishIcon> = {
  beef: 'beef',
  poultry: 'poultry',
  chicken: 'poultry',
  pork: 'pork',
  lamb: 'lamb',
  fish: 'fish',
  shellfish: 'shellfish',
  egg: 'egg',
  eggs: 'egg',
  dairy: 'dairy',
  tofu: 'tofu',
  soy: 'tofu',
  seitan: 'meat-alternatives',
  'meat alternatives': 'meat-alternatives',
  legumes: 'legumes',
  mushroom: 'mushroom',
  mushrooms: 'mushroom',
  vegetables: 'vegetable',
  vegetable: 'vegetable',
  grains: 'pasta-grains',
  rice: 'pasta-grains',
  noodles: 'pasta-grains',
};

/** MaitreG's fallback while Fork & Knife isn't drawn is the vegetable. */
export function iconForProtein(protein: string): DishIcon {
  return PROTEIN_ICONS[protein.trim().toLowerCase()] ?? 'vegetable';
}

export type CardKind = 'big' | 'mid' | 'small';

/**
 * The card MaitreG gives this dish: its `cardKind` rules (Figma "dish card",
 * 4953:30446), read from what the recipe book says. First rule that fits:
 * main / salad / pizza / soup → big · a sub-recipe (component) → small ·
 * a drink → mid · 1–2 ingredients → small · otherwise mid.
 */
export function cardKindFor(r: ImportedRecipe, ingredientCount: number): { kind: CardKind; why: string } {
  const cat = `${r.categories.recipeCategory} ${r.categories.productionArea}`.toLowerCase();
  if (/main entr|entree|salad|soup|broth|pizza|flatbread/.test(cat)) return { kind: 'big', why: 'a main, salad, pizza or soup' };
  if (r.tab.includes('(sub)') || r.usedIn.length > 0 || r.enrichment.subRecipe) return { kind: 'small', why: 'a component (used in another recipe)' };
  if (/beverage|drink/.test(cat)) return { kind: 'mid', why: 'a drink' };
  if (ingredientCount <= 2) return { kind: 'small', why: 'one or two ingredients' };
  return { kind: 'mid', why: 'a side or other dish' };
}

/** The one diet tag a big card has room for: Vegan › Vegetarian › Halal. */
export function dietTag(labels: string[]): string | undefined {
  return ['Vegan', 'Vegetarian', 'Halal'].find((d) => labels.includes(d));
}
