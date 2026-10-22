# QR tag assignment

Covers **Tag Assignment** (camera), the **Enter QR tag manually** sheet, the tag-conflict sheet, the **Cancel this item?** dialog and **Tag Assigned**, in both new-item and reassign modes.

Tags: **[observed]** = visible in the design. **[inferred]** = assumption; confirm before building.

## 1. Purpose and user goal

Staff stick a pre-printed QR tag on the physical item and scan it. That links the item to its digital record so reviewers and inventory can find it. Assigning the tag is the step that **saves** the item. Afterwards staff either scan the next item or finish the batch.

## 2. Entry points and navigation

| From | Trigger | Mode | Tag |
|---|---|---|---|
| **Guided Camera Scanner**, step 5 | Assign tag | new | [observed] |
| **Matches a recent scan** | Skip to QR tag | new (photos reused) | [observed] |
| **Item Detail** | Re-assign (Physical tracking) | reassign | [observed] |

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
| **Tag Assigned** (reassign) | Close (X) | **Item Detail**, without saving | [observed] (Q-05.2) |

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

- **R-05.1** [inferred] In the real app, a detected tag should probably read straight away, without the extra tap. The prototype needs a tap. See Q-05.7.

## 4. Enter QR tag manually [observed]

- Sheet "Enter QR tag manually — Type the number printed under the QR code."
- **Tag number** field:
  - shows the value as `QR-<digits>`, placeholder "QR-131";
  - help "Digits only · QR- is added for you".
- Actions: **Cancel**, **Assign tag**. Dragging down dismisses.
- **R-05.2** [observed] Only digits are accepted. The `QR-` prefix is added by the app.
- **R-05.3** [observed] An empty value shows the error "Enter the tag number to continue".
- **R-05.4** [observed] The tag ID is formed as `QR-` + the digits, left-padded with zeros to at least 3 digits (for example 7 → `QR-007`).
- **R-05.5** [observed] In new mode, if another item already uses that tag ID → conflict sheet (§5). Otherwise → **Tag Assigned**.
- **R-05.6** [observed] In reassign mode, no conflict check runs (Q-05.3).

## 5. Tag conflict: "QR-x is already in use" [observed]

- Body: "It's linked to <other item>. Re-assign it to <this item>? The old link moves to history."
- **Re-assign tag**: accept and go to **Tag Assigned**.
- **Use a different tag**: back to Instruct to scan another tag.
- **R-05.7** [observed] When the item is saved, the other item's tag is cleared to "—" (no tag).
- **R-05.8** [inferred] The old item ↔ tag link is kept in history ("moves to history"). The design shows no history view.

## 6. Cancel this item? (dialog) [observed]

- Body: "The 5 photos of <item> won't be saved. Other items in this batch stay as they are."
- **Keep scanning** closes the dialog.
- **Discard item**:
  - goes to **Batch Detail** of the session's batch;
  - snackbar "<item> discarded. Photos weren't saved."
- **R-05.9** [observed] Discarding affects only the in-progress item. Items already saved in the batch are kept.

## 7. Tag Assigned

### 7.1 Content [observed]

- Close (X), labelled "Finish scanning" in new mode and "Back to item" in reassign mode.
- Headline "QR-x assigned".
- Sync line:
  - online: "Synced to CafeOps";
  - offline: "Saved to local cache · no internet connection". See Q-05.1.
- Item card: item name, tag ID, and GTIN, Lot code and Vendor.

### 7.2 Actions by mode

| Mode | Actions | Tag |
|---|---|---|
| New | **Re-assign tag** (text), **Scan next item** (primary), **Finish scanning** | [observed] |
| Reassign | **Save tag** (primary) | [observed] |

### 7.3 Rules

- **R-05.10** [observed] Saving a new item (**Scan next item**, **Finish scanning** or Close X) commits it to the batch with:
  - status `local`;
  - scan time = now;
  - the assigned tag;
  - the reused-photos flag.
- **R-05.11** [observed] **Scan next item**: commits the item, opens step 1 for a new item in the same batch, and shows snackbar "Item saved with QR-x. Scan the next item."
- **R-05.12** [observed] **Finish scanning**: commits the item, goes to **Intake Logs** › Not synced with the back stack cleared, and shows the snackbar "<Vendor> batch saved. N item(s) synced." when online, or "… saved to local cache." when offline. N counts the items saved in this camera session.
- **R-05.13** [observed] **Re-assign tag** (new mode):
  - releases the tag just assigned;
  - snackbar "QR-x unassigned. Scan a new tag.";
  - back to Instruct.
- **R-05.14** [observed] **Save tag** (reassign mode):
  - replaces the item's tag;
  - goes to **Item Detail**;
  - snackbar "<item> now uses QR-x."
- **R-05.15** [inferred] In reassign mode the item's previous tag is released and kept in history.

## 8. Data

| Field | Type | Required | Source |
|---|---|---|---|
| Tag ID | string `QR-NNN…` | yes, one per item | scan or manual entry |
| Item ↔ tag link | ref | — | system; one active item per tag [observed] |
| Link history | list (old item, tag, time) | — | system [inferred] |
| Conflict item | ref / name | — | lookup of the tag ID |
| Items saved this session | int | — | session counter |

## 9. Edge cases

- The scanned tag belongs to an item in an **already-synced** batch: the conflict sheet still appears, and the old item loses its tag. [observed] [inferred] That may need reviewer visibility (Q-05.4).
- A tag is scanned in reassign mode and is already in use: not handled (Q-05.3).
- Offline: tags are assigned locally. The conflict check only sees this device's items. [inferred] (Q-05.5)
- The user taps Close (X) on Tag Assigned expecting "cancel": in new mode this **saves and finishes** (Q-05.2).

## 10. Open questions

- **Q-05.1** Tag Assigned says "Synced to CafeOps" when online, but the batch stays "Saved locally" until **Sync all** or **Force sync**. Is each item uploaded as soon as it's tagged, or does the copy need to change?
- **Q-05.2** The close (X) on Tag Assigned saves the item and finishes the batch in new mode, but leaves without saving in reassign mode. Is that intended?
- **Q-05.3** Should reassign mode check for tag conflicts, for both scanned and typed tags?
- **Q-05.4** When a tag is moved from another item, does that item need a new tag? Is the reviewer told, especially if its batch has already synced?
- **Q-05.5** Is tag uniqueness checked against CafeOps (other devices and docks) or only on this device? What happens if two devices assign the same tag offline?
- **Q-05.6** What is the tag number format and range (minimum and maximum digits, pre-printed series)? Should unknown or unissued tags be rejected?
- **Q-05.7** Should a detected tag be read automatically, without tapping the scan button?
