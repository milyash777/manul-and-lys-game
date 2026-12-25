/* MANUL & LYS — паттерны атак пяти боссов */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const G = ML.GameClass.prototype;
  const TAU = Math.PI * 2;

  G._bossBeginAttack = function (b) {
    const d = b.data || (b.data = { i: 0 });
    let seq;
    if (b.art === 'badger') seq = b.phase >= 2 ? ['charge', 'slam', 'rockfall', 'charge', 'slam', 'rockfall'] : ['charge', 'slam', 'slam', 'charge'];
    else if (b.art === 'toad') seq = b.phase >= 2 ? ['spit', 'tp', 'ring', 'rain', 'tp', 'spit', 'ring'] : ['spit', 'tp', 'ring', 'spit', 'tp', 'ring'];
    else if (b.art === 'irbis') seq = b.phase >= 2 ? ['dash3', 'fan', 'blizzard', 'nova', 'dash3', 'fan'] : ['dash3', 'fan', 'dash3', 'nova'];
    else if (b.art === 'khan') seq = b.phase >= 3 ? ['spiral', 'vortex', 'slash', 'meteor', 'slash', 'spiral'] : b.phase === 2 ? ['vortex', 'meteor', 'spiral', 'slash', 'vortex'] : ['slash', 'spiral', 'slash', 'meteor'];
    else seq = b.phase >= 2 ? ['rain', 'dumpl', 'steam', 'rain', 'dumpl'] : ['dumpl', 'steam', 'dumpl', 'rain'];
    const type = seq[d.i % seq.length]; d.i++;
    this._bossStartAttack(b, type);
  };

  G._bossStartAttack = function (b, type) {
    const r = this.run, p = r.player, ar = r.arena;
    switch (type) {
      case 'charge': {
        const ang = Math.atan2(p.y - b.y, p.x - b.x), delay = b.enraged ? 0.52 : 0.64;
        b.attack = { type: 'charge', sub: 'tele', t: delay, count: 0, max: b.enraged ? 3 : 2, angle: ang };
        this._bossTelegraphLine(b.x, b.y, ang, 490, 88, delay, 0, '#ff9a5a');
        if (ML.Audio) ML.Audio.play('telegraph', 130);
        break;
      }
      case 'slam': {
        b.attack = { type: 'slam', sub: 'wait', t: 0.88 };
        this._addWarning({ type: 'circle', x: b.x, y: b.y - 6, r: b.enraged ? 272 : 242, delay: 0.85, damage: b.enraged ? 24 : 20, color: '#ffb35a' });
        if (ML.Audio) ML.Audio.play('telegraph', 130);
        break;
      }
      case 'rockfall': {
        b.attack = { type: 'rockfall', sub: 'rain', t: 0.15, count: 0, max: b.enraged ? 8 : 6 };
        break;
      }
      case 'spit': {
        b.attack = { type: 'spit', sub: 'burst', t: 0.3, count: 0, max: 3 };
        for (let i = 0; i < 2; i++) {
          const a = Math.random() * TAU, dd = 85 + Math.random() * 55;
          const x = Math.max(ar.x - ar.r + 90, Math.min(ar.x + ar.r - 90, p.x + Math.cos(a) * dd)), y = Math.max(ar.y - ar.r + 90, Math.min(ar.y + ar.r - 90, p.y + Math.sin(a) * dd));
          this._addZone({ x, y, r: 94, life: 4.2, damage: 8, tickEvery: 0.8, color: '#8dff6a', kind: 'poison' });
        }
        break;
      }
      case 'ring': {
        b.attack = { type: 'ring', sub: 'burst', t: 0.35, count: 0, max: b.phase >= 2 ? 3 : 2 };
        break;
      }
      case 'rain': {
        if (b.art === 'pelmen') b.attack = { type: 'rain', sub: 'rain', t: 0.1, count: 0, max: b.phase >= 2 ? 10 : 9, dmg: 15, rad: 90, delay: 0.92, spread: 0, color: '#ffd166', randomArena: true };
        else b.attack = { type: 'rain', sub: 'rain', t: 0.1, count: 0, max: 8, dmg: 15, rad: 92, delay: 0.85, spread: 115, color: '#8dff6a' };
        break;
      }
      case 'meteor': {
        b.attack = { type: 'meteor', sub: 'rain', t: 0.1, count: 0, max: 8, dmg: 18, rad: 100, delay: 0.9, spread: 105, color: '#ff9a5a' };
        break;
      }
      case 'blizzard': {
        b.attack = { type: 'blizzard', sub: 'rain', t: 0.1, count: 0, max: 7, dmg: 16, rad: 100, delay: 0.9, spread: 125, color: '#bff3ff' };
        break;
      }
      case 'tp': {
        b.attack = { type: 'tp', sub: 'out', t: 0.3 };
        this._ring(b.x, b.y - 30, 12, 130, '#c084fc', 0.4, 7); this._burst(b.x, b.y - 40, '#c084fc', 24, 220);
        if (ML.Audio) ML.Audio.play('blink', 0);
        break;
      }
      case 'dash3': {
        b.attack = { type: 'dash3', sub: 'aim', t: 0.5, count: 0, max: 3, angle: 0, trailT: 0, hit: false };
        this._bossIrbisAim(b);
        break;
      }
      case 'fan': {
        b.attack = { type: 'fan', sub: 'burst', t: 0.32, count: 0, max: 3 };
        break;
      }
      case 'nova': {
        b.attack = { type: 'nova', sub: 'wait', t: 1.28 };
        const self = this;
        this._addWarning({
          type: 'circle', x: b.x, y: b.y - 6, r: 300, delay: 1.0, damage: 22, color: '#8fe6ff',
          onDone: function () { if (b.alive && self.run.boss === b) { self._bossRingBullets(b, 16, 238, 11, '#bff3ff', 'ice', 0.2); if (ML.Audio) ML.Audio.play('shoot', 80); } }
        });
        if (ML.Audio) ML.Audio.play('telegraph', 130);
        break;
      }
      case 'slash': {
        b.attack = { type: 'slash', sub: 'tele', t: 0.6, count: 0, max: 3, angle: 0 };
        this._bossKhanSlashTele(b);
        break;
      }
      case 'spiral': {
        b.attack = { type: 'spiral', sub: 'burst', t: 0.3, count: 0, max: b.phase >= 3 ? 5 : 4 };
        break;
      }
      case 'vortex': {
        b.x = ar.x; b.y = ar.y - 165;
        b.attack = { type: 'vortex', sub: 'pull', t: 0, count: 0, max: 5, spawnT: 0.25 };
        this._ring(ar.x, ar.y, 30, 210, '#ffb24a', 0.6, 8); this._float(ar.x, ar.y - 230, 'Песчаная воронка!', '#ffcf7a', 22);
        if (ML.Audio) ML.Audio.play('boss_roar', 0);
        break;
      }
      case 'dumpl': {
        b.attack = { type: 'dumpl', sub: 'burst', t: 0.35, count: 0, max: b.phase >= 2 ? 3 : 2 };
        break;
      }
      case 'steam': {
        b.attack = { type: 'steam', sub: 'tele', t: 0.8, count: 0, max: 3 };
        this._bossPelmenSteamTele(b);
        break;
      }
      default: b.attack = { type: 'slam', sub: 'wait', t: 0.9 };
    }
  };

  G._bossRunAttack = function (b, dt) {
    const a = b.attack; if (!a) return;
    const r = this.run, p = r.player, ar = r.arena;
    a.t -= dt;
    switch (a.type) {
      case 'charge': {
        if (a.sub === 'tele') {
          if (a.t <= 0) { a.sub = 'dash'; a.t = b.enraged ? 0.46 : 0.5; a.dvx = Math.cos(a.angle) * (b.enraged ? 880 : 820); a.dvy = Math.sin(a.angle) * (b.enraged ? 880 : 820); a.hit = false; if (ML.Audio) ML.Audio.play('boss_roar', 90); }
        } else if (a.sub === 'dash') {
          b.x += a.dvx * dt; b.y += a.dvy * dt; this._bossClamp(b);
          if (Math.random() < dt * 28) this._burst(b.x + (Math.random() - 0.5) * 80, b.y - 8, '#d9b98a', 2, 130, { life: 0.4, gravity: 30 });
          if (!a.hit && Math.hypot(p.x - b.x, p.y - b.y) < b.r + 28 + p.r * 0.5) { a.hit = true; this._damagePlayer(b.enraged ? 20 : 17, b); }
          if (a.t <= 0) { a.count++; if (a.count < a.max) { a.sub = 'retarget'; a.t = 0.26; } else { a.sub = 'wait'; a.t = 0.22; } }
        } else if (a.sub === 'retarget') {
          if (a.t <= 0) { const delay = b.enraged ? 0.5 : 0.62; a.angle = Math.atan2(p.y - b.y, p.x - b.x); a.sub = 'tele'; a.t = delay; this._bossTelegraphLine(b.x, b.y, a.angle, 490, 88, delay, 0, '#ff9a5a'); if (ML.Audio) ML.Audio.play('telegraph', 120); }
        } else if (a.sub === 'wait' && a.t <= 0) this._bossFinishAttack(b, b.enraged ? 0.72 : 1.0);
        break;
      }
      case 'slam': {
        if (a.sub === 'wait' && a.t <= 0) this._bossFinishAttack(b, 0.95);
        break;
      }
      case 'rockfall': {
        if (a.sub === 'rain') {
          if (a.t <= 0) {
            a.t = 0.2; a.count++;
            const x = Math.max(ar.x - ar.r + 70, Math.min(ar.x + ar.r - 70, p.x + (Math.random() - 0.5) * 100));
            const y = Math.max(ar.y - ar.r + 70, Math.min(ar.y + ar.r - 70, p.y + (Math.random() - 0.5) * 80));
            this._addWarning({ type: 'circle', x, y, r: 94, delay: 0.82, damage: b.enraged ? 18 : 16, color: '#ffb35a' });
            if (a.count >= a.max) { a.sub = 'wait'; a.t = 1.0; }
          }
        } else if (a.t <= 0) this._bossFinishAttack(b, 0.95);
        break;
      }
      case 'spit': {
        if (a.sub === 'burst') {
          if (a.t <= 0) {
            a.count++; this._bossSpread(b, 5, 0.72, b.phase >= 2 ? 315 : 290, 13, '#9dff7a', 'poison');
            if (ML.Audio) ML.Audio.play('shoot', 80);
            if (a.count >= a.max) { a.sub = 'wait'; a.t = 0.5; } else a.t = 0.42;
          }
        } else if (a.t <= 0) this._bossFinishAttack(b, 0.85);
        break;
      }
      case 'ring': {
        if (a.sub === 'burst') {
          if (a.t <= 0) {
            const n = b.phase >= 2 ? 18 : 14;
            this._bossRingBullets(b, n, b.phase >= 2 ? 265 : 245, 12, '#c084fc', 'orb', a.count * 0.23);
            a.count++; if (ML.Audio) ML.Audio.play('shoot', 80);
            if (a.count >= a.max) { a.sub = 'wait'; a.t = 0.55; } else a.t = 0.48;
          }
        } else if (a.t <= 0) this._bossFinishAttack(b, 0.85);
        break;
      }
      case 'rain': case 'meteor': case 'blizzard': {
        if (a.sub === 'rain') {
          if (a.t <= 0) {
            a.t = a.type === 'blizzard' ? 0.16 : 0.17; a.count++;
            let x, y;
            if (a.randomArena) { const ang = Math.random() * TAU, d = Math.sqrt(Math.random()) * (ar.r - 80); x = ar.x + Math.cos(ang) * d; y = ar.y + Math.sin(ang) * d; }
            else { x = Math.max(ar.x - ar.r + 60, Math.min(ar.x + ar.r - 60, p.x + (Math.random() - 0.5) * 2 * a.spread)); y = Math.max(ar.y - ar.r + 60, Math.min(ar.y + ar.r - 60, p.y + (Math.random() - 0.5) * 1.3 * a.spread)); }
            this._addWarning({ type: 'circle', x, y, r: a.rad, delay: a.delay, damage: a.dmg, color: a.color });
            if (a.count >= a.max) { a.sub = 'wait'; a.t = a.delay + 0.25; }
          }
        } else if (a.t <= 0) this._bossFinishAttack(b, 0.92);
        break;
      }
      case 'tp': {
        if (a.sub === 'out') {
          if (a.t <= 0) {
            let tries = 0;
            do { const ang = Math.random() * TAU, dd = 150 + Math.random() * Math.min(230, ar.r * 0.58); b.x = ar.x + Math.cos(ang) * dd; b.y = ar.y + Math.sin(ang) * dd; tries++; } while (Math.hypot(b.x - p.x, b.y - p.y) < 195 && tries < 18);
            this._bossClamp(b);
            this._ring(b.x, b.y - 30, 12, 135, '#c084fc', 0.45, 7); this._burst(b.x, b.y - 40, '#c084fc', 26, 230);
            if (ML.Audio) ML.Audio.play('blink', 0);
            a.sub = 'in'; a.t = 0.38;
          }
        } else if (a.t <= 0) this._bossFinishAttack(b, 0.25);
        break;
      }
      case 'dash3': {
        if (a.sub === 'aim') {
          if (a.t <= 0) { a.sub = 'dash'; a.t = b.phase >= 2 ? 0.27 : 0.31; a.dvx = Math.cos(a.angle) * (b.phase >= 2 ? 1050 : 980); a.dvy = Math.sin(a.angle) * (b.phase >= 2 ? 1050 : 980); a.hit = false; a.trailT = 0; if (ML.Audio) ML.Audio.play('blink', 110); }
        } else if (a.sub === 'dash') {
          b.x += a.dvx * dt; b.y += a.dvy * dt; this._bossClamp(b); a.trailT -= dt;
          if (a.trailT <= 0) { a.trailT = 0.07; this._addZone({ x: b.x, y: b.y - 6, r: 58, life: 2.4, damage: 6, tickEvery: 0.7, color: '#8fe6ff', kind: 'frost' }); }
          if (!a.hit && Math.hypot(p.x - b.x, p.y - b.y) < b.r + 26 + p.r * 0.45) { a.hit = true; this._damagePlayer(19, b); }
          if (a.t <= 0) { a.count++; if (a.count < a.max) { a.sub = 'pause'; a.t = 0.2; } else { a.sub = 'wait'; a.t = 0.36; } }
        } else if (a.sub === 'pause') {
          if (a.t <= 0) this._bossIrbisAim(b);
        } else if (a.sub === 'wait' && a.t <= 0) this._bossFinishAttack(b, 0.82);
        break;
      }
      case 'fan': {
        if (a.sub === 'burst') {
          if (a.t <= 0) {
            a.count++; this._bossSpread(b, b.phase >= 2 ? 7 : 5, 1.0, 340, 12, '#bff3ff', 'ice');
            if (ML.Audio) ML.Audio.play('shoot', 80);
            a.t = 0.34; if (a.count >= a.max) { a.sub = 'wait'; a.t = 0.52; }
          }
        } else if (a.t <= 0) this._bossFinishAttack(b, 0.82);
        break;
      }
      case 'nova': {
        if (a.t <= 0) this._bossFinishAttack(b, 0.92);
        break;
      }
      case 'slash': {
        if (a.sub === 'tele') {
          if (a.t <= 0) { a.count++; if (a.count >= a.max) { a.sub = 'wait'; a.t = 0.5; } else { a.sub = 'gap'; a.t = 0.2; } }
        } else if (a.sub === 'gap') {
          if (a.t <= 0) this._bossKhanSlashTele(b);
        } else if (a.sub === 'wait' && a.t <= 0) this._bossFinishAttack(b, 0.82);
        break;
      }
      case 'spiral': {
        if (a.sub === 'burst') {
          if (a.t <= 0) {
            a.count++; this._bossRingBullets(b, 10, b.phase >= 3 ? 258 : 238, 12, '#ffd166', 'orb', a.count * 0.36 + 0.2);
            if (ML.Audio) ML.Audio.play('shoot', 80);
            a.t = 0.35; if (a.count >= a.max) { a.sub = 'wait'; a.t = 0.62; }
          }
        } else if (a.t <= 0) this._bossFinishAttack(b, 0.85);
        break;
      }
      case 'vortex': {
        if (a.sub === 'pull') {
          const dx = ar.x - p.x, dy = ar.y - p.y, d = Math.hypot(dx, dy) || 1;
          p.x += dx / d * 142 * dt; p.y += dy / d * 142 * dt; this._clampToArena();
          a.spawnT -= dt;
          if (a.spawnT <= 0 && a.count < a.max) {
            a.spawnT = 0.34; a.count++;
            const ang = Math.random() * TAU, rad = 30 + Math.random() * 205;
            this._addWarning({ type: 'circle', x: ar.x + Math.cos(ang) * rad, y: ar.y + Math.sin(ang) * rad, r: 94, delay: 0.8, damage: 17, color: '#ffb24a' });
          }
          if (a.t <= -1.72) { a.sub = 'wait'; a.t = 0.3; }
        } else if (a.t <= 0) this._bossFinishAttack(b, 1.0);
        break;
      }
      case 'dumpl': {
        if (a.sub === 'burst') {
          if (a.t <= 0) {
            a.count++; const n = b.phase >= 2 ? 10 : 8, off = a.count * 0.4;
            for (let i = 0; i < n; i++) { const ang = i / n * TAU + off; this._spawnEnemyBullet(b.x, b.y - 56, ang, 205, 14, '#ffe9b0', 16, 'dumpling', { life: 5.6 }); }
            if (ML.Audio) ML.Audio.play('shoot', 80);
            a.t = 0.46; if (a.count >= a.max) { a.sub = 'wait'; a.t = 0.72; }
          }
        } else if (a.t <= 0) this._bossFinishAttack(b, 0.9);
        break;
      }
      case 'steam': {
        if (a.sub === 'tele') {
          if (a.t <= 0) { a.count++; if (a.count >= a.max) { a.sub = 'wait'; a.t = 0.55; } else { a.sub = 'gap'; a.t = 0.44; } }
        } else if (a.sub === 'gap') {
          if (a.t <= 0) this._bossPelmenSteamTele(b);
        } else if (a.sub === 'wait' && a.t <= 0) this._bossFinishAttack(b, 0.85);
        break;
      }
      default: this._bossFinishAttack(b, 0.8);
    }
  };
})();
