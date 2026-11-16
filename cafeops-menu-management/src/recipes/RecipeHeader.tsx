import { useEffect, useRef, useState } from 'react';
import type { MdDialog } from '@material/web/dialog/dialog.js';
import type { MdMenu } from '@material/web/menu/menu.js';
import type { MdSwitch } from '@material/web/switch/switch.js';
import type { MdTabs } from '@material/web/tabs/tabs.js';
import { useMdEvent } from '../design-system';
import { InlineField } from '../components/InlineField';
import { InputChip } from '../components/Chips';
import { MenuSelect } from '../components/MenuSelect';
import { AutosaveStatus } from '../components/Feedback';
import { ErrorBar } from '../components/Validation';
import { BOOK, IMPORTED, RECIPE_LIST, useFieldView, useRecipeStore } from './store';
import { listNames } from './validation';

const MEAL_PERIODS = ['Breakfast', 'Lunch', 'Dinner', 'All day'];

export function RecipeHeader() {
  const { recipe, imported, set, back, tab, setTab, settings, setSettings, saving, edited, showSnack, selectedId, select, issues, missing, notImported } = useRecipeStore();
  const deleteDialog = useMdEvent<MdDialog>('close', (el) => {
    if (el.returnValue !== 'delete') return;
    // Prototype: nothing is removed; go to the next recipe in the list.
    const i = RECIPE_LIST.findIndex((r) => r.id === selectedId);
    const next = RECIPE_LIST[(i + 1) % RECIPE_LIST.length];
    const title = recipe.title.value || 'Recipe';
    select(next.id);
    showSnack(`“${title}” deleted`);
  });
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
  const switchRef = useMdEvent<MdSwitch>('change', (el) => setSettings({ highlight: el.selected }));
  const imported_at = new Date(BOOK.importedAt);
  const headerRef = useCollapseOnScroll();
  const step = useIssueStepper();

  return (
    <header ref={headerRef} className={`recipe-header ${issues.length ? 'has-errors' : ''}`}>
      <div className="header-top">
        <md-filled-tonal-icon-button
          class="header-back"
          aria-label={back ? 'Back to the previous recipe' : 'Close recipe'}
          onClick={() => back?.()}
          disabled={!back}
        >
          <md-icon>{back ? 'arrow_back' : 'close'}</md-icon>
        </md-filled-tonal-icon-button>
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
          </div>
        </div>
        <div className="header-icons">
          <AutosaveStatus saving={saving} edited={edited} />
          {tab === 'googler' ? (
            <md-icon-button aria-label="Recipe details">
              <md-icon>info</md-icon>
            </md-icon-button>
          ) : null}
          <md-icon-button id="recipe-more" aria-label="More options" aria-haspopup="menu" aria-expanded={moreOpen} onClick={() => setMoreOpen((o) => !o)}>
            <md-icon>more_vert</md-icon>
          </md-icon-button>
          <md-menu ref={moreMenu} anchor="recipe-more" open={moreOpen} positioning="popover" menuCorner="start-end" anchorCorner="end-end" class="more-menu">
            <md-menu-item onClick={() => deleteDialog.current?.show()}>
              <md-icon slot="start">delete</md-icon>
              <div slot="headline">Delete</div>
            </md-menu-item>
            <md-menu-item onClick={share}>
              <md-icon slot="start">share</md-icon>
              <div slot="headline">Share</div>
            </md-menu-item>
          </md-menu>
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
            <MenuSelect
              variant="chip"
              tone={missing('mealPeriod') ? 'missing' : highlighted(recipe.mealPeriod) ? 'cafeops' : 'neutral'}
              value={recipe.mealPeriod.value}
              options={MEAL_PERIODS}
              onChange={(v) => set('mealPeriod', v)}
              label="Meal period"
              placeholder={missing('mealPeriod') ? 'Add meal period' : 'Meal period'}
            />
          </div>
          <p className="source md-typescale-label-small">
            Source: <span className="source-link">{BOOK.source.replace(/\.xlsx$/i, '')}</span> · tab “{imported.tab.trim()}” · Imported{' '}
            {imported_at.toLocaleDateString('en-GB').replace(/\//g, '.')} •{' '}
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
        <label className="highlight-switch md-typescale-label-small">
          <md-icon aria-hidden="true">info</md-icon>
          Highlight CafeOps rules
          <md-switch ref={switchRef} selected={settings.highlight} icons showOnlySelectedIcon class="cafeops-switch" />
        </label>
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
 * The header stays pinned; over the first 68px of scroll it turns into the
 * compact header (Figma 511:10537), following the scroll position. The
 * header sets --collapse (0 = full, 1 = compact) and the CSS does the rest.
 */
const COLLAPSE_DISTANCE = 68;
function useCollapseOnScroll() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const p = Math.min(1, Math.max(0, window.scrollY / COLLAPSE_DISTANCE));
      el.style.setProperty('--collapse', String(p));
      el.classList.toggle('compact', p >= 1);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return ref;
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
