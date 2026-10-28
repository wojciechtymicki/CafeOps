import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

/// Confirmation dialog in the pattern of "Cancel this item?" (R-X.12).
/// Returns true when the destructive action is chosen.
Future<bool> confirmDestructive(
  BuildContext context, {
  required String title,
  required String body,
  required String keepLabel,
  required String discardLabel,
  IconData icon = Symbols.delete_rounded,
}) async {
  final result = await showDialog<bool>(
    context: context,
    builder: (context) {
      final scheme = Theme.of(context).colorScheme;
      return AlertDialog(
        icon: Icon(icon, color: scheme.error),
        title: Text(title, textAlign: TextAlign.center),
        content: Text(body, textAlign: TextAlign.center),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context, false), child: Text(keepLabel)),
          FilledButton(
            style: FilledButton.styleFrom(
              backgroundColor: scheme.error,
              foregroundColor: scheme.onError,
              minimumSize: const Size(64, 48),
              padding: const EdgeInsets.symmetric(horizontal: 20),
            ),
            onPressed: () => Navigator.pop(context, true),
            child: Text(discardLabel),
          ),
        ],
      );
    },
  );
  return result ?? false;
}
