/**
 * Choose a CafeOps recipe for a menu dish no recipe matched (960px dialog, no
 * Figma frame yet; built from the import dialog's parts). Closest names come
 * first, then every recipe; search narrows both. ↑ ↓ move, Enter uses the recipe.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ModalLayer } from './ImportDialog';
import { dayNames, type MenuItem } from './menuWeek';
import { StatusTags } from './StatusTags';
import { RECIPE_LIST, useRecipeStore } from './store';
import type { ImportedRecipe } from './types';
import './dialogs.css';
import './list.css';

const STOP = new Set(['a', 'an', 'and', 'the', 'with', 'of', 'in', 'on', 'v', 'basic']);
const words = (s: string) =>
  s
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 1 && !STOP.has(w));

/** How close a recipe's name is to the dish: shared words, and words that start alike ("tempura" ~ "tempur"). */
function closeness(dish: string[], title: string) {
  const t = words(title);
  let score = 0;
  for (const w of dish) {
    if (t.includes(w)) score += 2;
    else if (t.some((x) => x.length > 3 && w.length > 3 && (x.startsWith(w.slice(0, 4)) || w.startsWith(x.slice(0, 4))))) score += 1;
  }
  return score;
}

/** "Main Entree: Vegetarian Entree" → "Vegetarian entree" */
const category = (r: ImportedRecipe) => {
  const raw = r.categories.recipeCategory.split(':').pop()!.trim();
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase() : 'No category';
};

// Dishes link to recipes served on their own, not sub-recipes
const CHOICES = RECIPE_LIST.filter((r) => !r.tab.includes('(sub)') && r.usedIn.length === 0);

export function FindRecipeDialog({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  const { linkRecipe, showSnack, statusOf, titleOf } = useRecipeStore();
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    requestAnimationFrame(() => field.current?.focus());
  }, []);

  const dishWords = useMemo(() => words(item.dish), [item.dish]);
  const q = query.trim().toLowerCase();
  const hits = CHOICES.filter((r) => !q || `${titleOf(r.id)} ${category(r)} ${r.refNumber}`.toLowerCase().includes(q));
  const best = hits
    .map((r) => ({ r, s: closeness(dishWords, titleOf(r.id)) }))
    .filter((x) => x.s >= 2)
    .sort((a, b) => b.s - a.s || titleOf(a.r.id).localeCompare(titleOf(b.r.id)))
    .slice(0, 4)
    .map((x) => x.r);
  const rest = hits.filter((r) => !best.includes(r));
  const order = [...best, ...rest].map((r) => r.id);

  // Keep the pick visible, and drop it when search hides it
  useEffect(() => {
    if (picked && !order.includes(picked)) setPicked(null);
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [picked, order.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  const use = (id = picked) => {
    if (!id) return;
    linkRecipe(item.id, id);
    onClose();
    showSnack(`${item.dish} now uses “${titleOf(id)}”`, () => linkRecipe(item.id, null));
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const i = picked ? order.indexOf(picked) : -1;
      const n = e.key === 'ArrowDown' ? Math.min(order.length - 1, i + 1) : Math.max(0, i - 1);
      if (order[n]) setPicked(order[n]);
    } else if (e.key === 'Enter' && picked) {
      e.preventDefault();
      use();
    }
  };

  const row = (r: ImportedRecipe) => {
    const on = r.id === picked;
    return (
      <div key={r.id} role="option" aria-selected={on} className={`find-row ${on ? 'on' : ''}`} onClick={() => setPicked(r.id)} onDoubleClick={() => use(r.id)}>
        <span className="find-radio" aria-hidden="true">
          <md-icon>{on ? 'radio_button_checked' : 'radio_button_unchecked'}</md-icon>
        </span>
        <span className="find-name">
          <span className="md-typescale-title-small">{titleOf(r.id)}</span>
          <span className="md-typescale-body-small find-meta">
            {category(r)}
            {r.refNumber ? ` · #${r.refNumber}` : ''}
            {r.tab.trim() ? ` · tab “${r.tab.trim()}”` : ''}
          </span>
        </span>
        <StatusTags status={statusOf(r.id)} required />
      </div>
    );
  };

  return (
    <ModalLayer onClose={onClose}>
      <div className="find-dialog" role="dialog" aria-modal="true" aria-labelledby="find-title" onKeyDown={onKey}>
        <div className="find-head">
          <div className="import-text">
            <h2 id="find-title" className="md-typescale-headline-small">
              Choose a recipe for {item.dish}
            </h2>
            <p className="md-typescale-body-medium">
              {item.station} · {item.days.length} {item.days.length === 1 ? 'service' : 'services'} · {dayNames(item.days)}
            </p>
          </div>
          <label className="list-search find-search">
            <md-icon aria-hidden="true">search</md-icon>
            <input
              ref={field}
              type="search"
              className="md-typescale-body-medium"
              placeholder="Search recipes"
              aria-label="Search CafeOps recipes by name, category or number"
              aria-controls="find-list"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query ? (
              <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setQuery('')}>
                <md-icon aria-hidden="true">close</md-icon>
              </button>
            ) : null}
          </label>
        </div>

        <div ref={list} id="find-list" className="find-list" role="listbox" aria-label="CafeOps recipes">
          {best.length ? (
            <section role="group" aria-labelledby="find-best">
              <h3 id="find-best" className="find-group md-typescale-label-large">
                Closest names
              </h3>
              {best.map(row)}
            </section>
          ) : null}
          {rest.length ? (
            <section role="group" aria-labelledby="find-all">
              <h3 id="find-all" className="find-group md-typescale-label-large">
                {q ? 'Other results' : 'All recipes'} <span className="find-count">{rest.length}</span>
              </h3>
              {rest.map(row)}
            </section>
          ) : null}
          {!hits.length ? (
            <p className="find-empty md-typescale-body-medium">
              No recipe matches “{query.trim()}”. If it isn’t in CafeOps yet, upload its recipe book instead.
            </p>
          ) : null}
        </div>

        <div className="dialog-actions find-actions">
          <p className="find-picked md-typescale-body-medium">
            {picked ? (
              <>
                <strong>{titleOf(picked)}</strong> will be used on {item.days.length} {item.days.length === 1 ? 'service' : 'services'}.
              </>
            ) : (
              'Choose a recipe from the list.'
            )}
          </p>
          <md-text-button class="dialog-btn" onClick={onClose}>
            Cancel
          </md-text-button>
          <md-filled-button class="dialog-btn" disabled={!picked} onClick={() => use()}>
            Use recipe
          </md-filled-button>
        </div>
      </div>
    </ModalLayer>
  );
}
