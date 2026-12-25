/* MANUL & LYS — экраны: меню, карта приключений, Battle Pass */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const D = ML.DATA, S = ML.Storage, A = ML.Art, UI = ML.UI;
  const esc = UI.esc, fmt = UI.fmt;

  const BIOME_ICONS = { ch1: '🌾', ch2: '🪷', ch3: '❄️', ch4: '🌆', ch5: '✨' };
  const HERO_ABILITY_ICONS = { paw: '🐾', roll: '🌀', crown: '👑', foxfire: '🔥', blink: '🌫️', fan: '🎇' };

  UI.menuBarks = function () {
    const bq = []; ['daily', 'weekly'].forEach(scope => S.getQuests(scope).forEach(q => { if (q.done && !q.claimed) bq.push(q); }));
    const aq = S.achievements ? 0 : 0;
    return { quests: bq.length, ach: S.achievementReadyCount() };
  };

  UI.continueBiome = function () {
    const st = S.state;
    const open = D.BIOMES.find(b => st.chapters[b.id].unlocked && !st.chapters[b.id].cleared);
    if (open) return open;
    const secret = D.BIOMES.find(b => b.secret && st.chapters[b.id].unlocked && !st.chapters[b.id].cleared);
    return secret || null;
  };

  UI.renderMenu = function () {
    const st = S.state, lvl = S.levelProgress(), pass = S.passProgress(), season = S.seasonTime(), qm = UI.menuBarks();
    const passCount = S.passClaimable('free').length + (st.pass.premium ? S.passClaimable('premium').length : 0);
    const next = UI.continueBiome();
    const lastUnlocked = [...D.BIOMES].reverse().find(b => st.chapters[b.id].unlocked) || D.BIOMES[0];
    const contText = next ? `${next.chapter} · ${next.name}` : (lastUnlocked ? `${lastUnlocked.chapter} · ${lastUnlocked.name}` : 'Начать поход');
    const tile = (screen, icon, label, sub, badge, cls) => `<button class="menu-tile ${cls || ''}" type="button" data-action="nav" data-screen="${screen}"><span class="menu-tile-ic">${icon}</span><span class="menu-tile-tx"><b>${label}</b><small>${sub}</small></span>${badge ? `<i class="dot-badge">${badge}</i>` : ''}</button>`;
    UI.$('menuContent').innerHTML = `
      ${UI.topbar('', { noBack: true, isMenu: true })}
      <div class="menu-left">
        <div class="menu-eyebrow"><span class="pulse-dot"></span> Сезон 1 · Неоновая Степь</div>
        <h1 class="logo" aria-label="MANUL and LYS"><span class="logo-m">MANUL</span><span class="logo-amp">&amp;</span><span class="logo-l">LYS</span></h1>
        <div class="logo-sub">Тропа Лунных Огней</div>
        <p class="menu-tagline">Суровый манул, хитрая лиса и пять погасших огней. Зажги их — или хотя бы не дай Лыс съесть все пельмени.</p>
        <div class="menu-cta" id="menuCta">
          <button class="btn btn-primary btn-hero" type="button" data-action="go-adventure"><span class="btn-hero-ic">▶</span><span class="btn-hero-tx"><b>В приключение</b><small>${esc(contText)}</small></span></button>
          <div class="menu-grid">
            ${tile('pass', '🎫', 'Battle Pass', `Ур. ${pass.tier} / ${D.PASS_MAX_TIER} · Сезон 1`, passCount, 'tile-pass')}
            ${tile('shop', '🛍️', 'Магазин', 'Костюмы, образы и эффекты')}
            ${tile('profile', '👤', 'Профиль', `Ур. ${st.player.level} · ${esc(UI.itemName(st.equipped.avatar) ? 'Гардероб' : '')}`)}
            ${tile('quests', '📜', 'Задания', S.dailyBonusAvailable() ? 'Доступен ежедневный бонус!' : 'Ежедневные и еженедельные', qm.quests + (S.dailyBonusAvailable() ? 1 : 0))}
            ${tile('achievements', '🏆', 'Достижения', `${S.getAchievements().filter(a => a.claimed).length} из ${D.ACHIEVEMENTS.length} получено`, qm.ach)}
            <button class="menu-tile tile-daily ${S.dailyBonusAvailable() ? 'ready' : ''}" type="button" data-action="claim-daily-bonus"><span class="menu-tile-ic">🎁</span><span class="menu-tile-tx"><b>${S.dailyBonusAvailable() ? 'Ежедневный подарок' : 'Подарок получен'}</b><small>${S.dailyBonusAvailable() ? '+40 🪙 · +15 💎 · сундук' : 'Возвращайся завтра'}</small></span>${S.dailyBonusAvailable() ? '<i class="dot-badge">!</i>' : ''}</button>
          </div>
        </div>
        <div class="menu-season">
          <div class="menu-season-row"><span>Уровень <b>${lvl.level}</b></span><span>${fmt(lvl.xp)} / ${fmt(lvl.need)} XP</span></div>
          <div class="bar bar-gold"><i style="width:${Math.round(lvl.pct * 100)}%"></i></div>
          <div class="menu-season-foot"><span>До конца сезона: <b data-timer="season">${season.label}</b></span><span>Тир пропуска: <b>${pass.tier}</b> / ${D.PASS_MAX_TIER}</span></div>
        </div>
      </div>
      <div class="menu-foot">
        <button class="link-btn" type="button" data-action="show-story">История мира</button><span>·</span>
        <button class="link-btn" type="button" data-action="show-controls">Как играть</button><span>·</span>
        <span>MANUL &amp; LYS · v1.0 · прогресс сохраняется автоматически</span>
      </div>`;
    UI.paint(UI.$('menuContent'));
    if (UI.showMenuGreeting) UI.showMenuGreeting();
  };

  UI.menuGreet = function () {
    const line = D.IDLE_BARKS[Math.floor(Math.random() * D.IDLE_BARKS.length)];
    UI.toast(D.SPEAKER_NAMES[line.who] + ': ' + line.text, 'info', line.who === 'manul' ? '🐾' : '🦊');
    if (ML.Audio) ML.Audio.play('emote', 100);
  };

  /* ─────────────── Карта приключений ─────────────── */
  UI.paintHeroPicks = function (root) {
    (root || document).querySelectorAll('canvas[data-hero-pick]').forEach(cv => {
      const hero = cv.dataset.heroPick, skin = cv.dataset.skin;
      cv.width = 360; cv.height = 260;
      const ctx = cv.getContext('2d'); ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.clearRect(0, 0, 180, 130);
      const g = ctx.createRadialGradient(90, 114, 6, 90, 114, 80); g.addColorStop(0, hero === 'manul' ? 'rgba(255,191,105,.34)' : 'rgba(255,127,110,.32)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 180, 130);
      ctx.fillStyle = 'rgba(0,0,0,.26)'; ctx.beginPath(); ctx.ellipse(90, 123, 44, 10, 0, 0, Math.PI * 2); ctx.fill();
      A.drawHero(ctx, hero, 90, 126, { skinId: skin, scale: hero === 'manul' ? 0.96 : 1.0, t: 1.2, state: 'idle' });
    });
  };

  UI.renderAdventure = function () {
    const st = S.state;
    let sel = UI.selectedChapter;
    if (!sel || !st.chapters[sel] || !st.chapters[sel].unlocked) {
      const cont = UI.continueBiome(); const unlocked = D.BIOMES.filter(b => st.chapters[b.id].unlocked);
      sel = cont ? cont.id : (unlocked[unlocked.length - 1] || D.BIOMES[0]).id;
    }
    UI.selectedChapter = sel;
    let hero = UI.startHero || st.meta.lastHero || 'manul'; if (!D.HEROES[hero]) hero = 'manul'; UI.startHero = hero;
    const biome = D.BIOME_BY_ID[sel], bc = st.chapters[sel];
    const tears = S.starTearCount(), maxTears = D.BIOME_BY_ID.ch5.requiresStars || 3;

    const heroCard = hid => {
      const h = D.HEROES[hid], m = S.heroMastery(hid), active = hero === hid, skin = st.equipped[hid === 'manul' ? 'manulSkin' : 'lysSkin'];
      const stats = hid === 'manul' ? [['Здоровье', 94], ['Урон', 86], ['Скорость', 62]] : [['Здоровье', 56], ['Урон', 80], ['Скорость', 98]];
      const skillIcon = id => HERO_ABILITY_ICONS[(h.attack.icon)] + ' ' + h.attack.name + ' · ' + HERO_ABILITY_ICONS[h.skill.icon] + ' ' + h.skill.name;
      return `<button class="hero-card hero-${hid} ${active ? 'selected' : ''}" type="button" data-action="pick-hero" data-hero="${hid}" aria-pressed="${active}">
        <div class="hero-card-top"><span class="hero-role">${esc(h.role)}</span><span class="hero-mastery">Мастерство ${m.level}</span></div>
        <canvas class="hero-pick-art" data-hero-pick="${hid}" data-skin="${skin}" aria-hidden="true"></canvas>
        <div class="hero-card-name"><h3>${esc(h.name)}</h3><span>${esc(h.title)}</span></div>
        <p class="hero-quote">«${esc(h.tag)}»</p>
        <div class="hero-stats">${stats.map(s => `<div class="stat-line"><span>${s[0]}</span><div class="bar"><i style="width:${s[1]}%"></i></div></div>`).join('')}</div>
        <div class="hero-abilities">
          <div><b>${HERO_ABILITY_ICONS[h.attack.icon]} ${esc(h.attack.name)}</b><small>Атака</small></div>
          <div><b>${HERO_ABILITY_ICONS[h.skill.icon]} ${esc(h.skill.name)}</b><small>Способность · ${esc(h.skill.cdShort)}</small></div>
          <div><b>${HERO_ABILITY_ICONS[h.ult.icon]} ${esc(h.ult.name)}</b><small>Суперудар</small></div>
        </div>
        <div class="hero-passive"><b>Пассивно · ${esc(h.passive.name)}</b><span>${esc(h.passive.desc)}</span></div>
        <div class="hero-pick-mark">${active ? '✓ Выбран' : 'Выбрать'}</div>
      </button>`;
    };

    const chapterCard = b => {
      const c = st.chapters[b.id], locked = !c.unlocked, prev = D.BIOMES[b.index - 2];
      let lockText = '';
      if (locked) lockText = b.secret ? `Нужны 3 звёздные слезы (у тебя ${tears} из ${maxTears})` : `Пройди «${prev ? prev.name : ''}»`;
      const stars = [1, 2, 3].map(i => `<span class="star ${i <= (c.bestStars || 0) ? 'on' : ''}">★</span>`).join('');
      return `<button class="chapter-card ${b.secret ? 'is-secret' : ''} ${sel === b.id ? 'selected' : ''} ${locked ? 'locked' : ''} ${c.cleared ? 'cleared' : ''}" type="button" data-action="select-chapter" data-chapter="${b.id}" ${locked ? 'disabled' : ''} style="--cb:${b.colors.base};--cd:${b.colors.dark};--cl:${b.colors.light};--ca:${b.colors.accent}">
        <div class="chapter-thumb">
          <span class="chapter-icon">${BIOME_ICONS[b.id] || '🔥'}</span>
          <span class="chapter-num">${esc(b.chapter)}</span>
          ${locked ? `<span class="chapter-lock">🔒</span>` : ''}
          ${c.cleared ? `<span class="chapter-done">✓ Пройдено ${c.clearedCount > 1 ? '×' + c.clearedCount : ''}</span>` : ''}
          ${b.secret ? `<span class="chapter-secret-tag">Секрет</span>` : ''}
        </div>
        <div class="chapter-body">
          <div class="chapter-head"><h3>${esc(b.name)}</h3><span class="diff diff-${b.diffLevel}">${esc(b.difficulty)}</span></div>
          <p>${locked ? esc(lockText) : esc(b.tagline)}</p>
          <div class="chapter-meta">${locked ? `<span class="lock-hint">🔒 Закрыто</span>` : `<span class="stars">${stars}</span><span class="chapter-best">${c.bestScore ? 'Рекорд: ' + fmt(c.bestScore) : 'Ещё не пройдено'}</span>`}</div>
        </div>
      </button>`;
    };

    const readStars = '<span class="star on">★</span>'.repeat(bc.bestStars || 0) + '<span class="star">★</span>'.repeat(3 - (bc.bestStars || 0));
    const startLabel = bc.cleared ? 'Пройти ещё раз' : 'Начать поход';
    UI.$('adventureContent').innerHTML = `
      ${UI.topbar('Карта приключений')}
      <div class="page-head">
        <div><span class="eyebrow">Выбор героя и главы</span><h1>Кто идёт по тропе?</h1><p>В походе можно переключаться между Манулом и Лыс в любой момент. Начни тем, кем удобнее, — второй всегда прикроет.</p></div>
        <div class="tears-counter" title="Звёздные слезы открывают секретную главу"><span class="tears-star">★</span><div><b>${tears} / ${maxTears}</b><small>звёздные слёзы</small></div></div>
      </div>
      <div class="hero-picks">${heroCard('manul')}${heroCard('lys')}</div>
      <section class="chapters-section">
        <div class="section-head"><h2>Главы похода</h2><span class="section-note">${D.BIOMES.filter(b => st.chapters[b.id].cleared).length} из ${D.BIOMES.length} глав пройдено</span></div>
        <div class="chapters-grid">${D.BIOMES.map(chapterCard).join('')}</div>
      </section>
      <section class="briefing-card" style="--cb:${biome.colors.base};--ca:${biome.colors.ui}">
        <div class="briefing-main">
          <span class="eyebrow">${esc(biome.chapter)} · ${esc(biome.difficulty)}</span>
          <h2>${BIOME_ICONS[biome.id] || '🔥'} ${esc(biome.name)}</h2>
          <p>${esc(biome.desc)}</p>
          <div class="briefing-objectives">
            <div><span class="obj-ic">🔥</span><b>Зажечь 3 костра</b><small>Разбей лагеря врагов: каждый костёр лечит обоих героев</small></div>
            <div><span class="obj-ic">✦</span><b>Собрать 3 осколка</b><small>Осколки охраняют стражи у древних алтарей</small></div>
            <div><span class="obj-ic">👑</span><b>Победить Хранителя</b><small>${esc(D.BOSSES[biome.boss].name)} · ${esc(D.BOSSES[biome.boss].title)}</small></div>
          </div>
          <div class="briefing-bonus"><span>Тайники главы:</span> <b>★ звёздная слеза</b> и <b>🥟 пельменный схрон</b> спрятаны за проходимыми зарослями. <span class="stars-inline">${readStars}</span></div>
        </div>
        <div class="briefing-cta">
          <div class="briefing-hero">Стартовый герой: <b>${esc(D.HEROES[hero].name)}</b> <small>${esc(D.HEROES[hero].role)}</small></div>
          <button class="btn btn-primary btn-xl" type="button" data-action="start-run" data-autofocus><span class="btn-ic">⚔</span>${startLabel}</button>
          <button class="link-btn" type="button" data-action="show-controls">Управление и способности</button>
        </div>
      </section>`;
    UI.paint(UI.$('adventureContent'));
  };

  /* ─────────────── Battle Pass ─────────────── */
  UI.passCard = function (track, tier, reward, currentTier) {
    const st = S.state, info = D.rewardInfo(reward), claimed = st.pass.claimed[track].includes(tier), reached = tier <= S.passTier();
    const lockedPrem = track === 'premium' && !st.pass.premium;
    const avail = reached && !claimed && !lockedPrem && tier <= S.passTier();
    const isItem = info.kind === 'item' && info.itemId;
    const rar = info.rarity || 'common';
    const cls = ['pass-card', 'pass-' + track, 'rarity-' + rar, claimed ? 'claimed' : '', avail ? 'avail' : '', (reached && !claimed && lockedPrem) ? 'prem-locked' : '', !reached ? 'locked' : ''].join(' ');
    const inner = `${isItem ? UI.itemCanvas(info.itemId) : `<div class="pass-emoji">${info.icon || '✨'}</div>`}
      <div class="pass-card-tx"><b>${esc(info.name)}</b><small>${info.kind === 'item' ? D.RARITY[rar].label : (info.kind === 'chest' ? 'Сундук ×' + (info.amount || 1) : (info.kind === 'coins' ? '+' + fmt(info.amount) + ' монет' : info.kind === 'crystals' ? '+' + fmt(info.amount) + ' кристаллов' : '+' + fmt(info.amount)))}</small></div>
      ${claimed ? '<span class="pass-check">✓</span>' : ''}${(lockedPrem && reached) ? '<span class="pass-lock">🔒</span>' : ''}`;
    if (avail) return `<button class="${cls}" type="button" data-action="claim-pass" data-track="${track}" data-tier="${tier}" aria-label="Получить награду: ${esc(info.name)}">${inner}</button>`;
    return `<div class="${cls}">${inner}</div>`;
  };

  UI.renderPass = function () {
    const st = S.state, prog = S.passProgress(), tier = prog.tier, season = S.seasonTime();
    const freeClaims = S.passClaimable('free'), premClaims = st.pass.premium ? S.passClaimable('premium') : [];
    const totalClaimed = S.passClaimedCount(), totalAvail = D.PASS_MAX_TIER * (st.pass.premium ? 2 : 1);
    const cols = D.PASS_TIERS.map((t, i) => {
      const n = i + 1, cur = n === tier ? 'current' : '', reached = n <= tier ? 'reached' : '';
      return `<div class="pass-col ${cur} ${reached}" data-tier="${n}">
        <div class="pass-tier-badge">${n}</div>
        ${UI.passCard('premium', n, t.premium, tier)}
        ${UI.passCard('free', n, t.free, tier)}
      </div>`;
    }).join('');
    UI.$('passContent').innerHTML = `
      ${UI.topbar('Battle Pass')}
      <section class="pass-hero">
        <div class="pass-hero-main">
          <span class="eyebrow">Сезон 1 · 40 уровней</span>
          <h1>Неоновая Степь</h1>
          <p>Тёплые огни, холодный неон и 80 наград. Каждый поход, задание и сундук приближают следующий тир. Premium в этой игре — <b>бесплатный демо-режим</b>, без каких-либо платежей.</p>
          <div class="pass-progress-row">
            <div class="pass-tier-big"><small>Уровень</small><b>${tier}</b><span>/ ${D.PASS_MAX_TIER}</span></div>
            <div class="pass-progress-main">
              <div class="pass-progress-top"><span>${tier >= D.PASS_MAX_TIER ? 'Сезон пройден полностью!' : 'До уровня ' + (tier + 1) + ': ' + fmt(prog.need - prog.xpInto) + ' опыта'}</span><span><b>${fmt(st.pass.xp)}</b> / ${fmt(D.PASS_MAX_TIER * D.PASS_XP_PER_TIER)} XP</span></div>
              <div class="bar bar-gold bar-lg"><i style="width:${Math.round((tier / D.PASS_MAX_TIER) * 100)}%"></i></div>
              <div class="pass-progress-foot"><span>До конца сезона: <b data-timer="season">${season.label}</b></span><span>Получено наград: <b>${totalClaimed}</b> / ${totalAvail}</span></div>
            </div>
          </div>
        </div>
        <div class="pass-premium ${st.pass.premium ? 'active' : ''}">
          <div class="pass-premium-head"><span class="prem-crown">👑</span><div><b>Premium Pass</b><small>${st.pass.premium ? 'Активен · демо-режим' : 'Бесплатно в демо-режиме'}</small></div></div>
          <p>${st.pass.premium ? 'Вам доступны все Premium-награды на достигнутых уровнях — забирайте!' : 'Открывает вторую линию наград: эксклюзивные костюмы, образы, титулы и эффекты. Никаких платежей — только кнопка ниже.'}</p>
          ${st.pass.premium ? `<div class="prem-status">✓ Premium активен</div>` : `<button class="btn btn-primary" type="button" data-action="activate-premium">Активировать бесплатно</button>`}
          <div class="pass-claim-row">
            <button class="btn btn-soft btn-sm" type="button" data-action="claim-all-pass" data-track="free" ${freeClaims.length ? '' : 'disabled'}>Забрать Free ${freeClaims.length ? `<i class="cnt">${freeClaims.length}</i>` : ''}</button>
            <button class="btn btn-soft btn-sm" type="button" data-action="claim-all-pass" data-track="premium" ${(st.pass.premium && premClaims.length) ? '' : 'disabled'}>Забрать Premium ${(st.pass.premium && premClaims.length) ? `<i class="cnt">${premClaims.length}</i>` : ''}</button>
          </div>
        </div>
      </section>
      <div class="pass-legend"><span class="leg leg-prem">PREMIUM <small>верхний ряд</small></span><span class="leg leg-free">FREE <small>нижний ряд</small></span><span class="pass-legend-tip">Нажимайте на светящиеся карточки, чтобы забрать награду · <b>${freeClaims.length + premClaims.length}</b> доступно сейчас</span></div>
      <div class="pass-scroll" id="passScroll"><div class="pass-track">${cols}</div></div>
      <p class="pass-footnote">Опыт Battle Pass начисляется за главы (50% от полученного XP), еженедельные задания, сундуки и ежедневный бонус. После 40 уровня прогресс сезона считается завершённым.</p>`;
    UI.paint(UI.$('passContent'));
    requestAnimationFrame(() => {
      const sc = UI.$('passScroll'); if (!sc) return;
      const cur = sc.querySelector('.pass-col.current, .pass-col.reached:last-child') || sc.querySelector('.pass-col');
      if (cur) sc.scrollLeft = Math.max(0, cur.offsetLeft - sc.clientWidth / 2 + cur.offsetWidth / 2);
    });
  };
})();
