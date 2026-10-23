import 'dart:async';
import 'dart:ui' show ImageFilter;

import 'package:flutter/services.dart' show LengthLimitingTextInputFormatter;

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import '../../app/providers.dart';
import '../../app/snack.dart';
import '../../core/theme/color.dart';
import '../../core/theme/shapes.dart';
import '../../core/theme/type.dart';
import '../../core/util/dates.dart';
import '../../core/util/gs1.dart';
import '../../core/util/input_formatters.dart';
import '../../core/widgets/camera_layer.dart';
import '../../core/widgets/camera_widgets.dart';
import '../../core/widgets/expressive_loading_indicator.dart';
import '../../core/widgets/sheet_panel.dart';
import '../../dev/demo_controls_sheet.dart';
import '../../domain/models.dart';
import '../../services/camera/camera_service.dart';
import '../../services/quality/live_analysis.dart';
import '../../services/quality/quality_analyzer.dart';
import '../../services/recognition/ocr.dart';
import '../session/session_controller.dart';
import 'capture_sheets.dart';
import 'capture_steps.dart';
import 'manual_barcode_loop.dart';

/// The Guided Camera Scanner: 5 photos per item with live guidance and a
/// quality review after each shot (spec 02).
class CaptureScreen extends ConsumerStatefulWidget {
  const CaptureScreen({super.key});

  @override
  ConsumerState<CaptureScreen> createState() => _CaptureScreenState();
}

enum _ReviewKind { passed, retake, barcodeNotFound }

class _Review {
  _Review({required this.kind, required this.photo, required this.metrics, this.product, this.reading});
  final _ReviewKind kind;
  final CapturedPhoto photo;
  final FrameMetrics metrics;
  Product? product;
  final LotDateReading? reading;

  /// Set once the photo is stored, so going back and forth doesn't store
  /// it twice.
  String? savedId;
}

class _CaptureScreenState extends ConsumerState<CaptureScreen> {
  late final CameraService _camera = ref.read(cameraProvider);
  late final LiveAnalysis _live = LiveAnalysis(_camera, ref.read(analyzerProvider), ref.read(policyProvider));
  StreamSubscription<DetectedCode>? _codeSub;

  FlashMode _flash = FlashMode.off;
  bool _grid = false;
  bool _analyzing = false;
  _Review? _review;

  /// Last valid GTIN the camera read, and when (step 1).
  String? _lastGtin;
  DateTime? _lastGtinAt;

  final _gtin = TextEditingController();
  final _lot = TextEditingController();
  final _bestBy = TextEditingController();
  bool _lotEdited = false;
  bool _bestByEdited = false;

  InProgressItem get _draft => ref.read(sessionProvider).draft!;
  int get _step => _draft.step;

  @override
  void initState() {
    super.initState();
    _configure();
    _camera.start();
    _live.addListener(_onLive);
    _codeSub = _camera.codes.listen(_onCode);
    ref.read(repositoryProvider).gridEnabled().then((g) {
      if (mounted) setState(() => _grid = g);
    });
    _gtin.addListener(_onGtinEdited);
    _lot.addListener(() => setState(() {}));
    _bestBy.addListener(() => setState(() {}));
    if (_step == 1) ref.read(ocrProvider).warmUp();
  }

  void _configure() {
    _camera.configure(
      scene: CameraScene.forStep(_step),
      codes: _step == 1 ? CodeMode.product : CodeMode.none,
    );
    _live.reset();
    _lastGtin = null;
  }

  @override
  void dispose() {
    _live.removeListener(_onLive);
    _live.dispose();
    _codeSub?.cancel();
    _camera.setTorch(false);
    _gtin.dispose();
    _lot.dispose();
    _bestBy.dispose();
    super.dispose();
  }

  void _onLive() {
    _camera.setTorch(_flash.torch(lowLight: _live.lowLight));
    if (mounted && _review == null) setState(() {});
  }

  void _onCode(DetectedCode code) {
    if (_step != 1) return;
    final gtin = normalizeScannedGtin(code.raw, format: code.format);
    if (gtin == null) return;
    _lastGtin = gtin;
    _lastGtinAt = DateTime.now();
  }

  bool get _barcodeSeen =>
      _lastGtin != null &&
      _lastGtinAt != null &&
      DateTime.now().difference(_lastGtinAt!) < const Duration(seconds: 2);

  // ---- live guidance (R-C.10, R-C.31) ----------------------------------

  ({String text, IconData icon, PillTone tone}) _guidance() {
    final info = stepInfo(_step);
    if (_live.lowLight) {
      return (text: 'Too dark · turn on flash', icon: Symbols.flash_on_rounded, tone: PillTone.warning);
    }
    final coaching = switch (_step) {
      1 => !_barcodeSeen,
      2 => _live.metrics != null && !_live.hasText,
      3 => _live.cutOff,
      4 => _live.metrics != null && !_live.steady,
      _ => _live.cutOff,
    };
    if (coaching && _live.metrics != null) {
      return (text: info.coaching, icon: Symbols.info_rounded, tone: PillTone.neutral);
    }
    if (_live.steady) {
      return (text: 'Ready — tap to capture', icon: Symbols.check_circle_rounded, tone: PillTone.ready);
    }
    return (text: info.hint, icon: Symbols.info_rounded, tone: PillTone.neutral);
  }

  // ---- capture and review ---------------------------------------------

  Future<void> _shutter() async {
    if (_analyzing || _review != null) return;
    setState(() => _analyzing = true);
    final started = DateTime.now();
    final analyzer = ref.read(analyzerProvider);
    final policy = ref.read(policyProvider);
    final reference = ref.read(referenceProvider);
    final ocr = ref.read(ocrProvider);
    final photo = await _camera.capture();
    if (!mounted) return;
    final m = analyzer.analyze(photo.frame);
    final sharp = policy.isSharp(m);

    _Review review;
    if (!sharp) {
      review = _Review(kind: _ReviewKind.retake, photo: photo, metrics: m);
    } else if (_step == 1) {
      final gtin = _barcodeSeen ? _lastGtin : null;
      if (gtin == null) {
        review = _Review(kind: _ReviewKind.barcodeNotFound, photo: photo, metrics: m);
      } else {
        review = _Review(
          kind: _ReviewKind.passed,
          photo: photo,
          metrics: m,
          product: reference.productByGtin(gtin),
        );
        _gtin.text = gtin;
      }
    } else if (_step == 2) {
      final reading = await ocr.readLotAndDate(photo);
      if (!mounted) return;
      review = _Review(kind: _ReviewKind.passed, photo: photo, metrics: m, reading: reading);
      _lot.text = reading.lot ?? '';
      _bestBy.text = reading.bestBy ?? '';
      _lotEdited = false;
      _bestByEdited = false;
    } else {
      review = _Review(kind: _ReviewKind.passed, photo: photo, metrics: m);
    }

    final wait = const Duration(milliseconds: 650) - DateTime.now().difference(started);
    if (wait > Duration.zero) await Future<void>.delayed(wait);
    if (!mounted) return;
    setState(() {
      _analyzing = false;
      _review = review;
    });
  }

  void _retake() {
    setState(() => _review = null);
    _live.reset();
  }

  /// Editing the GTIN re-runs the manual checks (R-C.36).
  void _onGtinEdited() {
    final r = _review;
    if (r == null || _step != 1) return;
    final input = _gtin.text;
    final ok = checkGtinInput(input) == GtinCheck.ok;
    final product = ok ? ref.read(referenceProvider).productByGtin(padGtin14(input)) : null;
    setState(() => r.product = product);
  }

  String? get _gtinError {
    if (_review?.kind != _ReviewKind.passed || _step != 1) return null;
    final input = _gtin.text;
    return switch (checkGtinInput(input)) {
      GtinCheck.empty => ManualBarcodeLoop.msgEmpty,
      GtinCheck.badLength => ManualBarcodeLoop.msgLength,
      GtinCheck.badCheckDigit => ManualBarcodeLoop.msgCheckDigit,
      GtinCheck.ok => _review!.product == null ? ManualBarcodeLoop.msgNoProduct : null,
    };
  }

  String? get _lotError => _lot.text.trim().isEmpty ? "Couldn't read · enter manually" : null;
  String? get _bestByError =>
      parseBestBy(_bestBy.text) == null ? 'Enter the best-by date as MM/DD/YYYY' : null;

  bool get _canContinue {
    final r = _review;
    if (r == null || r.kind != _ReviewKind.passed) return false;
    return switch (_step) {
      1 => _gtinError == null,
      2 => _lotError == null && _bestByError == null,
      _ => true,
    };
  }

  Future<String> _storeReviewPhoto(_Review r) async {
    return r.savedId ??= await ref
        .read(repositoryProvider)
        .savePhoto(r.photo.jpeg, width: r.photo.width, height: r.photo.height);
  }

  Future<void> _next() async {
    final r = _review!;
    final session = ref.read(sessionProvider.notifier);
    final id = await _storeReviewPhoto(r);
    var draft = _draft.withPhoto(_step, id);

    switch (_step) {
      case 1:
        draft = draft.copyWith(gtin: padGtin14(_gtin.text), name: r.product!.name, step: 2);
      case 2:
        draft = draft.copyWith(lot: _lot.text.trim(), bestBy: _bestBy.text.trim());
        await session.updateDraft(draft);
        if (await _offerDuplicate(draft)) return;
        draft = draft.copyWith(step: 3);
      case 5:
        await session.updateDraft(draft);
        await session.goToTag();
        return;
      default:
        draft = draft.copyWith(step: _step + 1);
    }
    await session.updateDraft(draft);
    _advanced();
  }

  void _advanced() {
    setState(() => _review = null);
    _configure();
  }

  /// Duplicate detection after step 2 (R-C.16, R-C.17): same GTIN and lot
  /// among saved items and CafeOps history. Returns true when handled.
  Future<bool> _offerDuplicate(InProgressItem draft) async {
    final repo = ref.read(repositoryProvider);
    final match = await repo.itemByGtinLot(draft.gtin!, draft.lot!) ??
        ref.read(referenceProvider).historyByGtinLot(draft.gtin!, draft.lot!);
    if (match == null || !mounted) return false;
    final choice = await showDuplicateMatchSheet(
      context,
      match: match,
      gtin: draft.gtin!,
      lot: draft.lot!,
      bestBy: draft.bestBy!,
    );
    final session = ref.read(sessionProvider.notifier);
    switch (choice) {
      case MatchChoice.back:
        return true; // stay on the step-2 review
      case MatchChoice.keepScanning:
        return false;
      case MatchChoice.skipToTag:
        final ids = [...draft.photoIds];
        for (var i = 2; i < 5; i++) {
          ids[i] = match.photoIds[i];
        }
        await session.updateDraft(draft.copyWith(photoIds: ids, photosReused: true));
        await session.goToTag();
        showAppSnack('Photos 3–5 reused from the previous scan.');
        return true;
    }
  }

  // ---- step-1 alternatives ---------------------------------------------

  Future<void> _enterManually() async {
    final loop = ManualBarcodeLoop(ref.read(referenceProvider).productByGtin);
    final outcome = await showManualBarcodeSheet(context, loop);
    if (!mounted) return;
    switch (outcome) {
      case null:
        return; // back to the step-1 review (R-C.41)
      case ManualOpenCatalog():
        await _openCatalog(fromReview: true);
      case ManualProductChosen(:final product):
        // The label photo from the failed read is kept (R-C.13, R-C.38).
        final id = await _storeReviewPhoto(_review!);
        await ref.read(sessionProvider.notifier).updateDraft(
              _draft.withPhoto(1, id).copyWith(gtin: product.gtin, name: product.name, step: 2),
            );
        _advanced();
    }
  }

  Future<void> _openCatalog({bool fromReview = false}) async {
    final entry = await showCatalogSheet(context, ref.read(referenceProvider).catalog);
    if (entry == null || !mounted) return;
    // Catalog items keep GTIN "—" and have no step-1 photo (R-C.15, R-C.24).
    await ref.read(sessionProvider.notifier).updateDraft(
          _draft.copyWith(name: entry.name, gtin: '—', step: 2),
        );
    _advanced();
  }

  void _close() => ref.read(sessionProvider.notifier).closeCamera();

  Future<void> _toggleGrid() async {
    setState(() => _grid = !_grid);
    await ref.read(repositoryProvider).setGridEnabled(_grid);
  }

  // ---- UI --------------------------------------------------------------

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(sessionProvider);
    final batch = state.batch;
    final draft = state.draft;
    if (draft == null) return const SizedBox.shrink();
    final info = stepInfo(draft.step);
    final g = _guidance();

    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (didPop) return;
        if (_review != null) {
          _retake();
        } else {
          _close();
        }
      },
      child: Scaffold(
        backgroundColor: CameraColors.background,
        body: SafeArea(
          child: Column(
            children: [
              _Header(
                vendor: batch?.vendor ?? 'Receiving',
                po: batch?.po,
                flash: _flash,
                grid: _grid,
                simulated: _camera.isSimulated,
                onClose: _close,
                onFlash: () => setState(() => _flash = _flash.next),
                onGrid: _toggleGrid,
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 4, 16, 12),
                child: StepTracker(
                  current: draft.step,
                  labels: [for (final s in captureSteps) s.short],
                ),
              ),
              Expanded(
                child: Stack(
                  fit: StackFit.expand,
                  children: [
                    CameraLayer(camera: _camera),
                    ViewfinderFrame(
                      insets: info.frame,
                      ready: g.tone == PillTone.ready,
                      warning: g.tone == PillTone.warning,
                      grid: _grid,
                    ),
                    Positioned(
                      top: 12,
                      left: 16,
                      right: 16,
                      child: Center(child: GuidancePill(text: g.text, icon: g.icon, tone: g.tone)),
                    ),
                    if (_live.lowLight && _review == null)
                      Positioned(
                        top: 64,
                        left: 0,
                        right: 0,
                        child: Center(
                          child: Chip(
                            avatar: Icon(Symbols.light_mode_rounded, color: context.status.onWarningContainer),
                            label: const Text('Low light'),
                            backgroundColor: context.status.warningContainer,
                            labelStyle: TextStyle(color: context.status.onWarningContainer),
                            side: BorderSide.none,
                          ),
                        ),
                      ),
                    if (_analyzing)
                      ColoredBox(
                        color: CameraColors.scrim,
                        child: Center(
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const ExpressiveLoadingIndicator(size: 64, contained: true),
                              const SizedBox(height: 16),
                              Text(
                                draft.step == 2 ? 'Reading lot and date…' : 'Checking image…',
                                style: context.text.titleMedium?.copyWith(color: CameraColors.onCamera),
                              ),
                            ],
                          ),
                        ),
                      ),
                  ],
                ),
              ),
              _BottomBar(
                step: draft.step,
                lastPhotoId: draft.step > 1 ? draft.photoIds[draft.step - 2] : null,
                analyzing: _analyzing,
                onShutter: _review == null ? _shutter : null,
                onNoBarcode: () => _openCatalog(),
              ),
            ],
          ),
        ),
        bottomSheet: _review == null ? null : _buildReview(context, _review!, info),
      ),
    );
  }

  Widget _buildReview(BuildContext context, _Review r, CaptureStepInfo info) {
    final scheme = context.colors;
    final status = context.status;
    final (title, icon, color) = switch (r.kind) {
      _ReviewKind.passed => ('Image looks good', Symbols.check_circle_rounded, status.success),
      _ReviewKind.retake => ('Retake needed', Symbols.error_rounded, scheme.error),
      _ReviewKind.barcodeNotFound => ('Barcode not found', Symbols.barcode_scanner_rounded, scheme.error),
    };
    final isLast = info.n == 5;

    return DragSheetPanel(
      onDismiss: _retake,
      child: ConstrainedBox(
        constraints: BoxConstraints(maxHeight: MediaQuery.sizeOf(context).height * 0.7),
        child: SingleChildScrollView(
          padding: EdgeInsets.fromLTRB(24, 0, 24, 24 + MediaQuery.viewInsetsOf(context).bottom),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  ClipRRect(
                    borderRadius: Corners.all(Corners.medium),
                    child: SizedBox(
                      width: 56,
                      height: 56,
                      child: ImageFiltered(
                        imageFilter: r.kind == _ReviewKind.retake
                            ? ImageFilter.blur(sigmaX: 3, sigmaY: 3)
                            : ImageFilter.blur(sigmaX: 0.01, sigmaY: 0.01),
                        child: Image.memory(r.photo.jpeg, fit: BoxFit.cover, cacheWidth: 160, gaplessPlayback: true),
                      ),
                    ),
                  ),
                  const SizedBox(width: 16),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Icon(icon, color: color, fill: 1),
                            const SizedBox(width: 8),
                            Flexible(child: Text(title, style: context.text.titleLarge)),
                          ],
                        ),
                        Text('Step ${info.n} of 5 · ${info.title}',
                            style: context.text.bodySmall?.copyWith(color: scheme.onSurfaceVariant)),
                      ],
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              ..._checks(r, info),
              if (r.kind == _ReviewKind.passed && info.n == 1) ...[
                const SizedBox(height: 12),
                TextField(
                  controller: _gtin,
                  keyboardType: TextInputType.number,
                  inputFormatters: [digitsOnlyFormatter, LengthLimitingTextInputFormatter(14)],
                  style: codeStyle(context.text.titleMedium!),
                  decoration: InputDecoration(
                    labelText: 'Barcode (GTIN)',
                    prefixIcon: const Icon(Symbols.barcode_rounded),
                    suffixIcon: const Icon(Symbols.edit_rounded),
                    helperText: 'Compare with the photo. Tap to fix misread digits.',
                    errorText: _gtinError,
                    errorMaxLines: 3,
                  ),
                ),
                if (r.product != null)
                  Padding(
                    padding: const EdgeInsets.only(top: 8, left: 4),
                    child: Row(
                      children: [
                        Icon(Symbols.inventory_2_rounded, size: 18, color: status.success),
                        const SizedBox(width: 8),
                        Expanded(child: Text(r.product!.name, style: context.text.titleSmall)),
                      ],
                    ),
                  ),
              ],
              if (r.kind == _ReviewKind.passed && info.n == 2) ...[
                const SizedBox(height: 12),
                TextField(
                  controller: _lot,
                  inputFormatters: [const UpperCaseFormatter()],
                  textCapitalization: TextCapitalization.characters,
                  style: codeStyle(context.text.titleMedium!),
                  onChanged: (_) => _lotEdited = true,
                  decoration: InputDecoration(
                    labelText: 'Lot number',
                    prefixIcon: const Icon(Symbols.tag_rounded),
                    suffixIcon: const Icon(Symbols.edit_rounded),
                    helperText: _lotEdited ? 'Edited' : 'Read from photo · tap to fix',
                    errorText: _lotError,
                  ),
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: _bestBy,
                  keyboardType: TextInputType.number,
                  inputFormatters: [const MdyDateFormatter()],
                  style: codeStyle(context.text.titleMedium!),
                  onChanged: (_) => _bestByEdited = true,
                  decoration: InputDecoration(
                    labelText: 'Best by',
                    hintText: 'MM/DD/YYYY',
                    prefixIcon: const Icon(Symbols.event_rounded),
                    suffixIcon: const Icon(Symbols.edit_rounded),
                    helperText: _bestByEdited ? 'Edited' : 'Read from photo · tap to fix',
                    errorText: _bestBy.text.isEmpty && !_bestByEdited && _lotError != null
                        ? null
                        : _bestByError,
                  ),
                ),
              ],
              const SizedBox(height: 20),
              if (r.kind == _ReviewKind.barcodeNotFound)
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: _enterManually,
                        icon: const Icon(Symbols.keyboard_rounded),
                        label: const Text('Enter manually'),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: FilledButton.icon(
                        onPressed: _retake,
                        icon: const Icon(Symbols.replay_rounded),
                        label: const Text('Retake'),
                      ),
                    ),
                  ],
                )
              else
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: _retake,
                        icon: const Icon(Symbols.replay_rounded),
                        label: const Text('Retake'),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: FilledButton.icon(
                        onPressed: _canContinue ? _next : null,
                        icon: Icon(isLast ? Symbols.qr_code_2_rounded : Symbols.arrow_forward_rounded),
                        label: Text(isLast ? 'Assign tag' : 'Next step'),
                      ),
                    ),
                  ],
                ),
            ],
          ),
        ),
      ),
    );
  }

  List<Widget> _checks(_Review r, CaptureStepInfo info) {
    if (r.kind == _ReviewKind.retake) {
      return const [
        QualityCheckRow(icon: Symbols.grid_4x4_rounded, label: 'Sharpness', value: 'Blurry', tone: PillTone.error),
        QualityCheckRow(
            icon: Symbols.text_fields_rounded, label: 'Readability', value: 'Text unreadable', tone: PillTone.error),
      ];
    }
    if (r.kind == _ReviewKind.barcodeNotFound) {
      return const [
        QualityCheckRow(icon: Symbols.grid_4x4_rounded, label: 'Sharpness', value: 'Sharp'),
        QualityCheckRow(icon: Symbols.barcode_rounded, label: 'Barcode', value: 'Not detected', tone: PillTone.error),
      ];
    }
    final cutOff = ref.read(policyProvider).isCutOff(r.metrics);
    return switch (info.n) {
      1 => const [
          QualityCheckRow(icon: Symbols.grid_4x4_rounded, label: 'Sharpness', value: 'Sharp'),
          QualityCheckRow(icon: Symbols.barcode_rounded, label: 'Barcode', value: 'Detected'),
        ],
      2 => const [QualityCheckRow(icon: Symbols.grid_4x4_rounded, label: 'Sharpness', value: 'Good')],
      3 => [
          const QualityCheckRow(icon: Symbols.grid_4x4_rounded, label: 'Sharpness', value: 'Sharp'),
          QualityCheckRow(
            icon: Symbols.crop_free_rounded,
            label: 'Package edges',
            value: cutOff ? 'Edges may be cut off' : 'All 4 corners in frame',
            tone: cutOff ? PillTone.warning : PillTone.ready,
          ),
        ],
      4 => const [
          QualityCheckRow(icon: Symbols.grid_4x4_rounded, label: 'Sharpness', value: 'Sharp'),
          QualityCheckRow(icon: Symbols.text_fields_rounded, label: 'OCR readability', value: 'Clear'),
          QualityCheckRow(icon: Symbols.highlight_alt_rounded, label: 'Regions found', value: '1 text block'),
        ],
      _ => const [
          QualityCheckRow(icon: Symbols.grid_4x4_rounded, label: 'Sharpness', value: 'Sharp'),
          QualityCheckRow(icon: Symbols.text_fields_rounded, label: 'OCR readability', value: 'Clear'),
          QualityCheckRow(icon: Symbols.table_chart_rounded, label: 'Regions found', value: 'Nutrition table'),
        ],
    };
  }
}

class _Header extends StatelessWidget {
  const _Header({
    required this.vendor,
    required this.po,
    required this.flash,
    required this.grid,
    required this.simulated,
    required this.onClose,
    required this.onFlash,
    required this.onGrid,
  });

  final String vendor;
  final String? po;
  final FlashMode flash;
  final bool grid;
  final bool simulated;
  final VoidCallback onClose;
  final VoidCallback onFlash;
  final VoidCallback onGrid;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(4, 4, 4, 4),
      child: Row(
        children: [
          CameraIconButton(icon: Symbols.close_rounded, tooltip: 'Exit camera', onPressed: onClose),
          const SizedBox(width: 4),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(vendor,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: context.text.titleMedium?.copyWith(color: CameraColors.onCamera)),
                if (po != null)
                  Text('PO $po', style: context.text.bodySmall?.copyWith(color: context.colors.outline)),
              ],
            ),
          ),
          if (simulated) const DemoControlsButton(),
          CameraIconButton(icon: flash.icon, tooltip: flash.label, onPressed: onFlash, selected: flash == FlashMode.on),
          CameraIconButton(icon: Symbols.grid_on_rounded, tooltip: 'Grid overlay', onPressed: onGrid, selected: grid),
        ],
      ),
    );
  }
}

class _BottomBar extends ConsumerWidget {
  const _BottomBar({
    required this.step,
    required this.lastPhotoId,
    required this.analyzing,
    required this.onShutter,
    required this.onNoBarcode,
  });

  final int step;
  final String? lastPhotoId;
  final bool analyzing;
  final VoidCallback? onShutter;
  final VoidCallback onNoBarcode;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 20),
      child: Row(
        children: [
          Expanded(
            child: Align(
              alignment: Alignment.centerLeft,
              child: step > 1 ? _LastPhoto(photoId: lastPhotoId, done: step - 1) : const SizedBox.shrink(),
            ),
          ),
          MorphingShutter(onPressed: onShutter, busy: analyzing),
          Expanded(
            child: Align(
              alignment: Alignment.centerRight,
              child: step == 1
                  ? TextButton.icon(
                      onPressed: onNoBarcode,
                      style: TextButton.styleFrom(foregroundColor: CameraColors.onCamera),
                      icon: const Icon(Symbols.search_rounded),
                      label: const Text('No barcode?'),
                    )
                  : const SizedBox.shrink(),
            ),
          ),
        ],
      ),
    );
  }
}

class _LastPhoto extends ConsumerWidget {
  const _LastPhoto({required this.photoId, required this.done});
  final String? photoId;
  final int done;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final id = photoId;
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 48,
          height: 48,
          decoration: BoxDecoration(
            borderRadius: Corners.all(Corners.medium),
            border: Border.all(color: CameraColors.onCamera, width: 1.5),
            color: CameraColors.pill,
          ),
          clipBehavior: Clip.antiAlias,
          child: id == null
              ? const Icon(Symbols.image_not_supported_rounded, color: CameraColors.onCamera, size: 20)
              : _PhotoThumb(photoId: id),
        ),
        const SizedBox(width: 8),
        Text('$done of 5\ncaptured',
            style: context.text.labelSmall?.copyWith(color: CameraColors.onCamera, height: 1.2)),
      ],
    );
  }
}

/// A stored photo by id. Ids starting with `asset:` are bundled sample
/// photos (seeded CafeOps history).
class _PhotoThumb extends ConsumerWidget {
  const _PhotoThumb({required this.photoId});
  final String photoId;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (photoId.startsWith('asset:')) {
      return Image.asset(photoId.substring(6), fit: BoxFit.cover, cacheWidth: 120);
    }
    return FutureBuilder<StoredPhoto?>(
      future: ref.read(repositoryProvider).getPhoto(photoId),
      builder: (context, snap) => snap.data == null
          ? const SizedBox.shrink()
          : Image.memory(snap.data!.jpeg, fit: BoxFit.cover, cacheWidth: 120, gaplessPlayback: true),
    );
  }
}
