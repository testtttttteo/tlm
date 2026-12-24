// eje: columna del centro · alto: cuánto sube la barra · mano: [columna, fila] del arma según la pose · cara: esquina del retrato
const T2 = {
  kiro:     { eje: 16, alto: 2, cara: [5, -3], mano: { q: [24, 17], golpe: [27, 14], x: [24, 17] } },
  tenebris: { eje: 17, alto: 3, cara: [7, -1], mano: { q: [23, 20] } },
  trelgon:  { eje: 19, alto: 4, cara: [8, 1], mano: { q: [28, 19], golpe: [34, 16], alza: [29, 5], raiz: [30, 22] } },
  rasho:    { eje: 19, alto: 4, cara: [8, -2], mano: { q: [27, 19], golpe: [30, 14], alza: [28, 5] } },
};
const TAM_T = [1, 1.17, 1.34, 1.5];   // Trelgon crece de a pasos con el Sobrecrecimiento
for (const [k, C] of Object.entries({ ...T2, rin: { cara: [7, -2] } })) {
  if (aBase(k)) { delete T2[k]; continue; }
  const n = 'cuerpoT2_' + k, [x0, y0] = C.cara;
  CAPAS[n] = L(Object.fromEntries(TANDA1_ROWS[k].q0.map((r, i) => [i - y0, (r + '.'.repeat(20)).slice(x0, x0 + 20)]).filter(([i]) => i >= 0 && i < 22)));
  APARIENCIA[k] = { piel: OCULTO, back: [[], []], cuerpo: [[n], [n]], cabeza: [[], []] };
}
function rinGrande(frame, pose) { return t1('rin', (pose || 'q') + frame); }
{
  const P = Renderer.prototype;
  // Pose de este cuadro; la usan el cuerpo y el arma
  P.poseT2 = function (p, heroe, sw) {
    if (T2[heroe].nueva) return this.poseT3(p, heroe, sw);
    const ges = this.clGesto(p, heroe), pega = sw && sw.t > 0, hab = ges && ges.s !== 3;
    if (heroe === 'kiro') return pega || (p.kb & 4) ? 'golpe' : 'q';   // Seba (24-12): tampoco levanta el brazo al lanzar
    if (heroe === 'tenebris') return 'q';   // Seba (22-12): no levanta los brazos al lanzar
    if (heroe === 'trelgon') { const U = this.ultiTrelgon(p); return U.pose || (pega ? 'golpe' : hab ? 'alza' : 'q'); }
    return ges ? (ges.s === 3 ? 'golpe' : 'alza') : 'q';   // Rasho
  };
  P.suelosT2 = function (heroe, cy, sy) { return heroe === 'rasho' ? sy + 33 : T2[heroe].nueva ? sy + T2[heroe].alto + 25 : cy + 9; };
  P.manoT2 = function (heroe, pose, cx, cy, sy, izq, p) {
    const C = T2[heroe], [mx, my] = C.mano[pose] || C.mano.q, tam = heroe === 'trelgon' ? this.ultiTrelgon(p).tam : 0, e = TAM_T[tam], H = TANDA1_ROWS[heroe + (tam || '')].q0.length + 2;
    return [cx + (izq ? -1 : 1) * Math.round((mx + 1 - C.eje) * e), this.suelosT2(heroe, cy, sy) - H + 1 + Math.round(my * e)];
  };
  P.dibujaT2 = function (p, heroe, pose, cx, cy, sy, izq, moviendo, sube) {
    const g = this.g, T = this.time, C = T2[heroe], tam = heroe === 'trelgon' ? this.ultiTrelgon(p).tam : 0, eje = Math.round(C.eje * TAM_T[tam]);
    const fr = heroe === 'rasho' ? Math.floor(T * 5) % 2 : moviendo && pose !== 'raiz' && tam % 3 === 0 ? 1 + Math.floor(T * (heroe === 'trelgon' ? 5 : 7)) % 2 : 0;
    const guino = pose === 'q' && !fr && (heroe === 'kiro' || heroe === 'rasho' || C.nueva) && (T + (p.x || 0) * 0.013) % 3.9 < 0.13;
    const im = t1(heroe === 'lire' && (p.f4 & 1) ? 'lireAsc' : heroe + (tam || ''), guino ? 'p0' : pose + fr)[izq ? 'izq' : 'der'], lx = Math.round(cx) - (izq ? im.width - eje : eje), ly = this.suelosT2(heroe, cy, sy) - sube - im.height;
    g.drawImage(im, lx, ly);
    if (heroe === 'tenebris') {   // los mismos ojos verdes que titilan dentro de la capucha
      const sem = (p.x || 0) * 0.001, f = (T * 1.3 + sem) % 3.2, on = f > 0.12 && !(f > 1.9 && f < 1.98), br = Math.floor(T * 7) % 3 === 0;
      for (const c of [16, 19]) { const x = lx + (izq ? im.width - 1 - (c + 1) : c + 1); g.fillStyle = on ? (br ? PALETA.pergamino2 : PALETA.bosque2) : PALETA.tinta; g.fillRect(x, ly + 10, 1, 1); }
    }
  };
  P.nubeRasho = function (cx, y, atras) {   // nube de tormenta en 4 cuadros guardados
    const im = t1(atras ? 'nubeAtras' : 'nube', 'q' + Math.floor(this.time * 3.5) % 4).der;
    this.g.drawImage(im, Math.round(cx) - 23, Math.round(y) - (atras ? 12 : 8));
  };
}

// ---------------------------------------------------------------- Sobrecrecimiento (Seba 22-12)
// Hunde los puños, las raíces corren por el suelo hasta el borde del área, crece de a pasos y ruge. A cada enemigo
// que se queda cerca le avanza una raíz (llega justo cuando queda atrapado). Todo son imágenes guardadas.
const RAIZ_MEMO = {};
function raizTrazo(g, pts, borde = PALETA.tinta) {   // raíz con contorno, luz arriba y puntas finas
  for (const [c, m, dy] of [[borde, 1, 0], ['#6b3f22', 0, 0], ['#9c6334', -1, 0]]) { g.fillStyle = c; for (const [x, y, w] of pts) { const a = m > 0 ? w + 2 : m < 0 ? (w > 1 ? 1 : 0) : w; if (a > 0) g.fillRect(Math.round(x) - (a >> 1), Math.round(y) - (a >> 1) + dy, a, a); } }
}
function raicesSuelo(paso, var2) {   // paso 1..5: cuánto han avanzado
  const id = 's' + paso + (var2 ? 'b' : ''); if (RAIZ_MEMO[id]) return RAIZ_MEMO[id];
  const R = Math.round(130 * ESC), S = R * 2 + 14, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), m = S >> 1, lim = R * paso / 5, hojas = [];
  const rama = (x, y, a, d0, largo, w, s) => {
    const pts = []; let d = 0;
    while (d < largo) { a += (hash(d, s, 5) - 0.5) * 0.5; x += Math.cos(a) * 1.5; y += Math.sin(a) * 1.5; d += 1.5; const D = Math.hypot(x - m, y - m); if (D > lim || D > R - 2) break; pts.push([x, y, d > largo * 0.6 ? 1 : w]); if (w > 1 && hash(d, s, 9) > 0.86) hojas.push([x, y, s]); }
    return pts;
  };
  const T = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * TAU + (hash(i, 1, 3) - 0.5) * 0.3, p = rama(m + Math.cos(a) * 6, m + Math.sin(a) * 5, a, 0, R, 2, i); T.push(p);
    for (const k of [0.35, 0.65]) { const q = p[Math.floor(R / 1.5 * k)]; if (q) T.push(rama(q[0], q[1], a + (i % 2 ? 0.8 : -0.8) * (k > 0.5 ? -1 : 1), 0, R * 0.34, 1, i * 7 + k * 10)); }
  }
  if (paso === 5) { const p = []; for (let a = 0; a < TAU; a += 0.02) { const r = R + Math.sin(a * 14) * 1.2; p.push([m + Math.cos(a) * r, m + Math.sin(a) * r, 1]); } T.unshift(p); }   // el borde del área
  for (const p of T) raizTrazo(g, p, '#1f3d2a');
  hojas.forEach(([x, y, s], i) => { const h = (i + (var2 ? 1 : 0)) % 2; x = Math.round(x); y = Math.round(y); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 4 - h, 5, 4); g.fillStyle = '#3f7a3a'; g.fillRect(x - 1, y - 3 - h, 3, 2); g.fillStyle = '#7fbf4f'; g.fillRect(x + (s % 2 ? 1 : -1), y - 3 - h, 1, 1); });
  return (RAIZ_MEMO[id] = c);
}
function raizNudo(k) {   // pedazo de raíz que avanza hacia el rival; 2 = la punta
  if (RAIZ_MEMO['n' + k]) return RAIZ_MEMO['n' + k];
  const F = [['.WW.', 'WmmW', 'wWWw'], ['.mW.', 'WWWw', '.ww.'], ['..l..', '.GlG.', '.WmW.', 'wWWWw', '.www.']][k];
  return (RAIZ_MEMO['n' + k] = grandeDe('raizNudo' + k, F[0].length, F.length, F).der);
}
function raizJaula(k) {   // 0..3: las raíces suben y se cierran sobre el atrapado
  if (RAIZ_MEMO['j' + k]) return RAIZ_MEMO['j' + k];
  const c = document.createElement('canvas'); c.width = 34; c.height = 32; const g = c.getContext('2d'), h = [7, 15, 22, 24][k];
  for (const [i, x0, s] of [[0, 5, 1], [1, 28, -1], [2, 11, 1], [3, 22, -1]]) {
    const p = [], alto = h - (i > 1 ? 7 : 0); for (let y = 0; y < alto; y++) { const u = y / 24; p.push([x0 - s * Math.sin(u * 3.1) * 3 + s * u * u * (i > 1 ? 6 : 12), 28 + (i > 1 ? 1 : 0) - y, y > alto - 5 ? 1 : i > 1 ? 2 : 3]); }
    raizTrazo(g, p); const q = p[p.length - 1], m = p[p.length >> 1];
    if (k > 1) for (const [x, y] of [q, m]) { g.fillStyle = PALETA.tinta; g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 3); g.fillStyle = '#7fbf4f'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 1); }
  }
  return (RAIZ_MEMO['j' + k] = c);
}
{
  const P = Renderer.prototype;
  // Momento del ulti: tamaño (0 normal … 3 gigante) y pose propia
  P.ultiTrelgon = function (p) {
    const M = this.ultisTre || (this.ultisTre = new Map()), on = !!(p.flags & 134217728); let m = M.get(p.id);
    if (!m) M.set(p.id, m = { on: false, t: -9, cerca: new Map() });
    if (on !== m.on) { m.on = on; m.t = this.time; m.cerca.clear(); }
    if (this.time < m.t) m.t = -9;
    const e = this.time - m.t;
    if (on) return { m, e, tam: e < 0.24 ? 0 : e < 0.34 ? 1 : e < 0.46 ? 2 : 3, pose: e < 0.34 ? 'raiz' : e < 1 ? 'alza' : '' };
    return { m, e, tam: e < 0.1 ? 2 : e < 0.2 ? 1 : 0, pose: '' };
  };
  // Va en el suelo, debajo de todos
  P.raicesTrelgon = function (view, dt) {
    const g = this.g, H = HABILIDADES.sobrecrecimiento;
    for (const p of view.players) {
      if (!(p.flags & 134217728) && !(this.ultisTre && this.ultisTre.has(p.id))) continue;
      const U = this.ultiTrelgon(p), paso = U.m.on ? Math.min(5, Math.floor(U.e / 0.09)) : 5 - Math.floor(U.e / 0.07); if (paso < 1 || !(p.flags & 1)) continue;
      const cx = Math.round(this.gx(p.x)), cy = Math.round(this.gy(p.y)), im = raicesSuelo(paso, paso === 5 && Math.floor(this.time * 2.5) % 2); g.drawImage(im, cx - (im.width >> 1), cy + 2 - (im.height >> 1));
      if (!U.m.on) continue;
      for (const q of [...view.players, ...view.units.filter((u) => u.kind === 'golem')]) {
        const due = q.owner !== undefined ? q.owner : q.id, E = this.equipos; if (due === p.id || (E && E[due] && E[due] === E[p.id])) continue;
        const d = Math.hypot(q.x - p.x, q.y - p.y), vivo = q.owner !== undefined || ((q.flags & 1) && !(q.flags & (8 | 8388608)));
        if (!vivo || d > H.radio + CONFIG.RADIO_JUGADOR) { U.m.cerca.delete(q.id); continue; }
        const t = Math.min(H.n1.raiz, (U.m.cerca.get(q.id) || 0) + dt); U.m.cerca.set(q.id, t);
        const k = Math.min(1, t / (H.n1.raiz * 0.92)), qx = this.gx(q.x), qy = this.gy(q.y) + 6, L = Math.hypot(qx - cx, qy - cy - 6), n = Math.floor(L * k / 4), nx = -(qy - cy - 6) / (L || 1), ny = (qx - cx) / (L || 1);
        for (let i = 2; i <= n; i++) { const u = i * 4 / (L || 1), o = Math.sin(i * 0.9 + (q.id.length || 1)) * 3 * (1 - u), s = raizNudo(i === n ? 2 : i % 2); g.drawImage(s, Math.round(cx + (qx - cx) * u + nx * o) - 3, Math.round(cy + 6 + (qy - cy - 6) * u + ny * o) - (i === n ? 5 : 3)); }
      }
    }
  };
  P.jaulaTrelgon = function (f, t, cx, cy) {   // atrapado: brotan, aguantan lo que dura el aturdimiento y se hunden
    if (this.ultisTre && t < 0.05) for (const m of this.ultisTre.values()) for (const [id, v] of m.cerca) if (v > 1.7) { const q = this.prevPos.get(id); if (q && Math.hypot(q.x - f.x, q.y - f.y) < 30) m.cerca.set(id, -HABILIDADES.sobrecrecimiento.n1.aturde); }
    const e = f.age, k = t > 0.9 ? 1 : t > 0.8 ? 2 : Math.min(3, Math.floor(e / 0.06)), im = raizJaula(k); this.g.drawImage(im, Math.round(cx) - 17, Math.round(cy) - 19);
    if (e < 0.12) this.ring(cx, cy + 6, 10 + Math.round(e * 60), PALETA.pergamino2, 1, 1);
  };
}
