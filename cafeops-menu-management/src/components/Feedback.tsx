import { useEffect, useRef, useState, type ReactNode } from 'react';

/** M3 snackbar with one optional action; dismisses itself after 6 s. */
export function Snackbar({ id, message, actionLabel = 'Undo', onAction, onClose }: {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const t = window.setTimeout(onClose, 6000);
    return () => window.clearTimeout(t);
  }, [id, onClose]);
  return (
    <div className="snackbar md-typescale-body-medium" role="status" aria-live="polite">
      <span>{message}</span>
      {onAction ? (
        <md-text-button
          class="snackbar-action"
          onClick={() => {
            onAction();
            onClose();
          }}
        >
          {actionLabel}
        </md-text-button>
      ) : null}
      <md-icon-button class="snackbar-close" aria-label="Dismiss" onClick={onClose}>
        <md-icon>close</md-icon>
      </md-icon-button>
    </div>
  );
}

/** "Saving…" → "All changes saved" (simulated autosave). */
export function AutosaveStatus({ saving, edited }: { saving: boolean; edited: boolean }) {
  if (!edited && !saving) return null;
  return (
    <span className="autosave md-typescale-body-small" role="status">
      <md-icon aria-hidden="true">{saving ? 'sync' : 'cloud_done'}</md-icon>
      {saving ? 'Saving…' : 'All changes saved'}
    </span>
  );
}

/**
 * An image you can replace: click, the "Change" button, or drop a file.
 * Uploaded files become temporary blob: URLs (nothing persists).
 */
export function ImageReplace({ src, alt, onChange, label, fallback, buttonLabel = 'Change photo' }: {
  src: string | null;
  alt: string;
  onChange: (url: string) => void;
  label: string;
  fallback?: ReactNode;
  buttonLabel?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const pick = (f?: File | null) => {
    if (f && f.type.startsWith('image/')) onChange(URL.createObjectURL(f));
  };
  return (
    <div
      className={`img-replace ${over ? 'drop' : ''}`}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        pick(e.dataTransfer.files[0]);
      }}
    >
      <button type="button" className="img-hit" aria-label={label} onClick={() => input.current?.click()}>
        {src ? <img src={src} alt={alt} /> : fallback}
      </button>
      <md-filled-tonal-button class="img-change" onClick={() => input.current?.click()} tabIndex={-1}>
        <md-icon slot="icon">photo_camera</md-icon>
        {buttonLabel}
      </md-filled-tonal-button>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}

