/**
 * A mock planned menu for one café week, standing in for the menu
 * spreadsheet a user uploads on the Menu tab. Like the recipe book, each row
 * names a dish and links to its recipe; a few dishes don't match any recipe.
 *
 * Built from the imported recipe book so the dishes are real recipes with
 * their real issues: some to fix, some ready to certify.
 */
import bookJson from '../data/recipes.json';
import { fromImport } from './model';
import type { RecipeBook } from './types';
import { validate } from './validation';

// Read the book directly (not from store.tsx, which imports this file)
const RECIPE_LIST = [...(bookJson as RecipeBook).recipes].sort((a, b) => a.title.localeCompare(b.title));

export interface MenuItem {
  id: string;
  /** The dish name as written on the menu. */
  dish: string;
  /** The matched recipe; null when the menu names a dish with no recipe. */
  recipeId: string | null;
  /** How the recipe was matched. */
  match: 'name' | 'link' | 'manual' | null;
  /** Service days, Mon = 0. */
  days: number[];
  meal: 'Breakfast' | 'Lunch' | 'Dinner';
  station: string;
}

export const MENU_WEEK = {
  cafe: 'Hashtable',
  /** Monday of the week. */
  start: new Date(2026, 10, 16),
};

const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const STATIONS = ['Hot line · Protein', 'Hot line · Sides', 'Grill', 'Soup', 'Salad bar', 'Wok'];

/** "Mon, Wed" */
export const dayNames = (days: number[]) => days.map((d) => DAY[d]).join(', ');

/** "Wed, Nov 18" */
export const serviceDate = (day: number) => {
  const d = new Date(MENU_WEEK.start);
  d.setDate(d.getDate() + day);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

/** "Nov 16 – 20" */
export const weekLabel = () => {
  const end = new Date(MENU_WEEK.start);
  end.setDate(end.getDate() + 4);
  return `${MENU_WEEK.start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.getDate()}`;
};

function build(): MenuItem[] {
  // Dishes only (no sub-recipes), with their state as imported
  const dishes = RECIPE_LIST.filter((r) => !r.tab.includes('(sub)') && r.usedIn.length === 0).map((r) => ({
    r,
    issues: validate(fromImport(r)).length,
  }));
  const toFix = dishes.filter((d) => d.issues > 0).slice(3, 6);
  const toCertify = dishes.filter((d) => d.issues === 0).slice(0, 9);
  const picked = [...toFix, ...toCertify];

  const items: MenuItem[] = picked.map(({ r }, i) => ({
    id: `m${i + 1}`,
    dish: r.title,
    recipeId: r.id,
    match: i % 3 === 0 ? 'link' : 'name',
    days: i % 4 === 0 ? [i % 5, (i + 2) % 5].sort() : [i % 5],
    meal: i % 5 === 4 ? 'Breakfast' : 'Lunch',
    station: STATIONS[i % STATIONS.length],
  }));

  // Dishes on the menu that no recipe matches
  items.push(
    { id: 'm-tikka', dish: 'Chicken tikka masala', recipeId: null, match: null, days: [3], meal: 'Lunch', station: 'Hot line · Protein' },
    { id: 'm-rogan', dish: 'Lamb rogan josh', recipeId: null, match: null, days: [0], meal: 'Dinner', station: 'Hot line · Protein' },
  );
  return items;
}

export const MENU_ITEMS: MenuItem[] = build();
