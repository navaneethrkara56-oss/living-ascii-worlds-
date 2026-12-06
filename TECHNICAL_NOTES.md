# TECHNICAL NOTES — Living ASCII Worlds

## Architecture Decisions
1. **Zero Dependencies**: Pure HTML5, CSS3, Vanilla JS (ES modules or clean IIFE/global namespace so it works both via HTTP and `file://` if needed — using ES modules requires HTTP, whereas a clean `window.LivingASCII` namespace works everywhere including `file://` and GitHub Pages without CORS/module issues). Let's use a clean `window.LivingASCII` namespace!
2. **Authentic 7-bit ASCII Glyphs**: Using pure printable ASCII (`32–126`) ensures uniform glyph metrics across all system monospace fonts (`Cascadia Mono`, `Consolas`, `JetBrains Mono`, `SF Mono`, `Menlo`, `Courier New`, `monospace`) with zero fallback-font jitter.
3. **Logical Grid + Dirty-Cell Rendering**:
   - `AsciiRenderer` manages a 2D character buffer (`chars`, `fg`, `bg`) packed with 24-bit RGB ints for fast equality checks.
   - Only cells whose character, foreground colour, or background colour changed since the previous frame are redrawn on Canvas 2D.
   - Static scene geometry is cached per grid resize so per-frame updates only compute dynamic layers and colour interpolation.
4. **Controlled Frame Rate & Visibility**:
   - Uses `requestAnimationFrame` with an accumulator targeting ~15 FPS (configurable per instance, e.g., 15 FPS for main scenes, 10–12 FPS for homepage previews).
   - Automatically pauses when `document.hidden` is true (`visibilitychange`).
5. **Responsive Aspect-Preserving Grid**:
   - Target columns default to `136` on desktop (within 120–150 range), scaling down gracefully on narrower viewports (`minCols: 64`, `maxCols: 150`) while preserving character cell aspect ratio (`~0.58`) and HiDPI `devicePixelRatio` (capped at `2`).
