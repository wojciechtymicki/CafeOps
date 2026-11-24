/**
 * The week's menu after it's imported (Menu tab, Figma 609:39663): the
 * site's cafés as cards, and the selected café's menu as a grid per meal —
 * stations with slots × service days, a card per dish showing what still
 * blocks publishing (issues, no recipe, not certified).
 *
 * The menu review dialog opens over this page on arrival; closing it lands
 * here. "Review recipes" and a dish card open it again.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { RecipePanel, type PanelSlot } from './RecipePanel';
import { MENU_GRID, MENU_WEEK, MEALS, dayLabel, itemsInMeal, quarterWeekLabel, weekLabel, type Cell, type Meal, type Station } from './menuWeek';
import { statusKey } from './StatusTags';
import { RECIPE_LIST, useRecipeStore } from './store';
import './list.css';
import './menu-week.css';

type DishState = { kind: 'issues'; n: number } | { kind: 'no-recipe' } | { kind: 'not-certified' } | { kind: 'certified' } | { kind: 'product' };

interface Cafe {
  name: string;
  review: number;
  notCertified: number;
  dishes: number;
  meals: [number, number, number];
}

// The other cafés on the site (mock); Hashtable's numbers come from its menu
const OTHER_CAFES: Cafe[] = [
  { name: 'Backyard Cafe', review: 5, notCertified: 0, dishes: 112, meals: [28, 52, 32] },
  { name: 'Overlook Kitchen', review: 0, notCertified: 30, dishes: 96, meals: [24, 44, 28] },
  { name: 'Sixth Street Commons', review: 0, notCertified: 0, dishes: 104, meals: [26, 48, 30] },
  { name: 'Lakeside Pantry', review: 2, notCertified: 11, dishes: 88, meals: [22, 40, 26] },
];
// Four cards fit the full width; three while the recipe panel narrows the page
const VISIBLE_CAFES = 4;
/** Every café on the site, for the café switcher on the review page */
export const CAFE_NAMES = [MENU_WEEK.cafe, ...OTHER_CAFES.map((c) => c.name)];
const VISIBLE_CAFES_WITH_PANEL = 3;

/**
 * The week view's state outlives it: the full recipe is its own page, and coming
 * back should land on the same meal, open stations, café page, side panel and
 * scroll position. Kept for the session (module scope), not saved anywhere.
 */
const kept: Record<string, unknown> = {};
let keptScroll = 0;
/** The meal the week view shows; the review page reads it and changes it, so Back lands on the same meal */
export const keptMeal = () => (kept.meal as Meal | undefined) ?? 'Lunch';
export const setKeptMeal = (m: Meal) => {
  kept.meal = m;
};
function useKept<T>(key: string, init: () => T): [T, Dispatch<SetStateAction<T>>] {
  const [v, setV] = useState<T>(() => (key in kept ? (kept[key] as T) : init()));
  useEffect(() => {
    kept[key] = v;
  }, [key, v]);
  return [v, setV];
}

export function MenuWeek() {
  const { menuItems, statusOf, openMenu, showSnack } = useRecipeStore();
  const [meal, setMeal] = useKept<Meal>('meal', () => 'Lunch');
  const [open, setOpen] = useKept<Set<string>>('open', () => new Set(['Lunch:Hot line']));
  const [cafeOffset, setCafeOffset] = useKept('cafeOffset', () => 0);
  const [published, setPublished] = useKept<Set<string>>('published', () => new Set());
  // The dish whose recipe shows in the side panel, and which slot it was opened from
  const [panelKept, setPanel] = useKept<{ itemId: string; when: string; key: string } | null>('panel', () => null);
  const closePanel = useCallback(() => setPanel(null), [setPanel]);
  // The dish as it is now (a recipe may have been linked on the review page)
  const panelItem = panelKept ? menuItems.find((i) => i.id === panelKept.itemId) : undefined;
  const panel = panelKept && panelItem ? { key: panelKept.key, slot: { item: panelItem, when: panelKept.when } as PanelSlot } : null;

  // The menu scrolls inside its board (Figma 752:48691): once it moves, the page title,
  // the site line and the café card details fold away and the week moves into the board's header
  const scroller = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(() => keptScroll > 8);
  const onScroll = () => setCompact((scroller.current?.scrollTop ?? 0) > 8);

  // Back from the full recipe: where the chef was. Leaving: remember the scroll
  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    if (scroller.current) scroller.current.scrollTop = keptScroll;
  }, []);
  const openReview = (itemId?: string, sub?: string[]) => {
    keptScroll = scroller.current?.scrollTop ?? 0;
    openMenu(itemId, sub);
  };
  const visible = panel ? VISIBLE_CAFES_WITH_PANEL : VISIBLE_CAFES;

  const stateOf = (itemId: string): DishState => {
    const item = menuItems.find((i) => i.id === itemId)!;
    if (item.productId) return { kind: 'product' };
    if (!item.recipeId) return { kind: 'no-recipe' };
    const s = statusOf(item.recipeId);
    const k = statusKey(s);
    return k === 'review' ? { kind: 'issues', n: s.issues } : k === 'certified' ? { kind: 'certified' } : { kind: 'not-certified' };
  };
  const blocks = (id: string) => stateOf(id).kind;
  const needReview = (ids: string[]) => ids.filter((id) => ['issues', 'no-recipe'].includes(blocks(id))).length;

  // Hashtable, from its menu
  const allIds = menuItems.map((i) => i.id);
  const hashtable: Cafe = {
    name: MENU_WEEK.cafe,
    review: needReview(allIds),
    notCertified: allIds.filter((id) => blocks(id) === 'not-certified').length,
    dishes: allIds.length,
    meals: MEALS.map((m) => itemsInMeal(m).length) as Cafe['meals'],
  };
  const cafes = [hashtable, ...OTHER_CAFES];
  const ready = (c: Cafe) => !c.review && !c.notCertified;

  // Banner: every recipe in the book that needs review, and how many of them this menu uses
  const bookReview = RECIPE_LIST.filter((r) => statusOf(r.id).issues).length;
  const onMenu = new Set(menuItems.filter((i) => i.recipeId && statusOf(i.recipeId).issues).map((i) => i.recipeId)).size;

  const grid = MENU_GRID.find((g) => g.meal === meal)!;
  const toggle = (name: string) =>
    setOpen((o) => {
      const n = new Set(o);
      const k = `${meal}:${name}`;
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  const publish = () => {
    const now = cafes.filter((c) => ready(c) && !published.has(c.name));
    const waiting = cafes.filter((c) => !ready(c)).map((c) => c.name);
    setPublished((p) => new Set([...p, ...now.map((c) => c.name)]));
    showSnack(
      `${now.map((c) => c.name).join(', ')} published for ${weekLabel()}.` +
        (waiting.length ? ` ${waiting.length} ${waiting.length === 1 ? 'café isn’t' : 'cafés aren’t'} ready yet.` : ''),
    );
  };
  const canPublish = cafes.some((c) => ready(c) && !published.has(c.name));

  return (
    <div className={`list-page menu-week ${panel ? 'with-panel' : ''} ${compact ? 'compact' : ''}`}>
      {bookReview ? (
        <div className="list-banner md-typescale-body-medium" role="status">
          <md-icon aria-hidden="true">info</md-icon>
          <p>
            {bookReview} recipe{bookReview === 1 ? ' requires' : 's require'} review. {onMenu} of them {onMenu === 1 ? 'is' : 'are'} on the menu this week.
          </p>
          <button type="button" className="list-banner-action md-typescale-label-large" onClick={() => openReview()}>
            Review recipes
          </button>
        </div>
      ) : null}

      <div className="fold" aria-hidden={compact || undefined}>
        <div>
          <header className="list-head">
            <div className="week-title">
              <h1 className="md-typescale-headline-medium">Menu</h1>
              <div className="week-nav" role="group" aria-label="Week">
                <md-icon-button aria-label="Previous week" title="Only next week is planned in this prototype">
                  <md-icon>chevron_left</md-icon>
                </md-icon-button>
                <span className="md-typescale-label-large">{weekLabel()} · Next week</span>
                <md-icon-button aria-label="Following week" title="Only next week is planned in this prototype">
                  <md-icon>chevron_right</md-icon>
                </md-icon-button>
              </div>
            </div>
            <md-filled-button disabled={!canPublish} onClick={publish}>
              Publish week
            </md-filled-button>
          </header>
        </div>
      </div>

      <section className="cafes" aria-labelledby="cafes-title">
        <div className="fold" aria-hidden={compact || undefined}>
          <div>
            <div className="cafes-head">
              <h2 id="cafes-title" className="md-typescale-title-medium">
                {MENU_WEEK.site} · {cafes.length} cafés
              </h2>
              <div className="cafes-arrows">
                <md-icon-button aria-label="Previous cafés" disabled={cafeOffset === 0} onClick={() => setCafeOffset(0)}>
                  <md-icon>chevron_left</md-icon>
                </md-icon-button>
                <md-icon-button aria-label="More cafés" disabled={cafeOffset + visible >= cafes.length} onClick={() => setCafeOffset(cafes.length - visible)}>
                  <md-icon>chevron_right</md-icon>
                </md-icon-button>
              </div>
            </div>
          </div>
        </div>
        <div className="cafe-cards">
          {cafes.slice(cafeOffset, cafeOffset + visible).map((c) => (
            <article
              key={c.name}
              className={`cafe-card ${c.name === MENU_WEEK.cafe ? 'selected' : ''}`}
              aria-current={c.name === MENU_WEEK.cafe ? 'true' : undefined}
              title={c.name === MENU_WEEK.cafe ? undefined : 'Only Hashtable’s menu is loaded in this prototype'}
            >
              <div className="cafe-name">
                <h3 className="md-typescale-title-medium">{c.name}</h3>
                <md-icon aria-hidden="true">more_vert</md-icon>
              </div>
              <div className="cafe-chips md-typescale-label-medium">
                {c.review ? <span className="pill pill-red">{c.review} need review</span> : null}
                {c.notCertified ? <span className="pill pill-yellow">{c.notCertified} not certified</span> : null}
                {ready(c) ? (
                  published.has(c.name) ? (
                    <span className="pill pill-green">Published</span>
                  ) : (
                    <span className="pill pill-cyan">Ready to publish</span>
                  )
                ) : null}
              </div>
              <div className="fold">
                <div>
                  <hr />
                  <p className="cafe-highlights md-typescale-body-medium">
                    <span>{c.dishes} dishes</span>
                    <span>
                      B {c.meals[0]} · L {c.meals[1]} · D {c.meals[2]}
                    </span>
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="menu-section" aria-label={`${MENU_WEEK.cafe} menu`}>
        <div className="menu-board">
          <div className="board-head">
            <div className="board-filters">
              <div className="board-meals" role="radiogroup" aria-label="Meal">
                {MEALS.map((m) => {
                  const n = needReview(itemsInMeal(m));
                  const on = m === meal;
                  return (
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      className={`filter-chip md-typescale-label-large ${on ? 'on' : ''} ${n ? 'has-trailing' : ''}`}
                      onClick={() => setMeal(m)}
                    >
                      {on ? <md-icon aria-hidden="true">check</md-icon> : null}
                      {m}
                      {n ? (
                        <span className="chip-badge md-typescale-label-small" aria-label={`${n} need review`}>
                          {n}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
              <span className="board-divider" aria-hidden="true" />
              <button type="button" className="filter-chip has-trailing md-typescale-label-large" title="Coming soon">
                All {itemsInMeal(meal).length}
                <md-icon aria-hidden="true">arrow_drop_down</md-icon>
              </button>
            </div>
            {compact ? (
              <div className="week-nav board-week-nav" role="group" aria-label="Week">
                <md-icon-button aria-label="Previous week" title="Only next week is planned in this prototype">
                  <md-icon>chevron_left</md-icon>
                </md-icon-button>
                <span className="md-typescale-label-large">{weekLabel()} · Next week</span>
                <md-icon-button aria-label="Following week" title="Only next week is planned in this prototype">
                  <md-icon>chevron_right</md-icon>
                </md-icon-button>
              </div>
            ) : (
              <p className="board-week md-typescale-label-large">{quarterWeekLabel()}</p>
            )}
          </div>

          <div className="board-row board-days">
            <div className="board-cell">
              <span className="md-typescale-title-small">{grid.meal}</span>
              <span className="md-typescale-body-small">{grid.hours}</span>
            </div>
            {[0, 1, 2, 3, 4].map((d) => (
              <div key={d} className="board-cell">
                <span className="md-typescale-title-small">{dayLabel(d).weekday}</span>
                <span className="md-typescale-body-small">{dayLabel(d).date}</span>
              </div>
            ))}
          </div>

          <div ref={scroller} className="board-scroll" onScroll={onScroll}>
            {grid.stations.map((s) => (
              <StationBlock
                key={s.name}
                station={s}
                open={open.has(`${meal}:${s.name}`)}
                onToggle={() => toggle(s.name)}
                stateOf={stateOf}
                selected={panel?.key ?? null}
                onOpen={(id, slotName, day) => {
                  const item = menuItems.find((i) => i.id === id)!;
                  const { weekday, date } = dayLabel(day);
                  setPanel({ key: `${meal}:${s.name}:${slotName}:${day}`, itemId: item.id, when: `${weekday}, ${date} · ${meal} · ${s.name} · ${slotName}` });
                }}
                dishName={(id) => menuItems.find((i) => i.id === id)!.dish}
              />
            ))}
          </div>
        </div>
      </section>
      {panel ? <RecipePanel slot={panel.slot} onClose={closePanel} onOpenFull={openReview} /> : null}
    </div>
  );
}

function StationBlock({
  station,
  open,
  onToggle,
  stateOf,
  selected,
  onOpen,
  dishName,
}: {
  station: Station;
  open: boolean;
  onToggle: () => void;
  stateOf: (id: string) => DishState;
  /** "Lunch:Hot line:Protein:1", the slot whose recipe is in the side panel */
  selected: string | null;
  onOpen: (id: string, slot: string, day: number) => void;
  dishName: (id: string) => string;
}) {
  // Every scheduled slot this week (a dish served on 3 days counts 3 times, as on the board)
  const served = station.slots.flatMap((sl) => sl.cells.filter((c) => c.item).map((c) => stateOf(c.item!).kind));
  const review = served.filter((k) => k === 'issues' || k === 'no-recipe').length;
  const notCertified = served.filter((k) => k === 'not-certified').length;
  return (
    <div className="station">
      <button type="button" className="station-head" aria-expanded={open} onClick={onToggle}>
        <span className="station-chevron" aria-hidden="true">
          <md-icon>{open ? 'keyboard_arrow_down' : 'chevron_right'}</md-icon>
        </span>
        <span className="station-text">
          <span className="md-typescale-title-small">{station.name}</span>
          <span className="md-typescale-body-small">
            {station.slots.length} {station.slots.length === 1 ? 'slot' : 'slots'}
          </span>
        </span>
        {station.pickup ? (
          <span className="station-text station-pickup">
            <span className="md-typescale-title-small">Pickup time</span>
            <span className="md-typescale-body-small">{station.pickup}</span>
          </span>
        ) : null}
        {/* What's served across the week, and what still blocks publishing (Figma 683:48284) */}
        <span className="station-text station-summary">
          <span className="md-typescale-title-small">
            {served.length} {served.length === 1 ? 'dish' : 'dishes'}
          </span>
          {review || notCertified ? (
            <span className="md-typescale-body-small">
              {review ? <span className="summary-review">{review} require review</span> : null}
              {review && notCertified ? ' · ' : null}
              {notCertified ? <span className="summary-warn">{notCertified} not certified</span> : null}
            </span>
          ) : (
            <span className="md-typescale-body-small summary-ok">{served.length ? 'All certified' : 'Nothing scheduled'}</span>
          )}
        </span>
      </button>
      {open ? (
        <div className="station-schedule">
          {station.regions ? (
            <div className="board-row board-regions">
              <div className="board-cell md-typescale-title-small">Region</div>
              {station.regions.map((r, i) => (
                <div key={i} className="board-cell md-typescale-body-medium">
                  {r}
                </div>
              ))}
            </div>
          ) : null}
          {station.slots.map((sl) => (
            <div key={sl.name} className="board-row board-slot">
              <div className="board-cell">
                <span className="md-typescale-title-small">{sl.name}</span>
                <span className="md-typescale-body-small">{sl.repeat}</span>
              </div>
              {sl.cells.map((c, d) => (
                <DishCard
                  key={d}
                  cell={c}
                  stateOf={stateOf}
                  selected={!!selected && selected.endsWith(`:${station.name}:${sl.name}:${d}`)}
                  onOpen={(id) => onOpen(id, sl.name, d)}
                  dishName={dishName}
                />
              ))}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function DishCard({
  cell,
  stateOf,
  selected,
  onOpen,
  dishName,
}: {
  cell: Cell;
  stateOf: (id: string) => DishState;
  selected: boolean;
  onOpen: (id: string) => void;
  dishName: (id: string) => string;
}) {
  if (!cell.item) {
    return (
      <div className="dish-card unscheduled">
        <span className="dish-name md-typescale-title-small">Not scheduled</span>
      </div>
    );
  }
  const id = cell.item;
  const st = stateOf(id);
  return (
    <button
      type="button"
      className={`dish-card ${selected ? 'selected' : ''}`}
      aria-pressed={selected}
      onClick={() => onOpen(id)}
      title={st.kind === 'product' ? `Show the product ${dishName(id)}` : `Show the recipe for ${dishName(id)}`}
    >
      <span className="dish-name md-typescale-title-small">{dishName(id)}</span>
      <span className="dish-status">
        {st.kind === 'certified' ? (
          <span />
        ) : st.kind === 'product' ? (
          // Bought, not cooked: no recipe to fix or certify
          <span className="dish-state product md-typescale-label-medium">
            <md-icon aria-hidden="true">inventory_2</md-icon>
            <span className="dish-state-label">Product</span>
          </span>
        ) : (
          <span className={`dish-state md-typescale-label-medium ${st.kind === 'not-certified' ? 'warn' : 'error'}`}>
            <span className="dish-dot" aria-hidden="true" />
            {/* Narrow cards (the recipe panel open) shorten the label, never the star */}
            <span className="dish-state-label">
              {st.kind === 'issues' ? `${st.n} ${st.n === 1 ? 'issue' : 'issues'}` : st.kind === 'no-recipe' ? 'No recipe' : 'Not certified'}
            </span>
          </span>
        )}
        {cell.star ? (
          <md-icon class="dish-star" aria-label="Chef’s pick">
            star
          </md-icon>
        ) : null}
      </span>
    </button>
  );
}
