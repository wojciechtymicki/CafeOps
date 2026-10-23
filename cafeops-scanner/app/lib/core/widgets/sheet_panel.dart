import 'package:material_ui/material_ui.dart';

import '../theme/color.dart';
import '../theme/motion.dart';
import '../theme/shapes.dart';

/// A sheet surface with a drag handle; dragging it down runs [onDismiss]
/// (R-X.11: drag-down equals the secondary action).
class DragSheetPanel extends StatefulWidget {
  const DragSheetPanel({super.key, required this.child, required this.onDismiss});
  final Widget child;
  final VoidCallback onDismiss;

  @override
  State<DragSheetPanel> createState() => _DragSheetPanelState();
}

class _DragSheetPanelState extends State<DragSheetPanel> {
  double _dy = 0;

  @override
  Widget build(BuildContext context) {
    final curve = Motion.spatialDefault;
    return GestureDetector(
      onVerticalDragUpdate: (d) => setState(() => _dy = (_dy + d.delta.dy).clamp(0, 400)),
      onVerticalDragEnd: (_) {
        if (_dy > 80) widget.onDismiss();
        setState(() => _dy = 0);
      },
      child: AnimatedContainer(
        duration: _dy == 0 ? curve.duration : Duration.zero,
        curve: curve,
        transform: Matrix4.translationValues(0, _dy, 0),
        decoration: BoxDecoration(
          color: context.colors.surfaceContainerLow,
          borderRadius: const BorderRadius.vertical(top: Radius.circular(Corners.extraLarge)),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Semantics(
              label: 'Drag down to dismiss',
              child: Container(
                margin: const EdgeInsets.symmetric(vertical: 16),
                width: 32,
                height: 4,
                decoration: BoxDecoration(
                  color: context.colors.onSurfaceVariant.withValues(alpha: 0.4),
                  borderRadius: Corners.all(Corners.full),
                ),
              ),
            ),
            widget.child,
          ],
        ),
      ),
    );
  }
}
