/* MANUL & LYS — эффекты, предупреждения, зоны урона */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const D = ML.DATA, A = ML.Art;
  const G = ML.GameClass.prototype;

  G._shake = function (mag) {
    const s = ML.Storage.state.settings; if (s && s.shake === false) return;
    const r = this.run; if (!r) return; r.shakeMag = Math.max(r.shakeMag || 0, mag); r.shakeT = 0.25;
  };

  G._float = function (x, y, text, color, size) {
    const r = this.run; if (!r) return;
    if (r.texts.length > 80) r.texts.shift();
    r.texts.push({ x: x + (Math.random() - 0.5) * 10, y, text: String(text), color: color || '#fff4df', size: size || 17, life: 0.95, maxLife: 0.95, vy: -46, vx: (Math.random() - 0.5) * 18 });
  };

  G._burst = function (x, y, color, count, speed, opts) {
    const r = this.run; if (!r) return;
    opts = opts || {}; const parts = ML.Storage.state.settings && ML.Storage.state.settings.particles === false;
    if (parts) count = Math.min(count, 3);
    if (r.particles.length > 560) count = Math.min(count, 4);
    const life0 = opts.life || 0.5, size0 = opts.size || 4.5, gravity = opts.gravity == null ? 60 : opts.gravity;
    for (let i = 0; i < count; i++) {
      const a = opts.angle != null ? opts.angle + (Math.random() - 0.5) * (opts.spread || 1.2) : Math.random() * Math.PI * 2;
      const sp = speed * (0.35 + Math.random() * 0.75);
      const life = life0 * (0.6 + Math.random() * 0.6);
      r.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + (opts.up || 0), life, maxLife: life, size: size0 * (0.5 + Math.random() * 0.8), color, gravity, drag: opts.drag == null ? 1.6 : opts.drag, shape: opts.shape || (Math.random() < 0.3 ? 'spark' : 'circle'), rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 8 });
    }
  };

  G._ring = function (x, y, r0, r1, color, dur, width, fill) {
    const r = this.run; if (!r) return;
    r.effects.push({ type: 'ring', x, y, r0, r1, color: color || '#ffd166', life: dur || 0.4, maxLife: dur || 0.4, width: width || 5, fill: !!fill });
  };
  G._slash = function (x, y, angle, range, arc, color, dur) {
    const r = this.run; if (!r) return;
    r.effects.push({ type: 'slash', x, y, angle, range, arc, color: color || '#ffe0a3', life: dur || 0.22, maxLife: dur || 0.22 });
  };
  G._afterimage = function (hero, x, y, skinId, flip, life) {
    const r = this.run; if (!r) return;
    r.effects.push({ type: 'afterimage', hero, x, y, skinId, flip: flip || 1, life: life || 0.35, maxLife: life || 0.35, t0: r.t });
  };

  const SPAWN_COLORS = {
    spawn_dust: ['#e6c58a', '#c9a46a', '#fff1cf'], spawn_petals: ['#ffc857', '#ff9d5c', '#ffe6a6'], spawn_neon: ['#39f3ff', '#c084fc', '#ffffff'],
    spawn_stars: ['#c7b8ff', '#ffe9a6', '#ffffff'], spawn_aurora: ['#6dffb0', '#7fd4ff', '#c084fc'], spawn_dumplings: ['#ffe8c2', '#ffd166', '#ffffff']
  };
  G._spawnEffect = function (kind, x, y, opts) {
    opts = opts || {}; const r = this.run; if (!r) return;
    if (kind === 'spawn') {
      const item = opts.item || 'spawn_dust', cols = SPAWN_COLORS[item] || SPAWN_COLORS.spawn_dust;
      this._ring(x, y + 26, 10, 85, cols[0], 0.55, 5);
      for (let i = 0; i < 3; i++) this._burst(x, y, cols[i % cols.length], 12, 240, { gravity: item === 'spawn_petals' || item === 'spawn_dumplings' ? 150 : -20, up: -40, life: 0.8, size: 5 });
      if (item === 'spawn_dumplings') { for (let i = 0; i < 7; i++) r.effects.push({ type: 'emoji', emoji: '🥟', x: x + (Math.random() - 0.5) * 120, y: y - 40 - Math.random() * 60, vx: (Math.random() - 0.5) * 60, vy: -100 - Math.random() * 90, life: 1.3, maxLife: 1.3, size: 20 + Math.random() * 10 }); }
      if (opts.silent) return;
    } else if (kind === 'cracks') {
      const rad = opts.r || 150, lines = [];
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + Math.random() * 0.4; const pts = [{ x: 0, y: 0 }]; let cx = 0, cy = 0; const segs = 3 + Math.floor(Math.random() * 3); for (let k = 0; k < segs; k++) { cx += Math.cos(a + (Math.random() - 0.5) * 0.7) * rad / segs; cy += Math.sin(a) * rad / segs * 0.55; pts.push({ x: cx, y: cy }); } lines.push(pts); }
      r.decals.push({ type: 'cracks', x, y, lines, color: opts.color || '#1e1622', life: 7, maxLife: 7 });
    }
  };

  G._addWarning = function (w) {
    const r = this.run; if (!r) return;
    w.t = 0; w.delay = Math.max(0.05, w.delay || 0.6); w.color = w.color || '#ff7a5a'; w.damage = w.damage == null ? 16 : w.damage; w.id = (w.id || 0) + Math.random();
    r.warnings.push(w); return w;
  };
  G._addZone = function (z) {
    const r = this.run; if (!r) return;
    z.life = z.life || 4; z.maxLife = z.life; z.tickEvery = z.tickEvery || 0.8; z.tick = z.damage ? Math.min(z.tickEvery, 0.35) : 999; z.color = z.color || '#9dff7a'; z.seed = Math.random() * 10;
    r.zones.push(z); return z;
  };

  G._updateHazards = function (dt) {
    const r = this.run, p = r.player;
    for (let i = r.warnings.length - 1; i >= 0; i--) {
      const w = r.warnings[i]; w.t += dt;
      if (w.t < w.delay) continue;
      r.warnings.splice(i, 1);
      if (r.finished) continue;
      let hit = false;
      if (w.type === 'circle') {
        if (w.damage > 0 && Math.hypot(p.x - w.x, p.y - w.y) < w.r * 0.93 + p.r * 0.2) { const res = this._damagePlayer(w.damage, w); hit = !!res; }
        this._ring(w.x, w.y, 10, w.r, w.color, 0.38, 7);
        this._burst(w.x, w.y - 8, w.color, 12, Math.min(260, w.r * 1.5), { life: 0.45 });
      } else if (w.type === 'line') {
        if (w.damage > 0 && this._segDist(p.x, p.y, w.x1, w.y1, w.x2, w.y2) < w.width / 2 + p.r * 0.45) { const res = this._damagePlayer(w.damage, w); hit = !!res; }
        const steps = 5; for (let k = 0; k < steps; k++) { const tx = w.x1 + (w.x2 - w.x1) * (k + 0.5) / steps, ty = w.y1 + (w.y2 - w.y1) * (k + 0.5) / steps; this._ring(tx, ty, 6, w.width * 0.62, w.color, 0.3, 5); }
        this._burst(w.x2, w.y2 - 6, w.color, 14, 220, { life: 0.45 });
      }
      const near = Math.hypot(p.x - (w.x != null ? w.x : (w.x1 + w.x2) / 2), p.y - (w.y != null ? w.y : (w.y1 + w.y2) / 2));
      if (w.damage > 0) { if (near < 620) this._shake(hit ? 8 : 4); if (ML.Audio) ML.Audio.play('explode', 70); }
      if (w.onDone) w.onDone(w, hit);
    }
    for (let i = r.zones.length - 1; i >= 0; i--) {
      const z = r.zones[i]; z.life -= dt; z.tick -= dt;
      if (z.life <= 0) { r.zones.splice(i, 1); continue; }
      if (z.tick <= 0) {
        z.tick = z.tickEvery;
        if (z.damage > 0 && !r.finished && Math.hypot(p.x - z.x, p.y - z.y) < z.r * 0.94) this._damagePlayer(z.damage, z);
        if (Math.random() < 0.5) this._burst(z.x + (Math.random() - 0.5) * z.r, z.y + (Math.random() - 0.5) * z.r * 0.5, z.color, 2, 50, { up: -40, life: 0.45, gravity: -20 });
      }
    }
  };

  G._updateFx = function (dt) {
    const r = this.run; if (!r) return;
    for (let i = r.particles.length - 1; i >= 0; i--) {
      const q = r.particles[i]; q.life -= dt;
      if (q.life <= 0) { r.particles.splice(i, 1); continue; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.gravity * dt; const d = Math.pow(0.12, dt * q.drag * 0.5); q.vx *= d; q.vy *= (q.gravity ? 1 : d); q.rot += q.vr * dt;
    }
    for (let i = r.effects.length - 1; i >= 0; i--) {
      const e = r.effects[i]; e.life -= dt;
      if (e.type === 'emoji') { e.x += e.vx * dt; e.y += e.vy * dt; e.vy += 160 * dt; }
      if (e.life <= 0) r.effects.splice(i, 1);
    }
    for (let i = r.texts.length - 1; i >= 0; i--) {
      const t = r.texts[i]; t.life -= dt; t.y += t.vy * dt; t.x += t.vx * dt; t.vy *= Math.pow(0.2, dt);
      if (t.life <= 0) r.texts.splice(i, 1);
    }
    for (let i = r.decals.length - 1; i >= 0; i--) { const d = r.decals[i]; d.life -= dt; if (d.life <= 0) r.decals.splice(i, 1); }
    if (r.shakeT > 0) { r.shakeT -= dt; if (r.shakeT <= 0) { r.shakeT = 0; r.shakeMag = 0; } }
    for (const c of r.chests) if (c.opened) c.animT += dt;
    for (const camp of r.camps) if (camp.lit) camp.litT += dt;
  };
})();
