/* MANUL & LYS — противники, снаряды, добыча */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const D = ML.DATA, A = ML.Art;
  const G = ML.GameClass.prototype;

  G._spawnEnemy = function (kind, x, y, opts) {
    opts = opts || {};
    const r = this.run, biome = r.biome, cfg = biome.enemies[kind]; if (!cfg) return null;
    let sx = x, sy = y;
    if (this._collides(sx, sy, 24)) { const pos = this._freeSpot(x, y, 60, 26); sx = pos.x; sy = pos.y; }
    const hpScale = 1 + (biome.index - 1) * 0.16, dmgScale = 1 + (biome.index - 1) * 0.08;
    const e = {
      id: ++this._eid, kind, art: cfg.art, name: cfg.name, x: sx, y: sy, r: cfg.elite ? 28 : 20,
      hp: Math.round(cfg.hp * hpScale), maxHp: Math.round(cfg.hp * hpScale), speed: cfg.speed, dmg: Math.round(cfg.dmg * dmgScale), score: cfg.score,
      elite: !!cfg.elite, bossAdd: !!opts.bossAdd, campId: opts.campId == null ? null : opts.campId, shrineId: opts.shrineId == null ? null : opts.shrineId,
      state: 'chase', windup: 0, windupKind: null, recT: 0, cd: 0.55 + Math.random() * 1.2, dashT: 0, dvx: 0, dvy: 0, dashDirX: 0, dashDirY: 0, dashHit: false,
      kvx: 0, kvy: 0, stun: 0, hitFlash: 0, spawnT: 0.45, dying: 0, face: 1, seed: Math.random() * 10, palette: biome.enemyPal, bulletColor: biome.colors.ui, hop: 0
    };
    e.cd = Math.max(e.cd, 0.9);
    r.enemies.push(e); return e;
  };

  G._updateEnemies = function (dt) {
    const r = this.run, p = r.player, biome = r.biome;
    for (let i = r.enemies.length - 1; i >= 0; i--) {
      const e = r.enemies[i];
      e.hitFlash = Math.max(0, e.hitFlash - dt); e.spawnT = Math.max(0, e.spawnT - dt);
      if (e.dying > 0) { e.dying -= dt; if (e.dying <= 0) r.enemies.splice(i, 1); continue; }
      // отбрасывание
      const ks = Math.hypot(e.kvx, e.kvy);
      if (ks > 6) { this._tryMove(e, e.kvx * dt, e.kvy * dt, e.r * 0.7); const d = Math.pow(0.018, dt); e.kvx *= d; e.kvy *= d; } else { e.kvx = 0; e.kvy = 0; }
      if (e.stun > 0) { e.stun -= dt; continue; }
      if (e.spawnT > 0 || r.finished) continue;
      e.cd = Math.max(0, e.cd - dt);
      const dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy) || 1, nx = dx / dist, ny = dy / dist;
      e.face = dx < 0 ? -1 : 1;

      if (e.state === 'windup') {
        e.windup -= dt;
        if (e.windup <= 0) { e.windup = 0; this._enemyStrike(e); }
        continue;
      }
      if (e.state === 'dash') {
        e.dashT -= dt;
        const moved = this._tryMove(e, e.dvx * dt, e.dvy * dt, e.r * 0.7);
        if (!moved) e.dashT = 0;
        if (!e.dashHit && Math.hypot(p.x - e.x, p.y - e.y) < e.r + 26 + p.r * 0.5) { e.dashHit = true; this._damagePlayer(e.dmg, e); }
        if (Math.random() < dt * 26) this._burst(e.x, e.y - 8, biome.colors.light, 1, 55, { life: 0.28, size: 4 });
        if (e.dashT <= 0) { e.state = 'recover'; e.recT = 0.8; e.cd = 0.9; }
        continue;
      }
      if (e.state === 'recover') { e.recT -= dt; if (e.recT <= 0) e.state = 'chase'; continue; }

      let vx = 0, vy = 0;
      if (e.kind === 'ranged') {
        if (dist < 230) { vx = -nx * e.speed; vy = -ny * e.speed; }
        else if (dist > 390) { vx = nx * e.speed * 0.8; vy = ny * e.speed * 0.8; }
        else { vx = -ny * e.speed * 0.45 * (e.id % 2 ? 1 : -1); vy = nx * e.speed * 0.45 * (e.id % 2 ? 1 : -1); }
        if (e.cd <= 0 && dist < 660) { e.state = 'windup'; e.windup = e.elite ? 0.42 : 0.5; e.windupKind = 'ranged'; }
      } else if (e.kind === 'dash') {
        if (dist > 330) { vx = nx * e.speed * 0.85; vy = ny * e.speed * 0.85; }
        else if (dist > 230) { const s = e.id % 2 ? 1 : -1; vx = (-ny * s * 0.7 + nx * 0.3) * e.speed * 0.6; vy = (nx * s * 0.7 + ny * 0.3) * e.speed * 0.6; }
        else if (e.cd <= 0) {
          e.state = 'windup'; e.windup = 0.62; e.windupKind = 'dash'; e.dashDirX = nx; e.dashDirY = ny;
          this._addWarning({ type: 'line', x1: e.x, y1: e.y, x2: e.x + nx * 350, y2: e.y + ny * 350, width: 58, delay: 0.62, damage: 0, color: '#ff7a5a' });
          if (ML.Audio) ML.Audio.play('telegraph', 160);
        }
      } else {
        const reach = e.kind === 'elite' ? 88 : 60;
        if (dist > reach) { vx = nx * e.speed; vy = ny * e.speed; }
        if (dist <= reach + 18 && e.cd <= 0) {
          e.state = 'windup'; e.windup = e.kind === 'elite' ? 0.5 : 0.38; e.windupKind = e.kind === 'elite' ? 'elite' : 'melee';
        }
      }
      if (vx !== 0 || vy !== 0) {
        const moved = this._tryMove(e, vx * dt, vy * dt, e.r * 0.8);
        if (!moved) { const s = e.id % 2 ? 1 : -1; this._tryMove(e, (-vy * s + vx * 0.3) * dt, (vx * s + vy * 0.3) * dt, e.r * 0.8); }
      }
    }
    // расталкивание, чтобы враги не слипались в одну точку
    for (let i = 0; i < r.enemies.length; i++) {
      const a = r.enemies[i]; if (a.dying > 0 || a.stun > 0 || a.state === 'dash') continue;
      for (let j = i + 1; j < r.enemies.length; j++) {
        const b = r.enemies[j]; if (b.dying > 0 || b.stun > 0 || b.state === 'dash') continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), min = (a.r + b.r) * 0.82;
        if (d > 0.01 && d < min) { const push = (min - d) * 0.5, ux = dx / d, uy = dy / d; this._tryMove(a, -ux * push, -uy * push, a.r * 0.6); this._tryMove(b, ux * push, uy * push, b.r * 0.6); }
      }
    }
  };

  G._enemyStrike = function (e) {
    const r = this.run, p = r.player, biome = r.biome;
    if (e.windupKind === 'dash') {
      e.state = 'dash'; e.dashT = 0.42; e.dvx = e.dashDirX * 680; e.dvy = e.dashDirY * 680; e.dashHit = false;
      if (ML.Audio) ML.Audio.play('roll', 120);
      return;
    }
    const dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy) || 1, nx = dx / dist, ny = dy / dist;
    if (e.windupKind === 'ranged') {
      e.state = 'recover'; e.recT = 0.42; e.cd = 2.15 + Math.random() * 0.9;
      const ang = Math.atan2((p.y - 20) - (e.y - 28), p.x - e.x);
      const shots = e.elite ? 3 : 1, spread = 0.2;
      for (let i = 0; i < shots; i++) this._spawnEnemyBullet(e.x, e.y - 28, ang + (i - (shots - 1) / 2) * spread, 280 + i * 6, e.dmg, e.bulletColor, 9, 'orb');
      if (ML.Audio) ML.Audio.play('shoot', 90);
      return;
    }
    // ближний бой / элита
    e.state = 'recover'; e.recT = e.kind === 'elite' ? 0.62 : 0.5; e.cd = e.kind === 'elite' ? 1.25 : 1.45;
    const reach = e.kind === 'elite' ? 104 : 86, d2 = Math.hypot(p.x - e.x, p.y - e.y);
    if (d2 < reach + p.r * 0.45) this._damagePlayer(e.dmg, e);
    const fx = e.x + nx * 34, fy = e.y - 20 + ny * 34;
    this._ring(fx, fy, 8, reach * 0.82, e.kind === 'elite' ? '#ffb36b' : '#ff9b7a', 0.24, e.kind === 'elite' ? 8 : 5);
    if (e.kind === 'elite') { this._ring(e.x, e.y - 16, 20, reach, '#ffb36b', 0.3, 4); this._burst(e.x, e.y - 20, '#ffb36b', 12, 200); if (ML.Audio) ML.Audio.play('attack_manul', 80); }
  };

  G._spawnEnemyBullet = function (x, y, angle, speed, dmg, color, radius, kind, opts) {
    opts = opts || {};
    const b = { x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: radius || 9, dmg, color: color || '#ffd166', life: opts.life || 4.5, maxLife: opts.life || 4.5, kind: kind || 'orb', seed: Math.random() * 10, rot: 0, gravity: opts.gravity || 0 };
    this.run.eBullets.push(b); return b;
  };

  G._damageEnemy = function (e, dmg, kb, hero, angle, crit) {
    if (!e || e.dying > 0) return;
    const r = this.run, p = r.player, amt = Math.max(1, Math.round(dmg));
    e.hp -= amt; e.hitFlash = 0.18;
    if (angle == null) angle = Math.atan2(e.y - p.y, e.x - p.x);
    if (kb) {
      e.kvx += Math.cos(angle) * kb; e.kvy += Math.sin(angle) * kb;
      const ks = Math.hypot(e.kvx, e.kvy); if (ks > 950) { e.kvx = e.kvx / ks * 950; e.kvy = e.kvy / ks * 950; }
    }
    const col = crit ? '#ffe36e' : (e.elite ? '#ffd166' : '#fff1cf');
    this._float(e.x + (Math.random() - 0.5) * 18, e.y - (e.elite ? 100 : 72), String(amt), col, crit ? 25 : (e.elite ? 20 : 16));
    this._burst(e.x, e.y - 24, crit ? '#ffe36e' : '#fff1cf', crit ? 7 : 4, crit ? 200 : 120, { life: 0.3 });
    if (ML.Audio) ML.Audio.play(crit ? 'crit' : 'hit', 55);
    if (e.hp <= 0) this._killEnemy(e);
  };

  G._killEnemy = function (e) {
    if (e.dying > 0) return;
    const r = this.run, p = r.player, biome = r.biome;
    e.hp = 0; e.dying = 0.34; r.kills++;
    r.combo = r.comboTimer > 0 ? r.combo + 1 : 1; r.comboTimer = 3.2; r.bestCombo = Math.max(r.bestCombo, r.combo);
    const mult = Math.min(9, r.combo), pts = Math.round(e.score * mult); r.score += pts;
    this._float(e.x, e.y - (e.elite ? 98 : 70), '+' + pts + (mult > 1 ? '  ×' + mult : ''), mult > 1 ? '#ffe08a' : '#fff1cf', e.elite ? 22 : 16);
    const nCoins = e.elite ? 6 : (e.bossAdd ? 2 : 1 + (Math.random() < 0.55 ? 1 : 0));
    for (let i = 0; i < nCoins; i++) this._spawnPickup('coin', e.x + (Math.random() - 0.5) * 34, e.y + (Math.random() - 0.5) * 24, e.elite ? 8 : 5 + Math.floor(Math.random() * 4));
    if (e.elite || Math.random() < 0.085) this._spawnPickup('crystal', e.x + (Math.random() - 0.5) * 30, e.y + (Math.random() - 0.5) * 22, e.elite ? 2 : 1);
    if (e.elite || Math.random() < 0.08) this._spawnPickup('heart', e.x + (Math.random() - 0.5) * 26, e.y + (Math.random() - 0.5) * 20, 0);
    this._burst(e.x, e.y - 26, biome.colors.particle, e.elite ? 30 : 11, e.elite ? 280 : 170);
    this._ring(e.x, e.y - 10, 6, e.elite ? 76 : 42, biome.colors.ui, 0.3, 3);
    p.ultCharge = Math.min(100, p.ultCharge + (e.elite ? 10 : 2));
    if (ML.Audio) ML.Audio.play('enemyDie', 40);
    if (this.callbacks.onKill) this.callbacks.onKill(e);
  };

  G._spawnPickup = function (type, x, y, value, origin) {
    const r = this.run, W = A.WORLD.w, H = A.WORLD.h;
    const a = Math.random() * Math.PI * 2, sp = type === 'fragment' ? 0 : (type === 'star' ? 0 : 45 + Math.random() * 95);
    const pk = { type, x: Math.max(50, Math.min(W - 50, x)), y: Math.max(60, Math.min(H - 60, y)), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, value: value || 1, age: type === 'fragment' ? 0.35 : 0, seed: Math.random() * 10, origin: origin || null };
    r.pickups.push(pk); return pk;
  };

  G._collectFragment = function (pk) {
    const r = this.run, shrine = r.shrines[pk.origin && pk.origin.shrineId];
    if (shrine) { if (shrine.taken) return; shrine.taken = true; }
    r.fragments++; r.score += 150;
    this._ring(pk.x, pk.y - 20, 14, 130, '#ffe08a', 0.6, 7); this._burst(pk.x, pk.y - 20, '#ffe08a', 30, 240, { gravity: -30 });
    this._float(pk.x, pk.y - 54, 'Лунный осколок!  +150', '#ffe08a', 21);
    if (ML.Audio) ML.Audio.play('fragment', 60);
    this._shake(5);
    const bark = this._pickBark('fragment'); if (bark) this._sayBark(bark.who, bark.text);
    this._checkReady();
  };

  G._updatePickups = function (dt) {
    const r = this.run, p = r.player, W = A.WORLD.w, H = A.WORLD.h;
    for (let i = r.pickups.length - 1; i >= 0; i--) {
      const pk = r.pickups[i]; pk.age += dt;
      if (pk.vx || pk.vy) {
        pk.x += pk.vx * dt; pk.y += pk.vy * dt; const dmp = Math.pow(0.025, dt); pk.vx *= dmp; pk.vy *= dmp;
        if (Math.abs(pk.vx) + Math.abs(pk.vy) < 4) { pk.vx = 0; pk.vy = 0; }
        pk.x = Math.max(40, Math.min(W - 40, pk.x)); pk.y = Math.max(50, Math.min(H - 40, pk.y));
      }
      let dx = p.x - pk.x, dy = (p.y - 6) - pk.y, d = Math.hypot(dx, dy) || 0.01;
      const isBig = pk.type === 'fragment';
      const magnet = isBig ? 310 : pk.type === 'coin' ? (p.hero === 'lys' ? 145 : 96) : pk.type === 'crystal' ? (p.hero === 'lys' ? 180 : 112) : pk.type === 'heart' ? (p.hero === 'manul' ? 125 : 150) : 110;
      if ((pk.age > 0.22 || isBig) && d < magnet) {
        const pull = isBig ? 560 : 250 + (magnet - d) * 7, step = Math.min(d, pull * dt);
        pk.x += dx / d * step; pk.y += dy / d * step;
        dx = p.x - pk.x; dy = (p.y - 6) - pk.y; d = Math.hypot(dx, dy) || 0.01;
      }
      if (d < (isBig ? 38 : p.r + 16)) {
        r.pickups.splice(i, 1);
        if (pk.type === 'coin') { r.coins += pk.value; if (ML.Audio) ML.Audio.play('coin', 45); this._burst(pk.x, pk.y - 10, '#ffd166', 3, 70, { life: 0.25, size: 4 }); }
        else if (pk.type === 'crystal') { r.crystals += pk.value; if (ML.Audio) ML.Audio.play('crystal', 60); this._float(pk.x, pk.y - 24, '+' + pk.value + ' ✦', '#8fe9ff', 16); this._burst(pk.x, pk.y - 10, '#8fe9ff', 6, 100, { life: 0.35 }); }
        else if (pk.type === 'heart') {
          const healed = this._healActive(24);
          this._float(pk.x, pk.y - 24, healed > 0 ? '+' + healed : 'Здоровье полно', '#9bffb0', 16);
          this._burst(pk.x, pk.y - 10, '#ff8fa6', 6, 100, { life: 0.35 }); if (ML.Audio) ML.Audio.play('heart', 70);
        } else if (pk.type === 'fragment') this._collectFragment(pk);
        continue;
      }
    }
    // Звёздная слеза в секретной нише
    const star = r.secrets.star;
    if (!star.found && Math.hypot(p.x - star.x, p.y - star.y) < 48) {
      star.found = true; r.score += 300; r.crystals += 2;
      this._ring(star.x, star.y - 14, 14, 165, '#ffe9a6', 0.8, 8); this._ring(star.x, star.y - 14, 8, 90, '#ffffff', 0.5, 4);
      this._burst(star.x, star.y - 24, '#ffe9a6', 38, 280, { gravity: -30 });
      this._float(star.x, star.y - 64, 'Звёздная слеза!  +300', '#ffe9a6', 22);
      if (ML.Audio) ML.Audio.play('crystal', 0); this._shake(7);
      const bark = this._pickBark('star'); if (bark) this._scheduleBark(0.7, bark.who, bark.text);
    }
  };

  G._updateProjectiles = function (dt) {
    const r = this.run, p = r.player, W = A.WORLD.w, H = A.WORLD.h;
    for (let i = r.projectiles.length - 1; i >= 0; i--) {
      const pi = r.projectiles[i]; pi.x += pi.vx * dt; pi.y += pi.vy * dt; pi.life -= dt; pi.trailT -= dt;
      if (pi.trailT <= 0) { pi.trailT = 0.03; this._burst(pi.x, pi.y, pi.color, 1, 22, { life: 0.26, size: 3 }); }
      if (pi.life <= 0 || pi.x < 20 || pi.y < 20 || pi.x > W - 20 || pi.y > H - 20) { r.projectiles.splice(i, 1); continue; }
      let gone = false;
      for (const e of r.enemies) {
        if (e.dying > 0) continue;
        if (Math.hypot(pi.x - e.x, pi.y - (e.y - 22)) < pi.r + e.r + 4) {
          this._damageEnemy(e, pi.dmg, 190, 'lys', Math.atan2(pi.vy, pi.vx), pi.crit);
          p.ultCharge = Math.min(100, p.ultCharge + (pi.crit ? 5 : 3));
          this._burst(pi.x, pi.y, pi.color, 5, 120, { life: 0.3 }); gone = true; break;
        }
      }
      if (gone) { r.projectiles.splice(i, 1); continue; }
      const boss = r.boss;
      if (boss && boss.alive && Math.hypot(pi.x - boss.x, pi.y - (boss.y - 62)) < pi.r + boss.r) {
        this._damageBoss(pi.dmg, 'lys', pi.crit); p.ultCharge = Math.min(100, p.ultCharge + (pi.crit ? 5 : 3));
        this._burst(pi.x, pi.y, pi.color, 6, 140, { life: 0.3 }); r.projectiles.splice(i, 1); continue;
      }
      for (const o of r.obstacles) {
        if (o.removed || !o.block) continue;
        if (Math.hypot(pi.x - o.x, pi.y - (o.y - 10)) < pi.r + o.r * 0.86) {
          if (o.breakable) this._damageObstacle(o, pi.crit ? 40 : 24);
          this._burst(pi.x, pi.y, pi.color, 4, 90, { life: 0.25 }); gone = true; break;
        }
      }
      if (gone) r.projectiles.splice(i, 1);
    }
    // вражеские снаряды
    for (let i = r.eBullets.length - 1; i >= 0; i--) {
      const b = r.eBullets[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; b.rot += dt * 3.2;
      if (b.life <= 0 || b.x < 10 || b.y < 10 || b.x > W - 10 || b.y > H - 10) { r.eBullets.splice(i, 1); continue; }
      if (Math.hypot(b.x - p.x, b.y - (p.y - 16)) < b.r + p.r * 0.7) {
        this._damagePlayer(b.dmg, b); this._burst(b.x, b.y, b.color, 8, 130, { life: 0.3 });
        r.eBullets.splice(i, 1); continue;
      }
    }
  };

  G._damageObstacle = function (ob, dmg) {
    if (!ob || !ob.breakable || ob.removed) return;
    const r = this.run, col = r.biome.colors.ui;
    ob.hp -= dmg; ob.hitFlash = 0.18;
    this._burst(ob.x + (Math.random() - 0.5) * 34, ob.y - 40 - Math.random() * 36, r.biome.colors.accent, 4, 130, { gravity: 150, life: 0.4, size: 4 });
    if (ML.Audio) ML.Audio.play('hit', 75);
    if (ob.hp <= 0) {
      ob.removed = true; ob.block = false; r.score += 30;
      this._burst(ob.x, ob.y - 40, col, 26, 240, { gravity: 130 }); this._ring(ob.x, ob.y - 10, 10, 100, col, 0.42, 5); this._shake(6);
      if (ML.Audio) ML.Audio.play('explode', 50);
      if (ob.secretKey) {
        r.secretRevealed[ob.secretKey] = true;
        this._float(ob.secretX, ob.secretY - 62, 'Секретная тропа открыта!', '#ffe08a', 20);
        this._ring(ob.secretX, ob.secretY - 10, 12, 110, '#ffe08a', 0.7, 5);
        const bark = this._pickBark(ob.secretKey === 'star' ? 'star' : 'stash'); if (bark) this._scheduleBark(1.4, bark.who, bark.text);
      }
    }
  };
})();
