/* MANUL & LYS — интерфейс: ядро, уведомления, модальные окна, награды */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const D = ML.DATA, S = ML.Storage, A = ML.Art;
  const UI = ML.UI = ML.UI || {};
  UI.$ = id => document.getElementById(id);
  UI.fmt = n => Number(n || 0).toLocaleString('ru-RU');
  UI.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  UI.rarity = id => D.RARITY[(D.ITEMS[id] && D.ITEMS[id].rarity) || 'common'] || D.RARITY.common;
  UI.itemName = id => (D.ITEMS[id] && D.ITEMS[id].name) || id;
  UI.avatarHTML = (avatar, frame, cls) => `<canvas class="avatar-canvas ${cls || ''}" data-avatar="${avatar || 'avatar_manul'}" data-frame="${frame || 'frame_default'}" width="160" height="160" aria-hidden="true"></canvas>`;
  UI.itemCanvas = (id, cls) => `<canvas class="item-art ${cls || ''}" data-item="${id}" width="296" height="208" aria-hidden="true"></canvas>`;

  UI.itemTypeMeta = id => {
    const it = D.ITEMS[id] || {};
    if (it.type === 'currency') return it;
    return it;
  };

  UI.topbar = function (title, opts) {
    opts = opts || {}; const st = S.state, eq = st.equipped;
    return `<header class="topbar ${opts['class'] || ''}">
      <div class="topbar-left">
        ${opts.noBack ? '' : `<button class="btn btn-icon btn-ghost" data-action="nav" data-screen="${opts.back || 'menu'}" aria-label="Назад">←</button>`}
        ${opts.isMenu ? '' : `<button class="brand-mini" data-action="nav" data-screen="menu" aria-label="На главную"><span>M</span><i>&amp;</i><span>L</span></button>`}
        ${title ? `<h2 class="topbar-title">${title}</h2>` : ''}
      </div>
      <div class="topbar-right">
        <button class="profile-chip" data-action="nav" data-screen="profile" aria-label="Профиль">
          ${UI.avatarHTML(eq.avatar, eq.frame, 'avatar-sm')}
          <span class="profile-chip-text"><b>${UI.esc(st.player.name)}</b><small>Ур. ${st.player.level} · ${UI.esc(UI.itemName(eq.title))}</small></span>
        </button>
        <div class="chips">
          <span class="chip chip-coins" title="Монеты"><i>🪙</i><b data-cur="coins">${UI.fmt(st.player.coins)}</b></span>
          <span class="chip chip-crystals" title="Кристаллы"><i>💎</i><b data-cur="crystals">${UI.fmt(st.player.crystals)}</b></span>
          <button class="chip chip-chest ${st.chests > 0 ? 'has' : 'empty'}" data-action="open-chest" title="Открыть сундук" aria-label="Открыть сундук"><i>🎁</i><b data-cur="chests">${st.chests}</b></button>
        </div>
        <button class="btn btn-icon btn-ghost" data-action="open-settings" aria-label="Настройки">⚙</button>
      </div>
    </header>`;
  };

  UI.refreshCurrencyChips = function () {
    const st = S.state;
    document.querySelectorAll('[data-cur="coins"]').forEach(el => { el.textContent = UI.fmt(st.player.coins); });
    document.querySelectorAll('[data-cur="crystals"]').forEach(el => { el.textContent = UI.fmt(st.player.crystals); });
    document.querySelectorAll('[data-cur="chests"]').forEach(el => { el.textContent = st.chests; });
    document.querySelectorAll('.chip-chest').forEach(el => { el.classList.toggle('has', st.chests > 0); el.classList.toggle('empty', st.chests <= 0); });
  };

  UI.paint = function (root) {
    root = root || document;
    try { A.paintItemArts(root); A.paintAvatars(root); } catch (e) { console.warn('paint error', e); }
    if (UI.paintHeroPicks) UI.paintHeroPicks(root);
    if (UI.paintHudPortraits) UI.paintHudPortraits(root);
    UI.refreshCurrencyChips(); UI.timerTick();
  };

  UI.timerTick = function () {
    const st = S.state;
    const season = S.seasonTime(), day = S.dayProgress();
    document.querySelectorAll('[data-timer="season"]').forEach(el => { el.textContent = season.label; });
    document.querySelectorAll('[data-timer="season-short"]').forEach(el => { el.textContent = season.short; });
    document.querySelectorAll('[data-timer="day"]').forEach(el => { el.textContent = day.label; });
    document.querySelectorAll('[data-timer="pass-tier"]').forEach(el => { el.textContent = S.passTier(); });
  };

  /* ─────────────── Тосты ─────────────── */
  UI.toast = function (text, type, icon) {
    const root = UI.$('toastRoot'); if (!root) return;
    const el = document.createElement('div'); el.className = 'toast toast-' + (type || 'info');
    el.innerHTML = `<span class="toast-ic">${icon || (type === 'error' ? '⚠️' : type === 'success' ? '✅' : '✨')}</span><span class="toast-text">${UI.esc(text)}</span>`;
    root.appendChild(el);
    while (root.children.length > 4) root.removeChild(root.firstElementChild);
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => { el.classList.remove('in'); el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 3000);
  };

  /* ─────────────── Конфетти ─────────────── */
  UI.confetti = function (count, colors) {
    const layer = UI.$('fxLayer'); if (!layer) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cols = colors || ['#ffd166', '#ff7f6e', '#7fe4ff', '#c7b8ff', '#9bffb0', '#fff1cf'];
    const n = count || 60;
    for (let i = 0; i < n; i++) {
      const s = document.createElement('i'); s.className = 'confetti';
      s.style.left = (Math.random() * 100) + 'vw'; s.style.background = cols[i % cols.length];
      s.style.setProperty('--x', ((Math.random() - 0.5) * 220) + 'px'); s.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      s.style.animationDelay = (Math.random() * 0.35) + 's'; s.style.animationDuration = (1.9 + Math.random() * 1.4) + 's';
      s.style.width = (5 + Math.random() * 6) + 'px'; s.style.height = (8 + Math.random() * 9) + 'px';
      layer.appendChild(s); setTimeout(() => s.remove(), 3800);
    }
  };

  /* ─────────────── Модальные окна ─────────────── */
  UI.openModal = function (html, opts) {
    opts = opts || {};
    UI.modalOpts = opts;
    const root = UI.$('modalRoot');
    root.innerHTML = `<div class="modal-backdrop ${opts.className || ''}" data-modal-backdrop="1"><div class="modal-panel ${opts.panelClass || ''}" role="dialog" aria-modal="true">${opts.dismissible === false ? '' : '<button class="modal-close" type="button" data-action="close-modal" aria-label="Закрыть">✕</button>'}${html}</div></div>`;
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => { if (root.firstElementChild) root.firstElementChild.classList.add('open'); });
    UI.paint(root);
    const focus = root.querySelector('[data-autofocus], .modal-panel button');
    if (focus && !opts.noFocus) setTimeout(() => { try { focus.focus({ preventScroll: true }); } catch (_) {} }, 60);
  };
  UI.closeModal = function (trigger) {
    const root = UI.$('modalRoot'); const opts = UI.modalOpts;
    UI.modalOpts = null; root.innerHTML = ''; document.body.classList.remove('modal-open');
    if (opts && opts.onClose && trigger !== 'silent') { try { opts.onClose(); } catch (e) { console.warn(e); } }
  };

  UI.confirm = function (opts) {
    UI.openModal(`<div class="modal-head"><span class="modal-eyebrow">${UI.esc(opts.eyebrow || 'Подтверждение')}</span><h3>${UI.esc(opts.title)}</h3></div>
      <p class="modal-text">${UI.esc(opts.text || '')}</p>
      <div class="modal-actions"><button class="btn btn-ghost" type="button" data-action="close-modal">${UI.esc(opts.cancelLabel || 'Отмена')}</button>
      <button class="btn ${opts.danger ? 'btn-danger' : 'btn-primary'}" type="button" data-action="confirm-ok" data-autofocus>${UI.esc(opts.confirmLabel || 'Подтвердить')}</button></div>`,
      { onClose: () => { if (opts.onCancel) opts.onCancel(); }, panelClass: 'modal-sm', onConfirm: opts.onConfirm });
  };

  /* ─────────────── Карточки наград и экран получения ─────────────── */
  UI.rewardInfo = function (grantOrReward) {
    if (grantOrReward && grantOrReward.info) return grantOrReward.info;
    return D.rewardInfo(grantOrReward);
  };
  UI.rewardTile = function (info, opts) {
    opts = opts || {}; const rar = info.rarity ? D.RARITY[info.rarity] : null;
    const isItem = info.kind === 'item' && info.itemId;
    const style = `--rc:${info.color || (rar && rar.color) || '#ffd166'}`;
    return `<div class="reward-tile ${isItem ? 'is-item' : ''} ${opts.cls || ''}" style="${style}">
      ${isItem ? UI.itemCanvas(info.itemId) : `<div class="reward-emoji">${info.icon || '✨'}</div>`}
      <div class="reward-tile-body">
        <div class="reward-name">${UI.esc(info.name)}</div>
        <div class="reward-amount">${info.kind === 'item' ? (rar ? rar.label : 'Предмет') : (info.kind === 'chest' ? '×' + (info.amount || 1) : '+' + UI.fmt(info.amount || 1))}</div>
      </div>
    </div>`;
  };

  UI.showReveal = function (opts) {
    // opts: {title, subtitle, grants:[grantObject|info], extras:[strings], note, primaryLabel, onClose, badge}
    const cards = (opts.grants || []).map(g => {
      const info = g.info || UI.rewardInfo(g);
      return `<div class="reveal-card rarity-${info.rarity || 'common'}" style="--rc:${info.color || '#ffd166'}; --i:${(opts.grants || []).indexOf(g)}">
        ${info.kind === 'item' && info.itemId ? UI.itemCanvas(info.itemId) : `<div class="reveal-emoji">${info.icon || '✨'}</div>`}
        <div class="reveal-name">${UI.esc(info.name)}</div>
        <div class="reveal-amount">${info.kind === 'item' ? (info.rarity ? D.RARITY[info.rarity].label : 'Награда') : (info.kind === 'chest' ? '×' + (info.amount || 1) : '+' + UI.fmt(info.amount || 1))}</div>
        ${info.kind === 'item' && info.desc ? `<div class="reveal-desc">${UI.esc(info.desc)}</div>` : ''}
      </div>`;
    }).join('');
    const extras = (opts.extras || []).filter(Boolean).map(x => `<div class="reveal-extra">${x}</div>`).join('');
    const html = `<div class="reveal reveal-${opts.theme || 'gold'}">
      <div class="reveal-rays" aria-hidden="true"></div>
      <div class="reveal-head"><span class="modal-eyebrow">${UI.esc(opts.badge || 'Награда получена')}</span><h2>${opts.title}</h2>${opts.subtitle ? `<p>${UI.esc(opts.subtitle)}</p>` : ''}</div>
      <div class="reveal-cards ${(opts.grants || []).length > 4 ? 'many' : ''}">${cards || '<div class="reveal-emoji big">✨</div>'}</div>
      ${extras ? `<div class="reveal-extras">${extras}</div>` : ''}
      ${opts.note ? `<p class="reveal-note">${UI.esc(opts.note)}</p>` : ''}
      <div class="modal-actions center"><button class="btn btn-primary btn-lg" type="button" data-action="close-modal" data-autofocus>${UI.esc(opts.primaryLabel || 'Отлично!')}</button></div>
    </div>`;
    UI.openModal(html, { className: 'modal-reveal-backdrop', panelClass: 'modal-reveal', dismissible: true, onClose: opts.onClose, noFocus: false });
    UI.confetti(opts.confetti == null ? 55 : opts.confetti, opts.colors);
    if (ML.Audio) ML.Audio.play('unlock', 0);
  };

  /* ─────────────── Настройки (форма) ─────────────── */
  UI.settingsFormHTML = function () {
    const s = S.state.settings;
    const toggle = (key, title, desc) => `<label class="set-row"><span><b>${title}</b><small>${desc}</small></span><span class="switch"><input type="checkbox" data-setting="${key}" ${s[key] ? 'checked' : ''}><i></i></span></label>`;
    return `<div class="settings-form">
      <div class="set-group"><h4>Звук</h4>
        ${toggle('music', 'Музыка', 'Атмосферные синтезированные мелодии')}
        <label class="set-range"><span>Громкость музыки <b data-range-val="musicVolume">${Math.round((s.musicVolume || 0) * 100)}%</b></span><input type="range" min="0" max="1" step="0.05" value="${s.musicVolume}" data-setting-range="musicVolume"></label>
        ${toggle('sfx', 'Звуковые эффекты', 'Удары, награды и способности')}
        <label class="set-range"><span>Громкость эффектов <b data-range-val="sfxVolume">${Math.round((s.sfxVolume || 0) * 100)}%</b></span><input type="range" min="0" max="1" step="0.05" value="${s.sfxVolume}" data-setting-range="sfxVolume"></label>
      </div>
      <div class="set-group"><h4>Игра и изображение</h4>
        ${toggle('shake', 'Тряска камеры', 'Отключает тряску при ударах и взрывах')}
        ${toggle('particles', 'Частицы', 'Меньше эффектов — выше производительность')}
        ${toggle('damageNumbers', 'Числа урона', 'Показывать всплывающие цифры урона')}
        <label class="set-row"><span><b>Сенсорное управление</b><small>Джойстик и кнопки для смартфона</small></span>
          <select class="select" data-setting-select="touchMode"><option value="auto" ${s.touchMode === 'auto' ? 'selected' : ''}>Авто</option><option value="on" ${s.touchMode === 'on' ? 'selected' : ''}>Всегда</option><option value="off" ${s.touchMode === 'off' ? 'selected' : ''}>Выключено</option></select></label>
      </div>
      <div class="set-group"><h4>Сохранение</h4>
        <div class="data-actions"><button class="btn btn-soft btn-sm" type="button" data-action="export-save">📤 Экспорт сохранения</button>
        <button class="btn btn-soft btn-sm" type="button" data-action="import-save">📥 Импорт сохранения</button>
        <button class="btn btn-danger-soft btn-sm" type="button" data-action="ask-reset">🗑 Сбросить прогресс</button></div>
        <input type="file" id="importFile" accept="application/json,.json" class="hidden">
        <p class="set-hint">Прогресс хранится в этом браузере (LocalStorage). ${S.memoryOnly ? '<b>Сейчас хранилище недоступно — прогресс не сохранится после закрытия.</b>' : 'Экспортируйте файл, чтобы перенести его на другое устройство.'}</p>
      </div>
    </div>`;
  };

  UI.openSettings = function () {
    UI.openModal(`<div class="modal-head"><span class="modal-eyebrow">Настройки</span><h3>Настройки игры</h3></div>${UI.settingsFormHTML()}
      <div class="modal-actions"><button class="btn btn-primary" type="button" data-action="close-modal">Готово</button></div>`, { panelClass: 'modal-md' });
  };
})();
