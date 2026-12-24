// =====================================================================
//  LOLA — HENRIK (Seba 13-12). Humano con brazo robótico; su electricidad
//  es AMARILLA (nunca azul). Control de zonas. Números (C) = propuestos
//  por Claude; el resto es de Seba.
// =====================================================================

Object.assign(HEROES, {
  henrik: {
    casa: 'aliados',   // (C) Seba no dijo casa
    nombre: 'Henrik', rol: 'Control · inventor', fondo: 'henrik', arma: 'ninguna',
    desc: 'Inventor con un brazo robótico que dispara rayos amarillos. Manda a Butler, su robot ayudante, planta drones que encadenan a sus rivales y se envuelve en una tormenta eléctrica.',
    vida: 375, dano: 25,   /* Seba (r5): vida 380 → 375; (r8) daño 26 → 25 */ recarga: 1.2, ultiCarga: 300, velocidad: 150,   // Seba: vida 380, rango medio · (C) el resto (base; abajo pasan por el RITMO)
    ataque: { tipo: 'proyectil', proj: 'rayoHenrik', vel: 520, alcance: 320, radio: 6 },
    habs: ['butlerHenrik', 'dronHenrik', 'tormentaHenrik'],
    pasiva: 'portalesHenrik',
  },
});

Object.assign(HABILIDADES, {
  // Seba: Butler — 150 de vida, básico de 16 a rango corto, dura 6,5 s o hasta ser destruido. Cada 1 s un rayo a un enemigo cercano: 10 y −20% de velocidad por 2 s.
  // Seba: se mueve solo y rastrea enemigos visibles en su radio (si por algo ve a un invisible, también lo ataca).
  butlerHenrik: { nombre: 'Butler', glifo: 'butlerHenrik', cd: 12, cdFijo: true, vida: 150, dano: 16, cada: 1, alcance: 150, dur: 6.5, rayo: 10, rayoCada: 1, rayoRadio: 160, lento: 0.2, lentoDur: 2, rastreo: 320, vel: 120,   // (C) cd, cadencia, alcances, rastreo y velocidad
    desc: () => { const h = HABILIDADES.butlerHenrik; return `Invocas a Butler, tu robot ayudante (${h.vida} de vida, ${fmtN(h.dur)} s). Persigue a los enemigos cercanos y les dispara (${h.dano} de daño); cada ${h.rayoCada} s le tira un rayo a uno: ${h.rayo} de daño y ${Math.round(h.lento * 100)}% más lento por ${h.lentoDur} s.`; } },
  // Seba: planta un dron que se arma en 0,75 s. Los enemigos en su radio al armarse quedan conectados por un cable: reciben 10% más de daño de todo.
  // Si salen del radio: 40 de daño y aturdidos 1,25 s.
  dronHenrik: { nombre: 'Dron de anclaje', glifo: 'dronHenrik', cd: 10, cdFijo: true, alcance: 240, arma: 0.75, radio: 140, dur: 5, amp: 0.10, dano: 40, aturde: 1.25,   // (C) cd, alcance, radio y duración
    desc: () => { const h = HABILIDADES.dronHenrik; return `Plantas un dron a distancia ${DIST(h.alcance)} que se arma en ${fmtN(h.arma)} s. Los enemigos en su radio ${RADIO(h.radio)} quedan conectados con un cable por ${h.dur} s y reciben ${Math.round(h.amp * 100)}% más de daño. Si salen del radio: ${h.dano} de daño y aturdidos ${fmtN(h.aturde)} s.`; } },
  // Seba: tormenta de rayos alrededor de Henrik (5,5 s desde la r3). Crece cada segundo (radio 60 → 165). Daño cada 0,1 s: 2,5 y +1,5 por segundo.
  // Velocidad: +5% y +5% más por cada segundo.
  tormentaHenrik: { nombre: 'Tormenta', glifo: 'tormentaHenrik', cd: 60, cdFijo: true, ulti: true, dur: 5.5,   /* Seba (13-12, r3): 4,5 → 5,5 s */ r0: 60, r1: 165, dano0: 2.5, danoMas: 1.5, cada: 0.1, vel0: 0.05, velMas: 0.05,
    desc: () => { const h = HABILIDADES.tormentaHenrik; return `Te rodeas de una tormenta eléctrica por ${fmtN(h.dur)} s que crece cada segundo hasta un radio ${RADIO(h.r1)}. Cada ${fmtN(h.cada)} s hace ${fmtN(h.dano0)} de daño a los enemigos dentro (+${fmtN(h.danoMas)} por segundo) y te da ${Math.round(h.vel0 * 100)}% de velocidad (+${Math.round(h.velMas * 100)}% por segundo).`; } },
});

Object.assign(PASIVAS, {
  // Seba: una vez por partida, 2 portales donde quieras (a 490 como máximo entre ellos). Solo sus aliados los usan. Igual que los del Santuario.
  portalesHenrik: { nombre: 'Portales', glifo: 'portalHenrik', alcance: 300, max: 490, r: 40, espera: 1.25, cd: 8,   /* Seba (r6): espera después de cada viaje; (r7) 2 → 4 s; (r8) 4 → 8 s */   // (C) alcance desde Henrik al ponerlos
    desc: `Botón 4 (una vez por partida): pones 2 portales, a distancia ${DIST(490)} como máximo entre sí. Tus aliados se quedan ${fmtN(1.25)} s en uno y aparecen todos juntos en el otro. Después de cada viaje, 8 s sin funcionar.` },
});

CATEGORIAS.henrik = 'zona';   // Seba: Control de zonas

Object.assign(GUIAS, {
  butlerHenrik: { tipo: 'punto', alcance: 80, r: 20 }, dronHenrik: { tipo: 'punto', alcance: 240, r: 140 }, tormentaHenrik: { tipo: 'propio', r: 165 },
  portalHenrik: { tipo: 'punto', alcance: 300, r: 26 },
});

// Igual que Bastios: se carga después de config.js, así que se le aplica el RITMO global aquí (sus habilidades tienen recarga fija)
{
  const h = HEROES.henrik;
  h.velocidad = Math.round(h.velocidad * RITMO.movimiento);
  h.recarga = Math.round((Math.round(h.recarga * RITMO.recarga * 100) / 100 + 0.2) * 100) / 100;
  h.ultiCarga = Math.round(h.ultiCarga * CONFIG.ULTI_REQUISITO);
}
UNIDADES.butlerHenrik = { vel: 0 };   // lo mueve updateButlerHenrik
UNIDADES.dronHenrik = { vel: 0, invulnerable: true };

class HenrikGame {   // métodos de Henrik (se copian a Game.prototype)
  esHenrik(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'henrik'); }

  // ---- Hab 1: Butler
  butlerHenrik(p, h) {
    for (const u of this.units) if (u.alive && u.kind === 'butlerHenrik' && u.owner === p.id) { u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0 }); }   // uno a la vez
    const a = this._apunte ? this._apunte.a : (p.facing || 0), c = { x: p.x + Math.cos(a) * 36, y: p.y + Math.sin(a) * 36 };
    this.clampWall(c);
    this.units.push({ id: this.nextId++, kind: 'butlerHenrik', owner: p.id, esUnidad: true, alive: true, x: c.x, y: c.y, hp: h.vida, maxHp: h.vida, cd: 0.4, rayoCd: 0.5, t: 0, dur: h.dur, facing: a, fx: {}, kbx: 0, kby: 0, tipo: 0 });
    this.emit({ k: 'butlerHenrikSale', x: c.x | 0, y: c.y | 0 });
  }
  updateButlerHenrik(u, dt) {
    const h = HABILIDADES.butlerHenrik, own = this.players.get(u.owner);
    u.t += dt; u.cd -= dt; u.rayoCd -= dt;
    this.tickEfectos(u, dt);
    if (!u.alive) return;
    if (u.t >= u.dur) { u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0 }); return; }
    if (u.fx.aturdido || u.fx.empujeAldor) return;
    // Rastrea al enemigo visible más cercano dentro de su radio (nearestEnemy ya salta invisibles salvo que estén expuestos); si no hay, vuelve con Henrik
    const obj = this.nearestEnemy(u, h.rastreo);
    let tx, ty, parar;
    if (obj) { tx = obj.x; ty = obj.y; parar = h.alcance - 30; }
    else if (own && own.alive) { tx = own.x; ty = own.y; parar = 60; }
    const slow = u.fx.slow ? u.fx.slow.mult : 1;
    if (tx !== undefined) {
      const dx = tx - u.x, dy = ty - u.y, dd = Math.hypot(dx, dy);
      if (dd > parar) { u.x += dx / dd * h.vel * RITMO.movimiento * slow * dt; u.y += dy / dd * h.vel * RITMO.movimiento * slow * dt; }
      if (Math.abs(dx) > 2) u.facing = dx > 0 ? 0 : Math.PI;
    }
    u.x += (u.kbx || 0) * dt; u.y += (u.kby || 0) * dt;
    const dec = Math.exp(-7 * dt); u.kbx *= dec; u.kby *= dec;
    this.clampWall(u); this.chocarMuros(u, u.owner); this.chocarRocas(u, 12);
    // Básico: chispa a rango corto
    if (obj && u.cd <= 0 && dist(obj, u) <= h.alcance + CONFIG.RADIO_JUGADOR) {
      u.cd = h.cada;
      this.spawnProj(u, Math.atan2(obj.y - u.y, obj.x - u.x), { vel: 420, alcance: h.alcance + 20, radio: 5, dmg: h.dano, tipo: 'mag', spr: 'chispaButler', sinEmpuje: true });
    }
    // Rayo cada 1 s a un enemigo cercano (héroe o invocación): 10 y lento
    if (u.rayoCd <= 0) {
      const e = this.nearestEnemy(u, h.rayoRadio);
      if (e) {
        u.rayoCd = h.rayoCada;
        this.emit({ k: 'rayoHenrik', x1: u.x | 0, y1: (u.y - 14) | 0, x2: e.x | 0, y2: (e.y - 8) | 0 });
        this.damage(e, h.rayo, u, { tipo: 'mag', desde: u });
        if (e.alive) this.aplicarEfecto(e, 'slow', { t: h.lentoDur, mult: 1 - h.lento, k: 'rayoButler' });
      } else u.rayoCd = 0.1;
    }
  }

  // ---- Hab 2: Dron de anclaje
  dronHenrik(p, h) {
    let c = { x: p.x, y: p.y };
    if (this._apunte) { const d = this.distApunte(h.alcance); c = { x: p.x + Math.cos(this._apunte.a) * d, y: p.y + Math.sin(this._apunte.a) * d }; }
    else { const t = this.target(p, h.alcance); if (t) c = { x: t.x, y: t.y }; }
    this.clampWall(c);
    const own = p.id, o0 = { x: p.x, y: p.y - 6 }, u = { id: this.nextId++, kind: 'dronHenrik', owner: own, esUnidad: true, alive: true, sinCuerpo: true, x: o0.x, y: o0.y, hp: 1, maxHp: 0, cd: 0, t: 0, dur: 0, facing: 0, fx: {}, tipo: 0 };
    this.units.push(u);
    const conectados = new Set();
    this.zones.push({ id: this.nextId++, kind: 'dronHenrik', x: c.x, y: c.y, r: h.radio, t: h.arma + h.dur, total: h.arma + h.dur, owner: own, armado: false,
      tick: (z) => {
        if (!z.armado) { const k = Math.min(1, (z.total - z.t) / h.arma), e = 1 - (1 - k) * (1 - k); u.x = o0.x + (c.x - o0.x) * e; u.y = o0.y + (c.y - o0.y) * e; }   // Seba (r3): vuela desde Henrik hasta su lugar
        if (!z.armado && z.total - z.t >= h.arma) {
          u.x = c.x; u.y = c.y;   // se arma: conecta a los enemigos dentro
          z.armado = true; u.tipo = 1;
          for (const e of this.jugadoresEnemigos(own)) {
            if (!e.alive || (e.capaRonin || 0) || Math.hypot(e.x - c.x, e.y - c.y) > h.radio) continue;
            conectados.add(e.id); this.aplicarEfecto(e, 'cableHenrik', { t: z.t + 0.1, dron: u.id, x: c.x, y: c.y });
          }
          this.emit({ k: 'dronHenrikArma', x: c.x | 0, y: c.y | 0, r: h.radio, n: conectados.size });
        }
        if (!z.armado) return;
        for (const id of [...conectados]) {
          const e = this.players.get(id);
          if (!e || !e.alive || !e.fx.cableHenrik || e.fx.cableHenrik.dron !== u.id) { conectados.delete(id); continue; }
          if (Math.hypot(e.x - c.x, e.y - c.y) <= h.radio) continue;
          conectados.delete(id); delete e.fx.cableHenrik;   // salió del radio: el cable se corta y lo castiga
          const q = this.players.get(own);
          this.emit({ k: 'cableHenrikCorta', x1: c.x | 0, y1: c.y | 0, x2: e.x | 0, y2: e.y | 0 });
          this.damage(e, h.dano, q || u, { tipo: 'mag', desde: u });
          if (e.alive) { this.aplicarEfecto(e, 'aturdido', { t: h.aturde }); this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'ATURDIDO', id: e.id }); }
        }
      },
      fin: () => {
        u.alive = false;
        for (const id of conectados) { const e = this.players.get(id); if (e && e.fx.cableHenrik && e.fx.cableHenrik.dron === u.id) delete e.fx.cableHenrik; }
        this.emit({ k: 'poof', x: c.x | 0, y: c.y | 0 });
      } });
    this.emit({ k: 'dronHenrikSale', x: o0.x | 0, y: o0.y | 0 });
  }

  // ---- Ulti: Tormenta
  tormentaHenrik(p, h) {
    const own = p.id;
    this.aplicarEfecto(p, 'tormentaHenrik', { t: h.dur, vel: h.vel0, ini: this.combatTime });
    let acum = 0;
    const ENC = 0.6;   // Seba (r6): al terminar se achica de forma fluida y continua, sin efecto (sin daño ni velocidad)
    let rFin = h.r0;
    this.zones.push({ id: this.nextId++, kind: 'tormentaHenrik', x: p.x, y: p.y, r: h.r0, t: h.dur + ENC, total: h.dur + ENC, owner: own,
      tick: (z, dt) => {
        dt = dt || 1 / 30;
        const q = this.players.get(own);
        if (!q || !q.alive) { z.t = 0; return; }
        const el = z.total - z.t;
        if (el >= h.dur) { z.x = q.x; z.y = q.y; z.r = Math.max(0, rFin * (1 - (el - h.dur) / ENC)); z.encoge = 1; if (q.fx) delete q.fx.tormentaHenrik; return; }
        const S = Math.floor(h.dur), s = Math.min(S, Math.floor(z.total - z.t));   // segundos completos
        z.x = q.x; z.y = q.y; z.r = h.r0 + (h.r1 - h.r0) * s / S; rFin = z.r;   // crece cada segundo: 60 → 165
        if (q.fx.tormentaHenrik) q.fx.tormentaHenrik.vel = h.vel0 + h.velMas * s;   // +5% y +5% por segundo
        acum += dt;
        while (acum >= h.cada) {
          acum -= h.cada;
          const d = h.dano0 + h.danoMas * s;
          for (const e of this.enemigos(own)) {
            if (!e.alive || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || Math.hypot(e.x - z.x, e.y - z.y) > z.r + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
            this.damage(e, d, q, { tipo: 'mag', desde: z, ulti: true, tick: true });
          }
        }
      },
      fin: () => { const q = this.players.get(own); if (q && q.fx) delete q.fx.tormentaHenrik; } });
    this.emit({ k: 'tormentaHenrikIni', id: own, x: p.x | 0, y: p.y | 0 });
  }

  // ---- Botón 4: Portales (una vez por partida, 2 cargas)
  portalHenrik(p, ap) {
    const P = PASIVAS.portalesHenrik;
    if (!p.alive || p.fx.aturdido || (p.capaRonin || 0)) return;
    if (!p.portalesH) p.portalesH = { quedan: 2, pts: [] };
    const st = p.portalesH;
    if (st.quedan <= 0) return;
    let c = { x: p.x, y: p.y };
    if (ap && Number.isFinite(ap.a)) { const d = Number.isFinite(ap.d) ? Math.max(0, Math.min(P.alcance, ap.d < 0 ? -ap.d * P.alcance : ap.d)) : P.alcance; c = { x: p.x + Math.cos(ap.a) * d, y: p.y + Math.sin(ap.a) * d }; }
    if (st.pts.length === 1) {   // el segundo: a 490 como máximo del primero
      const a = st.pts[0], dd = Math.hypot(c.x - a.x, c.y - a.y);
      if (dd > P.max) { c.x = a.x + (c.x - a.x) / dd * P.max; c.y = a.y + (c.y - a.y) / dd * P.max; }
    }
    this.clampWall(c);
    st.pts.push({ x: c.x, y: c.y }); st.quedan--;
    this.emit({ k: 'ring', x: c.x, y: c.y, r: 34, c: 'oro' });
    if (st.pts.length === 2) {
      if (!this.portalesH) this.portalesH = [];
      this.portalesH.push({ owner: p.id, eq: this.teamOf(p.id), p: st.pts.map(q => [q.x, q.y]), on: 0, prog: 0 });
      this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'PORTALES LISTOS', id: p.id });
    }
    this.metaDirty = true;
  }
  updatePortalesHenrik(dt) {   // Seba (r6): cada portal lleva su propio tiempo; al cumplirse viajan juntos todos los aliados que estén encima, y el par queda 2 s sin funcionar
    const L = this.portalesH;
    if (!L || !L.length) return;
    const P = PASIVAS.portalesHenrik;
    for (const pt of L) {
      if (!pt.tt) pt.tt = [0, 0];
      pt.cd = Math.max(0, (pt.cd || 0) - dt);
      const encima = [[], []];
      for (const p of this.players.values()) {
        if (!p.alive || (p.capaRonin || 0) || this.teamOf(p.id) !== pt.eq) continue;
        const i = pt.p.findIndex(([x, y]) => Math.hypot(p.x - x, p.y - y) <= P.r);
        if (i < 0) { if (p.hEn === pt) { p.hEn = null; p.hSalio = true; } continue; }
        p.hEn = pt;
        if (p.hSalio === false) continue;   // recién llegado: primero tiene que salir
        encima[i].push(p);
      }
      for (let i = 0; i < 2; i++) pt.tt[i] = encima[i].length && !pt.cd ? pt.tt[i] + dt : 0;
      const i = pt.tt[0] >= pt.tt[1] ? 0 : 1;
      pt.on = encima[0].length + encima[1].length > 0 && !pt.cd ? 1 : 0; pt.prog = Math.min(1, pt.tt[i] / P.espera);
      if (pt.tt[i] >= P.espera) {
        const [ox, oy] = pt.p[i], [dx, dy] = pt.p[1 - i];
        this.emit({ k: 'ring', x: ox, y: oy, r: 34, c: 'oro' });
        for (const p of encima[i]) { p.x = dx + (p.x - ox); p.y = dy + (p.y - oy); p.hSalio = false; p.hEn = pt; }
        this.emit({ k: 'ring', x: dx, y: dy, r: 34, c: 'oro' });
        pt.tt = [0, 0]; pt.cd = P.cd; pt.on = 0; pt.prog = 0;
      }
    }
  }
  snapPortalesHenrik() {
    const L = (this.portalesH || []).map(pt => [pt.p[0][0] | 0, pt.p[0][1] | 0, pt.p[1][0] | 0, pt.p[1][1] | 0, pt.eq, pt.on, +pt.prog.toFixed(2), 0, +(pt.cd || 0).toFixed(1)]);
    for (const p of this.players.values()) if (p.portalesH && p.portalesH.pts.length === 1) { const a = p.portalesH.pts[0]; L.push([a.x | 0, a.y | 0, null, null, this.teamOf(p.id), 0, 0, 1]); }   // Seba (r3): el primero, solo la base
    return L.length ? L : null;
  }

  // Snapshot (índice 106): 1 conectado a un dron · 2 tormenta · 4·n portales que le quedan (0–2) · 16·segundos de tormenta (0–4)
  snapHenrik(p) {
    const fx = p.fx || {};
    let v = (fx.cableHenrik ? 1 : 0) | (fx.tormentaHenrik ? 2 : 0);
    if (this.esHenrik(p)) {
      v |= (p.portalesH ? p.portalesH.quedan : 2) << 2;
      if (fx.tormentaHenrik) v |= Math.min(7, Math.floor(this.combatTime - fx.tormentaHenrik.ini)) << 4;
    }
    return v;
  }
}
for (const k of Object.getOwnPropertyNames(HenrikGame.prototype)) if (k !== 'constructor') Game.prototype[k] = HenrikGame.prototype[k];
