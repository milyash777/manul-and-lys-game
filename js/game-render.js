/* MANUL & LYS — отрисовка игрового мира */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const D = ML.DATA, A = ML.Art;
  const G = ML.GameClass.prototype;
  const TAU = Math.PI * 2;
  const { fillEll, fillRR, circle, rgba, wrapText } = A._;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function colA(hex, a) { return rgba(hex, a); }

  G._drawMarker = function (ctx, x, y, color, t, big) {
    const s = big ? 1.35 : 1, yy = y + Math.sin(t * 3 + x * 0.01) * 5;
    ctx.save(); ctx.translate(x, yy); ctx.scale(s, s);
    ctx.shadowColor = color; ctx.shadowBlur = 12; ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(-11, -4); ctx.lineTo(-4, -4); ctx.lineTo(0, -14); ctx.lineTo(4, -4); ctx.lineTo(11, -4); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(-4, -2); ctx.lineTo(0, -8); ctx.lineTo(4, -2); ctx.closePath(); ctx.fill();
    ctx.restore();
  };

  G._drawWarnings = function (ctx) {
    const r = this.run, t = r.t;
    r.zones.forEach(z => {
      const k = Math.min(1, z.life / 0.5) * Math.min(1, (z.maxLife - z.life) / 0.3 + 0.2);
      ctx.save(); ctx.globalAlpha = k;
      const g = ctx.createRadialGradient(z.x, z.y, 4, z.x, z.y, z.r);
      g.addColorStop(0, colA(z.color, 0.34)); g.addColorStop(0.7, colA(z.color, 0.2)); g.addColorStop(1, colA(z.color, 0.02));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.fill();
      ctx.strokeStyle = colA(z.color, 0.6); ctx.lineWidth = 3; ctx.setLineDash([10, 9]); ctx.lineDashOffset = t * 18; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 4; i++) { const a = z.seed + i * 1.7 + t * 0.6, d = 20 + ((i * 37 + t * 22) % (z.r * 1.4)); const bx = z.x + Math.cos(a) * d, by = z.y + Math.sin(a) * d * 0.7; circle(ctx, bx, by, 5 + Math.sin(t * 4 + i) * 2, colA(z.color, 0.35)); ctx.strokeStyle = colA('#ffffff', 0.35); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(bx, by, 7, 0, TAU); ctx.stroke(); }
      ctx.restore();
    });
    r.warnings.forEach(w => {
      const p = clamp(w.t / w.delay, 0, 1);
      ctx.save();
      if (w.type === 'circle') {
        const g = ctx.createRadialGradient(w.x, w.y, 4, w.x, w.y, w.r);
        g.addColorStop(0, colA(w.color, 0.08 + 0.2 * p)); g.addColorStop(0.75, colA(w.color, 0.06 + 0.12 * p)); g.addColorStop(1, colA(w.color, 0.02));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU); ctx.fill();
        ctx.strokeStyle = colA(w.color, 0.5 + 0.4 * p); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(w.x, w.y, Math.max(1, w.r * p), 0, TAU); ctx.stroke();
        ctx.fillStyle = colA(w.color, 0.18); ctx.beginPath(); ctx.arc(w.x, w.y, w.r * p, 0, TAU); ctx.fill();
      } else {
        const dx = w.x2 - w.x1, dy = w.y2 - w.y1, len = Math.hypot(dx, dy) || 1, px = -dy / len * w.width / 2, py = dx / len * w.width / 2;
        const ex = w.x1 + dx * p, ey = w.y1 + dy * p, px2 = -dy / len * w.width / 2 * p, py2 = dx / len * w.width / 2 * p;
        const g = ctx.createLinearGradient(w.x1, w.y1, w.x2, w.y2); g.addColorStop(0, colA(w.color, 0.1 + 0.22 * p)); g.addColorStop(1, colA(w.color, 0.05 + 0.12 * p));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(w.x1 + px, w.y1 + py); ctx.lineTo(w.x2 + px * 0.6, w.y2 + py * 0.6); ctx.lineTo(w.x2 - px * 0.6, w.y2 - py * 0.6); ctx.lineTo(w.x1 - px, w.y1 - py); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = colA(w.color, 0.45 + 0.4 * p); ctx.lineWidth = 3; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -t * 40; ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = colA(w.color, 0.28 + 0.2 * p); ctx.beginPath(); ctx.moveTo(w.x1 + px2, w.y1 + py2); ctx.lineTo(ex + px2, ey + py2); ctx.lineTo(ex - px2, ey - py2); ctx.lineTo(w.x1 - px2, w.y1 - py2); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = colA('#ffffff', 0.7); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w.x1, w.y1); ctx.lineTo(ex, ey); ctx.stroke();
      }
      ctx.restore();
    });
  };

  G._drawWeather = function (ctx) {
    const r = this.run, b = r.biome, v = this.view, t = r.t, vx = this.cam.x, vy = this.cam.y, vw = v.w + 120, vh = v.h + 120;
    const c = b.colors.particle;
    ctx.save();
    if (b.colors.weather === 'dust') {
      for (let i = 0; i < 42; i++) {
        const x = vx - 60 + ((i * 197.7 + t * (22 + (i % 4) * 9)) % vw), y = vy - 40 + ((i * 113.1 + t * 6 + Math.sin(t * 1.3 + i) * 26) % vh);
        ctx.fillStyle = colA(c, 0.16 + (i % 3) * 0.08); ctx.beginPath(); ctx.ellipse(x, y, 2.2 + (i % 3), 1.2 + (i % 2) * 0.6, -0.2, 0, TAU); ctx.fill();
      }
      for (let i = 0; i < 4; i++) { const ph = (t * 0.11 + i * 0.27) % 1, x = vx + ph * vw, y = vy + vh * (0.2 + i * 0.19); ctx.strokeStyle = colA(c, 0.10 * Math.sin(ph * Math.PI)); ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 60, y - 22, x + 130, y - 4); ctx.stroke(); }
    } else if (b.colors.weather === 'fireflies') {
      for (let i = 0; i < 34; i++) {
        const x = vx - 60 + ((i * 191.3 + Math.sin(t * 0.5 + i) * 70 + t * 8) % vw), y = vy - 50 + ((i * 127.9 + Math.cos(t * 0.7 + i * 1.3) * 50 + Math.sin(t * 0.3) * 20) % vh);
        const a = 0.35 + 0.5 * Math.abs(Math.sin(t * 1.8 + i * 1.7));
        ctx.fillStyle = colA(c, a * 0.22); ctx.beginPath(); ctx.arc(x, y, 12, 0, TAU); ctx.fill();
        ctx.fillStyle = colA(c, a); ctx.beginPath(); ctx.arc(x, y, 2.8, 0, TAU); ctx.fill();
      }
    } else if (b.colors.weather === 'snow') {
      for (let i = 0; i < 70; i++) {
        const sp = 0.5 + (i % 5) * 0.12, x = vx - 60 + ((i * 173.3 + Math.sin(t * 1.2 + i) * 38 + t * 16) % vw), y = vy - 60 + ((i * 97.7 + t * 95 * sp) % (vh + 20));
        ctx.fillStyle = `rgba(255,255,255,${0.25 + (i % 4) * 0.13})`; ctx.beginPath(); ctx.ellipse(x, y, 1.8 + (i % 3) * 1.1, 1.8 + (i % 3) * 0.7, 0.3, 0, TAU); ctx.fill();
      }
    } else if (b.colors.weather === 'embers') {
      for (let i = 0; i < 42; i++) {
        const sp = 0.5 + (i % 4) * 0.18, x = vx - 60 + ((i * 181.1 + Math.sin(t * 1.6 + i) * 36) % vw), y = vy + vh + 20 - ((i * 83.3 + t * 80 * sp) % (vh + 40));
        const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 2 + i));
        ctx.fillStyle = colA(i % 3 === 0 ? '#ff7a59' : '#ffbf66', a); ctx.beginPath(); ctx.arc(x, y, 1.6 + (i % 3) * 1.0, 0, TAU); ctx.fill();
      }
    } else {
      for (let i = 0; i < 48; i++) {
        const x = vx - 40 + ((i * 199.9) % vw), y = vy - 40 + ((i * 131.3) % vh), a = 0.2 + 0.65 * Math.abs(Math.sin(t * (0.7 + (i % 5) * 0.16) + i));
        ctx.fillStyle = colA(i % 3 === 0 ? '#ffe9a6' : c, a); const rr2 = i % 7 === 0 ? 2.8 : 1.6;
        ctx.beginPath(); ctx.moveTo(x, y - rr2 * 2.2); ctx.lineTo(x + rr2 * 0.6, y); ctx.lineTo(x, y + rr2 * 2.2); ctx.lineTo(x - rr2 * 0.6, y); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  };

  G._render = function () {
    const r = this.run; if (!r || !this.ctx || !this.canvas) return;
    const ctx = this.ctx, v = this.view, W = A.WORLD.w, H = A.WORLD.h, t = r.t, biome = r.biome, p = r.player;
    const k = this.canvas.width / v.w;
    // фон за пределами мира
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#080c17'; ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    let shx = 0, shy = 0; if (r.shakeT > 0 && r.shakeMag > 0) { const kk = r.shakeT / 0.25; shx = (Math.random() - 0.5) * r.shakeMag * 2 * kk; shy = (Math.random() - 0.5) * r.shakeMag * 2 * kk; }
    ctx.setTransform(k, 0, 0, k, (-this.cam.x + shx) * k, (-this.cam.y + shy) * k);
    // земля
    const gx = Math.max(0, Math.floor(this.cam.x)), gy = Math.max(0, Math.floor(this.cam.y));
    const gw = Math.min(W - gx, Math.ceil(v.w) + 2), gh = Math.min(H - gy, Math.ceil(v.h) + 2);
    if (gw > 0 && gh > 0) ctx.drawImage(r.ground, gx, gy, gw, gh, gx, gy, gw, gh);
    // трещины и декали
    r.decals.forEach(d => {
      ctx.save(); ctx.globalAlpha = Math.min(1, d.life / 1.5); ctx.translate(d.x, d.y);
      ctx.strokeStyle = d.color; ctx.lineCap = 'round';
      d.lines.forEach((pts, i) => { ctx.lineWidth = 6 - (i % 3); ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let j = 1; j < pts.length; j++) ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke(); });
      ctx.restore();
    });
    // круги лагерей
    r.camps.forEach(camp => {
      if (camp.lit) {
        const g = ctx.createRadialGradient(camp.x, camp.y, 10, camp.x, camp.y, 220); g.addColorStop(0, 'rgba(255,180,90,.26)'); g.addColorStop(1, 'rgba(255,180,90,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(camp.x, camp.y, 220, 0, TAU); ctx.fill();
      } else if (camp.active) {
        ctx.save(); const pu = 0.5 + 0.25 * Math.sin(t * 5); ctx.strokeStyle = `rgba(255,140,90,${pu})`; ctx.lineWidth = 4; ctx.setLineDash([14, 12]); ctx.lineDashOffset = -t * 26; ctx.beginPath(); ctx.arc(camp.x, camp.y, 182, 0, TAU); ctx.stroke(); ctx.restore();
      }
    });
    // арена босса
    if (r.arena && r.boss) {
      const a = r.arena, boss = r.boss;
      ctx.save();
      ctx.strokeStyle = colA(boss.color || '#ffd166', boss.alive ? 0.7 : 0.22); ctx.lineWidth = 6; ctx.setLineDash([20, 14]); ctx.lineDashOffset = -t * 24; ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, TAU); ctx.stroke();
      ctx.setLineDash([]); ctx.strokeStyle = colA(boss.accent || '#ffb24a', boss.alive ? 0.3 : 0.1); ctx.lineWidth = 18; ctx.beginPath(); ctx.arc(a.x, a.y, a.r + 4, 0, TAU); ctx.stroke();
      if (boss.alive) {
        for (let i = 0; i < 14; i++) { const ang = i / 14 * TAU + t * 0.25; fillEll(ctx, a.x + Math.cos(ang) * a.r, a.y + Math.sin(ang) * a.r, 6, 6, colA(boss.accent || '#ffd166', 0.8)); }
      }
      ctx.restore();
    }
    // предупреждения и зоны
    this._drawWarnings(ctx);
    // звёздная слеза в секрете
    const star = r.secrets.star;
    if (!star.found) {
      const pulse = 0.5 + 0.3 * Math.sin(t * 3);
      const g = ctx.createRadialGradient(star.x, star.y - 24, 2, star.x, star.y - 24, 64); g.addColorStop(0, `rgba(255,235,170,${0.35 * pulse + 0.15})`); g.addColorStop(1, 'rgba(255,235,170,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(star.x, star.y - 24, 64, 0, TAU); ctx.fill();
      A.drawPickup(ctx, { type: 'star', x: star.x, y: star.y - 10, seed: 4 }, t);
    }
    // подбираемые предметы
    r.pickups.forEach(pk => A.drawPickup(ctx, pk, t));

    // сортировка по Y
    const items = [];
    r.obstacles.forEach(ob => { if (!ob.removed) items.push({ y: ob.y, draw: () => A.drawObstacle(ctx, ob, t) }); });
    r.chests.forEach(c => items.push({ y: c.y, draw: () => A.drawChest(ctx, c, t) }));
    r.shrines.forEach(s => items.push({ y: s.y, draw: () => A.drawShrine(ctx, s, t, biome) }));
    const stash = r.secrets.stash; items.push({ y: stash.y, draw: () => A.drawStash(ctx, { x: stash.x, y: stash.y, found: stash.found }, t) });
    items.push({ y: r.beacon.y, draw: () => A.drawBeacon(ctx, r.beacon, t, biome, r.beacon.ready && !r.beacon.triggered, false) });
    r.camps.forEach(camp => items.push({ y: camp.y, draw: () => A.drawCampfire(ctx, camp, t) }));
    r.enemies.forEach(e => items.push({ y: e.y, draw: () => A.drawEnemy(ctx, e, t) }));
    const boss = r.boss; if (boss) items.push({ y: boss.y, draw: () => A.drawBoss(ctx, boss, t) });
    items.push({ y: p.y + 0.5, draw: () => this._drawPlayer(ctx, p, t) });
    items.sort((a, b) => a.y - b.y);
    items.forEach(it => it.draw());

    // маркеры целей
    if (!r.finished) {
      r.camps.forEach(camp => { if (!camp.lit) this._drawMarker(ctx, camp.x, camp.y - 104, camp.active ? '#ff9a6b' : '#ffd166', t, false); });
      r.shrines.forEach(s => { if (!s.taken && !s.active) this._drawMarker(ctx, s.x, s.y - 132, biome.colors.ui, t, false); });
      if (r.beacon.ready && !r.beacon.triggered) this._drawMarker(ctx, r.beacon.x, r.beacon.y - 190, '#ffe08a', t, true);
      r.chests.forEach(c => { if (!c.opened) { const a = 0.5 + 0.4 * Math.sin(t * 4 + c.id); ctx.fillStyle = c.golden ? `rgba(255,220,130,${a})` : `rgba(255,240,210,${a * 0.7})`; ctx.font = 'bold 20px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('✦', c.x, c.y - 62 + Math.sin(t * 2 + c.id) * 3); } });
      if (r.secretRevealed.star && !star.found) this._drawMarker(ctx, star.x, star.y - 82, '#ffe9a6', t, false);
      if (r.secretRevealed.stash && !stash.found) this._drawMarker(ctx, stash.x, stash.y - 86, '#ffcf6a', t, false);
    }
    // всплывающие эффекты (кольца, взмахи, силуэты)
    r.effects.forEach(e => {
      const f = 1 - e.life / e.maxLife;
      if (e.type === 'ring') {
        const rad = e.r0 + (e.r1 - e.r0) * (1 - Math.pow(1 - f, 2)), alpha = Math.max(0, e.life / e.maxLife);
        ctx.save(); ctx.globalAlpha = alpha; if (e.fill) { ctx.fillStyle = colA(e.color, 0.16); ctx.beginPath(); ctx.arc(e.x, e.y, rad, 0, TAU); ctx.fill(); }
        ctx.strokeStyle = e.color; ctx.lineWidth = Math.max(1.5, e.width * (0.4 + 0.6 * alpha)); ctx.beginPath(); ctx.arc(e.x, e.y, Math.max(1, rad), 0, TAU); ctx.stroke();
        ctx.strokeStyle = `rgba(255,255,255,${0.45 * alpha})`; ctx.lineWidth = Math.max(1, e.width * 0.3); ctx.beginPath(); ctx.arc(e.x, e.y, Math.max(1, rad), 0, TAU); ctx.stroke(); ctx.restore();
      } else if (e.type === 'slash') {
        const alpha = Math.max(0, e.life / e.maxLife), r1 = e.range * (0.86 + 0.14 * f);
        ctx.save(); ctx.globalAlpha = alpha; ctx.lineCap = 'round';
        ctx.strokeStyle = colA(e.color, 0.28); ctx.lineWidth = 26 * alpha + 6; ctx.beginPath(); ctx.arc(e.x, e.y, r1, e.angle - e.arc / 2, e.angle + e.arc / 2); ctx.stroke();
        ctx.strokeStyle = e.color; ctx.lineWidth = 9 * alpha + 2; ctx.beginPath(); ctx.arc(e.x, e.y, r1, e.angle - e.arc / 2, e.angle + e.arc / 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, r1 + 4, e.angle - e.arc / 2 + 0.1, e.angle + e.arc / 2 - 0.1); ctx.stroke(); ctx.restore();
      } else if (e.type === 'afterimage') {
        const alpha = Math.max(0, e.life / e.maxLife) * 0.5;
        A.drawHero(ctx, e.hero, e.x, e.y, { skinId: e.skinId, t: e.t0, state: 'dash', flip: e.flip, alpha, noShadow: true });
      } else if (e.type === 'emoji') {
        ctx.save(); ctx.globalAlpha = Math.min(1, e.life / 0.4); ctx.font = `${e.size}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(e.emoji, e.x, e.y); ctx.restore();
      }
    });
    // снаряды игрока
    r.projectiles.forEach(pi => {
      ctx.save(); ctx.shadowColor = pi.color; ctx.shadowBlur = 16;
      const ang = Math.atan2(pi.vy, pi.vx);
      ctx.fillStyle = colA(pi.color, 0.35); ctx.beginPath(); ctx.ellipse(pi.x - Math.cos(ang) * 16, pi.y - Math.sin(ang) * 16, pi.r * 2.2, pi.r * 0.85, ang, 0, TAU); ctx.fill();
      ctx.fillStyle = pi.color; ctx.beginPath(); ctx.arc(pi.x, pi.y, pi.r, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fff8e0'; ctx.beginPath(); ctx.arc(pi.x + Math.cos(ang) * 2, pi.y + Math.sin(ang) * 2, pi.r * 0.48, 0, TAU); ctx.fill(); ctx.restore();
    });
    // снаряды врагов
    r.eBullets.forEach(b => {
      ctx.save(); ctx.translate(b.x, b.y); ctx.shadowColor = b.color; ctx.shadowBlur = 14;
      if (b.kind === 'dumpling') {
        ctx.rotate(b.rot * 0.4); fillEll(ctx, 0, 0, 16, 14, '#f6e7ce'); fillEll(ctx, 0, 2, 11, 9, '#fff7e6'); ctx.strokeStyle = 'rgba(140,100,65,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -6, 8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.shadowBlur = 0; fillEll(ctx, -4, -1, 1.8, 2.4, '#4a3527'); fillEll(ctx, 4, -1, 1.8, 2.4, '#4a3527');
      } else if (b.kind === 'ice') {
        ctx.rotate(b.rot); ctx.fillStyle = b.color; ctx.beginPath(); for (let i = 0; i < 6; i++) { const rr2 = i % 2 ? b.r * 0.62 : b.r * 1.25; const ang = i * Math.PI / 3; ctx.lineTo(Math.cos(ang) * rr2, Math.sin(ang) * rr2); } ctx.closePath(); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(-2, -2, b.r * 0.32, 0, TAU); ctx.fill();
      } else if (b.kind === 'poison') {
        fillEll(ctx, 0, 0, b.r * 1.15, b.r * 1.05, colA(b.color, 0.35)); circle(ctx, 0, 0, b.r * 0.8, b.color); circle(ctx, -b.r * 0.25, -b.r * 0.28, b.r * 0.26, 'rgba(255,255,255,.6)');
      } else {
        fillEll(ctx, 0, 0, b.r * 1.25, b.r * 1.25, colA(b.color, 0.22)); ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, TAU); ctx.fill(); circle(ctx, -b.r * 0.28, -b.r * 0.28, b.r * 0.32, 'rgba(255,255,255,.65)');
      }
      ctx.restore();
    });
    // частицы
    r.particles.forEach(q => {
      const alpha = clamp(q.life / q.maxLife, 0, 1);
      ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = q.color; ctx.strokeStyle = q.color;
      if (q.shape === 'spark') { ctx.lineWidth = Math.max(1, q.size * 0.5); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(q.x - q.vx * 0.035, q.y - q.vy * 0.035); ctx.stroke(); }
      else if (q.shape === 'rect') { ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillRect(-q.size, -q.size * 0.55, q.size * 2, q.size * 1.1); }
      else { ctx.beginPath(); ctx.arc(q.x, q.y, Math.max(0.4, q.size * (0.5 + alpha * 0.5)), 0, TAU); ctx.fill(); }
      ctx.restore();
    });
    // погода
    this._drawWeather(ctx);
    // всплывающий текст
    r.texts.forEach(tx => {
      const alpha = clamp(tx.life / 0.3, 0, 1), scale = 1 + Math.max(0, (tx.life - 0.8) * 1.2);
      ctx.save(); ctx.globalAlpha = alpha; ctx.translate(tx.x, tx.y); ctx.scale(scale, scale); ctx.font = `800 ${tx.size}px Manrope, "Segoe UI", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(10,12,22,.88)'; ctx.lineWidth = Math.max(4, tx.size * 0.28); ctx.strokeText(tx.text, 0, 0); ctx.fillStyle = tx.color; ctx.fillText(tx.text, 0, 0); ctx.restore();
    });

    // экранные эффекты
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    const cw = this.cssW, ch = this.cssH;
    const vg = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.38, cw / 2, ch / 2, Math.max(cw, ch) * 0.78);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(6,8,18,.42)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, cw, ch);
    const active = p.units[p.hero];
    if (!r.finished && active.hp / active.maxHp < 0.3) {
      const pu = 0.22 + 0.16 * Math.sin(t * 6);
      const rg = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.32, cw / 2, ch / 2, Math.max(cw, ch) * 0.72);
      rg.addColorStop(0, 'rgba(255,40,50,0)'); rg.addColorStop(1, `rgba(255,40,50,${pu})`); ctx.fillStyle = rg; ctx.fillRect(0, 0, cw, ch);
    }
    if (r.finished && !r.finishVictory) { ctx.fillStyle = 'rgba(8,6,16,.42)'; ctx.fillRect(0, 0, cw, ch); }
    if (r.finished && r.finishVictory) { const f = Math.min(1, (2.2 - r.endT) / 0.6); ctx.fillStyle = `rgba(255,225,160,${0.16 * (1 - f)})`; ctx.fillRect(0, 0, cw, ch); }

    // миникарта и HUD
    this.minimapT -= 1 / 60; if (this.minimapT <= 0) { this.minimapT = 0.12; this._drawMinimap(); }
    if (this.callbacks.onHud) this.callbacks.onHud(this, t);
  };

  G._drawPlayer = function (ctx, p, t) {
    const r = this.run, st = ML.Storage.state;
    const hero = p.hero, skin = st.equipped[hero === 'manul' ? 'manulSkin' : 'lysSkin'];
    if (p.roll) {
      const g = ctx.createRadialGradient(p.x, p.y - 18, 4, p.x, p.y - 18, 60); g.addColorStop(0, 'rgba(255,220,150,.28)'); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y - 18, 60, 0, TAU); ctx.fill();
      A.drawManulBall(ctx, p.x, p.y - 18, p.roll.angle, skin, t, 1.12); return;
    }
    let py = p.y, state = p.attackAnim > 0 ? 'attack' : ((p.movingT > 0 && !p.ult) ? 'run' : 'idle');
    let jump = 0;
    if (p.ult && hero === 'manul') {
      const tt = p.ult.t;
      jump = tt < 0.36 ? Math.sin(tt / 0.36 * Math.PI / 2) * 78 : Math.max(0, 1 - Math.pow((tt - 0.36) / 0.34, 2)) * 0;
      state = 'attack';
    }
    if (r.finished && !r.finishVictory) state = 'down';
    else if (r.finished && r.finishVictory) state = 'victory';
    const flip = p.facing.x < -0.15 ? -1 : 1;
    const u = p.units[hero];
    let alpha = 1;
    if (!r.finished && p.iframe > 0 && p.iframe < 0.6 && !p.roll && !p.ult) alpha = (Math.floor(t * 22) % 2) ? 0.55 : 0.95;
    if (jump > 0) {
      ctx.fillStyle = `rgba(0,0,0,${0.32 - jump * 0.002})`; ctx.beginPath(); ctx.ellipse(p.x, p.y + 3, 36 - jump * 0.12, 10 - jump * 0.03, 0, 0, TAU); ctx.fill();
      A.drawHero(ctx, hero, p.x, py - jump, { skinId: skin, t, state, flip, animT: 0.28 - p.attackAnim, hitFlash: Math.min(1, u.hitFlash * 3), alpha, noShadow: true });
    } else {
      A.drawHero(ctx, hero, p.x, py, { skinId: skin, t, state, flip, animT: 0.28 - p.attackAnim, hitFlash: Math.min(1, u.hitFlash * 3), alpha });
    }
    // аура готовности суперудара
    if (!r.finished && p.ultCharge >= 100) {
      ctx.save(); ctx.strokeStyle = `rgba(255,220,130,${0.5 + 0.25 * Math.sin(t * 6)})`; ctx.lineWidth = 3; ctx.setLineDash([6, 7]); ctx.lineDashOffset = -t * 30; ctx.beginPath(); ctx.ellipse(p.x, p.y + 3, 38, 13, 0, 0, TAU); ctx.stroke(); ctx.restore();
    }
    // индикатор смены героя
    const other = hero === 'manul' ? 'lys' : 'manul';
    if (!r.finished && !p.units[other].downed && p.switchCd <= 0) {
      ctx.save(); ctx.globalAlpha = 0.75; ctx.fillStyle = D.HEROES[other].color; ctx.font = '800 13px Manrope, sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(10,12,22,.85)'; ctx.lineWidth = 4; ctx.strokeText('Q ▸ ' + D.HEROES[other].name, p.x, p.y - 132); ctx.fillText('Q ▸ ' + D.HEROES[other].name, p.x, p.y - 132); ctx.restore();
    }
  };

  G._drawMinimap = function () {
    const r = this.run, cv = document.getElementById('minimap'); if (!cv || !r) return;
    if (cv.width !== 320) { cv.width = 320; cv.height = 214; }
    const ctx = cv.getContext('2d'), W = 320, H = 214, sx = W / A.WORLD.w, sy = H / A.WORLD.h, t = r.t, b = r.biome;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(10,14,25,.84)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = colA(b.colors.base, 0.42); ctx.fillRect(6, 6, W - 12, H - 12);
    ctx.fillStyle = colA(b.colors.path, 0.4);
    r.layout.paths.forEach(path => { ctx.strokeStyle = colA(b.colors.path, 0.42); ctx.lineWidth = 3; ctx.beginPath(); path.forEach((pt, i) => i ? ctx.lineTo(pt.x * sx, pt.y * sy) : ctx.moveTo(pt.x * sx, pt.y * sy)); ctx.stroke(); });
    r.obstacles.forEach(o => { if (o.removed) return; ctx.fillStyle = o.breakable ? 'rgba(255,170,110,.8)' : 'rgba(10,12,22,.45)'; ctx.beginPath(); ctx.arc(o.x * sx, o.y * sy, Math.max(1.4, o.r * sx * 0.9), 0, TAU); ctx.fill(); });
    // сундуки
    r.chests.forEach(c => { if (c.opened) return; ctx.fillStyle = c.golden ? '#ffd166' : '#ffe7c2'; ctx.fillRect(c.x * sx - 3, c.y * sy - 3, 6, 6); ctx.strokeStyle = 'rgba(10,12,22,.8)'; ctx.lineWidth = 1; ctx.strokeRect(c.x * sx - 3, c.y * sy - 3, 6, 6); });
    // лагеря
    r.camps.forEach(c => {
      const x = c.x * sx, y = c.y * sy; ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU);
      if (c.lit) { ctx.fillStyle = '#ffb347'; ctx.fill(); ctx.strokeStyle = '#fff1cf'; ctx.lineWidth = 1.4; ctx.stroke(); }
      else { ctx.fillStyle = c.active ? 'rgba(255,120,90,.85)' : 'rgba(10,12,22,.7)'; ctx.fill(); ctx.strokeStyle = c.active ? '#ff9a6b' : '#ffd166'; ctx.lineWidth = 2; ctx.setLineDash([2, 2]); ctx.stroke(); ctx.setLineDash([]); }
    });
    // осколки
    r.shrines.forEach(s => {
      const x = s.x * sx, y = s.y * sy; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = s.taken ? 'rgba(80,90,110,.6)' : (s.guardsCleared ? '#ffe08a' : b.colors.ui); ctx.fillRect(-3.2, -3.2, 6.4, 6.4); ctx.restore();
    });
    // маяк
    const bx = r.beacon.x * sx, by = r.beacon.y * sy; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const rad = i % 2 ? 3 : 7, a = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(bx + Math.cos(a) * rad, by + Math.sin(a) * rad); } ctx.closePath();
    ctx.fillStyle = r.beacon.lit ? '#ffd166' : (r.beacon.ready ? '#fff1b8' : 'rgba(180,170,200,.55)'); ctx.fill(); ctx.strokeStyle = 'rgba(10,12,22,.7)'; ctx.lineWidth = 1.4; ctx.stroke();
    // секреты (после обнаружения)
    if (r.secretRevealed.star && !r.secrets.star.found) { ctx.fillStyle = '#ffe9a6'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('★', r.secrets.star.x * sx, r.secrets.star.y * sy + 4); }
    if (r.secretRevealed.stash && !r.secrets.stash.found) { ctx.fillStyle = '#ffcf6a'; ctx.beginPath(); ctx.arc(r.secrets.stash.x * sx, r.secrets.stash.y * sy, 3.2, 0, TAU); ctx.fill(); }
    // враги
    r.enemies.forEach(e => { if (e.dying > 0) return; ctx.fillStyle = e.elite ? '#ffb347' : '#ff6b6b'; ctx.beginPath(); ctx.arc(e.x * sx, e.y * sy, e.elite ? 3.4 : 2.3, 0, TAU); ctx.fill(); });
    if (r.boss && r.boss.alive) { ctx.save(); ctx.fillStyle = '#ff5a5a'; ctx.beginPath(); ctx.arc(r.boss.x * sx, r.boss.y * sy, 5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#fff1cf'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.restore(); }
    // игрок
    const px = r.player.x * sx, py = r.player.y * sy; const pu = 0.5 + 0.5 * Math.sin(t * 5);
    ctx.fillStyle = `rgba(255,255,255,${0.18 + 0.16 * pu})`; ctx.beginPath(); ctx.arc(px, py, 8 + pu * 3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(px, py, 3.6, 0, TAU); ctx.fill(); ctx.strokeStyle = '#141a2c'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,235,190,.35)'; ctx.lineWidth = 2; ctx.strokeRect(4, 4, W - 8, H - 8);
  };
})();
