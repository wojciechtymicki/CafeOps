import { useMemo, useState } from 'react';
import type { MdSwitch } from '@material/web/switch/switch.js';
import type { MdOutlinedSelect } from '@material/web/select/outlined-select.js';
import { useMdEvent, useTheme, type ThemeChoice } from '../design-system';
import { fromImport } from './model';
import { BOOK, RECIPE_LIST, useRecipeStore } from './store';
import { REQUIRED, validate, type IssueKey } from './validation';

/** Docked side sheet: controls for what the recipe page shows. */
export function SettingsPanel() {
  const { selectedId, select, reset, edited, imported } = useRecipeStore();
  const [theme, setTheme] = useTheme();
  const [open, setOpen] = useState(true);
  const recipeSelect = useMdEvent<MdOutlinedSelect>('change', (el) => select(el.value));
  const themeSelect = useMdEvent<MdOutlinedSelect>('change', (el) => setTheme(el.value as ThemeChoice));
  const subCount = imported.usedIn.length;

  if (!open)
    return (
      <aside className="settings collapsed" aria-label="Settings">
        <md-icon-button aria-label="Open settings" onClick={() => setOpen(true)}>
          <md-icon>tune</md-icon>
        </md-icon-button>
      </aside>
    );

  return (
    <aside className="settings" aria-label="Settings">
      <div className="settings-head">
        <h2 className="md-typescale-title-large">Settings</h2>
        <md-icon-button aria-label="Close settings" onClick={() => setOpen(false)}>
          <md-icon>left_panel_close</md-icon>
        </md-icon-button>
      </div>

      <section className="settings-group">
        <h3 className="md-typescale-title-small">Recipe</h3>
        <md-outlined-select ref={recipeSelect} label="Recipe" value={selectedId} class="recipe-select" menuPositioning="fixed">
          {RECIPE_LIST.map((r) => (
            <md-select-option key={r.id} value={r.id} selected={r.id === selectedId}>
              <div slot="headline">{r.title}</div>
              <div slot="supporting-text">
                {r.enrichment.cuisine || r.concept || '—'}
                {r.tab.includes('(sub)') || r.usedIn.length ? ' · sub-recipe' : ''}
              </div>
            </md-select-option>
          ))}
        </md-outlined-select>
        <p className="md-typescale-body-small muted">
          {RECIPE_LIST.length} recipes imported from {BOOK.source}. Type while the list is open to jump to a recipe.
        </p>
        {subCount ? <p className="md-typescale-body-small muted">Used as a sub-recipe in {subCount} recipe{subCount > 1 ? 's' : ''}.</p> : null}
      </section>

      <md-divider />

      <MissingDataSettings />

      <md-divider />

      <section className="settings-group">
        <h3 className="md-typescale-title-small">Edits</h3>
        <p className="md-typescale-body-small muted">Edits stay in this browser tab while you switch recipes. Nothing is saved to the sheet.</p>
        <md-outlined-button disabled={!edited} onClick={reset}>
          <md-icon slot="icon">restart_alt</md-icon>
          Discard edits to this recipe
        </md-outlined-button>
      </section>

      <md-divider />

      <section className="settings-group">
        <h3 className="md-typescale-title-small">Appearance</h3>
        <md-outlined-select ref={themeSelect} label="Theme" value={theme}>
          <md-select-option value="system" selected={theme === 'system'}>
            <div slot="headline">System</div>
          </md-select-option>
          <md-select-option value="light" selected={theme === 'light'}>
            <div slot="headline">Light</div>
          </md-select-option>
          <md-select-option value="dark" selected={theme === 'dark'}>
            <div slot="headline">Dark</div>
          </md-select-option>
        </md-outlined-select>
      </section>
    </aside>
  );
}

const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Simulate an import that left required items empty, on any recipe. Items the
 * sheet really left empty for this recipe are shown checked and locked.
 */
function MissingDataSettings() {
  const { imported, simulated, setSimulated, simulating, setSimulating, issues } = useRecipeStore();
  const masterSwitch = useMdEvent<MdSwitch>('change', (el) => setSimulating(el.selected));
  const inSheet = useMemo(() => new Set(validate(fromImport(imported)).map((i) => i.key)), [imported]);
  const toggle = (key: IssueKey) => (e: React.FormEvent<HTMLElement>) => setSimulated(key, (e.currentTarget as HTMLInputElement).checked);
  return (
    <section className="settings-group">
      <h3 className="md-typescale-title-small">Missing data</h3>
      <label className="setting-switch">
        <span>
          <span className="md-typescale-body-large">Simulate missing data</span>
          <span className="md-typescale-body-small muted">
            Shows each recipe as if the sheet had left the ticked items empty. Off shows the real import; your ticks are kept.
          </span>
        </span>
        <md-switch ref={masterSwitch} selected={simulating} icons showOnlySelectedIcon />
      </label>
      <p className="md-typescale-body-small muted">{issues.length ? `${issues.length} missing on this recipe now.` : 'Nothing is missing on this recipe now.'}</p>
      <div className="missing-checks">
        {REQUIRED.map(({ key, name }) => {
          const real = inSheet.has(key);
          return (
            <label key={key} className="check-row md-typescale-body-medium">
              <md-checkbox touch-target="wrapper" checked={real || simulated.includes(key)} disabled={real || !simulating} onChange={toggle(key)} />
              <span>
                {capitalise(name)}
                {real ? <span className="md-typescale-body-small muted"> · empty in the sheet</span> : null}
              </span>
            </label>
          );
        })}
      </div>
      <md-text-button disabled={!simulated.length || !simulating} onClick={() => simulated.forEach((k) => setSimulated(k, false))}>
        Clear simulated gaps
      </md-text-button>
    </section>
  );
}
