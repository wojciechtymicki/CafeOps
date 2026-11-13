/**
 * A recipe as imported from the recipe-book spreadsheet (one tab = one recipe).
 * Produced by scripts/import-recipes.mjs into src/data/recipes.json.
 *
 * Everything outside `enrichment` is what the spreadsheet says. `enrichment`
 * is the "CafeOps enrichment" block (cells A100:B109 on every tab): what
 * CafeOps adds while importing the recipe onto a dish page.
 */

export type IngredientLink =
  | { kind: 'recipe'; recipeId: string } // another tab in this book
  | { kind: 'external'; url: string }; // a recipe in another spreadsheet

export interface ImportedIngredient {
  /** 'heading' rows group ingredients ("For the sauce"); they carry only a name. */
  kind: 'item' | 'heading';
  name: string;
  link?: IngredientLink;
  prep: string;
  amount: number | null;
  unit: string;
  conversion: number | null;
  conversionUnit: string;
  upc: string;
  ct: string;
  brand: string;
}

export interface ProcedureLine {
  /** 'heading' lines are sub-headings ("For each (4.8 lb) serving platter:"). */
  kind: 'step' | 'heading';
  text: string;
}

export interface Quantity {
  amount: number | null;
  unit: string;
}

export interface CafeOpsEnrichment {
  recipe: string;
  ingredients: string;
  allergens: string[];
  primaryProtein: string;
  cuisine: string;
  flavor: string[];
  dietLabels: string[];
  description: string;
  subRecipe: boolean;
  /** Minutes? The sheet doesn't say; values are 3 or 4. */
  prepTime: number | null;
}

export interface ImportedRecipe {
  id: string;
  /** Sheet tab name, as in the workbook (Excel truncates these to 31 characters). */
  tab: string;
  title: string;
  /** "TESTED" marker on the title in the sheet. */
  tested: boolean;
  altTitle: string;
  refNumber: string;
  concept: string;
  mealPeriod: string;
  chef: string;
  date: string;
  yield: Quantity & { metric: Quantity };
  servings: { count: number | null; weight: Quantity; metric: Quantity };
  ingredients: ImportedIngredient[];
  ingredientNotes: string;
  /** Allergens as written on the recipe card, split on commas. */
  allergens: string[];
  procedure: ProcedureLine[];
  portionSize: string;
  utensil: string;
  platingInstructions: string;
  chefNotes: string;
  categories: {
    recipeCategory: string;
    recipeSource: string;
    googleStation: string;
    productionArea: string;
  };
  dishIntention: Record<string, string>;
  flavorProfile: { name: string; score: number }[];
  /** Public URL of the plating photo, or null. */
  photo: string | null;
  /** Ids of recipes in this book that use this one as an ingredient. */
  usedIn: string[];
  enrichment: CafeOpsEnrichment;
}

export interface RecipeBook {
  source: string;
  importedAt: string;
  recipes: ImportedRecipe[];
}
