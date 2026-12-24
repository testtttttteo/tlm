// =====================================================================
//  TREELINE — AMBIENTE (overhaul, 22-12). Cada mapa con su luz y su aire:
//  Claro: tarde en el bosque, hojas · Volcán: brasas · Cumbre: ventisca
//  Santuario: luciérnagas y bruma · Fortaleza: hojas rojas y humo.
//  La luz es una imagen guardada por mapa y tamaño de pantalla; en cada
//  cuadro solo se pega y se dibujan ~30 puntos. Nada se mueve con la
//  cámara de golpe ni tiembla (marea). También: el piso nuevo del Claro.
// =====================================================================
const AMB = {
  //         borde de la pantalla       partículas: colores, cantidad, velocidad, tipo
  bosque:    { b: '20,34,30', a: 0.42, c: ['#7fbf4f', '#d99a1e', '#ead7a4'], n: 22, vx: -9, vy: 8, k: 'hoja', luz: '255,211,77' },
  volcan:    { b: '60,8,16', a: 0.46, c: ['#ff8a2b', '#ffd34d', '#e3485a'], n: 34, vx: 5, vy: -20, k: 'brasa', luz: '255,120,40' },
  cumbre:    { b: '44,71,102', a: 0.34, c: ['#ffffff', '#fff4d6', '#9cc8e8'], n: 40, vx: -46, vy: 16, k: 'nieve', luz: '156,200,232' },
  santuario: { b: '18,10,40', a: 0.52, c: ['#b66cff', '#9cc8e8', '#7fbf4f'], n: 26, vx: 3, vy: -5, k: 'luz', luz: '182,108,255' },
  mina:      { b: '12,8,26', a: 0.55, c: ['#9cf2c8', '#c9a46a', '#8a87a0'], n: 24, vx: 3, vy: -3, k: 'luz', luz: '255,170,70' },
  fortaleza: { b: '58,20,16', a: 0.42, c: ['#e3485a', '#a8233a', '#ff8a2b'], n: 26, vx: -13, vy: 9, k: 'hoja', luz: '255,165,60' },
};
{
  const R = Renderer.prototype, dibuja = R.draw;
  R.draw = function (view, info, dt) {
    dibuja.call(this, view, info, dt);
    if (view && this.arena) this.ambienteOV();
  };
  R.ambienteOV = function () {
    const m = this.mapa && AMB[this.mapa] ? this.mapa : 'bosque', A = AMB[m], g = this.g, W = this.W, H = this.H, T = this.time;
    if (this._zonaRonin) return;
    const k = m + W + 'x' + H;
    if (this._luzK !== k) {
      this._luzK = k;
      const c = this._luz = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d');
      const v = q.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.hypot(W, H) * 0.56);
      v.addColorStop(0, `rgba(${A.b},0)`); v.addColorStop(1, `rgba(${A.b},${A.a})`); q.fillStyle = v; q.fillRect(0, 0, W, H);
      const l = q.createLinearGradient(0, 0, W * 0.5, H * 0.8); l.addColorStop(0, `rgba(${A.luz},0.10)`); l.addColorStop(1, `rgba(${A.luz},0)`); q.fillStyle = l; q.fillRect(0, 0, W, H);
    }
    g.drawImage(this._luz, 0, 0);
    const mw = W + 24, mh = H + 24, n = Math.round(A.n * Math.min(1.3, W * H / 90000));
    for (let i = 0; i < n; i++) {
      const v = 0.6 + hash(i, 3, 95) * 0.8;
      let x = hash(i, 1, 95) * 4000 + T * A.vx * v + (A.k === 'nieve' ? 0 : Math.sin(T * (0.5 + v * 0.5) + i) * 7) - this.cam.x * ESC, y = hash(i, 2, 95) * 4000 + T * A.vy * v - this.cam.y * ESC;
      x = Math.round(((x % mw) + mw) % mw) - 12; y = Math.round(((y % mh) + mh) % mh) - 12;
      g.fillStyle = A.c[i % A.c.length];
      if (A.k === 'hoja') { const f = Math.floor(T * 3 * v + i) & 1; g.fillRect(x, y, f ? 2 : 1, 1); g.fillRect(x + (f ? 1 : 0), y + 1, 1, 1); }
      else if (A.k === 'nieve') g.fillRect(x, y, i % 4 === 0 ? 2 : 1, 1);
      else if (A.k === 'luz') { if (Math.sin(T * 1.6 + i * 1.9) > -0.1) { g.fillRect(x, y, 1, 1); if (i % 4 === 0) { g.globalAlpha = 0.35; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.globalAlpha = 1; } } }
      else if (hash(i, Math.floor(T * 5), 96) > 0.2) g.fillRect(x, y, 1, i % 5 === 0 ? 2 : 1);
    }
  };
  // Escudo de la caja del Asedio y flecha hacia el campamento
  const caja = R.drawCajaAsedio;
  R.drawCajaAsedio = function (u) {
    caja.call(this, u);
    const e = this.vistaAsOV && this.vistaAsOV.es ? this.vistaAsOV.es[u.owner === 'B' ? 1 : 0] : 0;
    if (!(e > 0)) return;
    const g = this.g, cx = this.gx(u.x), cy = this.gy(u.y) - 8, T = this.time;   // caja con resistencia: placas de acero que giran alrededor
    for (let i = 0; i < 6; i++) {
      const an = T * 0.7 + i * Math.PI / 3, x = Math.round(cx + Math.cos(an) * 30), y = Math.round(cy + Math.sin(an) * 24);
      g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - 4, 7, 9); g.fillStyle = PALETA.piedra2; g.fillRect(x - 2, y - 3, 5, 7); g.fillStyle = PALETA.piedra3; g.fillRect(x - 2, y - 3, 5, 1); g.fillRect(x - 2, y - 3, 1, 7); g.fillStyle = PALETA.piedra0; g.fillRect(x, y, 1, 1);
    }
  };
  const fort = R.drawFortaleza;
  R.drawFortaleza = function (view) { this.vistaAsOV = view.as || null; fort.call(this, view); };
}

// ---------------------------------------------------------------- piso nuevo del Claro
// Pasto en cinco tonos con lomas suaves, sendero gastado entre las bases y los círculos, manchas de sol, tréboles y hongos.
// Todo es plano: nada parece un obstáculo si no lo es.
generarArena = function () {
  const R = CONFIG.RADIO_ARENA * ESC, M = 360, S = Math.ceil((R + M) * 2), C = S / 2;
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d'), img = g.createImageData(S, S), d = img.data;
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const V = ['#1f3d2a', '#2c5433', '#3f7a3a', '#569845', '#7fbf4f'].map(hex), T = ['#6b3f22', '#8a5a30', '#9c6334', '#b98448'].map(hex), F = ['#e3485a', '#ffd34d', '#fff4d6', '#b66cff'].map(hex);
  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], P = (CONFIG.OBJETIVOS.puntos || []).map(p => Array.isArray(p) ? p : [p.x, p.y]);
  // Senderos: bases (oeste y este) → círculos
  const tramos = []; for (const s of [-1, 1]) for (const [px, py] of P) tramos.push([s * R * 0.74, 0, px * ESC, py * ESC]);
  if (P.length > 1) tramos.push([P[0][0] * ESC, P[0][1] * ESC, P[1][0] * ESC, P[1][1] * ESC]);
  const senda = (x, y) => { let m = 1e9; for (const [ax, ay, bx, by] of tramos) { const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy || 1, t = Math.max(0, Math.min(1, ((x - ax) * vx + (y - ay) * vy) / L)); const q = Math.hypot(x - ax - vx * t, y - ay - vy * t); if (q < m) m = q; } return m; };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X = x - C, Y = y - C, dd = Math.hypot(X, Y) + (vnoise(x, y, 14, 61) - 0.5) * 12, n = hash(x, y, 3), tr = (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
    let col;
    if (dd > R + 3) col = n > 0.9 ? V[1] : n > 0.25 ? V[0] : [26, 20, 36];
    else {
      let v = 2 + (vnoise(x, y, 46, 5) - 0.5) * 2.1 + (vnoise(x, y, 13, 6) - 0.5) * 0.8;   // lomas
      const sol = vnoise(x + y * 0.5, y, 58, 9); if (sol > 0.66) v += (sol - 0.66) * 3.2;   // sol entre las copas
      v -= Math.max(0, (dd - R + 34) / 34) * 1.7;   // sombra del bosque
      const s = senda(X + (vnoise(x, y, 11, 62) - 0.5) * 12, Y + (vnoise(x, y, 11, 63) - 0.5) * 12);
      if (s < 8 && dd < R - 14) {
        const w = s / 8 + (vnoise(x, y, 6, 64) - 0.5) * 0.7;
        if (w < 0.72) { const q = 1.2 + (vnoise(x, y, 9, 65) - 0.5) * 2.4; col = T[Math.max(0, Math.min(3, Math.floor(q) + (q - Math.floor(q) > tr ? 1 : 0)))]; if (n > 0.985) col = T[3]; }
        else if (w < 1 && tr > 0.45) col = T[0];
      }
      if (!col) {
        const q = Math.floor(v); col = V[Math.max(0, Math.min(4, q + (v - q > tr ? 1 : 0)))];
        const mata = hash(Math.floor(x / 7), Math.floor(y / 6), 66);   // matas de pasto de 3 briznas
        if (mata > 0.78) { const mx = x % 7, my = y % 6; if ((my === 2 && (mx === 1 || mx === 5)) || (my === 3 && (mx === 2 || mx === 3 || mx === 4)) || (my === 1 && mx === 3)) col = V[Math.min(4, Math.max(1, q + 1))]; }
        if (n > 0.9988 && vnoise(x, y, 26, 67) > 0.5) { col = F[Math.floor(hash(x, y, 11) * 4)]; }
      }
    }
    const i = (y * S + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const deco = [spriteSimple(['.RR.', 'RqRR', '.qq.'], {}), spriteSimple(['.WW.', 'WmWW', '.qq.'], {}), spriteSimple(['l.l', '.l.', 'l.l'], {}, false), spriteSimple(['q.q', '.y.', 'q.q'], {}, false), spriteSimple(['.23.', '2331'], {})];
  for (let i = 0; i < 46; i++) {
    const a = hash(i, 1, 68) * TAU, rr = Math.sqrt(hash(i, 2, 68)) * (R - 26), X = Math.cos(a) * rr, Y = Math.sin(a) * rr; if (senda(X, Y) < 14) continue;
    const k = Math.floor(hash(i, 3, 68) * 10), im = deco[k < 1 ? 0 : k < 2 ? 1 : k < 9 ? 2 : 4];
    g.drawImage(im, Math.round(C + X), Math.round(C + Y));
    if (k === 0 || k === 1) g.drawImage(im, Math.round(C + X + 5), Math.round(C + Y + 3));
  }
  const arboles = [generarArbol(11), generarArbol(23), generarArbol(37), recolorear(generarArbol(41), { bosque0: 'bosque0', bosque1: 'bosque0', bosque2: 'bosque1' }), recolorear(generarArbol(53), { bosque0: 'bosque0', bosque1: 'bosque0', bosque2: 'bosque1' })], borde = [];
  for (let an = 0; an < 9; an++) {
    const r0 = R + 16 + an * 36, n = Math.round((TAU * r0) / 30);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + hash(i, an, 4) * 0.08 + an * 0.37, rr = r0 + hash(i, an, 6) * 20, x = C + Math.cos(a) * rr, y = C + Math.sin(a) * rr;
      if (x < -30 || y < -30 || x > S + 30 || y > S + 30) continue;
      borde.push([x, y, an < 1 ? (i + an) % 3 : (hash(i, an, 7) > 0.3 ? 3 + (i & 1) : i % 3)]);
    }
  }
  borde.sort((a, b) => a[1] - b[1]);
  for (const [x, y, k] of borde) g.drawImage(arboles[k], Math.round(x - 26), Math.round(y - 40));
  return { canvas: c, C };
};
