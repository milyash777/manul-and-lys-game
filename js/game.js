/* MANUL & LYS — ядро игрового движка: запуск, ввод, цикл, оркестрация обновления */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const D = ML.DATA, A = ML.Art;

  class Game {
    constructor() {
      this.canvas = null; this.ctx = null; this.active = false; this.paused = false; this.manualPause = false;
      this.run = null; this.callbacks = {}; this.keys = {}; this.pressed = {}; this.mouseDown = false;
      this.touch = false; this.touchHeld = { attack: false }; this.joy = { active: false, id: null, ox: 0, oy: 0, x: 0, y: 0 };
      this.cam = { x: 0, y: 0 }; this.view = { w: 1280, h: 720 }; this.raf = 0; this.lastTs = 0; this._uid = 0; this._eid = 0;
      this.minimapT = 0; this._loop = this._loop.bind(this);
      this._onKeyDown = e => this._keyDown(e); this._onKeyUp = e => this._keyUp(e);
    }

    init(canvas) {
      this.canvas = canvas; this.ctx = canvas.getContext('2d');
      this.resize();
      window.addEventListener('resize', () => this.resize());
      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
      window.addEventListener('blur', () => { this.keys = {}; this.mouseDown = false; this._joyReset(); });
      canvas.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0 && this.active && !this.paused && !this.manualPause) this.mouseDown = true; });
      window.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') this.mouseDown = false; });
      this._bindTouch();
      return this;
    }

    resize() {
      if (!this.canvas) return;
      const rect = this.canvas.getBoundingClientRect();
      const w = Math.max(300, rect.width || window.innerWidth), h = Math.max(300, rect.height || window.innerHeight);
      this.dpr = Math.min(2, window.devicePixelRatio || 1);
      this.canvas.width = Math.round(w * this.dpr); this.canvas.height = Math.round(h * this.dpr);
      this.cssW = w; this.cssH = h;
      const aspect = w / h;
      // На узких экранах показываем больше мира по ширине, чтобы персонажи не были крошечными
      const vw = Math.max(640, 720 * aspect);
      this.view.w = vw; this.view.h = vw / aspect;
      if (this.run) this._clampCam(true);
    }

    _bindTouch() {
      const zone = document.getElementById('joyZone'), knob = document.getElementById('joyKnob');
      if (zone) {
        const setJoy = e => {
          const r = zone.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
          let dx = e.clientX - cx, dy = e.clientY - cy; const max = Math.min(48, r.width * 0.32); const d = Math.hypot(dx, dy);
          if (d > max) { dx = dx / d * max; dy = dy / d * max; }
          this.joy.x = dx / max; this.joy.y = dy / max;
          if (knob) knob.style.transform = `translate(${dx}px, ${dy}px)`;
        };
        zone.addEventListener('pointerdown', e => { if (!this.active) return; e.preventDefault(); this.joy.active = true; this.joy.id = e.pointerId; try { zone.setPointerCapture(e.pointerId); } catch (_) {} setJoy(e); });
        zone.addEventListener('pointermove', e => { if (this.joy.active && e.pointerId === this.joy.id) { e.preventDefault(); setJoy(e); } });
        const end = e => { if (this.joy.id === e.pointerId) this._joyReset(); };
        zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
      }
      document.querySelectorAll('[data-touch-action]').forEach(btn => {
        const act = btn.dataset.touchAction;
        btn.addEventListener('pointerdown', e => {
          if (!this.active) return; e.preventDefault(); e.stopPropagation();
          if (act === 'attack') { this.touchHeld.attack = true; this.pressed.attack = true; } else this.pressed[act] = true;
          btn.classList.add('is-down');
          try { btn.setPointerCapture(e.pointerId); } catch (_) {}
        });
        const up = e => { if (act === 'attack') this.touchHeld.attack = false; btn.classList.remove('is-down'); };
        btn.addEventListener('pointerup', up); btn.addEventListener('pointercancel', up); btn.addEventListener('lostpointercapture', up);
      });
    }
    _joyReset() { this.joy.active = false; this.joy.id = null; this.joy.x = 0; this.joy.y = 0; const k = document.getElementById('joyKnob'); if (k) k.style.transform = 'translate(0px, 0px)'; }
    setTouch(on) { this.touch = !!on; }

    _keyDown(e) {
      if (!this.active || this.paused || this.manualPause) return;
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      this.keys[e.code] = true;
      if (e.repeat) return;
      if (e.code === 'KeyE' || e.code === 'KeyK') this.pressed.skill = true;
      else if (e.code === 'KeyR' || e.code === 'KeyL') this.pressed.ult = true;
      else if (e.code === 'KeyQ' || e.code === 'Tab') this.pressed.switch = true;
      else if (e.code === 'KeyF') this.pressed.interact = true;
      else if (e.code === 'KeyC') this.pressed.emote = true;
    }
    _keyUp(e) { this.keys[e.code] = false; }

    /* ─────────────── Запуск и сборка похода ─────────────── */
    start(chapterId, heroId) {
      const biome = D.BIOME_BY_ID[chapterId] || D.BIOMES[0];
      heroId = heroId === 'lys' ? 'lys' : 'manul';
      this._buildRun(biome, heroId);
      this.active = true; this.paused = false; this.manualPause = false; this.lastTs = 0;
      cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(this._loop);
      if (ML.Audio) ML.Audio.playMusic('battle');
      const startBark = this._pickBark('start');
      if (startBark) this._sayBark(startBark.who, startBark.text, 1.0);
    }
    stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.active = false; this.paused = false; this.manualPause = false; this._joyReset(); this.touchHeld.attack = false; this.run = null; }
    pause() { if (this.active) { this.paused = true; this.keys = {}; this.mouseDown = false; this.touchHeld.attack = false; this._joyReset(); } }
    resume() { if (this.active) { this.paused = false; this.lastTs = 0; } }
    setManualPause(v) { this.manualPause = !!v; this.keys = {}; this.mouseDown = false; this.touchHeld.attack = false; this._joyReset(); if (!v) this.lastTs = 0; }

    _newPlayer(heroId) {
      const start = this.run.layout.start;
      return {
        x: start.x, y: start.y, r: 22, hero: heroId, facing: { x: 0.6, y: -0.8 },
        attackCd: 0, attackAnim: 0, iframe: 1.4, ultCharge: 35, skillCd: 0, switchCd: 0, emoteCd: 0,
        roll: null, ult: null, isMoving: false, movingT: 0, dustT: 0, attackShot: 0, lastAimAngle: -Math.PI / 2,
        units: {
          manul: { hp: D.HEROES.manul.hp, maxHp: D.HEROES.manul.hp, downed: false, reviveT: 0, hitFlash: 0 },
          lys: { hp: D.HEROES.lys.hp, maxHp: D.HEROES.lys.hp, downed: false, reviveT: 0, hitFlash: 0 }
        }
      };
    }

    _buildRun(biome, heroId) {
      const layout = A.makeLayout(biome);
      const ground = document.createElement('canvas'); A.drawGround(ground, biome, layout);
      const obstacles = A.generateObstacles(biome, layout, undefined);
      // Секретные ниши: проходимый барьер + два камня по бокам
      Object.keys(layout.barriers).forEach(key => {
        const gate = layout.barriers[key], secret = key === 'star' ? layout.star : layout.stash;
        const tx = 1200 - gate.x, ty = 800 - gate.y, len = Math.hypot(tx, ty) || 1, ux = tx / len, uy = ty / len, px = -uy, py = ux;
        [1, -1].forEach(side => {
          obstacles.push({ x: Math.round(gate.x + px * 78 * side + ux * 14), y: Math.round(gate.y + py * 78 * side + uy * 14), kind: biome.obstacles[0], r: 30, scale: 1.2, seed: 100 + this._uid++, block: true, breakable: false, biomeId: biome.id });
        });
        const b = A.makeBarrier(biome, gate.x, gate.y, key); b.uid = ++this._uid; obstacles.push(b);
        b.secretX = secret.x; b.secretY = secret.y;
      });
      obstacles.forEach(o => { if (o.uid == null) o.uid = ++this._uid; });
      this._uid = 0; this._eid = 0; this._barkId = 0;
      const run = this.run = {
        biome, layout, ground, obstacles,
        camps: layout.camps.map((c, i) => ({ id: i, x: c.x, y: c.y, r: 195, name: biome.campNames[i], lit: false, active: false, wave: 0, pending: [], spawnT: 0, litT: 0 })),
        shrines: layout.shrines.map((s, i) => ({ id: i, x: s.x, y: s.y, r: 150, taken: false, active: false, guardsSpawned: false, guardsCleared: false, pickupSpawned: false })),
        chests: layout.chests.map((c, i) => ({ id: i, x: c.x, y: c.y, golden: !!c.golden, opened: false, animT: 0 })),
        secrets: {
          star: { x: layout.star.x, y: layout.star.y, found: false },
          stash: { x: layout.stash.x, y: layout.stash.y, found: false }
        },
        beacon: { x: layout.beacon.x, y: layout.beacon.y, lit: false, ready: false, triggered: false, t: 0 },
        arena: null, boss: null,
        enemies: [], projectiles: [], eBullets: [], pickups: [], particles: [], effects: [], warnings: [], zones: [], texts: [], decals: [],
        player: null, t: 0, time: 0, score: 0, kills: 0, coins: 0, crystals: 0, chestsOpened: 0, campsLit: 0, fragments: 0,
        heroDowns: 0, switches: 0, ultsUsed: 0, skillsUsed: 0, emotesUsed: 0, bestCombo: 0, combo: 0, comboTimer: 0,
        startHero: heroId, heroesUsed: { manul: false, lys: false }, heroTime: { manul: 0, lys: 0 },
        nearInteract: null, lastInteractKey: '', lastBarkT: -10, barkCooldown: 0, pendingBarks: [],
        idleBarkAt: 14 + Math.random() * 8, lastIdleIdx: -1, barks: {}, secretRevealed: { star: false, stash: false },
        finished: false, finishVictory: false, endT: 0, resultSent: false, playerDown: false,
        shakeMag: 0, shakeT: 0, introT: 0, startedAt: performance.now(), firstSwitchDone: false, lowBarkDone: false
      };
      run.player = this._newPlayer(heroId);
      run.heroesUsed[heroId] = true;
      this.cam.x = layout.start.x - this.view.w / 2; this.cam.y = layout.start.y - this.view.h / 2; this._clampCam(true);
      this.pressed = {}; this.keys = {}; this.touchHeld.attack = false; this._joyReset();
      this._spawnEffect('spawn', run.player.x, run.player.y - 30, { color: '#ffd166', item: ML.Storage.state.equipped.spawn });
      this._burst(run.player.x, run.player.y - 30, '#ffe2a6', 26, 180);
      if (this.callbacks.onRunStart) this.callbacks.onRunStart(biome, run);
    }

    /* ─────────────── Главный цикл ─────────────── */
    _loop(ts) {
      if (!this.active) return;
      if (!this.lastTs) this.lastTs = ts;
      let dt = (ts - this.lastTs) / 1000; this.lastTs = ts;
      if (dt > 0.05) dt = 0.05; if (dt < 0) dt = 0;
      if (!this.paused && !this.manualPause) this._update(dt);
      if (this.run) this._render();
      this.raf = requestAnimationFrame(this._loop);
    }

    _update(dt) {
      const r = this.run; if (!r) return;
      if (r.finished) { this._updateFinish(dt); this._updateFx(dt); this._updateCamera(dt); return; }
      r.t += dt; r.time += dt;
      if (r.introT > 0) r.introT -= dt;
      r.barkCooldown = Math.max(0, r.barkCooldown - dt);
      const p = r.player, u = p.units[p.hero];
      p.attackCd = Math.max(0, p.attackCd - dt); p.attackAnim = Math.max(0, p.attackAnim - dt);
      p.iframe = Math.max(0, p.iframe - dt); p.skillCd = Math.max(0, p.skillCd - dt); p.switchCd = Math.max(0, p.switchCd - dt); p.emoteCd = Math.max(0, p.emoteCd - dt);
      p.ultCharge = Math.min(100, p.ultCharge + dt * 1.15);
      r.heroTime[p.hero] += dt;
      Object.keys(p.units).forEach(h => {
        const un = p.units[h]; un.hitFlash = Math.max(0, un.hitFlash - dt);
        if (un.downed && un.reviveT > 0 && !p.units[h === 'manul' ? 'lys' : 'manul'].downed) {
          un.reviveT -= dt;
          if (un.reviveT <= 0) this._reviveHero(h);
        }
      });
      if (r.comboTimer > 0) { r.comboTimer -= dt; if (r.comboTimer <= 0) r.combo = 0; }
      this._processPendingBarks();
      this._handleActions(dt);
      this._updatePlayerMove(dt);
      this._updateCamps(dt);
      this._updateShrines(dt);
      if (this._updateBoss) this._updateBoss(dt);
      this._updateEnemies(dt);
      this._updateProjectiles(dt);
      this._updateHazards(dt);
      this._updatePickups(dt);
      this._updateInteract();
      this._updateBarks(dt);
      this._updateFx(dt);
      this._updateCamera(dt);
      this.pressed = {};
    }

    _reviveHero(hero) {
      const r = this.run, p = r.player, un = p.units[hero]; if (!un.downed) return;
      un.downed = false; un.reviveT = 0; un.hp = Math.round(un.maxHp * 0.45);
      this._ring(p.x, p.y - 26, 10, 120, D.HEROES[hero].color, 0.5); this._burst(p.x, p.y - 30, D.HEROES[hero].color, 18, 200);
      this._float(p.x, p.y - 96, D.HEROES[hero].name + ' снова в строю!', '#9bffb0', 17);
      if (ML.Audio) ML.Audio.play('heart', 120);
      if (this.callbacks.onRevive) this.callbacks.onRevive(hero);
    }

    /* ─────────────── Вспомогательные геометрии ─────────────── */
    _segDist(px, py, x1, y1, x2, y2) {
      const dx = x2 - x1, dy = y2 - y1; const l2 = dx * dx + dy * dy || 1;
      let t = ((px - x1) * dx + (py - y1) * dy) / l2; t = Math.max(0, Math.min(1, t));
      return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
    }
    _collides(x, y, rad, ignoreBreakable) {
      const r = this.run, W = A.WORLD.w, H = A.WORLD.h;
      if (x < 28 + rad || y < 36 + rad || x > W - 28 - rad || y > H - 28 - rad) return true;
      for (let i = 0; i < r.obstacles.length; i++) {
        const o = r.obstacles[i]; if (o.removed || !o.block || (ignoreBreakable && o.breakable)) continue;
        const rr2 = o.r * 0.88 + rad; if (rr2 <= 0) continue;
        const dx = x - o.x, dy = y - (o.y - 6); if (dx * dx + dy * dy < rr2 * rr2) return true;
      }
      return false;
    }
    _tryMove(ent, dx, dy, rad) {
      let moved = false;
      const nx = ent.x + dx, ny = ent.y + dy;
      if (!this._collides(nx, ent.y, rad)) { ent.x = nx; moved = true; }
      if (!this._collides(ent.x, ny, rad)) { ent.y = ny; moved = true; }
      return moved;
    }
    _clampCam(instant) {
      const r = this.run, v = this.view, W = A.WORLD.w, H = A.WORLD.h;
      let tx = r.player.x - v.w / 2, ty = r.player.y - v.h / 2;
      // В высоких портретных окнах мир чуть выше центра: нижний запас уходит под сенсорные кнопки
      const padY = v.h > 1000 ? Math.min(320, (v.h - 900) * 0.65) : 0;
      tx = v.w >= W ? (W - v.w) / 2 : Math.max(0, Math.min(W - v.w, tx));
      ty = v.h >= H ? (H - v.h) / 2 : Math.max(0, Math.min(H - v.h + padY, ty));
      if (instant) { this.cam.x = tx; this.cam.y = ty; }
      else { const k = 0.12; this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - this.cam.y) * k; }
    }
    _updateCamera() { this._clampCam(false); }

    _getMoveInput() {
      const k = this.keys; let x = 0, y = 0;
      if (k.KeyA || k.ArrowLeft) x -= 1; if (k.KeyD || k.ArrowRight) x += 1;
      if (k.KeyW || k.ArrowUp) y -= 1; if (k.KeyS || k.ArrowDown) y += 1;
      x += this.joy.x; y += this.joy.y;
      const len = Math.hypot(x, y); if (len > 1) { x /= len; y /= len; }
      if (len < 0.08) { x = 0; y = 0; }
      return { x, y, len: Math.min(1, len) };
    }
  }

  ML.Game = new Game();
  ML.GameClass = Game;
})();
