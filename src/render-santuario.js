// =====================================================================
//  LOLA — DIBUJO DEL SANTUARIO (Seba 13-12): santuario nocturno.
//  Piso de losas azuladas con musgo, ruinas (columnas rotas), bosque
//  oscuro de borde, bases, tres altares (anillo de piedras rúnicas y un
//  cristal que flota) que toman el color del equipo dueño, y luciérnagas.
//  Todo lo fijo se pinta una vez; los altares y cristales son imágenes en
//  caché por color (en cada cuadro solo se pegan).
// =====================================================================

// Píxel de una columna rota vista desde arriba (null = fuera). dx, dy en mundo desde su centro.
function saPixelRuina(x, y, dx, dy, r) {
  const P = CM_COLS, dd = Math.hypot(dx, dy) + (vnoise(x, y, 5, 29) - 0.5) * 4, n = hash(x, y, 19);
  if (dd > r) { const ds = Math.hypot(dx - 6, (dy - 8) * 1.3); return ds < r ? (((x + y) & 1) ? P.tinta : null) : null; }   // sombra
  if (dd > r - 2.5) return P.tinta;
  if (Math.abs(vnoise(x, y, 5, 83) - 0.5) < 0.035) return P.tinta;   // grietas
  if (vnoise(x, y, 7, 47) > 0.78) return n > 0.5 ? P.bosque1 : P.bosque0;   // musgo
  if (dd < r * 0.55 && Math.abs(dd - r * 0.4) < 1.2) return P.piedra1;   // anillo del tambor
  const luz = (-dx - dy) / (r * 1.4) + (n - 0.5) * 0.25;
  if (luz > 0.55 && n > 0.6) return P.pergamino2;   // brillo de luna
  return luz > 0.35 ? P.pergamino1 : luz > -0.1 ? P.piedra3 : P.piedra2;   // Seba (13-12): piedras claras, que se distingan del piso
}
function generarSantuario() {
  const R = CONFIG.RADIO_ARENA, M = 360, S = Math.ceil((R * ESC + M) * 2), C = S / 2, P = CM_COLS;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d'), img = g.createImageData(S, S), d = img.data;
  // Caminos de losas: de cada base a sus dos altares más cercanos y entre los altares [x1, y1, x2, y2, ancho]
  const [AN, ASO, ASE] = SA.altares, bA = [SA.base.x, SA.base.y], bB = [-SA.base.x, SA.base.y];
  const caminos = [[...bA, AN[0], AN[1], 34], [...bA, ASO[0], ASO[1], 34], [...bB, AN[0], AN[1], 34], [...bB, ASE[0], ASE[1], 34], [ASO[0], ASO[1], ASE[0], ASE[1], 30]];
  const enCamino = (wx, wy) => {
    for (const [x1, y1, x2, y2, w] of caminos) {
      const sx = x2 - x1, sy = y2 - y1, L = sx * sx + sy * sy, t = Math.max(0, Math.min(1, ((wx - x1) * sx + (wy - y1) * sy) / L));
      if (Math.hypot(wx - x1 - sx * t, wy - y1 - sy * t) < w) return true;
    }
    return false;
  };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const wx = (x - C) / ESC, wy = (y - C) / ESC, n = hash(x, y, 3);
    const borde = Math.hypot(wx, wy) - R + (vnoise(x, y, 12, 17) - 0.5) * 22;   // > 0: bosque oscuro
    let col;
    if (borde > 0) {   // copas del bosque de noche, con luciérnagas quietas
      const m = vnoise(x, y, 14, 41);
      col = borde < 4 ? P.tinta : m > 0.62 ? (((x + y) & 1) ? P.bosque0 : P.marea0) : m > 0.35 ? P.marea0 : P.tinta;
      if (n > 0.9985) col = P.espectro2;
    } else {
      const m = vnoise(x, y, 22, 5), t = vnoise(x, y, 36, 71);
      col = m > 0.68 ? (((x + y) & 1) ? P.piedra1 : P.piedra0) : m > 0.3 ? P.piedra0 : (((x + y) & 1) ? P.piedra0 : P.noche);   // Seba (13-12): tierra azulada un poco más clara
      if (t > 0.74 && ((x + y) & 1) && n > 0.35) col = P.bosque0;   // pasto oscuro, ralo
      if (n > 0.992) col = P.piedra1; else if (n < 0.004) col = P.espectro1;   // piedritas y brotes que brillan
      if (enCamino(wx, wy)) {   // losas
        const ax = Math.floor((x + 2) / 8), ay = Math.floor((y + (ax & 1) * 3) / 6);
        col = (x + 2) % 8 === 0 || (y + (ax & 1) * 3) % 6 === 0 ? P.tinta : hash(ax, ay, 7) > 0.85 ? P.bosque0 : hash(ax, ay, 9) > 0.5 ? P.piedra1 : P.piedra2;
        if (vnoise(x, y, 9, 13) > 0.74) col = P.piedra0;   // losas que faltan
      }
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
  // Plaza de cada altar: losas en anillos con runas talladas
  for (const [ax, ay] of SA.altares) {
    const r = SA.r + 10;
    pintar(C + (ax - r - 4) * ESC, C + (ay - r - 4) * ESC, C + (ax + r + 4) * ESC, C + (ay + r + 4) * ESC, (x, y, wx, wy) => {
      const dd = Math.hypot(wx - ax, wy - ay);
      if (dd > r + 2) return null;
      if (dd > r - 2) return P.tinta;
      const anillo = Math.floor(dd / 16), a = Math.atan2(wy - ay, wx - ax), seg = Math.floor((a + Math.PI) / (TAU / (6 + anillo * 4)));
      if (Math.abs(dd - anillo * 16) < 1.1 || Math.abs(((a + Math.PI) % (TAU / (6 + anillo * 4))) * dd) < 1.1) return P.tinta;
      if (anillo === 2 && hash(seg, 3, 5) > 0.5 && Math.abs(dd - 40) < 2 && ((x + y) & 1)) return P.vacio1;   // runas talladas
      return hash(seg, anillo, 11) > 0.6 ? P.piedra2 : P.piedra1;
    });
    // pedestal del cristal
    pintar(C + (ax - 14) * ESC, C + (ay - 10) * ESC, C + (ax + 14) * ESC, C + (ay + 14) * ESC, (x, y, wx, wy) => {
      const dx = wx - ax, dy = wy - ay;
      if (Math.abs(dx) > 12 || dy < -8 || dy > 12) return null;
      if (Math.abs(dx) > 10 || dy < -6 || dy > 10) return P.tinta;
      return dy < 0 ? P.piedra3 : dx < -4 ? P.piedra2 : P.piedra1;
    });
  }
  // Bases: losas en círculo
  for (const s of [1, -1]) {
    const bx = SA.base.x * s, by = SA.base.y, r = SA.base.r;
    pintar(C + (bx - r - 4) * ESC, C + (by - r - 4) * ESC, C + (bx + r + 4) * ESC, C + (by + r + 4) * ESC, (x, y, wx, wy) => {
      const dd = Math.hypot(wx - bx, wy - by);
      if (dd > r + 2) return null;
      if (dd > r - 3) return P.tinta;
      const ax = Math.floor((x + 3) / 6), ay = Math.floor(y / 5);
      return (x + 3) % 6 === 0 || y % 5 === 0 ? P.piedra0 : (ax + ay) % 3 === 0 ? P.piedra2 : P.piedra1;
    });
  }
  // Ruinas
  for (const [rx, ry, r] of SA_ROCAS) {
    const Mg = r + 10;
    pintar(C + (rx - Mg) * ESC, C + (ry - Mg) * ESC, C + (rx + Mg + 6) * ESC, C + (ry + Mg + 8) * ESC, (x, y, wx, wy) => saPixelRuina(x, y, wx - rx, wy - ry, r));
  }
  return { canvas: c, C };
}

const ARBOL_NOCHE = { bosque0: 'vacio2', bosque1: 'magia', bosque2: 'piedra3' };   // Seba (13-12): copas lila pálido, místicas
// Colores del altar según dueño: null = sin dueño (violeta), 'A' = azul, 'B' = rojo
const saCols = (eq) => eq === 'A' ? COLOR_JUGADOR[1] : eq === 'B' ? COLOR_JUGADOR[0] : { x: 'A', X: 'D', z: 'I' };
const SA_PIEDRA = ['.333.', '32223', '22z22', '2zzz2', '22z22', '2x2x2', '22222', '11111'];   // piedra con runa
const SA_CRISTAL = ['..z..', '.zqX.', '.zqXx', 'zzqXx', 'zzXXx', '.zXx.', '.zXx.', '..x..'];
const saCache = new Map();
// Anillo de piedras rúnicas del altar (una imagen por color)
function saAnillo(eq) {
  const k = 'an' + eq;
  if (saCache.has(k)) return saCache.get(k);
  const cj = saCols(eq), pie = spriteSimple(SA_PIEDRA, { x: cj.x, z: cj.z });
  const R = Math.round(SA.r * ESC), S = R * 2 + 16, c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 + TAU / 16;
    g.drawImage(pie, Math.round(S / 2 + Math.cos(a) * (R - 1) - pie.width / 2), Math.round(S / 2 + Math.sin(a) * (R - 1) - pie.height + 3));
  }
  const o = { c, off: S / 2 };
  saCache.set(k, o);
  return o;
}
function saCristal(eq) {
  const k = 'cr' + eq;
  if (saCache.has(k)) return saCache.get(k);
  const cj = saCols(eq), o = spriteSimple(SA_CRISTAL, { x: cj.x, X: cj.X, z: cj.z });
  saCache.set(k, o);
  return o;
}
// Luciérnagas: puntos fijos que flotan (unas pocas, una llamada cada una)
const SA_LUCES = Array.from({ length: 26 }, (_, i) => { const a = hash(i, 1, 51) * TAU, r = 60 + hash(i, 2, 53) * 500; return [Math.cos(a) * r, Math.sin(a) * r * 0.9, hash(i, 3, 57) * TAU]; });

// Portal (Seba 13-12): óvalo con remolino; turquesa quieto, magenta cuando alguien lo está usando. 4 cuadros por color, en caché
function saPortal(activo, f, pal) {
  const k = 'pt' + (pal || '') + (activo ? 1 : 0) + f;
  if (saCache.has(k)) return saCache.get(k);
  const W = 44, H = 28, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), P = activo ? [PALETA.magenta0, PALETA.magenta1, PALETA.magenta2] : pal === 'oro' ? [PALETA.oro0, PALETA.oro1, PALETA.oro2] : [PALETA.espectro0, PALETA.espectro1, PALETA.espectro2];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const dx = (x + 0.5 - W / 2) / (W / 2), dy = (y + 0.5 - H / 2) / (H / 2), d = Math.hypot(dx, dy);
    if (d > 1) continue;
    let col;
    if (d > 0.86) col = PALETA.tinta;
    else if (d > 0.72) col = P[2];
    else { const a = Math.atan2(dy, dx) + d * 4 - f * TAU / 48, s = Math.sin(a * 3) + (((x + y) & 1) ? 0.12 : -0.12);   // Seba (13-12): 16 cuadros por vuelta (1/3 de giro, el remolino tiene 3 brazos) y bordes tramados: giro suave
      col = d < 0.2 ? PALETA.pergamino2 : s > 0.6 ? P[2] : s > -0.05 ? P[1] : P[0]; }
    g.fillStyle = col; g.fillRect(x, y, 1, 1);
  }
  saCache.set(k, c);
  return c;
}

Object.assign(Renderer.prototype, {
  drawSantuario(view) {
    const g = this.g, T = this.time, sa = view.sa;
    SA.portales.p.forEach(([px, py], i) => {   // portales
      const pt = sa && sa.pt ? sa.pt : [[0, 0], [0, 0]], q = [pt[0][0] || pt[1][0], Math.max(pt[0][1], pt[1][1])], on = !!q[0];   // Seba (13-12): si alguien pisa uno, los dos se encienden (aviso de que alguien viene)
      const cx = this.gx(px), cy = this.gy(py), s = saPortal(on, Math.floor(T * (on ? 20 : 10)) % 16);
      g.drawImage(s, cx - (s.width >> 1), cy - (s.height >> 1));
      if (on && q[1] > 0) { const a0 = -Math.PI / 2; this.arc(cx, cy, 24, a0, a0 + TAU * q[1], PALETA.tinta, 3); this.arc(cx, cy, 24, a0, a0 + TAU * q[1], PALETA.magenta2, 2); }
    });
    for (const [i, eq] of ['A', 'B'].entries()) {   // bases, con su medidor alrededor
      const s = eq === 'A' ? 1 : -1, cj = COLOR_JUGADOR[eq === 'A' ? 1 : 0], cx = this.gx(SA.base.x * s), cy = this.gy(SA.base.y), R = Math.round(SA.base.r * ESC);
      const carga = sa && sa.cg === eq;
      this.discDither(cx, cy, R - 2, CHAR[cj.X], 3, 0);
      this.ring(cx, cy, R, PALETA.tinta, 1, 3); this.ring(cx, cy, R, CHAR[cj.z], 1, carga ? 2 : 1);
      const m = sa ? sa.m[i] : 0;
      if (m > 0) { const a0 = -Math.PI / 2; this.arc(cx, cy, R + 3, a0, a0 + TAU * m, PALETA.tinta, 3); this.arc(cx, cy, R + 3, a0, a0 + TAU * m, CHAR[cj.z], 2); }
      const t = texto(`${Math.floor(m * 100)}%`, CHAR[cj.z]); g.drawImage(t, cx - (t.width >> 1), cy + R + 5);
    }
    SA.altares.forEach(([ax, ay], i) => {   // altares
      const a = sa ? sa.a[i] : [null, null, 0, 0], dueno = a[0], cx = this.gx(ax), cy = this.gy(ay), R = Math.round(SA.r * ESC);
      const cj = saCols(dueno);
      if (dueno) this.discDither(cx, cy, R - 4, CHAR[cj.X], 3, Math.floor(T * 2));   // el piso brilla con el color del dueño
      this.ring(cx, cy, R, PALETA.tinta, 1, 2); this.ring(cx, cy, R, CHAR[cj.z], dueno ? 1 : 0.6, 1);
      if (a[3]) this.ring(cx, cy, R + 3, Math.floor(T * 6) % 2 ? PALETA.pergamino2 : PALETA.carmesi2, 1, 1);   // disputado
      if (a[1] && a[2] > 0) { const cc = CHAR[saCols(a[1]).z], a0 = -Math.PI / 2; this.arc(cx, cy, R + 3, a0, a0 + TAU * Math.min(1, a[2]), PALETA.tinta, 3); this.arc(cx, cy, R + 3, a0, a0 + TAU * Math.min(1, a[2]), cc, 2); }
      const an = saAnillo(dueno); g.drawImage(an.c, cx - an.off, cy - an.off);   // anillo de piedras rúnicas y cristal que flota (imágenes en caché)
      const cr = saCristal(dueno), bob = Math.round(Math.sin(T * 2 + i) * 2), w = Math.round(cr.width * 2.1), h = Math.round(cr.height * 2.1);   // Seba (13-12): gema 5% más grande y más arriba
      const gy = cy - h - 8 + bob;
      g.drawImage(cr, cx - (w >> 1), gy, w, h);
      if (dueno) {   // Seba (13-12): de vez en cuando, un rayo del color del equipo baja de la gema a una piedra de abajo (solo estético)
        const slot = Math.floor(T * 4 + i * 1.7), ph = T * 4 + i * 1.7 - slot;
        if (hash(slot, i, 61) < 0.3 && ph < 0.6) {
          const k = 1 + Math.floor(hash(slot, i, 67) * 4), a = k * TAU / 8 + TAU / 16, Rr = Math.round(SA.r * ESC) - 1;   // piedras de abajo (k = 1..4)
          const sx = Math.round(cx + Math.cos(a) * Rr), sy = Math.round(cy + Math.sin(a) * Rr) - 4, col = CHAR[cj.z];
          this.linea(cx - 1, gy + h - 3, sx - 1, sy - 1, PALETA.tinta, 3, slot, 4);
          this.linea(cx, gy + h - 2, sx, sy, ph < 0.3 ? PALETA.pergamino2 : col, 3, slot, 2);
          g.fillStyle = col; g.fillRect(sx - 2, sy - 1, 5, 3); g.fillStyle = PALETA.pergamino2; g.fillRect(sx - 1, sy, 3, 1);   // chispa en la piedra
        }
      }
      if (sa && sa.ab > 0) { const t = texto(String(sa.ab), PALETA.pergamino2); g.drawImage(t, cx - (t.width >> 1), cy + 10); }
    });
  },
  // Encima de todo: luciérnagas
  drawSantuarioArriba(view) {
    const g = this.g, T = this.time;
    g.fillStyle = PALETA.espectro2;
    for (const [lx, ly, f] of SA_LUCES) {
      if (Math.sin(T * 1.3 + f * 3) < -0.2) continue;   // titilan
      g.fillRect(this.gx(lx + Math.sin(T * 0.4 + f) * 18), this.gy(ly + Math.cos(T * 0.3 + f) * 12), 1, 1);
    }
  },
});
