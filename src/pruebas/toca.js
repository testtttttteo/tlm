// Pegado a la caja enemiga: ¿qué ataques y habilidades le hacen daño?
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), pg = await b.newPage(), er = []; pg.on('pageerror', e => er.push(String(e.stack).slice(0, 300)));
  await pg.goto('file://' + process.argv[2]); await pg.waitForTimeout(500); const hs = await pg.evaluate(() => Object.keys(HEROES).filter(h => !HEROES[h].oculto));
  for (const uno of hs) { await pg.reload(); await pg.waitForTimeout(150);
    console.log(await pg.evaluate(async (h) => {
      S.mapaArena = 'fortaleza'; S.modoBots = '1v1'; S.draftModo = 'libre'; $('b-1v1').click(); await new Promise(r => setTimeout(r, 250)); clearInterval(S.tickTimer);
      const g = S.game; g.draftPausa = false; const me = g.players.get('host'), en = [...g.players.values()].find(p => p !== me); me.bot = en.bot = true; g.pick('host', h); for (let i = 0; i < 6000 && g.phase !== 'combat'; i++) g.update(1 / 30); me.bot = en.bot = false;
      const eq = g.teamOf('host'), c = g.as.cajas[eq === 'A' ? 'B' : 'A'], s = Math.sign(c.y), out = [];
      for (const k of ['basico', ...HEROES[h].habs]) {
        g.zones = []; g.projectiles = []; g.units = g.units.filter(u => u.cajaAsedio); me.fx = {}; me.alive = true; me.hp = me.st.vidaMax; me.cd = me.cd.map(() => 0); me.ulti = 1e6; me.cargas = 3; en.x = -600; en.y = 0; en.fx = {}; c.hp = c.maxHp; c.fx = {};
        me.x = c.x; me.y = c.y - s * 60; const a = s > 0 ? Math.PI / 2 : -Math.PI / 2; me.facing = a; me.build.niv = [1, 1, 1];
        for (let i = 0; i < 12; i++) { me.input.mx = 0; me.input.my = s; g.update(1 / 30); } c.hp = c.maxHp; const d0 = Math.hypot(me.x - c.x, me.y - c.y);
        try { if (k === 'basico') { me.input.a = a; me.input.da = a; me.input.d = (me.input.d || 0) + 1; } else g.castAbility(me, HEROES[h].habs.indexOf(k), { a, d: d0 }); } catch (e) { out.push(k + ':ERR ' + e.message); continue; }
        for (let i = 0; i < 110; i++) { me.input.mx = 0; me.input.my = s; en.x = -600; en.y = 0; g.update(1 / 30); }
        const q = Math.round(c.maxHp - c.hp); out.push(`${k}=${q}`);
      }
      return h + ' ' + out.join(' ');
    }, uno)); }
  console.log(er.slice(0, 3)); await b.close();
})();
