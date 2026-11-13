/**
 * CafeOps design system: the Figma GM3 kit's tokens + Material Web components.
 *
 * Import once, at the app entry: `import './design-system'`.
 * tokens.css and typescale.css are generated (npm run tokens); don't edit them.
 */
import './fonts.css';
import './tokens.css';
import './typescale.css';
import './base.css';
import './cafeops.css';

// Material Web components used by the app. Import per component (not
// @material/web/all.js) so the bundle only carries what's used. Add new ones
// here, and their tag to ./material-jsx.d.ts.
import '@material/web/button/filled-button.js';
import '@material/web/button/filled-tonal-button.js';
import '@material/web/button/outlined-button.js';
import '@material/web/button/text-button.js';
import '@material/web/checkbox/checkbox.js';
import '@material/web/chips/assist-chip.js';
import '@material/web/chips/chip-set.js';
import '@material/web/chips/filter-chip.js';
import '@material/web/dialog/dialog.js';
import '@material/web/divider/divider.js';
import '@material/web/icon/icon.js';
import '@material/web/iconbutton/filled-tonal-icon-button.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/menu/menu.js';
import '@material/web/menu/menu-item.js';
import '@material/web/elevation/elevation.js';
import '@material/web/list/list.js';
import '@material/web/list/list-item.js';
import '@material/web/progress/linear-progress.js';
import '@material/web/radio/radio.js';
import '@material/web/select/outlined-select.js';
import '@material/web/select/select-option.js';
import '@material/web/switch/switch.js';
import '@material/web/tabs/primary-tab.js';
import '@material/web/tabs/tabs.js';
import '@material/web/textfield/filled-text-field.js';
import '@material/web/textfield/outlined-text-field.js';

export { useMdEvent } from './useMdEvent';
export { useTheme, type ThemeChoice } from './useTheme';
