// =====================================================================
//  LOLA — DIBUJO DE CLARE (Seba 14-12). Maga de pelo azul corto con un
//  broche de estrella, abrigo blanco con dorado, capa violeta y un
//  grimorio café con gema azul. Todo se guarda como imagen.
// =====================================================================

const CLARE_CUERPO = [   // Seba (r3): más cariño — abrigo en capas, capa larga con cola que cae atrás, falda con dorado, muslos con correas, botas altas. 24×26 + pies; mira a la derecha
  '...........kkkkk........',
  '.........kkBBcBBkk......',
  '........kBBcccBBBBk.....',
  '.......kBBccBBBBByBk....',
  '.......kBcBBBBBByyyk....',
  '......kBBBBcBBBBByBk....',
  '......kBBFBBBcBFPBBk....',
  '......kBFPBPPPkkkPBk....',
  '.....kBBFPPPPPkHqPBFk...',
  '.....kBFBPPPPPPPPBFk....',
  '.....kFFkkPPPPpPkkFk....',
  '.......kk.kqqkqqk.kk....',
  '........kkqOqHqOqk......',
  '.......kDIq4OqO4qqk.....',
  '......kDIq44qqq4qOk.....',
  '.....kDIIq4qOqqqqqkk....',
  '....kADIIq4qOqqqOPPk....',
  '....kADIk3WWyWWWkkk.....',
  '...kADIIkq4OnnnnOqk.....',
  '...kADIk3q4OnnnnnOqk....',
  '..kADIIk3q4OnOnOnOqqk...',
  '..kADIk.k34OPPkPPOq4qk..',
  '.kADIIk.k3qkAPkPAkq43k..',
  '.kADIk...kkkPPkPPkkkkk..',
  'kADIk.......kDDkDDk.....',
  'kkkk........kDOkDOk.....',
];
const CLARE_PARPADEO = [
  '...........kkkkk........',
  '.........kkBBcBBkk......',
  '........kBBcccBBBBk.....',
  '.......kBBccBBBBByBk....',
  '.......kBcBBBBBByyyk....',
  '......kBBBBcBBBBByBk....',
  '......kBBFBBBcBFPBBk....',
  '......kBFPBPPPPPPPBk....',
  '.....kBBFPPPPPkkkPBFk...',
  '.....kBFBPPPPPPPPBFk....',
  '.....kFFkkPPPPpPkkFk....',
  '.......kk.kqqkqqk.kk....',
  '........kkqOqHqOqk......',
  '.......kDIq4OqO4qqk.....',
  '......kDIq44qqq4qOk.....',
  '.....kDIIq4qOqqqqqkk....',
  '....kADIIq4qOqqqOPPk....',
  '....kADIk3WWyWWWkkk.....',
  '...kADIIkq4OnnnnOqk.....',
  '...kADIk3q4OnnnnnOqk....',
  '..kADIIk3q4OnOnOnOqqk...',
  '..kADIk.k34OPPkPPOq4qk..',
  '.kADIIk.k3qkAPkPAkq43k..',
  '.kADIk...kkkPPkPPkkkkk..',
  'kADIk.......kDDkDDk.....',
  'kkkk........kDOkDOk.....',
];
const CLARE_PIES = [   // quieto · paso · paso (solo se mueven los pies)
  ['...........kDDOkDDOk....', '...........kkkkkkkkk....'],
  ['..........kDDOk.kDDOk...', '..........kkkkk.kkkkk...'],
  ['............kDDOkDDOk...', '............kkkkkkkkk...'],
];
const CLARE_LIBRO = ['WOmmmO', 'WmmHmm', 'WmHqHm', 'WmmHmm', 'WOmmmO', 'WWWWWW'];   // grimorio cerrado (más grande; el contorno lo pone grandeDe)
const CLARE_LIBRO_ABIERTO = [['qqqq.qqqq', 'q44q.q44q', 'qqqqWqqqq', 'q4q4Wq4q4', 'WWWWWWWWW'], ['.qqq.qqq.', 'qq44Wq44q', 'qqqqWqqqq', 'q4q4Wq4qq', 'WWWWWWWWW']];   // dos cuadros: las páginas se mueven
const CLARE_ESPIRITU = ['.yqy.', 'yqcqy', 'qcHcq', 'yqcqy', '.yqy.'];
const CLARE_PAGINA = ['qqqq', 'q44q', 'qyyq', 'q44q'];
const CLARE_HOJA = ['qq', 'q4'];
const CLARE_RUNA = [['y.y', '.y.', 'y.y'], ['.y.', 'yyy', '.y.'], ['yy.', '.y.', '.yy']];
function clareCuerpo(fr, parp) { return grandeDe('clare3' + fr + (parp ? 'p' : ''), 24, 28, [...(parp ? CLARE_PARPADEO : CLARE_CUERPO), ...CLARE_PIES[fr]]); }
function clareSilueta(img, col) {   // silueta de color de un cuadro (guardada)
  const m = clareSilueta.c || (clareSilueta.c = new Map()); let porImg = m.get(img); if (!porImg) { porImg = new Map(); m.set(img, porImg); }
  if (porImg.has(col)) return porImg.get(col);
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
  porImg.set(col, c); return c;
}
function clareImg(F, k) { return grandeDe('clareI_' + k, F[0].length, F.length, F).der; }
Object.assign(CAPAS, { cuerpoClare: L(Object.fromEntries([...CLARE_CUERPO].slice(0, 24).map((r, i) => [i, r.slice(2, 22)]))) });
Object.assign(APARIENCIA, { clare: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoClare'], ['cuerpoClare']], cabeza: [[], []] } });
Object.assign(FONDOS, { clare: ['D', 'O'] });
Object.assign(GLIFOS, {
  espiritusClare: ['.y.....y.', 'yqy...yqy', '.y..y..y.', '...yqy...', 'WWWWyWWWW', 'WOmmHmmOW', 'WmmmmmmmW', 'WOmmmmmOW', 'WWWWWWWWW'],
  rayoClare:      ['....yy...', '...yy....', '..yyqy...', '.yqqyy...', '...yqy...', '..yqy....', '.yqy.....', '.yy......', 'y........'],
  esferaClare:    ['...yyy...', '.yy...yy.', 'y..ccc..y', 'y.cqHqc.y', 'y.cHqHc.y', 'y.cqHqc.y', 'y..ccc..y', '.yy...yy.', '...yyy...'],
  grimorioClare:  ['.........', '.kkkkkkk.', 'kWOmmmOWk', 'kWmmHmmWk', 'kWmHqHmWk', 'kWmmHmmWk', 'kWOmmmOWk', '.kkkkkkk.', '.........'],
});

function clareCirculo(R, col) {   // círculo mágico con estrella de 6 puntas (una sola imagen por radio)
  const k = 'clareC2|' + R + col;
  if (cacheOtros.has(k)) return cacheOtros.get(k);
  const S = R * 2 + 4, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'), C = R + 2; x.fillStyle = col;
  const pt = (px, py) => x.fillRect(Math.round(px), Math.round(py), 1, 1);
  const N = Math.max(40, Math.round(R * 7));
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2; pt(C + Math.cos(a) * R, C + Math.sin(a) * R * 0.55); if (R > 20) pt(C + Math.cos(a) * (R - 4), C + Math.sin(a) * (R - 4) * 0.55); }
  const lin = (a0, a1, r) => { const x0 = C + Math.cos(a0) * r, y0 = C + Math.sin(a0) * r * 0.8, x1 = C + Math.cos(a1) * r, y1 = C + Math.sin(a1) * r * 0.8, n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let j = 0; j <= n; j++) pt(x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n); };
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, R3 = clareImg(CLARE_RUNA[i % 3], 'runa' + (i % 3)); x.drawImage(R3, Math.round(C + Math.cos(a) * (R - 2)) - 2, Math.round(C + Math.sin(a) * (R - 2) * 0.55) - 2); }   // runas (Seba r2: sin pentagrama)
  cacheOtros.set(k, c); return c;
}

const CHICAS_CLARE = new WeakMap();   // el modelo anterior va al 90%: se achica una vez y se guarda
function clareChica(img, W, H) { let c = CHICAS_CLARE.get(img); if (!c) { c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(img, 0, 0, W, H); CHICAS_CLARE.set(img, c); } return c; }
class ClareRender {
  dibujaClare(p, cx, cy, izq, moviendo, sw, sube) {   // Seba (r2): 10% más chica; el grimorio va aparte, más grande y animado; los espíritus vuelan detrás
    const g = this.g, T = this.time, b = p.cla || 0, canalE = !!(b & 8), canalU = !!(b & 16), canal = canalE || canalU, fr = moviendo && !canal ? 1 + (Math.floor(T * 6) % 2) : 0;
    const E = 0.9, img = clareCuerpo(fr, !canal && (T + (p.x || 0) * 0.013) % 4.1 < 0.13)[izq ? 'izq' : 'der'];
    const W = Math.round(img.width * E), H = Math.round(img.height * E), lx = Math.round(cx - (izq ? 11 : 15) * E),   /* el cuerpo (no la capa) queda centrado */ ly = Math.round(cy) + 9 - H - sube;
    const X = (x) => Math.round(lx + (izq ? 24 - x : x + 1) * E), Y = (y) => Math.round(ly + (y + 1) * E);
    const dir = izq ? -1 : 1;
    this.espiritusClareVuelan(p, cx, ly, dir, b & 7, true);   // los de atrás, antes del cuerpo
    const kC = 0.5 + 0.5 * Math.sin(T * 10), nuevaC = tieneT4('clare'), imC = nuevaC ? t1('t4_clare', 'x0')[izq ? 'izq' : 'der'] : img, WC = nuevaC ? imC.width : W, HC = nuevaC ? imC.height : H, lxC = nuevaC ? lx - T4_PX : lx, lyC = nuevaC ? ly - T4_PY : ly, silC = canal ? clareSilueta(imC, canalU ? PALETA.oro2 : PALETA.marea2) : null;
    if (canal) { g.globalAlpha = 0.45 + 0.35 * kC; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(silC, lxC + ox, lyC + oy, WC, HC); g.globalAlpha = 1; }   // contorno de energía
    this.cuerpoT4(p, 'clare', () => clareChica(img, W, H), fr, lx, ly, izq, sw, canal);
    if (canal) {   // Seba (r4): se llena de energía al canalizar — brillo suave encima y chispas que suben por el cuerpo
      const k = kC, sil = silC;
      g.globalAlpha = 0.08 + 0.12 * k; g.drawImage(sil, lxC, lyC, WC, HC); g.globalAlpha = 1;
      g.fillStyle = canalU ? PALETA.oro2 : PALETA.pergamino2;
      for (let i = 0; i < 6; i++) { const q = (T * 1.4 + i / 6) % 1; g.globalAlpha = 1 - q; g.fillRect(Math.round(cx - 6 + ((i * 5) % 13)), Math.round(ly + H - 4 - q * (H - 2)), 1, 2); }
      g.globalAlpha = 1;
    }
    const lanza = sw && sw.tipo === 'lanzaClare' && sw.t > 0;
    const abre = canal || lanza, hx = X(18), hy = Y(16);
    if (abre) {   // grimorio abierto: luz que sale del libro hacia arriba, hojas y chispas que suben
      const fa = Math.floor(T * 8) % 2, lb = grandeDe('clareLibroA' + fa, 9, 5, CLARE_LIBRO_ABIERTO[fa]).der, bx = hx + dir * 5, by = hy - 2;
      const k = 0.5 + 0.5 * Math.sin(T * 9), alto = canalU ? 34 : canalE ? 24 : 14;
      for (let i = 0; i < 5; i++) { g.globalAlpha = (0.2 - i * 0.03) * (0.8 + 0.2 * k); this.bolaPixel(bx, by - 3 - Math.round(i * alto / 5), Math.max(2, 4 - (i >> 1)), i < 2 ? PALETA.pergamino2 : PALETA.oro2); }   // columna de luz
      g.globalAlpha = 0.3 + 0.2 * k; this.bolaPixel(bx, by - 1, canalU ? 6 : 4, PALETA.oro2); g.globalAlpha = 1;
      g.drawImage(lb, bx - (lb.width >> 1), by - (lb.height >> 1));
      const hoja = clareImg(CLARE_HOJA, 'hoja');
      for (let i = 0; i < (canal ? 5 : 2); i++) { const q = (T * (canalU ? 1.3 : 1) + i / 5) % 1, ox = Math.round(Math.sin(T * 3 + i * 2) * (4 + q * 6)); g.globalAlpha = 1 - q; if (i % 2) g.drawImage(hoja, bx + ox, by - 6 - Math.round(q * alto)); else { g.fillStyle = PALETA.oro2; g.fillRect(bx + ox, by - 4 - Math.round(q * alto), 1, 1); } }
      g.globalAlpha = 1;
      if (canalU) {   // ulti: páginas doradas que giran alrededor de Clare
        const pg = clareImg(CLARE_PAGINA, 'pagina');
        for (let i = 0; i < 4; i++) { const a = T * 2 + i * Math.PI / 2, x = Math.round(cx + Math.cos(a) * 20), y = Math.round(ly + 14 + Math.sin(a) * 7); g.drawImage(pg, x - 2, y - 2); }
      }
    } else {   // grimorio cerrado en la mano: flota un poco, la gema late
      const lb = grandeDe('clareLibro', 6, 6, CLARE_LIBRO).der, fy = Math.round(Math.sin(T * 2.5) * 1), bx = hx + dir * 3, by = hy + fy;
      g.globalAlpha = 0.25 + 0.15 * Math.sin(T * 4); this.bolaPixel(bx, by, 5, PALETA.marea2); g.globalAlpha = 1;
      g.drawImage(lb, bx - (lb.width >> 1), by - (lb.height >> 1));
      if (Math.floor(T * 1.3) % 3 === 0) { g.globalAlpha = 0.8; g.fillStyle = PALETA.pergamino2; g.fillRect(bx, by - 1, 1, 1); g.globalAlpha = 1; }
    }
    this.espiritusClareVuelan(p, cx, ly, dir, b & 7, false);   // los de arriba, después
    if (canal) {   // Seba (r4): barra que se llena con lo que falta para terminar de canalizar
      const prog = ((b >> 5) & 31) / 31, bw = 22, bx = Math.round(cx) - (bw >> 1), by = Math.round(cy) + 12;
      g.fillStyle = PALETA.tinta; g.fillRect(bx - 1, by - 1, bw + 2, 5);
      g.fillStyle = PALETA.vacio0; g.fillRect(bx, by, bw, 3);
      g.fillStyle = canalU ? PALETA.oro2 : PALETA.marea2; g.fillRect(bx, by, Math.round(bw * prog), 3);
      g.fillStyle = PALETA.pergamino2; g.fillRect(bx, by, Math.round(bw * prog), 1);
    }
    if ((b & 7) && p.id === this.myId) {   // Seba (r5): como el alcance del Salto de Shai, pero celeste — hasta dónde salen los espíritus (solo lo ve quien juega con Clare)
      const R = Math.round(HABILIDADES.espiritusClare.radio * ESC);
      g.globalAlpha = 0.3; this.discDither(Math.round(cx), Math.round(cy), R, PALETA.marea2, 4, Math.floor(T * 3)); g.globalAlpha = 0.85;
      this.ring(Math.round(cx), Math.round(cy), R, PALETA.marea2, 1, 1); g.globalAlpha = 1;
    }
  }
  espiritusClareVuelan(p, cx, ly, dir, n, atras) {   // Seba (r3): energía mágica, separados entre sí, volando detrás y siguiéndola lento con desfase
    if (!atras) return;   // todos van detrás (se dibujan antes del cuerpo)
    const m = this._espClare || (this._espClare = new Map());
    let st = m.get(p.id);
    if (!st || st.n !== n) { const old = st ? st.pos : []; st = { n, pos: Array.from({ length: n }, (_, i) => old[i] || { x: cx - dir * 14, y: ly + 8, h: [] }), t: this.time }; m.set(p.id, st); }
    if (!n) return;
    const T = this.time, dt = Math.min(0.1, Math.max(0, T - st.t)); st.t = T;
    const SLOT = [[-12, 5], [-21, -2], [-15, -12], [-27, 8], [-25, -13], [-6, -16]];   // bajo la barra de vida, separados ~10 px   // abanico a su espalda, con espacio entre uno y otro
    for (let i = 0; i < n; i++) {
      const [ox, oy] = SLOT[i], q = st.pos[i];
      const tx = cx + dir * ox + Math.sin(T * 0.9 + i * 1.9) * 2.5, ty = ly + 12 + oy + Math.sin(T * 1.3 + i * 2.4) * 2.5;
      const f = 1 - Math.exp(-(1.7 + i * 0.25) * dt);   // cada uno con su propio retraso
      q.x += (tx - q.x) * f; q.y += (ty - q.y) * f;
      q.h.unshift({ x: q.x, y: q.y }); if (q.h.length > 7) q.h.length = 7;
      this.energiaClare(q.x, q.y, i, q.h, 1);
    }
  }
  energiaClare(x, y, i, hist, esc) {   // un espíritu: núcleo blanco, aura que titila (azul y dorado), estela y chispitas
    const g = this.g, T = this.time, col = i % 2 ? PALETA.marea2 : PALETA.oro2, fl = 0.5 + 0.5 * Math.sin(T * 11 + i * 2.1);
    x = Math.round(x); y = Math.round(y);
    if (hist) for (let j = 1; j < hist.length; j++) { const h = hist[j]; g.globalAlpha = 0.45 * (1 - j / hist.length); g.fillStyle = j < 3 ? col : PALETA.pergamino2; const w = j < 3 ? 2 : 1; g.fillRect(Math.round(h.x) - (w >> 1), Math.round(h.y) - (w >> 1), w, w); }
    g.globalAlpha = 0.16 + 0.12 * fl; this.bolaPixel(x, y, Math.round(5 * esc), col);
    g.globalAlpha = 0.55 + 0.25 * fl; this.bolaPixel(x, y, Math.round(2.5 * esc), col);
    g.globalAlpha = 1; this.bolaPixel(x, y, Math.max(1, Math.round(1.5 * esc)), PALETA.pergamino2);
    g.fillStyle = PALETA.pergamino2;
    for (let j = 0; j < 2; j++) { const a = T * (4 + j) + i * 1.3 + j * Math.PI, r = 4 + j * 2 + Math.sin(T * 6 + i) ; g.globalAlpha = 0.5 + 0.5 * fl; g.fillRect(Math.round(x + Math.cos(a) * r * esc), Math.round(y + Math.sin(a) * r * 0.8 * esc), 1, 1); }
    g.globalAlpha = 1;
  }
  zonaClare(z, cx, cy) {
    const g = this.g, T = this.time;
    switch (z.kind) {
      case 'canalClare': {   // Seba (r2): sin pentagrama — anillo de runas que gira suave y motas de luz que suben a sus pies
        const R = z.u ? 26 : 16, k = Math.min(1, (z.prog || 0) * 1.4 + 0.2), c = clareCirculo(R, PALETA.oro2);
        g.globalAlpha = 0.3 + 0.4 * k;
        g.drawImage(c, cx - (c.width >> 1), cy + 2 - (c.height >> 1)); g.globalAlpha = 1;
        g.fillStyle = PALETA.oro2; for (let i = 0; i < 8; i++) { const q = (T * 1.2 + i / 8) % 1, a = i * 0.8; g.globalAlpha = (1 - q) * k; g.fillRect(Math.round(cx + Math.cos(a) * R * 0.8), Math.round(cy + 2 + Math.sin(a) * R * 0.45 - q * 20), 1, 2); } g.globalAlpha = 1;
        if (z.u) {   // ulti: hacia dónde va a salir la esfera
          const a = z.a || 0; g.fillStyle = PALETA.oro2;
          for (let i = 0; i < 10; i++) { const d = 20 + i * 9 + ((T * 30) % 9); g.globalAlpha = 0.6 - i * 0.05; g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy - 6 + Math.sin(a) * d), 2, 2); }
          g.globalAlpha = 1;
        }
        return true;
      }
      case 'estallidoClare': return true;   // Seba (r5): se ve con la misma animación del estallido (fxClare)
      case 'espirituClare': {   // espíritu volando hacia su objetivo, con estela de energía
        const m = this._espVueloClare || (this._espVueloClare = new Map());
        let h = m.get(z.id); if (!h) { if (m.size > 60) m.clear(); h = []; m.set(z.id, h); }
        h.unshift({ x: cx, y: cy - 10 }); if (h.length > 9) h.length = 9;
        this.energiaClare(cx, cy - 10, z.id, h, 1.1);
        return true;
      }
      case 'rayoClare': {   // Seba (r3): aviso bien notorio — piso dorado que late, borde grueso, anillo que se cierra al centro y runas que giran
        const R = Math.round(HABILIDADES.rayoClare.radio * ESC), k = z.prog || 0, pul = 0.5 + 0.5 * Math.sin(T * (10 + k * 14));
        g.globalAlpha = 0.22 + 0.18 * pul; this.bolaPixel(cx, cy, R, PALETA.oro1); g.globalAlpha = 0.25 + 0.2 * k; this.bolaPixel(cx, cy, Math.round(R * 0.45), PALETA.oro2);
        g.globalAlpha = 0.95; this.ring(cx, cy, R, PALETA.oro2, 1, 2); this.ring(cx, cy, R + 2, PALETA.tinta, 1, 1);
        g.globalAlpha = 0.9; this.ring(cx, cy, Math.max(2, Math.round(R * (1 - k))), PALETA.pergamino2, 1, 1);   // cuenta regresiva
        g.globalAlpha = 1;
        for (let i = 0; i < 6; i++) { const a = T * 1.8 + i * Math.PI / 3, rn = clareImg(CLARE_RUNA[i % 3], 'runa' + (i % 3)); g.drawImage(rn, Math.round(cx + Math.cos(a) * (R - 4)) - 2, Math.round(cy + Math.sin(a) * (R - 4)) - 2); }
        if (k > 0.55) { g.globalAlpha = (k - 0.55) * 1.6 * (0.6 + 0.4 * pul); g.fillStyle = PALETA.oro2; g.fillRect(cx - 1, cy - 90, 3, 88); g.fillStyle = PALETA.pergamino2; g.fillRect(cx, cy - 90, 1, 88); g.globalAlpha = 1; }   // el rayo se anuncia desde arriba
        return true;
      }
      case 'esferaClare': {   // Seba (r3): orbe 10% más grande — aura violeta, arcos de energía que giran, núcleo que late, chispas y estela
        const H = HABILIDADES.esferaClare, R = Math.round(H.arrastre * ESC), k = 0.5 + 0.5 * Math.sin(T * 10), E = 1.1, oy = cy - 9;
        g.globalAlpha = 0.5; this.ring(cx, cy - 6, R, PALETA.marea2, 0.5, 1); g.globalAlpha = 0.22; this.ring(cx, cy - 6, Math.round(R * 0.7), PALETA.oro2, 0.4, 1); g.globalAlpha = 1;   // hasta dónde arrastra
        g.fillStyle = PALETA.pergamino2;
        for (let i = 0; i < 14; i++) { const a = -T * 3 + i * Math.PI / 7, q = (T * 1.2 + i / 14) % 1, d = R * (1 - q); g.globalAlpha = q; g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy - 6 + Math.sin(a) * d * 0.85), 2, 2); }   // lo que arrastra hacia el centro
        const m = this._esfClare || (this._esfClare = new Map()); let h = m.get(z.id); if (!h) { if (m.size > 20) m.clear(); h = []; m.set(z.id, h); }
        h.unshift({ x: cx, y: oy }); if (h.length > 10) h.length = 10;
        for (let j = 2; j < h.length; j += 2) { g.globalAlpha = 0.35 * (1 - j / h.length); this.bolaPixel(Math.round(h[j].x), Math.round(h[j].y), Math.round((9 - j * 0.6) * E), PALETA.vacio2); }   // estela
        g.globalAlpha = 0.35; this.bolaPixel(cx, oy, Math.round(15 * E), PALETA.vacio1);
        g.globalAlpha = 0.5; this.bolaPixel(cx, oy, Math.round(12 * E), PALETA.vacio2);
        g.globalAlpha = 0.75; this.bolaPixel(cx, oy, Math.round((8 + k * 2) * E), PALETA.marea2);
        g.globalAlpha = 1; this.bolaPixel(cx, oy, Math.round((4 + k) * E), PALETA.pergamino2);
        for (let j = 0; j < 3; j++) {   // arcos de energía girando a distinta velocidad
          const r = Math.round((11 + j * 2) * E), v = (j % 2 ? -1 : 1) * (3 + j), col = [PALETA.oro2, PALETA.marea2, PALETA.pergamino2][j];
          g.fillStyle = col;
          for (let i = 0; i < 9; i++) { const a = T * v + j * 2 + i * 0.16; g.globalAlpha = 0.9 - i * 0.08; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(oy + Math.sin(a) * r * 0.9), 2, 2); }
        }
        g.fillStyle = PALETA.oro2;
        for (let i = 0; i < 6; i++) { const a = -T * 5 + i * Math.PI / 3, r = (16 + Math.sin(T * 7 + i) * 3) * E; g.globalAlpha = 0.8; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(oy + Math.sin(a) * r * 0.8), 1, 1); }
        g.globalAlpha = 1;
        return true;
      }
    }
    return false;
  }
  proyClare(p) { return p.spr === 'paginaClare' ? clareImg(CLARE_PAGINA, 'pagina') : null; }
  fxClare(f, t, cx, cy) {
    const g = this.g;
    switch (f.k) {
      case 'espiritusClareSalen': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, 6 + Math.round(t * 18), PALETA.oro2, 1, 2); g.globalAlpha = 1; return true; }
      case 'espirituClareVuelve': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, 3 + Math.round(t * 10), PALETA.oro2, 1, 1); g.globalAlpha = 1; return true; }
      case 'espirituClarePega': { g.globalAlpha = 1 - t; g.fillStyle = PALETA.oro2; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.fillRect(Math.round(cx + Math.cos(a) * t * 10), Math.round(cy - 8 + Math.sin(a) * t * 8), 2, 2); } g.globalAlpha = 1; return true; }
      case 'rayoClareCae': {   // rayo mágico desde el cielo
        const R = Math.round(HABILIDADES.rayoClare.radio * ESC);
        if (t < 0.45) {
          g.globalAlpha = 1 - t * 2;
          this.rayoImg(cx, cy - 120, cx, cy, Math.floor(t * 20), PALETA.oro2, PALETA.pergamino2, 2, 5);   // rayo guardado como imagen
          g.globalAlpha = 1;
        }
        g.globalAlpha = Math.max(0, 0.7 - t); this.bolaPixel(cx, cy, Math.round(R * (0.6 + t * 0.5)), PALETA.oro2); g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(R * (0.8 + t * 0.6)), PALETA.pergamino2, 1, 2); g.globalAlpha = 1;
        return true;
      }
      case 'esferaClareTira': { g.globalAlpha = 1 - t; this.ring(cx, cy - 6, 4 + Math.round(t * 8), PALETA.marea2, 1, 1); g.globalAlpha = 1; return true; }
      case 'esferaClareEstalla': {   // Seba (r5): una sola animación de principio a fin — estalla y sigue chisporroteando los 1,5 s que queda, sin destellos de otro color
        const R = Math.round((f.r || 105) * ESC), oy = cy - 6, seg = t * 1.8, ini = Math.min(1, seg / 0.35), alfa = seg > 1.5 ? Math.max(0, 1 - (seg - 1.5) / 0.3) : 1;
        const paso = Math.floor(seg * 18), sem = (f.x * 7 + f.y * 13) | 0;
        const rnd = (n) => { const v = Math.sin(sem * 12.9898 + n * 78.233 + paso * 37.7) * 43758.5453; return v - Math.floor(v); };
        if (seg < 0.12) { g.globalAlpha = 0.9 - seg * 6; this.bolaPixel(cx, oy, Math.round(R * 1.05), PALETA.pergamino2); }   // destello inicial
        g.globalAlpha = 0.3 * alfa + 0.08 * Math.sin(seg * 20); this.bolaPixel(cx, oy, Math.round(R * (0.55 + 0.4 * ini)), PALETA.marea2);
        g.globalAlpha = 0.6 * alfa * (1 - 0.4 * ini) + 0.15; this.bolaPixel(cx, oy, Math.round(R * (0.3 + 0.08 * Math.sin(seg * 14))), PALETA.pergamino2);
        g.globalAlpha = alfa;
        for (let j = 0; j < 3; j++) { const jx = Math.round((rnd(j) - 0.5) * 4), jy = Math.round((rnd(j + 9) - 0.5) * 4); this.ring(cx + jx, oy + jy, Math.round(R * (0.5 + 0.45 * ini) * (1 - j * 0.18)), [PALETA.oro2, PALETA.marea2, PALETA.pergamino2][j], j ? 0.7 : 1, j ? 1 : 2); }
        for (let i = 0; i < 9; i++) {   // rayos de energía quebrados, siempre en movimiento
          const a = i * TAU / 9 + rnd(i) * 0.6, L = R * (0.55 + rnd(i + 20) * 0.45) * ini;
          g.globalAlpha = alfa * (0.55 + 0.45 * rnd(i + 40));
          this.rayoImg(cx, oy, cx + Math.cos(a) * L, oy + Math.sin(a) * L * 0.85, i + paso, i % 3 ? PALETA.marea2 : PALETA.oro2, PALETA.pergamino2, 1, 4);   // rayo guardado como imagen
        }
        for (let i = 0; i < 16; i++) {   // trozos de energía que giran dentro del estallido
          const a = i * TAU / 16 + seg * (i % 2 ? 2 : -2), d = R * (0.3 + 0.65 * (((i * 37 + sem) % 10) / 10)) * ini;
          g.globalAlpha = alfa * (0.5 + 0.5 * Math.sin(seg * 10 + i)); g.fillStyle = i % 3 === 0 ? PALETA.oro2 : i % 3 === 1 ? PALETA.marea2 : PALETA.pergamino2;
          g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(oy + Math.sin(a) * d * 0.85), 2, 2);
        }
        g.globalAlpha = 1;
        return true;
      }
    }
    return false;
  }
}
for (const k of Object.getOwnPropertyNames(ClareRender.prototype)) if (k !== 'constructor') Renderer.prototype[k] = ClareRender.prototype[k];
