import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import '../theme/color.dart';
import '../theme/motion.dart';
import '../theme/shapes.dart';
import 'expressive_loading_indicator.dart';

/// Shutter that morphs on press: circle at rest, a cookie shape while
/// pressed, and the loading indicator while the photo is checked.
class MorphingShutter extends StatefulWidget {
  const MorphingShutter({
    super.key,
    required this.onPressed,
    this.busy = false,
    this.semanticLabel = 'Capture photo',
    this.icon,
  });

  final VoidCallback? onPressed;
  final bool busy;
  final String semanticLabel;
  final IconData? icon;

  @override
  State<MorphingShutter> createState() => _MorphingShutterState();
}

class _MorphingShutterState extends State<MorphingShutter> {
  bool _down = false;

  @override
  Widget build(BuildContext context) {
    final scheme = context.colors;
    final shape = MaterialShapeBorder(
      shape: _down ? MaterialShapes.cookie12Sided : MaterialShapes.circle,
    );
    final curve = Motion.spatialFast;
    return Semantics(
      button: true,
      label: widget.semanticLabel,
      enabled: widget.onPressed != null && !widget.busy,
      child: GestureDetector(
        onTapDown: (_) => setState(() => _down = true),
        onTapCancel: () => setState(() => _down = false),
        onTapUp: (_) {
          setState(() => _down = false);
          if (!widget.busy) widget.onPressed?.call();
        },
        child: Container(
          width: 80,
          height: 80,
          padding: const EdgeInsets.all(6),
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            border: Border.all(color: CameraColors.onCamera, width: 3),
          ),
          child: AnimatedContainer(
            duration: curve.duration,
            curve: curve,
            decoration: ShapeDecoration(
              shape: shape,
              color: widget.busy ? scheme.primaryContainer : CameraColors.onCamera,
            ),
            child: Center(
              child: widget.busy
                  ? ExpressiveLoadingIndicator(size: 44, color: scheme.onPrimaryContainer)
                  : widget.icon == null
                      ? null
                      : Icon(widget.icon, color: Colors.black, size: 30),
            ),
          ),
        ),
      ),
    );
  }
}

/// The 5-step tracker on the capture screen (spec 02 §3).
class StepTracker extends StatelessWidget {
  const StepTracker({super.key, required this.current, required this.labels});

  final int current;
  final List<String> labels;

  @override
  Widget build(BuildContext context) {
    final scheme = context.colors;
    final status = context.status;
    return Row(
      children: [
        for (var i = 0; i < labels.length; i++) ...[
          Expanded(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                _Badge(n: i + 1, done: i + 1 < current, current: i + 1 == current),
                const SizedBox(height: 6),
                Text(
                  labels[i],
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  style: context.text.labelSmall?.copyWith(
                    color: i + 1 == current ? CameraColors.onCamera : scheme.outline,
                  ),
                ),
              ],
            ),
          ),
          if (i < labels.length - 1)
            Padding(
              padding: const EdgeInsets.only(bottom: 20),
              child: SizedBox(
                width: 10,
                child: Divider(
                  thickness: 2,
                  color: i + 1 < current ? status.success : scheme.outlineVariant,
                ),
              ),
            ),
        ],
      ],
    );
  }
}

class _Badge extends StatelessWidget {
  const _Badge({required this.n, required this.done, required this.current});
  final int n;
  final bool done;
  final bool current;

  @override
  Widget build(BuildContext context) {
    final status = context.status;
    final scheme = context.colors;
    final curve = Motion.spatialDefault;
    return AnimatedScale(
      scale: current ? 1.12 : 1,
      duration: curve.duration,
      curve: curve,
      child: AnimatedContainer(
        duration: curve.duration,
        curve: curve,
        width: 30,
        height: 30,
        decoration: ShapeDecoration(
          shape: MaterialShapeBorder(
            shape: done
                ? MaterialShapes.cookie4Sided
                : current
                    ? MaterialShapes.sunny
                    : MaterialShapes.circle,
            side: done || current
                ? BorderSide.none
                : BorderSide(color: scheme.outline, width: 1.5),
          ),
          color: done
              ? status.successContainer
              : current
                  ? CameraColors.onCamera
                  : Colors.transparent,
        ),
        child: Center(
          child: done
              ? Icon(Symbols.check_rounded, size: 18, color: status.onSuccessContainer, weight: 700)
              : Text(
                  '$n',
                  style: context.text.labelLarge?.copyWith(
                    color: current ? Colors.black : scheme.outline,
                  ),
                ),
        ),
      ),
    );
  }
}

enum PillTone { neutral, ready, warning, error }

/// The guidance pill over the viewfinder.
class GuidancePill extends StatelessWidget {
  const GuidancePill({super.key, required this.text, required this.icon, this.tone = PillTone.neutral});

  final String text;
  final IconData icon;
  final PillTone tone;

  @override
  Widget build(BuildContext context) {
    final status = context.status;
    final scheme = context.colors;
    final (bg, fg) = switch (tone) {
      PillTone.neutral => (CameraColors.pill, CameraColors.onCamera),
      PillTone.ready => (status.successContainer, status.onSuccessContainer),
      PillTone.warning => (status.warningContainer, status.onWarningContainer),
      PillTone.error => (scheme.errorContainer, scheme.onErrorContainer),
    };
    final curve = Motion.effectsDefault;
    return Semantics(
      liveRegion: true,
      child: AnimatedContainer(
        duration: curve.duration,
        curve: curve,
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
        decoration: ShapeDecoration(shape: const StadiumBorder(), color: bg),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 20, color: fg, fill: 1),
            const SizedBox(width: 8),
            Flexible(
              child: Text(text, style: context.text.labelLarge?.copyWith(color: fg)),
            ),
          ],
        ),
      ),
    );
  }
}

/// The framing region drawn over the viewfinder, with an optional
/// rule-of-thirds grid.
class ViewfinderFrame extends StatelessWidget {
  const ViewfinderFrame({
    super.key,
    required this.insets,
    required this.ready,
    this.grid = false,
    this.warning = false,
  });

  /// Fractions of width/height (left, top, right, bottom).
  final EdgeInsets insets;
  final bool ready;
  final bool grid;
  final bool warning;

  @override
  Widget build(BuildContext context) {
    final status = context.status;
    final color = warning
        ? status.warning
        : ready
            ? status.success
            : CameraColors.onCamera;
    return LayoutBuilder(
      builder: (context, c) {
        final rect = Rect.fromLTRB(
          c.maxWidth * insets.left,
          c.maxHeight * insets.top,
          c.maxWidth * (1 - insets.right),
          c.maxHeight * (1 - insets.bottom),
        );
        return Stack(
          children: [
            if (grid) Positioned.fill(child: CustomPaint(painter: _GridPainter())),
            Positioned.fromRect(
              rect: rect,
              child: AnimatedContainer(
                duration: Motion.effectsDefault.duration,
                curve: Motion.effectsDefault,
                decoration: BoxDecoration(
                  borderRadius: Corners.all(Corners.extraLarge),
                  border: Border.all(color: color, width: 3),
                ),
              ),
            ),
          ],
        );
      },
    );
  }
}

class _GridPainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    final p = Paint()
      ..color = const Color(0x66FFFFFF)
      ..strokeWidth = 1;
    for (var i = 1; i < 3; i++) {
      final x = size.width * i / 3, y = size.height * i / 3;
      canvas.drawLine(Offset(x, 0), Offset(x, size.height), p);
      canvas.drawLine(Offset(0, y), Offset(size.width, y), p);
    }
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}

/// Round icon button styled for the black camera chrome.
class CameraIconButton extends StatelessWidget {
  const CameraIconButton({
    super.key,
    required this.icon,
    required this.tooltip,
    required this.onPressed,
    this.selected = false,
  });

  final IconData icon;
  final String tooltip;
  final VoidCallback? onPressed;
  final bool selected;

  @override
  Widget build(BuildContext context) {
    return IconButton(
      tooltip: tooltip,
      onPressed: onPressed,
      isSelected: selected,
      style: IconButton.styleFrom(
        foregroundColor: selected ? Colors.black : CameraColors.onCamera,
        backgroundColor: selected ? CameraColors.onCamera : Colors.transparent,
        minimumSize: const Size(48, 48),
      ),
      icon: Icon(icon),
    );
  }
}

/// One quality check row in a review sheet ("Sharpness · Sharp").
class QualityCheckRow extends StatelessWidget {
  const QualityCheckRow({
    super.key,
    required this.icon,
    required this.label,
    required this.value,
    this.tone = PillTone.ready,
  });

  final IconData icon;
  final String label;
  final String value;
  final PillTone tone;

  @override
  Widget build(BuildContext context) {
    final status = context.status;
    final scheme = context.colors;
    final color = switch (tone) {
      PillTone.ready => status.success,
      PillTone.warning => status.warning,
      PillTone.error => scheme.error,
      PillTone.neutral => scheme.onSurfaceVariant,
    };
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          Icon(icon, size: 20, color: scheme.onSurfaceVariant),
          const SizedBox(width: 12),
          Expanded(child: Text(label, style: context.text.bodyMedium)),
          Text(value, style: context.text.labelLarge?.copyWith(color: color)),
        ],
      ),
    );
  }
}
