set -eu
[ ! -f "$HOME/.cargo/env" ] || source "$HOME/.cargo/env"
export w="$(mktemp -d)"
echo "Build directory: $w"
mkdir -p site/download
export CARGO_TARGET_DIR="$w/target" CARGO_PROFILE_RELEASE_LTO=off CARGO_PROFILE_RELEASE_CODEGEN_UNITS=16
export RUSTFLAGS="--remap-path-prefix=$HOME=/developer --remap-path-prefix=$w=/build"
(cd ..; npm run tauri build -- --bundles app --no-sign)
cp -RX "$w/target/release/bundle/macos/小柚.app" "$w/"
codesign --force --sign - --identifier org.woniu.citrus "$w/小柚.app"
if LC_ALL=C grep -aFq "$HOME/" "$w/小柚.app/Contents/MacOS/KuroCat";then echo "Check local paths";exit 1;fi
bash tools/dmg.sh
