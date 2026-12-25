/* MANUL & LYS — аватары, рамки и превью предметов для интерфейса */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const A = ML.Art = ML.Art || {};
  const D = ML.DATA;
  const { fillEll, fillRR, strokeRR, rr, circle, rgba, shade, glow, wrapText } = A._;

  function roundClip(ctx, x, y, w, h, r) { rr(ctx, x, y, w, h, r); ctx.clip(); }

  A.drawFrameArt = function (ctx, cx, cy, r, frameId, transparent) {
    const it = D.ITEMS[frameId] || D.ITEMS.frame_default;
    const c = (it.colors || ['#d9c3a0', '#8d7b64']);
    ctx.save();
    ctx.lineCap = 'round';
    if (!transparent) { ctx.fillStyle = 'rgba(8,12,24,.55)'; ctx.beginPath(); ctx.arc(cx, cy, r + 7, 0, Math.PI * 2); ctx.fill(); }
    if (frameId === 'frame_neon' || frameId === 'frame_crystal') glow(ctx, c[0], 10);
    if (frameId === 'frame_neon') {
      ctx.strokeStyle = c[0]; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, r, -0.5, 2.1); ctx.stroke();
      ctx.strokeStyle = c[1]; ctx.beginPath(); ctx.arc(cx, cy, r, 2.35, 4.95); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r + 5, -0.3, 0.8); ctx.stroke();
    } else if (frameId === 'frame_crystal') {
      ctx.strokeStyle = c[0]; ctx.lineWidth = 5; ctx.fillStyle = 'rgba(150,220,255,.12)';
      ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 - Math.PI / 2; const x = cx + Math.cos(a) * (r + 4), y = cy + Math.sin(a) * (r + 4); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.closePath(); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; fillEll(ctx, cx + Math.cos(a) * (r + 8), cy + Math.sin(a) * (r + 8), 5, 5, '#e6fbff', Math.PI / 4); }
    } else if (frameId === 'frame_gold') {
      const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#fff0ad'); g.addColorStop(0.5, c[0]); g.addColorStop(1, c[1]);
      ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(cx, cy, r - 6, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; fillEll(ctx, cx + Math.cos(a) * (r + 5), cy + Math.sin(a) * (r + 5), 3.4, 3.4, '#fff3b8'); }
    } else if (frameId === 'frame_legend') {
      const g = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r); g.addColorStop(0, '#ffe38a'); g.addColorStop(0.5, '#ff9f5c'); g.addColorStop(1, '#ff6b7d');
      ctx.strokeStyle = g; ctx.lineWidth = 6.5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,240,190,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r - 7, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2; const rr2 = r + 5; fillEll(ctx, cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2, i % 2 ? 2.2 : 4.2, i % 2 ? 2.2 : 4.2, i % 2 ? '#fff3c0' : '#ffe07a'); }
      ctx.fillStyle = '#ffe07a'; const sx = cx, sy = cy - r - 13;
      ctx.beginPath(); for (let i = 0; i < 10; i++) { const rad = i % 2 ? 3.6 : 8; const a = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(sx + Math.cos(a) * rad, sy + Math.sin(a) * rad); } ctx.closePath(); ctx.fill();
    } else if (frameId === 'frame_steppe') {
      for (let i = 0; i < 8; i++) { ctx.strokeStyle = i % 2 ? c[0] : c[1]; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.arc(cx, cy, r, i * Math.PI / 4 + 0.16, (i + 1) * Math.PI / 4 - 0.16); ctx.stroke(); }
      ctx.fillStyle = c[0]; ctx.beginPath(); ctx.moveTo(cx, cy - r - 11); ctx.lineTo(cx + 8, cy - r - 1); ctx.lineTo(cx, cy - r + 9); ctx.lineTo(cx - 8, cy - r - 1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffe6b0'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r - 7, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.strokeStyle = c[1]; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = c[0]; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r - 6, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  };

  function drawAvatarContent(ctx, cx, cy, r, avatarId, t) {
    const it = D.ITEMS[avatarId] || D.ITEMS.avatar_manul;
    const hero = it.hero || 'manul';
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    const bg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r * 1.1);
    if (hero === 'lys') { bg.addColorStop(0, '#5d3a5a'); bg.addColorStop(1, '#1c1830'); }
    else if (hero === 'khan') { bg.addColorStop(0, '#a1583f'); bg.addColorStop(1, '#2d1630'); }
    else if (hero === 'pelmen') { bg.addColorStop(0, '#5b568f'); bg.addColorStop(1, '#161a3a'); }
    else { bg.addColorStop(0, '#4a4a63'); bg.addColorStop(1, '#171c2e'); }
    ctx.fillStyle = bg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    const gg = ctx.createLinearGradient(0, cy, 0, cy + r); gg.addColorStop(0, 'rgba(0,0,0,0)'); gg.addColorStop(1, 'rgba(0,0,0,.38)');
    ctx.fillStyle = gg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    if (hero === 'manul' || hero === 'lys') {
      const sc = r * 1.68 / 92;
      ctx.save(); ctx.translate(cx, cy + r * 0.93); ctx.scale(sc, sc);
      A.drawHero(ctx, hero, 0, 0, { skinId: it.skin, t: t || 0, state: 'idle' });
      ctx.restore();
    } else if (hero === 'both') {
      ctx.save(); ctx.translate(cx - r * 0.34, cy + r * 1.0); ctx.scale(r * 1.28 / 92, r * 1.28 / 92);
      A.drawHero(ctx, 'manul', 0, 0, { skinId: 'manul_classic', t: t || 0, state: 'idle' }); ctx.restore();
      ctx.save(); ctx.translate(cx + r * 0.38, cy + r * 1.02); ctx.scale(r * 1.26 / 92, r * 1.26 / 92);
      A.drawHero(ctx, 'lys', 0, 0, { skinId: 'lys_classic', t: (t || 0) + 0.5, state: 'idle' }); ctx.restore();
    } else {
      const sc = hero === 'khan' ? r / 102 : r / 92;
      ctx.save(); ctx.translate(cx, cy + r * 0.96); ctx.scale(sc, sc);
      A.drawBoss(ctx, { art: hero, x: 0, y: 0, phase: 1, hitFlash: 0, stun: 0, scale: 1, introT: 0, deadT: 0 }, t || 0);
      ctx.restore();
    }
    ctx.restore();
  }

  A.paintAvatars = function (root) {
    (root || document).querySelectorAll('canvas[data-avatar]').forEach(cv => A.paintAvatar(cv, cv.dataset.avatar, cv.dataset.frame || 'frame_default'));
  };

  A.paintAvatar = function (canvas, avatarId, frameId, size) {
    const px = size || 160;
    canvas.width = px; canvas.height = px;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, px, px);
    const cx = px / 2, cy = px / 2, r = px * 0.355;
    drawAvatarContent(ctx, cx, cy, r, avatarId, 1.2);
    ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = Math.max(1.5, px * 0.012); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    A.drawFrameArt(ctx, cx, cy, r, frameId || 'frame_default', true);
  };

  A.drawAvatarInto = function (ctx, cx, cy, r, avatarId, frameId, t) {
    drawAvatarContent(ctx, cx, cy, r, avatarId, t);
    A.drawFrameArt(ctx, cx, cy, r, frameId || 'frame_default', true);
  };

  /* ─────────────── Превью предметов ─────────────── */
  function previewBg(ctx, W, H, color, color2) {
    ctx.clearRect(0, 0, W, H);
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, color2 || '#27314f'); g.addColorStop(1, '#141a2c');
    ctx.fillStyle = g; roundClip(ctx, 0, 0, W, H, 14); ctx.fillRect(0, 0, W, H);
    const rg = ctx.createRadialGradient(W * 0.5, H * 0.52, 4, W * 0.5, H * 0.52, W * 0.6);
    rg.addColorStop(0, rgba(color, 0.42)); rg.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.beginPath(); ctx.arc(W - 18, 16, 26, 0, Math.PI * 2); ctx.fill();
  }
  function stage(ctx, y) { fillEll(ctx, 74, y, 52, 11, 'rgba(0,0,0,.3)'); fillEll(ctx, 74, y - 1, 42, 7, 'rgba(255,255,255,.08)'); }
  function sparkle(ctx, x, y, r, color) { ctx.fillStyle = color; ctx.beginPath(); for (let i = 0; i < 8; i++) { const rad = i % 2 ? r * 0.35 : r; const a = i * Math.PI / 4; ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); }

  A.drawItemPreview = function (canvas, itemId) {
    const it = D.ITEMS[itemId]; if (!it) return;
    const W = 148, H = 104;
    canvas.width = W * 2; canvas.height = H * 2;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    const rar = D.RARITY[it.rarity] || D.RARITY.common;
    const pal = it.pal || { accent: rar.color };
    previewBg(ctx, W, H, pal.accent || rar.color, shade(pal.fur || rar.color, -0.62));
    if (it.type === 'skin_manul' || it.type === 'skin_lys') {
      stage(ctx, 96);
      ctx.save(); glow(ctx, pal.accent, 16); ctx.globalAlpha = 0.35; fillEll(ctx, 74, 58, 42, 42, pal.accent); ctx.restore();
      ctx.save(); ctx.translate(74, 102); ctx.scale(0.82, 0.82);
      A.drawHero(ctx, it.hero, 0, 0, { skinId: itemId, t: 1.4, state: 'idle' });
      ctx.restore();
      sparkle(ctx, 22, 24, 5, 'rgba(255,255,255,.65)'); sparkle(ctx, 126, 32, 4, rgba(pal.accent, 0.8)); circle(ctx, 118, 16, 2, 'rgba(255,255,255,.5)');
    } else if (it.type === 'emote') {
      fillEll(ctx, 74, 48, 46, 32, 'rgba(255,255,255,.96)');
      ctx.beginPath(); ctx.moveTo(62, 76); ctx.lineTo(54, 92); ctx.lineTo(82, 78); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.96)'; ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '30px "Segoe UI Emoji", "Apple Color Emoji", sans-serif'; ctx.fillText(it.icon || '💬', 74, 40);
      ctx.fillStyle = '#3a3346'; ctx.font = '800 11px Manrope, sans-serif';
      wrapText(ctx, it.text || it.name, 74, 66, 70, 12, 2);
      sparkle(ctx, 20, 26, 5, rgba(pal.accent, 0.8)); sparkle(ctx, 130, 24, 4, 'rgba(255,255,255,.6)');
    } else if (it.type === 'victory') {
      stage(ctx, 98);
      ctx.save(); ctx.translate(46, 96); ctx.scale(0.62, 0.62); A.drawHero(ctx, 'manul', 0, 0, { skinId: 'manul_classic', t: 2.2, state: 'victory' }); ctx.restore();
      ctx.save(); ctx.translate(102, 96); ctx.scale(0.62, 0.62); A.drawHero(ctx, 'lys', 0, 0, { skinId: 'lys_classic', t: 2.2, state: 'victory' }); ctx.restore();
      const cols = ['#ffd166', '#ff7f6e', '#7fe4ff', '#c7b8ff', '#9bffb0'];
      for (let i = 0; i < 22; i++) { const x = (i * 37 + 11) % 140 + 4, y = (i * 23 + 9) % 55 + 4; ctx.fillStyle = cols[i % cols.length]; ctx.globalAlpha = 0.85; fillRR(ctx, x, y, 5, 3, 1.5, cols[i % cols.length]); ctx.globalAlpha = 1; }
      if (itemId === 'victory_pelmen') { ctx.font = '17px "Segoe UI Emoji", sans-serif'; ctx.textAlign = 'center'; [[30, 26], [70, 16], [112, 24], [92, 38], [48, 44]].forEach(p => ctx.fillText('🥟', p[0], p[1])); }
      if (itemId === 'victory_starfall') { sparkle(ctx, 74, 22, 11, '#fff3b8'); sparkle(ctx, 26, 36, 6, '#ffe38a'); sparkle(ctx, 122, 38, 6, '#ffe38a'); }
    } else if (it.type === 'spawn') {
      const col = it.color || '#ffd166';
      ctx.save(); glow(ctx, col, 18); fillEll(ctx, 74, 56, 24, 34, rgba(col, 0.25)); ctx.restore();
      for (let i = 0; i < 26; i++) {
        const a = i / 26 * Math.PI * 2 + 0.2, d = 22 + (i % 4) * 9;
        const x = 74 + Math.cos(a) * d * 1.15, y = 56 + Math.sin(a) * d * 0.8;
        ctx.fillStyle = i % 3 === 0 ? '#ffffff' : col; ctx.globalAlpha = 0.55 + (i % 3) * 0.15;
        if (i % 2) circle(ctx, x, y, 2.4 + (i % 3), ctx.fillStyle); else sparkle(ctx, x, y, 4 + (i % 3), ctx.fillStyle);
      }
      ctx.globalAlpha = 1;
      if (itemId === 'spawn_dumplings') { ctx.font = '18px "Segoe UI Emoji", sans-serif'; ctx.textAlign = 'center'; [[40, 38], [72, 26], [108, 38], [56, 66], [94, 62]].forEach(p => ctx.fillText('🥟', p[0], p[1])); }
      ctx.save(); ctx.translate(74, 92); ctx.scale(0.5, 0.5); ctx.globalAlpha = 0.92; A.drawHero(ctx, 'manul', 0, 0, { skinId: 'manul_classic', t: 1.3, state: 'idle' }); ctx.restore();
    } else if (it.type === 'avatar') {
      drawAvatarContent(ctx, 74, 52, 34, itemId, 1.1);
      A.drawFrameArt(ctx, 74, 52, 34, 'frame_default', true);
    } else if (it.type === 'frame') {
      drawAvatarContent(ctx, 74, 52, 32, 'avatar_manul', 1.1);
      A.drawFrameArt(ctx, 74, 52, 32, itemId, true);
      sparkle(ctx, 20, 22, 4, 'rgba(255,255,255,.55)'); sparkle(ctx, 128, 82, 4, rgba(pal.accent ? pal.accent[0] : rar.color, 0.7));
    } else if (it.type === 'title') {
      ctx.save(); ctx.translate(74, 52);
      const g = ctx.createLinearGradient(-62, 0, 62, 0); g.addColorStop(0, rgba(rar.color, 0.12)); g.addColorStop(0.5, rgba(rar.color, 0.42)); g.addColorStop(1, rgba(rar.color, 0.12));
      fillRR(ctx, -62, -25, 124, 50, 12, g.rgb ? g : g); ctx.strokeStyle = rgba(rar.color, 0.85); ctx.lineWidth = 2; strokeRR(ctx, -62, -25, 124, 50, 12, rgba(rar.color, 0.85), 2);
      ctx.font = '24px "Segoe UI Emoji", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(it.icon || '🏅', 0, -9);
      ctx.fillStyle = '#fff6e2'; ctx.font = '800 10.5px Manrope, sans-serif'; wrapText(ctx, it.name, 0, 13, 104, 11, 2);
      ctx.restore();
      sparkle(ctx, 18, 20, 5, rgba(rar.color, 0.9)); sparkle(ctx, 130, 86, 5, rgba(rar.color, 0.9));
    } else {
      ctx.font = '44px "Segoe UI Emoji", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(it.icon || '✨', 74, 52);
    }
  };
})();
