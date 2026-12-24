const T3 = {
  lire:    { cara: [11, 1], mano: { q: [27, 21], golpe: [31, 15] } },
  takichi: { cara: [11, 0], mano: { q: [27, 20], golpe: [30, 17] } },
  jurgen:  { cara: [11, 1], mano: { q: [30, 21], golpe: [32, 18] } },
  vario:   { cara: [11, 4], mano: { q: [28, 24], golpe: [32, 18] } },
  lei:     { cara: [9, 0], mano: { q: [27, 21], golpe: [30, 16] } },
  aethar:  { cara: [11, 1], mano: { q: [29, 22], golpe: [36, 17] } },
  ora:     { cara: [11, 1], mano: { q: [27, 22], golpe: [33, 16] } },
  shai:    { cara: [11, 0], mano: { q: [27, 21], golpe: [31, 17] } },
  aldor:   { cara: [11, 1], mano: { q: [29, 20], golpe: [32, 18] } },
  kazaro:  { cara: [11, -1], mano: { q: [29, 21], golpe: [34, 17] } },
  // con dibujo propio (la moneda, el paraguas, la katana… van aparte)
  pippin: { cara: [11, 2], mano: { q: [29, 20], golpe: [31, 17] } },
  bambaa: { cara: [11, 1], mano: { q: [31, 22], golpe: [32, 19] } },
  fatum:  { cara: [11, 1], mano: { q: [29, 19], golpe: [31, 16] } },
  eliza:  { cara: [12, 0], mano: { q: [30, 9], golpe: [34, 13] } },
  azka:   { cara: [11, 0], mano: { q: [26, 21], golpe: [31, 19] } },
  ann:    { cara: [11, 0], mano: { q: [27, 19], golpe: [31, 18] } },
};
for (const [k, C] of Object.entries(T3)) {
  if (aBase(k) || (k === 'takichi' && takNinja)) continue;
  const [rf, rc] = RECORTE_T3[k]; C.nx = (x) => x - rc.filter((c) => c < x).length; C.ny = (y) => y - rf.filter((f) => f < y).length;
  for (const m in C.mano) C.mano[m] = [C.nx(C.mano[m][0]), C.ny(C.mano[m][1])];
  C.eje = C.nx(21) + 1; C.alto = TANDA1_ROWS[k].q0.findIndex((r) => /[^.]/.test(r)); C.alto = TANDA1_ROWS[k].q0.length - C.alto - 22; C.nueva = true; T2[k] = C;
  const n = 'cuerpoT2_' + k, [x0, y0] = C.cara;
  CAPAS[n] = L(Object.fromEntries(TANDA1_ROWS[k].q0.map((r, i) => [i - y0, r.slice(x0, x0 + 20)]).filter(([i]) => i >= 0 && i < 22)));
  APARIENCIA[k] = { piel: OCULTO, back: [[], []], cuerpo: [[n], [n]], cabeza: [[], []] };
}
// Tatuajes y ojos de Kazaro que laten: se leen del propio sprite
const LUZ_KAZARO = TANDA1_ROWS.kazaro.q0.flatMap((r, y) => [...r].map((c, x) => [x, y, c])).filter(([x, y, c]) => c === 'c' && x > 14 && x < 27 && y < 19);
{
  const P = Renderer.prototype;
  P.poseT3 = function (p, heroe, sw) {
    if (p.cargas === undefined) return sw && sw.t > 0 ? 'golpe' : 'q';   // copias e ilusiones
    const ges = this.clGesto(p, heroe);
    if ((sw && sw.t > 0) || (ges && ges.s === 3)) return 'golpe';
    if (heroe === 'kazaro' && (p.flags & 128)) return 'golpe';
    if (heroe === 'lei' && (p.f3 & 64)) return 'x';
    return ges && heroe !== 'azka' ? 'x' : 'q';   // Seba (24-12): Azka no levanta el brazo al lanzar
  };
  // Cuerpo de los que tienen dibujo propio: devuelve cómo ubicar cosas sobre él (columna y fila del sprite)
  P.cuerpoT3 = function (p, heroe, pose, cx, cy, izq, moviendo, sube) {
    const T = this.time, C = T2[heroe], fr = moviendo ? 1 + Math.floor(T * 7) % 2 : 0, guino = pose === 'q' && !fr && (T + (p.x || 0) * 0.013) % 3.8 < 0.13;
    const im = t1(heroe, guino ? 'p0' : pose + fr)[izq ? 'izq' : 'der'], lx = Math.round(cx) - (izq ? im.width - C.eje : C.eje), ly = Math.round(cy) + 9 - sube - im.height, m = C.mano[pose] || C.mano.q;
    const Xr = (x) => lx + (izq ? im.width - 2 - x : x + 1), Yr = (y) => ly + 1 + y;   // sobre el sprite ya a escala
    return { im, lx, ly, X: (x) => Xr(C.nx(x)), Y: (y) => Yr(C.ny(y)), Xr, Yr, mano: [Xr(m[0]), Yr(m[1])] };
  };
}
if (!aBase('jurgen')) ARMAS_SPR.trabuco = { g: [5, 6], S: 35, rows: ["....................", "....................", "..............oOOy..", "......R......oOyqO..", ".....rRr.O..OOO..yk.", "..mpmmkO1O22O33OOkk.", "mmmWmmmO3O44O44yOkk.", "WmWWWWmO2O33O33OOkk.", "wWWw.wwOnOnnO22OOkk.", ".wW...O.....OOO..yk.", "......OO.....oOyyO..", "..............oOOo.."] };   // Seba (24-12): trabuco más grande — culata curva, anillos de bronce y boca ancha
ARMAS_SPR.canonBrasas = { g: [8, 8], S: 51, rows: ["................................", "................................", ".......rRRRRr...................", "......rReeeeRrr.................", ".....rReRRRRRR1O11O11111OO1.....", "....oRRRyRRRyR3O44O44444Oy3k....", "..OorRRRRRRRRR2O33O33333OO2k....", ".OoORRRrffrRRR1.................", ".yoyRRRfyyfRRRk.................", ".OoORRRrffrRRR1.................", "..OorRRRRRRRRR3O44O44444Oy3k....", "....oRRRyRRRyR2O33O33333OO2k....", ".....rrRRRRRRr1O11O11111OO1.....", "......rrrrrrrr..................", ".......rrrrrr..................."] };
OTROS.torretaBrasas2 = [["......oOOyyyyOOo......", ".....oOyOOOOOOyOo.....", ".....rRRRRRRRRRRr.....", "....rReeRRRRRRRRRr....", "....rRyRkkkkkkRyRr....", "....rRRkfyffyfkRRr....", "....rRRkyfyyfykRRr....", "....rRyRkkkkkkRyRr....", "....orRRRRRRRRRRro....", "...23orrrrrrrrrro32...", "..234.oOOooooOOo.432..", "..23...12344321...32..", ".O3O...12344321...O3O.", ".232..23.1221.32..232.", "2322.234......432.2232", "1111.1111....1111.1111"], ["......oOOyyyyOOo......", ".....oOyOOOOOOyOo.....", ".....rRRRRRRRRRRr.....", "....rReeRRRRRRRRRr....", "....rRyRkkkkkkRyRr....", "....rRRkyfyyfykRRr....", "....rRRkfyffyfkRRr....", "....rRyRkkkkkkRyRr....", "....orRRRRRRRRRRro....", "...23orrrrrrrrrro32...", "..234.oOOooooOOo.432..", "..23...12344321...32..", ".O3O...12344321...O3O.", ".232..23.1221.32..232.", "2322.234......432.2232", "1111.1111....1111.1111"]];
