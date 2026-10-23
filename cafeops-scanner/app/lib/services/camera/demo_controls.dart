import 'package:flutter/foundation.dart';

/// Switches for demoing edge cases with the simulated camera. Shown only in
/// simulated mode (dev tool, not part of the product).
class DemoControls extends ChangeNotifier {
  bool _barcodeNotFound = false;
  bool _nextCaptureBlurry = false;
  bool _lowLight = false;
  bool _tagInUse = false;
  bool _ocrFails = false;

  bool get barcodeNotFound => _barcodeNotFound;
  bool get nextCaptureBlurry => _nextCaptureBlurry;
  bool get lowLight => _lowLight;
  bool get tagInUse => _tagInUse;
  bool get ocrFails => _ocrFails;

  set barcodeNotFound(bool v) => _set(() => _barcodeNotFound = v);
  set nextCaptureBlurry(bool v) => _set(() => _nextCaptureBlurry = v);
  set lowLight(bool v) => _set(() => _lowLight = v);
  set tagInUse(bool v) => _set(() => _tagInUse = v);
  set ocrFails(bool v) => _set(() => _ocrFails = v);

  /// Blurry applies to one capture only.
  bool takeBlurry() {
    if (!_nextCaptureBlurry) return false;
    _nextCaptureBlurry = false;
    notifyListeners();
    return true;
  }

  void _set(VoidCallback f) {
    f();
    notifyListeners();
  }
}
