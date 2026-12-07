# TECHNICAL NOTES — Living ASCII Worlds

## Architecture Decisions
1. **Zero Dependencies**: Pure HTML5, CSS3, Vanilla JS under `window.LivingASCII` so it runs identically over `http://`, `https://`, and `file://`, preserving existing HTML, CSS, and gallery routing (`js/app.js`).
2. **480×270 Intermediate Canvas 2D Compositing (`js/renderer.js`)**:
   - `SceneEngine` renders each frame into a `480×270` `buffer` (`Art.createSurface`), runs post-processing into `outSurface` (`outImageData`), and presents cleanly onto the responsive HiDPI display canvas with `imageSmoothingEnabled = false`.
   - Respects `options.timeOffset`, pauses when `document.hidden` is true, and scales down to `12 FPS` for gallery thumbnails (`targetCols <= 120`).
3. **Edge-Preserving Halftone + Dither Post-Process (`js/appearance/halftone.js`)**:
   - `createHalftoneProcessor().processEngine(eng)` computes per-pixel Sobel-like luminance gradients (`edgeThreshold`) to preserve crisp architectural silhouettes, windows, and fine details while applying 4×4 Bayer ordered dithering and 4×4 circular halftone dot modulation across skies, clouds, walls, and water.
4. **Static Caching + Dynamic Compositing**:
   - `js/city.js` caches the entire bedroom interior, furniture, and window frame onto an offscreen 480×270 surface (`buildRoomCache()`) once at init, compositing only the outdoor sky, skyline, curtains, sunbeam, lamp pools, dust motes, steam, and monitor lines per frame (`~5–7ms`).
   - `js/waterfall.js` draws continuous FBM terrain, layered mountains, animated multi-chute streams, reflections, and 48 seasonal particles in `~14–16.5ms`, staying well under the `33.3ms` 30 FPS budget.
