// =====================================================================
//  LOLA — RONIN (Seba 06-12, r2). Soldado infernal de los Renegados.
//  Recuperado del demo de diseño (10-12) y montado sobre la base V17.8.
//  Todo con nombre propio («Ronin»). Números (C) = propuestos por Claude.
// =====================================================================

Object.assign(HEROES, {
  // Seba (06-12): Ronin, soldado infernal (Renegados) — el soldado de Arkion y Golagore: armadura infernal negra, capa y bufanda carmesí, pelo negro revuelto (sin casco), espada larga. No es tanque. Números (C) salvo los de Seba
  ronin: {
    casa: 'renegados',
    nombre: 'Ronin', rol: 'Luchador · duelista', fondo: 'ronin', arma: 'ninguna',
    desc: 'Soldado infernal. Levanta púas del infierno, arrastra con su látigo y encierra a un enemigo en un duelo en su arena demoníaca.',
    vida: 390, dano: 32,   /* Seba (10-12): 30 → 32 */ recarga: 1.3,   /* Seba r3 (10-12): como Trelgon (1,2 → 1,3) */ ultiCarga: 300, velocidad: 150,   // (C) luchador: menos vida que Arkion (425) y Reuk (400), algo más rápido
    ataque: { tipo: 'melee', rango: 70, arco: 120 },   // (C) espada larga
    habs: ['puasRonin', 'latigoRonin', 'arenaRonin'],
    pasiva: 'furiaRonin',
  },
});

Object.assign(HABILIDADES, {
  // ---- Ronin (Seba 06-12; números (C) salvo los que fijó Seba)
  puasRonin:   { nombre: 'Púas del infierno', glifo: 'puasRonin', cd: 9, cdFijo: true, puas: 3, gesto: 0.21, cada: 0.1575,   /* Seba r3 (10-12): animación 5% más lenta (0,2 → 0,21; 0,15 → 0,1575) */ paso: 70, radio: 34, crece: 0.05, dano: 60, aturde: 0.5,   /* Seba r2: cada púa sale más grande que la anterior; el área crece 5% por púa (34 → 35,7 → 37,4) */   // Seba: con un gesto de la mano levanta 3 púas en línea, una tras otra; 60 y aturde 0,5 s cada una; (C) gesto 0,2 s, una cada 0,15 s, separadas 70 (alcance 210), radio 34, recarga 9; cada enemigo recibe una sola púa
                 desc: (n) => `Levantas ${HABILIDADES.puasRonin.puas} púas en línea, una tras otra: ${HABILIDADES.puasRonin.dano} de daño y ${fmtN(HABILIDADES.puasRonin.aturde)} s de aturdimiento.` },
  latigoRonin: { nombre: 'Látigo infernal', glifo: 'latigoRonin', cd: 10, cdFijo: true, alcance: 247, vel: 818, ancho: 18, tiron: 0.275,   /* Seba r3 (10-12): alcance 5% más corto (260 → 247); animación 10% más lenta (vel 900 → 818, arrastre 0,25 → 0,275) */ lento: 0.25, lentoDur: 2, escudo: 50, escudoDur: 3,   // Seba: si alcanza, Ronin y el enemigo se arrastran hasta el punto medio; el enemigo queda 25% más lento 2 s y Ronin gana un escudo de 50; (C) alcance 260, arrastre 0,25 s, escudo 3 s, recarga 10, sin daño
                 desc: (n) => `Lanzas un látigo. Si alcanza a un enemigo, los dos se arrastran hasta el punto medio: queda ${Math.round(HABILIDADES.latigoRonin.lento * 100)}% más lento ${HABILIDADES.latigoRonin.lentoDur} s y ganas un escudo de ${HABILIDADES.latigoRonin.escudo}.` },
  arenaRonin:  { nombre: 'Arena demoníaca', glifo: 'arenaRonin', cd: 56, cdFijo: true, ulti: true, largo: 200, arco: 40, umbral: 1, canal: 2, radio: 160, dur: 6, robo: 0.25, cargasArena: 4,   /* Seba r3 (10-12): 4 básicos en la arena (antes 5); no es «cargas» para que el botón de la ulti no muestre puntos */ vel: 0.25, lentoRival: 0.05, recargaRival: 0.1,   // Seba: rayos de la mano; el enemigo que pasa 1 s en ellos desaparece con Ronin a una arena más chica: Ronin 25% de robo de vida en básicos, 5 cargas y +25% de velocidad; el enemigo −5% de velocidad y 10% más lenta la recarga del básico. Seba: termina por tiempo o si uno muere. (C) cono 200 y 40°, canal hasta 2 s (si sale del cono vuelve a 0), arena radio 160, 6 s
                 desc: (n) => `Quieto, estiras rayos en un cono. El enemigo que aguanta ${HABILIDADES.arenaRonin.umbral} s en ellos desaparece contigo a tu arena durante ${HABILIDADES.arenaRonin.dur} s (o hasta que uno muera). Ahí tus básicos te curan ${Math.round(HABILIDADES.arenaRonin.robo * 100)}% de su daño, tienes ${HABILIDADES.arenaRonin.cargasArena} cargas y ${Math.round(HABILIDADES.arenaRonin.vel * 100)}% más velocidad; el enemigo va ${Math.round(HABILIDADES.arenaRonin.lentoRival * 100)}% más lento y recarga su básico ${Math.round(HABILIDADES.arenaRonin.recargaRival * 100)}% más lento.` },
});

Object.assign(PASIVAS, {
  furiaRonin:    { nombre: 'Furia infernal', glifo: 'furiaRonin', umbral: 0.2, dano: 0.1,   // Seba: bajo el 20% de su vida, +10% de daño de todas sus fuentes
                  desc: 'Bajo el 20% de tu vida, haces 10% más de daño.' },
});

Object.assign(GUIAS, {
  puasRonin: { tipo: 'linea', alcance: 248, ancho: 74 }, latigoRonin: { tipo: 'linea', alcance: 247, ancho: 18 }, arenaRonin: { tipo: 'cono', alcance: 200, arco: 40 },
});

// Los héroes de config.js pasan por el RITMO global y los parches generales (×0,765 velocidad, recarga ×1,25 + 0,2,
// ulti ×1,1, +1 s a las recargas). Ronin se carga después, así que se le aplica lo mismo aquí (en la demo de diseño ya lo tenía).
{
  const h = HEROES.ronin;
  h.velocidad = Math.round(h.velocidad * RITMO.movimiento);
  h.recarga = Math.round((Math.round(h.recarga * RITMO.recarga * 100) / 100 + 0.2) * 100) / 100;
  h.ultiCarga = Math.round(h.ultiCarga * CONFIG.ULTI_REQUISITO);
  for (const k of h.habs) { const hb = HABILIDADES[k]; if (!hb.ulti && hb.cd && !hb.cdFijo) hb.cd = Math.round(hb.cd * RITMO.enfriamiento * 10) / 10; if (hb.cd) hb.cd = Math.round((hb.cd + 1) * 10) / 10; }
}

class RoninGame {   // métodos de Ronin (se copian a Game.prototype)
  // ---- Ronin (Seba 06-12): el soldado infernal
  esRonin(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'ronin'); }
  zonaArenaRonin(id) { return this.zones.find(z => z.id === id && z.kind === 'arenaRonin' && !z.done) || null; }
  fueraArenaRonin(own, x, y) { const c = this.capaRonin(own), z = c && this.zonaArenaRonin(c); return !!(z && Math.hypot(x - z.x, y - z.y) > z.r); }   // en la arena, lo que pasa del borde se corta
  objetivoRonin(e) { return e.alive && e.kind !== 'muro' && !(e.esUnidad && UNIDADES[e.kind]?.invulnerable); }
  puasRonin(p, h) {   // hab 1: gesto de la mano y 3 púas en línea, una tras otra; 60 y aturde 0,5 s (cada enemigo, una sola púa)
    const a = this._apunte ? this._apunte.a : this.aim(p, h.paso * h.puas).a, own = p.id, x0 = p.x, y0 = p.y, ca = Math.cos(a), sa = Math.sin(a), tocados = new Set();
    p.facing = a; p.disparo = null;
    this.aplicarEfecto(p, 'gestoRonin', { t: h.gesto });
    this.emit({ k: 'gestoRonin', id: own, x: x0 | 0, y: y0 | 0, a: +a.toFixed(2) });
    const T = h.gesto + h.cada * (h.puas - 1) + 0.55;
    this.zones.push({ id: this.nextId++, kind: 'puasRonin', x: x0, y: y0, r: h.radio, a, t: T, total: T, owner: own, n: 0, e: 0, w: 0,
      tick: (z, dt) => {
        z.e += dt || 1 / 30;
        while (z.n < h.puas && z.e >= h.gesto + z.n * h.cada) {
          const d = h.paso * (z.n + 1), px = x0 + ca * d, py = y0 + sa * d, q = { x: px, y: py }; this.clampWall(q);
          if (q.x !== px || q.y !== py || this.cruzaRoca(x0, y0, px, py) || this.fueraArenaRonin(own, px, py)) { z.n = h.puas; break; }   // choca con el borde o una roca: no salen más
          const pj = this.players.get(own) || p, pt = { x: px, y: py };
          for (const e of this.enemigos(own, false)) {
            const key = e.id + (e.esUnidad ? 'u' : ''); if (!this.objetivoRonin(e) || tocados.has(key)) continue;
            if (dist(e, pt) > h.radio * (1 + h.crece * z.n) + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;   // Seba r2: +5% de área por púa
            tocados.add(key); this.damage(e, h.dano, pj, { tipo: 'mag', desde: pt });
            if (e.alive) this.aplicarEfecto(e, 'aturdido', { t: h.aturde });
          }
          this.emit({ k: 'puaRonin', x: px | 0, y: py | 0, n: z.n }); z.n++; z.w = z.n;
        }
      } });
  }
  latigoRonin(p, h) {   // hab 2: látigo; si alcanza, los dos se arrastran al punto medio; lento 25% 2 s al enemigo y escudo de 50 a Ronin
    const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a, own = p.id;
    p.facing = a; p.disparo = null;
    const T = h.alcance / h.vel;
    this.aplicarEfecto(p, 'lanzaLatigoRonin', { t: T + 0.08 });
    this.emit({ k: 'latigoRoninSale', id: own, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
    this.zones.push({ id: this.nextId++, kind: 'latigoRonin', x: p.x, y: p.y, ox: p.x, oy: p.y, r: h.ancho / 2, a, t: T, total: T, owner: own, recorre: 0,
      tick: (z, dt) => {
        const q = this.players.get(own); if (!q || !q.alive || !q.fx.lanzaLatigoRonin) { z.t = 0; return; }
        z.ox = q.x; z.oy = q.y;
        const pa = h.vel * (dt || 1 / 30), nx = z.x + Math.cos(a) * pa, ny = z.y + Math.sin(a) * pa;
        const w = { x: nx, y: ny }; this.clampWall(w);
        if (w.x !== nx || w.y !== ny || this.cruzaRoca(z.x, z.y, nx, ny) || (this.hayMuroNymora() && this.cruzaMuroNymora(z.x, z.y, nx, ny)) || this.fueraArenaRonin(own, nx, ny)) { z.t = 0; delete q.fx.lanzaLatigoRonin; return; }
        let hit = null, bd = Infinity;
        for (const e of this.enemigos(own, false)) {
          if (!this.objetivoRonin(e)) continue;
          const rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR, dx = e.x - z.x, dy = e.y - z.y, along = dx * Math.cos(a) + dy * Math.sin(a), perp = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));
          if (along < -rr || along > pa + rr || perp > h.ancho / 2 + rr) continue;
          if (along < bd) { bd = along; hit = e; }
        }
        z.x = nx; z.y = ny; z.recorre += pa;
        if (hit) { z.t = 0; this.tiraLatigoRonin(q, hit, h); }
        else if (z.recorre >= h.alcance) { z.t = 0; delete q.fx.lanzaLatigoRonin; }
      } });
  }
  tiraLatigoRonin(p, e, h) {   // los dos se arrastran al punto medio (quedan uno frente al otro)
    delete p.fx.lanzaLatigoRonin;
    const dx = e.x - p.x, dy = e.y - p.y, d = Math.max(1, Math.hypot(dx, dy)), ux = dx / d, uy = dy / d, sep = Math.min(d / 2, CONFIG.RADIO_JUGADOR + 6);
    const mx = (p.x + e.x) / 2, my = (p.y + e.y) / 2;
    const fr = { x: mx - ux * sep, y: my - uy * sep }, fe = { x: mx + ux * sep, y: my + uy * sep }; this.clampWall(fr); this.clampWall(fe);
    this.aplicarEfecto(p, 'tironRonin', { t: h.tiron + 0.2, e: 0, T: h.tiron, x0: p.x, y0: p.y, x1: fr.x, y1: fr.y });
    if (e.esUnidad) { e.x = fe.x; e.y = fe.y; }
    else this.aplicarEfecto(e, 'arrastre', { t: h.tiron, tx: fe.x, ty: fe.y });
    if (e.alive) this.aplicarEfecto(e, 'slow', { t: h.tiron + h.lentoDur, mult: 1 - h.lento, k: 'latigoRonin' });
    this.aplicarEfecto(p, 'escudo', { t: h.escudoDur, v: h.escudo, max: h.escudo, de: p.id });
    this.emit({ k: 'latigoRoninGolpe', id: p.id, x: e.x | 0, y: e.y | 0, x2: p.x | 0, y2: p.y | 0 });
  }
  tironRoninTick(p, dt) {
    const v = p.fx.tironRonin; v.e += dt; const k = Math.min(1, v.e / v.T);
    p.x = v.x0 + (v.x1 - v.x0) * k; p.y = v.y0 + (v.y1 - v.y0) * k; p.kbx = p.kby = 0;
    if (k >= 1) delete p.fx.tironRonin;
  }
  canalArenaRoninTick(p, dt) {   // ulti: quieto con los rayos; el enemigo que aguanta 1 s seguido en el cono desaparece con él a la arena
    const v = p.fx.canalArenaRonin, H = HABILIDADES.arenaRonin, i = p.input || {}, cono = (H.arco / 2) * Math.PI / 180;
    if (p.bot) { const e = this.target(p, H.largo + 80); if (e) v.a = Math.atan2(e.y - p.y, e.x - p.x); }
    else if (Number.isFinite(i.a)) v.a = i.a;
    else if (Math.hypot(i.mx || 0, i.my || 0) > 0.2) v.a = Math.atan2(i.my, i.mx);
    p.facing = v.a; p.kbx = p.kby = 0;
    let mejor = null, k = 0;
    const dentro = new Set();
    for (const e of this.enemigos(p.id, false)) {
      if (e.esUnidad || !e.alive) continue;
      const d = dist(e, p); if (d > H.largo + CONFIG.RADIO_JUGADOR || (d > CONFIG.RADIO_JUGADOR && angDiff(Math.atan2(e.y - p.y, e.x - p.x), v.a) > cono)) continue;
      dentro.add(e.id); v.acc[e.id] = (v.acc[e.id] || 0) + dt;
      e.fx.rayadoRonin = { t: 0.15, k: Math.min(1, v.acc[e.id] / H.umbral) };   // indicador sobre la cabeza del que está en los rayos
      if (v.acc[e.id] > k) { k = v.acc[e.id]; mejor = e; }
    }
    for (const id in v.acc) if (!dentro.has(+id) && !dentro.has(id)) delete v.acc[id];   // (C) si sale de los rayos vuelve a 0
    v.k = k / H.umbral;
    if (mejor && k >= H.umbral) { delete p.fx.canalArenaRonin; this.abrirArenaRonin(p, mejor); return; }
    v.resta -= dt;
    if (v.resta <= 0) { delete p.fx.canalArenaRonin; this.emit({ k: 'poof', x: p.x | 0, y: p.y | 0, c: 'carmesi' }); }
  }
  abrirArenaRonin(p, e) {   // los dos desaparecen del mapa y pelean en la arena demoníaca (más chica) hasta que termine el tiempo o uno muera
    const H = HABILIDADES.arenaRonin;
    let cx = (p.x + e.x) / 2, cy = (p.y + e.y) / 2; const lim = CONFIG.RADIO_ARENA - H.radio - 10, dc = Math.hypot(cx, cy); if (dc > lim) { cx *= lim / dc; cy *= lim / dc; }
    const a = Math.atan2(e.y - p.y, e.x - p.x), vuelta = { [p.id]: { x: p.x, y: p.y }, [e.id]: { x: e.x, y: e.y } };
    for (const q of [p, e]) for (const k of CANALES) if (q.fx[k]) { const zz = q.fx[k].zona; if (zz) { zz.cancelado = true; zz.t = 0; } delete q.fx[k]; }
    delete e.fx.arrastre; delete p.fx.tironRonin; delete p.fx.lanzaLatigoRonin; p.kbx = p.kby = e.kbx = e.kby = 0;
    const z = { id: this.nextId++, kind: 'arenaRonin', x: cx, y: cy, r: H.radio, t: H.dur, total: H.dur, owner: p.id, rival: e.id,
      tick: (z) => { const a1 = this.players.get(p.id), b1 = this.players.get(e.id); if (!a1 || !b1 || !a1.alive || !b1.alive || a1.capaRonin !== z.id || b1.capaRonin !== z.id) z.t = 0; },
      fin: () => {
        for (const id of [p.id, e.id]) {
          const q = this.players.get(id); if (!q || q.capaRonin !== z.id) continue;
          q.capaRonin = 0; delete q.fx.arenaRonin; delete q.fx.arenaRoninRival;
          if (q.alive) { const v0 = vuelta[id]; q.x = v0.x; q.y = v0.y; this.clampWall(q); q.cargas = Math.min(q.cargas, cargasMax(q)); this.emit({ k: 'arenaRoninCierra', id, x: q.x | 0, y: q.y | 0 }); }
        }
      } };
    this.zones.push(z);
    this.emit({ k: 'arenaRoninSeVa', x: p.x | 0, y: p.y | 0 }); this.emit({ k: 'arenaRoninSeVa', x: e.x | 0, y: e.y | 0 });
    p.capaRonin = z.id; e.capaRonin = z.id;
    p.x = cx - Math.cos(a) * 70; p.y = cy - Math.sin(a) * 70; e.x = cx + Math.cos(a) * 70; e.y = cy + Math.sin(a) * 70; p.facing = a; e.facing = a + Math.PI;
    this.aplicarEfecto(p, 'arenaRonin', { t: H.dur + 0.1 }); this.aplicarEfecto(e, 'arenaRoninRival', { t: H.dur + 0.1 });
    p.cargas = H.cargasArena;
    this.emit({ k: 'arenaRoninAbre', id: p.id, x: cx | 0, y: cy | 0, r: H.radio });
  }
  snapRonin(p) {   // 101: estado (1 canal, 2 en su arena, 4 rival en la arena, 8 lanza el látigo, 16 arrastrado, 32 furia, 64 gesto, 128 en sus rayos, 256 lento del látigo); 102: avance del canal o del gesto; 103: ángulo de los rayos; 104: capa (0 = el mapa)
    const fx = p.fx || {};
    return [(fx.canalArenaRonin ? 1 : 0) | (fx.arenaRonin ? 2 : 0) | (fx.arenaRoninRival ? 4 : 0) | (fx.lanzaLatigoRonin ? 8 : 0) | (fx.tironRonin ? 16 : 0) | (this.esRonin(p) && p.alive && p.hp < p.st.vidaMax * PASIVAS.furiaRonin.umbral ? 32 : 0) | (fx.gestoRonin ? 64 : 0) | (fx.rayadoRonin ? 128 : 0) | (fx.lentos && fx.lentos.latigoRonin ? 256 : 0),
      fx.canalArenaRonin ? +Math.min(1, fx.canalArenaRonin.k).toFixed(2) : fx.gestoRonin ? +Math.min(1, 1 - fx.gestoRonin.t / HABILIDADES.puasRonin.gesto).toFixed(2) : fx.rayadoRonin ? +fx.rayadoRonin.k.toFixed(2) : 0, fx.canalArenaRonin ? +fx.canalArenaRonin.a.toFixed(2) : 0,
      p.capaRonin || 0];
  }
  capaRonin(id) { const q = this.players.get(id); return (q && q.capaRonin) || 0; }   // capa de un jugador (0 = el mapa; si no, el id de la arena demoníaca)
}
for (const k of Object.getOwnPropertyNames(RoninGame.prototype)) if (k !== 'constructor') Game.prototype[k] = RoninGame.prototype[k];
