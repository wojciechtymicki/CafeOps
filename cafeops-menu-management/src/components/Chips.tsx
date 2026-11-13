import { useId, useState } from 'react';
import type { MdMenu } from '@material/web/menu/menu.js';
import { useMdEvent } from '../design-system';
import type { MenuOption } from './MenuSelect';

/**
 * Tags (Figma "Tags inline", CafeOps Dashboard 372:3395). One shape for every
 * tag on the page: 8px corners, body-medium label, 20px trailing icon.
 *
 *   tone      neutral (cuisine, concept…) · allergen · cafeops (enriched) · error
 *   trailing  close_small → removable · arrow_drop_down → dropdown (MenuSelect) · none → read-only
 *
 * Interactive tags darken on hover (the design's Hover state).
 */
export type ChipTone = 'neutral' | 'allergen' | 'cafeops' | 'error' | 'missing';

export const tagClass = (tone: ChipTone, interactive: boolean, extra = '') =>
  `tag tag-${tone} ${interactive ? 'tag-interactive' : 'tag-static'} md-typescale-body-medium ${extra}`;

/** Read-only tag. */
export function Chip({ label, tone = 'neutral' }: { label: string; tone?: ChipTone }) {
  return <span className={tagClass(tone, false)}>{label}</span>;
}

/** Tag with a close_small button that removes it. */
export function RemovableChip({ label, tone = 'neutral', onRemove }: { label: string; tone?: ChipTone; onRemove: () => void }) {
  return (
    <span className={tagClass(tone, true)}>
      <span className="tag-label">{label}</span>
      <button type="button" className="tag-icon tag-remove" aria-label={`Remove ${label}`} onClick={onRemove}>
        <md-icon aria-hidden="true">close_small</md-icon>
      </button>
    </span>
  );
}

/** Tag you can type into (e.g. the concept). Its close button clears it. */
export function InputChip({ value, onChange, label, placeholder, tone = 'neutral' }: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  placeholder?: string;
  tone?: ChipTone;
}) {
  return (
    <span className={tagClass(tone, true, 'tag-input')}>
      <input
        value={value}
        placeholder={placeholder}
        aria-label={label}
        size={Math.max(4, (value || placeholder || '').length)}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'Escape') e.currentTarget.blur();
        }}
      />
      {value ? (
        <button type="button" className="tag-icon tag-remove" aria-label={`Clear ${label}`} onClick={() => onChange('')}>
          <md-icon aria-hidden="true">close_small</md-icon>
        </button>
      ) : null}
    </span>
  );
}

/** "+ Add allergen": outlined M3 assist chip that opens a menu of choices. */
export function AddChipMenu({ label, options, onPick, className }: { label: string; options: MenuOption[]; onPick: (v: string) => void; className?: string }) {
  const id = useId().replace(/:/g, '');
  const [open, setOpen] = useState(false);
  const menuRef = useMdEvent<MdMenu>('closed', () => setOpen(false));
  if (!options.length) return null;
  return (
    <>
      <md-assist-chip id={id} label={label} class={className} onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open}>
        <md-icon slot="icon">add</md-icon>
      </md-assist-chip>
      <md-menu ref={menuRef} anchor={id} open={open} positioning="popover" quick>
        {options.map((o) => (
          <md-menu-item
            key={o.value}
            disabled={o.disabled}
            onClick={() => {
              if (o.disabled) return;
              onPick(o.value);
              setOpen(false);
            }}
          >
            <div slot="headline">{o.label ?? o.value}</div>
            {o.supporting ? <div slot="supporting-text">{o.supporting}</div> : null}
          </md-menu-item>
        ))}
      </md-menu>
    </>
  );
}

/** "⊕ CafeOps": this value was added by CafeOps and nobody has changed it yet. */
export function CafeOpsMarker() {
  return (
    <span className="cafeops-marker md-typescale-body-small" title="Added by CafeOps during import. Edit it to make it yours.">
      <md-icon aria-hidden="true">add_circle</md-icon>
      CafeOps
    </span>
  );
}
