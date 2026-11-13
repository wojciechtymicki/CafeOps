/**
 * MaitreG's dish artwork and cards, from the synced copy in src/maitreg/
 * (scripts/sync-maitreg.mjs). Render them inside an element with the
 * `maitreg` class: that's where MaitreG's own theme tokens apply.
 */
import '../maitreg/fonts/fonts.css';
import '../maitreg/tokens/color.css';
import '../maitreg/tokens/typography.css';
import '../maitreg/tokens/kit.css';
import '../maitreg/components/state-layer.css';

export { DishCardIcon } from '../maitreg/components/DishCardIcon/DishCardIcon';
export { DISH_ICONS, DISH_ICON_LABELS, type DishIcon } from '../maitreg/components/DishCardIcon/dish-icons';
export { DishCard } from '../maitreg/components/DishCard/DishCard';
export { DishCardMini } from '../maitreg/components/DishCardMini/DishCardMini';
