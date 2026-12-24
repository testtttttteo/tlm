// ¿Se acumula algo durante la partida? Tiempo de juego real acelerado: simula y dibuja con reloj propio, mide listas, cachés, canvas y memoria
const { chromium } = require('playwright');
const mapa = process.argv[2] || 'mina', MIN = +(process.argv[3] || 9), hs = (process.argv[4] || '').split(',').filter(Boolean);
(async () => {
  const b = await chromium.launch({ args: ['--js-flags=--expose-gc', '--enable-precise-memory-info'] }), pg = await b.newPage({ viewport: { width: 844, height: 390 } }), er = []; pg.on('pageerror', e => er.push(String(e.stack).slice(0, 300)));
  await pg.addInitScript(() => {
    window.CNT = { canvas: 0, px: 0, getImg: 0, fill: 0, draw: 0, timers: 0 };
    const ce = Document.prototype.createElement; Document.prototype.createElement = function (t, ...a) { if (String(t).toLowerCase() === 'canvas') CNT.canvas++; return ce.call(this, t, ...a); };
    const P = CanvasRenderingContext2D.prototype; for (const [k, c] of [['fillRect', 'fill'], ['drawImage', 'draw'], ['getImageData', 'getImg'], ['putImageData', 'getImg']]) { const f = P[k]; P[k] = function (...a) { CNT[c]++; return f.apply(this, a); }; }
  });
  await pg.goto('file:///home/claude/v218.html'); await pg.waitForTimeout(700);
  const filas = await pg.evaluate(async ([mapa, MIN, hs]) => {
    S.mapaArena = mapa; S.modoBots = '5v5'; S.draftModo = 'libre'; $('b-5v5').click(); await new Promise(r => setTimeout(r, 400));
    const g = S.game; g.draftPausa = false; [...g.players.values()].forEach((p, i) => { p.bot = true; if (hs.length) g.pick(p.id, hs[i % hs.length]); }); for (let i = 0; i < 6000 && g.phase !== 'combat'; i++) g.update(1 / 30); await new Promise(r => setTimeout(r, 1200));
    const sz = (o, pre, out, prof = 0) => { for (const k of Object.keys(o)) { let v; try { v = o[k]; } catch (e) { continue; } const n = v instanceof Map || v instanceof Set ? v.size : Array.isArray(v) ? v.length : v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype ? Object.keys(v).length : -1; if (n >= 0) out[pre + k] = n; } return out; };
    const globales = ['AS_FX_CAJA','BUKI_IMG','CONTROL','DOTS','MOVILIDAD','NEGATIVOS','PASA_MURO_ALDOR','_hudCache','asCache','cacheArma','cacheBambaa','cacheCara','cacheCepo','cacheCimitarraHazak','cacheGolagore','cacheHalcon','cacheIcono','cacheJefe','cacheKatanaAzka','cacheLegios','cacheMartilloOm','cacheOtros','cachePj','cacheRetrato','cacheRin','cacheSmok','cacheSprB','cacheTexto','cacheXA','cacheZinro','cmCacheBandera','cmCacheNiebla','cmCacheRoca','dueñoXA','partsGolpes','saCache','skinsLibres','urls'];
    const foto = () => { const o = {}; sz(renderer, 'R.', o); sz(g, 'G.', o); sz(S, 'S.', o); let mx = {}; for (const p of g.players.values()) { const q = sz(p, 'P.', {}); for (const k in q) mx[k] = Math.max(mx[k] || 0, q[k]); } Object.assign(o, mx); for (const n of globales) { try { const v = eval(n); o['C.' + n] = v.size !== undefined ? v.size : v.length; } catch (e) {} } if (window.gc) gc(); o.MB = Math.round(performance.memory.usedJSHeapSize / 1e6); o.dom = document.getElementsByTagName('*').length; return o; };
    const res = []; let sim = 0, td = 0, nd = 0; const dibujo = renderer.draw.bind(renderer); renderer.draw = (...a) => { const t = performance.now(); dibujo(...a); td += performance.now() - t; nd++; };
    // corre la simulación al doble de lo que alcanza el tiempo real, dejando que el juego dibuje solo
    const rep = Object.assign({}, CNT); let ant = { ...CNT };
    const fin = performance.now(); let t0 = 0; const orig = S.game.update.bind(S.game); S.game.update = (dt) => { for (let i = 0; i < 6; i++) { orig(dt); sim += dt; } };
    for (let m = 0; m <= MIN; m++) { const h = sim + 60; while (sim < h) { g.objGanador = null; if (g.objT !== undefined && g.phase === 'combat') {} if (g.as) for (const u of Object.values(g.as.cajas)) { u.hp = u.maxHp; u.alive = true; } if (g.timer !== undefined) g.timer = 400; if (g.phase !== 'combat') break; await new Promise(r => setTimeout(r, 200)); }
      const f = foto(); f.min = Math.round(sim / 60); f.dibujo = +(td / nd).toFixed(2); f.canvasPorSeg = +((CNT.canvas - ant.canvas) / 10).toFixed(1); f.fillPorCuadro = Math.round((CNT.fill - ant.fill) / nd); f.drawPorCuadro = Math.round((CNT.draw - ant.draw) / nd); f.getImg = CNT.getImg - ant.getImg; ant = { ...CNT }; td = nd = 0; res.push(f); if (g.phase !== 'combat') { f.fase = g.phase; break; } }
    return res;
  }, [mapa, MIN, hs]).catch(e => e.message);
  if (typeof filas === 'string') console.log(filas); else {
    const ks = [...new Set(filas.flatMap(f => Object.keys(f)))]; for (const k of ks) { const v = filas.map(f => f[k] ?? 0); const crece = v[v.length - 1] > 12 && v[v.length - 1] > v[Math.min(2, v.length - 1)] * 1.25; if (crece || /^(MB|dom|min|dibujo|canvasPorSeg|fillPorCuadro|drawPorCuadro|getImg|fase)$/.test(k)) console.log((crece ? '↑ ' : '  ') + k.padEnd(24), v.join(' ')); }
  }
  console.log(er.slice(0, 4)); await b.close();
})();
