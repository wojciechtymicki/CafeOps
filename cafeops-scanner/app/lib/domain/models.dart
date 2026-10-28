import 'package:flutter/foundation.dart';

/// Domain models for the core loop (spec 04 §8). All immutable; maps are the
/// IndexedDB representation.

/// Who is signed in. Sign-in is out of scope for the prototype, so a fixed
/// test user and device are used [inferred] (spec 04 §2.1).
abstract final class TestIdentity {
  static const user = 'Test receiver';
  static const device = 'Dock Scanner #1';
}

@immutable
class Batch {
  const Batch({
    required this.id,
    required this.deliveryDate,
    required this.createdAt,
    this.vendor,
    this.po,
    this.invoicePhotoIds = const [],
    this.detailsSkipped = false,
    this.createdBy = TestIdentity.user,
    this.status = 'unsynced',
  });

  final String id;
  final String? vendor;
  final String? po;
  final DateTime deliveryDate;
  final List<String> invoicePhotoIds;
  final DateTime createdAt;
  final String createdBy;
  final bool detailsSkipped;
  final String status;

  Map<String, Object?> toMap() => {
        'id': id,
        'vendor': vendor,
        'po': po,
        'deliveryDate': deliveryDate.millisecondsSinceEpoch,
        'invoicePhotoIds': invoicePhotoIds,
        'createdAt': createdAt.millisecondsSinceEpoch,
        'createdBy': createdBy,
        'detailsSkipped': detailsSkipped,
        'status': status,
      };

  factory Batch.fromMap(Map m) => Batch(
        id: m['id'] as String,
        vendor: m['vendor'] as String?,
        po: m['po'] as String?,
        deliveryDate: DateTime.fromMillisecondsSinceEpoch(m['deliveryDate'] as int),
        invoicePhotoIds: List<String>.from(m['invoicePhotoIds'] as List? ?? const []),
        createdAt: DateTime.fromMillisecondsSinceEpoch(m['createdAt'] as int),
        createdBy: m['createdBy'] as String? ?? TestIdentity.user,
        detailsSkipped: m['detailsSkipped'] as bool? ?? false,
        status: m['status'] as String? ?? 'unsynced',
      );
}

@immutable
class Item {
  const Item({
    required this.id,
    required this.batchId,
    required this.name,
    required this.gtin,
    required this.lot,
    required this.bestBy,
    required this.photoIds,
    required this.qrTag,
    required this.scannedAt,
    this.vendor,
    this.photosReused = false,
    this.scannedBy = TestIdentity.user,
    this.device = TestIdentity.device,
    this.status = 'local',
  });

  final String id;
  final String batchId;
  final String name;

  /// 14-digit GTIN, or "—" for catalog items without a barcode.
  final String gtin;
  final String lot;
  final String bestBy;

  /// Five photo ids, one per step. Null for step 1 of catalog items.
  final List<String?> photoIds;
  final bool photosReused;
  final String qrTag;
  final DateTime scannedAt;
  final String scannedBy;
  final String device;
  final String status;

  /// Vendor of the item's batch, kept for the duplicate-match line.
  final String? vendor;

  String get gtinLot => '$gtin|$lot';

  Map<String, Object?> toMap() => {
        'id': id,
        'batchId': batchId,
        'name': name,
        'gtin': gtin,
        'lot': lot,
        'bestBy': bestBy,
        'gtinLot': gtinLot,
        'photoIds': photoIds,
        'photosReused': photosReused,
        'qrTag': qrTag,
        'scannedAt': scannedAt.millisecondsSinceEpoch,
        'scannedBy': scannedBy,
        'device': device,
        'status': status,
        'vendor': vendor,
      };

  factory Item.fromMap(Map m) => Item(
        id: m['id'] as String,
        batchId: m['batchId'] as String,
        name: m['name'] as String,
        gtin: m['gtin'] as String,
        lot: m['lot'] as String,
        bestBy: m['bestBy'] as String,
        photoIds: List<String?>.from(m['photoIds'] as List),
        photosReused: m['photosReused'] as bool? ?? false,
        qrTag: m['qrTag'] as String,
        scannedAt: DateTime.fromMillisecondsSinceEpoch(m['scannedAt'] as int),
        scannedBy: m['scannedBy'] as String? ?? TestIdentity.user,
        device: m['device'] as String? ?? TestIdentity.device,
        status: m['status'] as String? ?? 'local',
        vendor: m['vendor'] as String?,
      );
}

enum DraftPhase { capture, tag }

/// The item being captured, saved continuously so it can be resumed after
/// the app closes (R-C.26, R-C.28).
@immutable
class InProgressItem {
  const InProgressItem({
    required this.batchId,
    required this.owner,
    this.step = 1,
    this.phase = DraftPhase.capture,
    this.name,
    this.gtin,
    this.lot,
    this.bestBy,
    this.photoIds = const [null, null, null, null, null],
    this.photosReused = false,
    this.savedThisSession = 0,
  });

  final String batchId;
  final String owner;
  final int step;
  final DraftPhase phase;
  final String? name;
  final String? gtin;
  final String? lot;
  final String? bestBy;
  final List<String?> photoIds;
  final bool photosReused;

  /// Items saved earlier in the same camera session (R-X.7).
  final int savedThisSession;

  /// Photos this draft owns, i.e. not reused from another item.
  List<String> get ownPhotoIds => [
        for (var i = 0; i < photoIds.length; i++)
          if (photoIds[i] != null && !(photosReused && i >= 2)) photoIds[i]!,
      ];

  InProgressItem copyWith({
    int? step,
    DraftPhase? phase,
    String? name,
    String? gtin,
    String? lot,
    String? bestBy,
    List<String?>? photoIds,
    bool? photosReused,
    int? savedThisSession,
  }) =>
      InProgressItem(
        batchId: batchId,
        owner: owner,
        step: step ?? this.step,
        phase: phase ?? this.phase,
        name: name ?? this.name,
        gtin: gtin ?? this.gtin,
        lot: lot ?? this.lot,
        bestBy: bestBy ?? this.bestBy,
        photoIds: photoIds ?? this.photoIds,
        photosReused: photosReused ?? this.photosReused,
        savedThisSession: savedThisSession ?? this.savedThisSession,
      );

  InProgressItem withPhoto(int step, String id) {
    final ids = [...photoIds];
    ids[step - 1] = id;
    return copyWith(photoIds: ids);
  }

  Map<String, Object?> toMap() => {
        'batchId': batchId,
        'owner': owner,
        'step': step,
        'phase': phase.name,
        'name': name,
        'gtin': gtin,
        'lot': lot,
        'bestBy': bestBy,
        'photoIds': photoIds,
        'photosReused': photosReused,
        'savedThisSession': savedThisSession,
      };

  factory InProgressItem.fromMap(Map m) => InProgressItem(
        batchId: m['batchId'] as String,
        owner: m['owner'] as String,
        step: m['step'] as int,
        phase: DraftPhase.values.byName(m['phase'] as String),
        name: m['name'] as String?,
        gtin: m['gtin'] as String?,
        lot: m['lot'] as String?,
        bestBy: m['bestBy'] as String?,
        photoIds: List<String?>.from(m['photoIds'] as List),
        photosReused: m['photosReused'] as bool? ?? false,
        savedThisSession: m['savedThisSession'] as int? ?? 0,
      );
}

@immutable
class StoredPhoto {
  const StoredPhoto({
    required this.id,
    required this.jpeg,
    required this.width,
    required this.height,
  });

  final String id;
  final Uint8List jpeg;
  final int width;
  final int height;
}

@immutable
class Product {
  const Product({required this.gtin, required this.name});
  final String gtin;
  final String name;
}

@immutable
class CatalogEntry {
  const CatalogEntry({
    required this.name,
    required this.category,
    required this.icon,
  });
  final String name;
  final String category;
  final String icon;
}
