import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:theme_example/specimen.dart';
import 'package:theme_example/theme/app_theme.dart';

const _roles = [
  'displayLarge', 'displayMedium', 'displaySmall',
  'headlineLarge', 'headlineMedium', 'headlineSmall',
  'titleLarge', 'titleMedium', 'titleSmall',
  'bodyLarge', 'bodyMedium', 'bodySmall',
  'labelLarge', 'labelMedium', 'labelSmall',
];

TextStyle? _style(TextTheme t, String role) => switch (role) {
      'displayLarge' => t.displayLarge, 'displayMedium' => t.displayMedium, 'displaySmall' => t.displaySmall,
      'headlineLarge' => t.headlineLarge, 'headlineMedium' => t.headlineMedium, 'headlineSmall' => t.headlineSmall,
      'titleLarge' => t.titleLarge, 'titleMedium' => t.titleMedium, 'titleSmall' => t.titleSmall,
      'bodyLarge' => t.bodyLarge, 'bodyMedium' => t.bodyMedium, 'bodySmall' => t.bodySmall,
      'labelLarge' => t.labelLarge, 'labelMedium' => t.labelMedium, _ => t.labelSmall,
    };

void main() {
  test('both themes build as Material 3 with the kit colours', () {
    for (final (theme, scheme) in [(CafeOpsTheme.light, CafeOpsColorSchemes.light), (CafeOpsTheme.dark, CafeOpsColorSchemes.dark)]) {
      expect(theme.useMaterial3, isTrue);
      expect(theme.colorScheme, scheme);
      expect(theme.textTheme.bodyLarge?.color, scheme.onSurface);
    }
    expect(CafeOpsTheme.light.colorScheme.brightness, Brightness.light);
    expect(CafeOpsTheme.dark.colorScheme.brightness, Brightness.dark);
  });

  test('every text style sets its family, weight axis, line height and even leading', () {
    final t = CafeOpsTypography.baseline;
    for (final role in _roles) {
      final s = _style(t, role);
      expect(s, isNotNull, reason: '$role is missing');
      expect(s!.fontFamily, CafeOpsTheme.light.textTheme.bodyLarge!.fontFamily, reason: role);
      final axes = {for (final v in s.fontVariations ?? const <FontVariation>[]) v.axis: v.value};
      expect(axes['wght'], s.fontWeight!.value.toDouble(), reason: '$role wght');
      expect(s.height, isNotNull, reason: role);
      expect(s.leadingDistribution, TextLeadingDistribution.even, reason: role);
    }
  });

  group('specimen renders with the real font', () {
    setUpAll(() async {
      final family = CafeOpsTheme.light.textTheme.bodyLarge!.fontFamily!;
      final loader = FontLoader(family)..addFont(rootBundle.load('assets/fonts/GoogleSansFlex-VariableFont_GRADRONDopszslntwdthwght.ttf'));
      await loader.load();
    });

    for (final (name, theme) in [('light', CafeOpsTheme.light), ('dark', CafeOpsTheme.dark)]) {
      testWidgets(name, (tester) async {
        tester.view.physicalSize = const Size(412 * 2, 1200 * 2);
        tester.view.devicePixelRatio = 2;
        addTearDown(tester.view.reset);
        await tester.pumpWidget(MaterialApp(
          debugShowCheckedModeBanner: false,
          theme: theme,
          home: const Scaffold(body: Specimen()),
        ));
        await expectLater(find.byType(Specimen), matchesGoldenFile('goldens/specimen_$name.png'));
      });
    }
  });
}
