/* MANUL & LYS: Тропа Лунных Огней — данные мира, наград и контента */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};

  const RARITY = {
    common:    { label: 'Обычный',     color: '#b7c2d6', glow: 'rgba(183,194,214,.45)' },
    rare:      { label: 'Редкий',      color: '#55c8ff', glow: 'rgba(85,200,255,.5)' },
    epic:      { label: 'Эпический',   color: '#b07cff', glow: 'rgba(176,124,255,.55)' },
    legendary: { label: 'Легендарный', color: '#ffc857', glow: 'rgba(255,200,87,.65)' },
    mythic:    { label: 'Мифический',  color: '#ff7a9c', glow: 'rgba(255,122,156,.7)' }
  };

  /* ─────────────── Герои ─────────────── */
  const HEROES = {
    manul: {
      id: 'manul', name: 'Манул', title: 'Хранитель Очага',
      role: 'Танк • Ближний бой', tag: 'Суровый. Пушистый. Голодный.',
      desc: 'Последний хранитель Лунного Очага. Сильный, надёжный и очень не любит бегать. Его тапок сносит всё, что меньше барсука.',
      hp: 150, speed: 190, dmg: 34, attackCd: 0.42, arc: 1.9, range: 118,
      passive: { name: 'Толстая шуба', desc: 'Входящий урон −22%. Сердца лечат на 25% сильнее.' },
      attack: { name: 'Тапок Судьбы', desc: 'Мощный удар лапой по дуге. Отбрасывает врагов.', icon: 'paw' },
      skill: { name: 'Клубок Ярости', desc: 'Сворачивается в колючий клубок, сносит врагов и препятствия.', cd: 5.2, cdShort: '5 сек', icon: 'roll' },
      ult: { name: 'Царь Горы', desc: 'Прыжок с сокрушительным ударом по площади. Оглушает и лечит.', icon: 'crown' },
      color: '#ffbf69', accent: '#ff8f4d'
    },
    lys: {
      id: 'lys', name: 'Лыс', title: 'Лиса с характером',
      role: 'Стрелок • Маневренность', tag: 'Хитрая. Стильная. Всегда права.',
      desc: 'Лиса, которую все зовут Лыс. Ворует сокровища у сильных мира сего и не считает это преступлением. Стреляет лисьими огоньками и умеет исчезать.',
      hp: 100, speed: 234, dmg: 20, attackCd: 0.24, range: 640, projectileSpeed: 880,
      passive: { name: 'Хитрая натура', desc: 'Радиус сбора ресурсов +50%. Каждый пятый огонёк — критический (×2).' },
      attack: { name: 'Лисий огонёк', desc: 'Дальний самонаводящийся выстрел. Каждый 5-й — критический.', icon: 'foxfire' },
      skill: { name: 'Лисьи тени', desc: 'Мгновенный рывок сквозь врагов. На месте остаётся взрывной силуэт.', cd: 4.5, cdShort: '4,5 сек', icon: 'blink' },
      ult: { name: 'Танец Огней', desc: 'Круговой залп из 18 лисьих огней. Ненадолго делает неуязвимой.', icon: 'fan' },
      color: '#ff7f6e', accent: '#ffcf6e'
    }
  };

  /* ─────────────── Предметы и косметика ─────────────── */
  const ITEMS = {};
  function def(id, type, name, desc, rarity, extra) {
    ITEMS[id] = Object.assign({ id, type, name, desc, rarity }, extra || {});
  }

  // Костюмы Манула
  def('manul_classic', 'skin_manul', 'Манул классический', 'Взгляд «я вас всех вижу, но мне лень».', 'common', { hero: 'manul', icon: '🐈', pal: { fur: '#b8a78c', belly: '#eadcc2', dark: '#6b5b4a', accent: '#c8553d', eye: '#d7e36b', extra: 'none' } });
  def('manul_wormwood', 'skin_manul', 'Полынный страж', 'Пахнет степью, чабрецом и уверенностью.', 'rare', { hero: 'manul', icon: '🌾', pal: { fur: '#b7a06f', belly: '#f0e0b6', dark: '#6d5a3a', accent: '#e0a52e', eye: '#c9e36b', extra: 'scarf' } });
  def('manul_baron', 'skin_manul', 'Пельменный барон', 'Его боятся. В основном потому, что он съел последний пельмень.', 'epic', { hero: 'manul', icon: '👨‍🍳', pal: { fur: '#c9bca8', belly: '#fff2dc', dark: '#5f5448', accent: '#d9483c', eye: '#f2d56b', extra: 'chef' } });
  def('manul_frost', 'skin_manul', 'Морозко', 'Степь остыла. Манул — нет.', 'epic', { hero: 'manul', icon: '❄️', pal: { fur: '#a9c2df', belly: '#eef7ff', dark: '#51688a', accent: '#7fe4ff', eye: '#bff3ff', extra: 'ice' } });
  def('manul_neon', 'skin_manul', 'Неоновый хранитель', 'Светится в темноте. И от праведного гнева.', 'legendary', { hero: 'manul', icon: '🌌', pal: { fur: '#2f3350', belly: '#4a5078', dark: '#171a2e', accent: '#39f3ff', eye: '#39f3ff', extra: 'visor' } });
  def('manul_gold', 'skin_manul', 'Золотой Хан', 'Тот, кто победил Бархан-Хана и забрал его лучший халат.', 'mythic', { hero: 'manul', icon: '👑', pal: { fur: '#d8ae62', belly: '#fff0bf', dark: '#7b5626', accent: '#ffd447', eye: '#fff2a8', extra: 'royal' } });

  // Образы Лыс
  def('lys_classic', 'skin_lys', 'Лиса классическая', 'Рыжая бестия в лучшей своей форме.', 'common', { hero: 'lys', icon: '🦊', pal: { fur: '#f07a4b', belly: '#ffe9d2', dark: '#4b2d2a', accent: '#2bb6a8', eye: '#ffe070', extra: 'scarf' } });
  def('lys_mint', 'skin_lys', 'Мятная бестия', 'Свежа, как утро в оазисе. Кусается так же.', 'rare', { hero: 'lys', icon: '🌿', pal: { fur: '#63c9b4', belly: '#effff9', dark: '#2b5a5a', accent: '#ffe38a', eye: '#fff5a8', extra: 'flower' } });
  def('lys_midnight', 'skin_lys', 'Полуночная', 'Тень, которая знает, где у тебя лежат ключи.', 'epic', { hero: 'lys', icon: '🌙', pal: { fur: '#5658a8', belly: '#d9dcff', dark: '#242449', accent: '#c7b8ff', eye: '#b7f5ff', extra: 'moon' } });
  def('lys_sakura', 'skin_lys', 'Сакура в степи', 'Кто сказал, что в каньоне не растёт сакура? Она просто не спрашивала.', 'epic', { hero: 'lys', icon: '🌸', pal: { fur: '#f3a2b8', belly: '#fff1f5', dark: '#7a3f56', accent: '#ffd86b', eye: '#ffe681', extra: 'sakura' } });
  def('lys_crimson', 'skin_lys', 'Алая', 'Красный — цвет опасности. И её любимый цвет.', 'legendary', { hero: 'lys', icon: '🔥', pal: { fur: '#d94b4b', belly: '#ffe1c9', dark: '#541f2a', accent: '#ffd166', eye: '#ffe06e', extra: 'bangles' } });
  def('lys_neon', 'skin_lys', 'Неоновая ведьма', 'Говорят, её огоньки видно даже из соседнего сезона.', 'legendary', { hero: 'lys', icon: '⚡', pal: { fur: '#c94fd8', belly: '#f4d4ff', dark: '#251436', accent: '#39f3ff', eye: '#8ff8ff', extra: 'neon' } });
  def('lys_star', 'skin_lys', 'Звёздная императрица', 'Носит корону, которую сама же и «нашла».', 'mythic', { hero: 'lys', icon: '⭐', pal: { fur: '#fff1d6', belly: '#ffffff', dark: '#8b6a3f', accent: '#ffd447', eye: '#ffd76a', extra: 'halo' } });

  // Эмоции
  def('emote_hello', 'emote', 'Привет из Степи', '«Привет из Степи!»', 'common', { icon: '👋', text: 'Привет из Степи!' });
  def('emote_manul_grump', 'emote', 'Ты серьёзно?', '«Ты серьёзно?»', 'rare', { icon: '😾', text: 'Ты серьёзно?' });
  def('emote_tea', 'emote', 'Чай с чабрецом', '«Чай с чабрецом — и никаких нервов.»', 'rare', { icon: '🍵', text: 'Чай с чабрецом — и никаких нервов.' });
  def('emote_lys_laugh', 'emote', 'Ну конечно…', '«Ну конечно…»', 'rare', { icon: '😏', text: 'Ну конечно…' });
  def('emote_lys_wink', 'emote', 'Хитрый прищур', '«Хитрость — моё второе имя.»', 'epic', { icon: '😉', text: 'Хитрость — моё второе имя.' });
  def('emote_pelmen', 'emote', 'ПЕЛЬМЕНИ!', '«ПЕЛЬМЕНИ!»', 'epic', { icon: '🥟', text: 'ПЕЛЬМЕНИ!' });
  def('emote_dance', 'emote', 'Танцуем!', '«Танцуем, пушистый!»', 'legendary', { icon: '💃', text: 'Танцуем, пушистый!' });
  def('emote_hero', 'emote', 'Герои не плачут', '«Герои не плачут. Почти.»', 'epic', { icon: '🦸', text: 'Герои не плачут. Почти.' });

  // Победные анимации
  def('victory_classic', 'victory', 'Плечом к плечу', 'Классический финал: Манул и Лыс на вершине успеха.', 'common', { icon: '🏆' });
  def('victory_moonwalk', 'victory', 'Лунная походка', 'Лыс скользит по сцене. Манул делает вид, что не при делах.', 'rare', { icon: '🕺' });
  def('victory_salute', 'victory', 'Салют из искр', 'Дуэт запускает в небо фонтан лунных искр.', 'epic', { icon: '🎆' });
  def('victory_pelmen', 'victory', 'Пельменный дождь', 'С неба падают пельмени. Манул уже открыл рот.', 'legendary', { icon: '🥟' });
  def('victory_starfall', 'victory', 'Звёздный финал', 'Целая галактика аплодирует стоя.', 'mythic', { icon: '✨' });

  // Эффекты появления
  def('spawn_dust', 'spawn', 'Пыльный вихрь', 'Классическое появление из степной пыли.', 'common', { icon: '💨', color: '#e6c58a' });
  def('spawn_petals', 'spawn', 'Лепестки полыни', 'Тёплый ветер и золотые лепестки.', 'rare', { icon: '🍂', color: '#ffc857' });
  def('spawn_neon', 'spawn', 'Неоновая вспышка', 'Появление в стиле Неоновой Степи.', 'epic', { icon: '⚡', color: '#39f3ff' });
  def('spawn_stars', 'spawn', 'Звёздная пыль', 'Мерцающие искры кружат вокруг героя.', 'epic', { icon: '🌟', color: '#c7b8ff' });
  def('spawn_aurora', 'spawn', 'Северное сияние', 'Цветные сполохи в честь вашего выхода.', 'legendary', { icon: '🌌', color: '#6dffb0' });
  def('spawn_dumplings', 'spawn', 'Пельменный снегопад', 'Награда Пельменного Духа. Вкусно и драматично.', 'mythic', { icon: '🥟', color: '#ffe8c2' });

  // Аватары
  def('avatar_manul', 'avatar', 'Манул', 'Портрет хранителя Очага.', 'common', { icon: '🐈', hero: 'manul', skin: 'manul_classic' });
  def('avatar_lys', 'avatar', 'Лыс', 'Портрет лисы с характером.', 'rare', { icon: '🦊', hero: 'lys', skin: 'lys_classic' });
  def('avatar_pair', 'avatar', 'Дуэт', 'Манул и Лыс: вместе теплее.', 'rare', { icon: '💛', hero: 'both', skin: 'manul_classic' });
  def('avatar_khan', 'avatar', 'Бархан-Хан', 'Немного пафоса ещё никому не мешало.', 'epic', { icon: '🌪️', hero: 'khan', skin: 'manul_classic' });
  def('avatar_fox_neon', 'avatar', 'Неоновая лиса', 'Лыс в неоновом свете.', 'epic', { icon: '🌆', hero: 'lys', skin: 'lys_neon' });
  def('avatar_star', 'avatar', 'Звёздная лиса', 'Сияет ярче любого огня.', 'epic', { icon: '💫', hero: 'lys', skin: 'lys_star' });
  def('avatar_crown', 'avatar', 'Золотая корона', 'Для тех, кто дошёл до конца сезона.', 'legendary', { icon: '👑', hero: 'manul', skin: 'manul_gold' });
  def('avatar_steppe', 'avatar', 'Закат в полыни', 'Тёплый вечер где-то между глав.', 'rare', { icon: '🌅', hero: 'both', skin: 'manul_wormwood' });
  def('avatar_legend', 'avatar', 'Легенда Степи', 'Ваше имя уже вписано в летописи.', 'legendary', { icon: '📜', hero: 'both', skin: 'manul_classic' });
  def('avatar_pelmen', 'avatar', 'Пельменный магнат', 'Идеальный аватар для человека с принципами.', 'epic', { icon: '🥟', hero: 'pelmen', skin: 'manul_classic' });

  // Рамки профиля
  def('frame_default', 'frame', 'Базовая рамка', 'Скромно и со вкусом.', 'common', { icon: '⭕', colors: ['#8d7b64', '#d9c3a0'] });
  def('frame_gold', 'frame', 'Золотая рамка', 'Блестит почти как ваши достижения.', 'rare', { icon: '🖼️', colors: ['#ffd86b', '#b7771c'] });
  def('frame_neon', 'frame', 'Неоновая рамка', 'Для профилей из будущего.', 'epic', { icon: '💠', colors: ['#39f3ff', '#9b5cff'] });
  def('frame_crystal', 'frame', 'Кристальная рамка', 'Прозрачная, как ваши планы на утро.', 'epic', { icon: '💎', colors: ['#c8f4ff', '#5ab9ff'] });
  def('frame_legend', 'frame', 'Рамка Легенды', 'Только для тех, кто дошёл до 39 уровня сезона.', 'legendary', { icon: '🏵️', colors: ['#ffdf8a', '#ff7a59'] });
  def('frame_steppe', 'frame', 'Рамка Кочевника', 'Пахнет ветром и приключениями.', 'epic', { icon: '🧭', colors: ['#ffb067', '#3b8f9c'] });

  // Титулы
  def('title_guardian', 'title', 'Хранитель Степи', 'Тот, кто не даёт Огням погаснуть.', 'common', { icon: '🔥' });
  def('title_sparks', 'title', 'Собиратель Искр', 'Ни одна лунная искра не пролетит мимо.', 'rare', { icon: '✨' });
  def('title_fox', 'title', 'Лисья искра', 'Обаяние плюс скорость плюс немного наглости.', 'rare', { icon: '🦊' });
  def('title_khan', 'title', 'Гроза Барханов', 'Барханы при вашем появлении нервно осыпаются.', 'epic', { icon: '🌪️' });
  def('title_legend', 'title', 'Легенда Неоновой Степи', 'О вас сложат песни. Возможно, даже без преувеличений.', 'legendary', { icon: '🌟' });
  def('title_baron', 'title', 'Пельменный магнат', 'Купил титул. Ни капли не жалеет.', 'epic', { icon: '🥟' });
  def('title_star', 'title', 'Друг Пельменного Духа', 'Секретный титул. Пельмени в восторге.', 'mythic', { icon: '💫' });

  // Цены в магазине (только косметика, без реальных платежей)
  ITEMS.manul_baron.price = { crystals: 420 };
  ITEMS.lys_midnight.price = { crystals: 420 };
  ITEMS.lys_sakura.price = { crystals: 520 };
  ITEMS.lys_crimson.price = { coins: 12000 };
  ITEMS.emote_hero.price = { coins: 7000 };
  ITEMS.victory_pelmen.price = { coins: 9500 };
  ITEMS.spawn_aurora.price = { crystals: 260 };
  ITEMS.avatar_pelmen.price = { coins: 6000 };
  ITEMS.frame_steppe.price = { crystals: 220 };
  ITEMS.title_baron.price = { coins: 8000 };

  const SHOP_ORDER = ['manul_baron', 'lys_midnight', 'lys_sakura', 'lys_crimson', 'victory_pelmen', 'emote_hero', 'spawn_aurora', 'avatar_pelmen', 'frame_steppe', 'title_baron'];
  const CHEST_POOL = SHOP_ORDER.slice();

  const DEFAULT_OWNED = ['manul_classic', 'lys_classic', 'emote_hello', 'victory_classic', 'spawn_dust', 'avatar_manul', 'frame_default', 'title_guardian'];

  /* ─────────────── Battle Pass: 40 уровней ─────────────── */
  const coin = (n) => ({ type: 'coins', amount: n });
  const gem = (n) => ({ type: 'crystals', amount: n });
  const chest = (n) => ({ type: 'chest', amount: n || 1 });
  const item = (id) => ({ type: 'item', itemId: id });
  const p = (n) => ({ type: 'passxp', amount: n });

  const PASS_TIERS = [
    { free: coin(80),           premium: item('spawn_neon') },
    { free: gem(4),             premium: item('avatar_khan') },
    { free: coin(100),          premium: item('title_fox') },
    { free: gem(4),             premium: item('emote_lys_wink') },
    { free: chest(1),           premium: item('frame_neon') },
    { free: coin(120),          premium: item('victory_moonwalk') },
    { free: gem(5),             premium: gem(15) },
    { free: item('emote_manul_grump'), premium: chest(1) },
    { free: coin(150),          premium: gem(20) },
    { free: item('avatar_lys'), premium: item('manul_frost') },
    { free: coin(160),          premium: gem(25) },
    { free: item('manul_wormwood'), premium: chest(1) },
    { free: coin(180),          premium: gem(30) },
    { free: item('frame_gold'), premium: item('avatar_fox_neon') },
    { free: chest(1),           premium: item('frame_crystal') },
    { free: coin(200),          premium: item('emote_pelmen') },
    { free: gem(8),             premium: gem(35) },
    { free: item('avatar_pair'), premium: chest(1) },
    { free: coin(220),          premium: item('title_khan') },
    { free: item('spawn_petals'), premium: item('lys_neon') },
    { free: coin(240),          premium: gem(45) },
    { free: item('emote_tea'),  premium: item('victory_salute') },
    { free: coin(260),          premium: gem(50) },
    { free: item('title_sparks'), premium: item('spawn_stars') },
    { free: gem(12),            premium: item('manul_neon') },
    { free: item('lys_mint'),   premium: item('avatar_star') },
    { free: coin(300),          premium: chest(1) },
    { free: item('avatar_manul'), premium: item('emote_dance') },
    { free: coin(320),          premium: gem(60) },
    { free: item('emote_lys_laugh'), premium: item('lys_carnival') },
    { free: coin(350),          premium: gem(65) },
    { free: gem(15),            premium: chest(1) },
    { free: coin(380),          premium: item('title_legend') },
    { free: gem(20),            premium: gem(70) },
    { free: chest(1),           premium: chest(1) },
    { free: item('avatar_steppe'), premium: item('victory_starfall') },
    { free: coin(500),          premium: item('avatar_crown') },
    { free: gem(25),            premium: item('lys_star') },
    { free: chest(1),           premium: item('frame_legend') },
    { free: item('avatar_legend'), premium: item('manul_gold') }
  ];
  const PASS_XP_PER_TIER = 500;
  const PASS_MAX_TIER = PASS_TIERS.length;

  /* ─────────────── Задания ─────────────── */
  const QUESTS_DAILY = [
    { id: 'd_kills',  title: 'Шерсть дыбом',        desc: 'Победи 15 противников',        metric: 'kills',        goal: 15,  reward: coin(300) },
    { id: 'd_coins',  title: 'Звонкая монета',      desc: 'Собери 80 монет',              metric: 'coinsEarned',  goal: 80,  reward: gem(15) },
    { id: 'd_chests', title: 'Не всё то заперто',   desc: 'Открой 1 сундук',              metric: 'chestsOpened', goal: 1,   reward: chest(1) },
    { id: 'd_ult',    title: 'Царский размах',      desc: 'Примени суперудары 3 раза',    metric: 'ultsUsed',     goal: 3,   reward: gem(10) },
    { id: 'd_win',    title: 'Огонь зажжён',        desc: 'Заверши 1 главу победой',      metric: 'chapterWins',  goal: 1,   reward: gem(25) }
  ];
  const QUESTS_WEEKLY = [
    { id: 'w_kills',  title: 'Большая зачистка',    desc: 'Победи 100 противников',       metric: 'kills',        goal: 100,   reward: coin(1200) },
    { id: 'w_coins',  title: 'Золотая жила',        desc: 'Собери 500 монет',             metric: 'coinsEarned',  goal: 500,   reward: gem(60) },
    { id: 'w_wins',   title: 'Поход за походом',    desc: 'Заверши 5 глав победой',       metric: 'chapterWins',  goal: 5,     reward: chest(2) },
    { id: 'w_bosses', title: 'Охотник на боссов',   desc: 'Победи 3 боссов',              metric: 'bossKills',    goal: 3,     reward: gem(120) },
    { id: 'w_score',  title: 'Рекорд сезона',        desc: 'Набери 20 000 очков',          metric: 'scoreEarned',  goal: 20000, reward: p(350) }
  ];
  const DAILY_BONUS = { coins: 40, crystals: 15, chests: 1, passXp: 25 };

  /* ─────────────── Достижения ─────────────── */
  const ACHIEVEMENTS = [
    { id: 'a_first',      title: 'Первый шаг лапой',      desc: 'Начни первый поход',                 metric: 'runs',           goal: 1,      reward: coin(100), icon: '🐾' },
    { id: 'a_kills50',    title: 'Пушистая угроза',       desc: 'Победи 50 противников',              metric: 'kills',          goal: 50,     reward: coin(150), icon: '⚔️' },
    { id: 'a_kills250',   title: 'Гроза барханов',        desc: 'Победи 250 противников',             metric: 'kills',          goal: 250,    reward: gem(30),   icon: '🌪️' },
    { id: 'a_kills1000',  title: 'Легенда степи',         desc: 'Победи 1000 противников',            metric: 'kills',          goal: 1000,   reward: gem(100),  icon: '🏆' },
    { id: 'a_boss1',      title: 'Первая большая победа', desc: 'Победи первого босса',               metric: 'bossKills',      goal: 1,      reward: gem(30),   icon: '💥' },
    { id: 'a_boss4',      title: 'Огни возвращены',       desc: 'Победи всех четырёх основных боссов', metric: 'bossKills',     goal: 4,      reward: gem(80),   icon: '🔥' },
    { id: 'a_secret_boss', title: 'Друг Пельменного Духа', desc: 'Одолей секретного босса',           metric: 'secretBossKills', goal: 1,     reward: gem(100),  icon: '🥟' },
    { id: 'a_wins5',      title: 'Бывалый странник',      desc: 'Заверши 5 глав победой',             metric: 'chapterWins',    goal: 5,      reward: gem(50),   icon: '🧭' },
    { id: 'a_wins20',     title: 'Хранитель традиций',    desc: 'Заверши 20 глав победой',            metric: 'chapterWins',    goal: 20,     reward: gem(120),  icon: '🏕️' },
    { id: 'a_secret1',    title: 'Любопытство не порок',  desc: 'Найди 1 секрет',                     metric: 'secretsFound',   goal: 1,      reward: coin(200), icon: '🔎' },
    { id: 'a_secret10',   title: 'Тайный след',           desc: 'Найди 10 секретов',                  metric: 'secretsFound',   goal: 10,     reward: gem(60),   icon: '🗝️' },
    { id: 'a_chests5',    title: 'Кладоискатель',         desc: 'Открой 5 сундуков',                  metric: 'chestsOpened',   goal: 5,      reward: coin(250), icon: '🎁' },
    { id: 'a_chests25',   title: 'Магнат сундуков',       desc: 'Открой 25 сундуков',                 metric: 'chestsOpened',   goal: 25,     reward: gem(50),   icon: '📦' },
    { id: 'a_combo10',    title: 'Вихрь',                 desc: 'Собери серию из 10 побед подряд',    metric: 'bestCombo',      goal: 10,     reward: coin(200), icon: '🌀' },
    { id: 'a_combo25',    title: 'Космическая серия',     desc: 'Собери серию из 25 побед подряд',    metric: 'bestCombo',      goal: 25,     reward: gem(40),   icon: '🌠' },
    { id: 'a_coins1000',  title: 'Золотая жила',          desc: 'Заработай 1000 монет',               metric: 'coinsEarned',    goal: 1000,   reward: gem(30),   icon: '🪙' },
    { id: 'a_level5',     title: 'Опытный путник',        desc: 'Достигни 5 уровня',                  metric: 'level',          goal: 5,      reward: coin(150), icon: '🎖️' },
    { id: 'a_level10',    title: 'Ветеран Степи',         desc: 'Достигни 10 уровня',                 metric: 'level',          goal: 10,     reward: gem(60),   icon: '🥇' },
    { id: 'a_pass10',     title: 'Первый десяток',        desc: 'Достигни 10 уровня Battle Pass',     metric: 'passTier',       goal: 10,     reward: gem(30),   icon: '🎫' },
    { id: 'a_pass25',     title: 'Половина пути',         desc: 'Достигни 25 уровня Battle Pass',     metric: 'passTier',       goal: 25,     reward: gem(60),   icon: '🎟️' },
    { id: 'a_pass40',     title: 'Легенда сезона',        desc: 'Достигни 40 уровня Battle Pass',     metric: 'passTier',       goal: 40,     reward: gem(150),  icon: '👑' },
    { id: 'a_switch50',   title: 'Дуэт',                  desc: 'Смени героя 50 раз',                 metric: 'switches',       goal: 50,     reward: coin(250), icon: '🔄' },
    { id: 'a_ult50',      title: 'Мощь Огней',            desc: 'Примени 50 суперударов',             metric: 'ultsUsed',       goal: 50,     reward: gem(50),   icon: '💫' },
    { id: 'a_nohit',      title: 'Без единой царапины',   desc: 'Победи босса, не потеряв героя',     metric: 'noHitWins',      goal: 1,      reward: coin(300), icon: '🛡️' },
    { id: 'a_stash10',    title: 'Пельменный след',       desc: 'Найди 10 тайников с пельменями',     metric: 'stashFound',     goal: 10,     reward: coin(500), icon: '🥟' },
    { id: 'a_emote10',    title: 'Душа компании',         desc: 'Покажи эмоцию 10 раз',               metric: 'emotesUsed',     goal: 10,     reward: coin(150), icon: '😺' },
    { id: 'a_threestar',  title: 'Безупречно',            desc: 'Получи 5 глав с тремя звёздами',     metric: 'threeStarWins',  goal: 5,      reward: gem(80),   icon: '⭐' },
    { id: 'a_score50k',   title: 'Рекордсмен',            desc: 'Набери 50 000 очков за всё время',   metric: 'scoreEarned',    goal: 50000,  reward: gem(40),   icon: '📈' }
  ];

  /* ─────────────── Реликвии коллекции ─────────────── */
  const RELICS = {
    relic_ember:    { name: 'Уголёк Бурана',     chapter: 'ch1', icon: '🔥', lore: 'Всё ещё тёплый. Барсук Буран утверждает, что это «просто уголь», но мы-то знаем.' },
    relic_tear:     { name: 'Слеза Тоски',       chapter: 'ch2', icon: '💧', lore: 'Говорят, если долго смотреть в эту слезу, она покажет, где ты оставил ключи. Или просто покажет лягушку.' },
    relic_feather:  { name: 'Ледяное перо',      chapter: 'ch3', icon: '🪶', lore: 'Не тает даже в полдень. Ирбис Мороз потерял его, когда в очередной раз драматично удалялся.' },
    relic_hourglass:{ name: 'Песочные часы Хана', chapter: 'ch4', icon: '⏳', lore: 'Внутри песок всё ещё пытается устроить бурю. Иногда ему это удаётся по ночам.' },
    relic_pelmen:   { name: 'Золотой пельмень',  chapter: 'ch5', icon: '🥟', lore: 'Исполняет одно желание. Чаще всего — «ещё пельменей». Работает исправно.' }
  };

  /* ─────────────── Боссы ─────────────── */
  const BOSSES = {
    badger: {
      id: 'badger', name: 'Барсук Буран', title: 'Смотритель Амбара', hp: 1050, r: 58,
      quote: 'Кто тут трогал мои припасы?!', lowQuote: 'Так, спокойно. Это была разминка!',
      color: '#c89b6e', accent: '#ffb454'
    },
    toad: {
      id: 'toad', name: 'Жаба Тоска', title: 'Болотная Знахарка', hp: 1200, r: 62,
      quote: 'Иди сюда, пушистик. Я тебя зачарую… в лягушку.', lowQuote: 'Ой, да что ж вы делаете! Я же старая, почти волшебная!',
      color: '#6fcf97', accent: '#c084fc'
    },
    irbis: {
      id: 'irbis', name: 'Ирбис Мороз', title: 'Снежный Отступник', hp: 1400, r: 56,
      quote: 'Степь принадлежит холоду. И мне.', lowQuote: 'Холод… не должен был проигрывать… теплу…',
      color: '#a9c7ea', accent: '#7fe4ff'
    },
    khan: {
      id: 'khan', name: 'Бархан-Хан', title: 'Повелитель Пыльных Бурь', hp: 1750, r: 66,
      quote: 'Вы принесли мне тепло? Как мило.', lowQuote: 'Моя буря… моя прекрасная буря…',
      color: '#e2a24b', accent: '#ff5e5e'
    },
    pelmen: {
      id: 'pelmen', name: 'Пельменный Дух', title: 'Хранитель Звёздного Оазиса', hp: 1600, r: 64,
      quote: 'Вы… пришли… ко мне… в гости?..', lowQuote: 'Я… просто… хотел… чтобы меня… съели… с любовью…',
      color: '#ffe6bf', accent: '#ffd166'
    }
  };

  /* ─────────────── Биомы и главы ─────────────── */
  const BIOMES = [
    {
      id: 'ch1', index: 1, order: 1, name: 'Полынная Пустошь', chapter: 'Глава I',
      tagline: 'Здесь пахнет чабрецом и приключениями',
      desc: 'Золотые холмы, старые камни и очень наглые суслики. Первый Лунный Огонь ждёт в сердце пустоши.',
      difficulty: 'Лёгкий', diffLevel: 1, boss: 'badger', relic: 'relic_ember', rotate: 0,
      campNames: ['Стоянка сусликов', 'Полынный перевал', 'Курган у дороги'],
      colors: { base: '#c99752', dark: '#7f5635', light: '#ecc37c', accent: '#ffdf8f', path: '#e2b876', fog: 'rgba(255,196,110,.18)', night: false, weather: 'dust', particle: '#ffe0a3', ui: '#ffbf69' },
      palette: { sky1: '#2b1f3d', sky2: '#b35f3e', moon: '#ffe3a3' },
      enemyPal: { a: '#d8a458', b: '#6e4b30', c: '#ffe1a6' },
      enemies: {
        melee:  { art: 'rodent',   name: 'Суслик-задира',   hp: 44, speed: 104, dmg: 10, score: 10 },
        ranged: { art: 'hedgehog', name: 'Полынный ёж',     hp: 34, speed: 78,  dmg: 8,  score: 12 },
        dash:   { art: 'ferret',   name: 'Степной хорёк',   hp: 54, speed: 124, dmg: 12, score: 14 },
        elite:  { art: 'rodent',   name: 'Суслик-атаман',   hp: 150, speed: 108, dmg: 15, score: 40, elite: true }
      },
      obstacles: ['rock', 'bush', 'ruin'],
      intro: [
        { who: 'lys', text: 'Так-так. Первый Огонь где-то здесь. Манул, ты вообще собираешься вставать?' },
        { who: 'manul', text: 'Я охраняю лагерь. Стратегически. Лёжа.' },
        { who: 'lys', text: 'Зажжём три костра, соберём три осколка — и покажем этому барсуку, кто тут хранитель.' },
        { who: 'manul', text: 'Барсук Буран? Он опять стащил мои пельмени. Это личное.' }
      ],
      barks: {
        start: [{ who: 'lys', text: 'Сначала три стоянки. Потом осколки. Потом — по домам, с победой.' }],
        camp: [{ who: 'manul', text: 'Ещё один костёр горит. Уже теплее.' }, { who: 'lys', text: 'Смотри-ка, пушистый, ты умеешь быть полезным!' }],
        fragment: [{ who: 'lys', text: 'Лунный осколок! Он буквально просился в мои лапы.' }, { who: 'manul', text: 'Неси аккуратно. Он не еда.' }, { who: 'lys', text: 'Спорно.' }],
        ready: [{ who: 'lys', text: 'Всё готово! Осталось разбудить главного хранителя этого безобразия.' }],
        low: [{ who: 'lys', text: 'Пушистый, не спи! Мне одной тут будет скучно.' }, { who: 'manul', text: 'Я не сплю. Я моргаю медленно.' }],
        star: [{ who: 'lys', text: 'Звёздная слеза! Такие я коллекционирую. С сегодняшнего дня.' }],
        stash: [{ who: 'manul', text: 'Тайник с пельменями… Это лучший день в моей жизни.' }, { who: 'lys', text: 'Он плачет? Нет, кажется, это дым от костра.' }],
        victory: [{ who: 'lys', text: 'Огонь горит, барсук ворчит, пельмени спасены. Отличная работа, напарник.' }, { who: 'manul', text: 'Я знал, что ты справишься. Я же рядом был.' }]
      }
    },
    {
      id: 'ch2', index: 2, order: 2, name: 'Туманные Топи', chapter: 'Глава II',
      tagline: 'Светлячки, туман и очень подозрительные лягушки',
      desc: 'Тихие заводи, светящиеся грибы и хижина знахарки, которая варит зелья из чего попало. Второй Огонь утонул в тумане.',
      difficulty: 'Средний', diffLevel: 2, boss: 'toad', relic: 'relic_tear', rotate: 1,
      campNames: ['Кочка квакунов', 'Грибная заводь', 'Омут пиявок'],
      colors: { base: '#355b5c', dark: '#1d343d', light: '#5b8f83', accent: '#9ff5d0', path: '#5d8b7c', fog: 'rgba(90,200,170,.15)', night: true, weather: 'fireflies', particle: '#b6ffd9', ui: '#63d7c0' },
      palette: { sky1: '#0d1b2a', sky2: '#19424a', moon: '#c8ffe9' },
      enemyPal: { a: '#6fae7a', b: '#2e4f45', c: '#d7ffbe' },
      enemies: {
        melee:  { art: 'bug',      name: 'Болотный жук',    hp: 62, speed: 102, dmg: 12, score: 14 },
        ranged: { art: 'toadling', name: 'Жаба-брызгун',    hp: 46, speed: 74,  dmg: 10, score: 16 },
        dash:   { art: 'leech',    name: 'Пиявка-прыгунья', hp: 72, speed: 122, dmg: 14, score: 18 },
        elite:  { art: 'bug',      name: 'Жук-шаман',       hp: 210, speed: 105, dmg: 17, score: 55, elite: true }
      },
      obstacles: ['mushroom', 'reed', 'mossrock'],
      intro: [
        { who: 'manul', text: 'Тут сыро. И пахнет болотом. И лягушками.' },
        { who: 'lys', text: 'Это Тоска. Местная знахарка. Говорят, она превращает незваных гостей в жаб.' },
        { who: 'manul', text: 'Я уже похож на жабу. Поэтому меня не расколдует.' },
        { who: 'lys', text: 'Вот и отлично. А я пока найду её банк с кристаллами.' }
      ],
      barks: {
        start: [{ who: 'manul', text: 'Держись поближе к кочкам. И подальше от лягушек.' }],
        camp: [{ who: 'lys', text: 'Костёр горит даже в тумане. Красиво!' }, { who: 'manul', text: 'Главное, чтобы жуки не приняли его за светлячка.' }],
        fragment: [{ who: 'manul', text: 'Осколок светится. Значит, не утонул.' }, { who: 'lys', text: 'В моих лапах ничего не тонет. Кроме совести.' }],
        ready: [{ who: 'lys', text: 'Туман расступился. Похоже, нас ждут. С кастрюлей.' }],
        low: [{ who: 'manul', text: 'Если я превращусь в жабу, смени меня. И не смейся.' }],
        star: [{ who: 'lys', text: 'Смотри, звёздочка в тине! Почти как я в детстве.' }],
        stash: [{ who: 'manul', text: 'Пельмени в тумане. Это не мираж. Это судьба.' }],
        victory: [{ who: 'lys', text: 'Вымокли, но не раскисли! Я горжусь нами.' }, { who: 'manul', text: 'Я просто хочу в сухое место. И поесть.' }]
      }
    },
    {
      id: 'ch3', index: 3, order: 3, name: 'Ледяные Пики', chapter: 'Глава III',
      tagline: 'Снег, вершины и очень гордый барс',
      desc: 'Здесь даже мысли замерзают на полпути. Третий Огонь спрятан среди ледяных шпилей, а охраняет его опальный Ирбис Мороз.',
      difficulty: 'Сложный', diffLevel: 3, boss: 'irbis', relic: 'relic_feather', rotate: 2,
      campNames: ['Мёрзлая стоянка', 'Тропа волчков', 'Приют филинов'],
      colors: { base: '#7f9dbf', dark: '#3d5376', light: '#d6e9fb', accent: '#9ce9ff', path: '#a9c3de', fog: 'rgba(180,220,255,.18)', night: true, weather: 'snow', particle: '#ffffff', ui: '#8fd4ff' },
      palette: { sky1: '#0c1630', sky2: '#31518a', moon: '#e6f4ff' },
      enemyPal: { a: '#b4d4ef', b: '#3e5a82', c: '#ffffff' },
      enemies: {
        melee:  { art: 'wolf',       name: 'Снежный волчок',   hp: 84, speed: 112, dmg: 14, score: 18 },
        ranged: { art: 'owl',        name: 'Ледяной филин',    hp: 62, speed: 78,  dmg: 11, score: 20 },
        dash:   { art: 'badgerling', name: 'Морозный барсук',  hp: 94, speed: 124, dmg: 16, score: 22 },
        elite:  { art: 'wolf',       name: 'Вожак Снежной стаи', hp: 260, speed: 118, dmg: 19, score: 65, elite: true }
      },
      obstacles: ['ice', 'pine', 'snowrock'],
      intro: [
        { who: 'lys', text: 'Бр-р-р. У меня хвост и тот замёрз. Манул, ты почему такой довольный?' },
        { who: 'manul', text: 'У меня шуба. Я создан для этого.' },
        { who: 'lys', text: 'Ирбис Мороз когда-то был хранителем этих гор. Потом обиделся на весь мир и ушёл в отступники.' },
        { who: 'manul', text: 'Я тоже иногда обижаюсь. Но потом вспоминаю про еду.' }
      ],
      barks: {
        start: [{ who: 'lys', text: 'Греем лапы об каждый костёр. И не отставай, пушистый!' }],
        camp: [{ who: 'manul', text: 'Огонь шипит на снегу. Красиво.' }, { who: 'lys', text: 'Главное, чтобы барс не зашипел в ответ.' }],
        fragment: [{ who: 'lys', text: 'Осколок холодный, но мой хвост его согреет.' }, { who: 'manul', text: 'Ты его просто несёшь. Он не живой.' }],
        ready: [{ who: 'manul', text: 'Чувствуешь? Ветер стих. Он идёт.' }],
        low: [{ who: 'lys', text: 'Не сдавайся, пушистый! Я почти придумала план!' }],
        star: [{ who: 'manul', text: 'Звёздная слеза. Не пытайся её съесть.' }, { who: 'lys', text: 'Я и не собиралась. Только попробовала.' }],
        stash: [{ who: 'lys', text: 'Пельмени не замёрзли! Мороз им нипочём.' }],
        victory: [{ who: 'lys', text: 'Лёд треснул, барс растаял, мы — молодцы!' }, { who: 'manul', text: 'Я бы сейчас съел ведро горячих пельменей.' }]
      }
    },
    {
      id: 'ch4', index: 4, order: 4, name: 'Неоновый Каньон', chapter: 'Глава IV',
      tagline: 'Закат, кристаллы и буря с характером',
      desc: 'Последний Огонь — и последний противник. Бархан-Хан собрал здесь всю свою бурю. Самое время вернуть тепло.',
      difficulty: 'Очень сложный', diffLevel: 4, boss: 'khan', relic: 'relic_hourglass', rotate: 3,
      campNames: ['Кристальный пост', 'Скорпионья тропа', 'Шатёр миража'],
      colors: { base: '#6e3f66', dark: '#2d1b45', light: '#c66a8a', accent: '#ff8bd0', path: '#a3557f', fog: 'rgba(255,100,160,.14)', night: true, weather: 'embers', particle: '#ffb36b', ui: '#ff8a7a' },
      palette: { sky1: '#140c2c', sky2: '#7b2b62', moon: '#ffc4e0' },
      enemyPal: { a: '#d9778f', b: '#48234f', c: '#ffd7a1' },
      enemies: {
        melee:  { art: 'scorpion', name: 'Каньонный скорпион', hp: 106, speed: 114, dmg: 16, score: 22 },
        ranged: { art: 'mummy',    name: 'Песчаный факир',      hp: 74, speed: 80,  dmg: 13, score: 24 },
        dash:   { art: 'mirage',   name: 'Мираж-двойник',       hp: 114, speed: 128, dmg: 18, score: 26 },
        elite:  { art: 'scorpion', name: 'Скорпион-звездочёт',  hp: 300, speed: 118, dmg: 21, score: 75, elite: true }
      },
      obstacles: ['crystal', 'pillar', 'cactus'],
      intro: [
        { who: 'khan', text: 'Ах, какие гости! Пришли полюбоваться моей коллекцией тепла?' },
        { who: 'lys', text: 'Вообще-то мы пришли её конфисковать. С описью.' },
        { who: 'khan', text: 'Тогда вам придётся пройти через мою бурю. Она немного… кусачая.' },
        { who: 'manul', text: 'А я думал, будет барсук. С барсуком было проще.' }
      ],
      barks: {
        start: [{ who: 'lys', text: 'Последняя глава, пушистый. Не подведи. И не засни.' }],
        camp: [{ who: 'manul', text: 'Ещё один огонь. Хану это не понравится.' }, { who: 'lys', text: 'Это и есть лучшая часть плана.' }],
        fragment: [{ who: 'lys', text: 'Последний осколок! Чувствуешь, как теплеет?' }, { who: 'manul', text: 'Это просто жарко. Но приятно.' }],
        ready: [{ who: 'lys', text: 'Огни собраны. Ну что, наведаемся к Хану без приглашения?' }],
        low: [{ who: 'khan', text: 'Буря не знает пощады!' }, { who: 'lys', text: 'А мы знаем. Но не сегодня.' }],
        star: [{ who: 'lys', text: 'Ещё одна звёздная слеза! Коллекция растёт.' }],
        stash: [{ who: 'manul', text: 'Пельмени в каньоне. Хан знал толк в еде.' }],
        victory: [{ who: 'manul', text: 'Всё. Огонь горит. Теперь официально можно отдохнуть.' }, { who: 'lys', text: 'Отдохнуть? У нас ещё сезон впереди, пушистый!' }]
      }
    },
    {
      id: 'ch5', index: 5, order: 5, name: 'Звёздный Оазис', chapter: 'Тайная глава',
      tagline: 'Туда ведут три звёздные слезы',
      desc: 'Место, которого нет на картах. Здесь среди звёздных дюн живёт древний Пельменный Дух — и, кажется, он очень рад гостям.',
      difficulty: 'Секрет', diffLevel: 5, boss: 'pelmen', relic: 'relic_pelmen', rotate: 0, secret: true, requiresStars: 3,
      campNames: ['Паровая стоянка', 'Соусный сад', 'Звёздная купель'],
      colors: { base: '#3a3a86', dark: '#1a1947', light: '#8b87e8', accent: '#ffe3a1', path: '#6a68c4', fog: 'rgba(150,140,255,.16)', night: true, weather: 'stars', particle: '#ffeab0', ui: '#ffe08a' },
      palette: { sky1: '#070a24', sky2: '#2f2a78', moon: '#fff0bd' },
      enemyPal: { a: '#f6dfbf', b: '#8d6f93', c: '#fff4dd' },
      enemies: {
        melee:  { art: 'pelmen',   name: 'Пельмень-страж',    hp: 94, speed: 108, dmg: 14, score: 24 },
        ranged: { art: 'sauce',    name: 'Соусный маг',       hp: 68, speed: 82,  dmg: 12, score: 26 },
        dash:   { art: 'dumpling', name: 'Бульный вихрь',     hp: 104, speed: 126, dmg: 16, score: 28 },
        elite:  { art: 'pelmen',   name: 'Пельмень-полководец', hp: 280, speed: 112, dmg: 20, score: 80, elite: true }
      },
      obstacles: ['starcrystal', 'palm', 'cloud'],
      intro: [
        { who: 'manul', text: 'Это… что, звёздный оазис? И тут пахнет бульоном.' },
        { who: 'lys', text: 'Не поверишь, но карта сама привела нас сюда. Три слезы — три звезды на двери.' },
        { who: 'manul', text: 'Если здесь живёт гигантский пельмень, я, пожалуй, останусь.' },
        { who: 'lys', text: 'Сначала победим его, потом останемся. Уговорил.' }
      ],
      barks: {
        start: [{ who: 'lys', text: 'Три звезды сошлись. Добро пожаловать в место, которого нет.' }],
        camp: [{ who: 'manul', text: 'Звёздный костёр. Никогда не видел ничего прекраснее.' }],
        fragment: [{ who: 'lys', text: 'Осколок пахнет лавровым листом. Я не шучу.' }],
        ready: [{ who: 'manul', text: 'Он ждёт нас. И, кажется, плачет. Или это пар.' }],
        low: [{ who: 'lys', text: 'Держись! Я не собираюсь объяснять Пельменному Духу, почему мы проиграли.' }],
        star: [{ who: 'lys', text: 'Ещё одна звёздная слеза. В этом месте их особенно много.' }],
        stash: [{ who: 'manul', text: 'Тайник с пельменями прямо в звёздном оазисе. Я дома.' }],
        victory: [{ who: 'lys', text: 'Кажется, мы только что подружились с древним божеством. Обычный вторник.' }, { who: 'manul', text: 'Он обещал, что пельмени теперь всегда будут тёплыми.' }]
      }
    }
  ];

  const BIOME_BY_ID = {};
  BIOMES.forEach(b => { BIOME_BY_ID[b.id] = b; });

  /* ─────────────── Сюжет, советы, реплики ─────────────── */
  const STORY_SLIDES = [
    { title: 'Степь, где горели огни', text: 'Когда-то Сердце Степи освещали пять Лунных Огней. Караваны находили дорогу по их тёплому свету, а звёзды каждую ночь спускались поближе — погреться.' },
    { title: 'Хан, который украл тепло', text: 'Но пришёл Бархан-Хан, повелитель пыльных бурь. Он собрал все огни в свои пески, и над степью впервые за тысячи лет стало темно и холодно.' },
    { title: 'Хранитель очага', text: 'В маленькой долине жил Манул — последний хранитель Лунного Очага. Он ел пельмени, грел пузо у углей и принципиально ничего не замечал. Пока в его дверь не влетела лиса.' },
    { title: 'Лиса по имени Лыс', text: '— Ты же хранитель? Значит, поход уже согласован. Я взяла на себя смелость считать, что да. Меня зовут Лыс, и у меня есть план.' },
    { title: 'Тропа Лунных Огней', text: 'Впереди четыре главы, пять боссов, три звёздные слезы и один очень подозрительный звёздный оазис. Зажигай огни, собирай искры и выясни, кто из вас двоих главный герой.' }
  ];

  const TIPS = [
    'Манул — танк: держит удар и сносит всё лапой. Лыс — стрелок: быстрая, но хрупкая. Меняй героев под ситуацию!',
    'Смена героя (Q / Tab) создаёт ударную волну и даёт короткую неуязвимость.',
    'Костры лагерей лечат обоих героев. Не проходи мимо.',
    'Золотой сундук открывается мини-игрой «Замок хитрости»: жми в зелёную зону.',
    'Странные трещины и заросли иногда скрывают секреты. Бей их или катись через них клубком!',
    'Три звёздные слезы открывают секретную главу «Звёздный Оазис».',
    'Суперудар заряжается, когда ты попадаешь по врагам. Не копи его до конца главы!',
    'Если один герой пал, второй может доиграть главу. Но если падут оба — поход окончен.',
    'Ежедневные и еженедельные задания — самый быстрый способ поднять уровень Battle Pass.',
    'Эмоции можно показать кнопкой C или кнопкой смайлика на сенсорном экране.'
  ];

  const IDLE_BARKS = [
    { who: 'manul', text: 'Я не ленивый. Я в режиме энергосбережения.' },
    { who: 'lys', text: 'Ты хранишь очаг или просто греешь на нём бок?' },
    { who: 'manul', text: 'Функционально — второе.' },
    { who: 'lys', text: 'План такой: я отвлекаю, ты стоишь и выглядишь грозно.' },
    { who: 'manul', text: 'Это я умею. Наконец-то достойная задача.' },
    { who: 'lys', text: 'Между прочим, «Лыс» — это не лысая. Это значит «лиса». Просто все говорят быстро.' },
    { who: 'manul', text: 'А я думал, у тебя просто имя такое. Смелое.' },
    { who: 'lys', text: 'Ещё одно слово про хвост — и я расскажу всем, что ты боишься мышей.' },
    { who: 'manul', text: 'Я не боюсь. Я отношусь к ним с уважением. На расстоянии.' },
    { who: 'lys', text: 'Когда всё закончится, я открою лавку косметики. «Лыс и красота».' },
    { who: 'manul', text: 'А я открою пельменную. Рядом. Чтобы недалеко ходить.' },
    { who: 'lys', text: 'Договорились, пушистый. Только не ешь выручку.' }
  ];

  const SPEAKER_NAMES = { manul: 'Манул', lys: 'Лыс', khan: 'Бархан-Хан', badger: 'Барсук Буран', toad: 'Жаба Тоска', irbis: 'Ирбис Мороз', pelmen: 'Пельменный Дух' };

  /* ─────────────── Утилиты наград ─────────────── */
  function rewardInfo(r) {
    if (r.type === 'coins') return { icon: '🪙', name: 'Монеты', amount: r.amount, color: '#ffd166', kind: 'coins' };
    if (r.type === 'crystals') return { icon: '💎', name: 'Кристаллы', amount: r.amount, color: '#7fe4ff', kind: 'crystals' };
    if (r.type === 'chest') return { icon: '🎁', name: 'Сундук', amount: r.amount, color: '#ffb36b', kind: 'chest' };
    if (r.type === 'passxp') return { icon: '🎫', name: 'Опыт Battle Pass', amount: r.amount, color: '#c7b8ff', kind: 'passxp' };
    if (r.type === 'item') {
      const it = ITEMS[r.itemId] || { name: 'Награда', rarity: 'common', icon: '✨' };
      return { icon: it.icon, name: it.name, amount: 1, color: RARITY[it.rarity].color, kind: 'item', itemId: r.itemId, rarity: it.rarity, desc: it.desc };
    }
    return { icon: '✨', name: 'Награда', amount: 1, color: '#fff', kind: 'misc' };
  }

  const EQUIP_SLOT = {
    skin_manul: 'manulSkin', skin_lys: 'lysSkin', emote: 'emote', victory: 'victory',
    spawn: 'spawn', avatar: 'avatar', frame: 'frame', title: 'title'
  };
  const TYPE_LABELS = {
    skin_manul: 'Костюмы Манула', skin_lys: 'Образы Лыс', emote: 'Эмоции', victory: 'Победные анимации',
    spawn: 'Эффекты появления', avatar: 'Аватары', frame: 'Рамки профиля', title: 'Титулы'
  };
  const TYPE_ORDER = ['skin_manul', 'skin_lys', 'emote', 'victory', 'spawn', 'avatar', 'frame', 'title'];

  ML.DATA = {
    RARITY, HEROES, ITEMS, SHOP_ORDER, CHEST_POOL, DEFAULT_OWNED, PASS_TIERS, PASS_XP_PER_TIER, PASS_MAX_TIER,
    QUESTS_DAILY, QUESTS_WEEKLY, DAILY_BONUS, ACHIEVEMENTS, RELICS, BOSSES, BIOMES, BIOME_BY_ID,
    STORY_SLIDES, TIPS, IDLE_BARKS, SPEAKER_NAMES, rewardInfo, EQUIP_SLOT, TYPE_LABELS, TYPE_ORDER
  };
})();
