import 'package:web/web.dart' as web;

import 'camera_service.dart';
import 'web_camera_service.dart';

String? cameraModeFromUrl() {
  final params = Uri.base.queryParameters;
  if (params['sim'] == '1') return 'sim';
  if (params['camera'] == 'real') return 'real';
  return null;
}

/// A phone or tablet browser with camera access. Desktop browsers default to
/// the simulated camera so the flow can be demoed without one.
bool realCameraLikely() {
  if (!WebCameraService.available) return false;
  final ua = web.window.navigator.userAgent.toLowerCase();
  return ua.contains('android') || ua.contains('iphone') || ua.contains('ipad');
}

CameraService? createRealCamera() =>
    WebCameraService.available ? WebCameraService() : null;
