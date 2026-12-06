/**
 * Living ASCII Worlds — Scene One: The City Window (V2)
 * Richly detailed procedural RGB + Depth + Halftone artwork with a continuous 120s cycle:
 * 0-30s Morning -> 30-60s Noon -> 60-90s Evening -> 90-120s Night.
 * Supports clear / cloudy (default) / rain weather and fast observable animations.
 */
(function (global) {
  'use strict';

  const { Color, Noise, MAT, RgbBuffer, AsciiRenderer } = global.LivingASCII;

  const CYCLE_SECONDS = 120;

  // Depth layers
  const L_SKY = 0;
  const L_FAR = 1;
  const L_MID = 2;
  const L_NEAR = 3;
  const L_CURTAIN = 4;
  const L_ROOM = 5;

  const KEYFRAMES = [
    // 0: MORNING (0-30s) — peach & gold sunrise, long warm shadows
    {
      skyTop: Color.hex('#5c7ba8'),
      skyMid: Color.hex('#e08d6e'),
      skyBot: Color.hex('#ffd88f'),
      sunCore: Color.hex('#fff9db'),
      sunGlow: Color.hex('#ffc870'),
      moon: Color.hex('#5c7ba8'),
      star: Color.hex('#5c7ba8'),
      cloudDark: Color.hex('#d69882'),
      cloudLit: Color.hex('#ffeed6'),
      bldgFar: Color.hex('#6b6382'),
      bldgFarLit: Color.hex('#a38896'),
      bldgMid: Color.hex('#45435e'),
      bldgMidLit: Color.hex('#786a82'),
      bldgNear: Color.hex('#27273d'),
      bldgNearLit: Color.hex('#635470'),
      winDark: Color.hex('#485273'),
      winLit: Color.hex('#ffe2ab'),
      wall: Color.hex('#423338'),
      wallLit: Color.hex('#996e59'),
      floor: Color.hex('#332520'),
      floorLit: Color.hex('#825c44'),
      woodDark: Color.hex('#473026'),
      woodLit: Color.hex('#996d52'),
      curtainDark: Color.hex('#5e454a'),
      curtainLit: Color.hex('#d49783'),
      bedDark: Color.hex('#45516e'),
      bedLit: Color.hex('#a0aecf'),
      throwDark: Color.hex('#78523d'),
      throwLit: Color.hex('#c98f69'),
      pillowDark: Color.hex('#9e8b84'),
      pillowLit: Color.hex('#f5e5d5'),
      plantDark: Color.hex('#2e5c38'),
      plantLit: Color.hex('#85c472'),
      pot: Color.hex('#b36346'),
      screen: Color.hex('#6892b8'),
      lampGlow: Color.hex('#ffd88c'),
      lampLight: 0.08,
      winLitAmt: 0.06,
      starAmt: 0.0,
      hazeAmt: 0.36,
      sunShaft: 0.60
    },
    // 1: NOON (30-60s) — bright blue sky, strong daylight, sharper shadows
    {
      skyTop: Color.hex('#3674b5'),
      skyMid: Color.hex('#7cb0e0'),
      skyBot: Color.hex('#d9edfc'),
      sunCore: Color.hex('#ffffff'),
      sunGlow: Color.hex('#e8f4fc'),
      moon: Color.hex('#3674b5'),
      star: Color.hex('#3674b5'),
      cloudDark: Color.hex('#c4d9e8'),
      cloudLit: Color.hex('#ffffff'),
      bldgFar: Color.hex('#6d85a3'),
      bldgFarLit: Color.hex('#9eb4cf'),
      bldgMid: Color.hex('#4b5d75'),
      bldgMidLit: Color.hex('#7b8fa8'),
      bldgNear: Color.hex('#334257'),
      bldgNearLit: Color.hex('#687d99'),
      winDark: Color.hex('#597494'),
      winLit: Color.hex('#a6c0de'),
      wall: Color.hex('#474f5c'),
      wallLit: Color.hex('#838da1'),
      floor: Color.hex('#362d27'),
      floorLit: Color.hex('#736255'),
      woodDark: Color.hex('#523d32'),
      woodLit: Color.hex('#967662'),
      curtainDark: Color.hex('#5c6678'),
      curtainLit: Color.hex('#b3c0d6'),
      bedDark: Color.hex('#485c7a'),
      bedLit: Color.hex('#91a9cc'),
      throwDark: Color.hex('#6e5343'),
      throwLit: Color.hex('#b0886d'),
      pillowDark: Color.hex('#9ca3b0'),
      pillowLit: Color.hex('#edf2f7'),
      plantDark: Color.hex('#2d6639'),
      plantLit: Color.hex('#73c26e'),
      pot: Color.hex('#b86a4f'),
      screen: Color.hex('#75a0c4'),
      lampGlow: Color.hex('#8290a8'),
      lampLight: 0.0,
      winLitAmt: 0.02,
      starAmt: 0.0,
      hazeAmt: 0.18,
      sunShaft: 0.30
    },
    // 2: EVENING (60-90s) — rich orange/coral sunset, progressive lights, haze
    {
      skyTop: Color.hex('#2b1c4d'),
      skyMid: Color.hex('#bf435b'),
      skyBot: Color.hex('#ff8645'),
      sunCore: Color.hex('#ffe5a3'),
      sunGlow: Color.hex('#ff8847'),
      moon: Color.hex('#cbd3e8'),
      star: Color.hex('#a3aec9'),
      cloudDark: Color.hex('#943c57'),
      cloudLit: Color.hex('#ff9e66'),
      bldgFar: Color.hex('#40264f'),
      bldgFarLit: Color.hex('#7d4561'),
      bldgMid: Color.hex('#281c36'),
      bldgMidLit: Color.hex('#5c364d'),
      bldgNear: Color.hex('#161224'),
      bldgNearLit: Color.hex('#4d2e44'),
      winDark: Color.hex('#27233b'),
      winLit: Color.hex('#ffc95e'),
      wall: Color.hex('#241a26'),
      wallLit: Color.hex('#704041'),
      floor: Color.hex('#1c1417'),
      floorLit: Color.hex('#57352f'),
      woodDark: Color.hex('#2e1d1c'),
      woodLit: Color.hex('#75473a'),
      curtainDark: Color.hex('#402736'),
      curtainLit: Color.hex('#b55e55'),
      bedDark: Color.hex('#2e2d47'),
      bedLit: Color.hex('#7a627d'),
      throwDark: Color.hex('#543028'),
      throwLit: Color.hex('#a85d45'),
      pillowDark: Color.hex('#664d57'),
      pillowLit: Color.hex('#c78b80'),
      plantDark: Color.hex('#1f3d2a'),
      plantLit: Color.hex('#598c54'),
      pot: Color.hex('#8c4736'),
      screen: Color.hex('#5985ab'),
      lampGlow: Color.hex('#ffb554'),
      lampLight: 0.72,
      winLitAmt: 0.60,
      starAmt: 0.42,
      hazeAmt: 0.46,
      sunShaft: 0.68
    },
    // 3: NIGHT (90-120s) — deep indigo sky, moon & stars, glowing windows & desk lamp
    {
      skyTop: Color.hex('#090d1c'),
      skyMid: Color.hex('#111b38'),
      skyBot: Color.hex('#1d2d54'),
      sunCore: Color.hex('#090d1c'),
      sunGlow: Color.hex('#111b38'),
      moon: Color.hex('#f7f0d4'),
      star: Color.hex('#c4d6fc'),
      cloudDark: Color.hex('#17213d'),
      cloudLit: Color.hex('#344775'),
      bldgFar: Color.hex('#13192b'),
      bldgFarLit: Color.hex('#273352'),
      bldgMid: Color.hex('#0d111f'),
      bldgMidLit: Color.hex('#1f2842'),
      bldgNear: Color.hex('#080a14'),
      bldgNearLit: Color.hex('#1d253b'),
      winDark: Color.hex('#121829'),
      winLit: Color.hex('#ffd36e'),
      wall: Color.hex('#0e101a'),
      wallLit: Color.hex('#1c2133'),
      floor: Color.hex('#0b0c14'),
      floorLit: Color.hex('#1c1a26'),
      woodDark: Color.hex('#171217'),
      woodLit: Color.hex('#382926'),
      curtainDark: Color.hex('#151929'),
      curtainLit: Color.hex('#303a57'),
      bedDark: Color.hex('#141829'),
      bedLit: Color.hex('#2b3557'),
      throwDark: Color.hex('#26181a'),
      throwLit: Color.hex('#4f312b'),
      pillowDark: Color.hex('#292e40'),
      pillowLit: Color.hex('#525b78'),
      plantDark: Color.hex('#12241b'),
      plantLit: Color.hex('#2c5239'),
      pot: Color.hex('#4a2b24'),
      screen: Color.hex('#63aad9'),
      lampGlow: Color.hex('#ffbc5c'),
      lampLight: 1.0,
      winLitAmt: 0.88,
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

    const weather = options.weather ?? 'cloudy'; // 'clear' | 'cloudy' | 'rain'
    const cycleSpeed = options.cycleSpeed ?? 1.0;
    const animSpeed = options.animSpeed ?? 1.8; // Fast observable environmental motion

    // 16 distant skyline silhouettes
    const FAR_BUILDINGS = [
      { u0: 0.00, u1: 0.07, h: 0.44, crown: 'flat' },
      { u0: 0.06, u1: 0.13, h: 0.60, crown: 'step' },
      { u0: 0.12, u1: 0.19, h: 0.49, crown: 'flat' },
      { u0: 0.18, u1: 0.26, h: 0.67, crown: 'spire' },
      { u0: 0.25, u1: 0.32, h: 0.53, crown: 'slant' },
      { u0: 0.31, u1: 0.39, h: 0.61, crown: 'dome' },
      { u0: 0.38, u1: 0.46, h: 0.72, crown: 'step' },
      { u0: 0.45, u1: 0.53, h: 0.52, crown: 'flat' },
      { u0: 0.52, u1: 0.60, h: 0.66, crown: 'spire' },
      { u0: 0.59, u1: 0.67, h: 0.56, crown: 'flat' },
      { u0: 0.66, u1: 0.75, h: 0.69, crown: 'step' },
      { u0: 0.74, u1: 0.82, h: 0.51, crown: 'slant' },
      { u0: 0.81, u1: 0.89, h: 0.63, crown: 'dome' },
      { u0: 0.88, u1: 1.00, h: 0.48, crown: 'flat' }
    ];

    // 10 midground buildings
    const MID_BUILDINGS = [
      { u0: 0.01, u1: 0.10, h: 0.50, crown: 'flat' },
      { u0: 0.11, u1: 0.21, h: 0.63, crown: 'step' },
      { u0: 0.22, u1: 0.31, h: 0.45, crown: 'hvac' },
      { u0: 0.32, u1: 0.42, h: 0.71, crown: 'dome' },
      { u0: 0.43, u1: 0.52, h: 0.54, crown: 'flat' },
      { u0: 0.53, u1: 0.64, h: 0.68, crown: 'spire' },
      { u0: 0.65, u1: 0.74, h: 0.49, crown: 'hvac' },
      { u0: 0.75, u1: 0.85, h: 0.65, crown: 'step' },
      { u0: 0.86, u1: 0.98, h: 0.56, crown: 'slant' }
    ];

    // 8 detailed foreground skyscrapers
    const NEAR_BUILDINGS = [
      { u0: 0.02, u1: 0.12, h: 0.53, style: 'grid', crown: 'watertower' },
      { u0: 0.13, u1: 0.25, h: 0.71, style: 'bands', crown: 'setback' },
      { u0: 0.26, u1: 0.36, h: 0.44, style: 'paired', crown: 'hvac' },
      { u0: 0.37, u1: 0.49, h: 0.76, style: 'grid', crown: 'spire' },
      { u0: 0.50, u1: 0.59, h: 0.51, style: 'tall', crown: 'slant' },
      { u0: 0.60, u1: 0.73, h: 0.73, style: 'bands', crown: 'setback' },
      { u0: 0.74, u1: 0.84, h: 0.58, style: 'paired', crown: 'watertower' },
      { u0: 0.85, u1: 0.97, h: 0.66, style: 'grid', crown: 'step' }
    ];

    // 6 distinct sculpted cloud formations at varied speeds & depths
    const CLOUDS = [
      { u0: 0.08, v: 0.16, rx: 0.11, ry: 0.065, speed: 0.018, dir: 1, far: true, seed: 301 },
      { u0: 0.48, v: 0.12, rx: 0.14, ry: 0.075, speed: 0.014, dir: 1, far: true, seed: 302 },
      { u0: 0.82, v: 0.22, rx: 0.10, ry: 0.060, speed: 0.020, dir: 1, far: true, seed: 303 },
      { u0: 0.22, v: 0.27, rx: 0.13, ry: 0.070, speed: 0.032, dir: 1, far: false, seed: 304 },
      { u0: 0.65, v: 0.20, rx: 0.15, ry: 0.080, speed: 0.028, dir: 1, far: false, seed: 305 },
      { u0: 0.95, v: 0.31, rx: 0.11, ry: 0.060, speed: 0.035, dir: 1, far: false, seed: 306 }
    ];

    const MOTES = Array.from({ length: 22 }, (_, i) => ({
      u: Noise.hash2(i, 1, 801),
      v: Noise.hash2(i, 2, 801),
      speed: 0.035 + Noise.hash2(i, 3, 801) * 0.04,
      phase: Noise.hash2(i, 4, 801) * 6.28
    }));

    const RAIN_DROPS = Array.from({ length: 65 }, (_, i) => ({
      u: Noise.hash2(i, 1, 412),
      v: Noise.hash2(i, 2, 412),
      speed: 0.75 + Noise.hash2(i, 3, 412) * 0.65,
      len: 2 + (i % 3),
      near: i % 2 === 0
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

      const sunBias = cycleT < 0.58 ? (cycleT / 0.58 - 0.5) * 2.0 : 0.6;
      const weatherDark = weather === 'rain' ? 0.76 : weather === 'cloudy' ? 0.94 : 1.0;

      // 1. Interior walls & floor with wood grain, dynamic sunbeam, and lamp cones
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (x > winX0 && x < winX1 && y > winY0 && y < winY1) continue;
          if (y >= floorY) {
            const grain = Noise.fbm(x * 0.20, y * 0.85, 11) * 0.28;
            const plank = y === floorY ? 0.12 : (y % 3 === 0 ? 0.22 : 0.55 + grain);
            const beamShift = sunBias * cols * 0.10;
            const inBeam = x >= winX0 + beamShift && x <= winX1 + beamShift;
            const winPatch = inBeam ? Math.max(0, 1 - (y - floorY) / (rows - floorY)) * pal.sunShaft * weatherDark : 0;
            const dDeskFloor = Math.max(0, 1 - Math.abs(x - deskLampX) / (cols * 0.18)) * pal.lampLight * 0.50;
            let col = Color.lerp(pal.floor, pal.floorLit, Math.min(1, plank * 0.45 + winPatch * 0.68));
            col = Color.lerp(col, pal.sunGlow, winPatch * 0.30);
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
              Math.max(0, 1 - dCone / (rows * 0.46)) * 1.20,
              Math.max(0, 1 - dBed / (rows * 0.34)) * 0.85
            ) * pal.lampLight;

            const dWin = Math.max(0, Math.min(Math.abs(x - winX0), Math.abs(x - winX1))) / (cols * 0.26);
            const sunW = Math.max(0, 1 - dWin) * (1 - pal.starAmt) * 0.62 * weatherDark;
            const cornerAO = Math.min(1, y / (rows * 0.14)) * (1 - (Math.abs(x - cols * 0.5) / cols) * 0.45);

            let col = Color.lerp(Color.scale(pal.wall, 0.72 + cornerAO * 0.28), pal.wallLit, sunW);
            col = Color.lerp(col, pal.lampGlow, Math.min(0.78, lampW * 0.70));
            buf.put(x, y, col, L_ROOM, MAT.FABRIC);
          }
        }
      }

      // 2. Framed wall prints with bevelled frames & drop shadows
      const drawFrame = (fx0, fy0, fx1, fy1) => {
        for (let y = fy0; y <= fy1 + 1; y++) {
          for (let x = fx0; x <= fx1 + 1; x++) {
            if (x > fx1 || y > fy1) {
              buf.blendStatic(x, y, Color.hex('#06070a'), 0.44, L_ROOM, MAT.FABRIC);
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
            buf.put(x, y, Color.lerp(col, pal.wall, 0.20), L_ROOM, MAT.WOOD);
          } else {
            const colSeed = Noise.hash2(x, Math.floor(relY / shelfStep), 55);
            const bookH = colSeed > 0.72 ? 1 : colSeed > 0.35 ? 2 : 0;
            if (colSeed > 0.16 && rowInShelf >= bookH) {
              const bc = bookCols[((x * 7 + Math.floor(relY / shelfStep) * 3) % bookCols.length)];
              const shaded = Color.lerp(bc, pal.wall, pal.starAmt * 0.42);
              buf.put(x, y, shaded, L_ROOM, MAT.SOLID);
            } else {
              buf.put(x, y, Color.scale(pal.woodDark, 0.52), L_ROOM, MAT.WOOD);
            }
          }
        }
      }
      const vpX = bsX1 - 2, vpY = bsY0 - 1;
      for (let dy = -3; dy <= 7; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx * 0.7, dy * 0.45);
          if (d < 2.8 + Noise.hash2(vpX + dx, vpY + dy, 9) * 1.2 && (dy <= 1 || dx >= 0)) {
            const c = dy < 0 ? pal.plantLit : pal.plantDark;
            buf.put(vpX + dx, vpY + dy, c, L_ROOM, MAT.FOLIAGE);
          }
        }
      }

      // 4. Bed, 3 pillows, folded throw blanket, rumpled duvet & bedside lamp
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
      const pilX1 = bedX0 + Math.max(10, Math.round((bedX1 - bedX0) * 0.29));
      for (let y = bedTop - 3; y <= bedTop + 1; y++) {
        for (let x = bedX0 + 2; x <= pilX1; x++) {
          if (y === bedTop - 3 && (x === bedX0 + 2 || x === pilX1)) continue;
          const vP = (y - (bedTop - 3)) / 4;
          let col = Color.lerp(pal.pillowLit, pal.pillowDark, vP * 0.82);
          col = Color.lerp(col, pal.lampGlow, pal.lampLight * 0.30 * (1 - vP));
          buf.put(x, y, col, L_ROOM, MAT.FABRIC);
        }
      }
      const throwX0 = Math.round(bedX0 + (bedX1 - bedX0) * 0.56);
      const throwX1 = Math.round(bedX0 + (bedX1 - bedX0) * 0.84);
      for (let y = bedTop + 1; y <= bedBot; y++) {
        for (let x = bedX0 + 2; x <= bedX1; x++) {
          if (y === bedTop + 1 && x <= pilX1) continue;
          if (y === bedBot) {
            buf.put(x, y, Color.scale(pal.bedDark, 0.50), L_ROOM, MAT.WOOD);
            continue;
          }
          const vB = (y - bedTop) / (bedBot - bedTop);
          const uB = (x - bedX0) / (bedX1 - bedX0);
          const foldN = Noise.fbm(x * 0.14, y * 0.28, 19);
          const fold = Math.sin(y * 0.72 + foldN * 3.2) * 0.18;
          const k = Math.max(0, Math.min(1, 0.82 - vB * 0.68 + fold));
          const inThrow = x >= throwX0 && x <= throwX1 && vB < 0.78;
          let col = inThrow ? Color.lerp(pal.throwDark, pal.throwLit, k) : Color.lerp(pal.bedDark, pal.bedLit, k);
          const sunOnBed = Math.max(0, (uB - 0.20) * (1 - vB * 0.65)) * pal.sunShaft * weatherDark;
          col = Color.lerp(col, pal.sunGlow, sunOnBed * 0.45);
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

      // 6. Desk, Chair, Monitor, Mug, Stacked Books & Desk Lamp
      const dX0 = Math.round(cols * 0.56);
      const dX1 = Math.round(cols * 0.97);
      const dTop = Math.round(rows * 0.69);
      const dBot = Math.round(rows * 0.85);
      for (let x = dX0; x <= dX1; x++) {
        const lampOnDesk = Math.max(0, 1 - Math.abs(x - deskLampX) / (cols * 0.16)) * pal.lampLight * 0.60;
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
            buf.put(x, y, isCode ? pal.screen : Color.scale(pal.bldgNear, 0.60), L_ROOM, MAT.SOLID);
          }
        }
      }
      const mMid = Math.round((mX0 + mX1) * 0.5);
      buf.put(mMid, mY1 + 1, pal.woodDark, L_ROOM, MAT.SOLID);
      for (let x = mMid - 3; x <= mMid + 3; x++) buf.put(x, dTop - 1, pal.woodDark, L_ROOM, MAT.SOLID);
      // Stacked books & Mug
      for (let x = dX0 + 9; x <= dX0 + 13; x++) {
        buf.put(x, dTop - 1, Color.hex('#49788c'), L_ROOM, MAT.SOLID);
        buf.put(x, dTop - 2, Color.hex('#c2764c'), L_ROOM, MAT.SOLID);
      }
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

      // 7. Exterior Sky & 3-Plane Dense Urban Skyline (layers 0..3)
      const windowCells = [];
      for (let wy = 1; wy < winH; wy++) {
        const vFromTop = wy / winH;
        const vFromBot = 1 - vFromTop;
        let skyCol = Color.mix3(pal.skyTop, pal.skyMid, pal.skyBot, vFromTop);
        if (weather === 'rain') skyCol = Color.lerp(skyCol, Color.hex('#3b4659'), 0.42);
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
            if ((b.crown === 'setback' || b.crown === 'step') && distC > 0.55) effH -= 0.08;
            if (b.crown === 'slant') effH -= (u - b.u0) * 0.52;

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
                windowCells.push({ x, y, thresh, cellSeed });
              } else {
                const roofFade = Math.max(0, 1 - (effH - vFromBot) / 0.45);
                const baseCol = isEdge ? pal.bldgNearLit : Color.lerp(pal.bldgNear, pal.bldgNearLit, roofFade * 0.34);
                buf.put(x, y, baseCol, L_NEAR, MAT.BUILDING);
              }
              placed = true;
              break;
            } else if (b.crown === 'spire' && distC < 0.08 && vFromBot <= b.h + 0.11) {
              buf.put(x, y, pal.bldgNearLit, L_NEAR, MAT.BUILDING);
              placed = true;
              break;
            } else if (b.crown === 'watertower' && distC < 0.34 && vFromBot <= b.h + 0.07) {
              buf.put(x, y, pal.bldgNearLit, L_NEAR, MAT.BUILDING);
              placed = true;
              break;
            } else if (b.crown === 'hvac' && distC < 0.25 && vFromBot <= b.h + 0.03) {
              buf.put(x, y, pal.bldgNearLit, L_NEAR, MAT.BUILDING);
              placed = true;
              break;
            }
          }
          if (placed) continue;

          // Midground skyline
          for (let i = 0; i < MID_BUILDINGS.length; i++) {
            const b = MID_BUILDINGS[i];
            if (u < b.u0 || u > b.u1) continue;
            const bMid = (b.u0 + b.u1) * 0.5;
            const bHalf = (b.u1 - b.u0) * 0.5;
            const distC = Math.abs(u - bMid) / bHalf;
            let effH = b.h;
            if (b.crown === 'step' && distC > 0.55) effH -= 0.07;
            if (b.crown === 'dome') effH -= distC * distC * 0.08;
            if (b.crown === 'slant') effH -= (b.u1 - u) * 0.35;
            if (vFromBot <= effH) {
              const isTop = vFromBot > effH - 0.025;
              const haze = Math.max(0, 1 - vFromBot / 0.70) * pal.hazeAmt * 0.6;
              let mCol = isTop ? pal.bldgMidLit : pal.bldgMid;
              mCol = Color.lerp(mCol, pal.skyBot, haze);
              buf.put(x, y, mCol, L_MID, MAT.BUILDING);
              placed = true;
              break;
            } else if (b.crown === 'spire' && distC < 0.08 && vFromBot <= effH + 0.08) {
              buf.put(x, y, pal.bldgMidLit, L_MID, MAT.BUILDING);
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
            const distC = Math.abs(u - bMid) / ((b.u1 - b.u0) * 0.5);
            let effH = b.h;
            if (b.crown === 'step' && distC > 0.55) effH -= 0.07;
            if (b.crown === 'dome') effH -= distC * distC * 0.07;
            if (b.crown === 'slant') effH -= (b.u1 - u) * 0.35;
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
        const cycleT = (((elapsed * cycleSpeed) + (options.timeOffset || 0)) % CYCLE_SECONDS) / CYCLE_SECONDS;
        const quantT = Math.floor(cycleT * 120);
        const pal = lerpState(cycleT);
        if (quantT !== lastQuantT) {
          lastQuantT = quantT;
          buildStaticScene(r.cols, r.rows, pal, cycleT);
        }

        buf.beginFrame();
        const { winX0, winY0, winW, winH, floorY, windowCells } = geo;
        const tAnim = elapsed * animSpeed;

        // 1. Sun & Moon (peaking clearly above buildings) + Twinkling Stars
        const sunProgress = cycleT / 0.58;
        const sunVisible = cycleT < 0.58 && weather !== 'rain';
        const sunX = winX0 + Math.round((0.14 + sunProgress * 0.72) * winW);
        const sunY = winY0 + Math.round((0.54 - Math.sin(sunProgress * Math.PI) * 0.40) * winH);

        const moonProgress = Math.max(0, (cycleT - 0.50) / 0.50);
        const moonVisible = cycleT >= 0.50;
        const moonX = winX0 + Math.round((0.28 + moonProgress * 0.58) * winW);
        const moonY = winY0 + Math.round((0.48 - Math.sin(moonProgress * Math.PI) * 0.34) * winH);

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
              } else if (dS < 15) {
                buf.add(x, y, pal.sunGlow, (1 - dS / 15) * 0.68, L_SKY, MAT.SKY);
              }
            }
            if (moonVisible) {
              const dM = Math.hypot((x - moonX) * 0.62, y - moonY);
              if (dM < 2.2) {
                buf.add(x, y, pal.moon, 1, L_SKY, MAT.GLOW);
                continue;
              } else if (dM < 8 && pal.starAmt > 0.2) {
                buf.add(x, y, pal.star, (1 - dM / 8) * 0.38 * pal.starAmt, L_SKY, MAT.SKY);
              }
            }

            if (pal.starAmt > 0.08 && weather !== 'rain' && Noise.hash2(wx, wy, 777) > 0.986) {
              const tw = 0.55 + 0.45 * Math.sin(tAnim * 1.4 + wx * 0.7 + wy * 1.3);
              buf.add(x, y, pal.star, pal.starAmt * tw, L_SKY, MAT.GLOW);
            }
          }
        }

        // 2. Distinct Sculpted Multi-Lobe Cloud Formations (visibly drifting across sky)
        if (weather !== 'clear') {
          const cloudCount = weather === 'rain' ? CLOUDS.length : CLOUDS.length;
          for (let c = 0; c < cloudCount; c++) {
            const cl = CLOUDS[c];
            const cu = ((cl.u0 + tAnim * cl.speed * cl.dir) % 1.32) - 0.16;
            const cx = winX0 + cu * winW;
            const cy = winY0 + cl.v * winH;
            const rx = cl.rx * winW;
            const ry = cl.ry * winH;
            const x0 = Math.max(winX0 + 1, Math.floor(cx - rx * 1.3));
            const x1 = Math.min(winX0 + winW - 1, Math.ceil(cx + rx * 1.3));
            const y0 = Math.max(winY0 + 1, Math.floor(cy - ry * 1.3));
            const y1 = Math.min(winY0 + Math.round(winH * 0.55), Math.ceil(cy + ry * 1.3));

            for (let y = y0; y <= y1; y++) {
              for (let x = x0; x <= x1; x++) {
                if (buf.layer[y * r.cols + x] !== L_SKY) continue;
                const dx = (x - cx) / rx;
                const dy = (y - cy) / ry;
                const n = Noise.fbm(x * 0.16 + c * 3.1, y * 0.25, cl.seed);
                const d = Math.hypot(dx, dy) - (n - 0.5) * 0.55;
                if (d < 0.92) {
                  const shade = Math.max(0, Math.min(1, 0.72 - dy * 0.5 + (n - 0.5) * 0.4));
                  let cCol = Color.lerp(pal.cloudDark, pal.cloudLit, shade);
                  if (weather === 'rain') cCol = Color.lerp(cCol, Color.hex('#364154'), 0.48);
                  const alpha = Math.min(0.88, (0.92 - d) * (cl.far ? 1.2 : 1.5));
                  buf.add(x, y, cCol, alpha, L_SKY, MAT.CLOUD);
                }
              }
            }
          }
        }

        // 3. Occasional Shooting Star at Night
        if (pal.starAmt > 0.65 && weather !== 'rain') {
          const sCycle = (tAnim * 0.08) % 1;
          if (sCycle < 0.14) {
            const prog = sCycle / 0.14;
            const sx = winX0 + Math.round((0.18 + prog * 0.34) * winW);
            const sy = winY0 + Math.round((0.08 + prog * 0.18) * winH);
            for (let k = 0; k < 4; k++) {
              buf.add(sx - k * 2, sy - k, pal.star, (1 - k * 0.22) * pal.starAmt, L_SKY, MAT.GLOW);
            }
          }
        }

        // 4. Distant Birds (Day/Evening) + Distant Moving Aviation Light (Night)
        if (pal.starAmt < 0.5 && weather !== 'rain') {
          for (let b = 0; b < 2; b++) {
            const bProg = ((tAnim * 0.045 + b * 0.48) % 1.3) - 0.15;
            if (bProg >= 0 && bProg <= 1) {
              const bx = winX0 + Math.round(bProg * winW);
              const by = winY0 + Math.round(winH * (0.22 + b * 0.11) + Math.sin(tAnim * 2.2 + b) * 1.2);
              const flap = Math.sin(tAnim * 5.8 + b * 2) > 0 ? -1 : 1;
              if (bx > winX0 + 2 && bx < winX0 + winW - 2) {
                buf.add(bx, by, pal.bldgFar, 0.9, L_FAR, MAT.SOLID);
                buf.add(bx - 1, by + flap, pal.bldgFar, 0.85, L_FAR, MAT.SOLID);
                buf.add(bx + 1, by + flap, pal.bldgFar, 0.85, L_FAR, MAT.SOLID);
              }
            }
          }
        } else if (pal.starAmt >= 0.5) {
          const pProg = (tAnim * 0.035) % 1.2 - 0.1;
          if (pProg >= 0 && pProg <= 1) {
            const px = winX0 + Math.round(pProg * winW);
            const py = winY0 + Math.round(winH * 0.15);
            const blink = Math.sin(tAnim * 4.5) > 0.2;
            buf.add(px, py, blink ? Color.hex('#ff6b6b') : pal.star, 0.95, L_FAR, MAT.GLOW);
          }
        }

        // 5. Progressive + Occasional Dynamic Building Window Lights
        const nightPhase = Math.floor(tAnim * 0.20);
        for (let i = 0; i < windowCells.length; i++) {
          const wc = windowCells[i];
          const toggle = pal.winLitAmt > 0.7 && wc.cellSeed > 0.70 && wc.cellSeed < 0.85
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

        // 6. Optional Rain Weather Streaks inside Window
        if (weather === 'rain') {
          for (let i = 0; i < RAIN_DROPS.length; i++) {
            const rd = RAIN_DROPS[i];
            const ry = winY0 + Math.round(((rd.v + tAnim * rd.speed) % 1) * winH);
            const rx = winX0 + Math.round(((rd.u - tAnim * rd.speed * 0.18 + 10) % 1) * winW);
            const col = rd.near ? Color.hex('#a8c4e0') : Color.hex('#68809c');
            for (let k = 0; k < rd.len; k++) {
              buf.add(rx + Math.round(k * 0.3), ry - k, col, rd.near ? 0.65 : 0.4, L_NEAR, MAT.WATER);
            }
          }
        }

        // 7. Gentle Sill-Plant Leaf Sway + Diagonal Glass Sheen + Dust Motes
        const sway = Math.round(Math.sin(tAnim * 1.4) * 0.6);
        for (const pxNorm of [0.34, 0.65]) {
          const px = Math.round(r.cols * pxNorm);
          const py = winY0 + winH - 1;
          for (let dy = -2; dy <= 0; dy++) {
            const w = dy === -2 ? 2 : 1;
            for (let dx = -w; dx <= w; dx++) {
              buf.add(px + dx, py + dy, pal.pot, 1, L_CURTAIN, MAT.WOOD);
            }
          }
          for (let dy = -6; dy <= -3; dy++) {
            const sOff = dy <= -5 ? sway : 0;
            for (let dx = -4; dx <= 4; dx++) {
              const d = Math.hypot(dx * 0.6, dy + 4.5);
              if (d < 2.2 + Noise.hash2(px + dx, dy, 13) * 0.9) {
                buf.add(px + dx + sOff, py + dy, dy < -4 ? pal.plantLit : pal.plantDark, 1, L_CURTAIN, MAT.FOLIAGE);
              }
            }
          }
        }

        if (pal.sunShaft > 0.15) {
          for (let i = 0; i < MOTES.length; i++) {
            const m = MOTES[i];
            const mx = winX0 + Math.round(((m.u + Math.sin(tAnim * 0.5 + m.phase) * 0.05 + 1) % 1) * winW);
            const my = Math.round((winY0 + winH * 0.35) + ((m.v + tAnim * m.speed * 0.35) % 1) * (floorY - winY0));
            if (my < floorY) {
              buf.add(mx, my, pal.sunCore, pal.sunShaft * 0.42, L_ROOM, MAT.GLOW);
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
