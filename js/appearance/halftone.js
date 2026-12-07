/**
 * Living ASCII Worlds — Appearance Engine: High-Res Edge-Preserving Halftone & Dither
 * Processes a 480x270 (or 360x202) offscreen Canvas 2D composition at 30 FPS:
 * - Preserves sharp architectural/organic edges via local luminance gradient detection
 * - Applies perceptual tone mapping + Bayer 4x4 ordered dithering
 * - Applies subtle 4x4 circular halftone screening on interior gradients
 */
(function (global) {
  'use strict';

  function createHalftoneProcessor(options = {}) {
    const cfg = {
      ditherStrength: options.ditherStrength ?? 4.5,
      halftoneStrength: options.halftoneStrength ?? 0.0,
      contrast: options.contrast ?? 1.07,
      sat: options.sat ?? 1.08,
      edgeThreshold: options.edgeThreshold ?? 0.06
    };

    // Precompute 4x4 circular distance table (0 at center, 1 at corners)
    const DOT_DIST = new Float32Array(16);
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const dx = x - 1.5;
        const dy = y - 1.5;
        DOT_DIST[(y << 2) | x] = Math.min(1, Math.hypot(dx, dy) / 2.1213);
      }
    }

    function processEngine(eng, overrideOpts = {}) {
      const { Dithering } = global.LivingASCII.Appearance;
      const BAYER_4 = Dithering.BAYER_4;

      const w = eng.logicalW;
      const h = eng.logicalH;
      const srcData = eng.buffer.ctx.getImageData(0, 0, w, h).data;
      const dstData = eng.outImageData.data;

      const ditherStr = overrideOpts.ditherStrength ?? cfg.ditherStrength;
      const htStr = overrideOpts.halftoneStrength ?? cfg.halftoneStrength;
      const contrast = overrideOpts.contrast ?? cfg.contrast;
      const sat = overrideOpts.sat ?? cfg.sat;
      const edgeThresh = overrideOpts.edgeThreshold ?? cfg.edgeThreshold;

      // Fast pass: compute luminance + edge-preserving halftone + Bayer dither
      for (let y = 0; y < h; y++) {
        const row = y * w;
        const by = (y & 3) << 2;
        const ym1 = y > 0 ? row - w : row;
        const yp1 = y + 1 < h ? row + w : row;

        for (let x = 0; x < w; x++) {
          const idx = row + x;
          const p = idx << 2;

          let r = srcData[p];
          let g = srcData[p + 1];
          let b = srcData[p + 2];

          const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

          // Local edge detection (preserves crisp window frames, branches, silhouettes)
          const xm1 = x > 0 ? x - 1 : x;
          const xp1 = x + 1 < w ? x + 1 : x;
          const pL = (row + xm1) << 2;
          const pR = (row + xp1) << 2;
          const pU = (ym1 + x) << 2;
          const pD = (yp1 + x) << 2;

          const lumL = (0.2126 * srcData[pL] + 0.7152 * srcData[pL + 1] + 0.0722 * srcData[pL + 2]) / 255;
          const lumR = (0.2126 * srcData[pR] + 0.7152 * srcData[pR + 1] + 0.0722 * srcData[pR + 2]) / 255;
          const lumU = (0.2126 * srcData[pU] + 0.7152 * srcData[pU + 1] + 0.0722 * srcData[pU + 2]) / 255;
          const lumD = (0.2126 * srcData[pD] + 0.7152 * srcData[pD + 1] + 0.0722 * srcData[pD + 2]) / 255;

          const grad = Math.abs(lumR - lumL) + Math.abs(lumD - lumU);
          const edgeKeep = grad >= edgeThresh ? 0 : 1 - grad / edgeThresh;

          // Subtle midtone contrast & saturation boost
          if (contrast !== 1) {
            const lumC = Math.max(0, Math.min(1, (lum - 0.5) * contrast + 0.5));
            const sc = lum > 0.002 ? lumC / lum : 1;
            r *= sc;
            g *= sc;
            b *= sc;
          }
          if (sat !== 1) {
            const l255 = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            r = l255 + (r - l255) * sat;
            g = l255 + (g - l255) * sat;
            b = l255 + (b - l255) * sat;
          }

          // Selective 4x4 circular halftone screen + Bayer ordered dither
          const cellIdx = by | (x & 3);
          const bVal = BAYER_4[cellIdx];
          const dotDist = DOT_DIST[cellIdx];
          const dotRadius = 0.25 + lum * 0.75;
          const inDot = dotDist <= dotRadius ? 1 : -1;
          const htMod = 1 + inDot * htStr * edgeKeep * (1 - lum * 0.45);
          const dOff = bVal * ditherStr * edgeKeep;

          r = r * htMod + dOff;
          g = g * htMod + dOff;
          b = b * htMod + dOff;

          dstData[p] = r < 0 ? 0 : r > 255 ? 255 : r | 0;
          dstData[p + 1] = g < 0 ? 0 : g > 255 ? 255 : g | 0;
          dstData[p + 2] = b < 0 ? 0 : b > 255 ? 255 : b | 0;
          dstData[p + 3] = 255;
        }
      }

      eng.outSurface.ctx.putImageData(eng.outImageData, 0, 0);
      eng.present(eng.outSurface.canvas);
    }

    return { processEngine, config: cfg };
  }

  global.LivingASCII = global.LivingASCII || {};
  global.LivingASCII.Appearance = global.LivingASCII.Appearance || {};
  global.LivingASCII.Appearance.createHalftoneProcessor = createHalftoneProcessor;
})(window);
