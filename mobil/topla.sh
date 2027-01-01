#!/bin/sh
# İki sayfayı üretir. Depodaki hâlleri GitHub Pages'te olduğu gibi çalışır;
# yayin/ altına claude.ai sürümleri konur (orada her sayfa tek klasördür): ./mobil/topla.sh
set -e
cd "$(dirname "$0")/.."
python3 sayfa.py
python3 mobil/uret.py
mkdir -p yayin/mobil/oto yayin/mobil/kare yayin/sayfa
python3 mobil/ayikla.py
cp mobil/mobil.css mobil/mobil.js engine.js cars.js oto.js tex.js yazi.js scenes.js gorunum.js mola.js kokpit.js atma.js chill.js oyun.js sezon.js ses.js spr.js dokular.js panolar.js araba.js araba2.js trafik.js trafik2.js yayin/mobil/
cp kare/*.webp yayin/mobil/kare/
cp oto/*.js yayin/mobil/oto/
