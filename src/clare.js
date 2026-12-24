// =====================================================================
//  LOLA — CLARE (Seba 14-12). Maga con un grimorio: invoca espíritus que
//  la acompañan, rayos mágicos y una esfera que arrastra. Números (C) =
//  propuestos por Claude; el resto es de Seba.
// =====================================================================

Object.assign(HEROES, {
  clare: {
    casa: 'aliados',   // Seba
    nombre: 'Clare', rol: 'Magia · grimorio', fondo: 'clare', arma: 'ninguna',
    desc: 'Maga del grimorio. Libera espíritus que persiguen a sus enemigos, hace caer rayos mágicos y lanza una esfera que arrastra a todos hacia su centro.',
    vida: 360, dano: 27, recarga: 1.25, ultiCarga: 300, velocidad: 145,   // Seba: vida 360, básico 27 a distancia · (C) recarga, ulti y velocidad (base; abajo pasan por el RITMO)
    ataque: { tipo: 'proyectil', proj: 'paginaClare', vel: 480, alcance: 340, radio: 6 },
    habs: ['espiritusClare', 'rayoClare', 'esferaClare'],
    pasiva: 'grimorioClare',
  },
});

Object.assign(HABILIDADES, {
  // Seba: canaliza 1 s; del grimorio salen 6 espíritus que la acompañan. Si un enemigo (héroe o invocación) entra al radio, sale 1 espíritu
  // (con un poco de espera entre uno y otro) hacia él: 20 de daño. Si un espíritu mata, vuelve 1 a acompañarla. Quedan hasta usarse, tope 6.
  espiritusClare: { nombre: 'Espíritus del grimorio', glifo: 'espiritusClare', cd: 12, cdFijo: true, canal: 1.2, n: 5, radio: 90, /* Seba (r6, 16-12): canal 1 → 1,2 s; 6 → 5 espíritus; radio −50% (180 → 90) */ cada: 0.385, /* Seba (r4): salen 10% más lento (0,35 → 0,385 s) */ dano: 20, vel: 380,   // (C) cd, espera entre espíritus y velocidad
    desc: () => { const h = HABILIDADES.espiritusClare; return `Canalizas ${h.canal} s quieta (se corta si te aturden o silencian) y salen ${h.n} espíritus que te acompañan hasta usarse. Cuando un enemigo entra a distancia ${DIST(h.radio)}, sale uno por vez hacia él: ${h.dano} de daño. Si un espíritu mata, vuelve uno.`; } },
  // Seba: en un radio medio apunta una zona chica. Al segundo cae un rayo mágico: 80 y 20% más lento por 2 s.
  rayoClare: { nombre: 'Rayo arcano', glifo: 'rayoClare', cd: 9, cdFijo: true, alcance: 260, radio: 50, espera: 1, dano: 95, /* Seba (r2): 80 → 95 */ lento: 0.2, lentoDur: 2,   // (C) cd, alcance y radio
    desc: () => { const h = HABILIDADES.rayoClare; return `Marcas una zona de radio ${RADIO(h.radio)} a distancia ${DIST(h.alcance)}. ${h.espera === 1 ? 'Al segundo' : `A los ${fmtN(h.espera)} s`} cae un rayo mágico: ${h.dano} de daño y ${Math.round(h.lento * 100)}% más lentos por ${h.lentoDur} s.`; } },
  // Seba: canaliza 2 s y dispara un proyectil que arrastra a los enemigos hacia su centro (50 una vez al ser arrastrado). Al final de su rango
  // estalla en una esfera: 120 y aturde 1 s.
  esferaClare: { nombre: 'Esfera arcana', glifo: 'esferaClare', cd: 50, cdFijo: true, ulti: true, canal: 2, alcance: 420, vel: 150, arrastre: 90, tiraFuera: 80, tiraDentro: 230, radioDentro: 45, queda: 1.5, /* Seba (r4): succiona menos afuera y más fuerte adentro; el estallido queda 1,5 s */ danoArrastre: 60, radio: 105, /* Seba (r3): estallido 5% más grande */ dano: 155,   /* Seba (r2): arrastre 50 → 60, estallido 120 → 155 */ aturde: 1,   // (C) cd, velocidad y fuerza del arrastre · Seba: alcance 420, arrastra a 90, estalla en 100
    desc: () => { const h = HABILIDADES.esferaClare; return `Canalizas ${h.canal} s quieta (se corta si te aturden o silencian) y lanzas una esfera lenta que recorre distancia ${DIST(h.alcance)}. Arrastra hacia su centro a los enemigos cercanos, más fuerte cuanto más cerca están: ${h.danoArrastre} de daño la primera vez. Al final estalla en un radio ${RADIO(h.radio)}: ${h.dano} de daño y aturde ${h.aturde} s. El estallido queda ${fmtN(h.queda)} s y daña igual a quien lo toque.`; } },
});

Object.assign(PASIVAS, {
  // Seba: recibir daño de habilidades le da 1 espíritu de su primera habilidad. Cada 15 s.
  grimorioClare: { nombre: 'Grimorio vivo', glifo: 'grimorioClare', cd: 15,
    desc: `Cuando una habilidad enemiga te daña, ganas 1 espíritu (máximo 5). Una vez cada 15 s.` },
});

CATEGORIAS.clare = 'dano';   // Seba: Daño

Object.assign(GUIAS, {
  espiritusClare: { tipo: 'propio', r: 90 }, rayoClare: { tipo: 'punto', alcance: 260, r: 50 }, esferaClare: { tipo: 'linea', alcance: 420, ancho: 90 },
});

{
  const h = HEROES.clare;
  h.velocidad = Math.round(h.velocidad * RITMO.movimiento);
  h.recarga = Math.round((Math.round(h.recarga * RITMO.recarga * 100) / 100 + 0.2) * 100) / 100;
  h.ultiCarga = Math.round(h.ultiCarga * CONFIG.ULTI_REQUISITO);
}

class ClareGame {   // métodos de Clare (se copian a Game.prototype)
  esClare(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'clare'); }

  // ---- Hab 1: Espíritus del grimorio (canaliza 1 s quieta)
  espiritusClare(p, h) {
    const own = p.id;
    const z = { id: this.nextId++, kind: 'canalClare', x: p.x, y: p.y, r: 0, t: h.canal, total: h.canal, owner: own,
      tick: (z) => { const q = this.players.get(own); if (!q || !q.alive || !q.fx.canalEspiritusClare || q.fx.aturdido || q.fx.silence) { z.t = 0; z.cancelado = true; return; } z.x = q.x; z.y = q.y; },
      fin: () => {
        const q = this.players.get(own);
        if (q && q.fx) delete q.fx.canalEspiritusClare;
        if (z.cancelado || !q || !q.alive) return;
        q.espiritusClare = h.n; q.espCdClare = 0.2; this.metaDirty = true;
        this.emit({ k: 'espiritusClareSalen', id: own, x: q.x | 0, y: q.y | 0 });
      } };
    this.zones.push(z);
    this.aplicarEfecto(p, 'canalEspiritusClare', { t: h.canal + 0.1, zona: z });
  }
  ganaEspirituClare(p) {
    const h = HABILIDADES.espiritusClare;
    if (!p || !p.alive) return;
    if ((p.espiritusClare || 0) >= h.n) return;
    p.espiritusClare = (p.espiritusClare || 0) + 1; this.metaDirty = true;
    this.emit({ k: 'espirituClareVuelve', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  tickClare(p, dt) {
    if (p.grimorioCdClare > 0) p.grimorioCdClare = Math.max(0, p.grimorioCdClare - dt);
    if (!p.alive || !(p.espiritusClare > 0) || p.fx.canalEspiritusClare) return;
    const h = HABILIDADES.espiritusClare;
    p.espCdClare = (p.espCdClare || 0) - dt;
    if (p.espCdClare > 0) return;
    const e = this.nearestEnemy(p, h.radio);
    if (!e) { p.espCdClare = 0; return; }
    p.espCdClare = h.cada;   // sale uno, con espera entre uno y otro
    p.espiritusClare--; this.metaDirty = true;
    const own = p.id, o = { x: p.x - Math.cos(p.facing || 0) * 12, y: p.y - 14 };   // Seba (r2): salen desde su espalda
    let objId = e.id, objU = e.esUnidad ? e : null;
    this.zones.push({ id: this.nextId++, kind: 'espirituClare', x: o.x, y: o.y, r: 6, t: 3, total: 3, owner: own,
      tick: (z, dt) => {
        dt = dt || 1 / 30;
        let obj = objU ? (objU.alive ? objU : null) : this.players.get(objId);
        if (!obj || !obj.alive) { obj = this.nearestEnemy({ x: z.x, y: z.y, id: own, owner: own, esUnidad: true, fx: {} }, h.radio * 1.5); if (!obj) { z.t = 0; return; } objId = obj.id; objU = obj.esUnidad ? obj : null; }   // busca otro
        const dx = obj.x - z.x, dy = obj.y - z.y, d = Math.hypot(dx, dy), paso = h.vel * RITMO.proyectil * dt;
        z.a = +Math.atan2(dy, dx).toFixed(2);
        if (d <= paso + (obj.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) {
          const q = this.players.get(own);
          this.damage(obj, h.dano, q || null, { tipo: 'mag', desde: z });
          this.emit({ k: 'espirituClarePega', x: obj.x | 0, y: obj.y | 0 });
          if (!obj.alive && q) this.ganaEspirituClare(q);   // Seba: si mata, vuelve uno
          z.t = 0; return;
        }
        z.x += dx / d * paso; z.y += dy / d * paso;
      } });
  }

  // Gancho en damage(): pasiva — daño de habilidad enemiga le da 1 espíritu (cada 15 s)
  danoClare(target, amt, src, o) {
    if (!this.esClare(target) || o.basico || !src || amt <= 0 || (target.grimorioCdClare || 0) > 0) return amt;
    const sid = src.esUnidad ? src.owner : src.id;
    if (!sid || sid === target.id || this.teamOf(sid) === this.teamOf(target.id)) return amt;
    if ((target.espiritusClare || 0) >= HABILIDADES.espiritusClare.n) return amt;
    target.grimorioCdClare = PASIVAS.grimorioClare.cd;
    this.ganaEspirituClare(target);
    return amt;
  }

  // ---- Hab 2: Rayo arcano
  rayoClare(p, h) {
    let c = { x: p.x, y: p.y };
    if (this._apunte) { const d = this.distApunte(h.alcance); c = { x: p.x + Math.cos(this._apunte.a) * d, y: p.y + Math.sin(this._apunte.a) * d }; }
    else { const t = this.target(p, h.alcance); if (t) c = { x: t.x, y: t.y }; }
    this.clampWall(c);
    const own = p.id;
    this.zones.push({ id: this.nextId++, kind: 'rayoClare', x: c.x, y: c.y, r: h.radio, t: h.espera, total: h.espera, owner: own,
      tick: () => {},
      fin: () => {
        const q = this.players.get(own);
        for (const e of this.enemigos(own)) {
          if (!e.alive || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || (e.capaRonin || 0) || Math.hypot(e.x - c.x, e.y - c.y) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          this.damage(e, h.dano, q || null, { tipo: 'mag' });
          if (e.alive) this.aplicarEfecto(e, 'slow', { t: h.lentoDur, mult: 1 - h.lento, k: 'rayoClare' });
        }
        this.emit({ k: 'rayoClareCae', x: c.x | 0, y: c.y | 0 });
      } });
    this.emit({ k: 'lanzaClare', id: own, x: p.x | 0, y: p.y | 0, a: +Math.atan2(c.y - p.y, c.x - p.x).toFixed(2) });
  }

  // ---- Ulti: Esfera arcana (canaliza 2 s quieta; después sale la esfera)
  esferaClare(p, h) {
    const own = p.id, a = this._apunte ? this._apunte.a : (p.facing || 0);
    p.facing = a;
    const z = { id: this.nextId++, kind: 'canalClare', x: p.x, y: p.y, r: 0, t: h.canal, total: h.canal, owner: own, a: +a.toFixed(2), u: 1,
      tick: (z) => { const q = this.players.get(own); if (!q || !q.alive || !q.fx.canalEsferaClare || q.fx.aturdido || q.fx.silence) { z.t = 0; z.cancelado = true; return; } z.x = q.x; z.y = q.y; },
      fin: () => {
        const q = this.players.get(own);
        if (q && q.fx) delete q.fx.canalEsferaClare;
        if (z.cancelado || !q || !q.alive) return;
        this.lanzaEsferaClare(q, a, h);
      } };
    this.zones.push(z);
    this.aplicarEfecto(p, 'canalEsferaClare', { t: h.canal + 0.1, zona: z });
  }
  lanzaEsferaClare(p, a, h) {
    const own = p.id, ca = Math.cos(a), sa = Math.sin(a), dur = h.alcance / (h.vel * RITMO.proyectil);
    const arrastrados = new Set();
    const z = { id: this.nextId++, kind: 'esferaClare', x: p.x + ca * 20, y: p.y + sa * 20, r: h.arrastre, t: dur, total: dur, owner: own, a: +a.toFixed(2),
      tick: (z, dt) => {
        dt = dt || 1 / 30;
        z.x += ca * h.vel * RITMO.proyectil * dt; z.y += sa * h.vel * RITMO.proyectil * dt;
        const q = this.players.get(own);
        for (const e of this.jugadoresEnemigos(own)) {   // arrastra hacia su centro
          if (!e.alive || (e.capaRonin || 0)) continue;
          const dx = z.x - e.x, dy = z.y - e.y, d = Math.hypot(dx, dy);
          if (d > h.arrastre + CONFIG.RADIO_JUGADOR || d < 2) continue;
          const f = Math.min(d, (d <= h.radioDentro ? h.tiraDentro : h.tiraFuera) * RITMO.movimiento * dt);
          e.x += dx / d * f; e.y += dy / d * f; this.clampWall(e);
          if (!arrastrados.has(e.id)) { arrastrados.add(e.id); this.damage(e, h.danoArrastre, q || null, { tipo: 'mag', ulti: true }); this.emit({ k: 'esferaClareTira', x: e.x | 0, y: e.y | 0, id: e.id }); }   // Seba: 50 una vez
        }
      },
      fin: () => {   // estalla al final del recorrido
        const golpeados = new Set(), ex = z.x, ey = z.y;
        const pega = () => {   // a todos los que estén dentro y no hayan recibido el estallido
          const q = this.players.get(own);
          for (const e of this.enemigos(own)) {
            if (!e.alive || golpeados.has(e.id) || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || (e.capaRonin || 0) || Math.hypot(e.x - ex, e.y - ey) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
            golpeados.add(e.id);
            this.damage(e, h.dano, q || null, { tipo: 'mag', ulti: true });
            if (e.alive) { this.aplicarEfecto(e, 'aturdido', { t: h.aturde }); if (!e.esUnidad) this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'ATURDIDO', id: e.id }); }
          }
        };
        pega();
        this.zones.push({ id: this.nextId++, kind: 'estallidoClare', x: ex, y: ey, r: h.radio, t: h.queda, total: h.queda, owner: own, tick: pega });   // Seba (r4): el estallido queda 1,5 s; quien lo toque recibe el daño (una vez)
        this.emit({ k: 'esferaClareEstalla', x: ex | 0, y: ey | 0, r: h.radio });
      } };
    this.zones.push(z);
    this.emit({ k: 'lanzaClare', id: own, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
  }

  // Snapshot (índice 108): 0–7 espíritus que la acompañan · 8 canaliza los espíritus · 16 canaliza la ulti · 32·n avance del canal
  snapClare(p) {
    if (!this.esClare(p)) return 0;
    const fx = p.fx || {};
    const c = fx.canalEsferaClare || fx.canalEspiritusClare, zc = c && c.zona, prog = zc && zc.total ? Math.max(0, Math.min(1, 1 - zc.t / zc.total)) : 0;
    return Math.min(7, p.espiritusClare || 0) | (fx.canalEspiritusClare ? 8 : 0) | (fx.canalEsferaClare ? 16 : 0) | (Math.round(prog * 31) << 5);   // 32·n: avance de la canalización (0–31)
  }
}
for (const k of Object.getOwnPropertyNames(ClareGame.prototype)) if (k !== 'constructor') Game.prototype[k] = ClareGame.prototype[k];
