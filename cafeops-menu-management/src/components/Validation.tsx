/**
 * Flags for required data that's missing (Figma "Import error", 302:3250).
 * All colours are the error roles and the red palette; see recipe.css.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';

/** "Requires review [2]": before the recipe title while items are missing. */
export function ReviewBadge({ count }: { count: number }) {
  return (
    <span className="review-badge md-typescale-body-medium" role="status">
      Requires review
      <span className="review-count" aria-label={`${count} missing`}>
        {count}
      </span>
    </span>
  );
}

/** Error banner above the cards: what's missing. */
export function ErrorBanner({ children }: { children: ReactNode }) {
  return (
    <div className="error-banner" role="alert">
      <md-icon aria-hidden="true">error</md-icon>
      <p className="md-typescale-body-medium">{children}</p>
    </div>
  );
}

/**
 * A required value that's empty shows a red "+ Add" chip; clicking it shows
 * the field (children) with the cursor in it. Leaving it empty brings the
 * chip back.
 */
export function AddWhenEmpty({ empty, label, children }: { empty: boolean; label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (open) box.current?.querySelector<HTMLElement>('input, textarea, button')?.focus();
  }, [open]);
  if (empty && !open)
    return (
      <button type="button" className="add-missing md-typescale-body-medium" aria-label={`Add ${label}`} onClick={() => setOpen(true)}>
        <md-icon aria-hidden="true">add</md-icon>
        Add
      </button>
    );
  return (
    <span
      ref={box}
      className="add-when-empty"
      onBlur={(e) => {
        if (empty && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      {children}
    </span>
  );
}

/** A list with nothing in it, e.g. no ingredients: why, and how to fix it. */
export function EmptyError({ title, children, action, onAction }: { title: string; children: ReactNode; action: string; onAction: () => void }) {
  return (
    <div className="empty-error">
      <md-icon aria-hidden="true">error</md-icon>
      <p className="md-typescale-emphasized-body-medium">{title}</p>
      <p className="md-typescale-body-medium muted">{children}</p>
      <md-outlined-button class="missing-btn" onClick={onAction}>
        <md-icon slot="icon">add</md-icon>
        {action}
      </md-outlined-button>
    </div>
  );
}
