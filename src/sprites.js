// =====================================================================
//  SPRITES — todo el arte del juego escrito como texto (1 carácter = 1 píxel).
//  Los caracteres se traducen con CHAR (palette.js). '.' = transparente.
//  x / X / z = color del jugador (sombra / base / luz).
//  Los contornos de tinta se agregan solos al construir cada sprite.
// =====================================================================


// ------------------------------------------------------------------ personaje (20x22, mira a la derecha)
const BASE = [
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................',
  '.......mWWWW........',
  '......mWWWWWW.......',
  '.....WWWPPPPPW......',
  '.....WWPPkPPkP......',
  '.....WWPPkPPkP......',
  '......WPPPPPPP......',
  '......pPPPPPPp......',
  '.......pppppp.......',
  '......xXXXXXXx......',
  '.....PxXzXXXXxP.....',
  '.....pxXzXXXXxp.....',
  '......wwwwOwww......',
  '......xXXXXXXx......',
  '.......WW..WW.......',
  '.......WW..WW.......',
  '......www..www......',
];
// Piernas al caminar (reemplazan filas 19-21)
const PIERNAS_PASO = {
  19: '.......WW..WW.......',
  20: '......WW....WW......',
  21: '.....www....www.....',
};

const L = (rows) => rows; // marcador de capa (filas faltantes = transparentes)

const CAPAS = {
  // ---------------- Mago
  sombreroMago: L({
    0: '............n.......',
    1: '...........nn.......',
    2: '..........nvn.......',
    3: '.........nvnn.......',
    4: '........nvnnn.......',
    5: '.......nvnnyn.......',
    6: '......nvnnnnnn......',
    7: '....nvvnnnnnnnnn....',
  }),
  sombreroMaidas: L({   // Seba (05-11): más alto y de ala más ancha, con estrellas
    0: '..........y.........',
    1: '..........nv........',
    2: '.........nvny.......',
    3: '.........nvnn.......',
    4: '........nvnnnn......',
    5: '.......nvnynnn......',
    6: '......nvnnnnnnn.....',
    7: '..nnvvvnnnnnnnnnnn..',
    8: '...nn........nnn....',
  }),
  bandaMago: L({ 6: '......nOOOOOOn......' }),
  bandaMaidas: L({ 6: '......nOOyOOOOn.....' }),
  tunicaMago0: L({
    14: '......xXXXXXXx......',
    15: '.....PxXzXXXXxP.....',
    16: '.....pxXzXXXXxp.....',
    17: '......xXzXXXXx......',
    18: '.....xXXzXXXXXx.....',
    19: '.....xXXzXXXXXx.....',
    20: '.....xxXXXXXXxx.....',
    21: '......ww....ww......',
  }),
  tunicaMago1: L({
    14: '......xOOOOOOx......',
    15: '.....PxXzXXXXxP.....',
    16: '.....pxXzOXXXxp.....',
    17: '......xXzOXXXx......',
    18: '.....xXXzOXXXXx.....',
    19: '.....xXXzOXXXXx.....',
    20: '.....OOOOOOOOOO.....',
    21: '......ww....ww......',
  }),
  arbolFuego: L({ 6: '......nffffffn......', 20: '.....ffffffffff.....' }),
  arbolRayo: L({ 6: '......nccccccn......', 16: '..........y.........', 17: '.........yy.........', 18: '..........y.........' }),

  // ---------------- Caballero
  cascoSimple: L({
    5: '........cBBb........',
    6: '.......cBBBBb.......',
    7: '......cBBBBBBb......',
    8: '.....bBBBBBBBb......',
    9: '.....bb....B........',
  }),
  yelmo: L({
    5: '........cBBb........',
    6: '.......cBBBBb.......',
    7: '......cBBBBBBb......',
    8: '.....cBBBBBBBBb.....',
    9: '.....BBBBkkkkkb.....',
    10: '.....BBBBBkBkBb.....',
    11: '.....bBBBBBBBBb.....',
    12: '......bBBBBBBb......',
    13: '.......bbbbbb.......',
  }),
  malla: L({
    14: '......BxXXXXxB......',
    15: '.....bBxXzXXxBb.....',
    16: '.....PBxXzXXxBP.....',
    17: '......wwwwOwww......',
    18: '......bxXXXXxb......',
    19: '.......bB..bB.......',
    20: '.......bB..bB.......',
    21: '......www..www......',
  }),
  placas: L({
    14: '.....cBxXXXXxBb.....',
    15: '....cBBxXzXXxBBb....',
    16: '.....PBxXzXXxBP.....',
    17: '......bbbbObbb......',
    18: '......bxXXXXxb......',
    19: '.......cB..cB.......',
    20: '.......bB..bB.......',
    21: '......bbb..bbb......',
  }),
  arbolBarbaro: L({
    3: '....q..........q....',
    4: '....qq........qq....',
    5: '.....qq......qq.....',
    6: '......q......q......',
    14: '.....mWmWmWmWm......',
  }),
  arbolReal: L({
    2: '.........eR.........',
    3: '........eRR.........',
    4: '........RRr.........',
  }),
  escudoReal: L({
    14: '...OyyyO............',
    15: '...OXzXO............',
    16: '...OXzXO............',
    17: '...OXXXO............',
    18: '....OXO.............',
    19: '.....O..............',
  }),

  // ---------------- Arquero
  capucha: L({
    5: '........gGGG........',
    6: '.......gGlGGG.......',
    7: '......gGlGGGGG......',
    8: '.....gGG.....G......',
    9: '.....gG.............',
    10: '.....gG.............',
    11: '......g.............',
  }),
  chalecoCuero: L({
    14: '......mXXXXXXW......',
    15: '.....PmXzXXXXWP.....',
    16: '.....pmXzXXXXWp.....',
    17: '......wwwwOwww......',
  }),
  carcaj: L({
    10: '...e.e..............',
    11: '...WmW..............',
    12: '...WmW..............',
    13: '...WmW..............',
    14: '...WmW..............',
    15: '....W...............',
  }),
  capa: L({
    14: '.....gG.............',
    15: '....gGG.............',
    16: '....gGG.............',
    17: '...gGGG.............',
    18: '...gGGG.............',
    19: '...ggGG.............',
    20: '....gg..............',
  }),
  arbolCazador: L({ 2: '............e.......', 3: '...........ee.......', 4: '...........e........' }),
  arbolTrampero: L({ 14: '.....mWmWmWmWm......', 17: '....mW..............' }),

  // ---------------- Nigromante
  cogulla: L({
    5: '........nnnn........',
    6: '.......n1nnnn.......',
    7: '......n1nnnnnn......',
    8: '.....n1nkkkkkn......',
    9: '.....n1klkklkn......',
    10: '.....n1kkkkkkn......',
    11: '......n1kkkkkn......',
    12: '......n1kkkkn.......',
    13: '.......nnnnnn.......',
  }),
  tunicaOscura: L({
    14: '......n1nnnnnn......',
    15: '.....qn1nXnnnnq.....',
    16: '.....qn1nXnnnnq.....',
    17: '......n1nXnnnn......',
    18: '.....n1nnXnnnnn.....',
    19: '.....n1nnXnnnnn.....',
    20: '.....nnnnnnnnnn.....',
    21: '......kk....kk......',
  }),
  mantoHuesos: L({
    14: '.....q4qnnnnq4q.....',
    15: '.....qn1qqqnnnq.....',
    16: '.....qn1qkqnnnq.....',
    17: '......n1nqnnnn......',
  }),
  arbolNigromaster: L({ 3: '........q.q.q.......', 4: '........qqqqq.......' }),
  arbolBrujo: L({ 9: '........v..v........', 18: '.......v...v........' }),
};


// ================= LOLA: capas de los héroes =================
Object.assign(CAPAS, {
  // ---------------- The Beast (bestia mamífera)
  pelajeCabeza: L({
    4: '.....W.....W........',
    5: '....WmW...WmW.......',
    6: '....WmmWWWWmmW......',
    7: '...WmmmmmmmmmmW.....',
    8: '...WmmmmmmmmmmW.....',
    9: '...WmemmmmmemmW.....',
    10: '...WmmmmmmmmmmW.....',
    11: '....WmmPPPPPmmw.....',
    12: '....WmPPPkPPPw......',
    13: '.....WqPPPPqPw......',
  }),
  cuernosBestia: L({
    2: '..q.........q.......',
    3: '..qq.......qq.......',
    4: '...qq.....qq........',
  }),
  pelajeCuerpo: L({
    14: '...WmmmmmmmmmmW.....',
    15: '..WmmmmmmmmmmmmW....',
    16: '..PWmXXXXXXXmmWP....',
    17: '..qWwwwwOwwwwwWq....',
    18: '...WmmmmmmmmmmW.....',
    19: '....WmmW...WmmW.....',
    20: '....WmmW...WmmW.....',
    21: '...wwww....wwww.....',
  }),
  collarBestia: L({ 14: '...WyOyOyOyOymW.....' }),

  // ---------------- Lire (elfa verde arquera)
  orejasElfa: L({ 7: '..............P.....', 8: '.............PP.....' }),
  // Seba (05-11): pelo largo y rubio de elfa que cae por la espalda, peinado alto
  peloElfa: L({
    3: '.........yy.........',
    4: '........yOyy........',
    5: '.......yOyyyy.......',
    6: '......yOOyyyyy......',
    7: '.....yOOOyyyyyy.....',
    8: '.....OOOy....y......',
    9: '....oOO.............',
    10: '....oOO.............',
    11: '....oOO.............',
    12: '....oO..............',
    13: '...ooO..............',
    14: '...oO...............',
    15: '...oo...............',
  }),
  capuchaElfa: L({
    4: '.........gG.........',
    5: '........gGGG........',
    6: '.......gGlGGG.......',
    7: '......gGlGGGGG......',
    8: '.....gGG.....G......',
    9: '.....gG.............',
    10: '.....gG.............',
    11: '......g.............',
  }),
  tunicaElfa: L({
    14: '......GXXXXXXG......',
    15: '.....PGXzXXXXGP.....',
    16: '.....pGXzXXXXGp.....',
    17: '......wwwwOwww......',
    18: '......gGGGGGGg......',
    19: '.......gG..gG.......',
  }),
  diademaElfa: L({ 7: '......l.G.l.G.......', 8: '.....gGl.....l......' }),   // hojas en el pelo

  // ---------------- Maidas (mago de la realeza)
  coronaMaidas: L({
    4: '........y.y.y.......',
    5: '........yeyey.......',
    6: '.......OOOOOOO......',
  }),
  capaReal: L({
    14: '....R...............',
    15: '...rRR..............',
    16: '...rRR..............',
    17: '..rRRR..............',
    18: '..rRRR..............',
    19: '..rrRR..............',
    20: '...rr...............',
  }),
});

// ================= LOLA: Monh y bandidos =================
Object.assign(CAPAS, {
  // Monh: curandero vagabundo
  capuchaMonh: L({
    4: '........RRRR........',
    5: '.......RqqqqR.......',
    6: '......RqqqqqqR......',
    7: '.....RqqqqqqqqR.....',
    8: '.....RqP.....R......',
    9: '.....RqP............',
    10: '.....RqP............',
    11: '......RP............',
  }),
  barbaMonh: L({ 11: '.......4444.........', 12: '.......44444........', 13: '........444.........' }),
  tunicaMonh: L({
    14: '......RqqqqqqR......',
    15: '.....PRqqRyRqRP.....',   // Seba (09-11): cruz suiza dorada (brazos iguales) sobre fondo carmesí
    16: '.....pRqqyyyqRp.....',
    17: '......RqqRyRqR......',
    18: '.....RqqPqqqqqR.....',
    19: '.....RqqqqqqPqR.....',
    20: '.....RqPqqqPqqR.....',
    21: '......RR....RR......',
  }),
  collarCuentas: L({ 14: '......RyRyRyRR......' }),
  // Bandidos
  panuelo: L({ 6: '......RRRRRR........', 7: '.....RReRRRRR.......', 8: '....R...............' }),
  mascara: L({ 11: '.......RRRRR........', 12: '.......RRRRR........' }),
  harapos: L({
    14: '......XwXXwX........',
    15: '.....PXzXXXXwP......',
    16: '.....pXzXwXXXp......',
    17: '......wwwwOww.......',
    18: '......XwX.XwX.......',
  }),
  cinturonBombas: L({ 17: '.....nwnwOwnwn......' }),
  capuchaGris: L({
    5: '........2222........',
    6: '.......23222........',
    7: '......2322222.......',
    8: '.....222.....2......',
    9: '.....22.............',
    10: '.....22.............',
  }),
  escudoFrente: L({
    13: '..............BBB...',
    14: '.............BcBBb..',
    15: '.............BcOBb..',
    16: '.............BcOBb..',
    17: '.............BcBBb..',
    18: '..............BBb...',
    19: '...............b....',
  }),
});
// Apariencia por clase: capas traseras, cuerpo por nivel de ropa, cabeza por nivel, árbol.
const APARIENCIA = {
  aldeano: { back: [], cuerpo: [[], []], cabeza: [[], []] },
  mago: {
    back: [],
    cuerpo: [['tunicaMago0'], ['tunicaMago1']],
    cabeza: [['sombreroMago'], ['sombreroMago', 'bandaMago']],
    arbol: { fuego: ['arbolFuego'], rayo: ['arbolRayo'] },
  },
  caballero: {
    back: [],
    cuerpo: [['malla'], ['placas']],
    cabeza: [['cascoSimple'], ['yelmo']],
    arbol: { barbaro: ['arbolBarbaro'], real: ['arbolReal', 'escudoReal'] },
  },
  arquero: {
    back: [['carcaj'], ['capa', 'carcaj']],
    cuerpo: [['chalecoCuero'], ['chalecoCuero']],
    cabeza: [['capucha'], ['capucha']],
    arbol: { cazador: ['arbolCazador'], trampero: ['arbolTrampero'] },
  },
  nigromante: {
    back: [],
    cuerpo: [['tunicaOscura'], ['tunicaOscura', 'mantoHuesos']],
    cabeza: [['cogulla'], ['cogulla']],
    arbol: { nigromaster: ['arbolNigromaster'], brujo: ['arbolBrujo'] },
  },
};


Object.assign(CAPAS, {
  peloLoco: L({   // Seba (05-11): pelo chamuscado y disparado para todos lados
    2: '.....y....f..y......',
    3: '...o..y.o.y.o..y....',
    4: '....oyoyoyoyoyo.....',
    5: '...oyOyOyOyOyOyo....',
    6: '..oOyOOOOOOOOyOo....',
    7: '...oO.......Oo......',
    8: '....O...............',
  }),
  gafas: L({ 9: '.....bcbbbbcbb......', 10: '.....bbb.bbb........' }),
  chalecoBombas: L({
    14: '......wXXXXXXw......',
    15: '.....PwnXznXnwP.....',
    16: '.....pwXXXXXXwp.....',
    17: '......nwnwOwnwn.....',
    18: '......xXXXXXXx......',
  }),
  ojosLocos: L({ 8: '........k....k......', 9: '.........kq.qk......', 10: '............q.......' }),
  sonrisaLoca: L({ 12: '........kqqqk.......' }),
  hollin: L({ 11: '.......1..1.........', 12: '........1...........' }),
});

// Rasho (Seba 28-10): dios del trueno sin barba, pelo de rayo, ojos de rayo, rayos en las manos.
// De la cintura para abajo es una nube gris de tormenta (el render le agrega bolas que laten).
Object.assign(CAPAS, {
  peloRayo: L({
    2: '.......y.....y......',
    3: '......yy..y.yy......',
    4: '.....yOy.yyyOy.y....',
    5: '....yOOyyOOyOOyy....',
    6: '....yOOOOOOOOOOy....',
    7: '.....yOOOOOOOOy.....',
    8: '.....OyO.....Oy.....',
    9: '.....Oy.............',
    10: '.....yO.............',
  }),
  ojosRayo: L({ 9: '.........c..c.......', 10: '.........y..y.......' }),
  pechoRayo: L({ 14: '..........y.........', 15: '.....c...y....c.....', 16: '.....c....y...c.....' }),
  nubeCuerpo: L({
    17: '....33433443333.....',
    18: '...3344444433443....',
    19: '..334444433444433...',
    20: '..2333333333333332..',
    21: '..2222222222222.....',
  }),
});

// Takichi (Seba 28-10): samurái errante sombrío, capucha y capa morado oscuro, ojos morados, cicatriz, dos sables.
Object.assign(CAPAS, {
  capuchaSombria: L({
    4: '.......nnnn.........',
    5: '......nnvnnn........',
    6: '.....nnnnnnnn.......',
    7: '.....nnnnnnnnn......',
    8: '.....nnn.e...nn.....',
    9: '.....nn..v..v.......',
    10: '.....nn..e..v.......',
    11: '......n...e.........',
  }),
  kimonoSombrio: L({
    14: '......12333321......',
    15: '.....P1v3333v1P.....',
    16: '.....p12v33v21p.....',
    17: '......vvvvXvvv......',
    18: '......11222211......',
  }),
  capaRota: L({
    12: '....nn........nn....',
    13: '....nvn......nvn....',
    14: '....nn........nn....',
    15: '....n..........n....',
    16: '....n..........n....',
    17: '....n..........n....',
    18: '....n..........n....',
    19: '....n.n......n.n....',
    20: '.....n.........n....',
  }),
});

// Aracnida (Seba 28-10): mujer araña, 4 patas de araña desde la espalda, ojos múltiples rojos, negro y morado oscuro.
Object.assign(CAPAS, {
  patasArana: L({
    6: '..n..............n..',
    7: '...n............n...',
    8: '..n.n..........n.n..',
    9: '.n...n........n...n.',
    10: 'n....nn......nn....n',
    11: 'n.....n......n.....n',
    12: '......n......n......',
    13: '.....n........n.....',
    14: '....n..........n....',
    15: '...n............n...',
    16: '..n..............n..',
  }),
  peloArana: L({
    5: '.......nnnnn........',
    6: '......nnnnnnn.......',
    7: '.....nnnnnnnnn......',
    8: '.....nn.....nnn.....',
    9: '.....n.......n......',
    10: '.....n.......n......',
    11: '.....nn.....n.......',
  }),
  ojosArana: L({
    8: '.........e..e.......',
    9: '........e....e......',
    10: '.........e..e.......',
  }),
  corseArana: L({
    14: '......nvvvvvvn......',
    15: '.....PnvnvvnvnP.....',
    16: '.....pnvvnnvvnp.....',
    17: '......nnnnXnnn......',
    18: '......n1111111......',
  }),
});

// (Seba 28-11, V11.7: la apariencia de Kazaro ahora sale de su modelo grande, más abajo)

// Trelgon (Seba 28-10): troll de musgo — piel verde, musgo en los hombros, colmillos de abajo, ojos ámbar, más ancho que los demás.
Object.assign(CAPAS, {
  cabezaTroll: L({
    5: '........gggg........',
    6: '.......gllllg.......',
    7: '......glllllGg......',
    8: '.....glllllllGg.....',
    9: '.....gGgggGgggGg....',
    10: '.....glGyGllyGlGg...',
    11: '.....gllllllllGg....',
    12: '......gGqGGGGqGg....',
    13: '.......gGGGGGGg.....',
  }),
  cuerpoTroll: L({
    13: '...ggg.gGGGGGg.ggg..',
    14: '..gGlGgllllllgGlGg..',
    15: '..gllGlXzllllGllGg..',
    16: '.gllGGlllXzllGGllGg.',
    17: '.gGG.gllllXzlGg.GGg.',
    18: '.gGg.wwwXXXXXww.gGg.',
    19: '.ggg..gxXXXXxGg.ggg.',
    20: '......gGG..GGg......',
    21: '.....gggg..gggg.....',
  }),
  cuerpoTrollPaso: L({
    20: '.....gGG....GGg.....',
    21: '....gggg....gggg....',
  }),
});

Object.assign(APARIENCIA, {
  trelgon: {
    piel: { P: 'l', p: 'G', W: 'g', m: 'G', w: 'g' },
    back: [],
    cuerpo: [['cuerpoTroll'], ['cuerpoTroll']],
    cabeza: [['cabezaTroll'], ['cabezaTroll']],
    paso: 'cuerpoTrollPaso',
  },
  aracnida: {
    back: [['patasArana'], ['patasArana']],
    cuerpo: [['corseArana'], ['corseArana']],
    cabeza: [['peloArana', 'ojosArana'], ['peloArana', 'ojosArana']],
  },
  takichi: {
    back: [['capaRota'], ['capaRota']],
    cuerpo: [['kimonoSombrio'], ['kimonoSombrio']],
    cabeza: [['capuchaSombria'], ['capuchaSombria']],
  },
  rasho: {
    back: [],
    cuerpo: [['pechoRayo', 'nubeCuerpo'], ['pechoRayo', 'nubeCuerpo']],
    cabeza: [['peloRayo', 'ojosRayo'], ['peloRayo', 'ojosRayo']],
  },
  biteroi: {   // Seba (05-11): bombardero loco, sin lentes; ojos desorbitados, sonrisa y hollín
    back: [],
    cuerpo: [['chalecoBombas', 'hollin'], ['chalecoBombas', 'hollin']],
    cabeza: [['peloLoco', 'ojosLocos', 'sonrisaLoca'], ['peloLoco', 'ojosLocos', 'sonrisaLoca']],
  },
  monh: {
    back: [],
    cuerpo: [['tunicaMonh', 'collarCuentas'], ['tunicaMonh', 'collarCuentas']],   // Seba (05-11): sanador, monje de blanco con bordes rojos
    cabeza: [['capuchaMonh'], ['capuchaMonh']],
  },
  escuincle:  { back: [], cuerpo: [['harapos'], ['harapos']], cabeza: [['panuelo'], ['panuelo', 'mascara']] },
  escudero:   { back: [], cuerpo: [['malla', 'escudoFrente'], ['placas', 'escudoFrente']], cabeza: [['cascoSimple'], ['yelmo']] },
  ballestero: { back: [['carcaj'], ['capa', 'carcaj']], cuerpo: [['chalecoCuero'], ['chalecoCuero']], cabeza: [['capuchaGris'], ['capuchaGris', 'mascara']] },
  saqueador:  { back: [], cuerpo: [['harapos', 'cinturonBombas'], ['harapos', 'cinturonBombas']], cabeza: [['panuelo', 'mascara'], ['panuelo', 'mascara']] },
  mercenario: { back: [], cuerpo: [['placas'], ['placas']], cabeza: [['yelmo'], ['yelmo', 'arbolBarbaro']] },
  caudillo:   { back: [['capaReal'], ['capaReal']], cuerpo: [['placas', 'collarBestia'], ['placas', 'collarBestia']], cabeza: [['yelmo', 'arbolBarbaro'], ['yelmo', 'arbolBarbaro']] },
  beast: {
    back: [],
    cuerpo: [['pelajeCuerpo'], ['pelajeCuerpo', 'collarBestia']],
    cabeza: [['pelajeCabeza'], ['pelajeCabeza', 'cuernosBestia']],
  },
  lire: {
    back: [['carcaj'], ['capa', 'carcaj']],
    cuerpo: [['tunicaElfa'], ['tunicaElfa']],
    cabeza: [['peloElfa', 'orejasElfa', 'diademaElfa'], ['peloElfa', 'orejasElfa', 'diademaElfa']],   // Seba (05-11): sin capucha, se ve su pelo de elfa
  },
  maidas: {
    back: [[], ['capaReal']],
    cuerpo: [['tunicaMago1'], ['tunicaMago1']],
    cabeza: [['sombreroMaidas', 'bandaMaidas'], ['sombreroMaidas', 'bandaMaidas', 'coronaMaidas']],
  },
});

// ------------------------------------------------------------------ armas (12x12, punta a la derecha)
// g = punto de agarre (columna, fila) que va en la mano.
const ARMAS_SPR = {
  puno: { g: [-2, 6], rows: [
    '............', '............', '............', '............',
    '............', '..PPp.......', '.PPPPp......', '..ppp.......',
    '............', '............', '............', '............'] },
  horca: { g: [3, 6], rows: [
    '............', '............', '............', '............',
    '........2333', '........2...', 'mmmmmmmm2333', '........2...',
    '........2333', '............', '............', '............'] },
  espada1: { g: [1, 6], rows: [
    '............', '............', '............', '............',
    '...2........', '...24444444.', 'WWW233333334', '...2........',
    '............', '............', '............', '............'] },
  espada2: { g: [1, 6], rows: [
    '............', '............', '............', '............',
    '...O........', '...Occccccc.', 'www0BBBBBBBc', '...O........',
    '............', '............', '............', '............'].map(r => r.replace('0', 'O')) },
  espada3: { g: [1, 5], rows: [
    '............', '............', '............', '...y........',
    '...ycccccc..', 'wwweBBBBBBBc', '...ybbbbbb..', '...y........',
    '............', '............', '............', '............'] },
  baston1: { g: [3, 6], rows: [
    '............', '............', '............', '............',
    '..........o.', '.........ofo', 'mmmmmmmmmfyf', '.........ofo',
    '..........o.', '............', '............', '............'] },
  baston2: { g: [3, 6], rows: [
    '............', '............', '............', '............',
    '..........4.', '.........4cB', 'WWWWWWWWWcc4', '.........BcB',
    '..........B.', '............', '............', '............'] },
  baston3: { g: [3, 6], rows: [
    '............', '............', '............', '............',
    '.........y.y', '.........vqv', 'OOOOOOOOyvvv', '.........vvv',
    '.........y.y', '............', '............', '............'] },
  arco1: { g: [4, 6], rows: [
    '............', '.mW.........', '.q.m........', '.q..W.......',
    '.q..W.......', '.q...m......', '.q..wm......', '.q...m......',
    '.q..W.......', '.q..W.......', '.q.m........', '.mW.........'] },
  arco2: { g: [4, 6], rows: [
    '.O..........', '.WW.........', '.q.W........', '.q..W.......',
    '.q..W.......', '.q...W......', '.q..wW......', '.q...W......',
    '.q..W.......', '.q..W.......', '.q.W........', '.WW.........'].concat([]).slice(0, 12) },
  arco3: { g: [4, 6], rows: [
    '.y..........', '.lG.........', '.q.G........', '.q..l.......',
    '.q..G.......', '.q...G......', '.q..yG......', '.q...G......',
    '.q..G.......', '.q..l.......', '.q.G........', '.lG.........'] },
  varita: { g: [2, 6], rows: [
    '............', '............', '............', '............',
    '............', '........l...', 'pqqqqqq4ll..', '........l...',
    '............', '............', '............', '............'] },
  baculoHueso: { g: [3, 6], rows: [
    '............', '............', '............', '............',
    '.........qq.', '........qqqq', 'qqqqqqqqqkqk', '........qqqq',
    '.........q.q', '............', '............', '............'] },
  // Lanza-espada de Kazaro: bastón largo de madera con cuchilla de acero al final
  // Seba (29-10): cuchilla más larga, que sobrepase levemente su cabeza
  lanzaKazaro: { g: [2, 6], rows: [
    '...............', '...............', '...............', '...............',
    '...............', '.......3ccccc..', 'mWWWWWW34cccc4q', '.......3ccccc..',
    '...............', '...............', '...............', '...............'] },
  garras: { g: [1, 6], rows: [
    '............', '............', '............', '........q...',
    '.....PPPqq..', '...PPPPP....', '..PPPPPPPqq.', '...PPPPP....',
    '.....PPPqq..', '........q...', '............', '............'] },
  bastonFarol: { g: [3, 6], rows: [
    '............', '............', '............', '.........ww.',
    '........wyyw', '........wyfw', 'mmmmmmmmmwyw', '.........ww.',
    '............', '............', '............', '............'] },
  daga: { g: [1, 6], rows: [
    '............', '............', '............', '............',
    '............', '...3........', 'WW2444......', '...3........',
    '............', '............', '............', '............'] },
  hacha: { g: [1, 6], rows: [
    '............', '............', '............', '.........44.',
    '........4334', '........4334', 'mmmmmmmmm334', '........4334',
    '.........44.', '............', '............', '............'] },
  ballestaMano: { g: [1, 6], rows: [
    '............', '............', '............', '.......3....',
    '......3.....', '.....3......', 'WWWWWWWWWe..', '.....3......',
    '......3.....', '.......3....', '............', '............'] },
  // Sin arma en la mano (Aracnida ataca con las patas de la espalda)
  ninguna: { g: [1, 6], rows: ['............', '............', '............', '............', '............', '............', '............', '............', '............', '............', '............', '............'] },
  // Pata de araña con garra (Aracnida)
  patas: { g: [1, 6], rows: [
    '............', '............', '........n...', '.......nvn..',
    '......nvn...', '....nnvn....', 'PPnnvnn.....', '.......n....',
    '........nq..', '.........q..', '............', '............'] },
  // Un sable por mano (Takichi, Seba 28-10)
  sable1: { g: [1, 6], rows: [
    '............', '............', '............', '............',
    '............', '...y........', 'PPwy44444443', '...y........',
    '............', '............', '............', '............'] },
  // Trelgon: mazo de tronco con raíces y piedras incrustadas
  mazo: { g: [1, 6], rows: [
    '............', '........ww..', '.......wWmw.', '......wW3Ww.',
    '.....wWmW4mw', '..wwwwWmWWmw', 'wWWWWWWW3Wmw', '..wwwwWmWWWw',
    '......wW3mWw', '.......wWgw.', '........g...', '............'] },
  sable: { g: [1, 6], rows: [
    '............', '..........4.', '........43..', '......43....',
    '....43......', '..y43.......', 'PPwy44444444', '............',
    '............', '............', '............', '............'] },
  rayoMano: { g: [1, 5], rows: [
    '............', '............', '............', '......yy....',
    '...yyyy.....', 'PPyyyyyyyy..', '.....yyyy...', '....yy......',
    '...y........', '............', '............', '............'] },
  bombaMano: { g: [1, 6], rows: [   // Seba (05-11): bomba grande con la mecha encendida, siempre en la mano
    '........y...', '.......fyf..', '........f...', '.......W....',
    '.....11W11..', '....1342111.', 'PP.13421111n', '...12221111n',
    '...1111111nn', '....11111nn.', '.....nnnn...', '............'] },
  baculoAlmas: { g: [3, 6], rows: [
    '............', '............', '............', '..........l.',
    '.........lGl', '.........GqG', 'nnnnnnnnnlGl', '..........l.',
    '............', '............', '............', '............'] },
};

// ------------------------------------------------------------------ invocaciones y objetos
const OTROS = {
  esqueleto: [
    '....qqqq....', '...qqqqqq...', '...qkqqkq...', '...qqqqqq...',
    '....qkqk....', '.....qq.....', '...qqqqqq...', '..q.qkqk.q..',
    '..q.qqqq.q..', '....qkqk....', '.....qq.....', '....q..q....',
    '....q..q....', '...qq..qq...'],
  // Gólem (Seba 28-10): más grande e imponente, levemente más alto que un jugador; ojos y runa en el pecho color magia
  // Seba (05-12): gólem de Karilthal, mezcla de hueso y piedra — cráneo, hombreras y costillas de hueso sobre bloques de piedra, núcleo y runas verdes (brillan en el render)
  golem: [
    '..........kkkkkk..........',
    '.........kqqqqqPk.........',
    '........kqqqqqqqPk........',
    '........kqkkqqkkPk........',
    '........kqqqkkqqPk........',
    '.........kqkqkqPk.........',
    '....kkkkk2kkkkk2kkkkk.....',
    '...kqqPk4433333322kPqqk...',
    '..kqPq4kk433333332kk2Pqk..',
    '..k43334k4kqkqkqk2k23332k.',
    '.k433332k4kkkkkkk2k233332k',
    '.k43332k43kqjjqk32k23332k.',
    '.k4332kk43kjuujk32kk2332k.',
    '.k432k.k43kqjjqk32k.k32k..',
    '.k432k.k433kkkk332k..k32k.',
    '.kj32k.kk4333333322k.kj2k.',
    '.k3j22k.k443333322kk.k2j2k',
    '..k2221kk2222222221kk1221k',
    '..kqq11kk22j222j221k.k1qqk',
    '...kkkkk.k3332k332k..kkkk.',
    '.........k4322k4322k......',
    '........k44322k44322k.....',
    '........k4j322k4j322k.....',
    '.......k443322k443322k....',
    '.......k4q3322kk4q3322k...',
    '......kk333222kk333222kk..',
    '......k1111111kk1111111k..',
    '......kkkkkkkkkkkkkkkkkk..',
  ],
  // Seba (30-10): dragón más vistoso — alas que aletean (2 cuadros), cuernos dorados, vientre dorado, ojo negro
  dragon: [
    ['......rr..........rr..........', '.....rRRr........rRRr.........', '....rRReRr......rRReRr........', '...rRReeRRr....rRReeRRr.......', '..rRReeeRRRr..rRReeeRRRr......', '..rReeeeRRRRrrRReeeeRRRr..o.o.', '...rrRRRRRRRRRRRRRRRRrr..oOoO.', '......rRRRRRRRRRRRRRRRr.rRRRRr', '.....rRRRyyyyyyyRRRRRRrRRRyRkR', '....rRRyyyyyyyyyyRRRRRRRRRRRRR', '...rRRRyyyyyyyyyRRRRRRRRRRqRqR', '..rRR.rRRRRRRRRRRRr..rRRRRRr..', '.rR...rRr..rRr..rRr...rrrr....', 'rR....rRr..rRr..rRr...........', 'r....rRqr.rRqr.rRqr...........'],
    ['..............................', '..............................', '..............................', '..rrrr..........rrrr..........', '.rRRRRrr......rrRRRRr.........', 'rRReeeRRrr..rrRReeeRRr....o.o.', '...rrRRRRRRRRRRRRRRRRrr..oOoO.', '......rRRRRRRRRRRRRRRRr.rRRRRr', '.....rRRRyyyyyyyRRRRRRrRRRyRkR', '....rRRyyyyyyyyyyRRRRRRRRRRRRR', '...rRRRyyyyyyyyyRRRRRRRRRRqRqR', '..rRR.rRRRRRRRRRRRr..rRRRRRr..', '.rR...rRr..rRr..rRr...rrrr....', 'rR....rRr..rRr..rRr...........', 'r....rRqr.rRqr.rRqr...........'],
  ],
  lobo: [
    ['..........3..3..', '.........33333..', '.33......3k33qk.', '3233333333333333', '.2233333333333..', '..223322223322..', '..3..3....3..3..', '..2..2....2..2..'],
    ['..........3..3..', '.........33333..', '.33......3k33qk.', '3233333333333333', '.2233333333333..', '..223322223322..', '...3.3...3..3...', '...2..2..2...2..'],
  ],
  caballo: [
    ['.......................ww.....', '......................wWWw....', '.....................wWmmWw...', '....................wWmmmmWw..', '...................wWmmmkmmWw.', '...................wWmmmmmmmmw', '..................wWmmmWwwwwww', '..www............wWmmmw.......', '.wWWWw..........wWmmmw........', 'wWWwWWw.........wWmmmw........', '.w..wWWwwwwwwwwwWmmmmw........', '.....wWmmmmmmmmmmmmmmw........', '.....wWmXXXXXXzmmmmmmw........', '.....wWmmXXXXzmmmmmmw.........', '.....wWmmmmmmmmmmmmmw.........', '......wWw.wWw...wWw.wWw.......', '......wWw.wWw...wWw.wWw.......', '......wWw.wWw...wWw.wWw.......', '......wmw.wmw...wmw.wmw.......', '......ww..ww....ww..ww........'],
    ['.......................ww.....', '......................wWWw....', '.....................wWmmWw...', '....................wWmmmmWw..', '...................wWmmmkmmWw.', '...................wWmmmmmmmmw', '..................wWmmmWwwwwww', '..www............wWmmmw.......', '.wWWWw..........wWmmmw........', 'wWWwWWw.........wWmmmw........', '.w..wWWwwwwwwwwwWmmmmw........', '.....wWmmmmmmmmmmmmmmw........', '.....wWmXXXXXXzmmmmmmw........', '.....wWmmXXXXzmmmmmmw.........', '.....wWmmmmmmmmmmmmmw.........', '.....wWw..wWw...wWw...wWw.....', '....wWw....wWw.wWw.....wWw....', '...wWw......wWwWw.......wWw...', '...wmw.......wmw.........wmw..', '...ww.........ww..........ww..'],
  ],
  // The Cucko (Seba 28-10): ave del terror que no vuela, pico ganchudo, garras, cresta roja
  cucko: [
    ['...................eRe......', '..................eRRRe.....', '................wwWWWWw.....', '...............wWmmmmWWyy...', '...............wWmkeWWyyyyy.', '...............wWmmmWWOyyyyk', '................wWWWWwOOyyk.', '................wWWWw...kk..', '...............wWWWw........', '..............wWmWw.........', '.............wWmWw..........', '....w.......wWmWw...........', '...wWw...wwwWWWWw...........', '..wWmWwwwWWWmmmWWw..........', '.wWmWWWWWWmmmmmWWw..........', 'wWWWWmmRmmmmmmWWWw..........', '.wwWWWRRmmmmmWWWw...........', '...wwWWWWWWWWWww............', '.....wwwOwwwOw..............', '.......O....O...............', '.......O....O...............', '......O....O................', '......O....O................', '.....qOq..qOq...............', '....q.q.qq.q.q..............'],
    ['...................eRe......', '..................eRRRe.....', '................wwWWWWw.....', '...............wWmmmmWWyy...', '...............wWmkeWWyyyyy.', '...............wWmmmWWOyyyyk', '................wWWWWwOOyyk.', '................wWWWw...kk..', '...............wWWWw........', '..............wWmWw.........', '.............wWmWw..........', '....w.......wWmWw...........', '...wWw...wwwWWWWw...........', '..wWmWwwwWWWmmmWWw..........', '.wWmWWWWWWmmmmmWWw..........', 'wWWWWmmRmmmmmmWWWw..........', '.wwWWWRRmmmmmWWWw...........', '...wwWWWWWWWWWww............', '.....wwwOwwwOw..............', '........O..O................', '........O..O................', '........O.O.................', '.......O..O.................', '......qOq.Oq................', '.....q.q.q.qq...............'],
  ],
  ballesta: [
    '....wwww....', '...wmmmmw...', '.3333333333.', '3...wmmw...3', '.....mm.....', '....wmmw....', '...mmmmmm...', '..mWWWWWWm..', '..wwwwwwww..'],
  // Roca de The Beast: grande, con borde negro y 2 cuadros girando para que se lea bien
  rocaGrande: [
    ['..kkkk..', '.k3443k.', 'k344433k', 'k3443322', 'k3332221', 'k2322211', '.k2211k.', '..kkkk..'],
    ['..kkkk..', '.k2334k.', 'k223444k', 'k2334443', 'k1223443', 'k1122332', '.k1122k.', '..kkkk..'],
  ],
  // Rasho: disparo (celeste), disparo con Manos de rayo (dorado) y Trueno (grande, con chispas)
  telaGancho: [['..kk..', '.kqqk.', 'kqPqqk', 'kqqPqk', '.kqqk.', '..kk..'], ['.k..k.', 'kqqqqk', '.qPqq.', '.qqPq.', 'kqqqqk', '.k..k.']],
  rayoBola: ['..kk..', '.kcck.', 'kcqqck', 'kcqqck', '.kcck.', '..kk..'],
  rayoBolaCargada: [['..kk..', '.kyyk.', 'kyqqyk', 'kyqqyk', '.kyyk.', '..kk..'], ['.ykky.', 'ykyyky', 'kyqqyk', 'kyqqyk', 'ykyyky', '.ykky.']],
  trueno: [
    ['...kk...', '..kcck..', '.kcqqck.', 'kcqqqqck', 'kcqqqqck', '.kcqqck.', '..kcck..', '...kk...'],
    ['y..kk..y', '..kcck..', '.kcqqck.', 'kcqqqqck', 'kcqqqqck', '.kcqqck.', '..kcck..', 'y..kk..y'],
  ],
  orbe: ['.vv.', 'vqvv', 'vvvv', '.vv.'],
  orbeFuego: ['.ff.', 'fyff', 'ffff', '.ff.'],
  orbeRayo: ['.cc.', 'cqcc', 'cccc', '.cc.'],
  sombra: ['.nv.', 'nlvn', 'nvvn', '.nn.'],
  bolaFuego: [['...ff...', '..fyyf..', '.fyqqyf.', 'fyqqqyyf', 'fyqqyyff', '.fyyyff.', '..ffff..', '...ff...'], ['..f..f..', '.ffyyf..', '.fyqqyff', 'fyqqqyyf', 'fyqyyyf.', '.ffyyff.', '..f.ff..', '........']],   // Seba (05-11): el Pulso de fuego se distingue del ataque básico
  maldicion: ['.v.v.', 'v.v.v', '.vvv.', 'v.v.v', '.v.v.'],
  virote: ['WW33', 'WW33'],
  trampa: ['3.3.3.3.3.', '2222222222', '2..2WW2..2'],
  flecha: ['ee......', '.eWWWW33', 'ee......'],
  antorcha: [
    ['..f..', '.fyf.', '.fyf.', '..W..', '..W..', '..w..'],
    ['.f...', '.fyf.', '.fyff', '..W..', '..W..', '..w..'],
    ['...f.', 'ffyf.', '.fyf.', '..W..', '..W..', '..w..'],
  ],
};


// Bola de The Beast rodando (Mayhem): círculo de pelaje con espiral, 2 frames
function filasBola(fase) {
  const N = 18, C = 8.5, R = 8.4, rows = [];
  for (let y = 0; y < N; y++) {
    let fila = '';
    for (let x = 0; x < N; x++) {
      const dx = x - C, dy = y - C, d = Math.hypot(dx, dy);
      if (d > R) { fila += '.'; continue; }
      const a = Math.atan2(dy, dx) + (fase ? Math.PI / 2 : 0);
      const espiral = Math.abs(((a / (Math.PI * 2)) * 2 + d / 6) % 1 - 0.5) < 0.12;
      const luz = -dx * 0.6 - dy * 0.8;
      let ch = luz > 3 ? 'm' : luz > -3 ? 'W' : 'w';
      if (espiral) ch = 'w';
      if (d > R - 1.2 && ((x + y + fase) % 4 === 0)) ch = 'q';
      fila += ch;
    }
    rows.push(fila);
  }
  return rows;
}
Object.assign(OTROS, {
  piedra: ['.34.', '3443', '2332', '.22.'],
  orbeVida: ['..ll..', '.lqql.', 'lqllql', 'lqllql', '.lqql.', '..ll..'],
  orbeVidaRojo: ['..ee..', '.eqqe.', 'eqeeqe', 'eqeeqe', '.eqqe.', '..ee..'],   // Orbe de Monh enemigo
  // Seba (29-10): bomba más grande y clara — gris con brillo, franja roja, contorno negro y mecha encendida arriba
  bombaLob: [['....yf....', '...f.W....', '....W.....', '...kkkk...', '..k4332k..', '.k433222k.', '.k3eReR2k.', '.k322221k.', '..k2211k..', '...kkkk...'], ['...y......', '..fy.W....', '....W.....', '...kkkk...', '..k4332k..', '.k433222k.', '.k3eReR2k.', '.k322221k.', '..k2211k..', '...kkkk...']],
  mina: ['.1111.', '12e221', '1e3e21', '122221', '.1111.'],
  bolaBestia: [filasBola(0), filasBola(1)],
  bloqueHielo: ['cccB', 'cBBB', 'BBBb', 'Bbbb'],
});

// ------------------------------------------------------------------ glifos de íconos (9x9)
const GLIFOS = {
  corazon: ['.........', '.ee...RR.', 'eqeR.RRRr', 'eeRRRRRRr', '.RRRRRRr.', '..RRRRr..', '...RRr...', '....r....', '.........'],
  espada: ['........4', '.......43', '......43.', '.....43..', '..O.43...', '...O3....', '..WOO....', '.W..O....', 'W........'],
  jetpack: ['..2...2..', '.232.232.', '.232.232.', '.232.232.', '.222.222.', '..f...f..', '.fyf.fyf.', '..f...f..', '...f...f.'],
  mazazo: ['...wW....', '...wmW...', '....WmW..', '....WWmW.', '.....W...', '.....W...', '3.2.W.2.3', '.3223223.', '2.......2'],
  escudoMusgo: ['.GGGGGGG.', 'GlllGlllG', 'GlGGGGGlG', 'GlGgGgGlG', 'GlGGgGGlG', '.GlGGGlG.', '..GlGlG..', '...GlG...', '....G....'],
  brote: ['....l....', '...lGl...', '..lGlGl..', '....G..l.', '.l..G.lG.', '.Gl.G.G..', '..GGGG...', '..wWWWw..', '.wWWWWWw.'],
  huellaTroll: ['.G.G.G...', '.G.G.G...', '.........', '.GGGGG...', 'GGGGGGG..', 'GGGGGGG..', '.GGGGG...', '..GGG....', '.........'],
  bota: ['.........', '..WWW....', '..WmW....', '..WmW....', '..WmW....', '..WmWW...', '..WmmmWW.', '..wwwwww.', '.........'],
  rayo: ['....yy...', '...yy....', '..yy.....', '.yyyyy...', '...yy....', '..yy.....', '.yy......', '.y.......', '.........'],
  colmillo: ['.........', '.rrrrrrr.', '.rRRRRRr.', '.qq...qq.', '.qq...qq.', '..q...q..', '..q...q..', '.........', '.........'],
  cactus: ['....G....', '...GlG...', '.G.GlG.G.', '.GlGlGlG.', '.GGGlGGG.', '...GlG...', '...GlG...', '..WWWWW..', '..wwwww..'],
  alas: ['.........', '...qq....', '..qqqq...', '.qqPqqq..', '.qPqPqqq.', '..PqPqqq.', '...PPqqq.', '.....PPq.', '.........'],
  bomba: ['.....y...', '......f..', '.....W...', '...nnn...', '..n2nnn..', '..nnnnn..', '..nnnnn..', '...nnn...', '.........'],
  moneda: ['.........', '...OOO...', '..OyyyO..', '.Oyqyyyo.', '.OyyyyOo.', '.OyyyyOo.', '..OyyOo..', '...ooo...', '.........'],
  llama: ['....f....', '....ff...', '...ffff..', '..fffyf..', '.ffyyyff.', '.fyyqyyf.', '.fyqqqyf.', '..fyyyf..', '...fff...'],
  remolino: ['.........', '..vvvv...', '.v....v..', 'v..vv..v.', 'v.v..v.v.', 'v.v.vv.v.', 'v..v...v.', '.v....v..', '..vvvv...'],
  dragon: ['.........', '.r...r...', '.Rr.rR...', '..RRRRRR.', '..RyRRRRR', '..RRRR.q.', '..RRRRRRR', '...rrrr..', '.........'],
  ojo: ['.........', '.........', '..vvvvv..', '.v.ccc.v.', 'v.cckcc.v', '.v.ccc.v.', '..vvvvv..', '.........', '.........'],
  escudo: ['.BBBBBBB.', '.BcccccB.', '.BcBBBbB.', '.BcBBBbB.', '.BcBBBbB.', '..BcBbB..', '...BBB...', '....B....', '.........'],
  corona: ['.........', '.........', '.y..y..y.', '.yy.y.yy.', '.yyyyyyy.', '.yyeyeyy.', '.OOOOOOO.', '.........', '.........'],
  cuernos: ['q.......q', 'q.......q', 'qq.....qq', '.qq...qq.', '..22222..', '.2222222.', '.2222222.', '.22.2.22.', '.........'],
  grito: ['.........', '.y.....y.', '..y...y..', '.........', 'yy.rrr.yy', '...rer...', '.........', '..y...y..', '.y.....y.'],
  flecha: ['.......33', '......333', '.....W.3.', '....W....', '...W.....', '..W......', 'eW.......', 'ee.......', '.e.......'],
  diana: ['..RRRRR..', '.RqqqqqR.', 'RqRRRRRqR', 'RqRqqqRqR', 'RqRqRqRqR', 'RqRqqqRqR', 'RqRRRRRqR', '.RqqqqqR.', '..RRRRR..'],
  trampa: ['.........', '3.3.3.3.3', '2.2.2.2.2', '222222222', '2.......2', '222222222', '....W....', '....W....', '...www...'],
  lluvia: ['.3..3..3.', '.W..W..W.', '.W..W..W.', '...3..3..', '...W..W..', '.3.....3.', '.W.....W.', '.........', '222222222'],
  nube: ['.........', '...GGG...', '.GGlllG..', 'GllllllG.', 'GlGGGGlGG', '.GGGGGGG.', '..l..l...', '.l..l..l.', '.........'],
  ave: ['.........', 'Wm.....mW', '.WmW.WmW.', '..WWmWW..', '...WqWO..', '....WW...', '....m....', '.........', '.........'],
  calavera: ['..qqqqq..', '.qqqqqqq.', '.qkkqkkq.', '.qkkqkkq.', '.qqqkqqq.', '..qqqqq..', '..qkqkq..', '..qqqqq..', '.........'],
  huesos: ['qq.....qq', 'qqq...qqq', '..qq.qq..', '...qqq...', '...qqq...', '..qq.qq..', 'qqq...qqq', 'qq.....qq', '.........'],
  gota: ['....R....', '....R....', '...RRR...', '..RReRR..', '.RRqeRRR.', '.RReRRRr.', '.RRRRRRr.', '..RRRRr..', '...rrr...'],
  espiral: ['..vvvvv..', '.v.....v.', 'v..vvv..v', 'v.v...v.v', 'v.v.v.v.v', 'v.v.vv..v', 'v..v....v', '.v.....v.', '..vvvvv..'],
  caballo: ['.........', '.....WW..', '....WmmW.', '...WmmkW.', '..WmmmWWW', '.WmmmW...', 'WmmmmW...', '.wmmW....', '..ww.....'],
  rocaLanzada: ['......2..', '.....2...', '..222.2..', '.23342...', '23344322.', '2334432..', '1233321..', '.11221...', '.........'],
  gancho: ['......qq.', '.....q..q', '....q...q', '...q..qq.', '..q......', '.q.......', 'q........', '.........', '.........'],
  telarana: ['q...q...q', '.q..q..q.', '..qqqqq..', '.qq.q.qq.', 'qqqqqqqqq', '.qq.q.qq.', '..qqqqq..', '.q..q..q.', 'q...q...q'],
  colmillos: ['.nnnnnnn.', 'nkkkkkkkn', 'nkq.k.qkn', 'nkq...qkn', 'nk.q.q.kn', '.....l...', '....l.l..', '.........', '.........'],
  ojoArana: ['.........', '..e...e..', '.eee.eee.', '..e...e..', '.........', '...e.e...', '..eee.ee.', '...e.e...', '.........'],
  lanza: ['.......c4', '......3cc', '.....W3c.', '....W....', '...W.....', '..W......', '.W.......', 'W........', '.........'],
  decimar: ['..c...c..', '.c.....W.', 'c...W..W.', '...W.....', '..W.4.W..', '.....W...', '.W..W...c', '.W.....c.', '..c...c..'],
  sablazo: ['.......vv', '......vvq', '.....vvq.', '....vvq..', '...vvq...', '..vvq....', '.vvq.....', 'vvq......', '.........'],
  humo: ['..33..3..', '.3443343.', '344443443', '.34444433', '..3333333', '...v..v..', '..v....v.', '.........', '.........'],
  clones: ['v.......v', 'vv.....vv', '.........', '....v....', '...vvv...', '.........', 'v.......v', 'vv.....vv', '.........'],
  manoRayo: ['....y....', '...yy....', '..yyyy...', '....yy...', '.PP.y.PP.', '.PPPPPPP.', '.PPPPPPP.', '..PPPPP..', '...ppp...'],
  nubeRayo: ['..222....', '.233322..', '23333332.', '22222222.', '...yy....', '..yy.....', '.yyyy....', '...yy....', '..y......'],
  roca: ['.........', '...222...', '..23342..', '.2334432.', '.2334332.', '.1233321.', '..11221..', '2.......2', '.1.....1.'],
  muroHielo: ['.........', 'BcBBBcBB.', 'BccBBccB.', 'BBBBBBBB.', 'cBBBcBBB.', 'BBccBBcc.', 'BBBBBBBB.', 'bbbbbbbb.', '.........'],
  circuloVida: ['.........', '..lllll..', '.l.....l.', 'l...l...l', 'l..lll..l', 'l...l...l', '.l.....l.', '..lllll..', '.........'],
  orbeVida: ['.........', '...lll...', '..lqqql..', '.lqllqql.', '.lqlllql.', '.lqqqqql.', '..lqqql..', '...lll...', '.........'],
  solVida: ['....y....', '.y..y..y.', '..yyyyy..', '..yqqqy..', 'yyyqlqyyy', '..yqqqy..', '..yyyyy..', '.y..y..y.', '....y....'],
  mina: ['.........', '.........', '...e.....', '..1111...', '.122221..', '.12e221..', '.122221..', '..1111...', '.........'],
  bombazo: ['....e....', '...eee...', '....e....', '.........', '.yy.f.yy.', '..yffy...', '.ffyyff..', 'ffyqqyff.', '.fffffff.'],
  candado: ['.........', '...222...', '..2...2..', '..2...2..', '.OOOOOOO.', '.OyyyyyO.', '.Oyy1yyO.', '.OyyyyyO.', '.OOOOOOO.'],
};

// Recoloreos de glifos: [glifo base, {carácter: carácter}]
const VARIANTES = {
  corazonVerde: ['corazon', { e: 'l', R: 'G', r: 'g', q: 'q' }],
  espadaRoja: ['espada', { 4: 'e', 3: 'R' }],
  escudoOro: ['escudo', { B: 'O', c: 'y', b: 'o' }],
  rayoAzul: ['rayo', { y: 'c' }],
  remolinoFuego: ['remolino', { v: 'f' }],
  flechaOro: ['flecha', { 3: 'y', W: 'O' }],
  gotaVerde: ['gota', { R: 'G', e: 'l', r: 'g' }],
  gotaGris: ['gota', { R: '2', e: '3', r: '1', q: 'l' }],
  calaveraVerde: ['calavera', { q: 'l', k: 'g' }],
  calaveraPiedra: ['calavera', { q: '3', k: '1' }],
  cuernosRojos: ['cuernos', { 2: 'R' }],
  remolinoBestia: ['remolino', { v: 'm' }],
  llamaAzul: ['llama', { f: 'B', y: 'c', q: 'q' }],
  gotaAzul: ['gota', { R: 'B', e: 'c', r: 'b' }],
  flechaVerde: ['flecha', { 3: 'l', W: 'G', e: 'l' }],
};

// ------------------------------------------------------------------ utilidades de construcción
function nuevoCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// Pinta filas de texto en un ImageData-like (matriz de colores).
function pintar(matriz, rows, map = {}, dx = 0, dy = 0) {
  const lineas = Array.isArray(rows) ? rows.map((r, i) => [i, r]) : Object.entries(rows).map(([i, r]) => [+i, r]);
  for (const [y, fila] of lineas) {
    for (let x = 0; x < fila.length; x++) {
      const ch = fila[x];
      if (ch === '.') continue;
      const real = map[ch] || ch;
      const col = CHAR[real];
      if (!col) continue;
      const ty = y + dy, tx = x + dx;
      if (ty >= 0 && ty < matriz.length && tx >= 0 && tx < matriz[0].length) matriz[ty][tx] = col;
    }
  }
}

function matrizVacia(w, h) { return Array.from({ length: h }, () => Array(w).fill(null)); }

function contornear(m) {
  const h = m.length, w = m[0].length;
  const out = matrizVacia(w + 2, h + 2);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out[y + 1][x + 1] = m[y][x];
  const res = out.map(r => r.slice());
  for (let y = 0; y < h + 2; y++) for (let x = 0; x < w + 2; x++) {
    if (out[y][x]) continue;
    if ((out[y - 1] && out[y - 1][x]) || (out[y + 1] && out[y + 1][x]) || out[y][x - 1] || out[y][x + 1]) res[y][x] = PALETA.tinta;
  }
  return res;
}

function aCanvas(m) {
  const h = m.length, w = m[0].length;
  const c = nuevoCanvas(w, h);
  const g = c.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!m[y][x]) continue;
    g.fillStyle = m[y][x];
    g.fillRect(x, y, 1, 1);
  }
  return c;
}

function espejo(c) {
  const o = nuevoCanvas(c.width, c.height);
  const g = o.getContext('2d');
  g.translate(c.width, 0); g.scale(-1, 1);
  g.drawImage(c, 0, 0);
  return o;
}

function spriteSimple(rows, map = {}, contorno = true) {
  const m = matrizVacia(Math.max(...rows.map(r => r.length)), rows.length);
  pintar(m, rows, map);
  return aCanvas(contorno ? contornear(m) : m);
}

// ------------------------------------------------------------------ personajes
function lookDe(build, colorIdx) {
  const niv = build.niv || [1, 1, 1];
  return {
    clase: (build.skin && APARIENCIA[build.heroe + '_' + build.skin]) ? build.heroe + '_' + build.skin : (build.heroe || 'aldeano'),   // Seba (07-12): skins
    ropa: niv.filter(n => n >= 2).length >= 2 ? 1 : 0,
    arbol: null,
    botas: false,
    color: colorIdx || 0,
  };
}
const claveLook = (l, frame) => `${l.clase}|${l.ropa}|${l.arbol}|${l.botas}|${l.color}|${frame}`;

const cachePj = new Map();
// frame 0 = quieto, 1 = paso. Devuelve { der, izq } (22x24 con contorno).
function personaje(look, frame = 0) {
  const k = claveLook(look, frame);
  if (cachePj.has(k)) return cachePj.get(k);
  const ap = APARIENCIA[look.clase] || APARIENCIA.aldeano;
  const cj = COLOR_JUGADOR[look.color] || COLOR_JUGADOR[0];
  const map = { x: cj.x, X: cj.X, z: cj.z };
  const m = matrizVacia(20, 22);
  const t = Math.min(look.ropa, 1);
  for (const capa of (ap.back[t] || [])) pintar(m, CAPAS[capa], map);
  const mapB = ap.piel ? { ...map, ...ap.piel } : map;   // Trelgon: piel verde
  pintar(m, BASE, mapB);
  if (frame === 1) pintar(m, PIERNAS_PASO, mapB);
  for (const capa of (ap.cuerpo[t] || [])) pintar(m, CAPAS[capa], map);
  if (frame === 1 && ap.paso) pintar(m, CAPAS[ap.paso], map);
  if (frame === 0 && ap.quieto) pintar(m, CAPAS[ap.quieto], map);   // Driiar Nephilim: piernas quietas (las del paso van en ap.paso)
  for (const capa of (ap.cabeza[t] || [])) pintar(m, CAPAS[capa], map);
  if (look.arbol && ap.arbol && ap.arbol[look.arbol]) for (const capa of ap.arbol[look.arbol]) pintar(m, CAPAS[capa], map);
  if (look.botas) {
    for (let x = 0; x < 20; x++) if (m[21][x] === CHAR.w) m[21][x] = CHAR.l;
  }
  const der = aCanvas(contornear(m));
  const r = { der, izq: espejo(der) };
  cachePj.set(k, r);
  return r;
}

// Posición de la mano (dentro del canvas 22x24 mirando a la derecha)
const MANO = { x: 15, y: 17 };

// ------------------------------------------------------------------ armas rotadas
const cacheArma = new Map();
const PASOS_ROT = 16;
// Devuelve canvas 29x29 con el agarre en el centro (14,14), rotado al ángulo idx*(2π/16).
function armaRotada(key, idx) {
  const k = key + '|' + idx;
  if (cacheArma.has(k)) return cacheArma.get(k);
  const def = ARMAS_SPR[key];
  const W = def.rows[0].length;   // Kazaro: su lanza es más larga (15 de ancho)
  const HA = def.rows.length > 12 ? def.rows.length : 12;   // Golagore: el hacha doble es más alta (17)
  const src = matrizVacia(W, HA);
  pintar(src, def.rows);
  const S = def.S || 27, C = (S - 1) >> 1;   // Tenebris: la guadaña es más grande (lienzo 31)
  const dst = matrizVacia(S, S);
  const a = (idx / PASOS_ROT) * Math.PI * 2;
  const ca = Math.cos(a), sa = Math.sin(a);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x - C, dy = y - C;
    // rotación inversa
    const sx = Math.round(dx * ca + dy * sa + def.g[0]);
    const sy = Math.round(-dx * sa + dy * ca + def.g[1]);
    if (sx >= 0 && sx < W && sy >= 0 && sy < HA && src[sy][sx]) dst[y][x] = src[sy][sx];
  }
  const c = aCanvas(contornear(dst));
  cacheArma.set(k, c);
  return c;
}

// ------------------------------------------------------------------ sprites varios cacheados
const cacheOtros = new Map();
function otro(key, frame = 0, izq = false, color = null) {
  const def = OTROS[key];
  frame = Array.isArray(def[0]) ? frame % def.length : 0;   // (16-12) arreglo de lag: el cuadro iba en la clave sin acotar (crecía 8 veces por segundo y llenaba la memoria)
  const k = key + '|' + frame + '|' + izq + '|' + color;
  if (cacheOtros.has(k)) return cacheOtros.get(k);
  const rows = Array.isArray(def[0]) ? def[frame] : def;
  const cj = color !== null ? COLOR_JUGADOR[color % 4] : COLOR_JUGADOR[0];
  let c = spriteSimple(rows, { x: cj.x, X: cj.X, z: cj.z });
  if (izq) c = espejo(c);
  cacheOtros.set(k, c);
  return c;
}

// Flecha rotada en 16 direcciones
// V18.4: la clave de la caché ya no hace JSON.stringify por flecha y cuadro: se calcula una vez por objeto de colores (WeakMap)
const _flechaMapas = new WeakMap(), _FLECHA_VACIO = {};
const _FLECHA_ELFICA = { e: 'y', W: 'G', 3: 'y' }, _FLECHA_ORO = { e: 'y', W: 'O' }, _FLECHA_VIROTE = { e: 'W' }, _FLECHA_BOSQUE = { e: 'l', W: 'G', 3: 'l' };
function flechaRotada(idx, map = _FLECHA_VACIO) {
  let ms = _flechaMapas.get(map);
  if (ms === undefined) { ms = JSON.stringify(map); _flechaMapas.set(map, ms); }
  const k = 'flecha|' + idx + ms;
  if (cacheOtros.has(k)) return cacheOtros.get(k);
  const src = matrizVacia(8, 3);
  pintar(src, OTROS.flecha, map);
  const S = 11, C = 5;
  const dst = matrizVacia(S, S);
  const a = (idx / PASOS_ROT) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x - C, dy = y - C;
    const sx = Math.round(dx * ca + dy * sa + 4), sy = Math.round(-dx * sa + dy * ca + 1);
    if (sx >= 0 && sx < 8 && sy >= 0 && sy < 3 && src[sy][sx]) dst[y][x] = src[sy][sx];
  }
  const c = aCanvas(contornear(dst));
  cacheOtros.set(k, c);
  return c;
}

// ------------------------------------------------------------------ íconos 16x16
const FONDOS = {
  stat: ['n', '2'], item: ['w', 'W'], arma: ['1', '2'], ropa: ['1', '2'],
  mago: ['n', 'v'], caballero: ['b', 'B'], arquero: ['g', 'G'], nigromante: ['k', '1'],
  fuego: ['r', 'R'], rayo: ['b', 'B'], barbaro: ['w', 'W'], real: ['o', 'O'],
  cazador: ['g', 'G'], trampero: ['w', 'm'], nigromaster: ['1', '2'], brujo: ['n', 'v'],
  beast: ['w', 'W'], lire: ['g', 'G'], maidas: ['n', 'v'], monh: ['1', '2'], biteroi: ['r', 'R'], rasho: ['n', '2'], takichi: ['k', 'n'], aracnida: ['n', 'v'], trelgon: ['w', 'G'], kazaro: ['b', 'B'],
  estBueno: ['o', 'O'], estMalo: ['r', 'R'],
  bloqueado: ['1', '1'],
};

function glifoMatriz(nombre) {
  if (GLIFOS[nombre]) { const m = matrizVacia(9, 9); pintar(m, GLIFOS[nombre]); return m; }
  const [base, map] = VARIANTES[nombre];
  const m = matrizVacia(9, 9);
  pintar(m, GLIFOS[base], map);
  return m;
}

const cacheIcono = new Map();
function icono(glifo, fondo = 'stat') {
  const k = glifo + '|' + fondo;
  if (cacheIcono.has(k)) return cacheIcono.get(k);
  const [f0, f1] = FONDOS[fondo] || FONDOS.stat;
  const m = matrizVacia(16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const borde = x === 0 || y === 0 || x === 15 || y === 15;
    if (borde) { m[y][x] = PALETA.tinta; continue; }
    const luz = x === 1 || y === 1;
    const sombra = x === 14 || y === 14;
    m[y][x] = CHAR[luz ? f1 : sombra ? 'k' : f0];
  }
  const g = contornear(glifoMatriz(glifo)); // 11x11
  for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) if (g[y][x]) m[y + 2][x + 2] = g[y][x];
  const c = aCanvas(m);
  cacheIcono.set(k, c);
  return c;
}

// Ícono de arma: el sprite del arma en diagonal sobre el marco.
function iconoArma(key) {
  const k = 'arma:' + key;
  if (cacheIcono.has(k)) return cacheIcono.get(k);
  const base = icono('moneda', 'arma');
  const c = nuevoCanvas(16, 16);
  const g = c.getContext('2d');
  // marco sin glifo
  g.drawImage(base, 0, 0);
  g.fillStyle = CHAR['1'];
  g.fillRect(2, 2, 12, 12);
  const a = armaRotada(key, 14); // apunta arriba-derecha
  g.drawImage(a, 8 - 13 - 1, 8 - 13 + 1);
  // recortar al marco
  const m = g.getImageData(0, 0, 16, 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (x === 0 || y === 0 || x === 15 || y === 15) { const i = (y * 16 + x) * 4; m.data[i] = 0x1a; m.data[i + 1] = 0x14; m.data[i + 2] = 0x24; m.data[i + 3] = 255; }
  }
  g.putImageData(m, 0, 0);
  cacheIcono.set(k, c);
  return c;
}

// ------------------------------------------------------------------ texto pixelado (fuente bitmap propia 3x5)
const FUENTE = {
  A: ['.#.', '#.#', '###', '#.#', '#.#'], B: ['##.', '#.#', '##.', '#.#', '##.'], C: ['.##', '#..', '#..', '#..', '.##'],
  D: ['##.', '#.#', '#.#', '#.#', '##.'], E: ['###', '#..', '##.', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'],
  G: ['.##', '#..', '#.#', '#.#', '.##'], H: ['#.#', '#.#', '###', '#.#', '#.#'], I: ['###', '.#.', '.#.', '.#.', '###'],
  J: ['..#', '..#', '..#', '#.#', '.#.'], K: ['#.#', '#.#', '##.', '#.#', '#.#'], L: ['#..', '#..', '#..', '#..', '###'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'], O: ['.#.', '#.#', '#.#', '#.#', '.#.'],
  P: ['##.', '#.#', '##.', '#..', '#..'], Q: ['.#.', '#.#', '#.#', '##.', '.##'], R: ['##.', '#.#', '##.', '#.#', '#.#'],
  S: ['.##', '#..', '.#.', '..#', '##.'], T: ['###', '.#.', '.#.', '.#.', '.#.'], U: ['#.#', '#.#', '#.#', '#.#', '###'],
  V: ['#.#', '#.#', '#.#', '#.#', '.#.'], W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'], X: ['#.#', '#.#', '.#.', '#.#', '#.#'],
  Y: ['#.#', '#.#', '.#.', '.#.', '.#.'], Z: ['###', '..#', '.#.', '#..', '###'],
  'Ñ': ['####', '....', '##.#', '#.##', '#..#'],
  0: ['###', '#.#', '#.#', '#.#', '###'], 1: ['.#', '##', '.#', '.#', '.#'], 2: ['##.', '..#', '.#.', '#..', '###'],
  3: ['##.', '..#', '.#.', '..#', '##.'], 4: ['#.#', '#.#', '###', '..#', '..#'], 5: ['###', '#..', '##.', '..#', '##.'],
  6: ['.##', '#..', '###', '#.#', '###'], 7: ['###', '..#', '.#.', '.#.', '.#.'], 8: ['###', '#.#', '###', '#.#', '###'],
  9: ['###', '#.#', '###', '..#', '##.'],
  '.': ['.', '.', '.', '.', '#'], ',': ['.', '.', '.', '#', '#'], ':': ['.', '#', '.', '#', '.'], '!': ['#', '#', '#', '.', '#'],
  '¡': ['#', '.', '#', '#', '#'], '?': ['##.', '..#', '.#.', '...', '.#.'], '-': ['...', '...', '###', '...', '...'],
  '+': ['...', '.#.', '###', '.#.', '...'], '/': ['..#', '..#', '.#.', '#..', '#..'], '%': ['#.#', '..#', '.#.', '#..', '#.#'],
  "'": ['#', '#', '.', '.', '.'], '(': ['.#', '#.', '#.', '#.', '.#'], ')': ['#.', '.#', '.#', '.#', '#.'], ' ': ['..', '..', '..', '..', '..'],
};
const ACENTOS = { 'Á': 'A', 'É': 'E', 'Í': 'I', 'Ó': 'O', 'Ú': 'U', 'Ü': 'U', '¿': '?' };

const cacheTexto = new Map();
function guardaTexto(k, c) {   // Seba (22-12): tope de 400 números y textos; se va el tercio más viejo (en partidas largas crecía sin parar)
  if (cacheTexto.size >= 400) { let n = 133; for (const q of cacheTexto.keys()) { if (n-- <= 0) break; cacheTexto.delete(q); } }
  cacheTexto.set(k, c);
}
function texto(str, color = PALETA.pergamino2) {
  const k = str + '|' + color;
  if (cacheTexto.has(k)) return cacheTexto.get(k);
  const chars = [...String(str).toUpperCase()].map(ch => FUENTE[ch] ? ch : (ACENTOS[ch] && FUENTE[ACENTOS[ch]] ? ACENTOS[ch] : ' '));
  const anchos = chars.map(ch => FUENTE[ch][0].length);
  const W = anchos.reduce((a, b) => a + b + 1, 0) - 1;
  const m = matrizVacia(Math.max(1, W), 5);
  let x = 0;
  chars.forEach((ch, i) => {
    FUENTE[ch].forEach((fila, y) => { for (let j = 0; j < fila.length; j++) if (fila[j] === '#') m[y][x + j] = color; });
    x += anchos[i] + 1;
  });
  const c = aCanvas(contornear(m));
  guardaTexto(k, c);
  return c;
}

function limpiarCacheTexto() { cacheTexto.clear(); }

// Íconos mini (5x5) para los números de daño y curación
const MINI = {
  espada: ['....#', '...#.', '#.#..', '.#...', '#.#..'],
  corazon: ['.#.#.', '#####', '#####', '.###.', '..#..'],
  roto: ['.#.#.', '##.##', '#.###', '.##..', '..#..'],
};

// Número con ícono pequeño: [ícono] texto. Todo pixelado y con contorno.
function etiqueta(str, color, mini, colorMini) {
  const k = 'et|' + str + '|' + color + '|' + mini + '|' + colorMini;
  if (cacheTexto.has(k)) return cacheTexto.get(k);
  const chars = [...String(str).toUpperCase()].map(ch => FUENTE[ch] ? ch : ' ');
  const anchos = chars.map(ch => FUENTE[ch][0].length);
  const anchoTxt = anchos.reduce((a, b) => a + b + 1, 0) - 1;
  const icon = mini ? MINI[mini] : null;
  const W = (icon ? 6 : 0) + Math.max(1, anchoTxt);
  const m = matrizVacia(W, 5);
  let x = 0;
  if (icon) {
    icon.forEach((fila, y) => { for (let j = 0; j < 5; j++) if (fila[j] === '#') m[y][j] = colorMini || color; });
    x = 6;
  }
  chars.forEach((ch, i) => {
    FUENTE[ch].forEach((fila, y) => { for (let j = 0; j < fila.length; j++) if (fila[j] === '#') m[y][x + j] = color; });
    x += anchos[i] + 1;
  });
  const c = aCanvas(contornear(m));
  guardaTexto(k, c);
  return c;
}

// ------------------------------------------------------------------ helpers para la interfaz (DOM)
function aURL(canvas, escala = 1) {
  if (escala === 1) return canvas.toDataURL();
  const c = nuevoCanvas(canvas.width * escala, canvas.height * escala);
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(canvas, 0, 0, c.width, c.height);
  return c.toDataURL();
}

// Retrato del personaje (con su arma) para la tienda.
const cacheRetrato = new Map();
function retrato(look, armaKey) {
  const k = claveLook(look, 0) + '|' + armaKey;
  if (cacheRetrato.has(k)) return cacheRetrato.get(k);
  const c = nuevoCanvas(34, 30);
  const g = c.getContext('2d');
  const pj = personaje(look, 0).der;
  const ox = 4, oy = 4;
  // pedestal
  g.fillStyle = CHAR['1']; g.fillRect(5, 26, 22, 3);
  g.fillStyle = CHAR['2']; g.fillRect(6, 26, 20, 1);
  g.fillStyle = PALETA.tinta; g.fillRect(4, 29, 24, 1); g.fillRect(4, 26, 1, 3); g.fillRect(27, 26, 1, 3);
  if (armaKey) {
    const a = armaRotada(armaKey, 13); // levemente hacia arriba
    g.drawImage(a, ox + MANO.x - 13, oy + MANO.y - 13);
  }
  g.drawImage(pj, ox, oy);
  cacheRetrato.set(k, c);
  return c;
}

// Para la hoja de revisión
const _debug = { CAPAS, GLIFOS, VARIANTES, BASE };

// ------------------------------------------------------------------ Gaia y Tek'Tal (Seba 29-10)
// Gaia: diosa de la naturaleza; piel verdosa pálida, pelo largo de enredaderas verde medio, vestido perla con verde y magia,
// largo hasta el suelo (no se le ven los pies: parece que flota). Ojos y efectos color magia.
Object.assign(CAPAS, {
  peloGaia: L({
    3: '........l.v.........',
    4: '.......lGvGl........',
    5: '......lGGGGGl.......',
    6: '.....GGGGGGGGl......',
    7: '....GGlGGGGGGGl.....',
    8: '....GgG.......G.....',
    9: '....GgG..v..v.......',
    10: '....gGl.............',
    11: '....gGG.............',
    12: '...gGl..............',
    13: '...gGG..............',
    14: '...gG...............',
    15: '...g................',
  }),
  vestidoGaia: L({
    14: '......PqqvvqqP......',
    15: '......qGqqqqGq......',
    16: '......PqGqqGqP......',
    17: '......vGXXXXGv......',
    18: '......qqPqqPqq......',
    19: '.....qqPqqqqPqq.....',
    20: '....qqPqqGqqPqqq....',
    21: '....PGqPGqvPGqPG....',
  }),
  vestidoGaiaPaso: L({
    19: '.....qqPqqqqPqq.....',
    20: '....qqPqqGqqPqqq....',
    21: '....GPqGPqvGPqGP....',
  }),
  // Tek'Tal: simio de roca volcánica gris oscura casi negra, grietas de magma naranjo-rojo, ojos encendidos.
  cabezaTek: L({
    5: '........1111........',
    6: '......11222211......',
    7: '.....1222f22221.....',
    8: '.....11111111111....',
    9: '.....12fe22fe221....',
    10: '.....122222222f1....',
    11: '.....1222k2k2221....',
    12: '......12222222f1....',
    13: '.......1111111......',
  }),
  cuerpoTek: L({
    13: '...111..122221..111.',
    14: '..1222212222221222..',
    15: '.122f2212f222122f21.',
    16: '.1222212222f2122221.',
    17: '.122f1XXXXXXXX1f221.',
    18: '.1222.12222221.2221.',
    19: '.1221.12211221.1221.',
    20: '.111..1221.1221.111.',
    21: '......111..111......',
  }),
  cuerpoTekPaso: L({
    20: '.111.1221...1221.111',
    21: '.....111.....111....',
  }),
});
Object.assign(APARIENCIA, {
  gaia: {
    piel: { P: 'q', p: 'l', W: 'G', m: 'l', w: 'g' },
    back: [],
    cuerpo: [['vestidoGaia'], ['vestidoGaia']],
    cabeza: [['peloGaia'], ['peloGaia']],
    paso: 'vestidoGaiaPaso',
  },
  tektal: {
    piel: { P: '2', p: '1', W: '1', m: '2', w: '1' },
    back: [],
    cuerpo: [['cuerpoTek'], ['cuerpoTek']],
    cabeza: [['cabezaTek'], ['cabezaTek']],
    paso: 'cuerpoTekPaso',
  },
});
Object.assign(ARMAS_SPR, {
  // Gaia: mano con un brillo mágico
  manoGaia: { g: [1, 5], rows: [
    '............', '............', '............', '.......v....',
    '......vqv...', 'PP...vqqqv..', '......vqv...', '.......v....',
    '............', '............', '............', '............'] },
  // Tek'Tal: puño de roca con una grieta de magma
  punoRoca: { g: [1, 6], rows: [
    '............', '............', '............', '............',
    '...1111.....', '..122221....', '11222f21....', '..12f221....',
    '...1111.....', '............', '............', '............'] },
});
Object.assign(OTROS, {
  petaloGaia: [['.vv.', 'vqvv', 'vvve', '.ve.'], ['.ve.', 'vvqv', 'evvv', '.vv.']],
  discoGaia: [
    ['..kkkk..', '.kvvvvk.', 'kvqqqevk', 'kvq..qvk', 'kvq..qvk', 'kveqqqvk', '.kvvvvk.', '..kkkk..'],
    ['..kkkk..', '.kvvvvk.', 'kveqqqvk', 'kvq..qvk', 'kvq..qvk', 'kvqqqevk', '.kvvvvk.', '..kkkk..'],
  ],
  grillete: [
    ['..kkkk..', '.k3442k.', 'k344f21k', 'k3f43211', 'k2232211', '.k2211k.', '..kkkk..', '........'],
    ['..kkkk..', '.k2344k.', 'k2f3442k', 'k1234f2k', 'k1122332', '.k1122k.', '..kkkk..', '........'],
  ],
  meteoro: [
    ['....kkk.', '...kyyyk', '..kyqqyk', '.kfyqyyk', 'kffyyyk.', 'kfffkk..', '.kkk....', '........'],
    ['....kkk.', '...kyqyk', '..kyqqyk', '.kfyyyyk', 'kfeffyk.', 'keffkk..', '.kkk....', '........'],
  ],
});
Object.assign(GLIFOS, {
  discoGaia: ['..vvvvv..', '.vvqqqvv.', 'vvq...qvv', 'vq..v..qv', 'vq.vqv.qv', 'vq..v..qv', 'vvq...qvv', '.vvqqqvv.', '..vvvvv..'],
  portalGaia: ['...vvv...', '..v...v..', '.v.vvv.v.', '.v.v.v.v.', '.v.v.v.v.', '.v.vvv.v.', '..v...v..', '...vvv...', '..l...l..'],
  estrellas: ['y......y.', 'yy....yy.', '.yy..yy..', '..qy.y...', '..y.....y', '.....y.yy', '....yyyy.', '...yqyy..', '....yy...'],
  fisura: ['....f....', '...1f1...', '..1ff1...', '...f1....', '..1ff1...', '.1f.1f1..', '1ff..1f1.', 'f1....ff1', '1......1f'],
  grillete: ['.222.....', '2...2....', '2...2....', '.2.2.....', '..2......', '..22.....', '.2112....', '21f212...', '.2112....'],
  erupcion: ['..f...f..', '.fyf.fyf.', '..f...f..', '.f.f.f.f.', 'f.......f', '.1.1f1.1.', '1f11111f1', '111f1f111', '.1111111.'],
});
Object.assign(FONDOS, { gaia: ['g', 'v'], tektal: ['1', 'r'] });
// Gaia (Seba 29-10): varita de madera clara con punta mágica
Object.assign(ARMAS_SPR, {
  varitaGaia: { g: [1, 6], rows: [
    '............', '............', '............', '............',
    '.........v..', '........vqv.', 'PPmmmmmmlvqv', '........vqv.',
    '.........v..', '............', '............', '............'] },
});

// Shai (Seba 30-10, rework de arte 2): asesina templaria ninja — traje negro holgado con faldones, capucha negra grande
// (le da altura) con leyendas color magia, cara tapada: solo se ven los ojos y la piel de la frente y la nariz. Una sola daga.
Object.assign(CAPAS, {
  capuchaShai: L({
    1: '.........n..........',
    2: '........nn..........',
    3: '.......nnn1.........',
    4: '......nnnn1nn.......',
    5: '.....nnvnnn1nnn.....',
    6: '....nnnnnnnn1nnn....',
    7: '....nnvnnnnnnnnv....',
    8: '....nnnPPPPPPnn.....',
    9: '....nnnPvPPvPnn.....',
    10: '....nnnnnPPnnnn.....',
    11: '....n1nnnnnnnnn.....',
    12: '.....n1nnnnnnn......',
    13: '......nnnnnnnn......',
  }),
  tunicaShai: L({
    14: '.....nn1nnnn1nn.....',
    15: '.....n1nnvvnn1n.....',
    16: '....nn1nnvnn1nnn....',
    17: '....nvXXXXXXXXvn....',
    18: '....n1nnnnnnnn1n....',
    19: '...nn1n.nnnn.n1nn...',
    20: '...n1n..nnnn..n1n...',
    21: '...v............v...',
  }),
  capaShai: L({
    11: '...nn..........nn...',
    12: '...n1..........1n...',
    13: '...n............n...',
  }),
});
Object.assign(APARIENCIA, {
  shai: {
    piel: { W: 'n', m: '1', w: 'k' },
    back: [['capaShai'], ['capaShai']],
    cuerpo: [['tunicaShai'], ['tunicaShai']],
    cabeza: [['capuchaShai'], ['capuchaShai']],
  },
});
Object.assign(ARMAS_SPR, {
  // Daga larga: hoja de acero de 2 píxeles de grosor con brillo, guarda oscura con gema color magia
  dagaShai: { g: [1, 6], rows: [
    '............', '............', '............', '............',
    '............', '...1.444444.', 'PPwv43333334', '...1.222222.',
    '............', '............', '............', '............'] },
});
Object.assign(OTROS, {
  ganchoShai: [
    ['..kk....', '.kcck...', 'kcqqck..', '.kccqck.', '..kkcqk.', '....kvk.', '.....k..', '........'],
    ['....kk..', '...kcck.', '..kcqqck', '.kcqcck.', '.kqck...', '.kvk....', '..k.....', '........'],
  ],
});
Object.assign(GLIFOS, {
  clonShai: ['...v.v...', '..vvvvv..', '..v.v.v..', '...vvv...', '.v.v.v.v.', 'v.vvvvv.v', '..v.v.v..', '..v...v..', '.vv...vv.'],
  ganchoShai: ['........4', '.......43', '......43.', '..c..43..', '.c..43...', 'c..v3....', '.c.wv....', '..c..w...', '.........'],
  mantoLuz: ['...ccc...', '.cc...cc.', '.c.c.c.c.', 'c..cqc..c', 'c.cqqqc.c', 'c..cqc..c', '.c.c.c.c.', '.cc...cc.', '...ccc...'],
  dagasShai: ['v...v...v', '.v..v..v.', '..v.v.v..', '...vvv...', 'vvvvqvvvv', '...vvv...', '..v.v.v..', '.v..v..v.', 'v...v...v'],
  selloShai: ['..eeeee..', '.e.....e.', 'e..e.e..e', 'e...e...e', 'e..eee..e', 'e...e...e', 'e..e.e..e', '.e.....e.', '..eeeee..'],
});
Object.assign(FONDOS, { shai: ['k', 'n'] });


// Driiar (Seba 30-10): viejo druida feérico de barba blanca y ojos verdes, ropa blanca, verde y madera (como Gaia), con halabarda.
// Forma Nephilim (ulti): semi-ángel de alas rojo-naranjas, armadura blanco-azulada con oro y casco con cresta (inspiración, diseño propio).
Object.assign(CAPAS, {
  capuchaDriiar: L({
    2: '.......kkkkkk.......',
    3: '......kGlGGlGk......',
    4: '.....kGGlGGGlGk.....',
    5: '.....kGGGGGGGGk.....',
    6: '.....kGkppppkGk.....',
    7: '.....kGplpplpGk.....',
    8: '.....kGppppppGk.....',
    9: '.....kGkqqqqkGk.....',
    10: '.....kkq4qq4qkk.....',
    11: '......kqqqqqqk......',
    12: '.......kq4qqk.......',
    13: '........kqqk........',
  }),
  tunicaDriiar: L({
    14: '.....kqGqqqqGqk.....',
    15: '....kqqGqllqGqqk....',
    16: '....kq4GqqlqqG4k....',
    17: '....kwwXXyyXXwwk....',
    18: '....kqGqqqqqqGqk....',
    19: '...kqGGq4..4qGGqk...',
    20: '...kGGqk....kqGGk...',
    21: '...kkkk......kkkk...',
  }),
  capaDriiar: L({
    10: '...GG..........GG...',
    11: '...Gg..........gG...',
    12: '..GGg..........gGG..',
    13: '..Gg............gG..',
  }),
  alasNeph: L({
    2: 'k..................k',
    3: 'kk................kk',
    4: 'kfk..............kfk',
    5: 'kOfk............kfOk',
    6: 'kyOfk..........kfOyk',
    7: 'koyOfk........kfOyok',
    8: 'kfoyOfk......kfOyofk',
    9: '.kfoyOk......kOyofk.',
    10: '.kOfoyk......kyofOk.',
    11: '..kOfoff....ffofOk..',
    12: '..kkOfk......kfOkk..',
    13: '....kOk......kOk....',
    14: '.....k........k.....',
  }),
  cascoNeph: L({
    1: '.......kkkkkk.......',
    2: '......kfffOffk......',
    3: '.....kffOfffOfk.....',
    4: '.....kfffffffOk.....',
    5: '.....kfkBBBBkfk.....',
    6: '.....kfBlBBlBfk.....',
    7: '.....kfBBBBBBfk.....',
    8: '....kffkBbbBkffk....',
    9: '....kfOfkBBkfOfk....',
    10: '....kfffkkkkfffk....',
  }),
  armaduraNeph: L({
    11: '......kBBBBBBk......',
    12: '....kkBcBBBBcBkk....',
    13: '...kBBBcbBBbcBBBk...',
    14: '...kBcBBBbbBBBcBk...',
    15: '...kBkBcBBBBcBkBk...',
    16: '...kBkBBbBBbBBkBk...',
    17: '...kckyyXXXXyykck...',
    18: '....kknnnnnnnnkk....',
  }),
});
Object.assign(APARIENCIA, {
  driiar: { piel: { W: 'q', m: '4', w: 'G' }, back: [[], []], cuerpo: [['tunicaDriiar'], ['tunicaDriiar']], cabeza: [['capuchaDriiar'], ['capuchaDriiar']] },
  driiarNeph: { piel: { W: 'c', m: '4', w: 'B' }, back: [[], []], cuerpo: [['armaduraNeph'], ['armaduraNeph']], cabeza: [['cascoNeph'], ['cascoNeph']] },
});
Object.assign(ARMAS_SPR, {
  // Halabarda: asta larga de madera con hojas enredadas, hoja de hacha de acero y punta de lanza
  halabarda: { g: [5, 7], S: 31, rows: [
    '......................',
    '......................',
    '...............kk.....',
    '..............kcck....',
    '.............kccqck...',
    '.............kcqcck...',
    '.....l.......kcccckk..',
    'wWWWWGWWWWWWW2kcccc4ck',
    '......l......kccqk....',
    '.............kcck.....',
    '..............kk......',
    '......................'] },
});
Object.assign(GLIFOS, {
  embate: ['.......c.', '......cqc', '.....cqc.', '....w.c..', '...w.....', '..w..y...', '.w..y.y..', 'w..y...y.', '..yyyyyyy'],
  totemGaia: ['...www...', '..wWWWw..', '..wlWlw..', '..wWWWw..', '..wwkww..', '..wWWWw..', '..wWWWw..', '.lwWWWwl.', 'lllllllll'],
  nephilim: ['ff.....ff', 'eff...ffe', 'Ref.y.feR', '.Re.y.eR.', '..ycccy..', '...ccc...', '...cyc...', '..cc.cc..', '..y...y..'],
  dueloBosque: ['....l....', '...lGl...', '..lGlGl..', '.lGl.lGl.', '...lGl...', '....w....', '....w....', '...www...', '..wwwww..'],
});
Object.assign(GLIFOS, { orbeNeph: ['...ggg...', '..glllg..', '.gllyllg.', 'glyyqyylg', 'glyqqqylg', 'glyyqyylg', '.gllyllg.', '..glllg..', '...ggg...'] });
Object.assign(FONDOS, { driiar: ['g', 'G'] });

Object.assign(CAPAS, {
  piernasNeph0: L({
    19: '......knnkknnk......',
    20: '......knnkknnk......',
    21: '.....kyyyk.kyyyk....',
  }),
  piernasNeph1: L({
    18: '...kck..............',
    19: '......knnkknnk......',
    20: '.....knnk..knnk.....',
    21: '....kyyyk..kyyyk....',
  }),
  alasNeph2: L({
    1: 'k..................k',
    2: 'kk................kk',
    3: 'kfk..............kfk',
    4: 'kOfk............kfOk',
    5: 'kyOfk..........kfOyk',
    6: 'koyOfk........kfOyok',
    7: '.kfoyOk......kOyofk.',
    8: '..kfoOk......kOofk..',
    9: '...kOfk......kfOk...',
    10: '....kk........kk....',
  }),
});
Object.assign(APARIENCIA, {
  driiarNeph2: { piel: { W: 'c', m: '4', w: 'B' }, back: [[], []], cuerpo: [['armaduraNeph'], ['armaduraNeph']], cabeza: [['cascoNeph'], ['cascoNeph']], quieto: 'piernasNeph0', paso: 'piernasNeph1' },
});
Object.assign(APARIENCIA.driiarNeph, { quieto: 'piernasNeph0', paso: 'piernasNeph1' });
Object.assign(OTROS, {
  orbeNeph: [
    ['..kkkk..', '.kGllGk.', 'kGlyqlGk', 'klyqqylk', 'klyqqylk', 'kGlyylGk', '.kGllGk.', '..kkkk..'],
    ['..kkkk..', '.kllGlk.', 'klGyylGk', 'kGyqqylk', 'klyqqyGk', 'kGlyylGk', '.klGllk.', '..kkkk..'],
  ],
});


// Ash (Seba 31-10): luchador del fénix — pelo rojo en llamas, torso y pies descubiertos, vendas en las muñecas, pantalón oscuro con faja dorada.
Object.assign(CAPAS, {
  cabezaAsh: L({
    1: '........f..f........',
    2: '.......feffef.......',
    3: '......kRefeeRk......',
    4: '.....kRReRRRRRk.....',
    5: '.....kRRRRRRRRk.....',
    6: '.....kRkPPPPkRk.....',
    7: '.....kRPkPPkPRk.....',
    8: '.....kRPPPPPPRk.....',
    9: '......kPPPPPPk......',
    10: '.......kPrrPk.......',
    11: '........kPPk........',
  }),
  torsoAsh: L({
    12: '.....kkPPPPPPkk.....',
    13: '....kPPPpPPpPPPk....',
    14: '...kPPkPPPPPPkPPk...',
    15: '...kPpkPpPPpPkpPk...',
    16: '...kqqkPPpPpPkqqk...',
    17: '...kPPkyyXXyykPPk...',
    18: '....kk.knnnnnk.kk...',
  }),
  piernasAsh0: L({
    19: '......knnkknnk......',
    20: '......knrkknrk......',
    21: '.....kPPPk.kPPPk....',
  }),
  piernasAsh1: L({
    19: '......knnkknnk......',
    20: '.....knrk..knrk.....',
    21: '....kPPPk..kPPPk....',
  }),
});
Object.assign(APARIENCIA, {
  ash: { piel: { W: 'R', m: 'R', w: 'P' }, back: [[], []], cuerpo: [['torsoAsh'], ['torsoAsh']], cabeza: [['cabezaAsh'], ['cabezaAsh']], quieto: 'piernasAsh0', paso: 'piernasAsh1' },
});
Object.assign(GLIFOS, {
  punosFenix: ['...f.f...', '..fyfyf..', '.fyqqqyf.', '.kPPPPPk.', '.kPkPkPk.', '.kPPPPPk.', '..kPPPk..', '..kqqqk..', '..kkkkk..'],
  patadaFenix: ['f........', 'ff.......', '.ff......', '..fffk...', '...kPPk..', '....kPPk.', '.....kPPP', '......kPP', '.........'],
  espirituFenix: ['f...y...f', 'ff..y..ff', '.ffyyyff.', '..fyqyf..', '...yyy...', '....y....', '...f.f...', '..f...f..', '.........'],
  pielBrasa: ['...f.f...', '..fyfyf..', '..kPPPk..', '.kPPfPPk.', '.kPfyfPk.', '.kPPfPPk.', '..kPPPk..', '...kPk...', '....k....'],
});
Object.assign(FONDOS, { ash: ['r', 'R'] });


// Vario (Seba 02-11): ilusionista de los Errantes — máscara de sol (dorada, con rayos) y luna (blanca), pelo oscuro, traje magenta simple con camisa blanca y moño, guantes blancos.
Object.assign(CAPAS, {
  cabezaVario: L({
    1: '.......y............',
    2: '....y...y...........',
    3: '.....y.kkkkkk.......',
    4: '......kOyyqq4k......',
    5: '...y.kOyyyqqq4k.....',
    6: '.....kOkkyqkk4k.....',
    7: '..yyykOkkyqkk4k.....',
    8: '.....kOyyyqqq4k.....',
    9: '...y.kOykkkkq4k.....',
    10: '....y.kOykkq4k......',
    11: '.....y.kOyq4k.......',
    12: '........kkkk........',
    13: '........y...........',
  }),
  trajeVario: L({
    11: '......kNMqqMNk......',
    12: '.....kNMMqqMMNk.....',
    13: '....kNMkMqqMkMNk....',
    14: '....kMNkMqhMkNMk....',
    15: '....kMNkMXXMkNMk....',
    16: '....kqqkMNNMkqqk....',
    17: '....kqqkNMMNkqqk....',
    18: '.....kk.kNNk.kk.....',
  }),
  piernasVario0: L({
    19: '.......knkknk.......',
    20: '.......knkknk.......',
    21: '......kkkk.kkkk.....',
  }),
  piernasVario1: L({
    19: '.......knkknk.......',
    20: '......knk..knk......',
    21: '.....kkkk..kkkk.....',
  }),
});
Object.assign(APARIENCIA, {
  vario: { piel: { W: 'n', m: 'n', P: 'n', p: 'n', w: 'k' }, back: [[], []], cuerpo: [['trajeVario'], ['trajeVario']], cabeza: [['cabezaVario'], ['cabezaVario']], quieto: 'piernasVario0', paso: 'piernasVario1' },
});
Object.assign(ARMAS_SPR, {
  // Carta en la mano enguantada: naipe blanco con un corazón magenta
  cartaVario: { g: [1, 6], rows: [
    '............', '............', '............', '............',
    '.....kkkk...', '....kqqqqk..', 'qq.kqhMhqk..', '....kqMqqk..',
    '.....kqqqk..', '......kkk...', '............', '............'] },
});
Object.assign(OTROS, {
  cartaVario: [
    ['..kkkk..', '.kqqqqk.', '.kqhMqk.', '.kqMMqk.', '.kqqMqk.', '.kqqqqk.', '..kkkk..', '........'],
    ['........', '.kkkkkk.', 'kqqhMqqk', 'kqMMMqqk', 'kqqqqqqk', '.kkkkkk.', '........', '........'],
  ],
  corazonVario: [
    ['.kk..kk.', 'khhkkMhk', 'khqhMMMk', 'kMhMMMMk', '.kMMMMk.', '..kMMk..', '...kk...', '........'],
    ['........', '.kk..kk.', 'khhkhMhk', 'kMqMMMMk', '.kMMMMk.', '..kMMk..', '...kk...', '........'],
  ],
});
Object.assign(GLIFOS, {
  encanto: ['.hh...hh.', 'hMMh.hMMh', 'hMqMhMMMh', 'hMMMMMMMh', '.hMMMMMh.', '..hMMMh..', '...hMh...', '....h....', '....q....'],
  polvoEstrellas: ['....q....', '...qhq...', '.hhhqhhh.', 'hMMMhMMMh', 'MMhMMMhMM', '.MMMMMMM.', '..q...q..', '.qhq.qhq.', '..q...q..'],
  armario: ['.kkkkkkk.', 'kyyhyhyyk', 'kNNNyNNNk', 'kNhNyNhNk', 'kNNoyoNNk', 'kNhNyNhNk', 'kNNNyNNNk', 'kyyyyyyyk', '.kkkkkkk.'],
  actoFinal: ['y...kkk..', '.y.kyqqk.', 'yy.kOqvk.', '.ykOykqk.', 'yykOyqqk.', '.y.kOq4k.', 'y..kkyqk.', '....kkk..', '.........'],
  mascaraVario: ['y.y.kkk..', '.yykOqqk.', 'yyykykqk.', '.ykOyqqk.', 'yykOoqvk.', '.y.kyq4k.', '..y.kkk..', '.........', '.........'],
});
Object.assign(FONDOS, { vario: ['N', 'M'], errantes: ['N', 'v'] });


// Æthar (Seba 05-11): mago invocador (referencia 8 bit) — capucha y capa café con remates claros, cara de sombra con ojos celestes,
// inscripciones blancas en la capa, leve tinte azul al medio del traje y cinturón dorado. Las runas que lo rodean se dibujan en render.
Object.assign(CAPAS, {
  capuchaAethar: L({
    1: '.......kk...........',
    2: '.......kWWk.........',
    3: '.......kWWmWk.......',
    4: '......kWWWWmWk......',
    5: '.....kWmppppmWk.....',
    6: '.....kmkkkkkkmk.....',
    7: '.....kmkckkckmk.....',
    8: '.....kwkkkkkkmk.....',
    9: '.....kmWkkkkWmk.....',
    10: '....kpmWWkkWWmpk....',
  }),
  tunicaAethar: L({
    11: '....kWmpWBBWpmWk....',
    12: '...kWWmkWbBWkmWWk...',
    13: '...kWqmkWBbWkmqWk...',
    14: '...kwmWkyXXykWmwk...',
    15: '...kWqmkWbBWkmqWk...',
    16: '...kpWWkWBbWkWWpk...',
    17: '..kwWmWkWbBWkWmWwk..',
    18: '..kWqmWWWBbWWWmqWk..',
    19: '..kwmWWWkBBkWWWmwk..',
    20: '.kWWqmWWkbbkWWmqWWk.',
    21: '.kppWpk......kpWppk.',
  }),
});
Object.assign(APARIENCIA, {
  aethar: { piel: { W: 'k', m: 'k', P: 'k', p: 'k', w: 'p' }, back: [[], []], cuerpo: [['tunicaAethar'], ['tunicaAethar']], cabeza: [['capuchaAethar'], ['capuchaAethar']] },
});
Object.assign(ARMAS_SPR, {
  // Runa en la mano: rombo rúnico celeste que flota sobre la palma
  runaMano: { g: [1, 6], rows: [
    '............', '............', '............', '.....kk.....',
    '....kcck....', '...kcqBck...', '.k.kcBBck...', '....kcck....',
    '.....kk.....', '............', '............', '............'] },
});
Object.assign(GLIFOS, {
  impactoRunico: ['....c....', '...cBc...', '..cB.Bc..', '.cB.c.Bc.', 'cB.cqc.Bc', '.cB.c.Bc.', '..cB.Bc..', '.c.cBc.c.', 'c...c...c'],
  ondaRunica: ['..ccccc..', '.c.....c.', 'c..ccc..c', 'c.c...c.c', 'c.c.q.c.c', 'c.c...c.c', 'c..ccc..c', '.c.....c.', '..ccccc..'],
  vacio: ['.c..c..c.', '..c.c.c..', 'c..cBc..c', '..cBqBc..', 'ccBqqqBcc', '..cBqBc..', 'c..cBc..c', '..c.c.c..', '.c..c..c.'],
  resonancia: ['....c....', '...cqc...', '..c.B.c..', '.cB...Bc.', 'cqB.c.Bqc', '.cB...Bc.', '..c.B.c..', '...cqc...', '....c....'],
});
Object.assign(FONDOS, { aethar: ['n', 'b'] });


// Fatum (Seba 05-11): brujo necrófago (referencia 8 bit) — capucha y túnica morado oscuro con bordados dorados apagados, pelo largo blanco,
// cara pálida de ceño duro, calavera en el hombro y gema verde en el cinturón. El fuego verde y las almas se dibujan en render.
Object.assign(CAPAS, {
  capuchaFatum: L({
    1: '........kkk.........',
    2: '.......kn1nk........',
    3: '......kn1nnnk.......',
    4: '.....kn1nnnnnk......',
    5: '.....kn44qqq4nk.....',
    6: '.....kn4k33k4nk.....',
    7: '.....kn433334nk.....',
    8: '.....kq43kk34qk.....',
    9: '....knq433334qnk....',
  }),
  tunicaFatum: L({
    10: '..kqqqkn1nqq4n1nk...',
    11: '..qkqkqn1n4qqn1n1k..',
    12: '..kqqqkn1nOuOn1nn1k.',
    13: '...kkn1nOOOOOOn1nk..',
    14: '...knn1n1XuXn1nnk...',
    15: '...kn1nn1nn1nn1nk...',
    16: '..k3kn1nOn1nOn1k3k..',
    17: '..kn1nn1nOOnn1nn1nk.',
    18: '.kn1nn1nOnnOn1nn1nk.',
    19: '.k1nkn1nnOOnn1nkn1k.',
    20: 'kn1k.kn1nnnn1nk.k1nk',
    21: 'k1k...kn1nn1nk...kk.',
  }),
});
Object.assign(APARIENCIA, {
  fatum: { piel: { W: 'q', m: '4', P: '3', p: '3', w: 'n' }, back: [[], []], cuerpo: [['tunicaFatum'], ['tunicaFatum']], cabeza: [['capuchaFatum'], ['capuchaFatum']] },
});
Object.assign(ARMAS_SPR, {
  // Fuego verde en la mano: llamita espectral sobre la palma pálida
  fuegoMano: { g: [1, 7], rows: [
    '............', '............', '.....u......', '....uJ......',
    '...uJJu.....', '...JuJJ.....', '...jJJj.....', '.33.jj......',
    '............', '............', '............', '............'] },
});
Object.assign(GLIFOS, {
  castigo: ['...uJ....', '..uJJj...', '.uJuJJj..', '.JJJJJj..', '.JkJkJj..', '..JJJJ...', '...J.J...', '..j...j..', '.j.....j.'],
  pozoMaldito: ['.........', '..J...J..', '.u.J.J.u.', '...uJu...', '.knnnnnk.', 'kn.J.J.nk', 'knJuJuJnk', '.knnnnnk.', '..kkkkk..'],
  chaos: ['.u..J..u.', '..J.u.J..', 'J..uJu..J', '..uJuJu..', '.JJkJkJJ.', '..JJJJJ..', '...J.J...', '.J.....J.', 'J...J...J'],
  distanciaMaldita: ['J........', '.J.......', '..u......', '...J.....', '....u....', '.....J...', '......u..', '.......Jk', '.......kk'],
});
Object.assign(FONDOS, { fatum: ['n', 'j'] });

// Jürgen (Seba 05-11): enano constructor (referencia 8 bit) — barba roja trenzada con cuentas de oro, gafas de forja en la frente,
// cejas duras y nariz colorada, capa roja, chaleco de cuero con cinturón dorado, botas grandes y una llave inglesa a la espalda.
// El cuerpo base se oculta (piel → transparente) para dibujar un enano bajo y ancho.
Object.assign(CAPAS, {
  cuerpoJurgen: L({
    3: '.......wWmmWw.......',
    4: '......wmmmmmmw......',
    5: '.....wOOOwwOOOw.....',
    6: '.....OcBOmmOcBO.....',
    7: '.....mOOOPPOOOm.....',
    8: '.....mWWPPPPWWm.....',
    9: '.....mPkPPPPkPm.....',
    10: '.....mPPPRRPPPm.....',
    11: '....mmmmPRRPmmmm....',
    12: '...rmWmmmmmmmmWmr...',
    13: '..rRmWmmmpmmmWmRr...',
    14: '.rRRwmWmmmmmmWmwRr..',
    15: '.rRPwwmWmmmmWmwwPRr.',
    16: '.rRPwwwmWmmWmwwwPRr.',
    17: '.rRpwwwWyOOyWwwwpRr.',
    18: '.rRRwOwwmwwmwwOwRRr.',
  }),
  piernasJurgen0: L({
    19: '..rRr.12111121.rRr..',
    20: '...rr.wWWw.wWWw.rr..',
    21: '.....wwOWw.wwOWw....',
  }),
  piernasJurgen1: L({
    19: '..rRr121....121rRr..',
    20: '...rwWWw....wWWwr...',
    21: '...wwOWw.....wwOWw..',
  }),
  llaveJurgen: L({
    0: '.3...3..............',
    1: '.34.43..............',
    2: '..343...............',
    3: '...43...............',
    4: '....43..............',
    5: '.....3..............',
  }),
});
const OCULTO = { W: '_', m: '_', P: '_', p: '_', k: '_', x: '_', X: '_', z: '_', O: '_', w: '_' };
Object.assign(APARIENCIA, {
  jurgen: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoJurgen'], ['cuerpoJurgen']], cabeza: [[], []], quieto: 'piernasJurgen0', paso: 'piernasJurgen1' },
});
Object.assign(ARMAS_SPR, {
  // Trabuco: culata de madera, caño de acero y boca de bronce acampanada
  trabuco: { g: [3, 7], rows: ['............', '............', '............', '.........Oy.', '..wbcccccOyq', 'mmWbBBBBBBOy', 'mWWWoBbbbbOO', 'wmWw.Ow..Oy.', '.wWw.O......', '............', '............', '............'] },
});
Object.assign(OTROS, {
  // Torreta de brasas: cuerpo blindado rojo con remaches de oro, collar de bronce y cuatro patas mecánicas (los cañones van en render)
  torretaBrasas: ['....rrrrrrrr....', '...rReeeeeeRr...', '..rReRRRRRReRr..', '..rRRyRRRRyRRr..', '..rRRRR11RRRRr..', '..rRRRR11RRRRr..', '..rrRRyRRyRRrr..', '...orrrrrrrro...', '....o2O22O2o....', '.....232232.....', '...223.22.322...', '..23..2112..32..', '.23...2..2...32.', '2O3.........3O2.'],
  lamparaMina: ['...kk...', '..k22k..', '.k2222k.', 'k2yyyy2k', 'k2yqqy2k', 'k2yqqy2k', 'k2yyyy2k', '.k2222k.', '.k1111k.'],
});
Object.assign(GLIFOS, {
  mechaCorta: ['......y.f', '.....f.y.', '....k....', '...k.....', '.rRRr....', '.rRRr....', '.reRr....', '.rRRr....', '.rrrr....'],
  lamparaMina: ['...kk....', '..k22k...', '.k2yy2k..', '.k2qy2k..', '.k2yy2k..', '..k22k...', 'y.....y..', '.y...y...', '..yyy....'],
  torretaBrasas: ['.........', '.RRRR2222', '.ReRR....', '.RRRR2222', '..yy.....', '..22..f..', '.2..2.ff.', '2....2...', '.........'],
  cartuchoDoble: ['.........', '.RR..RR..', '.ReR.ReR.', '.RRR.RRR.', '.RRR.RRR.', '.RRR.RRR.', '.OOO.OOO.', '.yOO.yOO.', '.........'],
});
Object.assign(FONDOS, { jurgen: ['w', 'r'] });

// Vatrius (Seba 05-11): vampiro espadachín (referencia 8 bit) — pelo blanco desordenado, cara pálida y ojos rojos,
// cuello alto carmesí, chorrera blanca, levita negra con forro rojo y faldones, cinturón de plata, botas altas; rapiera de plata.
// El cuerpo base se oculta (como Jürgen) para dibujar su silueta alta y la capa.
Object.assign(CAPAS, {
  cuerpoVatrius: L({
    1: '........344.........',
    2: '.......3444q4.......',
    3: '......3444q4443.....',
    4: '.....34q44444q43....',
    5: '.....344qqqqq443....',
    6: '.....34qqqqqqP43....',
    7: '.....34qeqqeqP43....',
    8: '.....r4qqqqqqP4r....',
    9: '....rR3qqPPqqP3Rr...',
    10: '...rRRr3qqqqP3rRRr..',
    11: '...rRRrkqqqqqkrRRr..',
    12: '..rnnRrkqqqqqkrRnnr.',
    13: '..rnnnRkkqPqkkRnnnr.',
    14: '..rnnnnRkqqqkRnnnnr.',
    15: '..rqnnnnRkqkRnnnnqr.',
    16: '..rqnnnnnRkRnnnnnqr.',
    17: '..rnnnRn2c22c2nRnnr.',
    18: '..rrnnRnnnnnnnnRnrr.',
  }),
  piernasVatrius0: L({
    19: '...rr.nRn1.1nRn.rr..',
    20: '....r...k1.k1...r...',
    21: '.......kkk.kkk......',
  }),
  piernasVatrius1: L({
    19: '...rr.nRn1..1nRnrr..',
    20: '....r..k1....k1.r...',
    21: '......kkk....kkk....',
  }),
});
Object.assign(APARIENCIA, {
  vatrius: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoVatrius'], ['cuerpoVatrius']], cabeza: [[], []], quieto: 'piernasVatrius0', paso: 'piernasVatrius1' },
});
Object.assign(ARMAS_SPR, {
  // Rapiera: hoja fina y larga de plata, guarnición de lazo dorada
  rapiera: { g: [3, 6], rows: ['...............', '...............', '...............', '...............', '..y............', '.o.y...........', 'yO4w4cccccccccq', '.o.y...........', '..y............', '...............', '...............', '...............'] },
});
Object.assign(GLIFOS, {
  estocada: ['........q', '.......c.', '......c..', '.....c...', '....c....', '.y.c.....', '..y......', '.o.y.....', 'o........'],
  sedSangre: ['....R....', '...ReR...', '..ReeeR..', '.RReeeRR.', '.RRRRRRR.', '.RqRRRqR.', '..q...q..', '..RRRRR..', '...RRR...'],
  danzaCarmesi: ['R.......R', '.R.....R.', '..e...e..', '...R.R...', '....q....', '...R.R...', '..e...e..', '.R.....R.', 'R.......R'],
  gotasSangre: ['..R......', '.ReR..R..', '.RRR.ReR.', '..R..RRR.', '......R..', '...R.....', '..ReR....', '..RRR....', '...R.....'],
});
Object.assign(FONDOS, { vatrius: ['n', 'r'] });

// Seba (30-10): retrato «solo de la cara» de cada héroe (8 bit), para el aviso de kills y otros íconos.
// Se recorta la cabeza del sprite del personaje y se pone sobre un marco oscuro.
const cacheCara = new Map();
function caraHeroe(heroe, color = 0) {
  const k = heroe + '|' + color;
  if (cacheCara.has(k)) return cacheCara.get(k);
  const pj = personaje({ clase: heroe, ropa: 0, arbol: null, botas: false, color }, 0).der;
  const W = 18, H = 17, c = nuevoCanvas(W, H), g = c.getContext('2d');
  g.fillStyle = PALETA.tinta; g.fillRect(0, 0, W, H);
  g.fillStyle = PALETA.noche; g.fillRect(1, 1, W - 2, H - 2);
  g.fillStyle = PALETA.piedra0; g.fillRect(1, H - 4, W - 2, 3);
  // la cabeza ocupa las filas 2 a 16 del sprite (22x24 con contorno)
  g.save(); g.beginPath(); g.rect(1, 1, W - 2, H - 2); g.clip();
  g.drawImage(pj, 2, 2, 18, 15, 0, 1, 18, 15);
  g.restore();
  // Detalles para reconocer a los de cara oscura (Seba 30-10)
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x, y, 1, 1); };
  if (heroe === 'nigromante') { px(11, 5, PALETA.espectro2); px(12, 5, PALETA.espectro2); }   // Karilthal (Seba 05-12): cuencas con fuego verde
  if (heroe === 'shai') { for (const x of [7, 10]) { px(x, 9, PALETA.magia); px(x, 8, PALETA.tinta); } }   // Shai: ojos color magia
  if (heroe === 'fatum') { for (const x of [7, 10]) px(x, 6, PALETA.espectro2); }
  if (heroe === 'vatrius' && aBase('vatrius')) { px(7, 7, PALETA.carmesi2); px(10, 7, PALETA.carmesi2); }   // Vatrius: ojos rojos
  if (heroe === 'jurgen') { px(6, 6, PALETA.pergamino2); px(11, 6, PALETA.pergamino2); }   // Jürgen: brillo de las gafas   // Fatum: ojos con brillo verde
  if (heroe === 'aethar') { for (const x of [7, 10]) px(x, 7, PALETA.acero2); }   // Æthar: ojos celestes
  if (heroe === 'tenebris') { for (const x of [7, 10]) px(x, 9, PALETA.bosque2); }   // Tenebris: ojos verdes
  cacheCara.set(k, c);
  return c;
}

// Tenebris (Seba 30-10): la parca — capucha negra grande con volumen y pliegues (como la de Shai), cara de sombra
// con dos ojos verdes que titilan (el titileo se dibuja en render), túnica negra rasgada y guadaña de bastón largo.
Object.assign(CAPAS, {
  capuchaTen: L({
    1: '..........n.........',
    2: '.........nn.........',
    3: '........nn1n........',
    4: '.......nnnn1n.......',
    5: '......nnnnnn1n......',
    6: '.....nn1nnnnn1n.....',
    7: '.....n1kkkkkkn1n....',
    8: '....nn1kkkkkkk1n....',
    9: '....nn1klkklkk1n....',
    10: '....nn1kkkkkkk1n....',
    11: '....n1nkkkkkknn1....',
    12: '.....n1nnkknn1n.....',
    13: '......nnnnnnnn......',
  }),
  tunicaTen: L({
    14: '.....nn1nnnnn1n.....',
    15: '....nn1nnnnnnn1n....',
    16: '....n1nnnnnnnnn1n...',
    17: '....nnXXXXXXXXnn....',
    18: '...nn1nnnnnnnn1nn...',
    19: '...n1nnn.nn.nnn1n...',
    20: '...n1n.n.nn.n.n1n...',
    21: '..n..n.n....n..n.n..',
  }),
  capaTen: L({
    10: '...nn..........nn...',
    11: '...n1..........1n...',
    12: '..nn1..........1nn..',
    13: '..n1............1n..',
  }),
});
Object.assign(APARIENCIA, {
  tenebris: {
    piel: { W: 'n', m: '1', w: 'k' },
    back: [['capaTen'], ['capaTen']],
    cuerpo: [['tunicaTen'], ['tunicaTen']],
    cabeza: [['capuchaTen'], ['capuchaTen']],
  },
});
Object.assign(ARMAS_SPR, {
  // Guadaña: bastón largo de madera oscura con virolas de hierro, y una hoja curva de acero que vuelve hacia la mano
  // (filo claro por dentro), unida con una gema verde. 15 de ancho: el agarre queda a un tercio del bastón.
  guadana: { g: [5, 7], S: 31, rows: [
    '......................',
    '...........kkkkk......',
    '.........kkbbbBBkk....',
    '.......kk3ccccBBBBk...',
    '.....kkqqqkkkkkqBBBk..',
    '....kqkk.......kqBBk..',
    '...k...........kqBk...',
    'wWWWW2WWWWWWWWW2kcBk..',
    '...............kkk....',
    '......................',
    '......................',
    '......................'] },
});
Object.assign(OTROS, {
  // Seba (30-10): manto negro y cara de calavera negra con ojos verdes
  almaErrante: [
    ['....kkk....', '..kknnnkk..', '.knn111nnk.', '.kn1l1l1nk.', '.kn11111nk.', '.knn1k1nnk.', '.kn2nnn2nk.', '.knnnnnnnk.', '..kn2nn2nk.', '..knnnnnk..', '...kn2nk...', '....knk....', '.....k.....'],
    ['....kkk....', '..kknnnkk..', '.knn111nnk.', '.kn1l1l1nk.', '.kn11111nk.', '.knn1k1nnk.', '.kn2nnn2nk.', '.knnnnnnnk.', '.kn2nn2nk..', '..knnnnnk..', '...kn2nk...', '...knk.....', '...k.......'],
  ],
});
Object.assign(GLIFOS, {
  almaErrante: ['...nnn...', '..nnnnn..', '..nkqkn..', '..nnnnn..', '..nnknn..', '.nnnnn...', 'n.nnn....', '..n.n....', '.n.......'],
  siega: ['..nnnn...', '.n....nn.', '......q.n', '.......qn', '.......1n', '......1..', '.....1...', '....1....', '...1.....'],
  pozoMaldad: ['...n.n...', '..n.n.n..', '...nnn...', '.kknnnkk.', 'kn.n.n.nk', 'knn.n.nnk', 'kn.n.n.nk', '.kknnnkk.', '...kkk...'],
  mantoSombras: ['...nnn...', '..n...n..', '.n.q.q.n.', '.n.....n.', 'n.nnnnn.n', 'n.n...n.n', 'n.n...n.n', 'nn.....nn', 'n.......n'],
});
Object.assign(FONDOS, { tenebris: ['3', '4'] });   // Seba (30-10): íconos negros sobre piedra clara


// Lei (Seba 05-11, 2.ª versión: más estilizada y femenina): cabeza chica de perfil, coleta alta que sube y cae hacia atrás
// con brillo azulado, ojo con pestañas, máscara negra sobre nariz y boca, aro celeste, pañuelo celeste al viento, hombros
// angostos, brazos finos, top negro, cintura delgada con fajín celeste, pantalón negro ancho atado en los tobillos.
Object.assign(CAPAS, {
  cuerpoLei: L({
    3: '......nn............',
    4: '.....nbnBcnn........',
    5: '....nn..nnnnnnn.....',
    6: '....nb..nnnnmpmm....',
    7: '...nb...nnmmmkkm....',
    8: '...nb...nnmmmkqm....',
    9: '...n.....cmmmmmm....',
    10: '..nb.....Bmkkkkk....',
    11: '..n...Bc.cBkkkB.....',
    12: '.....B...mnnnnm.....',
    13: '........mn1nn1nm....',
    14: '........k.nnnn.k....',
    15: '........k..mm..k....',
    16: '........m.BcBB.m....',
    17: '.........nnnnnn.....',
    18: '.....Bc..nnn1nn.....',
  }),
  piernasLei0: L({
    19: '......B.nnn1nn1n....',
    20: '........nn1n.nn1n...',
    21: '.........ck...ck....',
  }),
  piernasLei1: L({
    19: '......B.nnn1n.nn1n..',
    20: '.......nn1n...nn1n..',
    21: '.......ck......ck...',
  }),
});
Object.assign(APARIENCIA, {
  lei: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoLei'], ['cuerpoLei']], cabeza: [[], []], quieto: 'piernasLei0', paso: 'piernasLei1' },
});
Object.assign(ARMAS_SPR, {
  // Abanico de guerra abierto: varillas negras con nervios celestes y borde de luz; mango de madera con remache dorado
  abanicoLei: { g: [1, 5], rows: [
    '.........',
    '.....nc..',
    '....nBnc.',
    '...nBnBnc',
    '..wnBnBnc',
    '.Owncnnnc',
    '..wnBnBnc',
    '...nBnBnc',
    '....nBnc.',
    '.....nc..',
    '.........',
    '.........'] },
});
Object.assign(GLIFOS, {
  abanicosCruzados: ['c.......c', '.B.....B.', '..c...c..', '...B.B...', '....c....', '...B.B...', '..n...n..', '.nBn.nBn.', 'nBBn.nBBn'],
  abanicosViento: ['....ncc..', '..nnBnBc.', '.nBnBnBc.', 'OwnBnBnc.', '.nBnBnBc.', '..nnBnBc.', '....ncc..', 'c.c.c....', '.c.c.c...'],
  ojoVendaval: ['..ccccc..', '.c.....c.', 'c..BBB..c', 'c.B.q.B.c', 'c.B.q.B.c', 'c..BBB..c', '.c.....c.', '..c.c.c..', '...c.c...'],
  flotar: ['...nn....', '...mm....', '..nkkn...', '..nnnn...', '..n..n...', '.........', '.ccccccc.', '..ccccc..', '...ccc...'],
});
Object.assign(FONDOS, { lei: ['n', 'b'] });

// Aldor (Seba 09-11): enano del martillo (referencia 8 bit), «hermano» de Jürgen con su propia paleta — melena y barba trenzada
// color ceniza, cara clara a la vista (Seba 09-11: «parecía un simio»): piel pálida, cejas y bigote gris ceniza, ojos y nariz marcados, capa verde oscuro con broche de bronce, armadura de cuero con remaches de bronce,
// cinturón con hebilla, grebas de acero y botas con puntera de bronce. Cuerpo base oculto (como Jürgen).
Object.assign(CAPAS, {
  cuerpoAldor: L({
    3: '......3p4PP43.......',
    4: '.....34PPPPPP43.....',
    5: '....3PP4PPPP4PP3....',
    6: '....pP33qqqq33Pp....',
    7: '....3pqkqqqqkqp3....',
    8: '....3pqqqmmqqqp3....',
    9: '...3pp4p4qq4p4pp3...',
    10: '...3ppPPPPPPPPpp3...',
    11: '..ggG3pPPpPPPp3Ggg..',
    12: '.gGGGwWpPPpPPpWwGGg.',
    13: '.gGOywWWpPPPPpWWwGg.',
    14: '.gGGwwWWpPpPpWWwwGg.',
    15: '.gGgwwWWWpPpWWWwwgg.',
    16: '.gGgwwoWWWpWWWowwgg.',
    17: '.gGGwOooOoyoOooOwGGg',
    18: '.gGGwWWwwWWwwWWwGGg.',
  }),
  piernasAldor0: L({
    19: '..gGg.wW23WW32Ww.gGg',
    20: '...gg.wWWw.wWWw..gg.',
    21: '.....wwoWw.wwoWw....',
  }),
  piernasAldor1: L({
    19: '..gGg2Ww3....3wW2gGg',
    20: '...gwWWw....wWWwg...',
    21: '...wwoWw.....wwoWw..',
  }),
});
Object.assign(APARIENCIA, {
  aldor: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoAldor'], ['cuerpoAldor']], cabeza: [[], []], quieto: 'piernasAldor0', paso: 'piernasAldor1' },
});
Object.assign(ARMAS_SPR, {
  // Martillo de guerra de Aldor, más grande que él (más que la guadaña de Tenebris): mango de madera con anillos de bronce y pomo,
  // cabeza de piedra y acero con bordes claros, remaches de bronce en las esquinas y una runa de oro tallada en cada cara.
  martilloAldor: { g: [6, 5], S: 51, rows: [
    '......................23333332',
    '......................34444443',
    '......................3o2332o3',
    '......................33OyyO33',
    '......................332oo233',
    'oOwWWOmWWWWmWWOWWWmWWw33O22O33',
    'oowwwOWwwwwWwwOwwwWwww332oo233',
    '......................33OyyO33',
    '......................3o2332o3',
    '......................34444443',
    '......................23333332',
    '.......................222222.'] },
});
Object.assign(GLIFOS, {
  giroMartillo: ['..3333...', '.3....3..', '3..22..3.', '3.2442.3.', '..2442...', '3..22..3.', '.3..w.3..', '..33w3...', '....w....'],
  muroAldor: ['.........', '.2.3.2.3.', '2323232323'.slice(0, 9), '3o23o23o2', '232323232', '.........', 'l.l.l.l.l', '.p.p.p.p.', 'ppppppppp'],
  ecosMartillo: ['...444...', '..43334..', '...3w3...', '....w....', '....w....', '.o.....o.', 'o.O...O.o', '.o.OyO.o.', '..o...o..'],
  templeEnano: ['...PPP...', '..PPPPP..', '.PkPPPkP.', '.PPWWWPP.', '..PPPPP..', '..pPPPp..', 'yy.pPp.yy', 'yyy.p.yyy', '.yyyyyyy.'],
});
Object.assign(FONDOS, { aldor: ['g', 'w'] });

// Seba (11-11): Legios — caballero de armadura negra con remates dorados y yelmo cerrado con visor y penacho dorados, sobre un caballo café
// con crin oscura, bridas doradas y gualdrapa negra con borde de oro. Lanza negra con anillos y punta dorada.
Object.assign(CAPAS, {
  cuerpoLegios: L({
    3: '.......yO...........',
    4: '......yOy.nnnn......',
    5: '.....yO..n1222n.....',
    6: '.....O...nyyyyn.....',
    7: '.........n1kk1n.....',
    8: '.......OnnnnnnnO....',
    9: '......nnn12221nn.wW.',
    10: '.....nOnn12221nnwWWW',
    11: '....nnOnn1nn1nnwWkOW',
    12: '..wnnnOnnnnnnnwWWWmm',
    13: '.wwWnnOOOOOOOOWWW.kk',
    14: '.wWWWnnnnnnnnnWWm...',
    15: '.w.WWnOnOnOnOnWm....',
    16: '.w..WWmmmmmmmWWm....',
  }),
  piernasLegios0: L({
    17: '....Ww.w....Ww.w....',
    18: '....Ww.w....Ww.w....',
    19: '....Ww..w...Ww..w...',
    20: '....OO..w...OO..w...',
    21: '....kk..k...kk..k...',
  }),
  piernasLegios1: L({
    17: '...Ww..w.....Ww.w...',
    18: '...Ww...w....Ww..w..',
    19: '..Ww....w...Ww...w..',
    20: '..OO.....w..OO....w.',
    21: '..kk.....k..kk....k.',
  }),
});
Object.assign(APARIENCIA, {
  legios: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoLegios'], ['cuerpoLegios']], cabeza: [[], []], quieto: 'piernasLegios0', paso: 'piernasLegios1' },
});
Object.assign(ARMAS_SPR, {
  lanzaLegios: { g: [3, 6], S: 35, rows: [
    '........................', '........................', '........................', '........................',
    '...................y....', '..................OyyO..', 'nnnnOnnnnnnOnnnnnnOyyyyq', '..................OyyO..',
    '.............OyO...y....', '..............O.........', '........................', '........................'] },
});
Object.assign(GLIFOS, {
  cargaLegios:     ['.......yq', '......yy.', 'O.O.Oy...', '.....y...', 'OOOOy....', '...y.....', 'O.y.O.O..', '.y.......', 'y........'],
  escudoJuramento: ['.OOOOOOO.', 'OnnnynnnO', 'OnnyyynnO', 'OnnnynnnO', 'OnnnynnnO', '.OnnynnO.', '.OnnnnnO.', '..OnnnO..', '...OOO...'],
  porElRey:        ['....y....', '..y.y.y..', 'yyqqqyy..', '..yqqqqyy', '...qqq...', '..O.O.O..', '..O.O.O..', '..O.O.O..', '.OOOOOOO.'],
  juicioDorado:    ['....y....', '...yqy...', '....y....', '....O....', '....O....', '....O....', '.y..O..y.', '..yyOyy..', '.y.yyy.y.'],
});
Object.assign(FONDOS, { legios: ['n', 'O'] });
Object.assign(OTROS, {
  // Legios: paloma dorada minimalista de Por el Rey (alas abiertas)
  escudoLegios: ['.OOOOOOO.', 'OnnnynnnO', 'OnnyyynnO', 'OnnnynnnO', 'OnnnynnnO', '.OnnynnO.', '.OnnnnnO.', '..OnnnO..', '...OOO...'],   // Escudo del juramento
  palomaRey: ['y.........y', 'yy.......yy', '.yyy.q.yyy.', '..yyyqyyy..', '....yyy....', '....yOy....', '...y.y.y...'],
});

// Seba (13-11): Kiro, guerrero del desierto — fiel a la referencia 8 bit: cabello rojo intenso despeinado y puntiagudo con mechones que caen
// a los lados, cara curtida, torso descubierto con chaleco oscuro abierto de ribetes dorados, brazaletes dorados y muñequeras oscuras,
// faja roja anudada al frente, bombachos color crema anchos, vendas oscuras con bandas doradas y pies descalzos.
// La cinta roja de la cabeza (coleta) y la tela roja que ondea detrás se dibujan aparte en render (se mueven con el viento y al atacar).
Object.assign(CAPAS, {
  cuerpoKiro: L({
    3: '......r.R.Rr.r......',
    4: '.....rRReRRRRRr.....',
    5: '....rRRReRRRReRRr...',
    6: '....RrRkmmmkRRrR....',
    7: '....RPqkmmmqkPRr....',
    8: '....rPPPPPPPPPRr....',
    9: '....R.pPPpPPp..Rr...',
    10: '.....OnnnpnnnO......',
    11: '....pOnnpppnnOp.....',
    12: '....pnOnpmpnOnp.....',
    13: '....OnOnpppnOnO.....',
    14: '....nnRRRRRRRnn.....',
    15: '....p.PRRrRRP.p.....',
    16: '....PPPPPrPPPPP.....',
    17: '...PPPpPPrPPpPPP....',
  }),
  piernasKiro0: L({
    18: '...PPpPPP.PPPpPP....',
    19: '....PPPP...PPPP.....',
    20: '....OwwO...OwwO.....',
    21: '....pppk...kppp.....',
  }),
  piernasKiro1: L({
    18: '..PPpPPP...PPPpPP...',
    19: '..PPPP.......PPPP...',
    20: '..OwwO.......OwwO...',
    21: '..pppk.......kppp...',
  }),
});
Object.assign(APARIENCIA, {
  kiro: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoKiro'], ['cuerpoKiro']], cabeza: [[], []], quieto: 'piernasKiro0', paso: 'piernasKiro1' },
});
Object.assign(ARMAS_SPR, {
  // cimitarra curva: hoja plateada que se ensancha y curva hacia la punta, filo claro, guarda y pomo dorados, empuñadura oscura
  cimitarraKiro: { g: [1, 6], S: 31, rows: ['................', '................', '................', '...............q', '.............4q3', '...y.......44q3.', 'wwwOyq444443333.', '...y.33333......', '................', '................', '................', '................'] },
});
Object.assign(GLIFOS, {
  tajoKiro:      ['........q', '......4q.', '....44q..', '..443....', 'P.33.....', '.P...P...', 'P.P.P.P..', '.P.P.P...', 'PPPPPPPPP'],
  pozoArena:     ['.........', '..PPPPP..', '.PpppppP.', 'PpmmmmmpP', 'PpmwwwmpP', 'PpmmmmmpP', '.PpppppP.', '..PPPPP..', '.........'],
  tormentaArena: ['PPPPPPPPP', '.PpppppP.', '..PpppP..', '..PpmpP..', '...PpP...', '...PmP...', '....P....', '...P.P...', '..P...P..'],
  pasoEnFalso:   ['...RR....', '..RRRe...', '..Rpp....', '..nOn....', '.P.R..PP.', 'P..P.P..P', '..P.P..P.', '.P...P...', 'P.....P..'],
});
Object.assign(FONDOS, { kiro: ['r', 'p'] });

// Seba (12-11): Ora, oráculo de las mareas — fiel a la referencia 8 bit: aro dorado flotante con gema celeste sobre la cabeza, cabello azul
// marino largo y suelto con mechones azules, cara clara con ojos celestes, cuello dorado con gema, túnica azul marino al centro con gemas
// celestes, mangas anchas blancas forradas en celeste, sobretodo blanco con ribetes dorados, botas oscuras con detalles de oro.
// (Distinta de Lei: Lei es celeste/blanca con abanicos; Ora es azul marino, blanco y dorado, sin arma.)
Object.assign(CAPAS, {
  cuerpoOra: L({
    3: '......OOOHHOOO......',
    4: '......O.EFFE.O......',
    5: '.......EFFFFE.......',
    6: '.....EFFFFFFFFE.....',
    7: '....EFFFqFFqFFFE....',
    8: '....EFPHPPPPHPFE....',
    9: '...EFFPPPPPPPPFFE...',
    10: '...EFB.PPPpPP.BFE...',
    11: '..EFB..OqqqqO..BFE..',
    12: '..EFB.qcOOHOOcq.BFE.',
    13: '.EFB.qqcEFHFEcqq.BF.',
    14: '.EF.qqcqEFFFEqcqq.FE',
    15: '.E..qcqOEFHFEOqcq..E',
    16: '....cq.qOEFEOq.qc...',
    17: '.....qOqqEFEqqOq....',
    18: '......OqqEFEqqO.....',
  }),
  piernasOra0: L({
    19: '.......OEEFEEO......',
    20: '.......EF..FE.......',
    21: '......kOk..kOk......',
  }),
  piernasOra1: L({
    19: '.......OEEFEEO......',
    20: '......EF....FE......',
    21: '.....kOk....kOk.....',
  }),
});
Object.assign(APARIENCIA, {
  ora: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoOra'], ['cuerpoOra']], cabeza: [[], []], quieto: 'piernasOra0', paso: 'piernasOra1' },
});
Object.assign(GLIFOS, {
  olaOra:     ['.........', '....HHH..', '..HHcqcH.', '.HH...cH.', 'HH....H..', 'H...HH...', 'H.HHcH...', 'HHcqqcHH.', 'FFFFFFFFF'],
  burbujaOra: ['..HHHHH..', '.H.....H.', 'H.qq....H', 'H.q.....H', 'H.......H', 'H.......H', 'H......cH', '.H....cH.', '..HHHHH..'],
  geiserOra:  ['...q.q...', '..qcqcq..', '...cHc...', '...HHH...', '...HcH...', '..HHcHH..', '..HcHcH..', '.HHHcHHH.', 'FFFFFFFFF'],
  gotasOra:   ['....H....', '...HcH...', '..HcqcH..', '..HcccH..', '...HHH...', '.H.....H.', 'HcH...HcH', 'HHH...HHH', '.H.....H.'],
});
Object.assign(FONDOS, { ora: ['E', 'F'] });
Object.assign(OTROS, { orbeAgua: ['.HH.', 'HqcH', 'HccH', '.HH.'] });

// Seba (11-11, ronda 2): Legios grande — el caballo ya mide como un héroe normal y el caballero va encima (lienzo 36×36):
// yelmo cerrado con visor en cruz y penacho dorado ancho, hombreras redondas con borde de oro, peto con cruz dorada, cinturón,
// greba con espuela dorada, capa corta que ondea; caballo café con crin oscura, bridas doradas, paño negro con borde de oro bajo la silla.
// Cuadros: 0 quieto, 1 y 2 galope (patas cruzadas).
const LEGIOS_GRANDE = [
  [
    '...............yyyO11...............',
    '.............yyyyyO11...............',
    '............yyyOOOO111..............',
    '...........yyOOO22O111..............',
    '..........yyOO.nnyyyyy..............',
    '.........yyOO..1221y11..............',
    '.........yOO...1221O11..............',
    '........yyO..2.1111111.2............',
    '........yOo232222222223222..........',
    '.......OOO22222221112222222..w......',
    '........o.OOOOOOO1O1OOOOOOO.W.w.....',
    '.............21n11O112111...wwW.....',
    '............O11nOOyOO211232wwOWWW...',
    '............On1n11O1121122OwwWOWW...',
    '...........Onn1n11O1121.222wWWOWWW..',
    '...........Onnn111O111...mwwOOOyOO..',
    '..........OnnnnOOOyOOO..WwwWWWWOWWW.',
    '..........OnnnnW.1111...mwwWWWWWooWW',
    '.........OnOWWWmW1111W.WwwWWW.ooWWwk',
    '.....wwWmmmOnnnnn1111mmmwwWWoo......',
    '....wWmmmWWOnnnnnn222WWwwWoo........',
    '...wwWWWWWWOnnnnnn322WWWWWWW........',
    '..wwWWWWWWOnnnnnyn222OWWWWW.........',
    '..wWwWWWWWOnnnnOnO222kWWWW..........',
    '.www.WWWWWOnnnnnOnOOOOWWWW..........',
    '.www...WWOnnnnnnnnnnnnOW............',
    '.wWw....WWOyOOyOOyOOyOOWW...........',
    '..www...WW..ww.W.....wwWW...........',
    '..www...WW..ww.......wwWW...........',
    '...www..Wm..ww.......wwWm...........',
    '........WW..ww.......wwWW...........',
    '........WW..ww.......wwWW...........',
    '........WW..ww.......wwWW...........',
    '........WW..ww.......wwWW...........',
    '........OO..OO.......OOOO...........',
    '.......kkk.kkk......kkkkk...........',
  ],
  [
    '...............yyyO11...............',
    '.............yyyyyO11...............',
    '............yyyOOOO111..............',
    '...........yyOOO22O111..............',
    '..........yyOO.nnyyyyy..............',
    '.........yyOO..1221y11..............',
    '.........yOO...1221O11..............',
    '........yyO..2.1111111.2............',
    '........yOo232222222223222..........',
    '.......OOO22222221112222222..w......',
    '........o.OOOOOOO1O1OOOOOOO.W.w.....',
    '.............21n11O112111...wwW.....',
    '............O11nOOyOO211232wwOWWW...',
    '............On1n11O1121122OwwWOWW...',
    '...........Onn1n11O1121.222wWWOWWW..',
    '...........Onnn111O111...mwwOOOyOO..',
    '..........OnnnnOOOyOOO..WwwWWWWOWWW.',
    '..........OnnnnW.1111...mwwWWWWWooWW',
    '.........OnOWWWmW1111W.WwwWWW.ooWWwk',
    '.....wwWmmmOnnnnn1111mmmwwWWoo......',
    '....wWmmmWWOnnnnnn222WWwwWoo........',
    '...wwWWWWWWOnnnnnn322WWWWWWW........',
    '..wwWWWWWWOnnnnnyn222OWWWWW.........',
    '..wWwWWWWWOnnnnOnO222kWWWW..........',
    '.www.WWWWWOnnnnnOnOOOOWWWW..........',
    '.www...WWOnnnnnnnnnnnnOW............',
    '.wWw....WWOyOOyOOyOOyOOWW...........',
    '..www...WW..ww.W....wwwWW...........',
    '..www..WWW..ww......ww.WWW..........',
    '...wwwWmW...www.....ww..Wm..........',
    '......WW.....ww....www..WW..........',
    '......WW.....www...ww...WWW.........',
    '.....WWW......ww..www....WW.........',
    '.....WW.......www.ww.....WWW........',
    '.....OO........OO.OO......OO........',
    '....kkk.......kkkkkk.....kkk........',
  ],
  [
    '...............yyyO11...............',
    '.............yyyyyO11...............',
    '............yyyOOOO111..............',
    '...........yyOOO22O111..............',
    '..........yyOO.nnyyyyy..............',
    '.........yyOO..1221y11..............',
    '.........yOO...1221O11..............',
    '........yyO..2.1111111.2............',
    '........yOo232222222223222..........',
    '.......OOO22222221112222222..w......',
    '........o.OOOOOOO1O1OOOOOOO.W.w.....',
    '.............21n11O112111...wwW.....',
    '............O11nOOyOO211232wwOWWW...',
    '............On1n11O1121122OwwWOWW...',
    '...........Onn1n11O1121.222wWWOWWW..',
    '...........Onnn111O111...mwwOOOyOO..',
    '..........OnnnnOOOyOOO..WwwWWWWOWWW.',
    '..........OnnnnW.1111...mwwWWWWWooWW',
    '.........OnOWWWmW1111W.WwwWWW.ooWWwk',
    '.....wwWmmmOnnnnn1111mmmwwWWoo......',
    '....wWmmmWWOnnnnnn222WWwwWoo........',
    '...wwWWWWWWOnnnnnn322WWWWWWW........',
    '..wwWWWWWWOnnnnnyn222OWWWWW.........',
    '..wWwWWWWWOnnnnOnO222kWWWW..........',
    '.www.WWWWWOnnnnnOnOOOOWWWW..........',
    '.www...WWOnnnnnnnnnnnnOW............',
    '.wWw....WWOyOOyOOyOOyOOWW...........',
    '..www...WW..ww.W.....wWWW...........',
    '..www...WW.www.......wWW............',
    '...www..WWmww.........mW............',
    '.........WWw.........WWW............',
    '.........WWW.........WWww...........',
    '.........wWW........WWWww...........',
    '.........wWWW.......WW.www..........',
    '.........OOOO.......OO..OO..........',
    '........kkkkk......kkk.kkk..........',
  ]
];
const cacheLegios = new Map();
function legiosGrande(frame) {
  if (cacheLegios.has(frame)) return cacheLegios.get(frame);
  const m = matrizVacia(36, 36);
  pintar(m, LEGIOS_GRANDE[frame]);
  const der = aCanvas(contornear(m));
  const r = { der, izq: espejo(der) };
  cacheLegios.set(frame, r);
  return r;
}

// Seba (17-11): Rin — esgrimista joven (Aliados): pelo corto rubio con cinta magenta, ojos magenta, traje claro y luminoso con oro,
// forro y capa magenta, corsé oscuro, botas blancas; rapiera de guarda dorada (se dibuja aparte). Habilidades de luz magenta.
Object.assign(CAPAS, {
  cuerpoRin: L({
    1: '......OyyyyO........',
    2: '..hM.OyyOyyyyO......',
    3: '.hMMOyOyyyyyyO......',
    4: '..h.OoOyyqqyO.......',
    5: '....OOoyqkMqq.......',
    6: '....oOoOqqqqP.......',
    7: '....oOoOPqeP........',
    8: '.....oO.Pqq.........',
    9: '...q.PqyOOyqP.......',
    10: '..qPqqqnoonqqq......',
    11: '.MqP3qnqonqP3q......',
    12: '.MN.Pq.nnonn.qP.....',
    13: '.MN.qP.OOyOO.Pq.....',
    14: 'MMN.P.qoyyyoq.P.....',
    15: 'MN..PqqqNMqqqP......',
    16: 'MMN.qqqqMNMqqqP.....',
    17: '.hN..oyyNMNyyo......',
    18: '......n3...3n.......',
    19: '......q3...3q.......',
    20: '.....qq3...3qq......',
  }),
});
Object.assign(APARIENCIA, {
  rin: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoRin'], ['cuerpoRin']], cabeza: [[], []] },
});
Object.assign(ARMAS_SPR, {
  rapieraRin: { g: [2, 5], S: 39, rows: [
    '..................',
    '..................',
    '..................',
    '..oOo.............',
    '.o..y.............',
    'oyOOWyq4444444444q',
    '.o..y.............',
    '..oOo.............',
    '..................',
    '..................',
    '..................',
    '..................',
  ] },
});
Object.assign(GLIFOS, {
  estocadaRin: ['.........', '.......h.', '......hM.', 'oO.4444q.', 'Oy4444qhM', 'oO.4444q.', '......hM.', '.......h.', '.........'],
  trapRin:     ['....h....', '.h..M..h.', '..M.4.M..', '....4....', 'hM4.N.4Mh', '....4....', '..M.4.M..', '.h..M..h.', '....h....'],
  danzaRin:    ['..hMhMh..', '.h.....h.', 'M..4.4..M', 'h.4.q.4.h', 'M..qNq..M', 'h.4.q.4.h', 'M..4.4..M', '.h.....h.', '..hMhMh..'],
  marcaRin:    ['....h....', '...hMh...', '..h.M.h..', '.hMMqMMh.', '..h.M.h..', '...hMh...', '....h....', '....q....', '....4....'],
});
Object.assign(FONDOS, { rin: ['M', 'q'] });
const RIN_GRANDE = [
  [
    '..................',
    '......OyyyyO......',
    '..hM.OyyOyyyyO....',
    '.hMMOyOyyyyyyyO...',
    '..h.OoOyyykkyyO...',
    '....OOoyqqkhqq....',
    '....oOoOqqqqqP....',
    '....oOoOPqqeP.....',
    '.....oO.Pqqq......',
    '...q.PqyOOyqP.....',
    '..qPqqqnoonqqq....',
    '.MqP3qnqonqP3q....',
    '.MN.Pq.nnonn.qP...',
    '.MN.qP.OOyOO.Pq...',
    'MMN.P.qoyyyoq.P...',
    'MN..PqqqNMqqqP....',
    'MMN.qqqqMNMqqqP...',
    '.hN..oyyNMNyyo....',
    '......n3...3n.....',
    '......q3...3q.....',
    '.....qq3...3qq....',
  ],
  [
    '..................',
    '......OyyyyO......',
    '..hM.OyyOyyyyO....',
    '.hMMOyOyyyyyyyO...',
    '..h.OoOyyykkyyO...',
    '....OOoyqqkhqq....',
    '....oOoOqqqqqP....',
    '....oOoOPqqeP.....',
    '.....oO.Pqqq......',
    '...q.PqyOOyqP.....',
    '..qPqqqnoonqqq....',
    '.MqP3qnqonqP3q....',
    '.MN.Pq.nnonn.qP...',
    '.MN.qP.OOyOO.Pq...',
    'MMN.P.qoyyyoq.P...',
    'MN..PqqqNMqqqP....',
    'MMN.qqqqMNMqqqP...',
    '.hN..oyyNMNyyo....',
    '.....n3....3n.....',
    '.....q3....3q.....',
    '....qq3.....3qq...',
  ],
  [
    '..................',
    '......OyyyyO......',
    '..hM.OyyOyyyyO....',
    '.hMMOyOyyyyyyyO...',
    '..h.OoOyyykkyyO...',
    '....OOoyqqkhqq....',
    '....oOoOqqqqqP....',
    '....oOoOPqqeP.....',
    '.....oO.Pqqq......',
    '...q.PqyOOyqP.....',
    '..qPqqqnoonqqq....',
    '.MqP3qnqonqP3q....',
    '.MN.Pq.nnonn.qP...',
    '.MN.qP.OOyOO.Pq...',
    'MMN.P.qoyyyoq.P...',
    'MN..PqqqNMqqqP....',
    'MMN.qqqqMNMqqqP...',
    '.hN..oyyNMNyyo....',
    '......n3..3n......',
    '......q3..3q......',
    '.....qq3.3qq......',
  ],
];

// Seba (22-11): Zinro (Errantes) — cazador siberiano de las montañas: moño negro, bufanda, cuello de piel, abrigo azul con bordados dorados, faja roja; el halcón se dibuja aparte (render)
Object.assign(CAPAS, {
  cuerpoZinro: L({
    0: '.........k..........',
    1: '........knk.........',
    2: '........kRk.........',
    3: '......knnnnnk.......',
    4: '.....knnnnnnnk......',
    5: '.....knnnnnnnnk.....',
    6: '.....knnnnnnpnk.....',
    7: '.....knnnppppppk....',
    8: '......knpqkppqkPk...',
    9: '.......kppppppk.....',
    10: '.....qqqqcccqqq.....',
    11: '....qPqccBccPqqq.W..',
    12: '....PBBBccBBBPqBBWk.',
    13: '....BBBwBBBBwBBqqk..',
    14: '...qBBBBwBBwBBBPq...',
    15: '...pbBBRReBBBBBb....',
    16: '....bBOBReBOBBOb....',
    17: '....bOBBBBBOBBBb....',
    18: '....qqqqqnnnqqqqq...',
    19: '.....nnnn..nnnn.....',
    20: '.....qqqq..qqqq.....',
    21: '.....WWWW..WWWW.....',
  }),
});
Object.assign(APARIENCIA, {
  zinro: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoZinro'], ['cuerpoZinro']], cabeza: [[], []] },
});
Object.assign(GLIFOS, {
  voleaZinro:   ['.kk......', 'kWWk.....', 'kWWk.....', '.kk.p....', '....p....', '....p.kk.', '...p.kWWk', '..p..kWWk', '.......kk'],
  halconZinro:  ['....k....', '...kOk...', 'kk.kWk.kk', 'kWkWWWkWk', '.kWWmWWk.', '..kWWWk..', '...kwk...', '..kw.wk..', '.........'],
  trampasZinro: ['.........', 'k.k.k.k.k', 'k3k3k3k3k', 'k3333333k', 'k2222222k', '.k22222k.', '..kkkkk..', '....k....', '...kWk...'],
  presaZinro:   ['....k....', '...kek...', '..kRekk..', '..kekRk..', '...kek...', '....k....', '.k.....k.', 'kek...kek', '.k.....k.'],
});
Object.assign(FONDOS, { zinro: ['B', 'q'] });
Object.assign(ARMAS_SPR, {
  cuchilloZinro: { g: [2, 5], S: 39, rows: [
    '..................',
    '..................',
    '..................',
    '..................',
    '...k.....kk.......',
    'wWwk3333333k......',
    '...k.....kk.......',
    '..................',
    '..................',
    '..................',
    '..................',
    '..................',
  ] },
});
const ZINRO_GRANDE = [   // Seba (22-11 r2): 15% más pequeño (19×25)
  [
    '........k..........',
    '.......knk.........',
    '.......kRk.........',
    '.....knnnnnk.......',
    '....knnnnnnnk......',
    '....knnnnnnnnk.....',
    '....knnnnnnpnk.....',
    '....knnnppppppk....',
    '....knnpkkppkkpk...',
    '.....knpqkppqkPk...',
    '......kppppppk.....',
    '....qqqqcccqqq.....',
    '...qPqccBccPqqq.W..',
    '...PBBBccBBBPqBBWk.',
    '...BBBwBBBBwBBqqk..',
    '..qBBBBwBBwBBBPq...',
    '..pBBwwwwwwwwBBq...',
    '..pbBBRReBBBBBb....',
    '...bBOBReBOBBOb....',
    '...bOBBBBBOBBBb....',
    '...qqqqqnnnqqqqq...',
    '....nnnn..nnnn.....',
    '....qqqq..qqqq.....',
    '....WWWW..WWWW.....',
    '...kWWWWkkWWWWk....',
  ],
  [
    '........k..........',
    '.......knk.........',
    '.......kRk.........',
    '.....knnnnnk.......',
    '....knnnnnnnk......',
    '....knnnnnnnnk.....',
    '....knnnnnnpnk.....',
    '....knnnppppppk....',
    '....knnpkkppkkpk...',
    '.....knpqkppqkPk...',
    '......kppppppk.....',
    '....qqqqcccqqq.....',
    '...qPqccBccPqqq.W..',
    '...PBBBccBBBPqBBWk.',
    '...BBBwBBBBwBBqqk..',
    '..qBBBBwBBwBBBPq...',
    '..pBBwwwwwwwwBBq...',
    '..pbBBRReBBBBBb....',
    '...bBOBReBOBBOb....',
    '...bOBBBBBOBBBb....',
    '...qqqqqnnnqqqqq...',
    '...nnnn....nnnn....',
    '...qqqq....qqqq....',
    '...WWWW....WWWW....',
    '..kWWWWk..kWWWWk...',
  ],
  [
    '........k..........',
    '.......knk.........',
    '.......kRk.........',
    '.....knnnnnk.......',
    '....knnnnnnnk......',
    '....knnnnnnnnk.....',
    '....knnnnnnpnk.....',
    '....knnnppppppk....',
    '....knnpkkppkkpk...',
    '.....knpqkppqkPk...',
    '......kppppppk.....',
    '....qqqqcccqqq.....',
    '...qPqccBccPqqq.W..',
    '...PBBBccBBBPqBBWk.',
    '...BBBwBBBBwBBqqk..',
    '..qBBBBwBBwBBBPq...',
    '..pBBwwwwwwwwBBq...',
    '..pbBBRReBBBBBb....',
    '...bBOBReBOBBOb....',
    '...bOBBBBBOBBBb....',
    '...qqqqqnnnqqqqq...',
    '.....nnnnnnnnn.....',
    '.....qqqq.qqqq.....',
    '.....WWWW.WWWW.....',
    '....kWWWWkWWWWk....',
  ],
];
const cacheZinro = new Map();
function zinroGrande(frame) {
  if (cacheZinro.has(frame)) return cacheZinro.get(frame);
  const m = matrizVacia(19, 25);
  pintar(m, ZINRO_GRANDE[frame]);
  const der = aCanvas(contornear(m));
  const r = { der, izq: espejo(der) };
  cacheZinro.set(frame, r);
  return r;
}
// el halcón: posado (9×11) y en vuelo visto desde arriba (15×11, 2 aleteos)
const HALCON_POSADO = [
  '...kkk...',
  '..kOOWk..',
  '..kOPkyk.',
  '..kWOWkk.',
  '.kWWmWWk.',
  'kWmWWWmWk',
  'kWmWmWmWk',
  '.kWmWmWWk',
  '..kWWWWk.',
  '..kpkpk..',
  '...y.y...',
];   // Seba (22-11 r2): halcón rediseñado (nuca dorada, plumas, cola a bandas)
const HALCON_VUELO = [[
  '.........k.........',
  '........kyk........',
  '........kOk........',
  '..kkk..kWOWk..kkk..',
  '.kmWWkkWWmWWkkWWmk.',
  'kWmWmWWWmWmWWWmWmWk',
  '.kWkWkWWWWWWWkWkWk.',
  '..k.k.kkWWWkk.k.k..',
  '.......kWWWk.......',
  '......kpWpWpk......',
  '......kWpWpWk......',
  '.......kkkkk.......',
], [
  '.........k.........',
  '....k...kyk...k....',
  '...kWk..kOk..kWk...',
  '...kmWkkWOWkkWmk...',
  '....kWmWWmWWmWk....',
  '....kWWWmWmWWWk....',
  '.....kWWWWWWWk.....',
  '......kkWWWkk......',
  '.......kWWWk.......',
  '......kpWpWpk......',
  '......kWpWpWk......',
  '.......kkkkk.......',
]];
Object.assign(ARMAS_SPR, {   // Seba (22-11 r3): halcón en vuelo visto desde arriba, mirando a la derecha (se rota hacia donde vuela); 3 aleteos
  halconVueloA: { g: [7, 10], S: 29, rows: [
      '.......kk......',
      '......kWmk.....',
      '.....kWmWmk....',
      '......kWmmk....',
      '.....kWmWWk....',
      '......kWWWk....',
      '.kk..kWWWk.....',
      'kpWkkkWWWk.....',
      'kWppWWWmWWkkk..',
      'kpWWWWWWmWWOkk.',
      'kWppmmWWWWOqOyk',
      'kpWWWWWWmWWOkk.',
      'kWppWWWmWWkkk..',
      'kpWkkkWWWk.....',
      '.kk..kWWWk.....',
      '......kWWWk....',
      '.....kWmWWk....',
      '......kWmmk....',
      '.....kWmWmk....',
      '......kWmk.....',
      '.......kk......',
    ] },
  halconVueloB: { g: [7, 10], S: 29, rows: [
      '...............',
      '...............',
      '...............',
      '.........kk....',
      '.......kkWmk...',
      '......kWWmWk...',
      '.kk..kWWmWk....',
      'kpWkk.kmWk.....',
      'kWppWkWWWWkkk..',
      'kpWWWWWWmWWOkk.',
      'kWppmmWWWWOqOyk',
      'kpWWWWWWmWWOkk.',
      'kWppWkWWWWkkk..',
      'kpWkk.kmWk.....',
      '.kk..kWWmWk....',
      '......kWWmWk...',
      '.......kkWmk...',
      '.........kk....',
      '...............',
      '...............',
      '...............',
    ] },
  halconVueloC: { g: [7, 10], S: 29, rows: [
      '...............',
      '...............',
      '...............',
      '...............',
      '...............',
      '............kk.',
      '.kk.......kkWmk',
      'kpWkk..kkkWWmWk',
      'kWppWkkWWWWmWk.',
      'kpWWWWWWmWWOkk.',
      'kWppmmWWWWOqOyk',
      'kpWWWWWWmWWOkk.',
      'kWppWkkWWWWmWk.',
      'kpWkk..kkkWWmWk',
      '.kk.......kkWmk',
      '............kk.',
      '...............',
      '...............',
      '...............',
      '...............',
      '...............',
    ] },
});
// Seba (22-11 r3): cepo con personalidad — mandíbulas de hierro con dientes, óxido y placa con gatillo rojo (abierto) / cerrado de golpe
const CEPO_ABIERTO = [
      '...k.k.k.k.k.k.k...',
      '..k3k3k3k3k3k3k3k..',
      '.k2mWmWmWmWmWmWm2k.',
      'k2knnnnnnnnnnnnnk2k',
      'k2knnnnkOOOknnnnk2k',
      'k1knnnnkOeOknnnnk1k',
      'k2knnnnkOOOknnnnk2k',
      'k2knnnnnnnnnnnnnk2k',
      '.k2mWmWmWmWmWmWm2k.',
      '..k3k3k3k3k3k3k3k..',
      '...k.k.k.k.k.k.k...',
    ];
const CEPO_CERRADO = [
      '..k3k3k3k3k3k3k3k..',
      '.k2mWmWmWmWmWmWm2k.',
      '.k3k3k3k3k3k3k3k3k.',
      '.k2mWmWmWmWmWmWm2k.',
      '..kkkkkkkkkkkkkkk..',
    ];
const cacheCepo = new Map();
function cepoSpr(abierto) {
  if (cacheCepo.has(abierto)) return cacheCepo.get(abierto);
  const F = abierto ? CEPO_ABIERTO : CEPO_CERRADO, m = matrizVacia(F[0].length, F.length); pintar(m, F);
  const c = aCanvas(m); cacheCepo.set(abierto, c); return c;
}
const cacheHalcon = new Map();
function halconSpr(tipo, frame = 0) {
  const k = tipo + frame; if (cacheHalcon.has(k)) return cacheHalcon.get(k);
  const F = tipo === 'posado' ? HALCON_POSADO : HALCON_VUELO[frame % 2];
  const m = matrizVacia(F[0].length, F.length); pintar(m, F);
  const der = aCanvas(m), r = { der, izq: espejo(der) };
  cacheHalcon.set(k, r); return r;
}

// Seba (22-11): Xerxius (Aliados) — mago druida: sombrero verde puntiagudo con ramitas, barba blanca, túnica de hojas, cinturón con hebilla dorada; el báculo con gema dorada va aparte (render)
// Seba (22-11): Ann (Renegados) — pelo negro largo, cofia de encaje, ojos morados, vestido azul de servicio con delantal crema y lazo morado; el paraguas va aparte (render)
Object.assign(CAPAS, {
  cuerpoXerxius: L({
    0: '.........k..........',
    1: '........kGk.........',
    2: '.......kGGk.........',
    3: '......kGGGk.........',
    4: '.....kGlGGGk........',
    5: '....kGGlGGlGk.......',
    6: '...kGGGGGGGGGk......',
    7: '.kkGGGGlGGGGGGkk....',
    8: 'kgGGGGGGGGGGGGGGgk..',
    9: '....kPpkpppPk.......',
    10: '...kPPpppppPPk......',
    11: '...kqPPqqqPPqk......',
    12: '..lkqqqPqqqqqkl.....',
    13: '.lGkkqqqqqqqkkGl.pk.',
    14: 'GGlGGGkqqqkGGlGGGk..',
    15: 'gGGGwwwwOwwwGGGgG...',
    16: '.gGlGGGwGGGlGwWg....',
    17: '.gGGGlGGGGGGGWWg....',
    18: '..glGGgGGGGGlGg.....',
    19: '...gGGGg..GGGg......',
    20: '....WWW...WWW.......',
    21: '...kWWWk..WWWk......',
  }),
  cuerpoAnn: L({
    0: '.......kkkkk.k......',
    1: '......kqPqPqkDk.....',
    2: '.....kqkkkkkqkIk....',
    3: '....knnnnnnnnnk.....',
    4: '...knnDnnnnnDnnk....',
    5: '..knnDnnnqnnqnnk....',
    6: '..knDnnkqqqqqqnk....',
    7: '..knnnkqIDqqIDqk....',
    8: '.knnnnkqpqRqpk......',
    9: '.knDnnnkqqqqk.......',
    10: 'knnnnkBkqDIDqkBk....',
    11: 'knnDkcBBkqDqkBBck...',
    12: 'knnkqBBBBqOqBBBBqk..',
    13: '.knkbBBBbPqPbBBBbk..',
    14: '.knkbBBBqqOqqBBBbk..',
    15: '...kpbBBqqqqqBBbpk..',
    16: '..kbbBBBqPqPqBBBbk..',
    17: '.kbBBcBBqqqqqBBcBBk.',
    18: '.kbBBBBBPqPqPBBBBBk.',
    19: '.kqPqPqPqPqPqPqPqPqk',
    20: '..kkknnnnk.knnnnkkk.',
    21: '....knOnk...knOnk...',
  }),
});
Object.assign(APARIENCIA, {
  xerxius: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoXerxius'], ['cuerpoXerxius']], cabeza: [[], []] },
  ann: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoAnn'], ['cuerpoAnn']], cabeza: [[], []] },
});
Object.assign(GLIFOS, {
  blastXerxius:  ['...l.l...', '..lGyGl..', '.lG...Gl.', 'lG.yyy.Gl', '.G.yOy.G.', 'lG.yyy.Gl', '.lG...Gl.', '..lGyGl..', '...l.l...'],
  enredoXerxius: ['.........', '.w...w...', '..w.w..w.', 'G..w..w..', '.GwGw.w.G', '..wGwGw..', '.wGwGwGw.', 'wwwwwwwww', '.........'],
  naturaXerxius: ['...lll...', '..lGGGl..', '.lGyyyGl.', 'lGyOOOyGl', 'lGyOqOyGl', 'lGyOOOyGl', '.lGyyyGl.', '..lGGGl..', '...lll...'],
  savia:         ['....l....', '...lGl...', '..lGGGl..', '..lGwGl..', '...lwl...', '....w....', '.q..w..q.', 'qqq.w.qqq', '.q.....q.'],
  rafagaAnn:     ['.........', '..kBBk...', '.kBcBBk..', 'kBBBBBBk.', '...w..I.I', '...w.....', '...w...I.', '..ww.....', '.........'],
  paraguasAnn:   ['..kkkkk..', '.kBBcBBk.', 'kBBBBBBBk', 'kBBcBcBBk', 'qkqkqkqkq', '....w....', '....w....', '....w.w..', '.....w...'],
  tormentaAnn:   ['.kkkkkkk.', 'kBBBcBBBk', 'qkqkqkqkq', '..I...I..', '....w....', '.I..w..I.', '....w....', '..I.w.I..', '....ww...'],
  duelo:         ['.........', 'I.......I', '.I.....I.', '..I...I..', '...I.I...', '....k....', '...I.I...', '..I...I..', '.k.....k.'],
});
Object.assign(FONDOS, { xerxius: ['G', 'y'], ann: ['B', 'I'] });
Object.assign(ARMAS_SPR, {
  baculoXerxius: { g: [2, 5], S: 39, rows: [
    '..................', '..................', '..............kk..', '...........kkkyyk.',
    '..........kWWkyOyk', 'wWwWWwWWWWWk.kyyk.', '..........kWWk.kk.', '...........kk.....',
    '..................', '..................', '..................', '..................',
  ] },
  paraguasAnn: { g: [2, 5], S: 39, rows: [
    '..................', '..................', '..........kkk.....', '.........kBBck.....',
    '........kBBBBBk...', 'wWwwwwwwBBBBBBBkO.', '........kBBBBBk...', '.........kBBck.....',
    '..........kkk.....', '..................', '..................', '..................',
  ] },
});
const XERXIUS_GRANDE = [
  [
    '.........kk...........',
    '........kGGk..........',
    '.......kGGlk..........',
    '......kGGGGk..........',
    '.....kGlGGGGk.........',
    '....kGGGGwGGk.........',
    '....kGGlGGwlGk........',
    '...kGGGGGGGGGGk.......',
    '.kkGGGGlGGGGGGGkk.....',
    'kgGGGGGGGGGGGGGGGgk...',
    '.kkkkpppppppkkkkk.....',
    '....kPpkppkpPk........',
    '...kPPppppppPPk.......',
    '...kqPPqqqqPPqk.......',
    '..lkqqqPqqPqqqkl......',
    '.lGkkqqqqqqqqkkGl.pk..',
    'lGGGGkqqqPqqkGGGGlpk..',
    'GGlGGGkqqqqkGGlGGGk...',
    'gGGGwwwwOwwwwGGGgG....',
    '.gGlGGGwGGGGlGwWg.....',
    '.gGGGlGGGGlGGGWWg.....',
    '..gGGGGGGGGGGGGg......',
    '..glGGgGGGgGGlGg......',
    '...gGGGg..gGGGg.......',
    '....WWW....WWW........',
    '...kWWWk..kWWWk.......',
    '...kkkkk..kkkkk.......',
  ],
  [
    '.........kk...........',
    '........kGGk..........',
    '.......kGGlk..........',
    '......kGGGGk..........',
    '.....kGlGGGGk.........',
    '....kGGGGwGGk.........',
    '....kGGlGGwlGk........',
    '...kGGGGGGGGGGk.......',
    '.kkGGGGlGGGGGGGkk.....',
    'kgGGGGGGGGGGGGGGGgk...',
    '.kkkkpppppppkkkkk.....',
    '....kPpkppkpPk........',
    '...kPPppppppPPk.......',
    '...kqPPqqqqPPqk.......',
    '..lkqqqPqqPqqqkl......',
    '.lGkkqqqqqqqqkkGl.pk..',
    'lGGGGkqqqPqqkGGGGlpk..',
    'GGlGGGkqqqqkGGlGGGk...',
    'gGGGwwwwOwwwwGGGgG....',
    '.gGlGGGwGGGGlGwWg.....',
    '.gGGGlGGGGlGGGWWg.....',
    '..gGGGGGGGGGGGGg......',
    '..glGGgGGGgGGlGg......',
    '..gGGGg....gGGGg......',
    '...WWW......WWW.......',
    '..kWWWk....kWWWk......',
    '..kkkkk....kkkkk......',
  ],
  [
    '.........kk...........',
    '........kGGk..........',
    '.......kGGlk..........',
    '......kGGGGk..........',
    '.....kGlGGGGk.........',
    '....kGGGGwGGk.........',
    '....kGGlGGwlGk........',
    '...kGGGGGGGGGGk.......',
    '.kkGGGGlGGGGGGGkk.....',
    'kgGGGGGGGGGGGGGGGgk...',
    '.kkkkpppppppkkkkk.....',
    '....kPpkppkpPk........',
    '...kPPppppppPPk.......',
    '...kqPPqqqqPPqk.......',
    '..lkqqqPqqPqqqkl......',
    '.lGkkqqqqqqqqkkGl.pk..',
    'lGGGGkqqqPqqkGGGGlpk..',
    'GGlGGGkqqqqkGGlGGGk...',
    'gGGGwwwwOwwwwGGGgG....',
    '.gGlGGGwGGGGlGwWg.....',
    '.gGGGlGGGGlGGGWWg.....',
    '..gGGGGGGGGGGGGg......',
    '..glGGgGGGgGGlGg......',
    '....gGGGggGGGg........',
    '.....WWWWWWW..........',
    '....kWWWkWWWk.........',
    '....kkkkkkkkk.........',
  ],
];
const ANN_GRANDE = [   // Seba (23-11 r2): mechones con brillo morado, ojos con brillo, vestido con sombras y luces, delantal con pliegues, encaje y botas con hebilla
  [
    '.......kkkkk.k......',
    '......kqPqPqkDk.....',
    '.....kqkkkkkqkIk....',
    '....knnnnnnnnnk.....',
    '...knnDnnnnnDnnk....',
    '..knnDnnnqnnqnnk....',
    '..knDnnkqqqqqqnk....',
    '..knnnkqIDqqIDqk....',
    '.knnDnkqqqqqqqk.....',
    '.knnnnkqpqRqpk......',
    '.knDnnnkqqqqk.......',
    'knnnnkBkqDIDqkBk....',
    'knnDkcBBkqDqkBBck...',
    'knnkqBBBBqOqBBBBqk..',
    '.knkbBBBbPqPbBBBbk..',
    '.knkbBBBqqOqqBBBbk..',
    '..kqkbBBqPqPqBBkqk..',
    '...kpbBBqqqqqBBbpk..',
    '..kbbBBBqPqPqBBBbk..',
    '.kbBBcBBqqqqqBBcBBk.',
    '.kbBBBBBPqPqPBBBBBk.',
    '.kqPqPqPqPqPqPqPqPqk',
    '..kkknnnnk.knnnnkkk.',
    '....knOnk...knOnk...',
    '....kkkkk...kkkkk...',
  ],
  [
    '.......kkkkk.k......',
    '......kqPqPqkDk.....',
    '.....kqkkkkkqkIk....',
    '....knnnnnnnnnk.....',
    '...knnDnnnnnDnnk....',
    '..knnDnnnqnnqnnk....',
    '..knDnnkqqqqqqnk....',
    '..knnnkqIDqqIDqk....',
    '.knnDnkqqqqqqqk.....',
    '.knnnnkqpqRqpk......',
    '.knDnnnkqqqqk.......',
    'knnnnkBkqDIDqkBk....',
    'knnDkcBBkqDqkBBck...',
    'knnkqBBBBqOqBBBBqk..',
    '.knkbBBBbPqPbBBBbk..',
    '.knkbBBBqqOqqBBBbk..',
    '..kqkbBBqPqPqBBkqk..',
    '...kpbBBqqqqqBBbpk..',
    '..kbbBBBqPqPqBBBbk..',
    '.kbBBcBBqqqqqBBcBBk.',
    '.kbBBBBBPqPqPBBBBBk.',
    '.kqPqPqPqPqPqPqPqPqk',
    '...knnnnk...knnnnk..',
    '...knOnk.....knOnk..',
    '...kkkkk.....kkkkk..',
  ],
  [
    '.......kkkkk.k......',
    '......kqPqPqkDk.....',
    '.....kqkkkkkqkIk....',
    '....knnnnnnnnnk.....',
    '...knnDnnnnnDnnk....',
    '..knnDnnnqnnqnnk....',
    '..knDnnkqqqqqqnk....',
    '..knnnkqIDqqIDqk....',
    '.knnDnkqqqqqqqk.....',
    '.knnnnkqpqRqpk......',
    '.knDnnnkqqqqk.......',
    'knnnnkBkqDIDqkBk....',
    'knnDkcBBkqDqkBBck...',
    'knnkqBBBBqOqBBBBqk..',
    '.knkbBBBbPqPbBBBbk..',
    '.knkbBBBqqOqqBBBbk..',
    '..kqkbBBqPqPqBBkqk..',
    '...kpbBBqqqqqBBbpk..',
    '..kbbBBBqPqPqBBBbk..',
    '.kbBBcBBqqqqqBBcBBk.',
    '.kbBBBBBPqPqPBBBBBk.',
    '.kqPqPqPqPqPqPqPqPqk',
    '....kknnnnkknnnnk...',
    '......knOnkknOnk....',
    '......kkkkkkkkkk....',
  ],
];
const cacheXA = new Map();
function xerxiusGrande(frame) { return grandeDe('x' + frame, 22, 27, XERXIUS_GRANDE[frame]); }
function annGrande(frame) { return grandeDe('a' + frame, 20, 25, ANN_GRANDE[frame]); }
// Seba (23-11): Kaio (Aliados) — joven púgil de pelo castaño en punta, túnica azul con ribetes dorados, pantalón oscuro; puños con remolinos de energía celeste y dorada (render)
// Seba (23-11): Bipper (Renegados) — mago enano de sombrero rojo y morado y barba blanca, montado en un robot de piedra con óxido y núcleo que brilla; a pie, el pequeño Bipper con su bastón
// Seba (24-11): Kaio 15% más chico (15×21, mismas proporciones); robot de Bipper más grande y detallado (28×30: hombreras con óxido, remaches, pecho con núcleo, brazos y piernas con rodillas)
const KAIO_GRANDE = [
  [
    '...k.k.k.......',
    '..kWkWkWk.k....',
    '.k.kWWmWWkWk...',
    '.kWWWWWWWWWWk..',
    'kWWmWWWWWWmWWk.',
    'kWWPPPWWPPPWWk.',
    '.kWPPPPPPPPWk..',
    '.kPPkkPPPkkPk..',
    '.kPPkqPPPkqPk..',
    '..kpPPPPPPPpk..',
    '...kpPPppPpk...',
    '..kykkpPpkkOyk.',
    '.kFOykkkkkOyFk.',
    'kHFyOFFFOykyHyk',
    'kHFFyFFFykPHHPk',
    'kEFkHyHkykPPPPk',
    'kEkPHHPPkyFkPPk',
    '.kEkPPPPkFykk..',
    '.kOOOyOOOyOOk..',
    '..knnnk.knnnk..',
    '..kwwk...kwwk..',
  ],
  [
    '...k.k.k.......',
    '..kWkWkWk.k....',
    '.k.kWWmWWkWk...',
    '.kWWWWWWWWWWk..',
    'kWWmWWWWWWmWWk.',
    'kWWPPPWWPPPWWk.',
    '.kWPPPPPPPPWk..',
    '.kPPkkPPPkkPk..',
    '.kPPkqPPPkqPk..',
    '..kpPPPPPPPpk..',
    '...kpPPppPpk...',
    '..kykkpPpkkOyk.',
    '.kFOykkkkkOyFk.',
    'kHFyOFFFOykyHyk',
    'kHFFyFFFykPHHPk',
    'kEFkHyHkykPPPPk',
    'kEkPHHPPkyFkPPk',
    '.kEkPPPPkFykk..',
    '.kOOOyOOOyOOk..',
    '.knnnk...knnnk.',
    '.kwwk.....kwwk.',
  ],
  [
    '...k.k.k.......',
    '..kWkWkWk.k....',
    '.k.kWWmWWkWk...',
    '.kWWWWWWWWWWk..',
    'kWWmWWWWWWmWWk.',
    'kWWPPPWWPPPWWk.',
    '.kWPPPPPPPPWk..',
    '.kPPkkPPPkkPk..',
    '.kPPkqPPPkqPk..',
    '..kpPPPPPPPpk..',
    '...kpPPppPpk...',
    '..kykkpPpkkOyk.',
    '.kFOykkkkkOyFk.',
    'kHFyOFFFOykyHyk',
    'kHFFyFFFykPHHPk',
    'kEFkHyHkykPPPPk',
    'kEkPHHPPkyFkPPk',
    '.kEkPPPPkFykk..',
    '.kOOOyOOOyOOk..',
    '...knnnkknnnk..',
    '...kwwk.kwwk...',
  ],
];
const BIPPER_GRANDE = [
  [
    '...........kk...............',
    '..........kRRk.........kk...',
    '.........kRRDk........kyyk..',
    '........kRRRDk........kyOk..',
    '.......kRRRRDDk........kk...',
    '......kyOyOyOyOk.......Wk...',
    '.......kPPkPPPPk.......W....',
    '.......kqqPPPqqk......kW....',
    '......kDqqqqqqqDk....kPPk...',
    '.....kDDkqqqqqkDDkkkkDPk....',
    '.....kDIDDkqqkDDDDDDDk......',
    '...kkkkkkkkkkkkkkkkkkkkk....',
    '..k33W3k2222112222k3W333k...',
    '.k333W33k21111112k33W3333k..',
    'k33333333k222222k333333333k.',
    'k2k3k3k2kk2kkkk2kk2k3k3k2k..',
    'k222kkk22k2kfyfk2k22kkk222k.',
    '.k2k12k22k2fyqyf2k22k21k2k..',
    '.k3k12k12k2kfyfk2k21k21k3k..',
    'k33kWfk12kk2kkk2kk21kfWk33k.',
    'k3WWkk2k1222222222212kkW3W3k',
    'k2222kk2k1W22f2222W1k2k2222k',
    '.kkkk.k22k1112222111k22kkkk.',
    '......k222kkk2222kkk222k....',
    '.......k12221kkkk12221k.....',
    '.......k2W22k....k22f2k.....',
    '.......k2222k....k2222k.....',
    '......k33W22k....k22333k....',
    '......k333222k..k222333k....',
    '......kkkkkkkk..kkkkkkkk....',
  ],
  [
    '...........kk...............',
    '..........kRRk.........kk...',
    '.........kRRDk........kyyk..',
    '........kRRRDk........kyOk..',
    '.......kRRRRDDk........kk...',
    '......kyOyOyOyOk.......Wk...',
    '.......kPPkPPPPk.......W....',
    '.......kqqPPPqqk......kW....',
    '......kDqqqqqqqDk....kPPk...',
    '.....kDDkqqqqqkDDkkkkDPk....',
    '.....kDIDDkqqkDDDDDDDk......',
    '...kkkkkkkkkkkkkkkkkkkkk....',
    '..k33W3k2222112222k3W333k...',
    '.k333W33k21111112k33W3333k..',
    'k33333333k222222k333333333k.',
    'k2k3k3k2kk2kkkk2kk2k3k3k2k..',
    'k222kkk22k2kfyfk2k22kkk222k.',
    '.k2k12k22k2fyqyf2k22k21k2k..',
    '.k3k12k12k2kfyfk2k21k21k3k..',
    'k33kWfk12kk2kkk2kk21kfWk33k.',
    'k3WWkk2k1222222222212kkW3W3k',
    'k2222kk2k1W22f2222W1k2k2222k',
    '.kkkk.k22k1112222111k22kkkk.',
    '......k222kkk2222kkk222k....',
    '......k12221k..kkk12221k....',
    '......k2W22k......k22f2k....',
    '......k2222k......k2222k....',
    '.....k33W22k......k22333k...',
    '.....k333222k....k222333k...',
    '.....kkkkkkkk....kkkkkkkk...',
  ],
  [
    '...........kk...............',
    '..........kRRk.........kk...',
    '.........kRRDk........kyyk..',
    '........kRRRDk........kyOk..',
    '.......kRRRRDDk........kk...',
    '......kyOyOyOyOk.......Wk...',
    '.......kPPkPPPPk.......W....',
    '.......kqqPPPqqk......kW....',
    '......kDqqqqqqqDk....kPPk...',
    '.....kDDkqqqqqkDDkkkkDPk....',
    '.....kDIDDkqqkDDDDDDDk......',
    '...kkkkkkkkkkkkkkkkkkkkk....',
    '..k33W3k2222112222k3W333k...',
    '.k333W33k21111112k33W3333k..',
    'k33333333k222222k333333333k.',
    'k2k3k3k2kk2kkkk2kk2k3k3k2k..',
    'k222kkk22k2kfyfk2k22kkk222k.',
    '.k2k12k22k2fyqyf2k22k21k2k..',
    '.k3k12k12k2kfyfk2k21k21k3k..',
    'k33kWfk12kk2kkk2kk21kfWk33k.',
    'k3WWkk2k1222222222212kkW3W3k',
    'k2222kk2k1W22f2222W1k2k2222k',
    '.kkkk.k22k1112222111k22kkkk.',
    '......k222kkk2222kkk222k....',
    '........k12221kk12221k......',
    '........k2W22k..k22f2k......',
    '........k2222k..k2222k......',
    '.......k33W22k..k22333k.....',
    '.......k333222.k222333k.....',
    '.......kkkkkkk.kkkkkkkk.....',
  ],
];
const BIPPER_MAGO = [
  [
    '.....kk......',
    '....kRRk.....',
    '...kRRDk..k..',
    '..kRRRDDk.kyk',
    '.kyOyOyOyk.W.',
    '..kPkPPPk..W.',
    '..kqqPPqqkkW.',
    '.kDqqqqqqDPW.',
    '.kDDkqqkDDkW.',
    '.kDIDDDDDDkW.',
    '..kDDDDDDk.W.',
    '...kWk.kWk...',
  ],
  [
    '.....kk......',
    '....kRRk.....',
    '...kRRDk..k..',
    '..kRRRDDk.kyk',
    '.kyOyOyOyk.W.',
    '..kPkPPPk..W.',
    '..kqqPPqqkkW.',
    '.kDqqqqqqDPW.',
    '.kDDkqqkDDkW.',
    '.kDIDDDDDDkW.',
    '..kDDDDDDk.W.',
    '..kWk...kWk..',
  ],
  [
    '.....kk......',
    '....kRRk.....',
    '...kRRDk..k..',
    '..kRRRDDk.kyk',
    '.kyOyOyOyk.W.',
    '..kPkPPPk..W.',
    '..kqqPPqqkkW.',
    '.kDqqqqqqDPW.',
    '.kDDkqqkDDkW.',
    '.kDIDDDDDDkW.',
    '..kDDDDDDk.W.',
    '....kWkkWk...',
  ],
];
function kaioGrande(frame, pose) { return t1('kaio', (pose || 'q') + frame); }   // Seba (22-12): modelos en render-tanda1.js
function bipperGrande(frame, pose) { return t1('robot', (pose || 'q') + frame); }
function bipperSolo(frame) { return t1('solo', 'q' + frame); }   // Bipper: el robot sin el enano (Sobrecarga)
// Seba (25-11): Argus (Aliados) — mago joven de traje negro con solapas moradas y ribetes dorados, pelo castaño revuelto, sin gorro; varita con punta de runa celeste
const ARGUS_GRANDE = [
  [
    '....k.k.k........',
    '...kWkWkWk.......',
    '..kWWmWWWWk......',
    '.kWWWWWmWWWk..k..',
    '.kWmWWWWWWWk.kck.',
    '.kWWPPPWPPWk..kk.',
    '..kPPPPPPPPk.kW..',
    '..kPkkPPkkPk.kW..',
    '..kPkBPPkBPk.kW..',
    '...kpPPPPpk.kPk..',
    '..kDkkpppkkDkPk..',
    '.kDykkkkkkkyDkk..',
    'knkDykknkkyDnnk..',
    'knnkDykOkyDknkk..',
    'knnnkDkokDknnk...',
    'knnnnkyOykknnk...',
    'kPkknnDkDnnkkk...',
    'kkknnnDkDnnnk....',
    '.kDnnnDkDnnnDk...',
    '.kyDnnkknnnDyk...',
    '..kkwwk.kwwkk....',
    '...kOwk.kwOk.....',
    '...kkkk.kkkk.....',
  ],
  [
    '....k.k.k........',
    '...kWkWkWk.......',
    '..kWWmWWWWk......',
    '.kWWWWWmWWWk..k..',
    '.kWmWWWWWWWk.kck.',
    '.kWWPPPWPPWk..kk.',
    '..kPPPPPPPPk.kW..',
    '..kPkkPPkkPk.kW..',
    '..kPkBPPkBPk.kW..',
    '...kpPPPPpk.kPk..',
    '..kDkkpppkkDkPk..',
    '.kDykkkkkkkyDkk..',
    'knkDykknkkyDnnk..',
    'knnkDykOkyDknkk..',
    'knnnkDkokDknnk...',
    'knnnnkyOykknnk...',
    'kPkknnDkDnnkkk...',
    'kkknnnDkDnnnk....',
    '.kDnnnDkDnnnDk...',
    '.kyDnnkknnnDyk...',
    '.kkwwk..kwwkk....',
    '.kOwk....kwOk....',
    '.kkkk....kkkk....',
  ],
  [
    '....k.k.k........',
    '...kWkWkWk.......',
    '..kWWmWWWWk......',
    '.kWWWWWmWWWk..k..',
    '.kWmWWWWWWWk.kck.',
    '.kWWPPPWPPWk..kk.',
    '..kPPPPPPPPk.kW..',
    '..kPkkPPkkPk.kW..',
    '..kPkBPPkBPk.kW..',
    '...kpPPPPpk.kPk..',
    '..kDkkpppkkDkPk..',
    '.kDykkkkkkkyDkk..',
    'knkDykknkkyDnnk..',
    'knnkDykOkyDknkk..',
    'knnnkDkokDknnk...',
    'knnnnkyOykknnk...',
    'kPkknnDkDnnkkk...',
    'kkknnnDkDnnnk....',
    '.kDnnnDkDnnnDk...',
    '.kyDnnkknnnDyk...',
    '...kkwwkwwkk.....',
    '...kOwkkkwOk.....',
    '...kkkk.kkkk.....',
  ],
];
function argusGrande(frame) { return grandeDe('ar' + frame, 17, 23, ARGUS_GRANDE[frame]); }
// Seba (26-11): Eliza (Renegados) — hechicera joven y elegante: pelo largo índigo con estrella dorada, corbatín blanco, traje oscuro con dorado y faldones con forro morado; mano alzada con luz de estrella
const ELIZA_GRANDE = [
  [
    '....kkkkk........',
    '...kAADAAk...k...',
    '..kADAAAAAk.kyk..',
    '.kAAAAAyAAAk.k...',
    '.kAAAAPPAyAAk....',
    'kAADAPPPPAAAk....',
    'kAAkPkkPkkPAAk...',
    'kAAkPkIPkIPDAk...',
    'kADAkPPPPPkAAk.k.',
    'kAAAAkpPpkAADk.Pk',
    'kADAkqqqqqkAAkkPk',
    '.kAknkqqqknkAkPk.',
    '.kAnyOkqkOynkkPk.',
    '..knnyOnOynnnkk..',
    '..knnnyOynnnk....',
    '..knInnOnnInk....',
    '.kInInnOnnInIk...',
    '.kIynnnknnnyIk...',
    'kIyInnnknnnIyIk..',
    'kyIkknnknnkkIyk..',
    'kkk.knnkknnk.kk..',
    '....kwOk.kOwk....',
    '....kkkk.kkkk....',
  ],
  [
    '....kkkkk........',
    '...kAADAAk...k...',
    '..kADAAAAAk.kyk..',
    '.kAAAAAyAAAk.k...',
    '.kAAAAPPAyAAk....',
    'kAADAPPPPAAAk....',
    'kAAkPkkPkkPAAk...',
    'kAAkPkIPkIPDAk...',
    'kADAkPPPPPkAAk.k.',
    'kAAAAkpPpkAADk.Pk',
    'kADAkqqqqqkAAkkPk',
    '.kAknkqqqknkAkPk.',
    '.kAnyOkqkOynkkPk.',
    '..knnyOnOynnnkk..',
    '..knnnyOynnnk....',
    '..knInnOnnInk....',
    '.kInInnOnnInIk...',
    '.kIynnnknnnyIk...',
    'kIyInnnknnnIyIk..',
    'kyIkknnknnkkIyk..',
    'kkkknnkk.knnkk...',
    '...kwOk...kOwk...',
    '...kkkk...kkkk...',
  ],
  [
    '....kkkkk........',
    '...kAADAAk...k...',
    '..kADAAAAAk.kyk..',
    '.kAAAAAyAAAk.k...',
    '.kAAAAPPAyAAk....',
    'kAADAPPPPAAAk....',
    'kAAkPkkPkkPAAk...',
    'kAAkPkIPkIPDAk...',
    'kADAkPPPPPkAAk.k.',
    'kAAAAkpPpkAADk.Pk',
    'kADAkqqqqqkAAkkPk',
    '.kAknkqqqknkAkPk.',
    '.kAnyOkqkOynkkPk.',
    '..knnyOnOynnnkk..',
    '..knnnyOynnnk....',
    '..knInnOnnInk....',
    '.kInInnOnnInIk...',
    '.kIynnnknnnyIk...',
    'kIyInnnknnnIyIk..',
    'kyIkknnknnkkIyk..',
    'kkk..knnknnk.kk..',
    '.....kwOkOwk.....',
    '.....kkkkkkk.....',
  ],
];
// Seba (27-11 r2): Pippin (Errantes) — paleta negro y dorado: fedora negra con cinta de oro que le tapa los ojos (solo se ve una leve sonrisa), abrigo negro largo con ribetes y botones de oro, guantes con puños de oro y botas con punta dorada
const PIPPIN_GRANDE = [
  [
    '.....kkkkkkk.....',
    '....kn1nkn1nk....',
    '....knnnnnnnk....',
    '....knnnnnnnk....',
    '....kyyOyOyyk....',
    '.kkkknnnnnnnkkkk.',
    'kn1111nnnnn1111nk',
    '.kkkkkkkkkkkkkkk.',
    '....knnnnnnnk....',
    '....knqnnnqnk....',
    '.....knqqqnk.....',
    '....kkyOyOykk....',
    '...kn1kOyOk1nk...',
    '..kn1nOknkOn1nk..',
    '.kn1nkOnynOkn1nk.',
    '.kn1kkOnnnOkk1nk.',
    '.knnk.OnynOk.knk.',
    '.kyk.kyOyOyk.kyk.',
    '.....kOnnnOk.....',
    '....kOnn.nnOk....',
    '....knnk.knnk....',
    '....k11k.k11k....',
    '...kn1yk.kn1yk...',
  ],
  [
    '.....kkkkkkk.....',
    '....kn1nkn1nk....',
    '....knnnnnnnk....',
    '....knnnnnnnk....',
    '....kyyOyOyyk....',
    '.kkkknnnnnnnkkkk.',
    'kn1111nnnnn1111nk',
    '.kkkkkkkkkkkkkkk.',
    '....knnnnnnnk....',
    '....knqnnnqnk....',
    '.....knqqqnk.....',
    '....kkyOyOykk....',
    '...kn1kOyOk1nk...',
    '..kn1nOknkOn1nk..',
    '.kn1nkOnynOkn1nk.',
    '.kn1kkOnnnOkk1nk.',
    '.knnk.OnynOk.knk.',
    '.kyk.kyOyOyk.kyk.',
    '.....kOnnnOk.....',
    '....knnk.nnOk....',
    '....k11k.knnk....',
    '...kn1yk.k11k....',
    '.........kn1yk...',
  ],
  [
    '.....kkkkkkk.....',
    '....kn1nkn1nk....',
    '....knnnnnnnk....',
    '....knnnnnnnk....',
    '....kyyOyOyyk....',
    '.kkkknnnnnnnkkkk.',
    'kn1111nnnnn1111nk',
    '.kkkkkkkkkkkkkkk.',
    '....knnnnnnnk....',
    '....knqnnnqnk....',
    '.....knqqqnk.....',
    '....kkyOyOykk....',
    '...kn1kOyOk1nk...',
    '..kn1nOknkOn1nk..',
    '.kn1nkOnynOkn1nk.',
    '.kn1kkOnnnOkk1nk.',
    '.knnk.OnynOk.knk.',
    '.kyk.kyOyOyk.kyk.',
    '.....kOnnnOk.....',
    '....kOnn.knnk....',
    '....knnk.k11k....',
    '....k11k.kn1yk...',
    '...kn1yk.........',
  ],
];
// Seba (28-11 r2): Azka (Errantes) — pelo negro corto con brillo y una cinta roja atrás, ojos grandes y mejillas rosadas, camisa blanca de samurái cruzada con mangas anchas, obi negro con nudo rojo y hakama roja larga plisada desde la cintura (los pies asoman al caminar)
const AZKA_GRANDE = [
  [
    '.....kkkkkk......',
    '....kn1nnnnk.....',
    '...knnn1nnnnk....',
    '...kn1nnnnnnnkRk.',
    '..knnnnnnnnnnkRek',
    '..knnPnPPnPPnk...',
    '..knnPkPPPkPnkk..',
    '..knnPkPPPkPnk...',
    '...knhPPpPhnk....',
    '...knkPPPPPkk....',
    '.....kkPPPk......',
    '....kcqkPkqqck...',
    '...kcqqqkqqqcck..',
    '..kcqqcqqqqcqqqk.',
    '..kqqckqqcqkcqqk.',
    '..kPPknnnnnnkPPk.',
    '...kk.knnRRnk.kk.',
    '.....kRRrRRekk...',
    '....kRrRRrRRrRk..',
    '....kRrRRrRRrRk..',
    '...kRRrRRrRRrRRk.',
    '...kRrRRrRRrRRrk.',
    '...kkkkkkkkkkkkk.',
    '.....kk....kk....',
  ],
  [
    '.....kkkkkk......',
    '....kn1nnnnk.....',
    '...knnn1nnnnk....',
    '...kn1nnnnnnnkRk.',
    '..knnnnnnnnnnkRek',
    '..knnPnPPnPPnk...',
    '..knnPkPPPkPnkk..',
    '..knnPkPPPkPnk...',
    '...knhPPpPhnk....',
    '...knkPPPPPkk....',
    '.....kkPPPk......',
    '....kcqkPkqqck...',
    '...kcqqqkqqqcck..',
    '..kcqqcqqqqcqqqk.',
    '..kqqckqqcqkcqqk.',
    '..kPPknnnnnnkPPk.',
    '...kk.knnRRnk.kk.',
    '.....kRRrRRekk...',
    '....kRrRRrRRrRk..',
    '....kRrRRrRRrRk..',
    '...kRRrRRrRRrRRk.',
    '...kRrRRrRRrRRrk.',
    '...kkkkkkkkkkkkk.',
    '...........kk....',
  ],
  [
    '.....kkkkkk......',
    '....kn1nnnnk.....',
    '...knnn1nnnnk....',
    '...kn1nnnnnnnkRk.',
    '..knnnnnnnnnnkRek',
    '..knnPnPPnPPnk...',
    '..knnPkPPPkPnkk..',
    '..knnPkPPPkPnk...',
    '...knhPPpPhnk....',
    '...knkPPPPPkk....',
    '.....kkPPPk......',
    '....kcqkPkqqck...',
    '...kcqqqkqqqcck..',
    '..kcqqcqqqqcqqqk.',
    '..kqqckqqcqkcqqk.',
    '..kPPknnnnnnkPPk.',
    '...kk.knnRRnk.kk.',
    '.....kRRrRRekk...',
    '....kRrRRrRRrRk..',
    '....kRrRRrRRrRk..',
    '...kRRrRRrRRrRRk.',
    '...kRrRRrRRrRRrk.',
    '...kkkkkkkkkkkkk.',
    '.....kk..........',
  ],
];
function azkaGrande(frame) { return grandeDe('az' + frame, 17, 24, AZKA_GRANDE[frame]); }
// Katana de Azka: hoja de acero con filo rosado, tsuba de oro y mango negro y rojo; agarre en (1,2). Envainada: la misma forma con la vaina negra de punta dorada
// Seba (28-11 r3): 10% más larga, 15% más delgada y con la curva hacia el otro lado; agarre en (1,1)
const KATANA_AZKA = [
  '...y..............',
  'kRkyqccccccccch...',
  '...y.........qcch.',
  '.................h',
]
const cacheKatanaAzka = new Map();
function katanaAzkaRot(a, vaina = false) {
  const N = 48, idx = ((Math.round(a / (TAU / N)) % N) + N) % N, key = idx + (vaina ? 'v' : '');
  if (cacheKatanaAzka.has(key)) return cacheKatanaAzka.get(key);
  const filas = vaina ? KATANA_AZKA.map((r, y) => r.split('').map((c, x) => x <= 3 ? c : c === '.' ? '.' : x >= r.length - 2 ? 'y' : (y === 1 ? 'A' : 'n')).join('')) : KATANA_AZKA;
  const W = filas[0].length, HA = filas.length, gx = 1, gy = 1, S = 39, C = 19;
  const src = matrizVacia(W, HA); pintar(src, filas.map(r => r.padEnd(W, '.')));
  const dst = matrizVacia(S, S), b = idx / N * TAU, ca = Math.cos(b), sa = Math.sin(b);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x - C, dy = y - C, sx = Math.round(dx * ca + dy * sa + gx - 0.01), sy = Math.round(-dx * sa + dy * ca + gy - 0.01);
    if (sx >= 0 && sx < W && sy >= 0 && sy < HA && src[sy][sx]) dst[y][x] = src[sy][sx];
  }
  const c = aCanvas(contornear(dst)); cacheKatanaAzka.set(key, c); return c;
}
// Seba (09-12 r4): máscara ninja — tela oscura en la cabeza, cinta morada en la frente, rendija para los ojos y máscara que tapa boca y cuello.
// Seba (09-12 r2): Takichi, rework visual con la misma forma de Azka — pelo negro corto con cinta morada atrás, ojos finos (hombre, sin rubor),
// kimono negro cruzado con sombras moradas, faja violeta, hakama morado y dos katanas envainadas en la cadera (las desenvaina al atacar)
const TAKICHI_GRANDE = [
  [
    '.....kkkkkk......',
    '....knnnnnnk.....',
    '...knnDnnnnnk....',
    '...knnnnnnnnnkvk.',
    '..kvvvvvvvvvvkvIk',
    '..knnnnnnnnnnk...',
    '..knnPkPPPkPnkk..',
    '..knnAAAAAAAnk...',
    '...knAADAAAnk....',
    '...knkAAAAAkk....',
    '.....kkAAAk......',
    '....kDnkAknnDk...',
    '...kDnnnknnnDDk..',
    '..kDnnDnnnnDnnnk.',
    '..knnDknnDnkDnnk.',
    '..kPPkIIIIIIkPPk.',
    '...kk.kIIvvIk.kk.',
    '.....kDDADDvkk...',
    '....kDADDADDADk..',
    '....kDADDADDADk..',
    '...kDDADDADDADDk.',
    '...kDADDADDADDAk.',
    '...kkkkkkkkkkkkk.',
    '.....kk....kk....',
  ],
  [
    '.....kkkkkk......',
    '....knnnnnnk.....',
    '...knnDnnnnnk....',
    '...knnnnnnnnnkvk.',
    '..kvvvvvvvvvvkvIk',
    '..knnnnnnnnnnk...',
    '..knnPkPPPkPnkk..',
    '..knnAAAAAAAnk...',
    '...knAADAAAnk....',
    '...knkAAAAAkk....',
    '.....kkAAAk......',
    '....kDnkAknnDk...',
    '...kDnnnknnnDDk..',
    '..kDnnDnnnnDnnnk.',
    '..knnDknnDnkDnnk.',
    '..kPPkIIIIIIkPPk.',
    '...kk.kIIvvIk.kk.',
    '.....kDDADDvkk...',
    '....kDADDADDADk..',
    '....kDADDADDADk..',
    '...kDDADDADDADDk.',
    '...kDADDADDADDAk.',
    '...kkkkkkkkkkkkk.',
    '...........kk....',
  ],
  [
    '.....kkkkkk......',
    '....knnnnnnk.....',
    '...knnDnnnnnk....',
    '...knnnnnnnnnkvk.',
    '..kvvvvvvvvvvkvIk',
    '..knnnnnnnnnnk...',
    '..knnPkPPPkPnkk..',
    '..knnAAAAAAAnk...',
    '...knAADAAAnk....',
    '...knkAAAAAkk....',
    '.....kkAAAk......',
    '....kDnkAknnDk...',
    '...kDnnnknnnDDk..',
    '..kDnnDnnnnDnnnk.',
    '..knnDknnDnkDnnk.',
    '..kPPkIIIIIIkPPk.',
    '...kk.kIIvvIk.kk.',
    '.....kDDADDvkk...',
    '....kDADDADDADk..',
    '....kDADDADDADk..',
    '...kDDADDADDADDk.',
    '...kDADDADDADDAk.',
    '...kkkkkkkkkkkkk.',
    '.....kk..........',
  ],
];
function caraTakichi() { return grandeDe('tkCara', 17, 11, TAKICHI_GRANDE[0].slice(0, 11)); }   // Seba (09-12): cabeza ninja de fondo del Contador de muertes
function takichiGrande(frame) { return grandeDe('tk3' + frame, 17, 24, TAKICHI_GRANDE[frame]); }
// Katana de Takichi: hoja de acero con filo morado, tsuba plateada y mango negro y morado; agarre en (1,1). Envainada: vaina negra con cordón morado y punta violeta
const KATANA_TAKICHI = [
  '...4.............',
  'kDk4qccccccccv...',
  '...4........qcv..',
  '...............v.',
];
const cacheKatanaTakichi = new Map();
function katanaTakichiRot(a, vaina = false) {
  const N = 48, idx = ((Math.round(a / (TAU / N)) % N) + N) % N, key = idx + (vaina ? 'v' : '');
  if (cacheKatanaTakichi.has(key)) return cacheKatanaTakichi.get(key);
  const filas = vaina ? KATANA_TAKICHI.map((r, y) => r.split('').map((c, x) => x <= 3 ? c : c === '.' ? '.' : x >= r.length - 3 ? 'I' : x === 5 ? 'D' : (y === 1 ? 'A' : 'n')).join('')) : KATANA_TAKICHI;
  const W = filas[0].length, HA = filas.length, gx = 1, gy = 1, S = 39, C = 19;
  const src = matrizVacia(W, HA); pintar(src, filas.map(r => r.padEnd(W, '.')));
  const dst = matrizVacia(S, S), b = idx / N * TAU, ca = Math.cos(b), sa = Math.sin(b);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x - C, dy = y - C, sx = Math.round(dx * ca + dy * sa + gx - 0.01), sy = Math.round(-dx * sa + dy * ca + gy - 0.01);
    if (sx >= 0 && sx < W && sy >= 0 && sy < HA && src[sy][sx]) dst[y][x] = src[sy][sx];
  }
  const c = aCanvas(contornear(dst)); cacheKatanaTakichi.set(key, c); return c;
}
// Seba (09-12): Lire, rework visual — misma idea (elfa arquera rubia con diadema de hojas y túnica verde), modelo grande como Azka.
// Ascendida (ulti): túnica blanca y dorada y pelo dorado brillante. El arco (arco3) lo dibuja dibujaLire en su mano
const LIRE_GRANDE = [
  [
    '.....kkkkkk......',
    '....kOyyyyOk.....',
    '...kOyyOyyyOk....',
    '..kOyOOyyyOOOk...',
    '..kOlGlGlGlGOk...',
    '.kOOyPyPPyPPOk...',
    '.kOOPkPPPkPOkPk..',
    '.kOOPkPPPkPPPPk..',
    '.kOOhPPpPPhOkk...',
    '.kOoOkPPPPPkk....',
    '.kOokkkPPPkk.....',
    '.kOokllkPkllk....',
    '.koOkGlGkGlGGk...',
    '..kokGGlOlGGlGk..',
    '..kkGgGlGlGgWWk..',
    '..kPPkWOwWwWkPPk.',
    '...kk.kGWgGlk.kk.',
    '.....kGlGgGlkk...',
    '....kGlGgGlGgGk..',
    '....klGlGgGlGlk..',
    '.....kwwk.kwwk...',
    '.....kmWk.kWmk...',
    '.....kWWk.kWWk...',
    '.....kkk..kkk....',
  ],
  [
    '.....kkkkkk......',
    '....kOyyyyOk.....',
    '...kOyyOyyyOk....',
    '..kOyOOyyyOOOk...',
    '..kOlGlGlGlGOk...',
    '.kOOyPyPPyPPOk...',
    '.kOOPkPPPkPOkPk..',
    '.kOOPkPPPkPPPPk..',
    '.kOOhPPpPPhOkk...',
    '.kOoOkPPPPPkk....',
    '.kOokkkPPPkk.....',
    '.kOokllkPkllk....',
    '.koOkGlGkGlGGk...',
    '..kokGGlOlGGlGk..',
    '..kkGgGlGlGgWWk..',
    '..kPPkWOwWwWkPPk.',
    '...kk.kGWgGlk.kk.',
    '.....kGlGgGlkk...',
    '....kGlGgGlGgGk..',
    '....klGlGgGlGlk..',
    '.....kwwk.kwwk...',
    '.....kmWk.kWmk...',
    '.....kWWk.kWWk...',
    '..........kkk....',
  ],
  [
    '.....kkkkkk......',
    '....kOyyyyOk.....',
    '...kOyyOyyyOk....',
    '..kOyOOyyyOOOk...',
    '..kOlGlGlGlGOk...',
    '.kOOyPyPPyPPOk...',
    '.kOOPkPPPkPOkPk..',
    '.kOOPkPPPkPPPPk..',
    '.kOOhPPpPPhOkk...',
    '.kOoOkPPPPPkk....',
    '.kOokkkPPPkk.....',
    '.kOokllkPkllk....',
    '.koOkGlGkGlGGk...',
    '..kokGGlOlGGlGk..',
    '..kkGgGlGlGgWWk..',
    '..kPPkWOwWwWkPPk.',
    '...kk.kGWgGlk.kk.',
    '.....kGlGgGlkk...',
    '....kGlGgGlGgGk..',
    '....klGlGgGlGlk..',
    '.....kwwk.kwwk...',
    '.....kmWk.kWmk...',
    '.....kWWk.kWWk...',
    '.....kkk.........',
  ],
];
const LIRE_GRANDE_ASC = [
  [
    '.....kkkkkk......',
    '....kyyyyyyk.....',
    '...kyyyyyyyyk....',
    '..kyyyyyyyyyyk...',
    '..kyyqyqyqyqyk...',
    '.kyyyPyPPyPPyk...',
    '.kyyPkPPPkPykPk..',
    '.kyyPkPPPkPPPPk..',
    '.kyyhPPpPPhykk...',
    '.kyOykPPPPPkk....',
    '.kyOkkkPPPkk.....',
    '.kyOkyykPkyyk....',
    '.kOykqyqkqyqqk...',
    '..kOkqqyyyqqyqk..',
    '..kkqlqyqyqlyyk..',
    '..kPPkyyOyOykPPk.',
    '...kk.kqylqyk.kk.',
    '.....kqyqlqykk...',
    '....kqyqlqyqlqk..',
    '....kyqyqlqyqyk..',
    '.....kOOk.kOOk...',
    '.....kmyk.kymk...',
    '.....kyyk.kyyk...',
    '.....kkk..kkk....',
  ],
  [
    '.....kkkkkk......',
    '....kyyyyyyk.....',
    '...kyyyyyyyyk....',
    '..kyyyyyyyyyyk...',
    '..kyyqyqyqyqyk...',
    '.kyyyPyPPyPPyk...',
    '.kyyPkPPPkPykPk..',
    '.kyyPkPPPkPPPPk..',
    '.kyyhPPpPPhykk...',
    '.kyOykPPPPPkk....',
    '.kyOkkkPPPkk.....',
    '.kyOkyykPkyyk....',
    '.kOykqyqkqyqqk...',
    '..kOkqqyyyqqyqk..',
    '..kkqlqyqyqlyyk..',
    '..kPPkyyOyOykPPk.',
    '...kk.kqylqyk.kk.',
    '.....kqyqlqykk...',
    '....kqyqlqyqlqk..',
    '....kyqyqlqyqyk..',
    '.....kOOk.kOOk...',
    '.....kmyk.kymk...',
    '.....kyyk.kyyk...',
    '..........kkk....',
  ],
  [
    '.....kkkkkk......',
    '....kyyyyyyk.....',
    '...kyyyyyyyyk....',
    '..kyyyyyyyyyyk...',
    '..kyyqyqyqyqyk...',
    '.kyyyPyPPyPPyk...',
    '.kyyPkPPPkPykPk..',
    '.kyyPkPPPkPPPPk..',
    '.kyyhPPpPPhykk...',
    '.kyOykPPPPPkk....',
    '.kyOkkkPPPkk.....',
    '.kyOkyykPkyyk....',
    '.kOykqyqkqyqqk...',
    '..kOkqqyyyqqyqk..',
    '..kkqlqyqyqlyyk..',
    '..kPPkyyOyOykPPk.',
    '...kk.kqylqyk.kk.',
    '.....kqyqlqykk...',
    '....kqyqlqyqlqk..',
    '....kyqyqlqyqyk..',
    '.....kOOk.kOOk...',
    '.....kmyk.kymk...',
    '.....kyyk.kyyk...',
    '.....kkk.........',
  ],
];
// Arco de Lire (Seba 09-12): más grande que arco3 y de madera café, con puntas doradas y empuñadura dorada; agarre en (6,8), apunta hacia +x
const ARCO_LIRE = [
  '.y.......', '.qW......', '.q.W.....', '.q.mW....', '.q..mW...', '.q..mW...', '.q...mW..', '.q...mW..', '.q...OOw.',
  '.q...mW..', '.q...mW..', '.q..mW...', '.q..mW...', '.q.mW....', '.q.W.....', '.qW......', '.y.......',
];
const cacheArcoLire = new Map();
function arcoLireRot(a) {
  const N = 48, idx = ((Math.round(a / (TAU / N)) % N) + N) % N;
  if (cacheArcoLire.has(idx)) return cacheArcoLire.get(idx);
  const W = ARCO_LIRE[0].length, HA = ARCO_LIRE.length, gx = 6, gy = 8, S = 27, C = 13;
  const src = matrizVacia(W, HA); pintar(src, ARCO_LIRE);
  const dst = matrizVacia(S, S), b = idx / N * TAU, ca = Math.cos(b), sa = Math.sin(b);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x - C, dy = y - C, sx = Math.round(dx * ca + dy * sa + gx - 0.01), sy = Math.round(-dx * sa + dy * ca + gy - 0.01);
    if (sx >= 0 && sx < W && sy >= 0 && sy < HA && src[sy][sx]) dst[y][x] = src[sy][sx];
  }
  const c = aCanvas(contornear(dst)); cacheArcoLire.set(idx, c); return c;
}
function lireGrande(frame, asc) { return grandeDe((asc ? 'liA' : 'li') + frame, 17, 24, (asc ? LIRE_GRANDE_ASC : LIRE_GRANDE)[frame]); }
// Seba (29-11 r2): Juice (Renegados) — pelo largo revuelto que le tapa la cara, ojos verdes, máscara de gas negra con filtro verde, tubo verde del tanque a la máscara, abrigo largo raído que cae en tiras, brazos pálidos, frasco verde en el cinto
const JUICE_GRANDE = [
  [
    '....kGk.k.kk.k....',
    '...kGlk.knk2nk....',
    '..kGlkkn2n2nn2k...',
    '.kGlkkn22nnn2n2k..',
    'kbbkkkn2nnn2nnnk..',
    'kGlkk2n244422n2k..',
    'klGkkn2kl44lk2nk..',
    'kGlkkn4kkkkkk4k...',
    'kGGkk.knk1n1kk....',
    'klGkk.kn1GlGk2k...',
    'kbbkWpkkGlGkkWk...',
    '..kWpWk4k4k4kpWk..',
    '..kWpWk44G44kWpWk.',
    '.k44kWk44l44kWk44k',
    '.k4kkWkwOGOwkWkk4k',
    '.k4k.kWkGlGkkWk.k4',
    '..kk.kWk2k22kpWk.k',
    '....kWpk2k22kWpk..',
    '....kWk22k22kkWpk.',
    '...kWpk22kk22kWpk.',
    '...kWk.k2k.k2kkWk.',
    '..kWpk.k2k.k2k.kWk',
    '..kkk.k11k.k11k.kk',
    '.....k111k.k111k..',
  ],
  [
    '....kGk.k.kk.k....',
    '...kGlk.knk2nk....',
    '..kGlkkn2n2nn2k...',
    '.kGlkkn22nnn2n2k..',
    'kbbkkkn2nnn2nnnk..',
    'kGlkk2n244422n2k..',
    'klGkkn2kl44lk2nk..',
    'kGlkkn4kkkkkk4k...',
    'kGGkk.knk1n1kk....',
    'klGkk.kn1GlGk2k...',
    'kbbkWpkkGlGkkWk...',
    '..kWpWk4k4k4kpWk..',
    '..kWpWk44G44kWpWk.',
    '.k44kWk44l44kWk44k',
    '.k4kkWkwOGOwkWkk4k',
    '.k4k.kWkGlGkkWk.k4',
    '..kk.kWk2k22kpWk.k',
    '....kWpk2k22kWpk..',
    '....kWk22k22kkWpk.',
    '...kWpk22kk22kWpk.',
    '...kWk.k2k.k2kkWk.',
    '..kWp.k11k.k2k.kWk',
    '..kkkk111k.k11k.kk',
    '...........k111k..',
  ],
  [
    '....kGk.k.kk.k....',
    '...kGlk.knk2nk....',
    '..kGlkkn2n2nn2k...',
    '.kGlkkn22nnn2n2k..',
    'kbbkkkn2nnn2nnnk..',
    'kGlkk2n244422n2k..',
    'klGkkn2kl44lk2nk..',
    'kGlkkn4kkkkkk4k...',
    'kGGkk.knk1n1kk....',
    'klGkk.kn1GlGk2k...',
    'kbbkWpkkGlGkkWk...',
    '..kWpWk4k4k4kpWk..',
    '..kWpWk44G44kWpWk.',
    '.k44kWk44l44kWk44k',
    '.k4kkWkwOGOwkWkk4k',
    '.k4k.kWkGlGkkWk.k4',
    '..kk.kWk2k22kpWk.k',
    '....kWpk2k22kWpk..',
    '....kWk22k22kkWpk.',
    '...kWpk22kk22kWpk.',
    '...kWk.k2k.k2k.Wk.',
    '..kWpk.k2k.k11kkWk',
    '..kkk.k11k.k111.kk',
    '.....k111k.....k..',
  ],
];
const JUICE_OJOS = [[8, 6], [11, 6]], JUICE_GAS = [[1, 3], [5, 0], [9, 9], [9, 12], [9, 15]];   // Seba (29-11 r4): tanque más grande atrás (18 de ancho)   // ojos y puntos de donde sale gas
function juiceGrande(frame) { return grandeDe('ju' + frame, 18, 24, JUICE_GRANDE[frame]); }
// Seba (01-12): Zeek (Renegados) — payaso que respira fuego: gorro de bufón morado/rojo con cascabeles dorados, cara blanca con sonrisa de dientes, nariz roja, gorguera, traje de rombos morado y rojo; versión gorda para la ulti
const ZEEK_GRANDE = [   // Seba (01-12 r2): modelo nuevo — de frente, gorro de 3 puntas firme con cascabeles, mechones morados, maquillaje negro con ojos rojos, nariz roja, sonrisa de dientes, gorguera, traje de rombos y zapatos curvos
  [
    'O.......O.......O',
    'kk.....kOk.....kk',
    '.kRk...kDk...kRk.',
    '.kRRk.kDDDk.kRRk.',
    '..kRRkDDADDkRRk..',
    '..kRRRDDADDRRRk..',
    '..kyOyyyOyyyOyk..',
    '.kMkqqqqqqqqqkMk.',
    'kMMqkkkqqqkkkqMMk',
    'kMkqkekqqqkekqkMk',
    '.kMqqkqqqqqkqqMk.',
    '..kqrqqeeeqqrqk..',
    '..kqrrrrrrrrrqk..',
    '...krqkqkqkqrk...',
    '....krrrrrrrk....',
    '.kqPqPqPqPqPqPqk.',
    '.kPqPqPqPqPqPqPk.',
    'kqkkRDkDRDkDRkkqk',
    'kqqkDRkyOykRDkqqk',
    '..kDRDRDRDRDRDk..',
    '..kRDRDk.kDRDRk..',
    '...kDRk...kRDk...',
    '..kRRRk...kRRRk..',
    '.kOrrk.....krrOk.',
  ],
  [
    'O.......O.......O',
    'kk.....kOk.....kk',
    '.kRk...kDk...kRk.',
    '.kRRk.kDDDk.kRRk.',
    '..kRRkDDADDkRRk..',
    '..kRRRDDADDRRRk..',
    '..kyOyyyOyyyOyk..',
    '.kMkqqqqqqqqqkMk.',
    'kMMqkkkqqqkkkqMMk',
    'kMkqkekqqqkekqkMk',
    '.kMqqkqqqqqkqqMk.',
    '..kqrqqeeeqqrqk..',
    '..kqrrrrrrrrrqk..',
    '...krqkqkqkqrk...',
    '....krrrrrrrk....',
    '.kqPqPqPqPqPqPqk.',
    '.kPqPqPqPqPqPqPk.',
    'kqkkRDkDRDkDRkkqk',
    'kqqkDRkyOykRDkqqk',
    '..kRDRDkRDRDRDk..',
    '...kDRk..kDRDRk..',
    '..kRRRk...kRDk...',
    '.kOrrk....kRRRk..',
    '...........krrOk.',
  ],
  [
    'O.......O.......O',
    'kk.....kOk.....kk',
    '.kRk...kDk...kRk.',
    '.kRRk.kDDDk.kRRk.',
    '..kRRkDDADDkRRk..',
    '..kRRRDDADDRRRk..',
    '..kyOyyyOyyyOyk..',
    '.kMkqqqqqqqqqkMk.',
    'kMMqkkkqqqkkkqMMk',
    'kMkqkekqqqkekqkMk',
    '.kMqqkqqqqqkqqMk.',
    '..kqrqqeeeqqrqk..',
    '..kqrrrrrrrrrqk..',
    '...krqkqkqkqrk...',
    '....krrrrrrrk....',
    '.kqPqPqPqPqPqPqk.',
    '.kPqPqPqPqPqPqPk.',
    'kqkkRDkDRDkDRkkqk',
    'kqqkDRkyOykRDkqqk',
    '..kDRDRDRkDRDRk..',
    '..kRDRDk..kRDk...',
    '...kDRk...kRRRk..',
    '..kRRRk....krrOk.',
    '.kOrrk...........',
  ],
];
const ZEEK_GORDO = [
  '..O.......O.......O..',
  '..kk.....kOk.....kk..',
  '...kRk...kDk...kRk...',
  '...kRRk.kDDDk.kRRk...',
  '....kRRkDDADDkRRk....',
  '....kRRRDDADDRRRk....',
  '....kyOyyyOyyyOyk....',
  '...kMkqqqqqqqqqkMk...',
  '..kMMqkkkqqqkkkqMMk..',
  '..kMkqkekqqqkekqkMk..',
  '...kMqqkqqqqqkqqMk...',
  '....kqrqqeeeqqrqk....',
  '....kqrrrrrrrrrqk....',
  '.....krqkqkqkqrk.....',
  '......krrrrrrrk......',
  '..kqPqPqPqPqPqPqPk...',
  '.kPqPqPqPqPqPqPqPqk..',
  'kqkqqqqqqqqqqqqqqqkqk',
  'kqkqqqqqqqeqqqqqqqkqk',
  '.kkqqqqqqeReqqqqqqkk.',
  '..kqqqqqqqeqqqqqqqk..',
  '..kDRDRDRDRDRDRDRDk..',
  '...kRRRRk...kRRRRk...',
  '..kOrrrk.....krrrOk..',
];
const ZEEK_BOCA = [8, 12], ZEEK_CASCABELES = [[0, 0], [8, 0], [16, 0], [1, 23], [15, 23]];   // boca (de donde sale el fuego) y cascabeles que brillan
function zeekGrande(frame) { return grandeDe('zk' + frame, 17, 24, ZEEK_GRANDE[frame]); }
function zeekGordo() { return grandeDe('zkG', 21, 24, ZEEK_GORDO); }
// Seba (01-12): Nymora (Errantes) — hada ninfa del bosque maldito: alas de polilla pálidas con manchas moradas, cuernos de rama, pelo verde oscuro largo, flor lila, ojos lila, vestido de hojas con morado, descalza
const NYMORA_GRANDE = [   // Seba (01-12 r4): flota como Gaia, sin pies — el vestido termina en jirones
  [
    '...........w.....w.....',
    '..........wW....wW.w...',
    '..kkkk.....wW..Ww.Ww...',
    '.kPPPlk.....wWwWkWw....',
    'kPPDPPlk...kgIIgGgk....',
    'kPDDPPlk..kgIoIgGGgk...',
    'kPPPPDlk..kgGIgGqqGgk..',
    'klPPDDlk.kgGgqqqqqGgGk.',
    '.klPPPlkqkgGqIqqIqqgGk.',
    '..kllPlk.kgGqqqqqqqgGk.',
    '...kkGk..kgGgqqrqqqgGgk',
    '...kPlk..kgGgkqqqkgGgGk',
    '..kPPPlkkgGgGk.kk.kgGk.',
    '.kPDPPlkkgGkqqqDDqqkgk.',
    '.kPPDPlkkgGkqDIIDqkgGk.',
    '..klPPlkkgGkqkDDkqqkGk.',
    '...kllk.kgGgkgGgGkqqkk.',
    '....kk..kgGkgGlGgGkk...',
    '.........kGgGgDgGlGk...',
    '.........kgGlGgGDgGgk..',
    '........kgGkgGgkgGkGgk.',
    '.........kgGlGkgGlGgk..',
    '..........kgGk.kGlGk...',
    '...........kGk..kgk....',
    '............k....k.....',
    '.......................',
  ],
  [
    '...........w.....w.....',
    '..........wW....wW.w...',
    '..kkkk.....wW..Ww.Ww...',
    '.kPPPlk.....wWwWkWw....',
    'kPPDPPlk...kgIIgGgk....',
    'kPDDPPlk..kgIoIgGGgk...',
    'kPPPPDlk..kgGIgGqqGgk..',
    'klPPDDlk.kgGgqqqqqGgGk.',
    '.klPPPlkqkgGqIqqIqqgGk.',
    '..kllPlk.kgGqqqqqqqgGk.',
    '...kkGk..kgGgqqrqqqgGgk',
    '...kPlk..kgGgkqqqkgGgGk',
    '..kPPPlkkgGgGk.kk.kgGk.',
    '.kPDPPlkkgGkqqqDDqqkgk.',
    '.kPPDPlkkgGkqDIIDqkgGk.',
    '..klPPlkkgGkqkDDkqqkGk.',
    '...kllk.kgGgkgGgGkqqkk.',
    '....kk..kgGkgGlGgGkk...',
    '.........kGgGgDgGlGk...',
    '.........kgGlGgGDgGgk..',
    '........kgGkgGgkgGkGgk.',
    '.........kgGlGkgGlGgk..',
    '..........kgGk.kGlGk...',
    '...........kGk..kgk....',
    '............k....k.....',
    '.......................',
  ],
  [
    '...........w.....w.....',
    '..........wW....wW.w...',
    '..kkkk.....wW..Ww.Ww...',
    '.kPPPlk.....wWwWkWw....',
    'kPPDPPlk...kgIIgGgk....',
    'kPDDPPlk..kgIoIgGGgk...',
    'kPPPPDlk..kgGIgGqqGgk..',
    'klPPDDlk.kgGgqqqqqGgGk.',
    '.klPPPlkqkgGqIqqIqqgGk.',
    '..kllPlk.kgGqqqqqqqgGk.',
    '...kkGk..kgGgqqrqqqgGgk',
    '...kPlk..kgGgkqqqkgGgGk',
    '..kPPPlkkgGgGk.kk.kgGk.',
    '.kPDPPlkkgGkqqqDDqqkgk.',
    '.kPPDPlkkgGkqDIIDqkgGk.',
    '..klPPlkkgGkqkDDkqqkGk.',
    '...kllk.kgGgkgGgGkqqkk.',
    '....kk..kgGkgGlGgGkk...',
    '.........kGgGgDgGlGk...',
    '.........kgGlGgGDgGgk..',
    '........kgGkgGgkgGkGgk.',
    '.........kgGlGkgGlGgk..',
    '..........kgGk.kGlGk...',
    '...........kGk..kgk....',
    '............k....k.....',
    '.......................',
  ],
];
const NYMORA_ALAS = [[3, 4], [2, 5], [3, 5], [5, 6], [4, 7], [5, 7], [3, 13], [4, 14]], NYMORA_OJOS = [[13, 8], [16, 8]];   // manchas de las alas que brillan y ojos
function nymoraGrande(frame) { return grandeDe('ny' + frame, 23, 26, NYMORA_GRANDE[frame]); }
// Seba (02-12): Miller (Aliados) — sheriff: sombrero ancho negro con banda y estrella, pelo negro, camisa blanca, abrigo largo negro con ribetes y puños blancos, hebilla plateada, botas
const MILLER_GRANDE = [   // Seba (02-12 r4): más misterio — la cara queda en la sombra del ala, se ve un solo ojo pálido que brilla, mechón sobre la cara
  [
    '.......kkkkk.......',
    '......knnnnnk......',
    '......knnnnnk......',
    '.....k3n4q4n3k.....',
    '.kk..knnnnnnnk..kk.',
    'k1nkknnnnnnnnnkkn1k',
    '.k11nnnnnnnnnnn11k.',
    '..kkkkkkkkkkkkkkk..',
    '.....knnnnnnnnk....',
    '.....knnncnnnnk....',
    '.....knnPPnPPnk....',
    '......knnPPPPk.....',
    '.......knkPpkk.....',
    '....kkqkqqqkqkk....',
    '...knqqnqkqnqqnk...',
    '..kn4nqnqkqn4q4nk..',
    '..kn4nnqqkqnn4nnk..',
    '.kqkn4nnqqnn4nkqk..',
    '.kPkkk3k333k3kkkPk.',
    '.kkkn4nwknnnn4nkkk.',
    '..kn4nnwknknn4nk...',
    '.kn4nnk.knk.knn4k..',
    'kn44nk..knk..kn44k.',
    '.kkkk..knnk.knnkkk.',
    '......knnnk.knnnk..',
    '.....kkkkk..kkkkk..',
  ],
  [
    '.......kkkkk.......',
    '......knnnnnk......',
    '......knnnnnk......',
    '.....k3n4q4n3k.....',
    '.kk..knnnnnnnk..kk.',
    'k1nkknnnnnnnnnkkn1k',
    '.k11nnnnnnnnnnn11k.',
    '..kkkkkkkkkkkkkkk..',
    '.....knnnnnnnnk....',
    '.....knnncnnnnk....',
    '.....knnPPnPPnk....',
    '......knnPPPPk.....',
    '.......knkPpkk.....',
    '....kkqkqqqkqkk....',
    '...knqqnqkqnqqnk...',
    '..kn4nqnqkqn4q4nk..',
    '..kn4nnqqkqnn4nnk..',
    '.kqkn4nnqqnn4nkqk..',
    '.kPkkk3k333k3kkkPk.',
    '.kkkn4nwknnnn4nkkk.',
    '..kn4nnwknknn4nk...',
    'kn44nk..knk.knn4k..',
    '.kkkk..knnk..kn44k.',
    '......knnnk.knnkkk.',
    '.....kkkknk.knnnk..',
    '.........k..kkkkk..',
  ],
  [
    '.......kkkkk.......',
    '......knnnnnk......',
    '......knnnnnk......',
    '.....k3n4q4n3k.....',
    '.kk..knnnnnnnk..kk.',
    'k1nkknnnnnnnnnkkn1k',
    '.k11nnnnnnnnnnn11k.',
    '..kkkkkkkkkkkkkkk..',
    '.....knnnnnnnnk....',
    '.....knnncnnnnk....',
    '.....knnPPnPPnk....',
    '......knnPPPPk.....',
    '.......knkPpkk.....',
    '....kkqkqqqkqkk....',
    '...knqqnqkqnqqnk...',
    '..kn4nqnqkqn4q4nk..',
    '..kn4nnqqkqnn4nnk..',
    '.kqkn4nnqqnn4nkqk..',
    '.kPkkk3k333k3kkkPk.',
    '.kkkn4nwknnnn4nkkk.',
    '..kn4nnwknknn4nk...',
    '.kn4nnk.knk..kn44k.',
    'kn44nk..knk.knnkkk.',
    '.kkkk..knnk.knnnk..',
    '......knnk..kkkkk..',
    '.....kkkk..........',
  ],
];
const MILLER_MANO = [16, 18], MILLER_ESTRELLA = [9, 3], MILLER_PLACA = [13, 15], MILLER_OJO = [9, 9];   // mano del revólver y estrella del sombrero
function millerGrande(frame) { return grandeDe('mi' + frame, 19, 26, MILLER_GRANDE[frame]); }
// Seba (02-12): Ton (Errantes) — borracho gordo (inspirado en Bo' Rai Cho): moño, barba, kimono verde abierto, panza, faja roja, calabaza de vino a la espalda, pantalón ancho y vendas
const TON_GRANDE = [   // Seba (02-12 r4): 10% más grande (25×29, columnas y filas duplicadas para mantener proporciones); cara nueva: ojos cerrados de risa, mejillas, nariz roja, boca abierta con dientes
  [
    '.........kkkk............',
    '........kwWWwk...........',
    '........kwrrwk...........',
    '.......kkrrrrkk..........',
    '......kwwwwwwwwkk........',
    '.....kwPPPPPPPPPwk.......',
    '.....kPPkkPPPkkPPk.......',
    '.....kPkPPkPkPPkPk.......',
    '.....kPePPPePPPePk.......',
    '.....kwwPPPPPPPwwk.......',
    '..kk.kwwkqqqqqkwwk.......',
    '.kmmkkwwkrrrrrkwwk.......',
    'kmWmmkwwwwwwwwwwwk.......',
    'kmmWmkGqkwwwwwkqqGGk.....',
    'kmWmkGGGqPPPPPqGGGGGk....',
    '.kmmkGgGqPPPPPPppqgGGk...',
    '.kmmkGgGqPPPPPPppqgGGk...',
    '..kkkGGqPPPPPPPPPpqgGGk..',
    '....kGkqPPPPPpPPPpqkGGk..',
    '....kPkqpPPPPPPpppqkPPk..',
    '.....kkRRRRRRRRRRRRRkkk..',
    '.....kRrRRRRqqRRRRrRk....',
    '....kwwWwkqqqkwwwWwwk....',
    '...kwwwWwwkkkwwwwWwwwk...',
    '...kwwwWwwkkkwwwwWwwwk...',
    '...kwwWwwk...kwwwWwwwk...',
    '....kqkqk.....kqqkqkk....',
    '...kWWWWk.....kWWWWWk....',
    '...kkkkkk.....kkkkkkk....',
  ],
  [
    '.........kkkk............',
    '........kwWWwk...........',
    '........kwrrwk...........',
    '.......kkrrrrkk..........',
    '......kwwwwwwwwkk........',
    '.....kwPPPPPPPPPwk.......',
    '.....kPPkkPPPkkPPk.......',
    '.....kPkPPkPkPPkPk.......',
    '.....kPePPPePPPePk.......',
    '.....kwwPPPPPPPwwk.......',
    '..kk.kwwkqqqqqkwwk.......',
    '.kmmkkwwkrrrrrkwwk.......',
    'kmWmmkwwwwwwwwwwwk.......',
    'kmmWmkGqkwwwwwkqqGGk.....',
    'kmWmkGGGqPPPPPqGGGGGk....',
    '.kmmkGgGqPPPPPPppqgGGk...',
    '.kmmkGgGqPPPPPPppqgGGk...',
    '..kkkGGqPPPPPPPPPpqgGGk..',
    '....kGkqPPPPPpPPPpqkGGk..',
    '....kPkqpPPPPPPpppqkPPk..',
    '.....kkRRRRRRRRRRRRRkkk..',
    '.....kRrRRRRqqRRRRrRk....',
    '....kwwWwkqqqkwwwWwwk....',
    '...kwwwWwwkkkwwwwWwwwk...',
    '...kwwWwwk..kwwwwWwwwk...',
    '....kqkqk....kwwwWwwwk...',
    '...kWWWWk.....kqqkqkk....',
    '...kkkkkk.....kWWWWWk....',
    '..............kkkkkkk....',
  ],
  [
    '.........kkkk............',
    '........kwWWwk...........',
    '........kwrrwk...........',
    '.......kkrrrrkk..........',
    '......kwwwwwwwwkk........',
    '.....kwPPPPPPPPPwk.......',
    '.....kPPkkPPPkkPPk.......',
    '.....kPkPPkPkPPkPk.......',
    '.....kPePPPePPPePk.......',
    '.....kwwPPPPPPPwwk.......',
    '..kk.kwwkqqqqqkwwk.......',
    '.kmmkkwwkrrrrrkwwk.......',
    'kmWmmkwwwwwwwwwwwk.......',
    'kmmWmkGqkwwwwwkqqGGk.....',
    'kmWmkGGGqPPPPPqGGGGGk....',
    '.kmmkGgGqPPPPPPppqgGGk...',
    '.kmmkGgGqPPPPPPppqgGGk...',
    '..kkkGGqPPPPPPPPPpqgGGk..',
    '....kGkqPPPPPpPPPpqkGGk..',
    '....kPkqpPPPPPPpppqkPPk..',
    '.....kkRRRRRRRRRRRRRkkk..',
    '.....kRrRRRRqqRRRRrRk....',
    '....kwwWwkqqqkwwwWwwk....',
    '...kwwwWwwkkkwwwwWwwwk...',
    '...kwwwWwwkk.kwwwWwwwk...',
    '...kwwWwwk....kqqkqkk....',
    '....kqkqk.....kWWWWWk....',
    '...kWWWWk.....kkkkkkk....',
    '...kkkkkk................',
  ],
];
const TON_MANO = [21, 19], TON_CARA = [11, 8], TON_BOCA = [11, 10];   // mano de la botella y nariz roja
function tonGrande(frame) { return grandeDe('to' + frame, 25, 29, TON_GRANDE[frame]); }
// Seba (07-12): skin «Simio» de Ton — simio de pelaje café, cara y pecho claros, cinturón de paja con plátanos. Mismo tamaño que Ton (25×29) y las mismas manos y boca
const TON_SIMIO_GRANDE = [
  [
    '.........kk.kk...........',
    '.......kkwkWkwkk.........',
    '......kwwWWWWWwwk........',
    '.....kwWWmWWWmWWwk.......',
    '.....kwWWWWWWWWWWwk......',
    '.....kwkkkkkkkkkkWwk.....',
    '...kpkkPqkPPPqkPPkWwk....',
    '...kPpkPkkPPPkkPPkWwk....',
    '....kkkPPPPkkPPPPkWk.....',
    '....kWkPPPPPPPPPPPkWk....',
    '....kWkPkqqqqqqqkPkk.....',
    '.....kkPPkkkkkkkPPk......',
    '......kkPPPPPPPPkk.......',
    '..kkkwwkkkkkkkkkwwkkk....',
    '.kwWWWwwPPpPPpPwwWWWwk...',
    'kwWmWWwPPpPPPpPPwWWmWwk..',
    'kwWmWkwPPPpPPPPPwkWmWWk..',
    'kwWWk.kwPPPPPPPwk.kWWWk..',
    'kWWk..kwwPPPPPwwk..kWWWk.',
    'kmPPk.kOoOyOyoOOk..kPPPPk',
    'kPPPk.kOyykyykOOk..kPPPPk',
    '.kkk..kwWWwWWWwwk...kkkk.',
    '.....kwWWwwkwWWWwk.......',
    '....kwWWWwk.kwWWWwk......',
    '....kwWWwk...kwWWWk......',
    '....kwWWk.....kwWWk......',
    '...kPPPPk....kPPPPk......',
    '..kPPPPPk...kPPPPPk......',
    '..kkkkkkk...kkkkkkk......',
  ],
  [
    '.........kk.kk...........',
    '.......kkwkWkwkk.........',
    '......kwwWWWWWwwk........',
    '.....kwWWmWWWmWWwk.......',
    '.....kwWWWWWWWWWWwk......',
    '.....kwkkkkkkkkkkWwk.....',
    '...kpkkPqkPPPqkPPkWwk....',
    '...kPpkPkkPPPkkPPkWwk....',
    '....kkkPPPPkkPPPPkWk.....',
    '....kWkPPPPPPPPPPPkWk....',
    '....kWkPkqqqqqqqkPkk.....',
    '.....kkPPkkkkkkkPPk......',
    '......kkPPPPPPPPkk.......',
    '..kkkwwkkkkkkkkkwwkkk....',
    '.kwWWWwwPPpPPpPwwWWWwk...',
    'kwWmWWwPPpPPPpPPwWWmWwk..',
    'kwWmWkwPPPpPPPPPwkWmWWk..',
    'kwWWk.kwPPPPPPPwk.kWWWk..',
    'kWWk..kwwPPPPPwwk..kWWWk.',
    'kmPPk.kOoOyOyoOOk..kPPPPk',
    'kPPPk.kOyykyykOOk..kPPPPk',
    '.kkk..kwWWwWWWwwk...kkkk.',
    '.....kwWWwwkwWWWwk.......',
    '....kwWWWwk.kwWWWwk......',
    '....kwWWwk...kwWWWk......',
    '....kwWWk.....kwWWk......',
    '...kPPPPk.....kPPPPk.....',
    '..kPPPPPk.....kPPPPPk....',
    '..kkkkkkk.....kkkkkkk....',
  ],
  [
    '.........kk.kk...........',
    '.......kkwkWkwkk.........',
    '......kwwWWWWWwwk........',
    '.....kwWWmWWWmWWwk.......',
    '.....kwWWWWWWWWWWwk......',
    '.....kwkkkkkkkkkkWwk.....',
    '...kpkkPqkPPPqkPPkWwk....',
    '...kPpkPkkPPPkkPPkWwk....',
    '....kkkPPPPkkPPPPkWk.....',
    '....kWkPPPPPPPPPPPkWk....',
    '....kWkPkqqqqqqqkPkk.....',
    '.....kkPPkkkkkkkPPk......',
    '......kkPPPPPPPPkk.......',
    '..kkkwwkkkkkkkkkwwkkk....',
    '.kwWWWwwPPpPPpPwwWWWwk...',
    'kwWmWWwPPpPPPpPPwWWmWwk..',
    'kwWmWkwPPPpPPPPPwkWmWWk..',
    'kwWWk.kwPPPPPPPwk.kWWWk..',
    'kWWk..kwwPPPPPwwk..kWWWk.',
    'kmPPk.kOoOyOyoOOk..kPPPPk',
    'kPPPk.kOyykyykOOk..kPPPPk',
    '.kkk..kwWWwWWWwwk...kkkk.',
    '.....kwWWwwkwWWWwk.......',
    '....kwWWWwk.kwWWWwk......',
    '....kwWWwk...kwWWWk......',
    '...kwWWk......kwWWk......',
    '..kPPPPk.....kPPPPk......',
    '.kPPPPPk....kPPPPPk......',
    '.kkkkkkk....kkkkkkk......',
  ],
];
function tonSimioGrande(frame) { return grandeDe('toS' + frame, 25, 29, TON_SIMIO_GRANDE[frame]); }
// Seba (05-12): Hamsa, el mago explorador (Errantes) — pelo castaño revuelto, antiparras doradas con lentes celestes, bufanda celeste, chaqueta azul con ribetes dorados, camisa clara, correa y bolso marrón, botas con hebillas. 20×26; el guante, el brazo que dispara y la cola de la bufanda se dibujan aparte
const HAMSA_GRANDE = [   // Seba (05-12): al caminar solo se levanta un pie 1 px (antes las botas se corrían a los lados)
  [
    '......k.kk.kk.......',
    '....kkWkmWkWmk.k....',
    '..kkWmWWkoOokWkWk...',
    '.kWmWWmkoHHokWmWk...',
    '..kWWmWkkookkWWWk...',
    '.kWmWWWWPPkWWmWWk...',
    'kWWkWWWPPkkPPWWk....',
    '..kWkWPPPqOkPPk.....',
    '...kWkPPPPPPPk......',
    '....kHHkPPkqqk......',
    '..kHHHHHHkkk........',
    '.kHBBHHHHHHk........',
    'kHk.kbBBqqBBbk......',
    'kHkkbBOBqqBwBbk.....',
    '.kkbBBObqqwBBbkPk...',
    '..kbBBOBqwqBBbkPk...',
    '..kPkBOOyOOObkkk....',
    '..kkkbBwWWWWBbk.....',
    '...kbBkWwWWkWWWk....',
    '..kbBkWWWWkWmWmk....',
    '..kbk.kWWkWWWWWk....',
    '......kwWkWwk.......',
    '.....kPpPkPpPk......',
    '.....kwOwkwOwk......',
    '.....kWwmkWwmkk.....',
    '.....kkkkkkkkkk.....',
  ],
  [
    '......k.kk.kk.......',
    '....kkWkmWkWmk.k....',
    '..kkWmWWkoOokWkWk...',
    '.kWmWWmkoHHokWmWk...',
    '..kWWmWkkookkWWWk...',
    '.kWmWWWWPPkWWmWWk...',
    'kWWkWWWPPkkPPWWk....',
    '..kWkWPPPqOkPPk.....',
    '...kWkPPPPPPPk......',
    '....kHHkPPkqqk......',
    '..kHHHHHHkkk........',
    '.kHBBHHHHHHk........',
    'kHk.kbBBqqBBbk......',
    'kHkkbBOBqqBwBbk.....',
    '.kkbBBObqqwBBbkPk...',
    '..kbBBOBqwqBBbkPk...',
    '..kPkBOOyOOObkkk....',
    '..kkkbBwWWWWBbk.....',
    '...kbBkWwWWkWWWk....',
    '..kbBkWWWWkWmWmk....',
    '..kbk.kWWkWWWWWk....',
    '......kwWkWwk.......',
    '.....kwOwkPpPk......',
    '.....kWwmkwOwk......',
    '.....kkkkkWwmkk.....',
    '..........kkkkk.....',
  ],
  [
    '......k.kk.kk.......',
    '....kkWkmWkWmk.k....',
    '..kkWmWWkoOokWkWk...',
    '.kWmWWmkoHHokWmWk...',
    '..kWWmWkkookkWWWk...',
    '.kWmWWWWPPkWWmWWk...',
    'kWWkWWWPPkkPPWWk....',
    '..kWkWPPPqOkPPk.....',
    '...kWkPPPPPPPk......',
    '....kHHkPPkqqk......',
    '..kHHHHHHkkk........',
    '.kHBBHHHHHHk........',
    'kHk.kbBBqqBBbk......',
    'kHkkbBOBqqBwBbk.....',
    '.kkbBBObqqwBBbkPk...',
    '..kbBBOBqwqBBbkPk...',
    '..kPkBOOyOOObkkk....',
    '..kkkbBwWWWWBbk.....',
    '...kbBkWwWWkWWWk....',
    '..kbBkWWWWkWmWmk....',
    '..kbk.kWWkWWWWWk....',
    '......kwWkWwk.......',
    '.....kPpPkwOwk......',
    '.....kwOwkWwmkk.....',
    '.....kWwmkkkkkk.....',
    '.....kkkkk..........',
  ],
];

const HAMSA_MANO = [16, 15], HAMSA_HOMBRO = [13, 12], HAMSA_CUELLO = [3, 10], HAMSA_OJO = [10, 7];
function hamsaGrande(frame) { return grandeDe('hm' + frame, 20, 26, HAMSA_GRANDE[frame]); }
// Seba (04-12): Reuk, el espadachín errante (Errantes) — pelo negro revuelto, bufanda roja, kimono gris oscuro con mangas blancas rotas, vendas, sandalias. 20×26; la espada enorme y la cola de la bufanda se dibujan aparte
const REUK_GRANDE = [   // Seba (12-12): pañuelo claro (gris plata). Seba (10-12): pelo con mechones plateados para diferenciarlo de Ronin. Seba (06-12): al caminar solo se levanta un pie 1 px (antes los pies se corrían a los lados y el sprite parpadeaba)
  [
    '.......kk..k........',
    '.....kk4kkk4k.k.....',
    '....k4nn4nnnk4k.....',
    '...k4nnnnn4nnnk.....',
    '..k3nnnn3nnnnnnk....',
    '.k3nn3nnnnnPnn3k....',
    '..knnnnnnkkPnnk.....',
    '...knnnnnpqkPk......',
    '...knnnnppPmPk......',
    '....kn4kkpppk.......',
    '...k444444kk........',
    '..k434444444k.......',
    '.k44kq2142q444k.....',
    '.k4kqq121k12q44k....',
    '.k4kqP1121k21qkqk...',
    '.k4kPPk22O22kkPPk...',
    '..kkppkwOyOwk.kppk..',
    '...kqqk11211k..kk...',
    '....kk1n121n1k......',
    '.....kn1n21n1nk.....',
    '.....k1n1n1n1nk.....',
    '.....kn1nkn1n1k.....',
    '.....k1nk.kn1nk.....',
    '.....kqnk.kqnk......',
    '.....knnnk.knnnk....',
    '.....kkkkk.kkkkk....',
  ],
  [
    '.......kk..k........',
    '.....kk4kkk4k.k.....',
    '....k4nn4nnnk4k.....',
    '...k4nnnnn4nnnk.....',
    '..k3nnnn3nnnnnnk....',
    '.k3nn3nnnnnPnn3k....',
    '..knnnnnnkkPnnk.....',
    '...knnnnnpqkPk......',
    '...knnnnppPmPk......',
    '....kn4kkpppk.......',
    '...k444444kk........',
    '..k434444444k.......',
    '.k44kq2142q444k.....',
    '.k4kqq121k12q44k....',
    '.k4kqP1121k21qkqk...',
    '.k4kPPk22O22kkPPk...',
    '..kkppkwOyOwk.kppk..',
    '...kqqk11211k..kk...',
    '....kk1n121n1k......',
    '.....kn1n21n1nk.....',
    '.....k1n1n1n1nk.....',
    '.....kn1nkn1n1k.....',
    '.....kqnk.kn1nk.....',
    '.....knnnkkqnk......',
    '.....kkkkk.knnnk....',
    '...........kkkkk....',
  ],
  [
    '.......kk..k........',
    '.....kk4kkk4k.k.....',
    '....k4nn4nnnk4k.....',
    '...k4nnnnn4nnnk.....',
    '..k3nnnn3nnnnnnk....',
    '.k3nn3nnnnnPnn3k....',
    '..knnnnnnkkPnnk.....',
    '...knnnnnpqkPk......',
    '...knnnnppPmPk......',
    '....kn4kkpppk.......',
    '...k444444kk........',
    '..k434444444k.......',
    '.k44kq2142q444k.....',
    '.k4kqq121k12q44k....',
    '.k4kqP1121k21qkqk...',
    '.k4kPPk22O22kkPPk...',
    '..kkppkwOyOwk.kppk..',
    '...kqqk11211k..kk...',
    '....kk1n121n1k......',
    '.....kn1n21n1nk.....',
    '.....k1n1n1n1nk.....',
    '.....kn1nkn1n1k.....',
    '.....k1nk.kqnk......',
    '.....kqnk..knnnk....',
    '.....knnnk.kkkkk....',
    '.....kkkkk..........',
  ],
];

const REUK_MANO = [16, 16], REUK_OJO = [10, 7], REUK_CUELLO = [3, 10];
function reukGrande(frame) { return grandeDe('rk' + frame, 20, 26, REUK_GRANDE[frame]); }
function reukSilueta(frame) { return grandeDe('rkS' + frame, 20, 26, REUK_GRANDE[frame].map(r => r.replace(/[^.]/g, 'e'))); }   // Reuk (Seba r4): silueta roja para el aura de energía de la ulti
// Seba (03-12): Ikik, el rey rata (Renegados) — rata gris de perfil con hocico largo, dientes y ojo rojo; corona de oro, cuello de armiño, capa carmesí, túnica negra con cadena y medallón de oro. 22×26; el bastón y la cola se dibujan aparte
const IKIK_GRANDE = [
  [
    '..........y..y..y.....',
    '..........yOyOyOy.....',
    '.....kk...kOOeOOk.....',
    '....k3ek..kyyyyyk.....',
    '....k3eek2222222k.....',
    '....k3ek223kkk22kk....',
    '.....kk2222kek2222kk..',
    '......k22222333322233k',
    '......kk2223kqkqkqeek.',
    '....kqkqqPqqkkkkkk....',
    '..kRqPqkqPqqPqqPk.....',
    '.kRRkqqPknnOnnPqRk....',
    '.kRRRkPknnOyOnnkRRk...',
    'kRRrRRknOnnOnnOnkqPk..',
    'kRRrRRknnOnnnOnnk33k..',
    'kRRRrRknnnyyynnnkk....',
    'kRRRrRkOOOyeyOOOk.....',
    'kRRrRRknnnyyynnnk.....',
    'kRRRrRknnnnOnnnnk.....',
    'kRrRRRknnnnOnnnnk.....',
    'kqPqRRkknnnOnnnkk.....',
    '.kqPqPqkn2nkn2nk......',
    '..kkkkkkn2nkn2nk......',
    '........kn2kkn2k......',
    '.......k33kk33k.......',
    '.......kkkk.kkkk......',
  ],
  [
    '..........y..y..y.....',
    '..........yOyOyOy.....',
    '.....kk...kOOeOOk.....',
    '....k3ek..kyyyyyk.....',
    '....k3eek2222222k.....',
    '....k3ek223kkk22kk....',
    '.....kk2222kek2222kk..',
    '......k22222333322233k',
    '......kk2223kqkqkqeek.',
    '....kqkqqPqqkkkkkk....',
    '..kRqPqkqPqqPqqPk.....',
    '.kRRkqqPknnOnnPqRk....',
    '.kRRRkPknnOyOnnkRRk...',
    'kRRrRRknOnnOnnOnkqPk..',
    'kRRrRRknnOnnnOnnk33k..',
    'kRRRrRknnnyyynnnkk....',
    'kRRRrRkOOOyeyOOOk.....',
    'kRRrRRknnnyyynnnk.....',
    'kRRRrRknnnnOnnnnk.....',
    'kRrRRRknnnnOnnnnk.....',
    'kqPqRRkknnnOnnnkk.....',
    '..kkkkkkn2nkn2nk......',
    '.......kn2k..kn2k.....',
    '......k33k...k33k.....',
    '......kkkk...kkkk.....',
    '......................',
  ],
  [
    '..........y..y..y.....',
    '..........yOyOyOy.....',
    '.....kk...kOOeOOk.....',
    '....k3ek..kyyyyyk.....',
    '....k3eek2222222k.....',
    '....k3ek223kkk22kk....',
    '.....kk2222kek2222kk..',
    '......k22222333322233k',
    '......kk2223kqkqkqeek.',
    '....kqkqqPqqkkkkkk....',
    '..kRqPqkqPqqPqqPk.....',
    '.kRRkqqPknnOnnPqRk....',
    '.kRRRkPknnOyOnnkRRk...',
    'kRRrRRknOnnOnnOnkqPk..',
    'kRRrRRknnOnnnOnnk33k..',
    'kRRRrRknnnyyynnnkk....',
    'kRRRrRkOOOyeyOOOk.....',
    'kRRrRRknnnyyynnnk.....',
    'kRRRrRknnnnOnnnnk.....',
    'kRrRRRknnnnOnnnnk.....',
    'kqPqRRkknnnOnnnkk.....',
    '..kkkkkkn2nkn2nk......',
    '........kn2kn2k.......',
    '........kn2kn2k.......',
    '.......k33kk33k.......',
    '.......kkkkkkkk.......',
  ],
];
const IKIK_MANO = [18, 14], IKIK_OJO = [12, 6], IKIK_COLA = [2, 20];
function ikikGrande(frame) { return grandeDe('ik' + frame, 22, 26, IKIK_GRANDE[frame]); }
const RATA_IKIK = [   // Ikik: rata de la pasiva (8×5, 2 cuadros); la cola rosada se dibuja aparte
  ['.kk.....', 'k4ekkkk.', 'k3333332', '.k323k3e', '..k.k...'],
  ['.kk.....', 'k4ekkkk.', 'k3333332', '.k323k3e', '.k...k..'],
];
function rataIkik(frame) { return grandeDe('rataIk' + frame, 8, 5, RATA_IKIK[frame]); }   // Seba (06-12): clave propia (antes 'rk', la misma de Reuk: las ratas se veían como Reuk)
// Seba (03-12): Arkion (Renegados) — r5: guerrero semidesnudo de piel bronceada (pecho, brazos y mandíbula), medallón con gema roja; r2: general de guerra infernal: cuernos curvos con puntas ardientes, yelmo con visor en T y cresta de fuego, hombreras con púas, núcleo de magma en el pecho; la capa roja se dibuja aparte (ondea)
const ARKION_GRANDE = [
  [
    '...y.................y...',
    '...Rk...............kR...',
    '...nRk.............kRn...',
    '....nRk.....k.....kRn....',
    '.....nRk...kfk...kRn.....',
    '......knRkkkRkkkRnk......',
    '........knoOyOonk........',
    '........kn2nnn2nk........',
    '..k.....kfeekeefk.....k..',
    '.kyk....knmpppmnk....kyk.',
    '.k2k....kkmpmpmkk....k2k.',
    'k21nkkkkRkmpppmkRkkkkn12k',
    'k2211nkRmpPpmpPpmRkn1122k',
    'k2111nnkmpPPmPPpmknn1112k',
    'kn11nRkkmppmmmppmkkRn11nk',
    'kyOOoOk.kmpmOmpmk.kOoOOyk',
    '.kkkkk.kkpPmomPpkk.kkkkk.',
    '......kmpPmOeOmPpmk......',
    '......kmpmpmOmpmpmk......',
    '......kmmpmpmpmpmmk......',
    '......koOoOqqqOoOok......',
    '.......kn1nkqkn1nk.......',
    '.......knnRRqRRnnk.......',
    '.......kn1kRRRk1nk.......',
    '.......kn2nk...kn2nk.....',
    '.......kyonk...knoyk.....',
    '.......k21k.....k12k.....',
    '.......kn1k.....k1nk.....',
    '......kn2nk.....kn2nk....',
    '......kkkkk.....kkkkk....',
  ],
  [
    '...y.................y...',
    '...Rk...............kR...',
    '...nRk.............kRn...',
    '....nRk.....k.....kRn....',
    '.....nRk...kfk...kRn.....',
    '......knRkkkRkkkRnk......',
    '........knoOyOonk........',
    '........kn2nnn2nk........',
    '..k.....kfeekeefk.....k..',
    '.kyk....knmpppmnk....kyk.',
    '.k2k....kkmpmpmkk....k2k.',
    'k21nkkkkRkmpppmkRkkkkn12k',
    'k2211nkRmpPpmpPpmRkn1122k',
    'k2111nnkmpPPmPPpmknn1112k',
    'kn11nRkkmppmmmppmkkRn11nk',
    'kyOOoOk.kmpmOmpmk.kOoOOyk',
    '.kkkkk.kkpPmomPpkk.kkkkk.',
    '......kmpPmOeOmPpmk......',
    '......kmpmpmOmpmpmk......',
    '......kmmpmpmpmpmmk......',
    '......koOoOqqqOoOok......',
    '.......kn1nkqkn1nk.......',
    '.......knnRRqRRnnk.......',
    '.......kn1kRRRk1nk.......',
    '.......kyonk...kn2nk.....',
    '.......k21k....knoyk.....',
    '.......kn1k.....k12k.....',
    '......kn2nk.....k1nk.....',
    '......kkkkk.....kn2nk....',
    '................kkkkk....',
  ],
  [
    '...y.................y...',
    '...Rk...............kR...',
    '...nRk.............kRn...',
    '....nRk.....k.....kRn....',
    '.....nRk...kfk...kRn.....',
    '......knRkkkRkkkRnk......',
    '........knoOyOonk........',
    '........kn2nnn2nk........',
    '..k.....kfeekeefk.....k..',
    '.kyk....knmpppmnk....kyk.',
    '.k2k....kkmpmpmkk....k2k.',
    'k21nkkkkRkmpppmkRkkkkn12k',
    'k2211nkRmpPpmpPpmRkn1122k',
    'k2111nnkmpPPmPPpmknn1112k',
    'kn11nRkkmppmmmppmkkRn11nk',
    'kyOOoOk.kmpmOmpmk.kOoOOyk',
    '.kkkkk.kkpPmomPpkk.kkkkk.',
    '......kmpPmOeOmPpmk......',
    '......kmpmpmOmpmpmk......',
    '......kmmpmpmpmpmmk......',
    '......koOoOqqqOoOok......',
    '.......kn1nkqkn1nk.......',
    '.......knnRRqRRnnk.......',
    '.......kn1kRRRk1nk.......',
    '.......kn2nk...knoyk.....',
    '.......kyonk....k12k.....',
    '.......k21k.....k1nk.....',
    '.......kn1k.....kn2nk....',
    '......kn2nk.....kkkkk....',
    '......kkkkk..............',
  ],
];
const ARKION_BRAZO = ['.kmpk.', '.kpPk.', '.kmpk.', '.kOyk.', 'kn2nnk', 'kyny2k', '.kkkk.'];   // Seba r3: brazo aparte (se balancea al caminar; el que golpea se dibuja estirado). r5: brazo de piel con guantelete
function arkionBrazo() { return grandeDe('akBrazo', 6, 7, ARKION_BRAZO); }
const ARKION_OJOS = [[10, 8], [14, 8]], ARKION_GEMA = [12, 17];   // Seba (03-12 r2): general de guerra infernal 25×30
function arkionGrande(frame) { return grandeDe('ak' + frame, 25, 30, ARKION_GRANDE[frame]); }
function pippinGrande(frame) { return grandeDe('pp' + frame, 17, 23, PIPPIN_GRANDE[frame]); }
function elizaGrande(frame) { return grandeDe('el' + frame, 17, 23, ELIZA_GRANDE[frame]); }
// Seba (27-11): Hazak (Renegados) — torso descubierto con tatuajes rojos (se iluminan en el render), bufanda roja, pelo negro en punta, ojos rojos, pantalón café oscuro con vendas; las cimitarras van aparte
const HAZAK_GRANDE = [
  [
    '......k..k.k.....',
    '.....knk.knk.k...',
    '....knnkknnknnk..',
    '...knnnnnnnnnnnk.',
    '..knnknnnnnknnk..',
    '...knnnnnnnnnnk..',
    '....knpnnpnnpnk..',
    '....kpkkppkkpk...',
    '....kpeRppeRpk...',
    '....kppppmpppk...',
    '.....kmpppppmk...',
    '...kRRRrmmrRRRk..',
    '..kRRRRRRRRRRRRk.',
    'kpPkpPpRRRpPpkPpk',
    'kpRkpeRpPpReRkRpk',
    'kRpkpRpppppRpkpRk',
    'kpekmpRpRpRpmkepk',
    'kWWkkmpppppmkkWWk',
    'kWWk.kwOwOwk.kWWk',
    'kppk.kwwRwwk.kppk',
    '.kk.kwwwRwwwk.kk.',
    '....kwwwkRwwwk...',
    '....kwnwkkwnwk...',
    '....kWwWk.kWwWk..',
    '...kwwwwk.kwwwwk.',
  ],
  [
    '......k..k.k.....',
    '.....knk.knk.k...',
    '....knnkknnknnk..',
    '...knnnnnnnnnnnk.',
    '..knnknnnnnknnk..',
    '...knnnnnnnnnnk..',
    '....knpnnpnnpnk..',
    '....kpkkppkkpk...',
    '....kpeRppeRpk...',
    '....kppppmpppk...',
    '.....kmpppppmk...',
    '...kRRRrmmrRRRk..',
    '..kRRRRRRRRRRRRk.',
    'kpPkpPpRRRpPpkPpk',
    'kpRkpeRpPpReRkRpk',
    'kRpkpRpppppRpkpRk',
    'kpekmpRpRpRpmkepk',
    'kWWkkmpppppmkkWWk',
    'kWWk.kwOwOwk.kWWk',
    'kppk.kwwRwwk.kppk',
    '.kk.kwwwRwwwk.kk.',
    '....kwnwkRwwwk...',
    '....kWwWkkwnwk...',
    '...kwwwwk.kWwWk..',
    '..........kwwwwk.',
  ],
  [
    '......k..k.k.....',
    '.....knk.knk.k...',
    '....knnkknnknnk..',
    '...knnnnnnnnnnnk.',
    '..knnknnnnnknnk..',
    '...knnnnnnnnnnk..',
    '....knpnnpnnpnk..',
    '....kpkkppkkpk...',
    '....kpeRppeRpk...',
    '....kppppmpppk...',
    '.....kmpppppmk...',
    '...kRRRrmmrRRRk..',
    '..kRRRRRRRRRRRRk.',
    'kpPkpPpRRRpPpkPpk',
    'kpRkpeRpPpReRkRpk',
    'kRpkpRpppppRpkpRk',
    'kpekmpRpRpRpmkepk',
    'kWWkkmpppppmkkWWk',
    'kWWk.kwOwOwk.kWWk',
    'kppk.kwwRwwk.kppk',
    '.kk.kwwwRwwwk.kk.',
    '....kwwwkkwnwk...',
    '....kwnwk.kWwWk..',
    '....kWwWk.kwwwwk.',
    '...kwwwwk........',
  ],
];
const HAZAK_TATU = [[1, 15], [2, 14], [2, 16], [5, 14], [5, 15], [6, 14], [6, 16], [7, 13], [8, 13], [8, 16], [9, 13], [10, 14], [10, 16], [11, 14], [11, 15], [12, 14], [14, 14], [14, 16], [15, 15]], HAZAK_OJOS = [[6, 8], [10, 8]];
function hazakGrande(frame) { return grandeDe('hz' + frame, 17, 25, HAZAK_GRANDE[frame]); }
// Seba (28-11): Kazaro, hermano de Hazak — mismo cuerpo de guerrero de las dunas, pero con su paleta: pelo largo castaño que cae por los costados,
// piel pálida grisácea, bufanda, vendas y tatuajes azules (se iluminan en el render), ojos azules; la lanza va aparte (la de siempre)
const KAZARO_GRANDE = HAZAK_GRANDE.map(fr => fr.map((row, y) => {
  const r = row.split('');
  for (let x = 0; x < r.length; x++) {
    const c = r[x];
    if (y <= 6 && c === 'n') r[x] = (x + y) % 4 === 0 ? 'm' : 'W';           // pelo castaño con brillo
    else if (y >= 6 && y <= 19 && c === 'p') r[x] = '3';                        // piel pálida
    else if (y >= 6 && y <= 19 && c === 'P') r[x] = '4';
    else if (y >= 6 && y <= 19 && c === 'm') r[x] = '2';                        // sombra de la piel
    else if (y >= 6 && c === 'e') r[x] = 'c';                                   // ojos y tatuajes azules
    else if (y >= 6 && c === 'R') r[x] = 'B';                                   // bufanda, tatuajes y vendas azules
    else if (y >= 6 && c === 'r') r[x] = 'b';
  }
  if (y >= 6 && y <= 10) {   // mechones largos a ambos lados de la cara
    const i0 = r.indexOf('k'), i1 = r.lastIndexOf('k');
    for (let x = 3; x < i0; x++) r[x] = 'W'; if (i0 > 3) r[2] = 'k';
    for (let x = i1 + 1; x <= 14 && x < r.length; x++) r[x] = 'W'; if (i1 < 14 && r.length > 15) r[15] = 'k';
  }
  return r.join('');
}));
const KAZARO_TATU = HAZAK_TATU, KAZARO_OJOS = HAZAK_OJOS;
function kazaroGrande(frame) { return grandeDe('kz' + frame, 17, 25, KAZARO_GRANDE[frame]); }
// Seba (05-12): rework visual de Karilthal — viejo invocador mitad cadáver (mitad anciano de barba gris, mitad calavera con costillas a la vista),
// capucha y túnica negras rasgadas con runas y fuego verde espectral; báculo de hueso con calavera (se dibuja aparte). 21×26: 5% más grande que el modelo de antes.
const KARILTHAL_GRANDE = [
  [
    '.........kkkk........',
    '.......kknnnnkk......',
    '......knnnnnnnnk.....',
    '.....knnnn1nnnnnk....',
    '.....knnn1kkkkknnk...',
    '....knnn1k23qPqkknk..',
    '....knnn1k3kqkkqknk..',
    '....knnn1k32qPqqk1k..',
    '....knnnk43qkqkqk1k..',
    '...kjnnnk434kqkqknjk.',
    '..kqqkjnk3434kkkjkqqk',
    '.kqPqqkjk4343kjkqqPqk',
    '.kPkqkkk.k43kk.kkqkPk',
    '.k1nk.knnk4knnk.knnqk',
    '.knnk.knnnkqqqqkkqqqk',
    '.knnk.knjnkkkkkk.kqk.',
    '.kqk..knnJkqqqqk.....',
    '.kk...knnjkkkkkk.....',
    '......knnnnkqqnk.....',
    '.....knnnnnnnnnnk....',
    '.....knjnnnnnnjnk....',
    '....knnnJnnnnnJnnk...',
    '....knnnnnnnnnnnnk...',
    '...kn1nn1nnn1nnn1nk..',
    '...k1k1kk1nk1kk1k1k..',
    '....k.k..kk.k..k.k...',
  ],
  [
    '.........kkkk........',
    '.......kknnnnkk......',
    '......knnnnnnnnk.....',
    '.....knnnn1nnnnnk....',
    '.....knnn1kkkkknnk...',
    '....knnn1k23qPqkknk..',
    '....knnn1k3kqkkqknk..',
    '....knnn1k32qPqqk1k..',
    '....knnnk43qkqkqk1k..',
    '...kjnnnk434kqkqknjk.',
    '..kqqkjnk3434kkkjkqqk',
    '.kqPqqkjk4343kjkqqPqk',
    '.kPkqkkk.k43kk.kkqkPk',
    '.k1nk.knnk4knnk.knnqk',
    '.knnk.knnnkqqqqkkqqqk',
    '.knnk.knjnkkkkkk.kqk.',
    '.kqk..knnJkqqqqk.....',
    '.kk...knnjkkkkkk.....',
    '......knnnnkqqnk.....',
    '.....knnnnnnnnnnk....',
    '.....knjnnnnnnjnk....',
    '....knnnJnnnnnJnnk...',
    '....knnnnnnnnnnnnk...',
    '....kn1nn1nnn1nnn1nk.',
    '....k1k1kk1nk1kk1k1k.',
    '.....k.k..kk.k..k.k..',
  ],
  [
    '.........kkkk........',
    '.......kknnnnkk......',
    '......knnnnnnnnk.....',
    '.....knnnn1nnnnnk....',
    '.....knnn1kkkkknnk...',
    '....knnn1k23qPqkknk..',
    '....knnn1k3kqkkqknk..',
    '....knnn1k32qPqqk1k..',
    '....knnnk43qkqkqk1k..',
    '...kjnnnk434kqkqknjk.',
    '..kqqkjnk3434kkkjkqqk',
    '.kqPqqkjk4343kjkqqPqk',
    '.kPkqkkk.k43kk.kkqkPk',
    '.k1nk.knnk4knnk.knnqk',
    '.knnk.knnnkqqqqkkqqqk',
    '.knnk.knjnkkkkkk.kqk.',
    '.kqk..knnJkqqqqk.....',
    '.kk...knnjkkkkkk.....',
    '......knnnnkqqnk.....',
    '.....knnnnnnnnnnk....',
    '.....knjnnnnnnjnk....',
    '....knnnJnnnnnJnnk...',
    '....knnnnnnnnnnnnk...',
    '..kn1nn1nnn1nnn1nk...',
    '..k1k1kk1nk1kk1k1k...',
    '...k.k..kk.k..k.k....',
  ],
];
const GOLEM_VERDE = [[12,11],[13,11],[11,12],[12,12],[13,12],[14,12],[12,13],[13,13],[2,15],[22,15],[3,16],[23,16],[11,18],[15,18],[10,22],[16,22]], GOLEM_OJOS = [[10, 3], [11, 3], [14, 3], [15, 3]];
const KARILTHAL_OJOS = [[13, 6], [14, 6]], KARILTHAL_OJO_VIEJO = [11, 6], KARILTHAL_RUNAS = [[4,9],[18,9],[6,10],[16,10],[7,11],[14,11],[8,15],[9,16],[9,17],[7,20],[14,20],[8,21],[14,21]];
function karilthalGrande(frame) { return grandeDe('kar' + frame, 21, 26, KARILTHAL_GRANDE[frame]); }
Object.assign(CAPAS, { cuerpoKarilthal: L(Object.fromEntries(KARILTHAL_GRANDE[0].slice(1, 23).map((r, i) => [i, r.slice(1)]))) });   // retrato con el modelo nuevo
Object.assign(APARIENCIA.nigromante, { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoKarilthal'], ['cuerpoKarilthal']], cabeza: [[], []] });
// Cimitarra de Hazak (Seba 27-11 r2: inspirada en la de Kiro): hoja de acero curva con el filo encendido en rojo, guarda de oro y empuñadura oscura; agarre en (1,3)
// Rotada fina (48 pasos), normal o doble; «da vuelta» la refleja para que la curva mire hacia afuera en las dos manos y en los dos sentidos
const CIMITARRA_HAZAK = [
  '...............q',
  '.............eq3',
  '...y.......ee32.',
  'wwwOyeeeeee3332.',
  '...y.3333332....',
  '.....2222.......',
];
const cacheCimitarraHazak = new Map();
function cimitarraHazakRot(a, s = 1, daVuelta = false) {
  const N = 48, idx = ((Math.round(a / (TAU / N)) % N) + N) % N, key = idx + '_' + s + (daVuelta ? 'v' : '');
  if (cacheCimitarraHazak.has(key)) return cacheCimitarraHazak.get(key);
  const W = CIMITARRA_HAZAK[0].length, HA = CIMITARRA_HAZAK.length, gx = 1 * s + (s - 1) / 2, gy0 = 3 * s + (s - 1) / 2, gy = daVuelta ? HA * s - 1 - gy0 : gy0, S = 35 * s, C = (S - 1) / 2;
  const src0 = matrizVacia(W, HA); pintar(src0, daVuelta ? [...CIMITARRA_HAZAK].reverse() : CIMITARRA_HAZAK);
  const src = matrizVacia(W * s, HA * s); for (let y = 0; y < HA * s; y++) for (let x = 0; x < W * s; x++) src[y][x] = src0[Math.floor(y / s)][Math.floor(x / s)];
  const dst = matrizVacia(S, S), b = idx / N * TAU, ca = Math.cos(b), sa = Math.sin(b);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x - C, dy = y - C, sx = Math.round(dx * ca + dy * sa + gx - 0.01), sy = Math.round(-dx * sa + dy * ca + gy - 0.01);
    if (sx >= 0 && sx < W * s && sy >= 0 && sy < HA * s && src[sy][sx]) dst[y][x] = src[sy][sx];
  }
  const c = aCanvas(contornear(dst)); cacheCimitarraHazak.set(key, c); return c;
}

// Seba (26-11): Om (Aliados) — guardián de piedra de la pirámide: penacho de plumas turquesa, máscara y collar de oro con turquesas, taparrabo rojo, martillo de oro con gemas apoyado en el piso
// Seba (26-11 tarde): rediseño — piedra gris clara con detalles negros, cabeza grande y cuadrada, boca recta negra, ojos dorados, musgo, martillo con el mazo arriba
// Seba (26-11 r3): cabeza más chica, piedra con partes más oscuras para contraste, más musgo; el martillo va aparte (martilloOm) y se anima
// Seba (26-11 r4): más estatua (piedra tallada, grietas, desportillados, taparrabo pintado en la piedra) y penacho de plumas en abanico que se distingue
// Seba (26-11 r5): 10% más grande manteniendo proporciones (25×38) y lo verde del penacho pasa a dorado
const OM_GRANDE = [
  [
    '...........y.y...........',
    '...........H.H...........',
    '.......yy..H.H..yy.......',
    '.......OOO.H.H.OOO.......',
    '...yy..OOO.H.H.OOO..yy...',
    '..yyHHH.OOkH.HkOO.HHHyy..',
    '...HHHHkOOkH.HkOOkHHHH...',
    '.yOkHHHHkOkH.HkOkHHHHkOy.',
    'yyOOkkkHkOkH.HkOkHkkkOOyy',
    '........kyOyOyOyk........',
    '........k3g3333gk........',
    '........k2yy3yy2k........',
    '........k1332433k........',
    '........k4kkkkk3k........',
    '........k23g3332k........',
    '........k23g3332k........',
    '.........k23332k.........',
    '...kkkkkk3OyOyOyO2kkkkk..',
    '..kGgGG3k4333433k4GGg3k..',
    '.k432kk3k4gk43333k33kG33k',
    'k4g33kkk4334H3133kkk4333k',
    'k3k43kk42k1331kG3k443k1kk',
    'k3k43kk42k1331kG3k443k1kk',
    'k4kk4kk433k1k4433kkk4k4k.',
    'k3k.k44k4333343k1k..k3gk.',
    'kg3k.kkk4kkkkk4kk...k43k.',
    'k4Gk.kk3krrrrrk3k...kk4k.',
    '.kk..kkk43kryrk43kkk.kkk.',
    '.....kk4G43krk43g3kk.....',
    '.....kk3Gl3krk4lG3kk.....',
    '.....kk4333k.k4333kk.....',
    '.....kkgk43k.k4k33kk.....',
    '.....kk4132k.k3gGk33k....',
    '.....kk4312k.k3333kk.....',
    '.....kk4312k.k3333kk.....',
    '....k333l33k.k431322k....',
    '....k334332k.k333122k....',
    '....kkkkkkkk.kkkkkkkk....',
  ],
  [
    '...........y.y...........',
    '...........H.H...........',
    '.......yy..H.H..yy.......',
    '.......OOO.H.H.OOO.......',
    '...yy..OOO.H.H.OOO..yy...',
    '..yyHHH.OOkH.HkOO.HHHyy..',
    '...HHHHkOOkH.HkOOkHHHH...',
    '.yOkHHHHkOkH.HkOkHHHHkOy.',
    'yyOOkkkHkOkH.HkOkHkkkOOyy',
    '........kyOyOyOyk........',
    '........k3g3333gk........',
    '........k2yy3yy2k........',
    '........k1332433k........',
    '........k4kkkkk3k........',
    '........k23g3332k........',
    '........k23g3332k........',
    '.........k23332k.........',
    '...kkkkkk3OyOyOyO2kkkkk..',
    '..kGgGG3k4333433k4GGg3k..',
    '.k432kk3k4gk43333k33kG33k',
    'k4g33kkk4334H3133kkk4333k',
    'k3k43kk42k1331kG3k443k1kk',
    'k3k43kk42k1331kG3k443k1kk',
    'k4kk4kk433k1k4433kkk4k4k.',
    'k3k.k44k4333343k1k..k3gk.',
    'kg3k.kkk4kkkkk4kk...k43k.',
    'k4Gk.kk3krrrrrk3k...kk4k.',
    '.kk..kkk43kryrk43kkk.kkk.',
    '.....kk4G43krk43g3kk.....',
    '.....kk3Gl3krk4lG3kk.....',
    '.....kkgk43k.k4333kk.....',
    '.....kk4132k.k4k33kk.....',
    '.....kk4312k.k3gGk33k....',
    '.....kk4312k.k3333kk.....',
    '....k333l33k.k3333kk.....',
    '....k334332k.k431322k....',
    '....kkkkkkkk.k333122k....',
    '.............kkkkkkkk....',
  ],
  [
    '...........y.y...........',
    '...........H.H...........',
    '.......yy..H.H..yy.......',
    '.......OOO.H.H.OOO.......',
    '...yy..OOO.H.H.OOO..yy...',
    '..yyHHH.OOkH.HkOO.HHHyy..',
    '...HHHHkOOkH.HkOOkHHHH...',
    '.yOkHHHHkOkH.HkOkHHHHkOy.',
    'yyOOkkkHkOkH.HkOkHkkkOOyy',
    '........kyOyOyOyk........',
    '........k3g3333gk........',
    '........k2yy3yy2k........',
    '........k1332433k........',
    '........k4kkkkk3k........',
    '........k23g3332k........',
    '........k23g3332k........',
    '.........k23332k.........',
    '...kkkkkk3OyOyOyO2kkkkk..',
    '..kGgGG3k4333433k4GGg3k..',
    '.k432kk3k4gk43333k33kG33k',
    'k4g33kkk4334H3133kkk4333k',
    'k3k43kk42k1331kG3k443k1kk',
    'k3k43kk42k1331kG3k443k1kk',
    'k4kk4kk433k1k4433kkk4k4k.',
    'k3k.k44k4333343k1k..k3gk.',
    'kg3k.kkk4kkkkk4kk...k43k.',
    'k4Gk.kk3krrrrrk3k...kk4k.',
    '.kk..kkk43kryrk43kkk.kkk.',
    '.....kk4G43krk43g3kk.....',
    '.....kk3Gl3krk4lG3kk.....',
    '.....kk4333k.k4k33kk.....',
    '.....kkgk43k.k3gGk33k....',
    '.....kk4132k.k3333kk.....',
    '.....kk4312k.k3333kk.....',
    '.....kk4312k.k431322k....',
    '....k333l33k.k333122k....',
    '....k334332k.kkkkkkkk....',
    '....kkkkkkkk.............',
  ],
];
const TOTEM_OM = [
  '......kkkkkkkkkkkkkk......',
  '.....k44444444444444k.....',
  '.....k4yOyOyOyOyOyOy4k....',
  '....kk44kk444444kk44kk....',
  '...k4444k4kkkkkk4k4444k...',
  '...k43344k4HqHH4k44334k...',
  '...kyOyOyOyOyOyOyOyOyOk...',
  '..kk44444444444444444kkk..',
  '..k443k44k44kk44k44k3444k.',
  '..k4434kk4kk44kk4kk43444k.',
  '..k44444444GG44444444444k.',
  '.kkyOyOyOyOyOyOyOyOyOyOykk',
  '.k3333333333333333333333k.',
  '.k3G33333333333333333G33k.',
  '.kkkkkkkkkkkkkkkkkkkkkkkk.',
  '..........................',
];
const CARA_OM = [
  '.kyk.y.kyk.',
  'kyOykykyOyk',
  'kOk44444kOk',
  'ky4k4y4k4yk',
  'kO4444444Ok',
  'ky44kkk44yk',
  'kOkfffffkOk',
  '.kkeyyyekk.',
  '..kkkkkkk..',
];
const BLOQUE_OM = [
  '.kkkkkkkkkkkk.',
  'kgG4444444gG4k',
  'k444444444444k',
  'kyOyOyOyOyOyOk',
  'kOkkOkkOkkOkkk',
  'k444444444444k',
  'k44kkkkkkkk44k',
  'k44k4yk4yk4k4k',
  'k44k444444k44k',
  'k44k4kkkk4k44k',
  'k44kkkkkkkk44k',
  'k444444HH4444k',
  'k343334443334k',
  'k333k33333k33k',
  'k3333333333g3k',
  'kkkkkkkkkkkkkk',
];
const OM_GEMAS = [[12, 20], [12, 27]], OM_OJOS = [[10, 11], [11, 11], [13, 11], [14, 11]];
function omGrande(frame) { return grandeDe('om' + frame, 25, 38, OM_GRANDE[frame]); }
// Om (Seba 26-11 r3): martillo de piedra y oro con turquesa, mazo grande; agarre en (2,6); rotado fino (64 pasos) solo para Om
const MARTILLO_OM = [
  '.............kkkkkkkkk',
  '.............kyOyOyOyk',
  '.............k4g4G43gk',
  '.............k443g432k',
  '.............k43kkk42k',
  '.kk......kk..k4kFHk32k',
  'kOWWWWWWWOWWWk3kHyHk2k',
  'kowwwwwwwowwwk3kFHFk2k',
  '.kk......kk..k43kkk32k',
  '.............k34g4422k',
  '.............kG43g42gk',
  '.............k4g43Gl2k',
  '.............kyOyOyOyk',
  '.............kkkkkkkkk',
];
const cacheMartilloOm = new Map();
function martilloOmRot(a) {
  const N = 64, idx = ((Math.round(a / (TAU / N)) % N) + N) % N;
  if (cacheMartilloOm.has(idx)) return cacheMartilloOm.get(idx);
  const W = MARTILLO_OM[0].length, HA = MARTILLO_OM.length, gx = 2, gy = 6.5, S = 45, C = 22;
  const src = matrizVacia(W, HA); pintar(src, MARTILLO_OM);
  const dst = matrizVacia(S, S), b = idx / N * TAU, ca = Math.cos(b), sa = Math.sin(b);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x - C, dy = y - C, sx = Math.round(dx * ca + dy * sa + gx - 0.01), sy = Math.round(-dx * sa + dy * ca + gy - 0.01);
    if (sx >= 0 && sx < W && sy >= 0 && sy < HA && src[sy][sx]) dst[y][x] = src[sy][sx];
  }
  const c = aCanvas(contornear(dst)); cacheMartilloOm.set(idx, c); return c;
}
// Om (Seba 26-11 r4): el tótem es UNA roca tallada que gira (montada en dos maderas); las caras están talladas en la misma roca
const ROCA_TOTEM_OM = [
  '......lGGlGGlGGlGG......',
  '....GlGGlGGlGGlGGlGG....',
  '...GgGGGgGGGgGGGgGGGg...',
  '..g3gg3gg3gg3gg3gg3gg3..',
  '..4g4233g323232g2221g1..',
  '.43g43333g33331g2222111.',
  '444443333333331g22221g11',
  '.4g44233333332222122111.',
  '444433333333332222121111',
  '.4443333333332122211111.',
  '344433333333332222121111',
  '.4444333333333222222111.',
  '344443333333332222221111',
  '444433333333332222221111',
  '.4444333333333222222111.',
  '444333233333332222221111',
  '.4444333333333222222111.',
  '.3444333333333222222111.',
  '434423332333331222221111',
  '.1111111111111111111111.',
  '..11111111111111111111..',
];
const CARA_ROCA_OM = [
  '..1111111..',
  '.134444431.',
  '13yy141yy31',
  '13441114431',
  '13444144431',
  '13111111131',
  '131ffeff131',
  '13111111131',
  '.134434431.',
  '..1111111..',
];
function rocaTotemOmSpr() { return grandeDe('omRT', 24, 21, ROCA_TOTEM_OM); }
const cacheCaraRocaOm = {};
function caraRocaOmSpr() { if (!cacheCaraRocaOm.c) { const m = matrizVacia(11, 10); pintar(m, CARA_ROCA_OM); cacheCaraRocaOm.c = aCanvas(m); } return cacheCaraRocaOm.c; }
function totemOmSpr() { return grandeDe('omT', 26, 16, TOTEM_OM); }
function caraOmSpr() { return grandeDe('omC', 11, 9, CARA_OM); }
function bloqueOmSpr() { return grandeDe('omB', 14, 16, BLOQUE_OM); }
Object.assign(CAPAS, { cuerpoOm: L(Object.fromEntries(OM_GRANDE[0].slice(7, 29).map((r, i) => [i, r.slice(2, 22)]))) });
Object.assign(APARIENCIA, { om: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoOm'], ['cuerpoOm']], cabeza: [[], []] } });
Object.assign(GLIFOS, {
  sacrificioOm: ['...rr....', '..rRRr...', '.rRRRRr..', '.rRRRRr..', '..rRRr...', '...rr..y.', '......yqy', '.......y.', '.........'],
  totemOm:      ['...y.y...', '..kOOOk..', '.k2y2y2k.', '.kfk2kfk.', '.k22222k.', '.k2fkf2k.', '.k22222k.', '.kkkkkkk.', '.........'],
  murallaOm:    ['k3k...k3k', 'k2k...k2k', 'k3k.f.k3k', 'k2k...k2k', 'k3k.f.k3k', 'k2k...k2k', 'k3kkkkk3k', 'k2222222k', 'kkkkkkkkk'],
  guardianOm:   ['...yyy...', '..yOHOy..', '.k22222k.', '.k2kyk2k.', '.k22222k.', '..k222k..', '...k2k...', '....k....', '.........'],
});
Object.assign(FONDOS, { om: ['2', 'y'] });
Object.assign(CAPAS, { cuerpoLire: L(Object.fromEntries(LIRE_GRANDE[0].slice(0, 22).map((r, i) => [i, '.' + r + '..']))) });   // Seba (09-12): rework visual de Lire
Object.assign(APARIENCIA, { lire: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoLire'], ['cuerpoLire']], cabeza: [[], []] } });
Object.assign(CAPAS, { cuerpoTakichi: L(Object.fromEntries(TAKICHI_GRANDE[0].slice(0, 22).map((r, i) => [i, '.' + r + '..']))) });   // Seba (09-12): rework visual
Object.assign(APARIENCIA, { takichi: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoTakichi'], ['cuerpoTakichi']], cabeza: [[], []] } });
Object.assign(CAPAS, { cuerpoAzka: L(Object.fromEntries(AZKA_GRANDE[0].slice(0, 22).map((r, i) => [i, '.' + r + '..']))) });
Object.assign(APARIENCIA, { azka: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoAzka'], ['cuerpoAzka']], cabeza: [[], []] } });
Object.assign(CAPAS, { cuerpoJuice: L(Object.fromEntries(JUICE_GRANDE[0].slice(0, 22).map((r, i) => [i, r + '..']))) });
Object.assign(APARIENCIA, { juice: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoJuice'], ['cuerpoJuice']], cabeza: [[], []] } });
Object.assign(CAPAS, { cuerpoZeek: L(Object.fromEntries(ZEEK_GRANDE[0].slice(0, 22).map((r, i) => [i, r + '...']))) });
Object.assign(APARIENCIA, { zeek: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoZeek'], ['cuerpoZeek']], cabeza: [[], []] } });
Object.assign(CAPAS, { cuerpoNymora: L(Object.fromEntries(NYMORA_GRANDE[0].slice(3, 23).map((r, i) => [i, r.slice(4, 23)]))) });
Object.assign(APARIENCIA, { nymora: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoNymora'], ['cuerpoNymora']], cabeza: [[], []] } });
Object.assign(CAPAS, { cuerpoMiller: L(Object.fromEntries(MILLER_GRANDE[0].slice(2, 24).map((r, i) => [i, r.slice(0, 19)]))) });
Object.assign(APARIENCIA, { miller: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoMiller'], ['cuerpoMiller']], cabeza: [[], []] } });
Object.assign(CAPAS, { cuerpoTon: L(Object.fromEntries(TON_GRANDE[0].slice(4, 26).map((r, i) => [i, r.slice(2, 21)]))) });
Object.assign(CAPAS, { cuerpoTonSimio: L(Object.fromEntries(TON_SIMIO_GRANDE[0].slice(4, 26).map((r, i) => [i, r.slice(2, 21)]))) });
Object.assign(APARIENCIA, { ton_simio: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoTonSimio'], ['cuerpoTonSimio']], cabeza: [[], []] } });   // Seba (07-12): skin Simio
Object.assign(APARIENCIA, { ton: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoTon'], ['cuerpoTon']], cabeza: [[], []] } });
Object.assign(CAPAS, { cuerpoArkion: L(Object.fromEntries(ARKION_GRANDE[0].map((r, y) => { const b = ARKION_BRAZO[y - 17]; if (!b) return r; const a = r.split(''); for (let x = 0; x < 6; x++) if (b[x] !== '.') { a[x] = b[x]; a[24 - x] = b[x]; } return a.join(''); }).slice(6, 28).map((r, i) => [i, r.slice(3, 22)]))) });
Object.assign(CAPAS, { cuerpoHamsa: L(Object.fromEntries(HAMSA_GRANDE[0].slice(2, 24).map((r, i) => [i, r.slice(0, 19)]))) });
Object.assign(APARIENCIA, { hamsa: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoHamsa'], ['cuerpoHamsa']], cabeza: [[], []] } });
Object.assign(CAPAS, { cuerpoReuk: L(Object.fromEntries(REUK_GRANDE[0].slice(2, 24).map((r, i) => [i, r.slice(0, 19)]))) });
Object.assign(APARIENCIA, { reuk: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoReuk'], ['cuerpoReuk']], cabeza: [[], []] } });
Object.assign(CAPAS, { cuerpoIkik: L(Object.fromEntries(IKIK_GRANDE[0].slice(2, 24).map((r, i) => [i, r.slice(2, 21)]))) });
Object.assign(APARIENCIA, { ikik: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoIkik'], ['cuerpoIkik']], cabeza: [[], []] } });
Object.assign(APARIENCIA, { arkion: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoArkion'], ['cuerpoArkion']], cabeza: [[], []] } });
Object.assign(CAPAS, { cuerpoPippin: L(Object.fromEntries(PIPPIN_GRANDE[0].slice(1, 23).map((r, i) => [i, '.' + r + '..']))) });
Object.assign(APARIENCIA, { pippin: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoPippin'], ['cuerpoPippin']], cabeza: [[], []] } });
Object.assign(CAPAS, { cuerpoHazak: L(Object.fromEntries(HAZAK_GRANDE[0].slice(1, 23).map((r, i) => [i, '.' + r + '..']))) });
Object.assign(APARIENCIA, { hazak: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoHazak'], ['cuerpoHazak']], cabeza: [[], []] } });
Object.assign(CAPAS, { cuerpoKazaro: L(Object.fromEntries(KAZARO_GRANDE[0].slice(1, 23).map((r, i) => [i, '.' + r + '..']))) });   // Seba (28-11): retrato con el modelo nuevo
Object.assign(APARIENCIA, { kazaro: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoKazaro'], ['cuerpoKazaro']], cabeza: [[], []] } });
Object.assign(CAPAS, { cuerpoEliza: L(Object.fromEntries(ELIZA_GRANDE[0].slice(1, 23).map((r, i) => [i, '.' + r + '..']))) });
Object.assign(APARIENCIA, { eliza: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoEliza'], ['cuerpoEliza']], cabeza: [[], []] } });
Object.assign(GLIFOS, {
  nubeJuice:       ['..gGg....', '.gGlGg.g.', 'gGlllGgGg', 'gGllGlGlg', '.gGGlGGg.', 'gGgGgGgGg', '.gG.k.Gg.', '..g.k.g..', '....k....'],
  frascosJuice:    ['...ww....', '...kk....', '..k44k...', '.k4GGk...', 'k4GllGk..', 'kGllllGk.', 'kGlGlGlk.', '.kGGGGk..', '..kkkk...'],
  dardoJuice:      ['........l', '.......lG', '......lG.', '.....lG..', '....kG...', '...k1k...', '.Gk1k....', 'GlGk.....', '.G.......'],
  toxinaJuice:     ['..kkkkk..', '.k44444k.', 'k4kk4kk4k', 'k4kk4kk4k', 'k4444444k', '.k4k4k4k.', '..lGl.G..', '.l.G..l..', 'G...l...G'],
  rodadaZeek:      ['...fff...', '..fyyyf..', '.fyOOOyf.', 'fyOkkkOyf', 'fyOkRkOyf', 'fyOkkkOyf', '.fyOOOyf.', 'r.fyyyf..', '.r..f....'],
  columnasZeek:    ['....y....', '...yf..y.', 'y..ff.yf.', 'fy.Rf.ff.', 'ff.Rf.Rf.', 'Rf.Rf.Rf.', 'Rf.Rf.Rf.', 'kk.kk.kk.', '.........'],
  alientoZeek:     ['kk.......', 'qqk..fy..', 'kqqkfyyy.', 'qqqeffyyy', 'kqqkfyyy.', 'qrqk.fy..', 'kqk......', '.........', '.........'],
  petroleoZeek:    ['....k....', '...kAk...', '...kAk...', '..kAnAk..', '.kAnnAAk.', '.kAnnnAk.', '.kAAnAAk.', '..kAAAk..', '...kkk...'],
  truequeNymora:   ['.lk...kD.', 'lGlk.kDID', '.lGlkDIDk', '..klGIk..', '...kIk...', '..kDIlGk.', 'kDIDklGl.', 'DIDk.klGl', '.Dk...kl.'],
  unionNymora:     ['..kkkkk..', '.kllGllk.', 'klGqqqGlk', 'klqIqIqlk', 'kGqqqqqGk', 'klqqrqqlk', '.klGqGlk.', '..klllk..', '...kkk...'],
  muroNymora:      ['.l.....l.', 'kIk...kIk', 'kDlIlIlDk', 'kDIlIlIDk', 'kDlIlIlDk', 'kDIlIlIDk', 'kDlIlIlDk', 'kwk...kwk', 'kkk...kkk'],
  savianNymora:    ['.........', 'kk.....kk', 'kllk.kllk', 'klllklllk', '.klllllk.', '..kGlGk..', '.klllllk.', 'kllk.kllk', '.kk...kk.'],
  rodadaMiller:    ['.........', '...knk...', '..knnnk..', '.kn4q4nk.', '.knq4qnk.', '..knnnk..', 'k..kkk..k', '.k.....k.', '..kkkkk..'],
  granadaMiller:   ['....kk...', '...k4k...', '..knnnk..', '.kn333nk.', '.kn3q3nk.', '.kn333nk.', '..knnnk..', '...kkk...', '.........'],
  disparosMiller:  ['.........', 'kkkkkkk..', 'k33334kfy', 'kkkk3kk..', '...knk...', '...knk...', '...kkk...', '.........', '.........'],
  recargaMiller:   ['...kkk...', '..k333k..', '.k3k3k3k.', '.k33433k.', '.k3k3k3k.', '..k333k..', '...kkk...', '.........', '.........'],
  tragoTon:        ['...kk....', '...kmk...', '..kmmmk..', '.kmWmWmk.', '.kmmmmmk.', '.kmWmWmk.', '..kmmmk..', '...kkk...', '.........'],
  barrilTon:       ['.........', '.kkkkkkk.', 'kWmWmWmWk', 'kmkkkkkmk', 'kWmWmWmWk', 'kmkkkkkmk', 'kWmWmWmWk', '.kkkkkkk.', 'rR.rR.rR.'],
  botellasTon:     ['..k...k..', '.kGk.kGk.', '.kGk.kGk.', 'kGGGkGGGk', 'kGqGkGqGk', 'kGGGkGGGk', 'kGGGkGGGk', '.kkk.kkk.', 'rRr.rRr..'],
  resacaTon:       ['.........', '..kkkkk..', '.kPPPPPk.', 'kPkPPPkPk', 'kPPPePPPk', 'kPkkkkkPk', '.kPPPPPk.', '..kkkkk..', '.........'],
  orbeHamsa:       ['.........', '...kkk...', '..kuJuk..', '.kuJJJuk.', '.kJJqJJk.', '.kuJJJuk.', '..kuJuk..', '...kkk...', '.........'],
  rayoHamsa:       ['.........', '.........', 'k.......k', 'Jk....kJq', 'qJJJJJJqq', 'Jk....kJq', 'k.......k', '.........', '.........'],
  impulsoHamsa:    ['...k.....', '..kHk..k.', '.kHqHkkHk', '..kHk.kHk', 'kk.k...k.', 'cck.kk...', '.kkkHHk..', '...kqqHk.', '....kkk..'],
  botinHamsa:      ['.........', '..kkkkk..', '.kOyyyOk.', 'kOyOOOyOk', 'kOyOkOyOk', 'kOyOOOyOk', '.kOyyyOk.', '..kkkkk..', '.........'],
  sentenciaReuk:   ['..k.k.k..', '.kekeke..', 'kek...kek', 'e..kek..e', 'k.keeek.k', 'e..kek..e', 'kek...kek', '.kekeke..', '..k.k.k..'],
  avanceReuk:      ['.......kk', '......k2k', '.k...k2k.', 'k3k.k2k..', '.k3k2k...', '..k3k....', '.k3kk.k..', 'k3k..k3k.', '.k....k3k'],
  parryReuk:       ['....k....', '...k2k...', '..k232k..', '..k232k..', '..k232k..', 'kkkkqkkkk', '...kwk...', '...kwk...', '....k....'],
  corteReuk:       ['k........', 'qk.......', '.qk......', '..qk.....', '...qk..kk', '....qkk2k', '.....k22k', '....k2k..', '...kk....'],
  impulsoReuk:     ['.........', '.kk......', 'kRRkk....', '.kRRRkk..', '..kkRRRk.', '...kkkkk.', 'k.k......', '.k.k.....', 'k.k......'],
  martilloIkik:    ['.....kyk.', '....kyek.', '...kyyk..', '..kOk....', '.kOk.....', 'kOk..k.k.', 'kk..k.k.k', '...kkkkk.', '.........'],
  tunelIkik:       ['.........', '....kyk..', '...k3e3k.', '..k3333k.', '.kWWmmWWk', 'kWmWWmWmk', 'WmWkkkWmW', 'kkk...kkk', '.........'],
  marcasIkik:      ['.........', '.k.k.k...', 'kykykyk..', 'kyyyyyk..', '.kkkkk...', '...k.k.k.', '..kek.kek', '...k...k.', '.........'],
  saltoIkik:       ['...kyk...', '..kyeyk..', '...kOk...', '...kOk...', '...kOk...', '.k.kOk.k.', 'k.kkOkk.k', '.k..k..k.', '.........'],
  ratasIkik:       ['.........', '.kk...kk.', 'k3ek.k3ek', 'k222kk222', '.k2e..k2e', '..kk...kk', '.kk...kk.', 'k3ek.k3ek', 'k222kk222'],
  escudoArkion:    ['..kkkkk..', '.kOoooOk.', 'kO1111oOk', 'ko1RRR1ok', 'ko1RoR1ok', 'ko11R11ok', '.ko111ok.', '..kooOk..', '...kkk...'],
  corrupcionArkion: ['....R....', '...rRr...', '..RrfrR..', '.rRfyfRr.', 'RrfyyyfrR', 'kkkkkkkkk', 'k1k1k1k1k', '.........', '.........'],
  ondaArkion:      ['.kRRRRRk.', 'kR.....Rk', 'R..kkk..R', 'R.knenk.R', 'R.kOoOk.R', 'R..kkk..R', 'kR.....Rk', '.kRRRRRk.', '.........'],
  tormentaArkion:  ['....kk...', '...kyk...', '..kyk....', '.kyyyyk..', '...kyk...', '..kyk....', '.kyk.....', '.kk......', '.........'],
  iaiAzka:         ['........h', '.......hq', '......hq.', '.....hq..', '....hq...', '..yhq....', '.kRy.....', 'kR.y.....', 'k........'],
  clonesAzka:      ['.mm...mm.', 'mPPm.mPPm', '.Pk...Pk.', '.kn...kn.', 'kRRk.kRRk', '.RR...RR.', '.k.k.k.k.', 'h.h...h.h', '.h.....h.'],
  petalosAzka:     ['.h.....h.', 'hMh...hMh', '.h..h..h.', '...hMh...', 'h...h...h', 'Mh.....hM', '.h..h..h.', '...hMh...', '....h....'],
  desenvaineAzka:  ['.........', 'nnnnnnyRk', 'nnnnnnyRk', '.........', '......qqh', '....qqh..', '..qqh....', 'qqh......', '.........'],
  bolsaPippin:     ['...kyk...', '..kDDDk..', '.kDyDyDk.', 'kDDDyDDDk', 'kDyDDDyDk', 'kDDDyDDDk', '.kDDDDDk.', '..kkkkk..', '.........'],
  clonPippin:      ['..nnn.yy.', '.nyny.yy.', '.nnnn.yOy', '..DD.yOOy', '.DnnD.yy.', '.DnnD.yy.', '.n..n.y.y', '.n..n.y.y', '.........'],
  nuggetPippin:    ['.........', '...yyy...', '..yqyyO..', '.yqyyyOo.', '.yyyyOOo.', '..yOOoo..', '...ooo...', 'D.....D..', '.D.D.D.D.'],
  monedasPippin:   ['..yyyy...', '.yOOOOy..', 'yOyqyOOy.', 'yOqyyOOy.', 'yOyyyOOy.', '.yOOOOy..', '..yyyy...', '.......D.', '......D.D'],
  giroHazak:       ['...eRR...', '.Rk...kR.', 'e.......R', 'R...k...e', 'R..kRk..R', 'e...k...R', 'R.......e', '.Rk...kR.', '...RRe...'],
  furiaHazak:      ['.R.....R.', 'RRR...RRR', 'ReeR.ReeR', 'ReeeReeeR', '.ReeeeeR.', '..ReeeR..', '...ReR...', '....R....', '.........'],
  cimitarrasHazak: ['.....RRe.', '...RR..e.', '..R......', '.R.......', '.ky......', '......ky.', '.......R.', '......R..', '.eRR.RR..'],
  estallidoHazak:  ['e...R...e', '.R..e..R.', '..R.R.R..', '...RRR...', 'ReRRqRReR', '...RRR...', '..R.R.R..', '.R..e..R.', 'e...R...e'],
  estrellasEliza:  ['.I.....q.', 'III...qqq', '.I.....q.', '....I....', '...III...', '....I....', '.........', '.kIIIIIk.', '.........'],
  bumeranEliza:    ['...IIq...', '..I..Iq..', '.I....I..', 'I.....q..', 'I....I...', 'I...I....', '.I.I.....', '..q......', '.........'],
  nocheEliza:      ['...nnn...', '.nnAAAnn.', 'nnA.y.Ann', 'nA.yqy.An', 'nA..y..An', 'nnA...Ann', '.nnAAAnn.', '...nnn...', '.........'],
  estrelladaEliza: ['....y....', '....y....', '...yqy...', 'yyyqqqyyy', '...yqy...', '....y....', '....y....', '.........', '.........'],
});
Object.assign(FONDOS, { eliza: ['A', 'I'] });
Object.assign(FONDOS, { hazak: ['r', 'R'] });
Object.assign(FONDOS, { pippin: ['A', 'D'] });
Object.assign(FONDOS, { azka: ['M', 'h'] });
Object.assign(FONDOS, { juice: ['g', 'G'] });
Object.assign(FONDOS, { zeek: ['A', 'r'] });
Object.assign(FONDOS, { nymora: ['A', 'g'] });
Object.assign(FONDOS, { miller: ['n', '2'] });
Object.assign(FONDOS, { ton: ['g', 'W'] });
Object.assign(FONDOS, { arkion: ['n', 'R'] });
Object.assign(FONDOS, { ikik: ['A', 'R'] });
Object.assign(FONDOS, { reuk: ['n', 'R'] });
Object.assign(FONDOS, { hamsa: ['b', 'H'] });
Object.assign(CAPAS, { cuerpoArgus: L(Object.fromEntries(ARGUS_GRANDE[0].slice(1, 23).map((r, i) => [i, '.' + r + '..']))) });
Object.assign(APARIENCIA, { argus: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoArgus'], ['cuerpoArgus']], cabeza: [[], []] } });
Object.assign(GLIFOS, {
  saltoArgus: ['..c...c..', '.c.....c.', 'c..kkk..c', '...kck...', '..kcqck..', '...kck...', 'c..kkk..c', '.c.....c.', '..c...c..'],
  rayoArgus:  ['W........', '.W.......', '..Wc.....', '...qcc...', '....qccc.', '...qcc...', '..Wc.....', '.W.......', 'W........'],
  bolaArgus:  ['...ccc...', '.cc...cc.', 'c..BBB..c', 'c.BcqcB.c', 'c.BqqqB.c', 'c.BcqcB.c', 'c..BBB..c', '.cc...cc.', '...ccc...'],
  ecoArgus:   ['....c....', '...c.c...', '..c...c..', '.c..q..c.', 'c..qqq..c', '.c..q..c.', '..c...c..', '...c.c...', '....c....'],
});
Object.assign(FONDOS, { argus: ['D', 'c'] });
function bipperMago(frame, pose) { return t1('enano', (pose || 'q') + frame); }
Object.assign(CAPAS, {
  cuerpoKaio: L(Object.fromEntries(KAIO_GRANDE[0].map((r, i) => [i + 1, '..' + r + '...']))),
  cuerpoBipper: L(Object.fromEntries(BIPPER_GRANDE[0].slice(0, 22).map((r, i) => [i, r.slice(4, 24)]))),
});
Object.assign(APARIENCIA, {
  kaio: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoKaio'], ['cuerpoKaio']], cabeza: [[], []] },
  bipper: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoBipper'], ['cuerpoBipper']], cabeza: [[], []] },
});
Object.assign(GLIFOS, {
  energiaKaio:   ['....H....', '...HyH...', '..H.y.H..', '.H.yyy.H.', 'HyyPPPyyH', '.H.yyy.H.', '..H.y.H..', '...HyH...', '....H....'],
  golpesKaio:    ['.........', '.kkkk.H..', 'kPPPPk.H.', 'kPkPkPk.H', 'kPPPPPk.H', 'kPPPPk.H.', '.kyyk.H..', '..yy.....', '.........'],
  koKaio:        ['....y....', '...yHy...', '..yHqHy..', '...HqH...', '..kPPPk..', '.kPkPkPk.', '.kPPPPPk.', '..kPPPk..', '...HHH...'],
  ritmoKaio:     ['.H.....y.', 'HH....yy.', '.H...y.y.', '.H..y..y.', '.H.y...y.', 'HHHy..yyy', '...y.....', '..y......', '.........'],
  misilesBipper: ['......kk.', '.....k3k.', '....k32k.', '...k32k..', '..k32k...', '.kfkk....', 'kyfk.....', '.yk......', 'y........'],
  antenaBipper:  ['H...y...H', '.H..y..H.', '..H.y.H..', '....y....', '...k2k...', '...k3k...', '..k232k..', '..k222k..', '.kkkkkkk.'],
  robotBipper:   ['..kkkkk..', '.k23332k.', 'k2kfyfk2k', 'k2kyqyk2k', 'k2kfyfk2k', '.k22222k.', 'f.k2k2k.f', '.y.....y.', 'f...f...f'],
  dosVidasBipper:['...RR....', '..RRDk...', '.yOyOy...', '..qqq..y.', '.kkkkk.W.', 'k3fyf3kW.', 'k3yqy3k..', 'k22222k..', '.kk.kk...'],
});
Object.assign(FONDOS, { kaio: ['F', 'y'], bipper: ['2', 'f'] });
// Seba (06-12): protección contra choques de nombre — cada clave guarda el dibujo con que se creó; si otro dibujo pide la misma
// clave (pasó con las ratas de Ikik y Reuk, y antes con Xerxius y Lire), recibe una clave propia en vez de robarle el sprite al otro.
const dueñoXA = new Map();   // clave → texto del dibujo con que se creó
function grandeDe(k, W, H, F) {
  const d = dueñoXA.get(k);
  if (d !== undefined && d.ref !== F) {   // otro arreglo: si el dibujo es el mismo (copias que se arman en cada cuadro) se usa igual; si es otro, clave propia
    const sig = F.join('|');
    if (sig === d.sig) d.ref = F;
    else { let n = 2; while (dueñoXA.has(k + '#' + n) && dueñoXA.get(k + '#' + n).sig !== sig) n++; if (!dueñoXA.has(k + '#' + n)) console.warn('LOLA: clave de sprite repetida', k); k = k + '#' + n; }
  }
  if (cacheXA.has(k)) return cacheXA.get(k);
  dueñoXA.set(k, { ref: F, sig: F.join('|') });
  const m = matrizVacia(W, H); pintar(m, F);
  const der = aCanvas(contornear(m)), r = { der, izq: espejo(der) };
  cacheXA.set(k, r); return r;
}

// Seba (16-11): Smok — sombra humanoide, mitad humo (Errantes); no se distingue nada más que los ojos (cian). El humo que se desprende se dibuja en render.
Object.assign(CAPAS, {
  cuerpoSmok: L({
    0: '.........1n.........',
    1: '......1nnnnn1.......',
    2: '.....1nnnnnnnn......',
    3: '......nnnnnuJnu.....',
    4: '.....1nnnnnnnn......',
    5: '.......nnnnnn1......',
    6: '....1nnnnnnnnnn1....',
    7: '.1nnnn1nnnnnn1nnnn1.',
    8: '1nnnn11nnnnnn11nnnn1',
    9: 'nnnnnn1nn11nn1nnnnnn',
    10: 'nnn1.nnnnnnnnnn.1nnn',
    11: 'nnn..nnnn11nnnn..nnn',
    12: 'n1n..1nnnnnnnn1..n1n',
    13: 'nnn...nnnnnnnn...nnn',
    14: 'nn....1nnnnnn1....nn',
    15: '1n.....nnnnnn.....n1',
    16: '.n.....1nnnn1.....n.',
    17: '........nnnn........',
    18: '.......1nnnn1.......',
    19: '......1nn11nn1......',
    20: '......1.......1.....',
  }),
});
Object.assign(APARIENCIA, {
  smok: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoSmok'], ['cuerpoSmok']], cabeza: [[], []] },
});
Object.assign(ARMAS_SPR, {
  manoSmok: { g: [1, 6], S: 15, rows: ['......', '......', '......', '......', '......', '......', 'n1n...', '......', '......', '......', '......', '......'] },
});
Object.assign(GLIFOS, {
  hundidoSmok: ['.........', '...u.u...', '..nnnnn..', '.nnnnnnn.', '..nnnnn..', '.........', '.kkkkkkk.', 'kknnnnnkk', '.kkkkkkk.'],
  esferaSmok:  ['..1.1.1..', '.1n1n1n1.', '1nn111nn1', '.n1nnn1n.', '1n1nkn1n1', '.n1nnn1n.', '1nn111nn1', '.1n1n1n1.', '..1.1.1..'],
  ocasoSmok:   ['kkkkkkkkk', 'kkkkkkkkk', 'kk.....kk', 'k..nnn..k', 'k.nu.un.k', 'k..nnn..k', 'kk.....kk', 'kkkkkkkkk', 'kkkkkkkkk'],
  ecosSmok:    ['.u.....u.', 'nnn...nnn', 'nnn...nnn', '.n.....n.', '.n..1..n.', '...1.1...', '..1...1..', '.........', '.........'],
});
Object.assign(FONDOS, { smok: ['n', 'u'] });
Object.assign(OTROS, {
  humoSmok: [['.n1n.', 'n121n', '12u21', 'n121n', '.n1n.'], ['.1n1.', '1n2n1', 'n2u2n', '1n2n1', '.1n1.']],
});
const SMOK_GRANDE = [   // Seba (16-11): 15% más grande (25×24), cabeza más grande y redonda, ojos hundidos
  [
    '..........1nnn1..........',
    '.........nnnnnnn.........',
    '........nn1nnnnnn........',
    '........nnnnnnnnn1.......',
    '........nnnnkukkuk.......',
    '........1nnnkknkkn.......',
    '.........nnnnnnnn........',
    '..........nnnnnn.........',
    '......1nnnnnnnnnnnn1.....',
    '...1nnnnn1nnnnnn1nnnnn1..',
    '..1nnn1n11nnnnnn11n1nnn1.',
    '..nnnnnnn1nn11nn1nnnnnnn.',
    '..nn1n1.nnn1nnnnnn.1nn1n.',
    '..nnnn..nnnn11nn1n..nnnn.',
    '..n1nn..1nnnnn1nn1..nn1n.',
    '..nnnn...nn1nnnnn...nnnn.',
    '.nnnn....1nnnn1nn1...nnnn',
    '.n1nn.....nnnnnn.....nn1n',
    '.n.nn.....1nnnn1.....nn.n',
    '...........nnnn..........',
    '..........1nn1n1.........',
    '.........1nn11nn1........',
    '.........1.......1.......',
    '.........................',
  ],
  [
    '..........1nnn1..........',
    '.........nnnnnnn.........',
    '........nn1nnnnnn........',
    '........nnnnnnnnn1.......',
    '........nnnnkukkuk.......',
    '........1nnnkknkkn.......',
    '.........nnnnnnnn........',
    '..........nnnnnn.........',
    '......1nnnnnnnnnnnn1.....',
    '...1nnnnn1nnnnnn1nnnnn1..',
    '..1nnn1n11nnnnnn11n1nnn1.',
    '..nnnnnnn1nn11nn1nnnnnnn.',
    '..nn1n1.nnn1nnnnnn.1nn1n.',
    '..nnnn..nnnn11nn1n..nnnn.',
    '..n1nn..1nnnnn1nn1..nn1n.',
    '..nnnn...nn1nnnnn...nnnn.',
    '.nnnn....1nnnn1nn1...nnnn',
    '.n1nn.....nnnnnn.....nn1n',
    '.n.nn.....1nnnn1.....nn.n',
    '...........nnnn..........',
    '..........1nn1n1.........',
    '........1nn1..1nn1.......',
    '........1.........1......',
    '.........................',
  ],
];
const cacheSmok = new Map();
// Seba (07-12): skin «Marea» de Smok — el mismo cuerpo hecho de agua: azul con brillos celestes, espuma blanca en la cabeza y los hombros, ojos blancos
const aguaSmokFila = (r, y) => r.replace(/[n1ku]/g, (c, x) => c === 'n' ? ((x * 7 + y * 3) % 11 === 0 ? 'H' : 'F') : c === '1' ? 'H' : c === 'k' ? 'E' : 'q');
const SMOK_AGUA_GRANDE = SMOK_GRANDE.map(F => F.map((r, y) => { let t = aguaSmokFila(r, y); if (y <= 1 || y === 9 || y === 10) t = t.replace(/H/g, 'q'); return t; }));
function smokAguaGrande(frame) { return grandeDe('smA' + frame, 25, 24, SMOK_AGUA_GRANDE[frame]); }
Object.assign(CAPAS, { cuerpoSmokAgua: L(Object.fromEntries(Object.entries(CAPAS.cuerpoSmok).map(([k, r]) => [k, aguaSmokFila(r, +k).replace(/J/g, 'q')]))) });
Object.assign(APARIENCIA, { smok_marea: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoSmokAgua'], ['cuerpoSmokAgua']], cabeza: [[], []] } });
function smokGrande(frame) {
  if (cacheSmok.has(frame)) return cacheSmok.get(frame);
  const m = matrizVacia(25, 24);
  pintar(m, SMOK_GRANDE[frame]);
  const der = aCanvas(contornear(m));
  const r = { der, izq: espejo(der) };
  cacheSmok.set(frame, r);
  return r;
}

// Seba (13-11): Bambaa — bruja ancestral (Errantes): capucha morada con banda bordada, pelo blanco, nariz ganchuda y un ojo morado que brilla,
// poncho pardo con collar de huesos y calavera, falda morada en harapos, olla de brebaje verde a la cadera, garra adelante y bastón retorcido
// con amuletos y su cuervo arriba. Modelo grande (30×32) que se dibuja aparte en render; el chico (20×22) es para menús.
Object.assign(CAPAS, {
  cuerpoBambaa: L({
    0: '.................n..',
    1: '...A............nI33',
    2: '...AA.........nnnn..',
    3: '....DDD..........2..',
    4: '....AIDDA......wWm..',
    5: '....AIDDDDDA....mWw.',
    6: '....ADqomomA....W.qw',
    7: '....ADq4pIkpA...mWmo',
    8: '....ADqqmppppm..W...',
    9: '..mWwA3qmp..Wm..mW.D',
    10: '..WmWw.q.m.WWWWPp...',
    11: '.PwWW.4q4WWo....mW..',
    12: 'P.PwmWqq4mWm....Ww..',
    13: 'P...wDoooDoo....W...',
    14: '..11kIDwDIDD....Ww..',
    15: '..nn1DDwDIDD....W...',
    16: '...ADIDDDIDDA...Ww..',
    17: '...ADDDDDDDDA...W...',
    18: '...wADAw.wDDw...Ww..',
    19: '......mp.pA.....W...',
    20: '......mp.pp.....Ww..',
    21: '.....pp..pp.....w...',
  }),
});
Object.assign(APARIENCIA, {
  bambaa: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoBambaa'], ['cuerpoBambaa']], cabeza: [[], []] },
});
Object.assign(ARMAS_SPR, {
  bastonBambaa: { g: [1, 6], S: 31, rows: ['..............', '..............', '..............', '..............', '..............', '..............', 'wWmWmWmWmWmWnn', '..............', '..............', '..............', '..............', '..............'] },
});
Object.assign(GLIFOS, {
  munecoVudu:       ['.R.....R.', '..q.p.q..', '..pmpmp..', '..kpppk..', '.ppkpkpp.', 'pp.pIp.pp', '...pmp...', '..pp.pp..', '..mm.mm..'],
  calacaBambaa:     ['..IIIII..', '.IvvvvvI.', 'IvqvvvvvI', 'IAAvvvAAI', 'IAqAvAqAI', '.IvvkvvI.', '..vkvkv..', '.D.IvI.D.', 'D..D.D..D'],
  ancestroOlvidado: ['.I.....I.', '.wWWWWWw.', 'wkIkWkIkw', 'wWWkkkWWw', 'wkqkqkqkw', '.wWWWWWw.', 'wkIkWkIkw', 'wkqkqkqkw', '.wwwwwww.'],
  amuletosBambaa:   ['....w....', '...w.w...', '..w...w..', '.q.....m.', '.4.....o.', '.q..I..m.', '....D....', '....I....', '.........'],
});
Object.assign(FONDOS, { bambaa: ['A', 'I'] });
Object.assign(OTROS, {
  orbeBambaa: [['.DID.', 'DIvID', 'IvqvI', 'DIvID', '.DID.'], ['.IDI.', 'IDvDI', 'DvqvD', 'IDvDI', '.IDI.']],   // Seba (13-11): todo morado
});
// cuadros: 0 quieta, 1 adelanta el pie de adelante, 2 el de atrás (el bastón, el cuervo y el cuerpo no se mueven)
const BAMBAA_GRANDE = [
  [
    '.........................nn...',
    '....A...................nnI33.',
    '....ADA..............nnnnnn...',
    '....ADDD...........nn1nn1n....',
    '.....ADDDD.............2.2....',
    '......ADIDDDA.........wWWmw...',
    '......ADIDDDDDA.......w.Wmw.w.',
    '......ADIDDDDDDDA.......mW.w..',
    '......ADomoomoomoA......Ww.qw.',
    '......ADDq3kpppmA.......Wm.4w.',
    '......ADAq4ppkIkpmA.....mW.mom',
    '......ADA3qpmppppppmm...Ww..o.',
    '....mWADAq4kpmkkpm......Wm..I.',
    '...mWWwAA3q4mpm..WWmW...mW..D.',
    '...WmmWwA.q3.4..WmWWWWPPpw....',
    '...WmoWWm4kqWmmoWw....PpWm....',
    '.PPwWmW.34qq4WmWow......mW....',
    'P.PPwWmWWqkq4mWWmw......Ww....',
    'P.P..wwomoomoomoow......Wm....',
    '.P.lGlDDDDwDDDDDD.......mW....',
    '..k111kIDDwDDIDDD.......Ww....',
    '..1nnn1DDDwDDDIDDA......Wm....',
    '...111DDDDwwDDDDDA......mW....',
    '....ADDIDDDwDDIDDDA.....Ww....',
    '....ADDDDDDwDDDDDDA.....Wm....',
    '....AwDDDADwwDADDwA.....mW....',
    '....w.ADDAwA.wADD.w.....Ww....',
    '.....A.DAmpw.pmA.A......Wm....',
    '.........mp..pm.........mW....',
    '........pmp..pmp........Ww....',
    '.......ppp...ppp........ww....',
    '..............................',
  ],
  [
    '.........................nn...',
    '....A...................nnI33.',
    '....ADA..............nnnnnn...',
    '....ADDD...........nn1nn1n....',
    '.....ADDDD.............2.2....',
    '......ADIDDDA.........wWWmw...',
    '......ADIDDDDDA.......w.Wmw.w.',
    '......ADIDDDDDDDA.......mW.w..',
    '......ADomoomoomoA......Ww.qw.',
    '......ADDq3kpppmA.......Wm.4w.',
    '......ADAq4ppkIkpmA.....mW.mom',
    '......ADA3qpmppppppmm...Ww..o.',
    '....mWADAq4kpmkkpm......Wm..I.',
    '...mWWwAA3q4mpm..WWmW...mW..D.',
    '...WmmWwA.q3.4..WmWWWWPPpw....',
    '...WmoWWm4kqWmmoWw....PpWm....',
    '.PPwWmW.34qq4WmWow......mW....',
    'P.PPwWmWWqkq4mWWmw......Ww....',
    'P.P..wwomoomoomoow......Wm....',
    '.P.lGlDDDDwDDDDDD.......mW....',
    '..k111kIDDwDDIDDD.......Ww....',
    '..1nnn1DDDwDDDIDDA......Wm....',
    '...111DDDDwwDDDDDA......mW....',
    '....ADDIDDDwDDIDDDA.....Ww....',
    '....ADDDDDDwDDDDDDA.....Wm....',
    '....ADwDDADwwDADwDA.....mW....',
    '.....wADDA.wAwADDw......Ww....',
    '....A..DAmp..Apm........Wm....',
    '.........mp...pmp.......mW....',
    '........pmp...ppp.......Ww....',
    '.......ppp..............ww....',
    '..............................',
  ],
  [
    '.........................nn...',
    '....A...................nnI33.',
    '....ADA..............nnnnnn...',
    '....ADDD...........nn1nn1n....',
    '.....ADDDD.............2.2....',
    '......ADIDDDA.........wWWmw...',
    '......ADIDDDDDA.......w.Wmw.w.',
    '......ADIDDDDDDDA.......mW.w..',
    '......ADomoomoomoA......Ww.qw.',
    '......ADDq3kpppmA.......Wm.4w.',
    '......ADAq4ppkIkpmA.....mW.mom',
    '......ADA3qpmppppppmm...Ww..o.',
    '....mWADAq4kpmkkpm......Wm..I.',
    '...mWWwAA3q4mpm..WWmW...mW..D.',
    '...WmmWwA.q3.4..WmWWWWPPpw....',
    '...WmoWWm4kqWmmoWw....PpWm....',
    '.PPwWmW.34qq4WmWow......mW....',
    'P.PPwWmWWqkq4mWWmw......Ww....',
    'P.P..wwomoomoomoow......Wm....',
    '.P.lGlDDDDwDDDDDD.......mW....',
    '..k111kIDDwDDIDDD.......Ww....',
    '..1nnn1DDDwDDDIDDA......Wm....',
    '...111DDDDwwDDDDDA......mW....',
    '....ADDIDDDwDDIDDDA.....Ww....',
    '....ADDDDDDwDDDDDDA.....Wm....',
    '....ADwDDADwwDADwDA.....mW....',
    '.....wADDA.wAwADDw......Ww....',
    '....A..Dmpw..pmA........Wm....',
    '.......pmp...pm.........mW....',
    '......ppp....pmp........Ww....',
    '.............ppp........ww....',
    '..............................',
  ],
];
const cacheBambaa = new Map();
function bambaaGrande(frame) {
  if (cacheBambaa.has(frame)) return cacheBambaa.get(frame);
  const m = matrizVacia(30, 32);
  pintar(m, BAMBAA_GRANDE[frame]);
  const der = aCanvas(contornear(m));
  const r = { der, izq: espejo(der) };
  cacheBambaa.set(frame, r);
  return r;
}
// muñeco vudú (2 cuadros caminando), calaca de humo y tótem del Ancestro olvidado
const SPR_BAMBAA = {
  muneco0: [
    '..R.....R..',
    '...q.p.q...',
    '..pmpppmp..',
    '..pkpmpkp..',
    '..ppkpkpp..',
    '...ppmpp...',
    'pppmpppmppp',
    '.p.pIIpp.p.',
    '...pmkmp...',
    '...ppppp...',
    '...pp.pp...',
    '...mm.mm...',
  ],
  muneco1: [
    '..R.....R..',
    '...q.p.q...',
    '..pmpppmp..',
    '..pkpmpkp..',
    '..ppkpkpp..',
    '...ppmpp...',
    'pppmpppmppp',
    '.p.pIIpp.p.',
    '...pmkmp...',
    '...ppppp...',
    '..pp...pp..',
    '..mm...mm..',
  ],
  calaca: [
    '...IIIII...',
    '..IvvvvvI..',
    '.IvqqvvvvI.',
    'IvqvvvvvvvI',
    'IAAAvvvAAAI',
    'IAqAAvAAqAI',
    'IvAAvkvAAvI',
    '.IvvkkkvvI.',
    '..IvvvvvI..',
    '..vkvkvkv..',
    '...IvIvI...',
  ],
  totem: [
    '....I..........I....',
    '....vI........Iv....',
    '.....wWW.AA.WWw.....',
    '.....wWWwwwwwWWw....',
    '....wwwwwwwwwwww....',
    '....WWWWWWWWWWWWw...',
    '....WmkkkmmkkkmWw...',
    '...wWkIIkmmkIIkWw...',
    '...wWmkkkmmkkkmWw...',
    '...wWmDDmWWmDkmWw...',
    '...wWkkkkkkkkkkWw...',
    '...wWkqkqkqkqkkWw...',
    '....wwwwwwwwwwww....',
    '...wwwwwwwwwwwwww...',
    '..wWWWWWWkWWWWWWWw..',
    '...WmkkkmkmmkkkmWw..',
    '..wWkIIkmmmmkIIkWw..',
    '..wWkkkkmmmmkkkmWw..',
    '..wWkDDmWWWWmDDmWw..',
    '..wWkkkkkkkkkkkkWw..',
    '..wWkqkqkqkqkqkkWw..',
    '...wwwwwwwwwwwwww...',
    '..wDDwwwwwwwwwwDDw..',
    '.DwwwwwwwwwwwwwwDD..',
    '..DIWWWWWWWWWWWWWIw.',
    '..DmkkkmmmmmmkkkmDw.',
    '.wWAIIkmmmmmmkIIkWw.',
    '.wWmkkkkmmmmmkkkmWw.',
    '.wWmDDmkWWWWWmDDmWw.',
    '.wWkkkkkkkkkkkkkkWw.',
    '.wWkqkqkqkqkqkqkkWw.',
    '..wwwwwwwwwwwwwwww..',
    '...wwwwwwwwwwwwww...',
    '..wWWWWWWkWWWWWWWw..',
    '..wWmkkkmkmmkkkmWw..',
    '..wWkIIkmmmmkIIkWw..',
    '..wWmkkkmmmmkkkmWw..',
    '..wWmkDmWWWWmDDmWw..',
    '..wWkkkkkkkkkkkkWw..',
    '..wWkqkqkqkqkqkkWw..',
    '...wwwwwwwwwwwwww...',
    '....wwmWWwwWWkww....',
    '...wwWWmmWWmmWWww...',
    '...wWWWWWWWWWWWWww..',
  ],
};
const cacheSprB = new Map();
function sprBambaa(k) {
  if (cacheSprB.has(k)) return cacheSprB.get(k);
  const rows = SPR_BAMBAA[k], m = matrizVacia(rows[0].length, rows.length);
  pintar(m, rows);
  const c = aCanvas(contornear(m));
  cacheSprB.set(k, c);
  return c;
}

// Seba (13-11): Golagore — gólem berserker infernal, compacto y pesadísimo: roca oscura con armadura de placas, magma que brilla en las juntas
// y un núcleo ardiente en el pecho, yelmo con cuernos de fuego y visor encendido, hombreras con púas, puños de roca, taparrabo rojo.
// Modelo grande (lienzo 32×30) que se dibuja aparte en render; el chico (20×22) es para menús y retratos. Hacha doble de filo fundido.
Object.assign(CAPAS, {
  cuerpoGolagore: L({
    0: '.........y..y.......',
    1: '.........f..f.......',
    2: '.........fr.fr......',
    3: '.....y..k1221R...f..',
    4: '...f.f..k1111Rfr.fR.',
    5: '..r221r.knfyyr22222.',
    6: '..1n1nnnnnRRnn11111R',
    7: '..nRfRnnnnnnnnnRfRnR',
    8: '.rnnnnn1nffn1nnnnnn.',
    9: '.nnRn.nnfyyfn1nnRn1.',
    10: '.nnfn.nnnffRnn.nfnn.',
    11: '.RRRR.nRnnnnRn.RRRRR',
    12: '.n222.rfn1n1nf.2222R',
    13: 'n1211nrnnynnnrn2n221',
    14: 'nnnnRnnnnRRnnnnnRnnn',
    15: '.rnnn.nnneeRn1.nnnnr',
    16: '.....nnnnRRRnnn.....',
    17: '....nnnnnRR.nnnR....',
    18: '....rRfnrRR.nfRR....',
    19: '....nny1n...1ynR....',
    20: '....n1nnr...nnnnR...',
    21: '...r22nn....22rnr...',
  }),
});
Object.assign(APARIENCIA, {
  golagore: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoGolagore'], ['cuerpoGolagore']], cabeza: [[], []] },
});
Object.assign(ARMAS_SPR, {
  // hacha doble: mango de madera con anillos dorados; dos hojas de roca oscura con el filo fundido (naranja y dorado) y vetas de magma en el centro
  hachaGolagore: { g: [2, 8], S: 61, rows: [   // Seba (13-11): mango más largo y hojas un poco más anchas
    '..................ffyyyyyyff...',
    '................ffy1nnnnnn1yff.',
    '...............fy11nnnRRnnn11yf',
    '...............f.r1nnnnnnnn1r.f',
    '.................r1nnnnnnnn1r..',
    '..................r1nnnnnn1r...',
    '...................rnnnnnnr....',
    '...................RRRffRRR....',
    'kWWyWWmWWyWWmWWyWWOOyfqqfyOOWWk',
    '...................RRRffRRR....',
    '...................rnnnnnnr....',
    '..................r1nnnnnn1r...',
    '.................r1nnnnnnnn1r..',
    '...............f.r1nnnnnnnn1r.f',
    '...............fy11nnnRRnnn11yf',
    '................ffy1nnnnnn1yff.',
    '..................ffyyyyyyff...',
  ] },
});
Object.assign(GLIFOS, {
  cargaGolagore:     ['.....f...', '....fyf..', 'ff.fyqyf.', '.fyyqqqyf', 'ff.fyqyf.', '....fyf..', '.....f...', '.nnnnnn..', 'nnnnnnnn.'],
  hachazoGolagore:   ['..ffyff..', '.fy1n1yf.', '..r1n1r..', '...rfr...', '....W....', '...rfr...', '..r1n1r..', '.fy1n1yf.', '..ffyff..'],
  fortalezaGolagore: ['..fffff..', '.f.....f.', 'f..RRR..f', 'f.RfyfR.f', 'f.RyqyR.f', 'f.RfyfR.f', 'f..RRR..f', '.f.....f.', '..fffff..'],
  corazaMagma:       ['.nnnnnnn.', 'n1nnfnn1n', 'nnnfyfnnn', 'nnfyqyfnn', 'nnnfyfnnn', '.nnnfnnn.', '..nnnnn..', '...nnn...', '....n....'],
});
Object.assign(FONDOS, { golagore: ['n', 'R'] });
// cuadros: 0 quieto, 1 adelanta la pierna de adelante, 2 adelanta la de atrás
const GOLAGORE_GRANDE = [   // Seba (13-11): sin antebrazos ni puños — se dibujan en render tomando el hacha a dos manos; cabeza un poco más grande (10×10)
  [
    '.............y......y...........',
    '.............fy....yf...........',
    '.............rfr..rfr...........',
    '............rr222222rRky...y....',
    '.....y..y..kr12222221Rkf...f....',
    '....rf.rf..kn11111111Rkfr.rfR...',
    '...r22221rrkn1111111nRk222222R..',
    '..r1111111nknnkffyyyfR22222221R.',
    '..n1nn11nnnkrnnRRRRRnR11111111R.',
    '..nnRRfRRnnnnnnrRRRrnnnRRfRRnnR.',
    '..rnnnnnnnn1nnRRRnn1rnnnnnnnnrR.',
    '.r1nnnnn.nnnnRfyfRnnn.nnnn1nnR..',
    '.n1nRnnn.n1nRfyqyfRn1nnnnRnn1R..',
    '.nnnfnn..nnnnRfyfRnnnn.nnfnnnR..',
    '.rnnRnnr.n1nRnRfRnRn1n.rnnRnnR..',
    '.rnnnnnr.nnRnnnRnnnRnn..rnnnnnr.',
    '.........rnfnn1nn1nnfn..........',
    '.........rrnnnnnnnnnnr..........',
    '.........rRRRoyyoRRRRr..........',
    '.........nnnnnRRRnnnnn..........',
    '.........n1nnReeeRnn1n..........',
    '........nnnnnRReRRnnnnn.........',
    '......rn1nnnnRReRRnnnn1nR.......',
    '......nnnnnnn.ReR.nnnnnnR.......',
    '......r1RfRnr.R.R.rnRfR1R.......',
    '......n1nyn1n.....n1nyn1R.......',
    '......nnnnnnn.....nnnnnnR.......',
    '.....rnn1nnnr.....rnn1nnnR......',
    '....n2222nnnn.....n2222nnnR.....',
    '....rrrrrrrrr.....rrrrrrrrrr....',
  ],
  [
    '.............y......y...........',
    '.............fy....yf...........',
    '.............rfr..rfr...........',
    '............rr222222rRky...y....',
    '.....y..y..kr12222221Rkf...f....',
    '....rf.rf..kn11111111Rkfr.rfR...',
    '...r22221rrkn1111111nRk222222R..',
    '..r1111111nknnkffyyyfR22222221R.',
    '..n1nn11nnnkrnnRRRRRnR11111111R.',
    '..nnRRfRRnnnnnnrRRRrnnnRRfRRnnR.',
    '..rnnnnnnnn1nnRRRnn1rnnnnnnnnrR.',
    '.r1nnnnn.nnnnRfyfRnnn.nnnn1nnR..',
    '.n1nRnnn.n1nRfyqyfRn1nnnnRnn1R..',
    '.nnnfnn..nnnnRfyfRnnnn.nnfnnnR..',
    '.rnnRnnr.n1nRnRfRnRn1n.rnnRnnR..',
    '.rnnnnnr.nnRnnnRnnnRnn..rnnnnnr.',
    '.........rnfnn1nn1nnfn..........',
    '.........rrnnnnnnnnnnr..........',
    '.........rRRRoyyoRRRRr..........',
    '.........nnnnnRRRnnnnn..........',
    '.........n1nnReeeRnn1n..........',
    '........nnnnnRReRRnnnnn.........',
    '......rn1nnnnRReRR.nnnn1nR......',
    '......nnnnnnn.ReR..rnRfR1R......',
    '......r1RfRnr.R.R..n1nyn1R......',
    '......n1nyn1n......nnnnnnR......',
    '......nnnnnnn......rnn1nnnR.....',
    '.....rnn1nnnr......n2222nnnR....',
    '....n2222nnnn......rrrrrrrrrr...',
    '....rrrrrrrrr...................',
  ],
  [
    '.............y......y...........',
    '.............fy....yf...........',
    '.............rfr..rfr...........',
    '............rr222222rRky...y....',
    '.....y..y..kr12222221Rkf...f....',
    '....rf.rf..kn11111111Rkfr.rfR...',
    '...r22221rrkn1111111nRk222222R..',
    '..r1111111nknnkffyyyfR22222221R.',
    '..n1nn11nnnkrnnRRRRRnR11111111R.',
    '..nnRRfRRnnnnnnrRRRrnnnRRfRRnnR.',
    '..rnnnnnnnn1nnRRRnn1rnnnnnnnnrR.',
    '.r1nnnnn.nnnnRfyfRnnn.nnnn1nnR..',
    '.n1nRnnn.n1nRfyqyfRn1nnnnRnn1R..',
    '.nnnfnn..nnnnRfyfRnnnn.nnfnnnR..',
    '.rnnRnnr.n1nRnRfRnRn1n.rnnRnnR..',
    '.rnnnnnr.nnRnnnRnnnRnn..rnnnnnr.',
    '.........rnfnn1nn1nnfn..........',
    '.........rrnnnnnnnnnnr..........',
    '.........rRRRoyyoRRRRr..........',
    '.........nnnnnRRRnnnnn..........',
    '.........n1nnReeeRnn1n..........',
    '........nnnnnRReRRnnnnn.........',
    '.....rn1nnnn.RReRRnnnn1nR.......',
    '.....r1RfRnr..ReR.nnnnnnR.......',
    '.....n1nyn1n..R.R.rnRfR1R.......',
    '.....nnnnnnn......n1nyn1R.......',
    '....rnn1nnnr......nnnnnnR.......',
    '...n2222nnnn......rnn1nnnR......',
    '...rrrrrrrrr......n2222nnnR.....',
    '..................rrrrrrrrrr....',
  ],
];
const cacheGolagore = new Map();
function golagoreGrande(frame) {
  if (cacheGolagore.has(frame)) return cacheGolagore.get(frame);
  const m = matrizVacia(32, 30);
  pintar(m, GOLAGORE_GRANDE[frame]);
  const der = aCanvas(contornear(m));
  const r = { der, izq: espejo(der) };
  cacheGolagore.set(frame, r);
  return r;
}

// Seba (11-11): Zeal, mago vampírico — pelo oscuro largo con mechas castañas, cara pálida con ojos rojos, cuello alto y capa roja, camisa blanca con chorrera, levita y pantalón oscuros, botas.
Object.assign(CAPAS, {
  cuerpoZeal: L({
    3: '........kkkk........',
    4: '.......kwkkkwk......',
    5: '......kkk444kkk.....',
    6: '....e.kw4q444wk.e...',
    7: '...eR.kk4R44R4k.Re..',
    8: '..eRe.kw44q44wk.eRe.',
    9: '..eRRekk4444kkkeRRe.',
    10: '..eRRnkkk444kkknRRe.',
    11: '..eRnnnnkqPqk.nnnRe.',
    12: '.eRRnnnnqqqqqnnnnRe.',
    13: '.eRRnnnnkqPqknnnnRe.',
    14: '.eRrnnnnkkqkknnnnRe.',
    15: '.eRrnnnnnkkknnnnrRe.',
    16: '.eRr4nnnnwwwnnnn4Re.',
    17: '..Rr4.nnnnnnnnn.4R..',
    18: '..rr..nnnnnnnnn..r..',
  }),
  piernasZeal0: L({
    19: '......nn11.11nn.....',
    20: '......k11...11k.....',
    21: '......kkk...kkk.....',
  }),
  piernasZeal1: L({
    19: '......nn11..11nn....',
    20: '.....k11......11k...',
    21: '.....kkk......kkk...',
  }),
});
Object.assign(APARIENCIA, {
  zeal: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoZeal'], ['cuerpoZeal']], cabeza: [[], []], quieto: 'piernasZeal0', paso: 'piernasZeal1' },
});
Object.assign(GLIFOS, {
  manoInfierno: ['.R.R.R...', '.R.R.R.R.', '.RRRRR.R.', 'RRRRRRRR.', 'ReeeeeeR.', '.ReeeeR..', '..RRRR...', '...RR....', '..R..R...'],
  pozoSangre:   ['....e....', '...eRe...', '..eRRRe..', '.........', '..RRRRR..', '.RReeeRR.', 'RRReeeRRR', '.RRRRRRR.', '..RRRRR..'],
  festinSangre: ['q.......q', '.q.....q.', '..ReeeR..', '.RReeeRR.', '.RRRRRRR.', '.RqRRRqR.', '..RRRRR..', '...RRR...', '....R....'],
  sedArcana:    ['...ReR...', '..ReeeR..', '.ReeqeeR.', '.ReeeeeR.', '.RReeeRR.', '..RRRRR..', '...RRR...', '....q....', '...qqq...'],
});
Object.assign(FONDOS, { zeal: ['n', 'r'] });
Object.assign(OTROS, { orbeSangre: ['.RR.', 'ReRR', 'RRRe', '.RR.'],
  // Zeal: mano del infierno vista desde arriba (dedos hacia la derecha; se gira hacia donde barre)
  manoInfierno: ['......kkkkk...kkkkkk....', '....kkRRRRRkkkReRRRRkkk.', '...kRRRRRRRRRRRRRRRRRknk', '..kReRRRRRRRRkkkkkkkkkk.', '..kRRRRRRRRRkkReRRRRkkk.', '..kReRRRRRRRRRRRRRRRRknk', '..kRRRRRRRRRRkkkkkkkkkk.', '..kReRRRRRRRkkReRRRRkkk.', '..kRRRRRRRRRRRRRRRRRRknk', '...kRRRRRRRRRkkkkkkkkkk.', '...kkRRRRRRRRkReRRRkkk..', '.kkRRRRRRRRRRkRRRRRknk..', '.kRRRRRRRRRRkkkkkkkkk...', '.kRRRRRRRk..............', '..kkkkkkk...............'] });


// Lire ascendida (Seba 09-11, ulti «Ascensión élfica»): sin capucha, melena rubia que brilla, diadema de oro con gema verde,
// traje de elfa ascendida blanco con bordes verdes y dorados que le llega a los tobillos, y capa blanca y verde.
Object.assign(CAPAS, {
  peloAsc: L({
    5: '........qyyq........',
    6: '.......OyqyyyO......',
    7: '......OyyyyyyyO.....',
    8: '.....Oyy.....yO.....',
    9: '.....Oy......y......',
    10: '....Oyy.............',
    11: '....Oy..............',
    12: '....yO..............',
    13: '.....O..............',
  }),
  diademaAsc: L({ 7: '......yyyylyyy......' }),
  tunicaAsc: L({
    14: '......lqqqqqql......',
    15: '.....PlqyqqqqlP.....',
    16: '.....plqyqqqqlp.....',
    17: '......yyyylyyy......',
    18: '......lqqqqqql......',
    19: '......lqqGGqql......',
    20: '.......lqy.yql......',
  }),
  capaAsc: L({
    14: '.....lq.............',
    15: '....lqq.............',
    16: '....lqq.............',
    17: '...lqqq.............',
    18: '...lqqy.............',
    19: '...lqyq.............',
    20: '....ly..............',
  }),
});
Object.assign(APARIENCIA, {
  lireAsc: { back: [['carcaj', 'capaAsc'], ['carcaj', 'capaAsc']], cuerpo: [['tunicaAsc'], ['tunicaAsc']], cabeza: [['peloAsc', 'orejasElfa', 'diademaAsc'], ['peloAsc', 'orejasElfa', 'diademaAsc']] },
});
Object.assign(GLIFOS, {
  ascensionElfica: ['....y....', '...yqy...', '..y.l.y..', '.y..l..y.', 'l...l...l', '.l.lll.l.', '..l.l.l..', '....l....', '...lll...'],
});

// Seba (24-11, V10.4): Biteroi rediseñado — científico calvo y dañado, más oscuro: cráneo con cicatrices, gafas rajadas en la frente,
// un ojo quemado que brilla, sonrisa de dientes, bata oscura manchada y un frasco verde al pecho. Conserva la bomba con mecha (se dibuja aparte).
const BITEROI_GRANDE = [   // Seba (25-11, V10.5): 20×22, mismo alto que el Biteroi anterior (se quitó la fila vacía de arriba y una de la bata)
  [
    '........kkkk........',
    '......kk4444kk......',
    '.....k44434444k.....',
    '.....kbbkk4bbkk.....',
    '.....kckbkkbckk.....',
    '.....k44r4443k......',
    '.....k4kq44fk3k.....',
    '.....k44r44f43k.....',
    '.....k43r44443k.....',
    '......k4kqkqk3k.....',
    '......kk43334kk.....',
    '.....k1nk333kn1k....',
    '....kn1n2kkk2n1nk...',
    '...kn1nn2JuJ2nn1nk..',
    '...k4kn2nnnnn2nk4k..',
    '...k3kn2wnnrn2nk3k..',
    '....kkn2nnnnn2nkk...',
    '.....kn2nwnnn2nk....',
    '.....kn1n1kn1n1k....',
    '......knnk.knnk.....',
    '......knnk.knnk.....',
    '.....kwwwk.kwwwk....',
  ],
  [
    '........kkkk........',
    '......kk4444kk......',
    '.....k44434444k.....',
    '.....kbbkk4bbkk.....',
    '.....kckbkkbckk.....',
    '.....k44r4443k......',
    '.....k4kq44fk3k.....',
    '.....k44r44f43k.....',
    '.....k43r44443k.....',
    '......k4kqkqk3k.....',
    '......kk43334kk.....',
    '.....k1nk333kn1k....',
    '....kn1n2kkk2n1nk...',
    '...kn1nn2JuJ2nn1nk..',
    '...k4kn2nnnnn2nk4k..',
    '...k3kn2wnnrn2nk3k..',
    '....kkn2nnnnn2nkk...',
    '.....kn2nwnnn2nk....',
    '.....kn1n1kn1n1k....',
    '.....knnk...knnk....',
    '....knnk.....knnk...',
    '....kwwwk...kwwwk...',
  ],
  [
    '........kkkk........',
    '......kk4444kk......',
    '.....k44434444k.....',
    '.....kbbkk4bbkk.....',
    '.....kckbkkbckk.....',
    '.....k44r4443k......',
    '.....k4kq44fk3k.....',
    '.....k44r44f43k.....',
    '.....k43r44443k.....',
    '......k4kqkqk3k.....',
    '......kk43334kk.....',
    '.....k1nk333kn1k....',
    '....kn1n2kkk2n1nk...',
    '...kn1nn2JuJ2nn1nk..',
    '...k4kn2nnnnn2nk4k..',
    '...k3kn2wnnrn2nk3k..',
    '....kkn2nnnnn2nkk...',
    '.....kn2nwnnn2nk....',
    '.....kn1n1kn1n1k....',
    '......knnk.knnk.....',
    '.......knnkknnk.....',
    '......kwwwkwwwk.....',
  ]
];
function biteroiGrande(frame) { return grandeDe('bt' + frame, 20, 22, BITEROI_GRANDE[frame]); }
Object.assign(CAPAS, { cuerpoBiteroi: L({ 0: '......kk4444kk......', 1: '.....k44434444k.....', 2: '.....kbbkk4bbkk.....', 3: '.....kckbkkbckk.....', 4: '.....k44r4443k......', 5: '.....k4kq44fk3k.....', 6: '.....k44r44f43k.....', 7: '.....k43r44443k.....', 8: '......k4kqkqk3k.....', 9: '......kk43334kk.....', 10: '.....k1nk333kn1k....', 11: '....kn1n2kkk2n1nk...', 12: '...kn1nn2JuJ2nn1nk..', 13: '...kn1n22JuJ22n1nk..', 14: '...k4kn2nnnnn2nk4k..', 15: '...k3kn2wnnrn2nk3k..', 16: '....kkn2nnnnn2nkk...', 17: '.....kn2nwnnn2nk....', 18: '.....kn1n1kn1n1k....', 19: '......knnk.knnk.....', 20: '......knnk.knnk.....', 21: '.....kwwwk.kwwwk....' }) });
APARIENCIA.biteroi = { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoBiteroi'], ['cuerpoBiteroi']], cabeza: [[], []] };
// Seba (24-11, V10.4): mina nueva — carcasa remachada medio enterrada, con foco rojo
OTROS.minaB = ['....kkkk....', '..kk1ee1kk..', '.k12211221k.', 'k1232332321k', 'k1222222221k', '.k111kk111k.', '..kkk..kkk..'];
