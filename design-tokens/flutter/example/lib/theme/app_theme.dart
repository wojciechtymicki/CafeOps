// GENERATED FROM FIGMA — DO NOT EDIT BY HAND.
// Source: CafeOps - GM3 Web Design Kit (exported 2026-11-13T12:00:00.000Z)
// Regenerate: node flutter.mjs <export.json> <out.dart> --prefix CafeOps
//
// Every text style uses Google Sans Flex (SIL OFL). The kit's Google Sans fonts are
// proprietary; Flex covers them through its opsz axis.
// Bundle the variable TTF (github.com/googlefonts/googlesans-flex) as an asset:
//
//   flutter:
//     fonts:
//       - family: Google Sans Flex
//         fonts:
//           - asset: assets/fonts/<the font file>
//
// Ship it as an asset rather than via the google_fonts package: that serves
// static instances, which drops the opsz axis this theme relies on.

import 'package:flutter/material.dart';

const _family = 'Google Sans Flex';

/// Ready-made themes. Everything below is also available piecemeal.
abstract final class CafeOpsTheme {
  static final light = _build(CafeOpsColorSchemes.light);
  static final dark = _build(CafeOpsColorSchemes.dark);

  static ThemeData _build(ColorScheme scheme) => ThemeData(
        useMaterial3: true,
        fontFamily: _family,
        colorScheme: scheme,
        textTheme: CafeOpsTypography.baseline.apply(
          bodyColor: scheme.onSurface,
          displayColor: scheme.onSurface,
        ),
      );
}

/// The M3 colour roles, from "Google Material 3".
abstract final class CafeOpsColorSchemes {
  static const light = ColorScheme(
    brightness: Brightness.light,
    primary: Color(0xFF0B57D0),
    onPrimary: Color(0xFFFFFFFF),
    primaryContainer: Color(0xFFD3E3FD),
    onPrimaryContainer: Color(0xFF0842A0),
    primaryFixed: Color(0xFFD3E3FD),
    primaryFixedDim: Color(0xFFA8C7FA),
    onPrimaryFixed: Color(0xFF041E49),
    onPrimaryFixedVariant: Color(0xFF0842A0),
    secondary: Color(0xFF00639B),
    onSecondary: Color(0xFFFFFFFF),
    secondaryContainer: Color(0xFFC2E7FF),
    onSecondaryContainer: Color(0xFF004A77),
    secondaryFixed: Color(0xFFC2E7FF),
    secondaryFixedDim: Color(0xFF7FCFFF),
    onSecondaryFixed: Color(0xFF001D35),
    onSecondaryFixedVariant: Color(0xFF004A77),
    tertiary: Color(0xFF146C2E),
    onTertiary: Color(0xFFFFFFFF),
    tertiaryContainer: Color(0xFFC4EED0),
    onTertiaryContainer: Color(0xFF0F5223),
    tertiaryFixed: Color(0xFFC4EED0),
    tertiaryFixedDim: Color(0xFF6DD58C),
    onTertiaryFixed: Color(0xFF072711),
    onTertiaryFixedVariant: Color(0xFF0F5223),
    error: Color(0xFFB3261E),
    onError: Color(0xFFFFFFFF),
    errorContainer: Color(0xFFF9DEDC),
    onErrorContainer: Color(0xFF8C1D18),
    surface: Color(0xFFFFFFFF),
    onSurface: Color(0xFF1F1F1F),
    surfaceDim: Color(0xFFD3DBE5),
    surfaceBright: Color(0xFFFFFFFF),
    surfaceContainerLowest: Color(0xFFFFFFFF),
    surfaceContainerLow: Color(0xFFF8FAFD),
    surfaceContainer: Color(0xFFF0F4F9),
    surfaceContainerHigh: Color(0xFFE9EEF6),
    surfaceContainerHighest: Color(0xFFDDE3EA),
    onSurfaceVariant: Color(0xFF444746),
    outline: Color(0xFF747775),
    outlineVariant: Color(0xFFC4C7C5),
    shadow: Color(0xFF000000),
    scrim: Color(0xFF000000),
    inverseSurface: Color(0xFF303030),
    onInverseSurface: Color(0xFFF2F2F2),
    inversePrimary: Color(0xFFA8C7FA),
    surfaceTint: Color(0xFF0B57D0),
  );

  static const dark = ColorScheme(
    brightness: Brightness.dark,
    primary: Color(0xFFA8C7FA),
    onPrimary: Color(0xFF062E6F),
    primaryContainer: Color(0xFF0842A0),
    onPrimaryContainer: Color(0xFFD3E3FD),
    primaryFixed: Color(0xFFD3E3FD),
    primaryFixedDim: Color(0xFFA8C7FA),
    onPrimaryFixed: Color(0xFF041E49),
    onPrimaryFixedVariant: Color(0xFF0842A0),
    secondary: Color(0xFF7FCFFF),
    onSecondary: Color(0xFF003355),
    secondaryContainer: Color(0xFF004A77),
    onSecondaryContainer: Color(0xFFC2E7FF),
    secondaryFixed: Color(0xFFC2E7FF),
    secondaryFixedDim: Color(0xFF7FCFFF),
    onSecondaryFixed: Color(0xFF001D35),
    onSecondaryFixedVariant: Color(0xFF004A77),
    tertiary: Color(0xFF6DD58C),
    onTertiary: Color(0xFF0A3818),
    tertiaryContainer: Color(0xFF0F5223),
    onTertiaryContainer: Color(0xFFC4EED0),
    tertiaryFixed: Color(0xFFC4EED0),
    tertiaryFixedDim: Color(0xFF6DD58C),
    onTertiaryFixed: Color(0xFF072711),
    onTertiaryFixedVariant: Color(0xFF0F5223),
    error: Color(0xFFF2B8B5),
    onError: Color(0xFF601410),
    errorContainer: Color(0xFF8C1D18),
    onErrorContainer: Color(0xFFF9DEDC),
    surface: Color(0xFF131314),
    onSurface: Color(0xFFE3E3E3),
    surfaceDim: Color(0xFF131314),
    surfaceBright: Color(0xFF37393B),
    surfaceContainerLowest: Color(0xFF0E0E0E),
    surfaceContainerLow: Color(0xFF1B1B1B),
    surfaceContainer: Color(0xFF1E1F20),
    surfaceContainerHigh: Color(0xFF282A2C),
    surfaceContainerHighest: Color(0xFF333537),
    onSurfaceVariant: Color(0xFFC4C7C5),
    outline: Color(0xFF8E918F),
    outlineVariant: Color(0xFF444746),
    shadow: Color(0xFF000000),
    scrim: Color(0xFF000000),
    inverseSurface: Color(0xFFE3E3E3),
    onInverseSurface: Color(0xFF303030),
    inversePrimary: Color(0xFF0B57D0),
    surfaceTint: Color(0xFFA8C7FA),
  );
}

/// Kit roles Flutter's ColorScheme has deprecated. surfaceVariant can differ
/// from surfaceContainerHighest in a kit; this keeps the kit's value.
@immutable
class CafeOpsSchemeExtras {
  const CafeOpsSchemeExtras({
    required this.background,
    required this.onBackground,
    required this.surfaceVariant,
  });

  final Color background;
  final Color onBackground;
  final Color surfaceVariant;

  static const light = CafeOpsSchemeExtras(
    background: Color(0xFFFFFFFF),
    onBackground: Color(0xFF1F1F1F),
    surfaceVariant: Color(0xFFE1E3E1),
  );

  static const dark = CafeOpsSchemeExtras(
    background: Color(0xFF131314),
    onBackground: Color(0xFFE3E3E3),
    surfaceVariant: Color(0xFF444746),
  );
}

/// State layers — each role pre-mixed at the kit's state-layer opacity.
/// Flutter's own widgets draw state layers themselves; these are for custom ones.
@immutable
class CafeOpsStateLayers {
  const CafeOpsStateLayers({
    required this.outlineVariant16,
    required this.outlineVariant10,
    required this.surfaceTint16,
    required this.primaryContainer16,
    required this.surfaceTint10,
    required this.inverseOnSurface16,
    required this.inverseSurface16,
    required this.surfaceContainerLowest8,
    required this.surfaceContainerLow16,
    required this.surfaceContainerLow10,
    required this.surfaceContainer8,
    required this.primaryContainer10,
    required this.surfaceContainerHigh10,
    required this.surfaceContainerHigh8,
    required this.surfaceContainerHighest16,
    required this.surfaceContainerHighest10,
    required this.outline10,
    required this.inverseOnSurface10,
    required this.surfaceContainerHighest8,
    required this.onSurfaceVariant10,
    required this.onSurfaceVariant8,
    required this.surfaceVariant8,
    required this.onSurface16,
    required this.onSurface8,
    required this.surface16,
    required this.surfaceContainerLowest16,
    required this.surface8,
    required this.onSecondaryFixed16,
    required this.onErrorContainer8,
    required this.errorContainer16,
    required this.secondaryContainer10,
    required this.surfaceBright10,
    required this.errorContainer10,
    required this.onSecondaryContainer8,
    required this.errorContainer8,
    required this.onError16,
    required this.onError10,
    required this.outlineVariant8,
    required this.primaryFixed10,
    required this.error8,
    required this.surfaceContainerLowest10,
    required this.onPrimary10,
    required this.onSecondaryFixed8,
    required this.onTertiary16,
    required this.onTertiaryFixed16,
    required this.onPrimary8,
    required this.onTertiaryContainer16,
    required this.inverseOnSurface8,
    required this.secondaryFixed10,
    required this.tertiaryContainer16,
    required this.primaryFixedDim16,
    required this.onTertiary10,
    required this.onTertiary8,
    required this.surfaceContainer10,
    required this.onSecondaryFixedVariant16,
    required this.tertiaryFixed8,
    required this.onBackground8,
    required this.onTertiaryContainer10,
    required this.tertiary16,
    required this.onSurface12,
    required this.onSecondaryContainer10,
    required this.inversePrimary8,
    required this.secondaryContainer8,
    required this.primaryContainer8,
    required this.primary10,
    required this.shadow8,
    required this.primary16,
    required this.surfaceContainerLow8,
    required this.onSecondary16,
    required this.surfaceVariant16,
    required this.onSecondary10,
    required this.onSurface10,
    required this.onSecondary8,
    required this.surfaceContainer16,
    required this.onSecondaryFixed10,
    required this.secondary16,
    required this.outline8,
    required this.tertiary10,
    required this.shadow10,
    required this.scrim16,
    required this.error10,
    required this.scrim8,
    required this.surfaceDim16,
    required this.inverseSurface10,
    required this.surfaceDim10,
    required this.onErrorContainer10,
    required this.secondary10,
    required this.tertiaryContainer8,
    required this.surfaceBright8,
    required this.secondaryContainer16,
    required this.onBackground10,
    required this.tertiaryFixedDim8,
    required this.background16,
    required this.background10,
    required this.secondary8,
    required this.onTertiaryFixed10,
    required this.onPrimaryFixed8,
    required this.tertiaryFixed16,
    required this.tertiaryFixed10,
    required this.inversePrimary10,
    required this.primaryFixedDim8,
    required this.onSecondaryFixedVariant10,
    required this.onErrorContainer16,
    required this.onBackground16,
    required this.onSecondaryFixedVariant8,
    required this.secondaryFixedDim16,
    required this.tertiaryFixedDim16,
    required this.secondaryFixedDim8,
    required this.tertiaryFixedDim10,
    required this.outline16,
    required this.surfaceVariant10,
    required this.inversePrimary16,
    required this.scrim10,
    required this.onTertiaryFixedVariant16,
    required this.primaryFixed16,
    required this.background8,
    required this.tertiaryContainer10,
    required this.surface10,
    required this.shadow16,
    required this.onPrimaryContainer16,
    required this.secondaryFixed16,
    required this.error16,
    required this.primaryFixed8,
    required this.onTertiaryContainer8,
    required this.inverseSurface8,
    required this.secondaryFixedDim10,
    required this.onSurface38,
    required this.onPrimaryContainer8,
    required this.tertiary8,
    required this.secondaryFixed8,
    required this.onError8,
    required this.onPrimaryContainer10,
    required this.surfaceTint8,
    required this.surfaceContainerHigh16,
    required this.onPrimaryFixedVariant10,
    required this.onPrimaryFixedVariant8,
    required this.primaryFixedDim10,
    required this.onPrimaryFixedVariant16,
    required this.primary8,
    required this.onPrimary16,
    required this.surfaceDim8,
    required this.onSurfaceVariant16,
    required this.onPrimaryFixed16,
    required this.onPrimaryFixed10,
    required this.surfaceBright16,
    required this.onTertiaryFixed8,
    required this.onSecondaryContainer16,
    required this.onTertiaryFixedVariant8,
    required this.onTertiaryFixedVariant10,
  });

  final Color outlineVariant16;
  final Color outlineVariant10;
  final Color surfaceTint16;
  final Color primaryContainer16;
  final Color surfaceTint10;
  final Color inverseOnSurface16;
  final Color inverseSurface16;
  final Color surfaceContainerLowest8;
  final Color surfaceContainerLow16;
  final Color surfaceContainerLow10;
  final Color surfaceContainer8;
  final Color primaryContainer10;
  final Color surfaceContainerHigh10;
  final Color surfaceContainerHigh8;
  final Color surfaceContainerHighest16;
  final Color surfaceContainerHighest10;
  final Color outline10;
  final Color inverseOnSurface10;
  final Color surfaceContainerHighest8;
  final Color onSurfaceVariant10;
  final Color onSurfaceVariant8;
  final Color surfaceVariant8;
  final Color onSurface16;
  final Color onSurface8;
  final Color surface16;
  final Color surfaceContainerLowest16;
  final Color surface8;
  final Color onSecondaryFixed16;
  final Color onErrorContainer8;
  final Color errorContainer16;
  final Color secondaryContainer10;
  final Color surfaceBright10;
  final Color errorContainer10;
  final Color onSecondaryContainer8;
  final Color errorContainer8;
  final Color onError16;
  final Color onError10;
  final Color outlineVariant8;
  final Color primaryFixed10;
  final Color error8;
  final Color surfaceContainerLowest10;
  final Color onPrimary10;
  final Color onSecondaryFixed8;
  final Color onTertiary16;
  final Color onTertiaryFixed16;
  final Color onPrimary8;
  final Color onTertiaryContainer16;
  final Color inverseOnSurface8;
  final Color secondaryFixed10;
  final Color tertiaryContainer16;
  final Color primaryFixedDim16;
  final Color onTertiary10;
  final Color onTertiary8;
  final Color surfaceContainer10;
  final Color onSecondaryFixedVariant16;
  final Color tertiaryFixed8;
  final Color onBackground8;
  final Color onTertiaryContainer10;
  final Color tertiary16;
  final Color onSurface12;
  final Color onSecondaryContainer10;
  final Color inversePrimary8;
  final Color secondaryContainer8;
  final Color primaryContainer8;
  final Color primary10;
  final Color shadow8;
  final Color primary16;
  final Color surfaceContainerLow8;
  final Color onSecondary16;
  final Color surfaceVariant16;
  final Color onSecondary10;
  final Color onSurface10;
  final Color onSecondary8;
  final Color surfaceContainer16;
  final Color onSecondaryFixed10;
  final Color secondary16;
  final Color outline8;
  final Color tertiary10;
  final Color shadow10;
  final Color scrim16;
  final Color error10;
  final Color scrim8;
  final Color surfaceDim16;
  final Color inverseSurface10;
  final Color surfaceDim10;
  final Color onErrorContainer10;
  final Color secondary10;
  final Color tertiaryContainer8;
  final Color surfaceBright8;
  final Color secondaryContainer16;
  final Color onBackground10;
  final Color tertiaryFixedDim8;
  final Color background16;
  final Color background10;
  final Color secondary8;
  final Color onTertiaryFixed10;
  final Color onPrimaryFixed8;
  final Color tertiaryFixed16;
  final Color tertiaryFixed10;
  final Color inversePrimary10;
  final Color primaryFixedDim8;
  final Color onSecondaryFixedVariant10;
  final Color onErrorContainer16;
  final Color onBackground16;
  final Color onSecondaryFixedVariant8;
  final Color secondaryFixedDim16;
  final Color tertiaryFixedDim16;
  final Color secondaryFixedDim8;
  final Color tertiaryFixedDim10;
  final Color outline16;
  final Color surfaceVariant10;
  final Color inversePrimary16;
  final Color scrim10;
  final Color onTertiaryFixedVariant16;
  final Color primaryFixed16;
  final Color background8;
  final Color tertiaryContainer10;
  final Color surface10;
  final Color shadow16;
  final Color onPrimaryContainer16;
  final Color secondaryFixed16;
  final Color error16;
  final Color primaryFixed8;
  final Color onTertiaryContainer8;
  final Color inverseSurface8;
  final Color secondaryFixedDim10;
  final Color onSurface38;
  final Color onPrimaryContainer8;
  final Color tertiary8;
  final Color secondaryFixed8;
  final Color onError8;
  final Color onPrimaryContainer10;
  final Color surfaceTint8;
  final Color surfaceContainerHigh16;
  final Color onPrimaryFixedVariant10;
  final Color onPrimaryFixedVariant8;
  final Color primaryFixedDim10;
  final Color onPrimaryFixedVariant16;
  final Color primary8;
  final Color onPrimary16;
  final Color surfaceDim8;
  final Color onSurfaceVariant16;
  final Color onPrimaryFixed16;
  final Color onPrimaryFixed10;
  final Color surfaceBright16;
  final Color onTertiaryFixed8;
  final Color onSecondaryContainer16;
  final Color onTertiaryFixedVariant8;
  final Color onTertiaryFixedVariant10;

  static const light = CafeOpsStateLayers(
    outlineVariant16: Color(0x29C4C7C5),
    outlineVariant10: Color(0x1AC4C7C5),
    surfaceTint16: Color(0x296991D6),
    primaryContainer16: Color(0x29D3E3FD),
    surfaceTint10: Color(0x1A6991D6),
    inverseOnSurface16: Color(0x29F2F2F2),
    inverseSurface16: Color(0x29303030),
    surfaceContainerLowest8: Color(0x14FFFFFF),
    surfaceContainerLow16: Color(0x29F8FAFD),
    surfaceContainerLow10: Color(0x1AF8FAFD),
    surfaceContainer8: Color(0x14F0F4F9),
    primaryContainer10: Color(0x1AD3E3FD),
    surfaceContainerHigh10: Color(0x1AE9EEF6),
    surfaceContainerHigh8: Color(0x14E9EEF6),
    surfaceContainerHighest16: Color(0x29DDE3EA),
    surfaceContainerHighest10: Color(0x1ADDE3EA),
    outline10: Color(0x1A747775),
    inverseOnSurface10: Color(0x1AF2F2F2),
    surfaceContainerHighest8: Color(0x14DDE3EA),
    onSurfaceVariant10: Color(0x1A444746),
    onSurfaceVariant8: Color(0x14444746),
    surfaceVariant8: Color(0x14E1E3E1),
    onSurface16: Color(0x291F1F1F),
    onSurface8: Color(0x141F1F1F),
    surface16: Color(0x29FFFFFF),
    surfaceContainerLowest16: Color(0x29FFFFFF),
    surface8: Color(0x14FFFFFF),
    onSecondaryFixed16: Color(0x29001D35),
    onErrorContainer8: Color(0x148C1D18),
    errorContainer16: Color(0x29F9DEDC),
    secondaryContainer10: Color(0x1AC2E7FF),
    surfaceBright10: Color(0x1AFFFFFF),
    errorContainer10: Color(0x1AF9DEDC),
    onSecondaryContainer8: Color(0x14004A77),
    errorContainer8: Color(0x14F9DEDC),
    onError16: Color(0x29FFFFFF),
    onError10: Color(0x1AFFFFFF),
    outlineVariant8: Color(0x14C4C7C5),
    primaryFixed10: Color(0x1AD3E3FD),
    error8: Color(0x14B3261E),
    surfaceContainerLowest10: Color(0x1AFFFFFF),
    onPrimary10: Color(0x1AFFFFFF),
    onSecondaryFixed8: Color(0x14001D35),
    onTertiary16: Color(0x29FFFFFF),
    onTertiaryFixed16: Color(0x29072711),
    onPrimary8: Color(0x14FFFFFF),
    onTertiaryContainer16: Color(0x290F5223),
    inverseOnSurface8: Color(0x14F2F2F2),
    secondaryFixed10: Color(0x1AC2E7FF),
    tertiaryContainer16: Color(0x29C4EED0),
    primaryFixedDim16: Color(0x29A8C7FA),
    onTertiary10: Color(0x1AFFFFFF),
    onTertiary8: Color(0x14FFFFFF),
    surfaceContainer10: Color(0x1AF0F4F9),
    onSecondaryFixedVariant16: Color(0x29004A77),
    tertiaryFixed8: Color(0x14C4EED0),
    onBackground8: Color(0x141F1F1F),
    onTertiaryContainer10: Color(0x1A0F5223),
    tertiary16: Color(0x29146C2E),
    onSurface12: Color(0x1F1F1F1F),
    onSecondaryContainer10: Color(0x1A004A77),
    inversePrimary8: Color(0x14A8C7FA),
    secondaryContainer8: Color(0x14C2E7FF),
    primaryContainer8: Color(0x14D3E3FD),
    primary10: Color(0x1A0B57D0),
    shadow8: Color(0x14000000),
    primary16: Color(0x290B57D0),
    surfaceContainerLow8: Color(0x14F8FAFD),
    onSecondary16: Color(0x29FFFFFF),
    surfaceVariant16: Color(0x29E1E3E1),
    onSecondary10: Color(0x1AFFFFFF),
    onSurface10: Color(0x1A1F1F1F),
    onSecondary8: Color(0x14FFFFFF),
    surfaceContainer16: Color(0x29F0F4F9),
    onSecondaryFixed10: Color(0x1A001D35),
    secondary16: Color(0x2900639B),
    outline8: Color(0x14747775),
    tertiary10: Color(0x1A146C2E),
    shadow10: Color(0x1A000000),
    scrim16: Color(0x29000000),
    error10: Color(0x1AB3261E),
    scrim8: Color(0x14000000),
    surfaceDim16: Color(0x29D3DBE5),
    inverseSurface10: Color(0x1A303030),
    surfaceDim10: Color(0x1AD3DBE5),
    onErrorContainer10: Color(0x1A8C1D18),
    secondary10: Color(0x1A00639B),
    tertiaryContainer8: Color(0x14C4EED0),
    surfaceBright8: Color(0x14FFFFFF),
    secondaryContainer16: Color(0x29C2E7FF),
    onBackground10: Color(0x1A1F1F1F),
    tertiaryFixedDim8: Color(0x146DD58C),
    background16: Color(0x29FFFFFF),
    background10: Color(0x1AFFFFFF),
    secondary8: Color(0x1400639B),
    onTertiaryFixed10: Color(0x1A072711),
    onPrimaryFixed8: Color(0x14041E49),
    tertiaryFixed16: Color(0x29C4EED0),
    tertiaryFixed10: Color(0x1AC4EED0),
    inversePrimary10: Color(0x1AA8C7FA),
    primaryFixedDim8: Color(0x14A8C7FA),
    onSecondaryFixedVariant10: Color(0x1A004A77),
    onErrorContainer16: Color(0x298C1D18),
    onBackground16: Color(0x291F1F1F),
    onSecondaryFixedVariant8: Color(0x14004A77),
    secondaryFixedDim16: Color(0x297FCFFF),
    tertiaryFixedDim16: Color(0x296DD58C),
    secondaryFixedDim8: Color(0x147FCFFF),
    tertiaryFixedDim10: Color(0x1A6DD58C),
    outline16: Color(0x29747775),
    surfaceVariant10: Color(0x1AE1E3E1),
    inversePrimary16: Color(0x29A8C7FA),
    scrim10: Color(0x1A000000),
    onTertiaryFixedVariant16: Color(0x290F5223),
    primaryFixed16: Color(0x29D3E3FD),
    background8: Color(0x14FFFFFF),
    tertiaryContainer10: Color(0x1AC4EED0),
    surface10: Color(0x1AFFFFFF),
    shadow16: Color(0x29000000),
    onPrimaryContainer16: Color(0x290842A0),
    secondaryFixed16: Color(0x29C2E7FF),
    error16: Color(0x29B3261E),
    primaryFixed8: Color(0x14D3E3FD),
    onTertiaryContainer8: Color(0x140F5223),
    inverseSurface8: Color(0x14303030),
    secondaryFixedDim10: Color(0x1A7FCFFF),
    onSurface38: Color(0x611F1F1F),
    onPrimaryContainer8: Color(0x140842A0),
    tertiary8: Color(0x14146C2E),
    secondaryFixed8: Color(0x14C2E7FF),
    onError8: Color(0x14FFFFFF),
    onPrimaryContainer10: Color(0x1A0842A0),
    surfaceTint8: Color(0x146991D6),
    surfaceContainerHigh16: Color(0x29E9EEF6),
    onPrimaryFixedVariant10: Color(0x1A0842A0),
    onPrimaryFixedVariant8: Color(0x140842A0),
    primaryFixedDim10: Color(0x1AA8C7FA),
    onPrimaryFixedVariant16: Color(0x290842A0),
    primary8: Color(0x140B57D0),
    onPrimary16: Color(0x29FFFFFF),
    surfaceDim8: Color(0x14D3DBE5),
    onSurfaceVariant16: Color(0x29444746),
    onPrimaryFixed16: Color(0x29041E49),
    onPrimaryFixed10: Color(0x1A041E49),
    surfaceBright16: Color(0x29FFFFFF),
    onTertiaryFixed8: Color(0x14072711),
    onSecondaryContainer16: Color(0x29004A77),
    onTertiaryFixedVariant8: Color(0x140F5223),
    onTertiaryFixedVariant10: Color(0x1A0F5223),
  );

  static const dark = CafeOpsStateLayers(
    outlineVariant16: Color(0x29444746),
    outlineVariant10: Color(0x1A444746),
    surfaceTint16: Color(0x29D1E1FF),
    primaryContainer16: Color(0x290842A0),
    surfaceTint10: Color(0x1AD1E1FF),
    inverseOnSurface16: Color(0x29303030),
    inverseSurface16: Color(0x29E3E3E3),
    surfaceContainerLowest8: Color(0x140E0E0E),
    surfaceContainerLow16: Color(0x291B1B1B),
    surfaceContainerLow10: Color(0x1A1B1B1B),
    surfaceContainer8: Color(0x141E1F20),
    primaryContainer10: Color(0x1A0842A0),
    surfaceContainerHigh10: Color(0x1A282A2C),
    surfaceContainerHigh8: Color(0x14282A2C),
    surfaceContainerHighest16: Color(0x29333537),
    surfaceContainerHighest10: Color(0x1A333537),
    outline10: Color(0x1A8E918F),
    inverseOnSurface10: Color(0x1A303030),
    surfaceContainerHighest8: Color(0x14333537),
    onSurfaceVariant10: Color(0x1AC4C7C5),
    onSurfaceVariant8: Color(0x14C4C7C5),
    surfaceVariant8: Color(0x14444746),
    onSurface16: Color(0x29E3E3E3),
    onSurface8: Color(0x14E3E3E3),
    surface16: Color(0x29131314),
    surfaceContainerLowest16: Color(0x290E0E0E),
    surface8: Color(0x14131314),
    onSecondaryFixed16: Color(0x29001D35),
    onErrorContainer8: Color(0x14F9DEDC),
    errorContainer16: Color(0x298C1D18),
    secondaryContainer10: Color(0x1A004A77),
    surfaceBright10: Color(0x1A37393B),
    errorContainer10: Color(0x1A8C1D18),
    onSecondaryContainer8: Color(0x14C2E7FF),
    errorContainer8: Color(0x148C1D18),
    onError16: Color(0x29601410),
    onError10: Color(0x1A601410),
    outlineVariant8: Color(0x14444746),
    primaryFixed10: Color(0x1AD3E3FD),
    error8: Color(0x14F2B8B5),
    surfaceContainerLowest10: Color(0x1A0E0E0E),
    onPrimary10: Color(0x1A062E6F),
    onSecondaryFixed8: Color(0x14001D35),
    onTertiary16: Color(0x290A3818),
    onTertiaryFixed16: Color(0x29072711),
    onPrimary8: Color(0x14062E6F),
    onTertiaryContainer16: Color(0x29C4EED0),
    inverseOnSurface8: Color(0x14303030),
    secondaryFixed10: Color(0x1AC2E7FF),
    tertiaryContainer16: Color(0x290F5223),
    primaryFixedDim16: Color(0x29A8C7FA),
    onTertiary10: Color(0x1A0A3818),
    onTertiary8: Color(0x140A3818),
    surfaceContainer10: Color(0x1A1E1F20),
    onSecondaryFixedVariant16: Color(0x29004A77),
    tertiaryFixed8: Color(0x14C4EED0),
    onBackground8: Color(0x14E3E3E3),
    onTertiaryContainer10: Color(0x1AC4EED0),
    tertiary16: Color(0x296DD58C),
    onSurface12: Color(0x1FE3E3E3),
    onSecondaryContainer10: Color(0x1AC2E7FF),
    inversePrimary8: Color(0x140B57D0),
    secondaryContainer8: Color(0x14004A77),
    primaryContainer8: Color(0x140842A0),
    primary10: Color(0x1AA8C7FA),
    shadow8: Color(0x14000000),
    primary16: Color(0x29A8C7FA),
    surfaceContainerLow8: Color(0x141B1B1B),
    onSecondary16: Color(0x29003355),
    surfaceVariant16: Color(0x29444746),
    onSecondary10: Color(0x1A003355),
    onSurface10: Color(0x1AE3E3E3),
    onSecondary8: Color(0x14003355),
    surfaceContainer16: Color(0x291E1F20),
    onSecondaryFixed10: Color(0x1A001D35),
    secondary16: Color(0x297FCFFF),
    outline8: Color(0x148E918F),
    tertiary10: Color(0x1A6DD58C),
    shadow10: Color(0x1A000000),
    scrim16: Color(0x29000000),
    error10: Color(0x1AF2B8B5),
    scrim8: Color(0x14000000),
    surfaceDim16: Color(0x29131314),
    inverseSurface10: Color(0x1AE3E3E3),
    surfaceDim10: Color(0x1A131314),
    onErrorContainer10: Color(0x1AF9DEDC),
    secondary10: Color(0x1A7FCFFF),
    tertiaryContainer8: Color(0x140F5223),
    surfaceBright8: Color(0x1437393B),
    secondaryContainer16: Color(0x29004A77),
    onBackground10: Color(0x1AE3E3E3),
    tertiaryFixedDim8: Color(0x146DD58C),
    background16: Color(0x29131314),
    background10: Color(0x1A131314),
    secondary8: Color(0x147FCFFF),
    onTertiaryFixed10: Color(0x1A072711),
    onPrimaryFixed8: Color(0x14041E49),
    tertiaryFixed16: Color(0x29C4EED0),
    tertiaryFixed10: Color(0x1AC4EED0),
    inversePrimary10: Color(0x1A0B57D0),
    primaryFixedDim8: Color(0x14A8C7FA),
    onSecondaryFixedVariant10: Color(0x1A004A77),
    onErrorContainer16: Color(0x29F9DEDC),
    onBackground16: Color(0x29E3E3E3),
    onSecondaryFixedVariant8: Color(0x14004A77),
    secondaryFixedDim16: Color(0x297FCFFF),
    tertiaryFixedDim16: Color(0x296DD58C),
    secondaryFixedDim8: Color(0x147FCFFF),
    tertiaryFixedDim10: Color(0x1A6DD58C),
    outline16: Color(0x298E918F),
    surfaceVariant10: Color(0x1A444746),
    inversePrimary16: Color(0x290B57D0),
    scrim10: Color(0x1A000000),
    onTertiaryFixedVariant16: Color(0x290F5223),
    primaryFixed16: Color(0x29D3E3FD),
    background8: Color(0x14131314),
    tertiaryContainer10: Color(0x1A0F5223),
    surface10: Color(0x1A131314),
    shadow16: Color(0x29000000),
    onPrimaryContainer16: Color(0x29D3E3FD),
    secondaryFixed16: Color(0x29C2E7FF),
    error16: Color(0x29F2B8B5),
    primaryFixed8: Color(0x14D3E3FD),
    onTertiaryContainer8: Color(0x14C4EED0),
    inverseSurface8: Color(0x14E3E3E3),
    secondaryFixedDim10: Color(0x1A7FCFFF),
    onSurface38: Color(0x61E3E3E3),
    onPrimaryContainer8: Color(0x14D3E3FD),
    tertiary8: Color(0x146DD58C),
    secondaryFixed8: Color(0x14C2E7FF),
    onError8: Color(0x14601410),
    onPrimaryContainer10: Color(0x1AD3E3FD),
    surfaceTint8: Color(0x14D1E1FF),
    surfaceContainerHigh16: Color(0x29282A2C),
    onPrimaryFixedVariant10: Color(0x1A0842A0),
    onPrimaryFixedVariant8: Color(0x140842A0),
    primaryFixedDim10: Color(0x1AA8C7FA),
    onPrimaryFixedVariant16: Color(0x290842A0),
    primary8: Color(0x14A8C7FA),
    onPrimary16: Color(0x29062E6F),
    surfaceDim8: Color(0x14131314),
    onSurfaceVariant16: Color(0x29C4C7C5),
    onPrimaryFixed16: Color(0x29041E49),
    onPrimaryFixed10: Color(0x1A041E49),
    surfaceBright16: Color(0x2937393B),
    onTertiaryFixed8: Color(0x14072711),
    onSecondaryContainer16: Color(0x29C2E7FF),
    onTertiaryFixedVariant8: Color(0x140F5223),
    onTertiaryFixedVariant10: Color(0x1A0F5223),
  );
}

/// Tonal palettes behind the scheme.
abstract final class CafeOpsPalette {
  static const primary100 = Color(0xFFFFFFFF);
  static const primary99 = Color(0xFFFAFBFF);
  static const primary98 = Color(0xFFF7F9FF);
  static const primary95 = Color(0xFFECF3FE);
  static const primary90 = Color(0xFFD3E3FD);
  static const primary80 = Color(0xFFA8C7FA);
  static const primary70 = Color(0xFF7CACF8);
  static const primary60 = Color(0xFF4C8DF6);
  static const primary50 = Color(0xFF1B6EF3);
  static const primary40 = Color(0xFF0B57D0);
  static const primary30 = Color(0xFF0842A0);
  static const primary20 = Color(0xFF062E6F);
  static const primary10 = Color(0xFF041E49);
  static const primary0 = Color(0xFF000000);
  static const secondary100 = Color(0xFFFFFFFF);
  static const secondary99 = Color(0xFFF7FCFF);
  static const secondary98 = Color(0xFFF4FAFF);
  static const secondary95 = Color(0xFFDFF3FF);
  static const secondary90 = Color(0xFFC2E7FF);
  static const secondary80 = Color(0xFF7FCFFF);
  static const secondary70 = Color(0xFF5AB3F0);
  static const secondary60 = Color(0xFF3998D3);
  static const secondary50 = Color(0xFF047DB7);
  static const secondary40 = Color(0xFF00639B);
  static const secondary30 = Color(0xFF004A77);
  static const secondary20 = Color(0xFF003355);
  static const secondary10 = Color(0xFF001D35);
  static const secondary0 = Color(0xFF000000);
  static const tertiary100 = Color(0xFFFFFFFF);
  static const tertiary99 = Color(0xFFF2FFEE);
  static const tertiary98 = Color(0xFFECFEF2);
  static const tertiary95 = Color(0xFFE7F8ED);
  static const tertiary90 = Color(0xFFC4EED0);
  static const tertiary80 = Color(0xFF6DD58C);
  static const tertiary70 = Color(0xFF37BE5F);
  static const tertiary60 = Color(0xFF1EA446);
  static const tertiary50 = Color(0xFF198639);
  static const tertiary40 = Color(0xFF146C2E);
  static const tertiary30 = Color(0xFF0F5223);
  static const tertiary20 = Color(0xFF0A3818);
  static const tertiary10 = Color(0xFF072711);
  static const tertiary0 = Color(0xFF000000);
  static const error100 = Color(0xFFFFFFFF);
  static const error99 = Color(0xFFFFFBF9);
  static const error98 = Color(0xFFFFF8F7);
  static const error95 = Color(0xFFFCEEEE);
  static const error90 = Color(0xFFF9DEDC);
  static const error80 = Color(0xFFF2B8B5);
  static const error70 = Color(0xFFEC928E);
  static const error60 = Color(0xFFE46962);
  static const error50 = Color(0xFFDC362E);
  static const error40 = Color(0xFFB3261E);
  static const error30 = Color(0xFF8C1D18);
  static const error20 = Color(0xFF601410);
  static const error10 = Color(0xFF410E0B);
  static const error0 = Color(0xFF000000);
  static const neutral100 = Color(0xFFFFFFFF);
  static const neutral99 = Color(0xFFFDFCFB);
  static const neutral98 = Color(0xFFFAF9F8);
  static const neutral96 = Color(0xFFF4F3F2);
  static const neutral95 = Color(0xFFF2F2F2);
  static const neutral94 = Color(0xFFEFEDED);
  static const neutral92 = Color(0xFFE9E8E8);
  static const neutral90 = Color(0xFFE3E3E3);
  static const neutral87 = Color(0xFFDADADA);
  static const neutral80 = Color(0xFFC7C7C7);
  static const neutral70 = Color(0xFFABABAB);
  static const neutral60 = Color(0xFF8F8F8F);
  static const neutral50 = Color(0xFF757575);
  static const neutral40 = Color(0xFF5E5E5E);
  static const neutral30 = Color(0xFF474747);
  static const neutral24 = Color(0xFF393939);
  static const neutral22 = Color(0xFF343535);
  static const neutral20 = Color(0xFF303030);
  static const neutral17 = Color(0xFF2A2A2A);
  static const neutral12 = Color(0xFF1F2020);
  static const neutral10 = Color(0xFF1F1F1F);
  static const neutral6 = Color(0xFF131314);
  static const neutral4 = Color(0xFF0E0E0F);
  static const neutral0 = Color(0xFF000000);
  static const neutralVariant100 = Color(0xFFFFFFFF);
  static const neutralVariant99 = Color(0xFFFAFDFB);
  static const neutralVariant98 = Color(0xFFF7FAF7);
  static const neutralVariant95 = Color(0xFFEFF2EF);
  static const neutralVariant90 = Color(0xFFE1E3E1);
  static const neutralVariant80 = Color(0xFFC4C7C5);
  static const neutralVariant70 = Color(0xFFA9ACAA);
  static const neutralVariant60 = Color(0xFF8E918F);
  static const neutralVariant50 = Color(0xFF747775);
  static const neutralVariant40 = Color(0xFF5C5F5E);
  static const neutralVariant30 = Color(0xFF444746);
  static const neutralVariant20 = Color(0xFF2D312F);
  static const neutralVariant10 = Color(0xFF191D1C);
  static const neutralVariant0 = Color(0xFF000000);
}

/// Static palettes: fixed hues that don't follow the theme.
abstract final class CafeOpsStaticPalette {
  static const red100 = Color(0xFFFFFFFF);
  static const red98 = Color(0xFFFFF8F8);
  static const red95 = Color(0xFFFFECEE);
  static const red90 = Color(0xFFFFDADC);
  static const red80 = Color(0xFFFFB3AE);
  static const red70 = Color(0xFFFF8983);
  static const red60 = Color(0xFFF55E57);
  static const red50 = Color(0xFFDB372D);
  static const red40 = Color(0xFFB3251E);
  static const red30 = Color(0xFF8A1A16);
  static const red20 = Color(0xFF60150F);
  static const red10 = Color(0xFF3A0907);
  static const red0 = Color(0xFF000000);
  static const orange100 = Color(0xFFFFFFFF);
  static const orange98 = Color(0xFFFFF8F4);
  static const orange95 = Color(0xFFFFEDE1);
  static const orange90 = Color(0xFFFFDCC3);
  static const orange80 = Color(0xFFFFB683);
  static const orange70 = Color(0xFFFF8D41);
  static const orange60 = Color(0xFFE86E00);
  static const orange50 = Color(0xFFC05A01);
  static const orange40 = Color(0xFF9A4600);
  static const orange30 = Color(0xFF753403);
  static const orange20 = Color(0xFF522302);
  static const orange10 = Color(0xFF321200);
  static const orange0 = Color(0xFF000000);
  static const pink100 = Color(0xFFFFFFFF);
  static const pink98 = Color(0xFFFFF7FC);
  static const pink95 = Color(0xFFFFECF6);
  static const pink90 = Color(0xFFFFD8EF);
  static const pink80 = Color(0xFFFFAEE4);
  static const pink70 = Color(0xFFFF7DD2);
  static const pink60 = Color(0xFFF94AAB);
  static const pink50 = Color(0xFFDC258D);
  static const pink40 = Color(0xFFB60D6E);
  static const pink30 = Color(0xFF8D0053);
  static const pink20 = Color(0xFF620438);
  static const pink10 = Color(0xFF3D0023);
  static const pink0 = Color(0xFF000000);
  static const greyVariant100 = Color(0xFFFFFFFF);
  static const greyVariant98 = Color(0xFFF7FAF7);
  static const greyVariant95 = Color(0xFFEFF2EF);
  static const greyVariant90 = Color(0xFFE1E3E1);
  static const greyVariant80 = Color(0xFFC4C7C5);
  static const greyVariant70 = Color(0xFFA9ACAA);
  static const greyVariant60 = Color(0xFF8E918F);
  static const greyVariant50 = Color(0xFF747775);
  static const greyVariant40 = Color(0xFF5C5F5E);
  static const greyVariant30 = Color(0xFF444746);
  static const greyVariant20 = Color(0xFF2D312F);
  static const greyVariant10 = Color(0xFF191D1C);
  static const greyVariant0 = Color(0xFF000000);
  static const green100 = Color(0xFFFFFFFF);
  static const green98 = Color(0xFFF2FCEF);
  static const green95 = Color(0xFFDDF8D8);
  static const green90 = Color(0xFFBEEFBB);
  static const green80 = Color(0xFF80DA88);
  static const green70 = Color(0xFF44C265);
  static const green60 = Color(0xFF1AA64A);
  static const green50 = Color(0xFF128937);
  static const green40 = Color(0xFF006C35);
  static const green30 = Color(0xFF00522C);
  static const green20 = Color(0xFF00381F);
  static const green10 = Color(0xFF002110);
  static const green0 = Color(0xFF000000);
  static const grey100 = Color(0xFFFFFFFF);
  static const grey98 = Color(0xFFF9F9F9);
  static const grey95 = Color(0xFFF2F2F2);
  static const grey90 = Color(0xFFE3E3E3);
  static const grey80 = Color(0xFFC7C7C7);
  static const grey70 = Color(0xFFABABAB);
  static const grey60 = Color(0xFF919191);
  static const grey50 = Color(0xFF777777);
  static const grey40 = Color(0xFF5E5E5E);
  static const grey30 = Color(0xFF474747);
  static const grey20 = Color(0xFF303030);
  static const grey10 = Color(0xFF1B1B1C);
  static const grey0 = Color(0xFF000000);
  static const cyan100 = Color(0xFFFFFFFF);
  static const cyan98 = Color(0xFFF0FBFF);
  static const cyan95 = Color(0xFFD8F6FF);
  static const cyan90 = Color(0xFFACEDFF);
  static const cyan80 = Color(0xFF60D5F3);
  static const cyan70 = Color(0xFF00BBDF);
  static const cyan60 = Color(0xFF009EBB);
  static const cyan50 = Color(0xFF00839B);
  static const cyan40 = Color(0xFF00687C);
  static const cyan30 = Color(0xFF004E5D);
  static const cyan20 = Color(0xFF003641);
  static const cyan10 = Color(0xFF001F26);
  static const cyan0 = Color(0xFF000000);
  static const blueVariant100 = Color(0xFFFFFFFF);
  static const blueVariant98 = Color(0xFFF4FAFF);
  static const blueVariant95 = Color(0xFFE0F4FF);
  static const blueVariant90 = Color(0xFFBDE9FF);
  static const blueVariant80 = Color(0xFF67D4FF);
  static const blueVariant70 = Color(0xFF00BBEA);
  static const blueVariant60 = Color(0xFF009DC9);
  static const blueVariant50 = Color(0xFF0081A8);
  static const blueVariant40 = Color(0xFF006788);
  static const blueVariant30 = Color(0xFF004D68);
  static const blueVariant20 = Color(0xFF003549);
  static const blueVariant10 = Color(0xFF001F2D);
  static const blueVariant0 = Color(0xFF000000);
  static const purple100 = Color(0xFFFFFFFF);
  static const purple98 = Color(0xFFFDF8FF);
  static const purple95 = Color(0xFFF7ECFE);
  static const purple90 = Color(0xFFEEDCFE);
  static const purple80 = Color(0xFFD9BAFD);
  static const purple70 = Color(0xFFC597FF);
  static const purple60 = Color(0xFFAD72FF);
  static const purple50 = Color(0xFF9254EA);
  static const purple40 = Color(0xFF7438D2);
  static const purple30 = Color(0xFF5629A4);
  static const purple20 = Color(0xFF400B84);
  static const purple10 = Color(0xFF280255);
  static const purple0 = Color(0xFF000000);
  static const yellow100 = Color(0xFFFFFFFF);
  static const yellow98 = Color(0xFFFFFADE);
  static const yellow95 = Color(0xFFFFF2B4);
  static const yellow90 = Color(0xFFFFE07C);
  static const yellow80 = Color(0xFFFCBD00);
  static const yellow70 = Color(0xFFEF9800);
  static const yellow60 = Color(0xFFD37B00);
  static const yellow50 = Color(0xFFB16300);
  static const yellow40 = Color(0xFF8F4E06);
  static const yellow30 = Color(0xFF6D3A01);
  static const yellow20 = Color(0xFF4D2600);
  static const yellow10 = Color(0xFF2F1400);
  static const yellow0 = Color(0xFF000000);
  static const blue100 = Color(0xFFFFFFFF);
  static const blue98 = Color(0xFFF5FAFF);
  static const blue95 = Color(0xFFE7F2FF);
  static const blue90 = Color(0xFFD0E4FF);
  static const blue80 = Color(0xFFA1C9FF);
  static const blue70 = Color(0xFF76ACFF);
  static const blue60 = Color(0xFF4E8FF8);
  static const blue50 = Color(0xFF3271EA);
  static const blue40 = Color(0xFF1157CE);
  static const blue30 = Color(0xFF04409F);
  static const blue20 = Color(0xFF012C6F);
  static const blue10 = Color(0xFF001944);
  static const blue0 = Color(0xFF000000);
  static const white = Color(0xFFFFFFFF);
  static const black = Color(0xFF000000);
}

/// The kit's text styles.
abstract final class CafeOpsTypography {
  /// The default typescale.
  static const baseline = TextTheme(
    displayLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 57.0)],
      fontSize: 57.0,
      height: 64 / 57,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    displayMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 45.0)],
      fontSize: 45.0,
      height: 52 / 45,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    displaySmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 36.0)],
      fontSize: 36.0,
      height: 44 / 36,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    headlineLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 32.0)],
      fontSize: 32.0,
      height: 40 / 32,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    headlineMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 28.0)],
      fontSize: 28.0,
      height: 36 / 28,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    headlineSmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 24.0)],
      fontSize: 24.0,
      height: 32 / 24,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    titleLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 22.0)],
      fontSize: 22.0,
      height: 28 / 22,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    titleMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 16.0)],
      fontSize: 16.0,
      height: 24 / 16,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    titleSmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 14.0)],
      fontSize: 14.0,
      height: 20 / 14,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    labelLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 14.0)],
      fontSize: 14.0,
      height: 20 / 14,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    labelMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 12.0)],
      fontSize: 12.0,
      height: 16 / 12,
      letterSpacing: 0.1,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    labelSmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 11.0)],
      fontSize: 11.0,
      height: 16 / 11,
      letterSpacing: 0.1,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    bodyLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 16.0)],
      fontSize: 16.0,
      height: 24 / 16,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    bodyMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 14.0)],
      fontSize: 14.0,
      height: 20 / 14,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    bodySmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 12.0)],
      fontSize: 12.0,
      height: 16 / 12,
      letterSpacing: 0.1,
      leadingDistribution: TextLeadingDistribution.even,
    ),
  );

  /// Emphasized styles.
  static const emphasized = TextTheme(
    displayLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 57.0)],
      fontSize: 57.0,
      height: 64 / 57,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    displayMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 45.0)],
      fontSize: 45.0,
      height: 52 / 45,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    displaySmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 36.0)],
      fontSize: 36.0,
      height: 44 / 36,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    headlineLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 32.0)],
      fontSize: 32.0,
      height: 40 / 32,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    headlineMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 28.0)],
      fontSize: 28.0,
      height: 36 / 28,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    headlineSmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 24.0)],
      fontSize: 24.0,
      height: 32 / 24,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    titleLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 22.0)],
      fontSize: 22.0,
      height: 28 / 22,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    titleMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w700,
      fontVariations: [FontVariation('wght', 700.0), FontVariation('opsz', 16.0)],
      fontSize: 16.0,
      height: 24 / 16,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    titleSmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w700,
      fontVariations: [FontVariation('wght', 700.0), FontVariation('opsz', 14.0)],
      fontSize: 14.0,
      height: 20 / 14,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    labelLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w700,
      fontVariations: [FontVariation('wght', 700.0), FontVariation('opsz', 14.0)],
      fontSize: 14.0,
      height: 20 / 14,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    labelMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w700,
      fontVariations: [FontVariation('wght', 700.0), FontVariation('opsz', 12.0)],
      fontSize: 12.0,
      height: 16 / 12,
      letterSpacing: 0.1,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    labelSmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w700,
      fontVariations: [FontVariation('wght', 700.0), FontVariation('opsz', 11.0)],
      fontSize: 11.0,
      height: 16 / 11,
      letterSpacing: 0.1,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    bodyLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 16.0)],
      fontSize: 16.0,
      height: 24 / 16,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    bodyMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 14.0)],
      fontSize: 14.0,
      height: 20 / 14,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    bodySmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Text
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 12.0)],
      fontSize: 12.0,
      height: 16 / 12,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
  );

  /// Variable-font typescale.
  static const variable = TextTheme(
    displayLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 57.0)],
      fontSize: 57.0,
      height: 64 / 57,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    displayMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 45.0)],
      fontSize: 45.0,
      height: 52 / 45,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    displaySmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 36.0)],
      fontSize: 36.0,
      height: 44 / 36,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    headlineLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 32.0)],
      fontSize: 32.0,
      height: 40 / 32,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    headlineMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 28.0)],
      fontSize: 28.0,
      height: 36 / 28,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    headlineSmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 24.0)],
      fontSize: 24.0,
      height: 32 / 24,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    titleLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 22.0)],
      fontSize: 22.0,
      height: 28 / 22,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    titleMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 16.0)],
      fontSize: 16.0,
      height: 24 / 16,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    titleSmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 14.0)],
      fontSize: 14.0,
      height: 20 / 14,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    labelLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 14.0)],
      fontSize: 14.0,
      height: 20 / 14,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    labelMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 12.0)],
      fontSize: 12.0,
      height: 16 / 12,
      letterSpacing: 0.1,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    labelSmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 11.0)],
      fontSize: 11.0,
      height: 16 / 11,
      letterSpacing: 0.1,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    bodyLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 16.0)],
      fontSize: 16.0,
      height: 24 / 16,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    bodyMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 14.0)],
      fontSize: 14.0,
      height: 20 / 14,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    bodySmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w400,
      fontVariations: [FontVariation('wght', 400.0), FontVariation('opsz', 12.0)],
      fontSize: 12.0,
      height: 16 / 12,
      letterSpacing: 0.1,
      leadingDistribution: TextLeadingDistribution.even,
    ),
  );

  /// Variable-font emphasized styles.
  static const variableEmphasized = TextTheme(
    displayLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 57.0), FontVariation('ROND', 100.0)],
      fontSize: 57.0,
      height: 64 / 57,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    displayMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 45.0), FontVariation('ROND', 100.0)],
      fontSize: 45.0,
      height: 52 / 45,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    displaySmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 36.0), FontVariation('ROND', 100.0)],
      fontSize: 36.0,
      height: 44 / 36,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    headlineLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 32.0), FontVariation('ROND', 100.0)],
      fontSize: 32.0,
      height: 40 / 32,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    headlineMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 28.0), FontVariation('ROND', 100.0)],
      fontSize: 28.0,
      height: 36 / 28,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    headlineSmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 24.0), FontVariation('ROND', 100.0)],
      fontSize: 24.0,
      height: 32 / 24,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    titleLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 22.0), FontVariation('ROND', 100.0)],
      fontSize: 22.0,
      height: 28 / 22,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    titleMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w600,
      fontVariations: [FontVariation('wght', 600.0), FontVariation('opsz', 16.0), FontVariation('ROND', 100.0)],
      fontSize: 16.0,
      height: 24 / 16,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    titleSmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w600,
      fontVariations: [FontVariation('wght', 600.0), FontVariation('opsz', 14.0), FontVariation('ROND', 100.0)],
      fontSize: 14.0,
      height: 20 / 14,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    labelLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w600,
      fontVariations: [FontVariation('wght', 600.0), FontVariation('opsz', 14.0), FontVariation('ROND', 100.0)],
      fontSize: 14.0,
      height: 20 / 14,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    labelMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w600,
      fontVariations: [FontVariation('wght', 600.0), FontVariation('opsz', 12.0), FontVariation('ROND', 100.0)],
      fontSize: 12.0,
      height: 16 / 12,
      letterSpacing: 0.1,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    labelSmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w600,
      fontVariations: [FontVariation('wght', 600.0), FontVariation('opsz', 11.0), FontVariation('ROND', 100.0)],
      fontSize: 11.0,
      height: 16 / 11,
      letterSpacing: 0.1,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    bodyLarge: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 16.0), FontVariation('ROND', 100.0)],
      fontSize: 16.0,
      height: 24 / 16,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    bodyMedium: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 14.0), FontVariation('ROND', 100.0)],
      fontSize: 14.0,
      height: 20 / 14,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
    bodySmall: TextStyle(
      fontFamily: _family, // Figma: Google Sans Flex
      fontWeight: FontWeight.w500,
      fontVariations: [FontVariation('wght', 500.0), FontVariation('opsz', 12.0), FontVariation('ROND', 100.0)],
      fontSize: 12.0,
      height: 16 / 12,
      letterSpacing: 0.0,
      leadingDistribution: TextLeadingDistribution.even,
    ),
  );
}

/// Elevation shadows, light theme.
abstract final class CafeOpsElevationLight {
  static const level1 = <BoxShadow>[
    BoxShadow(color: Color(0x26000000), offset: Offset(0.0, 1.0), blurRadius: 3.0, spreadRadius: 1.0),
    BoxShadow(color: Color(0x4D000000), offset: Offset(0.0, 1.0), blurRadius: 2.0, spreadRadius: 0.0),
  ];
  static const level2 = <BoxShadow>[
    BoxShadow(color: Color(0x26000000), offset: Offset(0.0, 2.0), blurRadius: 6.0, spreadRadius: 2.0),
    BoxShadow(color: Color(0x4D000000), offset: Offset(0.0, 1.0), blurRadius: 2.0, spreadRadius: 0.0),
  ];
  static const level3 = <BoxShadow>[
    BoxShadow(color: Color(0x4D000000), offset: Offset(0.0, 1.0), blurRadius: 3.0, spreadRadius: 0.0),
    BoxShadow(color: Color(0x26000000), offset: Offset(0.0, 4.0), blurRadius: 8.0, spreadRadius: 3.0),
  ];
  static const level4 = <BoxShadow>[
    BoxShadow(color: Color(0x4D000000), offset: Offset(0.0, 2.0), blurRadius: 3.0, spreadRadius: 0.0),
    BoxShadow(color: Color(0x26000000), offset: Offset(0.0, 6.0), blurRadius: 10.0, spreadRadius: 4.0),
  ];
  static const level5 = <BoxShadow>[
    BoxShadow(color: Color(0x4D000000), offset: Offset(0.0, 4.0), blurRadius: 4.0, spreadRadius: 0.0),
    BoxShadow(color: Color(0x26000000), offset: Offset(0.0, 8.0), blurRadius: 12.0, spreadRadius: 6.0),
  ];
}

/// Elevation shadows, dark theme.
abstract final class CafeOpsElevationDark {
  static const level1 = <BoxShadow>[
    BoxShadow(color: Color(0x4D000000), offset: Offset(0.0, 1.0), blurRadius: 2.0, spreadRadius: 0.0),
    BoxShadow(color: Color(0x26000000), offset: Offset(0.0, 1.0), blurRadius: 3.0, spreadRadius: 1.0),
  ];
  static const level2 = <BoxShadow>[
    BoxShadow(color: Color(0x4D000000), offset: Offset(0.0, 1.0), blurRadius: 2.0, spreadRadius: 0.0),
    BoxShadow(color: Color(0x26000000), offset: Offset(0.0, 2.0), blurRadius: 6.0, spreadRadius: 2.0),
  ];
  static const level3 = <BoxShadow>[
    BoxShadow(color: Color(0x4D000000), offset: Offset(0.0, 1.0), blurRadius: 3.0, spreadRadius: 0.0),
    BoxShadow(color: Color(0x26000000), offset: Offset(0.0, 4.0), blurRadius: 8.0, spreadRadius: 3.0),
  ];
  static const level4 = <BoxShadow>[
    BoxShadow(color: Color(0x4D000000), offset: Offset(0.0, 2.0), blurRadius: 3.0, spreadRadius: 0.0),
    BoxShadow(color: Color(0x26000000), offset: Offset(0.0, 6.0), blurRadius: 10.0, spreadRadius: 4.0),
  ];
  static const level5 = <BoxShadow>[
    BoxShadow(color: Color(0x4D000000), offset: Offset(0.0, 4.0), blurRadius: 4.0, spreadRadius: 0.0),
    BoxShadow(color: Color(0x26000000), offset: Offset(0.0, 8.0), blurRadius: 12.0, spreadRadius: 6.0),
  ];
}

/// Corner radii, in logical pixels.
abstract final class CafeOpsShape {
  static const fullyRounded = 100.0;
  static const extraLarge = 28.0;
  static const large = 16.0;
  static const medium = 12.0;
  static const small = 8.0;
  static const extraSmall = 4.0;
  static const none = 0.0;
  static const largeIncreased = 20.0;
  static const extraLargeIncreased = 32.0;
  static const extraExtraLarge = 48.0;
}

/// State-layer opacities as fractions, for Color.withValues(alpha: …).
abstract final class CafeOpsStateOpacity {
  static const hover = 0.08;
  static const focus = 0.1;
  static const pressed = 0.1;
  static const disabled = 0.38;
  static const dragged = 0.16;
}

/// Spacing, in logical pixels.
abstract final class CafeOpsSpacing {
  static const space125 = 10.0;
  static const space150 = 12.0;
  static const space100 = 8.0;
  static const space175 = 14.0;
  static const space75 = 6.0;
  static const space900 = 72.0;
  static const space800 = 64.0;
  static const space600 = 48.0;
  static const space250 = 20.0;
  static const space50 = 4.0;
  static const space700 = 56.0;
  static const space400 = 32.0;
  static const space500 = 40.0;
  static const space450 = 36.0;
  static const space200 = 16.0;
  static const space25 = 2.0;
  static const space300 = 24.0;
  static const space0 = 0.0;
}
