// =====================================================================
//  LOLA — MAPA Y MODO «CUMBRE»: CAPTURA LA BANDERA (Seba 05-12)
//  3v3 o 5v5. La bandera nace al centro (se toma desde los 25 s). La
//  primera captura toma 2,5 s; si el portador muere la suelta y del
//  piso se recoge en 2 s. Con la bandera en tu base (tu círculo) se
//  llena tu medidor: 90 s lo completan. 10 min máx.
//  Dos Heleo curan 30/s a todos los que estén encima. Eventos: a los
//  3:30 se abren los pasos norte y sur de la cumbre y caen rocas junto
//  a las bases; desde los 1:30 una neblina baja tapa la mitad norte o
//  sur del mapa (al azar). Si nadie pisa la bandera caída, en 2 s
//  vuelve al centro. Con un rival dentro de tu base no sube tu medidor.
// =====================================================================

const CM = CONFIG.CUMBRE;
// Rocas de la Cumbre: el anillo de la cumbre (con o sin el paso norte/sur) y las crestas, reflejadas en x y en y
function cmRocas(pasoAbierto) {
  const out = [], ang = [...CM.anillo.angulos, ...(pasoAbierto ? [] : CM.paso.angulos)];
  for (const a of ang) for (const s of [1, -1]) {
    const r = a * Math.PI / 180;
    out.push([Math.round(Math.cos(r) * CM.anillo.r), Math.round(-Math.sin(r) * CM.anillo.r) * s, CM.anillo.roca]);
  }
  const caen = (x, y) => CM.paso.crestas.some(c => c[0] === x && c[1] === y);
  for (const [x, y, r] of CM.crestas) if (!(pasoAbierto && caen(x, y))) for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) out.push([x * sx, y * sy, r]);
  return out;
}
// Las rocas del paso (para dibujarlas aparte mientras estén en pie)
const CM_PASO = [...CM.paso.angulos.flatMap(a => [1, -1].map(s => { const r = a * Math.PI / 180; return [Math.round(Math.cos(r) * CM.anillo.r), Math.round(-Math.sin(r) * CM.anillo.r) * s, CM.anillo.roca]; })),
  ...CM.paso.crestas.flatMap(([x, y, r]) => [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => [x * sx, y * sy, r]))];   // Seba (05-12): también caen rocas junto a las bases
let CM_PASO_ABIERTO = false;
function cmUsarPaso(abierto) {
  if (CM_PASO_ABIERTO === abierto && MAPA_ACTUAL === 'cumbre') return;
  CM_PASO_ABIERTO = abierto;
  if (MAPA_ACTUAL === 'cumbre') ROCAS_MAPA = cmRocas(abierto);
}
// Neblina: mitad norte (lado −1) o sur (1) del mapa, sin las bases ni la cumbre
// Neblina: lado −1 = norte, 1 = sur, 2 = franja del medio (Seba 05-12); nunca tapa las bases
const cmEnNeblina = (x, y, lado) => Math.abs(x) < 400 && (lado === 2 ? Math.abs(y) < 180 : y * lado > 158);
// ¿Se puede ir en línea recta de a a b sin tocar rocas (con margen m)?
function cmLibre(ax, ay, bx, by, m) {
  const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L / 14));
  for (let i = 1; i <= n; i++) {
    const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
    for (const [cx, cy, r] of ROCAS_MAPA) if ((x - cx) * (x - cx) + (y - cy) * (y - cy) < (r + m) * (r + m)) return false;
  }
  return true;
}
// Nodos para que los bots rodeen las rocas
const CM_NODOS = [[-494, 0], [494, 0], [-226, 0], [226, 0], [0, 0], [0, -378], [0, 378], [-346, -346], [346, -346], [-346, 346], [346, 346], [0, -242], [0, 242], [-210, -210], [210, -210], [-210, 210], [210, 210]];

Object.assign(Game.prototype, {
  cmBase(eq) { return { x: eq === 'A' ? CM.base.x : -CM.base.x, y: CM.base.y }; },
  cmReaparecer() { const R = CM.reaparecer; return Math.min(R.max, R.base + R.porMinuto * this.combatTime / 60); },
  iniciarCumbre() {
    this.cm = null;
    if (this.mapa !== 'cumbre') return;
    this.objetivos = null;   // sin círculos del modo duelo: se gana con el medidor
    cmUsarPaso(false);
    this.cm = { estado: 'espera', x: 0, y: 0, portador: null, prog: 0, progEq: null, primera: true, sueloT: 0, medidor: { A: 0, B: 0 },
      paso: false, cg: null, heleo: { i: Math.random() < 0.5 ? 0 : 1, t: CM.heleo.dura[0] + Math.random() * (CM.heleo.dura[1] - CM.heleo.dura[0]) }, neblina: { fin: 0, sig: CM.neblina.primera, activa: 0 } };
  },
  updateCumbre(dt) {
    const C = this.cm, B = CM.bandera, T = this.combatTime;
    if (!C) return;
    // Heleo (Seba 05-12): uno a la vez, norte o sur al azar; dura 15–30 s (al azar), se apaga 15 s y vuelve a salir
    const HL = C.heleo, HC = CM.heleo;
    HL.t -= dt;
    if (HL.t <= 0) {
      if (HL.i >= 0) { HL.i = -1; HL.t = HC.recarga; }
      else { HL.i = Math.random() < 0.5 ? 0 : 1; HL.t = HC.dura[0] + Math.random() * (HC.dura[1] - HC.dura[0]); }
    }
    // Heleo: 30 de vida por segundo a todos los que estén encima
    for (const p of this.players.values()) {
      if (!p.alive || p.capaRonin) continue;   // Ronin: en su arena no hay heleo
      if (C.heleo.i >= 0) { const [hx, hy] = CM.heleo.puntos[C.heleo.i]; if (Math.hypot(p.x - hx, p.y - hy) <= CM.heleo.r) this.heal(p, CM.heleo.cura * dt); }
    }
    // Paso que se abre
    if (!C.paso && T >= CM.paso.abre) {
      C.paso = true; cmUsarPaso(true);
      for (const [x, y] of CM_PASO) this.emit({ k: 'boom', x, y, r: 40 });
    }
    // Neblina de las nubes
    const N = C.neblina, NB = CM.neblina;
    if (T >= N.sig) { N.fin = N.sig + NB.dura; N.sig += NB.cada; N.activa = [-1, 2, 1][Math.floor(Math.random() * 3)];  }   // Seba (05-12): norte, medio o sur al azar, sin aviso
    if (N.activa && T >= N.fin) N.activa = 0;
    if (N.activa) for (const p of this.players.values()) {   // dentro de la neblina solo te ven de cerca
      if (!p.alive || p.capaRonin || p.hidden || p === C.portador || (p.revelado || 0) > 0 || (p.fx && p.fx.expuesto) || !cmEnNeblina(p.x, p.y, N.activa)) continue;
      let cerca = false;
      for (const q of this.players.values()) if (q.alive && q !== p && this.teamOf(q.id) !== this.teamOf(p.id) && dist(q, p) < NB.ve) { cerca = true; break; }
      if (!cerca) p.hidden = true;
    }
    // Bandera
    if (C.estado === 'espera') { if (T >= B.abre) { C.estado = 'centro'; this.emit({ k: 'anuncio', s: '¡LA BANDERA SE PUEDE CAPTURAR!' }); } return; }
    C.cg = null;
    if (C.estado === 'llevada') {
      const p = C.portador;
      if (!p || !p.alive || !this.players.has(p.id) || (p.fx && (p.fx.divParts || p.fx.ratasIkik))) {   // murió, o se desarmó (Parts, Ikik): la bota: la suelta donde cayó
        C.estado = 'suelo'; C.portador = null; C.sueloT = B.vuelve; C.prog = 0; C.progEq = null;
        this.emit({ k: 'anuncio', s: '¡LA BANDERA CAYÓ!', chico: true });
      } else if (p.capaRonin) { return;   // Ronin: el portador está en la arena; la bandera lo espera donde estaba
      } else {
        C.x = p.x; C.y = p.y; p.hidden = false;   // el portador siempre se ve
        const eq = this.teamOf(p.id), b = this.cmBase(eq);
        const rival = [...this.players.values()].some(q => q.alive && !q.capaRonin && !this.fueraDeJuego(q) && this.teamOf(q.id) !== eq && Math.hypot(q.x - b.x, q.y - b.y) <= CM.base.r + CONFIG.RADIO_JUGADOR * 0.5);
        const enBase = Math.hypot(p.x - b.x, p.y - b.y) <= CM.base.r;
        C.fuera = enBase ? 0 : (C.fuera || 0) + dt;   // Seba (07-12): 20 s fuera de su base y la bandera vuelve al centro
        if (C.fuera >= B.fuera) {
          C.estado = 'centro'; C.portador = null; C.x = 0; C.y = 0; C.prog = 0; C.progEq = null; C.fuera = 0;
          this.emit({ k: 'anuncio', s: 'LA BANDERA VUELVE AL CENTRO', chico: true }); this.emit({ k: 'ring', x: 0, y: 0, r: 50, c: 'oro' });
          return;
        }
        if (enBase && !rival && !(p.fx && p.fx.engullidoParts)) {   // tragado por Parts: la lleva, pero no suma
            // Seba (05-12): si un rival pisa tu base, no cuenta
          C.cg = eq;
          C.medidor[eq] = Math.min(1, C.medidor[eq] + dt / CM.medidor);
          if (C.medidor[eq] >= 1 - 1e-6 && !this.objGanador) { this.objGanador = eq; this.emit({ k: 'anuncio', s: `¡EL EQUIPO ${eq === 'A' ? 'AZUL' : 'ROJO'} LLENA SU MEDIDOR!` }); }
        }
        return;
      }
    }
    // Captura: un solo equipo dentro de la zona; si entran rivales, se pausa
    const R = C.estado === 'centro' ? B.zona : B.recogerR, dentro = { A: [], B: [] };
    for (const p of this.players.values()) if (p.alive && !p.capaRonin && !this.fueraDeJuego(p) && Math.hypot(p.x - C.x, p.y - C.y) <= R + CONFIG.RADIO_JUGADOR * 0.5) dentro[this.teamOf(p.id)]?.push(p);
    const eqs = ['A', 'B'].filter(e => dentro[e].length);
    if (C.estado === 'suelo' && !eqs.length) {   // Seba (05-12): si nadie la pisa, en 2 s vuelve al centro
      C.sueloT -= dt;
      if (C.sueloT <= 0) { C.estado = 'centro'; C.x = 0; C.y = 0; C.prog = 0; C.progEq = null; this.emit({ k: 'anuncio', s: 'LA BANDERA VUELVE AL CENTRO', chico: true }); this.emit({ k: 'ring', x: 0, y: 0, r: 50, c: 'oro' }); }
      return;
    }
    if (eqs.length !== 1) { if (!eqs.length) { C.prog = Math.max(0, C.prog - dt); if (!C.prog) C.progEq = null; } return; }
    const eq = eqs[0];
    if (C.progEq !== eq) { C.progEq = eq; C.prog = 0; }
    C.prog += dt;
    const falta = C.primera ? B.primera : B.recoger;
    if (C.prog < falta) return;
    const p = dentro[eq].sort((a, b) => Math.hypot(a.x - C.x, a.y - C.y) - Math.hypot(b.x - C.x, b.y - C.y))[0];
    C.estado = 'llevada'; C.portador = p; C.primera = false; C.prog = 0; C.progEq = null; C.fuera = 0;
    this.emit({ k: 'ring', x: p.x | 0, y: p.y | 0, r: 40, c: 'oro' });
    this.emit({ k: 'anuncio', s: `¡${(p.name || '').toUpperCase()} TOMA LA BANDERA PARA EL ${eq === 'A' ? 'AZUL' : 'ROJO'}!` });
  },
  cmGanadorFinal() {
    const C = this.cm, m = C.medidor;
    if (Math.abs(m.A - m.B) > 0.0005) return m.A > m.B ? 'A' : 'B';
    return C.estado === 'llevada' && C.portador ? this.teamOf(C.portador.id) : null;
  },
  cmSnap() {
    const C = this.cm, T = this.combatTime, N = C.neblina, NB = CM.neblina;
    const e = { espera: 0, centro: 1, llevada: 2, suelo: 3 }[C.estado];
    return { e, fu: C.estado === 'llevada' ? Math.round(C.fuera || 0) : 0, x: Math.round(C.x), y: Math.round(C.y), p: C.portador ? C.portador.id : null, eq: C.portador ? this.teamOf(C.portador.id) : null,
      pr: C.progEq ? +(C.prog / (C.primera ? CM.bandera.primera : CM.bandera.recoger)).toFixed(2) : 0, pe: C.progEq,
      m: [Math.floor(C.medidor.A * 1000) / 1000, Math.floor(C.medidor.B * 1000) / 1000],   /* Seba (12-12): hacia abajo, para que nunca se vea 100% sin haber ganado */ ab: Math.max(0, Math.ceil(CM.bandera.abre - T)), su: Math.max(0, Math.ceil(C.sueloT)),
      hl: C.heleo.i, pa: C.paso ? 1 : 0, ps: C.paso ? 0 : Math.max(0, Math.ceil((CM.paso.abre - T) * 4) / 4),
      nb: N.activa || 0, nk: N.activa ? +Math.min(1, (T - (N.fin - NB.dura)) / 2, (N.fin - T) / 2).toFixed(2) : 0, cg: C.cg };
  },
});

// ---------------------------------------------------------------- bots (básico)
// Camino: directo si no hay rocas; si no, por los nodos (Dijkstra con visibilidad)
CM_NODOS.push(...CM_PASO.map(q => [q[0], q[1]]));   // Seba (07-12): los huecos que deja el paso también son nodos (sirven recién cuando las rocas caen)
function cmRuta(p, gx, gy) {
  if (cmLibre(p.x, p.y, gx, gy, 16)) return [gx, gy];
  const n = CM_NODOS.length, dd = new Array(n).fill(1e9), prev = new Array(n).fill(-1), hecho = new Array(n).fill(false);
  const libreDe = CM_NODOS.map(([x, y]) => cmLibre(p.x, p.y, x, y, 16));
  const llega = CM_NODOS.map(([x, y]) => cmLibre(x, y, gx, gy, 16));
  for (let i = 0; i < n; i++) if (libreDe[i]) dd[i] = Math.hypot(CM_NODOS[i][0] - p.x, CM_NODOS[i][1] - p.y);
  let mejor = -1, mejorD = 1e9;
  for (let k = 0; k < n; k++) {
    let u = -1; for (let i = 0; i < n; i++) if (!hecho[i] && (u < 0 || dd[i] < dd[u])) u = i;
    if (u < 0 || dd[u] >= 1e9) break;
    hecho[u] = true;
    if (llega[u]) { const t = dd[u] + Math.hypot(gx - CM_NODOS[u][0], gy - CM_NODOS[u][1]); if (t < mejorD) { mejorD = t; mejor = u; } }
    for (let v = 0; v < n; v++) {
      if (hecho[v]) continue;
      const w = Math.hypot(CM_NODOS[v][0] - CM_NODOS[u][0], CM_NODOS[v][1] - CM_NODOS[u][1]);
      if (dd[u] + w < dd[v] && cmLibre(CM_NODOS[u][0], CM_NODOS[u][1], CM_NODOS[v][0], CM_NODOS[v][1], 16)) { dd[v] = dd[u] + w; prev[v] = u; }
    }
  }
  if (mejor < 0) return [gx, gy];
  let u = mejor; while (prev[u] >= 0) u = prev[u];
  return CM_NODOS[u];
}
function botCumbre(game, p, target, vida) {
  const C = game.cm, inp = p.input, eq = game.teamOf(p.id), base = game.cmBase(eq);
  if (!C) return false;
  const alcance = p.st.ataque.alcance || (p.st.ataque.rango + 40);
  p.cmT = (p.cmT || 0) - 1 / 30;
  const ir = (gx, gy) => {
    if (p.cmT <= 0 || !p.cmWp || Math.hypot(p.cmMeta[0] - gx, p.cmMeta[1] - gy) > 60) { p.cmWp = cmRuta(p, gx, gy); p.cmMeta = [gx, gy]; p.cmT = 0.4; }
    const [wx, wy] = Math.hypot(p.cmWp[0] - p.x, p.cmWp[1] - p.y) < 20 ? [gx, gy] : p.cmWp, d = Math.hypot(wx - p.x, wy - p.y);
    if (d > 8) { inp.mx = (wx - p.x) / d; inp.my = (wy - p.y) / d; } else inp.mx = inp.my = 0;
  };
  const yo = C.portador === p, nuestra = C.estado === 'llevada' && C.portador && game.teamOf(C.portador.id) === eq;
  const suya = C.estado === 'llevada' && C.portador && !nuestra;
  const veo = (q) => q && cmLibre(p.x, p.y, q.x, q.y, 4);   // Seba (07-12): no pegarle a nadie a través de las rocas
  const pega = () => !!target && dist(target, p) < alcance && veo(target);
  if (yo) { ir(base.x, base.y); inp.atk = pega(); return true; }   // el portador vuelve a su base
  // Seba (07-12): más conciencia de la bandera
  if (suya && vida > 0.25) {   // el rival la tiene: todos van por el portador (si está a la vista y a tiro, se pelea normal)
    const q = C.portador;
    if (target === q && botPelea(p, q, 260, 360) && veo(q)) return false;
    ir(q.x, q.y); inp.atk = pega(); return true;
  }
  if (nuestra && Math.hypot(C.portador.x - base.x, C.portador.y - base.y) <= CM.base.r) {   // la tenemos en la base: defenderla
    const enBase = [...game.players.values()].filter(q => q.alive && game.teamOf(q.id) !== eq && Math.hypot(q.x - base.x, q.y - base.y) <= CM.base.r + 60);
    if (enBase.length) { const q = enBase.sort((a, b) => dist(a, p) - dist(b, p))[0]; if (target === q && veo(q)) return false; ir(q.x, q.y); inp.atk = pega(); return true; }   // echar al que pisa la base (frena el medidor)
    const r = 45, ang = [...p.id].reduce((a, c) => a + c.charCodeAt(0) * 0.7, 0) % (Math.PI * 2);
    ir(base.x + Math.cos(ang) * r + (eq === 'A' ? 40 : -40), base.y + Math.sin(ang) * r); inp.atk = pega(); return true;   // guardia alrededor de la base
  }
  const libre = botLibre(game, p);   // Seba (14-12): algunos andan libres un rato, peleando donde haya rivales
  if (target && !target.esUnidad && vida > 0.35 && (botPelea(p, target, libre ? 600 : 260, libre ? 700 : 360))) {
    if (veo(target)) return false;   // pelea como siempre
    ir(target.x, target.y); inp.atk = false; return true;   // detrás de una roca: lo rodea en vez de quedarse pegando a la piedra
  }
  if (vida < 0.35) {   // poca vida: al Heleo más cercano
    const [hx, hy] = C.heleo.i >= 0 ? CM.heleo.puntos[C.heleo.i] : [base.x, base.y];   // al Heleo encendido o a su base
    ir(hx, hy); inp.atk = !!target && dist(target, p) < alcance && veo(target); return true;
  }
  if (C.estado === 'espera') { ir(eq === 'A' ? -95 : 95, 0); inp.atk = false; return true; }
  if (nuestra) { const q = C.portador; ir(q.x + (eq === 'A' ? 50 : -50), q.y); }   // escolta al portador
  else ir(C.x, C.y);   // a la bandera (en el centro, en el piso o en manos rivales)
  inp.atk = !!target && dist(target, p) < alcance && veo(target);
  return true;
}
