#!/usr/bin/env node
/**
 * Copies MaitreG's dish artwork and dish cards into src/maitreg/, so the
 * Googler tab previews dishes exactly as the MaitreG app draws them.
 *
 *   node scripts/sync-maitreg.mjs [path to MaitreG repo]   (default: ../../MaitreG)
 *
 * Re-run after MaitreG changes these components. Never edit src/maitreg/ by hand.
 *
 * MaitreG's tokens (its own green theme, `--mg-*`) are scoped to `.maitreg`
 * instead of `:root`, so they apply only inside the preview and don't touch the
 * CafeOps kit. Only the Material Symbols Rounded icon font is copied; MaitreG's
 * Google Sans faces are proprietary and stay out (the preview inherits Google
 * Sans Flex).
 */
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const repo = process.argv[2] ?? join(root, '..', '..', 'MaitreG');
const ds = join(repo, 'src', 'design-system');
if (!existsSync(join(ds, 'components', 'DishCard'))) {
  console.error(`✗ MaitreG design system not found at ${ds}`);
  process.exit(1);
}
const out = join(root, 'src', 'maitreg');

// Components the dish cards need, with everything they import.
const COMPONENTS = ['DishCardIcon', 'DishCard', 'DishCardMini', 'AddToTrayButton', 'DietChip', 'FoodProfileBadge'];
const FILES = ['components/Icon.tsx', 'components/state-layer.css', 'components/assets/food-profile.svg'];
const TOKENS = ['tokens/color.css', 'tokens/typography.css', 'components/kit.css'];

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'components', 'assets'), { recursive: true });

for (const c of COMPONENTS) cpSync(join(ds, 'components', c), join(out, 'components', c), { recursive: true });
cpSync(join(ds, 'components', 'assets', 'dish'), join(out, 'components', 'assets', 'dish'), { recursive: true });
for (const f of FILES) cpSync(join(ds, f), join(out, f));

// Tokens: :root → .maitreg (and <m3e-theme> inside it)
mkdirSync(join(out, 'tokens'), { recursive: true });
for (const f of TOKENS) {
  const css = readFileSync(join(ds, f), 'utf8')
    .replace(/^:root\b/gm, '.maitreg')
    .replace(/^m3e-theme\s*\{/gm, '.maitreg m3e-theme {');
  writeFileSync(join(out, 'tokens', f.split('/').pop()), `/* Synced from MaitreG ${f}; scoped to .maitreg. Do not edit. */\n${css}`);
}

// Icon font only (Material Symbols Rounded, Apache 2.0)
mkdirSync(join(out, 'fonts'), { recursive: true });
cpSync(join(ds, 'fonts', 'MaterialSymbolsRounded.woff2'), join(out, 'fonts', 'MaterialSymbolsRounded.woff2'));
writeFileSync(
  join(out, 'fonts', 'fonts.css'),
  `/* Material Symbols Rounded, as MaitreG self-hosts it (M3E hardcodes this family). */
@font-face {
  font-family: 'Material Symbols Rounded';
  font-style: normal;
  font-weight: 100 700;
  font-display: block;
  src: url('./MaterialSymbolsRounded.woff2') format('woff2-variations');
}
`,
);

let sha = 'unknown';
try {
  sha = execSync('git rev-parse --short HEAD', { cwd: repo }).toString().trim();
  if (execSync('git status --porcelain -- src/design-system', { cwd: repo }).toString().trim()) sha += ' + uncommitted changes';
} catch {
  /* not a git checkout */
}
const count = (d) => readdirSync(d, { recursive: true }).filter((f) => !String(f).endsWith('/')).length;
writeFileSync(
  join(out, 'README.md'),
  `# MaitreG components (synced copy)

Copied from the MaitreG repo by \`scripts/sync-maitreg.mjs\`. **Do not edit**; change
them in MaitreG and re-run the script.

- Source: \`${relative(root, ds)}\` at ${sha}
- Synced: ${new Date().toISOString()}
- Components: ${COMPONENTS.join(', ')}
- Tokens: MaitreG's theme, scoped to \`.maitreg\`
`,
);
console.log(`✓ ${count(out)} files from MaitreG (${sha}) → ${relative(root, out)}/`);
