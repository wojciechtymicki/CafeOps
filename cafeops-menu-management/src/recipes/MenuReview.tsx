/**
 * Menu review (Menu tab), a page of its own (Figma 602:54492) opened from the
 * week's menu: the planned menu for a café week, uploaded as a
 * spreadsheet that links each dish to its recipe. Before the week can run,
 * every dish needs a recipe with no issues, certified.
 *
 * Left: the dishes, one group at a time: Fix (issues or no recipe), Certify and
 * Ready (certified). Right: the selected dish's recipe page, compact, so you can fix
 * and certify without leaving the list. ← → step through the dishes. Back (the
 * button or the browser's) returns to the week view as it was left.
 */
import { useEffect, useRef, useState } from 'react';
import type { MdMenu } from '@material/web/menu/menu.js';
import { useMdEvent } from '../design-system';
import { FindRecipeDialog } from './FindRecipeDialog';
import { GooglerTab } from './GooglerTab';
import { ImportDialog, type ImportKind } from './ImportDialog';
import { KitchenTab } from './KitchenTab';
import { CAFE_NAMES, keptMeal, setKeptMeal } from './MenuWeekView';
import { MEALS, MENU_GRID, MENU_WEEK, dayNames, itemsInMeal, weekLabel, type Meal, type MenuItem } from './menuWeek';
import { RecipeHeader } from './RecipeHeader';
import { ScrollRoot } from './useCollapseOnScroll';
import { statusKey } from './StatusTags';
import { useRecipeStore } from './store';
import './list.css';
import './menu.css';

type Group = 'fix' | 'certify' | 'done';

/** Stations in menu order (Hot line, Grill, Soup, …); each tab lists its dishes under them */
const STATIONS = [...new Set(MENU_GRID.flatMap((m) => m.stations.map((s) => s.name)))];
/** "Hot line · Protein" → "Hot line" */
const stationOf = (item: MenuItem) => item.station.split(' · ')[0];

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

// Short: the right side (EmptyPane) explains and offers the next step
const EMPTY: Record<Group, string> = {
  fix: 'Nothing to fix.',
  certify: 'Nothing to certify.',
  done: 'No ready dishes yet.',
};

export function MenuReview() {
  const { menuItems, menuItemId, openMenu, setMenuOrder, statusOf, settings, tab, selectedId, closeMenuReview, titleOf } = useRecipeStore();
  const dialog = useRef<HTMLDivElement>(null);
  const [cafeMenu, setCafeMenu] = useState(false);
  const [mealMenu, setMealMenu] = useState(false);
  const mealMenuRef = useMdEvent<MdMenu>('closed', () => setMealMenu(false));
  // One meal at a time (Figma 752:48686): the week view's meal if the dish is served then, else the dish's own
  const [meal, setMealState] = useState<Meal>(() => {
    const k = keptMeal();
    return itemsInMeal(k).includes(menuItemId) ? k : (MEALS.find((m) => itemsInMeal(m).includes(menuItemId)) ?? k);
  });
  const inMeal = new Set(itemsInMeal(meal));
  // A dish from elsewhere (a link, the arrows): show the meal it's served at
  useEffect(() => {
    if (itemsInMeal(meal).includes(menuItemId)) return;
    const m = MEALS.find((x) => itemsInMeal(x).includes(menuItemId));
    if (m) {
      setMealState(m);
      setKeptMeal(m);
    }
  }, [menuItemId]); // eslint-disable-line react-hooks/exhaustive-deps
  const cafeMenuRef = useMdEvent<MdMenu>('closed', () => setCafeMenu(false));
  const pane = useRef<HTMLElement>(null);

  // A page: it starts at the top, and focus starts in it for the keyboard
  useEffect(() => {
    window.scrollTo(0, 0);
    dialog.current?.focus();
  }, []);
  // Products (plain yoghurt…) aren't recipes: nothing to fix or certify, so they're not in the review
  const rows: Row[] = menuItems
    .filter((item) => inMeal.has(item.id) && !item.productId)
    .map((item) => {
      if (!item.recipeId) return { item, group: 'fix', label: 'No recipe' };
      const s = statusOf(item.recipeId);
      const k = statusKey(s);
      if (k === 'review') return { item, group: 'fix', label: `${s.issues} ${s.issues === 1 ? 'issue' : 'issues'}` };
      return k === 'certified' ? { item, group: 'done', label: 'Ready' } : { item, group: 'certify', label: 'Not certified' };
    });

  // Search (Figma 767:53239) looks through all three tabs of this meal: by dish name or its recipe's title.
  // The tab counts become match counts, so you can see where the dish is
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const matches = (item: MenuItem) => !q || `${item.dish} ${item.recipeId ? titleOf(item.recipeId) : ''}`.toLowerCase().includes(q);
  const found = rows.filter((r) => matches(r.item));
  const count = (g: Group) => found.filter((r) => r.group === g).length;
  // One group at a time; open on the dish's group (from a dish card), else the first that has work in it
  const [filter, setFilter] = useState<Group>(() => rows.find((r) => r.item.id === menuItemId)?.group ?? GROUPS.find((g) => count(g.key))?.key ?? 'fix');
  const inGroup = found.filter((r) => r.group === filter);
  // Matches at the other meals in the open tab only, so the link says what you'll see there
  const groupOf = (it: MenuItem): Group => {
    if (!it.recipeId) return 'fix';
    const k = statusKey(statusOf(it.recipeId));
    return k === 'review' ? 'fix' : k === 'certified' ? 'done' : 'certify';
  };
  const TAB_WORD: Record<Group, string> = { fix: 'to fix', certify: 'to certify', done: 'ready' };
  // Dishes per meal this week (matches while searching), shown in the meal dropdown: the search works one
  // meal at a time, and the dropdown says where else it found something
  const mealCount = (m: Meal) => menuItems.filter((it) => itemsInMeal(m).includes(it.id) && !it.productId && matches(it)).length;
  const weekMatches = MEALS.reduce((n, m) => n + mealCount(m), 0);
  // Every tab reads like the menu: grouped by station, in menu order (← → follow it too)
  const shownRows = STATIONS.flatMap((st) => inGroup.filter((r) => stationOf(r.item) === st));
  const shown = shownRows.map((r) => r.item.id);

  // ← → follow the list as shown
  useEffect(() => setMenuOrder(shown), [shown.join(), setMenuOrder]); // eslint-disable-line react-hooks/exhaustive-deps

  const current = rows.find((r) => r.item.id === menuItemId) ?? shownRows[0] ?? rows[0];

  // Certifying moves the dish to Ready; in the Certify tab the next dish in line opens
  // (the one after it, else the one before), so the queue keeps moving
  const prevShown = useRef<string[]>(shown);
  useEffect(() => {
    const before = prevShown.current;
    prevShown.current = shown;
    const id = current.item.id;
    if (filter !== 'certify' || !before.includes(id) || shown.includes(id)) return;
    const i = before.indexOf(id);
    const next =
      before.slice(i + 1).find((x) => shown.includes(x)) ??
      before
        .slice(0, i)
        .reverse()
        .find((x) => shown.includes(x));
    if (next) openMenu(next);
  }, [shown.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  // Nothing matches in this tab but something does in another: show that one
  useEffect(() => {
    if (!q || count(filter)) return;
    const g = GROUPS.find((x) => count(x.key));
    if (g) setFilter(g.key);
  }, [q, meal]); // eslint-disable-line react-hooks/exhaustive-deps

  // The dish being reviewed stays in view in the list (it can be far down when opened from the menu)
  useEffect(() => {
    dialog.current?.querySelector('.queue-item.current')?.scrollIntoView({ block: 'nearest' });
  }, [current.item.id, filter]);

  // Another meal (and tab): the list follows, and so does the week view when you go back
  const showMeal = (m: Meal, g: Group = filter) => {
    setMealState(m);
    setKeptMeal(m);
    setFilter(g);
    if (itemsInMeal(m).includes(current.item.id) && groupOf(current.item) === g && matches(current.item)) return;
    const ids = new Set(itemsInMeal(m));
    const first = STATIONS.flatMap((st) => menuItems.filter((it) => ids.has(it.id) && !it.productId && stationOf(it) === st && matches(it))).find(
      (it) => groupOf(it) === g,
    );
    if (first) openMenu(first.id);
  };

  // A tab shows its own dishes: switching opens the first one, so Ready never shows a recipe still to certify
  // Each tab remembers the dish you had open, so coming back to it reopens that one
  const lastByTab = useRef<Partial<Record<Group, string>>>({});
  useEffect(() => {
    if (shown.includes(current.item.id)) lastByTab.current[filter] = current.item.id;
  }, [current.item.id, filter, shown.join()]); // eslint-disable-line react-hooks/exhaustive-deps

  // A tab shows its own dishes: switching opens the one you had open there, else its first.
  // An empty tab shows nothing on the right (EmptyPane), never another tab's dish
  const showGroup = (g: Group) => {
    setFilter(g);
    const inTab = STATIONS.flatMap((st) => found.filter((r) => r.group === g && stationOf(r.item) === st));
    const back = inTab.find((r) => r.item.id === lastByTab.current[g]);
    const next = back ?? inTab[0];
    if (next && next.item.id !== current.item.id) openMenu(next.item.id);
  };

  return (
    <div className="menu-review-page">
      <div ref={dialog} className="menu-dialog menu-review" role="region" aria-labelledby="menu-review-title" tabIndex={-1}>
        <aside className="menu-queue" aria-label="Dishes on this week's menu">
          <div className="queue-head">
            <div className="queue-title-row">
              <md-filled-tonal-icon-button class="queue-close" aria-label="Close and go back to the menu" title="Back to the menu" onClick={closeMenuReview}>
                <md-icon>close</md-icon>
              </md-filled-tonal-icon-button>
              {/* The café, with its switcher; ✕ goes back to the menu */}
              <div className="queue-where">
                <h1 id="menu-review-title" className="queue-crumbs md-typescale-title-large">
                  <button
                    type="button"
                    id="review-cafe"
                    className="crumb-cafe"
                    aria-haspopup="menu"
                    aria-expanded={cafeMenu}
                    aria-label={`Café: ${MENU_WEEK.cafe}. Change café`}
                    onClick={() => setCafeMenu((o) => !o)}
                  >
                    {MENU_WEEK.cafe}
                    <md-icon aria-hidden="true">arrow_drop_down</md-icon>
                  </button>
                </h1>
                {/* The prototype has one café's menu for one week: the other choices don't go anywhere yet */}
                <md-menu ref={cafeMenuRef} anchor="review-cafe" open={cafeMenu} positioning="popover" class="cafe-menu">
                  {CAFE_NAMES.map((name) => (
                    <md-menu-item
                      key={name}
                      onClick={() => setCafeMenu(false)}
                      selected={name === MENU_WEEK.cafe}
                      title={name === MENU_WEEK.cafe ? undefined : 'Only Hashtable has a menu in this prototype'}
                    >
                      {name === MENU_WEEK.cafe ? <md-icon slot="start">check</md-icon> : <span slot="start" className="cafe-menu-gap" />}
                      <div slot="headline">{name}</div>
                    </md-menu-item>
                  ))}
                </md-menu>
              </div>
            </div>
            {/* Week and meal (Figma 752:48685). The prototype plans one week, so the week arrows don't go anywhere yet */}
            <div className="queue-filters">
              <div
                className="review-week md-typescale-label-large"
                role="group"
                aria-label={`Week: ${weekLabel()}, next week`}
                title={`${weekLabel()} · Next week`}
              >
                <button type="button" className="pill-arrow" aria-label="Previous week" title="Only next week is planned in this prototype">
                  <md-icon>chevron_left</md-icon>
                </button>
                {/* Shorter than the week view's label so the meal fits beside it in the 350px column */}
                <span>{weekLabel()}</span>
                <button type="button" className="pill-arrow" aria-label="Following week" title="Only next week is planned in this prototype">
                  <md-icon>chevron_right</md-icon>
                </button>
              </div>
              <button
                type="button"
                id="review-meal"
                className="review-meal md-typescale-label-large"
                aria-haspopup="menu"
                aria-expanded={mealMenu}
                aria-label={`Meal: ${meal}, ${mealCount(meal)} ${q ? 'matching dishes' : 'dishes'}. Change meal`}
                onClick={() => setMealMenu((o) => !o)}
              >
                {meal}
                <span className={`meal-count ${q ? 'searching' : ''}`}>{mealCount(meal)}</span>
                <md-icon aria-hidden="true">arrow_drop_down</md-icon>
              </button>
              <md-menu ref={mealMenuRef} anchor="review-meal" open={mealMenu} positioning="popover" class="meal-menu">
                {MEALS.map((m) => (
                  <md-menu-item
                    key={m}
                    selected={m === meal}
                    onClick={() => {
                      setMealMenu(false);
                      showMeal(m);
                    }}
                  >
                    {m === meal ? <md-icon slot="start">check</md-icon> : <span slot="start" className="cafe-menu-gap" />}
                    <div slot="headline">{m}</div>
                    <span
                      slot="end"
                      className={`meal-count ${q ? 'searching' : ''} md-typescale-label-large`}
                      aria-label={q ? `${mealCount(m)} matching` : `${mealCount(m)} dishes`}
                    >
                      {mealCount(m)}
                    </span>
                  </md-menu-item>
                ))}
              </md-menu>
            </div>
            <label className="list-search small queue-search">
              <md-icon aria-hidden="true">search</md-icon>
              <input
                type="search"
                className="md-typescale-body-small"
                placeholder="Search recipes"
                aria-label={`Search ${meal.toLowerCase()} dishes and recipes`}
                aria-controls="queue-list"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' && query) {
                    e.stopPropagation();
                    setQuery('');
                  }
                }}
              />
              {query ? (
                <button type="button" className="search-clear" aria-label="Clear search" onClick={() => setQuery('')}>
                  <md-icon aria-hidden="true">close</md-icon>
                </button>
              ) : null}
            </label>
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

          <div className="queue-card" id="queue-list">
            {shownRows.length ? (
              <ul className="queue-list" aria-label={GROUPS.find((g) => g.key === filter)!.title}>
                {shownRows.map((r, i) => [
                  i === 0 || stationOf(shownRows[i - 1].item) !== stationOf(r.item) ? (
                    <li key={`station:${stationOf(r.item)}`} className="queue-station md-typescale-label-large" role="presentation">
                      <span>{stationOf(r.item)}</span>
                      <span className="queue-station-count">{shownRows.filter((x) => stationOf(x.item) === stationOf(r.item)).length}</span>
                    </li>
                  ) : null,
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
                  </li>,
                ])}
              </ul>
            ) : (
              <div className="queue-empty">
                {!q ? (
                  <p className="md-typescale-body-medium muted">{EMPTY[filter]}</p>
                ) : weekMatches ? (
                  // The other meals' matches are counted in the meal dropdown; the other tabs' on the chips
                  <p className="md-typescale-body-medium muted">
                    {filter === 'done' ? `No ready ${meal.toLowerCase()} dishes` : `No ${meal.toLowerCase()} dishes ${TAB_WORD[filter]}`} match “{query.trim()}
                    ”.
                  </p>
                ) : (
                  <>
                    <p className="md-typescale-body-medium muted">Nothing on this week’s menu matches “{query.trim()}”.</p>
                    <p className="md-typescale-body-small muted">Search looks at dish names and recipe titles.</p>
                  </>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* The recipe scrolls inside the dialog; a new dish or sub-recipe starts at the top */}
        <ScrollRoot.Provider value={pane}>
          {!shownRows.length ? (
            <main ref={pane} className="recipe-page in-menu empty-pane-page" key={`empty:${filter}`}>
              <EmptyPane
                filter={filter}
                meal={meal}
                query={query.trim()}
                count={count}
                weekMatches={weekMatches}
                onTab={showGroup}
                onClear={() => setQuery('')}
              />
            </main>
          ) : current.item.recipeId ? (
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
 * The right side when the open tab has no dishes: why it's empty and where to go next,
 * instead of leaving another tab's recipe on screen.
 */
function EmptyPane({
  filter,
  meal,
  query,
  count,
  weekMatches,
  onTab,
  onClear,
}: {
  filter: Group;
  meal: Meal;
  query: string;
  count: (g: Group) => number;
  /** Matches at every meal this week */
  weekMatches: number;
  onTab: (g: Group) => void;
  onClear: () => void;
}) {
  const m = meal.toLowerCase();
  const go = (g: Group, label: string) => ({ label: `${label} (${count(g)})`, run: () => onTab(g) });
  let icon: string, title: string, text: string;
  let actions: { label: string; run: () => void }[] = [];
  if (query && !weekMatches) {
    // Nothing anywhere this week (Figma "Empty state · 6")
    icon = 'search_off';
    title = `Nothing on this week’s menu matches “${query}”`;
    text = 'Search looks at dish names and recipe titles. Try another word, or clear the search to see every dish.';
    actions = [{ label: 'Clear search', run: onClear }];
  } else if (query) {
    icon = 'search_off';
    title = filter === 'done' ? `No ready ${m} dishes match “${query}”` : `No ${m} dishes ${filter === 'fix' ? 'to fix' : 'to certify'} match “${query}”`;
    text = 'Search looks at dish names and recipe titles, at this meal. The meal menu shows how many match at the other meals.';
    const other = GROUPS.find((g) => g.key !== filter && count(g.key));
    actions = [{ label: 'Clear search', run: onClear }, ...(other ? [go(other.key, `Show ${other.title}`)] : [])];
  } else if (filter === 'fix') {
    icon = 'task_alt';
    title = 'Nothing to fix';
    text = `Every ${m} dish has a recipe with no issues.`;
    actions = count('certify') ? [go('certify', 'Go to Certify')] : count('done') ? [go('done', 'See ready dishes')] : [];
  } else if (filter === 'certify') {
    icon = count('fix') ? 'pending_actions' : 'verified';
    title = count('fix') ? 'Nothing to certify yet' : 'Everything is certified';
    text = count('fix') ? `The ${m} dishes left still have issues. Fix them, then certify them here.` : `Every ${m} dish is certified and ready to serve.`;
    actions = count('fix') ? [go('fix', 'Go to Fix')] : count('done') ? [go('done', 'See ready dishes')] : [];
  } else {
    icon = 'hourglass_empty';
    title = 'No dishes are ready yet';
    text = 'A dish is ready once its recipe has no issues and is certified.';
    actions = count('certify') ? [go('certify', 'Go to Certify')] : count('fix') ? [go('fix', 'Go to Fix')] : [];
  }
  return (
    <section className="empty-pane" aria-live="polite">
      <span className="empty-pane-icon" aria-hidden="true">
        <md-icon>{icon}</md-icon>
      </span>
      <h2 className="md-typescale-headline-small">{title}</h2>
      <p className="md-typescale-body-medium">{text}</p>
      {actions.length ? (
        <div className="empty-pane-actions">
          {actions.map((a, i) =>
            i === 0 ? (
              <md-filled-tonal-button key={a.label} onClick={a.run}>
                {a.label}
              </md-filled-tonal-button>
            ) : (
              <md-text-button key={a.label} onClick={a.run}>
                {a.label}
              </md-text-button>
            ),
          )}
        </div>
      ) : null}
    </section>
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
