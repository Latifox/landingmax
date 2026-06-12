#!/usr/bin/env bash
# Downloads the Higgsfield-generated media into assets/ for self-hosting,
# then rewrites index.html to use the local copies.
# Run from the repo root: bash scripts/fetch-assets.sh
set -euo pipefail

cd "$(dirname "$0")/.."
mkdir -p assets

HERO_URL="https://d8j0ntlcm91z4.cloudfront.net/user_3F1FKB2KilOFpTJPyXwUovIq8zJ/hf_20260612_034321_de7864ce-d893-481f-b75c-d65c76aab91a.mp4"
SCULPT_IMG_URL="https://d8j0ntlcm91z4.cloudfront.net/user_3F1FKB2KilOFpTJPyXwUovIq8zJ/hf_20260612_034139_2e60a149-0a2c-4ae7-b0fb-cd2657bde23f.png"
SCULPT_VID_URL="https://d8j0ntlcm91z4.cloudfront.net/user_3F1FKB2KilOFpTJPyXwUovIq8zJ/hf_20260612_034734_64533045-640c-4afa-bc5e-1b44113c5363.mp4"

curl -fSL -o assets/hero.mp4 "$HERO_URL"
curl -fSL -o assets/sculpture.png "$SCULPT_IMG_URL"
curl -fSL -o assets/sculpture.mp4 "$SCULPT_VID_URL"

sed -i.bak \
  -e "s|$HERO_URL|assets/hero.mp4|g" \
  -e "s|$SCULPT_IMG_URL|assets/sculpture.png|g" \
  -e "s|$SCULPT_VID_URL|assets/sculpture.mp4|g" \
  index.html
rm -f index.html.bak

echo "Assets localized into assets/ and index.html updated."
