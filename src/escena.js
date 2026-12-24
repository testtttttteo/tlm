// =====================================================================
//  TREELINE — ESCENA DEL MENÚ (overhaul, 22-12). El borde del bosque al
//  anochecer: cielo con el sol bajando detrás de los pinos y un grupo de
//  héroes en la fogata (cambian cada vez que se vuelve al inicio).
//  El fondo se pinta una sola vez; en cada cuadro solo se pegan imágenes
//  chicas (fuego, luciérnagas, ojos en el bosque). Los héroes no se mueven.
// =====================================================================

const LOGO_LETRAS = {
  T: ['######', '######', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..', '..##..'],
  R: ['#####.', '######', '##..##', '##..##', '#####.', '#####.', '##.##.', '##..##', '##..##'],
  E: ['######', '######', '##....', '#####.', '#####.', '##....', '##....', '######', '######'],
  L: ['##....', '##....', '##....', '##....', '##....', '##....', '##....', '######', '######'],
  N: ['##..##', '###.##', '###.##', '######', '######', '##.###', '##.###', '##..##', '##..##'],
  I: ['....#....', '...###...', '...###...', '..#####..', '...###...', '..#####..', '.#######.', '..#####..', '.#######.', '#########', '....#....', '....#....'],   // un pino
};
function logoTreeline() {
  const pal = ['#fff4d6', '#fff4d6', '#ead7a4', '#ffd34d', '#ffd34d', '#ffb03c', '#ff8a2b', '#ff8a2b', '#e3485a'];
  const W = 68, H = 16, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'), px = [];
  let x = 1;
  for (const ch of 'TREELINE') {
    const F = LOGO_LETRAS[ch], y0 = 13 - F.length;
    F.forEach((f, y) => [...f].forEach((q, i) => { if (q === '#') px.push([x + i, y0 + y, ch === 'I' ? (y >= 10 ? PALETA.madera2 : (i < 4 || (y & 1 && i < 5)) ? PALETA.bosque2 : PALETA.bosque1) : pal[y]]); }));
    x += F[0].length + (ch === 'I' ? 0 : 1) + (ch === 'L' ? 0 : 1);
  }
  g.fillStyle = PALETA.tinta;
  for (const [a, b] of px) g.fillRect(a - 1, b - 1, 3, 4);
  for (const [a, b, k] of px) { g.fillStyle = k; g.fillRect(a, b, 1, 1); }
  return c;
}

const ESCENA_HEROES = () => [...Object.keys(CLASICOS).map(clasicoMenu), ...['rin', 'kiro', 'tenebris', 'trelgon', 'kaio', ...Object.keys(T3)].filter((k) => !aBase(k)).map((k) => t1(k === 'takichi' && tkNuevo ? 'takNinja' : k, 'q0')), partsCuerpo('base0'), menuT4('buki', () => bukiCuerpo(0)), menuT4('clare', () => clareCuerpo(0)), menuT4('miller', () => millerGrande(0)), menuT4('ton', () => tonGrande(0)), xerxiusGrande(0), argusGrande(0), menuT4('zeek', () => zeekGrande(0)), ...(aBase('bipper') ? [] : [bipperGrande(0)]), menuT4('juice', () => juiceGrande(0)), menuT4('hamsa', () => hamsaGrande(0)),
  menuT4('reuk', () => reukGrande(0)), menuT4('ikik', () => ikikGrande(0)), menuT4('nymora', () => nymoraGrande(0)), menuT4('maya', () => mayaGrande(0)), menuT4('henrik', () => henrikGrande(0)), menuT4('ronin', () => roninGrande(0)), menuT4('om', () => omGrande(0)), menuT4('hazak', () => hazakGrande(0)), menuT4('nigromante', () => karilthalGrande(0)), menuT4('arkion', () => arkionGrande(0)), menuT4('anya', () => anyaCuerpo(0))];

const Escena = {
  cv: null, g: null, W: 0, H: 0, t: 0, fondo: null, grupo: null,
  // Pino por pisos; luz = color del lado que mira al sol
  pino(g, x, base, h, osc, med, luz, s) {
    const piso = Math.max(5, Math.round(h / 6));
    for (let y = 0; y < h; y++) {
      const w = Math.max(0.5, (y / h) * h * 0.3 * (0.62 + 0.38 * ((y % piso) / piso)) + (hash(y, s, 5) - 0.5) * 1.4);
      const x0 = Math.round(x - w), x1 = Math.round(x + w), yy = base - h + y;
      g.fillStyle = osc; g.fillRect(x0, yy, x1 - x0 + 1, 1);
      if (med && w > 1.5) { g.fillStyle = med; g.fillRect(x0 + 1, yy, Math.max(1, Math.round(w * 0.9)), 1); }
      if (luz && y % piso > piso - 3) { g.fillStyle = luz; g.fillRect(x0, yy, Math.max(1, Math.round(w * 0.35)), 1); }
    }
    g.fillStyle = osc; g.fillRect(x - 1, base, 2, Math.max(2, Math.round(h * 0.06)));
  },
  arma() {
    const cv = this.cv, vw = cv.clientWidth || innerWidth, vh = cv.clientHeight || innerHeight, S = Math.max(1, Math.min(vw, vh) / 200);
    const W = this.W = Math.ceil(vw / S), H = this.H = Math.ceil(vh / S), vert = H > W;
    cv.width = W; cv.height = H; this.g = cv.getContext('2d'); this.g.imageSmoothingEnabled = false;
    const f = document.createElement('canvas'); f.width = W; f.height = H; const g = f.getContext('2d');
    const suelo = this.suelo = Math.round(vert ? H * 0.46 : H * 0.8), hz = suelo - (vert ? 26 : 34), fx = this.fx = Math.round(vert ? W * 0.5 : W * (H < 240 ? 0.73 : 0.7));
    // Cielo a franjas tramadas (Bayer 4×4)
    const cielo = ['#1a1424', '#231b36', '#2b2340', '#43264c', '#6b2a4c', '#a8433f', '#d9702e', '#ffa53c', '#ffd98a'].map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
    const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], im = g.createImageData(W, H), d = im.data;
    const sx = fx + (vert ? 24 : 34), sy = hz - 8, sr = 21;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const cerca = Math.max(0, 1 - Math.hypot((x - sx) / 1.7, y - sy) / 120) * 1.5;   // el cielo se enciende hacia el sol
      const v = Math.min(cielo.length - 1.01, Math.pow(Math.min(1, y / hz), 1.7) * 5.4 + cerca), i0 = Math.floor(v), q = v - i0 > (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? i0 + 1 : i0;
      let c = cielo[q];
      if (Math.hypot(x - sx, y - sy) < sr) c = (y - sy) % 5 === 3 && y > sy ? cielo[6] : y < sy - 6 ? [255, 244, 214] : cielo[8];
      const k = (y * W + x) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    this.estrellas = [];
    for (let i = 0; i < W * H / 420; i++) { const x = Math.floor(hash(i, 1, 81) * W), y = Math.floor(hash(i, 2, 81) * hz * 0.6); g.fillStyle = hash(i, 3, 81) > 0.7 ? '#fff4d6' : '#8a87a0'; g.fillRect(x, y, 1, 1); if (i % 9 === 0) this.estrellas.push([x, y, i]); }
    // Nubes largas y bajas
    for (let i = 0; i < 6; i++) { const y = Math.round(hz * (0.42 + i * 0.08)), x = Math.round(hash(i, 5, 82) * W), w = 30 + hash(i, 6, 82) * 60; g.fillStyle = ['#6b2a4c', '#a8433f', '#a8433f', '#d9702e', '#d9702e', '#e3485a'][i]; g.fillRect(Math.round(x - w / 2), y, Math.round(w), 2); g.fillRect(Math.round(x - w / 3), y - 1, Math.round(w * 0.5), 1); g.fillRect(Math.round(x - w / 5), y + 2, Math.round(w * 0.55), 1); }
    // Cerros y filas de pinos: cada una más cerca y más oscura
    for (let x = 0; x < W; x++) { const h = 12 + vnoise(x, 1, 34, 83) * 24; g.fillStyle = '#6b2a4c'; g.fillRect(x, Math.round(hz - h + 14), 1, 60); }
    const fila = (n, base, hmin, hvar, o, m, l, s) => { for (let i = 0; i < n; i++) { const x = Math.round((i + hash(i, s, 84) * 0.8) * W / n); this.pino(g, x, Math.round(base + hash(i, s, 85) * 4), Math.round(hmin + hash(i, s, 86) * hvar), o, m, l, i + s * 50); } };
    fila(Math.round(W / 7), hz + 10, 16, 14, '#43264c', null, null, 1);
    g.fillStyle = '#43264c'; g.fillRect(0, hz + 8, W, H);
    fila(Math.round(W / 11), hz + 20, 28, 22, '#2b2340', null, '#6b2a4c', 2);
    g.fillStyle = '#231b36'; g.fillRect(0, hz + 18, W, H);
    // Suelo del claro
    const im2 = g.getImageData(0, suelo - 12, W, H - suelo + 12), e = im2.data, h2 = im2.height, bosq = [[26, 20, 36], [31, 61, 42], [63, 122, 58], [127, 191, 79], [138, 90, 18], [217, 154, 30]];
    for (let y = 0; y < h2; y++) for (let x = 0; x < W; x++) {
      const borde = 5 + vnoise(x, 3, 9, 87) * 6; if (y < borde) continue;
      const dl = Math.hypot((x - fx) / 2.1, y - 14), tr = (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16, luz = Math.max(0, 1 - dl / 62) * 3.4 + (vnoise(x, y, 7, 88) - 0.5) * 0.8;
      let q = Math.floor(luz) + (luz - Math.floor(luz) > tr ? 1 : 0); q = Math.max(0, Math.min(3, q));
      if (dl < 13 && hash(x, y, 89) > 0.25) q = dl < 8 ? 5 : 4;   // tierra junto al fuego
      if (q === 0 && y - borde > 3 && hash(x, y, 90) > 0.86) q = 1;
      const k = (y * W + x) * 4; e[k] = bosq[q][0]; e[k + 1] = bosq[q][1]; e[k + 2] = bosq[q][2]; e[k + 3] = 255;
    }
    g.putImageData(im2, 0, suelo - 12);
    // Pinos grandes que enmarcan (dejan libre el fuego)
    const marco = vert ? [[-4, 120], [16, 84], [W - 12, 92], [W + 6, 130]] : [[-6, 150], [22, 112], [52, 86], [W - 22, 104], [W + 4, 146]];
    marco.forEach(([x, h], i) => this.pino(g, x, suelo + 2 + (i % 2) * 5, h, '#1a1424', '#1f3d2a', x < fx ? '#3f7a3a' : '#1f3d2a', 300 + i));
    this.ojos = [vert ? [10, suelo - 24] : [34, suelo - 20], [W - 16, suelo - 30]];
    this.fondo = f;
    // Resplandor del fuego en dos tamaños (trama, sin degradado)
    this.brillo = [34, 37].map(r => { const c = document.createElement('canvas'); c.width = c.height = r * 2; const q = c.getContext('2d'); for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) { const v = 1 - Math.hypot(x - r, (y - r) * 1.2) / r; if (v > 0 && v * 0.55 > (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16) { q.fillStyle = v > 0.6 ? 'rgba(255,211,77,.5)' : 'rgba(255,138,43,.35)'; q.fillRect(x, y, 1, 1); } } return c; });
    this.troncos = spriteSimple(['..............', '.WW........WW.', '.WmWW....WWmW.', '..wmmWWWWmmw..', '...wwmmmmww...', '..2.wwwwww.2..', '.232.2..2.232.'], {});
  },
  junta() {   // otro grupo en la fogata
    const T = ESCENA_HEROES(), g = [];
    while (g.length < 6) { const k = Math.floor(Math.random() * T.length); if (!g.includes(k)) g.push(k); }
    this.grupo = g.map(k => T[k]);
  },
  cuadro(dt) {
    if (!this.fondo || !this.grupo) return;
    this.t += dt;
    const g = this.g, T = this.t, fx = this.fx, s = this.suelo;
    g.drawImage(this.fondo, 0, 0);
    for (const [x, y, i] of this.estrellas) if (Math.sin(T * 1.3 + i) > 0.7) { g.fillStyle = '#fff4d6'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
    this.ojos.forEach(([x, y], i) => { const f = (T + i * 5.3) % 11; if (f < 4 && f % 1.9 > 0.14) { g.fillStyle = '#ffd34d'; g.fillRect(x, y, 1, 1); g.fillRect(x + 4, y, 1, 1); } });
    // Medio círculo alrededor del fuego: los de atrás primero
    const vert = this.H > this.W, sep = vert ? 0.86 : this.H < 240 ? 0.9 : 1, L = [[-26, 1], [26, 0], [-52, 8], [53, 7], [-76, 18], [77, 17]];
    this.grupo.forEach((im, i) => {
      const [dx, dy] = L[i], izq = dx > 0, sp = izq ? im.izq : im.der, x = Math.round(fx + dx * sep - sp.width / 2), y = s + dy + 4;
      g.fillStyle = 'rgba(26,20,36,.6)'; g.fillRect(x + 3, y - 1, sp.width - 6, 2);
      g.drawImage(sp, x, y - sp.height);
    });
    const fr = Math.floor(T * 9), b = this.brillo[fr >> 1 & 1];
    g.drawImage(b, fx - b.width / 2, s + 4 - b.height / 2);
    g.drawImage(this.troncos, fx - 7, s + 7);
    // Fuego: columnas que cambian de alto cada cuadro
    for (let i = -5; i <= 5; i++) {
      const h = Math.max(1, Math.round((16 - Math.abs(i) * 2.6) * (0.65 + 0.5 * hash(i + 9, fr, 91))));
      g.fillStyle = PALETA.carmesi2; g.fillRect(fx + i, s + 10 - h, 1, h);
      g.fillStyle = PALETA.antorcha; g.fillRect(fx + i, s + 11 - Math.round(h * 0.75), 1, Math.round(h * 0.75));
      if (Math.abs(i) < 4) { g.fillStyle = PALETA.oro2; g.fillRect(fx + i, s + 11 - Math.round(h * 0.45), 1, Math.round(h * 0.45)); }
      if (Math.abs(i) < 2) { g.fillStyle = PALETA.pergamino2; g.fillRect(fx + i, s + 9 - Math.round(h * 0.15), 1, 2); }
    }
    for (let i = 0; i < 9; i++) { const k = (T * 0.35 + i * 0.111) % 1; g.fillStyle = k < 0.5 ? PALETA.oro2 : PALETA.antorcha; if (k < 0.85) g.fillRect(Math.round(fx + Math.sin(k * 7 + i * 2) * (3 + k * 9)), Math.round(s - k * 62), 1, 1); }   // chispas
    for (let i = 0; i < 14; i++) {   // luciérnagas
      if (Math.sin(T * 1.7 + i * 2.1) < 0.1) continue;
      const x = Math.round((hash(i, 1, 92) * this.W + Math.sin(T * 0.4 + i) * 16 + this.W) % this.W), y = Math.round(s - 18 + hash(i, 2, 92) * (vert ? 60 : 44) + Math.sin(T * 0.7 + i * 3) * 6);
      g.fillStyle = PALETA.bosque2; g.fillRect(x, y, 1, 1); if (i % 3 === 0) { g.fillStyle = PALETA.oro2; g.fillRect(x, y - 1, 1, 1); }
    }
  },
};
(function iniciarEscena() {
  const cv = document.getElementById('esc'), home = document.getElementById('scr-home'); if (!cv) return;
  Escena.cv = cv;
  const lg = document.getElementById('logo'); if (lg) { const c = logoTreeline(); lg.width = c.width; lg.height = c.height; lg.getContext('2d').drawImage(c, 0, 0); }
  let antes = 0, visto = false;
  const arma = () => { try { Escena.arma(); } catch (e) { console.warn('escena', e); } };
  addEventListener('resize', () => { Escena.fondo = null; });
  const paso = (now) => {
    requestAnimationFrame(paso);
    if (home.classList.contains('hidden')) { visto = false; return; }
    if (!visto) { visto = true; Escena.junta(); }
    if (now - antes < 40) return;   // 25 cuadros por segundo bastan
    if (!Escena.fondo) arma();
    Escena.cuadro(Math.min(0.1, (now - antes) / 1000)); antes = now;
  };
  requestAnimationFrame(paso);
})();
