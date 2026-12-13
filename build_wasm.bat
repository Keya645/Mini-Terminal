@echo off


setlocal enabledelayedexpansion

set "EMCC=%EMCC:~0,1%"
if "%EMCC%"=="" set "EMCC=em++"

echo [TermiX] Building C++ to WebAssembly...
%EMCC% src\main.cpp src\terminal.cpp -o termix.js -s WASM=1 -s EXPORTED_RUNTIME_METHODS='["ccall","cwrap"]' -s MODULARIZE=1 -s EXPORT_NAME="TermiXModule" -O2

if %errorlevel% neq 0 (
    echo [TermiX] Build failed.
    exit /b %errorlevel%
)

echo [TermiX] Build complete: termix.js
echo [TermiX] Include termix.js in your HTML and call the C++ Terminal via ccall/cwrap.