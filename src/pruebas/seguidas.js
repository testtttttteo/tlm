// varias partidas seguidas en la misma página: memoria, elementos, intervalos y cuadros por segundo al volver al menú
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--js-flags=--expose-gc', '--enable-precise-memory-info'] }), pg = await b.newPage({ viewport: { width: 844, height: 390 } }), er = []; pg.on('pageerror', e => er.push(String(e.stack).slice(0, 300)));
  await pg.addInitScript(() => { window.INT = new Set(); const si = window.setInterval, ci = window.clearInterval; window.setInterval = (...a) => { const i = si(...a); INT.add(i); return i; }; window.clearInterval = (i) => { INT.delete(i); ci(i); }; window.LIS = 0; const ae = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (...a) { LIS++; return ae.apply(this, a); }; });
  await pg.goto('file:///home/claude/v218.html'); await pg.waitForTimeout(800);
  for (let k = 0; k < 7; k++) console.log(await pg.evaluate(async (k) => {
    S.mapaArena = ['mina', 'claro', 'fortaleza', 'volcan', 'santuario', 'cumbre', 'mina'][k]; S.modoBots = '5v5'; S.draftModo = 'libre'; $('b-5v5').click(); await new Promise(r => setTimeout(r, 300));
    const g = S.game; g.draftPausa = false; g.players.get('host').bot = true; for (let i = 0; i < 6000 && g.phase !== 'combat'; i++) g.update(1 / 30);
    for (let i = 0; i < 3000; i++) g.update(1 / 30); await new Promise(r => setTimeout(r, 2500));
    $('b-inicio').onclick(); await new Promise(r => setTimeout(r, 700)); gc(); await new Promise(r => setTimeout(r, 100));
    return `${k} ${Math.round(performance.memory.usedJSHeapSize / 1e6)} MB · dom ${document.getElementsByTagName('*').length} · intervalos ${INT.size} · escuchas ${LIS} · game ${!!S.game} · formas ${renderer._formas.size} (${(renderer._formasPx / 1e6).toFixed(1)} Mpx)`;
  }, k));
  console.log(er); await b.close();
})();
