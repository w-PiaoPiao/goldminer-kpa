#!/usr/bin/env bash
# Build the KPA test APK and copy it to dist/.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/android"

if [ ! -f local.properties ]; then
  if [ -n "${ANDROID_HOME:-}" ]; then
    printf 'sdk.dir=%s\n' "$ANDROID_HOME" > local.properties
  elif [ -d "$HOME/Library/Android/sdk" ]; then
    printf 'sdk.dir=%s\n' "$HOME/Library/Android/sdk" > local.properties
  else
    echo "Android SDK not found. Set ANDROID_HOME or create android/local.properties with sdk.dir=..." >&2
    exit 1
  fi
fi

./gradlew :app:testDebugUnitTest :app:assembleDebug :app:assembleRelease "$@"
mkdir -p "$ROOT/dist"
cp app/build/outputs/apk/debug/app-debug.apk "$ROOT/dist/goldminer-kpa-0.1.0-debug.apk"
cp app/build/outputs/apk/release/app-release.apk "$ROOT/dist/goldminer-kpa-0.1.0.apk"
echo "Built: $ROOT/dist/goldminer-kpa-0.1.0.apk (and -debug)"
