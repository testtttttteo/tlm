// =====================================================================
//  LOLA — ANYA (Seba 14-12). Maga del hielo con capucha; congela a sus
//  enemigos. Su compañero es un Mini Yeti. Números (C) = propuestos por
//  Claude; el resto es de Seba.
// =====================================================================

Object.assign(HEROES, {
  anya: {
    casa: 'errantes',   // (C) Seba no dijo casa
    nombre: 'Anya', rol: 'Control · hielo', fondo: 'anya', arma: 'ninguna',
    desc: 'Maga del hielo. Corta con esquirlas, levanta picos de hielo y congela a quien se quede en su ventisca. La acompaña un Mini Yeti.',
    vida: 370, dano: 24, recarga: 1.2, ultiCarga: 300, velocidad: 145,   // Seba: misma vida que Maidas · (C) el resto (base; abajo pasan por el RITMO)
    ataque: { tipo: 'proyectil', proj: 'esquirlaBasicaAnya', vel: 500, alcance: 320, radio: 6 },
    habs: ['esquirlasAnya', 'hieloAnya', 'ventiscaAnya'],
    pasiva: 'yetiAnya',
  },
});

Object.assign(HABILIDADES, {
  // Seba: 3 esquirlas de hielo filoso (en abanico), 60 cada una. Marcan 3 s: si Anya le pega un básico al marcado, queda 20% más lento por 2 s y saltan 4 fragmentos de 25.
  esquirlasAnya: { nombre: 'Esquirlas de hielo', glifo: 'esquirlasAnya', cd: 8, cdFijo: true, n: 3, abre: 0.26, dano: 60, alcance: 380, vel: 560, marca: 3,   // (C) cd, apertura del abanico (±15°), alcance
    lento: 0.2, lentoDur: 2, fragmentos: 4, fragDano: 25, fragAlcance: 120,   // (C) los fragmentos salen del marcado hacia afuera y le pegan a los enemigos de al lado
    desc: () => { const h = HABILIDADES.esquirlasAnya; return `Disparas ${h.n} esquirlas de hielo en abanico a distancia ${DIST(h.alcance)}: ${h.dano} de daño cada una. Marcan al enemigo ${h.marca} s: si le pegas un ataque básico, queda ${Math.round(h.lento * 100)}% más lento por ${h.lentoDur} s y saltan ${h.fragmentos} fragmentos de hielo que hacen ${h.fragDano} de daño a los enemigos de al lado.`; } },
  // Seba: se apunta y se lanza (no se canaliza). Al segundo se levantan fragmentos de hielo: 50; crecen: 50; una tercera vez: 50 y aturde 1 s.
  hieloAnya: { nombre: 'Picos de hielo', glifo: 'hieloAnya', cd: 11, cdFijo: true, alcance: 300, radio: 80, espera: 0.625, entre: 0.78, queda: 0.8,   /* Seba (r3): el primer hielo sale 50% antes (1,25 → 0,625 s); las crecidas 25% más lentas (0,625 → 0,78 s) */   /* Seba (r2): crece 25% más lento (1 → 1,25 s; 0,5 → 0,625 s) y el hielo queda un momento en la zona */ dano: 50, aturde: 1,   // (C) cd, alcance, radio y 0,5 s entre crecidas
    desc: () => { const h = HABILIDADES.hieloAnya; return `Marcas una zona de radio ${RADIO(h.radio)} a distancia ${DIST(h.alcance)}. A los ${fmtN(h.espera)} s se levanta hielo y crece dos veces, una cada ${fmtN(h.entre)} s: ${h.dano} de daño cada vez, y la última aturde ${h.aturde} s.`; } },
  // Seba: zona apuntada, 6 s como máximo. Dentro: 2 cada 0,1 s y 40% más lento. Tras 1,5 s dentro: congelado (aturdido 1,5 s) y 4 cada 0,1 s. Se corta si aturden o silencian a Anya.
  ventiscaAnya: { nombre: 'Ventisca', glifo: 'ventiscaAnya', cd: 50, cdFijo: true, ulti: true, alcance: 320, radio: 120, dur: 6, cada: 0.1, dano: 2, danoCongelado: 4, lento: 0.4, congela: 1.5, aturde: 1.5,   // (C) cd, alcance y radio
    desc: () => { const h = HABILIDADES.ventiscaAnya; return `Canalizas quieta hasta ${h.dur} s una ventisca de radio ${RADIO(h.radio)} a distancia ${DIST(h.alcance)} (se corta si te aturden o silencian). Los enemigos dentro reciben ${h.dano * 10} de daño por segundo y van ${Math.round(h.lento * 100)}% más lentos. Quien pasa ${fmtN(h.congela)} s dentro queda congelado hasta que termine y recibe ${h.danoCongelado * 10} de daño por segundo.`; } },
});

Object.assign(PASIVAS, {
  // Seba: tras alcanzar 10 veces a enemigos con habilidades aparece un Mini Yeti (220 de vida, cuerpo a cuerpo). A su alrededor los enemigos van 25% más lento. Recibe 10% menos de daño de habilidades. Recarga 35 s.
  // Seba: dura hasta que lo maten; la cuenta y los 35 s empiezan cuando muere.
  yetiAnya: { nombre: 'Mini Yeti', glifo: 'yetiAnya', golpes: 10, vida: 200,   /* Seba (r2): 220 → 200 */ dano: 18, cada: 1, rango: 30, vel: 130, radio: 77, /* Seba (r3): −15% (90 → 77) */ lento: 0.25, reduce: 0.10, cd: 35, rastreo: 300,   // (C) daño, ritmo, rango, velocidad, radio del lento y rastreo
    desc: '' },
});

{ const P = PASIVAS.yetiAnya; P.desc = `Al alcanzar ${P.golpes} veces a enemigos con tus habilidades aparece un Mini Yeti (${P.vida} de vida) que pega cuerpo a cuerpo: ${P.dano} de daño. Los enemigos en su radio ${RADIO(P.radio)} van ${Math.round(P.lento * 100)}% más lentos. Recibe ${Math.round(P.reduce * 100)}% menos de daño de habilidades. Queda hasta que lo maten; después, ${P.cd} s de espera.`; }   // el texto se arma con los números (la ficha lo usa como texto)
CATEGORIAS.anya = 'zona';   // (C) Control de zonas

Object.assign(GUIAS, {
  esquirlasAnya: { tipo: 'linea', alcance: 380, ancho: 14 }, hieloAnya: { tipo: 'punto', alcance: 300, r: 80 }, ventiscaAnya: { tipo: 'punto', alcance: 320, r: 120 },
});

{
  const h = HEROES.anya;
  h.velocidad = Math.round(h.velocidad * RITMO.movimiento);
  h.recarga = Math.round((Math.round(h.recarga * RITMO.recarga * 100) / 100 + 0.2) * 100) / 100;
  h.ultiCarga = Math.round(h.ultiCarga * CONFIG.ULTI_REQUISITO);
}
UNIDADES.yetiAnya = { vel: 0 };   // lo mueve updateYetiAnya

class AnyaGame {   // métodos de Anya (se copian a Game.prototype)
  esAnya(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'anya'); }

  // Pasiva: cuenta los aciertos de habilidades (solo con el yeti fuera y sin recarga)
  aciertoAnya(own, e) {
    if (!e || e.esUnidad) return;
    const p = this.players.get(own), P = PASIVAS.yetiAnya;
    if (!p || !p.alive || !this.esAnya(p)) return;
    if (this.units.some(u => u.alive && u.kind === 'yetiAnya') || (p.yetiCdAnya || 0) > 0) return;   // Seba (r2): un solo yeti en la partida a la vez
    p.golpesAnya = (p.golpesAnya || 0) + 1; this.metaDirty = true;
    if (p.golpesAnya >= P.golpes) { p.golpesAnya = 0; this.sacaYetiAnya(p); }
  }
  yetiDeAnya(own) { return this.units.find(u => u.alive && u.kind === 'yetiAnya' && u.owner === own) || null; }
  sacaYetiAnya(p) {
    const P = PASIVAS.yetiAnya, a = p.facing || 0, c = { x: p.x + Math.cos(a) * 30, y: p.y + Math.sin(a) * 30 };
    this.clampWall(c);
    p.yetiIdAnya = this.nextId;
    this.units.push({ id: this.nextId++, kind: 'yetiAnya', owner: p.id, esUnidad: true, alive: true, x: c.x, y: c.y, hp: P.vida, maxHp: P.vida, cd: 0.5, t: 0, facing: a, fx: {}, kbx: 0, kby: 0, tipo: 0 });
    this.emit({ k: 'yetiAnyaSale', x: c.x | 0, y: c.y | 0 });
    this.emit({ k: 'txt', x: c.x | 0, y: c.y | 0, s: 'MINI YETI', id: p.id });
  }
  updateYetiAnya(u, dt) {
    const P = PASIVAS.yetiAnya, own = this.players.get(u.owner);
    u.t += dt; u.cd -= dt;
    this.tickEfectos(u, dt);
    if (!u.alive) return;
    // Lento alrededor del yeti (no se acumula con otro yeti)
    for (const e of this.jugadoresEnemigos(u.owner)) {
      if (!e.alive || (e.capaRonin || 0) || Math.hypot(e.x - u.x, e.y - u.y) > P.radio + CONFIG.RADIO_JUGADOR) continue;
      this.aplicarEfecto(e, 'slow', { t: 0.15, mult: 1 - P.lento, k: 'yetiAnya' });
    }
    if (u.fx.aturdido || u.fx.empujeAldor) { u.tipo = 0; return; }
    const obj = this.nearestEnemy(u, P.rastreo);
    let tx, ty, parar;
    if (obj) { tx = obj.x; ty = obj.y; parar = P.rango; }
    else if (own && own.alive) { tx = own.x; ty = own.y; parar = 50; }
    const slow = u.fx.slow ? u.fx.slow.mult : 1;
    let mueve = false;
    if (tx !== undefined) {
      const dx = tx - u.x, dy = ty - u.y, dd = Math.hypot(dx, dy);
      if (dd > parar) { u.x += dx / dd * P.vel * RITMO.movimiento * slow * dt; u.y += dy / dd * P.vel * RITMO.movimiento * slow * dt; mueve = true; }
      if (Math.abs(dx) > 2) u.facing = dx > 0 ? 0 : Math.PI;
    }
    u.x += (u.kbx || 0) * dt; u.y += (u.kby || 0) * dt;
    const dec = Math.exp(-7 * dt); u.kbx *= dec; u.kby *= dec;
    this.clampWall(u); this.chocarMuros(u, u.owner); this.chocarRocas(u, 12);
    let pega = false;
    if (obj && u.cd <= 0 && dist(obj, u) <= P.rango + CONFIG.RADIO_JUGADOR) {   // zarpazo
      u.cd = P.cada; pega = true;
      this.damage(obj, P.dano, u, { tipo: 'fis', desde: u });
      this.emit({ k: 'zarpazoYeti', x: obj.x | 0, y: obj.y | 0, id: u.id });
    }
    u.tipo = (mueve ? 1 : 0) | (u.cd > P.cada - 0.25 ? 2 : 0) | (pega ? 2 : 0);
  }
  muereYetiAnya(u) {   // empieza la recarga de 35 s
    const p = this.players.get(u.owner);
    if (p) { p.yetiCdAnya = PASIVAS.yetiAnya.cd; p.golpesAnya = 0; this.metaDirty = true; }
  }
  tickAnya(p, dt) {
    if (p.yetiIdAnya && !this.yetiDeAnya(p.id)) { p.yetiIdAnya = null; this.muereYetiAnya({ owner: p.id }); }   // el yeti murió: empieza la recarga
    if (p.yetiCdAnya > 0) { p.yetiCdAnya = Math.max(0, p.yetiCdAnya - dt); if (!p.yetiCdAnya) this.metaDirty = true; }
  }

  // Gancho en damage(): yeti con 10% menos de daño de habilidades; básico de Anya sobre el marcado
  danoAnya(target, amt, src, o) {
    if (target.esUnidad && target.kind === 'yetiAnya' && !o.basico) amt *= 1 - PASIVAS.yetiAnya.reduce;
    if (o.basico && src && !src.esUnidad && this.esAnya(src) && target.fx && target.fx.marcaAnya && target.fx.marcaAnya.owner === src.id && this.teamOf(target.id) !== this.teamOf(src.id)) {
      const h = HABILIDADES.esquirlasAnya;
      delete target.fx.marcaAnya;
      this.aplicarEfecto(target, 'slow', { t: h.lentoDur, mult: 1 - h.lento, k: 'marcaAnya' });
      this.emit({ k: 'rompeMarcaAnya', x: target.x | 0, y: target.y | 0, id: target.id });
      const a0 = Math.random() * TAU;
      for (let i = 0; i < h.fragmentos; i++) {   // saltan del marcado hacia afuera
        const a = a0 + i * TAU / h.fragmentos;
        this.spawnProj({ x: target.x, y: target.y, esUnidad: true, owner: src.id, id: src.id }, a, { vel: 420, alcance: h.fragAlcance, radio: 5, dmg: h.fragDano, tipo: 'mag', spr: 'fragmentoAnya', sinEmpuje: true });
        const pr = this.projectiles[this.projectiles.length - 1]; pr.x = target.x + Math.cos(a) * (CONFIG.RADIO_JUGADOR + 8); pr.y = target.y + Math.sin(a) * (CONFIG.RADIO_JUGADOR + 8);
      }
    }
    return amt;
  }

  // ---- Hab 1: Esquirlas de hielo
  esquirlasAnya(p, h) {
    const a = this._apunte ? this._apunte.a : (p.facing || 0);
    p.facing = a;
    for (let i = 0; i < h.n; i++) {
      const ai = a + (i - (h.n - 1) / 2) * h.abre;
      this.spawnProj(p, ai, { vel: h.vel, alcance: h.alcance, radio: 7, dmg: h.dano, tipo: 'mag', spr: 'esquirlaAnya', efecto: 'esquirlaAnya' });
    }
    this.emit({ k: 'lanzaAnya', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
  }
  impactoEsquirlaAnya(pr, hit, owner) {
    if (!hit) return;
    const h = HABILIDADES.esquirlasAnya;
    this.damage(hit, pr.dmg, owner, { tipo: 'mag', desde: pr });
    if (!hit.alive || hit.esUnidad) return;
    hit.fx.marcaAnya = { t: h.marca, owner: pr.owner };
    this.aciertoAnya(pr.owner, hit);
  }

  // ---- Hab 2: Picos de hielo (se apunta; Anya queda libre)
  hieloAnya(p, h) {
    let c = { x: p.x, y: p.y };
    if (this._apunte) { const d = this.distApunte(h.alcance); c = { x: p.x + Math.cos(this._apunte.a) * d, y: p.y + Math.sin(this._apunte.a) * d }; }
    else { const t = this.target(p, h.alcance); if (t) c = { x: t.x, y: t.y }; }
    this.clampWall(c);
    const own = p.id, tot = h.espera + h.entre * 2 + h.queda;
    this.zones.push({ id: this.nextId++, kind: 'hieloAnya', x: c.x, y: c.y, r: h.radio, t: tot, total: tot, owner: own, w: 0,
      tick: (z) => {
        const el = z.total - z.t, ola = el >= h.espera + h.entre * 2 ? 3 : el >= h.espera + h.entre ? 2 : el >= h.espera ? 1 : 0;
        if (ola <= z.w) return;
        z.w = ola; this.metaDirty = true;
        const q = this.players.get(own);
        for (const e of this.enemigos(own)) {
          if (!e.alive || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || (e.capaRonin || 0) || Math.hypot(e.x - z.x, e.y - z.y) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          this.damage(e, h.dano, q || null, { tipo: 'mag', desde: z });
          if (e.alive && ola === 3) { this.aplicarEfecto(e, 'aturdido', { t: h.aturde }); if (!e.esUnidad) this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'ATURDIDO', id: e.id }); }
          this.aciertoAnya(own, e);
        }
        this.emit({ k: 'hieloAnyaCrece', x: z.x | 0, y: z.y | 0, n: ola });
      } });
    this.emit({ k: 'lanzaAnya', id: own, x: p.x | 0, y: p.y | 0, a: +Math.atan2(c.y - p.y, c.x - p.x).toFixed(2) });
  }

  // ---- Ulti: Ventisca
  ventiscaAnya(p, h) {
    let c = { x: p.x, y: p.y };
    if (this._apunte) { const d = this.distApunte(h.alcance); c = { x: p.x + Math.cos(this._apunte.a) * d, y: p.y + Math.sin(this._apunte.a) * d }; }
    else { const t = this.target(p, h.alcance); if (t) c = { x: t.x, y: t.y }; }
    this.clampWall(c);
    const own = p.id, dentro = new Map(), congelados = new Set(), contados = new Set();
    let acum = 0;
    const z0 = { id: this.nextId++, kind: 'ventiscaAnya', x: c.x, y: c.y, r: h.radio, t: h.dur, total: h.dur, owner: own,
      tick: (z, dt) => {
        dt = dt || 1 / 30;
        const q = this.players.get(own);
        if (!q || !q.alive || q.fx.aturdido || q.fx.silence || !q.fx.ventiscaAnya) { z.t = 0; if (q && q.fx) delete q.fx.ventiscaAnya; this.emit({ k: 'ventiscaAnyaCorta', x: z.x | 0, y: z.y | 0 }); return; }   // Seba: se corta con aturdimiento o silencio
        const R = h.radio + CONFIG.RADIO_JUGADOR;
        for (const e of this.jugadoresEnemigos(own)) {
          if (!e.alive || (e.capaRonin || 0) || Math.hypot(e.x - z.x, e.y - z.y) > R) continue;
          this.aplicarEfecto(e, 'slow', { t: 0.15, mult: 1 - h.lento, k: 'ventiscaAnya' });
          if (!contados.has(e.id)) { contados.add(e.id); this.aciertoAnya(own, e); }
          const t = (dentro.get(e.id) || 0) + dt; dentro.set(e.id, t);
          if (t >= h.congela && !congelados.has(e.id)) {
            congelados.add(e.id);
            this.aplicarEfecto(e, 'aturdido', { t: z.t + 0.1, anyaZ: z.id });   // Seba (r2): congelado hasta que termine la canalización
            e.fx.congeladoAnya = { t: z.t + 0.1, z: z.id };
            this.emit({ k: 'congelaAnya', x: e.x | 0, y: e.y | 0, id: e.id });
          }
        }
        acum += dt;
        while (acum >= h.cada) {
          acum -= h.cada;
          for (const e of this.enemigos(own)) {
            if (!e.alive || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || (e.capaRonin || 0) || Math.hypot(e.x - z.x, e.y - z.y) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
            this.damage(e, congelados.has(e.id) ? h.danoCongelado : h.dano, q, { tipo: 'mag', desde: z, ulti: true, tick: true });
          }
        }
      },
      fin: () => {
        const q = this.players.get(own); if (q && q.fx) delete q.fx.ventiscaAnya;
        for (const id of congelados) {   // termina la canalización: se descongelan
          const e = this.players.get(id); if (!e || !e.fx) continue;
          if (e.fx.aturdido && e.fx.aturdido.anyaZ === z0.id) delete e.fx.aturdido;
          if (e.fx.congeladoAnya && e.fx.congeladoAnya.z === z0.id) { delete e.fx.congeladoAnya; this.emit({ k: 'descongelaAnya', x: e.x | 0, y: e.y | 0, id: e.id }); }
        }
      } };
    this.zones.push(z0);
    this.aplicarEfecto(p, 'ventiscaAnya', { t: h.dur, zona: z0 });   // Seba (r2): canaliza quieta (se corta con aturdimiento o silencio)
    this.emit({ k: 'lanzaAnya', id: own, x: p.x | 0, y: p.y | 0, a: +Math.atan2(c.y - p.y, c.x - p.x).toFixed(2) });
  }

  // Snapshot (índice 105): 1 marcado por Anya · 2 congelado · 4·n aciertos para el yeti (0–10) · 64 yeti en recarga · 128 canalizando la ventisca · 256·s recarga del yeti
  snapAnya(p) {
    const fx = p.fx || {};
    let v = (fx.marcaAnya ? 1 : 0) | (fx.congeladoAnya ? 2 : 0) | (fx.ventiscaAnya ? 128 : 0);
    if (this.esAnya(p)) v |= (Math.min(15, p.golpesAnya || 0) << 2) | ((p.yetiCdAnya || 0) > 0 ? 64 : 0) | (Math.min(63, Math.ceil(p.yetiCdAnya || 0)) << 8);   // 256·s de recarga del yeti
    return v;
  }
}
for (const k of Object.getOwnPropertyNames(AnyaGame.prototype)) if (k !== 'constructor') Game.prototype[k] = AnyaGame.prototype[k];
