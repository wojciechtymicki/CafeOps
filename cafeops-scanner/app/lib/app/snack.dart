import 'package:material_ui/material_ui.dart';

import '../core/theme/color.dart';

/// One snackbar at a time; a new one replaces the current one. Auto-dismiss
/// after about 4 seconds, with a close button (R-X.10).
final scaffoldMessengerKey = GlobalKey<ScaffoldMessengerState>();

void showAppSnack(String message, {bool success = false}) {
  final messenger = scaffoldMessengerKey.currentState;
  if (messenger == null) return;
  final context = messenger.context;
  messenger
    ..hideCurrentSnackBar()
    ..showSnackBar(
      SnackBar(
        duration: const Duration(milliseconds: 3800),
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
