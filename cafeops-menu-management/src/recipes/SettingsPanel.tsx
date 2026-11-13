import { useState } from 'react';
import type { MdOutlinedSelect } from '@material/web/select/outlined-select.js';
import type { MdSwitch } from '@material/web/switch/switch.js';
import { useMdEvent, useTheme, type ThemeChoice } from '../design-system';
import { BOOK, RECIPE_LIST, useRecipeStore } from './store';

/** Docked side sheet: controls for what the recipe page shows. */
export function SettingsPanel() {
  const { selectedId, select, settings, setSettings, reset, edited, imported } = useRecipeStore();
  const [theme, setTheme] = useTheme();
  const [open, setOpen] = useState(true);
  const recipeSelect = useMdEvent<MdOutlinedSelect>('change', (el) => select(el.value));
  const enrichSwitch = useMdEvent<MdSwitch>('change', (el) => setSettings({ enrichment: el.selected }));
  const highlightSwitch = useMdEvent<MdSwitch>('change', (el) => setSettings({ highlight: el.selected }));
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

      <section className="settings-group">
        <h3 className="md-typescale-title-small">CafeOps enrichment</h3>
        <label className="setting-switch">
          <span>
            <span className="md-typescale-body-large">Show CafeOps enrichment</span>
            <span className="md-typescale-body-small muted">Off shows the dish page as imported from the sheet, before CafeOps adds its data (cells A100:B109).</span>
          </span>
          <md-switch ref={enrichSwitch} selected={settings.enrichment} icons showOnlySelectedIcon />
        </label>
        <label className="setting-switch">
          <span>
            <span className="md-typescale-body-large">Highlight content added by CafeOps</span>
            <span className="md-typescale-body-small muted">Tints values CafeOps added and marks them “CafeOps” until someone edits them.</span>
          </span>
          <md-switch ref={highlightSwitch} selected={settings.highlight} disabled={!settings.enrichment} icons showOnlySelectedIcon class="cafeops-switch" />
        </label>
      </section>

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
