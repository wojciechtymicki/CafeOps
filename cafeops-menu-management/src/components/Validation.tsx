/**
 * Flags for required data that's missing (Figma "Import error", 302:3250).
 * All colours are the error roles and the red palette; see recipe.css.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * Sticky error bar under the recipe tabs (Figma 510:9761): how many required
 * items are missing and ‹ › to step through them. The message is short enough
 * for one line; the count's tooltip names the items.
 */
export function ErrorBar({ count, missing, children, onPrev, onNext }: {
  count: number;
  /** "ingredients, yield and meal period": on hover of the count, and for screen readers. */
  missing: string;
  children: ReactNode;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="error-bar" role="status">
      <div className="error-bar-inner">
        <span className="error-count md-typescale-body-medium" title={`Missing: ${missing}`} aria-label={`${count} missing: ${missing}`}>
          {count}
        </span>
        <p className="md-typescale-body-medium">{children}</p>
        <button type="button" className="error-step" aria-label="Previous missing item" title="Previous missing item" onClick={onPrev}>
          <md-icon aria-hidden="true">arrow_back_ios_new</md-icon>
        </button>
        <button type="button" className="error-step" aria-label="Next missing item" title="Next missing item" onClick={onNext}>
          <md-icon aria-hidden="true">arrow_forward_ios</md-icon>
        </button>
      </div>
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
        {action}
      </md-outlined-button>
    </div>
  );
}
