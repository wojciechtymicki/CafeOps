# Delivery session setup

Covers the **Session Entry Modal** ("New receiving"), the invoice camera ("Delivery invoice") and the date picker ("Select delivery date").

Tags: **[observed]** = visible in the design. **[inferred]** = assumption; confirm before building.

## 1. Purpose and user goal

Before scanning items, staff open a **batch** for the delivery. They photograph the invoice or ticket, and the app reads vendor, PO number and delivery date from it. Staff check and correct those values, then start receiving. Linking the batch to the invoice and PO lets CafeOps match invoices.

## 2. Entry points and navigation

| From | Trigger | Lands on |
|---|---|---|
| **Dashboard** | New delivery card | **Session Entry Modal** [observed] |
| **Navigation drawer** | Start new receiving | **Session Entry Modal** [observed] |

| From the modal | Goes to |
|---|---|
| Close (X) | closes the modal, back to the screen underneath [observed] |
| Photograph the invoice / Add more pages | invoice camera, over the modal [observed] |
| Delivery date field | date picker dialog [observed] |
| Start receiving (valid) | **Guided Camera Scanner**, step 1, for the new batch [observed] |

- **R-03.1** [observed] Every time the modal opens, the form resets: no pages, empty vendor and PO, date = today.

## 3. Session Entry Modal

### 3.1 Sections [observed]

1. **Delivery invoice / ticket**
   - Subtitle: "Required for invoice matching in CafeOps" when there are no pages; "N page(s) attached" when there are.
   - No pages: a large target "Photograph the invoice — Snap every page. Multi-page paperwork is supported."
   - With pages: thumbnails "Page 1…N", each with a remove (X) button, plus **Add more pages**.
2. **Details**
   - Subtitle: "Filled in automatically from the invoice photo" before any page; "Read from the invoice · check and edit if needed" after.
   - Fields: **Vendor name**, **PO number**, **Delivery date**.
3. **Start receiving** (primary button).

### 3.2 States

| State | Behavior | Tag |
|---|---|---|
| Default | No pages. Fields empty except the date (today). | [observed] |
| Reading invoice | Right after the first page is kept, Vendor and PO show a reading indicator. Help texts: "Reading vendor from invoice…" and "Reading PO from invoice…". PO placeholder: "Reading invoice…". | [observed] |
| Filled from invoice | Vendor, PO and date are set. Help: "Found on invoice · edit if needed". Date help: "Found on invoice · today", or just "Found on invoice". | [observed] |
| Not found on invoice | Vendor help: "Not found on invoice · enter manually". PO help: "No PO found on invoice · enter it manually". | [observed] (states exist; trigger see Q-03.7) |
| Vendor mismatch | The user typed a vendor before the read finished, and it differs from the invoice. Help: "Entered manually · invoice shows a different name". An action chip appears: **Use "<invoice vendor>" from invoice**. | [observed] |
| Vendor focused | The other sections hide. A suggestion list shows under the field (see §3.4). | [observed] |
| Validation error | Empty Vendor: "Enter the vendor to continue". Empty PO: "Enter the PO number to continue". Both fields show their error state. | [observed] |

### 3.3 Interactions

| Control | Action | Conditions / result | Tag |
|---|---|---|---|
| Close (X) | Close the modal | No confirmation. Captured pages and entered data are discarded (see Q-03.6). | [observed] |
| Photograph the invoice / Add more pages | Open the invoice camera | — | [observed] |
| Page thumbnail X | Remove that page | Pages renumber. | [observed] |
| Vendor name | Type a vendor | Help becomes "Entered manually". Clearing the field resets the help. | [observed] |
| Vendor suggestion | Pick a known vendor | See R-03.6. | [observed] |
| Use "<vendor>" from invoice | Replace the typed vendor with the invoice vendor | Help becomes "Found on invoice · edit if needed". | [observed] |
| PO number | Type the PO | Only digits and `-` are accepted. Help becomes "Entered manually". If cleared while pages exist: "No PO found on invoice · enter it manually". | [observed] |
| Delivery date | Open the date picker | — | [observed] |
| Start receiving | Validate, then create the batch | See R-03.8 – R-03.10. | [observed] |

### 3.4 Vendor suggestions [observed]

- Shown while the Vendor field has focus.
- Source: vendors seen before. Filtered by case-insensitive "contains". The exact current value is excluded. At most 4 are shown.
- When nothing matches: "New vendor · it will be added to CafeOps".
- Tapping outside the field closes the list.

### 3.5 Rules

- **R-03.2** [observed] Invoice OCR runs once, when the first page is kept (page count goes from 0 to 1).
- **R-03.3** [observed] If the user has not typed a vendor, OCR fills Vendor.
- **R-03.4** [observed] If the user has typed a vendor:
  - it matches the invoice vendor (case-insensitive) → the state becomes "found";
  - it doesn't match → the state becomes "mismatch" and the typed value is kept.
- **R-03.5** [observed] OCR also fills PO and delivery date.
- **R-03.6** [observed] Picking a suggestion sets the vendor. The state becomes:
  - "found" if it equals the invoice vendor;
  - "mismatch" if the invoice shows a different vendor;
  - "manual" otherwise.
- **R-03.7** [observed] The user can keep a mismatched vendor. It does not block **Start receiving**.
- **R-03.8** [observed] **Start receiving** requires a non-empty Vendor and a non-empty PO (after trimming). Invoice pages are **not** required. See Q-03.1.
- **R-03.9** [observed] On success a batch is created with:
  - a new sequential id;
  - vendor (trimmed), PO (trimmed), delivery date and invoice pages;
  - created = now, created by = current user;
  - status `unsynced` (Saved locally).
- **R-03.10** [observed] The new batch becomes the active batch and the camera opens at step 1.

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
| Glare | "Glare on page · tilt or turn flash off" (warning style) | [observed]; trigger see Q-03.9 |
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

- **R-03.11** [observed] An unreadable page cannot be kept.
- **R-03.12** [observed] The thumbnail of the page being reviewed or retaken is highlighted in the strip.

## 5. Date picker ("Select delivery date")

- **R-03.13** [observed] Modal calendar:
  - headline with the selected date (e.g. "Mon, Oct 12");
  - month label with previous/next arrows;
  - weekday header S M T W T F S.
- **R-03.14** [observed] Future dates are disabled. **Next month** is disabled while the current month is shown.
- **R-03.15** [observed] Today is outlined. The selected date is filled.
- **R-03.16** [observed] **Cancel** keeps the previous date. **OK** applies the selection.
- **R-03.17** [observed] Date help text below the field:
  - "Found on invoice", plus " · today" when it is today, if OCR set it;
  - otherwise "Today" or "Past delivery".

## 6. Data

| Field | Type | Required | Source | Editable |
|---|---|---|---|---|
| Invoice pages | ordered list of images (≥0) | no [observed] (Q-03.1) | camera | add / retake / delete / remove |
| Vendor name | string | yes | invoice OCR, suggestion or typed | yes |
| Vendor read state | reading / found / mismatch / none / manual | — | system | — |
| Invoice vendor (as read) | string | — | invoice OCR | no |
| PO number | string, digits and `-` (e.g. `4500-2479`) | yes | invoice OCR or typed | yes |
| PO read state | reading / found / none / manual | — | system | — |
| Delivery date | date, ≤ today | yes (defaults to today) | invoice OCR or picker | yes |
| Batch id | string, sequential | — | system | no |
| Created at / by | timestamp / user | — | system | no |

## 7. Edge cases

- The user removes every page after OCR ran: the fields keep their values. [observed]
- The user adds pages after the first: OCR does not run again. [observed] (Q-03.2)
- The user retakes page 1: OCR does not run again. [observed] (Q-03.2)
- Offline: the whole flow works. [observed]. [inferred] OCR runs on the device. See Q-03.8.
- An unknown vendor is typed: "New vendor · it will be added to CafeOps". [observed]

## 8. Open questions

- **Q-03.1** Is an invoice photo required to start receiving? The section says "Required for invoice matching in CafeOps", but **Start receiving** only checks Vendor and PO.
- **Q-03.2** Should OCR re-run, or merge, when pages are added, retaken or deleted? Today only the first page is read.
- **Q-03.3** What PO format should be validated (for example `4500-NNNN`)? Today any mix of digits and dashes is accepted.
- **Q-03.4** Does a new vendor need approval in CafeOps, or is it created right away? Is a mismatch between the typed and invoice vendor reported to the reviewer?
- **Q-03.5** Is there a limit on how far back the delivery date can go? Should a past date need a reason?
- **Q-03.6** Closing the modal discards captured pages and entered data without confirmation. Is that intended?
- **Q-03.7** When exactly does the "not found on invoice" state show, for example when OCR returns no vendor or PO?
- **Q-03.8** Does invoice OCR run on the device (so it works offline) or in CafeOps?
- **Q-03.9** What triggers the glare warning? The prototype links it to flash being On; a real build would detect it from the image.
- **Q-03.10** Is there a maximum number of invoice pages?
