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
- The simulated camera, its Demo controls (flask icon) and the emulator page are dev tools, not product behavior.

### Development loop: local → phone → local

1. **Local, all scanning mocked.** Run `app/tool/dev.sh`, then open http://127.0.0.1:5180/emulator.html.
   - The app runs in a phone frame. The camera is always simulated (`DOCK_SIM`).
   - The side panel sets what the camera "reads": barcode/GTIN, lot and best-by, the next QR tag. It also switches edge cases on and off: barcode not found, blurry capture, low light, OCR fails, tag in use.
   - Mock settings survive reloads. "Reset app data" clears IndexedDB.
   - To hot reload, press `r` in the dev.sh terminal or run `app/tool/reload.sh`. Use `--restart` for a hot restart, which is needed after changing `main()` or providers.
   - `web/emulator.html` is dev-only: `build_web.sh` deletes it from release builds.
2. **Ship to the phone.** Run `app/tool/ship.sh`. It stops at the first failure and deploys nothing unless every earlier check passed. The steps:
   1. `flutter analyze` and `flutter test`.
   2. Release build, stamped with `DOCK_BUILD` = commit, `+changes` if uncommitted, and the time.
   3. QA on the build:
      - `tool/qa/check_build.mjs` runs file, precache and size checks.
      - `tool/qa/smoke.mjs` runs headless Chrome with a fake camera filming `tool/qa/fixtures/`. It checks that the app starts, starts offline from the service worker, reads the barcode on step 1 with the built-in reader and with the iPhone fallback reader, and that the fallback reader decodes a QR tag.
   4. `vercel deploy --prod`.
   5. Live checks on https://dock-scanner.vercel.app (`tool/qa/check_live.mjs`, then the smoke test again).

   Screenshots go to `app/build/qa/`. `--no-deploy` runs steps 1–3 only.
3. **Test on the phone.** New receiving shows `Build <commit> <time>` under the form. When a newer build is live, the installed app shows "A new version is ready · Reload" as it comes back to the foreground; reopening the app also works.
4. **Back to local.** Reproduce what the phone showed with the emulator's mocks (a GTIN, OCR failing, a tag in use), fix it, and ship again. If something only shows with a real camera, add a fixture image to `tool/qa/fixtures/` and a scenario to `smoke.mjs`.

Other commands:
- Release build only: `app/tool/build_web.sh`. It runs the Flutter build and then generates the Workbox `sw.js`.
- Serve the release build locally: launch config `dock-scanner`, port 8080. Add `?sim=1` for the simulated camera. Desktop browsers use it by default; phones use the real camera.
- Deploy without checks: `app/tool/deploy.sh`, which deploys a preview; add `--prod` for production. Prefer `ship.sh`.
- `?qa=1` turns on the accessibility tree so automated QA can read the screen.
