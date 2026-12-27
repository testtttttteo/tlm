// =====================================================================
//  LOLA — DIBUJO DE HENRIK (Seba 13-12). Humano con brazo robótico y
//  antiparras; su electricidad es AMARILLA (nunca azul). Butler, su
//  robot, el dron de anclaje y los portales también. Regla de Seba: todo
//  se guarda como imagen (los rayos son pocas líneas cortas).
// =====================================================================

const HENRIK_CUERPO = [   // Seba (13-12, r2): según su referencia (r5: cara de perfil al estilo Hamsa — ojo blanco y ámbar, ceja, nariz y boca, piel más cálida que el pelo; brazo normal simple) — pelo rubio desordenado, ojos ámbar, abrigo negro largo con ribetes dorados, camisa clara, cinturón, pantalón cargo ancho, zapatillas con dorado y brazo robótico gris con articulaciones doradas
 '.........k..k.k.........',
 '.......kkOkkOkOkk.......',
 '......kOppOppOpppk......',
 '.....kOppPpppPppppk.....',
 '....kOpppppppppppppk....',
 '....kOpOppOppppOppppk...',
 '.....kOppppOpppppppk....',
 '.....kOpOpppkPPkkkpk....',
 '......kOpOpkPPPqOPk.....',
 '......kOppOkPPPPPPPk....',
 '.......kkOkPPPkPPk......',
 '......kOkkkPPPPkkOk.....',
 '.....kOnOkk4qq4knOk.....',
 '...kk3OnnnO4444OknnOk...',
 '..k343knnnnO44OknnnOk...',
 '..k3yy3knnnnO4knnnnOk...',
 '..k3yy3knnn1nOknnnnOk...',
 '..kk33kknnn1nykn1nnOk...',
 '...k43k.knnnn4knnnnOk...',
 '...k3y3kknk222knnnOk....',
 '...k343kk2kk4ykqqknnOk..',
 '..k33433knnnnnkqqknnnOk.',
 '..k4yy34knn1nnnkknnnnOk.',
 '..k3333kkn11nkn11nknnOk.',
 '...kkkk.kn1nnkn1nnkknnk.',
 '........kn1nnkkn1nnkkk..',
 '........k11nnk.k11nnk...',
];
const HENRIK_PIES = [   // quieto · paso · paso (solo se mueven los pies)
 ['.......knnnk...knnnk.....', '......kn44yyk.kn44yyk....', '......kkkkkkk.kkkkkkk....'],
 ['......knnnk.....knnnk....', '.....kn44yyk...kn44yyk...', '.....kkkkkkk...kkkkkkk...'],
 ['........knnnk.knnnk......', '.......kn44yykn44yyk.....', '.......kkkkkkkkkkkkk.....'],
];
// Seba (r3): el brazo robótico va aparte — en reposo cuelga atrás; al disparar se estira hacia adelante con la palma abierta (como Hamsa)
const HENRIK_CORTE = { 13: 6, 14: 6, 15: 7, 16: 7, 17: 6, 18: 8, 19: 7, 20: 7, 21: 8, 22: 8, 23: 7, 24: 8 };   // fila: columna donde empieza el cuerpo
const HENRIK_SIN_BRAZO = HENRIK_CUERPO.map((r, i) => HENRIK_CORTE[i] ? '.'.repeat(HENRIK_CORTE[i]) + r.slice(HENRIK_CORTE[i]) : r);
const HENRIK_BRAZO = Object.keys(HENRIK_CORTE).map(i => HENRIK_CUERPO[i].slice(0, HENRIK_CORTE[i]).padEnd(8, '.'));   // 8×12, va en (0, 13)
const HENRIK_GRANDE = HENRIK_PIES.map(p => [...HENRIK_SIN_BRAZO, ...p.map(r => r.slice(0, 24).padEnd(24, '.'))]);
const HENRIK_PALMA = ['.k3k.', 'k343k', '3yqy3', 'k343k', '.k3k.'];
function henrikGrande(fr) { return grandeDe('henrik5' + fr, 24, 30, HENRIK_GRANDE[fr]); }
function henrikBrazo() { return grandeDe('henrikBrazo5', 8, 12, HENRIK_BRAZO); }
function henrikPalma() { return grandeDe('henrikPalma', 5, 5, HENRIK_PALMA); }
// Portal de Henrik (Seba 13-12, r2): de pie, con marco metálico y bobinas, sobre una base de metal. Remolino amarillo; magenta mientras alguien lo usa
function henrikPortalSpr(on, f, soloBase, apagado) {
  const k = 'hpt' + (soloBase ? 'b' : apagado ? 'x' : (on ? 1 : 0) + '' + f);
  if (henrikPortalSpr.c.has(k)) return henrikPortalSpr.c.get(k);
  const W = 30, H = 42, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), P = apagado ? [PALETA.tinta, PALETA.noche, PALETA.piedra0] : on ? [PALETA.magenta0, PALETA.magenta1, PALETA.magenta2] : [PALETA.oro0, PALETA.oro1, PALETA.oro2];
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  const cx = 15, cy = 17, RX = 12, RY = 16;   // óvalo de pie
  if (!soloBase) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x + 0.5 - cx) / RX, dy = (y + 0.5 - cy) / RY, d = Math.hypot(dx, dy);
    if (d > 1) continue;
    if (d > 0.9) px(x, y, PALETA.tinta);
    else if (d > 0.74) px(x, y, (x + y) % 5 === 0 ? PALETA.piedra1 : dx < -0.2 ? PALETA.piedra3 : PALETA.piedra2);   // marco de metal
    else if (d > 0.68) px(x, y, PALETA.tinta);
    else { const a = Math.atan2(dy, dx) + d * 4 - f * TAU / 48, s = Math.sin(a * 3) + (((x + y) & 1) ? 0.12 : -0.12);
      px(x, y, d < 0.16 ? PALETA.pergamino2 : s > 0.6 ? P[2] : s > -0.05 ? P[1] : P[0]); }
  }
  if (!soloBase) for (const s of [-1, 1]) {   // bobinas a los lados con luces
    const bx = cx + s * 12;
    for (let y = 9; y <= 25; y++) { px(bx - 1, y, PALETA.tinta); px(bx, y, y % 3 === 0 ? PALETA.oro1 : PALETA.piedra1); px(bx + 1, y, PALETA.tinta); }
    px(bx, 8, PALETA.tinta); px(bx, 26, PALETA.tinta);
    if ((f + (s > 0 ? 8 : 0)) % 16 < 8) { px(bx, 12, PALETA.oro2); px(bx, 21, PALETA.oro2); }
  }
  if (!soloBase) px(cx, 0, PALETA.oro2), px(cx - 1, 1, PALETA.tinta), px(cx + 1, 1, PALETA.tinta), px(cx, 1, PALETA.oro1);   // antena con luz
  // base metálica (en el piso)
  for (let y = 32; y < H; y++) for (let x = 2; x < W - 2; x++) {
    const dx = (x + 0.5 - cx) / 13, dy = (y + 0.5 - 36) / 5, d = Math.hypot(dx, dy);
    if (d > 1) continue;
    px(x, y, d > 0.82 ? PALETA.tinta : dy < -0.2 ? PALETA.piedra2 : (x % 4 === 0 && dy > 0.1 ? PALETA.oro1 : PALETA.piedra1));
  }
  if (!soloBase) for (let x = 9; x <= 21; x++) px(x, 32, PALETA.tinta);   // une el marco con la base
  else for (const s of [-1, 1]) for (let y = 29; y <= 33; y++) { px(cx + s * 9 - 1, y, PALETA.tinta); px(cx + s * 9, y, y === 29 ? PALETA.oro1 : PALETA.piedra2); px(cx + s * 9 + 1, y, PALETA.tinta); }   // pernos donde irá el marco
  henrikPortalSpr.c.set(k, c);
  return c;
}
henrikPortalSpr.c = new Map();
Object.assign(CAPAS, { cuerpoHenrik: L(Object.fromEntries([...HENRIK_CUERPO, ...HENRIK_PIES[0]].slice(0, 24).map((r, i) => [i, r.slice(2, 22)]))) });
Object.assign(APARIENCIA, { henrik: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoHenrik'], ['cuerpoHenrik']], cabeza: [[], []] } });
Object.assign(FONDOS, { henrik: ['n', 'y'] });
Object.assign(OTROS, {
  rayoHenrik: [   // descarga amarilla del brazo
    ['...y....', '..yqy...', '.yqqqy..', 'yqqqqqy.', '.yqqqy..', '..yqy...', '...y....', '........'],
    ['........', '..y.y...', '.yqqqy..', '..qqq...', '.yqqqy..', '..y.y...', '........', '........'],
  ],
  chispaButler: [
    ['........', '...y....', '..yqy...', '...y....', '........', '........', '........', '........'],
    ['........', '..y.y...', '...q....', '..y.y...', '........', '........', '........', '........'],
  ],
});
Object.assign(GLIFOS, {
  butlerHenrik:   ['....y....', '..kkkkk..', '.k4y3y4k.', '.k43334k.', '..kkkkk..', '.k2y2y2k.', '.k22222k.', '.k2k.k2k.', '.kk...kk.'],
  dronHenrik:     ['y.......y', 'k2k...k2k', '..k333k..', '..k3y3k..', '..k333k..', 'k2k.y.k2k', 'y...y...y', '....y....', '...yyy...'],
  tormentaHenrik: ['..y...y..', '.y.yky.y.', 'y.kyyyk.y', '.kyqqqyk.', 'yyyqqqyyy', '.kyqqqyk.', 'y.kyyyk.y', '.y.yky.y.', '..y...y..'],
  portalHenrik:   ['..kkkkk..', '.kyyyyyk.', 'kyOOOOOyk', 'kyOqqqOyk', 'kyOqkqOyk', 'kyOqqqOyk', 'kyOOOOOyk', '.kyyyyyk.', '..kkkkk..'],
});
const HENRIK_BUTLER = [   // Seba (r3): Butler con más detalle — antena con luz, casco, visor con ojos amarillos, pecho con núcleo, brazos y ruedas
  '......y.......', '......k.......', '....kkkkkk....', '...k444444k...', '..k44333344k..', '..k3kkkkkk3k..', '..k3kykkyk3k..', '..k3kkkkkk3k..',
  '...k333333k...', '..kkkk22kkkk..', '.k4k2yyyy2k4k.', '.k3k2y22y2k3k.', '.k4k222222k4k.', '..kk2kkkk2kk..', '...k222222k...', '..k11k..k11k..', '..kkkk..kkkk..'];
const HENRIK_BUTLER_PARPADEO = HENRIK_BUTLER.map((r, i) => i === 6 ? '..k3kkkkkk3k..' : r);
const HENRIK_DRON_CUERPO = ['..k.kkkkk.k..', '...k23332k...', '..k2333332k..', '..k33LLL33k..', '..k2333332k..', '...kk333kk...', '..k.k.k.k.k..'];   // L = luz (apagada o amarilla)
const HENRIK_HELICE = [['kkk.......kkk', '.k.........k.'], ['.k.........k.', 'k.k.......k.k']];   // hélices: 2 cuadros
const HENRIK_DRON = [0, 1].map(arm => [0, 1].map(f => [...HENRIK_HELICE[f], ...HENRIK_DRON_CUERPO.map(r => r.replace(/L/g, arm ? 'y' : '3'))]));
function butlerHenrikGlow() {   // Seba (r7): halo dorado alrededor de Butler (silueta agrandada 1 px, en una sola imagen)
  if (butlerHenrikGlow.c) return butlerHenrikGlow.c;
  const s = butlerHenrikSpr(false).der, c = document.createElement('canvas'); c.width = s.width + 4; c.height = s.height + 4;
  const g = c.getContext('2d');
  for (const [dx, dy] of [[0, 2], [4, 2], [2, 0], [2, 4], [1, 1], [3, 1], [1, 3], [3, 3]]) g.drawImage(s, dx, dy);
  g.globalCompositeOperation = 'source-in'; g.fillStyle = PALETA.oro2; g.fillRect(0, 0, c.width, c.height);
  return (butlerHenrikGlow.c = c);
}
function butlerHenrikSpr(parpadea) { return parpadea ? grandeDe('henrikButlerP', 14, 17, HENRIK_BUTLER_PARPADEO) : grandeDe('henrikButler2', 14, 17, HENRIK_BUTLER); }
function dronHenrikSpr(arm, f) { return grandeDe('henrikDron2' + arm + f, 13, 9, HENRIK_DRON[arm][f]); }

class HenrikRender {   // métodos de Henrik (se copian a Renderer.prototype)
  dibujaHenrik(p, cx, cy, izq, moviendo, sw, sube) {   // Seba (r3): 10% más chico, mismas proporciones — se dibuja a tamaño real aparte y se copia desde los pies
    const g = this.g, S = 120, ox = Math.round(cx) - S / 2, oy = Math.round(cy) - S / 2;
    if (!this._lienzoHenrik) { const c = document.createElement('canvas'); c.width = c.height = S; this._lienzoHenrik = c.getContext('2d'); }
    const og = this._lienzoHenrik;
    og.setTransform(1, 0, 0, 1, 0, 0); og.clearRect(0, 0, S, S); og.imageSmoothingEnabled = false; og.globalAlpha = 1;
    og.translate(-ox, -oy);
    this.g = og;
    try { this.dibujaHenrikCuerpo(p, cx, cy, izq, moviendo, sw, sube); } finally { this.g = g; }
    const px = Math.round(cx), py = Math.round(cy) + 8, s0 = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = false;
    { const F = [4, 16, 25], C = tieneT4('henrik') ? [12, 18] : [9, 17], fx = px - ox, fy = py - oy; this.pegaCortado(og.canvas, F.map(v => fy - 29 - sube + v), C.map(v => fx - 12 + (izq ? 24 - v : 1 + v)), fx, fy, px, py); }   // Seba (27-12): más chico quitando filas y columnas lejos de la cara; antes se encogía y se veía borroso
    g.imageSmoothingEnabled = s0;
  }
  dibujaHenrikCuerpo(p, cx, cy, izq, moviendo, sw, sube) {   // imagen guardada (24×30); al caminar solo cambian los pies
    const g = this.g, T = this.time, fr = moviendo ? 1 + (Math.floor(T * 6) % 2) : 0, lx = Math.round(cx) - 12, ly = Math.round(cy) + 8 - 30 - sube;
    const X = (x) => lx + (izq ? 23 - x : x), Y = (y) => ly + y, dirX = izq ? -1 : 1;
    const tiro = sw && sw.tipo === 'disparoHenrik' && sw.t > 0 ? sw : null;
    if (!tiro) { const b = henrikBrazo(); g.drawImage(izq ? b.izq : b.der, izq ? lx + 16 : lx, ly + 13); }   // brazo en reposo (atrás)
    this.cuerpoT4(p, 'henrik', () => henrikGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    let hx = X(4), hy = Y(15);   // articulación del hombro
    if (tiro) {   // dispara: el brazo robótico se estira hacia adelante y la palma se enciende
      const a = tiro.a || 0, k = 1 - tiro.t / (tiro.T || 0.22), sx = X(15), sy = Y(15), L = 11 - Math.round(k * 2);
      const ex = Math.round(sx + Math.cos(a) * L * 0.45), ey = Math.round(sy + Math.sin(a) * L * 0.45), mx = Math.round(sx + Math.cos(a) * L), my = Math.round(sy + Math.sin(a) * L);
      this.linea(sx, sy, mx, my, PALETA.tinta, 0, 0, 5); this.linea(sx, sy, mx, my, PALETA.piedra2, 0, 0, 3); this.linea(sx, sy - 1, mx, my - 1, PALETA.piedra3, 0, 0, 1);
      g.fillStyle = PALETA.tinta; g.fillRect(ex - 2, ey - 2, 5, 5); g.fillStyle = PALETA.oro1; g.fillRect(ex - 1, ey - 1, 3, 3); g.fillStyle = PALETA.oro2; g.fillRect(ex, ey, 1, 1);   // codo dorado
      const pm = henrikPalma().der; g.drawImage(pm, mx - 2, my - 2);
      g.globalAlpha = 1 - k; this.ringHenrik(mx, my, 3 + Math.round(k * 6), PALETA.oro2, 1, 1); g.fillStyle = PALETA.pergamino2; g.fillRect(mx - 1, my - 1, 3, 3); g.globalAlpha = 1;   // destello de la palma
      hx = sx; hy = sy;
    }
    if (Math.floor(T * 3) % 2) { g.fillStyle = PALETA.pergamino2; g.fillRect(hx, hy, 1, 1); }   // la articulación late
    if ((p.hen || 0) & 2) for (let i = 0; i < 4; i++) {   // con la Tormenta, chispas en el brazo y el pelo
      const a = hash(i, 5, Math.floor(T * 14)) * TAU, r = 4 + hash(i, 6, Math.floor(T * 14)) * 6;
      g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(Math.round(hx + Math.cos(a) * r), Math.round(hy + 2 + Math.sin(a) * r), 1, 1);
    }
  }
  imgHenrik(key, w, h, fn) { return this.forma('hen|' + key, w, h, (cg) => { const g0 = this.g; this.g = cg; try { fn(cg); } finally { this.g = g0; } }); }
  ringHenrik(cx, cy, r, col, dens = 1, gros = 1) {   // anillo guardado como imagen
    r = Math.max(1, Math.round(r / 2) * 2); const m = r + gros + 1, lado = m * 2 + 1;
    this.g.drawImage(this.imgHenrik(`ring|${r}|${col}|${dens}|${gros}`, lado, lado, () => this.ring(m, m, r, col, dens, gros)), Math.round(cx) - m, Math.round(cy) - m);
  }
  discHenrik(cx, cy, r, col, paso = 2, off = 0) {
    r = Math.max(1, Math.round(r / 2) * 2); const lado = r * 2 + 3;
    this.g.drawImage(this.imgHenrik(`disc|${r}|${col}|${paso}|${off & 3}`, lado, lado, () => this.discDither(r + 1, r + 1, r, col, paso, off & 3)), Math.round(cx) - r - 1, Math.round(cy) - r - 1);
  }
  // Rayo amarillo quebrado entre dos puntos (pocas líneas cortas; cambia de forma cada pocos cuadros)
  rayoHenrikLinea(x1, y1, x2, y2, semilla, grueso = 1) {   // (15-12) guardado como imagen y pegado girado; cambia de forma cada pocos cuadros
    this.rayoImg(x1, y1, x2, y2, semilla + Math.floor(this.time * 15), PALETA.tinta, Math.floor(this.time * 15) % 2 ? PALETA.oro2 : PALETA.pergamino2, grueso, 6);
  }


  dibujaUnidadHenrik(u) {
    const g = this.g, cx = this.gx(u.x), cy = this.gy(u.y);
    if (u.kind === 'butlerHenrik') {
      const s = butlerHenrikSpr(Math.floor(this.time * 2.5) % 5 === 0), izq = Math.cos(u.f || 0) < 0, bob = Math.floor(this.time * 4) % 2;
      g.globalAlpha = 0.35; this.discHenrik(cx, cy + 2, 6, PALETA.tinta, 1, 0); g.globalAlpha = 1;
      const W = Math.round(s.der.width * 1.05), Hh = Math.round(s.der.height * 1.05), x0 = cx - (W >> 1), y0 = cy - Hh + 1 - bob;   // Seba (r7): 5% más grande
      const gl = butlerHenrikGlow(); g.globalAlpha = 0.45 + 0.2 * Math.sin(this.time * 5); g.drawImage(gl, x0 - 2, y0 - 2, W + 4, Hh + 4); g.globalAlpha = 1;   // brillo dorado que late
      g.drawImage(izq ? s.izq : s.der, x0, y0, W, Hh);
      if (u.mh > 0) {   // Seba (r3): barra de vida como toda invocación
        const bw = 14, by = y0 - 6;
        g.fillStyle = PALETA.tinta; g.fillRect(cx - bw / 2 - 1, by - 1, bw + 2, 4);
        g.fillStyle = PALETA.carmesi0; g.fillRect(cx - bw / 2, by, bw, 2);
        g.fillStyle = this.esAliado(u.owner) ? PALETA.bosque2 : PALETA.carmesi2; g.fillRect(cx - bw / 2, by, Math.round(bw * Math.max(0, Math.min(1, u.hp / u.mh))), 2);
      }
      return true;
    }
    if (u.kind === 'dronHenrik') {
      const armado = +u.tipo === 1, s = dronHenrikSpr(armado ? 1 : 0, Math.floor(this.time * 16) % 2), H = HABILIDADES.dronHenrik, R = Math.round(H.radio * ESC);
      if (armado) { g.globalAlpha = 0.18; this.discHenrik(cx, cy, R, PALETA.oro1, 3, 0); g.globalAlpha = 0.7; this.ringHenrik(cx, cy, R, PALETA.oro2, 0.5, 1); g.globalAlpha = 1; }
      const flota = Math.round(Math.sin(this.time * 6) * 1.5), alto = armado ? 14 : 20;   // vuela más alto mientras viaja
      g.globalAlpha = 0.35; this.discHenrik(cx, cy + 1, 4, PALETA.tinta, 1, 0); g.globalAlpha = 1;
      g.drawImage(s.der, cx - 6, cy - alto + flota);
      if (armado && Math.floor(this.time * 4) % 2) { g.fillStyle = PALETA.pergamino2; g.fillRect(cx, cy - alto + flota + 5, 1, 1); }
      return true;
    }
    return false;
  }
  zonaHenrik(z, cx, cy) {
    const g = this.g, T = this.time;
    if (z.kind === 'dronHenrik') return true;   // se dibuja con la unidad
    if (z.kind === 'tormentaHenrik') {   // esfera de rayos alrededor de Henrik, crece cada segundo
      const R = Math.round(z.r * ESC), oy = cy - 6, fl = Math.floor(T * 12);
      // Seba (r3): más animación — piso que chisporrotea, doble anillo que late, chispas que orbitan y saltan entre sí, rayos al borde y destellos
      g.globalAlpha = 0.14 + 0.08 * Math.abs(Math.sin(T * 9)); this.discHenrik(cx, oy, R, PALETA.oro1, 2, Math.floor(T * 10)); g.globalAlpha = 0.85;
      this.ringHenrik(cx, oy, R, fl % 2 ? PALETA.oro2 : PALETA.pergamino2, 0.7, 1);
      g.globalAlpha = 0.5; this.ringHenrik(cx, oy, Math.max(4, R - 4 - (fl % 3) * 2), PALETA.oro1, 0.4, 1); g.globalAlpha = 1;
      const N = 8, pts = [];
      for (let i = 0; i < N; i++) { const a = T * 2.4 + i * TAU / N; pts.push([Math.round(cx + Math.cos(a) * R), Math.round(oy + Math.sin(a) * R * 0.92)]); }
      for (let i = 0; i < N; i++) if ((i + fl) % 3 === 0) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % N]; this.rayoImg(x1, y1, x2, y2, i + fl, null, PALETA.oro2, 1, 2); }   // arcos que saltan entre chispas (guardados como imagen)
      for (const [x, y] of pts) { g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = PALETA.oro2; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = PALETA.pergamino2; g.fillRect(x, y, 1, 1); }
      for (let i = 0; i < 3; i++) {   // rayos del centro a las chispas
        const [x, y] = pts[Math.floor(hash(i, z.id || 1, fl) * N)];
        this.rayoHenrikLinea(cx, cy - 12, x, y, i + 7);
      }
      if (fl % 4 === 0) { g.globalAlpha = 0.35; this.discHenrik(cx, cy - 12, 8, PALETA.pergamino2, 1, 0); g.globalAlpha = 1; }   // destello en Henrik
      return true;
    }
    return false;
  }
  // Sobre el héroe: cable al dron (si está conectado)
  estadoHenrik(p, cx, cy, units) {
    if (!(p.hen & 1)) return;
    let best = null, bd = 1e9;
    for (const u of units || []) if (u.kind === 'dronHenrik') { const d = Math.hypot(u.x - p.x, u.y - p.y); if (d < bd) { bd = d; best = u; } }
    if (!best) return;
    const dx = this.gx(best.x), dy = this.gy(best.y) - 10;
    this.rayoImg(cx, cy - 8, dx, dy, 0, PALETA.tinta, Math.floor(this.time * 8) % 2 ? PALETA.oro2 : PALETA.oro1, 1, 0);   // cable al dron (imagen guardada)
  }
  drawPortalesHenrik(view) {
    const g = this.g, T = this.time;
    for (const [x1, y1, x2, y2, eq, on, prog, solo, cd] of view.hpt || []) {
      if (solo) { const cx = this.gx(x1), cy = this.gy(y1); g.globalAlpha = 0.35; this.discHenrik(cx, cy + 2, 14, PALETA.tinta, 1, 0); g.globalAlpha = 1; g.drawImage(henrikPortalSpr(false, 0, true), cx - 15, cy - 38); continue; }   // Seba (r3): primero solo la base
      for (const [px, py] of [[x1, y1], [x2, y2]]) {
        const cx = this.gx(px), cy = this.gy(py), s = cd > 0 ? henrikPortalSpr(false, 0, false, true) : henrikPortalSpr(!!on, Math.floor(T * (on ? 20 : 10)) % 16);   // Seba (r6): en espera, sin energía   // de pie: la base toca el piso en el punto del portal
        g.globalAlpha = 0.35; this.discHenrik(cx, cy + 2, 14, PALETA.tinta, 1, 0); g.globalAlpha = 1;
        g.drawImage(s, cx - 15, cy - 38);
        if (cd > 0) { const ry = cy - 54; this.discHenrik(cx, ry, 9, PALETA.tinta, 1, 0); this.ringHenrik(cx, ry, 9, PALETA.piedra1, 1, 1); const tx = texto(cd.toFixed(1).replace('.', ','), PALETA.piedra3); g.drawImage(tx, cx - (tx.width >> 1), ry - (tx.height >> 1)); }   // cuenta de la espera
        else if (on && prog > 0) {   // Seba (r5): el círculo muestra los segundos que faltan para el viaje
          const ry = cy - 54, a0 = -Math.PI / 2, R = 9, falta = Math.max(0, PASIVAS.portalesHenrik.espera * (1 - prog));
          this.discHenrik(cx, ry, R, PALETA.tinta, 1, 0); this.ringHenrik(cx, ry, R, PALETA.piedra1, 1, 1); this.arc(cx, ry, R, a0, a0 + TAU * prog, PALETA.tinta, 3); this.arc(cx, ry, R, a0, a0 + TAU * prog, PALETA.magenta2, 2);
          const tx = texto(falta.toFixed(1).replace('.', ','), PALETA.pergamino2); g.drawImage(tx, cx - (tx.width >> 1), ry - (tx.height >> 1));
        }   // Seba (r4): reloj más arriba del portal, sobre un fondo oscuro
      }
    }
  }

  fxHenrik(f, t, cx, cy) {
    const g = this.g;
    switch (f.k) {
      case 'rayoHenrik': { if (t > 0.7) return true; this.rayoHenrikLinea(this.gx(f.x1), this.gy(f.y1), this.gx(f.x2), this.gy(f.y2), (f.x1 + f.y2) | 0); g.fillStyle = PALETA.pergamino2; g.fillRect(this.gx(f.x2) - 1, this.gy(f.y2) - 1, 3, 3); return true; }
      case 'cableHenrikCorta': { g.globalAlpha = 1 - t; this.rayoHenrikLinea(this.gx(f.x1), this.gy(f.y1) - 10, this.gx(f.x2), this.gy(f.y2) - 8, 3, 2); this.ringHenrik(this.gx(f.x2), this.gy(f.y2) - 8, 6 + Math.round(t * 10), PALETA.oro2, 1, 1); g.globalAlpha = 1; return true; }
      case 'dronHenrikArma': { const R = Math.round(f.r * ESC * (0.4 + t * 0.6)); g.globalAlpha = 1 - t; this.ringHenrik(cx, cy, R, PALETA.oro2, 1, 2); g.globalAlpha = 1; return true; }
      case 'dronHenrikSale': case 'butlerHenrikSale': { g.globalAlpha = 1 - t; this.ringHenrik(cx, cy - 6, 4 + Math.round(t * 12), PALETA.oro2, 1, 1); g.globalAlpha = 1; return true; }
      case 'tormentaHenrikIni': { g.globalAlpha = 1 - t; this.ringHenrik(cx, cy - 6, 8 + Math.round(t * 30), PALETA.oro2, 1, 2); g.globalAlpha = 1; return true; }
    }
    return false;
  }
}
for (const k of Object.getOwnPropertyNames(HenrikRender.prototype)) if (k !== 'constructor') Renderer.prototype[k] = HenrikRender.prototype[k];
