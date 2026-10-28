import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

/// The 5 guided capture steps (spec 02 §4).
class CaptureStepInfo {
  const CaptureStepInfo({
    required this.n,
    required this.title,
    required this.short,
    required this.icon,
    required this.hint,
    required this.coaching,
    required this.frame,
  });

  final int n;
  final String title;
  final String short;
  final IconData icon;

  /// Framing hint shown while aligning.
  final String hint;

  /// Step-specific coaching text (R-C.31), shown while its condition holds.
  final String coaching;

  /// Framing region as fractions (left, top, right, bottom).
  final EdgeInsets frame;
}

const captureSteps = [
  CaptureStepInfo(
    n: 1,
    title: 'GTIN / Barcode',
    short: 'Barcode',
    icon: Symbols.barcode_rounded,
    hint: 'Center the barcode in the frame',
    coaching: 'Searching for barcode…',
    frame: EdgeInsets.fromLTRB(0.10, 0.26, 0.10, 0.34),
  ),
  CaptureStepInfo(
    n: 2,
    title: 'Lot & expiration',
    short: 'Lot & exp.',
    icon: Symbols.event_rounded,
    hint: 'Fill the frame with the lot and date stamp',
    coaching: 'Move closer to the date stamp',
    frame: EdgeInsets.fromLTRB(0.10, 0.30, 0.10, 0.36),
  ),
  CaptureStepInfo(
    n: 3,
    title: 'Packaging condition',
    short: 'Packaging',
    icon: Symbols.inventory_2_rounded,
    hint: 'Capture the full package, front side',
    coaching: 'Move back to fit the package',
    frame: EdgeInsets.fromLTRB(0.05, 0.12, 0.05, 0.10),
  ),
  CaptureStepInfo(
    n: 4,
    title: 'Ingredients panel',
    short: 'Ingredients',
    icon: Symbols.list_alt_rounded,
    hint: 'Keep the full ingredients list in frame',
    coaching: 'Hold steady',
    frame: EdgeInsets.fromLTRB(0.16, 0.14, 0.16, 0.10),
  ),
  CaptureStepInfo(
    n: 5,
    title: 'Nutrition label',
    short: 'Nutrition',
    icon: Symbols.nutrition_rounded,
    hint: 'Keep the whole panel flat and in focus',
    coaching: 'Label edges cut off · move back',
    frame: EdgeInsets.fromLTRB(0.16, 0.14, 0.16, 0.10),
  ),
];

CaptureStepInfo stepInfo(int n) => captureSteps[n - 1];
