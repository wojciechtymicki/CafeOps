# CafeOps Flutter theme

One generated Dart file with the light and dark Material 3 themes and every
token from the CafeOps GM3 kit. **Don't edit it by hand.** Fix things in Figma,
re-export, and regenerate (see "Updating").

## What's in this package

```
flutter/
├── lib/theme/cafeops_theme.dart        the theme (1,675 lines, generated)
├── assets/fonts/
│   ├── GoogleSansFlex-VariableFont_GRADRONDopszslntwdthwght.ttf   variable font: wght, opsz, wdth, GRAD, ROND, slnt
│   ├── OFL.txt                         SIL Open Font License 1.1
│   └── TRADEMARKS.txt
└── example/                            specimen app; tests + golden screenshots
```

## Requirements

Flutter 3.22+ with no packages needed. Verified on Flutter 3.47.7 (Dart 3.13).

## Setup

1. **Copy the file:** `lib/theme/cafeops_theme.dart` goes into your app.
2. **Add the font:** copy `assets/fonts/` into your app, then add to `pubspec.yaml`:

   ```yaml
   flutter:
     fonts:
       - family: Google Sans Flex
         fonts:
           - asset: assets/fonts/GoogleSansFlex-VariableFont_GRADRONDopszslntwdthwght.ttf
     assets:
       - assets/fonts/OFL.txt
   ```

   The family name must be exactly `Google Sans Flex`. Register the licence
   so it shows on the licences page:

   ```dart
   LicenseRegistry.addLicense(() async* {
     final text = await rootBundle.loadString('assets/fonts/OFL.txt');
     yield LicenseEntryWithLineBreaks(['Google Sans Flex'], text);
   });
   ```

3. **Apply:**

   ```dart
   MaterialApp(theme: CafeOpsTheme.light, darkTheme: CafeOpsTheme.dark, …)
   ```

Two warnings:

- **Don't use the `google_fonts` package** for this font. It serves static
  instances, which drops the `opsz` axis the type scale relies on.
- **Don't use Google Sans or Google Sans Text,** even though the Figma kit
  names them. They're proprietary.

Every text style sets `fontVariations` (`wght` and `opsz`, plus `ROND` on some
emphasized styles) as well as `fontWeight`, because `fontWeight` alone doesn't
reliably reach a variable font's weight axis on every platform.

## What's in the file

| Class | Contents | From Figma |
|---|---|---|
| `CafeOpsTheme` | `.light`, `.dark` — ready `ThemeData` | — |
| `CafeOpsColorSchemes` | `.light`, `.dark` `ColorScheme`, all 46 roles | Google Material 3 / Color schemes |
| `CafeOpsSchemeExtras` | `background`, `onBackground`, `surfaceVariant` per mode | Color schemes (roles Flutter deprecated) |
| `CafeOpsStateLayers` | `.light`, `.dark`; each role pre-mixed at 8/10/16 % | State layers |
| `CafeOpsPalette` | baseline tonal palettes (primary … neutral-variant, 0–100) | Palettes / Baseline palette |
| `CafeOpsStaticPalette` | static palettes (red, orange, … blue, black/white) | Palettes / Static palette |
| `CafeOpsTypography` | `baseline`, `emphasized`, `variable`, `variableEmphasized` `TextTheme`s | Type scale |
| `CafeOpsElevationLight` / `Dark` | `level1`–`level5` `BoxShadow` lists | Effect styles |
| `CafeOpsShape` | corner radii, `none` 0 to `fullyRounded` 100 | Shape |
| `CafeOpsSpacing` | spacing scale | Spacing |
| `CafeOpsStateOpacity` | hover .08, focus .10, pressed .10, dragged .16, disabled .38 | State opacities |

## Usage

Prefer the theme: `Theme.of(context).colorScheme.primary`,
`Theme.of(context).textTheme.titleMedium`. Reach for the constants only for
things `ThemeData` doesn't cover:

```dart
BorderRadius.circular(CafeOpsShape.medium)                 // 12
EdgeInsets.all(CafeOpsSpacing.space150)                    // 12
BoxDecoration(boxShadow: CafeOpsElevationLight.level2)
```

Classes with `.light` and `.dark` pairs (schemes, extras, state layers,
elevation) follow the platform brightness:

```dart
final dark = Theme.of(context).brightness == Brightness.dark;
final layers = dark ? CafeOpsStateLayers.dark : CafeOpsStateLayers.light;
```

Flutter's own widgets draw their state layers themselves. Use
`CafeOpsStateLayers` only in custom widgets, or derive one with
`scheme.primary.withValues(alpha: CafeOpsStateOpacity.hover)`.

For a custom text style, `.copyWith()` a theme style so the font variations
come along: `textTheme.bodyLarge!.copyWith(color: …)`.

## Things that differ from Flutter's defaults

- **`surfaceVariant`:** the kit's is `#E1E3E1` light and `#444746` dark, while
  `surfaceContainerHighest` is `#DDE3EA` and `#333537`. Flutter's deprecation
  note says to swap one for the other, but don't here. Use
  `CafeOpsSchemeExtras.surfaceVariant`.
- **`background`** equals `surface` in this kit (`#FFFFFF` and `#131314`).
- **Line height** is exact: every style sets `height` (line height ÷ size)
  with `TextLeadingDistribution.even`, so text sits where Figma puts it.
- **Letter spacing** is the kit's, in logical pixels. It's mostly 0, unlike
  Flutter's M3 defaults (e.g. `bodyLarge` 0.5). Don't mix in
  `Typography.material2021`.

## Updating

Re-export with the plugin (see `../README.md`), then from this folder:

```bash
node ../generator/flutter.mjs ../figma-variables.json lib/theme/cafeops_theme.dart --prefix CafeOps
```

Check the example still passes:

```bash
cd example && cp ../lib/theme/cafeops_theme.dart lib/theme/app_theme.dart && flutter test --update-goldens
```

Then look at the two goldens in `example/test/goldens/`.
