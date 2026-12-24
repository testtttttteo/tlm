// =====================================================================
//  MODELOS ANTERIORES (V22.1), para el interruptor de modelos.js. Solo se
//  usan los de los héroes que estén en MODELOS_BASE. No editar: es el
//  dibujo tal como estaba antes del overhaul de todos los héroes.
// =====================================================================
const cacheRinBase = new Map();
function rinGrandeBase(frame) {
  if (cacheRinBase.has(frame)) return cacheRinBase.get(frame);
  const m = matrizVacia(18, 21);
  pintar(m, RIN_GRANDE[frame]);
  const der = aCanvas(contornear(m));
  const r = { der, izq: espejo(der) };
  cacheRinBase.set(frame, r);
  return r;
}
function kaioGrandeBase(frame) { return grandeDe('k' + frame, 15, 21, KAIO_GRANDE[frame]); }
function bipperGrandeBase(frame) { return grandeDe('b' + frame, 28, 30, BIPPER_GRANDE[frame]); }
function bipperSoloBase(frame) { return grandeDe('bs' + frame, 28, 30, BIPPER_GRANDE[frame].map((r, i) => i < 11 ? '.'.repeat(28) : r)); }   // Bipper: el robot sin el enano (Sobrecarga)
function bipperMagoBase(frame) { return grandeDe('bm' + frame, 13, 12, BIPPER_MAGO[frame]); }
class ModelosAnteriores {
  dibujaRinBase(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, dash = p.rn & 1, salto = p.rn & 8;
    let fr = 0;
    if (moviendo || dash) fr = [1, 0, 2, 0][Math.floor(T * 8) % 4];
    const lx = cx - 10, ly = cy + 8 - 23 - sube, X = (x) => lx + (izq ? 19 - x : x);
    if (dash) {   // dash: imágenes que quedan atrás teñidas de magenta y líneas de velocidad
      const dir = izq ? -1 : 1, s = rinGrandeBase(fr)[izq ? 'izq' : 'der'];
      for (let i = 3; i >= 1; i--) { g.globalAlpha = 0.18 * (4 - i); g.drawImage(s, lx - dir * i * (salto ? 9 : 5), ly); }
      g.globalAlpha = 0.6; g.fillStyle = PALETA.magenta2; for (let i = 0; i < 4; i++) g.fillRect(Math.min(cx - dir * 10, cx - dir * (22 + i * 3)), ly + 6 + i * 4, 10 + i * 3, 1);
      g.globalAlpha = 1;
    }
    // rapiera: en guardia hacia adelante y abajo; el básico es una estocada rápida (sale derecha y vuelve)
    // Seba (17-11): básico con más vida — recoge la rapiera, estocada a fondo con estela de luz y vuelve a la guardia
    let a = 0.55, ext = 0, estela = 0;
    if (sw && sw.t > 0) {
      const t = 1 - Math.max(0, sw.t) / (sw.T || 0.2);
      if (t < 0.2) { const k = t / 0.2; a = 0.55 + 0.25 * k; ext = -Math.round(3 * k); }   // recoge
      else if (t < 0.45) { const k = (t - 0.2) / 0.25; a = 0.8 - 0.85 * k; ext = Math.round(-3 + 13 * k); estela = k; }   // estocada a fondo
      else { const k = (t - 0.45) / 0.55; a = -0.05 + 0.6 * k; ext = Math.round(10 * (1 - k)); estela = Math.max(0, 1 - k * 2.5); }   // vuelve
    }
    if (dash) { a = -0.05; ext = 4; }
    const aa = izq ? Math.PI - a : a, hx = X(14) + (izq ? -ext : ext), hy = ly + 13;
    const esp = armaRotada('rapieraRin', idxAng(aa));
    g.drawImage(rinGrandeBase(fr)[izq ? 'izq' : 'der'], lx, ly);
    g.drawImage(esp, hx - (esp.width >> 1), hy - (esp.height >> 1));
    if (estela > 0) {   // estela de luz magenta por delante de la hoja y destello en la punta
      const ca = Math.cos(aa), sa = Math.sin(aa), px = hx + ca * 16, py = hy + sa * 16;
      g.globalAlpha = 0.75 * estela; g.fillStyle = PALETA.magenta2;
      for (let d = -14; d <= 10; d++) g.fillRect(Math.round(px + ca * d), Math.round(py + sa * d), 1, 1);
      g.globalAlpha = 0.35 * estela; for (let d = -10; d <= 6; d++) { g.fillRect(Math.round(px + ca * d - sa), Math.round(py + sa * d + ca), 1, 1); g.fillRect(Math.round(px + ca * d + sa), Math.round(py + sa * d - ca), 1, 1); }
      g.globalAlpha = 1; this.destelloLuz(px + ca * 10, py + sa * 10, estela > 0.5 ? 3 : 2);
    } else if (Math.floor(T * 3 + (p.id || '').length) % 5 === 0) this.destelloLuz(hx + Math.cos(aa) * 15, hy + Math.sin(aa) * 15, 1);   // destello en la punta
  }
  dibujaKaioBase(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, kk = p.kk || 0, sg = izq ? -1 : 1, canal = kk & 32;
    let fr = 0; if (moviendo && !canal) fr = [1, 0, 2, 0][Math.floor(T * 7) % 4];
    const lx = cx - 8, ly = cy + 8 - 21 - sube + (canal ? 1 : 0), X = (x) => lx + 1 + (izq ? 14 - x : x);
    if (kk & 1) {   // Imbuir energía: aura celeste con llamas azules a los pies, anillo doble y rayos que chisporrotean
      g.globalAlpha = 0.35; this.discDither(cx, cy - 8, 17, PALETA.marea2, 2, Math.floor(T * 12)); g.globalAlpha = 1;
      for (let i = 0; i < 5; i++) { const b = i * TAU / 5 + T * 2; this.llama(Math.round(cx + Math.cos(b) * 10), Math.round(cy + 3 + Math.sin(b) * 4), 0.5 + 0.15 * Math.sin(T * 9 + i), 'azul', i * 1.7); }
      this.ring(cx, cy - 8, 16 + (Math.floor(T * 10) % 2), PALETA.marea2, 0.7, 1); this.ring(cx, cy - 8, 12 - (Math.floor(T * 10) % 2), PALETA.oro2, 0.4, 1);
      for (let i = 0; i < 2; i++) { const b = Math.floor(T * 14) * 1.9 + i * 3; const x1 = Math.round(cx + Math.cos(b) * 6), y1 = Math.round(cy - 10 + Math.sin(b) * 6), x2 = Math.round(cx + Math.cos(b + 0.6) * 17), y2 = Math.round(cy - 8 + Math.sin(b + 0.6) * 15); this.rayoKaio(x1, y1, x2, y2, PALETA.marea2, Math.floor(T * 14) + i); }
      for (let i = 0; i < 8; i++) { const ph = (T * 2 + i / 8) % 1, x = Math.round(cx + Math.sin(T * 3 + i * 2.1) * 12), y = Math.round(cy + 2 - ph * 30); g.globalAlpha = 1 - ph; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 4); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.marea2; g.fillRect(x, y, 1, 2); }
      g.globalAlpha = 1;
    }
    if (kk & 1024) {   // escudo eléctrico (tipo Ion Shell): burbuja celeste que zumba y el radio donde quema, con chispazos
      const R = Math.round(HABILIDADES.energiaKaio.radio * ESC);
      g.globalAlpha = 0.12; this.discDither(cx, cy, R, PALETA.marea2, 2, Math.floor(T * 8)); g.globalAlpha = 1;
      for (let i = 0; i < 24; i++) { if ((i + Math.floor(T * 10)) % 3) continue; const b = i * TAU / 24 - T * 1.2; g.fillStyle = PALETA.marea2; g.fillRect(Math.round(cx + Math.cos(b) * R), Math.round(cy + Math.sin(b) * R), 2, 1); }
      this.ring(cx, cy - 8, 13, PALETA.marea1, 0.8, 2); this.ring(cx, cy - 8, 13 + (Math.floor(T * 14) % 2), PALETA.marea2, 0.9, 1);
      for (let i = 0; i < 2; i++) { const b = Math.floor(T * 16) * 2.2 + i * 3; this.rayoKaio(Math.round(cx + Math.cos(b) * 13), Math.round(cy - 8 + Math.sin(b) * 13), Math.round(cx + Math.cos(b + 0.4) * (R - 2)), Math.round(cy + Math.sin(b + 0.4) * (R - 2)), i ? PALETA.oro2 : PALETA.marea2, Math.floor(T * 16) + i); }
    }
    let luz = null;
    if (canal) {   // Gancho K.O.: la luz se concentra en el punto donde va a pegar, con rayos que convergen
      const a = p.f, k = Math.min(1, p.k3 || 0), D = Math.round((p.k4 || HABILIDADES.koKaio.punto) * ESC);   // Seba (24-11): el punto apuntado
      luz = { x: Math.round(cx + Math.cos(a) * D), y: Math.round(cy - 8 + Math.sin(a) * D * 0.7), k };
      g.globalAlpha = 0.3 + 0.3 * k; this.discDither(cx, cy - 8, 14, PALETA.marea2, 2, Math.floor(T * 14)); g.globalAlpha = 1;
      this.ring(cx, cy + 2, 10 + Math.round(k * 5), PALETA.oro2, 0.5 + k * 0.4, 1);
      for (let i = 0; i < 3; i++) this.llama(cx - 6 + i * 6, cy + 4, 0.4 + k * 0.4, 'azul', i * 2.3);
    }
    g.drawImage(kaioGrandeBase(fr)[izq ? 'izq' : 'der'], lx, ly);
    // remolinos en los puños (siempre); con la Ráfaga de puños, los puños arden en fuego azul y dorado
    const pot = kk & 2, n = (kk >> 2) & 7;
    for (const [fx0, fy0, s0] of [[12, 14, 0], [5, 15, 2]]) {
      const x = X(fx0), y = ly + 1 + fy0, R = pot ? 5 : 3;
      if (pot) { this.llama(x, y + 1, 0.55, 'azul', s0 * 3); g.globalAlpha = 0.5; this.discDither(x, y, 5, PALETA.oro2, 2, Math.floor(T * 10)); g.globalAlpha = 1; }
      for (let i = 0; i < 3; i++) { const b = T * 9 * sg + s0 + i * TAU / 3, px = Math.round(x + Math.cos(b) * R), py = Math.round(y + Math.sin(b) * R * 0.7); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.marea2; g.fillRect(px, py, 1, 1); if (pot) g.fillRect(px + 1, py, 1, 1); }
    }
    if (sw && sw.t > 0 && !sw.tipo) {   // básico: un puño de energía sale disparado hacia donde apunta y vuelve
      const k = 1 - Math.max(0, sw.t) / (sw.T || 0.18), ext = Math.round(Math.sin(Math.PI * Math.min(1, k * 1.3)) * (pot ? 17 : 13));
      const x0 = X(13), y0 = ly + 15, ca = Math.cos(sw.a), sa = Math.sin(sw.a), tx = x0 + Math.round(ca * ext), ty = y0 + Math.round(sa * ext * 0.7);
      this.linea(x0, y0, tx, ty, PALETA.marea1, 0, 0, pot ? 5 : 3); this.linea(x0, y0, tx, ty, pot ? PALETA.oro2 : PALETA.marea2, 0, 0, 1);
      const S = pot ? 3 : 2; g.fillStyle = PALETA.tinta; g.fillRect(tx - S - 1, ty - S - 1, 2 * S + 3, 2 * S + 3); g.fillStyle = PALETA.pergamino1; g.fillRect(tx - S, ty - S, 2 * S + 1, 2 * S + 1); g.fillStyle = pot ? PALETA.oro2 : PALETA.marea2; g.fillRect(tx - S, ty + S, 2 * S + 1, 1); g.fillRect(tx - S, ty - S, 1, 2 * S + 1);
      if (k > 0.3 && k < 0.8) { this.ring(tx, ty, 3 + Math.round(k * (pot ? 7 : 4)), pot ? PALETA.oro2 : PALETA.marea2, 0.8, 1); if (pot) this.rayoKaio(tx, ty, tx + Math.round(ca * 10), ty + Math.round(sa * 10) - 4, PALETA.marea2, Math.floor(T * 20)); }
    }
    if (luz) {   // partículas y rayos que convergen y una esfera de luz que crece
      for (let i = 0; i < 12; i++) { const ph = (T * 1.6 + i / 12) % 1, b = i * TAU / 12 + T, r = (1 - ph) * 26; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.marea2; g.fillRect(Math.round(luz.x + Math.cos(b) * r), Math.round(luz.y + Math.sin(b) * r * 0.8), 1 + (ph > 0.6 ? 1 : 0), 1); }
      if (Math.floor(T * 12) % 2) { const b = Math.floor(T * 12) * 2.3; this.rayoKaio(Math.round(luz.x + Math.cos(b) * 20), Math.round(luz.y + Math.sin(b) * 16), luz.x, luz.y, PALETA.marea2, Math.floor(T * 12)); }
      const r = 2 + Math.round(luz.k * 7);
      g.globalAlpha = 0.55; this.discDither(luz.x, luz.y, r + 5, PALETA.oro2, 2, Math.floor(T * 14)); g.globalAlpha = 1;
      this.bolaPixel(luz.x, luz.y, r + 1, PALETA.tinta); this.bolaPixel(luz.x, luz.y, r, PALETA.marea2); this.bolaPixel(luz.x, luz.y, Math.max(1, r - 2), PALETA.oro2); g.fillStyle = PALETA.pergamino2; g.fillRect(luz.x - 1, luz.y - 1, 2, 2);
    }
    if (sw && sw.tipo === 'ko' && sw.t > 0) {   // gancho K.O.: un puño enorme de energía azul sube desde abajo-adelante hacia arriba con estela de fuego
      const k = 1 - Math.max(0, sw.t) / sw.T, a = sw.a, D = Math.round((sw.d || 30) * ESC), bx = cx + Math.round(Math.cos(a) * D), by = cy - 4 + Math.round(Math.sin(a) * D * 0.7);
      const e = Math.min(1, k * 2.2), fx = bx - Math.round(Math.cos(a) * 8 * (1 - e)), fy = by - Math.round(e * 32);
      g.globalAlpha = Math.max(0, 1 - k);
      for (let i = 0; i < 7; i++) { const q = i / 7, x = Math.round(fx + (cx - fx) * q * 0.25), y = Math.round(fy + (by + 8 - fy) * q); this.bolaPixel(x, y, 8 - i, i % 2 ? PALETA.marea1 : PALETA.marea2); if (i % 2) this.llama(x + (i % 4 ? 3 : -3), y + 3, 0.6, 'azul', i); }
      g.globalAlpha = 1;
      const R = 8 + Math.round(e * 3);
      this.bolaPixel(fx, fy, R + 1, PALETA.tinta); this.bolaPixel(fx, fy, R, PALETA.marea1); this.bolaPixel(fx, fy - 1, R - 2, PALETA.marea2); this.bolaPixel(fx + sg, fy - 2, Math.max(1, R - 5), PALETA.oro2);
      g.fillStyle = PALETA.tinta; for (let j = -1; j <= 1; j++) g.fillRect(fx - R + 3, fy + j * 3, 2 * R - 6, 1);   // nudillos
      for (let i = 0; i < 3; i++) { const b = Math.floor(T * 16) * 1.7 + i * 2.1; this.rayoKaio(fx, fy, Math.round(fx + Math.cos(b) * (R + 9)), Math.round(fy + Math.sin(b) * (R + 9)), i % 2 ? PALETA.oro2 : PALETA.marea2, Math.floor(T * 16) + i); }
    }
    if (kk & (128 | 256)) {   // pasiva: impulso activo (botita celeste = velocidad, puño dorado = daño)
      const x = cx + 11, y = ly + 1 + (Math.floor(T * 3) % 2);
      g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - 3, 7, 7);
      if (kk & 128) { g.fillStyle = PALETA.marea2; g.fillRect(x - 2, y - 2, 2, 4); g.fillRect(x - 2, y + 1, 5, 2); g.fillStyle = PALETA.pergamino2; g.fillRect(x + 1, y - 2, 1, 1); g.fillRect(x + 2, y - 1, 1, 1); }
      else { g.fillStyle = PALETA.oro2; g.fillRect(x - 2, y - 2, 5, 4); g.fillStyle = PALETA.oro0; g.fillRect(x - 2, y - 1, 5, 1); g.fillStyle = PALETA.carmesi2; g.fillRect(x - 1, y + 2, 3, 1); }
    }
  }
  dibujaBipperBase(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, bp = p.bp || 0, sg = izq ? -1 : 1, seed = (p.id && p.id.length) || 3;
    if (sw && sw.tipo === 'salto' && sw.t > 0) sube += Math.round(Math.sin(Math.PI * (1 - sw.t / sw.T)) * 14);
    if (bp & 1) {   // a pie
      const fr = moviendo ? [1, 0, 2, 0][Math.floor(T * 11) % 4] : 0, lx = cx - 7, ly = cy + 8 - 14 - sube, X = (x) => lx + 1 + (izq ? 12 - x : x);
      g.drawImage(bipperMagoBase(fr)[izq ? 'izq' : 'der'], lx, ly);
      const gx = X(11), gy = ly + 4; g.fillStyle = Math.floor(T * 8) % 2 ? PALETA.oro2 : PALETA.marea2; g.fillRect(gx, gy - 1, 1, 1);   // gema del bastón
      if (sw && sw.tipo === 'monta' && sw.t > 0) {   // montaje (0,2 s): el robot se arma alrededor de Bipper con un destello dorado
        const k = 1 - Math.max(0, sw.t) / sw.T, rl = cx - 15, rt = cy + 8 - 32 + Math.round((1 - k) * 6);
        g.globalAlpha = 0.25 + 0.65 * k; g.drawImage(bipperSoloBase(0)[izq ? 'izq' : 'der'], rl, rt); g.globalAlpha = 1;
        g.drawImage(bipperMagoBase(0)[izq ? 'izq' : 'der'], lx, ly - Math.round(k * 12));   // Bipper sube a su asiento
        g.globalAlpha = 0.6 * (1 - k); this.discDither(cx, cy - 12, 10 + Math.round(k * 6), PALETA.oro2, 2, Math.floor(T * 30)); g.globalAlpha = 1;
        this.ring(cx, cy - 10, 6 + Math.round(k * 12), PALETA.oro2, 1, 1);
        return;
      }
      const n = (bp >> 9) & 31, H = HABILIDADES.robotBipper.golpesVolver;
      if (bp & 2) {   // robot listo: engranaje dorado que gira y anillo
        const y = ly - 7; this.ring(cx, y, 4, PALETA.tinta, 1, 3); this.ring(cx, y, 4, PALETA.oro2, 1, 1);
        for (let i = 0; i < 6; i++) { const b = T * 3 + i * TAU / 6; g.fillStyle = PALETA.oro1; g.fillRect(Math.round(cx + Math.cos(b) * 5), Math.round(y + Math.sin(b) * 5), 1, 1); }
        g.globalAlpha = 0.5 + 0.3 * Math.sin(T * 8); this.ring(cx, cy + 2, 11, PALETA.oro2, 0.6, 1); g.globalAlpha = 1;
      } else {   // barrita de chispas acertadas (27 = robot listo)
        const x0 = cx - (H >> 1) - 1, y = ly - 4; g.fillStyle = PALETA.tinta; g.fillRect(x0 - 1, y - 1, H + 3, 4); g.fillStyle = PALETA.piedra0; g.fillRect(x0, y, H + 1, 2); g.fillStyle = PALETA.oro2; g.fillRect(x0, y, n, 2); g.fillStyle = PALETA.pergamino2; if (n) g.fillRect(x0 + n - 1, y, 1, 1);
      }
      if (bp & 64) for (let i = 0; i < 2; i++) { const b = T * 7 + i * Math.PI, x = Math.round(cx + Math.cos(b) * 8), y = Math.round(cy - 6 + Math.sin(b) * 4); this.linea(x, y, x + 2, y - 3, PALETA.marea2, 0, 0, 1); }
      return;
    }
    const fr = moviendo ? [1, 0, 2, 0][Math.floor(T * 5) % 4] : 0, lx = cx - 15, ly = cy + 8 - 32 - sube, X = (x) => lx + 1 + (izq ? 27 - x : x);
    if (moviendo && fr !== 0 && Math.floor(T * 10) % 2 === 0) { g.globalAlpha = 0.5; this.discDither(cx + (fr === 1 ? -6 : 6), cy + 7, 3, PALETA.piedra3, 2, 0); g.globalAlpha = 1; }   // polvo de los pisotones
    g.drawImage(bipperGrandeBase(fr)[izq ? 'izq' : 'der'], lx, ly);
    { const x = X(14), y = ly + 1 + 17, k = 0.5 + 0.5 * Math.sin(T * 5); g.globalAlpha = 0.3 + 0.35 * k; this.discDither(x, y, 6, PALETA.oro2, 2, Math.floor(T * 8)); g.globalAlpha = 1; g.fillStyle = k > 0.6 ? PALETA.pergamino2 : PALETA.oro2; g.fillRect(x, y, 1, 1); }   // núcleo que late
    { const x = X(24), y = ly + 3; g.fillStyle = Math.floor(T * 6) % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(x, y, 1, 1); }   // gema del bastón
    for (let i = 0; i < 2; i++) {   // vapor que sale de las hombreras
      const ph = (T * 0.9 + i * 0.5 + seed * 0.1) % 1, x = X(i ? 22 : 5) + Math.round(Math.sin(T * 2 + i) * 1.5), y = ly + 11 - Math.round(ph * 12);
      g.globalAlpha = 0.55 * (1 - ph); this.discDither(x, y, 1 + Math.round(ph * 2), PALETA.piedra3, 2, 0); g.globalAlpha = 1;
    }
    if ((Math.floor(T * 3) + seed) % 7 === 0) { const j = [[3, 19], [24, 19], [9, 25], [18, 25]][Math.floor(T * 3) % 4]; g.fillStyle = Math.floor(T * 20) % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(X(j[0]), ly + 1 + j[1], 1, 1); }   // chispa en una juntura oxidada
    if (bp & 64) for (let i = 0; i < 3; i++) { if ((Math.floor(T * 12) + i) % 2) continue; const b = i * 2.1 + T * 2, x = Math.round(cx + Math.cos(b) * 16), y = Math.round(cy - 12 + Math.sin(b) * 10); this.rayoKaio(x, y, x + 3, y + 5, PALETA.marea2, Math.floor(T * 20) + i); }   // en el campo: chispas eléctricas
    if (sw && sw.t > 0 && !sw.tipo) {   // puñetazo del robot: el puño de piedra sale hacia adelante
      const k = 1 - Math.max(0, sw.t) / (sw.T || 0.18), ext = Math.round(Math.sin(Math.PI * Math.min(1, k * 1.2)) * 14), x0 = X(25), y0 = ly + 1 + 19, ca = Math.cos(sw.a), sa = Math.sin(sw.a), tx = x0 + Math.round(ca * ext), ty = y0 + Math.round(sa * ext * 0.7);
      this.linea(x0, y0, tx, ty, PALETA.tinta, 0, 0, 5); this.linea(x0, y0, tx, ty, PALETA.piedra1, 0, 0, 3);
      g.fillStyle = PALETA.tinta; g.fillRect(tx - 5, ty - 4, 11, 9); g.fillStyle = PALETA.piedra2; g.fillRect(tx - 4, ty - 3, 9, 7); g.fillStyle = PALETA.piedra3; g.fillRect(tx - 4, ty - 3, 9, 1); g.fillStyle = PALETA.tinta; g.fillRect(tx - 1, ty - 3, 1, 3); g.fillRect(tx + 2, ty - 3, 1, 3); g.fillStyle = PALETA.madera1; g.fillRect(tx + 1, ty + 2, 3, 1);
      if (k > 0.35 && k < 0.75) for (let i = 0; i < 6; i++) { const b = sw.a + (i - 2.5) * 0.45, d = 7 + k * 7; g.fillStyle = i % 2 ? PALETA.piedra3 : PALETA.pergamino1; g.fillRect(Math.round(tx + Math.cos(b) * d), Math.round(ty + Math.sin(b) * d), 1, 1); }
    }
  }
  robotSoloBase(z, cx, cy) {
    const g = this.g, T = this.time, H = HABILIDADES.robotBipper, total = H.andar + H.sobrecarga, el = z.prog * total, sobre = el >= H.andar, izq = Math.cos(z.a) < 0;
    const R = Math.round(z.r * ESC);
    if (sobre) {   // aviso del radio: se llena mientras se sobrecarga
      const k = Math.min(1, (el - H.andar) / H.sobrecarga);
      g.globalAlpha = 0.2 + 0.2 * k; this.discDither(cx, cy, R, PALETA.carmesi1, 2, Math.floor(T * 10)); g.globalAlpha = 1;
      this.ring(cx, cy, R, Math.floor(T * 12) % 2 ? PALETA.carmesi2 : PALETA.antorcha, 1, 1); this.ring(cx, cy, Math.max(2, Math.round(R * k)), PALETA.oro2, 0.7, 1);
    } else { g.globalAlpha = 0.55; this.ring(cx, cy, R, Math.floor(T * 6) % 2 ? PALETA.antorcha : PALETA.carmesi2, 0.5, 1); g.globalAlpha = 1; }
    const fr = sobre ? 0 : [1, 0, 2, 0][Math.floor(T * 7) % 4], tiembla = sobre ? (Math.floor(T * 30) % 2 ? 1 : -1) : 0;
    const lx = cx - 15 + tiembla, ly = cy + 8 - 32, X = (x) => lx + 1 + (izq ? 27 - x : x);
    if (!sobre && fr !== 0) { g.globalAlpha = 0.5; this.discDither(cx + (fr === 1 ? -6 : 6), cy + 7, 3, PALETA.piedra3, 2, 0); g.globalAlpha = 1; }
    g.drawImage(bipperSoloBase(fr)[izq ? 'izq' : 'der'], lx, ly);
    const x = X(14), y = ly + 1 + 17;
    if (sobre) {   // el núcleo se pone rojo y blanco, salen chispas y vapor
      const k = Math.min(1, (el - H.andar) / H.sobrecarga);
      g.globalAlpha = 0.6; this.discDither(x, y, 6 + Math.round(k * 6), Math.floor(T * 16) % 2 ? PALETA.carmesi2 : PALETA.pergamino2, 2, Math.floor(T * 20)); g.globalAlpha = 1;
      for (let i = 0; i < 8; i++) { const b = T * 11 + i * TAU / 8, d = 10 + Math.round((T * 40 + i * 5) % 8); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(Math.round(x + Math.cos(b) * d), Math.round(y + Math.sin(b) * d * 0.8), 1, 1); }
      for (let i = 0; i < 3; i++) { const ph = (T * 2 + i / 3) % 1; g.globalAlpha = 0.6 * (1 - ph); this.discDither(X(5 + i * 9), ly + 10 - Math.round(ph * 12), 2 + Math.round(ph * 2), PALETA.piedra3, 2, 0); } g.globalAlpha = 1;
    } else { g.globalAlpha = 0.6; this.discDither(x, y, 5, Math.floor(T * 8) % 2 ? PALETA.carmesi2 : PALETA.oro2, 2, Math.floor(T * 8)); g.globalAlpha = 1; }
    // señal de alerta sobre el robot: triángulo rojo con «!» que titila
    const ax = cx + tiembla, ay = ly + 4 - (Math.floor(T * 6) % 2), on = sobre ? Math.floor(T * 14) % 2 : Math.floor(T * 6) % 2;
    g.fillStyle = PALETA.tinta; for (let r = 0; r < 9; r++) g.fillRect(ax - 1 - (r >> 1) - 1, ay + r - 1, 3 + 2 * (r >> 1) + 2, 1); g.fillRect(ax - 6, ay + 8, 13, 2);
    g.fillStyle = on ? PALETA.carmesi2 : PALETA.oro2; for (let r = 0; r < 8; r++) g.fillRect(ax - (r >> 1) - 1 + 1, ay + r, 1 + 2 * (r >> 1), 1);
    g.fillStyle = PALETA.tinta; g.fillRect(ax, ay + 2, 1, 3); g.fillRect(ax, ay + 6, 1, 1);
  }
  dibujaAzkaBase(p, cx, cy, izq, moviendo, sw, sube, esClon = false) {   // Seba (28-11 r2): solo trabajo visual
    const g = this.g, T = this.time, az = p.az || 0;
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 7) % 4];
    const lx = cx - 9, ly = cy + 8 - 24 - sube, X = (x) => lx + 1 + (izq ? 16 - x : x), m = (b) => izq ? Math.PI - b : b;
    if (az & 1) for (let i = 0; i < 6; i++) { const b = T * 3 + i * TAU / 6, x = Math.round(cx + Math.cos(b) * 14), y = Math.round(cy - 9 + Math.sin(b) * 7); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 3); g.fillStyle = i % 2 ? PALETA.magenta2 : PALETA.pergamino2; g.fillRect(x, y, 2, 1); }   // 2.º corte listo: pétalos que la rodean
    const canal = !!(az & 4);
    if (canal) {   // canal del Iai: aura rosada y líneas de viento que se juntan hacia ella
      g.globalAlpha = 0.3 + 0.25 * Math.sin(T * 30); this.discDither(cx, cy - 9, 14, PALETA.magenta2, 2, Math.floor(T * 20)); g.globalAlpha = 1;
      for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + 0.3, k = (T * 4 + i * 0.37) % 1, d0 = 22 - k * 14; g.globalAlpha = k; this.linea(Math.round(cx + Math.cos(b) * d0), Math.round(cy - 9 + Math.sin(b) * d0 * 0.8), Math.round(cx + Math.cos(b) * (d0 - 5)), Math.round(cy - 9 + Math.sin(b) * (d0 - 5) * 0.8), PALETA.magenta2, 0, i, 1); }
      g.globalAlpha = 1;
    }
    const tajo = sw && sw.t > 0 && sw.tipo === 'tajoAzka', desen = tajo || (this.desenvAzka && (this.desenvAzka.get(p.id) || 0) > T);
    const hip = [X(7), ly + 1 + 16], aV = m(Math.PI - 0.4);
    if (!desen) {   // envainada: vaina negra hacia atrás, mango adelante; con el desenvaine listo, la vaina brilla
      const c = katanaAzkaRot(aV, true); g.drawImage(c, hip[0] - 19, hip[1] - 19);
      if ((az & 8) && !esClon) { const k = 0.5 + 0.5 * Math.sin(T * 5); for (let i = 3; i < 14; i += 2) { g.globalAlpha = 0.35 + 0.45 * k * (i / 14); g.fillStyle = PALETA.magenta2; g.fillRect(Math.round(hip[0] + Math.cos(aV) * i), Math.round(hip[1] + Math.sin(aV) * i) - 1, 1, 1); } g.globalAlpha = 1; }
    }
    // cinta roja del pelo que flamea atrás
    { const bx = X(14), by = ly + 1 + 4, s = izq ? 1 : -1; for (let i = 0; i < 4; i++) { const yy = by + i + Math.round(Math.sin(T * 9 + i) * (moviendo ? 1.2 : 0.5)); g.fillStyle = PALETA.tinta; g.fillRect(bx - s * i - 1, yy - 1, 3, 3); } for (let i = 0; i < 4; i++) { const yy = by + i + Math.round(Math.sin(T * 9 + i) * (moviendo ? 1.2 : 0.5)); g.fillStyle = i % 2 ? PALETA.carmesi1 : PALETA.carmesi2; g.fillRect(bx - s * i, yy, 1, 1); } }
    if (canal) {   // Seba (28-11 r3): el canal se ve desde el mismo sprite — contorno rosado que late alrededor de Azka
      const spr = azkaGrande(fr)[izq ? 'izq' : 'der'], k = 0.55 + 0.45 * Math.sin(T * 24), d = 1 + (Math.floor(T * 12) % 2);
      this.rosaAzka(k, () => { for (const [ox, oy] of [[-d, 0], [d, 0], [0, -d], [0, d], [-1, -1], [1, -1], [-1, 1], [1, 1]]) this.g.drawImage(spr, lx + ox, ly + oy); }, cx, cy);
    }
    g.drawImage(azkaGrande(fr)[izq ? 'izq' : 'der'], lx, ly);
    if (canal) { g.globalAlpha = 0.25 + 0.2 * Math.sin(T * 24); this.rosaAzka(1, () => this.g.drawImage(azkaGrande(fr)[izq ? 'izq' : 'der'], lx, ly), cx, cy); g.globalAlpha = 1; }   // el cuerpo se tiñe de rosado
    if (!desen && canal) {   // mano en el mango, la hoja asoma un poco de la vaina brillando
      const c = katanaAzkaRot(aV, true); g.drawImage(c, hip[0] - 19, hip[1] - 19);
      const ax = m(-0.4); g.fillStyle = PALETA.pergamino2; for (let i = 1; i <= 4; i++) g.fillRect(Math.round(hip[0] + Math.cos(ax) * i), Math.round(hip[1] + Math.sin(ax) * i), 1, 1);
      g.fillStyle = PALETA.magenta2; g.fillRect(hip[0] - 1, hip[1] - 2, 3, 2);
    }
    if (desen) {
      const mano = [X(14), ly + 1 + 15];
      let a = 0.85, tj = -1;
      if (tajo) { tj = 1 - sw.t / sw.T; a = tj < 0.2 ? 0.85 - 2.65 * (tj / 0.2) : -1.8 + 3.2 * Math.min(1, (tj - 0.2) / 0.3); }
      if (tj >= 0 && tj < 0.2) { g.globalAlpha = 1 - tj / 0.2; this.linea(hip[0], hip[1], mano[0], mano[1] - 4, PALETA.pergamino2, 0, 1, 1); g.globalAlpha = 1; }   // destello del desenvaine (de la cadera a la mano)
      if (tj >= 0.2 && tj < 0.75) {   // estela del tajo, más ancha
        const f = 1 - (tj - 0.2) / 0.55, b0 = -1.8, b1 = a, [u0, u1] = izq ? [m(b1), m(b0)] : [b0, b1];
        g.globalAlpha = 0.45 * f; this.arc(mano[0], mano[1], 13, Math.min(u0, u1), Math.max(u0, u1), PALETA.magenta1, 4); g.globalAlpha = 0.85 * f; this.arc(mano[0], mano[1], 15, Math.min(u0, u1), Math.max(u0, u1), PALETA.magenta2, 2); this.arc(mano[0], mano[1], 16, Math.min(u0, u1), Math.max(u0, u1), PALETA.pergamino2, 1); g.globalAlpha = 1;
      }
      const c = katanaAzkaRot(m(a)); g.drawImage(c, mano[0] - 19, mano[1] - 19);
      if (!tajo) { const c2 = katanaAzkaRot(aV, true); g.globalAlpha = 0.9; g.drawImage(c2, hip[0] - 19, hip[1] - 19); g.globalAlpha = 1; }   // vaina vacía en la cadera
    }
  }
  dibujaPippinBase(p, cx, cy, izq, moviendo, sw, sube, esClon = false) {
    const g = this.g, T = this.time, pp = p.pp || 0, monedas = pp >> 3;
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 7) % 4];
    const lx = cx - 9, ly = cy + 8 - 23 - sube, X = (x) => lx + 1 + (izq ? 16 - x : x);
    if (pp & 4) {   // canalizando la Pepita: círculo dorado bajo los pies y monedas que giran alrededor
      const R = 16; g.globalAlpha = 0.6; this.ring(cx, cy + 4, R, PALETA.oro2, 0.7, 1); this.ring(cx, cy + 4, R - 4, PALETA.vacio2, 0.5, 1); g.globalAlpha = 0.3; this.discDither(cx, cy + 4, R, PALETA.vacio1, 2, Math.floor(T * 8)); g.globalAlpha = 1;
      for (let i = 0; i < 6; i++) { const b = T * 3 + i * TAU / 6, x = Math.round(cx + Math.cos(b) * 15), y = Math.round(cy - 10 + Math.sin(b) * 7); if (Math.sin(b) < 0) this.monedaGiraPippin(x, y, T + i, 2); }
    }
    g.drawImage(pippinGrande(fr)[izq ? 'izq' : 'der'], lx, ly);
    // Seba (27-11 r2): la fedora le tapa los ojos; solo se ve la sonrisa, que a veces brilla
    if (Math.floor(T * 2 + (esClon ? 1 : 0)) % 5 === 0) { g.globalAlpha = 0.5; g.fillStyle = PALETA.oro2; g.fillRect(X(7), ly + 1 + 10, 3, 1); g.globalAlpha = 1; }
    { g.fillStyle = PALETA.oro2; const b = Math.floor(T * 3) % 8; if (b < 4) g.fillRect(X(5 + b * 2), ly + 1 + 4, 1, 1); }   // destello que recorre la cinta del sombrero
    // moneda que flota y gira sobre la mano de adelante
    const mano = [X(14), ly + 1 + 16], lanza = sw && sw.t > 0 && sw.tipo === 'manoPippin';
    if (lanza) { const k = 1 - sw.t / sw.T; g.globalAlpha = 1 - k; this.bolaPixel(mano[0], mano[1] - 2, 2 + Math.round(k * 4), PALETA.oro2); this.ring(mano[0], mano[1] - 2, 3 + Math.round(k * 5), PALETA.vacio2, 1, 1); g.globalAlpha = 1; }
    else if (!esClon) { const y = mano[1] - 6 + Math.round(Math.sin(T * 3) * 1.5); this.monedaGiraPippin(mano[0], y, T, 2); g.globalAlpha = 0.5; this.arc(mano[0], y + 1, 5, T * 4, T * 4 + 2, PALETA.oro2, 1); g.globalAlpha = 1; }
    if (pp & 4) for (let i = 0; i < 6; i++) { const b = T * 3 + i * TAU / 6, x = Math.round(cx + Math.cos(b) * 15), y = Math.round(cy - 10 + Math.sin(b) * 7); if (Math.sin(b) >= 0) this.monedaGiraPippin(x, y, T + i, 2); }
    if (monedas > 0 && !esClon) { const x = cx + 10, y = cy + 2; this.monedaGiraPippin(x, y + 2, 0, 2); this.numeroPippin(x + 4, y, monedas); }   // contador de monedas
  }
  dibujaKazaroBase(p, cx, cy, izq, moviendo, sube) {
    const g = this.g, T = this.time, activo = !!(p.flags & (128 | 512 | 1024));
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 7) % 4];
    const lx = cx - 9, ly = cy + 8 - 25 - sube, X = (x) => lx + 1 + (izq ? 16 - x : x);
    { const bx = X(2), by = ly + 1 + 12, s = izq ? 1 : -1; for (let i = 0; i < 6; i++) { const yy = by + Math.round(Math.sin(T * 8 + i * 0.9) * 1.5) + (i >> 1); g.fillStyle = PALETA.tinta; g.fillRect(bx + s * i * 2 - 1, yy - 1, 3, 4); } for (let i = 0; i < 6; i++) { const yy = by + Math.round(Math.sin(T * 8 + i * 0.9) * 1.5) + (i >> 1); g.fillStyle = i % 2 ? PALETA.acero1 : PALETA.acero2; g.fillRect(bx + s * i * 2, yy, 2, 2); } }
    g.drawImage(kazaroGrande(fr)[izq ? 'izq' : 'der'], lx, ly);
    const k = activo ? 1 : 0.25 + 0.25 * Math.sin(T * 3);
    for (const [x, y] of KAZARO_TATU) { g.globalAlpha = k; g.fillStyle = (x + y + Math.floor(T * 6)) % 3 ? PALETA.acero2 : PALETA.pergamino2; g.fillRect(X(x), ly + 1 + y, 1, 1); }
    g.globalAlpha = 1;
    for (const [x, y] of KAZARO_OJOS) { g.fillStyle = Math.floor(T * 5) % 4 ? PALETA.acero2 : PALETA.pergamino2; g.fillRect(X(x), ly + 1 + y, 1, 1); }
  }
  dibujaElizaBase(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, el = p.el || 0;
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 7) % 4];
    const lx = cx - 9, ly = cy + 8 - 23 - sube, X = (x) => lx + 1 + (izq ? 16 - x : x);
    g.drawImage(elizaGrande(fr)[izq ? 'izq' : 'der'], lx, ly);
    if (Math.floor(T * 2.5) % 3 === 0) this.estrellitaEliza(X(7), ly + 1 + 3, 2, PALETA.oro2);   // la estrella del pelo titila
    { const x = X(15), y = ly + 1 + 7, k = 0.5 + 0.5 * Math.sin(T * 4);   // luz de estrella en la mano alzada
      g.globalAlpha = 0.35 + 0.3 * k; this.discDither(x, y, 4, PALETA.vacio2, 2, Math.floor(T * 10)); g.globalAlpha = 1;
      this.estrellitaEliza(x, y, (el & 1) ? 3 : 1 + Math.round(k), (el & 1) ? PALETA.oro2 : PALETA.marea2);
      for (let i = 0; i < 2; i++) { const ph = (T * 0.8 + i * 0.5) % 1; g.globalAlpha = 1 - ph; g.fillStyle = i ? PALETA.marea2 : PALETA.vacio2; g.fillRect(x + Math.round(Math.sin(T * 2 + i * 3) * 3), y - 2 - Math.round(ph * 8), 1, 1); } g.globalAlpha = 1;
    }
    // Noche estrellada: 3 puntitos de estrella sobre la cabeza que se llenan; con la estrella lista, una estrella dorada grande
    const n = (el >> 1) & 7, ys = cy - 46;
    if (el & 1) { g.globalAlpha = 0.4; this.discDither(cx, ys, 6, PALETA.oro2, 2, Math.floor(T * 10)); g.globalAlpha = 1; this.estrellitaEliza(cx, ys, 4 + (Math.floor(T * 6) % 2), PALETA.oro2); }
    else for (let i = 0; i < PASIVAS.estrelladaEliza.cada; i++) { const x = cx - 6 + i * 6; g.fillStyle = PALETA.tinta; g.fillRect(x - 2, ys - 2, 5, 5); if (i < n) this.estrellitaEliza(x, ys, 1, PALETA.vacio2); else { g.fillStyle = PALETA.noche; g.fillRect(x - 1, ys - 1, 3, 3); } }
  }
  annChicaBase(p, cx, cy, izq, moviendo, sw, sube) {
    const grande = (p.xa || 0) & (8 | 16 | 32);   // ráfaga, paraguas abierto o salto: lienzo grande (sale lejos); si no, uno chico (más barato)
    if (grande) this.reducido('annG', 240, 200, false, (x, y) => this.dibujaAnnBase(p, x, y, izq, moviendo, sw, sube), cx, cy, izq, [4, 15, 17, 20], [2, 5, 16], 110, 20, 159 - sube, 25, sube);
    else this.reducido('ann', 72, 72, false, (x, y) => this.dibujaAnnBase(p, x, y, izq, moviendo, sw, sube), cx, cy, izq, [4, 15, 17, 20], [2, 5, 16], 26, 20, 31 - sube, 25, sube);   // lienzo grande: la ráfaga y el paraguas salen lejos y no se achican
  }
  dibujaAnnBase(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, xa = p.xa || 0, xa2 = p.xa2 || 0;
    if (xa & 32) sube += Math.round(Math.sin(Math.min(1, xa2) * Math.PI) * 22);   // en el salto de la Tormenta
    let fr = 0; if (moviendo && !(xa & 32)) fr = [1, 0, 2, 0][Math.floor(T * 6) % 4];
    const lx = cx - 10, ly = cy + 8 - 25 - sube, X = (x) => lx + (izq ? 19 - x : x), sg = izq ? -1 : 1;
    let pAng = -Math.PI / 2 - 0.45 * sg, pR = 12, px = X(5), py = ly + 1, giro = 0, delante = false;   // al hombro, bien visible
    let cerrado = null;
    if (sw && sw.t > 0) {   // Seba (23-11): paraguazo — lo cierra, lo levanta atrás y lo descarga de arriba hacia adelante con estela y chispas
      const t = 1 - Math.max(0, sw.t) / (sw.T || 0.3), a0 = izq ? Math.PI - (-2.3) : -2.3, a1 = izq ? Math.PI - 0.9 : 0.9;
      let aa; if (t < 0.25) aa = (izq ? Math.PI + 1.6 : -1.6) + (a0 - (izq ? Math.PI + 1.6 : -1.6)) * (t / 0.25); else if (t < 0.55) aa = a0 + (a1 - a0) * ((t - 0.25) / 0.3); else aa = a1;
      cerrado = { a: aa, t };
    }
    if (xa & 8) { pAng = izq ? Math.PI : 0; px = X(18); py = ly + 13; giro = T * 14; delante = true; }   // ráfaga: el paraguas gira al frente
    let pM = null;
    if (xa & 16) { const M = HABILIDADES.paraguasAnn.mango * ESC + 2; pAng = xa2; pR = Math.round(HABILIDADES.paraguasAnn.radio * ESC); pM = M; px = cx + Math.round(Math.cos(xa2) * M); py = cy - 8 + Math.round(Math.sin(xa2) * M); delante = Math.sin(xa2) > -0.3; }   // Seba (22-11 r2): el paraguas sale desde Ann hacia adelante, con su mango
    if (xa & (32 | 128)) { const RR = Math.round(HABILIDADES.tormentaAnn.area * ESC); pAng = -Math.PI / 2; pR = (xa & 128) ? Math.round(12 + (RR - 12) * Math.min(1, xa2)) : RR; pM = 14; px = cx; py = ly - 2; delante = false; giro = T * 3; }   // Tormenta: el paraguas crece hasta cubrir toda la lluvia
    if (xa & 8) { pAng = xa2; pR = 14; pM = 10; px = cx + Math.round(Math.cos(xa2) * 12); py = cy - 8 + Math.round(Math.sin(xa2) * 12); delante = Math.sin(xa2) > -0.3; giro = T * 40;   // ráfaga (r4): el paraguas gira al frente, hacia donde apunta, como un trompo
      g.globalAlpha = 0.6; for (let i = 0; i < 6; i++) { const b = -T * 25 + i * TAU / 6; g.fillStyle = i % 2 ? PALETA.vacio2 : PALETA.pergamino2; g.fillRect(Math.round(px + Math.cos(b) * 16), Math.round(py + Math.sin(b) * 16), 2, 1); } g.globalAlpha = 1; }
    if (cerrado) {   // paraguas cerrado como garrote
      const hx = X(13), hy = ly + 15, ca = Math.cos(cerrado.a), sa = Math.sin(cerrado.a), L = 17;
      if (cerrado.t > 0.25 && cerrado.t < 0.7) { const al = 1 - Math.max(0, (cerrado.t - 0.55) / 0.15); g.globalAlpha = al * 0.8; const ini = izq ? Math.PI + 2.3 : -2.3, fin = cerrado.a; this.arc(hx, hy, L, Math.min(ini, fin), Math.max(ini, fin), PALETA.acero2, 2); this.arc(hx, hy, L + 2, Math.min(ini, fin), Math.max(ini, fin), PALETA.pergamino2, 1); g.globalAlpha = 1; }
      g.drawImage(annGrande(fr)[izq ? 'izq' : 'der'], lx, ly);
      const tx = Math.round(hx + ca * L), ty = Math.round(hy + sa * L);
      this.linea(hx, hy, tx, ty, PALETA.tinta, 0, 0, 5); this.linea(hx, hy, tx, ty, PALETA.acero1, 0, 0, 3); this.linea(Math.round(hx + ca * 5), Math.round(hy + sa * 5), tx, ty, PALETA.acero2, 0, 0, 1);
      this.linea(Math.round(hx - ca * 4), Math.round(hy - sa * 4), hx, hy, PALETA.madera2, 0, 0, 2); g.fillStyle = PALETA.oro2; g.fillRect(tx - 1, ty - 1, 2, 2);
      if (cerrado.t > 0.4 && cerrado.t < 0.7) for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? PALETA.vacio2 : PALETA.pergamino2; g.fillRect(tx + Math.round(Math.sin(T * 40 + i) * 4), ty + Math.round(Math.cos(T * 33 + i) * 4), 1, 1); }
    } else {
      if (!delante) this.paraguas(px, py, pR, pAng, giro, 1, pM);
      g.drawImage(annGrande(fr)[izq ? 'izq' : 'der'], lx, ly);
      if (delante) this.paraguas(px, py, pR, pAng, giro, 1, pM);
    }
    // Seba (23-11 r7): la ráfaga es un continuo pegado al paraguas — láseres desde la punta y estallidos en la franja, que se mueven con Ann
    this.rafT = this.rafT || new Map();
    if (xa & 8) {
      let r0 = this.rafT.get(p.id); if (r0 == null) { r0 = T; this.rafT.set(p.id, r0); }
      const H = HABILIDADES.rafagaAnn, el = T - r0, k = Math.min(1, el / H.dur), ca = Math.cos(xa2), sa = Math.sin(xa2);
      const tip = H.punta * ESC, ox = Math.round(cx + ca * tip), oy = Math.round(cy - 8 + sa * tip), L = H.largo * ESC, W = H.ancho * ESC;   // misma franja que el daño: desde la punta del paraguas
      const cad = H.cadIni + (H.cadFin - H.cadIni) * k, vida = 0.28, slot = 1 / cad, n0 = Math.floor(el / slot);
      for (let s = n0; s >= 0 && s > n0 - Math.ceil(vida / slot) - 1; s--) {
        const t = (el - s * slot) / vida; if (t < 0 || t > 1) continue;
        for (let i = 0; i < 1 + Math.round(k * 3); i++) {
          const h1 = ((s * 37 + i * 61 + 13) % 100) / 100, h2 = ((s * 53 + i * 29 + 7) % 100) / 100 - 0.5;
          const u = tip + (L - tip) * (0.1 + 0.9 * h1), v = W * h2 * 0.8, x = Math.round(cx + ca * u - sa * v), y = Math.round(cy - 8 + sa * u + ca * v);
          if (t < 0.45) { g.globalAlpha = 1 - t / 0.45; this.linea(ox, oy, x, y, PALETA.vacio1, 0, 0, 3); this.linea(ox, oy, x, y, PALETA.pergamino2, 0, 0, 1); }
          g.globalAlpha = 1 - t; this.discDither(x, y, Math.round(3 + t * 6), PALETA.vacio2, 1, i + s); this.ring(x, y, Math.round(2 + t * 8), PALETA.pergamino2, 1, 1);
          g.fillStyle = PALETA.pergamino2; g.fillRect(x - 1, y - 1, 2, 2);
        }
      }
      g.globalAlpha = 0.6 + 0.4 * Math.sin(T * 40); this.discDither(ox, oy, 3, PALETA.pergamino2, 1, 0); g.globalAlpha = 1;   // fogonazo continuo en la punta
    } else this.rafT.delete(p.id);

  }
  bambaaChicaBase(p, cx, cy, izq, moviendo, sube) {
    this.reducido('bam', 64, 80, true, (x, y) => this.dibujaBambaaBase(p, x, y, izq, moviendo, sube), cx, cy, izq, [3, 4, 6, 15, 17, 23, 24, 25, 26, 28], [7, 19, 20, 21, 22, 29], 16, 30, 31 - sube, 32, sube);
  }
  dibujaBambaaBase(p, cx, cy, izq, moviendo, sube) {
    const g = this.g, T = this.time;
    let fr = 0;
    if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 5) % 4];
    const lx = cx - 16, ly = cy + 8 - 33 - sube, X = (x) => lx + (izq ? 31 - x : x);
    g.drawImage(bambaaGrande(fr)[izq ? 'izq' : 'der'], lx, ly);
    // ojo que brilla
    const fl = Math.floor(T * 7 + p.id.length) % 5;
    g.fillStyle = fl === 0 ? PALETA.pergamino2 : PALETA.magia; g.fillRect(X(15), ly + 11, 1, 1);
    g.globalAlpha = 0.35 + 0.2 * Math.sin(T * 5); g.fillStyle = PALETA.vacio2; g.fillRect(X(15) - 1, ly + 10, 3, 3); g.globalAlpha = 1;
    g.fillStyle = fl === 0 ? PALETA.pergamino2 : PALETA.magia; g.fillRect(X(15), ly + 11, 1, 1);
    // cuervo: pestañea y a ratos mira para atrás
    const c = (T + p.id.length * 0.7) % 4;
    if (c < 0.15) { g.fillStyle = PALETA.noche; g.fillRect(X(27), ly + 2, 1, 1); }
    else if (c > 2.6 && c < 3.2) { g.fillStyle = PALETA.noche; g.fillRect(X(27), ly + 2, 1, 1); g.fillRect(X(28), ly + 2, 2, 1); g.fillStyle = PALETA.piedra2; g.fillRect(X(24), ly + 2, 1, 1); g.fillStyle = PALETA.vacio2; g.fillRect(X(25), ly + 2, 1, 1); }
    // brebaje que burbujea en la olla
    for (let i = 0; i < 3; i++) { const ph = (T * 0.9 + i * 0.33) % 1, x = X(4 + i) + Math.round(Math.sin(T * 4 + i) * 0.6), y = ly + 19 - Math.round(ph * 7); g.globalAlpha = 1 - ph; g.fillStyle = ph < 0.3 ? PALETA.bosque2 : PALETA.bosque1; g.fillRect(x, y, 1, 1); }
    g.globalAlpha = 1;
    // humo morado que sale de la punta del bastón
    for (let i = 0; i < 3; i++) { const ph = (T * 0.5 + i * 0.33) % 1, x = X(24) + Math.round(Math.sin(T * 2 + i * 2) * 2), y = ly + 6 - Math.round(ph * 10); g.globalAlpha = 0.7 * (1 - ph); g.fillStyle = i % 2 ? PALETA.vacio2 : PALETA.magia; g.fillRect(x, y, 1 + (ph < 0.5 ? 1 : 0), 1); }
    g.globalAlpha = 1;
    if (p.bb & 2) {   // prisa de la calaca: estela de humo morado detrás de los pies
      const dir = izq ? -1 : 1;
      for (let i = 0; i < 4; i++) { const ph = (T * 4 + i * 0.25) % 1; g.globalAlpha = 0.8 * (1 - ph); this.humoMorado(cx - dir * (8 + ph * 16), cy + 5 - i, 2 - (ph > 0.5 ? 1 : 0), i); }
      g.globalAlpha = 1;
    }
  }
}
{
  const P = Renderer.prototype, A = ModelosAnteriores.prototype;
  for (const n of Object.getOwnPropertyNames(A)) if (n !== 'constructor') P[n] = A[n];
  const cambia = (h, L) => { if (aBase(h)) for (const [n, viejo] of L) P[n] = A[viejo]; };
  cambia('rin', [['dibujaRin', 'dibujaRinBase']]);
  cambia('kaio', [['dibujaKaio', 'dibujaKaioBase']]);
  cambia('bipper', [['dibujaBipper', 'dibujaBipperBase'], ['robotSolo', 'robotSoloBase']]);
  cambia('azka', [['dibujaAzka', 'dibujaAzkaBase']]);
  cambia('pippin', [['dibujaPippin', 'dibujaPippinBase']]);
  cambia('kazaro', [['dibujaKazaro', 'dibujaKazaroBase']]);
  cambia('eliza', [['dibujaEliza', 'dibujaElizaBase']]);
  cambia('ann', [['dibujaAnn', 'annChicaBase']]);
  cambia('bambaa', [['dibujaBambaa', 'bambaaChicaBase']]);
  if (aBase('rasho')) P.nubeRasho = function (cx, y, atras) { this.nubeViva(cx, y - 4, 1, atras); };
  if (aBase('trelgon')) {
    P.raicesTrelgon = function (view) {
      const g = this.g;
      for (const p of view.players) {
        if (!(p.flags & 1)) continue;
        const cx = Math.round(this.gx(p.x)), cy = Math.round(this.gy(p.y));
    if (p.flags & 134217728) {   // Sobrecrecimiento: círculo de raíces con brotes que crecen
      const r = Math.round(130 * ESC);
      this.ring(cx, cy, r, PALETA.tinta, 1, 4);
      this.ring(cx, cy, r, PALETA.madera2, 1, 2);
      for (let i = 0; i < 12; i++) {   // brotes con hoja a lo largo del borde
        const a = (i / 12) * TAU + this.time * 0.3, h = 4 + ((Math.floor(this.time * 5) + i) % 3);
        const x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r);
        g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - h - 2, 4, h + 3); g.fillRect(x - 2, y - h - 2, 6, 3);
        g.fillStyle = PALETA.madera2; g.fillRect(x, y - h, 2, h);
        g.fillStyle = PALETA.bosque2; g.fillRect(x - 1, y - h - 1, 4, 1);
      }
    }
      }
    };
    P.jaulaTrelgon = function (f, t, cx, cy) {
      const g = this.g;
          // Raíces que brotan del suelo y atrapan
          const h = Math.round(16 * Math.min(1, t * 4) * (t > 0.75 ? (1 - t) * 4 : 1));
          for (let i = 0; i < 6; i++) {
            const x = cx - 12 + i * 5, hh = h - (i % 2) * 3;
            if (hh <= 0) continue;
            const curva = (i % 2 ? 1 : -1) * Math.round(hh / 5);
            g.fillStyle = PALETA.tinta; g.fillRect(x - 1, cy + 6 - hh, 4, hh + 1);
            g.fillStyle = i % 3 ? PALETA.madera2 : PALETA.bosque1; g.fillRect(x, cy + 6 - hh, 2, hh);
            g.fillStyle = PALETA.bosque2; g.fillRect(x + curva, cy + 5 - hh, 2, 2);
          }
          if (t < 0.5) this.ring(cx, cy + 4, 14, PALETA.bosque2, 1, 2);
    };
  }
}
