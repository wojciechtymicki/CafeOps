# Dock Scanner: functional spec (overview)

This spec describes what the app **does**: behavior, rules, states and data. It does not describe visual styling. Color is mentioned only where it carries meaning (for example the red Needs attention badge).

## Source

| | |
|---|---|
| Design | Claude Design project `d46a7bed-f2b2-4d57-9204-aa43c69c4972`, file **`Dock Scanner.dc.html`** (Dock Scanner Mobile Prototype) |
| Local copy | [`cafeops-scanner/design/`](../../design/), exported as a zip |
| Context brief | `scanner.rtf`, the same text as [`design/README.md`](../../design/README.md) |
| Date read | 2026-10-22 |
| Target platform | Android phones; Flutter with Material 3 Expressive |
| Audience | Developers implementing the Flutter app. Also usable by design and PM for review. |

### How to read the tags

- **[observed]**: visible in the design (copy, controls or prototype logic).
- **[inferred]**: an assumption that fills a gap. Confirm before building.
- **R-xx.n**: a rule. **Q-xx.n**: an open question. `xx` is the file number.
- Bold names (for example **Batch Detail**) are screen names from the design.

## Files

| File | Covers |
|---|---|
| [01-authentication.md](01-authentication.md) | Splash, Sign in, Reset password, Check your email, Create a new password, Create your password, Change password |
| [02-dashboard-and-navigation.md](02-dashboard-and-navigation.md) | Dashboard, Navigation drawer, top app bar, back stack, snackbar |
| [03-delivery-session-setup.md](03-delivery-session-setup.md) | Session Entry Modal, invoice camera, date picker |
| [04-item-capture.md](04-item-capture.md) | Guided Camera Scanner (5 steps), manual barcode, catalog, duplicate match, fix mode |
| [05-qr-tag-assignment.md](05-qr-tag-assignment.md) | Tag Assignment, manual tag, conflict, cancel item, Tag Assigned |
| [06-intake-logs.md](06-intake-logs.md) | Intake Logs tabs, day filter, search, Sync all |
| [07-batch-detail.md](07-batch-detail.md) | Batch Detail, Discard dialog, Contact manager |
| [08-item-detail.md](08-item-detail.md) | Item Detail, Reviewer notes, Lightbox, edit, remove, re-assign tag |
| [09-profile-and-sign-out.md](09-profile-and-sign-out.md) | Profile, Log out dialog |
| [10-sync-and-status-model.md](10-sync-and-status-model.md) | Statuses, badges, edit locks, offline behavior, sync |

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
| **Saved locally / Syncing / In review / Approved / Partly approved** | Display statuses. See [10 §3](10-sync-and-status-model.md#3-display-status-badges). |
| **Sync** | Uploading Saved-locally batches to CafeOps (Sync all / Force sync). |
| **Follow-up** | Items added to a batch after it was uploaded. |
| **Manager** | The person who creates accounts, issues help and handles changes after upload. |

## Flow map

```mermaid
flowchart TD
  Splash --> SignIn[Sign in]
  SignIn -->|forgot| Reset[Reset password] --> Sent[Check your email] --> NewPw[Create a new password] --> SignIn
  SignIn -->|temporary password| SetPw[Create your password] --> Dash
  SignIn -->|success| Dash[Dashboard]

  Dash -->|menu| Drawer[Navigation drawer]
  Drawer --> Dash
  Drawer --> Logs
  Drawer --> Profile
  Drawer -->|Start new receiving| Entry

  Dash -->|New delivery| Entry[Session Entry Modal]
  Entry <--> InvCam[Invoice camera]
  Entry <--> DatePick[Date picker]
  Entry -->|Start receiving| Cam

  Dash -->|Continue last receiving| Cam[Guided Camera Scanner 1-5]
  Dash -->|Needs attention banner| Logs
  Dash -->|View all logs| Logs[Intake Logs]
  Dash -->|recent batch| Batch

  Cam -->|step 2 match| Match{Matches a recent scan}
  Match -->|Skip to QR tag| Tag
  Match -->|Keep scanning| Cam
  Cam -->|step 5 Assign tag| Tag[Tag Assignment]
  Cam -->|close| Batch
  Tag -->|in use| Conflict{Tag conflict}
  Conflict --> Assigned
  Tag --> Assigned[Tag Assigned]
  Tag -->|cancel item| Batch
  Assigned -->|Scan next item| Cam
  Assigned -->|Finish scanning| Logs

  Logs --> Batch[Batch Detail]
  Logs --> Item
  Batch --> Item[Item Detail]
  Batch -->|Add items| Cam
  Batch -->|Discard| Logs
  Item -->|Fix now| FixCam[Camera, fix mode] --> Item
  Item -->|Re-assign| TagRe[Tag Assignment, reassign] --> Item

  Profile -->|Change password| ChangePw[Change password] --> Profile
  Profile -->|Log out| SignIn
```

Main flows, in the words of each feature file:
1. **Sign in**: [01](01-authentication.md)
2. **Start a delivery**: [03](03-delivery-session-setup.md)
3. **Capture each item**: [04](04-item-capture.md), then **tag it**: [05](05-qr-tag-assignment.md); repeat, then Finish
4. **Sync and track**: [06](06-intake-logs.md), [07](07-batch-detail.md), [10](10-sync-and-status-model.md)
5. **Fix returned items**: [08](08-item-detail.md) → [04 §7.4](04-item-capture.md#74-fix-mode-replace-a-flagged-photo-observed)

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

## Consolidated open questions

| ID | Topic | Question (short) |
|---|---|---|
| Q-01.1 | Auth | Username (README) or work email with a fixed domain (design)? Same domain for everyone? |
| Q-01.2 | Auth | Lockout: server or device? When does it reset or unlock? |
| Q-01.3 | Auth | How does offline sign-in work, and for whom? |
| Q-01.4 | Auth | Is the manager 6-digit reset-code flow (logic only, no screen) in scope? |
| Q-01.5 | Auth | Reset link: deep link into the app or a web page? Expired-link behavior? |
| Q-01.6 | Auth | Change password: wrong current password? New = current allowed? |
| Q-01.7 | Auth | Session timeout / auto-lock on a shared device? |
| Q-01.8 | Auth | Any password rules beyond 8 characters and 1 number? |
| Q-01.9 | Auth | Stay signed in between launches, or sign in every time? |
| Q-02.1 | Dashboard | What do the "today" stats count: user, device or site? |
| Q-02.2 | Dashboard | Recent activity rule: one per status, or the 5 most recent? |
| Q-02.3 | Dashboard | Active batch definition and expiry; continue an uploaded batch? |
| Q-02.4 | Dashboard | Empty Recent activity state. |
| Q-02.5 | Navigation | Android system back behavior, especially camera, tag and Dashboard. |
| Q-02.6 | Navigation | Drawer count: Saved locally only, or also Syncing / In review? |
| Q-03.1 | Session setup | Is an invoice photo required to start? |
| Q-03.2 | Session setup | Re-run OCR when pages change? |
| Q-03.3 | Session setup | PO format validation? |
| Q-03.4 | Session setup | New vendor approval? Report vendor mismatches? |
| Q-03.5 | Session setup | Limits on past delivery dates? |
| Q-03.6 | Session setup | Closing the modal discards pages silently. Confirm? |
| Q-03.7 | Session setup | When does "not found on invoice" show? |
| Q-03.8 | Session setup | Invoice OCR on device or in CafeOps? |
| Q-03.9 | Session setup | Real glare detection trigger. |
| Q-03.10 | Session setup | Maximum invoice pages? |
| Q-04.1 | Capture | Confirm before closing the camera mid-item? |
| Q-04.2 | Capture | Should low light or not-ready block the shutter? |
| Q-04.3 | Capture | Manual GTIN validation; is a missing step-1 photo OK? |
| Q-04.4 | Capture | How is the product name resolved from a GTIN? Unknown GTIN? |
| Q-04.5 | Capture | Best-by format, validation, and whether it can be empty. |
| Q-04.6 | Capture | Duplicate detection scope and time window. |
| Q-04.7 | Capture | Source of the ingredient catalog; offline availability. |
| Q-04.8 | Capture | Override for a failed quality check? |
| Q-04.9 | Capture | Use the unused per-step coaching copy? |
| Q-04.10 | Capture | Ingredients and nutrition: structured OCR, or photos only? |
| Q-04.11 | Capture | Persist flash and grid settings? |
| Q-04.12 | Capture | Edit metadata during fix mode? |
| Q-05.1 | Tagging | "Synced to CafeOps" on Tag Assigned vs a batch still Saved locally. |
| Q-05.2 | Tagging | The X on Tag Assigned saves (new) but discards (reassign). Intended? |
| Q-05.3 | Tagging | Conflict check in reassign mode? |
| Q-05.4 | Tagging | The item that loses its tag: re-tag it? Notify the reviewer? |
| Q-05.5 | Tagging | Tag uniqueness across devices; offline collisions. |
| Q-05.6 | Tagging | Tag number format and range; reject unknown tags? |
| Q-05.7 | Tagging | Read a detected tag automatically? |
| Q-06.1 | Logs | Date picker / custom range for history? |
| Q-06.2 | Logs | Should Needs attention ignore the day filter? |
| Q-06.3 | Logs | Syncing and In review batches listed under "Not synced". |
| Q-06.4 | Logs | History retention and paging. |
| Q-06.5 | Logs | Meaning of the storage figures; low-storage warning. |
| Q-06.6 | Logs | Empty state for the Synced tab. |
| Q-06.7 | Logs | Default tab choice. |
| Q-06.8 | Logs | Show other users' batches? |
| Q-07.1 | Batch | How follow-up items reach CafeOps; allowed on Needs attention? |
| Q-07.2 | Batch | Real Contact manager channels and manager identity. |
| Q-07.3 | Batch | Failed-sync state: discard or retry? |
| Q-07.4 | Batch | Any action on a Rejected batch? |
| Q-07.5 | Batch | Multiple users' batches on one device. |
| Q-08.1 | Item | Confirmation for Remove item? |
| Q-08.2 | Item | Validate metadata edits; flag manual edits to the reviewer? |
| Q-08.3 | Item | Re-assign tag after upload (README says "later")? |
| Q-08.4 | Item | Status and progress shown after a fix. |
| Q-08.5 | Item | Dispute a rejection? |
| Q-08.6 | Item | Photo tile 1 when there is no barcode photo. |
| Q-08.7 | Item | Lightbox: swipe between photos, retake? |
| Q-09.1 | Profile | Who syncs or sees unsynced data after logout? |
| Q-09.2 | Profile | Location tied to the device or the user? |
| Q-09.3 | Profile | Log out during a sync. |
| Q-09.4 | Profile | Block or harden logout with unsynced data? |
| Q-10.1 | Sync | Automatic sync when back online; background sync. |
| Q-10.2 | Sync | How review results reach the device (push or pull). |
| Q-10.3 | Sync | Sync failure, retry and partial-failure UI. |
| Q-10.4 | Sync | Meaning and owner of the batch `review` status. |
| Q-10.5 | Sync | On-device retention of synced data and photos. |
| Q-10.6 | Sync | Badge after a fix (today it shows Approved). |
| Q-10.7 | Sync | Per-item or per-batch upload? |

**Highest impact** (these change architecture or core flows): Q-05.1 / Q-10.7 (when data uploads), Q-10.1 – Q-10.3 (sync model), Q-03.1 (invoice required), Q-04.1 (losing work on exit), Q-05.5 (tag uniqueness across devices) and Q-09.1 (shared-device data ownership).
