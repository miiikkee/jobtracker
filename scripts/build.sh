#!/bin/bash
# Build a clean .zip for Chrome Web Store submission.
# Usage: npm run build
#
# Includes: manifest.json, src/, icons/ (+ lib files for standalone use)
# Excludes: .git, node_modules, scripts/, .env, markdown files, etc.

set -e

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="$ROOT/dist"
ZIP="$OUT_DIR/jobtracker.zip"

echo "🔨 Building JobTracker for Chrome Web Store..."

# Ensure PDF/Word libs are present (Web Store version must be self-contained)
if [ ! -f "$ROOT/src/lib/pdf.min.js" ]; then
  echo "  Libs missing — running setup-libs.sh first..."
  bash "$ROOT/setup-libs.sh"
fi

# Clean output dir
rm -rf "$OUT_DIR"
mkdir -p "$OUT_DIR"

# Create zip with only the files Chrome needs
cd "$ROOT"
zip -r "$ZIP" \
  manifest.json \
  icons/ \
  src/ \
  --exclude "src/lib/.gitkeep" \
  --exclude "*.DS_Store" \
  --exclude "*/.DS_Store"

SIZE=$(du -sh "$ZIP" | cut -f1)
echo ""
echo "✅  Built: dist/jobtracker.zip ($SIZE)"
echo ""
echo "Next steps:"
echo "  1. Go to https://chrome.google.com/webstore/devconsole"
echo "  2. New Item → Upload zip → select dist/jobtracker.zip"
echo "  3. Fill in store listing (see scripts/store-listing.md)"
echo ""
