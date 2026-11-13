import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import bookJson from '../data/recipes.json';
import { fromImport, type Field, type FieldKey, type Recipe } from './model';
import type { ImportedRecipe, RecipeBook } from './types';
import { blankItem, restoreItem, validate, type Issue, type IssueKey } from './validation';

const book = bookJson as RecipeBook;
export const BOOK = book;
export const IMPORTED = new Map<string, ImportedRecipe>(book.recipes.map((r) => [r.id, r]));
export const RECIPE_LIST = [...book.recipes].sort((a, b) => a.title.localeCompare(b.title));

export type TabId = 'kitchen' | 'googler';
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
  saving: boolean;
  snack: Snack | null;
  showSnack: (message: string, undo?: () => void) => void;
  closeSnack: () => void;
}

const Ctx = createContext<Store | null>(null);

const initialId = () => {
  const fromHash = decodeURIComponent(location.hash.replace(/^#\/?recipe\//, ''));
  if (IMPORTED.has(fromHash)) return fromHash;
  return IMPORTED.has('sweet-chile-tofu-a-la-plancha') ? 'sweet-chile-tofu-a-la-plancha' : RECIPE_LIST[0].id;
};

export function RecipeStoreProvider({ children }: { children: ReactNode }) {
  const [selectedId, setSelectedId] = useState(initialId);
  const [history, setHistory] = useState<string[]>([]);
  const [edits, setEdits] = useState<Record<string, Recipe>>({});
  const [tab, setTab] = useState<TabId>('kitchen');
  const [settings, setSettingsState] = useState<Settings>({ highlight: true });
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState<Snack | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const snackId = useRef(0);

  const imported = IMPORTED.get(selectedId)!;
  const [simulated, setSimulatedState] = useState<IssueKey[]>([]);
  const [simulating, setSimulatingState] = useState(false);
  const active = useMemo(() => (simulating ? simulated : []), [simulating, simulated]);
  // The recipe as imported, with the simulated items left out (as if the sheet had them empty).
  const baseOf = useCallback(
    (id: string) => active.reduce((r, k) => blankItem(r, k), fromImport(IMPORTED.get(id)!)),
    [active],
  );
  const base = useMemo(() => baseOf(selectedId), [baseOf, selectedId]);
  const recipe = edits[selectedId] ?? base;
  const issues = useMemo(() => validate(recipe), [recipe]);
  const importIssues = useMemo(() => new Set(validate(base).map((i) => i.key)), [base]);

  // Keep the URL in step with the selected recipe (shareable, survives reload).
  useEffect(() => {
    const h = `#/recipe/${selectedId}`;
    if (location.hash !== h) window.history.replaceState(null, '', h);
  }, [selectedId]);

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

  const value: Store = {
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
    setSettings: (s) => setSettingsState((cur) => ({ ...cur, ...s })),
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
    saving,
    snack,
    showSnack,
    closeSnack: () => setSnack(null),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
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
