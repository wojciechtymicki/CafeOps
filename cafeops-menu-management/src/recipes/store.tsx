import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import bookJson from '../data/recipes.json';
import { fromImport, type Field, type FieldKey, type Recipe } from './model';
import type { ImportedRecipe, RecipeBook } from './types';

const book = bookJson as RecipeBook;
export const BOOK = book;
export const IMPORTED = new Map<string, ImportedRecipe>(book.recipes.map((r) => [r.id, r]));
export const RECIPE_LIST = [...book.recipes].sort((a, b) => a.title.localeCompare(b.title));

export type TabId = 'kitchen' | 'googler';
export interface Settings {
  /** Tint and mark values that CafeOps added. */
  highlight: boolean;
  /** Off = the page as imported from the sheet, before CafeOps enrichment. */
  enrichment: boolean;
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
  const [settings, setSettingsState] = useState<Settings>({ highlight: true, enrichment: true });
  const [saving, setSaving] = useState(false);
  const [snack, setSnack] = useState<Snack | null>(null);
  const saveTimer = useRef<number | undefined>(undefined);
  const snackId = useRef(0);

  const imported = IMPORTED.get(selectedId)!;
  const recipe = useMemo(() => edits[selectedId] ?? fromImport(imported), [edits, selectedId, imported]);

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
        const current = all[selectedId] ?? fromImport(IMPORTED.get(selectedId)!);
        return { ...all, [selectedId]: fn(current) };
      });
      touch();
    },
    [selectedId, touch],
  );

  const set = useCallback<Store['set']>(
    (key, value) => mutate((r) => ({ ...r, [key]: { value, source: 'user' } })),
    [mutate],
  );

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

  const showSnack = useCallback((message: string, undo?: () => void) => {
    setSnack({ id: ++snackId.current, message, undo });
  }, []);

  const value: Store = {
    recipe,
    imported,
    selectedId,
    select,
    back,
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

/**
 * How a field shows on the page under the current settings:
 * with enrichment off, CafeOps values aren't there yet.
 */
export function useFieldView() {
  const { settings } = useRecipeStore();
  return {
    shown<T>(f: Field<T>, empty: T): T {
      return f.source === 'cafeops' && !settings.enrichment ? empty : f.value;
    },
    isCafeOps(f: Field<unknown>): boolean {
      return f.source === 'cafeops' && settings.enrichment;
    },
    highlighted(f: Field<unknown>): boolean {
      return f.source === 'cafeops' && settings.enrichment && settings.highlight;
    },
  };
}
