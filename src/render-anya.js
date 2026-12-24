// =====================================================================
//  LOLA — DIBUJO DE ANYA (Seba 14-12). Maga del hielo con capucha azul
//  marino de borde blanco, pelo plateado y abrigo largo. Su Mini Yeti es
//  blanco, con cuernitos y bufanda azul. Todo se guarda como imagen.
// =====================================================================

const ANYA_CUERPO = [   // Seba (r3): misma base, más definición — capa larga que cae atrás con borde de piel, pestaña y brillo en el ojo, pliegues en el abrigo. 24×26 + pies
  '...........kkkk.........',
  '.........kkFFFFk........',
  '........kFFHFFFFk.......',
  '.......kFFFFFFFFFk......',
  '.......kFFqqqqqqFk......',
  '......kFFq4444qqFk......',
  '......kFq44q4PPPqk......',
  '......kFq4q4PPkPPk......',
  '......kFq44PPPkHqk......',
  '.....k4Fq44PPPPPk.......',
  '.....k44q44kPPPk........',
  '....k444kqqkkkqk........',
  '..kFk44FkqqHqqFk........',
  '..kFk4FFkFqcqFFFk.......',
  '.kEFk4FkFFFqFFFqPk......',
  '.kEFk4FkFFFFFFkqPPk.....',
  'kEEFk4FkqFFFFFFFkk......',
  'kEEFk4FkqFoyOoFFk.......',
  'kEEFkFFkqFEFFFFFk.......',
  'kEEFkFFkqFEEFFHFFk......',
  'kEFkFFkkqFEEEFFFFk......',
  'kEFkFFk.qFEEEEFFHFk.....',
  'kEFkFk..qFEnnEFHFFk.....',
  'kEFkk...kqqnnkqqqqk.....',
  '.kEEEEEEqknnk.knnk......',
  '.kEEEEEEqknnk.knnk......',
];
const ANYA_PARPADEO = [
  '...........kkkk.........',
  '.........kkFFFFk........',
  '........kFFHFFFFk.......',
  '.......kFFFFFFFFFk......',
  '.......kFFqqqqqqFk......',
  '......kFFq4444qqFk......',
  '......kFq44q4PPPqk......',
  '......kFq4q4PPkPPk......',
  '......kFq44PPPkkPk......',
  '.....k4Fq44PPPPPk.......',
  '.....k44q44kPPPk........',
  '....k444kqqkkkqk........',
  '..kFk44FkqqHqqFk........',
  '..kFk4FFkFqcqFFFk.......',
  '.kEFk4FkFFFqFFFqPk......',
  '.kEFk4FkFFFFFFkqPPk.....',
  'kEEFk4FkqFFFFFFFkk......',
  'kEEFk4FkqFoyOoFFk.......',
  'kEEFkFFkqFEFFFFFk.......',
  'kEEFkFFkqFEEFFHFFk......',
  'kEFkFFkkqFEEEFFFFk......',
  'kEFkFFk.qFEEEEFFHFk.....',
  'kEFkFk..qFEnnEFHFFk.....',
  'kEFkk...kqqnnkqqqqk.....',
  '.kEEEEEEqknnk.knnk......',
  '.kEEEEEEqknnk.knnk......',
];
const ANYA_CANAL = [
  '...........kkkk.........',
  '.........kkFFFFk........',
  '........kFFHFFFFk.......',
  '.......kFFFFFFFFFk......',
  '.......kFFqqqqqqFk......',
  '......kFFq4444qqFk......',
  '......kFq44q4PPPqk......',
  '......kFq4q4PPkPPk......',
  '......kFq44PPPkHqk......',
  '.....k4Fq44PPPPPk.......',
  '.....k44q44kPPPk........',
  '....k444kqqkkkqk........',
  '..kFk44FkqqHqqFk........',
  '..kFk4FFkFqcqFFFk.......',
  '.kEFk4FkFFFqFFFk.k......',
  '.kEFk4FkFFFFFFFk........',
  'kEEFk4FkqFFFFFFFkk......',
  'kEEFk4FkqFoyOoFFk.......',
  'kEEFkFFkqFEFFFFFk.......',
  'kEEFkFFkqFEEFFHFFk......',
  'kEFkFFkkqFEEEFFFFk......',
  'kEFkFFk.qFEEEEFFHFk.....',
  'kEFkFk..qFEnnEFHFFk.....',
  'kEFkk...kqqnnkqqqqk.....',
  '.kEEEEEEqknnk.knnk......',
  '.kEEEEEEqknnk.knnk......',
];   // ulti: la mano sube (se dibuja aparte)
const ANYA_PIES = [   // quieto · paso · paso (solo se mueven los pies)
  ['........kEqEk.kEqEk.....', '........kkkkk.kkkkk.....'],
  ['.......kEqEk...kEqEk....', '.......kkkkk...kkkkk....'],
  ['..........kEqEkEqEk.....', '..........kkkkkkkkk.....'],
];
const ANYA_BRAZO = ['kkk....', 'kFFkk..', 'kFFFqkk', '.kkqPPk', '...kPPk', '....kk.'];   // brazo estirado al lanzar (sale del hombro)
const ANYA_CRISTAL = ['..k..', '.kck.', 'kcqHk', 'kHcHk', '.kHk.', '..k..'];
const YETI_CUERPO = [   // Seba (r4): más bestia — jorobado en cuatro patas, lomo de pelo erizado, cuernos, ojos rojos bajo la frente, hocico con colmillos, brazo delantero grueso con garras. 24×17
  '......k.k.k.k...........',
  '.....kqkqkqkqk..k.......',
  '....kqqqqqqqqqk.k2k.....',
  '...kqq4qqqq4qqqkk22kk...',
  '..kqq44qqqq44qqkq3333k..',
  '..kq4qqqqqqqqqqk3kkk3qk.',
  '.kqq4qq4qqq4qqqk3RkR33k.',
  '.kq44q4qq44q4qk3322223k.',
  '.k344q44q4q44qkkqkkqkkk.',
  '.k3q434q434q4kFFkeeeek..',
  '.k3443443443kFHFFqkqk...',
  '..k34k3443k4kqFFq4qqk...',
  '..kqqk.kqqk.kqq44qqk....',
  '..kq4k.kq4k..kq44qk.....',
  '..kqqk.kqqk..kqqqqk.....',
  '..k33k.k33k..kq33qk.....',
  '..kkkk.kkkk..kqkqkk.....',
];
function yetiCuadro(pelo, patas, ruge) {   // pelo: lomo erizado (2 cuadros) · patas: 0 quieto, 1 y 2 caminando · ruge: hocico más abierto con colmillos
  const P = [null, ['.kqqk..kqqk..kqq44qqk...', '.kq4k..kq4k...kq44qk....', '.kqqk..kqqk...kqqqqk....', '.k33k..k33k...kq33qk....', '.kkkk..kkkk...kqkqkk....'], ['...kqqkkqqk.kqq44qqk....', '...kq4kkq4k..kq44qk.....', '...kqqkkqqk..kqqqqk.....', '...k33kk33k..kq33qk.....', '...kkkkkkkk..kqkqkk.....']];
  return YETI_CUERPO.map((r, i) => i === 0 && pelo ? '.....k.k.k.k............' : ruge && i === 8 ? '.kq4qqqqqqqqqqkkqkqkqkk.' : ruge && i === 9 ? '.kqq4qqqq4qqqkFFkeeeeek.' : ruge && i === 10 ? '.kq44q44q44qkFHFFqkqkqk.' : i >= 12 && patas ? P[patas][i - 12] : r);
}
const ANYA_PICO = [   // Seba (r2): cristales de hielo (3 tamaños; el contorno lo pone grandeDe)
  ['..q..', '.cqc.', '.cHc.', 'cHcHc', 'HcHcH', 'FHFHF'],
  ['...q...', '..cqc..', '..cqH..', '.ccqHc.', '.cHqHc.', '.cHcHH.', 'cHcqHcH', 'cHcHcHH', 'HFHcHFH', 'FFHFHFF'],
  ['....q....', '...cqc...', '...cqH...', '..ccqHc..', '..cHqHc..', '.qcHqHcq.', '.cHcqHcH.', '.cHcqHHc.', 'cHHcqHcHc', 'cHcHqcHHc', 'HcHcqHcHH', 'HFHcHcHFH', 'FHFHFHFHF', 'FFFFFFFFF'],
];
const ANYA_ESQUIRLA = ['..c..c....', '.Hcq.Hcq..', 'HHcqqcqqqq', '.Hcq.Hcq..', '..c..c....'];   // Seba (r2): esquirla de hielo dentada (hab 1)
const ANYA_GEMA = ['..q..', '.cqH.', 'cqcHF', '.HcF.', '..F..'];   // Seba (r2): básico con forma de gema
const ANYA_FRAG = ['.c.', 'cqH', '.H.'];
const ANYA_COPO = ['..k..', 'k.c.k', '.kqk.', 'kcqck', '.kqk.', 'k.c.k', '..k..'];

function anyaCuerpo(fr, parp, canal) { return grandeDe('anya3' + fr + (parp ? 'p' : '') + (canal ? 'c' : ''), 24, 28, [...(canal ? ANYA_CANAL : parp ? ANYA_PARPADEO : ANYA_CUERPO), ...ANYA_PIES[fr]]); }
function anyaBrazo() { return grandeDe('anyaBrazo', 7, 6, ANYA_BRAZO); }
function anyaImg(F, k) { return grandeDe('anyaI_' + k, F[0].length, F.length, F).der; }
function anyaRotada(F, key, a) {   // sprite girado en 32 pasos, guardado
  const n = ((Math.round(a / (Math.PI * 2) * 32) % 32) + 32) % 32, k = 'anyaR|' + key + '|' + n;
  if (cacheOtros.has(k)) return cacheOtros.get(k);
  const W = F[0].length, H = F.length, src = matrizVacia(W, H); pintar(src, F);
  const S = Math.ceil(Math.hypot(W, H)) + 1, C = (S - 1) / 2, an = n / 32 * Math.PI * 2, ca = Math.cos(an), sa = Math.sin(an), dst = matrizVacia(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x - C, dy = y - C, sx = Math.round(dx * ca + dy * sa + (W - 1) / 2), sy = Math.round(-dx * sa + dy * ca + (H - 1) / 2);
    if (sx >= 0 && sx < W && sy >= 0 && sy < H && src[sy][sx]) dst[y][x] = src[sy][sx];
  }
  const c = aCanvas(contornear(dst)); cacheOtros.set(k, c); return c;
}
function anyaBorde(R, key, F, n) {   // anillo de cristalitos alrededor de un radio (una sola imagen)
  const k = 'anyaB|' + key + R;
  if (cacheOtros.has(k)) return cacheOtros.get(k);
  const pico = anyaImg(F, key + 'p'), c = document.createElement('canvas'); c.width = R * 2 + 24; c.height = R * 2 + 24;
  const x = c.getContext('2d');
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (i % 2) * 0.07, px = Math.round(R + 12 + Math.cos(a) * R), py = Math.round(R + 12 + Math.sin(a) * R); x.drawImage(pico, px - (pico.width >> 1), py - pico.height + 2); }
  cacheOtros.set(k, c); return c;
}
Object.assign(CAPAS, { cuerpoAnya: L(Object.fromEntries([...ANYA_CUERPO].slice(0, 24).map((r, i) => [i, r.slice(2, 22)]))) });
Object.assign(APARIENCIA, { anya: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoAnya'], ['cuerpoAnya']], cabeza: [[], []] } });
Object.assign(FONDOS, { anya: ['F', 'H'] });
Object.assign(GLIFOS, {
  esquirlasAnya: ['.......cq', '.....cqk.', 'H..cqk...', '.HcHk....', '..HHcqk..', '.H...cq..', '.......qc', '.........', '.........'],
  hieloAnya:     ['....q....', '...kck...', '...cHk.q.', '.q.cHk.c.', '.ckcHkcH.', '.cHcHHcH.', 'kHHHHHHHk', 'kkkkkkkkk', '.........'],
  ventiscaAnya:  ['....c....', '.c..q..c.', '..k.c.k..', '...qHq...', 'cqcHqHcqc', '...qHq...', '..k.c.k..', '.c..q..c.', '....c....'],
  yetiAnya:      ['k.......k', 'k3kkkkk3k', '.kqqqqqk.', 'kqkcqckqk', 'kqqqkqqqk', 'kFFFFFFFk', 'kqHFqqqqk', '.kqqkqqk.', '.kk...kk.'],
});

// Imágenes de zona guardadas por radio (nunca se pintan pixel a pixel en cada cuadro)
function anyaDisco(R, col, paso, key) {
  const k = key + R;
  anyaDisco.c = anyaDisco.c || new Map();
  if (anyaDisco.c.has(k)) return anyaDisco.c.get(k);
  const c = document.createElement('canvas'); c.width = c.height = R * 2 + 3;
  const x = c.getContext('2d'); x.fillStyle = col;
  for (let yy = -R; yy <= R; yy++) for (let xx = -R; xx <= R; xx++) {
    const d = Math.hypot(xx, yy);
    if (d > R) continue;
    if (d > R - 1.5 || ((xx + yy) % paso === 0 && (yy % 2 === 0))) x.fillRect(xx + R + 1, yy + R + 1, 1, 1);
  }
  anyaDisco.c.set(k, c); return c;
}

class AnyaRender {
  dibujaAnya(p, cx, cy, izq, moviendo, sw, sube) {   // el cuerpo no se mueve: solo los pies, los ojos y el brazo al lanzar
    const g = this.g, T = this.time, canal = !!((p.any || 0) & 128), fr = moviendo && !canal ? 1 + (Math.floor(T * 6) % 2) : 0;
    const lx = Math.round(cx) - 12, ly = Math.round(cy) + 8 - 28 - sube, X = (x) => lx + (izq ? 23 - x : x);
    const parp = !canal && (T + (p.x || 0) * 0.011) % 3.9 < 0.13;
    if (canal) {   // ulti: canaliza quieta con la mano en alto y un cristal grande que brilla
      const k = 0.5 + 0.5 * Math.sin(T * 6), mx = X(16), my = ly + 13;
      g.globalAlpha = 0.25 + 0.15 * k; this.bolaPixel(mx, ly - 2, 12, PALETA.marea2); g.globalAlpha = 1;
    }
    this.cuerpoT4(p, 'anya', () => anyaCuerpo(fr, parp, canal)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw, canal);
    const lanza = sw && sw.tipo === 'lanzaAnya' && sw.t > 0 ? sw : null;
    const hx = X(17), hy = ly + 15;
    if (canal) {
      const br = anyaBrazo(), mx = X(15), my = ly + 13;
      g.save(); g.translate(mx, my); g.rotate(-Math.PI / 2 + (izq ? -0.25 : 0.25)); g.drawImage(br.der, -1, -3); g.restore();
      const c = anyaImg(ANYA_CRISTAL, 'cristal'), fy = Math.round(Math.sin(T * 5) * 1.5), cx2 = mx + (izq ? -2 : 2), cy2 = ly - 3 + fy;
      g.globalAlpha = 0.5 + 0.25 * Math.sin(T * 8); this.bolaPixel(cx2, cy2, 6, PALETA.acero2); g.globalAlpha = 1;
      g.drawImage(c, cx2 - (c.width >> 1), cy2 - (c.height >> 1), c.width * 2 - 2, c.height * 2 - 2);
      g.fillStyle = PALETA.pergamino2; for (let i = 0; i < 4; i++) { const a = T * 3 + i * Math.PI / 2, r = 8 + Math.sin(T * 4 + i) * 2; g.fillRect(Math.round(cx2 + Math.cos(a) * r), Math.round(cy2 + Math.sin(a) * r * 0.7), 1, 1); }
      return;
    }
    if (lanza) {   // estira la mano hacia donde lanza, con un destello de hielo
      const a = lanza.a || 0, k = 1 - lanza.t / (lanza.T || 0.3), ex = Math.round(hx + Math.cos(a) * 6), ey = Math.round(hy + Math.sin(a) * 6);
      const br = anyaBrazo();
      g.save(); g.translate(hx, hy - 2); g.rotate(a); g.drawImage(br.der, -1, -3); g.restore();
      g.globalAlpha = 1 - k; this.bolaPixel(ex, ey, 4 + Math.round(k * 3), PALETA.acero2); g.globalAlpha = 1;
    } else {   // cristal que flota junto a la mano
      const s = anyaImg(ANYA_CRISTAL, 'cristal'), fy = Math.round(Math.sin(T * 3) * 1.5);
      g.globalAlpha = 0.35 + 0.15 * Math.sin(T * 4); this.bolaPixel(X(20), ly + 12 + fy, 5, PALETA.marea2); g.globalAlpha = 1;
      g.drawImage(s, X(20) - 2, ly + 9 + fy);
    }
  }
  hieloSobreAnya(p, cx, cy) {   // congelado: bloque de cristal de hielo encima del héroe, con brillo que lo recorre
    const g = this.g, c = this.bloqueHieloAnya(), x0 = Math.round(cx) - (c.width >> 1), y0 = Math.round(cy) + 9 - c.height, T = this.time;
    g.globalAlpha = 0.78; g.drawImage(c, x0, y0); g.globalAlpha = 1;
    const k = (T * 0.8 + (p.x || 0) * 0.01) % 1.6;   // destello que baja en diagonal
    if (k < 1) { g.globalAlpha = 0.7; g.fillStyle = PALETA.pergamino2; for (let i = 0; i < 6; i++) g.fillRect(x0 + 4 + i + Math.round(k * 14), y0 + 6 + Math.round(k * 20) - i, 1, 1); g.globalAlpha = 1; }
    g.fillStyle = PALETA.pergamino2; for (let i = 0; i < 3; i++) { const q = (T * 0.9 + i / 3) % 1; g.globalAlpha = 1 - q; g.fillRect(x0 + 3 + i * 9, y0 + 4 - Math.round(q * 8), 1, 1); } g.globalAlpha = 1;
  }
  bloqueHieloAnya() {
    if (this._bloqueAnya2) return this._bloqueAnya2;
    const F = [   // bloque facetado con picos arriba (28×34)
      '.....q.......q........q.....', '....cqc.....cqc......cqc....', '....cHc....cqHHc.....cHc....', '...ccHcc..ccqHHcc...ccHc....',
      '..cqqHHccccqHHHcccccqHHcc...', '.cqqcHHHcccqHHHHcccqqHHHcc..', 'cqqccHHHHccqcHHHccqqcHHHHcc.', 'cqcccHHHHHcqcHHHHcqccHHHHHc.',
      'cqcccHHHHHHqcHHHHqcccHHHHHHc', 'cqccHHHHHHHqcHHHHHcccHHHHHHc', 'cqccHHHHHHHqccHHHHHccHHHHHHc', 'cqcHHHHHHHHqccHHHHHHcHHHHHHc',
      'cqcHHHHHHHqcccHHHHHHHHHHHHHc', 'cqcHHHHHHHqcccHHHHHHHHHHHHHc', 'cqcHHHHHHqccccHHHHHHHHHHHHHc', 'cqccHHHHHqcccHHHHHHHHHHHHHHc',
      'cqccHHHHqcccHHHHHHHHHHHHHHHc', 'cqcccHHqccccHHHHHHHHHHHHHHHc', 'cqcccHqcccHHHHHHHHHHHHHHHHHc', 'cqccccqccHHHHHHHHHHHHHHHHHHc',
      'cqcccqccHHHHHHHHHHHHHHHHHHHc', 'cqccqcccHHHHHHHHHHHHHHHHHHHc', 'cqcqccccHHHHHHHHHHHHHHHHHHHc', 'cqqcccccHHHHHHHHHHHHHHHHHHHc',
      'cqccccccHHHHHHHHHHHHHHHHHHHc', 'cqccccccHHHHHHHHHHHHHHHHHHHc', 'cqcccccHHHHHHHHHHHHHHHHHHHHc', 'cqccccHHHHHHHHHHHHHHHHHHHHHc',
      'cqcccHHHHHHHHHHHHHHHHHHHHHFc', 'cqccHHHHHHHHHHHHHHHHHHHHHFFc', 'ccHHHHHHHHHHHHHHHHHHHHHHFFFc', 'cHHHHHHHHHHHHHHHHHHHHHFFFFFc',
      'HFFFFFFFFFFFFFFFFFFFFFFFFFFH', '.HHHHHHHHHHHHHHHHHHHHHHHHHH.',
    ];
    return (this._bloqueAnya2 = grandeDe('anyaBloque', 28, 34, F).der);
  }
  dibujaUnidadAnya(u) {
    if (u.kind !== 'yetiAnya') return false;
    const g = this.g, cx = this.gx(u.x), cy = this.gy(u.y), T = this.time, tipo = +u.tipo || 0;
    const pelo = Math.floor(T * 2.5 + u.id) % 2, patas = (tipo & 1) ? 1 + (Math.floor(T * 7) % 2) : 0, ruge = !!(tipo & 2);
    const s = yetiCuerpo(patas, ruge, pelo), izq = Math.cos(u.f || 0) < 0;   // Seba (22-12): yeti de montaña, con cuernos de carnero y cara de cuero
    const P = PASIVAS.yetiAnya, R = Math.round(P.radio * ESC);
    // Seba (r2): aura de hielo en todo el radio del lento — piso helado, borde con cristalitos y copos que giran
    g.globalAlpha = 0.24 + 0.06 * Math.sin(T * 3); g.drawImage(anyaDisco(R, PALETA.acero2, 3, 'yeti2'), cx - R - 1, cy - R - 1); g.globalAlpha = 1;
    g.globalAlpha = 0.55; const bd = anyaBorde(R, 'yeti', ANYA_PICO[0], 22); g.drawImage(bd, cx - R - 12, cy - R - 12); g.globalAlpha = 1;
    g.fillStyle = PALETA.pergamino2; for (let i = 0; i < 8; i++) { const a = T * 0.9 + i * Math.PI / 4, r = R * (0.55 + 0.35 * ((i * 3) % 4) / 3); g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.85), 1, 1); }
    const E = 1, W = s.der.width, H = s.der.height, x0 = cx - (W >> 1), y0 = cy - H + 10;   // tamaño real: un píxel es un píxel
    g.drawImage(izq ? s.izq : s.der, x0, y0);
    g.globalAlpha = 0.3 + 0.2 * Math.sin(T * 5 + u.id); for (const ex of [22, 26]) this.bolaPixel(x0 + (izq ? W - 1 - ex : ex), y0 + (ruge ? 10 : 11), 1, PALETA.carmesi2); g.globalAlpha = 1;
    if (Math.floor(T * 1.2 + u.id) % 3 === 0) { const q = (T * 1.2) % 1, bx = x0 + Math.round((izq ? 9 : 30) * E); g.globalAlpha = 0.5 * (1 - q); g.fillStyle = PALETA.pergamino2; g.fillRect(bx + (izq ? -1 : 1) * Math.round(q * 6), y0 + 17 - Math.round(q * 4), 2, 1); g.globalAlpha = 1; }   // aliento helado
    g.fillStyle = PALETA.pergamino2;   // escarcha que se le desprende del pelaje
    for (let i = 0; i < 4; i++) { const k = (T * 0.7 + i / 4) % 1; g.globalAlpha = 1 - k; g.fillRect(Math.round(x0 + 3 + i * 5 + Math.sin(T * 2 + i) * 2), Math.round(y0 + 3 - k * 9), 1, 1); }
    g.globalAlpha = 1;
    if (u.mh > 0) {
      const bw = 18, by = y0 - 5;
      g.fillStyle = PALETA.tinta; g.fillRect(cx - bw / 2 - 1, by - 1, bw + 2, 4);
      g.fillStyle = PALETA.carmesi0; g.fillRect(cx - bw / 2, by, bw, 2);
      g.fillStyle = this.esAliado(u.owner) ? PALETA.bosque2 : PALETA.carmesi2; g.fillRect(cx - bw / 2, by, Math.round(bw * Math.max(0, Math.min(1, u.hp / u.mh))), 2);
    }
    return true;
  }
  zonaAnya(z, cx, cy) {
    const g = this.g, T = this.time;
    if (z.kind === 'hieloAnya') {   // aviso en el piso; cristales que crecen 3 veces y quedan un momento, solo dentro de la zona
      const h = HABILIDADES.hieloAnya, R = Math.round(h.radio * ESC), ola = Math.round(z.w || 0), fin = (z.prog || 0) > 0.82;
      g.globalAlpha = ola ? 0.3 : 0.16 + 0.12 * Math.sin(T * 10); g.drawImage(anyaDisco(R, PALETA.acero2, 3, 'hielo2'), cx - R - 1, cy - R - 1); g.globalAlpha = 1;
      if (!ola) { g.globalAlpha = 0.5; this.ring(cx, cy, R, PALETA.acero2, 0.6, 1); g.globalAlpha = 1; return true; }
      const pico = anyaImg(ANYA_PICO[ola - 1], 'pico2' + ola), alfa = fin ? Math.max(0.2, 1 - ((z.prog || 0) - 0.82) / 0.18) : 1;
      g.globalAlpha = 0.35 * alfa; this.bolaPixel(cx, cy - 4, Math.round(R * (0.35 + ola * 0.12)), PALETA.marea2); g.globalAlpha = alfa;
      const pts = [[0, 0]];   // Seba (r4): picos repartidos en todo el radio
      for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + 0.3; pts.push([Math.cos(a) * 0.48, Math.sin(a) * 0.48]); }
      for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + 0.1; pts.push([Math.cos(a) * 0.86, Math.sin(a) * 0.86]); }
      const orden = pts.map((q, i) => [q, i]).sort((a, b) => a[0][1] - b[0][1]);   // los de atrás primero
      for (const [[px, py], i] of orden) {
        const x = Math.round(cx + px * R), y = Math.round(cy + py * R) + 4, esc = i === 0 ? 1.4 : i > 5 ? 0.85 : 1;
        const w = Math.round(pico.width * esc), hh = Math.round(pico.height * esc);
        g.drawImage(pico, x - (w >> 1), y - hh + 2, w, hh);
      }
      g.globalAlpha = 1;
      if (!fin) { g.fillStyle = PALETA.pergamino2; for (let i = 0; i < 5; i++) { const q = (T * 1.5 + i / 5) % 1, a = i * 1.3; g.globalAlpha = 1 - q; g.fillRect(Math.round(cx + Math.cos(a) * R * 0.5), Math.round(cy - 6 - q * 12 + Math.sin(a) * R * 0.3), 1, 1); } g.globalAlpha = 1; }
      return true;
    }
    if (z.kind === 'ventiscaAnya') {   // Seba (r2): mucho más hielo y nieve — piso helado, borde de cristales, ventisca que gira y copos grandes
      const h = HABILIDADES.ventiscaAnya, R = Math.round(h.radio * ESC);
      g.globalAlpha = 0.42; g.drawImage(anyaDisco(R, PALETA.acero2, 2, 'venti2'), cx - R - 1, cy - R - 1); g.globalAlpha = 0.25; this.bolaPixel(cx, cy, Math.round(R * 0.55), PALETA.marea2); g.globalAlpha = 1;
      g.drawImage(anyaBorde(R, 'venti', ANYA_PICO[1], 30), cx - R - 12, cy - R - 12);
      const copo = anyaImg(ANYA_COPO, 'copo');
      for (let i = 0; i < 26; i++) {   // remolino de nieve
        const sp = 1.6 + (i % 4) * 0.35, a = T * sp + i * 0.75, d = R * (0.12 + ((i * 37) % 85) / 100), x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d * 0.85 - 4);
        if (i % 5 === 0) g.drawImage(copo, x - 3, y - 4);
        else { g.fillStyle = i % 3 ? PALETA.pergamino2 : PALETA.acero2; g.fillRect(x, y, i % 2 ? 2 : 1, i % 2 ? 2 : 1); const b = a - 0.18; g.globalAlpha = 0.5; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.85 - 4), 1, 1); g.globalAlpha = 1; }
      }
      g.fillStyle = PALETA.pergamino2;   // rachas de viento
      for (let i = 0; i < 8; i++) { const a = T * 2.2 + i * Math.PI / 4, d = R * 0.75; g.globalAlpha = 0.55; for (let j = 0; j < 5; j++) { const b = a - j * 0.06; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.85 - 3), 1, 1); } }
      g.globalAlpha = 1;
      return true;
    }
    return false;
  }
  pilaAnya(p, cx, y) {   // marca de las esquirlas sobre el enemigo; a Anya: aciertos para el yeti o su recarga
    const g = this.g, T = this.time, b = p.any || 0;
    if (b & 1) {
      const c = anyaImg(ANYA_COPO, 'copo');
      g.globalAlpha = 0.5 + 0.2 * Math.sin(T * 8); this.bolaPixel(cx, y + 3, 6, PALETA.marea2); g.globalAlpha = 1;
      g.drawImage(c, cx - 3, y);
      y -= 10;
    }
    const n = (b >> 2) & 15, seg = (b >> 8) & 63;
    if (p.id === this.myId && ((b & 64) || n > 0)) {
      const tx = (b & 64) ? texto(seg + 's', PALETA.piedra3) : texto(n + '/' + PASIVAS.yetiAnya.golpes, PALETA.acero2), ic = anyaImg(GLIFOS.yetiAnya, 'yetiIc'), w = ic.width + 2 + tx.width, x0 = cx - (w >> 1);
      if (b & 64) g.globalAlpha = 0.6;
      g.drawImage(ic, x0, y); g.drawImage(tx, x0 + ic.width + 2, y + ((ic.height - tx.height) >> 1)); g.globalAlpha = 1;
      y -= ic.height + 2;
    }
    return y;
  }
  proyAnya(p, cx, cy) {   // devuelve la imagen del proyectil de Anya (o null)
    if (p.spr === 'esquirlaAnya') return anyaRotada(ANYA_ESQUIRLA, 'esq', p.a);
    if (p.spr === 'fragmentoAnya') return anyaRotada(ANYA_FRAG, 'frag', p.a);
    if (p.spr === 'esquirlaBasicaAnya') {
      const g = this.g, k = 0.5 + 0.5 * Math.sin(this.time * 14 + p.id);
      g.globalAlpha = 0.3 + 0.15 * k; this.bolaPixel(cx, cy - 4, 7, PALETA.marea2); g.globalAlpha = 1;
      return anyaImg(ANYA_GEMA, 'gema');
    }
    return null;
  }
  fxAnya(f, t, cx, cy) {
    const g = this.g;
    switch (f.k) {
      case 'rompeMarcaAnya': { g.globalAlpha = 1 - t; this.ring(cx, cy - 6, 4 + Math.round(t * 14), PALETA.acero2, 1, 2); g.globalAlpha = 1; return true; }
      case 'congelaAnya': { g.globalAlpha = 1 - t; this.ring(cx, cy - 6, 6 + Math.round(t * 16), PALETA.pergamino2, 1, 2); this.ring(cx, cy - 6, 3 + Math.round(t * 10), PALETA.acero2, 1, 1); g.globalAlpha = 1; return true; }
      case 'descongelaAnya': { g.globalAlpha = 1 - t; g.fillStyle = PALETA.acero2; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3; g.fillRect(Math.round(cx + Math.cos(a) * t * 16), Math.round(cy - 8 + Math.sin(a) * t * 12 + t * t * 8), 2, 2); } g.globalAlpha = 1; return true; }
      case 'yetiAnyaSale': { g.globalAlpha = 1 - t; this.ring(cx, cy, 6 + Math.round(t * 22), PALETA.acero2, 1, 2); g.globalAlpha = 1; return true; }
      case 'zarpazoYeti': { g.globalAlpha = 1 - t; g.fillStyle = PALETA.pergamino2; for (let i = 0; i < 3; i++) g.fillRect(cx - 5 + i * 4 - Math.round(t * 2), cy - 12 + Math.round(t * 8), 1, 6); g.globalAlpha = 1; return true; }
      case 'hieloAnyaCrece': { g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(HABILIDADES.hieloAnya.radio * ESC * (0.5 + t * 0.4)), PALETA.pergamino2, 0.6, 1); g.globalAlpha = 1; return true; }
      case 'ventiscaAnyaCorta': { g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(HABILIDADES.ventiscaAnya.radio * ESC * (1 - t * 0.5)), PALETA.acero2, 0.5, 1); g.globalAlpha = 1; return true; }
    }
    return false;
  }
}
for (const k of Object.getOwnPropertyNames(AnyaRender.prototype)) if (k !== 'constructor') Renderer.prototype[k] = AnyaRender.prototype[k];
