/**
 * Living ASCII Worlds — Scene I: The City Window (Refined Procedural Illustration)
 * 480x270 procedural pixel-art illustration with organic silhouettes, material-aware
 * textures, directional lighting, contact/cast shadows, and continuous 120s cycle.
 */
(function (global) {
  'use strict';

  const L = global.LivingASCII;
  const { Color, Noise, Art, SceneEngine, Appearance } = L;

  const W = 480;
  const H = 270;
  const CYCLE_SEC = 120;
  const WIN = { x: 132, y: 26, w: 216, h: 158 };

  const PHASES = [
    {
      name: 'MORNING',
      skyTop: Color.hex('#4979ba'), skyMid: Color.hex('#8eb8de'), skyBot: Color.hex('#fad1a7'),
      cloudLit: Color.hex('#ffebd1'), cloudDark: Color.hex('#9ba8c7'),
      bldgFar: Color.hex('#6d7899'), bldgFarLit: Color.hex('#bfa4ab'),
      bldgMid: Color.hex('#4a5373'), bldgMidLit: Color.hex('#9e8391'),
      bldgNear: Color.hex('#2c324a'), bldgNearLit: Color.hex('#786370'),
      winDark: Color.hex('#3c445e'), winLit: Color.hex('#ffe59e'),
      sunCol: Color.hex('#fff2c4'), sunGlow: Color.hex('#ffbe78'),
      ambientCol: [255, 226, 192, 0.08], beamCol: [255, 224, 165, 0.20],
      beamShift: -34, winLitAmt: 0.12, lampAmt: 0.12, starAmt: 0.0, shadowAlpha: 0.22
    },
    {
      name: 'NOON',
      skyTop: Color.hex('#286cc2'), skyMid: Color.hex('#5ca8e8'), skyBot: Color.hex('#bce3f7'),
      cloudLit: Color.hex('#ffffff'), cloudDark: Color.hex('#9bbad9'),
      bldgFar: Color.hex('#60799e'), bldgFarLit: Color.hex('#a0b7d1'),
      bldgMid: Color.hex('#425573'), bldgMidLit: Color.hex('#7b91ab'),
      bldgNear: Color.hex('#273447'), bldgNearLit: Color.hex('#566982'),
      winDark: Color.hex('#3a4d69'), winLit: Color.hex('#d9eeff'),
      sunCol: Color.hex('#fffce3'), sunGlow: Color.hex('#c2e8ff'),
      ambientCol: [240, 248, 255, 0.03], beamCol: [255, 252, 232, 0.14],
      beamShift: 0, winLitAmt: 0.04, lampAmt: 0.0, starAmt: 0.0, shadowAlpha: 0.16
    },
    {
      name: 'EVENING',
      skyTop: Color.hex('#2a1c47'), skyMid: Color.hex('#b5435c'), skyBot: Color.hex('#ff954f'),
      cloudLit: Color.hex('#ffb078'), cloudDark: Color.hex('#7a3752'),
      bldgFar: Color.hex('#4a345e'), bldgFarLit: Color.hex('#9e5b73'),
      bldgMid: Color.hex('#2c2140'), bldgMidLit: Color.hex('#73415b'),
      bldgNear: Color.hex('#171426'), bldgNearLit: Color.hex('#57344c'),
      winDark: Color.hex('#28243d'), winLit: Color.hex('#ffd269'),
      sunCol: Color.hex('#ffd578'), sunGlow: Color.hex('#ff6b4a'),
      ambientCol: [92, 42, 62, 0.20], beamCol: [255, 145, 75, 0.22],
      beamShift: 36, winLitAmt: 0.65, lampAmt: 0.72, starAmt: 0.35, shadowAlpha: 0.28
    },
    {
      name: 'NIGHT',
      skyTop: Color.hex('#090e1f'), skyMid: Color.hex('#131d38'), skyBot: Color.hex('#233254'),
      cloudLit: Color.hex('#374b75'), cloudDark: Color.hex('#172038'),
      bldgFar: Color.hex('#19223b'), bldgFarLit: Color.hex('#304066'),
      bldgMid: Color.hex('#11182b'), bldgMidLit: Color.hex('#24304d'),
      bldgNear: Color.hex('#090d1a'), bldgNearLit: Color.hex('#192238'),
      winDark: Color.hex('#121829'), winLit: Color.hex('#ffd16b'),
      sunCol: Color.hex('#e8f1ff'), sunGlow: Color.hex('#6b88c9'),
      ambientCol: [12, 18, 42, 0.42], beamCol: [135, 172, 240, 0.09],
      beamShift: 18, winLitAmt: 0.88, lampAmt: 1.0, starAmt: 1.0, shadowAlpha: 0.34
    }
  ];

  const SKYLINE = [
    // Far layer
    { x: 130, y: 78,  w: 28, h: 112, crown: 'hvac',       style: 'grid',  depth: 0, seed: 11 },
    { x: 162, y: 58,  w: 34, h: 132, crown: 'dome',       style: 'tall',  depth: 0, seed: 12 },
    { x: 204, y: 66,  w: 30, h: 124, crown: 'spire',      style: 'bands', depth: 0, seed: 13 },
    { x: 244, y: 52,  w: 36, h: 138, crown: 'setback',    style: 'grid',  depth: 0, seed: 14 },
    { x: 290, y: 70,  w: 32, h: 120, crown: 'slant',      style: 'tall',  depth: 0, seed: 15 },
    { x: 324, y: 62,  w: 28, h: 128, crown: 'flat',       style: 'bands', depth: 0, seed: 16 },
    // Mid layer
    { x: 144, y: 86,  w: 34, h: 104, crown: 'watertower', style: 'grid',  depth: 1, seed: 21 },
    { x: 184, y: 64,  w: 38, h: 126, crown: 'spire',      style: 'bands', depth: 1, seed: 22 },
    { x: 226, y: 80,  w: 36, h: 110, crown: 'slant',      style: 'tall',  depth: 1, seed: 23 },
    { x: 268, y: 60,  w: 40, h: 130, crown: 'setback',    style: 'grid',  depth: 1, seed: 24 },
    { x: 312, y: 84,  w: 36, h: 106, crown: 'dome',       style: 'bands', depth: 1, seed: 25 },
    // Near foreground layer
    { x: 132, y: 108, w: 32, h: 82,  crown: 'hvac',       style: 'bands', depth: 2, seed: 31 },
    { x: 196, y: 94,  w: 42, h: 96,  crown: 'watertower', style: 'grid',  depth: 2, seed: 32 },
    { x: 252, y: 102, w: 36, h: 88,  crown: 'slant',      style: 'tall',  depth: 2, seed: 33 },
    { x: 300, y: 96,  w: 44, h: 94,  crown: 'setback',    style: 'grid',  depth: 2, seed: 34 }
  ];

  function createEntities() {
    const r = Noise.rng(4201);
    const stars = [];
    for (let i = 0; i < 44; i++) {
      stars.push({
        x: WIN.x + 6 + Math.floor(r() * (WIN.w - 12)),
        y: WIN.y + 4 + Math.floor(r() * 76),
        phase: r() * Math.PI * 2,
        speed: 1.4 + r() * 2.4,
        big: r() > 0.82,
        tint: r() > 0.7 ? '#ffdca8' : (r() > 0.4 ? '#cfe4ff' : '#ffffff')
      });
    }
    const clouds = [
      { x: 165, y: 50, rx: 34, ry: 11, speed: 2.1, seed: 101 },
      { x: 245, y: 40, rx: 42, ry: 13, speed: 1.5, seed: 102 },
      { x: 315, y: 56, rx: 28, ry: 10, speed: 2.6, seed: 103 }
    ];
    const motes = [];
    for (let i = 0; i < 20; i++) {
      motes.push({
        x: 110 + r() * 270,
        y: 95 + r() * 145,
        vx: 1.6 + r() * 2.4,
        vy: -0.9 - r() * 1.5,
        phase: r() * Math.PI * 2,
        size: r() > 0.72 ? 2 : 1
      });
    }
    const birds = [];
    for (let i = 0; i < 5; i++) {
      birds.push({
        ox: i * 11 + r() * 4,
        oy: (i % 2 === 0 ? -1 : 1) * (3 + i * 2),
        phase: r() * Math.PI * 2
      });
    }
    return { stars, clouds, motes, birds };
  }

  function samplePhase(tNorm) {
    const scaled = ((tNorm % 1) + 1) % 1 * 4;
    const idx = Math.floor(scaled) % 4;
    const next = (idx + 1) % 4;
    const f = scaled - Math.floor(scaled);
    const s = f * f * (3 - 2 * f);
    const a = PHASES[idx];
    const b = PHASES[next];
    const lerpArr = (u, v) => [
      u[0] + (v[0] - u[0]) * s,
      u[1] + (v[1] - u[1]) * s,
      u[2] + (v[2] - u[2]) * s,
      u[3] + (v[3] - u[3]) * s
    ];
    return {
      skyTop: Color.lerp(a.skyTop, b.skyTop, s),
      skyMid: Color.lerp(a.skyMid, b.skyMid, s),
      skyBot: Color.lerp(a.skyBot, b.skyBot, s),
      cloudLit: Color.lerp(a.cloudLit, b.cloudLit, s),
      cloudDark: Color.lerp(a.cloudDark, b.cloudDark, s),
      bldgFar: Color.lerp(a.bldgFar, b.bldgFar, s),
      bldgFarLit: Color.lerp(a.bldgFarLit, b.bldgFarLit, s),
      bldgMid: Color.lerp(a.bldgMid, b.bldgMid, s),
      bldgMidLit: Color.lerp(a.bldgMidLit, b.bldgMidLit, s),
      bldgNear: Color.lerp(a.bldgNear, b.bldgNear, s),
      bldgNearLit: Color.lerp(a.bldgNearLit, b.bldgNearLit, s),
      winDark: Color.lerp(a.winDark, b.winDark, s),
      winLit: Color.lerp(a.winLit, b.winLit, s),
      sunCol: Color.lerp(a.sunCol, b.sunCol, s),
      sunGlow: Color.lerp(a.sunGlow, b.sunGlow, s),
      ambientCol: lerpArr(a.ambientCol, b.ambientCol),
      beamCol: lerpArr(a.beamCol, b.beamCol),
      beamShift: a.beamShift + (b.beamShift - a.beamShift) * s,
      winLitAmt: a.winLitAmt + (b.winLitAmt - a.winLitAmt) * s,
      lampAmt: a.lampAmt + (b.lampAmt - a.lampAmt) * s,
      starAmt: a.starAmt + (b.starAmt - a.starAmt) * s,
      shadowAlpha: a.shadowAlpha + (b.shadowAlpha - a.shadowAlpha) * s
    };
  }

  function buildRoomCache() {
    const surf = Art.createSurface(W, H);
    const ctx = surf.ctx;

    // 1. Textured bedroom wall with subtle wainscoting
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 214);
    wallGrad.addColorStop(0, '#523d38');
    wallGrad.addColorStop(0.65, '#42302d');
    wallGrad.addColorStop(1, '#332422');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, W, 214);

    // Soft wallpaper stripe bands
    ctx.fillStyle = 'rgba(255, 225, 195, 0.028)';
    for (let x = 0; x < W; x += 14) {
      ctx.fillRect(x, 0, 5, 214);
    }

    // Ceiling cornice & baseboard molding with bevel highlights
    ctx.fillStyle = '#291b19';
    ctx.fillRect(0, 0, W, 8);
    ctx.fillStyle = '#634840';
    ctx.fillRect(0, 8, W, 2);
    ctx.fillStyle = '#291c18';
    ctx.fillRect(0, 204, W, 10);
    ctx.fillStyle = '#5c4237';
    ctx.fillRect(0, 204, W, 2);

    // 2. Individual wood floor planks with varied tone, grain & knots
    const rFloor = Noise.rng(801);
    const plankH = 11;
    for (let y = 214, row = 0; y < H; y += plankH, row++) {
      let x = -(row % 2) * 26;
      while (x < W) {
        const pw = 52 + Math.floor(rFloor() * 34);
        const tone = (rFloor() - 0.5) * 0.18;
        const cDark = Color.scale(Color.hex('#382317'), 1 + tone);
        const cLit = Color.scale(Color.hex('#61412d'), 1 + tone);
        Art.drawWoodPanel(ctx, Math.max(0, x), y, Math.min(pw, W - x), plankH, cDark, cLit, true, row * 31 + x);
        // Plank seam shadow + upper bevel
        ctx.fillStyle = 'rgba(12, 7, 4, 0.45)';
        ctx.fillRect(Math.max(0, x), y + plankH - 1, pw, 1);
        ctx.fillRect(Math.max(0, x), y, 1, plankH);
        ctx.fillStyle = 'rgba(255, 215, 175, 0.08)';
        ctx.fillRect(Math.max(0, x) + 1, y, pw - 2, 1);
        x += pw;
      }
    }

    // 3. Woven rug with soft floor shadow, rounded silhouette & fringed borders
    Art.drawSoftShadow(ctx, 214, 244, 114, 20, 0.30);
    Art.drawRoundedRect(ctx, 106, 223, 216, 36, 5);
    ctx.fillStyle = '#4c323a';
    ctx.fill();
    Art.drawRoundedRect(ctx, 110, 226, 208, 30, 4);
    ctx.fillStyle = '#734f57';
    ctx.fill();
    // Woven fiber lines & geometric border
    ctx.fillStyle = '#9e746f';
    ctx.fillRect(114, 229, 200, 2);
    ctx.fillRect(114, 251, 200, 2);
    ctx.fillStyle = 'rgba(255, 220, 200, 0.09)';
    for (let ry = 233; ry < 249; ry += 3) {
      for (let rx = 114 + (ry % 2) * 3; rx < 312; rx += 6) {
        ctx.fillRect(rx, ry, 3, 1);
      }
    }
    // Fringes
    ctx.fillStyle = '#c4a99d';
    for (let fy = 226; fy < 256; fy += 3) {
      ctx.fillRect(103, fy, 3, 1);
      ctx.fillRect(322, fy, 3, 1);
    }

    // 4. Clean transparent window cutout BEFORE frame
    ctx.clearRect(WIN.x, WIN.y, WIN.w, WIN.h);

    // 5. Window frame with bevels, mullions, sill & contact shadow
    const woodDark = Color.hex('#382216');
    const woodLit = Color.hex('#7d543a');
    Art.drawWoodPanel(ctx, WIN.x - 6, WIN.y - 6, WIN.w + 12, 6, woodDark, woodLit, true, 1);
    Art.drawWoodPanel(ctx, WIN.x - 6, WIN.y, 6, WIN.h, woodDark, woodLit, false, 2);
    Art.drawWoodPanel(ctx, WIN.x + WIN.w, WIN.y, 6, WIN.h, woodDark, woodLit, false, 3);
    // Inner mullions
    Art.drawWoodPanel(ctx, 178, WIN.y, 4, WIN.h, woodDark, woodLit, false, 4);
    Art.drawWoodPanel(ctx, 298, WIN.y, 4, WIN.h, woodDark, woodLit, false, 5);
    // Side pane transoms & window latches
    ctx.fillStyle = '#4f3323';
    ctx.fillRect(WIN.x, 128, 46, 3);
    ctx.fillRect(302, 128, 46, 3);
    ctx.fillStyle = '#bfa278';
    ctx.fillRect(179, 108, 2, 7);
    ctx.fillRect(299, 108, 2, 7);
    // Window sill + contact shadow underneath
    Art.drawWoodPanel(ctx, WIN.x - 10, WIN.y + WIN.h, WIN.w + 20, 6, woodDark, Color.hex('#946648'), true, 6);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fillRect(WIN.x - 8, WIN.y + WIN.h + 6, WIN.w + 16, 4);

    // Potted window plants with curved ceramic pots & organic foliage
    function drawPotPlant(px, py, scale, seed) {
      Art.drawSoftShadow(ctx, px, py + 1, 8 * scale, 2.5, 0.32);
      Art.drawRoundedRect(ctx, px - 5, py - 8, 10, 8, 2);
      ctx.fillStyle = '#a3583c';
      ctx.fill();
      Art.drawRoundedRect(ctx, px - 6, py - 10, 12, 3, 1);
      ctx.fillStyle = '#c4714f';
      ctx.fill();
      Art.drawFoliageCluster(ctx, px, py - 14, 9 * scale, 6.5 * scale,
        Color.hex('#1f4526'), Color.hex('#3f7a43'), Color.hex('#78bd64'), seed);
    }
    drawPotPlant(156, WIN.y + WIN.h, 1.0, 41);
    drawPotPlant(322, WIN.y + WIN.h, 0.92, 42);

    // Curtain rod & smooth curved pleated curtains
    ctx.fillStyle = '#241814';
    ctx.fillRect(110, 16, 260, 3);
    ctx.fillStyle = '#735542';
    ctx.fillRect(110, 16, 260, 1);
    ctx.beginPath();
    ctx.arc(109, 17, 2.5, 0, Math.PI * 2);
    ctx.arc(371, 17, 2.5, 0, Math.PI * 2);
    ctx.fill();

    function drawCurtain(cx, cw, flip) {
      for (let i = 0; i < cw; i++) {
        const pleat = Math.sin((i / cw) * Math.PI * 4.5);
        const shade = pleat > 0.25 ? '#785757' : (pleat < -0.25 ? '#3b282b' : '#593e41');
        ctx.fillStyle = shade;
        ctx.fillRect(cx + i, 18, 1, 174);
      }
      // Curved bottom hem
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(cx, 190, cw, 2);
      // Warm rim highlight facing window
      ctx.fillStyle = 'rgba(255, 222, 188, 0.18)';
      ctx.fillRect(flip ? cx : cx + cw - 2, 18, 2, 174);
    }
    drawCurtain(114, 22, false);
    drawCurtain(344, 22, true);

    // 6. Framed Wall Prints with soft wall shadows
    function drawFrame(fx, fy, fw, fh, skyC, hillC) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fillRect(fx + 2, fy + 2, fw, fh);
      Art.drawRoundedRect(ctx, fx, fy, fw, fh, 1.5);
      ctx.fillStyle = '#2b1c15';
      ctx.fill();
      ctx.fillStyle = '#e3dac8';
      ctx.fillRect(fx + 2, fy + 2, fw - 4, fh - 4);
      ctx.fillStyle = skyC;
      ctx.fillRect(fx + 4, fy + 4, fw - 8, fh - 12);
      ctx.fillStyle = hillC;
      ctx.beginPath();
      ctx.moveTo(fx + 4, fy + fh - 4);
      ctx.quadraticCurveTo(fx + fw * 0.5, fy + fh - 12, fx + fw - 4, fy + fh - 6);
      ctx.lineTo(fx + fw - 4, fy + fh - 4);
      ctx.closePath();
      ctx.fill();
    }
    drawFrame(14, 38, 28, 36, '#de8f71', '#3e3454');
    drawFrame(386, 40, 32, 40, '#6ba1c7', '#2c4759');
    drawFrame(426, 46, 24, 30, '#e6bb7e', '#5c4238');

    // 7. Bookshelf with soft floor shadow, varied leaning books & organic trailing plant
    Art.drawSoftShadow(ctx, 67, 217, 42, 6, 0.38);
    const bx = 30, by = 82, bw = 74, bh = 132;
    Art.drawWoodPanel(ctx, bx, by, bw, bh, Color.hex('#362116'), Color.hex('#704832'), false, 19);
    const bookColors = ['#ba4b43', '#4d789e', '#d49b44', '#4e825c', '#82568a', '#c96d44', '#5d677a'];
    const rBook = Noise.rng(305);
    for (let s = 0; s < 4; s++) {
      const sy = by + 6 + s * 31;
      ctx.fillStyle = '#21130c';
      ctx.fillRect(bx + 4, sy, bw - 8, 25);
      ctx.fillStyle = '#66412d';
      ctx.fillRect(bx + 3, sy + 25, bw - 6, 3);
      let curX = bx + 6;
      while (curX < bx + bw - 10) {
        const bkW = 3 + Math.floor(rBook() * 4);
        const bkH = 14 + Math.floor(rBook() * 9);
        const col = bookColors[Math.floor(rBook() * bookColors.length)];
        ctx.fillStyle = col;
        Art.drawRoundedRect(ctx, curX, sy + 25 - bkH, bkW, bkH, 0.8);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(curX, sy + 25 - bkH + 1, 1, bkH - 2);
        curX += bkW + 1;
        if (rBook() > 0.84) curX += 4;
      }
    }
    // Trailing pothos plant
    Art.drawRoundedRect(ctx, bx + 46, by - 9, 14, 9, 2);
    ctx.fillStyle = '#9e5439';
    ctx.fill();
    Art.drawFoliageCluster(ctx, bx + 53, by - 14, 15, 9,
      Color.hex('#1d4224'), Color.hex('#3a783f'), Color.hex('#72b85e'), 55);
    // Organic curved vine tendrils
    for (let v = 0; v < 5; v++) {
      const vx = bx + 62 + Math.sin(v * 1.1) * 2;
      const vy = by - 4 + v * 5;
      ctx.fillStyle = v % 2 === 0 ? '#46874a' : '#2f6134';
      Art.drawOrganicBlob(ctx, vx, vy, 2.2, 1.8, 6, 0.2, 90 + v);
      ctx.fill();
    }

    // Bedside wall sconce
    ctx.fillStyle = '#5c4235';
    ctx.fillRect(108, 142, 4, 8);
    Art.drawRoundedRect(ctx, 105, 134, 10, 8, 2);
    ctx.fillStyle = '#ebd09b';
    ctx.fill();

    // 8. Cozy Bed with soft floor shadow, curved pillows, layered duvet folds & knit throw
    Art.drawSoftShadow(ctx, 169, 249, 82, 8, 0.36);
    // Headboard
    Art.drawRoundedRect(ctx, 92, 166, 12, 84, 2);
    ctx.fillStyle = '#472b1b';
    ctx.fill();
    Art.drawWoodPanel(ctx, 93, 167, 10, 82, Color.hex('#3b2316'), Color.hex('#784d34'), false, 60);

    // Curved plush pillows with contact shadows
    Art.drawRoundedRect(ctx, 104, 177, 29, 15, 5);
    ctx.fillStyle = '#d9d2c7';
    ctx.fill();
    ctx.fillStyle = '#b5ab9e';
    ctx.fillRect(106, 187, 25, 4);
    Art.drawRoundedRect(ctx, 123, 179, 17, 13, 4);
    ctx.fillStyle = '#c7937b';
    ctx.fill();
    // Contact shadow between pillows and duvet
    ctx.fillStyle = 'rgba(20, 14, 18, 0.28)';
    ctx.fillRect(104, 191, 38, 2);

    // Curved duvet body with layered folds
    Art.drawRoundedRect(ctx, 104, 192, 140, 42, 5);
    ctx.fillStyle = '#7989a1';
    ctx.fill();
    // Soft highlight & fold shadows on duvet
    ctx.fillStyle = '#8fa0b8';
    ctx.beginPath();
    ctx.moveTo(106, 193);
    ctx.quadraticCurveTo(168, 190, 240, 195);
    ctx.lineTo(240, 206);
    ctx.quadraticCurveTo(168, 202, 106, 206);
    ctx.closePath();
    ctx.fill();

    // Folded duvet cuff with curved edge
    Art.drawRoundedRect(ctx, 132, 191, 22, 40, 3);
    ctx.fillStyle = '#bcc7d6';
    ctx.fill();
    ctx.fillStyle = 'rgba(20, 24, 38, 0.18)';
    ctx.fillRect(154, 192, 2, 39);

    // Knit throw blanket at foot of bed with woven texture & fringe
    Art.drawRoundedRect(ctx, 196, 191, 48, 43, 4);
    ctx.fillStyle = '#6b473b';
    ctx.fill();
    ctx.fillStyle = '#8c5f50';
    for (let tx = 199; tx < 241; tx += 4) {
      ctx.fillRect(tx, 194, 2, 37);
    }
    ctx.fillStyle = 'rgba(255, 225, 195, 0.12)';
    for (let ty = 196; ty < 228; ty += 5) {
      ctx.fillRect(198, ty, 44, 1);
    }

    // Bed frame rail & legs
    Art.drawWoodPanel(ctx, 92, 232, 154, 10, Color.hex('#3b2316'), Color.hex('#70462e'), true, 61);
    ctx.fillStyle = '#2b180e';
    ctx.fillRect(94, 242, 6, 10);
    ctx.fillRect(238, 242, 6, 10);

    // 9. Desk, PC Tower, Monitor, Mug, Lamp & Chair with soft contact shadows
    Art.drawSoftShadow(ctx, 364, 250, 96, 7, 0.35);
    Art.drawWoodPanel(ctx, 268, 194, 188, 9, Color.hex('#472c1c'), Color.hex('#915f40'), true, 70);
    ctx.fillStyle = 'rgba(255, 225, 195, 0.15)';
    ctx.fillRect(268, 194, 188, 1);
    Art.drawWoodPanel(ctx, 272, 203, 8, 49, Color.hex('#362014'), Color.hex('#633e29'), false, 71);
    Art.drawWoodPanel(ctx, 410, 203, 42, 49, Color.hex('#362014'), Color.hex('#633e29'), false, 72);

    // Drawer fronts & metallic handles
    for (let d = 0; d < 3; d++) {
      const dy = 206 + d * 14;
      ctx.fillStyle = '#29170e';
      ctx.fillRect(413, dy, 36, 12);
      ctx.fillStyle = '#5e3b26';
      ctx.fillRect(414, dy + 1, 34, 10);
      ctx.fillStyle = '#d4ac7d';
      ctx.fillRect(427, dy + 5, 8, 2);
    }

    // PC Tower
    Art.drawRoundedRect(ctx, 286, 216, 22, 32, 2);
    ctx.fillStyle = '#1b1e29';
    ctx.fill();
    ctx.fillStyle = '#2d3345';
    ctx.fillRect(288, 218, 18, 28);
    ctx.fillStyle = '#4de8c1';
    ctx.fillRect(291, 222, 3, 2);

    // Monitor with rounded bezel & subtle screen sheen
    ctx.fillStyle = '#1d202b';
    ctx.fillRect(362, 188, 16, 6);
    ctx.fillRect(368, 180, 4, 8);
    Art.drawRoundedRect(ctx, 334, 140, 72, 44, 3);
    ctx.fillStyle = '#181b24';
    ctx.fill();
    Art.drawRoundedRect(ctx, 336, 142, 68, 40, 2);
    ctx.fillStyle = '#2a2f40';
    ctx.fill();

    // Keyboard & mouse with desk contact shadows & key row texture
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(344, 193, 38, 2);
    ctx.fillRect(388, 193, 8, 2);
    Art.drawRoundedRect(ctx, 344, 190, 38, 3.5, 1);
    ctx.fillStyle = '#2c303d';
    ctx.fill();
    ctx.fillStyle = '#484e61';
    for (let kx = 346; kx < 380; kx += 3) {
      ctx.fillRect(kx, 191, 2, 1);
    }
    Art.drawRoundedRect(ctx, 388, 190, 8, 3.5, 1.5);
    ctx.fillStyle = '#3c4152';
    ctx.fill();

    // Rounded Coffee Mug with rim & coffee highlight
    Art.drawRoundedRect(ctx, 416, 185, 8, 9, 2);
    ctx.fillStyle = '#dbc8b6';
    ctx.fill();
    ctx.fillStyle = '#fff5eb';
    ctx.fillRect(417, 186, 2, 7);
    ctx.fillStyle = '#5c3b28';
    ctx.fillRect(417, 185, 6, 1);
    ctx.fillStyle = '#a8917d';
    ctx.fillRect(424, 187, 3, 5);

    // Articulated Desk Lamp with metallic highlight
    ctx.fillStyle = '#383842';
    Art.drawRoundedRect(ctx, 306, 190, 14, 4, 1.5);
    ctx.fill();
    ctx.strokeStyle = '#5c5d6e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(313, 190);
    ctx.lineTo(304, 172);
    ctx.lineTo(318, 158);
    ctx.stroke();
    ctx.fillStyle = '#c77c48';
    ctx.beginPath();
    ctx.moveTo(314, 154);
    ctx.lineTo(327, 161);
    ctx.lineTo(323, 168);
    ctx.lineTo(311, 161);
    ctx.closePath();
    ctx.fill();

    // Desk plant
    drawPotPlant(442, 194, 0.95, 43);

    // Chair with curved backrest
    Art.drawSoftShadow(ctx, 353, 251, 20, 4, 0.35);
    ctx.fillStyle = '#1f212b';
    ctx.fillRect(338, 228, 4, 24);
    ctx.fillRect(364, 228, 4, 24);
    Art.drawRoundedRect(ctx, 334, 224, 38, 5, 2);
    ctx.fillStyle = '#3d2e2b';
    ctx.fill();
    Art.drawRoundedRect(ctx, 334, 192, 26, 26, 4);
    ctx.fillStyle = '#523d38';
    ctx.fill();
    ctx.fillStyle = '#302421';
    ctx.fillRect(336, 218, 4, 6);
    ctx.fillRect(354, 218, 4, 6);

    return surf;
  }

  function drawCityWindow(eng, dt, elapsed, entities, roomCache, halftone) {
    const ctx = eng.buffer.ctx;
    const tNorm = ((elapsed % CYCLE_SEC) + CYCLE_SEC) % CYCLE_SEC / CYCLE_SEC;
    const ph = samplePhase(tNorm);

    // 1. OUTDOOR WINDOW LAYER
    ctx.save();
    ctx.beginPath();
    ctx.rect(WIN.x, WIN.y, WIN.w, WIN.h);
    ctx.clip();

    const skyG = ctx.createLinearGradient(0, WIN.y, 0, WIN.y + WIN.h);
    skyG.addColorStop(0, Color.css(ph.skyTop));
    skyG.addColorStop(0.55, Color.css(ph.skyMid));
    skyG.addColorStop(1, Color.css(ph.skyBot));
    ctx.fillStyle = skyG;
    ctx.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);

    if (ph.starAmt > 0.02) {
      for (let i = 0; i < entities.stars.length; i++) {
        const st = entities.stars[i];
        const tw = 0.45 + 0.55 * Math.sin(elapsed * st.speed + st.phase);
        ctx.globalAlpha = ph.starAmt * tw;
        ctx.fillStyle = st.tint;
        ctx.fillRect(st.x, st.y, 1, 1);
        if (st.big && tw > 0.75) {
          ctx.fillRect(st.x - 1, st.y, 3, 1);
          ctx.fillRect(st.x, st.y - 1, 1, 3);
        }
      }
      ctx.globalAlpha = 1;

      const sCycle = elapsed % 14;
      if (sCycle < 0.9 && ph.starAmt > 0.5) {
        const p = sCycle / 0.9;
        const sx = WIN.x + 40 + p * 120;
        const sy = WIN.y + 12 + p * 44;
        ctx.strokeStyle = `rgba(255, 245, 210, ${(1 - p) * ph.starAmt})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 18, sy - 7);
        ctx.stroke();
      }
    }

    if (tNorm < 0.58) {
      const sunP = tNorm / 0.58;
      const sx = WIN.x + 24 + sunP * (WIN.w - 48);
      const sy = WIN.y + 84 - Math.sin(sunP * Math.PI) * 56;
      const gRad = ctx.createRadialGradient(sx, sy, 2, sx, sy, 32);
      gRad.addColorStop(0, Color.css(ph.sunCol, 0.95));
      gRad.addColorStop(0.35, Color.css(ph.sunGlow, 0.45));
      gRad.addColorStop(1, Color.css(ph.sunGlow, 0));
      ctx.fillStyle = gRad;
      ctx.fillRect(sx - 34, sy - 34, 68, 68);
      ctx.fillStyle = Color.css(ph.sunCol);
      ctx.beginPath();
      ctx.arc(Math.round(sx), Math.round(sy), 8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const moonP = (tNorm - 0.58) / 0.42;
      const mx = WIN.x + 28 + moonP * (WIN.w - 56);
      const my = WIN.y + 72 - Math.sin(moonP * Math.PI) * 44;
      const mRad = ctx.createRadialGradient(mx, my, 2, mx, my, 24);
      mRad.addColorStop(0, 'rgba(220, 232, 255, 0.55)');
      mRad.addColorStop(1, 'rgba(120, 150, 220, 0)');
      ctx.fillStyle = mRad;
      ctx.fillRect(mx - 26, my - 26, 52, 52);
      ctx.fillStyle = '#e8f0ff';
      ctx.beginPath();
      ctx.arc(Math.round(mx), Math.round(my), 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = Color.css(ph.skyTop, 0.85);
      ctx.beginPath();
      ctx.arc(Math.round(mx + 3), Math.round(my - 2), 6, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < entities.clouds.length; i++) {
      const cl = entities.clouds[i];
      const cx = WIN.x - 45 + ((cl.x - WIN.x + elapsed * cl.speed) % (WIN.w + 90));
      Art.drawCloud(ctx, cx, cl.y, cl.rx, cl.ry, ph.cloudDark, ph.cloudLit, 0.88, cl.seed);
    }

    for (let i = 0; i < SKYLINE.length; i++) {
      const b = SKYLINE[i];
      Art.drawSkyscraper(ctx, b, ph, ph.winLitAmt, b.seed);
    }

    if (ph.winLitAmt > 0.45 && Math.sin(elapsed * 3.8) > 0.15) {
      ctx.fillStyle = '#ff4444';
      ctx.fillRect(197, 52, 2, 2);
      ctx.fillRect(218, 53, 2, 2);
    }

    if (tNorm < 0.72) {
      const flockX = WIN.x - 24 + ((elapsed * 14) % (WIN.w + 80));
      const flockY = WIN.y + 28 + Math.sin(elapsed * 0.7) * 6;
      ctx.fillStyle = Color.css(ph.bldgNear, 0.82);
      for (let i = 0; i < entities.birds.length; i++) {
        const bd = entities.birds[i];
        const flap = Math.sin(elapsed * 7.5 + bd.phase) > 0 ? -1 : 1;
        const bx = Math.round(flockX + bd.ox);
        const by = Math.round(flockY + bd.oy);
        ctx.fillRect(bx, by, 1, 1);
        ctx.fillRect(bx - 1, by + flap, 1, 1);
        ctx.fillRect(bx + 1, by + flap, 1, 1);
      }
    }

    // Subtle glass reflection streaks & restrained interior reflections at dusk/night
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.beginPath();
    ctx.moveTo(148, WIN.y); ctx.lineTo(164, WIN.y);
    ctx.lineTo(140, WIN.y + WIN.h); ctx.lineTo(132, WIN.y + WIN.h);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(240, WIN.y); ctx.lineTo(256, WIN.y);
    ctx.lineTo(212, WIN.y + WIN.h); ctx.lineTo(196, WIN.y + WIN.h);
    ctx.closePath(); ctx.fill();

    if (ph.lampAmt > 0.15) {
      const reflA = ph.lampAmt * 0.08;
      // Ghosted monitor glow reflection on right pane
      ctx.fillStyle = `rgba(107, 232, 200, ${(reflA * 0.85).toFixed(3)})`;
      ctx.fillRect(306, 134, 32, 22);
      // Ghosted warm desk lamp reflection on center-right pane
      const rg = ctx.createRadialGradient(284, 152, 2, 284, 152, 24);
      rg.addColorStop(0, `rgba(255, 210, 120, ${(reflA * 1.4).toFixed(3)})`);
      rg.addColorStop(1, 'rgba(255, 180, 90, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(260, 128, 48, 48);
    }

    ctx.restore();

    // 2. STATIC ROOM INTERIOR
    ctx.drawImage(roomCache.canvas, 0, 0);

    // Subtle curtain breeze on inner edges
    const breeze = Math.sin(elapsed * 1.35) * 1.4;
    ctx.fillStyle = 'rgba(120, 87, 87, 0.55)';
    ctx.fillRect(Math.round(135 + breeze), 26, 2, 166);
    ctx.fillRect(Math.round(342 - breeze), 26, 2, 166);

    // 3. DIRECTIONAL AMBIENT FALLOFF & CAST SUNLIGHT SHAFT
    if (ph.ambientCol[3] > 0.01) {
      ctx.save();
      const ambGrad = ctx.createRadialGradient(240 + ph.beamShift * 0.5, 118, 45, 240, 135, 310);
      ambGrad.addColorStop(0, `rgba(${ph.ambientCol[0]|0},${ph.ambientCol[1]|0},${ph.ambientCol[2]|0},${(ph.ambientCol[3] * 0.55).toFixed(3)})`);
      ambGrad.addColorStop(1, `rgba(${ph.ambientCol[0]|0},${ph.ambientCol[1]|0},${ph.ambientCol[2]|0},${(ph.ambientCol[3] * 1.18).toFixed(3)})`);
      ctx.fillStyle = ambGrad;
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.rect(WIN.x, WIN.y, WIN.w, WIN.h);
      ctx.fill('evenodd');
      ctx.restore();
    }

    if (ph.beamCol[3] > 0.01) {
      const shift = ph.beamShift;
      const beamGrad = ctx.createLinearGradient(0, WIN.y + WIN.h, 0, H);
      beamGrad.addColorStop(0, `rgba(${ph.beamCol[0]|0},${ph.beamCol[1]|0},${ph.beamCol[2]|0},${ph.beamCol[3].toFixed(3)})`);
      beamGrad.addColorStop(1, `rgba(${ph.beamCol[0]|0},${ph.beamCol[1]|0},${ph.beamCol[2]|0},${(ph.beamCol[3] * 0.35).toFixed(3)})`);
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(WIN.x + 8, WIN.y + WIN.h);
      ctx.lineTo(WIN.x + WIN.w - 8, WIN.y + WIN.h);
      ctx.lineTo(WIN.x + WIN.w + 30 + shift, H);
      ctx.lineTo(WIN.x - 32 + shift, H);
      ctx.closePath();
      ctx.fill();
    }

    // Floating dust motes
    for (let i = 0; i < entities.motes.length; i++) {
      const m = entities.motes[i];
      const mx = 105 + ((m.x - 105 + elapsed * m.vx) % 275);
      const my = 95 + ((m.y - 95 + elapsed * m.vy + 145 * 10) % 145);
      const alpha = 0.20 + 0.26 * Math.sin(elapsed * 2.0 + m.phase);
      ctx.fillStyle = `rgba(255, 240, 200, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(mx), Math.round(my), m.size, m.size);
    }

    // 4. MONITOR CODE, MUG STEAM & WARM LAMP POOLS
    const scrollOff = Math.floor(elapsed * 2.4) % 6;
    for (let row = 0; row < 5; row++) {
      const ly = 147 + row * 6;
      const lw = 14 + (((row + scrollOff) * 19) % 34);
      ctx.fillStyle = row === 2 ? '#ffd269' : '#6be8c8';
      ctx.fillRect(341, ly, lw, 2);
    }

    for (let s = 0; s < 3; s++) {
      const sp = (elapsed * 0.65 + s * 0.33) % 1;
      const sx = 419 + Math.sin(sp * 6 + s) * 2;
      const sy = 183 - sp * 14;
      ctx.fillStyle = `rgba(255, 245, 235, ${((1 - sp) * 0.42).toFixed(2)})`;
      ctx.fillRect(Math.round(sx), Math.round(sy), 1, 2);
    }

    if (ph.lampAmt > 0.05) {
      // Directional conical desk lamp beam illuminating desk, keyboard & chair
      const coneG = ctx.createLinearGradient(322, 164, 345, 224);
      coneG.addColorStop(0, `rgba(255, 224, 145, ${(0.38 * ph.lampAmt).toFixed(3)})`);
      coneG.addColorStop(1, 'rgba(255, 175, 85, 0)');
      ctx.fillStyle = coneG;
      ctx.beginPath();
      ctx.moveTo(316, 164);
      ctx.lineTo(327, 164);
      ctx.lineTo(378, 214);
      ctx.lineTo(286, 214);
      ctx.closePath();
      ctx.fill();

      // Warm reflected bounce light across nearby monitor bezel, desk top & mug
      const lg = ctx.createRadialGradient(326, 172, 2, 336, 186, 72);
      lg.addColorStop(0, `rgba(255, 215, 130, ${(0.44 * ph.lampAmt).toFixed(3)})`);
      lg.addColorStop(0.5, `rgba(255, 175, 85, ${(0.20 * ph.lampAmt).toFixed(3)})`);
      lg.addColorStop(1, 'rgba(255, 160, 70, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(264, 114, 144, 140);

      // Warm desk-edge rim highlight near lamp
      ctx.fillStyle = `rgba(255, 222, 150, ${(0.28 * ph.lampAmt).toFixed(3)})`;
      ctx.fillRect(284, 194, 108, 1);

      ctx.fillStyle = `rgba(255, 242, 185, ${ph.lampAmt.toFixed(2)})`;
      ctx.fillRect(317, 162, 6, 4);

      const sg = ctx.createRadialGradient(110, 138, 1, 110, 145, 32);
      sg.addColorStop(0, `rgba(255, 210, 130, ${(0.45 * ph.lampAmt).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(255, 170, 80, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(78, 114, 64, 62);
    }

    // 5. CRISP PIXEL-ILLUSTRATION GRADE + SUBTLE MICRO-DITHER
    halftone.processEngine(eng);
  }

  L.createCityScene = function (canvas, options) {
    const opts = options || {};
    const isThumb = opts.targetCols && opts.targetCols <= 120;
    const entities = createEntities();
    const roomCache = buildRoomCache();
    const halftone = Appearance.createHalftoneProcessor({
      ditherStrength: 4.0,
      halftoneStrength: 0.0,
      contrast: 1.07,
      sat: 1.08,
      edgeThreshold: 0.06
    });

    return new SceneEngine(canvas, {
      width: W,
      height: H,
      fps: isThumb ? 12 : 30,
      timeOffset: opts.timeOffset || 0,
      onRender(eng, dt, elapsed) {
        drawCityWindow(eng, dt, elapsed, entities, roomCache, halftone);
      }
    });
  };
})(window);
