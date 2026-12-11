#!/usr/bin/env bash
# Build front-end-flutter for GitHub Pages at /Interna-demo/app/ (mock API, no server).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
INTERNA_REPO="${INTERNA_REPO:-$ROOT/../Interna}"
APP_OUT="$ROOT/docs/app"

if [[ ! -f "$INTERNA_REPO/pubspec.yaml" ]]; then
  echo "Missing Flutter project at $INTERNA_REPO" >&2
  exit 1
fi

if ! command -v flutter >/dev/null 2>&1; then
  echo "flutter not on PATH" >&2
  exit 1
fi

(
  cd "$INTERNA_REPO"
  git fetch origin front-end-flutter 2>/dev/null || true
  git checkout front-end-flutter
  python3 "$ROOT/tools/apply_flutter_demo_patch.py" "$INTERNA_REPO/lib/core/network/mock_dio_adapter.dart"
  flutter pub get
  flutter build web --release \
    --base-href /Interna-demo/app/ \
    --dart-define=ENV=local \
    --dart-define=USE_MOCK_API=true \
    --no-web-resources-cdn
)

rm -rf "$APP_OUT"
cp -a "$INTERNA_REPO/build/web" "$APP_OUT"
echo "Copied Flutter web build → $APP_OUT"