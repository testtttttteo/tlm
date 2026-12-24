// =====================================================================
//  TREELINE — DIBUJO DE LA MINA (Seba 22-12). Caverna de tierra ocre con
//  vetas y cristales, rieles de caja a caja, un barranco con puentes
//  (vigas al centro, colgante al este, cortado al oeste), puertas de
//  vigas con faroles y hongos gigantes que brillan. El piso se pinta una
//  vez; en cada cuadro solo se pegan imágenes, luces y el carro.
// =====================================================================
const CARRO_ROWS = [["..................................","..................................","...................P..............","..................P...............","...............W..PW..............","...........W..PPpPPPp..W..........","..........PPp.eRrPeRr.PPp.........",".......W..eRr.eRrWeRr.eRr..W......","......PPp.eRrWeRPPpRrWeRr.PPp.....","......eRrWeRPPpRfeRRPPpRrWeRr.....","......eRPPpRfeRRfeRRfeRRPPpRr.....","......eRfeRRfeRRfeRRfeRRfeRRr.....","......eRfeRRfeRRfeRRfeRRfeRRr.....","......eRfeRRfeRRfeRRfeRRfeRRr.....","......mpmpmpmpm.mpm.mpmpmpmpm.....","......eRfeR.feR.feR.feR.feRRr.....","..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..","..43343333333433333334333333432k..","..k2222222222222222222222222221k..","...k3W3WmWmWmW33WmWmWmW33WmW21k...","...k3wmWwWwWwmqqqqwWwWw32wWw21k...","...k3WmWmWmWmWqkkqmWmWm32mWm21k...","....k2wWwWwWw3qqqqwWwW322wW21k....","....k3mWmWmWm32kkWmWmW322mW21k....",".....k22222222222222222222211k....",".....k11111111111111111111111k....","......1331..............1331......",".....13k43111111111111113k431.....",".....134k31............134k31.....","......1331..............1331......",".......11................11......."],["..................................","..................................","...................P..............","..................P...............","...............W..PW..............","...........W..PPpPPPp..W..........","..........PPp.eRrPeRr.PPp.........",".......W..eRr.eRrWeRr.eRr..W......","......PPp.eRrWeRPPpRrWeRr.PPp.....","......eRrWeRPPpRfeRRPPpRrWeRr.....","......eRPPpRfeRRfeRRfeRRPPpRr.....","......eRfeRRfeRRfeRRfeRRfeRRr.....","......eRfeRRfeRRfeRRfeRRfeRRr.....","......eRfeRRfeRRfeRRfeRRfeRRr.....","......mpmpmpmpm.mpm.mpmpmpmpm.....","......eRfeR.feR.feR.feR.feRRr.....","..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk..","..43343333333433333334333333432k..","..k2222222222222222222222222221k..","...k3W3WmWmWmW33WmWmWmW33WmW21k...","...k3wmWwWwWwmqqqqwWwWw32wWw21k...","...k3WmWmWmWmWqkkqmWmWm32mWm21k...","....k2wWwWwWw3qqqqwWwW322wW21k....","....k3mWmWmWm32kkWmWmW322mW21k....",".....k22222222222222222222211k....",".....k11111111111111111111111k....","......1331..............1331......",".....134k31111111111111134k31.....",".....13k431............13k431.....","......1331..............1331......",".......11................11......."]];
function carroImg(f) { return grandeDe('carroMina' + f, CARRO_ROWS[0][0].length, CARRO_ROWS[0].length, CARRO_ROWS[f]).der; }

function generarMina() {
  const R = MINA.radio, M = 360, S = Math.ceil((R * ESC + M) * 2), C = S / 2, P = CM_COLS;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d'), img = g.createImageData(S, S), d = img.data, PU = MINA.puentes;
  const enB = (wx) => MINA.barranco.some(([x1, , x2]) => wx > x1 - 44 && wx < x2 + 44);
  // medio ancho del barranco en cada x (se cierra redondeado en los bordes, igual que el choque)
  const medio = (wx) => { let m = 0; for (const [x1, , x2, , r] of MINA.barranco) { const f = wx < x1 ? x1 - wx : wx > x2 ? wx - x2 : 0; if (f < r) m = Math.max(m, Math.sqrt(r * r - f * f)); } return m; };
  const tabla = (x, y, wx, wy, x0, x1, hueco) => {   // tablones atravesados, con su veta y sus clavos
    const f = ((y % 5) + 5) % 5, id = Math.floor(y / 5), n = hash(x, id, 71);
    if (f === 4) return hueco ? 'hueco' : P.tinta;
    if (wx < x0 + 5 || wx > x1 - 5) return f === 0 ? P.madera2 : P.madera0;
    if (f === 1 && (Math.abs(wx - x0 - 9) < 1 || Math.abs(wx - x1 + 9) < 1)) return P.piedra3;
    return f === 0 ? P.pergamino0 : hash(id, 3, 72) > 0.6 ? (n > 0.86 ? P.madera0 : P.madera1) : n > 0.86 ? P.madera1 : P.madera2;
  };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const wx = (x - C) / ESC, wy = (y - C) / ESC, n = hash(x, y, 3), ch = (x + y) & 1, ax = Math.abs(wx), ay = Math.abs(wy);
    const borde = Math.hypot(wx, wy) - R + (vnoise(x, y, 12, 17) - 0.5) * 24;
    let col;
    if (borde > 0) {   // pared de la caverna: roca en facetas con cristales
      const m = vnoise(x, y, 11, 41), q = vnoise(x + 3, y + 4, 11, 41);
      col = borde < 5 ? P.tinta : borde < 16 ? (m > q ? P.piedra1 : P.piedra0) : m > 0.62 ? (m > q ? P.piedra0 : P.noche) : m > 0.34 ? P.noche : P.tinta;
      const cr = vnoise(x, y, 7, 47); if (cr > 0.86 && borde > 8) col = m > q ? P.espectro2 : P.espectro1; else if (cr > 0.82 && borde > 8) col = P.espectro0;
    } else {
      const lomas = vnoise(x, y, 40, 5) * 0.6 + vnoise(x, y, 13, 6) * 0.4, tr = ((x & 1) * 2 + (y & 1) * 3 + (ch ? 1 : 0)) / 6;
      const v = lomas * 4.2 + tr * 0.9;
      col = v < 1.35 ? P.madera0 : v < 2.35 ? P.madera1 : v < 3.35 ? [122, 78, 44] : P.madera2;   // tierra apisonada
      if (n > 0.985) col = P.piedra1; else if (n > 0.978) col = P.piedra2; else if (n < 0.006) col = P.madera0;   // gravilla
      const veta = Math.abs(vnoise(x, y, 26, 88) - 0.5); if (veta < 0.01 && vnoise(x, y, 40, 90) > 0.76) col = n > 0.5 ? P.oro1 : P.oro0;   // vetas de oro en el suelo
      const teal = Math.abs(vnoise(x, y, 30, 93) - 0.5); if (teal < 0.009 && vnoise(x, y, 44, 94) > 0.78) col = n > 0.4 ? P.espectro1 : P.espectro0;
      if (ay > 356 && ax < 292) {   // patio de cada caja: tablones largos
        const fx = Math.floor((x + 400) / 9), id = hash(fx, Math.floor((y + (fx & 3) * 11) / 38), 31), jx = (x + 400) % 9, jy = (y + (fx & 3) * 11) % 38;
        col = jx === 0 || jy === 0 ? P.tinta : jx === 1 ? P.madera2 : id > 0.6 ? P.madera2 : id > 0.25 ? P.madera1 : [122, 78, 44];
        if (n > 0.95 && jx > 1) col = P.madera0; if (jy === 2 && (jx === 3 || jx === 6)) col = P.piedra2;
      }
      // Rieles: lecho de grava, durmientes y dos rieles de acero, de caja a caja
      if (ax < 31 && ay < 446 && !(ay < 46)) {
        const f = ((y % 7) + 7) % 7;
        if (ax < 28) col = n > 0.6 ? P.piedra1 : n > 0.25 ? P.piedra0 : P.madera0; else if (ch) col = P.piedra0;
        if (f < 3 && ax < 24) col = f === 0 ? P.madera2 : f === 1 ? P.madera1 : P.madera0;
      }
      // Barranco
      const mb = enB(wx) ? medio(wx) + (vnoise(x, 7, 5, 19) - 0.5) * 7 : 0;
      const este = ax > PU.lado[0] && ax < PU.lado[1], centro = ax < PU.centro + 50;
      const sima = ay < Math.max(mb, (centro && ax < PU.centro) || este ? 44 : 0);
      if (sima) {   // se ve la pared del lado norte en capas y el fondo con niebla
        const h = wy + Math.max(mb, 44), capa = h + (vnoise(x, y, 5, 23) - 0.5) * 7;
        col = h < 3 ? P.pergamino0 : capa < 12 ? P.madera2 : capa < 22 ? P.madera1 : capa < 31 ? P.piedra1 : capa < 41 ? P.piedra0 : capa < 52 ? P.noche : P.tinta;
        if (capa >= 12 && capa < 41 && vnoise(x, y, 4, 29) > 0.84) col = capa < 26 ? P.madera0 : P.espectro1;   // grietas y cristales en la pared
        if (capa >= 52 && vnoise(x, y, 9, 33) > 0.66 && ch) col = P.marea1;
        if (Math.max(mb, 44) - wy < 4) col = P.madera0;   // labio sur
      } else if (mb && ay < mb + 5) col = wy < 0 ? P.madera2 : P.pergamino0;
      if (ax < PU.centro && ay < 50) {   // puente de vigas con los rieles encima
        const t = tabla(x, y, wx, wy, -PU.centro, PU.centro, true); if (t !== 'hueco') col = t; else col = P.tinta;
        if (ax > PU.centro - 4) col = (Math.floor(y / 2) & 1) ? P.pergamino1 : P.pergamino0; else if (ax > PU.centro - 8) col = y % 5 === 0 ? P.pergamino0 : P.tinta;   // sogas a los lados
      }
      if (este && ay < 52) {   // puente colgante: tablones separados y sogas
        const t = tabla(x, y + 1, ax, wy, PU.lado[0] + 6, PU.lado[1] - 6, true), so = Math.min(ax - PU.lado[0], PU.lado[1] - ax);
        if (so > 7) { if (t !== 'hueco') col = hash(Math.floor((y + 1) / 5), 9, 73) > 0.9 && ay < 36 ? col : t; }
        else if (so < 4) col = (Math.floor(y / 2) & 1) ? P.pergamino1 : P.pergamino0;
        else if (y % 5 === 0) col = P.pergamino0;
      }
      if (ay < 446 && Math.abs(ax - 14) < 2.2) col = ax < 14 ? P.piedra3 : P.piedra1;   // rieles
      if (ax < 26 && ay > 440 && ay < 450) col = ay > 447 ? P.tinta : (Math.floor(x / 3) & 1) ? P.oro2 : P.tinta;   // tope de los rieles
      if (borde > -14 && ch && n > 0.35) col = P.tinta;
    }
    const i = (y * S + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const pintar = (cx, cy, r, fn) => {
    const x0 = Math.floor(C + (cx - r) * ESC), y0 = Math.floor(C + (cy - r) * ESC), W = Math.ceil(r * 2 * ESC) + 2, im = g.getImageData(x0, y0, W, W), q = im.data;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const cc = fn((x0 + x - C) / ESC - cx, (y0 + y - C) / ESC - cy, x0 + x, y0 + y); if (cc) { const k = (y * W + x) * 4; q[k] = cc[0]; q[k + 1] = cc[1]; q[k + 2] = cc[2]; } }
    g.putImageData(im, x0, y0);
  };
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  for (const s of [1, -1]) {
    const e1 = rgb(s > 0 ? CHAR.B : CHAR.R), e2 = rgb(s > 0 ? CHAR.c : CHAR.e);
    pintar(0, MINA.baseY * s, MINA.baseR + 6, (dx, dy, x, y) => { const q = Math.hypot(dx, dy); if (q > MINA.baseR) return null; if (q > MINA.baseR - 3) return P.tinta; if (q > MINA.baseR - 9) return (Math.floor((Math.atan2(dy, dx) + Math.PI) * 6) & 1) ? P.oro1 : P.noche; return (x % 6 === 0 || y % 6 === 0) ? P.piedra0 : hash(Math.floor(x / 6), Math.floor(y / 6), 9) > 0.7 ? P.piedra2 : P.piedra1; });   // reja de hierro
    pintar(0, MINA.cajaY * s, 74, (dx, dy, x, y) => {   // plataforma giratoria de la caja
      const q = Math.hypot(dx, dy), qs = Math.hypot(dx - 6, dy - 9);
      if (q > 58) return qs < 58 && ((x + y) & 1) ? P.tinta : null;
      if (q > 55) return P.tinta; if (q > 47) return dy > 0 ? P.piedra1 : P.piedra2; if (q > 45) return P.piedra0;
      if (Math.abs(q - 38) < 2.4) return (Math.floor((Math.atan2(dy, dx) + Math.PI) / (TAU / 16)) & 1) ? e1 : e2;
      if (Math.abs(Math.abs(dx) - 14) < 2) return P.piedra3;
      const f = ((y % 5) + 5) % 5; return f === 4 ? P.tinta : hash(Math.floor(y / 5), 2, 14) > 0.5 ? P.madera1 : P.madera2;
    });
  }
  // Rocas y puertas de vigas
  for (const [rx, ry, r] of MINA_ROCAS) {
    if (Math.abs(rx) < 80) {   // poste de vigas con remaches
      pintar(rx, ry, r + 16, (dx, dy, x, y) => { const h = r - 2, a = Math.max(Math.abs(dx), Math.abs(dy)); if (a > h) return Math.abs(dx - 7) <= h && Math.abs(dy - 10) <= h && ((x + y) & 1) ? P.tinta : null; if (a > h - 2.5) return P.tinta; if (a > h - 7) return dx + dy < 0 ? P.madera2 : P.madera0; if (Math.abs(Math.abs(dx) - Math.abs(dy)) < 2.5) return P.piedra1; return ((x % 4) + 4) % 4 === 0 ? P.madera0 : P.madera1; });
      continue;
    }
    pintar(rx, ry, r + 16, (dx, dy, x, y) => {
      const q = Math.hypot(dx, dy) + (vnoise(x, y, 5, 31) - 0.5) * 5, m = vnoise(x, y, 8, 51), m2 = vnoise(x + 2, y + 3, 8, 51);
      if (q > r) return Math.hypot(dx - 7, dy - 10) < r && ((x + y) & 1) ? P.tinta : null;
      if (q > r - 2.6) return P.tinta;
      if (vnoise(x, y, 5, 57 + (rx | 0)) > 0.83) return m > m2 ? P.espectro2 : P.espectro1;   // cristales
      const luz = (-dx - dy) / (r * 1.5) + (m - m2) * 3.4; return luz > 0.5 ? P.piedra3 : luz > 0.05 ? P.piedra2 : luz > -0.45 ? P.piedra1 : P.piedra0;
    });
  }
  return { canvas: c, C };
}
// Hongo gigante que brilla: tapa como la copa de un árbol (mismo tamaño y tronco)
function generarHongo(semilla, dither = false) {
  const W = 52, H = 50, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), m = Array.from({ length: H }, () => Array(W).fill(null)), A = semilla % 2 ? ['A', 'D', 'I', 'v'] : ['j', 'J', 'J', 'u'];
  for (let y = 26; y < 47; y++) { const a = y > 42 ? 6 : 4; for (let x = 26 - a; x < 26 + a; x++) m[y][x] = x < 24 ? CHAR.q : x > 28 ? CHAR.p : CHAR.P; }
  for (let y = 24; y < 31; y++) for (let x = 9; x < 43; x++) if (Math.hypot((x - 26) / 17, (y - 24) / 6.5) < 1) m[y][x] = (x + (y >> 1)) % 3 ? CHAR.P : CHAR.p;   // láminas
  for (let y = 2; y < 27; y++) for (let x = 2; x < 50; x++) {
    const nx = (x - 26) / 24, ny = (y - 24) / 21; if (nx * nx + ny * ny > 1 || y > 25) continue;
    const luz = -nx * 0.55 - ny * 0.75 - 0.15 + (hash(x, y, semilla) - 0.5) * 0.3; m[y][x] = CHAR[A[luz > 0.55 ? 3 : luz > 0.2 ? 2 : luz > -0.2 ? 1 : 0]];
  }
  for (const [bx, by, r] of [[17, 14, 4], [30, 9, 3], [37, 18, 4], [24, 20, 2], [11, 21, 2]]) for (let y = by - r; y <= by + r; y++) for (let x = bx - r; x <= bx + r; x++) if (Math.hypot(x - bx, (y - by) * 1.2) < r && m[y] && m[y][x]) m[y][x] = x + y < bx + by ? CHAR.q : semilla % 2 ? CHAR.h : CHAR.c;   // lunares que brillan
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let col = m[y][x]; if (!col && ((m[y - 1] && m[y - 1][x]) || (m[y + 1] && m[y + 1][x]) || m[y][x - 1] || m[y][x + 1])) col = PALETA.tinta;
    if (!col || (dither && y < 38 && (x + y) % 2 === 0)) continue; g.fillStyle = col; g.fillRect(x, y, 1, 1);
  }
  return c;
}
const MINA_FAROLES = [[-72, -345], [72, -345], [-72, 345], [72, 345], [-64, -58], [64, -58], [-64, 58], [64, 58], [300, -60], [374, -60], [300, 60], [374, 60], [-300, -60], [-374, -60], [-300, 60], [-374, 60]];
Object.assign(Renderer.prototype, {
  drawMina(view) {
    const g = this.g, T = this.time; this.vistaAsOV = view.as || null;
    for (let i = 0; i < 9; i++) {   // niebla que corre por el fondo del barranco
      const w = 46 + (i * 17) % 40, wx = ((i * 163 + T * (9 + i % 4 * 3)) % 1360) - 680;
      if (Math.abs(wx) < 150 || (Math.abs(wx) > 240 && Math.abs(wx) < 400)) continue;
      g.globalAlpha = 0.13; g.fillStyle = PALETA.espectro1; g.fillRect(this.gx(wx), this.gy(8 + (i % 3) * 8), w >> 1, 2);
    }
    g.globalAlpha = 1;
    for (const eq of ['A', 'B']) {
      const s = eq === 'A' ? 1 : -1, cj = COLOR_JUGADOR[eq === 'A' ? 1 : 0], cx = this.gx(0), cy = this.gy(AS.base.y * s), R = Math.round(AS.base.r * ESC);
      g.globalAlpha = 0.5; this.discDither(cx, cy, R - 5, CHAR[cj.X], 3, 0); g.globalAlpha = 1; this.ring(cx, cy, R, CHAR[cj.z], 1, 1);
      for (const bx of [-72, 72]) { const b = asBandera(eq, Math.floor(T * 3 + bx * 0.01) & 1); g.drawImage(b, this.gx(bx) - 2, this.gy(-345 * s) - b.height * 2 - 4, b.width * 2, b.height * 2); }
    }
    MINA_FAROLES.forEach(([wx, wy], i) => {   // faroles: poste, luz y halo
      const x = this.gx(wx), y = this.gy(wy); if (x < -40 || y < -40 || x > this.W + 40 || y > this.H + 40) return;
      const f = 0.5 + 0.5 * Math.sin(T * 5 + i * 1.7) * 0.4;
      g.globalAlpha = 0.1 + 0.05 * f; this.bolaPixel(x, y, 24, PALETA.antorcha); g.globalAlpha = 0.16 + 0.08 * f; this.bolaPixel(x, y, 12, PALETA.oro2); g.globalAlpha = 1;
      this.formaEn('minaFarol' + (i > 3 ? 1 : 0), 7, 15, (cg) => {
        const R = (c, ...q) => { cg.fillStyle = c; cg.fillRect(...q); };
        if (i > 3) { R(PALETA.tinta, 1, 1, 5, 14); R(PALETA.madera2, 2, 7, 2, 7); }
        R(PALETA.tinta, 0, 0, 7, 8); R(PALETA.antorcha, 1, 1, 5, 6); R(PALETA.oro2, 2, 2, 3, 4); R(PALETA.pergamino2, 3, 3, 1, 2);
      }, x - 3, y - 13);
    });
    const c = view.as && view.as.ca; if (!c) return;
    // Explosión en la caja cuando llega (el contador pasa de 0 a 20)
    if (c[4] && this._carroF === 0 && this._carroY) this._expMina = { t: T, y: Math.sign(this._carroY) * -MINA.cajaY };
    this._carroF = c[4];
    if (c[4]) {   // Seba (22-12): en el centro, en el piso, cuánto falta para el siguiente carro
      if (this._carroS !== c[4]) { this._carroS = c[4]; this._carroT = T; }
      const x = this.gx(0), y = this.gy(0), falta = Math.max(0, c[4] - Math.min(1, T - this._carroT)) / MINA.carro.reaparece, n = texto(String(c[4]), PALETA.pergamino2);
      g.globalAlpha = 0.55; this.bolaPixel(x, y, 23, PALETA.tinta); g.globalAlpha = 1; this.ring(x, y, 24, PALETA.tinta, 1, 3);
      for (let i = 0; i < 40; i++) { const a = i / 40 * TAU - Math.PI / 2; if (i / 40 < 1 - falta) { g.fillStyle = PALETA.antorcha; g.fillRect(Math.round(x + Math.cos(a) * 24) - 1, Math.round(y + Math.sin(a) * 24) - 1, 2, 2); } }
      g.drawImage(n, x - n.width, y - n.height, n.width * 2, n.height * 2);
      this._carroY = 0; return;
    }
    if (this._carroY === undefined || Math.abs(this._carroY - c[0]) > 60) this._carroY = c[0];
    this._carroY += (c[0] - this._carroY) * 0.2;
    // Radio de empuje
    const cx = this.gx(0), cy = this.gy(this._carroY), R = Math.round(MINA.carro.radio * ESC), col = c[3] ? PALETA.oro2 : c[1] === 1 ? PALETA.acero2 : c[1] === 2 ? PALETA.carmesi2 : PALETA.pergamino0;
    g.globalAlpha = c[1] || c[3] ? 0.22 : 0.1; this.discDither(cx, cy, R, col, 3, Math.floor(T * 3)); g.globalAlpha = c[1] || c[3] ? 0.95 : 0.5; this.ring(cx, cy, R, PALETA.tinta, 1, 3); this.ring(cx, cy, R, col, 1, 1); g.globalAlpha = 1;
    if (c[1]) for (let i = 0; i < c[2]; i++) {   // flechas de empuje: una por héroe
      const s = c[1] === 1 ? 1 : -1, y = cy + s * (24 + i * 6) + Math.round(((T * 2) % 1) * 3) * s; g.fillStyle = PALETA.tinta; for (let k = -1; k < 6; k++) { g.fillRect(cx - 6 + k, y + s * k - 1, 3, 3); g.fillRect(cx + 4 - k, y + s * k - 1, 3, 3); }
      g.fillStyle = col; for (let k = 0; k < 5; k++) { g.fillRect(cx - 5 + k, y + s * k, 1, 1); g.fillRect(cx + 5 - k, y + s * k, 1, 1); g.fillRect(cx - 5 + k, y + s * k + 1, 1, 1); g.fillRect(cx + 5 - k, y + s * k + 1, 1, 1); }
    }
    view.units.push({ id: -77, kind: 'carroMina', x: 0, y: this._carroY + 2, hp: 0, mh: 0, owner: 'N', f: 0, flags: 0, ca: c });
  },
  drawCarroMina(u) {
    const g = this.g, T = this.time, c = u.ca, anda = c[1] || c[5] < 0, im = carroImg(anda ? Math.floor(T * 8) & 1 : 0), cx = this.gx(0), cy = this.gy(u.y), x0 = cx - (im.width >> 1), y0 = cy - im.height + 12;
    g.globalAlpha = 0.4; g.fillStyle = PALETA.tinta; g.fillRect(x0 + 3, y0 + im.height - 2, im.width - 6, 3); g.globalAlpha = 1;
    g.drawImage(im, x0, y0);
    const mx = x0 + 20, my = y0 + 3, cerca = Math.abs(u.y) / MINA.carro.meta;   // mecha: chisporrotea más cerca de la caja
    if (c[1] || c[3] || cerca > 0.05) { const f = Math.floor(T * 14) % 3; g.globalAlpha = 0.3 + 0.3 * cerca; this.bolaPixel(mx, my, 5 + Math.round(cerca * 4), PALETA.antorcha); g.globalAlpha = 1; g.fillStyle = PALETA.oro2; g.fillRect(mx - 1, my - 1, 3, 3); g.fillStyle = PALETA.pergamino2; g.fillRect(mx, my, 1, 1); g.fillRect(mx + [-3, 2, 0][f], my + [-1, -3, -4][f], 1, 1); g.fillRect(mx + [3, -2, 3][f], my + [-3, -2, 1][f], 1, 1); }
    if (anda) for (let i = 0; i < 4; i++) { const q = (T * 3 + i / 4) % 1; g.globalAlpha = 1 - q; g.fillStyle = PALETA.oro2; g.fillRect(cx + (i & 1 ? 12 : -12) + Math.round((i & 1 ? 1 : -1) * q * 5), cy + 9 - Math.round(q * 4), 1, 1); } g.globalAlpha = 1;   // chispas en los rieles
    if (c[6]) {   // sin freno: estela de fuego detrás y mecha grande
      const s = Math.sign(u.y) || 1;
      for (let i = 0; i < 9; i++) { const q = (T * 2.4 + i / 9) % 1, x = cx + Math.round(Math.sin(i * 2.7 + T * 6) * (10 - q * 5)); g.globalAlpha = 1 - q; this.bolaPixel(x, cy - s * Math.round(6 + q * 20), Math.max(1, Math.round(4 - q * 3)), i % 3 ? PALETA.antorcha : PALETA.oro2); }
      g.globalAlpha = 0.5 + 0.4 * Math.sin(T * 22); this.ring(cx, cy - 4, 20, PALETA.carmesi2, 0.6, 2); g.globalAlpha = 1;
    }
    if (c[5] > 0) { const n = texto(String(c[5]), PALETA.pergamino2); g.drawImage(n, cx - (n.width >> 1), y0 - 8); }   // segundos que faltan para que vuelva
  },
  encimaMina() {
    const g = this.g, T = this.time, E = this._expMina;
    if (E && T - E.t < 1.1) {   // explosión grande en la caja
      const t = (T - E.t) / 1.1, x = this.gx(0), y = this.gy(E.y);
      g.globalAlpha = Math.max(0, 1 - t * 1.2); for (let i = 0; i < 9; i++) { const a = i * 0.7, d = t * 46 * (0.4 + (i % 3) * 0.3); this.bolaPixel(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d * 0.8), Math.max(2, Math.round(20 * (1 - t))), i % 3 === 0 ? PALETA.oro2 : i % 3 === 1 ? PALETA.antorcha : PALETA.carmesi2); }
      this.bolaPixel(x, y, Math.max(1, Math.round(26 * (1 - t))), PALETA.pergamino2); this.ring(x, y, 12 + Math.round(t * 60), PALETA.oro2, 1, 2);
      for (let i = 0; i < 18; i++) { const a = i * 0.35 + 0.1, d = 10 + t * (40 + (i * 13) % 34); g.fillStyle = i % 3 ? PALETA.madera2 : PALETA.piedra3; g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d - Math.sin(t * Math.PI) * 22), 3, 2); }
      g.globalAlpha = 1;
    }
    const c = this.vistaAsOV && this.vistaAsOV.ca; if (!c || c[4] || this._carroY === undefined) return;
    const x = this.gx(0), y = this.gy(this._carroY), m = 13;   // carro fuera de la vista: flecha en el borde
    if (x > -8 && y > -8 && x < this.W + 8 && y < this.H + 8) return;
    const px = Math.max(m, Math.min(this.W - m, x)), py = Math.max(m + 12, Math.min(this.H - m, y)), a = Math.atan2(y - py, x - px), col = c[1] === 1 ? PALETA.acero2 : c[1] === 2 ? PALETA.carmesi2 : PALETA.oro2;
    this.bolaPixel(px, py, 8, PALETA.tinta); this.ring(px, py, 7, col, 1, 1); g.fillStyle = PALETA.carmesi2; for (const i of [-3, 0, 3]) g.fillRect(px + i - 1, py - 3, 2, 5); g.fillStyle = PALETA.piedra2; g.fillRect(px - 5, py + 2, 10, 2);
    g.fillStyle = col; for (let i = 0; i < 4; i++) g.fillRect(Math.round(px + Math.cos(a) * (9 + i)) - (i < 2 ? 1 : 0), Math.round(py + Math.sin(a) * (9 + i)) - (i < 2 ? 1 : 0), i < 2 ? 3 : 1, i < 2 ? 3 : 1);
  },
});
{ const R = Renderer.prototype, dib = R.draw; R.draw = function (view, info, dt) { dib.call(this, view, info, dt); if (view && this.mapa === 'mina' && !this._zonaRonin) this.encimaMina(); }; }
