#!/bin/sh
# mobil sürümü yayin/mobil klasöründe toplar: ./mobil/topla.sh
set -e
cd "$(dirname "$0")/.."
python3 mobil/uret.py
mkdir -p yayin/mobil/kare
cp mobil/index.html mobil/mobil.css mobil/mobil.js engine.js cars.js tex.js yazi.js scenes.js gorunum.js mola.js kokpit.js atma.js oyun.js sezon.js ses.js spr.js dokular.js panolar.js araba.js araba2.js trafik.js trafik2.js yayin/mobil/
cp kare/*.webp yayin/mobil/kare/
