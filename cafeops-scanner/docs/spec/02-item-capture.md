# Item capture: Guided Camera Scanner

Covers the **Guided Camera Scanner** and its sheets: **Enter barcode manually**, **Find in ingredient catalog** and **Matches a recent scan**. Also covers **fix mode** (replacing a flagged photo).

Tags: **[observed]** = visible in the design. **[inferred]** = assumption; confirm before building. **[decided]** = confirmed by the product owner (see [Overview › Decisions](00-overview.md#decisions)).

> **Prototype build [decided]:**
> - Photos are only taken and stored. Ingredients and nutrition are processed in CafeOps after the session is done.
> - Nothing is sent anywhere in this test build.

## 1. Purpose and user goal

For every item in a delivery, staff take 5 guided photos. The app reads the barcode, lot and expiry from them, and the photos become the review evidence. The flow is built for one-handed, fast use in mixed lighting: live hints, a quality check after each shot, and shortcuts for items without a barcode or items already scanned.

## 2. Entry points and navigation

**Dashboard**, **Batch Detail** and **Item Detail** are outside the core scope. Rows marked *deferred* need Item Detail. First-build handling: [Shared rules §2](04-shared-rules-and-data.md#2-scope-boundary).

| From | Trigger | Starts at | Tag |
|---|---|---|---|
| **Session Entry Modal** | Start receiving | Step 1, new item, new batch | [observed] |
| **Dashboard** | Continue last receiving | Step 1, new item, active batch | [observed] |
| **Batch Detail** (Saved locally) | Add items | Step 1, new item | [observed] |
| **Batch Detail** (Approved / Partly approved / Needs attention) | Add items | Step 1, new item. Snackbar: "Adding to PO <n>. New items go to CafeOps as a follow-up." | [observed] |
| **Tag Assigned** | Scan next item | Step 1, next item. Snackbar: "Item saved with QR-x. Scan the next item." | [observed] |
| **Item Detail** / **Reviewer notes** | Fix now | The flagged step, **fix mode** (*deferred*) | [observed] |
| App launch, with an interrupted item | "Continue" in the resume prompt (§7.5) | The step the user left, with the photos already taken | [decided] |

| Exit | Goes to | Tag |
|---|---|---|
| Close (X), normal mode | **Batch Detail** in the design. In the prototype build, the start screen (**Session Entry Modal**). The in-progress item is kept so it can be resumed (§7.5). | [observed] / [inferred] destination / [decided] kept |
| Close (X), fix mode (*deferred*) | **Item Detail** | [observed] |
| Step 5 → **Assign tag** | **Tag Assignment** ([Tagging](03-qr-tagging.md)) | [observed] |
| **Skip to QR tag** (duplicate match) | **Tag Assignment** | [observed] |
| Fix mode → **Replace photo** (*deferred*) | **Item Detail** | [observed] |

The camera screen is not added to the back stack ([Shared rules R-X.8](04-shared-rules-and-data.md#6-navigation)).

## 3. Screen anatomy (behavioral)

- **Header**: Close (X); vendor name and "PO <number>" (PO hidden when the batch has none; "Receiving" instead of the vendor for a skipped batch, see [01 R-S.21](01-session-setup.md#35-rules)); **Flash**; **Grid**. [observed]
- **Step tracker**: 5 steps labelled Barcode · Lot & exp. · Packaging · Ingredients · Nutrition. Done steps show a check, the current step is highlighted, and later steps show their number. [observed]
- **Viewfinder**:
  - a framing region sized for the step;
  - an optional rule-of-thirds grid;
  - a guidance pill;
  - a "Low light" warning chip when relevant. [observed]
- **Bottom bar**:
  - left: a thumbnail of the last photo with "N of 5 captured" (steps 2–5). The design's **Enter manually** button here is moved to the step-1 review (R-C.2) [decided, delegated];
  - centre: shutter;
  - right: **No barcode?** (step 1 only). [observed]

## 4. Capture steps [observed]

| Step | Title | Framing hint | Quality checks shown on a good capture | Data read |
|---|---|---|---|---|
| 1 | GTIN / Barcode | "Center the barcode in the frame" | Sharpness: Sharp · Barcode: Detected | GTIN, recognized automatically by the camera [decided] |
| 2 | Lot & expiration | "Fill the frame with the lot and date stamp" | Sharpness: Good. (The OCR check is replaced by the editable fields.) | Lot number, Best-by date |
| 3 | Packaging condition | "Capture the full package, front side" | Sharpness: Sharp · Package edges: All 4 corners in frame | — (evidence of condition) |
| 4 | Ingredients panel | "Keep the full ingredients list in frame" | Sharpness: Sharp · OCR readability: Clear (N words) · Regions found: 1 text block | none on the device; the photo is processed in CafeOps after the session [decided] |
| 5 | Nutrition label | "Keep the whole panel flat and in focus" | Sharpness: Sharp · OCR readability: Clear (N words) · Regions found: Nutrition table | none on the device; the photo is processed in CafeOps after the session [decided] |

The figures in the "Clear (N words)" check are example values from the design.

### 4.1 Step 1: GTIN / Barcode

- **R-C.1** [decided] The camera recognizes the barcode automatically. [observed] The review sheet shows the GTIN in an editable field, with the help text "Compare with the photo. Tap to fix misread digits." It uses a numeric keypad.
- **R-C.30** [decided] The product is looked up by GTIN in the CafeOps product database. Every product being scanned exists there, so the name is always found. [inferred] The database is available offline, like the catalog (R-C.33).
- **R-C.2** Two alternatives exist at step 1 only:
  - **Enter manually** (§7.1), offered only when the camera can't read the barcode [decided]. It appears on the step-1 review after a capture where no barcode was detected [decided, delegated];
  - **No barcode?** (§7.2) [observed].
- **R-C.36** [decided, delegated] Editing the GTIN on the step-1 review goes through the same checks as manual entry (§7.1, steps 2–4). **Next step** stays disabled until the number passes and a product is found.

### 4.2 Step 2: Lot & expiration

- **R-C.3** [observed] The review sheet shows **Lot number** and **Best by** (`MM/DD/YYYY`), both prefilled from the photo and both editable.
- **R-C.4** [observed] Lot number is uppercased as typed.
- **R-C.5** [observed] Help texts:
  - Lot: "Read from photo · tap to fix"; "Edited" once changed; "Couldn't read · enter manually" when empty (shown in the error state).
  - Best by: "Read from photo · tap to fix", or "Edited".
- **R-C.6** [observed] Lot number is required. **Next step** stays disabled while it is empty.
- **R-C.7** [decided] Best by is **required** and must be a real calendar date in `MM/DD/YYYY` format. [decided, delegated] **Next step** stays disabled until it is. Error text: "Enter the best-by date as MM/DD/YYYY".
- **R-C.8** [observed] On **Next step**, the app runs duplicate detection (§7.3).

### 4.3 Step 5: Nutrition label

- **R-C.9** [observed] The primary action is labelled **Assign tag** instead of **Next step**, and it opens **Tag Assignment**.

## 5. States

### 5.1 Live viewfinder

| State | Pill | Tag |
|---|---|---|
| Aligning | Shows the step's framing hint. | [observed] |
| Ready (steady and in focus) | "Ready — tap to capture". Frame and pill switch to the positive style. | [observed] |
| Low light (flash Off) | "Too dark · turn on flash". The "Low light" chip shows. Never reaches Ready. | [observed] |

- **R-C.10** [decided] The shutter works in every live state, including not-ready and low light. Readiness is guidance only.
- **R-C.31** [decided] Live guidance uses step-specific coaching text from the design, alongside the framing hint. [inferred] Each message shows while its condition is detected:

  | Step | Coaching text |
  |---|---|
  | 1 | "Searching for barcode…" |
  | 2 | "Move closer to the date stamp" |
  | 3 | "Move back to fit the package" |
  | 4 | "Hold steady" |
  | 5 | "Label edges cut off · move back" |

### 5.2 Analyzing

- **R-C.11** [observed] After the shutter: the "Checking image…" overlay shows. Further shutter taps are ignored until the review sheet opens.

### 5.3 Review: passed

- Title "Image looks good", "Step N of 5", the step's quality checks (table in §4) and the step's fields (§4.1, §4.2). [observed]
- Actions: **Retake**, plus **Next step**, **Assign tag** or **Replace photo**. [observed]

### 5.4 Review: retake needed

- Title "Retake needed". The preview is blurred. Checks: Sharpness: Blurry · Readability: Text unreadable (error). [observed]
- **R-C.12** [observed] The primary action is disabled. The only way on is **Retake**. [decided] There is no override.

### 5.5 Disabled controls (summary)

| Control | Disabled when | Tag |
|---|---|---|
| Next step / Assign tag / Replace photo | The capture is not sharp, or (step 2, normal mode) Lot is empty | [observed] |
| Shutter | Analyzing, or the review sheet is open (taps ignored) | [observed] |

## 6. Interactions

| Control | Action | Conditions | Tag |
|---|---|---|---|
| Close (X) | Leave the camera | Normal mode → Batch Detail (prototype build: New receiving). Fix mode → Item Detail. The item's progress is kept (§7.5). | [observed] |
| Android system back | A sheet is open: close it (same as Retake / Cancel / its secondary action). No sheet open: same as Close (X). | — | [decided, delegated] |
| Flash | Cycle Off → Auto → On | Resets to Off for each new item and is not remembered [decided]. | [observed] / [decided] |
| Grid | Toggle the grid overlay | Remembered across items and sessions [decided]. | [observed] / [decided] |
| Shutter | Capture, analyze, review | See §5. | [observed] |
| Retake / drag the review sheet down | Back to live, same step | — | [observed] |
| Next step | Go to the next step | See R-C.6, R-C.8. | [observed] |
| Last-photo thumbnail | Shows the previous step's photo | Display only. | [observed] |

## 7. Sub-flows

### 7.1 Enter barcode manually: validation loop

The sheet comes from the design [observed]. The trigger, checks and loop are [decided, delegated], as manual entry is a fallback for when the camera can't read the barcode [decided].

**Trigger**
- **R-C.32** At step 1, a capture where no barcode is detected opens the review sheet with:
  - title "Barcode not found";
  - the check "Barcode: Not detected" (error);
  - actions **Retake** (primary) and **Enter manually**.

  Manual entry isn't offered anywhere else.
- **R-C.13** The photo from that capture is kept as the step-1 photo, as evidence of the label. After manual entry the item still has all 5 photos.

**Sheet** [observed, copy adjusted]
- "Enter barcode manually — Type the number printed under the barcode."
- **GTIN / UPC** field: numeric keypad, digits only, at most 14. A live counter shows "N digits".
- Actions: **Cancel** and **Check**. Dragging down or system back works like Cancel.

**Validation loop (on Check)**

| # | Check | Fails → message under the field |
|---|---|---|
| 1 | Not empty | "Enter the barcode number" |
| 2 | Length is 8, 12, 13 or 14 digits (GTIN-8, UPC-A, EAN-13, GTIN-14) | "A barcode has 8, 12, 13 or 14 digits" |
| 3 | GS1 check digit is valid (R-C.37) | "This number doesn't add up. Check the digits against the label." |
| 4 | A product with this GTIN exists in the CafeOps product database | "No product with this barcode. Check the number, or retake the photo." |
| 5 | All pass | The sheet shows the product found: name and GTIN. Actions **Use this product** (primary) and **Not this product**. |

- **R-C.14** A failed check keeps the typed number, so the user can fix the wrong digit and tap **Check** again. Typing clears the message.
- **R-C.38** **Use this product** sets the item's name and GTIN and goes to step 2.
- **R-C.39** **Not this product** clears the field and returns to the input, for another loop.
- **R-C.40** After 3 failed checks in a row, the sheet also offers **Find in catalog instead**, which opens §7.2.
- **R-C.41** **Cancel** closes the sheet and returns to the step-1 review, where **Retake** can try the camera again.

**Rules**
- **R-C.37** GS1 check digit:
  1. Take every digit except the last (the check digit).
  2. Starting from the rightmost of those, multiply the digits alternately by 3 and 1.
  3. Sum the results.
  4. The check digit must equal `(10 − sum mod 10) mod 10`.
- **R-C.42** The GTIN is stored as 14 digits, padded with leading zeros (for example `036000291452` → `00036000291452`), matching the design's sample data. Lookups use the padded form.
- **R-C.43** Every product being scanned exists in CafeOps [decided]. A failed lookup (check 4) is treated as a typing mistake, not a new product.
- Note for test data: most GTINs in the design's sample data are made up and **fail** the check digit. Two examples are `00078742351829` and `00070852993013`. Prototype fixtures need real or correctly generated GTINs, for example `036000291452` or `4006381333931`.

### 7.2 No barcode → Find in ingredient catalog [observed]

- Sheet "Find in ingredient catalog".
- Search field "Search tomatoes, herbs, bakery…" with a clear button. It filters by name or category (case-insensitive "contains").
- Each result shows name and category (for example "Fresh Basil · Herbs", "Sourdough Loaf · Local bakery").
- **R-C.15** [observed] Picking an entry sets the item name, sets GTIN to "—" (none) and goes to step 2. No step-1 photo is taken.
- **R-C.33** [decided] The catalog is defined in CafeOps and works offline.
- **Cancel** closes the sheet.

### 7.3 Duplicate detection → Matches a recent scan [observed]

- **R-C.16** [observed] On step 2 **Next step**, the app checks for an existing item with the **same GTIN and the same lot**.
- **R-C.17** [decided] The check covers all items in CafeOps, not just this device. [inferred] In the prototype build, which sends nothing, it uses local test data.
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

> **Deferred.** Fix mode is entered from **Item Detail**, which is outside the core scope. It is kept here because it reuses the capture screen (Q-X.6).

- Opened from **Fix now** on a flagged item. Starts at the step the reviewer flagged.
- **R-C.18** [observed] In fix mode:
  - only the flagged step is captured;
  - the step-1 alternatives, the last-photo thumbnail and the GTIN/Lot/Best-by fields are hidden;
  - the primary action is **Replace photo**.
- **R-C.19** [observed] On **Replace photo**:
  - the item's status is set back to `local` and its flag is cleared;
  - the app returns to **Item Detail**;
  - snackbar "Photo replaced. Item queued for re-review."
- **R-C.34** [decided] In fix mode the staff member can also correct the item's data (for example lot or expiry) when what was processed doesn't match the real item.
- **R-C.25** [decided] After the replacement the item shows **Saved locally**, then **In review** once the photo is uploaded. It becomes **Approved** only when an admin approves it in the review tool ([Sync model §3.3](context/sync-and-status-model.md#33-item-display-status-observed)).

### 7.5 Resume an interrupted item [decided]

The prototype throws the in-progress item away when the camera closes. The product decision replaces that:

- **R-C.26** [decided] Closing the camera mid-item keeps the item's progress: the current step and the photos and data captured so far.
- **R-C.27** [decided] The next time the app is opened, it asks whether to **continue the last session** or **start a new one**.
  - **Continue** returns the user to the step they left, in the same batch, with the earlier photos kept.
  - **Start new**: the interrupted item is discarded and **New receiving** opens [decided].
- **R-C.28** [inferred] Progress is saved on the device continuously, so it also survives the app being closed by the system or the phone restarting, not only the X button.
- **R-C.29** [decided] The prompt shows after sign-in, and only if the signed-in user is the one who started the interrupted session. Other users are not offered it.
  - Sign-in is out of scope for now, so [inferred] the prototype build shows the prompt on every launch that has an interrupted item.
  - [inferred] The prompt is a dialog showing vendor, PO and the step reached; no design exists.
- **R-C.35** [decided] Inside the app, **Continue** (Dashboard's "Continue last receiving", once it exists) also resumes the interrupted item at its step.

## 8. Business rules (summary)

| ID | Rule | Tag |
|---|---|---|
| R-C.20 | Every new item goes through steps 1→5 in order, or 1→2 → tag when photos are reused. Steps can't be skipped or reordered. | [observed] |
| R-C.21 | Every step needs a capture that passes the quality check before moving on. | [observed] |
| R-C.22 | Leaving the camera keeps the in-progress item for resuming (§7.5). The item is only committed to the batch when its tag is assigned. | [decided] |
| R-C.23 | Quality checks include sharpness, barcode detection, OCR readability, text regions and package edges. | [observed] |
| R-C.24 | An item without a barcode keeps GTIN "—". Lot is still required. | [observed] |

## 9. Data

| Field | Type | Required | Source | Editable here |
|---|---|---|---|---|
| Batch | ref | yes | session | no |
| Product name | string | yes | CafeOps product database by GTIN [decided], catalog pick, or previous match | no |
| GTIN / UPC | 14 digits, zero-padded (R-C.42), or "—" | yes, unless picked from the catalog | recognized by the camera [decided], typed manually as a fallback (§7.1), or "—" | yes, re-checked (R-C.36) |
| Lot number | string, uppercase | yes | OCR (step 2) or typed | yes |
| Best by | `MM/DD/YYYY`, a real date [decided] | yes [decided] | OCR (step 2) or typed | yes |
| Photo 1–5 | image + quality results | yes. Photo 1 is kept after manual entry (R-C.13) and missing only for catalog items. 3–5 can be reused from a match. | camera | retake |
| Photos reused flag | bool | — | duplicate match | no |
| Quality results per photo | sharpness, detection, readability, regions, edges | — | on-device analysis [inferred] | no |
| Ingredients / nutrition content | — | — | not read on the device; processed in CafeOps after the session [decided] | no |

## 10. Edge cases

- Low light with flash Off: guidance only; capture still possible. [observed]
- Turning flash to Auto or On clears the low-light state. [observed]
- The barcode can't be read: the step-1 review offers **Enter manually**, and the photo of the label is kept (R-C.13).
- The typed number passes the check digit but belongs to a different product: the user sees the product name before using it, and can choose **Not this product** (R-C.39).
- A duplicate match where the best-by differs: reuse is still offered. [observed]
- The user exits in the middle of step 4: steps 1–3 and the data read so far are kept. On the next app launch the user is offered to continue at step 4. [decided]

## 11. Open questions

- **Q-C.1** ✅ *Resolved:* closing the camera keeps the item's progress. The next app launch asks whether to continue the last session or start a new one (§7.5).
- **Q-C.2** ✅ *Resolved:* low light and not-ready only advise (R-C.10).
- **Q-C.3** ✅ *Resolved (delegated):* manual entry is a validation loop: length, GS1 check digit, product lookup, then the user confirms the product (§7.1).
- **Q-C.4** ✅ *Resolved:* the camera recognizes the barcode and the product comes from the CafeOps product database, where it always exists (R-C.1, R-C.30).
- **Q-C.5** ✅ *Resolved:* best-by can't be empty (R-C.7).
- **Q-C.6** ✅ *Resolved:* duplicate detection covers all of CafeOps (R-C.17).
- **Q-C.7** ✅ *Resolved:* the catalog is defined in CafeOps and works offline (R-C.33).
- **Q-C.8** ✅ *Resolved:* no override for a failed quality check (R-C.12).
- **Q-C.9** ✅ *Resolved:* live guidance uses the step-specific coaching text (R-C.31).
- **Q-C.10** ✅ *Resolved:* photos only; CafeOps processes them after the session (§4).
- **Q-C.11** ✅ *Resolved:* grid is remembered, flash is not (§6).
- **Q-C.12** ✅ *Resolved:* yes, when the processed data doesn't match the real item (R-C.34).
- **Q-C.13** ✅ *Resolved:* the prompt shows after sign-in, only to the user who started the session (R-C.29). The prompt's look is [inferred].
- **Q-C.14** ✅ *Resolved:* discard the item and open New receiving (R-C.27).
- **Q-C.15** ✅ *Resolved:* yes (R-C.35).
- **Q-C.16** ✅ *Resolved:* no, only the same user (R-C.29).
