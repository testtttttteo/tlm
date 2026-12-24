// héroes elegidos de verdad (con sus stats): ¿algún proyectil sin dibujo o error al dibujar?
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 844, height: 390 } }), er = {}; pg.on('pageerror', e => { const k = String(e.stack).replace(/\s+at/g, ' <').slice(0, 260); er[k] = (er[k] || 0) + 1; });
  await pg.goto('file:///home/claude/v218.html'); await pg.waitForTimeout(500); const hs = await pg.evaluate(() => Object.keys(HEROES).filter(h => !HEROES[h].oculto));
  for (let k = 0; k < hs.length; k += 10) { const lote = hs.slice(k, k + 10); while (lote.length < 10) lote.push(hs[lote.length]);
    await pg.reload(); await pg.waitForTimeout(400);
    console.log(await pg.evaluate(async (lote) => { S.mapaArena = 'claro'; S.modoBots = '5v5'; S.draftModo = 'libre'; $('b-5v5').click(); await new Promise(r => setTimeout(r, 400)); const g = S.game; g.draftPausa = false; const ps = [...g.players.values()]; ps.forEach((p, i) => { p.bot = true; });
      const pk = ps.map((p, i) => { try { return g.pick(p.id, lote[i]); } catch (e) { return e.message; } }); for (let i = 0; i < 6000 && g.phase !== 'combat'; i++) g.update(1 / 30);
      const raro = {}; let n = 0; const d = renderer.draw.bind(renderer); renderer.draw = (...a) => { n++; d(...a); }; const dp = renderer.drawProj.bind(renderer); renderer.drawProj = (pr, ...a) => { if (!OTROS[pr.spr] && raro[pr.spr] === undefined) raro[pr.spr] = pr.owner && S.metaById.get(pr.owner)?.build.heroe; return dp(pr, ...a); };
      const up = g.update.bind(g); g.update = (dt) => { for (let q = 0; q < 4; q++) { up(dt); for (const p of ps) p.ulti = 1e6; } }; await new Promise(r => setTimeout(r, 14000));
      return ps.map(p => p.build.heroe).join() + ' | cuadros ' + n + ' | sin dibujo ' + JSON.stringify(raro); }, lote)); }
  console.log(JSON.stringify(er, null, 1)); await b.close(); })();
