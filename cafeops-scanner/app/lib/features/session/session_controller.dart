import 'package:flutter/foundation.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../app/providers.dart';
import '../../app/snack.dart';
import '../../data/storage/receiving_repository.dart';
import '../../domain/models.dart';

enum AppScreen { setup, capture, tag, tagAssigned }

@immutable
class SessionState {
  const SessionState({
    this.screen = AppScreen.setup,
    this.batch,
    this.draft,
    this.assignedTag,
    this.pendingResume,
  });

  final AppScreen screen;

  /// The active batch (R-X.6).
  final Batch? batch;

  /// The item being captured (R-C.26).
  final InProgressItem? draft;

  /// The tag read on Tag Assignment, before the item is saved (R-T.10).
  final String? assignedTag;

  /// An interrupted item found at launch, waiting for the resume prompt.
  final InProgressItem? pendingResume;

  SessionState copyWith({
    AppScreen? screen,
    Batch? batch,
    InProgressItem? draft,
    String? assignedTag,
    bool clearDraft = false,
    bool clearTag = false,
    bool clearResume = false,
  }) =>
      SessionState(
        screen: screen ?? this.screen,
        batch: batch ?? this.batch,
        draft: clearDraft ? null : (draft ?? this.draft),
        assignedTag: clearTag ? null : (assignedTag ?? this.assignedTag),
        pendingResume: clearResume ? null : pendingResume,
      );
}

/// Owns the core loop: which screen is showing, the active batch and the
/// item in progress. Every draft change is saved right away (R-C.28).
class SessionController extends Notifier<SessionState> {
  @override
  SessionState build() => const SessionState();

  ReceivingRepository get _repo => ref.read(repositoryProvider);

  /// Called once at launch with the stored draft, if any. Only the user who
  /// started it is offered to resume (R-C.29); sign-in is out of scope, so
  /// the fixed test user always matches [inferred].
  void offerResume(InProgressItem? draft) {
    if (draft == null || draft.owner != TestIdentity.user) return;
    state = SessionState(pendingResume: draft);
  }

  /// "Continue" in the resume prompt: back to the step the user left.
  Future<void> resume() async {
    final draft = state.pendingResume;
    if (draft == null) return;
    final batch = await _repo.getBatch(draft.batchId);
    state = SessionState(
      screen: draft.phase == DraftPhase.tag ? AppScreen.tag : AppScreen.capture,
      batch: batch,
      draft: draft,
    );
  }

  /// "Start new": the interrupted item is discarded and New receiving opens
  /// (R-C.27).
  Future<void> discardInterrupted() async {
    final draft = state.pendingResume ?? state.draft;
    if (draft != null) await _repo.discardDraft(draft);
    state = const SessionState();
  }

  bool get hasUnfinishedItem => state.draft != null || state.pendingResume != null;

  /// Back to the unfinished item, at the step it was left (R-C.35).
  void resumeOpenDraft() {
    if (state.pendingResume != null) {
      resume();
      return;
    }
    final draft = state.draft;
    if (draft == null) return;
    state = state.copyWith(
      screen: draft.phase == DraftPhase.tag ? AppScreen.tag : AppScreen.capture,
    );
  }

  Future<void> startBatch({
    required String? vendor,
    required String? po,
    required DateTime deliveryDate,
    required List<String> invoicePhotoIds,
    bool detailsSkipped = false,
  }) async {
    final batch = await _repo.createBatch(
      vendor: vendor,
      po: po,
      deliveryDate: deliveryDate,
      invoicePhotoIds: invoicePhotoIds,
      detailsSkipped: detailsSkipped,
    );
    final draft = InProgressItem(batchId: batch.id, owner: TestIdentity.user);
    await _repo.saveDraft(draft);
    state = SessionState(screen: AppScreen.capture, batch: batch, draft: draft);
  }

  Future<void> updateDraft(InProgressItem draft) async {
    state = state.copyWith(draft: draft);
    await _repo.saveDraft(draft);
  }

  /// Closing the camera keeps the item for resuming (R-C.26) and returns to
  /// the start screen (prototype build).
  void closeCamera() {
    state = SessionState(screen: AppScreen.setup, batch: state.batch, draft: state.draft);
  }

  Future<void> goToTag() async {
    final draft = state.draft!.copyWith(phase: DraftPhase.tag);
    await updateDraft(draft);
    state = state.copyWith(screen: AppScreen.tag, clearTag: true);
  }

  /// "Discard item" on Cancel this item? (spec 03 §6).
  Future<void> discardItem() async {
    final draft = state.draft;
    if (draft != null) await _repo.discardDraft(draft);
    state = SessionState(screen: AppScreen.setup, batch: state.batch);
    showAppSnack("${draft?.name ?? 'Item'} discarded. Photos weren't saved.");
  }

  void tagRead(String tag) {
    state = state.copyWith(screen: AppScreen.tagAssigned, assignedTag: tag);
  }

  /// Re-assign tag (new mode): release the tag, scan again (R-T.13).
  void reassignTag() {
    final old = state.assignedTag;
    state = state.copyWith(screen: AppScreen.tag, clearTag: true);
    if (old != null) showAppSnack('$old unassigned. Scan a new tag.');
  }

  Future<Item> _commit() async {
    return _repo.commitItem(
      draft: state.draft!,
      qrTag: state.assignedTag!,
      vendor: state.batch?.vendor,
    );
  }

  /// Scan next item (R-T.11).
  Future<void> scanNext() async {
    final tag = state.assignedTag!;
    final saved = state.draft!.savedThisSession + 1;
    await _commit();
    final draft = InProgressItem(
      batchId: state.batch!.id,
      owner: TestIdentity.user,
      savedThisSession: saved,
    );
    await _repo.saveDraft(draft);
    state = SessionState(screen: AppScreen.capture, batch: state.batch, draft: draft);
    showAppSnack('Item saved with $tag. Scan the next item.');
  }

  /// Finish scanning (R-T.12). Nothing is sent in the prototype, so the
  /// message uses the saved-on-device wording.
  Future<void> finish() async {
    final count = state.draft!.savedThisSession + 1;
    final vendor = state.batch?.vendor;
    await _commit();
    state = const SessionState();
    final items = count == 1 ? '1 item' : '$count items';
    showAppSnack(
      '${vendor == null ? 'Batch' : '$vendor batch'} saved. $items saved to local cache.',
      success: true,
    );
  }
}

final sessionProvider = NotifierProvider<SessionController, SessionState>(SessionController.new);
