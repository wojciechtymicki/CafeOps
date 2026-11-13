import type { ReactNode } from 'react'

import './DietChip.css'

export interface DietChipProps {
  children: ReactNode
  /** `white` is glass, for a chip laid over dish imagery; `neutral` is the
   * outlined one on the page itself — the dish detail sheet's; `filled` is a
   * flat tag inside a card, as a cafe lists the food it serves. */
  color?: 'white' | 'neutral' | 'filled'
  className?: string
}

/** Diet chip — Figma "Diet chip" (1651:63317). */
export function DietChip({
  children,
  color = 'white',
  className,
}: DietChipProps) {
  return (
    <span
      className={className ? `mg-diet-chip ${className}` : 'mg-diet-chip'}
      data-color={color}
    >
      {children}
    </span>
  )
}
