// quién llama a fillRect/createElement(canvas) durante el combate (muestra 1 de cada 23), por función
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), F = process.argv[2] || '/home/claude/v218.html';
  for (const [mapa, hs] of [['mina', ''], ['fortaleza', ''], ['claro', ''], ['volcan', ''], ['cumbre', ''], ['santuario', ''], ['claro', 'parts,anya,clare,henrik,buki,maya,ronin,driiar,monh,ash'], ['claro', 'argus,hamsa,lei,ora,golagore,smok,om,reuk,azka,arkion'], ['claro', 'vatrius,vario,zeal,kiro,kazaro,hazak,gaia,rin,pippin,eliza']]) {
    const pg = await b.newPage({ viewport: { width: 844, height: 390 } });
    await pg.goto('file://' + F); await pg.waitForTimeout(500);
    console.log('==', mapa, hs, await pg.evaluate(async ([mapa, hs]) => {
      S.mapaArena = mapa; S.modoBots = '5v5'; S.draftModo = 'libre'; $('b-5v5').click(); await new Promise(r => setTimeout(r, 400));
      const g = S.game; g.draftPausa = false; g.players.get('host').bot = true; for (let i = 0; i < 6000 && g.phase !== 'combat'; i++) g.update(1 / 30);
      if (hs) { hs = hs.split(','); let i = 0; for (const p of g.players.values()) p.build.heroe = hs[i++ % hs.length], p.build.niv = [1, 1, 1]; }
      for (let i = 0; i < 700; i++) g.update(1 / 30); await new Promise(r => setTimeout(r, 1500));
      const M = {}; let n = 0, fr = 0, td = 0; const P = CanvasRenderingContext2D.prototype, f = P.fillRect; Error.stackTraceLimit = 7; let en = false;
      P.fillRect = function (a, b, c, d) { if (en && ++n % 23 === 0) { const s = new Error().stack.split("\n").slice(2, 6).map(l => (l.match(/at (?:.*\.)?([^ .]+) \(/) || [0, '?'])[1] + ':' + (l.match(/:(\d+):\d+\)?$/) || [])[1]).join(' < '); M[s] = (M[s] || 0) + 23; } return f.call(this, a, b, c, d); };
      const d = renderer.draw.bind(renderer); renderer.draw = (...a) => { const t = performance.now(); en = true; d(...a); en = false; td += performance.now() - t; fr++; };
      await new Promise(r => setTimeout(r, 9000)); P.fillRect = f;
      return Math.round(n / fr) + ' por cuadro, ' + (td / fr).toFixed(1) + ' ms\n' + Object.entries(M).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k, v]) => '   ' + Math.round(v / fr) + '  ' + k).join('\n');
    }, [mapa, hs])); await pg.close();
  }
  await b.close();
})();
