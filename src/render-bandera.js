// =====================================================================
//  LOLA — DIBUJO DE LA CUMBRE (Seba 05-12)
//  Piso de tierra y arena, borde de nubes, rocas de granito con nieve,
//  bases (círculos con su medidor), Heleo, la bandera, la neblina y la
//  marca grande sobre el portador.
// =====================================================================

const CM_COLS = (() => { const h = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; const P = {}; for (const [k, v] of Object.entries(PALETA)) P[k] = h(v); return P; })();
// Píxel de una roca de granito con capa de nieve (null = fuera). dx, dy en mundo desde su centro.
function cmPixelRoca(x, y, dx, dy, r, agrietada) {
  const P = CM_COLS, dd = Math.hypot(dx, dy) + (vnoise(x, y, 5, 13) - 0.5) * 5, n = hash(x, y, 9);
  if (dd > r) { const ds = Math.hypot(dx - 5, (dy - 7) * 1.3); return ds < r ? (((x + y) & 1) ? P.madera1 : null) : null; }   // sombra
  if (dd > r - 2.5) return P.tinta;
  if (agrietada && Math.abs(vnoise(x, y, 4, 61) - 0.5) < 0.04) return P.tinta;   // grietas: estas rocas caen a los 4:00
  const luz = (-dx - dy) / (r * 1.4) + (n - 0.5) * 0.25;
  if (dy < -r * 0.35 + (vnoise(x, y, 6, 3) - 0.5) * 10) return luz > 0.2 ? P.pergamino2 : P.piedra3;   // nieve arriba
  return luz > 0.45 ? P.piedra2 : luz > 0.05 ? P.piedra1 : luz > -0.45 ? P.piedra0 : P.noche;
}
// Fondo: se pinta una vez (sin las rocas del paso, que se dibujan aparte mientras estén en pie)
function generarCumbre() {
  const R = CONFIG.RADIO_ARENA, M = 360, S = Math.ceil((R * ESC + M) * 2), C = S / 2, P = CM_COLS;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d'), img = g.createImageData(S, S), d = img.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const wx = (x - C) / ESC, wy = (y - C) / ESC, n = hash(x, y, 3);
    const borde = Math.hypot(wx, wy) - R + (vnoise(x, y, 14, 17) - 0.5) * 22;   // > 0: nubes
    let col;
    if (borde > 0) {   // mar de nubes: blanco y gris azulado, con sombra tramada al pie del borde
      const m = vnoise(x + y * 0.2, y, 30, 41);
      col = borde < 5 ? (((x + y) & 1) ? P.piedra2 : P.pergamino1) : m > 0.6 ? P.pergamino2 : m > 0.35 ? P.piedra3 : (((x + y) & 1) ? P.piedra3 : P.acero2);
    } else {   // tierra y arena (sin pasto)
      const m = vnoise(x, y, 26, 5), t = vnoise(x, y, 40, 71);
      col = t > 0.62 ? (m > 0.5 ? P.madera2 : (((x + y) & 1) ? P.madera2 : P.pergamino0)) : m > 0.6 ? P.pergamino1 : m > 0.3 ? P.pergamino0 : (((x + y) & 1) ? P.pergamino0 : P.madera2);
      if (n > 0.986) col = P.piedra2; else if (n < 0.01) col = P.madera1;   // piedritas
      const gr = Math.abs(vnoise(x, y, 18, 77) - 0.5);
      if (gr < 0.01 && vnoise(x, y, 40, 91) > 0.5) col = P.madera1;   // grietas secas
      if (borde > -14) col = (((x + y) & 1) && n > 0.3) ? P.piedra3 : col;   // escarcha junto a las nubes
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
  // Bases: losas de piedra en círculo
  for (const s of [1, -1]) {
    const bx = CM.base.x * s, by = CM.base.y, r = CM.base.r;
    pintar(C + (bx - r - 4) * ESC, C + (by - r - 4) * ESC, C + (bx + r + 4) * ESC, C + (by + r + 4) * ESC, (x, y, wx, wy) => {
      const dd = Math.hypot(wx - bx, wy - by);
      if (dd > r + 2) return null;
      if (dd > r - 3) return P.piedra0;
      const ax = Math.floor((x + 3) / 6), ay = Math.floor(y / 5);
      return (x + 3) % 6 === 0 || y % 5 === 0 ? P.piedra1 : (ax + ay) % 3 === 0 ? P.piedra3 : P.piedra2;
    });
  }
  // Cumbre: piso de piedra suelta alrededor de la bandera
  pintar(C - 148 * ESC, C - 148 * ESC, C + 148 * ESC, C + 148 * ESC, (x, y, wx, wy) => {
    const dd = Math.hypot(wx, wy) + (vnoise(x, y, 6, 8) - 0.5) * 10, n = hash(x, y, 5);
    if (dd > 132) return null;
    return n > 0.93 ? P.piedra2 : n > 0.6 ? P.pergamino2 : n > 0.08 ? P.pergamino1 : P.madera2;   // roca clara y arena fina
  });
  // Rocas fijas
  for (const [rx, ry, r] of cmRocas(true)) {
    const Mg = r + 10;
    pintar(C + (rx - Mg) * ESC, C + (ry - Mg) * ESC, C + (rx + Mg + 6) * ESC, C + (ry + Mg + 8) * ESC, (x, y, wx, wy) => cmPixelRoca(x, y, wx - rx, wy - ry, r, false));
  }
  return { canvas: c, C };
}
// Roca del paso (agrietada), en caché
const cmCacheRoca = new Map();
function cmSpriteRoca(r) {
  if (cmCacheRoca.has(r)) return cmCacheRoca.get(r);
  const Mg = r + 10, S = Math.ceil((Mg * 2 + 8) * ESC), c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d'), im = g.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const col = cmPixelRoca(x, y, x / ESC - Mg, y / ESC - Mg, r, true);
    if (!col) continue;
    const k = (y * S + x) * 4; im.data[k] = col[0]; im.data[k + 1] = col[1]; im.data[k + 2] = col[2]; im.data[k + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const o = { c, off: Mg * ESC };
  cmCacheRoca.set(r, o);
  return o;
}
// Neblina: textura blanca tramada (una por lado), en caché
const cmCacheNiebla = new Map();
function cmNiebla(lado) {
  if (cmCacheNiebla.has(lado)) return cmCacheNiebla.get(lado);
  const y0 = lado === 2 ? -220 : lado > 0 ? 130 : -680, W = Math.ceil(820 * ESC), H = Math.ceil((lado === 2 ? 440 : 560) * ESC), c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), im = g.createImageData(W, H), P = CM_COLS;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const wx = x / ESC - 410, wy = y0 + y / ESC;
    if (!cmEnNeblina(wx, wy, lado) || Math.hypot(wx, wy) > CONFIG.RADIO_ARENA + 10) continue;
    const borde = Math.min(lado === 2 ? 180 - Math.abs(wy) : Math.abs(wy) - 158, 400 - Math.abs(wx)), m = vnoise(x, y, 16, 23 + lado);
    const dens = Math.min(1, borde / 40) * (0.55 + m * 0.6);
    if (hash(x, y, 31) > dens) continue;
    const col = m > 0.55 ? P.pergamino2 : P.piedra3, k = (y * W + x) * 4;
    im.data[k] = col[0]; im.data[k + 1] = col[1]; im.data[k + 2] = col[2]; im.data[k + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const o = { c, x0: -410, y0 };
  cmCacheNiebla.set(lado, o);
  return o;
}
// Seba (05-12, rendimiento): arma de a una (cada 0,4 s, en tiempo libre) las texturas de la neblina y de las rocas del paso,
// para que no se armen de golpe (y den un tirón) en el cuadro en que aparecen
function cmPrecargar() {
  const tareas = [() => cmNiebla(-1), () => cmNiebla(1), () => cmNiebla(2), ...[...new Set(CM_PASO.map(q => q[2]))].map(r => () => cmSpriteRoca(r))];
  const sig = () => { const t = tareas.shift(); if (!t) return; try { t(); } catch (e) {} setTimeout(sig, 400); };
  setTimeout(sig, 400);
}
// Bandera: asta de madera y paño dorado con una estrella; grande para el portador
const CM_BANDERA = ['wOOOOOOOy', 'wOyyOOOOy', 'wOyqqyOOO', 'wOOyyOOOy', 'wOOOOOOy.', 'w........', 'w........', 'w........', 'w........', 'w........', 'w........', 'm........'];
const cmCacheBandera = new Map();
function cmSpriteBandera(flamea) {
  if (cmCacheBandera.has(flamea)) return cmCacheBandera.get(flamea);
  const filas = flamea ? CM_BANDERA.map((r, i) => i < 5 && i % 2 ? r[0] + '.' + r.slice(1, -1) : r) : CM_BANDERA;
  const c = spriteSimple(filas.map(r => r.padEnd(10, '.')));
  cmCacheBandera.set(flamea, c);
  return c;
}

Object.assign(Renderer.prototype, {
  // Piso: bases con su medidor, Heleo, rocas del paso, zona de la bandera y la bandera cuando no la lleva nadie
  drawCumbre(view) {
    const g = this.g, T = this.time, bd = view.bd;
    if (bd) cmUsarPaso(!!bd.pa);
    for (const [i, eq] of ['A', 'B'].entries()) {   // bases
      const s = eq === 'A' ? 1 : -1, cj = COLOR_JUGADOR[eq === 'A' ? 1 : 0], cx = this.gx(CM.base.x * s), cy = this.gy(CM.base.y), R = Math.round(CM.base.r * ESC);
      const carga = bd && bd.cg === eq, f = Math.floor(T * 6) % 2;
      if (carga) {   // Seba (05-12): con la bandera dentro y sin rivales, la base se ilumina fuerte
        this.discDither(cx, cy, R - 2, f ? CHAR[cj.z] : PALETA.oro2, 2, Math.floor(T * 6));
        for (let k = 0; k < 3; k++) { const ph = (T * 0.9 + k / 3) % 1; this.ring(cx, cy, Math.round(R * (0.3 + ph * 0.8)), ph < 0.5 ? PALETA.pergamino2 : CHAR[cj.z], 1, 1); }
        for (let k = 0; k < 8; k++) { const ph = (T * 0.8 + k / 8) % 1, a = k * TAU / 8 + T * 0.5; this.px(Math.round(cx + Math.cos(a) * R * 0.7), Math.round(cy + Math.sin(a) * R * 0.5 - ph * 14), PALETA.oro2); }
      } else this.discDither(cx, cy, R - 2, CHAR[cj.X], 3, 0);
      this.ring(cx, cy, R, PALETA.tinta, 1, 3); this.ring(cx, cy, R, carga ? (f ? PALETA.oro2 : PALETA.pergamino2) : CHAR[cj.z], 1, carga ? 2 : 1);
      if (carga) this.ring(cx, cy, R + 5, CHAR[cj.z], 1, 1);
      const m = bd ? bd.m[i] : 0;
      if (m > 0) { const a0 = -Math.PI / 2; this.arc(cx, cy, R + 3, a0, a0 + TAU * m, PALETA.tinta, 3); this.arc(cx, cy, R + 3, a0, a0 + TAU * m, CHAR[cj.z], 2); }
      const t = texto(`${Math.floor(m * 100)}%`, CHAR[cj.z]); g.drawImage(t, cx - (t.width >> 1), cy + R + 5);
    }
    for (const [hi, [hx, hy]] of CM.heleo.puntos.entries()) {   // Heleo: el encendido late en verde con cruz y burbujas; el apagado queda café
      const cx = this.gx(hx), cy = this.gy(hy), R = Math.round(CM.heleo.r * ESC);
      if (!bd || bd.hl !== hi) {   // Seba (07-12): el apagado también se ve — mismo círculo y cruz en tonos café, quieto, sin burbujas
        this.discDither(cx, cy, R, PALETA.madera1, 3, 0);
        this.ring(cx, cy, R + 1, PALETA.tinta, 0.8, 2); this.ring(cx, cy, R, PALETA.madera2, 0.8, 1);
        g.fillStyle = PALETA.tinta; g.fillRect(cx - 4, cy - 4, 9, 9); g.fillStyle = PALETA.madera2; g.fillRect(cx - 1, cy - 3, 3, 7); g.fillRect(cx - 3, cy - 1, 7, 3);
        continue;
      }
      this.discDither(cx, cy, R, PALETA.bosque2, 3, Math.floor(T * 2));
      this.ring(cx, cy, R + 1, PALETA.tinta, 0.9, 2); this.ring(cx, cy, R, Math.floor(T * 2) % 2 ? PALETA.bosque2 : PALETA.pergamino2, 0.9, 1);
      for (let i = 0; i < 5; i++) { const ph = (T * 0.7 + i / 5) % 1; g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 8 + i * 4, Math.round(cy - ph * 12), 1, 1); }
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 4, cy - 4, 9, 9); g.fillStyle = PALETA.bosque2; g.fillRect(cx - 1, cy - 3, 3, 7); g.fillRect(cx - 3, cy - 1, 7, 3);
    }
    if (bd && !bd.pa) {   // rocas del paso: tiemblan los últimos 10 s
      const temb = bd.ps <= CM.paso.aviso ? (Math.floor(T * 20) % 2 ? 1 : -1) : 0;
      for (const [x, y, r] of CM_PASO) { const s = cmSpriteRoca(r); g.drawImage(s.c, this.gx(x) - s.off + temb, this.gy(y) - s.off); }
    }
    // Seba (07-12): la zona y la bandera en el piso se dibujan arriba de todo (drawCumbreArriba)
  },
  // Por encima de todo: la neblina y la marca del portador (grande, bien arriba); flecha al borde si la bandera no se ve
  // Seba (07-12): la bandera en el piso y su círculo, encima de todo (héroes, efectos, neblina); el círculo sigue transparente
  drawCumbreBandera(view) {
    const g = this.g, T = this.time, bd = view.bd;
    if (!bd) return;
    if (bd.e !== 2) {
      const cx = this.gx(bd.x), cy = this.gy(bd.y), R = Math.round((bd.e === 3 ? CM.bandera.recogerR : CM.bandera.zona) * ESC);
      this.ring(cx, cy, R, PALETA.tinta, 1, 3); this.ring(cx, cy, R, bd.e === 0 ? PALETA.piedra2 : PALETA.oro2, bd.e === 3 ? 0.6 : 1, 1);
      if (bd.pr > 0 && bd.pe) { const cc = CHAR[COLOR_JUGADOR[bd.pe === 'A' ? 1 : 0].z], a0 = -Math.PI / 2; this.arc(cx, cy, R + 2, a0, a0 + TAU * Math.min(1, bd.pr), PALETA.tinta, 3); this.arc(cx, cy, R + 2, a0, a0 + TAU * Math.min(1, bd.pr), cc, 2); }
      const s = cmSpriteBandera(Math.floor(T * 3) % 2 === 1);
      g.drawImage(s, cx - 2, cy + 6 - s.height * 2, s.width * 2, s.height * 2);   // Seba (07-12): en el piso, el doble de grande
      const lbl = bd.e === 0 ? String(bd.ab) : '';
      if (lbl) { const t = texto(lbl, PALETA.pergamino2); g.drawImage(t, cx - (t.width >> 1), cy + 9); }
    }
  },
  drawCumbreArriba(view) {
    const g = this.g, T = this.time, bd = view.bd;
    if (!bd) return;
    if (bd.nb) {
      const N = cmNiebla(bd.nb), dx = Math.round(Math.sin(T * 0.3) * 6);
      g.globalAlpha = 0.75 * bd.nk; g.drawImage(N.c, this.gx(N.x0) + dx, this.gy(N.y0)); g.globalAlpha = 1;
    }
    let fx = bd.x, fy = bd.y, cj = null;
    if (bd.e === 2) {
      const p = view.players.find(q => q.id === bd.p);
      if (p) { fx = p.x; fy = p.y; }
      cj = COLOR_JUGADOR[bd.eq === 'A' ? 1 : 0];
      const cx = this.gx(fx), cy = this.gy(fy), top = cy - 74, pul = Math.floor(T * 4) % 2;
      const s = cmSpriteBandera(pul === 1), w = s.width * 2, h = s.height * 2;
      this.ring(cx, top + 4, 16, PALETA.tinta, 1, 3); this.ring(cx, top + 4, 16, pul ? CHAR[cj.z] : PALETA.oro2, 1, 2);
      g.drawImage(s, cx - 6, top + 14 - h, w, h);
      const quedan = Math.max(0, CM.bandera.fuera - (bd.fu || 0)), t = texto(quedan <= 10 && bd.fu ? 'VUELVE EN ' + quedan : 'BANDERA', pul ? PALETA.oro2 : CHAR[cj.z]);   // Seba (07-12): aviso cuando le quedan 10 s fuera de su base
      g.fillStyle = PALETA.tinta; g.fillRect(cx - (t.width >> 1) - 2, top + 21, t.width + 4, t.height + 2);
      g.drawImage(t, cx - (t.width >> 1), top + 22);
      g.fillStyle = PALETA.oro2; for (let i = 0; i < 3; i++) g.fillRect(cx - 2 + i, top + 30 + t.height + i, 5 - i * 2, 1);   // flechita hacia el héroe
    }
    // Flecha en el borde de la pantalla hacia la bandera
    const px = this.gx(fx), py = this.gy(fy), m = 14;
    if (px > m && py > m && px < this.W - m && py < this.H - m) return;
    const cx = this.W / 2, cy = this.H / 2, dx = px - cx, dy = py - cy, k = Math.min((this.W / 2 - m) / Math.abs(dx || 1), (this.H / 2 - m) / Math.abs(dy || 1));
    const ax = Math.round(cx + dx * k), ay = Math.round(cy + dy * k), a = Math.atan2(dy, dx), col = cj ? CHAR[cj.z] : PALETA.oro2;
    g.fillStyle = PALETA.tinta; g.fillRect(ax - 6, ay - 6, 13, 13); g.fillStyle = col; g.fillRect(ax - 5, ay - 5, 11, 11);
    const s = cmSpriteBandera(false); g.drawImage(s, ax - 4, ay - 6, 8, 10);
    g.fillStyle = col; for (let i = 0; i < 4; i++) g.fillRect(Math.round(ax + Math.cos(a) * (9 + i)) - 1, Math.round(ay + Math.sin(a) * (9 + i)) - 1, 3 - (i >> 1), 3 - (i >> 1));
  },
});
