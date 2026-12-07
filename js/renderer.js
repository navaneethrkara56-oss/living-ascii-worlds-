/**
 * Living ASCII Worlds — High-Resolution Procedural + Halftone Rendering Engine
 * Pipeline: Procedural Canvas 2D Composition (640x360) -> Cached Static Layers ->
 *           Selective Material-Aware Halftone & Dither Pass -> Crisp Display Output (30 FPS).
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

    lerp(c1, c2, t) {
      const k = t <= 0 ? 0 : t >= 1 ? 1 : t;
      const r1 = (c1 >> 16) & 0xff;
      const g1 = (c1 >> 8) & 0xff;
      const b1 = c1 & 0xff;
      const r2 = (c2 >> 16) & 0xff;
      const g2 = (c2 >> 8) & 0xff;
      const b2 = c2 & 0xff;
      return (
        (((r1 + (r2 - r1) * k + 0.5) | 0) << 16) |
        (((g1 + (g2 - g1) * k + 0.5) | 0) << 8) |
        ((b1 + (b2 - b1) * k + 0.5) | 0)
      );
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

    css(packed, alpha = 1) {
      if (alpha < 0.999) {
        const r = (packed >> 16) & 0xff;
        const g = (packed >> 8) & 0xff;
        const b = packed & 0xff;
        return `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
      }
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
    },

    rng(seed) {
      let s = seed | 0;
      return function () {
        s = (s + 0x6d2b79f5) | 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
  };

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

  /**
   * Reusable Procedural Drawing & Material Primitives
   */
  const Art = {
    createSurface(w, h) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.imageSmoothingEnabled = false;
      return { canvas: c, ctx, width: w, height: h };
    },

    drawRoundedRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w * 0.5, h * 0.5);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
      ctx.lineTo(x + rr, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
      ctx.lineTo(x, y + rr);
      ctx.quadraticCurveTo(x, y, x + rr, y);
      ctx.closePath();
    },

    drawSmoothPoly(ctx, pts, closed = true) {
      if (!pts || pts.length < 2) return;
      ctx.beginPath();
      if (closed) {
        const mid0x = (pts[pts.length - 1][0] + pts[0][0]) * 0.5;
        const mid0y = (pts[pts.length - 1][1] + pts[0][1]) * 0.5;
        ctx.moveTo(mid0x, mid0y);
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          const next = pts[(i + 1) % pts.length];
          ctx.quadraticCurveTo(p[0], p[1], (p[0] + next[0]) * 0.5, (p[1] + next[1]) * 0.5);
        }
        ctx.closePath();
      } else {
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length - 1; i++) {
          const p = pts[i];
          const next = pts[i + 1];
          ctx.quadraticCurveTo(p[0], p[1], (p[0] + next[0]) * 0.5, (p[1] + next[1]) * 0.5);
        }
        ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
      }
    },

    drawOrganicBlob(ctx, cx, cy, rx, ry, ptsCount = 12, irregularity = 0.22, seed = 41) {
      const rand = Noise.rng(seed);
      const pts = [];
      for (let i = 0; i < ptsCount; i++) {
        const ang = (i / ptsCount) * Math.PI * 2;
        const radScale = 1 + (rand() * 2 - 1) * irregularity;
        pts.push([
          cx + Math.cos(ang) * rx * radScale,
          cy + Math.sin(ang) * ry * radScale
        ]);
      }
      Art.drawSmoothPoly(ctx, pts, true);
    },

    drawSoftShadow(ctx, cx, cy, rx, ry, alpha = 0.30) {
      const g = ctx.createRadialGradient(cx, cy, Math.min(rx, ry) * 0.1, cx, cy, Math.max(rx, ry));
      g.addColorStop(0, `rgba(6, 8, 16, ${alpha.toFixed(3)})`);
      g.addColorStop(0.55, `rgba(6, 8, 16, ${(alpha * 0.45).toFixed(3)})`);
      g.addColorStop(1, 'rgba(6, 8, 16, 0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / Math.max(1, rx));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    },

    drawCurvedBranch(ctx, x0, y0, cx, cy, x1, y1, w0, w1, cDark, cLit) {
      const steps = 10;
      const left = [];
      const right = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const mt = 1 - t;
        const px = mt * mt * x0 + 2 * mt * t * cx + t * t * x1;
        const py = mt * mt * y0 + 2 * mt * t * cy + t * t * y1;
        const tx = 2 * mt * (cx - x0) + 2 * t * (x1 - cx);
        const ty = 2 * mt * (cy - y0) + 2 * t * (y1 - cy);
        const len = Math.hypot(tx, ty) || 1;
        const nx = -ty / len;
        const ny = tx / len;
        const halfW = (w0 + (w1 - w0) * t) * 0.5;
        left.push([px + nx * halfW, py + ny * halfW]);
        right.unshift([px - nx * halfW, py - ny * halfW]);
      }
      ctx.fillStyle = Color.css(cDark);
      ctx.beginPath();
      ctx.moveTo(left[0][0], left[0][1]);
      for (let i = 1; i < left.length; i++) ctx.lineTo(left[i][0], left[i][1]);
      for (let i = 0; i < right.length; i++) ctx.lineTo(right[i][0], right[i][1]);
      ctx.closePath();
      ctx.fill();

      // Sunlit upper/left bark rim
      ctx.strokeStyle = Color.css(cLit, 0.75);
      ctx.lineWidth = Math.max(1, w1 * 0.55);
      ctx.beginPath();
      ctx.moveTo(x0 - w0 * 0.25, y0);
      ctx.quadraticCurveTo(cx - w0 * 0.15, cy - 1, x1, y1);
      ctx.stroke();
    },

    drawWoodPanel(ctx, x, y, w, h, cDark, cLit, horizontal = true, seed = 11) {
      const rand = Noise.rng(seed);
      const grad = horizontal
        ? ctx.createLinearGradient(x, y, x, y + h)
        : ctx.createLinearGradient(x, y, x + w, y);
      grad.addColorStop(0, Color.css(cLit));
      grad.addColorStop(1, Color.css(cDark));
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      // Subtle wavy wood grain & occasional knots
      ctx.strokeStyle = Color.css(Color.scale(cDark, 0.68), 0.34);
      ctx.lineWidth = 1;
      const count = Math.max(2, Math.floor((horizontal ? h : w) / 4));
      for (let i = 0; i < count; i++) {
        ctx.beginPath();
        if (horizontal) {
          const gy = y + 1 + rand() * Math.max(1, h - 2);
          ctx.moveTo(x, gy);
          ctx.quadraticCurveTo(x + w * 0.5, gy + (rand() - 0.5) * 3, x + w, gy + (rand() - 0.5) * 1.5);
        } else {
          const gx = x + 1 + rand() * Math.max(1, w - 2);
          ctx.moveTo(gx, y);
          ctx.quadraticCurveTo(gx + (rand() - 0.5) * 3, y + h * 0.5, gx + (rand() - 0.5) * 1.5, y + h);
        }
        ctx.stroke();
      }
      if (w >= 20 && h >= 10 && rand() > 0.45) {
        const kx = x + w * (0.25 + rand() * 0.5);
        const ky = y + h * (0.25 + rand() * 0.5);
        ctx.fillStyle = Color.css(Color.scale(cDark, 0.62), 0.45);
        ctx.beginPath();
        ctx.ellipse(kx, ky, horizontal ? 3 : 1.5, horizontal ? 1.5 : 3, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    },

    drawCloud(ctx, cx, cy, rx, ry, cDark, cLit, alpha = 0.85, seed = 301) {
      const rand = Noise.rng(seed);
      ctx.save();
      ctx.globalAlpha = alpha;
      const lobes = 5 + Math.floor(rand() * 3);
      for (let i = 0; i < lobes; i++) {
        const t = lobes === 1 ? 0.5 : i / (lobes - 1);
        const lx = cx + (t - 0.5) * rx * 1.45;
        const ly = cy + Math.sin(t * Math.PI) * -ry * 0.35 + (rand() - 0.5) * ry * 0.25;
        const lrx = rx * (0.35 + Math.sin(t * Math.PI) * 0.35);
        const lry = ry * (0.55 + Math.sin(t * Math.PI) * 0.45);
        const g = ctx.createLinearGradient(lx, ly - lry, lx, ly + lry);
        g.addColorStop(0, Color.css(cLit));
        g.addColorStop(0.65, Color.css(Color.lerp(cLit, cDark, 0.5)));
        g.addColorStop(1, Color.css(cDark));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(lx, ly, lrx, lry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    },

    drawFoliageCluster(ctx, cx, cy, rx, ry, cDark, cMid, cLit, seed = 101) {
      const rand = Noise.rng(seed);
      const blobs = 7 + Math.floor(rx * 0.14);
      // Soft under-canopy shadow base
      ctx.fillStyle = Color.css(Color.scale(cDark, 0.68));
      for (let i = 0; i < blobs; i++) {
        const ang = (i / blobs) * Math.PI * 2 + rand() * 0.5;
        const dist = rand() * 0.52;
        const bx = cx + Math.cos(ang) * rx * dist;
        const by = cy + Math.sin(ang) * ry * dist + ry * 0.16;
        const br = Math.max(3, Math.min(rx, ry) * (0.30 + rand() * 0.24));
        Art.drawOrganicBlob(ctx, bx, by, br * 1.15, br * 0.9, 8, 0.24, seed + i * 7);
        ctx.fill();
      }
      // Midtone & sunlit organic leaf lobes
      for (let i = 0; i < blobs * 2; i++) {
        const ang = rand() * Math.PI * 2;
        const dist = Math.pow(rand(), 0.68) * 0.76;
        const bx = cx + Math.cos(ang) * rx * dist;
        const by = cy + Math.sin(ang) * ry * dist;
        const br = Math.max(2, Math.min(rx, ry) * (0.20 + rand() * 0.22));
        const light = 0.5 - (bx - cx) / (rx * 2.1) - (by - cy) / (ry * 1.9);
        ctx.fillStyle = Color.css(light > 0.55 ? cLit : light > 0.26 ? cMid : cDark);
        Art.drawOrganicBlob(ctx, bx, by, br * 1.1, br * 0.92, 7, 0.22, seed + 50 + i * 3);
        ctx.fill();
      }
    },

    drawSkyscraper(ctx, spec, pal, winLitAmt, seed = 7) {
      const { x, y, w, h, crown, style, depth } = spec;
      const rand = Noise.rng(seed);
      const cBase = depth === 0 ? pal.bldgFar : depth === 1 ? pal.bldgMid : pal.bldgNear;
      const cLit = depth === 0 ? pal.bldgFarLit : depth === 1 ? pal.bldgMidLit : pal.bldgNearLit;

      // Main tower body with vertical gradient & directional left-edge highlight
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, Color.css(Color.lerp(cBase, cLit, 0.38)));
      grad.addColorStop(1, Color.css(cBase));
      ctx.fillStyle = grad;

      if (crown === 'setback') {
        const stepH = Math.round(h * 0.22);
        const inset = Math.max(3, Math.round(w * 0.16));
        ctx.fillRect(x, y + stepH, w, h - stepH);
        ctx.fillRect(x + inset, y, w - inset * 2, stepH + 2);
        // Cornice highlights
        ctx.fillStyle = Color.css(cLit);
        ctx.fillRect(x, y + stepH, w, 1);
        ctx.fillRect(x + inset, y, w - inset * 2, 1);
      } else if (crown === 'slant') {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + w, y + Math.round(w * 0.35));
        ctx.lineTo(x + w, y + h);
        ctx.lineTo(x, y + h);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = Color.css(cLit);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + w, y + Math.round(w * 0.35));
        ctx.stroke();
      } else if (crown === 'dome') {
        const domeH = Math.round(w * 0.32);
        ctx.fillRect(x, y + domeH, w, h - domeH);
        ctx.beginPath();
        ctx.ellipse(x + w * 0.5, y + domeH, w * 0.42, domeH, 0, Math.PI, 0);
        ctx.fill();
      } else {
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = Color.css(cLit);
        ctx.fillRect(x, y, w, 1);
      }

      // Left sunlit rim & right shadow edge
      const rimTop = crown === 'setback' ? Math.round(h * 0.22) : crown === 'dome' ? Math.round(w * 0.32) : 0;
      ctx.fillStyle = Color.css(cLit, 0.65);
      ctx.fillRect(x, y + rimTop, 1, h - rimTop);
      ctx.fillStyle = Color.css(Color.scale(cBase, 0.65), 0.7);
      ctx.fillRect(x + w - 1, y + (crown === 'slant' ? Math.round(w * 0.35) : rimTop), 1, h - rimTop);

      // Rooftop equipment: spires, water towers, HVAC
      if (crown === 'spire') {
        const mx = Math.round(x + w * 0.5);
        ctx.fillStyle = Color.css(cLit);
        ctx.fillRect(mx - 1, y - 14, 2, 14);
        ctx.fillRect(mx - 3, y - 4, 6, 4);
      } else if (crown === 'watertower' && w >= 18) {
        const tx = Math.round(x + w * 0.25);
        const tw = Math.max(8, Math.round(w * 0.32));
        ctx.fillStyle = Color.css(Color.scale(cBase, 0.8));
        ctx.fillRect(tx + 1, y - 6, 1, 6);
        ctx.fillRect(tx + tw - 2, y - 6, 1, 6);
        ctx.fillStyle = Color.css(cLit);
        ctx.fillRect(tx, y - 13, tw, 7);
        ctx.beginPath();
        ctx.moveTo(tx - 1, y - 13);
        ctx.lineTo(tx + tw * 0.5, y - 17);
        ctx.lineTo(tx + tw + 1, y - 13);
        ctx.closePath();
        ctx.fill();
      } else if (crown === 'hvac' && w >= 16) {
        ctx.fillStyle = Color.css(cLit);
        ctx.fillRect(x + 4, y - 4, Math.round(w * 0.35), 4);
      }

      // Detailed framed window grid (foreground & midground)
      if (depth >= 1 && w >= 14) {
        const padX = 4;
        const topOff = crown === 'setback' ? Math.round(h * 0.25) : crown === 'slant' ? Math.round(w * 0.38) : crown === 'dome' ? Math.round(w * 0.35) : 5;
        const winW = style === 'bands' ? 5 : 3;
        const winH = style === 'tall' ? 5 : 3;
        const stepX = style === 'bands' ? 7 : 6;
        const stepY = style === 'tall' ? 8 : 6;

        for (let wy = y + topOff; wy < y + h - 5; wy += stepY) {
          const floorLitBias = rand();
          for (let wx = x + padX; wx < x + w - padX - winW + 1; wx += stepX) {
            const cellRand = rand();
            const isLit = (floorLitBias * 0.4 + cellRand * 0.6) < winLitAmt;
            if (isLit) {
              const col = cellRand > 0.86
                ? Color.lerp(pal.winLit, Color.hex('#a8d0f0'), 0.65)
                : cellRand < 0.25
                ? Color.lerp(pal.winLit, Color.hex('#fff3cf'), 0.45)
                : pal.winLit;
              ctx.fillStyle = Color.css(col);
            } else {
              ctx.fillStyle = Color.css(pal.winDark, depth === 1 ? 0.55 : 0.85);
            }
            ctx.fillRect(wx, wy, winW, winH);
            if (depth === 2) {
              ctx.fillStyle = Color.css(Color.scale(cBase, 0.55), 0.7);
              ctx.fillRect(wx, wy + winH, winW, 1);
            }
          }
        }
      }
    }
  };

  /**
   * High-Resolution Scene Engine (30 FPS, Cached Static Surfaces, Appearance Pass)
   */
  class SceneEngine {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.logicalW = options.width ?? 480;
      this.logicalH = options.height ?? 270;
      this.aspectRatio = this.logicalW / this.logicalH;
      this.fps = options.fps ?? 30;
      this.bgColor = options.bgColor ?? Color.hex('#08090c');

      this.onInit = options.onInit || null;
      this.onRender = options.onRender || null;

      this.buffer = Art.createSurface(this.logicalW, this.logicalH);
      this.outSurface = Art.createSurface(this.logicalW, this.logicalH);
      this.outImageData = this.outSurface.ctx.createImageData(this.logicalW, this.logicalH);

      this.running = false;
      this.pausedByVisibility = false;
      this.rafId = 0;
      this.lastTime = 0;
      this.accumulator = 0;
      this.elapsed = options.timeOffset || 0;

      this.stats = {
        fps: 0,
        lastDrawMs: 0,
        width: this.logicalW,
        height: this.logicalH
      };
      this._fpsFrames = 0;
      this._fpsTimer = 0;

      this._boundLoop = this._loop.bind(this);
      this._boundResize = this.resize.bind(this);
      this._boundVisibility = this._handleVisibility.bind(this);

      if (this.onInit) this.onInit(this);
      this.resize();

      window.addEventListener('resize', this._boundResize, { passive: true });
      document.addEventListener('visibilitychange', this._boundVisibility);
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

      let targetW = availW;
      let targetH = targetW / this.aspectRatio;
      if (targetH > availH) {
        targetH = availH;
        targetW = targetH * this.aspectRatio;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const dispW = Math.max(160, Math.floor(targetW));
      const dispH = Math.max(90, Math.floor(targetH));

      this.canvas.width = Math.round(dispW * dpr);
      this.canvas.height = Math.round(dispH * dpr);
      this.canvas.style.width = `${dispW}px`;
      this.canvas.style.height = `${dispH}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.ctx.imageSmoothingEnabled = false;
      this.dispW = dispW;
      this.dispH = dispH;

      this.renderFrame(0);
    }

    renderFrame(dt) {
      if (!this.onRender || !this.dispW) return;
      const t0 = performance.now();
      this.onRender(this, dt, this.elapsed);
      this.stats.lastDrawMs = performance.now() - t0;
    }

    present(sourceCanvas) {
      this.ctx.imageSmoothingEnabled = false;
      this.ctx.drawImage(sourceCanvas, 0, 0, this.dispW, this.dispH);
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
    MAT,
    Art,
    SceneEngine
  };
})(window);
