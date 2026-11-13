import type { ReactNode } from 'react'

import { AddToTrayButton } from '../AddToTrayButton/AddToTrayButton'
import { DietChip } from '../DietChip/DietChip'
import { FoodProfileBadge } from '../FoodProfileBadge/FoodProfileBadge'
import './DishCard.css'

export interface DishCardProps {
  name: string
  cafe: string
  /**
   * A line of your own in place of the cafe — when the dish is next served, on
   * a single cafe's search, say. The cafe goes unsaid there anyway. May carry
   * a <strong> lead-in ("Now").
   */
  supportingText?: ReactNode
  /** Rendered in the warning colour. Omit for Allergens=No. */
  allergens?: string
  /** Stands in for `allergens` when there are none, in the muted colour. */
  noAllergensLabel?: string
  /** Fills the width it is given instead of the kit's fixed card width. */
  block?: boolean
  /** Out of stock, or barred by a rule the menu is enforcing. */
  disabled?: boolean
  type?: 'horizontal' | 'vertical'
  /** Dish photo. Falls back to the empty image surface when absent. */
  image?: ReactNode
  /** Food profile match badge, top-left of the image. */
  showBadge?: boolean
  /** Diet chip beside the badge. Vertical only, per the kit. */
  diet?: string
  /** Shows the add-to-tray control and reports the tray count for this dish. */
  onTrayCountChange?: (count: number) => void
  showAddToTray?: boolean
  /** How many of this dish are in the tray. Omit to let the button count. */
  trayCount?: number
  /** Show the bare count rather than the controls — another dish has them. */
  trayCollapsed?: boolean
  /** Tapping the bare count. */
  onTrayExpand?: () => void
  /**
   * Opens the dish. The card is the short version of its detail page, so
   * tapping it is how you get the long one.
   */
  onOpen?: () => void
  className?: string
}

/**
 * Dish card — Figma "Dish Card" (1363:73683).
 *
 * Horizontal is the list row (352x88), vertical is the grid tile (170x240).
 * The add-to-tray button sits inline at the end of the row in horizontal and
 * overlaps the image bottom-right in vertical.
 */
export function DishCard({
  name,
  cafe,
  supportingText,
  allergens,
  noAllergensLabel = 'No declared allergens',
  block = false,
  disabled = false,
  type = 'horizontal',
  image,
  showBadge = true,
  diet,
  onTrayCountChange,
  showAddToTray = true,
  trayCount,
  trayCollapsed = false,
  onTrayExpand,
  onOpen,
  className,
}: DishCardProps) {
  const tray = {
    count: trayCount,
    readOnly: trayCollapsed,
    onExpand: onTrayExpand,
    onCountChange: onTrayCountChange,
  }
  const vertical = type === 'vertical'
  return (
    <div
      className={className ? `mg-dish-card ${className}` : 'mg-dish-card'}
      data-type={type}
      data-block={block || undefined}
      data-disabled={disabled || undefined}
      aria-disabled={disabled || undefined}
    >
      <div className="mg-dish-card__image">
        {image ?? <span className="mg-dish-card__fill" />}
        {showBadge || (vertical && diet) ? (
          <div className="mg-dish-card__overlay">
            {showBadge ? <FoodProfileBadge type="icon" /> : null}
            {vertical && diet ? <DietChip>{diet}</DietChip> : null}
          </div>
        ) : null}
        {vertical && showAddToTray ? (
          <AddToTrayButton className="mg-dish-card__action" {...tray} />
        ) : null}
      </div>

      <div className="mg-dish-card__text">
        <p className="mg-dish-card__name">{name}</p>
        <div className="mg-dish-card__meta">
          <p className="mg-dish-card__cafe">{supportingText ?? cafe}</p>
          {/* The line holds its place either way — the kit reassures with
              "No declared allergens" rather than leaving a gap. */}
          <p
            className="mg-dish-card__allergens"
            data-declared={Boolean(allergens)}
          >
            {allergens || noAllergensLabel}
          </p>
        </div>
      </div>

      {!vertical && showAddToTray ? <AddToTrayButton {...tray} /> : null}

      {/* A layer over the card rather than a button around it: the tray control
          is a button too, and one inside another is hoisted out by the parser.
          It sits under the tray control, so adding a dish never opens it. */}
      {onOpen && !disabled ? (
        <button
          type="button"
          className="mg-dish-card__open"
          aria-label={`Open ${name}`}
          onClick={onOpen}
        />
      ) : null}
    </div>
  )
}
