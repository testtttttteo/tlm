// =====================================================================
//  LOLA — PARTS (Seba 20-12). Tanque hecho de partes de distintas cosas.
//  Dos escudos (básicos / habilidades) que estallan al romperse, gancho
//  que lo arrastra, lengüetazo que engulle a un héroe y, al morir, se
//  desarma en 5 partes que intentan volver a juntarse.
//  Números (C) = propuestos por Claude; el resto es de Seba.
// =====================================================================

Object.assign(HEROES, {
  parts: {
    casa: 'renegados',   // Seba
    nombre: 'Parts', rol: 'Tanque · partes cosidas', fondo: 'parts', arma: 'ninguna',
    desc: 'Un tanque cosido con partes de todo tipo. Se cubre con dos escudos que estallan al romperse, se arrastra con su gancho y se traga a un héroe para curarlo o exprimirlo.',
    vida: 420, dano: 32, recarga: 1.5, ultiCarga: 320, velocidad: 150,   // Seba: vida 420 · (C) daño, recarga, ulti y velocidad (base; abajo pasan por el RITMO)
    ataque: { tipo: 'melee', rango: 58, arco: 120 },   // (C) puñetazo pesado
    habs: ['escudosParts', 'ganchoParts', 'lenguaParts'],
    pasiva: 'partesParts',
  },
});

Object.assign(HABILIDADES, {
  // Seba: canaliza 0,25 s; 2 escudos de 75 (uno contra básicos e invocaciones, otro contra habilidades). Si en 5 s pierde uno por daño,
  // estalla: 75 de daño alrededor. Seba (20-12): uno por cada escudo roto (máx. 2).
  escudosParts: { nombre: 'Doble remiendo', glifo: 'escudosParts', cd: 12, cdFijo: true, canal: 0.25, escudo: 75, dur: 5, radio: 95, dano: 75,   // (C) cd y radio
    desc: () => { const h = HABILIDADES.escudosParts; return `Canalizas ${fmtN(h.canal)} s y te cubres con 2 escudos de ${h.escudo} por ${h.dur} s: uno frena básicos e invocaciones y el otro, habilidades. Cada escudo que te rompen estalla: ${h.dano} de daño alrededor (radio ${RADIO(h.radio)}).`; } },
  // Seba: gancho hacia un enemigo, aliado, roca o árbol; Parts se arrastra hasta ahí. 45 de daño y 20% más lento 2 s a los enemigos (el enganchado y los que atraviesa).
  ganchoParts: { nombre: 'Gancho', glifo: 'ganchoParts', cd: 10, cdFijo: true, alcance: 330, vel: 900, tira: 620, dano: 45, lento: 0.2, lentoDur: 2, aturde: 0.75, radio: 100,   // Seba (22-12): al llegar aturde 0,75 s alrededor; radio (C)   // (C) cd, alcance y velocidades
    desc: () => { const h = HABILIDADES.ganchoParts; return `Lanzas un gancho a distancia ${DIST(h.alcance)}. Si engancha a un héroe, una invocación, una roca o un árbol, te arrastras hasta ahí. Los enemigos enganchados o que atraviesas reciben ${h.dano} de daño y van ${Math.round(h.lento * 100)}% más lento por ${h.lentoDur} s. Al llegar, aturdes ${fmtN(h.aturde)} s a los enemigos en un radio ${RADIO(h.radio)}.`; } },
  // Seba: lengüetazo; al primer héroe (enemigo o aliado) lo engulle 4,5 s. Aliado: +15/s. Enemigo: −15/s y Parts se cura lo mismo.
  // Volver a apretar lo escupe. Al escupir: 100 en un radio chico donde cae y 100 al enemigo escupido, 20% más lento 2 s. Antes de 2,5 s: 60 y 10%.
  lenguaParts: { nombre: 'Engullir', glifo: 'lenguaParts', cd: 50, cdFijo: true, ulti: true, alcance: 250, vel: 900, dur: 4.5, cura: 15, drena: 15,   // (C) cd, alcance y velocidad
    escupe: 100, radio: 60, lento: 0.2, lentoDur: 2, temprano: 2.5, escupeT: 60, lentoT: 0.1, lejos: 70,   // (C) radio y distancia a la que lo escupe
    desc: () => { const h = HABILIDADES.lenguaParts; return `Lanzas la lengua a distancia ${DIST(h.alcance)} y te tragas al primer héroe que toques por ${fmtN(h.dur)} s (vuelve a apretar para escupirlo antes). Un aliado se cura ${h.cura} por segundo; un enemigo pierde ${h.drena} por segundo y tú te curas lo mismo. Al escupirlo hace ${h.escupe} de daño donde cae (al enemigo escupido también) y lo deja ${Math.round(h.lento * 100)}% más lento por ${h.lentoDur} s. Si lo escupes antes de ${fmtN(h.temprano)} s: ${h.escupeT} de daño y ${Math.round(h.lentoT * 100)}%.`; } },
});

Object.assign(PASIVAS, {
  // Seba: al morir se divide en 4 partes que van a una central; las 5 tienen 30 de vida. Vuelve con 50% (−10% por cada parte que no llegue).
  // Seba (20-12): si no llega ninguna, muere. Cada 45 s.
  partesParts: { nombre: 'Rearmado', glifo: 'partesParts', cd: 45, vida: 30, separa: 110, vel: 45, base: 0.5, menos: 0.1,   // (C) separación y velocidad de las partes
    desc: '' },
});
PASIVAS.partesParts.desc = `Al morir te desarmas en 5 partes de ${PASIVAS.partesParts.vida} de vida: 4 caminan hacia la central. Si la central sobrevive, vuelves con ${PASIVAS.partesParts.base * 100}% de vida, ${PASIVAS.partesParts.menos * 100}% menos por cada parte que no llegue. Si no llega ninguna, mueres. Una vez cada ${PASIVAS.partesParts.cd} s.`;

CATEGORIAS.parts = 'tanque';   // Seba: Tanque
UNIDADES.parteParts = { vel: 45 };
UNIDADES.nucleoParts = { vel: 0 };

Object.assign(GUIAS, {
  escudosParts: { tipo: 'propio', r: 95 }, ganchoParts: { tipo: 'linea', alcance: 330, ancho: 16 }, lenguaParts: { tipo: 'linea', alcance: 250, ancho: 20 },
});

{
  const h = HEROES.parts;
  h.velocidad = Math.round(h.velocidad * RITMO.movimiento);
  h.recarga = Math.round((Math.round(h.recarga * RITMO.recarga * 100) / 100 + 0.2) * 100) / 100;
  h.ultiCarga = Math.round(h.ultiCarga * CONFIG.ULTI_REQUISITO);
}

class PartsGame {   // métodos de Parts (se copian a Game.prototype)
  esParts(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'parts'); }
  partsLibre(q) { return q && q.alive && !(q.fx && (q.fx.engullidoParts || q.fx.divParts || q.fx.ratasIkik || q.fx.tunelIkik || q.fx.hundidoSmok || q.fx.unidaNymora)); }

  // ---- Hab 1: Doble remiendo
  escudosParts(p, h) {
    const own = p.id;
    const z = { id: this.nextId++, kind: 'nada', x: p.x, y: p.y, r: 0, t: h.canal, total: h.canal, owner: own,
      tick: () => { const q = this.players.get(own); if (!q || !q.alive || q.fx.aturdido || q.fx.silence) { z.t = 0; z.cancelado = true; } },
      fin: () => {
        const q = this.players.get(own);
        if (q && q.fx) delete q.fx.canalEscudosParts;
        if (z.cancelado || !q || !q.alive) return;
        q.fx.escudoBasParts = { t: h.dur, hp: h.escudo };
        q.fx.escudoHabParts = { t: h.dur, hp: h.escudo };
        this.emit({ k: 'escudosParts', id: own, x: q.x | 0, y: q.y | 0 });
      } };
    this.zones.push(z);
    this.aplicarEfecto(p, 'canalEscudosParts', { t: h.canal + 0.1, zona: z });
  }
  estallaEscudoParts(p, hab) {
    const h = HABILIDADES.escudosParts;
    for (const e of this.enemigos(p.id)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, p) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
      this.damage(e, h.dano, p, { tipo: 'mag', desde: p });
    }
    this.emit({ k: 'estallaEscudoParts', x: p.x | 0, y: p.y | 0, r: h.radio, hab: hab ? 1 : 0 });
  }
  // Gancho en damage(): los escudos frenan su tipo de daño; el engullido no recibe daño de nadie más
  danoParts(target, amt, src, o) {
    if (amt <= 0 || !target.fx || !this.esParts(target)) return amt;
    const basico = !!(o.basico || (src && src.esUnidad));
    const k = basico ? 'escudoBasParts' : 'escudoHabParts', e = target.fx[k];
    if (!e) return amt;
    if (!src || (src.esUnidad ? src.owner : src.id) === target.id) return amt;
    const a = Math.min(e.hp, amt);
    e.hp -= a; amt -= a;
    if (e.hp <= 0) { delete target.fx[k]; this.estallaEscudoParts(target, !basico); }
    return amt;
  }

  // ---- Hab 2: Gancho
  ganchoParts(p, h) {
    for (const z of this.zones) if (z.kind === 'ganchoParts' && z.owner === p.id) z.t = 0;   // un gancho a la vez
    const own = p.id, a = this._apunte ? this._apunte.a : (() => { const t = this.target(p, h.alcance); return t ? Math.atan2(t.y - p.y, t.x - p.x) : p.facing || 0; })();
    p.facing = a;
    const ca = Math.cos(a), sa = Math.sin(a), golpeados = new Set();
    let fase = 'va', recorrido = 0, ancla = null, tiempo = 0;
    const z = { id: this.nextId++, kind: 'ganchoParts', x: p.x, y: p.y, ox: p.x, oy: p.y, r: 0, t: 3, total: 3, owner: own, a: +a.toFixed(2), w: 0,
      tick: (z, dt) => {
        dt = dt || 1 / 30;
        const q = this.players.get(own);
        if (!q || !q.alive || q.fx.divParts) { z.t = 0; if (q) delete q.fx.ganchoParts; return; }
        z.ox = q.x; z.oy = q.y;
        if (fase === 'va') {
          const paso = h.vel * RITMO.proyectil * dt, x0 = z.x, y0 = z.y;
          let nx = z.x + ca * paso, ny = z.y + sa * paso;
          recorrido += paso;
          // ¿Engancha a un héroe (no él) o a una invocación?
          let hit = null, bd = 1e9;
          for (const e of [...this.players.values(), ...this.units]) {
            if (e === q || !e.alive || (e.esUnidad ? (e.kind === 'muro' || e.kind === 'parteParts' && e.owner === own || UNIDADES[e.kind]?.invulnerable || e.sinCuerpo) : !this.partsLibre(e)) || (e.capaRonin || 0) !== (q.capaRonin || 0)) continue;
            if (e.esUnidad && this.teamOf(e.owner) === this.teamOf(own)) continue;   // invocaciones aliadas no
            const rr = (e.esUnidad ? (e.cajaAsedio ? 30 : 12) : CONFIG.RADIO_JUGADOR) + 6;
            const t = Math.max(0, Math.min(1, ((e.x - x0) * (nx - x0) + (e.y - y0) * (ny - y0)) / (paso * paso || 1)));
            const d = Math.hypot(x0 + (nx - x0) * t - e.x, y0 + (ny - y0) * t - e.y);
            if (d <= rr) { const dd = Math.hypot(e.x - q.x, e.y - q.y); if (dd < bd) { bd = dd; hit = e; } }
          }
          if (hit) { ancla = { ref: hit, para: hit.cajaAsedio ? 50 : hit.esUnidad ? 28 : CONFIG.RADIO_JUGADOR * 2 + 6 }; z.x = hit.x; z.y = hit.y; }
          else {
            const roca = this.cruzaRoca(x0, y0, nx, ny);   // roca o muro del mapa
            if (roca) { ancla = { x: roca.x, y: roca.y, para: 22 }; z.x = roca.x; z.y = roca.y; }
            else for (const [tx, ty] of CONFIG.ARBOLES) if (Math.hypot(nx - tx, ny - ty) < CONFIG.RADIO_COPA * 0.45) { ancla = { x: tx, y: ty, para: 26 }; z.x = nx; z.y = ny; break; }
          }
          if (!ancla) {
            z.x = nx; z.y = ny;
            if (recorrido >= h.alcance || Math.hypot(nx, ny) > CONFIG.RADIO_ARENA) { fase = 'vuelve'; }
            return;
          }
          fase = 'tira'; z.w = 1;
          this.aplicarEfecto(q, 'ganchoParts', { t: 2 });
          const e = ancla.ref;
          if (e && this.teamOf(e.esUnidad ? e.owner : e.id) !== this.teamOf(own)) this.pegaGanchoParts(q, e, golpeados);
          this.emit({ k: 'ganchoPega', x: z.x | 0, y: z.y | 0 });
          return;
        }
        if (fase === 'vuelve') {   // no enganchó: vuelve a la mano
          const dx = q.x - z.x, dy = q.y - z.y, d = Math.hypot(dx, dy), paso = h.vel * 1.4 * RITMO.proyectil * dt;
          if (d <= paso) { z.t = 0; return; }
          z.x += dx / d * paso; z.y += dy / d * paso; return;
        }
        // tira: Parts se arrastra hasta el ancla
        tiempo += dt;
        const e = ancla.ref;
        if (e) { if (!e.alive || (!e.esUnidad && !this.partsLibre(e))) { this.finGanchoParts(q, z); return; } z.x = e.x; z.y = e.y; }
        const dx = z.x - q.x, dy = z.y - q.y, d = Math.hypot(dx, dy), paso = h.tira * RITMO.movimiento * dt;
        if (d <= ancla.para + 4 && !q.fx.aturdido) { this.finGanchoParts(q, z); this.llegaGanchoParts(q); return; }
        if (tiempo > 1 || q.fx.aturdido || d > h.alcance + 80) { this.finGanchoParts(q, z); return; }
        if (q.fx.ganchoParts) q.fx.ganchoParts.t = 0.5;
        const m = Math.min(paso, d - ancla.para);
        q.x += dx / d * m; q.y += dy / d * m; q.kbx = q.kby = 0; q.facing = Math.atan2(dy, dx);
        this.clampWall(q);
        for (const en of this.enemigos(own)) {   // los que atraviesa
          if (golpeados.has(en.id) || !en.alive || en.kind === 'muro' || (en.esUnidad && UNIDADES[en.kind]?.invulnerable)) continue;
          if (dist(en, q) <= (en.esUnidad ? 10 : CONFIG.RADIO_JUGADOR) + CONFIG.RADIO_JUGADOR) this.pegaGanchoParts(q, en, golpeados);
        }
      } };
    this.zones.push(z);
    this.emit({ k: 'lanzaGanchoParts', id: own, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
  }
  pegaGanchoParts(q, e, golpeados) {
    const h = HABILIDADES.ganchoParts;
    if (golpeados.has(e.id)) return;
    golpeados.add(e.id);
    this.damage(e, h.dano, q, { tipo: 'fis', desde: q });
    if (e.alive) this.aplicarEfecto(e, 'slow', { t: h.lentoDur, mult: 1 - h.lento, k: 'ganchoParts' });
  }
  llegaGanchoParts(q) {   // Seba (22-12): cae con todo su peso y aturde a los que están cerca
    const h = HABILIDADES.ganchoParts;
    this.emit({ k: 'caeParts', id: q.id, x: q.x | 0, y: q.y | 0, r: h.radio });
    for (const e of this.enemigos(q.id)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, q) > h.radio + (e.esUnidad ? 8 : CONFIG.RADIO_JUGADOR * 0.5)) continue;
      this.aplicarEfecto(e, 'aturdido', { t: h.aturde });
      if (!e.esUnidad) this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'ATURDIDO', id: e.id });
    }
  }
  finGanchoParts(q, z) { z.t = 0; if (q && q.fx) delete q.fx.ganchoParts; }

  // ---- Ulti: Engullir
  lenguaParts(p, h) {
    const own = p.id, a = this._apunte ? this._apunte.a : (() => { const t = this.target(p, h.alcance); return t ? Math.atan2(t.y - p.y, t.x - p.x) : p.facing || 0; })();
    p.facing = a;
    const ca = Math.cos(a), sa = Math.sin(a);
    let recorrido = 0, vuelve = false;
    const z = { id: this.nextId++, kind: 'lenguaParts', x: p.x + ca * 8, y: p.y + sa * 8, ox: p.x, oy: p.y, r: 0, t: 2, total: 2, owner: own, a: +a.toFixed(2),
      tick: (z, dt) => {
        dt = dt || 1 / 30;
        const q = this.players.get(own);
        if (!q || !q.alive || q.fx.divParts) { z.t = 0; return; }
        z.ox = q.x; z.oy = q.y;
        if (vuelve) {
          const dx = q.x - z.x, dy = q.y - z.y, d = Math.hypot(dx, dy), paso = h.vel * 1.5 * RITMO.proyectil * dt;
          if (d <= paso) { z.t = 0; return; }
          z.x += dx / d * paso; z.y += dy / d * paso; return;
        }
        const paso = h.vel * RITMO.proyectil * dt, x0 = z.x, y0 = z.y, nx = z.x + ca * paso, ny = z.y + sa * paso;
        recorrido += paso;
        let hit = null, bd = 1e9;
        for (const e of this.players.values()) {
          if (e === q || !this.partsLibre(e) || (e.capaRonin || 0) !== (q.capaRonin || 0)) continue;
          const t = Math.max(0, Math.min(1, ((e.x - x0) * (nx - x0) + (e.y - y0) * (ny - y0)) / (paso * paso || 1)));
          const d = Math.hypot(x0 + (nx - x0) * t - e.x, y0 + (ny - y0) * t - e.y);
          if (d <= CONFIG.RADIO_JUGADOR + 8) { const dd = Math.hypot(e.x - q.x, e.y - q.y); if (dd < bd) { bd = dd; hit = e; } }
        }
        if (hit) { z.t = 0; this.engulleParts(q, hit); return; }
        if (this.cruzaRoca(x0, y0, nx, ny) || recorrido >= h.alcance) { vuelve = true; return; }
        z.x = nx; z.y = ny;
      } };
    this.zones.push(z);
    this.emit({ k: 'lenguaParts', id: own, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
  }
  engulleParts(p, e) {
    const aliado = this.teamOf(e.id) === this.teamOf(p.id);
    if (e.fx) { for (const k of CANALES) delete e.fx[k]; }
    e.disparo = null; if (e.input) e.input.atk = false;
    e.fx.engullidoParts = { t: 99, de: p.id };
    p.fx.engulleParts = { t: 99, id: e.id, e: 0, aliado };
    e.x = p.x; e.y = p.y; e.kbx = e.kby = 0;
    this.emit({ k: 'engulleParts', id: p.id, x: p.x | 0, y: p.y | 0, x2: e.x | 0, y2: e.y | 0, al: aliado ? 1 : 0 });
    this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: '¡ÑAM!', id: p.id });
  }
  escupeParts(p, danar = true) {
    const v = p.fx.engulleParts;
    if (!v) return;
    delete p.fx.engulleParts;
    const e = this.players.get(v.id), h = HABILIDADES.lenguaParts;
    if (!e) return;
    if (e.fx) delete e.fx.engullidoParts;
    if (!e.alive) return;
    const a = this._apunte ? this._apunte.a : (p.facing || 0), fin = { x: p.x + Math.cos(a) * h.lejos, y: p.y + Math.sin(a) * h.lejos };
    this.clampWall(fin);
    const r = this.cruzaRoca(p.x, p.y, fin.x, fin.y);
    if (r) { fin.x = p.x + (r.x - p.x) * 0.7; fin.y = p.y + (r.y - p.y) * 0.7; }
    e.x = fin.x; e.y = fin.y;
    this.emit({ k: 'escupeParts', id: p.id, x: p.x | 0, y: p.y | 0, x2: fin.x | 0, y2: fin.y | 0, r: h.radio });
    if (!danar) return;
    const temprano = v.e < h.temprano, dano = temprano ? h.escupeT : h.escupe, lento = temprano ? h.lentoT : h.lento;
    for (const en of this.enemigos(p.id)) {   // donde cae (el escupido recibe su golpe aparte)
      if (en === e || !en.alive || en.kind === 'muro' || (en.esUnidad && UNIDADES[en.kind]?.invulnerable) || Math.hypot(en.x - fin.x, en.y - fin.y) > h.radio + (en.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
      this.damage(en, dano, p, { tipo: 'mag', ulti: true, desde: p });
    }
    if (!v.aliado) {
      this.damage(e, dano, p, { tipo: 'mag', ulti: true, desde: p });
      if (e.alive) this.aplicarEfecto(e, 'slow', { t: h.lentoDur, mult: 1 - lento, k: 'escupeParts' });
    }
  }

  // ---- Pasiva: Rearmado (la llama kill() antes de morir)
  divideParts(p, src) {
    const P = PASIVAS.partesParts;
    if (this.combatTime < (p.partsCd || 0) || this.phase !== 'combat') return false;
    p.partsCd = this.combatTime + P.cd;
    if (p.fx.engulleParts) this.escupeParts(p, false);
    p.fx = {}; p.hp = 1; p.kbx = p.kby = 0; p.disparo = null; if (p.input) p.input.atk = false;
    const nucleo = { id: this.nextId++, kind: 'nucleoParts', owner: p.id, esUnidad: true, alive: true, x: p.x, y: p.y, hp: P.vida, maxHp: P.vida, cd: 0, t: 0, dur: 0, fx: {}, kbx: 0, kby: 0, facing: 0 };
    this.units.push(nucleo);
    const a0 = Math.random() * TAU;
    for (let i = 0; i < 4; i++) {
      const a = a0 + i * TAU / 4, x = p.x + Math.cos(a) * P.separa, y = p.y + Math.sin(a) * P.separa, c = { x, y }; this.clampWall(c);
      this.units.push({ id: this.nextId++, kind: 'parteParts', pieza: i, owner: p.id, esUnidad: true, alive: true, x: p.x, y: p.y, x1: c.x, y1: c.y, sale: 0.25, hp: P.vida, maxHp: P.vida, cd: 0, t: 0, dur: 0, fx: {}, kbx: 0, kby: 0, facing: a + Math.PI });
    }
    p.fx.divParts = { t: 99, src: src ? (src.esUnidad ? src.owner : src.id) : null, nucleo: nucleo.id, llegan: 0 };
    this.emit({ k: 'divideParts', id: p.id, x: p.x | 0, y: p.y | 0 });
    this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'SE DESARMA', id: p.id });
    return true;
  }
  // Las partes: salen volando a su lugar y después caminan a la central
  updateParteParts(u, dt) {
    const p = this.players.get(u.owner);
    if (!p || !p.fx || !p.fx.divParts) { u.alive = false; return; }
    if (u.kind === 'nucleoParts') return;
    if (u.sale > 0) { u.sale -= dt; const k = 1 - Math.max(0, u.sale) / 0.25; u.x = p.x + (u.x1 - p.x) * k; u.y = p.y + (u.y1 - p.y) * k; return; }
    const n = this.units.find(q => q.id === p.fx.divParts.nucleo);
    if (!n || !n.alive) return;
    const dx = n.x - u.x, dy = n.y - u.y, d = Math.hypot(dx, dy), paso = PASIVAS.partesParts.vel * RITMO.movimiento * (u.fx.slow ? u.fx.slow.mult : 1) * (u.fx.aturdido ? 0 : 1) * dt;
    u.facing = Math.atan2(dy, dx);
    if (d <= paso + 6) { u.alive = false; p.fx.divParts.llegan++; this.emit({ k: 'llegaParteParts', x: n.x | 0, y: n.y | 0 }); return; }
    u.x += dx / d * paso; u.y += dy / d * paso;
  }
  tickParts(p, dt) {
    // Engullido: lo lleva adentro; cura al aliado o exprime al enemigo
    const v = p.fx.engulleParts;
    if (v) {
      const e = this.players.get(v.id), h = HABILIDADES.lenguaParts;
      if (!p.alive || !e || !e.alive) { this.escupeParts(p, false); }
      else {
        v.e += dt; e.x = p.x; e.y = p.y; e.kbx = e.kby = 0;
        if (v.aliado) this.heal(e, h.cura * dt);
        else { const hizo = this.damage(e, h.drena * dt, p, { tipo: 'puro', tick: true, silencioso: true, engulle: true }); if (hizo > 0) this.heal(p, hizo); }
        if (v.e >= h.dur || !e.alive) this.escupeParts(p, e.alive);
      }
    }
    for (const k of ['escudoBasParts', 'escudoHabParts']) if (p.fx[k] && p.fx[k].t <= 0) delete p.fx[k];
    // Desarmado: espera a que las partes lleguen o caigan
    const d = p.fx.divParts;
    if (!d) return;
    const n = this.units.find(q => q.id === d.nucleo);
    const muere = () => {
      for (const u of this.units) if (u.alive && u.owner === p.id && (u.kind === 'parteParts' || u.kind === 'nucleoParts')) u.alive = false;
      delete p.fx.divParts; p._muerteParts = true;
      try { this.kill(p, d.src ? this.players.get(d.src) || null : null); } finally { p._muerteParts = false; }
    };
    if (!n || !n.alive) { muere(); return; }
    p.x = n.x; p.y = n.y; p.kbx = p.kby = 0;
    if (this.units.some(u => u.alive && u.kind === 'parteParts' && u.owner === p.id)) return;
    if (!d.llegan) { muere(); return; }
    const P = PASIVAS.partesParts, pct = P.base - P.menos * (4 - d.llegan);
    n.alive = false; delete p.fx.divParts;
    p.hp = Math.max(1, Math.round(p.st.vidaMax * pct));
    this.emit({ k: 'vuelveParts', id: p.id, x: p.x | 0, y: p.y | 0, n: d.llegan });
    this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: `REARMADO ${Math.round(pct * 100)}%`, id: p.id });
  }

  // Snapshot (índice 110): 1 escudo básicos · 2 escudo habilidades · 4 canaliza · 8 se arrastra · 16 lleva a alguien adentro · 32 es aliado ·
  // 64·n avance del engullido (0–31) · 2048 desarmado · 4096 está adentro de Parts (no se dibuja)
  snapParts(p) {
    const fx = p.fx || {};
    if (fx.engullidoParts) return 4096;
    if (!this.esParts(p)) return 0;
    const v = fx.engulleParts, prog = v ? Math.max(0, Math.min(31, Math.round(v.e / HABILIDADES.lenguaParts.dur * 31))) : 0;
    return (fx.escudoBasParts ? 1 : 0) | (fx.escudoHabParts ? 2 : 0) | (fx.canalEscudosParts ? 4 : 0) | (fx.ganchoParts ? 8 : 0) | (v ? 16 : 0) | (v && v.aliado ? 32 : 0) | (prog << 6) | (fx.divParts ? 2048 : 0);
  }
}
for (const k of Object.getOwnPropertyNames(PartsGame.prototype)) if (k !== 'constructor') Game.prototype[k] = PartsGame.prototype[k];
