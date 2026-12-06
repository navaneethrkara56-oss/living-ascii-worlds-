/**
 * Living ASCII Worlds — Scene One: The City Window
 * RGB-first pixelated & dithered bedroom overlooking a layered city skyline
 * with a continuous Morning -> Noon -> Evening -> Night -> Morning cycle (~210s).
 */
(function (global) {
  'use strict';

  const { Color, Noise, MAT, RgbBuffer, AsciiRenderer } = global.LivingASCII;

  const CYCLE_SECONDS = 210;

  // Depth layers
  const L_SKY = 0;
  const L_FAR = 1;
  const L_NEAR = 2;
  const L_CURTAIN = 3;
  const L_ROOM = 4;

  const KEYFRAMES = [
    // 0: MORNING — warm golden-peach sunrise, bright sunlit bedroom
    {
      skyTop: Color.hex('#6680ab'),
      skyMid: Color.hex('#db8e70'),
      skyBot: Color.hex('#ffd28a'),
      sunCore: Color.hex('#fff7d6'),
      sunGlow: Color.hex('#ffc878'),
      moon: Color.hex('#6680ab'),
      star: Color.hex('#6680ab'),
      cloudDark: Color.hex('#dba188'),
      cloudLit: Color.hex('#ffebd1'),
      bldgFar: Color.hex('#5f5c7a'),
      bldgFarLit: Color.hex('#917c8f'),
      bldgNear: Color.hex('#2b2b42'),
      bldgNearLit: Color.hex('#59506b'),
      winDark: Color.hex('#495270'),
      winLit: Color.hex('#ffe0a8'),
      wall: Color.hex('#453538'),
      wallLit: Color.hex('#946e5a'),
      floor: Color.hex('#362822'),
      floorLit: Color.hex('#7a5944'),
      woodDark: Color.hex('#473126'),
      woodLit: Color.hex('#946b50'),
      curtainDark: Color.hex('#61484c'),
      curtainLit: Color.hex('#cc9382'),
      bedDark: Color.hex('#475370'),
      bedLit: Color.hex('#9ba8c7'),
      pillowDark: Color.hex('#9e8c84'),
      pillowLit: Color.hex('#f0e0d1'),
      plantDark: Color.hex('#305c3a'),
      plantLit: Color.hex('#82bd70'),
      pot: Color.hex('#b06348'),
      screen: Color.hex('#6c96b8'),
      lampGlow: Color.hex('#ffd68a'),
      lampLight: 0.05,
      winLitAmt: 0.06,
      starAmt: 0.0
    },
    // 1: NOON — bright, crisp pale-blue daylight, neutral cool interior
    {
      skyTop: Color.hex('#3f78b5'),
      skyMid: Color.hex('#80b0db'),
      skyBot: Color.hex('#d2e7f7'),
      sunCore: Color.hex('#ffffff'),
      sunGlow: Color.hex('#e3f0fa'),
      moon: Color.hex('#3f78b5'),
      star: Color.hex('#3f78b5'),
      cloudDark: Color.hex('#c7dae8'),
      cloudLit: Color.hex('#ffffff'),
      bldgFar: Color.hex('#687d99'),
      bldgFarLit: Color.hex('#95abc4'),
      bldgNear: Color.hex('#374559'),
      bldgNearLit: Color.hex('#647894'),
      winDark: Color.hex('#59718f'),
      winLit: Color.hex('#9cb6d4'),
      wall: Color.hex('#454c59'),
      wallLit: Color.hex('#7c8699'),
      floor: Color.hex('#332b26'),
      floorLit: Color.hex('#6b5b4f'),
      woodDark: Color.hex('#4f3b30'),
      woodLit: Color.hex('#947460'),
      curtainDark: Color.hex('#5c6678'),
      curtainLit: Color.hex('#adb9cf'),
      bedDark: Color.hex('#495c78'),
      bedLit: Color.hex('#8ca4c4'),
      pillowDark: Color.hex('#9ca3b0'),
      pillowLit: Color.hex('#e8edf5'),
      plantDark: Color.hex('#2e6339'),
      plantLit: Color.hex('#70ba6c'),
      pot: Color.hex('#b5694e'),
      screen: Color.hex('#749ec2'),
      lampGlow: Color.hex('#8290a8'),
      lampLight: 0.0,
      winLitAmt: 0.02,
      starAmt: 0.0
    },
    // 2: EVENING — rich coral, magenta & orange sunset, warm interior reflections
    {
      skyTop: Color.hex('#2b1e4d'),
      skyMid: Color.hex('#b54259'),
      skyBot: Color.hex('#ff8345'),
      sunCore: Color.hex('#ffe29c'),
      sunGlow: Color.hex('#ff8547'),
      moon: Color.hex('#cbd3e8'),
      star: Color.hex('#a3aec9'),
      cloudDark: Color.hex('#8f3f59'),
      cloudLit: Color.hex('#ff9461'),
      bldgFar: Color.hex('#382445'),
      bldgFarLit: Color.hex('#6e3f5c'),
      bldgNear: Color.hex('#171324'),
      bldgNearLit: Color.hex('#452c40'),
      winDark: Color.hex('#27233b'),
      winLit: Color.hex('#ffc65c'),
      wall: Color.hex('#241a26'),
      wallLit: Color.hex('#693d3e'),
      floor: Color.hex('#1c1417'),
      floorLit: Color.hex('#52322d'),
      woodDark: Color.hex('#2e1d1c'),
      woodLit: Color.hex('#704438'),
      curtainDark: Color.hex('#402736'),
      curtainLit: Color.hex('#ad5a52'),
      bedDark: Color.hex('#2e2d47'),
      bedLit: Color.hex('#755d78'),
      pillowDark: Color.hex('#664d57'),
      pillowLit: Color.hex('#bf877d'),
      plantDark: Color.hex('#1f3d2a'),
      plantLit: Color.hex('#558750'),
      pot: Color.hex('#8a4636'),
      screen: Color.hex('#5985ab'),
      lampGlow: Color.hex('#ffb352'),
      lampLight: 0.68,
      winLitAmt: 0.58,
      starAmt: 0.38
    },
    // 3: NIGHT — deep indigo & navy sky, bright skyline & dramatic warm desk-lamp pool
    {
      skyTop: Color.hex('#090d1c'),
      skyMid: Color.hex('#111a36'),
      skyBot: Color.hex('#1d2b4f'),
      sunCore: Color.hex('#090d1c'),
      sunGlow: Color.hex('#111a36'),
      moon: Color.hex('#f7f0d4'),
      star: Color.hex('#bdd0f7'),
      cloudDark: Color.hex('#17213d'),
      cloudLit: Color.hex('#2f4069'),
      bldgFar: Color.hex('#13192b'),
      bldgFarLit: Color.hex('#242f4a'),
      bldgNear: Color.hex('#090b14'),
      bldgNearLit: Color.hex('#1c2338'),
      winDark: Color.hex('#121829'),
      winLit: Color.hex('#ffd16b'),
      wall: Color.hex('#0e101a'),
      wallLit: Color.hex('#1c2133'),
      floor: Color.hex('#0b0c14'),
      floorLit: Color.hex('#1b1924'),
      woodDark: Color.hex('#171217'),
      woodLit: Color.hex('#362826'),
      curtainDark: Color.hex('#151929'),
      curtainLit: Color.hex('#2d3752'),
      bedDark: Color.hex('#141829'),
      bedLit: Color.hex('#293352'),
      pillowDark: Color.hex('#292e40'),
      pillowLit: Color.hex('#4f5773'),
      plantDark: Color.hex('#12241b'),
      plantLit: Color.hex('#2a4d36'),
      pot: Color.hex('#4a2b24'),
      screen: Color.hex('#5ca0d1'),
      lampGlow: Color.hex('#ffba59'),
      lampLight: 1.0,
      winLitAmt: 0.90,
      starAmt: 1.0
    }
  ];

  function lerpState(t) {
    const n = KEYFRAMES.length;
    const scaled = (((t % 1) + 1) % 1) * n;
    const i0 = Math.floor(scaled) % n;
    const i1 = (i0 + 1) % n;
    const frac = scaled - Math.floor(scaled);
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
    let buf = null;
    let lastQuantT = -1;
    let geo = null;

    const FAR_BUILDINGS = [
      { u0: 0.00, u1: 0.09, h: 0.46, crown: 'flat' },
      { u0: 0.08, u1: 0.17, h: 0.62, crown: 'step' },
      { u0: 0.16, u1: 0.25, h: 0.51, crown: 'flat' },
      { u0: 0.24, u1: 0.34, h: 0.68, crown: 'spire' },
      { u0: 0.33, u1: 0.42, h: 0.55, crown: 'slant' },
      { u0: 0.41, u1: 0.51, h: 0.64, crown: 'flat' },
      { u0: 0.50, u1: 0.60, h: 0.74, crown: 'step' },
      { u0: 0.59, u1: 0.68, h: 0.53, crown: 'flat' },
      { u0: 0.67, u1: 0.78, h: 0.68, crown: 'spire' },
      { u0: 0.77, u1: 0.87, h: 0.57, crown: 'flat' },
      { u0: 0.86, u1: 0.94, h: 0.64, crown: 'step' },
      { u0: 0.93, u1: 1.00, h: 0.50, crown: 'flat' }
    ];

    const NEAR_BUILDINGS = [
      { u0: 0.02, u1: 0.12, h: 0.56, style: 'grid', crown: 'watertower' },
      { u0: 0.13, u1: 0.25, h: 0.76, style: 'bands', crown: 'setback' },
      { u0: 0.26, u1: 0.36, h: 0.48, style: 'paired', crown: 'flat' },
      { u0: 0.37, u1: 0.49, h: 0.85, style: 'grid', crown: 'spire' },
      { u0: 0.50, u1: 0.59, h: 0.55, style: 'tall', crown: 'slant' },
      { u0: 0.60, u1: 0.73, h: 0.80, style: 'bands', crown: 'setback' },
      { u0: 0.74, u1: 0.84, h: 0.62, style: 'paired', crown: 'watertower' },
      { u0: 0.85, u1: 0.97, h: 0.71, style: 'grid', crown: 'step' }
    ];

    function buildStaticScene(cols, rows, pal) {
      if (!buf || buf.cols !== cols || buf.rows !== rows) {
        buf = new RgbBuffer(cols, rows);
      }

      const winX0 = Math.round(cols * 0.22);
      const winX1 = Math.round(cols * 0.81);
      const winY0 = Math.round(rows * 0.07);
      const winY1 = Math.round(rows * 0.66);
      const winW = winX1 - winX0;
      const winH = winY1 - winY0;
      const mullionX = Math.round((winX0 + winX1) * 0.5);
      const floorY = Math.round(rows * 0.84);

      const deskLampX = Math.round(cols * 0.91);
      const deskLampY = Math.round(rows * 0.50);
      const bedLampX = Math.round(cols * 0.05);
      const bedLampY = Math.round(rows * 0.54);

      // 1. Interior walls & floor with ambient corner shading, wood grain & lamp cones
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (x > winX0 && x < winX1 && y > winY0 && y < winY1) continue;
          if (y >= floorY) {
            const grain = Noise.value2(x * 0.22, y * 0.9, 11) * 0.25;
            const plank = y === floorY ? 0.12 : (y % 3 === 0 ? 0.22 : 0.58 + grain);
            // Warm window light patch on floor in front of window
            const inWinSpan = x >= winX0 && x <= winX1;
            const winPatch = inWinSpan ? Math.max(0, 1 - (y - floorY) / (rows - floorY)) * (1 - pal.starAmt * 0.7) : 0;
            const dDeskFloor = Math.max(0, 1 - Math.abs(x - deskLampX) / (cols * 0.18)) * pal.lampLight * 0.45;
            let col = Color.lerp(pal.floor, pal.floorLit, Math.min(1, plank * 0.48 + winPatch * 0.55));
            col = Color.lerp(col, pal.sunGlow, winPatch * 0.25 * (1 - pal.starAmt));
            col = Color.lerp(col, pal.lampGlow, dDeskFloor);
            buf.put(x, y, col, L_ROOM, MAT.WOOD);
          } else {
            // Directional desk-lamp cone (widens downward) + bedside lamp halo
            const dyLamp = y - deskLampY;
            const coneW = dyLamp > 0 ? 4 + dyLamp * 0.55 : 5;
            const dCone = dyLamp > -3 ? Math.hypot((x - deskLampX) / (coneW * 0.14), dyLamp * 0.45) : 99;
            const dDesk = Math.hypot((x - deskLampX) * 0.58, y - deskLampY);
            const dBed = Math.hypot((x - bedLampX) * 0.58, y - bedLampY);
            const lampW = Math.max(
              Math.max(0, 1 - dDesk / (rows * 0.48)),
              Math.max(0, 1 - dCone / (rows * 0.45)) * 1.15,
              Math.max(0, 1 - dBed / (rows * 0.34)) * 0.80
            ) * pal.lampLight;

            const dWin = Math.max(0, Math.min(Math.abs(x - winX0), Math.abs(x - winX1))) / (cols * 0.26);
            const sunW = Math.max(0, 1 - dWin) * (1 - pal.starAmt) * 0.62;
            const cornerAO = Math.min(1, y / (rows * 0.14)) * (1 - Math.abs(x - cols * 0.5) / cols * 0.45);

            let col = Color.lerp(Color.scale(pal.wall, 0.72 + cornerAO * 0.28), pal.wallLit, sunW);
            col = Color.lerp(col, pal.lampGlow, Math.min(0.75, lampW * 0.68));
            buf.put(x, y, col, L_ROOM, MAT.FABRIC);
          }
        }
      }

      // 2. Framed wall prints (left & right walls) + subtle drop shadow
      const drawFrame = (fx0, fy0, fx1, fy1) => {
        for (let y = fy0; y <= fy1 + 1; y++) {
          for (let x = fx0; x <= fx1 + 1; x++) {
            if (x > fx1 || y > fy1) {
              buf.blendStatic(x, y, Color.hex('#08080c'), 0.38, L_ROOM, MAT.FABRIC);
              continue;
            }
            const border = x === fx0 || x === fx1 || y === fy0 || y === fy1;
            const col = border ? pal.woodDark : (y < (fy0 + fy1) * 0.55 ? pal.skyMid : pal.bldgNear);
            buf.put(x, y, col, L_ROOM, border ? MAT.WOOD : MAT.SOLID);
          }
        }
      };
      drawFrame(Math.round(cols * 0.02), Math.round(rows * 0.16), Math.round(cols * 0.07), Math.round(rows * 0.34));
      drawFrame(Math.round(cols * 0.90), Math.round(rows * 0.14), Math.round(cols * 0.97), Math.round(rows * 0.32));

      // 3. Bookshelf + colourful books + trailing top vine
      const bsX0 = Math.round(cols * 0.08);
      const bsX1 = Math.round(cols * 0.19);
      const bsY0 = Math.round(rows * 0.14);
      const bsY1 = Math.round(rows * 0.58);
      const shelfStep = Math.max(4, Math.floor((bsY1 - bsY0) / 4));
      const bookCols = [
        Color.hex('#a84d46'), Color.hex('#49788c'), Color.hex('#b8924f'),
        Color.hex('#78557d'), Color.hex('#527d58'), Color.hex('#c2764c')
      ];
      for (let y = bsY0; y <= bsY1; y++) {
        const relY = y - bsY0;
        const isShelf = y === bsY0 || y === bsY1 || relY % shelfStep === 0;
        const rowInShelf = relY % shelfStep;
        for (let x = bsX0; x <= bsX1; x++) {
          if (x === bsX0 || x === bsX1 || isShelf) {
            const col = x === bsX0 || isShelf ? pal.woodLit : pal.woodDark;
            buf.put(x, y, Color.lerp(col, pal.wall, 0.25), L_ROOM, MAT.WOOD);
          } else {
            const colSeed = Noise.hash2(x, Math.floor(relY / shelfStep), 55);
            const bookH = colSeed > 0.72 ? 1 : colSeed > 0.35 ? 2 : 0;
            if (colSeed > 0.16 && rowInShelf >= bookH) {
              const bc = bookCols[((x * 7 + Math.floor(relY / shelfStep) * 3) % bookCols.length)];
              const shaded = Color.lerp(bc, pal.wall, pal.starAmt * 0.45);
              buf.put(x, y, shaded, L_ROOM, MAT.WOOD);
            } else {
              buf.put(x, y, Color.scale(pal.woodDark, 0.6), L_ROOM, MAT.WOOD);
            }
          }
        }
      }
      // Trailing plant atop bookshelf
      const vpX = bsX1 - 2, vpY = bsY0 - 1;
      for (let dy = -3; dy <= 5; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx * 0.7, dy * 0.5);
          if (d < 2.6 + Noise.hash2(vpX + dx, vpY + dy, 9) * 1.2 && (dy <= 1 || dx >= 0)) {
            const c = dy < 0 ? pal.plantLit : pal.plantDark;
            buf.put(vpX + dx, vpY + dy, c, L_ROOM, MAT.FOLIAGE);
          }
        }
      }

      // 4. Bed, pillows, textured duvet & bedside lamp (bottom-left)
      const bedX0 = Math.round(cols * 0.02);
      const bedX1 = Math.round(cols * 0.48);
      const bedTop = Math.round(rows * 0.69);
      const bedBot = Math.round(rows * 0.85);
      // Bedside lamp
      buf.put(bedLampX, bedLampY + 2, pal.woodDark, L_ROOM, MAT.WOOD);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dy === -1 && Math.abs(dx) === 2) continue;
          const col = pal.lampLight > 0.2 ? pal.lampGlow : pal.pillowLit;
          buf.put(bedLampX + dx, bedLampY + dy, col, L_ROOM, MAT.GLOW);
        }
      }
      // Headboard
      for (let y = bedTop - 5; y <= bedBot; y++) {
        buf.put(bedX0, y, pal.woodLit, L_ROOM, MAT.WOOD);
        buf.put(bedX0 + 1, y, pal.woodDark, L_ROOM, MAT.WOOD);
      }
      // Two plump pillows (catching bedside lamp & window light)
      const pilX1 = bedX0 + Math.max(10, Math.round((bedX1 - bedX0) * 0.28));
      for (let y = bedTop - 3; y <= bedTop + 1; y++) {
        for (let x = bedX0 + 2; x <= pilX1; x++) {
          if (y === bedTop - 3 && (x === bedX0 + 2 || x === pilX1)) continue;
          const vP = (y - (bedTop - 3)) / 4;
          let col = Color.lerp(pal.pillowLit, pal.pillowDark, vP * 0.8);
          col = Color.lerp(col, pal.lampGlow, pal.lampLight * 0.28 * (1 - vP));
          buf.put(x, y, col, L_ROOM, MAT.FABRIC);
        }
      }
      // Shaded rumpled duvet with natural draped folds + warm window sunbeam
      for (let y = bedTop + 1; y <= bedBot; y++) {
        for (let x = bedX0 + 2; x <= bedX1; x++) {
          if (y === bedTop + 1 && x <= pilX1) continue;
          if (y === bedBot) {
            buf.put(x, y, Color.scale(pal.bedDark, 0.55), L_ROOM, MAT.WOOD);
            continue;
          }
          const vB = (y - bedTop) / (bedBot - bedTop);
          const uB = (x - bedX0) / (bedX1 - bedX0);
          const foldN = Noise.fbm(x * 0.14, y * 0.28, 19);
          const fold = Math.sin(y * 0.72 + foldN * 3.2) * 0.18;
          const k = Math.max(0, Math.min(1, 0.80 - vB * 0.68 + fold));
          let col = Color.lerp(pal.bedDark, pal.bedLit, k);
          // Warm sunlight spilling across right/top side of bed from window
          const sunOnBed = Math.max(0, (uB - 0.25) * (1 - vB * 0.7)) * (1 - pal.starAmt);
          col = Color.lerp(col, pal.sunGlow, sunOnBed * 0.38);
          buf.put(x, y, col, L_ROOM, MAT.FABRIC);
        }
      }

      // 5. Window frame, sill, and draped curtains
      for (let y = winY0 - 1; y <= winY1 + 1; y++) {
        for (let x = winX0 - 1; x <= winX1 + 1; x++) {
          if (x > winX0 && x < winX1 && y > winY0 && y < winY1) continue;
          const isLit = y === winY1 + 1 || x === winX0 - 1 || y === winY0 - 1;
          buf.put(x, y, isLit ? pal.woodLit : pal.woodDark, L_CURTAIN, MAT.WOOD);
        }
      }
      for (let y = winY0 + 1; y < winY1; y++) {
        buf.put(mullionX, y, pal.woodDark, L_CURTAIN, MAT.WOOD);
      }
      // Draped curtains with tie-back waist
      const baseCW = Math.max(4, Math.round(winW * 0.08));
      for (let wy = 1; wy < winH; wy++) {
        const vW = wy / winH;
        const waist = Math.exp(-Math.pow((vW - 0.58) / 0.14, 2)) * 2.2;
        const cw = Math.max(2, Math.round(baseCW - waist));
        for (let wx = 1; wx <= cw; wx++) {
          const fold = 0.5 + 0.5 * Math.sin(wx * 1.4);
          const cL = Color.lerp(pal.curtainDark, pal.curtainLit, wx === cw ? 0.95 : fold * 0.75);
          buf.put(winX0 + wx, winY0 + wy, cL, L_CURTAIN, MAT.FABRIC);
          buf.put(winX1 - wx, winY0 + wy, cL, L_CURTAIN, MAT.FABRIC);
        }
      }

      // 6. Sill plants & small stack of books
      const drawSillPlant = (px) => {
        for (let dy = -2; dy <= 0; dy++) {
          const w = dy === -2 ? 2 : 1;
          for (let dx = -w; dx <= w; dx++) {
            buf.put(px + dx, winY1 - 1 + dy, pal.pot, L_CURTAIN, MAT.WOOD);
          }
        }
        for (let dy = -6; dy <= -3; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const d = Math.hypot(dx * 0.6, dy + 4.5);
            if (d < 2.2 + Noise.hash2(px + dx, dy, 13) * 0.9) {
              buf.put(px + dx, winY1 - 1 + dy, dy < -4 ? pal.plantLit : pal.plantDark, L_CURTAIN, MAT.FOLIAGE);
            }
          }
        }
      };
      drawSillPlant(Math.round(cols * 0.34));
      drawSillPlant(Math.round(cols * 0.65));

      // 7. Right-side Desk, Chair back, Monitor, Mug & Desk Lamp
      const dX0 = Math.round(cols * 0.56);
      const dX1 = Math.round(cols * 0.97);
      const dTop = Math.round(rows * 0.69);
      const dBot = Math.round(rows * 0.85);
      // Desk surface & contact shadow underneath
      for (let x = dX0; x <= dX1; x++) {
        const lampOnDesk = Math.max(0, 1 - Math.abs(x - deskLampX) / (cols * 0.16)) * pal.lampLight * 0.55;
        const topCol = Color.lerp(pal.woodLit, pal.lampGlow, lampOnDesk);
        buf.put(x, dTop, topCol, L_ROOM, MAT.WOOD);
        buf.put(x, dTop + 1, pal.woodDark, L_ROOM, MAT.WOOD);
        buf.blendStatic(x, dTop + 2, Color.hex('#08080c'), 0.42, L_ROOM, MAT.FABRIC);
      }
      for (let y = dTop + 2; y <= dBot; y++) {
        buf.put(dX0 + 1, y, pal.woodDark, L_ROOM, MAT.WOOD);
        buf.put(dX1 - 1, y, pal.woodDark, L_ROOM, MAT.WOOD);
      }
      // Chair back beside desk
      const chX0 = Math.round(cols * 0.57);
      const chX1 = Math.round(cols * 0.64);
      for (let y = dTop - 8; y <= dBot; y++) {
        for (let x = chX0; x <= chX1; x++) {
          if (y < dTop || x === chX0 || x === chX1) {
            buf.put(x, y, Color.scale(pal.woodDark, 0.85), L_ROOM, MAT.FABRIC);
          }
        }
      }
      // Monitor
      const mX0 = Math.round(cols * 0.68);
      const mX1 = Math.round(cols * 0.84);
      const mY0 = Math.round(rows * 0.50);
      const mY1 = dTop - 2;
      for (let y = mY0; y <= mY1; y++) {
        for (let x = mX0; x <= mX1; x++) {
          const border = x === mX0 || x === mX1 || y === mY0 || y === mY1;
          if (border) {
            buf.put(x, y, Color.scale(pal.bldgNear, 0.85), L_ROOM, MAT.SOLID);
          } else {
            const relY = y - mY0, relX = x - mX0;
            const lineLen = 4 + Math.floor(Noise.hash2(relY, 1, 61) * (mX1 - mX0 - 7));
            const isCode = relY % 2 === 1 && relX >= 2 && relX <= lineLen;
            buf.put(x, y, isCode ? pal.screen : Color.scale(pal.bldgNear, 0.65), L_ROOM, MAT.SOLID);
          }
        }
      }
      const mMid = Math.round((mX0 + mX1) * 0.5);
      buf.put(mMid, mY1 + 1, pal.woodDark, L_ROOM, MAT.SOLID);
      for (let x = mMid - 3; x <= mMid + 3; x++) buf.put(x, dTop - 1, pal.woodDark, L_ROOM, MAT.SOLID);
      // Mug
      const mugX = mX0 - 4;
      for (let y = dTop - 2; y <= dTop - 1; y++) {
        buf.put(mugX, y, pal.pillowLit, L_ROOM, MAT.SOLID);
        buf.put(mugX + 1, y, pal.pillowLit, L_ROOM, MAT.SOLID);
      }
      // Desk Lamp
      for (let x = deskLampX - 2; x <= deskLampX + 2; x++) buf.put(x, dTop - 1, pal.woodDark, L_ROOM, MAT.SOLID);
      for (let y = deskLampY + 2; y < dTop - 1; y++) buf.put(deskLampX + 1, y, pal.woodLit, L_ROOM, MAT.SOLID);
      for (let dx = -2; dx <= 1; dx++) buf.put(deskLampX + dx, deskLampY, pal.woodLit, L_ROOM, MAT.SOLID);
      for (let dx = -2; dx <= 0; dx++) {
        buf.put(deskLampX + dx, deskLampY + 1, pal.lampLight > 0.2 ? pal.lampGlow : pal.pillowLit, L_ROOM, MAT.GLOW);
      }

      // 8. Exterior Sky & Skyline inside window opening (layers 0..2)
      for (let wy = 1; wy < winH; wy++) {
        const vFromTop = wy / winH;
        const vFromBot = 1 - vFromTop;
        const skyCol = Color.mix3(pal.skyTop, pal.skyMid, pal.skyBot, vFromTop);
        for (let wx = 1; wx < winW; wx++) {
          const x = winX0 + wx;
          const y = winY0 + wy;
          if (buf.staticLayer[y * cols + x] >= L_CURTAIN) continue;

          const u = wx / winW;
          let placed = false;

          // Foreground skyscrapers
          for (let i = 0; i < NEAR_BUILDINGS.length; i++) {
            const b = NEAR_BUILDINGS[i];
            if (u < b.u0 || u > b.u1) continue;
            const bMid = (b.u0 + b.u1) * 0.5;
            const bHalf = (b.u1 - b.u0) * 0.5;
            const distC = Math.abs(u - bMid) / bHalf;
            let effH = b.h;
            if ((b.crown === 'setback' || b.crown === 'step') && distC > 0.55) effH -= 0.09;
            if (b.crown === 'slant') effH -= (u - b.u0) * 0.55;

            if (vFromBot <= effH) {
              const localX = wx - Math.round(b.u0 * winW);
              const isEdge = u - b.u0 < 0.008 || vFromBot > effH - 0.028;
              let winSlot = false;
              if (!isEdge) {
                if (b.style === 'bands') winSlot = wy % 2 === 1 && localX % 2 === 1;
                else if (b.style === 'paired') winSlot = wy % 3 !== 0 && (localX % 4 === 1 || localX % 4 === 2);
                else if (b.style === 'tall') winSlot = wy % 2 === 0 && localX % 3 === 1;
                else winSlot = wy % 2 === 1 && localX % 3 !== 0;
              }
              if (winSlot) {
                const floorSeed = Noise.hash2(i, Math.floor(wy / 2), 200);
                const cellSeed = Noise.hash2(wx, wy, 42 + i);
                const lit = (floorSeed * 0.42 + cellSeed * 0.58) < pal.winLitAmt;
                let litCol = pal.winLit;
                if (lit && pal.winLitAmt > 0.25) {
                  // Subtle warm cream / amber / occasional cool TV-blue window variation
                  litCol = cellSeed > 0.86
                    ? Color.lerp(pal.winLit, Color.hex('#9ec4e6'), 0.65)
                    : cellSeed < 0.22
                    ? Color.lerp(pal.winLit, Color.hex('#fff0c4'), 0.45)
                    : pal.winLit;
                }
                buf.put(x, y, lit ? litCol : pal.winDark, L_NEAR, lit ? MAT.WINDOW : MAT.BUILDING);
              } else {
                const roofFade = Math.max(0, 1 - (effH - vFromBot) / 0.45);
                const baseCol = isEdge ? pal.bldgNearLit : Color.lerp(pal.bldgNear, pal.bldgNearLit, roofFade * 0.32);
                buf.put(x, y, baseCol, L_NEAR, MAT.BUILDING);
              }
              placed = true;
              break;
            } else if (b.crown === 'spire' && distC < 0.08 && vFromBot <= b.h + 0.12) {
              buf.put(x, y, pal.bldgNearLit, L_NEAR, MAT.BUILDING);
              placed = true;
              break;
            } else if (b.crown === 'watertower' && distC < 0.34 && vFromBot <= b.h + 0.08) {
              buf.put(x, y, pal.bldgNearLit, L_NEAR, MAT.BUILDING);
              placed = true;
              break;
            }
          }
          if (placed) continue;

          // Far skyline
          for (let i = 0; i < FAR_BUILDINGS.length; i++) {
            const b = FAR_BUILDINGS[i];
            if (u < b.u0 || u > b.u1) continue;
            const bMid = (b.u0 + b.u1) * 0.5;
            let effH = b.h;
            if (b.crown === 'step' && Math.abs(u - bMid) > (b.u1 - b.u0) * 0.28) effH -= 0.07;
            if (b.crown === 'slant') effH -= (b.u1 - u) * 0.4;
            if (vFromBot <= effH) {
              const isTop = vFromBot > effH - 0.025;
              // Atmospheric horizon haze on distant skyline
              const haze = Math.max(0, 1 - vFromBot / 0.65) * 0.32;
              let fCol = isTop ? pal.bldgFarLit : pal.bldgFar;
              fCol = Color.lerp(fCol, pal.skyBot, haze);
              buf.put(x, y, fCol, L_FAR, MAT.BUILDING);
              placed = true;
              break;
            }
          }
          if (placed) continue;

          // Sky
          buf.put(x, y, skyCol, L_SKY, MAT.SKY);
        }
      }

      geo = { winX0, winX1, winY0, winY1, winW, winH };
    }

    const renderer = new AsciiRenderer(canvas, {
      targetCols: options.targetCols ?? 200,
      minCols: options.minCols ?? 84,
      maxCols: options.maxCols ?? 240,
      fps: options.fps ?? 15,
      bgColor: Color.hex('#0d0f17'),
      onResize(cols, rows) {
        lastQuantT = -1;
        const cycleT = ((options.timeOffset || 0) % CYCLE_SECONDS) / CYCLE_SECONDS;
        buildStaticScene(cols, rows, lerpState(cycleT));
      },
      onRender(r, dt, elapsed) {
        if (!buf || !geo) return;
        const cycleT = ((elapsed + (options.timeOffset || 0)) % CYCLE_SECONDS) / CYCLE_SECONDS;
        // Quantize state rebuilds to 120 smooth steps per cycle (~1.75s) for low CPU
        const quantT = Math.floor(cycleT * 120);
        const pal = lerpState(cycleT);
        if (quantT !== lastQuantT) {
          lastQuantT = quantT;
          buildStaticScene(r.cols, r.rows, pal);
        }

        buf.beginFrame();
        const { winX0, winY0, winW, winH } = geo;

        // Dynamic Sun / Moon & Sky Glow
        const sunProgress = cycleT / 0.58;
        const sunVisible = cycleT < 0.58;
        const sunX = winX0 + Math.round((0.14 + sunProgress * 0.72) * winW);
        const sunY = winY0 + Math.round((0.64 - Math.sin(sunProgress * Math.PI) * 0.46) * winH);

        const moonProgress = Math.max(0, (cycleT - 0.50) / 0.50);
        const moonVisible = cycleT >= 0.50;
        const moonX = winX0 + Math.round((0.32 + moonProgress * 0.56) * winW);
        const moonY = winY0 + Math.round((0.56 - Math.sin(moonProgress * Math.PI) * 0.38) * winH);

        const cloudShift = elapsed * 0.35;

        for (let wy = 1; wy < winH; wy++) {
          for (let wx = 1; wx < winW; wx++) {
            const x = winX0 + wx;
            const y = winY0 + wy;
            const idx = y * r.cols + x;
            if (buf.layer[idx] !== L_SKY) continue;

            if (sunVisible) {
              const dS = Math.hypot((x - sunX) * 0.62, y - sunY);
              if (dS < 3.4) {
                buf.add(x, y, pal.sunCore, 1, L_SKY, MAT.GLOW);
                continue;
              } else if (dS < 14) {
                buf.add(x, y, pal.sunGlow, (1 - dS / 14) * 0.65, L_SKY, MAT.SKY);
              }
            }
            if (moonVisible) {
              const dM = Math.hypot((x - moonX) * 0.62, y - moonY);
              if (dM < 2.2) {
                buf.add(x, y, pal.moon, 1, L_SKY, MAT.GLOW);
                continue;
              } else if (dM < 7.5 && pal.starAmt > 0.2) {
                buf.add(x, y, pal.star, (1 - dM / 7.5) * 0.35 * pal.starAmt, L_SKY, MAT.SKY);
              }
            }

            if (wy < winH * 0.58) {
              const cN = Noise.fbm((wx + cloudShift) * 0.075, wy * 0.22, 303);
              if (cN > 0.58) {
                const cT = Math.min(1, (cN - 0.58) / 0.34);
                const alpha = Math.min(0.82, cT * 1.25);
                buf.add(x, y, Color.lerp(pal.cloudDark, pal.cloudLit, cT), alpha, L_SKY, MAT.CLOUD);
              }
            }

            if (pal.starAmt > 0.08 && Noise.hash2(wx, wy, 777) > 0.986) {
              const tw = 0.6 + 0.4 * Math.sin(elapsed * 1.7 + wx + wy);
              buf.add(x, y, pal.star, pal.starAmt * tw, L_SKY, MAT.GLOW);
            }
          }
        }

        // Subtle diagonal glass reflection sheen across upper window panes
        for (let wy = 2; wy < Math.round(winH * 0.38); wy++) {
          for (let wx = 2; wx < Math.round(winW * 0.28); wx++) {
            const diag = Math.abs(wx - wy * 1.4);
            if (diag < 2.2) {
              buf.add(winX0 + wx, winY0 + wy, pal.sunGlow, 0.09, L_NEAR);
            }
          }
        }

        buf.renderTo(r, { ditherStrength: 10, glyphContrast: 0.16 });
      }
    });

    return renderer;
  }

  global.LivingASCII.createCityScene = createCityScene;
})(window);
