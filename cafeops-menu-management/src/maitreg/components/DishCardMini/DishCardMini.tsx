import type { ReactNode } from 'react'

import { AddToTrayButton } from '../AddToTrayButton/AddToTrayButton'
import './DishCardMini.css'

export interface DishCardMiniProps {
  name: string
  /**
   * A line between the name and the allergens — when the dish is served, say,
   * in a search result. Text, or text with a `<strong>` lead-in.
   */
  supportingText?: ReactNode
  /** Rendered in the warning colour. Omit for Allergens=No. */
  allergens?: string
  /** Stands in for `allergens` when there are none, in the muted colour. */
  noAllergensLabel?: string
  /** Fills the width it is given instead of the kit's fixed card width. */
  block?: boolean
  /** Shows the add-to-tray control and reports the tray count for this dish. */
  showAddToTray?: boolean
  onTrayCountChange?: (count: number) => void
  /** How many of this dish are in the tray. Omit to let the button count. */
  trayCount?: number
  /** Show the bare count rather than the controls — another dish has them. */
  trayCollapsed?: boolean
  /** Tapping the bare count. */
  onTrayExpand?: () => void
  /** Opens the dish, as tapping a full `DishCard` does. */
  onOpen?: () => void
  className?: string
}

/**
 * Dish Card Mini — Figma "Dish Card Mini" (2990:184232).
 *
 * The dish reduced to its name and what it declares: no artwork, no cafe. It
 * is for lists that already say where they are, where a full card would say
 * the same thing over and over.
 */
export function DishCardMini({
  name,
  supportingText,
  allergens,
  noAllergensLabel = 'No declared allergens',
  block = false,
  showAddToTray = false,
  onTrayCountChange,
  trayCount,
  trayCollapsed = false,
  onTrayExpand,
  onOpen,
  className,
}: DishCardMiniProps) {
  return (
    <div
      className={
        className ? `mg-dish-card-mini ${className}` : 'mg-dish-card-mini'
      }
      data-block={block || undefined}
    >
      <div className="mg-dish-card-mini__text">
        <p className="mg-dish-card-mini__name">{name}</p>
        <div className="mg-dish-card-mini__details">
          {supportingText ? (
            <p className="mg-dish-card-mini__supporting">{supportingText}</p>
          ) : null}
          {/* The line holds its place either way — the kit reassures with
              "No declared allergens" rather than leaving a gap. */}
          <p
            className="mg-dish-card-mini__allergens"
            data-declared={Boolean(allergens)}
          >
            {allergens || noAllergensLabel}
          </p>
        </div>
      </div>

      {showAddToTray ? (
        <AddToTrayButton
          count={trayCount}
          readOnly={trayCollapsed}
          onExpand={onTrayExpand}
          onCountChange={onTrayCountChange}
        />
      ) : null}

      {/* A layer rather than a wrapping button, for the reason DishCard gives:
          the tray control is a button too, and it has to stay on top. */}
      {onOpen ? (
        <button
          type="button"
          className="mg-dish-card-mini__open"
          aria-label={`Open ${name}`}
          onClick={onOpen}
        />
      ) : null}
    </div>
  )
}
