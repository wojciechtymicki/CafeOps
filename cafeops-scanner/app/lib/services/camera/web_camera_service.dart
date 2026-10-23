import 'dart:async';
import 'dart:convert';
import 'dart:js_interop';
import 'dart:js_interop_unsafe';
import 'dart:math' as math;
import 'dart:ui_web' as ui_web;

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:web/web.dart' as web;

import '../quality/quality_analyzer.dart';
import 'camera_service.dart';

/// The phone's real camera in the browser: getUserMedia for the preview,
/// canvas sampling for live quality frames, the browser's BarcodeDetector
/// for barcodes and QR codes, and canvas capture for photos.
class WebCameraService implements CameraService {
  WebCameraService() {
    _video = web.document.createElement('video') as web.HTMLVideoElement
      ..autoplay = true
      ..muted = true
      ..playsInline = true;
    _video.setAttribute('playsinline', '');
    _video.style
      ..width = '100%'
      ..height = '100%'
      ..objectFit = 'cover'
      ..backgroundColor = 'black'
      ..pointerEvents = 'none';
    if (!_registered) {
      // Each preview gets its own container; the single video element moves
      // into the newest one, so screen transitions never fight over it.
      ui_web.platformViewRegistry.registerViewFactory(_viewType, (int _) {
        final host = web.document.createElement('div') as web.HTMLDivElement;
        host.style
          ..width = '100%'
          ..height = '100%'
          ..backgroundColor = 'black';
        host.append(_current!._video);
        return host;
      });
      _registered = true;
    }
    _current = this;
    _sample = web.document.createElement('canvas') as web.HTMLCanvasElement;
    _sampleCtx = _sample.getContext('2d', {'willReadFrequently': true}.jsify())
        as web.CanvasRenderingContext2D;
  }

  static const _viewType = 'dock-scanner-camera';
  static bool _registered = false;
  static WebCameraService? _current;

  /// Whether this browser can use the camera at all.
  static bool get available {
    final nav = web.window.navigator as JSObject;
    return nav.has('mediaDevices') && web.window.isSecureContext;
  }

  late final web.HTMLVideoElement _video;
  late final web.HTMLCanvasElement _sample;
  late final web.CanvasRenderingContext2D _sampleCtx;

  final _status = ValueNotifier(CameraStatus.idle);
  final _frames = StreamController<GrayFrame>.broadcast();
  final _codes = StreamController<DetectedCode>.broadcast();

  web.MediaStream? _stream;
  Timer? _frameTimer;
  Timer? _codeTimer;
  bool _detecting = false;
  _BarcodeDetector? _productDetector;
  _BarcodeDetector? _qrDetector;
  CodeMode _mode = CodeMode.none;
  bool _torch = false;
  bool _torchSupported = false;

  @override
  bool get isSimulated => false;

  @override
  ValueListenable<CameraStatus> get status => _status;

  @override
  Stream<GrayFrame> get frames => _frames.stream;

  @override
  Stream<DetectedCode> get codes => _codes.stream;

  /// Whether the browser has the BarcodeDetector API (Chrome on Android).
  static bool get barcodeDetectorAvailable => globalContext.has('BarcodeDetector');

  @override
  void configure({required CameraScene scene, CodeMode codes = CodeMode.none}) {
    _mode = codes;
  }

  @override
  Future<void> start() async {
    if (_stream != null) {
      _startTimers();
      return;
    }
    _status.value = CameraStatus.starting;
    try {
      final constraints = web.MediaStreamConstraints(
        audio: false.toJS,
        video: {
          'facingMode': {'ideal': 'environment'},
          'width': {'ideal': 1920},
          'height': {'ideal': 1080},
        }.jsify()!,
      );
      final stream = await web.window.navigator.mediaDevices.getUserMedia(constraints).toDart;
      _stream = stream;
      _video.srcObject = stream;
      await _video.play().toDart;
      _detectTorch();
      _status.value = CameraStatus.ready;
      _startTimers();
    } catch (e) {
      final denied = e.toString().contains('NotAllowed');
      _status.value = denied ? CameraStatus.denied : CameraStatus.unavailable;
    }
  }

  void _detectTorch() {
    final tracks = _stream?.getVideoTracks().toDart ?? const [];
    if (tracks.isEmpty) return;
    try {
      final caps = tracks.first.getCapabilities() as JSObject;
      _torchSupported = caps.has('torch');
    } catch (_) {
      _torchSupported = false;
    }
  }

  void _startTimers() {
    _frameTimer?.cancel();
    _codeTimer?.cancel();
    _frameTimer = Timer.periodic(const Duration(milliseconds: 200), (_) => _sampleFrame());
    _codeTimer = Timer.periodic(const Duration(milliseconds: 160), (_) => _detect());
  }

  GrayFrame? _readFrame() {
    final vw = _video.videoWidth, vh = _video.videoHeight;
    if (vw == 0 || vh == 0) return null;
    const w = 320;
    final h = (vh * w / vw).round();
    _sample
      ..width = w
      ..height = h;
    _sampleCtx.drawImage(_video, 0, 0, w, h);
    final data = _sampleCtx.getImageData(0, 0, w, h).data.toDart;
    return GrayFrame.fromRgba(w, h, data);
  }

  void _sampleFrame() {
    final f = _readFrame();
    if (f != null && !_frames.isClosed) _frames.add(f);
  }

  _BarcodeDetector? _detectorFor(CodeMode mode) {
    if (!barcodeDetectorAvailable) return null;
    switch (mode) {
      case CodeMode.none:
        return null;
      case CodeMode.product:
        return _productDetector ??= _BarcodeDetector(
          {'formats': ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'itf']}.jsify() as JSObject,
        );
      case CodeMode.qr:
        return _qrDetector ??= _BarcodeDetector(
          {'formats': ['qr_code']}.jsify() as JSObject,
        );
    }
  }

  Future<void> _detect() async {
    final detector = _detectorFor(_mode);
    if (detector == null || _detecting || _video.videoWidth == 0) return;
    _detecting = true;
    try {
      final found = (await detector.detect(_video).toDart).toDart;
      for (final b in found) {
        if (!_codes.isClosed) _codes.add(DetectedCode(b.rawValue, b.format));
      }
    } catch (_) {
      // Detection errors are transient (frame not ready); try next tick.
    } finally {
      _detecting = false;
    }
  }

  @override
  Future<void> stop() async {
    _frameTimer?.cancel();
    _codeTimer?.cancel();
    _frameTimer = null;
    _codeTimer = null;
    for (final t in _stream?.getTracks().toDart ?? const <web.MediaStreamTrack>[]) {
      t.stop();
    }
    _stream = null;
    _video.srcObject = null;
    _torch = false;
    _status.value = CameraStatus.idle;
  }

  @override
  Widget buildPreview(BuildContext context) =>
      const HtmlElementView(viewType: _viewType);

  @override
  Future<CapturedPhoto> capture() async {
    final vw = _video.videoWidth, vh = _video.videoHeight;
    if (vw == 0 || vh == 0) throw StateError('Camera not ready');
    const maxEdge = 2048;
    final scale = math.min(1.0, maxEdge / math.max(vw, vh));
    final w = (vw * scale).round(), h = (vh * scale).round();
    final canvas = web.document.createElement('canvas') as web.HTMLCanvasElement
      ..width = w
      ..height = h;
    final ctx = canvas.getContext('2d') as web.CanvasRenderingContext2D;
    ctx.drawImage(_video, 0, 0, w, h);
    final url = canvas.toDataURL('image/jpeg', 0.85.toJS);
    final jpeg = base64Decode(url.substring(url.indexOf(',') + 1));
    final frame = _readFrame()!;
    return CapturedPhoto(jpeg: jpeg, width: w, height: h, frame: frame);
  }

  @override
  bool get torchSupported => _torchSupported;

  @override
  Future<void> setTorch(bool on) async {
    if (!_torchSupported || _torch == on) return;
    final tracks = _stream?.getVideoTracks().toDart ?? const [];
    if (tracks.isEmpty) return;
    try {
      await tracks.first
          .applyConstraints({
            'advanced': [
              {'torch': on},
            ],
          }.jsify() as web.MediaTrackConstraints)
          .toDart;
      _torch = on;
    } catch (_) {
      _torchSupported = false;
    }
  }

  @override
  void dispose() {
    stop();
    _frames.close();
    _codes.close();
  }
}

@JS('BarcodeDetector')
extension type _BarcodeDetector._(JSObject _) implements JSObject {
  external _BarcodeDetector(JSObject options);
  external JSPromise<JSArray<_DetectedBarcode>> detect(JSObject image);
}

extension type _DetectedBarcode._(JSObject _) implements JSObject {
  external String get rawValue;
  external String get format;
}
