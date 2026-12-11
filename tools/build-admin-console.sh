#!/usr/bin/env bash
# Build interna-admin-Sprint3 for Cloudflare Pages (same-origin /api via middleware).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
INTERNA_REPO="${INTERNA_REPO:-$ROOT/../Interna}"
ADMIN_DIR="$INTERNA_REPO/interna-admin-Sprint3"
OUT="$ROOT/deploy/admin-console/dist"

if [[ ! -f "$ADMIN_DIR/package.json" ]]; then
  echo "Missing $ADMIN_DIR — set INTERNA_REPO or clone Marwan-Ahmed-dev/Interna on branch front-end-web." >&2
  exit 1
fi

rm -rf "$OUT"
mkdir -p "$OUT"

(
  cd "$ADMIN_DIR"
  npm ci
  VITE_API_BASE_URL= npm run build
  cp -a dist/. "$OUT/"
  cp cloudflare/public/_redirects "$OUT/_redirects"
)

if [[ -d "$ADMIN_DIR/cloudflare/functions" ]]; then
  rm -rf "$ROOT/deploy/admin-console/functions"
  cp -a "$ADMIN_DIR/cloudflare/functions" "$ROOT/deploy/admin-console/functions"
else
  echo "Warning: missing $ADMIN_DIR/cloudflare/functions" >&2
fi

echo "Built admin console → $OUT (project-links.json + API middleware)"