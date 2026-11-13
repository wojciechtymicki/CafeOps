#!/usr/bin/env node
/**
 * Checks src/design-system/tokens.css against the Figma export: every colour
 * role (light and dark), palette tone, type value, shape, spacing and
 * state opacity must equal the kit's resolved value. Exits 1 on any mismatch.
 *
 *   npm run check:tokens
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(readFileSync(join(root, '..', 'design-tokens', 'figma-variables.json'), 'utf8'));
const cssText = readFileSync(join(root, 'src', 'design-system', 'tokens.css'), 'utf8');
const [LIGHT, DARK] = data.meta.resolvedContexts;

// Parse the three blocks: :root (light), the OS-dark media block, and [data-theme="dark"].
const block = (re) => {
  const m = cssText.match(re);
  if (!m) throw new Error(`block not found: ${re}`);
  return Object.fromEntries([...m[1].matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, k, v]) => [k, v.trim()]));
};
const light = block(/^:root \{([\s\S]*?)^\}/m);
const osDark = block(/:root:not\(\[data-theme="light"\]\) \{([\s\S]*?)^ {2}\}/m);
const forcedDark = block(/^:root\[data-theme="dark"\] \{([\s\S]*?)^\}/m);

const gm3 = data.collections.find((c) => c.name === 'Google Material 3');
const seen = new Set();
let ok = 0;
const bad = [];
const expect = (where, vars, name, want) => {
  const got = vars[name];
  if (got === undefined) bad.push(`${where} ${name}: missing`);
  else if (String(got).toLowerCase() !== String(want).toLowerCase()) bad.push(`${where} ${name}: css ${got}, kit ${want}`);
  else ok++;
};
const n = (x) => +x.toFixed(4);

for (const v of gm3.variables) {
  const t = v.description?.match(/Token: (md\.[^\s]+)/)?.[1];
  if (!t || seen.has(t)) continue;
  seen.add(t);
  const p = t.split('.');
  const L = v.resolved[LIGHT], D = v.resolved[DARK];
  if (t.startsWith('md.sys.color.')) {
    const k = `--md-sys-color-${p[3]}`;
    expect('light', light, k, L);
    expect('os-dark', osDark, k, D);
    expect('dark', forcedDark, k, D);
  } else if (t.startsWith('md.ref.palette.')) {
    expect('light', light, `--md-ref-palette-${p[3]}`, L);
  } else if (t.startsWith('md.sys.shape.')) {
    expect('light', light, `--md-sys-shape-${p.slice(3).join('-')}`, `${n(L)}px`);
  } else if (t.startsWith('md.sys.measurement.')) {
    expect('light', light, `--md-sys-measurement-${p[3]}`, `${n(L)}px`);
  } else if (t.startsWith('md.sys.state.')) {
    expect('light', light, `--md-sys-state-${p.slice(3).join('-')}`, n(L / 100));
  } else if (t.startsWith('md.sys.typescale.')) {
    const e = p[3] === 'emphasized';
    const role = (e ? 'emphasized-' : '') + p[e ? 4 : 3];
    const prop = p[e ? 5 : 4];
    const base = `--md-sys-typescale-${role}`;
    if (prop === 'fontSize') expect('light', light, `${base}-size`, `${n(L / 16)}rem`);
    else if (prop === 'lineHeight') expect('light', light, `${base}-line-height`, `${n(L / 16)}rem`);
    else if (prop === 'fontWeight') expect('light', light, `${base}-weight`, L);
    else if (prop === 'fontTracking') expect('light', light, `${base}-tracking`, `${n(L)}px`);
  }
}

console.log(`${bad.length ? '✗' : '✓'} ${ok} token values match the Figma export${bad.length ? `, ${bad.length} don't:` : ''}`);
for (const b of bad.slice(0, 20)) console.log('  ' + b);
process.exit(bad.length ? 1 : 0);
