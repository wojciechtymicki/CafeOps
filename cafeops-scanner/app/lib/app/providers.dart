import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../data/reference/reference_data.dart';
import '../data/storage/receiving_repository.dart';
import '../services/camera/camera_service.dart';
import '../services/camera/demo_controls.dart';
import '../services/quality/quality_analyzer.dart';
import '../services/recognition/ocr.dart';

/// Services created in `main` and injected with overrides.
final repositoryProvider = Provider<ReceivingRepository>((_) => throw UnimplementedError());
final referenceProvider = Provider<ReferenceData>((_) => throw UnimplementedError());
final cameraProvider = Provider<CameraService>((_) => throw UnimplementedError());
final ocrProvider = Provider<OcrService>((_) => throw UnimplementedError());
final demoProvider = Provider<DemoControls>((_) => DemoControls());

final analyzerProvider = Provider((_) => const QualityAnalyzer());
final policyProvider = Provider((_) => const QualityPolicy());

/// "Now", replaceable in tests.
final clockProvider = Provider<DateTime Function()>((_) => DateTime.now);
