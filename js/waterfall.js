/**
 * Living ASCII Worlds — Scene II: The Waterfall (Refined Procedural Illustration)
 * 480x270 procedural pixel-art illustration with curved terrain, organic cliffs,
 * multi-stream turbulent waterfall, reflections, and 270s 4-season cycle.
 */
(function (global) {
  'use strict';

  const L = global.LivingASCII;
  const { Color, Noise, Art, SceneEngine, Appearance } = L;

  const W = 480;
  const H = 270;
  const CYCLE_SEC = 270;

  const SEASONS = [
    {
      name: 'SPRING',
      skyTop: Color.hex('#4e82bd'), skyMid: Color.hex('#85bae6'), skyBot: Color.hex('#d4ecfa'),
      cloudLit: Color.hex('#fff7f2'), cloudDark: Color.hex('#a8bed9'),
      mtnFar: Color.hex('#6b84ab'), mtnNear: Color.hex('#4d6487'),
      cliffDark: Color.hex('#343942'), cliffMid: Color.hex('#555c69'), cliffLit: Color.hex('#788091'),
      moss: Color.hex('#559e4c'), mossLit: Color.hex('#87cf67'),
      heroDark: Color.hex('#b85478'), heroMid: Color.hex('#f28fb1'), heroLit: Color.hex('#ffd6e5'),
      rightDark: Color.hex('#275931'), rightMid: Color.hex('#4b8f49'), rightLit: Color.hex('#86cc68'),
      waterDeep: Color.hex('#1a4a6e'), waterMid: Color.hex('#2f789e'), waterLit: Color.hex('#99e0f5'),
      foam: Color.hex('#eefaff'),
      particleCols: ['#ffb8cf', '#ffd9e6', '#ff94b8'],
      flowerCol: '#ffd1e3', snowAmt: 0.0, leafAmt: 1.0, iceAmt: 0.0, flowerAmt: 1.0
    },
    {
      name: 'SUMMER',
      skyTop: Color.hex('#2566bd'), skyMid: Color.hex('#55a0e3'), skyBot: Color.hex('#b5e2fa'),
      cloudLit: Color.hex('#ffffff'), cloudDark: Color.hex('#96b7db'),
      mtnFar: Color.hex('#59799e'), mtnNear: Color.hex('#3b5978'),
      cliffDark: Color.hex('#31343b'), cliffMid: Color.hex('#50545e'), cliffLit: Color.hex('#737782'),
      moss: Color.hex('#367831'), mossLit: Color.hex('#6cb84f'),
      heroDark: Color.hex('#194a23'), heroMid: Color.hex('#37823b'), heroLit: Color.hex('#7dcc54'),
      rightDark: Color.hex('#1b4d26'), rightMid: Color.hex('#357d38'), rightLit: Color.hex('#72c24e'),
      waterDeep: Color.hex('#124269'), waterMid: Color.hex('#26729e'), waterLit: Color.hex('#8ee3ff'),
      foam: Color.hex('#f2fcff'),
      particleCols: ['#ffe97d', '#fff7bd', '#d4ff9e'],
      flowerCol: '#fff08a', snowAmt: 0.0, leafAmt: 1.0, iceAmt: 0.0, flowerAmt: 0.65
    },
    {
      name: 'AUTUMN',
      skyTop: Color.hex('#49446e'), skyMid: Color.hex('#a86970'), skyBot: Color.hex('#f2ba88'),
      cloudLit: Color.hex('#ffd2ad'), cloudDark: Color.hex('#855c6e'),
      mtnFar: Color.hex('#6b5875'), mtnNear: Color.hex('#4c3d57'),
      cliffDark: Color.hex('#362f31'), cliffMid: Color.hex('#594c4c'), cliffLit: Color.hex('#7d6b66'),
      moss: Color.hex('#8f6928'), mossLit: Color.hex('#c99a3a'),
      heroDark: Color.hex('#85261f'), heroMid: Color.hex('#d45324'), heroLit: Color.hex('#f7a93b'),
      rightDark: Color.hex('#6e351e'), rightMid: Color.hex('#b86025'), rightLit: Color.hex('#eb9b34'),
      waterDeep: Color.hex('#1f3b54'), waterMid: Color.hex('#38627a'), waterLit: Color.hex('#9ec4d4'),
      foam: Color.hex('#f5efe6'),
      particleCols: ['#e8582c', '#f5a631', '#c43227'],
      flowerCol: '#f5a631', snowAmt: 0.0, leafAmt: 0.92, iceAmt: 0.0, flowerAmt: 0.0
    },
    {
      name: 'WINTER',
      skyTop: Color.hex('#4a5f7d'), skyMid: Color.hex('#7e94b0'), skyBot: Color.hex('#c9d8e8'),
      cloudLit: Color.hex('#f0f6fc'), cloudDark: Color.hex('#8fa3bd'),
      mtnFar: Color.hex('#7c8fa8'), mtnNear: Color.hex('#5d708a'),
      cliffDark: Color.hex('#2c3240'), cliffMid: Color.hex('#475163'), cliffLit: Color.hex('#6c788c'),
      moss: Color.hex('#b9cde0'), mossLit: Color.hex('#edf5fc'),
      heroDark: Color.hex('#4a3d38'), heroMid: Color.hex('#c9daeb'), heroLit: Color.hex('#f5faff'),
      rightDark: Color.hex('#31424a'), rightMid: Color.hex('#b5c9db'), rightLit: Color.hex('#eef6fc'),
      waterDeep: Color.hex('#19334d'), waterMid: Color.hex('#345e80'), waterLit: Color.hex('#b5e1f7'),
      foam: Color.hex('#ffffff'),
      particleCols: ['#ffffff', '#dceeff', '#c4e0ff'],
      flowerCol: '#ffffff', snowAmt: 1.0, leafAmt: 0.14, iceAmt: 1.0, flowerAmt: 0.0
    }
  ];

  function sampleSeason(tNorm) {
    const scaled = ((tNorm % 1) + 1) % 1 * 4;
    const idx = Math.floor(scaled) % 4;
    const next = (idx + 1) % 4;
    const f = scaled - Math.floor(scaled);
    const s = f * f * (3 - 2 * f);
    const a = SEASONS[idx];
    const b = SEASONS[next];

    return {
      skyTop: Color.lerp(a.skyTop, b.skyTop, s),
      skyMid: Color.lerp(a.skyMid, b.skyMid, s),
      skyBot: Color.lerp(a.skyBot, b.skyBot, s),
      cloudLit: Color.lerp(a.cloudLit, b.cloudLit, s),
      cloudDark: Color.lerp(a.cloudDark, b.cloudDark, s),
      mtnFar: Color.lerp(a.mtnFar, b.mtnFar, s),
      mtnNear: Color.lerp(a.mtnNear, b.mtnNear, s),
      cliffDark: Color.lerp(a.cliffDark, b.cliffDark, s),
      cliffMid: Color.lerp(a.cliffMid, b.cliffMid, s),
      cliffLit: Color.lerp(a.cliffLit, b.cliffLit, s),
      moss: Color.lerp(a.moss, b.moss, s),
      mossLit: Color.lerp(a.mossLit, b.mossLit, s),
      heroDark: Color.lerp(a.heroDark, b.heroDark, s),
      heroMid: Color.lerp(a.heroMid, b.heroMid, s),
      heroLit: Color.lerp(a.heroLit, b.heroLit, s),
      rightDark: Color.lerp(a.rightDark, b.rightDark, s),
      rightMid: Color.lerp(a.rightMid, b.rightMid, s),
      rightLit: Color.lerp(a.rightLit, b.rightLit, s),
      waterDeep: Color.lerp(a.waterDeep, b.waterDeep, s),
      waterMid: Color.lerp(a.waterMid, b.waterMid, s),
      waterLit: Color.lerp(a.waterLit, b.waterLit, s),
      foam: Color.lerp(a.foam, b.foam, s),
      particleCols: s < 0.5 ? a.particleCols : b.particleCols,
      flowerCol: s < 0.5 ? a.flowerCol : b.flowerCol,
      snowAmt: a.snowAmt + (b.snowAmt - a.snowAmt) * s,
      leafAmt: a.leafAmt + (b.leafAmt - a.leafAmt) * s,
      iceAmt: a.iceAmt + (b.iceAmt - a.iceAmt) * s,
      flowerAmt: a.flowerAmt + (b.flowerAmt - a.flowerAmt) * s
    };
  }

  function createEntities() {
    const r = Noise.rng(9001);
    const clouds = [
      { x: 65,  y: 34, rx: 42, ry: 13, speed: 2.1, seed: 201 },
      { x: 210, y: 26, rx: 52, ry: 15, speed: 1.5, seed: 202 },
      { x: 365, y: 38, rx: 46, ry: 14, speed: 1.9, seed: 203 }
    ];
    const particles = [];
    for (let i = 0; i < 46; i++) {
      particles.push({
        x: r() * W,
        y: r() * (H - 30),
        vx: 4 + r() * 9,
        vy: 7 + r() * 13,
        phase: r() * Math.PI * 2,
        amp: 4 + r() * 8,
        size: r() > 0.72 ? 2 : 1,
        colIdx: i % 3
      });
    }
    const birds = [];
    for (let i = 0; i < 4; i++) {
      birds.push({ ox: i * 13, oy: (i % 2 ? 1 : -1) * (2 + i * 2), phase: r() * 6 });
    }
    return { clouds, particles, birds };
  }

  function drawMountainRidge(ctx, baseY, amp, freq, color, snowAmt, seed) {
    const pts = [];
    for (let x = 0; x <= W; x += 12) {
      const n = Noise.fbm(x * freq, seed * 0.7, seed) * 2 - 1;
      const ridge = Math.sin(x * 0.011 + seed) * amp * 0.55 + n * amp * 0.6;
      pts.push([x, Math.round(baseY - Math.abs(ridge))]);
    }
    ctx.fillStyle = Color.css(color);
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) * 0.5;
      const my = (pts[i][1] + pts[i + 1][1]) * 0.5;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    if (snowAmt > 0.08) {
      ctx.fillStyle = `rgba(242, 248, 255, ${(snowAmt * 0.85).toFixed(2)})`;
      for (let i = 0; i < pts.length - 1; i++) {
        if (pts[i][1] < baseY - amp * 0.34) {
          ctx.beginPath();
          ctx.moveTo(pts[i][0], pts[i][1]);
          ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
          ctx.lineTo(pts[i + 1][0], pts[i + 1][1] + 5);
          ctx.lineTo(pts[i][0], pts[i][1] + 6);
          ctx.closePath();
          ctx.fill();
        }
      }
    }
  }

  function drawCliffs(ctx, sea) {
    // Organic curved cliff silhouette
    const ridgePts = [];
    for (let x = 0; x <= W; x += 10) {
      const n = Noise.fbm(x * 0.025, 1.5, 44);
      const dip = (x >= 195 && x <= 290) ? 5 : 0;
      ridgePts.push([x, Math.round(96 + n * 16 + dip)]);
    }
    ctx.fillStyle = Color.css(sea.cliffMid);
    ctx.beginPath();
    ctx.moveTo(0, 200);
    ctx.lineTo(ridgePts[0][0], ridgePts[0][1]);
    for (let i = 1; i < ridgePts.length - 1; i++) {
      ctx.quadraticCurveTo(
        ridgePts[i][0], ridgePts[i][1],
        (ridgePts[i][0] + ridgePts[i + 1][0]) * 0.5,
        (ridgePts[i][1] + ridgePts[i + 1][1]) * 0.5
      );
    }
    ctx.lineTo(W, ridgePts[ridgePts.length - 1][1]);
    ctx.lineTo(W, 200);
    ctx.closePath();
    ctx.fill();

    // Layered organic rock faces, horizontal strata & crevices
    const r = Noise.rng(712);
    for (let i = 0; i < 24; i++) {
      const rx = r() * W;
      const ry = 114 + r() * 72;
      const rw = 18 + r() * 28;
      const rh = 6 + r() * 10;
      ctx.fillStyle = r() > 0.45 ? Color.css(sea.cliffDark, 0.88) : Color.css(sea.cliffLit, 0.72);
      Art.drawOrganicBlob(ctx, rx, ry, rw, rh, 9, 0.30, 100 + i);
      ctx.fill();
    }
    // Crisp rock fracture crevices
    ctx.strokeStyle = Color.css(sea.cliffDark, 0.75);
    ctx.lineWidth = 1.2;
    for (let c = 0; c < 12; c++) {
      const cx = 18 + r() * (W - 36);
      const cy = 118 + r() * 56;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx + (r() - 0.5) * 16, cy + 12, cx + (r() - 0.5) * 12, cy + 24);
      ctx.stroke();
    }

    // Soft feathered wet rock shading flanking waterfall chutes
    const wetSpots = [
      [195, 150, 9, 46],
      [244, 150, 11, 46],
      [288, 150, 9, 46]
    ];
    for (let i = 0; i < wetSpots.length; i++) {
      const [wx, wy, wrx, wry] = wetSpots[i];
      Art.drawSoftShadow(ctx, wx, wy, wrx, wry, 0.42);
    }

    // Moss / Autumn lichen / Winter snow overhang along upper cliff ledge
    for (let i = 0; i < ridgePts.length - 1; i++) {
      const px = ridgePts[i][0];
      if (px >= 192 && px <= 290 && !(px >= 238 && px <= 250)) continue;
      const py = ridgePts[i][1];
      ctx.fillStyle = Color.css(sea.moss);
      Art.drawOrganicBlob(ctx, px + 4, py + 2, 9, 4.5, 7, 0.25, 200 + i);
      ctx.fill();
      ctx.fillStyle = Color.css(sea.mossLit, 0.85);
      Art.drawOrganicBlob(ctx, px + 3, py + 0.5, 7, 2.2, 6, 0.2, 300 + i);
      ctx.fill();
    }
  }

  function drawHeroTree(ctx, sea, elapsed) {
    const sway = Math.sin(elapsed * 1.15) * 1.8;
    // Soft ground contact shadow
    Art.drawSoftShadow(ctx, 76, 203, 24, 5, 0.38);

    // Curved gnarled trunk & twisting branches (all anchored inside trunk)
    Art.drawCurvedBranch(ctx, 76, 204, 72, 166, 68, 118, 16, 6, Color.hex('#472e1f'), Color.hex('#734d36'));
    Art.drawCurvedBranch(ctx, 72, 146, 56, 128, 42 + sway * 0.5, 110, 6, 2.5, Color.hex('#472e1f'), Color.hex('#734d36'));
    Art.drawCurvedBranch(ctx, 72, 138, 96, 122, 120 + sway * 0.7, 106, 5.5, 2.5, Color.hex('#472e1f'), Color.hex('#734d36'));
    Art.drawCurvedBranch(ctx, 73, 148, 106, 138, 140 + sway * 0.8, 126, 4.5, 2, Color.hex('#472e1f'), Color.hex('#734d36'));

    const clusters = [
      { cx: 46,  cy: 98,  rx: 34, ry: 20, s: 1 },
      { cx: 88,  cy: 86,  rx: 42, ry: 24, s: 2 },
      { cx: 128, cy: 102, rx: 34, ry: 19, s: 3 },
      { cx: 148, cy: 122, rx: 24, ry: 15, s: 4 },
      { cx: 64,  cy: 114, rx: 28, ry: 16, s: 5 }
    ];
    if (sea.leafAmt > 0.2) {
      for (let i = 0; i < clusters.length; i++) {
        const c = clusters[i];
        Art.drawFoliageCluster(
          ctx,
          c.cx + sway, c.cy,
          c.rx * (0.65 + 0.35 * sea.leafAmt),
          c.ry * (0.65 + 0.35 * sea.leafAmt),
          sea.heroDark, sea.heroMid, sea.heroLit, c.s
        );
      }
    }
    if (sea.snowAmt > 0.3) {
      ctx.fillStyle = `rgba(240, 248, 255, ${(sea.snowAmt * 0.9).toFixed(2)})`;
      Art.drawRoundedRect(ctx, 42 + sway * 0.5, 107, 26, 3, 1.5); ctx.fill();
      Art.drawRoundedRect(ctx, 82 + sway * 0.6, 118, 32, 3, 1.5); ctx.fill();
      Art.drawRoundedRect(ctx, 114 + sway * 0.8, 122, 24, 3, 1.5); ctx.fill();
    }

    const rightCanopy = [
      { cx: 342, cy: 104, rx: 30, ry: 20, s: 11 },
      { cx: 392, cy: 90,  rx: 44, ry: 28, s: 12 },
      { cx: 446, cy: 98,  rx: 40, ry: 26, s: 13 },
      { cx: 422, cy: 132, rx: 38, ry: 24, s: 14 }
    ];
    for (let i = 0; i < rightCanopy.length; i++) {
      const c = rightCanopy[i];
      Art.drawFoliageCluster(ctx, c.cx - sway * 0.5, c.cy, c.rx, c.ry,
        sea.rightDark, sea.rightMid, sea.rightLit, c.s);
    }
  }

  function drawWaterfallStreams(ctx, sea, elapsed) {
    const chutes = [
      { x0: 199, x1: 236, curve: -4, speed: 54 },
      { x0: 252, x1: 285, curve: 4,  speed: 60 }
    ];

    for (let c = 0; c < chutes.length; c++) {
      const ch = chutes[c];
      const w = ch.x1 - ch.x0;
      const grad = ctx.createLinearGradient(ch.x0, 0, ch.x1, 0);
      grad.addColorStop(0, Color.css(sea.waterMid));
      grad.addColorStop(0.35, Color.css(sea.waterLit));
      grad.addColorStop(0.7, Color.css(sea.waterMid));
      grad.addColorStop(1, Color.css(sea.waterDeep));

      // Curved water silhouette instead of flat vertical rectangle
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ch.x0, 102);
      ctx.lineTo(ch.x1, 102);
      ctx.quadraticCurveTo(ch.x1 + ch.curve, 148, ch.x1 + ch.curve * 0.6, 194);
      ctx.lineTo(ch.x0 + ch.curve * 0.6, 194);
      ctx.quadraticCurveTo(ch.x0 + ch.curve, 148, ch.x0, 102);
      ctx.closePath();
      ctx.fill();

      // Animated curved water ribbons
      const off = (elapsed * ch.speed) % 20;
      for (let rx = ch.x0 + 3; rx < ch.x1 - 3; rx += 5) {
        const phase = rx * 0.6;
        for (let ry = 88 + ((off + phase * 3) % 20); ry < 192; ry += 20) {
          const segY = Math.max(103, Math.round(ry));
          const segH = Math.min(11, 193 - segY);
          const prog = (segY - 102) / 92;
          const xCurve = ch.curve * Math.sin(prog * Math.PI);
          if (segH > 1) {
            ctx.fillStyle = (rx % 10 === 0) ? Color.css(sea.foam, 0.85) : Color.css(sea.waterLit, 0.68);
            ctx.fillRect(Math.round(rx + xCurve), segY, 2, segH);
          }
        }
      }

      // Winter frozen ice columns flanking chutes
      if (sea.iceAmt > 0.2) {
        const iw = Math.round(w * 0.24 * sea.iceAmt);
        ctx.fillStyle = `rgba(220, 242, 255, ${(sea.iceAmt * 0.88).toFixed(2)})`;
        Art.drawRoundedRect(ctx, ch.x0, 102, iw, 90, 2); ctx.fill();
        Art.drawRoundedRect(ctx, ch.x1 - iw, 102, iw, 90, 2); ctx.fill();
      }
    }

    // Crest foam lip
    ctx.fillStyle = Color.css(sea.foam);
    Art.drawRoundedRect(ctx, 197, 100, 41, 4, 2); ctx.fill();
    Art.drawRoundedRect(ctx, 250, 100, 37, 4, 2); ctx.fill();

    // Icicles along cliff ledges in winter
    if (sea.iceAmt > 0.25) {
      ctx.fillStyle = `rgba(232, 246, 255, ${(sea.iceAmt * 0.9).toFixed(2)})`;
      for (let ix = 140; ix < 330; ix += 14) {
        if (ix > 195 && ix < 288) continue;
        const ih = 5 + ((ix * 7) % 9);
        ctx.beginPath();
        ctx.moveTo(ix, 111);
        ctx.lineTo(ix + 3, 111);
        ctx.lineTo(ix + 1.5, 111 + ih);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Plunge pool foam, rising mist & splash droplets
    for (let i = 0; i < 8; i++) {
      const mx = 194 + i * 13 + Math.sin(elapsed * 1.8 + i) * 3;
      const my = 192 + Math.cos(elapsed * 2.2 + i * 1.4) * 2;
      Art.drawCloud(ctx, mx, my, 12, 6, sea.waterLit, sea.foam, 0.72, 300 + i);
    }
    // Soft rising mist drifting into lower cliff & trees
    for (let m = 0; m < 4; m++) {
      const mp = (elapsed * 0.22 + m * 0.25) % 1;
      const mx = 205 + m * 22 + Math.sin(elapsed * 0.9 + m) * 6;
      const my = 190 - mp * 28;
      Art.drawCloud(ctx, mx, my, 16 + mp * 8, 6 + mp * 3, sea.waterLit, sea.foam, (1 - mp) * 0.22, 350 + m);
    }
    // Crisp splash droplets leaping at plunge impact
    ctx.fillStyle = Color.css(sea.foam, 0.85);
    for (let d = 0; d < 10; d++) {
      const dp = (elapsed * 1.4 + d * 0.37) % 1;
      const dx = 198 + ((d * 29) % 88) + (dp - 0.5) * 6;
      const dy = 192 - Math.sin(dp * Math.PI) * (5 + (d % 4) * 2);
      ctx.fillRect(Math.round(dx), Math.round(dy), 1, 1);
    }
  }

  function drawLake(ctx, sea, elapsed, reflSurface) {
    const lakeY = 194;
    const lg = ctx.createLinearGradient(0, lakeY, 0, H);
    lg.addColorStop(0, Color.css(sea.waterMid));
    lg.addColorStop(0.5, Color.css(sea.waterDeep));
    lg.addColorStop(1, Color.css(Color.scale(sea.waterDeep, 0.70)));
    ctx.fillStyle = lg;
    ctx.fillRect(0, lakeY, W, H - lakeY);

    // True procedural environmental reflection (sky, cliffs, foliage, waterfall)
    if (reflSurface) {
      const rCtx = reflSurface.ctx;
      rCtx.clearRect(0, 0, W, 76);
      rCtx.save();
      rCtx.translate(0, 76);
      rCtx.scale(1, -1);
      rCtx.drawImage(ctx.canvas, 0, 118, W, 76, 0, 0, W, 76);
      rCtx.restore();

      const stripH = 2;
      const strips = 38;
      for (let i = 0; i < strips; i++) {
        const sy = i * stripH;
        const depthT = i / strips;
        const wave = Math.sin(elapsed * 2.7 + i * 0.48) * (1.2 + depthT * 3.8);
        const alpha = 0.40 * Math.pow(1 - depthT, 1.15);
        ctx.globalAlpha = alpha;
        ctx.drawImage(reflSurface.canvas, 0, sy, W, stripH, wave, lakeY + sy, W, stripH);
      }
      ctx.globalAlpha = 1;

      // Subtle depth tint over lower reflection so water still reads as deep lake
      const tint = ctx.createLinearGradient(0, lakeY, 0, H);
      tint.addColorStop(0, Color.css(sea.waterMid, 0.14));
      tint.addColorStop(1, Color.css(sea.waterDeep, 0.46));
      ctx.fillStyle = tint;
      ctx.fillRect(0, lakeY, W, H - lakeY);
    }

    // Expanding concentric splash rings near plunge zone
    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const rp = (elapsed * 0.45 + rIdx * 0.33) % 1;
      const rx = 20 + rp * 58;
      const ry = 4 + rp * 12;
      ctx.strokeStyle = Color.css(sea.foam, (1 - rp) * 0.36);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(242, 198, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Subtle organic water ripples & rock-edge foam arcs
    ctx.fillStyle = Color.css(sea.foam, 0.28);
    for (let i = 0; i < 18; i++) {
      const rx = 24 + ((i * 53 + Math.round(elapsed * 7)) % (W - 60));
      const ry = lakeY + 10 + ((i * 19) % (H - lakeY - 14));
      const rw = 7 + (i % 4) * 5;
      ctx.fillRect(rx, ry, rw, 1);
    }
    ctx.strokeStyle = Color.css(sea.foam, 0.26);
    ctx.lineWidth = 1;
    const foamRocks = [[44, 256, 44, 7], [122, 261, 27, 5], [356, 256, 31, 5], [436, 254, 48, 7]];
    for (let i = 0; i < foamRocks.length; i++) {
      const [fx, fy, frx, fry] = foamRocks[i];
      const pulse = Math.sin(elapsed * 2.0 + i) * 1.5;
      ctx.beginPath();
      ctx.ellipse(fx, fy, frx + pulse, fry, 0, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
  }

  function drawBoulders(ctx, sea) {
    function boulder(cx, cy, rx, ry, seed) {
      Art.drawSoftShadow(ctx, cx, cy + ry * 0.75, rx * 0.95, ry * 0.35, 0.34);
      const grad = ctx.createLinearGradient(cx - rx * 0.6, cy - ry, cx + rx * 0.6, cy + ry);
      grad.addColorStop(0, Color.css(sea.cliffLit));
      grad.addColorStop(0.55, Color.css(sea.cliffMid));
      grad.addColorStop(1, Color.css(sea.cliffDark));
      ctx.fillStyle = grad;
      Art.drawOrganicBlob(ctx, cx, cy, rx, ry, 12, 0.16, seed);
      ctx.fill();

      // Rock facet texture & crevice
      ctx.fillStyle = Color.css(sea.cliffDark, 0.32);
      Art.drawOrganicBlob(ctx, cx + rx * 0.18, cy + ry * 0.15, rx * 0.42, ry * 0.35, 8, 0.28, seed + 25);
      ctx.fill();

      // Irregular clustered moss / snow tufts
      const rMoss = Noise.rng(seed + 50);
      for (let m = 0; m < 4; m++) {
        const mx = cx - rx * 0.42 + m * rx * 0.25 + (rMoss() - 0.5) * 4;
        const my = cy - ry * 0.58 + (rMoss() - 0.5) * 3;
        ctx.fillStyle = Color.css(m % 2 === 0 ? sea.mossLit : sea.moss, 0.92);
        Art.drawOrganicBlob(ctx, mx, my, rx * 0.22, ry * 0.16, 7, 0.32, seed + 60 + m);
        ctx.fill();
      }

      // Occasional spring/summer wildflowers
      if (sea.flowerAmt > 0.2) {
        ctx.fillStyle = sea.flowerCol;
        ctx.globalAlpha = sea.flowerAmt;
        const r = Noise.rng(seed + 99);
        for (let f = 0; f < 4; f++) {
          const fx = cx - rx * 0.4 + r() * rx * 0.7;
          const fy = cy - ry * 0.65 + r() * ry * 0.2;
          ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
        }
        ctx.globalAlpha = 1;
      }
    }
    boulder(44,  234, 48, 30, 501);
    boulder(122, 248, 30, 18, 502);
    boulder(356, 242, 34, 20, 503);
    boulder(436, 228, 52, 34, 504);
  }

  function drawWaterfallScene(eng, dt, elapsed, entities, halftone, reflSurface) {
    const ctx = eng.buffer.ctx;
    const tNorm = ((elapsed % CYCLE_SEC) + CYCLE_SEC) % CYCLE_SEC / CYCLE_SEC;
    const sea = sampleSeason(tNorm);

    const skyG = ctx.createLinearGradient(0, 0, 0, 120);
    skyG.addColorStop(0, Color.css(sea.skyTop));
    skyG.addColorStop(0.55, Color.css(sea.skyMid));
    skyG.addColorStop(1, Color.css(sea.skyBot));
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, W, 130);

    for (let i = 0; i < entities.clouds.length; i++) {
      const cl = entities.clouds[i];
      const cx = -60 + ((cl.x + elapsed * cl.speed) % (W + 120));
      Art.drawCloud(ctx, cx, cl.y, cl.rx, cl.ry, sea.cloudDark, sea.cloudLit, 0.88, cl.seed);
    }

    const bx0 = -30 + ((elapsed * 16) % (W + 80));
    const by0 = 46 + Math.sin(elapsed * 0.8) * 6;
    ctx.fillStyle = Color.css(sea.mtnNear);
    for (let i = 0; i < entities.birds.length; i++) {
      const bd = entities.birds[i];
      const flap = Math.sin(elapsed * 7 + bd.phase) > 0 ? -1 : 1;
      const bx = Math.round(bx0 + bd.ox);
      const by = Math.round(by0 + bd.oy);
      ctx.fillRect(bx, by, 1, 1);
      ctx.fillRect(bx - 1, by + flap, 1, 1);
      ctx.fillRect(bx + 1, by + flap, 1, 1);
    }

    drawMountainRidge(ctx, 108, 34, 0.014, sea.mtnFar, sea.snowAmt, 12);
    drawMountainRidge(ctx, 118, 28, 0.019, sea.mtnNear, sea.snowAmt, 24);

    drawCliffs(ctx, sea);
    drawHeroTree(ctx, sea, elapsed);
    drawWaterfallStreams(ctx, sea, elapsed);
    drawLake(ctx, sea, elapsed, reflSurface);
    drawBoulders(ctx, sea);

    for (let i = 0; i < entities.particles.length; i++) {
      const p = entities.particles[i];
      const px = (p.x + elapsed * p.vx + Math.sin(elapsed * 1.7 + p.phase) * p.amp + W) % W;
      const py = (p.y + elapsed * p.vy) % (H - 12);
      ctx.fillStyle = sea.particleCols[p.colIdx];
      ctx.fillRect(Math.round(px), Math.round(py), p.size, p.size);
    }

    halftone.processEngine(eng);
  }

  L.createWaterfallScene = function (canvas, options) {
    const opts = options || {};
    const isThumb = opts.targetCols && opts.targetCols <= 120;
    const entities = createEntities();
    const reflSurface = Art.createSurface(W, 76);
    const halftone = Appearance.createHalftoneProcessor({
      ditherStrength: 4.0,
      halftoneStrength: 0.0,
      contrast: 1.07,
      sat: 1.10,
      edgeThreshold: 0.06
    });

    return new SceneEngine(canvas, {
      width: W,
      height: H,
      fps: isThumb ? 12 : 30,
      timeOffset: opts.timeOffset || 0,
      onRender(eng, dt, elapsed) {
        drawWaterfallScene(eng, dt, elapsed, entities, halftone, reflSurface);
      }
    });
  };
})(window);
