#!/usr/bin/env node
/**
 * Token export JSON (scripts/figma-plugin) -> one Flutter theme file.
 *
 *   node flutter.mjs <export.json> <out.dart> [--prefix Mg] [--font "Google Sans Flex"]
 *
 * Works on Material 3 kits without knowing their exact paths: colour roles,
 * state layers, palettes, type styles, shadows, radii, spacing and opacities
 * are all found by their names. Prints what it found and where, and stops
 * with an error when the kit can't produce a complete ColorScheme or a
 * state layer has drifted from its role. Node 18+, no dependencies.
 */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

/* ------------------------------------------------------------------ */
/* Arguments                                                           */
/* ------------------------------------------------------------------ */

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = argv.indexOf(name);
  if (i < 0) return fallback;
  const v = argv[i + 1];
  argv.splice(i, 2);
  return v;
};
const P = flag("--prefix", "App");
const FONT_OVERRIDE = flag("--font", null);
const [inPath, outPath] = argv;
if (!inPath || !outPath) {
  console.error('usage: node flutter.mjs <export.json> <out.dart> [--prefix Mg] [--font "Family"]');
  process.exit(1);
}
if (!/^[A-Z][A-Za-z0-9]*$/.test(P)) {
  console.error(`✗ --prefix must be a Dart class-name prefix like "Mg", got "${P}"`);
  process.exit(1);
}

const data = JSON.parse(readFileSync(inPath, "utf8"));
if (!["figma-token-export/1", "maitreg-figma-export/1"].includes(data?.meta?.format)) {
  console.error("✗ Not an export from scripts/figma-plugin (meta.format missing or different).");
  process.exit(1);
}
const [L, D = L] = data.meta.resolvedContexts;
const fail = (msg, lines = []) => {
  console.error(`\n✗ ${msg}`);
  lines.forEach((l) => console.error(`    ${l}`));
  process.exit(1);
};
const warnings = [];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const camel = (s) =>
  s
    .replace(/^\[Deprecated\]\s*/i, "")
    .split(/[\s\-–_]+/)
    .filter(Boolean)
    .map((w, i) => (i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()))
    .join("");

/* "#rrggbb" | "#rrggbbaa" -> "Color(0xAARRGGBB)" */
function dartColor(hex) {
  const h = hex.replace("#", "");
  const a = h.length === 8 ? h.slice(6) : "ff";
  return `Color(0x${(a + h.slice(0, 6)).toUpperCase()})`;
}
const num = (n) => (Number.isInteger(n) ? `${n}.0` : String(+n.toFixed(4)));
const dartIdent = (s) => (/^[a-z]/.test(s) ? s : "v" + s);

const vars = data.collections.flatMap((c) => c.variables.map((v) => ({ ...v, collection: c.name })));
const both = (v) => [v.resolved[L], v.resolved[D]];
const leaf = (v) => v.name.split("/").at(-1);

/* ------------------------------------------------------------------ */
/* Colour roles                                                        */
/* ------------------------------------------------------------------ */

/* Flutter 3.22+ ColorScheme fields. background, onBackground and surfaceVariant
   are deprecated in Flutter, so they go in <P>SchemeExtras instead. */
const COLOR_SCHEME_FIELDS = [
  "primary", "onPrimary", "primaryContainer", "onPrimaryContainer",
  "primaryFixed", "primaryFixedDim", "onPrimaryFixed", "onPrimaryFixedVariant",
  "secondary", "onSecondary", "secondaryContainer", "onSecondaryContainer",
  "secondaryFixed", "secondaryFixedDim", "onSecondaryFixed", "onSecondaryFixedVariant",
  "tertiary", "onTertiary", "tertiaryContainer", "onTertiaryContainer",
  "tertiaryFixed", "tertiaryFixedDim", "onTertiaryFixed", "onTertiaryFixedVariant",
  "error", "onError", "errorContainer", "onErrorContainer",
  "surface", "onSurface", "surfaceDim", "surfaceBright",
  "surfaceContainerLowest", "surfaceContainerLow", "surfaceContainer",
  "surfaceContainerHigh", "surfaceContainerHighest", "onSurfaceVariant",
  "outline", "outlineVariant", "shadow", "scrim",
  "inverseSurface", "onInverseSurface", "inversePrimary", "surfaceTint",
];
const EXTRA_FIELDS = ["background", "onBackground", "surfaceVariant"];
const ALL_ROLES = new Set([...COLOR_SCHEME_FIELDS, ...EXTRA_FIELDS]);
/* Kit spellings that differ from Flutter's field names. */
const ALIASES = { inverseOnSurface: "onInverseSurface", surfaceTintColor: null };
const roleOf = (v) => {
  const c = camel(leaf(v));
  if (c in ALIASES) return ALIASES[c];
  return ALL_ROLES.has(c) ? c : null;
};

/* A role name can appear in several collections (a public tier and the
   layers behind it). Take each role from the collection that holds the most
   roles — the kit's public scheme. */
const roleVars = vars.filter((v) => v.type === "COLOR" && roleOf(v));
const tally = {};
for (const v of roleVars) tally[v.collection] = (tally[v.collection] || 0) + 1;
const schemeCollection = Object.entries(tally).sort((a, b) => b[1] - a[1])[0]?.[0];
const byRole = {};
for (const v of roleVars) {
  if (v.collection !== schemeCollection) continue;
  const r = roleOf(v);
  if (!byRole[r]) byRole[r] = both(v);
}
/* Flutter's own default for a missing surfaceTint is primary; many kits
   (Google's GM3 web kit among them) have tint state layers but no role. */
const fallbackRoles = new Set(); // stand-ins: their state layers can't be checked
if (!byRole.surfaceTint && byRole.primary) {
  fallbackRoles.add("surfaceTint");
  warnings.push("surfaceTint not in the kit; using primary (Flutter's default)");
  byRole.surfaceTint = byRole.primary;
}
const missing = COLOR_SCHEME_FIELDS.filter((f) => !byRole[f]);
if (missing.length) fail(`${missing.length} ColorScheme role(s) not found in "${schemeCollection}":`, missing);
for (const f of EXTRA_FIELDS) if (!byRole[f]) {
  fallbackRoles.add(f);
  warnings.push(`${f} not in the kit; using ${f === "surfaceVariant" ? "surfaceContainerHighest" : f === "background" ? "surface" : "onSurface"}`);
  byRole[f] = byRole[f === "surfaceVariant" ? "surfaceContainerHighest" : f === "background" ? "surface" : "onSurface"];
}
console.log(`✓ ColorScheme: all ${COLOR_SCHEME_FIELDS.length} roles from "${schemeCollection}", ${L} + ${D}`);

/* ------------------------------------------------------------------ */
/* State layers, palettes, numbers                                     */
/* ------------------------------------------------------------------ */

const inScheme = (v) => v.collection === schemeCollection;

const stateLayers = {};
const drift = [], unchecked = [];
for (const v of vars) {
  if (v.type !== "COLOR" || !inScheme(v) || !/state\s*layer/i.test(v.name)) continue;
  const m = leaf(v).match(/^(.*?)\s*(\d+)%$/);
  if (!m) continue;
  const role = ALIASES[camel(m[1])] ?? camel(m[1]);
  const key = dartIdent(camel(m[1]) + m[2]);
  stateLayers[key] = both(v);
  const base = byRole[role];
  if (!base) continue;
  if (fallbackRoles.has(role)) { unchecked.push(v.name); continue; }
  const alpha = Math.round((m[2] / 100) * 255).toString(16).padStart(2, "0");
  both(v).forEach((c, i) => {
    const want = base[i] + alpha;
    if (c.toLowerCase() !== want) drift.push(`${v.name} [${i ? D : L}]: ${c}, expected ${want}`);
  });
}
if (drift.length) fail(`${drift.length} state layer(s) don't match their role — fix them in Figma:`, drift);
if (unchecked.length) warnings.push(`${unchecked.length} state layer(s) not checked, their role isn't in the kit: ${unchecked.join(", ")}`);
if (Object.keys(stateLayers).length) console.log(`✓ State layers: ${Object.keys(stateLayers).length}, ${Object.keys(stateLayers).length - unchecked.length} checked against their role, all match`);

const baseline = {};
const staticPalette = {};
const paletteDrift = [];
for (const v of vars) {
  if (v.type !== "COLOR" || !inScheme(v) || !/palette/i.test(v.name)) continue;
  const [l, d] = both(v);
  if (l !== d) paletteDrift.push(`${v.name}: ${L} ${l}, ${D} ${d}`);
  const key = dartIdent(camel(leaf(v)));
  const target = /static/i.test(v.name) ? staticPalette : baseline;
  if (!(key in target)) target[key] = l;
}
if (paletteDrift.length) warnings.push(`palette tones that differ by mode (${L} used): ${paletteDrift.join("; ")}`);

/* Radii, spacing and state opacities. Kits often repeat a radius under two
   names ("Large rounding", "Large corner value"); identical values collapse. */
const numberGroups = { shape: {}, spacing: {}, opacity: {} };
const groupOf = (v) =>
  /state\s*(layer\s*)?opacit/i.test(v.name) ? "opacity"
  : /spac/i.test(v.name) ? "spacing"
  : /(shape|corner|radius|rounding)/i.test(v.name) ? "shape"
  : null;
/* Take them from the public scheme collection when it has them. Component
   sizing collections (e.g. a "Density" one) name radii and paddings too. */
const numberVars = vars.some((v) => v.type === "FLOAT" && inScheme(v) && groupOf(v)) ? vars.filter(inScheme) : vars;
for (const v of numberVars) {
  if (v.type !== "FLOAT") continue;
  const g = groupOf(v);
  if (!g) continue;
  let name = leaf(v)
    .replace(/\s*state\s*layer\s*opacity$/i, "")
    .replace(/\s*(rounding|corner[\s-]*value|corner)$/i, "")
    .replace(/^(corner[\s-]*value|corner)[\s\/-]*/i, "");
  if (/^no$/i.test(name)) name = "none";
  const key = dartIdent(camel(name));
  if (!key) continue;
  let value = v.resolved[L];
  if (g === "opacity" && value > 1) value = value / 100;
  const group = numberGroups[g];
  if (key in group) {
    if (group[key] !== value) warnings.push(`${g} "${key}" has two values (${group[key]}, ${value}); kept the first`);
    continue;
  }
  group[key] = value;
}

/* ------------------------------------------------------------------ */
/* Typography                                                          */
/* ------------------------------------------------------------------ */

const ROLES15 = ["display", "headline", "title", "body", "label"].flatMap((g) => ["large", "medium", "small"].map((s) => `${g} ${s}`));
const sets = { baseline: {}, emphasized: {}, variable: {}, variableEmphasized: {} };
for (const s of data.textStyles) {
  const m = s.name.match(/(display|headline|title|body|label)[\s\/_-]*(large|medium|small)(?:[\s\/_-]*(emphasized|prominent))?$/i);
  if (!m) continue;
  const set = (/variable/i.test(s.name) ? "variable" : "baseline") + (m[3] ? "Emphasized" : "");
  const name = set === "baselineEmphasized" ? "emphasized" : set;
  const r = s.resolved;
  const lh = r.lineHeightPx ?? Math.round(r.fontSize * 1.2);
  const rond = s.fontName?.variationSettings?.ROND ?? 0;
  const role = `${m[1].toLowerCase()} ${m[2].toLowerCase()}`;
  if (!sets[name][role]) sets[name][role] = [r.fontFamily, r.fontWeight || 400, r.fontSize, lh, r.letterSpacingPx, rond];
}
for (const [name, roles] of Object.entries(sets)) {
  const have = Object.keys(roles).length;
  if (have && have < 15) {
    warnings.push(`text styles "${name}": ${have} of 15 roles found (${ROLES15.filter((r) => !roles[r]).join(", ")} missing) — set skipped`);
    sets[name] = {};
  }
}
if (!Object.keys(sets.baseline).length) fail("No complete set of 15 M3 text styles (display/headline/title/body/label × large/medium/small) found.");

/* Google Sans and Google Sans Text are proprietary and can't ship in a
   third-party app; Google Sans Flex (SIL OFL) replaces both. Its opsz axis,
   set to the font size, gives the display cut at large sizes and the text cut
   at small ones — the split the M3 kits make with two families. */
const kitFamilies = new Set(Object.values(sets).flatMap((r) => Object.values(r).map((t) => t[0])));
const usesGoogleSans = [...kitFamilies].some((f) => /^Google Sans/i.test(f));
const FAMILY = FONT_OVERRIDE || (usesGoogleSans ? "Google Sans Flex" : [...kitFamilies][0]);
const IS_FLEX = /Google Sans Flex/i.test(FAMILY);
const OPSZ = [6, 144];
console.log(`✓ Type: ${Object.entries(sets).filter(([, r]) => Object.keys(r).length).map(([n]) => n).join(", ")} — kit fonts ${[...kitFamilies].join(", ")} → ${FAMILY}`);

/* ------------------------------------------------------------------ */
/* Elevation                                                           */
/* ------------------------------------------------------------------ */

const elevation = { light: {}, dark: {} };
for (const s of data.effectStyles) {
  if (!/elevation/i.test(s.name)) continue;
  const lvl = s.name.match(/(\d+)\s*$/)?.[1];
  if (!lvl) continue;
  const shadows = s.effects
    .filter((e) => e.type === "DROP_SHADOW" && e.visible)
    .map((e) => [e.offset.x, e.offset.y, e.radius, e.spread, e.color]);
  const modes = /dark/i.test(s.name) ? ["dark"] : /light/i.test(s.name) ? ["light"] : ["light", "dark"];
  for (const m of modes) if (!elevation[m][lvl]) elevation[m][lvl] = shadows;
}
if (!Object.keys(elevation.dark).length) elevation.dark = elevation.light;

/* ------------------------------------------------------------------ */
/* Emit                                                                */
/* ------------------------------------------------------------------ */

const out = [];
const w = (s = "") => out.push(s);

function colorScheme(i, brightness) {
  w(`  static const ${brightness} = ColorScheme(`);
  w(`    brightness: Brightness.${brightness},`);
  for (const f of COLOR_SCHEME_FIELDS) w(`    ${f}: ${dartColor(byRole[f][i])},`);
  w(`  );`);
}
function constClass(name, doc, entries) {
  if (!entries.length) return;
  w(`/// ${doc}`);
  w(`abstract final class ${name} {`);
  for (const [k, v] of entries) w(`  static const ${k} = ${v};`);
  w(`}`);
  w();
}
function modalClass(name, doc, fields) {
  const keys = Object.keys(fields);
  if (!keys.length) return;
  w(`/// ${doc}`);
  w(`@immutable`);
  w(`class ${name} {`);
  w(`  const ${name}({`);
  keys.forEach((k) => w(`    required this.${k},`));
  w(`  });`);
  w();
  keys.forEach((k) => w(`  final Color ${k};`));
  for (const [i, mode] of [[0, "light"], [1, "dark"]]) {
    w();
    w(`  static const ${mode} = ${name}(`);
    keys.forEach((k) => w(`    ${k}: ${dartColor(fields[k][i])},`));
    w(`  );`);
  }
  w(`}`);
  w();
}
const WEIGHT = (n) => `w${Math.min(900, Math.max(100, Math.round(n / 100) * 100))}`;
const ROLE = (r) => camel(r);
function textTheme(name, doc, roles) {
  w(`  /// ${doc}`);
  w(`  static const ${name} = TextTheme(`);
  for (const role of Object.keys(roles)) {
    const [family, weight, size, lh, tracking, rond] = roles[role];
    const axes = [`FontVariation('wght', ${num(weight)})`];
    if (IS_FLEX) axes.push(`FontVariation('opsz', ${num(Math.min(Math.max(size, OPSZ[0]), OPSZ[1]))})`);
    // ROND is the Flex roundness axis; some kits' emphasized styles use it.
    if (IS_FLEX && rond) axes.push(`FontVariation('ROND', ${num(rond)})`);
    w(`    ${ROLE(role)}: TextStyle(`);
    w(`      fontFamily: _family, // Figma: ${family}`);
    w(`      fontWeight: FontWeight.${WEIGHT(weight)},`);
    w(`      fontVariations: [${axes.join(", ")}],`);
    w(`      fontSize: ${num(size)},`);
    w(`      height: ${lh} / ${size},`);
    w(`      letterSpacing: ${num(tracking)},`);
    w(`      leadingDistribution: TextLeadingDistribution.even,`);
    w(`    ),`);
  }
  w(`  );`);
  w();
}
function shadows(levels) {
  for (const [lvl, list] of Object.entries(levels)) {
    w(`  static const level${lvl} = <BoxShadow>[`);
    for (const [x, y, blur, spread, c] of list) {
      w(`    BoxShadow(color: ${dartColor(c)}, offset: Offset(${num(x)}, ${num(y)}), blurRadius: ${num(blur)}, spreadRadius: ${num(spread)}),`);
    }
    w(`  ];`);
  }
}

w(`// GENERATED FROM FIGMA — DO NOT EDIT BY HAND.`);
w(`// Source: ${data.meta.file} (exported ${data.meta.exportedAt})`);
w(`// Regenerate: node flutter.mjs <export.json> <out.dart> --prefix ${P}`);
w(`//`);
if (IS_FLEX) {
  w(`// Every text style uses ${FAMILY} (SIL OFL)${usesGoogleSans ? ". The kit's Google Sans fonts are" : ""}`);
  if (usesGoogleSans) w(`// proprietary; Flex covers them through its opsz axis.`);
  w(`// Bundle the variable TTF (github.com/googlefonts/googlesans-flex) as an asset:`);
} else {
  w(`// Every text style uses ${FAMILY}. Bundle it as an asset:`);
}
w(`//`);
w(`//   flutter:`);
w(`//     fonts:`);
w(`//       - family: ${FAMILY}`);
w(`//         fonts:`);
w(`//           - asset: assets/fonts/<the font file>`);
if (IS_FLEX) {
  w(`//`);
  w(`// Ship it as an asset rather than via the google_fonts package: that serves`);
  w(`// static instances, which drops the opsz axis this theme relies on.`);
}
w();
w(`import 'package:flutter/material.dart';`);
w();
w(`const _family = '${FAMILY}';`);
w();
w(`/// Ready-made themes. Everything below is also available piecemeal.`);
w(`abstract final class ${P}Theme {`);
w(`  static final light = _build(${P}ColorSchemes.light);`);
w(`  static final dark = _build(${P}ColorSchemes.dark);`);
w();
w(`  static ThemeData _build(ColorScheme scheme) => ThemeData(`);
w(`        useMaterial3: true,`);
w(`        fontFamily: _family,`);
w(`        colorScheme: scheme,`);
w(`        textTheme: ${P}Typography.baseline.apply(`);
w(`          bodyColor: scheme.onSurface,`);
w(`          displayColor: scheme.onSurface,`);
w(`        ),`);
w(`      );`);
w(`}`);
w();
w(`/// The M3 colour roles, from "${schemeCollection}".`);
w(`abstract final class ${P}ColorSchemes {`);
colorScheme(0, "light");
w();
colorScheme(1, "dark");
w(`}`);
w();
modalClass(
  `${P}SchemeExtras`,
  "Kit roles Flutter's ColorScheme has deprecated. surfaceVariant can differ\n/// from surfaceContainerHighest in a kit; this keeps the kit's value.",
  Object.fromEntries(EXTRA_FIELDS.map((f) => [f, byRole[f]]))
);
modalClass(
  `${P}StateLayers`,
  "State layers — each role pre-mixed at the kit's state-layer opacity.\n/// Flutter's own widgets draw state layers themselves; these are for custom ones.",
  stateLayers
);
constClass(`${P}Palette`, "Tonal palettes behind the scheme.", Object.entries(baseline).map(([k, v]) => [k, dartColor(v)]));
constClass(`${P}StaticPalette`, "Static palettes: fixed hues that don't follow the theme.", Object.entries(staticPalette).map(([k, v]) => [k, dartColor(v)]));

w(`/// The kit's text styles.`);
w(`abstract final class ${P}Typography {`);
const docs = { baseline: "The default typescale.", emphasized: "Emphasized styles.", variable: "Variable-font typescale.", variableEmphasized: "Variable-font emphasized styles." };
for (const [name, roles] of Object.entries(sets)) if (Object.keys(roles).length) textTheme(name, docs[name], roles);
out.pop();
w(`}`);
w();

if (Object.keys(elevation.light).length) {
  w(`/// Elevation shadows, light theme.`);
  w(`abstract final class ${P}ElevationLight {`);
  shadows(elevation.light);
  w(`}`);
  w();
  w(`/// Elevation shadows, dark theme.`);
  w(`abstract final class ${P}ElevationDark {`);
  shadows(elevation.dark);
  w(`}`);
  w();
}
constClass(`${P}Shape`, "Corner radii, in logical pixels.", Object.entries(numberGroups.shape).map(([k, v]) => [k, num(v)]));
constClass(`${P}StateOpacity`, "State-layer opacities as fractions, for Color.withValues(alpha: …).", Object.entries(numberGroups.opacity).map(([k, v]) => [k, num(v)]));
constClass(`${P}Spacing`, "Spacing, in logical pixels.", Object.entries(numberGroups.spacing).map(([k, v]) => [k, num(v)]));

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, out.join("\n"));

console.log(
  `✓ ${Object.keys(baseline).length} palette + ${Object.keys(staticPalette).length} static tones, ` +
    `${Object.keys(elevation.light).length} elevation levels, ` +
    `${Object.keys(numberGroups.shape).length} radii, ${Object.keys(numberGroups.spacing).length} spacing, ${Object.keys(numberGroups.opacity).length} opacities`
);
warnings.forEach((m) => console.log(`  ! ${m}`));
console.log(`\n→ ${outPath} (${out.length} lines)`);
