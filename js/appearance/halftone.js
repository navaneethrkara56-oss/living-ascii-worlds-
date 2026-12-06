/**
 * Living ASCII Worlds — Appearance Engine: Halftone Dot Renderer
 * Renders an RgbBuffer onto Canvas 2D using luminance-driven circular dots,
 * edge-aware structural preservation, tone mapping, and optional ordered dithering.
 */
(function (global) {
  'use strict';

  function createHalftoneProcessor(options = {}) {
    const toneTmp = new Float32Array(4);
    let prevDotKey = new Int32Array(0);
    let prevBgKey = new Int32Array(0);
    let lastCols = 0;
    let lastRows = 0;

    const cfg = {
      gamma: options.gamma ?? 0.78,
      floor: options.floor ?? 0.04,
      contrast: options.contrast ?? 1.10,
      sat: options.sat ?? 1.10,
      tonalSteps: options.tonalSteps ?? 10,
      ditherStrength: options.ditherStrength ?? 14,
      useDither: options.useDither ?? true,
      minRadiusRatio: options.minRadiusRatio ?? 0.16,
      maxRadiusRatio: options.maxRadiusRatio ?? 0.48,
      baseScale: options.baseScale ?? 0.42,
      edgeBaseScale: options.edgeBaseScale ?? 0.78
    };

    function render(buf, renderer, overrideOpts = {}) {
      const { Color } = global.LivingASCII;
      const { ToneMapping, Dithering } = global.LivingASCII.Appearance;

      const cols = buf.cols;
      const rows = buf.rows;
      const cellW = renderer.cellW;
      const cellH = renderer.cellH;
      const ctx = renderer.ctx;

      const gamma = overrideOpts.gamma ?? cfg.gamma;
      const floor = overrideOpts.floor ?? cfg.floor;
      const contrast = overrideOpts.contrast ?? cfg.contrast;
      const sat = overrideOpts.sat ?? cfg.sat;
      const tonalSteps = overrideOpts.tonalSteps ?? cfg.tonalSteps;
      const ditherStrength = overrideOpts.ditherStrength ?? cfg.ditherStrength;
      const useDither = overrideOpts.useDither ?? cfg.useDither;
      const baseScale = overrideOpts.baseScale ?? cfg.baseScale;
      const edgeBaseScale = overrideOpts.edgeBaseScale ?? cfg.edgeBaseScale;

      const total = cols * rows;
      const full = renderer.forceFullRedraw || cols !== lastCols || rows !== lastRows;
      if (cols !== lastCols || rows !== lastRows) {
        prevDotKey = new Int32Array(total);
        prevBgKey = new Int32Array(total);
        prevDotKey.fill(-1);
        prevBgKey.fill(-1);
        lastCols = cols;
        lastRows = rows;
      }

      const rgb = buf.rgb;
      const layer = buf.layer;
      const mat = buf.mat;
      const maxDim = Math.min(cellW, cellH);
      const minR = Math.max(0.6, maxDim * (overrideOpts.minRadiusRatio ?? cfg.minRadiusRatio));
      const maxR = Math.max(minR + 0.5, maxDim * (overrideOpts.maxRadiusRatio ?? cfg.maxRadiusRatio));
      const halfW = cellW * 0.5;
      const halfH = cellH * 0.5;
      const TWO_PI = Math.PI * 2;

      // Material-aware base contrast: keeps fine details & glowing lights crisp while
      // preserving expressive halftone dots in skies, fabrics, and foliage.
      // MAT: 0:SKY, 1:CLOUD, 2:BLDG, 3:WIN, 4:WOOD, 5:FABRIC, 6:FOLIAGE, 7:ROCK, 8:WATER, 9:FOAM, 10:GLOW, 11:SOLID
      const MAT_BASE = [0.46, 0.50, 0.58, 0.74, 0.58, 0.48, 0.52, 0.52, 0.54, 0.68, 0.76, 0.84];

      const toneOpts = { gamma, floor, contrast, sat };
      let dirty = 0;
      let lastFill = -1;
      const t0 = performance.now();

      for (let y = 0; y < rows; y++) {
        const rowOff = y * cols;
        const py = y * cellH;
        const cy = py + halfH;

        for (let x = 0; x < cols; x++) {
          const idx = rowOff + x;
          const p = idx * 3;
          const curL = layer[idx];

          // Structural edge detection via layer boundaries
          const isEdge =
            (x > 0 && layer[idx - 1] !== curL) ||
            (x + 1 < cols && layer[idx + 1] !== curL) ||
            (y > 0 && layer[idx - cols] !== curL);

          let r = rgb[p];
          let g = rgb[p + 1];
          let b = rgb[p + 2];

          ToneMapping.applyTone(r, g, b, toneOpts, toneTmp);
          r = toneTmp[0];
          g = toneTmp[1];
          b = toneTmp[2];
          const lum = toneTmp[3];

          if (useDither && ditherStrength > 0) {
            const bVal = Dithering.bayer4(x, y);
            const off = bVal * ditherStrength * (isEdge ? 0.3 : 1.0);
            r = r + off;
            g = g + off;
            b = b + off;
            r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
            g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
            b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
          }

          const m = mat ? mat[idx] : 0;
          const mBase = MAT_BASE[m] ?? baseScale;
          const dotCol = (r << 16) | (g << 8) | b;
          const bgCol = Color.scale(dotCol, isEdge ? Math.max(mBase, edgeBaseScale) : mBase);

          // Quantize radius into discrete tonal steps for crisp halftone levels
          const bayerBias = useDither ? Dithering.bayer4(x, y) * 0.12 : 0;
          const stepNorm = Math.max(
            0,
            Math.min(1, Math.round(Math.max(0, Math.min(1, lum + bayerBias)) * (tonalSteps - 1)) / (tonalSteps - 1))
          );
          const rBucket = (stepNorm * 15) | 0;
          const dotKey = (dotCol & 0xffffff) | (rBucket << 24) | (isEdge ? 0x10000000 : 0);

          if (!full && dotKey === prevDotKey[idx] && bgCol === prevBgKey[idx]) {
            continue;
          }

          prevDotKey[idx] = dotKey;
          prevBgKey[idx] = bgCol;
          dirty++;

          const px = x * cellW;
          if (bgCol !== lastFill) {
            ctx.fillStyle = Color.css(bgCol);
            lastFill = bgCol;
          }
          ctx.fillRect(px, py, cellW, cellH);

          // Draw circular halftone dot (edges & glowing/solid materials get fuller coverage)
          const isCrispMat = m === 3 || m === 10 || m === 11;
          const radius = isEdge || isCrispMat
            ? maxR * (0.76 + stepNorm * 0.24)
            : minR + (maxR - minR) * Math.pow(stepNorm, 0.68);

          if (radius >= 0.45) {
            if (dotCol !== lastFill) {
              ctx.fillStyle = Color.css(dotCol);
              lastFill = dotCol;
            }
            ctx.beginPath();
            ctx.arc(px + halfW, cy, radius, 0, TWO_PI);
            ctx.fill();
          }
        }
      }

      renderer.forceFullRedraw = false;
      renderer.stats.dirtyCells = dirty;
      renderer.stats.lastDrawMs = performance.now() - t0;
    }

    return { render, config: cfg };
  }

  global.LivingASCII = global.LivingASCII || {};
  global.LivingASCII.Appearance = global.LivingASCII.Appearance || {};
  global.LivingASCII.Appearance.createHalftoneProcessor = createHalftoneProcessor;
})(window);
