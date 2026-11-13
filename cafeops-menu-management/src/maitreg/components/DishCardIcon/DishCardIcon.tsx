import type { Ref } from 'react'

import { M3eShape } from '@m3e/react/shape'
import type { ShapeName } from '@m3e/web/shape'

import beefLg from '../assets/dish/beef-lg.svg'
import beefSm from '../assets/dish/beef-sm.svg'
import beverageLg from '../assets/dish/beverage-lg.svg'
import beverageSm from '../assets/dish/beverage-sm.svg'
import dairyLg from '../assets/dish/dairy-lg.svg'
import dairySm from '../assets/dish/dairy-sm.svg'
import dessertLg from '../assets/dish/dessert-lg.svg'
import dessertSm from '../assets/dish/dessert-sm.svg'
import eggLg from '../assets/dish/egg-lg.svg'
import eggSm from '../assets/dish/egg-sm.svg'
import fishLg from '../assets/dish/fish-lg.svg'
import fishSm from '../assets/dish/fish-sm.svg'
import fruitLg from '../assets/dish/fruit-lg.svg'
import fruitSm from '../assets/dish/fruit-sm.svg'
import lambLg from '../assets/dish/lamb-lg.svg'
import lambSm from '../assets/dish/lamb-sm.svg'
import legumesLg from '../assets/dish/legumes-lg.svg'
import legumesSm from '../assets/dish/legumes-sm.svg'
import meatAlternativesLg from '../assets/dish/meat-alternatives-lg.svg'
import meatAlternativesSm from '../assets/dish/meat-alternatives-sm.svg'
import mushroomLg from '../assets/dish/mushroom-lg.svg'
import mushroomSm from '../assets/dish/mushroom-sm.svg'
import pastaGrainsLg from '../assets/dish/pasta-grains-lg.svg'
import pastaGrainsSm from '../assets/dish/pasta-grains-sm.svg'
import porkLg from '../assets/dish/pork-lg.svg'
import porkSm from '../assets/dish/pork-sm.svg'
import poultryLg from '../assets/dish/poultry-lg.svg'
import poultrySm from '../assets/dish/poultry-sm.svg'
import shellfishLg from '../assets/dish/shellfish-lg.svg'
import shellfishSm from '../assets/dish/shellfish-sm.svg'
import tofuLg from '../assets/dish/tofu-lg.svg'
import tofuSm from '../assets/dish/tofu-sm.svg'
import vegetableLg from '../assets/dish/vegetable-lg.svg'
import vegetableSm from '../assets/dish/vegetable-sm.svg'
import './DishCardIcon.css'
import { DISH_ICON_LABELS, type DishIcon } from './dish-icons'

export type { DishIcon } from './dish-icons'

/** Each food's own shape from the Material shape library. */
const SHAPES: Record<DishIcon, ShapeName> = {
  beef: 'sunny',
  poultry: 'ghost-ish',
  pork: 'slanted',
  lamb: '12-sided-cookie',
  fish: 'gem',
  shellfish: '4-leaf-clover',
  egg: 'oval',
  dairy: 'pill',
  tofu: 'square',
  'meat-alternatives': 'diamond',
  legumes: 'bun',
  mushroom: 'semicircle',
  vegetable: 'flower',
  'pasta-grains': 'arch',
  beverage: 'bun',
  dessert: 'circle',
  fruit: 'bun',
}

/* The glyph is drawn per size in the kit — 24 on the large tile, 20 on the
   small — so both exports ship rather than one scaled. */
const GLYPHS: Record<'lg' | 'sm', Record<DishIcon, string>> = {
  lg: {
    beef: beefLg,
    poultry: poultryLg,
    pork: porkLg,
    lamb: lambLg,
    fish: fishLg,
    shellfish: shellfishLg,
    egg: eggLg,
    dairy: dairyLg,
    tofu: tofuLg,
    'meat-alternatives': meatAlternativesLg,
    legumes: legumesLg,
    mushroom: mushroomLg,
    vegetable: vegetableLg,
    'pasta-grains': pastaGrainsLg,
    beverage: beverageLg,
    dessert: dessertLg,
    fruit: fruitLg,
  },
  sm: {
    beef: beefSm,
    poultry: poultrySm,
    pork: porkSm,
    lamb: lambSm,
    fish: fishSm,
    shellfish: shellfishSm,
    egg: eggSm,
    dairy: dairySm,
    tofu: tofuSm,
    'meat-alternatives': meatAlternativesSm,
    legumes: legumesSm,
    mushroom: mushroomSm,
    vegetable: vegetableSm,
    'pasta-grains': pastaGrainsSm,
    beverage: beverageSm,
    dessert: dessertSm,
    fruit: fruitSm,
  },
}

export interface DishCardIconProps {
  icon: DishIcon
  size?: 'lg' | 'sm'
  /** For a caller that has to move the artwork — a collapsing hero, say. */
  ref?: Ref<HTMLSpanElement>
  className?: string
}

/**
 * Dish placeholder artwork — Figma "Dish Card Icon" (1469:102296), 14 foods
 * and three kinds (beverage, dessert, fruit) at two sizes.
 *
 * Stands in for a dish photo with what the dish is built around: a tinted
 * ground, the food's own Material shape a tone deeper, and a line glyph.
 *
 * All vector. The shape is M3E's own `m3e-shape`, so it is the library's
 * outline rather than a tracing of it; the glyph is the kit's SVG export. A
 * caller that shows the artwork bigger than the kit draws it — the dish sheet's
 * hero — sets `--mg-dish-icon-zoom` and the drawing scales, crisp, inside the
 * box it is given.
 */
export function DishCardIcon({
  icon,
  size = 'lg',
  ref,
  className,
}: DishCardIconProps) {
  return (
    <span
      ref={ref}
      className={className ? `mg-dish-icon ${className}` : 'mg-dish-icon'}
      data-icon={icon}
      data-size={size}
      role="img"
      aria-label={DISH_ICON_LABELS[icon]}
    >
      <span className="mg-dish-icon__art">
        <M3eShape
          className="mg-dish-icon__shape"
          name={SHAPES[icon]}
          aria-hidden="true"
        />
        <img className="mg-dish-icon__glyph" src={GLYPHS[size][icon]} alt="" />
      </span>
    </span>
  )
}
