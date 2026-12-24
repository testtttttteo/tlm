// =====================================================================
//  LOLA — MAYA (Seba 10-12). Maga aventurera de mangas larguísimas,
//  sombrero verde con flor blanca y capa azul con detalles verdes y
//  turquesa. Todo con nombre propio («Maya») para no mezclarse con
//  otros héroes. Números (C) = propuestos por Claude, salvo los de Seba.
// =====================================================================

Object.assign(HEROES, {
  maya: {
    casa: 'aliados',   // Seba (10-12)
    nombre: 'Maya', rol: 'Apoyo · control', fondo: 'maya', arma: 'ninguna',
    desc: 'Maga aventurera de mangas larguísimas. Manda a su copia fantasmal a curar a un aliado, aturde con los pedazos de su tetera y llena el mapa de jarrones encantados.',
    vida: 360, dano: 22, recarga: 1.0, ultiCarga: 300, velocidad: 132,   /* Seba (10-12, V18.0): igual al más rápido del juego (Kaio, 132); antes 160 porque se saltaba el RITMO */   // (C) apoyo frágil de media distancia, como Nymora
    ataque: { tipo: 'proyectil', proj: 'vaporMaya', vel: 400, alcance: 280, radio: 7 },   // Seba: vapor de té a distancia; (C) números
    habs: ['copiaMaya', 'teteraMaya', 'jarronesMaya'],
    pasiva: 'reservaMaya',
  },
});

Object.assign(HABILIDADES, {
  // Seba: aparece una copia fantasmal de Maya que sigue a un aliado (prioriza a otro que no sea Maya) y lo cura 25 por segundo
  // durante 4 s con un ataque como el básico. No recibe daño ni proyectiles; la frenan ni muros ni héroes; se mueve a la velocidad de Maya.
  copiaMaya: { nombre: 'Copia fantasmal', glifo: 'copiaMaya', cd: 14, cdFijo: true, dur: 5,   /* Seba r2: +1,5 s (4 → 5,5); V17.9: 5 */ cura: 25,   /* Seba r3: 25 → 30 por segundo; V17.9: 25 */ cada: 1, busca: 400, rangoCura: 200, cerca: 70,   // (C) cd, busca, rangoCura
    desc: (n) => `Aparece tu copia fantasmal y sigue a un aliado a distancia ${DIST(HABILIDADES.copiaMaya.busca)} o menos (a ti, si no hay otro). Durante ${HABILIDADES.copiaMaya.dur} s le lanza vapor que lo cura ${HABILIDADES.copiaMaya.cura} por segundo. Nada la daña ni la frena.` },
  // Seba: tetera en parábola; al caer hace 50 y se rompe en 3 pedazos hacia el frente que aturden 0,75 s (desaparecen al alcanzar a un enemigo)
  teteraMaya: { nombre: 'Tetera rota', glifo: 'teteraMaya', cd: 10, cdFijo: true, alcance: 300, vuelo: 0.825,   /* Seba r2: 10% más lenta (0,6 → 0,66 s); r3: otro 20% más lenta (0,66 → 0,825 s) */ radio: 55, dano: 50,   // (C) cd, alcance, vuelo, radio
    pedazos: 3, abanico: 40, velPedazo: 323,   /* Seba r2: 15% más lentos (380 → 323) */ alcancePedazo: 200, radioPedazo: 12, durPedazo: 1,   /* Seba r3: pedazos 20% más grandes (10 → 12) y duran 1 s */ aturde: 0.75,   // (C) abanico (grados entre los extremos), velocidad y alcance
    desc: (n) => `Lanzas una tetera en parábola. Al caer hace ${HABILIDADES.teteraMaya.dano} de daño y se rompe en ${HABILIDADES.teteraMaya.pedazos} pedazos hacia adelante: cada uno aturde ${fmtN(HABILIDADES.teteraMaya.aturde)} s al primer enemigo que toca.` },
  // Seba: levanta jarrones en línea hacia donde apuntas, hasta el borde del mapa. Al aparecer empujan un poco. Si un enemigo pisa uno,
  // se rompe: 33% más lento por 2 s y salen dos fantasmas (Seba r3): uno cura 75 a un aliado y otro persigue a OTRO enemigo (50 y el mismo lento)
  jarronesMaya: { nombre: 'Jarrones encantados', glifo: 'jarronesMaya', cd: 45, cdFijo: true, ulti: true, sep: 63, radio: 19.25, dur: 11, cadaJarron: 0.25,   /* Seba r6: aparecen de a uno, cada 0,25 s */   /* Seba r3: 10% más anchos (17,5 → 19,25) */   /* Seba r2: 10% más juntos (70 → 63), 25% más grandes (14 → 17,5) y +1 s (10 → 11) */ empuje: 140,   // (C) sep, radio, dur, empuje
    lento: 0.33, lentoT: 2, arma: 0.5, marcaEnemigo: 1, marcaAliado: 0.5, sinObjetivo: 2,   /* Seba r5: se pueden romper desde los 0,5 s; marca secreta 1 s (enemigo) / 0,5 s (aliado); el fantasma se va si pasa 2 s sin a quién ir */ curaFantasma: 45,   /* V17.9: 75 → 45 */ danoFantasma: 45,   /* V17.9: 50 → 45 */ velFantasma: 260, vidaFantasma: 30,   /* Seba r3: no desaparecen hasta alcanzar a alguien (tope de seguridad 30 s) */   // (C) velocidad y vida de los fantasmas
    desc: (n) => `Levantas una fila de jarrones hacia donde apuntas, hasta el borde del mapa, que empujan un poco al aparecer. El enemigo que pisa uno lo rompe y queda ${Math.round(HABILIDADES.jarronesMaya.lento * 100)}% más lento ${HABILIDADES.jarronesMaya.lentoT} s. Cada jarrón roto suelta dos fantasmas: uno cura ${HABILIDADES.jarronesMaya.curaFantasma} a un aliado y el otro persigue a otro enemigo y le hace ${HABILIDADES.jarronesMaya.danoFantasma} de daño y el mismo lento. Duran ${HABILIDADES.jarronesMaya.dur} s.` },
});

Object.assign(PASIVAS, {
  // Seba: cada curación de Maya a un aliado le da 1 carga; con 10, al recibir daño letal recupera 100 de vida (10 s de recarga, para probar)
  reservaMaya: { nombre: 'Reserva de té', glifo: 'reservaMaya', cargas: 10, cura: 100, recarga: 10,
    desc: `Cada vez que curas a un aliado ganas 1 carga. Con ${10} cargas, un golpe que te mataría te deja con ${100} de vida y gasta las cargas (recarga ${10} s).` },
});

Object.assign(GUIAS, {
  copiaMaya: { tipo: 'propio', r: 400 }, teteraMaya: { tipo: 'punto', alcance: 300, r: 55 }, jarronesMaya: { tipo: 'linea', alcance: 900, ancho: 28 },
});

Object.assign(Game.prototype, {
  esMaya(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'maya'); },
  // Pasiva: 1 carga por cada curación a un aliado (no a ella misma)
  cargaMaya(maya, q) {
    if (!this.esMaya(maya) || !q || q.id === maya.id) return;
    const P = PASIVAS.reservaMaya;
    if ((maya.cargasMaya || 0) < P.cargas) { maya.cargasMaya = (maya.cargasMaya || 0) + 1; if (maya.cargasMaya === P.cargas) this.emit({ k: 'reservaMayaLista', x: maya.x | 0, y: maya.y | 0, id: maya.id }); }
  },
  // Pasiva: la llama damage() cuando un golpe la dejaría en 0
  salvaMaya(p) {
    const P = PASIVAS.reservaMaya;
    if (!this.esMaya(p) || (p.cargasMaya || 0) < P.cargas || (p.salvaMayaHasta || 0) > this.combatTime) return false;
    p.hp = Math.min(p.st.vidaMax, P.cura); p.cargasMaya = 0; p.salvaMayaHasta = this.combatTime + P.recarga;
    this.emit({ k: 'salvaMaya', x: p.x | 0, y: p.y | 0, id: p.id });
    this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'RESERVA DE TÉ', id: p.id });
    return true;
  },
  // ---- Hab 1: Copia fantasmal (una zona: nada la daña ni la frena)
  objetivoCopiaMaya(own, x, y, busca) {
    let obj = null, bd = Infinity;
    for (const q of this.players.values()) {
      if (!q.alive || q.id === own.id || this.teamOf(q.id) !== this.teamOf(own.id)) continue;
      const d = Math.hypot(q.x - x, q.y - y); if (d <= busca + CONFIG.RADIO_JUGADOR && d < bd) { bd = d; obj = q; }
    }
    return obj || own;   // Seba: prioriza a otro héroe; si no hay, a Maya
  },
  copiaMaya(p, h) {
    const own = p.id, obj = this.objetivoCopiaMaya(p, p.x, p.y, h.busca);
    const z = { id: this.nextId++, kind: 'copiaMaya', x: p.x, y: p.y, r: 14, a: p.facing, t: h.dur, total: h.dur, owner: own, obj: obj.id, prox: 0.5, w: 0,
      tick: (z, dt) => {
        dt = dt || 1 / 30; const q = this.players.get(own);
        if (!q || !q.alive) { z.t = 0; return; }
        let o = this.players.get(z.obj);
        // Seba r2: siempre disponible para irse con otro héroe: si sigue a Maya (o a alguien muy lejos) y otro aliado entra en su radio, va con él
        const otro = this.objetivoCopiaMaya(q, z.x, z.y, h.busca);
        if (!o || !o.alive || (otro !== q && (o === q || dist(o, z) > h.busca + CONFIG.RADIO_JUGADOR))) { o = otro; z.obj = o.id; }
        // Seba r7: si el que cura ya tiene la vida llena, se va con otro herido de su radio (primero otro aliado; si no, Maya)
        if (o.hp >= o.st.vidaMax) {
          let mejor = null, bd = Infinity;
          for (const c of this.players.values()) {
            if (!c.alive || c === o || this.teamOf(c.id) !== this.teamOf(own) || c.hp >= c.st.vidaMax) continue;
            const d = dist(c, z); if (d > h.busca + CONFIG.RADIO_JUGADOR) continue;
            const pesa = d + (c === q ? 10000 : 0);   // Maya solo si no hay otro herido
            if (pesa < bd) { bd = pesa; mejor = c; }
          }
          if (mejor) { o = mejor; z.obj = o.id; }
        }
        const dx = o.x - z.x, dy = o.y - z.y, d = Math.hypot(dx, dy), v = this.velocidadDe(q) || this.velocidadBase(q);   // Seba: a la velocidad de Maya
        if (d > h.cerca) { const paso = Math.min(d - h.cerca, v * dt); z.x += dx / d * paso; z.y += dy / d * paso; }
        z.a = Math.atan2(dy, dx); z.w = Math.max(0, z.w - dt);
        z.prox -= dt; if (z.prox > 0) return; z.prox += h.cada;
        if (d > h.rangoCura + CONFIG.RADIO_JUGADOR) return;
        this.heal(o, h.cura, q); this.cargaMaya(q, o); z.w = 0.3;   // w: brazos arriba (como el básico)
        this.emit({ k: 'curaCopiaMaya', x: z.x | 0, y: z.y | 0, x2: o.x | 0, y2: o.y | 0 });
      } };
    this.zones.push(z);
    this.emit({ k: 'copiaMayaSale', x: p.x | 0, y: p.y | 0, id: own });
  },
  // ---- Hab 2: Tetera rota
  teteraMaya(p, h) {
    const own = p.id, a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a, d = this._apunte ? this.distApunte(h.alcance) : Math.min(h.alcance, (() => { const t = this.aim(p, h.alcance).t; return t ? dist(t, p) : h.alcance; })());
    p.facing = a;
    const c = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; this.clampWall(c);
    this.zones.push({ id: this.nextId++, kind: 'teteraMaya', x: c.x, y: c.y, ox: p.x, oy: p.y - 10, r: h.radio, a, t: h.vuelo, total: h.vuelo, owner: own,
      fin: () => { const q = this.players.get(own) || p; this.rompeTeteraMaya(q, c.x, c.y, a); } });
    this.emit({ k: 'lanzaTeteraMaya', id: own, x: p.x | 0, y: p.y | 0 });
  },
  rompeTeteraMaya(p, x, y, a) {
    const h = HABILIDADES.teteraMaya, own = p.id, z0 = { x, y };
    for (const e of this.enemigos(own, false)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, z0) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR * 0.6)) continue;
      this.damage(e, h.dano, p, { tipo: 'mag', desde: z0 });
    }
    this.emit({ k: 'rompeTeteraMaya', x: x | 0, y: y | 0, r: h.radio });
    const abre = h.abanico * Math.PI / 180;
    for (let i = 0; i < h.pedazos; i++) {
      const ai = a + (h.pedazos > 1 ? -abre / 2 + abre * i / (h.pedazos - 1) : 0);
      this.zones.push({ id: this.nextId++, kind: 'pedazoMaya', x, y, r: h.radioPedazo, a: ai, t: 3, total: 3, owner: own, recorre: 0, w: i,
        tick: (z, dt) => {
          dt = dt || 1 / 30; const paso = h.velPedazo * RITMO.proyectil * dt, nx = z.x + Math.cos(z.a) * paso, ny = z.y + Math.sin(z.a) * paso;
          if (this.cruzaRoca(z.x, z.y, nx, ny) || (this.hayMuroNymora() && this.cruzaMuroNymora(z.x, z.y, nx, ny))) { z.t = 0; this.emit({ k: 'poof', x: z.x | 0, y: z.y | 0 }); return; }
          z.x = nx; z.y = ny; z.recorre += paso;
          if (z.recorre > h.velPedazo * RITMO.proyectil * h.durPedazo || Math.hypot(z.x, z.y) > CONFIG.RADIO_ARENA + 20) { z.t = 0; return; }   // Seba r3: viajan 1 s
          for (const e of this.players.values()) {
            if (!e.alive || this.teamOf(e.id) === this.teamOf(own) || (e.fx && (e.fx.unidaNymora || e.fx.hundidoSmok)) || dist(e, z) > h.radioPedazo + CONFIG.RADIO_JUGADOR) continue;
            if ((e.hidden || (e.fx && e.fx.invisible)) && !(e.fx && e.fx.expuesto)) continue;
            this.aplicarEfecto(e, 'aturdido', { t: h.aturde });
            this.emit({ k: 'pedazoMayaPega', x: e.x | 0, y: e.y | 0 });
            this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'ATURDIDO', id: e.id });
            z.t = 0; return;   // Seba: desaparece al alcanzar a un enemigo
          }
        } });
    }
  },
  // ---- Ulti: Jarrones encantados
  jarronesMaya(p, h) {   // Seba r6: los jarrones aparecen de a uno (cada 0,25 s) desde Maya hacia el borde
    const own = p.id, a = this._apunte ? this._apunte.a : this.aim(p, 900).a; p.facing = a;
    const R = CONFIG.RADIO_ARENA - 12, ca = Math.cos(a), sa = Math.sin(a), x0 = p.x, y0 = p.y, puntos = [];
    for (let d = 50; ; d += h.sep) {
      const x = x0 + ca * d, y = y0 + sa * d;
      if (Math.hypot(x, y) > R) break;
      if (ROCAS_MAPA.some(([rx, ry, rr]) => Math.hypot(x - rx, y - ry) < rr + h.radio)) continue;   // no dentro de una roca
      puntos.push([x, y]);
    }
    let i = 0;
    const sale = () => { const [x, y] = puntos[i]; this.jarronMaya(own, x, y, a, i); i++; };
    if (puntos.length) sale();
    if (puntos.length > 1) this.zones.push({ id: this.nextId++, kind: 'filaMaya', x: x0, y: y0, r: 0, t: h.cadaJarron * (puntos.length - 1) + 0.01, total: h.cadaJarron * (puntos.length - 1) + 0.01, owner: own, prox: h.cadaJarron,
      tick: (z, dt) => { dt = dt || 1 / 30; z.prox -= dt; while (z.prox <= 0 && i < puntos.length) { z.prox += h.cadaJarron; sale(); } } });
    this.emit({ k: 'jarronesMayaSuben', id: own, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2), n: puntos.length });
  },
  jarronMaya(own, x, y, a, n) {
    const h = HABILIDADES.jarronesMaya, ca = Math.cos(a), sa = Math.sin(a);
    const j = { id: this.nextId++, kind: 'jarronMaya', x, y, r: h.radio, a, t: h.dur, total: h.dur, owner: own, w: n % 3,
      prev: new Map(),
      tick: (z, dt) => {   // Seba r2: los rompe todo enemigo que pase, también con dash o saltando (no son muros: la pasiva de Rasho no los salta)
        const armado = z.total - z.t >= h.arma;   // Seba r5: los primeros 0,5 s no se rompen
        for (const e of this.players.values()) {
          if (!e.alive || this.teamOf(e.id) === this.teamOf(own)) { z.prev.delete(e.id); continue; }
          const ant = z.prev.get(e.id) || [e.x, e.y]; z.prev.set(e.id, [e.x, e.y]);
          if (!armado) continue;
          const dx = e.x - ant[0], dy = e.y - ant[1], L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((z.x - ant[0]) * dx + (z.y - ant[1]) * dy) / L2)) : 0;
          if (Math.hypot(ant[0] + dx * t - z.x, ant[1] + dy * t - z.y) > h.radio + CONFIG.RADIO_JUGADOR * 0.6) continue;
          this.rompeJarronMaya(z, e); return;
        }
      } };
    this.zones.push(j);
    for (const q of this.players.values()) if (q.alive && dist(q, j) < h.radio + CONFIG.RADIO_JUGADOR) {   // Seba r5: al aparecer actúa como un muro — saca al héroe de encima y lo empuja un poco
      const px = -sa, py = ca, lado = ((q.x - x) * px + (q.y - y) * py) >= 0 ? 1 : -1;   // hacia el costado de la fila
      const fuera = h.radio + CONFIG.RADIO_JUGADOR + 2, s0 = (q.x - x) * px + (q.y - y) * py;
      if (Math.abs(s0) < fuera) { q.x += px * lado * (fuera - Math.abs(s0)); q.y += py * lado * (fuera - Math.abs(s0)); this.clampWall(q); this.chocarRocas(q, CONFIG.RADIO_JUGADOR); }
      this.knock(q, q.x - px * lado * 10, q.y - py * lado * 10, h.empuje);
    }
    this.emit({ k: 'jarronMayaSale', x: x | 0, y: y | 0 });
  },
  lentoMaya(e) {   // Seba: lento no acumulable entre jarrones y fantasmas de Maya (misma clave)
    const h = HABILIDADES.jarronesMaya;
    this.aplicarEfecto(e, 'slow', { t: h.lentoT, mult: 1 - h.lento, k: 'lentoMaya' });
  },
  rompeJarronMaya(z, e) {   // Seba r3: de cada jarrón salen dos fantasmas: uno verde que cura a un aliado y uno rojo que persigue a otro enemigo
    const h = HABILIDADES.jarronesMaya, own = z.owner;
    z.t = 0;
    this.lentoMaya(e);
    this.emit({ k: 'rompeJarronMaya', x: z.x | 0, y: z.y | 0 });
    for (const cura of [true, false]) this.fantasmaMaya(own, z.x + (cura ? -8 : 8), z.y, cura, cura ? null : e.id);
  },
  fantasmaMaya(own, x, y, cura, excluye) {
    const h = HABILIDADES.jarronesMaya;
    this.zones.push({ id: this.nextId++, kind: 'fantasmaMaya', x, y, r: 10, a: 0, t: h.vidaFantasma, total: h.vidaFantasma, owner: own, w: cura ? 1 : 0,
      tick: (f, dt) => {
        dt = dt || 1 / 30; const q = this.players.get(own);
        const valido = (c) => c.alive && !((c.marcaMaya || 0) > this.combatTime) && (cura ? this.teamOf(c.id) === this.teamOf(own) : this.teamOf(c.id) !== this.teamOf(own) && !(((c.hidden || (c.fx && c.fx.invisible)) && !(c.fx && c.fx.expuesto)) || (c.fx && (c.fx.unidaNymora || c.fx.hundidoSmok))));
        let obj = null, bd = Infinity;
        const cand = [...this.players.values()].filter(valido), otros = excluye ? cand.filter(c => c.id !== excluye) : cand;
        for (const c of (otros.length ? otros : cand)) {   // el rojo no va al que pisó el jarrón, salvo que no haya otro enemigo
          const d = dist(c, f) + (cura && c.hp >= c.st.vidaMax ? 2000 : 0); if (d < bd) { bd = d; obj = c; }
        }
        if (!obj) { f.sinObj = (f.sinObj || 0) + dt; if (f.sinObj >= h.sinObjetivo) { f.t = 0; this.emit({ k: 'poof', x: f.x | 0, y: f.y | 0, c: 'magia' }); } return; }   // Seba r5: 2 s sin a quién ir → se va
        f.sinObj = 0;
        const dx = obj.x - f.x, dy = obj.y - f.y, d = Math.hypot(dx, dy), paso = h.velFantasma * RITMO.proyectil * dt;
        f.a = Math.atan2(dy, dx);
        if (d > paso + CONFIG.RADIO_JUGADOR * 0.6) { f.x += dx / d * paso; f.y += dy / d * paso; return; }
        f.t = 0;
        obj.marcaMaya = this.combatTime + (cura ? h.marcaAliado : h.marcaEnemigo); obj.marcaMayaCura = !!cura;   // Seba r5: marca secreta — ningún fantasma va a un marcado
        if (cura) { this.heal(obj, h.curaFantasma, q || null); if (q) this.cargaMaya(q, obj); this.emit({ k: 'fantasmaMayaCura', x: obj.x | 0, y: obj.y | 0 }); }
        else { this.damage(obj, h.danoFantasma, q || null, { tipo: 'mag', desde: f }); if (obj.alive) this.lentoMaya(obj); this.emit({ k: 'fantasmaMayaPega', x: obj.x | 0, y: obj.y | 0 }); }
      } });
  },
  // Snapshot (índice 100): cargas de la pasiva (0–10) · 64 pasiva en recarga
  snapMaya(p) { return (this.esMaya(p) ? ((p.cargasMaya || 0) | ((p.salvaMayaHasta || 0) > this.combatTime ? 64 : 0)) : 0) | ((p.marcaMaya || 0) > this.combatTime ? (p.marcaMayaCura ? 384 : 128) : 0); },   // V17.9: 128 = no puede recibir fantasma (256 = del verde)
});
