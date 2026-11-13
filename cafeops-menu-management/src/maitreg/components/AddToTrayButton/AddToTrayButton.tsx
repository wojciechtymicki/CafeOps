import { useState } from 'react'

import { Icon } from '../Icon'
import './AddToTrayButton.css'

export interface AddToTrayButtonProps {
  /** Controlled count. Omit to let the button manage its own. */
  count?: number
  defaultCount?: number
  onCountChange?: (count: number) => void
  /** State=Number — the count alone, no controls. */
  readOnly?: boolean
  /** Tapping the bare count asks for the controls back. */
  onExpand?: () => void
  className?: string
}

/**
 * Add to tray — Figma "Add to tray btn" (224:7744).
 *
 * States map to the count: 0 is Default (the circular +), 1 is "1 item added"
 * (delete / 1 / add), 2 or more is "2 items added" (remove / n / add).
 *
 * `readOnly` is State=Number: a dish that is in the tray but not the one being
 * adjusted. Only one set of controls should be open at a time, and deciding
 * which is the screen's job — the button only reports the tap.
 */
export function AddToTrayButton({
  count: controlledCount,
  defaultCount = 0,
  onCountChange,
  readOnly = false,
  onExpand,
  className,
}: AddToTrayButtonProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultCount)
  const count = controlledCount ?? uncontrolled

  const setCount = (next: number) => {
    const clamped = Math.max(0, next)
    if (controlledCount === undefined) setUncontrolled(clamped)
    onCountChange?.(clamped)
  }

  const root = (state: string, children: React.ReactNode) => (
    <div
      className={className ? `mg-add-to-tray ${className}` : 'mg-add-to-tray'}
      data-state={state}
    >
      {children}
    </div>
  )

  if (readOnly) {
    return root(
      'added',
      <div className="mg-add-to-tray__chip" data-readonly="true">
        <button
          type="button"
          className="mg-add-to-tray__button mg-add-to-tray__count mg-interactive"
          aria-label={`${count} in tray. Change quantity`}
          onClick={onExpand}
        >
          {count}
        </button>
      </div>,
    )
  }

  if (count === 0) {
    return root(
      'default',
      <button
        type="button"
        className="mg-add-to-tray__button mg-interactive"
        aria-label="Add to tray"
        onClick={() => setCount(1)}
      >
        <Icon name="add" size={20} />
      </button>,
    )
  }

  return root(
    'added',
    <div className="mg-add-to-tray__chip">
      <button
        type="button"
        className="mg-add-to-tray__button mg-interactive"
        aria-label={count === 1 ? 'Remove from tray' : 'Remove one'}
        onClick={() => setCount(count - 1)}
      >
        <Icon name={count === 1 ? 'delete' : 'remove'} size={18} />
      </button>
      <span className="mg-add-to-tray__count" aria-live="polite">
        {count}
      </span>
      <button
        type="button"
        className="mg-add-to-tray__button mg-interactive"
        aria-label="Add another"
        onClick={() => setCount(count + 1)}
      >
        <Icon name="add" size={18} />
      </button>
    </div>,
  )
}
