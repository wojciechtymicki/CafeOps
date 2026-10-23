# CafeOps Scanner (Dock Scanner)

## Current scope

Build only the **core receiving loop**:
1. **Session setup**: `docs/spec/01-session-setup.md`
2. **Capture**: `docs/spec/02-item-capture.md`
3. **Tagging**: `docs/spec/03-qr-tagging.md`

Shared rules and the data model are in `docs/spec/04-shared-rules-and-data.md`. Where these flows touch screens that don't exist yet, follow its §2 Scope boundary.

`docs/spec/context/` describes the rest of the app (sign in, Dashboard, Intake Logs, Batch Detail, Item Detail, Profile, full status model). It is reference for later; don't build it unless asked. Fix mode and tag reassign are marked *deferred* in the core files.

## Functional spec

`docs/spec/` is the source of truth for app behavior: screens, flows, states, business rules and data. Start at `docs/spec/00-overview.md`.

- Implement behavior from the spec, not from the prototype's sample data or simulated logic. The overview lists what is excluded.
- **[decided]** rules come from the product owner and override the prototype.
- Rules tagged **[inferred]** and items under **Open questions** are not settled. Confirm them before building on them.
- When the design changes (Claude Design project `Dock Scanner.dc.html`, local copy in `design/`), update the affected spec files in the same change, including those in `context/`:
  - update the source date in `00-overview.md`;
  - keep the question tables (`00-overview.md` for the core files, `context/README.md` for context) in sync with the per-file lists.
