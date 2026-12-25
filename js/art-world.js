/* MANUL & LYS — мир: раскладка, земля, препятствия и объекты */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const A = ML.Art = ML.Art || {};
  const { ell, fillEll, fillRR, strokeRR, rr, tri, circle, rgba, shade, glow, noGlow, mulberry32, hash } = A._;
  const WORLD = { w: 2400, h: 1600 };

  function rotatePoint(p, k) {
    if (!k) return { x: p.x, y: p.y };
    const cx = 1200, cy = 800, a = k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
    return { x: Math.round(cx + (p.x - cx) * c - (p.y - cy) * s), y: Math.round(cy + (p.x - cx) * s + (p.y - cy) * c) };
  }

  A.makeLayout = function (biome) {
    const k = biome.rotate || 0;
    const pts = {
      start: { x: 330, y: 1310 }, beacon: { x: 1230, y: 300 },
      camps: [{ x: 700, y: 1080 }, { x: 1480, y: 980 }, { x: 2040, y: 520 }],
      shrines: [{ x: 540, y: 560 }, { x: 1190, y: 1260 }, { x: 2030, y: 1080 }],
      chests: [{ x: 900, y: 250, golden: false }, { x: 1760, y: 730, golden: true }],
      star: { x: 210, y: 240 }, stash: { x: 2190, y: 1410 }
    };
    const tr = p => rotatePoint(p, k);
    const start = tr(pts.start), beacon = tr(pts.beacon);
    const camps = pts.camps.map(tr), shrines = pts.shrines.map(tr), chests = pts.chests.map(c => Object.assign(tr(c), { golden: c.golden }));
    const star = tr(pts.star), stash = tr(pts.stash);
    function gateFor(secret) {
      const dx = 1200 - secret.x, dy = 800 - secret.y, len = Math.hypot(dx, dy) || 1;
      return { x: Math.round(secret.x + dx / len * 150), y: Math.round(secret.y + dy / len * 150) };
    }
    const barriers = { star: gateFor(star), stash: gateFor(stash) };
    // Пути для рисования троп
    const paths = [
      [start, camps[0], camps[1], camps[2], beacon],
      [camps[0], shrines[0]], [camps[1], shrines[1]], [camps[2], shrines[2]],
      [camps[1], beacon], [start, shrines[1]], [camps[2], chests[1]], [camps[0], chests[0]]
    ];
    const forbidden = [];
    forbidden.push({ x: start.x, y: start.y, r: 190 }, { x: beacon.x, y: beacon.y, r: 530 });
    camps.forEach(c => forbidden.push({ x: c.x, y: c.y, r: 230 }));
    shrines.forEach(c => forbidden.push({ x: c.x, y: c.y, r: 160 }));
    chests.forEach(c => forbidden.push({ x: c.x, y: c.y, r: 110 }));
    forbidden.push({ x: star.x, y: star.y, r: 170 }, { x: stash.x, y: stash.y, r: 140 });
    Object.values(barriers).forEach(b => forbidden.push({ x: b.x, y: b.y, r: 115 }));
    paths.forEach(path => path.forEach(p => forbidden.push({ x: p.x, y: p.y, r: 105 })));
    return { start, beacon, camps, shrines, chests, star, stash, barriers, paths, forbidden };
  };

  const KIND_RADIUS = { rock: 30, bush: 25, ruin: 24, mushroom: 25, reed: 18, mossrock: 30, ice: 30, pine: 23, snowrock: 30, crystal: 28, pillar: 23, cactus: 22, starcrystal: 25, palm: 21, cloud: 21 };

  A.generateObstacles = function (biome, layout, seed) {
    const rng = mulberry32((seed == null ? hash(biome.id) : seed) >>> 0);
    const out = [], count = biome.secret ? 34 : 48;
    let guard = 0;
    while (out.length < count && guard++ < 2200) {
      const kind = biome.obstacles[Math.floor(rng() * biome.obstacles.length)];
      const baseR = KIND_RADIUS[kind] || 28;
      const x = 100 + rng() * (WORLD.w - 200), y = 130 + rng() * (WORLD.h - 230), r = baseR * (0.86 + rng() * 0.28);
      let ok = true;
      for (const f of layout.forbidden) { if (Math.hypot(x - f.x, y - f.y) < f.r + r + 25) { ok = false; break; } }
      if (!ok) continue;
      for (const o of out) { if (Math.hypot(x - o.x, y - o.y) < o.r + r + 55) { ok = false; break; } }
      if (!ok) continue;
      const scale = 0.82 + rng() * 0.42;
      out.push({ x: Math.round(x), y: Math.round(y), kind, r: Math.round(baseR * scale * (KIND_RADIUS[kind] ? 1 : 1)), scale, seed: Math.floor(rng() * 1e6), block: true, breakable: false, biomeId: biome.id });
    }
    return out;
  };

  A.makeBarrier = function (biome, x, y, key) {
    return { x, y, kind: 'barrier', biomeId: biome.id, secretKey: key, r: 42, scale: 1, seed: 7, block: true, breakable: true, hp: 95, maxHp: 95, w: 92 };
  };

  /* ─────────────── Препятствия ─────────────── */
  const BARR = {
    ch1: { a: '#8a6a34', b: '#d8a53e', c: '#5f6f2f' },
    ch2: { a: '#2f6b5a', b: '#7fe0b0', c: '#b06bd8' },
    ch3: { a: '#8fc6e8', b: '#e6fbff', c: '#5c86bd' },
    ch4: { a: '#a33f8b', b: '#ff8bd0', c: '#ffcf6a' },
    ch5: { a: '#6f68d8', b: '#ffe49a', c: '#f6dfbf' }
  };

  const DRAW = {
    rock(ctx, o, t) {
      ctx.fillStyle = '#6f6a70'; ctx.beginPath(); ctx.moveTo(-34, 0); ctx.lineTo(-38, -30); ctx.lineTo(-22, -52); ctx.lineTo(6, -58); ctx.lineTo(30, -44); ctx.lineTo(38, -14); ctx.lineTo(30, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#928b8d'; ctx.beginPath(); ctx.moveTo(-38, -30); ctx.lineTo(-22, -52); ctx.lineTo(6, -58); ctx.lineTo(12, -36); ctx.lineTo(-12, -28); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(20,20,30,.25)'; ctx.beginPath(); ctx.moveTo(12, -36); ctx.lineTo(30, -44); ctx.lineTo(38, -14); ctx.lineTo(30, 0); ctx.lineTo(8, 0); ctx.lineTo(18, -20); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b9a55c'; fillEll(ctx, -20, -46, 12, 6, '#b9a55c', -0.4); ctx.fillStyle = '#d9c574'; fillEll(ctx, -22, -49, 7, 3, '#d9c574', -0.4);
      ctx.strokeStyle = 'rgba(20,20,30,.35)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-4, -28); ctx.lineTo(6, -18); ctx.lineTo(0, -6); ctx.stroke();
    },
    bush(ctx, o, t) {
      const sw = Math.sin(t * 1.4 + o.seed) * 1.5;
      ctx.strokeStyle = '#6b4b2a'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-4, -22); ctx.moveTo(2, -4); ctx.lineTo(12, -30); ctx.moveTo(-2, -10); ctx.lineTo(-16, -34); ctx.stroke();
      [[-20, -28, 20], [0, -42, 24], [20, -28, 20], [-8, -18, 20], [12, -16, 18]].forEach((c, i) => fillEll(ctx, c[0] + sw * (i % 2 ? 0.5 : -0.5), c[1], c[2], c[2] * 0.82, i % 2 ? '#a88b3f' : '#c2a04a'));
      ctx.fillStyle = 'rgba(255,230,150,.35)'; fillEll(ctx, -4, -52, 14, 8, -0.3);
      circle(ctx, 14, -44, 3, '#ffe17a'); circle(ctx, -18, -34, 2.6, '#ffe17a'); circle(ctx, 2, -28, 2.4, '#e9c25e');
    },
    ruin(ctx, o, t) {
      fillEll(ctx, 0, -2, 32, 9, '#8f7450');
      fillRR(ctx, -18, -44, 36, 44, 4, '#c9a877'); fillRR(ctx, -24, -8, 48, 10, 4, '#a98a5b');
      ctx.fillStyle = '#dcc091'; ctx.beginPath(); ctx.moveTo(-18, -44); ctx.lineTo(-18, -60); ctx.lineTo(-4, -72); ctx.lineTo(8, -62); ctx.lineTo(18, -50); ctx.lineTo(18, -44); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(95,68,40,.5)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-12, -36 + i * 10); ctx.lineTo(12, -36 + i * 10); ctx.stroke(); }
      ctx.fillStyle = '#ffcf6a'; tri(ctx, 0, -38, 6, -30, -6, -30, 'rgba(255,207,106,.8)'); circle(ctx, 0, -24, 3, '#ffcf6a');
      ctx.strokeStyle = '#6f8b3f'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-18, -4); ctx.quadraticCurveTo(-26, -24, -14, -40); ctx.stroke();
      fillEll(ctx, -14, -38, 7, 4, '#86a84c', 0.5);
    },
    mushroom(ctx, o, t) {
      const pulse = 0.75 + Math.sin(t * 2 + o.seed) * 0.2;
      ctx.save(); glow(ctx, '#7ff0d0', 14 * pulse);
      fillRR(ctx, -8, -30, 16, 30, 7, '#e8dcc8'); fillEll(ctx, 0, -30, 30, 16, '#3fa58f');
      ctx.restore();
      fillEll(ctx, -2, -34, 16, 7, 'rgba(200,255,240,.35)'); circle(ctx, -10, -31, 3.4, '#d6fff2'); circle(ctx, 9, -28, 2.8, '#d6fff2');
      fillRR(ctx, -24, -18, 10, 18, 5, '#d9cdbb'); ctx.save(); glow(ctx, '#b684ff', 10); fillEll(ctx, -19, -18, 16, 9, '#8b63c9'); ctx.restore(); circle(ctx, -23, -20, 2.2, '#e8d6ff'); circle(ctx, -14, -19, 2, '#e8d6ff');
      fillRR(ctx, 18, -11, 8, 11, 4, '#d9cdbb'); ctx.save(); glow(ctx, '#7ff0d0', 8); fillEll(ctx, 22, -11, 12, 7, '#4fb8a0'); ctx.restore();
    },
    reed(ctx, o, t) {
      const sw = Math.sin(t * 1.8 + o.seed) * 0.05;
      ctx.save(); ctx.rotate(sw);
      ctx.strokeStyle = '#4f7a4c'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      [-18, -4, 10, 22].forEach((x, i) => { ctx.beginPath(); ctx.moveTo(x, 0); ctx.quadraticCurveTo(x + (i - 1.5) * 4, -34, x + (i - 1.5) * 8, -62 - (i % 2) * 14); ctx.stroke(); });
      ctx.fillStyle = '#7a5a3a'; [[-18, -54, 0.2], [10, -64, -0.1], [22, -40, 0.3]].forEach(r => fillEll(ctx, r[0] + (r[0] - 3) * 0.1, r[1], 6, 15, r[0] < 0 ? '#8a5d3b' : '#6f4a2f', r[2]));
      ctx.fillStyle = '#6b9a5a'; [[-12, -30, -30, -50, -2, -26], [4, -36, 8, -58, 16, -28], [16, -20, 34, -36, 24, -14]].forEach(a => { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(a[2], a[3], a[4], a[5]); ctx.quadraticCurveTo(a[2] * 0.6, a[3] * 0.5, a[0], a[1]); ctx.fill(); });
      ctx.restore();
    },
    mossrock(ctx, o, t) {
      ctx.fillStyle = '#3c5350'; ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(-40, -26); ctx.lineTo(-24, -50); ctx.lineTo(6, -58); ctx.lineTo(32, -40); ctx.lineTo(38, -12); ctx.lineTo(30, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#557571'; ctx.beginPath(); ctx.moveTo(-40, -26); ctx.lineTo(-24, -50); ctx.lineTo(6, -58); ctx.lineTo(8, -38); ctx.lineTo(-16, -30); ctx.closePath(); ctx.fill();
      ctx.save(); glow(ctx, '#72e6b8', 10); ctx.fillStyle = 'rgba(110,230,180,.6)'; fillEll(ctx, -10, -54, 20, 7, 'rgba(110,230,180,.6)', -0.25); fillEll(ctx, 20, -40, 12, 5, 'rgba(110,230,180,.5)', 0.4); ctx.restore();
      [[-16, -50, 5], [4, -44, 4], [24, -34, 3.4]].forEach(m => { ctx.fillStyle = '#e8f2df'; fillRR(ctx, m[0] - 1.5, m[1], 3, m[2] + 3, 1.5, '#e8f2df'); circle(ctx, m[0], m[1], m[2] * 0.8, '#b7a4ff'); });
    },
    ice(ctx, o, t) {
      ctx.save(); glow(ctx, '#8fe6ff', 14);
      [[-26, 0, -34, -72, -8, -18, -4, 0], [2, 0, 4, -104, 30, -22, 22, 0], [16, 0, 34, -58, 44, -10, 30, 0]].forEach((c, i) => {
        const g = ctx.createLinearGradient(0, c[3], 0, 0); g.addColorStop(0, i === 1 ? '#e6fbff' : '#b7e8ff'); g.addColorStop(1, i === 1 ? '#6cb8ee' : '#4a8bc9');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[2], c[3]); ctx.lineTo(c[4], c[5]); ctx.lineTo(c[6], c[7]); ctx.closePath(); ctx.fill();
      });
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.moveTo(4, -104); ctx.lineTo(4, -26); ctx.lineTo(14, -34); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-34, -72); ctx.moveTo(2, 0); ctx.lineTo(4, -104); ctx.stroke();
    },
    pine(ctx, o, t) {
      fillRR(ctx, -7, -28, 14, 30, 4, '#5a4030');
      [[0, -104, 32, -52], [0, -78, 42, -28], [0, -52, 50, -4]].forEach(layer => {
        const g = ctx.createLinearGradient(0, layer[1], 0, layer[3]); g.addColorStop(0, '#3f7d7a'); g.addColorStop(1, '#265257');
        tri(ctx, layer[0], layer[1], layer[0] - layer[2], layer[3], layer[0] + layer[2], layer[3], '#2f6468');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(layer[0], layer[1]); ctx.lineTo(layer[0] - layer[2], layer[3]); ctx.lineTo(layer[0] + layer[2], layer[3]); ctx.closePath(); ctx.fill();
        // снежные шапки
        ctx.fillStyle = '#eef8ff'; ctx.beginPath(); ctx.moveTo(layer[0], layer[1]); ctx.lineTo(layer[0] - layer[2] * 0.58, layer[1] + (layer[3] - layer[1]) * 0.62); ctx.lineTo(layer[0] - layer[2] * 0.28, layer[1] + (layer[3] - layer[1]) * 0.5); ctx.lineTo(layer[0] + layer[2] * 0.1, layer[1] + (layer[3] - layer[1]) * 0.64); ctx.lineTo(layer[0] + layer[2] * 0.42, layer[1] + (layer[3] - layer[1]) * 0.5); ctx.closePath(); ctx.fill();
      });
      fillEll(ctx, 0, 0, 42, 10, 'rgba(230,246,255,.85)');
      circle(ctx, -24, -34, 3, '#ffe38a'); circle(ctx, 28, -24, 3, '#ffcf6a');
    },
    snowrock(ctx, o, t) {
      ctx.fillStyle = '#6e88aa'; ctx.beginPath(); ctx.moveTo(-36, 0); ctx.lineTo(-40, -28); ctx.lineTo(-22, -52); ctx.lineTo(8, -58); ctx.lineTo(32, -40); ctx.lineTo(38, -12); ctx.lineTo(28, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#95b3d4'; ctx.beginPath(); ctx.moveTo(-40, -28); ctx.lineTo(-22, -52); ctx.lineTo(8, -58); ctx.lineTo(6, -40); ctx.lineTo(-18, -32); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f4fbff'; ctx.beginPath(); ctx.moveTo(-23, -51); ctx.quadraticCurveTo(-4, -70, 16, -54); ctx.quadraticCurveTo(30, -44, 36, -30); ctx.quadraticCurveTo(18, -40, 4, -44); ctx.quadraticCurveTo(-8, -38, -23, -51); ctx.fill();
      fillEll(ctx, 0, 0, 42, 9, 'rgba(238,248,255,.8)');
    },
    crystal(ctx, o, t) {
      const pulse = 0.8 + Math.sin(t * 2 + o.seed) * 0.2;
      ctx.save(); glow(ctx, '#ff7ad1', 16 * pulse);
      [[-26, 0, -34, -66, -8, -18, -4, 0], [2, 0, 2, -100, 30, -20, 20, 0], [18, 0, 38, -56, 46, -10, 30, 0]].forEach((c, i) => {
        const g = ctx.createLinearGradient(0, c[3], 0, 0); g.addColorStop(0, i === 1 ? '#ffd1f0' : '#ff9be0'); g.addColorStop(1, i === 1 ? '#d248a8' : '#8c2c87');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[2], c[3]); ctx.lineTo(c[4], c[5]); ctx.lineTo(c[6], c[7]); ctx.closePath(); ctx.fill();
      });
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.moveTo(2, -100); ctx.lineTo(2, -24); ctx.lineTo(12, -32); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd166'; circle(ctx, -6, -10, 3, '#ffd166'); circle(ctx, 30, -8, 2.4, '#ffd166');
    },
    pillar(ctx, o, t) {
      const g = ctx.createLinearGradient(-24, 0, 24, 0); g.addColorStop(0, '#3a2c5e'); g.addColorStop(0.5, '#6b4d8f'); g.addColorStop(1, '#2d2149');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(-20, -88); ctx.lineTo(-28, -96); ctx.lineTo(0, -108); ctx.lineTo(28, -96); ctx.lineTo(20, -88); ctx.lineTo(24, 0); ctx.closePath(); ctx.fill();
      fillRR(ctx, -28, -86, 56, 10, 3, '#8a63b3'); fillEll(ctx, 0, 0, 32, 8, '#2a2044');
      ctx.save(); glow(ctx, '#ff8bd0', 12); ctx.strokeStyle = '#ff9be0'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      [[-8, -70, 8, -70, 0, -56], [-8, -44, 8, -44, 0, -30], [-8, -20, 8, -20, 0, -10]].forEach(s => { ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.lineTo(s[4], s[5]); ctx.closePath(); ctx.stroke(); });
      ctx.restore();
      if (Math.sin(t * 2 + o.seed) > 0.3) { ctx.save(); glow(ctx, '#7fe4ff', 10); circle(ctx, 0, -96, 5, '#8ff0ff'); ctx.restore(); }
    },
    cactus(ctx, o, t) {
      ctx.save(); glow(ctx, '#ffb36b', 6); fillRR(ctx, -18, -48, 36, 50, 17, '#3f8a66'); fillRR(ctx, -36, -38, 16, 22, 8, '#3f8a66'); fillRR(ctx, 20, -54, 16, 20, 8, '#3f8a66'); ctx.restore();
      ctx.strokeStyle = 'rgba(20,60,45,.4)'; ctx.lineWidth = 2; [-8, 0, 8].forEach(x => { ctx.beginPath(); ctx.moveTo(x, -44); ctx.lineTo(x, -6); ctx.stroke(); });
      ctx.strokeStyle = '#d9e9a8'; ctx.lineWidth = 1.5; [[-12, -30, -18, -34], [12, -22, 18, -26], [-12, -10, -18, -14], [12, -40, 18, -44]].forEach(s => { ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke(); });
      ctx.fillStyle = '#ff7f9c'; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; circle(ctx, 0 + Math.cos(a) * 5, -52 + Math.sin(a) * 5, 4, '#ff7f9c'); } circle(ctx, 0, -52, 3, '#ffe38a');
    },
    starcrystal(ctx, o, t) {
      const fl = Math.sin(t * 2 + o.seed) * 4;
      ctx.save(); glow(ctx, '#9fb0ff', 18);
      ctx.fillStyle = 'rgba(120,120,240,.25)'; fillEll(ctx, 0, 0, 36, 10, 'rgba(120,120,240,.25)');
      fillEll(ctx, 0, 0, 20, 6, 'rgba(150,150,255,.35)');
      [[-18, -22 + fl * 0.4, 0, -76 + fl, 18, -22 + fl * 0.4, 0, 4]].forEach(c => {
        const g = ctx.createLinearGradient(0, c[1], 0, c[5]); g.addColorStop(0, '#fff3c4'); g.addColorStop(0.5, '#8f9cff'); g.addColorStop(1, '#4b46b5');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[2], c[3]); ctx.lineTo(c[4], c[5]); ctx.lineTo(c[6], c[7]); ctx.closePath(); ctx.fill();
      });
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; tri(ctx, 0, -76 + fl, -6, -26 + fl * 0.4, 4, -22 + fl * 0.4, 'rgba(255,255,255,.5)');
      [[-28, -50 + fl, 3], [24, -62 - fl, 4], [30, -26 + fl, 2.5], [-22, -18 - fl, 2]].forEach(s => circle(ctx, s[0], s[1], s[2], '#fff1b8'));
    },
    palm(ctx, o, t) {
      const sw = Math.sin(t * 1.5 + o.seed) * 0.05;
      ctx.strokeStyle = '#b98a52'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-14, -46, 2, -86); ctx.stroke();
      ctx.strokeStyle = 'rgba(70,40,20,.35)'; ctx.lineWidth = 2.5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-8 + i * 1.5, -12 - i * 14); ctx.lineTo(8 + i * 0.6, -16 - i * 14); ctx.stroke(); }
      ctx.save(); ctx.translate(2, -86); ctx.rotate(sw); glow(ctx, '#8fd4ff', 12);
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI + i * Math.PI / 6;
        const g = ctx.createLinearGradient(0, 0, Math.cos(a) * 50, Math.sin(a) * 38); g.addColorStop(0, i % 2 ? '#6a7bd8' : '#8fd4ff'); g.addColorStop(1, 'rgba(160,120,255,.25)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(a) * 34, Math.sin(a) * 38 - 18, Math.cos(a) * 52, Math.sin(a) * 38 + 8); ctx.quadraticCurveTo(Math.cos(a) * 28, Math.sin(a) * 34 + 8, 0, 0); ctx.fill();
      }
      ctx.restore(); circle(ctx, 2, -88, 7, '#ffd166'); circle(ctx, 26, -108 + sw * 80, 3, '#fff1b8'); circle(ctx, -30, -72, 2.4, '#ffe9a6');
    },
    cloud(ctx, o, t) {
      const fl = Math.sin(t * 1.3 + o.seed) * 4;
      ctx.save(); glow(ctx, '#c7b8ff', 12); ctx.translate(0, fl);
      [[-18, -34, 22, 17], [4, -46, 26, 20], [26, -34, 19, 15], [4, -26, 30, 15]].forEach(c => fillEll(ctx, c[0], c[1], c[2], c[3], 'rgba(190,170,240,.86)'));
      ctx.fillStyle = 'rgba(255,255,255,.45)'; fillEll(ctx, 0, -52, 17, 8, -0.2);
      ctx.restore();
      ctx.fillStyle = 'rgba(120,100,200,.3)'; fillEll(ctx, 0, 0, 30, 7); fillEll(ctx, 0, 4, 14, 4, 'rgba(255,225,160,.35)');
      circle(ctx, -16, -30 + fl, 2.6, '#fff1b8'); circle(ctx, 24, -28 + fl, 2.2, '#ffe9a6');
    },
    barrier(ctx, o, t) {
      const pal = BARR[o.biomeId] || BARR.ch1;
      const hpK = Math.max(0, o.hp / o.maxHp);
      const pulse = 0.7 + Math.sin(t * 3 + o.seed) * 0.2;
      ctx.save(); ctx.translate(0, 0);
      // основание
      fillEll(ctx, 0, 2, 48, 13, 'rgba(0,0,0,.28)');
      // спутанные шипы/кристаллы
      ctx.save(); glow(ctx, pal.b, 10 * pulse);
      [[-34, 0, -42, -58, -22, -84, -10, -38, -4, 0], [-12, 0, -14, -86, 0, -108, 14, -80, 18, 0], [16, 0, 26, -60, 42, -76, 38, -28, 34, 0]].forEach((c, i) => {
        ctx.fillStyle = i === 1 ? pal.b : pal.a;
        ctx.beginPath(); ctx.moveTo(c[0], c[1]); ctx.lineTo(c[2], c[3]); ctx.lineTo(c[4], c[5]); ctx.lineTo(c[6], c[7]); ctx.lineTo(c[8], c[9]); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = rgba(pal.c, 0.6); ctx.lineWidth = 2; ctx.stroke();
      });
      ctx.restore();
      // светящиеся трещины
      ctx.save(); glow(ctx, pal.b, 8); ctx.strokeStyle = pal.b; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-22 + i * 20, -12); ctx.lineTo(-16 + i * 20, -28 - i * 6); ctx.lineTo(-22 + i * 20, -40 - i * 8); ctx.stroke(); }
      ctx.restore();
      if (hpK < 1) {
        ctx.strokeStyle = 'rgba(10,10,20,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-4, -88); ctx.lineTo(8, -64); ctx.lineTo(-8, -46); ctx.lineTo(6, -24); ctx.stroke();
        fillRR(ctx, -32, -122, 64, 6, 3, 'rgba(10,14,24,.75)'); fillRR(ctx, -32, -122, 64 * hpK, 6, 3, '#ffb36b');
      }
      ctx.restore();
    }
  };

  A.drawObstacle = function (ctx, ob, t) {
    const fn = DRAW[ob.kind] || DRAW.rock;
    ctx.save(); ctx.translate(ob.x, ob.y);
    if (ob.kind !== 'barrier') { ctx.fillStyle = 'rgba(0,0,0,.22)'; ell(ctx, 0, 2, 34 * ob.scale, 9 * ob.scale); ctx.fill(); }
    const s = ob.kind === 'barrier' ? 1 : ob.scale;
    ctx.scale(s, s);
    if (ob.hitFlash > 0) { ctx.globalAlpha *= 0.7 + Math.sin(t * 50) * 0.2; }
    fn(ctx, ob, t);
    ctx.restore();
  };

  /* ─────────────── Объекты-сооружения ─────────────── */
  A.drawShrine = function (ctx, s, t, biome) {
    const col = (biome && biome.colors.ui) || '#ffd166';
    ctx.save(); ctx.translate(s.x, s.y);
    ctx.fillStyle = 'rgba(0,0,0,.28)'; fillEll(ctx, 0, 4, 40, 12, 'rgba(0,0,0,.28)');
    fillEll(ctx, 0, -2, 34, 12, '#3a3a52'); fillEll(ctx, 0, -6, 28, 9, '#56567a');
    ctx.save(); ctx.strokeStyle = rgba(col, 0.5); ctx.lineWidth = 2.4; ctx.setLineDash([6, 7]); ctx.lineDashOffset = -t * 10; ctx.beginPath(); ctx.ellipse(0, -2, 40, 14, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    if (!s.taken) {
      const bob = Math.sin(t * 2.4 + s.x * 0.01) * 5;
      ctx.save(); glow(ctx, col, s.active ? 22 : 14); ctx.translate(0, -58 + bob); ctx.rotate(Math.sin(t * 1.2 + s.y * 0.01) * 0.15);
      const g = ctx.createLinearGradient(0, -28, 0, 24); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.35));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(17, -6); ctx.lineTo(9, 24); ctx.lineTo(-9, 24); ctx.lineTo(-17, -6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(-6, -6); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill();
      ctx.restore();
      if (s.active) { ctx.fillStyle = 'rgba(255,90,80,.85)'; fillEll(ctx, 0, -100 + bob, 5, 5); }
      else { [[-26, -52, 2, 0.6], [24, -74, 2.4, 0.4], [10, -104, 1.8, 0.5]].forEach(p => { ctx.fillStyle = rgba(col, p[3] * (0.5 + Math.sin(t * 3 + p[0]) * 0.5) + 0.2); circle(ctx, p[0], p[1] + bob, p[2], ctx.fillStyle); }); }
    } else {
      fillEll(ctx, 0, -2, 34, 11, '#3a3a52'); fillEll(ctx, 0, -5, 28, 8, '#56567a');
      ctx.fillStyle = 'rgba(10,10,20,.35)'; fillEll(ctx, 0, -5, 14, 4);
    }
    ctx.restore();
  };

  A.drawChest = function (ctx, c, t) {
    ctx.save(); ctx.translate(c.x, c.y);
    const gold = c.golden;
    ctx.fillStyle = 'rgba(0,0,0,.28)'; fillEll(ctx, 0, 3, 34, 10, 'rgba(0,0,0,.28)');
    if (!c.opened) {
      ctx.save(); glow(ctx, gold ? '#ffd166' : '#ffb36b', gold ? 18 : 8); ctx.fillStyle = gold ? '#b97a28' : '#7d5a3c'; fillRR(ctx, -28, -30, 56, 32, 7, gold ? '#b97a28' : '#7d5a3c'); ctx.restore();
      fillRR(ctx, -28, -30, 56, 12, 6, gold ? '#e2a63d' : '#96704a');
      fillRR(ctx, -25, -36, 50, 14, 7, gold ? '#d99a32' : '#8a6644');
      fillRR(ctx, -4, -34, 8, 22, 3, '#ffd166'); fillEll(ctx, 0, -22, 6, 6, '#fff1b8'); circle(ctx, 0, -22, 2.4, '#5a3c1e');
      ctx.strokeStyle = 'rgba(255,230,170,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-23, -8); ctx.lineTo(23, -8); ctx.stroke();
      if (gold) { [[-34, -58, 4, 0], [32, -64, 3, 1.4], [18, -80, 2.4, 2.7], [-22, -78, 2, 0.8]].forEach(p => { ctx.fillStyle = `rgba(255,236,160,${0.5 + Math.sin(t * 4 + p[3]) * 0.4})`; circle(ctx, p[0], p[1] + Math.sin(t * 2 + p[3]) * 3, p[2], ctx.fillStyle); }); }
    } else {
      fillRR(ctx, -28, -26, 56, 28, 7, gold ? '#8f6228' : '#6a4f36');
      ctx.save(); ctx.translate(0, -26); ctx.rotate(-0.55); fillRR(ctx, -26, -14, 52, 14, 7, gold ? '#b97a28' : '#7d5a3c'); ctx.restore();
      ctx.fillStyle = 'rgba(10,10,20,.5)'; fillEll(ctx, 0, -26, 24, 6);
    }
    ctx.restore();
  };

  A.drawBeacon = function (ctx, b, t, biome, ready, active) {
    const col = (biome && biome.colors.ui) || '#ffd166';
    ctx.save(); ctx.translate(b.x, b.y);
    ctx.fillStyle = 'rgba(0,0,0,.32)'; fillEll(ctx, 0, 6, 68, 20, 'rgba(0,0,0,.32)');
    // ступени
    fillEll(ctx, 0, 0, 62, 20, '#3a3a54'); fillEll(ctx, 0, -8, 50, 16, '#555576'); fillEll(ctx, 0, -15, 38, 12, '#76769c');
    ctx.save(); ctx.strokeStyle = rgba(col, ready && !b.lit ? 0.8 : 0.4); ctx.lineWidth = 3; ctx.setLineDash([9, 8]); ctx.lineDashOffset = -t * (ready ? 24 : 8); ctx.beginPath(); ctx.ellipse(0, 0, 74, 25, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    // чаша
    ctx.fillStyle = '#2c2c44'; ctx.beginPath(); ctx.moveTo(-30, -28); ctx.quadraticCurveTo(0, -8, 30, -28); ctx.lineTo(24, -46); ctx.lineTo(-24, -46); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffcf5a'; ctx.save(); glow(ctx, '#ffcf5a', 10); fillRR(ctx, -27, -52, 54, 9, 4, '#ffcf5a'); ctx.restore();
    ctx.fillStyle = '#5a5a82'; fillRR(ctx, -10, -36, 20, 6, 3, '#5a5a82');
    if (b.lit) {
      const fl = Math.sin(t * 7) * 5;
      ctx.save(); glow(ctx, '#ffb347', 34);
      const g = ctx.createLinearGradient(0, -150, 0, -48); g.addColorStop(0, '#fff6c2'); g.addColorStop(0.45, '#ffc24d'); g.addColorStop(1, '#ff6b3d');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -152 - fl); ctx.bezierCurveTo(38, -110, 34, -74, 0, -48); ctx.bezierCurveTo(-34, -74, -38, -110, 0, -152 - fl); ctx.fill();
      ctx.fillStyle = 'rgba(255,250,220,.75)'; ctx.beginPath(); ctx.moveTo(0, -118 - fl * 0.5); ctx.bezierCurveTo(16, -94, 14, -72, 0, -58); ctx.bezierCurveTo(-14, -72, -16, -94, 0, -118 - fl * 0.5); ctx.fill();
      ctx.restore();
      for (let i = 0; i < 5; i++) { const ph = (t * 0.8 + i * 0.23) % 1; ctx.fillStyle = `rgba(255,220,130,${0.8 * (1 - ph)})`; circle(ctx, Math.sin(i * 2.1 + t) * 28, -86 - ph * 85, 3.4 * (1 - ph * 0.5), ctx.fillStyle); }
    } else {
      ctx.fillStyle = ready ? '#ffcf5a' : '#51433a'; fillEll(ctx, 0, -50, 18 + (ready ? Math.sin(t * 5) * 2 : 0), 6, ready ? '#ffcf5a' : '#51433a');
      if (ready) { ctx.save(); glow(ctx, col, 20); ctx.strokeStyle = rgba(col, 0.7); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, -78, 34 + Math.sin(t * 3) * 4, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      else { for (let i = 0; i < 3; i++) { const ph = (t * 0.35 + i * 0.33) % 1; ctx.fillStyle = `rgba(140,140,170,${0.35 * (1 - ph)})`; fillEll(ctx, Math.sin(i * 3 + t) * 10, -62 - ph * 36, 9, 6, ctx.fillStyle); } }
    }
    ctx.restore();
  };

  A.drawCampfire = function (ctx, camp, t) {
    ctx.save(); ctx.translate(camp.x, camp.y);
    // кольцо камней
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; fillEll(ctx, Math.cos(a) * 32, Math.sin(a) * 12 + 2, 8, 5.5, i % 2 ? '#6d6a78' : '#8a8796', a); }
    ctx.strokeStyle = '#5b3d27'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-16, 2); ctx.lineTo(16, -8); ctx.moveTo(-16, -8); ctx.lineTo(16, 2); ctx.stroke();
    if (camp.lit) {
      const fl = Math.sin(t * 8 + camp.x) * 4;
      ctx.save(); glow(ctx, '#ff9e45', camp.active ? 26 : 20);
      const g = ctx.createLinearGradient(0, -62, 0, -4); g.addColorStop(0, '#fff3b0'); g.addColorStop(0.5, '#ffb347'); g.addColorStop(1, '#ff5d3a');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -62 - fl); ctx.bezierCurveTo(24, -38, 22, -16, 0, -2); ctx.bezierCurveTo(-22, -16, -24, -38, 0, -62 - fl); ctx.fill();
      ctx.fillStyle = 'rgba(255,250,220,.8)'; ctx.beginPath(); ctx.moveTo(0, -38 - fl * 0.5); ctx.bezierCurveTo(11, -26, 10, -12, 0, -6); ctx.bezierCurveTo(-10, -12, -11, -26, 0, -38 - fl * 0.5); ctx.fill();
      ctx.restore();
      for (let i = 0; i < 4; i++) { const ph = (t * 0.9 + i * 0.27) % 1; ctx.fillStyle = `rgba(255,220,130,${0.85 * (1 - ph)})`; circle(ctx, Math.sin(i * 2.3 + t * 1.5) * 18, -48 - ph * 46, 3 * (1 - ph * 0.5), ctx.fillStyle); }
    } else {
      circle(ctx, 0, -4, 6, '#3a2a22'); if (camp.active) circle(ctx, 0, -5, 4 + Math.sin(t * 10) * 1.5, '#ff9e45');
    }
    ctx.restore();
  };

  A.drawStash = function (ctx, s, t) {
    ctx.save(); ctx.translate(s.x, s.y);
    ctx.fillStyle = 'rgba(0,0,0,.28)'; fillEll(ctx, 0, 3, 32, 10, 'rgba(0,0,0,.28)');
    if (!s.found) {
      ctx.save(); glow(ctx, '#ffd166', 14);
      fillRR(ctx, -24, -34, 48, 34, 12, '#7a4a2c'); fillRR(ctx, -28, -42, 56, 12, 6, '#a3683c'); fillRR(ctx, -4, -48, 8, 12, 4, '#ffd166'); ctx.restore();
      ctx.strokeStyle = '#4a2e1c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-24, -18); ctx.lineTo(24, -18); ctx.stroke();
      fillEll(ctx, 0, -20, 9, 9, '#ffd166'); ctx.fillStyle = '#7a4a2c'; ctx.font = 'bold 11px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🥟', 0, -19);
      for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i * 0.33) % 1; ctx.fillStyle = `rgba(255,245,225,${0.45 * (1 - ph)})`; fillEll(ctx, -10 + i * 12 + Math.sin(t * 2 + i) * 4, -58 - ph * 36, 8, 6, ctx.fillStyle); }
    } else {
      fillRR(ctx, -24, -26, 48, 26, 10, '#5c3b26'); fillRR(ctx, -28, -34, 56, 10, 5, '#7d5334'); fillEll(ctx, 0, -26, 20, 6, 'rgba(15,10,8,.5)');
      ctx.fillStyle = 'rgba(255,220,150,.35)'; fillEll(ctx, 0, 0, 24, 6, 'rgba(255,220,150,.35)');
    }
    ctx.restore();
  };

  /* ─────────────── Земля ─────────────── */
  function drawSmooth(ctx, pts) {
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
    }
    const last = pts[pts.length - 1]; ctx.lineTo(last.x, last.y);
  }
  function isForbidden(x, y, extra, fb) { for (const f of fb) if (Math.hypot(x - f.x, y - f.y) < f.r + extra) return true; return false; }

  A.drawGround = function (canvas, biome, layout) {
    const W = WORLD.w, H = WORLD.h;
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    const c = biome.colors, rng = mulberry32(hash(biome.id + 'ground'));
    // база
    const base = ctx.createLinearGradient(0, 0, W * 0.4, H);
    base.addColorStop(0, c.light); base.addColorStop(0.45, c.base); base.addColorStop(1, c.dark);
    ctx.fillStyle = base; ctx.fillRect(0, 0, W, H);
    // большие цветовые пятна
    for (let i = 0; i < 26; i++) {
      const x = rng() * W, y = rng() * H, r = 180 + rng() * 380;
      const g = ctx.createRadialGradient(x, y, 10, x, y, r);
      const col = rng() > 0.5 ? c.light : c.dark;
      g.addColorStop(0, rgba(col, 0.12 + rng() * 0.1)); g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // биомная фактура
    if (biome.id === 'ch2' || biome.id === 'ch5') {
      for (let i = 0; i < (biome.id === 'ch5' ? 7 : 9); i++) {
        const x = 200 + rng() * (W - 400), y = 200 + rng() * (H - 400), rx = 90 + rng() * 120, ry = 40 + rng() * 55;
        if (isForbidden(x, y, rx * 0.6, layout.forbidden)) continue;
        ctx.fillStyle = biome.id === 'ch5' ? 'rgba(90,110,255,.26)' : 'rgba(40,150,140,.45)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rng() * 0.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = biome.id === 'ch5' ? 'rgba(190,200,255,.35)' : 'rgba(170,255,230,.35)'; ctx.lineWidth = 4; ctx.stroke();
        ctx.fillStyle = biome.id === 'ch5' ? 'rgba(230,230,255,.2)' : 'rgba(170,255,230,.18)'; fillEll(ctx, x - rx * 0.2, y - ry * 0.2, rx * 0.5, ry * 0.28);
        if (biome.id === 'ch2') { for (let k = 0; k < 4; k++) fillEll(ctx, x + (rng() - 0.5) * rx, y + (rng() - 0.5) * ry, 13, 8, '#4f9a7f', rng()); }
      }
    }
    if (biome.id === 'ch3') {
      for (let i = 0; i < 22; i++) { const x = rng() * W, y = rng() * H, rx = 120 + rng() * 180, ry = 30 + rng() * 40; fillEll(ctx, x, y, rx, ry, 'rgba(240,250,255,.16)', (rng() - 0.5) * 0.4); }
    }
    if (biome.id === 'ch4') {
      for (let i = 0; i < 26; i++) {
        const x = rng() * W, y = rng() * H, w = 100 + rng() * 200;
        ctx.strokeStyle = rgba(rng() > 0.5 ? c.accent : c.light, 0.16); ctx.lineWidth = 3 + rng() * 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x, y - 18 - rng() * 22, x + w / 2, y); ctx.stroke();
      }
    }
    if (biome.id === 'ch5') {
      for (let i = 0; i < 60; i++) { const x = rng() * W, y = rng() * H, r = 1.5 + rng() * 3.5; ctx.fillStyle = rgba('#fff1b8', 0.25 + rng() * 0.45); circle(ctx, x, y, r, ctx.fillStyle); }
    }
    // тропы
    layout.paths.forEach((pts, idx) => {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      drawSmooth(ctx, pts); ctx.strokeStyle = rgba(c.path, 0.30); ctx.lineWidth = 124; ctx.stroke();
      drawSmooth(ctx, pts); ctx.strokeStyle = rgba(c.light, 0.22); ctx.lineWidth = 80; ctx.stroke();
      if (biome.id === 'ch5') { drawSmooth(ctx, pts); ctx.save(); glow(ctx, c.accent, 16); ctx.strokeStyle = rgba(c.accent, 0.32); ctx.lineWidth = 10; ctx.stroke(); ctx.restore(); }
      ctx.save(); ctx.setLineDash([3, 30]); ctx.lineCap = 'round'; drawSmooth(ctx, pts); ctx.strokeStyle = rgba(c.accent, idx === 0 ? 0.5 : 0.28); ctx.lineWidth = 7; ctx.stroke(); ctx.restore();
    });
    // мелкая фактура: трава/снег/песок
    for (let i = 0; i < 1900; i++) {
      const x = rng() * W, y = rng() * H, kind = rng();
      if (biome.id === 'ch1' || biome.id === 'ch4') {
        if (kind < 0.55) {
          ctx.strokeStyle = rgba(rng() > 0.5 ? c.accent : (biome.id === 'ch4' ? c.dark : '#7d6a35'), 0.25 + rng() * 0.25); ctx.lineWidth = 1.6 + rng() * 1.4; ctx.lineCap = 'round';
          const h = 7 + rng() * 11; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 3, y - h * 0.6, x + (rng() - 0.5) * 12, y - h); ctx.stroke();
        } else if (kind < 0.85) { ctx.fillStyle = rgba(c.dark, 0.25); fillEll(ctx, x, y, 2 + rng() * 3, 1.4 + rng() * 2); }
      } else if (biome.id === 'ch2') {
        if (kind < 0.5) { ctx.fillStyle = rgba(c.particle, 0.10 + rng() * 0.2); circle(ctx, x, y, 1 + rng() * 2.4, ctx.fillStyle); }
        else if (kind < 0.8) { ctx.strokeStyle = rgba('#9be8c8', 0.2); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 6 + rng() * 10, 0.2, 0.9); ctx.stroke(); }
      } else if (biome.id === 'ch3') {
        if (kind < 0.6) { ctx.fillStyle = rgba('#ffffff', 0.25 + rng() * 0.5); circle(ctx, x, y, 1 + rng() * 2.6, ctx.fillStyle); }
        else if (kind < 0.85) { ctx.fillStyle = rgba(c.dark, 0.25); fillEll(ctx, x, y, 2 + rng() * 4, 1.5 + rng() * 2); }
      } else {
        if (kind < 0.6) { ctx.fillStyle = rgba(c.accent, 0.16 + rng() * 0.3); circle(ctx, x, y, 1 + rng() * 2.2, ctx.fillStyle); }
        else if (kind < 0.8) { ctx.fillStyle = 'rgba(255,255,255,.12)'; circle(ctx, x, y, 1 + rng() * 1.6, ctx.fillStyle); }
      }
    }
    // мелкие цветы/камешки
    for (let i = 0; i < 90; i++) {
      const x = rng() * W, y = rng() * H;
      if (biome.id === 'ch1') { ctx.fillStyle = rng() > 0.5 ? 'rgba(255,225,150,.65)' : 'rgba(240,180,190,.5)'; circle(ctx, x, y, 2 + rng() * 2, ctx.fillStyle); }
      else if (biome.id === 'ch2' || biome.id === 'ch5') { ctx.fillStyle = rgba(c.accent, 0.4 + rng() * 0.3); circle(ctx, x, y, 1.5 + rng() * 2, ctx.fillStyle); }
      else if (biome.id === 'ch4') { ctx.fillStyle = rgba(c.accent, 0.35); tri(ctx, x, y - 4, x + 4, y + 3, x - 4, y + 3, ctx.fillStyle); }
    }
    // рунные круги на стоянках
    layout.camps.forEach(cp => {
      ctx.save(); ctx.strokeStyle = rgba(c.accent, 0.2); ctx.lineWidth = 4; ctx.setLineDash([14, 16]); ctx.beginPath(); ctx.arc(cp.x, cp.y, 150, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.strokeStyle = rgba(c.accent, 0.12); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cp.x, cp.y, 168, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    });
    layout.shrines.forEach(sp => {
      ctx.save(); ctx.strokeStyle = rgba(c.accent, 0.16); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(sp.x, sp.y, 78, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(sp.x + Math.cos(a) * 60, sp.y + Math.sin(a) * 60); ctx.lineTo(sp.x + Math.cos(a) * 72, sp.y + Math.sin(a) * 72); ctx.stroke(); }
      ctx.restore();
    });
    // рамка мира и виньетка
    const edge = ctx.createLinearGradient(0, 0, 0, 160); edge.addColorStop(0, 'rgba(6,8,18,.55)'); edge.addColorStop(1, 'rgba(6,8,18,0)'); ctx.fillStyle = edge; ctx.fillRect(0, 0, W, 160);
    const edge2 = ctx.createLinearGradient(0, H, 0, H - 140); edge2.addColorStop(0, 'rgba(6,8,18,.55)'); edge2.addColorStop(1, 'rgba(6,8,18,0)'); ctx.fillStyle = edge2; ctx.fillRect(0, H - 140, W, 140);
    const edge3 = ctx.createLinearGradient(0, 0, 150, 0); edge3.addColorStop(0, 'rgba(6,8,18,.5)'); edge3.addColorStop(1, 'rgba(6,8,18,0)'); ctx.fillStyle = edge3; ctx.fillRect(0, 0, 150, H);
    const edge4 = ctx.createLinearGradient(W, 0, W - 150, 0); edge4.addColorStop(0, 'rgba(6,8,18,.5)'); edge4.addColorStop(1, 'rgba(6,8,18,0)'); ctx.fillStyle = edge4; ctx.fillRect(W - 150, 0, 150, H);
    ctx.strokeStyle = rgba(c.accent, 0.28); ctx.lineWidth = 6; ctx.strokeRect(16, 16, W - 32, H - 32);
    ctx.strokeStyle = rgba(c.accent, 0.14); ctx.lineWidth = 2; ctx.strokeRect(28, 28, W - 56, H - 56);
    return canvas;
  };

  A.WORLD = WORLD;
})();
