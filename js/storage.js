/* MANUL & LYS — сохранение, прогрессия, награды, задания, Battle Pass */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const D = ML.DATA;
  const SAVE_KEY = 'manul_lys_save_v1';
  const VERSION = 1;

  function pad(n) { return String(n).padStart(2, '0'); }
  function dateKey(d) { d = d || new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
  function weekKey(d) {
    d = d || new Date();
    const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const day = (t.getDay() + 6) % 7; // 0 = понедельник
    t.setDate(t.getDate() - day + 3);
    const firstThursday = new Date(t.getFullYear(), 0, 4);
    const week = 1 + Math.round(((t - firstThursday) / 86400000 - 3) / 7);
    return `${t.getFullYear()}-W${pad(week)}`;
  }
  function seasonEnd(now) {
    now = now || new Date();
    const y = now.getFullYear();
    const anchors = [new Date(y, 2, 20, 23, 59, 59), new Date(y, 5, 20, 23, 59, 59), new Date(y, 8, 20, 23, 59, 59), new Date(y, 11, 20, 23, 59, 59)];
    for (const a of anchors) if (a > now) return a;
    return new Date(y + 1, 2, 20, 23, 59, 59);
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function defaultCounters(defs) {
    const c = {};
    defs.forEach(q => { c[q.metric] = 0; });
    return c;
  }

  function createState() {
    const today = dateKey(), week = weekKey();
    const chapters = {};
    D.BIOMES.forEach((b, i) => {
      chapters[b.id] = { unlocked: i === 0, cleared: false, clearedCount: 0, bestScore: 0, bestTime: 0, bestStars: 0, secrets: { star: false, stash: false } };
    });
    const stats = {};
    D.ACHIEVEMENTS.forEach(a => { stats[a.metric] = 0; });
    Object.assign(stats, {
      kills: 0, bossKills: 0, secretBossKills: 0, chapterWins: 0, wins: 0, runs: 0, secretsFound: 0, chestsOpened: 0,
      coinsEarned: 0, crystalsEarned: 0, bestCombo: 0, level: 1, passTier: 0, switches: 0, ultsUsed: 0, noHitWins: 0,
      stashFound: 0, emotesUsed: 0, threeStarWins: 0, scoreEarned: 0, playSeconds: 0, heroDowns: 0, defeats: 0,
      skillsUsed: 0, shopPurchases: 0, chestItemsFound: 0
    });
    D.ACHIEVEMENTS.forEach(a => { if (stats[a.metric] == null) stats[a.metric] = 0; });
    return {
      version: VERSION, createdAt: Date.now(), lastPlayed: Date.now(),
      player: { name: 'Странник Степи', level: 1, xp: 0, coins: 300, crystals: 40, title: 'title_guardian' },
      pass: { xp: 0, premium: false, claimed: { free: [], premium: [] } },
      heroes: {
        manul: { masteryXp: 0, runs: 0, wins: 0 },
        lys: { masteryXp: 0, runs: 0, wins: 0 }
      },
      equipped: {
        manulSkin: 'manul_classic', lysSkin: 'lys_classic', emote: 'emote_hello', victory: 'victory_classic',
        spawn: 'spawn_dust', avatar: 'avatar_manul', frame: 'frame_default', title: 'title_guardian'
      },
      owned: D.DEFAULT_OWNED.slice(),
      chapters,
      quests: {
        daily: { date: today, counters: defaultCounters(D.QUESTS_DAILY), claimed: [] },
        weekly: { week: week, counters: defaultCounters(D.QUESTS_WEEKLY), claimed: [] }
      },
      achievements: {},
      collection: { relics: [] },
      chests: 1,
      stats,
      meta: { dailyBonusDate: '', introSeen: false, tutorialSeen: false, lastHero: 'manul', lastChapter: 'ch1' },
      settings: { music: true, sfx: true, musicVolume: 0.55, sfxVolume: 0.75, shake: true, particles: true, damageNumbers: true, touchMode: 'auto' }
    };
  }

  let state = createState();
  let memoryOnly = false;

  function mergeDeep(target, source) {
    if (!source || typeof source !== 'object') return target;
    Object.keys(source).forEach(k => {
      if (source[k] && typeof source[k] === 'object' && !Array.isArray(source[k]) && target[k] && typeof target[k] === 'object' && !Array.isArray(target[k])) {
        mergeDeep(target[k], source[k]);
      } else if (target[k] === undefined) {
        target[k] = source[k];
      } else if (source[k] !== null && source[k] !== undefined) {
        target[k] = source[k];
      }
    });
    return target;
  }

  function normalize(st) {
    const base = createState();
    mergeDeep(base, st);
    if (!Array.isArray(base.owned)) base.owned = D.DEFAULT_OWNED.slice();
    D.DEFAULT_OWNED.forEach(id => { if (!base.owned.includes(id)) base.owned.push(id); });
    if (!Array.isArray(base.collection.relics)) base.collection.relics = [];
    base.player.level = Math.max(1, base.player.level | 0);
    base.player.xp = Math.max(0, base.player.xp || 0);
    base.pass.xp = Math.max(0, Math.min(D.PASS_MAX_TIER * D.PASS_XP_PER_TIER, base.pass.xp || 0));
    if (!base.pass.claimed) base.pass.claimed = { free: [], premium: [] };
    if (!Array.isArray(base.pass.claimed.free)) base.pass.claimed.free = [];
    if (!Array.isArray(base.pass.claimed.premium)) base.pass.claimed.premium = [];
    Object.keys(D.ITEMS).forEach(id => {
      if (base.equipped[D.EQUIP_SLOT[D.ITEMS[id].type]] === id && !base.owned.includes(id)) {
        const def = D.DEFAULT_OWNED.find(d => D.ITEMS[d].type === D.ITEMS[id].type) || D.DEFAULT_OWNED[0];
        base.equipped[D.EQUIP_SLOT[D.ITEMS[id].type]] = def;
      }
    });
    base.player.title = base.equipped.title || 'title_guardian';
    return base;
  }

  function load() {
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (raw) {
        state = normalize(JSON.parse(raw));
      } else {
        state = createState();
      }
    } catch (e) {
      memoryOnly = true;
      state = createState();
    }
    ensurePeriods();
    return state;
  }

  function save() {
    try {
      state.lastPlayed = Date.now();
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      memoryOnly = true;
      return false;
    }
  }

  function reset() {
    state = createState();
    save();
    return state;
  }

  function exportSave() {
    return JSON.stringify({ game: 'manul-and-lys', version: VERSION, exportedAt: new Date().toISOString(), state }, null, 2);
  }

  function importSave(text) {
    try {
      const data = JSON.parse(text);
      const candidate = data && data.state ? data.state : data;
      if (!candidate || typeof candidate !== 'object' || !candidate.player || !candidate.pass) return false;
      state = normalize(candidate);
      ensurePeriods();
      save();
      return true;
    } catch (e) { return false; }
  }

  /* ─────────────── Периоды и прогресс ─────────────── */
  function ensurePeriods() {
    const today = dateKey(), week = weekKey();
    if (!state.quests) state.quests = {};
    if (!state.quests.daily || state.quests.daily.date !== today) {
      state.quests.daily = { date: today, counters: defaultCounters(D.QUESTS_DAILY), claimed: [] };
    }
    if (!state.quests.weekly || state.quests.weekly.week !== week) {
      state.quests.weekly = { week, counters: defaultCounters(D.QUESTS_WEEKLY), claimed: [] };
    }
    D.QUESTS_DAILY.forEach(q => { if (state.quests.daily.counters[q.metric] == null) state.quests.daily.counters[q.metric] = 0; });
    D.QUESTS_WEEKLY.forEach(q => { if (state.quests.weekly.counters[q.metric] == null) state.quests.weekly.counters[q.metric] = 0; });
    const ch = state.chapters.ch1;
    if (ch && !ch.unlocked) ch.unlocked = true;
    updateUnlocks(false);
  }

  function starTearCount() {
    let n = 0;
    D.BIOMES.filter(b => !b.secret).forEach(b => { if (state.chapters[b.id] && state.chapters[b.id].secrets.star) n++; });
    return n;
  }

  function updateUnlocks(silent) {
    const unlockedNow = [];
    for (let i = 0; i < 4; i++) {
      const cur = D.BIOMES[i], prev = D.BIOMES[i - 1];
      const c = state.chapters[cur.id];
      const should = i === 0 ? true : !!(state.chapters[prev.id] && state.chapters[prev.id].cleared);
      if (should && !c.unlocked) { c.unlocked = true; if (!silent) unlockedNow.push(cur.id); }
    }
    const secret = state.chapters.ch5;
    if (secret) {
      const should = starTearCount() >= (D.BIOME_BY_ID.ch5.requiresStars || 3);
      if (should && !secret.unlocked) { secret.unlocked = true; if (!silent) unlockedNow.push('ch5'); }
    }
    return unlockedNow;
  }

  function xpNeeded(level) { return 100 + (level - 1) * 65; }
  function levelProgress() {
    const need = xpNeeded(state.player.level);
    return { level: state.player.level, xp: state.player.xp, need, pct: Math.max(0, Math.min(1, state.player.xp / need)), remaining: Math.max(0, need - state.player.xp) };
  }
  function passTier() { return Math.min(D.PASS_MAX_TIER, Math.floor(state.pass.xp / D.PASS_XP_PER_TIER)); }
  function passTierFromXp(xp) { return Math.min(D.PASS_MAX_TIER, Math.floor(xp / D.PASS_XP_PER_TIER)); }
  function passProgress() {
    const tier = passTier();
    const max = D.PASS_MAX_TIER;
    if (tier >= max) return { tier: max, xpInto: 0, need: D.PASS_XP_PER_TIER, pct: 1, next: null };
    const into = state.pass.xp - tier * D.PASS_XP_PER_TIER;
    return { tier, xpInto: into, need: D.PASS_XP_PER_TIER, pct: into / D.PASS_XP_PER_TIER, next: tier + 1 };
  }
  function seasonTime() {
    const end = seasonEnd();
    let diff = Math.max(0, end.getTime() - Date.now());
    const d = Math.floor(diff / 86400000); diff -= d * 86400000;
    const h = Math.floor(diff / 3600000); diff -= h * 3600000;
    const m = Math.floor(diff / 60000); diff -= m * 60000;
    const s = Math.floor(diff / 1000);
    return { end, days: d, hours: h, minutes: m, seconds: s, label: `${d} д ${pad(h)} ч ${pad(m)} мин`, short: `${pad(d)}:${pad(h)}:${pad(m)}:${pad(s)}` };
  }
  function dayProgress() {
    const now = new Date();
    const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const diff = Math.max(0, next - now);
    const h = Math.floor(diff / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
    return { next, label: `${pad(h)}:${pad(m)}:${pad(s)}` };
  }

  function heroMastery(heroId) {
    const h = state.heroes[heroId] || { masteryXp: 0 };
    const lvl = 1 + Math.floor(Math.sqrt(Math.max(0, h.masteryXp) / 180));
    const nextAt = Math.pow(lvl, 2) * 180;
    const prevAt = Math.pow(lvl - 1, 2) * 180;
    return { level: lvl, xp: h.masteryXp, pct: Math.max(0, Math.min(1, (h.masteryXp - prevAt) / Math.max(1, nextAt - prevAt))), nextAt };
  }

  /* ─────────────── Учёт статистики ─────────────── */
  const MAX_METRICS = { bestCombo: true, level: true, passTier: true };
  function track(metric, amount, mode) {
    amount = Number(amount) || 0;
    if (!metric) return;
    const isMax = (mode === 'max') || (mode == null && MAX_METRICS[metric]);
    if (isMax) {
      state.stats[metric] = Math.max(state.stats[metric] || 0, amount);
    } else {
      state.stats[metric] = (state.stats[metric] || 0) + amount;
    }
    ['daily', 'weekly'].forEach(scope => {
      const q = state.quests[scope];
      if (!q || q.counters[metric] == null) return;
      if (isMax && (metric === 'bestCombo')) q.counters[metric] = Math.max(q.counters[metric] || 0, amount);
      else q.counters[metric] = (q.counters[metric] || 0) + amount;
    });
  }

  /* ─────────────── Валюты, опыт, Battle Pass ─────────────── */
  function addCoins(amount, trackIt) {
    amount = Math.round(amount || 0);
    if (amount <= 0) return 0;
    state.player.coins += amount;
    if (trackIt) track('coinsEarned', amount);
    return amount;
  }
  function addCrystals(amount, trackIt) {
    amount = Math.round(amount || 0);
    if (amount <= 0) return 0;
    state.player.crystals += amount;
    if (trackIt) track('crystalsEarned', amount);
    return amount;
  }
  function addChests(amount) {
    amount = Math.round(amount || 0);
    if (amount <= 0) return 0;
    state.chests += amount;
    return amount;
  }

  function addXp(amount, opts) {
    opts = opts || {};
    const levelUps = [];
    state.player.xp += Math.max(0, Math.round(amount || 0));
    let guard = 0;
    while (state.player.xp >= xpNeeded(state.player.level) && state.player.level < 99 && guard++ < 100) {
      state.player.xp -= xpNeeded(state.player.level);
      state.player.level += 1;
      const lvl = state.player.level;
      const bonusCoins = 40;
      const bonusCrystals = lvl % 5 === 0 ? 3 : 0;
      state.player.coins += bonusCoins;
      state.player.crystals += bonusCrystals;
      if (lvl % 5 === 0) track('crystalsEarned', bonusCrystals);
      track('level', lvl, 'max');
      levelUps.push({ level: lvl, coins: bonusCoins, crystals: bonusCrystals, skillPoint: lvl % 5 === 0 });
    }
    if (state.player.level >= 99) state.player.xp = 0;
    return levelUps;
  }

  function addPassXp(amount) {
    const prev = passTier();
    const beforeXp = state.pass.xp;
    state.pass.xp = Math.min(D.PASS_MAX_TIER * D.PASS_XP_PER_TIER, state.pass.xp + Math.max(0, Math.round(amount || 0)));
    const next = passTier();
    const tierUps = [];
    if (next > prev) {
      for (let t = prev + 1; t <= next; t++) {
        tierUps.push({ tier: t, free: D.PASS_TIERS[t - 1].free, premium: D.PASS_TIERS[t - 1].premium });
      }
      track('passTier', next, 'max');
    }
    return { prev, next, tierUps, gained: state.pass.xp - beforeXp };
  }

  function heroMasteryAdd(heroId, xp) {
    if (!state.heroes[heroId]) state.heroes[heroId] = { masteryXp: 0, runs: 0, wins: 0 };
    const before = heroMastery(heroId).level;
    state.heroes[heroId].masteryXp += Math.max(0, Math.round(xp || 0));
    const after = heroMastery(heroId).level;
    return { before, after, leveled: after > before };
  }

  /* ─────────────── Выдача наград ─────────────── */
  const DUPLICATE_CRYSTALS = 60;
  function grantReward(reward, opts) {
    opts = opts || {};
    const out = { reward, info: D.rewardInfo(reward), duplicate: false, converted: null };
    if (!reward) return out;
    switch (reward.type) {
      case 'coins': addCoins(reward.amount, opts.trackCoins !== false); break;
      case 'crystals': addCrystals(reward.amount, true); break;
      case 'chest': addChests(reward.amount || 1); break;
      case 'passxp': out.passResult = addPassXp(reward.amount); break;
      case 'item': {
        const id = reward.itemId;
        if (!id || !D.ITEMS[id]) break;
        if (state.owned.includes(id)) {
          out.duplicate = true;
          out.converted = DUPLICATE_CRYSTALS;
          addCrystals(DUPLICATE_CRYSTALS, true);
        } else {
          state.owned.push(id);
        }
        break;
      }
    }
    return out;
  }

  function dailyBonusAvailable() { return state.meta.dailyBonusDate !== dateKey(); }
  function claimDailyBonus() {
    if (!dailyBonusAvailable()) return null;
    const b = D.DAILY_BONUS;
    const rewards = [];
    rewards.push(grantReward({ type: 'coins', amount: b.coins }));
    rewards.push(grantReward({ type: 'crystals', amount: b.crystals }));
    rewards.push(grantReward({ type: 'chest', amount: b.chests }));
    let passResult = null;
    if (b.passXp) passResult = addPassXp(b.passXp);
    state.meta.dailyBonusDate = dateKey();
    ensurePeriods(); save();
    return { rewards, passResult };
  }

  /* ─────────────── Задания ─────────────── */
  function getQuests(scope) {
    ensurePeriods();
    const defs = scope === 'daily' ? D.QUESTS_DAILY : D.QUESTS_WEEKLY;
    const q = state.quests[scope];
    return defs.map(def => {
      const progress = Math.min(def.goal, q.counters[def.metric] || 0);
      return { def, progress, goal: def.goal, done: progress >= def.goal, claimed: q.claimed.includes(def.id), pct: progress / def.goal };
    });
  }
  function claimQuest(scope, id) {
    ensurePeriods();
    const defs = scope === 'daily' ? D.QUESTS_DAILY : D.QUESTS_WEEKLY;
    const def = defs.find(q => q.id === id);
    const q = state.quests[scope];
    if (!def || q.claimed.includes(id)) return null;
    if ((q.counters[def.metric] || 0) < def.goal) return null;
    q.claimed.push(id);
    const grant = grantReward(def.reward);
    const tierUps = grant.passResult ? grant.passResult.tierUps : [];
    save();
    return { quest: def, grant, tierUps };
  }

  /* ─────────────── Достижения ─────────────── */
  function getAchievements() {
    return D.ACHIEVEMENTS.map(def => {
      const progress = Math.min(def.goal, state.stats[def.metric] || 0);
      return { def, progress, goal: def.goal, done: progress >= def.goal, claimed: !!state.achievements[def.id], pct: progress / def.goal };
    });
  }
  function achievementReadyCount() {
    return getAchievements().filter(a => a.done && !a.claimed).length;
  }
  function claimAchievement(id) {
    const def = D.ACHIEVEMENTS.find(a => a.id === id);
    if (!def || state.achievements[id]) return null;
    if ((state.stats[def.metric] || 0) < def.goal) return null;
    state.achievements[id] = true;
    const grant = grantReward(def.reward);
    save();
    return { def, grant, tierUps: grant.passResult ? grant.passResult.tierUps : [] };
  }

  /* ─────────────── Battle Pass ─────────────── */
  function passClaimable(track) {
    const tier = passTier(); const claimed = state.pass.claimed[track] || [];
    const out = [];
    for (let t = 1; t <= tier; t++) {
      if (!claimed.includes(t)) {
        if (track === 'premium' && !state.pass.premium) continue;
        out.push(t);
      }
    }
    return out;
  }
  function passClaimedCount() { return (state.pass.claimed.free.length) + (state.pass.claimed.premium.length); }
  function claimPassReward(track, tier) {
    tier = tier | 0;
    if (tier < 1 || tier > D.PASS_MAX_TIER) return null;
    if (tier > passTier()) return null;
    if (track === 'premium' && !state.pass.premium) return null;
    const arr = state.pass.claimed[track];
    if (arr.includes(tier)) return null;
    const reward = D.PASS_TIERS[tier - 1][track];
    arr.push(tier);
    const grant = grantReward(reward);
    save();
    return { track, tier, reward, grant, tierUps: grant.passResult ? grant.passResult.tierUps : [] };
  }
  function claimAllPass(track) {
    const list = passClaimable(track);
    const results = [];
    list.forEach(t => { const r = claimPassReward(track, t); if (r) results.push(r); });
    if (results.length) save();
    return results;
  }
  function activatePremium() {
    if (state.pass.premium) return false;
    state.pass.premium = true;
    save();
    return true;
  }

  /* ─────────────── Магазин и гардероб ─────────────── */
  function canAfford(price) {
    if (!price) return false;
    if (price.coins != null && state.player.coins < price.coins) return false;
    if (price.crystals != null && state.player.crystals < price.crystals) return false;
    return true;
  }
  function buyItem(id) {
    const it = D.ITEMS[id];
    if (!it || !it.price || state.owned.includes(id)) return { ok: false, reason: 'owned' };
    if (!canAfford(it.price)) return { ok: false, reason: 'funds' };
    if (it.price.coins != null) state.player.coins -= it.price.coins;
    if (it.price.crystals != null) state.player.crystals -= it.price.crystals;
    state.owned.push(id);
    track('shopPurchases', 1);
    save();
    return { ok: true, item: it };
  }
  function owns(id) { return state.owned.includes(id); }
  function isEquipped(id) {
    const it = D.ITEMS[id]; if (!it) return false;
    const slot = D.EQUIP_SLOT[it.type];
    return slot && state.equipped[slot] === id;
  }
  function equipItem(id) {
    const it = D.ITEMS[id];
    if (!it || !state.owned.includes(id)) return false;
    const slot = D.EQUIP_SLOT[it.type];
    if (!slot) return false;
    state.equipped[slot] = id;
    if (it.type === 'title') state.player.title = id;
    save();
    return true;
  }
  function ownedByType(type) { return Object.keys(D.ITEMS).filter(id => D.ITEMS[id].type === type); }

  /* ─────────────── Сундуки ─────────────── */
  function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function openChest() {
    if (state.chests <= 0) return null;
    state.chests -= 1;
    track('chestsOpened', 1);
    const rewards = [];
    rewards.push(grantReward({ type: 'coins', amount: randInt(70, 160) }));
    rewards.push(grantReward({ type: 'crystals', amount: randInt(10, 24) }));
    const pool = D.CHEST_POOL.filter(id => !state.owned.includes(id));
    if (pool.length && Math.random() < 0.16) {
      const id = pool[Math.floor(Math.random() * pool.length)];
      const g = grantReward({ type: 'item', itemId: id });
      g.fromChest = true; g.rand = 0.16; rewards.push(g);
      track('chestItemsFound', 1);
    } else if (Math.random() < 0.55) {
      rewards.push(grantReward({ type: 'passxp', amount: randInt(25, 55) }));
    } else {
      rewards.push(grantReward({ type: 'crystals', amount: randInt(14, 26) }));
    }
    save();
    return { rewards };
  }

  /* ─────────────── Завершение похода ─────────────── */
  function applyRunResult(details) {
    ensurePeriods();
    const d = details || {};
    const biome = D.BIOME_BY_ID[d.chapterId] || D.BIOMES[0];
    const idx = biome.index;
    const chapter = state.chapters[biome.id];
    const before = {
      level: state.player.level, xp: state.player.xp, passTier: passTier(), passXp: state.pass.xp,
      coins: state.player.coins, crystals: state.player.crystals, chests: state.chests
    };
    const victory = !!d.victory;
    const firstClear = victory && !chapter.cleared;
    const secrets = d.secrets || { star: false, stash: false };
    const secretsFound = (secrets.star ? 1 : 0) + (secrets.stash ? 1 : 0);
    const deaths = d.heroDowns || 0;

    // Статистика
    track('runs', 1);
    track('playSeconds', Math.round(d.time || 0));
    track('kills', d.kills || 0);
    track('scoreEarned', d.score || 0);
    track('ultsUsed', d.ultsUsed || 0);
    track('switches', d.switches || 0);
    track('emotesUsed', d.emotesUsed || 0);
    if (d.bestCombo) track('bestCombo', d.bestCombo, 'max');
    if (secretsFound) { track('secretsFound', secretsFound); }
    if (secrets.stash) track('stashFound', 1);
    if (deaths) track('heroDowns', deaths);

    let stars = 0;
    if (victory) {
      stars = 1 + (deaths === 0 ? 1 : 0) + ((secrets.star && secrets.stash) ? 1 : 0);
      track('wins', 1);
      track('chapterWins', 1);
      track('bossKills', 1);
      if (biome.id === 'ch5') track('secretBossKills', 1);
      if (deaths === 0) track('noHitWins', 1);
      if (stars === 3) track('threeStarWins', 1);
    } else {
      track('defeats', 1);
    }

    // Глава
    chapter.secrets.star = !!(chapter.secrets.star || secrets.star);
    chapter.secrets.stash = !!(chapter.secrets.stash || secrets.stash);
    if (victory) {
      chapter.cleared = true;
      chapter.clearedCount = (chapter.clearedCount || 0) + 1;
      chapter.bestScore = Math.max(chapter.bestScore || 0, Math.round(d.score || 0));
      chapter.bestStars = Math.max(chapter.bestStars || 0, stars);
      if (d.time && (!chapter.bestTime || d.time < chapter.bestTime)) chapter.bestTime = Math.round(d.time);
    }
    const newlyUnlocked = updateUnlocks();

    // Награды
    let reward, chests;
    if (victory) {
      const baseCoins = 140 + idx * 60 + (firstClear ? 100 : 0) + stars * 25;
      const baseCrystals = 10 + idx * 5 + (firstClear ? 12 : 0) + stars * 3;
      const baseXp = 320 + idx * 95 + Math.floor((d.score || 0) / 25) + (firstClear ? 180 : 0);
      const basePassXp = Math.floor(baseXp * 0.5);
      chests = firstClear ? (biome.secret ? 2 : 1) : (stars === 3 ? 1 : 0);
      reward = { coins: baseCoins, crystals: baseCrystals, xp: baseXp, passXp: basePassXp, chests };
    } else {
      reward = {
        coins: 25 + Math.floor((d.coins || 0) * 0.25),
        crystals: Math.floor((d.crystals || 0) * 0.25),
        xp: 70 + Math.floor((d.score || 0) / 60),
        passXp: 0, chests: 0
      };
      reward.passXp = Math.floor(reward.xp * 0.4);
    }

    // Монеты и кристаллы, собранные в походе
    const runCoins = Math.max(0, Math.round(d.coins || 0));
    const runCrystals = Math.max(0, Math.round(d.crystals || 0));
    const runCoinPart = victory ? runCoins : Math.floor(runCoins * 0.25);
    const runCrystalPart = victory ? runCrystals : Math.floor(runCrystals * 0.25);
    addCoins(runCoinPart, true);
    addCrystals(runCrystalPart, true);

    // Награды за главу
    const granted = [];
    granted.push(grantReward({ type: 'coins', amount: reward.coins }));
    granted.push(grantReward({ type: 'crystals', amount: reward.crystals }));
    if (chests) addChests(chests);

    // Реликвия и секретные награды
    let relic = null, bonusItems = [], bonusCrystals = 0;
    if (firstClear) {
      const relicId = biome.relic;
      if (relicId && !state.collection.relics.includes(relicId)) {
        state.collection.relics.push(relicId);
        relic = D.RELICS[relicId];
      }
      if (biome.id === 'ch5') {
        ['title_star', 'spawn_dumplings'].forEach(id => {
          if (!state.owned.includes(id)) { state.owned.push(id); bonusItems.push(D.ITEMS[id]); }
          else bonusCrystals += 80;
        });
        if (bonusCrystals) addCrystals(bonusCrystals, true);
      }
    }

    const levelUps = addXp(reward.xp);
    const passResult = addPassXp(reward.passXp);
    track('level', state.player.level, 'max');
    track('passTier', passTier(), 'max');

    // Мастерство героев
    const heroXp = victory ? 90 + Math.floor((d.score || 0) / 40) : 35;
    const mastery = {};
    ['manul', 'lys'].forEach(hid => {
      const entry = state.heroes[hid] || (state.heroes[hid] = { masteryXp: 0, runs: 0, wins: 0 });
      if (d.heroesUsed && d.heroesUsed[hid]) {
        mastery[hid] = heroMasteryAdd(hid, Math.round(heroXp * (d.heroTimeShare && d.heroTimeShare[hid] ? d.heroTimeShare[hid] : 0.5)));
        entry.runs += 1; if (victory) entry.wins += 1;
      }
    });

    state.meta.lastHero = d.startHero || 'manul';
    state.meta.lastChapter = biome.id;
    save();

    const after = {
      level: state.player.level, xp: state.player.xp, passTier: passTier(), passXp: state.pass.xp,
      coins: state.player.coins, crystals: state.player.crystals, chests: state.chests
    };
    return {
      victory, chapterId: biome.id, biome, stars, firstClear, relic, bonusItems, bonusCrystals, reward,
      runCoins, runCrystals, runCoinPart, runCrystalPart, chests, levelUps, passTierUps: passResult.tierUps,
      newlyUnlocked, mastery, before, after, secrets, quests: {
        daily: getQuests('daily'), weekly: getQuests('weekly')
      }
    };
  }

  function resetMetaProgress() {
    // Сброс только игрового прогресса (используется кнопкой в настройках после подтверждения)
    return reset();
  }

  ML.Storage = {
    get state() { return state; },
    get memoryOnly() { return memoryOnly; },
    load, save, reset, exportSave, importSave,
    dateKey, weekKey, seasonEnd, ensurePeriods, xpNeeded, levelProgress, passTier, passProgress, seasonTime, dayProgress,
    starTearCount, updateUnlocks, heroMastery, track,
    addCoins, addCrystals, addChests, addXp, addPassXp, grantReward,
    dailyBonusAvailable, claimDailyBonus,
    getQuests, claimQuest, getAchievements, achievementReadyCount, claimAchievement,
    passClaimable, passClaimedCount, claimPassReward, claimAllPass, activatePremium,
    canAfford, buyItem, owns, isEquipped, equipItem, ownedByType,
    openChest, applyRunResult, resetMetaProgress
  };
})();
