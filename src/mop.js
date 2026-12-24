// =====================================================================
//  LOLA — MOP (Seba 16-12). Muñeco de cabeza blanca, ojos negros y cara
//  neutra; chaleco, corbata y abrigo largo, solo en blanco y negro.
//  Cambia entre katana y dos dagas. Números (C) = propuestos por Claude.
// =====================================================================

Object.assign(HEROES, {
  mop: {
    casa: 'errantes',   // Seba
    nombre: 'Mop', rol: 'Asesino · dos armas', fondo: 'mop', arma: 'ninguna',
    desc: 'Muñeco silencioso de cabeza cosida. Alterna su katana y dos dagas, corta a través de sus rivales o salta a su espalda, y como último recurso se deshace en un estallido.',
    vida: 360, dano: 28, recarga: 1.52, ultiCarga: 300, velocidad: 150,   // Seba: vida 360; katana 28 · (C) recarga 1,52 base → 2,1 s en el juego; velocidad
    ataque: { tipo: 'melee', rango: 58, arco: 100 },
    habs: ['armaMop', 'tecnicaMop', 'finalMop'],
    pasiva: 'hiloMop',
  },
});

Object.assign(HABILIDADES, {
  // Seba: cambia entre katana (28 de daño, recarga más lenta) y dos dagas (15 de daño, 2 cargas, recarga más rápida).
  armaMop: { nombre: 'Katana o dagas', glifo: 'armaMop', cd: 3, cdFijo: true, katanaDano: 28, katanaRecarga: 2.1, dagasDano: 15, dagasRecarga: 1.1, dagasCargas: 2,   // Seba (16-12): katana 3 cargas de 2,1 s, dagas 2 de 1,1 s, 3 s para volver a cambiar
    desc: () => { const h = HABILIDADES.armaMop; return `Cambias de arma. Katana: ${h.katanaDano} de daño por golpe, ${CONFIG.CARGAS} cargas que se recuperan en ${fmtN(h.katanaRecarga)} s. Dagas: ${h.dagasDano} de daño por golpe, ${h.dagasCargas} cargas que se recuperan en ${fmtN(h.dagasRecarga)} s.`; } },
  // Seba: cambia según el arma. Las dos canalizan 1,25 s.
  // Katana: un corte que cruza (como Azka o Takichi): 25% de la vida actual de los enemigos alcanzados y 20% más lentos por 2 s.
  // Dagas: salta; al primer enemigo que alcanza, aparece a su espalda y lo apuñala con las dos: 50, 20% más lento 2 s y veneno de 60 en 2 s.
  tecnicaMop: { nombre: 'Técnica del muñeco', glifo: 'tecnicaMop', cd: 9, cdFijo: true, canal: 1.25, alcanceCorte: 220, ancho: 30, pct: 0.25, alcanceSalto: 260, dano: 50, veneno: 60, venenoDur: 2, lento: 0.2, lentoDur: 2,   // (C) cd, alcances y ancho del corte
    desc: () => { const h = HABILIDADES.tecnicaMop; return `Canalizas ${fmtN(h.canal)} s quieto (se corta si te aturden o silencian). Con la katana cruzas de un corte a distancia ${DIST(h.alcanceCorte)}: cada enemigo que atraviesas pierde el ${Math.round(h.pct * 100)}% de su vida actual y queda ${Math.round(h.lento * 100)}% más lento por ${h.lentoDur} s. Con las dagas saltas a distancia ${DIST(h.alcanceSalto)}: al primer enemigo que alcanzas apareces a su espalda y lo apuñalas: ${h.dano} de daño, ${Math.round(h.lento * 100)}% más lento por ${h.lentoDur} s y veneno de ${h.veneno} de daño en ${h.venenoDur} s.`; } },
  // Seba: canaliza 1,5 s y se quita toda su vida actual para hacer el 75% de ella como daño en área. Su muerte no cuenta como kill del rival.
  finalMop: { nombre: 'Descoser', glifo: 'finalMop', cd: 60, cdFijo: true, ulti: true, canal: 1.5, pct: 0.75, radio: 130,   // (C) cd y radio mediano
    desc: () => { const h = HABILIDADES.finalMop; return `Canalizas ${fmtN(h.canal)} s quieto (se corta si te aturden o silencian) y te descoses: pierdes toda tu vida y los enemigos en un radio ${RADIO(h.radio)} reciben el ${Math.round(h.pct * 100)}% de ella como daño. Tu muerte no cuenta como baja para el rival.`; } },
});

Object.assign(PASIVAS, {
  // Seba: los ataques básicos ralentizan 1% por golpe, hasta 10%. Decae con el tiempo.
  hiloMop: { nombre: 'Hilos sueltos', glifo: 'hiloMop', por: 0.01, max: 10, aguanta: 2, baja: 1,   // (C) a los 2 s sin golpe pierde 1% por segundo
    desc: `Cada ataque básico deja al enemigo 1% más lento, hasta 10%. Tras 2 s sin golpearlo, pierde 1% por segundo.` },
});

CATEGORIAS.mop = 'dano';   // Seba: Daño

Object.assign(GUIAS, {
  armaMop: { tipo: 'propio', r: 30 }, tecnicaMop: { tipo: 'linea', alcance: 240, ancho: 30 }, finalMop: { tipo: 'propio', r: 130 },
});

{
  const h = HEROES.mop;
  h.velocidad = Math.round(h.velocidad * RITMO.movimiento);
  h.recarga = Math.round((Math.round(h.recarga * RITMO.recarga * 100) / 100 + 0.2) * 100) / 100;
  h.ultiCarga = Math.round(h.ultiCarga * CONFIG.ULTI_REQUISITO);
}

class MopGame {   // métodos de Mop (se copian a Game.prototype)
  esMop(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'mop'); }

  // ---- Hab 1: cambia de arma (daño, recarga y cargas del básico)
  armaMop(p, h) {
    p.armaMop = p.armaMop === 'dagas' ? 'katana' : 'dagas';
    this.aplicaArmaMop(p);
    p.cargas = Math.min(p.cargas, cargasMax(p));
    this.metaDirty = true;
    this.emit({ k: 'cambiaArmaMop', id: p.id, x: p.x | 0, y: p.y | 0, d: p.armaMop === 'dagas' ? 1 : 0 });
  }
  aplicaArmaMop(p) {
    const h = HABILIDADES.armaMop, d = p.armaMop === 'dagas';
    p.st.dano = d ? h.dagasDano : h.katanaDano;
    p.st.recarga = d ? h.dagasRecarga : h.katanaRecarga;
  }

  // ---- Hab 2: canaliza 1,25 s quieto; después, corte (katana) o salto a la espalda (dagas)
  tecnicaMop(p, h) {
    const own = p.id, a = this._apunte ? this._apunte.a : (p.facing || 0), dagas = p.armaMop === 'dagas';
    p.facing = a;
    const z = { id: this.nextId++, kind: 'canalMop', x: p.x, y: p.y, r: 0, t: h.canal, total: h.canal, owner: own, a: +a.toFixed(2), w: dagas ? 1 : 0,
      tick: (z) => { const q = this.players.get(own); if (!q || !q.alive || !q.fx.canalMop || q.fx.aturdido || q.fx.silence) { z.t = 0; z.cancelado = true; return; } z.x = q.x; z.y = q.y; },
      fin: () => {
        const q = this.players.get(own);
        if (q && q.fx) delete q.fx.canalMop;
        if (z.cancelado || !q || !q.alive) return;
        if (dagas) this.saltoMop(q, a, h); else this.corteMop(q, a, h);
      } };
    this.zones.push(z);
    this.aplicarEfecto(p, 'canalMop', { t: h.canal + 0.1, zona: z });
  }
  // enemigos (héroes e invocaciones) cerca del segmento, ordenados por cuánto avanzan en él
  enLineaMop(p, a, largo, ancho) {
    const ca = Math.cos(a), sa = Math.sin(a), out = [];
    for (const e of this.enemigos(p.id)) {
      if (!e.alive || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || (e.capaRonin || 0) !== (p.capaRonin || 0)) continue;
      const dx = e.x - p.x, dy = e.y - p.y, t = dx * ca + dy * sa;
      if (t < -10 || t > largo + 10) continue;
      if (Math.abs(-dx * sa + dy * ca) > ancho + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
      out.push({ e, t });
    }
    return out.sort((u, v) => u.t - v.t);
  }
  corteMop(p, a, h) {   // Katana: cruza de un corte
    const x0 = p.x, y0 = p.y, fin = { x: p.x + Math.cos(a) * h.alcanceCorte, y: p.y + Math.sin(a) * h.alcanceCorte };
    this.clampWall(fin);
    const largo = Math.hypot(fin.x - x0, fin.y - y0);
    for (const { e } of this.enLineaMop(p, a, largo, h.ancho)) {
      this.damage(e, Math.max(1, Math.round(e.hp * h.pct)), p, { tipo: 'fis', pct: true });
      if (e.alive) this.aplicarEfecto(e, 'slow', { t: h.lentoDur, mult: 1 - h.lento, k: 'tecnicaMop' });
    }
    p.x = fin.x; p.y = fin.y; this.clampWall(p);
    this.emit({ k: 'corteMop', id: p.id, x: x0 | 0, y: y0 | 0, x2: p.x | 0, y2: p.y | 0 });
  }
  saltoMop(p, a, h) {   // Dagas: salta y aparece a la espalda del primero que alcanza
    const x0 = p.x, y0 = p.y, fin = { x: p.x + Math.cos(a) * h.alcanceSalto, y: p.y + Math.sin(a) * h.alcanceSalto };
    this.clampWall(fin);
    const largo = Math.hypot(fin.x - x0, fin.y - y0), primero = this.enLineaMop(p, a, largo, 14)[0];
    if (!primero) { p.x = fin.x; p.y = fin.y; this.clampWall(p); this.emit({ k: 'saltoMop', id: p.id, x: x0 | 0, y: y0 | 0, x2: p.x | 0, y2: p.y | 0 }); return; }
    const e = primero.e, d = (e.esUnidad ? 12 : CONFIG.RADIO_JUGADOR) + CONFIG.RADIO_JUGADOR + 4;
    p.x = e.x + Math.cos(a) * d; p.y = e.y + Math.sin(a) * d; this.clampWall(p);
    p.facing = a + Math.PI;   // mira al apuñalado
    this.emit({ k: 'saltoMop', id: p.id, x: x0 | 0, y: y0 | 0, x2: p.x | 0, y2: p.y | 0 });
    this.damage(e, h.dano, p, { tipo: 'fis' });
    this.emit({ k: 'apunalaMop', id: p.id, x: e.x | 0, y: e.y | 0, a: +(a + Math.PI).toFixed(2) });
    if (!e.alive) return;
    this.aplicarEfecto(e, 'slow', { t: h.lentoDur, mult: 1 - h.lento, k: 'tecnicaMop' });
    const own = p.id; let acum = 0;
    this.zones.push({ id: this.nextId++, kind: 'venenoMop', x: e.x, y: e.y, r: 0, t: h.venenoDur, total: h.venenoDur, owner: own,
      tick: (z, dt) => {
        dt = dt || 1 / 30; acum += dt; z.x = e.x; z.y = e.y;
        if (!e.alive) { z.t = 0; return; }
        while (acum >= 0.25) { acum -= 0.25; this.damage(e, h.veneno / h.venenoDur * 0.25, this.players.get(own) || null, { tipo: 'mag', tick: true }); }
      } });
  }

  // ---- Ulti: Descoser (canaliza 1,5 s quieto; se quita toda la vida y hace el 75% como daño en área)
  finalMop(p, h) {
    const own = p.id;
    const z = { id: this.nextId++, kind: 'canalMop', x: p.x, y: p.y, r: 0, t: h.canal, total: h.canal, owner: own, a: 0, w: 2,
      tick: (z) => { const q = this.players.get(own); if (!q || !q.alive || !q.fx.canalFinalMop || q.fx.aturdido || q.fx.silence) { z.t = 0; z.cancelado = true; return; } z.x = q.x; z.y = q.y; },
      fin: () => {
        const q = this.players.get(own);
        if (q && q.fx) delete q.fx.canalFinalMop;
        if (z.cancelado || !q || !q.alive) return;
        const dano = Math.round(q.hp * h.pct);
        for (const e of this.enemigos(own)) {
          if (!e.alive || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || (e.capaRonin || 0) !== (q.capaRonin || 0) || Math.hypot(e.x - q.x, e.y - q.y) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          this.damage(e, dano, q, { tipo: 'mag', ulti: true });
        }
        this.emit({ k: 'descoseMop', x: q.x | 0, y: q.y | 0, r: h.radio });
        q.hp = 0; this.kill(q, q);   // Seba: su muerte no cuenta como baja del rival
      } };
    this.zones.push(z);
    this.aplicarEfecto(p, 'canalFinalMop', { t: h.canal + 0.1, zona: z });
  }

  // Gancho en damage(): pasiva — cada básico de Mop suma 1% de lentitud al enemigo (hasta 10%)
  danoMop(target, amt, src, o) {
    if (!o.basico || !src || src.esUnidad || !this.esMop(src) || target.esUnidad || this.teamOf(target.id) === this.teamOf(src.id)) return amt;
    const P = PASIVAS.hiloMop, hm = target.hiloMop || (target.hiloMop = { n: 0, t: 0 });
    hm.n = Math.min(P.max, hm.n + 1); hm.t = P.aguanta; hm.de = src.id;
    return amt;
  }
  tickMop(p, dt) {   // arma y lentitud de la pasiva sobre los rivales
    if (p.armaMop === 'dagas' && p.st.dano !== HABILIDADES.armaMop.dagasDano) this.aplicaArmaMop(p);
    const P = PASIVAS.hiloMop;
    for (const e of this.jugadoresEnemigos(p.id)) {
      const hm = e.hiloMop;
      if (!hm || hm.de !== p.id || hm.n <= 0) continue;
      hm.t -= dt;
      if (hm.t <= 0) { hm.n--; hm.t = P.baja; }
      if (hm.n > 0 && e.alive) this.aplicarEfecto(e, 'slow', { t: 0.15, mult: 1 - hm.n * P.por, k: 'hiloMop' });
    }
  }

  // Snapshot (índice 109): 1 dagas · 2 canaliza la técnica · 4 canaliza la ulti · 8·n avance del canal (0–31)
  snapMop(p) {
    if (!this.esMop(p)) return 0;
    const fx = p.fx || {}, c = fx.canalMop || fx.canalFinalMop, zc = c && c.zona, prog = zc && zc.total ? Math.max(0, Math.min(1, 1 - zc.t / zc.total)) : 0;
    return (p.armaMop === 'dagas' ? 1 : 0) | (fx.canalMop ? 2 : 0) | (fx.canalFinalMop ? 4 : 0) | (Math.round(prog * 31) << 3);
  }
}
for (const k of Object.getOwnPropertyNames(MopGame.prototype)) if (k !== 'constructor') Game.prototype[k] = MopGame.prototype[k];
