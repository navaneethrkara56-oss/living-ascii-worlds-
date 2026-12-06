/**
 * Living ASCII Worlds — Scene One: The City Window
 * Pure procedural RGB + Depth + Halftone artwork with a continuous 120s cycle:
 * 0-30s Morning -> 30-60s Noon -> 60-90s Evening -> 90-120s Night.
 */
(function (global) {
  'use strict';

  const { Color, Noise, MAT, RgbBuffer, AsciiRenderer } = global.LivingASCII;

  const CYCLE_SECONDS = 120;

  // Depth layers
  const L_SKY = 0;
  const L_FAR = 1;
  const L_NEAR = 2;
  const L_CURTAIN = 3;
  const L_ROOM = 4;

  const KEYFRAMES = [
    // 0: MORNING (0-30s) — warm peach & gold sunrise, long warm shadows, brightening room
    {
      skyTop: Color.hex('#5f7aa8'),
      skyMid: Color.hex('#db8c70'),
      skyBot: Color.hex('#ffd48c'),
      sunCore: Color.hex('#fff7d6'),
      sunGlow: Color.hex('#ffc773'),
      moon: Color.hex('#5f7aa8'),
      star: Color.hex('#5f7aa8'),
      cloudDark: Color.hex('#d49a85'),
      cloudLit: Color.hex('#ffebd1'),
      bldgFar: Color.hex('#645e7d'),
      bldgFarLit: Color.hex('#998294'),
      bldgNear: Color.hex('#292940'),
      bldgNearLit: Color.hex('#61546e'),
      winDark: Color.hex('#495373'),
      winLit: Color.hex('#ffe0a6'),
      wall: Color.hex('#423338'),
      wallLit: Color.hex('#966d59'),
      floor: Color.hex('#332520'),
      floorLit: Color.hex('#7d5942'),
      woodDark: Color.hex('#473026'),
      woodLit: Color.hex('#966b50'),
      curtainDark: Color.hex('#5e454a'),
      curtainLit: Color.hex('#cf9482'),
      bedDark: Color.hex('#45516e'),
      bedLit: Color.hex('#9caac9'),
      pillowDark: Color.hex('#9e8b84'),
      pillowLit: Color.hex('#f2e2d3'),
      plantDark: Color.hex('#2e5c38'),
      plantLit: Color.hex('#82bf70'),
      pot: Color.hex('#b06246'),
      screen: Color.hex('#668fb3'),
      lampGlow: Color.hex('#ffd68a'),
      lampLight: 0.08,
      winLitAmt: 0.05,
      starAmt: 0.0,
      hazeAmt: 0.35,
      sunShaft: 0.55
    },
    // 1: NOON (30-60s) — crisp pale-blue sky, strong daylight, short sharp shadows
    {
      skyTop: Color.hex('#3b76b5'),
      skyMid: Color.hex('#7eb0de'),
      skyBot: Color.hex('#d4e9fa'),
      sunCore: Color.hex('#ffffff'),
      sunGlow: Color.hex('#e6f2fc'),
      moon: Color.hex('#3b76b5'),
      star: Color.hex('#3b76b5'),
      cloudDark: Color.hex('#c7dbe8'),
      cloudLit: Color.hex('#ffffff'),
      bldgFar: Color.hex('#69809c'),
      bldgFarLit: Color.hex('#98aec7'),
      bldgNear: Color.hex('#364559'),
      bldgNearLit: Color.hex('#677b96'),
      winDark: Color.hex('#597391'),
      winLit: Color.hex('#a0bad9'),
      wall: Color.hex('#454d59'),
      wallLit: Color.hex('#7f899c'),
      floor: Color.hex('#332b26'),
      floorLit: Color.hex('#6e5e52'),
      woodDark: Color.hex('#4f3b30'),
      woodLit: Color.hex('#947460'),
      curtainDark: Color.hex('#5c6678'),
      curtainLit: Color.hex('#aebbd1'),
      bedDark: Color.hex('#485b78'),
      bedLit: Color.hex('#8da5c7'),
      pillowDark: Color.hex('#9ca3b0'),
      pillowLit: Color.hex('#eaf0f7'),
      plantDark: Color.hex('#2d6338'),
      plantLit: Color.hex('#70bd6c'),
      pot: Color.hex('#b5694e'),
      screen: Color.hex('#739dc2'),
      lampGlow: Color.hex('#8290a8'),
      lampLight: 0.0,
      winLitAmt: 0.02,
      starAmt: 0.0,
      hazeAmt: 0.18,
      sunShaft: 0.25
    },
    // 2: EVENING (60-90s) — orange, coral & purple sunset, progressive lights, haze
    {
      skyTop: Color.hex('#2b1d4d'),
      skyMid: Color.hex('#ba435a'),
      skyBot: Color.hex('#ff8547'),
      sunCore: Color.hex('#ffe39e'),
      sunGlow: Color.hex('#ff8747'),
      moon: Color.hex('#cbd3e8'),
      star: Color.hex('#a3aec9'),
      cloudDark: Color.hex('#913e58'),
      cloudLit: Color.hex('#ff9966'),
      bldgFar: Color.hex('#3c254a'),
      bldgFarLit: Color.hex('#75425e'),
      bldgNear: Color.hex('#171324'),
      bldgNearLit: Color.hex('#4a2d42'),
      winDark: Color.hex('#27233b'),
      winLit: Color.hex('#ffc75c'),
      wall: Color.hex('#241a26'),
      wallLit: Color.hex('#6e3f40'),
      floor: Color.hex('#1c1417'),
      floorLit: Color.hex('#54342e'),
      woodDark: Color.hex('#2e1d1c'),
      woodLit: Color.hex('#734639'),
      curtainDark: Color.hex('#402736'),
      curtainLit: Color.hex('#b05c54'),
      bedDark: Color.hex('#2e2d47'),
      bedLit: Color.hex('#78607a'),
      pillowDark: Color.hex('#664d57'),
      pillowLit: Color.hex('#c4897e'),
      plantDark: Color.hex('#1f3d2a'),
      plantLit: Color.hex('#578a52'),
      pot: Color.hex('#8a4636'),
      screen: Color.hex('#5985ab'),
      lampGlow: Color.hex('#ffb352'),
      lampLight: 0.70,
      winLitAmt: 0.58,
      starAmt: 0.42,
      hazeAmt: 0.45,
      sunShaft: 0.65
    },
    // 3: NIGHT (90-120s) — deep indigo sky, stars, moon, glowing skyline & warm desk lamp
    {
      skyTop: Color.hex('#090d1c'),
      skyMid: Color.hex('#111b38'),
      skyBot: Color.hex('#1d2c52'),
      sunCore: Color.hex('#090d1c'),
      sunGlow: Color.hex('#111b38'),
      moon: Color.hex('#f7f0d4'),
      star: Color.hex('#c2d4fa'),
      cloudDark: Color.hex('#17213d'),
      cloudLit: Color.hex('#31436e'),
      bldgFar: Color.hex('#13192b'),
      bldgFarLit: Color.hex('#26324f'),
      bldgNear: Color.hex('#090b14'),
      bldgNearLit: Color.hex('#1d253b'),
      winDark: Color.hex('#121829'),
      winLit: Color.hex('#ffd26b'),
      wall: Color.hex('#0e101a'),
      wallLit: Color.hex('#1c2133'),
      floor: Color.hex('#0b0c14'),
      floorLit: Color.hex('#1c1a26'),
      woodDark: Color.hex('#171217'),
      woodLit: Color.hex('#382926'),
      curtainDark: Color.hex('#151929'),
      curtainLit: Color.hex('#2f3954'),
      bedDark: Color.hex('#141829'),
      bedLit: Color.hex('#2a3454'),
      pillowDark: Color.hex('#292e40'),
      pillowLit: Color.hex('#515975'),
      plantDark: Color.hex('#12241b'),
      plantLit: Color.hex('#2b4f37'),
      pot: Color.hex('#4a2b24'),
      screen: Color.hex('#5fa4d6'),
      lampGlow: Color.hex('#ffba59'),
      lampLight: 1.0,
      winLitAmt: 0.90,
      starAmt: 1.0,
      hazeAmt: 0.22,
      sunShaft: 0.0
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
    pal.hazeAmt = a.hazeAmt + (b.hazeAmt - a.hazeAmt) * s;
    pal.sunShaft = a.sunShaft + (b.sunShaft - a.sunShaft) * s;
    return pal;
  }

  function createCityScene(canvas, options = {}) {
    let buf = null;
    let lastQuantT = -1;
    let geo = null;

    const FAR_BUILDINGS = [
      { u0: 0.00, u1: 0.08, h: 0.45, crown: 'flat' },
      { u0: 0.07, u1: 0.16, h: 0.62, crown: 'step' },
      { u0: 0.15, u1: 0.23, h: 0.50, crown: 'flat' },
      { u0: 0.22, u1: 0.32, h: 0.68, crown: 'spire' },
      { u0: 0.31, u1: 0.40, h: 0.55, crown: 'slant' },
      { u0: 0.39, u1: 0.49, h: 0.64, crown: 'flat' },
      { u0: 0.48, u1: 0.58, h: 0.74, crown: 'step' },
      { u0: 0.57, u1: 0.66, h: 0.53, crown: 'flat' },
      { u0: 0.65, u1: 0.76, h: 0.68, crown: 'spire' },
      { u0: 0.75, u1: 0.85, h: 0.57, crown: 'flat' },
      { u0: 0.84, u1: 0.93, h: 0.64, crown: 'step' },
      { u0: 0.92, u1: 1.00, h: 0.50, crown: 'flat' }
    ];

    const NEAR_BUILDINGS = [
      { u0: 0.02, u1: 0.12, h: 0.56, style: 'grid', crown: 'watertower' },
      { u0: 0.13, u1: 0.25, h: 0.77, style: 'bands', crown: 'setback' },
      { u0: 0.26, u1: 0.36, h: 0.48, style: 'paired', crown: 'flat' },
      { u0: 0.37, u1: 0.49, h: 0.85, style: 'grid', crown: 'spire' },
      { u0: 0.50, u1: 0.59, h: 0.55, style: 'tall', crown: 'slant' },
      { u0: 0.60, u1: 0.73, h: 0.80, style: 'bands', crown: 'setback' },
      { u0: 0.74, u1: 0.84, h: 0.62, style: 'paired', crown: 'watertower' },
      { u0: 0.85, u1: 0.97, h: 0.71, style: 'grid', crown: 'step' }
    ];

    // Pre-allocated dust motes & distant birds
    const MOTES = Array.from({ length: 18 }, (_, i) => ({
      u: Noise.hash2(i, 1, 801),
      v: Noise.hash2(i, 2, 801),
      speed: 0.02 + Noise.hash2(i, 3, 801) * 0.025,
      phase: Noise.hash2(i, 4, 801) * 6.28
    }));

    function buildStaticScene(cols, rows, pal, cycleT) {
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

      // Sun horizontal bias shifts shadows from long-right (morning) to center (noon) to long-left (evening)
      const sunBias = (cycleT < 0.58 ? (cycleT / 0.58 - 0.5) * 2.0 : 0.6);

      // 1. Interior walls & floor with dynamic sunbeam angle, wood grain, and lamp cones
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (x > winX0 && x < winX1 && y > winY0 && y < winY1) continue;
          if (y >= floorY) {
            const grain = Noise.value2(x * 0.22, y * 0.9, 11) * 0.25;
            const plank = y === floorY ? 0.12 : (y % 3 === 0 ? 0.22 : 0.58 + grain);
            // Sunbeam on floor shifts with sun angle
            const beamShift = sunBias * cols * 0.08;
            const inBeam = x >= winX0 + beamShift && x <= winX1 + beamShift;
            const winPatch = inBeam ? Math.max(0, 1 - (y - floorY) / (rows - floorY)) * pal.sunShaft : 0;
            const dDeskFloor = Math.max(0, 1 - Math.abs(x - deskLampX) / (cols * 0.18)) * pal.lampLight * 0.48;
            let col = Color.lerp(pal.floor, pal.floorLit, Math.min(1, plank * 0.45 + winPatch * 0.65));
            col = Color.lerp(col, pal.sunGlow, winPatch * 0.28);
            col = Color.lerp(col, pal.lampGlow, dDeskFloor);
            buf.put(x, y, col, L_ROOM, MAT.WOOD);
          } else {
            const dyLamp = y - deskLampY;
            const coneW = dyLamp > 0 ? 4 + dyLamp * 0.58 : 5;
            const dCone = dyLamp > -3 ? Math.hypot((x - deskLampX) / (coneW * 0.14), dyLamp * 0.44) : 99;
            const dDesk = Math.hypot((x - deskLampX) * 0.58, y - deskLampY);
            const dBed = Math.hypot((x - bedLampX) * 0.58, y - bedLampY);
            const lampW = Math.max(
              Math.max(0, 1 - dDesk / (rows * 0.48)),
              Math.max(0, 1 - dCone / (rows * 0.46)) * 1.18,
              Math.max(0, 1 - dBed / (rows * 0.34)) * 0.82
            ) * pal.lampLight;

            const dWin = Math.max(0, Math.min(Math.abs(x - winX0), Math.abs(x - winX1))) / (cols * 0.26);
            const sunW = Math.max(0, 1 - dWin) * (1 - pal.starAmt) * 0.62;
            const cornerAO = Math.min(1, y / (rows * 0.14)) * (1 - (Math.abs(x - cols * 0.5) / cols) * 0.45);

            let col = Color.lerp(Color.scale(pal.wall, 0.72 + cornerAO * 0.28), pal.wallLit, sunW);
            col = Color.lerp(col, pal.lampGlow, Math.min(0.76, lampW * 0.68));
            buf.put(x, y, col, L_ROOM, MAT.FABRIC);
          }
        }
      }

      // 2. Framed wall prints + bevelled frames & drop shadows
      const drawFrame = (fx0, fy0, fx1, fy1) => {
        for (let y = fy0; y <= fy1 + 1; y++) {
          for (let x = fx0; x <= fx1 + 1; x++) {
            if (x > fx1 || y > fy1) {
              buf.blendStatic(x, y, Color.hex('#06070a'), 0.42, L_ROOM, MAT.FABRIC);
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

      // 3. Bookshelf + colourful varied books + trailing top vine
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
            buf.put(x, y, Color.lerp(col, pal.wall, 0.22), L_ROOM, MAT.WOOD);
          } else {
            const colSeed = Noise.hash2(x, Math.floor(relY / shelfStep), 55);
            const bookH = colSeed > 0.72 ? 1 : colSeed > 0.35 ? 2 : 0;
            if (colSeed > 0.16 && rowInShelf >= bookH) {
              const bc = bookCols[((x * 7 + Math.floor(relY / shelfStep) * 3) % bookCols.length)];
              const shaded = Color.lerp(bc, pal.wall, pal.starAmt * 0.45);
              buf.put(x, y, shaded, L_ROOM, MAT.WOOD);
            } else {
              buf.put(x, y, Color.scale(pal.woodDark, 0.55), L_ROOM, MAT.WOOD);
            }
          }
        }
      }
      const vpX = bsX1 - 2, vpY = bsY0 - 1;
      for (let dy = -3; dy <= 6; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx * 0.7, dy * 0.48);
          if (d < 2.7 + Noise.hash2(vpX + dx, vpY + dy, 9) * 1.2 && (dy <= 1 || dx >= 0)) {
            const c = dy < 0 ? pal.plantLit : pal.plantDark;
            buf.put(vpX + dx, vpY + dy, c, L_ROOM, MAT.FOLIAGE);
          }
        }
      }

      // 4. Bed, pillows, draped duvet & bedside lamp
      const bedX0 = Math.round(cols * 0.02);
      const bedX1 = Math.round(cols * 0.48);
      const bedTop = Math.round(rows * 0.69);
      const bedBot = Math.round(rows * 0.85);
      buf.put(bedLampX, bedLampY + 2, pal.woodDark, L_ROOM, MAT.WOOD);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          if (dy === -1 && Math.abs(dx) === 2) continue;
          const col = pal.lampLight > 0.2 ? pal.lampGlow : pal.pillowLit;
          buf.put(bedLampX + dx, bedLampY + dy, col, L_ROOM, MAT.GLOW);
        }
      }
      for (let y = bedTop - 5; y <= bedBot; y++) {
        buf.put(bedX0, y, pal.woodLit, L_ROOM, MAT.WOOD);
        buf.put(bedX0 + 1, y, pal.woodDark, L_ROOM, MAT.WOOD);
      }
      const pilX1 = bedX0 + Math.max(10, Math.round((bedX1 - bedX0) * 0.28));
      for (let y = bedTop - 3; y <= bedTop + 1; y++) {
        for (let x = bedX0 + 2; x <= pilX1; x++) {
          if (y === bedTop - 3 && (x === bedX0 + 2 || x === pilX1)) continue;
          const vP = (y - (bedTop - 3)) / 4;
          let col = Color.lerp(pal.pillowLit, pal.pillowDark, vP * 0.8);
          col = Color.lerp(col, pal.lampGlow, pal.lampLight * 0.30 * (1 - vP));
          buf.put(x, y, col, L_ROOM, MAT.FABRIC);
        }
      }
      for (let y = bedTop + 1; y <= bedBot; y++) {
        for (let x = bedX0 + 2; x <= bedX1; x++) {
          if (y === bedTop + 1 && x <= pilX1) continue;
          if (y === bedBot) {
            buf.put(x, y, Color.scale(pal.bedDark, 0.52), L_ROOM, MAT.WOOD);
            continue;
          }
          const vB = (y - bedTop) / (bedBot - bedTop);
          const uB = (x - bedX0) / (bedX1 - bedX0);
          const foldN = Noise.fbm(x * 0.14, y * 0.28, 19);
          const fold = Math.sin(y * 0.72 + foldN * 3.2) * 0.18;
          const k = Math.max(0, Math.min(1, 0.80 - vB * 0.68 + fold));
          let col = Color.lerp(pal.bedDark, pal.bedLit, k);
          const sunOnBed = Math.max(0, (uB - 0.25) * (1 - vB * 0.7)) * pal.sunShaft;
          col = Color.lerp(col, pal.sunGlow, sunOnBed * 0.42);
          buf.put(x, y, col, L_ROOM, MAT.FABRIC);
        }
      }

      // 5. Window frame, sill, and draped curtains with tie-back waist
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

      // 6. Sill plants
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

      // 7. Desk, Chair, PC Tower, Monitor, Mug & Desk Lamp
      const dX0 = Math.round(cols * 0.56);
      const dX1 = Math.round(cols * 0.97);
      const dTop = Math.round(rows * 0.69);
      const dBot = Math.round(rows * 0.85);
      for (let x = dX0; x <= dX1; x++) {
        const lampOnDesk = Math.max(0, 1 - Math.abs(x - deskLampX) / (cols * 0.16)) * pal.lampLight * 0.58;
        const topCol = Color.lerp(pal.woodLit, pal.lampGlow, lampOnDesk);
        buf.put(x, dTop, topCol, L_ROOM, MAT.WOOD);
        buf.put(x, dTop + 1, pal.woodDark, L_ROOM, MAT.WOOD);
        buf.blendStatic(x, dTop + 2, Color.hex('#07080c'), 0.45, L_ROOM, MAT.FABRIC);
      }
      for (let y = dTop + 2; y <= dBot; y++) {
        buf.put(dX0 + 1, y, pal.woodDark, L_ROOM, MAT.WOOD);
        buf.put(dX1 - 1, y, pal.woodDark, L_ROOM, MAT.WOOD);
      }
      // Chair back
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
            buf.put(x, y, isCode ? pal.screen : Color.scale(pal.bldgNear, 0.62), L_ROOM, MAT.SOLID);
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

      // 8. Exterior Sky & Layered City Skyline (layers 0..2)
      const windowCells = [];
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

          // Near skyscrapers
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
                const thresh = floorSeed * 0.42 + cellSeed * 0.58;
                buf.put(x, y, pal.winDark, L_NEAR, MAT.BUILDING);
                windowCells.push({ x, y, thresh, cellSeed, isNear: true });
              } else {
                const roofFade = Math.max(0, 1 - (effH - vFromBot) / 0.45);
                const baseCol = isEdge ? pal.bldgNearLit : Color.lerp(pal.bldgNear, pal.bldgNearLit, roofFade * 0.34);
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

          // Far skyline with atmospheric horizon haze
          for (let i = 0; i < FAR_BUILDINGS.length; i++) {
            const b = FAR_BUILDINGS[i];
            if (u < b.u0 || u > b.u1) continue;
            const bMid = (b.u0 + b.u1) * 0.5;
            let effH = b.h;
            if (b.crown === 'step' && Math.abs(u - bMid) > (b.u1 - b.u0) * 0.28) effH -= 0.07;
            if (b.crown === 'slant') effH -= (b.u1 - u) * 0.4;
            if (vFromBot <= effH) {
              const isTop = vFromBot > effH - 0.025;
              const haze = Math.max(0, 1 - vFromBot / 0.65) * pal.hazeAmt;
              let fCol = isTop ? pal.bldgFarLit : pal.bldgFar;
              fCol = Color.lerp(fCol, pal.skyBot, haze);
              buf.put(x, y, fCol, L_FAR, MAT.BUILDING);
              placed = true;
              break;
            }
          }
          if (placed) continue;

          buf.put(x, y, skyCol, L_SKY, MAT.SKY);
        }
      }

      geo = { winX0, winX1, winY0, winY1, winW, winH, floorY, windowCells };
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
        buildStaticScene(cols, rows, lerpState(cycleT), cycleT);
      },
      onRender(r, dt, elapsed) {
        if (!buf || !geo) return;
        const speed = options.speed ?? 1;
        const cycleT = (((elapsed * speed) + (options.timeOffset || 0)) % CYCLE_SECONDS) / CYCLE_SECONDS;
        const quantT = Math.floor(cycleT * 120);
        const pal = lerpState(cycleT);
        if (quantT !== lastQuantT) {
          lastQuantT = quantT;
          buildStaticScene(r.cols, r.rows, pal, cycleT);
        }

        buf.beginFrame();
        const { winX0, winY0, winW, winH, floorY, windowCells } = geo;

        // 1. Dynamic Sun / Moon, 2-layer drifting clouds, & twinkling stars
        const sunProgress = cycleT / 0.58;
        const sunVisible = cycleT < 0.58;
        const sunX = winX0 + Math.round((0.14 + sunProgress * 0.72) * winW);
        const sunY = winY0 + Math.round((0.64 - Math.sin(sunProgress * Math.PI) * 0.46) * winH);

        const moonProgress = Math.max(0, (cycleT - 0.50) / 0.50);
        const moonVisible = cycleT >= 0.50;
        const moonX = winX0 + Math.round((0.32 + moonProgress * 0.56) * winW);
        const moonY = winY0 + Math.round((0.56 - Math.sin(moonProgress * Math.PI) * 0.38) * winH);

        const farCloudShift = elapsed * 0.25 * speed;
        const nearCloudShift = elapsed * 0.55 * speed;

        for (let wy = 1; wy < winH; wy++) {
          for (let wx = 1; wx < winW; wx++) {
            const x = winX0 + wx;
            const y = winY0 + wy;
            if (buf.layer[y * r.cols + x] !== L_SKY) continue;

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

            if (wy < winH * 0.60) {
              const cFar = Noise.fbm((wx + farCloudShift) * 0.065, wy * 0.20, 303);
              const cNear = Noise.fbm((wx + nearCloudShift) * 0.095, wy * 0.26, 409);
              const cMax = Math.max(cFar, cNear * 0.96);
              if (cMax > 0.58) {
                const cT = Math.min(1, (cMax - 0.58) / 0.34);
                buf.add(x, y, Color.lerp(pal.cloudDark, pal.cloudLit, cT), Math.min(0.84, cT * 1.3), L_SKY, MAT.CLOUD);
              }
            }

            if (pal.starAmt > 0.08 && Noise.hash2(wx, wy, 777) > 0.986) {
              const tw = 0.55 + 0.45 * Math.sin(elapsed * 1.9 + wx * 0.7 + wy * 1.3);
              buf.add(x, y, pal.star, pal.starAmt * tw, L_SKY, MAT.GLOW);
            }
          }
        }

        // 2. Occasional distant birds gliding across the skyline (day/evening)
        if (pal.starAmt < 0.5) {
          for (let b = 0; b < 2; b++) {
            const bProg = ((elapsed * 0.045 * speed + b * 0.48) % 1.4) - 0.2;
            if (bProg >= 0 && bProg <= 1) {
              const bx = winX0 + Math.round(bProg * winW);
              const by = winY0 + Math.round(winH * (0.24 + b * 0.11) + Math.sin(elapsed * 2.5 + b) * 1.2);
              const flap = Math.sin(elapsed * 6.5 + b * 2) > 0 ? -1 : 1;
              if (bx > winX0 + 2 && bx < winX0 + winW - 2) {
                buf.add(bx, by, pal.bldgFar, 0.9, L_FAR, MAT.SOLID);
                buf.add(bx - 1, by + flap, pal.bldgFar, 0.85, L_FAR, MAT.SOLID);
                buf.add(bx + 1, by + flap, pal.bldgFar, 0.85, L_FAR, MAT.SOLID);
              }
            }
          }
        }

        // 3. Progressive + occasional dynamic building window lights at night
        const nightPhase = Math.floor(elapsed * 0.22);
        for (let i = 0; i < windowCells.length; i++) {
          const wc = windowCells[i];
          // Occasional deterministic window toggle at night
          const toggle = pal.winLitAmt > 0.7 && wc.cellSeed > 0.72 && wc.cellSeed < 0.84
            ? (Noise.hash2(wc.x, nightPhase, 991) > 0.45 ? 0.25 : -0.25)
            : 0;
          if (wc.thresh + toggle < pal.winLitAmt) {
            let litCol = pal.winLit;
            if (pal.winLitAmt > 0.25) {
              litCol = wc.cellSeed > 0.86
                ? Color.lerp(pal.winLit, Color.hex('#9ec4e6'), 0.65)
                : wc.cellSeed < 0.22
                ? Color.lerp(pal.winLit, Color.hex('#fff0c4'), 0.45)
                : pal.winLit;
            }
            buf.add(wc.x, wc.y, litCol, 1, L_NEAR, MAT.WINDOW);
          }
        }

        // 4. Subtle diagonal window glass reflection sheen
        for (let wy = 2; wy < Math.round(winH * 0.38); wy++) {
          for (let wx = 2; wx < Math.round(winW * 0.28); wx++) {
            if (Math.abs(wx - wy * 1.4) < 2.2) {
              buf.add(winX0 + wx, winY0 + wy, pal.sunGlow, 0.09, L_NEAR);
            }
          }
        }

        // 5. Subtle drifting dust motes in sunlit bedroom air
        if (pal.sunShaft > 0.15) {
          for (let i = 0; i < MOTES.length; i++) {
            const m = MOTES[i];
            const mx = winX0 + Math.round(((m.u + Math.sin(elapsed * 0.4 + m.phase) * 0.04 + 1) % 1) * winW);
            const my = Math.round((winY0 + winH * 0.4) + ((m.v + elapsed * m.speed * 0.25) % 1) * (floorY - winY0));
            if (my < floorY) {
              buf.add(mx, my, pal.sunCore, pal.sunShaft * 0.35, L_ROOM, MAT.GLOW);
            }
          }
        }

        buf.renderTo(r, { ditherStrength: 12, glyphContrast: 0.18 });
      }
    });

    return renderer;
  }

  global.LivingASCII.createCityScene = createCityScene;
})(window);
