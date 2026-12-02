import { useEffect, useRef, useState } from 'react';
import type { MdDialog } from '@material/web/dialog/dialog.js';
import type { MdMenu } from '@material/web/menu/menu.js';
import type { MdTabs } from '@material/web/tabs/tabs.js';
import { useMdEvent } from '../design-system';
import { InlineField } from '../components/InlineField';
import { InputChip } from '../components/Chips';
import { MenuSelect } from '../components/MenuSelect';
import { AutosaveStatus } from '../components/Feedback';
import { ErrorBar } from '../components/Validation';
import { BOOK, IMPORTED, RECIPE_LIST, useFieldView, useRecipeStore } from './store';
import { listNames } from './validation';
import { useCollapseOnScroll } from './useCollapseOnScroll';
import { StatusTags } from './StatusTags';

const MEAL_PERIODS = ['Breakfast', 'Lunch', 'Dinner', 'All day'];

export function RecipeHeader() {
  const {
    recipe,
    set,
    back,
    openList,
    tab,
    setTab,
    settings,
    setSettings,
    saving,
    edited,
    revertCafeOps,
    cafeOpsChanged,
    showSnack,
    selectedId,
    select,
    issues,
    missing,
    notImported,
    acceptAll,
    pendingCafeOps,
    certified,
    needsCertifying,
    mutate,
    view,
    menuMealsOf,
  } = useRecipeStore();
  // On this week's menu the slot sets the meal period: a plain tag, not a dropdown
  const menuMeals = menuMealsOf(recipe.id);
  const inMenu = view === 'menu';
  const showCertify = inMenu && needsCertifying && !certified;
  const accept = () => {
    const before = recipe;
    const n = acceptAll();
    if (n) showSnack(inMenu ? `“${recipe.title.value}” certified` : 'CafeOps content was accepted', () => mutate(() => before));
  };
  const deleteDialog = useMdEvent<MdDialog>('close', (el) => {
    if (el.returnValue !== 'delete') return;
    // Prototype: nothing is removed; go to the next recipe in the list.
    const i = RECIPE_LIST.findIndex((r) => r.id === selectedId);
    const next = RECIPE_LIST[(i + 1) % RECIPE_LIST.length];
    const title = recipe.title.value || 'Recipe';
    select(next.id);
    showSnack(`“${title}” deleted`);
  });
  const revertDialog = useMdEvent<MdDialog>('close', (el) => {
    if (el.returnValue === 'revert') revertCafeOps();
  });
  // Hover info for "Revert to imported" (Figma 1452:67150): a plain tooltip to the left of the item.
  // The menu sits in the top layer, so the tip is placed by the item's position rather than nested in it.
  const [revertTip, setRevertTip] = useState<{ top: number; right: number } | null>(null);
  const showRevertTip = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    setRevertTip({ top: r.top + r.height / 2, right: window.innerWidth - r.left + 8 });
  };
  const [moreOpen, setMoreOpen] = useState(false);
  const moreMenu = useMdEvent<MdMenu>('closed', () => setMoreOpen(false));
  const share = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      showSnack('Link to this recipe copied');
    } catch {
      showSnack("Couldn't copy the link");
    }
  };
  const { highlighted } = useFieldView();
  const tabsRef = useMdEvent<MdTabs>('change', (el) => setTab(el.activeTabIndex === 1 ? 'googler' : 'kitchen'));
  const imported_at = new Date(BOOK.importedAt);
  // Pinned; turns into the compact header over the first 68px of scroll (Figma 511:10537).
  // In the menu review the title is compact from the start; only the chips row folds (36px).
  const headerRef = useCollapseOnScroll<HTMLElement>(inMenu ? 28 : 68);
  const step = useIssueStepper();

  return (
    <header ref={headerRef} className={`recipe-header ${issues.length ? 'has-errors' : ''} ${inMenu && !back ? 'no-back' : ''}`}>
      <div className="header-top">
        {/* In the menu review the dish list is beside the recipe, so there's nothing to close; Back still leaves a sub-recipe */}
        {inMenu && !back ? null : (
          <md-filled-tonal-icon-button
            class="header-back"
            aria-label={back ? 'Back to the previous recipe' : 'Close recipe and go to the recipe list'}
            onClick={() => (back ? back() : openList())}
          >
            <md-icon>{back ? 'arrow_back' : 'close'}</md-icon>
          </md-filled-tonal-icon-button>
        )}
        <div className="header-title">
          <Breadcrumbs />
          <div className="title-row" data-issue="title">
            <InlineField
              wrap
              value={recipe.title.value}
              onChange={(v) => set('title', v)}
              label="Recipe title"
              placeholder="Missing title"
              type="md-typescale-headline-small"
              className="title-field"
              invalid={!recipe.title.value.trim()}
            />
            {/* In the menu review the list and the error bar already say it (Figma 602:54492) */}
            {inMenu ? null : <StatusTags status={{ issues: issues.length, certified }} />}
          </div>
        </div>
        <div className="header-icons">
          <AutosaveStatus saving={saving} edited={edited} />
          <md-icon-button id="recipe-more" aria-label="More options" aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)}>
            <md-icon>more_vert</md-icon>
          </md-icon-button>
          <md-menu ref={moreMenu} anchor="recipe-more" open={moreOpen} positioning="popover" menuCorner="start-end" anchorCorner="end-end" class="more-menu">
            <md-menu-item
              disabled={!cafeOpsChanged}
              aria-describedby="revert-tip"
              onClick={() => cafeOpsChanged && revertDialog.current?.show()}
              onMouseEnter={(e) => showRevertTip(e.currentTarget)}
              onMouseLeave={() => setRevertTip(null)}
              onFocus={(e) => showRevertTip(e.currentTarget)}
              onBlur={() => setRevertTip(null)}
            >
              <md-icon slot="start">undo</md-icon>
              <div slot="headline">Revert to imported</div>
            </md-menu-item>
            <md-menu-item onClick={() => deleteDialog.current?.show()}>
              <md-icon slot="start">delete</md-icon>
              <div slot="headline">Delete</div>
            </md-menu-item>
            <md-menu-item onClick={share}>
              <md-icon slot="start">share</md-icon>
              <div slot="headline">Share</div>
            </md-menu-item>
          </md-menu>
          <span
            id="revert-tip"
            role="tooltip"
            className={`menu-tip md-typescale-body-small${moreOpen && revertTip ? ' show' : ''}`}
            style={revertTip ? { top: revertTip.top, right: revertTip.right } : undefined}
          >
            {cafeOpsChanged
              ? 'Reverts all changes made to data added by CafeOps. Your other edits stay.'
              : 'Nothing to revert: no data added by CafeOps has been changed.'}
          </span>
          {/* Figma 1452:70254 */}
          <md-dialog ref={revertDialog} type="alert" class="delete-dialog">
            <div slot="headline">Revert CafeOps data?</div>
            <div slot="content" className="md-typescale-body-medium">
              All changes made to data added by CafeOps go back to the imported values. Your other edits stay.
              {certified && needsCertifying ? ' This recipe will need to be certified again.' : ''}
            </div>
            <div slot="actions">
              <md-text-button onClick={() => revertDialog.current?.close('cancel')}>Cancel</md-text-button>
              <md-text-button onClick={() => revertDialog.current?.close('revert')}>Revert</md-text-button>
            </div>
          </md-dialog>
          <md-dialog ref={deleteDialog} type="alert" class="delete-dialog">
            <md-icon slot="icon">delete</md-icon>
            <div slot="headline">Delete this recipe?</div>
            <div slot="content" className="md-typescale-body-medium">
              “{recipe.title.value || 'Untitled recipe'}” will be removed from CafeOps, along with its dish page and any edits. This can’t be undone.
            </div>
            <div slot="actions">
              <md-text-button onClick={() => deleteDialog.current?.close('cancel')}>Cancel</md-text-button>
              <md-filled-button class="danger" onClick={() => deleteDialog.current?.close('delete')}>
                Delete
              </md-filled-button>
            </div>
          </md-dialog>
        </div>
        <div className="header-meta">
          <div className="header-chips">
            <InputChip
              value={recipe.concept.value}
              onChange={(v) => set('concept', v)}
              label="Concept / program"
              placeholder={missing('concept') ? 'Add concept' : 'Concept'}
              tone={missing('concept') ? 'missing' : 'neutral'}
            />
            {/* The menu review sets the meal in the left column; the recipe's own is in Recipe info */}
            {inMenu ? null : menuMeals.length ? (
              <span className="tag tag-neutral md-typescale-body-medium" title="Set by the menu slot this dish is in">
                {menuMeals.join(', ')}
              </span>
            ) : (
              <MenuSelect
                variant="chip"
                tone={missing('mealPeriod') ? 'missing' : highlighted(recipe.mealPeriod) ? 'cafeops' : 'neutral'}
                value={recipe.mealPeriod.value}
                options={MEAL_PERIODS}
                onChange={(v) => set('mealPeriod', v)}
                label="Meal period"
                placeholder={missing('mealPeriod') ? 'Add meal period' : 'Meal period'}
              />
            )}
          </div>
          <p className="source md-typescale-label-small">
            {/* The recipe book's file name, as plain text, and when it was imported */}
            Source: {BOOK.source.replace(/\.xlsx$/i, '')} · Imported {imported_at.toLocaleDateString('en-GB').replace(/\//g, '.')} •{' '}
            {imported_at.toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
            })}
          </p>
        </div>
      </div>
      <div className="header-bottom">
        <md-tabs ref={tabsRef} activeTabIndex={tab === 'googler' ? 1 : 0} aria-label="Recipe views">
          {(['kitchen', 'googler'] as const).map((t) => {
            const gaps = issues.some((i) => i.tab === t);
            const name = t === 'kitchen' ? 'Kitchen' : 'Googler';
            return (
              <md-primary-tab key={t} aria-label={gaps ? `${name}, has missing data` : undefined}>
                <span className="tab-label">
                  {name}
                  {gaps ? <span className="tab-dot" aria-hidden="true" /> : null}
                </span>
              </md-primary-tab>
            );
          })}
        </md-tabs>
        {pendingCafeOps || showCertify ? (
          <div className="header-actions">
            {pendingCafeOps ? (
              <label className="highlight-switch md-typescale-label-small">
                <md-icon aria-hidden="true">info</md-icon>
                Highlight content added by CafeOps
                <md-switch
                  onChange={(e) => setSettings({ highlight: e.currentTarget.selected })}
                  selected={settings.highlight}
                  icons
                  showOnlySelectedIcon
                  class="cafeops-switch"
                />
              </label>
            ) : (
              // Every CafeOps value was edited or accepted: nothing left to highlight
              <span className="enhanced-by md-typescale-label-small">
                <md-icon aria-hidden="true">info</md-icon>
                Enhanced by CafeOps
              </span>
            )}
            {/* Certifying happens only in the menu review, and only through this button. On the recipes page you fix issues; CafeOps values stay editable */}
            {showCertify ? (
              <DisabledTip
                id="accept-all-tip"
                tip={
                  issues.length
                    ? `Fix the ${issues.length === 1 ? 'missing item' : `${issues.length} missing items`} first. A recipe with issues can’t be certified.`
                    : pendingCafeOps && !settings.highlight
                      ? 'Turn on highlighting to see what CafeOps added before accepting it.'
                      : null
                }
              >
                <md-filled-button class="accept-all" disabled={!!issues.length || (!!pendingCafeOps && !settings.highlight)} onClick={accept}>
                  <md-icon slot="icon" aria-hidden="true">
                    check_small
                  </md-icon>
                  Certify Recipe
                </md-filled-button>
              </DisabledTip>
            ) : null}
          </div>
        ) : (
          // Certified, or nothing from CafeOps (Figma 602:57419): just say where the values came from
          <span className="enhanced-by md-typescale-label-small">
            <md-icon aria-hidden="true">info</md-icon>
            Enhanced by CafeOps
          </span>
        )}
      </div>
      {issues.length ? (
        <ErrorBar count={issues.length} missing={listNames(issues)} onPrev={() => step(-1)} onNext={() => step(1)}>
          Some required items {issues.every((x) => notImported(x.key)) ? "weren't imported" : 'are missing'}. Use the arrows to find and add each one.
        </ErrorBar>
      ) : null}
    </header>
  );
}

/**
 * Says why a control is disabled. A disabled button gets no hover or focus,
 * so the wrapper takes them: hovering it, or tabbing to it, shows the tip
 * (M3 plain tooltip, below). With no tip the control is left as it is.
 */
function DisabledTip({ id, tip, children }: { id: string; tip: string | null; children: React.ReactNode }) {
  if (!tip) return <>{children}</>;
  return (
    <span className="disabled-tip" tabIndex={0} aria-describedby={id}>
      {children}
      <span id={id} role="tooltip" className="tooltip md-typescale-body-small">
        {tip}
      </span>
    </span>
  );
}

/**
 * ← and → open the previous and next recipe in the list as it was shown
 * (filter, search and sort), or the previous and next dish in the menu review. Left alone while typing, in a menu or dialog, or
 * on a control that uses the arrows itself (tabs, switches, drag handles).
 */
export function useArrowKeysBetweenRecipes(on: boolean) {
  const { stepRecipe } = useRecipeStore();
  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const path = e.composedPath() as Element[];
      const busy = path.some(
        (el) =>
          el instanceof HTMLElement &&
          (el.isContentEditable ||
            el.matches(
              'input, textarea, select, md-tabs, md-menu, md-select-option, md-outlined-select, md-filled-select, md-switch, md-slider, md-dialog[open], [role="slider"], [role="listbox"], [role="menu"], [role="tablist"], .drag-handle',
            )),
      );
      if (busy || document.querySelector('md-dialog[open], md-menu[open]')) return;
      e.preventDefault();
      stepRecipe(e.key === 'ArrowLeft' ? -1 : 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stepRecipe, on]);
}

/**
 * Where this recipe sits: the recipes opened on the way here, or, for a
 * sub-recipe opened directly, the recipe that uses it. Each crumb goes back.
 */
function Breadcrumbs() {
  const { trail, backTo, select, imported, recipe } = useRecipeStore();
  const crumbs = trail.length ? trail.map((id, i) => ({ id, go: () => backTo(i) })) : imported.usedIn.slice(0, 1).map((id) => ({ id, go: () => select(id) }));
  if (!crumbs.length) return null;
  return (
    <nav className="breadcrumbs md-typescale-body-medium" aria-label="Breadcrumb">
      <ol>
        {crumbs.map(({ id, go }) => (
          <li key={id}>
            <button type="button" className="crumb" onClick={go} title={IMPORTED.get(id)?.title}>
              {IMPORTED.get(id)?.title ?? id}
            </button>
            <span className="crumb-sep" aria-hidden="true">
              /
            </span>
          </li>
        ))}
        <li aria-current="page" className="crumb-current">
          {recipe.title.value || 'Untitled recipe'}
        </li>
      </ol>
    </nav>
  );
}

/**
 * ‹ › in the error bar: go to the previous or next missing item, switching
 * tab when it's on the other one, scroll it to the middle of the screen,
 * flash it and put the cursor in it.
 */
function useIssueStepper() {
  const { issues, setTab } = useRecipeStore();
  const at = useRef(-1);
  return (dir: 1 | -1) => {
    if (!issues.length) return;
    at.current = (((at.current + dir) % issues.length) + issues.length) % issues.length;
    const issue = issues[at.current];
    setTab(issue.tab);
    window.setTimeout(() => {
      const el = document.querySelector<HTMLElement>(`[data-issue="${issue.key}"]`);
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.remove('issue-flash');
      void el.offsetWidth;
      el.classList.add('issue-flash');
      el.querySelector<HTMLElement>('button.add-missing, input, textarea, button.tag-dd, md-assist-chip, md-outlined-button')?.focus({ preventScroll: true });
    }, 60);
  };
}
