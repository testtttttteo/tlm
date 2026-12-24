// =====================================================================
//  LOLA — ARACNIDA, rework visual (Seba 12-12). Viuda negra: pelo largo
//  negro con brillo morado, ojos rojos y ojitos magenta de araña, corsé
//  negro con el reloj de arena rojo, falda morada de seda y 4 patas de
//  araña desde la espalda. Al caminar solo se mueven los pies.
//  Telarañas y Mordida venenosa nuevas. Todo se dibuja con imágenes
//  guardadas (nada píxel por píxel en cada cuadro).
// =====================================================================

const ARACNIDA_CUERPO = [
  '..k........kk........k..',
  '.kDk.....kknnkk.....kDk.',
  '.kIk....knnDInnk....kIk.',
  '..kDk..knnDInnnnk..kDk..',
  'k..kDkknnnnnnnnnnkkDk..k',
  'Dk..kkknnnnnnnnnnkkk..kD',
  'kIk..kknnk4h4h4knkk..kIk',
  '.kDk.kknnke4k4eknkk.kDk.',
  '..kIkkknnk44444knkkkIk..',
  '...kDkknnnk4r4knnkkDk...',
  '....kkknDnk444knDkkk....',
  '...kDDknDnnk4knnDkDDk...',
  '..kIk.knnk44k44knk.kIk..',
  '..kDk.kDk4knnnk4kk.kDk..',
  '.kIk..knk4knenk4kk..kIk.',
  '.kDk..kDk3knRek3kk..kDk.',
  '.kk...knk3kneRk3k....kk.',
  '.k....kk.4keRek4k.....k.',
  '......k..kDDeDDk........',
  '.........kADDDAk........',
  '........kADIDIDAk.......',
  '.......kAADDADDAAk......',
  '.......kAkAknkAkAk......',
  '........k..knk.k........',
  '...........knkk.........',
];
const ARACNIDA_PIES = [   // quieta · paso izquierdo · paso derecho (solo se mueven los pies)
  ['.........kn1kkn1k.......', '........knnnkknnnk......', '........kkkkkkkkkk......'],
  ['........kn1k..kn1k......', '.......knnnk..knnnk.....', '.......kkkkk..kkkkk.....'],
  ['..........kn1kn1k.......', '.........knnnknnnk......', '.........kkkkkkkkk......'],
];
const ARACNIDA_GRANDE = ARACNIDA_PIES.map(pies => [...ARACNIDA_CUERPO, ...pies]);
const ARACNIDA_COLMILLO = [   // colmillo izquierdo (el derecho es su espejo); el pivote está arriba y la punta se curva hacia el centro
  '.kkkkk......',
  'kDDIIDk.....',
  'kDIvvIDk....',
  'kDIIIIDk....',
  '.kDDDDk.....',
  '.kq44qk.....',
  '.k4qq44k....',
  '..k4qq4k....',
  '..k44qq4k...',
  '...k44q4k...',
  '...k344qk...',
  '....k34qk...',
  '.....k34qk..',
  '......k3qk..',
  '.......k4qk.',
  '........k3k.',
  '.........kek',
  '..........k.',
]
function aracnidaGrande(fr) { return grandeDe('aracnidaR' + fr, 24, 28, ARACNIDA_GRANDE[fr]); }

Object.assign(CAPAS, { cuerpoAracnida: L(Object.fromEntries(ARACNIDA_GRANDE[0].slice(1, 27).map((r, i) => [i, r]))) });   // retrato con el modelo nuevo
{ const A = APARIENCIA.aracnida; A.piel = OCULTO; A.back = [[], []]; A.cuerpo = [['cuerpoAracnida'], ['cuerpoAracnida']]; A.cabeza = [[], []]; }   // el retrato usa el modelo nuevo

class AracnidaRender {   // métodos del rework visual de Aracnida (se copian a Renderer.prototype)
  dibujaAracnida(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, fr = moviendo ? 1 + (Math.floor(T * 7) % 2) : 0;
    const lx = cx - 12, ly = cy + 8 - 28 - sube;
    this.cuerpoT4(p, 'aracnida', () => aracnidaGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    if (Math.floor(T * 1.3 + (p.id ? String(p.id).length : 0)) % 6) {   // los ojos brillan (parpadea de vez en cuando)
      g.fillStyle = PALETA.pergamino2; const X = (x) => lx + (izq ? 23 - x : x);
      g.fillRect(X(10), ly + 7, 1, 1); g.fillRect(X(14), ly + 7, 1, 1);
    }
  }

  // Telaraña: una imagen guardada por radio (radios irregulares, espiral de seda, gotas de rocío y el centro tejido)
  telaAracnidaImg(R) {
    const M = R + 3, lado = M * 2 + 1;
    return this.forma('arac|tela|' + R, lado, lado, (cg) => {
      const g0 = this.g; this.g = cg;
      try {
        cg.globalAlpha = 0.22; this.discDither(M, M, R, PALETA.tinta, 2, 0); cg.globalAlpha = 1;   // sombra para que se lea sobre el pasto
        const N = 12, ang = [], larg = [];
        for (let i = 0; i < N; i++) { ang.push(i * TAU / N + (hash(i, 7, 3) - 0.5) * 0.22); larg.push(R * (0.92 + hash(i, 9, 2) * 0.08)); }
        for (let i = 0; i < N; i++) this.linea(M, M, Math.round(M + Math.cos(ang[i]) * larg[i]), Math.round(M + Math.sin(ang[i]) * larg[i]), PALETA.piedra3);   // radios
        const vueltas = 7;
        for (let v = 1; v <= vueltas; v++) {   // espiral: cada vuelta une los radios, un poco caída hacia adentro entre radio y radio
          const k = 0.18 + 0.8 * v / vueltas, col = v % 2 ? PALETA.pergamino2 : PALETA.pergamino1;
          for (let i = 0; i < N; i++) {
            const j = (i + 1) % N, r1 = larg[i] * k, r2 = larg[j] * k, a1 = ang[i], a2 = ang[j] + (j === 0 ? TAU : 0), am = (a1 + a2) / 2, rm = (r1 + r2) / 2 * 0.9;
            const x1 = Math.round(M + Math.cos(a1) * r1), y1 = Math.round(M + Math.sin(a1) * r1), xm = Math.round(M + Math.cos(am) * rm), ym = Math.round(M + Math.sin(am) * rm), x2 = Math.round(M + Math.cos(a2) * r2), y2 = Math.round(M + Math.sin(a2) * r2);
            this.linea(x1, y1, xm, ym, col); this.linea(xm, ym, x2, y2, col);
          }
        }
        for (let i = 0; i < 9; i++) {   // gotas de rocío
          const a = ang[(i * 5) % N], r = larg[(i * 5) % N] * (0.3 + 0.6 * hash(i, 3, 8)), x = Math.round(M + Math.cos(a) * r), y = Math.round(M + Math.sin(a) * r);
          cg.fillStyle = PALETA.acero2; cg.fillRect(x, y, 1, 1); cg.fillStyle = PALETA.pergamino2; cg.fillRect(x, y - 1, 1, 1);
        }
        this.bolaPixel(M, M, 4, PALETA.pergamino1); this.bolaPixel(M, M, 2, PALETA.magia);   // centro tejido con el sello morado
        cg.fillStyle = PALETA.pergamino2; cg.fillRect(M - 1, M - 1, 1, 1);
      } finally { this.g = g0; }
    });
  }
  telaAracnidaDibujo(u) {
    const g = this.g, cx = this.gx(u.x), cy = this.gy(u.y), T = this.time, R = Math.round(HABILIDADES.tejer.radio * ESC), M = R + 3;
    g.drawImage(this.telaAracnidaImg(R), cx - M, cy - M);
    const a = (T * 0.6 + u.id * 1.7) % TAU, k = (T * 0.9 + u.id) % 1;   // un brillo recorre un radio
    g.globalAlpha = 1 - k; g.fillStyle = PALETA.pergamino2;
    g.fillRect(Math.round(cx + Math.cos(a) * R * k) - 1, Math.round(cy + Math.sin(a) * R * k), 3, 1);
    g.globalAlpha = 1;
  }

  // Mordida venenosa (ulti): colmillos gigantes sobre la presa que se abren, se cierran de golpe y gotean veneno
  colmilloAracnida() { return grandeDe('aracnidaColmillo2', 12, 18, ARACNIDA_COLMILLO); }
  fxAracnida(f, t, cx, cy) {
    if (f.k !== 'mordida') return false;
    const g = this.g, E = 3, spr = this.colmilloAracnida(), top = cy - 86;
    const entra = Math.min(1, t / 0.22), cierra = t < 0.22 ? 0 : Math.min(1, (t - 0.22) / 0.08), sale = t > 0.7 ? (t - 0.7) / 0.3 : 0;
    const abre = 0.5 - 0.42 * cierra, esc = E;   // escala entera: nítido   // abiertos hacia afuera → se cierran cruzando las puntas
    g.save();
    if (t < 0.3) { g.globalAlpha = 0.35 * entra; this.discDither(cx, cy - 30, 46, PALETA.tinta, 2, 0); }   // la pantalla se oscurece alrededor
    g.globalAlpha = (1 - sale) * Math.min(1, entra * 3);
    g.imageSmoothingEnabled = false;
    for (const lado of [-1, 1]) {
      g.save();
      g.translate(Math.round(cx + lado * 22 * esc / E), Math.round(top - 18 * (1 - entra)));   // pivote arriba de cada colmillo
      g.rotate(-lado * abre);   // izquierdo gira hacia afuera con +, derecho con −
      g.scale(esc, esc);
      g.drawImage(lado < 0 ? spr.der : spr.izq, lado < 0 ? -3 : -9, 0);
      g.restore();
    }
    g.restore();
    if (cierra >= 1 && t < 0.45) { g.globalAlpha = 1 - (t - 0.3) / 0.15; this.ring(cx, cy - 18, Math.round(10 + (t - 0.3) * 120), PALETA.pergamino2, 1, 2); this.ring(cx, cy - 18, Math.round(6 + (t - 0.3) * 80), PALETA.magia, 1, 1); g.globalAlpha = 1; }
    if (cierra >= 1) for (let i = 0; i < 8; i++) {   // veneno que gotea de las puntas
      const lado = i % 2 ? 1 : -1, ph = ((t - 0.3) * 1.6 + i * 0.13) % 1, x = Math.round(cx + lado * (2 + (i % 3) * 2)), y = Math.round(top + 50 + ph * 40);
      g.globalAlpha = (1 - sale) * (1 - ph); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 4); g.fillStyle = i % 3 ? PALETA.bosque2 : PALETA.espectro2; g.fillRect(x, y, 2, 2);
    }
    g.globalAlpha = 1;
    return true;
  }
}
for (const k of Object.getOwnPropertyNames(AracnidaRender.prototype)) if (k !== 'constructor') Renderer.prototype[k] = AracnidaRender.prototype[k];
