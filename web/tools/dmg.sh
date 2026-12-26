set -eu
: "${w:?Set w to the temporary directory containing 小柚.app}"
name=Xiaoyou-arm64.dmg
codesign --verify --deep --strict "$w/小柚.app"
swift tools/background.swift
tiffutil -cathidpicheck "$w/bg.png" "$w/bg@2x.png" -out "$w/cover.tiff"
dmgbuild -s tools/layout.py 小柚 "$w/$name"
hdiutil verify "$w/$name"
mount=$(mktemp -d)
hdiutil attach -readonly -nobrowse -mountpoint "$mount" "$w/$name"
trap 'hdiutil detach "$mount"' EXIT
test "$(readlink "$mount/Applications")" = /Applications
ls -la "$mount"
codesign --verify --deep --strict --verbose=2 "$mount/小柚.app"
cmp ../LICENSE "$mount/小柚.app/Contents/Resources/KuroCat-LICENSE.txt"
cmp "$mount/小柚.app/Contents/MacOS/KuroCat" "$w/小柚.app/Contents/MacOS/KuroCat"
ditto "$mount/小柚.app" "$w/restored/小柚.app"
codesign --verify --deep --strict --verbose=2 "$w/restored/小柚.app"
cp "$w/$name" site/download/
shasum -a 256 site/download/$name
