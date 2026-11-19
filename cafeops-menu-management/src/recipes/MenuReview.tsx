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
import { useEffect, useRef, useState } from 'react';
import { FindRecipeDialog } from './FindRecipeDialog';
import { GooglerTab } from './GooglerTab';
import { ImportDialog, type ImportKind } from './ImportDialog';
import { KitchenTab } from './KitchenTab';
import { MENU_WEEK, dayNames, weekLabel, type MenuItem } from './menuWeek';
import { RecipeHeader } from './RecipeHeader';
import { ScrollRoot } from './useCollapseOnScroll';
import { statusKey } from './StatusTags';
import { useRecipeStore } from './store';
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
  const { menuItems, menuItemId, openMenu, setMenuOrder, statusOf, settings, tab, selectedId, closeMenuReview } = useRecipeStore();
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
    return k === 'certified' ? { item, group: 'done', label: 'Ready' } : { item, group: 'certify', label: 'Not certified' };
  });
  const count = (g: Group) => rows.filter((r) => r.group === g).length;

  // One group at a time; open on the dish's group (from a dish card), else the first that has work in it
  const [filter, setFilter] = useState<Group>(() => rows.find((r) => r.item.id === menuItemId)?.group ?? GROUPS.find((g) => count(g.key))?.key ?? 'fix');
  const shownRows = rows.filter((r) => r.group === filter);
  const shown = shownRows.map((r) => r.item.id);

  // ← → follow the list as shown
  useEffect(() => setMenuOrder(shown), [shown.join(), setMenuOrder]); // eslint-disable-line react-hooks/exhaustive-deps

  const current = rows.find((r) => r.item.id === menuItemId) ?? shownRows[0] ?? rows[0];

  // A tab shows its own dishes: switching opens the first one, so Ready never shows a recipe still to certify
  const showGroup = (g: Group) => {
    setFilter(g);
    const first = rows.find((r) => r.group === g);
    if (first && current.group !== g) openMenu(first.item.id);
  };

  return (
    <div className="menu-dialog-layer">
      <div ref={dialog} className="menu-dialog menu-review" role="dialog" aria-modal="true" aria-labelledby="menu-review-title" tabIndex={-1}>
        <aside className="menu-queue" aria-label="Dishes on this week's menu">
          <div className="queue-head">
            <div className="queue-title-row">
              <md-filled-tonal-icon-button class="queue-close" aria-label="Close menu review" title="Close (Esc)" onClick={closeMenuReview}>
                <md-icon>close</md-icon>
              </md-filled-tonal-icon-button>
              <h1 id="menu-review-title">
                <span className="md-typescale-title-large">{MENU_WEEK.cafe}</span>
                <span className="md-typescale-title-medium">{weekLabel()}</span>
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
                  onClick={() => showGroup(g.key)}
                >
                  {filter === g.key ? <md-icon aria-hidden="true">check</md-icon> : null}
                  {g.title} {count(g.key)}
                </button>
              ))}
            </div>
          </div>

          <div className="queue-card">
            {shownRows.length ? (
              <ul className="queue-list" aria-label={GROUPS.find((g) => g.key === filter)!.title}>
                {shownRows.map((r) => (
                  <li key={r.item.id} className={`queue-item ${r.item.id === current.item.id ? 'current' : ''}`}>
                    <button
                      type="button"
                      className="queue-open"
                      aria-current={r.item.id === current.item.id ? 'true' : undefined}
                      onClick={() => openMenu(r.item.id)}
                    >
                      <span className="md-typescale-title-small queue-dish">{r.item.dish}</span>
                      <span className="md-typescale-body-small queue-meta">
                        <span className={`queue-status md-typescale-label-medium status-${r.group}`}>
                          {r.item.recipeId ? (
                            <span className="status-dot" aria-hidden="true" />
                          ) : (
                            <md-icon class="status-icon" aria-hidden="true">
                              search_off
                            </md-icon>
                          )}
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
            <main ref={pane} className="recipe-page in-menu no-recipe-page" key={current.item.id}>
              <NoRecipe item={current.item} />
            </main>
          )}
        </ScrollRoot.Provider>
      </div>
    </div>
  );
}

/**
 * The menu names a dish no CafeOps recipe matched (Figma 687:56027). Three ways
 * to fix it: choose a recipe, upload the book it's in, or fix the menu and
 * upload it again.
 */
function NoRecipe({ item }: { item: MenuItem }) {
  const [finding, setFinding] = useState(false);
  const [upload, setUpload] = useState<ImportKind | null>(null);
  const options: { icon: string; title: string; text: string; action: string; actionIcon?: string; run: () => void }[] = [
    {
      icon: 'find_in_page',
      title: 'Choose from CafeOps recipes',
      text: 'Use this if the recipe is already in CafeOps but the menu points to it by a different name or ID.',
      action: 'Choose recipe',
      run: () => setFinding(true),
    },
    {
      icon: 'link_off',
      title: 'Upload its recipe book',
      text: 'Use this if the recipe is in a book you haven’t uploaded. Its recipes are added to CafeOps and this dish links automatically.',
      action: 'Upload recipe book',
      run: () => setUpload('book'),
    },
    {
      icon: 'upload_file',
      title: 'Fix the menu and re-upload',
      text: 'Use this if the spreadsheet has a typo or the wrong recipe. Correct it and upload the menu again.',
      action: 'Re-upload menu',
      actionIcon: 'link',
      run: () => setUpload('menu'),
    },
  ];
  return (
    <div className="no-recipe">
      <header className="no-recipe-head">
        <md-icon aria-hidden="true">link_off</md-icon>
        <h2 className="md-typescale-title-large">{item.dish}</h2>
      </header>
      <div className="no-recipe-banner" role="status">
        <md-icon aria-hidden="true">info</md-icon>
        <p className="md-typescale-body-medium">
          The menu lists this dish, but no recipe in your books matches it. Choose the recipe to use. If it isn’t there yet, import its recipe book first.
        </p>
      </div>
      <div className="no-recipe-body">
        <div className="no-recipe-card">
          <ul className="fix-options" aria-label="Ways to fix">
            {options.map((o) => (
              <li key={o.title} className="fix-option">
                <div className="fix-text">
                  <md-icon aria-hidden="true">{o.icon}</md-icon>
                  <div>
                    <h3 className="md-typescale-title-medium">{o.title}</h3>
                    <p className="md-typescale-body-medium">{o.text}</p>
                  </div>
                </div>
                <md-filled-tonal-button class="fix-action" hasIcon={!!o.actionIcon} onClick={o.run}>
                  {o.actionIcon ? <md-icon slot="icon">{o.actionIcon}</md-icon> : null}
                  {o.action}
                </md-filled-tonal-button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      {finding ? <FindRecipeDialog item={item} onClose={() => setFinding(false)} /> : null}
      {upload ? <ImportDialog kind={upload} onClose={() => setUpload(null)} /> : null}
    </div>
  );
}
