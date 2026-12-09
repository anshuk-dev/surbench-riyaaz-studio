#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
OUT_DIR="$ROOT_DIR/macos-dist"
APP_NAME="SurBench"
APP_BUNDLE="$OUT_DIR/$APP_NAME.app"
ICONSET_DIR="$OUT_DIR/AppIcon.iconset"
DMG_STAGING="$OUT_DIR/dmg-staging"
DMG_PATH="$OUT_DIR/SurBench-macOS.dmg"

echo "1) Building web bundle..."
cd "$ROOT_DIR"
npm run build

echo "2) Assembling $APP_BUNDLE..."
rm -rf "$APP_BUNDLE" "$ICONSET_DIR" "$DMG_STAGING" "$DMG_PATH"
mkdir -p "$APP_BUNDLE/Contents/MacOS" "$APP_BUNDLE/Contents/Resources/web"

cp -R "$ROOT_DIR/dist/"* "$APP_BUNDLE/Contents/Resources/web/"

cat > "$APP_BUNDLE/Contents/Info.plist" << 'EOF'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>CFBundleDevelopmentRegion</key>
  <string>en</string>
  <key>CFBundleExecutable</key>
  <string>SurBench</string>
  <key>CFBundleIconFile</key>
  <string>AppIcon</string>
  <key>CFBundleIdentifier</key>
  <string>dev.anshuk.surbench</string>
  <key>CFBundleInfoDictionaryVersion</key>
  <string>6.0</string>
  <key>CFBundleName</key>
  <string>SurBench</string>
  <key>CFBundleDisplayName</key>
  <string>SurBench</string>
  <key>CFBundlePackageType</key>
  <string>APPL</string>
  <key>CFBundleShortVersionString</key>
  <string>1.0.0</string>
  <key>CFBundleVersion</key>
  <string>1</string>
  <key>LSMinimumSystemVersion</key>
  <string>12.0</string>
  <key>NSHighResolutionCapable</key>
  <true/>
  <key>NSMicrophoneUsageDescription</key>
  <string>SurBench uses the microphone for live Swara pitch detection and riyaaz session recording.</string>
  <key>NSAppTransportSecurity</key>
  <dict>
    <key>NSAllowsLocalNetworking</key>
    <true/>
  </dict>
</dict>
</plist>
EOF

echo "3) Generating macOS AppIcon.icns..."
mkdir -p "$ICONSET_DIR"
python3 - << PYEOF
import math, struct, zlib, os

def write_png(path, size):
    w = h = size
    # Warm walnut background (#171310) with brass (#D97706) Avartan ring & vermilion Sam (#B91C1C)
    cx = cy = (size - 1) / 2.0
    r_outer = size * 0.34
    r_inner = size * 0.24
    corner = size * 0.22

    rows = []
    for y in range(h):
        row = bytearray([0])
        for x in range(w):
            # Rounded squircle mask
            dx = abs(x - cx) - (size / 2.0 - corner)
            dy = abs(y - cy) - (size / 2.0 - corner)
            in_box = True
            alpha = 255
            if dx > 0 and dy > 0:
                d_corner = math.hypot(dx, dy)
                if d_corner > corner:
                    alpha = 0
                elif d_corner > corner - 1.5:
                    alpha = int(255 * max(0.0, (corner - d_corner) / 1.5))

            r, g, b = 23, 19, 16 # #171310 walnut
            dist = math.hypot(x - cx, y - cy)

            # Outer brass ring
            if abs(dist - r_outer) < size * 0.022:
                r, g, b = 217, 119, 6
            # Inner hairline ring
            elif abs(dist - r_inner) < size * 0.008:
                r, g, b = 120, 98, 76

            # 8 radial matra nodes + vermilion Sam at top
            for i in range(8):
                ang = (i / 8.0) * 2 * math.pi - math.pi / 2.0
                nx = cx + math.cos(ang) * r_outer
                ny = cy + math.sin(ang) * r_outer
                nd = math.hypot(x - nx, y - ny)
                nr = size * (0.048 if i == 0 else 0.028)
                if nd <= nr:
                    if i == 0:
                        r, g, b = 185, 28, 28 # #B91C1C Sam
                    else:
                        r, g, b = 245, 241, 232 # #F5F1E8 bone

            # Center brass needle dot
            if dist <= size * 0.055:
                r, g, b = 217, 119, 6

            row.extend([r, g, b, alpha])
        rows.append(bytes(row))

    raw = b"".join(rows)
    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xffffffff)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    idat = zlib.compress(raw, 9)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(png)

iconset = "$ICONSET_DIR"
for sz in [16, 32, 128, 256, 512]:
    write_png(os.path.join(iconset, f"icon_{sz}x{sz}.png"), sz)
    write_png(os.path.join(iconset, f"icon_{sz}x{sz}@2x.png"), sz * 2)
PYEOF

iconutil -c icns "$ICONSET_DIR" -o "$APP_BUNDLE/Contents/Resources/AppIcon.icns"
rm -rf "$ICONSET_DIR"

echo "4) Compiling native Swift binary..."
swiftc -O \
  -framework Cocoa -framework WebKit -framework Network \
  "$ROOT_DIR/macos/Sources/main.swift" \
  -o "$APP_BUNDLE/Contents/MacOS/$APP_NAME"

echo "5) Codesigning $APP_BUNDLE..."
codesign --force --deep --sign - "$APP_BUNDLE"

echo "6) Creating $DMG_PATH..."
mkdir -p "$DMG_STAGING"
cp -R "$APP_BUNDLE" "$DMG_STAGING/"
ln -s /Applications "$DMG_STAGING/Applications"
hdiutil create -volname "$APP_NAME" -srcfolder "$DMG_STAGING" -ov -format UDZO "$DMG_PATH"
rm -rf "$DMG_STAGING"

echo "Done:"
ls -lh "$APP_BUNDLE" "$DMG_PATH"
