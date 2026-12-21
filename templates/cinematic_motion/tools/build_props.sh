#!/bin/sh
# Builds the 3D props with Sculta (GPL-3.0 tool, used as a separate program: its output files are yours).
# Usage: sh tools/build_props.sh   -> cache/*.glb + cache/*.png previews
set -e
mkdir -p cache
for p in cannon ball cask crate post rammer; do
  npx -y sculta-3d@0.4.7 eval --scene --out cache/$p.glb --render cache/$p.png --view iso --size 256 props/$p.sculta
done
