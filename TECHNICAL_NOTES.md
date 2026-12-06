# TECHNICAL NOTES — Living ASCII Worlds

## Architecture Decisions
1. **Zero Dependencies**: Pure HTML5, CSS3, Vanilla JS under `window.LivingASCII` so it runs identically over `http://`, `https://`, and `file://`.
2. **RGB-First Pixelated & Dithered Pipeline (`js/renderer.js`)**:
   - `RgbBuffer` maintains cached `staticRgb`, `staticLayer`, and `staticMat` buffers plus working frame buffers reset via `beginFrame()`.
   - `buf.add(x, y, col, alpha, upToLayer, mat)` composites dynamic overlays depth-aware.
   - `renderTo` applies 4×4 Bayer ordered dithering (attenuated to `0.35x` at `layer` silhouette edges for crisp object boundaries), optional 15-bit LUT `Palette` quantization, and material-aware halftone glyphs before dirty-cell Canvas 2D flushing.
3. **Environmental Lighting & Transitions**:
   - **City Window**: Distinct 4-state keyframe palettes (`Morning`, `Noon`, `Evening`, `Night`) affecting sky, skyline, window illumination, interior walls, sunlit floor/bedding, and local lamp cones.
   - **Waterfall**: Distinct 4-season keyframe palettes (`Spring`, `Summer`, `Autumn`, `Winter`) affecting foliage, ground moss, rocks, water, sky, mist, and seasonal particles, with column-coherent vertical water streamlets and subtle sunlit canopy shimmer.
4. **Responsive Aspect-Preserving Grid**: Scales between `minCols` (`84`) and `maxCols` (`240`, default `200` on desktop; `100` for gallery previews) at 15 FPS (10 FPS previews), pausing automatically when `document.hidden` is true.
