// =====================================================================
//  LOLA — MODO «ASEDIO» Y MAPA «FORTALEZA» (Seba 17-12): romper la caja
//  del equipo rival. Reemplaza a Atraco. Fortaleza en ruinas: dos
//  castillos derruidos, azul al norte y rojo al sur (espejo y → −y).
//  Cada castillo tiene un patio con la caja (el cofre del tesoro) y la
//  base detrás (reaparecer y curar). Al patio se entra por el portón,
//  por dos brechas de la muralla o por los costados (bordeando las torres).
//  r2 (Seba 19-12): la caja recibe daño de todo (10% menos de las
//  habilidades); campamentos de bandidos al oeste y al este (1:30): quien
//  los destruye se los gana y marchan contra la caja rival. Tope 10:00: gana la caja con más vida; si están iguales,
//  muerte súbita hasta sacar 1% de ventaja o barrer al rival.
// =====================================================================

CONFIG.ASEDIO = {
  radio: 760,                                   // (C)
  caja: { y: -536, r: 32, cuerpo: 0.9, vida: 3000 },   // cuerpo (Seba 22-12): el choque es 10% más chico que el dibujo, para pisarle el borde   // Seba (20-12): 3% más atrás; más grande (sobre su estrado)         // (C) A (azul) al norte; B es el espejo y → −y
  base: { y: -662, r: 78, cura: 5 },              // (C) como en el Santuario: reaparecer y curar 5/s
  duracion: 600,                                // (C) tope 10:00
  // Muralla del castillo azul [x, y, r] (frena cuerpos y proyectiles, como las rocas). Las de x ≠ 0 se reflejan en x; todo se refleja en y para el rojo
  muralla: [
    [60, -398, 24],                                          // pilares del portón (hueco al medio; r2: +15%)
    [94, -392, 18], [126, -392, 18], [158, -392, 18], [186, -392, 18],   // lienzo de muralla
    [280, -392, 18], [312, -392, 18],                        // (brecha entre 186 y 280; r2: +15%)
    [352, -400, 32],                                         // torre de la esquina, derrumbada
    [392, -458, 22], [403, -480, 20], [413, -500, 20],       // muralla de costado (se rodea por detrás; r2: paso +15%)
  ],
  escombros: [],   // Seba (20-12): sin piedras sueltas en el mapa (solo murallas y torres)   // (C) columnas rotas (r2: sin la estatua del centro ni escombros en el patio)
  arboles: [[330, 40], [140, -235], [560, -265]],  // (C) se reflejan en x y en y
  danoPct: 90,   // Seba (19-12): las habilidades de % de vida (o de ejecución) le hacen 90 a la caja
  resHab: 0.1,   // Seba (19-12): la caja recibe 10% menos de daño de habilidades (de todo lo que no sea un básico)
  // Seba (19-12): campamentos de bandidos al oeste y al este. Aparecen a 1:30; quien los destruye se los gana y salen hacia la caja rival (solo le pegan a la caja)
  campo: { x: 560, aparece: 90, aviso: 15, vuelve: 120, correa: 230, regen: 0.1 },   // (C) posición, aviso, vuelve 2:00 después de destruido, correa y regeneración (% por s) mientras nadie lo ataca
  bandido:   { vida: 125, dano: 10, cada: 1.6, alcance: 34,  vel: 80, r: 10 },   // alcance, velocidad y cuerpo (C)
  arquero:   { vida: 100, dano: 14, cada: 1.4, alcance: 250, vel: 80, r: 10, tiro: 420 },
  catapulta: { vida: 200, dano: 22, cada: 2.2, alcance: 360, vel: 55, r: 16, tiro: 300, resHab: 0.1 },
};
const AS = CONFIG.ASEDIO;
const asEspX = (l) => l.flatMap(([x, y, r]) => x ? [[x, y, r], [-x, y, r]] : [[x, y, r]]);
const asEspY = (l) => l.flatMap(([x, y, r]) => y ? [[x, y, r], [x, -y, r]] : [[x, y, r]]);
// Dibujo de los lienzos de muralla [x1, y1, x2, y2, medio grosor] (del lado azul; se reflejan en x y en y). Los frenan los círculos de arriba
const AS_LIENZOS = [[78, -392, 204, -392, 17], [264, -392, 330, -392, 17], [376, -430, 420, -514, 16]];
const AS_ROCAS = asEspY(asEspX([...AS.muralla, ...AS.escombros]));
const AS_ARBOLES = asEspY(asEspX(AS.arboles.map(([x, y]) => [x, y, 1]))).map(([x, y]) => [x, y]);
// Nodos para que los bots rodeen murallas y escombros
const AS_NODOS = asEspY(asEspX([[0, -350, 1], [0, -450, 1], [233, -350, 1], [233, -440, 1], [470, -440, 1], [470, -560, 1], [380, -600, 1], [200, -560, 1],
  [130, -300, 1], [330, -300, 1], [120, 0, 1], [300, -60, 1], [560, -60, 1], [0, -130, 1], [0, -580, 1]])).map(([x, y]) => [x, y]);
// Efectos que sí toman la caja (daño en el tiempo y marcas); nada de control
const AS_FX_CAJA = new Set(['burn', 'dot', 'veneno', 'fuegoAzul', 'dotsInst', 'vulneraReuk', 'marcaIkik', 'marcaMiller', 'marcaLire', 'marcaPippin', 'quemaZeek', 'petroleoZeek',
  'venenoJuice', 'toxinaJuice', 'marcado', 'bombaPegada', 'vuln', 'vulnAntena', 'gotaZeal', 'olaMarca', 'corrupcionArkion', 'sentenciaReuk']);
const AS_TROPA = { bandidoAs: 'bandido', arqueroAs: 'arquero', catapultaAs: 'catapulta' };
UNIDADES.cajaAsedio = { vel: 0 };   // la mueve (y la deja quieta) este archivo
for (const k in AS_TROPA) UNIDADES[k] = { vel: AS[AS_TROPA[k]].vel };
// Lugar de cada tropa en su campamento (desde el centro, «hacia el medio» = −x en el del este)
const AS_LUGARES = [['bandidoAs', -50, -30], ['bandidoAs', -50, 30], ['arqueroAs', 0, -18], ['catapultaAs', 40, 22]];

Object.assign(Game.prototype, {
  asBase(eq) { return { x: 0, y: eq === 'A' ? AS.base.y : -AS.base.y }; },
  asCajaPos(eq) { return { x: 0, y: eq === 'A' ? AS.caja.y : -AS.caja.y }; },
  iniciarAsedio() {
    this.as = null;
    if (!esAsedio(this.mapa)) return;
    this.objetivos = null;   // sin círculos: se gana rompiendo la caja
    this.as = { cajas: {}, subita: false, motivo: null, tiros: [],
      campos: [-1, 1].map(s => ({ s, x: s * AS.campo.x, y: 0, sale: AS.campo.aparece, avisado: false, tropas: [], agroT: -9 })) };
    for (const eq of ['A', 'B']) {
      const { x, y } = this.asCajaPos(eq);
      const u = { id: this.nextId++, kind: 'cajaAsedio', esUnidad: true, mapaU: true, cajaAsedio: true, asU: true, alive: true, owner: eq, x, y, x0: x, y0: y,
        hp: AS.caja.vida, maxHp: AS.caja.vida, facing: eq === 'A' ? Math.PI / 2 : -Math.PI / 2, fx: {}, kbx: 0, kby: 0, t: 0, dur: 0, cd: 0 };
      this.units.push(u);
      this.as.cajas[eq] = u;
    }
  },
  // Lo llama damage() para la caja y las tropas de los campamentos.
  // Seba (19-12): la caja recibe daño de todo; lo que no sea un básico de héroe (ni una tropa) le llega con 10% menos
  asDanoCaja(u, amt, src, o) {
    if (!src) return 0;
    const eqSrc = this.teamOf(src.esUnidad ? src.owner : src.id);
    if (eqSrc === u.owner) return 0;   // nada de daño entre aliados
    if (u.owner === 'N' && u.campo) { u.campo.agroT = this.combatTime; if (!src.esUnidad || !AS_TROPA[src.kind]) u.campo.ultimo = eqSrc; }   // el campamento se defiende
    if (u.cajaAsedio && (o.pct || o.ejecucion)) return AS.danoPct;   // Seba (19-12): toda habilidad de porcentaje le hace 90 a la caja
    const tropa = src.esUnidad && AS_TROPA[src.kind];
    const basico = !src.esUnidad && o.basico && !o.tick;
    const res = u.cajaAsedio ? AS.resHab : u.kind === 'catapultaAs' ? AS.catapulta.resHab : 0;
    return basico || tropa ? amt : amt * (1 - res);
  },
  asMuere(u, killer) {
    const S = this.as;
    if (!S || this.objGanador) return;
    if (u.cajaAsedio) { this.emit({ k: 'boom', x: u.x | 0, y: u.y | 0, r: 70 }); this.asGana(u.owner === 'A' ? 'B' : 'A', 'caja'); return; }
    const C = u.campo;
    this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0 });
    if (!C || u.owner !== 'N') return;
    const eqK = killer ? this.teamOf(killer.esUnidad ? killer.owner : killer.id) : C.ultimo;
    if (eqK === 'A' || eqK === 'B') C.ultimo = eqK;
    if (C.tropas.some(q => q.alive && q.owner === 'N')) return;
    // Campamento destruido: se une al equipo que dio el último golpe y marcha contra la caja rival
    C.tropas = []; C.sale = this.combatTime + AS.campo.vuelve; C.avisado = false;
    const eq = C.ultimo;
    if (eq !== 'A' && eq !== 'B') return;
    for (const [kind, dx, dy] of AS_LUGARES) C.tropas.push(this.asTropa(kind, eq, C.x - C.s * dx, C.y + dy, null));
    this.emit({ k: 'anuncio', s: `¡LOS BANDIDOS DEL ${C.s < 0 ? 'OESTE' : 'ESTE'} SE UNEN AL EQUIPO ${eq === 'A' ? 'AZUL' : 'ROJO'}!` });
  },
  asTropa(kind, owner, x, y, campo) {
    const T = AS[AS_TROPA[kind]];
    const u = { id: this.nextId++, kind, esUnidad: true, mapaU: true, asU: true, alive: true, owner, neutral: owner === 'N', campo, x, y, x0: x, y0: y,
      hp: T.vida, maxHp: T.vida, facing: x > 0 ? Math.PI : 0, fx: {}, kbx: 0, kby: 0, t: 0, dur: 0, cd: 0.5 + Math.random() * 0.5, carga: 0, tipo: owner === 'N' ? 'neutral' : 'aliado' };
    this.units.push(u);
    return u;
  },
  // Tropas: los neutrales se quedan en su campamento y se defienden; los aliados van a la caja rival y solo le pegan a ella
  asTropas(dt) {
    const S = this.as, CF = AS.campo;
    for (const C of S.campos) {
      if (!C.tropas.length) {
        const falta = C.sale - this.combatTime;
        if (!C.avisado && falta <= CF.aviso && falta > 0) { C.avisado = true; if (C.s < 0) this.emit({ k: 'anuncio', s: `LOS BANDIDOS ACAMPAN EN ${CF.aviso} S`, chico: true }); }
        if (falta <= 0) {
          C.agroT = -9; C.ultimo = null;
          C.tropas = AS_LUGARES.map(([kind, dx, dy]) => this.asTropa(kind, 'N', C.x - C.s * dx, C.y + dy, C));
          if (C.s < 0) this.emit({ k: 'anuncio', s: '¡BANDIDOS EN EL OESTE Y EL ESTE! DESTRÚYELOS Y MARCHARÁN CONTIGO' });
        }
      }
    }
    for (const u of this.units) {
      if (!u.alive || !AS_TROPA[u.kind]) continue;
      this.tickEfectos(u, dt);
      if (!u.alive) continue;
      const T = AS[AS_TROPA[u.kind]], quieto = u.fx.aturdido || u.fx.encantado;
      u.cd -= dt;
      if (u.carga > 0) { u.carga -= dt; if (u.carga <= 0) this.asGolpe(u, T); continue; }
      let obj = null, gx, gy;
      if (u.owner === 'N') {
        const C = u.campo, agro = this.combatTime - C.agroT < 4;
        if (agro) {   // pelea con lo que tenga cerca dentro de la correa del campamento
          let bd = 1e9;
          for (const q of this.enemigos('N', false)) {
            if (!q.alive || q.asU || q.kind === 'muro' || (q.esUnidad && UNIDADES[q.kind]?.invulnerable)) continue;
            if (!q.esUnidad && q.fx && q.fx.invisible && !q.fx.expuesto) continue;
            if (Math.hypot(q.x - C.x, q.y - C.y) > CF.correa + 60) continue;
            const d = dist(q, u); if (d < bd) { bd = d; obj = q; }
          }
        }
        if (!obj) { gx = u.x0; gy = u.y0; if (!agro && u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * CF.regen * dt); }
      } else {
        const c = S.cajas[u.owner === 'A' ? 'B' : 'A'];
        if (c.alive) obj = c;
        else { gx = u.x; gy = u.y; }
      }
      const alc = obj ? T.alcance + (obj.cajaAsedio ? AS.caja.r : obj.esUnidad ? 10 : CONFIG.RADIO_JUGADOR) : 0;
      if (obj && dist(obj, u) <= alc && asLibre(u.x, u.y, obj.x, obj.y, 2)) {
        u.facing = Math.atan2(obj.y - u.y, obj.x - u.x);
        if (u.cd <= 0 && !quieto) { u.cd = T.cada; u.carga = 0.3; u.obj = obj; }
        continue;
      }
      if (obj) { gx = obj.x; gy = obj.y; }
      if (quieto || !Number.isFinite(gx)) continue;
      if (Math.hypot(gx - u.x, gy - u.y) < 4) continue;
      u.asT = (u.asT || 0) - dt;
      if (u.asT <= 0 || !u.asWp || Math.hypot(u.asMeta[0] - gx, u.asMeta[1] - gy) > 60) { u.asWp = asRuta(u, gx, gy); u.asMeta = [gx, gy]; u.asT = 0.5; }
      const [wx, wy] = Math.hypot(u.asWp[0] - u.x, u.asWp[1] - u.y) < 20 ? [gx, gy] : u.asWp, d = Math.hypot(wx - u.x, wy - u.y);
      const vel = T.vel * RITMO.movimiento * (u.fx.slow ? u.fx.slow.mult : 1);
      if (d > 1) { u.x += (wx - u.x) / d * Math.min(d, vel * dt); u.y += (wy - u.y) / d * Math.min(d, vel * dt); u.facing = Math.atan2(wy - u.y, wx - u.x); }
      asFueraRocas(u, T.r);
      this.clampWall(u);
    }
    // Flechas y piedras en vuelo: el daño llega al caer
    for (const t of S.tiros) { t.t -= dt; if (t.t <= 0 && t.obj.alive) { this.damage(t.obj, t.dmg, t.src, { tipo: 'fis' }); if (t.piedra) this.emit({ k: 'poof', x: t.obj.x | 0, y: t.obj.y | 0 }); } }
    S.tiros = S.tiros.filter(t => t.t > 0);
  },
  asGolpe(u, T) {
    const o = u.obj;
    if (!o || !o.alive || !u.alive) return;
    if (u.kind === 'bandidoAs') { this.damage(o, T.dano, u, { tipo: 'fis' }); return; }
    const piedra = u.kind === 'catapultaAs', d = dist(o, u), dur = Math.max(0.15, d / T.tiro);
    this.as.tiros.push({ t: dur, obj: o, src: u, dmg: T.dano, piedra });
    // Solo dibujo: el tiro vuela como una zona (flecha recta o piedra en parábola)
    this.zones.push({ id: this.nextId++, kind: 'tiroAs', x: u.x, y: u.y, ox: u.x, oy: u.y, r: 0, t: dur, total: dur, owner: u.owner, w: piedra ? 2 : 1,
      a: Math.atan2(o.y - u.y, o.x - u.x), tx: o.x, ty: o.y,
      tick: (z) => { const k = 1 - Math.max(0, z.t) / z.total; z.x = z.ox + (z.tx - z.ox) * k; z.y = z.oy + (z.ty - z.oy) * k; } });
  },
  // Juice (Seba 19-12): la caja recibe el dardo y su nube; contagia a los aliados de la caja que estén cerca (a ella no se le contagia)
  asVenenoCaja(u, dt) {
    const v = u.fx.venenoJuice;
    if (v) {
      const H = HABILIDADES.dardoJuice;
      for (const q of this.players.values()) {
        if (!q.alive || q.fx.venenoJuice || this.teamOf(q.id) !== u.owner) continue;
        q.contagioJuice = q.contagioJuice || {};
        if (dist(q, u) <= H.contagio + AS.caja.r) { q.contagioJuice[u.id] = (q.contagioJuice[u.id] || 0) + dt; if (q.contagioJuice[u.id] >= H.espera) { q.contagioJuice = {}; this.envenenaJuice(q, v.de); this.emit({ k: 'contagioJuice', x: q.x | 0, y: q.y | 0, x2: u.x | 0, y2: u.y | 0 }); } }
        else delete q.contagioJuice[u.id];
      }
    }
    const t = u.fx.toxinaJuice;
    if (t) { const P = PASIVAS.toxinaJuice, ju = this.players.get(t.de); t.prox = (t.prox || 0) - dt; while (t.prox <= 0) { t.prox += P.cada; if (ju) this.damage(u, P.tick, ju, { tipo: 'mag', tick: true, silencioso: true }); } }
  },
  asPct(eq) { const u = this.as.cajas[eq]; return u.alive ? u.hp / u.maxHp : 0; },
  updateAsedio(dt) {
    const S = this.as;
    if (!S || this.objGanador) return;
    const cuerpos = [];   // los héroes chocan con la caja en chocarRocas (así los que pasan muros —ulti de Argus, jetpack, túnel— también la pasan)
    for (const p of this.players.values()) {
      if (!p.alive) continue;
      const b = this.asBase(this.teamOf(p.id));   // parado en su base, cura 5 de vida por segundo
      if (Math.hypot(p.x - b.x, p.y - b.y) <= AS.base.r) this.heal(p, AS.base.cura * dt);
    }
    for (const q of this.units) if (q.alive && (!q.mapaU || AS_TROPA[q.kind]) && UNIDADES[q.kind] && UNIDADES[q.kind].vel > 0) cuerpos.push([q, 10]);
    this.asTropas(dt);
    // Cajas: quietas y con cuerpo
    for (const eq of ['A', 'B']) {
      const u = S.cajas[eq];
      if (!u.alive) continue;
      u.x = u.x0; u.y = u.y0; u.kbx = u.kby = 0;
      this.tickEfectos(u, dt);   // daño en el tiempo (el control no le entra: ver aplicarEfecto)
      if (!u.alive) return;
      this.asVenenoCaja(u, dt);
      for (const [e, rad] of cuerpos) {
        const dx = e.x - u.x, dy = e.y - u.y, d = Math.hypot(dx, dy), R = (AS.caja.r + rad - 6) * AS.caja.cuerpo;
        if (d < R) { if (d > 0.01) { e.x = u.x + dx / d * R; e.y = u.y + dy / d * R; } else e.y = u.y + (eq === 'A' ? R : -R); }
      }
    }
    // Tope de tiempo: gana la caja con más vida; si se ven iguales, muerte súbita
    if (this.combatTime < AS.duracion) return;
    const pa = Math.floor(this.asPct('A') * 100 + 1e-6), pb = Math.floor(this.asPct('B') * 100 + 1e-6);
    if (pa !== pb) { this.asGana(pa > pb ? 'A' : 'B', S.subita ? 'subita' : 'tiempo'); return; }
    if (!S.subita) { S.subita = true; this.emit({ k: 'anuncio', s: '¡MUERTE SÚBITA! GANA QUIEN SAQUE 1% DE VENTAJA' }); }
    const vivos = { A: 0, B: 0 }, hay = { A: 0, B: 0 };
    for (const p of this.players.values()) { const e = this.teamOf(p.id); if (!(e in hay)) continue; hay[e]++; if (p.alive) vivos[e]++; }
    for (const eq of ['A', 'B']) { const o = eq === 'A' ? 'B' : 'A'; if (hay[o] && !vivos[o] && vivos[eq]) { this.asGana(eq, 'barrida'); return; } }
  },
  asGana(eq, motivo) {
    this.as.motivo = motivo; this.objGanador = eq;
    const t = { caja: 'ROMPE LA CAJA RIVAL', tiempo: 'TIENE MÁS CAJA', subita: 'SACA LA VENTAJA', barrida: 'BARRE AL RIVAL' }[motivo];
    this.emit({ k: 'anuncio', s: `¡EL EQUIPO ${eq === 'A' ? 'AZUL' : 'ROJO'} ${t}!` });
  },
  asSnap() {
    const S = this.as;
    return { m: [+this.asPct('A').toFixed(3), +this.asPct('B').toFixed(3)], ms: S.subita ? 1 : 0 };
  },
});

let AS_ROCAS_ACT = AS_ROCAS, AS_NODOS_ACT = AS_NODOS, AS_BARRANCO = [];   // los cambia usarMapa (Fortaleza o Mina)
// ---------------------------------------------------------------- bots
function asLibre(ax, ay, bx, by, m) {
  const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L / 14));
  for (let i = 1; i <= n; i++) {
    const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
    if (m > 10) for (const [x1, , x2, , r] of AS_BARRANCO) if (Math.abs(y) < r + m - 4 && x > x1 - r - m + 4 && x < x2 + r + m - 4) return false;   // barranco: solo para caminar
    for (const [cx, cy, r] of AS_ROCAS_ACT) if ((x - cx) * (x - cx) + (y - cy) * (y - cy) < (r + m) * (r + m)) return false;
  }
  return true;
}
// Seba (20-12): la caja choca con los cuerpos igual que un muro: quien atraviesa muros (ulti de Argus, jetpack, túnel de Ikik, Rasho…) la atraviesa
{
  const P = Game.prototype, chocar = P.chocarRocas;
  P.chocarRocas = function (e, rad) {
    chocar.call(this, e, rad);
    if (!this.as || e.capaRonin) return;
    for (const u of Object.values(this.as.cajas)) {
      if (!u.alive) continue;
      const dx = e.x - u.x, dy = e.y - u.y, d = Math.hypot(dx, dy), R = (AS.caja.r + rad - 6) * AS.caja.cuerpo;
      if (d < R) { if (d > 0.01) { e.x = u.x + dx / d * R; e.y = u.y + dy / d * R; } else e.y = u.y + (u.owner === 'A' ? R : -R); }
    }
  };
}
function asFueraRocas(e, rad) {   // saca un cuerpo de las murallas
  for (const [cx, cy, r] of AS_ROCAS_ACT) {
    const dx = e.x - cx, dy = e.y - cy, d = Math.hypot(dx, dy), R = r + rad;
    if (d < R) { if (d > 0.01) { e.x = cx + dx / d * R; e.y = cy + dy / d * R; } else e.y = cy + R; }
  }
}
function asRuta(p, gx, gy) {   // directo si no hay muralla en medio; si no, por los nodos (Dijkstra con visibilidad)
  if (asLibre(p.x, p.y, gx, gy, 16)) return [gx, gy];
  const N = AS_NODOS_ACT, n = N.length, dd = new Array(n).fill(1e9), prev = new Array(n).fill(-1), hecho = new Array(n).fill(false);
  for (let i = 0; i < n; i++) if (asLibre(p.x, p.y, N[i][0], N[i][1], 16)) dd[i] = Math.hypot(N[i][0] - p.x, N[i][1] - p.y);
  const llega = N.map(([x, y]) => asLibre(x, y, gx, gy, 16));
  let mejor = -1, mejorD = 1e9;
  for (let k = 0; k < n; k++) {
    let u = -1; for (let i = 0; i < n; i++) if (!hecho[i] && (u < 0 || dd[i] < dd[u])) u = i;
    if (u < 0 || dd[u] >= 1e9) break;
    hecho[u] = true;
    if (llega[u]) { const t = dd[u] + Math.hypot(gx - N[u][0], gy - N[u][1]); if (t < mejorD) { mejorD = t; mejor = u; } }
    for (let v = 0; v < n; v++) {
      if (hecho[v]) continue;
      const w = Math.hypot(N[v][0] - N[u][0], N[v][1] - N[u][1]);
      if (dd[u] + w < dd[v] && asLibre(N[u][0], N[u][1], N[v][0], N[v][1], 16)) { dd[v] = dd[u] + w; prev[v] = u; }
    }
  }
  if (mejor < 0) return [gx, gy];
  let u = mejor; while (prev[u] >= 0) u = prev[u];
  return N[u];
}
function botAsedio(game, p, target, vida) {
  const S = game.as, inp = p.input, eq = game.teamOf(p.id), rival = eq === 'A' ? 'B' : 'A';
  if (!S) return false;
  inp.a = null;
  // Seba (20-12): alcance real del básico (antes los cuerpo a cuerpo se quedaban pegando sin llegar)
  const at = p.st.ataque, alcance = at.tipo === 'melee' || !at.alcance ? (at.rango || 40) + CONFIG.RADIO_JUGADOR - 8 : at.alcance - 25;
  p.asT = (p.asT || 0) - 1 / 30;
  const ir = (gx, gy) => {
    if (p.asT <= 0 || !p.asWp || Math.hypot(p.asMeta[0] - gx, p.asMeta[1] - gy) > 60) { p.asWp = asRuta(p, gx, gy); p.asMeta = [gx, gy]; p.asT = 0.4; }
    const [wx, wy] = Math.hypot(p.asWp[0] - p.x, p.asWp[1] - p.y) < 20 ? [gx, gy] : p.asWp, d = Math.hypot(wx - p.x, wy - p.y);
    if (d > 8) { inp.mx = (wx - p.x) / d; inp.my = (wy - p.y) / d; } else inp.mx = inp.my = 0;
  };
  const veo = (q) => q && asLibre(p.x, p.y, q.x, q.y, 4);
  const pega = () => !!target && dist(target, p) < alcance && veo(target);
  if (vida < 0.3) { const b = game.asBase(eq); ir(b.x, b.y); inp.atk = pega(); return true; }   // poca vida: a la base
  // Defender: si hay rivales cerca de nuestra caja, la mitad del equipo vuelve
  const mia = S.cajas[eq], suya = S.cajas[rival];
  const mios = [...game.players.values()].filter(q => q.bot && game.teamOf(q.id) === eq).map(q => q.id).sort(), k = Math.max(0, mios.indexOf(p.id));
  const invasores = [...game.players.values()].filter(q => q.alive && game.teamOf(q.id) === rival && dist(q, mia) < 330);
  if (invasores.length && k % 2 === 0) {
    const t = invasores.sort((a, b) => dist(a, p) - dist(b, p))[0];
    if (veo(t) && dist(t, p) < alcance + 120) return false;   // pelea como siempre
    ir(t.x, t.y); inp.atk = pega(); return true;
  }
  // Junto a la caja rival: le pega a la caja (apunta a ella) salvo que un rival lo tenga encima
  const dc = dist(suya, p);
  if (suya.alive && dc < alcance + 60 && vida > 0.4 && asLibre(p.x, p.y, suya.x, suya.y, 4)) {
    const encima = [...game.players.values()].some(q => q.alive && game.teamOf(q.id) === rival && dist(q, p) < 110);
    if (!encima) {
      inp.mx = inp.my = 0;
      if (dc > alcance) { inp.mx = (suya.x - p.x) / dc; inp.my = (suya.y - p.y) / dc; }
      inp.a = Math.atan2(suya.y - p.y, suya.x - p.x); inp.atk = true; return true;
    }
  }
  // Un bot por equipo va a limpiar el campamento de bandidos más cercano si hay neutrales
  if (k === 1 && vida > 0.55) {
    let C = null, bd = 1e9;
    for (const c of S.campos) if (c.tropas.some(q => q.alive && q.owner === 'N')) { const d = Math.hypot(c.x - p.x, c.y - p.y); if (d < bd) { bd = d; C = c; } }
    if (C) {
      const t = C.tropas.filter(q => q.alive && q.owner === 'N').sort((a, b) => dist(a, p) - dist(b, p))[0];
      const heroeCerca = target && !target.esUnidad && dist(target, p) < 200;
      if (!heroeCerca) {
        const ve = asLibre(p.x, p.y, t.x, t.y, 4), d = dist(t, p);
        if (d > alcance || !ve) ir(t.x, t.y); else inp.mx = inp.my = 0;
        if (d <= alcance + 6 && ve) { inp.a = Math.atan2(t.y - p.y, t.x - p.x); inp.atk = true; } else inp.atk = false;
        return true;
      }
    }
  }
  const libre = botLibre(game, p);
  if (target && !target.esUnidad && vida > 0.4 && botPelea(p, target, libre ? 600 : 260, libre ? 700 : 360)) {
    if (veo(target)) return false;
    ir(target.x, target.y); inp.atk = false; return true;
  }
  // Al ataque: a la caja rival (cada bot se para en su propio lado de la caja)
  const ang = (eq === 'A' ? -Math.PI / 2 : Math.PI / 2) + ((k % 3) - 1) * 0.7, r = Math.min(alcance - 10, 90) + AS.caja.r;
  ir(suya.x + Math.cos(ang) * r, suya.y + Math.sin(ang) * r);
  inp.atk = dist(suya, p) < alcance + 6 || pega();
  return true;
}
