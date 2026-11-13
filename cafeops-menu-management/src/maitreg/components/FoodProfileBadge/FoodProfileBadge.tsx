import foodProfileIcon from '../assets/food-profile.svg'
import './FoodProfileBadge.css'

export interface FoodProfileBadgeProps {
  /** "icon" is the bare 24x24 square; "icon-and-text" adds the label. */
  type?: 'icon' | 'icon-and-text'
  label?: string
  className?: string
}

/**
 * Food profile badge — Figma "Food profile badge" (1651:63325).
 *
 * The glyph is Icons/Custom/FoodProfile, a bespoke asset not in Material
 * Symbols, so it ships as a committed SVG under components/assets/.
 */
export function FoodProfileBadge({
  type = 'icon',
  label = 'Match',
  className,
}: FoodProfileBadgeProps) {
  return (
    <span
      className={
        className
          ? `mg-food-profile-badge ${className}`
          : 'mg-food-profile-badge'
      }
      data-type={type}
    >
      <img
        className="mg-food-profile-badge__icon"
        src={foodProfileIcon}
        alt=""
      />
      {type === 'icon-and-text' ? <span>{label}</span> : null}
    </span>
  )
}
