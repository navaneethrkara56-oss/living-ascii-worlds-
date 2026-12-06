/**
 * Living ASCII Worlds — Shared ASCII Rendering Engine
 * Zero-dependency Canvas 2D character-grid renderer with dirty-cell diffing,
 * responsive aspect-preserving sizing, and palette/material utilities.
 */
(function (global) {
  'use strict';

  const cssCache = new Map();

  const Color = {
    rgb(r, g, b) {
      return ((r & 0xff) << 16) | ((g & 0xff) << 8) | (b & 0xff);
    },

    hex(str) {
      const clean = str.charCodeAt(0) === 35 ? str.slice(1) : str;
      return parseInt(clean, 16) & 0xffffff;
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

    css(packed) {
      let s = cssCache.get(packed);
      if (s === undefined) {
        const r = (packed >> 16) & 0xff;
        const g = (packed >> 8) & 0xff;
        const b = packed & 0xff;
        s = `rgb(${r},${g},${b})`;
        if (cssCache.size > 4096) cssCache.clear();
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
    }
  };

  const MATERIALS = {
    sky: [' ', '.', ':', "'", '`'],
    cloud: ['.', '-', '~', '=', ':'],
    building: ['#', '=', '|', ':', '[', ']', '+'],
    windowLit: ['#', '=', '*', '+'],
    windowDark: ['.', ':', '-', ' '],
    foliage: ['&', '%', '*', 'o', '+', ';', ','],
    water: ['~', '-', '=', ':', '|', '/'],
    foam: ['*', '+', '.', ':', '~'],
    rock: ['#', '%', '&', '=', ':', '.', '/'],
    particle: ['.', '*', ',', "'", '`'],
    interior: ['-', '|', '_', '=', ':', '.']
  };

  class AsciiRenderer {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });

      this.targetCols = options.targetCols ?? 136;
      this.minCols = options.minCols ?? 64;
      this.maxCols = options.maxCols ?? 150;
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
      this.cellW = 8;
      this.cellH = 14;
      this.fontSize = 12;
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
      // Collapse canvas style size briefly so flex parents report true available space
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

      // Fit 16:9 composition inside available container
      let targetW = availW;
      let targetH = targetW / this.aspectRatio;
      if (targetH > availH) {
        targetH = availH;
        targetW = targetH * this.aspectRatio;
      }

      // Scale columns gracefully based on available width
      let cols = this.targetCols;
      if (targetW < 900) {
        const t = Math.max(0, Math.min(1, (targetW - 320) / (900 - 320)));
        cols = Math.round(this.minCols + (this.targetCols - this.minCols) * t);
      }
      cols = Math.max(this.minCols, Math.min(this.maxCols, cols));

      // Compute cell dimensions preserving character aspect ratio
      const lineRatio = 1.15;
      const cellW = Math.max(4, Math.floor(targetW / cols));
      const fontSize = Math.max(6, Math.round(cellW / this.charAspect));
      const cellH = Math.max(8, Math.round(fontSize * lineRatio));

      const rows = Math.max(20, Math.round((cols * cellW) / (this.aspectRatio * cellH)));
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

    drawText(x, y, str, fg, bg = this.bgColor) {
      if (y < 0 || y >= this.rows) return;
      const rowOffset = y * this.cols;
      for (let i = 0; i < str.length; i++) {
        const cx = x + i;
        if (cx < 0 || cx >= this.cols) continue;
        const idx = rowOffset + cx;
        this.currChars[idx] = str.charCodeAt(i);
        this.currFg[idx] = fg;
        this.currBg[idx] = bg;
      }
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
      this.onRender(this, dt, this.elapsed);
      this.flush();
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
    MATERIALS,
    AsciiRenderer
  };
})(window);
