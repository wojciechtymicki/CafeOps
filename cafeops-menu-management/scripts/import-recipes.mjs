#!/usr/bin/env node
/**
 * Recipe-book spreadsheet (.xlsx) -> src/data/recipes.json + public/recipe-photos/.
 * Simulates "user uploads a spreadsheet, CafeOps imports it onto dish pages".
 *
 *   node scripts/import-recipes.mjs "<path to Recipe Book.xlsx>"
 *
 * The book's tabs come in a few layouts, so everything is found by its label
 * ("Chef Created By:", "Procedure:", …) rather than by fixed cell. The
 * "CafeOps enrichment" is the key/value block at A100:B109 on every tab.
 * Shape: src/recipes/types.ts.
 */

import ExcelJS from 'exceljs';
import JSZip from 'jszip';
import sharp from 'sharp';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const input = process.argv[2];
if (!input) {
  console.error('usage: node scripts/import-recipes.mjs "<Recipe Book.xlsx>"');
  process.exit(1);
}
const photoDir = join(root, 'public', 'recipe-photos');
const outJson = join(root, 'src', 'data', 'recipes.json');
const ENRICHMENT_ROW = 100;

/* ---------- cell helpers ---------- */

const textOf = (v) => {
  if (v == null) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (v instanceof Date) return v.toISOString();
  if (v.richText) return v.richText.map((r) => r.text).join('');
  if ('text' in v) return textOf(v.text);
  if ('result' in v) return textOf(v.result);
  return '';
};
const clean = (s) => s.replace(/\r/g, '').replace(/[ \t]+\n/g, '\n').replace(/\s+$/g, '').replace(/^\s+/g, '');
// A merged range repeats its first cell's value in every cell; read it once.
const cellText = (ws, r, c) => {
  const cell = ws.getCell(r, c);
  if (cell.isMerged && cell.master.address !== cell.address) return '';
  return clean(textOf(cell.value));
};
const num = (s) => {
  const n = Number(String(s).replace(',', '.').trim());
  return s !== '' && Number.isFinite(n) ? n : null;
};
const blankish = (s) => /^(n\/?a|-+|—|none|blank)?$/i.test(s.trim());
// exceljs drops links to other tabs (<hyperlink location="'Tab'!A1">), so the
// links are read from the sheet XML; see readHyperlinks().
let LINKS = new Map(); // sheet name -> Map(cell address -> href)
const hyperlinkOf = (ws, r, c) => {
  const fromXml = LINKS.get(ws.name)?.get(ws.getCell(r, c).address);
  if (fromXml) return fromXml;
  const v = ws.getCell(r, c).value;
  return v && typeof v === 'object' && v.hyperlink ? String(v.hyperlink) : null;
};

const xmlDecode = (s) => s.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\b${name}="([^"]*)"`)); return m ? xmlDecode(m[1]) : undefined; };
async function readHyperlinks(file) {
  const zip = await JSZip.loadAsync(readFileSync(file));
  const read = async (p) => (zip.file(p) ? zip.file(p).async('string') : '');
  const relsOf = (xml) => new Map([...xml.matchAll(/<Relationship\b[^>]*>/g)].map(([t]) => [attr(t, 'Id'), attr(t, 'Target')]));
  const wbRels = relsOf(await read('xl/_rels/workbook.xml.rels'));
  const out = new Map();
  for (const [tag] of (await read('xl/workbook.xml')).matchAll(/<sheet\b[^>]*>/g)) {
    const target = wbRels.get(attr(tag, 'r:id'));
    if (!target) continue;
    const path = target.startsWith('/') ? target.slice(1) : `xl/${target}`;
    const sheetRels = relsOf(await read(path.replace(/([^/]+)$/, '_rels/$1.rels')));
    const links = new Map();
    for (const [h] of (await read(path)).matchAll(/<hyperlink\b[^>]*>/g)) {
      const url = sheetRels.get(attr(h, 'r:id'));
      const loc = attr(h, 'location');
      const href = url ? (loc ? `${url.replace(/#.*$/, '')}#${loc}` : url) : loc ? `#${loc}` : undefined;
      if (href) links.set(attr(h, 'ref'), href);
    }
    out.set(attr(tag, 'name'), links);
  }
  return out;
}

/* ---------- labels ---------- */

const LABELS = {
  title: [/^recipe name ?\/ ?(wt short name|system recipe title)$/],
  altTitle: [/^webtrition recipe title$/, /^descriptive title/, /^mobius title/],
  refNumber: [/^webtrition master ref\.? number$/, /^system master ref\.? number$/, /^ct recipe number$/],
  concept: [/^café name$/, /^cafe name$/, /^concept$/, /^program ?\/ ?cuisine$/, /^concept or café name$/],
  mealPeriod: [/^meal period$/],
  chef: [/^chef created by$/],
  date: [/^date$/],
  yield: [/^yield$/],
  ingredientNotes: [/^ingredient notes$/],
  allergens: [/^allerg(ens|ies)(\/sensitivities)?$/],
  procedure: [/^procedure$/],
  portionSize: [/^portion size$/],
  utensil: [/^suggested serving utensils?$/],
  platingInstructions: [/^serving or plating instructions/],
  chefNotes: [/^chef notes$/],
  recipeCategory: [/^recipe category$/],
  recipeSource: [/^recipe source$/],
  googleStation: [/^google station$/],
  productionArea: [/^(recipe )?production area$/],
  webtritionCategories: [/^webtrition categories$/],
  tagging: [/^tagging$/],
};
// Rows that end a multi-line section without being a field themselves.
const STOPPERS = [/^recipe flavor profile graph/i, /^dish intention/i, /^recipe card/i];
const DISH_INTENTION = ['Visual /Color', 'Flavor', 'Texture', 'Viscosity', 'Temperature', 'If Global Cuisine', 'Country or place of origin'];

// Instructions printed on the blank template, not recipe content.
const stripBoilerplate = (s) =>
  clean(s.replace(/\((write|when applicable|if different)[^)]*\)/gis, '').replace(/^\(?if different\)?/i, ''));

function labelOf(text) {
  const m = text.match(/^([^:\n]{2,60}):\s*([\s\S]*)$/);
  if (!m) return null;
  const key = m[1].replace(/\s+/g, ' ').trim().toLowerCase();
  for (const [field, res] of Object.entries(LABELS)) if (res.some((re) => re.test(key))) return { field, rest: m[2] };
  return null;
}

/* ---------- one tab ---------- */

function parseSheet(ws, resolveTab) {
  const rows = Math.min(ws.rowCount, ENRICHMENT_ROW - 1);
  const found = {}; // field -> {row, col, value}
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= 11; c++) {
      const t = cellText(ws, r, c);
      if (!t) continue;
      const l = labelOf(t);
      if (!l || found[l.field]) continue;
      let value = stripBoilerplate(l.rest);
      if (!value) {
        // value sits in the next non-empty cell to the right that isn't a label
        for (let cc = c + 1; cc <= 11; cc++) {
          const v = cellText(ws, r, cc);
          if (!v) continue;
          if (labelOf(v) || DISH_INTENTION.some((k) => v.toLowerCase().startsWith(k.toLowerCase() + ':'))) break;
          value = v;
          break;
        }
      }
      found[l.field] = { row: r, col: c, value };
    }
  }
  const val = (f) => found[f]?.value ?? '';

  const isSectionEnd = (r) => {
    const a = cellText(ws, r, 1);
    return (a && (labelOf(a) || STOPPERS.some((re) => re.test(a)) || DISH_INTENTION.some((k) => a.toLowerCase().startsWith(k.toLowerCase() + ':')))) || false;
  };
  // Lines in column A after a label, until the next label.
  const following = (field) => {
    const f = found[field];
    if (!f) return [];
    const out = [];
    for (let r = f.row + 1; r <= rows; r++) {
      if (isSectionEnd(r)) break;
      const a = cellText(ws, r, 1);
      if (a) out.push(a);
    }
    return out;
  };
  const block = (field) => clean([val(field), ...following(field)].filter(Boolean).join('\n'));

  // Title
  const rawTitle = val('title');
  const tested = /\bTESTED\b/i.test(rawTitle);
  const title = clean(rawTitle.replace(/\s*-?\s*\bTESTED\b\s*$/i, '')) || ws.name;

  // Date: month and year in separate cells
  let date = '';
  if (found.date) {
    const r = found.date.row;
    const parts = [];
    for (let c = found.date.col + 1; c <= 6; c++) {
      const v = ws.getCell(r, c).value;
      if (v instanceof Date) parts.push(v.toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }));
      else {
        const t = cellText(ws, r, c);
        if (t) parts.push(/^\d{4}(\.0)?$/.test(t) ? String(parseInt(t, 10)) : t);
      }
    }
    date = parts.join(' ');
  }

  // Yield: amount + unit, then the metric pair on the next row
  const qty = (r, c) => ({ amount: num(cellText(ws, r, c)), unit: cellText(ws, r, c + 1) });
  let yld = { amount: null, unit: '', metric: { amount: null, unit: '' } };
  if (found.yield) {
    const r = found.yield.row;
    let c = found.yield.col + 1;
    while (c < 8 && num(cellText(ws, r, c)) === null) c++;
    yld = { ...qty(r, c), metric: qty(r + 1, c) };
  }

  // Servings: "# servings" header, then count / weight / unit, then metric weight
  let servings = { count: null, weight: { amount: null, unit: '' }, metric: { amount: null, unit: '' } };
  for (let r = 1; r <= rows; r++) {
    if (!/^# ?servings/i.test(cellText(ws, r, 1))) continue;
    servings = { count: num(cellText(ws, r + 1, 2)), weight: qty(r + 1, 3), metric: qty(r + 2, 3) };
    break;
  }

  // Ingredients table, columns found by header text
  const ingredients = [];
  for (let hr = 1; hr <= rows; hr++) {
    if (!/^ingredient \(as prepared/i.test(cellText(ws, hr, 1))) continue;
    const col = {};
    for (let c = 1; c <= 12; c++) {
      const h = cellText(ws, hr, c).replace(/\s+/g, ' ').replace(/ - /g, '').toLowerCase();
      if (!h) continue;
      if (h.startsWith('ingredient (as')) col.name = c;
      else if (h.startsWith('prep')) col.prep = c;
      else if (h.includes('conver') && h.includes('amount')) col.conversion = c;
      else if (h.includes('conver') && h.includes('unit')) col.conversionUnit = c;
      else if (h === 'amount') col.amount = c;
      else if (h === 'unit') col.unit = c;
      else if (h.includes('upc')) col.upc = c;
      else if (/^ct ?#/.test(h)) col.ct = c;
      else if (h === 'brand') col.brand = c;
    }
    const get = (r, k) => (col[k] ? cellText(ws, r, col[k]) : '');
    for (let r = hr + 1; r <= rows; r++) {
      if (isSectionEnd(r)) break;
      const name = get(r, 'name');
      if (!name) continue;
      const amount = num(get(r, 'amount'));
      const link = hyperlinkOf(ws, r, col.name);
      const row = {
        kind: amount === null && !get(r, 'unit') ? 'heading' : 'item',
        name: unshout(clean(name.replace(/\n/g, ' '))),
        prep: blankish(get(r, 'prep')) ? '' : unshout(clean(get(r, 'prep').replace(/\s*\n\s*/g, ' '))),
        amount,
        unit: get(r, 'unit'),
        conversion: num(get(r, 'conversion')),
        conversionUnit: get(r, 'conversionUnit'),
        upc: blankish(get(r, 'upc')) ? '' : get(r, 'upc').replace(/\.0$/, ''),
        ct: blankish(get(r, 'ct')) ? '' : get(r, 'ct').replace(/\.0$/, ''),
        brand: blankish(get(r, 'brand')) ? '' : get(r, 'brand'),
      };
      if (link) row.link = resolveTab(link);
      ingredients.push(row);
    }
    break;
  }

  // Procedure: one line per row; lines ending in ":" are sub-headings
  const procedure = following('procedure')
    .concat(val('procedure') ? [val('procedure')] : [])
    .flatMap((t) => t.split(/\n+/))
    .map((t) => t.replace(/^[•\-*]\s*/, '').trim())
    .filter(Boolean)
    .map((text) => ({ kind: /:\s*$/.test(text) ? 'heading' : 'step', text }));

  // Dish intention (column H) and flavour profile graph (columns E/F)
  const dishIntention = {};
  const flavorProfile = [];
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= 11; c++) {
      const t = cellText(ws, r, c);
      const di = DISH_INTENTION.find((k) => t.toLowerCase().startsWith(k.toLowerCase() + ':'));
      if (di) {
        const v = clean(t.slice(di.length + 1));
        if (v && !blankish(v)) dishIntention[di] = v;
      }
    }
    if (/^recipe flavor profile graph/i.test(cellText(ws, r, 1))) {
      for (let rr = r + 1; rr <= r + 20; rr++) {
        const name = cellText(ws, rr, 5);
        const score = num(cellText(ws, rr, 6));
        if (name && score !== null) flavorProfile.push({ name, score });
      }
    }
  }

  // CafeOps enrichment: A100:B109
  const enr = {};
  for (let r = ENRICHMENT_ROW; r < ENRICHMENT_ROW + 12; r++) {
    const k = cellText(ws, r, 1);
    if (k) enr[k] = cellText(ws, r, 2);
  }
  const list = (s) => (!s || /^none$/i.test(s) ? [] : s.split(/\s*;\s*/).filter(Boolean));
  const enrichment = {
    recipe: enr['Recipe'] ?? '',
    ingredients: enr['Ingredients'] ?? '',
    allergens: list(enr['Allergens']),
    primaryProtein: enr['Primary Protein'] ?? '',
    cuisine: enr['Cuisine'] ?? '',
    flavor: list(enr['Flavor']),
    dietLabels: list(enr['Diet Label']),
    description: enr['Description'] ?? '',
    subRecipe: /^true$/i.test(enr['Sub-recipe'] ?? ''),
    prepTime: num(enr['Prep Time'] ?? ''),
  };

  return {
    tab: ws.name,
    title,
    tested,
    altTitle: /to be filled/i.test(val('altTitle')) ? '' : val('altTitle'),
    refNumber: /to be filled|no photo|no picture|place photo/i.test(val('refNumber')) ? '' : val('refNumber'),
    concept: val('concept'),
    mealPeriod: val('mealPeriod'),
    chef: val('chef'),
    date,
    yield: yld,
    servings,
    ingredients,
    ingredientNotes: block('ingredientNotes'),
    allergens: val('allergens').split(/\s*,\s*/).map((s) => s.trim()).filter((s) => s && !blankish(s)),
    procedure,
    portionSize: val('portionSize'),
    utensil: val('utensil'),
    platingInstructions: block('platingInstructions'),
    chefNotes: block('chefNotes'),
    categories: {
      recipeCategory: val('recipeCategory'),
      recipeSource: val('recipeSource'),
      googleStation: val('googleStation'),
      productionArea: val('productionArea'),
    },
    dishIntention,
    flavorProfile,
    enrichment,
  };
}

/* ---------- workbook ---------- */

// Names typed in ALL CAPS become sentence case ("OIL, CANOLA" -> "Oil, canola");
// anything with lowercase letters is kept exactly as typed.
const unshout = (s) => (/[A-Z]{2}/.test(s) && !/[a-z]/.test(s) ? s.toLowerCase().replace(/^(\W*)(\w)/, (_, p, c) => p + c.toUpperCase()) : s);

const slug = (s) =>
  s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'recipe';

const wb = new ExcelJS.Workbook();
console.log(`Reading ${basename(input)}…`);
await wb.xlsx.readFile(input);
LINKS = await readHyperlinks(input);
const sheets = wb.worksheets.filter((ws) => ws.name !== 'Index');

const ids = new Map();
const used = new Set();
for (const ws of sheets) {
  let id = slug(ws.name);
  for (let i = 2; used.has(id); i++) id = `${slug(ws.name)}-${i}`;
  used.add(id);
  ids.set(ws.name, id);
}
const resolveTab = (href) => {
  const m = href.match(/^#?'?(.+?)'?!/);
  if (m && ids.has(m[1].replace(/''/g, "'"))) return { kind: 'recipe', recipeId: ids.get(m[1].replace(/''/g, "'")) };
  if (/^https?:/.test(href)) return { kind: 'external', url: href };
  return undefined;
};

rmSync(photoDir, { recursive: true, force: true });
mkdirSync(photoDir, { recursive: true });
mkdirSync(dirname(outJson), { recursive: true });

const recipes = [];
let photos = 0;
for (const ws of sheets) {
  const r = parseSheet(ws, resolveTab);
  const id = ids.get(ws.name);
  // Plating photo: the image anchored highest on the tab
  let photo = null;
  const imgs = ws.getImages().sort((a, b) => a.range.tl.nativeRow - b.range.tl.nativeRow);
  if (imgs.length) {
    const media = wb.getImage(Number(imgs[0].imageId));
    if (media?.buffer) {
      await sharp(media.buffer).rotate().resize({ width: 960, height: 960, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 78, mozjpeg: true }).toFile(join(photoDir, `${id}.jpg`));
      photo = `/recipe-photos/${id}.jpg`;
      photos++;
    }
  }
  recipes.push({ id, ...r, photo, usedIn: [] });
}

// Reverse links: which recipes use this one
const byId = new Map(recipes.map((r) => [r.id, r]));
for (const r of recipes)
  for (const ing of r.ingredients)
    if (ing.link?.kind === 'recipe' && byId.has(ing.link.recipeId) && !byId.get(ing.link.recipeId).usedIn.includes(r.id))
      byId.get(ing.link.recipeId).usedIn.push(r.id);

const book = { source: basename(input), importedAt: new Date().toISOString(), recipes };
writeFileSync(outJson, JSON.stringify(book, null, 1) + '\n');

const count = (f) => recipes.filter(f).length;
console.log(`✓ ${recipes.length} recipes → src/data/recipes.json, ${photos} photos → public/recipe-photos/`);
console.log(`  ${count((r) => r.ingredients.length)} with ingredients, ${count((r) => r.procedure.length)} with procedure,`
  + ` ${count((r) => r.ingredients.some((i) => i.link?.kind === 'recipe'))} linking sub-recipes in this book,`
  + ` ${count((r) => r.ingredients.some((i) => i.link?.kind === 'external'))} linking other spreadsheets,`
  + ` ${count((r) => r.enrichment.description)} with CafeOps enrichment`);
const missing = recipes.filter((r) => !r.ingredients.length || !r.procedure.length || !r.chef).map((r) => r.tab);
if (missing.length) console.log(`  ! incomplete: ${missing.join(' · ')}`);
