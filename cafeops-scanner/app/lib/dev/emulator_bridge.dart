import '../app/build_info.dart';
import '../services/camera/demo_controls.dart';
import 'emulator_bridge_stub.dart' if (dart.library.js_interop) 'emulator_bridge_web.dart' as impl;

/// Lets the local emulator page (`web/emulator.html`) drive the mock
/// controls when the app runs inside its phone frame. Does nothing
/// elsewhere.
void startEmulatorBridge(DemoControls demo) => impl.startEmulatorBridge(demo, buildLabel);
