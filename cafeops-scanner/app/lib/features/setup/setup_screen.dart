import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_symbols_icons/symbols.dart';
import 'package:material_ui/material_ui.dart';

import '../../app/build_info.dart';
import '../../app/providers.dart';
import '../../core/theme/color.dart';
import '../../core/theme/motion.dart';
import '../../core/theme/shapes.dart';
import '../../core/util/dates.dart';
import '../../core/util/input_formatters.dart';
import '../../core/widgets/dialogs.dart';
import '../../dev/demo_controls_sheet.dart';
import '../session/session_controller.dart';
import 'invoice_camera_screen.dart';
import 'invoice_pages.dart';

/// "New receiving": the start screen of the prototype (spec 01). Photograph
/// the invoice, type vendor, PO and date, then start receiving or skip.
class SetupScreen extends ConsumerStatefulWidget {
  const SetupScreen({super.key});

  @override
  ConsumerState<SetupScreen> createState() => _SetupScreenState();
}

class _SetupScreenState extends ConsumerState<SetupScreen> {
  final _pages = InvoicePages();
  final _vendor = TextEditingController();
  final _po = TextEditingController();
  final _vendorFocus = FocusNode();
  late DateTime _date = dateOnly(ref.read(clockProvider)());
  bool _tried = false;
  bool _busy = false;
  List<String> _knownVendors = const [];

  @override
  void initState() {
    super.initState();
    _vendorFocus.addListener(() => setState(() {}));
    _vendor.addListener(() => setState(() {}));
    _po.addListener(() => setState(() {}));
    _pages.addListener(() => setState(() {}));
    _loadVendors();
  }

  Future<void> _loadVendors() async {
    final fixtures = ref.read(referenceProvider).vendors;
    final history = await ref.read(repositoryProvider).vendorHistory();
    if (!mounted) return;
    setState(() => _knownVendors = {...fixtures, ...history}.toList());
  }

  @override
  void dispose() {
    _pages.dispose();
    _vendor.dispose();
    _po.dispose();
    _vendorFocus.dispose();
    super.dispose();
  }

  bool get _vendorMissing => _vendor.text.trim().isEmpty;
  bool get _poMissing => _po.text.trim().isEmpty;
  bool get _invoiceMissing => _pages.count == 0;

  /// Suggestions: case-insensitive "contains", the exact value excluded, at
  /// most 4 (spec 01 §3.4).
  List<String> get _suggestions {
    final q = _vendor.text.trim().toLowerCase();
    return _knownVendors
        .where(
          (v) =>
              q.isEmpty ||
              (v.toLowerCase().contains(q) && v.toLowerCase() != q),
        )
        .take(4)
        .toList();
  }

  Future<void> _openInvoiceCamera() async {
    FocusScope.of(context).unfocus();
    await Navigator.of(context).push(
      MaterialPageRoute<void>(
        fullscreenDialog: true,
        builder: (_) => InvoiceCameraScreen(pages: _pages),
      ),
    );
  }

  Future<void> _removePage(int n) async {
    final old = _pages.removeAt(n);
    await ref.read(repositoryProvider).deletePhotos([old.photoId]);
  }

  Future<void> _pickDate() async {
    final today = dateOnly(ref.read(clockProvider)());
    final picked = await showDatePicker(
      context: context,
      initialDate: _date,
      firstDate: earliestDeliveryDate(today),
      lastDate: today,
      currentDate: today,
      initialEntryMode: DatePickerEntryMode.calendarOnly,
      helpText: 'Select delivery date',
    );
    if (picked != null) setState(() => _date = dateOnly(picked));
  }

  /// Leaving with photographed pages asks first (R-S.18).
  Future<bool> _confirmDiscardPages() async {
    if (_pages.count == 0) return true;
    final n = _pages.count;
    final ok = await confirmDestructive(
      context,
      title: 'Discard invoice photos?',
      body:
          "The ${n == 1 ? '1 page' : '$n pages'} you photographed won't be saved.",
      keepLabel: 'Keep editing',
      discardLabel: 'Discard',
    );
    if (ok) {
      await ref
          .read(repositoryProvider)
          .deletePhotos(_pages.value.map((p) => p.photoId));
      _pages.clear();
    }
    return ok;
  }

  /// An unfinished item from an earlier camera session is never dropped
  /// silently [inferred]: resume it, or discard it explicitly.
  Future<bool> _resolveUnfinishedItem() async {
    final session = ref.read(sessionProvider.notifier);
    if (!session.hasUnfinishedItem) return true;
    final draft = ref.read(sessionProvider).draft;
    final resume = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        icon: Icon(
          Symbols.pending_actions_rounded,
          color: context.colors.primary,
        ),
        title: const Text(
          'Discard the unfinished item?',
          textAlign: TextAlign.center,
        ),
        content: Text(
          "${draft?.name ?? 'The item you were scanning'} isn't saved yet. "
          'Starting a new batch discards its photos.',
          textAlign: TextAlign.center,
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Resume item'),
          ),
          FilledButton(
            style: FilledButton.styleFrom(minimumSize: const Size(64, 48)),
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Discard'),
          ),
        ],
      ),
    );
    if (resume == null) return false;
    if (resume) {
      session.resumeOpenDraft();
      return false;
    }
    await session.discardInterrupted();
    return true;
  }

  Future<void> _start() async {
    setState(() => _tried = true);
    if (_invoiceMissing || _vendorMissing || _poMissing) return;
    if (!await _resolveUnfinishedItem()) return;
    setState(() => _busy = true);
    await ref
        .read(sessionProvider.notifier)
        .startBatch(
          vendor: _vendor.text.trim(),
          po: _po.text.trim(),
          deliveryDate: _date,
          invoicePhotoIds: _pages.value.map((p) => p.photoId).toList(),
        );
  }

  /// Skip creates a batch without details and opens the camera (R-S.21).
  Future<void> _skip() async {
    if (!await _confirmDiscardPages()) return;
    if (!mounted || !await _resolveUnfinishedItem()) return;
    setState(() => _busy = true);
    await ref
        .read(sessionProvider.notifier)
        .startBatch(
          vendor: null,
          po: null,
          deliveryDate: dateOnly(ref.read(clockProvider)()),
          invoicePhotoIds: const [],
          detailsSkipped: true,
        );
  }

  @override
  Widget build(BuildContext context) {
    final simulated = ref.watch(cameraProvider).isSimulated;
    final vendorFocused = _vendorFocus.hasFocus;
    final today = dateOnly(ref.read(clockProvider)());

    return PopScope(
      canPop: false,
      // System back: discard dialog when pages exist (R-S.22). The web app
      // can't close itself, so otherwise back does nothing here.
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _confirmDiscardPages();
      },
      child: Scaffold(
        appBar: AppBar(
          leadingWidth: 88,
          leading: Padding(
            padding: const EdgeInsets.only(left: 8),
            child: TextButton(
              onPressed: _busy ? null : _skip,
              child: const Text('Skip'),
            ),
          ),
          centerTitle: true,
          title: const Text('New receiving'),
          actions: [if (simulated) const DemoControlsButton(onCamera: false)],
        ),
        body: ListView(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
          // Fixed slots, so the vendor field keeps its place (and its text
          // input connection) when the other sections hide on focus.
          children: [
            _Collapsible(
              visible: !vendorFocused,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  _SectionHeader(
                    title: 'Delivery invoice / ticket',
                    subtitle: _pages.count == 0
                        ? 'Required for invoice matching in CafeOps'
                        : "${_pages.count} ${_pages.count == 1 ? 'page' : 'pages'} attached",
                  ),
                  const SizedBox(height: 12),
                  if (_pages.count == 0)
                    _PhotographInvoiceCard(
                      onTap: _openInvoiceCamera,
                      error: _tried && _invoiceMissing,
                    )
                  else
                    _PagesStrip(
                      pages: _pages,
                      onRemove: _removePage,
                      onAdd: _openInvoiceCamera,
                    ),
                  if (_tried && _invoiceMissing)
                    _ErrorText('Add a photo of the invoice to continue'),
                  const SizedBox(height: 28),
                  const _SectionHeader(
                    title: 'Details',
                    subtitle: 'Enter the details from the invoice',
                  ),
                  const SizedBox(height: 12),
                ],
              ),
            ),
            TextField(
              controller: _vendor,
              focusNode: _vendorFocus,
              textCapitalization: TextCapitalization.words,
              textInputAction: TextInputAction.next,
              decoration: InputDecoration(
                labelText: 'Vendor name',
                prefixIcon: const Icon(Symbols.local_shipping_rounded),
                errorText: _tried && _vendorMissing
                    ? 'Enter the vendor to continue'
                    : null,
              ),
            ),
            _Collapsible(
              visible: vendorFocused,
              child: _VendorSuggestions(
                suggestions: _suggestions,
                onPick: (v) {
                  _vendor.text = v;
                  _vendor.selection = TextSelection.collapsed(offset: v.length);
                  FocusScope.of(context).unfocus();
                },
              ),
            ),
            _Collapsible(
              visible: !vendorFocused,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const SizedBox(height: 16),
                  TextField(
                    controller: _po,
                    keyboardType: TextInputType.phone,
                    inputFormatters: [poInputFormatter],
                    decoration: InputDecoration(
                      labelText: 'PO number',
                      prefixIcon: const Icon(Symbols.receipt_long_rounded),
                      errorText: _tried && _poMissing
                          ? 'Enter the PO number to continue'
                          : null,
                    ),
                  ),
                  const SizedBox(height: 16),
                  _DateField(
                    date: _date,
                    help: deliveryDateHelp(_date, today),
                    onTap: _pickDate,
                  ),
                  // Which build the phone runs (set by tool/ship.sh).
                  Padding(
                    padding: const EdgeInsets.only(top: 32),
                    child: Text(
                      'Build $buildLabel',
                      textAlign: TextAlign.center,
                      style: Theme.of(context).textTheme.labelSmall?.copyWith(
                            color: Theme.of(context).colorScheme.onSurfaceVariant,
                          ),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
        bottomNavigationBar: vendorFocused
            ? null
            : SafeArea(
                child: Padding(
                  padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
                  child: FilledButton.icon(
                    onPressed: _busy ? null : _start,
                    icon: const Icon(Symbols.photo_camera_rounded),
                    label: const Text('Start receiving'),
                  ),
                ),
              ),
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  const _SectionHeader({required this.title, required this.subtitle});
  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: context.text.titleLarge),
        const SizedBox(height: 2),
        Text(
          subtitle,
          style: context.text.bodyMedium?.copyWith(
            color: context.colors.onSurfaceVariant,
          ),
        ),
      ],
    );
  }
}

class _ErrorText extends StatelessWidget {
  const _ErrorText(this.text);
  final String text;

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.fromLTRB(16, 8, 16, 0),
    child: Row(
      children: [
        Icon(
          Symbols.error_rounded,
          size: 18,
          color: context.colors.error,
          fill: 1,
        ),
        const SizedBox(width: 8),
        Expanded(
          child: Text(
            text,
            style: context.text.bodySmall?.copyWith(
              color: context.colors.error,
            ),
          ),
        ),
      ],
    ),
  );
}

class _PhotographInvoiceCard extends StatelessWidget {
  const _PhotographInvoiceCard({required this.onTap, required this.error});
  final VoidCallback onTap;
  final bool error;

  @override
  Widget build(BuildContext context) {
    final scheme = context.colors;
    return Material(
      color: scheme.surfaceContainer,
      shape: RoundedRectangleBorder(
        borderRadius: Corners.all(Corners.extraLarge),
        side: error
            ? BorderSide(color: scheme.error, width: 2)
            : BorderSide.none,
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: 32, horizontal: 24),
          child: Column(
            children: [
              Container(
                width: 88,
                height: 88,
                decoration: ShapeDecoration(
                  shape: MaterialShapeBorder(
                    shape: MaterialShapes.cookie9Sided,
                  ),
                  color: scheme.primaryContainer,
                ),
                child: Icon(
                  Symbols.document_scanner_rounded,
                  size: 40,
                  color: scheme.onPrimaryContainer,
                ),
              ),
              const SizedBox(height: 16),
              Text('Photograph the invoice', style: context.text.titleMedium),
              const SizedBox(height: 4),
              Text(
                'Snap every page. Multi-page paperwork is supported.',
                textAlign: TextAlign.center,
                style: context.text.bodyMedium?.copyWith(
                  color: scheme.onSurfaceVariant,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _PagesStrip extends StatelessWidget {
  const _PagesStrip({
    required this.pages,
    required this.onRemove,
    required this.onAdd,
  });
  final InvoicePages pages;
  final ValueChanged<int> onRemove;
  final VoidCallback onAdd;

  @override
  Widget build(BuildContext context) {
    final list = pages.value;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        SizedBox(
          height: 150,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: list.length,
            separatorBuilder: (_, _) => const SizedBox(width: 12),
            itemBuilder: (context, i) => _PageThumb(
              n: i + 1,
              page: list[i],
              onRemove: () => onRemove(i + 1),
            ),
          ),
        ),
        const SizedBox(height: 12),
        FilledButton.tonalIcon(
          onPressed: onAdd,
          icon: const Icon(Symbols.add_a_photo_rounded),
          label: const Text('Add more pages'),
        ),
      ],
    );
  }
}

class _PageThumb extends StatelessWidget {
  const _PageThumb({
    required this.n,
    required this.page,
    required this.onRemove,
  });
  final int n;
  final InvoicePage page;
  final VoidCallback onRemove;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 108,
      child: Stack(
        children: [
          Positioned.fill(
            child: ClipRRect(
              borderRadius: Corners.all(Corners.large),
              child: Image.memory(
                page.jpeg,
                fit: BoxFit.cover,
                cacheWidth: 240,
                gaplessPlayback: true,
              ),
            ),
          ),
          Positioned(
            left: 8,
            bottom: 8,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
              decoration: ShapeDecoration(
                shape: const StadiumBorder(),
                color: CameraColors.scrim,
              ),
              child: Text(
                'Page $n',
                style: context.text.labelMedium?.copyWith(
                  color: CameraColors.onCamera,
                ),
              ),
            ),
          ),
          Positioned(
            right: 0,
            top: 0,
            child: IconButton(
              tooltip: 'Remove page',
              onPressed: onRemove,
              style: IconButton.styleFrom(
                backgroundColor: CameraColors.scrim,
                foregroundColor: CameraColors.onCamera,
              ),
              icon: const Icon(Symbols.close_rounded, size: 18),
            ),
          ),
        ],
      ),
    );
  }
}

class _VendorSuggestions extends StatelessWidget {
  const _VendorSuggestions({required this.suggestions, required this.onPick});
  final List<String> suggestions;
  final ValueChanged<String> onPick;

  @override
  Widget build(BuildContext context) {
    final curve = Motion.spatialDefault;
    return AnimatedSize(
      duration: curve.duration,
      curve: curve,
      alignment: Alignment.topCenter,
      child: Padding(
        padding: const EdgeInsets.only(top: 8),
        child: Card(
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 8),
            child: suggestions.isEmpty
                ? ListTile(
                    leading: const Icon(Symbols.add_business_rounded),
                    title: const Text(
                      'New vendor · it will be added to CafeOps',
                    ),
                    textColor: context.colors.onSurfaceVariant,
                  )
                : Column(
                    children: [
                      for (final v in suggestions)
                        ListTile(
                          leading: const Icon(Symbols.history_rounded),
                          title: Text(v),
                          onTap: () => onPick(v),
                        ),
                    ],
                  ),
          ),
        ),
      ),
    );
  }
}

class _DateField extends StatelessWidget {
  const _DateField({
    required this.date,
    required this.help,
    required this.onTap,
  });
  final DateTime date;
  final String help;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: Corners.all(Corners.large),
      child: InputDecorator(
        decoration: InputDecoration(
          labelText: 'Delivery date',
          prefixIcon: const Icon(Symbols.calendar_today_rounded),
          suffixIcon: const Icon(Symbols.arrow_drop_down_rounded),
          helperText: help,
        ),
        child: Text(formatDeliveryDate(date), style: context.text.bodyLarge),
      ),
    );
  }
}

/// Shows or hides a section without changing the list's structure.
class _Collapsible extends StatelessWidget {
  const _Collapsible({required this.visible, required this.child});
  final bool visible;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final curve = Motion.spatialDefault;
    return AnimatedSize(
      duration: curve.duration,
      curve: curve,
      alignment: Alignment.topCenter,
      child: visible ? child : const SizedBox(width: double.infinity),
    );
  }
}
