# TECHNICAL NOTES — Living ASCII Worlds

## Architecture Decisions
1. **Zero Dependencies**: Pure HTML5, CSS3, Vanilla JS under `window.LivingASCII` so it runs identically over `http://`, `https://`, and `file://`, preserving existing HTML, CSS, and gallery routing (`js/app.js`).
2. **480×270 Intermediate Canvas 2D Compositing (`js/renderer.js`)**:
   - `SceneEngine` renders each frame into a `480×270` `buffer`, runs post-processing into `outSurface`, and presents onto the responsive HiDPI display canvas with `imageSmoothingEnabled = false`.
   - Reusable organic primitives (`drawRoundedRect`, `drawSmoothPoly`, `drawOrganicBlob`, `drawSoftShadow`, `drawCurvedBranch`) and material-aware shading (`drawWoodPanel`, `drawFoliageCluster`, `drawCloud`, `drawSkyscraper`) are shared across scenes.
3. **Edge-Preserving Pixel-Illustration Post-Process (`js/appearance/halftone.js`)**:
   - Uses smooth gradient-aware edge preservation (`edgeKeep = 1 - grad / edgeThresh`) with subtle Bayer 4×4 micro-dithering (`ditherStrength: 4.0`) and contrast/saturation grading (`halftoneStrength: 0.0` by default) to prevent coarse dot-screen artifacts on fine textures.
4. **Performance & Caching**:
   - `js/city.js` caches the entire room interior and furniture into an offscreen 480×270 surface (`buildRoomCache()`), keeping per-frame render time at `6.0–8.3ms`.
   - `js/waterfall.js` draws continuous curved terrain, multi-stream water, mist, reflections, and 46 seasonal particles in `7.8–10.6ms`, comfortably within the `33.3ms` 30 FPS budget.
