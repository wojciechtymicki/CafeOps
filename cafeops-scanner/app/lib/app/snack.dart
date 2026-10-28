import 'package:material_ui/material_ui.dart';

import '../core/theme/color.dart';

/// One snackbar at a time; a new one replaces the current one. Auto-dismiss
/// after about 4 seconds, with a close button (R-X.10).
final scaffoldMessengerKey = GlobalKey<ScaffoldMessengerState>();

/// With [actionLabel], the snackbar stays until the user acts on it or
/// closes it (the update notice).
void showAppSnack(String message, {bool success = false, String? actionLabel, VoidCallback? onAction}) {
  final messenger = scaffoldMessengerKey.currentState;
  if (messenger == null) return;
  final context = messenger.context;
  messenger
    ..hideCurrentSnackBar()
    ..showSnackBar(
      SnackBar(
        duration: actionLabel == null ? const Duration(milliseconds: 3800) : const Duration(days: 1),
        showCloseIcon: actionLabel != null,
        action: actionLabel == null ? null : SnackBarAction(label: actionLabel, onPressed: onAction ?? () {}),
        // Above the bottom actions (shutter, Start receiving, …).
        margin: const EdgeInsets.fromLTRB(16, 0, 16, 120),
        content: Row(
          children: [
            if (success) ...[
              Icon(Icons.check_circle, color: context.status.success, size: 20),
              const SizedBox(width: 12),
            ],
            Expanded(child: Text(message)),
          ],
        ),
      ),
    );
}
