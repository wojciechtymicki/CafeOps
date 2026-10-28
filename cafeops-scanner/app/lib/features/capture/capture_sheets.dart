import 'package:flutter/services.dart' show LengthLimitingTextInputFormatter;
import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/theme/color.dart';
import '../../core/theme/type.dart';
import '../../core/util/input_formatters.dart';
import '../../domain/models.dart';
import 'manual_barcode_loop.dart';

/// What the manual barcode sheet ended with.
sealed class ManualBarcodeOutcome {
  const ManualBarcodeOutcome();
}

class ManualProductChosen extends ManualBarcodeOutcome {
  const ManualProductChosen(this.product);
  final Product product;
}

class ManualOpenCatalog extends ManualBarcodeOutcome {
  const ManualOpenCatalog();
}

/// "Enter barcode manually" with the validation loop (spec 02 §7.1).
/// Returns null on Cancel (R-C.41).
Future<ManualBarcodeOutcome?> showManualBarcodeSheet(
  BuildContext context,
  ManualBarcodeLoop loop,
) {
  return showModalBottomSheet<ManualBarcodeOutcome>(
    context: context,
    isScrollControlled: true,
    builder: (context) => _ManualBarcodeSheet(loop: loop),
  );
}

class _ManualBarcodeSheet extends StatefulWidget {
  const _ManualBarcodeSheet({required this.loop});
  final ManualBarcodeLoop loop;

  @override
  State<_ManualBarcodeSheet> createState() => _ManualBarcodeSheetState();
}

class _ManualBarcodeSheetState extends State<_ManualBarcodeSheet> {
  final _input = TextEditingController();
  String? _error;
  Product? _found;

  @override
  void initState() {
    super.initState();
    // Typing clears the message (R-C.14).
    _input.addListener(() => setState(() => _error = null));
  }

  @override
  void dispose() {
    _input.dispose();
    super.dispose();
  }

  void _check() {
    final result = widget.loop.check(_input.text);
    setState(() {
      switch (result) {
        case ManualCheckError(:final message):
          _error = message;
          _found = null;
        case ManualCheckFound(:final product):
          _found = product;
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final scheme = context.colors;
    return Padding(
      padding: EdgeInsets.fromLTRB(24, 0, 24, 24 + MediaQuery.viewInsetsOf(context).bottom),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text('Enter barcode manually', style: context.text.headlineSmall),
          const SizedBox(height: 4),
          Text('Type the number printed under the barcode.',
              style: context.text.bodyMedium?.copyWith(color: scheme.onSurfaceVariant)),
          const SizedBox(height: 20),
          if (_found == null) ...[
            TextField(
              controller: _input,
              autofocus: true,
              keyboardType: TextInputType.number,
              inputFormatters: [digitsOnlyFormatter, LengthLimitingTextInputFormatter(14)],
              style: codeStyle(context.text.titleLarge!),
              onSubmitted: (_) => _check(),
              decoration: InputDecoration(
                labelText: 'GTIN / UPC',
                prefixIcon: const Icon(Symbols.barcode_rounded),
                helperText: '${_input.text.length} digits',
                errorText: _error,
                errorMaxLines: 3,
              ),
            ),
            if (widget.loop.offerCatalog) ...[
              const SizedBox(height: 8),
              Align(
                alignment: Alignment.centerLeft,
                child: TextButton.icon(
                  onPressed: () => Navigator.pop(context, const ManualOpenCatalog()),
                  icon: const Icon(Symbols.search_rounded),
                  label: const Text('Find in catalog instead'),
                ),
              ),
            ],
            const SizedBox(height: 20),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: FilledButton.icon(
                    onPressed: _check,
                    icon: const Icon(Symbols.check_rounded),
                    label: const Text('Check'),
                  ),
                ),
              ],
            ),
          ] else ...[
            Card(
              color: scheme.secondaryContainer,
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Row(
                  children: [
                    Container(
                      width: 48,
                      height: 48,
                      decoration: ShapeDecoration(
                        shape: MaterialShapeBorder(shape: MaterialShapes.cookie6Sided),
                        color: context.status.successContainer,
                      ),
                      child: Icon(Symbols.inventory_2_rounded, color: context.status.onSuccessContainer),
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(_found!.name,
                              style: context.text.titleMedium?.copyWith(color: scheme.onSecondaryContainer)),
                          Text(_found!.gtin,
                              style: codeStyle(context.text.bodyMedium!)
                                  .copyWith(color: scheme.onSecondaryContainer)),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 20),
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    // Clears the field for another loop (R-C.39).
                    onPressed: () => setState(() {
                      _found = null;
                      _input.clear();
                    }),
                    child: const Text('Not this product'),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: FilledButton(
                    onPressed: () => Navigator.pop(context, ManualProductChosen(_found!)),
                    child: const Text('Use this product'),
                  ),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}

/// "Find in ingredient catalog" for items without a barcode (spec 02 §7.2).
Future<CatalogEntry?> showCatalogSheet(BuildContext context, List<CatalogEntry> catalog) {
  return showModalBottomSheet<CatalogEntry>(
    context: context,
    isScrollControlled: true,
    builder: (context) => _CatalogSheet(catalog: catalog),
  );
}

class _CatalogSheet extends StatefulWidget {
  const _CatalogSheet({required this.catalog});
  final List<CatalogEntry> catalog;

  @override
  State<_CatalogSheet> createState() => _CatalogSheetState();
}

class _CatalogSheetState extends State<_CatalogSheet> {
  final _query = TextEditingController();

  static const _icons = {
    'nutrition': Symbols.nutrition_rounded,
    'eco': Symbols.eco_rounded,
    'bakery_dining': Symbols.bakery_dining_rounded,
  };

  @override
  void initState() {
    super.initState();
    _query.addListener(() => setState(() {}));
  }

  @override
  void dispose() {
    _query.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final q = _query.text.trim().toLowerCase();
    final results = widget.catalog
        .where((c) => q.isEmpty || c.name.toLowerCase().contains(q) || c.category.toLowerCase().contains(q))
        .toList();
    return Padding(
      padding: EdgeInsets.only(bottom: MediaQuery.viewInsetsOf(context).bottom),
      child: ConstrainedBox(
        constraints: BoxConstraints(maxHeight: MediaQuery.sizeOf(context).height * 0.75),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(24, 0, 24, 16),
              child: Text('Find in ingredient catalog', style: context.text.headlineSmall),
            ),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: SearchBar(
                controller: _query,
                hintText: 'Search tomatoes, herbs, bakery…',
                leading: const Icon(Symbols.search_rounded),
                trailing: [
                  if (_query.text.isNotEmpty)
                    IconButton(
                      tooltip: 'Clear search',
                      onPressed: _query.clear,
                      icon: const Icon(Symbols.close_rounded),
                    ),
                ],
                elevation: const WidgetStatePropertyAll(0),
              ),
            ),
            const SizedBox(height: 8),
            Flexible(
              child: ListView(
                shrinkWrap: true,
                padding: const EdgeInsets.symmetric(horizontal: 8),
                children: [
                  for (final c in results)
                    ListTile(
                      leading: CircleAvatar(
                        backgroundColor: context.colors.secondaryContainer,
                        child: Icon(_icons[c.icon] ?? Symbols.grocery_rounded,
                            color: context.colors.onSecondaryContainer),
                      ),
                      title: Text(c.name),
                      subtitle: Text(c.category),
                      onTap: () => Navigator.pop(context, c),
                    ),
                  if (results.isEmpty)
                    Padding(
                      padding: const EdgeInsets.all(24),
                      child: Text('Nothing in the catalog matches.',
                          textAlign: TextAlign.center,
                          style: context.text.bodyMedium?.copyWith(color: context.colors.onSurfaceVariant)),
                    ),
                ],
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
              child: OutlinedButton(onPressed: () => Navigator.pop(context), child: const Text('Cancel')),
            ),
          ],
        ),
      ),
    );
  }
}

enum MatchChoice { skipToTag, keepScanning, back }

/// "Matches a recent scan" (spec 02 §7.3).
Future<MatchChoice> showDuplicateMatchSheet(
  BuildContext context, {
  required Item match,
  required String gtin,
  required String lot,
  required String bestBy,
}) async {
  final choice = await showModalBottomSheet<MatchChoice>(
    context: context,
    isScrollControlled: true,
    builder: (context) {
      final scheme = context.colors;
      final status = context.status;
      Widget check(String label, String value, bool same) => Padding(
            padding: const EdgeInsets.symmetric(vertical: 4),
            child: Row(
              children: [
                Icon(same ? Symbols.check_circle_rounded : Symbols.remove_circle_rounded,
                    size: 20, fill: 1, color: same ? status.success : scheme.onSurfaceVariant),
                const SizedBox(width: 12),
                Expanded(child: Text('$label ${same ? 'matches' : 'differs'}')),
                Text(value, style: codeStyle(context.text.bodyMedium!)),
              ],
            ),
          );
      final when = '${match.scannedAt.month}/${match.scannedAt.day}';
      return SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 0, 24, 16),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Align(
                alignment: Alignment.centerLeft,
                child: TextButton.icon(
                  onPressed: () => Navigator.pop(context, MatchChoice.back),
                  icon: const Icon(Symbols.chevron_left_rounded),
                  label: const Text('Back to photo'),
                ),
              ),
              Text('Matches a recent scan', style: context.text.headlineSmall),
              const SizedBox(height: 4),
              Text(
                'You can skip packaging, ingredients and nutrition photos and assign a QR tag now.',
                style: context.text.bodyMedium?.copyWith(color: scheme.onSurfaceVariant),
              ),
              const SizedBox(height: 16),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(16),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(match.name, style: context.text.titleMedium),
                      Text(
                        'Lot ${match.lot}${match.vendor == null ? '' : ' · ${match.vendor}'} · $when',
                        style: context.text.bodySmall?.copyWith(color: scheme.onSurfaceVariant),
                      ),
                      const Divider(height: 24),
                      check('GTIN', match.gtin, match.gtin == gtin),
                      check('Lot code', match.lot, match.lot == lot),
                      check('Best by', match.bestBy, match.bestBy == bestBy),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 12),
              ListTile(
                contentPadding: EdgeInsets.zero,
                leading: const Icon(Symbols.link_rounded),
                title: const Text('Reuses photos 3–5'),
                subtitle: const Text('Packaging · Ingredients · Nutrition'),
              ),
              const SizedBox(height: 8),
              FilledButton.icon(
                onPressed: () => Navigator.pop(context, MatchChoice.skipToTag),
                icon: const Icon(Symbols.qr_code_2_rounded),
                label: const Text('Skip to QR tag'),
              ),
              const SizedBox(height: 8),
              TextButton(
                onPressed: () => Navigator.pop(context, MatchChoice.keepScanning),
                child: const Text('Keep scanning steps 3–5'),
              ),
            ],
          ),
        ),
      );
    },
  );
  // Dragging down works like "Back to photo" (R-X.11).
  return choice ?? MatchChoice.back;
}
