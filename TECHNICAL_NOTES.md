# TECHNICAL NOTES — Living ASCII Worlds

## Architecture Decisions
1. **Zero Dependencies**: Pure HTML5, CSS3, Vanilla JS under `window.LivingASCII` so it runs identically over `http://`, `https://`, and `file://`.
2. **RGB-First Pixelated & Dithered Pipeline (`js/renderer.js`)**:
   - `RgbBuffer` maintains cached `staticRgb`, `staticLayer`, and `staticMat` buffers plus working frame buffers reset via `beginFrame()`.
   - `buf.add(x, y, col, alpha, upToLayer, mat)` composites dynamic overlays depth-aware.
   - `renderTo` applies 4×4 Bayer ordered dithering, optional 15-bit LUT `Palette` quantization, and material-aware halftone glyphs before dirty-cell Canvas 2D flushing.
3. **Environmental Lighting & Effects**:
   - **City Window**: Directional window sunlight on floor/bedding, ambient corner occlusion, directional desk-lamp cone, horizon skyline haze, and soft drifting clouds.
   - **Waterfall**: Column-coherent vertical water streamlets, radial plunge-pool spray & rising mist, localized water disturbance ripples, canopy cast shadows, wet-rock darkening, and mountain atmospheric perspective.
4. **Responsive Aspect-Preserving Grid**: Scales between `minCols` (`84`) and `maxCols` (`240`, default `200` on desktop; `100` for gallery previews) at 15 FPS (10 FPS previews), pausing automatically when `document.hidden` is true.
