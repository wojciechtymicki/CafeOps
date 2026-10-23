# Dock Scanner: functional spec (overview)

This spec describes what the app **does**: behavior, rules, states and data. It does not describe visual styling. Color is mentioned only where it carries meaning.

## Scope

The current focus is the **core receiving loop**, which is the bulk of the app:

1. **Session setup**: photograph the invoice, confirm vendor, PO and date, and open a batch.
2. **Capture**: the 5 guided photos for each item.
3. **Tagging**: link each item to a QR tag, which saves it; then scan the next item or finish.

This is a **test prototype**: nothing is sent anywhere, there is no sign-in, and **New receiving** is the start screen ([Shared rules §2.1](04-shared-rules-and-data.md#21-prototype-build-decided)).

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
- **[decided, delegated]**: the product owner asked the spec author to decide. Treat it as decided, but it's the easiest kind to revisit.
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
| 2026-10-23 | Q-X.1 | Prototype: the start screen is always New receiving, with the option to skip. | [01](01-session-setup.md), [04](04-shared-rules-and-data.md) |
| 2026-10-23 | Q-X.2, Q-X.4 | Prototype is a test: no data is sent anywhere. | [03](03-qr-tagging.md), [04](04-shared-rules-and-data.md) |
| 2026-10-23 | Q-X.3 | Sign-in is out of scope for now. | [04](04-shared-rules-and-data.md) |
| 2026-10-23 | Q-S.2, Q-S.7, Q-S.8 | For now the invoice is only photographed; vendor, PO and date are typed in. Invoice reading will happen in CafeOps. On-device auto-fill removed. | [01](01-session-setup.md) |
| 2026-10-23 | Q-S.4 | Vendor approval is out of scope for now. | [01](01-session-setup.md) |
| 2026-10-23 | Q-S.5, Q-S.6, Q-S.9 – Q-S.11 | Delivery date up to one month back; confirm before discarding photographed pages; glare detected from the image; no page limit; error "Add a photo of the invoice to continue". | [01](01-session-setup.md) |
| 2026-10-23 | Q-C.4, Q-C.6, Q-C.7 | The camera recognizes barcodes; products always exist in the CafeOps database; duplicate check covers all of CafeOps; catalog is defined in CafeOps and works offline. | [02](02-item-capture.md), [04](04-shared-rules-and-data.md) |
| 2026-10-23 | Q-C.2, Q-C.8, Q-C.9, Q-C.11 | Readiness only advises; no quality override; use step coaching text; grid remembered, flash not. | [02](02-item-capture.md) |
| 2026-10-23 | Q-C.3, Q-C.5 (part) | Manual barcode entry only when the camera can't read it; best-by is `MM/DD/YYYY` and must be a real date. | [02](02-item-capture.md) |
| 2026-10-23 | Q-C.10 | Ingredients and nutrition are photos only, processed in CafeOps after the session. | [02](02-item-capture.md) |
| 2026-10-23 | Q-C.12 – Q-C.16 | Fix mode may correct data; resume only after sign-in by the same user; "start new" discards the item and opens New receiving; in-app Continue resumes too. | [02](02-item-capture.md) |
| 2026-10-23 | Q-T.2 – Q-T.8 | Close (X) on Tag Assigned removed; reassign checks conflicts; tags are detached before use, so always free; 6-digit numbers for now; detected tags read automatically. | [03](03-qr-tagging.md) |
| 2026-10-23 | Q-S.3 | PO format to be defined later; no format check until then. | [01](01-session-setup.md) |
| 2026-10-23 | Q-S.12 (delegated) | Skip creates a new batch without invoice, vendor or PO (flagged `detailsSkipped`) and opens the camera. | [01](01-session-setup.md), [04](04-shared-rules-and-data.md) |
| 2026-10-23 | Q-S.13 (delegated) | Details subtitle: "Enter the details from the invoice". | [01](01-session-setup.md) |
| 2026-10-23 | Q-C.3 (delegated) | Manual barcode entry: offered from the step-1 review when no barcode is detected; validation loop of length, GS1 check digit, product lookup and confirmation; the label photo is kept. | [02](02-item-capture.md) |
| 2026-10-23 | Q-C.5 | Best-by is required. | [02](02-item-capture.md) |
| 2026-10-23 | Q-T.9 (delegated) | The tag-in-use sheet stays only as a safeguard asking for a different tag. It never moves a tag. | [03](03-qr-tagging.md) |
| 2026-10-23 | Q-X.5 (delegated) | Android back: close the top sheet first, otherwise act like the screen's close; ignored on Tag Assigned. | [01](01-session-setup.md), [02](02-item-capture.md), [03](03-qr-tagging.md), [04](04-shared-rules-and-data.md) |
| 2026-10-23 | Q-X.6 (delegated) | Fix mode and tag reassign are deferred until Item Detail is built. | [04](04-shared-rules-and-data.md) |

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
  Start[App start] --> Entry[New receiving: Session Entry Modal]
  Start -->|interrupted item, same user| Resume{Continue last session?}
  Resume -->|Continue| Cam
  Resume -->|Start new: discard item| Entry
  Entry -->|Skip: batch without details| Cam
  Entry <--> InvCam[Invoice camera]
  Entry <--> DatePick[Date picker]
  Entry -->|Start receiving: invoice + vendor + PO| Cam[Guided Camera Scanner, steps 1-5]
  Cam -->|step 1: barcode not found| Manual[Enter barcode manually: check loop] --> Cam
  Cam -->|step 1 alt| Catalog[Find in ingredient catalog] --> Cam
  Cam -->|step 2: same GTIN + lot| Match{Matches a recent scan}
  Match -->|Skip to QR tag| Tag
  Match -->|Keep scanning| Cam
  Cam -->|step 5: Assign tag| Tag[Tag Assignment]
  Cam -->|close: progress kept| Entry
  Tag -->|Enter manually| TagManual[Enter QR tag manually] --> Tag
  Tag -->|tag in use: safeguard| InUse{Use a different tag} --> Tag
  Tag -->|close| Cancel{Cancel this item?} -->|Discard item| Entry
  Tag --> Assigned[Tag Assigned: item saved]
  Assigned -->|Scan next item| Cam
  Assigned -->|Finish scanning| Entry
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

**0 open, 1 deferred.** ✅ = resolved, ⏸ = deferred to later. Resolved rows are kept for traceability.

| ID | Topic | Question / answer (short) |
|---|---|---|
| Q-S.1 | Session setup | ✅ Resolved: an invoice photo is required to start receiving. |
| Q-S.2 | Session setup | ✅ Resolved: no invoice reading in this build. Vendor, PO and date are typed in. |
| Q-S.3 | Session setup | ⏸ Deferred: the PO format is to be defined later. Until then: digits and `-` only, no format check. |
| Q-S.4 | Session setup | ✅ Resolved: vendor approval and mismatch reporting are out of scope for now. |
| Q-S.5 | Session setup | ✅ Resolved: the delivery date can be up to one month in the past. |
| Q-S.6 | Session setup | ✅ Resolved: leaving with photographed pages asks for confirmation. |
| Q-S.7 | Session setup | ✅ Resolved: the "not found on invoice" state is removed. |
| Q-S.8 | Session setup | ✅ Resolved: invoice reading happens in CafeOps, not on the device. |
| Q-S.9 | Session setup | ✅ Resolved: the glare warning is triggered by glare detected in the image. |
| Q-S.10 | Session setup | ✅ Resolved: no maximum number of pages. |
| Q-S.11 | Session setup | ✅ Resolved: "Add a photo of the invoice to continue", under the invoice section. |
| Q-S.12 | Session setup | ✅ Resolved (delegated): Skip creates a new batch without details and opens the camera. |
| Q-S.13 | Session setup | ✅ Resolved (delegated): "Enter the details from the invoice". |
| Q-C.1 | Capture | ✅ Resolved: closing the camera keeps the item's progress. The next app launch asks whether to continue the last session or start a new one. |
| Q-C.2 | Capture | ✅ Resolved: low light and not-ready only advise. |
| Q-C.3 | Capture | ✅ Resolved (delegated): manual entry is a validation loop: length, GS1 check digit, product lookup, then the user confirms the product. |
| Q-C.4 | Capture | ✅ Resolved: the camera recognizes the barcode and the product comes from the CafeOps product database, where it always exists. |
| Q-C.5 | Capture | ✅ Resolved: best-by can't be empty. |
| Q-C.6 | Capture | ✅ Resolved: duplicate detection covers all of CafeOps. |
| Q-C.7 | Capture | ✅ Resolved: the catalog is defined in CafeOps and works offline. |
| Q-C.8 | Capture | ✅ Resolved: no override for a failed quality check. |
| Q-C.9 | Capture | ✅ Resolved: live guidance uses the step-specific coaching text. |
| Q-C.10 | Capture | ✅ Resolved: photos only; CafeOps processes them after the session. |
| Q-C.11 | Capture | ✅ Resolved: grid is remembered, flash is not. |
| Q-C.12 | Capture | ✅ Resolved: yes, when the processed data doesn't match the real item. |
| Q-C.13 | Capture | ✅ Resolved: the prompt shows after sign-in, only to the user who started the session. The prompt's look is [inferred]. |
| Q-C.14 | Capture | ✅ Resolved: discard the item and open New receiving. |
| Q-C.15 | Capture | ✅ Resolved: yes. |
| Q-C.16 | Capture | ✅ Resolved: no, only the same user. |
| Q-T.1 | Tagging | ✅ Resolved: each item uploads as soon as it's tagged while online, so "Synced to CafeOps" is correct. |
| Q-T.2 | Tagging | ✅ Resolved: the close (X) on Tag Assigned is removed. |
| Q-T.3 | Tagging | ✅ Resolved: yes, reassign mode checks for conflicts. |
| Q-T.4 | Tagging | ✅ Resolved: tags given to staff are already detached from earlier products, so tags aren't moved between items during scanning. |
| Q-T.5 | Tagging | ✅ Resolved: QR tags are unique across the whole system. |
| Q-T.6 | Tagging | ✅ Resolved: 6 digits for now; may change, not enforced yet. |
| Q-T.7 | Tagging | ✅ Resolved: yes, detected tags are read automatically. |
| Q-T.8 | Tagging | ✅ Resolved: available tags are always free, so a conflict found on upload isn't expected. |
| Q-T.9 | Tagging | ✅ Resolved (delegated): keep it as a safeguard that only asks for a different tag; it never moves a tag. |
| Q-X.1 | Boundary | ✅ Resolved: the start screen is always New receiving, with Skip. |
| Q-X.2 | Boundary | ✅ Resolved: nothing is sent in the test build. Exits return to New receiving [inferred]. |
| Q-X.3 | Boundary | ✅ Resolved: sign-in is out of scope for now. |
| Q-X.4 | Shared | ✅ Resolved for the prototype: nothing is sent, so there's nothing to retry. Needs an answer before real sync is built. |
| Q-X.5 | Shared | ✅ Resolved (delegated): close the top sheet first, otherwise act like the screen's own close; never lose data silently. |
| Q-X.6 | Boundary | ✅ Resolved (delegated): yes, fix mode and tag reassign wait until Item Detail is built. |

Questions about the screens outside the core flows are in [context/README.md](context/README.md#open-questions-context).
