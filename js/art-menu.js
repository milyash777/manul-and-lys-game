/* MANUL & LYS — живая сцена главного меню */
(function () {
  'use strict';
  const ML = window.ML = window.ML || {};
  const A = ML.Art = ML.Art || {};
  const { rgba } = A._;

  A.MenuScene = class MenuScene {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.running = false;
      this.raf = 0;
      this.w = 0; this.h = 0; this.dpr = 1;
      this.compact = false;
      this.parts = [];
      this.onResize = () => this.resize();
      window.addEventListener('resize', this.onResize);
      this.resize();
      for (let i = 0; i < 46; i++) this.parts.push({ x: Math.random(), y: Math.random(), s: 0.3 + Math.random() * 1.2, r: 1 + Math.random() * 2.4, ph: Math.random() * 6.28, sp: 0.3 + Math.random() * 0.9 });
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.w = Math.max(320, rect.width || window.innerWidth);
      this.h = Math.max(240, rect.height || window.innerHeight);
      this.dpr = Math.min(2, window.devicePixelRatio || 1);
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.compact = (this.w / this.h < 1.1);
    }
    start() {
      if (this.running) return;
      this.running = true;
      let last = performance.now();
      const loop = now => {
        if (!this.running) return;
        this.draw(now / 1000, Math.min(0.05, (now - last) / 1000)); last = now;
        this.raf = requestAnimationFrame(loop);
      };
      this.resize();
      this.raf = requestAnimationFrame(loop);
    }
    stop() { this.running = false; cancelAnimationFrame(this.raf); }
    draw(t) {
      const ctx = this.ctx, w = this.w, h = this.h;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // небо
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#12102b'); sky.addColorStop(0.38, '#3c2145'); sky.addColorStop(0.66, '#a24f49'); sky.addColorStop(0.83, '#e0944f'); sky.addColorStop(1, '#3f2538');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      // звёзды
      for (let i = 0; i < 90; i++) {
        const sx = ((i * 197.3) % 100) / 100 * w, sy = ((i * 83.7) % 46) / 100 * h, tw = 0.35 + 0.45 * Math.sin(t * (0.7 + (i % 5) * 0.3) + i);
        ctx.fillStyle = `rgba(255,235,200,${Math.max(0.08, tw * (1 - sy / (h * 0.62)))})`;
        ctx.beginPath(); ctx.arc(sx, sy, i % 7 === 0 ? 1.8 : 1.1, 0, 6.3); ctx.fill();
      }
      // падающая звезда
      const sp = (t % 12) / 12;
      if (sp < 0.06) {
        const k = sp / 0.06, x0 = w * 0.52 + k * w * 0.2, y0 = h * 0.08 + k * h * 0.11;
        const gr = ctx.createLinearGradient(x0, y0, x0 - 90, y0 - 50); gr.addColorStop(0, 'rgba(255,245,215,.9)'); gr.addColorStop(1, 'rgba(255,245,215,0)');
        ctx.strokeStyle = gr; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 - 90, y0 - 50); ctx.stroke();
      }
      // луна
      const mx = this.compact ? w * 0.79 : w * 0.835, my = this.compact ? h * 0.105 : h * 0.18, mr = this.compact ? 28 : Math.min(h * 0.075, 62);
      const mg = ctx.createRadialGradient(mx, my, mr * 0.3, mx, my, mr * 3.6); mg.addColorStop(0, 'rgba(255,228,170,.32)'); mg.addColorStop(0.4, 'rgba(255,190,120,.10)'); mg.addColorStop(1, 'rgba(255,190,120,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr * 3.6, 0, 6.3); ctx.fill();
      const moonG = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr); moonG.addColorStop(0, '#fff7dd'); moonG.addColorStop(1, '#ffd38a');
      ctx.fillStyle = moonG; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 6.3); ctx.fill();
      ctx.fillStyle = 'rgba(205,150,90,.22)'; [[-0.25, -0.1, 0.24], [0.22, 0.18, 0.18], [-0.08, 0.32, 0.14], [0.3, -0.26, 0.1]].forEach(c => { ctx.beginPath(); ctx.arc(mx + c[0] * mr, my + c[1] * mr, c[2] * mr, 0, 6.3); ctx.fill(); });
      // далёкие горы
      const horizon = h * 0.68;
      const ridge = (base, amp, col, ph) => {
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, base);
        for (let x = 0; x <= w + 40; x += 40) ctx.lineTo(x, base - Math.abs(Math.sin(x * 0.0032 + ph)) * amp - Math.sin(x * 0.0011 + ph * 2) * amp * 0.5);
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
      };
      ridge(horizon, h * 0.11, 'rgba(88,48,86,.8)', 0.7);
      ridge(horizon + h * 0.04, h * 0.07, 'rgba(118,60,85,.85)', 2.1);
      // тёплое зарево у горизонта
      const glowG = ctx.createRadialGradient(w * 0.62, horizon + h * 0.02, 10, w * 0.62, horizon + h * 0.02, w * 0.42);
      glowG.addColorStop(0, 'rgba(255,190,110,.36)'); glowG.addColorStop(1, 'rgba(255,150,80,0)');
      ctx.fillStyle = glowG; ctx.fillRect(0, horizon - h * 0.2, w, h * 0.5);
      // дюны
      const dunes = [
        { y: h * 0.78, amp: h * 0.045, col: '#7d4b46', ph: 0.6 },
        { y: h * 0.85, amp: h * 0.055, col: '#4d3345', ph: 2.4 },
        { y: h * 0.93, amp: h * 0.045, col: '#2c2338', ph: 4.1 }
      ];
      dunes.forEach(d => {
        ctx.fillStyle = d.col; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, d.y);
        for (let x = 0; x <= w + 30; x += 30) { const y = d.y + Math.sin(x * 0.0026 + d.ph) * d.amp + Math.sin(x * 0.006 + d.ph * 2) * d.amp * 0.35; ctx.lineTo(x, y); }
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
      });
      // светлячки/пылинки
      this.parts.forEach(p => {
        const px = ((p.x + t * 0.006 * p.sp) % 1) * w, py = (p.y + Math.sin(t * p.sp + p.ph) * 0.025) * (this.compact ? h * 0.6 : h * 0.8);
        const a = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.7 * p.sp + p.ph));
        ctx.fillStyle = `rgba(255,226,150,${a})`; ctx.beginPath(); ctx.arc(px, py, p.r * 0.8, 0, 6.3); ctx.fill();
        ctx.fillStyle = `rgba(255,210,120,${a * 0.16})`; ctx.beginPath(); ctx.arc(px, py, p.r * 3.2, 0, 6.3); ctx.fill();
      });
      // герои
      let mx1, mx2, baseY, sc1, sc2;
      if (this.compact) {
        // Герои занимают свободное пространство между подзаголовком и кнопками меню
        let zoneTop = h * 0.34, zoneBottom = h * 0.55;
        try {
          const cr = this.canvas.getBoundingClientRect();
          const topEl = document.querySelector('.menu-tagline') || document.querySelector('.logo-sub');
          const cta = document.getElementById('menuCta');
          if (topEl) zoneTop = topEl.getBoundingClientRect().bottom - cr.top;
          if (cta) zoneBottom = cta.getBoundingClientRect().top - cr.top;
        } catch (_) {}
        const gap = Math.max(88, zoneBottom - zoneTop);
        baseY = Math.min(h * 0.68, zoneBottom - 6);
        sc1 = Math.max(1.05, Math.min(2.15, (gap + 8) / 128, w / 268)); sc2 = sc1 * 0.96;
        mx1 = w * 0.31; mx2 = w * 0.675;
      } else {
        baseY = h * 0.865; sc1 = Math.min(h / 720 * 2.15, w / 1200 * 2.6); sc2 = sc1 * 0.93;
        mx1 = w * 0.70; mx2 = w * 0.855;
      }
      // тёплое пятно под героями
      const heroGlow = ctx.createRadialGradient((mx1 + mx2) / 2, baseY, 10, (mx1 + mx2) / 2, baseY, w * 0.26);
      heroGlow.addColorStop(0, 'rgba(255,180,100,.25)'); heroGlow.addColorStop(1, 'rgba(255,180,100,0)');
      ctx.fillStyle = heroGlow; ctx.fillRect((mx1 + mx2) / 2 - w * 0.3, baseY - w * 0.25, w * 0.6, w * 0.4);
      // Манул
      ctx.fillStyle = 'rgba(10,8,20,.34)'; ctx.beginPath(); ctx.ellipse(mx1, baseY + 8 * sc1, 46 * sc1, 13 * sc1, 0, 0, 6.3); ctx.fill();
      A.drawHero(ctx, 'manul', mx1, baseY, { skinId: 'manul_classic', t: t, state: 'idle', scale: sc1, flip: 1 });
      // Лыс
      ctx.fillStyle = 'rgba(10,8,20,.34)'; ctx.beginPath(); ctx.ellipse(mx2, baseY + 8 * sc2, 38 * sc2, 11 * sc2, 0, 0, 6.3); ctx.fill();
      A.drawHero(ctx, 'lys', mx2, baseY, { skinId: 'lys_classic', t: t + 0.6, state: 'idle', scale: sc2, flip: -1 });
      // искры у персонажей
      for (let i = 0; i < 8; i++) {
        const a = t * 0.5 + i * 0.785, rr2 = (this.compact ? 52 : 92) * sc1 * 0.42;
        const px = (mx1 + mx2) / 2 + Math.cos(a) * rr2 * 1.9, py = baseY - 50 * sc1 + Math.sin(a * 1.4) * rr2 * 0.8;
        ctx.fillStyle = `rgba(255,232,160,${0.35 + 0.4 * Math.abs(Math.sin(t * 2 + i))})`; ctx.beginPath(); ctx.arc(px, py, 2.4 + (i % 2), 0, 6.3); ctx.fill();
      }
      // передний план: трава
      if (!this.compact) {
        ctx.strokeStyle = 'rgba(24,18,34,.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        for (let i = 0; i < 34; i++) {
          const gx = (i * 89 + 23) % w, gh = 18 + ((i * 37) % 26), sway = Math.sin(t * 1.1 + i) * 6;
          ctx.beginPath(); ctx.moveTo(gx, h); ctx.quadraticCurveTo(gx + sway * 0.4, h - gh * 0.6, gx + sway, h - gh); ctx.stroke();
        }
      }
      // затемнение снизу для читаемости меню
      const bottomFade = ctx.createLinearGradient(0, h * (this.compact ? 0.52 : 0.7), 0, h);
      bottomFade.addColorStop(0, 'rgba(10,12,24,0)'); bottomFade.addColorStop(1, 'rgba(10,12,24,.86)');
      ctx.fillStyle = this.compact ? bottomFade : ctx.createLinearGradient(0, 0, w * 0.56, 0);
      if (!this.compact) { const leftFade = ctx.createLinearGradient(0, 0, w * 0.56, 0); leftFade.addColorStop(0, 'rgba(10,12,24,.92)'); leftFade.addColorStop(0.55, 'rgba(10,12,24,.72)'); leftFade.addColorStop(1, 'rgba(10,12,24,0)'); ctx.fillStyle = leftFade; ctx.fillRect(0, 0, w * 0.56, h); }
      else ctx.fillRect(0, h * 0.52, w, h * 0.48);
      // виньетка
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(5,7,16,.5)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
    }
  };
})();
