# TECHNICAL NOTES — Living ASCII Worlds

## Architecture Decisions
1. **Zero Dependencies**: Pure HTML5, CSS3, Vanilla JS under `window.LivingASCII` so it runs identically over `http://`, `https://`, and `file://`.
2. **RGB-First Scene Buffers (`js/renderer.js`)**:
   - `RgbBuffer` maintains cached `staticRgb`, `staticLayer`, and `staticMat` buffers plus working frame buffers reset via `beginFrame()`.
   - `buf.add(x, y, col, alpha, upToLayer, mat)` composites dynamic overlays depth-aware.
3. **Halftone Appearance Engine (`js/appearance/`)**:
   - Inspired by concepts from `kailashsr38/ascii-magic-art` (MIT-licensed reference concepts: perceptual luminance, gamma/floor/saturation tone mapping, ordered dithering, and luminance-driven circular dot coverage; implemented independently in Canvas 2D).
   - **Selected Mode (Mode C — Halftone + Dither)**: Applies `ToneMapping.applyTone`, 4×4 Bayer ordered dithering (`Dithering.bayer4`, attenuated to `0.3x` on `layer` edges), and draws actual Canvas 2D circular dots (`ctx.arc`) over a harmonized tinted cell base (`0.42x` interior, `0.78x` structural edges) with dirty-cell diffing.
4. **Responsive Aspect-Preserving Grid**: Scales between `minCols` (`84`) and `maxCols` (`240`, default `200` on desktop; `100` for gallery previews) at 15 FPS (10 FPS previews), pausing automatically when `document.hidden` is true.
