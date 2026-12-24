// =====================================================================
//  LOLA — BUKI (Seba 13-12). Tanuki con sombrero de arroz (sugegasa) y
//  capa de paja. Soporte. Números (C) = propuestos por Claude; el resto
//  es de Seba.
// =====================================================================

Object.assign(HEROES, {
  buki: {
    casa: 'errantes',   // (C)
    nombre: 'Buki', rol: 'Soporte · tanuki', fondo: 'buki', arma: 'ninguna',
    desc: 'Tanuki viajero con sombrero de arroz. Hace girar hojas a su alrededor, planta árboles que esconden a sus aliados y sueltan manzanas, y duerme a sus rivales con dardos venenosos.',
    vida: 360, dano: 24, recarga: 1.2, ultiCarga: 300, velocidad: 150,   // (C) base; abajo pasan por el RITMO
    ataque: { tipo: 'proyectil', proj: 'dardoBuki', vel: 540, alcance: 300, radio: 5 },   // (C) cerbatana: dardo a media distancia
    habs: ['vientoBuki', 'arbolBuki', 'suenoBuki'],
    pasiva: 'hojasBuki',
  },
});

Object.assign(HABILIDADES, {
  // Seba (r5, rework): al activarse gira un círculo de 10 hojas alrededor de Buki. Cada hoja que alcanza a un enemigo le hace 10 y lo
  // ralentiza 25% por 2 s (no se acumula con otras hojas); a un aliado le cura 20 y le da +10% de velocidad (no se acumula). La hoja se gasta.
  vientoBuki: { nombre: 'Ronda de hojas', glifo: 'vientoBuki', cd: 9, cdFijo: true, hojas: 10, radio: 70, giro: 4, dur: 5,   // (C) cd, radio del círculo, giro (rad/s) y duración
    dano: 10, lento: 0.25, lentoDur: 2, cura: 20, vel: 0.10, velDur: 2,   // (C) la velocidad dura 2 s
    desc: () => { const h = HABILIDADES.vientoBuki; return `Giran ${h.hojas} hojas a tu alrededor por ${h.dur} s. Cada hoja que toca a un enemigo le hace ${h.dano} de daño y lo deja ${Math.round(h.lento * 100)}% más lento por ${h.lentoDur} s; a un aliado le cura ${h.cura} y le da +${Math.round(h.vel * 100)}% de velocidad. La hoja se gasta al tocar.`; } },
  // Seba (r5): los árboles duran toda la partida y botan manzanas sus primeros 10 s. Dos árboles seguidos; al usar el segundo, 30 s de recarga.
  arbolBuki: { nombre: 'Árbol frutal', glifo: 'arbolBuki', cd: 30, cdFijo: true, cargas: 2, alcance: 200, dur: 99999, maxArboles: 2, frutos: 10, cada: 1.2, cura: 30, extra: 5, manzanaDur: 4.5, pisar: 0.5, radioCopa: 60,   // (C) alcance, copa y tope de 2 árboles (Seba r6: el tercero saca al primero)
    desc: () => { const h = HABILIDADES.arbolBuki; return `Plantas a distancia ${DIST(h.alcance)} un árbol que dura toda la partida (2 seguidos, luego ${h.cd} s de recarga): bajo su copa tus aliados son invisibles. Sus primeros ${h.frutos} s bota una manzana cada ${fmtN(h.cada)} s (${fmtN(h.manzanaDur)} s en el piso): cura ${h.cura} y tu siguiente ataque básico hace +${h.extra} (se acumulan). Un enemigo que la pisa ${fmtN(h.pisar)} s la rompe.`; } },
  // Seba: carga 3 dardos venenosos. El héroe enemigo alcanzado se duerme 2,5 s y recibe 20 por segundo por 2,5 s, más el daño del básico.
  // Se despierta si lo daña otro aliado (no Buki) y recibe otro golpe de 40.
  suenoBuki: { nombre: 'Dardos de sueño', glifo: 'suenoBuki', cd: 60, cdFijo: true, ulti: true, dardos: 3, dura: 10, sueno: 2.5, dps: 20, venenoDur: 2.5, despierta: 40,   // (C) 10 s para usar los 3 dardos
    desc: () => { const h = HABILIDADES.suenoBuki; return `Cargas ${h.dardos} dardos venenosos en tus próximos ataques básicos (${h.dura} s para usarlos). El héroe enemigo alcanzado se duerme ${fmtN(h.sueno)} s y recibe ${h.dps} de daño por segundo durante ${fmtN(h.venenoDur)} s. Si otro aliado lo daña, despierta y recibe ${h.despierta} de daño más.`; } },
});

Object.assign(PASIVAS, {
  // Seba: cada vez que daña a un enemigo o lo alcanza con una habilidad, deja una hoja en el piso. Los aliados (no Buki) que la pisan recuperan 10. Duran lo mismo que el maná de Argus.
  hojasBuki: { nombre: 'Hojas curativas', glifo: 'hojasBuki', cura: 10, cdEnemigo: 5,   /* Seba (r2): 1 hoja por enemigo cada 5 s */ dura: PASIVAS.ecoArgus ? PASIVAS.ecoArgus.dura : 20,
    desc: 'Cada vez que dañas o alcanzas a un enemigo con una habilidad dejas una hoja en el piso. Tus aliados (tú no) recuperan 10 de vida al pisarla.' },
});

CATEGORIAS.buki = 'soporte';   // (C)

Object.assign(GUIAS, {
  vientoBuki: { tipo: 'propio', r: 70 }, arbolBuki: { tipo: 'punto', alcance: 200, r: 60 }, suenoBuki: { tipo: 'propio', r: 30 },
});

{   // RITMO global (se carga después de config.js)
  const h = HEROES.buki;
  h.velocidad = Math.round(h.velocidad * RITMO.movimiento);
  h.recarga = Math.round((Math.round(h.recarga * RITMO.recarga * 100) / 100 + 0.2) * 100) / 100;
  h.ultiCarga = Math.round(h.ultiCarga * CONFIG.ULTI_REQUISITO);
}

class BukiGame {
  esBuki(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'buki'); }

  // ---- Pasiva: hoja en el piso
  hojaBuki(owner, x, y, enemigo) {
    const P = PASIVAS.hojasBuki, eq = this.teamOf(owner), q = this.players.get(owner);
    if (enemigo !== undefined && q) {   // Seba (r2): una hoja por enemigo cada 5 s
      if (!q.hojasCdBuki) q.hojasCdBuki = {};
      if ((q.hojasCdBuki[enemigo] || -1e9) > this.combatTime - P.cdEnemigo) return;
      q.hojasCdBuki[enemigo] = this.combatTime;
    }
    if ((this.zones.filter(z => z.kind === 'hojaBuki' && z.owner === owner).length) >= 30) return;   // (C) tope por si acaso
    const a = Math.random() * TAU, d = 6 + Math.random() * 14;
    this.zones.push({ id: this.nextId++, kind: 'hojaBuki', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, r: 12, t: P.dura, total: P.dura, owner,
      tick: (z) => {
        for (const p of this.players.values()) {
          if (!p.alive || p.id === owner || this.teamOf(p.id) !== eq || (p.capaRonin || 0)) continue;
          if (Math.hypot(p.x - z.x, p.y - z.y) > CONFIG.RADIO_JUGADOR + 8) continue;   // hoja 10% más grande
          this.curaBuki(owner, p, P.cura); z.t = 0;
          this.emit({ k: 'tomaHojaBuki', x: z.x | 0, y: z.y | 0, id: p.id });
          return;
        }
      } });
  }
  // Gancho en damage(): manzanas (+5 al básico), despertar del sueño (+40) y hojas de la pasiva
  danoBuki(target, amt, src, o) {
    if (!src) return amt;
    const srcId = src.esUnidad ? src.owner : src.id, srcP = this.players.get(srcId);
    if (o.basico && srcP && srcP.manzanasBuki) { amt += HABILIDADES.arbolBuki.extra * srcP.manzanasBuki; srcP.manzanasBuki = 0; this.metaDirty = true; }
    const dz = target.fx && target.fx.dormidoBuki;
    if (dz && srcId !== dz.owner && !o.tick && srcP && this.teamOf(srcId) === this.teamOf(dz.owner)) {   // lo despierta otro aliado de Buki
      delete target.fx.dormidoBuki; if (target.fx.aturdido && target.fx.aturdido.buki) delete target.fx.aturdido;
      amt += HABILIDADES.suenoBuki.despierta;
      this.emit({ k: 'despiertaBuki', x: target.x | 0, y: target.y | 0, id: target.id });
    }
    if (srcP && this.esBuki(srcP) && !o.tick && !target.esUnidad && this.teamOf(target.id) !== this.teamOf(srcId)) this.hojaBuki(srcId, target.x, target.y, target.id);
    return amt;
  }

  // ---- Hab 1: Remolino de hoja
  curaBuki(ownerId, p, amt) {   // la cura de Buki cuenta en su resumen de partida (curaAliados / curaPropia)
    const s = this.players.get(ownerId);
    if (s) this.curarAliado(s, p, amt); else this.heal(p, amt);
  }
  vientoBuki(p, h) {   // r5: ronda de hojas (z.a = ángulo inicial, z.w = hojas que quedan, un bit por hoja)
    const own = p.id, N = h.hojas;
    this.aplicarEfecto(p, 'abanicoBuki', { t: 0.8 });
    const z0 = { id: this.nextId++, kind: 'giroBuki', x: p.x, y: p.y, r: h.radio, t: h.dur, total: h.dur, owner: own, a: +(p.facing || 0).toFixed(2), w: (1 << N) - 1,
      tick: (z, dt) => {
        const q = this.players.get(own);
        if (!q || !q.alive || !z.w) { z.t = 0; return; }
        z.x = q.x; z.y = q.y;
        const ang0 = z.a + h.giro * (z.total - z.t), eq = this.teamOf(own);
        for (let i = 0; i < N; i++) {
          if (!(z.w & (1 << i))) continue;
          const an = ang0 + i * TAU / N, lx = z.x + Math.cos(an) * h.radio, ly = z.y + Math.sin(an) * h.radio;
          for (const e of this.players.values()) {
            if (!e.alive || e.id === own || (e.capaRonin || 0) !== (q.capaRonin || 0)) continue;
            if (Math.hypot(e.x - lx, e.y - ly) > CONFIG.RADIO_JUGADOR + 6) continue;
            if (this.teamOf(e.id) === eq) {
              this.curaBuki(own, e, h.cura); this.aplicarEfecto(e, 'velBuki', { t: h.velDur });
              this.emit({ k: 'hojaGiroBukiAliado', x: lx | 0, y: ly | 0, id: e.id });
            } else {
              this.damage(e, h.dano, q, { tipo: 'mag' });
              if (e.alive) this.aplicarEfecto(e, 'slow', { t: h.lentoDur, mult: 1 - h.lento, k: 'giroBuki' });   // misma clave: no se acumula
              this.hojaBuki(own, e.x, e.y, e.id);   // pasiva
              this.emit({ k: 'hojaGiroBukiEnemigo', x: lx | 0, y: ly | 0, id: e.id });
            }
            z.w &= ~(1 << i); this.metaDirty = true;
            break;
          }
        }
      } };
    this.zones.push(z0);
    this.emit({ k: 'vientoBukiSale', id: own, x: p.x | 0, y: p.y | 0, r: h.radio });
  }

  // ---- Hab 2: Árbol frutal
  arbolBuki(p, h) {
    let c = { x: p.x, y: p.y };
    if (this._apunte) { const d = this.distApunte(h.alcance); c = { x: p.x + Math.cos(this._apunte.a) * d, y: p.y + Math.sin(this._apunte.a) * d }; }
    this.clampWall(c);
    const own = p.id, eq = this.teamOf(own);
    let cuenta = h.cada;   // Seba (r3): la primera cae al plantarlo → 4 manzanas en los primeros 4 s
    const mios = this.zones.filter(z => z.kind === 'arbolBuki' && z.owner === own && z.t > 0);
    if (mios.length >= h.maxArboles) { mios[0].t = 0; this.emit({ k: 'arbolBukiSale', x: mios[0].x | 0, y: mios[0].y | 0 }); }   // (C) el más viejo se va
    this.zones.push({ id: this.nextId++, kind: 'arbolBuki', x: c.x, y: c.y, r: h.radioCopa, t: h.dur, total: h.dur, owner: own, eq,
      tick: (z, dt) => {
        dt = dt || 1 / 30;
        if (z.total - z.t > h.frutos + 1e-6) return;   // solo los primeros 10 s
        cuenta += dt;
        while (cuenta >= h.cada) { cuenta -= h.cada; this.manzanaBuki(own, eq, z.x, z.y); }
      } });
    this.emit({ k: 'arbolBukiSale', x: c.x | 0, y: c.y | 0 });
  }
  manzanaBuki(own, eq, x, y) {
    const h = HABILIDADES.arbolBuki, a = Math.random() * TAU, d = 24 + Math.random() * 30;
    const m = { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.8 };
    this.clampWall(m);
    const pisan = new Map();
    this.zones.push({ id: this.nextId++, kind: 'manzanaBuki', x: m.x, y: m.y, r: 10, t: h.manzanaDur, total: h.manzanaDur, owner: own,
      tick: (z, dt) => {
        dt = dt || 1 / 30;
        for (const p of this.players.values()) {
          if (!p.alive || (p.capaRonin || 0)) continue;
          const sobre = Math.hypot(p.x - z.x, p.y - z.y) <= CONFIG.RADIO_JUGADOR + 6;
          if (this.teamOf(p.id) === eq) {
            if (!sobre) continue;
            this.curaBuki(own, p, h.cura); p.manzanasBuki = (p.manzanasBuki || 0) + 1; this.metaDirty = true; z.t = 0;
            this.emit({ k: 'tomaManzanaBuki', x: z.x | 0, y: z.y | 0, id: p.id });
            return;
          }
          const t = sobre ? (pisan.get(p.id) || 0) + dt : 0;   // enemigo: si la pisa 0,5 s, la rompe
          pisan.set(p.id, t);
          if (t >= h.pisar) { z.t = 0; this.emit({ k: 'rompeManzanaBuki', x: z.x | 0, y: z.y | 0 }); return; }
        }
      } });
  }
  bajoArbolBuki(e) {   // invisibles solo los aliados del árbol
    const eq = this.teamOf(e.id);
    return this.zones.some(z => z.kind === 'arbolBuki' && z.t > 0 && z.eq === eq && Math.hypot(e.x - z.x, e.y - z.y) < z.r);
  }

  // ---- Ulti: Dardos de sueño
  suenoBuki(p, h) {
    p.dardosBuki = { n: h.dardos, t: h.dura };
    this.metaDirty = true;
    this.emit({ k: 'suenoBukiCarga', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  tickBuki(p, dt) {   // se llama cada cuadro para cada jugador (vence los dardos)
    if (p.dardosBuki) { p.dardosBuki.t -= dt; if (p.dardosBuki.t <= 0 || p.dardosBuki.n <= 0 || !p.alive) p.dardosBuki = null; }
  }
  disparoBuki(p) {   // básico con dardo de sueño (devuelve true si lo usó)
    if (!this.esBuki(p) || !p.dardosBuki || p.dardosBuki.n <= 0) return false;
    const at = p.st.ataque, { a } = this.aim(p, at.alcance);
    p.facing = a;
    this.spawnProj(p, a, { vel: at.vel, alcance: at.alcance, radio: 6, dmg: p.st.dano, tipo: 'fis', basico: true, spr: 'dardoSuenoBuki', efecto: 'dardoSuenoBuki' });
    p.dardosBuki.n--;
    return true;
  }
  impactoSuenoBuki(pr, hit, owner) {
    if (!hit) return;
    const h = HABILIDADES.suenoBuki;
    this.damage(hit, pr.dmg, owner, { tipo: 'fis', basico: true, desde: pr });
    if (!hit.alive || hit.esUnidad) return;
    this.aplicarEfecto(hit, 'aturdido', { t: h.sueno, buki: true });
    hit.fx.dormidoBuki = { t: h.sueno, owner: pr.owner };
    this.emit({ k: 'duermeBuki', x: hit.x | 0, y: hit.y | 0, id: hit.id });
    let acum = 0;
    this.zones.push({ id: this.nextId++, kind: 'venenoBuki', x: hit.x, y: hit.y, r: 0, t: h.venenoDur, total: h.venenoDur, owner: pr.owner,
      tick: (z, dt) => {
        dt = dt || 1 / 30; acum += dt; z.x = hit.x; z.y = hit.y;
        while (acum >= 0.25) { acum -= 0.25; if (hit.alive) this.damage(hit, h.dps * 0.25, owner, { tipo: 'mag', tick: true, ulti: true }); }
      } });
  }

  // Snapshot (índice 107): 1 dormido · 2 tiene manzanas · 4·n dardos (0–3) · 32 abanicando · 64·n manzanas tomadas
  snapBuki(p) {
    const fx = p.fx || {};
    return (fx.dormidoBuki ? 1 : 0) | (p.manzanasBuki ? 2 : 0) | ((p.dardosBuki ? p.dardosBuki.n : 0) << 2) | (fx.abanicoBuki ? 32 : 0) | (Math.min(15, p.manzanasBuki || 0) << 6);
  }
}
for (const k of Object.getOwnPropertyNames(BukiGame.prototype)) if (k !== 'constructor') Game.prototype[k] = BukiGame.prototype[k];
