# TECHNICAL NOTES — Living ASCII Worlds

## Architecture Decisions
1. **Zero Dependencies**: Pure HTML5, CSS3, Vanilla JS under `window.LivingASCII` so it runs identically over `http://`, `https://`, and `file://`, preserving existing HTML, CSS, and gallery routing (`js/app.js`).
2. **480×270 Intermediate Canvas 2D Compositing (`js/renderer.js`)**:
   - `SceneEngine` renders each frame into a `480×270` `buffer`, runs post-processing into `outSurface`, and presents onto the responsive HiDPI display canvas with `imageSmoothingEnabled = false`.
3. **Procedural Lake Reflection Pass (`js/waterfall.js`)**:
   - Draws sky, clouds, mountains, cliffs, foliage, and waterfall streams first, then mirrors `y = 118..194` into a pre-allocated `480×76` offscreen surface (`reflSurface`) and composites 38 wave-displaced 2px strips into `y = 194..270` with depth-based alpha attenuation and lake tinting.
4. **Directional Interior Lighting & Glass Reflections (`js/city.js`)**:
   - Combines cached static room geometry (`buildRoomCache()`) with window-centered radial ambient falloff, shifting directional sun/moonlight beams, warm conical desk-lamp illumination + bounce glow, and subtle interior reflections on the window panes at night.
5. **Edge-Preserving Pixel-Illustration Post-Process (`js/appearance/halftone.js`)**:
   - Smooth gradient-aware edge preservation (`edgeKeep = 1 - grad / edgeThresh`) with subtle Bayer 4×4 micro-dithering (`ditherStrength: 4.0`) and contrast/saturation grading.
