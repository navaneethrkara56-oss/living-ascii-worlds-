/**
 * Living ASCII Worlds — Scene I: The City Window (Rebuilt Hybrid Engine)
 * High-resolution 480x270 procedural pixel-art + edge-preserving halftone illustration.
 * Pure JavaScript Canvas 2D — no external images or pre-rendered assets.
 */
(function (global) {
  'use strict';

  const L = global.LivingASCII;
  const { Color, Noise, Art, SceneEngine, Appearance } = L;

  const W = 480;
  const H = 270;
  const CYCLE_SEC = 120;

  // Window opening bounds in 480x270 space
  const WIN = { x: 132, y: 26, w: 216, h: 158 };

  // 4-phase sky & lighting keyframes (Morning, Noon, Evening, Night)
  const PHASES = [
    {
      name: 'MORNING',
      skyTop: Color.hex('#4b79b8'), skyMid: Color.hex('#8ab4d8'), skyBot: Color.hex('#f7c69e'),
      cloudLit: Color.hex('#ffe5c4'), cloudDark: Color.hex('#9aa6c4'),
      bldgFar: Color.hex('#697394'), bldgFarLit: Color.hex('#b89ea6'),
      bldgMid: Color.hex('#49506e'), bldgMidLit: Color.hex('#967c8a'),
      bldgNear: Color.hex('#2d3247'), bldgNearLit: Color.hex('#6e5c6b'),
      winDark: Color.hex('#3c435c'), winLit: Color.hex('#ffe299'),
      sunCol: Color.hex('#fff0bd'), sunGlow: Color.hex('#ffbd7a'),
      roomTint: [255, 240, 224, 0.08], beamCol: [255, 228, 175, 0.16],
      winLitAmt: 0.12, lampAmt: 0.15, starAmt: 0.0
    },
    {
      name: 'NOON',
      skyTop: Color.hex('#2a6ec4'), skyMid: Color.hex('#5ca6e6'), skyBot: Color.hex('#b7e0f5'),
      cloudLit: Color.hex('#ffffff'), cloudDark: Color.hex('#9dbbd9'),
      bldgFar: Color.hex('#5f789c'), bldgFarLit: Color.hex('#9cb3cc'),
      bldgMid: Color.hex('#415370'), bldgMidLit: Color.hex('#788da8'),
      bldgNear: Color.hex('#283447'), bldgNearLit: Color.hex('#52647d'),
      winDark: Color.hex('#394b66'), winLit: Color.hex('#d8ecff'),
      sunCol: Color.hex('#fffbe0'), sunGlow: Color.hex('#bfe6ff'),
      roomTint: [240, 248, 255, 0.04], beamCol: [255, 250, 225, 0.14],
      winLitAmt: 0.04, lampAmt: 0.0, starAmt: 0.0
    },
    {
      name: 'EVENING',
      skyTop: Color.hex('#2b1d4a'), skyMid: Color.hex('#b3425c'), skyBot: Color.hex('#ff944d'),
      cloudLit: Color.hex('#ffad75'), cloudDark: Color.hex('#7d3854'),
      bldgFar: Color.hex('#49335c'), bldgFarLit: Color.hex('#995870'),
      bldgMid: Color.hex('#2b203d'), bldgMidLit: Color.hex('#6e3f58'),
      bldgNear: Color.hex('#171426'), bldgNearLit: Color.hex('#523248'),
      winDark: Color.hex('#28243d'), winLit: Color.hex('#ffd269'),
      sunCol: Color.hex('#ffd373'), sunGlow: Color.hex('#ff6b4a'),
      roomTint: [65, 36, 58, 0.22], beamCol: [255, 148, 82, 0.18],
      winLitAmt: 0.65, lampAmt: 0.72, starAmt: 0.35
    },
    {
      name: 'NIGHT',
      skyTop: Color.hex('#0a0e1f'), skyMid: Color.hex('#141d38'), skyBot: Color.hex('#243254'),
      cloudLit: Color.hex('#364973'), cloudDark: Color.hex('#182138'),
      bldgFar: Color.hex('#182038'), bldgFarLit: Color.hex('#2e3d61'),
      bldgMid: Color.hex('#111729'), bldgMidLit: Color.hex('#232e4a'),
      bldgNear: Color.hex('#090c17'), bldgNearLit: Color.hex('#182036'),
      winDark: Color.hex('#121829'), winLit: Color.hex('#ffcf66'),
      sunCol: Color.hex('#e6eeff'), sunGlow: Color.hex('#6a85c4'),
      roomTint: [10, 14, 30, 0.48], beamCol: [130, 165, 235, 0.08],
      winLitAmt: 0.88, lampAmt: 1.0, starAmt: 1.0
    }
  ];

  // Skyline architectural definitions (relative to full canvas, clipped to window)
  const SKYLINE = [
    // Far layer (depth 0)
    { x: 130, y: 78,  w: 28, h: 112, crown: 'flat',   style: 'grid',  depth: 0, seed: 11 },
    { x: 162, y: 58,  w: 34, h: 132, crown: 'dome',   style: 'tall',  depth: 0, seed: 12 },
    { x: 204, y: 66,  w: 30, h: 124, crown: 'spire',  style: 'bands', depth: 0, seed: 13 },
    { x: 244, y: 52,  w: 36, h: 138, crown: 'setback',style: 'grid',  depth: 0, seed: 14 },
    { x: 290, y: 70,  w: 32, h: 120, crown: 'slant',  style: 'tall',  depth: 0, seed: 15 },
    { x: 324, y: 62,  w: 28, h: 128, crown: 'flat',   style: 'bands', depth: 0, seed: 16 },
    // Mid layer (depth 1)
    { x: 144, y: 86,  w: 34, h: 104, crown: 'watertower', style: 'grid',  depth: 1, seed: 21 },
    { x: 184, y: 64,  w: 38, h: 126, crown: 'spire',      style: 'bands', depth: 1, seed: 22 },
    { x: 226, y: 80,  w: 36, h: 110, crown: 'slant',      style: 'tall',  depth: 1, seed: 23 },
    { x: 268, y: 60,  w: 40, h: 130, crown: 'setback',    style: 'grid',  depth: 1, seed: 24 },
    { x: 312, y: 84,  w: 36, h: 106, crown: 'dome',       style: 'bands', depth: 1, seed: 25 },
    // Near foreground towers (depth 2)
    { x: 132, y: 108, w: 32, h: 82,  crown: 'flat',       style: 'bands', depth: 2, seed: 31 },
    { x: 196, y: 94,  w: 42, h: 96,  crown: 'watertower', style: 'grid',  depth: 2, seed: 32 },
    { x: 252, y: 102, w: 36, h: 88,  crown: 'slant',      style: 'tall',  depth: 2, seed: 33 },
    { x: 300, y: 96,  w: 44, h: 94,  crown: 'setback',    style: 'grid',  depth: 2, seed: 34 }
  ];

  // Deterministic stars, clouds, dust motes, birds
  function createEntities() {
    const r = Noise.rng(4201);
    const stars = [];
    for (let i = 0; i < 42; i++) {
      stars.push({
        x: WIN.x + 6 + Math.floor(r() * (WIN.w - 12)),
        y: WIN.y + 4 + Math.floor(r() * 76),
        phase: r() * Math.PI * 2,
        speed: 1.5 + r() * 2.5,
        big: r() > 0.82,
        tint: r() > 0.7 ? '#ffdca8' : (r() > 0.4 ? '#cfe4ff' : '#ffffff')
      });
    }
    const clouds = [
      { x: 165, y: 50, rx: 32, ry: 11, speed: 2.2, seed: 101 },
      { x: 245, y: 40, rx: 40, ry: 13, speed: 1.6, seed: 102 },
      { x: 315, y: 56, rx: 28, ry: 10, speed: 2.7, seed: 103 }
    ];
    const motes = [];
    for (let i = 0; i < 18; i++) {
      motes.push({
        x: 110 + r() * 270,
        y: 95 + r() * 145,
        vx: 1.8 + r() * 2.5,
        vy: -1.0 - r() * 1.6,
        phase: r() * Math.PI * 2,
        size: r() > 0.65 ? 2 : 1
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
    const s = f * f * (3 - 2 * f); // smoothstep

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
      roomTint: lerpArr(a.roomTint, b.roomTint),
      beamCol: lerpArr(a.beamCol, b.beamCol),
      winLitAmt: a.winLitAmt + (b.winLitAmt - a.winLitAmt) * s,
      lampAmt: a.lampAmt + (b.lampAmt - a.lampAmt) * s,
      starAmt: a.starAmt + (b.starAmt - a.starAmt) * s
    };
  }

  /**
   * Build cached static room interior + furniture layer (480x270) with transparent window hole.
   */
  function buildRoomCache() {
    const surf = Art.createSurface(W, H);
    const ctx = surf.ctx;

    // 1. Walls & subtle vertical wallpaper stripes
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 214);
    wallGrad.addColorStop(0, '#4f3a36');
    wallGrad.addColorStop(1, '#3b2b29');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, W, 214);

    ctx.fillStyle = 'rgba(255, 225, 195, 0.03)';
    for (let x = 0; x < W; x += 12) {
      ctx.fillRect(x, 0, 4, 214);
    }

    // Ceiling molding & baseboard
    ctx.fillStyle = '#2d1f1d';
    ctx.fillRect(0, 0, W, 8);
    ctx.fillStyle = '#5e453d';
    ctx.fillRect(0, 8, W, 2);
    ctx.fillStyle = '#2a1d19';
    ctx.fillRect(0, 206, W, 8);
    ctx.fillStyle = '#543c32';
    ctx.fillRect(0, 206, W, 2);

    // 2. Wood plank floor
    Art.drawWoodPanel(ctx, 0, 214, W, H - 214, Color.hex('#362318'), Color.hex('#5c3e2b'), true, 77);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    for (let y = 214; y < H; y += 11) {
      ctx.fillRect(0, y, W, 1);
    }
    const rFloor = Noise.rng(801);
    for (let y = 214, row = 0; y < H; y += 11, row++) {
      let x = (row % 2) * 28;
      while (x < W) {
        ctx.fillRect(x, y, 1, 11);
        x += 48 + Math.floor(rFloor() * 24);
      }
    }

    // Woven rug under bed/desk
    ctx.fillStyle = '#4f353d';
    ctx.fillRect(108, 224, 212, 34);
    ctx.fillStyle = '#734f57';
    ctx.fillRect(112, 227, 204, 28);
    ctx.fillStyle = '#99706d';
    ctx.fillRect(114, 229, 200, 2);
    ctx.fillRect(114, 251, 200, 2);

    // 3. Punch clean transparent window opening BEFORE drawing frame & mullions
    ctx.clearRect(WIN.x, WIN.y, WIN.w, WIN.h);

    // 4. Window outer frame, mullions & sill
    const woodDark = Color.hex('#3d271a');
    const woodLit = Color.hex('#785038');
    // Outer trim
    Art.drawWoodPanel(ctx, WIN.x - 6, WIN.y - 6, WIN.w + 12, 6, woodDark, woodLit, true, 1);
    Art.drawWoodPanel(ctx, WIN.x - 6, WIN.y, 6, WIN.h, woodDark, woodLit, false, 2);
    Art.drawWoodPanel(ctx, WIN.x + WIN.w, WIN.y, 6, WIN.h, woodDark, woodLit, false, 3);
    // Inner mullions (3 panes: left 132..178, center 182..298, right 302..348)
    Art.drawWoodPanel(ctx, 178, WIN.y, 4, WIN.h, woodDark, woodLit, false, 4);
    Art.drawWoodPanel(ctx, 298, WIN.y, 4, WIN.h, woodDark, woodLit, false, 5);
    // Horizontal lower transoms on side panes
    ctx.fillStyle = '#4a3021';
    ctx.fillRect(WIN.x, 128, 46, 3);
    ctx.fillRect(302, 128, 46, 3);
    // Sill
    Art.drawWoodPanel(ctx, WIN.x - 10, WIN.y + WIN.h, WIN.w + 20, 6, woodDark, Color.hex('#8f6246'), true, 6);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(WIN.x - 8, WIN.y + WIN.h + 6, WIN.w + 16, 3);

    // Window plants on sill
    function drawPotPlant(px, py, scale, seed) {
      ctx.fillStyle = '#9c5439';
      ctx.fillRect(px - 5, py - 8, 10, 8);
      ctx.fillStyle = '#bd6c4a';
      ctx.fillRect(px - 6, py - 10, 12, 3);
      Art.drawFoliageCluster(ctx, px, py - 13, 8 * scale, 6 * scale,
        Color.hex('#224729'), Color.hex('#3f7a43'), Color.hex('#73b360'), seed);
    }
    drawPotPlant(156, WIN.y + WIN.h, 1.0, 41);
    drawPotPlant(322, WIN.y + WIN.h, 0.9, 42);

    // Curtain rod & pleated curtains
    ctx.fillStyle = '#241814';
    ctx.fillRect(110, 16, 260, 3);
    ctx.fillStyle = '#6b4f3d';
    ctx.fillRect(110, 16, 260, 1);
    ctx.fillRect(108, 15, 3, 5);
    ctx.fillRect(369, 15, 3, 5);

    function drawCurtain(cx, cw, flip) {
      for (let i = 0; i < cw; i++) {
        const pleat = Math.sin((i / cw) * Math.PI * 5);
        const shade = pleat > 0.2 ? '#735454' : (pleat < -0.2 ? '#3d2a2d' : '#573d40');
        ctx.fillStyle = shade;
        ctx.fillRect(cx + i, 18, 1, 176);
      }
      // Rim highlight facing window
      ctx.fillStyle = 'rgba(255, 218, 185, 0.16)';
      ctx.fillRect(flip ? cx : cx + cw - 2, 18, 2, 176);
    }
    drawCurtain(114, 22, false);
    drawCurtain(344, 22, true);

    // 5. Framed Wall Prints
    function drawFrame(fx, fy, fw, fh, skyC, hillC) {
      ctx.fillStyle = '#2b1c15';
      ctx.fillRect(fx, fy, fw, fh);
      ctx.fillStyle = '#ded4c3';
      ctx.fillRect(fx + 2, fy + 2, fw - 4, fh - 4);
      ctx.fillStyle = skyC;
      ctx.fillRect(fx + 4, fy + 4, fw - 8, fh - 12);
      ctx.fillStyle = hillC;
      ctx.fillRect(fx + 4, fy + fh - 10, fw - 8, 6);
    }
    drawFrame(14, 38, 28, 36, '#d98a6c', '#3d3352');
    drawFrame(386, 40, 32, 40, '#6a9ec4', '#2d4759');
    drawFrame(426, 46, 24, 30, '#e3b87b', '#5c4238');

    // 6. Bookshelf (Left wall x: 30..104, y: 80..216)
    const bx = 30, by = 82, bw = 74, bh = 132;
    Art.drawWoodPanel(ctx, bx, by, bw, bh, Color.hex('#362116'), Color.hex('#6e4630'), false, 19);
    const bookColors = ['#b84a42', '#4c759c', '#d19843', '#4e805b', '#7f5487', '#c76c44', '#5c667a'];
    const rBook = Noise.rng(305);
    for (let s = 0; s < 4; s++) {
      const sy = by + 6 + s * 31;
      ctx.fillStyle = '#24150e';
      ctx.fillRect(bx + 4, sy, bw - 8, 25);
      ctx.fillStyle = '#633f2b';
      ctx.fillRect(bx + 3, sy + 25, bw - 6, 3);
      let curX = bx + 6;
      while (curX < bx + bw - 10) {
        const bkW = 3 + Math.floor(rBook() * 4);
        const bkH = 14 + Math.floor(rBook() * 9);
        const col = bookColors[Math.floor(rBook() * bookColors.length)];
        ctx.fillStyle = col;
        ctx.fillRect(curX, sy + 25 - bkH, bkW, bkH);
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(curX, sy + 25 - bkH, 1, bkH);
        curX += bkW + 1;
        if (rBook() > 0.85) curX += 4;
      }
    }
    // Trailing pothos plant on top of bookshelf
    ctx.fillStyle = '#995238';
    ctx.fillRect(bx + 46, by - 9, 14, 9);
    Art.drawFoliageCluster(ctx, bx + 53, by - 14, 15, 9,
      Color.hex('#1f4526'), Color.hex('#3a753f'), Color.hex('#6db05b'), 55);
    // Hanging vine tendrils
    ctx.fillStyle = '#3a753f';
    for (let v = 0; v < 5; v++) {
      const vy = by - 4 + v * 5;
      ctx.fillRect(bx + 62 + (v % 2) * 2, vy, 3, 3);
    }

    // Bedside wall sconce (above headboard)
    ctx.fillStyle = '#5c4235';
    ctx.fillRect(108, 142, 4, 8);
    ctx.fillStyle = '#e8c48e';
    ctx.fillRect(105, 134, 10, 8);

    // 7. Cozy Bed (x: 92..246, y: 184..252)
    // Headboard
    Art.drawWoodPanel(ctx, 92, 166, 12, 84, Color.hex('#3b2316'), Color.hex('#784d34'), false, 60);
    // Pillows
    ctx.fillStyle = '#d6cfc4';
    ctx.fillRect(104, 178, 28, 14);
    ctx.fillStyle = '#b5ab9e';
    ctx.fillRect(104, 187, 28, 5);
    ctx.fillStyle = '#c49078';
    ctx.fillRect(124, 180, 16, 12);
    // Mattress & Duvet
    ctx.fillStyle = '#7c8ca3';
    ctx.fillRect(104, 192, 140, 42);
    // Folded duvet cuff
    ctx.fillStyle = '#b8c3d1';
    ctx.fillRect(132, 192, 22, 38);
    // Knit throw blanket at foot of bed
    ctx.fillStyle = '#6b473b';
    ctx.fillRect(198, 192, 46, 42);
    ctx.fillStyle = '#8a5d4e';
    for (let tx = 200; tx < 242; tx += 4) {
      ctx.fillRect(tx, 194, 2, 38);
    }
    // Bed frame rail & legs
    Art.drawWoodPanel(ctx, 92, 232, 154, 10, Color.hex('#3b2316'), Color.hex('#70462e'), true, 61);
    ctx.fillStyle = '#2b180e';
    ctx.fillRect(94, 242, 6, 10);
    ctx.fillRect(238, 242, 6, 10);

    // 8. Desk, Monitor, Chair, Lamp & Mug (x: 268..458, y: 170..254)
    // Desk top & drawers
    Art.drawWoodPanel(ctx, 268, 194, 188, 9, Color.hex('#472c1c'), Color.hex('#8f5d3e'), true, 70);
    Art.drawWoodPanel(ctx, 272, 203, 8, 49, Color.hex('#362014'), Color.hex('#633e29'), false, 71);
    Art.drawWoodPanel(ctx, 410, 203, 42, 49, Color.hex('#362014'), Color.hex('#633e29'), false, 72);
    // Drawer fronts & handles
    for (let d = 0; d < 3; d++) {
      const dy = 206 + d * 14;
      ctx.fillStyle = '#29170e';
      ctx.fillRect(413, dy, 36, 12);
      ctx.fillStyle = '#5c3925';
      ctx.fillRect(414, dy + 1, 34, 10);
      ctx.fillStyle = '#cfa778';
      ctx.fillRect(427, dy + 5, 8, 2);
    }
    // PC Tower on lower shelf
    ctx.fillStyle = '#1b1e29';
    ctx.fillRect(286, 216, 22, 32);
    ctx.fillStyle = '#2d3345';
    ctx.fillRect(288, 218, 18, 28);
    ctx.fillStyle = '#4de8c1';
    ctx.fillRect(291, 222, 3, 2);

    // Monitor
    ctx.fillStyle = '#1d202b';
    ctx.fillRect(362, 188, 16, 6);
    ctx.fillRect(368, 180, 4, 8);
    ctx.fillStyle = '#181b24';
    ctx.fillRect(334, 140, 72, 44);
    ctx.fillStyle = '#2b3040';
    ctx.fillRect(336, 142, 68, 40);

    // Keyboard & mouse
    ctx.fillStyle = '#272a36';
    ctx.fillRect(344, 191, 38, 3);
    ctx.fillStyle = '#383d4d';
    ctx.fillRect(388, 191, 8, 3);

    // Coffee mug
    ctx.fillStyle = '#d9c5b2';
    ctx.fillRect(416, 185, 8, 9);
    ctx.fillStyle = '#a8917d';
    ctx.fillRect(424, 187, 3, 5);

    // Desk lamp base & articulated arm
    ctx.fillStyle = '#383842';
    ctx.fillRect(306, 190, 14, 4);
    ctx.strokeStyle = '#595a69';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(313, 190);
    ctx.lineTo(304, 172);
    ctx.lineTo(318, 158);
    ctx.stroke();
    ctx.fillStyle = '#c47b47';
    ctx.beginPath();
    ctx.moveTo(314, 154);
    ctx.lineTo(327, 161);
    ctx.lineTo(323, 168);
    ctx.lineTo(311, 161);
    ctx.closePath();
    ctx.fill();

    // Desk plant (far right)
    drawPotPlant(442, 194, 0.95, 43);

    // Chair (in front of desk)
    ctx.fillStyle = '#1f212b';
    ctx.fillRect(338, 228, 4, 24);
    ctx.fillRect(364, 228, 4, 24);
    ctx.fillStyle = '#3a2c29';
    ctx.fillRect(334, 224, 38, 5);
    ctx.fillStyle = '#4f3b36';
    ctx.fillRect(334, 192, 26, 26);
    ctx.fillStyle = '#302421';
    ctx.fillRect(336, 218, 4, 6);
    ctx.fillRect(354, 218, 4, 6);

    return surf;
  }

  function drawCityWindow(eng, dt, elapsed, entities, roomCache, halftone) {
    const ctx = eng.buffer.ctx;
    const tNorm = ((elapsed % CYCLE_SEC) + CYCLE_SEC) % CYCLE_SEC / CYCLE_SEC;
    const ph = samplePhase(tNorm);

    // ---------------------------------------------------------
    // 1. OUTDOOR WINDOW LAYER (Clipped to WIN)
    // ---------------------------------------------------------
    ctx.save();
    ctx.beginPath();
    ctx.rect(WIN.x, WIN.y, WIN.w, WIN.h);
    ctx.clip();

    // Sky gradient
    const skyG = ctx.createLinearGradient(0, WIN.y, 0, WIN.y + WIN.h);
    skyG.addColorStop(0, Color.css(ph.skyTop));
    skyG.addColorStop(0.55, Color.css(ph.skyMid));
    skyG.addColorStop(1, Color.css(ph.skyBot));
    ctx.fillStyle = skyG;
    ctx.fillRect(WIN.x, WIN.y, WIN.w, WIN.h);

    // Stars & shooting star at dusk/night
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

      // Periodic shooting star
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

    // Sun (tNorm 0.0 -> 0.56) or Moon (tNorm 0.56 -> 1.0)
    if (tNorm < 0.58) {
      const sunP = tNorm / 0.58;
      const sx = WIN.x + 24 + sunP * (WIN.w - 48);
      const sy = WIN.y + 84 - Math.sin(sunP * Math.PI) * 56;
      const gRad = ctx.createRadialGradient(sx, sy, 2, sx, sy, 30);
      gRad.addColorStop(0, Color.css(ph.sunCol, 0.95));
      gRad.addColorStop(0.35, Color.css(ph.sunGlow, 0.45));
      gRad.addColorStop(1, Color.css(ph.sunGlow, 0));
      ctx.fillStyle = gRad;
      ctx.fillRect(sx - 32, sy - 32, 64, 64);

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
      // Subtle crescent shadow
      ctx.fillStyle = Color.css(ph.skyTop, 0.85);
      ctx.beginPath();
      ctx.arc(Math.round(mx + 3), Math.round(my - 2), 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Parallax sculpted clouds
    for (let i = 0; i < entities.clouds.length; i++) {
      const cl = entities.clouds[i];
      const cx = WIN.x - 45 + ((cl.x - WIN.x + elapsed * cl.speed) % (WIN.w + 90));
      Art.drawCloud(ctx, cx, cl.y, cl.rx, cl.ry, ph.cloudDark, ph.cloudLit, 0.86, cl.seed);
    }

    // Skyline 3 depth layers
    for (let i = 0; i < SKYLINE.length; i++) {
      const b = SKYLINE[i];
      Art.drawSkyscraper(ctx, b, ph, ph.winLitAmt, b.seed);
    }

    // Blinking red aircraft beacons on tall spires at dusk/night
    if (ph.winLitAmt > 0.45 && Math.sin(elapsed * 3.8) > 0.15) {
      ctx.fillStyle = '#ff4444';
      ctx.fillRect(197, 52, 2, 2);
      ctx.fillRect(218, 53, 2, 2);
    }

    // Gliding bird flock during daytime/dusk
    if (tNorm < 0.72) {
      const flockX = WIN.x - 24 + ((elapsed * 14) % (WIN.w + 80));
      const flockY = WIN.y + 28 + Math.sin(elapsed * 0.7) * 6;
      ctx.fillStyle = Color.css(ph.bldgNear, 0.8);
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

    // Subtle glass reflection streaks
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.beginPath();
    ctx.moveTo(148, WIN.y); ctx.lineTo(164, WIN.y);
    ctx.lineTo(140, WIN.y + WIN.h); ctx.lineTo(132, WIN.y + WIN.h);
    ctx.closePath(); ctx.fill();

    ctx.beginPath();
    ctx.moveTo(240, WIN.y); ctx.lineTo(256, WIN.y);
    ctx.lineTo(212, WIN.y + WIN.h); ctx.lineTo(196, WIN.y + WIN.h);
    ctx.closePath(); ctx.fill();

    ctx.restore();

    // ---------------------------------------------------------
    // 2. STATIC ROOM INTERIOR OVERLAY
    // ---------------------------------------------------------
    ctx.drawImage(roomCache.canvas, 0, 0);

    // Subtle curtain breeze animation on inner curtain edges
    const breeze = Math.sin(elapsed * 1.4) * 1.5;
    ctx.fillStyle = 'rgba(115, 84, 84, 0.55)';
    ctx.fillRect(Math.round(135 + breeze), 26, 2, 166);
    ctx.fillRect(Math.round(342 - breeze), 26, 2, 166);

    // ---------------------------------------------------------
    // 3. ROOM AMBIENT TINT, SUNLIGHT SHAFT & DUST MOTES
    // ---------------------------------------------------------
    if (ph.roomTint[3] > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(${ph.roomTint[0]|0},${ph.roomTint[1]|0},${ph.roomTint[2]|0},${ph.roomTint[3].toFixed(3)})`;
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.rect(WIN.x, WIN.y, WIN.w, WIN.h);
      ctx.fill('evenodd');
      ctx.restore();
    }

    // Diagonal sunlight/moonlight shaft into the bedroom
    if (ph.beamCol[3] > 0.01) {
      const shift = tNorm < 0.58 ? (tNorm / 0.58 - 0.5) * 44 : 0;
      ctx.fillStyle = `rgba(${ph.beamCol[0]|0},${ph.beamCol[1]|0},${ph.beamCol[2]|0},${ph.beamCol[3].toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(WIN.x + 8, WIN.y + WIN.h);
      ctx.lineTo(WIN.x + WIN.w - 8, WIN.y + WIN.h);
      ctx.lineTo(WIN.x + WIN.w + 34 + shift, H);
      ctx.lineTo(WIN.x - 36 + shift, H);
      ctx.closePath();
      ctx.fill();
    }

    // Floating dust motes
    for (let i = 0; i < entities.motes.length; i++) {
      const m = entities.motes[i];
      const mx = 105 + ((m.x - 105 + elapsed * m.vx) % 275);
      const my = 95 + ((m.y - 95 + elapsed * m.vy + 145 * 10) % 145);
      const alpha = 0.22 + 0.28 * Math.sin(elapsed * 2.1 + m.phase);
      ctx.fillStyle = `rgba(255, 240, 200, ${alpha.toFixed(2)})`;
      ctx.fillRect(Math.round(mx), Math.round(my), m.size, m.size);
    }

    // ---------------------------------------------------------
    // 4. ANIMATED MONITOR CODE, COFFEE STEAM & LAMP GLOW
    // ---------------------------------------------------------
    // Monitor scrolling code lines
    ctx.fillStyle = '#5ee8c5';
    const scrollOff = Math.floor(elapsed * 2.5) % 6;
    for (let row = 0; row < 5; row++) {
      const ly = 147 + row * 6 + (row === 4 ? 0 : 0);
      const lw = 14 + (((row + scrollOff) * 19) % 34);
      ctx.fillStyle = row === 2 ? '#ffd269' : '#6be8c8';
      ctx.fillRect(341, ly, lw, 2);
    }

    // Coffee mug rising steam wisps
    for (let s = 0; s < 3; s++) {
      const sp = (elapsed * 0.7 + s * 0.33) % 1;
      const sx = 419 + Math.sin(sp * 6 + s) * 2;
      const sy = 183 - sp * 14;
      ctx.fillStyle = `rgba(255, 245, 235, ${((1 - sp) * 0.42).toFixed(2)})`;
      ctx.fillRect(Math.round(sx), Math.round(sy), 1, 2);
    }

    // Warm desk lamp & bedside sconce pools during evening/night
    if (ph.lampAmt > 0.05) {
      // Desk lamp cone
      const lg = ctx.createRadialGradient(324, 165, 2, 326, 188, 62);
      lg.addColorStop(0, `rgba(255, 215, 130, ${(0.52 * ph.lampAmt).toFixed(3)})`);
      lg.addColorStop(0.5, `rgba(255, 175, 85, ${(0.22 * ph.lampAmt).toFixed(3)})`);
      lg.addColorStop(1, 'rgba(255, 160, 70, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(264, 126, 126, 124);

      // Lamp bulb hotspot
      ctx.fillStyle = `rgba(255, 242, 185, ${ph.lampAmt.toFixed(2)})`;
      ctx.fillRect(317, 162, 6, 4);

      // Bedside sconce glow
      const sg = ctx.createRadialGradient(110, 138, 1, 110, 145, 28);
      sg.addColorStop(0, `rgba(255, 210, 130, ${(0.45 * ph.lampAmt).toFixed(3)})`);
      sg.addColorStop(1, 'rgba(255, 170, 80, 0)');
      ctx.fillStyle = sg;
      ctx.fillRect(82, 116, 56, 58);
    }

    // ---------------------------------------------------------
    // 5. HALFTONE + BAYER APPEARANCE ENGINE & PRESENT
    // ---------------------------------------------------------
    halftone.processEngine(eng);
    eng.present(eng.outSurface.canvas);
  }

  L.createCityScene = function (canvas, options) {
    const opts = options || {};
    const isThumb = opts.targetCols && opts.targetCols <= 120;
    const entities = createEntities();
    const roomCache = buildRoomCache();
    const halftone = Appearance.createHalftoneProcessor({
      ditherStrength: 9,
      halftoneStrength: 0.20,
      contrast: 1.06,
      sat: 1.08,
      edgeThreshold: 0.13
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
