#!/bin/sh
# Rebuild every Mochi + food sprite in ../../assets from the smooth originals in src/.
# Needs Python 3 with Pillow and numpy:  pip3 install pillow numpy
set -e
cd "$(dirname "$0")"
mkdir -p preview && cd preview          # check images land here (not committed)
python3 ../chibi.py       # tiny chibi body proportions  -> assets/*-blank.webp
python3 ../ears_tail.py   # small one-colour ears + long curly tail
python3 ../sprite.py      # pixel sprites -> assets/mochi-px, mochi2-px, hug2-px
python3 ../food.py        # banana, strawberry -> assets/food-*.webp
python3 ../food2.py       # apple, rice ball, milk, cookie
echo "Done. Check tools/art/preview/ then reload the app."
