/// QR tag IDs: `QR-` + digits (R-T.2, R-T.4). Six digits for now, but the
/// length isn't enforced because the format may change [decided].
library;

const qrPrefix = 'QR-';

/// The tag ID for digits typed in the manual sheet.
String tagIdFromDigits(String digits) => '$qrPrefix$digits';

/// Reads a scanned QR payload. Accepts `QR-<digits>` (any case) or bare
/// digits; anything else isn't a tag [inferred].
String? parseTagPayload(String raw) {
  final s = raw.trim();
  final m = RegExp(r'^(?:qr-)?(\d{3,})$', caseSensitive: false).firstMatch(s);
  return m == null ? null : tagIdFromDigits(m[1]!);
}
