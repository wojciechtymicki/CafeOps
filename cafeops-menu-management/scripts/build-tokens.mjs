#!/usr/bin/env node
/**
 * Figma export -> CSS custom properties for Material Web (@material/web).
 *
 *   node scripts/build-tokens.mjs [../design-tokens/figma-variables.json]
 *
 * Writes src/design-system/tokens.css and src/design-system/typescale.css.
 * Never edit those by hand: fix the kit in Figma, re-export, re-run this.
 *
 * Token names come from the kit's own descriptions ("Token: md.sys.color.primary"),
 * read only from the "Google Material 3" collection (the "Theme" collection
 * holds a second, different "Baseline" reference set). They become the names
 * Material Web reads: md.sys.color.primary -> --md-sys-color-primary,
 * md.sys.typescale.body-large.fontSize -> --md-sys-typescale-body-large-size.
 */

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const inPath = process.argv[2] ?? join(root, "..", "design-tokens", "figma-variables.json");
const outDir = join(root, "src", "design-system");

const data = JSON.parse(readFileSync(inPath, "utf8"));
if (data?.meta?.format !== "figma-token-export/1") throw new Error(`${inPath} is not a figma-token-export/1 file`);
const [LIGHT, DARK] = data.meta.resolvedContexts;
const gm3 = data.collections.find((c) => c.name === "Google Material 3");
if (!gm3) throw new Error('No "Google Material 3" collection in the export');

// The kit's Google Sans / Google Sans Text are proprietary; Google Sans Flex
// (SIL OFL) replaces both, its opsz axis giving the display/text cuts.
const FAMILY = "Google Sans Flex";
const BRAND_FONTS = new Set(["Google Sans"]);          // display, headline, title-large
const PLAIN_FONTS = new Set(["Google Sans Text"]);     // everything else

const tokenOf = (v) => v.description?.match(/Token: (md\.[^\s]+)/)?.[1];
const rem = (px) => `${+(px / 16).toFixed(4)}rem`;
const px = (n) => `${+n.toFixed(4)}px`;
const css = (k, v) => `  ${k}: ${v};`;

const colorsLight = [], colorsDark = [], palette = [], shape = [], space = [], state = [];
const type = {};   // "body-large" | "emphasized-body-large" -> {font,size,line-height,weight,tracking}
const seen = new Set();

for (const v of gm3.variables) {
  const t = tokenOf(v);
  if (!t) continue;                                    // state layers carry no md token
  // Static and Variable type scales share token names and numbers; keep the first.
  if (seen.has(t)) continue;
  seen.add(t);
  const L = v.resolved[LIGHT], D = v.resolved[DARK];
  const parts = t.split(".");

  if (t.startsWith("md.sys.color.")) {
    const name = `--md-sys-color-${parts[3]}`;
    colorsLight.push(css(name, L));
    colorsDark.push(css(name, D));
  } else if (t.startsWith("md.ref.palette.")) {
    palette.push(css(`--md-ref-palette-${parts[3]}`, L));
  } else if (t.startsWith("md.sys.shape.")) {
    // md.sys.shape.corner.full -> --md-sys-shape-corner-full
    shape.push(css(`--md-sys-shape-${parts.slice(3).join("-")}`, px(L)));
  } else if (t.startsWith("md.sys.measurement.")) {
    space.push(css(`--md-sys-measurement-${parts[3]}`, px(L)));
  } else if (t.startsWith("md.sys.state.")) {
    // kit stores 8 for 8 %; CSS wants 0.08
    state.push(css(`--md-sys-state-${parts.slice(3).join("-")}`, +(L / 100).toFixed(4)));
  } else if (t.startsWith("md.sys.typescale.")) {
    const emph = parts[3] === "emphasized";
    const role = (emph ? "emphasized-" : "") + parts[emph ? 4 : 3];
    const prop = parts[emph ? 5 : 4];
    const slot = (type[role] ??= {});
    if (prop === "fontNames") slot.font = BRAND_FONTS.has(L) ? "var(--md-ref-typeface-brand)" : PLAIN_FONTS.has(L) || L === FAMILY ? "var(--md-ref-typeface-plain)" : `'${L}'`;
    else if (prop === "fontSize") slot.size = rem(L);
    else if (prop === "lineHeight") slot["line-height"] = rem(L);
    else if (prop === "fontWeight") slot.weight = L;
    else if (prop === "fontTracking") slot.tracking = px(L);
  }
}

// Elevation: the kit's effect styles "Elevation Light/1" … "Elevation Dark/5".
const shadow = (style) => style.effects.filter((e) => e.type === "DROP_SHADOW" && e.visible)
  .map((e) => `${px(e.offset.x)} ${px(e.offset.y)} ${px(e.radius)} ${px(e.spread)} ${e.color}`).join(", ");
const elevation = { [LIGHT]: [], [DARK]: [] };
for (const s of data.effectStyles) {
  const m = s.name.match(/^Elevation (Light|Dark)\/(\d)$/);
  if (m) elevation[m[1]].push(css(`--cafeops-elevation-${m[2]}`, shadow(s)));
}

const ROLE_ORDER = ["display", "headline", "title", "body", "label"];
const SIZE_ORDER = ["large", "medium", "small"];
const roles = Object.keys(type).sort((a, b) => {
  const k = (r) => { const e = r.startsWith("emphasized-") ? 1 : 0; const [x, y] = r.replace("emphasized-", "").split("-"); return e * 100 + ROLE_ORDER.indexOf(x) * 10 + SIZE_ORDER.indexOf(y); };
  return k(a) - k(b);
});
const typeVars = roles.flatMap((r) => ["font", "size", "line-height", "weight", "tracking"].map((p) => css(`--md-sys-typescale-${r}-${p}`, type[r][p])));

const counts = { colors: colorsLight.length, palette: palette.length, typeRoles: roles.length, shape: shape.length, space: space.length, state: state.length, elevation: elevation[LIGHT].length };
for (const [k, n] of Object.entries({ colors: 46, typeRoles: 30, elevation: 5 })) if (counts[k] < n) throw new Error(`Expected at least ${n} ${k}, found ${counts[k]}`);

const header = `/* GENERATED from ${data.meta.file} (exported ${data.meta.exportedAt}).
 * DO NOT EDIT BY HAND. Regenerate: npm run tokens
 * Source: ${relative(root, inPath)} */
`;

const tokens = `${header}
/* Light is the default. Dark follows the OS unless the page sets
 * data-theme="light"; data-theme="dark" forces dark. */
:root {
  color-scheme: light;

  /* Typeface: Google Sans Flex replaces the kit's proprietary Google Sans fonts */
${css("--md-ref-typeface-brand", `'${FAMILY}', system-ui, sans-serif`)}
${css("--md-ref-typeface-plain", `'${FAMILY}', system-ui, sans-serif`)}
${css("--md-ref-typeface-weight-regular", 400)}
${css("--md-ref-typeface-weight-medium", 500)}
${css("--md-ref-typeface-weight-bold", 700)}

  /* Colour roles (${colorsLight.length}) */
${colorsLight.join("\n")}

  /* Elevation shadows (box-shadow values) */
${elevation[LIGHT].join("\n")}

  /* Tonal palettes (${palette.length}); same in light and dark */
${palette.join("\n")}

  /* Type scale: ${roles.length} roles */
${typeVars.join("\n")}

  /* Shape */
${shape.join("\n")}

  /* Spacing */
${space.join("\n")}

  /* State-layer opacities */
${state.join("\n")}
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
${colorsDark.map((l) => "  " + l).join("\n")}
${elevation[DARK].map((l) => "  " + l).join("\n")}
  }
}

:root[data-theme="dark"] {
  color-scheme: dark;
${colorsDark.join("\n")}
${elevation[DARK].join("\n")}
}
`;

// Same class names as Material Web's md-typescale-styles, plus tracking and the
// kit's emphasized set. font-optical-sizing lets Flex pick its opsz per size.
const typescale = `${header}
${roles.map((r) => `.md-typescale-${r} {
  font-family: var(--md-sys-typescale-${r}-font);
  font-size: var(--md-sys-typescale-${r}-size);
  line-height: var(--md-sys-typescale-${r}-line-height);
  font-weight: var(--md-sys-typescale-${r}-weight);
  letter-spacing: var(--md-sys-typescale-${r}-tracking);
  font-optical-sizing: auto;
}`).join("\n\n")}
`;

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "tokens.css"), tokens);
writeFileSync(join(outDir, "typescale.css"), typescale);
console.log(`✓ ${relative(root, join(outDir, "tokens.css"))}, ${relative(root, join(outDir, "typescale.css"))}`);
console.log(`  ${Object.entries(counts).map(([k, n]) => `${n} ${k}`).join(", ")}`);
