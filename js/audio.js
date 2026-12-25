/* MANUL & LYS — синтезированная музыка и звуковые эффекты (Web Audio, без внешних файлов) */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};

  let ctx = null, master = null, musicBus = null, sfxBus = null, delay = null;
  let musicOn = true, sfxOn = true, musicVol = 0.55, sfxVol = 0.75;
  let currentTheme = null, timer = null, step = 0, unlocked = false;
  let lastPlayed = {};

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
      musicBus = ctx.createGain(); musicBus.connect(master);
      sfxBus = ctx.createGain(); sfxBus.connect(master);
      delay = ctx.createDelay(0.6); delay.delayTime.value = 0.28;
      const fb = ctx.createGain(); fb.gain.value = 0.28;
      const wet = ctx.createGain(); wet.gain.value = 0.22;
      delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(musicBus);
      applyVolumes();
      return ctx;
    } catch (e) { ctx = null; return null; }
  }

  function applyVolumes() {
    if (!ctx) return;
    musicBus.gain.setTargetAtTime(musicOn ? musicVol * 0.42 : 0, ctx.currentTime, 0.05);
    sfxBus.gain.setTargetAtTime(sfxOn ? sfxVol * 0.8 : 0, ctx.currentTime, 0.02);
  }

  function configure(settings) {
    if (!settings) return;
    musicOn = settings.music !== false;
    sfxOn = settings.sfx !== false;
    musicVol = typeof settings.musicVolume === 'number' ? settings.musicVolume : 0.55;
    sfxVol = typeof settings.sfxVolume === 'number' ? settings.sfxVolume : 0.75;
    applyVolumes();
    if (!musicOn && timer) { stopMusic(); }
    else if (musicOn && currentTheme && !timer) startTheme(currentTheme);
  }

  function unlock() {
    const c = ensure();
    if (!c) return;
    if (!unlocked) { unlocked = true; }
    if (currentTheme && musicOn && !timer) startTheme(currentTheme);
  }

  /* ─────────────── Синтезаторы ─────────────── */
  function tone(dest, type, freq, t0, dur, vol, freqEnd, attack) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (freqEnd) o.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    const a = attack == null ? 0.008 : attack;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dest, t0, dur, vol, filterType, freq, q) {
    if (!ctx) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = filterType || 'lowpass'; f.frequency.setValueAtTime(freq || 1200, t0); f.Q.value = q || 0.7;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(dest); src.start(t0);
  }
  function sfx(name, fn) {
    lastPlayed[name] = fn;
  }

  function play(name, throttleMs) {
    if (!sfxOn) return;
    const c = ensure(); if (!c) return;
    const now = performance.now();
    if (throttleMs && lastPlayed['_' + name] && now - lastPlayed['_' + name] < throttleMs) return;
    lastPlayed['_' + name] = now;
    const fn = lastPlayed[name]; if (!fn) return;
    try { fn(c, c.currentTime + 0.001); } catch (e) { /* звук не должен ломать игру */ }
  }

  sfx('click', (c, t) => { tone(sfxBus, 'triangle', 660, t, 0.07, 0.12, 880); });
  sfx('back', (c, t) => { tone(sfxBus, 'triangle', 440, t, 0.09, 0.1, 300); });
  sfx('error', (c, t) => { tone(sfxBus, 'sawtooth', 180, t, 0.16, 0.1, 120); });
  sfx('hover', (c, t) => { tone(sfxBus, 'sine', 920, t, 0.035, 0.035); });
  sfx('coin', (c, t) => { tone(sfxBus, 'sine', 1320, t, 0.07, 0.12); tone(sfxBus, 'sine', 1760, t + 0.055, 0.12, 0.11); });
  sfx('crystal', (c, t) => { tone(sfxBus, 'sine', 1560, t, 0.16, 0.1, 2340); tone(sfxBus, 'triangle', 2340, t + 0.05, 0.22, 0.07); });
  sfx('heart', (c, t) => { tone(sfxBus, 'sine', 620, t, 0.12, 0.12, 930); tone(sfxBus, 'sine', 930, t + 0.1, 0.18, 0.1, 1240); });
  sfx('attack_manul', (c, t) => { noise(sfxBus, t, 0.16, 0.22, 'bandpass', 700, 0.8); tone(sfxBus, 'triangle', 170, t, 0.14, 0.16, 90); });
  sfx('attack_lys', (c, t) => { tone(sfxBus, 'triangle', 880, t, 0.11, 0.1, 1500); noise(sfxBus, t, 0.07, 0.06, 'highpass', 2200); });
  sfx('hit', (c, t) => { noise(sfxBus, t, 0.09, 0.16, 'bandpass', 1400, 1.2); tone(sfxBus, 'square', 220, t, 0.07, 0.06, 140); });
  sfx('crit', (c, t) => { noise(sfxBus, t, 0.1, 0.16, 'bandpass', 2200, 1.5); tone(sfxBus, 'triangle', 1200, t, 0.14, 0.09, 1900); });
  sfx('enemy_die', (c, t) => { tone(sfxBus, 'triangle', 380, t, 0.2, 0.12, 80); noise(sfxBus, t, 0.16, 0.12, 'lowpass', 800); });
  sfx('hurt', (c, t) => { tone(sfxBus, 'sawtooth', 240, t, 0.2, 0.14, 90); noise(sfxBus, t, 0.12, 0.12, 'lowpass', 600); });
  sfx('switch', (c, t) => { tone(sfxBus, 'sine', 520, t, 0.12, 0.11, 1040); tone(sfxBus, 'triangle', 780, t + 0.06, 0.16, 0.09, 1560); noise(sfxBus, t, 0.14, 0.07, 'highpass', 1400); });
  sfx('roll', (c, t) => { noise(sfxBus, t, 0.32, 0.16, 'bandpass', 500, 0.9); tone(sfxBus, 'sawtooth', 95, t, 0.3, 0.09, 170); });
  sfx('blink', (c, t) => { tone(sfxBus, 'sine', 1500, t, 0.14, 0.1, 420); noise(sfxBus, t, 0.16, 0.08, 'highpass', 1800); });
  sfx('ult_manul', (c, t) => { tone(sfxBus, 'sawtooth', 80, t, 0.55, 0.2, 40); noise(sfxBus, t + 0.2, 0.6, 0.28, 'lowpass', 420); tone(sfxBus, 'triangle', 220, t + 0.22, 0.5, 0.12, 55); });
  sfx('ult_lys', (c, t) => { for (let i = 0; i < 5; i++) tone(sfxBus, 'triangle', 600 + i * 180, t + i * 0.04, 0.26, 0.08, 1300 + i * 260); noise(sfxBus, t, 0.35, 0.1, 'highpass', 1600); });
  sfx('explode', (c, t) => { noise(sfxBus, t, 0.34, 0.24, 'lowpass', 600); tone(sfxBus, 'sine', 120, t, 0.3, 0.16, 45); });
  sfx('boss_hit', (c, t) => { tone(sfxBus, 'triangle', 190, t, 0.1, 0.1, 120); noise(sfxBus, t, 0.08, 0.1, 'bandpass', 900, 1); });
  sfx('boss_roar', (c, t) => { tone(sfxBus, 'sawtooth', 95, t, 0.7, 0.18, 52); tone(sfxBus, 'square', 70, t + 0.08, 0.7, 0.11, 42); noise(sfxBus, t, 0.8, 0.16, 'lowpass', 380); });
  sfx('telegraph', (c, t) => { tone(sfxBus, 'sine', 300, t, 0.2, 0.055, 520); });
  sfx('shoot', (c, t) => { tone(sfxBus, 'triangle', 520, t, 0.1, 0.05, 300); });
  sfx('pickup', (c, t) => { tone(sfxBus, 'sine', 700, t, 0.1, 0.08, 1100); tone(sfxBus, 'sine', 1100, t + 0.06, 0.14, 0.07, 1480); });
  sfx('campfire', (c, t) => { noise(sfxBus, t, 0.5, 0.16, 'bandpass', 600, 0.7); for (let i = 0; i < 4; i++) tone(sfxBus, 'sine', 520 + i * 140, t + i * 0.07, 0.2, 0.07, 780 + i * 200); });
  sfx('fragment', (c, t) => { tone(sfxBus, 'sine', 1040, t, 0.25, 0.1, 1560); tone(sfxBus, 'triangle', 1560, t + 0.1, 0.32, 0.08, 2080); });
  sfx('chest', (c, t) => { tone(sfxBus, 'triangle', 392, t, 0.12, 0.1, 523); tone(sfxBus, 'triangle', 523, t + 0.1, 0.12, 0.1, 659); tone(sfxBus, 'triangle', 659, t + 0.2, 0.25, 0.12, 1046); });
  sfx('lock_tick', (c, t) => { tone(sfxBus, 'square', 900, t, 0.03, 0.04); });
  sfx('lock_ok', (c, t) => { tone(sfxBus, 'triangle', 880, t, 0.1, 0.1, 1320); });
  sfx('lock_fail', (c, t) => { tone(sfxBus, 'sawtooth', 180, t, 0.18, 0.1, 110); });
  sfx('purchase', (c, t) => { [523, 659, 784, 1046].forEach((f, i) => tone(sfxBus, 'triangle', f, t + i * 0.07, 0.24, 0.1)); });
  sfx('equip', (c, t) => { tone(sfxBus, 'sine', 700, t, 0.12, 0.09, 1050); });
  sfx('levelup', (c, t) => { [523, 659, 784, 1046, 1318].forEach((f, i) => { tone(sfxBus, 'triangle', f, t + i * 0.09, 0.4, 0.12); tone(sfxBus, 'sine', f * 2, t + i * 0.09, 0.3, 0.04); }); });
  sfx('unlock', (c, t) => { [392, 523, 659, 784, 1046].forEach((f, i) => tone(sfxBus, 'triangle', f, t + i * 0.08, 0.45, 0.1)); noise(sfxBus, t, 0.3, 0.06, 'highpass', 3000); });
  sfx('victory', (c, t) => { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => { tone(sfxBus, 'triangle', f, t + i * 0.12, 0.55, 0.11); tone(sfxBus, 'sine', f / 2, t + i * 0.12, 0.5, 0.07); }); });
  sfx('defeat', (c, t) => { [392, 349, 311, 262].forEach((f, i) => tone(sfxBus, 'triangle', f, t + i * 0.22, 0.55, 0.12, f * 0.94)); });
  sfx('emote', (c, t) => { tone(sfxBus, 'sine', 700, t, 0.08, 0.07, 1000); tone(sfxBus, 'sine', 1000, t + 0.08, 0.1, 0.06, 1300); });
  sfx('minigame_tick', (c, t) => { tone(sfxBus, 'square', 1100, t, 0.02, 0.025); });

  /* ─────────────── Генеративная музыка ─────────────── */
  const THEMES = {
    menu:   { bpm: 78,  root: 62, scale: [0, 2, 3, 7, 9, 10, 12, 14], chords: [[0, 3, 7, 10], [0, 4, 7, 11], [-2, 2, 5, 9], [-4, 0, 3, 7]], pattern: [1, 0, 2, 0, 3, 0, 2, 1, 0, 2, 0, 3, 0, 1, 2, 0], pad: 'triangle', lead: 'sine' },
    map:    { bpm: 92,  root: 60, scale: [0, 2, 4, 7, 9, 12, 14, 16], chords: [[0, 4, 7, 11], [0, 4, 7, 12], [-3, 0, 4, 9], [-5, -1, 2, 7]], pattern: [1, 0, 2, 1, 0, 3, 0, 2, 1, 0, 3, 0, 2, 1, 0, 3], pad: 'sine', lead: 'triangle' },
    battle: { bpm: 116, root: 57, scale: [0, 2, 3, 5, 7, 8, 10, 12], chords: [[0, 3, 7, 10], [0, 3, 7, 12], [-2, 2, 5, 9], [-4, 0, 3, 7]], pattern: [1, 1, 2, 0, 3, 1, 2, 0, 1, 2, 0, 3, 1, 2, 1, 0], pad: 'triangle', lead: 'triangle', drums: true },
    boss:   { bpm: 140, root: 55, scale: [0, 1, 3, 5, 7, 8, 10, 12], chords: [[0, 3, 7, 10], [-1, 3, 6, 10], [-4, 0, 3, 7], [-2, 2, 5, 9]], pattern: [1, 2, 1, 3, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1, 3, 2], pad: 'sawtooth', lead: 'triangle', drums: true, intense: true },
    pass:   { bpm: 100, root: 64, scale: [0, 2, 4, 7, 9, 11, 12, 14], chords: [[0, 4, 7, 11], [-3, 0, 4, 7], [-5, -1, 2, 7], [-1, 2, 5, 9]], pattern: [2, 0, 1, 3, 0, 2, 0, 1, 3, 0, 2, 0, 1, 2, 0, 3], pad: 'triangle', lead: 'sine' },
    calm:   { bpm: 80,  root: 60, scale: [0, 2, 3, 7, 9, 10, 12, 14], chords: [[0, 3, 7, 10], [-2, 2, 5, 9], [-4, 0, 3, 7], [-5, -1, 2, 7]], pattern: [2, 0, 0, 1, 0, 2, 0, 0, 1, 0, 3, 0, 2, 0, 1, 0], pad: 'sine', lead: 'sine' }
  };

  function midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  function scheduleStep(theme) {
    if (!ctx || !musicOn) return;
    const T = THEMES[theme] || THEMES.menu;
    const s = step % 16;
    const bar = Math.floor(step / 16) % 4;
    const t = ctx.currentTime + 0.02;
    const chord = T.chords[bar];
    const eighth = 60 / T.bpm / 2;
    if (s === 0 || s === 8) {
      // мягкая подушка аккорда
      chord.forEach((semi, i) => {
        tone(musicBus, T.pad, midi(T.root + semi - (T.intense ? 12 : 0)), t, eighth * 7.4, T.intense ? 0.028 : 0.04, null, 0.25 + i * 0.03);
      });
    }
    if (s % 4 === 0) {
      tone(musicBus, 'sine', midi(T.root + chord[0] - 24), t, eighth * 3.2, T.intense ? 0.17 : 0.13, null, 0.015);
    }
    if (s === 6 || s === 14) tone(musicBus, 'sine', midi(T.root + chord[0] - 12), t, eighth * 1.2, 0.07, null, 0.01);
    const p = T.pattern[s];
    if (p > 0) {
      const idx = (p === 1 ? 0 : p === 2 ? 2 : 4) + ((bar + s) % 3 === 0 ? 1 : 0);
      const semi = T.scale[idx % T.scale.length];
      const oct = ((s + bar) % 5 === 0) ? 12 : 0;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = T.lead; o.frequency.value = midi(T.root + semi + oct);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.075, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + eighth * 1.7);
      o.connect(g); g.connect(musicBus); g.connect(delay);
      o.start(t); o.stop(t + eighth * 2);
    }
    if (T.drums) {
      if (s % 8 === 0) { tone(musicBus, 'sine', 95, t, 0.14, 0.15, 42, 0.004); noise(musicBus, t, 0.05, 0.04, 'lowpass', 500); }
      if (s === 4 || s === 12) noise(musicBus, t, 0.09, 0.07, 'bandpass', 1800, 0.8);
      if (s % 2 === 1) noise(musicBus, t, 0.035, 0.018, 'highpass', 6000);
    }
    step++;
  }

  function startTheme(theme) {
    stopMusic();
    currentTheme = theme;
    if (!ctx || !musicOn) return;
    const T = THEMES[theme] || THEMES.menu;
    step = 0;
    const ms = 60000 / T.bpm / 2;
    timer = setInterval(() => { if (musicOn) scheduleStep(theme); }, ms);
    // первый шаг сразу после возобновления контекста
    scheduleStep(theme);
  }
  function stopMusic() {
    if (timer) { clearInterval(timer); timer = null; }
  }
  function playMusic(theme) {
    if (currentTheme === theme && timer) return;
    currentTheme = theme;
    if (!ctx) return; // запустится после unlock()
    if (musicOn) startTheme(theme);
  }

  ML.Audio = {
    unlock, configure, play, playMusic, stopMusic,
    get isUnlocked() { return unlocked; },
    get currentTheme() { return currentTheme; }
  };
})();
