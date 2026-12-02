/**
 * A mock planned menu for one café week, standing in for the menu
 * spreadsheet a user uploads on the Menu tab (Figma 609:39663). The menu is a
 * grid per meal: stations, each with slots (rows) × service days (columns).
 * Each cell names a dish; dishes link to recipes in the imported book by name,
 * and a few match nothing.
 *
 * The menu review dialog works on the unique dishes (MENU_ITEMS); the week
 * view draws the grid (MENU_GRID). Both read the same dish ids.
 */
import bookJson from '../data/recipes.json';
import { PRODUCT_BY_NAME } from './products';
import type { RecipeBook } from './types';

// Read the book directly (not from store.tsx, which imports this file)
const BOOK = (bookJson as RecipeBook).recipes;

export type Meal = 'Breakfast' | 'Lunch' | 'Dinner';
export const MEALS: Meal[] = ['Breakfast', 'Lunch', 'Dinner'];

export interface MenuItem {
  id: string;
  /** The dish name as written on the menu. */
  dish: string;
  /** The matched recipe; null when the menu names a dish with no recipe. */
  recipeId: string | null;
  /** A product (bought, not cooked: plain yoghurt, tortillas…) instead of a recipe. Products aren't enriched or certified. */
  productId: string | null;
  /** How the recipe was matched. */
  match: 'name' | 'link' | 'manual' | null;
  /** Service days, Mon = 0. */
  days: number[];
  meal: Meal;
  station: string;
}

export interface Cell {
  /** MenuItem id; null = not scheduled. */
  item: string | null;
  /** Starred by the chef (shown as a star on the card). */
  star?: boolean;
}

export interface Slot {
  name: string;
  /** "Daily" */
  repeat: string;
  cells: Cell[];
}

export interface Station {
  name: string;
  /** Regions shown above the slots (one per day), if the station has them. */
  regions?: string[];
  /** Order ahead stations show their pickup window. */
  pickup?: string;
  slots: Slot[];
}

export interface MealGrid {
  meal: Meal;
  hours: string;
  stations: Station[];
}

export const MENU_WEEK = {
  site: 'KIR-6TH',
  cafe: 'Hashtable',
  /** Monday of the week (next week). */
  start: new Date(2026, 10, 23),
};

const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

/** "Mon, Wed" */
export const dayNames = (days: number[]) => days.map((d) => DAY[d]).join(', ');

export const dayDate = (day: number) => {
  const d = new Date(MENU_WEEK.start);
  d.setDate(d.getDate() + day);
  return d;
};

/** "Mon" / "Nov 23" */
export const dayLabel = (day: number) => ({
  weekday: DAY[day],
  date: dayDate(day).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
});

/** "Nov 23 – 27" */
export const weekLabel = () => {
  const end = dayDate(4);
  return `${MENU_WEEK.start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.getDate()}`;
};

/** "Q4 2026 · Week 8": weeks counted from the week holding the quarter's first day */
export const quarterWeekLabel = () => {
  const s = MENU_WEEK.start;
  const q = Math.floor(s.getMonth() / 3);
  const first = new Date(s.getFullYear(), q * 3, 1);
  const firstMonday = new Date(first);
  firstMonday.setDate(first.getDate() - ((first.getDay() + 6) % 7));
  const week = Math.floor((s.getTime() - firstMonday.getTime()) / (7 * 864e5)) + 1;
  return `Q${q + 1} ${s.getFullYear()} · Week ${week}`;
};

/* ---------- the grid ---------- */

// Cells by dish name ('' = not scheduled; '*' prefix = starred)
type Row = [slot: string, ...dishes: string[]];
const station = (name: string, rows: Row[], extra: Partial<Station> = {}) => ({ name, rows, ...extra });

const PLAN: { meal: Meal; hours: string; stations: { name: string; rows: Row[]; regions?: string[]; pickup?: string }[] }[] = [
  {
    meal: 'Breakfast',
    hours: '7:30 AM - 10:00 AM',
    stations: [
      station('Hot line', [
        ['Main', 'Basic Egg Fried Rice', 'Spam Fried Rice', 'Basic Egg Fried Rice', 'Spam Fried Rice', 'Sesame Bacon Fried Rice'],
        [
          'Side',
          'Daikon Kimchi (Kkagduki)',
          'New Chile Marinated Cucumber',
          'Daikon Kimchi (Kkagduki)',
          'New Chile Marinated Cucumber',
          'Daikon Kimchi (Kkagduki)',
        ],
        [
          'Egg',
          'Tea and Soy Marinated Soft Boiled Egg',
          'Tea and Soy Marinated Soft Boiled Egg',
          'Tea and Soy Marinated Soft Boiled Egg',
          'Tea and Soy Marinated Soft Boiled Egg',
          'Tea and Soy Marinated Soft Boiled Egg',
        ],
      ]),
      station('Grill', [
        [
          'Protein',
          'Roasted Salmon, Sesame and Tobiko Rice',
          'Char Siu Chicken',
          'Roasted Salmon, Sesame and Tobiko Rice',
          'Char Siu Chicken',
          'Roasted Salmon, Sesame and Tobiko Rice',
        ],
        ['Side', 'Garlic Broken Rice', 'Garlic Broken Rice', 'Garlic Broken Rice', 'Garlic Broken Rice', 'Garlic Broken Rice'],
      ]),
      station('Soup', [['Soup', 'Lemongrass Broth', 'Lemongrass Broth', 'Lemongrass Broth', 'Lemongrass Broth', 'Lemongrass Broth']]),
      station('Pizza', [['Pizza', '', '', '', '', '']]),
      station('Fruit and yogurt', [
        ['Pastry', 'Dim Sum Egg Tart', 'Dim Sum Egg Tart', 'Dim Sum Egg Tart', 'Dim Sum Egg Tart', 'Dim Sum Egg Tart'],
        ['Fruit', 'Fresh Fruit Cup', 'Fresh Fruit Cup', 'Fresh Fruit Cup', 'Fresh Fruit Cup', 'Fresh Fruit Cup'],
        ['Yogurt', 'Plain Yoghurt', 'Plain Yoghurt', 'Plain Yoghurt', 'Plain Yoghurt', 'Plain Yoghurt'],
      ]),
      station(
        'Order ahead',
        [
          ['Bowl', 'Okinawan Taco Rice Bowl', 'Okinawan Taco Rice Bowl', 'Okinawan Taco Rice Bowl', 'Okinawan Taco Rice Bowl', 'Okinawan Taco Rice Bowl'],
          ['Bun', 'Dim Sum BBQ Pork Bun', 'Dim Sum BBQ Pork Bun', 'Dim Sum BBQ Pork Bun', 'Dim Sum BBQ Pork Bun', 'Dim Sum BBQ Pork Bun'],
        ],
        { pickup: '7:30 AM – 9:30 AM' },
      ),
    ],
  },
  {
    meal: 'Lunch',
    hours: '11:00 AM - 2:00 PM',
    stations: [
      station(
        'Hot line',
        [
          [
            'Protein',
            '*Sweet Chile Tofu a la Plancha',
            'Sesame Lemongrass Chicken Thigh',
            '*Chili Garlic Caramel Pork',
            'Chicken tikka masala',
            '*Crab Rangoon',
          ],
          ['Starch', 'Basil Chicken Fried Rice', 'Sesame Tofu Fried Rice (V)', 'Crab Fried Rice', 'Nasi Goreng Shrimp Fried Rice', 'Sesame Chicken Fried Rice'],
          [
            'Veg 1',
            '*Lemongrass Soy Scented Cauliflower',
            '',
            'Yuzu and Sesame Roasted Brussel Sprouts',
            'Steamed Gai Lan with Sesame Orange Chile Glaze',
            'Sesame Garlic Roasted Butternut Squash',
          ],
          [
            'Veg 2',
            '',
            'Steamed Gai Lan with Indonesian Sweet Soy Glaze (Kecap Manis)',
            'Honey and Togarashi Roasted Kabocha',
            'Roasted Japanese Sweet Potatoes with Nori Aioli (V)',
            'Spicy Sriracha Honey Glazed Roasted Broccoli with Toasted Sesame Seeds',
          ],
        ],
        { regions: ['Thai', 'Korean', 'Vietnamese', 'Chinese', 'Indonesian'] },
      ),
      station('Grill', [
        [
          'Protein',
          'Roasted Salmon, Sesame and Tobiko Rice',
          'Roasted Salmon, Sesame and Tobiko Rice',
          'Chili Garlic Caramel Pork',
          'Roasted Salmon, Sesame and Tobiko Rice',
          'Chili Garlic Caramel Pork',
        ],
        [
          'Side',
          'New Chile Marinated Cucumber',
          'New Chile Marinated Cucumber',
          'New Chile Marinated Cucumber',
          'New Chile Marinated Cucumber',
          'New Chile Marinated Cucumber',
        ],
        ['Sauce', 'Sesame Togarashi Aioli', 'Togarashi Aioli', 'Sesame Togarashi Aioli', 'Togarashi Aioli', 'Sesame Togarashi Aioli'],
      ]),
      station('Soup', [
        ['Soup', 'Lemongrass Broth', 'Lemongrass Broth', 'Lemongrass Broth', 'Lemongrass Broth', 'Lemongrass Broth'],
        ['Special', 'Tomato Curry Shrimp', '', 'Tomato Curry Shrimp', '', 'Tomato Curry Shrimp'],
      ]),
      station('Pizza', [
        ['Pizza', '', '', '', '', ''],
        ['Special', '', '', '', '', ''],
      ]),
      station('Fruit and yogurt', [
        ['Salad', 'Sesame Hoisin Tofu Salad', 'Sesame Hoisin Tofu Salad', 'Sesame Hoisin Tofu Salad', 'Sesame Hoisin Tofu Salad', 'Sesame Hoisin Tofu Salad'],
        ['Fruit', 'Fresh Fruit Cup', 'Fresh Fruit Cup', 'Fresh Fruit Cup', 'Fresh Fruit Cup', 'Fresh Fruit Cup'],
        ['Yogurt', 'Plain Yoghurt', 'Plain Yoghurt', 'Plain Yoghurt', 'Plain Yoghurt', 'Plain Yoghurt'],
      ]),
      station(
        'Order ahead',
        [
          ['Bowl', 'Sesame Tofu Chop Suey', 'Sesame Tofu Chop Suey', 'Sesame Tofu Chop Suey', 'Sesame Tofu Chop Suey', 'Sesame Tofu Chop Suey'],
          ['Rice', 'Basil Tofu Fried Rice', 'Basil Tofu Fried Rice', 'Basil Tofu Fried Rice', 'Basil Tofu Fried Rice', 'Basil Tofu Fried Rice'],
          ['Dressing', 'Sesame Ginger Dressing', 'Sesame Ginger Dressing', 'Sesame Ginger Dressing', 'Sesame Ginger Dressing', 'Sesame Ginger Dressing'],
        ],
        { pickup: '11:30 AM – 1:30 PM' },
      ),
    ],
  },
  {
    meal: 'Dinner',
    hours: '5:00 PM - 8:00 PM',
    stations: [
      station('Hot line', [
        ['Protein', 'Lamb rogan josh', 'Hoisin Garlic Shrimp', 'Sweet Chili Shrimp', 'Sesame Tofu Chop Suey', 'Chili Garlic Caramel Pork'],
        ['Starch', 'Basic Egg Fried Rice', 'Basil Tofu Fried Rice', 'Crab Fried Rice', 'Spam Fried Rice', 'Nasi Goreng Shrimp Fried Rice'],
        [
          'Veg',
          'Sambal Eggplant (Terung Balado)',
          'Sesame Broccoli',
          'Stir Fried Seitan and Green Beans (Sayur Tauco)',
          'Soy Sauce Shiitake Mushrooms',
          'Steamed Gai Lan with Sesame Orange Chile Glaze',
        ],
      ]),
      station('Grill', [
        ['Protein', 'Lemongrass Sriracha Chicken', 'Miso Chicken', 'Lemongrass Sriracha Chicken', 'Miso Chicken', 'Hainanese Chicken'],
        [
          'Side',
          'Ginger Scallion Infused Rice',
          'Ginger Scallion Infused Rice',
          'Ginger Scallion Infused Rice',
          'Ginger Scallion Infused Rice',
          'Ginger Scallion Infused Rice',
        ],
        [
          'Sauce',
          'Ginger Scallion Condiment',
          'Ginger Scallion Condiment',
          'Ginger Scallion Condiment',
          'Ginger Scallion Condiment',
          'Ginger Scallion Condiment',
        ],
      ]),
      station('Soup', [
        [
          'Soup',
          'FOOD HALL Shoyu Ramen Build',
          'FOOD HALL Tonkotsu Ramen Build',
          'FOOD HALL Shoyu Ramen Build',
          'FOOD HALL Tonkotsu Ramen Build',
          'FOOD HALL Shoyu Ramen Build',
        ],
      ]),
      station('Pizza', [['Pizza', '', '', '', '', '']]),
      station('Fruit and yogurt', [
        ['Salad', 'Asian Pear Salad', 'Asian Pear Salad', 'Asian Pear Salad', 'Asian Pear Salad', 'Asian Pear Salad'],
        ['Fruit', 'Fresh Fruit Cup', 'Fresh Fruit Cup', 'Fresh Fruit Cup', 'Fresh Fruit Cup', 'Fresh Fruit Cup'],
        ['Yogurt', 'Plain Yoghurt', 'Plain Yoghurt', 'Plain Yoghurt', 'Plain Yoghurt', 'Plain Yoghurt'],
      ]),
      station(
        'Order ahead',
        [
          [
            'Bowl',
            'FOOD HALL Ground Tofu Noodle Bowl',
            'FOOD HALL Ground Tofu Noodle Bowl',
            'FOOD HALL Ground Tofu Noodle Bowl',
            'FOOD HALL Ground Tofu Noodle Bowl',
            'FOOD HALL Ground Tofu Noodle Bowl',
          ],
          [
            'Rice',
            'Sesame Seasoned Short Grain Rice',
            'Sesame Seasoned Short Grain Rice',
            'Sesame Seasoned Short Grain Rice',
            'Sesame Seasoned Short Grain Rice',
            'Sesame Seasoned Short Grain Rice',
          ],
        ],
        { pickup: '5:30 PM – 7:30 PM' },
      ),
    ],
  },
];

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
const byTitle = new Map(BOOK.map((r) => [r.title.toLowerCase(), r.id]));

function build() {
  const items = new Map<string, MenuItem>();
  const grid: MealGrid[] = PLAN.map((p) => ({
    meal: p.meal,
    hours: p.hours,
    stations: p.stations.map((s) => ({
      name: s.name,
      regions: s.regions,
      pickup: s.pickup,
      slots: s.rows.map(([slot, ...dishes]) => ({
        name: slot,
        repeat: 'Daily',
        cells: dishes.map((raw, day): Cell => {
          if (!raw) return { item: null };
          const star = raw.startsWith('*');
          const dish = star ? raw.slice(1) : raw;
          const id = slug(dish);
          const item = items.get(id);
          if (item) {
            if (!item.days.includes(day)) item.days = [...item.days, day].sort();
          } else {
            // A product by its catalogue name first; otherwise a recipe by its title
            const productId = PRODUCT_BY_NAME.get(dish.toLowerCase()) ?? null;
            const recipeId = productId ? null : (byTitle.get(dish.toLowerCase()) ?? null);
            items.set(id, { id, dish, recipeId, productId, match: recipeId ? 'name' : null, days: [day], meal: p.meal, station: `${s.name} · ${slot}` });
          }
          return { item: id, star };
        }),
      })),
    })),
  }));
  return { items: [...items.values()], grid };
}

const built = build();

/** The week's unique dishes, in menu order (Breakfast, Lunch, Dinner). */
export const MENU_ITEMS: MenuItem[] = built.items;
export const MENU_GRID: MealGrid[] = built.grid;

/** Dish ids served at a meal. */
export const itemsInMeal = (meal: Meal) => {
  const g = MENU_GRID.find((m) => m.meal === meal);
  const ids = new Set<string>();
  g?.stations.forEach((s) => s.slots.forEach((sl) => sl.cells.forEach((c) => c.item && ids.add(c.item))));
  return [...ids];
};
