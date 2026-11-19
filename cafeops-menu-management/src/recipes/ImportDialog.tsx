/**
 * Import a cycle menu or a recipe book from Google Drive (Figma 696:57975 menu,
 * 696:58052 recipe book): step 1 of 4, paste the link. The later steps (reading
 * the sheet, choosing weeks or recipes, summary) aren't built in this prototype.
 */
import { useEffect, useRef, useState } from 'react';
import type { MdOutlinedTextField } from '@material/web/textfield/outlined-text-field.js';
import { MENU_WEEK } from './menuWeek';
import { useRecipeStore } from './store';
import './dialogs.css';

export type ImportKind = 'menu' | 'book';

const STEPS: Record<ImportKind, string[]> = {
  menu: ['Link', 'Reading', 'Select weeks', 'Summary'],
  book: ['Link', 'Reading', 'Select recipes', 'Summary'],
};

const DRIVE = /^https:\/\/(docs|drive)\.google\.com\//i;

export function ImportDialog({ kind, onClose }: { kind: ImportKind; onClose: () => void }) {
  const { showSnack } = useRecipeStore();
  const [link, setLink] = useState('');
  const [error, setError] = useState('');
  const field = useRef<MdOutlinedTextField>(null);

  useEffect(() => {
    // Wait a frame so the field has rendered its input
    requestAnimationFrame(() => field.current?.focus());
  }, []);

  const title = kind === 'menu' ? `Import cycle menu for ${MENU_WEEK.cafe}` : 'Import recipe book';
  const lead = kind === 'menu' ? `Paste the link to ${MENU_WEEK.cafe}’s cycle menu.` : 'Paste the link to your recipe book.';

  const next = () => {
    const v = link.trim();
    if (!DRIVE.test(v)) {
      setError('Paste a Google Drive link. It starts with https://docs.google.com or https://drive.google.com.');
      return;
    }
    onClose();
    showSnack(
      kind === 'menu'
        ? 'Reading menus from Drive isn’t connected in this prototype yet'
        : 'Reading recipe books from Drive isn’t connected in this prototype yet',
    );
  };

  return (
    <ModalLayer onClose={onClose}>
      <div className="import-dialog" role="dialog" aria-modal="true" aria-labelledby="import-title">
        <ol className="import-steps" aria-label={`Step 1 of ${STEPS[kind].length}`}>
          {STEPS[kind].map((s, i) => (
            <li key={s} className={i === 0 ? 'current' : ''} aria-current={i === 0 ? 'step' : undefined}>
              {i ? <span className="step-track" aria-hidden="true" /> : null}
              <span className="step-num md-typescale-label-small">{i + 1}</span>
              <span className="step-label md-typescale-label-medium">{s}</span>
            </li>
          ))}
        </ol>

        <div className="import-body">
          <div className="import-text">
            <h2 id="import-title" className="md-typescale-headline-small">
              {title}
            </h2>
            <p className="md-typescale-body-medium">{lead}</p>
          </div>
          <md-outlined-text-field
            ref={field}
            class="import-link"
            type="url"
            placeholder="Google Drive link"
            aria-label="Google Drive link"
            value={link}
            error={!!error}
            errorText={error}
            supportingText="You need at least view access."
            onInput={(e) => {
              setLink(e.currentTarget.value);
              setError('');
            }}
            onKeyDown={(e: React.KeyboardEvent) => {
              if (e.key === 'Enter' && link.trim()) next();
            }}
          >
            <md-icon slot="leading-icon">link</md-icon>
          </md-outlined-text-field>
        </div>

        <div className="dialog-actions">
          <md-text-button class="dialog-btn" onClick={onClose}>
            Cancel
          </md-text-button>
          <md-filled-button class="dialog-btn" disabled={!link.trim()} onClick={next}>
            Continue
          </md-filled-button>
        </div>
      </div>
    </ModalLayer>
  );
}

/** A scrim and centred slot for a dialog over the menu review; Esc and a click outside close it. */
export function ModalLayer({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      // The review dialog underneath also closes on Esc: this one goes first
      e.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);
  return (
    <div className="modal-layer" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      {children}
    </div>
  );
}
