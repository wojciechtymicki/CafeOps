import { useId, useState } from 'react';
import type { MdMenu } from '@material/web/menu/menu.js';
import { useMdEvent } from '../design-system';
import { tagClass, type ChipTone } from './Chips';

export interface MenuOption {
  value: string;
  label?: string;
  disabled?: boolean;
  /** Shown under the label, e.g. why it's disabled. */
  supporting?: string;
}

interface Props {
  value: string;
  options: (string | MenuOption)[];
  onChange: (value: string) => void;
  /** Accessible name, e.g. "Unit for Green Kale". */
  label: string;
  /** Outlined in red: a required value that is missing */
  invalid?: boolean;
  /**
   * 'inline': reads as text, caret on hover (units, utensil).
   * 'chip': a tag chip with a caret on hover (meal period, cuisine…).
   */
  variant?: 'inline' | 'chip';
  /** Chip colour: CafeOps-added or neutral. */
  tone?: ChipTone;
  placeholder?: string;
  className?: string;
}

/** A value that opens an M3 menu (Material Web md-menu) to pick a new one. */
export function MenuSelect({ value, options, onChange, label, variant = 'inline', tone = 'neutral', placeholder = '—', className = '', invalid }: Props) {
  const id = useId().replace(/:/g, '');
  const [open, setOpen] = useState(false);
  const menuRef = useMdEvent<MdMenu>('closed', () => setOpen(false));
  const opts = options.map((o) => (typeof o === 'string' ? { value: o } : o));
  if (value && !opts.some((o) => o.value === value)) opts.unshift({ value });

  return (
    <span className={`menu-select ${className}`}>
      <button
        id={id}
        type="button"
        className={variant === 'chip' ? tagClass(tone, true, 'tag-dd') : 'inl inl-dd md-typescale-body-medium'}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-invalid={invalid || undefined}
        aria-label={`${label}: ${value || 'not set'}`}
        onClick={() => setOpen((o) => !o)}
      >
        <span className={`tag-label ${value ? '' : 'placeholder'}`}>{value || placeholder}</span>
        <span className={variant === 'chip' ? 'tag-icon' : 'inl-caret'} aria-hidden="true">
          <md-icon>arrow_drop_down</md-icon>
        </span>
      </button>
      <md-menu ref={menuRef} anchor={id} open={open} positioning="popover" quick>
        {opts.map((o) => (
          <md-menu-item
            key={o.value}
            disabled={o.disabled}
            selected={o.value === value}
            onClick={() => {
              if (o.disabled) return;
              if (o.value !== value) onChange(o.value);
              setOpen(false);
            }}
          >
            {o.value === value ? <md-icon slot="start">check</md-icon> : <span slot="start" className="menu-check-space" />}
            <div slot="headline">{o.label ?? o.value}</div>
            {o.supporting ? <div slot="supporting-text">{o.supporting}</div> : null}
          </md-menu-item>
        ))}
      </md-menu>
    </span>
  );
}
