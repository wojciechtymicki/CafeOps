# Delivery session setup

Covers the **Session Entry Modal** ("New receiving"), the invoice camera ("Delivery invoice") and the date picker ("Select delivery date").

Tags: **[observed]** = visible in the design. **[inferred]** = assumption; confirm before building. **[decided]** = confirmed by the product owner (see [Overview › Decisions](00-overview.md#decisions)).

> **Prototype build [decided]:**
> - This screen is the app's **start screen**, and the user can **skip** it.
> - The invoice is only **photographed**. Vendor, PO and date are **typed in by hand**.
> - Reading the invoice (OCR) will happen in CafeOps later. The design's on-device auto-fill states are removed (§3.6).

## 1. Purpose and user goal

Before scanning items, staff open a **batch** for the delivery. They photograph the invoice or ticket and enter the vendor, PO number and delivery date. Linking the batch to the invoice and PO lets CafeOps match invoices.

## 2. Entry points and navigation

| From | Trigger | Lands on | Tag |
|---|---|---|---|
| App start | — | **Session Entry Modal**, as the start screen | [decided] |
| App start, with an interrupted item | "Start new" in the resume prompt | **Session Entry Modal** | [decided] ([02 §7.5](02-item-capture.md#75-resume-an-interrupted-item-decided)) |
| **Tag Assigned** | Finish scanning | **Session Entry Modal** | [inferred] ([Shared rules §2](04-shared-rules-and-data.md#2-scope-boundary)) |

In the design, **Dashboard** and **Navigation drawer** open this screen; both are out of scope.

| From the start screen | Goes to | Tag |
|---|---|---|
| Photograph the invoice / Add more pages | invoice camera, over the form | [observed] |
| Delivery date field | date picker dialog | [observed] |
| Start receiving (valid) | **Guided Camera Scanner**, step 1, for the new batch | [observed] |
| **Skip** | **Guided Camera Scanner**, step 1, in a new batch without details (R-S.21) | [decided] / [decided, delegated] |

- **R-S.1** [observed] Every time the screen opens, the form resets: no pages, empty vendor and PO, date = today.

## 3. Session Entry Modal

### 3.1 Sections

1. **Delivery invoice / ticket** [observed]
   - Subtitle: "Required for invoice matching in CafeOps" when there are no pages; "N page(s) attached" when there are.
   - No pages: a large target "Photograph the invoice — Snap every page. Multi-page paperwork is supported."
   - With pages: thumbnails "Page 1…N", each with a remove (X) button, plus **Add more pages**.
2. **Details** [observed]
   - Fields: **Vendor name**, **PO number**, **Delivery date**, all entered by hand [decided].
   - Subtitle: "Enter the details from the invoice" [decided, delegated]. It replaces the design's "Filled in automatically from the invoice photo".
3. **Start receiving** (primary button). [observed]
4. **Skip** [decided]. Placement isn't designed. [decided, delegated] It takes the place of the design's close (X), top left, because the start screen has nothing underneath to return to.

### 3.2 States

| State | Behavior | Tag |
|---|---|---|
| Default | No pages. Fields empty except the date (today). | [observed] |
| Vendor focused | The other sections hide. A suggestion list shows under the field (§3.4). | [observed] |
| Validation error | Empty Vendor: "Enter the vendor to continue". Empty PO: "Enter the PO number to continue". Both fields show their error state. | [observed] |
| Validation error, no invoice | No page when **Start receiving** is tapped: "Add a photo of the invoice to continue", shown under the invoice section. | [decided] |

### 3.3 Interactions

| Control | Action | Conditions / result | Tag |
|---|---|---|---|
| Photograph the invoice / Add more pages | Open the invoice camera | — | [observed] |
| Page thumbnail X | Remove that page | Pages renumber. | [observed] |
| Vendor name | Type a vendor | — | [observed] |
| Vendor suggestion | Pick a known vendor | Sets the vendor. | [observed] |
| PO number | Type the PO | Only digits and `-` are accepted. The PO format is to be defined later (Q-S.3); until then there's no format check. | [observed] |
| Delivery date | Open the date picker | — | [observed] |
| Start receiving | Validate, then create the batch | See R-S.8 – R-S.10. | [observed] |
| Skip | Leave setup and go to the camera | See R-S.21. If invoice pages were photographed, ask for confirmation first, because they will be discarded (R-S.18). | [decided] |

### 3.4 Vendor suggestions [observed]

- Shown while the Vendor field has focus.
- Source: vendors seen before. Filtered by case-insensitive "contains". The exact current value is excluded. At most 4 are shown.
- When nothing matches, the design says "New vendor · it will be added to CafeOps". Whether new vendors need approval is out of scope (Q-S.4).
- Tapping outside the field closes the list.

### 3.5 Rules

- **R-S.8** **Start receiving** requires:
  - at least one invoice page [decided];
  - a non-empty Vendor and a non-empty PO, after trimming [observed].
- **R-S.9** [observed] On success a batch is created with:
  - a new sequential id;
  - vendor (trimmed), PO (trimmed), delivery date and invoice pages;
  - created = now;
  - status `unsynced` (Saved locally).
- **R-S.10** [observed] The new batch becomes the active batch and the camera opens at step 1.
- **R-S.18** [decided] Leaving the form while invoice pages are photographed must ask for confirmation, because the pages are discarded.
  [decided, delegated] Dialog in the same pattern as **Cancel this item?**:
  - title "Discard invoice photos?";
  - body "The N page(s) you photographed won't be saved.";
  - actions **Keep editing** / **Discard**.
- **R-S.21** [decided, delegated] **Skip** creates a new batch with no invoice, vendor or PO, delivery date = today, status Saved locally, and a `detailsSkipped` flag. It then opens the camera at step 1. Items scanned after Skip belong to this batch, and are never mixed into an earlier batch.
  - The camera header shows "Receiving" instead of a vendor, with no PO line. This is the design's own fallback. [observed]
  - The Finish scanning snackbar starts "Batch saved." instead of "<Vendor> batch saved.", again the design's fallback. [observed]
  - The details can't be added later in the prototype build, because Batch Detail is out of scope. [inferred] When Batch Detail exists, a skipped batch should be flagged there so its details can be completed.
- **R-S.22** [decided, delegated] Android system back on this screen:
  - with photographed pages, it shows the R-S.18 dialog first;
  - otherwise it leaves the app, since this is the start screen.

  Back inside the invoice camera works like **Done** / close. Back on the date picker works like **Cancel**.

### 3.6 Removed from the design

**[decided]** Invoice reading on the device is out of scope. CafeOps will read invoices later (Q-S.2, Q-S.7, Q-S.8). These parts of the design are removed:

| Removed | Was |
|---|---|
| R-S.2 – R-S.5 | OCR runs when the first page is kept, then fills Vendor, PO and date. |
| R-S.6, R-S.7 | Vendor states found / mismatch, and the chip **Use "<vendor>" from invoice**. |
| R-S.17 (part) | The date help text "Found on invoice". |
| States | "Reading invoice…", "Filled from invoice", "Not found on invoice". |

## 4. Invoice camera ("Delivery invoice")

### 4.1 Content [observed]

- Header: close (X), "Delivery invoice", page label ("Page N", or "Retaking page N"), flash control.
- Viewfinder with a page frame and a guidance pill.
- Bottom bar:
  - **Auto** toggle (auto-capture, on by default);
  - shutter;
  - strip of captured page thumbnails;
  - **Done · N** (shown once at least one page exists).

### 4.2 Live states

| State | Pill text | Tag |
|---|---|---|
| Searching | "Fit the whole page inside the frame" | [observed] |
| Page found, Auto on | "Page found · hold steady". Captures automatically after a short hold. | [observed] |
| Page found, Auto off | "Page found — tap to capture" | [observed] |
| Glare | "Glare on page · tilt or turn flash off" (warning style). Triggered by glare detected in the image. | [observed] copy / [decided] trigger |
| Analyzing | "Checking page…" overlay | [observed] |

### 4.3 Review sheet (after capture) [observed]

| Variant | Title | Quality checks | Actions |
|---|---|---|---|
| New page, readable | "Page N looks good" | Edges: Auto-cropped · Readability: Text readable · Glare: None, or "Minor glare" (warning) | **Retake**, **Keep page** |
| New page, unreadable | "Retake needed" | Edges: Auto-cropped · Readability: "Blurry · unreadable" (error) | **Retake**; **Keep page** disabled |
| Existing page (opened from the strip) | "Page N" | same checks | **Retake**, **Delete** |

### 4.4 Interactions

| Control | Result | Tag |
|---|---|---|
| Flash | Cycles Off → Auto → On → Off. | [observed] |
| Auto toggle | Turns auto-capture on or off. | [observed] |
| Shutter | Captures, then analyzes. Ignored while analyzing or while the review sheet is open. | [observed] |
| Keep page | Adds the page. In "retaking page N" mode, replaces page N instead and shows snackbar "Page N replaced." | [observed] |
| Retake (or drag the sheet down) | Back to the live view. For an existing page, enters "Retaking page N". | [observed] |
| Delete (existing page) | Removes the page. Snackbar "Page N deleted." | [observed] |
| Strip thumbnail | Opens that page's review sheet. | [observed] |
| Done · N / Close (X) | Back to the form. | [observed] |

- **R-S.11** [observed] An unreadable page cannot be kept.
- **R-S.12** [observed] The thumbnail of the page being reviewed or retaken is highlighted in the strip.
- **R-S.19** [decided] There is no maximum number of pages.

## 5. Date picker ("Select delivery date")

- **R-S.13** [observed] Modal calendar:
  - headline with the selected date (e.g. "Mon, Oct 12");
  - month label with previous/next arrows;
  - weekday header S M T W T F S.
- **R-S.14** [observed] Future dates are disabled. **Next month** is disabled while the current month is shown.
- **R-S.20** [decided] The delivery date can be at most one month in the past. Earlier dates are disabled, and **Previous month** stops at that limit. [inferred] "One month" means the same day of the previous month.
- **R-S.15** [observed] Today is outlined. The selected date is filled.
- **R-S.16** [observed] **Cancel** keeps the previous date. **OK** applies the selection.
- **R-S.17** [observed] Date help text below the field: "Today" or "Past delivery".

## 6. Data

| Field | Type | Required | Source | Editable |
|---|---|---|---|---|
| Invoice pages | ordered list of images (≥1) | yes, unless skipped [decided] | camera | add / retake / delete / remove |
| Vendor name | string | yes, unless skipped | typed, or a suggestion [decided] | yes |
| PO number | string, digits and `-` (e.g. `4500-2479`); format to be defined | yes, unless skipped | typed [decided] | yes |
| Delivery date | date, today minus 1 month … today | yes (defaults to today) | picker [decided] | yes |
| Batch id | string, sequential | — | system | no |
| Created at | timestamp | — | system | no |
| detailsSkipped | bool | — | set by Skip (R-S.21) | no |

## 7. Edge cases

- The user removes every page: **Start receiving** is blocked until a page is added again. [decided]
- Offline: the whole flow works, since nothing is read or sent. [decided]
- The user skips setup after photographing pages: confirmation first (R-S.18), then the pages are discarded and a batch without details is created (R-S.21).

## 8. Open questions

- **Q-S.1** ✅ *Resolved:* an invoice photo is required to start receiving (R-S.8).
- **Q-S.2** ✅ *Resolved:* no invoice reading in this build. Vendor, PO and date are typed in (§3.6).
- **Q-S.3** ⏸ *Deferred:* the PO format is to be defined later. Until then: digits and `-` only, no format check.
- **Q-S.4** ✅ *Resolved:* vendor approval and mismatch reporting are out of scope for now.
- **Q-S.5** ✅ *Resolved:* the delivery date can be up to one month in the past (R-S.20).
- **Q-S.6** ✅ *Resolved:* leaving with photographed pages asks for confirmation (R-S.18).
- **Q-S.7** ✅ *Resolved:* the "not found on invoice" state is removed (§3.6).
- **Q-S.8** ✅ *Resolved:* invoice reading happens in CafeOps, not on the device (§3.6).
- **Q-S.9** ✅ *Resolved:* the glare warning is triggered by glare detected in the image (§4.2).
- **Q-S.10** ✅ *Resolved:* no maximum number of pages (R-S.19).
- **Q-S.11** ✅ *Resolved:* "Add a photo of the invoice to continue", under the invoice section (§3.2).
- **Q-S.12** ✅ *Resolved (delegated):* Skip creates a new batch without details and opens the camera (R-S.21).
- **Q-S.13** ✅ *Resolved (delegated):* "Enter the details from the invoice" (§3.1).
