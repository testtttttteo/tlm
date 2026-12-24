// Qué movilidad cruza el barranco de la Mina: cada héroe, cada habilidad, desde el borde norte hacia el sur
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), pg = await b.newPage(), er = []; pg.on('pageerror', e => er.push(String(e.stack).slice(0, 300)));
  await pg.goto('file:///home/claude/v218.html'); await pg.waitForTimeout(500); const hs = await pg.evaluate(() => Object.keys(HEROES));
  for (const uno of hs) { await pg.reload(); await pg.waitForTimeout(150);
  const t = await pg.evaluate(async (uno) => {
    S.mapaArena = 'mina'; S.modoBots = '1v1'; S.draftModo = 'libre'; $('b-1v1').click(); await new Promise(r => setTimeout(r, 300)); clearInterval(S.tickTimer);
    const g = S.game; g.draftPausa = false; const out = [];
    for (let i = 0; i < 6000 && g.phase !== 'combat'; i++) { if (i === 10) for (const q of g.players.values()) q.bot = true; g.update(1 / 30); }
    const [me, en] = [...g.players.values()].sort((a, c) => (c.id === 'host') - (a.id === 'host'));
    for (const q of [me, en]) q.bot = false;
    for (const h of [uno]) for (let s = 0; s < HEROES[h].habs.length; s++) for (const riv of [0, 1]) {
      const k = HEROES[h].habs[s];
      try {
        g.zones = []; g.units = g.units.filter(u => u.cajaAsedio); g.projectiles = [];
        me.build.heroe = h; me.build.niv = [1, 1, 1]; me.fx = {}; en.fx = {}; me.alive = en.alive = true; me.hp = me.maxHp = me.st.vidaMax = 400; en.hp = 400; en.st.vidaMax = 400; me.cd = me.cd.map(() => 0); me.ulti = 1e6; me.kbx = me.kby = 0;
        me.x = 180; me.y = -72; en.x = riv ? 180 : -500; en.y = riv ? 72 : 400; me.facing = Math.PI / 2; me.input.mx = 0; me.input.my = 1; me.input.a = Math.PI / 2;
        let max = -99, fin;
        for (let r = 0; r < 100; r++) { if (r === 0 || r === 25 || r === 50) { g.castAbility(me, s, { a: Math.PI / 2, d: 160 }); } g.update(1 / 30); en.hp = 400; me.hp = 400; if (!me.alive) break; max = Math.max(max, me.y); }
        if (max > 20) out.push(h + ' · ' + HABILIDADES[k].nombre + ' [' + k + ']' + (riv ? ' (con rival al frente)' : '') + ' y ' + (max | 0));
      } catch (e) { out.push('ERR ' + h + ' ' + k + ' ' + e.message.slice(0, 80)); }
    }
    return out.join('\n');
  }, uno); if (t) console.log(t); }
  console.log(er.slice(0, 3)); await b.close();
})();
