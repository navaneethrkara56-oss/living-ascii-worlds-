/**
 * Living ASCII Worlds — Scene Two: The Waterfall
 * RGB-first pixelated & dithered natural landscape with distant mountains,
 * rocky cliffs, multi-stream waterfall, gnarled foreground tree, boulders,
 * reflective lake, and a continuous Spring -> Summer -> Autumn -> Winter cycle (~270s).
 */
(function (global) {
  'use strict';

  const { Color, Noise, MAT, RgbBuffer, AsciiRenderer } = global.LivingASCII;

  const CYCLE_SECONDS = 270;

  const L_SKY = 0;
  const L_MTN = 1;
  const L_CLIFF = 2;
  const L_WATER = 3;
  const L_LAKE = 4;
  const L_FORE = 5;

  const SEASONS = [
    // 0: SPRING — vibrant pink cherry blossoms, fresh lime-emerald foliage, bright sky
    {
      skyTop: Color.hex('#5587ba'),
      skyBot: Color.hex('#c7e3f2'),
      cloudDark: Color.hex('#d4e6f0'),
      cloudLit: Color.hex('#ffffff'),
      mtnDark: Color.hex('#4e6c8c'),
      mtnLit: Color.hex('#8aa6c2'),
      cliffDark: Color.hex('#363c42'),
      cliffMid: Color.hex('#5e6669'),
      cliffLit: Color.hex('#8e9491'),
      mossDark: Color.hex('#3c6b3d'),
      mossLit: Color.hex('#82c265'),
      trunkDark: Color.hex('#3d291f'),
      trunkLit: Color.hex('#7d5740'),
      foliageDark: Color.hex('#2b6133'),
      foliageMid: Color.hex('#5aa652'),
      foliageLit: Color.hex('#9ce075'),
      heroDark: Color.hex('#9e4960'),
      heroMid: Color.hex('#eb869e'),
      heroLit: Color.hex('#ffd6e0'),
      pineDark: Color.hex('#1d422a'),
      pineLit: Color.hex('#437d4e'),
      flower: Color.hex('#ffd1e0'),
      waterDark: Color.hex('#1d5873'),
      waterMid: Color.hex('#3d97b5'),
      waterLit: Color.hex('#80d1e6'),
      foam: Color.hex('#f2fbff'),
      mist: Color.hex('#d4edf7'),
      ice: Color.hex('#a8cadb'),
      particle: Color.hex('#ffccd9'),
      snowAmt: 0.0,
      iceAmt: 0.0,
      particleRate: 0.52,
      particleSpeed: 1.15
    },
    // 1: SUMMER — deep saturated emerald forest, vivid turquoise water, golden sunlight
    {
      skyTop: Color.hex('#2d68ab'),
      skyBot: Color.hex('#99cee8'),
      cloudDark: Color.hex('#c2d9eb'),
      cloudLit: Color.hex('#ffffff'),
      mtnDark: Color.hex('#345878'),
      mtnLit: Color.hex('#638ead'),
      cliffDark: Color.hex('#2b332e'),
      cliffMid: Color.hex('#4c544b'),
      cliffLit: Color.hex('#7d8571'),
      mossDark: Color.hex('#1f5926'),
      mossLit: Color.hex('#57a649'),
      trunkDark: Color.hex('#36241b'),
      trunkLit: Color.hex('#704d36'),
      foliageDark: Color.hex('#14421d'),
      foliageMid: Color.hex('#2d7835'),
      foliageLit: Color.hex('#73c458'),
      heroDark: Color.hex('#174720'),
      heroMid: Color.hex('#32853b'),
      heroLit: Color.hex('#82cf5e'),
      pineDark: Color.hex('#153821'),
      pineLit: Color.hex('#336b40'),
      flower: Color.hex('#fff08a'),
      waterDark: Color.hex('#0e4d5e'),
      waterMid: Color.hex('#2096a6'),
      waterLit: Color.hex('#6be0de'),
      foam: Color.hex('#f0fcff'),
      mist: Color.hex('#ccf0f5'),
      ice: Color.hex('#ccf0f5'),
      particle: Color.hex('#f2ed9b'),
      snowAmt: 0.0,
      iceAmt: 0.0,
      particleRate: 0.16,
      particleSpeed: 0.75
    },
    // 2: AUTUMN — fiery crimson, burnt orange & golden amber, warm russet ground
    {
      skyTop: Color.hex('#475778'),
      skyBot: Color.hex('#e0ad7e'),
      cloudDark: Color.hex('#c2987c'),
      cloudLit: Color.hex('#ffe0c2'),
      mtnDark: Color.hex('#4f4759'),
      mtnLit: Color.hex('#85757d'),
      cliffDark: Color.hex('#3b2f29'),
      cliffMid: Color.hex('#665449'),
      cliffLit: Color.hex('#997e68'),
      mossDark: Color.hex('#5c4a24'),
      mossLit: Color.hex('#b88b37'),
      trunkDark: Color.hex('#36221a'),
      trunkLit: Color.hex('#6e4833'),
      foliageDark: Color.hex('#662216'),
      foliageMid: Color.hex('#cf5c24'),
      foliageLit: Color.hex('#ffad3b'),
      heroDark: Color.hex('#7d1e18'),
      heroMid: Color.hex('#db4227'),
      heroLit: Color.hex('#ff943b'),
      pineDark: Color.hex('#203624'),
      pineLit: Color.hex('#3d5e3f'),
      flower: Color.hex('#e88a38'),
      waterDark: Color.hex('#1c3c4f'),
      waterMid: Color.hex('#3d738a'),
      waterLit: Color.hex('#7bb0bd'),
      foam: Color.hex('#e6eff2'),
      mist: Color.hex('#c7d6db'),
      ice: Color.hex('#c7d6db'),
      particle: Color.hex('#f58a38'),
      snowAmt: 0.0,
      iceAmt: 0.0,
      particleRate: 0.72,
      particleSpeed: 1.35
    },
    // 3: WINTER — snow-covered canopies & rocks, pale ice-blue lighting, frozen rim
    {
      skyTop: Color.hex('#425670'),
      skyBot: Color.hex('#b0c4d6'),
      cloudDark: Color.hex('#b0c0cf'),
      cloudLit: Color.hex('#ebf2f7'),
      mtnDark: Color.hex('#596c80'),
      mtnLit: Color.hex('#9fb3c7'),
      cliffDark: Color.hex('#35404a'),
      cliffMid: Color.hex('#647485'),
      cliffLit: Color.hex('#d4e3f0'),
      mossDark: Color.hex('#758799'),
      mossLit: Color.hex('#e1edf7'),
      trunkDark: Color.hex('#2e292b'),
      trunkLit: Color.hex('#575054'),
      foliageDark: Color.hex('#526373'),
      foliageMid: Color.hex('#99adc0'),
      foliageLit: Color.hex('#edf5fc'),
      heroDark: Color.hex('#617285'),
      heroMid: Color.hex('#a8bad0'),
      heroLit: Color.hex('#f2f8fc'),
      pineDark: Color.hex('#233840'),
      pineLit: Color.hex('#688796'),
      flower: Color.hex('#edf5fc'),
      waterDark: Color.hex('#19384d'),
      waterMid: Color.hex('#3e6f8c'),
      waterLit: Color.hex('#78acc7'),
      foam: Color.hex('#f2f9ff'),
      mist: Color.hex('#d8e8f5'),
      ice: Color.hex('#bde3fa'),
      particle: Color.hex('#f5faff'),
      snowAmt: 1.0,
      iceAmt: 1.0,
      particleRate: 1.0,
      particleSpeed: 1.75
    }
  ];

  function lerpSeason(t) {
    const n = SEASONS.length;
    const scaled = (((t % 1) + 1) % 1) * n;
    const i0 = Math.floor(scaled) % n;
    const i1 = (i0 + 1) % n;
    const frac = scaled - Math.floor(scaled);
    const s = frac * frac * (3 - 2 * frac);

    const a = SEASONS[i0];
    const b = SEASONS[i1];
    const pal = Color.lerpPalette(a, b, s);
    pal.snowAmt = a.snowAmt + (b.snowAmt - a.snowAmt) * s;
    pal.iceAmt = a.iceAmt + (b.iceAmt - a.iceAmt) * s;
    pal.particleRate = a.particleRate + (b.particleRate - a.particleRate) * s;
    pal.particleSpeed = a.particleSpeed + (b.particleSpeed - a.particleSpeed) * s;
    return pal;
  }

  function createWaterfallScene(canvas, options = {}) {
    let buf = null;
    let lastQuantT = -1;
    let geo = null;

    const MAX_PARTICLES = 64;
    const particles = [];
    for (let i = 0; i < MAX_PARTICLES; i++) {
      particles.push({
        u: Noise.hash2(i, 1, 91),
        v: Noise.hash2(i, 2, 91),
        speed: 0.04 + Noise.hash2(i, 3, 91) * 0.05,
        phase: Noise.hash2(i, 4, 91) * Math.PI * 2
      });
    }

    function buildStaticScene(cols, rows, pal) {
      if (!buf || buf.cols !== cols || buf.rows !== rows) {
        buf = new RgbBuffer(cols, rows);
      }

      const wl = Math.round(rows * 0.68);
      const wfCenterU = 0.56;
      const wfTopY = Math.round(rows * 0.25);

      // Helper: organic foliage cluster with directional sunlight & shadow pockets
      const canopy = (cx, cy, rx, ry, seed, layer, isHero = false) => {
        const cD = Color.scale(isHero ? pal.heroDark : pal.foliageDark, 0.85);
        const cM = isHero ? pal.heroMid : pal.foliageMid;
        const cL = Color.lerp(isHero ? pal.heroLit : pal.foliageLit, pal.foam, 0.12);
        for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) {
          for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
            const dx = (x - cx) / rx;
            const dy = (y - cy) / ry;
            const n = Noise.fbm(x * 0.22, y * 0.28, seed);
            if (Math.hypot(dx, dy) + (n - 0.5) * 0.75 > 1) continue;
            const light = Math.max(0, Math.min(1, 0.56 - dx * 0.36 - dy * 0.44 + (n - 0.5) * 0.72));
            const col = Color.mix3(cD, cM, cL, light);
            buf.put(x, y, col, layer, MAT.FOLIAGE);
          }
        }
      };

      // 1. Sky + Distant Mountains + Rugged Cliffs + Multi-stream Waterfall Channel
      const wfMask = new Uint8Array(cols * rows);
      for (let y = 0; y < wl; y++) {
        const v = y / rows;
        const skyT = Math.min(1, v / 0.28);
        const skyCol = Color.lerp(pal.skyTop, pal.skyBot, skyT);
        for (let x = 0; x < cols; x++) {
          const u = x / cols;
          const mtnH = 0.19 - 0.055 * Math.sin(u * 4.5 + 0.3) - 0.03 * Noise.fbm(u * 9, 1, 17);
          const cliffH = 0.24 + 0.04 * Math.sin(u * 6.2 + 0.8) + (Noise.fbm(u * 8, 2, 44) - 0.5) * 0.06;

          // Multi-stream waterfall geometry (split by rock outcrop, uneven crest)
          const crestY = wfTopY + Math.round((Noise.value2(u * 14, 1, 5) - 0.5) * 2.4);
          const wobble = (Noise.fbm(u * 8, v * 10, 77) - 0.5) * 0.03;
          const wfHalf = 0.115 + (v > 0.42 ? 0.025 : 0) + wobble;
          const distWf = Math.abs(u - wfCenterU);
          const inWfBounds = distWf <= wfHalf && y >= crestY;
          // Central rock pillar dividing left & right streams down to the lake
          const islandW = 0.024 * Math.sin(Math.min(1, (v - 0.27) / 0.42) * Math.PI * 0.85) + (Noise.fbm(u * 14, v * 12, 99) - 0.5) * 0.014;
          const rockIsland =
            Math.abs(u - (wfCenterU + 0.012)) < Math.max(0.01, islandW) &&
            v > 0.29 &&
            v < 0.69;

          if (inWfBounds && !rockIsland) {
            wfMask[y * cols + x] = distWf > wfHalf - 0.016 ? 2 : 1; // 2 = edge, 1 = stream
            buf.put(x, y, pal.waterMid, L_WATER, MAT.WATER);
          } else if (v >= cliffH) {
            const rockN = Noise.fbm(x * 0.12, y * 0.20, 51);
            const crack = Noise.fbm(x * 0.28, y * 0.08, 61);
            const strata = 0.5 + 0.5 * Math.sin(y * 0.45 + rockN * 4.2);
            const isRim = Math.abs(v - cliffH) < 0.035;
            const isMoss = isRim || rockN > 0.66;
            const nearWater = distWf < wfHalf + 0.028 || rockIsland;
            if (isMoss) {
              let mc = Color.lerp(pal.mossDark, pal.mossLit, rockN);
              if (nearWater) mc = Color.scale(mc, 0.82);
              buf.put(x, y, mc, L_CLIFF, MAT.FOLIAGE);
            } else {
              const t = Math.max(0, Math.min(1, strata * 0.4 + rockN * 0.35 + crack * 0.25));
              let rc = Color.mix3(pal.cliffDark, pal.cliffMid, pal.cliffLit, t);
              if (crack < 0.32) rc = Color.scale(rc, 0.72); // vertical rock crevices
              if (nearWater) rc = Color.scale(rc, 0.78);
              buf.put(x, y, rc, L_CLIFF, MAT.ROCK);
            }
          } else if (v >= mtnH) {
            const mN = Noise.fbm(x * 0.07, y * 0.18, 17);
            const haze = Math.max(0, Math.min(0.65, (v - mtnH) * 5.5));
            let mc = Color.lerp(pal.mtnDark, pal.mtnLit, mN);
            mc = Color.lerp(mc, pal.skyBot, haze * 0.45);
            buf.put(x, y, mc, L_MTN, MAT.ROCK);
          } else {
            buf.put(x, y, skyCol, L_SKY, MAT.SKY);
          }
        }
      }

      // 2. Background ridge trees & mid-ground trees on right/left cliffs
      const midTrees = [
        [0.24, 0.25, 11, 7, 101],
        [0.34, 0.26, 9, 6, 102],
        [0.74, 0.25, 12, 7, 103],
        [0.85, 0.27, 14, 8, 104],
        [0.95, 0.30, 13, 8, 105],
        [0.88, 0.52, 16, 9, 106]
      ];
      for (const [tu, tv, rx, ry, s] of midTrees) {
        canopy(cols * tu, rows * tv, rx, ry, s, L_CLIFF, false);
      }

      // 3. Reflective Lake (mirrors scene above + teal water tint)
      for (let y = wl; y < rows; y++) {
        const k = (y - wl) / Math.max(1, rows - wl);
        for (let x = 0; x < cols; x++) {
          const sy = Math.max(0, Math.round(wl - 1 - (y - wl) * 1.1));
          const sp = (sy * cols + x) * 3;
          const refl = Color.rgb(buf.staticRgb[sp], buf.staticRgb[sp + 1], buf.staticRgb[sp + 2]);
          const baseW = Color.lerp(pal.waterMid, pal.waterDark, k * 0.75);
          const col = Color.lerp(refl, baseW, 0.55 + k * 0.25);
          buf.put(x, y, col, L_LAKE, MAT.WATER);
        }
      }

      // 4. Foreground Left & Right Boulders, Moss, and Wildflowers
      const drawBoulder = (bx, by, rx, ry, seed) => {
        for (let y = Math.floor(by - ry - 1); y <= by + ry + 1; y++) {
          for (let x = Math.floor(bx - rx - 1); x <= bx + rx + 1; x++) {
            const dx = (x - bx) / rx;
            const dy = (y - by) / ry;
            const n = Noise.fbm(x * 0.18, y * 0.26, seed);
            if (Math.hypot(dx, dy) + (n - 0.5) * 0.55 > 1) continue;
            const light = Math.max(0, Math.min(1, 0.62 - dx * 0.35 - dy * 0.45 + (n - 0.5) * 0.4));
            if (dy < -0.35 && n > 0.52) {
              buf.put(x, y, Color.lerp(pal.mossDark, pal.mossLit, light), L_FORE, MAT.FOLIAGE);
            } else {
              // Subtle wet-edge darkening at boulder base near water
              const baseDark = dy > 0.58 ? 0.78 : 1.0;
              buf.put(x, y, Color.scale(Color.mix3(pal.cliffDark, pal.cliffMid, pal.cliffLit, light), baseDark), L_FORE, MAT.ROCK);
            }
          }
        }
      };
      // Left bank & boulders
      drawBoulder(cols * 0.08, rows * 0.76, cols * 0.14, rows * 0.18, 201);
      drawBoulder(cols * 0.24, rows * 0.79, cols * 0.09, rows * 0.11, 202);
      drawBoulder(cols * 0.36, rows * 0.87, cols * 0.07, rows * 0.09, 203);
      // Right bank & boulders
      drawBoulder(cols * 0.92, rows * 0.76, cols * 0.13, rows * 0.17, 204);
      drawBoulder(cols * 0.78, rows * 0.81, cols * 0.08, rows * 0.10, 205);

      // Foreground wildflowers along mossy banks
      for (let i = 0; i < 42; i++) {
        const fx = Math.round(cols * (i < 24 ? 0.02 + Noise.hash2(i, 1, 301) * 0.34 : 0.72 + Noise.hash2(i, 2, 301) * 0.26));
        const fy = Math.round(rows * (0.66 + Noise.hash2(i, 3, 301) * 0.24));
        if (fx >= 0 && fx < cols && fy >= 0 && fy < rows && buf.staticLayer[fy * cols + fx] === L_FORE) {
          buf.put(fx, fy, pal.flower, L_FORE, MAT.FOLIAGE);
        }
      }

      // 5. Gnarled Hero Tree framing the left foreground (like reference)
      const trunkPts = [
        [cols * 0.12, rows * 0.72, cols * 0.14, rows * 0.36, 4.2],
        [cols * 0.14, rows * 0.44, cols * 0.26, rows * 0.22, 2.5],
        [cols * 0.14, rows * 0.40, cols * 0.04, rows * 0.20, 2.4],
        [cols * 0.18, rows * 0.36, cols * 0.33, rows * 0.28, 1.8]
      ];
      for (const [x0, y0, x1, y1, rad] of trunkPts) {
        for (let k = 0; k <= 1; k += 0.02) {
          const cx = x0 + (x1 - x0) * k;
          const cy = y0 + (y1 - y0) * k;
          const rNow = rad * (1 - k * 0.45);
          for (let dy = -Math.ceil(rNow); dy <= Math.ceil(rNow); dy++) {
            for (let dx = -Math.ceil(rNow); dx <= Math.ceil(rNow); dx++) {
              if (Math.hypot(dx, dy) <= rNow) {
                const bx = Math.round(cx + dx), by = Math.round(cy + dy);
                const bark = Noise.fbm(bx * 0.55, by * 0.16, 33);
                const tBark = Math.max(0, Math.min(1, (dx < 0 ? 0.72 : 0.22) + (bark - 0.5) * 0.45));
                buf.put(bx, by, Color.lerp(pal.trunkDark, pal.trunkLit, tBark), L_FORE, MAT.WOOD);
              }
            }
          }
        }
      }
      // Canopy cast shadows on cliff faces underneath trees
      for (let y = Math.round(rows * 0.28); y < Math.round(rows * 0.44); y++) {
        for (let x = 0; x < cols; x++) {
          if (buf.staticLayer[y * cols + x] === L_CLIFF && (x < cols * 0.36 || x > cols * 0.72)) {
            const fade = 1 - (y - rows * 0.28) / (rows * 0.16);
            buf.blendStatic(x, y, Color.hex('#0c1014'), fade * 0.42, L_CLIFF, MAT.ROCK);
          }
        }
      }

      // Hero tree broad organic canopy clusters
      canopy(cols * 0.08, rows * 0.18, cols * 0.12, rows * 0.12, 401, L_FORE, true);
      canopy(cols * 0.22, rows * 0.20, cols * 0.13, rows * 0.13, 402, L_FORE, true);
      canopy(cols * 0.33, rows * 0.26, cols * 0.09, rows * 0.09, 403, L_FORE, true);

      // Right-side framing tree
      canopy(cols * 0.92, rows * 0.26, cols * 0.11, rows * 0.13, 404, L_FORE, false);

      geo = { wl, wfCenterU, wfTopY, wfMask };
    }

    const renderer = new AsciiRenderer(canvas, {
      targetCols: options.targetCols ?? 200,
      minCols: options.minCols ?? 84,
      maxCols: options.maxCols ?? 240,
      fps: options.fps ?? 15,
      bgColor: Color.hex('#141c26'),
      onResize(cols, rows) {
        lastQuantT = -1;
        const cycleT = ((options.timeOffset || 0) % CYCLE_SECONDS) / CYCLE_SECONDS;
        buildStaticScene(cols, rows, lerpSeason(cycleT));
      },
      onRender(r, dt, elapsed) {
        if (!buf || !geo) return;
        const cycleT = ((elapsed + (options.timeOffset || 0)) % CYCLE_SECONDS) / CYCLE_SECONDS;
        const quantT = Math.floor(cycleT * 120);
        const pal = lerpSeason(cycleT);
        if (quantT !== lastQuantT) {
          lastQuantT = quantT;
          buildStaticScene(r.cols, r.rows, pal);
        }

        buf.beginFrame();
        const { wl, wfCenterU, wfTopY, wfMask } = geo;
        const cols = r.cols;
        const rows = r.rows;
        const cloudShift = elapsed * 0.45;

        // 1. Drifting clouds in sky
        for (let y = 0; y < Math.round(rows * 0.28); y++) {
          for (let x = 0; x < cols; x++) {
            if (buf.layer[y * cols + x] !== L_SKY) continue;
            const cN = Noise.fbm((x + cloudShift) * 0.08, y * 0.22, 512);
            if (cN > 0.60) {
              const cT = Math.min(1, (cN - 0.60) / 0.34);
              buf.add(x, y, Color.lerp(pal.cloudDark, pal.cloudLit, cT), 0.78, L_SKY, MAT.CLOUD);
            }
          }
        }

        // 2. Animated vertical multi-stream waterfall + winter ice edges
        for (let y = wfTopY - 2; y < wl; y++) {
          if (y < 0) continue;
          const v = y / rows;
          for (let x = 0; x < cols; x++) {
            const m = wfMask[y * cols + x];
            if (!m) continue;
            if (m === 2 && pal.iceAmt > 0.25) {
              buf.add(x, y, Color.lerp(pal.foam, pal.ice, pal.iceAmt), 0.95, L_WATER, MAT.ROCK);
            } else {
              // Vertical streamlets (column-coherent phase, no diagonal barber-pole stripes)
              const colPhase = Noise.hash2(x, 1, 77) * 6.28;
              const stream = 0.5 + 0.5 * Math.sin(y * 0.42 - elapsed * 8.2 + colPhase);
              const foam = Noise.fbm(x * 0.52, y * 0.24 - elapsed * 5.6, 88);
              const isCrest = y <= wfTopY + 1;
              const isSplashZone = y >= wl - 3;
              let t = isCrest
                ? 0.88 + stream * 0.12
                : Math.max(0.12, Math.min(1, stream * 0.40 + foam * 0.68));
              if (isSplashZone) t = Math.min(1, t + 0.35);
              buf.add(x, y, Color.lerp(pal.waterMid, pal.foam, t), 1, L_WATER, t > 0.62 ? MAT.FOAM : MAT.WATER);
            }
          }
        }

        // 3. Concentrated plunge-pool spray, rising mist & broken lake ripples
        const wfMidX = cols * wfCenterU;
        const wfHalfX = cols * 0.14;
        for (let y = wl - 5; y < rows; y++) {
          if (y < 0) continue;
          const dy = y - wl;
          for (let x = 0; x < cols; x++) {
            const curLayer = buf.layer[y * cols + x];
            if (curLayer > L_LAKE) continue;
            const distWf = Math.abs(x - wfMidX);

            // Billowing spray & rising mist concentrated at waterfall base
            if (dy >= -5 && dy <= 5 && distWf < wfHalfX * 1.45) {
              const mistN = Noise.fbm(x * 0.22 + elapsed * 0.65, y * 0.38 - elapsed * 0.95, 202);
              const radialFalloff = 1 - distWf / (wfHalfX * 1.45);
              const vertFalloff = 1 - Math.abs(dy) / 5.5;
              const density = mistN * radialFalloff * vertFalloff * 2.1;
              if (density > 0.36) {
                const isSpray = Math.abs(dy) <= 1.5 && density > 0.62;
                const col = isSpray ? pal.foam : pal.mist;
                buf.add(x, y, col, Math.min(0.92, (density - 0.32) * 1.45), L_LAKE, MAT.FOAM);
                continue;
              }
            }

            if (y >= wl) {
              const refl = Math.max(0, 1 - distWf / (wfHalfX * 1.2));
              const ripN = Noise.fbm(x * 0.13 - elapsed * 0.32, y * 0.40, 13);
              // Localized disturbance below waterfall + calm broken horizontal ripples
              const disturb = dy < 6 ? Math.sin(dy * 1.4 - elapsed * 3.5 + x * 0.3) * 0.25 * refl : 0;
              const wave = 0.5 + 0.5 * Math.sin(x * 0.08 + elapsed * 1.4 + y * 2.1 + ripN * 2.8) + disturb;
              if (wave > 0.62) {
                const c = Color.lerp(pal.waterLit, pal.foam, refl * 0.85);
                buf.add(x, y, c, 0.52 * (0.35 + refl * 0.65), L_LAKE, MAT.WATER);
              }
            }
          }
        }

        // 4. Subtle dappled foliage shimmer in sunlit seasons
        if (pal.snowAmt < 0.25) {
          for (let i = 0; i < 18; i++) {
            const sx = Math.round(cols * (0.04 + Noise.hash2(i, 7, 505) * 0.92));
            const sy = Math.round(rows * (0.08 + Noise.hash2(i, 9, 505) * 0.34));
            if (sx >= 0 && sx < cols && sy >= 0 && sy < rows && buf.staticMat[sy * cols + sx] === MAT.FOLIAGE) {
              const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.1 + i * 1.7);
              if (pulse > 0.65) {
                buf.add(sx, sy, pal.foliageLit, 0.32 * pulse, L_FORE, MAT.FOLIAGE);
              }
            }
          }
        }

        // 5. Seasonal falling petals, leaves, or snow
        const activeCount = Math.round(MAX_PARTICLES * pal.particleRate);
        for (let i = 0; i < activeCount; i++) {
          const p = particles[i];
          const py = ((p.v + elapsed * p.speed * pal.particleSpeed * 0.14) % 0.92) * rows;
          const px = ((p.u + Math.sin(elapsed * 0.9 + p.phase) * 0.025 + 1) % 1) * cols;
          buf.add(px, py, pal.particle, 0.92, L_FORE, MAT.GLOW);
        }

        buf.renderTo(r, { ditherStrength: 12, glyphContrast: 0.18 });
      }
    });

    return renderer;
  }

  global.LivingASCII.createWaterfallScene = createWaterfallScene;
})(window);
