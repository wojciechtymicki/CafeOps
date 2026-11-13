# CafeOps design tokens

Everything from the Figma kit **CafeOps – GM3 Web Design Kit**
([Figma](https://www.figma.com/design/YRayn6eBZCzEMpbduuENDP/CafeOps---GM3-Web-Design-Kit)),
as data and as a Flutter theme. Exported 2026-11-13.

## Layout

```
design-tokens/
├── README.md                 start here
├── figma-variables.json      the export: every variable and style in the kit
├── figma-export-plugin/      Figma plugin that re-creates figma-variables.json
├── generator/flutter.mjs     figma-variables.json → Flutter theme (Node 18+, no deps)
└── flutter/
    ├── README.md             setup, contents, usage
    ├── lib/theme/cafeops_theme.dart
    ├── assets/fonts/         Google Sans Flex (variable TTF), OFL.txt, TRADEMARKS.txt
    └── example/              specimen app with tests and golden screenshots
```

## The export

`figma-variables.json` (1,087,189 bytes) holds all 5 local collections:

| Collection | Modes | Variables |
|---|---|---|
| Density | 0, -1, -2, -3, -4 | 105 |
| Google Material 3 | - | 778 |
| Audience | 1P Baseline | 294 |
| Platform | Web | 294 |
| Theme | Light, Dark | 445 |

Plus 60 text styles and 10 effect styles.

Every variable carries its full name, `id` and `key`, type, its value per mode
(a literal, or an alias with the target's collection, name, id and key), the
resolved **Light** and **Dark** value, and its description, code syntax and
scopes where set. Text styles carry the resolved family, weight, size, line
height and tracking; effect styles carry each shadow. The full format is in
[`figma-export-plugin/README.md`](figma-export-plugin/README.md).

Within each collection, variables are listed in Figma id order. That keeps the
file byte-for-byte identical between exports of an unchanged kit. Figma's own
order varies from call to call on this kit.

## Mapping REST API layers to names

The REST API reports bound variables by id. Match on `key`, the part
between `VariableID:` and `/` in a library id. Local ids match `id` directly. For example,
`VariableID:7839:4343` is **Color schemes/Primary colors/Primary**
(key `5e573563546346c6b1d2105ead26cd368f483d76`), resolving to `#0b57d0` light
and `#a8c7fa` dark.

## Where to start

The colour roles (primary, surface, …), state layers, palettes and type scale
live in the **Google Material 3** collection. **Theme** carries the light/dark
switch, and **Density** carries component sizes at density 0 to -4.

## Re-exporting

1. Open the kit in the **Figma desktop app**. Development plugins don't run in the browser.
2. First time only: **Plugins → Development → Import plugin from manifest…** and
   pick `figma-export-plugin/manifest.json`.
3. **Plugins → Development → Design Token Export**. The JSON downloads at once.
   Replace `figma-variables.json` with it.
4. Regenerate the Flutter theme from `flutter/`:

   ```bash
   node ../generator/flutter.mjs ../figma-variables.json lib/theme/cafeops_theme.dart --prefix CafeOps
   ```

The generator stops with an error if the kit can't produce a complete
`ColorScheme`, or if a state layer has drifted from its role. Fix those in
Figma, not in the JSON.

## Flutter theme

See [`flutter/README.md`](flutter/README.md). In short:

```dart
MaterialApp(theme: CafeOpsTheme.light, darkTheme: CafeOpsTheme.dark, …)
```

Verified on Flutter 3.47.7:
- `flutter analyze`: no issues, and all 4 tests pass.
- All 868 colours in the Dart file match the export's resolved values: 46 roles
  × light/dark, the state layers, and the palette and static tones.
- Light and dark golden screenshots are in `flutter/example/test/goldens/`.

Before export, a kit audit confirmed that all 292 state layers equal their role
at their stated opacity in both modes, that palettes and fixed roles are the
same in light and dark, and that no alias is broken.

## Things worth knowing

- **Fonts:** the kit uses Google Sans and Google Sans Text, which are
  proprietary and not licensed for apps. The theme uses **Google Sans Flex**
  (SIL OFL) instead. Its `opsz` axis gives the display cut at large sizes and
  the text cut at small ones.
- **Rounded letterforms:** 15 emphasized "Variable" styles set `ROND 100`. The
  theme passes that axis through.
- **State layers** are stored in Figma as typed-in colours, because a Figma
  alias can't carry its own opacity. They were checked against their roles for
  this export. If a role changes, re-run the export; the generator will refuse
  any layer that has drifted.
- **`surfaceVariant` ≠ `surfaceContainerHighest`:** `#e1e3e1` vs `#dde3ea`
  light, and `#444746` vs `#333537` dark. Flutter suggests swapping one for the
  other, but this kit holds different values. Use `CafeOpsSchemeExtras` for the
  kit's `surfaceVariant`.
- **No `surfaceTint` in the kit:** the theme uses `primary`, as Flutter does by default.
