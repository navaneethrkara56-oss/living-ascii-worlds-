/**
 * Living ASCII Worlds — Scene Two: The Waterfall
 * Fixed natural landscape with a continuously flowing waterfall, cliffs,
 * trees, foreground lake, mist, and a smooth 4-season cycle (~270s).
 */
(function (global) {
  'use strict';

  const { Color, Noise, AsciiRenderer } = global.LivingASCII;

  const CYCLE_SECONDS = 270; // 4.5 minutes

  // 0: SPRING, 1: SUMMER, 2: AUTUMN, 3: WINTER
  const SEASONS = [
    // SPRING
    {
      skyTop: Color.hex('#5f85a6'),
      skyBot: Color.hex('#a8c4d4'),
      cloud: Color.hex('#e3edf2'),
      mountain: Color.hex('#4e6478'),
      cliff: Color.hex('#4d5254'),
      cliffLit: Color.hex('#6c7370'),
      trunk: Color.hex('#4f3f36'),
      foliageA: Color.hex('#548759'),
      foliageB: Color.hex('#73a668'),
      blossom: Color.hex('#d4909f'),
      pine: Color.hex('#365e44'),
      grass: Color.hex('#5d8c54'),
      water: Color.hex('#3f7b96'),
      waterDeep: Color.hex('#27546b'),
      foam: Color.hex('#cbe3eb'),
      mist: Color.hex('#b8d4de'),
      ice: Color.hex('#9cb8c9'),
      particle: Color.hex('#deb0ba'),
      snowAmt: 0.0,
      blossomAmt: 1.0,
      iceAmt: 0.0,
      particleRate: 0.45,
      particleSpeed: 1.2
    },
    // SUMMER
    {
      skyTop: Color.hex('#3f73a3'),
      skyBot: Color.hex('#8ebad4'),
      cloud: Color.hex('#eef4f7'),
      mountain: Color.hex('#3e5a6e'),
      cliff: Color.hex('#484d4a'),
      cliffLit: Color.hex('#696e66'),
      trunk: Color.hex('#4a382e'),
      foliageA: Color.hex('#2f6b3e'),
      foliageB: Color.hex('#4c8f4f'),
      blossom: Color.hex('#5fa358'),
      pine: Color.hex('#224d34'),
      grass: Color.hex('#447d43'),
      water: Color.hex('#2b7d8c'),
      waterDeep: Color.hex('#1a5263'),
      foam: Color.hex('#d6eef2'),
      mist: Color.hex('#bddde3'),
      ice: Color.hex('#bddde3'),
      particle: Color.hex('#d4cf8a'),
      snowAmt: 0.0,
      blossomAmt: 0.0,
      iceAmt: 0.0,
      particleRate: 0.15,
      particleSpeed: 0.8
    },
    // AUTUMN
    {
      skyTop: Color.hex('#54657a'),
      skyBot: Color.hex('#bfa082'),
      cloud: Color.hex('#dec9b4'),
      mountain: Color.hex('#52515c'),
      cliff: Color.hex('#4f4742'),
      cliffLit: Color.hex('#73655a'),
      trunk: Color.hex('#453229'),
      foliageA: Color.hex('#b55f33'),
      foliageB: Color.hex('#cf8c3c'),
      blossom: Color.hex('#9e3b2e'),
      pine: Color.hex('#344d38'),
      grass: Color.hex('#826a3f'),
      water: Color.hex('#386375'),
      waterDeep: Color.hex('#234252'),
      foam: Color.hex('#c7d6db'),
      mist: Color.hex('#b0c0c7'),
      ice: Color.hex('#b0c0c7'),
      particle: Color.hex('#cc753b'),
      snowAmt: 0.0,
      blossomAmt: 0.3,
      iceAmt: 0.0,
      particleRate: 0.65,
      particleSpeed: 1.4
    },
    // WINTER
    {
      skyTop: Color.hex('#4b5d73'),
      skyBot: Color.hex('#93a4b5'),
      cloud: Color.hex('#cfd9e3'),
      mountain: Color.hex('#6d7c8c'),
      cliff: Color.hex('#49535e'),
      cliffLit: Color.hex('#9eb0bf'),
      trunk: Color.hex('#3b3738'),
      foliageA: Color.hex('#7e8d99'),
      foliageB: Color.hex('#b8c7d4'),
      blossom: Color.hex('#cbd8e3'),
      pine: Color.hex('#344c54'),
      grass: Color.hex('#9fb0bf'),
      water: Color.hex('#3a6178'),
      waterDeep: Color.hex('#223f52'),
      foam: Color.hex('#dbe8f0'),
      mist: Color.hex('#c3d4e0'),
      ice: Color.hex('#b7d5e8'),
      particle: Color.hex('#dde8f0'),
      snowAmt: 1.0,
      blossomAmt: 0.0,
      iceAmt: 1.0,
      particleRate: 0.95,
      particleSpeed: 1.8
    }
  ];

  function lerpSeason(t) {
    const n = SEASONS.length;
    const scaled = ((t % 1) + 1) % 1 * n;
    const i0 = Math.floor(scaled) % n;
    const i1 = (i0 + 1) % n;
    const frac = scaled - Math.floor(scaled);
    const s = frac * frac * (3 - 2 * frac);

    const a = SEASONS[i0];
    const b = SEASONS[i1];
    const pal = Color.lerpPalette(a, b, s);
    pal.snowAmt = a.snowAmt + (b.snowAmt - a.snowAmt) * s;
    pal.blossomAmt = a.blossomAmt + (b.blossomAmt - a.blossomAmt) * s;
    pal.iceAmt = a.iceAmt + (b.iceAmt - a.iceAmt) * s;
    pal.particleRate = a.particleRate + (b.particleRate - a.particleRate) * s;
    pal.particleSpeed = a.particleSpeed + (b.particleSpeed - a.particleSpeed) * s;
    return pal;
  }

  function createWaterfallScene(canvas, options = {}) {
    let layout = null;

    // Pre-allocated particle pool
    const MAX_PARTICLES = 55;
    const particles = [];
    for (let i = 0; i < MAX_PARTICLES; i++) {
      particles.push({
        u: Noise.hash2(i, 1, 91),
        v: Noise.hash2(i, 2, 91),
        speed: 0.04 + Noise.hash2(i, 3, 91) * 0.05,
        phase: Noise.hash2(i, 4, 91) * Math.PI * 2,
        ch: i % 3 === 0 ? '*' : i % 3 === 1 ? ',' : '.'
      });
    }

    function buildLayout(cols, rows) {
      const cells = new Array(cols * rows);
      const wfLeft = Math.round(cols * 0.43);
      const wfRight = Math.round(cols * 0.57);
      const wfTop = Math.round(rows * 0.25);
      const lakeTop = Math.round(rows * 0.67);

      // Helper for tree stamping
      const stampTree = (cx, baseY, height, isPine) => {
        // Trunk
        const trunkH = Math.max(2, Math.round(height * 0.35));
        for (let dy = 0; dy < trunkH; dy++) {
          const y = baseY - dy;
          if (y >= 0 && y < rows && cx >= 0 && cx < cols) {
            cells[y * cols + cx] = { type: 'trunk', ch: '|', isTop: false };
          }
        }
        // Canopy
        const canTop = baseY - height;
        const canBot = baseY - trunkH + 1;
        for (let y = canTop; y <= canBot; y++) {
          if (y < 0 || y >= rows) continue;
          const frac = (y - canTop) / Math.max(1, canBot - canTop);
          const halfW = isPine
            ? Math.max(1, Math.round(frac * height * 0.52))
            : Math.max(1, Math.round(Math.sin(frac * Math.PI * 0.9 + 0.2) * height * 0.62));
          for (let x = cx - halfW; x <= cx + halfW; x++) {
            if (x < 0 || x >= cols) continue;
            const h = Noise.hash2(x, y, cx * 7 + 13);
            if (isPine) {
              const ch = y === canTop ? '^' : (x === cx - halfW ? '/' : x === cx + halfW ? '\\' : h > 0.55 ? '*' : '^');
              cells[y * cols + x] = { type: 'pine', ch, isTop: y <= canTop + 1 };
            } else {
              if (h > 0.16) {
                const ch = h > 0.78 ? '*' : h > 0.52 ? '&' : h > 0.3 ? '%' : 'o';
                const isBlossom = h > 0.82;
                cells[y * cols + x] = {
                  type: 'foliage',
                  ch,
                  isBlossom,
                  alt: h > 0.5,
                  isTop: y <= canTop + 1
                };
              }
            }
          }
        }
      };

      for (let y = 0; y < rows; y++) {
        const v = y / rows;
        for (let x = 0; x < cols; x++) {
          const u = x / cols;
          const idx = y * cols + x;

          // Mountain silhouette
          const mtnH =
            0.19 -
            0.06 * Math.sin(u * 4.5 + 0.4) -
            0.03 * Math.cos(u * 11.2);
          // Cliff rim profile (drops at waterfall channel)
          const inChannel = x >= wfLeft && x <= wfRight;
          const cliffRim = inChannel
            ? 0.26
            : 0.24 + 0.04 * Math.sin(u * 6.5) + 0.02 * Noise.value2(u * 10, 1, 7);

          if (v >= 0.67) {
            // Lake & foreground shore boulders
            const shoreL = u < 0.24 && v < 0.74 - u * 0.22;
            const shoreR = u > 0.76 && v < 0.74 - (1 - u) * 0.22;
            if (shoreL || shoreR) {
              const h = Noise.hash2(x, y, 21);
              cells[idx] = {
                type: h > 0.68 ? 'grass' : 'cliff',
                ch: h > 0.68 ? '"' : (h > 0.35 ? '#' : '%'),
                isTop: y === Math.round(rows * 0.67)
              };
            } else {
              cells[idx] = { type: 'lake', ch: '~' };
            }
          } else if (inChannel && y >= wfTop) {
            const isEdge = x <= wfLeft + 1 || x >= wfRight - 1;
            cells[idx] = { type: 'waterfall', isEdge, wx: x - wfLeft, wy: y - wfTop };
          } else if (v >= cliffRim) {
            // Cliff rock faces flanking waterfall
            const distEdge = inChannel ? 0 : Math.min(Math.abs(x - wfLeft), Math.abs(x - wfRight));
            const h = Noise.hash2(x, y, 44);
            const strata = (y + Math.floor(Noise.value2(x * 0.15, y * 0.3, 8) * 3)) % 4 === 0;
            const ch = strata ? '=' : h > 0.65 ? '#' : h > 0.35 ? '%' : ':';
            const isRim = Math.abs(v - cliffRim) < 0.025;
            cells[idx] = {
              type: isRim && h > 0.4 ? 'grass' : 'cliff',
              ch: isRim && h > 0.4 ? ',' : ch,
              isTop: isRim || distEdge <= 2
            };
          } else if (v >= mtnH) {
            const ch = Noise.hash2(x, y, 17) > 0.6 ? '^' : ':';
            cells[idx] = { type: 'mountain', ch };
          } else {
            cells[idx] = { type: 'sky', ch: ' ' };
          }
        }
      }

      // Feeding upper river leading to waterfall lip
      for (let y = Math.round(rows * 0.21); y <= wfTop; y++) {
        const half = Math.max(2, Math.round((wfRight - wfLeft) * 0.42));
        const mid = Math.round((wfLeft + wfRight) * 0.5);
        for (let x = mid - half; x <= mid + half; x++) {
          if (x >= 0 && x < cols && y >= 0 && y < rows) {
            cells[y * cols + x] = { type: 'river', ch: '~' };
          }
        }
      }

      // Stamp trees on left and right slopes
      const treeSpecs = [
        { u: 0.07, v: 0.34, h: 0.22, pine: true },
        { u: 0.16, v: 0.32, h: 0.20, pine: false },
        { u: 0.26, v: 0.30, h: 0.18, pine: true },
        { u: 0.35, v: 0.33, h: 0.16, pine: false },
        { u: 0.11, v: 0.56, h: 0.20, pine: false },
        { u: 0.65, v: 0.33, h: 0.16, pine: false },
        { u: 0.74, v: 0.29, h: 0.19, pine: true },
        { u: 0.84, v: 0.32, h: 0.21, pine: false },
        { u: 0.93, v: 0.35, h: 0.22, pine: true },
        { u: 0.89, v: 0.57, h: 0.19, pine: false }
      ];
      for (let i = 0; i < treeSpecs.length; i++) {
        const t = treeSpecs[i];
        stampTree(
          Math.round(cols * t.u),
          Math.round(rows * t.v),
          Math.max(5, Math.round(rows * t.h)),
          t.pine
        );
      }

      layout = { cols, rows, wfLeft, wfRight, wfTop, lakeTop, cells };
    }

    const renderer = new AsciiRenderer(canvas, {
      targetCols: options.targetCols ?? 136,
      minCols: options.minCols ?? 60,
      maxCols: options.maxCols ?? 150,
      fps: options.fps ?? 15,
      bgColor: Color.hex('#141c24'),
      onResize: buildLayout,
      onRender(r, dt, elapsed) {
        if (!layout) return;
        const { cols, rows, wfLeft, wfRight, wfTop, lakeTop, cells } = layout;

        const cycleT = ((elapsed + (options.timeOffset || 0)) % CYCLE_SECONDS) / CYCLE_SECONDS;
        const pal = lerpSeason(cycleT);
        const cloudShift = elapsed * 0.45;
        const wfMid = (wfLeft + wfRight) * 0.5;
        const wfHalf = (wfRight - wfLeft) * 0.5;

        // First pass: base landscape + animated water & mist
        for (let y = 0; y < rows; y++) {
          const v = y / rows;
          for (let x = 0; x < cols; x++) {
            const cell = cells[y * cols + x];

            switch (cell.type) {
              case 'sky': {
                const skyT = Math.min(1, v / 0.25);
                const bg = Color.lerp(pal.skyTop, pal.skyBot, skyT);
                const cN = Noise.value2((x + cloudShift) * 0.11, y * 0.35, 512);
                if (cN > 0.67) {
                  r.setCell(x, y, cN > 0.78 ? '=' : '~', pal.cloud, bg);
                } else {
                  r.setCell(x, y, ' ', bg, bg);
                }
                break;
              }
              case 'mountain':
                r.setCell(x, y, cell.ch, Color.lerp(pal.mountain, pal.foam, pal.snowAmt * 0.45), pal.skyBot);
                break;
              case 'cliff': {
                const isSnow = cell.isTop && pal.snowAmt > 0.15;
                const fg = isSnow ? Color.lerp(pal.cliffLit, pal.foam, pal.snowAmt) : pal.cliffLit;
                const ch = isSnow && pal.snowAmt > 0.5 ? '*' : cell.ch;
                r.setCell(x, y, ch, fg, pal.cliff);
                break;
              }
              case 'grass': {
                const fg = Color.lerp(pal.grass, pal.foam, pal.snowAmt * 0.85);
                const ch = pal.snowAmt > 0.6 ? '.' : cell.ch;
                r.setCell(x, y, ch, fg, pal.cliff);
                break;
              }
              case 'trunk':
                r.setCell(x, y, cell.ch, pal.trunk, y > wfTop ? pal.cliff : pal.skyBot);
                break;
              case 'pine': {
                const isSnow = cell.isTop && pal.snowAmt > 0.2;
                const fg = isSnow ? Color.lerp(pal.pine, pal.foam, pal.snowAmt * 0.9) : pal.pine;
                r.setCell(x, y, isSnow && pal.snowAmt > 0.55 ? '*' : cell.ch, fg, Color.scale(pal.pine, 0.4));
                break;
              }
              case 'foliage': {
                let fg = cell.alt ? pal.foliageB : pal.foliageA;
                if (cell.isBlossom && pal.blossomAmt > 0.05) {
                  fg = Color.lerp(fg, pal.blossom, pal.blossomAmt);
                }
                if (cell.isTop && pal.snowAmt > 0.15) {
                  fg = Color.lerp(fg, pal.foam, pal.snowAmt * 0.85);
                }
                const bg = Color.scale(pal.foliageA, 0.35);
                r.setCell(x, y, cell.ch, fg, bg);
                break;
              }
              case 'river': {
                const flow = Math.sin(x * 0.5 - elapsed * 3.0 + y);
                const ch = flow > 0.4 ? '~' : '-';
                r.setCell(x, y, ch, pal.foam, pal.water);
                break;
              }
              case 'waterfall': {
                if (cell.isEdge && pal.iceAmt > 0.25) {
                  // Ice forms along waterfall edges in winter while center keeps flowing
                  const iceCh = (x + y) % 2 === 0 ? '#' : '/';
                  const fg = Color.lerp(pal.foam, pal.ice, pal.iceAmt);
                  r.setCell(x, y, iceCh, fg, pal.waterDeep);
                } else {
                  const speed = 7.5;
                  const stream = Math.sin(y * 0.7 - elapsed * speed + x * 1.4);
                  const foamStreak = Noise.value2(x * 0.5, y * 0.35 - elapsed * 4.5, 88);
                  const ch = foamStreak > 0.66 ? '*' : stream > 0.35 ? '|' : stream > -0.2 ? ':' : ';';
                  const fg = foamStreak > 0.62 ? pal.foam : Color.lerp(pal.water, pal.foam, 0.45);
                  r.setCell(x, y, ch, fg, pal.waterDeep);
                }
                break;
              }
              case 'lake': {
                const distWf = Math.abs(x - wfMid);
                const dy = y - lakeTop;
                // Mist near waterfall base
                if (dy < 3 && distWf < wfHalf * 1.7) {
                  const mistN = Noise.value2(x * 0.28 + elapsed * 0.6, y * 0.5 - elapsed * 0.8, 202);
                  if (mistN > 0.48 + dy * 0.12) {
                    const mCh = mistN > 0.68 ? '*' : mistN > 0.56 ? '~' : '.';
                    r.setCell(x, y, mCh, pal.mist, pal.water);
                    break;
                  }
                }
                // Shimmering reflection under waterfall + gentle horizontal lake waves
                const isRefl = distWf < wfHalf * 0.9;
                const wave = Math.sin(x * 0.24 + elapsed * 1.9 + y * 1.3);
                const ch = isRefl && wave > 0.25 ? '=' : wave > 0.45 ? '~' : wave > -0.1 ? '-' : ':';
                const fg = isRefl && wave > 0.3 ? pal.foam : Color.lerp(pal.water, pal.foam, 0.25);
                r.setCell(x, y, ch, fg, pal.waterDeep);
                break;
              }
            }
          }
        }

        // Second pass: seasonal falling particles (petals, autumn leaves, winter snow)
        const activeCount = Math.round(MAX_PARTICLES * pal.particleRate);
        for (let i = 0; i < activeCount; i++) {
          const p = particles[i];
          const pyNorm = (p.v + elapsed * p.speed * pal.particleSpeed * 0.14) % 0.92;
          const pxNorm = (p.u + Math.sin(elapsed * 0.9 + p.phase) * 0.025 + 1) % 1;
          const px = Math.floor(pxNorm * cols);
          const py = Math.floor(pyNorm * rows);
          if (px >= 0 && px < cols && py >= 0 && py < rows) {
            const idx = py * cols + px;
            const bg = r.currBg[idx];
            r.setCell(px, py, p.ch, pal.particle, bg);
          }
        }
      }
    });

    return renderer;
  }

  global.LivingASCII.createWaterfallScene = createWaterfallScene;
})(window);
