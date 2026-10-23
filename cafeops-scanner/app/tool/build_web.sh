#!/usr/bin/env bash
# Release build of the PWA: Flutter web (CanvasKit served from our own host
# so it works offline) plus a Workbox service worker.
set -euo pipefail
cd "$(dirname "$0")/.."
flutter build web --release --no-web-resources-cdn
npx --yes workbox-cli@7.4.1 generateSW tool/workbox-config.cjs
cp vercel.json build/web/vercel.json
echo "Built build/web"
