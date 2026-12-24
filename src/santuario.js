// =====================================================================
//  LOLA — MAPA «SANTUARIO» (Seba 13-12): captura de puntos, dentro del
//  modo Captura la bandera (se elige como otro mapa). 3v3 o 5v5.
//  Tres altares en triángulo: uno al norte y dos en diagonal hacia el
//  sur (uno más cerca de cada base). El equipo que domina 2 altares
//  llena su medidor al ritmo de la Cumbre (90 s); con los 3, un 33%
//  más rápido. Con 1 o 0 no carga. Al capturar un altar, cura una sola
//  vez 50 a los aliados que estén dentro. Tope 10:00: gana el medidor
//  más lleno; si están iguales, muerte súbita hasta sacar 1% de
//  ventaja o hasta que caigan todos los héroes rivales a la vez.
// =====================================================================

CONFIG.SANTUARIO = {
  radio: 682,                                   // Seba (13-12): 10% más de radio (antes 620)
  base: { x: -517, y: 0, r: 80, cura: 5 },      // A (azul) al oeste; B es el espejo x → −x. Seba (13-12): se aleja con el mapa y cura 5/s a su equipo
  altares: [[0, -319, 'NORTE'], [-368, 403, 'SUROESTE'], [368, 403, 'SURESTE']],   /* Seba (13-12): los del sur más abiertos y más abajo */   // Seba: uno al norte y dos en diagonal hacia abajo
  r: 65,                                        // (C) radio del altar; Seba (13-12): 5% más grande (62 → 65)
  abre: 20,                                     // (C) los altares se pueden tomar desde los 20 s
  captura: 3,                                   // (C) 3 s parado dentro (más rápido con aliados: +25% por cada uno extra)
  porAliado: 0.25,
  baja: 0.5,                                    // (C) si se vacía a medio capturar, el avance baja a la mitad de velocidad
  cura: 50,                                     // Seba: cura única de 50 a quienes estén dentro al capturarse
  medidor: 120,                                 // Seba (13-12): 2 min con 2 altares
  bono3: 4 / 3,                                 // Seba: con los 3, 33% más rápido → 1 min 30 s
  portales: { p: [[0, 352], [0, -470]], r: 26, espera: 1.25 },   // Seba (13-12): portal al medio del camino de abajo ↔ arriba del altar norte; 1,25 s parado y te lleva al otro; todos a la vez
  duracion: 600,                                // Seba: tope 10:00
  // Ruinas: columnas rotas y estatuas caídas [x, y, r] (frenan cuerpos y proyectiles como las rocas). Las de x ≠ 0 se reflejan en x.
  ruinas: [[0, 40, 30], [-165, -165, 22], [-260, -10, 20], [-130, 250, 20]],   /* Seba (13-12): menos piedras */   // Seba (13-12): ninguna pegada a los altares
  arboles: [[0, 520], [-352, -121], [352, -121], [-220, -396], [220, -396], [-187, 143], [187, 143]],   // Seba (13-12): 7 árboles esparcidos y simétricos
};
const SA = CONFIG.SANTUARIO;
const SA_ROCAS = SA.ruinas.flatMap(([x, y, r]) => x ? [[x, y, r], [-x, y, r]] : [[x, y, r]]);
// Nodos para que los bots rodeen las ruinas
const SA_NODOS = [[-517, 0], [517, 0], [0, -220], [0, 165], [-200, 70], [200, 70], [-250, -250], [250, -250], [-70, 340], [70, 340], [0, -420], [-290, 180], [290, 180], [-540, 250], [540, 250], ...SA.altares.map(a => [a[0], a[1]])];

Object.assign(Game.prototype, {
  saBase(eq) { return { x: eq === 'A' ? SA.base.x : -SA.base.x, y: SA.base.y }; },
  iniciarSantuario() {
    this.sa = null;
    if (this.mapa !== 'santuario') return;
    this.objetivos = null;   // sin los círculos del duelo: se gana con el medidor
    this.sa = { alt: SA.altares.map(([x, y, nom]) => ({ x, y, nom, dueno: null, eq: null, prog: 0, disp: false })), medidor: { A: 0, B: 0 }, abiertos: false, cg: null, tres: false, subita: false, motivo: null };
  },
  saCuenta(eq) { return this.sa.alt.filter(a => a.dueno === eq).length; },
  updateSantuario(dt) {
    const S = this.sa, T = this.combatTime, nomEq = { A: 'AZUL', B: 'ROJO' };
    if (!S || this.objGanador) return;
    for (const p of this.players.values()) {   // Seba (13-12): parado en su base, cura 5 de vida por segundo
      if (!p.alive || p.capaRonin) continue;
      const b = this.saBase(this.teamOf(p.id));
      if (Math.hypot(p.x - b.x, p.y - b.y) <= SA.base.r) this.heal(p, SA.base.cura * dt);
    }
    // Portales (Seba 13-12): 1,25 s parado en uno y apareces en el otro. Cada uno lleva su propio tiempo; hay que salir para volver a usarlo
    const PT = SA.portales;
    S.pt = PT.p.map(() => [0, 0]);
    for (const p of this.players.values()) {
      if (!p.alive || p.capaRonin) { p.saPortal = null; continue; }
      const i = PT.p.findIndex(([x, y]) => Math.hypot(p.x - x, p.y - y) <= PT.r);
      if (i < 0) { p.saPortal = null; p.saSalio = true; continue; }
      if (p.saSalio === false) continue;   // recién llegado: primero tiene que salir del portal
      if (!p.saPortal || p.saPortal.i !== i) p.saPortal = { i, t: 0 };
      p.saPortal.t += dt;
      S.pt[i][0] = 1; S.pt[i][1] = Math.max(S.pt[i][1], Math.min(1, p.saPortal.t / PT.espera));
      if (p.saPortal.t >= PT.espera) {
        const [ox, oy] = PT.p[i], [dx, dy] = PT.p[1 - i];
        this.emit({ k: 'ring', x: ox, y: oy, r: 34, c: 'magia' });
        p.x = dx + (p.x - ox); p.y = dy + (p.y - oy); p.saPortal = null; p.saSalio = false;
        this.emit({ k: 'ring', x: dx, y: dy, r: 34, c: 'magia' });
      }
    }
    if (T < SA.abre) return;
    if (!S.abiertos) { S.abiertos = true; this.emit({ k: 'anuncio', s: '¡LOS ALTARES SE PUEDEN CAPTURAR!' }); }
    // Altares: un solo equipo dentro avanza; con rivales dentro se congela; vacío, el avance baja de a poco
    for (const a of S.alt) {
      const dentro = { A: [], B: [] };
      for (const p of this.players.values()) if (p.alive && !p.capaRonin && !this.fueraDeJuego(p) && Math.hypot(p.x - a.x, p.y - a.y) <= SA.r + CONFIG.RADIO_JUGADOR * 0.5) dentro[this.teamOf(p.id)]?.push(p);
      const eqs = ['A', 'B'].filter(e => dentro[e].length);
      a.disp = eqs.length > 1;
      if (eqs.length === 0) { a.prog = Math.max(0, a.prog - dt * SA.baja); if (!a.prog) a.eq = null; continue; }
      if (eqs.length > 1) continue;
      const eq = eqs[0];
      if (a.dueno === eq) { a.prog = 0; a.eq = null; continue; }
      if (a.eq !== eq) { a.eq = eq; a.prog = 0; }
      a.prog += dt * (1 + SA.porAliado * (dentro[eq].length - 1));
      if (a.prog < SA.captura) continue;
      const robo = !!a.dueno;
      a.dueno = eq; a.eq = null; a.prog = 0;
      for (const p of dentro[eq]) this.heal(p, SA.cura);   // Seba: cura única al capturarse
      this.emit({ k: 'anuncio', s: `${nomEq[eq]} ${robo ? 'ROBA' : 'TOMA'} EL ALTAR ${a.nom}`, chico: true });
      this.emit({ k: 'ring', x: a.x, y: a.y, r: SA.r, c: eq === 'A' ? 'acero' : 'grito' });
    }
    // Medidor: con 2 altares al ritmo de la Cumbre; con 3, 33% más rápido; con 1 o 0 no carga
    S.cg = null; S.tres = false;
    for (const eq of ['A', 'B']) {
      const n = this.saCuenta(eq);
      if (n < 2) continue;
      S.cg = eq; S.tres = n === 3;
      S.medidor[eq] = Math.min(1, S.medidor[eq] + dt / SA.medidor * (n === 3 ? SA.bono3 : 1));
      if (S.medidor[eq] >= 1 - 1e-6) { this.saGana(eq, 'lleno'); return; }
    }
    // Tope de tiempo: gana el % más alto; si se ven iguales, muerte súbita
    const pa = Math.floor(S.medidor.A * 100 + 1e-6), pb = Math.floor(S.medidor.B * 100 + 1e-6);
    if (T >= SA.duracion) {
      if (pa !== pb && (!S.subita || Math.abs(pa - pb) >= 1)) { this.saGana(pa > pb ? 'A' : 'B', S.subita ? 'subita' : 'tiempo'); return; }
      if (!S.subita) { S.subita = true; S.base = { A: pa, B: pb }; this.emit({ k: 'anuncio', s: '¡MUERTE SÚBITA! GANA QUIEN SAQUE 1% DE VENTAJA' }); }
      // …o quien deje sin héroes en pie al rival
      const vivos = { A: 0, B: 0 }, hay = { A: 0, B: 0 };
      for (const p of this.players.values()) { const e = this.teamOf(p.id); if (!e || !(e in hay)) continue; hay[e]++; if (p.alive) vivos[e]++; }
      for (const eq of ['A', 'B']) { const o = eq === 'A' ? 'B' : 'A'; if (hay[o] && !vivos[o] && vivos[eq]) { this.saGana(eq, 'barrida'); return; } }
    }
  },
  saGana(eq, motivo) {
    const S = this.sa;
    S.motivo = motivo; this.objGanador = eq;
    const t = { lleno: 'LLENA SU MEDIDOR', tiempo: 'TIENE MÁS MEDIDOR', subita: 'SACA LA VENTAJA', barrida: 'BARRE AL RIVAL' }[motivo];
    this.emit({ k: 'anuncio', s: `¡EL EQUIPO ${eq === 'A' ? 'AZUL' : 'ROJO'} ${t}!` });
  },
  saSnap() {
    const S = this.sa;
    return { ab: Math.max(0, Math.ceil(SA.abre - this.combatTime)), m: [Math.floor(S.medidor.A * 1000) / 1000, Math.floor(S.medidor.B * 1000) / 1000],
      a: S.alt.map(a => [a.dueno, a.eq, +(a.prog / SA.captura).toFixed(2), a.disp ? 1 : 0]), cg: S.cg, x3: S.tres ? 1 : 0, ms: S.subita ? 1 : 0, pt: S.pt ? S.pt.map(q => [q[0], +q[1].toFixed(2)]) : null };
  },
});

// ---------------------------------------------------------------- bots
function saLibre(ax, ay, bx, by, m) {
  const L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(L / 14));
  for (let i = 1; i <= n; i++) {
    const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
    for (const [cx, cy, r] of SA_ROCAS) if ((x - cx) * (x - cx) + (y - cy) * (y - cy) < (r + m) * (r + m)) return false;
  }
  return true;
}
function saRuta(p, gx, gy) {   // directo si no hay ruinas en medio; si no, por los nodos (Dijkstra con visibilidad)
  if (saLibre(p.x, p.y, gx, gy, 16)) return [gx, gy];
  const N = SA_NODOS, n = N.length, dd = new Array(n).fill(1e9), prev = new Array(n).fill(-1), hecho = new Array(n).fill(false);
  for (let i = 0; i < n; i++) if (saLibre(p.x, p.y, N[i][0], N[i][1], 16)) dd[i] = Math.hypot(N[i][0] - p.x, N[i][1] - p.y);
  const llega = N.map(([x, y]) => saLibre(x, y, gx, gy, 16));
  let mejor = -1, mejorD = 1e9;
  for (let k = 0; k < n; k++) {
    let u = -1; for (let i = 0; i < n; i++) if (!hecho[i] && (u < 0 || dd[i] < dd[u])) u = i;
    if (u < 0 || dd[u] >= 1e9) break;
    hecho[u] = true;
    if (llega[u]) { const t = dd[u] + Math.hypot(gx - N[u][0], gy - N[u][1]); if (t < mejorD) { mejorD = t; mejor = u; } }
    for (let v = 0; v < n; v++) {
      if (hecho[v]) continue;
      const w = Math.hypot(N[v][0] - N[u][0], N[v][1] - N[u][1]);
      if (dd[u] + w < dd[v] && saLibre(N[u][0], N[u][1], N[v][0], N[v][1], 16)) { dd[v] = dd[u] + w; prev[v] = u; }
    }
  }
  if (mejor < 0) return [gx, gy];
  let u = mejor; while (prev[u] >= 0) u = prev[u];
  return N[u];
}
function botSantuario(game, p, target, vida) {
  const S = game.sa, inp = p.input, eq = game.teamOf(p.id);
  if (!S) return false;
  const alcance = p.st.ataque.alcance || (p.st.ataque.rango + 40);
  p.saT = (p.saT || 0) - 1 / 30;
  const ir = (gx, gy) => {
    if (p.saT <= 0 || !p.saWp || Math.hypot(p.saMeta[0] - gx, p.saMeta[1] - gy) > 60) { p.saWp = saRuta(p, gx, gy); p.saMeta = [gx, gy]; p.saT = 0.4; }
    const [wx, wy] = Math.hypot(p.saWp[0] - p.x, p.saWp[1] - p.y) < 20 ? [gx, gy] : p.saWp, d = Math.hypot(wx - p.x, wy - p.y);
    if (d > 8) { inp.mx = (wx - p.x) / d; inp.my = (wy - p.y) / d; } else inp.mx = inp.my = 0;
  };
  const veo = (q) => q && saLibre(p.x, p.y, q.x, q.y, 4);
  const pega = () => !!target && dist(target, p) < alcance && veo(target);
  if (vida < 0.3) { const b = game.saBase(eq); ir(b.x, b.y); inp.atk = pega(); return true; }   // poca vida: a la base
  const libre = botLibre(game, p);   // Seba (14-12): algunos andan libres un rato, peleando donde haya rivales
  if (target && !target.esUnidad && vida > 0.4 && botPelea(p, target, libre ? 600 : 240, libre ? 700 : 340)) {
    if (veo(target)) return false;   // pelea como siempre
    ir(target.x, target.y); inp.atk = false; return true;
  }
  // Cada bot elige un altar: primero los que el rival está tomando o tiene; reparte a los bots del equipo por su orden
  const mios = [...game.players.values()].filter(q => q.bot && game.teamOf(q.id) === eq).map(q => q.id).sort();
  const k = Math.max(0, mios.indexOf(p.id));
  const puntaje = (a) => {
    let s = Math.hypot(a.x - p.x, a.y - p.y);
    if (a.dueno === eq && !a.disp && a.eq !== (eq === 'A' ? 'B' : 'A')) s += 900;   // ya es nuestro y tranquilo
    if (a.dueno && a.dueno !== eq) s -= 120;
    if (a.eq && a.eq !== eq) s -= 250;   // el rival lo está tomando: defenderlo
    return s;
  };
  // Seba (14-12): se compromete con su altar hasta tomarlo (o hasta ~12 s); solo cambia antes si atacan uno nuestro y no está tomando el suyo
  const rival = eq === 'A' ? 'B' : 'A', tranquilo = (a) => a.dueno === eq && !a.disp && a.eq !== rival;
  let meta = p.saMetaI != null ? S.alt[p.saMetaI] : null;
  const tomando = meta && meta.dueno !== eq && Math.hypot(meta.x - p.x, meta.y - p.y) < 70;
  const atacado = S.alt.findIndex(a => a.dueno === eq && a.eq === rival);
  if (!meta || game.t >= p.saMetaT || p.saMetaT - game.t > 20 || (tranquilo(meta) && Math.hypot(meta.x - p.x, meta.y - p.y) < 70) || (atacado >= 0 && atacado !== p.saMetaI && !tomando)) {
    const orden = S.alt.slice().sort((a, b) => puntaje(a) - puntaje(b));
    const nuestros = game.saCuenta(eq);
    meta = orden[nuestros >= 2 ? 0 : Math.min(orden.length - 1, k % 2)];   // con menos de 2, el equipo se reparte en dos altares
    if (S.alt.every(a => a.dueno === eq)) meta = S.alt.slice().sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[k % 3];
    p.saMetaI = S.alt.indexOf(meta); p.saMetaT = game.t + 10 + Math.random() * 4;
  }
  const ang = (k * 2.1) % TAU, r = meta.dueno === eq ? 30 : 18;
  ir(meta.x + Math.cos(ang) * r, meta.y + Math.sin(ang) * r);
  inp.atk = pega();
  return true;
}
