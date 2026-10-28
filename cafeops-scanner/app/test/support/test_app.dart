import 'dart:async';

import 'package:dock_scanner/app/app.dart';
import 'package:dock_scanner/app/providers.dart';
import 'package:dock_scanner/data/reference/reference_data.dart';
import 'package:dock_scanner/data/storage/receiving_repository.dart';
import 'package:dock_scanner/features/session/session_controller.dart';
import 'package:dock_scanner/services/camera/camera_service.dart';
import 'package:dock_scanner/services/camera/demo_controls.dart';
import 'package:dock_scanner/services/quality/quality_analyzer.dart';
import 'package:dock_scanner/services/recognition/ocr.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:idb_shim/idb_client_memory.dart';

/// A camera the test drives by hand: codes are pushed with [emitCode], and
/// captures are sharp unless [nextBlurry] is set.
class FakeCamera implements CameraService {
  final _codes = StreamController<DetectedCode>.broadcast();
  final _frames = StreamController<GrayFrame>.broadcast();
  final _status = ValueNotifier(CameraStatus.ready);
  bool nextBlurry = false;
  CameraScene scene = CameraScene.barcode;

  void emitCode(String raw, String format) => _codes.add(DetectedCode(raw, format));

  static GrayFrame _sharpFrame() {
    const w = 64, h = 64;
    final luma = Uint8List(w * h);
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        luma[y * w + x] = ((x ~/ 2 + y ~/ 2).isEven) ? 230 : 20;
      }
    }
    return GrayFrame(w, h, luma);
  }

  @override
  bool get isSimulated => false;
  @override
  ValueListenable<CameraStatus> get status => _status;
  @override
  Stream<GrayFrame> get frames => _frames.stream;
  @override
  Stream<DetectedCode> get codes => _codes.stream;
  @override
  void configure({required CameraScene scene, CodeMode codes = CodeMode.none}) => this.scene = scene;
  @override
  Future<void> start() async {}
  @override
  Future<void> stop() async {}
  @override
  Widget buildPreview(BuildContext context) => const SizedBox.expand();
  @override
  Future<CapturedPhoto> capture() async {
    var frame = _sharpFrame();
    if (nextBlurry) {
      frame = frame.blurred(4);
      nextBlurry = false;
    }
    return CapturedPhoto(jpeg: Uint8List.fromList([0xFF, 0xD8, 0xFF, 0xD9]), width: 64, height: 64, frame: frame);
  }

  @override
  bool get torchSupported => false;
  @override
  Future<void> setTorch(bool on) async {}
  @override
  void dispose() {}
}

class TestApp {
  TestApp._(this.container, this.repo, this.camera);
  final ProviderContainer container;
  final ReceivingRepository repo;
  final FakeCamera camera;

  SessionController get session => container.read(sessionProvider.notifier);
  SessionState get state => container.read(sessionProvider);

  static Future<TestApp> pump(WidgetTester tester) async {
    late TestApp app;
    await tester.runAsync(() async {
      final repo = await ReceivingRepository.open(newIdbFactoryMemory());
      final reference = await ReferenceData.load();
      final demo = DemoControls();
      final camera = FakeCamera();
      final container = ProviderContainer(overrides: [
        repositoryProvider.overrideWithValue(repo),
        referenceProvider.overrideWithValue(reference),
        cameraProvider.overrideWithValue(camera),
        ocrProvider.overrideWithValue(ScriptedOcr(demo)),
        demoProvider.overrideWithValue(demo),
      ]);
      app = TestApp._(container, repo, camera);
    });
    tester.view.physicalSize = const Size(1080, 2340);
    tester.view.devicePixelRatio = 2.7;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(UncontrolledProviderScope(container: app.container, child: const DockScannerApp()));
    await tester.pump(const Duration(milliseconds: 600));
    return app;
  }

  /// Runs real async work (IndexedDB in memory) and lets the UI catch up.
  Future<void> settle(WidgetTester tester, [Duration d = const Duration(milliseconds: 800)]) async {
    await tester.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 50)));
    await tester.pump(d);
    await tester.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 50)));
    await tester.pump(d);
  }
}
