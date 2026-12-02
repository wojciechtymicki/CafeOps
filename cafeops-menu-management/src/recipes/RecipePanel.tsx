/**
 * Recipe side panel (Figma 725:40852): a chef clicks a dish on the week's menu and
 * sees the basics of its recipe, read-only, in a 430px panel. Fixing issues and
 * approving CafeOps values happen in the full recipe (the review dialog), opened
 * from the action bar that stays at the bottom.
 */
import { Fragment, useEffect, useRef, useState } from 'react';
import { CafeOpsMarker } from '../components/Chips';
import type { MenuItem } from './menuWeek';
import type { Recipe } from './model';
import { PRODUCT_BY_ID, type Product } from './products';
import type { IssueKey } from './validation';
import { IMPORTED, useRecipeStore } from './store';
import './recipe-panel.css';

export interface PanelSlot {
  item: MenuItem;
  /** "Tue, Nov 24 · Lunch · Hot line · Protein" */
  when: string;
}

const val = (s: string) => s.trim();

/** "pounds" → "lb": short units fit the panel */
const SHORT: Record<string, string> = {
  pound: 'lb',
  pounds: 'lb',
  ounce: 'oz',
  ounces: 'oz',
  kilogram: 'kg',
  kilograms: 'kg',
  gram: 'g',
  grams: 'g',
  quart: 'qt',
  quarts: 'qt',
  gallon: 'gal',
  gallons: 'gal',
};
const short = (u: string) => SHORT[u.trim().toLowerCase()] ?? u;

export function RecipePanel({
  slot,
  onClose,
  onOpenFull,
}: {
  slot: PanelSlot;
  onClose: () => void;
  /** Open the full recipe; `sub` = the sub-recipes open in the panel, outermost first */
  onOpenFull: (itemId: string, sub?: string[]) => void;
}) {
  const { recipeOf, statusOf, pendingOf, issuesOf } = useRecipeStore();
  const { item } = slot;
  const panel = useRef<HTMLElement>(null);
  const [tab, setTab] = useState<'kitchen' | 'googler'>('kitchen');
  // Sub-recipes opened from the ingredients, outermost first. The slot stays selected on the
  // menu: they belong to the dish's recipe, not to a slot of their own
  const [trail, setTrail] = useState<string[]>([]);
  const trailRef = useRef(trail);
  trailRef.current = trail;
  const openSub = (id: string) => setTrail((t) => [...t, id]);

  // Esc goes back out of a sub-recipe, then closes; focus moves into the panel so the keyboard follows
  useEffect(() => {
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      // Esc belongs to a dialog open over the panel (the full recipe, a menu)
      if (document.querySelector('.modal-layer, md-menu[open], .settings')) return;
      if (trailRef.current.length) setTrail((t) => t.slice(0, -1));
      else onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  // A new dish starts at the top, on Kitchen, on its own recipe
  useEffect(() => {
    setTab('kitchen');
    setTrail([]);
    panel.current?.querySelector('.rp-scroll')?.scrollTo({ top: 0 });
  }, [item.id]);
  // In and out of a sub-recipe: start at the top
  useEffect(() => {
    panel.current?.querySelector('.rp-scroll')?.scrollTo({ top: 0 });
  }, [trail.length]);

  const product = item.productId ? PRODUCT_BY_ID.get(item.productId) : undefined;
  if (product) return <ProductPanel ref={panel} product={product} when={slot.when} onClose={onClose} />;

  const inSub = trail.length > 0 && !!item.recipeId;
  const rid = inSub ? trail[trail.length - 1] : item.recipeId;
  const r = rid ? recipeOf(rid) : null;
  const status = rid ? statusOf(rid) : null;
  const pending = rid ? pendingOf(rid) : 0;
  // Required items still missing: shown in red where they belong (Figma 740:40157)
  const missing = new Set<IssueKey>(rid ? issuesOf(rid).map((i) => i.key) : []);
  const googlerGaps = missing.has('productionArea');

  const parent = inSub ? recipeOf(trail.length > 1 ? trail[trail.length - 2] : item.recipeId!) : null;
  // How much of it the recipe one level up uses: "2.6563 quarts"
  const usedAs = parent?.ingredients.find((i) => i.link?.kind === 'recipe' && i.link.recipeId === rid);
  const usedAmount = usedAs ? [usedAs.amount, usedAs.unit].filter(Boolean).join(' ') : '';

  return (
    <aside ref={panel} className="recipe-panel" aria-label={`${inSub ? 'Sub-recipe' : 'Recipe'}: ${r?.title.value || item.dish}`} tabIndex={-1}>
      <div className="rp-scroll">
        <header className="rp-head">
          {inSub ? (
            // The way back: the dish's recipe, then any sub-recipes on the way here
            <nav className="rp-crumbs md-typescale-label-large" aria-label="Breadcrumb">
              <ol>
                {/* One line: the dish's recipe keeps its name, the sub-recipes shorten (…) to fit */}
                {[item.recipeId!, ...trail.slice(0, -1)].map((id, i) => (
                  <li key={id} className={i === 0 ? 'rp-crumb-root' : 'rp-crumb-sub'}>
                    <button type="button" className="rp-crumb" title={recipeOf(id).title.value} onClick={() => setTrail(trail.slice(0, i))}>
                      {recipeOf(id).title.value}
                    </button>
                    <md-icon aria-hidden="true">chevron_right</md-icon>
                  </li>
                ))}
                <li aria-current="page" className="rp-crumb-sub rp-crumb-current" title={r?.title.value}>
                  <span>{r?.title.value}</span>
                </li>
              </ol>
            </nav>
          ) : null}
          <div className="rp-title-row">
            <div className="rp-title">
              <h2 className="md-typescale-title-large">{r?.title.value || item.dish}</h2>
              <p className="md-typescale-body-medium">{inSub ? `Sub-recipe${usedAmount ? ` · ${usedAmount}` : ''} in ${parent?.title.value}` : slot.when}</p>
            </div>
            <md-icon-button
              class="rp-close"
              aria-label={inSub ? `Close sub-recipe, back to ${parent?.title.value}` : 'Close recipe'}
              title={inSub ? `Back to ${parent?.title.value} (Esc)` : 'Close (Esc)'}
              onClick={inSub ? () => setTrail(trail.slice(0, -1)) : onClose}
            >
              <md-icon>close</md-icon>
            </md-icon-button>
          </div>
          <div className="rp-pills">
            {inSub ? <span className="rp-pill neutral md-typescale-label-medium">Sub-recipe</span> : null}
            {r && val(r.concept.value) ? <span className="rp-pill neutral md-typescale-label-medium">{r.concept.value}</span> : null}
            {!r ? <span className="rp-pill red md-typescale-label-medium">No recipe</span> : null}
            {status?.issues ? (
              <span className="rp-pill red md-typescale-label-medium">
                {status.issues} {status.issues === 1 ? 'issue' : 'issues'}
              </span>
            ) : null}
            {status ? (
              status.certified ? (
                <span className="rp-pill green md-typescale-label-medium">Certified</span>
              ) : (
                <span className="rp-pill yellow md-typescale-label-medium">Not certified</span>
              )
            ) : null}
          </div>
          {r?.photo.value ? <img className="rp-photo" src={r.photo.value} alt={`Plating photo: ${r.title.value}`} /> : null}
        </header>

        {r && inSub ? (
          // A sub-recipe isn't served on its own: no Googler side, just the kitchen
          <div className="rp-body">
            <Kitchen r={r} missing={missing} onOpenSub={openSub} />
          </div>
        ) : r ? (
          <>
            <div className="rp-tabs" role="tablist" aria-label="Recipe">
              {(['kitchen', 'googler'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  className={`rp-tab md-typescale-title-small ${tab === t ? 'on' : ''}`}
                  onClick={() => setTab(t)}
                >
                  {t === 'kitchen' ? 'Kitchen' : 'Googler'}
                  {t === 'googler' && googlerGaps ? <span className="rp-tab-dot" aria-label="has missing items" /> : null}
                </button>
              ))}
            </div>
            <div className="rp-body" role="tabpanel">
              {tab === 'kitchen' ? <Kitchen r={r} missing={missing} onOpenSub={openSub} /> : <Googler r={r} missing={missing} />}
            </div>
          </>
        ) : (
          <div className="rp-body">
            <p className="rp-empty md-typescale-body-medium">
              The menu lists this dish, but no recipe in CafeOps matches it. Open it to choose the recipe or upload its recipe book.
            </p>
          </div>
        )}
      </div>

      {/* Always visible: what's left to do and the way into the full recipe */}
      <div className="rp-actions">
        {!r || status?.issues ? (
          <md-icon class="rp-actions-icon error" aria-hidden="true">
            error
          </md-icon>
        ) : status?.certified ? (
          <md-icon class="rp-actions-icon ok" aria-hidden="true">
            check_circle
          </md-icon>
        ) : null}
        <div className="rp-actions-text">
          {!r ? (
            <span className="md-typescale-title-small error">No recipe linked</span>
          ) : status?.issues ? (
            <span className="md-typescale-title-small error">
              {status.issues} {status.issues === 1 ? 'issue' : 'issues'}
            </span>
          ) : status?.certified ? (
            <span className="md-typescale-title-small ok">Certified</span>
          ) : (
            <span className="md-typescale-title-small">Ready to certify</span>
          )}
          {pending ? (
            <span className="md-typescale-body-small cafeops">
              {pending} CafeOps {pending === 1 ? 'value' : 'values'} to approve
            </span>
          ) : null}
        </div>
        <md-filled-button onClick={() => onOpenFull(item.id, trail)}>Open full recipe</md-filled-button>
      </div>
    </aside>
  );
}

/**
 * A product in a slot (plain yoghurt, rice noodles…): bought, not cooked. CafeOps
 * doesn't enrich it and there's nothing to certify. Two states:
 *  - From the menu sheet only: name, distributor item number, maybe the GTIN.
 *    Everything else, allergens included, is unknown until a case is scanned.
 *  - Scanned with the CafeOps scanner: the label data (Figma 790:40431).
 */
function ProductPanel({ ref, product: p, when, onClose }: { ref: React.Ref<HTMLElement>; product: Product; when: string; onClose: () => void }) {
  const s = p.scan;
  return (
    <aside ref={ref} className="recipe-panel product-panel" aria-label={`Product: ${p.name}`} tabIndex={-1}>
      <div className="rp-scroll">
        <header className="rp-head">
          <div className="rp-title-row">
            <div className="rp-title">
              <h2 className="md-typescale-title-large">{p.name}</h2>
              <p className="md-typescale-body-medium">{when}</p>
            </div>
            <md-icon-button class="rp-close" aria-label="Close product" title="Close (Esc)" onClick={onClose}>
              <md-icon>close</md-icon>
            </md-icon-button>
          </div>
          <div className="rp-pills">
            <span className="rp-pill neutral md-typescale-label-medium">Product</span>
            {s ? null : <span className="rp-pill yellow md-typescale-label-medium">Not scanned yet</span>}
          </div>
        </header>

        {s ? (
          <div className="rp-body">
            <section className="rp-glance">
              <h3 className="md-typescale-title-small">At a glance</h3>
              <Rows
                rows={[
                  ['QR', s.qr],
                  ['PO no.', s.po],
                  ['Date received', s.received],
                  ['Pack size', s.pack],
                  ['Portion', s.portion],
                  ['Serving utensil', s.utensil],
                  ['Storage', s.storage],
                  ['GTIN', p.gtin ?? 'Not in the menu'],
                ]}
              />
            </section>
            <hr />
            <section className="rp-tags">
              <h3 className="md-typescale-title-small rp-muted">Allergens / sensitivities</h3>
              {s.allergens.length ? (
                <div className="rp-chips">
                  {s.allergens.map((a) => (
                    <span key={a} className="rp-tag allergen md-typescale-body-medium">
                      {a}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="md-typescale-body-medium rp-muted">None on the label</p>
              )}
            </section>
            {s.dietLabels.length ? (
              <>
                <hr />
                <section className="rp-tags">
                  <h3 className="md-typescale-title-small rp-muted">Diet labels</h3>
                  <div className="rp-chips">
                    {s.dietLabels.map((d) => (
                      <span key={d} className="rp-tag neutral md-typescale-body-medium">
                        {d}
                      </span>
                    ))}
                  </div>
                </section>
              </>
            ) : null}
            <hr />
            <Fold title="Label ingredients" open>
              <p className="md-typescale-body-medium rp-label-text">{s.ingredients}</p>
            </Fold>
            <hr />
          </div>
        ) : (
          // Only what the menu sheet says: the GTIN, when it has one (Figma 1200:43809)
          <div className="rp-body">
            <section className="rp-glance">
              <h3 className="md-typescale-title-small">At a glance</h3>
              <Rows rows={[['GTIN', p.gtin ?? 'Not in the menu']]} />
              <p className="rp-note md-typescale-body-small">
                <md-icon aria-hidden="true">qr_code</md-icon>
                <span>Allergens, pack size, storage and label ingredients appear here once a case is scanned in with the CafeOps scanner.</span>
              </p>
            </section>
            {['Allergens / sensitivities', 'Diet labels', 'Label ingredients'].map((title) => (
              <Fragment key={title}>
                <hr />
                <section className="rp-tags">
                  <h3 className="md-typescale-title-small rp-muted">{title}</h3>
                  <p className="md-typescale-body-medium error">Not known until it’s scanned</p>
                </section>
              </Fragment>
            ))}
            <hr />
          </div>
        )}
      </div>
    </aside>
  );
}

/** A section that folds; open by default when it's short or the design shows it open. */
function Fold({
  title,
  meta,
  error,
  open: initial = false,
  children,
}: {
  title: string;
  meta?: string;
  /** The meta says what's missing, in red */
  error?: boolean;
  open?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(initial);
  return (
    <section className="rp-fold">
      <button type="button" className="rp-fold-head" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="md-typescale-title-small">{title}</span>
        {meta ? <span className={`md-typescale-body-medium ${error ? 'error' : 'rp-muted'}`}>{meta}</span> : null}
        <md-icon aria-hidden="true" class={open ? 'up' : ''}>
          keyboard_arrow_down
        </md-icon>
      </button>
      {open ? <div className="rp-fold-body">{children}</div> : null}
    </section>
  );
}

/** [label, value, added by CafeOps, required and missing] */
type RowSpec = [string, string, boolean?, boolean?];

function Rows({ rows }: { rows: RowSpec[] }) {
  return (
    <div className="rp-rows">
      {rows.map(([k, v, cafeops, missing]) => (
        <div key={k} className="rp-row">
          <span className="md-typescale-body-small rp-muted">{k}</span>
          {cafeops && !missing ? <CafeOpsMarker /> : null}
          {missing ? <span className="md-typescale-body-medium error">Missing</span> : <span className="md-typescale-body-medium">{v || '—'}</span>}
        </div>
      ))}
    </div>
  );
}

/** "Chef missing", or "2 missing" */
const missingMeta = (names: string[]) => (names.length === 1 ? `${names[0]} missing` : `${names.length} missing`);

function Kitchen({ r, missing, onOpenSub }: { r: Recipe; missing: Set<IssueKey>; onOpenSub: (recipeId: string) => void }) {
  const { menuMealsOf } = useRecipeStore();
  // On this week's menu the slot sets the meal period
  const menuMeals = menuMealsOf(r.id);
  const metric = IMPORTED.get(r.id)?.yield.metric;
  const servings = [r.servings.value, [r.servingAmount.value, r.servingUnit.value].filter(Boolean).join(' ')].filter(Boolean).join(' × ');
  const yieldText = [
    [r.yieldAmount.value, short(r.yieldUnit.value)].filter(Boolean).join(' '),
    metric?.amount ? `${+metric.amount.toFixed(2)} ${short(metric.unit)}` : '',
  ]
    .filter(Boolean)
    .join(' / ');
  const items = r.ingredients.filter((i) => i.kind === 'item' && val(i.name));
  const subCount = items.filter((i) => i.link).length;
  const steps = r.steps.filter((s) => s.kind === 'step' && val(s.text));
  const cafe = (f: { source: string }) => f.source === 'cafeops';
  const m = (k: IssueKey) => missing.has(k);
  const info: [IssueKey, string, string, boolean?][] = [
    ['concept', 'Concept / program', r.concept.value],
    ['mealPeriod', 'Meal period', menuMeals.length ? menuMeals.join(', ') : r.mealPeriod.value, !menuMeals.length && cafe(r.mealPeriod)],
    ['chef', 'Chef created by', r.chef.value],
    ['date', 'Date', r.date.value],
  ];
  const infoGaps = info.filter(([k]) => m(k)).map(([k, label]) => (k === 'chef' ? 'Chef' : label.split(' /')[0]));
  return (
    <>
      <section className="rp-glance">
        <h3 className="md-typescale-title-small">At a glance</h3>
        <Rows
          rows={[
            ['Servings', servings],
            // Portion size isn't shown here unless it's the thing that's missing
            ...(m('portionSize') ? [['Portion size', '', false, true] as RowSpec] : []),
            ['Yield', yieldText, false, m('yield')],
            ['Serving utensil', r.utensil.value, false, m('utensil')],
            ['Prep time', r.prepTime.value ? `${r.prepTime.value} min` : '', cafe(r.prepTime)],
            // How many ingredients are recipes of their own (Figma 950:41570); only when there are some
            ...(subCount ? [['Sub recipes', String(subCount)] as RowSpec] : []),
          ]}
        />
      </section>
      <hr />
      <Fold title="Ingredients" meta={m('ingredients') ? 'Missing' : `${items.length} ${items.length === 1 ? 'item' : 'items'}`} error={m('ingredients')} open>
        {m('ingredients') ? <p className="md-typescale-body-medium error">No ingredients were imported.</p> : null}
        <ul className="rp-list">
          {r.ingredients
            .filter((i) => val(i.name))
            .map((i) =>
              i.kind === 'heading' ? (
                <li key={i.uid} className="rp-list-heading md-typescale-label-medium">
                  {i.name}
                </li>
              ) : i.link?.kind === 'recipe' && IMPORTED.has(i.link.recipeId) ? (
                // A sub-recipe in the book: the whole row opens it in the panel
                <li key={i.uid} className="rp-sub">
                  <button
                    type="button"
                    className="rp-sub-open"
                    onClick={() => onOpenSub((i.link as { recipeId: string }).recipeId)}
                    aria-label={`Open sub-recipe ${i.name}, ${[i.amount, i.unit].filter(Boolean).join(' ')}`}
                  >
                    <span className="rp-ing">
                      <span className="md-typescale-body-medium rp-link">{i.name}</span>
                      <span className="md-typescale-body-small rp-muted">sub-recipe</span>
                    </span>
                    <span className="md-typescale-body-medium rp-amount">{[i.amount, i.unit].filter(Boolean).join(' ')}</span>
                    <md-icon aria-hidden="true">chevron_right</md-icon>
                  </button>
                </li>
              ) : (
                <li key={i.uid}>
                  <span className="rp-ing">
                    <span className={`md-typescale-body-medium ${i.link ? 'rp-link' : ''}`}>{i.name}</span>
                    {i.link ? (
                      <span className="md-typescale-body-small rp-muted">sub-recipe</span>
                    ) : i.prep ? (
                      <span className="md-typescale-body-small rp-muted">{i.prep}</span>
                    ) : null}
                  </span>
                  <span className="md-typescale-body-medium rp-amount">{[i.amount, i.unit].filter(Boolean).join(' ')}</span>
                </li>
              ),
            )}
        </ul>
      </Fold>
      <hr />
      <Fold title="Procedure" meta={m('procedure') ? 'Missing' : `${steps.length} ${steps.length === 1 ? 'step' : 'steps'}`} error={m('procedure')}>
        {m('procedure') ? <p className="md-typescale-body-medium error">No steps were imported.</p> : null}
        <ol className="rp-steps">
          {r.steps
            .filter((s) => val(s.text))
            .map((s) =>
              s.kind === 'heading' ? (
                <li key={s.uid} className="rp-list-heading md-typescale-label-medium">
                  {s.text}
                </li>
              ) : (
                <li key={s.uid} className="md-typescale-body-medium">
                  {s.text}
                </li>
              ),
            )}
        </ol>
      </Fold>
      <hr />
      <section className="rp-tags">
        <h3 className="md-typescale-title-small rp-muted">Allergens / sensitivities</h3>
        {r.allergens.value.length ? (
          <div className="rp-chips">
            {r.allergens.value.map((a) => (
              <span key={a} className="rp-tag allergen md-typescale-body-medium">
                {a}
              </span>
            ))}
          </div>
        ) : (
          <p className="md-typescale-body-medium error">Not provided</p>
        )}
      </section>
      {r.dietLabels.value.length ? (
        <>
          <hr />
          <section className="rp-tags">
            <div className="rp-tags-head">
              <h3 className="md-typescale-title-small rp-muted">Diet labels</h3>
              {cafe(r.dietLabels) ? <CafeOpsMarker /> : null}
            </div>
            <div className="rp-chips">
              {r.dietLabels.value.map((d) => (
                <span key={d} className={`rp-tag ${cafe(r.dietLabels) ? 'diet-cafeops' : 'diet'} md-typescale-body-medium`}>
                  {d}
                </span>
              ))}
            </div>
          </section>
        </>
      ) : null}
      <hr />
      <Fold title="Recipe info" meta={infoGaps.length ? missingMeta(infoGaps) : undefined} error={!!infoGaps.length}>
        <Rows rows={info.map(([k, label, v, c]) => [label, v, c, m(k)])} />
      </Fold>
    </>
  );
}

function Googler({ r, missing }: { r: Recipe; missing: Set<IssueKey> }) {
  const cafe = (f: { source: string }) => f.source === 'cafeops';
  return (
    <>
      {val(r.description.value) ? (
        <section className="rp-glance">
          <h3 className="md-typescale-title-small">Description</h3>
          <p className="md-typescale-body-medium rp-muted">{r.description.value}</p>
        </section>
      ) : null}
      <section className="rp-glance">
        <h3 className="md-typescale-title-small">For diners</h3>
        <Rows
          rows={[
            ['Cuisine', r.cuisine.value, cafe(r.cuisine)],
            ['Main protein', r.mainProtein.value, cafe(r.mainProtein)],
            ['Main flavour', r.mainFlavour.value, cafe(r.mainFlavour)],
            ['Category', r.recipeCategory.value, cafe(r.recipeCategory)],
            ['Google station', r.googleStation.value || 'Not provided'],
            ['Production area', r.productionArea.value, false, missing.has('productionArea')],
          ]}
        />
      </section>
      {val(r.dinerIngredients.value) ? (
        <section className="rp-glance">
          <h3 className="md-typescale-title-small">Ingredients for diners</h3>
          <p className="md-typescale-body-medium rp-muted">{r.dinerIngredients.value}</p>
        </section>
      ) : null}
    </>
  );
}
