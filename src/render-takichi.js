// =====================================================================
//  TREELINE — TAKICHI NINJA (Seba 24-12): el modelo de lola_123 rehecho
//  sobre su misma base: cabeza envuelta, cinta morada, kimono negro,
//  hakama y una sola katana. Se elige en modelos.js (TAKICHI_MODELO).
//  Sprites: src/sprites/takichi2.py + exporta_takichi.py.
// =====================================================================
TANDA1_ROWS.takNinja = {"q0":[".....................................",".....................................","................nnnnn................","..............nn1nnn1nA..............",".............n12nnn1nnnA.............",".............n1nn11nnnAA.............","...........IvIvvqqvvvIID.............","...........DIDIIIvIIIDDA.............",".............nSssssssSnA.............",".............nskkssskksA.............",".............ASsksssksSA.............",".............AADADDDADAA.............","..............AADADDAAA..............",".............2nnAADAAn21n............","............2n12nnDIn211n............","............2n1nnnnDI11nnn...........","...........21nn1nnnnD11nnn...........","...........1nnIvIIvvII1nnn...........","..........1DIDDIDDvIDD1DID...........","...........nssDIDDIDDIAnss...........","............sSDIDDIDADIAsS...........",".............DIDDAIDADIDA............",".............DIDADIDADIDA............","............DIDDADIDDADIDA...........","............DIDADDIDDADIDA...........","............AAAAAAAAAAAAA............","..............wqn...wqn.............."],"q1":{"26":"....................wqn.............."},"q2":{"26":"..............wqn...................."},"golpe0":{"2":".....................................","3":"...................nnnnn.............","4":".................nn1nnn1nA...........","5":"................n12nnn1nnnA..........","6":"...............n1nn11nnnAA...........","7":".............IvIvvqqvvvIID...........","8":".............DIDIIIvIIIDDA...........","9":"...............nSssssssSnA...........","10":"...............nskkssskksA...........","11":"...............ASsksssksSA...........","12":".......sD.21n..AADADDDADAA...........","13":".......sI.1nnn11AADADDAAA............","14":"..........nnnnnn1nAADAAn11111........","15":".........nnnnn12nnDI221111nnnDs......","16":"...........nnn1nnnnD21nnnnnnnIss.....","17":".............nn1nnnnDnnnnnnnADsS.....","18":"..............IvIIvvIIID..nA.........","19":".............DDIDDvIDDDA.............","20":"............DIDDAIDADIDDA............","21":"...........DIDDA.DIDA.DIDDA..........","22":"..........DIDDA...AA...DIDDA.........","23":".........DIDDA..........DIDDA........","24":".........AAAA............AAAA........","25":".........wqw..............wqw........","26":".........knn..............nnk........"},"c0":{"2":".....................................","3":".....................................","4":".....................................","5":".....................................","6":"................nnnnn................","7":"..............nn1nnn1nA..............","8":".............n12nnn1nnnA.............","9":".............n1nn11nnnAA.............","10":"...........IvIvvqqvvvIID.............","11":"...........DIDIIIvIIIDDA.............","12":".............nSssssssSnA.............","13":".............nskkssskksA.............","14":".............ASvqsssvqSA.............","15":".............AADADDDADAA.............","16":".............2AADADDAAA1.............","17":"............2n1nAADAAn1nn............","18":"............2n1nnnnD21nnn............","19":"...........21nn1nnnn11nnA............","20":"...........1nnIvIIvv1nnA.............","21":"..........1DIDDIDDsInnnA.............","22":"...........nssDDAIssnnADA............","23":"...........DsSDADIDDADIDDA...........","24":"..........DIDDADDIDDADDIDDA..........","25":"..........AAAAAAAAAAAAAAAAA..........","26":"...........wqn.........wqn..........."},"x0":{"10":".............ASvqsssvqSA.............","13":".............22nAADAAn21.............","14":"............221nnnss221nn............","15":"............211nnIssI1nnn............","16":".............1nnnDSSDnnnA............","17":"..............nnnnvv1nnA.............","18":"..............DnnAvInnAA.............","19":"..............DIDDIDDIA..............","20":"..............DIDDIDADIA............."},"x1":{"10":".............ASvqsssvqSA.............","13":".............22nAADAAn21.............","14":"............221nnnss221nn............","15":"............211nnIssI1nnn............","16":".............1nnnDSSDnnnA............","17":"..............nnnnvv1nnA.............","18":"..............DnnAvInnAA.............","19":"..............DIDDIDDIA..............","20":"..............DIDDIDADIA.............","26":"....................wqn.............."},"x2":{"10":".............ASvqsssvqSA.............","13":".............22nAADAAn21.............","14":"............221nnnss221nn............","15":"............211nnIssI1nnn............","16":".............1nnnDSSDnnnA............","17":"..............nnnnvv1nnA.............","18":"..............DnnAvInnAA.............","19":"..............DIDDIDDIA..............","20":"..............DIDDIDADIA.............","26":"..............wqn...................."},"p0":{"9":".............nsssssssssA.............","10":".............ASkkssskkSA............."}};
const TK_CABEZA = ["....nnnnn...","..nn1nnn1nA.",".n12nnn1nnnA",".n1nn11nnnAA","DIvvqqvvvIID","ADIIIvIIIDDA",".nSssssssSnA",".nskkssskksA",".ASsksssksSA",".AADADDDADAA","..AADADDAAA.","...nAADAAn.."];
const TK_PUNTOS = {"q":{"cadera":[17,19],"mano":[24,19],"nudo":[11,6]},"x":{"cadera":[17,19],"mano":[24,19],"nudo":[11,6]},"golpe":{"cadera":[17,20],"mano":[30,16],"nudo":[13,7]},"c":{"cadera":[19,21],"mano":[19,21],"nudo":[11,10]}};   // [columna, fila] sobre el sprite, según la pose
const tkNuevo = takNinja && !aBase('takichi');
if (tkNuevo) {
  const [x0, y0] = [8, 2];   // esquina del retrato
  CAPAS.cuerpoTakichi = L(Object.fromEntries(TANDA1_ROWS.takNinja.q0.map((r, i) => [i - y0, r.slice(x0, x0 + 20)]).filter(([i]) => i >= 0 && i < 22)));
  caraTakichi = () => grandeDe('tkCara2', 12, TK_CABEZA.length, TK_CABEZA);   // cabeza del Contador de muertes
}
// Cinta de la cabeza: dos puntas que flamean hacia atrás, en 8 cuadros guardados
const TK_CINTAS = {};
function cintaTakichi(k, corre, izq) {
  const id = k + (corre ? 'c' : '') + (izq ? 'i' : ''); if (TK_CINTAS[id]) return TK_CINTAS[id];
  const c = document.createElement('canvas'); c.width = 13; c.height = 13; const g = c.getContext('2d'), P = [];
  for (const [largo, y0, cae, fase, col] of [[8, 4, corre ? 0.15 : 0.55, 0, 'IvvDvIID'], [6, 5, corre ? 0.4 : 0.95, 2, 'DIIDID']]) for (let i = 0; i < largo; i++) P.push([i, Math.round(y0 + i * cae + Math.sin(k / 8 * TAU + i * 0.8 + fase) * (corre ? 1.1 : 0.6) * Math.min(1, i / 2)), CHAR[col[i]]]);
  const X = (i) => izq ? 1 + i : 11 - i;
  g.fillStyle = PALETA.tinta; for (const [i, y] of P) g.fillRect(X(i) - 1, y - 1, 3, 3);
  for (const [i, y, col] of P) { g.fillStyle = col; g.fillRect(X(i), y, 1, 1); }
  return (TK_CINTAS[id] = c);
}
if (tkNuevo) Renderer.prototype.dibujaTakichi = function (p, cx, cy, izq, moviendo, sw, sube) {
  const g = this.g, T = this.time, m = (b) => izq ? Math.PI - b : b;
  const corta = sw && sw.t > 0 && sw.tipo === 'tajoTakichi', desen = corta || (this.desenvTakichi && (this.desenvTakichi.get(p.id) || 0) > T);
  const canal = !!(p.flags & 4194304) && !corta, ges = this.clGesto(p, 'takichi');
  const pose = corta ? 'golpe' : canal ? 'c' : ges && (ges.s === 1 || ges.s === 2) && !desen ? 'x' : 'q';
  const fr = moviendo && (pose === 'q' || pose === 'x') ? [1, 0, 2, 0][Math.floor(T * 7) % 4] : 0, guino = pose === 'q' && !fr && (T + (p.x || 0) * 0.013) % 3.9 < 0.13;
  const im = t1('takNinja', guino ? 'p0' : pose + fr)[izq ? 'izq' : 'der'], lx = Math.round(cx) - 19, ly = Math.round(cy) - 20 - sube;
  const X = (c) => lx + (izq ? im.width - 2 - c : c + 1), Y = (r) => ly + 1 + r;
  const H = TK_PUNTOS[pose], cadera = [X(H.cadera[0]), Y(H.cadera[1])], mano = [X(H.mano[0]), Y(H.mano[1])], aV = m(canal ? Math.PI - 0.15 : Math.PI - 0.4);
  const vaina = () => { const v = katanaTakichiRot(aV, true); g.drawImage(v, cadera[0] - 19, cadera[1] - 19); };
  if (!canal) vaina();   // por detrás: vaina negra hacia atrás, mango adelante
  { const c = cintaTakichi(Math.floor(T * (moviendo ? 14 : 7)) % 8, moviendo, izq); g.drawImage(c, izq ? X(H.nudo[0]) - 1 : X(H.nudo[0]) - 11, Y(H.nudo[1]) - 4); }
  g.drawImage(im, lx, ly);
  if (canal) {   // agazapado, mano en el mango: la hoja asoma y brilla
    vaina(); const a = m(-0.15), k = 0.6 + 0.4 * Math.sin(T * 26);
    g.fillStyle = PALETA.pergamino2; for (let i = 1; i <= 4; i++) g.fillRect(Math.round(cadera[0] + Math.cos(a) * i), Math.round(cadera[1] + Math.sin(a) * i), 1, 1);
    g.globalAlpha = k * (this.alphaPj || 1); g.fillStyle = PALETA.magia; g.fillRect(cadera[0] - 1, cadera[1] - 2, 3, 1); g.fillRect(cadera[0], cadera[1] - 3, 1, 3); g.globalAlpha = this.alphaPj || 1;
  }
  if (!desen) return;
  const A = this.alphaPj || 1; let a = 0.85, t = -1;
  if (corta) { t = 1 - sw.t / sw.T; a = t < 0.2 ? 0.85 - 2.65 * (t / 0.2) : -1.8 + 3.2 * Math.min(1, (t - 0.2) / 0.3); }
  if (t >= 0 && t < 0.2) { g.globalAlpha = (1 - t / 0.2) * A; this.linea(cadera[0], cadera[1], mano[0], mano[1] - 4, PALETA.pergamino2, 0, 1, 1); g.globalAlpha = A; }   // destello del desenvaine
  if (t >= 0.2 && t < 0.75) {   // estela morada del corte
    const f = 1 - (t - 0.2) / 0.55, [u0, u1] = izq ? [m(a), m(-1.8)] : [-1.8, a], i0 = Math.min(u0, u1), i1 = Math.max(u0, u1);
    g.globalAlpha = 0.45 * f * A; this.arc(mano[0], mano[1], 13, i0, i1, PALETA.vacio2, 4); g.globalAlpha = 0.85 * f * A; this.arc(mano[0], mano[1], 15, i0, i1, PALETA.magia, 2); this.arc(mano[0], mano[1], 16, i0, i1, PALETA.pergamino2, 1); g.globalAlpha = A;
  }
  const h = katanaTakichiRot(m(a)); g.drawImage(h, mano[0] - 19, mano[1] - 19);
};
