// =====================================================================
//  LOLA — DIBUJO DE LOS MAPAS DE LA ARENA (Seba 13-11)
//  Volcán: el claro del bosque más amplio, con rocas, lava y el jefe.
// =====================================================================

// Fondo del Volcán (Seba 13-11): textura propia — suelo de ceniza y basalto oscuro con grietas de brasa, un mar de lava
// como borde (no bosque), pozos de lava y rocas grises claras (contrastan con el suelo oscuro). Se pinta una sola vez.
function generarVolcan() {
  const R = CONFIG.RADIO_ARENA, M = 360, S = Math.ceil((R * ESC + M) * 2), C = S / 2;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d'), img = g.createImageData(S, S), d = img.data;
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const P = {}; for (const [k, v] of Object.entries(PALETA)) P[k] = hex(v);
  const fundido = (x, y, n) => { const f = vnoise(x + y * 0.35, y, 11, 33); return f > 0.72 ? P.oro2 : f > 0.4 ? P.antorcha : n > 0.92 ? P.carmesi2 : P.antorcha; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const wx = (x - C) / ESC, wy = (y - C) / ESC, n = hash(x, y, 3);
    const borde = Math.hypot(wx, wy) - R + (vnoise(x, y, 9, 17) - 0.5) * 12;   // > 0: fuera del mapa
    let col;
    if (borde > 0) {   // mar de lava
      col = borde < 4 ? P.tinta : borde < 10 ? ((((x + y) & 1) || n > 0.6) ? P.carmesi0 : P.tinta) : borde < 18 ? (n > 0.8 ? P.carmesi0 : P.carmesi1) : fundido(x, y, n);
      if (borde > 18 && vnoise(x, y, 26, 51) > 0.78) col = n > 0.5 ? P.carmesi1 : P.carmesi0;   // costras flotando
    } else {
      // Suelo (Seba 13-11: invertido para que se vea): ceniza clara en manchas (gris claro / gris / ceniza tibia), motas oscuras
      const m = vnoise(x, y, 22, 5);
      col = m > 0.62 ? P.piedra3 : m > 0.35 ? P.piedra2 : (((x + y) & 1) ? P.piedra2 : P.pergamino0);
      if (m > 0.58 && m < 0.62) col = ((x + y) & 1) ? P.piedra3 : P.piedra2;
      if (n > 0.985) col = P.piedra1; else if (n < 0.012) col = P.pergamino1;
      // Grietas de brasa: finas y escasas
      const gr = Math.abs(vnoise(x, y, 16, 77) - 0.5);
      if (gr < 0.012 && vnoise(x, y, 40, 91) > 0.45) col = gr < 0.005 ? P.carmesi1 : P.piedra1;
      // Calor junto al borde
      if (borde > -22) col = (((x + y) & 1) && n > 0.35) ? P.carmesi1 : col;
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
  // Pozos de lava
  for (const [x1, y1, x2, y2, r] of LAVA_MAPA) {
    const sx = x2 - x1, sy = y2 - y1, L = sx * sx + sy * sy, Mg = r + 14;
    pintar(C + (Math.min(x1, x2) - Mg) * ESC, C + (Math.min(y1, y2) - Mg) * ESC, C + (Math.max(x1, x2) + Mg) * ESC, C + (Math.max(y1, y2) + Mg) * ESC, (x, y, wx, wy) => {
      const t = L ? Math.max(0, Math.min(1, ((wx - x1) * sx + (wy - y1) * sy) / L)) : 0;
      const h = r - Math.hypot(wx - (x1 + sx * t), wy - (y1 + sy * t)) - (vnoise(x, y, 6, 21) - 0.5) * 6, n = hash(x, y, 7);
      if (h < -10) return null;
      if (h < 0) return (n < 0.5 + h / 20) ? null : (((x + y) & 1) ? P.piedra1 : null);   // suelo chamuscado alrededor
      if (h < 3) return P.tinta;
      if (h < 8) return ((x + y) & 1) ? P.carmesi0 : P.tinta;
      if (h < 13) return n > 0.85 ? P.carmesi0 : P.carmesi1;
      return fundido(x, y, n);
    });
  }
  // Rocas (invertidas): basalto oscuro con luz arriba a la izquierda, contorno negro y sombra; contrastan con el suelo claro
  for (const [rx, ry, r] of ROCAS_MAPA) {
    const Mg = r + 10;
    pintar(C + (rx - Mg) * ESC, C + (ry - Mg) * ESC, C + (rx + Mg + 6) * ESC, C + (ry + Mg + 8) * ESC, (x, y, wx, wy) => {
      const dx = wx - rx, dy = wy - ry, dd = Math.hypot(dx, dy) + (vnoise(x, y, 5, 13) - 0.5) * 5, n = hash(x, y, 9);
      if (dd > r) { const ds = Math.hypot(dx - 5, (dy - 7) * 1.3); return ds < r ? (((x + y) & 1) ? P.piedra1 : P.piedra0) : null; }
      if (dd > r - 2.5) return P.tinta;
      const luz = (-dx - dy) / (r * 1.4) + (n - 0.5) * 0.25;
      if (n > 0.975) return P.carmesi0;   // vetas de brasa
      return luz > 0.45 ? P.piedra1 : luz > 0.05 ? P.piedra0 : luz > -0.45 ? P.noche : P.tinta;
    });
  }
  return { canvas: c, C };
}

// Recolorea un lienzo cambiando colores de la paleta (para los árboles quemados y el jefe de lava)
function recolorear(cv, mapa) {
  const hex = (h) => (parseInt(h.slice(1, 3), 16) << 16) | (parseInt(h.slice(3, 5), 16) << 8) | parseInt(h.slice(5, 7), 16);
  const M = new Map(Object.entries(mapa).map(([a, b]) => [hex(PALETA[a]), PALETA[b]]));
  const out = document.createElement('canvas'); out.width = cv.width; out.height = cv.height;
  const g = out.getContext('2d'); g.drawImage(cv, 0, 0);
  const im = g.getImageData(0, 0, cv.width, cv.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const to = M.get((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    if (to) { d[i] = parseInt(to.slice(1, 3), 16); d[i + 1] = parseInt(to.slice(3, 5), 16); d[i + 2] = parseInt(to.slice(5, 7), 16); }
  }
  g.putImageData(im, 0, 0);
  return out;
}
const ARBOL_QUEMADO = { bosque0: 'tinta', bosque1: 'carmesi0', bosque2: 'antorcha' };   // copa en brasas
const JEFE_LAVA = { piedra0: 'carmesi0', piedra1: 'carmesi1', piedra2: 'carmesi2', piedra3: 'antorcha', magia: 'oro2', vacio1: 'oro2', vacio2: 'pergamino2' };
const cacheJefe = new Map();

Object.assign(Renderer.prototype, {
  // Burbujas y chispas de la lava (pocas, baratas), y la guarida del jefe con su cuenta regresiva
  drawVolcan(view) {
    const g = this.g, T = this.time;
    LAVA_MAPA.forEach(([x1, y1, x2, y2, r], k) => {
      for (let i = 0; i < 5; i++) {
        const ph = (T * 0.6 + hash(k, i, 3)) % 1, t = hash(i, k, 5), off = (hash(k, i, 8) - 0.5) * r;
        const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L, ny = (x2 - x1) / L;
        const x = this.gx(x1 + (x2 - x1) * t + nx * off), y = this.gy(y1 + (y2 - y1) * t + ny * off) - Math.round(ph * 4);
        if (ph < 0.7) { g.fillStyle = ph < 0.4 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(x, y, ph < 0.35 ? 2 : 1, ph < 0.35 ? 2 : 1); }
      }
    });
    for (let i = 0; i < 16; i++) {   // burbujas del mar de lava del borde
      const ph = (T * 0.5 + hash(i, 7, 3)) % 1, an = i * TAU / 16 + hash(i, 3, 9), rr = CONFIG.RADIO_ARENA + 40 + hash(i, 5, 2) * 120;
      if (ph > 0.7) continue;
      const x = this.gx(Math.cos(an) * rr), y = this.gy(Math.sin(an) * rr) - Math.round(ph * 4);
      g.fillStyle = ph < 0.4 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(x, y, ph < 0.35 ? 2 : 1, ph < 0.35 ? 2 : 1);
    }
    const vc = view.vc, J = CONFIG.VOLCAN.jefe;
    const cx = this.gx(J.x), cy = this.gy(J.y);
    this.ring(cx, cy, 40, PALETA.tinta, 1, 3); this.ring(cx, cy, 40, PALETA.antorcha, 0.6, 1);
    if (vc && vc.t > 0) {
      const t1 = texto('JEFE', PALETA.pergamino1), t2 = texto(`${Math.floor(vc.t / 60)}:${String(vc.t % 60).padStart(2, '0')}`, PALETA.antorcha);
      g.drawImage(t1, cx - (t1.width >> 1), cy - 5); g.drawImage(t2, cx - (t2.width >> 1), cy + 3);
    }
  },
  // Jefe del Volcán (Seba 13-11): el gólem de Karilthal en rojo fuego, con brasas, ojos encendidos y golpe en área
  drawJefeVolcan(u) {
    const g = this.g, T = this.time, cx = this.gx(u.x), cy = this.gy(u.y), izq = Math.cos(u.f) < -0.05, carga = u.flags & 512;
    const prev = this.prevPos.get('u' + u.id), moviendo = prev && Math.hypot(prev.x - u.x, prev.y - u.y) > 0.3;
    this.prevPos.set('u' + u.id, { x: u.x, y: u.y });
    const fr = moviendo ? Math.floor(T * 5) % 2 : 0, key = fr + '|' + izq;
    if (!cacheJefe.has(key)) cacheJefe.set(key, recolorear(otro('golem', fr, izq, 3), JEFE_LAVA));
    const s = cacheJefe.get(key), k = 1.5, sw = Math.round(s.width * k), sh = Math.round(s.height * k);
    // charco de lava bajo los pies
    this.discDither(cx, cy + 6, 18, PALETA.carmesi1, 2, Math.floor(T * 4));
    // preparando el golpe: se eleva y tiembla; marca del área en el suelo
    const alza = carga ? 4 + (Math.floor(T * 24) % 2) : 0, temb = carga ? (Math.floor(T * 30) % 2 ? 1 : -1) : 0;
    if (carga) {
      const gx = cx + Math.round(Math.cos(u.f) * 30 * ESC), gy = cy + Math.round(Math.sin(u.f) * 30 * ESC), R = Math.round(CONFIG.VOLCAN.jefe.area * ESC);
      this.ring(gx, gy, R, PALETA.tinta, 0.9, 3); this.ring(gx, gy, R, Math.floor(T * 8) % 2 ? PALETA.oro2 : PALETA.antorcha, 0.9, 1);
    }
    g.drawImage(s, cx - (sw >> 1) + temb, cy + 8 - sh - alza, sw, sh);
    // brasas que suben
    for (let i = 0; i < 6; i++) {
      const ph = (T * 0.9 + i / 6) % 1, x = cx - 12 + Math.round(hash(i, u.id, 4) * 24 + Math.sin(T * 3 + i) * 2), y = cy + 2 - Math.round(ph * (sh + 8));
      if (ph < 0.85) { g.fillStyle = ph < 0.3 ? PALETA.oro2 : ph < 0.6 ? PALETA.antorcha : PALETA.carmesi1; g.fillRect(x, y, 1, 1); }
    }
    const bw = 40, by = cy + 8 - sh - 10 - alza;
    g.fillStyle = PALETA.tinta; g.fillRect(cx - bw / 2 - 1, by - 1, bw + 2, 9);
    g.fillStyle = PALETA.carmesi0; g.fillRect(cx - bw / 2, by, bw, 7);
    g.fillStyle = PALETA.antorcha; g.fillRect(cx - bw / 2, by, Math.round(bw * Math.max(0, u.hp / u.mh)), 7);
    const num = texto(String(Math.ceil(Math.max(0, u.hp))), PALETA.pergamino2); g.drawImage(num, cx - (num.width >> 1), by);
    const nom = texto('JEFE DEL VOLCÁN', PALETA.antorcha); g.drawImage(nom, cx - (nom.width >> 1), by - 9);
  },
  // Golpe de lava: onda que se abre y salpicaduras
  drawGolpeLava(f, t) {
    const g = this.g, cx = this.gx(f.x), cy = this.gy(f.y), R = Math.round(f.r * ESC);
    this.ring(cx, cy, Math.max(2, Math.round(R * (0.4 + t * 0.6))), PALETA.tinta, 1, 3);
    this.ring(cx, cy, Math.max(2, Math.round(R * (0.4 + t * 0.6))), t < 0.5 ? PALETA.oro2 : PALETA.antorcha, 1, 1);
    for (let i = 0; i < 10; i++) {
      const a = i * TAU / 10 + hash(i, f.x | 0, 2), dd = R * (0.3 + t * 0.8), h = Math.sin(t * Math.PI) * 8;
      g.fillStyle = i % 2 ? PALETA.antorcha : PALETA.oro2; g.fillRect(Math.round(cx + Math.cos(a) * dd), Math.round(cy + Math.sin(a) * dd * 0.8 - h), 2, 2);
    }
  },
});
