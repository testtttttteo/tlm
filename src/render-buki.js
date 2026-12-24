// =====================================================================
//  LOLA — DIBUJO DE BUKI (Seba 13-12, r2). Tanuki chibi y tierno con
//  sombrero de arroz, capa de paja, mejillas sonrosadas y cola que se
//  mueve. Pestañea, sopla la cerbatana y abanica con una hoja grande.
//  Todo se guarda como imagen; hojas, manzanas y árbol con brillo.
// =====================================================================

const BUKI_CUERPO = [   // 18×23 + pies (r2: un tercio más chico y tierno · r3: gorro más grande y con trama, cinta verde y botón; nariz sin boca)
  '........kk........',
  '.......kyOk.......',
  '.....kkpOopkk.....',
  '...kkpOopppOpkk...',
  '..kpOoppOoppOopk..',
  '.kpOppoOppOoppOpk.',
  'kpOoppOppOoppOppOk',
  'kOOkkgggggggggkOOk',
  '..kkkkkkkkkkkkkk..',
  '...kWWWWWWWWWWk...',
  '..kWwwwWWWWwwwWk..',
  '..kWwkkwWWwkkwWk..',
  '..kWwqkwPPwqkwWk..',
  '..kWeWPPPPPPWeWk..',
  '...kWPPPkkPPPWk...',
  '....kPPPPPPPPk....',
  '....kkppggppkk....',
  '...kpOppGGppOpk...',
  '..kpOpkPPPkpOpk...',
  '..kWkPPPPPPPkWk...',
  '..kWkPPPPPPPkOOk..',
  '...kWkPPPPPkOyOk..',
  '....kWWkkWWkkOk...',
];
const BUKI_PARPADEO = BUKI_CUERPO.map((r, i) => i === 11 ? '..kWwwwwWWwwwwWk..' : i === 12 ? '..kWkkkwPPwkkkWk..' : r);   // ojitos cerrados ^ ^
const BUKI_PIES = [   // quieto · paso · paso (solo se mueven los pies)
  ['....kwwk.kwwk.....', '....kkkk.kkkk.....'],
  ['...kwwk...kwwk....', '...kkkk...kkkk....'],
  ['.....kwwkwwk......', '.....kkkkkkk......'],
];
const BUKI_COLA = [   // cola rayada esponjosa: 3 posiciones para que se mueva
  ['..kkk..', '.kmwmk.', 'kwmwmwk', 'kmwmwmk', 'kwmwmwk', '.kmwmk.', '..kkk..'],
  ['...kkk.', '..kmwmk', '.kwmwmk', 'kmwmwmk', 'kwmwmk.', '.kmwk..', '..kk...'],
  ['.kk....', 'kmwk...', 'kwmwmk.', 'kmwmwmk', '.kwmwmk', '..kmwmk', '...kkk.'],
];
function bukiCuerpo(fr, parp) { return grandeDe('buki3' + fr + (parp ? 'p' : ''), 18, 25, [...(parp ? BUKI_PARPADEO : BUKI_CUERPO), ...BUKI_PIES[fr]]); }
function bukiCola(i) { return grandeDe('bukiCola' + i, 7, 7, BUKI_COLA[i]); }
Object.assign(CAPAS, { cuerpoBuki: L(Object.fromEntries([...BUKI_CUERPO, ...BUKI_PIES[0]].slice(0, 24).map((r, i) => [i, ('.' + r + '.').slice(0, 20)]))) });
Object.assign(APARIENCIA, { buki: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoBuki'], ['cuerpoBuki']], cabeza: [[], []] } });
Object.assign(FONDOS, { buki: ['W', 'O'] });
Object.assign(GLIFOS, {
  vientoBuki: ['...lll...', '.ll...l..', 'l..GGG..l', 'l.G...G.l', 'l.G.l.G.l', 'l..G..G.l', '.l...G.l.', '..lll.l..', '.....l...'],
  arbolBuki:  ['..GGGGG..', '.GlGGeGG.', 'GGGeGGlGG', 'GlGGGGGeG', '.GGeGlGG.', '..GGGGG..', '....W....', '....W....', '...www...'],
  suenoBuki:  ['......kk.', '.....kuk.', '....kJk..', '...kJk...', '..kJk....', '.kwk.....', 'kwk......', 'kk..DDD..', '.....D.DD'],
  hojasBuki:  ['....ll...', '...lGGl..', '..lGlGGl.', '.lGGlGGl.', '.lGGGlGl.', '..lGGGl..', '...lGl...', '....w....', '...w.....'],
});
const BUKI_HOJA = ['...ll.', '..lGGl', '.lGlGl', 'lGlGl.', 'lGGl..', '.w....'];   // Seba (r2): 10% más grande
const BUKI_MANZANA = ['....wl..', '..kkwGk.', '.kReRRRk', 'kReRRRRk', 'kRRRRRRk', 'kRRRRRrk', '.krRRrk.', '..kkkk..'];   // Seba (r4): 10% más grande otra vez
const BUKI_HOJA_RONDA = ['....kk..', '..kkllk.', '.kllwlGk', 'kllwllGk', 'klwllGk.', 'klllGk..', '.kGGk...', 'kk......'];   // Seba (r5): hoja de la ronda, con borde oscuro para que se vea en el pasto
const BUKI_HOJA_VIENTO = ['.l.', 'lGl', '.w.'];
const BUKI_HOJA_GRANDE = [   // hoja de abanico
  '.....ll....', '....lGGl...', '...lGlGGl..', '..lGGlGGGl.', '.lGGGlGGGl.', '.lGGGlGGGGl', 'lGGGGlGGGl.', 'lGGGlGGGl..', '.lGlGGGl...', '..lwGGl....', '...w.l.....', '..w........', '.w.........',
];
const BUKI_NUBE = ['..kkk.kk..', '.kqqqkqqk.', 'kqqPqqqqqk', 'kqqqqqPqqk', '.kkkkkkkk.'];   // nubecita de sueño
const BUKI_IMG = new Map();
function bukiImg(rows) { let c = BUKI_IMG.get(rows); if (!c) { c = spriteSimple(rows); BUKI_IMG.set(rows, c); } return c; }   // cada dibujo se arma una vez

class BukiRender {
  dibujaBuki(p, cx, cy, izq, moviendo, sw, sube) {   // imágenes guardadas; el cuerpo no se mueve: solo pies, cola, ojos y la hoja/cerbatana
    const g = this.g, T = this.time, b = p.buk || 0, fr = moviendo ? 1 + (Math.floor(T * 6) % 2) : 0;
    const lx = Math.round(cx) - 9, ly = Math.round(cy) + 8 - 25 - sube, X = (x) => lx + (izq ? 17 - x : x);
    // cola detrás: se mueve de lado a lado (más rápido al caminar)
    const ci = [0, 1, 0, 2][Math.floor(T * (moviendo ? 8 : 3.5) + (p.id ? p.id.length : 0)) % 4], cola = bukiCola(ci);
    g.drawImage(izq ? cola.izq : cola.der, izq ? lx + 15 : lx - 4, ly + 16);
    const parp = (T + (p.x || 0) * 0.013) % 3.6 < 0.14;   // pestañea de vez en cuando
    this.cuerpoT4(p, 'buki', () => bukiCuerpo(fr, parp)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    const sopla = sw && sw.tipo === 'soplaBuki' && sw.t > 0 ? sw : null;
    if (sopla) {   // sopla la cerbatana: tubito de bambú desde el hocico y una nubecita
      const a = sopla.a || 0, k = 1 - sopla.t / (sopla.T || 0.25), mx = X(11), my = ly + 14, ex = Math.round(mx + Math.cos(a) * 9), ey = Math.round(my + Math.sin(a) * 9);
      this.linea(mx, my, ex, ey, PALETA.tinta, 0, 0, 4); this.linea(mx, my, ex, ey, PALETA.oro1, 0, 0, 2); this.linea(mx, my - 1, ex, ey - 1, PALETA.pergamino1, 0, 0, 1);
      g.globalAlpha = 1 - k; g.fillStyle = PALETA.pergamino2; const px = Math.round(ex + Math.cos(a) * (2 + k * 5)), py = Math.round(ey + Math.sin(a) * (2 + k * 5)); g.fillRect(px - 1, py - 1, 3, 3); g.fillRect(px + 2, py - 2, 1, 1); g.globalAlpha = 1;
    }
    if (b & 32) {   // abanica con una hoja grande por encima (2 s)
      const s = bukiImg(BUKI_HOJA_GRANDE), ang = 0.7 + Math.sin(T * 14) * 0.6, hx = X(15), hy = ly + 17;   // desde la mano, hacia adelante (no tapa la barra de vida)
      g.save(); g.translate(hx, hy); g.rotate(izq ? -ang : ang); if (izq) g.scale(-1, 1); g.drawImage(s, -2, -s.height + 2); g.restore();
      g.fillStyle = PALETA.pergamino2; for (let i = 0; i < 3; i++) { const k = (T * 3 + i / 3) % 1, a = (izq ? Math.PI : 0) + (i - 1) * 0.5; g.globalAlpha = 1 - k; g.fillRect(Math.round(hx + Math.cos(a) * (8 + k * 18)), Math.round(hy - 6 + Math.sin(a) * (6 + k * 12)), 2, 1); } g.globalAlpha = 1;   // ráfagas
    }
    if (b & 16) for (let i = 0; i < 3; i++) {   // con la velocidad del remolino: hojitas que lo siguen
      const k = (T * 2 + i / 3) % 1, x = Math.round(cx - (izq ? -1 : 1) * (7 + k * 12)), y = Math.round(cy - 3 - i * 4 + Math.sin(T * 9 + i) * 2);
      g.globalAlpha = 1 - k; g.drawImage(bukiImg(BUKI_HOJA_VIENTO), x - 1, y - 1); g.globalAlpha = 1;
    }
  }
  nacioBuki(id) { const m = this._nacBuki || (this._nacBuki = new Map()); if (!m.has(id)) { if (m.size > 200) m.clear(); m.set(id, this.time); } return this.time - m.get(id); }
  brilloBuki(cx, cy, r, col) {   // brillo suave en dos capas (imágenes guardadas) que late
    const T = this.time, k = 0.5 + 0.5 * Math.sin(T * 5 + cx * 0.1);
    this.g.globalAlpha = 0.22 + 0.18 * k; this.discDither(cx, cy, r + 3, col, 2, 0); this.g.globalAlpha = 0.45 + 0.25 * k; this.discDither(cx, cy, r, col, 1, 0); this.g.globalAlpha = 1;
  }
  zonaBuki(z, cx, cy) {
    const g = this.g, T = this.time;
    switch (z.kind) {
      case 'hojaBuki': {   // hoja curativa con brillo verde
        this.brilloBuki(cx, cy - 2, 7, PALETA.bosque2);
        const s = bukiImg(BUKI_HOJA), bob = Math.round(Math.sin(T * 3 + z.id) * 1);
        g.drawImage(s, cx - (s.width >> 1), cy - (s.height >> 1) - 2 + bob);
        if (Math.floor(T * 3 + z.id) % 5 === 0) { g.fillStyle = PALETA.pergamino2; g.fillRect(cx + 2, cy - 6 + bob, 1, 1); }   // destellito
        return true;
      }
      case 'manzanaBuki': {   // manzana con brillo dorado
        if (z.prog > 0.75 && Math.floor(T * 8) % 2) return true;   // titila antes de desaparecer
        this.brilloBuki(cx, cy - 4, 7, PALETA.oro2);
        const s = bukiImg(BUKI_MANZANA), bob = Math.round(Math.sin(T * 4 + z.id) * 1);
        g.drawImage(s, cx - (s.width >> 1), cy - s.height + 1 + bob);
        if (Math.floor(T * 2.5 + z.id) % 4 === 0) { g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 2, cy - s.height + 3 + bob, 1, 1); g.fillRect(cx + 4, cy - s.height + bob, 1, 1); }
        return true;
      }
      case 'arbolBuki': {   // tronco y raíces en el piso, con un halo que late (la copa va encima de los héroes)
        this.brilloBuki(cx, cy, 16, PALETA.bosque2);
        g.globalAlpha = 0.35; this.discDither(cx, cy + 2, 12, PALETA.tinta, 1, 0); g.globalAlpha = 1;
        g.fillStyle = PALETA.tinta; g.fillRect(cx - 3, cy - 14, 7, 16); g.fillRect(cx - 6, cy, 13, 3);
        g.fillStyle = PALETA.madera1; g.fillRect(cx - 2, cy - 14, 5, 15); g.fillRect(cx - 5, cy + 1, 11, 1);
        g.fillStyle = PALETA.madera2; g.fillRect(cx - 1, cy - 14, 1, 15);
        return true;
      }
      case 'giroBuki': {   // Seba (r5): ronda de hojas que gira alrededor de Buki (z.a ángulo inicial, z.w hojas que quedan)
        const h = HABILIDADES.vientoBuki, R = Math.round(h.radio * ESC), oy = cy - 4, el = Math.min(h.dur, this.nacioBuki(z.id)), mask = Math.round(z.w || 0);
        const ang0 = (z.a || 0) + h.giro * el, s = bukiImg(BUKI_HOJA_RONDA);
        g.globalAlpha = 0.18; this.ring(cx, oy, R, PALETA.bosque2, 1, 1); g.globalAlpha = 1;
        for (let i = 0; i < h.hojas; i++) {
          if (!(mask & (1 << i))) continue;
          const an = ang0 + i * TAU / h.hojas, x = Math.round(cx + Math.cos(an) * R), y = Math.round(oy + Math.sin(an) * R);
          for (let j = 1; j <= 3; j++) { const b = an - j * 0.13; g.globalAlpha = 0.5 - j * 0.14; g.fillStyle = j === 1 ? PALETA.bosque2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * R), Math.round(oy + Math.sin(b) * R), 2, 2); }   // estela
          g.globalAlpha = 0.35; this.bolaPixel(x, y, 7, PALETA.pergamino2); g.globalAlpha = 0.5; this.bolaPixel(x, y, 5, PALETA.bosque2); g.globalAlpha = 1;
          g.save(); g.translate(x, y); g.rotate(an + T * 6); g.drawImage(s, -4, -4); g.restore();
        }
        return true;
      }
      case 'venenoBuki': {   // burbujitas verdes que suben del dormido
        for (let i = 0; i < 3; i++) { const k = (T * 1.2 + i / 3) % 1; g.globalAlpha = 1 - k; g.fillStyle = i % 2 ? PALETA.espectro2 : PALETA.magia; g.fillRect(Math.round(cx - 5 + i * 5), Math.round(cy - 10 - k * 16), 2, 2); }
        g.globalAlpha = 1;
        return true;
      }
    }
    return false;
  }
  drawArbolesBuki(view) {   // copa del árbol frutal sobre los héroes: halo verde que late y lucecitas que flotan (más transparente para tu equipo)
    const g = this.g, T = this.time;
    for (const z of view.zones || []) {
      if (z.kind !== 'arbolBuki') continue;
      const cx = this.gx(z.x), cy = this.gy(z.y), crece = Math.min(1, this.nacioBuki(z.id) / 0.4 + 0.3);   // r5: el árbol dura toda la partida (prog no sirve)
      const c = this.copaBuki(), W = Math.round(c.width * crece), H = Math.round(c.height * crece), top = cy - 12 - H;
      const al = this.esAliado(z.owner);
      g.globalAlpha = (al ? 0.25 : 0.35) + 0.1 * Math.sin(T * 3); this.discDither(cx, top + (H >> 1), (W >> 1) + 4, PALETA.bosque2, 2, 0);
      g.globalAlpha = al ? 0.6 : 0.92;
      g.drawImage(c, cx - (W >> 1), top, W, H);
      g.globalAlpha = 1;
      for (let i = 0; i < 6; i++) {   // lucecitas doradas que suben desde la copa
        const k = (T * 0.6 + i / 6) % 1, x = Math.round(cx + (hash(i, z.id, 3) - 0.5) * W * 0.9), y = Math.round(top + H * 0.7 - k * (H * 0.9));
        g.globalAlpha = Math.sin(k * Math.PI); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(x, y, 1, 1); if (i % 3 === 0) g.fillRect(x - 1, y, 3, 1);
      }
      g.globalAlpha = 1;
    }
  }
  copaBuki() {   // copa redonda con manzanas (una sola imagen)
    if (this._copaBuki) return this._copaBuki;
    const W = 46, H = 38, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = (x + 0.5 - W / 2) / (W / 2), dy = (y + 0.5 - H / 2) / (H / 2), d = Math.hypot(dx, dy) + (hash(x, y, 71) - 0.5) * 0.12;
      if (d > 1) continue;
      const col = d > 0.9 ? PALETA.tinta : (dx + dy < -0.5 && hash(x, y, 7) > 0.4) ? PALETA.bosque2 : (dx + dy > 0.6) ? PALETA.bosque0 : hash(x, y, 9) > 0.8 ? PALETA.bosque0 : PALETA.bosque1;
      g.fillStyle = col; g.fillRect(x, y, 1, 1);
    }
    const m = bukiImg(BUKI_MANZANA);
    for (const [x, y] of [[9, 9], [27, 6], [19, 17], [32, 21], [8, 22], [23, 27]]) g.drawImage(m, x, y);
    return (this._copaBuki = c);
  }
  estadoBuki() {}   // (r4) los estados de Buki van en la pila sobre la cabeza (pilaBuki)
  pilaBuki(p, cx, y) {   // Seba (r4): dardos de la ulti (como las flechas de Lire), manzanas con contador y nube de sueño, sobre la barra de vida
    const g = this.g, T = this.time, b = p.buk || 0;
    if (!(b & 0x3cf)) return y;
    y -= 10;   // por encima del nombre
    const n = (b >> 2) & 3;
    if (n > 0) {   // dardos de sueño cargados: halo violeta que late detrás de cada uno
      const br = 0.7 + 0.2 * Math.sin(T * 6);
      for (let i = 0; i < n; i++) { const x = cx - (n - 1) * 4 + i * 8, yy = y + 1 + Math.round(Math.sin(T * 4 + i) * 0.6);
        g.globalAlpha = br; g.fillStyle = PALETA.espectro2; g.fillRect(x - 3, yy - 2, 7, 13); g.fillRect(x - 2, yy - 3, 5, 15);
        g.globalAlpha = br * 0.5; g.fillStyle = PALETA.magia; g.fillRect(x - 4, yy, 9, 9); g.globalAlpha = 1;
        g.fillStyle = PALETA.tinta; g.fillRect(x - 1, yy - 1, 3, 11); g.fillRect(x - 2, yy + 6, 5, 4);
        g.fillStyle = PALETA.pergamino2; g.fillRect(x, yy, 1, 2);
        g.fillStyle = PALETA.bosque2; g.fillRect(x, yy + 2, 1, 5);
        g.fillStyle = PALETA.magia; g.fillRect(x - 1, yy + 7, 1, 2); g.fillRect(x + 1, yy + 7, 1, 2); g.fillStyle = PALETA.espectro2; g.fillRect(x, yy + 7, 1, 2); }
      y -= 13;
    }
    const m = (b >> 6) & 15 || ((b & 2) ? 1 : 0);
    if (m > 0) {   // manzanas tomadas, con cuántas lleva
      const s = bukiImg(BUKI_MANZANA), tx = texto(String(m), PALETA.oro2), tw = tx.width * 2, th = tx.height * 2, w = s.width + 3 + tw, x0 = cx - (w >> 1), yy = y - 3;   // Seba (r5): número al doble, más visible
      g.globalAlpha = 0.55; g.fillStyle = PALETA.tinta; g.fillRect(x0 - 2, yy - 1, w + 4, th + 2); g.globalAlpha = 1;
      this.brilloBuki(x0 + 4, yy + (th >> 1), 4, PALETA.oro2);
      g.drawImage(s, x0, yy + ((th - s.height) >> 1)); g.drawImage(tx, x0 + s.width + 3, yy, tw, th);
      y -= th + 4;
    }
    if (b & 1) {   // dormido: nubecita con «z»
      const nb = bukiImg(BUKI_NUBE), bob = Math.round(Math.sin(T * 2) * 1);
      g.drawImage(nb, cx - (nb.width >> 1), y + 3 + bob);
      for (let i = 0; i < 3; i++) {
        const k = (T * 0.7 + i / 3) % 1, t = texto(i === 1 ? 'Z' : 'z', i === 1 ? PALETA.espectro2 : PALETA.pergamino2);
        g.globalAlpha = Math.min(1, 2 - 2 * k); g.drawImage(t, Math.round(cx + 4 + k * 8 + Math.sin(T * 3 + i) * 2), Math.round(y + 1 - k * 10)); g.globalAlpha = 1;
      }
      y -= 10;
    }
    return y;
  }
  fxBuki(f, t, cx, cy) {
    const g = this.g;
    switch (f.k) {
      case 'vientoBukiSale': { g.globalAlpha = Math.max(0, 1 - t); this.ring(cx, cy - 4, Math.round(f.r * ESC * (0.3 + t * 0.7)), PALETA.bosque2, 0.6, 2); g.globalAlpha = 1; return true; }
      case 'arbolBukiSale': { g.globalAlpha = 1 - t; this.ring(cx, cy, 8 + Math.round(t * 24), PALETA.bosque2, 1, 2); this.ring(cx, cy, 4 + Math.round(t * 14), PALETA.oro2, 0.6, 1); g.globalAlpha = 1; return true; }
      case 'hojaGiroBukiAliado': { g.globalAlpha = 1 - t; this.ring(cx, cy - 4, 3 + Math.round(t * 12), PALETA.bosque2, 1, 1); const tx = texto('+', PALETA.bosque2); g.drawImage(tx, cx - 2, cy - 14 - Math.round(t * 8)); g.globalAlpha = 1; return true; }
      case 'hojaGiroBukiEnemigo': { g.globalAlpha = 1 - t; g.fillStyle = PALETA.bosque2; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.4; g.fillRect(Math.round(cx + Math.cos(a) * t * 12), Math.round(cy - 4 + Math.sin(a) * t * 9), 2, 2); } g.globalAlpha = 1; return true; }
      case 'tomaHojaBuki': { g.globalAlpha = 1 - t; this.ring(cx, cy - 4, 4 + Math.round(t * 12), PALETA.bosque2, 1, 1); const tx = texto('+', PALETA.bosque2); g.drawImage(tx, cx - 2, cy - 14 - Math.round(t * 8)); g.globalAlpha = 1; return true; }
      case 'tomaManzanaBuki': { g.globalAlpha = 1 - t; this.ring(cx, cy - 4, 4 + Math.round(t * 14), PALETA.oro2, 1, 1); const tx = texto('+', PALETA.oro2); g.drawImage(tx, cx - 2, cy - 16 - Math.round(t * 8)); g.globalAlpha = 1; return true; }
      case 'rompeManzanaBuki': { g.globalAlpha = 1 - t; g.fillStyle = PALETA.carmesi1; for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.fillRect(Math.round(cx + Math.cos(a) * t * 12), Math.round(cy - 3 + Math.sin(a) * t * 9), 2, 2); } g.globalAlpha = 1; return true; }
      case 'duermeBuki': {   // se duerme: anillo verde-violeta y la nubecita aparece
        g.globalAlpha = 1 - t; this.ring(cx, cy - 8, 6 + Math.round(t * 16), PALETA.espectro2, 1, 2); this.ring(cx, cy - 8, 4 + Math.round(t * 10), PALETA.magia, 0.6, 1); g.globalAlpha = 1; return true;
      }
      case 'suenoBukiCarga': {   // carga los dardos: remolino verde-violeta que se cierra sobre Buki
        g.globalAlpha = 1 - t; const R = Math.round(22 * (1 - t)) + 4;
        for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 6; g.fillStyle = i % 2 ? PALETA.espectro2 : PALETA.magia; g.fillRect(Math.round(cx + Math.cos(a) * R), Math.round(cy - 10 + Math.sin(a) * R * 0.7), 2, 2); }
        this.ring(cx, cy - 8, R, PALETA.espectro2, 0.5, 1); g.globalAlpha = 1; return true;
      }
      case 'despiertaBuki': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, 6 + Math.round(t * 16), PALETA.carmesi2, 1, 2); const tx = texto('!', PALETA.carmesi2); g.drawImage(tx, cx - 2, cy - 40 - Math.round(t * 6)); g.globalAlpha = 1; return true; }
    }
    return false;
  }
}
for (const k of Object.getOwnPropertyNames(BukiRender.prototype)) if (k !== 'constructor') Renderer.prototype[k] = BukiRender.prototype[k];
