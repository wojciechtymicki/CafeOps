import { useState, type ReactNode } from 'react';
import { CafeOpsMarker } from './Chips';

/** A card with a tonal collapse button and a title (M3 card, 24px corners). */
export function CollapsibleCard({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <section className={`card ${open ? '' : 'collapsed'}`}>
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

/** A label / value row. `cafeops` tints the row and adds the marker. */
export function FieldRow({ label, children, cafeops, className = '' }: { label: string; children: ReactNode; cafeops?: boolean; className?: string }) {
  return (
    <div className={`seg-row field-row ${cafeops ? 'cafeops-row' : ''} ${className}`}>
      <span className="row-label md-typescale-body-medium">{label}</span>
      <span className="row-value">{children}</span>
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
