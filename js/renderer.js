/**
 * Living ASCII Worlds — RGB-First Pixelated & Dithered Rendering Engine
 * Pipeline: Scene Composition -> Logical RGB + Depth/Material Buffer ->
 *           Ordered Dithering & Palette Mapping -> Dirty-Cell Canvas 2D Output.
 */
(function (global) {
  'use strict';

  const cssCache = new Map();

  const Color = {
    rgb(r, g, b) {
      const cr = r < 0 ? 0 : r > 255 ? 255 : r | 0;
      const cg = g < 0 ? 0 : g > 255 ? 255 : g | 0;
      const cb = b < 0 ? 0 : b > 255 ? 255 : b | 0;
      return (cr << 16) | (cg << 8) | cb;
    },

    hex(str) {
      const clean = str.charCodeAt(0) === 35 ? str.slice(1) : str;
      return parseInt(clean, 16) & 0xffffff;
    },

    toTuple(packed) {
      return [(packed >> 16) & 0xff, (packed >> 8) & 0xff, packed & 0xff];
    },

    lerp(c1, c2, t) {
      const k = t <= 0 ? 0 : t >= 1 ? 1 : t;
      const r1 = (c1 >> 16) & 0xff;
      const g1 = (c1 >> 8) & 0xff;
      const b1 = c1 & 0xff;
      const r2 = (c2 >> 16) & 0xff;
      const g2 = (c2 >> 8) & 0xff;
      const b2 = c2 & 0xff;
      const r = (r1 + (r2 - r1) * k + 0.5) | 0;
      const g = (g1 + (g2 - g1) * k + 0.5) | 0;
      const b = (b1 + (b2 - b1) * k + 0.5) | 0;
      return (r << 16) | (g << 8) | b;
    },

    scale(c, factor) {
      const r = Math.min(255, Math.max(0, (((c >> 16) & 0xff) * factor + 0.5) | 0));
      const g = Math.min(255, Math.max(0, (((c >> 8) & 0xff) * factor + 0.5) | 0));
      const b = Math.min(255, Math.max(0, ((c & 0xff) * factor + 0.5) | 0));
      return (r << 16) | (g << 8) | b;
    },

    lerpPalette(palA, palB, t) {
      const out = {};
      const keys = Object.keys(palA);
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        out[key] = Color.lerp(palA[key], palB[key], t);
      }
      return out;
    },

    mix3(c0, c1, c2, t) {
      if (t <= 0.5) return Color.lerp(c0, c1, t * 2);
      return Color.lerp(c1, c2, (t - 0.5) * 2);
    },

    ramp(stops, t) {
      const k = t <= 0 ? 0 : t >= 1 ? 1 : t;
      for (let i = 1; i < stops.length; i++) {
        if (k <= stops[i][0]) {
          const span = stops[i][0] - stops[i - 1][0] || 1;
          return Color.lerp(stops[i - 1][1], stops[i][1], (k - stops[i - 1][0]) / span);
        }
      }
      return stops[stops.length - 1][1];
    },

    css(packed) {
      let s = cssCache.get(packed);
      if (s === undefined) {
        const r = (packed >> 16) & 0xff;
        const g = (packed >> 8) & 0xff;
        const b = packed & 0xff;
        s = `rgb(${r},${g},${b})`;
        if (cssCache.size > 8192) cssCache.clear();
        cssCache.set(packed, s);
      }
      return s;
    }
  };

  const Noise = {
    hash2(x, y, seed = 1337) {
      let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      h = h ^ (h >>> 16);
      return (h >>> 0) / 4294967296;
    },

    value2(x, y, seed = 1337) {
      const xi = Math.floor(x);
      const yi = Math.floor(y);
      const xf = x - xi;
      const yf = y - yi;
      const u = xf * xf * (3 - 2 * xf);
      const v = yf * yf * (3 - 2 * yf);
      const a = Noise.hash2(xi, yi, seed);
      const b = Noise.hash2(xi + 1, yi, seed);
      const c = Noise.hash2(xi, yi + 1, seed);
      const d = Noise.hash2(xi + 1, yi + 1, seed);
      return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v;
    },

    fbm(x, y, seed = 1337) {
      return (
        Noise.value2(x, y, seed) * 0.62 +
        Noise.value2(x * 2.13 + 7.3, y * 2.13 - 4.1, seed + 101) * 0.28 +
        Noise.value2(x * 4.31 - 3.7, y * 4.31 + 9.2, seed + 211) * 0.10
      );
    }
  };

  // 4x4 Bayer ordered dithering matrix normalized to [-0.5, +0.5]
  const BAYER_4 = [
    -0.46875,  0.03125, -0.34375,  0.15625,
     0.28125, -0.21875,  0.40625, -0.09375,
    -0.28125,  0.21875, -0.40625,  0.09375,
     0.46875, -0.03125,  0.34375, -0.15625
  ];

  // Material IDs for texture-aware halftone glyphs
  const MAT = {
    SKY: 0,
    CLOUD: 1,
    BUILDING: 2,
    WINDOW: 3,
    WOOD: 4,
    FABRIC: 5,
    FOLIAGE: 6,
    ROCK: 7,
    WATER: 8,
    FOAM: 9,
    GLOW: 10,
    SOLID: 11
  };

  const MAT_GLYPHS = [
    '.:;',     // SKY
    '.:-=+',   // CLOUD
    '.:|=#',   // BUILDING
    '#=*',     // WINDOW
    '.-:=',    // WOOD
    '.:;=*',   // FABRIC
    '.,o&%*@', // FOLIAGE
    '.,:=#%/', // ROCK
    '.:-=',    // WATER
    '.:+*#',   // FOAM
    '.:+*',    // GLOW
    ' '        // SOLID
  ];

  const Dither = {
    bayer(x, y) {
      return BAYER_4[((y & 3) << 2) | (x & 3)];
    },

    paint(renderer, x, y, t, cDark, cLight, rampStr = '.,:;+=*#%@', spread = 0.28) {
      const b = BAYER_4[((y & 3) << 2) | (x & 3)];
      const k = Math.max(0, Math.min(1, t));
      const d = Math.max(0, Math.min(0.999, k + b * spread));
      const bg = Color.lerp(cDark, cLight, k * 0.8);
      const fg = Color.lerp(cDark, cLight, Math.min(1, d * 0.72 + 0.32));
      const ch = rampStr.charCodeAt((d * rampStr.length) | 0);
      renderer.setCell(x, y, ch, fg, bg);
    }
  };

  /**
   * Logical RGB + Depth + Material scene buffer.
   * Supports static scene painting and depth-aware dynamic overlays.
   */
  class RgbBuffer {
    constructor(cols, rows) {
      this.cols = cols;
      this.rows = rows;
      const n = cols * rows;
      this.staticRgb = new Uint8Array(n * 3);
      this.staticLayer = new Uint8Array(n);
      this.staticMat = new Uint8Array(n);

      this.rgb = new Uint8Array(n * 3);
      this.layer = new Uint8Array(n);
      this.mat = new Uint8Array(n);
    }

    clearStatic(packedCol, layer = 0, mat = MAT.SKY) {
      const r = (packedCol >> 16) & 0xff;
      const g = (packedCol >> 8) & 0xff;
      const b = packedCol & 0xff;
      const s = this.staticRgb;
      for (let i = 0; i < s.length; i += 3) {
        s[i] = r;
        s[i + 1] = g;
        s[i + 2] = b;
      }
      this.staticLayer.fill(layer);
      this.staticMat.fill(mat);
    }

    put(x, y, packedCol, layer = 0, mat = MAT.SOLID) {
      const ix = x | 0;
      const iy = y | 0;
      if (ix < 0 || ix >= this.cols || iy < 0 || iy >= this.rows) return;
      const idx = iy * this.cols + ix;
      const p = idx * 3;
      this.staticRgb[p] = (packedCol >> 16) & 0xff;
      this.staticRgb[p + 1] = (packedCol >> 8) & 0xff;
      this.staticRgb[p + 2] = packedCol & 0xff;
      this.staticLayer[idx] = layer;
      this.staticMat[idx] = mat;
    }

    blendStatic(x, y, packedCol, alpha, layer, mat) {
      const ix = x | 0;
      const iy = y | 0;
      if (ix < 0 || ix >= this.cols || iy < 0 || iy >= this.rows) return;
      const idx = iy * this.cols + ix;
      const p = idx * 3;
      const r = (packedCol >> 16) & 0xff;
      const g = (packedCol >> 8) & 0xff;
      const b = packedCol & 0xff;
      const s = this.staticRgb;
      s[p] = (s[p] + (r - s[p]) * alpha + 0.5) | 0;
      s[p + 1] = (s[p + 1] + (g - s[p + 1]) * alpha + 0.5) | 0;
      s[p + 2] = (s[p + 2] + (b - s[p + 2]) * alpha + 0.5) | 0;
      if (layer !== undefined) this.staticLayer[idx] = layer;
      if (mat !== undefined) this.staticMat[idx] = mat;
    }

    beginFrame() {
      this.rgb.set(this.staticRgb);
      this.layer.set(this.staticLayer);
      this.mat.set(this.staticMat);
    }

    // Dynamic depth-aware write/blend on current frame buffer
    add(x, y, packedCol, alpha = 1, upToLayer = 255, newMat) {
      const ix = x | 0;
      const iy = y | 0;
      if (ix < 0 || ix >= this.cols || iy < 0 || iy >= this.rows) return;
      const idx = iy * this.cols + ix;
      if (this.layer[idx] > upToLayer) return;
      const p = idx * 3;
      const r = (packedCol >> 16) & 0xff;
      const g = (packedCol >> 8) & 0xff;
      const b = packedCol & 0xff;
      const buf = this.rgb;
      if (alpha >= 0.999) {
        buf[p] = r;
        buf[p + 1] = g;
        buf[p + 2] = b;
      } else {
        buf[p] = (buf[p] + (r - buf[p]) * alpha + 0.5) | 0;
        buf[p + 1] = (buf[p + 1] + (g - buf[p + 1]) * alpha + 0.5) | 0;
        buf[p + 2] = (buf[p + 2] + (b - buf[p + 2]) * alpha + 0.5) | 0;
      }
      if (newMat !== undefined) this.mat[idx] = newMat;
    }

    /**
     * Converts the logical RGB + Material buffer into dithered, textured
     * pixelated cells on the renderer, optionally quantizing to a palette.
     */
    renderTo(renderer, options = {}) {
      if (
        options.halftone !== false &&
        global.LivingASCII.Appearance &&
        global.LivingASCII.Appearance.createHalftoneProcessor
      ) {
        if (!renderer._halftone) {
          renderer._halftone = global.LivingASCII.Appearance.createHalftoneProcessor();
        }
        renderer._halftone.render(this, renderer, options);
        renderer._handledDirect = true;
        return;
      }

      const cols = this.cols;
      const rows = this.rows;
      const rgb = this.rgb;
      const mat = this.mat;
      const layer = this.layer;
      const ditherStrength = options.ditherStrength ?? 22;
      const glyphContrast = options.glyphContrast ?? 0.24;
      const pal = options.palette || null;

      for (let y = 0; y < rows; y++) {
        const rowOff = y * cols;
        for (let x = 0; x < cols; x++) {
          const idx = rowOff + x;
          const p = idx * 3;
          const bayer = BAYER_4[((y & 3) << 2) | (x & 3)];
          const curL = layer[idx];
          const isEdge =
            (x > 0 && layer[idx - 1] !== curL) ||
            (x + 1 < cols && layer[idx + 1] !== curL) ||
            (y > 0 && layer[idx - cols] !== curL);
          const dOff = bayer * (isEdge ? ditherStrength * 0.35 : ditherStrength);

          let r = rgb[p] + dOff;
          let g = rgb[p + 1] + dOff;
          let b = rgb[p + 2] + dOff;
          r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
          g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
          b = b < 0 ? 0 : b > 255 ? 255 : b | 0;

          let bg = (r << 16) | (g << 8) | b;
          if (pal) {
            bg = pal.nearest(r, g, b);
          }

          const m = mat[idx];
          const glyphs = MAT_GLYPHS[m] || MAT_GLYPHS[MAT.SKY];
          if (m === MAT.SOLID || glyphs === ' ') {
            renderer.setCell(x, y, 32, bg, bg);
            continue;
          }

          const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          const gIdx = Math.max(0, Math.min(glyphs.length - 1, ((lum + bayer * 0.28) * glyphs.length) | 0));
          const ch = glyphs.charCodeAt(gIdx);
          // Subtle tactile halftone glyph tint (no alternating dark checkerboard)
          const fg = lum > 0.72
            ? Color.scale(bg, 1 - glyphContrast * 0.75)
            : Color.lerp(bg, 0xffffff, glyphContrast * 0.35);
          renderer.setCell(x, y, ch, fg, bg);
        }
      }
    }
  }

  /**
   * Fast RGB palette with cached 15-bit LUT nearest-colour quantization.
   */
  class Palette {
    constructor(packedColors) {
      this.colors = packedColors;
      this.lut = new Int32Array(32768);
      this.lut.fill(-1);
    }

    nearest(r, g, b) {
      const k = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
      let hit = this.lut[k];
      if (hit !== -1) return hit;

      let best = this.colors[0];
      let bestDist = 1e9;
      for (let i = 0; i < this.colors.length; i++) {
        const c = this.colors[i];
        const dr = ((c >> 16) & 0xff) - r;
        const dg = ((c >> 8) & 0xff) - g;
        const db = (c & 0xff) - b;
        const d = dr * dr * 0.30 + dg * dg * 0.59 + db * db * 0.11;
        if (d < bestDist) {
          bestDist = d;
          best = c;
        }
      }
      this.lut[k] = best;
      return best;
    }
  }

  class AsciiRenderer {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });

      this.targetCols = options.targetCols ?? 200;
      this.minCols = options.minCols ?? 84;
      this.maxCols = options.maxCols ?? 240;
      this.aspectRatio = options.aspectRatio ?? 16 / 9;
      this.fps = options.fps ?? 15;
      this.fontFamily =
        options.fontFamily ||
        '"Cascadia Mono", "Consolas", "JetBrains Mono", "SF Mono", "Courier New", monospace';
      this.bgColor = options.bgColor ?? Color.hex('#0a0c10');

      this.onResize = options.onResize || null;
      this.onRender = options.onRender || null;

      this.cols = 0;
      this.rows = 0;
      this.cellW = 6;
      this.cellH = 10;
      this.fontSize = 10;
      this.dpr = 1;
      this.charAspect = 0.58;

      this.currChars = new Uint16Array(0);
      this.currFg = new Int32Array(0);
      this.currBg = new Int32Array(0);
      this.prevChars = new Uint16Array(0);
      this.prevFg = new Int32Array(0);
      this.prevBg = new Int32Array(0);

      this.forceFullRedraw = true;
      this.running = false;
      this.pausedByVisibility = false;
      this.rafId = 0;
      this.lastTime = 0;
      this.accumulator = 0;
      this.elapsed = 0;

      this.stats = {
        fps: 0,
        dirtyCells: 0,
        totalCells: 0,
        lastDrawMs: 0
      };
      this._fpsFrames = 0;
      this._fpsTimer = 0;

      this._boundLoop = this._loop.bind(this);
      this._boundResize = this.resize.bind(this);
      this._boundVisibility = this._handleVisibility.bind(this);

      this._measureCharAspect();
      this.resize();

      window.addEventListener('resize', this._boundResize, { passive: true });
      document.addEventListener('visibilitychange', this._boundVisibility);
    }

    _measureCharAspect() {
      const ctx = this.ctx;
      ctx.font = `100px ${this.fontFamily}`;
      const m = ctx.measureText('MMMMMMMMMM');
      const ratio = (m.width / 10) / 100;
      if (ratio > 0.4 && ratio < 0.8) {
        this.charAspect = ratio;
      }
    }

    resize() {
      const parent = this.canvas.parentElement;
      this.canvas.style.width = '0px';
      this.canvas.style.height = '0px';
      let availW = parent ? parent.clientWidth : document.documentElement.clientWidth;
      let availH = parent ? parent.clientHeight : document.documentElement.clientHeight;
      if (parent) {
        const cs = getComputedStyle(parent);
        availW -= (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
        availH -= (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
      }
      if (availW <= 0 || availH <= 0) return;

      this.dpr = Math.min(window.devicePixelRatio || 1, 2);

      let targetW = availW;
      let targetH = targetW / this.aspectRatio;
      if (targetH > availH) {
        targetH = availH;
        targetW = targetH * this.aspectRatio;
      }

      let cols = this.targetCols;
      if (targetW < 900) {
        const t = Math.max(0, Math.min(1, (targetW - 320) / (900 - 320)));
        cols = Math.round(this.minCols + (this.targetCols - this.minCols) * t);
      }
      cols = Math.max(this.minCols, Math.min(this.maxCols, cols));

      const lineRatio = 1.02;
      const cellW = Math.max(4, Math.floor(targetW / cols));
      const fontSize = Math.max(6, Math.round(cellW / this.charAspect));
      const cellH = Math.max(7, Math.round(fontSize * lineRatio));

      const rows = Math.max(24, Math.round((cols * cellW) / (this.aspectRatio * cellH)));
      const gridW = cols * cellW;
      const gridH = rows * cellH;

      const dimsChanged = cols !== this.cols || rows !== this.rows;

      this.cols = cols;
      this.rows = rows;
      this.cellW = cellW;
      this.cellH = cellH;
      this.fontSize = fontSize;

      this.canvas.width = Math.round(gridW * this.dpr);
      this.canvas.height = Math.round(gridH * this.dpr);
      this.canvas.style.width = `${gridW}px`;
      this.canvas.style.height = `${gridH}px`;

      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.ctx.font = `${this.fontSize}px ${this.fontFamily}`;
      this.ctx.textBaseline = 'middle';
      this.ctx.textAlign = 'center';

      if (dimsChanged) {
        const total = cols * rows;
        this.currChars = new Uint16Array(total);
        this.currFg = new Int32Array(total);
        this.currBg = new Int32Array(total);
        this.prevChars = new Uint16Array(total);
        this.prevFg = new Int32Array(total);
        this.prevBg = new Int32Array(total);
        this.stats.totalCells = total;
      }

      this.forceFullRedraw = true;
      if (this.onResize) {
        this.onResize(cols, rows);
      }
      this.renderFrame(0);
    }

    clearBuffer(bg = this.bgColor, fg = this.bgColor) {
      this.currChars.fill(32);
      this.currFg.fill(fg);
      this.currBg.fill(bg);
    }

    setCell(x, y, ch, fg, bg = this.bgColor) {
      if (x < 0 || x >= this.cols || y < 0 || y >= this.rows) return;
      const idx = y * this.cols + x;
      this.currChars[idx] = typeof ch === 'number' ? ch : ch.charCodeAt(0);
      this.currFg[idx] = fg;
      this.currBg[idx] = bg;
    }

    flush() {
      const t0 = performance.now();
      const ctx = this.ctx;
      const cols = this.cols;
      const rows = this.rows;
      const cellW = this.cellW;
      const cellH = this.cellH;
      const halfW = cellW * 0.5;
      const halfH = cellH * 0.5 + 0.5;

      const currChars = this.currChars;
      const currFg = this.currFg;
      const currBg = this.currBg;
      const prevChars = this.prevChars;
      const prevFg = this.prevFg;
      const prevBg = this.prevBg;

      const full = this.forceFullRedraw;
      if (full) {
        ctx.fillStyle = Color.css(this.bgColor);
        ctx.fillRect(0, 0, cols * cellW, rows * cellH);
      }

      let dirty = 0;
      let lastFill = -1;

      for (let y = 0; y < rows; y++) {
        const rowOff = y * cols;
        const py = y * cellH;
        const cy = py + halfH;

        for (let x = 0; x < cols; x++) {
          const idx = rowOff + x;
          const ch = currChars[idx];
          const fg = currFg[idx];
          const bg = currBg[idx];

          if (
            !full &&
            ch === prevChars[idx] &&
            fg === prevFg[idx] &&
            bg === prevBg[idx]
          ) {
            continue;
          }

          prevChars[idx] = ch;
          prevFg[idx] = fg;
          prevBg[idx] = bg;
          dirty++;

          const px = x * cellW;
          if (!full || bg !== this.bgColor) {
            if (bg !== lastFill) {
              ctx.fillStyle = Color.css(bg);
              lastFill = bg;
            }
            ctx.fillRect(px, py, cellW, cellH);
          }

          if (ch !== 32) {
            if (fg !== lastFill) {
              ctx.fillStyle = Color.css(fg);
              lastFill = fg;
            }
            ctx.fillText(String.fromCharCode(ch), px + halfW, cy);
          }
        }
      }

      this.forceFullRedraw = false;
      this.stats.dirtyCells = dirty;
      this.stats.lastDrawMs = performance.now() - t0;
    }

    renderFrame(dt) {
      if (!this.onRender || this.cols === 0 || this.rows === 0) return;
      this._handledDirect = false;
      this.onRender(this, dt, this.elapsed);
      if (!this._handledDirect) {
        this.flush();
      }
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      this.accumulator = 0;
      this.rafId = requestAnimationFrame(this._boundLoop);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = 0;
      }
    }

    _handleVisibility() {
      if (document.hidden) {
        this.pausedByVisibility = true;
      } else {
        this.pausedByVisibility = false;
        this.lastTime = performance.now();
        this.accumulator = 0;
      }
    }

    _loop(now) {
      if (!this.running) return;
      this.rafId = requestAnimationFrame(this._boundLoop);
      if (this.pausedByVisibility) return;

      const rawDt = Math.min(0.25, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.accumulator += rawDt;

      const frameInterval = 1 / this.fps;
      if (this.accumulator < frameInterval) return;

      const stepDt = this.accumulator;
      this.accumulator %= frameInterval;
      this.elapsed += stepDt;

      this._fpsFrames++;
      this._fpsTimer += stepDt;
      if (this._fpsTimer >= 1) {
        this.stats.fps = Math.round(this._fpsFrames / this._fpsTimer);
        this._fpsFrames = 0;
        this._fpsTimer = 0;
      }

      this.renderFrame(stepDt);
    }

    destroy() {
      this.stop();
      window.removeEventListener('resize', this._boundResize);
      document.removeEventListener('visibilitychange', this._boundVisibility);
    }
  }

  global.LivingASCII = {
    Color,
    Noise,
    Dither,
    MAT,
    RgbBuffer,
    Palette,
    AsciiRenderer
  };
})(window);
