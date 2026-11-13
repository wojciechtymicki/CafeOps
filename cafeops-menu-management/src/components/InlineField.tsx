import { useRef, type KeyboardEvent, type Ref } from 'react';

/**
 * A value you can edit in place, like a Google Docs title: reads as text,
 * shows an outline on hover and a focus ring while editing. Changes apply as
 * you type. Enter commits (single-line), Esc restores the value from when the
 * field gained focus.
 */
export interface InlineFieldProps {
  value: string;
  onChange: (value: string) => void;
  /** Accessible name, e.g. "Prep specs for Green Kale". */
  label: string;
  placeholder?: string;
  multiline?: boolean;
  /** Wraps over several lines like multiline, but Enter still commits. */
  wrap?: boolean;
  invalid?: boolean;
  className?: string;
  /** Typescale class for the text, e.g. 'md-typescale-body-large'. */
  type?: string;
  /** Replace Enter's default (commit) — e.g. "new step below". */
  onEnter?: () => void;
  /** Backspace in an empty field — e.g. "delete this step". */
  onBackspaceEmpty?: () => void;
  inputRef?: Ref<HTMLInputElement & HTMLTextAreaElement>;
  align?: 'start' | 'end';
}

export function InlineField({
  value,
  onChange,
  label,
  placeholder,
  multiline,
  wrap,
  invalid,
  className = '',
  type = 'md-typescale-body-medium',
  onEnter,
  onBackspaceEmpty,
  inputRef,
  align = 'start',
}: InlineFieldProps) {
  const original = useRef(value);

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (value !== original.current) onChange(original.current);
      e.currentTarget.blur();
    } else if (e.key === 'Enter' && !e.shiftKey && (onEnter || !multiline || wrap)) {
      e.preventDefault();
      if (onEnter) onEnter();
      else e.currentTarget.blur();
    } else if (e.key === 'Backspace' && value === '' && onBackspaceEmpty) {
      e.preventDefault();
      onBackspaceEmpty();
    }
  };

  const common = {
    className: `inl ${type} ${align === 'end' ? 'inl-end' : ''} ${className}`,
    value,
    placeholder,
    'aria-label': label,
    'aria-invalid': invalid || undefined,
    spellCheck: false,
    onFocus: () => {
      original.current = value;
    },
    onKeyDown,
  };

  return multiline || wrap ? (
    <textarea
      {...common}
      ref={inputRef}
      rows={Math.max(1, Math.ceil((value || placeholder || '').length / 70))}
      onChange={(e) => onChange(e.target.value)}
    />
  ) : (
    <input
      {...common}
      ref={inputRef}
      size={Math.max(2, (value || placeholder || '').length + 1)}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
