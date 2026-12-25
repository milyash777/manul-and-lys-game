/* MANUL & LYS — бестиарий: обычные противники */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const A = ML.Art = ML.Art || {};
  const { ell, fillEll, fillRR, tri, circle, rgba, shade, glow, noGlow } = A._;

  function eyes(ctx, x1, x2, y, r, eyeCol, angry) {
    [[x1, -1], [x2, 1]].forEach(([x, side]) => {
      fillEll(ctx, x, y, r, r * 0.86, '#fffbe9');
      fillEll(ctx, x + side * r * 0.15, y + 0.5, r * 0.48, r * 0.68, '#1d1b22');
      fillEll(ctx, x - r * 0.2, y - r * 0.3, r * 0.2, r * 0.2, 'rgba(255,255,255,.85)');
      if (angry) {
        ctx.strokeStyle = '#2b2024'; ctx.lineWidth = Math.max(1.6, r * 0.38); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x - r * 0.9, y - r * (side > 0 ? 1.15 : 1.5)); ctx.lineTo(x + r * 0.85, y - r * (side > 0 ? 1.5 : 1.15)); ctx.stroke();
      }
    });
  }

  const DRAW = {
    rodent(ctx, e, t, pal) {
      const bob = Math.sin(t * 4 + e.seed) * 1.4;
      ctx.strokeStyle = pal.b; ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-20, -15); ctx.quadraticCurveTo(-40, -14, -34, -32 + bob * 2); ctx.stroke();
      fillEll(ctx, 0, -24 + bob, 25, 23, pal.a); fillEll(ctx, 0, -18 + bob, 16, 14, pal.c);
      fillEll(ctx, -14, -5, 9, 6, pal.b); fillEll(ctx, 14, -5, 9, 6, pal.b);
      fillEll(ctx, 0, -49 + bob, 19, 16, pal.a);
      fillEll(ctx, -13, -62 + bob, 6.5, 7, pal.b); fillEll(ctx, 13, -62 + bob, 6.5, 7, pal.b);
      fillEll(ctx, -13, -62 + bob, 3.5, 4, pal.c); fillEll(ctx, 13, -62 + bob, 3.5, 4, pal.c);
      eyes(ctx, -7.5, 7.5, -50 + bob, 4.2, pal.c, true);
      fillEll(ctx, 0, -41 + bob, 7, 5, pal.c); fillEll(ctx, 0, -44 + bob, 2.8, 2.3, pal.b);
      fillRR(ctx, -3.5, -39 + bob, 7, 6, 2, '#fffdf2'); ctx.strokeStyle = pal.b; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -39 + bob); ctx.lineTo(0, -33 + bob); ctx.stroke();
    },
    hedgehog(ctx, e, t, pal) {
      const bob = Math.sin(t * 5 + e.seed) * 1.2;
      for (let i = 0; i < 13; i++) {
        const a = Math.PI * (1.03 + i / 12 * 0.94);
        const r1 = 27, r2 = 43 + (i % 2) * 4;
        ctx.fillStyle = i % 2 ? pal.b : shade(pal.b, 0.15);
        ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.12) * r1, -25 + Math.sin(a - 0.12) * r1 + bob); ctx.lineTo(Math.cos(a) * r2, -25 + Math.sin(a) * r2 + bob); ctx.lineTo(Math.cos(a + 0.12) * r1, -25 + Math.sin(a + 0.12) * r1 + bob); ctx.closePath(); ctx.fill();
      }
      fillEll(ctx, 0, -24 + bob, 28, 23, pal.a);
      fillEll(ctx, 8, -24 + bob, 15, 14, pal.c);
      fillEll(ctx, 23, -25 + bob, 4.5, 4, '#2b2226');
      eyes(ctx, 3, 14, -29 + bob, 3.6, pal.c, true);
      fillEll(ctx, -12, -5 + bob, 8, 5, pal.b); fillEll(ctx, 11, -5 + bob, 8, 5, pal.b);
      circle(ctx, 2, -40 + bob, 2.4, pal.b); circle(ctx, -8, -36 + bob, 2.2, pal.b); circle(ctx, 14, -39 + bob, 2.2, pal.b);
    },
    ferret(ctx, e, t, pal) {
      const bob = Math.sin(t * 6 + e.seed) * 1.8;
      ctx.strokeStyle = pal.a; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-22, -18); ctx.quadraticCurveTo(-44, -14, -42, -38 + bob); ctx.stroke();
      ctx.strokeStyle = pal.b; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-41, -32 + bob); ctx.lineTo(-42, -40 + bob); ctx.stroke();
      fillEll(ctx, -2, -22 + bob, 27, 14, pal.a); fillEll(ctx, -5, -15 + bob, 20, 8, pal.c);
      fillRR(ctx, -15, -12 + bob, 7, 14, 3, pal.b); fillRR(ctx, 8, -12 + bob, 7, 14, 3, pal.b);
      fillEll(ctx, 20, -34 + bob, 15, 13, pal.a);
      fillEll(ctx, 11, -48 + bob, 5, 5.5, pal.b); fillEll(ctx, 25, -47 + bob, 5, 5.5, pal.b);
      fillEll(ctx, 22, -31 + bob, 8, 6, pal.b); fillEll(ctx, 31, -32 + bob, 8, 6, pal.c);
      eyes(ctx, 17, 26, -37 + bob, 3.5, pal.c, true);
      circle(ctx, 34, -32 + bob, 2.6, '#2b2226');
    },
    bug(ctx, e, t, pal) {
      const wob = Math.sin(t * 7 + e.seed) * 1.5;
      ctx.strokeStyle = pal.b; ctx.lineWidth = 4; ctx.lineCap = 'round';
      [-14, 0, 14].forEach((x, i) => { const s = i % 2 ? 1 : -1; ctx.beginPath(); ctx.moveTo(x, -16); ctx.lineTo(x - 9, -3 + s * 2 + wob * s); ctx.lineTo(x - 8, 1 + s * 2); ctx.stroke(); });
      fillEll(ctx, 0, -27, 28, 23, pal.a);
      ctx.strokeStyle = rgba(pal.b, 0.7); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -49); ctx.lineTo(0, -8); ctx.stroke();
      fillEll(ctx, 0, -29, 20, 14, rgba(pal.c, 0.25));
      fillEll(ctx, 0, -49 + wob * 0.5, 16, 13, pal.b);
      ctx.strokeStyle = pal.a; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-7, -58); ctx.quadraticCurveTo(-16, -72, -22, -68); ctx.moveTo(7, -58); ctx.quadraticCurveTo(16, -72, 22, -68); ctx.stroke();
      circle(ctx, -7, -50 + wob * 0.5, 4.4, pal.c); circle(ctx, 7, -50 + wob * 0.5, 4.4, pal.c);
      fillEll(ctx, -7, -50 + wob * 0.5, 1.6, 3, '#1b1a20'); fillEll(ctx, 7, -50 + wob * 0.5, 1.6, 3, '#1b1a20');
      ctx.strokeStyle = pal.b; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-16, -52 + wob * 0.5); ctx.lineTo(-2, -56 + wob * 0.5); ctx.moveTo(16, -52 + wob * 0.5); ctx.lineTo(2, -56 + wob * 0.5); ctx.stroke();
    },
    toadling(ctx, e, t, pal) {
      const br = Math.sin(t * 4 + e.seed) * 1.8;
      fillEll(ctx, 0, -20 + br, 29, 19, pal.a); fillEll(ctx, 0, -14 + br, 19, 11, pal.c);
      fillEll(ctx, -17, -5, 11, 5, pal.b); fillEll(ctx, 17, -5, 11, 5, pal.b);
      fillEll(ctx, -15, -41 + br, 10, 9, pal.a); fillEll(ctx, 15, -41 + br, 10, 9, pal.a);
      circle(ctx, -15, -43 + br, 7, '#fffbe9'); circle(ctx, 15, -43 + br, 7, '#fffbe9');
      fillEll(ctx, -15, -42 + br, 3, 4.8, '#1b1a20'); fillEll(ctx, 15, -42 + br, 3, 4.8, '#1b1a20');
      ctx.strokeStyle = pal.b; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -25 + br, 19, 0.25, Math.PI - 0.25); ctx.stroke();
      fillEll(ctx, -8, -21 + br, 2.6, 5, pal.c); fillEll(ctx, 8, -21 + br, 2.6, 5, pal.c);
      circle(ctx, 0, -5, 4.6, rgba(pal.c, 0.7)); ctx.strokeStyle = rgba(pal.c, 0.9); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(0, -5, 4.6, 0, Math.PI * 2); ctx.stroke();
    },
    leech(ctx, e, t, pal) {
      const squish = Math.sin(t * 6 + e.seed) * 0.1;
      ctx.save(); ctx.scale(1 + squish, 1 - squish);
      for (let i = 0; i < 4; i++) {
        const x = -24 + i * 15, y = -12 - Math.abs(Math.sin(t * 3 + i + e.seed)) * 8;
        fillEll(ctx, x, y - 10, 17, 15, i % 2 ? pal.a : shade(pal.a, 0.12));
      }
      fillEll(ctx, 28, -32, 17, 16, pal.a);
      ctx.strokeStyle = pal.b; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(24, -46); ctx.quadraticCurveTo(20, -60, 14, -56); ctx.moveTo(34, -45); ctx.quadraticCurveTo(40, -59, 46, -54); ctx.stroke();
      circle(ctx, 14, -56, 3, pal.c); circle(ctx, 46, -54, 3, pal.c);
      fillEll(ctx, 33, -28, 11, 10, pal.b); fillEll(ctx, 35, -28, 8, 6.6, '#2a1620');
      ctx.fillStyle = '#fff8e6'; for (let i = 0; i < 4; i++) { tri(ctx, 29 + i * 4.5, -33, 31 + i * 4.5, -28, 33.5 + i * 4.5, -33, '#fff8e6'); tri(ctx, 29 + i * 4.5, -23, 31 + i * 4.5, -28, 33.5 + i * 4.5, -23, '#fff8e6'); }
      circle(ctx, 37, -37, 3, pal.c);
      ctx.restore();
    },
    wolf(ctx, e, t, pal) {
      const bob = Math.sin(t * 6 + e.seed) * 1.6;
      ctx.strokeStyle = pal.a; ctx.lineWidth = 11; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-16, -22); ctx.quadraticCurveTo(-40, -22, -38, -44 + bob * 2); ctx.stroke();
      fillEll(ctx, -38, -46 + bob * 2, 7, 8, pal.c);
      fillEll(ctx, 0, -26 + bob, 23, 23, pal.a); fillEll(ctx, 0, -18 + bob, 13, 13, pal.c);
      fillEll(ctx, -13, -5, 9, 6, pal.b); fillEll(ctx, 13, -5, 9, 6, pal.b);
      fillEll(ctx, 0, -52 + bob, 19, 17, pal.a);
      tri(ctx, -17, -58 + bob, -20, -78 + bob, -5, -65 + bob, pal.a); tri(ctx, 17, -58 + bob, 20, -78 + bob, 5, -65 + bob, pal.a);
      tri(ctx, -15, -62 + bob, -17, -73 + bob, -8, -65 + bob, pal.b); tri(ctx, 15, -62 + bob, 17, -73 + bob, 8, -65 + bob, pal.b);
      fillEll(ctx, 0, -46 + bob, 11, 9, pal.c);
      eyes(ctx, -8, 8, -56 + bob, 4.2, pal.c, true);
      fillEll(ctx, 0, -49 + bob, 3.6, 3, '#1d1b22');
      ctx.strokeStyle = rgba(pal.b, 0.6); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-3, -44 + bob, 4, 0.2, 2.2); ctx.arc(3, -44 + bob, 4, 1, 2.9); ctx.stroke();
    },
    owl(ctx, e, t, pal) {
      const bob = Math.sin(t * 4 + e.seed) * 1.5;
      const flap = Math.sin(t * 9 + e.seed) * 0.25;
      ctx.save(); ctx.translate(-20, -38 + bob); ctx.rotate(-0.3 - flap); fillEll(ctx, 0, 0, 12, 25, pal.b); ctx.restore();
      ctx.save(); ctx.translate(20, -38 + bob); ctx.rotate(0.3 + flap); fillEll(ctx, 0, 0, 12, 25, pal.b); ctx.restore();
      fillEll(ctx, 0, -35 + bob, 23, 27, pal.a);
      fillEll(ctx, 0, -28 + bob, 15, 19, pal.c);
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = rgba(pal.b, 0.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-6 + i * 6, -29 + bob, 6, 0.3, Math.PI - 0.3); ctx.stroke(); }
      tri(ctx, -19, -55 + bob, -22, -70 + bob, -8, -58 + bob, pal.a); tri(ctx, 19, -55 + bob, 22, -70 + bob, 8, -58 + bob, pal.a);
      circle(ctx, -9, -45 + bob, 9, '#fffdf3'); circle(ctx, 9, -45 + bob, 9, '#fffdf3');
      ctx.save(); glow(ctx, pal.c, 8); circle(ctx, -9, -45 + bob, 4.6, pal.c); circle(ctx, 9, -45 + bob, 4.6, pal.c); ctx.restore();
      fillEll(ctx, -9, -45 + bob, 1.9, 4, '#17171f'); fillEll(ctx, 9, -45 + bob, 1.9, 4, '#17171f');
      tri(ctx, -4, -38 + bob, 4, -38 + bob, 0, -30 + bob, '#ffce6b');
      ctx.strokeStyle = '#ffce6b'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-8, -4 + bob); ctx.lineTo(-8, 0); ctx.moveTo(-3, -4 + bob); ctx.lineTo(-3, 0); ctx.moveTo(8, -4 + bob); ctx.lineTo(8, 0); ctx.moveTo(3, -4 + bob); ctx.lineTo(3, 0); ctx.stroke();
    },
    badgerling(ctx, e, t, pal) {
      const bob = Math.sin(t * 5 + e.seed) * 1.5;
      fillEll(ctx, 0, -25 + bob, 26, 24, pal.a); fillEll(ctx, 0, -18 + bob, 15, 14, pal.c);
      fillEll(ctx, -14, -5, 9, 6, pal.b); fillEll(ctx, 14, -5, 9, 6, pal.b);
      fillEll(ctx, -25, -26 + bob, 10, 12, pal.b); fillEll(ctx, 25, -26 + bob, 10, 12, pal.b);
      fillEll(ctx, 0, -50 + bob, 19, 16, pal.a);
      tri(ctx, -19, -54 + bob, -22, -70 + bob, -7, -60 + bob, pal.a); tri(ctx, 19, -54 + bob, 22, -70 + bob, 7, -60 + bob, pal.a);
      fillEll(ctx, -12, -50 + bob, 7, 8, '#fffdf4'); fillEll(ctx, 12, -50 + bob, 7, 8, '#fffdf4');
      fillEll(ctx, 0, -50 + bob, 4, 12, '#fffdf4');
      fillEll(ctx, -6.5, -51 + bob, 4.6, 4, pal.b); fillEll(ctx, 6.5, -51 + bob, 4.6, 4, pal.b);
      circle(ctx, -6.5, -51 + bob, 2, pal.c); circle(ctx, 6.5, -51 + bob, 2, pal.c);
      fillEll(ctx, 0, -42 + bob, 5, 4, '#2b2226');
    },
    scorpion(ctx, e, t, pal) {
      const wob = Math.sin(t * 6 + e.seed) * 2;
      ctx.strokeStyle = pal.b; ctx.lineWidth = 4; ctx.lineCap = 'round';
      [-14, -4, 6, 16].forEach((x, i) => { const s = i % 2 ? 1 : -1; ctx.beginPath(); ctx.moveTo(x, -18); ctx.lineTo(x - 5, -6 + s * 3 + wob * 0.3); ctx.lineTo(x - 11, 0 + s * 3); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, -18); ctx.lineTo(x + 7, -6 - s * 3); ctx.lineTo(x + 12, 0 - s * 3); ctx.stroke(); });
      // хвост
      ctx.strokeStyle = pal.a; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(-22, -26); ctx.quadraticCurveTo(-44, -44, -26, -60 + wob); ctx.quadraticCurveTo(-10, -74, -4, -58 + wob); ctx.stroke();
      fillEll(ctx, -4, -56 + wob, 8, 7, pal.b); tri(ctx, -11, -58 + wob, 4, -52 + wob, 1, -68 + wob, pal.c);
      // клешни
      ctx.strokeStyle = pal.a; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(10, -28); ctx.lineTo(28, -36); ctx.stroke();
      fillEll(ctx, 32, -37, 12, 8, pal.a, 0.3); fillEll(ctx, 36, -33, 8, 5, pal.b, 0.3);
      ctx.beginPath(); ctx.moveTo(-12, -28); ctx.lineTo(-30, -34); ctx.stroke();
      fillEll(ctx, -34, -35, 12, 8, pal.a, -0.3); fillEll(ctx, -38, -31, 8, 5, pal.b, -0.3);
      fillEll(ctx, 0, -26, 22, 17, pal.a); fillEll(ctx, 0, -30, 14, 9, pal.b);
      eyes(ctx, -7, 7, -31, 4.2, pal.c, true);
      circle(ctx, 0, -23, 3, pal.c);
    },
    mummy(ctx, e, t, pal) {
      const fl = Math.sin(t * 3.2 + e.seed) * 4;
      ctx.fillStyle = rgba(pal.b, 0.55);
      ctx.beginPath(); ctx.moveTo(-22, -20 + fl); ctx.quadraticCurveTo(-12, -8 - fl, 0, -16 + fl * 0.5); ctx.quadraticCurveTo(14, -6 + fl, 24, -18 + fl); ctx.quadraticCurveTo(16, -4, 30, 2 + fl * 0.4); ctx.quadraticCurveTo(4, 8, -26, 4 - fl * 0.4); ctx.closePath(); ctx.fill();
      fillEll(ctx, 0, -34 + fl * 0.4, 23, 22, pal.a);
      fillEll(ctx, 0, -36 + fl * 0.4, 26, 8, pal.c, -0.15); fillEll(ctx, -3, -48 + fl * 0.4, 19, 7, pal.c, 0.12); fillEll(ctx, 4, -56 + fl * 0.4, 11, 8, pal.c);
      circle(ctx, 9, -59 + fl * 0.4, 3.4, pal.b);
      ctx.save(); glow(ctx, pal.c, 8); fillEll(ctx, -8, -36 + fl * 0.4, 5.5, 3.6, pal.c, -0.1); fillEll(ctx, 8, -36 + fl * 0.4, 5.5, 3.6, pal.c, 0.1); ctx.restore();
      fillEll(ctx, -8, -36 + fl * 0.4, 1.8, 2.8, '#483040'); fillEll(ctx, 8, -36 + fl * 0.4, 1.8, 2.8, '#483040');
      fillEll(ctx, 0, -27 + fl * 0.4, 5, 3, '#5b3b4f');
      ctx.strokeStyle = pal.b; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(23, -30 + fl * 0.4); ctx.lineTo(38, -38 + fl * 0.4); ctx.stroke();
      ctx.save(); glow(ctx, pal.c, 10); circle(ctx, 41, -40 + fl * 0.4, 5, pal.c); ctx.restore();
      circle(ctx, -30, -52 + fl, 2, pal.c); circle(ctx, 30, -14 - fl, 2.4, pal.c); circle(ctx, -34, -12 + fl, 1.8, pal.c);
    },
    mirage(ctx, e, t, pal) {
      const ph = t * 2 + e.seed;
      ctx.save(); ctx.globalAlpha *= 0.92;
      for (let i = 0; i < 3; i++) {
        const a = ph + i * Math.PI * 2 / 3;
        ctx.save(); ctx.translate(Math.cos(a) * 32, -38 + Math.sin(a) * 14); ctx.rotate(a);
        ctx.fillStyle = i % 2 ? pal.c : pal.a; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(5, 0); ctx.lineTo(0, 8); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      const g = ctx.createLinearGradient(0, -68, 0, 0); g.addColorStop(0, rgba(pal.a, 0.92)); g.addColorStop(1, rgba(pal.b, 0.72));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(24, -38); ctx.lineTo(15, -6); ctx.lineTo(0, 2); ctx.lineTo(-15, -6); ctx.lineTo(-24, -38); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = rgba(pal.c, 0.85); ctx.lineWidth = 2; ctx.stroke();
      fillEll(ctx, 0, -46, 17, 8, rgba('#160f2e', 0.65));
      ctx.save(); glow(ctx, pal.c, 8); circle(ctx, -7, -46, 3.2, pal.c); circle(ctx, 7, -46, 3.2, pal.c); ctx.restore();
      ctx.strokeStyle = rgba(pal.c, 0.9); ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-6, -33); ctx.quadraticCurveTo(0, -29, 6, -33); ctx.stroke();
      ctx.restore();
    },
    pelmen(ctx, e, t, pal) {
      const bob = Math.sin(t * 4.5 + e.seed) * 2;
      fillEll(ctx, -11, -4, 8, 5, pal.b); fillEll(ctx, 11, -4, 8, 5, pal.b);
      fillEll(ctx, 0, -27 + bob, 26, 22, pal.a); fillEll(ctx, 0, -20 + bob, 18, 13, pal.c);
      ctx.fillStyle = pal.a;
      for (let i = 0; i < 5; i++) {
        const x = -18 + i * 9;
        ctx.beginPath(); ctx.moveTo(x - 5, -44 + bob); ctx.quadraticCurveTo(x, -60 - (i === 2 ? 4 : 0) + bob, x + 5, -44 + bob); ctx.quadraticCurveTo(x, -49 + bob, x - 5, -44 + bob); ctx.fill();
      }
      ctx.strokeStyle = rgba(pal.b, 0.6); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-13, -47 + bob); ctx.quadraticCurveTo(0, -53 + bob, 13, -47 + bob); ctx.stroke();
      eyes(ctx, -8, 8, -29 + bob, 4.2, pal.c, true);
      fillEll(ctx, -14, -20 + bob, 4.5, 2.6, 'rgba(255,120,130,.5)'); fillEll(ctx, 14, -20 + bob, 4.5, 2.6, 'rgba(255,120,130,.5)');
      ctx.strokeStyle = pal.b; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -22 + bob, 5, 0.2, Math.PI - 0.2); ctx.stroke();
    },
    sauce(ctx, e, t, pal) {
      const bob = Math.sin(t * 4 + e.seed) * 2;
      ctx.strokeStyle = pal.a; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-24, -26 + bob, 10, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
      ctx.fillStyle = pal.a; ctx.beginPath(); ctx.moveTo(-22, -44 + bob); ctx.quadraticCurveTo(0, -50 + bob, 22, -38 + bob); ctx.lineTo(28, -42 + bob); ctx.lineTo(22, -30 + bob); ctx.quadraticCurveTo(24, -6 + bob, 0, -4 + bob); ctx.quadraticCurveTo(-22, -6 + bob, -22, -36 + bob); ctx.closePath(); ctx.fill();
      fillEll(ctx, 2, -22 + bob, 13, 8, rgba(pal.c, 0.5));
      // волшебный колпак
      ctx.fillStyle = pal.b; ctx.beginPath(); ctx.moveTo(-20, -44 + bob); ctx.quadraticCurveTo(0, -54 + bob, 22, -44 + bob); ctx.quadraticCurveTo(10, -64 + bob, 12, -80 + bob); ctx.quadraticCurveTo(-2, -66 + bob, -20, -44 + bob); ctx.fill();
      fillEll(ctx, 0, -44 + bob, 24, 6, pal.b);
      ctx.save(); glow(ctx, pal.c, 9); circle(ctx, 12, -80 + bob, 3.6, pal.c); ctx.restore();
      eyes(ctx, -7, 7, -31 + bob, 4.2, pal.c, true);
      ctx.strokeStyle = pal.b; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, -24 + bob, 5, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.strokeStyle = pal.b; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(26, -28 + bob); ctx.lineTo(38, -46 + bob); ctx.stroke();
      fillEll(ctx, 39, -49 + bob, 7, 9, pal.c, 0.4);
    },
    dumpling(ctx, e, t, pal) {
      const ph = t * 3.5 + e.seed;
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = rgba(i === 1 ? pal.c : pal.a, 0.6 - i * 0.14); ctx.lineWidth = 6 - i;
        ctx.beginPath(); ctx.ellipse(0, -26, 34 - i * 5, 26 - i * 4, ph + i * 0.7, 0, Math.PI * 1.5); ctx.stroke();
      }
      fillEll(ctx, 0, -27, 23, 20, pal.a); fillEll(ctx, 0, -27, 17, 14, pal.c);
      ctx.fillStyle = pal.a; for (let i = 0; i < 4; i++) { const x = -12 + i * 8; ctx.beginPath(); ctx.moveTo(x - 4, -42); ctx.quadraticCurveTo(x, -53, x + 4, -42); ctx.fill(); }
      eyes(ctx, -7, 7, -28, 4.2, pal.c, true);
      ctx.strokeStyle = pal.b; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -21, 4, 0.2, Math.PI - 0.2); ctx.stroke();
      circle(ctx, Math.cos(ph) * 30, -48 + Math.sin(ph) * 8, 3, pal.c); circle(ctx, Math.cos(ph + 2) * 30, -14 + Math.sin(ph + 2) * 6, 2.2, pal.c);
    }
  };

  A.drawEnemy = function (ctx, e, t) {
    const pal = e.palette || { a: '#d8a458', b: '#6e4b30', c: '#ffe1a6' };
    const isElite = !!e.elite;
    const sc = (e.scale || 1) * (isElite ? 1.28 : 1);
    const bob = Math.sin(t * 3 + (e.seed || 0)) * 1.2;
    ctx.save();
    ctx.globalAlpha *= e.spawnT > 0 ? Math.max(0.2, 1 - e.spawnT / 0.45) : (e.dying ? Math.max(0, e.dying / 0.35) : 1);
    ctx.translate(e.x, e.y + (e.hop || 0));
    // тень
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ell(ctx, 0, 3, 26 * sc, 8 * sc); ctx.fill();
    if (isElite) {
      ctx.save(); ctx.strokeStyle = rgba(e.palette.c || '#ffd166', 0.55); ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.lineDashOffset = -t * 22;
      ctx.beginPath(); ctx.ellipse(0, 2, 38 * sc, 12 * sc, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    if (e.windup > 0) {
      ctx.strokeStyle = 'rgba(255,95,80,.9)'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(0, 2, 34 * sc + Math.sin(t * 25) * 3, 11 * sc, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.scale(sc * (e.face === -1 ? -1 : 1), sc);
    ctx.translate(0, -1);
    const fn = DRAW[e.art] || DRAW.rodent;
    fn(ctx, e, t, pal);
    if (isElite) {
      ctx.save(); glow(ctx, '#ffd166', 8); ctx.fillStyle = '#ffd166';
      ctx.beginPath(); ctx.moveTo(-14, -78 + bob); ctx.lineTo(-16, -92 + bob); ctx.lineTo(-7, -85 + bob); ctx.lineTo(0, -97 + bob); ctx.lineTo(7, -85 + bob); ctx.lineTo(16, -92 + bob); ctx.lineTo(14, -78 + bob); ctx.closePath(); ctx.fill(); ctx.restore();
      circle(ctx, 0, -86 + bob, 2.4, '#ff7a59');
    }
    if (e.hitFlash > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(0.5, e.hitFlash * 2)})`; ell(ctx, 0, -34, 30, 34); ctx.fill(); }
    if (e.stun > 0) {
      ctx.fillStyle = '#ffe27a';
      for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; circle(ctx, Math.cos(a) * 20, -72 + Math.sin(a) * 5, 3.2, '#ffe27a'); }
    }
    ctx.restore();
    // полоска здоровья
    if (!e.dying && e.hp < e.maxHp) {
      const w = isElite ? 64 : 44, x = e.x - w / 2, y = e.y - (isElite ? 108 : 86) * sc;
      ctx.fillStyle = 'rgba(10,14,24,.75)'; fillRR(ctx, x - 1, y - 1, w + 2, 7, 3.5, 'rgba(10,14,24,.75)');
      fillRR(ctx, x, y, w * Math.max(0, e.hp / e.maxHp), 5, 2.5, isElite ? '#ffb347' : (e.bossAdd ? '#ff7a7a' : '#7de3a0'));
      if (e.stun > 0) fillRR(ctx, x, y + 7, w * Math.min(1, e.stun / 3), 2, 1, '#ffe27a');
    }
  };

  A.drawPickup = function (ctx, p, t) {
    const bob = Math.sin(t * 5 + (p.seed || 0)) * 4;
    ctx.save(); ctx.translate(p.x, p.y - 18 + bob);
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ell(ctx, 0, 21 - bob, 12, 5); ctx.fill();
    if (p.type === 'coin') {
      ctx.save(); glow(ctx, '#ffd166', 10);
      const s = Math.abs(Math.cos(t * 5 + (p.seed || 0)));
      fillEll(ctx, 0, 0, 8.5, 11, '#ffd166'); fillEll(ctx, 0, 0, 8.5 * s, 11, '#ffe9a6'); ctx.restore();
      ctx.strokeStyle = '#b77b1c'; ctx.lineWidth = 2; ell(ctx, 0, 0, 8.5 * Math.max(0.25, s), 11); ctx.stroke();
      if (s > 0.45) { ctx.fillStyle = '#b77b1c'; ctx.font = 'bold 11px Manrope, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✦', 0, 1); }
    } else if (p.type === 'crystal') {
      ctx.save(); glow(ctx, '#7fe4ff', 14);
      const g = ctx.createLinearGradient(0, -15, 0, 14); g.addColorStop(0, '#e6fcff'); g.addColorStop(0.5, '#62d9ff'); g.addColorStop(1, '#5c7cff');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(11, -3); ctx.lineTo(6, 13); ctx.lineTo(-6, 13); ctx.lineTo(-11, -3); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(-4, -2); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();
    } else if (p.type === 'heart') {
      ctx.save(); glow(ctx, '#ff6b8a', 12); ctx.fillStyle = '#ff6b8a';
      ctx.beginPath(); ctx.moveTo(0, 13); ctx.bezierCurveTo(-22, -2, -12, -18, 0, -6); ctx.bezierCurveTo(12, -18, 22, -2, 0, 13); ctx.fill(); ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.5)'; ell(ctx, -5, -4, 3.2, 4.6, -0.5); ctx.fill();
    } else if (p.type === 'fragment') {
      ctx.save(); glow(ctx, '#ffe08a', 22);
      const g = ctx.createLinearGradient(0, -26, 0, 22); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, '#ffd166'); g.addColorStop(1, '#ff8a4c');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(15, -6); ctx.lineTo(8, 20); ctx.lineTo(-8, 20); ctx.lineTo(-15, -6); ctx.closePath(); ctx.fill(); ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(-6, -5); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 24 + Math.sin(t * 5) * 2, 0, Math.PI * 2); ctx.stroke();
    } else if (p.type === 'star') {
      ctx.save(); glow(ctx, '#ffe9a6', 20); ctx.translate(0, -4); ctx.rotate(t * 1.2);
      ctx.fillStyle = '#fff3c4'; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const r = i % 2 ? 7 : 17; const a = i * Math.PI / 5 - Math.PI / 2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    ctx.restore();
  };
})();
