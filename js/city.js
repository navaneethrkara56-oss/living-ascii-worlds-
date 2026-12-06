/**
 * Living ASCII Worlds — Scene One: The City Window
 * Fixed side-facing bedroom overlooking a city skyline with a continuous
 * Morning -> Noon -> Evening -> Night -> Morning cycle (~210s).
 */
(function (global) {
  'use strict';

  const { Color, Noise, AsciiRenderer } = global.LivingASCII;

  const CYCLE_SECONDS = 210; // 3.5 minutes

  // Four atmospheric keyframe palettes (Morning, Noon, Evening, Night)
  const KEYFRAMES = [
    // 0: MORNING (muted peach & warm yellow sky, soft sunlight, dark unlit city windows)
    {
      skyTop: Color.hex('#6b7b94'),
      skyMid: Color.hex('#c7927a'),
      skyBot: Color.hex('#e3be8a'),
      sun: Color.hex('#f2d699'),
      moon: Color.hex('#6b7b94'),
      star: Color.hex('#6b7b94'),
      cloud: Color.hex('#edd0b2'),
      bldgFar: Color.hex('#495063'),
      bldgNear: Color.hex('#2c3240'),
      winDark: Color.hex('#3f485c'),
      winLit: Color.hex('#6e778a'),
      wall: Color.hex('#3a3538'),
      wallLit: Color.hex('#5c504a'),
      frame: Color.hex('#6b5e58'),
      curtain: Color.hex('#786a68'),
      bed: Color.hex('#525b6e'),
      pillow: Color.hex('#9e958e'),
      desk: Color.hex('#59473c'),
      monitor: Color.hex('#262c36'),
      screen: Color.hex('#4b5d70'),
      plant: Color.hex('#4d6b53'),
      pot: Color.hex('#855847'),
      bookA: Color.hex('#7d524c'),
      bookB: Color.hex('#586b75'),
      bookC: Color.hex('#8a7652'),
      floor: Color.hex('#262121'),
      lampGlow: Color.hex('#5c504a'),
      lampLight: 0.05,
      winLitAmt: 0.05,
      starAmt: 0.0
    },
    // 1: NOON (pale blue sky, restrained bright lighting, clear silhouettes)
    {
      skyTop: Color.hex('#547aa5'),
      skyMid: Color.hex('#7fa3c4'),
      skyBot: Color.hex('#adc4d9'),
      sun: Color.hex('#f7ebc6'),
      moon: Color.hex('#547aa5'),
      star: Color.hex('#547aa5'),
      cloud: Color.hex('#dde7f0'),
      bldgFar: Color.hex('#5e7087'),
      bldgNear: Color.hex('#343f4f'),
      winDark: Color.hex('#4f6075'),
      winLit: Color.hex('#65788f'),
      wall: Color.hex('#454952'),
      wallLit: Color.hex('#666d78'),
      frame: Color.hex('#7a7e87'),
      curtain: Color.hex('#878d99'),
      bed: Color.hex('#59687d'),
      pillow: Color.hex('#babec4'),
      desk: Color.hex('#69574b'),
      monitor: Color.hex('#2a3038'),
      screen: Color.hex('#5a7287'),
      plant: Color.hex('#507855'),
      pot: Color.hex('#916352'),
      bookA: Color.hex('#8a5a54'),
      bookB: Color.hex('#5c7785'),
      bookC: Color.hex('#99835b'),
      floor: Color.hex('#2d2929'),
      lampGlow: Color.hex('#666d78'),
      lampLight: 0.0,
      winLitAmt: 0.02,
      starAmt: 0.0
    },
    // 2: EVENING (dusty orange & muted red sky, darkening room, city lights coming on)
    {
      skyTop: Color.hex('#2b2d47'),
      skyMid: Color.hex('#7d494c'),
      skyBot: Color.hex('#c7744c'),
      sun: Color.hex('#e08a58'),
      moon: Color.hex('#b8bfd1'),
      star: Color.hex('#8c96b0'),
      cloud: Color.hex('#a86c63'),
      bldgFar: Color.hex('#352d3d'),
      bldgNear: Color.hex('#1c1b26'),
      winDark: Color.hex('#292938'),
      winLit: Color.hex('#e0ab65'),
      wall: Color.hex('#262229'),
      wallLit: Color.hex('#403438'),
      frame: Color.hex('#4d4145'),
      curtain: Color.hex('#59484f'),
      bed: Color.hex('#393d4f'),
      pillow: Color.hex('#786c70'),
      desk: Color.hex('#42332e'),
      monitor: Color.hex('#1a1c24'),
      screen: Color.hex('#476278'),
      plant: Color.hex('#334d3c'),
      pot: Color.hex('#613d34'),
      bookA: Color.hex('#5c3939'),
      bookB: Color.hex('#3d4e59'),
      bookC: Color.hex('#69563d'),
      floor: Color.hex('#1a161a'),
      lampGlow: Color.hex('#9c7046'),
      lampLight: 0.55,
      winLitAmt: 0.55,
      starAmt: 0.35
    },
    // 3: NIGHT (deep navy & charcoal sky, moon & stars, illuminated skyscrapers, subtle desk lamp)
    {
      skyTop: Color.hex('#0b101c'),
      skyMid: Color.hex('#121a2b'),
      skyBot: Color.hex('#1c263b'),
      sun: Color.hex('#0b101c'),
      moon: Color.hex('#ded6be'),
      star: Color.hex('#8999b8'),
      cloud: Color.hex('#243047'),
      bldgFar: Color.hex('#161d2b'),
      bldgNear: Color.hex('#0e121c'),
      winDark: Color.hex('#171e2b'),
      winLit: Color.hex('#e3b86b'),
      wall: Color.hex('#12131a'),
      wallLit: Color.hex('#1e212b'),
      frame: Color.hex('#2c303d'),
      curtain: Color.hex('#282d3b'),
      bed: Color.hex('#212636'),
      pillow: Color.hex('#454a59'),
      desk: Color.hex('#241e1d'),
      monitor: Color.hex('#11141c'),
      screen: Color.hex('#3e5b73'),
      plant: Color.hex('#203328'),
      pot: Color.hex('#3d2926'),
      bookA: Color.hex('#3b2729'),
      bookB: Color.hex('#26323b'),
      bookC: Color.hex('#423728'),
      floor: Color.hex('#0c0d12'),
      lampGlow: Color.hex('#c48f4d'),
      lampLight: 1.0,
      winLitAmt: 0.92,
      starAmt: 1.0
    }
  ];

  function lerpState(t) {
    const n = KEYFRAMES.length;
    const scaled = ((t % 1) + 1) % 1 * n;
    const i0 = Math.floor(scaled) % n;
    const i1 = (i0 + 1) % n;
    const frac = scaled - Math.floor(scaled);
    // Smoothstep for gentle transitions
    const s = frac * frac * (3 - 2 * frac);

    const a = KEYFRAMES[i0];
    const b = KEYFRAMES[i1];
    const pal = Color.lerpPalette(a, b, s);
    pal.lampLight = a.lampLight + (b.lampLight - a.lampLight) * s;
    pal.winLitAmt = a.winLitAmt + (b.winLitAmt - a.winLitAmt) * s;
    pal.starAmt = a.starAmt + (b.starAmt - a.starAmt) * s;
    return pal;
  }

  function createCityScene(canvas, options = {}) {
    let layout = null;

    // Normalized building definitions inside window [0..1]
    const FAR_BUILDINGS = [
      { u0: 0.02, u1: 0.14, h: 0.42 },
      { u0: 0.13, u1: 0.25, h: 0.56 },
      { u0: 0.24, u1: 0.38, h: 0.48 },
      { u0: 0.37, u1: 0.51, h: 0.63 },
      { u0: 0.50, u1: 0.64, h: 0.51 },
      { u0: 0.63, u1: 0.78, h: 0.60 },
      { u0: 0.77, u1: 0.90, h: 0.45 },
      { u0: 0.89, u1: 0.99, h: 0.53 }
    ];

    const NEAR_BUILDINGS = [
      { u0: 0.04, u1: 0.18, h: 0.52, spire: false },
      { u0: 0.20, u1: 0.35, h: 0.72, spire: true },
      { u0: 0.38, u1: 0.50, h: 0.44, spire: false },
      { u0: 0.52, u1: 0.68, h: 0.78, spire: true },
      { u0: 0.70, u1: 0.84, h: 0.58, spire: false },
      { u0: 0.86, u1: 0.97, h: 0.66, spire: false }
    ];

    function buildLayout(cols, rows) {
      const winX0 = Math.round(cols * 0.21);
      const winX1 = Math.round(cols * 0.77);
      const winY0 = Math.round(rows * 0.10);
      const winY1 = Math.round(rows * 0.68);
      const winW = winX1 - winX0;
      const winH = winY1 - winY0;
      const mullionX = Math.round((winX0 + winX1) * 0.5);

      const cells = new Array(cols * rows);

      // Precompute exterior building map inside window
      const extMap = new Array(winW * winH);
      for (let wy = 0; wy < winH; wy++) {
        const vFromBot = 1 - wy / winH;
        for (let wx = 0; wx < winW; wx++) {
          const u = wx / winW;
          let type = 'sky';
          let bIdx = -1;
          let isWindow = false;
          let winThreshold = 1;
          let ch = ' ';

          // Check near skyscrapers first
          for (let i = 0; i < NEAR_BUILDINGS.length; i++) {
            const b = NEAR_BUILDINGS[i];
            if (u >= b.u0 && u <= b.u1) {
              if (vFromBot <= b.h) {
                type = 'near';
                bIdx = i;
                const localX = wx - Math.round(b.u0 * winW);
                const localY = wy;
                const isEdge =
                  wx === Math.round(b.u0 * winW) ||
                  wx === Math.round(b.u1 * winW) ||
                  vFromBot > b.h - 0.04;
                if (isEdge) {
                  ch = vFromBot > b.h - 0.04 ? '_' : '|';
                } else if (localX % 2 === 1 && localY % 2 === 1) {
                  isWindow = true;
                  winThreshold = Noise.hash2(wx, wy, 42 + i);
                  ch = winThreshold > 0.5 ? '#' : '=';
                } else {
                  ch = Noise.hash2(wx, wy, 11) > 0.7 ? ':' : ' ';
                }
                break;
              } else if (b.spire && Math.abs(u - (b.u0 + b.u1) * 0.5) < 0.012 && vFromBot <= b.h + 0.11) {
                type = vFromBot > b.h + 0.09 ? 'beacon' : 'near';
                ch = vFromBot > b.h + 0.09 ? '*' : '|';
                break;
              }
            }
          }

          if (type === 'sky') {
            for (let i = 0; i < FAR_BUILDINGS.length; i++) {
              const b = FAR_BUILDINGS[i];
              if (u >= b.u0 && u <= b.u1 && vFromBot <= b.h) {
                type = 'far';
                bIdx = i;
                const localX = wx - Math.round(b.u0 * winW);
                if (localX % 3 === 1 && wy % 2 === 1 && vFromBot < b.h - 0.05) {
                  isWindow = true;
                  winThreshold = Noise.hash2(wx, wy, 99 + i) * 1.15;
                  ch = ':';
                } else {
                  ch = Noise.hash2(wx, wy, 5) > 0.65 ? '.' : ':';
                }
                break;
              }
            }
          }

          const isStar = type === 'sky' && Noise.hash2(wx, wy, 777) > 0.986;
          extMap[wy * winW + wx] = {
            type,
            bIdx,
            isWindow,
            winThreshold,
            isStar,
            starCh: Noise.hash2(wx, wy, 31) > 0.5 ? '.' : '*',
            ch
          };
        }
      }

      // Build static interior room layout
      const floorY = Math.round(rows * 0.84);
      const lampX = Math.round(cols * 0.90);
      const lampY = Math.round(rows * 0.55);

      for (let y = 0; y < rows; y++) {
        const v = y / rows;
        for (let x = 0; x < cols; x++) {
          const u = x / cols;
          const idx = y * cols + x;

          // Inside window opening
          if (x > winX0 && x < winX1 && y > winY0 && y < winY1) {
            cells[idx] = { zone: 'window', wx: x - winX0, wy: y - winY0 };
            continue;
          }

          // Window frame & sill
          if (
            (x >= winX0 && x <= winX1 && (y === winY0 || y === winY1)) ||
            (y >= winY0 && y <= winY1 && (x === winX0 || x === winX1))
          ) {
            const isCorner = (x === winX0 || x === winX1) && (y === winY0 || y === winY1);
            const ch = isCorner ? '+' : (y === winY0 || y === winY1 ? '-' : '|');
            cells[idx] = { zone: 'frame', ch };
            continue;
          }

          // Window sill extension
          if (y === winY1 + 1 && x >= winX0 - 1 && x <= winX1 + 1) {
            cells[idx] = { zone: 'frame', ch: '=' };
            continue;
          }

          // Floor
          if (y >= floorY) {
            const ch = y === floorY ? '_' : (Noise.hash2(x, y, 8) > 0.8 ? '-' : ' ');
            cells[idx] = { zone: 'floor', ch };
            continue;
          }

          // Wall default
          const distLamp = Math.hypot((x - lampX) * 0.65, y - lampY);
          const lampFactor = Math.max(0, 1 - distLamp / (rows * 0.42));
          const wallCh = Noise.hash2(x, y, 19) > 0.92 ? '.' : ' ';
          cells[idx] = { zone: 'wall', ch: wallCh, lampFactor };
        }
      }

      // Helper to stamp interior elements
      const stamp = (x, y, zone, ch) => {
        if (x < 0 || x >= cols || y < 0 || y >= rows) return;
        const c = cells[y * cols + x];
        c.zone = zone;
        c.ch = ch;
      };

      // 1. Bookshelf (left wall)
      const bsX0 = Math.round(cols * 0.03);
      const bsX1 = Math.round(cols * 0.16);
      const bsY0 = Math.round(rows * 0.16);
      const bsY1 = Math.round(rows * 0.58);
      for (let y = bsY0; y <= bsY1; y++) {
        const isShelf = y === bsY0 || y === bsY1 || (y - bsY0) % Math.max(3, Math.floor((bsY1 - bsY0) / 4)) === 0;
        for (let x = bsX0; x <= bsX1; x++) {
          if (x === bsX0 || x === bsX1) {
            stamp(x, y, 'desk', '|');
          } else if (isShelf) {
            stamp(x, y, 'desk', '=');
          } else {
            const h = Noise.hash2(x, Math.floor(y / 3), 55);
            if (h > 0.25) {
              const bZone = h > 0.72 ? 'bookA' : h > 0.48 ? 'bookB' : 'bookC';
              stamp(x, y, bZone, h > 0.85 ? '[' : '|');
            }
          }
        }
      }

      // 2. Bed & Pillows (bottom-left foreground)
      const bedX0 = Math.round(cols * 0.02);
      const bedX1 = Math.round(cols * 0.44);
      const bedTop = Math.round(rows * 0.70);
      const bedBot = Math.round(rows * 0.85);
      // Headboard
      for (let y = bedTop - 3; y <= bedBot; y++) {
        stamp(bedX0, y, 'frame', '|');
        stamp(bedX0 + 1, y, 'frame', '#');
      }
      // Pillows
      const pilX1 = bedX0 + Math.max(6, Math.round((bedX1 - bedX0) * 0.24));
      for (let y = bedTop - 1; y <= bedTop + 1; y++) {
        for (let x = bedX0 + 2; x <= pilX1; x++) {
          const ch = y === bedTop - 1 ? '_' : (x === bedX0 + 2 ? '(' : x === pilX1 ? ')' : '=');
          stamp(x, y, 'pillow', ch);
        }
      }
      // Mattress & Blanket
      for (let y = bedTop + 1; y <= bedBot; y++) {
        for (let x = bedX0 + 2; x <= bedX1; x++) {
          if (y === bedBot) {
            stamp(x, y, 'frame', (x === bedX0 + 2 || x === bedX1) ? '|' : '_');
          } else if (y === bedTop + 1 && x <= pilX1) {
            continue;
          } else {
            const ch = y === bedTop + 1 ? '~' : (y === bedTop + 2 ? '-' : (Noise.hash2(x, y, 12) > 0.7 ? ':' : '='));
            stamp(x, y, 'bed', ch);
          }
        }
      }

      // 3. Desk, Monitor & Desk Lamp (bottom-right)
      const dX0 = Math.round(cols * 0.58);
      const dX1 = Math.round(cols * 0.96);
      const dTop = Math.round(rows * 0.69);
      const dBot = Math.round(rows * 0.85);
      for (let x = dX0; x <= dX1; x++) {
        stamp(x, dTop, 'desk', '=');
        stamp(x, dTop + 1, 'desk', '-');
      }
      for (let y = dTop + 2; y <= dBot; y++) {
        stamp(dX0 + 1, y, 'desk', '|');
        stamp(dX1 - 1, y, 'desk', '|');
      }
      // Monitor
      const mX0 = Math.round(cols * 0.68);
      const mX1 = Math.round(cols * 0.83);
      const mY0 = Math.round(rows * 0.51);
      const mY1 = dTop - 2;
      for (let y = mY0; y <= mY1; y++) {
        for (let x = mX0; x <= mX1; x++) {
          const border = x === mX0 || x === mX1 || y === mY0 || y === mY1;
          if (border) {
            stamp(x, y, 'monitor', (y === mY0 || y === mY1) ? '-' : '|');
          } else {
            const hasCode = Noise.hash2(Math.floor(x / 2), y, 61) > 0.55;
            stamp(x, y, 'screen', hasCode ? '-' : ' ');
          }
        }
      }
      const mMid = Math.round((mX0 + mX1) * 0.5);
      stamp(mMid, mY1 + 1, 'monitor', '|');
      for (let x = mMid - 2; x <= mMid + 2; x++) {
        stamp(x, dTop - 1, 'monitor', '_');
      }

      // Desk Lamp
      const lX = Math.round(cols * 0.90);
      const lBaseY = dTop - 1;
      for (let x = lX - 1; x <= lX + 1; x++) stamp(x, lBaseY, 'monitor', '_');
      for (let y = lampY + 2; y < lBaseY; y++) stamp(lX + 1, y, 'monitor', '|');
      stamp(lX - 1, lampY, 'frame', '/');
      stamp(lX, lampY, 'frame', '_');
      stamp(lX + 1, lampY, 'frame', '\\');
      stamp(lX - 2, lampY + 1, 'frame', '/');
      stamp(lX - 1, lampY + 1, 'lampBulb', '*');
      stamp(lX, lampY + 1, 'lampBulb', '*');
      stamp(lX + 1, lampY + 1, 'frame', '\\');

      // 4. Indoor Plant on window sill
      const pX = Math.round(cols * 0.29);
      const pY = winY1;
      for (let dy = -1; dy <= 0; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          stamp(pX + dx, pY + dy, 'pot', dy === 0 ? '#' : (dx === 0 ? '_' : '\\'));
        }
      }
      const leaves = [
        [-2, -2, '\\'], [0, -2, '|'], [2, -2, '/'],
        [-3, -3, '('], [-1, -3, 'Y'], [1, -3, 'Y'], [3, -3, ')'],
        [-2, -4, '*'], [0, -4, '*'], [2, -4, '&']
      ];
      for (let i = 0; i < leaves.length; i++) {
        stamp(pX + leaves[i][0], pY + leaves[i][1], 'plant', leaves[i][2]);
      }

      layout = {
        cols,
        rows,
        winX0,
        winX1,
        winY0,
        winY1,
        winW,
        winH,
        mullionX,
        cells,
        extMap
      };
    }

    const renderer = new AsciiRenderer(canvas, {
      targetCols: options.targetCols ?? 136,
      minCols: options.minCols ?? 60,
      maxCols: options.maxCols ?? 150,
      fps: options.fps ?? 15,
      bgColor: Color.hex('#0a0b10'),
      onResize: buildLayout,
      onRender(r, dt, elapsed) {
        if (!layout) return;
        const { cols, rows, winX0, winY0, winW, winH, mullionX, cells, extMap } = layout;

        const cycleT = ((elapsed + (options.timeOffset || 0)) % CYCLE_SECONDS) / CYCLE_SECONDS;
        const pal = lerpState(cycleT);

        // Celestial positions inside window [0..1]
        // Sun visible from t = 0.00 (morning) through 0.25 (noon) to 0.56 (evening)
        const sunProgress = cycleT / 0.58;
        const sunVisible = cycleT < 0.58;
        const sunU = 0.12 + sunProgress * 0.76;
        const sunV = 0.62 - Math.sin(sunProgress * Math.PI) * 0.48;
        const sunX = Math.round(sunU * winW);
        const sunY = Math.round(sunV * winH);

        // Moon visible from t = 0.50 (evening) through 0.75 (night) to 1.00 (morning)
        const moonProgress = Math.max(0, (cycleT - 0.50) / 0.50);
        const moonVisible = cycleT >= 0.50;
        const moonU = 0.34 + moonProgress * 0.56;
        const moonV = 0.56 - Math.sin(moonProgress * Math.PI) * 0.40;
        const moonX = Math.round(moonU * winW);
        const moonY = Math.round(moonV * winH);

        const cloudShift = elapsed * 0.35;

        for (let y = 0; y < rows; y++) {
          for (let x = 0; x < cols; x++) {
            const cell = cells[y * cols + x];

            if (cell.zone === 'window') {
              const wx = cell.wx;
              const wy = cell.wy;

              // Window mullion
              if (x === mullionX) {
                r.setCell(x, y, '|', pal.frame, pal.wall);
                continue;
              }

              // Curtains on left & right inner edges of window
              const sway = Math.round(Math.sin(elapsed * 0.8 + wy * 0.25) * 0.4);
              const curtainW = Math.max(2, Math.round(winW * 0.07)) + sway;
              if (wx <= curtainW || wx >= winW - curtainW) {
                const fold = (wx + wy) % 2 === 0 ? '|' : ':';
                r.setCell(x, y, fold, pal.curtain, pal.wall);
                continue;
              }

              const ext = extMap[wy * winW + wx];
              const skyFrac = wy / winH;
              const skyBg =
                skyFrac < 0.5
                  ? Color.lerp(pal.skyTop, pal.skyMid, skyFrac * 2)
                  : Color.lerp(pal.skyMid, pal.skyBot, (skyFrac - 0.5) * 2);

              if (ext.type === 'near') {
                if (ext.isWindow) {
                  const lit = ext.winThreshold < pal.winLitAmt;
                  const fg = lit ? pal.winLit : pal.winDark;
                  r.setCell(x, y, ext.ch, fg, pal.bldgNear);
                } else {
                  r.setCell(x, y, ext.ch, pal.winDark, pal.bldgNear);
                }
              } else if (ext.type === 'beacon') {
                const blink = pal.winLitAmt > 0.3 && Math.sin(elapsed * 3.1) > 0.35;
                r.setCell(x, y, blink ? '*' : '|', blink ? Color.hex('#c95b5b') : pal.bldgNear, skyBg);
              } else if (ext.type === 'far') {
                if (ext.isWindow && ext.winThreshold < pal.winLitAmt * 0.65) {
                  r.setCell(x, y, ':', Color.lerp(pal.bldgFar, pal.winLit, 0.55), pal.bldgFar);
                } else {
                  r.setCell(x, y, ext.ch, Color.scale(pal.bldgFar, 0.85), pal.bldgFar);
                }
              } else {
                // Sky: Sun, Moon, Clouds, Stars
                const dSun = sunVisible ? Math.hypot((wx - sunX) * 0.55, wy - sunY) : 99;
                const dMoon = moonVisible ? Math.hypot((wx - moonX) * 0.55, wy - moonY) : 99;

                if (dSun < 2.2) {
                  r.setCell(x, y, dSun < 1.1 ? 'O' : '@', pal.sun, skyBg);
                } else if (dMoon < 1.65) {
                  const mCh = wx < moonX ? '(' : wx > moonX ? ')' : 'O';
                  r.setCell(x, y, mCh, pal.moon, skyBg);
                } else {
                  // Drifting soft clouds in upper sky
                  const cNoise =
                    wy < winH * 0.48
                      ? Noise.value2((wx + cloudShift) * 0.14, wy * 0.32, 303)
                      : 0;
                  if (cNoise > 0.68) {
                    const cCh = cNoise > 0.78 ? '=' : '~';
                    r.setCell(x, y, cCh, pal.cloud, skyBg);
                  } else if (ext.isStar && pal.starAmt > 0.05) {
                    const twinkle = 0.65 + 0.35 * Math.sin(elapsed * 1.7 + wx + wy);
                    const sCol = Color.lerp(skyBg, pal.star, pal.starAmt * twinkle);
                    r.setCell(x, y, ext.starCh, sCol, skyBg);
                  } else {
                    r.setCell(x, y, ' ', skyBg, skyBg);
                  }
                }
              }
              continue;
            }

            // Interior rendering with subtle desk lamp warmth at evening/night
            const bg = pal.wall;
            let fg = pal.wall;

            switch (cell.zone) {
              case 'wall': {
                const warm = cell.lampFactor * pal.lampLight * 0.55;
                const wallCol = Color.lerp(pal.wall, pal.lampGlow, warm);
                r.setCell(x, y, cell.ch, pal.wallLit, wallCol);
                break;
              }
              case 'floor':
                r.setCell(x, y, cell.ch, pal.desk, pal.floor);
                break;
              case 'frame':
                r.setCell(x, y, cell.ch, pal.frame, bg);
                break;
              case 'bed':
                r.setCell(x, y, cell.ch, pal.bed, Color.scale(pal.bed, 0.45));
                break;
              case 'pillow':
                r.setCell(x, y, cell.ch, pal.pillow, Color.scale(pal.pillow, 0.45));
                break;
              case 'desk':
                r.setCell(x, y, cell.ch, pal.desk, bg);
                break;
              case 'monitor':
                r.setCell(x, y, cell.ch, pal.frame, pal.monitor);
                break;
              case 'screen':
                r.setCell(x, y, cell.ch, pal.screen, pal.monitor);
                break;
              case 'lampBulb':
                fg = pal.lampLight > 0.2 ? pal.lampGlow : pal.frame;
                r.setCell(x, y, cell.ch, fg, bg);
                break;
              case 'plant':
                r.setCell(x, y, cell.ch, pal.plant, Color.scale(pal.plant, 0.25));
                break;
              case 'pot':
                r.setCell(x, y, cell.ch, pal.pot, Color.scale(pal.pot, 0.25));
                break;
              case 'bookA':
                r.setCell(x, y, cell.ch, pal.bookA, bg);
                break;
              case 'bookB':
                r.setCell(x, y, cell.ch, pal.bookB, bg);
                break;
              case 'bookC':
                r.setCell(x, y, cell.ch, pal.bookC, bg);
                break;
              default:
                r.setCell(x, y, ' ', pal.wall, bg);
            }
          }
        }
      }
    });

    return renderer;
  }

  global.LivingASCII.createCityScene = createCityScene;
})(window);
