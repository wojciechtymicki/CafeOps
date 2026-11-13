/** Units used by the recipe book, and their conversions. */

export const INGREDIENT_UNITS = ['oz', 'lbs', 'fl oz', 'quarts', 'gallons', 'g', 'kg', 'ml', 'l', 'each'] as const;
export const YIELD_UNITS = ['pounds', 'oz', 'quarts', 'gallons', 'kilograms', 'each'] as const;

// unit -> [converted unit, factor]
const CONVERSIONS: Record<string, [string, number]> = {
  oz: ['g', 28.349523125],
  lb: ['kg', 0.45359237],
  lbs: ['kg', 0.45359237],
  pound: ['kg', 0.45359237],
  pounds: ['kg', 0.45359237],
  'fl oz': ['ml', 29.5735295625],
  quart: ['l', 0.946352946],
  quarts: ['l', 0.946352946],
  gallon: ['l', 3.785411784],
  gallons: ['l', 3.785411784],
  g: ['oz', 1 / 28.349523125],
  kg: ['lbs', 1 / 0.45359237],
  kilograms: ['pounds', 1 / 0.45359237],
  ml: ['fl oz', 1 / 29.5735295625],
  l: ['quarts', 1 / 0.946352946],
  each: ['each', 1],
};

/** Parse an amount typed by a person: accepts "," or "." decimals. */
export function parseAmount(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (!t) return null;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function convert(amount: number | null, unit: string): { amount: number; unit: string } | null {
  if (amount === null) return null;
  const c = CONVERSIONS[unit.trim().toLowerCase()];
  return c ? { amount: amount * c[1], unit: c[0] } : null;
}

/** Up to 2 decimals, no trailing zeros: 27.5, 0.03, 113.4 */
export function fmt(n: number | null | undefined, digits = 2): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return '';
  return String(Number(n.toFixed(digits)));
}

export function fmtQty(amount: number | null, unit: string): string {
  return amount === null ? '' : `${fmt(amount)} ${unit}`.trim();
}
