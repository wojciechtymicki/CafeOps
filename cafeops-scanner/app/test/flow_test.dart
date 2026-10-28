import 'package:dock_scanner/app/snack.dart';
import 'package:dock_scanner/domain/models.dart';
import 'package:dock_scanner/features/capture/manual_barcode_loop.dart';
import 'package:dock_scanner/features/session/session_controller.dart';
import 'package:flutter_test/flutter_test.dart';

import 'support/test_app.dart';

void main() {
  testWidgets('New receiving: all three required fields are checked (R-S.8)', (tester) async {
    final app = await TestApp.pump(tester);
    expect(find.text('New receiving'), findsOneWidget);

    await tester.tap(find.text('Start receiving'));
    await tester.pump();
    expect(find.text('Add a photo of the invoice to continue'), findsOneWidget);
    expect(find.text('Enter the vendor to continue'), findsOneWidget);
    expect(find.text('Enter the PO number to continue'), findsOneWidget);
    expect(app.state.screen, AppScreen.setup);
  });

  testWidgets('New receiving shows which build runs; the update notice offers Reload', (tester) async {
    await TestApp.pump(tester);
    expect(find.text('Build dev'), findsOneWidget);

    var reloaded = false;
    showAppSnack('A new version is ready', actionLabel: 'Reload', onAction: () => reloaded = true);
    await tester.pump();
    await tester.pump(const Duration(seconds: 10));
    expect(find.text('A new version is ready'), findsOneWidget, reason: 'stays until acted on');
    await tester.tap(find.text('Reload'));
    expect(reloaded, isTrue);
  });

  testWidgets('Skip opens the camera in a batch without details (R-S.21)', (tester) async {
    final app = await TestApp.pump(tester);
    await tester.tap(find.text('Skip'));
    await app.settle(tester);
    expect(app.state.screen, AppScreen.capture);
    expect(app.state.batch!.detailsSkipped, isTrue);
    expect(find.text('Receiving'), findsOneWidget, reason: 'header fallback without a vendor');
    expect(find.text('Center the barcode in the frame'), findsOneWidget);
  });

  testWidgets('Step 1: a read barcode shows the product; none opens "Barcode not found"', (tester) async {
    final app = await TestApp.pump(tester);
    await tester.tap(find.text('Skip'));
    await app.settle(tester);

    // No barcode seen → "Barcode not found" with Enter manually (R-C.32).
    await tester.tap(find.bySemanticsLabel('Capture photo'));
    await app.settle(tester);
    expect(find.text('Barcode not found'), findsOneWidget);
    expect(find.text('Enter manually'), findsOneWidget);

    await tester.tap(find.text('Retake'));
    await app.settle(tester);
    expect(find.text('Barcode not found'), findsNothing);

    // A valid UPC read by the camera → product found, Next enabled.
    app.camera.emitCode('036000291452', 'upc_a');
    await tester.tap(find.bySemanticsLabel('Capture photo'));
    await app.settle(tester);
    expect(find.text('Image looks good'), findsOneWidget);
    expect(find.text('Facial Tissue 3-pack'), findsOneWidget);
    expect(find.text('Next step'), findsOneWidget);
  });

  testWidgets('A blurry capture needs a retake (R-C.12)', (tester) async {
    final app = await TestApp.pump(tester);
    await tester.tap(find.text('Skip'));
    await app.settle(tester);
    app.camera.nextBlurry = true;
    await tester.tap(find.bySemanticsLabel('Capture photo'));
    await app.settle(tester);
    expect(find.text('Retake needed'), findsOneWidget);
    expect(find.text('Blurry'), findsOneWidget);
  });

  Future<TestApp> atTagScreen(WidgetTester tester) async {
    final app = await TestApp.pump(tester);
    await tester.runAsync(() async {
      await app.session.startBatch(
        vendor: 'Sysco Foods',
        po: '4500-2479',
        deliveryDate: DateTime(2026, 10, 23),
        invoicePhotoIds: const ['p'],
      );
      await app.session.updateDraft(app.state.draft!.copyWith(
        name: 'Facial Tissue 3-pack',
        gtin: '00036000291452',
        lot: 'L1',
        bestBy: '10/24/2026',
        step: 5,
      ));
      await app.session.goToTag();
    });
    await app.settle(tester);
    expect(find.text('Assign QR tag'), findsOneWidget);
    return app;
  }

  testWidgets('Tag read → Tag Assigned → back ignored → Finish saves (R-T.1, R-T.20, R-T.12)', (tester) async {
    final app = await atTagScreen(tester);
    app.camera.emitCode('QR-104500', 'qr_code');
    await app.settle(tester);
    expect(find.text('QR-104500 assigned'), findsOneWidget);
    expect(find.text('Saved to local cache'), findsOneWidget);

    // System back is ignored on Tag Assigned.
    await tester.binding.handlePopRoute();
    await tester.pump();
    expect(find.text('QR-104500 assigned'), findsOneWidget);

    await tester.tap(find.text('Finish scanning'));
    await app.settle(tester);
    expect(app.state.screen, AppScreen.setup);
    expect(find.text('Sysco Foods batch saved. 1 item saved to local cache.'), findsOneWidget);
    final saved = await tester.runAsync(() => app.repo.itemByTag('QR-104500'));
    expect(saved!.name, 'Facial Tissue 3-pack');
  });

  testWidgets('A tag already in use only asks for a different tag (R-T.7)', (tester) async {
    final app = await atTagScreen(tester);
    app.camera.emitCode('QR-104118', 'qr_code'); // seeded CafeOps history
    await app.settle(tester);
    expect(find.text('QR-104118 is already in use'), findsOneWidget);
    expect(find.text('Use a different tag'), findsOneWidget);
    expect(find.text('Re-assign tag'), findsNothing);
    expect(app.state.screen, AppScreen.tag);
  });

  testWidgets('Scan next item saves and starts step 1 with a snackbar (R-T.11)', (tester) async {
    final app = await atTagScreen(tester);
    app.camera.emitCode('104600', 'qr_code');
    await app.settle(tester);
    await tester.tap(find.text('Scan next item'));
    await app.settle(tester);
    expect(app.state.screen, AppScreen.capture);
    expect(app.state.draft!.step, 1);
    expect(app.state.draft!.savedThisSession, 1);
    expect(find.text('Item saved with QR-104600. Scan the next item.'), findsOneWidget);
  });

  test('Manual barcode loop (spec 02 §7.1)', () {
    final loop = ManualBarcodeLoop(
      (g) => g == '00036000291452' ? const Product(gtin: '00036000291452', name: 'Tissue') : null,
    );
    expect((loop.check('') as ManualCheckError).message, ManualBarcodeLoop.msgEmpty);
    expect((loop.check('123') as ManualCheckError).message, ManualBarcodeLoop.msgLength);
    expect((loop.check('036000291453') as ManualCheckError).message, ManualBarcodeLoop.msgCheckDigit);
    expect(loop.offerCatalog, isTrue, reason: 'after 3 failed checks (R-C.40)');
    expect((loop.check('4006381333931') as ManualCheckError).message, ManualBarcodeLoop.msgNoProduct);
    final found = loop.check('036000291452');
    expect((found as ManualCheckFound).product.name, 'Tissue');
    expect(loop.offerCatalog, isFalse, reason: 'a success resets the count');
  });
}
