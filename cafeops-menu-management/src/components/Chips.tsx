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
export function InputChip({
  value,
  onChange,
  label,
  placeholder,
  tone = 'neutral',
}: {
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

/**
 * The CafeOps sparkle (Figma "CafeOps marker", 740:40149): this value was added by
 * CafeOps and nobody has changed it yet. A 22×18 tag; the name is in the tooltip.
 */
export function CafeOpsMarker() {
  return (
    <span className="cafeops-marker" role="img" aria-label="Added by CafeOps" title="Added by CafeOps during import. Edit it to make it yours.">
      <svg width="10" height="10" viewBox="6 4 10 10" aria-hidden="true">
        <path
          fill="currentColor"
          d="M10.9418 4.00322C11.0247 3.99438 11.0971 4.00238 11.1707 4.04454C11.2436 4.08583 11.2981 4.15329 11.3232 4.23326C11.3468 4.30737 11.3452 4.42565 11.3484 4.50646C11.3512 4.59021 11.3562 4.67386 11.3634 4.75735C11.3854 4.99539 11.4274 5.23116 11.4891 5.46211C11.9142 7.03824 13.1909 8.24033 14.7896 8.56958C14.9771 8.6076 15.1671 8.63294 15.358 8.64543C15.4506 8.65088 15.6284 8.65071 15.712 8.66409C15.7552 8.67078 15.7967 8.6855 15.8345 8.70748C16.0818 8.85343 16.0434 9.22485 15.7765 9.31996C15.7006 9.34703 15.5775 9.34463 15.4949 9.34815C15.4141 9.35108 15.3333 9.35593 15.2527 9.36269C15.0387 9.38188 14.8265 9.41736 14.6179 9.46873C13.0032 9.87081 11.763 11.1647 11.4294 12.7951C11.3928 12.9779 11.3681 13.1629 11.3554 13.349C11.3391 13.6194 11.3952 13.9181 11.0589 13.9969C10.9714 14.0057 10.8976 13.9974 10.8212 13.9505C10.7525 13.9084 10.7012 13.843 10.6766 13.7663C10.6551 13.6981 10.6558 13.5818 10.6528 13.5071C10.6499 13.4246 10.6451 13.3421 10.6383 13.2598C10.6195 13.0453 10.5843 12.8326 10.5331 12.6235C10.1327 11.0074 8.83955 9.76504 7.20884 9.42983C7.02421 9.39243 6.83726 9.36754 6.64927 9.35534C6.5338 9.34852 6.40681 9.35076 6.29316 9.3369C6.04848 9.30706 5.91981 9.02348 6.05434 8.81496C6.09525 8.75097 6.15677 8.70286 6.22874 8.67861C6.31307 8.65103 6.61121 8.64833 6.72416 8.63948C6.91243 8.62394 7.09944 8.59566 7.2839 8.55484C8.9433 8.18274 10.23 6.87148 10.5708 5.20515C10.6084 5.01826 10.6334 4.82908 10.6457 4.63886C10.6615 4.37827 10.6094 4.07571 10.9418 4.00322Z"
        />
      </svg>
    </span>
  );
}
