/* MANUL & LYS — игровой HUD, реплики, пауза, мини-игра «Замок хитрости», итоги похода */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const D = ML.DATA, S = ML.Storage, A = ML.Art, UI = ML.UI, Game = ML.Game;
  const esc = UI.esc, fmt = UI.fmt;
  const $ = UI.$;

  /* ─────────────── HUD ─────────────── */
  UI.buildGameHud = function () {
    const hud = $('gameHud'); if (!hud) return;
    const portrait = (id, av) => `<div class="hud-hero" id="hudHero${id}"><div class="hud-portrait">${UI.avatarHTML(av, 'frame_default', 'avatar-hud')}</div><div class="hud-hero-info"><div class="hud-hero-name">${D.HEROES[id.toLowerCase()].name}<span>${id === 'Manul' ? 'Танк' : 'Стрелок'}</span></div><div class="hud-hpbar"><i id="hp${id}"></i></div><div class="hud-hp-tx" id="hpTx${id}">0 / 0</div></div><div class="hud-down hidden" id="down${id}">⏳ 14с</div></div>`;
    hud.innerHTML = `
      <div class="hurt-vignette" id="hurtVignette"></div>
      <div class="hud-top">
        <div class="hud-heroes">${portrait('Manul', 'avatar_manul')}${portrait('Lys', 'avatar_lys')}</div>
        <div class="hud-objective"><div class="hud-chapter" id="hudChapter">Глава</div><div class="hud-goals"><span id="hudCamps">🔥 0/3</span><span id="hudFrags">✦ 0/3</span><span id="hudSecrets">★ 0/2</span></div></div>
        <div class="hud-right">
          <div class="hud-res"><span>🪙 <b id="hudCoins">0</b></span><span>💎 <b id="hudCrystals">0</b></span><span>⏱ <b id="hudTime">0:00</b></span></div>
          <canvas id="minimap" width="320" height="214" aria-label="Миникарта"></canvas>
          <div class="hud-buttons"><button class="hud-btn" type="button" data-action="hud-emote" aria-label="Показать эмоцию">☺</button><button class="hud-btn" type="button" data-action="pause-game" aria-label="Пауза">Ⅱ</button></div>
        </div>
      </div>
      <div class="boss-bar-wrap hidden" id="bossBarWrap"><div class="boss-head"><span id="bossName"></span><small id="bossTitle"></small><b id="bossHpText"></b></div><div class="boss-bar"><i id="bossBarFill"></i></div></div>
      <div class="hud-combo hidden" id="hudCombo"><b id="hudComboX">×2</b><span>серия</span></div>
      <div class="ability-bar" id="abilityBar">
        <div class="ab ab-attack"><kbd>Пробел</kbd><span>Атака</span></div>
        <div class="ab ab-skill" id="abSkill"><kbd>E</kbd><b id="abSkillName">Способность</b><i id="abSkillCd"></i></div>
        <div class="ab ab-ult" id="abUlt"><kbd>R</kbd><b id="abUltName">Суперудар</b><i id="abUltFill"></i><span id="abUltPct">35%</span></div>
        <div class="ab ab-switch" id="abSwitch"><kbd>Q</kbd><b id="abSwitchName">Сменить героя</b></div>
      </div>
      <div class="hud-hints">WASD — движение · Пробел — атака · E — способность · R — суперудар · Q — смена героя · F — действие · C — эмоция · Esc — пауза</div>
      <div class="bark-bubble hidden" id="barkBubble"><div class="bark-who" id="barkWho"></div><div class="bark-text" id="barkText"></div></div>
      <div class="interact-prompt hidden" id="interactPrompt"><kbd>F</kbd><span id="interactLabel"></span></div>
      <div class="skill-toast" id="skillToast"></div>`;
    UI.hudCache = {}; UI.barks = []; UI.barkBusy = false; UI.interactData = null;
    UI.paintHudPortraits(hud);
  };
  UI.paintHudPortraits = function (root) {
    (root || document).querySelectorAll('#gameHud canvas[data-avatar]').forEach(cv => A.paintAvatar(cv, cv.dataset.avatar, cv.dataset.frame || 'frame_default'));
  };

  UI.prepareRunHud = function (biome, run) {
    UI.closeModal('silent'); UI.closeResults(true);
    document.body.classList.add('playing'); document.body.classList.remove('run-ended', 'results-open');
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    if (UI.menuScene) UI.menuScene.stop();
    UI.clearBarks(); UI.setInteract(null);
    const bi = $('bossIntro'); if (bi) bi.className = 'boss-intro hidden';
    if (UI.bossIntroTimer) clearTimeout(UI.bossIntroTimer);
    if (!UI.barks) UI.barks = [];
    UI.buildGameHud();
    const hud = $('gameHud'); if (hud) hud.classList.remove('dimmed');
    const ch = $('hudChapter'); if (ch) ch.textContent = biome.chapter + ' · ' + biome.name;
    UI.hudCache = {};
  };

  UI.updateHud = function (game, t) {
    const r = game.run; if (!r || !$('hudCoins')) return;
    const p = r.player, C = UI.hudCache || (UI.hudCache = {});
    const set = (id, val, prop) => { const k = id + (prop || ''); if (C[k] === val) return; C[k] = val; const el = $(id); if (el) { if (prop === 'text') el.textContent = val; else if (prop === 'width') el.style.width = val; else if (prop === 'class') el.className = val; else if (prop === 'html') el.innerHTML = val; } };
    set('hudCoins', UI.fmt(Math.round(r.coins)), 'text'); set('hudCrystals', UI.fmt(Math.round(r.crystals)), 'text');
    const sec = Math.floor(r.time); set('hudTime', Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'), 'text');
    ['manul', 'lys'].forEach(h => {
      const id = h === 'manul' ? 'Manul' : 'Lys', u = p.units[h], pct = Math.max(0, Math.min(100, u.hp / u.maxHp * 100));
      set('hp' + id, Math.round(pct) + '%', 'width'); set('hpTx' + id, Math.max(0, Math.ceil(u.hp)) + ' / ' + u.maxHp, 'text');
      const card = $('hudHero' + id); if (card) { const cls = 'hud-hero' + (p.hero === h ? ' active' : '') + (u.downed ? ' downed' : '') + (pct < 30 ? ' low' : ''); if (C['cls' + id] !== cls) { C['cls' + id] = cls; card.className = cls; } }
      const dn = $('down' + id); if (dn) { const txt = u.downed ? '⏳ ' + Math.ceil(Math.max(0, u.reviveT)) + 'с' : ''; if (C['dn' + id] !== txt) { C['dn' + id] = txt; dn.textContent = txt; dn.classList.toggle('hidden', !u.downed); } }
    });
    set('hudCamps', '🔥 ' + r.campsLit + '/3', 'text'); set('hudFrags', '✦ ' + r.fragments + '/3', 'text');
    set('hudSecrets', '★ ' + ((r.secrets.star.found ? 1 : 0) + (r.secrets.stash.found ? 1 : 0)) + '/2', 'text');
    const combo = r.combo >= 2 ? Math.min(9, r.combo) : 0;
    if (C.combo !== combo) { C.combo = combo; const cEl = $('hudCombo'); if (cEl) { cEl.classList.toggle('hidden', combo < 2); if (combo >= 2) { $('hudComboX').textContent = '×' + combo; cEl.classList.remove('pop'); void cEl.offsetWidth; cEl.classList.add('pop'); } } }
    const def = D.HEROES[p.hero], other = p.hero === 'manul' ? 'lys' : 'manul';
    set('abSkillName', def.skill.name, 'text'); set('abUltName', def.ult.name, 'text');
    const cd = p.skillCd > 0 ? p.skillCd.toFixed(1) : '';
    if (C.skillCd !== cd) { C.skillCd = cd; const el = $('abSkillCd'); if (el) el.textContent = cd; const ab = $('abSkill'); if (ab) ab.classList.toggle('cooling', p.skillCd > 0); }
    const ult = Math.floor(p.ultCharge);
    if (C.ult !== ult) { C.ult = ult; const fill = $('abUltFill'); if (fill) fill.style.width = Math.min(100, p.ultCharge) + '%'; const pctEl = $('abUltPct'); if (pctEl) pctEl.textContent = p.ultCharge >= 100 ? 'ГОТОВ!' : ult + '%'; const ab = $('abUlt'); if (ab) ab.classList.toggle('ready', p.ultCharge >= 100); }
    const swTxt = D.HEROES[other].name + (p.units[other].downed ? ' (пал)' : p.switchCd > 0 ? ' · ' + p.switchCd.toFixed(1) + 'с' : '');
    if (C.sw !== swTxt) { C.sw = swTxt; const el = $('abSwitchName'); if (el) el.textContent = 'Сменить: ' + swTxt; const ab = $('abSwitch'); if (ab) ab.classList.toggle('cooling', p.switchCd > 0 || p.units[other].downed); }
    const boss = r.boss;
    if (boss && boss.alive) {
      set('bossBarWrap', 'boss-bar-wrap', 'class');
      set('bossName', boss.name, 'text'); set('bossTitle', boss.title + (boss.state === 'intro' ? ' · появление' : ''), 'text');
      const pct = Math.max(0, boss.hp / boss.maxHp * 100); set('bossBarFill', pct.toFixed(1) + '%', 'width');
      set('bossHpText', Math.ceil(boss.hp) + ' / ' + boss.maxHp, 'text');
      const wrap = $('bossBarWrap'); if (wrap) { const cls = 'boss-bar-wrap' + (boss.enraged ? ' enraged' : '') + (boss.phase >= 2 ? ' phase2' : ''); if (C.bossCls !== cls) { C.bossCls = cls; wrap.className = cls; } }
    } else if (boss && !boss.alive) { set('bossBarWrap', 'boss-bar-wrap hidden', 'class'); }
    // отображение кнопки взаимодействия на тач-экране
    if (UI.interactData !== C.interact) { C.interact = UI.interactData; const btn = $('btnInteract'); if (btn) btn.classList.toggle('hidden', !UI.interactData); }
  };

  UI.setInteract = function (data) {
    UI.interactData = data || null;
    const pr = $('interactPrompt'), lb = $('interactLabel'), btn = $('btnInteract');
    if (pr && lb) { if (data) { lb.textContent = data.label; pr.classList.remove('hidden'); } else pr.classList.add('hidden'); }
    if (btn) btn.classList.toggle('hidden', !data);
    if (UI.hudCache) UI.hudCache.interact = UI.interactData;
  };
  UI.hurtFlash = function () { const v = $('hurtVignette'); if (!v) return; v.classList.remove('flash'); void v.offsetWidth; v.classList.add('flash'); };
  UI.skillToast = function (text) { const el = $('skillToast'); if (!el) return; el.textContent = text; el.classList.add('show'); clearTimeout(UI._skillToastT); UI._skillToastT = setTimeout(() => el.classList.remove('show'), 2300); };

  /* ─────────────── Реплики ─────────────── */
  UI.enqueueBark = function (who, text, urgent) {
    if (!UI.barks) UI.barks = [];
    const item = { who: who || 'manul', text: String(text || '') };
    if (urgent) UI.barks.unshift(item); else UI.barks.push(item);
    if (UI.barks.length > 5) UI.barks.splice(0, UI.barks.length - 5);
    UI.pumpBark();
  };
  UI.clearBarks = function () {
    UI.barks = []; UI.barkBusy = false; clearTimeout(UI._barkT1); clearTimeout(UI._barkT2);
    const b = $('barkBubble'); if (b) b.className = 'bark-bubble hidden';
  };
  UI.pumpBark = function () {
    if (UI.barkBusy || !UI.barks || !UI.barks.length) return;
    if (!Game.active || Game.paused || Game.manualPause || !document.body.classList.contains('playing') || document.body.classList.contains('results-open')) return;
    const b = $('barkBubble'); if (!b) return;
    const item = UI.barks.shift(); UI.barkBusy = true;
    const colors = { manul: '#ffbf69', lys: '#ff8b78', khan: '#ffb24a', badger: '#d9b98a', toad: '#a6e88f', irbis: '#9ddcff', pelmen: '#ffe9b0' };
    b.style.setProperty('--sc', colors[item.who] || '#ffd166');
    $('barkWho').textContent = D.SPEAKER_NAMES[item.who] || 'Голос Степи';
    $('barkText').textContent = item.text;
    b.className = 'bark-bubble'; void b.offsetWidth; b.classList.add('in');
    const dur = Math.min(5600, 2100 + item.text.length * 42);
    clearTimeout(UI._barkT1); clearTimeout(UI._barkT2);
    UI._barkT1 = setTimeout(() => { b.classList.remove('in'); b.classList.add('out'); UI._barkT2 = setTimeout(() => { UI.barkBusy = false; b.className = 'bark-bubble hidden'; UI.pumpBark(); }, 280); }, dur);
  };

  /* ─────────────── Появление босса ─────────────── */
  UI.showBossIntro = function (info) {
    const el = $('bossIntro'); if (!el) return;
    el.style.setProperty('--bc', info.color || '#ffd166');
    el.innerHTML = `<div class="boss-intro-bars"><i></i><i></i></div><div class="boss-intro-inner"><span class="boss-intro-eyebrow">Хранитель Огня</span><h2>${esc(info.name)}</h2><p class="boss-intro-title">${esc(info.title)}</p><blockquote>«${esc(info.quote)}»</blockquote></div>`;
    el.className = 'boss-intro show'; void el.offsetWidth; el.classList.add('in');
    clearTimeout(UI.bossIntroTimer); UI.bossIntroTimer = setTimeout(() => { el.classList.remove('in'); el.classList.add('out'); setTimeout(() => { if (el.classList.contains('out')) el.className = 'boss-intro hidden'; }, 500); }, 2700);
  };

  /* ─────────────── Пауза ─────────────── */
  UI.pauseGame = function () {
    if (!Game.active || Game.paused || Game.manualPause || UI.pauseOpen) return;
    Game.pause(); UI.pauseOpen = true; UI.clearBarks(); UI.setInteract(null);
    const s = S.state.settings, toggle = (k, l) => `<label class="set-row"><span><b>${l}</b></span><span class="switch"><input type="checkbox" data-setting="${k}" ${s[k] ? 'checked' : ''}><i></i></span></label>`;
    UI.openModal(`<div class="modal-head"><span class="modal-eyebrow">Передышка у костра</span><h3>Пауза</h3></div>
      <p class="modal-text">Манул уже прилёг. Лыс делает вид, что просто проверяет когти. Поход ждёт.</p>
      <div class="pause-stats"><span>Время: <b>${Math.floor((Game.run ? Game.run.time : 0) / 60)}:${String(Math.floor((Game.run ? Game.run.time : 0) % 60)).padStart(2, '0')}</b></span><span>Очки: <b>${fmt(Game.run ? Game.run.score : 0)}</b></span></div>
      <div class="pause-quick">${toggle('music', 'Музыка')}${toggle('sfx', 'Звуки')}${toggle('shake', 'Тряска камеры')}${toggle('particles', 'Частицы')}</div>
      <div class="modal-actions col"><button class="btn btn-primary btn-lg" type="button" data-action="resume-game" data-autofocus>▶ Продолжить</button>
      <div class="row-2"><button class="btn btn-soft" type="button" data-action="restart-run">↻ Заново</button><button class="btn btn-ghost" type="button" data-action="exit-run">🚪 Выйти на карту</button></div></div>`,
      { dismissible: false, panelClass: 'modal-pause' });
  };
  UI.resumeGame = function () { UI.pauseOpen = false; UI.closeModal('silent'); Game.resume(); UI.setInteract(UI.interactData); UI.pumpBark(); };
  UI.restartRun = function () {
    const cfg = UI.lastRunCfg; UI.pauseOpen = false; UI.closeModal('silent');
    if (!cfg) return; Game.start(cfg.chapterId, cfg.heroId);
  };
  UI.exitRunToMap = function () {
    UI.pauseOpen = false; UI.closeModal('silent'); Game.stop(); UI.clearBarks(); UI.setInteract(null);
    document.body.classList.remove('playing', 'results-open', 'run-ended');
    UI.showScreen('adventure');
  };

  /* ─────────────── Мини-игра «Замок хитрости» ─────────────── */
  UI.openLockpick = function (chest, cb) {
    let hits = 0, misses = 0, angle = -Math.PI / 2, speed = 2.1, zone = 0.6, half = 0.36, resolving = false, finished = false, raf = 0, last = 0;
    const html = `<div class="lockpick">
      <div class="modal-head"><span class="modal-eyebrow">Золотой сундук · мини-игра</span><h3>Замок хитрости</h3></div>
      <p class="modal-text">Нажми <b>«Замок!»</b> или <b>Пробел</b>, когда золотая стрелка окажется в зелёной зоне. Три точных щелчка — и сундук открыт!</p>
      <div class="lockpick-stage"><canvas id="lockpickCanvas" width="720" height="360" aria-label="Шкала замка"></canvas></div>
      <div class="lockpick-dots" id="lockDots">${[0, 1, 2].map(() => '<i></i>').join('')}<span id="lockMiss">Промахи: 0</span></div>
      <div class="modal-actions"><button class="btn btn-ghost" type="button" data-lock-skip>Отказаться</button><button class="btn btn-primary btn-lg" type="button" data-lock-try data-autofocus>🔓 Замок!</button></div>
    </div>`;
    const cleanup = () => { cancelAnimationFrame(raf); window.removeEventListener('keydown', keyHandler, true); };
    const finish = ok => {
      if (finished) return; finished = true; cleanup(); UI.closeModal('silent');
      if (ML.Audio && ok) ML.Audio.play('lock_ok', 0);
      cb(ok); if (ok) UI.toast('Замок поддался!', 'success', '🔓');
    };
    const tryLock = () => {
      if (finished || resolving || !$('lockpickCanvas')) return;
      const diff = Math.atan2(Math.sin(angle - zone), Math.cos(angle - zone));
      if (Math.abs(diff) <= half) {
        hits++; if (ML.Audio) ML.Audio.play('lock_ok', 0);
        const dots = document.querySelectorAll('#lockDots i'); if (dots[hits - 1]) dots[hits - 1].classList.add('on');
        half = Math.max(0.25, half - 0.04); speed += 0.38; zone = angle + 1.9 + Math.random() * 1.5;
        if (hits >= 3) { resolving = true; setTimeout(() => finish(true), 380); }
      } else {
        misses++; if (ML.Audio) ML.Audio.play('lock_fail', 0);
        const m = $('lockMiss'); if (m) m.textContent = 'Промахи: ' + misses;
        const st = document.querySelector('.lockpick-stage'); if (st) { st.classList.remove('shake'); void st.offsetWidth; st.classList.add('shake'); }
      }
    };
    const keyHandler = e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); e.stopPropagation(); tryLock(); } };
    UI.openModal(html, { panelClass: 'modal-lockpick', className: 'modal-lock-backdrop', dismissible: true, noFocus: true, onClose: () => { if (!finished) { finished = true; cleanup(); cb(false); } } });
    document.querySelector('[data-lock-try]').addEventListener('click', tryLock);
    document.querySelector('[data-lock-skip]').addEventListener('click', () => { if (finished) return; finished = true; cleanup(); UI.closeModal('silent'); cb(false); });
    window.addEventListener('keydown', keyHandler, true);
    const cv = $('lockpickCanvas'), ctx = cv.getContext('2d');
    const loop = now => {
      if (finished || !$('lockpickCanvas')) return;
      if (!last) last = now; const dt = Math.min(0.05, (now - last) / 1000); last = now; angle += speed * dt;
      const W = 360, H = 180, cx = 180, cy = 92, R = 60;
      ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, W, H);
      const bg = ctx.createRadialGradient(cx, cy, 8, cx, cy, 150); bg.addColorStop(0, 'rgba(255,210,120,.14)'); bg.addColorStop(1, 'rgba(10,14,26,0)'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      // циферблат
      ctx.fillStyle = '#141b2e'; ctx.beginPath(); ctx.arc(cx, cy, R + 15, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(255,220,150,.35)'; ctx.lineWidth = 3; ctx.stroke();
      ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (R + 2), cy + Math.sin(a) * (R + 2)); ctx.lineTo(cx + Math.cos(a) * (R + 9), cy + Math.sin(a) * (R + 9)); ctx.stroke(); } ctx.restore();
      // зелёная зона
      ctx.save(); ctx.shadowColor = '#7dffb0'; ctx.shadowBlur = 14; ctx.strokeStyle = '#7dffb0'; ctx.lineWidth = 15; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(cx, cy, R - 8, zone - half, zone + half); ctx.stroke(); ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.6; [-half, half].forEach(o => { const a = zone + o; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (R - 18), cy + Math.sin(a) * (R - 18)); ctx.lineTo(cx + Math.cos(a) * (R + 2), cy + Math.sin(a) * (R + 2)); ctx.stroke(); });
      // стрелка
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle); ctx.shadowColor = '#ffd166'; ctx.shadowBlur = 14; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(R + 4, 0); ctx.stroke(); ctx.fillStyle = '#ffe9a6'; ctx.beginPath(); ctx.arc(R + 4, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      // центр
      ctx.fillStyle = '#ffcf5a'; ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#8a5a1c'; ctx.beginPath(); ctx.arc(cx, cy, 5.5, 0, Math.PI * 2); ctx.fill();
      // подписи
      ctx.fillStyle = 'rgba(255,244,223,.66)'; ctx.font = '600 11px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('ВЫБЕРИ МОМЕНТ', cx, 170);
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(120 + i * 15 + 75, 16, 4.6, 0, Math.PI * 2); ctx.fillStyle = i < hits ? '#7dffb0' : 'rgba(255,255,255,.2)'; ctx.fill(); }
      // прицел-подсказка на циферблате
      const a = angle; ctx.fillStyle = 'rgba(255,220,130,.9)'; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (R + 22), cy + Math.sin(a) * (R + 22), 3.2, 0, Math.PI * 2); ctx.fill();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  };

  /* ─────────────── Завершение похода и итоги ─────────────── */
  UI.onRunEnd = function (victory) {
    UI.clearBarks(); UI.setInteract(null);
    document.body.classList.add('run-ended');
  };

  UI.stopResultScene = function () { if (UI.resultRaf) cancelAnimationFrame(UI.resultRaf); UI.resultRaf = 0; UI.resultCanvas = null; };
  UI.closeResults = function (silent) {
    UI.stopResultScene(); const root = $('resultRoot'); if (root) root.innerHTML = '';
    document.body.classList.remove('results-open', 'run-ended');
    if (!silent) Game.setManualPause(false);
  };

  UI.showResults = function (res) {
    Game.setManualPause(true); UI.clearBarks(); UI.setInteract(null);
    const summary = S.applyRunResult(res); UI.lastSummary = summary; UI.lastRunCfg = { chapterId: res.chapterId, heroId: res.startHero || 'manul' };
    const st = S.state, victory = res.victory, biome = summary.biome, boss = D.BOSSES[biome.boss];
    document.body.classList.add('results-open');
    const coinsTotal = summary.runCoinPart + summary.reward.coins, crystalsTotal = summary.runCrystalPart + summary.reward.crystals + summary.bonusCrystals;
    const rewardTiles = [];
    rewardTiles.push(`<div class="reward-tile" style="--rc:#ffd166"><div class="reward-emoji">🪙</div><div class="reward-tile-body"><div class="reward-name">Монеты</div><div class="reward-amount">+${fmt(coinsTotal)}</div></div></div>`);
    rewardTiles.push(`<div class="reward-tile" style="--rc:#7fe4ff"><div class="reward-emoji">💎</div><div class="reward-tile-body"><div class="reward-name">Кристаллы</div><div class="reward-amount">+${fmt(crystalsTotal)}</div></div></div>`);
    rewardTiles.push(`<div class="reward-tile" style="--rc:#c7b8ff"><div class="reward-emoji">✨</div><div class="reward-tile-body"><div class="reward-name">Опыт игрока</div><div class="reward-amount">+${fmt(summary.reward.xp)}</div></div></div>`);
    if (summary.reward.passXp) rewardTiles.push(`<div class="reward-tile" style="--rc:#ffe08a"><div class="reward-emoji">🎫</div><div class="reward-tile-body"><div class="reward-name">Опыт Battle Pass</div><div class="reward-amount">+${fmt(summary.reward.passXp)}</div></div></div>`);
    if (summary.chests) rewardTiles.push(`<div class="reward-tile" style="--rc:#ffb36b"><div class="reward-emoji">🎁</div><div class="reward-tile-body"><div class="reward-name">Сундук${summary.chests > 1 ? 'и' : ''}</div><div class="reward-amount">×${summary.chests}</div></div></div>`);
    if (summary.relic) rewardTiles.push(`<div class="reward-tile is-item" style="--rc:#ffd166"><div class="reward-emoji">${summary.relic.icon}</div><div class="reward-tile-body"><div class="reward-name">${esc(summary.relic.name)}</div><div class="reward-amount">Реликвия</div></div></div>`);
    summary.bonusItems.forEach(it => rewardTiles.push(`<div class="reward-tile is-item" style="--rc:${D.RARITY[it.rarity].color}">${UI.itemCanvas(it.id)}<div class="reward-tile-body"><div class="reward-name">${esc(it.name)}</div><div class="reward-amount">${D.RARITY[it.rarity].label}</div></div></div>`));
    const levelUpText = summary.levelUps.length ? summary.levelUps.map(l => `Уровень <b>${l.level}</b>! +${l.coins} 🪙${l.crystals ? ` · +${l.crystals} 💎` : ''}`).join('<br>') : '';
    const passUpText = summary.passTierUps.length ? `Battle Pass: тир <b>${summary.before.passTier} → ${summary.passTierUps[summary.passTierUps.length - 1].tier}</b>! Новые награды ждут.` : '';
    const unlockNames = (summary.newlyUnlocked || []).map(id => D.BIOME_BY_ID[id]).filter(Boolean).map(b => b.name);
    const stars = [1, 2, 3].map(i => `<span class="result-star ${i <= summary.stars ? 'on' : ''}" style="--d:${0.35 + i * 0.22}s">★</span>`).join('');
    const tip = D.TIPS[Math.floor(Math.random() * D.TIPS.length)];
    const victoryId = st.equipped.victory;
    const secretFound = summary.secrets.star && summary.secrets.stash;
    const nextChapterNote = unlockNames.length ? `<div class="result-unlock">🔓 Открыта новая глава: <b>${esc(unlockNames.join(', '))}</b></div>` : '';
    const relicNote = summary.relic ? `<div class="result-unlock">🏺 В коллекцию добавлена реликвия: <b>${esc(summary.relic.name)}</b></div>` : '';
    const secretNote = (biome.id === 'ch5' && summary.firstClear) ? `<div class="result-unlock">🥟 Пельменный Дух доволен! Получены титул «Друг Пельменного Духа» и эффект «Пельменный снегопад».</div>` : '';
    const firstNote = summary.firstClear ? `<div class="result-first">Первое прохождение главы! Бонусные награды уже включены.</div>` : '';
    $('resultRoot').innerHTML = `<div class="result-screen ${victory ? 'victory' : 'defeat'}">
      <div class="result-panel">
        <div class="result-left">
          <span class="eyebrow">${esc(biome.chapter)} · ${esc(biome.name)}</span>
          <h1 class="result-title">${victory ? 'Победа!' : 'Поражение'}</h1>
          <p class="result-sub">${victory ? `${esc(boss.name)} повержен, а Огонь снова горит.` : 'Степь не злится. Она просто ждёт ещё одной попытки.'}</p>
          ${victory ? `<div class="result-stars">${stars}</div><div class="result-first">${summary.stars === 3 ? '★ Идеальное прохождение: без падений и со всеми секретами!' : summary.stars === 2 ? 'Отличный результат! Ещё одна звезда — за оба секрета или без падений.' : 'Глава пройдена. Для новых звёзд найди оба секрета и не дай героям пасть.'}</div>` : `<div class="result-tip"><b>Совет:</b> ${esc(tip)}</div>`}
          ${firstNote}
          <div class="result-canvas-wrap"><canvas id="resultCanvas" aria-hidden="true"></canvas></div>
          <div class="result-buttons">
            ${victory ? `<button class="btn btn-primary btn-lg" type="button" data-action="result-map" data-autofocus>К карте</button><button class="btn btn-soft" type="button" data-action="result-pass">🎫 Battle Pass${summary.passTierUps.length ? ' · новый тир!' : ''}</button><button class="btn btn-ghost" type="button" data-action="result-retry">↻ Ещё раз</button>` : `<button class="btn btn-primary btn-lg" type="button" data-action="result-retry" data-autofocus>Попробовать снова</button><button class="btn btn-ghost" type="button" data-action="result-map">К карте</button>`}
          </div>
        </div>
        <div class="result-right">
          <div class="result-stats-row"><div><small>Время</small><b>${Math.floor((res.time || 0) / 60)}:${String((res.time || 0) % 60).padStart(2, '0')}</b></div><div><small>Очки</small><b>${fmt(res.score || 0)}</b></div><div><small>Побед</small><b>${res.kills || 0}</b></div><div><small>Секреты</small><b>${summary.secrets.star && summary.secrets.stash ? '2/2' : (summary.secrets.star || summary.secrets.stash ? '1/2' : '0/2')}</b></div></div>
          <h3 class="result-h">Награды похода</h3>
          <div class="result-rewards">${rewardTiles.join('')}</div>
          ${levelUpText ? `<div class="result-levelup">⬆ ${levelUpText}</div>` : ''}
          ${passUpText ? `<div class="result-levelup passup">🎫 ${passUpText}</div>` : ''}
          ${nextChapterNote}${relicNote}${secretNote}
          <div class="result-progress">
            <div class="rp-row"><span>Уровень игрока</span><b>${summary.before.level} → ${summary.after.level}</b></div>
            <div class="bar bar-gold"><i style="width:${Math.round(Math.min(1, summary.after.xp / S.xpNeeded(summary.after.level)) * 100)}%"></i></div>
            <div class="rp-row"><span>Battle Pass</span><b>тир ${summary.before.passTier} → ${summary.after.passTier}</b></div>
            <div class="bar bar-pass"><i style="width:${Math.round(S.passProgress().pct * 100)}%"></i></div>
          </div>
          <p class="result-save-note">${S.memoryOnly ? 'Хранилище недоступно — прогресс не сохранён!' : 'Прогресс сохранён автоматически.'}</p>
        </div>
      </div>
    </div>`;
    UI.paint($('resultRoot'));
    if (victory) UI.confetti(80, ['#ffd166', '#ff9f6b', '#7fe4ff', '#fff1cf', biome.colors.ui]);
    if (summary.levelUps.length || summary.passTierUps.length) setTimeout(() => { if (ML.Audio) ML.Audio.play('levelup', 0); }, 650);
    UI.startResultScene(summary, res);
  };

  UI.startResultScene = function (summary, res) {
    UI.stopResultScene();
    const cv = $('resultCanvas'); if (!cv) return;
    UI.resultCanvas = cv; const ctx = cv.getContext('2d'); const victory = !!res.victory, st = S.state;
    let w = 540, h = 232, dpr = 1;
    const fit = () => { const rect = cv.getBoundingClientRect(); if (!rect.width) return; w = Math.round(rect.width); h = Math.round(rect.height || 232); dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); };
    fit(); UI.resultFit = fit; window.addEventListener('resize', fit);
    const start = performance.now(); const victoryId = st.equipped.victory;
    const draw = now => {
      if (UI.resultCanvas !== cv) { window.removeEventListener('resize', fit); return; }
      fit();
      const t = (now - start) / 1000; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const bg = ctx.createLinearGradient(0, 0, w, h); if (victory) { bg.addColorStop(0, 'rgba(64,44,86,.75)'); bg.addColorStop(0.55, 'rgba(128,66,72,.65)'); bg.addColorStop(1, 'rgba(28,26,48,.75)'); } else { bg.addColorStop(0, 'rgba(30,34,58,.8)'); bg.addColorStop(1, 'rgba(14,16,30,.85)'); }
      ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(0, 0, w, h, 20) : ctx.rect(0, 0, w, h); ctx.fill();
      ctx.fillStyle = victory ? 'rgba(255,200,130,.16)' : 'rgba(120,130,170,.10)'; ctx.beginPath(); ctx.ellipse(w / 2, h * 0.86, w * 0.34, h * 0.09, 0, 0, Math.PI * 2); ctx.fill();
      if (victory) { for (let i = 0; i < 14; i++) { const sx = (i * 97.3 + 40) % w, sy = (i * 53.1) % (h * 0.55); const a = 0.25 + 0.45 * Math.abs(Math.sin(t * 2 + i)); ctx.fillStyle = `rgba(255,232,170,${a})`; ctx.beginPath(); ctx.arc(sx, sy, 1.4 + (i % 3) * 0.7, 0, 6.3); ctx.fill(); } }
      const sc = Math.min(1.35, h / 232 * 1.16);
      const bobM = victory ? Math.abs(Math.sin(t * 5.5)) * 8 : 0, bobL = victory ? Math.abs(Math.sin(t * 5.5 + 1.2)) * 8 : 0;
      let lx = w * 0.64, rotL = 0;
      if (victory && victoryId === 'victory_moonwalk') { lx += Math.sin(t * 3) * 22; rotL = Math.sin(t * 3) * 0.07; }
      A.drawHero(ctx, 'manul', w * 0.35, h * 0.86 - bobM, { skinId: st.equipped.manulSkin, state: victory ? 'victory' : 'down', t, scale: sc, flip: 1, rotation: 0 });
      A.drawHero(ctx, 'lys', lx, h * 0.86 - bobL, { skinId: st.equipped.lysSkin, state: victory ? 'victory' : 'down', t: t + 0.5, scale: sc * 0.95, flip: -1, rotation: rotL });
      if (victory) {
        if (victoryId === 'victory_salute') { for (let k = 0; k < 4; k++) { const ph = (t * 0.9 + k * 0.25) % 1, cx = w * (0.22 + k * 0.2); for (let j = 0; j < 7; j++) { const a = -Math.PI / 2 + (j - 3) * 0.28; const px = cx + Math.cos(a) * ph * 90, py = h * 0.82 + Math.sin(a) * ph * 100 + ph * ph * 60; ctx.fillStyle = ['#ffd166', '#ff8b78', '#8fe9ff'][j % 3]; ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.arc(px, py, 3.2, 0, 6.3); ctx.fill(); } ctx.globalAlpha = 1; } }
        if (victoryId === 'victory_pelmen') { ctx.font = `${20 + Math.floor(sc * 6)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`; ctx.textAlign = 'center'; for (let k = 0; k < 7; k++) { const px = w * (0.16 + k * 0.12) + Math.sin(t * 1.4 + k) * 14, py = ((t * 62 + k * 43) % (h * 0.8)) + 6; ctx.save(); ctx.translate(px, py); ctx.rotate(Math.sin(t + k) * 0.3); ctx.fillText('🥟', 0, 0); ctx.restore(); } }
        if (victoryId === 'victory_starfall') { for (let k = 0; k < 12; k++) { const a = t * 0.6 + k * 0.52, px = w / 2 + Math.cos(a) * w * 0.32, py = h * 0.48 + Math.sin(a * 1.7) * h * 0.28; ctx.fillStyle = 'rgba(255,240,190,.85)'; ctx.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? 1.6 : 5; const an = j * Math.PI / 4; ctx.lineTo(px + Math.cos(an) * rr, py + Math.sin(an) * rr); } ctx.closePath(); ctx.fill(); } }
      } else { ctx.fillStyle = 'rgba(8,10,22,.28)'; ctx.fill(); }
      UI.resultRaf = requestAnimationFrame(draw);
    };
    UI.resultRaf = requestAnimationFrame(draw);
  };
})();
