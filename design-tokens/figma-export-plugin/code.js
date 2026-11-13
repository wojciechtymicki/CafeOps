// Token export — a Figma development plugin.
//
// Writes every local variable (all collections), text style and effect style
// of the open file to one JSON file. Format: README.md next to this file.
//
// buildExport() is self-contained on purpose: Claude runs the same function
// through the Figma MCP (use_figma) to verify a downloaded export, so both
// paths must give byte-identical output. Keep it free of outside references.

// ---- buildExport ---------------------------------------------------------
async function buildExport(opts) {
  const WEIGHTS = { Thin: 100, ExtraLight: 200, 'Extra Light': 200, Light: 300, Regular: 400, Medium: 500, SemiBold: 600, 'Semi Bold': 600, Bold: 700, ExtraBold: 800, 'Extra Bold': 800, Black: 900 };

  const round = (n) => Math.round(n * 10000) / 10000;
  const hex = (c) => {
    const h = [c.r, c.g, c.b].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
    const a = c.a === undefined ? 1 : c.a;
    return '#' + h + (a < 1 ? Math.round(a * 255).toString(16).padStart(2, '0') : '');
  };

  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  // Figma can return a collection's variableIds in a different order on each
  // call, so sort by id: the same kit always exports byte for byte the same.
  const idKey = (id) => id.replace(/^VariableID:/, '').split(/[:/]/).map((x) => (/^\d+$/.test(x) ? +x : x));
  const byId = (a, b) => { const x = idKey(a), y = idKey(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { if (x[i] === y[i]) continue; if (x[i] === undefined) return -1; if (y[i] === undefined) return 1; return typeof x[i] === typeof y[i] ? (x[i] < y[i] ? -1 : 1) : (typeof x[i] === 'number' ? -1 : 1); } return 0; };

  // Resolution contexts: the kit's own light and dark mode names, wherever
  // they live. A kit with no light/dark modes resolves through default modes.
  const modeNames = collections.flatMap((c) => c.modes.map((m) => m.name));
  const lightMode = modeNames.find((n) => /light/i.test(n));
  const darkMode = modeNames.find((n) => /dark/i.test(n));
  const CONTEXTS = opts.contexts || (lightMode && darkMode ? [lightMode, darkMode] : ['Default']);
  const colCache = {};
  const varCache = {};
  for (const c of collections) colCache[c.id] = c;
  const getCol = async (id) => colCache[id] || (colCache[id] = await figma.variables.getVariableCollectionByIdAsync(id));
  const getVar = async (id) => varCache[id] || (varCache[id] = await figma.variables.getVariableByIdAsync(id));

  // id is file-local; key is stable across files (a library variable used in
  // another file shows up there as `VariableID:<key>/<local id>`).
  const ref = async (v) => ({ collection: (await getCol(v.variableCollectionId)).name, name: v.name, id: v.id, key: v.key });

  // Newer kits store a colour as a link plus an opacity:
  // { color: <alias or RGBA>, opacity: <alias or number, 0–100> }.
  const isComposite = (raw) => !!raw && typeof raw === 'object' && 'color' in raw && 'opacity' in raw;
  const withOpacity = (h, pct) => {
    const n = (i) => parseInt(h.slice(i, i + 2), 16) / 255;
    const a = h.length > 7 ? n(7) : 1;
    return hex({ r: n(1), g: n(3), b: n(5), a: a * pct / 100 });
  };

  const literal = (v, raw) => {
    if (v.resolvedType === 'COLOR') return hex(raw);
    if (v.resolvedType === 'FLOAT') return round(raw);
    return raw;
  };

  // A context picks a mode by name in every collection that has it, and the
  // default mode everywhere else.
  const modeFor = (col, ctx) => (col.modes.find((m) => m.name === ctx) || col.modes.find((m) => m.modeId === col.defaultModeId)).modeId;

  const resolve = async (v, ctx, depth) => {
    if ((depth || 0) > 20) throw new Error('Alias cycle at ' + v.name);
    const col = await getCol(v.variableCollectionId);
    const raw = v.valuesByMode[modeFor(col, ctx)];
    if (raw && raw.type === 'VARIABLE_ALIAS') {
      const target = await getVar(raw.id);
      if (!target) return null;
      return resolve(target, ctx, (depth || 0) + 1);
    }
    if (isComposite(raw)) {
      const part = async (p, lit) => {
        if (!(p && p.type === 'VARIABLE_ALIAS')) return lit(p);
        const t = await getVar(p.id);
        return t ? resolve(t, ctx, (depth || 0) + 1) : null;
      };
      const c = await part(raw.color, hex);
      const o = await part(raw.opacity, (x) => x);
      return c === null || o === null || o === undefined ? null : withOpacity(c, o);
    }
    return raw === undefined ? null : literal(v, raw);
  };

  const outCollections = [];
  let variableCount = 0;
  for (const col of collections) {
    const variables = [];
    for (const id of [...col.variableIds].sort(byId)) {
      const v = await getVar(id);
      const values = {};
      for (const m of col.modes) {
        const raw = v.valuesByMode[m.modeId];
        if (raw && raw.type === 'VARIABLE_ALIAS') {
          const target = await getVar(raw.id);
          values[m.name] = { alias: target ? await ref(target) : { missing: raw.id } };
        } else if (isComposite(raw)) {
          const part = async (p, lit) => {
            if (!(p && p.type === 'VARIABLE_ALIAS')) return { value: lit(p) };
            const t = await getVar(p.id);
            return { alias: t ? await ref(t) : { missing: p.id } };
          };
          values[m.name] = { color: await part(raw.color, hex), opacity: await part(raw.opacity, round) };
        } else {
          values[m.name] = { value: raw === undefined ? null : literal(v, raw) };
        }
      }
      const resolved = {};
      for (const ctx of CONTEXTS) resolved[ctx] = await resolve(v, ctx);
      const entry = { name: v.name, id: v.id, key: v.key, type: v.resolvedType, values, resolved };
      if (v.description) entry.description = v.description;
      if (v.codeSyntax && Object.keys(v.codeSyntax).length) entry.codeSyntax = v.codeSyntax;
      if (v.scopes && v.scopes.length) entry.scopes = v.scopes;
      variables.push(entry);
    }
    variableCount += variables.length;
    outCollections.push({
      name: col.name,
      id: col.id,
      key: col.key,
      modes: col.modes.map((m) => m.name),
      defaultMode: col.modes.find((m) => m.modeId === col.defaultModeId).name,
      variables,
    });
  }

  const bound = async (node) => {
    const out = {};
    for (const [prop, alias] of Object.entries(node.boundVariables || {})) {
      const a = Array.isArray(alias) ? alias[0] : alias;
      const target = a && (await getVar(a.id));
      if (target) out[prop] = await ref(target);
    }
    return out;
  };
  const resolvedBound = async (node, prop, ctx) => {
    const a = (node.boundVariables || {})[prop];
    const target = a && (await getVar((Array.isArray(a) ? a[0] : a).id));
    return target ? resolve(target, ctx) : undefined;
  };

  const textStyles = [];
  for (const s of await figma.getLocalTextStylesAsync()) {
    const boundVariables = await bound(s);
    // Values after following bound variables — style fields are blank when bound.
    const family = (await resolvedBound(s, 'fontFamily', CONTEXTS[0])) || s.fontName.family;
    const style = (await resolvedBound(s, 'fontStyle', CONTEXTS[0])) || s.fontName.style;
    const size = (await resolvedBound(s, 'fontSize', CONTEXTS[0])) || s.fontSize;
    const lhBound = await resolvedBound(s, 'lineHeight', CONTEXTS[0]);
    const lsBound = await resolvedBound(s, 'letterSpacing', CONTEXTS[0]);
    const weightBound = await resolvedBound(s, 'fontWeight', CONTEXTS[0]);
    const lineHeightPx = lhBound !== undefined ? lhBound : s.lineHeight.unit === 'PIXELS' ? s.lineHeight.value : s.lineHeight.unit === 'PERCENT' ? (s.lineHeight.value / 100) * size : null;
    const letterSpacingPx = lsBound !== undefined ? lsBound : s.letterSpacing.unit === 'PIXELS' ? s.letterSpacing.value : (s.letterSpacing.value / 100) * size;
    const entry = {
      name: s.name,
      id: s.id,
      key: s.key,
      fontName: s.fontName,
      fontSize: s.fontSize,
      lineHeight: s.lineHeight.unit === 'AUTO' ? { unit: 'AUTO' } : { unit: s.lineHeight.unit, value: round(s.lineHeight.value) },
      letterSpacing: { unit: s.letterSpacing.unit, value: round(s.letterSpacing.value) },
      resolved: {
        fontFamily: family,
        fontStyle: style,
        // A variable font's own wght axis beats the style name: the kit's
        // "SemiBold" emphasized styles are drawn at wght 500 in several roles.
        fontWeight: weightBound !== undefined ? weightBound
          : s.fontName && s.fontName.variationSettings && s.fontName.variationSettings.wght !== undefined ? s.fontName.variationSettings.wght
          : WEIGHTS[style] || null,
        fontSize: round(size),
        lineHeightPx: lineHeightPx === null ? null : round(lineHeightPx),
        letterSpacingPx: round(letterSpacingPx),
      },
    };
    if (Object.keys(boundVariables).length) entry.boundVariables = boundVariables;
    if (s.description) entry.description = s.description;
    textStyles.push(entry);
  }

  const effectStyles = [];
  for (const s of await figma.getLocalEffectStylesAsync()) {
    const es = {
      name: s.name,
      id: s.id,
      key: s.key,
      effects: s.effects.map((e) => {
        const o = { type: e.type, visible: e.visible };
        if ('color' in e) o.color = hex(e.color);
        if ('offset' in e) o.offset = { x: round(e.offset.x), y: round(e.offset.y) };
        if ('radius' in e) o.radius = round(e.radius);
        if ('spread' in e) o.spread = round(e.spread || 0);
        if ('blendMode' in e) o.blendMode = e.blendMode;
        return o;
      }),
    };
    if (s.description) es.description = s.description;
    effectStyles.push(es);
  }

  return {
    meta: {
      format: 'figma-token-export/1',
      file: opts.file || figma.root.name,
      exportedAt: opts.exportedAt,
      resolvedContexts: CONTEXTS,
      counts: { collections: outCollections.length, variables: variableCount, textStyles: textStyles.length, effectStyles: effectStyles.length },
    },
    collections: outCollections,
    textStyles,
    effectStyles,
  };
}
// ---- end buildExport -----------------------------------------------------

(async () => {
  figma.showUI(__html__, { width: 360, height: 180 });
  try {
    const data = await buildExport({ exportedAt: new Date().toISOString() });
    const slug = figma.root.name.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
    figma.ui.postMessage({ type: 'done', json: JSON.stringify(data, null, 2), filename: `${slug}.variables.json`, counts: data.meta.counts });
  } catch (err) {
    figma.ui.postMessage({ type: 'error', message: String(err && err.message ? err.message : err) });
  }
})();

figma.ui.onmessage = (msg) => {
  if (msg === 'close') figma.closePlugin();
};
