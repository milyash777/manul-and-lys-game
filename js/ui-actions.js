/* MANUL & LYS — навигация, сюжетные сцены, обработка действий и настроек */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const D = ML.DATA, S = ML.Storage, UI = ML.UI, Game = ML.Game;
  const $ = UI.$, esc = UI.esc, fmt = UI.fmt;

  const SCREEN_IDS = { menu: 'screen-menu', adventure: 'screen-adventure', pass: 'screen-pass', shop: 'screen-shop', profile: 'screen-profile', achievements: 'screen-achievements', quests: 'screen-quests' };
  const MUSIC = { menu: 'menu', adventure: 'map', pass: 'pass', shop: 'pass', profile: 'map', achievements: 'map', quests: 'map' };

  UI.renderers = {};
  UI.refreshScreen = function () { const r = UI.renderers[UI.screen]; if (r) r(); };

  UI.showScreen = function (name) {
    if (!SCREEN_IDS[name]) return;
    UI.screen = name; S.ensurePeriods();
    document.body.classList.remove('playing');
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const el = $(SCREEN_IDS[name]); if (el) el.classList.add('active');
    const render = UI.renderers[name]; if (render) render();
    if (name === 'menu') { if (UI.menuScene) { UI.menuScene.resize(); UI.menuScene.start(); } } else if (UI.menuScene) UI.menuScene.stop();
    if (ML.Audio) ML.Audio.playMusic(MUSIC[name] || 'map');
    if (el) el.scrollTop = 0;
    UI.applyTouchSetting();
  };

  UI.applyTouchSetting = function () {
    const s = S.state.settings || {}; const mode = s.touchMode || 'auto';
    const coarse = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || (navigator.maxTouchPoints > 0);
    const on = mode === 'on' || (mode === 'auto' && (coarse || window.innerWidth <= 900));
    document.body.classList.toggle('touch-mode', on);
    if (Game) Game.setTouch(on);
    const btn = $('btnInteract'); if (btn) btn.classList.toggle('hidden', !UI.interactData);
  };

  UI.beginRun = function (chapterId, heroId) {
    UI.pauseOpen = false; UI.closeModal('silent'); UI.closeResults(true);
    if (UI.menuScene) UI.menuScene.stop();
    S.state.meta.lastHero = heroId; S.state.meta.lastChapter = chapterId; S.save();
    UI.lastRunCfg = { chapterId, heroId };
    if (ML.Audio) ML.Audio.unlock();
    Game.setManualPause(false); Game.start(chapterId, heroId);
    UI.applyTouchSetting();
  };

  UI.onStartRunClick = function () {
    const biome = D.BIOME_BY_ID[UI.selectedChapter]; if (!biome) return;
    if (!S.state.chapters[biome.id].unlocked) { UI.toast('Эта глава ещё закрыта', 'error', '🔒'); return; }
    const hero = UI.startHero || 'manul';
    if (ML.Audio) ML.Audio.unlock();
    UI.pendingRun = { chapterId: biome.id, heroId: hero };
    const seen = S.state.meta.introSeenChapters || [];
    const proceed = () => { if (!S.state.meta.tutorialSeen) UI.showControls(true); else UI.beginRun(biome.id, hero); };
    if (biome.intro && biome.intro.length && !seen.includes(biome.id)) {
      UI.showIntroDialogue(biome, () => { S.state.meta.introSeenChapters = Array.from(new Set([...(S.state.meta.introSeenChapters || []), biome.id])); S.save(); proceed(); });
    } else proceed();
  };

  UI.showIntroDialogue = function (biome, done) {
    let i = 0, finished = false;
    const avMap = { manul: 'avatar_manul', lys: 'avatar_lys', khan: 'avatar_khan', pelmen: 'avatar_pelmen' };
    const render = () => {
      const line = biome.intro[i], last = i >= biome.intro.length - 1;
      const av = avMap[line.who] || 'avatar_manul';
      const col = line.who === 'lys' ? '#ff8b78' : line.who === 'manul' ? '#ffbf69' : '#ffb24a';
      UI.openModal(`<div class="dialogue" style="--sc:${col}">
        <div class="dialogue-bg" aria-hidden="true"><i></i><i></i></div>
        <span class="eyebrow">${esc(biome.chapter)} · ${esc(biome.name)}</span>
        <div class="dialogue-row">${UI.avatarHTML(av, 'frame_default', 'avatar-dialogue')}
          <div class="dialogue-tx"><div class="dialogue-who">${esc(D.SPEAKER_NAMES[line.who] || '')}</div><p>${esc(line.text)}</p></div></div>
        <div class="dialogue-foot"><div class="dialogue-dots">${biome.intro.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
          <div class="modal-actions"><button class="btn btn-ghost btn-sm" type="button" data-action="intro-skip">Пропустить</button><button class="btn btn-primary" type="button" data-action="intro-next" data-autofocus>${last ? 'В поход! ⚔' : 'Далее →'}</button></div></div>
      </div>`, { panelClass: 'modal-dialogue', dismissible: true, onClose: () => { if (!finished) { finished = true; done(); } } });
    };
    UI.introState = {
      next: () => { if (finished) return; i++; if (i >= biome.intro.length) { finished = true; UI.closeModal('silent'); done(); } else render(); },
      skip: () => { if (finished) return; finished = true; UI.closeModal('silent'); done(); }
    };
    render();
  };

  UI.showControls = function (startMode) {
    const startBtn = startMode ? `<button class="btn btn-primary btn-lg" type="button" data-action="controls-start" data-autofocus>В бой! ⚔</button>` : `<button class="btn btn-primary" type="button" data-action="close-modal" data-autofocus>Понятно</button>`;
    const html = `<div class="modal-head"><span class="modal-eyebrow">Памятка странника</span><h3>Как играть</h3></div>
      <div class="controls-cols">
        <div class="controls-col"><h4>⌨️ Клавиатура и мышь</h4>
          <div class="key-row"><kbd>W A S D</kbd><span>или стрелки — движение</span></div>
          <div class="key-row"><kbd>Пробел</kbd><span>или J / ЛКМ — атака (автоцель)</span></div>
          <div class="key-row"><kbd>E</kbd><span>способность героя</span></div>
          <div class="key-row"><kbd>R</kbd><span>суперудар, когда шкала заполнена</span></div>
          <div class="key-row"><kbd>Q</kbd><span>или Tab — сменить героя (ударная волна)</span></div>
          <div class="key-row"><kbd>F</kbd><span>сундук, тайник, Огонь</span></div>
          <div class="key-row"><kbd>C</kbd><span>эмоция</span></div>
          <div class="key-row"><kbd>Esc</kbd><span>пауза</span></div>
        </div>
        <div class="controls-col"><h4>📱 Сенсорное управление</h4>
          <div class="key-row"><kbd>Джойстик</kbd><span>слева — движение</span></div>
          <div class="key-row"><kbd>🐾</kbd><span>большая кнопка — атака (можно держать)</span></div>
          <div class="key-row"><kbd>✦ ★ ⇄</kbd><span>способность, суперудар, смена героя</span></div>
          <div class="key-row"><kbd>F</kbd><span>появляется рядом с сундуком или Огнём</span></div>
          <div class="key-row"><kbd>☺</kbd><span>эмоция</span></div>
          <p class="controls-note">Джойстик работает и на компьютере — если включить сенсорное управление в настройках.</p>
        </div>
      </div>
      <div class="controls-heroes">
        <div><b>🐾 Манул</b><span>Танк ближнего боя. «Тапок Судьбы» бьёт по дуге, «Клубок Ярости» сносит врагов и заросли, «Царь Горы» оглушает всё вокруг. Получает на 22% меньше урона.</span></div>
        <div><b>🦊 Лыс</b><span>Быстрый стрелок. «Лисий огонёк» сам находит цель, каждый пятый — критический. «Лисьи тени» — рывок со взрывом, «Танец Огней» — залп из 18 огней. Собирает ресурсы с большего радиуса.</span></div>
      </div>
      <div class="controls-tips"><b>Цель главы:</b> зажечь 3 костра в лагерях, собрать 3 лунных осколка у алтарей и одолеть Хранителя у главного Огня. Костры лечат обоих героев. Если один герой пал — второй продолжает бой; если пали оба — поход окончен. Ищи секреты за проходимыми зарослями!</div>
      <div class="modal-actions">${startMode ? '<button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button>' : ''}${startBtn}</div>`;
    if (startMode && !UI.pendingRun) UI.pendingRun = { chapterId: UI.selectedChapter, heroId: UI.startHero || 'manul' };
    UI.openModal(html, { panelClass: 'modal-controls', dismissible: true });
  };

  UI.showStory = function (thenGo) {
    let i = 0; const slides = D.STORY_SLIDES, icons = ['🔥', '🌪️', '🐾', '🦊', '✨'];
    UI.storyState = { thenGo: !!thenGo };
    const finish = () => { if (ML.Audio) ML.Audio.unlock(); S.state.meta.introSeen = true; S.save(); UI.closeModal('silent'); if (UI.storyState.thenGo) UI.showScreen('adventure'); };
    UI.storyState.next = () => { if (i >= slides.length - 1) finish(); else { i++; render(); } };
    UI.storyState.prev = () => { if (i > 0) { i--; render(); } };
    UI.storyState.skip = finish;
    const render = () => {
      const s = slides[i], last = i === slides.length - 1;
      UI.openModal(`<div class="story">
        <div class="story-art" aria-hidden="true"><span class="story-icon">${icons[i] || '✨'}</span><div class="story-glow"></div><i class="story-dot d1"></i><i class="story-dot d2"></i><i class="story-dot d3"></i></div>
        <span class="eyebrow">История мира · ${i + 1} из ${slides.length}</span><h2>${esc(s.title)}</h2><p class="story-text">${esc(s.text)}</p>
        <div class="story-dots">${slides.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
        <div class="modal-actions"><button class="btn btn-ghost btn-sm" type="button" data-action="story-skip">Пропустить</button><span class="spacer"></span>${i > 0 ? '<button class="btn btn-ghost" type="button" data-action="story-prev">← Назад</button>' : ''}<button class="btn btn-primary" type="button" data-action="story-next" data-autofocus>${last ? (UI.storyState.thenGo ? 'В путь! ⚔' : 'Закрыть') : 'Далее →'}</button></div>
      </div>`, { panelClass: 'modal-story', dismissible: true, onClose: () => { if (UI.storyState && UI.storyState.thenGo && !S.state.meta.introSeen) S.state.meta.introSeen = true; } });
    };
    render();
  };

  /* ─────────────── Действия с прогрессом ─────────────── */
  UI.claimPass = function (track, tier) {
    const res = S.claimPassReward(track, tier); if (!res) { if (ML.Audio) ML.Audio.play('error'); return; }
    if (ML.Audio) ML.Audio.play(S && res.grant && D.rewardInfo(res.reward).kind === 'item' ? 'unlock' : 'purchase', 0);
    UI.renderers.pass(); UI.refreshCurrencyChips();
    const info = D.rewardInfo(res.reward);
    const extras = [];
    if (res.grant.duplicate) extras.push(`Дубликат превращён в <b>+${res.grant.converted} 💎</b>.`);
    if (res.tierUps.length) extras.push(`🎫 Battle Pass повышен: новые тиры — <b>${res.tierUps.map(t => t.tier).join(', ')}</b>.`);
    UI.showReveal({ badge: track === 'premium' ? 'Premium Pass · бесплатный демо-режим' : 'Free Pass', title: `Уровень ${tier}`, subtitle: info.kind === 'item' ? 'Новый предмет уже в гардеробе!' : 'Награда зачислена на счёт.', grants: [res.grant], extras, colors: track === 'premium' ? ['#ffd166', '#c7b8ff', '#ff8b78', '#fff1cf'] : ['#7fe4ff', '#ffd166', '#9bffb0', '#fff1cf'] });
  };
  UI.claimAllPass = function (track) {
    const list = S.claimAllPass(track); if (!list.length) { UI.toast('Пока нечего забирать — достигай новых уровней!', 'info', '🎫'); return; }
    if (ML.Audio) ML.Audio.play('unlock', 0);
    UI.renderers.pass(); UI.refreshCurrencyChips();
    const rank = g => { const inf = g.info || D.rewardInfo(g.reward || g); return inf.kind === 'item' ? 10 + Object.keys(D.RARITY).indexOf(inf.rarity) : inf.kind === 'chest' ? 4 : inf.kind === 'crystals' ? 3 : 2; };
    const sorted = list.slice().sort((a, b) => rank(b.grant) - rank(a.grant));
    const top = sorted.slice(0, 6).map(r => r.grant);
    UI.showReveal({ badge: track === 'premium' ? 'Premium Pass' : 'Free Pass', title: 'Награды получены!', subtitle: `Забрано наград: ${list.length}`, grants: top, extras: list.length > top.length ? [`…и ещё <b>${list.length - top.length}</b> наград уже зачислены в профиль и инвентарь.`] : [], colors: ['#ffd166', '#ff8b78', '#7fe4ff', '#c7b8ff'] });
  };
  UI.activatePremium = function () {
    if (!S.activatePremium()) return;
    if (ML.Audio) ML.Audio.play('unlock', 0);
    UI.renderers.pass(); UI.refreshCurrencyChips(); UI.confetti(70, ['#ffd166', '#c7b8ff', '#ff8b78', '#fff1cf']);
    UI.toast('Premium Pass активирован! Это бесплатный демо-режим — доступны все Premium-награды.', 'success', '👑');
  };
  UI.claimDailyBonus = function () {
    if (!S.dailyBonusAvailable()) { UI.toast('Сегодняшний подарок уже получен. Возвращайся завтра!', 'info', '🎁'); return; }
    const res = S.claimDailyBonus(); if (!res) return;
    if (ML.Audio) ML.Audio.play('chest', 0);
    UI.refreshScreen(); UI.refreshCurrencyChips();
    UI.showReveal({ badge: 'Ежедневный подарок', title: 'Отличный день!', subtitle: 'Небольшой запас для новых приключений.', grants: res.rewards, extras: [`🎫 Опыт Battle Pass: <b>+${D.DAILY_BONUS.passXp}</b>`, 'Возвращайся завтра за новым подарком!'], confetti: 65, primaryLabel: 'Спасибо!' });
  };
  UI.openChest = function () {
    if (S.state.chests <= 0) { UI.toast('Сундуков пока нет. Загляни в задания и Battle Pass!', 'info', '🎁'); return; }
    const res = S.openChest(); if (!res) return;
    if (ML.Audio) ML.Audio.play('chest', 0);
    UI.refreshScreen(); UI.refreshCurrencyChips();
    const fromChest = res.rewards.some(r => r.fromChest);
    UI.showReveal({ badge: 'Сокровища Степи', title: 'Сундук открыт!', subtitle: fromChest ? 'Внутри оказалось кое-что особенное…' : 'Монеты, кристаллы и немного удачи.', grants: res.rewards, extras: fromChest ? ['✨ Из сундука выпал эксклюзивный предмет из магазина!'] : [], confetti: 75, primaryLabel: 'В коллекцию!' });
  };
  UI.buyShopItem = function (id) {
    const it = D.ITEMS[id]; if (!it) return;
    const res = S.buyItem(id);
    if (!res.ok) {
      if (ML.Audio) ML.Audio.play('error', 0);
      UI.toast(res.reason === 'funds' ? 'Не хватает валюты. Загляни в задания и Battle Pass!' : 'Этот предмет уже куплен.', 'error');
      return;
    }
    if (ML.Audio) ML.Audio.play('purchase', 0);
    UI.renderers.shop(); UI.refreshCurrencyChips();
    UI.showReveal({ badge: 'Магазин «Лыс и красота»', title: 'Покупка совершена!', subtitle: 'Обновка уже ждёт в гардеробе.', grants: [{ info: D.rewardInfo({ type: 'item', itemId: id }) }], extras: ['Экипируйте предмет в профиле или прямо в магазине.', 'Только внутриигровая валюта — без реальных платежей.'], confetti: 50, primaryLabel: 'Отлично!' });
  };
  UI.equipItem = function (id) {
    if (!S.equipItem(id)) { if (ML.Audio) ML.Audio.play('error', 0); return; }
    if (ML.Audio) ML.Audio.play('equip', 0);
    UI.toast('Экипировано: ' + UI.itemName(id), 'success', '✨');
    UI.refreshScreen();
  };
  UI.claimQuest = function (scope, id) {
    const res = S.claimQuest(scope, id); if (!res) return;
    if (ML.Audio) ML.Audio.play('unlock', 0);
    UI.refreshScreen(); UI.refreshCurrencyChips();
    UI.showReveal({ badge: scope === 'daily' ? 'Ежедневное задание' : 'Еженедельное задание', title: 'Задание выполнено!', subtitle: res.quest.title, grants: [res.grant], extras: res.tierUps.length ? [`🎫 Battle Pass: новые тиры — <b>${res.tierUps.map(t => t.tier).join(', ')}</b>. Не забудьте забрать награды!`] : [], confetti: 45, primaryLabel: 'Забрать' });
  };
  UI.claimAchievement = function (id) {
    const res = S.claimAchievement(id); if (!res) return;
    if (ML.Audio) ML.Audio.play('unlock', 0);
    UI.refreshScreen(); UI.refreshCurrencyChips();
    UI.showReveal({ badge: 'Летопись подвигов', title: 'Достижение получено!', subtitle: res.def.title, grants: [res.grant], extras: res.tierUps.length ? [`🎫 Battle Pass: новые тиры — <b>${res.tierUps.map(t => t.tier).join(', ')}</b>.`] : [], confetti: 55, primaryLabel: 'Гордиться' });
  };
  UI.editName = function () {
    UI.openModal(`<div class="modal-head"><span class="modal-eyebrow">Профиль</span><h3>Как вас звать в Степи?</h3></div>
      <p class="modal-text">Имя видно в профиле и на главном экране. От 2 до 20 символов.</p>
      <input class="input" id="nameInput" type="text" maxlength="20" value="${esc(S.state.player.name)}" placeholder="Странник Степи" aria-label="Имя игрока">
      <div class="modal-actions"><button class="btn btn-ghost" type="button" data-action="close-modal">Отмена</button><button class="btn btn-primary" type="button" data-action="save-name">Сохранить</button></div>`, { panelClass: 'modal-sm' });
    setTimeout(() => { const inp = $('nameInput'); if (inp) { inp.focus(); inp.select(); } }, 80);
  };
  UI.saveName = function () {
    const inp = $('nameInput'); if (!inp) return; const name = inp.value.trim().replace(/\s+/g, ' ');
    if (name.length < 2 || name.length > 20) { UI.toast('Имя должно быть от 2 до 20 символов', 'error'); return; }
    S.state.player.name = name; S.save(); UI.closeModal('silent'); UI.refreshScreen(); UI.toast('Имя сохранено', 'success', '✎');
  };
  UI.exportSave = function () {
    try {
      const blob = new Blob([S.exportSave()], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'manul-and-lys-save.json'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
      UI.toast('Файл сохранения подготовлен к скачиванию', 'success', '📤');
    } catch (e) { UI.toast('Не удалось экспортировать сохранение', 'error'); }
  };
  UI.doReset = function () {
    S.reset(); UI.closeResults(true); UI.closeModal('silent'); Game.stop(); document.body.classList.remove('playing', 'run-ended', 'results-open');
    const st = S.state; UI.selectedChapter = 'ch1'; UI.startHero = st.meta.lastHero || 'manul'; UI.passFilter = null;
    if (ML.Audio) { ML.Audio.configure(st.settings); ML.Audio.play('back', 0); }
    UI.showScreen('menu'); UI.toast('Прогресс сброшен. Новая тропа начинается здесь.', 'info', '🔄');
  };

  /* ─────────────── Делегирование событий ─────────────── */
  function handleAction(action, el, e) {
    switch (action) {
      case 'nav': if (ML.Audio) ML.Audio.play('click', 0); UI.showScreen(el.dataset.screen); break;
      case 'go-adventure': if (ML.Audio) ML.Audio.unlock(); if (!S.state.meta.introSeen) UI.showStory(true); else { if (ML.Audio) ML.Audio.play('click', 0); UI.showScreen('adventure'); } break;
      case 'menu-greet': UI.menuGreet(); break;
      case 'show-story': UI.showStory(false); break;
      case 'show-controls': UI.showControls(false); break;
      case 'controls-start': if (UI.pendingRun) { S.state.meta.tutorialSeen = true; S.save(); const cfg = UI.pendingRun; UI.closeModal('silent'); UI.beginRun(cfg.chapterId, cfg.heroId); } break;
      case 'intro-next': if (UI.introState) UI.introState.next(); break;
      case 'intro-skip': if (UI.introState) UI.introState.skip(); break;
      case 'story-next': if (UI.storyState) UI.storyState.next(); break;
      case 'story-prev': if (UI.storyState) UI.storyState.prev(); break;
      case 'story-skip': if (UI.storyState) UI.storyState.skip(); break;
      case 'pick-hero': UI.startHero = el.dataset.hero === 'lys' ? 'lys' : 'manul'; if (ML.Audio) ML.Audio.play('click', 0); UI.renderers.adventure(); break;
      case 'select-chapter': if (el.disabled) break; UI.selectedChapter = el.dataset.chapter; if (ML.Audio) ML.Audio.play('click', 0); UI.renderers.adventure(); break;
      case 'start-run': UI.onStartRunClick(); break;
      case 'claim-pass': UI.claimPass(el.dataset.track, parseInt(el.dataset.tier, 10)); break;
      case 'claim-all-pass': UI.claimAllPass(el.dataset.track); break;
      case 'activate-premium': UI.activatePremium(); break;
      case 'shop-tab': UI.shopTab = el.dataset.tab; UI.renderers.shop(); break;
      case 'shop-buy': UI.buyShopItem(el.dataset.item); break;
      case 'equip-item': UI.equipItem(el.dataset.item); break;
      case 'profile-tab': UI.profileTab = el.dataset.tab; UI.renderers.profile(); break;
      case 'wardrobe-tab': UI.wardrobeType = el.dataset.tab; UI.renderers.profile(); break;
      case 'edit-name': UI.editName(); break;
      case 'save-name': UI.saveName(); break;
      case 'ach-filter': UI.achFilter = el.dataset.filter; UI.renderers.achievements(); break;
      case 'claim-achievement': UI.claimAchievement(el.dataset.id); break;
      case 'quests-tab': UI.questsTab = el.dataset.tab; UI.renderers.quests(); break;
      case 'claim-quest': UI.claimQuest(el.dataset.scope, el.dataset.id); break;
      case 'claim-daily-bonus': UI.claimDailyBonus(); break;
      case 'open-chest': UI.openChest(); break;
      case 'open-settings': UI.openSettings(); break;
      case 'close-modal': UI.closeModal(); break;
      case 'confirm-ok': { const fn = UI.modalOpts && UI.modalOpts.onConfirm; UI.closeModal('silent'); if (fn) fn(); break; }
      case 'export-save': UI.exportSave(); break;
      case 'import-save': { const f = $('importFile'); if (f) f.click(); break; }
      case 'ask-reset': UI.confirm({ title: 'Сбросить весь прогресс?', text: 'Уровень, награды, косметика, рекорды и Battle Pass будут удалены безвозвратно. Это действие нельзя отменить.', confirmLabel: 'Сбросить всё', cancelLabel: 'Остаться', danger: true, onConfirm: UI.doReset }); break;
      case 'pause-game': UI.pauseGame(); break;
      case 'resume-game': UI.resumeGame(); break;
      case 'restart-run': UI.restartRun(); break;
      case 'exit-run': UI.exitRunToMap(); break;
      case 'hud-emote': if (Game.active && !Game.paused && !Game.manualPause) Game._doEmote(); break;
      case 'result-retry': { const cfg = UI.lastRunCfg; if (!cfg) break; UI.closeResults(true); Game.setManualPause(false); UI.pauseOpen = false; UI.beginRun(cfg.chapterId, cfg.heroId); break; }
      case 'result-map': UI.closeResults(true); Game.stop(); UI.pauseOpen = false; document.body.classList.remove('playing', 'run-ended', 'results-open'); UI.showScreen('adventure'); break;
      case 'result-pass': UI.closeResults(true); Game.stop(); UI.pauseOpen = false; document.body.classList.remove('playing', 'run-ended', 'results-open'); UI.showScreen('pass'); break;
      default: break;
    }
  }

  UI.bindEvents = function () {
    document.addEventListener('click', e => {
      const el = e.target.closest('[data-action]'); if (!el) return;
      if (el.disabled) return; if (e.target.closest('[data-touch-action]')) return;
      e.preventDefault(); handleAction(el.dataset.action, el, e);
    });
    document.addEventListener('click', e => {
      const bd = e.target.closest('[data-modal-backdrop]'); if (!bd) return;
      if (e.target !== bd) return; if (UI.modalOpts && UI.modalOpts.dismissible === false) return;
      UI.closeModal();
    });
    document.addEventListener('pointerover', e => { const b = e.target.closest('.btn, .menu-tile, .tab, .chapter-card:not(.locked), .hero-card'); if (b && ML.Audio) ML.Audio.play('hover', 90); });
    document.addEventListener('change', e => {
      const t = e.target;
      if (t.matches && t.matches('[data-setting]')) {
        const k = t.dataset.setting, s = S.state.settings; s[k] = !!t.checked; S.save(); if (ML.Audio) ML.Audio.configure(s);
      } else if (t.matches && t.matches('[data-setting-select]')) {
        const k = t.dataset.settingSelect; S.state.settings[k] = t.value; S.save(); UI.applyTouchSetting();
      } else if (t.id === 'importFile' && t.files && t.files[0]) {
        const file = t.files[0], reader = new FileReader();
        reader.onload = () => { const ok = S.importSave(String(reader.result || '')); if (ok) { UI.closeModal('silent'); UI.selectedChapter = (UI.continueBiome() || { id: 'ch1' }).id; UI.startHero = S.state.meta.lastHero || 'manul'; if (ML.Audio) ML.Audio.configure(S.state.settings); UI.applyTouchSetting(); UI.showScreen('menu'); UI.toast('Сохранение загружено! Добро пожаловать обратно.', 'success', '📥'); } else UI.toast('Не удалось прочитать файл сохранения', 'error'); };
        reader.readAsText(file);
      }
    });
    document.addEventListener('input', e => {
      const t = e.target;
      if (t.matches && t.matches('[data-setting-range]')) {
        const k = t.dataset.settingRange, s = S.state.settings; s[k] = parseFloat(t.value); S.save(); if (ML.Audio) ML.Audio.configure(s);
        const lab = document.querySelector(`[data-range-val="${k}"]`); if (lab) lab.textContent = Math.round(s[k] * 100) + '%';
      }
    });
    window.addEventListener('keydown', e => {
      if (e.code !== 'Escape' && e.code !== 'KeyP') return;
      const root = $('modalRoot'); const hasModal = root && root.children.length > 0;
      if (hasModal) {
        if (UI.pauseOpen) { e.preventDefault(); UI.resumeGame(); }
        else if (UI.modalOpts && UI.modalOpts.dismissible !== false) { e.preventDefault(); UI.closeModal(); }
      } else if (Game.active && document.body.classList.contains('playing') && !Game.paused && !Game.manualPause) { e.preventDefault(); UI.pauseGame(); }
    });
    window.addEventListener('resize', () => { UI.applyTouchSetting(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && Game.active && document.body.classList.contains('playing') && !Game.paused && !Game.manualPause) UI.pauseGame(); });
  };

  UI.init = function () {
    const st = S.state;
    if (ML.Audio) ML.Audio.configure(st.settings);
    UI.selectedChapter = (UI.continueBiome() || { id: 'ch1' }).id; UI.startHero = st.meta.lastHero === 'lys' ? 'lys' : 'manul';
    UI.renderers = { menu: UI.renderMenu, adventure: UI.renderAdventure, pass: UI.renderPass, shop: UI.renderShop, profile: UI.renderProfile, achievements: UI.renderAchievements, quests: UI.renderQuests };
    UI.bindEvents();
    Game.init($('gameCanvas'));
    Game.callbacks = {
      onRunStart(biome, run) { UI.prepareRunHud(biome, run); },
      onHud(game, t) { UI.updateHud(game, t); },
      onBark(who, text) { UI.enqueueBark(who, text); },
      onBossIntro(info) { UI.showBossIntro(info); },
      onFinish(res) { UI.showResults(res); },
      onInteract(data) { UI.setInteract(data); },
      onLockpick(chest, cb) { UI.openLockpick(chest, cb); },
      onPauseRequest() { UI.pauseGame(); },
      onHurt() { UI.hurtFlash(); },
      onHeroDown(d, o) { UI.skillToast(D.HEROES[d].name + ' пал! ' + D.HEROES[o].name + ' вступает в бой'); UI.enqueueBark(o, d === 'manul' ? 'Держись, пушистый! Я отвлеку их на себя.' : 'Лыс, не геройствуй! Я уже иду.', true); },
      onRevive(h) { UI.skillToast(D.HEROES[h].name + ' снова в строю!'); },
      onRunEnd(v) { UI.onRunEnd(v); },
      onEmote(hero, id, it) { UI.enqueueBark(hero, (it.icon || '') + ' ' + it.text, true); }
    };
    UI.menuScene = new ML.Art.MenuScene($('menuCanvas'));
    UI.applyTouchSetting();
    UI.showScreen('menu');
    setInterval(() => { try { UI.timerTick(); } catch (_) {} }, 1000);
  };
})();
