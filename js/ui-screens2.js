/* MANUL & LYS — экраны: магазин, профиль, достижения, задания */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const D = ML.DATA, S = ML.Storage, UI = ML.UI;
  const esc = UI.esc, fmt = UI.fmt;

  /* ─────────────── Магазин ─────────────── */
  const SHOP_TABS = [['all', 'Все'], ['manul', 'Манул'], ['lys', 'Лыс'], ['effects', 'Эффекты'], ['profile', 'Профиль']];
  function shopTabTypes(tab) {
    if (tab === 'manul') return ['skin_manul'];
    if (tab === 'lys') return ['skin_lys'];
    if (tab === 'effects') return ['emote', 'victory', 'spawn'];
    if (tab === 'profile') return ['avatar', 'frame', 'title'];
    return null;
  }
  UI.renderShop = function () {
    const st = S.state, tab = UI.shopTab || 'all', types = shopTabTypes(tab);
    const ids = D.SHOP_ORDER.filter(id => !types || types.includes(D.ITEMS[id].type));
    const priceHTML = price => `${price.coins != null ? `<span class="price price-coins">🪙 ${fmt(price.coins)}</span>` : ''}${price.crystals != null ? `<span class="price price-crystals">💎 ${fmt(price.crystals)}</span>` : ''}`;
    const cards = ids.map(id => {
      const it = D.ITEMS[id], rar = D.RARITY[it.rarity], owned = S.owns(id), equipped = S.isEquipped(id), afford = S.canAfford(it.price);
      const action = owned
        ? (equipped ? `<span class="owned-tag">✓ Экипировано</span>` : `<button class="btn btn-soft btn-sm" type="button" data-action="equip-item" data-item="${id}">Экипировать</button>`)
        : `<button class="btn btn-primary btn-sm" type="button" data-action="shop-buy" data-item="${id}" ${afford ? '' : 'disabled'}>${afford ? 'Купить' : 'Не хватает'}</button>`;
      return `<article class="shop-card rarity-${it.rarity} ${owned ? 'owned' : ''}" style="--rc:${rar.color}">
        <div class="shop-art">${UI.itemCanvas(id)}<span class="rarity-pill">${rar.label}</span>${owned ? '<span class="owned-ribbon">В коллекции</span>' : ''}</div>
        <div class="shop-body"><h3>${esc(it.name)}</h3><p>${esc(it.desc)}</p>
        <div class="shop-foot">${owned ? '<span class="owned-price">✓ Куплено</span>' : `<div class="shop-prices">${priceHTML(it.price)}</div>`}${action}</div></div>
      </article>`;
    }).join('');
    UI.$('shopContent').innerHTML = `
      ${UI.topbar('Магазин косметики')}
      <div class="page-head"><div><span class="eyebrow">Лавка «Лыс и красота»</span><h1>Стиль решает</h1><p>Костюмы Манула, образы Лыс, эмоции, эффекты появления и рамки профиля. Всё покупается только внутриигровыми монетами и кристаллами — реальных платежей здесь нет.</p></div>
      <div class="shop-note">💡 Награды также выпадают из сундуков, а многие предметы входят в Battle Pass.</div></div>
      <div class="tabs">${SHOP_TABS.map(t => `<button class="tab ${tab === t[0] ? 'active' : ''}" type="button" data-action="shop-tab" data-tab="${t[0]}">${t[1]}<span>${D.SHOP_ORDER.filter(id => !shopTabTypes(t[0]) || shopTabTypes(t[0]).includes(D.ITEMS[id].type)).length}</span></button>`).join('')}</div>
      <div class="shop-grid">${cards}</div>
      <p class="page-footnote">Товары из магазина можно сразу экипировать в профиле. Купленные вещи остаются с вами навсегда.</p>`;
    UI.paint(UI.$('shopContent'));
  };

  /* ─────────────── Профиль ─────────────── */
  function ownedIconFor(id) {
    const it = D.ITEMS[id]; if (!it) return '';
    if (it.price) return '🛍️ В магазине';
    for (const t of D.PASS_TIERS) { if (t.free.type === 'item' && t.free.itemId === id) return '🎫 Free Pass · тир ' + (D.PASS_TIERS.indexOf(t) + 1); if (t.premium.type === 'item' && t.premium.itemId === id) return '👑 Premium Pass · тир ' + (D.PASS_TIERS.indexOf(t) + 1); }
    return '🥟 Секрет Пельменного Духа';
  }
  UI.renderProfile = function () {
    const st = S.state, lvl = S.levelProgress(), passTier = S.passTier(), tab = UI.profileTab || 'wardrobe', wtab = UI.wardrobeType || 'skin_manul';
    const s = st.stats, timeStr = (() => { const sec = Math.round(s.playSeconds || 0), h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60); return h > 0 ? h + ' ч ' + m + ' мин' : m + ' мин'; })();
    const statCards = [['Походов', s.runs, '🧭'], ['Побед', s.chapterWins, '🏆'], ['Боссов побеждено', s.bossKills, '👑'], ['Врагов побеждено', s.kills, '⚔️'], ['Лучшая серия', '×' + Math.min(9, s.bestCombo || 0), '🌀'], ['Секретов найдено', s.secretsFound, '🔎'], ['Сундуков открыто', s.chestsOpened, '🎁'], ['Монет заработано', fmt(s.coinsEarned), '🪙'], ['Время в походах', timeStr, '⏱️'], ['Глав с 3 звёздами', s.threeStarWins, '⭐']];
    const mm = S.heroMastery('manul'), lm = S.heroMastery('lys');
    let body = '';
    if (tab === 'wardrobe') {
      const typeTabs = D.TYPE_ORDER.map(t => `<button class="tab tab-sm ${wtab === t ? 'active' : ''}" type="button" data-action="wardrobe-tab" data-tab="${t}">${D.TYPE_LABELS[t]}</button>`).join('');
      const ids = Object.keys(D.ITEMS).filter(id => D.ITEMS[id].type === wtab).sort((a, b) => (S.owns(b) ? 1 : 0) - (S.owns(a) ? 1 : 0));
      const cards = ids.map(id => {
        const it = D.ITEMS[id], rar = D.RARITY[it.rarity], owned = S.owns(id), eq = S.isEquipped(id);
        return `<article class="wardrobe-card rarity-${it.rarity} ${owned ? '' : 'locked'} ${eq ? 'equipped' : ''}" style="--rc:${rar.color}">
          <div class="wardrobe-art">${UI.itemCanvas(id)}${eq ? '<span class="equipped-ribbon">Надето</span>' : (!owned ? '<span class="lock-ribbon">🔒</span>' : '')}</div>
          <div class="wardrobe-body"><span class="rarity-pill">${rar.label}</span><h4>${esc(it.name)}</h4><p>${esc(it.desc)}</p>
          <div class="wardrobe-foot">${owned ? (eq ? '<span class="owned-tag">✓ Экипировано</span>' : `<button class="btn btn-soft btn-sm" type="button" data-action="equip-item" data-item="${id}">Экипировать</button>`) : `<span class="howto">${ownedIconFor(id)}</span>`}</div></div>
        </article>`;
      }).join('');
      body = `<div class="tabs tabs-wrap">${typeTabs}</div><div class="wardrobe-grid">${cards}</div>`;
    } else {
      const relics = Object.keys(D.RELICS).map(id => {
        const r = D.RELICS[id], b = D.BIOME_BY_ID[r.chapter], have = st.collection.relics.includes(id), boss = D.BOSSES[b.boss];
        return `<article class="relic-card ${have ? 'have' : ''}">
          <div class="relic-icon">${have ? r.icon : '❔'}</div>
          <div class="relic-body"><span class="rarity-pill">${have ? 'Реликвия получена' : 'Ещё не найдена'}</span><h4>${have ? esc(r.name) : '???'}</h4>
          <p>${have ? esc(r.lore) : `Победи Хранителя главы «${esc(b.name)}» — ${esc(boss.name)}, ${esc(boss.title)}.`}</p></div>
        </article>`;
      }).join('');
      body = `<div class="collection-head"><h3>Наследие Степи</h3><span>${st.collection.relics.length} из ${Object.keys(D.RELICS).length} реликвий</span></div><div class="relics-grid">${relics}</div>
        <div class="collection-note">🥟 Реликвии выдаются за первое прохождение глав. Секретная глава «Звёздный Оазис» открывается, когда найдены звёздные слёзы в трёх основных главах.</div>`;
    }
    UI.$('profileContent').innerHTML = `
      ${UI.topbar('Профиль')}
      <section class="profile-hero">
        <div class="profile-id">
          <button class="profile-avatar-btn" type="button" data-action="nav" data-screen="profile" aria-label="Аватар">${UI.avatarHTML(st.equipped.avatar, st.equipped.frame, 'avatar-xl')}</button>
          <div class="profile-id-tx">
            <span class="eyebrow">Странник Степи${st.meta.dailyBonusDate ? '' : ' · новичок'}</span>
            <h1>${esc(st.player.name)} <button class="edit-name-btn" type="button" data-action="edit-name" aria-label="Изменить имя">✎</button></h1>
            <div class="profile-title">${esc(UI.itemName(st.equipped.title))}</div>
            <div class="profile-level"><div class="bar bar-gold"><i style="width:${Math.round(lvl.pct * 100)}%"></i></div><span>Ур. <b>${lvl.level}</b> · ${fmt(lvl.xp)} / ${fmt(lvl.need)} XP</span></div>
            <div class="mastery-chips"><span>🐾 Манул · мастерство ${mm.level}</span><span>🦊 Лыс · мастерство ${lm.level}</span><span>🎫 Pass · тир ${passTier}</span></div>
          </div>
        </div>
        <div class="profile-quick">
          <div><small>Монеты</small><b>🪙 ${fmt(st.player.coins)}</b></div><div><small>Кристаллы</small><b>💎 ${fmt(st.player.crystals)}</b></div><div><small>Сундуки</small><b>🎁 ${st.chests}</b></div>
          <button class="btn btn-soft btn-sm" type="button" data-action="open-chest" ${st.chests > 0 ? '' : 'disabled'}>Открыть сундук</button>
        </div>
      </section>
      <div class="stats-grid">${statCards.map(c => `<div class="stat-card"><span class="stat-ic">${c[2]}</span><b>${c[1]}</b><small>${c[0]}</small></div>`).join('')}</div>
      <div class="tabs profile-tabs"><button class="tab ${tab === 'wardrobe' ? 'active' : ''}" type="button" data-action="profile-tab" data-tab="wardrobe">👗 Гардероб</button><button class="tab ${tab === 'collection' ? 'active' : ''}" type="button" data-action="profile-tab" data-tab="collection">🏺 Коллекция</button></div>
      <section class="profile-body">${body}</section>`;
    UI.paint(UI.$('profileContent'));
  };

  /* ─────────────── Достижения ─────────────── */
  UI.renderAchievements = function () {
    const list = S.getAchievements(), filter = UI.achFilter || 'all';
    const shown = list.filter(a => filter === 'all' ? true : filter === 'done' ? a.claimed : filter === 'ready' ? (a.done && !a.claimed) : (!a.claimed && !a.done));
    const claimed = list.filter(a => a.claimed).length, ready = list.filter(a => a.done && !a.claimed).length;
    const counts = { all: list.length, done: claimed, ready, progress: list.length - claimed - ready };
    const filters = [['all', 'Все'], ['progress', 'В процессе'], ['ready', 'Можно получить'], ['done', 'Получено']];
    const cards = shown.map(a => {
      const info = D.rewardInfo(a.def.reward), rar = info.kind === 'item' ? D.RARITY[info.rarity] : null;
      const btn = a.claimed ? `<span class="owned-tag">✓ Получено</span>` : a.done ? `<button class="btn btn-primary btn-sm" type="button" data-action="claim-achievement" data-id="${a.def.id}">Забрать награду</button>` : `<span class="ach-status">${fmt(a.progress)} / ${fmt(a.goal)}</span>`;
      return `<article class="ach-card ${a.claimed ? 'claimed' : ''} ${a.done && !a.claimed ? 'ready' : ''}">
        <div class="ach-icon">${a.def.icon}</div>
        <div class="ach-body"><div class="ach-head"><h3>${esc(a.def.title)}</h3><span class="ach-reward" style="--rc:${info.color}">${info.icon} ${info.kind === 'item' ? esc(info.name) : '+' + fmt(info.amount)}</span></div>
        <p>${esc(a.def.desc)}</p>
        <div class="bar bar-ach ${a.done ? 'full' : ''}"><i style="width:${Math.round(a.pct * 100)}%"></i></div>
        <div class="ach-foot"><span>${fmt(a.progress)} / ${fmt(a.goal)}</span>${btn}</div></div>
      </article>`;
    }).join('') || `<div class="empty-state"><span>🏆</span><h3>Здесь пока пусто</h3><p>${filter === 'ready' ? 'Пока нет достижений с готовой наградой. Продолжайте поход!' : 'Нет достижений в этой категории.'}</p></div>`;
    UI.$('achievementsContent').innerHTML = `
      ${UI.topbar('Достижения')}
      <div class="page-head"><div><span class="eyebrow">Летопись подвигов</span><h1>${claimed} из ${list.length} получено</h1><p>Достижения фиксируют ваш путь в MANUL &amp; LYS. За каждое — монеты или кристаллы. Не забудьте забрать награды!</p></div>
      <div class="ach-summary"><div><b>${ready}</b><small>готово к получению</small></div><div class="bar bar-gold bar-lg"><i style="width:${Math.round(claimed / list.length * 100)}%"></i></div></div></div>
      <div class="tabs">${filters.map(f => `<button class="tab ${filter === f[0] ? 'active' : ''}" type="button" data-action="ach-filter" data-filter="${f[0]}">${f[1]}<span>${counts[f[0]]}</span></button>`).join('')}</div>
      <div class="ach-grid">${cards}</div>`;
    UI.paint(UI.$('achievementsContent'));
  };

  /* ─────────────── Задания ─────────────── */
  UI.renderQuests = function () {
    const tab = UI.questsTab || 'daily', scope = tab === 'daily' ? 'daily' : 'weekly';
    const list = S.getQuests(scope), dailyReady = S.dailyBonusAvailable(), day = S.dayProgress(), season = S.seasonTime();
    const readyCount = (sc) => S.getQuests(sc).filter(q => q.done && !q.claimed).length;
    const rows = list.map(q => {
      const info = D.rewardInfo(q.def.reward);
      const action = q.claimed ? `<span class="owned-tag">✓ Получено</span>` : q.done ? `<button class="btn btn-primary btn-sm" type="button" data-action="claim-quest" data-scope="${scope}" data-id="${q.def.id}">Забрать награду</button>` : `<span class="quest-progress-text">${fmt(q.progress)} / ${fmt(q.goal)}</span>`;
      return `<article class="quest-card ${q.claimed ? 'claimed' : ''} ${q.done && !q.claimed ? 'ready' : ''}">
        <div class="quest-ic">${scope === 'daily' ? '☀️' : '📅'}</div>
        <div class="quest-body"><div class="quest-head"><h3>${esc(q.def.title)}</h3><span class="quest-reward" style="--rc:${info.color}">${info.icon} ${info.kind === 'item' ? esc(info.name) : (info.kind === 'chest' ? '×' + info.amount + ' сундук' : '+' + fmt(info.amount) + (info.kind === 'crystals' ? ' кристаллов' : info.kind === 'coins' ? ' монет' : ' опыта Pass'))}</span></div>
        <p>${esc(q.def.desc)}</p><div class="bar bar-quest ${q.done ? 'full' : ''}"><i style="width:${Math.round(q.pct * 100)}%"></i></div>
        <div class="quest-foot"><span>${fmt(q.progress)} / ${fmt(q.goal)}</span>${action}</div></div>
      </article>`;
    }).join('');
    UI.$('questsContent').innerHTML = `
      ${UI.topbar('Задания')}
      <div class="page-head"><div><span class="eyebrow">Лагерь у костра</span><h1>Задания и награды</h1><p>Ежедневные задания обновляются каждый день, еженедельные — по понедельникам. Не забывайте про подарок дня!</p></div>
      <div class="daily-bonus ${dailyReady ? 'ready' : ''}">
        <div class="daily-gift">${dailyReady ? '🎁' : '✅'}</div>
        <div><b>${dailyReady ? 'Ежедневный подарок ждёт' : 'Подарок уже получен'}</b><small>${dailyReady ? `+${D.DAILY_BONUS.coins} 🪙 · +${D.DAILY_BONUS.crystals} 💎 · сундук · +${D.DAILY_BONUS.passXp} XP пропуска` : `Следующий через ${day.label}`}</small></div>
        <button class="btn btn-primary btn-sm" type="button" data-action="claim-daily-bonus" ${dailyReady ? '' : 'disabled'}>${dailyReady ? 'Забрать' : 'Получено'}</button>
      </div></div>
      <div class="tabs"><button class="tab ${tab === 'daily' ? 'active' : ''}" type="button" data-action="quests-tab" data-tab="daily">☀️ Ежедневные<span>${readyCount('daily') || list.length}</span></button><button class="tab ${tab === 'weekly' ? 'active' : ''}" type="button" data-action="quests-tab" data-tab="weekly">📅 Еженедельные<span>${readyCount('weekly') || S.getQuests('weekly').length}</span></button></div>
      <div class="quests-reset">${scope === 'daily' ? `До обновления ежедневных заданий: <b data-timer="day">${day.label}</b>` : `До обновления еженедельных заданий: <b>${Math.max(1, Math.ceil((S.seasonEnd() - Date.now()) / 60000)) > 0 ? Math.max(1, 7 - ((new Date().getDay() + 6) % 7)) : 7} дн.</b> · Неделя ${esc(S.weekKey())}`}</div>
      <div class="quest-list">${rows}</div>
      <p class="page-footnote">Прогресс заданий засчитывается после завершения похода (победой или поражением), а открытие сундуков и получение ежедневного подарка — сразу.</p>`;
    UI.paint(UI.$('questsContent'));
  };
})();
