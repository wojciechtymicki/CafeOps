import '../../core/util/gs1.dart';
import '../../domain/models.dart';

/// Result of one Check in the manual barcode loop (spec 02 §7.1).
sealed class ManualCheck {
  const ManualCheck();
}

class ManualCheckError extends ManualCheck {
  const ManualCheckError(this.message);
  final String message;
}

class ManualCheckFound extends ManualCheck {
  const ManualCheckFound(this.product);
  final Product product;
}

/// The validation loop for typed barcodes: length, GS1 check digit, product
/// lookup, then the user confirms the product. Pure logic, for testing.
class ManualBarcodeLoop {
  ManualBarcodeLoop(this.lookup);

  /// Finds a product by its 14-digit GTIN.
  final Product? Function(String gtin14) lookup;

  /// Failed checks in a row (R-C.40).
  int failures = 0;

  /// After 3 failed checks the sheet also offers the catalog (R-C.40).
  bool get offerCatalog => failures >= 3;

  static const msgEmpty = 'Enter the barcode number';
  static const msgLength = 'A barcode has 8, 12, 13 or 14 digits';
  static const msgCheckDigit = "This number doesn't add up. Check the digits against the label.";
  static const msgNoProduct = 'No product with this barcode. Check the number, or retake the photo.';

  ManualCheck check(String input) {
    final message = switch (checkGtinInput(input)) {
      GtinCheck.empty => msgEmpty,
      GtinCheck.badLength => msgLength,
      GtinCheck.badCheckDigit => msgCheckDigit,
      GtinCheck.ok => null,
    };
    if (message != null) {
      failures++;
      return ManualCheckError(message);
    }
    // Lookups use the padded form (R-C.42). A miss is a typing mistake, not
    // a new product (R-C.43).
    final product = lookup(padGtin14(input));
    if (product == null) {
      failures++;
      return const ManualCheckError(msgNoProduct);
    }
    failures = 0;
    return ManualCheckFound(product);
  }
}
