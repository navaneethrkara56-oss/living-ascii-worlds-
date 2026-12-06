# TECHNICAL NOTES — Living ASCII Worlds

## Architecture Decisions
1. **Zero Dependencies**: Pure HTML5, CSS3, Vanilla JS under `window.LivingASCII` so it runs identically over `http://`, `https://`, and `file://`.
2. **RGB-First Pixelated & Dithered Pipeline**:
   - **Logical Buffer (`RgbBuffer`)**: Stores `staticRgb` (`Uint8Array`), `staticLayer` (`Uint8Array`), and `staticMat` (`Uint8Array`) for static geometry, plus working frame buffers (`rgb`, `layer`, `mat`) reset via `beginFrame()`.
   - **Depth-Aware Overlays**: `buf.add(x, y, col, alpha, upToLayer, mat)` composites dynamic elements (sun, moon, clouds, waterfall streams, mist, lake ripples, falling particles) only where `layer <= upToLayer`.
   - **Ordered Dithering & Halftone Output (`renderTo`)**: Applies 4×4 Bayer ordered dithering (`BAYER_4`), optional 15-bit LUT `Palette` quantization, and subtle material-specific halftone glyph overlays (`MAT_GLYPHS`) before flushing dirty cells to Canvas 2D.
3. **Hybrid Static/Dynamic Caching**: Static scene geometry is rebuilt only on resize or quantized cycle steps (`120` steps/cycle), avoiding redundant full-scene recomputation on every 15 FPS tick.
4. **Responsive Aspect-Preserving Grid**: Scales smoothly between `minCols` (`84`) and `maxCols` (`240`, default `200` on desktop; `100` for gallery previews) while preserving character proportions and HiDPI `devicePixelRatio` (capped at `2`).
