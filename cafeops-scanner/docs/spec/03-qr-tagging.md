# QR tag assignment

Covers **Tag Assignment** (camera), the **Enter QR tag manually** sheet, the tag-in-use safeguard sheet, the **Cancel this item?** dialog and **Tag Assigned**, in both new-item and reassign modes.

Tags: **[observed]** = visible in the design. **[inferred]** = assumption; confirm before building. **[decided]** = confirmed by the product owner (see [Overview › Decisions](00-overview.md#decisions)).

> **Prototype build [decided]:**
> - Nothing is sent anywhere.
> - QR tags handed to staff have already been detached from earlier products, so every tag scanned is free to use.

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
| Tag Assignment (new) | Tag read, tag already in use | tag-in-use sheet (§5) | [observed] |
| **Tag Assigned** (new) | Scan next item | **Guided Camera Scanner**, step 1 | [observed] |
| **Tag Assigned** (new) | Finish scanning | **Intake Logs** › Not synced in the design. In the prototype build, the start screen (**Session Entry Modal**). Back stack cleared. | [observed] / [inferred] destination |
| **Tag Assigned** (new) | Re-assign tag | back to Tag Assignment (instruct) | [observed] |
| **Tag Assigned** (reassign) | Save tag | **Item Detail** | [observed] |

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
| Tag detected | The tag is read automatically [decided]. The design's "QR tag found — tap to assign" becomes a short confirmation; copy isn't designed [inferred]. | [observed] / [decided] |
| Reading | "Reading tag…" overlay | [observed] |
| Tag in use | Error sheet over the camera (§5). Not expected in practice (R-T.18). | [observed] / [decided, delegated] |
| Assigned | Navigate to **Tag Assigned** (§7) | [observed] |

### 3.3 Interactions

| Control | Action | Conditions | Tag |
|---|---|---|---|
| Scan button | Read the tag in frame | Only in the Instruct phase. [inferred] Kept as a fallback, since detected tags are read automatically. | [observed] |
| Enter manually | Open the manual sheet (§4) | — | [observed] |
| Close (X) | New mode: open the cancel dialog (§6). Reassign mode: back to Item Detail. | — | [observed] |
| Android system back | A sheet or dialog is open: close it (its Cancel). Otherwise same as Close (X). | — | [decided, delegated] |

- **R-T.1** [decided] A detected tag is read straight away, without tapping the scan button.

## 4. Enter QR tag manually [observed]

- Sheet "Enter QR tag manually — Type the number printed under the QR code."
- **Tag number** field:
  - shows the value as `QR-<digits>`, placeholder "QR-131";
  - help "Digits only · QR- is added for you".
- Actions: **Cancel**, **Assign tag**. Dragging down dismisses.
- **R-T.2** [observed] Only digits are accepted. The `QR-` prefix is added by the app.
- **R-T.3** [observed] An empty value shows the error "Enter the tag number to continue".
- **R-T.4** [decided] A tag number is currently 6 digits (`QR-` + 6 digits). The format may change and isn't relevant yet. [inferred] Don't enforce the length, and keep the format easy to change. The design's padding to 3 digits (7 → `QR-007`) is replaced.
- **R-T.5** If another item already uses that tag ID, the tag-in-use sheet opens (§5) [observed]. Otherwise → **Tag Assigned**. [decided, delegated] This applies to scanned and typed tags, in both modes.
- **R-T.6** [decided] Reassign mode checks for conflicts too, for both scanned and typed tags (the prototype doesn't).

## 5. Tag already in use (safeguard)

- **R-T.18** [decided] Tags handed to staff have already gone through a process that detaches them from earlier products, so a scanned tag is always free. This sheet should not appear in normal use.
- **R-T.7** [decided, delegated] It is kept only as a safeguard, and it **never moves a tag** between items. The design's choice to re-assign the tag from the other item ("The old link moves to history") is removed. Moving a linked tag would bypass the detach process.
- Sheet:
  - title "QR-x is already in use";
  - body "This tag is linked to <other item>. Use a different tag, and set this one aside for your manager.";
  - one action: **Use a different tag**, which returns to Instruct.
- **R-T.8** [decided, delegated] Dragging the sheet down or pressing system back works like **Use a different tag**.

## 6. Cancel this item? (dialog) [observed]

- Body: "The 5 photos of <item> won't be saved. Other items in this batch stay as they are."
- **Keep scanning** closes the dialog.
- **Discard item**:
  - goes to **Batch Detail** of the session's batch in the design; in the prototype build, the start screen [inferred];
  - snackbar "<item> discarded. Photos weren't saved."
- **R-T.9** [observed] Discarding affects only the in-progress item. Items already saved in the batch are kept.

## 7. Tag Assigned

### 7.1 Content [observed]

- **R-T.19** [decided] No close (X) button. The design had one, which in new mode saved and finished, and in reassign mode left without saving.
- **R-T.20** [decided, delegated] Android system back is ignored on this screen. The user must choose **Scan next item** or **Finish scanning**, so an item is never saved or lost by accident.
- Headline "QR-x assigned".
- Sync line:
  - online: "Synced to CafeOps". This is accurate, because the item uploads right away (R-T.10) [decided];
  - offline: "Saved to local cache · no internet connection".
  - [inferred] The prototype build sends nothing, so it always shows the saved-on-device variant.
- Item card: item name, tag ID, and GTIN, Lot code and Vendor.

### 7.2 Actions by mode

| Mode | Actions | Tag |
|---|---|---|
| New | **Re-assign tag** (text), **Scan next item** (primary), **Finish scanning** | [observed] |
| Reassign | **Save tag** (primary) | [observed] |

### 7.3 Rules

- **R-T.10** [observed] Saving a new item (**Scan next item** or **Finish scanning**) commits it to the batch with:
  - status `local`;
  - scan time = now;
  - the assigned tag;
  - the reused-photos flag.

  [decided] While online, the item is uploaded to CafeOps immediately (not in the prototype build, which sends nothing). While offline, it waits for the automatic sync ([Shared rules R-X.5](04-shared-rules-and-data.md#4-storage-and-upload)).
- **R-T.11** [observed] **Scan next item**: commits the item, opens step 1 for a new item in the same batch, and shows snackbar "Item saved with QR-x. Scan the next item."
- **R-T.12** [observed] **Finish scanning**: commits the item, goes to **Intake Logs** › Not synced (prototype build: the start screen) with the back stack cleared, and shows the snackbar "<Vendor> batch saved. N item(s) synced." when online, or "… saved to local cache." when offline. N counts the items saved in this camera session.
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
- **R-T.17** [inferred] Following from R-T.16, the "already in use" check covers CafeOps while online. While offline it can only check this device's items. With R-T.18 it is a safeguard only.

## 8. Data

| Field | Type | Required | Source |
|---|---|---|---|
| Tag ID | string `QR-` + 6 digits for now [decided] | yes, one per item | scan or manual entry |
| Item ↔ tag link | ref | — | system; one active item per tag [observed] |
| Linked item (safeguard) | ref / name | — | lookup of the tag ID, used only for the §5 message |
| Items saved this session | int | — | session counter |

## 9. Edge cases

- The scanned tag belongs to another item: not expected, because tags are detached before staff get them (R-T.18). If it happens, the safeguard sheet asks for a different tag (R-T.7).
- A tag is scanned in reassign mode and is already in use: the same safeguard sheet appears (R-T.5, R-T.6). [decided]
- Offline: tags are assigned locally. Because tags handed out are always free (R-T.18), a conflict found later on upload isn't expected. [decided]

## 10. Open questions

- **Q-T.1** ✅ *Resolved:* each item uploads as soon as it's tagged while online, so "Synced to CafeOps" is correct (R-T.10).
- **Q-T.2** ✅ *Resolved:* the close (X) on Tag Assigned is removed (R-T.19).
- **Q-T.3** ✅ *Resolved:* yes, reassign mode checks for conflicts (R-T.6).
- **Q-T.4** ✅ *Resolved:* tags given to staff are already detached from earlier products, so tags aren't moved between items during scanning (R-T.18).
- **Q-T.5** ✅ *Resolved:* QR tags are unique across the whole system (R-T.16).
- **Q-T.6** ✅ *Resolved:* 6 digits for now; may change, not enforced yet (R-T.4).
- **Q-T.7** ✅ *Resolved:* yes, detected tags are read automatically (R-T.1).
- **Q-T.8** ✅ *Resolved:* available tags are always free, so a conflict found on upload isn't expected (R-T.18).
- **Q-T.9** ✅ *Resolved (delegated):* keep it as a safeguard that only asks for a different tag; it never moves a tag (§5).
