/* MANUL & LYS — игрок: действия, способности, урон, лагеря, осколки, взаимодействие */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const D = ML.DATA;
  const G = ML.GameClass.prototype;

  G._freeSpot = function (cx, cy, radius, rad) {
    rad = rad || 24;
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2, d = radius * (0.35 + Math.random() * 0.65);
      const x = Math.max(80, Math.min(2320, cx + Math.cos(a) * d)), y = Math.max(100, Math.min(1500, cy + Math.sin(a) * d));
      if (!this._collides(x, y, rad)) return { x, y };
    }
    return { x: Math.max(80, Math.min(2320, cx)), y: Math.max(100, Math.min(1500, cy)) };
  };

  G._getAimAngle = function (maxRange) {
    const r = this.run, p = r.player; let best = null, bd = maxRange;
    for (const e of r.enemies) {
      if (e.dying > 0) continue;
      const d = Math.hypot(e.x - p.x, (e.y - 10) - p.y) - e.r;
      if (d < bd) { bd = d; best = { x: e.x, y: e.y - 10 }; }
    }
    const boss = r.boss;
    if (boss && boss.alive) {
      const d = Math.hypot(boss.x - p.x, (boss.y - 55) - p.y) - boss.r - 20;
      if (d < bd + 40) { bd = d; best = { x: boss.x, y: boss.y - 55 }; }
    }
    for (const o of r.obstacles) {
      if (!o.breakable || o.removed) continue;
      const d = Math.hypot(o.x - p.x, o.y - p.y) - o.r;
      if (d < bd) { bd = d; best = { x: o.x, y: o.y - 30 }; }
    }
    if (best) return Math.atan2(best.y - p.y, best.x - p.x);
    const mv = this._getMoveInput();
    if (mv.len > 0.1) return Math.atan2(mv.y, mv.x);
    return Math.atan2(p.facing.y, p.facing.x);
  };

  G._handleActions = function () {
    const r = this.run, p = r.player; if (r.finished) return;
    if (this.pressed.switch) { this.pressed.switch = false; this._trySwitch(); }
    if (this.pressed.emote) { this.pressed.emote = false; this._doEmote(); }
    if (this.pressed.interact) { this.pressed.interact = false; this._doInteract(); }
    if (this.pressed.skill) {
      this.pressed.skill = false;
      if (p.skillCd <= 0 && !p.roll && !p.ult) { if (p.hero === 'manul') this._startRoll(); else this._startBlink(); }
    }
    if (this.pressed.ult) {
      this.pressed.ult = false;
      if (p.ultCharge >= 100 && !p.ult && !p.roll) {
        if (p.hero === 'manul') {
          p.ult = { t: 0, dur: 0.95, slammed: false }; p.iframe = 1.25; p.ultCharge = 0; p.roll = null;
          this._float(p.x, p.y - 112, 'ЦАРЬ ГОРЫ!', '#ffe08a', 22); this._ring(p.x, p.y - 4, 12, 70, '#ffd166', 0.35, 4);
          if (ML.Audio) ML.Audio.play('switch', 0);
        } else this._fireLysUlt();
      }
    }
    const wantAttack = this.keys.Space || this.keys.KeyJ || this.mouseDown || this.touchHeld.attack || this.pressed.attack;
    if (wantAttack && p.attackCd <= 0 && !p.roll && !p.ult) {
      const aim = this._getAimAngle(p.hero === 'manul' ? 200 : 760);
      if (p.hero === 'manul') this._manulAttack(aim); else this._lysAttack(aim);
    }
  };

  G._doEmote = function () {
    const r = this.run, p = r.player; if (p.emoteCd > 0) return;
    p.emoteCd = 3; r.emotesUsed++;
    const id = ML.Storage.state.equipped.emote, it = D.ITEMS[id] || D.ITEMS.emote_hello;
    if (this.callbacks.onEmote) this.callbacks.onEmote(p.hero, id, it);
    this._burst(p.x, p.y - 92, '#ffe08a', 8, 90, { gravity: -30 });
    if (ML.Audio) ML.Audio.play('emote', 80);
  };

  G._trySwitch = function () {
    const r = this.run, p = r.player;
    if (p.switchCd > 0 || p.ult || p.roll) return;
    const other = p.hero === 'manul' ? 'lys' : 'manul';
    if (p.units[other].downed) { this._float(p.x, p.y - 104, D.HEROES[other].name + ' без сознания', '#ffb3b3', 15); return; }
    p.hero = other; p.switchCd = 2.3; p.iframe = Math.max(p.iframe, 0.85); p.attackCd = Math.max(p.attackCd, 0.18); p.roll = null; p.ult = null;
    r.switches++; r.heroesUsed[other] = true;
    const col = D.HEROES[other].color;
    for (const e of r.enemies) {
      if (e.dying > 0) continue; const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
      if (d < 165 + e.r) this._damageEnemy(e, 22, 420, other, Math.atan2(dy, dx), false);
    }
    if (r.boss && r.boss.alive && Math.hypot(r.boss.x - p.x, (r.boss.y - 40) - p.y) < 190) this._damageBoss(22, other);
    this._ring(p.x, p.y - 26, 14, 165, col, 0.45, 8); this._burst(p.x, p.y - 36, col, 22, 230); this._afterimage(other === 'manul' ? 'lys' : 'manul', p.x, p.y, ML.Storage.state.equipped[other === 'manul' ? 'lysSkin' : 'manulSkin'], p.facing.x < 0 ? -1 : 1, 0.35);
    this._shake(5); this._float(p.x, p.y - 112, D.HEROES[other].name + ' в деле!', col, 18);
    if (ML.Audio) ML.Audio.play('switch', 0);
    if (!r.firstSwitchDone) {
      r.firstSwitchDone = true; const b = this._pickBark('switch') || { who: other, text: other === 'lys' ? 'Хитрость — моё второе имя. Первое, конечно, красота.' : 'Я здесь. Кто меня разбудил?' }; this._sayBark(b.who, b.text);
    }
  };

  G._startRoll = function () {
    const r = this.run, p = r.player, mv = this._getMoveInput();
    let dx = mv.len > 0.1 ? mv.x : p.facing.x, dy = mv.len > 0.1 ? mv.y : p.facing.y; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    p.roll = { t: 0.36, dx, dy, angle: Math.atan2(dy, dx), hitEnemies: new Set(), hitObs: new Set(), hitBoss: false, trailT: 0 };
    p.iframe = Math.max(p.iframe, 0.68); p.skillCd = D.HEROES.manul.skill.cd; r.skillsUsed++;
    p.facing.x = dx; p.facing.y = dy;
    if (ML.Audio) ML.Audio.play('roll', 0);
    this._burst(p.x, p.y - 10, '#d9c3a0', 12, 160);
  };

  G._slamManul = function () {
    const r = this.run, p = r.player, RAD = 275;
    for (const e of r.enemies) {
      if (e.dying > 0) continue; const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy);
      if (d < RAD + e.r) { this._damageEnemy(e, 85, 620, 'manul', Math.atan2(dy, dx), false); if (e.dying <= 0) { e.stun = 2.0; e.state = 'chase'; e.windup = 0; } }
    }
    if (r.boss && r.boss.alive && Math.hypot(r.boss.x - p.x, (r.boss.y - 40) - p.y) < RAD + 70) this._damageBoss(85, 'manul');
    for (const o of r.obstacles) { if (o.breakable && !o.removed && Math.hypot(o.x - p.x, o.y - p.y) < RAD) this._damageObstacle(o, 130); }
    this._healHero('manul', 20); this._healHero('lys', 10);
    this._ring(p.x, p.y - 6, 30, RAD, '#ffd166', 0.55, 16); this._ring(p.x, p.y - 6, 16, RAD * 0.7, '#fff3c4', 0.42, 7);
    this._burst(p.x, p.y - 20, '#ffcf6a', 46, 380, { gravity: 60 }); this._burst(p.x, p.y - 20, '#a9865c', 24, 300, { gravity: 140 });
    this._spawnEffect('cracks', p.x, p.y, { r: RAD * 0.78, color: '#1e1622' });
    this._shake(18); r.ultsUsed++; if (ML.Audio) { ML.Audio.play('ult_manul', 0); ML.Audio.play('explode', 60); }
    this._float(p.x, p.y - 120, 'БУМ!', '#ffe08a', 26);
  };

  G._fireLysUlt = function () {
    const r = this.run, p = r.player;
    p.iframe = Math.max(p.iframe, 0.85); p.ultCharge = 0; p.attackCd = Math.max(p.attackCd, 0.16); r.ultsUsed++;
    const n = 18;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + 0.17, speed = 720;
      r.projectiles.push({ x: p.x + Math.cos(a) * 22, y: p.y - 34 + Math.sin(a) * 18, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r: 10, life: 0.9, maxLife: 0.9, dmg: 28, color: i % 2 ? '#ffd166' : '#ff7f6e', crit: false, kind: 'fox', trailT: 0, seed: Math.random() * 6 });
    }
    this._ring(p.x, p.y - 26, 16, 150, '#ff9b8a', 0.5, 9); this._ring(p.x, p.y - 26, 10, 95, '#ffe38a', 0.38, 5);
    this._burst(p.x, p.y - 30, '#ffb18a', 30, 280); this._float(p.x, p.y - 116, 'ТАНЕЦ ОГНЕЙ!', '#ffcf9a', 22); this._shake(9);
    if (ML.Audio) ML.Audio.play('ult_lys', 0);
  };

  G._manulAttack = function (angle) {
    const r = this.run, p = r.player, stats = D.HEROES.manul, RANGE = stats.range;
    const dxA = Math.cos(angle), dyA = Math.sin(angle); let hits = 0;
    const inArc = (tx, ty, extra) => {
      const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy); if (d > RANGE + extra) return false;
      let da = Math.atan2(dy, dx) - angle; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
      return Math.abs(da) <= stats.arc / 2 + (d < 60 ? 0.7 : 0.08);
    };
    for (const e of r.enemies) {
      if (e.dying > 0) continue;
      if (inArc(e.x, e.y - 12, e.r + 10)) { this._damageEnemy(e, stats.dmg, 430, 'manul', Math.atan2(e.y - p.y, e.x - p.x), false); hits++; }
    }
    if (r.boss && r.boss.alive && inArc(r.boss.x, r.boss.y - 55, r.boss.r + 34)) { this._damageBoss(stats.dmg, 'manul'); hits++; }
    for (const o of r.obstacles) { if (o.breakable && !o.removed && inArc(o.x, o.y - 30, 36)) this._damageObstacle(o, 55); }
    p.ultCharge = Math.min(100, p.ultCharge + hits * 6); p.attackCd = stats.attackCd; p.attackAnim = 0.28; p.facing.x = dxA; p.facing.y = dyA;
    this._slash(p.x, p.y - 34, angle, RANGE + 12, stats.arc, '#ffe0a3', 0.22);
    if (hits) { this._shake(4); if (ML.Audio) ML.Audio.play('hit', 45); }
    if (ML.Audio) ML.Audio.play('attack_manul', 20);
  };

  G._lysAttack = function (angle) {
    const r = this.run, p = r.player, stats = D.HEROES.lys;
    p.attackShot = (p.attackShot || 0) + 1; const crit = p.attackShot % 5 === 0; const dmg = crit ? stats.dmg * 2 : stats.dmg;
    const dxA = Math.cos(angle), dyA = Math.sin(angle);
    r.projectiles.push({ x: p.x + dxA * 26, y: p.y - 36 + dyA * 18, vx: dxA * stats.projectileSpeed, vy: dyA * stats.projectileSpeed, r: crit ? 11 : 9, life: 0.84, maxLife: 0.84, dmg, color: crit ? '#ffe36e' : '#ff8b78', crit, kind: 'fox', trailT: 0, seed: Math.random() * 6 });
    p.attackCd = stats.attackCd; p.attackAnim = 0.16; p.facing.x = dxA; p.facing.y = dyA;
    this._burst(p.x + dxA * 26, p.y - 36 + dyA * 16, crit ? '#ffe36e' : '#ff9b8a', crit ? 6 : 3, 80);
    if (ML.Audio) ML.Audio.play('attack_lys', 30);
  };

  G._updatePlayerMove = function (dt) {
    const r = this.run, p = r.player, stats = D.HEROES[p.hero];
    if (p.roll) {
      const roll = p.roll, step = 820 * dt;
      this._tryMove(p, roll.dx * step, roll.dy * step, p.r * 0.86);
      roll.angle += dt * 20; roll.t -= dt; roll.trailT -= dt;
      if (roll.trailT <= 0) { roll.trailT = 0.025; this._burst(p.x - roll.dx * 16, p.y - 8, '#d9c3a0', 2, 70, { gravity: 80, life: 0.35 }); }
      for (const e of r.enemies) {
        if (e.dying > 0 || roll.hitEnemies.has(e.id)) continue;
        if (Math.hypot(e.x - p.x, (e.y - 12) - (p.y - 8)) < 56 + e.r) { roll.hitEnemies.add(e.id); this._damageEnemy(e, 42, 520, 'manul', Math.atan2(e.y - p.y, e.x - p.x), false); p.ultCharge = Math.min(100, p.ultCharge + 4); }
      }
      const boss = r.boss;
      if (boss && boss.alive && !roll.hitBoss && Math.hypot(boss.x - p.x, (boss.y - 50) - (p.y - 8)) < 72 + boss.r) { roll.hitBoss = true; this._damageBoss(42, 'manul'); }
      for (const o of r.obstacles) { if (o.breakable && !o.removed && !roll.hitObs.has(o.uid) && Math.hypot(o.x - p.x, o.y - p.y) < 50 + o.r) { roll.hitObs.add(o.uid); this._damageObstacle(o, 65); } }
      if (roll.t <= 0) { p.roll = null; p.iframe = Math.max(p.iframe, 0.16); }
      this._clampToArena(); return;
    }
    if (p.ult) {
      p.ult.t += dt;
      if (p.hero === 'manul' && !p.ult.slammed && p.ult.t >= 0.36) { p.ult.slammed = true; this._slamManul(); }
      if (p.ult.t >= p.ult.dur) p.ult = null;
      this._clampToArena(); return;
    }
    const mv = this._getMoveInput();
    p.isMoving = mv.len > 0.1;
    if (p.isMoving) {
      p.facing.x = mv.x; p.facing.y = mv.y; p.movingT = 0.12;
      this._tryMove(p, mv.x * stats.speed * dt, mv.y * stats.speed * dt, p.r);
      p.dustT -= dt;
      if (p.dustT <= 0) { p.dustT = 0.16; this._burst(p.x + (Math.random() - 0.5) * 14, p.y + 2, r.biome.colors.light, 1, 30, { gravity: -12, life: 0.35, size: 4 }); }
    } else p.movingT = Math.max(0, p.movingT - dt);
    this._clampToArena();
  };

  G._clampToArena = function () {
    const r = this.run, p = r.player, a = r.arena, boss = r.boss;
    if (!a || !boss || !boss.alive) return;
    const dx = p.x - a.x, dy = p.y - a.y, d = Math.hypot(dx, dy), max = a.r - p.r - 4;
    if (d > max) { p.x = a.x + dx / d * max; p.y = a.y + dy / d * max; }
  };

  G._healHero = function (heroId, base) {
    const r = this.run, p = r.player, un = p.units[heroId]; if (!un || un.downed) return 0;
    const amount = Math.round(base * (heroId === 'manul' ? 1.25 : 1)); const healed = Math.min(amount, un.maxHp - un.hp);
    if (healed > 0) { un.hp += healed; this._float(p.x + (heroId === 'lys' ? 26 : -26), p.y - 96, '+' + healed, '#9bffb0', 17); }
    return healed;
  };
  G._healActive = function (base) {
    const r = this.run, p = r.player; let h = this._healHero(p.hero, base);
    if (h <= 0) { const other = p.hero === 'manul' ? 'lys' : 'manul'; if (!p.units[other].downed) h = this._healHero(other, base); }
    return h;
  };

  G._damagePlayer = function (amount, source) {
    const r = this.run, p = r.player; if (!r || r.finished || p.iframe > 0) return false;
    let dmg = Math.round(amount * (p.hero === 'manul' ? 0.78 : 1)); if (dmg < 1) dmg = 1;
    const u = p.units[p.hero]; u.hp = Math.max(0, u.hp - dmg); u.hitFlash = 0.28; p.iframe = 0.68;
    this._float(p.x, p.y - 96, '-' + dmg, '#ff8b8b', 20); this._burst(p.x, p.y - 38, '#ff7a7a', 10, 190); this._shake(7);
    if (this.callbacks.onHurt) this.callbacks.onHurt(dmg);
    if (ML.Audio) ML.Audio.play('hurt', 60);
    if (!r.lowBarkDone && u.hp > 0 && u.hp / u.maxHp < 0.32) { r.lowBarkDone = true; const b = this._pickBark('low'); if (b) this._sayBark(b.who, b.text); }
    if (u.hp <= 0) {
      const downedHero = p.hero, other = downedHero === 'manul' ? 'lys' : 'manul';
      u.downed = true; u.reviveT = 14; r.heroDowns++; p.roll = null; p.ult = null;
      if (!p.units[other].downed) {
        p.hero = other; p.iframe = 1.8; p.switchCd = Math.max(p.switchCd, 1.2); r.heroesUsed[other] = true;
        const col = D.HEROES[other].color;
        this._ring(p.x, p.y - 24, 14, 175, col, 0.55, 9); this._burst(p.x, p.y - 34, col, 28, 250);
        this._float(p.x, p.y - 112, D.HEROES[downedHero].name + ' пал. ' + D.HEROES[other].name + ' — вперёд!', '#ffd166', 19);
        if (this.callbacks.onHeroDown) this.callbacks.onHeroDown(downedHero, other);
        if (ML.Audio) ML.Audio.play('switch', 0);
      } else { r.playerDown = true; this._finishRun(false); }
    }
    return true;
  };

  /* ─────────────── Лагеря и осколки ─────────────── */
  G._campWave = function (camp, wave) {
    const r = this.run, idx = r.biome.index;
    let kinds = wave === 1 ? ['melee', 'melee', 'ranged', 'dash'] : ['melee', 'ranged', 'dash', 'elite'];
    if (wave === 2 && idx >= 3) kinds.push('dash');
    if (wave === 1 && idx >= 4) kinds.push('melee');
    return kinds.map((kind, i) => {
      const a = i * 2.399 + wave * 1.35 + camp.id * 0.9, rad = wave === 2 ? 132 : 148;
      return Object.assign({ kind }, this._freeSpot(camp.x + Math.cos(a) * rad, camp.y + Math.sin(a) * rad, 34, 26));
    });
  };

  G._updateCamps = function (dt) {
    const r = this.run, p = r.player, b = r.biome;
    for (const camp of r.camps) {
      if (camp.lit) continue;
      if (!camp.active) {
        if (Math.hypot(p.x - camp.x, p.y - camp.y) < camp.r) {
          camp.active = true; camp.wave = 1; camp.pending = this._campWave(camp, 1); camp.spawnT = 0.35;
          this._float(camp.x, camp.y - 104, 'Лагерь пробуждён!', '#ffd166', 20); this._ring(camp.x, camp.y - 6, 30, 190, '#ffb347', 0.6, 6);
          if (ML.Audio) ML.Audio.play('telegraph', 100);
        }
        continue;
      }
      if (camp.pending.length) {
        camp.spawnT -= dt;
        if (camp.spawnT <= 0) { const s = camp.pending.shift(); this._spawnEnemy(s.kind, s.x, s.y, { campId: camp.id }); camp.spawnT = 0.27; }
        continue;
      }
      const alive = r.enemies.some(e => e.campId === camp.id && e.dying <= 0);
      if (alive) continue;
      if (camp.wave === 1) {
        camp.wave = 2; camp.pending = this._campWave(camp, 2); camp.spawnT = 0.9;
        this._float(camp.x, camp.y - 104, 'Вторая волна!', '#ff9f6b', 21); this._ring(camp.x, camp.y - 6, 30, 160, '#ff9f6b', 0.5, 5);
        if (ML.Audio) ML.Audio.play('telegraph', 0);
      } else {
        camp.lit = true; camp.active = false; camp.litT = r.t; r.campsLit++; r.score += 250;
        this._float(camp.x, camp.y - 108, '+250  Костёр зажжён!', '#ffe08a', 21);
        this._healHero('manul', 25); this._healHero('lys', 25);
        for (let i = 0; i < 9; i++) this._spawnPickup('coin', camp.x + (Math.random() - 0.5) * 90, camp.y + (Math.random() - 0.5) * 55, 6 + Math.floor(Math.random() * 5));
        this._burst(camp.x, camp.y - 34, '#ffb347', 36, 260, { gravity: -40 }); this._ring(camp.x, camp.y - 6, 20, 175, '#ffb347', 0.7, 8); this._shake(6);
        if (ML.Audio) ML.Audio.play('campfire', 0);
        const bark = this._pickBark('camp'); if (bark) this._sayBark(bark.who, bark.text);
        this._checkReady();
      }
    }
  };

  G._checkReady = function () {
    const r = this.run, b = r.beacon;
    if (b.ready || b.triggered) return b.ready;
    if (r.camps.every(c => c.lit) && r.shrines.every(s => s.taken)) {
      b.ready = true;
      this._ring(b.x, b.y - 20, 30, 220, '#ffd166', 0.9, 8); this._float(b.x, b.y - 130, 'Огонь готов вспыхнуть!', '#ffe08a', 22);
      const bark = this._pickBark('ready'); if (bark) this._sayBark(bark.who, bark.text);
      if (ML.Audio) ML.Audio.play('unlock', 100);
    }
    return b.ready;
  };

  G._updateShrines = function (dt) {
    const r = this.run, p = r.player;
    for (const s of r.shrines) {
      if (s.taken) continue;
      if (!s.guardsSpawned) {
        if (Math.hypot(p.x - s.x, p.y - s.y) < s.r) {
          s.guardsSpawned = true; s.active = true;
          const kinds = s.id === 0 ? ['melee', 'ranged'] : s.id === 1 ? ['melee', 'dash'] : ['ranged', 'dash'];
          kinds.forEach((k, i) => { const a = i * Math.PI + 0.7, pos = this._freeSpot(s.x + Math.cos(a) * 92, s.y + Math.sin(a) * 92, 30, 24); this._spawnEnemy(k, pos.x, pos.y, { shrineId: s.id }); });
          this._ring(s.x, s.y - 4, 20, 150, r.biome.colors.ui, 0.55, 6); this._float(s.x, s.y - 108, 'Осколок под охраной!', '#ffd166', 19);
          if (ML.Audio) ML.Audio.play('telegraph', 100);
        }
        continue;
      }
      if (!s.guardsCleared) {
        const alive = r.enemies.some(e => e.shrineId === s.id && e.dying <= 0);
        if (!alive) {
          s.guardsCleared = true; s.active = false; s.pickupSpawned = true;
          this._spawnPickup('fragment', s.x, s.y - 8, 1, { shrineId: s.id });
          r.score += 75; this._float(s.x, s.y - 108, 'Осколок свободен!', '#ffe08a', 20);
          this._ring(s.x, s.y - 4, 20, 105, '#ffd166', 0.55, 5); this._burst(s.x, s.y - 52, '#ffe08a', 22, 190);
          if (ML.Audio) ML.Audio.play('unlock', 100);
        }
      }
    }
  };

  /* ─────────────── Взаимодействие: сундуки, тайник, маяк ─────────────── */
  G._updateInteract = function () {
    const r = this.run, p = r.player;
    if (r.finished) { this._setInteract(null); return; }
    let best = null, bd = Infinity;
    for (const c of r.chests) {
      if (c.opened) continue; const d = Math.hypot(p.x - c.x, p.y - c.y);
      if (d < 100 && d < bd) { bd = d; best = { type: 'chest', ref: c, label: c.golden ? 'Открыть золотой сундук' : 'Открыть сундук', key: 'chest' + c.id }; }
    }
    const st = r.secrets.stash;
    if (!st.found) { const d = Math.hypot(p.x - st.x, p.y - st.y); if (d < 104 && d < bd) { bd = d; best = { type: 'stash', label: 'Заглянуть в пельменный тайник', key: 'stash' }; } }
    const b = r.beacon;
    if (b.ready && !b.triggered && !r.boss && Math.hypot(p.x - b.x, p.y - b.y) < 165) best = { type: 'beacon', label: 'Зажечь Огонь и бросить вызов Хранителю', key: 'beacon' };
    r.nearInteract = best; this._setInteract(best);
  };
  G._setInteract = function (best) {
    const r = this.run; const key = best ? best.key : '';
    if (r.lastInteractKey === key) return; r.lastInteractKey = key;
    if (this.callbacks.onInteract) this.callbacks.onInteract(best ? { label: best.label, type: best.type } : null);
  };

  G._doInteract = function () {
    const r = this.run, t = r.nearInteract; if (!t || r.finished) return;
    if (t.type === 'chest') {
      const chest = t.ref; if (chest.opened) return;
      if (chest.golden) {
        if (this.callbacks.onLockpick) {
          this.manualPause = true; this.keys = {}; this.mouseDown = false; this.touchHeld.attack = false; this._joyReset();
          this.callbacks.onLockpick(chest, ok => { this.manualPause = false; this.lastTs = 0; this.pressed = {}; if (ok) this._openChest(chest); });
        } else this._openChest(chest);
      } else this._openChest(chest);
    } else if (t.type === 'stash') {
      const st = r.secrets.stash; if (st.found) return;
      st.found = true; r.score += 200; r.coins += 45; r.crystals += 1;
      this._healHero('manul', 40); this._healHero('lys', 40);
      this._ring(st.x, st.y - 10, 16, 140, '#ffd166', 0.6, 7); this._burst(st.x, st.y - 36, '#ffe2a6', 26, 210, { gravity: -30 });
      this._float(st.x, st.y - 104, '+200  Тайник с пельменями!', '#ffe08a', 21); this._sayBark('manul', 'Пельмени!.. То есть, я хотел сказать: ценный исторический артефакт.');
      if (ML.Audio) { ML.Audio.play('pickup', 0); ML.Audio.play('campfire', 80); }
      this._shake(4);
    } else if (t.type === 'beacon') { this._startBoss(); }
  };

  G._openChest = function (chest) {
    const r = this.run, p = r.player; if (chest.opened) return;
    chest.opened = true; chest.animT = 0; r.chestsOpened++;
    const coins = chest.golden ? 38 : 16 + Math.floor(Math.random() * 12);
    const crystals = chest.golden ? 3 : 1 + (Math.random() < 0.3 ? 1 : 0);
    r.coins += coins; r.crystals += crystals; r.score += chest.golden ? 200 : 100;
    this._float(chest.x, chest.y - 78, '+' + coins + ' монет  +' + crystals + ' кристаллов', '#ffe08a', 19);
    this._burst(chest.x, chest.y - 28, '#ffd166', chest.golden ? 34 : 20, 240, { gravity: 20 }); this._ring(chest.x, chest.y - 10, 14, chest.golden ? 130 : 88, '#ffd166', 0.5, 6);
    if (chest.golden) this._spawnPickup('heart', chest.x + 36, chest.y + 22, 0);
    this._shake(chest.golden ? 6 : 3); if (ML.Audio) ML.Audio.play('chest', 60);
    if (chest.golden) this._scheduleBark(0.8, 'lys', 'Золотой сундук! Я знала, что мы найдём общий язык.');
    this._setInteract(null);
  };

  /* ─────────────── Реплики ─────────────── */
  G._pickBark = function (kind) {
    const arr = this.run.biome.barks && this.run.biome.barks[kind];
    if (!arr || !arr.length) return null; return arr[Math.floor(Math.random() * arr.length)];
  };
  G._sayBark = function (who, text, delay) {
    const r = this.run; if (!r) return;
    if (delay && delay > 0) { r.pendingBarks.push({ t: r.t + delay, who, text }); return; }
    if (!this.callbacks.onBark) return; r.lastBarkT = r.t; this.callbacks.onBark(who, text);
  };
  G._scheduleBark = function (delay, who, text) { const r = this.run; if (r) r.pendingBarks.push({ t: r.t + delay, who, text }); };
  G._processPendingBarks = function () {
    const r = this.run; if (!r.pendingBarks.length) return;
    for (let i = r.pendingBarks.length - 1; i >= 0; i--) { const b = r.pendingBarks[i]; if (r.t >= b.t) { r.pendingBarks.splice(i, 1); if (this.callbacks.onBark) this.callbacks.onBark(b.who, b.text); r.lastBarkT = r.t; } }
  };
  G._updateBarks = function (dt) {
    const r = this.run; if (r.finished || (r.boss && r.boss.introT > 0)) return;
    if (!r.lowBarkDone) {
      const u = r.player.units[r.player.hero];
      if (u.hp / u.maxHp < 0.3) { r.lowBarkDone = true; const b = this._pickBark('low'); if (b) this._sayBark(b.who, b.text); }
    }
    if (r.t > r.idleBarkAt && r.t - r.lastBarkT > 4 && r.barkCooldown <= 0) {
      let idx = Math.floor(Math.random() * D.IDLE_BARKS.length); if (idx === r.lastIdleIdx) idx = (idx + 1) % D.IDLE_BARKS.length;
      r.lastIdleIdx = idx; const b = D.IDLE_BARKS[idx]; r.idleBarkAt = r.t + 19 + Math.random() * 10; this._sayBark(b.who, b.text);
    }
  };
})();
