/**
 * Menu review (Menu tab), a full-screen dialog (Figma 602:54492) over the
 * recipe list: the planned menu for a café week, uploaded as a
 * spreadsheet that links each dish to its recipe. Before the week can run,
 * every dish needs a recipe with no issues, certified.
 *
 * Left: the dishes, one group at a time: Fix (issues or no recipe), Certify and
 * Ready (certified). Right: the selected dish's recipe page, compact, so you can fix
 * and certify without leaving the list. ← → step through the dishes.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import type { MdOutlinedSelect } from '@material/web/select/outlined-select.js';
import { useMdEvent } from '../design-system';
import { GooglerTab } from './GooglerTab';
import { KitchenTab } from './KitchenTab';
import { MENU_WEEK, dayNames, weekLabel, type MenuItem } from './menuWeek';
import { RecipeHeader } from './RecipeHeader';
import { ScrollRoot } from './useCollapseOnScroll';
import { statusKey } from './StatusTags';
import { RECIPE_LIST, useRecipeStore } from './store';
import './list.css';
import './menu.css';

type Group = 'fix' | 'certify' | 'done';

interface Row {
  item: MenuItem;
  group: Group;
  /** "2 issues", "No recipe", "Not certified", "Certified" */
  label: string;
}

const GROUPS: { key: Group; title: string }[] = [
  { key: 'fix', title: 'Fix' },
  { key: 'certify', title: 'Certify' },
  { key: 'done', title: 'Ready' },
];

const EMPTY: Record<Group, string> = {
  fix: 'Nothing to fix. Every dish has a recipe with no issues.',
  certify: 'Nothing waiting to be certified.',
  done: 'No dishes are ready yet. A dish is ready once its recipe is certified.',
};

export function MenuReview() {
  const { menuItems, menuItemId, openMenu, setMenuOrder, statusOf, certify, snapshot, restore, showSnack, settings, tab, selectedId, closeMenuReview } =
    useRecipeStore();
  const dialog = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLElement>(null);

  // A modal: the page behind doesn't scroll, focus starts in the dialog, Esc closes it
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.current?.focus();
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      // Esc in a field cancels the edit there, it doesn't close the review
      const t = e.target as HTMLElement;
      if (t.isContentEditable || t.closest?.('input, textarea, md-outlined-select, md-menu')) return;
      if (document.querySelector('md-menu[open], md-outlined-select[open], md-dialog[open], .settings')) return;
      closeMenuReview();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeMenuReview]);
  const rows: Row[] = menuItems.map((item) => {
    if (!item.recipeId) return { item, group: 'fix', label: 'No recipe' };
    const s = statusOf(item.recipeId);
    const k = statusKey(s);
    if (k === 'review') return { item, group: 'fix', label: `${s.issues} ${s.issues === 1 ? 'issue' : 'issues'}` };
    return k === 'certified' ? { item, group: 'done', label: 'Certified' } : { item, group: 'certify', label: 'Not certified' };
  });
  const count = (g: Group) => rows.filter((r) => r.group === g).length;

  // One group at a time; open on the dish's group (from a dish card), else the first that has work in it
  const [filter, setFilter] = useState<Group>(() => rows.find((r) => r.item.id === menuItemId)?.group ?? GROUPS.find((g) => count(g.key))?.key ?? 'fix');
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const shownRows = rows.filter((r) => r.group === filter);
  const shown = shownRows.map((r) => r.item.id);

  // ← → follow the list as shown
  useEffect(() => setMenuOrder(shown), [shown.join(), setMenuOrder]); // eslint-disable-line react-hooks/exhaustive-deps

  // Ticks only count for dishes still waiting to be certified
  const toCertify = rows.filter((r) => r.group === 'certify');
  const ticked = toCertify.filter((r) => checked.has(r.item.id));
  const toggle = (id: string) =>
    setChecked((c) => {
      const n = new Set(c);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const certifyTicked = () => {
    const ids = [...new Set(ticked.map((r) => r.item.recipeId!))];
    const snap = snapshot(ids);
    const n = certify(ids);
    setChecked(new Set());
    if (n) showSnack(`${n} ${n === 1 ? 'recipe' : 'recipes'} certified`, () => restore(snap));
  };

  const current = rows.find((r) => r.item.id === menuItemId) ?? shownRows[0] ?? rows[0];

  return (
    <div className="menu-dialog-layer">
      <div ref={dialog} className="menu-dialog menu-review" role="dialog" aria-modal="true" aria-labelledby="menu-review-title" tabIndex={-1}>
        <aside className="menu-queue" aria-label="Dishes on this week's menu">
          <div className="queue-head">
            <div className="queue-title-row">
              <md-filled-tonal-icon-button class="queue-close" aria-label="Close menu review" title="Close (Esc)" onClick={closeMenuReview}>
                <md-icon>close</md-icon>
              </md-filled-tonal-icon-button>
              <h1 id="menu-review-title" className="md-typescale-title-large">
                {weekLabel()} · {MENU_WEEK.cafe}
              </h1>
            </div>
            <div className="queue-chips" role="radiogroup" aria-label="Show">
              {GROUPS.map((g) => (
                <button
                  key={g.key}
                  type="button"
                  role="radio"
                  className={`filter-chip md-typescale-label-large ${filter === g.key ? 'on' : ''}`}
                  aria-checked={filter === g.key}
                  onClick={() => setFilter(g.key)}
                >
                  {filter === g.key ? <md-icon aria-hidden="true">check</md-icon> : null}
                  {g.title} {count(g.key)}
                </button>
              ))}
            </div>
          </div>

          <div className="queue-card">
            {filter === 'certify' && toCertify.length ? (
              <div className="queue-actions">
                <label className="select-all md-typescale-label-large">
                  <md-checkbox
                    aria-label="Select all to certify"
                    checked={ticked.length === toCertify.length}
                    indeterminate={ticked.length > 0 && ticked.length < toCertify.length}
                    onChange={() => setChecked(ticked.length === toCertify.length ? new Set() : new Set(toCertify.map((r) => r.item.id)))}
                  />
                  Select all
                </label>
                <md-filled-tonal-button class="certify-ticked" disabled={!ticked.length} onClick={certifyTicked}>
                  {ticked.length ? `Certify ${ticked.length}` : 'Certify'}
                </md-filled-tonal-button>
              </div>
            ) : null}
            {shownRows.length ? (
              <ul className="queue-list" aria-label={GROUPS.find((g) => g.key === filter)!.title}>
                {shownRows.map((r) => (
                  <li key={r.item.id} className={`queue-item ${r.item.id === current.item.id ? 'current' : ''}`}>
                    {filter === 'certify' ? (
                      <md-checkbox aria-label={`Select ${r.item.dish}`} checked={checked.has(r.item.id)} onChange={() => toggle(r.item.id)} />
                    ) : null}
                    <button
                      type="button"
                      className="queue-open"
                      aria-current={r.item.id === current.item.id ? 'true' : undefined}
                      onClick={() => openMenu(r.item.id)}
                    >
                      <span className="md-typescale-body-large queue-dish">{r.item.dish}</span>
                      <span className="md-typescale-body-small queue-meta">
                        <span className={`queue-status md-typescale-label-medium status-${r.group}`}>
                          <span className="status-dot" aria-hidden="true" />
                          {r.label}
                        </span>
                        {' · '}
                        {r.item.days.length} {r.item.days.length === 1 ? 'service' : 'services'} · {dayNames(r.item.days)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="queue-empty md-typescale-body-medium muted">{EMPTY[filter]}</p>
            )}
          </div>
        </aside>

        {/* The recipe scrolls inside the dialog; a new dish or sub-recipe starts at the top */}
        <ScrollRoot.Provider value={pane}>
          {current.item.recipeId ? (
            <main ref={pane} className={`recipe-page in-menu ${settings.highlight ? 'highlight-on' : ''}`} key={`${current.item.id}:${selectedId}`}>
              <RecipeHeader />
              <div className="recipe-body">{tab === 'kitchen' ? <KitchenTab /> : <GooglerTab />}</div>
            </main>
          ) : (
            <main ref={pane} className="recipe-page in-menu" key={current.item.id}>
              <NoRecipe item={current.item} />
            </main>
          )}
        </ScrollRoot.Provider>
      </div>
    </div>
  );
}

/** The menu names a dish no recipe matched: say so and let the user pick one. */
function NoRecipe({ item }: { item: MenuItem }) {
  return (
    <div className="recipe-body">
      <div className="card no-recipe">
        <md-icon aria-hidden="true">link_off</md-icon>
        <h2 className="md-typescale-title-large">{item.dish}</h2>
        <p className="md-typescale-body-medium muted">
          The menu lists this dish, but no recipe in your books matches it. Choose the recipe to use. If it isn’t there yet, import its recipe book first.
        </p>
        <RecipePicker item={item} />
      </div>
    </div>
  );
}

function RecipePicker({ item, onDone }: { item: MenuItem; onDone?: () => void }) {
  const { linkRecipe } = useRecipeStore();
  const ref = useMdEvent<MdOutlinedSelect>('change', (el) => {
    if (el.value) linkRecipe(item.id, el.value);
    onDone?.();
  });
  const options = useMemo(() => RECIPE_LIST.filter((r) => !r.tab.includes('(sub)') && r.usedIn.length === 0), []);
  return (
    <md-outlined-select ref={ref} label="Recipe" value={item.recipeId ?? ''} class="recipe-picker" menuPositioning="fixed">
      {options.map((r) => (
        <md-select-option key={r.id} value={r.id} selected={r.id === item.recipeId}>
          <div slot="headline">{r.title}</div>
        </md-select-option>
      ))}
    </md-outlined-select>
  );
}
