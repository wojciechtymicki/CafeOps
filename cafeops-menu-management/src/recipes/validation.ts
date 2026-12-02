/**
 * Required data: the fields the recipe-book template marks in red (pink cells
 * on the "Recipe Card" tab). A recipe can't finish review until each is filled.
 *
 *  - Ingredients and procedure fail with no entries at all.
 *  - Allergens (as on the recipe card) fail when empty; "None" is a valid answer and passes.
 *  - Every other field fails when blank.
 *
 * Meal period isn't required: at import it's only a suggested serving time, and
 * chefs set it when they build the menu (a menu slot gives the dish its meal).
 * Google station isn't required either: when it's missing it reads "Not provided".
 */
import type { Recipe } from './model';
import type { TabId } from './store';
import { parseAmount } from './units';

/** The allergen value that says "this dish has none". */
export const NO_ALLERGENS = 'None';

export type IssueKey =
  | 'title'
  | 'concept'
  | 'mealPeriod'
  | 'chef'
  | 'date'
  | 'ingredients'
  | 'allergens'
  | 'procedure'
  | 'portionSize'
  | 'yield'
  | 'utensil'
  | 'googleStation'
  | 'productionArea';

export interface Issue {
  key: IssueKey;
  /** How the banner names it: "… weren't imported: ingredients and yield." */
  name: string;
  /** The tab that shows the field. */
  tab: TabId;
}

const blank = (s: string) => !s.trim();

const RULES: { key: IssueKey; name: string; tab: TabId; missing: (r: Recipe) => boolean }[] = [
  { key: 'title', name: 'recipe name', tab: 'kitchen', missing: (r) => blank(r.title.value) },
  { key: 'ingredients', name: 'ingredients', tab: 'kitchen', missing: (r) => !r.ingredients.some((i) => i.kind === 'item' && !blank(i.name)) },
  { key: 'allergens', name: 'allergens', tab: 'kitchen', missing: (r) => r.allergens.value.length === 0 },
  { key: 'procedure', name: 'procedure', tab: 'kitchen', missing: (r) => !r.steps.some((s) => s.kind === 'step' && !blank(s.text)) },
  { key: 'portionSize', name: 'portion size', tab: 'kitchen', missing: (r) => parseAmount(r.portionAmount.value) === null || blank(r.portionUnit.value) },
  { key: 'yield', name: 'yield', tab: 'kitchen', missing: (r) => parseAmount(r.yieldAmount.value) === null || blank(r.yieldUnit.value) },
  { key: 'utensil', name: 'serving utensil', tab: 'kitchen', missing: (r) => blank(r.utensil.value) },
  { key: 'concept', name: 'concept', tab: 'kitchen', missing: (r) => blank(r.concept.value) },
  { key: 'chef', name: 'chef', tab: 'kitchen', missing: (r) => blank(r.chef.value) },
  { key: 'date', name: 'date', tab: 'kitchen', missing: (r) => blank(r.date.value) },
  { key: 'productionArea', name: 'production area', tab: 'googler', missing: (r) => blank(r.productionArea.value) },
];

/** What's still missing, in page order (Kitchen first). */
export function validate(r: Recipe): Issue[] {
  return RULES.filter((rule) => rule.missing(r)).map(({ key, name, tab }) => ({ key, name, tab }));
}

/** "ingredients", "ingredients and yield", "ingredients, yield and chef". */
export function listNames(issues: Issue[]): string {
  const names = issues.map((i) => i.name);
  return names.length < 2 ? (names[0] ?? '') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

/* ---------- Simulating missing data (settings panel) ---------- */

/** Every required item, in page order, for the settings checkboxes. */
export const REQUIRED: { key: IssueKey; name: string }[] = RULES.map(({ key, name }) => ({ key, name }));

/** The recipe fields behind each required item. */
const FIELDS: Record<IssueKey, (keyof Recipe)[]> = {
  title: ['title'],
  concept: ['concept'],
  mealPeriod: ['mealPeriod'],
  chef: ['chef'],
  date: ['date'],
  ingredients: ['ingredients'],
  allergens: ['allergens'],
  procedure: ['steps'],
  portionSize: ['portionAmount', 'portionUnit'],
  yield: ['yieldAmount', 'yieldUnit'],
  utensil: ['utensil'],
  googleStation: ['googleStation'],
  productionArea: ['productionArea'],
};

/** The recipe as if the sheet had left this item empty. */
export function blankItem(r: Recipe, key: IssueKey): Recipe {
  const next = { ...r } as Record<string, unknown>;
  for (const f of FIELDS[key]) {
    const v = r[f];
    next[f] = Array.isArray(v) ? [] : { value: Array.isArray((v as { value: unknown }).value) ? [] : '', source: 'sheet' };
  }
  return next as unknown as Recipe;
}

/** Put this item back as imported. */
export function restoreItem(r: Recipe, imported: Recipe, key: IssueKey): Recipe {
  const next = { ...r } as Record<string, unknown>;
  for (const f of FIELDS[key]) next[f] = imported[f];
  return next as unknown as Recipe;
}
