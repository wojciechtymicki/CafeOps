/**
 * JSX types for the Material Web elements registered in ./index.ts.
 * React 19 passes props to custom elements as properties, so element
 * properties (disabled, label, selected, value…) work directly as JSX props.
 * Note: use `class`, not className, on these tags, and useMdEvent() for events.
 */
import type { DetailedHTMLProps, HTMLAttributes } from 'react';
import type { MdFilledButton } from '@material/web/button/filled-button.js';
import type { MdFilledTonalButton } from '@material/web/button/filled-tonal-button.js';
import type { MdOutlinedButton } from '@material/web/button/outlined-button.js';
import type { MdTextButton } from '@material/web/button/text-button.js';
import type { MdCheckbox } from '@material/web/checkbox/checkbox.js';
import type { MdAssistChip } from '@material/web/chips/assist-chip.js';
import type { MdChipSet } from '@material/web/chips/chip-set.js';
import type { MdFilterChip } from '@material/web/chips/filter-chip.js';
import type { MdDialog } from '@material/web/dialog/dialog.js';
import type { MdDivider } from '@material/web/divider/divider.js';
import type { MdIcon } from '@material/web/icon/icon.js';
import type { MdFilledTonalIconButton } from '@material/web/iconbutton/filled-tonal-icon-button.js';
import type { MdIconButton } from '@material/web/iconbutton/icon-button.js';
import type { MdMenu } from '@material/web/menu/menu.js';
import type { MdMenuItem } from '@material/web/menu/menu-item.js';
import type { MdPrimaryTab } from '@material/web/tabs/primary-tab.js';
import type { MdTabs } from '@material/web/tabs/tabs.js';
import type { MdElevation } from '@material/web/elevation/elevation.js';
import type { MdList } from '@material/web/list/list.js';
import type { MdListItem } from '@material/web/list/list-item.js';
import type { MdLinearProgress } from '@material/web/progress/linear-progress.js';
import type { MdRadio } from '@material/web/radio/radio.js';
import type { MdOutlinedSelect } from '@material/web/select/outlined-select.js';
import type { MdSelectOption } from '@material/web/select/select-option.js';
import type { MdSwitch } from '@material/web/switch/switch.js';
import type { MdFilledTextField } from '@material/web/textfield/filled-text-field.js';
import type { MdOutlinedTextField } from '@material/web/textfield/outlined-text-field.js';

type Md<T extends HTMLElement> = DetailedHTMLProps<HTMLAttributes<T>, T> &
  Partial<Omit<T, keyof HTMLElement>> & { class?: string; slot?: string };

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'md-filled-button': Md<MdFilledButton>;
      'md-filled-tonal-button': Md<MdFilledTonalButton>;
      'md-outlined-button': Md<MdOutlinedButton>;
      'md-text-button': Md<MdTextButton>;
      'md-checkbox': Md<MdCheckbox>;
      'md-assist-chip': Md<MdAssistChip>;
      'md-chip-set': Md<MdChipSet>;
      'md-filter-chip': Md<MdFilterChip>;
      'md-dialog': Md<MdDialog>;
      'md-divider': Md<MdDivider>;
      'md-icon': Md<MdIcon>;
      'md-filled-tonal-icon-button': Md<MdFilledTonalIconButton>;
      'md-icon-button': Md<MdIconButton>;
      'md-menu': Md<MdMenu>;
      'md-menu-item': Md<MdMenuItem>;
      'md-primary-tab': Md<MdPrimaryTab>;
      'md-tabs': Md<MdTabs>;
      'md-elevation': Md<MdElevation>;
      'md-list': Md<MdList>;
      'md-list-item': Md<MdListItem>;
      'md-linear-progress': Md<MdLinearProgress>;
      'md-radio': Md<MdRadio>;
      'md-outlined-select': Md<MdOutlinedSelect>;
      'md-select-option': Md<MdSelectOption>;
      'md-switch': Md<MdSwitch>;
      'md-filled-text-field': Md<MdFilledTextField>;
      'md-outlined-text-field': Md<MdOutlinedTextField>;
    }
  }
}
