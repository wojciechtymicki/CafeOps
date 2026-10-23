# Shared rules and data (core flows)

The rules that session setup ([01](01-session-setup.md)), capture ([02](02-item-capture.md)) and tagging ([03](03-qr-tagging.md)) all depend on, plus their shared data model. The full-app versions of these rules, covering all screens, are in [context/](context/README.md).

Tags: **[observed]** = visible in the design. **[inferred]** = assumption; confirm before building. **[decided]** = confirmed by the product owner (see [Overview › Decisions](00-overview.md#decisions)).

## 1. The core loop

```
New receiving ──► Guided Camera Scanner (steps 1–5) ──► Tag Assignment ──► Tag Assigned
 (invoice, vendor,         ▲                                                  │
  PO, date)                └──────────────── Scan next item ◄─────────────────┤
                                                                              └─► Finish scanning
```

One **batch** (delivery) contains many **items**. Each item is 5 photos, the data read from them, and one QR tag. An item is saved only when its tag is assigned.

## 2. Scope boundary

The core flows are entered from, and exit to, screens that are **outside the current scope**. Those screens are specified in [context/](context/README.md) and will be built later.

| Boundary | Out-of-scope screen in the design | Core-flow behavior | First build |
|---|---|---|---|
| Start a batch | **Dashboard** "New delivery", **Navigation drawer** "Start new receiving" | Opens **Session Entry Modal** | [inferred] A minimal home with **New receiving** (Q-X.1) |
| Continue a batch | **Dashboard** "Continue last receiving" | Opens the camera on the active batch (R-X.6) | [inferred] **Continue** on the same minimal home (Q-X.1) |
| Add items | **Batch Detail** "Add items" | Opens the camera on that batch | Not reachable until Batch Detail exists |
| Resume after relaunch | App launch | Resume prompt ([02 §7.5](02-item-capture.md#75-resume-an-interrupted-item-decided)) | In scope [decided] |
| Close camera / discard item | **Batch Detail** | Return there | [inferred] Return to the minimal home (Q-X.2) |
| Finish scanning | **Intake Logs** › Not synced | Return there with a snackbar | [inferred] Return to the minimal home, keeping the snackbar (Q-X.2) |
| Fix a flagged photo | **Item Detail** "Fix now" | Fix mode ([02 §7.4](02-item-capture.md#74-fix-mode-replace-a-flagged-photo-observed)) | **Deferred**, needs Item Detail (Q-X.6) |
| Re-assign an item's tag | **Item Detail** "Re-assign" | Reassign mode ([03](03-qr-tagging.md)) | **Deferred**, needs Item Detail (Q-X.6) |
| Who is signed in | **Sign in** | The user name and device name are recorded on batches and items | [inferred] Assume a signed-in user (Q-X.3) |

## 3. Identity

- **R-X.1** [observed] Every batch records **created by** (the signed-in user) and **created at**. Every item records **scanned by** (user and device name, for example "Dock Scanner #1") and the **scan time**.

## 4. Storage and upload

- **R-X.2** [observed] Everything is stored on the device first: batches, invoice pages, items, photos and tags. All three core flows work offline.
- **R-X.3** [observed] A batch is created with status **Saved locally** (`unsynced`) when the user taps **Start receiving**.
- **R-X.4** [observed] An item is committed with status `local` when the user taps **Scan next item**, **Finish scanning** or the close (X) on **Tag Assigned**.
  [decided] While online, the item is uploaded to CafeOps right away. While offline, it waits.
- **R-X.5** [decided] Anything waiting syncs automatically as soon as the device gets its connection back.
- How failed uploads are retried is not designed (Q-X.4).

### 4.1 Offline signals inside the core flows [observed]

| Where | Online | Offline |
|---|---|---|
| **Tag Assigned** sync line | "Synced to CafeOps" | "Saved to local cache · no internet connection" |
| Finish scanning snackbar | "<Vendor> batch saved. N item(s) synced." | "<Vendor> batch saved. N item(s) saved to local cache." |

## 5. Active batch

- **R-X.6** [observed] The batch opened with **Start receiving**, or last scanned into, becomes the **active batch**. Continuing goes back to it.
- **R-X.7** [observed] Each session counts the items saved in it. **Finish scanning** reports that count.

## 6. Navigation

- **R-X.8** [observed] The **Guided Camera Scanner** and **Tag Assignment** are never added to the back stack. Going back from a screen opened after them skips over them.
- **R-X.9** [observed] **Finish scanning** clears the back stack.
- Android system back inside the camera and tag flows is not designed (Q-X.5).

## 7. Feedback

- **R-X.10** [observed] Short confirmations use a snackbar. Only one shows at a time, and a new one replaces the current one. It auto-dismisses after about 4 seconds and has a close (X) button.
- **R-X.11** [observed] Bottom sheets (review, manual entry, catalog, duplicate match, tag conflict) can be dismissed by dragging them down. The effect is the same as their secondary action.
- **R-X.12** [observed] Destructive steps use a confirmation dialog (for example **Cancel this item?**).

## 8. Data model

### 8.1 Batch

| Field | Type | Required | Source |
|---|---|---|---|
| id | string, sequential | yes | system |
| vendor | string | yes | invoice OCR, suggestion or typed |
| vendorReadState | reading / found / mismatch / none / manual | — | system |
| invoiceVendor | string | — | invoice OCR |
| po | string, digits and `-` | yes | invoice OCR or typed |
| deliveryDate | date, ≤ today | yes (defaults to today) | invoice OCR or picker |
| invoicePages | list of InvoicePage, ≥1 | yes [decided] | invoice camera |
| createdAt / createdBy | timestamp / user | yes | system |
| status | `unsynced` at creation; later values in [context/sync-and-status-model.md](context/sync-and-status-model.md) | yes | system |

### 8.2 InvoicePage

| Field | Type | Notes |
|---|---|---|
| index | int, 1-based | renumbered when a page is removed |
| image | image | auto-cropped |
| quality | edges, readability, glare | an unreadable page can't be kept |

### 8.3 Item

| Field | Type | Required | Source |
|---|---|---|---|
| id | string | yes | system |
| batchId | ref | yes | session |
| name | string | yes | barcode lookup [inferred], catalog pick, or previous match |
| gtin | digits or "—" | yes ("—" for catalog items) | barcode, OCR or typed |
| lot | string, uppercase | yes | step 2 OCR or typed |
| bestBy | `MM/DD/YYYY` or empty | no [observed] (Q-C.5) | step 2 OCR or typed |
| photos | 5 × CapturePhoto | see [02 §9](02-item-capture.md#9-data) | camera or reused |
| photosReused | bool | — | duplicate match |
| qrTag | `QR-NNN` | yes | tag flow |
| scannedAt / scannedBy | timestamp / user + device | yes | system |
| status | `local` at commit | yes | system |

### 8.4 CapturePhoto

| Field | Type | Notes |
|---|---|---|
| step | 1–5 | Barcode, Lot & exp., Packaging, Ingredients, Nutrition |
| image | image | missing for step 1 when the barcode was typed or picked from the catalog |
| quality | sharpness, barcode detected, OCR readability (word count), regions found, package edges | must pass to continue |
| reusedFrom | item ref | set for steps 3–5 when reused |

### 8.5 QR tag

| Field | Type | Notes |
|---|---|---|
| id | `QR-` + digits (at least 3) | unique across the whole system [decided] |
| item | ref | one item per tag |
| history | list of earlier links | [inferred] "the old link moves to history" |

### 8.6 InProgressItem (resume draft) [decided]

| Field | Type | Notes |
|---|---|---|
| batchId | ref | |
| step | 1–5 | where the user left |
| photos and data so far | partial Item | kept until the item is committed or discarded |
| owner | user | [inferred] (Q-C.16) |

### 8.7 Reference data

| Entity | Fields | Source |
|---|---|---|
| Vendor | name | vendors seen before; new vendors are created in CafeOps [observed] |
| Catalog entry | name, category | ingredient catalog for items without a barcode (Q-C.7) |

## 9. Open questions

- **Q-X.1** How are the core flows reached in the first build, before the Dashboard exists? Is a minimal home with **New receiving** and **Continue** acceptable?
- **Q-X.2** Where should **Finish scanning**, camera close and **Discard item** land in the first build, while Batch Detail and Intake Logs don't exist?
- **Q-X.3** Is sign-in part of the first build, or can a signed-in user and device name be assumed?
- **Q-X.4** How are failed uploads retried, and what does the user see? (Same issue as Q-10.3 in context.)
- **Q-X.5** How should the Android system back button behave in the camera and tag flows? (See also Q-02.5 in context.)
- **Q-X.6** Are fix mode and tag reassign, both entered from Item Detail, deferred until Item Detail is built?
