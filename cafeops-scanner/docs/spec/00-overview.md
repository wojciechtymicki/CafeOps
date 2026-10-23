# Dock Scanner: functional spec (overview)

This spec describes what the app **does**: behavior, rules, states and data. It does not describe visual styling. Color is mentioned only where it carries meaning.

## Scope

The current focus is the **core receiving loop**, which is the bulk of the app:

1. **Session setup**: photograph the invoice, confirm vendor, PO and date, and open a batch.
2. **Capture**: the 5 guided photos for each item.
3. **Tagging**: link each item to a QR tag, which saves it; then scan the next item or finish.

Everything else in the design (sign in, Dashboard, Intake Logs, Batch Detail, Item Detail, Profile, and the full status model) is kept in [context/](context/README.md). It is reference material for later; don't build it now. Where the core flows touch those screens, [Shared rules §2](04-shared-rules-and-data.md#2-scope-boundary) says how to handle the boundary.

## Source

| | |
|---|---|
| Design | Claude Design project `d46a7bed-f2b2-4d57-9204-aa43c69c4972`, file **`Dock Scanner.dc.html`** (Dock Scanner Mobile Prototype) |
| Local copy | [`cafeops-scanner/design/`](../../design/), exported as a zip (only the HTML and README are in git) |
| Context brief | `scanner.rtf`, the same text as [`design/README.md`](../../design/README.md) |
| Date read | 2026-10-22 |
| Target platform | Android phones; Flutter with Material 3 Expressive |
| Audience | Developers implementing the Flutter app. Also usable by design and PM for review. |

### How to read the tags

- **[observed]**: visible in the design (copy, controls or prototype logic).
- **[inferred]**: an assumption that fills a gap. Confirm before building.
- **[decided]**: confirmed by the product owner. Overrides the prototype where they differ (see [Decisions](#decisions)).
- **R-x.n** is a rule and **Q-x.n** an open question. The prefix shows the file:

  | Prefix | File |
  |---|---|
  | **S** | session setup |
  | **C** | capture |
  | **T** | tagging |
  | **X** | shared rules |
  | numeric (e.g. `Q-10.3`) | a [context/](context/README.md) file |

- Bold names (for example **Batch Detail**) are screen names from the design.

## Files

| File | Covers |
|---|---|
| [01-session-setup.md](01-session-setup.md) | Session Entry Modal ("New receiving"), invoice camera, date picker, vendor / PO / date rules |
| [02-item-capture.md](02-item-capture.md) | Guided Camera Scanner (5 steps), manual barcode, catalog, duplicate match, resume after relaunch; fix mode (deferred) |
| [03-qr-tagging.md](03-qr-tagging.md) | Tag Assignment, manual tag, tag conflict, cancel item, Tag Assigned; reassign mode (deferred) |
| [04-shared-rules-and-data.md](04-shared-rules-and-data.md) | Scope boundary, storage and upload, active batch, navigation, feedback, data model |
| [context/](context/README.md) | The rest of the app, for later |

## Decisions

Answers from the product owner. Each one is applied in the files listed.

| Date | Question | Decision | Applied in |
|---|---|---|---|
| 2026-10-22 | Q-T.1, Q-10.7 | Items upload one by one as soon as they're tagged while online. | [03](03-qr-tagging.md), [04](04-shared-rules-and-data.md), [context/sync](context/sync-and-status-model.md) |
| 2026-10-22 | Q-10.1 | Sync starts automatically when the phone gets its connection back. | [04](04-shared-rules-and-data.md), [context/sync](context/sync-and-status-model.md) |
| 2026-10-22 | Q-10.2 | Review results, and how they reach the device, belong to another part of the system and are out of scope. | [context/sync](context/sync-and-status-model.md) |
| 2026-10-22 | Q-10.6, Q-08.4 | Review happens in a separate tool. After a photo is replaced, the item is In review. It becomes Approved only when an admin approves it. | [02](02-item-capture.md), [context/item](context/item-detail.md), [context/sync](context/sync-and-status-model.md) |
| 2026-10-22 | Q-S.1 | An invoice photo is required to start receiving. | [01](01-session-setup.md), [04](04-shared-rules-and-data.md) |
| 2026-10-22 | Q-C.1 | Closing the camera keeps the item's progress. On the next app launch the user goes back to the step they left, after being asked whether to continue the last session or start a new one. | [02](02-item-capture.md), [context/dashboard](context/dashboard-and-navigation.md) |
| 2026-10-22 | Q-T.5 | QR tags are unique across the whole system. | [03](03-qr-tagging.md), [04](04-shared-rules-and-data.md) |
| 2026-10-22 | — | Focus on session setup, capture and tagging. Everything else moved to [context/](context/README.md) for later. | all |

## Glossary

| Term | Meaning |
|---|---|
| **CafeOps** | The back-office system the app reports to. Reviewers, inventory and invoice matching live there. |
| **Dock Scanner #1** | The name of a shared receiving device. It appears in the sign-in subtitle and as "Scanned by". |
| **Receiving / delivery / batch** | One inbound delivery from one vendor, linked to a PO and invoice. The design uses all three words. In code, call it a *batch*. |
| **Active batch** | The batch that **Continue last receiving** resumes. |
| **Item** | One product unit or case in a batch: 5 photos, extracted data and a QR tag. |
| **Step** | One of the 5 guided captures: 1 Barcode, 2 Lot & expiration, 3 Packaging, 4 Ingredients, 5 Nutrition. |
| **GTIN / UPC** | The product barcode number. "—" when the item has no barcode. |
| **Lot number** | The manufacturer's batch code from the date stamp. Required. |
| **Best by / Expiration date** | The expiry from the date stamp, `MM/DD/YYYY`. |
| **PO number** | The purchase order number, for example `4500-2479`. Required to start a batch. |
| **Invoice / ticket** | The paperwork delivered with the goods, photographed as one or more pages. |
| **OCR** | Reading text from photos: invoice vendor, PO and date; lot and expiry; GTIN digits. |
| **Quality check** | Analysis after each capture (sharpness, detection, readability, edges, glare) that decides "Image looks good" or "Retake needed". |
| **QR tag** | A pre-printed sticker (`QR-NNN`) that links the physical item to its record. One item per tag. |
| **Tag conflict** | Scanning a tag that's already linked to another item. |
| **Duplicate match / reuse** | A new item with the same GTIN and lot as a previous scan. Photos 3–5 can be reused. |
| **Catalog** | The ingredient catalog for items without a barcode (produce, herbs, bakery). |
| **Reviewer** | A person at CafeOps who checks items the AI flagged. |
| **Needs attention / flagged / returned** | A reviewer sent the item back. Staff must retake one photo. |
| **Fix mode** | The camera opened to replace only the flagged photo. |
| **Rejected** | A reviewer refused the item (for example temperature or packaging). The vendor return is handled by the reviewer. |
| **Saved locally / Syncing / In review / Approved / Partly approved** | Display statuses. See [context/sync §3](context/sync-and-status-model.md#3-display-status-badges). |
| **Sync** | Uploading Saved-locally batches to CafeOps (Sync all / Force sync). |
| **Follow-up** | Items added to a batch after it was uploaded. |
| **Manager** | The person who creates accounts, issues help and handles changes after upload. |

## Flow map (core loop)

```mermaid
flowchart TD
  Home[Entry point: Dashboard / drawer, or a first-build home] -->|New receiving| Entry[Session Entry Modal]
  Home -->|Continue| Cam
  Launch[App launch] -->|interrupted item| Resume{Continue last session?}
  Resume -->|Continue| Cam
  Resume -->|Start new| Home
  Entry <--> InvCam[Invoice camera]
  Entry <--> DatePick[Date picker]
  Entry -->|Start receiving: invoice + vendor + PO| Cam[Guided Camera Scanner, steps 1-5]
  Cam -->|step 1 alt| Manual[Enter barcode manually] --> Cam
  Cam -->|step 1 alt| Catalog[Find in ingredient catalog] --> Cam
  Cam -->|step 2: same GTIN + lot| Match{Matches a recent scan}
  Match -->|Skip to QR tag| Tag
  Match -->|Keep scanning| Cam
  Cam -->|step 5: Assign tag| Tag[Tag Assignment]
  Cam -->|close: progress kept| Home
  Tag -->|Enter manually| TagManual[Enter QR tag manually] --> Tag
  Tag -->|tag in use| Conflict{Tag conflict} --> Assigned
  Tag -->|close| Cancel{Cancel this item?} -->|Discard item| Home
  Tag --> Assigned[Tag Assigned: item saved]
  Assigned -->|Scan next item| Cam
  Assigned -->|Finish scanning| Home
```

The full-app flow map is in [context/README.md](context/README.md#full-app-flow-map).

## Prototype artifacts excluded

These behaviors exist only to make the prototype clickable and are **not** requirements:

- **Sample data**:
  - user "Alex Miller", manager "Dana R.", reviewer "Maria K.";
  - the batches, items and vendors;
  - "today" fixed to Oct 12, 2026;
  - PO numbers derived from batch ids;
  - the "Scanned today" offset (+61);
  - 14 MB per item for storage.
- **Simulated results**:
  - a password under 6 characters counts as wrong; code `000000` counts as expired;
  - the first step-3 capture and the first invoice page 2 are always blurry;
  - glare whenever flash is On;
  - OCR always returns "Northwest Foodservice Supply";
  - a re-assigned tag is always `QR-150`;
  - the product sequence rotates through 4 sample products;
  - sync turns everything Approved.
- **Fixed timers**:
  - sign-in about 0.9 s;
  - capture analysis about 0.75 s;
  - viewfinder "settled" after about 1.4 s;
  - invoice auto-capture after about 2.6 s;
  - sync about 2.6 s.
- **Prototype-only UI**:
  - auto-typing into fields on focus;
  - the custom on-screen keyboards (use the system keyboard);
  - the screen-jump menu;
  - Tweaks (dark mode, offline, action-required, low light, sign-in scenario);
  - animation details.
- **Unused code paths**: a manager reset-code flow (raised as Q-01.4), an old "finish" handler, and unused copy strings (raised where relevant).

## Open questions (core)

37 open. The rows marked ✅ are resolved and kept for traceability.

| ID | Topic | Question (short) |
|---|---|---|
| Q-S.1 | Session setup | ✅ Resolved: invoice photo required. |
| Q-S.2 | Session setup | Re-run OCR when pages change? |
| Q-S.3 | Session setup | PO format validation? |
| Q-S.4 | Session setup | New vendor approval? Report vendor mismatches? |
| Q-S.5 | Session setup | Limits on past delivery dates? |
| Q-S.6 | Session setup | Closing the modal discards pages silently. Confirm? |
| Q-S.7 | Session setup | When does "not found on invoice" show? |
| Q-S.8 | Session setup | Invoice OCR on device or in CafeOps? |
| Q-S.9 | Session setup | Real glare detection trigger. |
| Q-S.10 | Session setup | Maximum invoice pages? |
| Q-S.11 | Session setup | Copy and placement of the missing-invoice error. |
| Q-C.1 | Capture | ✅ Resolved: progress kept; resume prompt on next launch. |
| Q-C.2 | Capture | Should low light or not-ready block the shutter? |
| Q-C.3 | Capture | Manual GTIN validation; is a missing step-1 photo OK? |
| Q-C.4 | Capture | How is the product name resolved from a GTIN? Unknown GTIN? |
| Q-C.5 | Capture | Best-by format, validation, and whether it can be empty. |
| Q-C.6 | Capture | Duplicate detection scope and time window. |
| Q-C.7 | Capture | Source of the ingredient catalog; offline availability. |
| Q-C.8 | Capture | Override for a failed quality check? |
| Q-C.9 | Capture | Use the unused per-step coaching copy? |
| Q-C.10 | Capture | Ingredients and nutrition: structured OCR, or photos only? |
| Q-C.11 | Capture | Persist flash and grid settings? |
| Q-C.12 | Capture | Edit metadata during fix mode? |
| Q-C.13 | Capture | Design of the resume prompt; before or after sign-in? |
| Q-C.14 | Capture | "Start new": discard the interrupted item or keep it? New batch? |
| Q-C.15 | Capture | Should Continue last receiving also resume mid-item? |
| Q-C.16 | Capture | Offer one user's interrupted item to another user? |
| Q-T.1 | Tagging | ✅ Resolved: items upload as soon as they are tagged. |
| Q-T.2 | Tagging | The X on Tag Assigned saves (new) but discards (reassign). Intended? |
| Q-T.3 | Tagging | Conflict check in reassign mode? |
| Q-T.4 | Tagging | The item that loses its tag: re-tag it? Notify the reviewer? |
| Q-T.5 | Tagging | ✅ Resolved: tags are unique system-wide. |
| Q-T.6 | Tagging | Tag number format and range; reject unknown tags? |
| Q-T.7 | Tagging | Read a detected tag automatically? |
| Q-T.8 | Tagging | Tag rejected on upload as a duplicate: how is the user told, and how do they fix it? |
| Q-X.1 | Boundary | How are the core flows reached before the Dashboard exists? Minimal home with New receiving / Continue? |
| Q-X.2 | Boundary | Where do Finish scanning, camera close and Discard item land in the first build? |
| Q-X.3 | Boundary | Is sign-in in the first build, or is a signed-in user assumed? |
| Q-X.4 | Shared | Retry and user feedback for failed uploads (see Q-10.3). |
| Q-X.5 | Shared | Android system back in the camera and tag flows (see Q-02.5). |
| Q-X.6 | Boundary | Are fix mode and tag reassign deferred until Item Detail is built? |

**Settle these first:** Q-X.1 – Q-X.3 (first-build entry and exit points), Q-C.13 – Q-C.16 (resume prompt), Q-T.8 (duplicate tag found on upload), Q-S.11 (missing-invoice error), Q-X.4 (upload retry).
