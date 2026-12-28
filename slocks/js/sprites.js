// Paleta y dibujos. Cada caracter de un sprite es un color de la paleta; '.' es transparente.
const PALETA = {
  tinta:'#1a1424', noche:'#2b2340',
  piedra0:'#3d3a4f', piedra1:'#5b5872', piedra2:'#8a87a0', piedra3:'#c2bfd1',
  madera0:'#3e2416', madera1:'#6b3f22', madera2:'#9c6334',
  pergamino0:'#c9a46a', pergamino1:'#ead7a4', pergamino2:'#fff4d6',
  oro0:'#8a5a12', oro1:'#d99a1e', oro2:'#ffd34d',
  carmesi0:'#5e1424', carmesi1:'#a8233a', carmesi2:'#e3485a',
  bosque0:'#1f3d2a', bosque1:'#3f7a3a', bosque2:'#7fbf4f',
  acero0:'#2c4766', acero1:'#4f7fb0', acero2:'#9cc8e8',
  antorcha:'#ff8a2b', magia:'#b66cff',
};
const P = PALETA;
const CLAVE = {
  k:P.tinta, n:P.noche, 1:P.piedra0, 2:P.piedra1, 3:P.piedra2, 4:P.piedra3,
  a:P.madera0, b:P.madera1, c:P.madera2, p:P.pergamino0, q:P.pergamino1, r:P.pergamino2,
  x:P.oro0, y:P.oro1, z:P.oro2, d:P.carmesi0, e:P.carmesi1, f:P.carmesi2,
  g:P.bosque0, h:P.bosque1, i:P.bosque2, s:P.acero0, t:P.acero1, u:P.acero2,
  A:P.antorcha, M:P.magia,
};

// Simbolos de los carretes: 14x14, el contorno de tinta se agrega solo (quedan de 16x16).
const SPRITES = {
pan:`
..............
..............
....cccc......
..ccppppcc....
.cpqqppppccc..
.cpqpbpppbpcc.
cppppbppbbppcb
cpppbpppbpppcb
cppbppppbppccb
ccppppppppcccb
bccccccccccbbb
.bbbbbbbbbbbb.
..............
..............`,
manzana:`
.......bb.....
......bb.ii...
......b.iih...
..eee.b.eee...
.efffeeeeeee..
efrffeeeeeeed.
efrfeeeeeeeed.
effeeeeeeeeed.
eeeeeeeeeeedd.
eeeeeeeeeeedd.
.eeeeeeeeedd..
.deeeeeeeddd..
..dddeedddd...
...dd..ddd....`,
jarra:`
..rrr.rrrr....
.rrrrrrrrrq...
.rrrrrrrrqq...
.qrrqrrqrqq...
.cccccccccbbb.
.4333333221.bb
.ccbccbcbbb..b
.ccbccbcbbb..b
.ccbccbcbbb..b
.ccbccbcbbb.bb
.4333333221bb.
.ccbccbcbbb...
.ccbccbcbbb...
..bbbbbbbb....`,
llave:`
....zzzzzy....
...zzy..zzy...
...zy....zy...
...zy....zy...
...zzy..zyy...
....zzzzyy....
......zy......
......zy......
......zy......
......zyzzy...
......zy.xy...
......zyzzy...
......zyxx....
......yx......`,
moneda:`
....yyyyyy....
..yyzzzzzzyy..
.yzzrrzzzzzyx.
.yzrzyyyyzzyx.
yzzzyzzzzyzzyx
yzrzyzyyzyzzyx
yzzzyzyyzyzzyx
yzzzyzyyzyzzyx
yzzzyzzzzyzzyx
yzzzzyyyyzzzyx
.yzzzzzzzzzyx.
.yyzzzzzzzyyx.
..xyyyyyyyxx..
....xxxxxx....`,
hongo:`
.....eeee.....
...eeffeeee...
..effrrfeeee..
.efffrrfeerre.
.effffeeeerre.
eeffeeeeeeeeed
eerreeeerreeed
eerreeeerreedd
.dddddddddddd.
....qrrqqp....
....qrrqqp....
....qrrqpp....
...qrrqqqpp...
....pppppp....`,
hoja:`
..........iii.
.......iiiiih.
.....iiiiihih.
....iiiiihihh.
...iiiiihihhh.
..iiiiihihhhh.
..iiihhihhhh..
..iihhihhhhg..
..ihhihhhhg...
..hhihhhhg....
..hihhhgg.....
..ighgg.......
.bb...........
bb............`,
gema:`
..............
...uuuuuuuu...
..urruuttttt..
.urruutttttts.
urruuuttttttss
uuuuuuttttttss
.tuuuuttttsss.
..tuuuttttss..
...tuuttsss...
....tuttss....
.....tuss.....
......ts......
..............
..............`,
escudo:`
33333333333332
3eeeeeerrrrrr2
3effeeerrrrqq2
3efeeeerrrrqq2
3efeeeerrrrqq2
3eeeeeerrrrqq2
3rrrrrreeeeed2
3rrrrrreeeeed2
3rrrrrreeeeed2
.3rrrrreeeed2.
.3rrrrreeeed2.
..3rrrreeed2..
...33rreed2...
.....3322.....`,
yelmo:`
....ffee......
..ffeeeeee....
...44433eed...
..444433332d..
.44443333322..
.44433333322..
.44433333322..
.kkkkkkkkkk2..
.4kkk3kkkk22..
.44433333322..
.44k3k3k3322..
.44k3k3k3322..
..4433333322..
...22222222...`,
espada:`
...........444
..........4443
.........4443.
........4443..
.......4443...
......4443....
.....4443.....
yy..4443......
.yy4443.......
..yz43........
..cyyy........
.cb..yy.......
ecb...y.......
ee............`,
calavera:`
....rrrrrr....
..rrrrrrrrqq..
.rrrrrrrrrqqp.
.rrrrrrrrrqqp.
rrrrrrrrrrrqpp
rrkkkrrkkkrqpp
rrkkkrrkkkrqpp
rrkekrrkekqqpp
.rrrrkkrrrqpp.
..rrrkkrrqpp..
...rrrrrqpp...
...rkrkrkqp...
...rkrkrkqp...
....qqqqpp....`,
vela:`
......A.......
......A.......
.....AzA......
.....zrA......
.....zrz......
......k.......
....rrrrqp....
....rqrrqp....
....rrrrqp....
....rrrrqp....
....rrrrqp....
.yyyyyyyyyyyy.
..xyyyyyyyyx..
....xxxxxx....`,
corona:`
..............
......ff......
z.....ff.....z
zz...zzzz...zy
zzz..zzzz..zzy
zrzzzzzzzzzzyy
zrzzzzzzzzzzyy
zrzeezzuuzeeyy
zzzeezzuuzeeyy
zzzzzzzzzzzyyy
yyyyyyyyyyyyyx
xxxxxxxxxxxxxx
..............
..............`,
pocion:`
.....bccb.....
.....bccb.....
....uuuuut....
.....unnt.....
.....unnt.....
....uunntt....
...uMMMMMMt...
..uMrMMMMMMt..
.uMrMMMMMMMMt.
.uMrMMMMMrMMt.
.uMMMMMMMMMMt.
.uMMMrMMMMMMt.
..uMMMMMMMMt..
...tttttttt...`,
libro:`
..............
.yyeeeeeeeeyyq
.yeeeeeeeeeeyq
.eeeeezzeeeeeq
.eeeezrrzeeeeq
.eeezrMMrzeeeq
.eeezrMMrzeeeq
.eeeezrrzeeeeq
.eeeeezzeeeeeq
.yeeeeeeeeeeyq
.yyeeeeeeeeyyq
.ddddddddddddq
.qqqqqqqqqqqqq
.dddddddddddd.`,
orbe:`
....MMMMMM....
..MMMrrMMMMM..
.MMrrMMMMMMMn.
.MrrMMMzMMMMn.
MMrMMMzzzMMMnn
MMMMzzzzzzzMnn
MMMMMzzzzzMMnn
MMMMMzzMzzMMnn
.MMMMzMMMzMMn.
..MMMMMMMMnn..
...nnnnnnnn...
..yyzzzzzyyx..
..xyyyyyyyyx..
.xxxxxxxxxxxx.`,
cereza:`
.........bbb..
.......bbb.iii
......bb.iiih.
.....bb.b.hh..
....bb..b.....
...bb...bb....
..eeee...b....
.effeee..b....
efrfeeedeeee..
effeeeeeffeee.
eeeeeedefrfeee
.eeeedeeffeeed
..dddd.eeeeedd
........ddddd.`,
limon:`
..............
.........ii...
.......iiih...
....zzzzzhyy..
..zzzzzzzzzyy.
.zzrrzzzzzzzyy
.zrrzzzzzzzzyy
zzrzzzzzzzzzyx
zzzzzzzzzzzyyx
.zzzzzzzzzyyx.
.yzzzzzzzyyyx.
yyyyyyyyyyxx..
yy.xxxxxxx....
..............`,
uva:`
......bb......
.....bb.iii...
.....b.iiiih..
..MMMbMMMhhh..
.MrMMMrMMMMMn.
.MMMnMMMnMMMn.
..MMMnMMMnMn..
.nMrMMMrMMMn..
..MMMnMMMnn...
...MMMnMMMn...
...MrMMMrMn...
....MMMnMn....
.....MMMn.....
......Mn......`,
sandia:`
..............
e............e
eee........eee
heeeeeeeeeeeeh
ieefeeeeeefeei
hieeekeekeeeih
hreeekeekeeerh
.hreeeeeeeerh.
.hireeekeerih.
..hirreerrih..
...hhirrihh...
....ghhhhg....
......gg......
..............`,
corazon:`
.fff...eee.
fffff.eeeee
frrffeeeeed
frffeeeeeed
fffeeeeeeed
.feeeeeeed.
..eeeeeed..
...eeeed...
....eed....
.....d.....`,
corazonVacio:`
.111...111.
11111.11111
11111111111
11111111111
11111111111
.111111111.
..1111111..
...11111...
....111....
.....1.....`,
mago:`
............ttt...........
...........tttss..........
..........uttts...........
..........utttss..........
.........uttttts..........
.........utzttts..........
........uttzzttss.........
........utttztttss........
.......uttttttttss........
.......yyyyzzzyyyx........
...uuutttttttttttttsss....
..tttttttttttttttttttsss..
......qqqqqqqqqqqqpp......
......rqqqqqqqqqqqqp......
......rqqqqqqqqqqqqp......
......rrqqqqppqqqqrp......
......rrrqqqppqqqrrq......
.....trrrrrrrrrrrrrqs.....
....utrrrrrrrrrrrrrqss....
...uttrrrrrrrrrrrrqqsss...
..uttttrrrrrrrrrrqqtssss..
..uttttsrrrrrrrrqqstttss..
.qqtttttsrrrrrrqqstttsqq..
.qqttttttsrrrrqqstttssqq..
...uttttttsrrqqstttsss....
...utttttzztrqtttttsss....
..uttttttzzttttttttssss...
..yyyyyyyyyyyyyyyyyyxxx...`,
baston:`
..MMM..
.MrMMM.
.MMMMn.
.MMMnn.
..nnn..
..yzy..
...cb..
...cb..
...cb..
...cb..
...cb..
...cb..
...cb..
...cb..
...cb..
...cb..
...cb..
...cb..
...cb..
...cb..
...cb..`,
gato:`
..rr..................rq..
.rrrr................rrrq.
.rfrrr..............rrfrq.
.rffrrrrrrrrrrrrrrrrrffrq.
.rfrrrrrrrrrrrrrrrrrrrfrq.
rrrrrrrrrrrrrrrrrrrrrrrrrq
rrrrrrrrrrrrrrrrrrrrrrrrrq
rrrrrrrrrrrrrrrrrrrrrrrrrq
rrrrrrrrrrrrrrrrrrrrrrrrrq
rrrrrrrrrrrrrrrrrrrrrrrrrq
rrffrrrrrrrrrrrrrrrrrrffrq
rrffrrrrrrrrffrrrrrrrrffqq
.rrrrrrrrrrrrrrrrrrrrrrrq.
.rrrrrrrrrrrrrrrrrrrrrrqq.
..qrrrrrrrrrrrrrrrrrrrqq..
...ffeeeeeeeeeeeeeeeeed...
...deeeeeeezzzyeeeeeedd...
...rrrrrrrrzrzyrrrrrrqq...
..rrrrrrrrrzzkyrrrrrrrqq..
..rrrrrrrrrryyrrrrrrrrqq..
.rrrrrrryyyyyyyyrrrrrrrqq.
.rrrrrryzzzzzzzyxrrrrrrqq.
.rrrrrryzzxxxzzyxrrrrrrqq.
.rrrrrryzzzxzzzyxrrrrrrqq.
.rrrrrryzzxxxzzyxrrrrrrqq.
.qrrrrryyzzzzzyyxrrrrrqqq.
.qqrrrqqyyyyyyyxqqrrrrqqq.
..qqqqqqqqqqqqqqqqqqqqqq..`,
pata:`
..rrrr..
.rrffrq.
.rfrrfq.
.rrffrq.
.rrffrq.
..rrrq..
..rrrq..
..rrrq..
..rrrq..
..rrrq..`,
diamantito:`
.uuuuu.
urruutt
uuuuttt
.uuttt.
..utt..
...t...`,
pastel:`
..............
..............
.....e........
....eee.......
...rrrrrrr....
..rrrrrrrrrr..
.rrqrrrqrrrqr.
.rrrrrrrrrrrr.
.cqcqcqcqcqcq.
.pppppppppppp.
..pppppppppp..
..cccccccccc..
..............
..............`,
estrella:`
.....z.....
.....z.....
....zzy....
....zzy....
zzzzrzzyyyy
.zzrzzzyyy.
..zzzzzyy..
..zzzzyyy..
.zzzy.yyyy.
.zy.....yx.`,
estrellaVacia:`
.....1.....
.....1.....
....111....
....111....
11111111111
.111111111.
..1111111..
..1111111..
.1111.1111.
.11.....11.`,
monedita:`
.yyy.
yzrzy
yzzzy
yzzyx
.yxx.`,
candado:`
...333...
..3...2..
..3...2..
.yyyyyyy.
.yzzyyyx.
.yzkkyyx.
.yyykyyx.
.yyyyyyx.
.xxxxxxx.`,
};

// Avatares recoloreados a partir del mago.
const recolor = (t, mapa) => t.replace(/[a-zA-Z0-9]/g, c => mapa[c] || c);
SPRITES.fuego = recolor(SPRITES.mago, { t: 'e', u: 'f', s: 'd', z: 'A' }); SPRITES.baston_fuego = recolor(SPRITES.baston, { M: 'A', r: 'z', n: 'e' });
SPRITES.dorado = recolor(SPRITES.mago, { t: 'y', u: 'z', s: 'x', z: 'r', y: 'e', x: 'd' }); SPRITES.baston_dorado = recolor(SPRITES.baston, { M: 'u', n: 't', c: 'z', b: 'y' });
SPRITES.baston_mago = SPRITES.baston;

const filas = s => s.trim().split('\n');
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// Matriz de colores con contorno de tinta de 1 px.
function matriz(nombre) {
  const f = filas(SPRITES[nombre]), h = f.length, w = f[0].length;
  const en = (x, y) => (f[y] && f[y][x] && f[y][x] !== '.') ? CLAVE[f[y][x]] : null;
  return Array.from({ length: h + 2 }, (_, y) => Array.from({ length: w + 2 }, (_, x) => {
    const c = en(x - 1, y - 1);
    if (c) return c;
    return en(x - 2, y - 1) || en(x, y - 1) || en(x - 1, y - 2) || en(x - 1, y) ? P.tinta : null;
  }));
}
// Duplica el tamano respetando las diagonales (Scale2x): no inventa colores fuera de la paleta.
function doble(m) {
  const g = (x, y) => (m[y] || [])[x] ?? null, r = [];
  m.forEach((fila, y) => {
    const a = [], b = [];
    fila.forEach((p, x) => {
      const A = g(x, y - 1), B = g(x + 1, y), C = g(x - 1, y), D = g(x, y + 1);
      a.push(C === A && C !== D && A !== B ? A : p, A === B && A !== C && B !== D ? B : p);
      b.push(D === C && D !== B && C !== A ? C : p, B === D && B !== A && D !== C ? D : p);
    });
    r.push(a, b);
  });
  return r;
}
function aCanvas(m) {
  const c = lienzo(m[0].length, m.length), g = c.getContext('2d');
  m.forEach((f, y) => f.forEach((col, x) => { if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } }));
  return c;
}
const cacheSprites = {};
// sprite('gema') mide 16x16; sprite('gema', 2) mide 32x32.
function sprite(nombre, escala = 1) {
  return cacheSprites[nombre + escala] ??= aCanvas(escala === 2 ? doble(matriz(nombre)) : matriz(nombre));
}

// Letra de pixeles 5x7: cada numero es una columna, bit 0 arriba.
const LETRAS = {
  '!':[0,0,95,0,0],'¡':[0,0,125,0,0],'%':[35,19,8,100,98],'+':[8,8,62,8,8],',':[0,80,48,0,0],'-':[8,8,8,8,8],'=':[20,20,20,20,20],
  '.':[0,96,96,0,0],'/':[32,16,8,4,2],':':[0,54,54,0,0],'?':[2,1,81,9,6],'¿':[48,72,69,64,32],
  0:[62,81,73,69,62],1:[0,66,127,64,0],2:[66,97,81,73,70],3:[33,65,69,75,49],4:[24,20,18,127,16],
  5:[39,69,69,69,57],6:[60,74,73,73,48],7:[1,113,9,5,3],8:[54,73,73,73,54],9:[6,73,73,41,30],
  '<':[8,20,34,65,0],'>':[0,65,34,20,8],
  A:[126,17,17,17,126],B:[127,73,73,73,54],C:[62,65,65,65,34],D:[127,65,65,34,28],E:[127,73,73,73,65],
  F:[127,9,9,9,1],G:[62,65,73,73,122],H:[127,8,8,8,127],I:[0,65,127,65,0],J:[32,64,65,63,1],
  K:[127,8,20,34,65],L:[127,64,64,64,64],M:[127,2,12,2,127],N:[127,4,8,16,127],O:[62,65,65,65,62],
  P:[127,9,9,9,6],Q:[62,65,81,33,94],R:[127,9,25,41,70],S:[70,73,73,73,49],T:[1,1,127,1,1],
  U:[63,64,64,64,63],V:[31,32,64,32,31],W:[63,64,56,64,63],X:[99,20,8,20,99],Y:[7,8,112,8,7],Z:[97,81,73,69,67],
};
if (typeof module !== 'undefined') module.exports = { PALETA, CLAVE, SPRITES, LETRAS, filas };
