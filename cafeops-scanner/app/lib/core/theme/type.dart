import 'package:material_ui/material_ui.dart';

abstract final class Fonts {
  static const sans = 'GoogleSansFlex';
  static const code = 'GoogleSansCode';
}

/// Applies weight through the variable-font axes, so it renders the same in
/// CanvasKit (which doesn't always map fontWeight to the `wght` axis).
TextStyle _w(TextStyle s, double weight, {double round = 0}) => s.copyWith(
      fontFamily: Fonts.sans,
      fontWeight: FontWeight.values[((weight / 100).round() - 1).clamp(0, 8)],
      fontVariations: [
        FontVariation('wght', weight),
        if (round > 0) FontVariation('ROND', round),
      ],
    );

/// Material 3 Expressive type: baseline roles plus emphasized display,
/// headline and title weights.
TextTheme buildTextTheme(TextTheme base) {
  return base.copyWith(
    displayLarge: _w(base.displayLarge!, 500, round: 50),
    displayMedium: _w(base.displayMedium!, 500, round: 50),
    displaySmall: _w(base.displaySmall!, 500, round: 50),
    headlineLarge: _w(base.headlineLarge!, 600, round: 40),
    headlineMedium: _w(base.headlineMedium!, 600, round: 40),
    headlineSmall: _w(base.headlineSmall!, 600, round: 40),
    titleLarge: _w(base.titleLarge!, 600, round: 30),
    titleMedium: _w(base.titleMedium!, 600),
    titleSmall: _w(base.titleSmall!, 600),
    bodyLarge: _w(base.bodyLarge!, 400),
    bodyMedium: _w(base.bodyMedium!, 400),
    bodySmall: _w(base.bodySmall!, 400),
    labelLarge: _w(base.labelLarge!, 600),
    labelMedium: _w(base.labelMedium!, 600),
    labelSmall: _w(base.labelSmall!, 600),
  );
}

/// Monospaced style with tabular figures for GTIN, lot and QR IDs.
TextStyle codeStyle(TextStyle base, {double weight = 500}) => base.copyWith(
      fontFamily: Fonts.code,
      fontVariations: [FontVariation('wght', weight)],
      fontFeatures: const [FontFeature.tabularFigures()],
      letterSpacing: 0.4,
    );
