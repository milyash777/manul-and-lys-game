/* MANUL & LYS — боссы: запуск, фазы, получение урона, завершение похода */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const D = ML.DATA, A = ML.Art;
  const G = ML.GameClass.prototype;
  const TAU = Math.PI * 2;

  G._startBoss = function () {
    const r = this.run, p = r.player, b = r.beacon, biome = r.biome, def = D.BOSSES[biome.boss];
    if (b.triggered || r.finished) return;
    b.triggered = true;
    const arena = r.arena = { x: b.x, y: b.y - 28, r: 452 };
    // враги со стороны мира отступают — начинается дуэль с Хранителем
    r.enemies.forEach(e => { if (e.dying <= 0) { e.dying = 0.01; this._burst(e.x, e.y - 24, biome.colors.particle, 6, 120, { life: 0.35 }); } });
    r.eBullets.length = 0; r.warnings.length = 0; r.zones.length = 0; r.projectiles.length = 0;
    let ang = Math.atan2(p.y - b.y, p.x - b.x);
    let bx = b.x + Math.cos(ang) * 210, by = b.y + Math.sin(ang) * 210;
    if (Math.hypot(bx - p.x, by - p.y) < 170) ang += Math.PI;
    bx = Math.max(arena.x - 250, Math.min(arena.x + 250, b.x + Math.cos(ang) * 210)); by = Math.max(arena.y - 250, Math.min(arena.y + 250, b.y + Math.sin(ang) * 210));
    const boss = r.boss = {
      art: biome.boss, def: { name: def.name, title: def.title, quote: def.quote, lowQuote: def.lowQuote }, name: def.name, title: def.title, color: def.color, accent: def.accent,
      x: bx, y: by, r: def.r, hp: def.hp, maxHp: def.hp, alive: true, phase: 1, state: 'intro', introT: 2.4, introDur: 2.4, t: 0, attack: null,
      cd: 0.7, hitFlash: 0, stun: 0, enraged: false, deadT: 0, scale: 1, hop: 0, lowSaid: false, data: { i: 0 }, seed: 3
    };
    this._healHero('manul', 18); this._healHero('lys', 18);
    this._ring(b.x, b.y - 10, 30, arena.r, '#ffd166', 0.9, 10); this._ring(b.x, b.y - 10, 20, arena.r * 0.7, '#fff0c2', 0.6, 5);
    this._burst(bx, by - 40, def.accent, 40, 320, { gravity: -10 }); this._burst(bx, by - 40, '#ffffff', 18, 220, { gravity: 0 });
    this._shake(13); this._float(bx, by - 190, def.name, '#ffe08a', 26);
    if (ML.Audio) { ML.Audio.playMusic('boss'); ML.Audio.play('boss_roar', 0); }
    this._setInteract(null);
    if (this.callbacks.onBossIntro) this.callbacks.onBossIntro({ art: boss.art, name: def.name, title: def.title, quote: def.quote, color: def.color, accent: def.accent });
    const b2 = this._pickBark('boss'); if (b2) this._scheduleBark(3.4, b2.who, b2.text);
  };

  G._updateBoss = function (dt) {
    const r = this.run, boss = r.boss; if (!boss) return;
    boss.hitFlash = Math.max(0, boss.hitFlash - dt);
    if (!boss.alive) { boss.deadT += dt; return; }
    if (r.finished) return;
    boss.t += dt;
    if (boss.stun > 0) { boss.stun -= dt; return; }
    if (boss.state === 'intro') { boss.introT -= dt; if (boss.introT <= 0) { boss.state = 'idle'; boss.cd = 0.5; boss.data.i = 0; } return; }
    const hpK = boss.hp / boss.maxHp;
    // фазы
    let phase = 1;
    if (boss.art === 'khan') phase = hpK > 0.66 ? 1 : hpK > 0.33 ? 2 : 3; else phase = hpK > 0.5 ? 1 : 2;
    if (phase > boss.phase) { boss.phase = phase; this._bossPhaseChanged(boss, phase); }
    if (!boss.lowSaid && hpK <= 0.27) { boss.lowSaid = true; this._sayBark(boss.art, boss.def.lowQuote); }
    if (boss.attack) { this._bossRunAttack(boss, dt); return; }
    boss.cd -= dt;
    if (boss.cd <= 0) this._bossBeginAttack(boss);
  };

  G._bossClamp = function (b) {
    const a = this.run.arena; if (!a) return;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), max = a.r - b.r * 0.55 - 6;
    if (d > max) { b.x = a.x + dx / d * max; b.y = a.y + dy / d * max; }
  };
  G._bossFinishAttack = function (b, cd) { b.attack = null; b.cd = cd == null ? 0.85 : cd; };
  G._bossTelegraphLine = function (x1, y1, angle, len, width, delay, damage, color) {
    const c = Math.cos(angle), s = Math.sin(angle);
    return this._addWarning({ type: 'line', x1, y1, x2: x1 + c * len, y2: y1 + s * len, width, delay, damage: damage || 0, color: color || '#ff8a5a' });
  };
  G._bossIrbisAim = function (b) {
    const r = this.run, p = r.player, a = b.attack; if (!a) return;
    const ang = Math.atan2(p.y - b.y, p.x - b.x), delay = b.phase >= 2 ? 0.46 : 0.54;
    a.sub = 'aim'; a.t = delay; a.angle = ang; a.len = 380;
    this._bossTelegraphLine(b.x, b.y, ang, 380, 72, delay, 0, '#8fe6ff');
    if (ML.Audio) ML.Audio.play('telegraph', 130);
  };
  G._bossKhanSlashTele = function (b) {
    const r = this.run, p = r.player, a = b.attack; if (!a) return;
    const ang = Math.atan2(p.y - b.y, p.x - b.x);
    a.sub = 'tele'; a.t = 0.6; a.angle = ang;
    this._bossTelegraphLine(b.x, b.y - 4, ang, 1020, 108, 0.6, 19, '#ffb24a');
    if (ML.Audio) ML.Audio.play('telegraph', 130);
  };
  G._bossPelmenSteamTele = function (b) {
    const r = this.run, p = r.player, a = b.attack, ar = r.arena; if (!a) return;
    const x = Math.max(ar.x - ar.r + 80, Math.min(ar.x + ar.r - 80, p.x)), y = Math.max(ar.y - ar.r + 80, Math.min(ar.y + ar.r - 80, p.y));
    a.sub = 'tele'; a.t = 0.8;
    this._addWarning({ type: 'circle', x, y, r: 112, delay: 0.8, damage: 16, color: '#ffe9b0' });
  };

  G._bossRingBullets = function (b, n, speed, dmg, color, kind, offset) {
    const r = this.run, cx = b.x, cy = b.y - 52;
    for (let i = 0; i < n; i++) { const a = i / n * TAU + (offset || 0); this._spawnEnemyBullet(cx, cy, a, speed, dmg, color, 10, kind || 'orb', { life: 5 }); }
  };
  G._bossSpread = function (b, n, cone, speed, dmg, color, kind, radius) {
    const r = this.run, p = r.player, base = Math.atan2((p.y - 16) - (b.y - 54), p.x - b.x);
    const step = n > 1 ? cone / (n - 1) : 0;
    for (let i = 0; i < n; i++) this._spawnEnemyBullet(b.x, b.y - 54, base + (i - (n - 1) / 2) * step, speed + (i % 2) * 8, dmg, color, radius || 10, kind || 'orb', { life: 5 });
  };
  G._bossSpawnAdds = function (b, kinds) {
    const r = this.run, ar = r.arena; if (!ar) return;
    const alive = r.enemies.filter(e => e.bossAdd && e.dying <= 0).length;
    const allow = Math.max(0, 4 - alive); kinds = kinds.slice(0, allow);
    kinds.forEach((kind, i) => {
      let x = ar.x, y = ar.y, tries = 0;
      do { const a = Math.random() * TAU, d = 150 + Math.random() * 120; x = ar.x + Math.cos(a) * d; y = ar.y + Math.sin(a) * d; tries++; } while ((Math.hypot(x - b.x, y - b.y) < 150 || Math.hypot(x - r.player.x, y - r.player.y) < 130) && tries < 20);
      const e = this._spawnEnemy(kind, x, y, { bossAdd: true }); if (!e) return;
      e.spawnT = 0.5; this._ring(x, y - 16, 8, 70, b.accent, 0.5, 5); this._burst(x, y - 24, b.accent, 16, 190);
    });
  };

  G._bossPhaseChanged = function (boss, phase) {
    const r = this.run, P = this, col = boss.accent || '#ffb24a';
    P._ring(boss.x, boss.y - 30, 20, 230, col, 0.7, 11); P._ring(boss.x, boss.y - 30, 12, 140, '#ffffff', 0.45, 5);
    P._burst(boss.x, boss.y - 60, col, 36, 300, { gravity: 20 }); P._shake(13);
    if (ML.Audio) ML.Audio.play('boss_roar', 0);
    let text = 'Ярость Хранителя!', adds = [];
    if (boss.art === 'badger') { text = 'Барсук Буран в ярости!'; adds = ['melee', 'melee']; boss.enraged = true; }
    else if (boss.art === 'toad') { text = 'Жаба Тоска злится!'; adds = ['ranged', 'melee']; boss.enraged = true; }
    else if (boss.art === 'irbis') { text = 'Мороз крепчает!'; adds = ['dash', 'dash']; boss.enraged = true; }
    else if (boss.art === 'khan') {
      if (phase === 2) { text = 'Хан призывает песчаную бурю!'; adds = ['dash', 'ranged']; }
      else { text = 'Последняя буря!'; adds = ['melee']; boss.enraged = true; }
    } else if (boss.art === 'pelmen') { text = 'Пельменный Дух разгорячился!'; adds = ['melee', 'ranged']; boss.enraged = true; }
    P._float(boss.x, boss.y - 205, text, '#ffe08a', 24);
    if (adds.length) P._bossSpawnAdds(boss, adds);
  };

  G._damageBoss = function (dmg, hero, crit) {
    const r = this.run, boss = r.boss; if (!boss || !boss.alive || r.finished) return;
    if (boss.state === 'intro') return;
    const amt = Math.max(1, Math.round(dmg)); boss.hp = Math.max(0, boss.hp - amt); boss.hitFlash = 0.16;
    const p = r.player; p.ultCharge = Math.min(100, p.ultCharge + (hero === 'lys' ? (crit ? 2.5 : 1.4) : 1.4));
    this._float(boss.x + (Math.random() - 0.5) * 60, boss.y - (boss.art === 'khan' ? 185 : 155) - Math.random() * 24, String(amt), crit ? '#ffe36e' : (hero === 'lys' ? '#ffb8a4' : '#ffe3b0'), crit ? 25 : 18);
    this._burst(boss.x + (Math.random() - 0.5) * 50, boss.y - 70 - Math.random() * 40, crit ? '#ffe36e' : '#ffe0a3', crit ? 9 : 5, crit ? 230 : 150, { life: 0.35 });
    if (ML.Audio) ML.Audio.play('boss_hit', 55);
    if (boss.hp <= 0) this._killBoss(boss);
  };

  G._killBoss = function (boss) {
    const r = this.run, p = r.player, biome = r.biome;
    if (!boss.alive) return;
    boss.alive = false; boss.hp = 0; boss.deadT = 0.001; boss.attack = null; r.score += 1500 + biome.index * 300;
    r.beacon.lit = true;
    r.enemies.forEach(e => { if (e.dying <= 0) { e.dying = 0.3; this._burst(e.x, e.y - 24, biome.colors.particle, 12, 170); } });
    r.eBullets.length = 0; r.warnings.length = 0; r.zones.length = 0;
    this._ring(boss.x, boss.y - 40, 20, 320, '#ffe08a', 1.0, 14); this._ring(boss.x, boss.y - 40, 10, 190, '#ffffff', 0.6, 6);
    this._burst(boss.x, boss.y - 50, '#ffe08a', 70, 420, { gravity: -30, life: 1.2 }); this._burst(boss.x, boss.y - 50, boss.accent || '#ffb24a', 40, 300, { gravity: 60, life: 1.0 });
    this._shake(20); this._float(boss.x, boss.y - 165, 'ХРАНИТЕЛЬ ПОВЕРЖЕН!', '#ffe08a', 28);
    this._finishRun(true);
  };

  G._finishRun = function (victory) {
    const r = this.run; if (!r || r.finished) return;
    r.finished = true; r.finishVictory = !!victory; r.endT = victory ? 2.2 : 1.6; r.resultSent = false;
    const p = r.player; p.roll = null; p.ult = null; p.iframe = 99; p.isMoving = false;
    this._setInteract(null); this._joyReset(); this.touchHeld.attack = false; this.keys = {}; this.mouseDown = false;
    if (victory) {
      r.beacon.lit = true;
      const b = r.beacon; this._ring(b.x, b.y - 20, 40, 360, '#ffe08a', 1.1, 12); this._burst(b.x, b.y - 60, '#ffe08a', 55, 380, { gravity: -20, life: 1.2 });
      if (ML.Audio) ML.Audio.play('victory', 0);
      const bark = this._pickBark('victory'); if (bark) this._scheduleBark(0.8, bark.who, bark.text);
    } else {
      r.eBullets.length = 0; r.warnings.length = 0; r.zones.length = 0;
      if (ML.Audio) ML.Audio.play('defeat', 0);
    }
    if (this.callbacks.onRunEnd) this.callbacks.onRunEnd(victory);
  };

  G._updateFinish = function (dt) {
    const r = this.run; if (!r) return;
    r.endT -= dt;
    if (r.finishVictory && r.boss && Math.random() < dt * 24) {
      this._burst(r.boss.x + (Math.random() - 0.5) * 220, r.boss.y - 40 - Math.random() * 140, Math.random() < 0.5 ? '#ffe08a' : '#ffb36b', 8, 200, { gravity: -40, life: 0.9 });
    }
    if (r.endT <= 0 && !r.resultSent) {
      r.resultSent = true; this.lastResult = this._buildResult();
      if (this.callbacks.onFinish) this.callbacks.onFinish(this.lastResult);
    }
  };

  G._buildResult = function () {
    const r = this.run, p = r.player, total = Math.max(0.01, r.time);
    return {
      chapterId: r.biome.id, victory: r.finishVictory, time: Math.round(total), score: Math.round(r.score), kills: r.kills,
      coins: r.coins, crystals: r.crystals, chestsOpened: r.chestsOpened,
      secrets: { star: !!r.secrets.star.found, stash: !!r.secrets.stash.found },
      heroDowns: r.heroDowns, switches: r.switches, ultsUsed: r.ultsUsed, emotesUsed: r.emotesUsed, bestCombo: r.bestCombo,
      startHero: r.startHero, heroesUsed: { manul: !!r.heroesUsed.manul, lys: !!r.heroesUsed.lys },
      heroTimeShare: { manul: r.heroTime.manul / total, lys: r.heroTime.lys / total }, bossDefeated: r.finishVictory
    };
  };
})();
