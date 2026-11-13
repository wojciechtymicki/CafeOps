import { useState, type ReactNode } from 'react';
import { CafeOpsMarker } from './Chips';

/** A card with a tonal collapse button and a title (M3 card, 24px corners). */
export function CollapsibleCard({ title, children, action, error, issue }: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  /** Required content is missing: red outline. */
  error?: string;
  /** Where "Edit recipe" in the error banner scrolls to. */
  issue?: string;
}) {
  const [open, setOpen] = useState(true);
  return (
    <section className={`card ${open ? '' : 'collapsed'} ${error ? 'card-error' : ''}`} data-issue={issue}>
      <header className="card-head">
        <md-filled-tonal-icon-button
          class="collapse"
          aria-label={open ? `Collapse ${title}` : `Expand ${title}`}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <md-icon>arrow_drop_down</md-icon>
        </md-filled-tonal-icon-button>
        <h2 className="md-typescale-title-medium">{title}</h2>
        {action ? <span className="card-action">{action}</span> : null}
      </header>
      {open ? <div className="card-body">{children}</div> : null}
    </section>
  );
}

/** Plain card (side column) with a title and an optional action. */
export function Card({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="card">
      <header className="card-head plain">
        <h2 className="md-typescale-title-medium">{title}</h2>
        {action ? <span className="card-action">{action}</span> : null}
      </header>
      <div className="card-body">{children}</div>
    </section>
  );
}

/** Grouped (segmented) list: rows with 2px gaps, rounded ends. */
export function SegmentedList({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`seg-list ${className}`}>{children}</div>;
}

/**
 * A label / value row. `cafeops` tints the row and adds the marker; `issue`
 * marks a required value that's missing (red row).
 */
export function FieldRow({ label, children, cafeops, issue, className = '' }: {
  label: string;
  children: ReactNode;
  cafeops?: boolean;
  issue?: string | false;
  className?: string;
}) {
  return (
    <div className={`seg-row field-row ${cafeops ? 'cafeops-row' : ''} ${issue ? 'field-error' : ''} ${className}`} data-issue={issue || undefined}>
      <span className="row-label md-typescale-body-medium">{label}</span>
      <span className="row-value">
        {children}
      </span>
      {cafeops ? <CafeOpsMarker /> : null}
    </div>
  );
}

/** A notes box (warm surface) with a heading. */
export function NoteBox({ title, children, cafeops }: { title: string; children: ReactNode; cafeops?: boolean }) {
  return (
    <div className={`note ${cafeops ? 'cafeops-row' : ''}`}>
      <div className="note-head">
        <h3 className="md-typescale-emphasized-label-small">{title}</h3>
        {cafeops ? <CafeOpsMarker /> : null}
      </div>
      {children}
    </div>
  );
}
