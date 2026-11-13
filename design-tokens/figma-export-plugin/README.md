# Design Token Export (Figma plugin)

Exports every local variable in a Figma file (all collections, all modes), plus
its text styles and effect styles, to one JSON file. Re-run it whenever the kit
changes.

## Install (once)

1. Open the file in the **Figma desktop app**. Development plugins don't run in
   the browser.
2. Go to **Plugins → Development → Import plugin from manifest…** and pick
   `manifest.json` from this folder. Keep the three files together: Figma
   loads `code.js` and `ui.html` from the manifest's folder, and a manifest
   moved on its own fails with "An error occurred while loading the plugin
   environment".

## Run

**Plugins → Development → Design Token Export.** The file downloads straight
away as `<file name>.variables.json`. If your browser blocks it, use the link in
the plugin window.

The plugin only reads the file. It changes nothing and makes no network
requests (`networkAccess: none`).

## Output format

```jsonc
{
  "meta": {
    "format": "figma-token-export/1",
    "file": "Acme M3 Design Kit",
    "exportedAt": "2026-09-29T12:15:00.000Z",
    "resolvedContexts": ["Light", "Dark"],
    "counts": { "collections": 6, "variables": 1093, "textStyles": 60, "effectStyles": 10 }
  },
  "collections": [
    {
      "name": "Google Material 3",
      "id": "VariableCollectionId:222452:59377",
      "key": "5e64ae0c92a5fe66c7d86e78f574ee92c1cd3d4c",
      "modes": ["-"],
      "defaultMode": "-",
      "variables": [
        {
          "name": "Color schemes/Primary colors/Primary",   // full Figma name
          "id": "VariableID:222452:59614",                   // Figma's id in this file
          "key": "be10df80f6630cb91bb5fc781155fb531b6cc872", // stable across files; see below
          "type": "COLOR",                                   // COLOR | FLOAT | STRING | BOOLEAN
          "values": {                                        // one entry per mode of this collection
            "-": { "alias": { "collection": "Audience", "name": "Color schemes/Primary colors/Audience - Primary",
                              "id": "VariableID:222452:59922", "key": "17e7667818c7e577044542c612b03dcd340404f9" } }
          },
          "resolved": { "Light": "#006e1c", "Dark": "#7ddb7a" },  // after following every alias
          "description": "…",                                // optional
          "codeSyntax": { "WEB": "var(--md-sys-color--primary)" }, // optional
          "scopes": ["ALL_SCOPES"]                           // optional
        }
      ]
    }
  ],
  "textStyles": [
    {
      "name": "GM3/Static/display/large",
      "id": "S:fb802818ea398ca2057ab2edac8b8528d0aeccde,",
      "key": "fb802818ea398ca2057ab2edac8b8528d0aeccde",
      "fontName": { "family": "…", "style": "…", "variationSettings": { … } }, // absent when bound to variables
      "fontSize": 57,
      "lineHeight": { "unit": "PIXELS", "value": 64 },
      "letterSpacing": { "unit": "PIXELS", "value": 0 },
      "boundVariables": { "fontSize": { "collection": "Typescale", "name": "Static/Display Large/Size" } },
      "resolved": { "fontFamily": "Google Sans", "fontStyle": "Regular", "fontWeight": 400,
                    "fontSize": 57, "lineHeightPx": 64, "letterSpacingPx": 0 }
    }
  ],
  "effectStyles": [
    { "name": "Elevation Light/1",
      "id": "S:fd3782cd8c45cd323d8a1b5d06cf86a66e6d2d7e,",
      "key": "fd3782cd8c45cd323d8a1b5d06cf86a66e6d2d7e",
      "effects": [{ "type": "DROP_SHADOW", "visible": true, "color": "#00000026",
                    "offset": { "x": 0, "y": 1 }, "radius": 3, "spread": 1, "blendMode": "NORMAL" }] }
  ]
}
```

### Rules

- **`values`** is exactly what Figma stores for each of the variable's own
  modes: either `{ "value": … }` or `{ "alias": { collection, name } }`. An
  alias points at another variable by collection and full name, which may be
  in a different collection. Newer kits can also store a colour as a link plus
  an opacity: `{ "color": <value or alias>, "opacity": <value or alias> }`,
  where the opacity is a percentage (`8` means 8%). Its `resolved` value is
  the colour with that opacity applied, as `#rrggbbaa`.
- **`resolved`** follows the alias chain to a final value for each context in
  `meta.resolvedContexts`: the kit's own light and dark mode names, found by
  name wherever they live. A context picks the mode with that name in every
  collection that has one, and the default mode everywhere else. A kit with
  no light/dark modes gets one context, `Default`. This is where to read "the light
  value" and "the dark value" of anything.
- **Colours** are lowercase `#rrggbb`, or `#rrggbbaa` when not opaque.
  **Numbers** are rounded to four decimals, because Figma stores values like
  `0.10000000149011612`.
- **Text styles bound to variables** have blank `fontName` fields in Figma, so
  the key is omitted. Read `resolved`. For variable fonts, `resolved.fontWeight`
  comes from the font's `wght` axis rather than the style name, because the two
  can disagree: kits have "SemiBold" styles drawn at `wght 500`.

## Matching Figma REST API ids

The REST API reports which variable a layer uses only by id, in a node's
`boundVariables`. The shape of that id depends on where the variable lives:

| Seen in | Id looks like | Match on |
|---|---|---|
| A file that uses the kit as a **library** | `VariableID:c1f5cf9bb76207f2160609c1b5746e787035d852/493849:188` | the part between `VariableID:` and `/`, which is the variable's `key` |
| The **kit file itself** | `VariableID:222452:59614` | `id`, exactly |

Match on `key` wherever you can. The part after the `/` is a local id that
differs from file to file; the key doesn't.

```js
const vars = data.collections.flatMap((c) => c.variables.map((v) => ({ ...v, collection: c.name })));
const byKey = new Map(vars.map((v) => [v.key, v]));
const byId = new Map(vars.map((v) => [v.id, v]));

function variableFor(restId) {                 // "VariableID:<key>/<local id>" or "VariableID:<local id>"
  const m = restId.match(/^VariableID:([0-9a-f]{40})\//);
  return m ? byKey.get(m[1]) : byId.get(restId);
}

variableFor("VariableID:c1f5cf9bb76207f2160609c1b5746e787035d852/493849:188")?.name;
```

For text and effect styles, the REST file response lists each style used in
the file with its `key` (the top-level `styles` map). Match that against
`textStyles[].key` and `effectStyles[].key` here. The plugin-side style `id`
(`S:<key>,`) is only meaningful inside the Figma plugin API.

## How Material 3 kits are usually layered

Most M3 kits keep a public tier of colour roles (often a collection named after
the kit or "Material 3") that aliases into a light/dark **theme** collection,
which in turn aliases into **palette** tones. Text styles bind to a
**typescale** collection. Start from the collection holding the colour roles;
`resolved` already gives each one's final light and dark value.
