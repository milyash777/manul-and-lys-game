/* MANUL & LYS — точка входа */
(function () {
  'use strict';
  function boot() {
    const ML = window.ML;
    const errBox = document.getElementById('bootError');
    try {
      ML.Storage.load();
      ML.UI.init();
      const unlock = () => { if (ML.Audio) ML.Audio.unlock(); };
      window.addEventListener('pointerdown', unlock, { once: true });
      window.addEventListener('keydown', unlock, { once: true });
      window.addEventListener('error', e => {
        if (errBox && !errBox.classList.contains('hidden')) return;
        console.error('ML runtime error:', e.message || e.error);
      });
    } catch (err) {
      console.error(err);
      if (errBox) { errBox.classList.remove('hidden'); errBox.innerHTML = '<b>Не удалось запустить игру.</b><br>' + String(err && err.message ? err.message : err) + '<br><small>Попробуйте обновить страницу или открыть игру в современном браузере (Chrome, Edge, Safari, Firefox).</small>'; }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
