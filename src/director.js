// =====================================================================
//  TREELINE — qué canción suena en cada pantalla, 
//  aviso del campamento en el marcador (overhaul, 22-12).
// =====================================================================
(() => {
  const ve = (id) => !$(id).classList.contains('hidden');
  const hw = document.querySelector('.home-wrap'), ve2 = (k) => !$(k).classList.contains('hidden');
  const pon = (c, v) => { if (hw.classList.contains(c) !== v) hw.classList.toggle(c, v); }, sub = () => { pon('en-sub', ve2('sp-online') || ve2('sp-bots')); pon('en-bots', ve2('sp-bots')); };
  new MutationObserver(sub).observe(hw, { attributes: true, subtree: true, attributeFilter: ['class'] });
  setInterval(() => {
    let c = null, v = 1;
    if (ve('scr-home') || ve('scr-coleccion') || ve('scr-patch') || ve('scr-lobby')) c = 'menu';
    else if (ve('scr-draft')) c = 'eleccion';
    else if (!ve('scr-results') && !ve('scr-over') && (ve('scr-pausa') === false || ve('scr-ajustes'))) {
      const l = S.buf && S.buf.latest();
      if (l && (l.ph === 'combat' || l.ph === 'countdown')) { c = 'combate'; if (l.ph === 'combat' && l.tm > 0 && l.tm <= 60) v = 1.12; }
    }
    musica.pon(c, v); musica.tick();
  }, 120);
  document.addEventListener('visibilitychange', () => musica.tick());
})();
