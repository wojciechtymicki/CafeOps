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

## App (`app/`)

Flutter web app (Flutter 3.47, `material_ui` for Material widgets, Riverpod, IndexedDB via `idb_shim`), installable as a PWA. Material 3 Expressive tokens live in `lib/core/theme/`.

- Tests: `cd app && flutter test` (unit + widget flow tests with a fake camera).
- Release build with offline service worker: `app/tool/build_web.sh` (Flutter build + Workbox `sw.js`).
- Local preview: serve `app/build/web` (launch config `dock-scanner`, port 8080). Add `?sim=1` for the simulated camera; desktop browsers use it by default, phones use the real camera.
- Deploy: `app/tool/deploy.sh` (Vercel project `dock-scanner`; preview by default, `--prod` for production).
- The simulated camera and its Demo controls (flask icon) are a dev tool, not product behavior.
