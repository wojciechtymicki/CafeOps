import 'dart:async';

import 'package:flutter/services.dart' show LengthLimitingTextInputFormatter;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import '../../app/providers.dart';
import '../../app/snack.dart';
import '../../core/theme/color.dart';
import '../../core/theme/type.dart';
import '../../core/util/input_formatters.dart';
import '../../core/util/qr_tag.dart';
import '../../core/widgets/camera_layer.dart';
import '../../core/widgets/camera_widgets.dart';
import '../../core/widgets/dialogs.dart';
import '../../core/widgets/expressive_loading_indicator.dart';
import '../../dev/demo_controls_sheet.dart';
import '../../domain/models.dart';
import '../../services/camera/camera_service.dart';
import '../../services/quality/live_analysis.dart';
import '../session/session_controller.dart';

/// Tag Assignment: read the QR tag stuck on the item (spec 03 §3).
class TagScreen extends ConsumerStatefulWidget {
  const TagScreen({super.key});

  @override
  ConsumerState<TagScreen> createState() => _TagScreenState();
}

class _TagScreenState extends ConsumerState<TagScreen> {
  late final CameraService _camera = ref.read(cameraProvider);
  late final LiveAnalysis _live = LiveAnalysis(_camera, ref.read(analyzerProvider), ref.read(policyProvider));
  StreamSubscription<DetectedCode>? _codeSub;

  FlashMode _flash = FlashMode.off;
  bool _reading = false;
  bool _sheetOpen = false;
  String? _lastSeen;
  DateTime? _lastSeenAt;

  /// A tag the safeguard rejected; ignored until it leaves the frame.
  String? _rejected;
  DateTime? _rejectedAt;

  @override
  void initState() {
    super.initState();
    _camera.configure(scene: CameraScene.qrTag, codes: CodeMode.qr);
    _camera.start();
    _live.addListener(_onLive);
    _codeSub = _camera.codes.listen(_onCode);
  }

  @override
  void dispose() {
    _live.removeListener(_onLive);
    _live.dispose();
    _codeSub?.cancel();
    _camera.setTorch(false);
    super.dispose();
  }

  void _onLive() {
    _camera.setTorch(_flash.torch(lowLight: _live.lowLight));
    if (mounted) setState(() {});
  }

  /// Tags are read as soon as they're detected (R-T.1).
  void _onCode(DetectedCode code) {
    final tag = parseTagPayload(code.raw);
    if (tag == null) return;
    _lastSeen = tag;
    _lastSeenAt = DateTime.now();
    // A rejected tag is ignored while it stays in view; it's read again only
    // after it has been out of frame for 2 seconds.
    if (tag == _rejected) {
      final last = _rejectedAt;
      _rejectedAt = DateTime.now();
      if (last != null && _rejectedAt!.difference(last) < const Duration(seconds: 2)) return;
    }
    _read(tag);
  }

  /// The scan button: a fallback that reads the tag in frame.
  void _scanButton() {
    final seen = _lastSeen != null &&
        _lastSeenAt != null &&
        DateTime.now().difference(_lastSeenAt!) < const Duration(milliseconds: 1500);
    if (seen) {
      _rejected = null;
      _read(_lastSeen!);
    } else {
      showAppSnack('No QR tag found. Center the tag in the frame.');
    }
  }

  Future<void> _read(String tag) async {
    if (_reading || _sheetOpen || !mounted) return;
    setState(() => _reading = true);
    final repo = ref.read(repositoryProvider);
    final reference = ref.read(referenceProvider);
    final session = ref.read(sessionProvider.notifier);
    await Future<void>.delayed(const Duration(milliseconds: 500));
    if (!mounted) return;
    final linked = await repo.itemByTag(tag) ?? reference.historyByTag(tag);
    if (!mounted) return;
    setState(() => _reading = false);
    if (linked != null) {
      await _showInUse(tag, linked);
      return;
    }
    _codeSub?.cancel();
    session.tagRead(tag);
  }

  /// Safeguard: a tag that's already linked is never moved (R-T.7, R-T.18).
  Future<void> _showInUse(String tag, Item linked) async {
    _sheetOpen = true;
    _rejected = tag;
    _rejectedAt = DateTime.now();
    await showModalBottomSheet<void>(
      context: context,
      builder: (context) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 0, 24, 16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Icon(Symbols.warning_rounded, size: 40, fill: 1, color: context.status.warning),
              const SizedBox(height: 12),
              Text('$tag is already in use', textAlign: TextAlign.center, style: context.text.headlineSmall),
              const SizedBox(height: 8),
              Text(
                'This tag is linked to ${linked.name}. Use a different tag, and set this one aside for your manager.',
                textAlign: TextAlign.center,
                style: context.text.bodyMedium?.copyWith(color: context.colors.onSurfaceVariant),
              ),
              const SizedBox(height: 24),
              FilledButton.icon(
                onPressed: () => Navigator.pop(context),
                icon: const Icon(Symbols.qr_code_scanner_rounded),
                label: const Text('Use a different tag'),
              ),
            ],
          ),
        ),
      ),
    );
    _sheetOpen = false;
    _rejectedAt = DateTime.now();
  }

  Future<void> _enterManually() async {
    _sheetOpen = true;
    final tag = await showModalBottomSheet<String>(
      context: context,
      isScrollControlled: true,
      builder: (_) => const _ManualTagSheet(),
    );
    _sheetOpen = false;
    if (tag != null && mounted) {
      _rejected = null;
      await _read(tag);
    }
  }

  /// Close (X): Cancel this item? (spec 03 §6).
  Future<void> _close() async {
    final name = ref.read(sessionProvider).draft?.name ?? 'this item';
    final discard = await confirmDestructive(
      context,
      title: 'Cancel this item?',
      body: "The 5 photos of $name won't be saved. Other items in this batch stay as they are.",
      keepLabel: 'Keep scanning',
      discardLabel: 'Discard item',
    );
    if (discard) await ref.read(sessionProvider.notifier).discardItem();
  }

  @override
  Widget build(BuildContext context) {
    final draft = ref.watch(sessionProvider).draft;
    final detected = _lastSeenAt != null &&
        DateTime.now().difference(_lastSeenAt!) < const Duration(milliseconds: 800);
    final (pill, icon, tone) = _live.lowLight
        ? ('Too dark · turn on flash', Symbols.flash_on_rounded, PillTone.warning)
        : detected
            ? ('QR tag found', Symbols.check_circle_rounded, PillTone.ready)
            : ('Stick a QR tag on the item, then center it', Symbols.sell_rounded, PillTone.neutral);

    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _close();
      },
      child: Scaffold(
        backgroundColor: CameraColors.background,
        body: SafeArea(
          child: Column(
            children: [
              Padding(
                padding: const EdgeInsets.all(4),
                child: Row(
                  children: [
                    CameraIconButton(icon: Symbols.close_rounded, tooltip: 'Cancel', onPressed: _close),
                    const SizedBox(width: 4),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Assign QR tag',
                              style: context.text.titleMedium?.copyWith(color: CameraColors.onCamera)),
                          Text(draft?.name ?? '',
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: context.text.bodySmall?.copyWith(color: context.colors.outline)),
                        ],
                      ),
                    ),
                    if (_camera.isSimulated) const DemoControlsButton(),
                    CameraIconButton(
                      icon: _flash.icon,
                      tooltip: _flash.label,
                      onPressed: () => setState(() => _flash = _flash.next),
                      selected: _flash == FlashMode.on,
                    ),
                  ],
                ),
              ),
              Expanded(
                child: Stack(
                  fit: StackFit.expand,
                  children: [
                    CameraLayer(camera: _camera),
                    LayoutBuilder(builder: (context, c) {
                      final side = (c.maxWidth * 0.62).clamp(160.0, 320.0);
                      final h = (side / c.maxHeight).clamp(0.0, 0.8);
                      final w = (side / c.maxWidth).clamp(0.0, 0.9);
                      return ViewfinderFrame(
                        insets: EdgeInsets.fromLTRB((1 - w) / 2, (1 - h) / 2, (1 - w) / 2, (1 - h) / 2),
                        ready: detected || _reading,
                        warning: _live.lowLight,
                      );
                    }),
                    Positioned(
                      left: 16,
                      right: 16,
                      bottom: 16,
                      child: Center(child: GuidancePill(text: pill, icon: icon, tone: tone)),
                    ),
                    if (_reading)
                      ColoredBox(
                        color: CameraColors.scrim,
                        child: Center(
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const ExpressiveLoadingIndicator(size: 64, contained: true),
                              const SizedBox(height: 16),
                              Text('Reading tag…',
                                  style: context.text.titleMedium?.copyWith(color: CameraColors.onCamera)),
                            ],
                          ),
                        ),
                      ),
                  ],
                ),
              ),
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 20),
                child: Row(
                  children: [
                    Expanded(
                      child: Align(
                        alignment: Alignment.centerLeft,
                        child: TextButton.icon(
                          onPressed: _enterManually,
                          style: TextButton.styleFrom(foregroundColor: CameraColors.onCamera),
                          icon: const Icon(Symbols.keyboard_rounded),
                          label: const Text('Enter manually'),
                        ),
                      ),
                    ),
                    MorphingShutter(
                      onPressed: _scanButton,
                      busy: _reading,
                      semanticLabel: 'Scan QR tag',
                      icon: Symbols.qr_code_scanner_rounded,
                    ),
                    const Expanded(child: SizedBox.shrink()),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

/// "Enter QR tag manually" (spec 03 §4).
class _ManualTagSheet extends StatefulWidget {
  const _ManualTagSheet();

  @override
  State<_ManualTagSheet> createState() => _ManualTagSheetState();
}

class _ManualTagSheetState extends State<_ManualTagSheet> {
  final _digits = TextEditingController();
  bool _error = false;

  @override
  void initState() {
    super.initState();
    _digits.addListener(() => setState(() => _error = false));
  }

  @override
  void dispose() {
    _digits.dispose();
    super.dispose();
  }

  void _assign() {
    if (_digits.text.isEmpty) {
      setState(() => _error = true);
      return;
    }
    Navigator.pop(context, tagIdFromDigits(_digits.text));
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: EdgeInsets.fromLTRB(24, 0, 24, 24 + MediaQuery.viewInsetsOf(context).bottom),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text('Enter QR tag manually', style: context.text.headlineSmall),
          const SizedBox(height: 4),
          Text('Type the number printed under the QR code.',
              style: context.text.bodyMedium?.copyWith(color: context.colors.onSurfaceVariant)),
          const SizedBox(height: 20),
          TextField(
            controller: _digits,
            autofocus: true,
            keyboardType: TextInputType.number,
            inputFormatters: [digitsOnlyFormatter, LengthLimitingTextInputFormatter(12)],
            style: codeStyle(context.text.titleLarge!),
            onSubmitted: (_) => _assign(),
            decoration: InputDecoration(
              labelText: 'Tag number',
              prefixIcon: const Icon(Symbols.qr_code_2_rounded),
              prefixText: qrPrefix,
              hintText: '104231',
              helperText: 'Digits only · QR- is added for you',
              errorText: _error ? 'Enter the tag number to continue' : null,
            ),
          ),
          const SizedBox(height: 20),
          Row(
            children: [
              Expanded(child: OutlinedButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel'))),
              const SizedBox(width: 12),
              Expanded(
                child: FilledButton.icon(
                  onPressed: _assign,
                  icon: const Icon(Symbols.check_rounded),
                  label: const Text('Assign tag'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
