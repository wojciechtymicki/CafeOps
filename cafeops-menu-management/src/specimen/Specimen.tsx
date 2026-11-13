import type { MdOutlinedSelect } from '@material/web/select/outlined-select.js';
import { useMdEvent, useTheme, type ThemeChoice } from '../design-system';
import './Specimen.css';

// Design-system specimen: every token group and the Material Web components
// in use, in the CafeOps GM3 theme. A stand-in until real screens exist.

const ROLES: [string, string][] = [
  ['primary', 'on-primary'],
  ['primary-container', 'on-primary-container'],
  ['secondary', 'on-secondary'],
  ['secondary-container', 'on-secondary-container'],
  ['tertiary', 'on-tertiary'],
  ['tertiary-container', 'on-tertiary-container'],
  ['error', 'on-error'],
  ['error-container', 'on-error-container'],
  ['surface', 'on-surface'],
  ['surface-container-low', 'on-surface'],
  ['surface-container', 'on-surface'],
  ['surface-container-highest', 'on-surface-variant'],
  ['inverse-surface', 'inverse-on-surface'],
  ['outline', 'surface'],
];

const TYPE = ['display', 'headline', 'title', 'body', 'label'].flatMap((r) =>
  ['large', 'medium', 'small'].map((s) => `${r}-${s}`),
);

const SHAPES = ['none', 'extra-small', 'small', 'medium', 'large', 'extra-large', 'full'];

const PALETTES = ['primary', 'secondary', 'tertiary', 'error', 'neutral', 'neutral-variant'];
const TONES = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 99, 100];

export default function Specimen() {
  const [theme, setTheme] = useTheme();
  const themeSelect = useMdEvent<MdOutlinedSelect>('change', (el) => setTheme(el.value as ThemeChoice));

  return (
    <div className="page">
      <header className="top">
        <div>
          <p className="md-typescale-label-large eyebrow">CafeOps · Menu management</p>
          <h1 className="md-typescale-display-small">Design system</h1>
          <p className="md-typescale-body-large muted">
            Material 3 tokens from the CafeOps GM3 Figma kit, rendered with Material Web.
          </p>
        </div>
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
      </header>

      <section>
        <h2 className="md-typescale-title-large">Colour roles</h2>
        <div className="swatches">
          {ROLES.map(([bg, fg]) => (
            <div
              key={bg}
              className="swatch md-typescale-label-large"
              style={{ background: `var(--md-sys-color-${bg})`, color: `var(--md-sys-color-${fg})` }}
            >
              {bg}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="md-typescale-title-large">Tonal palettes</h2>
        <div className="palettes">
          {PALETTES.map((p) => (
            <div key={p} className="palette">
              <span className="md-typescale-label-medium palette-name">{p}</span>
              {TONES.map((t) => (
                <span
                  key={t}
                  className="tone md-typescale-label-small"
                  title={`--md-ref-palette-${p}${t}`}
                  style={{
                    background: `var(--md-ref-palette-${p}${t})`,
                    color: t < 60 ? 'var(--md-ref-palette-neutral100)' : 'var(--md-ref-palette-neutral10)',
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="md-typescale-title-large">Type scale</h2>
        <div className="type-list">
          {TYPE.map((t) => (
            <div key={t} className="type-row">
              <span className="md-typescale-label-small muted type-name">{t}</span>
              <span className={`md-typescale-${t}`}>Seasonal menu</span>
              <span className={`md-typescale-emphasized-${t} muted`}>Emphasized</span>
            </div>
          ))}
        </div>
      </section>

      <section className="split">
        <div>
          <h2 className="md-typescale-title-large">Shape</h2>
          <div className="shapes">
            {SHAPES.map((s) => (
              <div key={s} className="shape md-typescale-label-small" style={{ borderRadius: `var(--md-sys-shape-corner-${s})` }}>
                {s}
              </div>
            ))}
          </div>
        </div>
        <div>
          <h2 className="md-typescale-title-large">Elevation</h2>
          <div className="shapes">
            {[1, 2, 3, 4, 5].map((l) => (
              <div key={l} className="shape elevated md-typescale-label-large" style={{ boxShadow: `var(--cafeops-elevation-${l})` }}>
                {l}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="md-typescale-title-large">Components</h2>
        <div className="card">
          <div className="row">
            <md-filled-button>Publish menu</md-filled-button>
            <md-filled-tonal-button>Save draft</md-filled-tonal-button>
            <md-outlined-button>Preview</md-outlined-button>
            <md-text-button>Cancel</md-text-button>
            <md-filled-button disabled>Disabled</md-filled-button>
          </div>
          <div className="row">
            <md-filled-text-field label="Dish name" value="Roasted squash risotto" />
            <md-outlined-text-field label="Price" prefixText="£" value="9.50" supportingText="Per portion" />
            <md-outlined-text-field label="Allergens" error errorText="Add at least one allergen or ‘none’" />
          </div>
          <md-chip-set>
            <md-filter-chip label="Vegetarian" selected />
            <md-filter-chip label="Vegan" />
            <md-filter-chip label="Gluten free" selected />
            <md-assist-chip label="Add to Wednesday" />
          </md-chip-set>
          <div className="row">
            <label className="control md-typescale-body-medium">
              <md-switch selected /> Show on e-ink cards
            </label>
            <label className="control md-typescale-body-medium">
              <md-checkbox checked /> Contains nuts
            </label>
            <label className="control md-typescale-body-medium">
              <md-radio name="course" value="main" checked /> Main
            </label>
            <label className="control md-typescale-body-medium">
              <md-radio name="course" value="side" /> Side
            </label>
          </div>
          <md-linear-progress value={0.6} />
          <md-list>
            <md-list-item>
              <div slot="headline">Roasted squash risotto</div>
              <div slot="supporting-text">Mains · Vegetarian · £9.50</div>
            </md-list-item>
            <md-divider />
            <md-list-item>
              <div slot="headline">Miso-glazed salmon</div>
              <div slot="supporting-text">Mains · Fish · £11.00</div>
            </md-list-item>
          </md-list>
        </div>
      </section>
    </div>
  );
}
