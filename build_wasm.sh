

set -e

EMCC="${EMCC:-em++}"
SRC_DIR="src"
OUT="termix.js"

echo "[TermiX] Building C++ to WebAssembly..."
$EMCC "$SRC_DIR/main.cpp" "$SRC_DIR/terminal.cpp" \
    -o "$OUT" \
    -s WASM=1 \
    -s EXPORTED_RUNTIME_METHODS='["ccall","cwrap"]' \
    -s MODULARIZE=1 \
    -s EXPORT_NAME="TermiXModule" \
    -O2

echo "[TermiX] Build complete: $OUT"
echo "[TermiX] Include termix.js in your HTML and call the C++ Terminal via ccall/cwrap."