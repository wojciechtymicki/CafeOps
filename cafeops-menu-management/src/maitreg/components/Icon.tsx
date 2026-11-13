import { M3eIcon } from '@m3e/react/icon'

export interface IconProps {
  /** Material Symbols glyph name, e.g. "close". */
  name: string
  filled?: boolean
  /** Rendered size in px. Material Symbols is variable, so this drives opsz too. */
  size?: number
  slot?: string
  className?: string
}

/**
 * Material Symbols icon.
 *
 * `M3eIcon` defaults to `variant="outlined"`, but we only self-host the Rounded
 * variable font — the default renders nothing. Always go through this wrapper.
 *
 * The Figma kit draws icons in "Google Symbols"; Material Symbols Rounded is the
 * closest face we can legitimately self-host, so glyph shapes may differ slightly.
 */
export function Icon({ name, filled, size = 24, slot, className }: IconProps) {
  return (
    <M3eIcon
      variant="rounded"
      name={name}
      filled={filled}
      slot={slot}
      className={className}
      opticalSize={Math.min(48, Math.max(20, size))}
      style={{ fontSize: `${size}px`, width: `${size}px`, height: `${size}px` }}
    />
  )
}
