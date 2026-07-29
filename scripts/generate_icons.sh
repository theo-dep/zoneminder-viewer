#!/bin/bash
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$SCRIPT_DIR/.."
SRC="$ROOT/public/icons/icon.png"

ICON_BG="#232830"
ICONS_DIR="$ROOT/public/icons"

echo "==> Creating $SRC"
inkscape "$ROOT/src/assets/app-icon.svg" --export-type=png --export-filename="$SRC" --export-width=1024 --export-height=1024

echo "==> Generating icons from $SRC"

# Apple
echo "--> Apple"
sizes=(180 167 152 120 76 60)

for s in "${sizes[@]}"; do
    convert -size "${s}x${s}" "xc:${ICON_BG}" \
        \( "$SRC" -resize "${s}x${s}" -gravity center -background none -extent "${s}x${s}" \) \
        -gravity center -composite \
        "$ICONS_DIR/apple-touch-icon-x${s}.png"
done

convert -size 1024x1024 "xc:${ICON_BG}" \
    \( "$SRC" -resize 1024x1024 -gravity center -background none -extent 1024x1024 \) \
    -gravity center -composite \
    "$ICONS_DIR/apple-touch-startup-image.png"

echo "--> Manifest (maskable and adaptive)"
declare -A ICON_SIZES=(
    [maskable_icon]=1024
    [maskable_icon_x48]=48
    [maskable_icon_x72]=72
    [maskable_icon_x96]=96
    [maskable_icon_x128]=128
    [maskable_icon_x192]=192
    [maskable_icon_x384]=384
    [maskable_icon_x512]=512
)
for name in "${!ICON_SIZES[@]}"; do
    size="${ICON_SIZES[$name]}"
    logo_size=$((size * 66 / 100))

    # Foreground — logo centered with safe-zone padding
    convert "$SRC" -resize ${logo_size}x${logo_size} \
        -gravity center -background transparent \
        -extent ${size}x${size} \
        "$ICONS_DIR/${name}_foreground.png"

    # Legacy static icon (foreground composited on background)
    convert -size ${size}x${size} "xc:$ICON_BG" \
            "$ICONS_DIR/${name}_foreground.png" \
            -gravity center -composite \
            "$ICONS_DIR/${name}.png"

    # Clean
    rm "$ICONS_DIR/${name}_foreground.png"
done

echo ""
echo "✓ All icons generated successfully"
