import 'package:material_ui/material_ui.dart';

/// CafeOps brand colors, taken from the logo in the design export.
abstract final class BrandColors {
  static const seed = Color(0xFF448AFF); // CafeOps blue
  static const green = Color(0xFF44A148);
  static const amber = Color(0xFFFFC108);
}

/// Status colors the Material scheme doesn't have.
///
/// success: Ready / "Image looks good" / "Page found".
/// warning: Glare / Low light.
/// Errors ("Retake needed") use the scheme's error roles.
@immutable
class StatusColors extends ThemeExtension<StatusColors> {
  const StatusColors({
    required this.success,
    required this.onSuccess,
    required this.successContainer,
    required this.onSuccessContainer,
    required this.warning,
    required this.onWarning,
    required this.warningContainer,
    required this.onWarningContainer,
  });

  final Color success;
  final Color onSuccess;
  final Color successContainer;
  final Color onSuccessContainer;
  final Color warning;
  final Color onWarning;
  final Color warningContainer;
  final Color onWarningContainer;

  factory StatusColors.from(ColorScheme scheme) {
    final dark = scheme.brightness == Brightness.dark;
    ColorScheme tone(Color seed) => ColorScheme.fromSeed(
          seedColor: seed,
          brightness: scheme.brightness,
          dynamicSchemeVariant: DynamicSchemeVariant.fidelity,
        );
    final s = tone(BrandColors.green);
    final w = tone(BrandColors.amber);
    return StatusColors(
      success: dark ? s.primary : s.primary,
      onSuccess: s.onPrimary,
      successContainer: s.primaryContainer,
      onSuccessContainer: s.onPrimaryContainer,
      warning: w.primary,
      onWarning: w.onPrimary,
      warningContainer: w.primaryContainer,
      onWarningContainer: w.onPrimaryContainer,
    );
  }

  @override
  StatusColors copyWith({
    Color? success,
    Color? onSuccess,
    Color? successContainer,
    Color? onSuccessContainer,
    Color? warning,
    Color? onWarning,
    Color? warningContainer,
    Color? onWarningContainer,
  }) =>
      StatusColors(
        success: success ?? this.success,
        onSuccess: onSuccess ?? this.onSuccess,
        successContainer: successContainer ?? this.successContainer,
        onSuccessContainer: onSuccessContainer ?? this.onSuccessContainer,
        warning: warning ?? this.warning,
        onWarning: onWarning ?? this.onWarning,
        warningContainer: warningContainer ?? this.warningContainer,
        onWarningContainer: onWarningContainer ?? this.onWarningContainer,
      );

  @override
  StatusColors lerp(StatusColors? other, double t) {
    if (other == null) return this;
    return StatusColors(
      success: Color.lerp(success, other.success, t)!,
      onSuccess: Color.lerp(onSuccess, other.onSuccess, t)!,
      successContainer: Color.lerp(successContainer, other.successContainer, t)!,
      onSuccessContainer: Color.lerp(onSuccessContainer, other.onSuccessContainer, t)!,
      warning: Color.lerp(warning, other.warning, t)!,
      onWarning: Color.lerp(onWarning, other.onWarning, t)!,
      warningContainer: Color.lerp(warningContainer, other.warningContainer, t)!,
      onWarningContainer: Color.lerp(onWarningContainer, other.onWarningContainer, t)!,
    );
  }
}

/// Camera screens always sit on black, whatever the app theme.
abstract final class CameraColors {
  static const background = Color(0xFF000000);
  static const scrim = Color(0xCC000000);
  static const onCamera = Color(0xFFF2F2F2);
  static const pill = Color(0xE6303030);
}

extension StatusColorsX on BuildContext {
  StatusColors get status => Theme.of(this).extension<StatusColors>()!;
  ColorScheme get colors => Theme.of(this).colorScheme;
  TextTheme get text => Theme.of(this).textTheme;
}
