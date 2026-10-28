import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import '../../app/snack.dart';
import '../../core/theme/color.dart';
import '../../core/theme/motion.dart';
import '../../core/theme/type.dart';
import '../../data/storage/receiving_repository.dart';
import '../session/session_controller.dart';

/// Tag Assigned: confirm the tag, then scan the next item or finish
/// (spec 03 §7). No close button (R-T.19); system back is ignored (R-T.20).
class TagAssignedScreen extends ConsumerStatefulWidget {
  const TagAssignedScreen({super.key});

  @override
  ConsumerState<TagAssignedScreen> createState() => _TagAssignedScreenState();
}

class _TagAssignedScreenState extends ConsumerState<TagAssignedScreen> {
  bool _busy = false;

  Future<void> _run(Future<void> Function() action) async {
    if (_busy) return;
    setState(() => _busy = true);
    try {
      await action();
    } on TagInUseException catch (e) {
      // Another item took this tag in the meantime: scan a different one.
      ref.read(sessionProvider.notifier).reassignTag();
      showAppSnack('${e.tag} is already in use. Use a different tag.');
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(sessionProvider);
    final draft = state.draft;
    final tag = state.assignedTag;
    if (draft == null || tag == null) return const SizedBox.shrink();
    final session = ref.read(sessionProvider.notifier);
    final scheme = context.colors;

    return PopScope(
      canPop: false,
      child: Scaffold(
        body: SafeArea(
          child: ListView(
            padding: const EdgeInsets.fromLTRB(24, 32, 24, 24),
            children: [
              const Center(child: _AssignedHero()),
              const SizedBox(height: 20),
              Text('$tag assigned', textAlign: TextAlign.center, style: context.text.headlineMedium),
              const SizedBox(height: 8),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Icon(Symbols.smartphone_rounded, size: 18, color: scheme.onSurfaceVariant),
                  const SizedBox(width: 6),
                  // Nothing is sent in the prototype: saved-on-device wording.
                  Text('Saved to local cache',
                      style: context.text.bodyMedium?.copyWith(color: scheme.onSurfaceVariant)),
                ],
              ),
              const SizedBox(height: 28),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(20),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(draft.name ?? '', style: context.text.titleLarge),
                      const SizedBox(height: 8),
                      Row(
                        children: [
                          Icon(Symbols.qr_code_2_rounded, size: 20, color: scheme.primary),
                          const SizedBox(width: 8),
                          Text(tag, style: codeStyle(context.text.titleMedium!).copyWith(color: scheme.primary)),
                        ],
                      ),
                      const Divider(height: 28),
                      _Meta('GTIN', draft.gtin ?? '—', code: true),
                      _Meta('Lot code', draft.lot ?? '—', code: true),
                      _Meta('Vendor', state.batch?.vendor ?? '—'),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 12),
              Center(
                child: TextButton.icon(
                  onPressed: _busy ? null : session.reassignTag,
                  icon: const Icon(Symbols.swap_horiz_rounded),
                  label: const Text('Re-assign tag'),
                ),
              ),
            ],
          ),
        ),
        bottomNavigationBar: SafeArea(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(24, 8, 24, 16),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                FilledButton.icon(
                  onPressed: _busy ? null : () => _run(session.scanNext),
                  icon: const Icon(Symbols.photo_camera_rounded),
                  label: const Text('Scan next item'),
                ),
                const SizedBox(height: 12),
                OutlinedButton.icon(
                  onPressed: _busy ? null : () => _run(session.finish),
                  icon: const Icon(Symbols.done_all_rounded),
                  label: const Text('Finish scanning'),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _Meta extends StatelessWidget {
  const _Meta(this.label, this.value, {this.code = false});
  final String label;
  final String value;
  final bool code;

  @override
  Widget build(BuildContext context) {
    final base = context.text.bodyLarge!;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        children: [
          Expanded(
            child: Text(label, style: context.text.bodyMedium?.copyWith(color: context.colors.onSurfaceVariant)),
          ),
          Text(value, style: code ? codeStyle(base) : base),
        ],
      ),
    );
  }
}

/// Burst morphing into a circle with a check: the Expressive confirmation.
class _AssignedHero extends StatelessWidget {
  const _AssignedHero();

  @override
  Widget build(BuildContext context) {
    final status = context.status;
    final curve = Motion.spatialSlow;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: curve.duration,
      curve: curve,
      builder: (context, t, _) {
        final shape = ShapeBorder.lerp(
          MaterialShapeBorder(shape: MaterialShapes.softBurst),
          MaterialShapeBorder(shape: MaterialShapes.cookie9Sided),
          t.clamp(0.0, 1.0),
        )!;
        return Transform.scale(
          scale: 0.6 + 0.4 * t,
          child: Container(
            width: 112,
            height: 112,
            decoration: ShapeDecoration(shape: shape, color: status.successContainer),
            child: Opacity(
              opacity: t.clamp(0.0, 1.0),
              child: Icon(Symbols.check_rounded, size: 56, weight: 700, color: status.onSuccessContainer),
            ),
          ),
        );
      },
    );
  }
}
