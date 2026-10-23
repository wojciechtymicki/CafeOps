import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import 'app/app.dart';
import 'app/providers.dart';
import 'data/reference/reference_data.dart';
import 'data/storage/receiving_repository.dart';
import 'data/storage/storage_factory.dart';
import 'features/session/session_controller.dart';
import 'services/camera/camera_factory.dart';
import 'services/camera/demo_controls.dart';
import 'services/recognition/ocr_factory.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  final repo = await ReceivingRepository.open(createIdbFactory());
  requestPersistentStorage();
  final reference = await ReferenceData.load();
  final demo = DemoControls();
  final camera = createCameraService(demo);
  final ocr = createOcrService(camera, demo);
  final draft = await repo.loadDraft();

  final container = ProviderContainer(
    overrides: [
      repositoryProvider.overrideWithValue(repo),
      referenceProvider.overrideWithValue(reference),
      cameraProvider.overrideWithValue(camera),
      ocrProvider.overrideWithValue(ocr),
      demoProvider.overrideWithValue(demo),
    ],
  );
  container.read(sessionProvider.notifier).offerResume(draft);

  runApp(UncontrolledProviderScope(container: container, child: const DockScannerApp()));
}
