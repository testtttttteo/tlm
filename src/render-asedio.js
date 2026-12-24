// =====================================================================
//  LOLA — DIBUJO DE LA FORTALEZA (Seba 17-12): mapa del Asedio.
//  Fortaleza en ruinas de día: campo de pasto con un camino viejo de
//  adoquines entre los dos portones, patios de losas, murallas y torres
//  derrumbadas, estandartes azul y rojo, y la caja (cofre del tesoro)
//  de cada equipo con su barra de vida.
//  El piso y las murallas se pintan una vez; estandartes y cajas son
//  imágenes en caché (en cada cuadro solo se pegan).
// =====================================================================

// Píxel de un trozo de muralla visto desde arriba (null = fuera). dx, dy en mundo desde su centro.
function asPixelMuro(x, y, dx, dy, r, torre) {
  const P = CM_COLS, dd = Math.hypot(dx, dy) + (vnoise(x, y, 4, 31) - 0.5) * 3, n = hash(x, y, 23);
  if (dd > r) { const ds = Math.hypot(dx - 7, (dy - 9) * 1.2); return ds < r ? (((x + y) & 1) ? P.tinta : null) : null; }   // sombra
  if (dd > r - 2.5) return P.tinta;
  if (torre && dd > r - 8) {   // almenas de la torre: dientes alrededor
    const a = Math.atan2(dy, dx), d = Math.floor((a + Math.PI) / (TAU / 14));
    return d % 2 ? (dy < 0 ? P.piedra3 : P.piedra2) : P.piedra1;
  }
  if (vnoise(x, y, 6, 59) > 0.8) return n > 0.5 ? P.bosque1 : P.bosque0;   // hiedra
  const fila = Math.floor((y + 100) / 4), col = Math.floor((x + (fila & 1) * 3 + 100) / 6);
  if ((y + 100) % 4 === 0 || (x + (fila & 1) * 3 + 100) % 6 === 0) return P.piedra0;   // juntas de los bloques
  const luz = (-dx - dy) / (r * 1.4) + (hash(col, fila, 7) - 0.5) * 0.5;
  return luz > 0.45 ? P.piedra3 : luz > -0.1 ? P.piedra2 : P.piedra1;
}
function generarFortaleza() {
  const R = CONFIG.RADIO_ARENA, M = 360, S = Math.ceil((R * ESC + M) * 2), C = S / 2, P = CM_COLS;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d'), img = g.createImageData(S, S), d = img.data;
  const yM = -AS.muralla[1][1];   // la muralla (en |y|)
  const AS_CRATERES = asEspY(asEspX([[160, -40, 22], [420, -300, 16], [90, -230, 14], [300, 120, 18]]));
  // Caminos de tierra [x1, y1, x2, y2, ancho] (del lado azul; se reflejan): por las brechas y por detrás de las torres
  const sendas = [[229, -360, 150, -120, 13], [150, -120, 34, -40, 12], [470, -440, 440, -250, 12]];
  const enSenda = (wx, wy) => {
    for (const [x1, y1, x2, y2, w] of sendas) for (const sx of [1, -1]) for (const sy of [1, -1]) {
      const ax = x1 * sx, ay = y1 * sy, bx = x2 * sx, by = y2 * sy, vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
      const t = Math.max(0, Math.min(1, ((wx - ax) * vx + (wy - ay) * vy) / L));
      if (Math.hypot(wx - ax - vx * t, wy - ay - vy * t) < w) return true;
    }
    return false;
  };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const wx = (x - C) / ESC, wy = (y - C) / ESC, n = hash(x, y, 3);
    const borde = Math.hypot(wx, wy) - R + (vnoise(x, y, 12, 17) - 0.5) * 22;   // > 0: bosque
    let col;
    if (borde > 0) {
      const m = vnoise(x, y, 14, 41);
      col = borde < 4 ? P.tinta : m > 0.6 ? (((x + y) & 1) ? P.bosque1 : P.bosque0) : m > 0.3 ? P.bosque0 : P.tinta;
    } else {
      // Seba (19-12, r2): más identidad — campo de batalla en otoño: pasto dorado, hojas rojas, cráteres de catapulta
      const m = vnoise(x, y, 20, 5), t = vnoise(x, y, 34, 71), ch = (x + y) & 1;
      col = m > 0.68 ? (ch ? P.oro1 : P.pergamino0) : m > 0.4 ? (ch ? P.pergamino0 : P.oro0) : m > 0.18 ? P.oro0 : (ch ? P.oro0 : P.madera1);   // pasto seco dorado
      if (t > 0.72) col = ch ? P.bosque1 : P.oro0;   // manchones que siguen verdes
      if (n > 0.992) col = P.carmesi1; else if (n < 0.004) col = P.antorcha; else if (n > 0.986) col = P.madera2;   // hojas caídas
      for (const [kx, ky, kr] of AS_CRATERES) {   // cráteres
        const dd = Math.hypot(wx - kx, wy - ky) + (vnoise(x, y, 4, 9) - 0.5) * 5;
        if (dd < kr) { col = dd > kr - 4 ? P.madera2 : dd > kr - 8 ? P.madera1 : ch ? P.madera0 : P.tinta; break; }
        if (dd < kr + 6 && ch) { col = P.madera1; break; }
      }
      for (const sx of [-1, 1]) {   // claros de los campamentos de bandidos: tierra pisada
        const dd = Math.hypot(wx - sx * AS.campo.x, wy) + (vnoise(x, y, 9, 13) - 0.5) * 18;
        if (dd < 120) col = dd > 112 ? (ch ? P.madera1 : col) : n > 0.7 ? P.madera1 : ch ? P.madera2 : P.madera1;
      }
      const patio = Math.abs(wy) > yM && Math.abs(wx) < 400;
      if (patio) {   // patio de losas, con pasto entre las juntas
        const ax = Math.floor((x + 1) / 7), ay = Math.floor((y + (ax & 1) * 3) / 6);
        col = (x + 1) % 7 === 0 || (y + (ax & 1) * 3) % 6 === 0 ? P.piedra0 : hash(ax, ay, 5) > 0.88 ? P.bosque1 : hash(ax, ay, 9) > 0.5 ? P.piedra2 : P.piedra1;
        if (vnoise(x, y, 8, 19) > 0.76) col = ((x + y) & 1) ? P.bosque1 : P.piedra0;   // losas que faltan
      } else if (Math.abs(wx) < 36) {   // Seba (19-12, r2): camino real de arena clara con bordillo, que no se confunda con los muros
        const bx = Math.abs(wx);
        if (bx > 32) col = P.madera0;   // bordillo
        else if (bx > 29) col = P.madera2;
        else {
          const ax = Math.floor(x / 6), ay = Math.floor((y + (ax & 1) * 3) / 6);
          col = x % 6 === 0 || (y + (ax & 1) * 3) % 6 === 0 ? P.pergamino0 : hash(ax, ay, 13) > 0.35 ? P.pergamino1 : P.pergamino2;
          if (vnoise(x, y, 7, 29) > 0.8) col = ch ? P.pergamino0 : P.madera2;   // arena sobre las losas
        }
      } else if (enSenda(wx, wy) && n > 0.25) col = ch ? P.madera1 : P.madera2;   // senda de tierra
      if (borde > -12 && ((x + y) & 1) && n > 0.4) col = P.tinta;   // sombra del bosque
    }
    const i = (y * S + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const pintar = (x0, y0, x1, y1, fn) => {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(S, Math.ceil(x1)); y1 = Math.min(S, Math.ceil(y1));
    if (x1 <= x0 || y1 <= y0) return;
    const im = g.getImageData(x0, y0, x1 - x0, y1 - y0), dd = im.data, W = x1 - x0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const cc = fn(x, y, (x - C) / ESC, (y - C) / ESC);
      if (!cc) continue;
      const k = ((y - y0) * W + (x - x0)) * 4; dd[k] = cc[0]; dd[k + 1] = cc[1]; dd[k + 2] = cc[2];
    }
    g.putImageData(im, x0, y0);
  };
  // Bases: losas en círculo
  for (const s of [1, -1]) {
    const bx = 0, by = AS.base.y * s, r = AS.base.r;
    pintar(C + (bx - r - 4) * ESC, C + (by - r - 4) * ESC, C + (bx + r + 4) * ESC, C + (by + r + 4) * ESC, (x, y, wx, wy) => {
      const dd = Math.hypot(wx - bx, wy - by);
      if (dd > r + 2) return null;
      if (dd > r - 3) return P.tinta;
      const a = Math.atan2(wy - by, wx - bx), anillo = Math.floor(dd / 18), seg = Math.floor((a + Math.PI) / (TAU / (6 + anillo * 4)));
      if (Math.abs(dd - anillo * 18) < 1.1) return P.piedra0;
      return hash(seg, anillo, 17) > 0.6 ? P.piedra3 : P.piedra2;
    });
  }
  // Seba (20-12): estrado de la caja — octágono de piedra con escalón y runas del color del equipo
  for (const sg of [1, -1]) {
    const bx = 0, by = AS.caja.y * sg, r = 58, rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], run = rgb(sg > 0 ? CHAR.B : CHAR.R), run2 = rgb(sg > 0 ? CHAR.c : CHAR.e);
    const oct = (dx, dy) => Math.max(Math.abs(dx), Math.abs(dy), (Math.abs(dx) + Math.abs(dy)) / 1.3);
    pintar(C + (bx - r - 10) * ESC, C + (by - r - 10) * ESC, C + (bx + r + 14) * ESC, C + (by + r + 16) * ESC, (x, y, wx, wy) => {
      const dx = wx - bx, dy = wy - by, o = oct(dx, dy), os = oct(dx - 6, dy - 8);
      if (o > r) return os <= r && ((x + y) & 1) ? P.tinta : null;
      if (o > r - 3) return P.tinta;
      if (o > r - 10) return dy > 0 ? P.piedra1 : P.piedra2;   // escalón
      if (o > r - 12) return P.piedra0;
      const dd = Math.hypot(dx, dy);
      if (Math.abs(dd - 38) < 2.4) { const a = Math.atan2(dy, dx); return Math.floor((a + Math.PI) / (TAU / 16)) & 1 ? run : run2; }   // anillo de runas
      if (o > r - 14) return P.piedra3;
      const ax = Math.floor(x / 5), ay = Math.floor(y / 5);
      return x % 5 === 0 || y % 5 === 0 ? P.piedra1 : hash(ax, ay, 21) > 0.5 ? P.piedra3 : P.piedra2;
    });
  }
  // Escombros (redondos)
  for (const [rx, ry, r] of asEspY(asEspX(AS.escombros))) {
    const Mg = r + 10;
    pintar(C + (rx - Mg) * ESC, C + (ry - Mg) * ESC, C + (rx + Mg + 6) * ESC, C + (ry + Mg + 8) * ESC, (x, y, wx, wy) => asPixelMuro(x, y, wx - rx, wy - ry, r, false));
  }
  // Lienzos de muralla: bloques rectos con almenas hacia afuera
  const lienzos = [];
  for (const [x1, y1, x2, y2, w] of AS_LIENZOS) for (const sx of [1, -1]) for (const sy of [1, -1]) lienzos.push([x1 * sx, y1 * sy, x2 * sx, y2 * sy, w, sy]);
  for (const [x1, y1, x2, y2, w, sy] of lienzos) {
    const vx = x2 - x1, vy = y2 - y1, L = Math.hypot(vx, vy), ux = vx / L, uy = vy / L, Mg = w + 12;
    const fn = (sombra) => (x, y, wx, wy) => {
      const px = wx - x1 - (sombra ? 7 : 0), py = wy - y1 - (sombra ? 9 : 0), t = px * ux + py * uy, q = -px * uy + py * ux;   // a lo largo / a lo ancho
      if (t < -2 || t > L + 2 || Math.abs(q) > w) return null;
      if (sombra) return ((x + y) & 1) ? P.tinta : null;
      if (Math.abs(q) > w - 2.5 || t < 0.5 || t > L - 0.5) return P.tinta;
      const afuera = q * sy * Math.sign(ux || 1) < 0;   // lado hacia el campo
      if (Math.abs(q) > w - 7 && afuera) return Math.floor(t / 7) % 2 ? P.piedra3 : P.piedra1;   // almenas
      if (vnoise(x, y, 6, 61) > 0.82) return hash(x, y, 2) > 0.5 ? P.bosque1 : P.bosque0;   // hiedra
      const fila = Math.floor((q + 100) / 4), col = Math.floor((t + (fila & 1) * 4) / 8);
      if (Math.abs(((q + 100) % 4)) < 0.6 || ((t + (fila & 1) * 4) % 8) < 1) return P.piedra0;
      return hash(col, fila, 7) > 0.55 ? P.piedra2 : hash(col, fila, 9) > 0.3 ? P.piedra3 : P.piedra1;
    };
    const bx0 = Math.min(x1, x2) - Mg, bx1 = Math.max(x1, x2) + Mg + 8, by0 = Math.min(y1, y2) - Mg, by1 = Math.max(y1, y2) + Mg + 10;
    pintar(C + bx0 * ESC, C + by0 * ESC, C + bx1 * ESC, C + by1 * ESC, fn(true));
    pintar(C + bx0 * ESC, C + by0 * ESC, C + bx1 * ESC, C + by1 * ESC, fn(false));
  }
  // Pilares del portón (cuadrados) y torres de las esquinas (redondas, con almenas)
  for (const [rx, ry, r] of asEspY(asEspX(AS.muralla.filter(m => m[2] >= 24)))) {
    const torre = r >= 30, Mg = r + 12;
    pintar(C + (rx - Mg) * ESC, C + (ry - Mg) * ESC, C + (rx + Mg + 8) * ESC, C + (ry + Mg + 10) * ESC, torre ? (x, y, wx, wy) => asPixelMuro(x, y, wx - rx, wy - ry, r, true) : (x, y, wx, wy) => {
      const dx = wx - rx, dy = wy - ry, h = r - 4;
      if (Math.abs(dx) > h || Math.abs(dy) > h) return Math.abs(dx - 7) <= h && Math.abs(dy - 9) <= h && ((x + y) & 1) ? P.tinta : null;
      if (Math.abs(dx) > h - 2.5 || Math.abs(dy) > h - 2.5) return P.tinta;
      if (Math.abs(dx) > h - 7 || Math.abs(dy) > h - 7) return (Math.floor((dx + dy + 100) / 6) & 1) ? P.piedra3 : P.piedra1;   // almenas
      return Math.abs(dx) < 3 && Math.abs(dy) < 3 ? P.piedra0 : dx + dy < 0 ? P.piedra2 : P.piedra1;
    });
  }
  // Campamentos: fogata de piedras, carpas y empalizada hacia el borde
  const carpa = spriteSimple(AS_CARPA, {}, false), estaca = spriteSimple(AS_ESTACA, {}, false);
  for (const sx of [-1, 1]) {
    const kx = sx * AS.campo.x;
    pintar(C + (kx - 14) * ESC, C - 14 * ESC, C + (kx + 14) * ESC, C + 14 * ESC, (x, y, wx, wy) => { const dd = Math.hypot(wx - kx, wy); return dd < 12 && dd > 7 ? (hash(x, y, 4) > 0.4 ? P.piedra2 : P.piedra1) : dd <= 7 ? P.tinta : null; });
    for (const [dx, dy] of [[80, -60], [86, 52]]) g.drawImage(carpa, Math.round(C + (kx + sx * dx) * ESC - carpa.width), Math.round(C + dy * ESC - carpa.height), carpa.width * 2, carpa.height * 2);
    for (let i = -6; i <= 6; i++) { const a = (sx > 0 ? 0 : Math.PI) + i * 0.17; g.drawImage(estaca, Math.round(C + (kx + Math.cos(a) * 130) * ESC - 3), Math.round(C + Math.sin(a) * 130 * ESC - 10), estaca.width * 2, estaca.height * 2); }
  }
  return { canvas: c, C };
}

const asCache = new Map();
// Estandarte del equipo en un mástil (2 cuadros: flamea)
const AS_BANDERA = [
  ['.k.......', 'kxxxxxk..', 'kxzzzxxk.', 'kxzXzxxxk', 'kxxzxxxk.', 'kxxxxxk..', 'kxxxxk...', 'k........', 'k........', 'k........', 'k........', '11.......'],
  ['.k.......', 'kxxxxxxk.', 'kxzzzxxxk', 'kxzXzxxk.', 'kxxzxxxxk', 'kxxxxxk..', 'kxxxk....', 'k........', 'k........', 'k........', 'k........', '11.......'],
];
function asBandera(eq, f) {
  const k = 'b' + eq + f;
  if (asCache.has(k)) return asCache.get(k);
  const cj = eq === 'A' ? { x: 'B', X: 'c', z: 'q' } : { x: 'R', X: 'y', z: 'q' }, o = spriteSimple(AS_BANDERA[f], cj, false);
  asCache.set(k, o);
  return o;
}
// Caja: cofre del tesoro con herrajes de oro y la gema del equipo. Cuadro 1: tapa entreabierta (bajo la mitad de vida)
const AS_COFRE = [
  ['..kkkkkkkkkkkkkkkkkk..', '.kmmmmmmmoyommmmmmmmk.', 'kmWWWWWWWoyoWWWWWWWWmk', 'kWWWWWWWWoyoWWWWWWWWWk', 'koooooooooyoooooooooOk', 'kyyyyyyyykzzkyyyyyyyyk', 'kWWWWWWWkzXXzkWWWWWWWk', 'kwWWWWWWkzXxzkWWWWWWwk', 'kwWWWWWWWkzzkWWWWWWWwk', 'kwwWWWWWWWkkWWWWWWWwwk', 'koooooooooyoooooooooOk', 'kwwwwwwwwoyowwwwwwwwwk', '.kkkkkkkkkkkkkkkkkkkk.'],
  ['..kkkkkkkkkkkkkkkkkk..', '.kmmmmmmmoyommmmmmmmk.', 'kmWWWWWWWoyoWWWWWWWWmk', 'koooooooooyoooooooooOk', 'kyOyyOyyyyOyyOyyyOyyyk', 'kyyyyyyyykzzkyyyyyyyyk', 'kWWWWWWWkzXXzkWWWWWWWk', 'kwWWWWWWkzXxzkWWWWWWwk', 'kwWWWWWWWkzzkWWWWWWWwk', 'kwwWWWWWWWkkWWWWWWWwwk', 'koooooooooyoooooooooOk', 'kwwwwwwwwoyowwwwwwwwwk', '.kkkkkkkkkkkkkkkkkkkk.'],
];
function asCofre(eq, f) {
  const k = 'c' + eq + f;
  if (asCache.has(k)) return asCache.get(k);
  const cj = eq === 'A' ? { z: 'b', X: 'c', x: 'B' } : { z: 'r', X: 'e', x: 'R' }, o = spriteSimple(AS_COFRE[f], cj);
  asCache.set(k, o);
  return o;
}

Object.assign(Renderer.prototype, {
  drawFortaleza(view) {
    const g = this.g, T = this.time;
    this.drawCampamentosAsedio();
    for (const eq of ['A', 'B']) {   // bases y estandartes en el portón y en las torres
      const s = eq === 'A' ? 1 : -1, cj = COLOR_JUGADOR[eq === 'A' ? 1 : 0], cx = this.gx(0), cy = this.gy(AS.base.y * s), R = Math.round(AS.base.r * ESC);
      this.discDither(cx, cy, R - 2, CHAR[cj.X], 3, 0);
      this.ring(cx, cy, R, PALETA.tinta, 1, 3); this.ring(cx, cy, R, CHAR[cj.z], 1, 1);
      for (const [bx, by] of [[-60, -398], [60, -398], [-352, -400], [352, -400]]) {
        const f = Math.floor(T * 3 + bx * 0.01) & 1, b = asBandera(eq, f), w = b.width * 2, h = b.height * 2;
        g.drawImage(b, this.gx(bx) - 2, this.gy(by * s) - h - 4, w, h);
      }
    }
  },
  // Seba (20-12): la caja como objetivo central — cofre grande sobre su estrado, entre dos estandartes, con haz de luz del equipo
  drawCajaAsedio(u) {
    const g = this.g, T = this.time, eq = u.owner === 'B' ? 'B' : 'A', cx = this.gx(u.x), cy = this.gy(u.y), pct = Math.max(0, u.hp / (u.mh || 1));
    const prev = this.prevPos.get('c' + u.id), golpe = prev && u.hp < prev.hp - 0.5;
    if (golpe || !prev) this.prevPos.set('c' + u.id, { hp: u.hp, t: golpe ? T : -9 });
    const p2 = this.prevPos.get('c' + u.id), tiembla = T - p2.t < 0.15 ? (Math.floor(T * 40) & 1 ? 1 : -1) : 0, rojo = T - p2.t < 0.08;
    const cj = COLOR_JUGADOR[eq === 'A' ? 1 : 0], cX = CHAR[cj.X], cz = CHAR[cj.z];
    // Aura que late sobre el estrado
    const pulso = (T * 0.8) % 1, R = 22 + Math.round(pulso * 10);
    this.ring(cx, cy, R, cz, 1, pulso < 0.6 ? 1 : 2);
    this.discDither(cx, cy - 2, 9, cX, 3, Math.floor(T * 2));
    // Haz de luz del equipo hacia arriba (se apaga con la vida)
    const hz = Math.round(26 + 14 * pct), ah = 5 + Math.round(Math.sin(T * 3) * 1);
    g.globalAlpha = 0.18 + 0.12 * pct; g.fillStyle = cz; g.fillRect(cx - ah, cy - 14 - hz, ah * 2, hz);
    g.globalAlpha = 0.35 * pct + 0.1; g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 1, cy - 14 - hz, 2, hz); g.globalAlpha = 1;
    // Estandartes a los lados
    for (const lx of [-34, 28]) { const b = asBandera(eq, (Math.floor(T * 3) + (lx > 0 ? 1 : 0)) & 1); g.drawImage(b, cx + lx, cy - b.height * 2 + 4, b.width * 2, b.height * 2); }
    // Cofre al doble, con brillo de oro que sale por la tapa
    const sp = asCofre(eq, pct < 0.5 ? 1 : 0), k = 2, w = sp.width * k, h = sp.height * k;
    g.drawImage(sp, cx - (w >> 1) + tiembla, cy - h + 6, w, h);
    if (rojo) { g.globalAlpha = 0.45; g.fillStyle = PALETA.pergamino2; g.fillRect(cx - (w >> 1) + 2 + tiembla, cy - h + 8, w - 4, h - 4); g.globalAlpha = 1; }
    for (let i = 0; i < 3; i++) {   // chispas de oro que suben
      const f = (T * 0.9 + i / 3) % 1, sx = cx + Math.round(Math.sin(i * 2.4 + T) * 12), sy = cy - h + 4 - Math.round(f * 22);
      g.fillStyle = f < 0.5 ? PALETA.oro2 : PALETA.oro1; g.fillRect(sx, sy, 1, 1);
    }
    // Barra de vida grande
    const bw = 52, by = cy - h - 6;
    g.fillStyle = PALETA.tinta; g.fillRect(cx - bw / 2 - 2, by - 2, bw + 4, 7);
    g.fillStyle = PALETA.noche; g.fillRect(cx - bw / 2, by, bw, 3);
    g.fillStyle = pct < 0.3 && Math.floor(T * 4) & 1 ? PALETA.pergamino2 : cz; g.fillRect(cx - bw / 2, by, Math.round(bw * pct), 3);
    g.fillStyle = PALETA.pergamino2; g.fillRect(cx - bw / 2, by, Math.round(bw * pct), 1);
    for (const q of [0.25, 0.5, 0.75]) { g.fillStyle = PALETA.tinta; g.fillRect(cx - bw / 2 + Math.round(bw * q), by, 1, 3); }
  },
});

// ----------------------------------------------------------------- Seba (19-12, r2): campamentos de bandidos
const ARBOL_OTONO = { bosque0: 'madera0', bosque1: 'antorcha', bosque2: 'oro1' };   // copas de otoño
// Tropas (Z = pañuelo o banderín: gris si son neutrales, color del equipo si son aliados). Cuadro 0 y 1: paso
const AS_SPR = {
  bandidoAs: [
    ['...wwww.....', '..wWWWWw....', '..WppppW....', '..WkpkpW..m.', '..wppppw..m.', '...ZZZZ...m.', '.pWWZZWWWpm.', '.pWWWWWW....', '..WWwwWW....', '..ww..ww....', '..k....k....'],
    ['...wwww.....', '..wWWWWw....', '..WppppW....', '..WkpkpW..m.', '..wppppw..m.', '...ZZZZ...m.', '.pWWZZWWWpm.', '.pWWWWWW....', '..WWwwWW....', '...ww.ww....', '...k..k.....'],
  ],
  arqueroAs: [
    ['...gggg..W..', '..gGGGGg..W.', '..GppppG...W', '..GkpkpG...W', '..gppppg...W', '...ZZZZ....W', '.pGGZZGGppkW', '.pGGGGGG...W', '..GGwwGG..W.', '..ww..ww.W..', '..k....k....'],
    ['...gggg..W..', '..gGGGGg..W.', '..GppppG...W', '..GkpkpG...W', '..gppppg...W', '...ZZZZ....W', '.pGGZZGGppkW', '.pGGGGGG...W', '..GGwwGG..W.', '...ww.ww.W..', '...k..k.....'],
  ],
  catapultaAs: [   // Seba (20-12): catapulta nueva — ruedas con rayos, cuchara con piedra, cuerda y banderín. 0 cargada · 1 disparo · 2 vacía
    ['...................kZZZk...', '...................kZZk....', '...................kk......', '...................k.......', '..kkkk.............k.......', '.kp43pk............k.......', '.kw34wkk...........k.......', '..kwwmWWk.........kmk......', '....kkWmWk.......kmWk......', '.......kWmWk....kmWk.......', '.........kWmWkkkmWk.p......', '..........kWmbbWk..p.......', '..........kmWkkWmkp........', '.kkkkkkkkkwWkkkkWwkkkkkkkk.', 'kWmWWWWWWWWWWWWWWWWWWWWWmWk', 'kwwwwbwwwwwwwwwwwwwwbwwwwwk', '.kkkkkk.kkkkkkkkkkk.kkkkkk.', 'k3w4w3k...........k3w4w3k..', 'kw434wk...........kw434wk..', 'k3w4w3k...........k3w4w3k..', '.kkkkk.............kkkkk...'],
    ['..........kkkk.....kZZZk...', '.........kwwwwk.....kZZk...', '..........kmWk......kk.....', '..........kmWk......k......', '..........kmWk......k......', '..........kmWk......k......', '..........kmWk......k......', '..........kmWk....kmk......', '..........kmWk...kmWk......', '..........kmWk..kmWk.......', '..........kWmWkkmWk........', '..........kWmbbWk..........', '..........kmWkkWmk.........', '.kkkkkkkkkwWkkkkWwkkkkkkkk.', 'kWmWWWWWWWWWWWWWWWWWWWWWmWk', 'kwwwwbwwwwwwwwwwwwwwbwwwwwk', '.kkkkkk.kkkkkkkkkkk.kkkkkk.', 'k3w4w3k...........k3w4w3k..', 'kw434wk...........kw434wk..', 'k3w4w3k...........k3w4w3k..', '.kkkkk.............kkkkk...'],
    ['...................kZZZk...', '...................kZZk....', '...................kk......', '...................k.......', '..kkkk.............k.......', '.kwwwwk............k.......', '.kwmWwkk...........k.......', '..kwwmWWk.........kmk......', '....kkWmWk.......kmWk......', '.......kWmWk....kmWk.......', '.........kWmWkkkmWk.p......', '..........kWmbbWk..p.......', '..........kmWkkWmkp........', '.kkkkkkkkkwWkkkkWwkkkkkkkk.', 'kWmWWWWWWWWWWWWWWWWWWWWWmWk', 'kwwwwbwwwwwwwwwwwwwwbwwwwwk', '.kkkkkk.kkkkkkkkkkk.kkkkkk.', 'k3w4w3k...........k3w4w3k..', 'kw434wk...........kw434wk..', 'k3w4w3k...........k3w4w3k..', '.kkkkk.............kkkkk...'],
  ],
};
// Carpa y estaca de la empalizada (se pintan en el piso)
const AS_CARPA = ['......kk......', '.....kPPk.....', '....kPpPPk....', '...kPPpPPPk...', '..kPPPpPPPPk..', '.kPPPPpPPPPPk.', 'kPPPPkkkPPPPPk', 'kpPPkwwwkPPPpk', 'kkkkkwwwkkkkkk'];
const AS_ESTACA = ['.k.', 'kmk', 'kmk', 'kWk', 'kWk', 'kwk'];
Object.assign(Renderer.prototype, {
  tropaAsedioImg(kind, eq, f, izq) {   // solo la catapulta usa este dibujo propio
    const k = 't' + kind + eq + f + (izq ? 'i' : 'd');
    if (asCache.has(k)) return asCache.get(k);
    const z = eq === 'A' ? 'B' : eq === 'B' ? 'R' : 'W';
    let o = spriteSimple(AS_SPR[kind][f], { Z: z });
    if (izq) { const c = document.createElement('canvas'); c.width = o.width; c.height = o.height; const g = c.getContext('2d'); g.translate(o.width, 0); g.scale(-1, 1); g.drawImage(o, 0, 0); o = c; }
    asCache.set(k, o);
    return o;
  },
  // Seba (20-12): bandidos y arquero con los modelos del PvE (escuincle enmascarado con daga; ballestero), teñidos del equipo que los ganó
  drawTropaAsedio(u) {
    const g = this.g, T = this.time, cx = this.gx(u.x), cy = this.gy(u.y), eq = u.owner;
    const prev = this.prevPos.get('t' + u.id), mueve = prev && Math.hypot(prev.x - u.x, prev.y - u.y) > 0.2;
    this.prevPos.set('t' + u.id, { x: u.x, y: u.y });
    const ataca = u.flags & 512, izq = Math.cos(u.f || 0) < -0.05, f = mueve ? Math.floor(T * 9 + u.id) & 1 : 0;
    const col = eq === 'A' ? CHAR.B : eq === 'B' ? CHAR.R : PALETA.madera2;
    const cat = u.kind === 'catapultaAs';
    let top;
    // Golpe recibido: tiembla y destella
    const pv = this.prevPos.get('h' + u.id);
    if (!pv || u.hp < pv.hp - 0.5) this.prevPos.set('h' + u.id, { hp: u.hp, t: pv ? T : -9 });
    else pv.hp = u.hp;
    const hit = T - this.prevPos.get('h' + u.id).t < 0.14, sh = hit ? (Math.floor(T * 50) & 1 ? 1 : -1) : 0;
    if (cat) {   // catapulta con su artillero detrás
      const pa = this.prevPos.get('a' + u.id) || { t: -9, on: false };
      if (ataca && !pa.on) pa.t = T;
      pa.on = !!ataca; this.prevPos.set('a' + u.id, pa);
      const dt = T - pa.t, fr = dt < 0.45 && dt >= 0.28 ? 1 : dt < 0.28 ? 0 : dt < 1.4 ? 2 : 0;
      this.ring(cx, cy + 2, 13, col, 1, 1);
      const op = personaje({ clase: 'escuincle', ropa: 1, arbol: null, botas: false, color: eq === 'A' ? 1 : eq === 'B' ? 0 : 4 }, fr === 2 ? Math.floor(T * 6) & 1 : 0)[izq ? 'izq' : 'der'];
      g.drawImage(op, cx + (izq ? 10 : -10) - (op.width >> 1), cy + 4 - op.height);
      const s = this.tropaAsedioImg(u.kind, eq === 'A' || eq === 'B' ? eq : 'N', fr, izq), w = s.width * 1.4, h = s.height * 1.4;
      g.drawImage(s, cx - w / 2 + sh, cy - h + 4, w, h);
      if (fr === 1) { g.fillStyle = PALETA.pergamino2; g.fillRect(cx + (izq ? -4 : 2), cy - h + 2, 2, 1); }   // polvo del disparo
      top = cy - h;
    } else {
      this.ring(cx, cy + 6, 7, col, 1, 1);
      const look = { clase: u.kind === 'arqueroAs' ? 'ballestero' : 'escuincle', ropa: 1, arbol: null, botas: false, color: eq === 'A' ? 1 : eq === 'B' ? 0 : 4 };
      const quieto = !mueve && !ataca ? (Math.floor(T * 1.5 + u.id) & 1) : f;   // respira aunque esté quieto
      const spr = personaje(look, quieto)[izq ? 'izq' : 'der'], sw = spr.width, sh2 = spr.height;
      const em = ataca && u.kind === 'bandidoAs' ? 3 : 0;   // estocada hacia adelante
      const sx = cx - (sw >> 1) + Math.round(Math.cos(u.f || 0) * em) + sh, sy = cy + 6 - sh2 + Math.round(Math.sin(u.f || 0) * em);
      const arma = armaRotada(u.kind === 'arqueroAs' ? 'ballestaMano' : 'daga', idxAng((u.f || 0) + (ataca && u.kind === 'bandidoAs' ? 0.7 : 0)));
      const hx = sx + (izq ? sw - (MANO.x + 1) : MANO.x + 1), hy = sy + MANO.y + 1, detras = Math.sin(u.f || 0) < -0.4;
      if (detras) g.drawImage(arma, hx - 14, hy - 14);
      g.drawImage(spr, sx, sy);
      if (!detras) g.drawImage(arma, hx - 14, hy - 14);
      if (ataca && u.kind === 'arqueroAs') { g.fillStyle = PALETA.pergamino2; g.fillRect(hx + Math.round(Math.cos(u.f || 0) * 6), hy + Math.round(Math.sin(u.f || 0) * 6), 1, 1); }   // virote listo
      top = sy;
    }
    if (hit) { g.fillStyle = PALETA.pergamino2; for (let i = 0; i < 3; i++) g.fillRect(cx - 4 + ((u.id * 7 + i * 5 + Math.floor(T * 30)) % 9), top + 6 + i * 4, 1, 1); }
    const bw = cat ? 20 : 12, by = top - 3, pct = Math.max(0, u.hp / (u.mh || 1));   // vida
    g.fillStyle = PALETA.tinta; g.fillRect(cx - bw / 2 - 1, by - 1, bw + 2, 4);
    g.fillStyle = PALETA.noche; g.fillRect(cx - bw / 2, by, bw, 2);
    g.fillStyle = eq === 'A' || eq === 'B' ? col : PALETA.pergamino0; g.fillRect(cx - bw / 2, by, Math.round(bw * pct), 2);
  },
  drawTiroAsedio(z, cx, cy) {
    const g = this.g, k = z.prog || 0;
    if (z.w === 2) {   // piedra en parábola
      const h = Math.round(Math.sin(Math.PI * k) * 16);
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 1, cy, 3, 1);   // sombra
      g.fillRect(cx - 2, cy - h - 2, 5, 5); g.fillStyle = PALETA.piedra2; g.fillRect(cx - 1, cy - h - 1, 3, 3); g.fillStyle = PALETA.piedra3; g.fillRect(cx - 1, cy - h - 1, 1, 1);
      return;
    }
    const a = z.a || 0, dx = Math.cos(a), dy = Math.sin(a), y = cy - 6;   // flecha
    for (let i = 0; i < 6; i++) { g.fillStyle = i === 5 ? PALETA.piedra3 : i < 2 ? PALETA.pergamino2 : PALETA.madera2; g.fillRect(Math.round(cx - dx * (5 - i)), Math.round(y - dy * (5 - i)), 1, 1); }
  },
  drawCampamentosAsedio() {   // fogatas (las carpas y la empalizada están en el piso)
    const g = this.g, T = this.time;
    for (const sx of [-1, 1]) {
      const cx = this.gx(sx * AS.campo.x), cy = this.gy(0), f = Math.floor(T * 8) % 3;
      g.fillStyle = PALETA.carmesi1; g.fillRect(cx - 2, cy - 3 - f % 2, 5, 3);
      g.fillStyle = PALETA.antorcha; g.fillRect(cx - 1, cy - 5 - f, 3, 3);
      g.fillStyle = PALETA.oro2; g.fillRect(cx, cy - 4 - (f & 1), 1, 2);
    }
  },
});
