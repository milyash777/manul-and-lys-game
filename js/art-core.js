/* MANUL & LYS — герои и базовые художественные примитивы */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const Art = ML.Art = ML.Art || {};
  const D = ML.DATA;

  function ell(ctx, x, y, rx, ry, rot) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot || 0, 0, Math.PI * 2); }
  function fillEll(ctx, x, y, rx, ry, color, rot) { ell(ctx, x, y, rx, ry, rot); ctx.fillStyle = color; ctx.fill(); }
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function fillRR(ctx, x, y, w, h, r, color) { rr(ctx, x, y, w, h, r); ctx.fillStyle = color; ctx.fill(); }
  function strokeRR(ctx, x, y, w, h, r, color, lw) { rr(ctx, x, y, w, h, r); ctx.strokeStyle = color; ctx.lineWidth = lw || 2; ctx.stroke(); }
  function hexToRgb(hex) {
    let h = String(hex || '#888888').replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  function shade(hex, f) {
    const c = hexToRgb(hex);
    const m = v => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))));
    return `rgb(${m(c.r)},${m(c.g)},${m(c.b)})`;
  }
  function rgba(hex, a) { const c = hexToRgb(hex); return `rgba(${c.r},${c.g},${c.b},${a})`; }
  function mix(a, b, t) { const A = hexToRgb(a), B = hexToRgb(b); return `rgb(${Math.round(A.r + (B.r - A.r) * t)},${Math.round(A.g + (B.g - A.g) * t)},${Math.round(A.b + (B.b - A.b) * t)})`; }
  function tri(ctx, x1, y1, x2, y2, x3, y3, color) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); if (color) { ctx.fillStyle = color; ctx.fill(); } }
  function circle(ctx, x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (color) { ctx.fillStyle = color; ctx.fill(); } }
  function blobPath(ctx, circles, color) {
    ctx.fillStyle = color;
    circles.forEach(c => { ctx.beginPath(); ctx.ellipse(c[0], c[1], c[2], c[3] == null ? c[2] : c[3], 0, 0, Math.PI * 2); ctx.fill(); });
  }
  function glow(ctx, color, blur) { ctx.shadowColor = color; ctx.shadowBlur = blur; }
  function noGlow(ctx) { ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; }
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function wrapText(ctx, text, x, y, maxW, lineH, maxLines) {
    const words = String(text).split(' '); let line = '', lines = [];
    for (const w of words) {
      const test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
    }
    if (line) lines.push(line);
    if (maxLines && lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/.{0,2}$/, '…'); }
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lineH));
    return lines.length;
  }
  function skinPal(heroId, skinId) {
    const it = D.ITEMS[skinId] || D.ITEMS[heroId + '_classic'];
    return (it && it.pal) || D.ITEMS[heroId + '_classic'].pal;
  }

  const P = { ell, fillEll, rr, fillRR, strokeRR, shade, rgba, mix, tri, circle, blobPath, glow, noGlow, mulberry32, hash, wrapText, skinPal, hexToRgb };
  Art._ = P;

  /* ─────────────── Манул ─────────────── */
  function drawManul(ctx, pal, o, t) {
    const fur = pal.fur, belly = pal.belly, dark = pal.dark, accent = pal.accent, eye = pal.eye, extra = pal.extra;
    const moving = o.state === 'run' || o.state === 'dash';
    const ph = 0.25;
    const sw = Math.sin(t * 2.1 + ph) * 5;
    const legL = moving ? Math.sin(t * 11) * 5 : 0;
    const blink = ((t + 0.8) % 4.3) < 0.13;
    const heavy = Math.abs(Math.sin(t * 2.6)) * 1.6;

    // королевский плащ
    if (extra === 'royal') {
      ctx.fillStyle = '#8e2f3f';
      ctx.beginPath(); ctx.moveTo(-24, -62); ctx.quadraticCurveTo(-52, -28, -46, 0); ctx.quadraticCurveTo(0, 10, 46, 0); ctx.quadraticCurveTo(52, -28, 24, -62); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffd447'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = 'rgba(255,212,71,.35)'; fillEll(ctx, 0, -22, 22, 26);
    }

    // хвост
    ctx.lineCap = 'round';
    ctx.strokeStyle = fur; ctx.lineWidth = 23;
    ctx.beginPath(); ctx.moveTo(22, -22); ctx.bezierCurveTo(46, -14, 62, -36 + sw, 50, -58 + sw); ctx.stroke();
    ctx.strokeStyle = rgba(pal.dark, 0.8); ctx.lineWidth = 7;
    [[34, -22, 39, -34], [45, -33, 49, -45], [52, -46, 54, -56]].forEach((s, i) => {
      ctx.beginPath(); ctx.moveTo(s[0], s[1] + sw * 0.35 * i); ctx.lineTo(s[2], s[3] + sw * 0.6 * i); ctx.stroke();
    });
    fillEll(ctx, 50, -60 + sw, 12, 13, dark);
    if (extra === 'visor') { ctx.save(); glow(ctx, accent, 14); ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(30, -22); ctx.bezierCurveTo(46, -16, 58, -34 + sw, 50, -52 + sw); ctx.stroke(); ctx.restore(); }

    // тело
    ctx.fillStyle = shade(fur, -0.22); fillEll(ctx, 0, -8, 30, 15);
    blobPath(ctx, [[0, -36, 36, 34], [-25, -44, 20], [25, -44, 20], [-28, -23, 18], [28, -23, 18], [-24, -28, 22, 28], [24, -28, 22, 28]], fur);
    // мягкие тени и блики
    ctx.fillStyle = rgba(pal.dark, 0.16); fillEll(ctx, 0, -12, 30, 14);
    ctx.fillStyle = 'rgba(255,255,255,.12)'; fillEll(ctx, -14, -54, 18, 12, -0.4);
    fillEll(ctx, 0, -25, 23, 22, belly);
    // полоски на боках
    ctx.strokeStyle = rgba(pal.dark, 0.45); ctx.lineWidth = 4;
    [[-32, -44, -22, -40], [-36, -34, -26, -31], [32, -44, 22, -40], [36, -34, 26, -31]].forEach(s => { ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke(); });
    if (extra === 'visor') {
      ctx.save(); glow(ctx, accent, 12); ctx.strokeStyle = accent; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-24, -42); ctx.lineTo(-14, -38); ctx.moveTo(24, -42); ctx.lineTo(14, -38); ctx.stroke(); ctx.restore();
    }

    // лапы
    [[-19, legL, 13], [19, -legL, -13]].forEach(([px, ly]) => {
      fillEll(ctx, px, -5 + ly, 13, 10, dark);
      fillEll(ctx, px, -8 + ly, 10, 7, shade(fur, -0.25));
      ctx.strokeStyle = rgba('#000000', 0.25); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(px - 4, -2 + ly); ctx.lineTo(px - 4, 2 + ly); ctx.moveTo(px + 1, -1 + ly); ctx.lineTo(px + 1, 3 + ly); ctx.stroke();
    });

    // шарф/воротник
    if (extra === 'scarf' || extra === 'ice') {
      const col = extra === 'ice' ? accent : accent;
      ctx.fillStyle = col; rr(ctx, -25, -52, 50, 11, 6); ctx.fill();
      ctx.fillStyle = shade(col, -0.2);
      ctx.beginPath(); ctx.moveTo(14, -46); ctx.quadraticCurveTo(30, -42, 34, -26); ctx.lineTo(24, -22); ctx.quadraticCurveTo(22, -36, 10, -42); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = rgba('#ffffff', 0.3); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-18, -48); ctx.lineTo(10, -48); ctx.stroke();
    }
    if (extra === 'chef') {
      ctx.fillStyle = '#ffffff'; rr(ctx, -25, -53, 50, 11, 6); ctx.fill();
      ctx.fillStyle = '#d9483c'; ctx.beginPath(); ctx.moveTo(14, -48); ctx.lineTo(30, -46); ctx.lineTo(22, -24); ctx.lineTo(12, -30); ctx.closePath(); ctx.fill();
      ctx.fillStyle = accent; rr(ctx, -15, -32, 30, 24, 8); ctx.fill();
      ctx.fillStyle = '#ffffff'; rr(ctx, -10, -28, 20, 16, 5); ctx.fill();
    }

    // голова
    ctx.save(); ctx.translate(0, -62); ctx.rotate(Math.sin(t * 1.3) * 0.022 + (o.attackTilt || 0));
    // уши
    const earTw = Math.sin(t * 3.1) * 1.2;
    ctx.fillStyle = fur;
    ctx.beginPath(); ctx.moveTo(-28, -22); ctx.quadraticCurveTo(-34 - earTw, -42, -30 - earTw, -44); ctx.quadraticCurveTo(-18, -38, -8, -28); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(28, -22); ctx.quadraticCurveTo(34 + earTw, -42, 30 + earTw, -44); ctx.quadraticCurveTo(18, -38, 8, -28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rgba(pal.dark, 0.75);
    tri(ctx, -25, -27, -28 - earTw, -39, -15, -30, rgba(pal.dark, 0.65));
    tri(ctx, 25, -27, 28 + earTw, -39, 15, -30, rgba(pal.dark, 0.65));
    // щёки и голова
    fillEll(ctx, -25, -5, 17, 15, fur); fillEll(ctx, 25, -5, 17, 15, fur);
    fillEll(ctx, 0, -11, 29, 25, fur);
    ctx.fillStyle = 'rgba(255,255,255,.10)'; fillEll(ctx, -10, -24, 17, 9, -0.35);
    // тёмные полоски на лбу
    ctx.fillStyle = rgba(pal.dark, 0.55);
    tri(ctx, -9, -35, -6, -26, -2, -34); tri(ctx, 9, -35, 6, -26, 2, -34); tri(ctx, 0, -37, 3, -28, -3, -28);
    // слёзные дорожки
    ctx.strokeStyle = rgba(pal.dark, 0.5); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-16, -8); ctx.quadraticCurveTo(-24, -2, -24, 5); ctx.moveTo(16, -8); ctx.quadraticCurveTo(24, -2, 24, 5); ctx.stroke();

    // глаза
    [-1, 1].forEach(side => {
      const ex = side * 11.5, ey = -12;
      if (blink) { ctx.strokeStyle = dark; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ex - 6, ey); ctx.lineTo(ex + 6, ey); ctx.stroke(); }
      else {
        fillEll(ctx, ex, ey, 6.4, 4.8, eye);
        fillEll(ctx, ex, ey, 2, 3.8, '#1d1a18');
        fillEll(ctx, ex - 2 * side, ey - 1.7, 1.5, 1.5, 'rgba(255,255,255,.75)');
        ctx.strokeStyle = '#2a221d'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 8 * side, ey - 5.5); ctx.lineTo(ex + 6 * side, ey - 3.2); ctx.stroke();
      }
    });
    // нос и морда
    fillEll(ctx, 0, 0, 12.5, 9, shade(belly, 0.05));
    ctx.fillStyle = '#5c3a32';
    ctx.beginPath(); ctx.moveTo(-4.2, -4); ctx.quadraticCurveTo(0, -6.5, 4.2, -4); ctx.quadraticCurveTo(2.5, 0.5, 0, 1.5); ctx.quadraticCurveTo(-2.5, 0.5, -4.2, -4); ctx.fill();
    ctx.strokeStyle = '#4a3029'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 1.5); ctx.lineTo(0, 4); ctx.quadraticCurveTo(-4, 7.5, -7, 4.2); ctx.moveTo(0, 4); ctx.quadraticCurveTo(4, 7.5, 7, 4.2); ctx.stroke();
    ctx.strokeStyle = rgba('#ffffff', 0.65); ctx.lineWidth = 1.1;
    [[-9, 1, -25, -2], [-9, 4, -24, 7], [9, 1, 25, -2], [9, 4, 24, 7]].forEach(w => { ctx.beginPath(); ctx.moveTo(w[0], w[1]); ctx.lineTo(w[2], w[3]); ctx.stroke(); });

    // головные уборы
    if (extra === 'chef') {
      ctx.fillStyle = '#ffffff'; fillRR(ctx, -21, -45, 42, 12, 5, '#ffffff');
      circle(ctx, -14, -51, 12, '#ffffff'); circle(ctx, 0, -55, 14, '#ffffff'); circle(ctx, 14, -51, 12, '#ffffff');
      ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-18, -40); ctx.lineTo(18, -40); ctx.stroke();
    }
    if (extra === 'ice') {
      ctx.save(); glow(ctx, '#9ce9ff', 10); ctx.fillStyle = '#c9f4ff';
      tri(ctx, -12, -34, -8, -50, -2, -34, '#c9f4ff'); tri(ctx, 0, -35, 3, -56, 7, -35, '#e6fbff'); tri(ctx, 10, -34, 15, -48, 18, -32, '#9ce9ff'); ctx.restore();
    }
    if (extra === 'visor') {
      ctx.save(); glow(ctx, accent, 14);
      ctx.fillStyle = 'rgba(10,16,32,.82)'; rr(ctx, -23, -20, 46, 14, 6); ctx.fill();
      ctx.strokeStyle = accent; ctx.lineWidth = 2.2; rr(ctx, -23, -20, 46, 14, 6); ctx.stroke();
      ctx.fillStyle = accent; fillRR(ctx, -18, -15, 12, 3, 1.5, accent); fillRR(ctx, 6, -15, 12, 3, 1.5, accent);
      ctx.restore();
    }
    if (extra === 'royal') {
      ctx.save(); glow(ctx, '#ffd447', 12);
      ctx.fillStyle = '#ffd447'; ctx.beginPath(); ctx.moveTo(-20, -34); ctx.lineTo(-22, -52); ctx.lineTo(-10, -42); ctx.lineTo(0, -56); ctx.lineTo(10, -42); ctx.lineTo(22, -52); ctx.lineTo(20, -34); ctx.closePath(); ctx.fill();
      fillEll(ctx, 0, -45, 3.2, 3.2, '#ff6b6b'); fillEll(ctx, -13, -41, 2.2, 2.2, '#7fe4ff'); fillEll(ctx, 13, -41, 2.2, 2.2, '#7fe4ff');
      ctx.restore();
      ctx.fillStyle = '#ffd447'; fillEll(ctx, 0, 14, 5, 5, '#ffd447');
    }
    ctx.restore();

    // вспышка урона
    if (o.hitFlash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${0.45 * Math.min(1, o.hitFlash)})`;
      fillEll(ctx, 0, -38, 40, 42); fillEll(ctx, 0, -74, 31, 28);
    }
    return heavy;
  }

  /* ─────────────── Лыс ─────────────── */
  function drawLys(ctx, pal, o, t) {
    const fur = pal.fur, belly = pal.belly, dark = pal.dark, accent = pal.accent, eye = pal.eye, extra = pal.extra;
    const moving = o.state === 'run' || o.state === 'dash';
    const ph = 1.9;
    const sw = Math.sin(t * 2.5 + ph) * 7;
    const legL = moving ? Math.sin(t * 12.5 + 0.4) * 5.5 : 0;
    const blink = ((t + 2.1) % 4.8) < 0.12;
    const bob2 = Math.sin(t * 2.5 + ph) * 1.6;

    // хвост (большой, пушистый, живой)
    ctx.save(); ctx.translate(14, -26); ctx.rotate(Math.sin(t * 2.2 + ph) * 0.06);
    ctx.fillStyle = fur;
    ctx.beginPath(); ctx.moveTo(0, 2); ctx.bezierCurveTo(28, 10, 56, -4, 60, -34); ctx.bezierCurveTo(63, -62, 50, -88, 34, -82); ctx.bezierCurveTo(44, -64, 38, -44, 28, -34); ctx.bezierCurveTo(20, -26, 8, -20, -2, -16); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = belly; fillEll(ctx, 48, -76, 22, 26, -0.45);
    ctx.fillStyle = rgba(dark, 0.16); fillEll(ctx, 20, -24, 28, 30);
    if (extra === 'neon') { ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(30, -70); ctx.quadraticCurveTo(46, -52, 44, -34); ctx.stroke(); }
    ctx.restore();
    ctx.restore();
    // кончик хвоста поверх
    fillEll(ctx, 14 + 36, -26 - 58 + bob2 * 0.2, 7, 10, belly, -0.45);

    // задние лапы
    fillRR(ctx, -16 + legL * 0.4, -30, 12, 27, 6, dark);
    fillRR(ctx, 7 - legL * 0.4, -30, 12, 27, 6, dark);
    fillEll(ctx, -14 + legL * 0.4, -4, 12, 7, dark); fillEll(ctx, 11 - legL * 0.4, -4, 12, 7, dark);
    if (extra === 'bangles') { ctx.fillStyle = accent; rr(ctx, -15, -18, 14, 4, 2); ctx.fill(); rr(ctx, 8, -18, 14, 4, 2); ctx.fill(); }

    // стройное тело
    blobPath(ctx, [[0, -46, 23, 33], [-13, -26, 17], [13, -26, 17], [-12, -56, 15], [12, -56, 15]], fur);
    ctx.fillStyle = 'rgba(255,255,255,.12)'; fillEll(ctx, -8, -62, 12, 12, -0.3);
    fillEll(ctx, 3, -44, 12, 25, belly);
    // пушистая грудка
    circle(ctx, -7, -63, 10, belly); circle(ctx, 7, -63, 10, belly); circle(ctx, 0, -58, 11, belly);

    // шарф
    if (extra === 'scarf' || extra === 'bangles') {
      const col = extra === 'bangles' ? accent : accent;
      ctx.fillStyle = col; rr(ctx, -22, -66, 44, 10, 5); ctx.fill();
      ctx.fillStyle = shade(col, -0.18);
      ctx.beginPath(); ctx.moveTo(12, -60); ctx.quadraticCurveTo(28, -53, 31, -34); ctx.lineTo(21, -32); ctx.quadraticCurveTo(19, -47, 8, -54); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = rgba('#ffffff', 0.3); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-14, -62); ctx.lineTo(10, -62); ctx.stroke();
    }
    if (extra === 'bangles') {
      ctx.fillStyle = accent; [-14, -7, 0, 7, 14].forEach(x => { circle(ctx, x, -55 + Math.abs(x) * 0.12, 3, accent); });
    }

    // голова
    ctx.save(); ctx.translate(0, -86); ctx.rotate(Math.sin(t * 1.5 + ph) * 0.024 + (o.attackTilt || 0));
    const earTw = Math.sin(t * 3.4 + ph) * 1.5;
    // уши
    const earL = () => { ctx.beginPath(); ctx.moveTo(-21, -10); ctx.quadraticCurveTo(-27 - earTw, -32, -25 - earTw, -44); ctx.quadraticCurveTo(-12, -34, -5, -18); ctx.closePath(); };
    const earR = () => { ctx.beginPath(); ctx.moveTo(21, -10); ctx.quadraticCurveTo(28 + earTw, -32, 26 + earTw, -44); ctx.quadraticCurveTo(13, -34, 5, -18); ctx.closePath(); };
    ctx.fillStyle = fur; earL(); ctx.fill(); earR(); ctx.fill();
    ctx.fillStyle = rgba(dark, 0.85);
    tri(ctx, -22 - earTw * 0.7, -32, -25 - earTw, -44, -16, -35, rgba(dark, 0.82)); tri(ctx, 22 + earTw * 0.7, -32, 26 + earTw, -44, 16, -35, rgba(dark, 0.82));
    tri(ctx, -19, -17, -23 - earTw * 0.6, -36, -10, -24, rgba(accent, 0.55)); tri(ctx, 19, -17, 24 + earTw * 0.6, -36, 10, -24, rgba(accent, 0.55));

    // голова и меховые щёчки
    fillEll(ctx, -22, 1, 13, 12, fur); fillEll(ctx, 22, 1, 13, 12, fur);
    tri(ctx, -28, -2, -39, 3, -24, 8, belly); tri(ctx, 28, -2, 39, 3, 24, 8, belly);
    fillEll(ctx, 0, -3, 26, 23, fur);
    ctx.fillStyle = 'rgba(255,255,255,.10)'; fillEll(ctx, -8, -16, 15, 9, -0.3);
    // мордочка
    fillEll(ctx, 0, 6, 15, 12, belly);
    // глаза
    [-1, 1].forEach(side => {
      const ex = side * 10.5, ey = -5;
      if (blink) { ctx.strokeStyle = dark; ctx.lineWidth = 2.3; ctx.beginPath(); ctx.moveTo(ex - 6, ey); ctx.lineTo(ex + 6, ey); ctx.stroke(); }
      else {
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(side * 0.1);
        fillEll(ctx, 0, 0, 6.2, 4.7, eye);
        fillEll(ctx, 0, 0, 1.9, 3.7, '#1c1b22');
        fillEll(ctx, -1.8 * side, -1.6, 1.4, 1.4, 'rgba(255,255,255,.8)');
        ctx.strokeStyle = '#2a2024'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-8, -5.2); ctx.quadraticCurveTo(0, -8, 8, -3); ctx.stroke();
        ctx.restore();
      }
    });
    // нос, улыбка, усы
    fillEll(ctx, 0, 3.2, 4.3, 3.3, '#2b2226');
    ctx.strokeStyle = '#3a2926'; ctx.lineWidth = 1.7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 6.2); ctx.quadraticCurveTo(-3.5, 10, -7.5, 7.2); ctx.moveTo(0, 6.2); ctx.quadraticCurveTo(3.5, 10, 8.5, 6.2); ctx.stroke();
    ctx.strokeStyle = rgba('#ffffff', 0.6); ctx.lineWidth = 1;
    [[-10, 7, -25, 4], [-10, 9, -24, 12], [10, 7, 25, 4], [10, 9, 24, 12]].forEach(w => { ctx.beginPath(); ctx.moveTo(w[0], w[1]); ctx.lineTo(w[2], w[3]); ctx.stroke(); });
    // чёлка
    tri(ctx, -6, -24, 0, -31, 5, -22, fur); tri(ctx, 1, -24, 8, -29, 10, -20, fur);

    // аксессуары
    if (extra === 'scarf' || extra === 'bangles') { ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-27, -6, 4, 0, Math.PI * 2); ctx.stroke(); }
    if (extra === 'flower') {
      ctx.fillStyle = accent; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; circle(ctx, -23 + Math.cos(a) * 5, -24 + Math.sin(a) * 5, 4.2, i % 2 ? '#fff2b0' : accent); }
      circle(ctx, -23, -24, 3.4, '#fff6d6');
    }
    if (extra === 'moon') {
      ctx.save(); glow(ctx, accent, 10); ctx.fillStyle = accent;
      ctx.beginPath(); ctx.arc(0, -19, 7, 0.5, Math.PI * 2 - 0.5); ctx.arc(3, -21, 6, Math.PI * 2 - 0.9, 0.9, true); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    if (extra === 'sakura') {
      ctx.fillStyle = accent; for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; circle(ctx, 22 + Math.cos(a) * 5, -25 + Math.sin(a) * 5, 4, i % 2 ? '#fff' : accent); }
      circle(ctx, 22, -25, 3.2, '#ffe38a');
      ctx.fillStyle = 'rgba(255,120,150,.35)'; fillEll(ctx, -17, 3, 6, 3.5); fillEll(ctx, 17, 3, 6, 3.5);
    }
    if (extra === 'neon') {
      ctx.save(); glow(ctx, accent, 12);
      ctx.strokeStyle = accent; ctx.lineWidth = 2; rr(ctx, -21, -12, 17, 12, 5); ctx.stroke(); rr(ctx, 4, -12, 17, 12, 5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4, -7); ctx.lineTo(4, -7); ctx.stroke();
      ctx.restore();
    }
    if (extra === 'halo') {
      ctx.save(); glow(ctx, '#ffd447', 14); ctx.strokeStyle = '#ffd447'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(0, -40 + Math.sin(t * 2.2) * 1.5, 22, 7.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      ctx.fillStyle = '#ffd447'; ctx.beginPath(); ctx.moveTo(-11, -27); ctx.lineTo(-13, -39); ctx.lineTo(-5, -33); ctx.lineTo(0, -43); ctx.lineTo(5, -33); ctx.lineTo(13, -39); ctx.lineTo(11, -27); ctx.closePath(); ctx.fill();
      fillEll(ctx, 0, -34, 2.4, 2.4, '#ff6b8a');
    }
    ctx.restore();

    if (o.hitFlash > 0) {
      ctx.fillStyle = `rgba(255,255,255,${0.45 * Math.min(1, o.hitFlash)})`;
      fillEll(ctx, 0, -42, 26, 38); fillEll(ctx, 0, -88, 28, 26);
    }
    return 0;
  }

  Art.drawHero = function (ctx, heroId, x, y, o) {
    o = o || {};
    const s = o.scale == null ? 1 : o.scale;
    const flip = o.flip === -1 ? -1 : 1;
    const t = o.t == null ? 0 : o.t;
    const pal = skinPal(heroId, o.skinId);
    const state = o.state || 'idle';
    let bob = 0;
    if (state === 'run' || state === 'dash') bob = -Math.abs(Math.sin(t * (heroId === 'lys' ? 12.5 : 11) + (heroId === 'lys' ? 0.4 : 0))) * 4;
    else if (state === 'attack') bob = -Math.sin(Math.min(1, (o.animT || 0.14) / 0.28) * Math.PI) * 4;
    else if (state === 'victory') bob = -Math.abs(Math.sin(t * 5.5 + (heroId === 'lys' ? 1.2 : 0))) * 9;
    else if (state === 'down') bob = 0;
    else bob = Math.sin(t * 2.5 + (heroId === 'lys' ? 1.9 : 0.25)) * 1.7;

    ctx.save();
    ctx.globalAlpha *= o.alpha == null ? 1 : o.alpha;
    ctx.translate(x, y);
    ctx.scale(s * flip, s);
    if (o.rotation) ctx.rotate(o.rotation);
    if (state === 'down') { ctx.translate(0, -8); ctx.rotate(-0.35 * flip); ctx.translate(0, 8); }
    // тень
    if (!o.noShadow) { ctx.fillStyle = 'rgba(0,0,0,.30)'; ell(ctx, 0, 3, heroId === 'manul' ? 36 : 30, 10); ctx.fill(); }
    ctx.translate(0, bob);
    if (state === 'victory') {
      ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = 'rgba(255,220,130,.7)'; ell(ctx, 0, 4 - bob, 38, 11); ctx.fill(); ctx.restore();
    }
    if (heroId === 'manul') drawManul(ctx, pal, o, t); else drawLys(ctx, pal, o, t);
    ctx.restore();
  };

  Art.drawManulBall = function (ctx, x, y, angle, skinId, t, scale) {
    const pal = skinPal('manul', skinId);
    const s = scale || 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 28, 36, 10); ctx.fill();
    ctx.translate(0, 2);
    ctx.save(); ctx.rotate(angle || 0);
    // колючки-комья шерсти
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      fillEll(ctx, Math.cos(a) * 34, Math.sin(a) * 34, 15, 11, i % 2 ? pal.fur : shade(pal.fur, -0.14), a);
    }
    fillEll(ctx, 0, 0, 34, 34, pal.fur);
    fillEll(ctx, 0, 0, 27, 27, pal.belly, 0);
    ctx.strokeStyle = rgba(pal.dark, 0.5); ctx.lineWidth = 4; ctx.lineCap = 'round';
    [[-22, -8, -8, -4], [22, -8, 8, -4], [-20, 10, -6, 8], [20, 10, 6, 8]].forEach(l => { ctx.beginPath(); ctx.moveTo(l[0], l[1]); ctx.lineTo(l[2], l[3]); ctx.stroke(); });
    // голова в центре клубка
    ctx.rotate((angle || 0) * -2.2);
    fillEll(ctx, -22, -4, 11, 9, pal.fur); fillEll(ctx, 22, -4, 11, 9, pal.fur);
    fillEll(ctx, 0, 0, 20, 18, pal.fur);
    fillEll(ctx, -7, -2, 4.2, 3.4, pal.eye); fillEll(ctx, 7, -2, 4.2, 3.4, pal.eye);
    fillEll(ctx, -7, -2, 1.4, 2.6, '#1d1a18'); fillEll(ctx, 7, -2, 1.4, 2.6, '#1d1a18');
    fillEll(ctx, 0, 8, 7, 5, pal.belly); fillEll(ctx, 0, 6, 2.5, 2, '#5c3a32');
    ctx.strokeStyle = pal.dark; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-7, 4, 3, 0.2, 2.2); ctx.arc(7, 4, 3, Math.PI - 2.2, Math.PI - 0.2); ctx.stroke();
    ctx.restore();
    ctx.restore();
  };

  Art.drawHeroPortrait = function (ctx, cx, cy, r, heroId, skinId, t) {
    // фон
    const bg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
    bg.addColorStop(0, '#3a4665'); bg.addColorStop(1, '#151d31');
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = bg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.fillStyle = hexA(heroId === 'manul' ? '#ffb866' : '#ff7f6e', 0.22); ctx.beginPath(); ctx.arc(cx, cy + r * 0.65, r * 0.95, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(cx - r * 0.35, cy + r * 0.78);
    ctx.scale(r * 1.55 / 86, r * 1.55 / 86);
    ctx.translate(-30, 0);
    ctx.restore();
    // рисуем героя в системе координат с базовой точкой внизу
    ctx.save();
    ctx.translate(cx, cy + r * 0.86);
    ctx.scale(r * 1.62 / 86, r * 1.62 / 86);
    Art.drawHero(ctx, heroId, 0, 0, { skinId: skinId, t: t || 0, state: 'idle', scale: 1 });
    ctx.restore();
    ctx.restore();
  };
  function hexA(hex, a) { return rgba(hex, a); }

  Art.paintItemArts = function (root) {
    if (!root) return;
    root.querySelectorAll('canvas[data-item]').forEach(cv => Art.drawItemPreview(cv, cv.dataset.item));
    root.querySelectorAll('canvas[data-avatar]').forEach(cv => Art.paintAvatar(cv, cv.dataset.avatar, cv.dataset.frame || 'frame_default'));
  };
})();
