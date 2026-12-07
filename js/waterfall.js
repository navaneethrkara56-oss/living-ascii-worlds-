/**
 * Living ASCII Worlds — Scene II: The Waterfall (Rebuilt Hybrid Engine)
 * High-resolution 480x270 procedural pixel-art + edge-preserving halftone illustration.
 * 4 distinct seasons (Spring, Summer, Autumn, Winter) over a 270s cycle.
 * Pure JavaScript Canvas 2D — no external images or pre-rendered assets.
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
      mtnFar: Color.hex('#6881a8'), mtnNear: Color.hex('#4b6285'),
      cliffDark: Color.hex('#363b45'), cliffMid: Color.hex('#565d6b'), cliffLit: Color.hex('#788091'),
      moss: Color.hex('#569e4d'), mossLit: Color.hex('#84cc66'),
      heroDark: Color.hex('#b85478'), heroMid: Color.hex('#f28fb1'), heroLit: Color.hex('#ffd4e3'),
      rightDark: Color.hex('#285932'), rightMid: Color.hex('#4b8f49'), rightLit: Color.hex('#85c967'),
      waterDeep: Color.hex('#1a4a6e'), waterMid: Color.hex('#2f789e'), waterLit: Color.hex('#99e0f5'),
      foam: Color.hex('#eefaff'),
      particleCols: ['#ffb8cf', '#ffd9e6', '#ff94b8'],
      snowAmt: 0.0, leafAmt: 1.0, iceAmt: 0.0
    },
    {
      name: 'SUMMER',
      skyTop: Color.hex('#2566bd'), skyMid: Color.hex('#55a0e3'), skyBot: Color.hex('#b5e2fa'),
      cloudLit: Color.hex('#ffffff'), cloudDark: Color.hex('#96b7db'),
      mtnFar: Color.hex('#58789e'), mtnNear: Color.hex('#3b5978'),
      cliffDark: Color.hex('#33363d'), cliffMid: Color.hex('#52555e'), cliffLit: Color.hex('#757882'),
      moss: Color.hex('#377832'), mossLit: Color.hex('#6bb84f'),
      heroDark: Color.hex('#1a4a24'), heroMid: Color.hex('#38823c'), heroLit: Color.hex('#7acc52'),
      rightDark: Color.hex('#1c4d27'), rightMid: Color.hex('#367d39'), rightLit: Color.hex('#72c24e'),
      waterDeep: Color.hex('#124269'), waterMid: Color.hex('#26729e'), waterLit: Color.hex('#8ee3ff'),
      foam: Color.hex('#f2fcff'),
      particleCols: ['#ffe97d', '#fff7bd', '#d4ff9e'],
      snowAmt: 0.0, leafAmt: 1.0, iceAmt: 0.0
    },
    {
      name: 'AUTUMN',
      skyTop: Color.hex('#49446e'), skyMid: Color.hex('#a86970'), skyBot: Color.hex('#f2ba88'),
      cloudLit: Color.hex('#ffd2ad'), cloudDark: Color.hex('#855c6e'),
      mtnFar: Color.hex('#6b5875'), mtnNear: Color.hex('#4c3d57'),
      cliffDark: Color.hex('#383133'), cliffMid: Color.hex('#594c4c'), cliffLit: Color.hex('#7d6b66'),
      moss: Color.hex('#8f6928'), mossLit: Color.hex('#c99a3a'),
      heroDark: Color.hex('#85261f'), heroMid: Color.hex('#d45324'), heroLit: Color.hex('#f7a93b'),
      rightDark: Color.hex('#6e351e'), rightMid: Color.hex('#b86025'), rightLit: Color.hex('#eb9b34'),
      waterDeep: Color.hex('#1f3b54'), waterMid: Color.hex('#38627a'), waterLit: Color.hex('#9ec4d4'),
      foam: Color.hex('#f5efe6'),
      particleCols: ['#e8582c', '#f5a631', '#c43227'],
      snowAmt: 0.0, leafAmt: 0.92, iceAmt: 0.0
    },
    {
      name: 'WINTER',
      skyTop: Color.hex('#4a5f7d'), skyMid: Color.hex('#7e94b0'), skyBot: Color.hex('#c9d8e8'),
      cloudLit: Color.hex('#f0f6fc'), cloudDark: Color.hex('#8fa3bd'),
      mtnFar: Color.hex('#7c8fa8'), mtnNear: Color.hex('#5d708a'),
      cliffDark: Color.hex('#2d3340'), cliffMid: Color.hex('#475163'), cliffLit: Color.hex('#6c788c'),
      moss: Color.hex('#b9cde0'), mossLit: Color.hex('#edf5fc'),
      heroDark: Color.hex('#4a3d38'), heroMid: Color.hex('#c9daeb'), heroLit: Color.hex('#f5faff'),
      rightDark: Color.hex('#31424a'), rightMid: Color.hex('#b5c9db'), rightLit: Color.hex('#eef6fc'),
      waterDeep: Color.hex('#19334d'), waterMid: Color.hex('#345e80'), waterLit: Color.hex('#b5e1f7'),
      foam: Color.hex('#ffffff'),
      particleCols: ['#ffffff', '#dceeff', '#c4e0ff'],
      snowAmt: 1.0, leafAmt: 0.15, iceAmt: 1.0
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
      snowAmt: a.snowAmt + (b.snowAmt - a.snowAmt) * s,
      leafAmt: a.leafAmt + (b.leafAmt - a.leafAmt) * s,
      iceAmt: a.iceAmt + (b.iceAmt - a.iceAmt) * s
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
    for (let i = 0; i < 48; i++) {
      particles.push({
        x: r() * W,
        y: r() * (H - 30),
        vx: 4 + r() * 10,
        vy: 8 + r() * 14,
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
    ctx.fillStyle = Color.css(color);
    ctx.beginPath();
    ctx.moveTo(0, H);
    const ys = new Float32Array(W);
    for (let x = 0; x < W; x++) {
      const n = Noise.fbm(x * freq, seed * 0.7, seed) * 2 - 1;
      const ridge = Math.sin(x * 0.011 + seed) * amp * 0.55 + n * amp * 0.65;
      const y = Math.round(baseY - Math.abs(ridge));
      ys[x] = y;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    if (snowAmt > 0.08) {
      ctx.fillStyle = `rgba(242, 248, 255, ${(snowAmt * 0.88).toFixed(2)})`;
      for (let x = 0; x < W; x += 2) {
        if (ys[x] < baseY - amp * 0.35) {
          const capH = Math.round((baseY - amp * 0.35 - ys[x]) * 0.55) + 2;
          ctx.fillRect(x, ys[x], 2, capH);
        }
      }
    }
  }

  function drawCliffs(ctx, sea) {
    const cliffTop = 104;
    const cliffBot = 198;

    // Main rock wall silhouette with organic uneven top ridge
    for (let x = 0; x < W; x += 2) {
      const nTop = Noise.fbm(x * 0.025, 1.5, 44);
      const topY = Math.round(cliffTop - 10 + nTop * 16);
      // Slight dip at waterfall lip (x 198..288)
      const lipDip = (x >= 196 && x <= 290) ? 4 : 0;
      const y0 = topY + lipDip;

      ctx.fillStyle = Color.css(sea.cliffMid);
      ctx.fillRect(x, y0, 2, cliffBot - y0);

      // Horizontal strata & vertical rock crevices
      for (let y = y0; y < cliffBot; y += 4) {
        const rockN = Noise.fbm(x * 0.05, y * 0.09, 88);
        if (rockN > 0.63) {
          ctx.fillStyle = Color.css(sea.cliffLit);
          ctx.fillRect(x, y, 2, 3);
        } else if (rockN < 0.36) {
          ctx.fillStyle = Color.css(sea.cliffDark);
          ctx.fillRect(x, y, 2, 4);
        }
      }

      // Moss / Autumn lichen / Winter snow cap along upper cliff ledge
      if (x < 194 || x > 292 || (x > 236 && x < 252)) {
        const mossH = Math.round(4 + Noise.hash2(x, 3, 17) * 8);
        ctx.fillStyle = Color.css(sea.moss);
        ctx.fillRect(x, y0, 2, mossH);
        ctx.fillStyle = Color.css(sea.mossLit);
        ctx.fillRect(x, y0, 2, 2);
      }
    }

    // Wet darkened rock around waterfall chutes
    ctx.fillStyle = 'rgba(12, 18, 28, 0.42)';
    ctx.fillRect(190, 104, 10, 94);
    ctx.fillRect(236, 106, 16, 92);
    ctx.fillRect(286, 104, 10, 94);
  }

  function drawHeroTree(ctx, sea, elapsed) {
    const sway = Math.sin(elapsed * 1.15) * 1.8;
    // Trunk & roots on left bank (x ~ 76, y ~ 198)
    ctx.fillStyle = '#4a3122';
    ctx.beginPath();
    ctx.moveTo(64, 204); ctx.lineTo(70, 152); ctx.lineTo(62, 118);
    ctx.lineTo(74, 116); ctx.lineTo(82, 148); ctx.lineTo(88, 204);
    ctx.closePath(); ctx.fill();

    // Trunk sunlit left rim
    ctx.fillStyle = '#6e4a34';
    ctx.fillRect(70, 152, 3, 48);

    // Twisting branches
    ctx.strokeStyle = '#4a3122';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(74, 142); ctx.lineTo(42 + sway * 0.5, 112);
    ctx.moveTo(78, 136); ctx.lineTo(118 + sway * 0.7, 108);
    ctx.moveTo(82, 148); ctx.lineTo(138 + sway * 0.8, 126);
    ctx.stroke();

    // Foliage clusters (or snow-dusted clusters in winter)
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
          c.cx + sway,
          c.cy,
          c.rx * (0.65 + 0.35 * sea.leafAmt),
          c.ry * (0.65 + 0.35 * sea.leafAmt),
          sea.heroDark, sea.heroMid, sea.heroLit, c.s
        );
      }
    }
    if (sea.snowAmt > 0.3) {
      ctx.fillStyle = `rgba(240, 248, 255, ${(sea.snowAmt * 0.9).toFixed(2)})`;
      ctx.fillRect(42 + sway * 0.5, 109, 26, 3);
      ctx.fillRect(80 + sway * 0.6, 120, 34, 3);
      ctx.fillRect(114 + sway * 0.8, 123, 24, 3);
    }

    // Right-bank lush canopy framing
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
      { x: 198, w: 38, y0: 104, y1: 194, speed: 56 },
      { x: 252, w: 34, y0: 104, y1: 194, speed: 62 }
    ];

    // Crest foam lip
    ctx.fillStyle = Color.css(sea.foam);
    ctx.fillRect(197, 102, 40, 4);
    ctx.fillRect(251, 102, 36, 4);

    for (let c = 0; c < chutes.length; c++) {
      const ch = chutes[c];
      const grad = ctx.createLinearGradient(ch.x, 0, ch.x + ch.w, 0);
      grad.addColorStop(0, Color.css(sea.waterMid));
      grad.addColorStop(0.35, Color.css(sea.waterLit));
      grad.addColorStop(0.7, Color.css(sea.waterMid));
      grad.addColorStop(1, Color.css(sea.waterDeep));
      ctx.fillStyle = grad;
      ctx.fillRect(ch.x, ch.y0, ch.w, ch.y1 - ch.y0);

      // Animated vertical water ribbons
      const off = (elapsed * ch.speed) % 18;
      for (let rx = ch.x + 2; rx < ch.x + ch.w - 2; rx += 4) {
        const phase = rx * 0.7;
        for (let ry = ch.y0 - 18 + ((off + phase * 3) % 18); ry < ch.y1; ry += 18) {
          const segY = Math.max(ch.y0, Math.round(ry));
          const segH = Math.min(10, ch.y1 - segY);
          if (segH > 1) {
            ctx.fillStyle = (rx % 8 === 0) ? Color.css(sea.foam, 0.85) : Color.css(sea.waterLit, 0.7);
            ctx.fillRect(rx, segY, 2, segH);
          }
        }
      }

      // Winter frozen ice columns flanking the chutes
      if (sea.iceAmt > 0.2) {
        const iw = Math.round(ch.w * 0.24 * sea.iceAmt);
        ctx.fillStyle = `rgba(218, 240, 255, ${(sea.iceAmt * 0.88).toFixed(2)})`;
        ctx.fillRect(ch.x, ch.y0, iw, ch.y1 - ch.y0);
        ctx.fillRect(ch.x + ch.w - iw, ch.y0, iw, ch.y1 - ch.y0);
      }
    }

    // Icicles along cliff ledges in winter
    if (sea.iceAmt > 0.25) {
      ctx.fillStyle = `rgba(230, 245, 255, ${(sea.iceAmt * 0.9).toFixed(2)})`;
      for (let ix = 140; ix < 330; ix += 14) {
        if (ix > 195 && ix < 288) continue;
        const ih = 5 + ((ix * 7) % 9);
        ctx.fillRect(ix, 112, 2, ih);
      }
    }

    // Plunge pool foam & rising mist puffs
    for (let i = 0; i < 8; i++) {
      const mx = 194 + i * 13 + Math.sin(elapsed * 1.8 + i) * 3;
      const my = 192 + Math.cos(elapsed * 2.2 + i * 1.4) * 2;
      Art.drawCloud(ctx, mx, my, 12, 6, sea.waterLit, sea.foam, 0.72, 300 + i);
    }
  }

  function drawLake(ctx, sea, elapsed) {
    const lakeY = 194;
    const lg = ctx.createLinearGradient(0, lakeY, 0, H);
    lg.addColorStop(0, Color.css(sea.waterMid));
    lg.addColorStop(0.5, Color.css(sea.waterDeep));
    lg.addColorStop(1, Color.css(Color.scale(sea.waterDeep, 0.75)));
    ctx.fillStyle = lg;
    ctx.fillRect(0, lakeY, W, H - lakeY);

    // Shimmering waterfall reflections
    ctx.fillStyle = Color.css(sea.waterLit, 0.28);
    for (let ry = lakeY + 4; ry < H - 4; ry += 4) {
      const wave = Math.sin(elapsed * 3.1 + ry * 0.4) * 5;
      ctx.fillRect(Math.round(198 + wave), ry, 34, 2);
      ctx.fillRect(Math.round(252 - wave), ry, 30, 2);
    }

    // Animated horizontal lake ripples
    ctx.fillStyle = Color.css(sea.foam, 0.35);
    for (let i = 0; i < 22; i++) {
      const rx = 24 + ((i * 53 + Math.round(elapsed * 8)) % (W - 60));
      const ry = lakeY + 6 + ((i * 19) % (H - lakeY - 10));
      const rw = 10 + (i % 4) * 6;
      ctx.fillRect(rx, ry, rw, 1);
    }
  }

  function drawBoulders(ctx, sea) {
    function boulder(cx, cy, rx, ry, seed) {
      for (let dy = -ry; dy <= ry; dy++) {
        for (let dx = -rx; dx <= rx; dx++) {
          const n = Noise.fbm((cx + dx) * 0.08, (cy + dy) * 0.08, seed);
          const dist = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (n - 0.5) * 0.35;
          if (dist <= 1.0) {
            const light = (dx * -0.4 + dy * -0.8) / ry;
            ctx.fillStyle = light > 0.22 ? Color.css(sea.cliffLit) : (light < -0.2 ? Color.css(sea.cliffDark) : Color.css(sea.cliffMid));
            ctx.fillRect(cx + dx, cy + dy, 1, 1);
            if (dy < -ry * 0.45 && n > 0.46) {
              ctx.fillStyle = Color.css(sea.mossLit);
              ctx.fillRect(cx + dx, cy + dy, 1, 1);
            }
          }
        }
      }
    }
    boulder(44,  234, 48, 30, 501);
    boulder(122, 248, 30, 18, 502);
    boulder(356, 242, 34, 20, 503);
    boulder(436, 228, 52, 34, 504);
  }

  function drawWaterfallScene(eng, dt, elapsed, entities, halftone) {
    const ctx = eng.buffer.ctx;
    const tNorm = ((elapsed % CYCLE_SEC) + CYCLE_SEC) % CYCLE_SEC / CYCLE_SEC;
    const sea = sampleSeason(tNorm);

    // 1. Sky gradient
    const skyG = ctx.createLinearGradient(0, 0, 0, 120);
    skyG.addColorStop(0, Color.css(sea.skyTop));
    skyG.addColorStop(0.55, Color.css(sea.skyMid));
    skyG.addColorStop(1, Color.css(sea.skyBot));
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, W, 130);

    // 2. Drifting parallax clouds
    for (let i = 0; i < entities.clouds.length; i++) {
      const cl = entities.clouds[i];
      const cx = -60 + ((cl.x + elapsed * cl.speed) % (W + 120));
      Art.drawCloud(ctx, cx, cl.y, cl.rx, cl.ry, sea.cloudDark, sea.cloudLit, 0.88, cl.seed);
    }

    // 3. Distant bird flock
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

    // 4. Layered distant mountains
    drawMountainRidge(ctx, 108, 34, 0.014, sea.mtnFar, sea.snowAmt, 12);
    drawMountainRidge(ctx, 118, 28, 0.019, sea.mtnNear, sea.snowAmt, 24);

    // 5. Rocky cliff wall, lake, and animated waterfall streams
    drawCliffs(ctx, sea);
    drawLake(ctx, sea, elapsed);
    drawWaterfallStreams(ctx, sea, elapsed);

    // 6. Hero tree, right canopy, and foreground boulders
    drawHeroTree(ctx, sea, elapsed);
    drawBoulders(ctx, sea);

    // 7. Seasonal particles (petals / fireflies / autumn leaves / snowflakes)
    for (let i = 0; i < entities.particles.length; i++) {
      const p = entities.particles[i];
      const px = (p.x + elapsed * p.vx + Math.sin(elapsed * 1.7 + p.phase) * p.amp + W) % W;
      const py = (p.y + elapsed * p.vy) % (H - 12);
      ctx.fillStyle = sea.particleCols[p.colIdx];
      ctx.fillRect(Math.round(px), Math.round(py), p.size, p.size);
    }

    // 8. Halftone + Bayer dithering & present
    halftone.processEngine(eng);
    eng.present(eng.outSurface.canvas);
  }

  L.createWaterfallScene = function (canvas, options) {
    const opts = options || {};
    const isThumb = opts.targetCols && opts.targetCols <= 120;
    const entities = createEntities();
    const halftone = Appearance.createHalftoneProcessor({
      ditherStrength: 9,
      halftoneStrength: 0.18,
      contrast: 1.06,
      sat: 1.10,
      edgeThreshold: 0.14
    });

    return new SceneEngine(canvas, {
      width: W,
      height: H,
      fps: isThumb ? 12 : 30,
      timeOffset: opts.timeOffset || 0,
      onRender(eng, dt, elapsed) {
        drawWaterfallScene(eng, dt, elapsed, entities, halftone);
      }
    });
  };
})(window);
