# QR tag assignment

Covers **Tag Assignment** (camera), the **Enter QR tag manually** sheet, the tag-conflict sheet, the **Cancel this item?** dialog and **Tag Assigned**, in both new-item and reassign modes.

Tags: **[observed]** = visible in the design. **[inferred]** = assumption; confirm before building. **[decided]** = confirmed by the product owner (see [Overview › Decisions](00-overview.md#decisions)).

## 1. Purpose and user goal

Staff stick a pre-printed QR tag on the physical item and scan it. That links the item to its digital record so reviewers and inventory can find it. Assigning the tag is the step that **saves** the item. Afterwards staff either scan the next item or finish the batch.

## 2. Entry points and navigation

**Item Detail**, **Batch Detail** and **Intake Logs** are outside the core scope. **Reassign mode** is entered from Item Detail, so it is *deferred*; it is kept here because it reuses these screens (Q-X.6). First-build exits: [Shared rules §2](04-shared-rules-and-data.md#2-scope-boundary).

| From | Trigger | Mode | Tag |
|---|---|---|---|
| **Guided Camera Scanner**, step 5 | Assign tag | new | [observed] |
| **Matches a recent scan** | Skip to QR tag | new (photos reused) | [observed] |
| **Item Detail** | Re-assign (Physical tracking) | reassign (*deferred*) | [observed] |

| From | Action | Goes to | Tag |
|---|---|---|---|
| Tag Assignment (new) | Close (X) | **Cancel this item?** dialog | [observed] |
| Tag Assignment (reassign) | Close (X) | **Item Detail**, nothing changed | [observed] |
| Tag Assignment | Tag read with no conflict | **Tag Assigned** | [observed] |
| Tag Assignment (new) | Tag read, tag already in use | conflict sheet | [observed] |
| **Tag Assigned** (new) | Scan next item | **Guided Camera Scanner**, step 1 | [observed] |
| **Tag Assigned** (new) | Finish scanning, or Close (X) | **Intake Logs** › Not synced, back stack cleared | [observed] |
| **Tag Assigned** (new) | Re-assign tag | back to Tag Assignment (instruct) | [observed] |
| **Tag Assigned** (reassign) | Save tag | **Item Detail** | [observed] |
| **Tag Assigned** (reassign) | Close (X) | **Item Detail**, without saving | [observed] (Q-T.2) |

## 3. Tag Assignment (camera)

### 3.1 Content [observed]

- Header:
  - Close (X), labelled "Cancel" in new mode and "Back to item" in reassign mode;
  - title "Assign QR tag";
  - the item name;
  - **Flash** (cycles Off → Auto → On).
- Viewfinder with a square tag frame and a guidance pill.
- Bottom bar: **Enter manually**, and a scan button (QR icon).

### 3.2 States

| Phase | Pill / overlay | Tag |
|---|---|---|
| Instruct | "Stick a QR tag on the item, then center it" | [observed] |
| Tag detected | "QR tag found — tap to assign". Frame and pill switch to the positive style. | [observed] |
| Reading | "Reading tag…" overlay | [observed] |
| Conflict | Sheet over the camera (§5) | [observed] |
| Assigned | Navigate to **Tag Assigned** (§7) | [observed] |

### 3.3 Interactions

| Control | Action | Conditions | Tag |
|---|---|---|---|
| Scan button | Read the tag in frame | Only in the Instruct phase. It works before detection too. | [observed] |
| Enter manually | Open the manual sheet (§4) | — | [observed] |
| Close (X) | New mode: open the cancel dialog (§6). Reassign mode: back to Item Detail. | — | [observed] |

- **R-T.1** [inferred] In the real app, a detected tag should probably read straight away, without the extra tap. The prototype needs a tap. See Q-T.7.

## 4. Enter QR tag manually [observed]

- Sheet "Enter QR tag manually — Type the number printed under the QR code."
- **Tag number** field:
  - shows the value as `QR-<digits>`, placeholder "QR-131";
  - help "Digits only · QR- is added for you".
- Actions: **Cancel**, **Assign tag**. Dragging down dismisses.
- **R-T.2** [observed] Only digits are accepted. The `QR-` prefix is added by the app.
- **R-T.3** [observed] An empty value shows the error "Enter the tag number to continue".
- **R-T.4** [observed] The tag ID is formed as `QR-` + the digits, left-padded with zeros to at least 3 digits (for example 7 → `QR-007`).
- **R-T.5** [observed] In new mode, if another item already uses that tag ID → conflict sheet (§5). Otherwise → **Tag Assigned**.
- **R-T.6** [observed] In reassign mode, no conflict check runs (Q-T.3).

## 5. Tag conflict: "QR-x is already in use" [observed]

- Body: "It's linked to <other item>. Re-assign it to <this item>? The old link moves to history."
- **Re-assign tag**: accept and go to **Tag Assigned**.
- **Use a different tag**: back to Instruct to scan another tag.
- **R-T.7** [observed] When the item is saved, the other item's tag is cleared to "—" (no tag).
- **R-T.8** [inferred] The old item ↔ tag link is kept in history ("moves to history"). The design shows no history view.

## 6. Cancel this item? (dialog) [observed]

- Body: "The 5 photos of <item> won't be saved. Other items in this batch stay as they are."
- **Keep scanning** closes the dialog.
- **Discard item**:
  - goes to **Batch Detail** of the session's batch;
  - snackbar "<item> discarded. Photos weren't saved."
- **R-T.9** [observed] Discarding affects only the in-progress item. Items already saved in the batch are kept.

## 7. Tag Assigned

### 7.1 Content [observed]

- Close (X), labelled "Finish scanning" in new mode and "Back to item" in reassign mode.
- Headline "QR-x assigned".
- Sync line:
  - online: "Synced to CafeOps". This is accurate, because the item uploads right away (R-T.10) [decided];
  - offline: "Saved to local cache · no internet connection".
- Item card: item name, tag ID, and GTIN, Lot code and Vendor.

### 7.2 Actions by mode

| Mode | Actions | Tag |
|---|---|---|
| New | **Re-assign tag** (text), **Scan next item** (primary), **Finish scanning** | [observed] |
| Reassign | **Save tag** (primary) | [observed] |

### 7.3 Rules

- **R-T.10** [observed] Saving a new item (**Scan next item**, **Finish scanning** or Close X) commits it to the batch with:
  - status `local`;
  - scan time = now;
  - the assigned tag;
  - the reused-photos flag.

  [decided] While online, the item is uploaded to CafeOps immediately. While offline, it waits for the automatic sync ([Shared rules R-X.5](04-shared-rules-and-data.md#4-storage-and-upload)).
- **R-T.11** [observed] **Scan next item**: commits the item, opens step 1 for a new item in the same batch, and shows snackbar "Item saved with QR-x. Scan the next item."
- **R-T.12** [observed] **Finish scanning**: commits the item, goes to **Intake Logs** › Not synced with the back stack cleared, and shows the snackbar "<Vendor> batch saved. N item(s) synced." when online, or "… saved to local cache." when offline. N counts the items saved in this camera session.
- **R-T.13** [observed] **Re-assign tag** (new mode):
  - releases the tag just assigned;
  - snackbar "QR-x unassigned. Scan a new tag.";
  - back to Instruct.
- **R-T.14** [observed] **Save tag** (reassign mode):
  - replaces the item's tag;
  - goes to **Item Detail**;
  - snackbar "<item> now uses QR-x."
- **R-T.15** [inferred] In reassign mode the item's previous tag is released and kept in history.
- **R-T.16** [decided] QR tags are unique: a tag ID identifies exactly one item across the whole system, not just on this device.
- **R-T.17** [inferred] Following from R-T.16, the "already in use" check covers CafeOps while online. While offline it can only check this device's items.

## 8. Data

| Field | Type | Required | Source |
|---|---|---|---|
| Tag ID | string `QR-NNN…` | yes, one per item | scan or manual entry |
| Item ↔ tag link | ref | — | system; one active item per tag [observed] |
| Link history | list (old item, tag, time) | — | system [inferred] |
| Conflict item | ref / name | — | lookup of the tag ID |
| Items saved this session | int | — | session counter |

## 9. Edge cases

- The scanned tag belongs to an item in an **already-synced** batch: the conflict sheet still appears, and the old item loses its tag. [observed] [inferred] That may need reviewer visibility (Q-T.4).
- A tag is scanned in reassign mode and is already in use: not handled (Q-T.3).
- Offline: tags are assigned locally. The conflict check only sees this device's items. [inferred] Because tags are unique (R-T.16), a conflict that only shows up on upload means the same tag was used twice by mistake. Handling it isn't designed (Q-T.8).
- The user taps Close (X) on Tag Assigned expecting "cancel": in new mode this **saves and finishes** (Q-T.2).

## 10. Open questions

- **Q-T.1** ✅ *Resolved:* each item uploads as soon as it's tagged while online, so "Synced to CafeOps" is correct (R-T.10).
- **Q-T.2** The close (X) on Tag Assigned saves the item and finishes the batch in new mode, but leaves without saving in reassign mode. Is that intended?
- **Q-T.3** Should reassign mode check for tag conflicts, for both scanned and typed tags?
- **Q-T.4** When a tag is moved from another item, does that item need a new tag? Is the reviewer told, especially if its batch has already synced?
- **Q-T.5** ✅ *Resolved:* QR tags are unique across the whole system (R-T.16).
- **Q-T.6** What is the tag number format and range (minimum and maximum digits, pre-printed series)? Should unknown or unissued tags be rejected?
- **Q-T.7** Should a detected tag be read automatically, without tapping the scan button?
- **Q-T.8** If an item tagged offline is rejected on upload because its tag is already used elsewhere, how is the user told, and how do they fix it?
