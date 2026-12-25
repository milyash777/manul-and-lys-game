/* MANUL & LYS — боссы */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const A = ML.Art = ML.Art || {};
  const { ell, fillEll, fillRR, tri, circle, rgba, shade, glow, noGlow } = A._;

  function shadow(ctx, rx, ry) { ctx.fillStyle = 'rgba(0,0,0,.34)'; ell(ctx, 0, 4, rx, ry); ctx.fill(); }
  function aura(ctx, color, r, t) {
    ctx.save(); glow(ctx, color, 22); ctx.strokeStyle = rgba(color, 0.55); ctx.lineWidth = 3; ctx.setLineDash([10, 9]); ctx.lineDashOffset = -t * 26;
    ctx.beginPath(); ctx.ellipse(0, 2, r, r * 0.3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  function valueNoise(x, y) { const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return s - Math.floor(s); }

  const DRAW = {
    badger(ctx, boss, t) {
      const bob = Math.sin(t * 2.2) * 3;
      const enr = boss.phase >= 2;
      shadow(ctx, 76, 24); aura(ctx, enr ? '#ff8a4c' : '#e8b878', 90, t);
      // задние лапы
      fillEll(ctx, -34, -8, 26, 15, '#3b3029'); fillEll(ctx, 34, -8, 26, 15, '#3b3029');
      // тело
      fillEll(ctx, 0, -66 + bob, 64, 68, '#85705a');
      fillEll(ctx, 0, -52 + bob, 42, 46, '#d9c5a6');
      ctx.fillStyle = 'rgba(255,255,255,.08)'; fillEll(ctx, -26, -94 + bob, 24, 30, -0.3);
      // броня-плечи
      fillEll(ctx, -58, -96 + bob, 28, 24, '#4c3d33', -0.3); fillEll(ctx, 58, -96 + bob, 28, 24, '#4c3d33', 0.3);
      ctx.strokeStyle = '#c9984a'; ctx.lineWidth = 5; ell(ctx, -58, -96 + bob, 26, 22, -0.3); ctx.stroke(); ell(ctx, 58, -96 + bob, 26, 22, 0.3); ctx.stroke();
      // пояс
      fillRR(ctx, -58, -48 + bob, 116, 20, 9, '#4a3327'); fillRR(ctx, -12, -50 + bob, 24, 24, 6, '#ffcf5a'); fillEll(ctx, 0, -38 + bob, 6, 6, '#c9822a');
      // кулаки
      const fist = Math.sin(t * 2.2 + 0.8) * 4;
      fillEll(ctx, -78, -52 + bob - fist, 24, 22, '#3b3029'); fillEll(ctx, 78, -52 + bob + fist, 24, 22, '#3b3029');
      fillEll(ctx, -78, -55 + bob - fist, 17, 14, '#9a8267'); fillEll(ctx, 78, -55 + bob + fist, 17, 14, '#9a8267');
      // голова
      fillEll(ctx, -31, -156 + bob, 14, 14, '#6f5b49'); fillEll(ctx, 31, -156 + bob, 14, 14, '#6f5b49');
      fillEll(ctx, 0, -132 + bob, 45, 39, '#8b755e');
      // белая морда с полосами
      ctx.fillStyle = '#f2e7d6';
      ctx.beginPath(); ctx.moveTo(-42, -134 + bob); ctx.quadraticCurveTo(-30, -172 + bob, 0, -172 + bob); ctx.quadraticCurveTo(30, -172 + bob, 42, -134 + bob); ctx.quadraticCurveTo(30, -102 + bob, 0, -100 + bob); ctx.quadraticCurveTo(-30, -102 + bob, -42, -134 + bob); ctx.fill();
      fillEll(ctx, -18, -138 + bob, 11, 22, '#3a302b', 0.16); fillEll(ctx, 18, -138 + bob, 11, 22, '#3a302b', -0.16);
      // глаза
      ctx.save(); glow(ctx, enr ? '#ff5a3c' : '#ffd166', 8);
      fillEll(ctx, -15, -140 + bob, 6.5, 4.6, enr ? '#ff6a4a' : '#ffe38a'); fillEll(ctx, 15, -140 + bob, 6.5, 4.6, enr ? '#ff6a4a' : '#ffe38a'); ctx.restore();
      fillEll(ctx, -15, -140 + bob, 2, 3.4, '#1b1616'); fillEll(ctx, 15, -140 + bob, 2, 3.4, '#1b1616');
      ctx.strokeStyle = '#2c2420'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-25, -148 + bob); ctx.lineTo(-6, -144 + bob); ctx.moveTo(25, -148 + bob); ctx.lineTo(6, -144 + bob); ctx.stroke();
      // нос, усы, зубы
      fillEll(ctx, 0, -121 + bob, 9, 6.5, '#261e1d');
      fillRR(ctx, -7, -112 + bob, 6, 8, 2, '#fffdf2'); fillRR(ctx, 2, -112 + bob, 6, 8, 2, '#fffdf2');
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; [[-20, -122, -46, -128], [-20, -118, -46, -112], [20, -122, 46, -128], [20, -118, 46, -112]].forEach(w => { ctx.beginPath(); ctx.moveTo(w[0], w[1] + bob); ctx.lineTo(w[2], w[3] + bob); ctx.stroke(); });
      // каска шахтёра
      ctx.fillStyle = '#f2b33d'; ctx.beginPath(); ctx.arc(0, -166 + bob, 34, Math.PI, 0); ctx.closePath(); ctx.fill();
      fillRR(ctx, -42, -170 + bob, 84, 10, 5, '#d89125');
      ctx.save(); glow(ctx, '#fff1a8', 16); fillEll(ctx, 0, -187 + bob, 9, 7, '#fff4b8'); ctx.restore();
      fillRR(ctx, -5, -200 + bob, 10, 8, 3, '#8a6b2f');
      if (enr) { ctx.fillStyle = 'rgba(255,240,200,.2)'; fillEll(ctx, -44, -190 + bob - (t * 30 % 20), 9, 7, 0.4); fillEll(ctx, 48, -196 + bob - ((t * 24 + 8) % 18), 7, 6, -0.4); }
    },

    toad(ctx, boss, t) {
      const bob = Math.sin(t * 2.4) * 3;
      const enr = boss.phase >= 2;
      shadow(ctx, 86, 26); aura(ctx, enr ? '#c084fc' : '#7cf0c4', 98, t);
      // лужа под жабой
      fillEll(ctx, 0, 0, 78, 18, 'rgba(55,180,150,.28)', 0); fillEll(ctx, 0, -1, 50, 10, 'rgba(140,255,220,.16)');
      // тело
      fillEll(ctx, 0, -56 + bob, 80, 62, '#5f9b78');
      fillEll(ctx, 0, -42 + bob, 54, 36, '#c5e8b0');
      // бородавки
      [[-58, -74, 8], [-44, -92, 6], [52, -82, 9], [64, -62, 6], [-64, -50, 5], [38, -98, 5]].forEach(([x, y, r]) => { circle(ctx, x, y + bob, r, '#4a8164'); circle(ctx, x - 1, y - 1 + bob, r * 0.4, 'rgba(200,255,200,.28)'); });
      // лапы
      fillEll(ctx, -76, -12, 28, 16, '#4d8466', -0.2); fillEll(ctx, 76, -12, 28, 16, '#4d8466', 0.2);
      fillEll(ctx, -92, -10, 12, 8, '#3d6e55'); fillEll(ctx, 92, -10, 12, 8, '#3d6e55');
      // глаза-бугры
      fillEll(ctx, -34, -116 + bob, 26, 23, '#5f9b78'); fillEll(ctx, 34, -116 + bob, 26, 23, '#5f9b78');
      [[-34, -1], [34, 1]].forEach(([ex, s]) => {
        circle(ctx, ex, -120 + bob, 19, '#f7f3cf'); ctx.save(); glow(ctx, enr ? '#ff8a5c' : '#ffd84a', 10); fillEll(ctx, ex + s * 4, -119 + bob, 10, 12, enr ? '#ff7a4a' : '#ffce3a'); ctx.restore();
        fillEll(ctx, ex + s * 5, -119 + bob, 4, 10, '#1b1a20'); fillEll(ctx, ex - 3 + s * 4, -124 + bob, 2.6, 3, 'rgba(255,255,255,.8)');
        ctx.strokeStyle = '#3b6b53'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ex - 18 * s, -143 + bob); ctx.lineTo(ex + 14 * s, -137 + bob); ctx.stroke();
      });
      // рот
      ctx.fillStyle = '#2f2b3d'; ctx.beginPath(); ctx.moveTo(-52, -76 + bob); ctx.quadraticCurveTo(0, -64 + bob, 52, -76 + bob); ctx.quadraticCurveTo(0, -42 + bob, -52, -76 + bob); ctx.fill();
      ctx.fillStyle = '#ffcfd8'; ctx.beginPath(); ctx.moveTo(-8, -66 + bob); ctx.quadraticCurveTo(0, -62 + bob, 8, -66 + bob); ctx.quadraticCurveTo(0, -48 + bob, -8, -66 + bob); ctx.fill();
      ctx.strokeStyle = '#3b6b53'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -86 + bob); ctx.lineTo(0, -78 + bob); ctx.stroke();
      // шляпа ведьмы
      ctx.fillStyle = '#4a3270'; ctx.beginPath(); ctx.moveTo(-62, -136 + bob); ctx.quadraticCurveTo(0, -160 + bob, 62, -136 + bob); ctx.quadraticCurveTo(26, -178 + bob, 44, -214 + bob); ctx.quadraticCurveTo(-8, -184 + bob, -62, -136 + bob); ctx.fill();
      fillEll(ctx, 0, -138 + bob, 68, 15, '#3b2860');
      fillRR(ctx, -34, -158 + bob, 68, 12, 6, '#c084fc');
      ctx.save(); glow(ctx, '#ffe27a', 8); circle(ctx, 34, -186 + bob, 6, '#ffe27a'); ctx.restore();
      // посох с пузырём
      ctx.strokeStyle = '#7a5a3b'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(94, -122 + bob); ctx.quadraticCurveTo(108, -70, 98, -4 + bob); ctx.stroke();
      ctx.save(); glow(ctx, enr ? '#ff8adf' : '#9dffd8', 16); fillEll(ctx, 95, -134 + bob, 18, 18, enr ? 'rgba(255,130,220,.5)' : 'rgba(130,255,220,.5)'); ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(95, -134 + bob, 18, 0, Math.PI * 2); ctx.stroke();
      circle(ctx, 89, -140 + bob, 4, 'rgba(255,255,255,.65)');
      circle(ctx, 98, -164 + bob + Math.sin(t * 4) * 3, 5, 'rgba(180,255,230,.5)'); circle(ctx, 84, -158 + bob + Math.cos(t * 3) * 3, 3.4, 'rgba(180,255,230,.45)');
    },

    irbis(ctx, boss, t) {
      const bob = Math.sin(t * 2.8) * 2.4;
      const enr = boss.phase >= 2;
      shadow(ctx, 64, 20); aura(ctx, enr ? '#bfe8ff' : '#8fd4ff', 86, t);
      // хвост
      ctx.strokeStyle = '#bfdcf3'; ctx.lineWidth = 22; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(26, -36); ctx.bezierCurveTo(84, -24, 102, -86, 66 + Math.sin(t * 2.2) * 12, -124); ctx.stroke();
      ctx.strokeStyle = '#5e7fa6'; ctx.lineWidth = 6; [[62, -52], [82, -74], [80, -102]].forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 9, 0.2, 2.4); ctx.stroke(); });
      fillEll(ctx, 66 + Math.sin(t * 2.2) * 12, -126, 11, 14, '#eef8ff');
      // задние лапы
      fillEll(ctx, -26, -10, 24, 16, '#cfe6f8'); fillEll(ctx, 26, -10, 24, 16, '#cfe6f8');
      fillEll(ctx, -36, -4, 14, 7, '#9dbddc'); fillEll(ctx, 36, -4, 14, 7, '#9dbddc');
      // тело
      fillEll(ctx, 0, -72 + bob, 46, 64, '#d5e8f7');
      fillEll(ctx, 0, -62 + bob, 28, 44, '#f4fbff');
      ctx.fillStyle = 'rgba(93,128,170,.3)'; ctx.beginPath(); ctx.moveTo(-46, -64 + bob); ctx.quadraticCurveTo(-70, -42 + bob, -32, -30 + bob); ctx.lineTo(-34, -66 + bob); ctx.fill();
      // пятна-розетки
      [[-26, -96, 7], [24, -88, 8], [-30, -54, 6], [28, -58, 7], [34, -110, 5], [-8, -52, 5]].forEach(([x, y, r]) => {
        ctx.strokeStyle = 'rgba(72,105,146,.65)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y + bob, r, 0.4, 3.8); ctx.stroke(); circle(ctx, x, y + bob, r * 0.32, 'rgba(72,105,146,.5)');
      });
      // лапы-руки
      fillEll(ctx, -48, -76 + bob, 15, 32, '#d5e8f7', 0.2); fillEll(ctx, 48, -76 + bob, 15, 32, '#d5e8f7', -0.2);
      fillEll(ctx, -56, -48 + bob, 14, 11, '#c3ddf2'); fillEll(ctx, 56, -48 + bob, 14, 11, '#c3ddf2');
      // ледяные шипы на плечах
      ctx.save(); glow(ctx, '#9ce9ff', 10);
      [[-52, -100, -70, -132, -36, -108], [-42, -110, -48, -144, -28, -116], [52, -100, 70, -132, 36, -108], [42, -110, 48, -144, 28, -116]].forEach((s, i) => { tri(ctx, s[0], s[1] + bob, s[2] + (enr ? Math.sin(t * 6 + i) * 2 : 0), s[3] + bob, s[4], s[5] + bob, i % 2 ? '#e6fbff' : '#9ce9ff'); });
      ctx.restore();
      // голова
      fillEll(ctx, -30, -152 + bob, 15, 16, '#cfe6f8'); fillEll(ctx, 30, -152 + bob, 15, 16, '#cfe6f8');
      tri(ctx, -40, -158 + bob, -46, -184 + bob, -22, -166 + bob, '#cfe6f8'); tri(ctx, 40, -158 + bob, 46, -184 + bob, 22, -166 + bob, '#cfe6f8');
      tri(ctx, -38, -163 + bob, -42, -178 + bob, -27, -168 + bob, '#7a9fc4'); tri(ctx, 38, -163 + bob, 42, -178 + bob, 27, -168 + bob, '#7a9fc4');
      fillEll(ctx, 0, -138 + bob, 41, 35, '#d9ebf9');
      fillEll(ctx, -12, -158 + bob, 9, 5, 'rgba(93,128,170,.35)', -0.2); fillEll(ctx, 13, -158 + bob, 9, 5, 'rgba(93,128,170,.35)', 0.2);
      fillEll(ctx, 0, -124 + bob, 22, 16, '#f6fcff');
      ctx.save(); glow(ctx, enr ? '#ffffff' : '#7fe4ff', 12); fillEll(ctx, -15, -139 + bob, 8, 5.4, enr ? '#e6fbff' : '#8fe6ff', -0.16); fillEll(ctx, 15, -139 + bob, 8, 5.4, enr ? '#e6fbff' : '#8fe6ff', 0.16); ctx.restore();
      fillEll(ctx, -14, -139 + bob, 2.2, 4.4, '#172338'); fillEll(ctx, 14, -139 + bob, 2.2, 4.4, '#172338');
      ctx.strokeStyle = '#49698c'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-27, -148 + bob); ctx.lineTo(-7, -144 + bob); ctx.moveTo(27, -148 + bob); ctx.lineTo(7, -144 + bob); ctx.stroke();
      tri(ctx, -6, -131 + bob, 6, -131 + bob, 0, -124 + bob, '#35506e');
      ctx.strokeStyle = '#3f5b7c'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, -124 + bob); ctx.lineTo(0, -119 + bob); ctx.quadraticCurveTo(-8, -115 + bob, -13, -120 + bob); ctx.moveTo(0, -119 + bob); ctx.quadraticCurveTo(8, -115 + bob, 13, -120 + bob); ctx.stroke();
      // ледяная корона
      ctx.save(); glow(ctx, '#bff3ff', 12); ctx.fillStyle = '#d9f7ff';
      [[-22, -166, -26, -190, -12, -172], [-6, -170, -4, -202, 6, -174], [12, -170, 20, -196, 24, -166]].forEach(s => tri(ctx, s[0], s[1] + bob, s[2], s[3] + bob, s[4], s[5] + bob, '#d9f7ff'));
      ctx.restore();
      if (enr) { circle(ctx, -54, -122 + bob + Math.sin(t * 3) * 5, 4, 'rgba(200,240,255,.7)'); circle(ctx, 58, -108 + bob + Math.cos(t * 2.6) * 5, 3, 'rgba(200,240,255,.6)'); }
    },

    khan(ctx, boss, t) {
      const bob = Math.sin(t * 2) * 5;
      const enr = boss.phase >= 3;
      shadow(ctx, 78, 22); aura(ctx, enr ? '#ff5e5e' : '#ffb24a', 98, t);
      // песчаный вихрь вместо ног
      ctx.save();
      for (let i = 0; i < 4; i++) {
        const yy = -48 + i * 12 + bob * 0.3, w = 44 - i * 7, off = Math.sin(t * 4 + i * 1.2) * 8;
        ctx.strokeStyle = rgba(i % 2 ? '#eab45c' : '#b9773a', 0.55); ctx.lineWidth = 10 - i; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-w + off, yy); ctx.quadraticCurveTo(0, yy + 16, w + off, yy - 2); ctx.stroke();
      }
      ctx.restore();
      // плащ
      ctx.fillStyle = '#6d1f3d'; ctx.beginPath(); ctx.moveTo(-44, -128 + bob); ctx.quadraticCurveTo(-92, -80 + bob, -70 + Math.sin(t * 3) * 8, -22); ctx.lineTo(0, -44 + bob); ctx.quadraticCurveTo(44, -26, 76 + Math.sin(t * 3 + 1) * 8, -32); ctx.quadraticCurveTo(88, -88 + bob, 44, -128 + bob); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffcf5a'; ctx.lineWidth = 4; ctx.stroke();
      // торс
      fillEll(ctx, 0, -88 + bob, 46, 54, '#d6a04a');
      fillEll(ctx, 0, -80 + bob, 36, 42, '#8c3a3a');
      // броня-пластины
      [[-22, -110, 26, 12, -0.2], [22, -110, 26, 12, 0.2], [0, -92, 28, 12, 0], [0, -68, 26, 11, 0]].forEach(a => fillRR(ctx, a[0] - a[2] / 2, a[1] + bob, a[2], a[3], 5, '#f2c258'));
      ctx.strokeStyle = '#8a5c22'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -112 + bob); ctx.lineTo(0, -52 + bob); ctx.stroke();
      // наплечники
      fillEll(ctx, -52, -118 + bob, 26, 21, '#b57b2f', -0.35); fillEll(ctx, 52, -118 + bob, 26, 21, '#b57b2f', 0.35);
      ctx.save(); glow(ctx, '#ffcf5a', 8); circle(ctx, -52, -120 + bob, 6, '#ffe28a'); circle(ctx, 52, -120 + bob, 6, '#ffe28a'); ctx.restore();
      // руки
      fillEll(ctx, -56, -86 + bob, 14, 30, '#d6a04a', 0.2); fillEll(ctx, 56, -86 + bob, 14, 30, '#d6a04a', -0.2);
      fillEll(ctx, -60, -58 + bob, 13, 13, '#e8b95e'); fillEll(ctx, 60, -58 + bob, 13, 13, '#e8b95e');
      // ятаган
      ctx.save(); ctx.translate(68, -80 + bob); ctx.rotate(0.35 + Math.sin(t * 2.4) * 0.08);
      ctx.strokeStyle = '#f4f1e6'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(34, -12, 64, -52); ctx.stroke();
      ctx.strokeStyle = '#ffcf5a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(2, -8); ctx.quadraticCurveTo(36, -22, 68, -58); ctx.stroke();
      fillRR(ctx, -12, -5, 22, 9, 4, '#ffcf5a'); ctx.restore();
      // голова
      fillEll(ctx, 0, -148 + bob, 29, 30, '#d9a555');
      fillEll(ctx, -28, -148 + bob, 7, 10, '#c28e44'); fillEll(ctx, 28, -148 + bob, 7, 10, '#c28e44');
      // борода
      ctx.fillStyle = '#2e2229'; ctx.beginPath(); ctx.moveTo(-24, -138 + bob); ctx.quadraticCurveTo(-30, -98 + bob, 0, -84 + bob + Math.sin(t * 2) * 3); ctx.quadraticCurveTo(30, -98 + bob, 24, -138 + bob); ctx.quadraticCurveTo(0, -126 + bob, -24, -138 + bob); ctx.fill();
      // усы
      ctx.strokeStyle = '#2e2229'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -142 + bob); ctx.quadraticCurveTo(-18, -136 + bob, -32, -146 + bob); ctx.moveTo(0, -142 + bob); ctx.quadraticCurveTo(18, -136 + bob, 32, -146 + bob); ctx.stroke();
      // глаза
      ctx.save(); glow(ctx, enr ? '#ff3b3b' : '#ffb24a', 12);
      fillEll(ctx, -11, -154 + bob, 6.5, 4.2, enr ? '#ff4a3a' : '#ffe38a', -0.15); fillEll(ctx, 11, -154 + bob, 6.5, 4.2, enr ? '#ff4a3a' : '#ffe38a', 0.15); ctx.restore();
      fillEll(ctx, -10, -154 + bob, 1.8, 3.2, '#1b1418'); fillEll(ctx, 10, -154 + bob, 1.8, 3.2, '#1b1418');
      ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-23, -162 + bob); ctx.lineTo(-5, -158 + bob); ctx.moveTo(23, -162 + bob); ctx.lineTo(5, -158 + bob); ctx.stroke();
      // тюрбан
      ctx.fillStyle = '#8b2f55'; ctx.beginPath(); ctx.ellipse(0, -176 + bob, 36, 22, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#a94368'; fillEll(ctx, 0, -184 + bob, 33, 14, '#a94368'); fillEll(ctx, -14, -190 + bob, 19, 11, '#bf5378', -0.2);
      ctx.strokeStyle = '#ffcf5a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-32, -172 + bob); ctx.quadraticCurveTo(0, -162 + bob, 32, -172 + bob); ctx.stroke();
      ctx.save(); glow(ctx, '#7fe4ff', 12); fillEll(ctx, 0, -176 + bob, 7, 9, '#8ff0ff'); ctx.restore();
      ctx.fillStyle = '#f5f1e6'; ctx.beginPath(); ctx.moveTo(6, -192 + bob); ctx.quadraticCurveTo(32, -216 + bob, 46, -192 + bob); ctx.quadraticCurveTo(26, -196 + bob, 14, -182 + bob); ctx.fill();
      if (enr) { for (let i = 0; i < 4; i++) circle(ctx, -58 + i * 36 + Math.sin(t * 3 + i) * 8, -30 - (t * 26 + i * 17) % 30, 3, 'rgba(255,170,90,.65)'); }
    },

    pelmen(ctx, boss, t) {
      const bob = Math.sin(t * 2.3) * 5;
      const enr = boss.phase >= 2;
      shadow(ctx, 76, 22); aura(ctx, enr ? '#ffd166' : '#ffe9b0', 96, t);
      // звёздный бульон
      fillEll(ctx, 0, 2, 84, 20, 'rgba(255,220,140,.16)'); fillEll(ctx, 0, 0, 56, 12, 'rgba(255,235,180,.22)');
      // руки с половником
      ctx.strokeStyle = '#f2dfc2'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-58, -86 + bob); ctx.quadraticCurveTo(-86, -76 + bob, -82, -50 + bob); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(58, -88 + bob); ctx.quadraticCurveTo(86, -82 + bob, 88, -104 + bob); ctx.stroke();
      ctx.strokeStyle = '#c69a62'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(88, -106 + bob); ctx.lineTo(106, -158 + bob); ctx.stroke();
      fillEll(ctx, 108, -164 + bob, 21, 14, '#d8b27c', 0.3); fillEll(ctx, 108, -165 + bob, 15, 9, '#7a4a2c', 0.3);
      // тело-пельмень
      fillEll(ctx, 0, -72 + bob, 74, 64, '#f6e7ce');
      fillEll(ctx, 0, -58 + bob, 54, 42, '#fff7e6');
      ctx.fillStyle = 'rgba(166,120,70,.16)'; fillEll(ctx, 0, -16 + bob, 66, 20);
      // защипы сверху
      ctx.fillStyle = '#f2dcb8';
      for (let i = 0; i < 7; i++) {
        const x = -54 + i * 18, lift = i === 3 ? 9 : (i === 2 || i === 4 ? 4 : 0);
        ctx.beginPath(); ctx.moveTo(x - 12, -116 + bob); ctx.quadraticCurveTo(x, -142 - lift + bob, x + 12, -116 + bob); ctx.quadraticCurveTo(x, -124 + bob, x - 12, -116 + bob); ctx.fill();
        ctx.strokeStyle = 'rgba(166,120,70,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, -122 + bob); ctx.lineTo(x, -132 - lift + bob); ctx.stroke();
      }
      // лицо
      ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-20, -82 + bob, 9, 0.25, Math.PI - 0.25); ctx.arc(20, -82 + bob, 9, 0.25, Math.PI - 0.25); ctx.stroke();
      fillEll(ctx, -26, -64 + bob, 10, 6, 'rgba(255,130,130,.4)', -0.1); fillEll(ctx, 26, -64 + bob, 10, 6, 'rgba(255,130,130,.4)', 0.1);
      // усы
      ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(0, -66 + bob); ctx.quadraticCurveTo(-24, -60 + bob, -42, -72 + bob); ctx.moveTo(0, -66 + bob); ctx.quadraticCurveTo(24, -60 + bob, 42, -72 + bob); ctx.stroke();
      // рот
      ctx.strokeStyle = '#5b3c2a'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(0, -58 + bob, 8, 0.2, Math.PI - 0.2); ctx.stroke();
      // короны-искры
      ctx.save(); glow(ctx, '#ffd166', 14); ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.moveTo(-24, -132 + bob); ctx.lineTo(-27, -152 + bob); ctx.lineTo(-12, -142 + bob); ctx.lineTo(0, -160 + bob); ctx.lineTo(12, -142 + bob); ctx.lineTo(27, -152 + bob); ctx.lineTo(24, -132 + bob); ctx.closePath(); ctx.fill(); ctx.restore();
      circle(ctx, 0, -144 + bob, 3.6, '#ff7a8a'); circle(ctx, -16, -139 + bob, 2.4, '#7fe4ff'); circle(ctx, 16, -139 + bob, 2.4, '#7fe4ff');
      // пар
      for (let i = 0; i < 3; i++) {
        const px = -50 + i * 50 + Math.sin(t * 1.8 + i) * 8, py = -176 + bob - ((t * 20 + i * 16) % 34);
        ctx.fillStyle = `rgba(255,245,225,${0.28 - ((t * 20 + i * 16) % 34) / 160})`; fillEll(ctx, px, py, 16, 11); fillEll(ctx, px + 10, py - 6, 11, 9);
      }
      // звёзды
      ctx.fillStyle = '#fff1b8'; for (let i = 0; i < 3; i++) { const a = t * 0.9 + i * 2.1; const sx = Math.cos(a) * 92, sy = -110 + Math.sin(a * 1.3) * 36 + bob; tri(ctx, sx, sy - 8, sx + 6, sy, sx, sy + 8, '#fff1b8'); tri(ctx, sx, sy - 8, sx - 6, sy, sx, sy + 8, '#fff1b8'); }
    }
  };

  A.drawBoss = function (ctx, boss, t) {
    const fn = DRAW[boss.art] || DRAW.badger;
    ctx.save();
    ctx.translate(boss.x, boss.y + (boss.hop || 0));
    if (boss.introT > 0) ctx.globalAlpha *= Math.min(1, (boss.introDur - boss.introT) / 0.5 + 0.2);
    if (boss.deadT > 0) ctx.globalAlpha *= Math.max(0, 1 - boss.deadT / 1.6);
    const s = (boss.scale || 1) * (boss.enraged ? 1.06 : 1);
    ctx.scale(s, s);
    fn(ctx, boss, t);
    if (boss.hitFlash > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(0.5, boss.hitFlash * 2.4)})`; ell(ctx, 0, -100, 78, 96); ctx.fill(); }
    if (boss.stun > 0) { ctx.fillStyle = '#ffe27a'; for (let i = 0; i < 4; i++) { const a = t * 4 + i * 1.6; circle(ctx, Math.cos(a) * 46, -190 + Math.sin(a) * 8, 5, '#ffe27a'); } }
    ctx.restore();
  };
})();
