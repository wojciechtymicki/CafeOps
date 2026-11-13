/**
 * What a dish is built around — its main protein, or the ingredient it is —
 * or, for what no food icon covers, what kind of thing it is: a drink, a
 * dessert, fruit.
 */
export type DishIcon =
  | 'beef'
  | 'poultry'
  | 'pork'
  | 'lamb'
  | 'fish'
  | 'shellfish'
  | 'egg'
  | 'dairy'
  | 'tofu'
  | 'meat-alternatives'
  | 'legumes'
  | 'mushroom'
  | 'vegetable'
  | 'pasta-grains'
  | 'beverage'
  | 'dessert'
  | 'fruit'

/** Every food, in the order the kit lists them. */
export const DISH_ICONS: DishIcon[] = [
  'beef',
  'poultry',
  'pork',
  'lamb',
  'fish',
  'shellfish',
  'egg',
  'dairy',
  'tofu',
  'meat-alternatives',
  'legumes',
  'mushroom',
  'vegetable',
  'pasta-grains',
  'beverage',
  'dessert',
  'fruit',
]

/**
 * The names the kit gives them — the Figma variant names, which is also what a
 * screen reader says and what data names a thumbnail by.
 */
export const DISH_ICON_LABELS: Record<DishIcon, string> = {
  beef: 'Beef',
  poultry: 'Poultry',
  pork: 'Pork',
  lamb: 'Lamb',
  fish: 'Fish',
  shellfish: 'Shellfish',
  egg: 'Egg',
  dairy: 'Dairy & Paneer',
  tofu: 'Tofu & Soy',
  'meat-alternatives': 'Meat Alternatives',
  legumes: 'Legumes',
  mushroom: 'Mushroom',
  vegetable: 'Vegetable',
  'pasta-grains': 'Pasta & Grains',
  beverage: 'Beverage',
  dessert: 'Dessert',
  fruit: 'Fruit',
}
