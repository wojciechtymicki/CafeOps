/**
 * Recipe list (Figma "Recipes - Errors", 150:11086; statuses 367:44184): every
 * recipe in the book with its review status, see StatusTags.tsx. Search filters
 * the table; the Recipe book chip and Import button are placeholders.
 */
import { useState } from 'react';
import type { MdMenu } from '@material/web/menu/menu.js';
import { useMdEvent } from '../design-system';
import { useCollapseOnScroll } from './useCollapseOnScroll';
import { BOOK, RECIPE_LIST, useRecipeStore, type ListState } from './store';
import type { ImportedRecipe } from './types';
import { StatusTags, statusKey, type RecipeStatus } from './StatusTags';
import './list.css';

type Filter = ListState['filter'];
type SortKey = ListState['sort']['key'];

/** "Fluxon Copy of Recipe Book Asian.xlsx" → "Asian" */
const BOOK_NAME = BOOK.source.replace(/\.xlsx$/i, '').replace(/^.*Recipe Book\s*/i, '') || 'Recipe book';

const isSubRecipe = (r: ImportedRecipe) => r.tab.includes('(sub)') || r.usedIn.length > 0;

/** "Main Entree: Vegetarian Entree" → "Vegetarian entree"; sub-recipes get "Sub-recipe · …". */
function category(r: ImportedRecipe): string {
  const raw = r.categories.recipeCategory.split(':').pop()!.trim();
  const nice = raw ? raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase() : '';
  if (isSubRecipe(r)) return nice ? `Sub-recipe · ${nice}` : 'Sub-recipe';
  return nice;
}

/** No menu schedule yet: sub-recipes say where they're used, others aren't on the menu. */
function nextServed(r: ImportedRecipe): string {
  if (r.usedIn.length) return `Used in ${r.usedIn.length} recipe${r.usedIn.length === 1 ? '' : 's'}`;
  return 'Not on the menu';
}

interface Row {
  id: string;
  dish: string;
  category: string;
  next: string;
  status: RecipeStatus;
}

const PAGE_SIZES = [25, 50, 100];

export function RecipeList() {
  const { statusOf, titleOf, openRecipe, list, setList } = useRecipeStore();
  const { filter, query, sort, pageSize, page } = list;
  const setQuery = (v: string) => setList({ query: v, page: 0 });
  const setPage = (p: number) => setList({ page: p });
  const setPageSize = (n: number) => setList({ pageSize: n, page: 0 });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [sizeOpen, setSizeOpen] = useState(false);
  const sizeMenu = useMdEvent<MdMenu>('closed', () => setSizeOpen(false));

  const rows: Row[] = RECIPE_LIST.map((r) => ({
    id: r.id,
    dish: titleOf(r.id),
    category: category(r),
    next: nextServed(r),
    status: statusOf(r.id),
  }));
  const review = rows.filter((r) => statusKey(r.status) === 'review');

  const q = query.trim().toLowerCase();
  const shown = rows
    .filter(
      (r) =>
        (filter === 'all' ||
          statusKey(r.status) === filter) && (!q || `${r.dish} ${r.category} ${BOOK_NAME}`.toLowerCase().includes(q)),
    )
    .sort((a, b) => {
      // Status: most issues first, then New, then Certified
      const val = (r: Row): string | number =>
        sort.key === 'status' ? (r.status.issues ? -r.status.issues : r.status.certified ? 1 : 0) : sort.key === 'dish' ? r.dish : sort.key === 'category' ? r.category : sort.key === 'next' ? r.next : BOOK_NAME;
      const x = val(a),
        y = val(b);
      const c = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y));
      return c * sort.dir || a.dish.localeCompare(b.dish);
    });

  const pages = Math.max(1, Math.ceil(shown.length / pageSize));
  const current = Math.min(page, pages - 1);
  const pageRows = shown.slice(current * pageSize, current * pageSize + pageSize);
  const go = (p: number) => setPage(Math.max(0, Math.min(pages - 1, p)));
  const pick = (f: Filter) => setList({ filter: f, page: 0 });
  const sortBy = (key: SortKey) => setList({ sort: sort.key === key ? { key, dir: sort.dir === 1 ? -1 : 1 } : { key, dir: 1 }, page: 0 });

  const allOnPage = pageRows.length > 0 && pageRows.every((r) => selected.has(r.id));
  const toggleAll = () =>
    setSelected((s) => {
      const next = new Set(s);
      for (const r of pageRows) {
        if (allOnPage) next.delete(r.id);
        else next.add(r.id);
      }
      return next;
    });
  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // One status each, so New + Requires review + Certified = All
  const count = (k: Filter) => rows.filter((r) => statusKey(r.status) === k).length;
  const counts = { all: rows.length, new: count('new'), review: review.length, certified: count('certified') };
  // The top block is pinned; scrolling folds the banner and the title row away (Figma 522:31378)
  const top = useCollapseOnScroll<HTMLDivElement>(review.length ? 148 : 92);
  const cols = (
    <colgroup>
      <col style={{ width: 56 }} />
      <col />
      <col />
      <col />
      <col />
      <col />
    </colgroup>
  );
  const header = (key: SortKey, label: string) => (
    <th scope="col" aria-sort={sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button type="button" className={`th-sort ${sort.key === key ? 'active' : ''}`} onClick={() => sortBy(key)}>
        {label}
        <md-icon aria-hidden="true">{sort.key === key && sort.dir === -1 ? 'arrow_downward' : 'arrow_upward'}</md-icon>
      </button>
    </th>
  );

  return (
    <div className="list-page">
      <div ref={top} className={`list-top ${review.length ? 'has-banner' : ''}`}>
        {review.length ? (
          <div className="list-banner md-typescale-body-medium" role="status">
            <md-icon aria-hidden="true">info</md-icon>
            <p>
              {review.length} recipe{review.length === 1 ? ' requires' : 's require'} review.
            </p>
            <button type="button" className="list-banner-action md-typescale-label-large" onClick={() => pick('review')}>
              Review recipes
            </button>
          </div>
        ) : null}

        <header className="list-head">
          <h1 className="md-typescale-headline-medium">Recipes</h1>
          <md-filled-button title="Coming soon">Import recipe book</md-filled-button>
        </header>

        <div className="list-tools">
          <div className="list-filters">
            <div className="chip-group" role="group" aria-label="Filter by status">
              <FilterChip on={filter === 'all'} onClick={() => pick('all')}>
                All {counts.all}
              </FilterChip>
              <FilterChip on={filter === 'new'} onClick={() => pick('new')}>
                New {counts.new}
              </FilterChip>
              <FilterChip on={filter === 'review'} onClick={() => pick('review')} badge={counts.review}>
                Requires review
              </FilterChip>
              <FilterChip on={filter === 'certified'} onClick={() => pick('certified')}>
                Certified {counts.certified}
              </FilterChip>
            </div>
            <span className="list-divider" aria-hidden="true" />
            <button
              type="button"
              className="filter-chip md-typescale-label-large has-trailing"
              aria-label={`Recipe book: ${BOOK_NAME}`}
              title="Only one recipe book is imported so far"
            >
              Recipe book
              <md-icon aria-hidden="true">arrow_drop_down</md-icon>
            </button>
          </div>
          <label className="list-search">
            <md-icon aria-hidden="true">search</md-icon>
            <input type="search" className="md-typescale-body-medium" placeholder="Search recipes" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>

        {/* Column headings: part of the pinned block, so they stay on screen while rows scroll under them */}
        <div className="list-head-table">
          <table className="list-table" role="presentation">
            {cols}
            <thead className="md-typescale-title-small">
              <tr>
                <th className="col-check" scope="col">
                  <md-checkbox aria-label="Select all recipes on this page" checked={allOnPage} onChange={toggleAll} />
                </th>
                {header('dish', 'Dish')}
                {header('book', 'Recipe book')}
                {header('category', 'Category')}
                {header('next', 'Next served')}
                {header('status', 'Status')}
              </tr>
            </thead>
          </table>
        </div>
      </div>

      <div className="list-table-wrap">
        <table className={`list-table ${selected.size ? 'selecting' : ''}`} aria-label="Recipes">
          {cols}
          <thead className="visually-hidden-head">
            <tr>
              <th scope="col">Select</th>
              <th scope="col">Dish</th>
              <th scope="col">Recipe book</th>
              <th scope="col">Category</th>
              <th scope="col">Next served</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody className="md-typescale-body-medium">
            {pageRows.map((r) => (
              <tr key={r.id} className={selected.has(r.id) ? 'selected' : undefined} onClick={() => openRecipe(r.id, shown.map((x) => x.id))}>
                <td className="col-check" onClick={(e) => e.stopPropagation()}>
                  <md-checkbox aria-label={`Select ${r.dish}`} checked={selected.has(r.id)} onChange={() => toggle(r.id)} />
                </td>
                <td>
                  <a
                    className="row-link"
                    href={`#/recipe/${r.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      openRecipe(r.id, shown.map((x) => x.id));
                    }}
                  >
                    {r.dish}
                  </a>
                </td>
                <td>{BOOK_NAME}</td>
                <td>{r.category || <span className="muted">Not set</span>}</td>
                <td>{r.next}</td>
                <td>
                  <StatusTags status={r.status} />
                </td>
              </tr>
            ))}
            {pageRows.length === 0 ? (
              <tr className="empty-row">
                <td colSpan={6}>
                  {q ? (
                    <>
                      No recipes match “{query.trim()}”.{' '}
                      <button type="button" className="text-link" onClick={() => setQuery('')}>
                        Clear search
                      </button>
                    </>
                  ) : (
                    'No recipes here.'
                  )}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
        <div className="list-footer md-typescale-body-medium">
          <span className="rows-per-page">
            <span>Rows per page</span>
            <span className="page-size">
              <button
                id="page-size"
                type="button"
                className="page-size-btn md-typescale-body-large"
                aria-haspopup="menu"
                aria-expanded={sizeOpen}
                onClick={() => setSizeOpen((o) => !o)}
              >
                {pageSize}
                <md-icon aria-hidden="true">arrow_drop_down</md-icon>
              </button>
              <md-menu ref={sizeMenu} anchor="page-size" open={sizeOpen} positioning="popover" quick>
                {PAGE_SIZES.map((n) => (
                  <md-menu-item
                    key={n}
                    selected={n === pageSize}
                    onClick={() => {
                      setPageSize(n);
                      setSizeOpen(false);
                    }}
                  >
                    <div slot="headline">{n}</div>
                  </md-menu-item>
                ))}
              </md-menu>
            </span>
          </span>
          <span className="page-range">
            {shown.length ? `${current * pageSize + 1}–${Math.min(shown.length, (current + 1) * pageSize)} of ${shown.length}` : '0 of 0'}
          </span>
          <span className="page-buttons">
            <md-icon-button aria-label="First page" disabled={current === 0} onClick={() => go(0)}>
              <md-icon>first_page</md-icon>
            </md-icon-button>
            <md-icon-button aria-label="Previous page" disabled={current === 0} onClick={() => go(current - 1)}>
              <md-icon>chevron_left</md-icon>
            </md-icon-button>
            <md-icon-button aria-label="Next page" disabled={current >= pages - 1} onClick={() => go(current + 1)}>
              <md-icon>chevron_right</md-icon>
            </md-icon-button>
            <md-icon-button aria-label="Last page" disabled={current >= pages - 1} onClick={() => go(pages - 1)}>
              <md-icon>last_page</md-icon>
            </md-icon-button>
          </span>
        </div>
      </div>
    </div>
  );
}

function FilterChip({ on, onClick, badge, children }: { on: boolean; onClick: () => void; badge?: number; children: React.ReactNode }) {
  return (
    <button
      type="button"
      className={`filter-chip md-typescale-label-large ${on ? 'on' : ''} ${badge ? 'has-trailing' : ''}`}
      aria-pressed={on}
      onClick={onClick}
    >
      {on ? <md-icon aria-hidden="true">check</md-icon> : null}
      {children}
      {badge ? (
        <span className="chip-badge md-typescale-label-small" aria-label={`${badge} recipes`}>
          {badge}
        </span>
      ) : null}
    </button>
  );
}
