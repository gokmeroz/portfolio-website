#!/bin/sh
# Run from the portfolio root. Requires Zig 0.14.1 and a Mantı checkout.
set -eu
runtime="${1:-../manti}/runtime"
out=src/assets/manti
"${ZIG:-zig}" cc -target wasm32-wasi -mexec-model=reactor -O3 -ffp-contract=off -s \
  -I"$runtime/include" "$runtime"/src/*.c "$runtime"/kernels/scalar/*.c \
  scripts/manti/browser.c -o "$out/decoder.wasm"
models="${1:-../manti}/models/stories260K"
cp "$models/stories260K.manti" "$models/tok512.bin" "$out/"
