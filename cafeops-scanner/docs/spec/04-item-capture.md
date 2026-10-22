# Item capture: Guided Camera Scanner

Covers the **Guided Camera Scanner** and its sheets: **Enter barcode manually**, **Find in ingredient catalog** and **Matches a recent scan**. Also covers **fix mode** (replacing a flagged photo).

Tags: **[observed]** = visible in the design. **[inferred]** = assumption; confirm before building.

## 1. Purpose and user goal

For every item in a delivery, staff take 5 guided photos. The app reads the barcode, lot and expiry from them, and the photos become the review evidence. The flow is built for one-handed, fast use in mixed lighting: live hints, a quality check after each shot, and shortcuts for items without a barcode or items already scanned.

## 2. Entry points and navigation

| From | Trigger | Starts at | Tag |
|---|---|---|---|
| **Session Entry Modal** | Start receiving | Step 1, new item, new batch | [observed] |
| **Dashboard** | Continue last receiving | Step 1, new item, active batch | [observed] |
| **Batch Detail** (Saved locally) | Add items | Step 1, new item | [observed] |
| **Batch Detail** (Approved / Partly approved / Needs attention) | Add items | Step 1, new item. Snackbar: "Adding to PO <n>. New items go to CafeOps as a follow-up." | [observed] |
| **Tag Assigned** | Scan next item | Step 1, next item. Snackbar: "Item saved with QR-x. Scan the next item." | [observed] |
| **Item Detail** / **Reviewer notes** | Fix now | The flagged step, **fix mode** | [observed] |

| Exit | Goes to | Tag |
|---|---|---|
| Close (X), normal mode | **Batch Detail** of the session's batch. No confirmation. | [observed] (Q-04.1) |
| Close (X), fix mode | **Item Detail** | [observed] |
| Step 5 → **Assign tag** | **Tag Assignment** ([05](05-qr-tag-assignment.md)) | [observed] |
| **Skip to QR tag** (duplicate match) | **Tag Assignment** | [observed] |
| Fix mode → **Replace photo** | **Item Detail** | [observed] |

The camera screen is not added to the back stack ([02 R-02.9](02-dashboard-and-navigation.md#6-back-navigation)).

## 3. Screen anatomy (behavioral)

- **Header**: Close (X); vendor name and "PO <number>" (PO hidden when the batch has none); **Flash**; **Grid**. [observed]
- **Step tracker**: 5 steps labelled Barcode · Lot & exp. · Packaging · Ingredients · Nutrition. Done steps show a check, the current step is highlighted, and later steps show their number. [observed]
- **Viewfinder**:
  - a framing region sized for the step;
  - an optional rule-of-thirds grid;
  - a guidance pill;
  - a "Low light" warning chip when relevant. [observed]
- **Bottom bar**:
  - left: **Enter manually** (step 1 only), or a thumbnail of the last photo with "N of 5 captured" (steps 2–5);
  - centre: shutter;
  - right: **No barcode?** (step 1 only). [observed]

## 4. Capture steps [observed]

| Step | Title | Framing hint | Quality checks shown on a good capture | Data read |
|---|---|---|---|---|
| 1 | GTIN / Barcode | "Center the barcode in the frame" | Sharpness: Sharp · Barcode: Detected | GTIN |
| 2 | Lot & expiration | "Fill the frame with the lot and date stamp" | Sharpness: Good. (The OCR check is replaced by the editable fields.) | Lot number, Best-by date |
| 3 | Packaging condition | "Capture the full package, front side" | Sharpness: Sharp · Package edges: All 4 corners in frame | — (evidence of condition) |
| 4 | Ingredients panel | "Keep the full ingredients list in frame" | Sharpness: Sharp · OCR readability: Clear (N words) · Regions found: 1 text block | ingredients text [inferred] |
| 5 | Nutrition label | "Keep the whole panel flat and in focus" | Sharpness: Sharp · OCR readability: Clear (N words) · Regions found: Nutrition table | nutrition table [inferred] |

The figures in the "Clear (N words)" check are example values from the design.

### 4.1 Step 1: GTIN / Barcode

- **R-04.1** [observed] The review sheet shows an editable **OCR-extracted GTIN** field with the help text "Compare with the photo. Tap to fix misread digits." It uses a numeric keypad.
- **R-04.2** [observed] Two alternatives are offered at step 1 only: **Enter manually** (§7.1) and **No barcode?** (§7.2).

### 4.2 Step 2: Lot & expiration

- **R-04.3** [observed] The review sheet shows **Lot number** and **Best by** (`MM/DD/YYYY`), both prefilled from the photo and both editable.
- **R-04.4** [observed] Lot number is uppercased as typed.
- **R-04.5** [observed] Help texts:
  - Lot: "Read from photo · tap to fix"; "Edited" once changed; "Couldn't read · enter manually" when empty (shown in the error state).
  - Best by: "Read from photo · tap to fix", or "Edited".
- **R-04.6** [observed] Lot number is required. **Next step** stays disabled while it is empty.
- **R-04.7** [observed] Best by has no validation (Q-04.5).
- **R-04.8** [observed] On **Next step**, the app runs duplicate detection (§7.3).

### 4.3 Step 5: Nutrition label

- **R-04.9** [observed] The primary action is labelled **Assign tag** instead of **Next step**, and it opens **Tag Assignment**.

## 5. States

### 5.1 Live viewfinder

| State | Pill | Tag |
|---|---|---|
| Aligning | Shows the step's framing hint. | [observed] |
| Ready (steady and in focus) | "Ready — tap to capture". Frame and pill switch to the positive style. | [observed] |
| Low light (flash Off) | "Too dark · turn on flash". The "Low light" chip shows. Never reaches Ready. | [observed] |

- **R-04.10** [observed] The shutter works in every live state, including not-ready and low light. Readiness is guidance only (Q-04.2).

### 5.2 Analyzing

- **R-04.11** [observed] After the shutter: the "Checking image…" overlay shows. Further shutter taps are ignored until the review sheet opens.

### 5.3 Review: passed

- Title "Image looks good", "Step N of 5", the step's quality checks (table in §4) and the step's fields (§4.1, §4.2). [observed]
- Actions: **Retake**, plus **Next step**, **Assign tag** or **Replace photo**. [observed]

### 5.4 Review: retake needed

- Title "Retake needed". The preview is blurred. Checks: Sharpness: Blurry · Readability: Text unreadable (error). [observed]
- **R-04.12** [observed] The primary action is disabled. The only way on is **Retake**. There is no override (Q-04.8).

### 5.5 Disabled controls (summary)

| Control | Disabled when | Tag |
|---|---|---|
| Next step / Assign tag / Replace photo | The capture is not sharp, or (step 2, normal mode) Lot is empty | [observed] |
| Shutter | Analyzing, or the review sheet is open (taps ignored) | [observed] |

## 6. Interactions

| Control | Action | Conditions | Tag |
|---|---|---|---|
| Close (X) | Leave the camera | Normal mode → Batch Detail. Fix mode → Item Detail. | [observed] |
| Flash | Cycle Off → Auto → On | Resets to Off for each new item. | [observed] |
| Grid | Toggle the grid overlay | Stays on across items in a session. Resets in fix mode. | [observed] |
| Shutter | Capture, analyze, review | See §5. | [observed] |
| Retake / drag the review sheet down | Back to live, same step | — | [observed] |
| Next step | Go to the next step | See R-04.6, R-04.8. | [observed] |
| Last-photo thumbnail | Shows the previous step's photo | Display only. | [observed] |

## 7. Sub-flows

### 7.1 Enter barcode manually [observed]

- Sheet "Enter barcode manually — For torn, wet, smudged, or frosted labels."
- **GTIN / UPC** field (numeric). **Cancel** / **Confirm**. Dragging down dismisses.
- **R-04.13** [observed] **Confirm** goes straight to step 2. No step-1 photo is taken.
- **R-04.14** [observed] **Confirm** does no validation, so an empty GTIN is accepted (Q-04.3).

### 7.2 No barcode → Find in ingredient catalog [observed]

- Sheet "Find in ingredient catalog".
- Search field "Search tomatoes, herbs, bakery…" with a clear button. It filters by name or category (case-insensitive "contains").
- Each result shows name and category (for example "Fresh Basil · Herbs", "Sourdough Loaf · Local bakery").
- **R-04.15** [observed] Picking an entry sets the item name, sets GTIN to "—" (none) and goes to step 2. No step-1 photo is taken.
- **Cancel** closes the sheet.

### 7.3 Duplicate detection → Matches a recent scan [observed]

- **R-04.16** [observed] On step 2 **Next step**, the app checks for an existing item with the **same GTIN and the same lot**.
- **R-04.17** [inferred] The check covers only items stored on this device (Q-04.6).
- If a match is found, the sheet **Matches a recent scan** opens:
  - Body: "You can skip packaging, ingredients and nutrition photos and assign a QR tag now."
  - The matched item: name, "Lot <lot> · <vendor> · <day>, <time>".
  - A comparison list:
    - "GTIN matches" / "differs";
    - "Lot code matches" / "differs";
    - "Best by matches" / "differs" (a differing best-by is shown but still allowed).
  - "Reuses photos 3–5 · Packaging · Ingredients · Nutrition".
  - Actions:
    - **Skip to QR tag**: the item is marked "photos reused", the app goes to Tag Assignment, and the snackbar reads "Photos 3–5 reused from the previous scan."
    - **Keep scanning steps 3–5**: continue at step 3.
    - **Back to photo**, or drag down: return to the step-2 review.

### 7.4 Fix mode: replace a flagged photo [observed]

- Opened from **Fix now** on a flagged item. Starts at the step the reviewer flagged.
- **R-04.18** [observed] In fix mode:
  - only the flagged step is captured;
  - the step-1 alternatives, the last-photo thumbnail and the GTIN/Lot/Best-by fields are hidden;
  - the primary action is **Replace photo**.
- **R-04.19** [observed] On **Replace photo**:
  - the item's status is set back to `local` and its flag is cleared;
  - the app returns to **Item Detail**;
  - snackbar "Photo replaced. Item queued for re-review."
- See [10 Q-10.6](10-sync-and-status-model.md#10-open-questions) on the badge shown afterwards.

## 8. Business rules (summary)

| ID | Rule | Tag |
|---|---|---|
| R-04.20 | Every new item goes through steps 1→5 in order, or 1→2 → tag when photos are reused. Steps can't be skipped or reordered. | [observed] |
| R-04.21 | Every step needs a capture that passes the quality check before moving on. | [observed] |
| R-04.22 | Leaving the camera abandons the in-progress item. Nothing is saved until the tag is assigned. | [inferred] (Q-04.1) |
| R-04.23 | Quality checks include sharpness, barcode detection, OCR readability, text regions and package edges. | [observed] |
| R-04.24 | An item without a barcode keeps GTIN "—". Lot is still required. | [observed] |

## 9. Data

| Field | Type | Required | Source | Editable here |
|---|---|---|---|---|
| Batch | ref | yes | session | no |
| Product name | string | yes | barcode lookup [inferred], catalog pick, or previous match | no |
| GTIN / UPC | digits, or "—" | yes, unless picked from the catalog | barcode scan / OCR, typed manually, or "—" | yes |
| Lot number | string, uppercase | yes | OCR (step 2) or typed | yes |
| Best by | `MM/DD/YYYY` | no [observed] | OCR (step 2) or typed | yes |
| Photo 1–5 | image + quality results | yes; 1 is skipped with manual/catalog entry; 3–5 reused from a match | camera | retake |
| Photos reused flag | bool | — | duplicate match | no |
| Quality results per photo | sharpness, detection, readability, regions, edges | — | on-device analysis [inferred] | no |

## 10. Edge cases

- Low light with flash Off: guidance only; capture still possible. [observed]
- Turning flash to Auto or On clears the low-light state. [observed]
- The barcode can't be read, or the user skips the photo with Enter manually: step 1 has no photo. [observed] [inferred] The reviewer then sees 4 photos (Q-04.3).
- A duplicate match where the best-by differs: reuse is still offered. [observed]
- The user exits in the middle of step 4: everything captured for that item is lost, with no warning. [observed]

## 11. Open questions

- **Q-04.1** Closing the camera mid-item has no confirmation, while closing Tag Assignment does. Should the camera warn too? Are the photos discarded?
- **Q-04.2** Should low light or a not-ready viewfinder block the shutter, or only advise?
- **Q-04.3** Manual barcode entry: what validation is needed (required, 8/12/13/14 digits, check digit)? Is it acceptable that step 1 then has no photo?
- **Q-04.4** How is the product name resolved from a GTIN (CafeOps catalog lookup, offline cache)? What happens with an unknown GTIN?
- **Q-04.5** Best by: which formats and validation (real date, not in the past)? Can it be empty for non-perishables? Sample data shows "—".
- **Q-04.6** Duplicate detection scope: this device only, this user, or all of CafeOps? Over what time window ("recent")?
- **Q-04.7** Where does the ingredient catalog for items without a barcode come from? Is it available offline? Who maintains it?
- **Q-04.8** Can staff override a failed quality check (for example a damaged label that can never be sharp)?
- **Q-04.9** The design data has per-step live coaching text that is never shown ("Searching for barcode…", "Move closer to the date stamp", "Move back to fit the package", "Label edges cut off · move back"). Should live guidance use it?
- **Q-04.10** Are ingredients and nutrition read into structured data on the device, or only stored as photos for the reviewer?
- **Q-04.11** Should flash and grid settings persist across sessions?
- **Q-04.12** Fix mode only replaces the flagged photo. Can the staff member also correct metadata (lot, expiry) while fixing?
