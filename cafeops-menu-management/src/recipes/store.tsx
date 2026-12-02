import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import bookJson from '../data/recipes.json';
import { fromImport, type Field, type FieldKey, type Recipe } from './model';
import type { ImportedRecipe, RecipeBook } from './types';
import type { RecipeStatus } from './StatusTags';
import { MEALS, MENU_ITEMS, itemsInMeal, type Meal, type MenuItem } from './menuWeek';
import { blankItem, restoreItem, validate, type Issue, type IssueKey } from './validation';

const book = bookJson as RecipeBook;
export const BOOK = book;
export const IMPORTED = new Map<string, ImportedRecipe>(book.recipes.map((r) => [r.id, r]));
export const RECIPE_LIST = [...book.recipes].sort((a, b) => a.title.localeCompare(b.title));

export type TabId = 'kitchen' | 'googler';
/** Which page is showing: the recipe list or one recipe. */
export type View = 'list' | 'recipe' | 'menu';
/** The list's filter, search, sort and page: kept while you open recipes. */
export interface ListState {
  filter: 'all' | 'new' | 'review' | 'certified';
  query: string;
  sort: { key: 'dish' | 'book' | 'category' | 'next' | 'status'; dir: 1 | -1 };
  pageSize: number;
  page: number;
}
export interface Settings {
  /** Tint and mark values that CafeOps added. */
  highlight: boolean;
}
export interface Snack {
  id: number;
  message: string;
  undo?: () => void;
}

interface Store {
  view: View;
  /** Open a recipe from the list (adds a browser history entry). `order` is the list as shown, for ← →. */
  openRecipe: (id: string, order?: string[]) => void;
  /** The previous (-1) or next (1) recipe in the list as it was shown; wraps around. */
  stepRecipe: (dir: 1 | -1) => void;
  /** Mark every CafeOps value on this recipe as accepted; returns how many. */
  acceptAll: () => number;
  /** How many CafeOps values on this recipe still wait to be accepted. */
  pendingCafeOps: number;
  /** This recipe is certified (no issues, and certified in the menu review, or it had nothing from CafeOps to check) */
  certified: boolean;
  /** CafeOps added data to this recipe on import, so it has to be certified before it's served */
  needsCertifying: boolean;
  /** Back to the recipe list. */
  openList: () => void;
  /* ---------- Menu review (Menu tab) ---------- */
  /** The week's menu, with recipes linked by hand applied. */
  menuItems: MenuItem[];
  menuItemId: string;
  /** Open the menu review dialog on this dish (or the current one). */
  /** Open the review on a dish; `sub` opens a sub-recipe of it (outermost first), with breadcrumbs back to the dish */
  openMenu: (itemId?: string, sub?: string[]) => void;
  /** The week's menu itself, with the review closed (the nav rail's Menu) */
  openMenuWeek: () => void;
  /** The review dialog is open over the week's menu. */
  menuReviewOpen: boolean;
  /** Close the review dialog, back to the week's menu. */
  closeMenuReview: () => void;
  /** The dishes in the order the review list shows them, for ← →. */
  setMenuOrder: (ids: string[]) => void;
  /** Match a menu dish to a recipe by hand (null clears it). */
  linkRecipe: (itemId: string, recipeId: string | null) => void;
  /** Certify these recipes (accept their CafeOps content); skips any with issues. Returns how many. */
  certify: (ids: string[]) => number;
  /** Put recipes back as they were before a certify (Undo). */
  restore: (snapshot: Record<string, Recipe | undefined>) => void;
  /** The current edits of these recipes, for Undo. */
  snapshot: (ids: string[]) => Record<string, Recipe | undefined>;
  /** Missing required items of any recipe, with edits and simulation applied. */
  issuesOf: (id: string) => Issue[];
  /** The meals a recipe is served at on this week's menu (its slots set its meal period); empty when it isn't on the menu */
  menuMealsOf: (id: string) => Meal[];
  /** Issues and certification of any recipe, for its status tags. */
  statusOf: (id: string) => RecipeStatus;
  /** A recipe's current title (edits applied). */
  titleOf: (id: string) => string;
  /** Any recipe as it stands now (edits and simulation applied), for read-only views. */
  recipeOf: (id: string) => Recipe;
  /** How many CafeOps values on any recipe still wait to be accepted. */
  pendingOf: (id: string) => number;
  list: ListState;
  setList: (patch: Partial<ListState>) => void;
  /** The prototype settings sheet (testing only, not part of the app). */
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  recipe: Recipe;
  imported: ImportedRecipe;
  selectedId: string;
  select: (id: string, opts?: { push?: boolean }) => void;
  back: (() => void) | null;
  /** Recipes opened on the way here (oldest first), for the breadcrumbs. */
  trail: string[];
  /** Go back to the recipe at this position in the trail. */
  backTo: (index: number) => void;
  /** Required data that's missing (see validation.ts). */
  issues: Issue[];
  /** Is this required item missing? */
  missing: (key: IssueKey) => boolean;
  /** Was it already missing in the import (vs. cleared on this page)? */
  notImported: (key: IssueKey) => boolean;
  /** Required items treated as missing from the import, on every recipe (settings). */
  simulated: IssueKey[];
  setSimulated: (key: IssueKey, on: boolean) => void;
  /** Master switch: off shows the real import; the ticked items are kept for later. */
  simulating: boolean;
  setSimulating: (on: boolean) => void;
  tab: TabId;
  setTab: (t: TabId) => void;
  settings: Settings;
  setSettings: (s: Partial<Settings>) => void;
  /** Set a field's value; the value becomes the user's. */
  set: <K extends FieldKey>(key: K, value: Recipe[K] extends Field<infer T> ? T : never) => void;
  /** Change lists (ingredients, steps) or several fields at once. */
  mutate: (fn: (r: Recipe) => Recipe) => void;
  reset: () => void;
  edited: boolean;
  /** Put every value CafeOps added back as imported; other edits stay. A certified recipe needs certifying again. */
  revertCafeOps: () => void;
  /** How many values CafeOps added have been changed (edited or accepted) in this recipe */
  cafeOpsChanged: number;
  saving: boolean;
  snack: Snack | null;
  showSnack: (message: string, undo?: () => void) => void;
  closeSnack: () => void;
}

const Ctx = createContext<Store | null>(null);

/** #/recipe/<id> opens that recipe; #/menu the week's menu; #/menu/<dish> the review dialog over it; anything else is the list (#/recipes). */
const fromHash = (): { view: View; id: string | null; menuItem?: string; review?: boolean } => {
  const menu = location.hash.match(/^#\/?menu(?:\/(.+))?$/);
  if (menu) {
    // Products have no review page: a link to one opens the menu
    const item = MENU_ITEMS.find((i) => i.id === menu[1] && !i.productId);
    return item ? { view: 'menu', id: item.recipeId, menuItem: item.id, review: true } : { view: 'menu', id: null, review: false };
  }
  const m = location.hash.match(/^#\/?recipe\/(.+)$/);
  const id = m ? decodeURIComponent(m[1]) : null;
  return id && IMPORTED.has(id) ? { view: 'recipe', id } : { view: 'list', id: null };
};
const initialId = () => fromHash().id ?? RECIPE_LIST[0].id;

export function RecipeStoreProvider({ children }: { children: ReactNode }) {
  const [selectedId, setSelectedId] = useState(initialId);
  const [view, setView] = useState<View>(() => fromHash().view);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [list, setListState] = useState<ListState>({ filter: 'all', query: '', sort: { key: 'status', dir: 1 }, pageSize: 50, page: 0 });
  const [history, setHistory] = useState<string[]>([]);
  const [menuItemId, setMenuItemId] = useState(() => fromHash().menuItem ?? MENU_ITEMS[0].id);
  const [menuReviewOpen, setMenuReviewOpen] = useState(() => !!fromHash().review);
  const [menuLinks, setMenuLinks] = useState<Record<string, string | null>>({});
  const [menuOrder, setMenuOrder] = useState<string[]>(() => MENU_ITEMS.map((i) => i.id));
  const menuItems = useMemo(
    () => MENU_ITEMS.map((i) => (i.id in menuLinks ? { ...i, recipeId: menuLinks[i.id], match: menuLinks[i.id] ? ('manual' as const) : null } : i)),
    [menuLinks],
  );
  // The list order the recipe was opened from (filter, search and sort as shown); arrows follow it.
  const [order, setOrder] = useState<string[]>(() => RECIPE_LIST.map((r) => r.id));
  const [edits, setEdits] = useState<Record<string, Recipe>>({});
  const [tab, setTab] = useState<TabId>('kitchen');
  // CafeOps highlighting per place: off on the recipes page (fix issues there, CafeOps values are
  // just values you can edit), on in the menu review (certifying accepts them, so you see what's added)
  const [highlightBy, setHighlightBy] = useState<{ recipes: boolean; menu: boolean }>({ recipes: false, menu: true });
  const highlightKey = view === 'menu' ? 'menu' : 'recipes';
  const settings: Settings = { highlight: highlightBy[highlightKey] };
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState<Snack | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const snackId = useRef(0);

  const imported = IMPORTED.get(selectedId)!;
  const [simulated, setSimulatedState] = useState<IssueKey[]>([]);
  const [simulating, setSimulatingState] = useState(false);
  const active = useMemo(() => (simulating ? simulated : []), [simulating, simulated]);
  // The recipe as imported, with the simulated items left out (as if the sheet had them empty).
  const baseOf = useCallback((id: string) => active.reduce((r, k) => blankItem(r, k), fromImport(IMPORTED.get(id)!)), [active]);
  const base = useMemo(() => baseOf(selectedId), [baseOf, selectedId]);
  const recipe = edits[selectedId] ?? base;
  const issues = useMemo(() => validate(recipe), [recipe]);
  const importIssues = useMemo(() => new Set(validate(base).map((i) => i.key)), [base]);

  // Keep the URL in step with the page (shareable, survives reload). Moving
  // between the list and a recipe adds a history entry so Back works.
  useEffect(() => {
    const h = view === 'list' ? '#/recipes' : view === 'menu' ? (menuReviewOpen ? `#/menu/${menuItemId}` : '#/menu') : `#/recipe/${selectedId}`;
    if (location.hash === h) return;
    // A new page, or opening/closing the review, adds a history entry so Back works
    const current = fromHash();
    if (current.view !== view || !!current.review !== (view === 'menu' && menuReviewOpen)) window.history.pushState(null, '', h);
    else window.history.replaceState(null, '', h);
  }, [view, selectedId, menuItemId, menuReviewOpen]);
  useEffect(() => {
    const onPop = () => {
      const { view: v, id, menuItem, review } = fromHash();
      setView(v);
      if (id) setSelectedId(id);
      if (menuItem) setMenuItemId(menuItem);
      setMenuReviewOpen(!!review);
      setHistory([]);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const touch = useCallback(() => {
    setSaving(true);
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => setSaving(false), 900);
  }, []);

  const mutate = useCallback(
    (fn: (r: Recipe) => Recipe) => {
      setEdits((all) => {
        const current = all[selectedId] ?? baseOf(selectedId);
        return { ...all, [selectedId]: fn(current) };
      });
      touch();
    },
    [selectedId, touch, baseOf],
  );

  const set = useCallback<Store['set']>((key, value) => mutate((r) => ({ ...r, [key]: { value, source: 'user' } })), [mutate]);

  const select = useCallback(
    (id: string, opts?: { push?: boolean }) => {
      if (!IMPORTED.has(id) || id === selectedId) return;
      setHistory((h) => (opts?.push ? [...h, selectedId] : []));
      setSelectedId(id);
      setSnack(null);
      window.scrollTo({ top: 0 });
    },
    [selectedId],
  );

  const back = history.length
    ? () => {
        const prev = history[history.length - 1];
        setHistory((h) => h.slice(0, -1));
        setSelectedId(prev);
        window.scrollTo({ top: 0 });
      }
    : null;

  const backTo = (index: number) => {
    const id = history[index];
    if (!id) return;
    setHistory((h) => h.slice(0, index));
    setSelectedId(id);
    setSnack(null);
    window.scrollTo({ top: 0 });
  };

  // Turning an item on blanks it in recipes already edited too; off puts the imported value back.
  const applyToEdits = (keys: IssueKey[], on: boolean) =>
    setEdits((all) =>
      Object.fromEntries(
        Object.entries(all).map(([id, r]) => [id, keys.reduce((acc, k) => (on ? blankItem(acc, k) : restoreItem(acc, fromImport(IMPORTED.get(id)!), k)), r)]),
      ),
    );
  const setSimulated = (key: IssueKey, on: boolean) => {
    setSimulatedState((cur) => (on ? [...cur.filter((k) => k !== key), key] : cur.filter((k) => k !== key)));
    if (simulating) applyToEdits([key], on);
  };
  const setSimulating = (on: boolean) => {
    if (on === simulating) return;
    setSimulatingState(on);
    applyToEdits(simulated, on);
  };

  const showSnack = useCallback((message: string, undo?: () => void) => {
    setSnack({ id: ++snackId.current, message, undo });
  }, []);

  // Show a dish of the week's menu; its recipe (if any) becomes the selected recipe.
  const openMenuItem = (itemId: string, sub: string[] = []) => {
    const item = menuItems.find((i) => i.id === itemId);
    if (!item) return;
    setMenuItemId(itemId);
    const trail = item.recipeId ? sub.filter((id) => IMPORTED.has(id)) : [];
    if (item.recipeId) setSelectedId(trail.at(-1) ?? item.recipeId);
    setHistory(trail.length ? [item.recipeId!, ...trail.slice(0, -1)] : []);
    setSnack(null);
    window.scrollTo({ top: 0 });
  };

  const needsCert = (id: string) => cafeOpsKeys(baseOf(id)).length > 0;
  const issuesOf = (id: string) => validate(edits[id] ?? baseOf(id));
  const menuMealsOf = (id: string) => MEALS.filter((m) => menuItems.some((i) => i.recipeId === id && itemsInMeal(m).includes(i.id)));
  const statusOf = (id: string): RecipeStatus => {
    const r = edits[id] ?? baseOf(id);
    const issues = validate(r).length;
    // Certification is about CafeOps data and comes only from Certify Recipe: editing every CafeOps value makes them
    // yours but doesn't certify. A recipe CafeOps added nothing to has nothing to certify. With issues it's never certified.
    return { issues, certified: !issues && (!!r.certified || !needsCert(id)) };
  };
  const titleOf = (id: string) => (edits[id] ?? null)?.title.value ?? IMPORTED.get(id)!.title;

  const value: Store = {
    view,
    openRecipe: (id: string, shown?: string[]) => {
      if (!IMPORTED.has(id)) return;
      setOrder(shown?.includes(id) ? shown : RECIPE_LIST.map((r) => r.id));
      setSelectedId(id);
      setHistory([]);
      setTab('kitchen');
      setSnack(null);
      setView('recipe');
      window.scrollTo({ top: 0 });
    },
    stepRecipe: (dir) => {
      if (view === 'menu') {
        const i = menuOrder.indexOf(menuItemId);
        if (i >= 0) openMenuItem(menuOrder[(i + dir + menuOrder.length) % menuOrder.length]);
        return;
      }
      const ids = order.includes(selectedId) ? order : RECIPE_LIST.map((r) => r.id);
      const i = ids.indexOf(selectedId);
      const next = ids[(i + dir + ids.length) % ids.length];
      if (next === selectedId) return;
      setSelectedId(next);
      setHistory([]);
      setSnack(null);
      window.scrollTo({ top: 0 });
    },
    acceptAll: () => {
      // A recipe with issues can't be certified
      if (issues.length || recipe.certified || !needsCert(selectedId)) return 0;
      mutate((r) => ({ ...acceptCafeOps(r), certified: true }));
      return 1;
    },
    menuItems,
    menuItemId,
    openMenu: (itemId, sub) => {
      setView('menu');
      setMenuReviewOpen(true);
      // With no dish named, start on the first one that needs fixing
      openMenuItem(itemId ?? menuItems.find((i) => !i.productId && (!i.recipeId || statusOf(i.recipeId).issues))?.id ?? menuItemId, sub);
    },
    openMenuWeek: () => {
      setView('menu');
      setMenuReviewOpen(false);
    },
    menuReviewOpen,
    closeMenuReview: () => {
      setMenuReviewOpen(false);
      setSnack(null);
    },
    setMenuOrder: useCallback((ids: string[]) => setMenuOrder((cur) => (cur.join() === ids.join() ? cur : ids)), []),
    linkRecipe: (itemId, recipeId) => {
      setMenuLinks((l) => ({ ...l, [itemId]: recipeId }));
      if (itemId === menuItemId && recipeId) {
        setSelectedId(recipeId);
        setHistory([]);
      }
    },
    certify: (ids) => {
      const ok = ids.filter((id) => {
        const r = edits[id] ?? baseOf(id);
        return !validate(r).length && !r.certified && needsCert(id);
      });
      if (!ok.length) return 0;
      setEdits((all) => ({ ...all, ...Object.fromEntries(ok.map((id) => [id, { ...acceptCafeOps(all[id] ?? baseOf(id)), certified: true }])) }));
      touch();
      return ok.length;
    },
    snapshot: (ids) => Object.fromEntries(ids.map((id) => [id, edits[id]])),
    restore: (snap) =>
      setEdits((all) => {
        const next = { ...all };
        for (const [id, r] of Object.entries(snap)) {
          if (r) next[id] = r;
          else delete next[id];
        }
        return next;
      }),
    pendingCafeOps: cafeOpsKeys(recipe).length,
    certified: statusOf(selectedId).certified,
    needsCertifying: needsCert(selectedId),
    openList: () => {
      setHistory([]);
      setSnack(null);
      setView('list');
      window.scrollTo({ top: 0 });
    },
    issuesOf,
    menuMealsOf,
    statusOf,
    titleOf,
    recipeOf: (id) => edits[id] ?? baseOf(id),
    pendingOf: (id) => cafeOpsKeys(edits[id] ?? baseOf(id)).length,
    list,
    setList: (patch) => setListState((cur) => ({ ...cur, ...patch })),
    settingsOpen,
    setSettingsOpen,
    recipe,
    imported,
    selectedId,
    select,
    back,
    trail: history,
    backTo,
    issues,
    missing: (key) => issues.some((i) => i.key === key),
    notImported: (key) => importIssues.has(key),
    simulated,
    setSimulated,
    simulating,
    setSimulating,
    tab,
    setTab,
    settings,
    setSettings: (s) => {
      if (s.highlight !== undefined) setHighlightBy((h) => ({ ...h, [highlightKey]: s.highlight }));
    },
    set,
    mutate,
    reset: () => {
      setEdits((all) => {
        const next = { ...all };
        delete next[selectedId];
        return next;
      });
      showSnack('Edits discarded; showing the imported recipe');
    },
    edited: !!edits[selectedId],
    revertCafeOps: () => {
      const prev = edits[selectedId];
      if (!prev) return;
      const keys = changedCafeOps(base, prev);
      if (!keys.length) return;
      setEdits((all) => ({ ...all, [selectedId]: { ...prev, ...Object.fromEntries(keys.map((k) => [k, base[k]])), certified: false } }));
      showSnack('CafeOps data reverted to the imported values', () => setEdits((all) => ({ ...all, [selectedId]: prev })));
    },
    cafeOpsChanged: edits[selectedId] ? changedCafeOps(base, edits[selectedId]).length : 0,
    saving,
    snack,
    showSnack,
    closeSnack: () => setSnack(null),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** Accept every CafeOps value: they become ordinary fields. */
function acceptCafeOps(r: Recipe): Recipe {
  const next = { ...r } as Record<string, unknown>;
  for (const k of cafeOpsKeys(r)) next[k] = { ...(r[k] as Field<unknown>), source: 'user' };
  return next as unknown as Recipe;
}

/** The fields CafeOps added on import that are no longer as imported (edited, or accepted by certifying). */
function changedCafeOps(base: Recipe, now: Recipe): (keyof Recipe)[] {
  return cafeOpsKeys(base).filter((k) => JSON.stringify(now[k]) !== JSON.stringify(base[k]));
}

/** The fields of a recipe that still hold CafeOps values nobody has accepted or edited. */
function cafeOpsKeys(r: Recipe): (keyof Recipe)[] {
  return (Object.keys(r) as (keyof Recipe)[]).filter((k) => {
    const v = r[k] as unknown;
    return !!v && typeof v === 'object' && !Array.isArray(v) && (v as Field<unknown>).source === 'cafeops';
  });
}

export function useRecipeStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useRecipeStore needs <RecipeStoreProvider>');
  return s;
}

/** How a field shows on the page: whether it's CafeOps' and highlighted. */
export function useFieldView() {
  const { settings } = useRecipeStore();
  return {
    isCafeOps(f: Field<unknown>): boolean {
      return f.source === 'cafeops';
    },
    highlighted(f: Field<unknown>): boolean {
      return f.source === 'cafeops' && settings.highlight;
    },
  };
}
