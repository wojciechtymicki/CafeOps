import 'dart:async';

import 'package:flutter/foundation.dart';

import '../camera/camera_service.dart';
import 'quality_analyzer.dart';

/// Turns the camera's live frames into a steady stream of measurements for
/// guidance (ready, low light, glare, page found…).
class LiveAnalysis extends ChangeNotifier {
  LiveAnalysis(this.camera, this.analyzer, this.policy) {
    _sub = camera.frames.listen(_onFrame);
  }

  final CameraService camera;
  final QualityAnalyzer analyzer;
  final QualityPolicy policy;

  late final StreamSubscription<GrayFrame> _sub;
  GrayFrame? _previous;

  FrameMetrics? metrics;

  /// Consecutive steady frames (about 5 per second).
  int steadyFrames = 0;

  bool get lowLight => metrics != null && policy.isLowLight(metrics!);
  bool get glare => metrics != null && policy.hasGlare(metrics!);
  bool get hasText => metrics != null && policy.hasText(metrics!);
  bool get cutOff => metrics != null && policy.isCutOff(metrics!);

  /// Held steady for about 0.6 s.
  bool get steady => steadyFrames >= 3;

  void _onFrame(GrayFrame f) {
    final m = analyzer.analyze(f, previous: _previous);
    _previous = f;
    metrics = m;
    steadyFrames = policy.isSteady(m) ? steadyFrames + 1 : 0;
    notifyListeners();
  }

  /// Forget history after the camera is re-aimed (new step or scene).
  void reset() {
    _previous = null;
    steadyFrames = 0;
    metrics = null;
    notifyListeners();
  }

  @override
  void dispose() {
    _sub.cancel();
    super.dispose();
  }
}
