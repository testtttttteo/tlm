// =====================================================================
//  DIBUJO EN PIXEL ART — el mundo se dibuja en un canvas de baja
//  resolución y el navegador lo agranda sin suavizar (escala entera).
//  1 píxel de juego = 2 unidades del mundo.
// =====================================================================





const ESC = 0.5;
// Íconos 5x5 de status sobre la cabeza (Seba 29-10). Aturdido, maldito y bomba ya tienen su dibujo grande.
const ICONOS_STATUS = [
  { bit: 64,       f: ['.kkk.', 'kvvvk', 'kkkkk', 'kvvvk', '.kkk.'] },   // silenciado: boca tachada
  { bit: 32,       f: ['..a..', '..a..', 'a.a.a', '.aaa.', '..a..'] },   // lento: flecha abajo
  { bit: 16,       f: ['..f..', '.ff..', '.fyf.', 'fyyyf', '.fff.'] },   // quemado
  { bit: 1024,     f: ['..a..', '.aA..', '.aqa.', 'aqqqa', '.aaa.'] },   // fuego azul
  { bit: 16777216, f: ['..l..', '.lll.', 'lllll', 'lqlll', '.lll.'] },   // envenenado: gota verde
  { bit: 256,      f: ['e...e', '.e.e.', '..e..', '.e.e.', 'e...e'] },   // vulnerable
];
const lerp = (a, b, t) => a + (b - a) * t;
function lerpAng(a, b, t) {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return a + d * t;
}
const idxAng = (a) => ((Math.round(a / (TAU / PASOS_ROT)) % PASOS_ROT) + PASOS_ROT) % PASOS_ROT;

// Ruido determinista (para el pasto)
function hash(x, y, s = 1) {
  let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

// ---------------------------------------------------------------------
//  Búfer de fotos con interpolación
// ---------------------------------------------------------------------
class StateBuffer {
  constructor() { this.list = []; }
  push(snap, t) {
    // V18.4: los tiempos son estrictamente crecientes (con el sello lógico del anfitrión puede haber repetidos o retrocesos tras una resincronización)
    const n = this.list.length;
    if (n && t <= this.list[n - 1].t) t = this.list[n - 1].t + 1;
    this.list.push({ t, s: snap, fired: false });
    while (this.list.length > 2 && t - this.list[1].t > 1000) this.list.shift();
  }
  latest() { return this.list.length ? this.list[this.list.length - 1].s : null; }
  clear() { this.list = []; }
  // V18.4: con extrap (solo invitados) y sin la siguiente foto, se extrapola hasta EXTRAP_MAX ms con la velocidad de las dos últimas fotos y luego se mantiene (antes k = 0 congelaba)
  sample(rt, onEvent, extrap) {
    const L = this.list;
    if (!L.length) return null;
    for (const e of L) if (!e.fired && e.t <= rt) { e.fired = true; for (const ev of e.s.ev || []) onEvent(ev); }
    let a = L[0], b = L[0], i0 = -1;
    for (let i = L.length - 1; i >= 0; i--) if (L[i].t <= rt) { a = L[i]; b = L[i + 1] || L[i]; i0 = i; break; }
    let kmax = 1;
    // revisión: solo con dos fotos separadas al menos 30 ms (fotos casi pegadas, de una ráfaga, darían velocidades enormes) y como mucho 2,5 veces el tramo
    if (extrap && i0 > 0 && i0 === L.length - 1 && L[i0].t - L[i0 - 1].t >= 30 && L[i0].t - L[i0 - 1].t <= 200) {
      a = L[i0 - 1]; b = L[i0]; kmax = Math.min(2.5, 1 + StateBuffer.EXTRAP_MAX / (b.t - a.t));
    }
    const span = b.t - a.t;
    const k = span > 0 ? Math.min(kmax, Math.max(0, (rt - a.t) / span)) : 0;
    const k1 = Math.min(1, k);   // ángulos, zonas y radio no se extrapolan
    const kg = (q0, q1, p0, p1) => k > 1 && Math.abs(p0 - q0) + Math.abs(p1 - q1) > 50 ? 1 : k;   // un salto grande (dash, blink, teletransporte; caminar son ~22 por foto) no se extrapola
    const pa = new Map(a.s.p.map(p => [p[0], p]));
    const players = b.s.p.map(pb => {
      const q = pa.get(pb[0]) || pb;
      return { id: pb[0], x: lerp(q[1], pb[1], kg(q[1], q[2], pb[1], pb[2])), y: lerp(q[2], pb[2], kg(q[1], q[2], pb[1], pb[2])), hp: pb[3], mh: pb[4], f: Math.cos(q[5] - pb[5]) < 0.2 ? pb[5] : lerpAng(q[5], pb[5], k1), flags: pb[6], cd: pb.slice(7, 12), ack: pb[12], cargas: pb[13], ulti: pb[14], pas: pb[pb.length - 1] || 0, esc: pb[15] || 0, salto: pb[17] || 0, f2: pb[18] || 0, ex: pb[20] || 0, cp: pb[21] || 0, f3: pb[23] || 0, av: pb[24] || 0, vn: pb[25] || 0, rs: pb[26] || 0, cc: pb[27] || 0, cq: pb[28] || 0, fp: pb[29] || 0, mc: pb[30] || 0, gv: pb[31] || 0, vx: pb[32] || 0, vy: pb[33] || 0, lq: pb[34] || 0, md: pb[35] || 0, f4: pb[36] || 0, mcuenta: pb[37] || 0, mseg: pb[38] || 0, mfin: (pb[39] ?? -1), zc: pb[40] || 0, zf: pb[41] || 0, zg: pb[42] || 0, ze: pb[43] || 0, sd: pb[44] || 0, sds: pb[45] || 0, lc: pb[46] || 0, lr: pb[47] || 0, la: pb[48] || 0, le: pb[49] || 0, ga: pb[50] || 0, om: pb[51] ? { x: pb[52], y: pb[53] } : null, oe: pb[54] || 0, og: pb[55] || 0, kp: pb[56] || 0, ka: pb[57] || 0, kb: pb[58] || 0, ku: pb[59] || 0, ko: pb[60] || 0, gb: pb[61] || 0, gh: pb[62] || 0, gu: pb[63] || 0, gr: pb[64] || 0, bb: pb[65] || 0, sm: pb[66] || 0, rn: pb[67] || 0, zn: pb[68] || 0, rc: pb[69] || 0, xa: pb[70] || 0, xa2: pb[71] || 0, kk: pb[72] || 0, bp: pb[73] || 0, k3: pb[74] || 0, k4: pb[75] || 0, ar: pb[76] || 0, ar2: pb[77] || 0, el: pb[78] || 0, omh: pb[79] || 0, hz: pb[80] || 0, pp: pb[81] || 0, az: pb[82] || 0, ju: pb[83] || 0, zk: pb[84] || 0, ny: pb[85] || 0, mi: pb[86] || 0, to: pb[87] || 0, mA: pb[88] || 0, mAp: pb[89] || 0, ak: pb[90] || 0, ik: pb[91] || 0, ikk: pb[92] || 0, rk: pb[93] || 0, rkk: pb[94] || 0, rkA: pb[95] || 0, rkB: pb[96] || 0, hm: pb[97] || 0, hmA: pb[98] || 0, hmN: pb[99] || 0, mya: pb[100] || 0, ron: pb[101] || 0, ronk: pb[102] || 0, ronA: pb[103] || 0, ronCp: pb[104] || 0, any: pb[105] || 0, cla: pb[108] || 0, par: pb[110] || 0, pes: pb[111] || 0, mop: pb[109] || 0, hen: pb[106] || 0, buk: pb[107] || 0, my: pb[22] || 0, ua: lerpAng(q[19] || pb[19] || 0, pb[19] || 0, k1) };   // ua suavizado entre fotos
    });
    const ua = new Map((a.s.u || []).map(u => [u[0], u]));
    const units = (b.s.u || []).map(ub => {
      const q = ua.get(ub[0]) || ub;
      return { id: ub[0], kind: ub[1], x: lerp(q[2], ub[2], kg(q[2], q[3], ub[2], ub[3])), y: lerp(q[3], ub[3], kg(q[2], q[3], ub[2], ub[3])), hp: ub[4], mh: ub[5], owner: ub[6], f: ub[7], flags: ub[8], resta: ub[9], tipo: ub[10], elite: ub[11] };
    });
    const pra = new Map(a.s.pr.map(p => [p[0], p]));
    const projs = b.s.pr.map(pb => {
      const q = pra.get(pb[0]);
      return { id: pb[0], x: q ? lerp(q[1], pb[1], kg(q[1], q[2], pb[1], pb[2])) : pb[1], y: q ? lerp(q[2], pb[2], kg(q[1], q[2], pb[1], pb[2])) : pb[2], spr: pb[3], c: pb[4], a: pb[5], owner: pb[6] };
    });
    // Seba (05-12): lo que viaja como zona (orbe de Hamsa, botellas, barriles…) se interpola entre cuadros, igual que los jugadores: se mueve fluido
    const za = new Map((a.s.z || []).map(z => [z[0], z])), zl = (z, i) => { const q = za.get(z[0]); return q && Math.abs(q[1] - z[1]) + Math.abs(q[2] - z[2]) < 90 ? lerp(q[i], z[i], k1) : z[i]; };
    const zones = (b.s.z || []).map(z => ({ id: z[0], x: zl(z, 1), y: zl(z, 2), r: z[3], kind: z[4], prog: z[5], a: z[6], w: z[7], ox: z[8], oy: z[9], owner: z[10] || 0, rev: z[12] || 0, oculto: z[11] || 0 }));
    return { players, units, projs, zones, ar: lerp(a.s.ar, b.s.ar, k1), vc: b.s.vc || null, bd: b.s.bd || null, sa: b.s.sa || null, as: b.s.as || null, hpt: b.s.hpt || null, zo: b.s.zo || null };
  }
}

StateBuffer.EXTRAP_MAX = 100;   // V18.4: ms máximos de extrapolación

// V18.4: reloj del invitado. Estima el desfase con el anfitrión como un mínimo suavizado de (llegada − ts) y sella cada foto con
// ts + desfase: la foto queda en la línea de tiempo del anfitrión (sin el jitter de la red) y el retraso de dibujo se adapta al jitter medido.
// Si la foto no trae ts (anfitrión viejo) se usa la hora de llegada y el retraso fijo de antes (110 ms).
const RELOJ = {
  RETRASO_FIJO: 110, MIN: 70, MAX: 200,
  reset() { this.off = null; this.win = []; this.jit = 0; this.intv = 1000 / 15; this.ultTs = null; this.conTs = false; this.delay = this.RETRASO_FIJO; },
  estampar(msg, llegada) {
    if (!Number.isFinite(msg.ts)) return llegada;
    this.conTs = true;
    const d = llegada - msg.ts;
    if (this.off !== null && d - this.off > 300) { this.win = []; this.off = null; }   // salto grande (el anfitrión se resincronizó): empezar de nuevo
    this.win.push(d);
    if (this.win.length > 60) this.win.shift();    // ~4 s de fotos
    let m = Infinity; for (const v of this.win) if (v < m) m = v;
    this.off = this.off === null || m < this.off ? m : this.off + (m - this.off) * 0.1;   // baja de inmediato, sube despacio
    const j = Math.max(0, d - this.off);
    this.jit += (j - this.jit) * (j > this.jit ? 0.5 : 0.03);   // sigue los picos y los olvida con calma
    if (this.ultTs !== null) { const dt = msg.ts - this.ultTs; if (dt > 0 && dt < 120) this.intv += (dt - this.intv) * 0.1; }   // dt < 120: solo fotos de combate (las de 200 ms del menú no cuentan)
    this.ultTs = msg.ts;
    return msg.ts + this.off;
  },
  // retraso de dibujo: ~1,25 intervalos de foto + 1,5 × jitter medido, entre MIN y MAX; se acerca despacio para no deformar el movimiento
  retraso(dtMs) {
    if (!this.conTs) return this.RETRASO_FIJO;
    const obj = Math.min(this.MAX, Math.max(this.MIN, this.intv * 1.25 + this.jit * 1.5));
    const paso = (obj > this.delay ? 0.1 : 0.05) * dtMs;
    this.delay += Math.max(-paso, Math.min(paso, obj - this.delay));
    return this.delay;
  },
};
RELOJ.reset();

// ---------------------------------------------------------------------
//  Árboles y arena (se generan una sola vez)
// ---------------------------------------------------------------------
function generarArbol(semilla, dither = false) {
  const W = 52, H = 50;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const m = Array.from({ length: H }, () => Array(W).fill(null));
  // tronco
  for (let y = 34; y < 47; y++) for (let x = 22; x < 30; x++) m[y][x] = x < 24 ? CHAR.W : x > 27 ? CHAR.w : CHAR.m;
  for (let x = 19; x < 33; x++) if (hash(x, 47, semilla) > 0.3) m[47][x] = CHAR.w;
  // copa: unión de círculos
  const blobs = [[26, 20, 17], [16, 24, 11], [36, 24, 11], [21, 12, 10], [32, 13, 10], [26, 30, 10]];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let dentro = false, nx = 0, ny = 0;
    for (const [bx, by, br] of blobs) {
      const d = Math.hypot(x - bx, y - by);
      if (d < br) { dentro = true; nx = (x - bx) / br; ny = (y - by) / br; break; }
    }
    if (!dentro) continue;
    const luz = -nx * 0.6 - ny * 0.8 + (hash(x, y, semilla) - 0.5) * 0.5;
    m[y][x] = luz > 0.55 ? CHAR.l : luz > -0.15 ? CHAR.G : CHAR.g;
    if (luz > 0.75 && hash(x, y, semilla + 7) > 0.7) m[y][x] = CHAR.q === m[y][x] ? CHAR.l : CHAR.l;
  }
  // contorno
  const out = m.map(r => r.slice());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (m[y][x]) continue;
    if ((m[y - 1] && m[y - 1][x]) || (m[y + 1] && m[y + 1][x]) || m[y][x - 1] || m[y][x + 1]) out[y][x] = PALETA.tinta;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!out[y][x]) continue;
    if (dither && y < 38 && (x + y) % 2 === 0) continue;
    g.fillStyle = out[y][x]; g.fillRect(x, y, 1, 1);
  }
  return c;
}

// Ruido suave (interpolado) para manchas grandes
function vnoise(x, y, escala, s) {
  const gx = x / escala, gy = y / escala;
  const x0 = Math.floor(gx), y0 = Math.floor(gy), fx = gx - x0, fy = gy - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash(x0, y0, s), b = hash(x0 + 1, y0, s), c = hash(x0, y0 + 1, s), d = hash(x0 + 1, y0 + 1, s);
  return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy;
}

function generarArena() {
  const R = CONFIG.RADIO_ARENA * ESC;
  const M = 360; // bosque alrededor: cubre la vista aunque estés pegado al borde
  const S = Math.ceil((R + M) * 2);
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d');
  const img = g.createImageData(S, S);
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const col = {}; for (const [k, v] of Object.entries(CHAR)) col[k] = hex(v);
  const C = S / 2;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.hypot(x - C, y - C);
    const n = hash(x, y, 3);
    let k;
    if (d < R - 5) {
      const mancha = vnoise(x, y, 18, 5);
      const tierra = vnoise(x, y, 22);
      k = mancha > 0.72 ? 'l' : 'G';
      if (mancha > 0.68 && mancha <= 0.72) k = ((x + y) & 1) ? 'l' : 'G';      // borde tramado
      if (n < 0.025) k = 'g';
      else if (n > 0.975) k = k === 'l' ? 'G' : 'l';      // briznas
      if (tierra > 0.84) k = tierra > 0.87 ? 'm' : (((x + y) & 1) ? 'm' : k);
      if (tierra > 0.9 && n < 0.15) k = 'W';
      if (n > 0.9985) k = ['e', 'y', 'q', 'v'][Math.floor(hash(x, y, 11) * 4)]; // flores
    } else if (d < R + 2) {
      k = n > 0.25 ? 'm' : 'W';
    } else {
      k = n > 0.9 ? 'G' : n > 0.25 ? 'g' : 'k';
    }
    const [r, gg, b] = col[k];
    const i = (y * S + x) * 4;
    img.data[i] = r; img.data[i + 1] = gg; img.data[i + 2] = b; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const piedra = spriteSimple(['.23.', '2334', '1223'], {});
  for (let i = 0; i < 22; i++) {
    const a = hash(i, 1, 21) * TAU, rr = hash(i, 2, 21) * (R - 30);
    g.drawImage(piedra, Math.round(C + Math.cos(a) * rr), Math.round(C + Math.sin(a) * rr));
  }
  // Bosque denso alrededor del claro
  const arboles = [generarArbol(11), generarArbol(23), generarArbol(37)];
  const borde = [];
  for (let anillo = 0; anillo < 9; anillo++) {
    const rr0 = R + 16 + anillo * 36;
    const n = Math.round((TAU * rr0) / 30);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + hash(i, anillo, 4) * 0.08 + anillo * 0.37;
      const rr = rr0 + hash(i, anillo, 6) * 20;
      const x = C + Math.cos(a) * rr, y = C + Math.sin(a) * rr;
      if (x < -30 || y < -30 || x > S + 30 || y > S + 30) continue;
      borde.push([x, y, i + anillo]);
    }
  }
  borde.sort((a, b) => a[1] - b[1]);
  for (const [x, y, i] of borde) g.drawImage(arboles[i % 3], Math.round(x - 26), Math.round(y - 40));
  return { canvas: c, C };
}

// ---------------------------------------------------------------------
//  Pueblo saqueado (mundo 1 del PvE)
// ---------------------------------------------------------------------
function generarCasa(semilla, quemada) {
  const W = 46, H = 42;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const m = Array.from({ length: H }, () => Array(W).fill(null));
  const techo = quemada ? ['1', '2', 'w'] : ['r', 'R', 'e'];
  // techo a dos aguas
  for (let y = 0; y < 18; y++) {
    const ancho = 8 + y * 1.25;
    for (let x = 0; x < W; x++) {
      const dx = Math.abs(x - W / 2);
      if (dx > ancho / 2 + 6) continue;
      const lado = x < W / 2 ? 1 : 0;
      let k = lado ? techo[1] : techo[0];
      if (y % 4 === 3) k = techo[0];
      if (lado && y % 4 === 0 && hash(x, y, semilla) > 0.6) k = techo[2];
      if (quemada && hash(x, y, semilla + 3) > 0.82) k = 'k';
      m[y][x] = CHAR[k];
    }
  }
  // paredes de entramado
  for (let y = 18; y < 40; y++) for (let x = 6; x < W - 6; x++) {
    let k = x < 10 ? 'P' : 'p';
    if (y === 18 || y === 39 || x === 6 || x === W - 7 || x === W / 2 || (y === 28 && x % 2 === 0)) k = 'W';
    if ((x - y) % 9 === 0 && y < 28) k = 'W';
    if (quemada && hash(x, y, semilla) > 0.85) k = '2';
    m[y][x] = CHAR[k];
  }
  // puerta y ventana
  for (let y = 30; y < 40; y++) for (let x = W / 2 - 3; x < W / 2 + 3; x++) m[y][x] = CHAR[y === 30 ? 'w' : 'm'];
  for (let y = 21; y < 26; y++) for (let x = 11; x < 17; x++) m[y][x] = CHAR[quemada ? (hash(x, y, 9) > 0.5 ? 'f' : 'y') : (x === 14 || y === 23 ? 'W' : 'b')];
  for (let y = 21; y < 26; y++) for (let x = W - 17; x < W - 11; x++) m[y][x] = CHAR[quemada ? 'f' : (x === W - 14 || y === 23 ? 'W' : 'b')];
  // contorno
  const out = m.map(r => r.slice());
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (m[y][x]) continue;
    if ((m[y - 1] && m[y - 1][x]) || (m[y + 1] && m[y + 1][x]) || m[y][x - 1] || m[y][x + 1]) out[y][x] = PALETA.tinta;
  }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (out[y][x]) { g.fillStyle = out[y][x]; g.fillRect(x, y, 1, 1); }
  return c;
}

function generarPueblo() {
  const R = CONFIG.RADIO_ARENA * ESC;
  const M = 360;
  const S = Math.ceil((R + M) * 2);
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const g = c.getContext('2d');
  const img = g.createImageData(S, S);
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const col = {}; for (const [k, v] of Object.entries(CHAR)) col[k] = hex(v);
  const C = S / 2;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const d = Math.hypot(x - C, y - C);
    const n = hash(x, y, 5);
    let k;
    if (d < R * 0.42) {
      // plaza empedrada: adoquines de 6x4 desplazados por fila
      const fila = Math.floor(y / 4), cx = (x + (fila % 2) * 3) % 6, cy = y % 4;
      k = cx === 0 || cy === 0 ? '1' : (hash(Math.floor((x + (fila % 2) * 3) / 6), fila, 2) > 0.5 ? '3' : '2');
      if (n > 0.97) k = '4';
      if (vnoise(x, y, 14, 8) > 0.86 && cx && cy && ((x + y) & 1)) k = '1'; // hollín tramado
    } else if (d < R - 5) {
      // tierra pisada con pasto ralo y caminos
      const ang = Math.atan2(y - C, x - C);
      const camino = Math.min(...[0, 1, 2, 3].map(i => Math.abs(((ang - i * Math.PI / 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI))) * d < 14;
      const pasto = vnoise(x, y, 16, 4);
      k = camino ? (n > 0.5 ? 'm' : 'p') : pasto > 0.62 ? (n > 0.3 ? 'G' : 'g') : (n > 0.4 ? 'W' : 'm');
      if (!camino && pasto > 0.58 && pasto <= 0.62) k = ((x + y) & 1) ? 'G' : 'W';
      if (n > 0.995) k = '3';
    } else if (d < R + 2) k = n > 0.3 ? '2' : '1';
    else k = n > 0.85 ? 'g' : n > 0.3 ? 'W' : 'w';
    const [r, gg, b] = col[k];
    const i = (y * S + x) * 4;
    img.data[i] = r; img.data[i + 1] = gg; img.data[i + 2] = b; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  // pozo en la plaza
  const pozo = spriteSimple(['..2222..', '.233332.', '23nnnn32', '2nnbbnn2', '2nnnnnn2', '.233332.', '..2222..']);
  g.drawImage(pozo, C - 4, C + 70 - 4);
  // casas alrededor (algunas en llamas)
  const casas = [], fuegos = [];
  for (let anillo = 0; anillo < 6; anillo++) {
    const rr0 = R + 26 + anillo * 40;
    const n = Math.round((TAU * rr0) / 52);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + anillo * 0.4;
      const quemada = hash(i, anillo, 77) > 0.62;
      casas.push([C + Math.cos(a) * rr0, C + Math.sin(a) * rr0, i * 7 + anillo, quemada]);
    }
  }
  casas.sort((a, b) => a[1] - b[1]);
  const plantillas = [generarCasa(3, false), generarCasa(9, false), generarCasa(5, true), generarCasa(11, true)];
  for (const [x, y, s, q] of casas) {
    g.drawImage(plantillas[(q ? 2 : 0) + (s % 2)], Math.round(x - 23), Math.round(y - 34));
    if (q) fuegos.push([x - C, y - C - 30, s]);
  }
  return { canvas: c, C, fuegos };
}

// ---------------------------------------------------------------------
//  Renderizador
// ---------------------------------------------------------------------
// V18.4: duración (s) de cada evento visual, por clave `ev.k` (movida fuera de addEvent sin cambiar claves ni valores)
const DUR_EVENTO = {
  killTakichi: 2.1,
  gestoRonin: 0.35,
  puaRonin: 0.45,
  latigoRoninSale: 0.25,
  latigoRoninGolpe: 0.45,
  canalArenaRoninIni: 0.4,
  arenaRoninSeVa: 0.7,
  arenaRoninAbre: 0.8,
  arenaRoninCierra: 0.6,
  curaCopiaMaya: 0.5,
  copiaMayaSale: 0.45,
  rompeTeteraMaya: 0.55,
  pedazoMayaPega: 0.75,
  jarronesMayaSuben: 0.4,
  jarronMayaSale: 0.35,
  rompeJarronMaya: 0.75,
  fantasmaMayaCura: 0.6,
  fantasmaMayaPega: 0.5,
  salvaMaya: 1.1,
  reservaMayaLista: 0.6,
  sentenciaReukCierra: 0.5,
  sentenciaReukIni: 0.4,
  sentenciaReukSilencia: 0.5,
  saetaHamsaSale: 0.2,
  orbeHamsaSale: 0.3,
  orbeHamsaGolpe: 0.35,
  saltoHamsa: 0.45,
  rayoHamsaSale: 0.35,
  rayoHamsaGolpe: 0.35,
  impulsoHamsa: 0.6,
  botinHamsa: 0.8,
  caeReuk: 0.35,
  avanceReukIni: 0.3,
  avanceReuk: 0.32,
  vulneraReuk: 0.5,
  parryReukIni: 0.3,
  parryReuk: 0.4,
  filoReukGolpe: 0.45,
  corteReukIni: 0.45,
  corteReuk: 0.6,
  saltoReuk: 0.4,
  ondaReukSale: 0.7,
  impulsoReuk: 0.4,
  bajaIkik: 0.3,
  tierraIkik: 2.5,
  entraTunelIkik: 0.55,
  saleTunelIkik: 0.6,
  martilloIkik: 0.46,
  escarbaIkik: 0.3,
  coronaIkik: 0.6,
  saltaIkik: 0.3,
  caeIkik: 0.5,
  marcaIkik: 0.35,
  ratasIkik: 0.7,
  vuelveRataIkik: 0.4,
  vuelveIkik: 0.6,
  mordidaIkik: 0.25,
  alzaIkik: 0.2,
  rayoArkion: 0.4,
  ondaArkion: 0.875,
  escudoArkion: 0.4,
  escudoArkionRoto: 0.5,
  escudoArkionIni: 0.3,
  corrupcionArkionIni: 0.4,
  ondaArkionIni: 0.4,
  punoArkion: 0.3,
  rodadaZeekAturde: 0.4,
  rodadaZeekSale: 0.35,
  rodadaZeekGolpe: 0.55,
  rodadaZeekChoca: 0.5,
  columnaZeekSale: 0.4,
  alientoZeekIni: 0.5,
  dardoJuiceGolpe: 0.5,
  clonAzkaSeVa: 0.5,
  fogonazoMiller: 0.18,
  golpeTon: 0.3,
  recargaMiller: 0.6,
  tiroMiller: 0.2,
  rodadaMillerSale: 0.3,
  rodadaMillerFin: 0.3,
  granadaMillerLanza: 0.3,
  granadaMillerBum: 0.6,
  apuntaMillerIni: 0.4,
  disparoMiller: 0.25,
  resacaTon: 0.6,
  tragoTon: 0.6,
  eructoTon: 0.6,
  pisaVinoTon: 0.4,
  barrilTonLanza: 0.3,
  barrilTonBum: 0.6,
  canalTonIni: 0.4,
  tandaTon: 0.3,
  botellaTonRompe: 0.6,
  frenaMuroNymora: 0.4,
  curaNymora: 0.6,
  truequeNymora: 0.6,
  unionNymora: 0.5,
  finUnionNymora: 0.6,
  muroNymora: 0.5,
  lanzaTruequeNymora: 0.3,
  petroleoZeek: 0.5,
  columnasZeek: 0.3,
  toxinaJuice: 0.6,
  contagioJuice: 0.6,
  pozoJuice: 0.5,
  nubeJuice: 0.5,
  lanzaFrascosJuice: 0.3,
  lanzaDardoJuice: 0.3,
  canalAzka: 0.45,
  corteAzka: 0.55,
  desenvaineAzka: 0.35,
  clonesAzka: 0.5,
  selloAzka: 0.5,
  petalosAzka: 0.7,
  ilusionAzka: 0.5,
  tajoClonAzka: 0.25,
  clonPippinSeVa: 0.6,
  lanzaOrbePippin: 0.25,
  lanzaBolsaPippin: 0.3,
  bolsaPippinCae: 0.55,
  aturdeBolsaPippin: 0.6,
  sueltaMonedaPippin: 0.5,
  tomaMonedaPippin: 0.6,
  preparaClonPippin: 0.3,
  clonPippin: 0.6,
  castigoClonPippin: 0.8,
  canalPippin: 0.4,
  lanzaNuggetPippin: 0.35,
  nuggetPippinCae: 0.7,
  rompeOroPippin: 0.8,
  tajoHazak: 0.3,
  tajoGiroHazak: 0.35,
  giroHazakIni: 0.4,
  furiaHazak: 0.7,
  furiaListaHazak: 0.6,
  golpeCimitarraHazak: 0.4,
  ejecutaHazak: 0.8,
  lanzaCimitarrasHazak: 0.35,
  atrapaHazak: 0.35,
  estallidoHazak: 0.8,
  fisuraOmGolpe: 0.5,
  buffElizaGolpe: 0.5,
  saltoArgusSale: 0.45,
  saltoArgusLlega: 0.45,
  rayoArgusIni: 0.3,
  bolaArgusIni: 0.35,
  bolaArgusFin: 0.35,
  bocaMurallaOm: 0.35,
  sacrificioOm: 0.6,
  curaOm: 0.6,
  totemOm: 0.4,
  martillazoOm: 0.6,
  murallaOm: 0.7,
  caeEstrellaEliza: 0.5,
  golpeBumeranEliza: 0.45,
  lanzaBumeranEliza: 0.3,
  nocheEliza: 0.8,
  mantoEliza: 0.6,
  listaEliza: 0.45,
  trazoArgus: 0.28,
  chispaRayoArgus: 0.3,
  tomaManaArgus: 0.6,
  golpeBolaArgus: 0.4,
  ecoArgus: 0.5,
  montaBipper: 0.22,
  shockBipper: 0.35,
  choqueKaio: 0.45,
  rayoKaio: 0.3,
  estallaKaio: 0.55,
  aturdeKaio: 0.3,
  energiaKaio: 0.35,
  golpesKaio: 0.35,
  ganchoKaio: 0.85,
  koKaio: 0.8,
  misilesBipper: 0.4,
  antenaBipper: 0.45,
  boomRobot: 0.75,
  boomPieza: 0.45,
  robotRoto: 0.8,
  vuelveRobot: 0.6,
  saltaBipper: 0.4,
  estallidoAnn: 0.3,
  blastXerxius: 0.9,
  brotanRaices: 0.5,
  enreda: 0.5,
  raicesEstallan: 0.9,
  naturaToca: 0.6,
  naturaEscudo: 0.7,
  naturaSale: 0.5,
  saviaXerxius: 0.6,
  giroAnn: 0.3,
  abreParaguas: 0.4,
  paraguasBloquea: 0.35,
  saltaAnn: 0.4,
  gotaAnn: 0.55,
  aterrizaAnn: 0.5,
  annGolpeFuerte: 0.4,
  boleaToca: 0.5,
  boleaAta: 0.5,
  lazoEstalla: 0.6,
  picadaHalcon: 0.7,
  chillido: 0.6,
  trampaZinro: 0.5,
  trampaSalta: 0.6,
  sueltaHalcon: 0.7,
  tiraBolea: 0.2,
  rachaRin: 0.7,
  espadaRinDeja: 0.4,
  danzaRinAbre: 0.5,
  lanzaTrapRin: 0.3,
  estocadaRin: 0.3,
  saltoRin: 0.4,
  marcaRin: 0.4,
  marcaRinGasta: 0.5,
  espadaRinToca: 0.4,
  trapRin: 0.6,
  danzaRin: 0.5,
  danzaRinCerca: 0.6,
  recargaRin: 0.5,
  clonPasivaSmok: 0.5,
  hundeSmok: 0.6,
  emergeSmok: 0.8,
  esferaSmok: 0.5,
  nubeSmokFin: 0.6,
  clonSmokSeVa: 0.6,
  ecoSmok: 0.5,
  canalOcaso: 0.5,
  ocasoCae: 1.2,
  munecoSale: 0.4,
  munecoMaldice: 0.7,
  munecoPlanta: 0.6,
  munecoActiva: 1.0,
  munecoSeVa: 0.5,
  calacaSale: 0.45,
  calacaGolpe: 0.8,
  calacaSeVa: 0.5,
  canalAncestro: 0.5,
  totemSube: 1.0,
  rayoTotem: 0.4,
  saltaGolagore: 0.5,
  cargaGolagore: 0.45,
  impactoGolagore: 0.75,
  chocaGolagore: 0.5,
  alzaHachazo: 0.4,
  hachazoGolagore: 0.85,
  nucleoGolagore: 0.7,
  explotaGolagore: 1.1,
  corazaMagma: 0.7,
  tajoKiro: 0.4,
  cortaKiro: 0.35,
  chocaKiro: 0.4,
  aturdeKiro: 0.6,
  pozoArena: 0.6,
  kiroSeOculta: 0.5,
  tormentaArena: 0.8,
  golpeTormenta: 0.5,
  arenaGolpe: 0.8,
  emboscadaKiro: 0.5,
  tornadoSale: 0.5,
  tornadoFin: 0.7,
  esquivaKiro: 0.7,
  olaMarca: 0.4,
  olaSale: 0.5,
  mojado: 0.35,
  burbujaSale: 0.6,
  burbujaRevienta: 0.7,
  geiserCampo: 0.6,
  geiser: 0.94,
  gotasOra: 0.6,
  empujeAldor: 0.3,
  choqueAldor: 0.6,
  espadaRey: 0.6,
  cargaLegios: 0.5,
  etapaLegios: 0.45,
  golpeLegios: 0.55,
  escudoLegios: 0.5,
  juramentoLegios: 0.7,
  porElRey: 1.0,
  juicioLegios: 0.9,
  manoZeal: 0.5,
  garraZeal: 0.4,
  pozoZeal: 0.6,
  gotaZeal: 0.55,
  festinZeal: 0.8,
  sedZeal: 0.7,
  esqTurno: 0.18,
  ascension: 0.8,
  rafagaElfica: 0.3,
  giroMartillo: 0.4,
  pisoton: 0.45,
  muroAldor: 0.55,
  martillazo: 0.6,
  ecoAldor: 0.65,
  templeAldor: 0.7,
  abanicos: 0.35,
  vendaval: 0.7,
  impactoLei: 0.6,
  banoLuz: 0.9,
  estocada: 0.4,
  golpeSangre: 0.6,
  sedSangre: 0.7,
  danzaGolpe: 0.45,
  escopetazo: 0.3,
  dinamita: 0.8,
  torretaCae: 0.5,
  chispaT: 0.09,
  chaosSale: 0.35,
  chaosInicio: 0.9,
  levantamiento: 0.9,
  fuegoHit: 0.6,
  ondaNat: 0.45,
  siega: 0.5,
  aliento: 0.55,
  blinkFalla: 0.45,
  blink: 0.35,
  gancho: 0.3,
  backstab: 0.5,
  daga: 0.25,
  dagaVuelta: 0.4,
  sello: 0.5,
  portal: 0.55,
  fisura: 0.7,
  geiserMagma: 0.7,
  meteoro: 0.55,
  mazazo: 0.45,
  raiz: 0.9,
  escudoRoto: 0.5,
  cono: 0.35,
  slash: 0.18,
  hit: 0.8,
  cura: 0.9,
  boom: 0.4,
  ring: 0.45,
  heal: 0.8,
  death: 0.9,
  block: 0.7,
  poof: 0.4,
  bolt: 0.32,
  tajo: 0.45,
  humo: 0.8,
  seda: 0.4,
  mordida: 0.9,   // Aracnida (rework 12-12): colmillos gigantes
  txt: 0.9,
  trampa: 0.5,
  spin: 0.3,
  caeParts: 0.5, escudosParts: 0.4, estallaEscudoParts: 0.45, engulleParts: 0.4, escupeParts: 0.6, divideParts: 0.5, vuelveParts: 0.6, llegaParteParts: 0.35, ganchoPega: 0.3, corteMop: 0.4, saltoMop: 0.3, apunalaMop: 0.35, cambiaArmaMop: 0.3, descoseMop: 0.9, espiritusClareSalen: 0.5, espirituClareVuelve: 0.4, espirituClarePega: 0.3, rayoClareCae: 0.6, esferaClareTira: 0.35, esferaClareEstalla: 1.8, descongelaAnya: 0.5, rompeMarcaAnya: 0.4, congelaAnya: 0.5, yetiAnyaSale: 0.6, zarpazoYeti: 0.25, hieloAnyaCrece: 0.35, ventiscaAnyaCorta: 0.5, hojaGiroBukiAliado: 0.5, hojaGiroBukiEnemigo: 0.45, vientoBukiSale: 0.9, arbolBukiSale: 0.4, tomaHojaBuki: 0.5, tomaManzanaBuki: 0.5, rompeManzanaBuki: 0.4, duermeBuki: 0.6, despiertaBuki: 0.5, suenoBukiCarga: 0.6, rayoHenrik: 0.22, cableHenrikCorta: 0.4, dronHenrikArma: 0.5, dronHenrikSale: 0.3, butlerHenrikSale: 0.4, tormentaHenrikIni: 0.5,
};
class Renderer {
  constructor(canvas) {
    this.c = canvas;
    this.g = canvas.getContext('2d');
    this.fx = [];
    this.cam = { x: 0, y: 0 };
    this.time = 0;
    this.swing = new Map();
    this.prevPos = new Map(); this.rastros = new Map();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.storm = document.createElement('canvas');
  }

  ensureAssets() {
    const mapa = this.mapa || 'bosque';
    if (this.arena && this.arenaMapa === mapa) return;
    const cam = esAsedio(this.arenaMapa) !== esAsedio(mapa);
    this.arenaMapa = mapa;
    if (cam) this.resize();
    this.arena = arenaDeMapa(mapa);   // el piso se genera una sola vez por mapa (lo comparte la miniatura)
    if (mapa === 'cumbre' && typeof cmPrecargar === 'function') cmPrecargar();   // Seba (05-12, rendimiento): neblina y rocas del paso se arman antes, de a una, y no de golpe cuando aparecen en la partida
    this.copa = CONFIG.ARBOLES.map((_, i) => generarArbol(100 + i));
    this.copaDither = CONFIG.ARBOLES.map((_, i) => generarArbol(100 + i, true));
    if (mapa === 'santuario') { this.copa = this.copa.map(c => recolorear(c, ARBOL_NOCHE)); this.copaDither = this.copaDither.map(c => recolorear(c, ARBOL_NOCHE)); }   // Seba (13-12): árboles de noche
    if (mapa === 'mina') { this.copa = CONFIG.ARBOLES.map((_, i) => generarHongo(100 + i)); this.copaDither = CONFIG.ARBOLES.map((_, i) => generarHongo(100 + i, true)); }   // Seba (22-12): hongos gigantes de la Mina
    if (mapa === 'fortaleza') { this.copa = this.copa.map(c => recolorear(c, ARBOL_OTONO)); this.copaDither = this.copaDither.map(c => recolorear(c, ARBOL_OTONO)); }   // Seba (19-12): Fortaleza en otoño
    if (mapa === 'volcan') { this.copa = this.copa.map(c => recolorear(c, ARBOL_QUEMADO)); this.copaDither = this.copaDither.map(c => recolorear(c, ARBOL_QUEMADO)); }   // Seba (13-11): árboles en brasas
    this.sombraSpr = spriteSimple(['.nnnnnnnnnn.', 'nnnnnnnnnnnn', '.nnnnnnnnnn.'], {}, false);
  }

  resize() {
    const cw = window.innerWidth, ch = window.innerHeight;
    // Seba (27-12): todos ven el mismo pedazo de mapa (16:9, 240 píxeles de juego en el lado corto; 252 en el Asedio). Lo que sobra de pantalla queda en franjas
    const corto = esAsedio(this.arenaMapa) ? 252 : 240, largo = Math.round(corto * 16 / 9), deLado = cw >= ch;
    this.W = deLado ? largo : corto; this.H = deLado ? corto : largo;
    this.S = Math.min(cw / this.W, ch / this.H);
    this.bx = Math.round((cw - this.W * this.S) / 2); this.by = Math.round((ch - this.H * this.S) / 2);
    this.c.width = this.W; this.c.height = this.H;
    this.c.style.width = this.W * this.S + 'px'; this.c.style.height = this.H * this.S + 'px';
    this.c.style.left = this.bx + 'px'; this.c.style.top = this.by + 'px';
    this.g.imageSmoothingEnabled = false;
  }

  // Copia un lienzo a tamaño real sin algunas filas y columnas: achica un modelo sin deformar sus píxeles. (px, py): los pies, que quedan en (x, y)
  pegaCortado(c, filas, cols, px, py, x, y) {
    const tramos = (n, quita, pie) => { const q = [...quita].sort((a, b) => a - b), o = []; let i = 0; for (const f of [...q, n]) { if (f > i) o.push([i, f - i, i - q.filter(v => v < i).length + q.filter(v => v < pie).length - pie]); i = f + 1; } return o; };
    const TX = tramos(c.width, cols, px), TY = tramos(c.height, filas, py);
    for (const [sy, h, dy] of TY) for (const [sx, w, dx] of TX) this.g.drawImage(c, sx, sy, w, h, x + dx, y + dy, w, h);
  }

  // Mundo -> píxel de juego
  gx(x) { return Math.round(x * ESC) + this.ox; }
  gy(y) { return Math.round(y * ESC) + this.oy; }

  addEvent(ev) {
    if (this.ocultaEvRonin(ev)) return;   // Ronin: lo que pasa dentro de la arena no se ve desde el mapa (y al revés)
    if (this.ocultosRivales && this.ocultosRivales.size && (ev.k === 'hit' || ev.k === 'cura' || ev.k === 'heal' || ev.k === 'txt')) {
      const quien = ev.k === 'hit' ? ev.t : ev.id;
      if (quien != null && this.ocultosRivales.has(quien)) return;
      if (ev.k === 'heal' && quien == null) for (const q of this.ocultosRivales.values()) if (Math.abs(q.x - ev.x) < 4 && Math.abs(q.y - ev.y) < 4) return;   // Seba (05-11): invisible o en un árbol: el rival no ve tus curaciones ni el daño que recibes
    }
    const dur = DUR_EVENTO[ev.k] || 0.5;   // V18.4: la tabla es constante de módulo (antes se armaba un objeto de 344 claves en cada evento)
    if (ev.k === 'tierraIkik') { (this.tierraIkik = this.tierraIkik || []).push({ x: ev.x, y: ev.y, t0: this.time }); return; }   // Ikik: camino del túnel (se dibuja en el piso)
    if (ev.k === 'boom' && ev.oc && !aBase('trelgon')) return;
    const f = { ...ev, age: 0, dur: ev.k === 'raiz' && !aBase('trelgon') ? 1.05 : ev.k === 'slash' && (ev.h === 'tenebris' || ev.h === 'driiar') ? 0.42 : ev.k === 'slash' && (ev.h === 'nephilim' || ev.h === 'ash') ? 0.3 : ev.k === 'slash' && ev.h === 'ashFenix' ? 0.38 : ev.k === 'slash' && ev.h === 'trelgon' ? 0.32 : (ev.k === 'daga' || ev.k === 'dagaVuelta') && ev.d ? ev.d : dur };
    if (ev.k === 'aliento') { const d = ev.x2 > ev.x1 ? 1 : -1; this.alientoDragon = { x: ev.x1 - d * 14, y: ev.y1 + 18, t: this.time }; f.x1 = ev.x1 + d * (25 / ESC - 14); f.y1 = ev.y1 + 18 - 36 / ESC; }   // el fuego sale de la boca del dragón nuevo
    if (ev.k === 'death' || ev.k === 'heal' || ev.k === 'poof') {
      f.parts = Array.from({ length: ev.k === 'death' ? 16 : 7 }, (_, i) => ({ a: hash(i, ev.x | 0, ev.y | 0) * TAU, v: 20 + hash(i, 9, ev.x | 0) * (ev.k === 'death' ? 70 : 30) }));
    }
    if (ev.k === 'hit' || ev.k === 'cura') f.ox = Math.round((hash(ev.x | 0, ev.y | 0, this.time * 1000 | 0) - 0.5) * 10);
    if (ev.k === 'recargaMiller' && ev.id !== undefined) (this.recargaMillerVista = this.recargaMillerVista || new Map()).set(ev.id, this.time);   // Miller: su pasiva se ve como un revólver sobre la cabeza (Seba r7)
    if (ev.k === 'fogonazoMiller' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.35, T: 0.35, a: ev.a, tipo: 'tiroMiller' });   // Miller: apunta el revólver al disparar
    if (ev.k === 'slash' && ev.h === 'arkion') { f.k = 'punoArkion'; f.dur = 0.3; }
    if (ev.k === 'slash' && ev.h === 'ikik') { f.k = 'bastonazoIkik'; f.dur = 0.3; }
    if (ev.k === 'slash' && ev.h === 'ronin') { f.k = 'espadazoRonin'; f.dur = 0.5; }   // Ronin: corte propio
    if (ev.k === 'slash' && ev.h === 'reuk') { f.k = 'espadazoReuk'; f.dur = 0.36; }   // Reuk: corte propio   // Ikik: golpe de bastón propio   // Arkion (Seba 03-12): puñetazo propio
    if (/Smok/.test(ev.k)) f.agua = this.esAguaSmok(ev.o !== undefined ? ev.o : ev.id);   // skin Marea: el humo de Smok sale de agua
    if (/Ton/.test(ev.k) || (ev.k === 'slash' && ev.h === 'ton')) f.simio = this.esSimioTon(ev.id !== undefined ? ev.id : ev.o);   // skin Simio: plátano en vez de vino
    if (ev.k === 'slash' && ev.h === 'mop' && ev.id !== undefined) { this.mopLado = !this.mopLado; this.swing.set(ev.id, { t: 0.25, T: 0.25, a: ev.a, tipo: 'corteMop', lado: this.mopLado }); }   // Mop: el arma barre al golpear
    if (ev.k === 'slash' && ev.h === 'parts') { f.k = 'punoParts'; f.dur = 0.36; this.partsLado = this.partsLado ? 0 : 1; if (ev.id !== undefined) this.swing.set(ev.id, { t: 0.42, T: 0.42, a: ev.a, tipo: 'punoParts', lado: this.partsLado }); }   // Parts (r3): alterna guantelete y brazo cosido
    if (ev.k === 'lanzaGanchoParts' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.3, T: 0.3, a: ev.a, tipo: 'ganchoParts' });
    if (ev.k === 'lenguaParts' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.5, T: 0.5, a: ev.a, tipo: 'lenguaParts' });   // se agacha y estira la lengua
    if (ev.k === 'slash' && ev.h === 'ton') { f.k = 'golpeTon'; f.dur = 0.5; if (ev.id !== undefined) this.swing.set(ev.id, { t: 0.4, T: 0.4, a: ev.a, tipo: 'botellaTon' }); }   // Ton (Seba 02-12 r2): botellazo propio
    if (ev.k === 'slash' && ev.h === 'hazak') { this.hazakCombo = (this.hazakCombo || 0) + 1; f.lado = this.hazakCombo % 2; f.dur = 0.26; if (ev.id !== undefined) this.swing.set(ev.id, { t: 0.26, T: 0.26, a: ev.a, tipo: 'tajoHazak', lado: f.lado }); }   // Hazak (Seba 27-11 r2): tajo cuerpo a cuerpo, alterna cimitarra
    if (ev.k === 'slash' && ev.h === 'kazaro') { this.kazaroCombo = (this.kazaroCombo || 0) + 1; f.lado = this.kazaroCombo % 2; f.dur = 0.26; }   // Kazaro (Seba 28-11): tajo de lanza que alterna de lado, como su hermano Hazak
    if (ev.k === 'slash' && ev.h === 'kiro') { this.kiroCombo = (this.kiroCombo || 0) + 1; f.lado = this.kiroCombo % 2; f.dur = 0.26; }   // Kiro: tajo de cimitarra que alterna de lado
    if (ev.k === 'slash' && ev.h === 'zel') { this.zelCombo = (this.zelCombo || 0) + 1; f.lado = this.zelCombo % 2; f.dur = 0.34; }   // Zel: zarpazo que alterna de lado
    if (ev.k === 'slash' && ev.h === 'aldor') { this.aldorCombo = (this.aldorCombo || 0) + 1; f.lado = this.aldorCombo % 2; f.dur = 0.35; }   // Aldor: martillazo pesado
    if (ev.k === 'slash' && ev.h === 'lei') { this.leiCombo = (this.leiCombo || 0) + 1; f.lado = this.leiCombo % 2; f.dur = 0.3; }   // Lei: el abanico barre de un lado y luego del otro
    if (ev.k === 'slash' && ev.h === 'ash') { this.ashCombo = (this.ashCombo || 0) + 1; f.patada = this.ashCombo % 3 === 0; }   // Ash: golpe, golpe, patada
    if (ev.k === 'slash' && ev.h === 'golagore') f.dur = 0.5;   // Golagore: hachazo pesado
    if (ev.k === 'ganchoKaio' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.5, T: 0.5, a: ev.a, d: ev.d, tipo: 'ko' });   // Kaio: gancho K.O.
    if ((ev.k === 'lanzaOrbePippin' || ev.k === 'lanzaBolsaPippin') && ev.id !== undefined) this.swing.set(ev.id, { t: 0.22, T: 0.22, a: ev.a, tipo: 'manoPippin' });   // Pippin: destello en la mano al lanzar
    if (ev.k === 'tajoHazak' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.26, T: 0.26, a: ev.a, tipo: 'tajoHazak', lado: ev.l });   // Hazak: tajo con una cimitarra (alterna)
    if (ev.k === 'lanzaCimitarrasHazak' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.3, T: 0.3, a: ev.a, tipo: 'lanzaHazak' });   // Hazak: lanza las dos
    if (ev.k === 'trazoArgus' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.22, T: 0.22, a: ev.a, tipo: 'trazo' });   // Argus: traza la runa al atacar
    if (ev.k === 'montaBipper' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.2, T: 0.2, a: 0, tipo: 'monta' });   // Bipper: montaje del robot (0,2 s)
    if ((ev.k === 'saltaBipper' || ev.k === 'robotRoto') && ev.id !== undefined) this.swing.set(ev.id, { t: 0.4, T: 0.4, a: ev.a || 0, tipo: 'salto' });   // Bipper: salta del robot
    if (ev.k === 'slash' && ev.h === 'ann' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.3, T: 0.3, a: ev.a });   // Ann: paraguazo
    if (ev.k === 'slash' && ev.h === 'zinro' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.25, T: 0.25, a: ev.a, tipo: 'cuchillo' });   // Zinro: cuchillada
    if (ev.k === 'tiraBolea' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.3, T: 0.3, a: ev.a, tipo: ev.grande ? 'bolea' : 'kunai' });   // Zinro: boleadora (Volea) o kunai (básico)
    if (ev.k === 'lanzaClare' && ev.id !== undefined) { this.swing.set(ev.id, { t: 0.3, T: 0.3, a: ev.a, tipo: 'lanzaClare' }); return; }   // Clare: abre el grimorio
    if (ev.k === 'lanzaAnya' && ev.id !== undefined) { this.swing.set(ev.id, { t: 0.3, T: 0.3, a: ev.a, tipo: 'lanzaAnya' }); return; }   // Anya: estira la mano
    if (ev.k === 'soplaBuki' && ev.id !== undefined) { this.swing.set(ev.id, { t: 0.25, T: 0.25, a: ev.a, tipo: 'soplaBuki' }); return; }   // Buki: cerbatana
    if (ev.k === 'disparoHenrik' && ev.id !== undefined) { this.swing.set(ev.id, { t: 0.22, T: 0.22, a: ev.a, tipo: 'disparoHenrik' }); return; }   // Henrik: brazo robótico estirado al disparar
    if (ev.k === 'saetaHamsaSale' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.2, T: 0.2, a: ev.a, tipo: 'saetaHamsa' });   // Hamsa: brazo extendido al disparar
    if (ev.k === 'slash' && ev.h === 'ronin' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.34, T: 0.34, a: ev.a, tipo: 'espadaRonin' });   // Ronin: espadazo
    if ((ev.k === 'latigoRoninSale' || ev.k === 'gestoRonin') && ev.id !== undefined) this.swing.set(ev.id, { t: 0.25, T: 0.25, a: ev.a, tipo: ev.k === 'gestoRonin' ? 'gestoRonin' : 'latigoRonin' });   // Ronin: mano extendida
    if (ev.k === 'slash' && ev.h === 'reuk' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.36, T: 0.36, a: ev.a, tipo: 'espadaReuk' });   // Reuk: espadazo pesado
    if (ev.k === 'slash' && ev.h === 'ikik' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.3, T: 0.3, a: ev.a, tipo: 'bastonIkik' });   // Ikik: bastonazo
    if (ev.k === 'slash' && ev.h === 'arkion' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.28, T: 0.28, a: ev.a, tipo: 'punoArkion', lado: Math.cos(ev.a || 0) >= 0 ? 1 : 0 });   // Arkion (Seba r3): puñetazo con el brazo del lado del objetivo
    if (ev.k === 'slash' && ev.h === 'rin' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.28, T: 0.28, a: ev.a });   // Rin: estocada rápida
    if (ev.k === 'slash' && ev.id !== undefined && ev.h === 'golagore') this.swing.set(ev.id, { t: 0.42, T: 0.42, a: ev.a });
    else if (ev.k === 'slash' && ev.id !== undefined && ev.h !== 'ton' && ev.h !== 'arkion' && ev.h !== 'ikik' && ev.h !== 'reuk' && ev.h !== 'ronin' && ev.h !== 'parts' && ev.h !== 'zinro' && ev.h !== 'mop') this.swing.set(ev.id, { t: ev.h === 'tenebris' || ev.h === 'driiar' ? 0.3 : ev.h === 'vatrius' || ev.h === 'kaio' || ev.h === 'bipper' || ev.h === 'trelgon' || ev.h === 'kiro' || ev.h === 'takichi' || ev.h === 'lei' || ev.h === 'kazaro' || ev.h === 'aldor' ? 0.28 : 0.18, T: ev.h === 'tenebris' || ev.h === 'driiar' ? 0.3 : ev.h === 'vatrius' || ev.h === 'kaio' || ev.h === 'bipper' || ev.h === 'trelgon' || ev.h === 'kiro' || ev.h === 'takichi' || ev.h === 'lei' || ev.h === 'kazaro' || ev.h === 'aldor' ? 0.28 : 0.18, a: ev.a });
    if ((ev.k === 'lanzaFrascosJuice' || ev.k === 'lanzaDardoJuice') && ev.id !== undefined) this.swing.set(ev.id, { t: 0.25, T: 0.25, a: ev.a, tipo: 'manoJuice' });   // Juice: brazo que lanza
    if (ev.k === 'slash' && ev.h === 'azka') { this.azkaCombo = (this.azkaCombo || 0) + 1; f.lado = this.azkaCombo % 2; f.dur = 0.24; if (ev.id !== undefined) { this.swing.set(ev.id, { t: 0.24, T: 0.24, a: ev.a, tipo: 'tajoAzka', lado: f.lado }); if (!this.desenvAzka) this.desenvAzka = new Map(); this.desenvAzka.set(ev.id, this.time + 0.9); } }   // Azka: desenvaina, corta y vuelve a envainar
    if (ev.k === 'tajo' && ev.id !== undefined && !ev.c) { this.swing.set(ev.id, { t: 0.34, T: 0.34, a: Math.atan2(ev.y2 - ev.y1, ev.x2 - ev.x1), tipo: 'tajoTakichi', lado: 1 }); if (!this.desenvTakichi) this.desenvTakichi = new Map(); this.desenvTakichi.set(ev.id, this.time + 0.9); }   // Takichi: Sablazo — desenvaina, corta y envaina
    if (ev.k === 'slash' && ev.h === 'takichi' && ev.id !== undefined) { this.takichiCombo = (this.takichiCombo || 0) + 1; f.lado = this.takichiCombo % 2; f.dur = 0.24; this.swing.set(ev.id, { t: 0.24, T: 0.24, a: ev.a, tipo: 'tajoTakichi', lado: f.lado }); if (!this.desenvTakichi) this.desenvTakichi = new Map(); this.desenvTakichi.set(ev.id, this.time + 0.9); }   // Takichi (Seba 09-12): desenvaina las dos katanas, corta y vuelve a envainar
    if ((ev.k === 'corteAzka' || ev.k === 'tajoClonAzka') && ev.id !== undefined) { this.swing.set(ev.id, { t: 0.3, T: 0.3, a: ev.a, tipo: 'tajoAzka', lado: 1 }); if (!this.desenvAzka) this.desenvAzka = new Map(); this.desenvAzka.set(ev.id, this.time + 0.9); }
    if (ev.k === 'slash' && ev.h === 'hazak' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.26, T: 0.26, a: ev.a, tipo: 'tajoHazak', lado: (this.hazakCombo || 0) % 2 });   // Hazak: (el genérico de arriba lo pisa)
    if (ev.k === 'slash' && ev.h === 'om' && ev.id !== undefined) this.swing.set(ev.id, { t: 0.55, T: 0.55, a: ev.a, tipo: 'martilloOm' });   // Om: martillazo animado (Seba 26-11 r3)
    if (ev.k === 'golemGolpe') { (this.golpesGolem = this.golpesGolem || new Map()).set(ev.id, { t: this.time, x2: ev.x2, y2: ev.y2 }); return; }
    if (ev.k === 'bolt') f.seed = Math.floor(this.time * 1000);
    this.fx.push(f);
    if (this.fx.length > 200) this.fx.splice(0, this.fx.length - 200);
  }

  // Seba (10-11, V5.7): al empezar cada ronda/partida se borran los efectos que quedaron dibujándose (fuegos, estelas, chispas...)
  reiniciarEfectos() {
    this.fx = []; this.swing = new Map(); this.prevPos = new Map(); this.rastros = new Map();
    this.histAb = null; this.ruedasPrev = null; this.chispasT = null; this.timMay = null;
  }

  // -------------------------------------------------------- primitivas de píxel
  px(x, y, col) { this.g.fillStyle = col; this.g.fillRect(x, y, 1, 1); }

  // Seba (05-11, V4.9): anillos y discos punteados se dibujan una vez en un lienzo aparte y se reusan (antes eran miles de puntos por cuadro)
  // Seba (13-11, V7.1): una forma se guarda recién la 2.ª vez que se pide; la 1.ª se pinta directo (los anillos que crecen o se achican
  // cambian de radio en cada cuadro y antes creaban un lienzo nuevo por cuadro, que daba tirones)
  formaEn(key, w, h, dibujar, x, y) {
    key = key + '@' + w + 'x' + h;   // Seba (06-12): el tamaño va en la clave — dos dibujos distintos con el mismo nombre no se pisan si miden distinto
    const M = this._formas || (this._formas = new Map());
    const hecha = M.get(key);
    if (hecha) { this.g.drawImage(hecha, x, y); return; }
    const V = this._formasVistas || (this._formasVistas = new Set());
    // V18.4: tope de formas nuevas por cuadro (un cuadro llegó a crear 57 lienzos = 42 ms); las que sobran se pintan directo (misma imagen) y se guardan en un cuadro posterior
    if (!V.has(key) || this._formasCuadro >= 6) {
      if (!V.has(key)) { if (V.size > 4000) V.clear(); V.add(key); }
      const g = this.g; g.save(); g.translate(x, y); dibujar(g); g.restore();
      return;
    }
    this.g.drawImage(this.forma(key, w, h, dibujar), x, y);
  }
  forma(key, w, h, dibujar) {
    const M = this._formas || (this._formas = new Map());
    let c = M.get(key);
    if (!c) {
      if (M.size > 1500 || (this._formasPx || 0) > 12e6) {   // (16-12) en vez de borrar todo de golpe (tirón), se van las más viejas
        let quitar = Math.ceil(M.size / 3);
        for (const [k2, c2] of M) { if (quitar-- <= 0) break; M.delete(k2); this._formasPx -= c2.width * c2.height; }
        if (this._formasPx < 0) this._formasPx = 0;
      }
      c = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
      dibujar(c.getContext('2d'));
      M.set(key, c); this._formasPx = (this._formasPx || 0) + w * h;
    }
    return c;
  }
  fuegosTakichi(cx, cy, A, sem) {   // Seba (09-12): fuegos artificiales morados del Contador de muertes (4 estallidos)
    const g = this.g, cols = [PALETA.magia, PALETA.vacio2, '#e8d4ff', PALETA.magenta2];
    const bursts = [[0, 0, -6], [0.2, -30, -18], [0.4, 30, -14], [0.65, -12, -30], [0.9, 18, -28], [1.15, -24, -6]];
    bursts.forEach(([t0, ox, oy], bi) => {
      const a = A - t0, vida = 0.95; if (a < 0 || a > vida) return;
      const bx = cx + ox, by = cy + oy, n = 18, v = 22 + hash(bi, sem, 5) * 10;
      for (let i = 0; i < n; i++) {
        const ang = i / n * TAU + hash(i, bi, sem) * 0.3, d = v * (1 - Math.pow(1 - Math.min(1, a / 0.6), 2));
        const x = Math.round(bx + Math.cos(ang) * d), y = Math.round(by + Math.sin(ang) * d * 0.8 + a * a * 10);
        if (a > 0.75 && (i + Math.floor(a * 20)) % 2) continue;   // chisporrotea al apagarse
        const sz = a < 0.45 ? 3 : 2; g.fillStyle = PALETA.vacio0; g.fillRect(x - 1, y - 1, sz + 2, sz + 2); g.fillStyle = cols[(i + bi) % cols.length]; g.fillRect(x, y, sz, sz);
        if (a < 0.4) { g.fillStyle = PALETA.magia; g.fillRect(Math.round(bx + Math.cos(ang) * d * 0.65), Math.round(by + Math.sin(ang) * d * 0.52), 2, 2); g.fillRect(Math.round(bx + Math.cos(ang) * d * 0.35), Math.round(by + Math.sin(ang) * d * 0.28), 1, 1); }   // estela
      }
      if (a < 0.14) { g.fillStyle = PALETA.vacio0; g.fillRect(bx - 4, by - 4, 9, 9); g.fillStyle = '#e8d4ff'; g.fillRect(bx - 3, by - 3, 7, 7); }   // destello al estallar
    });
  }
  ring(cx, cy, r, col, densidad = 1, grosor = 1) {
    r = Math.max(0, Math.round(r)); if (!r) return;
    const dq = densidad >= 1 ? 1 : Math.max(0, Math.round(densidad * 10) / 10), m = r + grosor + 1, lado = m * 2 + 1;
    this.formaEn(`r${r}|${col}|${dq}|${grosor}`, lado, lado, (cg) => {
      cg.fillStyle = col;
      const pasos = Math.max(8, Math.ceil(TAU * r * 1.2));
      for (let i = 0; i < pasos; i++) {
        if (dq < 1 && hash(i, r, 7) > dq) continue;
        const a = (i / pasos) * TAU;
        cg.fillRect(m + Math.round(Math.cos(a) * r), m + Math.round(Math.sin(a) * r), grosor, grosor);
      }
    }, Math.round(cx) - m, Math.round(cy) - m);
  }


  // Ash (Seba 31-10): medalla del fénix (minimalista) que flota sobre/atrás de la cabeza durante la ulti
  medallaFenix(x, y, k = 1) {
    const g = this.g, ab = Math.round(Math.sin(this.time * 9) * 2 * k), A = Math.round(7 * k), B = Math.round(5 * k);
    for (const s of [-1, 1]) { this.linea(x, y, x + s * A, y - Math.round(3 * k) + ab, PALETA.tinta, 0, 0, Math.round(3 * k)); this.linea(x, y, x + s * A, y - Math.round(3 * k) + ab, PALETA.antorcha, 0, 0, Math.max(1, Math.round(k))); this.linea(x, y + 1, x + s * B, y + ab, PALETA.oro2, 0, 0, 1); }
    this.bolaPixel(x, y, Math.round(4 * k), PALETA.tinta); this.bolaPixel(x, y, Math.round(3 * k), PALETA.oro1); this.bolaPixel(x, y, Math.round(2 * k), PALETA.carmesi1);
    g.fillStyle = PALETA.oro2; g.fillRect(x, y - 2, 1, 3); g.fillRect(x - 1, y, 3, 1);
    g.fillStyle = PALETA.antorcha; g.fillRect(x, y - Math.round(6 * k) - (Math.floor(this.time * 8) % 2), 1, 2);
  }
  // Driiar Nephilim (Seba 31-10): alas naranjas grandes con plumas, que aletean (más rápido al moverse)
  alasNephilim(cx, y0, k, moviendo) {
    const flap = Math.sin(this.time * (moviendo ? 11 : 6)) * 0.28;
    const cols = [PALETA.pergamino2, PALETA.oro2, PALETA.oro2, PALETA.antorcha, PALETA.antorcha, PALETA.carmesi2, PALETA.carmesi1];
    for (const s of [-1, 1]) {
      const bx = cx + s * Math.round(3 * k);
      // de afuera hacia adentro: las plumas largas primero, las cortas encima
      for (let i = cols.length - 1; i >= 0; i--) {
        const a = -Math.PI / 2 + s * (0.25 + i * 0.27 + flap * (1 - i * 0.08)), L = Math.round((20 - i * 1.2) * k);
        const x2 = Math.round(bx + Math.cos(a) * L), y2 = Math.round(y0 + Math.sin(a) * L);
        this.linea(bx, y0, x2, y2, PALETA.tinta, 0, 0, Math.round(4 * k));
        this.linea(bx, y0, x2, y2, cols[i], 0, 0, Math.max(1, Math.round(2 * k)));
        this.g.fillStyle = i < 3 ? PALETA.pergamino2 : PALETA.oro2; this.g.fillRect(x2, y2, 1, 1);
      }
      // hueso del ala: arco oscuro con brillo
      const ah = -Math.PI / 2 + s * (0.6 + flap), Lh = Math.round(14 * k);
      this.linea(bx, y0, Math.round(bx + Math.cos(ah) * Lh), Math.round(y0 + Math.sin(ah) * Lh), PALETA.carmesi0, 0, 0, Math.round(2 * k));
    }
  }
  // Tenebris: pozo de almas corrompidas (negro, borde verde, caras pálidas que giran y manos que asoman)
  pozoAlmas(cx, cy, R, seed) {
    const g = this.g, t = Math.floor(this.time * 6);
    this.discDither(cx, cy, R, PALETA.tinta, 1, 0);   // Seba (30-10): un solo negro, el más oscuro
    this.ring(cx, cy, R, PALETA.tinta, 1, 3);
    this.ring(cx, cy, R, Math.floor(this.time * 5) % 2 ? PALETA.bosque1 : PALETA.bosque0, 1, 1);
    for (let i = 0; i < 14; i++) {   // remolino de niebla verde
      const a = -this.time * 1.8 + i * (TAU / 14), d = R * (0.55 + 0.15 * Math.sin(this.time * 3 + i));
      this.px(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * 0.85), i % 3 ? PALETA.bosque1 : PALETA.bosque2);
    }
    for (let i = 0; i < 16; i++) {
      const a = this.time * (i % 2 ? 1.3 : -0.9) + hash(i, 3, seed) * TAU, d = R * (0.25 + hash(i, 6, seed) * 0.65);
      const x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d * 0.85), ph = (this.time * 0.8 + hash(i, 9, seed)) % 1;
      if (i < 8) {   // caritas de alma: dos ojos y una boca abierta
        g.fillStyle = PALETA.noche; g.fillRect(x - 2, y - 2, 5, 5);
        g.fillStyle = ph < 0.5 ? PALETA.bosque2 : PALETA.acero2; g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1);
      } else {         // almas que suben del pozo
        const yy = y - Math.round(ph * 14);
        g.globalAlpha = 1 - ph; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, yy - 1, 3, 4); g.fillStyle = PALETA.bosque2; g.fillRect(x, yy, 1, 2); g.globalAlpha = 1;
      }
    }
  }
  // Vario (Seba 02-11): armario mágico — mueble alto morado con remate en arco, estrella dorada arriba, puertas con rombos y
  // estrellas, manillas doradas y patas. Abierto: las puertas giran hacia afuera y dentro gira una galaxia magenta.
  armarioVario(cx, cy, abierto, ap, parpadeo, seed) {
    const g = this.g, W = 15, Hh = 21, x0 = cx - 7, yb = cy + 2, y0 = yb - Hh, T = this.time;
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    // sombra y patas
    R(x0 + 1, yb, W - 2, 2, 'rgba(0,0,0,0.35)');
    R(x0 + 1, yb - 1, 2, 3, PALETA.tinta); R(x0 + W - 3, yb - 1, 2, 3, PALETA.tinta); R(x0 + 1, yb, 1, 1, PALETA.oro1); R(x0 + W - 2, yb, 1, 1, PALETA.oro1);
    // cuerpo con contorno
    R(x0 - 1, y0 + 2, W + 2, Hh - 1, PALETA.tinta);
    R(x0, y0 + 3, W, Hh - 3, PALETA.magenta0);
    // remate en arco con la estrella dorada
    for (let i = 0; i < W; i++) { const h = Math.round(3 - Math.abs(i - 7) * 0.45); R(x0 + i, y0 + 3 - h, 1, h, PALETA.tinta); if (h > 1) R(x0 + i, y0 + 4 - h, 1, h - 1, PALETA.magenta1); }
    R(x0, y0 + 3, W, 1, PALETA.oro1);
    const sx = cx, sy = y0 - 1, tw = Math.floor(T * 4) % 2;
    R(sx - 1, sy - 1, 3, 3, PALETA.tinta); R(sx, sy - 2, 1, 5, PALETA.tinta); R(sx - 2, sy, 5, 1, PALETA.tinta);
    R(sx, sy - 1, 1, 3, PALETA.oro2); R(sx - 1, sy, 3, 1, PALETA.oro2); if (tw) R(sx, sy, 1, 1, PALETA.pergamino2);
    R(x0, yb - 2, W, 1, PALETA.oro1);
    if (!abierto) {
      // dos puertas con rombos y estrellas
      for (const d of [0, 1]) {
        const px = x0 + 1 + d * 7;
        R(px, y0 + 5, 6, Hh - 8, PALETA.magenta1);
        R(px, y0 + 5, 6, 1, PALETA.magenta2); R(px, y0 + 5, 1, Hh - 8, PALETA.magenta2);
        const rx = px + 3, ry = y0 + 9;
        for (const [ax, ay] of [[0, -2], [-1, -1], [1, -1], [-2, 0], [2, 0], [-1, 1], [1, 1], [0, 2]]) R(rx + ax, ry + ay, 1, 1, PALETA.oro1);
        R(rx, ry, 1, 1, PALETA.pergamino2);
        R(px + 2 + d, y0 + 15, 1, 1, PALETA.pergamino2); R(px + 1, y0 + 13, 1, 1, PALETA.oro2);
      }
      R(cx - 1, y0 + 12, 1, 2, PALETA.oro2); R(cx + 1, y0 + 12, 1, 2, PALETA.oro2);   // manillas
      R(cx, y0 + 4, 1, Hh - 6, parpadeo ? PALETA.pergamino2 : PALETA.tinta);   // la rendija (brilla antes de abrirse)
      return;
    }
    // abierto: galaxia que gira dentro
    R(x0 + 1, y0 + 5, W - 2, Hh - 8, PALETA.noche);
    for (let i = 0; i < 16; i++) {
      const a = T * 3 + i * 0.75, rr = 1 + (i % 6) * 0.95, x = Math.round(cx + Math.cos(a) * rr * 1.1), y = Math.round(y0 + 5 + (Hh - 8) / 2 + Math.sin(a) * rr * 1.5);
      R(x, y, 1, 1, i % 3 === 0 ? PALETA.pergamino2 : i % 3 === 1 ? PALETA.magenta2 : PALETA.magia);
    }
    R(cx, y0 + 5 + Math.round((Hh - 8) / 2), 1, 1, PALETA.pergamino2);
    // puertas abiertas hacia afuera (en perspectiva, más angostas)
    for (const s2 of [-1, 1]) {
      const px = s2 < 0 ? x0 - 5 : x0 + W + 1;
      R(px - 1, y0 + 3, 6, Hh - 3, PALETA.tinta);
      for (let yy = 0; yy < Hh - 5; yy++) { const off = Math.round((yy / (Hh - 5) - 0.5) * 0); R(px + off, y0 + 4 + yy, 4, 1, PALETA.magenta1); }
      R(px + (s2 < 0 ? 0 : 3), y0 + 4, 1, Hh - 5, PALETA.magenta2);
      R(px + 1, y0 + 8, 2, 1, PALETA.oro1); R(px + 1, y0 + 14, 2, 1, PALETA.oro1); R(px + 1 + (s2 < 0 ? 2 : 0), y0 + 11, 1, 2, PALETA.oro2);
    }
  }
  // Vario (Seba 02-11): caja mágica cúbica — cubo morado en perspectiva (frente, techo y costado), bordes dorados, estrellas,
  // cerradura; al abrirse la tapa se levanta y sale una galaxia magenta.
  cajaVario(cx, cy, abierto, parpadeo) {
    const g = this.g, T = this.time, S = 14, x0 = cx - 8, yb = cy + 3, y0 = yb - S;
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    R(x0 + 1, yb, S + 3, 2, 'rgba(0,0,0,0.35)');
    // costado derecho (más oscuro) y techo en perspectiva
    R(x0 + S, y0 - 3, 4, S + 3, PALETA.tinta);
    for (let i = 0; i < 3; i++) R(x0 + S + i, y0 - 2 + (2 - i), 1, S, PALETA.magenta0);
    R(x0 - 1, y0 - 1, S + 2, S + 2, PALETA.tinta);
    R(x0, y0, S, S, PALETA.magenta1);
    R(x0, y0, S, 1, PALETA.magenta2); R(x0, y0, 1, S, PALETA.magenta2);
    // cintas doradas en cruz y estrellas
    R(x0, y0 + 6, S, 2, PALETA.oro1); R(x0 + 6, y0, 2, S, PALETA.oro1);
    R(x0 + 6, y0 + 6, 2, 2, parpadeo ? PALETA.pergamino2 : PALETA.oro2);   // cerradura
    this.estrella(x0 + 3, y0 + 3, 1); this.estrella(x0 + S - 3, y0 + S - 3, 1);
    if (!abierto) {
      // tapa cerrada (techo)
      R(x0, y0 - 3, S + 2, 3, PALETA.tinta);
      for (let i = 0; i < 3; i++) R(x0 + 1 + i, y0 - 3 + i, S, 1, i === 0 ? PALETA.magenta2 : PALETA.magenta1);
      R(x0 + 7, y0 - 3, 2, 3, PALETA.oro1);
      return;
    }
    // abierta: la tapa se levanta hacia atrás y sale una galaxia
    const lid = y0 - 9 - Math.round(Math.sin(T * 6) * 1);
    R(x0 + 1, lid, S, 4, PALETA.tinta); R(x0 + 2, lid + 1, S - 2, 2, PALETA.magenta1); R(x0 + 7, lid + 1, 2, 2, PALETA.oro2);
    R(x0 + 1, y0 - 2, S - 1, 2, PALETA.noche);
    for (let i = 0; i < 14; i++) {
      const a = T * 3.5 + i * 0.8, rr = 1 + (i % 5) * 1.3, x = Math.round(cx + Math.cos(a) * rr * 1.4), y = Math.round(y0 - 4 - Math.abs(Math.sin(a)) * rr - (i % 3) * 2);
      R(x, y, 1, 1, i % 3 === 0 ? PALETA.pergamino2 : i % 3 === 1 ? PALETA.magenta2 : PALETA.magia);
    }
    this.estrella(cx, y0 - 10 - Math.round((T * 8) % 4), 1);
  }
  // Vario: carta del ataque básico — naipe blanco con borde oscuro y un corazón magenta, girando sobre sí mismo
  cartaVarioProj(cx, cy, a) {
    const g = this.g, giro = Math.cos(this.time * 14), w = Math.max(1, Math.round(Math.abs(giro) * 3)), h = 5, y = cy - 6;
    const ca = Math.cos(a), sa = Math.sin(a);
    for (let i = 1; i <= 4; i++) { const x = Math.round(cx - ca * i * 3), yy = Math.round(y - sa * i * 3); g.fillStyle = i < 3 ? PALETA.magenta2 : PALETA.magenta1; g.fillRect(x, yy, 1, 1); }
    g.fillStyle = PALETA.tinta; g.fillRect(cx - w - 1, y - h - 1, 2 * w + 3, 2 * h + 3);
    g.fillStyle = giro > 0 ? PALETA.pergamino2 : PALETA.magenta1; g.fillRect(cx - w, y - h, 2 * w + 1, 2 * h + 1);
    if (giro > 0 && w >= 2) {   // corazón
      g.fillStyle = PALETA.magenta1; g.fillRect(cx - 2, y - 1, 2, 2); g.fillRect(cx + 1, y - 1, 2, 2); g.fillRect(cx - 1, y + 1, 3, 1); g.fillRect(cx, y + 2, 1, 1); g.fillRect(cx - 2, y, 5, 1);
      g.fillStyle = PALETA.magenta2; g.fillRect(cx - 2, y - 1, 1, 1);
    } else if (giro <= 0) { g.fillStyle = PALETA.oro2; g.fillRect(cx, y - 1, 1, 3); g.fillRect(cx - 1, y, 3, 1); }   // dorso: estrella
  }
  // Æthar (Seba 05-11): rombo rúnico celeste con contorno oscuro y centro blanco; k = 1 chico, 2 grande
  rombo(x, y, k = 1) {   // Seba (05-12, rendimiento): el rombito se guarda como imagen (2 tamaños)
    const gr = k > 1, m = gr ? 3 : 2;
    this.formaEn(gr ? 'rombo2' : 'rombo1', m * 2 + 1, m * 2 + 1, (cg) => this.romboPinta(cg, m, m, k), Math.round(x) - m, Math.round(y) - m);
  }
  romboPinta(g, x, y, k) {
    const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
    if (k > 1) {
      for (const [dx, dy] of [[0, -3], [-1, -2], [1, -2], [-2, -1], [2, -1], [-3, 0], [3, 0], [-2, 1], [2, 1], [-1, 2], [1, 2], [0, 3]]) R(x + dx, y + dy, 1, 1, PALETA.tinta);
      for (const [dx, dy] of [[0, -2], [-1, -1], [1, -1], [-2, 0], [2, 0], [-1, 1], [1, 1], [0, 2]]) R(x + dx, y + dy, 1, 1, PALETA.acero2);
      R(x - 1, y, 3, 1, PALETA.acero1); R(x, y - 1, 1, 3, PALETA.acero1); R(x, y, 1, 1, PALETA.pergamino2);
    } else {
      for (const [dx, dy] of [[0, -2], [-1, -1], [1, -1], [-2, 0], [2, 0], [-1, 1], [1, 1], [0, 2]]) R(x + dx, y + dy, 1, 1, PALETA.tinta);
      R(x, y - 1, 1, 3, PALETA.acero2); R(x - 1, y, 3, 1, PALETA.acero2); R(x, y, 1, 1, PALETA.pergamino2);
    }
  }
  // Fatum (Seba 05-11): calavera verde fantasmal (s = 1 chica, 2 grande)
  calaveraVerde(x, y, s = 1) {
    const g = this.g, R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
    if (s > 1) {
      R(x - 4, y - 4, 9, 8, PALETA.tinta); R(x - 3, y - 3, 7, 5, PALETA.espectro1); R(x - 2, y + 1, 5, 2, PALETA.espectro1); R(x - 3, y - 3, 7, 1, PALETA.espectro2);
      R(x - 2, y - 1, 2, 2, PALETA.tinta); R(x + 1, y - 1, 2, 2, PALETA.tinta); R(x - 1, y + 2, 1, 1, PALETA.tinta); R(x + 1, y + 2, 1, 1, PALETA.tinta);
    } else {
      R(x - 3, y - 3, 7, 6, PALETA.tinta); R(x - 2, y - 2, 5, 3, PALETA.espectro1); R(x - 1, y + 1, 3, 1, PALETA.espectro1); R(x - 2, y - 2, 5, 1, PALETA.espectro2);
      R(x - 1, y - 1, 1, 1, PALETA.tinta); R(x + 1, y - 1, 1, 1, PALETA.tinta);
    }
  }
  // Fatum: bola de fuego verde (básico, nivel 0) o alma del Castigo (niveles 1–4, más grande con la carga), con estela
  fuegoVerdeProj(cx, cy, a, nivel) {
    if (nivel === 0) { this.fuegoBasicoFatum(cx, cy, a); return; }
    const g = this.g, ca = Math.cos(a), sa = Math.sin(a), y = cy - 7, rr = Math.round((3 + nivel * 2) * 1.15);   // Seba (05-11): 15% más grande
    for (let i = 1; i <= 6 + nivel; i++) { const x = Math.round(cx - ca * i * 3), yy = Math.round(y - sa * i * 3 + Math.sin(this.time * 20 + i) * 1), w = Math.max(1, Math.round(rr * (1 - i / (8 + nivel)))); g.fillStyle = i < 3 ? PALETA.espectro2 : i < 5 ? PALETA.espectro1 : PALETA.espectro0; g.fillRect(x - w + 1, yy - w + 1, 2 * w - 1, 2 * w - 1); }
    this.bolaPixel(cx, y, rr + 1, PALETA.tinta); this.bolaPixel(cx, y, rr, PALETA.espectro1); this.bolaPixel(cx - 1, y - 1, Math.max(1, rr - 2), PALETA.espectro2);
    if (nivel >= 1) this.calaveraVerde(cx, y, nivel >= 3 ? 2 : 1);
    else { g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 1, y - 1, 2, 2); }
  }
  // Fatum (Seba 05-11): ataque básico — fuego fantasmal verde: tres lenguas que ondulan detrás, chispas, halo y un núcleo con ojitos
  fuegoBasicoFatum(cx, cy, a) {
    const g = this.g, ca = Math.cos(a), sa = Math.sin(a), y = cy - 7, T = this.time, seg = [];
    for (let L = 0; L < 3; L++) {   // tres lenguas de fuego que se abren hacia atrás y ondulan (la del centro más larga)
      const off = (L - 1) * 0.42, largo = L === 1 ? 14 : 9 + (Math.floor(T * 12 + L) % 3);
      for (let i = 1; i <= largo; i++) {
        const k = i / largo, ang = a + Math.PI + off * k, wob = Math.sin(T * 28 + i * 0.8 + L * 2.1) * k * 2.2;
        const x = Math.round(cx + Math.cos(ang) * i * 1.9 - sa * wob), yy = Math.round(y + Math.sin(ang) * i * 1.9 + ca * wob - k * 2);
        const w = Math.max(1, Math.round((L === 1 ? 4.2 : 3.2) * (1 - k * 0.8)));
        const col = L === 1 ? (k < 0.3 ? PALETA.espectro2 : k < 0.75 ? PALETA.espectro1 : PALETA.espectro0) : (k < 0.45 ? PALETA.espectro1 : PALETA.espectro0);
        seg.push([x, yy, w, col, L === 1 && k < 0.25]);
      }
    }
    for (const [x, yy, w] of seg) { g.fillStyle = PALETA.tinta; g.fillRect(x - w, yy - w, 2 * w + 1, 2 * w + 1); }   // contorno de toda la llama
    this.bolaPixel(cx, y, 6, PALETA.tinta);
    for (let n = seg.length - 1; n >= 0; n--) { const [x, yy, w, col, luz] = seg[n]; g.fillStyle = col; g.fillRect(x - w + 1, yy - w + 1, 2 * w - 1, 2 * w - 1); if (luz) { g.fillStyle = PALETA.pergamino2; g.fillRect(x, yy, 1, 1); } }
    const fx = Math.round(ca * 1.5), fy = Math.round(sa * 1.5);
    this.bolaPixel(cx, y, 5, PALETA.espectro1); this.bolaPixel(cx + fx, y + fy, 3, PALETA.espectro2);
    for (let i = 0; i < 3; i++) { const h = 2 + ((Math.floor(T * 14) + i * 2) % 3); g.fillStyle = PALETA.tinta; g.fillRect(cx - 3 + i * 2, y - 6 - h, 1, h); g.fillStyle = i === 1 ? PALETA.espectro2 : PALETA.espectro1; g.fillRect(cx - 3 + i * 2, y - 5 - h, 1, h); }   // llamitas arriba
    g.fillStyle = PALETA.pergamino2; g.fillRect(cx + fx - 2, y + fy - 2, 5, 3);   // núcleo blanco
    g.fillStyle = PALETA.tinta; g.fillRect(cx + fx - 1, y + fy - 1, 1, 2); g.fillRect(cx + fx + 1, y + fy - 1, 1, 2);   // ojos de alma
    for (let k = 0; k < 6; k++) {   // chispas que se desprenden
      const c = T * 3.4 + k / 6, ph = c % 1, d = 10 + ph * 20, jit = (hash(k, Math.floor(c), 11) - 0.5) * 16;
      g.globalAlpha = 1 - ph; g.fillStyle = ph < 0.3 ? PALETA.pergamino2 : PALETA.espectro2;
      g.fillRect(Math.round(cx - ca * d - sa * jit), Math.round(y - sa * d + ca * jit - ph * 6), ph < 0.3 ? 2 : 1, ph < 0.3 ? 2 : 1);
    }
    g.globalAlpha = 1;
  }
  // Jürgen (Seba 05-11): torreta de brasas — patas y cuerpo blindado (sprite), dos cañones que giran hacia el objetivo, humo y tiempo que le queda
  torretaJurgen(u) {   // Seba (24-12): torreta nueva — caldera encendida, cabezal con dos cañones que gira hacia el rival y patas de acero
    if (aBase('jurgen')) return this.torretaJurgenAntes(u);
    const g = this.g, cx = Math.round(this.gx(u.x)), cy = Math.round(this.gy(u.y)), s = otro('torretaBrasas2', Math.floor(this.time * 8) % 2), T = this.time;
    if (this.esAliado(u.owner)) { g.globalAlpha = 0.55; this.ring(cx, cy, Math.round(HABILIDADES.torretaBrasas.rango * ESC), PALETA.oro2, 0.6, 1); g.globalAlpha = 1; }
    g.globalAlpha = 0.35; this.discDither(cx, cy + 3, 14, PALETA.tinta, 2, 0); g.globalAlpha = 1;
    const y0 = cy - s.height + 5, by = y0 + 1, fl = this.chispasT && this.chispasT.get(u.id), dt = fl ? this.time - fl.t : 1, ca = Math.cos(u.f), sa = Math.sin(u.f), retro = dt < 0.08 ? 2 : 0;
    const a = armaRotada('canonBrasas', idxAng(u.f)), hx = cx - Math.round(ca * retro), hy = by - Math.round(sa * retro), cab = () => g.drawImage(a, hx - (a.width >> 1), hy - (a.height >> 1));
    if (sa < -0.5) cab(); g.drawImage(s, cx - (s.width >> 1), y0); if (sa >= -0.5) cab();   // si apunta hacia arriba, el cabezal queda detrás
    if (dt < 0.07) { const l = fl.l ? 1 : -1, px = hx + Math.round(ca * 23 - sa * l * 3), py = hy + Math.round(sa * 23 + ca * l * 3); this.bolaPixel(px, py, 3, PALETA.antorcha); this.bolaPixel(px, py, 1, PALETA.pergamino2); }   // fogonazo en el cañón que dispara
    for (let i = 0; i < 2; i++) { const ph = (T * 1.1 + i / 2) % 1; g.globalAlpha = (1 - ph) * 0.5; g.fillStyle = PALETA.piedra2; g.fillRect(cx - 6 + i * 11, by - 6 - Math.round(ph * 12), 2, 2); }
    g.globalAlpha = 1;
    const w = 20, f = Math.max(0, Math.min(1, u.resta / HABILIDADES.torretaBrasas.dur)), yb = y0 - 18, fin = u.resta <= 0.6 && Math.floor(T * 10) % 2;
    g.fillStyle = PALETA.tinta; g.fillRect(cx - w / 2 - 1, yb - 1, w + 2, 4);
    g.fillStyle = fin ? PALETA.pergamino2 : this.esAliado(u.owner) ? PALETA.oro2 : PALETA.carmesi2; g.fillRect(cx - w / 2, yb, Math.round(w * f), 2);
  }
  torretaJurgenAntes(u) {
    const g = this.g, cx = this.gx(u.x), cy = this.gy(u.y), izq = Math.cos(u.f) < 0, s = otro('torretaBrasas', 0, izq);
    const apaga = u.resta <= 0.6;
    if (this.esAliado(u.owner)) { const rr = Math.round(HABILIDADES.torretaBrasas.rango * ESC); g.globalAlpha = 0.55; this.ring(cx, cy, rr, PALETA.oro2, 0.6, 1); g.globalAlpha = 1; }   // Seba (05-11, V4.3): rango de la torreta, solo Jürgen y aliados (10-11, V5.7: solo el borde, sin la grilla de relleno)
    g.globalAlpha = 0.35; this.discDither(cx, cy + 2, 12, PALETA.tinta, 2, 0); g.globalAlpha = 1;
    g.drawImage(s, cx - (s.width >> 1), cy - s.height + 3);
    const ca = Math.cos(u.f), sa = Math.sin(u.f), by = cy - s.height + 9;
    const fl = this.chispasT && this.chispasT.get(u.id), retro = fl && this.time - fl.t < 0.08 ? 2 : 0;
    for (const l of [-1, 1]) {   // dos cañones
      const ox = Math.round(-sa * l * 2.5), oy = Math.round(ca * l * 2.5 * 0.6), L = 13 - (fl && fl.l === (l > 0 ? 1 : 0) ? retro : 0);
      const x2 = cx + ox + Math.round(ca * L), y2 = by + oy + Math.round(sa * L * 0.8);
      this.linea(cx + ox, by + oy, x2, y2, PALETA.tinta, 0, 0, 5);
      this.linea(cx + ox, by + oy, x2, y2, PALETA.piedra1, 0, 0, 3);
      this.linea(cx + ox, by + oy - 1, x2, y2 - 1, PALETA.piedra3, 0, 0, 1);
      g.fillStyle = PALETA.tinta; g.fillRect(x2 - 2, y2 - 2, 5, 5); g.fillStyle = PALETA.piedra2; g.fillRect(x2 - 1, y2 - 1, 3, 3); g.fillStyle = PALETA.tinta; g.fillRect(x2, y2, 1, 1);
    }
    // núcleo encendido sobre el pivote
    g.fillStyle = Math.floor(this.time * 8) % 2 ? PALETA.antorcha : PALETA.oro2; g.fillRect(cx - 1, by - 1, 3, 2);
    // humito de los caños
    for (let i = 0; i < 2; i++) { const ph = (this.time * 1.4 + i / 2) % 1; g.globalAlpha = (1 - ph) * 0.6; g.fillStyle = PALETA.piedra2; g.fillRect(cx + Math.round(ca * 12) - 1 + i, by - 4 - Math.round(ph * 12), 2, 2); }
    g.globalAlpha = 1;
    if (apaga) { const k = Math.floor(this.time * 10) % 2; if (k) { g.fillStyle = PALETA.carmesi2; g.fillRect(cx - 1, cy - s.height - 2, 3, 3); } }   // se está apagando
    // barra de tiempo
    const w = 16, f = Math.max(0, Math.min(1, u.resta / HABILIDADES.torretaBrasas.dur));
    g.fillStyle = PALETA.tinta; g.fillRect(cx - w / 2 - 1, cy - s.height - 6, w + 2, 3);
    g.fillStyle = this.esAliado(u.owner) ? PALETA.oro2 : PALETA.carmesi2; g.fillRect(cx - w / 2, cy - s.height - 5, Math.round(w * f), 1);
  }
  // Jürgen (Seba 05-11): lámpara antigua — base y manilla de cobre, vidrio con una llama viva al centro
  lamparaAntigua(cx, by) {
    const g = this.g, T = this.time, C0 = PALETA.madera1, C1 = PALETA.madera2, C2 = PALETA.antorcha;
    const fila = (y, x0, x1, col) => { g.fillStyle = col; g.fillRect(cx + x0, by + y, x1 - x0 + 1, 1); };
    const filas = [   // [y, desde, hasta, color]  (y negativo = hacia arriba desde el piso)
      [-17, -1, 1, C1], [-16, -2, -2, C1], [-16, 2, 2, C1], [-15, -2, -2, C0], [-15, 2, 2, C0],   // manilla
      [-14, -1, 1, C2], [-13, -3, 3, C1], [-12, -4, 4, C0],   // techo
      [-11, -3, 3, null], [-10, -3, 3, null], [-9, -3, 3, null], [-8, -3, 3, null], [-7, -3, 3, null], [-6, -3, 3, null],   // vidrio
      [-5, -4, 4, C1], [-4, -3, 3, C0], [-3, -4, 4, C1], [-2, -5, 5, C2], [-1, -5, 5, C0],   // base
    ];
    for (const [y, a, b] of filas) { g.fillStyle = PALETA.tinta; g.fillRect(cx + a - 1, by + y - 1, b - a + 3, 3); }
    for (const [y, a, b, col] of filas) if (col) fila(y, a, b, col);
    fila(-11, -3, 3, PALETA.oro0); for (let y = -10; y <= -6; y++) fila(y, -3, 3, PALETA.oro1);   // vidrio iluminado
    for (const y of [-11, -10, -9, -8, -7, -6]) { g.fillStyle = C0; g.fillRect(cx - 4, by + y, 1, 1); g.fillRect(cx + 4, by + y, 1, 1); }   // marco de cobre
    g.fillStyle = PALETA.oro2; g.fillRect(cx - 2, by - 10, 1, 4);   // brillo del vidrio
    const h = 3 + (Math.floor(T * 11) % 2), lx = cx + (Math.floor(T * 7) % 3 === 0 ? 1 : 0);   // llama que tiembla
    g.fillStyle = C2; g.fillRect(lx - 1, by - 6 - h, 3, h); g.fillStyle = PALETA.oro2; g.fillRect(lx, by - 7 - h, 1, h); g.fillStyle = PALETA.pergamino2; g.fillRect(lx, by - 6 - Math.ceil(h / 2), 1, 2);
    g.fillStyle = PALETA.madera0; g.fillRect(cx - 1, by - 6, 3, 1);   // mecha
    g.fillStyle = C2; g.fillRect(cx - 4, by - 2, 1, 1); g.fillRect(cx + 3, by - 2, 1, 1);   // remaches
  }
  // Zeal: mano del infierno — garra roja gigante vista desde arriba, con 4 dedos en garra, nudillos y uñas oscuras; apunta en la dirección a (hacia donde barre)
  manoInfierno(cx, cy, a, w, k, T) {
    const g = this.g, s = otro('manoInfierno', 0), esc = (w * 1.15) / s.width,   /* Seba (11-11, V6.0–6.1): garra más chica para calzar con el golpe (el golpe no cambia) */ pul = 1 + 0.06 * Math.sin(T * 10);
    g.save(); g.translate(cx, cy - 6); g.rotate(a + Math.PI); g.scale(esc * pul * k, esc * pul);
    g.drawImage(s, -s.width * 0.4, -s.height / 2);
    g.restore();
  }
  // Legios: lanza de caballería — asta negra con anillos de oro, arandela dorada (cono) que protege la mano, punta de hoja
  // dorada con filo claro y banderín dorado que flamea; ext = cuánto avanza en la estocada, golpe = 0–1 (estela), cargada = brilla
  lanzaLegios(mx, my, a, ext, golpe, cargada) {
    const g = this.g, T = this.time, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
    const P = (d, l = 0) => [Math.round(mx + ca * (d + ext) + px * l), Math.round(my + sa * (d + ext) + py * l)];
    const [bx, by] = P(-12), [tx, ty] = P(32);
    if (golpe > 0.3) {   // estela de la estocada
      g.globalAlpha = golpe * 0.6;
      for (let i = 1; i <= 3; i++) { const [ax, ay] = P(32 - i * 7); this.linea(ax, ay, tx, ty, i === 1 ? PALETA.pergamino2 : PALETA.oro2, 0, 0, 1); }
      for (let i = 0; i < 4; i++) { const [ax, ay] = P(16 + i * 4, (i % 2 ? 3 : -3)); g.fillStyle = PALETA.oro2; g.fillRect(ax, ay, 1, 1); }
      g.globalAlpha = 1;
    }
    this.linea(bx, by, tx, ty, PALETA.tinta, 0, 0, 4);       // contorno del asta
    this.linea(bx, by, tx, ty, PALETA.noche, 0, 0, 2);
    { const [ax, ay] = P(-12, -0.5), [cx2, cy2] = P(28, -0.5); this.linea(ax, ay, cx2, cy2, CHAR['2'], 0, 0, 1); }   // brillo del asta
    for (const d of [-10, 10, 18, 25]) { const [rx, ry] = P(d); g.fillStyle = PALETA.oro1; g.fillRect(rx - 1, ry - 1, 2, 2); }   // anillos de oro
    // arandela (cono dorado delante de la mano)
    for (let i = 0; i < 5; i++) { const w = 1 + i; for (let l = -w; l <= w; l++) { const [ax, ay] = P(3 + i, l * 0.8); g.fillStyle = Math.abs(l) === w ? PALETA.tinta : i > 2 ? PALETA.oro1 : PALETA.oro2; g.fillRect(ax, ay, 1, 1); } }
    // punta de hoja
    for (let i = 0; i < 9; i++) { const w = i < 3 ? i : i < 6 ? 2 : 8 - i; for (let l = -w - 1; l <= w + 1; l++) { const [ax, ay] = P(31 + i, l * 0.7); g.fillStyle = Math.abs(l) > w ? PALETA.tinta : l === 0 ? PALETA.pergamino2 : PALETA.oro2; g.fillRect(ax, ay, 1, 1); } }
    if (cargada) { const [ax, ay] = P(36); g.globalAlpha = 0.5 + 0.5 * Math.sin(T * 8); this.ring(ax, ay, 4, PALETA.pergamino2, 1, 1); g.globalAlpha = 1; }   // destello suave, sin parpadeo
    // banderín dorado que flamea bajo la punta
    const ond = 0;   // banderín quieto (Seba 12-11: lanza estática)
    for (let i = 0; i < 8; i++) for (let l = 1; l <= 4 - (i >> 1); l++) {
      const [ax, ay] = P(26 - i, l + (i > 3 ? ond * (i - 3) / 4 : 0));
      g.fillStyle = l === 4 - (i >> 1) || i === 7 ? PALETA.tinta : (i + l) % 3 === 0 ? PALETA.oro1 : PALETA.oro2; g.fillRect(ax, ay, 1, 1);
    }
  }
  // Kiro: nube de arena (Seba 13-11: "parecen papas"): sin contorno, varios lóbulos irregulares, borde tramado de granos sueltos,
  // sombra ocre abajo, brillo crema arriba, granos oscuros dentro, una veta de viento y granos que vuelan
  nubeArena(x, y, r, seed = 0) {
    const g = this.g; x = Math.round(x); y = Math.round(y); r = Math.max(1, Math.round(r)); seed = (((seed | 0) % 16) + 16) % 16;
    const t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const h = (a, b) => { let v = (a * 374761393 + b * 668265263 + seed * 2246822519) | 0; v = (v ^ (v >>> 13)) * 1274126177 | 0; return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
    // Seba (13-11, V7.1): el cuerpo de la nube se pinta una vez por tamaño y semilla y se reusa (antes se calculaba píxel a píxel en cada cuadro)
    const ax = Math.ceil(r * 1.9), ay0 = Math.ceil(r * 1.3), ay1 = Math.ceil(r * 1.1);
    this.formaEn(`na${r}|${seed}`, ax * 2 + 1, ay0 + ay1 + 1, (cg) => {
      const L = [[0, 0, r], [-r * 0.8, r * 0.25, r * (0.5 + h(1, 1) * 0.25)], [r * 0.85, r * 0.2, r * (0.45 + h(2, 2) * 0.3)], [(h(3, 3) - 0.5) * r, -r * 0.55, r * 0.5]];
      for (let py = -ay0; py <= ay1; py++) {
        let run = null, rx = 0, rl = 0;
        const flush = () => { if (run) { cg.fillStyle = run; cg.fillRect(rx + ax, py + ay0, rl, 1); } run = null; rl = 0; };
        for (let px = -ax; px <= ax; px++) {
          let d = 0;
          for (const [lx, ly, lr] of L) { const dx = (px - lx) / lr, dy = (py - ly) / (lr * 0.8), q = 1 - Math.sqrt(dx * dx + dy * dy); if (q > d) d = q; }
          let c = null;
          if (d > 0) {
            const n = h(px, py), rel = py / r;
            if (d < 0.22) c = n < 0.45 ? (rel > 0.1 ? CHAR.m : CHAR.p) : null;   // borde tramado: granos sueltos
            else if (rel > 0.35 && d < 0.5) c = n < 0.7 ? CHAR.m : CHAR.p;   // sombra ocre abajo
            else if (rel < -0.25 && d > 0.45) c = n < 0.15 ? CHAR.q : CHAR.P;   // brillo arriba
            else c = n < 0.1 ? CHAR.m : n < 0.22 ? CHAR.P : CHAR.p;   // cuerpo con granos
          }
          if (c !== run) { flush(); if (c) { run = c; rx = px; } }
          if (c) rl++;
        }
        flush();
      }
    }, x - ax, y - ay0);
    if (r >= 3) { g.fillStyle = CHAR.P; const vy = y - Math.round(r * 0.2), vx = x - r + Math.round(((t * 9 + seed * 3) % (r * 2)) * 0.5); g.fillRect(vx, vy, Math.max(2, r), 1); }   // veta de viento
    const ng = 2 + Math.min(4, r >> 1);
    for (let i = 0; i < ng; i++) {   // granos que vuelan con el viento
      const ph = (t * (0.6 + h(i, 7) * 0.6) + h(i, 9)) % 1;
      const gx = Math.round(x - r * 1.4 + ph * r * 3.2), gy = Math.round(y - r * 0.9 + h(i, 5) * r * 1.6 - Math.sin(ph * Math.PI) * 2);
      g.fillStyle = i % 3 === 0 ? CHAR.m : i % 3 === 1 ? CHAR.p : CHAR.P; g.fillRect(gx, gy, 1, 1);
    }
  }
  nubeHumo(x, y, r, seed = 0) {   // Smok (Seba 16-11): la misma textura de nube que la arena de Kiro (polvo de Vario / nube de Rasho), en negro
    const g = this.g; x = Math.round(x); y = Math.round(y); r = Math.max(1, Math.round(r));
    const t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    const h = (a, b) => { let v = (a * 374761393 + b * 668265263 + seed * 2246822519) | 0; v = (v ^ (v >>> 13)) * 1274126177 | 0; return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
    const L = [[0, 0, r], [-r * 0.8, r * 0.25, r * (0.5 + h(1, 1) * 0.25)], [r * 0.85, r * 0.2, r * (0.45 + h(2, 2) * 0.3)], [(h(3, 3) - 0.5) * r, -r * 0.55, r * 0.5]];
    const x0 = x - Math.ceil(r * 1.9), x1 = x + Math.ceil(r * 1.9), y0 = y - Math.ceil(r * 1.3), y1 = y + Math.ceil(r * 1.1);
    // Seba (16-11, V9.1): el cuerpo de la nube se pinta una vez por tamaño y semilla y se reusa (antes se calculaba píxel a píxel cada cuadro)
    this.formaEn((this._agua ? 'nhA' : 'nh') + r + '|' + (seed % 16), x1 - x0 + 1, y1 - y0 + 1, (gg) => {
    for (let py = y0; py <= y1; py++) {
      let run = null, rx = 0, rl = 0;
      const flush = () => { if (run) { gg.fillStyle = run; gg.fillRect(rx - x0, py - y0, rl, 1); } run = null; rl = 0; };
      for (let px = x0; px <= x1; px++) {
        let d = 0;
        for (const [lx, ly, lr] of L) { const dx = (px - x - lx) / lr, dy = (py - y - ly) / (lr * 0.8), q = 1 - Math.sqrt(dx * dx + dy * dy); if (q > d) d = q; }
        let c = null;
        if (d > 0) {
          const n = h(px - x0, py - y0), rel = (py - y) / r;
          if (d < 0.22) c = n < 0.45 ? (rel > 0.1 ? this.cAgua(PALETA.tinta) : this.cAgua(PALETA.noche)) : null;   // borde tramado: granos sueltos
          else if (rel > 0.35 && d < 0.5) c = n < 0.7 ? this.cAgua(PALETA.tinta) : this.cAgua(PALETA.noche);   // sombra ocre abajo
          else if (rel < -0.25 && d > 0.45) c = n < 0.15 ? this.cAgua(PALETA.piedra1) : this.cAgua(PALETA.piedra0);   // brillo arriba
          else c = n < 0.1 ? this.cAgua(PALETA.tinta) : n < 0.22 ? this.cAgua(PALETA.piedra0) : this.cAgua(PALETA.noche);   // cuerpo con granos
        }
        if (c !== run) { flush(); if (c) { run = c; rx = px; } }
        if (c) rl++;
      }
      flush();
    }
    }, x0, y0);
    if (r >= 3) { g.fillStyle = this.cAgua(PALETA.piedra0); const vy = y - Math.round(r * 0.2), vx = x - r + Math.round(((t * 9 + seed * 3) % (r * 2)) * 0.5); g.fillRect(vx, vy, Math.max(2, r), 1); }   // veta de viento
    const ng = 2 + Math.min(4, r >> 1);
    for (let i = 0; i < ng; i++) {   // granos que vuelan con el viento
      const ph = (t * (0.6 + h(i, 7) * 0.6) + h(i, 9)) % 1;
      const gx = Math.round(x - r * 1.4 + ph * r * 3.2), gy = Math.round(y - r * 0.9 + h(i, 5) * r * 1.6 - Math.sin(ph * Math.PI) * 2);
      g.fillStyle = i % 3 === 0 ? this.cAgua(PALETA.tinta) : i % 3 === 1 ? this.cAgua(PALETA.noche) : this.cAgua(PALETA.piedra0); g.fillRect(gx, gy, 1, 1);
    }
  }
  // Zeal: murciélago de sombra (f = 0/1, alas arriba/abajo)
  murcielago(x, y, f) {
    const g = this.g;
    g.fillStyle = PALETA.tinta;
    if (f) { g.fillRect(x - 5, y - 2, 3, 1); g.fillRect(x + 3, y - 2, 3, 1); g.fillRect(x - 3, y - 1, 7, 1); g.fillRect(x - 1, y, 3, 2); }
    else { g.fillRect(x - 5, y + 1, 3, 1); g.fillRect(x + 3, y + 1, 3, 1); g.fillRect(x - 3, y, 7, 1); g.fillRect(x - 1, y - 1, 3, 2); }
    g.fillStyle = PALETA.carmesi2; g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1);
  }
  // Vatrius: gota de sangre (alpha opcional)
  gota(x, y, a = 1) {
    const g = this.g; g.globalAlpha = Math.max(0, Math.min(1, a));
    g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 2, 3, 5); g.fillRect(x, y - 3, 1, 1);
    g.fillStyle = PALETA.carmesi1; g.fillRect(x, y - 2, 1, 1); g.fillRect(x - 1, y - 1, 3, 2); g.fillStyle = PALETA.carmesi2; g.fillRect(x - 1, y - 1, 1, 1);
    g.globalAlpha = 1;
  }
  // Jürgen: cartucho de dinamita (3 barras rojas atadas)
  dinamita(x, y) {
    const g = this.g;
    g.fillStyle = PALETA.tinta; g.fillRect(x - 4, y - 5, 9, 9);
    for (let i = 0; i < 3; i++) { g.fillStyle = PALETA.carmesi1; g.fillRect(x - 3 + i * 3, y - 4, 2, 7); g.fillStyle = PALETA.carmesi2; g.fillRect(x - 3 + i * 3, y - 4, 1, 7); }
    g.fillStyle = PALETA.madera0; g.fillRect(x - 3, y, 8, 1);
  }
  // Fatum (Seba 05-11): hueso suelto (x, y centro; o: 0 horizontal, 1 vertical, 2 y 3 diagonales)
  hueso(x, y, o, largo = 7) {
    const g = this.g, h = largo >> 1, d = [[1, 0], [0, 1], [1, 1], [1, -1]][o];
    for (let i = -h; i <= h; i++) { g.fillStyle = PALETA.tinta; g.fillRect(x + d[0] * i, y + d[1] * i + 1, 1, 1); }
    for (let i = -h; i <= h; i++) { g.fillStyle = PALETA.pergamino1; g.fillRect(x + d[0] * i, y + d[1] * i, 1, 1); }
    for (const s of [-1, 1]) { const ex = x + d[0] * h * s, ey = y + d[1] * h * s; g.fillStyle = PALETA.tinta; g.fillRect(ex - 1, ey, 3, 2); g.fillStyle = PALETA.pergamino2; g.fillRect(ex - 1, ey - 1, 3, 2); g.fillStyle = PALETA.pergamino0; g.fillRect(ex, ey, 1, 1); }
  }
  // Fatum: calavera de hueso (no fantasmal)
  calaveraHueso(x, y) {
    const g = this.g, R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(a, b, w, h); };
    R(x - 3, y - 3, 7, 7, PALETA.tinta); R(x - 2, y - 3, 5, 4, PALETA.pergamino1); R(x - 1, y + 1, 3, 1, PALETA.pergamino1); R(x - 2, y - 3, 5, 1, PALETA.pergamino2);
    R(x - 1, y - 1, 1, 1, PALETA.espectro1); R(x + 1, y - 1, 1, 1, PALETA.espectro1);
  }
  // Fatum: almas verdes que flotan alrededor (las de atrás se dibujan antes que él)
  almasFatum(cx, cy, detras) {
    for (let i = 0; i < 2; i++) {
      const a = this.time * 1.1 + i * Math.PI, atras = Math.sin(a) < 0;
      if (atras !== detras) continue;
      const x = Math.round(cx + Math.cos(a) * 16), y = Math.round(cy - 14 + Math.sin(a) * 4 + Math.sin(this.time * 2.5 + i) * 2);
      const g = this.g; g.globalAlpha = 0.85;
      for (let k = 1; k <= 3; k++) { g.fillStyle = k === 1 ? PALETA.espectro1 : PALETA.espectro0; g.fillRect(x - Math.round(Math.cos(a + 1.6) * k * 2), y + k * 2, 2, 2); }
      this.calaveraVerde(x, y, 1); g.globalAlpha = 1;
    }
  }
  // Æthar: rombo rúnico grande de radio R (contorno oscuro, cuerpo celeste, borde claro y centro blanco)
  romboG(x, y, R) {
    const g = this.g;
    for (let dy = -R - 1; dy <= R + 1; dy++) {
      const w = R + 1 - Math.abs(dy); if (w < 0) continue;
      g.fillStyle = PALETA.tinta; g.fillRect(x - w, y + dy, 2 * w + 1, 1);
      const w2 = R - Math.abs(dy);
      if (w2 >= 0) { g.fillStyle = PALETA.acero1; g.fillRect(x - w2, y + dy, 2 * w2 + 1, 1); g.fillStyle = PALETA.acero2; g.fillRect(x - w2, y + dy, 1, 1); g.fillRect(x + w2, y + dy, 1, 1); }
    }
    const c = Math.max(1, Math.round(R / 3));
    for (let dy = -c; dy <= c; dy++) { const w = c - Math.abs(dy); g.fillStyle = PALETA.pergamino2; g.fillRect(x - w, y + dy, 2 * w + 1, 1); }
    g.fillStyle = PALETA.acero2; g.fillRect(x, y - R + 1, 1, 1);
  }
  // Æthar: marca de la Onda Rúnica sobre la cabeza — rombo rúnico con dos ondas a los lados que laten
  marcaOnda(x, y) {
    const k = Math.floor(this.time * 6) % 2, g = this.g;
    this.rombo(x, y, 2);
    for (const s of [-1, 1]) { g.fillStyle = PALETA.tinta; g.fillRect(x + s * 6 - 1, y - 3, 3, 7); g.fillStyle = k ? PALETA.acero2 : PALETA.acero1; g.fillRect(x + s * 6, y - 2, 1, 5); g.fillRect(x + s * (k ? 8 : 7), y - 1, 1, 3); }
  }
  // aturdimiento de unidades: estrellitas que giran sobre la cabeza
  estrellasAturdido(x, y) {
    const g = this.g;
    for (let i = 0; i < 3; i++) { const a = this.time * 6 + i * (TAU / 3), px = Math.round(x + Math.cos(a) * 6), py = Math.round(y + Math.sin(a) * 2); g.fillStyle = PALETA.tinta; g.fillRect(px - 1, py - 1, 3, 3); g.fillStyle = PALETA.oro2; g.fillRect(px, py, 1, 1); }
  }
  // Æthar: círculo rúnico en el suelo (dos anillos, marcas como escritura y rombos en los puntos cardinales); prog lo va trazando
  circuloRunico(cx, cy, r, prog, brillo, grande = false) {
    const g = this.g, T = this.time, a1 = -Math.PI / 2 + TAU * Math.min(1, prog * 1.6);
    this.arc(cx, cy, r, -Math.PI / 2, a1, PALETA.tinta, 3);
    this.arc(cx, cy, r, -Math.PI / 2, a1, brillo ? PALETA.pergamino2 : PALETA.acero2, 1);
    const ri = Math.round(r * 0.72);
    this.ring(cx, cy, ri, PALETA.acero1, 0.8, 1);
    const n = grande ? 24 : 14;
    for (let i = 0; i < n; i++) {   // marcas tipo escritura entre los anillos
      const a = i * (TAU / n) + T * (grande ? 0.4 : 0.8), d = (r + ri) / 2, x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d);
      g.fillStyle = i % 3 ? PALETA.acero2 : PALETA.pergamino2; g.fillRect(x, y, i % 2 ? 2 : 1, i % 2 ? 1 : 2);
    }
    for (let i = 0; i < 4; i++) { const a = i * (TAU / 4) - T * 0.5; this.rombo(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), grande ? 2 : 1); }
    if (grande) { this.ring(cx, cy, Math.round(r * 0.35), PALETA.acero1, 0.7, 1); this.rombo(cx, cy, 2); }
  }
  // Æthar: runas celestes que lo rodean siempre (orbitan y flotan; las de atrás se dibujan antes que él)
  runasAethar(cx, cy, detras) {
    for (let i = 0; i < 3; i++) {
      const a = this.time * 1.4 + i * (TAU / 3), atras = Math.sin(a) < 0;
      if (atras !== detras) continue;
      const x = Math.round(cx + Math.cos(a) * 15), y = Math.round(cy - 12 + Math.sin(a) * 4 + Math.sin(this.time * 3 + i) * 2);
      this.rombo(x, y, i === 0 ? 2 : 1);
    }
  }
  // Æthar: proyectil del ataque — rombo rúnico que gira con estela azul
  runaProj(cx, cy, a) {   // Seba (05-11): el triple de grande
    const g = this.g, ca = Math.cos(a), sa = Math.sin(a), y = cy - 7;
    for (let i = 1; i <= 7; i++) { const x = Math.round(cx - ca * i * 4), yy = Math.round(y - sa * i * 4), w = Math.max(1, 4 - (i >> 1)); g.fillStyle = PALETA.tinta; g.fillRect(x - w, yy - w + 1, 2 * w + 1, 2 * w - 1); g.fillStyle = i < 3 ? PALETA.acero2 : i < 5 ? PALETA.acero1 : PALETA.acero0; g.fillRect(x - w + 1, yy - w + 2, 2 * w - 1, 2 * w - 3 > 0 ? 2 * w - 3 : 1); }
    this.romboG(cx, y, 5 + (Math.floor(this.time * 12) % 2));
  }
  // Vario: estrellita de 4 puntas (blanca con centro magenta); k = tamaño 1 o 2
  estrella(x, y, k = 1) {
    const g = this.g;
    g.fillStyle = PALETA.tinta; g.fillRect(x - k - 1, y - 1, 2 * k + 3, 3); g.fillRect(x - 1, y - k - 1, 3, 2 * k + 3);
    g.fillStyle = PALETA.pergamino2; g.fillRect(x - k, y, 2 * k + 1, 1); g.fillRect(x, y - k, 1, 2 * k + 1);
    if (k > 1) { g.fillStyle = PALETA.magenta2; g.fillRect(x, y, 1, 1); }
  }
  arc(cx, cy, r, a0, a1, col, grosor = 1) {
    const g = this.g;
    // Seba (13-11, V7.1): los arcos grandes se recortan de un anillo ya pintado (antes, un fillRect por punto en cada cuadro)
    if (r >= 16) {
      const ri = Math.round(r);
      if (Math.abs(a1 - a0) >= TAU - 1e-3) { this.ring(cx, cy, ri, col, 1, grosor); return; }
      const X = Math.round(cx), Y = Math.round(cy), R = ri + grosor + 2;
      g.save(); g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, R, a0, a1, a1 < a0); g.closePath(); g.clip();
      this.ring(X, Y, ri, col, 1, grosor); g.restore();
      return;
    }
    g.fillStyle = col;
    const pasos = Math.max(4, Math.ceil(Math.abs(a1 - a0) * r * 1.3));
    for (let i = 0; i <= pasos; i++) {
      const a = a0 + (a1 - a0) * (i / pasos);
      g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), grosor, grosor);
    }
  }

  discDither(cx, cy, r, col, patron = 2, offset = 0) {
    r = Math.max(0, Math.round(r));
    const o = ((Math.round(offset) % patron) + patron) % patron, lado = r * 2 + 1;
    this.formaEn(`d${r}|${col}|${patron}|${o}`, lado, lado, (cg) => {
      // Seba (10-11, V5.7): se pinta por filas con un patrón de baldosa (antes era un fillRect por píxel: los círculos grandes trababan el juego)
      const T = patron, tile = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(T, T) : Object.assign(document.createElement('canvas'), { width: T, height: T }), tg = tile.getContext('2d');
      tg.fillStyle = col;
      for (let j = 0; j < T; j++) for (let i = 0; i < T; i++) if ((((i + j - 2 * r + o) % T) + T) % T === 0) tg.fillRect(i, j, 1, 1);
      cg.fillStyle = cg.createPattern(tile, 'repeat');
      const r2 = r * r;
      for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r2 - y * y)); cg.fillRect(r - w, r + y, w * 2 + 1, 1); }
    }, Math.round(cx) - r, Math.round(cy) - r);
  }


  // Seba (15-12, rendimiento): rayo quebrado (o línea recta con amp = 0) guardado como imagen por largo, forma y colores, y pegado girado.
  // Así no se pinta punto por punto en cada cuadro; para que «tiemble», se cambia de forma (6 formas guardadas por largo).
  rayoImg(x1, y1, x2, y2, forma, colBorde, colCentro, grueso = 1, amp = 6) {
    const L = Math.max(4, Math.round(Math.hypot(x2 - x1, y2 - y1) / 4) * 4), f = amp ? ((Math.round(forma) % 6) + 6) % 6 : 0;
    const k = `${L}|${f}|${colBorde}|${colCentro}|${grueso}|${amp}`, cache = this._rayos || (this._rayos = new Map());
    let c = cache.get(k);
    if (!c) {
      if (cache.size > 800) cache.clear();
      const H = Math.ceil(amp) * 2 + grueso + 6, m = Math.floor(H / 2), n = amp ? 5 : 1, pts = [[2, m]];
      for (let i = 1; i < n; i++) pts.push([2 + L * i / n, m + Math.round((hash(i, f, 11) - 0.5) * 2 * amp)]);
      pts.push([2 + L, m]);
      c = document.createElement('canvas'); c.width = L + grueso + 6; c.height = H;
      const cg = c.getContext('2d');
      const trazo = (col, w) => { cg.fillStyle = col; for (let i = 0; i < pts.length - 1; i++) { const [a0, b0] = pts[i], [a1, b1] = pts[i + 1], st = Math.max(1, Math.ceil(Math.hypot(a1 - a0, b1 - b0))); for (let j = 0; j <= st; j++) cg.fillRect(Math.round(a0 + (a1 - a0) * j / st - w / 2), Math.round(b0 + (b1 - b0) * j / st - w / 2), w, w); } };
      if (colBorde) trazo(colBorde, grueso + 2);
      trazo(colCentro, grueso);
      cache.set(k, c);
    }
    const g = this.g;
    g.save(); g.translate(Math.round(x1), Math.round(y1)); g.rotate(Math.atan2(y2 - y1, x2 - x1)); g.drawImage(c, -2, -Math.floor(c.height / 2)); g.restore();
  }
  linea(x0, y0, x1, y1, col, zig = 0, seed = 0, grosor = 1) {
    const g = this.g;
    g.fillStyle = col;
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    const px = -(y1 - y0) / n, py = (x1 - x0) / n, o = grosor >> 1;
    // Seba (05-12, rendimiento): los puntos seguidos en la misma fila (o columna) se pintan como un solo rectángulo (mismo dibujo, muchas menos llamadas)
    let sx = 0, sy = 0, lx = 0, ly = 0, dir = 0, hay = false;
    const vacia = () => g.fillRect(Math.min(sx, lx), Math.min(sy, ly), Math.abs(lx - sx) + grosor, Math.abs(ly - sy) + grosor);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const j = zig ? Math.round((hash(Math.floor(i / 4), seed, 3) - 0.5) * zig * 2) * (i % n ? 1 : 0) : 0;
      const x = Math.round(x0 + (x1 - x0) * t + px * j) - o, y = Math.round(y0 + (y1 - y0) * t + py * j) - o;
      if (hay) {
        if (x === lx && y === ly) continue;
        if (dir !== 2 && y === sy && y === ly && Math.abs(x - lx) === 1) { dir = 1; lx = x; continue; }
        if (dir !== 1 && x === sx && x === lx && Math.abs(y - ly) === 1) { dir = 2; ly = y; continue; }
        vacia();
      }
      sx = lx = x; sy = ly = y; dir = 0; hay = true;
    }
    if (hay) vacia();
  }

  // -------------------------------------------------------- frame principal
  draw(view, info, dt) {
    this._formasCuadro = 0;   // V18.4: formas nuevas creadas en este cuadro (ver formaEn)
    const { metaById, myId, pred } = info;
    view = view && this.filtraCapaRonin(view, myId);   // Ronin: quien está en su arena solo ve la arena; los de afuera no ven a los que se fueron
    this._myId = myId; this.metaVista = metaById; this._agua = false;
    this.vistaPj = view ? view.players : []; this.vistaZonas = view ? view.zones : [];   // Parts: retrato del engullido y lengua en curso   // Seba (07-12): para saber la skin de cada jugador
    this.time += dt;
    const g = this.g;
    g.imageSmoothingEnabled = false;
    g.fillStyle = PALETA.tinta;
    g.fillRect(0, 0, this.W, this.H);
    if (!view) return;
    this.ensureAssets();

    const me = view.players.find(p => p.id === myId && (p.flags & (1 | 32768)));
    this.timMay = null;   // Seba (31-10): timers del Mayhem (solo los ve quien juega Su'rulfar)
    { const yo = view.players.find(p => p.id === myId); if (yo && yo.my) { this.timMay = new Map(); for (const [id, a, b] of yo.my) this.timMay.set(id, [a, b]); } }
    // Dirección del apuntado automático (enemigo visible más cercano), para dibujar guías sin arrastrar
    this.autoA = null;
    if (me && (me.flags & 1)) { let bd = 700; for (const q of view.players) { if (q.id === myId || !(q.flags & 1) || (this.equipos && this.equipos[q.id] === this.equipos[myId]) || (q.flags & (8 | 8388608))) continue; const d = Math.hypot(q.x - me.x, q.y - me.y); if (d < bd) { bd = d; this.autoA = Math.atan2(q.y - me.y, q.x - me.x); } } if (this.autoA === null) this.autoA = me.f; }
    let tx = me ? (pred ? pred.x : me.x) : 0, ty = me ? (pred ? pred.y : me.y) : 0;
    const k = 1 - Math.exp(-dt * 9);
    // Seba (30-10): muerto, la cámara sigue a un aliado o se arrastra libre
    let seguir = !!me || !this.camLista;
    const sp = !me && this.spec;
    if (sp && sp.id) { const q = view.players.find(p => p.id === sp.id && (p.flags & 1)); if (q) { tx = q.x; ty = q.y; seguir = true; } }
    else if (sp && sp.libre) { this.cam.x = sp.x; this.cam.y = sp.y; }
    if (seguir) {
      this.cam.x = lerp(this.cam.x, tx, k);
      this.cam.y = lerp(this.cam.y, ty, k);
      this.camLista = true;
    }
    this.ox = Math.round(this.W / 2 - this.cam.x * ESC);
    this.oy = Math.round(this.H / 2 - this.cam.y * ESC);

    // Piso
    const A = this.arena;
    g.drawImage(A.canvas, this.ox - A.C, this.oy - A.C);
    if (this.mapa === 'volcan') this.drawVolcan(view);
    if (this.mapa === 'cumbre') this.drawCumbre(view);
    if (view.hpt) this.drawPortalesHenrik(view);   // Henrik: portales (cualquier mapa)
    if (this.mapa === 'fortaleza') this.drawFortaleza(view);
    if (this.mapa === 'mina') this.drawMina(view);   // Seba (17-12): Asedio — bases
    if (this.mapa === 'santuario') this.drawSantuario(view);   // Seba (13-12): bases y altares   // Seba (05-12): Cumbre — bases, Heleo, bandera   // Seba (13-11): lava viva y guarida del jefe

    // Llamas de las casas quemadas
    if (A.fuegos) for (const [fx, fy, s] of A.fuegos) {
      const cx = this.ox + Math.round(fx), cy = this.oy + Math.round(fy);
      if (cx < -10 || cy < -10 || cx > this.W + 10 || cy > this.H + 10) continue;
      const fr = Math.floor(this.time * 8 + s) % 3;
      const ll = otro('antorcha', fr);
      g.drawImage(ll, cx - 3, cy - 4); g.drawImage(otro('antorcha', (fr + 1) % 3), cx + 5, cy);
    }

    // 1v1 / 2v2: cámara de The Cucko y círculos de cada lado
    if (view.zo) { if (CONFIG.CUCKO.activo) this.drawCamara(); this.drawObjetivos(view.zo); }
    this.dibujaArenaRonin(view.zones);   // Ronin: su arena (piso propio) o, desde el mapa, la grieta donde se fueron

    this.zonasNymoraVista = view.zones.filter(z => z.kind === 'muroNymora');   // Nymora: sus muros (para cortar rayos y chorros en el dibujo)
    this.dibujaVinoTon(view.zones);   // Ton: vino en el piso, debajo de todo
    this.dibujaSueloArkion(view.zones);   // Arkion: Tierra corrupta en el piso
    this.dibujaSueloReuk(view.zones);   // Reuk: Sentencia en el piso
    this.dibujaTierraIkik();   // Ikik: camino de tierra levantada de la Madriguera
    // Avisos en el suelo (golpes fuertes, bombas, miras)
    for (const z of view.zones) {
      const cx = this.gx(z.x), cy = this.gy(z.y), r = Math.round(z.r * ESC);
      if (z.kind === 'manaArgus') {   // Argus: gota de maná (Seba 26-11) — cristal rúnico celeste y azul con halo dorado, para que se vea y no se confunda con agua
        const g = this.g, T = this.time, fin = z.prog > 0.8 && Math.floor(T * 8) % 2, bob = Math.round(Math.sin(T * 3 + z.id) * 2), y = cy - 9 + bob;
        g.globalAlpha = 0.35; this.bolaPixel(cx, cy + 2, 5, PALETA.tinta); g.globalAlpha = 1;   // sombra
        if (!fin) {
          g.globalAlpha = 0.3 + 0.15 * Math.sin(T * 5); this.discDither(cx, y, 11, PALETA.oro2, 2, Math.floor(T * 8)); g.globalAlpha = 1;   // halo dorado
          this.ring(cx, y, 9, PALETA.oro1, 0.5, 1);
          for (let i = 0; i < 4; i++) { const b = T * 2.5 + i * TAU / 4; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * 9), Math.round(y + Math.sin(b) * 9), 1, 1); }
          // gota-cristal: punta arriba, panza redonda abajo, facetas celestes y azules
          const y0 = y - 6;
          this.formaEn('1v:orbeHamsa', 9, 13, (cg) => {
          const rows = [[0, 0], [-1, 1], [-1, 1], [-2, 2], [-2, 2], [-3, 3], [-3, 3], [-3, 3], [-3, 3], [-2, 2], [-1, 1]], y0 = 1, cx = 4;
          cg.fillStyle = PALETA.tinta; rows.forEach(([l, r], i) => cg.fillRect(cx + l - 1, y0 + i - 1, r - l + 3, 3));
          rows.forEach(([l, r], i) => { for (let x = l; x <= r; x++) { cg.fillStyle = x < 0 ? (i > 6 ? PALETA.marea1 : PALETA.acero1) : x === 0 ? PALETA.acero2 : (i > 6 ? PALETA.marea0 : PALETA.marea1); cg.fillRect(cx + x, y0 + i, 1, 1); } });
          cg.fillStyle = PALETA.pergamino2; cg.fillRect(cx - 1, y0 + 3, 1, 2); cg.fillRect(cx - 2, y0 + 6, 1, 1);   // brillo
          cg.fillStyle = PALETA.oro2; cg.fillRect(cx, y0 + 6, 1, 1); cg.fillRect(cx - 1, y0 + 7, 3, 1); cg.fillRect(cx, y0 + 8, 1, 1);   // runa dorada adentro
          }, cx - 4, y - 7);
          if (Math.floor(T * 3 + z.id) % 4 === 0) { g.fillStyle = PALETA.pergamino2; g.fillRect(cx + 3, y0 - 1, 1, 3); g.fillRect(cx + 2, y0, 3, 1); }   // destello
        }
        continue;
      }
      { const g = this.g, T = this.time;   // Bipper: la antena va en la capa del suelo (detrás de los héroes)
      if (z.kind === 'antenaBipper') {   // antena eléctrica (Seba 24-11: más robusta): base de piedra en tres escalones, trípode de hierro, poste con aisladores y bobinas de cobre, esfera que chisporrotea
        const R = Math.round(z.r * ESC), up = Math.min(1, z.prog * HABILIDADES.antenaBipper.dur / 0.35), hgt = Math.round(28 * up), fin = z.prog > 0.85 && Math.floor(T * 10) % 2;
        g.globalAlpha = 0.14; this.discDither(cx, cy, R, PALETA.marea2, 2, Math.floor(T * 6)); g.globalAlpha = 1;
        for (let i = 0; i < 32; i++) { if ((i + Math.floor(T * 6)) % 2) continue; const b = i * TAU / 32 + T * 0.6; g.fillStyle = fin ? PALETA.piedra3 : PALETA.marea2; g.fillRect(Math.round(cx + Math.cos(b) * R), Math.round(cy + Math.sin(b) * R), 2, 1); }
        // base: tres escalones de piedra con remaches y óxido
        g.fillStyle = PALETA.tinta; g.fillRect(cx - 8, cy - 1, 17, 5); g.fillRect(cx - 6, cy - 4, 13, 4); g.fillRect(cx - 4, cy - 6, 9, 3);
        g.fillStyle = PALETA.piedra1; g.fillRect(cx - 7, cy, 15, 3); g.fillStyle = PALETA.piedra2; g.fillRect(cx - 5, cy - 3, 11, 3); g.fillStyle = PALETA.piedra3; g.fillRect(cx - 3, cy - 5, 7, 2); g.fillRect(cx - 5, cy - 3, 11, 1);
        g.fillStyle = PALETA.madera1; g.fillRect(cx + 3, cy + 1, 3, 1); g.fillRect(cx - 4, cy - 2, 2, 1); g.fillStyle = PALETA.tinta; for (const dx of [-6, -2, 2, 6]) g.fillRect(cx + dx, cy + 1, 1, 1);
        if (hgt > 4) {
          this.linea(cx - 6, cy - 2, cx - 1, cy - 4 - Math.round(hgt * 0.45), PALETA.tinta, 0, 0, 2); this.linea(cx + 6, cy - 2, cx + 1, cy - 4 - Math.round(hgt * 0.45), PALETA.tinta, 0, 0, 2);   // trípode
          g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, cy - 5 - hgt, 5, hgt + 1); g.fillStyle = PALETA.acero1; g.fillRect(cx - 1, cy - 4 - hgt, 3, hgt); g.fillStyle = PALETA.acero2; g.fillRect(cx - 1, cy - 4 - hgt, 1, hgt);
        }
        if (up >= 1) {
          const top = cy - 32;
          for (const [yy, w, c] of [[top + 10, 9, PALETA.pergamino1], [top + 18, 7, PALETA.pergamino1]]) { g.fillStyle = PALETA.tinta; g.fillRect(cx - (w >> 1) - 1, yy - 1, w + 2, 3); g.fillStyle = c; g.fillRect(cx - (w >> 1), yy, w, 1); }   // aisladores
          for (let j = 0; j < 3; j++) { const yy = top + 12 + j * 2; g.fillStyle = PALETA.tinta; g.fillRect(cx - 3, yy, 7, 2); g.fillStyle = (j + Math.floor(T * 6)) % 3 ? PALETA.oro0 : PALETA.oro1; g.fillRect(cx - 2, yy, 5, 1); }   // bobina de cobre
          g.fillStyle = (Math.floor(T * 4) % 2) ? PALETA.carmesi2 : PALETA.carmesi0; g.fillRect(cx + 2, top + 22, 1, 1);   // lucecita
          const tx = cx, ty = top + 4; g.globalAlpha = 0.5; this.discDither(tx, ty, 6, PALETA.marea2, 2, Math.floor(T * 12)); g.globalAlpha = 1;
          this.bolaPixel(tx, ty, 4, PALETA.tinta); this.bolaPixel(tx, ty, 3, PALETA.marea1); this.bolaPixel(tx, ty, 2, Math.floor(T * 10) % 2 ? PALETA.marea2 : PALETA.pergamino2);
          for (let i = 0; i < 2; i++) { const b = Math.floor(T * 9) * 2.4 + i * 3.1; if ((Math.floor(T * 9) + i) % 3 === 2) continue; this.rayoKaio(tx, ty, Math.round(cx + Math.cos(b) * R * 0.92), Math.round(cy + Math.sin(b) * R * 0.92), i ? PALETA.oro2 : PALETA.marea2, Math.floor(T * 30) + i * 5); }
          for (let i = 0; i < 3; i++) { const b = T * 5 + i * TAU / 3; g.fillStyle = PALETA.pergamino2; g.fillRect(Math.round(tx + Math.cos(b) * 6), Math.round(ty + Math.sin(b) * 6), 1, 1); }
        }
        continue;
      } }
      const t = Math.floor(this.time * 10);
      const parpadeo = z.prog > 0.7 && (t % 2);
      if (z.kind === 'circulo' || z.kind === 'circuloBomba') {
        this.discDither(cx, cy, Math.max(1, Math.round(r * z.prog)), PALETA.carmesi1, 2, t);
        this.ring(cx, cy, r, parpadeo ? PALETA.pergamino2 : PALETA.carmesi2, 1);
        if (z.kind === 'circuloBomba' && z.prog >= 1 - 1 / HABILIDADES.granBombazo.aviso) {   // Seba (24-11, V10.4): «!» grande en el centro el último segundo
          const g = this.g, b = Math.floor(this.time * 6) % 2, y = cy - 6 - b;
          g.fillStyle = PALETA.tinta; g.fillRect(cx - 4, y - 18, 9, 16); g.fillRect(cx - 4, y + 1, 9, 7);
          g.fillStyle = b ? PALETA.pergamino2 : PALETA.oro2; g.fillRect(cx - 2, y - 16, 5, 12); g.fillRect(cx - 2, y + 3, 5, 3);
        }
      } else if (z.kind === 'cono') {
        const rr = Math.max(2, Math.round(r * z.prog));
        for (let k = 4; k <= rr; k += 3) this.arc(cx, cy - 2, k, z.a - z.w / 2, z.a + z.w / 2, PALETA.carmesi1, 1);
        this.arc(cx, cy - 2, r, z.a - z.w / 2, z.a + z.w / 2, parpadeo ? PALETA.pergamino2 : PALETA.carmesi2, 1);
        for (const s of [-1, 1]) this.linea(cx, cy - 2, Math.round(cx + Math.cos(z.a + s * z.w / 2) * r), Math.round(cy - 2 + Math.sin(z.a + s * z.w / 2) * r), PALETA.carmesi2);
      } else if (z.kind === 'bombaJet') {
        // Bomba del Jetpack en el suelo: zona roja que se llena + bomba con mecha que parpadea
        const R0 = Math.round(z.r * ESC);
        this.ring(cx, cy, R0, PALETA.tinta, 1, 3);
        this.ring(cx, cy, R0, parpadeo ? PALETA.oro2 : PALETA.carmesi2, 1, 1);
        this.ring(cx, cy, Math.max(2, Math.round(R0 * z.prog)), PALETA.carmesi1, 0.6, 1);
        const sb = otro('bombaLob', Math.floor(this.time * 12));
        const bw = Math.round(sb.width * 1.5), bh = Math.round(sb.height * 1.5);
        this.g.drawImage(sb, cx - (bw >> 1), cy - bh + 4, bw, bh);
      } else if (z.kind === 'bomba') {
        // Sombra donde va a caer: crece a medida que baja la bomba
        const rr = Math.max(1, Math.round(2 + z.prog * 4));
        this.discDither(cx, cy, rr, PALETA.tinta, 2, 0);
        this.ring(cx, cy, Math.round(z.r * ESC), PALETA.carmesi1, 0.35, 1);
      } else if (z.kind === 'tajo') {
        // Aviso del Sablazo: camino morado que se llena mientras Takichi canaliza
        const x2 = Math.round(cx + Math.cos(z.a) * r), y2 = Math.round(cy + Math.sin(z.a) * r);
        const w = Math.max(3, Math.round(z.w * ESC));
        this.linea(cx, cy, x2, y2, PALETA.tinta, 0, 0, w + 2);
        this.linea(cx, cy, x2, y2, PALETA.noche, 0, 0, w);
        this.linea(cx, cy, Math.round(cx + (x2 - cx) * z.prog), Math.round(cy + (y2 - cy) * z.prog), parpadeo ? PALETA.pergamino2 : PALETA.magia, 0, 0, Math.max(2, w - 2));
      } else if (z.kind === 'nubeMald') {
        // Maldición de Karilthal (Seba 31-10): nube morada y negra que crece hasta su alcance
        const rr = Math.max(2, Math.round(r * z.prog));
        this.discDither(cx, cy, rr, PALETA.tinta, 2, t);
        this.discDither(cx, cy, Math.max(1, rr - 3), PALETA.magia, 2, t + 1);
        this.ring(cx, cy, rr, PALETA.magia, 1);
        this.ring(cx, cy, Math.max(1, rr - 2), PALETA.tinta, 1);
        for (let k = 0; k < 10; k++) {   // jirones de humo en el borde
          const a = k * 0.628 + this.time * 1.5, q = rr + ((k + t) % 3) - 1;
          this.g.fillStyle = k % 2 ? PALETA.magia : PALETA.noche;
          this.g.fillRect(Math.round(cx + Math.cos(a) * q) - 1, Math.round(cy + Math.sin(a) * q) - 1, 3, 2);
        }
        this.ring(cx, cy, r, PALETA.magia, 1);
      } else if (z.kind === 'cuadro') {
        // Danza silenciosa: cuadrado morado
        const L = r;
        this.g.fillStyle = PALETA.magia;
        for (let i = -L; i <= L; i += 2) {
          if ((i + t) % 6 < 4) { this.g.fillRect(cx + i, cy - L, 1, 1); this.g.fillRect(cx + i, cy + L, 1, 1); this.g.fillRect(cx - L, cy + i, 1, 1); this.g.fillRect(cx + L, cy + i, 1, 1); }
        }
        this.g.globalAlpha = 0.18; this.g.fillRect(cx - L, cy - L, L * 2, L * 2); this.g.globalAlpha = 1;
      } else if (z.kind === 'dagaPiso') {
        // Cuchilla de Shai clavada en el piso (vuelve a ella al terminar): mango oscuro, hoja color magenta enterrada
        const ca = Math.cos(z.a), sa = Math.sin(z.a), x0 = Math.round(cx - ca * 6), y0 = Math.round(cy - sa * 6 - 6);
        this.linea(x0, y0, cx, cy, PALETA.tinta, 0, 0, 4);
        this.linea(x0, y0, Math.round(cx - ca * 3), Math.round(cy - sa * 3 - 3), PALETA.noche, 0, 0, 2);
        this.linea(Math.round(cx - ca * 3), Math.round(cy - sa * 3 - 3), cx, cy, PALETA.carmesi2, 0, 0, 2);
        if (parpadeo) { this.g.fillStyle = PALETA.pergamino2; this.g.fillRect(cx, cy, 1, 1); }
      } else if (z.kind === 'portal') {
        // Paso celestial: portal de salida color magia que se abre donde va a aparecer Gaia
        const rr = Math.max(3, Math.round(r * (0.4 + z.prog * 0.6)));
        this.ring(cx, cy, rr + 1, PALETA.tinta, 1, 3);
        this.ring(cx, cy, rr, parpadeo ? PALETA.pergamino2 : PALETA.magia, 1, 2);
        this.ring(cx, cy, Math.max(1, rr - 4), PALETA.carmesi2, 1, 1);
        this.linea(this.gx(z.ox), this.gy(z.oy), cx, cy, PALETA.magia, 0, 0, 1);
      } else if (z.kind === 'meteoro') {
        // Lluvia de estrellas: círculo de aviso que se llena y la estrella que cae
        this.discDither(cx, cy, Math.max(1, Math.round(r * z.prog)), PALETA.magia, 2, t);
        this.ring(cx, cy, r, PALETA.tinta, 1, 3);
        this.ring(cx, cy, r, parpadeo ? PALETA.pergamino2 : PALETA.oro2, 1, 1);
        const alto = Math.round((1 - z.prog) * 90), s = otro('meteoro', Math.floor(this.time * 10));
        this.g.drawImage(s, cx - s.width * 2 + Math.round(alto * 0.4), cy - s.height * 3 - alto, s.width * 4, s.height * 4);   // Seba (05-11): meteoros el doble de grandes
      } else if (z.kind === 'grillete') {
        // Tek'Tal canalizando el Grillete: camino de piedra que se llena (aviso para el rival)
        const x2 = Math.round(cx + Math.cos(z.a) * r), y2 = Math.round(cy + Math.sin(z.a) * r);
        const w = Math.max(3, Math.round(z.w * ESC));
        this.linea(cx, cy, x2, y2, PALETA.tinta, 0, 0, w + 2);
        this.linea(cx, cy, x2, y2, PALETA.piedra0, 0, 0, w);
        this.linea(cx, cy, Math.round(cx + (x2 - cx) * z.prog), Math.round(cy + (y2 - cy) * z.prog), parpadeo ? PALETA.oro2 : PALETA.antorcha, 0, 0, Math.max(2, w - 2));
      } else if (z.kind === 'erupcion') {
        // Erupción: el anillo donde va a reventar el géiser brilla en magma antes de estallar
        const w = Math.round(z.w * ESC);
        const r0 = Math.max(1, r - w);
        this.ring(cx, cy, r + w, PALETA.tinta, 1, 2);
        this.ring(cx, cy, r + w, parpadeo ? PALETA.oro2 : PALETA.antorcha, 1, 1);
        this.ring(cx, cy, r0, PALETA.carmesi1, 0.8, 1);
        for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + z.prog, rr = r + Math.round((hash(i, 2, z.id) - 0.5) * w * 1.5); this.px(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr) - (t + i) % 3, PALETA.antorcha); }
      } else if (z.kind === 'siegaAviso') {
        // Siega: media luna oscura que se llena mientras Tenebris canaliza
        const rr = Math.max(2, Math.round(r * z.prog));
        for (let k = 4; k <= rr; k += 3) this.arc(cx, cy - 2, k, z.a - z.w / 2, z.a + z.w / 2, PALETA.noche, 1);
        this.arc(cx, cy - 2, r, z.a - z.w / 2, z.a + z.w / 2, PALETA.tinta, 3);
        this.arc(cx, cy - 2, r, z.a - z.w / 2, z.a + z.w / 2, parpadeo ? PALETA.pergamino2 : PALETA.bosque2, 1);
      } else if (z.kind === 'pozoAviso') {
        // Pozo de la maldad: un pozo negro se abre donde va a aparecer Tenebris
        const rr = Math.max(3, Math.round(r * (0.25 + z.prog * 0.75)));
        this.discDither(cx, cy, rr, PALETA.tinta, 2, t);
        this.ring(cx, cy, r, PALETA.tinta, 1, 3);
        this.ring(cx, cy, r, parpadeo ? PALETA.pergamino2 : PALETA.bosque1, 1, 1);
        for (let i = 0; i < 6; i++) { const a = this.time * 2 + i * (TAU / 6), d = rr * 0.7; this.px(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * 0.8), PALETA.bosque2); }
      } else if (z.kind === 'pozoMaldito') {
        // Fatum (Seba 05-11): pozo de huesos que atrapa — fondo oscuro sembrado de huesos y calaveras, borde grueso y cerco de estacas de hueso; un pulso verde por cada aturdido
        const g = this.g, T = this.time;
        this.discDither(cx, cy, r, PALETA.tinta, 1, 0);
        this.discDither(cx, cy, r - 3, PALETA.piedra0, 2, 0);
        const nB = Math.round(r * r / 70);
        for (let i = 0; i < nB; i++) {   // huesos y calaveras en el fondo
          const a = hash(i, 3, z.id) * TAU, d = (r - 9) * Math.sqrt(hash(i, 7, z.id)), x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d);
          if (i % 6 === 0) this.calaveraHueso(x, y); else this.hueso(x, y, Math.floor(hash(i, 11, z.id) * 4), 5 + 2 * Math.floor(hash(i, 13, z.id) * 2));
        }
        const fase = (z.prog * 5) % 1;   // un pulso por segundo
        this.ring(cx, cy, Math.round(r * (1 - fase)), PALETA.espectro2, fase, 2);
        this.ring(cx, cy, r, PALETA.tinta, 1, 5);
        this.ring(cx, cy, r - 1, Math.floor(T * 6) % 2 ? PALETA.espectro2 : PALETA.espectro1, 1, 2);
        const nP = Math.max(12, Math.round(r / 4)), postes = [];
        for (let i = 0; i < nP; i++) { const a = i * (TAU / nP); postes.push([Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), i]); }
        postes.sort((p1, p2) => p1[1] - p2[1]);
        for (const [x, y, i] of postes) {   // cerco de estacas de hueso
          const h = 7 + (i % 3 === 0 ? 3 : 0);
          g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - h - 1, 4, h + 2);
          g.fillStyle = PALETA.pergamino1; g.fillRect(x - 1, y - h, 2, h);
          g.fillStyle = PALETA.pergamino2; g.fillRect(x - 1, y - h, 1, h);
          g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - h - 2, 6, 3); g.fillStyle = PALETA.pergamino2; g.fillRect(x - 2, y - h - 2, 4, 2);   // punta con nudo
          if (i % 2 === 0) this.llama(x, y + 1, 0.35, 'espectro', i * 1.3);
        }
        for (let i = 0; i < 2; i++) { const ph = (T * 0.6 + i / 2) % 1, a = hash(i, 5, z.id) * TAU, d = r * 0.5 * hash(i, 9, z.id); g.globalAlpha = 1 - ph; this.calaveraVerde(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d - ph * 22), 1); }
        g.globalAlpha = 1;
      } else if (z.kind === 'lamparaMina') {
        // Jürgen: lámpara de mina — luz cálida y temblorosa en el radio, polillas de chispas y la lámpara de hierro en el centro
        const g = this.g, T = this.time, vida = 1 - z.prog, tiembla = 1 + Math.sin(T * 13) * 0.02 + Math.sin(T * 7.3) * 0.02;
        g.globalAlpha = 0.28 * Math.min(1, vida * 4); this.discDither(cx, cy, Math.round(r * tiembla), PALETA.oro2, 3, Math.floor(T * 4)); g.globalAlpha = 0.22; this.discDither(cx, cy, Math.round(r * 0.55), PALETA.pergamino2, 2, Math.floor(T * 4)); g.globalAlpha = 1;
        this.ring(cx, cy, r, PALETA.oro1, 0.5 + 0.5 * vida, 1);
        for (let i = 0; i < 6; i++) { const a = T * (0.8 + i * 0.13) + i * 1.7, d = 10 + (i * 9) % 22; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy - 10 + Math.sin(a * 1.3) * d * 0.5), 1, 1); }
        this.lamparaAntigua(cx, cy + 2);
      } else if (z.kind === 'castigoOrbe') {
        // Fatum (Seba 05-11): el alma del Castigo queda donde se lanzó, cargando, con flechas hacia donde va a salir
        const seg = z.prog * HABILIDADES.castigo.max * 1.1667, lv = Math.min(3, Math.floor(seg)), k = Math.min(1, seg / HABILIDADES.castigo.max);
        const yy = cy - 8 + Math.round(Math.sin(this.time * 4) * 1.5), rr = Math.round((3 + lv * 2) * 1.15) + (Math.floor(this.time * 10) % 2);   // Seba (05-11): 15% más grande
        const ca = Math.cos(z.a), sa = Math.sin(z.a);
        if (this.esAliado(z.owner)) for (let i = 0; i < 3; i++) {   // chevrons de dirección (Seba 05-11: el enemigo no los ve)
          const d = rr + 8 + ((this.time * 26 + i * 9) % 27), x = Math.round(cx + ca * d), y = Math.round(cy + sa * d), on = i === Math.floor(this.time * 6) % 3;
          this.linea(x - Math.round(ca * 4 - sa * 4), y - Math.round(sa * 4 + ca * 4), x, y, on ? PALETA.espectro2 : PALETA.espectro1, 0, 0, 1);
          this.linea(x - Math.round(ca * 4 + sa * 4), y - Math.round(sa * 4 - ca * 4), x, y, on ? PALETA.espectro2 : PALETA.espectro1, 0, 0, 1);
        }
        this.discDither(cx, cy + 2, rr + 3, PALETA.espectro0, 3, Math.floor(this.time * 6));   // sombra verde en el piso
        this.bolaPixel(cx, yy, rr + 1, PALETA.tinta); this.bolaPixel(cx, yy, rr, PALETA.espectro1); this.bolaPixel(cx - 1, yy - 1, Math.max(1, rr - 2), PALETA.espectro2);
        if (lv >= 1) this.calaveraVerde(cx, yy, lv >= 3 ? 2 : 1);
        this.llama(cx, yy - rr + 2, 0.5 + lv * 0.15, 'espectro', 3);
        this.arc(cx, cy + 2, rr + 6, -Math.PI / 2, -Math.PI / 2 + TAU * k, PALETA.espectro2, 1);   // anillo de carga
      } else if (z.kind === 'chaosLinea') {
        // Fatum (Seba 09-11): mientras canaliza, la línea de fuego verde donde caerán los 3 meteoros (la ven todos)
        const x2 = this.gx(z.ox), y2 = this.gy(z.oy), H = HABILIDADES.chaos, k = z.prog;
        const g = this.g; g.globalAlpha = 0.35 + 0.4 * k;
        this.linea(cx, cy, x2, y2, PALETA.espectro1, 0, 0, 3);
        for (let i = 0; i < H.meteoros; i++) { const f = i / (H.meteoros - 1), mx = Math.round(cx + (x2 - cx) * f), my = Math.round(cy + (y2 - cy) * f);
          g.globalAlpha = 0.1 + 0.2 * k; this.discDither(mx, my, r, PALETA.espectro1, 3, t); g.globalAlpha = 0.7; this.ring(mx, my, r, PALETA.espectro2, 0.6, 1); }
        g.globalAlpha = 1;
      } else if (z.kind === 'chaosCae') {
        // Fatum: proyectil del Chaos cayendo — marca que se cierra y bola de fuego verde con calavera que baja
        const k = z.prog, rr = Math.max(3, Math.round(r * (1 - k * 0.5)));
        this.ring(cx, cy, r, PALETA.espectro0, 0.6, 1); this.ring(cx, cy, rr, PALETA.espectro2, 0.5 + k * 0.5, 1);
        const yy = cy - Math.round((1 - k) * 70), xx = cx - Math.round((1 - k) * 20);
        this.linea(xx - 10, yy - 24, xx, yy, PALETA.tinta, 0, 0, 8); this.linea(xx - 10, yy - 24, xx, yy, PALETA.espectro0, 0, 0, 6); this.linea(xx - 6, yy - 14, xx, yy, PALETA.espectro1, 0, 0, 3);
        this.bolaPixel(xx, yy, 7, PALETA.tinta); this.bolaPixel(xx, yy, 6, PALETA.espectro1); this.bolaPixel(xx - 1, yy - 1, 4, PALETA.espectro2); this.calaveraVerde(xx, yy, 2);
      } else if (z.kind === 'polvoVudu') {   // Bambaa (Seba 13-11, V7.7): polvo vudú — mezcla de la arena de Kiro y el polvo de Vario, en morado: base punteada, humo que gira y granos que suben
        const g = this.g, T = this.time, vida = 1 - z.prog, fade = Math.min(1, vida * 4);
        g.globalAlpha = 0.45 * fade; this.discDither(cx, cy, r, PALETA.vacio1, 2, Math.floor(T * 6) % 2); g.globalAlpha = 0.3 * fade; this.discDither(cx, cy, Math.round(r * 0.6), PALETA.magia, 3, 1); g.globalAlpha = 1;
        this.ring(cx, cy, r, PALETA.vacio2, 0.5 * fade, 1);
        g.globalAlpha = 0.85 * fade;
        for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + T * 0.9, d = r * (0.35 + 0.45 * ((i * 37) % 10) / 10); this.humoMorado(cx + Math.cos(b) * d, cy + Math.sin(b) * d * 0.8, 3 + (i % 3), i); }
        for (let i = 0; i < 14; i++) { const ph = (T * 0.8 + hash(i, z.id, 5)) % 1, b = hash(i, 3, z.id) * TAU, d = r * Math.sqrt(hash(i, 9, z.id)); g.globalAlpha = fade * (1 - ph); g.fillStyle = i % 3 ? PALETA.vacio2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.8 - ph * 14), 1, 1); }
        g.globalAlpha = 1;
      } else if (z.kind === 'brasasBiteroi') { this.fuegoBiteroi(z, cx, cy, r);
      } else if (z.kind === 'fuegoGolagore') {   // Golagore (Seba 13-11, V7.5): rastro de fuego de la Embestida — brasas en el suelo y 2 llamas que se apagan
        const vida = 1 - z.prog, g = this.g;
        g.globalAlpha = 0.35 + 0.3 * vida; this.discDither(cx, cy, r, PALETA.antorcha, 2, z.id % 2); g.globalAlpha = 1;
        for (let i = 0; i < 2; i++) { const ph = (this.time * 1.6 + i * 0.5 + (z.id % 7) * 0.13) % 1, a = hash(i, z.id, 3) * TAU, d = r * 0.45; this.llama(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, (0.45 + 0.35 * Math.sin(ph * Math.PI)) * Math.min(1, vida * 2), 'rojo', i + z.id); }
      } else if (z.kind === 'fuegoVerde') {
        // Fatum: piso en llamas verdes (fuegos que se encienden y apagan en distintos puntos del radio)
        const vida = 1 - z.prog;
        this.discDither(cx, cy, r, PALETA.espectro0, 3, Math.floor(this.time * 4));
        this.ring(cx, cy, r, PALETA.espectro1, 0.4 + vida * 0.6, 1);
        const fl = [];
        for (let i = 0; i < 7; i++) { const ciclo = this.time * 1.8 + i * 0.41, n = Math.floor(ciclo), ph = ciclo - n, a = hash(i, n, z.id) * TAU, d = r * (0.15 + 0.8 * Math.sqrt(hash(i, n, 7))), v = Math.sin(Math.PI * ph); if (v > 0.15) fl.push([Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * 0.9), v, i]); }
        fl.sort((q1, q2) => q1[1] - q2[1]);
        for (const [fx, fy, v, i] of fl) this.llama(fx, fy, (0.55 + 0.6 * v) * Math.min(1, vida * 2.5), 'espectro', i * 1.7);
      } else if (z.kind === 'impactoLei') {
        // Lei: marca del impacto (0,25 s) — anillo claro que se cierra, varillas de abanico en el suelo y la ráfaga que baja
        const g = this.g, k = z.prog, T = this.time;
        g.globalAlpha = 0.3 + 0.4 * k; this.discDither(cx, cy, r, PALETA.acero0, 2, t); g.globalAlpha = 1;
        this.ring(cx, cy, r, PALETA.tinta, 1, 3); this.ring(cx, cy, r, Math.floor(T * 20) % 2 ? PALETA.pergamino2 : PALETA.acero2, 1, 1);
        this.ring(cx, cy, Math.max(2, Math.round(r * (1 - k))), PALETA.acero2, 1, 1);
        for (let i = 0; i < 7; i++) { const b = -Math.PI / 2 - 1.2 + i * 0.4, rr = Math.round(r * (0.4 + 0.5 * k)); g.globalAlpha = 0.7; this.linea(cx, cy, Math.round(cx + Math.cos(b) * rr), Math.round(cy + Math.sin(b) * rr * 0.75), PALETA.acero1, 0, 0, 1); }
        g.globalAlpha = 1;
        this.rafagaVendaval(cx, cy, k, z.id);
      } else if (z.kind === 'ondaAldor') {
        // Aldor (Seba 10-11): la onda abarca todo el largo del muro — un frente ancho de tierra que avanza desde Aldor,
        // con grietas paralelas por donde ya pasó, polvo en el frente y rocas que saltan a lo ancho
        const g = this.g, ox = this.gx(z.ox), oy = this.gy(z.oy), ca = Math.cos(z.a), sa = Math.sin(z.a), w = Math.round(z.r * ESC);
        for (let i = 0; i < 5; i++) { const off = (i - 2) * (w / 2.2); this.linea(Math.round(ox - sa * off), Math.round(oy + ca * off), Math.round(cx - sa * off), Math.round(cy + ca * off), PALETA.tinta, 1.5, z.id + i, 3); this.linea(Math.round(ox - sa * off), Math.round(oy + ca * off), Math.round(cx - sa * off), Math.round(cy + ca * off), PALETA.madera0, 1.5, z.id + i, 1); }
        g.globalAlpha = 0.4; for (let i = -3; i <= 3; i++) this.discDither(Math.round(cx - sa * i * w / 3.5), Math.round(cy + ca * i * w / 3.5), 9, PALETA.madera1, 2, t + i); g.globalAlpha = 1;
        this.linea(Math.round(cx - sa * w), Math.round(cy + ca * w), Math.round(cx + sa * w), Math.round(cy - ca * w), PALETA.tinta, 2, z.id, 3); this.linea(Math.round(cx - sa * w), Math.round(cy + ca * w), Math.round(cx + sa * w), Math.round(cy - ca * w), PALETA.madera2, 2, z.id, 1);
        for (let i = 0; i < 9; i++) { const off = (i - 4) * (w / 4.5), ph = (this.time * 6 + i * 0.37) % 1, x = Math.round(cx - sa * off - ca * ph * 6), y = Math.round(cy + ca * off - sa * ph * 6 - Math.sin(Math.PI * ph) * 7);
          g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 4); g.fillStyle = i % 2 ? PALETA.piedra2 : PALETA.madera2; g.fillRect(x, y, 2, 2); }
        // marca del muro que va a salir (al alcance máximo)
        const H = HABILIDADES.muroAldor, mx = this.gx(z.ox + ca * H.alcance), my = this.gy(z.oy + sa * H.alcance), L = Math.round(H.largo * ESC / 2), q = H.esquina * ESC * 0.7071, col = parpadeo ? PALETA.oro1 : PALETA.piedra2;
        g.globalAlpha = 0.5 + 0.4 * z.prog; this.linea(Math.round(mx - sa * L), Math.round(my + ca * L), Math.round(mx + sa * L), Math.round(my - ca * L), col, 1, z.id, 2);
        for (const s of [-1, 1]) { const ex = mx - sa * L * s, ey = my + ca * L * s; this.linea(Math.round(ex), Math.round(ey), Math.round(ex - sa * q * s - ca * q), Math.round(ey + ca * q * s - sa * q), col, 1, z.id, 2); }   // rocas de las esquinas
        g.globalAlpha = 1;
      } else if (z.kind === 'ecoAviso') {
        // Aldor (Seba 09-11, V5.5): aviso de dónde caerán los ecos, solo para Aldor y sus aliados
        const aliado = z.owner === this._myId || (this.equipos && this.equipos[z.owner] && this.equipos[z.owner] === this.equipos[this._myId]);
        if (aliado) {
          const g = this.g;
          g.globalAlpha = 0.12 + 0.18 * z.prog; this.discDither(cx, cy, r, PALETA.bosque1, 3, t); g.globalAlpha = 0.85;
          this.ring(cx, cy, r, PALETA.tinta, 0.6, 3); this.ring(cx, cy, r, parpadeo ? PALETA.bosque1 : PALETA.madera2, 0.6, 1);
          this.ring(cx, cy, Math.max(2, Math.round(r * z.prog)), PALETA.bosque1, 1, 1); g.globalAlpha = 1;
        }
      } else if (z.kind === 'manoZeal') {
        // Zeal: mano del infierno — sale desde Zeal hacia adelante (ida), se abre y espera (buffer), y vuelve barriendo con surcos de sangre (vuelta)
        const g = this.g, H = HABILIDADES.manoInfierno, ox = this.gx(z.ox), oy = this.gy(z.oy), ca = Math.cos(z.a), sa = Math.sin(z.a), w = Math.round(z.r * ESC), T = this.time;
        const el = z.prog * (H.ida + H.buffer + H.vuelta), fase = el < H.ida ? 0 : el < H.ida + H.buffer ? 1 : 2;
        if (fase === 2) {   // surcos de uñas solo a la vuelta, desde la mano hacia el fondo (por donde ya barrió)
          const ex = this.gx(z.ox + ca * H.alcance), ey = this.gy(z.oy + sa * H.alcance);
          for (let i = -2; i <= 2; i++) { const off = i * w / 2.5; this.linea(Math.round(cx - sa * off), Math.round(cy + ca * off), Math.round(ex - sa * off), Math.round(ey + ca * off), PALETA.tinta, 1.5, z.id + i, 3); this.linea(Math.round(cx - sa * off), Math.round(cy + ca * off), Math.round(ex - sa * off), Math.round(ey + ca * off), i % 2 ? PALETA.carmesi0 : PALETA.carmesi1, 1.5, z.id + i, 1); }
        }
        if (fase === 1) {   // buffer: la mano abierta late sobre el punto, con un anillo de aviso
          const pul = 0.5 + 0.5 * Math.sin(T * 12);
          this.ring(cx, cy - 4, w + 2 + Math.round(pul * 3), PALETA.tinta, 0.8, 3); this.ring(cx, cy - 4, w + 2 + Math.round(pul * 3), PALETA.carmesi2, 0.8, 1);
        }
        g.globalAlpha = fase === 0 ? 0.25 + 0.35 * (el / H.ida) : 0.45; this.discDither(cx, cy, w, PALETA.carmesi0, 2, Math.floor(T * 10)); g.globalAlpha = 1;
        const k = fase === 0 ? 0.5 + 0.5 * (el / H.ida) : 1;   // en la ida va saliendo del suelo
        this.manoInfierno(cx, cy, fase === 2 ? z.a : z.a + Math.PI, w, k, T);   // ida: dedos hacia adelante; vuelta: garra hacia el punto de casteo
      } else if (z.kind === 'canalPozoZeal') {
        // Zeal: la marca del pozo, siempre visible, se LLENA de sangre antes de abrirse (distinta del pozo activo: aquí solo contorno
        // punteado, un charco que crece desde el centro y venas que corren del borde hacia adentro; nada de oleaje ni burbujas todavía)
        const g = this.g, k = z.prog, T = this.time;
        this.ring(cx, cy, r, PALETA.tinta, 0.8, 3); this.ring(cx, cy, r, Math.floor(T * 8) % 2 ? PALETA.carmesi1 : PALETA.carmesi0, 0.8, 1);   // contorno que titila
        g.globalAlpha = 0.3 + 0.5 * k; this.discDither(cx, cy, Math.max(3, Math.round(r * k)), PALETA.carmesi0, 1, 0); g.globalAlpha = 1;   // el charco crece hasta llenar la marca
        this.ring(cx, cy, Math.max(3, Math.round(r * k)), PALETA.carmesi1, 0.9, 1);
        for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + 0.4, d0 = r, d1 = r * k + (r - r * k) * (1 - ((T * 2 + i * 0.3) % 1)); this.linea(Math.round(cx + Math.cos(b) * d0), Math.round(cy + Math.sin(b) * d0 * 0.95), Math.round(cx + Math.cos(b) * d1), Math.round(cy + Math.sin(b) * d1 * 0.95), PALETA.carmesi1, 0, 0, 1); }   // venas que corren hacia el centro
        if (k > 0.75 && Math.floor(T * 10) % 2) this.ring(cx, cy, r + 2, PALETA.carmesi2, 1, 1);   // aviso: está por abrirse
      } else if (z.kind === 'pozoZeal') {
        // Zeal: pozo de sangre — charco rojo oscuro con oleaje, burbujas que revientan y gotas que salpican en el borde
        const g = this.g, T = this.time;
        g.globalAlpha = 0.85 - 0.3 * z.prog; this.discDither(cx, cy, r, PALETA.carmesi0, 1, 0); g.globalAlpha = 1;
        g.globalAlpha = 0.5; this.discDither(cx, cy, Math.round(r * (0.55 + 0.1 * Math.sin(T * 3))), PALETA.carmesi1, 2, Math.floor(T * 5)); g.globalAlpha = 1;
        this.ring(cx, cy, r, PALETA.tinta, 1, 3); this.ring(cx, cy, r, parpadeo ? PALETA.carmesi2 : PALETA.carmesi1, 1, 1);
        for (let i = 0; i < 10; i++) { const ph = (T * 0.7 + hash(i, 2, z.id)) % 1, b = hash(i, 5, z.id) * TAU, d = r * 0.8 * hash(i, 9, z.id), x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy + Math.sin(b) * d * 0.9);
          if (ph < 0.6) { const s = 1 + Math.round(ph * 4); g.fillStyle = PALETA.tinta; g.fillRect(x - (s >> 1) - 1, y - (s >> 1) - 1, s + 2, s + 2); g.fillStyle = PALETA.carmesi1; g.fillRect(x - (s >> 1), y - (s >> 1), s, s); g.fillStyle = PALETA.carmesi2; g.fillRect(x - (s >> 1), y - (s >> 1), 1, 1); }
          else this.gota(x, y - Math.round((ph - 0.6) * 20), 1 - (ph - 0.6) / 0.4); }
      } else if (z.kind === 'nubeSmok') {
        // Smok: nube de humo negro que crece; jirones que giran y borde que se mueve (skin Marea: agua con lluvia)
        const g = this.g, T = this.time; this._agua = this.esAguaSmok(z.owner);
        if (this._agua && r > 0) for (let i = 0; i < Math.round(r / 3); i++) { const ph = (T * 1.8 + i * 0.37) % 1, b = i * 2.39, d = r * ((i * 53) % 100) / 100; g.globalAlpha = 0.8; g.fillStyle = PALETA.marea2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d - 10 + ph * 10), 1, 3); }   // lluvia
        if (r > 0) {
          g.globalAlpha = 0.75; this.discDither(cx, cy, r, this.cAgua(PALETA.tinta), 1, 0); g.globalAlpha = 0.55; this.discDither(cx, cy, r, this.cAgua(PALETA.noche), 2, Math.floor(T * 5)); g.globalAlpha = 1;
          const n = Math.max(8, Math.round(r / 4));
          for (let i = 0; i < n; i++) { const b = i * TAU / n + T * 0.5 * (i % 2 ? 1 : -1), d = r * (0.35 + 0.6 * ((i * 37) % 10) / 10); g.globalAlpha = 0.8; this.humoNegro(cx + Math.cos(b) * d, cy + Math.sin(b) * d * 0.9 - 4, 3 + (i % 3)); }
          for (let i = 0; i < 18; i++) { const b = i * TAU / 18 + T * 0.3; g.globalAlpha = 0.9; this.humoNegro(cx + Math.cos(b) * r, cy + Math.sin(b) * r, 3); }
          g.globalAlpha = 1;
        }
      } else if (z.kind === 'canalOcaso') {
        // Smok canaliza el Ocaso: columnas de humo negro que suben a su alrededor
        const g = this.g, T = this.time; this._agua = this.esAguaSmok(z.owner);
        for (let i = 0; i < 8; i++) { const ph = (T * 1.4 + i / 8) % 1, b = i * TAU / 8 + T; g.globalAlpha = 1 - ph; this.humoNegro(cx + Math.cos(b) * 14, cy + Math.sin(b) * 6 - ph * 30, 3 - Math.round(ph * 2)); }
        g.globalAlpha = 1;
        this._agua = false;
      } else if (z.kind === 'munecoVudu') {
        // Bambaa: muñeco vudú — camina (lo ven todos); plantado solo lo ven los aliados (semitransparente, con su radio)
        const g = this.g, T = this.time;
        if (z.w === 0) {
          g.globalAlpha = 0.35; g.fillStyle = PALETA.tinta; g.fillRect(cx - 5, cy + 4, 11, 2); g.globalAlpha = 1;
          const s = sprBambaa(Math.floor(T * 6) % 2 ? 'muneco1' : 'muneco0'); g.drawImage(s, cx - (s.width >> 1), cy + 5 - s.height - (Math.floor(T * 6) % 2));
          if (Math.floor(T * 3) % 2) { g.fillStyle = PALETA.vacio2; g.fillRect(cx - 7, cy - 10, 1, 1); g.fillRect(cx + 6, cy - 6, 1, 1); }
        } else if (this.esAliadoDe(z.owner)) {
          g.globalAlpha = 0.25; this.discDither(cx, cy, r, PALETA.vacio1, 3, Math.floor(T * 3)); g.globalAlpha = 0.55;
          for (let i = 0; i < 16; i++) { const b = i * TAU / 16 + T * 0.4; g.fillStyle = PALETA.vacio2; g.fillRect(Math.round(cx + Math.cos(b) * r), Math.round(cy + Math.sin(b) * r), 2, 1); }
          const s = sprBambaa('muneco0'); g.drawImage(s, cx - (s.width >> 1), cy + 4 - s.height);
          g.globalAlpha = 1;
        } else if (z.rev) {   // Seba (22-11 r4): el halcón de Zinro lo descubrió — se ve con «!»
          const s = sprBambaa('muneco0'); g.drawImage(s, cx - (s.width >> 1), cy + 4 - s.height); this.signoAlerta(cx, cy - s.height - 2);
        }
      } else if (z.kind === 'canalAncestro') {
        // Bambaa canaliza la ulti: círculo rúnico bajo sus pies que se dibuja y chispas moradas que suben
        const T = this.time, k = z.prog;
        this.circuloVudu(cx, cy, Math.round(10 + 16 * k), T * 2, PALETA.vacio2, 0.6 + 0.4 * k);
        for (let i = 0; i < 6; i++) { const ph = (T * 1.5 + i / 6) % 1, b = i * TAU / 6; this.g.globalAlpha = 1 - ph; this.g.fillStyle = i % 2 ? PALETA.magia : PALETA.vacio2; this.g.fillRect(Math.round(cx + Math.cos(b) * 18), Math.round(cy + Math.sin(b) * 12 - ph * 26), 1, 3); }
        this.g.globalAlpha = 1;
      } else if (z.kind === 'totemBambaa') {
        // Ancestro olvidado: el radio (lo ven todos) — tramado morado, borde de runas que gira, pulsos hacia afuera y el círculo rúnico al pie del tótem
        const g = this.g, T = this.time, k = z.prog;
        g.globalAlpha = 0.16; this.discDither(cx, cy, r, PALETA.vacio1, 3, 0); g.globalAlpha = 1;
        this.ring(cx, cy, r, PALETA.tinta, 0.9, 3); this.ring(cx, cy, r, Math.floor(T * 4) % 2 ? PALETA.vacio2 : PALETA.magia, 0.9, 1);
        for (let i = 0; i < 24; i++) { const b = i * TAU / 24 + T * 0.25, x = Math.round(cx + Math.cos(b) * (r - 5)), y = Math.round(cy + Math.sin(b) * (r - 5)); g.fillStyle = i % 3 ? PALETA.vacio2 : PALETA.magia; g.fillRect(x, y - 1, 1, 3); if (i % 3 === 0) g.fillRect(x - 1, y, 3, 1); }
        const pu = (T * 0.7) % 1; this.ring(cx, cy, Math.round(20 + (r - 20) * pu), PALETA.vacio2, 0.22 * (1 - pu), 1);
        this.circuloVudu(cx, cy + 2, 26, -T * 0.8, PALETA.vacio2, 0.9);
        if (k > 0.8 && Math.floor(T * 8) % 2) this.ring(cx, cy, r, PALETA.pergamino2, 0.5, 1);   // por terminar
      } else if (z.kind === 'marcaSaltoGol') {
        // Golagore: dónde caerá el salto (lo ven todos) — radio del hachazo y el centro que aturde; un anillo se cierra hasta la caída
        const g = this.g, T = this.time, rc = Math.round((z.w || 40) * ESC), on = Math.floor(T * 10) % 2;
        g.globalAlpha = 0.3; this.discDither(cx, cy, r, PALETA.carmesi0, 2, 0); g.globalAlpha = 0.45; this.discDither(cx, cy, rc, PALETA.antorcha, 2, 1); g.globalAlpha = 1;
        this.ring(cx, cy, r, PALETA.tinta, 0.8, 2); this.ring(cx, cy, r, on ? PALETA.antorcha : PALETA.carmesi1, 0.6, 1);
        this.ring(cx, cy, rc, PALETA.tinta, 1, 2); this.ring(cx, cy, rc, on ? PALETA.oro2 : PALETA.antorcha, 1, 1);
        const rr = Math.round(r * (1 - z.prog)); if (rr > rc) this.ring(cx, cy, rr, PALETA.oro2, 0.7, 1);
      } else if (z.kind === 'nucleoGolagore') {
        // Golagore: Núcleo de magma — el suelo se agrieta en un radio que se llena de magma, grietas que crecen, borde de llamas y pulsos hacia adentro (lo ven todos)
        const g = this.g, T = this.time, k = z.prog;
        g.globalAlpha = 0.3 + 0.3 * k; this.discDither(cx, cy, r, PALETA.carmesi0, 2, 0); g.globalAlpha = 0.2 + 0.35 * k; this.discDither(cx, cy, Math.round(r * (0.35 + 0.4 * k)), PALETA.carmesi1, 3, Math.floor(T * 6)); g.globalAlpha = 1;
        for (let i = 0; i < 9; i++) {
          const b = i * TAU / 9 + hash(i, 1, z.id) * 0.4, L = r * (0.35 + 0.6 * Math.min(1, k * 1.3)) * (0.75 + hash(i, 2, z.id) * 0.25), x1 = Math.round(cx + Math.cos(b) * L), y1 = Math.round(cy + Math.sin(b) * L);
          this.linea(cx, cy, x1, y1, PALETA.tinta, 3, i + z.id, 3); this.linea(cx, cy, x1, y1, (i + Math.floor(T * 6)) % 3 ? PALETA.antorcha : PALETA.oro2, 3, i + z.id, 1);
        }
        const pu = (T * 2) % 1; this.ring(cx, cy, Math.round(r * (1 - pu)), PALETA.antorcha, 0.45 * (1 - pu) + 0.1, 1);
        this.ring(cx, cy, r, PALETA.tinta, 1, 3); this.ring(cx, cy, r, Math.floor(T * 8) % 2 ? PALETA.antorcha : PALETA.carmesi1, 1, 1);
        for (let i = 0; i < 28; i++) { const b = i * TAU / 28 + T * 0.3, h = 2 + Math.round((Math.sin(T * 9 + i * 1.7) + 1) * (1 + k * 2)), x = Math.round(cx + Math.cos(b) * r), y = Math.round(cy + Math.sin(b) * r);
          g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - h - 1, 3, h + 2); g.fillStyle = PALETA.antorcha; g.fillRect(x, y - h, 1, h); g.fillStyle = PALETA.oro2; g.fillRect(x, y - h, 1, 1); }
      } else if (z.kind === 'pozoArena') {
        // Kiro: pozo de arena movediza — remolino de arena que gira hacia un centro oscuro, borde de dunas, granos que se hunden (barato: líneas y puntos)
        const g = this.g, T = this.time, C = CHAR;
        g.globalAlpha = 0.6; this.discDither(cx, cy, r, C.p, 2, 5); g.globalAlpha = 0.4; this.discDither(cx, cy, r - 2, C.P, 3, 7); g.globalAlpha = 0.55; this.discDither(cx, cy, Math.round(r * 0.5), C.m, 2, 6); g.globalAlpha = 1;
        this.ring(cx, cy, r, PALETA.tinta, 0.8, 2); this.ring(cx, cy, r, C.P, 1, 1); this.ring(cx, cy, r - 3, C.m, 0.5, 1);
        // Seba (13-11, V7.4): sin los 4 brazos del remolino que se juntaban al centro
        g.fillStyle = C.w; g.fillRect(cx - 3, cy - 2, 7, 4); g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, cy - 1, 5, 2);   // centro hundido
        for (let i = 0; i < 12; i++) { const ph = (T * 0.5 + hash(i, z.id, 2)) % 1, b = hash(i, 4, z.id) * TAU - ph * 3, d = r * (1 - ph); g.globalAlpha = 0.5 + 0.5 * (1 - ph); g.fillStyle = i % 3 ? C.P : C.q; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.9), 1, 1); }
        g.globalAlpha = 1;
        for (let i = 0; i < 7; i++) { const ph = (T * 0.35 + i / 7) % 1, b = i * TAU / 7 - T * 1.2 - ph * 2.5, d = r * (0.85 - ph * 0.7); this.nubeArena(cx + Math.cos(b) * d, cy + Math.sin(b) * d * 0.9, 5 - ph * 3, i); }   // montones de arena que giran y se hunden
        for (let i = 0; i < 16; i++) { const b = i * TAU / 16 + 0.2, rr = 3 + (i % 2); this.nubeArena(cx + Math.cos(b) * r, cy + Math.sin(b) * r * 0.95, rr, i); }   // dunas del borde (nubes de arena)
        g.globalAlpha = 1;
      } else if (z.kind === 'tornadoKiro') {
        // Kiro (Seba 13-11, más robusto y arenoso): embudo hecho de nubes de arena que giran (atrás primero, adelante después),
        // borde de elipses, vetas claras, escombros y una nube de polvo grande en la base
        const g = this.g, T = this.time, C = CHAR, alto = 74, n = 11, rTop = Math.round(r * 0.55);
        g.globalAlpha = 0.35; this.discDither(cx, cy, Math.round(r * 0.6), C.p, 3, 7); g.globalAlpha = 1;
        const elipse = (ex, ey, rx, ry, col, paso, fase, gro) => { for (let b2 = 0; b2 < TAU; b2 += paso) { g.fillStyle = col; g.fillRect(Math.round(ex + Math.cos(b2 + fase) * rx), Math.round(ey + Math.sin(b2 + fase) * ry), gro, gro); } };
        for (let i = 0; i < 9; i++) { const b2 = T * 2 + i * TAU / 9; this.nubeArena(cx + Math.cos(b2) * (12 + (i % 3) * 5), cy + 2 + Math.sin(b2) * 5, 5 + (i % 2) * 2, i); }   // polvo en la base
        const capas = [];
        for (let i = 0; i < n; i++) {
          const k = i / (n - 1), yy = cy - 6 - Math.round(k * alto), rx = Math.round(7 + k * k * rTop + k * 8), ry = Math.max(2, Math.round(rx * 0.3)), wob = Math.round(Math.sin(T * 5 + i * 0.6) * (2 + k * 4));
          capas.push([k, yy, rx, ry, wob, i]);
        }
        for (const delante of [false, true]) for (const [k, yy, rx, ry, wob, i] of capas) {   // nubes de arena sobre cada elipse
          if (!delante) { elipse(cx + wob, yy, rx + 1, ry + 1, PALETA.tinta, Math.max(0.15, 2.4 / rx), 0, 2); elipse(cx + wob, yy, rx, ry, i % 2 ? C.m : C.p, Math.max(0.15, 2.4 / rx), 0, 2); }
          const nb = 3 + Math.round(k * 5);
          for (let j = 0; j < nb; j++) {
            const b2 = T * (6 - k * 3) + j * TAU / nb + i * 0.8, fr = Math.sin(b2) > 0;
            if (fr !== delante) continue;
            this.nubeArena(cx + wob + Math.cos(b2) * rx, yy + Math.sin(b2) * ry, 2 + k * 3 + (j % 2), i + j);
          }
          if (delante) for (let j = 0; j < 2; j++) { const b2 = T * 8 + j * Math.PI + i; g.fillStyle = C.q; g.fillRect(Math.round(cx + wob + Math.cos(b2) * rx * 0.6), Math.round(yy + Math.sin(b2) * ry * 0.6), 3, 1); }   // vetas claras
        }
        for (let i = 0; i < 10; i++) { const b2 = T * 4 + i * TAU / 10, d = 16 + (i % 4) * 9; g.fillStyle = i % 2 ? C.w : C.m; g.fillRect(Math.round(cx + Math.cos(b2) * d), Math.round(cy - 10 - (i * 9) % 56 + Math.sin(b2) * 4), 2, 2); }   // escombros
      } else if (z.kind === 'olaOra') {
        // Ora: ola — cresta curva perpendicular a su avance (azul marino, azul, celeste y espuma blanca), estela de agua detrás y salpicaduras
        const g = this.g, T = this.time, ca = Math.cos(z.a), sa = Math.sin(z.a), w = Math.round(z.r * ESC), ox = this.gx(z.ox), oy = this.gy(z.oy);
        const px = -sa, py = ca, C = CHAR;
        for (let i = 1; i <= 4; i++) {   // estela: líneas de agua que se desvanecen detrás
          const bx = cx - ca * i * 9, by = cy - sa * i * 9; if ((bx - ox) * ca + (by - oy) * sa < 0) break;
          g.globalAlpha = 0.5 - i * 0.1; this.linea(Math.round(bx - px * w * 0.9), Math.round(by - py * w * 0.9), Math.round(bx + px * w * 0.9), Math.round(by + py * w * 0.9), i % 2 ? PALETA.marea1 : PALETA.marea2, 1, z.id + i, 2);
        }
        g.globalAlpha = 1;
        // Seba (12-11): ola más larga — cuerpo de agua detrás de la cresta (bandas azul marino → azul que se aclaran hacia la cresta), con vetas de espuma
        for (let off = -50; off <= -16; off += 4) {   // Seba (12-11): 15% más larga
          const k = (off + 50) / 34;   // 0 atrás → 1 junto a la cresta
          g.globalAlpha = 0.45 + 0.5 * k;
          let px0 = null, py0 = null;
          for (let s = -w; s <= w; s += 3) {
            const ww = w * (0.8 + 0.2 * k), ss = s * ww / w, cur = (1 - (s / w) ** 2) * 6 * k;
            const x = Math.round(cx + px * ss + ca * (cur + off * 0.8)), y = Math.round(cy + py * ss + sa * (cur + off * 0.8) + off * 0.15 - Math.sin(T * 8 + s * 0.25 + off * 0.3) * 1);
            if (px0 !== null) this.linea(px0, py0, x, y, k < 0.35 ? PALETA.marea0 : k < 0.75 ? PALETA.marea1 : PALETA.marea2, 0, 0, 5);
            px0 = x; py0 = y;
          }
        }
        g.globalAlpha = 1;
        for (let i = 0; i < 9; i++) {   // vetas de espuma sobre el cuerpo
          const s = (hash(i, 4, z.id) * 2 - 1) * w * 0.8, off = -16 - hash(i, 9, z.id) * 32, x = Math.round(cx + px * s + ca * off * 0.8), y = Math.round(cy + py * s + sa * off * 0.8 + off * 0.15);
          g.globalAlpha = 0.7; g.fillStyle = i % 3 ? C.c : C.q; g.fillRect(x, y, 3, 1);
        }
        g.globalAlpha = 1;
        const capas = [[-14, PALETA.tinta, 8], [-14, PALETA.marea0, 7], [-10, PALETA.marea1, 7], [-6, PALETA.marea1, 6], [-3, PALETA.marea2, 5], [0, PALETA.tinta, 4], [0, PALETA.marea2, 3], [1, C.c, 2], [2, C.q, 1]];   // cuerpo de agua grueso detrás y espuma blanca al frente
        for (const [off, col, gro] of capas) {   // la cresta se curva: el centro adelantado
          let px0 = null, py0 = null;
          for (let s = -w; s <= w; s += 3) {
            const cur = (1 - (s / w) ** 2) * 6, x = Math.round(cx + px * s + ca * (cur + off * 0.8)), y = Math.round(cy + py * s + sa * (cur + off * 0.8) + Math.min(0, off) * 0.15 - (off >= 0 ? 3 : 0) - Math.sin(T * 10 + s * 0.3) * 1);
            if (px0 !== null) this.linea(px0, py0, x, y, col, 0, 0, gro);
            px0 = x; py0 = y;
          }
        }
        for (let i = 0; i < 14; i++) { const s = (hash(i, z.id, 3) * 2 - 1) * w, ph = (T * 2.5 + hash(i, 7, z.id)) % 1; g.globalAlpha = 1 - ph; g.fillStyle = i % 2 ? C.q : C.c; g.fillRect(Math.round(cx + px * s + ca * (6 + ph * 8)), Math.round(cy + py * s + sa * (6 + ph * 8) - 6 - ph * 12), i % 3 ? 1 : 2, 2); }   // salpicaduras que saltan adelante
        for (let s = -w + 4; s <= w - 4; s += 7) { const cur = (1 - (s / w) ** 2) * 6, x = Math.round(cx + px * s + ca * (cur + 2)), y = Math.round(cy + py * s + sa * (cur + 2) - 4); g.globalAlpha = 1; g.fillStyle = C.q; g.fillRect(x - 1, y - 1, 3, 2); }   // crestas de espuma
        g.globalAlpha = 1;
      } else if (z.kind === 'canalBurbuja') {
        // Ora: la burbuja se está formando (visible para todos): contorno punteado que titila y gotas que se juntan hacia el centro
        const g = this.g, T = this.time, k = z.prog, C = CHAR;
        // Seba (24-11, V10.3): más notoria — agua que se llena desde el centro, borde que late y anillo grueso que crece
        const rk = Math.max(4, Math.round(r * k));
        g.globalAlpha = 0.18 + 0.2 * k; this.discDither(cx, cy, rk, PALETA.marea2, 2, 1); g.globalAlpha = 1;
        this.ring(cx, cy, r, PALETA.tinta, 0.8, 3); this.ring(cx, cy, r, Math.floor(T * 6) % 2 ? PALETA.marea2 : PALETA.marea1, 0.8, 2);
        this.ring(cx, cy, rk, PALETA.tinta, 1, 3); this.ring(cx, cy, rk, C.c, 1, 2);   // la burbuja crece
        for (let i = 0; i < 10; i++) { const b = i * TAU / 10 + T * 0.8, d = r * (1 - ((T * 1.2 + i / 10) % 1)); g.fillStyle = i % 2 ? PALETA.marea2 : C.c; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d), 2, 2); }
        if (k > 0.8 && Math.floor(T * 10) % 2) this.ring(cx, cy, r + 2, C.q, 1, 1);
      } else if (z.kind === 'burbujaOra') {
        // Ora (Seba 12-11, mejorada): esfera de agua — relleno celeste translúcido muy ralo (barato), borde doble que ondula, brillo blanco grande
        // arriba a la izquierda y uno chico, luz celeste abajo a la derecha, gotas que orbitan por el borde y burbujitas que suben adentro
        const g = this.g, T = this.time, C = CHAR, on = Math.round(Math.sin(T * 3) * 1.5);
        // Seba (24-11, V10.3): más notoria funcionando — relleno más denso, borde grueso y una franja de brillo que gira
        g.globalAlpha = 0.32; this.discDither(cx, cy, r, PALETA.marea2, 2, 1); g.globalAlpha = 0.18; this.discDither(cx, cy, Math.round(r * 0.7), C.c, 3, 2); g.globalAlpha = 1;
        this.ring(cx, cy, r + on, PALETA.tinta, 1, 4); this.ring(cx, cy, r + on, PALETA.marea2, 1, 3);
        for (let i = 0; i < 9; i++) { const b = T * 1.4 + i * 0.09, d = r + on - 2; g.fillStyle = i % 3 ? C.q : C.c; g.fillRect(Math.round(cx + Math.cos(b) * d) - 1, Math.round(cy + Math.sin(b) * d) - 1, 3, 3); } this.ring(cx, cy, r + on - 3, PALETA.marea1, 0.6, 1); this.ring(cx, cy, r - on - 6, C.c, 0.25, 1);
        for (let i = 0; i < 14; i++) { const b = -2.55 + i * 0.075, d = r - 8; g.fillStyle = i > 2 && i < 11 ? C.q : C.c; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d), 3, 2); }   // brillo grande
        g.fillStyle = C.q; g.fillRect(Math.round(cx - r * 0.42), Math.round(cy - r * 0.42), 4, 3); g.fillRect(Math.round(cx - r * 0.3), Math.round(cy - r * 0.55), 2, 2);   // destellos
        for (let i = 0; i < 10; i++) { const b = 0.5 + i * 0.07, d = r - 6; g.fillStyle = C.c; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d), 2, 1); }   // luz de abajo
        for (let i = 0; i < 6; i++) { const b = T * 0.9 + i * TAU / 6, x = Math.round(cx + Math.cos(b) * (r + on)), y = Math.round(cy + Math.sin(b) * (r + on)); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = C.q; g.fillRect(x, y, 1, 1); }   // gotas en el borde
        for (let i = 0; i < 10; i++) { const ph = (T * 0.45 + hash(i, 2, z.id)) % 1, x = Math.round(cx + (hash(i, 5, z.id) * 2 - 1) * r * 0.6 + Math.sin(T * 3 + i) * 2), y = Math.round(cy + r * 0.65 - ph * r * 1.3); g.globalAlpha = Math.sin(Math.PI * ph); this.ring(x, y, 1 + (i % 3), i % 2 ? C.q : C.c, 1, 1); }
        g.globalAlpha = 1;
        if (z.prog > 0.85 && Math.floor(T * 12) % 2) this.ring(cx, cy, r + 5, C.q, 1, 1);   // por reventar
      } else if (z.kind === 'geiserCampo') {
        // Ora: radio del Géiser, visible para todos: borde azul con olas pequeñas que lo recorren
        const g = this.g, T = this.time;
        this.ring(cx, cy, r + 1, PALETA.marea1, 0.9, 1); this.ring(cx, cy, r, PALETA.marea2, 1, 1); this.ring(cx, cy, r - 3, CHAR.c, 0.35, 1);   // radio bajo Ora, visible para todos (sin borde negro punteado)
        for (let i = 0; i < 12; i++) { const b = T * 0.6 + i * TAU / 12; g.fillStyle = i % 2 ? CHAR.c : CHAR.q; g.fillRect(Math.round(cx + Math.cos(b) * r), Math.round(cy + Math.sin(b) * r) - 1, 2, 2); }
      } else if (z.kind === 'geiserAviso') {
        // Ora: aviso de un géiser — charco que se oscurece, burbujas que revientan y un anillo que se cierra
        const g = this.g, T = this.time, k = z.prog;
        g.globalAlpha = 0.3 + 0.4 * k; this.discDither(cx, cy, r, PALETA.marea1, 2, 3); g.globalAlpha = 1;
        this.ring(cx, cy, r, PALETA.tinta, 0.9, 2); this.ring(cx, cy, Math.round(r * (1 - 0.6 * k)), PALETA.marea2, 1, 1);
        for (let i = 0; i < 6; i++) { const b = hash(i, z.id, 1) * TAU, d = r * 0.7 * hash(i, 3, z.id); this.ring(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d), 1 + Math.floor((T * 8 + i) % 3), CHAR.c, 1, 1); }
      } else if (z.kind === 'canalGeiser') {
        // Ora canaliza el Géiser (0,5 s): el radio se dibuja creciendo desde ella y el agua empieza a girar
        const g = this.g, T = this.time, k = z.prog;
        this.ring(cx, cy, Math.round(r * k) + 1, PALETA.marea1, 0.9, 1); this.ring(cx, cy, Math.round(r * k), PALETA.marea2, 1, 1);
        for (let i = 0; i < 10; i++) { const b = T * 4 + i * TAU / 10, d = r * k * 0.9; g.fillStyle = i % 2 ? CHAR.c : CHAR.q; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d), 2, 2); }
      } else if (z.kind === 'canalRey') {
        // Legios canaliza Por el Rey: la paloma dorada baja del cielo hacia él, una columna de luz se abre y el radio se dibuja en oro
        // (barato: solo anillos y unos pocos puntos; sin rellenar el círculo)
        const g = this.g, T = this.time, k = z.prog;
        this.ring(cx, cy, Math.round(r * k), PALETA.tinta, 0.6, 2); this.ring(cx, cy, Math.round(r * k), PALETA.oro2, 0.6, 1);
        this.ring(cx, cy, r, PALETA.oro1, 0.25, 1);
        const yp = cy - 112 + Math.round(k * 34);   // la paloma baja hasta quedar sobre él
        g.globalAlpha = 0.35 + 0.4 * k; g.fillStyle = PALETA.oro2;
        for (let i = -4; i <= 4; i += 2) g.fillRect(cx + i, yp + 6, 1, cy - yp - 8);   // haz de luz hacia abajo
        g.globalAlpha = 1;
        const pal = otro('palomaRey', 0); g.drawImage(pal, cx - pal.width, yp - pal.height, pal.width * 2, pal.height * 2);
        for (let i = 0; i < 6; i++) { const ph = (T * 1.5 + i / 6) % 1; g.globalAlpha = 1 - ph; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(cx - 12 + i * 5, cy - 4 - Math.round(ph * 22), 1, 2); }
        g.globalAlpha = 1;
      } else if (z.kind === 'canalFestin') {
        // Zeal canalizando el Festín: el radio se marca con un anillo de sangre y murciélagos de sombra que giran
        const g = this.g, T = this.time;
        g.globalAlpha = 0.12 + 0.15 * z.prog; this.discDither(cx, cy, r, PALETA.carmesi0, 2, Math.floor(T * 6)); g.globalAlpha = 1;
        this.ring(cx, cy, r, PALETA.tinta, 1, 3); this.ring(cx, cy, r, parpadeo ? PALETA.carmesi2 : PALETA.carmesi1, 1, 1);
        for (let i = 0; i < 5; i++) { const b = T * 3 + i * TAU / 5, x = Math.round(cx + Math.cos(b) * r * 0.9), y = Math.round(cy + Math.sin(b) * r * 0.8) - 6; this.murcielago(x, y, Math.floor(T * 10 + i) % 2); }
        for (let i = 0; i < 8; i++) {   // columnas de sangre que suben del suelo mientras castea
          const b = i * TAU / 8 + 0.2, x = Math.round(cx + Math.cos(b) * r * 0.65), y = Math.round(cy + Math.sin(b) * r * 0.6), hcol = Math.round((6 + (i % 3) * 4) * z.prog);
          g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - hcol - 1, 5, hcol + 2);
          g.fillStyle = PALETA.carmesi1; g.fillRect(x - 1, y - hcol, 3, hcol); g.fillStyle = PALETA.carmesi2; g.fillRect(x - 1, y - hcol, 1, hcol);
          this.gota(x, y - hcol - 3 - Math.round(Math.sin(T * 8 + i) * 2), 0.9);
        }
      } else if (z.kind === 'ecoAldor') {
        // Aldor: marca de cada eco — tierra agrietada que se llena antes del golpe
        const g = this.g;
        g.globalAlpha = 0.25 + 0.3 * z.prog; this.discDither(cx, cy, r, PALETA.madera1, 2, t); g.globalAlpha = 1;
        this.ring(cx, cy, r, PALETA.tinta, 1, 3); this.ring(cx, cy, r, parpadeo ? PALETA.oro1 : PALETA.madera2, 1, 1);
        this.ring(cx, cy, Math.max(2, Math.round(r * z.prog)), PALETA.piedra2, 1, 1);
        for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + z.id; this.linea(cx, cy, Math.round(cx + Math.cos(b) * r * 0.8), Math.round(cy + Math.sin(b) * r * 0.8), PALETA.madera0, 1.2, z.id + i, 1); }
      } else if (z.kind === 'selloRunico') {
        // Æthar: sello del Impacto Rúnico — los aliados lo ven siempre; el rival solo en los últimos 0,5 s
        const aliado = z.owner === this._myId || (this.equipos && this.equipos[z.owner] && this.equipos[z.owner] === this.equipos[this._myId]);
        const visible = z.prog >= z.oculto;
        if (aliado || visible) {
          const g = this.g; g.globalAlpha = visible ? 1 : 0.45;
          this.circuloRunico(cx, cy, r, z.prog, visible && parpadeo);
          g.globalAlpha = 1;
        }
      } else if (z.kind === 'ondaRunica') {
        // Æthar: onda rúnica que crece desde él en 1,5 s
        // Seba (05-11): queda en el lugar donde se lanzó. Frente de onda grueso con escritura rúnica, estela azul detrás,
        // círculo rúnico en el centro y runas que saltan del frente; al final, el anillo máximo brilla y se apaga.
        const g = this.g, e = 1 - Math.pow(1 - z.prog, 2), rr = Math.max(6, Math.round(r * e) + 6), T = this.time;
        this.circuloRunico(cx, cy, Math.max(10, Math.round(r * 0.22)), 1, false);
        const banda = Math.min(rr - 4, 18);
        for (let k = 3; k <= banda; k += 3) { g.globalAlpha = 0.5 * (1 - k / banda); this.ring(cx, cy, rr - k, PALETA.acero1, 1, 2); }
        g.globalAlpha = 1;
        this.ring(cx, cy, rr, PALETA.tinta, 1, 6);
        this.ring(cx, cy, rr, PALETA.acero1, 1, 4);
        this.ring(cx, cy, rr, PALETA.acero2, 1, 2);
        this.ring(cx, cy, rr + 2, PALETA.pergamino2, 0.6, 1);
        const n = Math.max(12, Math.round(rr / 4));
        for (let i = 0; i < n; i++) {   // escritura rúnica sobre el frente
          const a = i * (TAU / n) + T * 0.6, x = Math.round(cx + Math.cos(a) * rr), y = Math.round(cy + Math.sin(a) * rr);
          g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3);
          g.fillStyle = i % 3 ? PALETA.pergamino2 : PALETA.acero2; g.fillRect(x, y - (i % 2), 1, 1 + (i % 2));
        }
        for (let i = 0; i < 8; i++) {   // runas que saltan del frente
          const a = hash(i, 3, z.id) * TAU, ph = (z.prog * 3 + hash(i, 7, z.id)) % 1;
          this.rombo(Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr - ph * 14), ph < 0.5 ? 2 : 1);
        }
      } else if (z.kind === 'vacioAviso' || z.kind === 'vacio') {
        // Æthar: el Vacío — gran círculo rúnico en el suelo (aviso: se dibuja mientras aparece)
        const abierto = z.kind === 'vacio';
        if (abierto) this.discDither(cx, cy, r, PALETA.acero0, 3, Math.floor(this.time * 5));
        this.circuloRunico(cx, cy, r, abierto ? 1 : z.prog, !abierto && parpadeo, true);
        if (abierto) for (let i = 0; i < 8; i++) { const ph = (this.time * 0.7 + hash(i, 4, z.id)) % 1, a = hash(i, 9, z.id) * TAU, d = r * 0.9 * hash(i, 2, z.id); this.rombo(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d - ph * 22), ph < 0.5 ? 2 : 1); }
      } else if (z.kind === 'runaCae') {
        // Æthar: runa que cae del cielo dentro del Vacío (sombra que se cierra + rombo bajando)
        const k = z.prog, rr = Math.max(2, Math.round(r * (1 - k * 0.6)));
        this.ring(cx, cy, rr, PALETA.acero2, 0.5 + k * 0.5, 1);
        const yy = cy - Math.round((1 - k) * 60);   // Seba (05-11): runas que caen el triple de grandes
        this.linea(cx, yy - 26, cx, yy, PALETA.tinta, 0, 0, 7);
        this.linea(cx, yy - 26, cx, yy, PALETA.acero1, 0, 0, 5);
        this.linea(cx, yy - 18, cx, yy, PALETA.acero2, 0, 0, 2);
        this.romboG(cx, yy, 7);
      } else if (z.kind === 'polvoNube') {
        // Vario: nubecita de polvo magenta con estrellas grandes que giran (se desvanece al final)
        const vida = 1 - z.prog, rr = Math.max(3, Math.round(r * (0.6 + 0.4 * Math.min(1, z.prog * 4))));
        this.g.globalAlpha = Math.min(1, vida * 2.2);
        this.discDither(cx, cy, rr, PALETA.magenta0, 2, Math.floor(this.time * 4 + z.id));
        this.discDither(cx, cy - 2, Math.round(rr * 0.7), PALETA.magenta1, 3, Math.floor(this.time * 5 + z.id));
        for (let i = 0; i < 3; i++) { const a = this.time * (i % 2 ? 2.4 : -1.8) + i * 2.1 + z.id, d = rr * (0.3 + 0.25 * i); this.estrella(Math.round(cx + Math.cos(a) * d), Math.round(cy - 3 + Math.sin(a) * d * 0.7), i === 0 ? 2 : 1); }
        this.g.globalAlpha = 1;
      } else if (z.kind === 'armarioAviso' || z.kind === 'armario') {
        // Vario: caja mágica. Aviso: caja cerrada y el radio punteado que crece. Abierta: el radio se llena y las estrellas giran hacia la caja.
        const abierto = z.kind === 'armario';
        if (abierto) {
          this.discDither(cx, cy, r, PALETA.magenta0, 3, Math.floor(this.time * 6));
          this.ring(cx, cy, r, PALETA.tinta, 1, 3); this.ring(cx, cy, r, Math.floor(this.time * 8) % 2 ? PALETA.magenta2 : PALETA.oro2, 1, 1);
          for (let i = 0; i < 16; i++) { const ph = 1 - ((this.time * 0.8 + hash(i, 3, z.id)) % 1), aa = hash(i, 7, z.id) * TAU + (1 - ph) * 2.2, d = r * ph;
            this.estrella(Math.round(cx + Math.cos(aa) * d), Math.round(cy + Math.sin(aa) * d * 0.9), ph > 0.5 ? 2 : 1); }
        } else {
          const rr = Math.round(r * (0.3 + 0.7 * z.prog));
          for (let k = 0; k < 32; k++) { const aa = (k / 32) * TAU + this.time * 0.6; if ((k + t) % 3) this.px(Math.round(cx + Math.cos(aa) * rr), Math.round(cy + Math.sin(aa) * rr), parpadeo ? PALETA.pergamino2 : PALETA.magenta2); }
          this.ring(cx, cy, r, PALETA.magenta1, 0.35, 1);
        }
        this.cajaVario(cx, cy, abierto, parpadeo);
      } else if (z.kind === 'mira') {
        const rr = 9 - Math.round(z.prog * 4);
        this.ring(cx, cy - 6, rr, PALETA.carmesi2, 1);
        this.linea(cx - rr - 3, cy - 6, cx - rr + 1, cy - 6, PALETA.carmesi2); this.linea(cx + rr - 1, cy - 6, cx + rr + 3, cy - 6, PALETA.carmesi2);
        this.linea(cx, cy - 6 - rr - 3, cx, cy - 6 - rr + 1, PALETA.carmesi2); this.linea(cx, cy - 6 + rr - 1, cx, cy - 6 + rr + 3, PALETA.carmesi2);
      }
    }

    this.raicesTrelgon(view, dt);   // Trelgon: Sobrecrecimiento

    // Ash: radio del Espíritu del fénix (visible para todos)
    for (const p of view.players) if (p.f2 & 536870912) {
      const x = this.gx(p.x), y = this.gy(p.y), Rr = Math.round(HABILIDADES.espirituFenix.radio * ESC), on = Math.floor(this.time * 8) % 2;
      // suelo chamuscado y borde de brasas
      this.discDither(x, y, Rr, PALETA.carmesi0, 5, Math.floor(this.time * 4));
      this.ring(x, y, Rr, PALETA.tinta, 1, 3); this.ring(x, y, Rr, on ? PALETA.antorcha : PALETA.carmesi2, 0.75, 1);
      // fuegos intermitentes que se encienden y apagan en distintas zonas del radio (calidad tipo ulti de Kazaro)
      const fl = [];
      for (let i = 0; i < 9; i++) {
        const ciclo = this.time * 1.4 + i * 0.37, n = Math.floor(ciclo), ph = ciclo - n;   // cada fuego vive un ciclo y renace en otro lugar
        const a = hash(i, n, 3) * TAU, d = Rr * (0.2 + 0.78 * Math.sqrt(hash(i, n, 7)));
        const vida = Math.sin(Math.PI * ph);   // crece y se apaga
        if (vida < 0.12) continue;
        fl.push([Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d * 0.9), vida, i]);
      }
      fl.sort((q1, q2) => q1[1] - q2[1]);
      for (const [fx, fy, vida, i] of fl) {
        g.fillStyle = PALETA.carmesi0; g.fillRect(fx - 4, fy, 9, 2);
        this.llama(fx, fy + 1, (0.75 + 0.8 * vida) * (i % 3 ? 1 : 1.25), i % 2 ? 'rojo' : 'magma', i * 1.9);
      }
      // brasas que suben
      for (let i = 0; i < 12; i++) { const ph = (this.time * 0.8 + hash(i, 5, p.id.length || 1)) % 1, a = hash(i, 9, 1) * TAU, d = Rr * hash(i, 11, 2);
        const bx = Math.round(x + Math.cos(a) * d), by2 = Math.round(y + Math.sin(a) * d - ph * 16);
        if (ph < 0.85) { g.fillStyle = PALETA.tinta; g.fillRect(bx - 1, by2 - 1, 3, 3); g.fillStyle = ph < 0.4 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(bx, by2, 1, 1); } }
    }
    // Tenebris: Pozo de la maldad en el suelo, bajo sus pies (lo sigue)
    for (const p of view.players) if (p.f2 & 4096) this.pozoAlmas(this.gx(p.x), this.gy(p.y) + 2, Math.round(HABILIDADES.pozoMaldad.radio * ESC), 7);
    // Trampas (solo las ve su dueño)
    for (const u of view.units) if (u.kind === 'trampa' && u.owner === myId) {
      const s = otro('trampa');
      g.drawImage(s, this.gx(u.x) - (s.width >> 1), this.gy(u.y) - (s.height >> 1));
    }

    // Entidades ordenadas por profundidad
    this.unidadesVista = view.units;
    this.lanzasFuera = new Set(view.units.filter(u => u.kind === 'lanza').map(u => u.owner));
    const ents = [], ocultos = new Map();
    this.ocultosRivales = ocultos;   // Seba (05-11): sus números de daño y curación no se muestran al rival
    for (const p of view.players) {
      if (!(p.flags & 1) && (p.flags & 32768)) { ents.push({ y: p.y, tipo: 'c', e: p }); continue; }
      if (!(p.flags & 1)) continue;
      const aliado = p.id === myId || (this.equipos && this.equipos[p.id] && this.equipos[p.id] === this.equipos[myId]);
      if ((p.flags & (8 | 8388608)) && !aliado) { ocultos.set(p.id, p); continue; }  // Seba (05-11): en un árbol o invisible solo te ven tus aliados (como te ves tú)
      const pp = (p.id === myId && pred) ? { ...p, x: pred.x, y: pred.y } : p;
      ents.push({ y: pp.y, tipo: 'p', e: pp });
    }
    for (const u of view.units) if (u.kind === 'circuloVida' || u.kind === 'mina' || u.kind === 'trampaZinro' || u.kind === 'arenaEstepa' || u.kind === 'torretaBrasas') this.drawUnit(u, metaById);   // Seba (05-11): la torreta de Jürgen siempre debajo de los personajes
    for (const u of view.units) if (u.kind === 'totemGaia') { this._piso = true; this.drawUnit(u, metaById); this._piso = false; }   // Driiar: círculo del tótem en el suelo   // en el suelo, debajo de todos
    for (const u of view.units) if (u.kind === 'arenaEstepa') for (const c of this.columnasArena(u)) ents.push({ y: c.y, tipo: 'col', e: c });   // ruinas de la arena (se ordenan con los personajes)
    for (const u of view.units) if (u.kind !== 'trampa' && u.kind !== 'circuloVida' && u.kind !== 'mina' && u.kind !== 'trampaZinro' && u.kind !== 'arenaEstepa' && u.kind !== 'torretaBrasas') ents.push({ y: u.y, tipo: 'u', e: u });
    ents.sort((a, b) => a.y - b.y);
    for (const it of ents) {
      const e = it.e;
      g.drawImage(this.sombraSpr, this.gx(e.x) - 6, this.gy(e.y) + 6);
    }
    for (const it of ents) {
      if (it.tipo === 'c') this.drawCaido(it.e, metaById.get(it.e.id), it.e.id === myId);
      else if (it.tipo === 'p') { this.alphaPj = (it.e.flags & 8388608) ? 0.4 : (it.e.flags & 2) && Math.floor(this.time * 10) % 2 ? 0.5 : 1; g.globalAlpha = this.alphaPj; this.oroPippin((it.e.pp & 1) ? 1 : 0, () => this.drawPlayer(it.e, metaById.get(it.e.id), it.e.id === myId, dt), this.gx(it.e.x), this.gy(it.e.y)); this.alphaPj = 1; g.globalAlpha = 1; }   // Pippin: convertido en oro (Doble de oro / Pepita)
      else if (it.tipo === 'col') this.drawColumna(it.e);
      else this.drawUnit(it.e, metaById);
    }

    // Cadena del Grillete de roca (Tek'Tal → su presa): eslabones de piedra con magma
    { const tk = view.players.find(q => (q.f2 & 8) && (q.flags & 1)), pr = view.players.find(q => (q.f2 & 4) && (q.flags & 1));
      if (tk && pr) {
        const a = (tk.id === myId && pred) ? pred : tk, b = (pr.id === myId && pred) ? pred : pr;
        const x1 = this.gx(a.x), y1 = this.gy(a.y) - 8, x2 = this.gx(b.x), y2 = this.gy(b.y) - 4, L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(2, Math.floor(L / 6));
        this.linea(x1, y1, x2, y2, PALETA.tinta, 0, 0, 4);
        for (let i = 0; i <= n; i++) { const x = Math.round(x1 + (x2 - x1) * i / n), y = Math.round(y1 + (y2 - y1) * i / n); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = i % 2 ? PALETA.piedra2 : PALETA.piedra3; g.fillRect(x - 1, y - 1, 3, 3); if ((i + Math.floor(this.time * 8)) % 4 === 0) { g.fillStyle = PALETA.antorcha; g.fillRect(x, y, 1, 1); } }
      } }
    // Proyectiles
    // Hilo de seda del gancho de Aracnida: desde ella hasta la punta
    for (const p of view.projs) if (p.spr === 'telaGancho') {
      const o = view.players.find(q => q.id === p.owner);
      if (o) { const x1 = this.gx(o.x), y1 = this.gy(o.y) - 8, x2 = this.gx(p.x), y2 = this.gy(p.y) - 4; this.linea(x1, y1, x2, y2, PALETA.tinta, 0, 0, 3); this.linea(x1, y1, x2, y2, PALETA.pergamino2, 0, 0, 1); }
    }
    for (const p of view.projs) {
      if (p.spr === 'flechaElfica') {   // Seba (09-12): las flechas de la ulti de Lire salen del arco — las que aún van detrás del centro de Lire no se dibujan
        const o = view.players.find(q => q.id === p.owner);
        if (o && (p.x - o.x) * Math.cos(p.a) + (p.y - o.y) * Math.sin(p.a) < 6) continue;
      }
      this.drawProj(p);
    }
    // Bombas en parábola (Biteroi)
    for (const z of view.zones) {   // Bambaa: tótem y calaca (por encima del suelo)
      const cx = this.gx(z.x), cy = this.gy(z.y), g = this.g, T = this.time;
      if (this.zonaHenrik(z, cx, cy)) continue;   // Henrik
      if (this.zonaBuki(z, cx, cy)) continue;   // Buki
      if (this.zonaAnya(z, cx, cy)) continue;   // Anya
      if (this.zonaClare(z, cx, cy)) continue;   // Clare
      if (this.zonaParts(z, cx, cy)) continue;   // Parts
      if (z.kind === 'tiroAs') { this.drawTiroAsedio(z, cx, cy); continue; }   // Asedio: flechas y piedras
      if (this.zonaMop && this.zonaMop(z, cx, cy)) continue;   // Mop
      if (this.zonaMaya(z, cx, cy)) continue;   // Maya (Seba 10-12)
      if (z.kind === 'fuegoMurallaOm') continue;
      if (z.kind === 'totemOm') {   // Om (Seba 26-11 r4): una sola roca tallada que gira sobre dos maderas; las 4 caras están talladas en la roca y pasan por el frente al girar
        const a = +z.a || 0, roca = rocaTotemOmSpr().der, cara = caraRocaOmSpr(), fin = z.prog > 0.85 && Math.floor(T * 8) % 2, top = cy + 4 - 22, R = 11;
        g.globalAlpha = 0.4; this.bolaPixel(cx, cy + 5, 14, PALETA.tinta); g.globalAlpha = 1;   // sombra
        for (const [dy, dx] of [[1, -1], [5, 1]]) { g.fillStyle = PALETA.tinta; g.fillRect(cx - 17 + dx, cy + dy - 1, 35, 4); g.fillStyle = PALETA.madera1; g.fillRect(cx - 16 + dx, cy + dy, 33, 2); g.fillStyle = PALETA.madera2; g.fillRect(cx - 16 + dx, cy + dy, 33, 1); g.fillStyle = PALETA.madera0; g.fillRect(cx - 16 + dx + 8, cy + dy + 1, 2, 1); g.fillRect(cx + dx + 9, cy + dy, 1, 1); }   // dos maderas
        if (fin) g.globalAlpha = 0.6;
        g.drawImage(roca, cx - 13, top);
        const ox = cx - 12, cols = 24;
        for (let x = 1; x < cols - 1; x++) {   // greca tallada que gira con la roca
          const u = Math.max(-1, Math.min(1, (x - 11.5) / 11.5)), th = Math.acos(-u) + a, f = Math.floor(th / TAU * 24 + 1000) % 2;
          g.fillStyle = PALETA.piedra0; g.fillRect(ox + x, top + 17 + f, 1, 1); if (x % 2) { g.fillStyle = PALETA.piedra3; g.fillRect(ox + x, top + 18 - f, 1, 1); }
        }
        for (let j = 0; j < 8; j++) {   // marcas de cincel y grietas que pasan por el frente
          const b = a + j * TAU / 8 + 0.39, s = Math.sin(b); if (s < 0.15) continue;
          const x = Math.round(cx + Math.cos(b) * R), h0 = 6 + (j % 3), h1 = 13 - (j % 2) * 2; g.fillStyle = PALETA.piedra0; g.fillRect(x, top + h0, 1, h1 - h0); if (j % 2) g.fillRect(x + 1, top + h1, 1, 2);
        }
        const caras = [0, 1, 2, 3].map(i => { const b = a + i * Math.PI / 2; return [Math.cos(b), Math.sin(b)]; }).filter(([, s]) => s > 0.08).sort((u, v) => u[1] - v[1]);
        for (const [c, s] of caras) {
          const w = Math.max(1, Math.round(11 * s)), x = Math.round(cx + c * (R - 2));
          g.drawImage(cara, Math.round(x - w / 2 + 0.5), top + 6, w, 10);
          if (s > 0.35) { const fl = (Math.floor(T * 10) % 2); g.globalAlpha = 0.6 * (fin ? 0.6 : 1); this.bolaPixel(x, top + 12, 2, fl ? PALETA.antorcha : PALETA.oro2); g.globalAlpha = fin ? 0.6 : 1; }   // brasa en la boca
        }
        g.globalAlpha = 1;
        { const k = 0.5 + 0.5 * Math.sin(T * 5); g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, top - 1, 5, 3); g.fillStyle = PALETA.marea2; g.fillRect(cx - 1, top, 3, 1); g.globalAlpha = 0.3 + 0.4 * k; this.discDither(cx, top, 3, PALETA.marea2, 2, Math.floor(T * 8)); g.globalAlpha = 1; }   // turquesa en la cima
        continue;
      }
      if (z.kind === 'grietaOm') {   // Om (Seba 26-11 tarde): fisura de TIERRA que avanza — surco quebrado con bordes levantados, terrones que saltan, polvo en el frente; luego aviso de las murallas
        const H = HABILIDADES.murallaOm, el = z.prog * H.espera, ox = this.gx(z.ox), oy = this.gy(z.oy), ca = Math.cos(z.a), sa = Math.sin(z.a);
        const dMax = (H.inicio + H.largo), d = Math.min(dMax, H.fisuraVel * el), Lp = d * ESC, N = Math.max(2, Math.round(Lp / 5)), nx = -sa, ny = ca;
        const P = []; for (let i = 0; i <= N; i++) { const dd = Lp * i / N, j = (hash(z.id, i, 5) - 0.5) * 5; P.push([Math.round(ox + ca * dd + nx * j), Math.round(oy + (sa * dd + ny * j) * 0.85)]); }
        g.globalAlpha = 0.7; for (let i = 0; i < N; i += 2) this.discDither(P[i][0], P[i][1], 8, PALETA.madera0, 2, i); g.globalAlpha = 1;   // tierra removida
        for (let i = 0; i < N; i++) { this.linea(P[i][0], P[i][1] - 1, P[i + 1][0], P[i + 1][1] - 1, PALETA.madera1, 0, 0, 8); this.linea(P[i][0], P[i][1] - 3, P[i + 1][0], P[i + 1][1] - 3, PALETA.madera2, 0, 0, 2); }   // labios de tierra levantados
        for (let i = 0; i < N; i++) { this.linea(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], PALETA.tinta, 0, 0, 4); }   // la quebrada (negra)
        for (let i = 0; i < N; i += 3) { const b = hash(z.id, i, 9) > 0.5 ? 1 : -1, L2 = 4 + Math.round(hash(z.id, i, 11) * 5); this.linea(P[i][0], P[i][1], Math.round(P[i][0] + nx * b * L2 + ca * 2), Math.round(P[i][1] + (ny * b * L2) * 0.85), PALETA.tinta, 0, 0, 1); }   // grietas laterales
        for (let i = 1; i < N; i += 4) { g.fillStyle = PALETA.piedra2; g.fillRect(P[i][0] - 2, P[i][1] - 3, 3, 2); g.fillStyle = PALETA.madera2; g.fillRect(P[i][0] + 2, P[i][1] - 2, 2, 2); }   // piedras en los bordes
        if (d < dMax) {   // frente que avanza: polvo y terrones saltando
          const [fx, fy] = P[N];
          g.globalAlpha = 0.6; this.discDither(fx, fy - 2, 8, PALETA.madera1, 2, Math.floor(T * 14)); g.globalAlpha = 1;
          for (let i = 0; i < 6; i++) { const ph = (T * 5 + i * 0.37) % 1, x = Math.round(fx + nx * (i - 2.5) * 3), y = Math.round(fy - Math.sin(Math.PI * ph) * 10); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 4); g.fillStyle = i % 2 ? PALETA.piedra2 : PALETA.madera2; g.fillRect(x, y, 2, 2); }
        }
        if (z.prog > 0.45) {   // contorno donde van a salir las murallas
          const W = H.ancho / 2 * ESC, a0 = H.inicio * ESC, a1 = dMax * ESC, on = Math.floor(T * 10) % 2;
          g.globalAlpha = 0.35 + 0.55 * (z.prog - 0.45) / 0.55;
          const seg = (x1, y1, x2, y2) => this.linea(Math.round(x1), Math.round(y1), Math.round(x2), Math.round(y2), on ? PALETA.oro2 : PALETA.madera2, 2, 0, 2);
          for (const sgn of [-1, 1]) seg(ox + ca * a0 + nx * W * sgn, oy + (sa * a0 + ny * W * sgn) * 0.85, ox + ca * a1 + nx * W * sgn, oy + (sa * a1 + ny * W * sgn) * 0.85);
          seg(ox + ca * a1 - nx * W, oy + (sa * a1 - ny * W) * 0.85, ox + ca * a1 + nx * W, oy + (sa * a1 + ny * W) * 0.85);
          g.globalAlpha = 1;
        }
        continue;
      }
      if (z.kind === 'estrellaEliza') {   // Eliza: orbe que cae del cielo — aviso en el suelo que se cierra y el orbe bajando con estela
        const k = z.prog, R = Math.round(z.r * ESC), fy = cy - 10 - Math.round((1 - k) * 70), fx = cx + Math.round((1 - k) * 18);
        g.globalAlpha = 0.18 + 0.25 * k; this.discDither(cx, cy, R, PALETA.vacio1, 2, Math.floor(T * 8)); g.globalAlpha = 1;
        this.ring(cx, cy, R, Math.floor(T * 10) % 2 ? PALETA.vacio2 : PALETA.marea2, 0.6, 1); this.ring(cx, cy, Math.max(2, Math.round(R * (1 - k))), PALETA.pergamino2, 0.6, 1);
        for (let i = 1; i <= 5; i++) { g.globalAlpha = 0.6 - i * 0.1; this.bolaPixel(fx + Math.round(i * 3.5 * 0.26), fy - i * 5, Math.max(1, 4 - (i >> 1)), i % 2 ? PALETA.marea2 : PALETA.vacio2); } g.globalAlpha = 1;
        this.orbeEliza(fx, fy, 5, T); this.estrellitaEliza(fx - 1, fy - 1, 2, PALETA.pergamino2);
        continue;
      }
      if (z.kind === 'orbeHamsa') { this.orbeHamsaDibujo(cx, cy - 8, z.a || 0, z); continue; }   // Hamsa: orbe
      if (z.kind === 'rayoHamsa') { this.rayoHamsaDibujo(cx, cy - 8, z.a || 0); continue; }   // Hamsa: rayo
      if (z.kind === 'arenaRonin') continue;   // Ronin: se dibuja antes (dibujaArenaRonin)
      if (z.kind === 'puasRonin') { this.puasRoninDibujo(z); continue; }
      if (z.kind === 'latigoRonin') { this.latigoRoninDibujo(z); continue; }
      if (z.kind === 'sentenciaReuk') continue;   // Reuk: se dibuja antes, en el piso (dibujaSueloReuk)
      if (z.kind === 'ondaReuk') {   // Reuk: onda de energía del 3.er corte — media luna blanca con borde carmesí que avanza dejando estela
        const a = z.a, W = Math.round(z.w * ESC / 2), ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
        for (let tr = 3; tr >= 0; tr--) {
          const bx = cx - ca * tr * 7, by = cy - 8 - sa * tr * 6; g.globalAlpha = tr ? 0.2 * (4 - tr) : 1;
          for (let i = -W; i <= W; i++) { const q = i / W, bend = (1 - q * q) * 18, x = Math.round(bx + nx * i + ca * bend), y = Math.round(by + (ny * i + sa * bend) * 0.85);
            g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - 3, 7, 7); g.fillStyle = Math.abs(q) > 0.7 ? PALETA.magenta2 : Math.abs(q) > 0.35 ? PALETA.carmesi2 : PALETA.pergamino2; g.fillRect(x - 2, y - 2, 5, 5); if (!tr && i % 3 === 0) { g.fillStyle = PALETA.magenta1; g.fillRect(Math.round(x - ca * 6), Math.round(y - sa * 5), 2, 2); } if (!tr) { g.fillStyle = PALETA.carmesi1; g.fillRect(Math.round(x - ca * 2), Math.round(y - sa * 2), 1, 1); } }
        }
        g.globalAlpha = 1; continue;
      }
      if (z.kind === 'corrupcionArkion') continue;   // Arkion: se dibuja antes, en el piso (dibujaSueloArkion)
      if (z.kind === 'granadaMiller') {   // Miller (Seba r3): granada gris metálica — cuerpo con gajos, brillo cromado, anilla y espoleta; en el piso, mecha que chispea con el radio marcado
        const k = z.prog, w = z.w || 0.5, R = Math.round(z.r * ESC), T2 = this.time;
        const granada = (x, y, gi) => {
          g.fillStyle = PALETA.tinta; g.fillRect(x - 4, y - 4, 9, 10); g.fillRect(x - 3, y - 5, 7, 12);
          g.fillStyle = PALETA.piedra1; g.fillRect(x - 3, y - 3, 7, 8); g.fillRect(x - 2, y - 4, 5, 10);
          g.fillStyle = PALETA.piedra2; for (const [a2, b2] of [[-2, -2], [1, -2], [-2, 1], [1, 1], [-2, 4], [1, 4]]) g.fillRect(x + a2, y + b2, 2, 2);   // gajos
          g.fillStyle = PALETA.piedra3; g.fillRect(x - 2, y - 3, 1, 2); g.fillStyle = PALETA.pergamino2; g.fillRect(x - 2, y - 3, 1, 1);   // brillo cromado
          g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 8, 5, 3); g.fillStyle = PALETA.piedra3; g.fillRect(x - 1, y - 7, 3, 2);   // espoleta
          g.fillStyle = PALETA.piedra3; g.fillRect(x + 3, y - 8 + (gi ? 1 : 0), 1, 1); g.fillRect(x + 4, y - 7, 1, 2); g.fillRect(x + 3, y - 5, 1, 1);   // anilla
        };
        if (k < w) { const q = k / w, ox = this.gx(z.ox), oy = this.gy(z.oy), x = Math.round(ox + (cx - ox) * q), y = Math.round(oy + (cy - oy) * q - Math.sin(Math.PI * q) * 30) - 6; g.globalAlpha = 0.35; this.ring(cx, cy, R, PALETA.piedra3, 0.6, 1); this.bolaPixel(Math.round(ox + (cx - ox) * q), Math.round(oy + (cy - oy) * q) + 4, 3, PALETA.tinta); g.globalAlpha = 1; granada(x, y, Math.floor(T2 * 12) % 2); }
        else { const q = (k - w) / (1 - w), lat = Math.floor(T2 * (8 + q * 16)) % 2; g.globalAlpha = 0.18 + 0.2 * q; this.discDither(cx, cy, R, PALETA.piedra1, 2, 1); g.globalAlpha = 0.6 + 0.4 * lat; this.ring(cx, cy, R, lat ? PALETA.pergamino2 : PALETA.piedra3, 1, 2); this.ring(cx, cy, Math.max(2, Math.round(R * (1 - q))), PALETA.piedra3, 0.8, 1); g.globalAlpha = 1;
          granada(cx, cy - 4, 0); if (lat) { g.fillStyle = PALETA.oro2; g.fillRect(cx + 1, cy - 14, 2, 2); g.fillStyle = PALETA.antorcha; g.fillRect(cx + 2, cy - 16, 1, 1); } }
        continue;
      }
      if (z.kind === 'barrilTon') {   // Ton (Seba r2): barril grande que rueda, con duelas, aros de hierro y vino que salpica
        const T2 = this.time, sim = this.esSimioTon(z.owner), C1 = sim ? PALETA.oro1 : PALETA.magenta1, C2 = sim ? PALETA.oro2 : PALETA.magenta2, y = cy - 9, gi = Math.floor(T2 * 10) % 4, ca = Math.cos(z.a);
        g.globalAlpha = 0.4; this.bolaPixel(cx, cy + 3, 9, PALETA.tinta); g.globalAlpha = 1;
        g.fillStyle = PALETA.tinta; g.fillRect(cx - 9, y - 8, 19, 17); g.fillRect(cx - 8, y - 9, 17, 19);
        g.fillStyle = PALETA.madera1; g.fillRect(cx - 8, y - 7, 17, 15); g.fillRect(cx - 7, y - 8, 15, 17);
        g.fillStyle = PALETA.madera2; for (let i = 0; i < 4; i++) g.fillRect(cx - 7, y - 7 + ((i * 4 + gi) % 16), 15, 1);   // duelas que giran
        g.fillStyle = PALETA.madera0; for (let i = 0; i < 4; i++) g.fillRect(cx - 7, y - 5 + ((i * 4 + gi) % 16), 15, 1);
        g.fillStyle = PALETA.piedra2; g.fillRect(cx - 8, y - 4, 17, 1); g.fillRect(cx - 8, y + 4, 17, 1); g.fillStyle = PALETA.piedra3; g.fillRect(cx - 6, y - 4, 2, 1); g.fillRect(cx - 6, y + 4, 2, 1);   // aros
        g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, y - 2, 5, 5); g.fillStyle = C1; g.fillRect(cx - 1, y - 1, 3, 3); g.fillStyle = C2; g.fillRect(cx - 1, y - 1, 1, 1);   // tapón con vino
        for (let i = 0; i < 3; i++) { const ph = (T2 * 4 + i / 3) % 1; g.globalAlpha = 1 - ph; g.fillStyle = C2; g.fillRect(Math.round(cx - ca * (8 + ph * 8) + (i - 1) * 3), Math.round(cy - 2 - Math.sin(Math.PI * ph) * 6), 2, 2); } g.globalAlpha = 1;   // salpica hacia atrás
        continue;
      }
      if (z.kind === 'vinoBarrilTon' || z.kind === 'pozaTon') continue;   // Ton: el vino se dibuja antes, debajo de todo (dibujaVinoTon)
      if (z.kind === 'botellaTon') {   // Ton: botella que vuela girando hacia el héroe, con aviso donde cae
        const k = z.prog, ox = this.gx(z.ox), oy = this.gy(z.oy), x = Math.round(ox + (cx - ox) * k), y = Math.round(oy + (cy - oy) * k - Math.sin(Math.PI * k) * 48) - 8, R = Math.round(z.r * ESC);
        g.globalAlpha = 0.25 + 0.5 * k; this.ring(cx, cy, R, (this.esSimioTon(z.owner) ? PALETA.oro2 : PALETA.magenta2), 0.7, 2); g.globalAlpha = 0.3 * k; this.discDither(cx, cy, R, (this.esSimioTon(z.owner) ? PALETA.oro1 : PALETA.magenta1), 2, 1); g.globalAlpha = 0.35; this.bolaPixel(Math.round(ox + (cx - ox) * k), Math.round(oy + (cy - oy) * k) + 6, 3, PALETA.tinta); g.globalAlpha = 1;
        if (this.esSimioTon(z.owner)) { const b = this.time * 12 + z.id; this.platanoArmaTon(x - Math.round(Math.cos(b) * 6), y - Math.round(Math.sin(b) * 6), b, 12); } else this.botellaTon(x, y, this.time * 12 + z.id, 2);   // skin Simio: plátano
        continue;
      }
      if (z.kind === 'truequeNymora') {   // Nymora: hechizo del trueque — esfera verde y morada que gira con mariposas
        const T2 = this.time, y = cy - 8;
        g.globalAlpha = 0.35; this.bolaPixel(cx, y, 11, PALETA.vacio1); g.globalAlpha = 1;
        this.bolaPixel(cx, y, 7, PALETA.tinta); this.bolaPixel(cx, y, 6, PALETA.vacio1); this.bolaPixel(cx, y, 4, PALETA.bosque2); this.bolaPixel(cx, y, 2, PALETA.pergamino2);
        for (let i = 0; i < 2; i++) { const b = T2 * 8 + i * Math.PI; this.mariposaNymora(Math.round(cx + Math.cos(b) * 9), Math.round(y + Math.sin(b) * 6), 1, T2 + i, i ? PALETA.vacio2 : PALETA.bosque2); }
        for (let i = 1; i <= 4; i++) { g.globalAlpha = 0.5 - i * 0.1; g.fillStyle = i % 2 ? PALETA.vacio2 : PALETA.bosque2; g.fillRect(Math.round(cx - Math.cos(z.a) * i * 5), Math.round(y - Math.sin(z.a) * i * 5), 2, 2); }
        g.globalAlpha = 1; continue;
      }
      if (z.kind === 'muroNymora' && z.w === 1) {   // Nymora (Seba 01-12, V12.7): tramo del muro dibujado al caminar — cortina de energía liviana, proporcional al largo del tramo
        const T2 = this.time, L = Math.max(2, Math.round(z.r * ESC)), ca = Math.cos(z.a), sa = Math.sin(z.a), fin = z.prog > 0.85 && Math.floor(T2 * 10) % 2, al = fin ? 0.5 : 1;
        const n = Math.max(2, Math.round(L / 1.2)), lat = 0.5 + 0.5 * Math.sin(T2 * 5 + z.id);
        // Seba (01-12, V12.8): más visible — halo fuerte verde y morado, base oscura gruesa con línea de luz, cortina más alta y opaca con borde brillante
        g.globalAlpha = (0.3 + 0.15 * lat) * al; this.bolaPixel(cx, cy - 14, L + 9, PALETA.bosque2); g.globalAlpha = (0.22 + 0.1 * lat) * al; this.bolaPixel(cx, cy - 22, L + 5, PALETA.vacio2);
        for (let i = 0; i <= n; i++) {
          const t = -1 + 2 * i / n, x = Math.round(cx + ca * L * t), y = Math.round(cy + sa * L * t), alto = 28 + Math.round(Math.sin(t * 3 + x * 0.3 + T2 * 4) * 3);
          g.globalAlpha = 0.8 * al; g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - 2, 7, 5);
          g.globalAlpha = (0.75 + 0.2 * lat) * al; g.fillStyle = PALETA.bosque2; g.fillRect(x - 1, y, 3, 1);   // línea de luz en la base
          g.globalAlpha = 0.6 * al; g.fillStyle = PALETA.vacio1; g.fillRect(x - 1, y - alto, 3, alto);
          g.globalAlpha = 0.9 * al; g.fillStyle = ((x + Math.floor(T2 * 6)) % 2) ? PALETA.bosque2 : PALETA.vacio2; g.fillRect(x, y - alto + 2, 1, alto - 2);
          g.globalAlpha = al; g.fillStyle = PALETA.pergamino2; g.fillRect(x - 1, y - alto, 3, 1);
          g.fillStyle = (i % 3) ? PALETA.bosque1 : PALETA.madera1; g.fillRect(x - 1, y + 1, 3, 1);
        }
        for (let k = 0; k < 2; k++) { const ph = (T2 * 1.2 + z.id * 0.37 + k * 0.5) % 1, t = (((z.id + k * 7) * 0.618) % 1) * 2 - 1; g.globalAlpha = al * (1 - ph); g.fillStyle = k ? PALETA.bosque2 : PALETA.pergamino2; g.fillRect(Math.round(cx + ca * L * t), Math.round(cy + sa * L * t - 6 - ph * 30), 2, 2); }   // chispas que suben
        g.globalAlpha = 1; continue;
      }
      if (z.kind === 'muroNymora') {   // Nymora: muro de energía — banda verde-morada con raíces y pilares rúnicos en las puntas
        const T2 = this.time, L = Math.round(z.r * ESC), ca = Math.cos(z.a), sa = Math.sin(z.a), fin = z.prog > 0.85 && Math.floor(T2 * 10) % 2, al = fin ? 0.5 : 1;
        const P = (t, h) => [Math.round(cx + ca * L * t), Math.round(cy + sa * L * t - h)];
        { const lat = 0.5 + 0.5 * Math.sin(T2 * 5);   // Seba r3: más brillo — halo verde y morado que late alrededor de todo el muro
          for (let t = -1; t <= 1.001; t += 0.12) { const [x, y] = P(t, 12); g.globalAlpha = (0.16 + 0.1 * lat) * al; this.bolaPixel(x, y, 16, PALETA.bosque2); g.globalAlpha = (0.12 + 0.08 * lat) * al; this.bolaPixel(x, y + 2, 11, PALETA.vacio2); }
          g.globalAlpha = (0.5 + 0.3 * lat) * al; for (let t = -1; t <= 1.001; t += 0.02) { const [x, y] = P(t, 0); g.fillStyle = PALETA.bosque2; g.fillRect(x - 1, y + 1, 3, 2); }
          g.globalAlpha = 1; }
        for (let t = -1; t <= 1.001; t += 0.05) { const [x, y] = P(t, 0); g.globalAlpha = 0.45 * al; g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - 2, 7, 5); }
        for (let t = -1; t <= 1.001; t += 0.035) {   // cortina de energía
          const alto = 22 + Math.round(Math.sin(t * 9 + T2 * 4) * 3), [x, y] = P(t, 0);
          g.globalAlpha = 0.35 * al; g.fillStyle = PALETA.vacio1; g.fillRect(x - 1, y - alto, 3, alto);
          g.globalAlpha = 0.6 * al; g.fillStyle = (Math.floor(t * 20 + T2 * 6) % 2) ? PALETA.bosque2 : PALETA.vacio2; g.fillRect(x, y - alto + 2, 1, alto - 2);
          g.globalAlpha = 0.9 * al; g.fillStyle = PALETA.pergamino2; g.fillRect(x, y - alto, 1, 1);
        }
        for (let i = 0; i < 10; i++) { const ph = (T2 * 1.2 + i * 0.1) % 1, [x, y] = P(-1 + ((i * 0.618) % 1) * 2, 4 + ph * 26); g.globalAlpha = al * (1 - ph); g.fillStyle = i % 2 ? PALETA.pergamino2 : PALETA.bosque2; g.fillRect(x, y, 1 + (i % 2), 1 + (i % 2)); }   // chispas que suben
        for (let t = -1; t <= 1.001; t += 0.1) { const [x, y] = P(t, 0); g.globalAlpha = al; g.fillStyle = PALETA.madera1; g.fillRect(x - 2, y - 1 + Math.round(Math.sin(t * 13) * 1), 5, 2); g.fillStyle = PALETA.bosque1; g.fillRect(x, y - 2, 1, 1); }   // raíces en la base
        for (const s2 of [-1, 1]) { const [x, y] = P(s2, 0); g.globalAlpha = al; g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - 28, 7, 30); g.fillStyle = PALETA.vacio1; g.fillRect(x - 2, y - 27, 5, 28); g.fillStyle = Math.floor(T2 * 4) % 2 ? PALETA.bosque2 : PALETA.vacio2; g.fillRect(x - 1, y - 24, 3, 3); g.fillRect(x - 1, y - 16, 3, 3); g.fillRect(x - 1, y - 8, 3, 3); }   // pilares rúnicos
        for (let i = 0; i < 4; i++) { const ph = (T2 * 0.7 + i / 4) % 1, [x, y] = P(-0.8 + i * 0.53, 10 + ph * 18); g.globalAlpha = al * (1 - ph); this.mariposaNymora(x, y, 1, T2 + i, PALETA.bosque2); }
        g.globalAlpha = 1; continue;
      }
      if (z.kind === 'estelaZeek') {   // Zeek: estela de la rodada (fuego que se apaga y sube)
        const k = z.prog, T2 = this.time;
        g.globalAlpha = 0.35 * (1 - k); this.bolaPixel(cx, cy, 9, PALETA.tinta); g.globalAlpha = 1;
        for (let i = 0; i < 4; i++) { const b = z.id * 1.7 + i * 1.9, x = Math.round(cx + Math.cos(b) * 6), y = Math.round(cy + Math.sin(b) * 4 - k * 10 - ((T2 * 8 + i) % 3)); g.globalAlpha = 1 - k; this.llamaZeek(x, y, Math.max(1, Math.round(4 - k * 3 - i * 0.5)), k); }
        g.globalAlpha = 1; continue;
      }
      if (z.kind === 'columnaZeek') {   // Zeek: columna de fuego — aviso en el piso, columna que sube y fuego que queda 3 s (Seba r2)
        const R = Math.round(z.r * ESC), T2 = this.time, sale = z.w || 0.2, k = z.prog, tot = HABILIDADES.columnasZeek.quema + 0.6;
        if (k < sale) {   // aviso: círculo que se llena
          const q = k / sale; g.globalAlpha = 0.4; this.discDither(cx, cy, R, PALETA.carmesi0, 2, 1); g.globalAlpha = 0.5 + 0.4 * q; this.ring(cx, cy, R, PALETA.antorcha, 0.8, 2); this.ring(cx, cy, Math.max(2, Math.round(R * q)), PALETA.oro2, 0.7, 1); g.globalAlpha = 1;
          for (let i = 0; i < 5; i++) { const b = T2 * 3 + i * TAU / 5; this.llamaZeek(Math.round(cx + Math.cos(b) * R * 0.6), Math.round(cy + Math.sin(b) * R * 0.5), 1, 0.3); }
        } else {
          const q = (k - sale) / (1 - sale), seg = q * tot, fin = q > 0.85 ? (1 - q) / 0.15 : 1;
          g.globalAlpha = 0.55 * fin; this.bolaPixel(cx, cy, R, PALETA.tinta); g.globalAlpha = 0.75 * fin; this.discDither(cx, cy, R, PALETA.carmesi1, 2, Math.floor(T2 * 20)); g.globalAlpha = 0.5 * fin; this.discDither(cx, cy, Math.round(R * 0.7), PALETA.antorcha, 2, Math.floor(T2 * 20) + 1); g.globalAlpha = 1;
          if (seg < 0.6) {   // la columna que sube
            const alto = Math.round(54 * Math.min(1, seg * 6)), al = seg > 0.4 ? (0.6 - seg) / 0.2 : 1;
            for (let i = 0; i < 30; i++) { const ph = (T2 * 3 + i * 0.173) % 1, b = i * 2.4, rr = R * 0.8 * (1 - ph * 0.6), x = Math.round(cx + Math.cos(b + T2 * 4) * rr * 0.8), y = Math.round(cy - ph * alto + Math.sin(b) * rr * 0.3); g.globalAlpha = al * (ph > 0.75 ? (1 - ph) * 4 : 1); this.llamaZeek(x, y, Math.max(1, Math.round(5 - ph * 3)), ph * 0.9); }
          }
          for (let i = 0; i < 12; i++) {   // llamas que quedan en el piso
            const ph = (T2 * 2.2 + i * 0.29 + z.id * 0.1) % 1, b = i * 2.39996, d = R * 0.75 * Math.sqrt((i + 0.5) / 12), x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy + Math.sin(b) * d * 0.8 - ph * 10);
            g.globalAlpha = fin * (ph > 0.7 ? (1 - ph) / 0.3 : 1); this.llamaZeek(x, y, Math.max(1, Math.round(3.5 - ph * 2.5)), ph * 0.8);
          }
          g.globalAlpha = fin; this.ring(cx, cy, R, PALETA.antorcha, 0.9, 1); g.globalAlpha = 1;
        }
        continue;
      }
      if (z.kind === 'estelaNubeJuice') {   // Juice (Seba 01-12): leve estela de la nube — bocanadas que quedan atrás, suben y se deshacen con retraso
        const R = Math.round(z.r * ESC), k = z.prog, al = (1 - k) * (k < 0.15 ? k / 0.15 : 1);
        g.globalAlpha = 0.16 * al; this.discDither(cx, cy - 2, Math.round(R * (0.8 + k * 0.3)), PALETA.tinta, 2, 1); g.globalAlpha = 1;
        for (let i = 0; i < 5; i++) {
          const b = z.id * 1.3 + i * TAU / 5, d = R * 0.5 * (0.5 + ((i * 37 + z.id) % 10) / 20), x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy + Math.sin(b) * d * 0.8 - k * 12), rr = Math.max(1, Math.round(3 + (i % 2) - k * 2));
          g.globalAlpha = 0.35 * al; this.bolaPixel(x, y + 1, rr, PALETA.bosque0); g.globalAlpha = 0.5 * al; this.bolaPixel(x, y, rr - 1, i % 2 ? PALETA.bosque2 : PALETA.bosque1);
        }
        g.globalAlpha = 1; continue;
      }
      if (z.kind === 'nubeJuice') {   // Juice: nube de gas verde tóxico que lo sigue y crece (verde ácido con sombra oscura, para que se vea sobre el pasto)
        const R = Math.round(z.r * ESC), T2 = this.time, fin = z.prog > 0.85, al = fin ? 0.6 : 1;
        g.globalAlpha = 0.3 * al; this.discDither(cx, cy - 2, R, PALETA.tinta, 2, 1); g.globalAlpha = 0.4 * al; this.discDither(cx, cy - 2, R - 1, PALETA.bosque2, 2, Math.floor(T2 * 6)); g.globalAlpha = 1;
        for (let i = 0; i < 16; i++) {
          const b = T2 * (0.5 + (i % 3) * 0.15) + i * TAU / 16, d = R * (0.3 + 0.62 * ((i * 37) % 10) / 10), sube = (T2 * 8 + i * 3) % 12, x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy + Math.sin(b) * d * 0.8 - sube), rr = 3 + (i % 3);
          g.globalAlpha = 0.55 * al * (1 - sube / 14); this.bolaPixel(x, y + 1, rr, PALETA.bosque0); g.globalAlpha = 0.8 * al * (1 - sube / 14); this.bolaPixel(x, y, rr - 1, i % 2 ? PALETA.bosque2 : PALETA.oro2); }
        g.globalAlpha = 0.9 * al; this.ring(cx, cy, R, PALETA.bosque2, 0.8, 2); this.ring(cx, cy, R - 3, PALETA.bosque0, 0.6, 1); g.globalAlpha = 1;
        for (let i = 0; i < 3; i++) { const b = T2 * 0.6 + i * TAU / 3, d = R * 0.62, x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy + Math.sin(b) * d * 0.8 + Math.sin(T2 * 3 + i) * 2); g.globalAlpha = 0.35 * al; this.bolaPixel(x, y, 9, PALETA.tinta); this.calaveraJuice(x, y, 1, 0.9 * al); }   // Seba (29-11 r4): calaveras flotando en la nube (el centro lo tapa Juice)
        continue;
      }
      if (z.kind === 'pozoJuice') {   // Juice: pozo de veneno verde que burbujea
        const R = Math.round(z.r * ESC), T2 = this.time, fin = z.prog > 0.8 && Math.floor(T2 * 8) % 2;
        g.globalAlpha = fin ? 0.35 : 0.6; this.bolaPixel(cx, cy, R, PALETA.bosque0); g.globalAlpha = fin ? 0.3 : 0.55; this.discDither(cx, cy, R - 2, PALETA.bosque2, 2, Math.floor(T2 * 4)); g.globalAlpha = 1;
        this.ring(cx, cy, R, PALETA.bosque2, 0.9, 1);
        for (let i = 0; i < 6; i++) { const ph = (T2 * 1.5 + i * 0.37) % 1, b = i * 2.1 + z.id, d = R * 0.6 * ((i * 53) % 10) / 10, x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy + Math.sin(b) * d * 0.8); g.globalAlpha = 1 - ph; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, Math.round(y - ph * 4) - 1, 3, 3); g.fillStyle = ph < 0.5 ? PALETA.bosque2 : PALETA.pergamino2; g.fillRect(x, Math.round(y - ph * 4), 1, 1); }   // burbujas
        { const S = R > 28 ? 2 : 1, bob = Math.round(Math.sin(T2 * 3 + z.id) * 1); g.globalAlpha = (fin ? 0.25 : 0.45); this.bolaPixel(cx, cy, 8 * S, PALETA.tinta); this.calaveraJuice(cx, cy + bob, S, fin ? 0.5 : 0.95); }   // Seba (29-11 r4): calavera al centro del pozo
        g.globalAlpha = 1; continue;
      }
      if (z.kind === 'frascoJuice') {   // Juice: frasco de veneno en parábola, con aviso verde donde cae
        const k = z.prog, ox = this.gx(z.ox), oy = this.gy(z.oy), x = Math.round(ox + (cx - ox) * k), y = Math.round(oy + (cy - oy) * k - Math.sin(Math.PI * k) * 34) - 6, R = Math.round(z.r * ESC);
        g.globalAlpha = 0.25 + 0.4 * k; this.ring(cx, cy, R, PALETA.bosque2, 0.6, 1); g.globalAlpha = 1;
        // Seba (29-11 r2): frasco más grande que da vueltas, con líquido verde que brilla y gotea
        const gi = Math.floor(this.time * 10) % 4, T2 = this.time;
        g.globalAlpha = 0.35; this.discDither(x, y, 9, PALETA.bosque2, 2, Math.floor(T2 * 12)); g.globalAlpha = 0.4; this.bolaPixel(Math.round(ox + (cx - ox) * k), Math.round(oy + (cy - oy) * k) + 8, 4, PALETA.tinta); g.globalAlpha = 1;
        const de = gi % 2 === 0;   // de pie o de lado
        if (de) { const fl = gi === 2 ? -1 : 1; g.fillStyle = PALETA.tinta; g.fillRect(x - 4, y - 5, 9, 11); g.fillRect(x - 2, y - 8 * fl, 5, 4); g.fillStyle = PALETA.piedra3; g.fillRect(x - 3, y - 4, 7, 9); g.fillStyle = PALETA.bosque1; g.fillRect(x - 3, fl > 0 ? y : y - 4, 7, 5); g.fillStyle = PALETA.bosque2; g.fillRect(x - 2, fl > 0 ? y : y - 3, 3, 2); g.fillStyle = PALETA.pergamino2; g.fillRect(x - 2, y - 3, 1, 3); g.fillStyle = PALETA.madera1; g.fillRect(x - 1, fl > 0 ? y - 7 : y + 6, 3, 2); }
        else { g.fillStyle = PALETA.tinta; g.fillRect(x - 5, y - 4, 11, 9); g.fillRect(x + (gi === 1 ? 5 : -8), y - 2, 4, 5); g.fillStyle = PALETA.piedra3; g.fillRect(x - 4, y - 3, 9, 7); g.fillStyle = PALETA.bosque1; g.fillRect(x - 4, y, 9, 4); g.fillStyle = PALETA.bosque2; g.fillRect(x - 3, y, 3, 2); g.fillStyle = PALETA.pergamino2; g.fillRect(x - 3, y - 2, 3, 1); g.fillStyle = PALETA.madera1; g.fillRect(x + (gi === 1 ? 6 : -7), y - 1, 2, 3); }
        if (Math.floor(T2 * 14) % 3 === 0) { g.fillStyle = PALETA.bosque2; g.fillRect(x - 6 + (gi * 3) % 12, y + 7, 1, 2); }
        continue;
      }
      if (z.kind === 'dardoJuice') {   // Juice (Seba 29-11 r2): dardo largo con plumas verdes, punta que brilla y estela de gas
        const a = z.a, ca = Math.cos(a), sa = Math.sin(a), y = cy - 8, T2 = this.time;
        for (let i = 1; i <= 8; i++) { g.globalAlpha = 0.55 - i * 0.06; this.discDither(Math.round(cx - ca * (8 + i * 5)), Math.round(y - sa * (8 + i * 5) + Math.sin(T2 * 12 + i) * 1.5), 2 + (i >> 1), i % 2 ? PALETA.bosque2 : PALETA.bosque1, 2, i); }
        g.globalAlpha = 0.4 + 0.2 * Math.sin(T2 * 20); this.discDither(cx, y, 14, PALETA.bosque2, 2, Math.floor(T2 * 16)); g.globalAlpha = 0.8; this.ring(cx, y, 12 + Math.floor(T2 * 12) % 3, PALETA.bosque2, 0.7, 1); g.globalAlpha = 1;   // Seba (29-11 r3): más visible — halo verde que late
        const P = (d, s2 = 0) => [Math.round(cx + ca * d * 1.5 - sa * s2 * 1.5), Math.round(y + sa * d * 1.5 + ca * s2 * 1.5)];   // dardo 50% más grande
        { const [x0, y0] = P(-10), [x1, y1] = P(8); this.linea(x0, y0, x1, y1, PALETA.tinta, 0, 0, 5); this.linea(x0, y0, x1, y1, PALETA.piedra2, 0, 0, 3); const [x2, y2] = P(-2), [x3, y3] = P(6); this.linea(x2, y2, x3, y3, PALETA.piedra3, 0, 0, 1); }
        { const [x0, y0] = P(-10, -3), [x1, y1] = P(-6, 0), [x2, y2] = P(-10, 3); this.linea(x0, y0, x1, y1, PALETA.bosque1, 0, 0, 2); this.linea(x2, y2, x1, y1, PALETA.bosque1, 0, 0, 2); }   // plumas
        { const [x0, y0] = P(4), [x1, y1] = P(11); this.linea(x0, y0, x1, y1, PALETA.tinta, 0, 0, 4); this.linea(x0, y0, x1, y1, PALETA.bosque2, 0, 0, 2); const [x2, y2] = P(11); g.fillStyle = PALETA.pergamino2; g.fillRect(x2 - 1, y2 - 1, 2, 2); }   // aguja con veneno
        { const [x0, y0] = P(-1); g.fillStyle = PALETA.bosque2; g.fillRect(x0 - 1, y0 - 1, 3, 3); g.fillStyle = PALETA.pergamino2; g.fillRect(x0 - 1, y0 - 1, 1, 1); }   // depósito de veneno
        continue;
      }
      if (z.kind === 'iaiAzka') {   // Azka (Seba 28-11 r3): canal del Iai — se ve todo el largo y ancho del corte, y se va llenando de rosado hasta el final
        const a = z.a, L = Math.round(z.r * ESC), W2 = Math.max(3, Math.round(z.w * ESC / 2) + 2), k = z.prog, ca = Math.cos(a), sa = Math.sin(a) * 0.85, nx = -Math.sin(a), ny = Math.cos(a) * 0.85, T2 = this.time;
        const P = (d, s2) => [Math.round(cx + ca * d + nx * s2), Math.round(cy + sa * d + ny * s2)];
        g.globalAlpha = 0.18 + 0.12 * k; for (let d = 0; d <= L; d += 2) for (let s2 = -W2 + 1; s2 < W2; s2 += 2) { const [x, y] = P(d, s2); if (((d + s2) >> 1) % 2 === 0) { g.fillStyle = PALETA.magenta1; g.fillRect(x, y, 1, 1); } }
        g.globalAlpha = 0.5 + 0.35 * k; for (const s2 of [-W2, W2]) { const [x0, y0] = P(0, s2), [x1, y1] = P(L, s2); this.linea(x0, y0, x1, y1, PALETA.magenta2, 0, 0, 1); }
        { const [x0, y0] = P(L, -W2), [x1, y1] = P(L, W2); this.linea(x0, y0, x1, y1, PALETA.pergamino2, 0, 0, 2); }
        g.globalAlpha = 0.85; { const [x0, y0] = P(0, 0), [x1, y1] = P(L * k, 0); this.linea(x0, y0, x1, y1, PALETA.magenta2, 0, 0, 3); this.linea(x0, y0, x1, y1, PALETA.pergamino2, 0, 0, 1); }   // se carga de Azka hasta el final
        for (let i = 0; i < 4; i++) { const d = ((T2 * 1.6 + i / 4) % 1) * L * k, [x, y] = P(d, (i % 2 ? 1 : -1) * (W2 - 2)); g.fillStyle = i % 2 ? PALETA.magenta2 : PALETA.pergamino2; g.fillRect(x, y, 2, 1); }   // pétalos que corren por el carril
        g.globalAlpha = 1;
        continue;
      }
      if (z.kind === 'selloAzka') {   // Azka: sello samurái en el piso (círculo rosado que gira, con un sello en el centro)
        const R = Math.round(z.r * ESC), T2 = this.time, fin = z.prog > 0.8 && Math.floor(T2 * 10) % 2;
        g.globalAlpha = fin ? 0.3 : 0.25; this.discDither(cx, cy, R, PALETA.magenta1, 3, Math.floor(T2 * 6)); g.globalAlpha = 0.9;
        this.ring(cx, cy, R, PALETA.magenta2, 1, 1); this.ring(cx, cy, R - 4, PALETA.magenta1, 1, 1);
        for (let i = 0; i < 8; i++) { const b = T2 * 1.5 + i * TAU / 8; g.fillStyle = i % 2 ? PALETA.pergamino2 : PALETA.magenta2; g.fillRect(Math.round(cx + Math.cos(b) * (R - 2)), Math.round(cy + Math.sin(b) * (R - 2) * 0.9), 2, 1); }
        g.fillStyle = PALETA.tinta; g.fillRect(cx - 5, cy - 6, 11, 12); g.fillStyle = PALETA.carmesi1; g.fillRect(cx - 4, cy - 5, 9, 10);
        g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 2, cy - 4, 5, 1); g.fillRect(cx, cy - 4, 1, 8); g.fillRect(cx - 3, cy - 1, 7, 1); g.fillRect(cx - 2, cy + 2, 1, 2); g.fillRect(cx + 2, cy + 2, 1, 2);   // trazos del sello
        g.globalAlpha = 1; continue;
      }
      if (z.kind === 'petalosAzka') {   // Azka: Campo de pétalos
        // (borde suave y pétalos rosados que flotan; los pisados ya no están; brillan si hay alguien cerca)
        const R = Math.round(z.r * ESC), T2 = this.time, n = HABILIDADES.petalosAzka.cant, fin = z.prog > 0.85 && Math.floor(T2 * 8) % 2;
        // Seba (28-11): el radio se marca claro — relleno suave, borde doble rosado y marcas que giran
        g.globalAlpha = 0.12; this.discDither(cx, cy, R, PALETA.magenta1, 4, 0); g.globalAlpha = 0.85; this.ring(cx, cy, R, PALETA.magenta2, 0.85, 2); g.globalAlpha = 0.5; this.ring(cx, cy, R - 4, PALETA.magenta1, 0.85, 1); g.globalAlpha = 1;
        for (let i = 0; i < 24; i++) { const b = T2 * 0.4 + i * TAU / 24, x = Math.round(cx + Math.cos(b) * (R - 2)), y = Math.round(cy + Math.sin(b) * (R - 2) * 0.85); g.fillStyle = i % 3 ? PALETA.magenta2 : PALETA.pergamino2; g.fillRect(x - 1, y, 3, 1); }
        for (let i = 0; i < n; i++) {
          if ((z.w | 0) & (1 << i)) continue;
          // Seba (28-11, V12.0): pétalos de sakura de verdad que vuelan con el viento (posición en petaloAzka con la edad del campo); giran y se dan vuelta (sprites en caché)
          const edad = (z.prog || 0) * HABILIDADES.petalosAzka.dur, [ox, oy] = petaloAzka(z.id, i, z.r, edad), x = Math.round(cx + ox * ESC), y = Math.round(cy + oy * ESC);
          let cerca = false; for (const q of (this.pjsVista || [])) if ((q.flags & 1) && Math.hypot(q.x - (z.x + ox), q.y - (z.y + oy)) < 45) cerca = true;
          const alto = 5 + Math.round(2.5 * Math.sin(T2 * 2.6 + i * 1.7) + 1.5 * Math.sin(T2 * 5.3 + i));   // vuela sobre el suelo
          g.globalAlpha = fin ? 0.2 : 0.3; g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y, 5, 1); g.globalAlpha = fin ? 0.5 : 1;   // sombra en el piso (donde toca)
          if (cerca) { g.globalAlpha = 0.5 + 0.3 * Math.sin(T2 * 16); this.discDither(x, y - alto, 6, PALETA.magenta2, 2, i); g.globalAlpha = fin ? 0.5 : 1; }
          const rot = Math.floor(((T2 * (1.2 + (i % 5) * 0.25) + i * 0.7 + 0.6 * Math.sin(T2 * 2 + i)) / TAU * 12 % 12 + 12)) % 12;
          const vuelta = Math.abs(Math.cos(T2 * (3 + (i % 3)) + i * 1.3)), anc = vuelta > 0.66 ? 2 : vuelta > 0.33 ? 1 : 0;
          const sp = this.petaloSakura(rot, anc); g.drawImage(sp, x - 7, y - alto - 7);
          g.globalAlpha = 1;
        }
        continue;
      }
      if (z.kind === 'bolsaPippin' || z.kind === 'nuggetPippin') {   // Pippin: bolsa de monedas / pepita de oro en parábola, con aviso donde cae
        const k = z.prog, big = z.kind === 'nuggetPippin', ox = this.gx(z.ox), oy = this.gy(z.oy), x = Math.round(ox + (cx - ox) * k), y = Math.round(oy + (cy - oy) * k - Math.sin(Math.PI * k) * (big ? 40 : 28)) - 6, R = Math.round(z.r * ESC);
        g.globalAlpha = 0.25 + 0.35 * k; this.ring(cx, cy, Math.round(R * (1.15 - 0.15 * k)), big ? PALETA.oro2 : PALETA.oro1, 0.5, 1); this.discDither(cx, cy, Math.round(R * k), big ? PALETA.oro1 : PALETA.vacio1, 3, Math.floor(T * 8)); g.globalAlpha = 1;
        g.globalAlpha = 0.4; this.bolaPixel(Math.round(ox + (cx - ox) * k), Math.round(oy + (cy - oy) * k) + 8, 3, PALETA.tinta); g.globalAlpha = 1;
        if (big) {   // Seba (27-11 r2): pepita más grande y más brillante — halo dorado que late, rayos y destellos
          g.globalAlpha = 0.35 + 0.2 * Math.sin(T * 14); this.discDither(x, y, 14, PALETA.oro2, 2, Math.floor(T * 16)); g.globalAlpha = 0.6; this.ring(x, y, 11 + Math.floor(T * 10) % 3, PALETA.oro2, 0.6, 1); g.globalAlpha = 1;
          for (let i = 0; i < 6; i++) { const b = T * 3 + i * TAU / 6; this.linea(Math.round(x + Math.cos(b) * 9), Math.round(y + Math.sin(b) * 9), Math.round(x + Math.cos(b) * 13), Math.round(y + Math.sin(b) * 13), PALETA.oro2, 0, i, 1); }
          this.bolaPixel(x, y, 8, PALETA.tinta); this.bolaPixel(x, y, 7, PALETA.oro1); this.bolaPixel(x - 1, y - 1, 5, PALETA.oro2); this.bolaPixel(x - 2, y - 2, 2, PALETA.pergamino2);
          g.fillStyle = PALETA.oro0; g.fillRect(x + 2, y + 3, 4, 2); g.fillRect(x + 4, y + 1, 2, 2); g.fillRect(x - 4, y + 4, 2, 1);
          g.fillStyle = PALETA.pergamino2; if (Math.floor(T * 12) % 2) { g.fillRect(x + 8, y - 8, 1, 3); g.fillRect(x + 7, y - 7, 3, 1); g.fillRect(x - 9, y + 3, 1, 1); } else { g.fillRect(x - 8, y - 7, 1, 3); g.fillRect(x - 9, y - 6, 3, 1); }
        }
        else {   // Seba (27-11 r2): bolsa 33% más grande y mejor: saco negro con costuras y cordón de oro, monedas asomando y un brillo que gira
          const sp = Math.floor(T * 12) % 4, w = 6, h = 6;
          g.fillStyle = PALETA.tinta; g.fillRect(x - w - 1, y - h + 1, w * 2 + 3, h * 2 + 1); g.fillRect(x - w, y + h + 1, w * 2 + 1, 1); g.fillRect(x - 4, y - h - 3, 9, 4);
          g.fillStyle = PALETA.noche; g.fillRect(x - w, y - h + 2, w * 2 + 1, h * 2 - 1); g.fillRect(x - w + 1, y + h, w * 2 - 1, 1);
          g.fillStyle = PALETA.piedra0; g.fillRect(x - w, y - h + 3, 2, h * 2 - 3); g.fillRect(x - w + 2, y - h + 2, 2, 1);
          g.fillStyle = PALETA.oro0; g.fillRect(x - 3, y - h + 1, 7, 1); g.fillStyle = PALETA.oro2; g.fillRect(x - 2, y - h + 1, 2, 1); g.fillRect(x + 2, y - h + 2, 1, 2);   // cordón de oro
          g.fillStyle = PALETA.oro1; g.fillRect(x - 3, y - h - 2, 7, 2); g.fillStyle = PALETA.oro2; g.fillRect(x - 2, y - h - 2, 2, 1); g.fillRect(x + 1, y - h - 3, 2, 1);   // monedas que asoman
          g.fillStyle = PALETA.oro1; g.fillRect(x - 1, y, 3, 3); g.fillStyle = PALETA.oro2; g.fillRect(x - 1, y, 1, 1); g.fillStyle = PALETA.oro0; g.fillRect(x, y + 1, 1, 1);   // moneda bordada
          g.fillStyle = PALETA.pergamino2; const sx = [[-w - 2, -h], [w + 2, -h + 2], [w + 1, h], [-w - 1, h - 1]][sp]; g.fillRect(x + sx[0], y + sx[1], 1, 1);
        }
        continue;
      }
      if (z.kind === 'monedaPippin') {   // Pippin: moneda en el suelo que gira y brilla (solo la toma Pippin)
        const w = Math.abs(Math.cos(T * 5 + z.id)), y = cy - 3 + Math.round(Math.sin(T * 3 + z.id) * 1.5), ww = Math.max(1, Math.round(w * 3));
        g.globalAlpha = 0.35; this.bolaPixel(cx, cy + 2, 3, PALETA.tinta); g.globalAlpha = 1;
        g.fillStyle = PALETA.tinta; g.fillRect(cx - ww - 1, y - 4, ww * 2 + 3, 9); g.fillStyle = PALETA.oro1; g.fillRect(cx - ww, y - 3, ww * 2 + 1, 7); g.fillStyle = PALETA.oro2; g.fillRect(cx - ww, y - 3, Math.max(1, ww), 5);
        if (ww > 1) { g.fillStyle = PALETA.oro0; g.fillRect(cx, y - 1, 1, 3); }
        if (Math.floor(T * 4 + z.id) % 5 === 0) { g.fillStyle = PALETA.pergamino2; g.fillRect(cx + 3, y - 5, 1, 1); g.fillRect(cx + 2, y - 6, 1, 1); g.fillRect(cx + 4, y - 6, 1, 1); g.fillRect(cx + 3, y - 7, 1, 1); }
        if (z.prog > 0.8 && Math.floor(T * 8) % 2) { g.globalAlpha = 0.5; this.bolaPixel(cx, y, 4, PALETA.vacio1); g.globalAlpha = 1; }   // a punto de desaparecer
        continue;
      }
      if (z.kind === 'paraPippin') {   // Pippin: área convertida en oro durante la parálisis
        const R = Math.round(z.r * ESC); g.globalAlpha = 0.3 * (1 - z.prog * 0.5); this.discDither(cx, cy, R, PALETA.oro1, 3, Math.floor(T * 6)); g.globalAlpha = 0.8; this.ring(cx, cy, R, PALETA.oro2, 1, 1); g.globalAlpha = 1;
        for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + T * 0.8, d = R * 0.85; if ((Math.floor(T * 6) + i) % 3 === 0) { g.fillStyle = PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.6), 1, 1); } }
        continue;
      }
      if (z.kind === 'cimitarraHazak') {   // Hazak (Seba 27-11 r2): rueda de cuchillas — la cimitarra encendida en rojo rueda de pie sobre el piso y lo va cortando
        const dir = +z.a || 0, ca = Math.cos(dir), sa = Math.sin(dir), Rw = 11, yb = cy + 2, fi0 = -T * 16;
        // surco: corte brillante en el piso que deja detrás
        if (!this.surcoHazak) this.surcoHazak = new Map();
        let tr = this.surcoHazak.get(z.id); if (!tr) { tr = []; this.surcoHazak.set(z.id, tr); }
        const ult = tr[tr.length - 1]; if (!ult || Math.hypot(ult[0] - z.x, ult[1] - z.y) > 6) { tr.push([z.x, z.y, T]); if (tr.length > 26) tr.shift(); }
        for (let i = 1; i < tr.length; i++) {
          const e = Math.max(0, 1 - (T - tr[i][2]) / 0.45); if (e <= 0) continue;
          const x0 = this.gx(tr[i - 1][0]), y0 = this.gy(tr[i - 1][1]) + 2, x1 = this.gx(tr[i][0]), y1 = this.gy(tr[i][1]) + 2;
          g.globalAlpha = e * 0.8; this.linea(x0, y0, x1, y1, PALETA.tinta, 0, 0, 2); g.globalAlpha = e; this.linea(x0, y0, x1, y1, e > 0.6 ? PALETA.carmesi2 : PALETA.carmesi1, 0, 0, 1);
        }
        g.globalAlpha = 1;
        // la rueda: plano vertical que contiene la dirección de avance (de costado se ve redonda; de frente, de canto)
        const P = (fi, r) => [Math.round(cx + ca * Math.cos(fi) * r), Math.round(yb - Rw - Math.sin(fi) * r + sa * Math.cos(fi) * r * 0.45)];
        g.globalAlpha = 0.3 + 0.1 * Math.sin(T * 20); this.discDither(cx, yb - Rw, Rw, PALETA.carmesi2, 2, Math.floor(T * 14)); g.globalAlpha = 1;
        for (let k = 0; k < 32; k++) { const [x0, y0] = P(k * TAU / 32, Rw), [x1, y1] = P((k + 1) * TAU / 32, Rw); g.globalAlpha = 0.75; this.linea(x0, y0, x1, y1, (k + Math.floor(T * 30)) % 4 ? PALETA.carmesi1 : PALETA.carmesi2, 0, 0, 2); }   // aro de energía (gira)
        for (const sp of [0.8, 2.4, 4.0, 5.6]) { const [x0, y0] = P(fi0 + sp, 2), [x1, y1] = P(fi0 + sp, Rw - 2); g.globalAlpha = 0.35; this.linea(x0, y0, x1, y1, PALETA.carmesi2, 0, 0, 1); }   // rayos que marcan el giro
        g.globalAlpha = 1;
        const hoja = [];   // la cimitarra doblada sobre el aro, con el filo afuera
        for (let k = 0; k <= 10; k++) hoja.push(P(fi0 + k * 0.24, Rw - 1 + Math.sin(Math.PI * k / 10) * 1.5));
        for (const [col, gro, dr] of [[PALETA.tinta, 4, 0], [PALETA.carmesi1, 2, 0], [PALETA.carmesi2, 1, 1], [PALETA.pergamino2, 1, 2]]) {
          const pts = dr ? Array.from({ length: 11 }, (_, k) => P(fi0 + k * 0.24, Rw + dr - 1 + Math.sin(Math.PI * k / 10) * 1.5)) : hoja;
          for (let k = 1; k < pts.length; k++) if (!(dr === 2 && k < 5)) this.linea(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], col, 0, 0, gro);
        }
        { const [hx, hy] = P(fi0 - 0.15, Rw - 1), [ix, iy] = P(fi0 - 0.15, Rw - 6); this.linea(hx, hy, ix, iy, PALETA.tinta, 0, 0, 3); this.linea(hx, hy, ix, iy, PALETA.madera0, 0, 0, 1); g.fillStyle = PALETA.oro2; g.fillRect(hx - 1, hy - 1, 2, 2); }   // empuñadura y guarda
        for (let i = 0; i < 4; i++) { const ph = (T * 5 + i * 0.25) % 1; g.globalAlpha = 1 - ph; g.fillStyle = i % 2 ? PALETA.pergamino2 : PALETA.carmesi2; g.fillRect(Math.round(cx - ca * ph * 12 + (i - 1.5) * 2), Math.round(yb - ph * 6 - sa * ph * 6), 1, 1); }   // chispas donde toca el piso
        g.globalAlpha = 1;
        continue;
      }
      if (z.kind === 'bumeranEliza') {   // Eliza: bumerán estelar que gira; más grande y brillante cuanto más lejos llega
        const k = +z.w || 0, a = T * 14, R = Math.round(11 * (1 + HABILIDADES.bumeranEliza.crece * k)), y = cy - 8;   // Seba (26-11): crece a medida que viaja (mismo tamaño que su área)
        for (let i = 1; i <= 5; i++) { const tx = Math.round(cx - Math.cos(z.a) * i * 6), ty = Math.round(y - Math.sin(z.a) * i * 6); g.globalAlpha = 0.5 - i * 0.08; this.discDither(tx, ty, Math.max(1, R - i), PALETA.vacio2, 2, i); } g.globalAlpha = 1;
        g.globalAlpha = 0.3 + 0.4 * k; this.discDither(cx, y, R + 5, PALETA.marea2, 2, Math.floor(T * 16)); g.globalAlpha = 1;
        for (let j = 0; j < 9; j++) {   // media luna que gira (arco de 220°)
          const b = a + (j - 4) * 0.42, x = Math.round(cx + Math.cos(b) * R), yy = Math.round(y + Math.sin(b) * R * 0.8), w = j === 0 || j === 8 ? 1 : 2;
          g.fillStyle = PALETA.tinta; g.fillRect(x - w, yy - w, 2 * w + 1, 2 * w + 1);
        }
        for (let j = 0; j < 9; j++) { const b = a + (j - 4) * 0.42, x = Math.round(cx + Math.cos(b) * R), yy = Math.round(y + Math.sin(b) * R * 0.8); g.fillStyle = j === 4 ? PALETA.pergamino2 : j % 2 ? PALETA.marea2 : PALETA.vacio2; g.fillRect(x - 1, yy - 1, 3, 3); }
        this.estrellitaEliza(Math.round(cx + Math.cos(a) * R), Math.round(y + Math.sin(a) * R * 0.8), 2 + Math.round(k * 2), PALETA.pergamino2);
        continue;
      }
      if (z.kind === 'robotBipper') { this.robotSolo(z, cx, cy); continue; }
      if (z.kind === 'piezaBipper') {   // pieza del robot: sale volando, cae y titila antes de estallar
        const k = z.prog, x0 = this.gx(z.ox), y0 = this.gy(z.oy), e = Math.min(1, k * HABILIDADES.robotBipper.piezaRetraso / 0.35), x = Math.round(x0 + (cx - x0) * e), y = Math.round(y0 + (cy - y0) * e - Math.sin(Math.PI * e) * 14) - 3;
        if (e >= 1) { g.globalAlpha = 0.25 + 0.25 * (Math.floor(T * 14) % 2); this.discDither(cx, cy, Math.round(z.r * ESC), PALETA.antorcha, 2, Math.floor(T * 10)); g.globalAlpha = 1; this.ring(cx, cy, Math.round(z.r * ESC), PALETA.carmesi2, 0.6, 1); }
        g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - 3, 7, 6); g.fillStyle = PALETA.piedra2; g.fillRect(x - 2, y - 2, 5, 4); g.fillStyle = PALETA.madera1; g.fillRect(x, y, 2, 1); g.fillStyle = Math.floor(T * 16) % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(x + 1, y - 3, 1, 1);
        continue;
      }
      if (z.kind === 'totemBambaa') {
        const s = sprBambaa('totem'), sube = Math.min(1, z.prog * 10 / 0.6), h = Math.round(s.height * (0.3 + 0.7 * sube));   // sale del suelo
        g.drawImage(s, 0, 0, s.width, h, cx - (s.width >> 1), cy + 4 - h, s.width, h);
        // ojos que laten y humo morado que sale de la cima y entre los pisos
        const k = (Math.sin(T * 4) + 1) / 2;
        g.globalAlpha = 0.35 + 0.5 * k; for (const yy of [8, 18, 29, 39]) { if (yy > h) continue; g.fillStyle = PALETA.magia; g.fillRect(cx - 6, cy + 4 - h + yy, 3, 1); g.fillRect(cx + 4, cy + 4 - h + yy, 3, 1); } g.globalAlpha = 1;
        for (let i = 0; i < 6; i++) { const ph = (T * 0.6 + i / 6) % 1, x = cx + Math.round(Math.sin(T * 1.5 + i * 2) * 4) + (i % 2 ? 4 : -4), y = cy + 4 - h - Math.round(ph * 22); g.globalAlpha = 0.8 * (1 - ph); this.humoMorado(x, y, 3 - Math.round(ph * 2), i); }
        g.globalAlpha = 1;
      } else if (z.kind === 'trapRin') {
        // Rin: anillo de espadas espirituales magenta (las usadas por la estocada ya no están)
        const R = Math.round(z.r * ESC), n = 6, k = z.prog;
        if (k < 0.08) this.ring(cx, cy, R, PALETA.magenta2, 1 - k * 12, 2);
        for (let i = 0; i < 24; i++) { const b = i * TAU / 24 + T * 0.4; if (i % 2) continue; g.globalAlpha = 0.6; g.fillStyle = PALETA.magenta1; g.fillRect(Math.round(cx + Math.cos(b) * R), Math.round(cy + Math.sin(b) * R), 2, 1); }
        g.globalAlpha = 1;
        for (let i = 0; i < n; i++) { if (z.w & (1 << i)) continue; const b = z.a + i * TAU / n, sube = Math.min(1, k * 25); this.espadaEspiritu(cx + Math.cos(b) * R, cy + Math.sin(b) * R, Math.round(16 * sube), k > 0.85 && Math.floor(T * 10) % 2 ? 0.5 : 1, i * 1.3); }
      } else if (z.kind === 'espadaRin') {
        // Rin (V9.4): espada espiritual suelta que deja la ulti (la Estocada salta hasta ella); parpadea antes de irse
        if (!(z.w & 1)) { const fin = z.prog > 0.8 && Math.floor(T * 10) % 2; this.espadaEspiritu(cx, cy, 14, fin ? 0.45 : 1, z.id || 0); }
      } else if (z.kind === 'lluviaAnn') {
        // Ann (r5): donde llueve — nube de tormenta magenta que cubre el tramo: sombra en el suelo, bruma que se mueve y chispas
        const x2 = this.gx(z.ox || z.x), y2 = this.gy(z.oy || z.y), R = Math.round(z.r * ESC), L = Math.hypot(x2 - cx, y2 - cy), n = Math.max(1, Math.ceil(L / (R * 0.5)));
        for (let i = 0; i <= n; i++) {
          const k = i / n, x = Math.round(cx + (x2 - cx) * k), y = Math.round(cy + (y2 - cy) * k);
          g.globalAlpha = 0.14; this.discDither(x, y, R, PALETA.tinta, 2, 0);   // sombra de la nube
          g.globalAlpha = 0.2; this.discDither(x, y, Math.round(R * 0.85), PALETA.magenta1, 2, Math.floor(T * 5) + i);   // aura magenta
        }
        g.globalAlpha = 1;
        for (let i = 0; i < 18; i++) {   // bruma que deriva y chispas magenta
          const k = ((i * 0.618) + T * 0.15) % 1, b = i * 2.4 + T * 0.8, d = R * (0.3 + ((i * 37) % 60) / 100);
          const x = Math.round(cx + (x2 - cx) * k + Math.cos(b) * d), y = Math.round(cy + (y2 - cy) * k + Math.sin(b) * d * 0.7);
          g.globalAlpha = 0.55; g.fillStyle = i % 3 ? PALETA.magenta1 : PALETA.magenta2; g.fillRect(x, y, i % 3 ? 3 : 1, 1);
        }
        g.globalAlpha = 1;
      } else if (z.kind === 'blastXerxius') {
        // Xerxius: el Estallido se está cargando — círculo de runas verdes que se cierra (lo ven todos)
        const R = Math.round(z.r * ESC), k = z.prog;
        g.globalAlpha = 0.15 + 0.25 * k; this.discDither(cx, cy, R, PALETA.bosque1, 2, Math.floor(T * 8)); g.globalAlpha = 0.1 + 0.3 * k; this.discDither(cx, cy, Math.round(R * 0.5), PALETA.oro2, 2, Math.floor(T * 8) + 1); g.globalAlpha = 1;
        this.ring(cx, cy, R, PALETA.tinta, 1, 3); this.ring(cx, cy, R, PALETA.oro2, 1, 1); this.ring(cx, cy, R - 3, PALETA.bosque2, 0.6, 1);
        this.ring(cx, cy, Math.round(R * (1 - k * 0.85)), PALETA.oro2, 1, 2);
        for (let i = 0; i < 8; i++) { const b = -T * 2 + i * TAU / 8, x = Math.round(cx + Math.cos(b) * (R - 4)), y = Math.round(cy + Math.sin(b) * (R - 4)); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.oro2; g.fillRect(x - 1, y - 1, 3, 1); g.fillRect(x, y - 1, 1, 3); }
      } else if (z.kind === 'enredoXerxius') {
        // Xerxius: raíces — primero brotan brotes; luego enredaderas que se retuercen
        const R = Math.round(z.r * ESC);
        const rest = Math.max(0, 1 - z.prog), cierra = Math.round(R * (0.15 + 0.85 * rest));   // Seba (23-11): el radio se ve desde el inicio, con un anillo que se cierra hasta el golpe final (como el Estallido)
        if (!z.w) {
          g.globalAlpha = 0.25; this.discDither(cx, cy, R, PALETA.bosque1, 2, Math.floor(T * 6)); g.globalAlpha = 1;
          this.ring(cx, cy, R, PALETA.tinta, 1, 3); this.ring(cx, cy, R, PALETA.oro2, 1, 1);
          for (let i = 0; i < 14; i++) { const b = i * 2.4, d = (i / 14) * R; const x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy + Math.sin(b) * d); g.fillStyle = PALETA.bosque2; g.fillRect(x, y - (Math.floor(T * 8 + i) % 2), 1, 2); }
        }
        else {
          g.globalAlpha = 0.3; this.discDither(cx, cy, R, PALETA.madera0, 2, 0); g.globalAlpha = 1;
          this.ring(cx, cy, R, PALETA.tinta, 1, 3); this.ring(cx, cy, R, PALETA.bosque1, 1, 1);
          for (let i = 0; i < 7; i++) { const b0 = i * TAU / 7 + Math.sin(T * 2 + i) * 0.2; let x0 = cx, y0 = cy;
            for (let s = 1; s <= 4; s++) { const b = b0 + Math.sin(T * 3 + i + s) * 0.4, x1 = Math.round(cx + Math.cos(b) * R * s / 4), y1 = Math.round(cy + Math.sin(b) * R * s / 4); this.linea(x0, y0, x1, y1, PALETA.tinta, 0, 0, 3); this.linea(x0, y0, x1, y1, s % 2 ? PALETA.madera2 : PALETA.bosque1, 0, 0, 1); x0 = x1; y0 = y1; }
            g.fillStyle = PALETA.bosque2; g.fillRect(x0 - 1, y0 - 1, 2, 2); }
          this.ring(cx, cy, R, PALETA.oro2, 0.7, 1); this.ring(cx, cy, cierra, PALETA.oro2, 1, 2);   // anillo que se cierra hasta el golpe
          if (z.prog > 0.8 && Math.floor(T * 10) % 2) this.ring(cx, cy, R - 2, PALETA.pergamino2, 1, 1);   // va a estallar
        }
      } else if (z.kind === 'naturaCanal') {
        // Xerxius: sello rúnico VERTICAL — el círculo y las runas del bosque se dibujan de a poco frente a él
        const k = z.prog, ca = Math.cos(z.a), sa = Math.sin(z.a), ox = Math.round(cx + ca * 24), oy = Math.round(cy - 22 + sa * 10);   // Seba (22-11 r2): 75% más grande
        const rx = 7 + Math.round(Math.abs(sa) * 16), ry = 26, n = Math.round(56 * k);
        g.globalAlpha = 0.25 + 0.3 * k; this.discDither(ox, oy, 21, PALETA.bosque1, 2, Math.floor(T * 8)); g.globalAlpha = 0.15 + 0.35 * k; this.discDither(ox, oy, 12, PALETA.oro2, 2, Math.floor(T * 8) + 1); g.globalAlpha = 1;
        this.ring(ox, oy, 6 + Math.round(k * 4 + Math.sin(T * 9)), PALETA.oro2, 1, 1);
        for (let i = 0; i < n; i++) { const b = -Math.PI / 2 + i * TAU / 56, x = Math.round(ox + Math.cos(b) * rx), y = Math.round(oy + Math.sin(b) * ry); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i % 4 === 0 ? PALETA.oro2 : PALETA.bosque2; g.fillRect(x, y, 2, 1); }
        for (let i = 0; i < Math.floor(8 * k); i++) { const b = -Math.PI / 2 + i * TAU / 8, x = Math.round(ox + Math.cos(b) * rx * 0.6), y = Math.round(oy + Math.sin(b) * ry * 0.6); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.bosque2; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }   // hojas-runa
        if (k > 0.6) { g.fillStyle = PALETA.oro2; g.fillRect(ox - 2, oy - 2, 5, 5); g.fillStyle = PALETA.pergamino2; g.fillRect(ox - 1, oy - 1, 2, 2); }
      } else if (z.kind === 'naturaOrbe') {
        // Xerxius (r2): bola de fuego verde y amarilla, 75% más grande — cabeza ardiente y lenguas de fuego hacia atrás
        const R = Math.round(z.r * ESC), ca = Math.cos(z.a), sa = Math.sin(z.a), y = cy - 12, px = -sa, py = ca;
        for (let i = 9; i >= 1; i--) {   // cola de fuego
          const d = i * R * 0.22, w = R * (1 - i / 11), fl = Math.sin(T * 18 + i * 1.7) * R * 0.12;
          const x = Math.round(cx - ca * d + px * fl), yy = Math.round(y - sa * d + py * fl);
          g.globalAlpha = 0.85 - i * 0.07; this.discDither(x, yy, Math.max(2, Math.round(w)), i > 5 ? PALETA.bosque1 : i > 2 ? PALETA.bosque2 : PALETA.oro2, i > 6 ? 2 : 1, i + Math.floor(T * 12));
        }
        for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, d = R * (1.2 + (Math.floor(T * 10 + i) % 3) * 0.3), off = s * R * (0.4 + 0.15 * i); g.globalAlpha = 0.7; this.linea(Math.round(cx + px * off * 0.5), Math.round(y + py * off * 0.5), Math.round(cx - ca * d + px * off), Math.round(y - sa * d + py * off), i < 2 ? PALETA.oro2 : PALETA.bosque2, 2, Math.floor(T * 14) + i, 2); }   // lenguas
        g.globalAlpha = 1;
        this.discDither(cx, y, R, PALETA.bosque2, 1, 0); this.discDither(cx, y, Math.round(R * 0.72), PALETA.oro2, 1, 0); this.discDither(cx, y, Math.round(R * 0.4), PALETA.pergamino2, 1, 0);
        this.ring(cx, y, R, PALETA.tinta, 1, 2); this.ring(cx, y, Math.round(R * 0.85 + Math.sin(T * 10)), PALETA.oro2, 0.6, 1);
        for (let i = 0; i < 8; i++) { const b = T * 4 + i * TAU / 8, x = Math.round(cx + Math.cos(b) * (R + 4)), yy = Math.round(y + Math.sin(b) * (R + 4) * 0.7); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, yy - 1, 4, 3); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.bosque2; g.fillRect(x, yy, 2, 1); }
      } else if (z.kind === 'voleaLazo') {
        // Zinro: los atados por la boleadora — cuerda tensa con sobrecarga de energía que crece hasta el golpe final
        const x2 = this.gx(z.ox), y2 = this.gy(z.oy), k = z.prog, yb = -10;
        this.linea(cx, cy + yb, x2, y2 + (z.a ? -14 : yb), PALETA.tinta, 0, 0, 3); this.linea(cx, cy + yb, x2, y2 + (z.a ? -14 : yb), PALETA.madera2, 0, 0, 1);
        const n = 1 + Math.floor(k * 3), sd = Math.floor(T * 14);
        for (let i = 0; i < n; i++) this.linea(cx, cy + yb, x2, y2 + (z.a ? -14 : yb), i % 2 ? PALETA.pergamino2 : PALETA.acero2, 3 + Math.round(k * 4), sd + i * 7, 1);
        for (const [ex, ey] of z.a ? [[cx, cy]] : [[cx, cy], [x2, y2]]) {
          g.globalAlpha = 0.3 + 0.5 * k; this.discDither(ex, ey - 8, 7 + Math.round(k * 5), PALETA.acero2, 2, sd); g.globalAlpha = 1;
          this.ring(ex, ey - 8, 6 + Math.round(k * 6 + (Math.floor(T * 12) % 2)), PALETA.pergamino2, 1, 1);
          for (let i = 0; i < 3; i++) { const b = T * 8 + i * 2.1; g.fillStyle = PALETA.pergamino2; g.fillRect(Math.round(ex + Math.cos(b) * (8 + k * 4)), Math.round(ey - 8 + Math.sin(b) * 5), 1, 1); }
        }
        if (z.a) { this.ring(x2, y2 - 14, 6, PALETA.madera2, 1, 1); }   // la cuerda enrollada en el árbol
      } else if (z.kind === 'halconZinro') {
        // Zinro: el halcón patrulla en círculos; Zinro y sus aliados ven el radio
        // Seba (22-11 r3): vuelo fluido en rondas definidas (ángulo calculado en el cliente), aleteo y planeo, brillo dorado para que el rival lo note; el radio solo lo ve su equipo
        this.halconT = this.halconT || new Map();
        // Seba (06-12): un solo halcón — el mismo que sale del brazo de Zinro vuela hasta el punto y ahí empieza a patrullar (antes aparecía otro patrullando de inmediato)
        let hv = this.halconT.get(z.id);
        if (!hv) { const due = (view.players || []).find(q => q.id === z.owner); const ox = due ? due.x : z.x, oy = due ? due.y : z.y;
          hv = { t0: this.time, a0: z.a, ox, oy, vuelo: Math.max(0.25, Math.min(0.9, Math.hypot(z.x - ox, z.y - oy) / 520)) }; this.halconT.set(z.id, hv); if (this.halconT.size > 30) this.halconT.delete(this.halconT.keys().next().value); }
        const el0 = this.time - hv.t0, el = Math.max(0, el0 - hv.vuelo), ll = Math.min(1, 0.3 + el * 0.7), Rr = z.r * 0.45 * ll * ESC, ang = hv.a0 + el * 0.9;
        let fx = cx + Math.cos(ang) * Rr, fy = cy + Math.sin(ang) * Rr * 0.6, dir = Math.atan2(Math.cos(ang) * 0.6, -Math.sin(ang)), alto = 30;
        if (el0 < hv.vuelo) {   // tramo de ida: del brazo de Zinro a su primera vuelta, en arco
          const k = el0 / hv.vuelo, sx = this.gx(hv.ox), sy = this.gy(hv.oy) - 14, kk = k * k * (3 - 2 * k);
          dir = Math.atan2(fy - sy, fx - sx); fx = sx + (fx - sx) * kk; fy = sy + (fy - sy) * kk - Math.sin(k * Math.PI) * 18; alto = 30 * kk + 8 * (1 - kk);
        }
        if (this.esAliadoDe(z.owner)) {
          const RR = Math.round(z.r * ESC);
          // V10.0 (rendimiento): el radio (trama + bordes) se pinta una sola vez por tamaño y se reusa; cada cuadro es 1 imagen + 12 puntos que giran
          const rc = this.radioHalcon(RR); g.drawImage(rc, cx - (rc.width >> 1), cy - (rc.height >> 1));
          g.globalAlpha = 0.8; g.fillStyle = PALETA.oro2;
          for (let i = 0; i < 12; i++) { const b = T * 0.4 + i * TAU / 12; g.fillRect(Math.round(cx + Math.cos(b) * RR) - 1, Math.round(cy + Math.sin(b) * RR) - 1, 3, 3); }
          g.globalAlpha = 1;
        }
        g.globalAlpha = 0.3; g.fillStyle = PALETA.tinta; g.fillRect(Math.round(fx) - 6, Math.round(fy) + 2, 13, 2); g.globalAlpha = 1;   // sombra
        this.halconVolando(Math.round(fx), Math.round(fy) - Math.round(alto), dir, el0, z.prog > 0.9);
      } else if (z.kind === 'picadaHalcon') {
        // Zinro: picada — el halcón baja en diagonal con estela
        const ca = Math.cos(z.a), sa = Math.sin(z.a);
        for (let i = 1; i <= 5; i++) { g.globalAlpha = 0.6 - i * 0.1; this.linea(Math.round(cx - ca * i * 6), Math.round(cy - 14 - sa * i * 6) - i * 2, Math.round(cx - ca * (i + 1) * 6), Math.round(cy - 14 - sa * (i + 1) * 6) - (i + 1) * 2, PALETA.oro2, 0, 0, 1); }
        g.globalAlpha = 1; this.halconVolando(cx, cy - 14, z.a, 0, false, 'C');
      } else if (z.kind === 'trapRinProj') {
        // Rin: la espada de luz vuela horizontal, con estela magenta
        const ca = Math.cos(z.a), sa = Math.sin(z.a);
        for (let i = 1; i <= 6; i++) { g.globalAlpha = 0.5 * (1 - i / 7); this.discDither(cx - ca * i * 5, cy - 8 - sa * i * 3, 3 - (i >> 1), PALETA.magenta2, 1, i); }
        for (let i = 0; i < 4; i++) { const ph = (T * 4 + i / 4) % 1; g.globalAlpha = 1 - ph; g.fillStyle = i % 2 ? PALETA.pergamino2 : PALETA.magenta2; g.fillRect(Math.round(cx - ca * (6 + ph * 20) + Math.sin(i * 5) * 3), Math.round(cy - 8 - sa * (4 + ph * 12) + Math.cos(i * 3) * 3), 1, 1); }
        g.globalAlpha = 1; this.espadaFlotante(cx, cy, z.a, 18, 1, 8, 0);
      } else if (z.kind === 'danzaRin') {
        // Rin (r2): espadas horizontales que flotan y giran alrededor (más lento y con más energía); luego el círculo se expande
        // Rin (rework 17-11): el anillo la sigue y gira; radio, ángulo y apertura (z.w) vienen de la simulación
        const D = HABILIDADES.danzaRin, ang0 = z.a || 0, R = Math.round(z.r * ESC), ab = z.w || 0, fin = z.prog > 0.92;
        const pulso = (Math.sin(T * 7) + 1) / 2, alfa = fin && Math.floor(T * 12) % 2 ? 0.5 : 1;
        g.globalAlpha = (0.16 + 0.12 * pulso) * alfa; this.discDither(cx, cy, R + 3, PALETA.magenta1, ab > 0 ? 3 : 2, Math.floor(T * 8)); g.globalAlpha = alfa;
        this.ring(cx, cy, R + 3, PALETA.tinta, 0.5, ab > 0 ? 4 : 3); this.ring(cx, cy, R + 3, PALETA.magenta1, 0.8, ab > 0 ? 2 : 1);
        
        if (ab > 0 && ab < 1) this.ring(cx, cy, R, PALETA.pergamino2, 1 - ab, 2);   // destello al abrirse
        for (let i = 0; i < 18; i++) { const b = -T * 2.2 + i * TAU / 18; if (i % 3 === 2) continue; g.globalAlpha = 0.8 * alfa; g.fillStyle = i % 3 ? PALETA.magenta2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * (R + 7)), Math.round(cy + Math.sin(b) * (R + 7)), 2, 1); }
        for (let i = 0; i < 10; i++) { const ph = (T * 0.8 + i / 10) % 1, b = i * 2.39 + Math.floor(T * 0.8 + i / 10); g.globalAlpha = (1 - ph) * alfa; g.fillStyle = i % 2 ? PALETA.magenta2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * R * (1 - ph * 0.6)), Math.round(cy + Math.sin(b) * R * (1 - ph * 0.6) - ph * 18), 1, 2); }
        g.globalAlpha = 1;
        const esp = []; for (let i = 0; i < D.espadas; i++) { const b = ang0 + i * TAU / D.espadas; esp.push({ b, x: cx + Math.cos(b) * R, y: cy + Math.sin(b) * R }); }
        esp.sort((p1, p2) => p1.y - p2.y);
        for (const e of esp) this.espadaFlotante(e.x, e.y, e.b, Math.round(D.largo * ESC), alfa, 3, e.b, 1);   // mango hacia Rin, filo afuera; largo = hitbox
      } else if (z.kind === 'calacaBambaa') {
        // calaca de humo morado: estela de humo, jirones alrededor y la calavera que mira hacia donde va
        this.calacaTrazo = this.calacaTrazo || new Map();
        let tr = this.calacaTrazo.get(z.id); if (!tr) { tr = []; this.calacaTrazo.set(z.id, tr); }
        tr.push({ x: z.x, y: z.y, t: T }); while (tr.length && T - tr[0].t > 0.5) tr.shift();
        for (let i = 0; i < tr.length; i += 2) { const q = tr[i], e = (T - q.t) / 0.5; g.globalAlpha = 0.8 * (1 - e); this.humoMorado(this.gx(q.x) + Math.round(Math.sin(i + T * 3) * 2), this.gy(q.y) - 10 - Math.round(e * 6), Math.round(4 - e * 3), i); }
        g.globalAlpha = 1;
        const s = sprBambaa('calaca'), y = cy - 12 + Math.round(Math.sin(T * 8) * 1.5), izq = Math.cos(z.a) < 0;
        for (let i = 0; i < 4; i++) { const b = T * 6 + i * TAU / 4; g.globalAlpha = 0.6; this.humoMorado(cx + Math.cos(b) * 8, y + Math.sin(b) * 5, 2, i); }
        g.globalAlpha = 1;
        if (izq && !this._calacaI) this._calacaI = espejo(s);
        g.drawImage(izq ? this._calacaI : s, cx - (s.width >> 1), y - (s.height >> 1));
      }
    }
    if (this.calacaTrazo && this.calacaTrazo.size > 20) this.calacaTrazo.clear();
    for (const z of view.zones) {
      if (z.kind !== 'bomba') continue;
      const k = z.prog, x = z.ox + (z.x - z.ox) * k, y = z.oy + (z.y - z.oy) * k;
      const alto = Math.sin(Math.PI * k) * 60;
      const s = otro('bombaLob', Math.floor(this.time * 10)), w = Math.round(s.width * 1.5), h = Math.round(s.height * 1.5);   // Seba (29-10): más grande
      this.g.drawImage(s, this.gx(x) - (w >> 1), this.gy(y - alto) - h, w, h);
    }

    // Copas de los árboles (por encima de todo lo que camina debajo)
    const myPos = me ? { x: tx, y: ty } : null;
    if (!this.capaRoninVista) CONFIG.ARBOLES.forEach(([x, y], i) => {
      const debajo = myPos && Math.hypot(myPos.x - x, myPos.y - y) < CONFIG.RADIO_COPA;
      const spr = debajo ? this.copaDither[i] : this.copa[i];
      g.drawImage(spr, this.gx(x) - 26, this.gy(y) - 34);
    });

    if (this.mapa === 'cumbre' && !this.capaRoninVista) this.drawCumbreArriba(view);
    if (!this.capaRoninVista) this.drawArbolesBuki(view);   // Buki: copa del árbol sobre los héroes
    if (this.mapa === 'santuario' && !this.capaRoninVista) this.drawSantuarioArriba(view);   // luciérnagas   // neblina y la marca del portador de la bandera
    if (this.arenaRoninVista) this.oscuridadArenaRonin(this.arenaRoninVista);   // Ronin: fuera de la arena, todo oscuro
    this.drawGuia();
    if (view.zo && !this.capaRoninVista) this.drawFlechasObjetivos(view.zo);
    this.drawFx(dt, myId); this.g.globalAlpha = 1;   // Seba (11-11, V6.1): por si el último efecto dejó transparencia
    if (this.mapa === 'cumbre' && !this.capaRoninVista) { this.drawCumbreBandera(view); this.g.globalAlpha = 1; }
    this._agua = this.hayAguaSmok();
    // Smok: lazo de humo (solo Smok y sus aliados lo ven) hacia cada enemigo cegado que está lo bastante cerca para recibir 50/s
    for (const sp of view.players) {
      if (!(sp.sm & 8) || !this.esAliadoDe(sp.id)) continue;
      for (const e of view.players) {
        if (!(e.sm & 2) || Math.hypot(e.x - sp.x, e.y - sp.y) > HABILIDADES.ocasoSmok.cerca) continue;
        const x0 = this.gx(sp.x), y0 = this.gy(sp.y) - 10, x1 = this.gx(e.x), y1 = this.gy(e.y) - 10, T = this.time, sd = Math.floor(T * 12);
        this.linea(x0, y0, x1, y1, this.cAgua(PALETA.tinta), 3, sd, 4); this.linea(x0, y0, x1, y1, this.cAgua(PALETA.noche), 3, sd, 2); this.linea(x0, y0, x1, y1, PALETA.espectro2, 3, sd + 1, 1);
        for (let i = 1; i < 4; i++) { const q = ((T * 1.5 + i / 4) % 1); this.g.globalAlpha = 0.8; this.nubeHumo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, 2, i); }
        this.g.globalAlpha = 1;
        this.ring(x1, y1 + 10, 9 + (Math.floor(T * 8) % 2), PALETA.espectro2, 0.7, 1);
      }
    }
    this._agua = false;
    if (me && (me.sm & 2) && me.alive !== false) this.dibujaOcaso(this.gx(me.x), this.gy(me.y) - 6, me.sm & 32, me.sm & 64);   // Smok: Ocaso (solo en la pantalla del enemigo)
    if (me && (me.sm & 2) && me.alive !== false) for (const z of view.zones) {   // Seba (03-12): cegado por el Ocaso igual ves salir las botellas de tu ulti (Ton)
      if (z.kind !== 'botellaTon' || z.owner !== myId) continue;
      const k = z.prog, ox = this.gx(z.ox), oy = this.gy(z.oy), cx = this.gx(z.x), cy = this.gy(z.y);
      this.botellaTon(Math.round(ox + (cx - ox) * k), Math.round(oy + (cy - oy) * k - Math.sin(Math.PI * k) * 48) - 8, this.time * 12 + z.id, 2);
    }

    // Tormenta
    if (view.ar < CONFIG.RADIO_ARENA - 1) this.drawStorm(view.ar);
  }

  // Guía de apuntado (skill shots): línea, punto de impacto, cono o radio propio
  // Seba (29-10): guía más transparente (líneas y bordes al 45%, relleno al 10%)
  drawGuia() {
    if (!this.guia) return;
    this.g.globalAlpha = 0.45;
    try { this._drawGuia(); } finally { this.g.globalAlpha = 1; }
  }
  _drawGuiaCon(G2) { const g0 = this.guia; this.guia = G2; try { this._drawGuia(); } finally { this.guia = g0; } }
  _drawGuia() {
    const G = this.guia;
    if (!G) return;
    const g = this.g;
    const cx = this.gx(G.x), cy = this.gy(G.y) - 4;
    const t = Math.floor(this.time * 12);
    const col = G.debil ? PALETA.oro0 : PALETA.oro2;
    const punteado = (x0, y0, x1, y1, paso = 3) => {
      const n = Math.max(1, Math.floor(Math.hypot(x1 - x0, y1 - y0) / paso));
      for (let i = 1; i <= n; i++) {
        if ((i + t) % 2 && !G.debil) continue;
        const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
        g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3);
        g.fillStyle = col; g.fillRect(x, y, 1, 1);
      }
    };
    // Seba (29-10): zonas de apuntado en dorado transparente con borde dorado (se ven mejor en el celular)
    const zonaDorada = (x, y, r) => {
      g.globalAlpha = G.debil ? 0.06 : 0.1; this.bolaPixel(x, y, r, PALETA.oro1); g.globalAlpha = 0.45;
      this.ring(x, y, r, PALETA.tinta, 1, 3); this.ring(x, y, r, G.debil ? PALETA.oro0 : PALETA.oro2, 1, 1);
    };
    const bandaDorada = (x0, y0, x1, y1, ancho) => {
      // Seba (10-11, V5.7): una sola franja (antes eran cientos de cuadrados superpuestos por cuadro: trababa el apunte del Chaos)
      const w = Math.max(3, Math.round(ancho)), a1 = G.debil ? 0.06 : 0.1;
      g.globalAlpha = 1 - Math.pow(1 - a1, w); g.strokeStyle = PALETA.oro1; g.lineWidth = w; g.lineCap = 'square';
      g.beginPath(); g.moveTo(Math.round(x0), Math.round(y0)); g.lineTo(Math.round(x1), Math.round(y1)); g.stroke(); g.lineCap = 'butt'; g.lineWidth = 1; g.globalAlpha = 0.45;
    };
    if (G.tipo === 'propio') { zonaDorada(cx, cy + 4, Math.round(G.r * ESC)); return; }
    if (G.tipo === 'mira') {   // Seba (09-11): flecha chica en el suelo que marca hacia dónde mira el personaje (PC)
      const ca = Math.cos(G.a), sa = Math.sin(G.a), bx = cx + ca * 16, by = cy + 5 + sa * 9;
      g.globalAlpha = 0.85;
      for (let i = 0; i < 4; i++) { const w = 3 - i; for (let j = -w; j <= w; j++) { g.fillStyle = i === 3 ? PALETA.pergamino2 : PALETA.oro2; g.fillRect(Math.round(bx + ca * i - sa * j * 0.8), Math.round(by + sa * i * 0.56 + ca * j * 0.8), 1, 1); } }
      g.globalAlpha = 1; return;
    }
    // Seba (30-10): el cono (ulti de Shai) sin arrastrar apunta solo al enemigo más cercano: se dibuja el cono hacia allá, no un círculo
    if ((G.a === null || G.a === undefined) && G.tipo === 'cono' && Number.isFinite(this.autoA)) { this._drawGuiaCon({ ...G, a: this.autoA }); return; }
    if (G.a === null || G.a === undefined) { this.ring(cx, cy + 4, Math.round((G.alcance || G.r || 60) * ESC), PALETA.oro2, 0.5); return; }
    const ca = Math.cos(G.a), sa = Math.sin(G.a);
    if (G.tipo === 'linea') {
      const L = (G.variable && Number.isFinite(G.d) && G.d > 0 ? Math.max(40, Math.min(G.alcance, G.d)) : G.alcance) * ESC;   // variable: la distancia se apunta (abanicos de Lei)
      bandaDorada(cx, cy, cx + ca * L, cy + sa * L, (G.ancho || 10) * ESC);
      punteado(cx, cy, cx + ca * L, cy + sa * L);
      if (G.ancho > 20) { const w = G.ancho * ESC / 2; punteado(cx - sa * w, cy + ca * w, cx - sa * w + ca * L, cy + ca * w + sa * L, 6); punteado(cx + sa * w, cy - ca * w, cx + sa * w + ca * L, cy - ca * w + sa * L, 6); }
      const px = Math.round(cx + ca * L), py = Math.round(cy + sa * L);
      g.fillStyle = PALETA.tinta; g.fillRect(px - 2, py - 2, 5, 5); g.fillStyle = PALETA.carmesi2; g.fillRect(px - 1, py - 1, 3, 3);
    } else if (G.tipo === 'rumble') {
      // Fatum (Seba 09-11): apunte tipo Rumble — punto de inicio a la distancia apuntada y línea de 3 meteoros en esa dirección
      const d = Math.max(40, Math.min(G.alcance, Number.isFinite(G.d) ? G.d : G.alcance)) * ESC, L = G.largo * ESC;
      const x0 = cx + ca * d, y0 = cy + sa * d + 4, x1 = x0 + ca * L, y1 = y0 + sa * L;
      punteado(cx, cy, x0, y0 - 4, 4); bandaDorada(x0, y0, x1, y1, G.r * 2 * ESC);
      { const M = HABILIDADES.chaos.meteoros; for (let i = 0; i < M; i++) zonaDorada(Math.round(x0 + (x1 - x0) * i / (M - 1)), Math.round(y0 + (y1 - y0) * i / (M - 1)), Math.round(G.r * ESC)); }   // Seba (10-11): 4 meteoros
    } else if (G.tipo === 'punto') {
      const d = G.d * ESC, px = Math.round(cx + ca * d), py = Math.round(cy + sa * d + 4);
      punteado(cx, cy, px, py - 4, 4);
      zonaDorada(px, py, Math.round(G.r * ESC));
    } else if (G.tipo === 'cono') {
      const R = Math.round(G.alcance * ESC), w = G.arco * Math.PI / 180;
      this.arc(cx, cy, R, G.a - w / 2, G.a + w / 2, col, 1);
      punteado(cx, cy, cx + Math.cos(G.a - w / 2) * R, cy + Math.sin(G.a - w / 2) * R);
      punteado(cx, cy, cx + Math.cos(G.a + w / 2) * R, cy + Math.sin(G.a + w / 2) * R);
    } else if (G.tipo === 'muro') {
      const mx = cx + ca * G.alcance * ESC, my = cy + sa * G.alcance * ESC, L = G.largo * ESC / 2;
      punteado(mx - sa * L, my + ca * L, mx + sa * L, my - ca * L, 2);
    }
  }

  drawStorm(ar) {
    const W = this.W, H = this.H;
    if (this.storm.width !== W || this.storm.height !== H) { this.storm.width = W; this.storm.height = H; this.stormImg = null; }
    const sg = this.storm.getContext('2d');
    if (!this.stormImg) this.stormImg = sg.createImageData(W, H);
    const d = this.stormImg.data;
    const rr = ar * ESC, r2 = rr * rr;
    const fase = Math.floor(this.time * 4) % 2;
    const [mr, mg, mb] = [0xb6, 0x6c, 0xff], [nr, ng, nb] = [0x2b, 0x23, 0x40];
    for (let y = 0; y < H; y++) {
      const dy = y - this.oy;
      for (let x = 0; x < W; x++) {
        const dx = x - this.ox;
        const dd = dx * dx + dy * dy;
        const i = (y * W + x) * 4;
        if (dd <= r2) { d[i + 3] = 0; continue; }
        const borde = dd < (rr + 2) * (rr + 2);
        const on = borde || ((x + y + fase) & 1) === 0;
        if (!on) { d[i + 3] = 0; continue; }
        const mag = borde || ((x + (y >> 1)) & 3) === 0;
        d[i] = mag ? mr : nr; d[i + 1] = mag ? mg : ng; d[i + 2] = mag ? mb : nb; d[i + 3] = 255;
      }
    }
    sg.putImageData(this.stormImg, 0, 0);
    this.g.drawImage(this.storm, 0, 0);
  }

  drawPlayer(p, meta, isMe, dt) {
    if ((p.ny & 1) && meta && meta.build && meta.build.heroe === 'nymora') return;
    if ((p.ik & 1) && meta && meta.build && meta.build.heroe === 'ikik') return;
    if ((p.par & 4096) || ((p.par & 2048) && meta && meta.build && meta.build.heroe === 'parts')) return;   // Parts: engullido (va adentro) o desarmado (se ven las partes)   // Ikik hecho ratas: solo se ven las ratas   // Nymora unida a un héroe: no se dibuja (ni nombre ni vida); se ve como espíritu sobre él
    if (!meta) return;
    const g = this.g;
    const cx = this.gx(p.x), cy = this.gy(p.y);
    // Distintivo de equipo: aro bajo los pies
    const eq = this.equipos ? this.equipos[p.id] : null;
    if (eq) {
      const col = eq === 'A' ? PALETA.acero2 : PALETA.carmesi2, osc = eq === 'A' ? PALETA.acero0 : PALETA.carmesi0;
      this.formaEn('aroEq' + eq, 21, 9, (cg) => {   // Seba (22-12): se dibuja una vez por equipo
        for (let a = 0; a < TAU; a += 0.12) { cg.fillStyle = Math.sin(a) > 0 ? col : osc; cg.fillRect(Math.round(10 + Math.cos(a) * 10), Math.round(4 + Math.sin(a) * 4), 1, 1); }
      }, Math.round(cx) - 10, Math.round(cy) + 3);
    }
    // ¿se está moviendo?
    const prev = this.prevPos.get(p.id);
    const moviendo = prev && Math.hypot(prev.x - p.x, prev.y - p.y) > 0.4 && !(p.flags & 2048);
    this.prevPos.set(p.id, { x: p.x, y: p.y });
    // Ritmo de la animación según la velocidad: rápido (Locura/Fuga) se nota, lento también
    const rapido = (p.flags & (4096 | 16384)) || (p.kb & 4), lento = p.flags & 32;   // Kiro: el tajo deja copias detrás (estela)
    const pasoAnim = rapido ? 16 : lento ? 5 : 9;
    const frame = moviendo ? Math.floor(this.time * pasoAnim) % 2 : 0;
    // Estela: copias que se desvanecen detrás de quien va rápido
    let rastro = this.rastros.get(p.id);
    if (!rastro) { rastro = []; this.rastros.set(p.id, rastro); }
    if (rapido && moviendo) {
      if (!rastro.t || this.time - rastro.t > 0.045) { rastro.t = this.time; rastro.unshift({ x: cx, y: cy }); if (rastro.length > 4) rastro.pop(); }
    } else rastro.length = 0;
    let look = lookDe(meta.build, meta.colorIdx);
    if (p.f2 & 8192) look = { ...look, clase: 'driiarNeph' };
    if ((p.f4 & 1) && meta.build.heroe === 'lire') look = { ...look, clase: 'lireAsc' };   // Lire ascendida (ulti)   // Driiar en forma Nephilim (las alas se dibujan aparte y aletean)
    // Seba (22-12): mientras dura el golpe, el cuerpo mira hacia donde pega, aunque camine para el otro lado
    { const s0 = this.swing.get(p.id); if (s0 && s0.t > 0 && Number.isFinite(s0.a)) p.f = s0.a; }
    const izq = Math.cos(p.f) < -0.05;
    if (p.flags & 4096) {
      rastro.forEach((r, i) => { g.globalAlpha = 0.35 - i * 0.08; const s = bolaSur(Math.floor(this.time * 18) % 4); g.drawImage(s, r.x - (s.width >> 1), r.y - s.height + 8); });
      g.globalAlpha = 1;
      this.drawBola(p, meta, isMe, cx, cy); return;
    }
    const spr = personaje(look, frame)[izq ? 'izq' : 'der'];
    rastro.forEach((r, i) => { g.globalAlpha = 0.3 - i * 0.07; g.drawImage(spr, r.x - 11, r.y - 16); });
    g.globalAlpha = this.alphaPj || 1;
    // Takichi canalizando el Sablazo: aura morada que late (aviso para los rivales)
    if (p.flags & 4194304) {
      const k = Math.floor(this.time * 12) % 3;
      this.ring(cx, cy - 6, 13 + k, PALETA.magia, 1, 2);
      for (let i = 0; i < 5; i++) { const a = this.time * 7 + i * 1.26; g.fillStyle = PALETA.magia; g.fillRect(Math.round(cx + Math.cos(a) * 11), Math.round(cy - 8 + Math.sin(a) * 9), 2, 2); }
    }
    // Rasho flota: sube y baja suave sobre su nube
    const flota = meta.build.heroe === 'rasho';
    const esGaia = meta.build.heroe === 'gaia';   // Gaia flota sobre su vestido (sin nube)
    const bob = flota ? Math.round(Math.sin(this.time * 3 + (p.id.length % 5)) * 1.5) - 3 : (esGaia || meta.build.heroe === 'nymora') ? Math.round(Math.sin(this.time * 2.4 + (p.id.length % 5)) * 1) - 2 : 0;
    // Trelgon en Sobrecrecimiento: 1,5 veces más grande (los pies quedan en el mismo lugar)
    const gigante = (p.flags & 134217728) ? 1.6 : (p.f2 & 8192) ? 1.3 : meta.build.heroe === 'trelgon' ? 1.485 : meta.build.heroe === 'tektal' ? 1.2 : 1;   // Tek'Tal también es más grande   // Trelgon es más grande que el resto
    const enAire = p.flags & 1073741824;   // Biteroi con el jetpack: sube y deja sombra y llamas
    // Kazaro saltando a su lanza (Seba 29-10): sube en arco por el aire, con sombra y estela de fuego azul
    const alturaSalto = p.salto > 0 ? Math.round(Math.sin(Math.PI * p.salto) * 34) : 0;
    const altIkik = (p.ik & 4) && meta && meta.build && meta.build.heroe === 'ikik' ? Math.round(Math.sin(Math.PI * (p.ikk || 0)) * 26) : 0;   // Ikik: salta sobre su bastón (sube el nombre)
    if (alturaSalto) {
      g.globalAlpha = 0.4; this.discDither(cx, cy + 6, 7, PALETA.tinta, 2, 0); g.globalAlpha = this.alphaPj || 1;
      this.llamasAzules(cx, cy + 4 - Math.round(alturaSalto * 0.5), 3, 8);
    }
    const esLegios = meta.build.heroe === 'legios' && gigante === 1;
    const esGol = meta.build.heroe === 'golagore' && gigante === 1;
    const esBam = meta.build.heroe === 'bambaa' && gigante === 1;   // Bambaa (Seba 13-11): modelo grande (30×32)   // Golagore (Seba 13-11): modelo grande y pesado (lienzo 32×30); la barra sube con él   // Legios (Seba 11-11): modelo grande a caballo (lienzo 36×36); la barra de vida sube con él
    const esSmok = meta.build.heroe === 'smok' && gigante === 1;   // Smok (Seba 16-11): sombra de humo 22×21   // Athena (Seba 16-11): modelo 24×28 con espada y escudo aparte   // Bambaa (Seba 13-11): modelo grande (30×32)   // Golagore (Seba 13-11): modelo grande y pesado (lienzo 32×30); la barra sube con él   // Legios (Seba 11-11): modelo grande a caballo (lienzo 36×36); la barra de vida sube con él
    const esRin = meta.build.heroe === 'rin' && gigante === 1;   // Rin (Seba 17-11): modelo 18×21 con la rapiera aparte   // Smok (Seba 16-11): sombra de humo 22×21   // Athena (Seba 16-11): modelo 24×28 con espada y escudo aparte   // Bambaa (Seba 13-11): modelo grande (30×32)   // Golagore (Seba 13-11): modelo grande y pesado (lienzo 32×30); la barra sube con él   // Legios (Seba 11-11): modelo grande a caballo (lienzo 36×36); la barra de vida sube con él
    const esZin = meta.build.heroe === 'zinro' && gigante === 1;   // Zinro (Seba 22-11): 22×29 con el halcón aparte   // Zizzer (Seba 17-11): espantapájaros 26×29 con las garras aparte
    const esXer = meta.build.heroe === 'xerxius' && gigante === 1, esAnn = meta.build.heroe === 'ann' && gigante === 1;   // Xerxius / Ann (Seba 22-11)   // Zinro (Seba 22-11): 22×29 con el halcón aparte   // Zizzer (Seba 17-11): espantapájaros 26×29 con las garras aparte
    const esArgus = meta.build.heroe === 'argus' && gigante === 1, esEliza = meta.build.heroe === 'eliza' && gigante === 1, esOm = meta.build.heroe === 'om' && gigante === 1;   // Argus / Eliza / Om (Seba 25 y 26-11)
    const esKar = meta.build.heroe === 'nigromante' && gigante === 1;   // Karilthal (Seba 05-12): modelo nuevo, viejo invocador mitad cadáver
    const esKz = meta.build.heroe === 'kazaro' && gigante === 1;   // Kazaro (Seba 28-11): modelo grande, hermano de Hazak
    const esHazak = meta.build.heroe === 'hazak' && gigante === 1, esPippin = meta.build.heroe === 'pippin' && gigante === 1;   // Hazak / Pippin (Seba 27-11)
    const esAzka = meta.build.heroe === 'azka' && gigante === 1;   // Azka (Seba 28-11)
    const esTak = meta.build.heroe === 'takichi' && gigante === 1 && takNinja;
    const esLire = meta.build.heroe === 'lire' && gigante === 1 && aBase('lire');   // Lire (Seba 09-12): rework visual, modelo grande   // Takichi (Seba 09-12): rework visual inspirado en Azka
    const esJuice = meta.build.heroe === 'juice' && gigante === 1, esZeek = meta.build.heroe === 'zeek' && gigante === 1;   // Juice (Seba 29-11) / Zeek (Seba 01-12)
    const esNymora = meta.build.heroe === 'nymora' && gigante === 1;   // Nymora (Seba 01-12)
    const esMiller = meta.build.heroe === 'miller' && gigante === 1, esTon = meta.build.heroe === 'ton' && gigante === 1;   // Miller y Ton (Seba 02-12)
    const esArkion = meta.build.heroe === 'arkion' && gigante === 1;   // Arkion (Seba 03-12)
    const esIkik = meta.build.heroe === 'ikik' && gigante === 1;   // Ikik (Seba 03-12)
    const esKaio = meta.build.heroe === 'kaio' && gigante === 1, esBip = meta.build.heroe === 'bipper' && gigante === 1; const esBit = meta.build.heroe === 'biteroi' && gigante === 1;   // Biteroi (Seba 24-11, V10.4): rediseño grande 20×24   // Kaio / Bipper (Seba 23-11)
    const esReuk = meta.build.heroe === 'reuk' && gigante === 1;   // Reuk (Seba 04-12)
    const esHamsa = meta.build.heroe === 'hamsa' && gigante === 1;   // Hamsa (Seba 05-12)
    const esMaya = meta.build.heroe === 'maya' && gigante === 1;   // Maya (Seba 10-12)
    const esRonin = meta.build.heroe === 'ronin' && gigante === 1;   // Ronin (Seba 06-12)
    const esHenrik = meta.build.heroe === 'henrik' && gigante === 1;
    const esBuki = meta.build.heroe === 'buki' && gigante === 1;
    const esAnya = meta.build.heroe === 'anya' && gigante === 1;   
    const esClare = meta.build.heroe === 'clare' && gigante === 1;
    const esParts = meta.build.heroe === 'parts' && gigante === 1;   // Parts (Seba 20-12)
    const esMop = meta.build.heroe === 'mop' && gigante === 1 && !!this.dibujaMop;   // Mop (Seba 16-12)   // Clare (Seba 14-12)   // Anya (Seba 14-12)   // Buki (Seba 13-12)   // Henrik (Seba 13-12, r2): dibujo grande
    const esAracnida = meta.build.heroe === 'aracnida' && gigante === 1;   // Aracnida (rework visual, Seba 12-12)
    const esClas = !!CLASICOS[meta.build.heroe] && !meta.muneco && (gigante === 1 || !!(p.f2 & 8192));   // Seba (22-12): los clásicos con modelo grande
    const esT2 = !!T2[meta.build.heroe] && !meta.muneco;   // Seba (22-12): Kiro, Tenebris, Trelgon y Rasho con cuerpo nuevo
    const altReuk = esReuk && (p.rk & 64) ? Math.round((1 - (1 - (p.rkk || 0)) ** 2) * 70) : 0;   // Reuk (Seba r2/r5): sube muy alto, apunta arriba y cae 0,15 s después de la onda
    const sx = Math.round(cx - 11 * gigante), sy = Math.round(cy + 8 - 24 * gigante) + bob - (enAire ? 16 : 0) - alturaSalto - altIkik - altReuk - (esT2 ? T2[meta.build.heroe].alto + (p.flags & 134217728 ? 9 : 0) : esClas ? CLASICOS[meta.build.heroe].alto + (p.f2 & 8192 ? 11 : 0) : esLegios ? 14 : esGol ? 13 : esBam ? 0 : esSmok ? 6 : esRin ? (aBase('rin') ? 0 : 3) : esZin ? 5 : esXer ? 7 : esAnn ? 1 : esOm ? 34 : esParts ? 14 : esTon ? 6 : esArkion ? 12 : esIkik ? 3 : esReuk ? 3 : esHamsa ? 3 : esNymora || esMiller ? 3 : esZeek ? 1 : esAzka || esTak || esLire || esMaya ? 1 : esRonin ? 7 : esHenrik ? 7 : esBuki ? 4 : esAnya ? 6 : esClare ? 6 : esMop ? 6 : esAracnida ? 5 : esHazak ? 3 : esKz ? 3 : esKar ? 5 : esPippin ? 1 : esEliza ? 3 : esArgus ? ((p.ar & 2) ? -6 : 3) : esKaio ? (aBase('kaio') ? 1 : 5) : esBip ? (aBase('bipper') ? ((p.bp & 1) ? -8 : 11) : (p.bp & 1) ? -2 : 23) : 0);
    if (enAire) {
      g.globalAlpha = 0.35; this.discDither(cx, cy + 6, 7, PALETA.tinta, 2, 0); g.globalAlpha = this.alphaPj || 1;
      const t = Math.floor(this.time * 20);
      for (let i = 0; i < 4; i++) {
        const fx = cx - 4 + i * 3, fh = 4 + ((t + i * 3) % 5);
        g.fillStyle = PALETA.tinta; g.fillRect(fx - 1, sy + (esClas ? 22 + CLASICOS[meta.build.heroe].alto : 22), 3, fh + 1);
        g.fillStyle = i % 2 ? PALETA.antorcha : PALETA.oro2; g.fillRect(fx, sy + (esClas ? 22 + CLASICOS[meta.build.heroe].alto : 22), 1, fh);
      }
    }
    // Zonas de Trelgon bajo los pies (avisos claros para los rivales)
    if (p.flags & 536870912) {   // Mazazos activos: anillo de piedra que late
      const r = Math.round(110 * ESC), on = Math.floor(this.time * 4) % 2;
      this.ring(cx, cy, r, PALETA.tinta, 1, 3);
      this.ring(cx, cy, r, on ? PALETA.pergamino2 : PALETA.piedra3, 1, 1);
    }
    if (flota) this.nubeRasho(cx, sy + 24, true);
    // Shai (Seba 30-10): solo el jugador que la controla ve siempre el alcance del Salto del juicio (zona morada; más tenue en recarga)
    if (isMe && meta.build.heroe === 'shai') {
      const r = Math.round(HABILIDADES.saltoJuicio.alcance * ESC), lista = !(p.cd[1] > 0);
      g.globalAlpha = lista ? 0.35 : 0.15; this.discDither(cx, cy, r, PALETA.magia, 4, Math.floor(this.time * 3)); g.globalAlpha = lista ? 0.8 : 0.35;
      this.ring(cx, cy, r, PALETA.magia, 1, 1);
      g.globalAlpha = this.alphaPj || 1;
    }
    // Vatrius: punto de regreso de la Estocada (solo lo ve él) y círculo de sangre bajo la Danza
    if (isMe && (p.f3 & 262144) && p.vx) {
      const rx = this.gx(p.vx), ry = this.gy(p.vy), k = Math.floor(this.time * 6) % 2;
      this.ring(rx, ry, 9, PALETA.tinta, 0.9, 3); this.ring(rx, ry, 9, k ? PALETA.carmesi2 : PALETA.carmesi1, 0.9, 1);
      this.gota(rx, ry - 2, 0.9);
      g.globalAlpha = 0.35; this.linea(cx, cy, rx, ry, PALETA.carmesi1, 0, 0, 1); g.globalAlpha = this.alphaPj || 1;
    }
    if (p.f3 & 2097152) { g.globalAlpha = 0.5; this.discDither(cx, cy + 2, 18, PALETA.carmesi0, 2, Math.floor(this.time * 10)); g.globalAlpha = 1; this.ring(cx, cy + 2, 18, PALETA.carmesi2, 1, 1); g.globalAlpha = this.alphaPj || 1; }
    // Lei: Ojo del vendaval — el radio de lentitud (lo ven todos) con viento que gira, y el torbellino bajo sus pies
    if (p.f3 & 67108864) {
      const r = Math.round(HABILIDADES.ojoVendaval.radio * ESC), T = this.time, canal = p.lq >= 10;
      if (!canal) {
        g.globalAlpha = 0.22; this.discDither(cx, cy, r, PALETA.acero0, 3, Math.floor(T * 6)); g.globalAlpha = 0.85;
        this.ring(cx, cy, r, PALETA.acero2, 1, 1); g.globalAlpha = 1;
        for (let i = 0; i < 10; i++) { const a = T * 2.2 + i * TAU / 10, d = r * (0.45 + 0.5 * ((i * 37) % 10) / 10); this.arc(cx, cy, Math.round(d), a, a + 0.35, i % 3 ? PALETA.acero1 : PALETA.pergamino2, 1); }
      }
      g.globalAlpha = 0.45; this.discDither(cx, cy + 6, 8, PALETA.tinta, 2, 0); g.globalAlpha = 1;
      const alto = canal ? 6 : 16;
      for (let j = 0; j < 5; j++) {   // torbellino: elipses que giran y se abren hacia arriba
        const yy = cy + 6 - Math.round(j * alto / 4), rx = 4 + j * (canal ? 1 : 2), a = T * 9 + j;
        this.arc(cx, yy, rx, a, a + 3.6, j % 2 ? PALETA.acero2 : PALETA.acero1, 1);
      }
      g.globalAlpha = this.alphaPj || 1;
    }
    // Fatum (Seba 10-11, V5.7): ya no se dibuja el alcance verde del Chaos (pesaba mucho y el ulti se lanza de una)
    // Shai (Seba 30-10): mientras lanza el Secreto Templario, todos ven el alcance de las dagas (círculo rojizo en el suelo; Seba: sin el alcance del Salto)
    if (p.f2 & 64) {
      // Seba (30-10): rework — círculo del alcance de las cuchillas alrededor de Shai (la sigue)
      const r = Math.round(HABILIDADES.secretoTemplario.alcance * ESC), on = Math.floor(this.time * 8) % 2;
      g.globalAlpha = 0.3; this.discDither(cx, cy, r, PALETA.carmesi0, 3, Math.floor(this.time * 6)); g.globalAlpha = 1;
      this.ring(cx, cy, r, PALETA.tinta, 1, 4);
      this.ring(cx, cy, r, on ? PALETA.carmesi2 : PALETA.carmesi1, 1, 2);
      g.globalAlpha = this.alphaPj || 1;
    }
    // Gaia: brillo bajo el vestido (flota) y chispas color magia
    if (esGaia && gigante === 1) {
      g.globalAlpha = 0.5; this.discDither(cx, cy + 6, 6, PALETA.magia, 3, Math.floor(this.time * 6)); g.globalAlpha = this.alphaPj || 1;
      const t = Math.floor(this.time * 8);
      for (let i = 0; i < 2; i++) { const x = cx - 6 + ((i * 9 + t * 3) % 13), y = sy + 26 - ((t + i * 4) % 9); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i ? PALETA.magia : PALETA.pergamino2; g.fillRect(x, y, 1, 1); }
    }
    // Gaia canalizando la Lluvia de estrellas: círculo mágico dorado que gira bajo sus pies y chispas que suben
    if (p.f2 & 32) {
      const on = Math.floor(this.time * 8) % 2;
      this.ring(cx, cy + 4, 15, PALETA.tinta, 1, 4);
      this.ring(cx, cy + 4, 15, on ? PALETA.oro2 : PALETA.magia, 1, 2);
      for (let i = 0; i < 5; i++) { const a = this.time * 5 + i * (TAU / 5); g.fillStyle = PALETA.tinta; g.fillRect(Math.round(cx + Math.cos(a) * 15) - 1, Math.round(cy + 4 + Math.sin(a) * 8) - 1, 4, 4); g.fillStyle = PALETA.oro2; g.fillRect(Math.round(cx + Math.cos(a) * 15), Math.round(cy + 4 + Math.sin(a) * 8), 2, 2); }
      const t = Math.floor(this.time * 14);
      for (let i = 0; i < 4; i++) { const x = cx - 8 + ((i * 5 + t) % 17), y = sy + 10 - ((t * 2 + i * 6) % 24); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(x, y, 1, 1); }
    }
    // Gaia canalizando el Paso celestial: portal color magia que se abre bajo sus pies
    if (p.f2 & 2) {
      const k = Math.floor(this.time * 12) % 3;
      this.ring(cx, cy + 4, 12 + k, PALETA.tinta, 1, 4);
      this.ring(cx, cy + 4, 12 + k, PALETA.magia, 1, 2);
      this.ring(cx, cy + 4, 7, PALETA.carmesi2, 1, 1);
      for (let i = 0; i < 6; i++) { const a = -this.time * 8 + i * (TAU / 6); g.fillStyle = PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(a) * (10 + k)), Math.round(cy + 4 + Math.sin(a) * (6 + k)), 1, 1); }
    }
    // Vario: con el polvo de estrellas activo, estrellas que lo rodean; canalizando el armario, círculo mágico
    if (meta.build.heroe === 'aethar') this.runasAethar(cx, cy, true);
    if (meta.build.heroe === 'fatum') this.almasFatum(cx, cy, true);
    if (p.f3 & 4096) {   // Fatum canalizando el Pozo Maldito: llamas verdes a sus pies
      this.ring(cx, cy + 4, 12, PALETA.tinta, 1, 3); this.ring(cx, cy + 4, 12, Math.floor(this.time * 8) % 2 ? PALETA.espectro2 : PALETA.espectro1, 1, 1);
      this.llama(cx - 6, cy + 6, 0.6, 'espectro', 1); this.llama(cx + 6, cy + 6, 0.6, 'espectro', 4);
    }
    if (p.f3 & 8192) {   // Fatum canalizando el Chaos: columna de fuego verde con calaveras
      g.globalAlpha = 0.55; this.discDither(cx, cy + 2, 16, PALETA.espectro0, 2, Math.floor(this.time * 8)); g.globalAlpha = 1;
      for (let i = 0; i < 5; i++) this.llama(cx - 12 + i * 6, cy + 6, 0.8 + (i % 2) * 0.3, 'espectro', i * 2.1);
      for (let i = 0; i < 2; i++) { const ph = (this.time * 0.9 + i / 2) % 1; g.globalAlpha = 1 - ph; this.calaveraVerde(cx + (i ? 9 : -9), cy - 8 - Math.round(ph * 20), 1); } g.globalAlpha = 1;
    }
    if (p.f3 & 64) {   // levantado por el Impacto Rúnico: columna rúnica azul bajo los pies
      this.ring(cx, cy + 4, 12, PALETA.tinta, 1, 3); this.ring(cx, cy + 4, 12, PALETA.acero2, 1, 1);
      for (let i = 0; i < 5; i++) { const ph = (this.time * 1.8 + i / 5) % 1; g.fillStyle = PALETA.acero2; g.fillRect(cx - 8 + i * 4, cy + 4 - Math.round(ph * 22), 1, 3); }
    }
    if (p.f3 & 1024) { const k = Math.floor(this.time * 10) % 2; this.ring(cx, cy + 4, 11, PALETA.acero1, 1, 1); if (k) this.rombo(cx, cy - 22, 1); }   // Æthar canalizando el sello
    if (p.f3 & 2) {   // Vario: escudo leve del polvo (25% menos de daño): burbuja magenta tenue que late
      const rr = 15 + Math.round(Math.sin(this.time * 5) * 1), yy = cy - 6;
      g.globalAlpha = 0.35; this.discDither(cx, yy, rr, PALETA.magenta1, 4, Math.floor(this.time * 6)); g.globalAlpha = 1;
      this.ring(cx, yy, rr, PALETA.tinta, 0.9, 2);
      this.ring(cx, yy, rr, Math.floor(this.time * 6) % 2 ? PALETA.magenta2 : PALETA.pergamino2, 0.8, 1);
      g.fillStyle = PALETA.pergamino2; g.fillRect(cx - rr + 4, yy - rr + 5, 2, 1); g.fillRect(cx - rr + 3, yy - rr + 6, 1, 2);   // brillo del escudo
    }
    if (p.f3 & 2) for (let i = 0; i < 4; i++) { const a = this.time * 4 + i * (TAU / 4); this.estrella(Math.round(cx + Math.cos(a) * 12), Math.round(cy - 4 + Math.sin(a) * 6), i % 2 ? 1 : 2); }
    if (meta.build.heroe === 'aethar') this.runasAethar(cx, cy, false);
    if (meta.build.heroe === 'fatum') this.almasFatum(cx, cy, false);
    if (meta.build.heroe === 'vatrius' && gigante === 1) {
      const T = this.time;
      if (p.f3 & 524288) for (let i = 0; i < 5; i++) { const ph = (T * 0.9 + i / 5) % 1, x = cx - 8 + ((i * 7) % 17); g.globalAlpha = (1 - ph) * 0.8; this.gota(x, sy + 22 - Math.round(ph * 22), 1 - ph); }   // Sed de sangre: gotas que suben
      if (p.f3 & 1048576) { const hx = cx + (izq ? -14 : 14), hy = sy + 14; g.globalAlpha = 0.5 + 0.5 * Math.sin(T * 10); this.discDither(hx, hy, 4, PALETA.carmesi2, 2, Math.floor(T * 8)); g.globalAlpha = 1; for (let i = 0; i < 2; i++) { const a = T * 4 + i * Math.PI; this.gota(Math.round(hx + Math.cos(a) * 7), Math.round(hy + Math.sin(a) * 3), 1); } }   // golpe de sangre listo: la rapiera brilla
      if (p.f3 & 2097152) { for (let i = 0; i < 6; i++) this.llama(cx - 15 + i * 6, cy + 6, 0.7 + (i % 2) * 0.3, 'rojo', i * 1.7); }   // Danza carmesí: llamas de sangre a sus pies
    }
    if (p.f3 & 65536) {   // Jürgen: Mecha corta — dinamita al cinturón y la mecha que se quema alrededor del escudo
      const k = p.mc, rr = 15, a0 = -Math.PI / 2 + TAU * k, a1 = -Math.PI / 2 + TAU;
      this.ring(cx, cy - 4, rr, PALETA.oro1, 0.35, 1);
      this.arc(cx, cy - 4, rr, a0, a1, PALETA.tinta, 3); this.arc(cx, cy - 4, rr, a0, a1, PALETA.madera2, 1);
      const sx = Math.round(cx + Math.cos(a0) * rr), sy2 = Math.round(cy - 4 + Math.sin(a0) * rr), T = Math.floor(this.time * 20);
      g.fillStyle = PALETA.pergamino2; g.fillRect(sx - 1, sy2 - 1, 3, 3);
      for (let i = 0; i < 4; i++) { g.fillStyle = (T + i) % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(sx + ((T * 3 + i * 5) % 7) - 3, sy2 + ((T * 5 + i * 3) % 7) - 3, 1, 1); }
      this.dinamita(cx + (izq ? 7 : -7), cy + 1);
      if (k > 0.75 && Math.floor(this.time * 12) % 2) this.ring(cx, cy - 4, rr + 2, PALETA.carmesi2, 1, 1);   // por estallar
    }
    if (p.f3 & 131072) { const T = this.time; for (let i = 0; i < 3; i++) { const a = T * 2 + i * TAU / 3; g.fillStyle = PALETA.oro2; g.fillRect(Math.round(cx + Math.cos(a) * 11), Math.round(cy + 3 + Math.sin(a) * 4), 1, 1); } }   // en la luz de la lámpara
    if (meta.build.heroe === 'fatum' && gigante === 1 && !(p.f3 & 8192)) {   // Seba (05-11): fuego verde leve en el modelo base — llamita en la mano y chispas que suben de la túnica
      const [hx, hy] = T2.fatum ? this.manoT2('fatum', this.poseT2(p, 'fatum', this.swing.get(p.id)), cx, cy, sy, izq, p) : [cx + (izq ? -8 : 8), sy + 15];
      this.llama(hx, hy, 0.32 + 0.05 * Math.sin(this.time * 7), 'espectro', 5);
      for (let i = 0; i < 3; i++) { const ph = (this.time * 0.8 + i / 3) % 1, x = cx - 5 + ((i * 5 + Math.floor(this.time * 3 + i)) % 11); g.globalAlpha = (1 - ph) * 0.9; g.fillStyle = ph < 0.4 ? PALETA.espectro2 : PALETA.espectro1; g.fillRect(x, sy + 24 - Math.round(ph * 16), 1, ph < 0.3 ? 2 : 1); }
      g.globalAlpha = this.alphaPj || 1;
    }
    if (p.f3 & 32) { const k = Math.floor(this.time * 8) % 2; this.ring(cx, cy + 4, 13, PALETA.tinta, 1, 3); this.ring(cx, cy + 4, 13, k ? PALETA.magenta2 : PALETA.oro2, 1, 1); for (let i = 0; i < 6; i++) { const a = -this.time * 3 + i * (TAU / 6); this.estrella(Math.round(cx + Math.cos(a) * 13), Math.round(cy + 4 + Math.sin(a) * 7), 1); } }
    // Ash: pelo en llamas (siempre), canalizando la patada, saltando, puños encendidos y medalla del fénix (ulti)
    if (meta.build.heroe === 'ash' && gigante === 1) {
      const T = Math.floor(this.time * 10);
      for (let i = 0; i < 4; i++) { const x = cx - 3 + i * 2 + (izq ? 1 : 0), h = 1 + ((T + i * 3) % 3); g.fillStyle = (T + i) % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(x, sy + 1 - h, 1, h); }
    }
    if ((p.f2 & 134217728) && this.esAliado(p.id)) {   // Seba (11-11, V6.1): solo Ash y aliados ven el alcance y la apuntada — cargando la patada: el círculo crece hasta el alcance del salto y se queda ahí
      const H = HABILIDADES.patadaFenix, rr = Math.round((H.min + (H.max - H.min) * (p.cp || 0)) * ESC), lleno = (p.cp || 0) >= 1;
      this.ring(cx, cy + 4, rr, PALETA.tinta, 1, 3); this.ring(cx, cy + 4, rr, lleno && Math.floor(this.time * 8) % 2 ? PALETA.oro2 : PALETA.antorcha, 1, 1);
      for (let i = 0; i < 10; i++) { const a = this.time * 1.5 + i * (TAU / 10); g.fillStyle = i % 2 ? PALETA.carmesi2 : PALETA.oro2; g.fillRect(Math.round(cx + Math.cos(a) * rr), Math.round(cy + 4 + Math.sin(a) * rr) - 1, 1, 2); }
      // marca de caída: flecha de fuego hacia donde va a saltar (se apunta con el joystick)
      const ca = Math.cos(p.f), sa = Math.sin(p.f), lx = Math.round(cx + ca * rr), ly = Math.round(cy + 4 + sa * rr);
      for (let d = 10; d < rr - 6; d += 6) { const x = Math.round(cx + ca * d), y = Math.round(cy + 4 + sa * d); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = PALETA.antorcha; g.fillRect(x, y, 1, 1); }
      this.ring(lx, ly, 6, PALETA.tinta, 1, 3); this.ring(lx, ly, 6, lleno ? PALETA.oro2 : PALETA.carmesi2, 1, 1); g.fillStyle = PALETA.oro2; g.fillRect(lx - 1, ly - 1, 3, 3);
    }
    if (p.f2 & 268435456) {   // en el aire: estela
      for (let i = 0; i < 6; i++) { const x = cx + Math.round((hash(i, 2, Math.floor(this.time * 20)) - 0.5) * 14), y = cy - 2 + Math.round(hash(i, 5, 9) * 10); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(x, y, 1, 1); }
    }
    // Tenebris: Pozo de la maldad bajo los pies (se dibuja con el héroe para que lo siga)
    // Tenebris canalizando la Siega o el Pozo: niebla negra que gira y almas verdes que suben
    if (p.f2 & 3072) {
      const pozo = p.f2 & 2048, k = Math.floor(this.time * 10) % 2;
      this.ring(cx, cy + 4, 14, PALETA.tinta, 1, 4);
      this.ring(cx, cy + 4, 14, k ? PALETA.bosque2 : PALETA.bosque1, 1, 1);
      for (let i = 0; i < (pozo ? 7 : 4); i++) {
        const a = this.time * (pozo ? -5 : 7) + i * (TAU / (pozo ? 7 : 4)), ph = (this.time * 1.6 + i * 0.37) % 1;
        const x = Math.round(cx + Math.cos(a) * 12), y = Math.round(cy + 4 + Math.sin(a) * 6 - ph * 16);
        g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 4);
        g.fillStyle = ph < 0.5 ? PALETA.bosque2 : PALETA.acero2; g.fillRect(x, y, 1, 2);
      }
    }
    // Tek'Tal canalizando el Grillete: magma que late en el pecho y anillo naranjo
    if (p.f2 & 1) {
      const on = Math.floor(this.time * 10) % 2;
      this.ring(cx, cy + 4, 14, PALETA.tinta, 1, 4);
      this.ring(cx, cy + 4, 14, on ? PALETA.antorcha : PALETA.oro2, 1, 2);
      this.llamasAzules(cx, cy - 2, 3, 12, 'magma');
    }
    if (flota && (p.flags & 32768) && (p.flags & 1)) {   // Rasho con carga eléctrica: chispas doradas bajo la nube
      const t = Math.floor(this.time * 18);
      for (let i = 0; i < 4; i++) { const x = cx - 9 + ((i * 6 + t * 2) % 19), y = sy + 24 + ((t + i) % 3); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(x, y, 1, 1); }
    }

    // arma
    const key = (p.f2 & 8192) ? 'puno' : meta.build.heroe === 'trelgon' && esT2 ? (this.ultiTrelgon(p).tam > 1 ? 'mazoTrollG' : 'mazoTroll') : armaSprite(meta.build);   // Driiar Nephilim: pelea a puños
    const sw = this.swing.get(p.id);
    let ang = p.f, verArma = key !== 'puno';
    let estoque = 0;   // Shai: la daga se clava hacia adelante en vez de barrer
    if (sw && sw.t > 0) {
      const t = 1 - Math.max(0, sw.t) / (sw.T || 0.18);
      ang = sw.a + (key === 'puno' || meta.build.heroe === 'shai' ? 0 : (izq ? 1 : -1) * lerp(-1.1, 1.1, t));
      if (meta.build.heroe === 'tenebris' || (meta.build.heroe === 'driiar' && !(p.f2 & 8192))) {
        // Guadaña: se echa atrás (anticipación) y barre de golpe toda la media luna; al final queda adelante
        const e = t < 0.22 ? -0.25 * (t / 0.22) : -0.25 + 1.25 * (1 - Math.pow(1 - (t - 0.22) / 0.78, 3));
        ang = sw.a - 1.7 + 3.4 * Math.max(0, e) - 0.6 * Math.max(0, -e) * 4;
        estoque = t < 0.22 ? -2 : Math.round(Math.sin(Math.PI * Math.min(1, (t - 0.22) / 0.78)) * 5);
      }
      if (meta.build.heroe === 'shai') estoque = Math.round(Math.sin(Math.PI * Math.min(1, t * 1.3)) * 9);
      if (p.f2 & 8192 || meta.build.heroe === 'ash') estoque = Math.round(Math.sin(Math.PI * Math.min(1, t * 1.4)) * 8);   // Nephilim: el puño sale disparado
      verArma = true;
    }
    if (p.flags & 128) { ang = this.time * 18; verArma = true; } // Decimar: gira
    if (p.f2 & 32) { ang = -this.time * 14; verArma = true; }
    // Driiar: Embate — vueltas en el aire con la halabarda; el 3ro es un martillazo de arriba hacia abajo
    if (p.f2 & 16384) { ang = this.time * 26; verArma = true; }
    if (p.f2 & 32768) { const k = (this.time * 4) % 1; ang = p.f - (izq ? -1 : 1) * (1.6 - 2.2 * Math.min(1, k * 1.6)); verArma = true; }   // Gaia canalizando la Lluvia de estrellas: gira el brazo con su varita
    const esKazaro = meta.build.heroe === 'kazaro';
    if (esClas || esLegios || esGol || esBam || esSmok || esRin || esZin || esXer || esAnn || esKaio || esBip || esBit || esArgus || esEliza || esOm || esHazak || esPippin || esAzka || esTak || esLire || esJuice || esZeek || esNymora || esMiller || esTon || esArkion || esIkik || esReuk || esHamsa || esKar || esMaya || esRonin || esAracnida || esHenrik || esBuki || esAnya || esClare || esMop || esParts) verArma = false;   // Legios y Golagore: el arma se dibuja aparte   // Legios: la lanza se dibuja aparte, en la mano del jinete
    if (esKazaro && this.lanzasFuera && this.lanzasFuera.has(p.id)) verArma = false;      // la lanza está lanzada
    let hx = esKz ? cx + (izq ? -6 : 6) : esClas ? cx + (izq ? -9 : 9) : sx + Math.round((izq ? 21 - (MANO.x + 1) : MANO.x + 1) * gigante), hy = esKz ? cy + 3 - alturaSalto : esClas ? cy - 4 : sy + Math.round((MANO.y + 1) * gigante);   // Kazaro: la lanza en la mano del modelo grande
    const poseT2 = esT2 ? this.poseT2(p, meta.build.heroe, sw) : null; if (esT2) [hx, hy] = this.manoT2(meta.build.heroe, poseT2, cx, cy, sy, izq, p);
    const arma = verArma && !meta.muneco ? armaRotada(key, idxAng(ang)) : null;
    const detras = Math.sin(ang) < -0.4;
    // Montado: el caballo va debajo y el jinete sube 7 píxeles
    const montado = 0;   // (el bit 1024 ahora es «Fuego azul»)
    if (montado) {
      const cab = otro('caballo', Math.floor(this.time * 12) % 2, izq, meta.colorIdx);
      g.drawImage(cab, cx - (cab.width >> 1), cy - 13);
    }
    const sube = montado ? 11 : (p.f3 & 67108864) ? (p.lq >= 10 ? 4 : Math.round(12 + Math.sin(this.time * 4) * 2)) : (p.f3 & 134217728) ? Math.round(2 + Math.sin(this.time * 5)) : (p.f3 & 64) ? Math.round(6 + Math.sin(this.time * 6) * 2) : (p.f2 & 268435456) ? 9 : (p.f2 & 8192) ? Math.round(2 + Math.sin(this.time * 7) * 2) : (p.f2 & 16384) ? Math.round(Math.abs(Math.sin(this.time * 9)) * 7) : 0;
    const atras = montado ? (izq ? 6 : -6) : 0; // el jinete va sobre el lomo, no tapa la cabeza del caballo
    const ex = Math.round(Math.cos(ang) * estoque), ey = Math.round(Math.sin(ang) * estoque);
    const ac = arma ? arma.width >> 1 : 14;
    const dibArma = () => gigante === 1 || esT2 ? g.drawImage(arma, hx - ac + atras + ex, hy - ac - sube + ey)
      : g.drawImage(arma, Math.round(hx - ac * gigante + ex), Math.round(hy - ac * gigante - sube + ey), Math.round(arma.width * gigante), Math.round(arma.height * gigante));
    // Takichi: el segundo sable en la otra mano, con el mismo ángulo (se mueven juntos)
    const dosArmas = arma && HEROES[meta.build.heroe]?.dosArmas;
    const sable2 = () => g.drawImage(arma, hx - (izq ? -3 : 3) - 14, hy + 4 - 14 - sube);   // segundo sable, paralelo y un poco más abajo
    if (p.f2 & 8192) { this.auraNephilim(cx, cy); this.alasNephilim(cx, cy - 16 - sube, 1.7, moviendo); }   // Nephilim: alas grandes detrás
    if (arma && detras) { dibArma(); if (dosArmas) sable2(); }
    if (meta.muneco) g.drawImage(this.spriteMuneco(), sx - 1, sy - 2);   // Arena de entrenamiento: muñeco de paja
    if (meta.build.heroe === 'kiro' && gigante === 1) {
      // Kiro: la cinta roja de la cabeza (coleta) y la tela roja de la faja ondean detrás, hacia el lado contrario al que mira;
      // con el tajo o la tormenta se estiran más (las dibuja antes del cuerpo: quedan detrás)
      const T = this.time, atr = izq ? 1 : -1, rapido = 0.25, largo = 12;   // Seba (13-11): más estáticas (no cambian al moverse, como Legios)
      const cinta = (x0, y0, L, ancho, fase) => {
        const pts = [];
        for (let i = 0; i <= L; i += 2) { const k = i / L; pts.push([x0 + atr * i, y0 + Math.round(Math.sin(T * 3 + fase - i * 0.35) * k * 1.2) + Math.round(k * 2)]); }
        for (const [x, y] of pts) { g.fillStyle = PALETA.tinta; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, ancho + 2); }
        pts.forEach(([x, y], i) => { g.fillStyle = i % 3 === 0 ? CHAR.e : CHAR.R; g.fillRect(Math.round(x), Math.round(y), 2, ancho); if (i % 2) { g.fillStyle = CHAR.r; g.fillRect(Math.round(x), Math.round(y) + ancho - 1, 2, 1); } });
      };
      cinta(cx + atr * 5, sy - sube + 6, largo, 2, 0);            // coleta / cinta de la cabeza
      cinta(cx + atr * 5, sy - sube + 17, Math.round(largo * 0.8), 3, 1.7);   // tela roja de la faja
    }
    if (esClas) this.dibujaClasico(p, meta.build.heroe, cx, cy, izq, moviendo, sw, sube + (enAire ? 16 : 0), ang, !!(p.f2 & (16384 | 32768)));
    else if (esLegios) {
      // galope: alterna los cuadros 1 y 2 y el conjunto sube y baja un píxel
      const fr = moviendo ? 1 + (Math.floor(this.time * 10) % 2) : 0, bob2 = 0;   // Seba (12-11): sin rebote (el modelo tiritaba)
      const lg = legiosGrande(fr)[izq ? 'izq' : 'der'], lx = cx - 19, ly = cy + 8 - 38 - sube + bob2;
      this.cuerpoT4(p, 'legios', () => lg, fr, lx, ly, izq, sw);
      // mano del jinete en el lienzo (26,13 mirando a la derecha) + 1 por el contorno
      const mx = lx + 1 + (izq ? 35 - 26 : 26), my = ly + 1 + 13;
      // Seba (12-11): la lanza queda estática, al frente y un poco alzada; solo se mueve en la estocada (eso se mantiene)
      let la = izq ? Math.PI + 0.32 : -0.32, ext = 0, golpe = 0;
      if (sw && sw.t > 0) {   // estocada: echa la lanza atrás y la clava hacia adelante con estela dorada
        const k = 1 - Math.max(0, sw.t) / (sw.T || 0.18);
        la = sw.a; golpe = Math.sin(Math.PI * Math.min(1, k * 1.15));
        ext = k < 0.25 ? -5 * (k / 0.25) : -5 + 21 * Math.min(1, (k - 0.25) / 0.35);
        if (k > 0.75) ext *= 1 - (k - 0.75) / 0.25 * 0.8;
      }
      this.lanzaLegios(mx, my, la, ext, golpe, p.lc && (p.lc - 1) / 10 >= 3);
    }
    else if (esGol) this.dibujaGolagore(p, cx, cy, izq, moviendo, sw, sube);
    else if (esBam) this.dibujaBambaa(p, cx, cy, izq, moviendo, sube);   // Seba (13-11, V8.4–8.6): Bambaa más chica sin perder la cara
    else if (esRin) this.dibujaRin(p, cx, cy, izq, moviendo, sw, sube);
    else if (esZin) this.dibujaZinro(p, cx, cy, izq, moviendo, sw, sube);
    else if (esXer) this.dibujaXerxius(p, cx, cy, izq, moviendo, sw, sube);
    else if (esBit) this.dibujaBiteroi(p, cx, cy, izq, moviendo, sw, sube);
    else if (esAnn) this.dibujaAnn(p, cx, cy, izq, moviendo, sw, sube);   // Seba (24-11, V10.3): 15% más chica
    else if (esOm) this.dibujaOm(p, cx, cy, izq, moviendo, sw, sube);
    else if (esEliza) this.dibujaEliza(p, cx, cy, izq, moviendo, sw, sube);
    else if (esHazak) this.dibujaHazak(p, cx, cy, izq, moviendo, sw, sube);
    else if (esKz) this.dibujaKazaro(p, cx, cy, izq, moviendo, sube + alturaSalto);
    else if (esKar) this.dibujaKarilthal(p, cx, cy, izq, moviendo, sw, sube);
    else if (esPippin) this.dibujaPippin(p, cx, cy, izq, moviendo, sw, sube);
    else if (esAzka) this.dibujaAzka(p, cx, cy, izq, moviendo, sw, sube);
    else if (esTak) this.dibujaTakichi(p, cx, cy, izq, moviendo, sw, sube);
    else if (esLire) this.dibujaLire(p, cx, cy, izq, moviendo, sube);
    else if (esJuice) this.dibujaJuice(p, cx, cy, izq, moviendo, sw, sube);
    else if (esZeek) this.dibujaZeek(p, cx, cy, izq, moviendo, sw, sube);
    else if (esNymora) this.dibujaNymora(p, cx, cy, izq, moviendo, sw, sube);
    else if (esMiller) this.dibujaMiller(p, cx, cy, izq, moviendo, sw, sube);
    else if (esTon) this.dibujaTon(p, cx, cy, izq, moviendo, sw, sube);
    else if (esArkion) this.dibujaArkion(p, cx, cy, izq, moviendo, sw, sube);
    else if (esIkik) this.dibujaIkik(p, cx, cy, izq, moviendo, sw, sube);
    else if (esHamsa) this.dibujaHamsa(p, cx, cy, izq, moviendo, sw, sube);
    else if (esMaya) this.dibujaMaya(p, cx, cy, izq, moviendo, sw, sube);
    else if (esRonin) this.dibujaRonin(p, cx, cy, izq, moviendo, sw, sube);
    else if (esAracnida) this.dibujaAracnida(p, cx, cy, izq, moviendo, sw, sube);
    else if (esHenrik) this.dibujaHenrik(p, cx, cy, izq, moviendo, sw, sube);
    else if (esBuki) this.dibujaBuki(p, cx, cy, izq, moviendo, sw, sube);
    else if (esAnya) this.dibujaAnya(p, cx, cy, izq, moviendo, sw, sube);
    else if (esClare) this.dibujaClare(p, cx, cy, izq, moviendo, sw, sube);
    else if (esParts) this.dibujaParts(p, cx, cy, izq, moviendo, sw, sube);
    else if (esMop) this.dibujaMop(p, cx, cy, izq, moviendo, sw, sube);
    else if (esReuk) this.dibujaReuk(p, cx, cy, izq, moviendo, sw, sube + altReuk);
    else if (esArgus) this.dibujaArgus(p, cx, cy, izq, moviendo, sw, sube);
    else if (esKaio) this.dibujaKaio(p, cx, cy, izq, moviendo, sw, sube);
    else if (esBip) this.dibujaBipper(p, cx, cy, izq, moviendo, sw, sube);
    else if (esSmok) { if (p.sm & 1) { const al = this.esAliadoDe(p.id); this.dibujaHundido(p, cx, cy, al); if (!al) return; } else this.dibujaSmok(p, cx, cy, izq, moviendo, sube, 1, p.sm); }   // hundido: el enemigo solo ve el círculo (sin nombre ni barra)
    else if (esT2) this.dibujaT2(p, meta.build.heroe, poseT2, cx, cy, sy, izq, moviendo, sube);
    else if (gigante === 1) g.drawImage(spr, sx + atras, sy - sube);
    else g.drawImage(spr, sx, sy - sube, Math.round(spr.width * gigante), Math.round(spr.height * gigante));
    if (p.f2 & 134217728) { this.llama(cx - 4, cy + 7, 0.75, 'rojo', 1); this.llama(cx + 4, cy + 7, 0.75, 'rojo', 3); }   // Ash cargando la patada: pies en llamas
    if (p.f2 & 268435456) { this.llama(cx, cy + 6 - sube, 1, 'rojo', 2); this.llama(cx - 6, cy + 4 - sube, 0.7, 'magma', 4); this.llama(cx + 6, cy + 4 - sube, 0.7, 'magma', 6); }   // Ash volando: envuelto en fuego
    if (p.f2 & 33554432) {   // Ash: mientras duran los Puños del fénix, las dos manos arden (siempre, no solo al golpear)
      this.llama(hx + (izq ? -1 : 1) + ex, hy - sube + ey, 0.85, 'rojo', 5);
      const ox = sx + atras + (izq ? MANO.x + 1 : 21 - (MANO.x + 1)) - (izq ? -1 : 1);
      this.llama(ox, hy - sube, 0.75, 'rojo', 9);
    }
    if (meta.build.heroe === 'tenebris' && gigante === 1 && !esT2) {
      // ojos verdes que titilan dentro de la capucha (a veces se apagan, a veces brillan)
      const sem = (meta.colorIdx || 0) * 0.77, fase = (this.time * 1.3 + sem) % 3.2, on = fase > 0.12 && !(fase > 1.9 && fase < 1.98);
      const brillo = Math.floor(this.time * 7 + sem * 3) % 3 === 0;
      for (const ox of [8, 11]) {
        const x = sx + atras + 1 + (izq ? 20 - ox : ox), y = sy - sube + 1 + 9;
        g.fillStyle = on ? (brillo ? PALETA.pergamino2 : PALETA.bosque2) : PALETA.tinta; g.fillRect(x, y, 1, 1);
      }
    }
    if (arma && !detras) { dibArma(); if (dosArmas) sable2(); }
    if (p.f3 & 67108864) {   // Lei en el Ojo del vendaval: imbuida de energía azul — chispas celestes que suben y cintas de viento a su alrededor
      const T = this.time, yb = sy - sube;
      for (let i = 0; i < 7; i++) { const ph = (T * 1.4 + i / 7) % 1, x = cx - 9 + ((i * 7) % 19); g.globalAlpha = 1 - ph; g.fillStyle = i % 3 ? PALETA.acero2 : PALETA.pergamino2; g.fillRect(x, yb + 22 - Math.round(ph * 26), 1, 2); }
      g.globalAlpha = 1;
      for (let i = 0; i < 2; i++) { const a = T * 6 + i * Math.PI; this.arc(cx, yb + 12, 12, a, a + 1.4, PALETA.acero2, 1); this.arc(cx, yb + 12, 14, a + 0.2, a + 1, PALETA.acero1, 1); }
    }
    if (p.f3 & 1073741824) {   // Aldor canalizando el Eco de la montaña (Seba 09-11): aura verde de la tierra que crece, con motas que suben y runas a sus pies
      const T = this.time, pul = 0.5 + 0.5 * Math.sin(T * 10);
      g.globalAlpha = 0.25 + 0.15 * pul; this.discDither(cx, cy - 8, 15, PALETA.bosque1, 2, Math.floor(T * 10)); g.globalAlpha = 1;
      this.ring(cx, cy - 8, 15 + Math.round(pul * 2), PALETA.tinta, 1, 3); this.ring(cx, cy - 8, 15 + Math.round(pul * 2), PALETA.bosque2 || PALETA.bosque1, 1, 1);
      this.ring(cx, cy + 2, 11, PALETA.bosque0, 1, 1);
      for (let i = 0; i < 6; i++) { const b = T * 2 + i * TAU / 6; g.fillStyle = i % 2 ? PALETA.bosque1 : PALETA.oro1; g.fillRect(Math.round(cx + Math.cos(b) * 11), Math.round(cy + 2 + Math.sin(b) * 4), 2, 1); }   // runas
      for (let i = 0; i < 8; i++) { const ph = (T * 1.2 + i / 8) % 1, x = cx - 12 + ((i * 7) % 25); g.globalAlpha = 1 - ph; g.fillStyle = i % 3 ? PALETA.bosque1 : PALETA.pergamino2; g.fillRect(x, cy - Math.round(ph * 30), 1, 2); }
      g.globalAlpha = 1;
    }
    if ((p.f4 & 1) && meta.build.heroe === 'lire') {   // Lire ascendida: el pelo brilla con destellos dorados y un aura verde suave la rodea
      const T = this.time;
      g.globalAlpha = 0.18 + 0.08 * Math.sin(T * 6); this.discDither(cx, cy - 10, 14, PALETA.bosque2, 2, Math.floor(T * 8)); g.globalAlpha = 1;
      for (let i = 0; i < 5; i++) { const ph = (T * 1.6 + i / 5) % 1, x = cx - 6 + ((i * 5) % 12); g.globalAlpha = 1 - ph; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(x, cy - 22 - sube - Math.round(ph * 10), 1, 1); }
      if (Math.floor(T * 5) % 3 === 0) { g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 3, cy - 21 - sube, 1, 1); g.fillRect(cx + 2, cy - 19 - sube, 1, 1); }
      g.globalAlpha = 1;
    }
    if (meta.build.heroe === 'kiro') {   // Kiro (Seba 13-11): cada tajo deja trazos rojos y arena por donde pasa
      this.kiroTrazo = this.kiroTrazo || new Map();
      let tr = this.kiroTrazo.get(p.id); if (!tr) { tr = []; this.kiroTrazo.set(p.id, tr); }
      if (p.kb & 4) { const u = tr[tr.length - 1]; if (!u || Math.hypot(u.x - p.x, u.y - p.y) > 4 || this.time - u.t > 0.05) tr.push({ x: p.x, y: p.y, t: this.time, n: tr.length }); }
      while (tr.length && this.time - tr[0].t > 0.45) tr.shift();
      if (tr.length > 1) {
        for (let i = 1; i < tr.length; i++) {
          const A = tr[i - 1], B = tr[i]; if (Math.hypot(A.x - B.x, A.y - B.y) > 60) continue;   // otro tajo
          const k = 1 - (this.time - B.t) / 0.45, ax = this.gx(A.x), ay = this.gy(A.y) - 8, bx = this.gx(B.x), by = this.gy(B.y) - 8;
          const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
          g.globalAlpha = Math.max(0, k);
          for (const [off, col, gro] of [[0, PALETA.tinta, 4], [0, CHAR.R, 2], [-4, CHAR.e, 1], [4, CHAR.r, 1]]) this.linea(Math.round(ax + nx * off), Math.round(ay + ny * off), Math.round(bx + nx * off), Math.round(by + ny * off), col, 0, 0, gro);   // trazos rojos
          this.nubeArena(bx - nx * 6, by + 10 + ny * 2, 3 + k * 3, B.n);   // arena levantada
        }
        g.globalAlpha = 1;
      }
    }
    if (p.ka > 0) {   // acumulaciones de los tajos de Kiro: 1 a 3 medias lunas color arena sobre la cabeza (la 3.ª aturde)
      const T = this.time;
      for (let i = 0; i < 3; i++) { const x = cx - 8 + i * 6, y = cy - 40, on = i < p.ka; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 5, 5); g.fillStyle = on ? CHAR.P : PALETA.noche; g.fillRect(x, y, 3, 3); if (on) { g.fillStyle = CHAR.q; g.fillRect(x + 2, y, 1, 1); g.fillStyle = CHAR.m; g.fillRect(x, y + 2, 1, 1); } }
      if (p.ka >= 2 && Math.floor(T * 10) % 2) this.ring(cx, cy - 38, 11, CHAR.P, 1, 1);   // a una del aturdido
    }
    if (p.kb & 1) {   // confundido por Kiro (Seba 13-11): estrellas de arena que giran sobre la cabeza (como el aturdido, pero color arena y al revés), con un «?»
      const T = this.time;
      for (let i = 0; i < 4; i++) {
        const b = -T * 6 + i * TAU / 4, x = Math.round(cx + Math.cos(b) * 11), y = Math.round(cy - 25 + Math.sin(b) * 4);
        g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 1, 5, 3); g.fillRect(x - 1, y - 2, 3, 5);
        g.fillStyle = i % 2 ? CHAR.P : CHAR.p; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.fillStyle = CHAR.q; g.fillRect(x, y, 1, 1);
      }
      for (let i = 0; i < 6; i++) { const b = -T * 9 + i * TAU / 6; g.fillStyle = i % 2 ? CHAR.m : CHAR.p; g.fillRect(Math.round(cx + Math.cos(b) * 15), Math.round(cy - 25 + Math.sin(b) * 5), 1, 1); }   // granos que giran
      const q2 = texto('?', CHAR.P); g.drawImage(q2, cx - (q2.width >> 1), cy - 46 + Math.round(Math.sin(T * 6) * 1));
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 9, cy + 6, 19, 3); g.fillStyle = CHAR.P; g.fillRect(cx - 8, cy + 7, 6, 1); g.fillRect(cx + 3, cy + 7, 6, 1); g.fillRect(cx - 8, cy + 6, 1, 3); g.fillRect(cx + 8, cy + 6, 1, 3);   // ⇄ bajo los pies
    }
    if (p.rn & 4) {   // marcado por Rin (r2): espada magenta clavada en el aire sobre la cabeza, con aura que late y rombos que giran
      const T = this.time, y = cy - 30, k = (Math.sin(T * 5) + 1) / 2;
      g.globalAlpha = 0.3 + 0.3 * k; this.discDither(cx, y - 6, 7 + Math.round(k * 2), PALETA.magenta1, 2, Math.floor(T * 6)); g.globalAlpha = 0.5 + 0.4 * k; this.ring(cx, y - 6, 8 + Math.round(k * 2), PALETA.magenta2, 1, 1); g.globalAlpha = 1;
      for (let i = 0; i < 3; i++) { const b = T * 2.5 + i * TAU / 3; g.fillStyle = PALETA.tinta; g.fillRect(Math.round(cx + Math.cos(b) * 10) - 1, Math.round(y - 6 + Math.sin(b) * 4) - 1, 3, 3); g.fillStyle = PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * 10), Math.round(y - 6 + Math.sin(b) * 4), 1, 1); }
      this.espadaEspiritu(cx, y + Math.round(Math.sin(T * 3) * 1), 11, 1, 0);
    }
    this._agua = (p.sm & 18) ? this.hayAguaSmok() : false;
    if (p.sm & 2) {   // cegado por el Ocaso (lo ven todos): venda de humo negro sobre los ojos, un ojo tachado arriba y humo alrededor de la cabeza
      const T = this.time, y = cy - 18;
      g.fillStyle = this.cAgua(PALETA.tinta); g.fillRect(cx - 7, y - 1, 15, 4); g.fillStyle = this.cAgua(PALETA.noche); g.fillRect(cx - 6, y, 13, 2); g.fillStyle = this.cAgua(PALETA.piedra0); g.fillRect(cx - 5, y, 3, 1); g.fillRect(cx + 3, y + 1, 3, 1);
      g.fillStyle = this.cAgua(PALETA.tinta); g.fillRect(cx + 7, y + 1, 3, 2); g.fillRect(cx + 9, y + 2, 2, 3);   // nudo que cuelga
      for (let i = 0; i < 4; i++) { const b = T * 2 + i * TAU / 4; g.globalAlpha = 0.8; this.nubeHumo(cx + Math.cos(b) * 9, y - 2 + Math.sin(b) * 4, 2, i); }
      g.globalAlpha = 1;
      const ey = cy - 32;   // ojo tachado
      g.fillStyle = this.cAgua(PALETA.tinta); g.fillRect(cx - 5, ey - 2, 11, 5); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 4, ey - 1, 9, 3); g.fillStyle = this.cAgua(PALETA.noche); g.fillRect(cx - 1, ey - 1, 3, 3);
      for (let i = -4; i <= 4; i++) { g.fillStyle = PALETA.espectro2; g.fillRect(cx + i, ey - Math.round(i * 0.6), 1, 1); }
    }
    if (p.sm & 16) {   // confundido por Smok: estrellas de humo negro con brillo cian que giran sobre la cabeza
      const T = this.time;
      for (let i = 0; i < 4; i++) {
        const b = -T * 6 + i * TAU / 4, x = Math.round(cx + Math.cos(b) * 11), y = Math.round(cy - 25 + Math.sin(b) * 4);
        g.fillStyle = this.cAgua(PALETA.tinta); g.fillRect(x - 2, y - 1, 5, 3); g.fillRect(x - 1, y - 2, 3, 5);
        g.fillStyle = i % 2 ? this.cAgua(PALETA.piedra0) : this.cAgua(PALETA.noche); g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.fillStyle = PALETA.espectro2; g.fillRect(x, y, 1, 1);
      }
      this._agua = false;
      const tq = texto('?', PALETA.espectro2); g.drawImage(tq, cx - (tq.width >> 1), cy - 36 + (Math.floor(T * 4) % 2));
    }
    this._agua = false;
    if (p.xa & 4) {   // enredado por Xerxius: raíces alrededor de los pies
      const T = this.time; for (let i = 0; i < 5; i++) { const b = i * TAU / 5 + Math.sin(T * 3) * 0.2, x = Math.round(cx + Math.cos(b) * 9), y = Math.round(cy + 3 + Math.sin(b) * 4); this.linea(cx + Math.round(Math.cos(b) * 3), cy + 2, x, y - 6, PALETA.tinta, 0, 0, 3); this.linea(cx + Math.round(Math.cos(b) * 3), cy + 2, x, y - 6, i % 2 ? PALETA.madera2 : PALETA.bosque1, 0, 0, 1); g.fillStyle = PALETA.bosque2; g.fillRect(x, y - 7, 2, 1); }
    }
    if (p.xa & 64) {   // Ann: el siguiente básico hace +25 — mini paraguas violeta y «+25» sobre la cabeza
      const T = this.time, y = cy - 46 - (Math.floor(T * 3) % 2);
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 12, y - 3, 9, 5); g.fillStyle = PALETA.vacio2; g.fillRect(cx - 11, y - 2, 7, 2); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 11, y, 7, 1); g.fillStyle = PALETA.madera2; g.fillRect(cx - 8, y + 1, 1, 3);
      const tq = texto('+' + HABILIDADES.paraguasAnn.extra, PALETA.vacio2); g.drawImage(tq, cx - 1, y - 3);
    }
    if ((p.xa & 256) && this.esAliadoDe(p.id)) { g.globalAlpha = 0.6; this.ring(cx, cy + 2, 11, PALETA.vacio2, 0.5, 1); g.globalAlpha = 1; }   // Ann 1 contra 1 (−5%)
    if ((p.zn & 1) && !this.esAliadoDe(p.id)) this.signoAlerta(cx, cy - 34);
    const q = ((p.zn || 0) >> 5) & 3;   // trampas que le quedan en la ventana del Cazador maestro
    if (q > 0 && this.esAliadoDe(p.id)) for (let i = 0; i < q; i++) {   // mini cepos sobre la cabeza
      const x = cx - (q - 1) * 5 + i * 10, y = cy - 48;
      g.fillStyle = PALETA.tinta; g.fillRect(x - 4, y - 2, 9, 5); g.fillStyle = PALETA.piedra2; g.fillRect(x - 3, y - 1, 7, 3); g.fillStyle = PALETA.piedra0; g.fillRect(x - 2, y, 5, 1);
      g.fillStyle = PALETA.piedra3; g.fillRect(x - 3, y - 1, 1, 1); g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); g.fillRect(x + 3, y - 1, 1, 1);
    }   // Zinro: el halcón marca al Smok verdadero
    if (p.zn & 2) {   // atrapado por el cepo de Zinro: mandíbulas de hierro en los pies
      this.cepo(cx, cy + 4, false, 1); g.fillStyle = PALETA.carmesi2; g.fillRect(cx - 3, cy + 1, 1, 1); g.fillRect(cx + 3, cy + 1, 1, 1);
    }
    if (p.zn & 4) {   // atado por la Volea: vueltas de cuerda alrededor del cuerpo con chispas azules
      const T = this.time; for (const yy of [-6, -12]) { this.linea(cx - 8, cy + yy, cx + 8, cy + yy + 2, PALETA.tinta, 0, 0, 3); this.linea(cx - 8, cy + yy, cx + 8, cy + yy + 2, PALETA.madera2, 0, 0, 1); }
      for (let i = 0; i < 3; i++) { const b = T * 9 + i * 2.1; g.fillStyle = i % 2 ? PALETA.acero2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * 10), Math.round(cy - 9 + Math.sin(b) * 5), 1, 2); }
    }
    if (p.omh & 2) this.statusGuardianOm(cx, cy);   // Om: −10% de daño (pasiva en desventaja)
    if ((p.ik >> 4) & 3) this.statusMarcaIkik(cx, cy, (p.ik >> 4) & 3);
    if (p.mya & 128) this.statusMarcaMaya(cx, cy, !!(p.mya & 256));
    if (p.hen & 1) this.estadoHenrik(p, cx, cy, this.unidadesVista);
    if (p.any & 2) this.hieloSobreAnya(p, cx, cy);   // Anya: congelado
    if (p.buk) this.estadoBuki(p, cx, cy);   // Buki: dormido, manzanas, dardos   // Henrik: cable al dron   // Maya (V17.9): no puede recibir fantasma
    if (p.ron) this.statusRonin(p, cx, cy);   // Ronin: rayos, arena, látigo y furia   // Ikik: marcas del rey (1 a 3)
    if (p.rk & 512) this.statusVulneraReuk(cx, cy);   // Reuk: vulnerable (+5% de su daño)
    if (p.mi & 4) this.statusMarcaMiller(cx, cy);   // Miller: marcado por la granada
    if (p.to & 8) this.statusBorrachoTon(cx, cy, this.hayTonSimio());
    if (p.to & 3) this.statusTragoTon(cx, cy, this.esSimioTon(p.id));   // Ton: jarro sobre la cabeza mientras dura el trago
    if (p.ny & 6) this.statusUnionNymora(cx, cy, (p.ny & 4) !== 0);   // Nymora: héroe con Nymora unida (status grande)
    if (p.ny & 8) this.statusConfusoNymora(cx, cy);   // Nymora: confundido
    if (p.zk & 3) this.statusPetroleoZeek(cx, cy, p.zk & 3);
    if (p.zk & 96) this.statusQuemaZeek(cx, cy, (p.zk & 64) !== 0);   // Zeek: quemadura del ulti   // Zeek: cargas de petróleo
    if (p.ju & 3) this.statusVenenoJuice(cx, cy, p.ju);   // Juice: envenenado (dardo) / intoxicado (pasiva)
    if (p.az & 2) this.statusBrilloAzka(cx, cy);
    if (p.az & 16) this.statusSelloAzka(cx, cy);   // Azka: confundido por el sello   // Azka: alcanzado por el 1.er corte (brillo rosado)
    if (p.pp & 2) this.statusMarcaPippin(cx, cy);   // Pippin: marcado (moneda que gira)
    if (p.el & 16) this.statusMantoEliza(cx, cy);   // Eliza: +25 listo (Manto de la noche) — aliados y Eliza
    if (p.kk & 2) this.statusGolpesKaio(p, cx, cy);   // Kaio: golpes potenciados sobre la cabeza
    if (p.kk & 512) {   // frenado por la descarga de Kaio: chispas celestes que chisporrotean alrededor
      const T = this.time; for (let i = 0; i < 4; i++) { if ((Math.floor(T * 14) + i) % 3 === 0) continue; const b = i * TAU / 4 + Math.floor(T * 8) * 0.7, x = Math.round(cx + Math.cos(b) * 9), y = Math.round(cy - 8 + Math.sin(b) * 9); this.linea(x, y, x + (i % 2 ? 3 : -3), y + 3, PALETA.marea2, 0, 0, 1); g.fillStyle = PALETA.pergamino2; g.fillRect(x, y, 1, 1); }
    }
    if (p.bp & 128) {   // vulnerable en el campo de Bipper (+10%): rayito amarillo sobre la cabeza y flechas hacia abajo
      const T = this.time, y = cy - 44 + (Math.floor(T * 4) % 2), x = cx;
      g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 1, 5, 9); g.fillStyle = PALETA.oro2; g.fillRect(x, y, 2, 2); g.fillRect(x - 1, y + 2, 2, 2); g.fillRect(x, y + 4, 2, 1); g.fillRect(x - 1, y + 5, 2, 2);
      for (const sx of [-12, 12]) { g.fillStyle = PALETA.tinta; g.fillRect(cx + sx - 2, cy - 9, 5, 3); g.fillRect(cx + sx - 1, cy - 6, 3, 1); g.fillStyle = PALETA.marea2; g.fillRect(cx + sx - 1, cy - 8, 3, 1); g.fillRect(cx + sx, cy - 7, 1, 1); }
    }
    if (p.zz & 4) {   // vulnerable por el espantapájaros (+20%): grieta morada en el pecho y flechas hacia abajo a los lados
      const T = this.time, y = cy - 8 + (Math.floor(T * 3) % 2);
      for (const sx of [-12, 12]) { g.fillStyle = PALETA.tinta; g.fillRect(cx + sx - 2, y - 1, 5, 3); g.fillRect(cx + sx - 1, y + 2, 3, 1); g.fillStyle = PALETA.vacio2; g.fillRect(cx + sx - 1, y, 3, 1); g.fillRect(cx + sx, y + 1, 1, 1); }
    }
    if (p.bb & 1) {   // confundido por el muñeco vudú: estrellas moradas que giran sobre la cabeza (como el aturdido) y un «?»
      const T = this.time;
      for (let i = 0; i < 4; i++) {
        const b = T * 6 + i * TAU / 4, x = Math.round(cx + Math.cos(b) * 11), y = Math.round(cy - 25 + Math.sin(b) * 4);
        g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 1, 5, 3); g.fillRect(x - 1, y - 2, 3, 5);
        g.fillStyle = i % 2 ? PALETA.magia : PALETA.vacio2; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.fillStyle = PALETA.pergamino2; g.fillRect(x, y, 1, 1);
      }
      const tq = texto('?', PALETA.magia); g.drawImage(tq, cx - (tq.width >> 1), cy - 36 + (Math.floor(T * 4) % 2));
    }
    if (p.bb & 8) {   // maldito por el vudú: tres alfileres que giran sobre la cabeza y gotas moradas
      const T = this.time;
      for (let i = 0; i < 3; i++) { const b = -T * 3 + i * TAU / 3, x = Math.round(cx + Math.cos(b) * 8), y = Math.round(cy - 22 + Math.sin(b) * 3);
        g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 4, 3, 7); g.fillStyle = PALETA.piedra3; g.fillRect(x, y - 2, 1, 4); g.fillStyle = PALETA.carmesi2; g.fillRect(x, y - 3, 1, 1); }
      for (let i = 0; i < 2; i++) { const ph = (T * 1.3 + i * 0.5) % 1; g.globalAlpha = 1 - ph; g.fillStyle = PALETA.vacio2; g.fillRect(cx - 4 + i * 8, cy - 14 + Math.round(ph * 10), 1, 2); }
      g.globalAlpha = 1;
    }
    if (p.kb & 128) {   // arenado por el 1.er golpe de la Tormenta (lento 5 s): nubecita de arena sobre la cabeza que suelta granos
      const T = this.time;
      this.nubeArena(cx, cy - 27 + Math.round(Math.sin(T * 3)), 4, p.id);
      for (let i = 0; i < 4; i++) { const ph = (T * 1.2 + i / 4) % 1; g.fillStyle = i % 2 ? CHAR.P : CHAR.m; g.fillRect(cx - 4 + i * 3, Math.round(cy - 23 + ph * 10), 1, 1); }
    }
    if (p.kb & 2) {   // atrapado por el tornado: líneas de arena que giran alrededor del cuerpo
      const T = this.time;
      for (let i = 0; i < 8; i++) { const b = T * 10 + i * TAU / 8; g.fillStyle = i % 2 ? CHAR.P : CHAR.p; g.fillRect(Math.round(cx + Math.cos(b) * 12), Math.round(cy - 8 + Math.sin(b) * 5 - (i % 3) * 4), 3, 1); }
    }
    if (p.kb & 56) {   // hundiéndose en el pozo de arena: montículo de arena que sube por los pies según cuánto lleva dentro
      const lv = Math.min(4, (p.kb & 56) >> 3), h = 2 + lv;
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 8, cy + 8 - h, 17, h + 1);
      g.fillStyle = CHAR.p; g.fillRect(cx - 7, cy + 9 - h, 15, h); g.fillStyle = CHAR.P; g.fillRect(cx - 6, cy + 9 - h, 13, 1);
    }
    if (meta.build.heroe === 'kiro') {
      const T = this.time;
      if (p.ku > 0) {   // Tormenta de arena activa: viento de arena que gira a su alrededor, la cimitarra brilla y 1–3 marcas de golpes que quedan
        for (let i = 0; i < 3; i++) { const b = T * 4 + i * TAU / 3; this.ring(cx + Math.round(Math.cos(b) * 2), cy - 8 + i * 4, 14 - i * 2, CHAR.P, 0.35, 1); }
        for (let i = 0; i < 10; i++) { const b = T * 6 + i * TAU / 10, d = 13 + (i % 3) * 2; g.fillStyle = i % 2 ? CHAR.q : CHAR.p; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 8 + Math.sin(b) * d * 0.5), 2, 1); }
        for (let i = 0; i < 3; i++) { const x = cx - 8 + i * 6, y = cy - 40, on = i < p.ku; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 5, 5); g.fillStyle = on ? (i === p.ku - 1 && Math.floor(T * 8) % 2 ? CHAR.q : CHAR.P) : PALETA.noche; g.fillRect(x, y, 3, 3); }
      }
      if (p.kb & 64) {   // emboscada lista (+10 al siguiente básico): media luna de arena que late sobre la cabeza
        const k = Math.floor(T * 6) % 2, x = cx, y = cy - 48;
        g.fillStyle = PALETA.tinta; g.fillRect(x - 4, y - 1, 9, 4); g.fillStyle = k ? CHAR.q : CHAR.P; g.fillRect(x - 3, y, 7, 1); g.fillRect(x - 2, y + 1, 5, 1); g.fillStyle = CHAR.m; g.fillRect(x - 3, y + 2, 1, 1); g.fillRect(x + 3, y + 2, 1, 1);
      }
      const aliadoK = p.id === this._myId || (this.equipos && this.equipos[p.id] && this.equipos[p.id] === this.equipos[this._myId]);
      if (p.ko > 0 && aliadoK) {   // fundiéndose con la arena (lo ven él y sus aliados): velo de arena que sube por el cuerpo
        const k = p.ko / 100, h = Math.round(k * 26);
        g.globalAlpha = 0.5; g.fillStyle = CHAR.P; for (let yy = 0; yy < h; yy += 2) g.fillRect(cx - 8 + ((yy * 3) % 4), cy + 6 - yy, 16, 1); g.globalAlpha = 1;
      }
    }
    if (meta.build.heroe === 'ora') {   // Ora: gotas de agua que flotan siempre a su alrededor (como en la referencia) y, con la pasiva, las que lleva juntadas
      const T = this.time;
      for (let i = 0; i < 3; i++) { const b = T * 1.2 + i * TAU / 3, x = Math.round(cx + Math.cos(b) * 13), y = Math.round(cy - 10 + Math.sin(b) * 4 + Math.sin(T * 3 + i) * 2); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i === 0 ? CHAR.c : PALETA.marea2; g.fillRect(x, y, 1, 1); }
      for (let i = 0; i < p.og; i++) { const x = cx - 3 + i * 6, y = cy - 36 + Math.round(Math.sin(T * 4 + i) * 1); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 5); g.fillStyle = PALETA.marea2; g.fillRect(x, y, 2, 3); g.fillStyle = CHAR.q; g.fillRect(x, y, 1, 1); }   // gotas juntadas (1–2)
      if (p.om) { const mx = this.gx(p.om.x), my = this.gy(p.om.y); this.ring(mx, my, 10, PALETA.tinta, 1, 2); this.ring(mx, my, 10, Math.floor(T * 8) % 2 ? CHAR.c : PALETA.marea2, 1, 1); for (let i = 0; i < 4; i++) { const b = T * 5 + i * TAU / 4; g.fillStyle = CHAR.q; g.fillRect(Math.round(mx + Math.cos(b) * 7), Math.round(my + Math.sin(b) * 5), 1, 1); } }   // marca donde nace la ola
    }
    if (p.oe & 4) {   // Ora canalizando el Géiser: columna de agua que gira alrededor, anillos que suben y gotas hacia arriba
      const T = this.time;
      for (let k2 = 0; k2 < 3; k2++) { const yy = cy + 4 - k2 * 9 - Math.round((T * 30) % 9), rx = 15 - k2 * 2; g.globalAlpha = 0.85 - k2 * 0.2; this.ring(cx, yy, rx, PALETA.tinta, 0.8, 2); this.ring(cx, yy, rx, k2 % 2 ? CHAR.c : PALETA.marea2, 0.8, 1); }
      for (let i = 0; i < 8; i++) { const ph = (T * 2 + i / 8) % 1, b = i * TAU / 8 + T * 5; g.globalAlpha = 1 - ph; g.fillStyle = i % 2 ? CHAR.q : CHAR.c; g.fillRect(Math.round(cx + Math.cos(b) * 12), Math.round(cy - ph * 34), 2, 2); }
      g.globalAlpha = 1;
    }
    if (p.oe & 8) {   // Ora con el Géiser activo (Seba 12-11: aura celeste hasta que termina): resplandor celeste en el cuerpo, chispas que suben,
      // aura de agua que late a sus pies, 4 esferas orbitando, el aro dorado brillando y un status sobre la cabeza (gota celeste con corona)
      const T = this.time, pul = 0.5 + 0.5 * Math.sin(T * 6);
      g.globalAlpha = 0.28 + 0.12 * pul; this.discDither(cx, cy - 8, 17, CHAR.c, 3, Math.floor(T * 6) % 3); g.globalAlpha = 1;
      this.ring(cx, cy - 8, 17 + Math.round(pul), CHAR.c, 0.7, 1);
      for (let i = 0; i < 7; i++) { const ph = (T * 1.4 + i / 7) % 1; g.globalAlpha = 1 - ph; g.fillStyle = i % 2 ? CHAR.c : CHAR.q; g.fillRect(cx - 12 + ((i * 7) % 25), cy + 2 - Math.round(ph * 30), 1, 2); }
      g.globalAlpha = 1;
      { const yi = cy - 46 + Math.round(Math.sin(T * 3) * 1);   // status: gota celeste con corona dorada
        g.fillStyle = PALETA.tinta; g.fillRect(cx - 4, yi - 3, 9, 12);
        g.fillStyle = PALETA.oro2; g.fillRect(cx - 3, yi - 2, 7, 1); g.fillRect(cx - 3, yi - 3, 1, 1); g.fillRect(cx, yi - 3, 1, 1); g.fillRect(cx + 3, yi - 3, 1, 1);
        g.fillStyle = PALETA.marea2; g.fillRect(cx - 1, yi, 3, 2); g.fillRect(cx - 2, yi + 2, 5, 3); g.fillRect(cx - 1, yi + 5, 3, 2);
        g.fillStyle = CHAR.q; g.fillRect(cx - 1, yi + 2, 1, 2); }
      this.ring(cx, cy + 4, 13 + Math.round(pul * 2), PALETA.tinta, 1, 2); this.ring(cx, cy + 4, 13 + Math.round(pul * 2), PALETA.marea2, 1, 1);
      for (let i = 0; i < 4; i++) { const b = T * 2.2 + i * TAU / 4, x = Math.round(cx + Math.cos(b) * 15), y = Math.round(cy - 8 + Math.sin(b) * 6); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = PALETA.marea2; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = CHAR.q; g.fillRect(x - 1, y - 1, 1, 1); }
      if (pul > 0.6) { g.fillStyle = PALETA.oro2; g.fillRect(cx - 3, cy - 27, 7, 1); }
    }
    if (p.oe & 1) {   // acelerado por la ola: espiral de agua a los pies
      const T = this.time;
      for (let i = 0; i < 6; i++) { const b = T * 6 + i * TAU / 6; g.fillStyle = i % 2 ? CHAR.c : PALETA.marea2; g.fillRect(Math.round(cx + Math.cos(b) * 10), Math.round(cy + 5 + Math.sin(b) * 3), 2, 1); }
    }
    if (p.oe & 2) {   // levantado por un géiser: chorro de agua bajo los pies
      const T = this.time, alto = 14 + Math.round(Math.sin(T * 12) * 2);
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 5, cy + 6 - alto, 11, alto + 1);
      g.fillStyle = PALETA.marea2; g.fillRect(cx - 4, cy + 6 - alto, 9, alto); g.fillStyle = CHAR.c; g.fillRect(cx - 1, cy + 6 - alto, 2, alto);
      for (let i = 0; i < 4; i++) { const ph = (T * 2 + i / 4) % 1; g.fillStyle = CHAR.q; g.fillRect(cx - 6 + i * 4, cy + 6 - alto - 2 + Math.round(ph * 10), 1, 2); }
    }
    if (p.lc > 0) {   // Legios con la Carga: aura dorada a los pies que crece con cada segundo, chispas de oro que suben, estela dorada y 3 marcas sobre la cabeza
      const T = this.time, el = (p.lc - 1) / 10, s = Math.min(3, Math.floor(el + 1e-6)), atr = izq ? 1 : -1, yTop = esLegios ? cy - 50 : cy - 36;
      const ra = 16 + s * 3;
      this.ring(cx, cy + 4, ra, PALETA.tinta, 0.7, 2); this.ring(cx, cy + 4, ra, s >= 3 ? PALETA.pergamino2 : PALETA.oro2, 0.7, 1);
      // Seba (12-11): ondas doradas que salen de Legios una tras otra (más seguidas cuanto más cargó)
      const nOnd = 2 + s, cyo = esLegios ? cy - 10 : cy - 6;
      for (let i = 0; i < nOnd; i++) {
        const ph = (T * (0.9 + s * 0.2) + i / nOnd) % 1, ro = Math.round(18 + ph * (22 + s * 6));
        g.globalAlpha = (1 - ph) * 0.9;
        this.ring(cx, cyo, ro, PALETA.tinta, 0.8, 2); this.ring(cx, cyo, ro, ph < 0.35 ? PALETA.pergamino2 : PALETA.oro2, 0.8, 1);
      }
      g.globalAlpha = 1;
      for (let i = 0; i < 4 + s * 3; i++) { const ph = (T * 1.6 + i / (4 + s * 3)) % 1, x = cx - 16 + ((i * 11) % 33); g.globalAlpha = 1 - ph; g.fillStyle = i % 3 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(x, cy + 2 - Math.round(ph * (20 + s * 6)), 1, 2); }   // chispas que suben
      for (let i = 0; i < 4 + s * 2; i++) { const ph = (T * 3 + i / 6) % 1; g.globalAlpha = (1 - ph) * 0.8; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.oro1; g.fillRect(Math.round(cx + atr * (14 + ph * 22)), cy - 2 + (i % 5) * 2 - 4, 4, 1); }   // estela
      g.globalAlpha = 1;
      for (let i = 0; i < 3; i++) {
        const x = cx - 7 + i * 6, y = yTop, lleno = i < s;
        g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 5, 5);
        g.fillStyle = lleno ? PALETA.oro2 : PALETA.noche; g.fillRect(x, y, 3, 3);
        if (lleno && Math.floor(T * 8 + i) % 2) { g.fillStyle = PALETA.pergamino2; g.fillRect(x, y, 1, 1); }
      }
    }
    if (p.la & 12) {   // enemigo golpeado por la Carga (silenciado y frenado): sello dorado que gira bajo los pies y lanza dorada clavada sobre la cabeza que late
      const T = this.time, s = (p.la >> 2) & 3, pul = 0.5 + 0.5 * Math.sin(T * 9);
      this.ring(cx, cy + 5, 12, PALETA.tinta, 1, 3); this.ring(cx, cy + 5, 12, pul > 0.5 ? PALETA.oro2 : PALETA.oro1, 1, 1);
      for (let i = 0; i < 3; i++) { const b = T * 3 + i * TAU / 3, x = Math.round(cx + Math.cos(b) * 12), y = Math.round(cy + 5 + Math.sin(b) * 5); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 4); g.fillStyle = PALETA.oro2; g.fillRect(x - 1, y - 1, 3, 2); g.fillStyle = PALETA.pergamino2; g.fillRect(x, y - 1, 1, 1); }
      const yl = cy - 58 - Math.round(pul * 2);   // lanza dorada de punta hacia abajo con cruz (silencio)
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 4, yl - 1, 9, 14);
      g.fillStyle = PALETA.oro1; g.fillRect(cx, yl, 1, 8); g.fillStyle = PALETA.oro2; g.fillRect(cx - 3, yl + 2, 7, 1);
      g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 1, yl + 8, 3, 2); g.fillRect(cx, yl + 10, 1, 2);
      for (let i = 0; i < s; i++) { g.fillStyle = PALETA.oro2; g.fillRect(cx + 6, yl + 1 + i * 3, 2, 2); }   // puntos: cuánto cargado llegó (1–3)
      if (pul > 0.8) { g.globalAlpha = 0.6; this.ring(cx, yl + 6, 8, PALETA.oro2, 1, 1); g.globalAlpha = 1; }
    }
    if (p.lr >= 2) {   // Por el Rey activo (todos lo ven): paloma dorada sobre Legios, luz que baja hacia él y el radio marcado en oro
      const T = this.time, R = Math.round(HABILIDADES.porElRey.radio * ESC), yp = cy - 78 + Math.round(Math.sin(T * 3) * 2);
      this.ring(cx, cy, R, PALETA.tinta, 0.7, 2); this.ring(cx, cy, R, PALETA.oro1, 0.7, 1); this.ring(cx, cy, R - 3, PALETA.oro2, 0.3, 1);   // solo bordes (barato), dorado
      for (let i = 0; i < 12; i++) { const b = hash(i, 4, 9) * TAU, d = R * (0.2 + 0.75 * hash(i, 8, 3)), ph = (T * 0.6 + hash(i, 1, 5)) % 1; g.globalAlpha = Math.sin(Math.PI * ph) * 0.8; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d) - Math.round(ph * 10), 1, 2); }   // chispas de luz que suben dentro del radio
      g.globalAlpha = 1;
      for (let i = 0; i < 10; i++) { const b = T * 0.8 + i * TAU / 10; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.oro1; g.fillRect(Math.round(cx + Math.cos(b) * R), Math.round(cy + Math.sin(b) * R), 2, 2); }   // motas que recorren el borde
      g.globalAlpha = 0.28 + 0.1 * Math.sin(T * 5); g.fillStyle = PALETA.oro2;
      for (let i = -4; i <= 4; i += 2) g.fillRect(cx + i, yp + 8, 1, cy - yp - 10);   // haz de luz de la paloma hacia él
      g.globalAlpha = 1;
      const pal = otro('palomaRey', 0), aleteo = Math.floor(T * 4) % 2;
      g.drawImage(pal, cx - pal.width, yp - pal.height + aleteo, pal.width * 2, pal.height * 2);   // paloma dorada al doble, sobre el nombre
    }
    if (p.la & 1) {   // aliado bendecido por el Rey: corona dorada chica sobre la cabeza
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 4, cy - 41, 9, 5);
      g.fillStyle = PALETA.oro2; g.fillRect(cx - 3, cy - 38, 7, 1); g.fillRect(cx - 3, cy - 40, 1, 2); g.fillRect(cx, cy - 40, 1, 2); g.fillRect(cx + 3, cy - 40, 1, 2);
    }
    if (p.la & 2) {   // enemigo debilitado por el Rey: espada dorada quebrada hacia abajo
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, cy - 42, 5, 8);
      g.fillStyle = PALETA.oro1; g.fillRect(cx, cy - 41, 1, 3); g.fillRect(cx - 1, cy - 38, 3, 1); g.fillStyle = PALETA.carmesi1; g.fillRect(cx, cy - 37, 1, 2);
    }
    if (p.le) {   // escudos de Legios (todos lo ven): Juramento = escudo dorado al frente que late; Rey = halo dorado alrededor
      const T = this.time, pul = 0.5 + 0.5 * Math.sin(T * 6);
      const rr = esLegios ? 24 : 15, cyy = esLegios ? cy - 12 : cy - 8;
      if (p.le & 2) { this.ring(cx, cyy, rr, PALETA.tinta, 0.9, 3); this.ring(cx, cyy, rr, pul > 0.5 ? PALETA.oro2 : PALETA.oro1, 0.9, 1); }
      if (p.le & 1) {   // Escudo del juramento activo: cúpula dorada con 6 runas que giran y el escudo en el brazo libre
        const rj = rr + 4;
        this.ring(cx, cyy, rj, PALETA.tinta, 0.8, 2); this.ring(cx, cyy, rj, pul > 0.5 ? PALETA.oro2 : PALETA.pergamino2, 0.8, 1);
        for (let i = 0; i < 6; i++) { const b = T * 1.5 + i * TAU / 6, x = Math.round(cx + Math.cos(b) * rj), y = Math.round(cyy + Math.sin(b) * rj); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = PALETA.oro2; g.fillRect(x - 1, y - 1, 2, 2); }
        const gl = otro('escudoLegios', 0), fx = cx + (izq ? 14 : -14); g.globalAlpha = 0.8 + 0.2 * pul; g.drawImage(gl, fx - (gl.width >> 1), cy - 22); g.globalAlpha = 1;
      }
    }
    if (p.zc === 2) {   // Zeal canalizando el Festín de sangre (infrenable): aura carmesí que late y murciélagos alrededor
      const T = this.time, pul = 0.5 + 0.5 * Math.sin(T * 10);
      g.globalAlpha = 0.25 + 0.15 * pul; this.discDither(cx, cy - 8, 15, PALETA.carmesi1, 2, Math.floor(T * 10)); g.globalAlpha = 1;
      this.ring(cx, cy - 8, 15 + Math.round(pul * 2), PALETA.tinta, 1, 3); this.ring(cx, cy - 8, 15 + Math.round(pul * 2), PALETA.carmesi2, 1, 1);
      for (let i = 0; i < 3; i++) { const b = T * 4 + i * TAU / 3; this.murcielago(Math.round(cx + Math.cos(b) * 16), Math.round(cy - 10 + Math.sin(b) * 6), Math.floor(T * 10 + i) % 2); }
    }
    if (p.zf > 0) {   // con el Festín de sangre (lo ven todos): el radio donde muerde el status, ojos rojos sobre la cabeza y su barra de tiempo
      const T = this.time, k = Math.min(1, p.zf / 50), ra = Math.round(HABILIDADES.festinSangre.alcance * ESC);
      this.ring(cx, cy, ra, PALETA.tinta, 0.6, 3); this.ring(cx, cy, ra, Math.floor(T * 6) % 2 ? PALETA.carmesi1 : PALETA.carmesi2, 0.6, 1);   // radio visible para todos
      for (let i = 0; i < 8; i++) { const b = T * 1.8 + i * TAU / 8; g.fillStyle = i % 2 ? PALETA.carmesi2 : PALETA.carmesi1; g.fillRect(Math.round(cx + Math.cos(b) * ra), Math.round(cy + Math.sin(b) * ra), 2, 2); }   // motas que recorren el borde
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 5, cy - 34, 11, 4); g.fillStyle = PALETA.carmesi2; g.fillRect(cx - 4, cy - 33, 3, 2); g.fillRect(cx + 2, cy - 33, 3, 2);   // ojos rojos
      g.fillStyle = PALETA.carmesi0; g.fillRect(cx - 4, cy - 30, Math.round(9 * k), 1);   // tiempo que queda
    }
    if (p.ze) {   // escudo de sangre de Zeal: burbuja carmesí que late alrededor (como el Manto de Shai, pero de sangre)
      const T = this.time, pul = 0.5 + 0.5 * Math.sin(T * 7), rb = 14 + Math.round(pul * 2);
      g.globalAlpha = 0.18 + 0.1 * pul; this.discDither(cx, cy - 8, rb, PALETA.carmesi1, 2, Math.floor(T * 9)); g.globalAlpha = 1;
      this.ring(cx, cy - 8, rb, PALETA.tinta, 0.9, 3); this.ring(cx, cy - 8, rb, pul > 0.6 ? PALETA.carmesi2 : PALETA.carmesi1, 0.9, 1);
      for (let i = 0; i < 4; i++) { const b = T * 2 + i * TAU / 4; this.gota(Math.round(cx + Math.cos(b) * rb * 0.9), Math.round(cy - 8 + Math.sin(b) * rb * 0.7), 0.8); }   // gotas que resbalan por la burbuja
    }
    if (p.zg > 0) {   // con una gota de Zeal (más grande que las de Vatrius): LATE como un corazón, cada vez más rápido antes de estallar y contagiar
      const nivel = Math.floor(p.zg / 100), prog = (p.zg % 100) / 100, s = nivel === 1 ? 1.7 : nivel === 2 ? 1.35 : 1.05;
      const T = this.time, vel = 4 + prog * 8, ph = (T * vel) % 1;
      const latido = ph < 0.18 ? 1.3 : ph < 0.3 ? 1.12 : 1;   // doble golpe de corazón (tum-tum... tum-tum)
      const y = cy - 37;
      g.save(); g.translate(cx, y); g.scale(s * latido, s * latido);
      this.gota(0, 0, 1);
      g.fillStyle = PALETA.carmesi0; g.fillRect(-1, 1, 1, 1);   // sombra abajo, para diferenciarla de la de Vatrius
      g.restore();
      if (latido > 1.2) { this.ring(cx, y, Math.round(5 * s), PALETA.carmesi2, 0.8, 1); }   // onda de cada latido
      if (prog > 0.75 && Math.floor(T * 14) % 2) this.ring(cx, y, Math.round(7 * s), PALETA.pergamino2, 1, 1);   // por estallar
    }
    if (meta.build.heroe === 'zeal') {   // Seba (11-11, V6.1–6.2): medidor de la Sed arcana bajo los pies (lo ven todos): más chico y más abajo, con fondo tenue
      const W = 12, bx = cx - 6, by = cy + 15, P = PASIVAS.sedArcana;
      g.globalAlpha = 0.55; g.fillStyle = PALETA.tinta; g.fillRect(bx - 1, by - 1, W + 2, 3); g.globalAlpha = 1;
      if (p.sd < 0) { g.fillStyle = PALETA.piedra2; g.fillRect(bx, by, Math.max(1, Math.round(W * (1 - p.sds / P.cd))), 1); }
      else if (p.sd > 0) { g.fillStyle = p.sds <= 3 && Math.floor(this.time * 8) % 2 ? PALETA.carmesi2 : PALETA.carmesi1; g.fillRect(bx, by, Math.max(1, Math.round(W * Math.min(100, p.sd) / P.cada)), 1); }
    }
    if (meta.build.heroe === 'aldor') {   // Aldor: medidor del Temple bajo los pies (lo ven todos) y brasas de bronce con el Temple activo
      const T = this.time, bx = cx - 9, by = cy + 9;
      g.fillStyle = PALETA.tinta; g.fillRect(bx - 1, by - 1, 20, 4);
      g.fillStyle = PALETA.noche; g.fillRect(bx, by, 18, 2);
      if (p.f3 & 536870912) { g.fillStyle = Math.floor(T * 8) % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(bx, by, 18, 2); }
      else if (p.md > 0) { g.fillStyle = PALETA.oro1; g.fillRect(bx, by, Math.max(1, Math.round(18 * Math.min(100, p.md) / 100)), 2); }
      // Seba (12-11, V6.6): golpes acertados hacia el empuje (3 marcas bajo el medidor); con 3, el próximo básico empuja: el martillo brilla verde y las marcas laten
      const listo = p.ga >= PASIVAS.templeEnano.cada - 1, lat = Math.floor(T * 6) % 2;
      for (let i = 0; i < PASIVAS.templeEnano.cada - 1; i++) { const x = bx + 2 + i * 6; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, by + 3, 4, 4); g.fillStyle = i < p.ga ? (listo && lat ? PALETA.pergamino2 : PALETA.bosque2) : PALETA.noche; g.fillRect(x, by + 4, 2, 2); }
      if (listo) {
        const mx = Math.round(hx + ex + Math.cos(ang) * 10), my = Math.round(hy - sube + ey + Math.sin(ang) * 10), r = 6 + (lat ? 1 : 0);   // alrededor de la cabeza del martillo
        this.ring(mx, my, r, PALETA.tinta, 0.8, 3); this.ring(mx, my, r, PALETA.bosque2, 0.9, 1);
        for (let i = 0; i < 4; i++) { const a = T * 6 + i * TAU / 4; g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.pergamino2; g.fillRect(Math.round(mx + Math.cos(a) * (r + 2)), Math.round(my + Math.sin(a) * (r + 2)), 1, 1); }
      }
      if (p.f3 & 536870912) for (let i = 0; i < 6; i++) { const ph = (T * 1.5 + i / 6) % 1, x = cx - 8 + ((i * 7) % 17); g.globalAlpha = 1 - ph; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(x, cy + 4 - Math.round(ph * 24) - sube, 1, 2); }
      g.globalAlpha = 1;
    }
    if (p.f3 & 33554432) {   // Lei con los Abanicos al viento: remolinos de viento en las manos
      const T = this.time;
      for (const [x0, y0] of [[hx + ex, hy - sube + ey], [hx - (izq ? -3 : 3), hy + 4 - sube]]) for (let i = 0; i < 3; i++) { const a = T * 10 + i * TAU / 3; g.fillStyle = i ? PALETA.acero2 : PALETA.pergamino2; g.fillRect(Math.round(x0 + Math.cos(a) * 4), Math.round(y0 + Math.sin(a) * 3), 1, 1); }
    }
    if ((p.f3 & 134217728) && !(p.f3 & 67108864)) {   // Lei: Flotar — se despega del suelo, con viento bajo los pies
      const T = Math.floor(this.time * 12);
      for (let i = 0; i < 3; i++) { g.fillStyle = i === 1 ? PALETA.pergamino2 : PALETA.acero2; g.fillRect(cx - 5 + ((T + i * 4) % 10), cy + 6 + i, 3, 1); }
    }

    // Escudo de musgo: burbuja verde con hojas que giran
    if (p.flags & 67108864) {
      const rr = Math.round(15 * gigante), yy = Math.round(cy - 6 * gigante);
      this.ring(cx, yy, rr, PALETA.tinta, 1, 4);
      this.ring(cx, yy, rr, Math.floor(this.time * 4) % 2 ? PALETA.bosque2 : PALETA.pergamino2, 1, 2);
      for (let i = 0; i < 4; i++) {
        const a = this.time * 2.5 + i * (TAU / 4);
        const x = Math.round(cx + Math.cos(a) * rr), y = Math.round(yy + Math.sin(a) * rr);
        g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 1, 4, 3);
        g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.bosque1; g.fillRect(x - 1, y, 2, 1);
      }
    }
    // Echando raíces (cerca de Trelgon gigante): raíces que suben por los pies como aviso
    if (p.flags & 268435456) {
      const t = Math.floor(this.time * 10);
      for (let i = 0; i < 5; i++) {
        const x = cx - 8 + i * 4, h = 3 + ((t + i * 2) % 5);
        g.fillStyle = PALETA.tinta; g.fillRect(x - 1, cy + 7 - h, 3, h + 1);
        g.fillStyle = i % 2 ? PALETA.madera2 : PALETA.bosque1; g.fillRect(x, cy + 7 - h, 1, h);
      }
      if (Math.floor(this.time * 8) % 2) { this.ring(cx, cy + 6, 12, PALETA.tinta, 1, 3); this.ring(cx, cy + 6, 12, PALETA.oro2, 1, 1); }
    }
    if (flota) this.nubeRasho(cx, sy + 24, false);
    // Envenenado (mordida de Aracnida): burbujas verdes que suben
    if (p.flags & 16777216) {
      const t = Math.floor(this.time * 12);
      for (let i = 0; i < 4; i++) { const x = cx - 7 + ((i * 5 + t) % 14), y = sy + 16 - ((t * 2 + i * 6) % 22); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 4); g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.bosque1; g.fillRect(x, y, 2, 2); }
    }
    // Aracnida sobre su tela: brillo morado bajo los pies
    if (p.flags & 33554432) this.ring(cx, cy + 6, 10, PALETA.magia, 0.9, 1);
    // Manos de rayo: chispas eléctricas alrededor de las manos y el cuerpo
    if (p.flags & 2097152) {
      const t = Math.floor(this.time * 20);
      for (let i = 0; i < 6; i++) {
        const a = hash(i, t, 7) * TAU, r = 8 + hash(i, t, 3) * 6;
        const x = Math.round(cx + Math.cos(a) * r), y = Math.round(sy + 12 + Math.sin(a) * r * 0.7);
        g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3);
        g.fillStyle = i % 3 ? PALETA.acero2 : PALETA.pergamino2; g.fillRect(x, y, 1, 1);
      }
      g.fillStyle = PALETA.acero2; g.fillRect(hx - 1, hy - 1, 3, 3); g.fillStyle = PALETA.pergamino2; g.fillRect(hx, hy, 1, 1);
    }
    // Aturdido: estrellas girando sobre la cabeza
    if (p.flags & 2048) {
      // estrellas grandes con borde (bien visibles)
      for (let i = 0; i < 4; i++) {
        const a = this.time * 6 + i * (TAU / 4);
        const x = Math.round(cx + Math.cos(a) * 11), y = Math.round(sy - 2 - sube + Math.sin(a) * 4);
        g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 1, 5, 3); g.fillRect(x - 1, y - 2, 3, 5);
        g.fillStyle = i % 2 ? PALETA.pergamino2 : PALETA.oro2; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3);
      }
    }

    // estados
    if (p.flags & 131072) { // Biteroi encendiendo el jetpack (Seba 28-10): chispas y humo bajo los pies, anillo que late
      const t = Math.floor(this.time * 20), on = Math.floor(this.time * 8) % 2;
      this.ring(cx, cy + 6, 12, PALETA.tinta, 1, 3);
      this.ring(cx, cy + 6, 12, on ? PALETA.antorcha : PALETA.oro2, 1, 1);
      for (let i = 0; i < 6; i++) {
        const x = cx - 8 + ((i * 5 + t) % 17), y = cy + 6 - ((t * 2 + i * 4) % 10);
        g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3);
        g.fillStyle = i % 3 === 0 ? PALETA.piedra3 : i % 2 ? PALETA.antorcha : PALETA.oro2; g.fillRect(x, y, 1, 1);
      }
    }
    // Kazaro (Seba 29-10)
    if (p.flags & 128) {   // Decimar: anillo de acero que gira alrededor (zona de daño)
      // Seba (28-11): como el giro de Hazak — dos estelas que barren el círculo con la lanza, en azul y blanco, y pocas llamas azules
      const r = Math.round(110 * ESC), a0 = this.time * 18;
      // Seba (28-11, V11.7): más notorio — relleno azul tenue, borde marcado que late y estelas más gruesas (todo en caché: discDither / ring / arc)
      const lat = 0.5 + 0.5 * Math.sin(this.time * 10);
      g.globalAlpha = 0.16 + 0.06 * lat; this.discDither(cx, cy - 4, r, PALETA.acero1, 2, 0);
      g.globalAlpha = 0.9; this.ring(cx, cy - 4, r, PALETA.tinta, 1, 3); g.globalAlpha = 0.6 + 0.35 * lat; this.ring(cx, cy - 4, r, PALETA.acero2, 1, 1);
      g.globalAlpha = 0.75; this.arc(cx, cy - 4, r - 4, a0, a0 + 2.4, PALETA.acero2, 5); this.arc(cx, cy - 4, r - 4, a0 + Math.PI, a0 + Math.PI + 2.4, PALETA.acero2, 5);
      g.globalAlpha = 0.5; this.arc(cx, cy - 4, r - 10, a0 + 0.6, a0 + 2.2, PALETA.acero1, 3); this.arc(cx, cy - 4, r - 10, a0 + Math.PI + 0.6, a0 + Math.PI + 2.2, PALETA.acero1, 3);
      g.globalAlpha = 1; this.arc(cx, cy - 4, r - 2, a0 + 1.3, a0 + 2.4, PALETA.pergamino2, 2); this.arc(cx, cy - 4, r - 2, a0 + Math.PI + 1.3, a0 + Math.PI + 2.4, PALETA.pergamino2, 2);
      for (let i = 0; i < 2; i++) { const a = a0 + 2.2 + i * Math.PI; this.llamasAzules(Math.round(cx + Math.cos(a) * (r - 4)), Math.round(cy - 4 + Math.sin(a) * (r - 4)), 1, 2); }
      for (let i = 0; i < 5; i++) { const a = hash(i, Math.floor(this.time * 12), 5) * TAU, d = r * (0.3 + hash(i, 2, Math.floor(this.time * 12)) * 0.7); g.fillStyle = PALETA.acero2; g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy - 4 + Math.sin(a) * d), 1, 1); }   // chispas
    }
    if (p.flags & 512) {   // Kazaro levantando la arena: fuego azul que sube a su alrededor y el borde que late
      const r = Math.round(HABILIDADES.llamaEstepa.radio * ESC), on = Math.floor(this.time * 8) % 2;
      this.ring(cx, cy, r, PALETA.tinta, 0.7, 3);
      this.ring(cx, cy, r, on ? PALETA.acero2 : PALETA.acero1, 0.7, 1);
      for (let i = 0; i < 3; i++) { const a = this.time * 4 + i * (TAU / 3); this.llamasAzules(Math.round(cx + Math.cos(a) * 12), Math.round(cy + 4 + Math.sin(a) * 6), 2, 4); }
    }
    if (p.flags & 1024) this.llamasAzules(cx, sy + 14, 4, 10);          // Fuego azul: llamas azules en el cuerpo
    // Shai: Manto de luz — malla de rombos celeste y color magia alrededor
    if (p.f2 & 128) {
      const rr = 15, yy = cy - 6, t = this.time * 2;
      this.ring(cx, yy, rr, PALETA.tinta, 1, 4);
      this.ring(cx, yy, rr, Math.floor(this.time * 4) % 2 ? PALETA.acero2 : PALETA.acero1, 1, 2);
      for (let i = 0; i < 6; i++) { const a = t + i * (TAU / 6), x = Math.round(cx + Math.cos(a) * rr), y = Math.round(yy + Math.sin(a) * rr); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = PALETA.acero2; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
      g.globalAlpha = 0.12; this.bolaPixel(cx, yy, rr - 2, PALETA.acero1); g.globalAlpha = this.alphaPj || 1;
    }
    // Dagas de Shai clavadas: dagas color magia que sobresalen del cuerpo
    if (p.f2 & 256) {
      for (let i = 0; i < 4; i++) { const x = cx - 7 + i * 5, y = sy + 10 + (i % 2) * 5; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 4, 3, 7); g.fillStyle = PALETA.carmesi2; g.fillRect(x, y - 3, 1, 4); g.fillStyle = PALETA.pergamino2; g.fillRect(x, y - 3, 1, 1); }
    }
    // Shai: Pacto de sangre o impulso tras matar — estela roja en los pies
    if ((p.f2 & 512) && meta.build.heroe === 'shai') { const t = Math.floor(this.time * 14); for (let i = 0; i < 3; i++) this.px(cx + (izq ? 8 : -8) + (izq ? 1 : -1) * ((i * 3 + t) % 8), sy + 18 + i * 2, PALETA.carmesi2); }
    // Encadenado por el Grillete de Tek'Tal: grillete de piedra en los pies
    if (p.f2 & 4) {
      const on = Math.floor(this.time * 6) % 2;
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 7, cy + 2, 15, 6);
      g.fillStyle = PALETA.piedra1; g.fillRect(cx - 6, cy + 3, 13, 4);
      g.fillStyle = on ? PALETA.antorcha : PALETA.piedra3; g.fillRect(cx - 6, cy + 3, 13, 1);
    }
    if (p.flags & 524288) { // Bomba pegada (Biteroi)
      const s = otro('bombaLob', Math.floor(this.time * 12));
      this.g.drawImage(s, cx + 4, sy + 6);
      if (Math.floor(this.time * 8) % 2) { this.px(cx + 8, sy + 5, PALETA.antorcha); }
    }

    if (p.flags & 262144) { // Bendecido
      const t = Math.floor(this.time * 10);
      for (let i = 0; i < 3; i++) this.px(sx + 4 + ((i * 6 + t) % 14), sy + 18 - ((t * 2 + i * 5) % 20), PALETA.oro2);
    }
    if (p.flags & 8192) { // Terremoto: polvo y piedritas alrededor de los pies
      const t = Math.floor(this.time * 12);
      for (let i = 0; i < 6; i++) this.px(cx - 9 + ((i * 7 + t * 3) % 19), cy + 6 + ((i + t) % 3), i % 2 ? PALETA.piedra2 : PALETA.madera2);
    }
    if (p.flags & 16384) { // Fuga: estela verde
      const t = Math.floor(this.time * 14);
      for (let i = 0; i < 4; i++) this.px(cx + (izq ? 8 : -8) + (izq ? 1 : -1) * ((i * 3 + t) % 8), sy + 8 + i * 3, PALETA.bosque2);
    }
    if (p.flags & 16) {
      const t = Math.floor(this.time * 10);
      for (let i = 0; i < 3; i++) this.px(sx + 6 + ((i * 5 + t) % 10), sy + 6 - ((t + i * 3) % 6), i % 2 ? PALETA.antorcha : PALETA.oro2);
    }
    if (p.flags & 32) { this.px(cx - 6, sy + 22, PALETA.acero2); this.px(cx + 6, sy + 22, PALETA.acero2); }
    if (p.flags & 256) { const t = Math.floor(this.time * 6) % 4; this.px(cx - 2 + t, sy - 1, PALETA.magia); this.px(cx + 2 - t, sy - 2, PALETA.magia); }
    // Seba (28-10): recién reaparecido, invulnerable: burbuja dorada que parpadea
    if (p.flags & 2) {
      const on = Math.floor(this.time * 8) % 2, yy = cy - 6;
      g.globalAlpha = 1;
      this.ring(cx, yy, 16, PALETA.tinta, 1, 4);
      this.ring(cx, yy, 16, on ? PALETA.oro2 : PALETA.pergamino2, 1, 2);
      for (let i = 0; i < 4; i++) { const a = this.time * 3 + i * (TAU / 4), x = Math.round(cx + Math.cos(a) * 16), y = Math.round(yy + Math.sin(a) * 16); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = PALETA.oro2; g.fillRect(x - 1, y - 1, 3, 3); }
      g.globalAlpha = this.alphaPj || 1;
    }
    // Maldición de Karilthal: calavera negra sobre la cabeza
    // Marcas grandes sobre la cabeza (Seba 29-10): se apilan hacia arriba (Maldición, Marca de Lire)
    { let y = sy - 30 - sube;
      if (p.flags & 4) { this.calaveraMaldita(cx, y); y -= 12; }
      if (p.flags & 65536) { this.marcaLire(cx, y); y -= 12; }
      // Seba (31-10): Mayhem — dos cuadritos grises que se rellenan: golpe (borde rojo) y aturdimiento (borde dorado); desaparecen al estar listos
      { const tm = this.timMay && this.timMay.get(p.id);
        if (tm) {
          [[tm[0], PALETA.carmesi2], [tm[1], PALETA.oro2]].forEach(([v, col], i) => {
            if (v <= 0) return;
            const x = cx - 9 + i * 10, h = Math.round(6 * (1 - v));
            g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 10, 10);
            g.fillStyle = col; g.fillRect(x, y, 8, 8);
            g.fillStyle = PALETA.noche; g.fillRect(x + 1, y + 1, 6, 6);
            g.fillStyle = PALETA.piedra2; g.fillRect(x + 1, y + 7 - h, 6, h);
          });
          y -= 12;
        } }
      // Ash: golpes de fénix que quedan (lo ven todos) y medalla del fénix en la ulti
      if (p.f3 & 512) { this.marcaOnda(cx, y + 4); y -= 12; }
      if ((p.f3 & 33554432) && p.lq > 0 && p.lq < 10) { for (let i = 0; i < p.lq; i++) this.abanicoGiro(cx - (p.lq - 1) * 4 + i * 8, y + 7, 3, -Math.PI / 2); y -= 9; }   // Lei: abanicos que quedan
      if (p.f4 & 2) {   // Jürgen (Seba 09-11): el próximo escopetazo es el potenciado — dos cartuchos rojos con brillo
        const g3 = this.g, br = 0.75 + 0.25 * Math.sin(this.time * 8);
        for (const dx of [-3, 2]) { const x = cx + dx, yy = y + 1;
          g3.fillStyle = PALETA.tinta; g3.fillRect(x - 1, yy - 1, 4, 10);
          g3.globalAlpha = br; g3.fillStyle = PALETA.carmesi2; g3.fillRect(x, yy, 2, 6); g3.fillStyle = PALETA.oro2; g3.fillRect(x, yy + 6, 2, 2); g3.globalAlpha = 1;
          g3.fillStyle = PALETA.pergamino2; g3.fillRect(x, yy, 1, 1); }
        y -= 11;
      }
      if ((p.f4 & 1) && p.lq > 0 && p.lq < 10) {   // Lire ascendida: ráfagas que le quedan (flechas verdes sobre la cabeza)
        const g2 = this.g;
        const brillo = 0.7 + 0.15 * Math.sin(this.time * 6);
        for (let i = 0; i < p.lq; i++) { const x = cx - (p.lq - 1) * 4 + i * 8, yy = y + 2;
          // Seba (09-11): halo dorado detrás de cada flecha, para que se distingan del pasto
          g2.globalAlpha = brillo; g2.fillStyle = PALETA.oro2; g2.fillRect(x - 3, yy - 2, 7, 12); g2.fillRect(x - 2, yy - 3, 5, 14);
          g2.globalAlpha = brillo * 0.5; g2.fillStyle = PALETA.pergamino2; g2.fillRect(x - 4, yy, 9, 8); g2.globalAlpha = 1;
          g2.fillStyle = PALETA.tinta; g2.fillRect(x - 1, yy - 1, 3, 9); g2.fillRect(x - 2, yy, 5, 2);
          g2.fillStyle = PALETA.bosque2; g2.fillRect(x, yy + 1, 1, 6); g2.fillStyle = PALETA.pergamino2; g2.fillRect(x, yy, 1, 1); g2.fillStyle = PALETA.bosque1; g2.fillRect(x - 1, yy + 1, 3, 1); g2.fillRect(x - 1, yy + 6, 1, 1); g2.fillRect(x + 1, yy + 6, 1, 1); }
        y -= 11;
      }
      if (p.any) y = this.pilaAnya(p, cx, y);   // Anya: marca y aciertos para el yeti
      if (p.buk) y = this.pilaBuki(p, cx, y);   // Buki (r4): dardos de la ulti, manzanas con contador, dormido
      if ((p.f3 & 67108864) && p.lq % 10 > 0) { const n = p.lq % 10; for (let i = 0; i < n; i++) { const x = cx - (n - 1) * 5 + i * 10; this.bolaPixel(x, y + 5, 3, PALETA.tinta); this.bolaPixel(x, y + 5, 2, PALETA.acero1); this.g.fillStyle = PALETA.acero2; this.g.fillRect(x - 1, y + 4, 1, 1); } y -= 10; }   // impactos que quedan
      if (p.f3 & 268435456) { const T = this.time * 6; this.arc(cx, y + 6, 5, T, T + 4, PALETA.acero2, 1); this.arc(cx, y + 6, 2, T + 2, T + 6, PALETA.pergamino2, 1); y -= 10; }   // frenado por los abanicos de Lei
      if ((p.f3 & 4194304) && p.gv > 0) { for (let i = 0; i < p.gv; i++) this.gota(cx - (p.gv - 1) * 3 + i * 6, y + 5, 1); y -= 9; }   // Vatrius: gotas de sangre en este héroe
      if ((p.f3 & 8192) && p.cq > 0) { for (let i = 0; i < p.cq; i++) this.calaveraVerde(cx - (p.cq - 1) * 5 + i * 10, y + 5, 1); y -= 11; }   // Chaos: proyectiles que quedan
      if (p.f3 & 32768) { this.llama(cx, y + 8, 0.6, 'espectro', 2); y -= 10; }   // quemadura verde   // Æthar: marcado por la Onda Rúnica (lo ven todos)
      if (p.vn > 0) {   // golpes del Vacío recibidos (cada uno pega más fuerte)
        for (let i = 0; i < Math.min(8, p.vn); i++) this.rombo(cx - (Math.min(8, p.vn) - 1) * 3 + i * 6, y + 5, 1);
        y -= 10;
      }
      if (p.rs > 0) {   // Resonancia rúnica de Æthar: acumulaciones (máx. 5)
        const x0 = cx - 12;
        this.g.fillStyle = PALETA.tinta; this.g.fillRect(x0 - 1, y + 3, 25, 4);
        for (let i = 0; i < 5; i++) { this.g.fillStyle = i < p.rs ? PALETA.acero2 : PALETA.acero0; this.g.fillRect(x0 + i * 5, y + 4, 4, 2); }
        y -= 8;
      }
      if (p.f3 & 1) {   // encantado: corazones que flotan sobre la cabeza
        for (let i = 0; i < 3; i++) { const ph = (this.time * 1.2 + i / 3) % 1, x = cx - 6 + i * 6 + Math.round(Math.sin(this.time * 5 + i) * 1.5), yy = y + 6 - Math.round(ph * 8); this.g.globalAlpha = 1 - ph * 0.6; const s = otro('corazonVario', 0); this.g.drawImage(s, x - 4, yy - 4); }
        this.g.globalAlpha = 1; y -= 12;
      }
      if (p.av > 0) {   // Acto final: acumulaciones de Vario (10 = maldición)
        const w = 2, gap = 1, tot = 10 * (w + gap) - gap, x0 = Math.round(cx - tot / 2);
        this.g.fillStyle = PALETA.tinta; this.g.fillRect(x0 - 1, y + 3, tot + 2, 4);
        for (let i = 0; i < 10; i++) { this.g.fillStyle = i < p.av ? (p.av >= 8 && Math.floor(this.time * 8) % 2 ? PALETA.pergamino2 : PALETA.magenta2) : PALETA.magenta0; this.g.fillRect(x0 + i * (w + gap), y + 4, w, 2); }
        y -= 8;
      }
      if ((p.f3 & 524288) && p.ex > 0) { for (let i = 0; i < p.ex; i++) { const x = cx - (p.ex - 1) * 5 + i * 10, yy = y + 4 + Math.round(Math.sin(this.time * 6 + i * 2) * 1); this.g.save(); this.g.translate(x, yy); this.g.scale(2, 2); this.gota(0, 0, 1); this.g.restore(); } y -= 2; y -= 12; }   // Vatrius: cargas de la Sed de sangre
      if ((p.f2 & 33554432) && p.ex > 0) { for (let i = 0; i < p.ex; i++) this.llama(cx - (p.ex - 1) * 5 + i * 10, y + 6, 0.8, 'rojo', i * 2.3); y -= 14; }
      if (p.f2 & 536870912) this.medallaFenix(cx + (izq ? 10 : -10), y + 2 + Math.round(Math.sin(this.time * 4) * 1.5), 1.6); }

    if (this._oroCortePippin) { const f = this._oroCortePippin; this._oroCortePippin = null; f(); }   // Pippin: el oro pinta el cuerpo, no la barra ni el nombre
    // barra de vida y nombre
    // Barra de vida con el número de vida dentro (estilo Brawl Stars)
    const bw = 26, bh = 7, by = sy - 4, bx = Math.round(cx - bw / 2);
    g.fillStyle = PALETA.tinta; g.fillRect(bx - 1, by - 5, bw + 2, bh + 2);
    g.fillStyle = PALETA.carmesi0; g.fillRect(bx, by - 4, bw, bh);
    const eB = (p.pes || 0) & 127, eH = ((p.pes || 0) >> 7) & 127;   // Parts (r2): escudo verde (básicos) y morado (habilidades) en la barra
    const totalB = Math.max(p.mh, p.hp + (p.esc || 0) + eB + eH);   // con escudo, la barra se reparte entre vida y escudo
    const pct = Math.max(0, Math.min(1, p.hp / totalB));
    // Seba (28-10): barra verde para ti y tus aliados, roja para los enemigos (el aro de los pies sigue marcando el equipo)
    const aliadoB = isMe || (eq && this.equipos && eq === this.equipos[this.myId]);
    const colVida = aliadoB ? PALETA.bosque1 : PALETA.carmesi1;
    g.fillStyle = colVida; g.fillRect(bx, by - 4, Math.round(bw * pct), bh);
    g.fillStyle = aliadoB ? PALETA.bosque2 : PALETA.carmesi2; g.fillRect(bx, by - 4, Math.round(bw * pct), 1);
    if (p.esc > 0) { const x0 = bx + Math.round(bw * pct), w = Math.max(1, Math.round(bw * p.esc / totalB)); g.fillStyle = PALETA.pergamino2; g.fillRect(x0, by - 4, Math.min(w, bx + bw - x0), bh); g.fillStyle = PALETA.bosque2; g.fillRect(x0, by + bh - 5, Math.min(w, bx + bw - x0), 1); }
    if (eB + eH > 0) {
      let x0 = bx + Math.round(bw * Math.min(1, (p.hp + (p.esc || 0)) / totalB));
      for (const [v, c] of [[eB, PALETA.bosque2], [eH, PALETA.magia]]) { if (!v) continue; const w = Math.max(1, Math.round(bw * v / totalB)), ww = Math.min(w, bx + bw - x0); if (ww > 0) { g.fillStyle = c; g.fillRect(x0, by - 4, ww, bh); g.fillStyle = PALETA.pergamino2; g.fillRect(x0, by - 4, ww, 1); } x0 += w; }
    }
    const escT = (p.esc || 0) + eB + eH;
    if (!meta.muneco) this.cifra(String(Math.max(0, Math.ceil(p.hp))) + (escT > 0 ? '+' + escT : ''), PALETA.pergamino2, cx, by - 5);
    else {   // Seba (09-11): conteo de daño de 10 s desde el primer golpe; al terminar muestra el total unos segundos
      g.fillStyle = PALETA.noche; g.fillRect(bx, by - 4, bw, bh);
      const fin = p.mfin >= 0, txt = fin ? 'TOTAL ' + p.mfin : p.mseg > 0 ? p.mcuenta + ' / ' + p.mseg + 's' : 'DANO 10s';
      const tt = texto(txt, fin ? PALETA.oro2 : p.mseg > 0 ? PALETA.pergamino2 : PALETA.piedra3);
      g.fillStyle = PALETA.tinta; g.fillRect(Math.round(cx - tt.width / 2) - 2, by - 6, tt.width + 4, tt.height + 2);
      g.drawImage(tt, Math.round(cx - tt.width / 2), by - 5);
    }
    // Cargas del ataque: 3 segmentos naranjos bajo la vida (solo las propias, como en Brawl Stars)
    if (isMe && p.cargas !== undefined) {
      const nC = HEROES[meta.build.heroe]?.cargas || CONFIG.CARGAS;   // Gaia: 2 cargas
      const seg = 5, gap = 1, total = nC * seg + (nC - 1) * gap, x0 = Math.round(cx - total / 2);
      g.fillStyle = PALETA.tinta; g.fillRect(x0 - 1, by + 3, total + 2, 3);   // justo bajo la barra de vida
      for (let i = 0; i < nC; i++) {
        const lleno = Math.max(0, Math.min(1, p.cargas - i));
        const x = x0 + i * (seg + gap);
        g.fillStyle = PALETA.noche; g.fillRect(x, by + 4, seg, 1);
        g.fillStyle = lleno >= 1 ? PALETA.antorcha : PALETA.oro0;
        g.fillRect(x, by + 4, Math.round(seg * lleno), 1);
      }
    }
    // Ulti lista: brillo dorado alrededor del nombre
    if (p.ulti >= 1 && !(p.cd[3] > 0) && Math.floor(this.time * 4) % 2) this.ring(cx, cy - 4, 15, PALETA.oro2, 0.5);
    const colNombre = isMe ? PALETA.oro2 : eq ? (eq === 'A' ? PALETA.acero2 : PALETA.carmesi2) : PALETA.pergamino2;
    if (isMe || !/^Bot /.test(meta.name)) { const nombre = texto(meta.name, colNombre); g.drawImage(nombre, cx - (nombre.width >> 1), by - 13); }   // overhaul: los bots van sin nombre, así las barras no se tapan
    this.iconosStatus(p.flags, cx, by - 20);
    if (p.hm & 2) this.statusPrisaHamsa(cx, by - 30, p.hmN || 1);   // Hamsa: más rápido por el rayo — sobre el nombre (Seba 05-12)
    if (p.ak & 16) this.statusProvocadoArkion(cx, by - 30);   // Arkion: provocado — yelmo sobre el nombre (Seba 03-12: antes quedaba tapado)
    if (isMe && (p.flags & 8)) {
      const t = texto('OCULTO', PALETA.bosque2);
      g.drawImage(t, cx - (t.width >> 1), by - 20);
    }
  }

  // Arena de entrenamiento (Seba 09-11): muñeco de paja sobre un poste, con saco, cuerdas y ojos cosidos
  spriteMuneco() {
    if (this._muneco) return this._muneco;
    const filas = [
      '.........cccc.........', '........cCCCCc........', '.......cCCxCxCc.......', '.......cCCCCCCc.......', '.......cCCssCCc.......', '........cCCCCc........',
      '.........cmmc.........', '....cccccCCCCccccc....', '...cCCCCCCCCCCCCCCc...', '...cCCmCCCCCCCCmCCc...', '....cc.cCCCCCCc.cc....', '.......cCmmmmCc.......',
      '.......cCCCCCCc.......', '.......cCCCCCCc.......', '.......cCmmmmCc.......', '........cCCCCc........', '.........cmmc.........', '..........mm..........',
      '..........mm..........', '..........mm..........', '........mmmmmm........', '.......mmmmmmmm.......'];
    const col = { c: PALETA.tinta, C: PALETA.oro1, x: PALETA.carmesi1, s: PALETA.madera1, m: PALETA.madera2 };
    const cv = document.createElement('canvas'); cv.width = 22; cv.height = filas.length; const cg = cv.getContext('2d');
    filas.forEach((f, y) => [...f].forEach((ch, x) => { if (col[ch]) { cg.fillStyle = col[ch]; cg.fillRect(x, y, 1, 1); } }));
    return (this._muneco = cv);
  }
  esAliado(owner) { return owner === this.myId || !!(this.equipos && this.equipos[owner] && this.equipos[owner] === this.equipos[this.myId]); }

  // Ruinas de la Arena de la estepa: 6 columnas rotas en el borde, con llamas verdes
  columnasArena(u) {
    return [0, 1, 2, 3, 4, 5].map(i => { const a = (i / 6) * TAU + 0.5; const R = HABILIDADES.llamaEstepa.radio; return { x: u.x + Math.cos(a) * R, y: u.y + Math.sin(a) * R, i, alto: [14, 9, 12, 7, 13, 10][i] }; });
  }
  // Seba (29-10): columnas antiguas rotas — base ancha, fuste con estrías y luz lateral, grietas, musgo, cima quebrada y escombros; llama verde encima
  drawColumna(c) {
    const X0 = Math.round(this.gx(c.x)), Y0 = Math.round(this.gy(c.y)), h = c.alto + 6, s = c.i, top0 = Y0 - 3 - h;
    // Seba (07-12, rendimiento): la columna (piedra, grietas, musgo) se guarda como imagen; solo la llama se anima
    this.formaEn(`colArena|${s}|${h}`, 22, h + 10, (g) => { const x = 10, y = h + 5;
    const caja = (x0, y0, w, hh, col) => { g.fillStyle = col; g.fillRect(x0, y0, w, hh); };
    // escombros a los pies
    for (let i = 0; i < 3; i++) { const ex = x - 8 + Math.round(hash(i, s, 4) * 16), ey = y + 1 + (i % 2); caja(ex - 1, ey - 1, 4, 3, PALETA.tinta); caja(ex, ey, 2, 1, i % 2 ? PALETA.piedra2 : PALETA.piedra1); }
    // base escalonada
    caja(x - 7, y - 3, 15, 5, PALETA.tinta); caja(x - 6, y - 2, 13, 3, PALETA.piedra1); caja(x - 6, y - 2, 13, 1, PALETA.piedra2);
    // fuste
    const top = y - 3 - h;
    caja(x - 5, top - 1, 11, h + 1, PALETA.tinta);
    caja(x - 4, top, 9, h, PALETA.piedra2);
    caja(x - 4, top, 2, h, PALETA.piedra3);                 // luz
    caja(x + 3, top, 2, h, PALETA.piedra1);                 // sombra
    for (const sx of [-1, 1]) caja(x + sx, top + 1, 1, h - 2, PALETA.piedra1);   // estrías
    // grietas
    let gx = x + (s % 3) - 1, gy = top + 2;
    for (let i = 0; i < Math.floor(h / 3); i++) { caja(gx, gy, 1, 2, PALETA.tinta); gx += (hash(i, s, 9) > 0.5 ? 1 : -1); gy += 2; if (gx < x - 3 || gx > x + 3) break; }
    // cima quebrada (dientes irregulares)
    for (let i = 0; i < 9; i++) { const d = Math.round(hash(i, s, 2) * 3); if (d) caja(x - 4 + i, top, 1, d, PALETA.tinta); }
    // musgo en la base del fuste
    for (let i = 0; i < 4; i++) caja(x - 4 + Math.round(hash(i, s, 6) * 8), y - 4 - (i % 2), 2, 1, i % 2 ? PALETA.bosque1 : PALETA.bosque0);
    }, X0 - 10, Y0 - h - 5);
    this.llama(X0, top0 + 1, 1.35 + 0.15 * Math.sin(this.time * 2 + s), 'verde', s * 3.1);
  }

  // Seba (29-10): status negativos como íconos chicos sobre la cabeza (máx. 4, sin recuadro, para no ensuciar la pantalla)
  iconosStatus(flags, cx, y) {
    const I = ICONOS_STATUS.filter(s => flags & s.bit).slice(0, 4);
    if (!I.length) return;
    const g = this.g, x0 = Math.round(cx - (I.length * 6 - 1) / 2), pal = { k: PALETA.tinta, a: PALETA.acero2, A: PALETA.acero1, f: PALETA.antorcha, y: PALETA.oro2, v: PALETA.magia, l: PALETA.bosque2, q: PALETA.pergamino2, e: PALETA.carmesi2 };
    g.globalAlpha = 0.85;
    I.forEach((s, i) => { for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) { const ch = s.f[r][c]; if (ch !== '.') { g.fillStyle = pal[ch]; g.fillRect(x0 + i * 6 + c, y + r, 1, 1); } } });
    g.globalAlpha = this.alphaPj || 1;
  }

  // Llamas azules (Kazaro): n llamitas que suben alrededor de (cx, cy)
  // Seba (29-10): llamas hechas de bolas que laten (misma técnica que la nube de Rasho), con contorno, capas de color y chispa en la punta.
  // (cx, cy) = base de la llama; k = tamaño (1 ≈ 10 px de alto); color 'azul' o 'verde'
  llama(cx, cy, k, color = 'azul', seed = 0) {
    // Seba (07-12, rendimiento): cada llama era ~20 bolas por cuadro; ahora se guarda como imagen por color, tamaño y fase
    // (todas las ondas son múltiplos de 0,1, así que se repiten cada 20π: 64 fases cubren el ciclo). La chispa se dibuja aparte.
    const u = this.time * 9 + seed, PER = 20 * Math.PI, NF = 64;
    const kq = Math.max(0.05, Math.round(k * 20) / 20), fi = Math.floor((((u % PER) + PER) % PER) / PER * NF) % NF, T = fi * PER / NF;
    const B = [[0, 0, 3], [0, -2.6, 2.7], [0, -5, 2.1], [0, -7.2, 1.5], [0, -9, 0.9]].map(([x, y, r], i) => [
      Math.round((x + Math.sin(T * 0.8 + i * 1.3) * i * 0.45) * kq), Math.round(y * kq * (1 + Math.sin(T * 1.1) * 0.08)), Math.max(1, Math.round((r + Math.sin(T * 1.7 + i) * 0.35) * kq))]);
    let x0 = 0, x1 = 0, y0 = 0, y1 = 0;
    for (const [x, y, r] of B) { x0 = Math.min(x0, x - r - 1); x1 = Math.max(x1, x + r + 1); y0 = Math.min(y0, y - r - 1); y1 = Math.max(y1, y + r + 2); }
    const C = this._llamas || (this._llamas = new Map()), key = color + kq + '|' + fi;
    let cv = C.get(key);
    if (!cv) {
      if (C.size > 1400) { let n = 460; for (const q of C.keys()) { if (n-- <= 0) break; C.delete(q); } }   // Seba (22-12): se va el tercio más viejo; borrar todo daba un tirón
      const w = x1 - x0 + 1, h = y1 - y0 + 1;
      cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : Object.assign(document.createElement('canvas'), { width: w, height: h });
      const P = color === 'espectro' ? [PALETA.espectro0, PALETA.espectro1, PALETA.espectro2, PALETA.pergamino2] : color === 'rojo' ? [PALETA.carmesi0, PALETA.carmesi1, PALETA.carmesi2, PALETA.oro2] : color === 'verde' ? [PALETA.bosque0, PALETA.bosque1, PALETA.bosque2, PALETA.pergamino2] : color === 'magma' ? [PALETA.carmesi0, PALETA.carmesi1, PALETA.antorcha, PALETA.oro2] : color === 'magia' ? [PALETA.noche, PALETA.magia, PALETA.carmesi2, PALETA.pergamino2] : [PALETA.acero0, PALETA.acero1, PALETA.acero2, PALETA.pergamino2];
      const cg = cv.getContext('2d'), bola = (x, y, r, col) => { cg.fillStyle = col; for (let dy = -r; dy <= r; dy++) { const ww = Math.round(Math.sqrt(r * r - dy * dy)); cg.fillRect(x - x0 - ww, y - y0 + dy, ww * 2 + 1, 1); } };
      for (const [x, y, r] of B) bola(x, y, r + 1, PALETA.tinta);
      for (const [x, y, r] of B) bola(x, y, r, P[0]);
      for (const [x, y, r] of B) bola(x, y + 1, Math.max(1, r - 1), P[1]);
      for (const [x, y, r] of B.slice(0, 3)) bola(x, y + 1, Math.max(1, Math.round(r * 0.55)), P[2]);
      bola(B[0][0], B[0][1], Math.max(1, Math.round(kq)), P[3]);   // corazón blanco
      cv._ox = x0; cv._oy = y0; cv._P2 = P[2]; C.set(key, cv);
    }
    cx = Math.round(cx); cy = Math.round(cy);
    this.g.drawImage(cv, cx + cv._ox, cy + cv._oy);
    const ch = Math.floor(u * 0.9) % 4;   // chispa que se suelta de la punta
    if (ch < 2) { const x = cx + B[4][0], sy = cy + B[4][1] - 2 - ch * 2; this.g.fillStyle = PALETA.tinta; this.g.fillRect(x - 1, sy - 1, 3, 3); this.g.fillStyle = cv._P2; this.g.fillRect(x, sy, 1, 1); }
  }

  // n llamas chicas repartidas en un ancho (compatibilidad con los usos de antes)
  // Seba (07-12): skin «Marea» de Smok (de agua) — mientras this._agua está activo, el humo se dibuja como agua
  esAguaSmok(id) { const m = this.metaVista && id !== undefined && id !== null ? this.metaVista.get(id) : null; return !!(m && m.build && m.build.heroe === 'smok' && m.build.skin === 'marea'); }
  hayAguaSmok() { if (!this.metaVista) return false; for (const m of this.metaVista.values()) if (m.build && m.build.heroe === 'smok' && m.build.skin === 'marea') return true; return false; }
  cAgua(c) { if (!this._agua) return c; return c === PALETA.tinta ? PALETA.marea0 : c === PALETA.noche ? PALETA.marea1 : c === PALETA.piedra0 ? PALETA.marea2 : c === PALETA.piedra1 ? PALETA.pergamino2 : c; }
  // Smok: jirón de humo negro (capas oscuras, borde gris)
  humoNegro(x, y, r) {   // V9.1: cacheado por radio
    x = Math.round(x); y = Math.round(y); r = Math.max(1, Math.round(r));
    this.formaEn((this._agua ? 'hnA' : 'hn') + r, 2 * r + 2, 2 * r + 2, (gg) => {
      const bola = (cx, cy, rr, col) => { gg.fillStyle = col; for (let dy = -rr; dy <= rr; dy++) { const w = Math.round(Math.sqrt(rr * rr - dy * dy)); gg.fillRect(cx - w, cy + dy, w * 2 + 1, 1); } };
      bola(r, r, r, this.cAgua(PALETA.piedra0)); bola(r, r, Math.max(1, r - 1), this.cAgua(PALETA.noche)); if (r >= 3) bola(r + 1, r + 1, r - 2, this.cAgua(PALETA.tinta));
    }, x - r, y - r);
  }
  // Smok (Seba 16-11): sombra de humo — solo se ven los ojos; el humo sube de la cabeza y los hombros y la parte de abajo se deshace
  dibujaSmok(p, cx, cy, izq, moviendo, sube, alfa = 1, sm = 0, agua) {
    const g = this.g, T = this.time, seed = (p.id && p.id.length) || 3;
    if (agua === undefined) agua = this.esAguaSmok(p.id); const aguaAntes = this._agua; this._agua = agua;   // skin Marea
    const lx = cx - 13, ly = cy + 8 - 25 - sube, X = (x) => lx + (izq ? 26 - x : x);   // Seba (16-11): lienzo 27×26
    g.globalAlpha = alfa;
    if (sm & 8) { g.globalAlpha = alfa * 0.4; this.discDither(cx, cy - 10, 18, this.cAgua(PALETA.tinta), 2, Math.floor(T * 8)); g.globalAlpha = alfa; }   // Ocaso: aura negra
    // Seba (16-11): más humo — nubes negras con la textura del polvo de Vario / la nube de Rasho detrás del cuerpo
    const nubes = [[3, 12, 3], [23, 12, 3], [6, 18, 3], [20, 18, 3], [13, 22, 4], [9, 23, 3], [17, 23, 3], [13, 2, 2]];
    for (let i = 0; i < nubes.length; i++) { const [sx0, sy0, rr] = nubes[i], w = Math.sin(T * 1.6 + i * 1.3 + seed); g.globalAlpha = alfa * 0.85; this.nubeHumo(X(sx0) + Math.round(w * 1.5), ly + sy0 + Math.round(Math.cos(T * 1.3 + i) * 1), rr + (w > 0.6 ? 1 : 0), i + seed); }
    // la parte de abajo se deshace en humo
    for (let i = 0; i < 6; i++) { const ph = (T * 0.8 + i / 6) % 1, x = cx + Math.round(Math.sin(T * 2 + i * 1.7 + seed) * 7) + (i - 2.5) * 2, y = cy + 2 + Math.round(ph * 7); g.globalAlpha = alfa * 0.85 * (1 - ph); this.nubeHumo(x, y, 3 - Math.round(ph * 2), i + 7); }
    g.globalAlpha = alfa;
    const frS = moviendo ? Math.floor(T * 5) % 2 : 0; if (agua) g.drawImage(smokAguaGrande(frS)[izq ? 'izq' : 'der'], lx, ly); else this.cuerpoT4(p, 'smok', () => smokGrande(frS)[izq ? 'izq' : 'der'], frS, lx, ly, izq, this.swing.get(p.id));
    if (agua) { for (let i = 0; i < 6; i++) { const ph = (T * 0.9 + i / 6) % 1, x = X([12, 10, 15, 6, 19, 13][i]) + Math.round(Math.sin(T * 2 + i) * 1), y = ly + 9 + Math.round(ph * 10); g.globalAlpha = alfa * (0.8 - ph * 0.6); g.fillStyle = i % 2 ? PALETA.pergamino2 : PALETA.marea2; g.fillRect(x, y, 1, 2); } g.globalAlpha = alfa; }   // brillos que corren por dentro del agua
    // jirones que suben de la cabeza, los hombros y los brazos
    for (let i = 0; i < 10; i++) { const ph = (T * 0.7 + i / 10) % 1, sx0 = [13, 4, 22, 8, 18, 12, 2, 24, 10, 16][i], sy0 = [1, 9, 9, 8, 8, 0, 16, 16, 12, 12][i], x = X(sx0) + Math.round(Math.sin(T * 3 + i * 2) * 1.5), y = ly + sy0 - Math.round(ph * 12); g.globalAlpha = alfa * 0.8 * (1 - ph); g.fillStyle = i % 3 === 0 ? this.cAgua(PALETA.piedra1) : i % 2 ? this.cAgua(PALETA.piedra0) : this.cAgua(PALETA.noche); const q = ph < 0.5 ? 2 : 1; g.fillRect(x, y, q, q); }
    // ojos hundidos que brillan desde adentro (cuencas más negras, brillo cian y un punto blanco)
    const k = (Math.sin(T * 4 + seed) + 1) / 2, e1 = X(14), e2 = X(17), ey = ly + 5;
    g.globalAlpha = alfa; g.fillStyle = this.cAgua(PALETA.tinta); g.fillRect(Math.min(e1, e2) - 1, ey - 1, Math.abs(e2 - e1) + 3, 3);
    g.globalAlpha = alfa * (0.25 + 0.35 * k); g.fillStyle = PALETA.espectro1; for (const ex of [e1, e2]) { g.fillRect(ex - 1, ey, 3, 1); g.fillRect(ex, ey - 1, 1, 3); }   // brillo chico alrededor de cada ojo
    g.globalAlpha = alfa; g.fillStyle = PALETA.espectro1; g.fillRect(e1, ey, 1, 1); g.fillRect(e2, ey, 1, 1);
    g.fillStyle = k > 0.5 || (sm & 8) ? PALETA.pergamino2 : PALETA.espectro2; g.fillRect(e1, ey, 1, 1); g.fillRect(e2, ey, 1, 1);
    if (sm & 8) for (let i = 0; i < 3; i++) { g.globalAlpha = alfa * (1 - i / 3); g.fillStyle = PALETA.espectro2; g.fillRect(e1 - (izq ? -1 : 1) * (i + 1), ey, 1, 1); g.fillRect(e2 - (izq ? -1 : 1) * (i + 1), ey, 1, 1); }
    g.globalAlpha = 1; this._agua = aguaAntes;
  }
  // Smok hundido: lo que se ve es un círculo negro que se mueve (los aliados además lo ven tenue)
  dibujaHundido(p, cx, cy, aliado) {
    const g = this.g, T = this.time, aguaAntes = this._agua; this._agua = this.esAguaSmok(p.id);   // skin Marea: un charco azul que se desliza
    g.globalAlpha = 0.85; this.discDither(cx, cy + 4, 8, this.cAgua(PALETA.tinta), 1, 0); g.globalAlpha = 0.6; this.discDither(cx, cy + 4, 10, this.cAgua(PALETA.noche), 2, Math.floor(T * 6)); g.globalAlpha = 1;   // Seba (16-11): 20% más chico
    this.ring(cx, cy + 4, 9, this.cAgua(PALETA.tinta), 1, 2);
    for (let i = 0; i < 4; i++) { const ph = (T * 1.2 + i / 4) % 1, b = i * TAU / 4 + T; g.globalAlpha = 0.8 * (1 - ph); this.humoNegro(cx + Math.cos(b) * 7, cy + 2 + Math.sin(b) * 3 - ph * 7, 2); }
    g.globalAlpha = 1;
    this._agua = aguaAntes;
    if (aliado) this.dibujaSmok(p, cx, cy, false, true, 0, 0.3, 0);
  }
  // Smok: Ocaso — en la pantalla de un enemigo, todo oscuro menos un círculo alrededor de su héroe
  // Rin: espada espiritual magenta (Seba 17-11 r2: más robusta, con aura y luces para que se note que es interactiva). x, y = pie de la hoja
  espadaEspiritu(x, y, h = 14, alfa = 1, fase = 0) {
    const g = this.g, T = this.time; x = Math.round(x); y = Math.round(y);
    const k = (Math.sin(T * 5 + fase) + 1) / 2;
    // aura en la base: óvalo que late
    g.globalAlpha = alfa * (0.25 + 0.25 * k); this.discDither(x, y + 1, 6 + Math.round(k * 2), PALETA.magenta1, 2, Math.floor(T * 6 + fase)); 
    g.globalAlpha = alfa * (0.5 + 0.4 * k); this.ring(x, y + 1, 5 + Math.round(k * 2), PALETA.magenta2, 1, 1);
    // halo alrededor de la hoja
    g.globalAlpha = alfa * (0.25 + 0.2 * k); g.fillStyle = PALETA.magenta2; g.fillRect(x - 3, y - h - 3, 7, h + 4);
    g.globalAlpha = alfa;
    g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - h - 1, 5, h + 2); g.fillRect(x - 1, y - h - 2, 3, 1);
    g.fillStyle = PALETA.magenta0 || PALETA.magenta1; g.fillRect(x - 1, y - h, 3, h);
    g.fillStyle = PALETA.magenta1; g.fillRect(x - 1, y - h, 2, h); g.fillStyle = PALETA.magenta2; g.fillRect(x, y - h, 1, h);
    g.fillStyle = PALETA.pergamino2; g.fillRect(x, y - h, 1, Math.max(2, h >> 2)); g.fillRect(x, y - h - 1, 1, 1);
    // guarda ancha, empuñadura y pomo de luz
    g.fillStyle = PALETA.tinta; g.fillRect(x - 4, y - 5, 9, 3); g.fillRect(x - 1, y - 3, 3, 4);
    g.fillStyle = PALETA.oro2; g.fillRect(x - 3, y - 4, 7, 1); g.fillStyle = PALETA.magenta2; g.fillRect(x, y - 2, 1, 2);
    // destello que recorre la hoja y chispas que suben
    const sy = y - Math.round(((T * 1.5 + fase * 0.3) % 1) * h); g.fillStyle = PALETA.pergamino2; g.fillRect(x - 1, sy, 3, 1);
    for (let i = 0; i < 2; i++) { const ph = (T * 0.9 + i * 0.5 + fase * 0.17) % 1; g.globalAlpha = alfa * (1 - ph); g.fillStyle = i ? PALETA.magenta2 : PALETA.pergamino2; g.fillRect(x + (i ? 3 : -3), y - Math.round(ph * (h + 6)), 1, 1); }
    g.globalAlpha = 1;
  }
  // Rin: espada espiritual horizontal que flota (ulti y proyectil). x, y = centro; ang = hacia dónde apunta la punta; alt = altura sobre el suelo
  espadaFlotante(x, y, ang, len = 14, alfa = 1, alt = 8, fase = 0, aplana = 0.6) {
    const g = this.g, T = this.time, ca = Math.cos(ang), sa = Math.sin(ang) * aplana;
    const k = (Math.sin(T * 6 + fase) + 1) / 2, oy = Math.round(Math.sin(T * 3 + fase) * 1.5);
    const P = (t, o = 0) => [Math.round(x + ca * t - sa / 0.6 * 0 + (-sa) * o), Math.round(y - alt + oy + sa * t + ca * o)];
    // sombra en el suelo
    g.globalAlpha = alfa * 0.35; g.fillStyle = PALETA.tinta; for (let t = -len / 2; t <= len / 2; t += 1) g.fillRect(Math.round(x + ca * t), Math.round(y + 2 + sa * t), 1, 1);
    // halo
    g.globalAlpha = alfa * (0.3 + 0.25 * k); g.fillStyle = PALETA.magenta2; for (let t = -len / 2 - 2; t <= len / 2 + 2; t += 1) { const [px, py] = P(t); g.fillRect(px - 2, py - 2, 5, 5); }
    g.globalAlpha = alfa;
    g.fillStyle = PALETA.tinta; for (let t = -len / 2 - 1; t <= len / 2 + 1; t += 1) { const [px, py] = P(t); g.fillRect(px - 1, py - 1, 3, 3); }
    for (let t = -len / 2 + 4; t <= len / 2; t += 1) { const [px, py] = P(t); g.fillStyle = PALETA.magenta1; g.fillRect(px, py, 1, 1); }
    for (let t = len / 2 - 4; t <= len / 2; t += 1) { const [px, py] = P(t); g.fillStyle = PALETA.pergamino2; g.fillRect(px, py, 1, 1); }
    // guarda (perpendicular) y pomo
    for (let o = -3; o <= 3; o++) { const [px, py] = P(-len / 2 + 3, o); g.fillStyle = PALETA.tinta; g.fillRect(px - 1, py - 1, 3, 3); }
    for (let o = -2; o <= 2; o++) { const [px, py] = P(-len / 2 + 3, o); g.fillStyle = PALETA.oro2; g.fillRect(px, py, 1, 1); }
    { const [px, py] = P(-len / 2); g.fillStyle = PALETA.magenta2; g.fillRect(px, py, 1, 1); }
    // destello que recorre la hoja
    { const [px, py] = P(-len / 2 + 4 + ((T * 2 + fase * 0.2) % 1) * (len - 4)); g.fillStyle = PALETA.pergamino2; g.fillRect(px - 1, py, 3, 1); }
    g.globalAlpha = 1;
  }
  // Rin (Seba 17-11): esgrimista; el cuerpo no se mueve (solo los pies), la rapiera en la mano de adelante, en guardia
  // Ann: paraguas abierto — cúpula azul con varillas, borde de encaje crema y puntera dorada; ang = hacia dónde apunta la cúpula; giro = rota las franjas
  paraguas(cx, cy, R, ang, giro = 0, alfa = 1, mango = null) {
    const g = this.g, ca = Math.cos(ang), sa = Math.sin(ang), H = R * 0.6, B = Math.ceil(R + 2);
    g.globalAlpha = alfa;
    // mango (hacia atrás) con gancho
    const ml = mango == null ? R * 0.9 : mango, hx = Math.round(cx - ca * ml), hy = Math.round(cy - sa * ml);
    this.linea(cx, cy, hx, hy, PALETA.tinta, 0, 0, 3); this.linea(cx, cy, hx, hy, PALETA.madera2, 0, 0, 1);
    g.fillStyle = PALETA.madera2; g.fillRect(hx - 1 + Math.round(-sa * 2), hy - 1 + Math.round(ca * 2), 2, 2);
    // Seba (05-12, rendimiento): la tela se guarda como imagen por tamaño, ángulo (64 posiciones) y giro (6); antes era un rectángulo por píxel en cada cuadro
    const qA = ((Math.round(ang / TAU * 64) % 64) + 64) % 64, qG = ((Math.round(giro * 3) % 6) + 6) % 6;
    { const ang = qA * TAU / 64, giro = qG / 3, ca = Math.cos(ang), sa = Math.sin(ang);
      this.formaEn(`parag${Math.round(R * 2)}|${qA}|${qG}`, B * 2 + 1, B * 2 + 1, (cg) => {
        for (let y = -B; y <= B; y++) for (let x = -B; x <= B; x++) {
          const u = x * ca + y * sa, v = -x * sa + y * ca;   // u: hacia la punta; v: a lo ancho
          if (u < 0 || Math.abs(v) > R) continue;
          const lim = H * Math.sqrt(Math.max(0, 1 - (v / R) * (v / R)));
          if (u > lim + 0.8) continue;
          let col;
          if (u > lim - 0.6 || Math.abs(v) > R - 0.8) col = PALETA.tinta;
          else if (u < 1.6) col = (Math.floor(v + 50) % 3 === 0) ? PALETA.tinta : PALETA.pergamino2;   // encaje
          else { const sec = Math.floor(((v / R) + 1) * 3 + giro) % 2; col = sec ? PALETA.acero1 : PALETA.acero0; if (u > lim - 2) col = PALETA.acero2; }
          cg.fillStyle = col; cg.fillRect(B + x, B + y, 1, 1);
        }
      }, Math.round(cx) - B, Math.round(cy) - B); }
    g.fillStyle = PALETA.oro2; g.fillRect(Math.round(cx + ca * (H + 1)) - 1, Math.round(cy + sa * (H + 1)) - 1, 2, 2);   // puntera
    g.globalAlpha = 1;
  }
  // Xerxius: báculo retorcido con gema dorada (alto: levantado al canalizar)
  baculo(x, yTop, yBot, brillo, runas) {
    const g = this.g, T = this.time;
    for (let y = yTop + 6; y <= yBot; y++) { const dx = Math.round(Math.sin(y * 0.5) * 0.8); g.fillStyle = PALETA.tinta; g.fillRect(x - 2 + dx, y, 4, 1); g.fillStyle = (y % 3) ? PALETA.madera1 : PALETA.madera2; g.fillRect(x - 1 + dx, y, 2, 1); }
    // marco del rombo y gema
    g.fillStyle = PALETA.tinta; g.fillRect(x - 4, yTop - 1, 9, 9); g.fillStyle = PALETA.madera2; g.fillRect(x - 3, yTop, 7, 7);
    g.fillStyle = PALETA.bosque1; g.fillRect(x - 2, yTop + 1, 5, 5);
    g.fillStyle = PALETA.oro2; g.fillRect(x - 1, yTop + 1, 3, 5); g.fillRect(x - 2, yTop + 2, 5, 3); g.fillStyle = PALETA.pergamino2; g.fillRect(x, yTop + 2, 1, 1);
    const k = (Math.sin(T * 5) + 1) / 2, b = Math.max(0.25, brillo);
    g.globalAlpha = (0.2 + 0.25 * k) * b * 1.6; this.discDither(x, yTop + 3, 7 + Math.round(b * 4), PALETA.oro2, 2, Math.floor(T * 8)); g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) { const ph = (T * 0.9 + i / 3) % 1; g.globalAlpha = (1 - ph) * b; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.bosque2; g.fillRect(Math.round(x - 5 + i * 5 + Math.sin(T * 3 + i) * 2), Math.round(yTop + 3 - ph * 12), 1, 1); }
    g.globalAlpha = 1;
    if (runas) for (let i = 0; i < 6; i++) { const a = T * 4 + i * TAU / 6; g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.oro2; g.fillRect(Math.round(x + Math.cos(a) * 9), Math.round(yTop + 3 + Math.sin(a) * 4), 2, 1); }
  }
  // Xerxius (Seba 22-11): mago druida; el cuerpo no se mueve (solo los pies); báculo en la mano de adelante
  // Biteroi (Seba 24-11, V10.4): científico calvo y dañado; la bomba con mecha en la mano (la lanza en el básico y aparece otra)
  dibujaBiteroi(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time;
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 6) % 4];
    const lx = cx - 10, ly = cy + 8 - 22 - sube, X = (x) => lx + (izq ? 21 - x : x);
    g.drawImage(biteroiGrande(fr)[izq ? 'izq' : 'der'], lx, ly);
    let ver = true, alza = 0;
    if (sw && sw.t > 0) { const t = 1 - Math.max(0, sw.t) / (sw.T || 0.25); if (t < 0.35) alza = Math.round(t / 0.35 * 5); else if (t < 0.8) ver = false; }   // la levanta, la lanza y saca otra
    if (!ver) return;
    const bx = X(18), by = ly + 16 - alza;   // en la mano de adelante
    this.formaEn('bombaBit', 9, 9, (k) => {
      k.fillStyle = PALETA.tinta; k.fillRect(3, 1, 3, 1); k.fillRect(2, 2, 5, 1); k.fillRect(1, 3, 7, 4); k.fillRect(2, 7, 5, 1); k.fillRect(3, 8, 3, 1);   // bomba redonda
      k.fillStyle = PALETA.piedra0; k.fillRect(3, 2, 3, 1); k.fillRect(2, 3, 5, 4); k.fillRect(3, 7, 3, 1);
      k.fillStyle = PALETA.piedra1; k.fillRect(3, 3, 2, 2); k.fillStyle = PALETA.piedra3; k.fillRect(3, 3, 1, 1); k.fillStyle = PALETA.tinta; k.fillRect(4, 0, 2, 1);
    }, bx - 4, by - 4);
    const mx = bx + (izq ? -1 : 1), my = by - 6, fl = Math.floor(T * 12) % 3;   // mecha encendida
    g.fillStyle = PALETA.madera1; g.fillRect(mx, my, 1, 2);
    g.fillStyle = fl ? PALETA.oro2 : PALETA.antorcha; g.fillRect(mx - (fl === 2 ? 1 : 0), my - 2, fl === 1 ? 2 : 1, 2);
    if (fl === 0) { g.fillStyle = PALETA.pergamino2; g.fillRect(mx + (izq ? -1 : 1), my - 3, 1, 1); }
  }
  dibujaXerxius(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, xa = p.xa || 0;
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 6) % 4];
    const lx = cx - 11, ly = cy + 8 - 27 - sube, X = (x) => lx + (izq ? 21 - x : x);
    // Seba (22-11 r2): aura amarilla para que no se pierda en el pasto
    const ka = (Math.sin(T * 3) + 1) / 2;
    g.globalAlpha = 0.22 + 0.1 * ka; this.discDither(cx, cy - 6, 15, PALETA.oro2, 2, Math.floor(T * 4)); g.globalAlpha = 0.5; this.ring(cx, cy + 3, 11, PALETA.oro2, 0.5, 1); g.globalAlpha = 1;
    g.drawImage(xerxiusGrande(fr)[izq ? 'izq' : 'der'], lx, ly);
    for (let i = 0; i < 3; i++) { const ph = (T * 0.6 + i / 3) % 1; g.globalAlpha = (1 - ph) * 0.9; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(Math.round(cx - 9 + i * 9 + Math.sin(T * 2 + i) * 2), Math.round(cy + 2 - ph * 26), 1, 1); }
    g.globalAlpha = 1;
    let sube2 = 0, brillo = 0.4;
    if (sw && sw.t > 0) { const t = 1 - Math.max(0, sw.t) / (sw.T || 0.25); sube2 = Math.round(Math.sin(t * Math.PI) * 3); brillo = 1; }
    if (xa & 1) { sube2 = 7; brillo = 1.3; }   // Estallido: báculo en alto y encendido
    if (xa & 2) { sube2 = 4; brillo = 1.5; }
    this.baculo(X(19), ly + 3 - sube2, ly + 26 - sube2, brillo, !!(xa & 3));
  }
  // ---- Om (Seba 26-11): dibujos propios, con nombre «Om», para no mezclarse con otros héroes
  gemaOm(x, y, T, seed) { const g = this.g; g.fillStyle = (Math.floor(T * 3 + seed) % 4) ? PALETA.marea2 : PALETA.pergamino2; g.fillRect(x, y, 1, 1); }
  dibujaOm(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, om = p.omh || 0;
    const fr = moviendo ? [1, 0, 2, 0][Math.floor(T * 4.5) % 4] : 0, lx = cx - 13, ly = cy + 8 - 40 - sube, X = (x) => lx + 1 + (izq ? 24 - x : x);
    if (om & 1) {   // Seba (27-11): radio de curación del Sacrificio en verde (círculos en caché: un aro y un relleno tenue, sin animar por píxel)
      const RC = Math.round(HABILIDADES.sacrificioOm.radio * ESC);
      g.globalAlpha = 0.1; this.discDither(cx, cy + 2, RC, PALETA.bosque1, 2, 0);
      g.globalAlpha = 0.55 + 0.2 * Math.sin(T * 4); this.ring(cx, cy + 2, RC, PALETA.bosque2, 1, 1); g.globalAlpha = 1;
    }
    if (om & 1) {   // Sacrificio activo: disco solar de sangre bajo Om (anillo con grecas que gira), llamas rojas y doradas que suben
      const k = 0.5 + 0.5 * Math.sin(T * 6), R = 15;
      g.globalAlpha = 0.3 + 0.15 * k; this.discDither(cx, cy + 2, R, PALETA.carmesi0, 2, Math.floor(T * 8)); g.globalAlpha = 1;
      this.ring(cx, cy + 2, R, PALETA.carmesi2, 0.85, 1); this.ring(cx, cy + 2, R - 4, PALETA.oro2, 0.6, 1);
      for (let i = 0; i < 8; i++) { const b = T * 1.5 + i * TAU / 8, x = Math.round(cx + Math.cos(b) * (R - 2)), y = Math.round(cy + 2 + Math.sin(b) * (R - 2) * 0.6); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.carmesi2; g.fillRect(x, y, 1, 1); }
      for (let i = 0; i < 4; i++) this.llama(Math.round(cx - 12 + i * 8), cy + 4, 0.45 + 0.15 * Math.sin(T * 7 + i), 'rojo', i * 1.9);
    }
    if (moviendo && fr !== 0 && Math.floor(T * 9) % 2 === 0) { g.globalAlpha = 0.45; this.discDither(cx + (fr === 1 ? -6 : 6), cy + 7, 3, PALETA.piedra3, 2, 0); g.globalAlpha = 1; }   // polvo de los pasos
    this.cuerpoT4(p, 'om', () => omGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    OM_GEMAS.forEach(([x, y], i) => this.gemaOm(X(x), ly + 1 + y, T, i));   // turquesas que brillan
    { const k = 0.5 + 0.5 * Math.sin(T * 3); g.globalAlpha = 0.35 + 0.4 * k; OM_OJOS.forEach(([x, y]) => this.bolaPixel(X(x), ly + 1 + y, 2, PALETA.oro2)); g.globalAlpha = 1; OM_OJOS.forEach(([x, y]) => { g.fillStyle = PALETA.pergamino2; g.fillRect(X(x), ly + 1 + y, 1, 1); }); }   // ojos dorados que brillan
    this.martilloOm(X(22), ly + 1 + 25, izq, sw);
    if (om & 1) this.statusSacrificioOm(cx, ly - 6);
    if (om & 1) for (let i = 0; i < 5; i++) { const ph = (T * 1.3 + i / 5) % 1, x = Math.round(cx + Math.sin(i * 2.3 + T) * 12), y = Math.round(cy + 2 - ph * 38); g.globalAlpha = 1 - ph; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 4); g.fillStyle = i % 2 ? PALETA.carmesi2 : PALETA.oro2; g.fillRect(x, y, 1, 2); } g.globalAlpha = 1;
  }
  // Om (Seba 26-11 r3): martillo en la mano — en reposo con el mazo arriba; golpe: lo echa atrás, baja con fuerza (estela), impacto con polvo y piedras, y vuelve
  martilloOm(hx, hy, izq, sw) {
    const g = this.g, REP = -1.2, ATR = -2.45, GOL = 0.75;
    let a = REP, t = -1;
    if (sw && sw.t > 0 && sw.tipo === 'martilloOm') {
      t = 1 - Math.max(0, sw.t) / sw.T;
      const e = (k) => k * k * (3 - 2 * k);
      a = t < 0.18 ? REP + (ATR - REP) * e(t / 0.18) : t < 0.38 ? ATR + (GOL - ATR) * Math.pow((t - 0.18) / 0.2, 1.6) : t < 0.62 ? GOL : GOL + (REP - GOL) * e((t - 0.62) / 0.38);
    }
    const m = (b) => izq ? Math.PI - b : b, R = 16;
    if (t >= 0.18 && t < 0.55) {   // estela del mazo
      const a1 = t < 0.38 ? a : GOL, f = t < 0.38 ? 1 : 1 - (t - 0.38) / 0.17, a0 = Math.max(ATR, a1 - 2.2);
      const [b0, b1] = izq ? [m(a1), m(a0)] : [a0, a1];
      g.globalAlpha = 0.35 * f; this.arc(hx, hy, R + 3, b0, b1, PALETA.piedra3, 5); g.globalAlpha = 0.7 * f; this.arc(hx, hy, R + 5, b0, b1, PALETA.pergamino2, 1); this.arc(hx, hy, R + 1, b0, b1, PALETA.oro2, 1); g.globalAlpha = 1;
    }
    const spr = martilloOmRot(m(a)); g.drawImage(spr, hx - 22, hy - 22);
    if (t >= 0.36 && t < 0.75) {   // impacto contra el suelo
      const k = (t - 0.36) / 0.39, px = Math.round(hx + Math.cos(m(GOL)) * R), py = Math.round(hy + Math.sin(m(GOL)) * R) + 3;
      g.globalAlpha = 1 - k; this.ring(px, py, Math.round(3 + k * 11), PALETA.piedra2, 0.6, 2); this.ring(px, py, Math.round(2 + k * 7), PALETA.oro2, 0.6, 1);
      if (k < 0.3) this.bolaPixel(px, py - 2, 4, PALETA.pergamino2);
      for (let i = 0; i < 7; i++) { const b = -Math.PI / 2 + (i - 3) * 0.45, d = 3 + k * 10; g.fillStyle = PALETA.tinta; const x = Math.round(px + Math.cos(b) * d), y = Math.round(py + Math.sin(b) * d * 0.5 - Math.sin(Math.PI * k) * 6); g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i % 3 === 0 ? PALETA.bosque1 : i % 2 ? PALETA.piedra3 : PALETA.piedra1; g.fillRect(x, y, 1, 1); }
      g.globalAlpha = 1;
    }
  }
  // Om (Seba 26-11 r4): status de Sacrificio sobre la cabeza — cruz verde de curación con brillo dorado (se distingue del pasto)
  statusSacrificioOm(cx, y) {
    const g = this.g, T = this.time, k = 0.5 + 0.5 * Math.sin(T * 5), yy = y + Math.round(Math.sin(T * 3));
    g.globalAlpha = 0.55; this.bolaPixel(cx, yy, 8, PALETA.tinta); g.globalAlpha = 0.5 + 0.35 * k; this.discDither(cx, yy, 9, PALETA.oro2, 2, Math.floor(T * 8)); g.globalAlpha = 0.7 + 0.3 * k; this.ring(cx, yy, 8, PALETA.oro2, 1, 1); g.globalAlpha = 1;   // fondo oscuro + brillo dorado para que no se pierda en el pasto
    g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, yy - 6, 5, 13); g.fillRect(cx - 6, yy - 2, 13, 5);
    g.fillStyle = PALETA.oro2; g.fillRect(cx - 1, yy - 5, 3, 11); g.fillRect(cx - 5, yy - 1, 11, 3);
    g.fillStyle = PALETA.bosque1; g.fillRect(cx - 1, yy - 4, 3, 9); g.fillRect(cx - 4, yy - 1, 9, 3);
    g.fillStyle = PALETA.bosque2; g.fillRect(cx, yy - 4, 1, 9); g.fillRect(cx - 4, yy, 9, 1);
    g.fillStyle = PALETA.pergamino2; g.fillRect(cx, yy, 1, 1); if (k > 0.8) g.fillRect(cx - 4, yy - 1, 1, 1);
  }
  statusGuardianOm(cx, cy) {   // escudo de piedra con turquesa: −10% de daño recibido
    const g = this.g, T = this.time, x = cx - 13, y = cy - 45 + (Math.floor(T * 3) % 2);
    g.fillStyle = PALETA.tinta; g.fillRect(x - 4, y - 4, 9, 9); g.fillRect(x - 3, y + 5, 7, 1); g.fillRect(x - 2, y + 6, 5, 1);
    g.fillStyle = PALETA.piedra2; g.fillRect(x - 3, y - 3, 7, 7); g.fillRect(x - 2, y + 4, 5, 1); g.fillStyle = PALETA.oro2; g.fillRect(x - 3, y - 3, 7, 1); g.fillStyle = PALETA.marea2; g.fillRect(x - 1, y - 1, 3, 3);
  }
  // muralla de Om (Muralla del templo, Seba 26-11 tarde): bloques tallados (máscara, grecas de oro, turquesa, musgo) que suben del suelo
  // Om (Seba 26-11 r3): «más roca y musgo, como el muro de Aldor» — sillares apilados con mortero, luz y sombra, grietas,
  // musgo en la cima que chorrea por los lados y una greca de turquesa cada tres bloques; suben del suelo
  drawMuroOm(u) {
    const vid = u.id % 8;   // Seba (07-12, rendimiento): 8 variantes de textura; las piedras ya dibujadas se reusan entre muros
    const g = this.g, T = this.time, L = (+u.tipo - 5000) / 2, ca = Math.cos(u.f), sa = Math.sin(u.f), n = Math.max(2, Math.round(L * 2 / 15));
    const dur = HABILIDADES.murallaOm.dur, sube = Math.min(1, Math.max(0, (dur - (u.resta || 0)) / 0.3)), acaba = u.resta > 0 && u.resta < 1 && Math.floor(T * 8) % 2;
    const piedras = [];
    for (let i = 0; i <= n; i++) { const k = -L + (L * 2) * i / n; piedras.push([u.x + ca * k, u.y + sa * k, i]); }
    piedras.sort((a, b) => a[1] - b[1]);
    for (const [x, y, i] of piedras) {
      const cx = this.gx(x), cy = this.gy(y) + 3, H2 = 17 + Math.round(hash(i, 3, vid) * 4), W2 = 8, top = cy - H2 + Math.round(H2 * (1 - sube));
      if (sube <= 0) continue;
      if (acaba) g.globalAlpha = 0.6;
      // Seba (05-12, rendimiento): cada piedra del muro, ya levantada, se guarda como imagen (antes ~130 rectángulos por piedra y por cuadro)
      const pinta = (g, cx, cy, top) => {
      g.fillStyle = PALETA.tinta; g.fillRect(cx - W2 - 1, top - 1, W2 * 2 + 3, cy - top + 3);
      g.fillStyle = PALETA.piedra0; g.fillRect(cx - W2, top, W2 * 2 + 1, cy - top + 1);   // mortero
      for (let fila = 0, yy = top; yy < cy; fila++, yy += 5) {
        const alto = Math.min(4, cy + 1 - yy), corte = (fila + i) % 2 ? 3 : -3;
        for (const [x0, x1] of [[cx - W2, cx + corte - 1], [cx + corte + 1, cx + W2]]) {
          if (x1 < x0) continue;
          const sh = hash(i * 7 + fila, x0 & 7, vid), osc = fila > 1 && sh < 0.3;
          g.fillStyle = osc ? PALETA.piedra1 : sh > 0.6 ? PALETA.piedra2 : PALETA.piedra1; g.fillRect(x0, yy, x1 - x0 + 1, alto);
          g.fillStyle = osc ? PALETA.piedra2 : PALETA.piedra3; g.fillRect(x0, yy, x1 - x0, 1); g.fillRect(x0, yy, 1, alto - 1);   // luz
          g.fillStyle = PALETA.piedra0; g.fillRect(x0 + 1, yy + alto - 1, x1 - x0, 1); g.fillRect(x1, yy + 1, 1, alto - 1);   // sombra
          if (sh > 0.75 && alto > 2 && x1 - x0 > 3) { g.fillRect(x0 + 2, yy + 1, 1, 1); g.fillRect(x0 + 3, yy + 2, 1, 1); }   // grieta
          if (sh > 0.45 && sh < 0.55) { g.fillStyle = PALETA.bosque0; g.fillRect(x0 + 1, yy + alto - 2, 2, 1); }   // musgo en la junta
        }
      }
      // musgo en la cima y chorreando por los costados
      g.fillStyle = PALETA.bosque0; g.fillRect(cx - W2, top, W2 * 2 + 1, 2);
      g.fillStyle = PALETA.bosque1; g.fillRect(cx - W2, top, W2 * 2 + 1, 1); g.fillRect(cx - W2 + 1 + (i % 3) * 3, top + 2, 4, 1);
      g.fillStyle = PALETA.bosque2; g.fillRect(cx - W2 + 2 + (i % 4) * 3, top, 2, 1);
      g.fillStyle = PALETA.bosque0; g.fillRect(cx - W2, top + 2, 1, 3 + (i % 3) * 2); g.fillRect(cx + W2, top + 2, 1, 2 + ((i + 1) % 3) * 2); g.fillRect(cx - 2 + (i % 2) * 4, top + 2, 1, 3);
      g.fillStyle = PALETA.bosque1; g.fillRect(cx - W2, top + 2, 1, 2); g.fillRect(cx - W2 + 5, top + 7 + (i % 2) * 5, 2, 1);
      if (i % 3 === 1) {   // greca tallada con turquesa
        const yy = top + 8; g.fillStyle = PALETA.piedra0; g.fillRect(cx - 3, yy - 1, 7, 5);
        g.fillStyle = PALETA.oro0; g.fillRect(cx - 2, yy, 5, 3); g.fillStyle = PALETA.marea1; g.fillRect(cx - 1, yy + 1, 3, 1);
      }
      };
      if (sube >= 1) {
        this.formaEn(`muroOm|${vid}|${i}`, W2 * 2 + 7, 42, (cg) => pinta(cg, W2 + 3, 40, 40 - H2), Math.round(cx) - W2 - 3, Math.round(cy) - 40);
        if (i % 3 === 1 && (Math.floor(T * 3) + i) % 4 === 0) { g.fillStyle = PALETA.marea2; g.fillRect(cx - 1, top + 9, 3, 1); }   // destello de la turquesa
      } else { g.save(); g.beginPath(); g.rect(cx - W2 - 3, cy - 40, W2 * 2 + 7, 42); g.clip(); pinta(g, cx, cy, top); g.restore(); }
      g.globalAlpha = 1;
      if (sube < 1) { g.globalAlpha = 0.6 * (1 - sube); this.discDither(cx, cy, 8, PALETA.madera1, 2, i); g.globalAlpha = 1; }   // tierra que se levanta
    }
  }
  // ---- Juice (Seba 29-11): dibujos propios, con nombre «Juice», para no mezclarse con otros héroes
  dibujaJuice(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, ju = p.ju || 0;
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 6) % 4];
    const lx = cx - 10, ly = cy + 8 - 24 - sube, X = (x) => lx + 1 + (izq ? 17 - x : x);   // Seba (29-11 r4): sprite de 18 de ancho (tanque más grande)
    this.cuerpoT4(p, 'juice', () => juiceGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    for (const [x, y] of JUICE_OJOS) { g.fillStyle = Math.floor(T * 4) % 5 ? PALETA.bosque2 : PALETA.pergamino2; g.fillRect(X(x), ly + 1 + y, 1, 1); }
    { const seg = [[5, 0], [4, 1], [3, 2], [2, 3], [2, 5], [1, 6], [2, 7], [1, 8], [2, 9]], k = Math.floor(T * 10) % seg.length; for (let i = 0; i < 3; i++) { const [x, y] = seg[(k + i * 4) % seg.length]; g.fillStyle = PALETA.pergamino2; g.fillRect(X(x), ly + 1 + y, 1, 1); } }   // Seba (29-11 r2): pulsos de luz que bajan por el tubo
    g.globalAlpha = 0.5 + 0.3 * Math.sin(T * 6); g.fillStyle = PALETA.bosque2; g.fillRect(Math.min(X(9), X(11)), ly + 1 + 9, 3, 1); g.fillRect(X(10), ly + 1 + 10, 1, 1); g.globalAlpha = 1;   // filtro de la máscara que brilla
    if (!(sw && sw.t > 0)) { const x = X(17), y = ly + 1 + 14 + Math.round(Math.sin(T * 3)); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 4, 5, 6); g.fillStyle = PALETA.piedra3; g.fillRect(x - 1, y - 3, 3, 4); g.fillStyle = PALETA.bosque2; g.fillRect(x - 1, y - 1, 3, 2); g.fillStyle = PALETA.madera1; g.fillRect(x - 1, y - 4, 2, 1); }   // frasco en la mano
    for (let i = 0; i < JUICE_GAS.length; i++) {   // gas verde que sale del tanque, la máscara y las heridas
      const [x, y] = JUICE_GAS[i], ph = (T * 0.9 + i * 0.27) % 1, gx = X(x) + Math.round(Math.sin(T * 3 + i) * 2 * ph), gy = ly + 1 + y - Math.round(ph * 9);
      g.globalAlpha = 0.6 * (1 - ph); this.bolaPixel(gx, gy + 1, 1 + Math.round(ph * 2), PALETA.bosque0); g.globalAlpha = 0.85 * (1 - ph); this.bolaPixel(gx, gy, Math.round(ph * 2), PALETA.bosque2); }
    g.globalAlpha = 1;
    if (sw && sw.t > 0 && sw.tipo === 'manoJuice') { const k = 1 - sw.t / sw.T, x = X(16), y = ly + 1 + 12; g.globalAlpha = 1 - k; this.ring(x, y, 2 + Math.round(k * 5), PALETA.bosque2, 1, 1); g.globalAlpha = 1; }
  }
  calaveraJuice(x, y, s, al) {   // Seba (29-11 r4): calavera tóxica de Juice (centro de pozos y nube) para distinguirlos del pasto
    const g = this.g, P = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a * s, y + b * s, w * s, h * s); };
    g.globalAlpha = al;
    P(-4, -5, 9, 8, PALETA.tinta); P(-3, -6, 7, 1, PALETA.tinta); P(-3, 3, 7, 3, PALETA.tinta);   // contorno
    P(-3, -5, 7, 7, PALETA.pergamino2); P(-2, 3, 5, 2, PALETA.pergamino1);   // cráneo y mandíbula
    P(-3, -1, 7, 2, PALETA.pergamino1);
    P(-2, -2, 2, 2, PALETA.tinta); P(1, -2, 2, 2, PALETA.tinta);   // ojos
    P(-2, -2, 1, 1, PALETA.bosque2); P(2, -2, 1, 1, PALETA.bosque2);   // brillo verde en los ojos
    P(0, 1, 1, 1, PALETA.tinta);   // nariz
    P(-1, 3, 1, 2, PALETA.tinta); P(1, 3, 1, 2, PALETA.tinta);   // dientes
    g.globalAlpha = 1;
  }
  // ---- Zeek (Seba 01-12): dibujos propios, con nombre «Zeek», para no mezclarse con otros héroes
  // ---- Nymora (Seba 01-12): dibujos propios, con nombre «Nymora», para no mezclarse con otros héroes
  // ---- Miller (Seba 02-12): dibujos propios, con nombre «Miller», para no mezclarse con otros héroes
  // ---- Hamsa (Seba 05-12): dibujos propios, con nombre «Hamsa», para no mezclarse con otros héroes
  guanteHamsa(x, y, brillo, carga) {   // guante oscuro con brazalete dorado y gema esmeralda; Seba r2: la gema tiene luz propia y se recarga (crece y brilla) al disparar
    const g = this.g, T = this.time, lat = 0.5 + 0.5 * Math.sin(T * 4), c = carga || 0;
    g.globalAlpha = 0.25 + 0.15 * lat + 0.45 * c; this.bolaPixel(x, y, 3 + Math.round(c * 4), PALETA.espectro1); g.globalAlpha = 1;   // luz de la gema
    g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = PALETA.madera0; g.fillRect(x - 1, y - 1, 3, 3);
    g.fillStyle = PALETA.oro1; g.fillRect(x - 2, y, 1, 1); g.fillRect(x + 2, y, 1, 1); g.fillRect(x, y - 2, 1, 1); g.fillRect(x, y + 2, 1, 1);
    g.fillStyle = brillo || c > 0.3 ? PALETA.pergamino2 : PALETA.espectro2; g.fillRect(x, y, 1, 1); g.fillStyle = PALETA.espectro1; g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1);
    if (c > 0.2) for (let i = 0; i < 4; i++) { const b = T * 8 + i * TAU / 4, d = 6 - c * 4; g.globalAlpha = c; g.fillStyle = i % 2 ? PALETA.espectro2 : PALETA.pergamino2; g.fillRect(Math.round(x + Math.cos(b) * d), Math.round(y + Math.sin(b) * d), 1, 1); }   // la energía vuelve a la gema
    g.globalAlpha = 1;
  }
  anillosHamsa(x, y, a, k, grande) {   // anillos de energía celeste alrededor de la mano que dispara
    const g = this.g, T = this.time, n = grande ? 3 : 2;
    for (let i = 0; i < n; i++) { const r = (grande ? 6 : 4) + i * 3 + Math.round(k * 2), fase = T * 9 + i * 2;
      for (let j = 0; j < 10; j++) { const b = j * TAU / 10 + fase, px = Math.round(x + Math.cos(a) * Math.cos(b) * 2 - Math.sin(a) * Math.sin(b) * r), py = Math.round(y + Math.sin(a) * Math.cos(b) * 2 + Math.cos(a) * Math.sin(b) * r);
        g.globalAlpha = (1 - k) * (j % 2 ? 0.9 : 0.5); g.fillStyle = j % 3 ? PALETA.espectro1 : PALETA.espectro2; g.fillRect(px, py, 1, 1); } }
    g.globalAlpha = 1;
  }
  bufandaHamsa(x, y, izq, T, fuerte, id) {   // cola de la bufanda celeste, continua, con flecos
    // Seba (05-12): fluida — al caminar o frenar la caída y el vuelo cambian de a poco (sin saltos) y ondea más suave
    const M = this._bufH || (this._bufH = new Map()); let st = M.get(id); if (!st) { st = { m: 0, t: T }; M.set(id, st); if (M.size > 20) M.clear(); }
    const dtb = Math.min(0.1, Math.max(0, T - st.t)); st.t = T; st.m += ((fuerte ? 1 : 0) - st.m) * (1 - Math.exp(-dtb * 4));
    const s = izq ? 1 : -1, amp = 0.9 + 0.5 * st.m, caida = 0.55 - 0.3 * st.m, pts = [];
    for (let i = 0; i <= 9; i++) pts.push([Math.round(x + s * i * 1.3), Math.round(y + i * caida + Math.sin(T * 3.5 - i * 0.45) * amp * i / 9)]);
    for (let i = 1; i < pts.length; i++) this.linea(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], PALETA.tinta, 0, 0, i < 5 ? 5 : 4);
    for (let i = 1; i < pts.length; i++) this.linea(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], i % 4 === 3 ? PALETA.acero1 : PALETA.marea2, 0, 0, i < 5 ? 3 : 2);
    const [ex, ey] = pts[pts.length - 1]; this.g.fillStyle = PALETA.oro1; this.g.fillRect(ex, ey, 1, 1);
  }
  llamaHamsa(x, y, h, f) {   // lengua de fuego esmeralda (guardada como imagen por alto y cuadro)
    f = ((f % 6) + 6) % 6;
    // con contorno oscuro para que se lea sobre el pasto (el verde del fuego se confundía con el piso)
    this.formaEn(`lhm3${h}|${f}`, 9, h + 2, (cg) => {
      const fila = (k) => { const q = k / h, w = q < 0.35 ? 3 : q < 0.7 ? 2 : 1, dx = (k > 1 && (f + k) % 3 === 0) ? ((f >> 1) % 2 ? 1 : -1) : 0; return [4 - (w >> 1) + dx, w, q]; };
      cg.fillStyle = PALETA.tinta; for (let k = 0; k < h; k++) { const [x0, w] = fila(k); cg.fillRect(x0 - 1, h - k, w + 2, 1); } { const [x0, w] = fila(h - 1); cg.fillRect(x0, 0, w, 1); }
      for (let k = 0; k < h; k++) { const [x0, w, q] = fila(k); cg.fillStyle = q < 0.35 ? PALETA.espectro1 : q < 0.75 ? PALETA.espectro2 : PALETA.pergamino2; cg.fillRect(x0, h - k, w, 1); }
    }, Math.round(x) - 4, Math.round(y) - h - 1);
  }
  fuegoHamsa(cx, ly, T, delante) {   // Seba (05-12): fuego del color del orbe que envuelve a Hamsa mientras dura la ulti
    const g = this.g, N = delante ? 4 : 9;
    for (let i = 0; i < N; i++) {
      const b = delante ? -0.9 + i * 0.6 : i * TAU / N + T * 0.6, ox = Math.round(Math.cos(b) * (delante ? 7 : 10)), base = ly + 22 - (delante ? 0 : Math.round(Math.abs(Math.sin(b)) * 3));   // Seba (05-12): nacen más arriba (a media altura)
      const fase = Math.floor(T * 10 + i * 1.7), h = 13 + ((fase + i) % 4) * 2 + Math.round(Math.abs(Math.cos(b)) * 5);   // Seba (05-12): angostas y translúcidas, pero más altas (llegan sobre la cabeza)
      g.globalAlpha = 0.55; this.llamaHamsa(cx + ox, base, h, fase + i);
    }
    if (!delante) {   // brillo en el piso y brasas esmeralda que suben
      g.globalAlpha = 0.12 + 0.05 * Math.sin(T * 8); this.bolaPixel(cx, ly + 27, 9, PALETA.espectro1);
      for (let i = 0; i < 4; i++) { const ph = (T * 1.4 + i / 4) % 1; g.globalAlpha = 0.5 * (1 - ph); g.fillStyle = i % 2 ? PALETA.espectro2 : PALETA.pergamino2; g.fillRect(Math.round(cx - 9 + i * 4.5 + Math.sin(T * 5 + i) * 2), Math.round(ly + 22 - ph * 30), 1, 2); }
    }
    g.globalAlpha = 1;
  }
  dibujaHamsa(p, cx, cy, izq, moviendo, sw, sube) {   // Seba (05-12): Hamsa — bufanda que flamea, guante que brilla y brazo que se estira al disparar
    const g = this.g, T = this.time, hm = p.hm || 0, dirX = izq ? -1 : 1;
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 7) % 4];
    const lx = cx - 10, ly = cy + 8 - 26 - sube, X = (x) => lx + 1 + (izq ? 19 - x : x), Y = (y) => ly + 1 + y;
    if (hm & 1) {   // ulti: viento celeste — remolino a los pies y estelas
      for (let i = 0; i < 10; i++) { const b = T * 6 + i * TAU / 10, x = Math.round(cx + Math.cos(b) * 13), y = Math.round(cy + 5 + Math.sin(b) * 4); g.globalAlpha = 0.4 + 0.4 * (i % 2); g.fillStyle = i % 3 ? PALETA.espectro1 : PALETA.pergamino2; g.fillRect(x, y, 2, 1); }
      g.globalAlpha = 1;
    }
    if (hm & 3) for (let i = 0; i < 3; i++) { const ph = (T * 5 + i / 3) % 1; g.globalAlpha = 0.6 * (1 - ph); g.fillStyle = PALETA.espectro2; g.fillRect(Math.round(cx - dirX * (8 + ph * 12)), cy - 12 + i * 6, 5, 1); } g.globalAlpha = 1;   // líneas de velocidad
    const ulti = (hm & 1) !== 0;
    if (hm & 2) this.vientoPrisaHamsa(cx, cy, izq, T);   // Seba (05-12): se nota que corre más rápido
    if (ulti) this.fuegoHamsa(cx, ly, T, false);   // Seba (05-12): ulti activa — fuego esmeralda que envuelve al héroe (atrás)
    this.bufandaHamsa(X(HAMSA_CUELLO[0]), Y(HAMSA_CUELLO[1]), izq, T, moviendo, p.id);
    this.cuerpoT4(p, 'hamsa', () => hamsaGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    const pu = sw && sw.tipo === 'saetaHamsa' && sw.t > 0 ? sw : null, lanza = (hm & 8) !== 0;
    if (pu || lanza) {   // brazo estirado hacia el disparo, con el guante y los anillos de energía
      const a = lanza ? (p.hmA || 0) : (pu.a || 0), k = pu ? 1 - pu.t / (pu.T || 0.2) : 0.3, sx = X(HAMSA_HOMBRO[0]), sy = Y(HAMSA_HOMBRO[1]), L = 11, hx = Math.round(sx + Math.cos(a) * L), hy = Math.round(sy + Math.sin(a) * L * 0.85);
      this.linea(sx, sy, hx, hy, PALETA.tinta, 0, 0, 4); this.linea(sx, sy, hx, hy, PALETA.acero1, 0, 0, 2); { const mx = Math.round((sx + hx) / 2), my = Math.round((sy + hy) / 2); g.fillStyle = PALETA.pergamino0; g.fillRect(mx, my, 2, 1); }
      this.guanteHamsa(hx, hy, true, lanza ? 1 : 1 - k); this.anillosHamsa(hx, hy, a, lanza ? 0.2 : k, lanza);
    } else {
      const hx = X(HAMSA_MANO[0]), hy = Y(HAMSA_MANO[1]); this.guanteHamsa(hx, hy, Math.floor(T * 3) % 4 === 0, 0);   // en reposo, el guante en la mano de adelante
    }
    { const ex = X(HAMSA_OJO[0]), ey = Y(HAMSA_OJO[1]); g.fillStyle = Math.floor(T * 1.3) % 6 ? PALETA.oro1 : PALETA.madera0; g.fillRect(ex, ey, 1, 1); }   // ojo ámbar (parpadea)
    if (Math.floor(T * 2) % 4 === 0) { g.fillStyle = PALETA.pergamino2; g.fillRect(X(10), Y(3), 1, 1); }   // brillo de las antiparras
  }
  statusPrisaHamsa(cx, y, n) {   // Seba (05-12): estado de la velocidad del rayo — bota alada esmeralda sobre el nombre, con una flecha por golpe (hasta 3) que corre
    const g = this.g, T = this.time, k = Math.min(3, n), w = 9 + k * 4, x0 = Math.round(cx - w / 2), yy = y + (Math.floor(T * 6) % 2);
    this.formaEn(`prisaHm${k}`, w + 2, 11, (cg) => {
      cg.fillStyle = PALETA.tinta; cg.fillRect(0, 1, w + 2, 9);
      const B = ['..kk.', '.kuuk', '.kuuk', 'kuuuk', 'kuJJk', 'kkkkk'];   // bota
      for (let r = 0; r < B.length; r++) for (let c = 0; c < 5; c++) { const ch = B[r][c]; if (ch === '.') continue; cg.fillStyle = ch === 'k' ? PALETA.tinta : ch === 'u' ? PALETA.espectro2 : PALETA.espectro1; cg.fillRect(2 + c, 2 + r, 1, 1); }
      cg.fillStyle = PALETA.pergamino2; cg.fillRect(1, 3, 2, 1); cg.fillRect(0, 5, 2, 1);   // ala
      for (let i = 0; i < k; i++) { const x = 9 + i * 4; cg.fillStyle = PALETA.espectro2; cg.fillRect(x, 5, 2, 1); cg.fillRect(x + 1, 4, 2, 1); cg.fillRect(x + 1, 6, 2, 1); cg.fillRect(x + 3, 5, 1, 1); }
    }, x0, yy - 5);
  }
  vientoPrisaHamsa(cx, cy, izq, T) {   // estelas de viento esmeralda detrás de los pies mientras corre más rápido
    const g = this.g, dir = izq ? 1 : -1;
    for (let i = 0; i < 4; i++) { const ph = (T * 4 + i / 4) % 1, x = Math.round(cx + dir * (6 + ph * 16)), y = cy + 2 + (i % 2) * 4 - (i >> 1) * 8; g.globalAlpha = 0.7 * (1 - ph); g.fillStyle = i % 2 ? PALETA.espectro1 : PALETA.espectro2; g.fillRect(dir > 0 ? x : x - 6, y, 6, 1); }
    g.globalAlpha = 1;
  }
  saetaHamsa(cx, cy, a) {   // Seba (05-12): saeta 20% más grande y redonda, con halo y estela de esferas que se apagan (todo con bolas guardadas como imagen)
    const g = this.g, T = this.time, ca = Math.cos(a), sa = Math.sin(a); cx = Math.round(cx); cy = Math.round(cy);
    g.globalAlpha = 0.22; this.bolaPixel(cx, cy + 8, 3, PALETA.tinta);   // sombra en el piso
    for (let i = 5; i >= 1; i--) { const x = Math.round(cx - ca * i * 3.4), y = Math.round(cy - sa * i * 3.4); g.globalAlpha = 0.6 - i * 0.09; this.bolaPixel(x, y, Math.max(2, Math.round(5 - i * 0.7)), i % 2 ? PALETA.espectro1 : PALETA.oro2); }   // estela
    g.globalAlpha = 0.22 + 0.08 * Math.sin(T * 14); this.bolaPixel(cx, cy, 8, PALETA.espectro1); g.globalAlpha = 0.45; this.bolaPixel(cx, cy, 6, PALETA.espectro2); g.globalAlpha = 1;   // halo
    this.bolaPixel(cx, cy, 5, PALETA.tinta); this.bolaPixel(cx, cy, 4, PALETA.espectro1); this.bolaPixel(cx, cy, 2, PALETA.espectro2); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 2, cy - 2, 2, 2);
    for (let j = 0; j < 3; j++) { const b = T * 12 + j * TAU / 3, x = Math.round(cx + Math.cos(b) * 7), y = Math.round(cy + Math.sin(b) * 5); g.fillStyle = j % 2 ? PALETA.oro2 : PALETA.espectro2; g.fillRect(x, y, 1, 1); }   // chispas alrededor
  }
  orbeHamsaDibujo(cx, cy, a, z) {   // orbe esmeralda con anillos que giran; Seba (05-12): más aura, estela de fantasmas y chispas que quedan atrás
    const g = this.g, T = this.time; cx = Math.round(cx); cy = Math.round(cy);
    if (z) {   // estela: las últimas posiciones del orbe (en el mundo), que se apagan
      const M = this.estelaOrbe || (this.estelaOrbe = new Map()); let h = M.get(z.id); if (!h) { h = []; M.set(z.id, h); if (M.size > 12) M.delete(M.keys().next().value); }
      const ult = h[h.length - 1]; if (!ult || Math.abs(ult.x - z.x) + Math.abs(ult.y - z.y) > 6) h.push({ x: z.x, y: z.y, t: T }); while (h.length && T - h[0].t > 0.35) h.shift(); if (h.length > 10) h.shift();
      for (let i = 0; i < h.length; i++) {
        const q = h[i], e = (T - q.t) / 0.35, x = this.gx(q.x), y = this.gy(q.y) - 8;
        g.globalAlpha = 0.3 * (1 - e); this.bolaPixel(x, y, Math.max(2, Math.round(7 * (1 - e))), PALETA.espectro1);
        g.globalAlpha = 0.8 * (1 - e); g.fillStyle = i % 2 ? PALETA.espectro2 : PALETA.oro2;
        g.fillRect(Math.round(x + (hash(i, z.id, 1) - 0.5) * 14), Math.round(y + (hash(i, z.id, 2) - 0.5) * 10 - e * 6), 1, 1);   // chispa que sube y se apaga
      }
      g.globalAlpha = 1;
    }
    const lat = 0.5 + 0.5 * Math.sin(T * 10);
    g.globalAlpha = 0.14 + 0.08 * lat; this.bolaPixel(cx, cy, 15, PALETA.espectro1); g.globalAlpha = 0.3; this.bolaPixel(cx, cy, 11, PALETA.espectro1); g.globalAlpha = 1;   // aura
    this.bolaPixel(cx, cy, 8, PALETA.tinta); this.bolaPixel(cx, cy, 7, PALETA.espectro0); this.bolaPixel(cx, cy, 5, PALETA.espectro1); this.bolaPixel(cx, cy, 2 + Math.round(lat), PALETA.espectro2); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 2, cy - 3, 2, 2);
    for (let j = 0; j < 12; j++) { const b = j * TAU / 12 + T * 7, x = Math.round(cx + Math.cos(b) * 10), y = Math.round(cy + Math.sin(b) * 4); g.fillStyle = j % 2 ? PALETA.espectro2 : PALETA.oro2; g.fillRect(x, y, 1, 1); }
    for (let j = 0; j < 6; j++) { const b = -j * TAU / 6 - T * 5, x = Math.round(cx + Math.cos(b) * 4), y = Math.round(cy + Math.sin(b) * 11); g.globalAlpha = 0.7; g.fillStyle = PALETA.espectro2; g.fillRect(x, y, 1, 1); }   // anillo cruzado
    g.globalAlpha = 1;
  }
  rayoHamsaDibujo(cx, cy, a) {   // rayo que cruza el mapa: cabeza blanca, cuerpo celeste y estela larga dorada
    const g = this.g, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca, T = this.time;
    for (let i = 26; i >= 0; i--) { const x = Math.round(cx - ca * i * 2.2), y = Math.round(cy - sa * i * 2.2), w = i < 4 ? 3 : i < 12 ? 2 : 1;
      g.globalAlpha = i < 12 ? 1 : 0.8 - (i - 12) * 0.05; g.fillStyle = PALETA.tinta; if (i < 12) g.fillRect(x - w, y - w, w * 2 + 1, w * 2 + 1); g.fillStyle = i < 3 ? PALETA.pergamino2 : i < 12 ? PALETA.espectro1 : i % 2 ? PALETA.oro2 : PALETA.espectro2; g.fillRect(x - (w >> 1), y - (w >> 1), w, w); }
    for (const s2 of [-1, 1]) { const x = Math.round(cx - ca * 6 + nx * s2 * 6), y = Math.round(cy - sa * 6 + ny * s2 * 6); g.globalAlpha = 0.7; g.fillStyle = PALETA.espectro2; g.fillRect(x, y, 1, 1); }
    g.globalAlpha = 0.35; this.bolaPixel(cx, cy, 6 + (Math.floor(T * 20) % 2), PALETA.espectro1); g.globalAlpha = 1;
  }
  // ---- Reuk (Seba 04-12): dibujos propios, con nombre «Reuk», para no mezclarse con otros héroes
  espadaReuk(hx, hy, a, L, brillo) {   // Reuk (Seba r2): espada enorme más trabajada — pomo de anillo, mango con vendas y cinta carmesí, guarda ancha con remaches, hoja de dos tonos con canal, filo claro mellado y punta en diagonal
    const g = this.g, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca, T = this.time;
    const P = (d, s2) => [Math.round(hx + ca * d + nx * s2), Math.round(hy + sa * d + ny * s2)];
    const px = (d, s2, col) => { const [x, y] = P(d, s2); g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    { const [x, y] = P(-9, 0); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = PALETA.piedra2; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = PALETA.tinta; g.fillRect(x, y, 1, 1); }   // pomo de anillo
    { const [x0, y0] = P(-8, 0), [x1, y1] = P(1, 0); this.linea(x0, y0, x1, y1, PALETA.tinta, 0, 0, 4); this.linea(x0, y0, x1, y1, PALETA.madera0, 0, 0, 2); for (let d = -7; d <= 0; d += 2) px(d, 0, PALETA.pergamino1); }   // mango con vendas
    { const [cx0, cy0] = P(-1, 1); for (let i = 1; i <= 5; i++) { g.fillStyle = i < 3 ? PALETA.carmesi1 : PALETA.carmesi0; g.fillRect(Math.round(cx0 - ca * i * 0.8 + Math.sin(T * 7 + i) * 1), Math.round(cy0 - sa * i * 0.8 + i * 0.9), 1, 1); } }   // cinta carmesí
    const B0 = 3, B1 = L - 6;
    for (let d = B0; d <= B1; d++) for (let s2 = -4; s2 <= 3; s2++) {   // hoja ancha
      const borde = s2 === -4 || s2 === 3; const [x, y] = P(d, s2);
      g.fillStyle = borde ? PALETA.tinta : s2 === -3 ? (brillo ? PALETA.pergamino2 : (d % 7 === 3 ? PALETA.piedra1 : PALETA.pergamino0)) : s2 === 0 ? PALETA.noche : s2 < 0 ? PALETA.piedra1 : PALETA.piedra0;
      g.fillRect(x, y, 1, 1);
    }
    for (let d = B0 + 2; d <= B1 - 2; d += 5) px(d, -2, PALETA.piedra2);   // brillos
    for (const d of [11, 19]) if (d < B1) { px(d, 1, PALETA.piedra2); px(d + 1, 2, PALETA.piedra2); }   // grietas
    for (let k = 0; k <= 6; k++) { const d = B1 + k, s2a = -4 + Math.round(k * 0.6), s2b = 3 - Math.round(k * 0.9); for (let s2 = s2a; s2 <= s2b; s2++) { const borde = s2 === s2a || s2 === s2b || k === 6; px(d, s2, borde ? PALETA.tinta : s2 === s2a + 1 ? PALETA.pergamino0 : PALETA.piedra1); } }   // punta en diagonal
    for (let s2 = -7; s2 <= 6; s2++) for (let d = 1; d <= 3; d++) { const borde = d === 1 || d === 3 || s2 === -7 || s2 === 6; px(d, s2, borde ? PALETA.tinta : PALETA.piedra1); }   // guarda ancha
    for (const s2 of [-5, -1, 3]) px(2, s2, PALETA.piedra3);   // remaches
    if (brillo) { g.globalAlpha = 0.45; for (let d = B0; d < L; d += 2) { const [x, y] = P(d, -5); g.fillStyle = PALETA.carmesi2; g.fillRect(x, y, 1, 1); } g.globalAlpha = 1; }
  }
  bufandaReuk(x, y, izq, T, fuerte, id) {   // Reuk (Seba r3): cola de la bufanda continua (segmentos unidos) que ondea suave hacia atrás
    // Seba (06-12): fluida — al caminar o frenar la caída y el vuelo cambian de a poco (sin saltos) y ondea más suave
    const M = this._bufR || (this._bufR = new Map()); let st = M.get(id); if (!st) { st = { m: 0, t: T }; M.set(id, st); if (M.size > 20) M.clear(); }
    const dtb = Math.min(0.1, Math.max(0, T - st.t)); st.t = T; st.m += ((fuerte ? 1 : 0) - st.m) * (1 - Math.exp(-dtb * 4));
    const s = izq ? 1 : -1, amp = 0.9 + 0.5 * st.m, caida = 0.6 - 0.3 * st.m, pts = [];
    for (let i = 0; i <= 10; i++) pts.push([Math.round(x + s * i * 1.3), Math.round(y + i * caida + Math.sin(T * 3.5 - i * 0.45) * amp * i / 10)]);
    for (let i = 1; i < pts.length; i++) this.linea(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], PALETA.tinta, 0, 0, i < 5 ? 5 : i < 8 ? 4 : 3);
    for (let i = 1; i < pts.length; i++) this.linea(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], i % 4 === 3 ? PALETA.piedra2 : PALETA.piedra3, 0, 0, i < 5 ? 3 : i < 8 ? 2 : 1);   // Seba (12-12): pañuelo claro
  }
  medialunaReuk(cx, cy, a0, a1, R, al, grosor, roja) {   // estela de un corte (arco de a0 a a1); roja: carmesí con borde magenta
    const g = this.g, c1 = roja ? PALETA.carmesi2 : PALETA.pergamino2, c2 = roja ? PALETA.magenta2 : PALETA.carmesi2; let d = a1 - a0; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
    const n = Math.max(6, Math.round(Math.abs(d) * R / 2));
    for (let i = 0; i <= n; i++) { const q = i / n, b = a0 + d * q, w = Math.max(1, Math.round(grosor * Math.sin(Math.PI * q))), x = Math.round(cx + Math.cos(b) * R), y = Math.round(cy + Math.sin(b) * R * 0.9);
      g.globalAlpha = al * (0.3 + 0.7 * q); g.fillStyle = c1; g.fillRect(x - (w >> 1), y - (w >> 1), w, w); if (roja && w > 2) { g.fillStyle = PALETA.pergamino2; g.fillRect(x, y, 1, 1); } g.fillStyle = c2; if (q > 0.6) g.fillRect(Math.round(cx + Math.cos(b) * (R + w)), Math.round(cy + Math.sin(b) * (R + w) * 0.9), 1, 1); }
    g.globalAlpha = 1;
  }
  dibujaReuk(p, cx, cy, izq, moviendo, sw, sube) {   // Seba (04-12): Reuk — espada enorme aparte, bufanda que flamea; poses de golpe, avance, guardia, media vuelta y salto
    const g = this.g, T = this.time, rk = p.rk || 0, k = p.rkk || 0;
    if (rk & 16) { g.globalAlpha = 0.16; g.fillStyle = PALETA.vacio0; g.fillRect(0, 0, this.W, this.H); g.globalAlpha = 1; }   // 2.º corte: cámara lenta (todo se oscurece)
    const vuelta = (rk & 8) && k < 0.55;
    if (rk & 40) this.auraReuk(cx, cy, (rk & 16) !== 0, false);   // ulti: aura roja y magenta (detrás)
    if (rk & 6) this.guardiaReuk(cx, cy, p.f || 0, false);   // Desvío: barrera roja al frente (parte de atrás)   // media vuelta: mientras carga el corte, primero da la espalda
    let giroB = sw && sw.tipo === 'espadaReuk' && sw.t > 0 && (1 - sw.t / (sw.T || 0.36)) > 0.15 && (1 - sw.t / (sw.T || 0.36)) < 0.32;   // Seba r4: medio giro del cuerpo en el básico
    if (rk & 1) { const sg = Math.min(2, Math.floor(k * 3)), qq = k * 3 - sg; giroB = sg === 0 ? (qq > 0.15 && qq < 0.55) : (qq > 0.1 && qq < 0.3); }   // Seba r7: el Avance también gira el cuerpo (el 1.º, vuelta entera)
    const izq2 = (vuelta || giroB) ? !izq : izq, dirX = izq2 ? -1 : 1, dirReal = izq ? -1 : 1;
    let fr = 0; if (moviendo && !(rk & 75)) fr = [1, 0, 2, 0][Math.floor(T * 7) % 4];
    const lx = cx - 10, ly = cy + 8 - 26 - sube, X = (x) => lx + 1 + (izq2 ? 19 - x : x), Y = (y) => ly + 1 + y;
    const hx = X(REUK_MANO[0]), hy = Y(REUK_MANO[1]), L = 34, a0 = Math.atan2(0.55, dirX * 0.84);
    if (rk & 256) for (let i = 0; i < 3; i++) { const ph = (T * 4 + i / 3) % 1; g.globalAlpha = 0.5 * (1 - ph); g.fillStyle = PALETA.pergamino1; g.fillRect(Math.round(cx - dirReal * (8 + ph * 10)), cy + 2 + i * 2, 4, 1); } g.globalAlpha = 1;   // impulso: líneas de viento
    this.bufandaReuk(X(REUK_CUELLO[0]), Y(REUK_CUELLO[1]), izq2, T, moviendo || (rk & 3) !== 0, p.id);
    // ¿cómo va la espada?
    let ang = a0, delante = true, brillo = (rk & 128) !== 0, estela = null, reposo = false;
    const pu = sw && sw.tipo === 'espadaReuk' && sw.t > 0 ? sw : null;
    if (pu) {   // Seba r4: básico — medio giro: la espada sale de atrás (arrastrada), da media vuelta por arriba y pega hacia donde apunta
      const q = 1 - pu.t / (pu.T || 0.36), ini = Math.atan2(0.26, -dirX * 0.97), fin = pu.a || 0;
      let d = fin - ini; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      const viaArriba = Math.sin(ini + d / 2) < 0; if (!viaArriba) d += d > 0 ? -TAU : TAU;   // siempre por arriba
      const e = q < 0.12 ? 0 : Math.min(1, ((q - 0.12) / 0.45) ** 1.6); ang = ini + d * e; delante = e > 0.35;
      if (e > 0) estela = [ini + d * Math.max(0, e - 0.75), ang, q > 0.75 ? (1 - q) / 0.25 : 1];
    } else if (rk & 1) {   // Avance de acero (Seba r7): como el básico — la espada sale de atrás y el cuerpo gira: 1.º vuelta entera, 2.º medio giro horizontal al frente, 3.º medio giro que termina en corte vertical
      const seg = Math.min(2, Math.floor(k * 3)), q = k * 3 - seg, e = q < 0.08 ? 0 : Math.min(1, ((q - 0.08) / 0.5) ** 1.4), ini = Math.atan2(0.26, -dirReal * 0.97), fa = p.f || 0;
      let d;
      if (seg === 0) d = (Math.sin(ini - dirReal * 0.5) < 0 ? 1 : -1) * dirReal * -TAU;   // vuelta entera
      else { const fin = seg === 1 ? fa : Math.atan2(0.95, Math.cos(fa) * 0.3); d = fin - ini; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; if (Math.sin(ini + d / 2) >= 0) d += d > 0 ? -TAU : TAU; }   // por arriba, como el básico
      ang = ini + d * e; delante = e > 0.3;
      estela = [ini + d * Math.max(0, e - (seg === 0 ? 1 : 0.75)), ang, q > 0.7 ? (1 - q) / 0.3 : 1, true];
    } else if (rk & 6) { ang = -Math.PI / 2 + dirX * 0.15; brillo = true; }   // Desvío: espada en guardia, vertical
    else if (rk & 8) { ang = vuelta ? Math.atan2(-0.2, -dirX) : Math.atan2(0.1, -dirX * 1); delante = !vuelta; brillo = k > 0.55; }   // carga: la espada atrás, horizontal
    else if (rk & 64) { ang = (rk & 32) ? -Math.PI / 2 - dirX * 0.3 : -Math.PI / 2 - dirX * (0.3 + k * 2.2); brillo = true; }   // en el aire: la alza (y apunta con el cono)
    else if (rk & 32) { ang = (p.rkB || 0) + Math.PI; brillo = true; }   // Seba r5: quieto con el cono, la espada atrás lista
    else reposo = true;   // Seba r3: en reposo o caminando la arrastra detrás, empuñada con la mano de atrás
    let gx = hx, gy = hy;
    if (reposo) { gx = X(4); gy = Y(16); ang = Math.atan2(0.26, -dirX * 0.97); delante = false; }
    if (!delante) this.espadaReuk(gx, gy, ang, L, brillo);
    if (reposo && moviendo) { const tx = Math.round(gx + Math.cos(ang) * (L + 4)), ty = Math.round(gy + Math.sin(ang) * (L + 4)); for (let i = 0; i < 4; i++) { const ph = (T * 5 + i / 4) % 1; g.globalAlpha = 1 - ph; g.fillStyle = i % 2 ? PALETA.pergamino0 : PALETA.piedra2; g.fillRect(tx - dirX * Math.round(ph * 8), ty - Math.round(ph * 3), 1, 1); } g.globalAlpha = 1; }   // la punta raspa el suelo
    if (rk & 16) for (let i = 1; i <= 3; i++) { g.globalAlpha = 0.18; this.cuerpoT4(p, 'reuk', () => reukGrande(0)[izq2 ? 'izq' : 'der'], 0, lx - dirX * i * 3, ly, izq2, sw); } g.globalAlpha = 1;   // ecos de la cámara lenta
    if (rk & 104) {   // Seba r4: ulti — Reuk imbuido de energía roja: contorno rojo que late y chispas que suben del cuerpo
      const sil = reukSilueta(fr)[izq2 ? 'izq' : 'der'], lat = 0.45 + 0.35 * Math.sin(T * 14);
      g.globalAlpha = lat; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(sil, lx + ox, ly + oy);
      g.globalAlpha = lat * 0.4; for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2]]) g.drawImage(sil, lx + ox, ly + oy); g.globalAlpha = 1;
    }
    this.cuerpoT4(p, 'reuk', () => reukGrande(fr)[izq2 ? 'izq' : 'der'], fr, lx, ly, izq2, sw);
    if (rk & 104) for (let i = 0; i < 7; i++) { const ph = (T * 2.2 + i / 7) % 1, x = Math.round(cx - 8 + ((i * 7) % 17) + Math.sin(T * 6 + i) * 1.5), y = Math.round(cy + 4 - sube - ph * 30); g.globalAlpha = 1 - ph; g.fillStyle = i % 3 ? PALETA.carmesi2 : PALETA.pergamino2; g.fillRect(x, y, 1, 2); }
    g.globalAlpha = 1;
    if (rk & 104) brillo = true;
    if (delante) this.espadaReuk(gx, gy, ang, L, brillo);
    if (estela) this.medialunaReuk(hx, hy, estela[0], estela[1], L - 4, estela[2], estela[3] ? 5 : 4, estela[3]);
    if (!reposo) { g.fillStyle = PALETA.tinta; g.fillRect(hx - 1, hy - 1, 3, 3); g.fillStyle = PALETA.pergamino0; g.fillRect(hx, hy, 1, 1); }   // la mano sobre el mango
    if (rk & 40) this.auraReuk(cx, cy, (rk & 16) !== 0, true);   // ulti: aura (delante)
    if (rk & 32) this.conoReuk(cx, cy - 8, p.rkA || 0, p.rkB || 0, (rk & 64) ? HABILIDADES.corteReuk.ondaLargo : HABILIDADES.corteReuk.largo);   // Seba r5: cono de 25° para apuntar el siguiente
    if (rk & 6) this.guardiaReuk(cx, cy, p.f || 0, true);
    if (rk & 128) this.statusFiloReuk(cx, cy - sube);   // Seba r6: status del filo (su siguiente básico ralentiza)
    if (rk & 2) for (let i = 1; i <= 3; i++) { g.globalAlpha = 0.25 - i * 0.06; g.fillStyle = PALETA.carmesi2; g.fillRect(cx - dirReal * i * 6 - 5, cy - 18, 10, 18); } g.globalAlpha = 1;   // Desvío: ecos rojos al moverse
  }
  conoReuk(cx, oy0, a0, a, largo) {   // Reuk (Seba r5): cono fijo de 25° (como el de Miller) y la línea de apunte dentro
    const g = this.g, T = this.time, H = HABILIDADES.corteReuk, cono = H.scope * Math.PI / 180, L = Math.round(largo * ESC), c0 = a0 - cono / 2, c1 = a0 + cono / 2, lat = 0.5 + 0.5 * Math.sin(T * 5);
    g.globalAlpha = 0.14 + 0.06 * lat; g.fillStyle = PALETA.carmesi1; g.beginPath(); g.moveTo(cx, oy0); g.arc(cx, oy0, L, c0, c1); g.closePath(); g.fill();
    for (const b of [c0, c1]) for (let d = 8; d <= L; d++) { const x = Math.round(cx + Math.cos(b) * d), y = Math.round(oy0 + Math.sin(b) * d); g.globalAlpha = 0.5; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.globalAlpha = 0.95; g.fillStyle = (Math.floor(d / 4 + T * 6) % 2) ? PALETA.carmesi2 : PALETA.magenta2; g.fillRect(x, y, 1, 1); }
    for (let t = c0; t <= c1; t += 0.01) { const x = Math.round(cx + Math.cos(t) * L), y = Math.round(oy0 + Math.sin(t) * L); g.globalAlpha = 0.9; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = PALETA.carmesi2; g.fillRect(x, y, 1, 1); }
    for (let d = 10; d <= L; d += 2) { const x = Math.round(cx + Math.cos(a) * d), y = Math.round(oy0 + Math.sin(a) * d); g.globalAlpha = 0.95; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = (Math.floor(d / 3 - T * 12) % 3) ? PALETA.pergamino2 : PALETA.carmesi2; g.fillRect(x, y, 1, 1); }   // apunte
    g.globalAlpha = 1;
  }
  auraReuk(cx, cy, lento, frente) {   // Reuk (ulti): aura de llamas rojas y magenta (más grande en la cámara lenta)
    const g = this.g, T = this.time, R = lento ? 17 : 14;
    if (!frente) { g.globalAlpha = 0.18 + 0.08 * Math.sin(T * 9); this.bolaPixel(cx, cy - 9, R + 2, lento ? PALETA.magenta1 : PALETA.carmesi1); g.globalAlpha = 1; }
    for (let i = 0; i < 12; i++) { const b = i * TAU / 12 + T * 1.5, sn = Math.sin(b); if ((sn > 0) !== frente) continue; const ph = (T * 2.4 + i * 0.37) % 1, x = Math.round(cx + Math.cos(b) * R), y = Math.round(cy - 4 + sn * 5 - ph * 18);
      g.globalAlpha = 1 - ph; g.fillStyle = i % 3 === 0 ? PALETA.magenta2 : ph < 0.4 ? PALETA.pergamino2 : PALETA.carmesi2; g.fillRect(x, y, 2, Math.max(1, Math.round(3 - ph * 2))); }
    g.globalAlpha = 1;
  }
  guardiaReuk(cx, cy, a, frente) {   // Reuk (Desvío, Seba r6): escudo rojo que cubre todo el cuerpo hacia donde viaja — media cúpula translúcida con borde brillante
    const g = this.g, T = this.time, oy = cy - 9, RX = 15, RY = 16, ab = 1.35;
    if (!frente) {   // relleno translúcido detrás del cuerpo
      g.globalAlpha = 0.22 + 0.08 * Math.sin(T * 20); g.fillStyle = PALETA.carmesi1;
      g.beginPath(); g.moveTo(cx, oy); for (let b = a - ab; b <= a + ab; b += 0.1) g.lineTo(cx + Math.cos(b) * RX, oy + Math.sin(b) * RY * 0.9 + (Math.abs(Math.cos(b - a)) > 0.3 ? 0 : 0)); g.closePath(); g.fill();
      g.globalAlpha = 1; return;
    }
    for (let k = 0; k <= 28; k++) {   // borde del escudo, de la cabeza a los pies
      const b = a - ab + (2 * ab) * k / 28, x = Math.round(cx + Math.cos(b) * RX), y = Math.round(oy + Math.sin(b) * RY * 0.9), alto = Math.round(6 + 6 * Math.cos(b - a));
      g.globalAlpha = 0.45; g.fillStyle = PALETA.carmesi1; g.fillRect(x - 1, y - alto, 3, alto * 2);
      g.globalAlpha = 0.95; g.fillStyle = Math.floor(T * 12 + k) % 4 === 0 ? PALETA.pergamino2 : PALETA.carmesi2; g.fillRect(x, y - alto, 1, alto * 2);
      g.fillStyle = PALETA.magenta2; g.fillRect(x, y - alto, 1, 1); g.fillRect(x, y + alto - 1, 1, 1);
    }
    g.globalAlpha = 0.35; g.fillStyle = PALETA.magenta2; { const x = Math.round(cx + Math.cos(a) * (RX - 3)), y = Math.round(oy + Math.sin(a) * (RY - 3) * 0.9); g.fillRect(x, y - 9, 1, 18); }   // brillo interior
    g.globalAlpha = 1;
  }
  statusFiloReuk(cx, cy) {   // Reuk: «filo» listo tras el Desvío — su siguiente básico ralentiza (espada roja con flecha hacia abajo)
    const g = this.g, x = cx - 14, y = cy - 37, lat = Math.floor(this.time * 4) % 2;
    g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 9, 9);
    g.fillStyle = lat ? PALETA.carmesi2 : PALETA.carmesi1; for (let i = 0; i < 6; i++) g.fillRect(x + 1 + i, y + 5 - i, 1, 1);
    g.fillStyle = PALETA.pergamino2; g.fillRect(x, y + 6, 2, 1);
    g.fillStyle = PALETA.marea2; g.fillRect(x + 5, y + 4, 1, 3); g.fillRect(x + 4, y + 5, 3, 1);   // flecha de lentitud
  }
  energiaAireReuk(cx, cy, k) {   // Reuk (3.er corte): energía roja y magenta que se junta en el aire
    const g = this.g, T = this.time;
    for (let i = 0; i < 14; i++) { const b = i * TAU / 14 + T * 4, ph = (T * 3 + i / 14) % 1, d = 26 * (1 - ph); g.globalAlpha = ph; g.fillStyle = i % 2 ? PALETA.magenta2 : PALETA.carmesi2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 12 + Math.sin(b) * d), 2, 2); }
    g.globalAlpha = 0.35 + 0.25 * Math.sin(T * 25); this.bolaPixel(cx, cy - 12, 10 + Math.round(k * 4), PALETA.magenta1); g.globalAlpha = 1;
  }
  dibujaSueloReuk(zonas) {   // Reuk (Seba 05-12): Sentencia — círculo rojo gótico: niebla carmesí, doble anillo, espinas, arcos ojivales y cruces que giran lento
    const g = this.g, T = this.time;
    for (const z of zonas) {
      if (z.kind !== 'sentenciaReuk') continue;
      const cx = this.gx(z.x), cy = this.gy(z.y), R = Math.round(z.r * ESC), al = z.prog > 0.88 ? (1 - z.prog) / 0.12 : Math.min(1, (z.prog || 0) * 10 + 0.2), lat = 0.5 + 0.5 * Math.sin(T * 3);
      if (z.w > z.r + 1) { const RM = Math.round(z.w * ESC); g.globalAlpha = 0.55; for (let i = 0; i < 32; i++) { if (i % 2) continue; const b = i * TAU / 32 + T * 0.3; g.fillStyle = PALETA.carmesi1; g.fillRect(Math.round(cx + Math.cos(b) * RM) - 1, Math.round(cy + Math.sin(b) * RM * 0.85) - 1, 3, 2); } g.globalAlpha = 1; }   // r2: hasta dónde se abre (ahí silencia)
      g.globalAlpha = 0.22 * al; this.bolaPixel(cx, cy, R, PALETA.carmesi0); g.globalAlpha = (0.16 + 0.06 * lat) * al; this.discDither(cx, cy, R - 3, PALETA.carmesi1, 2, Math.floor(T * 4)); g.globalAlpha = 1;   // niebla
      g.globalAlpha = 0.95 * al; this.ring(cx, cy, R, PALETA.tinta, 1, 3); this.ring(cx, cy, R, PALETA.carmesi2, 1, 1); this.ring(cx, cy, R - 6, PALETA.carmesi1, 0.8, 1); this.ring(cx, cy, Math.round(R * 0.45), PALETA.carmesi1, 0.6, 1);
      for (let i = 0; i < 24; i++) {   // espinas hacia afuera
        const b = i * TAU / 24 + T * 0.15, x0 = cx + Math.cos(b) * R, y0 = cy + Math.sin(b) * R * 0.85, L = i % 2 ? 4 : 7;
        this.linea(Math.round(x0), Math.round(y0), Math.round(x0 + Math.cos(b) * L), Math.round(y0 + Math.sin(b) * L * 0.85), i % 2 ? PALETA.carmesi1 : PALETA.carmesi2, 0, 0, 1);
      }
      for (let i = 0; i < 8; i++) {   // arcos ojivales entre los anillos
        const b = i * TAU / 8 - T * 0.25, r1 = R - 6, x = Math.round(cx + Math.cos(b) * (r1 - 5)), y = Math.round(cy + Math.sin(b) * (r1 - 5) * 0.85);
        g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 3, 5, 6); g.fillStyle = PALETA.carmesi2; g.fillRect(x - 1, y - 1, 1, 3); g.fillRect(x + 1, y - 1, 1, 3); g.fillRect(x, y - 2, 1, 1);
      }
      for (let i = 0; i < 4; i++) {   // cruces góticas
        const b = i * TAU / 4 + T * 0.4, x = Math.round(cx + Math.cos(b) * R * 0.45), y = Math.round(cy + Math.sin(b) * R * 0.45 * 0.85);
        g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 4, 5, 9); g.fillStyle = lat > 0.5 ? PALETA.carmesi2 : PALETA.carmesi1; g.fillRect(x, y - 3, 1, 7); g.fillRect(x - 1, y - 1, 3, 1);
      }
      for (let i = 0; i < 10; i++) { const ph = (T * 0.8 + i / 10) % 1, b = i * 2.3, d = R * (0.3 + 0.6 * ((i * 37) % 10) / 10); g.globalAlpha = (1 - ph) * 0.8 * al; g.fillStyle = i % 3 ? PALETA.carmesi2 : PALETA.magenta1; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.85 - ph * 10), 1, 2); }   // chispas que suben
      g.globalAlpha = 1;
    }
  }
  statusVulneraReuk(cx, cy) {   // vulnerable a Reuk: espada partida roja sobre la cabeza
    const g = this.g, x = cx + 9, y = cy - 36, lat = Math.floor(this.time * 5) % 2;
    g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 7, 7); g.fillStyle = lat ? PALETA.carmesi2 : PALETA.carmesi1;
    for (let i = 0; i < 5; i++) g.fillRect(x + i, y + 4 - i, 1, 1); g.fillStyle = PALETA.pergamino2; g.fillRect(x + 2, y + 2, 1, 1);
  }
  // ---- Ikik (Seba 03-12): dibujos propios, con nombre «Ikik», para no mezclarse con otros héroes
  bastonIkik(x0, y0, x1, y1, brillo) {   // Ikik: bastón de oro con la cabeza de garra y la gema roja en la punta (x1, y1)
    const g = this.g, a = Math.atan2(y1 - y0, x1 - x0);
    this.linea(x0, y0, x1, y1, PALETA.tinta, 0, 0, 4); this.linea(x0, y0, x1, y1, PALETA.oro0, 0, 0, 2); this.linea(x0, y0, x1, y1, PALETA.oro1, 0, 0, 1);
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 6)); g.fillStyle = PALETA.oro2;
    for (let i = 1; i < n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 1, 1);   // anillos
    const px = -Math.sin(a), py = Math.cos(a), hx = Math.round(x1), hy = Math.round(y1);
    g.fillStyle = PALETA.tinta; g.fillRect(hx - 3, hy - 3, 7, 7);
    g.fillStyle = PALETA.oro1; for (const s of [-1, 1]) g.fillRect(Math.round(hx + px * s * 3 + Math.cos(a) * 1) - 1, Math.round(hy + py * s * 3 + Math.sin(a) * 1) - 1, 2, 2);   // garras
    g.fillStyle = PALETA.oro2; g.fillRect(hx - 2, hy - 2, 5, 5); g.fillStyle = PALETA.carmesi1; g.fillRect(hx - 1, hy - 1, 3, 3); g.fillStyle = brillo ? PALETA.pergamino2 : PALETA.carmesi2; g.fillRect(hx - 1, hy - 1, 1, 1);
    const tx = Math.round(x1 + Math.cos(a) * 4), ty = Math.round(y1 + Math.sin(a) * 4); g.fillStyle = PALETA.tinta; g.fillRect(tx - 1, ty - 1, 3, 3); g.fillStyle = PALETA.oro2; g.fillRect(tx, ty, 1, 1);   // pico de la corona del bastón
    if (brillo) { g.globalAlpha = 0.5; this.bolaPixel(hx, hy, 4, PALETA.carmesi2); g.globalAlpha = 1; }
  }
  colaIkik(x, y, izq, T, moviendo) {   // Ikik: cola rosada larga que se mueve (atrás, en el suelo)
    const g = this.g, s = izq ? 1 : -1, amp = moviendo ? 3 : 1.5;
    let px = x, py = y;
    for (let i = 1; i <= 12; i++) {
      const nx = Math.round(x + s * i * 1.1), ny = Math.round(y + i * 0.45 + Math.sin(T * 6 - i * 0.6) * amp * i / 12 - (i > 8 ? (i - 8) * 1.2 : 0));
      g.fillStyle = PALETA.tinta; g.fillRect(Math.min(px, nx) - 1, Math.min(py, ny) - 1, Math.abs(nx - px) + 3, Math.abs(ny - py) + 3);
      px = nx; py = ny;
    }
    px = x; py = y;
    for (let i = 1; i <= 12; i++) {
      const nx = Math.round(x + s * i * 1.1), ny = Math.round(y + i * 0.45 + Math.sin(T * 6 - i * 0.6) * amp * i / 12 - (i > 8 ? (i - 8) * 1.2 : 0));
      g.fillStyle = i < 5 ? PALETA.carmesi1 : PALETA.carmesi2; g.fillRect(nx, ny, 1, 1); if (i < 7) g.fillRect(nx, ny + 1, 1, 1);
      px = nx; py = ny;
    }
  }
  dibujaIkik(p, cx, cy, izq, moviendo, sw, sube) {   // Seba (03-12): el rey rata — cola que se mueve, bastón aparte (golpe, martillazo y salto montado)
    if ((p.ik || 0) & 8) { this.montonIkik(cx, cy, moviendo); return; }   // Madriguera: bajo tierra, solo se ve el montículo que avanza
    const g = this.g, T = this.time, ik = p.ik || 0, salta = (ik & 68) !== 0, alto = (ik & 4) ? Math.round(Math.sin(Math.PI * (p.ikk || 0)) * 26) : (ik & 64) ? Math.round(3 + Math.abs(Math.sin(T * 7)) * 4) : 0;   // Seba r3: montado esperando el siguiente salto, rebota en el lugar
    let fr = 0; if (moviendo && !salta) fr = [1, 0, 2, 0][Math.floor(T * 7) % 4];
    const lx = cx - 11, ly = cy + 8 - 26 - sube - alto, X = (x) => lx + 1 + (izq ? 21 - x : x), Y = (y) => ly + 1 + y;
    const hx = X(IKIK_MANO[0]), hy = Y(IKIK_MANO[1]), dirX = izq ? -1 : 1;
    if (salta) {   // ulti: montado en el bastón — el bastón va vertical bajo él y toca el piso al caer
      const piso = cy + 8 - Math.round(alto * 0.15);
      g.globalAlpha = 0.35; g.fillStyle = PALETA.tinta; g.fillRect(cx - 7, cy + 7, 15, 2); g.globalAlpha = 1;
      this.bastonIkik(cx, piso, cx + dirX * 2, Y(-3), false);   // pogo: la punta abajo toca el piso, la gema arriba
    }
    this.colaIkik(X(IKIK_COLA[0]), Y(IKIK_COLA[1]), izq, T, moviendo);
    // el bastón en reposo / al caminar va detrás de la mano (vertical, la gema arriba)
    const pu = sw && sw.tipo === 'bastonIkik' && sw.t > 0 ? sw : null, alza = (ik & 2) !== 0;
    let base = null, punta = null, brillo = false;
    if (!salta) {
      if (alza) { const q = Math.min(1, p.ikk || 0), e = 1 - (1 - q) * (1 - q), b = -Math.PI / 2 - dirX * (0.2 + 1.15 * e); base = [hx - dirX * Math.round(e * 2), hy - Math.round(e * 3)]; punta = [base[0] + Math.cos(b) * (24 + e * 4), base[1] + Math.sin(b) * (24 + e * 4)]; brillo = Math.floor(T * 16) % 2 === 0; }   // Seba r2: martillazo — lo alza y lo lleva bien atrás de la cabeza mientras carga
      else if (pu) {   // bastonazo: baja desde arriba hacia el objetivo
        const k = 1 - pu.t / (pu.T || 0.3), e = k < 0.35 ? 0 : Math.min(1, (k - 0.35) / 0.3), a0 = -Math.PI / 2 - dirX * 0.4, a1 = pu.a || 0;
        let d = a1 - a0; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
        const b = a0 + d * e; base = [hx, hy]; punta = [hx + Math.cos(b) * 24, hy + Math.sin(b) * 22];
      } else { const bob = moviendo ? (Math.floor(T * 7) % 2) : 0; base = [hx, hy + 9]; punta = [hx + dirX * 1, hy - 17 - bob]; }
    }
    if (base && !pu && !alza) this.bastonIkik(base[0], base[1], punta[0], punta[1], false);
    this.cuerpoT4(p, 'ikik', () => ikikGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    if (pu) {   // Seba r2: estela de energía dorada y roja detrás de la punta del bastón
      const k = 1 - pu.t / (pu.T || 0.3), e = k < 0.35 ? 0 : Math.min(1, (k - 0.35) / 0.3), a0 = -Math.PI / 2 - dirX * 0.4, a1 = pu.a || 0;
      let d = a1 - a0; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      const fin = e, ini = Math.max(0, e - 0.9), fade = k > 0.8 ? (1 - k) / 0.2 : 1;
      if (e > 0) for (let i = 0; i <= 14; i++) {
        const q = ini + (fin - ini) * i / 14, b = a0 + d * q, w = i / 14;
        for (const [r, col, al] of [[25, PALETA.carmesi2, 0.55], [23, PALETA.oro2, 0.85], [21, PALETA.pergamino2, 0.6]]) {
          g.globalAlpha = al * w * fade; g.fillStyle = col; g.fillRect(Math.round(hx + Math.cos(b) * r), Math.round(hy + Math.sin(b) * r * 0.92), 2, 2);
        }
      }
      if (e >= 1) for (let i = 0; i < 5; i++) { const b = a1 + (i - 2) * 0.35, dd = 26 + (k - 0.65) * 30; g.globalAlpha = fade; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.carmesi2; g.fillRect(Math.round(hx + Math.cos(b) * dd), Math.round(hy + Math.sin(b) * dd), 1, 1); }
      g.globalAlpha = 1;
    }
    if (alza) {   // Seba r2: carga — chispas que van hacia la gema y polvo a los pies
      const q = Math.min(1, p.ikk || 0);
      for (let i = 0; i < 8; i++) { const ph = (T * 3 + i / 8) % 1, b = i * TAU / 8 + T, d = 16 * (1 - ph); g.globalAlpha = ph * (0.4 + 0.6 * q); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.carmesi2; g.fillRect(Math.round(punta[0] + Math.cos(b) * d), Math.round(punta[1] + Math.sin(b) * d), 1, 1); }
      g.globalAlpha = 0.25 + 0.35 * q; this.bolaPixel(Math.round(punta[0]), Math.round(punta[1]), Math.round(3 + q * 4), PALETA.oro2); g.globalAlpha = 1;
      for (let i = 0; i < 3; i++) { const ph = (T * 2.5 + i / 3) % 1; g.globalAlpha = 0.5 * (1 - ph); g.fillStyle = PALETA.pergamino0; g.fillRect(cx - 8 + i * 7, cy + 6 - Math.round(ph * 4), 2, 1); } g.globalAlpha = 1;
    }
    if (base && (pu || alza)) this.bastonIkik(base[0], base[1], punta[0], punta[1], brillo);
    g.fillStyle = PALETA.tinta; g.fillRect(hx - 1, hy - 1, 3, 3); g.fillStyle = PALETA.piedra2; g.fillRect(hx, hy, 1, 1);   // la mano encima del bastón
    if (ik & 128) {   // Seba r4: escarba 0,25 s antes de meterse — hoyo que se abre y tierra que vuela hacia atrás
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 8, cy + 5, 17, 4); g.fillStyle = PALETA.madera0; g.fillRect(cx - 7, cy + 6, 15, 2);
      for (let i = 0; i < 8; i++) { const ph = (T * 5 + i / 8) % 1, b = -Math.PI / 2 - dirX * (0.6 + (i % 4) * 0.25), d = 6 + ph * 16, x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy + 4 + Math.sin(b) * d + ph * ph * 14); g.globalAlpha = 1 - ph * 0.6; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i % 2 ? PALETA.madera1 : PALETA.madera2; g.fillRect(x, y, 2, 2); }
      g.globalAlpha = 1;
    }
    { const ex = X(IKIK_OJO[0]), ey = Y(IKIK_OJO[1]); g.fillStyle = Math.floor(T * 2.5) % 5 ? PALETA.carmesi2 : PALETA.pergamino2; g.fillRect(ex, ey, 1, 1); }   // ojo rojo que brilla
    { g.fillStyle = PALETA.piedra3; const wx = X(20), wy = Y(7); for (const dy of [-1, 1]) g.fillRect(Math.min(wx, wx + dirX * 3), wy + dy + (Math.floor(T * 3) % 2 && dy > 0 ? 1 : 0), 3, 1); }   // bigotes
    if (alza) { g.globalAlpha = 0.6; this.ring(punta[0], punta[1], 5 + (Math.floor(T * 20) % 2), PALETA.oro2, 1, 1); g.globalAlpha = 1; }
  }
  dibujaTierraIkik() {   // Madriguera: camino de tierra levantada que queda 2,5 s en el piso
    const L = this.tierraIkik; if (!L || !L.length) return;
    const g = this.g, D = 2.5; this.tierraIkik = L.filter(m => this.time - m.t0 < D);
    for (const m of this.tierraIkik) {
      const t = (this.time - m.t0) / D, al = t < 0.75 ? 1 : (1 - t) / 0.25, cx = this.gx(m.x), cy = this.gy(m.y), sd = ((m.x * 7 + m.y * 13) | 0) & 7;
      g.globalAlpha = 0.9 * al; g.fillStyle = PALETA.madera0; g.fillRect(cx - 5, cy + 3, 11, 4); g.fillStyle = PALETA.madera1; g.fillRect(cx - 4, cy + 2, 9, 3); g.fillStyle = PALETA.madera2; g.fillRect(cx - 2 + (sd % 3), cy + 2, 3, 1); g.fillStyle = PALETA.pergamino0; g.fillRect(cx - 3 + sd, cy + 2, 1, 1);
    }
    g.globalAlpha = 1;
  }
  montonIkik(cx, cy, moviendo) {   // Ikik bajo tierra: montículo de tierra que tiembla y suelta terrones (con la punta de la corona asomando)
    const g = this.g, T = this.time, j = moviendo ? (Math.floor(T * 14) % 2) : 0;
    g.globalAlpha = 0.35; g.fillStyle = PALETA.tinta; g.fillRect(cx - 10, cy + 6, 21, 3); g.globalAlpha = 1;
    const filas = [[-9, 9, 6], [-8, 8, 4], [-7, 7, 2], [-5, 5, 0], [-3, 3, -2]];
    for (const [a, b, y] of filas) { g.fillStyle = PALETA.tinta; g.fillRect(cx + a - 1, cy + y - 1 - j, b - a + 3, 3); }
    for (const [a, b, y] of filas) { g.fillStyle = y < 2 ? PALETA.madera2 : PALETA.madera1; g.fillRect(cx + a, cy + y - j, b - a + 1, 2); }
    g.fillStyle = PALETA.pergamino0; g.fillRect(cx - 2, cy - 2 - j, 3, 1); g.fillRect(cx + 3, cy + 1 - j, 2, 1);
    g.fillStyle = PALETA.oro2; for (const dx of [-2, 0, 2]) g.fillRect(cx + dx, cy - 5 - j, 1, 2);   // la corona asoma
    if (moviendo) for (let i = 0; i < 4; i++) { const ph = (T * 3 + i / 4) % 1, x = Math.round(cx + (i - 1.5) * 6 + Math.sin(i * 3) * 2), y = Math.round(cy - ph * 8 + ph * ph * 10); g.globalAlpha = 1 - ph; g.fillStyle = i % 2 ? PALETA.madera1 : PALETA.madera2; g.fillRect(x, y, 2, 2); } g.globalAlpha = 1;
  }
  statusMarcaIkik(cx, cy, n) {   // marcado por Ikik: 1 a 3 coronitas de oro sobre la cabeza (la 3.ª late)
    const g = this.g, T = this.time;
    for (let i = 0; i < 3; i++) {
      const x = cx - 8 + i * 6, y = cy - 40 - (i === 1 ? 1 : 0), on = i < n, lat = n === 3 && Math.floor(T * 6) % 2;
      g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 6, 5);
      g.fillStyle = on ? (lat ? PALETA.pergamino2 : PALETA.oro2) : PALETA.piedra0; g.fillRect(x, y + 1, 4, 2); g.fillRect(x, y, 1, 1); g.fillRect(x + 3, y, 1, 1); g.fillRect(x + 1, y - 1 + 1, 2, 1);
      if (on) { g.fillStyle = PALETA.carmesi2; g.fillRect(x + 1, y + 1, 1, 1); }
    }
  }
  dibujaRataIkik(u) {   // Ikik: rata de la pasiva — corre con la cola rosada
    const g = this.g, cx = this.gx(u.x), cy = this.gy(u.y), T = this.time, izq = Math.cos(u.f) < 0, fr = Math.floor(T * 12 + u.id) % 2;
    g.globalAlpha = 0.3; g.fillStyle = PALETA.tinta; g.fillRect(cx - 4, cy + 2, 9, 2); g.globalAlpha = 1;
    const s = izq ? 1 : -1; g.fillStyle = PALETA.carmesi2;
    for (let i = 1; i <= 5; i++) g.fillRect(cx + s * (3 + i), cy - 1 + Math.round(Math.sin(T * 14 + u.id - i) * (i / 3)), 1, 1);   // colita
    g.drawImage(rataIkik(fr)[izq ? 'izq' : 'der'], cx - 5, cy - 5);
    { const k = Math.max(0, Math.min(1, u.hp / (u.mh || 10))), al = this.esAliadoDe(u.owner); g.fillStyle = PALETA.tinta; g.fillRect(cx - 5, cy - 9, 11, 3); g.fillStyle = al ? PALETA.bosque2 : PALETA.carmesi2; g.fillRect(cx - 4, cy - 8, Math.max(1, Math.round(9 * k)), 1); }   // Seba r3: barra de vida
  }
  // ---- Arkion (Seba 03-12): dibujos propios, con nombre «Arkion», para no mezclarse con otros héroes
  llamaArkion(x, y, r, k) {   // llama corrupta de Arkion: rojo oscuro con centro dorado (k = 0 viva … 1 se apaga)
    const g = this.g;
    this.bolaPixel(x, y, r + 1, PALETA.tinta); this.bolaPixel(x, y, r, k > 0.6 ? PALETA.carmesi0 : PALETA.carmesi1);
    if (r > 1 && k < 0.6) this.bolaPixel(x, y - 1, r - 1, k < 0.3 ? PALETA.antorcha : PALETA.carmesi2);
    if (r > 2 && k < 0.3) { g.fillStyle = PALETA.oro2; g.fillRect(x, y - 1, 1, 1); }
  }
  dibujaArkion(p, cx, cy, izq, moviendo, sw, sube) {   // Seba (03-12 r2): general de guerra infernal — capa que ondea, cresta y cuernos en llamas, brasas, núcleo de magma
    const g = this.g, T = this.time, ak = p.ak || 0;
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 6) % 4];
    const lx = cx - 13, ly = cy + 8 - 30 - sube, X = (x) => lx + 1 + (izq ? 24 - x : x), Y = (y) => ly + 1 + y;
    this.capaArkion(cx, Y(11), moviendo, izq, p.id);
    if (ak & 8) this.escudosUltiArkion(cx, cy, false);   // ulti: escudos y fuego de atrás (antes del cuerpo)
    this.cuerpoT4(p, 'arkion', () => arkionGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    {   // Seba r3: brazos aparte — se balancean al caminar; el que golpea sale estirado hacia el objetivo (alterna los puños)
      const fase = moviendo ? [1, 0, -1, 0][Math.floor(T * 6) % 4] : 0, br = arkionBrazo();
      const pu = sw && sw.tipo === 'punoArkion' && sw.t > 0 ? sw : null, lp = pu ? pu.lado : -1;
      if (lp !== 0) g.drawImage(br.der, lx, ly + 17 + fase);
      if (lp !== 1) g.drawImage(br.izq, lx + 19, ly + 17 - fase);
      if (pu) {
        const k = 1 - pu.t / (pu.T || 0.28), e = k < 0.3 ? k / 0.3 : Math.max(0, 1 - (k - 0.3) / 0.7), a = pu.a || 0;
        const x0 = lx + 1 + (lp ? 21 : 3), y0 = Y(18), L = 3 + e * 14, x1 = Math.round(x0 + Math.cos(a) * L), y1 = Math.round(y0 + 2 + Math.sin(a) * L * 0.8);
        this.linea(x0, y0, x1, y1, PALETA.tinta, 0, 0, 5); this.linea(x0, y0, x1, y1, PALETA.madera2, 0, 0, 3); this.linea(x0, y0 - 1, x1, y1 - 1, PALETA.pergamino0, 0, 0, 1);   /* r5: brazo de piel */ g.fillStyle = PALETA.tinta; { const bx = Math.round(x0 + (x1 - x0) * 0.6), by = Math.round(y0 + (y1 - y0) * 0.6); g.fillRect(bx - 2, by - 2, 4, 4); g.fillStyle = PALETA.oro1; g.fillRect(bx - 1, by - 1, 2, 2); }   // brazalete dorado
        g.fillStyle = PALETA.tinta; g.fillRect(x1 - 3, y1 - 3, 7, 7); g.fillStyle = PALETA.noche; g.fillRect(x1 - 2, y1 - 2, 5, 5); g.fillStyle = PALETA.piedra1; g.fillRect(x1 - 2, y1 - 2, 2, 1);
        const kx = Math.round(x1 + Math.cos(a) * 2), ky = Math.round(y1 + Math.sin(a) * 2); g.fillStyle = PALETA.oro2; g.fillRect(kx - 1, ky - 1, 2, 2); g.fillStyle = PALETA.oro1; g.fillRect(kx, ky, 1, 1);   // nudillos dorados
        if (e > 0.6) { g.globalAlpha = e; this.llamaArkion(kx, ky, 2, 0.1); this.ring(kx, ky, Math.round(2 + (1 - e) * 6), PALETA.antorcha, 1, 1); g.globalAlpha = 1; }
      }
    }
    {   // ojos que arden, núcleo de magma que late, cresta y puntas de los cuernos en llamas
      const parp = Math.floor(T * 9) % 4, lat = 0.5 + 0.5 * Math.sin(T * 4);
      for (const [x, y] of ARKION_OJOS) { g.fillStyle = parp ? PALETA.antorcha : PALETA.oro2; g.fillRect(Math.min(X(x), X(x + 1)), Y(y), 2, 1); }
      g.globalAlpha = 0.35 + 0.35 * lat; g.fillStyle = PALETA.oro2; g.fillRect(X(ARKION_GEMA[0]), Y(ARKION_GEMA[1]) - 1, 1, 3); g.fillStyle = PALETA.antorcha; g.fillRect(X(ARKION_GEMA[0]) - 1, Y(ARKION_GEMA[1]), 3, 1); g.globalAlpha = 1;
      for (let i = 0; i < 3; i++) { const ph = (T * 2.2 + i / 3) % 1; this.llamaArkion(X(12) + Math.round(Math.sin(T * 7 + i * 2) * 1), Y(3) - 1 - Math.round(ph * 6), Math.max(1, 2 - Math.floor(ph * 2)), ph); }
      for (const hx of [1, 23]) { const ph = (T * 3 + hx * 0.13) % 1; this.llamaArkion(X(hx), Y(0) - 1 - Math.round(ph * 3), 1, ph); }
      for (let i = 0; i < 6; i++) { const ph = (T * 0.9 + i / 6) % 1, x = Math.round(cx + Math.sin(i * 2.3 + T * 1.7) * (6 + i * 1.6)), y = Y(14) - Math.round(ph * 22); g.globalAlpha = 1 - ph; g.fillStyle = i % 3 ? PALETA.antorcha : PALETA.oro2; g.fillRect(x, y, 1, 1); }   // brasas que suben
      g.globalAlpha = 1;
    }
    if ((ak & 32) && !(ak & 256)) { const lat = Math.floor(T * 12) % 2; g.globalAlpha = 0.7; for (const fx of [2, 22]) { this.bolaPixel(X(fx), Y(21), 4 + lat, PALETA.carmesi2); this.bolaPixel(X(fx), Y(21), 2, PALETA.oro2); } g.globalAlpha = 1; }   // casteando: los puños se cargan
    if (ak & 8) this.escudosUltiArkion(cx, cy, true);   // ulti (Seba r6): escudos que giran a su alrededor (los de adelante) + fuego a los pies
    if (ak & 256) {   // Coraza (Seba r6): la canalización — placas doradas que vuelan hacia él y arman la barrera
      const ph = Math.min(1, (T * 4) % 1);
      for (let i = 0; i < 10; i++) { const b = i * TAU / 10 + T * 2, q = (ph + i / 10) % 1, d = 30 - q * 12, x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy - 9 + Math.sin(b) * d * 0.9); g.globalAlpha = 0.4 + 0.6 * q; this.placaArkion(x, y); }
      g.globalAlpha = 0.25 + 0.2 * Math.sin(T * 25); this.ring(cx, cy - 9, 18, PALETA.pergamino2, 1, 1); g.globalAlpha = 1;
    }
    if (ak & 1) {   // Coraza del abismo (Seba r6): barrera dorada que protege — burbuja translúcida con brillo que la recorre, hexágonos y placas fijas en el borde
      const lat = 0.5 + 0.5 * Math.sin(T * 3), R = 19, oy = cy - 9;
      g.globalAlpha = 0.14 + 0.05 * lat; this.bolaPixel(cx, oy, R, PALETA.oro1); g.globalAlpha = 0.18; this.discDither(cx, oy, R - 1, PALETA.pergamino2, 3, 0); g.globalAlpha = 1;
      this.ring(cx, oy, R, PALETA.tinta, 1, 3); this.ring(cx, oy, R, PALETA.oro2, 1, 1); g.globalAlpha = 0.6; this.ring(cx, oy, R - 3, PALETA.oro1, 0.5, 1); g.globalAlpha = 1;
      const b0 = T * 2.2; this.arc(cx, oy, R - 1, b0, b0 + 0.9, PALETA.pergamino2, 1); this.arc(cx, oy, R - 2, b0 + 0.2, b0 + 0.6, PALETA.pergamino2, 1);   // brillo que recorre la burbuja
      for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + 0.5, x = Math.round(cx + Math.cos(b) * R), y = Math.round(oy + Math.sin(b) * R); this.placaArkion(x, y); }
      g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 9, oy - 11, 2, 1); g.fillRect(cx - 10, oy - 10, 1, 2);   // reflejo
    }
    if (ak & 2) for (let i = 0; i < 2; i++) { const ph = (T * 1.5 + i / 2) % 1, x = cx + (i ? 9 : -9), y = Math.round(ly - 2 + ph * 8); g.globalAlpha = 1 - ph; g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 1, 5, 4); g.fillStyle = PALETA.piedra2; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y + 1, 1, 1); g.globalAlpha = 1; }   // pesado: flechas hacia abajo
    if (ak & 4) { const n = (ak >> 6) & 3; for (let i = 0; i < n; i++) { const x = cx - (n - 1) * 4 + i * 8; this.llamaArkion(x, ly - 6 + Math.round(Math.sin(T * 8 + i) * 1), 2, 0.1); } }   // héroes enemigos en su zona: llamitas sobre la cabeza
  }
  placaArkion(x, y) {   // Arkion: placa de escudo dorada (con borde negro y centro rojo)
    const g = this.g; g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = PALETA.oro1; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = PALETA.oro2; g.fillRect(x - 1, y - 1, 2, 1); g.fillStyle = PALETA.carmesi1; g.fillRect(x, y, 1, 1);
  }
  escudoUltiArkion(x, y) {   // Arkion (ulti): escudo de lágrima rojo con borde dorado y calavera
    const F = ['.kkkkk.', 'kOyyyOk', 'kOqqqOk', 'kOkqkOk', 'kRqqqRk', '.kRRRk.', '..kRk..', '...k...'];   // Seba (05-12, rendimiento): imagen guardada (antes 1 rectángulo por píxel)
    this.formaEn('escUltiAk', 7, 8, (cg) => { for (let r = 0; r < F.length; r++) for (let c = 0; c < 7; c++) { const ch = F[r][c]; if (ch === '.') continue; cg.fillStyle = CHAR[ch]; cg.fillRect(c, r, 1, 1); } }, Math.round(x) - 3, Math.round(y) - 4);
  }
  escudosUltiArkion(cx, cy, frente) {   // Arkion (ulti, Seba r6): 4 escudos que giran alrededor (los de atrás antes del cuerpo) y el anillo de fuego a los pies
    const T = this.time;
    this.fuegoPiesArkion(cx, cy, frente);
    for (let i = 0; i < 4; i++) { const b = T * 2.4 + i * TAU / 4, sn = Math.sin(b); if ((sn > 0) !== frente) continue; const x = Math.round(cx + Math.cos(b) * 19), y = Math.round(cy - 8 + sn * 6 + Math.sin(T * 4 + i) * 1); this.g.globalAlpha = frente ? 1 : 0.8; this.escudoUltiArkion(x, y); }
    this.g.globalAlpha = 1;
  }
  fuegoPiesArkion(cx, cy, frente) {   // Arkion (ulti): anillo de llamas a los pies (atrás antes del cuerpo, adelante después)
    const T = this.time;
    for (let i = 0; i < 14; i++) { const b = i * TAU / 14 + T * 0.8, sn = Math.sin(b); if ((sn > 0) !== frente) continue; const ph = (T * 2.5 + i * 0.29) % 1; this.llamaArkion(Math.round(cx + Math.cos(b) * 16), Math.round(cy + 6 + sn * 5 - ph * 5), Math.max(1, Math.round(3 - ph * 2)), ph); }
  }
  dibujaSueloArkion(zonas) {   // Seba r7: solo fuego, claro y transparente a ratos — llamas irregulares que nacen y se apagan por toda la zona (el daño es la zona entera)
    const g = this.g, T2 = this.time;
    const hs = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    for (const z of zonas) {
      if (z.kind !== 'corrupcionArkion') continue;
      const cx = this.gx(z.x), cy = this.gy(z.y), R = Math.round(z.r * ESC), al = z.prog > 0.85 ? (1 - z.prog) / 0.15 : Math.min(1, z.prog * 8 + 0.3);
      g.globalAlpha = 0.2 * al; this.discDither(cx, cy, R, PALETA.antorcha, 2, Math.floor(T2 * 5)); g.globalAlpha = 1;   // resplandor tibio (sin fondo negro)
      for (let i = 0; i < 7; i++) { const b = hs(z.id * 7 + i) * TAU, d = R * 0.65 * Math.sqrt(hs(i + 50)), x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy + Math.sin(b) * d * 0.8); g.globalAlpha = (0.12 + 0.08 * Math.sin(T2 * 3 + i)) * al; this.bolaPixel(x, y, Math.round(R * 0.22), PALETA.carmesi2); }   // manchas de calor irregulares
      for (let i = 0; i < 40; i++) { const k = Math.floor(R * 1.2 + i * 8) % 360; const b = i * 2.39996 + Math.sin(T2 * 0.7 + i) * 0.05, rr = R * (0.94 + 0.05 * Math.sin(T2 * 3 + i * 1.7)); g.globalAlpha = (0.5 + 0.3 * Math.sin(T2 * 6 + i * 2.1)) * al; const ex = Math.round(cx + Math.cos(b) * rr), ey = Math.round(cy + Math.sin(b) * rr * 0.8); g.fillStyle = i % 3 ? PALETA.antorcha : PALETA.carmesi2; g.fillRect(ex - 1, ey, 3, 1); g.fillStyle = PALETA.oro2; g.fillRect(ex, ey - 1 - ((i + Math.floor(T2 * 8)) % 3), 1, 1); }   // borde de brasas (se ve hasta dónde llega)
      const N = Math.max(14, Math.round(R * R / 140));   // Seba (03-12, lag): la mitad de llamas (cada una más barata de dibujar)
      for (let i = 0; i < N; i++) {   // llamas: cada una nace, crece y se apaga en otro lugar
        const vel = 1.1 + hs(i + 9) * 0.9, u = T2 * vel + hs(i + 3), ciclo = Math.floor(u), ph = u - ciclo, sd = z.id * 31 + i * 13 + ciclo * 7;
        const b = hs(sd) * TAU, d = R * 0.92 * Math.sqrt(hs(sd + 1)), x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy + Math.sin(b) * d * 0.8);
        const h = Math.round((6 + hs(sd + 2) * 9) * Math.sin(Math.PI * ph));
        if (h < 1) continue;
        g.globalAlpha = 0.25 * al; g.fillStyle = PALETA.antorcha; g.fillRect(x - 4, y - 1, 9, 2); g.fillRect(x - 3, y - 2, 7, 4);   // brillo en el piso
        g.globalAlpha = (0.6 + 0.35 * Math.sin(Math.PI * ph)) * al; this.llamaSueloArkion(x, y, h, Math.floor(T2 * 12 + i));
      }
      g.globalAlpha = 1;
    }
  }
  llamaSueloArkion(x, y, h, f) {   // Arkion: lengua de fuego sin contorno (rojo abajo, naranja, amarillo y punta clara)
    f = ((f % 6) + 6) % 6;   // Seba (03-12, lag): cada llama (alto × cuadro) se guarda como imagen; antes eran hasta 15 rectángulos por llama y cuadro
    this.formaEn(`lsa${h}|${f}`, 7, h + 1, (cg) => {
      for (let k = 0; k < h; k++) {
        const q = k / h, w = q < 0.3 ? 5 : q < 0.55 ? 3 : q < 0.8 ? 2 : 1, dx = (k > 1 && (f + k) % 3 === 0) ? ((f >> 1) % 2 ? 1 : -1) : 0;
        cg.fillStyle = q < 0.25 ? PALETA.carmesi1 : q < 0.55 ? PALETA.antorcha : q < 0.85 ? PALETA.oro2 : PALETA.pergamino2;
        cg.fillRect(3 - (w >> 1) + dx, h - k, w, 1);
      }
    }, x - 3, y - h);
  }
  capaArkion(cx, y0, moviendo, izq, id) {   // Arkion: capa roja rasgada que ondea detrás (se abre más al caminar y se va hacia atrás)
    // Seba (03-12): movimiento fluido — el vuelo y el corrimiento hacia atrás se acercan de a poco a su valor (sin saltos al arrancar, frenar o girar)
    const g = this.g, T = this.time, N = 17;
    if (!this._capaAk) this._capaAk = new Map();
    let st = this._capaAk.get(id); if (!st) { st = { m: 0, a: 0, t: T }; this._capaAk.set(id, st); }
    const dt = Math.min(0.1, Math.max(0, T - st.t)), q = 1 - Math.exp(-dt * 4); st.t = T;
    st.m += ((moviendo ? 1 : 0) - st.m) * q; st.a += ((moviendo ? (izq ? 1 : -1) : 0) - st.a) * q;
    const amp = 0.7 + 0.6 * st.m, atras = st.a;
    for (let pasada = 0; pasada < 2; pasada++) for (let r = 0; r < N; r++) {
      const k = r / (N - 1), hw = 10.5 + k * 3.5, ola = Math.sin(T * 3.5 + r * 0.3) * amp * k, sh = atras * k * 2.5;
      let xl = Math.round(cx - hw + ola + sh), xr = Math.round(cx + hw + ola * 0.7 + sh);
      if (pasada === 0) { g.fillStyle = PALETA.tinta; g.fillRect(xl - 1, y0 + r - 1, xr - xl + 3, 3); continue; }
      g.fillStyle = PALETA.carmesi0; g.fillRect(xl, y0 + r, xr - xl + 1, 1);
      g.fillStyle = PALETA.carmesi1; g.fillRect(xl + 1, y0 + r, 1, 1); g.fillRect(xr - 1, y0 + r, 1, 1);
    }
    const yb = y0 + N, hw = 14, ola = Math.sin(T * 3.5 + N * 0.3) * amp, sh = atras * 2.5;
    for (let x = -hw; x <= hw; x += 2) {   // flecos rasgados con brasas en el borde
      const L = 1 + ((x * 7 + 40) % 3) + Math.round((0.5 + 0.5 * Math.sin(T * 4 + x)) * (1 + st.m)), xx = Math.round(cx + x + ola + sh);
      g.fillStyle = PALETA.tinta; g.fillRect(xx - 1, yb - 1, 3, L + 2); g.fillStyle = PALETA.carmesi0; g.fillRect(xx, yb - 1, 1, L);
      if (Math.floor(T * 8 + x) % 5 === 0) { g.fillStyle = PALETA.antorcha; g.fillRect(xx, yb + L - 1, 1, 1); }
    }
  }
  statusProvocadoArkion(cx, cy) {   // provocado por Arkion: yelmo con cuernos y ojos rojos sobre la cabeza, con cadenas rojas
    const g = this.g, T = this.time, x = cx, y = cy + Math.round(Math.sin(T * 5) * 1);   // Seba (03-12): se dibuja sobre el nombre y los íconos (cy = esa altura)
    g.globalAlpha = 0.35 + 0.2 * Math.sin(T * 8); this.bolaPixel(x, y, 9, PALETA.carmesi1); g.globalAlpha = 1;
    g.fillStyle = PALETA.tinta; g.fillRect(x - 5, y - 4, 11, 9); g.fillRect(x - 6, y - 8, 3, 5); g.fillRect(x + 4, y - 8, 3, 5);
    g.fillStyle = PALETA.oro2; g.fillRect(x - 5, y - 7, 1, 3); g.fillRect(x + 5, y - 7, 1, 3);
    g.fillStyle = PALETA.noche; g.fillRect(x - 4, y - 3, 9, 7); g.fillStyle = PALETA.oro1; g.fillRect(x - 4, y - 3, 9, 1);
    g.fillStyle = PALETA.carmesi2; g.fillRect(x - 3, y, 2, 1); g.fillRect(x + 2, y, 2, 1);   // ojos rojos
  }
  revolverMiller(x, y, a) {   // Seba r3: revólver orientado (la cacha siempre hacia abajo), contorno negro marcado, cromado y gris
    const g = this.g, ca = Math.cos(a), sa = Math.sin(a), lado = ca >= -0.05 ? 1 : -1, nx = -sa * lado, ny = ca * lado;   // «abajo» del arma: hacia el suelo de la pantalla
    const pix = [];   // [d (a lo largo), l (abajo del arma), color]
    for (let d = 1; d <= 10; d++) pix.push([d, 0, d >= 9 ? PALETA.piedra3 : PALETA.piedra2], [d, -1, d % 3 === 0 ? PALETA.pergamino2 : PALETA.piedra3]);   // cañón: arriba cromado, abajo gris
    pix.push([10, -2, PALETA.tinta]);   // mira
    for (let d = -2; d <= 1; d++) for (let l = -1; l <= 1; l++) pix.push([d, l, (d + l + 4) % 2 ? PALETA.piedra3 : PALETA.piedra1]);   // tambor con recámaras
    pix.push([-1, -1, PALETA.pergamino2]);   // brillo del tambor
    pix.push([-3, -2, PALETA.tinta], [-3, -1, PALETA.piedra2], [-3, 0, PALETA.piedra2]);   // martillo y armazón
    pix.push([0, 2, PALETA.tinta], [-1, 3, PALETA.tinta], [0, 3, PALETA.tinta]);   // guardamonte
    for (let i = 0; i < 3; i++) pix.push([-3 - i, 1 + i, PALETA.madera1], [-4 - i, 1 + i, PALETA.madera2]);   // cacha de madera, hacia atrás y abajo
    pix.push([-6, 4, PALETA.piedra2]);   // pomo
    const x0 = x - (ca * -4.5 + nx * 2.5), y0 = y - (sa * -4.5 + ny * 2.5);   // Seba r4: (x, y) es la mano — la cacha queda en ella
    const at = (d, l) => [Math.round(x0 + ca * d + nx * l), Math.round(y0 + sa * d + ny * l)];
    g.fillStyle = PALETA.tinta; for (const [d, l] of pix) { const [px, py] = at(d, l); g.fillRect(px - 1, py - 1, 3, 3); }   // contorno negro grueso
    for (const [d, l, c] of pix) { if (c === PALETA.tinta) continue; const [px, py] = at(d, l); g.fillStyle = c; g.fillRect(px, py, 1, 1); }
    { const [px, py] = at(-4.5, 2.5); g.fillStyle = PALETA.tinta; g.fillRect(px - 2, py - 2, 5, 5); g.fillStyle = PALETA.noche; g.fillRect(px - 1, py - 1, 3, 3); g.fillStyle = PALETA.piedra1; g.fillRect(px - 1, py - 1, 1, 1); }   // mano con guante negro sobre la cacha
  }
  dibujaMiller(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, mi = p.mi || 0, H = HABILIDADES.disparosMiller;
    if (mi & 1) {   // rodando: bola negra con ribetes blancos que gira, el sombrero encima y polvo
      const yc = cy - 6 - sube, giro = T * 14 * (izq ? -1 : 1);
      g.globalAlpha = 0.35; this.bolaPixel(cx, cy + 7, 9, PALETA.tinta); g.globalAlpha = 1;
      for (let i = 1; i <= 4; i++) { const ph = (T * 5 + i / 4) % 1; g.globalAlpha = 0.5 * (1 - ph); this.bolaPixel(cx + (izq ? 1 : -1) * (6 + i * 5), cy + 5 - Math.round(ph * 5), 2 + (i % 2), PALETA.pergamino0); } g.globalAlpha = 1;   // polvo
      this.bolaPixel(cx, yc, 10, PALETA.tinta); this.bolaPixel(cx, yc, 9, PALETA.noche);
      for (let i = 0; i < 2; i++) { const b = giro + i * Math.PI; for (let d = -8; d <= 8; d++) { g.fillStyle = PALETA.piedra3; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(yc + Math.sin(b) * d), 1, 1); } }   // ribetes que giran
      this.bolaPixel(cx, yc, 3, PALETA.pergamino2);
      this.revolverMiller(Math.round(cx + Math.cos(giro * 0.5) * 8), Math.round(yc + Math.sin(giro * 0.5) * 8), giro * 0.5);   // el revólver gira con él
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 8, yc - 14, 17, 3); g.fillRect(cx - 3, yc - 18, 7, 5); g.fillStyle = PALETA.noche; g.fillRect(cx - 7, yc - 13, 15, 1); g.fillRect(cx - 2, yc - 17, 5, 3); g.fillStyle = PALETA.piedra3; g.fillRect(cx, yc - 15, 1, 1);   // sombrero
      return;
    }
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 6) % 4];
    const lx = cx - 10, ly = cy + 8 - 26 - sube, X = (x) => lx + 1 + (izq ? 18 - x : x);
    if (mi & 8) for (let i = 1; i <= 3; i++) { const ph = (T * 4 + i / 3) % 1; g.globalAlpha = 0.45 * (1 - ph); this.bolaPixel(cx + (izq ? 1 : -1) * (5 + i * 4), cy + 6 - Math.round(ph * 3), 2, PALETA.pergamino0); }   // prisa: polvo
    g.globalAlpha = 1;
    const apunta = (mi & 2) !== 0, dispara = sw && sw.t > 0, a0 = p.mA || 0;
    if (apunta) {   // ulti: cono FIJO (Seba r2; r5: límites más claros) — se apunta dentro de él
      const L = Math.round(H.alcance * ESC), c0 = a0 - H.cono / 2, c1 = a0 + H.cono / 2, lat = 0.5 + 0.5 * Math.sin(T * 5), oy0 = cy - 8;
      g.globalAlpha = 0.12 + 0.05 * lat; g.fillStyle = PALETA.carmesi1; g.beginPath(); g.moveTo(cx, oy0); g.arc(cx, oy0, L, c0, c1); g.closePath(); g.fill();
      g.globalAlpha = 0.10; g.fillStyle = PALETA.carmesi0; g.beginPath(); g.moveTo(cx, oy0); g.arc(cx, oy0, Math.round(L * 0.5), c0, c1); g.closePath(); g.fill();
      for (const b of [c0, c1]) {   // bordes: línea gruesa con contorno negro y flechas en la punta
        for (let d = 8; d <= L; d++) { const x = Math.round(cx + Math.cos(b) * d), y = Math.round(oy0 + Math.sin(b) * d); g.globalAlpha = 0.55; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); }
        for (let d = 8; d <= L; d++) { const x = Math.round(cx + Math.cos(b) * d), y = Math.round(oy0 + Math.sin(b) * d); g.globalAlpha = 0.95; g.fillStyle = (Math.floor(d / 4 + T * 6) % 2) ? PALETA.carmesi2 : PALETA.pergamino2; g.fillRect(x, y, 1, 1); }
      }
      g.globalAlpha = 0.9; for (let t = c0; t <= c1; t += 0.02) { const x = Math.round(cx + Math.cos(t) * L), y = Math.round(oy0 + Math.sin(t) * L); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); }
      for (let t = c0; t <= c1; t += 0.02) { const x = Math.round(cx + Math.cos(t) * L), y = Math.round(oy0 + Math.sin(t) * L); g.fillStyle = PALETA.carmesi2; g.fillRect(x, y, 1, 1); }   // arco del final
      g.globalAlpha = 1;
    }
    this.cuerpoT4(p, 'miller', () => millerGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    if (Math.floor(T * 2) % 5 === 0) { g.fillStyle = PALETA.pergamino2; g.fillRect(X(MILLER_ESTRELLA[0]), ly + 1 + MILLER_ESTRELLA[1], 1, 1); }   // la estrella del sombrero brilla
    { const ox = X(MILLER_OJO[0]), oy = ly + 1 + MILLER_OJO[1], lat = 0.5 + 0.5 * Math.sin(T * 2.2); g.globalAlpha = 0.25 + 0.25 * lat; g.fillStyle = PALETA.acero2; g.fillRect(ox - 1, oy, 3, 1); g.globalAlpha = 1; g.fillStyle = lat > 0.7 ? PALETA.pergamino2 : PALETA.acero2; g.fillRect(ox, oy, 1, 1); }   // Seba r4: el ojo pálido brilla en la sombra del ala
    if (Math.floor(T * 2 + 1) % 6 === 0) { g.fillStyle = PALETA.pergamino2; g.fillRect(X(MILLER_PLACA[0]), ly + 1 + MILLER_PLACA[1], 1, 1); }   // la placa brilla
    const hx = X(MILLER_MANO[0]), hy = ly + 1 + MILLER_MANO[1], a = apunta ? (p.mAp || 0) : dispara ? (Number.isFinite(sw.a) ? sw.a : (p.f || 0)) : (izq ? Math.PI + 1.35 : -1.35);   // en reposo: revólver arriba, como en la referencia; en la ulti, el apuntado que manda el servidor
    if (apunta) {   // Seba r5: apuntado como el rayo de Argus — un haz que sale del centro de Miller (el mismo origen que el cono y que el disparo real) hasta el final del alcance
      const L = Math.round(H.alcance * ESC), oy0 = cy - 8, ca = Math.cos(a), sa = Math.sin(a);
      for (let d = 6; d <= L; d++) { const x = Math.round(cx + ca * d), y = Math.round(oy0 + sa * d); g.globalAlpha = 0.35; g.fillStyle = PALETA.carmesi0; g.fillRect(x - 1, y - 1, 3, 3); }
      for (let d = 6; d <= L; d++) { const x = Math.round(cx + ca * d), y = Math.round(oy0 + sa * d); g.globalAlpha = 0.95; g.fillStyle = (Math.floor(d / 3 - T * 10) % 3 === 0) ? PALETA.pergamino2 : PALETA.carmesi2; g.fillRect(x, y, 1, 1); }
      g.globalAlpha = 1; const mx = Math.round(cx + ca * L), my = Math.round(oy0 + sa * L); this.ring(mx, my, 6, PALETA.tinta, 1, 1); this.ring(mx, my, 5, PALETA.carmesi2, 1, 1); g.fillStyle = PALETA.pergamino2; g.fillRect(mx - 8, my, 4, 1); g.fillRect(mx + 5, my, 4, 1); g.fillRect(mx, my - 8, 1, 4); g.fillRect(mx, my + 5, 1, 4); g.fillRect(mx, my, 1, 1);
      const n = (mi >> 4) & 3; for (let i = 0; i < H.disparos; i++) { const bx = cx - 8 + i * 6, by = ly - 9; g.fillStyle = PALETA.tinta; g.fillRect(bx - 1, by - 1, 4, 7); g.fillStyle = i < n ? PALETA.oro2 : PALETA.piedra0; g.fillRect(bx, by, 2, 5); g.fillStyle = i < n ? PALETA.oro1 : PALETA.piedra0; g.fillRect(bx, by + 3, 2, 2); }   // balas
    }
    { const t0 = this.recargaMillerVista && this.recargaMillerVista.get(p.id), e = t0 !== undefined ? this.time - t0 : 9;   // Seba r7: pasiva — revólver grande sobre la cabeza que gira el tambor, con una bala dorada que entra
      if (e < 1.3) { const al = e > 1.0 ? (1.3 - e) / 0.3 : 1, sube = Math.round(Math.min(1, e * 6) * 4), x = cx - 2, y = cy - 54 - sube;   // encima del nombre
        g.globalAlpha = al * (0.35 + 0.2 * Math.sin(this.time * 12)); this.bolaPixel(x + 2, y, 10, PALETA.oro2); g.globalAlpha = al;
        this.revolverMiller(x - 4, y + 4, -0.15);
        const ph = Math.min(1, e * 2.5); g.fillStyle = PALETA.tinta; g.fillRect(x + 8, y - 10 + Math.round(ph * 8), 4, 6); g.fillStyle = PALETA.oro2; g.fillRect(x + 9, y - 9 + Math.round(ph * 8), 2, 4); g.fillStyle = PALETA.oro1; g.fillRect(x + 9, y - 7 + Math.round(ph * 8), 2, 2);   // bala que entra
        if (e > 0.4) { g.fillStyle = PALETA.oro2; g.fillRect(x + 14, y - 6, 1, 3); g.fillRect(x + 13, y - 5, 3, 1); g.fillRect(x + 17, y - 6, 1, 3); }   // «+1»
        g.globalAlpha = 1; } }
    const ret = dispara ? Math.round(Math.sin(Math.PI * (1 - sw.t / (sw.T || 0.2))) * 2) : 0;   // retroceso
    this.revolverMiller(hx - Math.round(Math.cos(a) * ret), hy - Math.round(Math.sin(a) * ret), a);
  }
  statusMarcaMiller(cx, cy) {   // marcado por la granada: mira roja y blanca sobre el héroe
    const g = this.g, T = this.time, y = cy - 34, r = 5 + (Math.floor(T * 4) % 2);
    g.fillStyle = PALETA.tinta; g.fillRect(cx - 8, y - 1, 17, 3); g.fillRect(cx - 1, y - 8, 3, 17);
    this.ring(cx, y, r, PALETA.carmesi2, 1, 1); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 7, y, 4, 1); g.fillRect(cx + 4, y, 4, 1); g.fillRect(cx, y - 7, 1, 4); g.fillRect(cx, y + 4, 1, 4); g.fillStyle = PALETA.carmesi2; g.fillRect(cx, y, 1, 1);
  }
  // ---- Ton (Seba 02-12): dibujos propios, con nombre «Ton», para no mezclarse con otros héroes
  botellaTon(x, y, giro, s) {   // botella verde de vino (s = 1 chica, 2 grande)
    const g = this.g, q = Math.floor(giro) % 4;
    if (q % 2 === 0) { g.fillStyle = PALETA.tinta; g.fillRect(x - 2 * s, y - 3 * s, 4 * s + 1, 7 * s); g.fillRect(x - s, y - (q ? -4 : 5) * s, 2 * s + 1, 2 * s); g.fillStyle = PALETA.bosque1; g.fillRect(x - 2 * s + 1, y - 3 * s + 1, 4 * s - 1, 7 * s - 2); g.fillStyle = PALETA.pergamino1; g.fillRect(x - s, y - s, 2 * s, 2 * s); g.fillStyle = PALETA.bosque2; g.fillRect(x - 2 * s + 1, y - 3 * s + 1, 1, 2 * s); }
    else { g.fillStyle = PALETA.tinta; g.fillRect(x - 3 * s, y - 2 * s, 7 * s, 4 * s + 1); g.fillRect(x + (q === 1 ? 4 : -6) * s, y - s, 2 * s, 2 * s + 1); g.fillStyle = PALETA.bosque1; g.fillRect(x - 3 * s + 1, y - 2 * s + 1, 7 * s - 2, 4 * s - 1); g.fillStyle = PALETA.pergamino1; g.fillRect(x - s, y - s, 2 * s, 2 * s); }
  }
  tonelTon(x, y, ang, s) {   // Seba r3: tonel chico de Ton (con lo que pega) — madera, aros de hierro y tapón de vino; ang = inclinación
    const g = this.g, ca = Math.cos(ang), sa = Math.sin(ang), P = (u, v, c) => { g.fillStyle = c; g.fillRect(Math.round(x + ca * u - sa * v), Math.round(y + sa * u + ca * v), s, s); };
    for (let u = -4; u <= 4; u++) for (let v = -3; v <= 3; v++) if (Math.abs(v) < 3 || Math.abs(u) < 4) { P(u * s, v * s, PALETA.tinta); }
    for (let u = -3; u <= 3; u++) for (let v = -2; v <= 2; v++) P(u * s, v * s, Math.abs(u) === 2 ? PALETA.piedra2 : (v + 8) % 2 ? PALETA.madera1 : PALETA.madera2);
    P(4 * s, 0, PALETA.magenta1); P(-3 * s, -2 * s, PALETA.madera2);
  }
  esSimioTon(id) { const m = this.metaVista && id !== undefined && id !== null ? this.metaVista.get(id) : null; return !!(m && m.build && m.build.heroe === 'ton' && m.build.skin === 'simio'); }   // Seba (07-12): skin Simio de Ton
  hayTonSimio() { if (!this.metaVista) return false; for (const m of this.metaVista.values()) if (m.build && m.build.heroe === 'ton' && m.build.skin === 'simio') return true; return false; }
  platanoTon(x, y, giro, s) {   // skin Simio: plátano (s = 1 chico, 2 grande) que gira
    const g = this.g, a0 = giro * 1.2, pts = [];
    for (let i = 0; i <= 6; i++) { const b = a0 - 1.1 + 2.2 * i / 6; pts.push([Math.round(x + Math.cos(b) * 3 * s), Math.round(y + Math.sin(b) * 3 * s)]); }
    for (const [px, py] of pts) { g.fillStyle = PALETA.tinta; g.fillRect(px - s, py - s, 2 * s + 1, 2 * s + 1); }
    pts.forEach(([px, py], i) => { g.fillStyle = i === 0 || i === 6 ? PALETA.madera0 : i % 2 ? PALETA.oro2 : PALETA.oro1; g.fillRect(px - (s > 1 ? 1 : 0), py - (s > 1 ? 1 : 0), s > 1 ? 2 : 1, s > 1 ? 2 : 1); });
    g.fillStyle = PALETA.pergamino2; g.fillRect(pts[3][0], pts[3][1], 1, 1);   // brillo
  }
  platanoArmaTon(x, y, ang, L = 8) {   // Seba r2: el arma del simio — un plátano grande y curvo; (x, y) = el tallo en la mano, ang = hacia dónde apunta la punta
    const g = this.g, ca = Math.cos(ang), sa = Math.sin(ang), nx = -sa, ny = ca, pts = [];
    for (let i = 0; i <= L * 2; i++) { const u = i / 2, q = u / L, curva = Math.sin(q * Math.PI) * L * 0.38, w = q < 0.12 || q > 0.88 ? 0 : 1; pts.push([x + ca * u + nx * curva, y + sa * u + ny * curva, w, q]); }
    for (const [px, py, w] of pts) { g.fillStyle = PALETA.tinta; g.fillRect(Math.round(px) - w - 1, Math.round(py) - w - 1, w * 2 + 3, w * 2 + 3); }
    for (const [px, py, w, q] of pts) {
      const X = Math.round(px), Y = Math.round(py);
      if (q < 0.12) { g.fillStyle = PALETA.madera1; g.fillRect(X, Y, 1, 1); continue; }   // tallo
      if (q > 0.93) { g.fillStyle = PALETA.madera0; g.fillRect(X, Y, 1, 1); continue; }   // puntita
      g.fillStyle = PALETA.oro2; g.fillRect(X - w, Y - w, w * 2 + 1, w * 2 + 1);
      g.fillStyle = PALETA.oro1; g.fillRect(Math.round(px + nx * w), Math.round(py + ny * w), 1, 1);   // sombra en la curva de adentro
      if (q > 0.35 && q < 0.6) { g.fillStyle = PALETA.pergamino2; g.fillRect(Math.round(px - nx * w), Math.round(py - ny * w), 1, 1); }   // brillo
    }
  }
  racimoTonSimio(x, y, ang, s) {   // skin Simio: racimo de 3 plátanos con el tallo en la mano
    const g = this.g, ca = Math.cos(ang), sa = Math.sin(ang);
    for (const d of [-0.5, 0, 0.5]) { const b = ang + d, bx = Math.round(x + Math.cos(b) * 5 * s), by = Math.round(y + Math.sin(b) * 5 * s); this.platanoTon(bx, by, (b + Math.PI) / 1.2, s); }
    g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = PALETA.madera1; g.fillRect(x, y, 1, 1);   // tallo
  }
  dibujaTon(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, to = p.to || 0, simio = this.esSimioTon(p.id), C1 = simio ? PALETA.oro1 : PALETA.magenta1, C2 = simio ? PALETA.oro2 : PALETA.magenta2;
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 6) % 4];
    const lx = cx - 13, ly = cy + 8 - 29 - sube, X = (x) => lx + 1 + (izq ? 24 - x : x);
    if (to & 1) {   // Seba r2: el jugador y sus aliados ven el radio del eructo
      if (this.esAliadoDe(p.id)) { const R = Math.round(HABILIDADES.tragoTon.radio * ESC), lat = Math.floor(T * 6) % 2; g.globalAlpha = 0.16; this.discDither(cx, cy, R, C2, 2, 1); g.globalAlpha = 0.75; this.ring(cx, cy, R, lat ? C2 : PALETA.pergamino2, 1, 2); g.globalAlpha = 1; }
    }
    if (to & 4) {   // lanzando botellas: aura de vino que gira y burbujas
      const R = 20 + Math.round(Math.sin(T * 6) * 2); g.globalAlpha = 0.25; this.discDither(cx, cy, R, C1, 2, Math.floor(T * 8)); g.globalAlpha = 0.85; this.ring(cx, cy, R, C2, 0.9, 2); g.globalAlpha = 1;
      for (let i = 0; i < 6; i++) { const b = T * 3 + i * TAU / 6, x = Math.round(cx + Math.cos(b) * R), y = Math.round(cy + Math.sin(b) * R * 0.6); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i % 2 ? C2 : PALETA.pergamino2; g.fillRect(x, y, 1, 1); }
      for (let i = 0; i < 4; i++) { const ph = (T * 1.6 + i / 4) % 1; g.globalAlpha = 1 - ph; this.ring(Math.round(cx + Math.sin(i * 2.3 + T) * 12), Math.round(cy - 10 - ph * 26), 1 + Math.round(ph * 2), C2, 1, 1); } g.globalAlpha = 1;
    }
    if (to & 2) for (let i = 1; i <= 3; i++) { const ph = (T * 4 + i / 3) % 1; g.globalAlpha = 0.5 * (1 - ph); this.bolaPixel(cx + (izq ? 1 : -1) * (6 + i * 4), cy + 6 - Math.round(ph * 3), 2, C1); } g.globalAlpha = 1;   // trago: corre dejando gotas de vino
    if (simio) g.drawImage(tonSimioGrande(fr)[izq ? 'izq' : 'der'], lx, ly); else this.cuerpoT4(p, 'ton', () => tonGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    if (!simio) { const nx = X(TON_CARA[0]), ny = ly + 1 + TON_CARA[1]; g.fillStyle = Math.floor(T * 3) % 2 ? PALETA.carmesi2 : PALETA.carmesi1; g.fillRect(nx, ny, 1, 1); }   // nariz colorada que late
    const hx = X(TON_MANO[0]), hy = ly + 1 + TON_MANO[1];
    if (simio && (to & 16)) {   // skin Simio (Seba r2): igual que el modelo base — levanta el plátano a la boca, inclinado, y se lo come
      const bx = X(TON_BOCA[0] + 7), by = ly + 1 + TON_BOCA[1] - 2, ph = (T * 3) % 1;
      this.platanoArmaTon(bx, by, izq ? -0.35 : Math.PI + 0.35, 12);
      g.fillStyle = PALETA.oro1; g.fillRect(bx + (izq ? -2 : 1), by + 2, 2, 3 + Math.round(ph * 2)); g.fillStyle = PALETA.oro2; g.fillRect(bx + (izq ? -3 : 3), by + 1, 1, 3);   // cáscara que cuelga
      g.fillStyle = PALETA.pergamino2; g.fillRect(X(TON_BOCA[0]), ly + 1 + TON_BOCA[1] + 1 + Math.round(ph * 6), 1, 1); g.fillRect(X(TON_BOCA[0] - 1), ly + 1 + TON_BOCA[1] + 3 + Math.round(((ph + 0.5) % 1) * 5), 1, 1);   // pedacitos
    } else if (to & 16) {   // Seba r4: bebe — se lleva la botella a la boca, inclinada, y gotea vino
      const bx = X(TON_BOCA[0] + 2), by = ly + 1 + TON_BOCA[1] - 3, ph = (T * 3) % 1;
      g.fillStyle = PALETA.tinta; g.fillRect(bx - 1, by - 1, 9, 5); g.fillStyle = PALETA.bosque1; g.fillRect(bx, by, 7, 3); g.fillStyle = PALETA.bosque2; g.fillRect(bx + 1, by, 3, 1); g.fillStyle = PALETA.pergamino1; g.fillRect(bx + 3, by + 1, 2, 1);
      g.fillStyle = C2; g.fillRect(X(TON_BOCA[0]), ly + 1 + TON_BOCA[1] + 1 + Math.round(ph * 6), 1, 2); g.fillRect(X(TON_BOCA[0] - 1), ly + 1 + TON_BOCA[1] + 3 + Math.round(((ph + 0.5) % 1) * 5), 1, 1);   // gotas de vino
      for (let i = 0; i < 2; i++) { const q = (T * 1.8 + i / 2) % 1; g.globalAlpha = 1 - q; this.ring(X(TON_BOCA[0] + 1) + i * 3, Math.round(ly - q * 10), 1 + Math.round(q * 2), C2, 1, 1); } g.globalAlpha = 1;
    } else if (sw && sw.t > 0 && sw.tipo === 'botellaTon') {   // Seba r3: tonelazo — sube el tonel por encima de la cabeza y lo baja de golpe hacia adelante, salpicando vino
      const k = 1 - sw.t / (sw.T || 0.3), dir = izq ? -1 : 1, fase = Math.min(1, k * 1.6);
      const b = (izq ? Math.PI : 0) + dir * (-2.1 + 2.6 * fase * fase), d = 12;
      const bx = Math.round(hx - dir * 3 + Math.cos(b) * d), by = Math.round(hy - 4 + Math.sin(b) * d);
      if (fase > 0.4) { g.globalAlpha = 0.7; for (let i = 1; i <= 5; i++) { const bb = b - dir * i * 0.22; g.fillStyle = i % 2 ? C2 : C1; g.fillRect(Math.round(hx - dir * 3 + Math.cos(bb) * (d + 2)), Math.round(hy - 4 + Math.sin(bb) * (d + 2)), 2, 2); } g.globalAlpha = 1; }   // estela de vino
      if (simio) this.platanoArmaTon(bx - Math.round(Math.cos(b) * 5), by - Math.round(Math.sin(b) * 5), b, 12); else this.tonelTon(bx, by, b + Math.PI / 2, 1);   // skin Simio: el plátano gira con el golpe
      if (fase >= 1) for (let i = 0; i < 6; i++) { const q = (k - 0.62) / 0.38, ang = (izq ? Math.PI : 0) - dir * (0.3 + i * 0.35), dd = 3 + q * 14; g.fillStyle = i % 2 ? C2 : PALETA.pergamino2; g.fillRect(Math.round(bx + Math.cos(ang) * dd), Math.round(by + Math.sin(ang) * dd + q * q * 10), 2, 2); }   // chorros de vino al pegar
    } else if (to & 4) { if (simio) this.platanoArmaTon(hx, hy - 2, -Math.PI / 2, 12); else this.botellaTon(hx, hy - 12, 0, 1); }   // botella (o plátano) en alto
    else if (simio) this.platanoArmaTon(hx, hy + 2, -Math.PI / 2 + (izq ? -0.35 : 0.35), 12);   // skin Simio: plátano grande en la mano, hacia arriba
    else this.tonelTon(hx, hy - 3, Math.PI / 2, 1);   // Seba r3: el tonel en la mano
    if (to & 1) for (let i = 0; i < 3; i++) { const ph = (T * 1.5 + i / 3) % 1; g.globalAlpha = 0.8 * (1 - ph); this.ring(Math.round(cx + Math.sin(T * 3 + i * 2) * 6), Math.round(ly - 2 - ph * 12), 1 + Math.round(ph * 2), C2, 1, 1); } g.globalAlpha = 1;   // burbujas: va a eructar
  }
  dibujaVinoTon(zonas) {   // Seba r2: vino caricaturesco morado-rosado, dibujado primero para que no tape el barril ni las botellas
    const g = this.g, T = this.time;
    for (const z of zonas) {
      if (z.kind !== 'vinoBarrilTon' && z.kind !== 'pozaTon') continue;
      const cx = this.gx(z.x), cy = this.gy(z.y), grande = z.kind === 'pozaTon', R = Math.round(z.r * ESC * (grande ? 1 : 0.75)), k = z.prog, al = k > 0.8 ? (1 - k) / 0.2 : 1;
      if (this.esSimioTon(z.owner)) {   // skin Simio: puré de plátano amarillo con cáscaras
        const R2 = R + 2;   // Seba r2: un poco más grande (el amarillo sobre el pasto se ve más chico que el vino)
        g.globalAlpha = 0.6 * al; this.bolaPixel(cx, cy, R2 + 1, PALETA.tinta); g.globalAlpha = 0.8 * al; this.bolaPixel(cx, cy, R2, PALETA.oro1); g.globalAlpha = 0.7 * al; this.bolaPixel(cx - 1, cy - 1, Math.max(1, R2 - 3), PALETA.oro2);
        g.globalAlpha = al; this.platanoTon(cx + Math.round(R2 * 0.2), cy - 1, (z.id % 4) + 0.5, 1); if (grande) this.platanoTon(cx - Math.round(R2 * 0.45), cy + 2, (z.id % 3) + 2.5, 1);
        g.globalAlpha = 0.9 * al; g.fillStyle = PALETA.pergamino2; g.fillRect(cx - Math.round(R / 2), cy - Math.round(R / 2), 2, 1); g.globalAlpha = 1; continue;
      }
      g.globalAlpha = 0.5 * al; this.bolaPixel(cx, cy, R + 1, PALETA.tinta);
      g.globalAlpha = 0.65 * al; this.bolaPixel(cx, cy, R, PALETA.magenta1); g.globalAlpha = 0.5 * al; this.bolaPixel(cx - 1, cy - 1, Math.max(1, R - 3), PALETA.magenta2);
      g.globalAlpha = 0.9 * al; g.fillStyle = PALETA.pergamino2; g.fillRect(cx - Math.round(R / 2), cy - Math.round(R / 2), 2, 1); g.fillRect(cx - Math.round(R / 2) + 3, cy - Math.round(R / 2) + 1, 1, 1);   // brillo caricaturesco
      if (grande) { for (let i = 0; i < 2; i++) { const ph = (T * 1.3 + i / 2 + z.id * 0.1) % 1; g.globalAlpha = al * (1 - ph); this.ring(cx + (i ? 5 : -6), cy + (i ? -2 : 3), 1 + Math.round(ph * 3), PALETA.pergamino2, 1, 1); } }
    }
    g.globalAlpha = 1;
  }
  statusTragoTon(cx, cy, simio) {
    if (simio) { const g = this.g, T = this.time, y = cy - 56 + Math.round(Math.sin(T * 4)); g.globalAlpha = 0.35 + 0.15 * Math.sin(T * 6); this.bolaPixel(cx, y, 9, PALETA.oro2); g.globalAlpha = 1; this.platanoArmaTon(cx - 6, y + 4, -0.5, 13); return; }   // skin Simio (Seba r2): un plátano sobre la cabeza   // Seba r5: jarro de madera con vino que rebalsa, sobre la cabeza de Ton (lo ven todos)
    const g = this.g, T = this.time, x = cx - 5, y = cy - 60 + Math.round(Math.sin(T * 4) * 1);
    g.globalAlpha = 0.35 + 0.15 * Math.sin(T * 6); this.bolaPixel(cx, y + 5, 9, PALETA.magenta2); g.globalAlpha = 1;   // brillo para que se note
    g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 11, 13); g.fillRect(x + 9, y + 2, 4, 7);
    g.fillStyle = PALETA.madera1; g.fillRect(x, y + 2, 9, 9); g.fillStyle = PALETA.madera2; g.fillRect(x + 1, y + 3, 2, 7); g.fillRect(x + 5, y + 3, 1, 7);   // duelas
    g.fillStyle = PALETA.piedra2; g.fillRect(x, y + 4, 9, 1); g.fillRect(x, y + 8, 9, 1);   // aros
    g.fillStyle = PALETA.madera1; g.fillRect(x + 10, y + 3, 2, 1); g.fillRect(x + 11, y + 4, 1, 3); g.fillRect(x + 10, y + 7, 2, 1);   // asa
    g.fillStyle = PALETA.magenta1; g.fillRect(x, y, 9, 2); g.fillStyle = PALETA.magenta2; g.fillRect(x + 1, y, 3, 1); g.fillStyle = PALETA.pergamino2; g.fillRect(x + 2, y, 1, 1);   // vino arriba
    const ph = (T * 2) % 1; g.fillStyle = PALETA.magenta2; g.fillRect(x - 1, y + 2 + Math.round(ph * 8), 1, 2);   // gota que rebalsa
  }
  statusBorrachoTon(cx, cy, simio) {   // confundido por Ton: burbujas de vino y una botellita que gira sobre la cabeza (skin Simio: plátano)
    const g = this.g, T = this.time;
    if (simio) { for (let i = 0; i < 3; i++) { const b = T * 3 + i * TAU / 3; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.oro1; g.fillRect(Math.round(cx + Math.cos(b) * 9), Math.round(cy - 26 + Math.sin(b) * 3), 2, 2); } this.platanoTon(cx, cy - 33, T * 6, 1); return; }
    for (let i = 0; i < 3; i++) { const b = T * 3 + i * TAU / 3; g.fillStyle = i % 2 ? PALETA.magenta2 : PALETA.magenta1; g.fillRect(Math.round(cx + Math.cos(b) * 9), Math.round(cy - 26 + Math.sin(b) * 3), 2, 2); }
    this.botellaTon(cx, cy - 33, T * 6, 1);
  }
  mariposaNymora(x, y, s, t, col) {   // mariposita de luz verde (o del color dado) que bate las alas
    const g = this.g, ab = Math.abs(Math.sin(t * 18)) > 0.4 ? 1 : 0, c = col || PALETA.bosque2;
    g.fillStyle = PALETA.tinta; g.fillRect(x - 2 * s - 1, y - s - 1, 4 * s + 3, 2 * s + 2);
    g.fillStyle = c; g.fillRect(x - 2 * s, y - s + ab, 2 * s, s * 2 - ab); g.fillRect(x + 1, y - s + ab, 2 * s, s * 2 - ab);
    g.fillStyle = PALETA.pergamino2; g.fillRect(x, y - s, 1, 2 * s);
  }
  largoMuroNymoraVista(x, y, a, L) {   // hasta dónde llega un rayo/chorro antes de un muro de Nymora (coordenadas del mundo)
    let best = L; const bx = x + Math.cos(a) * L, by = y + Math.sin(a) * L;
    for (const z of this.zonasNymoraVista || []) {
      const ca = Math.cos(z.a), sa = Math.sin(z.a), x1 = z.x - ca * z.r, y1 = z.y - sa * z.r, x2 = z.x + ca * z.r, y2 = z.y + sa * z.r;
      const d = (bx - x) * (y2 - y1) - (by - y) * (x2 - x1); if (Math.abs(d) < 1e-6) continue;
      const t = ((x1 - x) * (y2 - y1) - (y1 - y) * (x2 - x1)) / d, u = ((x1 - x) * (by - y) - (y1 - y) * (bx - x)) / d;
      if (t >= 0 && t <= 1 && u >= -0.05 && u <= 1.05) best = Math.min(best, Math.max(0, L * t - 8));
    }
    return best;
  }
  dibujaNymora(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, ny = p.ny || 0;
    if (ny & 1) return;   // unida a un héroe: se dibuja en él
    const fr = 0, flota = Math.round(Math.sin(T * 2.4 + (p.id.length % 5)) * 1) - 2;   // Seba r4: flota como Gaia (sin pies)
    g.globalAlpha = 0.35; this.bolaPixel(cx, cy + 7, 7, PALETA.tinta); g.globalAlpha = 0.45; this.discDither(cx, cy + 6, 7, PALETA.bosque2, 3, Math.floor(T * 6)); g.globalAlpha = 1;   // sombra y brillo en el suelo
    { const t8 = Math.floor(T * 8); for (let i = 0; i < 2; i++) { const x = cx - 6 + ((i * 9 + t8 * 3) % 13), y = cy + 6 - ((t8 + i * 4) % 9); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i ? PALETA.bosque2 : PALETA.pergamino2; g.fillRect(x, y, 1, 1); } }   // chispas que caen del vestido
    const W = 23, lx = cx - 12, ly = cy + 8 - 26 - sube + flota - 3, X = (x) => lx + 1 + (izq ? W - 1 - x : x);
    g.globalAlpha = 0.22 + 0.1 * Math.sin(T * 3); this.bolaPixel(X(4), ly + 1 + 7, 7, PALETA.bosque2); this.bolaPixel(X(4), ly + 1 + 14, 5, PALETA.bosque2); g.globalAlpha = 1;   // brillo tenue de las alas
    this.cuerpoT4(p, 'nymora', () => nymoraGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    for (const [x, y] of NYMORA_ALAS) if (Math.floor(T * 2 + x * 0.7 + y) % 3 === 0) { g.fillStyle = PALETA.vacio2; g.fillRect(X(x), ly + 1 + y, 1, 1); }   // manchas de las alas que laten
    for (const [x, y] of NYMORA_OJOS) { g.globalAlpha = 0.6 + 0.4 * Math.sin(T * 4); g.fillStyle = PALETA.magenta2; g.fillRect(X(x), ly + 1 + y, 1, 1); } g.globalAlpha = 1;
    for (let i = 0; i < 3; i++) {   // mariposas de luz que la rondan
      const b = T * (0.8 + i * 0.2) + i * 2.1, x = Math.round(cx + Math.cos(b) * (12 + i * 3)), y = Math.round(cy - 12 + Math.sin(b * 1.3) * 8);
      g.globalAlpha = 0.85; this.mariposaNymora(x, y, 1, T + i, PALETA.bosque2);
    }
    g.globalAlpha = 1;
  }
  statusUnionNymora(cx, cy, enemigo) {   // héroe con Nymora unida: aura grande, Nymora como espíritu que lo rodea y un ícono grande sobre la cabeza
    const g = this.g, T = this.time, H = HABILIDADES.unionNymora, R = Math.round(H.radio * ESC);
    const c1 = enemigo ? PALETA.vacio2 : PALETA.bosque2, c0 = enemigo ? PALETA.vacio0 : PALETA.bosque0;
    g.globalAlpha = 0.18; this.discDither(cx, cy, R, c1, 2, Math.floor(T * 6)); g.globalAlpha = 0.8; this.ring(cx, cy, R, c1, 0.9, 2); this.ring(cx, cy, R - 3, c0, 0.7, 1); g.globalAlpha = 1;
    for (let i = 0; i < 6; i++) { const b = T * 1.5 + i * TAU / 6; this.mariposaNymora(Math.round(cx + Math.cos(b) * R * 0.85), Math.round(cy + Math.sin(b) * R * 0.7), 1, T + i, enemigo ? PALETA.vacio2 : PALETA.bosque2); }
    { const b = T * 3, x = Math.round(cx + Math.cos(b) * 14), y = Math.round(cy - 10 + Math.sin(b) * 6);   // Nymora como espíritu
      g.globalAlpha = 0.5; this.bolaPixel(x, y, 5, c1); g.globalAlpha = 1; this.bolaPixel(x, y, 3, PALETA.pergamino2); this.mariposaNymora(x, y - 1, 2, T * 1.5, c1); }
    { const iy = cy - 40 + Math.round(Math.sin(T * 4) * 1), ab = Math.abs(Math.sin(T * 7)) > 0.35 ? 0 : 1;   // Seba r3: el status es una mariposa verde grande sobre la cabeza
      g.globalAlpha = 0.35 + 0.15 * Math.sin(T * 5); this.bolaPixel(cx, iy, 11, PALETA.bosque2); g.globalAlpha = 1;
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 9, iy - 6 + ab, 8, 7 - ab); g.fillRect(cx + 2, iy - 6 + ab, 8, 7 - ab); g.fillRect(cx - 8, iy + 1, 7, 5); g.fillRect(cx + 2, iy + 1, 7, 5); g.fillRect(cx - 1, iy - 6, 3, 13);
      g.fillStyle = PALETA.bosque2; g.fillRect(cx - 8, iy - 5 + ab, 6, 5 - ab); g.fillRect(cx + 3, iy - 5 + ab, 6, 5 - ab); g.fillRect(cx - 7, iy + 1, 5, 4); g.fillRect(cx + 3, iy + 1, 5, 4);
      g.fillStyle = PALETA.bosque1; g.fillRect(cx - 6, iy - 3, 2, 2); g.fillRect(cx + 5, iy - 3, 2, 2);
      g.fillStyle = PALETA.pergamino2; g.fillRect(cx, iy - 5, 1, 11); g.fillRect(cx - 2, iy - 8, 1, 2); g.fillRect(cx + 2, iy - 8, 1, 2);
      if (enemigo) { g.fillStyle = PALETA.vacio2; g.fillRect(cx - 7, iy + 2, 2, 2); g.fillRect(cx + 6, iy + 2, 2, 2); }   // puntos morados si daña
    }
  }
  statusConfusoNymora(cx, cy) {   // confundido por Nymora: mariposas moradas girando sobre la cabeza
    const T = this.time;
    for (let i = 0; i < 3; i++) { const b = T * 4 + i * TAU / 3; this.mariposaNymora(Math.round(cx + Math.cos(b) * 9), Math.round(cy - 26 + Math.sin(b) * 3), 1, T + i, PALETA.vacio2); }
  }
  llamaZeek(x, y, r, k) {   // bolita de fuego de Zeek: borde oscuro, rojo, naranja y centro amarillo (k = 0 nueva … 1 se apaga)
    // Seba (07-12, rendimiento): las 3 capas se guardan juntas como una imagen por tamaño y etapa (antes 3 bolas por bolita; Zeek dibuja ~130 por cuadro)
    r = Math.max(1, Math.round(r)); x = Math.round(x); y = Math.round(y);
    const et = k < 0.25 ? 0 : k < 0.3 ? 1 : k < 0.6 ? 2 : k < 0.75 ? 3 : 4, m = r + 1, lado = 2 * m + 1;
    this.formaEn(`lzk${r}|${et}`, lado, lado, (cg) => {
      const bola = (cx, cy, rr, col) => { cg.fillStyle = col; for (let dy = -rr; dy <= rr; dy++) { const w = Math.round(Math.sqrt(rr * rr - dy * dy)); cg.fillRect(cx - w, cy + dy, w * 2 + 1, 1); } };
      if (et < 4) bola(m, m, r + 1, PALETA.carmesi0);
      bola(m, m, r, et >= 3 ? PALETA.carmesi1 : PALETA.antorcha);
      if (r > 1 && et < 3) bola(m, m - (r > 2 ? 1 : 0), r - 1, et < 2 ? PALETA.oro2 : PALETA.antorcha);
      if (r > 2 && et === 0) { cg.fillStyle = PALETA.pergamino2; cg.fillRect(m, m - 1, 1, 1); }
    }, x - m, y - m);
  }
  dibujaZeek(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, zk = p.zk || 0, H = HABILIDADES.alientoZeek;
    if (zk & 4) {   // Rodada (Seba r2: más fuego): bola de fuego grande que gira, con lenguas de fuego hacia atrás
      const yc = cy - 8 - sube, dir = p.f || 0, ca = Math.cos(dir), sa = Math.sin(dir), giro = T * 18 * (ca < 0 ? -1 : 1);
      g.globalAlpha = 0.35; this.bolaPixel(cx, cy + 7, 10, PALETA.tinta); g.globalAlpha = 0.5; this.discDither(cx, yc, 20, PALETA.antorcha, 2, Math.floor(T * 20)); g.globalAlpha = 1;
      for (let i = 0; i < 14; i++) {   // lenguas de fuego que salen hacia atrás
        const ph = (T * 4 + i * 0.071) % 1, ab = dir + Math.PI + (((i * 0.618) % 1) - 0.5) * 2.2, d = 8 + ph * 18;
        g.globalAlpha = 1 - ph * 0.8; this.llamaZeek(Math.round(cx + Math.cos(ab) * d), Math.round(yc + Math.sin(ab) * d * 0.8 - ph * 6), Math.max(1, Math.round(4 - ph * 3)), ph);
      }
      g.globalAlpha = 1;
      this.bolaPixel(cx, yc, 14, PALETA.tinta); this.bolaPixel(cx, yc, 13, PALETA.carmesi1); this.bolaPixel(cx, yc, 11, PALETA.antorcha); this.bolaPixel(cx, yc, 8, PALETA.vacio1); this.bolaPixel(cx, yc, 5, PALETA.carmesi1);
      for (let i = 0; i < 12; i++) { const b = giro + i * TAU / 12; this.llamaZeek(Math.round(cx + Math.cos(b) * 12), Math.round(yc + Math.sin(b) * 12), 3 + (i % 2), (i % 3) * 0.15); }
      for (let i = 0; i < 6; i++) { const b = -giro * 0.7 + i * TAU / 6; this.llamaZeek(Math.round(cx + Math.cos(b) * 6), Math.round(yc + Math.sin(b) * 6), 2, 0.1); }
      const hb = giro * 0.5; g.fillStyle = PALETA.oro2; g.fillRect(Math.round(cx + Math.cos(hb) * 9) - 1, Math.round(yc + Math.sin(hb) * 9) - 1, 3, 3); g.fillRect(Math.round(cx - Math.cos(hb) * 9) - 1, Math.round(yc - Math.sin(hb) * 9) - 1, 3, 3);   // cascabeles girando
      this.bolaPixel(cx, yc, 2, PALETA.pergamino2);
      return;
    }
    const gordo = (zk & 16) !== 0;
    let fr = 0; if (moviendo && !gordo) fr = [1, 0, 2, 0][Math.floor(T * 6) % 4];
    const W = gordo ? 21 : 17, lx = cx - (gordo ? 11 : 9), ly = cy + 8 - 24 - sube, X = (x) => lx + 1 + (izq ? W - 1 - x : x);
    const spr = gordo ? zeekGordo() : zeekGrande(fr);
    if (gordo) { const k = 1 + 0.05 * Math.sin(T * 14); g.drawImage(spr[izq ? 'izq' : 'der'], Math.round(cx - (W + 2) * k / 2), Math.round(ly + 26 - 26 * k), Math.round((W + 2) * k), Math.round(26 * k)); }   // inflado: late con la respiración
    else this.cuerpoT4(p, 'zeek', () => spr[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    const off = gordo ? 2 : 0;
    for (const [x, y] of ZEEK_CASCABELES) if (Math.floor(T * 3 + x) % 4 === 0) { g.fillStyle = PALETA.pergamino2; g.fillRect(X(x + off), ly + 1 + y, 1, 1); }   // cascabeles que brillan
    const bx = X(ZEEK_BOCA[0] + off), by = ly + 1 + ZEEK_BOCA[1];
    if (!gordo) {   // Seba (01-12 r4): sin malabares; el modelo lleva fuego leve — llamitas en las manos, brasas que suben y humo en la boca
      const hy = ly + 1 + 17;
      for (const hx of [X(1), X(15)]) { const fl = Math.sin(T * 16 + hx) > 0 ? 1 : 0; this.llamaZeek(hx, hy - 2 - fl, 2, 0.15 + 0.1 * fl); g.fillStyle = PALETA.oro2; g.fillRect(hx, hy - 4 - fl, 1, 1); }   // llamita en cada guante
      for (let i = 0; i < 5; i++) {   // brasas que suben alrededor del cuerpo
        const ph = (T * 0.7 + i * 0.2) % 1, x = Math.round(cx + Math.sin(i * 2.3 + T * 1.5) * (6 + (i % 3) * 3)), y = Math.round(cy - 4 - ph * 26);
        g.globalAlpha = ph < 0.2 ? ph * 5 : (1 - ph); g.fillStyle = ph < 0.5 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(x, y, 1, 1);
      }
      g.globalAlpha = 1;
      { const ph = (T * 1.2) % 1; g.globalAlpha = 0.35 * (1 - ph); this.bolaPixel(bx + (izq ? -2 : 2), by - 2 - Math.round(ph * 8), 1 + Math.round(ph * 2), PALETA.piedra1); g.globalAlpha = 1; }   // hilo de humo de la boca
    }
    if (!gordo && Math.floor(T * 4) % 5 === 0) { const ph = (T * 4) % 1; this.llamaZeek(bx + (izq ? -2 : 2), by - 1 - Math.round(ph * 3), 1, 0.2 + ph * 0.5); }   // chispa en la boca
    if (gordo) {   // Aliento de dragón (Seba r2: MÁS FUEGO, parejo en todo el chorro)
      const a = p.f || 0, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca, kM = this.largoMuroNymoraVista(p.x, p.y, a, H.alcance) / H.alcance, L = Math.round(H.alcance * kM * ESC);   // el muro de Nymora corta el chorro
      const mx0 = bx + Math.round(ca * 4), my0 = by + Math.round(sa * 3);
      const w0 = H.ancho0 * ESC / 2, w1 = (H.ancho0 + (H.ancho1 - H.ancho0) * kM) * ESC / 2, P = (t, l) => { const w = (w0 + (w1 - w0) * t) * l; return [Math.round(mx0 + ca * L * t + nx * w), Math.round(my0 + sa * L * t + ny * w)]; };
      g.globalAlpha = 0.3; for (let t = 0; t <= 1.001; t += 0.06) { const [x, y] = P(t, 0); this.bolaPixel(x, y, Math.round(w0 + (w1 - w0) * t), PALETA.carmesi0); } g.globalAlpha = 1;   // sombra roja del área
      g.globalAlpha = 0.55; for (let t = 0; t <= 1.001; t += 0.06) { const [x, y] = P(t, 0); this.discDither(x, y, Math.round((w0 + (w1 - w0) * t) * 0.9), PALETA.antorcha, 2, Math.floor(T * 24) + Math.round(t * 10)); } g.globalAlpha = 1;
      for (let i = 0; i < 150; i++) {   // llamas que avanzan llenando todo el ancho
        const ph = (T * 2.4 + i * 0.0731) % 1, l = ((i * 0.618034) % 1) * 2 - 1, [x, y] = P(ph, l * 0.92);
        const r = Math.max(1, Math.round(2 + ph * 4 * (0.6 + 0.4 * ((i * 7) % 5) / 5) * (1 - Math.abs(l) * 0.4)));
        g.globalAlpha = ph > 0.85 ? (1 - ph) / 0.15 : 1; this.llamaZeek(x + Math.round(Math.sin(T * 22 + i) * 1.5), y - Math.round(ph * 3), r, Math.abs(l) * 0.55 + ph * 0.35);
      }
      g.globalAlpha = 1;
      for (let i = 0; i < 26; i++) { const ph = (T * 3.3 + i * 0.0383) % 1, [x, y] = P(ph, (((i * 0.37) % 1) - 0.5) * 0.5); this.bolaPixel(x, y, Math.max(1, Math.round(1 + ph * 2)), ph < 0.5 ? PALETA.pergamino2 : PALETA.oro2); }   // núcleo blanco-amarillo
      for (let i = 0; i < 12; i++) { const ph = (T * 1.7 + i * 0.083) % 1, [x, y] = P(0.25 + ph * 0.8, (((i * 0.71) % 1) * 2 - 1) * 1.2); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.antorcha; g.globalAlpha = 1 - ph; g.fillRect(x, y - Math.round(ph * 14), 1, 1); }   // brasas
      for (let i = 0; i < 6; i++) { const ph = (T * 1.5 + i / 6) % 1, [x, y] = P(0.85 + ph * 0.2, (((i * 0.53) % 1) * 2 - 1) * 0.8); g.globalAlpha = 0.45 * (1 - ph); this.bolaPixel(x, y - Math.round(ph * 14), 3 + (i % 2), PALETA.piedra1); }   // humo en la punta
      g.globalAlpha = 1; this.bolaPixel(mx0, my0, 4, PALETA.antorcha); this.bolaPixel(mx0, my0, 3, PALETA.oro2); this.bolaPixel(mx0, my0, 1, PALETA.pergamino2);
    }
  }
  statusQuemaZeek(cx, cy, activa) {   // quemadura de Zeek: llamas sobre el cuerpo (tenues mientras espera, fuertes cuando daña) y un ícono de fuego junto a la cabeza
    const g = this.g, T = this.time;
    for (let i = 0; i < (activa ? 5 : 2); i++) { const ph = (T * 2.5 + i * 0.21) % 1, x = Math.round(cx - 6 + ((i * 5) % 13)), y = Math.round(cy - 2 - ph * 16); g.globalAlpha = (activa ? 1 : 0.5) * (1 - ph); this.llamaZeek(x, y, Math.max(1, Math.round(3 - ph * 2)), ph); }
    g.globalAlpha = 1;
    const x = cx - 14, y = cy - 30, fl = Math.floor(T * 8) % 2;
    g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - 4, 7, 8); this.llamaZeek(x, y + 1 - fl, 2, activa ? 0.1 : 0.5); g.fillStyle = PALETA.oro2; g.fillRect(x, y - 2 - fl, 1, 1);
  }
  statusPetroleoZeek(cx, cy, n) {   // petróleo: gotas negras con brillo morado sobre la cabeza (una por carga)
    const g = this.g, T = this.time;
    for (let i = 0; i < n; i++) {
      const x = cx - (n - 1) * 3 + i * 6, y = cy - 36 + Math.round(Math.sin(T * 4 + i) * 1);
      g.fillStyle = PALETA.antorcha; g.globalAlpha = 0.5 + 0.3 * Math.sin(T * 8 + i); g.fillRect(x - 3, y - 3, 7, 9); g.globalAlpha = 1;
      g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 1, 5, 6); g.fillRect(x - 1, y - 3, 3, 2); g.fillRect(x, y - 4, 1, 1);
      g.fillStyle = PALETA.noche; g.fillRect(x - 1, y, 3, 4); g.fillStyle = PALETA.vacio2; g.fillRect(x - 1, y, 1, 2);
    }
    if (Math.floor(T * 6) % 3 === 0) { g.fillStyle = PALETA.tinta; g.fillRect(cx + 5, cy - 8 + Math.round((T * 20) % 10), 1, 2); }   // gotea
  }
  statusVenenoJuice(cx, cy, ju) {   // envenenado: calavera verde (dardo) o gotas verdes (toxina) sobre la cabeza
    const g = this.g, T = this.time, x = cx - 13, y = cy - 30 + Math.round(Math.sin(T * 4));
    if (ju & 1) {
      g.globalAlpha = 0.4; this.discDither(x, y, 6, PALETA.bosque2, 2, Math.floor(T * 8)); g.globalAlpha = 1;
      g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - 3, 7, 7); g.fillStyle = PALETA.bosque2; g.fillRect(x - 2, y - 2, 5, 4); g.fillRect(x - 1, y + 2, 3, 1);
      g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 1, 1); g.fillRect(x + 1, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1);
      g.globalAlpha = 0.25 + 0.15 * Math.sin(T * 5); this.ring(cx, cy, Math.round(HABILIDADES.dardoJuice.contagio * ESC), PALETA.bosque2, 0.35, 1); g.globalAlpha = 1;   // radio de contagio
    }
    if (ju & 2) {   // Seba (29-11 r2): intoxicado por la pasiva — status claro: gota tóxica con burbujas sobre la cabeza (a la derecha) y gotas verdes que le caen
      const x = cx + 13, y = cy - 30 + Math.round(Math.sin(T * 4 + 1));
      g.globalAlpha = 0.45; this.discDither(x, y, 6, PALETA.bosque2, 2, Math.floor(T * 10)); g.globalAlpha = 1;
      g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - 2, 7, 7); g.fillRect(x - 2, y - 4, 5, 2); g.fillRect(x - 1, y - 6, 3, 2);
      g.fillStyle = PALETA.bosque1; g.fillRect(x - 2, y - 1, 5, 5); g.fillRect(x - 1, y - 3, 3, 2); g.fillRect(x, y - 5, 1, 2); g.fillStyle = PALETA.bosque2; g.fillRect(x - 1, y, 2, 2); g.fillStyle = PALETA.pergamino2; g.fillRect(x - 1, y - 1, 1, 1);
      for (let i = 0; i < 2; i++) { const ph = (T * 2 + i * 0.5) % 1; g.fillStyle = PALETA.bosque2; g.fillRect(x + 3 + i, Math.round(y - 3 - ph * 6), 1, 1); }
      for (let i = 0; i < 3; i++) { const ph = (T * 1.6 + i * 0.33) % 1, dx = (i - 1) * 5; g.globalAlpha = 1 - ph; g.fillStyle = PALETA.tinta; g.fillRect(cx + dx - 1, Math.round(cy - 20 + ph * 14) - 1, 3, 4); g.fillStyle = PALETA.bosque2; g.fillRect(cx + dx, Math.round(cy - 20 + ph * 14), 1, 2); }
    }
    g.globalAlpha = 1;
  }
  // ---- Azka (Seba 28-11): dibujos propios, con nombre «Azka», para no mezclarse con otros héroes
  dibujaLire(p, cx, cy, izq, moviendo, sube) {   // Seba (09-12): rework visual de Lire (solo trabajo visual)
    const g = this.g, T = this.time, asc = !!(p.f4 & 1);
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 7) % 4];
    const lx = cx - 9, ly = cy + 8 - 24 - sube, X = (x) => lx + 1 + (izq ? 16 - x : x);
    // carcaj a la espalda, con plumas que asoman sobre el hombro
    { const qx = X(2), qy = ly + 1 + 9, s = izq ? -1 : 1;
      for (let i = 0; i < 7; i++) { g.fillStyle = PALETA.tinta; g.fillRect(qx - s * Math.round(i * 0.3) - 2, qy + i - 1, 4, 2); }
      for (let i = 0; i < 6; i++) { g.fillStyle = i % 3 === 2 ? PALETA.oro1 : PALETA.madera1; g.fillRect(qx - s * Math.round(i * 0.3) - 1, qy + i, 2, 1); }
      [[0, PALETA.pergamino2], [s, asc ? PALETA.oro2 : PALETA.carmesi2]].forEach(([dx, c], k) => { g.fillStyle = PALETA.tinta; g.fillRect(qx + dx - 1, qy - 4 + k, 3, 4); g.fillStyle = c; g.fillRect(qx + dx, qy - 3 + k, 1, 2); }); }
    g.drawImage(lireGrande(fr, asc)[izq ? 'izq' : 'der'], lx, ly);
    // arco en la mano de adelante, apuntando hacia donde mira
    const arco = arcoLireRot(p.f), ac = arco.width >> 1, hx = X(14), hy = ly + 1 + 14;   // arco propio, más grande y café (Seba 09-12)
    g.drawImage(arco, hx - ac + Math.round(Math.cos(p.f) * 3), hy - ac + Math.round(Math.sin(p.f) * 3));
  }
  dibujaTakichi(p, cx, cy, izq, moviendo, sw, sube) {   // Seba (09-12 r3): igual que Azka — una katana envainada que desenvaina al atacar y en el Sablazo (solo trabajo visual)
    const g = this.g, T = this.time;
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 7) % 4];
    const lx = cx - 9, ly = cy + 8 - 24 - sube, X = (x) => lx + 1 + (izq ? 16 - x : x), m = (b) => izq ? Math.PI - b : b;
    const tajo = sw && sw.t > 0 && sw.tipo === 'tajoTakichi', desen = tajo || (this.desenvTakichi && (this.desenvTakichi.get(p.id) || 0) > T);
    const hip = [X(7), ly + 1 + 16], aV = m(Math.PI - 0.4);
    if (!desen) g.drawImage(katanaTakichiRot(aV, true), hip[0] - 19, hip[1] - 19);   // envainada: vaina negra hacia atrás, mango adelante
    // cinta morada del pelo que flamea atrás (como la de Azka)
    { const bx = X(14), by = ly + 1 + 4, s = izq ? 1 : -1; for (let i = 0; i < 4; i++) { const yy = by + i + Math.round(Math.sin(T * 9 + i) * (moviendo ? 1.2 : 0.5)); g.fillStyle = PALETA.tinta; g.fillRect(bx - s * i - 1, yy - 1, 3, 3); } for (let i = 0; i < 4; i++) { const yy = by + i + Math.round(Math.sin(T * 9 + i) * (moviendo ? 1.2 : 0.5)); g.fillStyle = i % 2 ? PALETA.vacio2 : PALETA.magia; g.fillRect(bx - s * i, yy, 1, 1); } }
    g.drawImage(takichiGrande(fr)[izq ? 'izq' : 'der'], lx, ly);
    if (!desen) return;
    const mano = [X(14), ly + 1 + 15];
    let a = 0.85, tj = -1;
    if (tajo) { tj = 1 - sw.t / sw.T; a = tj < 0.2 ? 0.85 - 2.65 * (tj / 0.2) : -1.8 + 3.2 * Math.min(1, (tj - 0.2) / 0.3); }
    if (tj >= 0 && tj < 0.2) { g.globalAlpha = 1 - tj / 0.2; this.linea(hip[0], hip[1], mano[0], mano[1] - 4, PALETA.pergamino2, 0, 1, 1); g.globalAlpha = 1; }   // destello del desenvaine (de la cadera a la mano)
    if (tj >= 0.2 && tj < 0.75) {   // estela morada del corte
      const f = 1 - (tj - 0.2) / 0.55, b0 = -1.8, b1 = a, [u0, u1] = izq ? [m(b1), m(b0)] : [b0, b1];
      g.globalAlpha = 0.45 * f; this.arc(mano[0], mano[1], 13, Math.min(u0, u1), Math.max(u0, u1), PALETA.vacio2, 4); g.globalAlpha = 0.85 * f; this.arc(mano[0], mano[1], 15, Math.min(u0, u1), Math.max(u0, u1), PALETA.magia, 2); g.globalAlpha = 1;
    }
    g.drawImage(katanaTakichiRot(m(a)), mano[0] - 19, mano[1] - 19);
    if (!tajo) { g.globalAlpha = 0.9; g.drawImage(katanaTakichiRot(aV, true), hip[0] - 19, hip[1] - 19); g.globalAlpha = 1; }   // vaina vacía en la cadera
  }
  dibujaAzka(p, cx, cy, izq, moviendo, sw, sube, esClon = false) {   // Seba (28-11 r2): solo trabajo visual
    const g = this.g, T = this.time, az = p.az || 0;
    const poseA = sw && sw.t > 0 && sw.tipo === 'tajoAzka' ? 'golpe' : (az & 4) ? 'q' : this.poseT3(p, 'azka', null), { im: cuA, lx, ly, X, Y, mano: manA } = this.cuerpoT3(p, 'azka', poseA, cx, cy, izq, moviendo, sube), m = (b) => izq ? Math.PI - b : b;
    if (az & 1) for (let i = 0; i < 6; i++) { const b = T * 3 + i * TAU / 6, x = Math.round(cx + Math.cos(b) * 14), y = Math.round(cy - 9 + Math.sin(b) * 7); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 3); g.fillStyle = i % 2 ? PALETA.magenta2 : PALETA.pergamino2; g.fillRect(x, y, 2, 1); }   // 2.º corte listo: pétalos que la rodean
    const canal = !!(az & 4);
    if (canal) {   // canal del Iai: aura rosada y líneas de viento que se juntan hacia ella
      g.globalAlpha = 0.3 + 0.25 * Math.sin(T * 30); this.discDither(cx, cy - 9, 14, PALETA.magenta2, 2, Math.floor(T * 20)); g.globalAlpha = 1;
      for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + 0.3, k = (T * 4 + i * 0.37) % 1, d0 = 22 - k * 14; g.globalAlpha = k; this.linea(Math.round(cx + Math.cos(b) * d0), Math.round(cy - 9 + Math.sin(b) * d0 * 0.8), Math.round(cx + Math.cos(b) * (d0 - 5)), Math.round(cy - 9 + Math.sin(b) * (d0 - 5) * 0.8), PALETA.magenta2, 0, i, 1); }
      g.globalAlpha = 1;
    }
    const tajo = sw && sw.t > 0 && sw.tipo === 'tajoAzka', desen = tajo || (this.desenvAzka && (this.desenvAzka.get(p.id) || 0) > T);
    const hip = [X(18), Y(21)], aV = m(Math.PI - 0.4);
    if (!desen) {   // envainada: vaina negra hacia atrás, mango adelante; con el desenvaine listo, la vaina brilla
      const c = katanaAzkaRot(aV, true); g.drawImage(c, hip[0] - 19, hip[1] - 19);
      if ((az & 8) && !esClon) { const k = 0.5 + 0.5 * Math.sin(T * 5); for (let i = 3; i < 14; i += 2) { g.globalAlpha = 0.35 + 0.45 * k * (i / 14); g.fillStyle = PALETA.magenta2; g.fillRect(Math.round(hip[0] + Math.cos(aV) * i), Math.round(hip[1] + Math.sin(aV) * i) - 1, 1, 1); } g.globalAlpha = 1; }
    }
    // cinta roja del pelo que flamea atrás
    { const bx = X(14), by = Y(3), s = izq ? -1 : 1; for (let i = 0; i < 4; i++) { const yy = by + i + Math.round(Math.sin(T * 9 + i) * (moviendo ? 1.2 : 0.5)); g.fillStyle = PALETA.tinta; g.fillRect(bx - s * i - 1, yy - 1, 3, 3); } for (let i = 0; i < 4; i++) { const yy = by + i + Math.round(Math.sin(T * 9 + i) * (moviendo ? 1.2 : 0.5)); g.fillStyle = i % 2 ? PALETA.carmesi1 : PALETA.carmesi2; g.fillRect(bx - s * i, yy, 1, 1); } }
    if (canal) {   // Seba (28-11 r3): el canal se ve desde el mismo sprite — contorno rosado que late alrededor de Azka
      const spr = cuA, k = 0.55 + 0.45 * Math.sin(T * 24), d = 1 + (Math.floor(T * 12) % 2);
      this.rosaAzka(k, () => { for (const [ox, oy] of [[-d, 0], [d, 0], [0, -d], [0, d], [-1, -1], [1, -1], [-1, 1], [1, 1]]) this.g.drawImage(spr, lx + ox, ly + oy); }, cx, cy);
    }
    g.drawImage(cuA, lx, ly);
    if (canal) { g.globalAlpha = 0.25 + 0.2 * Math.sin(T * 24); this.rosaAzka(1, () => this.g.drawImage(cuA, lx, ly), cx, cy); g.globalAlpha = 1; }   // el cuerpo se tiñe de rosado
    if (!desen && canal) {   // mano en el mango, la hoja asoma un poco de la vaina brillando
      const c = katanaAzkaRot(aV, true); g.drawImage(c, hip[0] - 19, hip[1] - 19);
      const ax = m(-0.4); g.fillStyle = PALETA.pergamino2; for (let i = 1; i <= 4; i++) g.fillRect(Math.round(hip[0] + Math.cos(ax) * i), Math.round(hip[1] + Math.sin(ax) * i), 1, 1);
      g.fillStyle = PALETA.magenta2; g.fillRect(hip[0] - 1, hip[1] - 2, 3, 2);
    }
    if (desen) {
      const mano = manA;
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
  // Azka: copia o ilusión — se dibuja aparte y se pinta de rosa translúcido (para no confundirla con Azka)
  // Seba (28-11, V11.9): la silueta rosada se pinta en un recuadro chico alrededor de (sx, sy) en vez de en toda la pantalla
  // Seba (28-11, V12.0): pétalo de sakura (gota con muesca en la punta, rosado con base más intensa y filo claro), 12 giros × 3 anchos al darse vuelta; en caché
  petaloSakura(rot, anc) {
    const key = rot * 3 + anc; if (!this._petalos) this._petalos = []; if (this._petalos[key]) return this._petalos[key];
    const N = 15, C = 7, a = rot / 12 * TAU, ca = Math.cos(a), sa = Math.sin(a), W = [1.1, 2.1, 3.1][anc];
    const dentro = (dx, dy) => { const lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca; if (lx < -4.2 || lx > 4.6) return 0; const t = (lx + 4.2) / 8.8, w = W * Math.sin(Math.PI * Math.pow(t, 0.8)); if (Math.abs(ly) > w + 0.2) return 0; if (lx > 3.2 && Math.abs(ly) < 0.7 && W > 1) return 0; return lx < -1.5 ? 1 : Math.abs(ly) < 0.6 && lx < 2.5 ? 3 : 2; };
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d');
    const m = []; for (let y = 0; y < N; y++) { m.push([]); for (let x = 0; x < N; x++) m[y].push(dentro(x - C, y - C)); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!m[y][x] && ((m[y - 1] && m[y - 1][x]) || (m[y + 1] && m[y + 1][x]) || m[y][x - 1] || m[y][x + 1])) { c.fillStyle = PALETA.tinta; c.fillRect(x, y, 1, 1); }
    const col = [null, PALETA.magenta1, PALETA.magenta2, PALETA.pergamino2];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (m[y][x]) { c.fillStyle = col[m[y][x]]; c.fillRect(x, y, 1, 1); }
    return (this._petalos[key] = cv);
  }
  rosaAzka(k, fn, sx, sy) {
    const main = this.g, M = main.getTransform();
    const bx0 = sx - 60, by0 = sy - 80, px = Math.floor(M.a * bx0 + M.e), py = Math.floor(M.d * by0 + M.f), W = Math.ceil(120 * M.a), H = Math.ceil(120 * M.d);
    if (!this._rosaCvAzka || this._rosaCvAzka.width < W || this._rosaCvAzka.height < H) { this._rosaCvAzka = document.createElement('canvas'); this._rosaCvAzka.width = W; this._rosaCvAzka.height = H; this._rosaGAzka = this._rosaCvAzka.getContext('2d'); }
    const og = this._rosaGAzka; og.imageSmoothingEnabled = false; og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-over'; og.globalAlpha = 1; og.clearRect(0, 0, W, H);
    og.setTransform(M.a, M.b, M.c, M.d, M.e - px, M.f - py);
    this.g = og; try { fn(); } finally { this.g = main; }
    og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-atop'; og.globalAlpha = 0.7; og.fillStyle = PALETA.magenta1; og.fillRect(0, 0, W, H);
    og.globalAlpha = 0.45; og.fillStyle = PALETA.magenta2; const cyc = Math.round((this.time * 10) % 6); for (let y = ((cyc - py) % 6 + 6) % 6; y < H; y += 6) og.fillRect(0, y, W, 2);
    og.globalCompositeOperation = 'source-over'; og.globalAlpha = 1;
    const ga = main.globalAlpha; main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.globalAlpha = ga * k; main.drawImage(this._rosaCvAzka, 0, 0, W, H, px, py, W, H); main.restore();
  }
  statusSelloAzka(cx, cy) {   // confundido por el sello samurái: sello rojo con trazo rosado que gira sobre la cabeza
    const g = this.g, T = this.time, x = cx + 12, y = cy - 30 + Math.round(Math.sin(T * 5)), w = Math.max(1, Math.round(Math.abs(Math.cos(T * 4)) * 4));
    g.fillStyle = PALETA.tinta; g.fillRect(x - w - 1, y - 5, w * 2 + 3, 10); g.fillStyle = PALETA.carmesi1; g.fillRect(x - w, y - 4, w * 2 + 1, 8);
    if (w > 2) { g.fillStyle = PALETA.magenta2; g.fillRect(x - 1, y - 3, 3, 1); g.fillRect(x, y - 3, 1, 6); g.fillRect(x - 2, y, 5, 1); }
    for (let i = 0; i < 3; i++) { const b = T * 6 + i * TAU / 3; g.fillStyle = PALETA.magenta2; g.fillRect(Math.round(cx + Math.cos(b) * 7), Math.round(cy - 24 + Math.sin(b) * 3), 1, 1); }
  }
  statusBrilloAzka(cx, cy) {   // alcanzado por el 1.er Iai: brillo rosado que late y un pétalo encima
    const g = this.g, T = this.time;
    g.globalAlpha = 0.3 + 0.2 * Math.sin(T * 12); this.discDither(cx, cy - 8, 12, PALETA.magenta2, 2, Math.floor(T * 14)); g.globalAlpha = 0.8; this.ring(cx, cy - 8, 11, PALETA.magenta2, 0.6, 1); g.globalAlpha = 1;
    const y = cy - 30 + Math.round(Math.sin(T * 4)); g.fillStyle = PALETA.tinta; g.fillRect(cx + 10, y - 2, 5, 4); g.fillStyle = PALETA.magenta2; g.fillRect(cx + 11, y - 1, 3, 2); g.fillStyle = PALETA.pergamino2; g.fillRect(cx + 11, y - 1, 1, 1);
  }
  // ---- Pippin (Seba 27-11): dibujos propios, con nombre «Pippin», para no mezclarse con otros héroes
  // Dibuja algo (un héroe o el doble) y lo pinta de oro encima (k = cuánto oro, 0–1)
  // Seba (28-11, V11.8): el oro se pinta en un lienzo chico alrededor del héroe (antes era del tamaño de la pantalla, por cada héroe dorado y cada doble, en cada cuadro)
  oroPippin(k, fn, sx, sy) {
    if (!(k > 0)) { fn(); return; }
    const main = this.g, M = main.getTransform();
    const bx0 = sx - 70, by0 = sy - 100, bw = 140, bh = 150;   // caja en coordenadas de dibujo (cubre héroe, arma y efectos cercanos)
    const px = Math.floor(M.a * bx0 + M.e), py = Math.floor(M.d * by0 + M.f), W = Math.ceil(bw * M.a), H = Math.ceil(bh * M.d);
    if (!this._oroCvPippin || this._oroCvPippin.width < W || this._oroCvPippin.height < H) { this._oroCvPippin = document.createElement('canvas'); this._oroCvPippin.width = W; this._oroCvPippin.height = H; this._oroGPippin = this._oroCvPippin.getContext('2d'); }
    const og = this._oroGPippin; og.imageSmoothingEnabled = false; og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-over'; og.clearRect(0, 0, W, H);
    og.setTransform(M.a, M.b, M.c, M.d, M.e - px, M.f - py); og.globalAlpha = main.globalAlpha;
    const T = this.time, cyc = (T * 0.8) % 1;
    const pinta = () => {
      const ga = og.globalAlpha, tr = og.getTransform(); og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-atop';
      og.globalAlpha = 0.78 * k; og.fillStyle = PALETA.oro1; og.fillRect(0, 0, W, H); og.globalAlpha = 0.5 * k; og.fillStyle = PALETA.oro2; for (let y = -12 + Math.round(cyc * 12) - (py % 12); y < H; y += 12) og.fillRect(0, y, W, 3);
      og.globalCompositeOperation = 'source-over'; og.globalAlpha = ga; og.setTransform(tr);
    };
    this._oroCortePippin = pinta;
    this.g = og; try { fn(); } finally { this.g = main; }
    if (this._oroCortePippin) { this._oroCortePippin = null; pinta(); }
    main.save(); main.setTransform(1, 0, 0, 1, 0, 0); main.drawImage(this._oroCvPippin, 0, 0, W, H, px, py, W, H); main.restore();
  }
  monedaGiraPippin(x, y, T, r = 3) {   // moneda que gira (ancho que cambia)
    const g = this.g, ww = Math.max(1, Math.round(Math.abs(Math.cos(T * 6)) * r));
    g.fillStyle = PALETA.tinta; g.fillRect(x - ww - 1, y - r - 1, ww * 2 + 3, r * 2 + 3); g.fillStyle = PALETA.oro1; g.fillRect(x - ww, y - r, ww * 2 + 1, r * 2 + 1); g.fillStyle = PALETA.oro2; g.fillRect(x - ww, y - r, Math.max(1, ww), r * 2);
  }
  numeroPippin(x, y, n) {   // números chicos (3×5) para el contador de monedas
    const D = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'], g = this.g, s = String(n);
    for (let j = 0; j < s.length; j++) { const d = D[+s[j]]; for (let i = 0; i < 15; i++) if (d[i] === '1') { const px = x + j * 4 + (i % 3), py = y + Math.floor(i / 3); g.fillStyle = PALETA.tinta; g.fillRect(px - 1, py - 1, 3, 3); } }
    for (let j = 0; j < s.length; j++) { const d = D[+s[j]]; for (let i = 0; i < 15; i++) if (d[i] === '1') { g.fillStyle = PALETA.oro2; g.fillRect(x + j * 4 + (i % 3), y + Math.floor(i / 3), 1, 1); } }
  }
  dibujaPippin(p, cx, cy, izq, moviendo, sw, sube, esClon = false) {
    const g = this.g, T = this.time, pp = p.pp || 0, monedas = pp >> 3;
    const { im: cuP, lx, ly, X, Y, mano } = this.cuerpoT3(p, 'pippin', (pp & 4) ? 'x' : this.poseT3(p, 'pippin', sw), cx, cy, izq, moviendo, sube);
    if (pp & 4) {   // canalizando la Pepita: círculo dorado bajo los pies y monedas que giran alrededor
      const R = 16; g.globalAlpha = 0.6; this.ring(cx, cy + 4, R, PALETA.oro2, 0.7, 1); this.ring(cx, cy + 4, R - 4, PALETA.vacio2, 0.5, 1); g.globalAlpha = 0.3; this.discDither(cx, cy + 4, R, PALETA.vacio1, 2, Math.floor(T * 8)); g.globalAlpha = 1;
      for (let i = 0; i < 6; i++) { const b = T * 3 + i * TAU / 6, x = Math.round(cx + Math.cos(b) * 15), y = Math.round(cy - 10 + Math.sin(b) * 7); if (Math.sin(b) < 0) this.monedaGiraPippin(x, y, T + i, 2); }
    }
    g.drawImage(cuP, lx, ly);
    // Seba (27-11 r2): la fedora le tapa los ojos; solo se ve la sonrisa, que a veces brilla
    if (Math.floor(T * 2 + (esClon ? 1 : 0)) % 5 === 0) { g.globalAlpha = 0.5; g.fillStyle = PALETA.oro2; g.fillRect(X(20) - (izq ? 1 : 0), Y(16), 2, 1); g.globalAlpha = 1; }
    { g.fillStyle = PALETA.oro2; const b = Math.floor(T * 3) % 8; if (b < 4) g.fillRect(X(17 + b * 2), Y(6), 1, 1); }   // destello que recorre la cinta del sombrero
    // moneda que flota y gira sobre la mano de adelante
    const lanza = sw && sw.t > 0 && sw.tipo === 'manoPippin';
    if (lanza) { const k = 1 - sw.t / sw.T; g.globalAlpha = 1 - k; this.bolaPixel(mano[0], mano[1] - 2, 2 + Math.round(k * 4), PALETA.oro2); this.ring(mano[0], mano[1] - 2, 3 + Math.round(k * 5), PALETA.vacio2, 1, 1); g.globalAlpha = 1; }
    else if (!esClon) { const y = mano[1] - 6 + Math.round(Math.sin(T * 3) * 1.5); this.monedaGiraPippin(mano[0], y, T, 2); g.globalAlpha = 0.5; this.arc(mano[0], y + 1, 5, T * 4, T * 4 + 2, PALETA.oro2, 1); g.globalAlpha = 1; }
    if (pp & 4) for (let i = 0; i < 6; i++) { const b = T * 3 + i * TAU / 6, x = Math.round(cx + Math.cos(b) * 15), y = Math.round(cy - 10 + Math.sin(b) * 7); if (Math.sin(b) >= 0) this.monedaGiraPippin(x, y, T + i, 2); }
    if (monedas > 0 && !esClon) { const x = cx + 10, y = cy + 2; this.monedaGiraPippin(x, y + 2, 0, 2); this.numeroPippin(x + 4, y, monedas); }   // contador de monedas
  }
  statusMarcaPippin(cx, cy) {   // marcado por Pippin: moneda dorada con halo morado que gira junto a la cabeza
    const g = this.g, T = this.time, x = cx - 13, y = cy - 30 + Math.round(Math.sin(T * 3));
    g.globalAlpha = 0.5; this.discDither(x, y, 5, PALETA.vacio2, 2, Math.floor(T * 8)); g.globalAlpha = 1;
    this.monedaGiraPippin(x, y, T, 3);
  }
  // ---- Hazak (Seba 27-11): dibujos propios, con nombre «Hazak», para no mezclarse con otros héroes
  // Kazaro (Seba 28-11): hermano de Hazak — mismo cuerpo, bufanda azul que flamea, tatuajes azules que laten (encendidos al girar o con la arena) y ojos azules
  dibujaKarilthal(p, cx, cy, izq, moviendo, sw, sube) {   // Seba (05-12): viejo invocador mitad cadáver, fuego verde espectral y báculo de hueso con calavera
    const g = this.g, T = this.time;
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 6) % 4];
    const lx = cx - 11, ly = cy + 8 - 26 - sube, X = (x) => lx + 1 + (izq ? 20 - x : x), Y = (y) => ly + 1 + y;
    // báculo: va en la mano huesuda de adelante; al atacar se inclina hacia el objetivo
    let inc = 0; if (sw && sw.t > 0) { const k = 1 - Math.max(0, sw.t) / (sw.T || 0.18); inc = Math.sin(Math.PI * Math.min(1, k * 1.2)) * 0.5; }
    const hx = X(18), hy = Y(14), dx = Math.round(Math.sin(inc) * (izq ? -1 : 1) * 16), tx = hx + dx, ty = hy - 16 + Math.round((1 - Math.cos(inc)) * 4);
    const baculo = () => {
      this.linea(hx - Math.round(dx * 0.6), hy + 10, tx, ty, PALETA.tinta, 0, 0, 3); this.linea(hx - Math.round(dx * 0.6), hy + 10, tx, ty, PALETA.pergamino1, 0, 0, 1);
      for (const q of [0.3, 0.6]) { const bx = Math.round(tx + (hx - Math.round(dx * 0.6) - tx) * q), by = Math.round(ty + (hy + 10 - ty) * q); g.fillStyle = PALETA.pergamino2; g.fillRect(bx - 1, by, 3, 1); }   // nudos de hueso
      // calavera en la punta
      g.fillStyle = PALETA.tinta; g.fillRect(tx - 3, ty - 6, 7, 6); g.fillRect(tx - 2, ty - 7, 5, 8);
      g.fillStyle = PALETA.pergamino2; g.fillRect(tx - 2, ty - 6, 5, 4); g.fillRect(tx - 1, ty - 2, 3, 2);
      g.fillStyle = PALETA.pergamino1; g.fillRect(tx + 2, ty - 5, 1, 3);
      const ojo = Math.floor(T * 5) % 4 ? PALETA.espectro2 : PALETA.espectro1; g.fillStyle = ojo; g.fillRect(tx - 1, ty - 4, 1, 1); g.fillRect(tx + 1, ty - 4, 1, 1);
      // fuego verde sobre la calavera
      for (let i = 0; i < 5; i++) { const ph = (T * 3 + i * 0.37) % 1, fx = tx - 2 + ((i * 3) % 5) + Math.round(Math.sin(T * 9 + i) * 0.8), fy = ty - 7 - Math.round(ph * 7); g.globalAlpha = 1 - ph; g.fillStyle = ph < 0.4 ? PALETA.espectro2 : PALETA.espectro1; g.fillRect(fx, fy, 1, ph < 0.3 ? 2 : 1); }
      g.globalAlpha = 1;
    };
    const atras = Math.cos(p.f) * (izq ? -1 : 1) < -0.3;   // si mira hacia atrás, el báculo queda detrás del cuerpo
    if (atras) baculo();
    this.cuerpoT4(p, 'nigromante', () => karilthalGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    // runas de la túnica que laten
    g.globalAlpha = 0.5 + 0.5 * Math.sin(T * 3); for (const [x, y] of KARILTHAL_RUNAS) { g.fillStyle = (x + y + Math.floor(T * 4)) % 3 ? PALETA.espectro1 : PALETA.espectro2; g.fillRect(X(x), Y(y), 1, 1); } g.globalAlpha = 1;
    // ojos: la cuenca de la calavera arde verde; el ojo del viejo brilla apenas
    for (const [x, y] of KARILTHAL_OJOS) { g.fillStyle = Math.floor(T * 6 + x) % 5 ? PALETA.espectro2 : PALETA.pergamino2; g.fillRect(X(x), Y(y), 1, 1); }
    if (Math.floor(T * 2) % 3) { g.fillStyle = PALETA.espectro1; g.fillRect(X(KARILTHAL_OJO_VIEJO[0]), Y(KARILTHAL_OJO_VIEJO[1]), 1, 1); }
    // almas que suben desde el borde de la túnica
    for (let i = 0; i < 3; i++) { const ph = (T * 0.8 + i / 3) % 1, x = X(6 + i * 4) + Math.round(Math.sin(T * 4 + i * 2) * 1.5), y = Y(23) - Math.round(ph * 12); g.globalAlpha = 0.7 * (1 - ph); g.fillStyle = i % 2 ? PALETA.espectro1 : PALETA.espectro2; g.fillRect(x, y, 1, 2); }
    g.globalAlpha = 1;
    if (!atras) baculo();
  }
  dibujaKazaro(p, cx, cy, izq, moviendo, sube) {
    const g = this.g, T = this.time, activo = !!(p.flags & (128 | 512 | 1024));
    const poseK = this.poseT3(p, 'kazaro', this.swing.get(p.id)), { im: cuK, lx, ly, X, Y, Xr, Yr } = this.cuerpoT3(p, 'kazaro', poseK, cx, cy, izq, moviendo, sube);
    { const bx = X(13), by = Y(14), s = izq ? 1 : -1; for (let i = 0; i < 6; i++) { const yy = by + Math.round(Math.sin(T * 8 + i * 0.9) * 1.5) + (i >> 1); g.fillStyle = PALETA.tinta; g.fillRect(bx + s * i * 2 - 1, yy - 1, 3, 4); } for (let i = 0; i < 6; i++) { const yy = by + Math.round(Math.sin(T * 8 + i * 0.9) * 1.5) + (i >> 1); g.fillStyle = i % 2 ? PALETA.acero1 : PALETA.acero2; g.fillRect(bx + s * i * 2, yy, 2, 2); } }
    g.drawImage(cuK, lx, ly);
    const k = activo ? 1 : 0.25 + 0.25 * Math.sin(T * 3);
    if (poseK === 'q') for (const [x, y] of LUZ_KAZARO) { g.globalAlpha = y < 12 ? 1 : k; g.fillStyle = (x + y + Math.floor(T * 6)) % 3 ? PALETA.acero2 : PALETA.pergamino2; g.fillRect(Xr(x), Yr(y), 1, 1); }
    g.globalAlpha = 1;
  }
  dibujaHazak(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, hz = p.hz || 0, furia = !!(hz & 1), giro = !!(hz & 2), med = hz >> 2, lleno = med >= HABILIDADES.furiaHazak.medidor;
    let fr = 0; if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 7) % 4];
    const lx = cx - 9, ly = cy + 8 - 25 - sube, X = (x) => lx + 1 + (izq ? 16 - x : x), m = (b) => izq ? Math.PI - b : b;
    if (furia) { g.globalAlpha = 0.14 + 0.08 * Math.sin(T * 12); this.discDither(cx, cy - 10, 15, PALETA.carmesi2, 2, Math.floor(T * 12)); g.globalAlpha = 1; }   // aura roja
    // punta de la bufanda que flamea detrás
    { const bx = X(2), by = ly + 1 + 12, s = izq ? 1 : -1; for (let i = 0; i < 6; i++) { const yy = by + Math.round(Math.sin(T * 8 + i * 0.9) * 1.5) + (i >> 1); g.fillStyle = PALETA.tinta; g.fillRect(bx + s * i * 2 - 1, yy - 1, 3, 4); } for (let i = 0; i < 6; i++) { const yy = by + Math.round(Math.sin(T * 8 + i * 0.9) * 1.5) + (i >> 1); g.fillStyle = i % 2 ? PALETA.carmesi1 : PALETA.carmesi2; g.fillRect(bx + s * i * 2, yy, 2, 2); } }
    this.cuerpoT4(p, 'hazak', () => hazakGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    // tatuajes que se iluminan (laten; en furia quedan encendidos)
    const k = furia ? 1 : lleno ? 0.6 + 0.4 * Math.sin(T * 8) : 0.25 + 0.25 * Math.sin(T * 3);
    for (const [x, y] of HAZAK_TATU) { g.globalAlpha = k; g.fillStyle = (x + y + Math.floor(T * 6)) % 3 ? PALETA.carmesi2 : PALETA.pergamino2; g.fillRect(X(x), ly + 1 + y, 1, 1); }
    g.globalAlpha = 1;
    for (const [x, y] of HAZAK_OJOS) { g.fillStyle = Math.floor(T * 5) % 4 ? PALETA.carmesi2 : PALETA.pergamino2; g.fillRect(X(x), ly + 1 + y, 1, 1); }
    // cimitarras: en reposo cuelgan hacia abajo y afuera; tajo con una (alterna); en el giro orbitan alrededor
    const manoI = [X(2), ly + 1 + 19], manoD = [X(14), ly + 1 + 19];
    const lanza = sw && sw.t > 0 && sw.tipo === 'lanzaHazak';
    if (giro) {
      const R = Math.round(HABILIDADES.giroHazak.radio * ESC), a0 = T * 18;
      g.globalAlpha = 0.45; this.arc(cx, cy - 6, R - 4, a0, a0 + 2.2, PALETA.carmesi2, 3); this.arc(cx, cy - 6, R - 4, a0 + Math.PI, a0 + Math.PI + 2.2, PALETA.carmesi2, 3);
      g.globalAlpha = 0.8; this.arc(cx, cy - 6, R - 2, a0 + 1.4, a0 + 2.3, PALETA.pergamino2, 1); this.arc(cx, cy - 6, R - 2, a0 + Math.PI + 1.4, a0 + Math.PI + 2.3, PALETA.pergamino2, 1); g.globalAlpha = 1;
      for (const off of [0, Math.PI]) { const b = a0 + off + 2.2, px = Math.round(cx + Math.cos(b) * (R - 12)), py = Math.round(cy - 6 + Math.sin(b) * (R - 12) * 0.8); const c = cimitarraHazakRot(b + Math.PI / 2 + 0.3, 1, true); g.drawImage(c, px - 17, py - 17); }   // la hoja va por delante en el giro
    } else if (!lanza) {
      let aI = Math.PI / 2 + 0.55, aD = Math.PI / 2 - 0.55, tj = -1;
      if (sw && sw.t > 0 && sw.tipo === 'tajoHazak') {
        tj = 1 - sw.t / sw.T; const e = tj < 0.35 ? -1.9 * (tj / 0.35) : -1.9 + 2.6 * Math.min(1, (tj - 0.35) / 0.3);
        if (sw.lado) aD = -0.2 + e; else aI = Math.PI + 0.2 - e;
      }
      const cI = cimitarraHazakRot(m(aI), 1, !izq), cD = cimitarraHazakRot(m(aD), 1, izq);   // la curva mira hacia afuera/adelante en las dos manos
      g.drawImage(cI, manoI[0] - 17, manoI[1] - 17); g.drawImage(cD, manoD[0] - 17, manoD[1] - 17);
      if (tj >= 0.35 && tj < 0.75) {   // estela del tajo
        const f = 1 - (tj - 0.35) / 0.4, [hx, hy] = sw.lado ? manoD : manoI, b1 = sw.lado ? aD : aI, b0 = sw.lado ? b1 - 1.6 : b1 + 1.6, [u0, u1] = izq ? [m(Math.max(b0, b1)), m(Math.min(b0, b1))] : [Math.min(b0, b1), Math.max(b0, b1)];
        g.globalAlpha = 0.5 * f; this.arc(hx, hy, 12, u0, u1, PALETA.carmesi2, 3); g.globalAlpha = 0.9 * f; this.arc(hx, hy, 13, u0, u1, PALETA.pergamino2, 1); g.globalAlpha = 1;
      }
    }
    if (furia) {   // status: sangre que no cae — gota roja con brillo sobre la cabeza
      const y = ly + 5 + Math.round(Math.sin(T * 4)), x = izq ? cx - 12 : cx + 12;   // al lado de la cabeza, para que no la tape la barra de vida
      g.globalAlpha = 0.5; this.discDither(x, y, 7, PALETA.carmesi2, 2, Math.floor(T * 10)); g.globalAlpha = 1;
      g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - 4, 7, 8); g.fillRect(x - 1, y - 6, 3, 2);
      g.fillStyle = PALETA.carmesi1; g.fillRect(x - 2, y - 3, 5, 6); g.fillRect(x, y - 5, 1, 2);
      g.fillStyle = PALETA.carmesi2; g.fillRect(x - 1, y - 2, 2, 3); g.fillStyle = PALETA.pergamino2; g.fillRect(x - 1, y - 2, 1, 1);
    }
  }
  // ---- Eliza (Seba 26-11): dibujos propios, con nombre «Eliza», para no mezclarse con otros héroes
  // destello de estrella de 4 puntas (blanco con halo de color)
  estrellitaEliza(x, y, R, col) {
    const g = this.g;
    g.fillStyle = col; g.fillRect(x - R, y, 2 * R + 1, 1); g.fillRect(x, y - R, 1, 2 * R + 1);
    if (R > 2) { g.fillRect(x - 1, y - 1, 3, 3); }
    g.fillStyle = PALETA.pergamino2; g.fillRect(x - Math.max(1, R >> 1), y, 2 * Math.max(1, R >> 1) + 1, 1); g.fillRect(x, y - Math.max(1, R >> 1), 1, 2 * Math.max(1, R >> 1) + 1);
  }
  // orbe estelar (celeste, morado y blanco)
  orbeEliza(x, y, R, T) {
    const g = this.g;
    g.globalAlpha = 0.45; this.discDither(x, y, R + 4, PALETA.vacio2, 2, Math.floor(T * 14)); g.globalAlpha = 1;
    this.bolaPixel(x, y, R + 1, PALETA.tinta); this.bolaPixel(x, y, R, PALETA.vacio1); this.bolaPixel(x - 1, y - 1, Math.max(1, R - 1), PALETA.marea2); this.bolaPixel(x - 1, y - 1, Math.max(1, R - 3), PALETA.pergamino2);
  }
  dibujaEliza(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, el = p.el || 0;
    const { im: cuE, lx, ly, X, Y, mano: manE } = this.cuerpoT3(p, 'eliza', this.poseT3(p, 'eliza', sw), cx, cy, izq, moviendo, sube);
    g.drawImage(cuE, lx, ly);
    if (Math.floor(T * 2.5) % 3 === 0) this.estrellitaEliza(X(23), Y(6), 2, PALETA.oro2);   // la estrella del pelo titila
    { const x = manE[0], y = manE[1] - 3, k = 0.5 + 0.5 * Math.sin(T * 4);   // luz de estrella en la mano alzada
      g.globalAlpha = 0.35 + 0.3 * k; this.discDither(x, y, 4, PALETA.vacio2, 2, Math.floor(T * 10)); g.globalAlpha = 1;
      this.estrellitaEliza(x, y, (el & 1) ? 3 : 1 + Math.round(k), (el & 1) ? PALETA.oro2 : PALETA.marea2);
      for (let i = 0; i < 2; i++) { const ph = (T * 0.8 + i * 0.5) % 1; g.globalAlpha = 1 - ph; g.fillStyle = i ? PALETA.marea2 : PALETA.vacio2; g.fillRect(x + Math.round(Math.sin(T * 2 + i * 3) * 3), y - 2 - Math.round(ph * 8), 1, 1); } g.globalAlpha = 1;
    }
    // Noche estrellada: 3 puntitos de estrella sobre la cabeza que se llenan; con la estrella lista, una estrella dorada grande
    const n = (el >> 1) & 7, ys = cy - 46;
    if (el & 1) { g.globalAlpha = 0.4; this.discDither(cx, ys, 6, PALETA.oro2, 2, Math.floor(T * 10)); g.globalAlpha = 1; this.estrellitaEliza(cx, ys, 4 + (Math.floor(T * 6) % 2), PALETA.oro2); }
    else for (let i = 0; i < PASIVAS.estrelladaEliza.cada; i++) { const x = cx - 6 + i * 6; g.fillStyle = PALETA.tinta; g.fillRect(x - 2, ys - 2, 5, 5); if (i < n) this.estrellitaEliza(x, ys, 1, PALETA.vacio2); else { g.fillStyle = PALETA.noche; g.fillRect(x - 1, ys - 1, 3, 3); } }
  }
  // status del Manto de la noche (+25 listo): media luna morada con estrellita, sobre la cabeza
  statusMantoEliza(cx, cy) {
    const g = this.g, T = this.time, x = cx + 12, y = cy - 44 + (Math.floor(T * 3) % 2);
    this.bolaPixel(x, y, 5, PALETA.tinta); this.bolaPixel(x, y, 4, PALETA.vacio2); this.bolaPixel(x + 2, y - 1, 3, PALETA.tinta);
    this.estrellitaEliza(x + 3, y + 2, 1, PALETA.oro2);
  }
  // ---- Argus (Seba 25-11): dibujos propios, con nombre «Argus», para no mezclarse con otros héroes
  // runa chiquita (3×3) que cambia de forma según la semilla
  runitaArgus(x, y, col, seed) {
    const g = this.g, F = [[1, 0, 1, 0, 1, 0, 1, 0, 1], [0, 1, 0, 1, 1, 1, 0, 1, 0], [1, 1, 0, 0, 1, 0, 0, 1, 1], [1, 0, 0, 1, 1, 0, 1, 0, 1], [0, 1, 1, 1, 0, 0, 0, 1, 1]][Math.abs(seed | 0) % 5];
    g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5);
    g.fillStyle = col; for (let i = 0; i < 9; i++) if (F[i]) g.fillRect(x - 1 + (i % 3), y - 1 + ((i / 3) | 0), 1, 1);
  }
  // círculo rúnico en el suelo: anillo doble con runitas que giran
  circuloArgus(cx, cy, R, rot, alfa = 1, n = 6) {
    const g = this.g; g.globalAlpha = alfa;
    this.ring(cx, cy, R, PALETA.acero1, 0.7, 1); this.ring(cx, cy, Math.max(2, R - 4), PALETA.acero2, 0.5, 1);
    for (let i = 0; i < n; i++) { const b = rot + i * TAU / n; this.runitaArgus(Math.round(cx + Math.cos(b) * (R - 2)), Math.round(cy + Math.sin(b) * (R - 2) * 0.85), i % 2 ? PALETA.acero2 : PALETA.pergamino2, i + Math.floor(rot * 2)); }
    g.globalAlpha = 1;
  }
  // rayo eléctrico propio de Argus: quiebres al azar, contorno oscuro, celeste y núcleo blanco
  zigzagArgus(x1, y1, x2, y2, seed, amp = 4, grueso = 1) {
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, n = Math.max(2, Math.round(L / 9)), nx = -(y2 - y1) / L, ny = (x2 - x1) / L, P = [[x1, y1]];
    for (let i = 1; i < n; i++) { const k = i / n, h = (hash(seed, i, 17) - 0.5) * 2 * amp; P.push([Math.round(x1 + (x2 - x1) * k + nx * h), Math.round(y1 + (y2 - y1) * k + ny * h)]); }
    P.push([x2, y2]);
    for (let i = 0; i < n; i++) this.linea(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], PALETA.acero0, 0, 0, grueso + 2);
    for (let i = 0; i < n; i++) this.linea(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], PALETA.acero2, 0, 0, grueso);
    for (let i = 0; i < n; i += 2) this.linea(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], PALETA.pergamino2, 0, 0, 1);
    return P;
  }
  // estela de la Bola rúnica: guarda el trayecto (en coordenadas del mundo) y lo dibuja como una cola eléctrica con runas en el suelo
  colaArgus(p, cx, cy, enBola) {
    if (!this._colaArgus) this._colaArgus = new Map();
    const g = this.g, T = this.time, ox = this.gx(0), oy = this.gy(0);
    let c = this._colaArgus.get(p.id); if (!c) { c = []; this._colaArgus.set(p.id, c); }
    if (enBola) { const u = c[c.length - 1], wx = cx - ox, wy = cy - oy; if (!u || Math.hypot(u.x - wx, u.y - wy) > 3) c.push({ x: wx, y: wy, t: T }); }
    while (c.length && T - c[0].t > 1.1) c.shift();
    if (c.length < 2) return;
    for (let i = 1; i < c.length; i++) {   // runas que quedan en el suelo marcando el trayecto
      const q = c[i], age = T - q.t; if (i % 4) continue;
      g.globalAlpha = Math.max(0, 0.8 - age * 0.75); this.runitaArgus(Math.round(q.x + ox), Math.round(q.y + oy + 2), i % 8 ? PALETA.acero2 : PALETA.pergamino2, i);
    }
    let u = null, n = 0; const sd = Math.floor(T * 20);   // cola: relámpagos que siguen el trayecto (los últimos 0,6 s)
    for (let i = c.length - 1; i >= 0; i--) {
      const q = c[i], age = T - q.t; if (age > 0.6) break;
      if (u && Math.hypot(q.x - u.x, q.y - u.y) < 20 && i) continue;
      if (u) {
        const x0 = Math.round(u.x + ox), y0 = Math.round(u.y + oy - 8), x1 = Math.round(q.x + ox), y1 = Math.round(q.y + oy - 8), k = 1 - age / 0.6; n++;
        g.globalAlpha = Math.max(0.15, k); this.zigzagArgus(x0, y0, x1, y1, sd + n * 7, 7, k > 0.5 ? 2 : 1);
        if ((n + sd) % 2 && k > 0.3) { const a = Math.atan2(y1 - y0, x1 - x0) + ((n + sd) % 4 > 1 ? 1 : -1) * 1.1; this.zigzagArgus(x0, y0, Math.round(x0 + Math.cos(a) * 14), Math.round(y0 + Math.sin(a) * 12), sd + n * 3, 3, 1); }
      }
      u = q;
    }
    g.globalAlpha = 1;
  }
  nudoRayosArgus(k) {   // un cuadro del nudo de rayos: se dibuja una vez y se guarda
    const M = this._nudoArgus || (this._nudoArgus = []); if (M[k]) return M[k];
    const c = document.createElement('canvas'); c.width = c.height = 81; const antes = this.g, g = this.g = c.getContext('2d');
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9 + hash(k, i, 5) * 0.6, L = 17 + hash(k, i, 8) * 17, x = Math.round(40 + Math.cos(a) * L), y = Math.round(40 + Math.sin(a) * L * 0.9);
      this.zigzagArgus(40, 40, x, y, k * 13 + i, 6, i % 3 ? 1 : 2);
      const m = 0.55, bx = Math.round(40 + Math.cos(a) * L * m), by = Math.round(40 + Math.sin(a) * L * m * 0.9), d = a + (i % 2 ? 0.9 : -0.9); this.zigzagArgus(bx, by, Math.round(bx + Math.cos(d) * 9), Math.round(by + Math.sin(d) * 8), k * 5 + i, 3, 1);
    }
    for (let i = 0; i < 4; i++) { const a = hash(k, i, 21) * TAU, b = a + 1.5 + hash(k, i, 4); this.zigzagArgus(Math.round(40 + Math.cos(a) * 11), Math.round(40 + Math.sin(a) * 10), Math.round(40 + Math.cos(b) * 11), Math.round(40 + Math.sin(b) * 10), k * 3 + i, 4, 1); }   // arcos que saltan de un rayo a otro
    for (const [r, col] of [[5, PALETA.acero2], [3, PALETA.pergamino2]]) for (let d = -r; d <= r; d++) { const w = Math.max(0, r - Math.abs(d) - (Math.abs(d) > 1 ? 1 : 0)); g.fillStyle = col; g.fillRect(40 - w, 40 + d, w * 2 + 1, 1); }   // chispa del centro
    this.g = antes; return (M[k] = c);
  }
  dibujaArgus(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, ar = p.ar || 0, mana = (ar >> 2) & 255;
    this.colaArgus(p, cx, cy, !!(ar & 2));
    if (ar & 2) {   // Bola rúnica (Seba 24-12): no es una esfera, es un nudo de rayos; 8 cuadros guardados
      const a = p.f || 0, y = cy - 8;
      const im = this.nudoRayosArgus(Math.floor(T * 18) % 8); g.drawImage(im, Math.round(cx) - 40, Math.round(y) - 35);   // un poco más abajo: la barra de vida no tapa el centro
      for (let i = 0; i < 3; i++) { const b = T * 5 + i * TAU / 3; this.runitaArgus(Math.round(cx + Math.cos(b) * 15), Math.round(y + Math.sin(b) * 12), i % 2 ? PALETA.acero2 : PALETA.pergamino2, i + Math.floor(T * 3)); }
      this.barraManaArgus(cx, cy - 46, mana);
      return;
    }
    let fr = 0; if (moviendo && !(ar & 1)) fr = [1, 0, 2, 0][Math.floor(T * 7) % 4];
    const lx = cx - 9, ly = cy + 8 - 23 - sube, X = (x) => lx + 1 + (izq ? 16 - x : x);
    if (ar & 1) this.circuloArgus(cx, cy + 2, 14, T * 2.5, 0.95, 8);   // rayo: círculo rúnico a los pies
    g.drawImage(argusGrande(fr)[izq ? 'izq' : 'der'], lx, ly);
    const tx = X(14), ty = ly + 1 + 4;   // punta de la varita: luz que late y runa que flota siempre
    { const k = 0.5 + 0.5 * Math.sin(T * 6); g.globalAlpha = 0.4 + 0.35 * k; this.discDither(tx, ty, 4, PALETA.acero2, 2, Math.floor(T * 10)); g.globalAlpha = 1; g.fillStyle = PALETA.pergamino2; g.fillRect(tx, ty, 1, 1); }
    this.runitaArgus(tx + Math.round(Math.sin(T * 2.4) * 2), ty - 6 + Math.round(Math.sin(T * 3.1) * 1.5), Math.floor(T * 4) % 2 ? PALETA.acero2 : PALETA.pergamino2, Math.floor(T * 1.5));
    if (sw && sw.tipo === 'trazo' && sw.t > 0) {   // básico: la varita traza una runa en el aire
      const k = 1 - sw.t / sw.T, rx = tx + Math.round(Math.cos(sw.a) * 6), ry = ty + Math.round(Math.sin(sw.a) * 5);
      g.globalAlpha = 1 - k; this.ring(rx, ry, 3 + Math.round(k * 5), PALETA.acero2, 1, 1); this.runitaArgus(rx, ry, PALETA.pergamino2, Math.floor(sw.a * 3)); g.globalAlpha = 1;
    }
    if (ar & 1) {   // Rayo rúnico: haz eléctrico desde la varita, con rayos que lo envuelven, ramas y runas que corren
      const a = p.f || 0, L = Math.round((p.ar2 || HABILIDADES.rayoArgus.alcance) * ESC), ca = Math.cos(a), sa = Math.sin(a);
      const ex = Math.round(cx + ca * L), ey = Math.round(cy - 10 + sa * L * 0.85), w = 3 + (Math.floor(T * 24) % 2);
      g.globalAlpha = 0.35; for (let i = 0; i < 4; i++) { const k = i / 3; this.discDither(Math.round(tx + (ex - tx) * k), Math.round(ty + (ey - ty) * k), 5, PALETA.acero2, 2, Math.floor(T * 20) + i); } g.globalAlpha = 1;
      this.linea(tx, ty, ex, ey, PALETA.acero0, 0, 0, w + 3); this.linea(tx, ty, ex, ey, PALETA.acero1, 0, 0, w + 1); this.linea(tx, ty, ex, ey, PALETA.acero2, 0, 0, w - 1); this.linea(tx, ty, ex, ey, PALETA.pergamino2, 0, 0, 1);
      const sd = Math.floor(T * 22);
      this.zigzagArgus(tx, ty, ex, ey, sd, 5, 1); this.zigzagArgus(tx, ty, ex, ey, sd + 31, 7, 1);   // rayos que envuelven el haz
      for (let i = 0; i < 2; i++) {   // ramas que saltan del haz
        const k = 0.3 + 0.5 * hash(sd, i, 3), bx = Math.round(tx + (ex - tx) * k), by = Math.round(ty + (ey - ty) * k), b = a + (hash(sd, i, 9) > 0.5 ? 1 : -1) * (0.7 + hash(sd, i, 11));
        this.zigzagArgus(bx, by, bx + Math.round(Math.cos(b) * 12), by + Math.round(Math.sin(b) * 10), sd + i * 7, 2, 1);
      }
      const n = Math.max(2, Math.floor(L / 16));
      for (let i = 0; i < n; i++) { const k = ((T * 1.8 + i / n) % 1), x = Math.round(tx + (ex - tx) * k), y = Math.round(ty + (ey - ty) * k); this.runitaArgus(x, y, i % 2 ? PALETA.pergamino2 : PALETA.acero2, i + Math.floor(T * 4)); }
      g.globalAlpha = 0.7; this.discDither(ex, ey, 7, PALETA.acero2, 2, Math.floor(T * 24)); g.globalAlpha = 1;   // descarga en la punta
      this.bolaPixel(ex, ey, 3, PALETA.pergamino2);
      for (let i = 0; i < 4; i++) { const b = sd * 1.3 + i * TAU / 4; this.zigzagArgus(ex, ey, Math.round(ex + Math.cos(b) * 11), Math.round(ey + Math.sin(b) * 9), sd + i * 5, 2, 1); }
    }
    this.barraManaArgus(cx, cy - 46, mana);   // Seba (26-11): arriba, en la capa de estados
  }
  // barrita de maná de Argus (celeste), visible para todos
  barraManaArgus(cx, y, mana) {
    const g = this.g, W = 20, M = HABILIDADES.bolaArgus.mana, k = Math.max(0, Math.min(1, mana / M)), ok = mana >= HABILIDADES.bolaArgus.minimo;
    g.fillStyle = PALETA.tinta; g.fillRect(cx - (W >> 1) - 1, y - 1, W + 2, 4); g.fillStyle = PALETA.acero0; g.fillRect(cx - (W >> 1), y, W, 2);
    g.fillStyle = ok ? PALETA.acero2 : PALETA.acero1; g.fillRect(cx - (W >> 1), y, Math.round(W * k), 2); g.fillStyle = PALETA.pergamino2; if (k > 0) g.fillRect(cx - (W >> 1) + Math.max(0, Math.round(W * k) - 1), y, 1, 1);
  }
  // proyectil rúnico de Argus (Seba 26-11: más grande): básico = runa en rombo con halo; Salto rúnico = runa mayor con anillo y chispas
  runaProjArgus(cx, cy, a, grande) {
    const g = this.g, T = this.time, y = cy - 8, ca = Math.cos(a), sa = Math.sin(a), R = grande ? 5 : 4;
    for (let i = 1; i <= 4; i++) { g.globalAlpha = 0.55 - i * 0.12; this.bolaPixel(Math.round(cx - ca * i * 4), Math.round(y - sa * i * 4), Math.max(1, R - i), PALETA.acero2); } g.globalAlpha = 1;
    g.globalAlpha = 0.45; this.discDither(cx, y, R + 4, PALETA.acero2, 2, Math.floor(T * 12)); g.globalAlpha = 1;
    g.fillStyle = PALETA.tinta; for (let r = -R - 1; r <= R + 1; r++) { const w = R + 1 - Math.abs(r); g.fillRect(cx - w, y + r, 2 * w + 1, 1); }   // rombo
    g.fillStyle = PALETA.acero1; for (let r = -R; r <= R; r++) { const w = R - Math.abs(r); g.fillRect(cx - w, y + r, 2 * w + 1, 1); }
    g.fillStyle = PALETA.acero2; for (let r = -R + 1; r <= R - 1; r++) { const w = R - 1 - Math.abs(r); g.fillRect(cx - w, y + r, 2 * w + 1, 1); }
    g.fillStyle = Math.floor(T * 12) % 2 ? PALETA.pergamino2 : PALETA.oro2; g.fillRect(cx - 1, y, 3, 1); g.fillRect(cx, y - 1, 1, 3);   // marca rúnica
    if (grande) { this.ring(cx, y, R + 3, PALETA.acero2, 0.8, 1); for (let i = 0; i < 2; i++) { const b = T * 14 + i * Math.PI; g.fillStyle = PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * (R + 3)), Math.round(y + Math.sin(b) * (R + 3)), 1, 1); } }
  }
  // rayo quebrado de (x1,y1) a (x2,y2): contorno oscuro, color y núcleo blanco
  rayoKaio(x1, y1, x2, y2, col, seed) {
    const g = this.g, n = 4, P = [[x1, y1]];
    const L = Math.hypot(x2 - x1, y2 - y1) || 1, amp = Math.min(0.35, 6 / L);   // en rayos largos el quiebre no pasa de ~3 px
    for (let i = 1; i < n; i++) { const k = i / n, h = hash(seed, i, 7) - 0.5; P.push([Math.round(x1 + (x2 - x1) * k - (y2 - y1) * h * amp), Math.round(y1 + (y2 - y1) * k + (x2 - x1) * h * amp)]); }
    P.push([x2, y2]);
    for (let i = 0; i < n; i++) this.linea(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], PALETA.marea0, 0, 0, 3);
    for (let i = 0; i < n; i++) this.linea(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], col, 0, 0, 1);
    g.fillStyle = PALETA.pergamino2; g.fillRect(P[2][0], P[2][1], 1, 1);
  }
  // Kaio (Seba 23-11; 24-11: 15% más chico y habilidades con mucha más energía)
  dibujaKaio(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, kk = p.kk || 0, sg = izq ? -1 : 1, canal = kk & 32;
    let fr = 0; if (moviendo && !canal) fr = [1, 0, 2, 0][Math.floor(T * 7) % 4];
    // Seba (22-12): el cuerpo golpea — directo, gancho con la otra mano o los dos puños arriba
    const pega = sw && sw.t > 0; if (pega && !sw.lado) sw.lado = (this.kaioN = (this.kaioN || 0) + 1) % 2 ? 'der' : 'izq';
    const pose = pega ? sw.lado : 'q';
    if (pega && Math.abs(Math.cos(sw.a)) > 0.25) izq = Math.cos(sw.a) < 0;
    const lx = izq ? cx - 19 : cx - 17, ly = cy + 9 - 27 - sube, X = (x) => lx + 1 + (izq ? 33 - x : x);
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
    g.drawImage(kaioGrande(fr, pose)[izq ? 'izq' : 'der'], lx, ly);
    const PU = { q: [[13, 18], [25, 11]], der: [[13, 12], [29, 14]], izq: [[22, 10], [28, 15]], alza: [[11, 6], [25, 6]] }[pose];
    // remolinos en los puños (siempre); con la Ráfaga de puños, los puños arden en fuego azul y dorado
    const pot = kk & 2, n = (kk >> 2) & 7;
    for (const [fx0, fy0, s0] of [[...PU[1], 0], [...PU[0], 2]]) {
      const x = X(fx0), y = ly + 1 + fy0, R = pot ? 5 : 3;
      if (pot) { this.llama(x, y + 1, 0.55, 'azul', s0 * 3); g.globalAlpha = 0.5; this.discDither(x, y, 5, PALETA.oro2, 2, Math.floor(T * 10)); g.globalAlpha = 1; }
      for (let i = 0; i < 3; i++) { const b = T * 9 * sg + s0 + i * TAU / 3, px = Math.round(x + Math.cos(b) * R), py = Math.round(y + Math.sin(b) * R * 0.7); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.marea2; g.fillRect(px, py, 1, 1); if (pot) g.fillRect(px + 1, py, 1, 1); }
    }
    if (sw && sw.t > 0 && !sw.tipo) {   // básico: un puño de energía sale disparado hacia donde apunta y vuelve
      const k = 1 - Math.max(0, sw.t) / (sw.T || 0.18), ext = Math.round(Math.sin(Math.PI * Math.min(1, k * 1.3)) * (pot ? 13 : 9));
      const x0 = X(PU[1][0]), y0 = ly + 1 + PU[1][1], ca = Math.cos(sw.a), sa = Math.sin(sw.a), tx = x0 + Math.round(ca * ext), ty = y0 + Math.round(sa * ext * 0.7);
      this.linea(x0, y0, tx, ty, PALETA.marea1, 0, 0, pot ? 5 : 3); this.linea(x0, y0, tx, ty, pot ? PALETA.oro2 : PALETA.marea2, 0, 0, 1);
      g.globalAlpha = 0.85; this.bolaPixel(tx, ty, pot ? 4 : 3, pot ? PALETA.oro2 : PALETA.marea2); this.bolaPixel(tx, ty, pot ? 2 : 1, PALETA.pergamino2); g.globalAlpha = this.alphaPj || 1;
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
  // Kaio: status sobre la cabeza con los golpes potenciados que quedan (4 puños; los usados quedan apagados)
  statusGolpesKaio(p, cx, cy) {
    const kk = p.kk || 0; if (!(kk & 2)) return;
    const g = this.g, T = this.time, n = (kk >> 2) & 7, tot = HABILIDADES.golpesKaio.golpes, y = cy - 46 + (Math.floor(T * 4) % 2 && n === 1 ? -1 : 0);
    g.globalAlpha = 0.35; this.discDither(cx, y + 2, 4 * tot + 2, PALETA.marea1, 2, Math.floor(T * 8)); g.globalAlpha = 1;
    for (let i = 0; i < tot; i++) {
      const x = cx - (tot - 1) * 4.5 + i * 9 | 0, on = i < n;
      g.fillStyle = PALETA.tinta; g.fillRect(x - 4, y - 2, 9, 7);
      g.fillStyle = on ? PALETA.oro2 : PALETA.piedra1; g.fillRect(x - 3, y - 1, 7, 5); g.fillStyle = on ? PALETA.oro0 : PALETA.piedra0; g.fillRect(x - 3, y + 1, 7, 1); g.fillRect(x - 1, y - 1, 1, 2); g.fillRect(x + 1, y - 1, 1, 2);
      if (on) { g.fillStyle = PALETA.marea2; g.fillRect(x + 3, y - 2, 1, 1); g.fillRect(x - 4, y + 4, 1, 1); if ((Math.floor(T * 10) + i) % 3 === 0) { g.fillStyle = PALETA.pergamino2; g.fillRect(x, y - 3, 1, 1); } }
    }
  }
  // Bipper (Seba 23-11; 24-11: robot más grande y con más animación)
  dibujaBipper(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, bp = p.bp || 0, sg = izq ? -1 : 1, seed = (p.id && p.id.length) || 3;
    if (sw && sw.tipo === 'salto' && sw.t > 0) sube += Math.round(Math.sin(Math.PI * (1 - sw.t / sw.T)) * 14);
    if (bp & 1) {   // a pie
      const fr = moviendo ? [1, 0, 2, 0][Math.floor(T * 11) % 4] : 0, ges = this.clGesto(p, 'bipper'), alza = false, lx = izq ? cx - 12 : cx - 8, ly = cy + 9 - 20 - sube, X = (x) => lx + 1 + (izq ? 17 - x : x);
      g.drawImage(bipperMago(fr, alza ? 'x' : 'q')[izq ? 'izq' : 'der'], lx, ly);
      const gx = X(14), gy = ly + 1 + (alza ? 4 : 7) + 1; g.fillStyle = Math.floor(T * 8) % 2 ? PALETA.oro2 : PALETA.marea2; g.fillRect(gx, gy - 1, 1, 1);   // gema del bastón
      if (sw && sw.tipo === 'monta' && sw.t > 0) {   // montaje (0,2 s): el robot se arma alrededor de Bipper con un destello dorado
        const k = 1 - Math.max(0, sw.t) / sw.T, rl = izq ? cx - 31 : cx - 21, rt = cy + 9 - 44 + Math.round((1 - k) * 6);
        g.globalAlpha = 0.25 + 0.65 * k; g.drawImage(bipperSolo(0)[izq ? 'izq' : 'der'], rl, rt); g.globalAlpha = 1;
        g.drawImage(bipperMago(0)[izq ? 'izq' : 'der'], lx, ly - Math.round(k * 22));   // Bipper sube a su asiento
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
    const fr = moviendo ? [1, 0, 2, 0][Math.floor(T * 5) % 4] : 0, ges = this.clGesto(p, 'bipper'), pega = sw && sw.t > 0 && !sw.tipo, pose = pega ? 'golpe' : 'q';
    if (pega && Math.abs(Math.cos(sw.a)) > 0.25) izq = Math.cos(sw.a) < 0;
    const lx = izq ? cx - 31 : cx - 21, ly = cy + 9 - 44 - sube, X = (x) => lx + 1 + (izq ? 49 - x : x);
    if (moviendo && fr !== 0 && Math.floor(T * 10) % 2 === 0) { g.globalAlpha = 0.5; this.discDither(cx + (fr === 1 ? -6 : 6), cy + 7, 3, PALETA.piedra3, 2, 0); g.globalAlpha = 1; }   // polvo de los pisotones
    g.drawImage(bipperGrande(fr, pose)[izq ? 'izq' : 'der'], lx, ly);
    { const x = X(19), y = ly + 1 + 23, k = 0.5 + 0.5 * Math.sin(T * 5); g.globalAlpha = 0.3 + 0.35 * k; this.discDither(x, y, 6, PALETA.oro2, 2, Math.floor(T * 8)); g.globalAlpha = 1; g.fillStyle = k > 0.6 ? PALETA.pergamino2 : PALETA.oro2; g.fillRect(x, y, 1, 1); }   // núcleo que late
    { const x = X(27), y = ly + 1 + 9; g.fillStyle = Math.floor(T * 6) % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(x, y, 1, 1); }   // gema del bastón
    for (let i = 0; i < 2; i++) {   // vapor que sale de las hombreras
      const ph = (T * 0.9 + i * 0.5 + seed * 0.1) % 1, x = X(8) + Math.round(Math.sin(T * 2 + i) * 1.5), y = ly + 10 - Math.round(ph * 12);
      g.globalAlpha = 0.55 * (1 - ph); this.discDither(x, y, 1 + Math.round(ph * 2), PALETA.piedra3, 2, 0); g.globalAlpha = 1;
    }
    if ((Math.floor(T * 3) + seed) % 7 === 0) { const j = [[8, 26], [32, 26], [13, 32], [26, 32]][Math.floor(T * 3) % 4]; g.fillStyle = Math.floor(T * 20) % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(X(j[0]), ly + 1 + j[1], 1, 1); }   // chispa en una juntura oxidada
    if (bp & 64) for (let i = 0; i < 3; i++) { if ((Math.floor(T * 12) + i) % 2) continue; const b = i * 2.1 + T * 2, x = Math.round(cx + Math.cos(b) * 16), y = Math.round(cy - 12 + Math.sin(b) * 10); this.rayoKaio(x, y, x + 3, y + 5, PALETA.marea2, Math.floor(T * 20) + i); }   // en el campo: chispas eléctricas
    if (pega) {   // puñetazo del robot: piedras y polvo en el punto del golpe
      const k = 1 - Math.max(0, sw.t) / (sw.T || 0.28), tx = cx + Math.round(Math.cos(sw.a) * 27), ty = cy - 12 + Math.round(Math.sin(sw.a) * 22);
      if (k > 0.2 && k < 0.85) for (let i = 0; i < 8; i++) { const b = sw.a + (i - 3.5) * 0.4, d = 5 + k * 12; g.fillStyle = i % 2 ? PALETA.piedra3 : PALETA.antorcha; g.fillRect(Math.round(tx + Math.cos(b) * d), Math.round(ty + Math.sin(b) * d), i % 3 ? 2 : 1, i % 3 ? 2 : 1); }
    }
  }
  // Bipper: el robot solo (Sobrecarga) — camina con una señal de alerta, se sobrecarga y explota
  robotSolo(z, cx, cy) {
    const g = this.g, T = this.time, H = HABILIDADES.robotBipper, total = H.andar + H.sobrecarga, el = z.prog * total, sobre = el >= H.andar, izq = Math.cos(z.a) < 0;
    const R = Math.round(z.r * ESC);
    if (sobre) {   // aviso del radio: se llena mientras se sobrecarga
      const k = Math.min(1, (el - H.andar) / H.sobrecarga);
      g.globalAlpha = 0.2 + 0.2 * k; this.discDither(cx, cy, R, PALETA.carmesi1, 2, Math.floor(T * 10)); g.globalAlpha = 1;
      this.ring(cx, cy, R, Math.floor(T * 12) % 2 ? PALETA.carmesi2 : PALETA.antorcha, 1, 1); this.ring(cx, cy, Math.max(2, Math.round(R * k)), PALETA.oro2, 0.7, 1);
    } else { g.globalAlpha = 0.55; this.ring(cx, cy, R, Math.floor(T * 6) % 2 ? PALETA.antorcha : PALETA.carmesi2, 0.5, 1); g.globalAlpha = 1; }
    const fr = sobre ? 0 : [1, 0, 2, 0][Math.floor(T * 7) % 4], tiembla = sobre ? (Math.floor(T * 30) % 2 ? 1 : -1) : 0;
    const lx = (izq ? cx - 31 : cx - 21) + tiembla, ly = cy + 9 - 44, X = (x) => lx + 1 + (izq ? 49 - x : x);
    if (!sobre && fr !== 0) { g.globalAlpha = 0.5; this.discDither(cx + (fr === 1 ? -6 : 6), cy + 7, 3, PALETA.piedra3, 2, 0); g.globalAlpha = 1; }
    g.drawImage(bipperSolo(fr)[izq ? 'izq' : 'der'], lx, ly);
    const x = X(19), y = ly + 1 + 23;
    if (sobre) {   // el núcleo se pone rojo y blanco, salen chispas y vapor
      const k = Math.min(1, (el - H.andar) / H.sobrecarga);
      g.globalAlpha = 0.6; this.discDither(x, y, 6 + Math.round(k * 6), Math.floor(T * 16) % 2 ? PALETA.carmesi2 : PALETA.pergamino2, 2, Math.floor(T * 20)); g.globalAlpha = 1;
      for (let i = 0; i < 8; i++) { const b = T * 11 + i * TAU / 8, d = 10 + Math.round((T * 40 + i * 5) % 8); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(Math.round(x + Math.cos(b) * d), Math.round(y + Math.sin(b) * d * 0.8), 1, 1); }
      for (let i = 0; i < 3; i++) { const ph = (T * 2 + i / 3) % 1; g.globalAlpha = 0.6 * (1 - ph); this.discDither(X(8 + i * 12), ly + 13 - Math.round(ph * 12), 2 + Math.round(ph * 2), PALETA.piedra3, 2, 0); } g.globalAlpha = 1;
    } else { g.globalAlpha = 0.6; this.discDither(x, y, 5, Math.floor(T * 8) % 2 ? PALETA.carmesi2 : PALETA.oro2, 2, Math.floor(T * 8)); g.globalAlpha = 1; }
    // señal de alerta sobre el robot: triángulo rojo con «!» que titila
    const ax = cx + tiembla, ay = ly + 4 - (Math.floor(T * 6) % 2), on = sobre ? Math.floor(T * 14) % 2 : Math.floor(T * 6) % 2;
    g.fillStyle = PALETA.tinta; for (let r = 0; r < 9; r++) g.fillRect(ax - 1 - (r >> 1) - 1, ay + r - 1, 3 + 2 * (r >> 1) + 2, 1); g.fillRect(ax - 6, ay + 8, 13, 2);
    g.fillStyle = on ? PALETA.carmesi2 : PALETA.oro2; for (let r = 0; r < 8; r++) g.fillRect(ax - (r >> 1) - 1 + 1, ay + r, 1 + 2 * (r >> 1), 1);
    g.fillStyle = PALETA.tinta; g.fillRect(ax, ay + 2, 1, 3); g.fillRect(ax, ay + 6, 1, 1);
  }
  // Ann (Seba 22-11): paraguas abierto al hombro; golpea con él, lo gira en la ráfaga, lo agranda para cubrirse y para saltar
  dibujaAnn(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, xa = p.xa || 0, xa2 = p.xa2 || 0;
    if (xa & 32) sube += Math.round(Math.sin(Math.min(1, xa2) * Math.PI) * 22);   // en el salto de la Tormenta
    const cuN = this.cuerpoT3(p, 'ann', (xa & (8 | 32 | 128)) ? 'x' : (xa & 16) ? 'golpe' : this.poseT3(p, 'ann', sw), cx, cy, izq, moviendo && !(xa & 32), sube);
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
      const hx = cuN.mano[0], hy = cuN.mano[1], ca = Math.cos(cerrado.a), sa = Math.sin(cerrado.a), L = 17;
      if (cerrado.t > 0.25 && cerrado.t < 0.7) { const al = 1 - Math.max(0, (cerrado.t - 0.55) / 0.15); g.globalAlpha = al * 0.8; const ini = izq ? Math.PI + 2.3 : -2.3, fin = cerrado.a; this.arc(hx, hy, L, Math.min(ini, fin), Math.max(ini, fin), PALETA.acero2, 2); this.arc(hx, hy, L + 2, Math.min(ini, fin), Math.max(ini, fin), PALETA.pergamino2, 1); g.globalAlpha = 1; }
      g.drawImage(cuN.im, cuN.lx, cuN.ly);
      const tx = Math.round(hx + ca * L), ty = Math.round(hy + sa * L);
      this.linea(hx, hy, tx, ty, PALETA.tinta, 0, 0, 5); this.linea(hx, hy, tx, ty, PALETA.acero1, 0, 0, 3); this.linea(Math.round(hx + ca * 5), Math.round(hy + sa * 5), tx, ty, PALETA.acero2, 0, 0, 1);
      this.linea(Math.round(hx - ca * 4), Math.round(hy - sa * 4), hx, hy, PALETA.madera2, 0, 0, 2); g.fillStyle = PALETA.oro2; g.fillRect(tx - 1, ty - 1, 2, 2);
      if (cerrado.t > 0.4 && cerrado.t < 0.7) for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? PALETA.vacio2 : PALETA.pergamino2; g.fillRect(tx + Math.round(Math.sin(T * 40 + i) * 4), ty + Math.round(Math.cos(T * 33 + i) * 4), 1, 1); }
    } else {
      if (!delante) this.paraguas(px, py, pR, pAng, giro, 1, pM);
      g.drawImage(cuN.im, cuN.lx, cuN.ly);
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
  // Zinro: halcón en vuelo (rotado hacia donde vuela), aleteo A-B-C-B con planeo, brillo dorado que late
  radioHalcon(RR) {   // Zinro: radio del halcón ya compuesto (trama dorada tenue + borde), guardado por tamaño
    const C = this._radHalcon || (this._radHalcon = new Map());
    let c = C.get(RR);
    if (!c) {
      const S = 2 * RR + 8; c = document.createElement('canvas'); c.width = S; c.height = S;
      const g0 = this.g; this.g = c.getContext('2d');
      try { const o = S >> 1; this.g.globalAlpha = 0.12; this.discDither(o, o, RR, PALETA.oro1, 3, 0); this.g.globalAlpha = 0.8; this.ring(o, o, RR, PALETA.tinta, 1, 3); this.ring(o, o, RR, PALETA.oro1, 1, 1); this.g.globalAlpha = 1; }
      finally { this.g = g0; }
      C.set(RR, c);
    }
    return c;
  }
  halconVolando(x, y, dir, el, parpadea, fija = null) {
    const g = this.g, T = this.time, k = (Math.sin(T * 4) + 1) / 2;
    g.globalAlpha = 0.25 + 0.2 * k; this.discDither(x, y, 13, PALETA.oro1, 2, Math.floor(T * 6)); g.globalAlpha = 0.5 + 0.4 * k; this.ring(x, y, 12 + Math.round(k), PALETA.oro2, 1, 1); g.globalAlpha = 1;
    const ciclo = el % 3, planea = ciclo > 2.2;   // aletea 2,2 s y planea 0,8 s
    const fr = fija || (planea ? 'A' : ['A', 'B', 'C', 'B'][Math.floor(el * 10) % 4]);
    const s = armaRotada('halconVuelo' + fr, idxAng(dir));
    g.drawImage(s, x - (s.width >> 1), y - (s.height >> 1));
    if (parpadea && Math.floor(T * 10) % 2) this.ring(x, y, 14, PALETA.oro2, 1, 1);
  }
  // Zinro: signo «!» de alerta (lo que el halcón descubrió)
  signoAlerta(x, y) {
    const g = this.g, b = Math.floor(this.time * 4) % 2; y -= b;
    g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 7, 5, 7); g.fillRect(x - 2, y + 1, 5, 3);
    g.fillStyle = PALETA.oro2; g.fillRect(x - 1, y - 6, 3, 5); g.fillRect(x - 1, y + 2, 3, 1);
  }
  // Zinro: trampa de cepo (mandíbulas de hierro con dientes)
  cepo(cx, cy, armada, alfa = 1) {   // Seba (22-11 r3): cepo con personalidad (sprite) + cadena con estaca
    const g = this.g, s = cepoSpr(!!armada); g.globalAlpha = alfa;
    g.fillStyle = PALETA.tinta; g.fillRect(cx + 9, cy + 1, 7, 3); g.fillStyle = PALETA.piedra1; for (let i = 0; i < 3; i++) g.fillRect(cx + 10 + i * 2, cy + 2, 1, 1);   // cadena
    g.fillStyle = PALETA.tinta; g.fillRect(cx + 15, cy - 1, 3, 6); g.fillStyle = PALETA.madera2; g.fillRect(cx + 16, cy, 1, 4);   // estaca
    g.drawImage(s, cx - (s.width >> 1), cy - (s.height >> 1));
    g.globalAlpha = 1;
  }
  // Zinro: boleadora que gira (2 o 3 bolas unidas por cuerdas)
  boleadora(cx, cy, giro, grande) {
    const g = this.g, n = grande ? 3 : 2, R = grande ? 8 : 4;   // Seba (22-11 r3): la de la Volea, más grande
    const pts = []; for (let i = 0; i < n; i++) { const b = giro + i * TAU / n; pts.push([Math.round(cx + Math.cos(b) * R), Math.round(cy + Math.sin(b) * R * 0.7)]); }
    for (const [x, y] of pts) this.linea(cx, cy, x, y, PALETA.madera2, 0, 0, 1);
    for (const [x, y] of pts) { const b = grande ? 3 : 2; g.fillStyle = PALETA.tinta; g.fillRect(x - b, y - b, b * 2, b * 2); g.fillStyle = grande ? PALETA.madera2 : PALETA.piedra2; g.fillRect(x - b + 1, y - b + 1, b * 2 - 2, b * 2 - 2); if (grande) { g.fillStyle = PALETA.acero2; g.fillRect(x - 1, y - 1, 1, 1); } }
    if (grande) { g.globalAlpha = 0.5; this.ring(cx, cy, R + 2, PALETA.acero2, 1, 1); g.globalAlpha = 1; }
  }
  // Zinro (Seba 22-11): cazador de las montañas; el cuerpo no se mueve (solo los pies); halcón en el brazo y cuchillo en la otra mano
  dibujaZinro(p, cx, cy, izq, moviendo, sw, sube) {   // Seba (22-11 r2): 15% más pequeño (19×25)
    const g = this.g, T = this.time, zn = p.zn || 0;
    let fr = 0;
    if (moviendo) fr = [1, 0, 2, 0][Math.floor(T * 6) % 4];
    const lx = cx - 9, ly = cy + 8 - 25 - sube, X = (x) => lx + (izq ? 18 - x : x);
    let ak = 1.9, bolea = 0, kunai = 0;
    if (sw && sw.t > 0) {
      const t = 1 - Math.max(0, sw.t) / (sw.T || 0.25);
      if (sw.tipo === 'cuchillo') ak = t < 0.3 ? 1.9 - 3.0 * (t / 0.3) : t < 0.6 ? -1.1 + 2.6 * ((t - 0.3) / 0.3) : 1.5 + 0.4 * ((t - 0.6) / 0.4);
      else if (sw.tipo === 'bolea') bolea = 1 - t;
      else if (sw.tipo === 'kunai') { kunai = 1 - t; ak = t < 0.4 ? 1.9 - 2.6 * (t / 0.4) : -0.7 + 2.6 * ((t - 0.4) / 0.6); }   // lanza el kunai con la mano del cuchillo
    }
    const fk = izq ? Math.PI - ak : ak, kn = armaRotada('cuchilloZinro', idxAng(fk));
    g.drawImage(kn, X(2) - (kn.width >> 1), ly + 16 - (kn.height >> 1));
    this.cuerpoT4(p, 'zinro', () => zinroGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    if (!(zn & 8)) { const h = halconSpr('posado')[izq ? 'izq' : 'der']; g.drawImage(h, izq ? X(16) - 6 : X(16) - 2, ly + 1); }   // el halcón posado en el guante
    if (bolea > 0) this.boleadora(X(16), ly + 4, T * 30, true);
  }
  dibujaRin(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, dash = p.rn & 1, salto = p.rn & 8;
    let fr = 0;
    if (moviendo || dash) fr = [1, 0, 2, 0][Math.floor(T * 8) % 4];
    const gesR = this.clGesto(p, 'rin'), kR = sw && sw.t > 0 ? 1 - sw.t / (sw.T || 0.28) : -1, pose = dash || (kR > 0.15 && kR < 0.8) ? 'estocada' : 'q';
    const lx = izq ? cx - 22 : cx - 18, ly = cy + 9 - 29 - sube, X = (x) => lx + 1 + (izq ? 37 - x : x);
    if (dash) {   // dash: imágenes que quedan atrás teñidas de magenta y líneas de velocidad
      const dir = izq ? -1 : 1, s = rinGrande(fr, pose)[izq ? 'izq' : 'der'];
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
    if (dash) { a = -0.05; ext = 4; } else if (pose === 'saluda') a = -1.45;
    const aa = izq ? Math.PI - a : a, MR = { q: [25, 17], estocada: [29, 13], saluda: [25, 10] }[pose], e2 = pose === 'estocada' ? Math.round(ext * 0.35) : ext, hx = X(MR[0]) + (izq ? -e2 : e2), hy = ly + 1 + MR[1];
    const esp = armaRotada('rapieraRin', idxAng(aa));
    g.drawImage(rinGrande(fr, pose === 'q' && !fr && (T + (p.x || 0) * 0.013) % 3.7 < 0.13 ? 'p' : pose)[izq ? 'izq' : 'der'], lx, ly);
    g.drawImage(esp, hx - (esp.width >> 1), hy - (esp.height >> 1));
    if (estela > 0) {   // estela de luz magenta por delante de la hoja y destello en la punta
      const ca = Math.cos(aa), sa = Math.sin(aa), px = hx + ca * 16, py = hy + sa * 16;
      g.globalAlpha = 0.75 * estela; g.fillStyle = PALETA.magenta2;
      for (let d = -14; d <= 10; d++) g.fillRect(Math.round(px + ca * d), Math.round(py + sa * d), 1, 1);
      g.globalAlpha = 0.35 * estela; for (let d = -10; d <= 6; d++) { g.fillRect(Math.round(px + ca * d - sa), Math.round(py + sa * d + ca), 1, 1); g.fillRect(Math.round(px + ca * d + sa), Math.round(py + sa * d - ca), 1, 1); }
      g.globalAlpha = 1; this.destelloLuz(px + ca * 10, py + sa * 10, estela > 0.5 ? 3 : 2);
    } else if (Math.floor(T * 3 + (p.id || '').length) % 5 === 0) this.destelloLuz(hx + Math.cos(aa) * 15, hy + Math.sin(aa) * 15, 1);   // destello en la punta
  }
  // Athena: destello de luz (cruz de 4 puntas con centro blanco)
  destelloLuz(x, y, s = 3) {
    const g = this.g; x = Math.round(x); y = Math.round(y);
    g.fillStyle = PALETA.oro2; g.fillRect(x - s, y, 2 * s + 1, 1); g.fillRect(x, y - s, 1, 2 * s + 1);
    g.fillStyle = PALETA.pergamino2; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3);
  }
  dibujaOcaso(cx, cy, cerca = 0, golpe = 0) {   // V9.1: el agujero con borde tramado se pinta una vez; cada cuadro son 4 rectángulos negros y una imagen
    const W = this.W, H = this.H, R = Math.round(HABILIDADES.ocasoSmok.vision * ESC), S = 2 * R + 9, o = R + 4;
    const agua = this.hayAguaSmok(), fondo = agua ? PALETA.marea0 : PALETA.tinta;   // skin Marea: el fondo del mar — azul muy oscuro (tapa igual)
    if (!this._ocasoHueco || this._ocasoHueco.width !== S || this._ocasoHuecoC !== fondo) {
      const c = document.createElement('canvas'); c.width = S; c.height = S; const k = c.getContext('2d'); this._ocasoHuecoC = fondo;
      k.fillStyle = fondo; k.fillRect(0, 0, S, S); k.globalCompositeOperation = 'destination-out';
      for (let y = -o; y <= o; y++) for (let x = -o; x <= o; x++) {   // borde tramado
        const d = Math.hypot(x, y);
        if (d <= R - 3 || (d <= R + 3 && ((x + y) & 1) === 0 && d <= R + 3 - ((x * 7 + y * 13) & 3))) k.fillRect(x + o, y + o, 1, 1);
      }
      this._ocasoHueco = c;
    }
    const g = this.g, x0 = Math.round(cx) - o, y0 = Math.round(cy) - o;
    g.globalAlpha = agua ? 0.97 : 0.95; g.fillStyle = fondo;
    g.fillRect(0, 0, W, Math.max(0, y0)); g.fillRect(0, y0 + S, W, Math.max(0, H - y0 - S));
    g.fillRect(0, y0, Math.max(0, x0), S); g.fillRect(x0 + S, y0, Math.max(0, W - x0 - S), S);
    g.drawImage(this._ocasoHueco, x0, y0); g.globalAlpha = 1;
    if (agua) {   // rayos de luz y burbujas que suben (fuera del círculo que se ve)
      const T0 = this.time, fuera = (x, y) => Math.hypot(x - cx, y - cy) > R + 3;
      g.globalAlpha = 0.12; g.fillStyle = PALETA.marea2;
      for (let i = 0; i < 5; i++) { const xb = ((i * 97 + T0 * 6) % (W + 60)) - 30; for (let y = 0; y < H; y += 2) { const x = Math.round(xb - y * 30 / H); if (fuera(x + 7, y)) g.fillRect(x, y, 14, 2); } }
      g.globalAlpha = 0.7;
      for (let i = 0; i < 40; i++) { const ph = (T0 * (0.08 + (i % 5) * 0.02) + i * 0.137) % 1, x = Math.round((i * 151) % W), y = Math.round(H - ph * (H + 10)); if (!fuera(x, y)) continue; g.fillStyle = i % 3 ? PALETA.marea2 : PALETA.pergamino2; g.fillRect(x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
      g.globalAlpha = 1;
    }
    // Seba (17-11, V9.5): indicador de daño — borde rojo que late en cada golpe; con Smok cerca (daño aumentado) late el doble de rápido, más grueso y con un 2.º anillo
    { const T = this.time, f = cerca ? 4 : 2, lat = (Math.sin(T * Math.PI * f) + 1) / 2, k = golpe ? 1 : lat * (cerca ? 0.6 : 0.3);
      if (k > 0.05) {
        this.ring(Math.round(cx), Math.round(cy), R - 1, PALETA.carmesi2, k, cerca ? 3 : 1);
        if (cerca) this.ring(Math.round(cx), Math.round(cy), R - 6, PALETA.carmesi1, k * 0.7, 1);
        if (golpe) this.ring(Math.round(cx), Math.round(cy), R - (cerca ? 10 : 4), PALETA.carmesi2, 0.5, 1);
      }
    }
    const T = this.time;   // humo que se mueve en el borde
    this._agua = agua; for (let i = 0; i < 14; i++) { const b = i * TAU / 14 + T * 0.4; this.humoNegro(cx + Math.cos(b) * (R + 2), cy + Math.sin(b) * (R + 2), 3); } this._agua = false;
  }
  esAliadoDe(id) { return id === this._myId || !!(this.equipos && this.equipos[id] && this.equipos[id] === this.equipos[this._myId]); }
  // Bambaa: círculo rúnico (anillos, estrella de cinco puntas y runas), como el de la referencia
  circuloVudu(cx, cy, r, rot, col = PALETA.vacio2, a = 1) {   // Bambaa (renombrado V7.9: antes pisaba el circuloRunico de Æthar)
    // Seba (05-12, rendimiento): el círculo y el pentagrama se guardan como imagen por radio y por giro (18 posiciones cada 72°, que es lo que tarda en repetirse);
    // antes eran ~250 rectángulos por cuadro y por círculo
    const g = this.g; g.globalAlpha = a; cx = Math.round(cx); cy = Math.round(cy);
    const P5 = TAU / 5, P10 = TAU / 5, N = 18, m = r + 6, lado = m * 2 + 1;
    const qa = ((Math.round(rot / P5 * N) % N) + N) % N, ra = qa * P5 / N;
    this.formaEn(`cvu${r}|${col}|${qa}`, lado, lado, (cg) => {
      const T0 = this.g; this.g = cg;
      try {
        this.ring(m, m, r, PALETA.tinta, 1, 3); this.ring(m, m, r, col, 1, 1); this.ring(m, m, Math.max(2, r - 4), PALETA.vacio1, 1, 1);
        const P = []; for (let i = 0; i < 5; i++) { const b = ra + i * TAU / 5 - Math.PI / 2; P.push([Math.round(m + Math.cos(b) * (r - 4)), Math.round(m + Math.sin(b) * (r - 4) * 0.9)]); }
        for (let i = 0; i < 5; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 2) % 5]; this.linea(x0, y0, x1, y1, PALETA.magia, 0, 0, 1); }
      } finally { this.g = T0; }
    }, cx - m, cy - m);
    const qb = ((Math.round(-rot * 0.7 / P10 * N) % N) + N) % N, rb = qb * P10 / N;
    this.formaEn(`cvt${r}|${qb}`, lado, lado, (cg) => {
      const g = cg, cx = m, cy = m, rot = -rb / 0.7;
      for (let i = 0; i < 10; i++) { const b = -rot * 0.7 + i * TAU / 10, x = Math.round(cx + Math.cos(b) * (r + 3)), y = Math.round(cy + Math.sin(b) * (r + 3) * 0.95); g.fillStyle = i % 2 ? PALETA.magia : PALETA.vacio2; g.fillRect(x, y - 1, 1, 3); g.fillRect(x - 1, y, 3, 1); }
    }, cx - m, cy - m);
    g.globalAlpha = 1;
  }
  // Bambaa: bocanada de humo morado (capas sin contorno duro, borde tramado)
  humoMorado(x, y, r, seed = 0) {
    const g = this.g; x = Math.round(x); y = Math.round(y); r = Math.max(1, Math.round(r));
    this.bolaPixel(x, y + 1, r, PALETA.vacio0); this.bolaPixel(x, y, Math.max(1, r - 1), PALETA.vacio1);
    if (r >= 3) this.bolaPixel(x - 1, y - 1, r - 2, PALETA.vacio2);
    if (r >= 4) { g.fillStyle = PALETA.magia; g.fillRect(x - 2, y - r + 2, 2, 1); }
  }
  // Bambaa (Seba 13-11): «que el modelo quede bueno» — bruja encorvada de la referencia; el cuerpo, el bastón y el cuervo no se mueven (solo los pies),
  // ojo morado que titila, cuervo que pestañea y gira la cabeza, brebaje verde que burbujea en la olla y humo morado que sale del bastón
  // Seba (13-11, V8.6): Bambaa a ~0,7 de su tamaño (un poco más alta que Karilthal) SIN perder detalles: se pinta a 1× en un lienzo aparte y se
  // quitan filas y columnas enteras elegidas a mano, lejos de la cara, la olla y el cuervo (escalar parejo borraba la cara)
  // Seba (24-11, V10.3): Ann 15% más chica sin perder el diseño (mismo método que Bambaa: se quitan filas y columnas lejos de la cara)
  // Pinta un héroe a 1× en un lienzo aparte (pies en 32,64) y quita filas/columnas enteras del dibujo (FILAS/COLS en coordenadas del sprite sin contorno).
  // x0 = columna del lienzo donde empieza el sprite, ancho/alto = tamaño del sprite, y0 = fila donde empieza. Lo de fuera del sprite se reduce parejo (1 de cada 3).
  reducido(clave, W, H, fueraParejo, dibujar, cx, cy, izq, FILAS, COLS, x0, ancho, y0, alto, sube) {
    const L = this._lienzosRed || (this._lienzosRed = {}), PX = W >> 1, PY = H - 16;   // pies del héroe en (PX, PY)
    const c = L[clave] || (L[clave] = nuevoCanvas(W, H)), cg = c.getContext('2d');
    cg.setTransform(1, 0, 0, 1, 0, 0); cg.clearRect(0, 0, W, H); cg.imageSmoothingEnabled = false; cg.globalAlpha = 1;
    const g0 = this.g; this.g = cg;
    try { dibujar(PX, PY - 8); } finally { this.g = g0; }
    const cache = this._cortesRed || (this._cortesRed = new Map()), k = clave + (izq ? 1 : 0) + ':' + sube;
    let ct = cache.get(k);
    if (!ct) {
      const dR = new Set(FILAS.map(f => y0 + 1 + f)), dC = new Set(COLS.map(f => izq ? x0 + ancho - f : x0 + 1 + f));
      const kx = [], ky = [];
      for (let x = 0; x < W; x++) if (x >= x0 && x < x0 + ancho + 2 ? !dC.has(x) : !fueraParejo || x % 3 !== 0) kx.push(x);
      for (let y = 0; y < H; y++) if (y >= y0 && y < y0 + alto + 2 ? !dR.has(y) : !fueraParejo || y % 3 !== 0) ky.push(y);
      const tramos = (lista) => { const out = []; for (let i = 0; i < lista.length; i++) { const u = out[out.length - 1]; if (u && lista[i] === u[0] + u[1]) u[1]++; else out.push([lista[i], 1, i]); } return out; };   // tramos seguidos: [origen, largo, destino]
      ct = { kx, ky, cx: tramos(kx), cy: tramos(ky), ox: kx.filter(x => x < PX).length, oy: ky.filter(y => y < PY).length };
      cache.set(k, ct);
    }
    const t = L[clave + '2'] || (L[clave + '2'] = nuevoCanvas(W, H)), tg = t.getContext('2d'), w = ct.kx.length;
    tg.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, W, H); tg.imageSmoothingEnabled = false;
    for (const [o, n, d] of ct.cx) tg.drawImage(c, o, 0, n, H, d, 0, n, H);   // V10.3: por tramos (antes 1 px a la vez)
    const dx = Math.round(cx) - ct.ox, dy = Math.round(cy) + 8 - ct.oy;
    for (const [o, n, d] of ct.cy) g0.drawImage(t, 0, o, w, n, dx, dy + d, w, n);
  }

  dibujaBambaa(p, cx, cy, izq, moviendo, sube) {
    const g = this.g, T = this.time;
    const pose = this.poseT3(p, 'bambaa', this.swing.get(p.id)), { im, lx, ly, X, Y, mano } = this.cuerpoT3(p, 'bambaa', pose, cx, cy, izq, moviendo, sube);
    const b = grandeDe('bastonBambaa', 9, BASTON_BAMBAA.length, BASTON_BAMBAA)[izq ? 'izq' : 'der'], bx = mano[0] - (izq ? 6 : 4), by = mano[1] - 14, B = (x) => bx + (izq ? 9 - x : x + 1);
    g.drawImage(b, bx, by);   // el bastón va detrás de la mano
    g.drawImage(im, lx, ly);
    // ojo que brilla
    const fl = Math.floor(T * 7 + p.id.length) % 5;
    g.globalAlpha = 0.35 + 0.2 * Math.sin(T * 5); g.fillStyle = PALETA.vacio2; g.fillRect(X(20) - 1, Y(13) - 1, 3, 3); g.globalAlpha = 1;
    g.fillStyle = fl === 0 ? PALETA.pergamino2 : PALETA.magia; if (pose !== 'q' || (T + (p.x || 0) * 0.013) % 3.8 > 0.13) for (const e of [20, 25]) g.fillRect(X(e), Y(13), 1, 1);
    // cuervo posado en el bastón: pestañea
    if ((T + p.id.length * 0.7) % 4 > 0.15) { g.fillStyle = PALETA.vacio2; g.fillRect(B(2), by + 2, 1, 1); }
    // brebaje que burbujea en la olla
    const ox = 17, oy = 23;   // frasco al cinto
    for (let i = 0; i < 3; i++) { const ph = (T * 0.9 + i * 0.33) % 1, x = X(ox + 2 + i) + Math.round(Math.sin(T * 4 + i) * 0.6), y = Y(oy) - Math.round(ph * 7); g.globalAlpha = 1 - ph; g.fillStyle = ph < 0.3 ? PALETA.bosque2 : PALETA.bosque1; g.fillRect(x, y, 1, 1); }
    // humo morado que sale de la punta del bastón
    for (let i = 0; i < 3; i++) { const ph = (T * 0.5 + i * 0.33) % 1, x = B(3) + Math.round(Math.sin(T * 2 + i * 2) * 2), y = by + 9 - Math.round(ph * 10); g.globalAlpha = 0.7 * (1 - ph); g.fillStyle = i % 2 ? PALETA.vacio2 : PALETA.magia; g.fillRect(x, y, 1 + (ph < 0.5 ? 1 : 0), 1); }
    g.globalAlpha = 1;
    if (p.bb & 2) {   // prisa de la calaca: estela de humo morado detrás de los pies
      const dir = izq ? -1 : 1;
      for (let i = 0; i < 4; i++) { const ph = (T * 4 + i * 0.25) % 1; g.globalAlpha = 0.8 * (1 - ph); this.humoMorado(cx - dir * (8 + ph * 16), cy + 5 - i, 2 - (ph > 0.5 ? 1 : 0), i); }
      g.globalAlpha = 1;
    }
  }
  // Golagore: trozo de roca volcánica (contorno, roca oscura, brillo de piedra y una veta de magma)
  rocaGol(x, y, s = 2, brasa = true) {
    const g = this.g; x = Math.round(x); y = Math.round(y);
    g.fillStyle = PALETA.tinta; g.fillRect(x - s - 1, y - s, 2 * s + 2, 2 * s); g.fillRect(x - s, y - s - 1, 2 * s, 2 * s + 2);
    g.fillStyle = PALETA.noche; g.fillRect(x - s, y - s, 2 * s, 2 * s);
    g.fillStyle = PALETA.piedra0; g.fillRect(x - s, y - s, Math.max(1, s), 1);
    if (brasa) { g.fillStyle = PALETA.antorcha; g.fillRect(x + s - 1, y + s - 1, 1, 1); }
  }
  // Golagore (Seba 13-11): «la sensación de pesadez es todo» — paso lento con hundimiento y polvo en cada pisada, hacha doble que cuelga
  // casi hasta el suelo, núcleo del pecho que late y brasas que suben de los hombros. Cada habilidad cambia la pose del hacha.
  dibujaGolagore(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, carga = p.gb & 1, salta = p.gb & 2, nucleo = p.gb & 4, dir = izq ? -1 : 1;
    let fr = 0, bob = 0;
    if (moviendo && !salta) {
      const ph = T * (carga ? 7.5 : nucleo ? 2.6 : 4.2), idx = Math.floor(ph) % 4, k = ph % 1;
      fr = [1, 0, 2, 0][idx];
      if (fr === 0) {   // pisada: el cuerpo se hunde un píxel y levanta polvo bajo el pie que cae
        if (k < 0.7) {   // Seba (13-11): sin rebote del cuerpo (mareaba); solo el polvo de la pisada
          const fx = cx + dir * (idx === 1 ? 6 : -7), fy = cy + 7, e = k / 0.7;
          g.globalAlpha = 0.75 * (1 - e);
          for (let i = 0; i < 5; i++) { const d = 3 + e * 7, b = Math.PI + i * Math.PI / 4; this.bolaPixel(Math.round(fx + Math.cos(b) * d), Math.round(fy + Math.sin(b) * d * 0.35), i % 2 ? 2 : 1, i % 2 ? PALETA.piedra1 : PALETA.piedra2); }
          g.globalAlpha = 1;
        }
      }
    }
    // Hachazo volcánico (salto): sube y baja en arco pesado, con su sombra en el suelo
    const ks = salta ? Math.min(1, p.gh / 100) : 0, alto = salta ? Math.round(Math.sin(Math.PI * Math.min(1, ks * 1.05)) * 26) : 0;
    if (salta) { g.globalAlpha = 0.45; this.discDither(cx, cy + 6, Math.max(4, 10 - Math.round(alto / 5)), PALETA.tinta, 2, 0); g.globalAlpha = 1; }
    // pose del hacha (ángulo mirando a la derecha; se espeja si mira a la izquierda) y cuánto sube la mano
    let a = 0.6, atras = false, alzaY = 0;   // Seba (13-11): el hacha no se mece al caminar   // Seba (13-11): a dos manos, cruzada adelante y abajo
    if (carga) { a = 2.45; atras = true; }
    if (nucleo) a = 1.45;
    if (salta) {
      if (ks < 0.72) { a = -1.62 + Math.sin(T * 30) * 0.03; alzaY = -6; }
      else { const e = (ks - 0.72) / 0.28; a = -1.62 + 2.5 * e * e; alzaY = Math.round(-6 * (1 - e)); }
    }
    if (sw && sw.t > 0 && !carga && !salta && !nucleo) {   // básico de arriba hacia abajo: alza el hacha sobre la cabeza despacio, la sostiene y la deja caer de golpe
      const t = 1 - Math.max(0, sw.t) / (sw.T || 0.42);
      if (t < 0.45) { const e = t / 0.45; a = 0.6 + (-1.62 - 0.6) * (1 - (1 - e) * (1 - e)); alzaY = Math.round(-6 * e); }
      else if (t < 0.55) { a = -1.62 + Math.sin(T * 40) * 0.02; alzaY = -6; }
      else if (t < 0.75) { const e = (t - 0.55) / 0.2; a = -1.62 + 2.5 * e * e; alzaY = Math.round(-6 * (1 - e)); }
      else { a = 0.88; bob += 1; }   // el golpe lo hunde
    }
    const lx = cx - 17, ly = cy + 8 - 32 - sube + bob - alto;
    const aa = izq ? Math.PI - a : a;
    const hx = lx + (izq ? 33 - 25 : 25), hy = ly - bob + 18 + alzaY;   // el hacha no sigue el hundimiento del cuerpo
    const hacha = armaRotada('hachaGolagore', idxAng(aa));
    const dibHacha = () => {
      g.drawImage(hacha, hx - (hacha.width >> 1), hy - (hacha.height >> 1));
      if (p.gb & 16) { const ca = Math.cos(aa), sa = Math.sin(aa); this.llama(Math.round(hx + ca * 21), Math.round(hy + sa * 21) - 3, 0.8, 'magma', 3.1); this.llama(Math.round(hx + ca * 17), Math.round(hy + sa * 17) - 2, 0.6, 'rojo', 1.3); }   // Coraza de magma: la siguiente habilidad quema — el hacha arde
    };
    // Seba (13-11): hacha a dos manos — antebrazos de roca desde los codos hasta dos puños sobre el mango (siguen al hacha en todas las poses)
    const brazos = (fase) => {   // fase 0: brazo de atrás (detrás del cuerpo); fase 1: su puño y el brazo de adelante con su puño
      const ca = Math.cos(aa), sa = Math.sin(aa), h1 = { x: Math.round(hx + ca * 3), y: Math.round(hy + sa * 3) }, h2 = { x: Math.round(hx + ca * 9), y: Math.round(hy + sa * 9) };
      const eB = { x: lx + (izq ? 33 - 5 : 5), y: ly + 16 }, eF = { x: lx + (izq ? 33 - 27 : 27), y: ly + 16 };
      const brazo = (e, h) => {
        this.linea(e.x, e.y, h.x, h.y, PALETA.tinta, 0, 0, 7); this.linea(e.x, e.y, h.x, h.y, PALETA.noche, 0, 0, 5);
        this.linea(e.x, e.y - 2, h.x, h.y - 2, PALETA.piedra0, 0, 0, 1);
        const mx = Math.round((e.x + h.x) / 2), my = Math.round((e.y + h.y) / 2); g.fillStyle = PALETA.carmesi1; g.fillRect(mx - 1, my, 3, 1); g.fillStyle = PALETA.antorcha; g.fillRect(mx, my, 1, 1);
      };
      const puno = (h) => {
        this.bolaPixel(h.x, h.y, 4, PALETA.tinta); this.bolaPixel(h.x, h.y, 3, PALETA.noche);
        g.fillStyle = PALETA.piedra1; g.fillRect(h.x - 2, h.y - 2, 3, 1); g.fillStyle = PALETA.piedra0; g.fillRect(h.x - 2, h.y - 1, 1, 2);
        g.fillStyle = PALETA.carmesi1; g.fillRect(h.x - 1, h.y + 1, 3, 1); g.fillStyle = PALETA.antorcha; g.fillRect(h.x + 1, h.y + 1, 1, 1);
      };
      if (fase === 0) brazo(eB, h1); else { puno(h1); brazo(eF, h2); puno(h2); }
    };
    if (carga) {   // Embestida: aura de fuego detrás del cuerpo (va antes del cuerpo)
      g.globalAlpha = 0.35; this.discDither(cx + dir * 6, ly + 16, 16, PALETA.antorcha, 2, Math.floor(T * 10)); g.globalAlpha = 1;
      for (let i = 0; i < 9; i++) { const ph = (T * 5 + i * 0.11) % 1, y = ly + 4 + i * 3, x = cx - dir * (10 + Math.round(ph * 20)); g.globalAlpha = 1 - ph; g.fillStyle = i % 3 === 0 ? PALETA.oro2 : i % 2 ? PALETA.antorcha : PALETA.carmesi1; g.fillRect(Math.min(x, x + dir * 7), y, 7, 1); }
      g.globalAlpha = 1;
    }
    if (atras) dibHacha();
    brazos(0);
    this.cuerpoT4(p, 'golagore', () => golagoreGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    // núcleo del pecho que late
    { const k = (Math.sin(T * 3.2) + 1) / 2, x = lx + (izq ? 33 - 16 : 16), y = ly + 13; g.globalAlpha = 0.35 + 0.45 * k; this.bolaPixel(x, y, 1 + Math.round(k), PALETA.pergamino2); g.globalAlpha = 1; }
    // brasas que suben de las hombreras
    for (let i = 0; i < 4; i++) { const ph = (T * 0.8 + i * 0.27) % 1, sx0 = i % 2 ? 7 : 26, x = lx + (izq ? 33 - sx0 : sx0) + Math.round(Math.sin(T * 3 + i) * 1.5), y = ly + 5 - Math.round(ph * 12); g.globalAlpha = 1 - ph; g.fillStyle = ph < 0.4 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(x, y, 1, 1); }
    g.globalAlpha = 1;
    if (!atras) dibHacha();
    brazos(1);
    if (carga) {   // Embestida (Seba 13-11: mucho más fuego): llamas por todo el lado del cuerpo que va adelante, del hombro a los pies
      const fx0 = lx + (izq ? 2 : 31);
      for (let i = 0; i < 7; i++) this.llama(fx0 + Math.round(Math.sin(T * 9 + i) * 1.5) - dir * (i % 2) * 3, ly + 6 + i * 4, 0.75 + (i % 3) * 0.2, i % 2 ? 'magma' : 'rojo', i * 1.7 + T);
      this.llamasAzules(lx + (izq ? 33 - 26 : 26), ly + 7, 4, 12, 'magma');
      for (let i = 0; i < 6; i++) { const ph = (T * 3 + i * 0.19) % 1, x = fx0 + dir * Math.round(2 + ph * 6), y = ly + 8 + ((i * 5) % 22) - Math.round(ph * 8); g.globalAlpha = 1 - ph; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(x, y, 1, 1); }
      g.globalAlpha = 1;
    }
    if (nucleo) {   // Núcleo de magma: coraza de rocas que giran despacio, aura que late, daño guardado y lo que queda de canal
      const k = Math.floor(T * 8) % 2;
      this.ring(cx, cy - 12, 20 + k, PALETA.carmesi1, 0.5, 1); this.ring(cx, cy - 12, 17, PALETA.antorcha, 0.35, 1);
      for (let i = 0; i < 6; i++) { const b = T * 1.2 + i * TAU / 6; this.rocaGol(cx + Math.cos(b) * 19, cy - 12 + Math.sin(b) * 13, 2); }
      this.arc(cx, cy + 6, 15, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, p.gu / 40), PALETA.tinta, 3);
      this.arc(cx, cy + 6, 15, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, p.gu / 40), PALETA.oro2, 1);
      if (p.gr > 0) { const t2 = texto('+' + p.gr, k ? PALETA.oro2 : PALETA.antorcha); g.drawImage(t2, cx - (t2.width >> 1), cy + 12); }   // daño guardado (bajo los pies)
    }
    if (p.gb & 8) for (let i = 0; i < 4; i++) { const b = -T * 2 + i * TAU / 4; this.rocaGol(cx + Math.cos(b) * 15, cy - 8 + Math.sin(b) * 6, 1); }   // Coraza de magma: rocas que giran (escudo)
  }
  llamasAzules(cx, cy, n, ancho, color = 'azul') {
    for (let i = 0; i < n; i++) {
      const x = n > 1 ? Math.round(cx - ancho / 2 + ancho * i / (n - 1)) : cx;
      this.llama(x, cy, 0.55 + 0.15 * ((i + 1) % 2), color, i * 2.3 + cx * 0.1);
    }
  }

  // Marca de Lire: diana verde que late
  marcaLire(cx, y0) {
    const g = this.g, y = Math.round(y0 + 4 + Math.sin(this.time * 4) * 1), on = Math.floor(this.time * 5) % 2;
    this.bolaPixel(cx, y, 6, PALETA.tinta);
    this.bolaPixel(cx, y, 5, on ? PALETA.bosque2 : PALETA.bosque1);
    this.bolaPixel(cx, y, 3, PALETA.pergamino2);
    this.bolaPixel(cx, y, 2, PALETA.bosque1);
    g.fillStyle = PALETA.pergamino2; g.fillRect(cx, y, 1, 1);
  }

  // Calavera negra de la Maldición (Karilthal): sube y baja, ojos morados
  calaveraMaldita(cx, cy) {
    const g = this.g, y0 = Math.round(cy + Math.sin(this.time * 4) * 1.5);
    const F = ['..OOOOOOO..', '.OnnnnnnnO.', 'OnnnnnnnnnO', 'OnMMnnnMMnO', 'OnMMnnnMMnO', 'OnnnnOnnnnO', '.OnnnnnnnO.', '..OnOnOnO..', '...OOOOO...'];
    const col = { O: PALETA.piedra3, n: PALETA.tinta, M: Math.floor(this.time * 6) % 2 ? PALETA.magia : PALETA.carmesi2 };
    const x0 = cx - 5;
    for (let y = 0; y < F.length; y++) for (let x = 0; x < F[y].length; x++) { const c = col[F[y][x]]; if (c) { g.fillStyle = c; g.fillRect(x0 + x, y0 + y, 1, 1); } }
  }

  // Nube viva (Rasho y su Tormenta): bolas grises que laten. atras = mitad de atrás (se dibuja antes del cuerpo)
  nubeViva(cx, cy, k, atras) {
    const g = this.g, T = this.time;
    const bolas = [[-9, 1, 4], [-5, -1, 5], [0, -2, 5], [5, -1, 5], [9, 1, 4], [-3, 2, 4], [3, 2, 4]];
    bolas.forEach(([ox, oy, r], i) => {
      const delante = oy >= 1;
      if (atras === delante) return;
      const rr = Math.max(2, Math.round((r + Math.sin(T * 4 + i * 1.7) * 1) * k));
      const x = Math.round(cx + ox * k + Math.sin(T * 1.3 + i) * k), y = Math.round(cy + oy * k);
      this.bolaPixel(x, y, rr + 1, PALETA.tinta);
      this.bolaPixel(x, y, rr, PALETA.piedra1);
      this.bolaPixel(x - Math.round(rr / 3), y - Math.round(rr / 3), Math.max(1, rr - 2), PALETA.piedra2);
    });
    if (!atras) {
      // destello eléctrico dentro de la nube cada tanto
      const f = Math.floor(T * 3 + cx) % 5;
      if (f === 0) { g.fillStyle = PALETA.oro2; const x = Math.round(cx - 3 * k), y = Math.round(cy); g.fillRect(x, y, 2, 1); g.fillRect(x + 1, y + 1, 2, 1); g.fillRect(x + 2, y + 2, 2, 1); }
    }
  }
  bolaPixel(cx, cy, r, col) {
    r = Math.round(r);
    if (r >= 2) {   // Seba (03-12, lag en 3v3): las bolas grandes se guardan como imagen y se pegan de una vez (antes eran 2r+1 rectángulos por cuadro)
      const lado = r * 2 + 1;
      this.formaEn(`b${r}|${col}`, lado, lado, (cg) => { cg.fillStyle = col; for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); cg.fillRect(r - w, r + dy, w * 2 + 1, 1); } }, Math.round(cx) - r, Math.round(cy) - r);
      return;
    }
    const g = this.g; g.fillStyle = col;
    for (let dy = -r; dy <= r; dy++) { const w = Math.round(Math.sqrt(r * r - dy * dy)); g.fillRect(cx - w, cy + dy, w * 2 + 1, 1); }
  }

  // Tormenta eléctrica: nube grande en el aire con su sombra-aviso en el suelo
  drawNubeTormenta(u) {
    const g = this.g, cx = this.gx(u.x), cy = this.gy(u.y);
    const R = Math.round(HABILIDADES.tormenta.ancho / 2 * ESC);
    // zona de descarga en el suelo (aviso claro)
    this.discDither(cx, cy, R, PALETA.acero0, 3, Math.floor(this.time * 10));
    this.ring(cx, cy, R, PALETA.acero2, 1, 1);
    // la nube, en lo alto
    const alto = cy - 50;   // Seba (28-10): la tormenta es el doble de grande
    this.nubeViva(cx, alto, 4.4, true);
    this.nubeViva(cx, alto, 4.4, false);
    // gotitas de lluvia
    const t = Math.floor(this.time * 20);
    for (let i = 0; i < 12; i++) {
      const x = cx - 30 + Math.floor(hash(i, 3, 1) * 60), y = alto + 14 + ((t * 3 + i * 7) % 34);
      g.fillStyle = PALETA.acero2; g.fillRect(x, y, 1, 2);
    }
  }

  drawBola(p, meta, isMe, cx, cy) {
    const g = this.g;
    const s = bolaSur(Math.floor(this.time * 18) % 4);   // gira muy rápido
    g.drawImage(s, cx - (s.width >> 1), cy - s.height + 8);
    const col = COLOR_JUGADOR[meta.colorIdx % 4];
    g.fillStyle = CHAR[col.X]; g.fillRect(cx - 3, cy + 8, 7, 1);
    const bw = 18, by = cy - s.height + 2;
    g.fillStyle = PALETA.tinta; g.fillRect(cx - bw / 2 - 1, by - 1, bw + 2, 4);
    // Seba (28-10): aliado (o tú) en verde, enemigo en rojo
    const aliado = isMe || (this.equipos && this.equipos[p.id] && this.equipos[p.id] === this.equipos[this.myId]);
    g.fillStyle = PALETA.carmesi0; g.fillRect(cx - bw / 2, by, bw, 2);
    g.fillStyle = aliado ? PALETA.bosque2 : PALETA.carmesi2; g.fillRect(cx - bw / 2, by, Math.round(bw * Math.max(0, Math.min(1, p.hp / p.mh))), 2);
    const nombre = texto(meta.name, isMe ? PALETA.oro2 : PALETA.pergamino2);
    g.drawImage(nombre, cx - (nombre.width >> 1), by - 9);
  }

  drawMuro(u) {
    const g = this.g;
    const L = UNIDADES.muro.largo / 2, ca = Math.cos(u.f), sa = Math.sin(u.f);
    const bloque = otro('bloqueHielo');
    const n = 10;
    for (let i = 0; i < n; i++) {
      const t = -L + (2 * L) * (i / (n - 1));
      const x = this.gx(u.x + ca * t), y = this.gy(u.y + sa * t);
      g.drawImage(bloque, x - 3, y - 7);
      g.drawImage(bloque, x - 3, y - 12);
    }
    if (u.mh > 0) {
      const cx = this.gx(u.x), cy = this.gy(u.y), bw = 14;
      g.fillStyle = PALETA.tinta; g.fillRect(cx - bw / 2 - 1, cy - 18, bw + 2, 3);
      g.fillStyle = PALETA.acero0; g.fillRect(cx - bw / 2, cy - 17, bw, 1);
      g.fillStyle = this.esAliado(u.owner) ? PALETA.bosque2 : PALETA.carmesi2; g.fillRect(cx - bw / 2, cy - 17, Math.round(bw * Math.max(0, u.hp / u.mh)), 1);
    }
  }

  // Cámara de piedra de The Cucko: suelo de losas y muro con abertura al norte
  drawCamara() {
    const C = CONFIG.CUCKO, g = this.g;
    const cx = this.gx(C.x), cy = this.gy(C.y), r = Math.round(C.camara * ESC);
    if (cx < -r - 20 || cy < -r - 20 || cx > this.W + r + 20 || cy > this.H + r + 20) return;
    this.discDither(cx, cy, r, PALETA.piedra0, 2, 0);
    this.discDither(cx, cy, Math.round(r * 0.55), PALETA.madera0, 3, 1);   // nido de ramas al fondo
    const ab = C.abertura * Math.PI / 180, n = Math.ceil(TAU * r / 4);
    const bloques = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      if (angDiff(a, -Math.PI / 2) <= ab) continue;
      bloques.push([Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.92), a]);
    }
    bloques.sort((p, q) => p[1] - q[1]);
    for (const [x, y, a] of bloques) {
      const alto = 7;
      g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - alto - 1, 6, alto + 2);
      g.fillStyle = PALETA.piedra1; g.fillRect(x - 2, y - alto, 4, alto);
      g.fillStyle = PALETA.piedra2; g.fillRect(x - 2, y - alto, 4, 2);
      if ((Math.round(a * 10)) % 3 === 0) { g.fillStyle = PALETA.piedra0; g.fillRect(x - 2, y - 3, 4, 1); }
    }
    // Pilares a cada lado de la entrada
    for (const s of [-1, 1]) {
      const a = -Math.PI / 2 + s * ab, x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r * 0.92);
      g.fillStyle = PALETA.tinta; g.fillRect(x - 4, y - 15, 8, 16);
      g.fillStyle = PALETA.piedra2; g.fillRect(x - 3, y - 14, 6, 14);
      g.fillStyle = PALETA.piedra3; g.fillRect(x - 3, y - 14, 6, 2);
    }
  }

  drawCucko(u) {
    const g = this.g;
    const izq = Math.cos(u.f) < -0.05;
    const prev = this.prevPos.get('u' + u.id);
    const moviendo = prev && Math.hypot(prev.x - u.x, prev.y - u.y) > 0.3;
    this.prevPos.set('u' + u.id, { x: u.x, y: u.y });
    const frame = moviendo ? Math.floor(this.time * 6) % 2 : 0;
    const s = otro('cucko', frame, izq);
    const k = 2, cx = this.gx(u.x), cy = this.gy(u.y);
    const pica = u.flags & 512;
    const sw = s.width * k, sh = s.height * k;
    g.drawImage(s, cx - (sw >> 1) + (pica ? (izq ? -2 : 2) : 0), cy + 8 - sh, sw, sh);
    if (pica) { const t = texto('!', Math.floor(this.time * 10) % 2 ? PALETA.carmesi2 : PALETA.oro2); g.drawImage(t, cx - 1, cy - sh - 2); }
    if (u.flags & 256) { const t = Math.floor(this.time * 6) % 4; this.px(cx - 2 + t, cy - sh, PALETA.carmesi2); }
    // Vida con número (como los jefes)
    const bw = 34, by = cy + 8 - sh - 10;
    g.fillStyle = PALETA.tinta; g.fillRect(cx - bw / 2 - 1, by - 1, bw + 2, 9);
    g.fillStyle = PALETA.carmesi0; g.fillRect(cx - bw / 2, by, bw, 7);
    g.fillStyle = PALETA.oro1; g.fillRect(cx - bw / 2, by, Math.round(bw * Math.max(0, u.hp / u.mh)), 7);
    const num = texto(String(Math.ceil(Math.max(0, u.hp))), PALETA.pergamino2);
    g.drawImage(num, cx - (num.width >> 1), by);
    const nom = texto('THE CUCKO', PALETA.oro2);
    g.drawImage(nom, cx - (nom.width >> 1), by - 9);
  }

  // Círculos de cada lado (1v1 / 2v2): el rival los captura, el dueño del lado los recupera
  drawObjetivos(zo) {
    const O = CONFIG.OBJETIVOS;
    const t = Math.floor(this.time * 8);
    zo.o.forEach(([x, y, colDueno, colCaptura, prog, disputado, dueno, lado], i) => {
      const cx = this.gx(x), cy = this.gy(y), r = Math.round(O.r * ESC);
      const cd = colDueno >= 0 && COLOR_JUGADOR[colDueno] ? COLOR_JUGADOR[colDueno] : null;
      const cerrado = zo.ab > 0;
      // Suelo: piedra, teñida con el color de quien lo capturó. Borde exterior neutral (V5.1: ningún círculo es de un equipo)
      this.discDither(cx, cy, r, cd ? CHAR[cd.x] : PALETA.piedra0, 3, cerrado ? 0 : t);
      this.ring(cx, cy, r + 3, PALETA.oro1, 0.7, 1);
      this.ring(cx, cy, r, cerrado ? PALETA.piedra1 : cd ? CHAR[cd.z] : PALETA.pergamino2, 1, 1);
      this.ring(cx, cy, r - 3, cerrado ? PALETA.piedra0 : cd ? CHAR[cd.X] : PALETA.piedra2, 0.6, 1);
      // Estandarte en el centro
      const asta = cy + 4;
      this.g.fillStyle = PALETA.madera1; this.g.fillRect(cx, asta - 16, 1, 16);
      this.g.fillStyle = cd ? CHAR[cd.X] : PALETA.pergamino1; this.g.fillRect(cx + 1, asta - 16, 7, 5);
      this.g.fillStyle = cd ? CHAR[cd.z] : PALETA.pergamino2; this.g.fillRect(cx + 1, asta - 16, 7, 1);
      // Progreso de captura en el color de quien lo toma
      if (!cerrado && prog > 0) {
        const cc = colCaptura >= 0 && COLOR_JUGADOR[colCaptura] ? CHAR[COLOR_JUGADOR[colCaptura].z] : PALETA.oro2;
        const a0 = -Math.PI / 2;
        this.arc(cx, cy, r + 2, a0, a0 + TAU * prog, PALETA.tinta, 3);
        this.arc(cx, cy, r + 2, a0, a0 + TAU * prog, cc, 2);
      }
      if (disputado && t % 2) this.ring(cx, cy, r + 1, PALETA.pergamino2, 1, 1);
      const rot = cerrado ? String(zo.ab) : lado === 'N' ? (MAPA_ACTUAL === 'volcan' ? 'NOROESTE' : 'NORTE') : (MAPA_ACTUAL === 'volcan' ? 'SURESTE' : 'SUR');
      const s = texto(rot, cerrado ? PALETA.piedra3 : PALETA.pergamino2);
      this.g.drawImage(s, cx - (s.width >> 1), cy + 7);
    });
  }

  // Flechas en el borde de la pantalla hacia los objetivos que no se ven
  drawFlechasObjetivos(zo) {
    const g = this.g, m = 10;
    for (const [i, [x, y, colDueno, , , , , lado]] of zo.o.entries()) {
      const px = this.gx(x), py = this.gy(y);
      if (px > m && py > m && px < this.W - m && py < this.H - m) continue;
      const cx = this.W / 2, cy = this.H / 2, dx = px - cx, dy = py - cy;
      const k = Math.min((this.W / 2 - m) / Math.abs(dx || 1), (this.H / 2 - m) / Math.abs(dy || 1));
      const ex = Math.round(cx + dx * k), ey = Math.round(cy + dy * k);
      const cd = colDueno >= 0 && COLOR_JUGADOR[colDueno] ? CHAR[COLOR_JUGADOR[colDueno].z] : PALETA.pergamino2;
      const a = Math.atan2(dy, dx);
      g.fillStyle = PALETA.tinta; g.fillRect(ex - 4, ey - 4, 9, 9);
      g.fillStyle = cd; g.fillRect(ex - 3, ey - 3, 7, 7);
      const letra = texto(lado === 'A' ? 'A' : 'R', PALETA.tinta);
      g.drawImage(letra, ex - (letra.width >> 1) + 1, ey - (letra.height >> 1) + 1);
    }
  }

  drawCaido(p, meta, isMe) {
    if (!meta) return;
    const g = this.g, cx = this.gx(p.x), cy = this.gy(p.y);
    // lápida de madera con el color del jugador
    const col = COLOR_JUGADOR[meta.colorIdx] || COLOR_JUGADOR[0];
    const tumba = spriteSimple(['..WW..', '..WW..', 'WWWWWW', '..WW..', '..WW..', '.XXXX.', 'wwwwww'], { X: col.X });
    g.drawImage(tumba, cx - 4, cy - 6);
    const n = texto(meta.name, isMe ? PALETA.oro2 : PALETA.piedra3);
    g.drawImage(n, cx - (n.width >> 1), cy - 18);
    // progreso para revivir (p.cd[4] trae 0..1)
    const prog = p.cd[4] || 0;
    const bw = 18, by = cy - 10;
    g.fillStyle = PALETA.tinta; g.fillRect(cx - bw / 2 - 1, by - 1, bw + 2, 3);
    g.fillStyle = PALETA.noche; g.fillRect(cx - bw / 2, by, bw, 1);
    g.fillStyle = PALETA.bosque2; g.fillRect(cx - bw / 2, by, Math.round(bw * prog), 1);
    if (Math.floor(this.time * 3) % 2) { const t = texto('AYUDA', PALETA.carmesi2); g.drawImage(t, cx - (t.width >> 1), cy - 27); }
  }

  drawEnemigo(u) {
    const g = this.g;
    const izq = Math.cos(u.f) < -0.05;
    const prev = this.prevPos.get('u' + u.id);
    const moviendo = prev && Math.hypot(prev.x - u.x, prev.y - u.y) > 0.4;
    this.prevPos.set('u' + u.id, { x: u.x, y: u.y });
    const frame = moviendo ? Math.floor(this.time * 9 + u.id) % 2 : 0;
    const look = { clase: u.tipo, ropa: u.elite ? 1 : 0, arbol: null, botas: false, color: 4 };
    const spr = personaje(look, frame)[izq ? 'izq' : 'der'];
    const E = (typeof ENEMIGOS !== 'undefined' && ENEMIGOS[u.tipo]) || {};
    const k = E.jefe ? 2 : 1;
    const cx = this.gx(u.x), cy = this.gy(u.y);
    const sw = spr.width * k, sh = spr.height * k;
    const sx = cx - (sw >> 1), sy = cy + 6 - sh;
    if (u.elite || E.jefe) { this.ring(cx, cy + 6, 9 * k, PALETA.oro2, 0.8); }
    const arma = E.arma ? armaRotada(E.arma, idxAng(u.f)) : null;
    const hx = sx + (izq ? sw - (MANO.x + 1) * k : (MANO.x + 1) * k), hy = sy + (MANO.y + 1) * k;
    const detras = Math.sin(u.f) < -0.4;
    if (arma && detras) g.drawImage(arma, hx - 14 * k, hy - 14 * k, arma.width * k, arma.height * k);
    g.drawImage(spr, sx, sy, sw, sh);
    if (arma && !detras) g.drawImage(arma, hx - 14 * k, hy - 14 * k, arma.width * k, arma.height * k);
    // preparando golpe fuerte
    if (u.flags & 512) { const t = texto('!', Math.floor(this.time * 10) % 2 ? PALETA.carmesi2 : PALETA.oro2); g.drawImage(t, cx - 1, sy - 10); }
    if (u.flags & 256) { const t = Math.floor(this.time * 6) % 4; this.px(cx - 2 + t, sy - 2, PALETA.carmesi2); }
    if (u.flags & 16) this.px(cx + (Math.floor(this.time * 10) % 5) - 2, sy + 4, PALETA.antorcha);
    // vida (el jefe la muestra arriba en la pantalla)
    if (!E.jefe) {
      const bw = u.elite ? 18 : 12, by = sy - 3;
      g.fillStyle = PALETA.tinta; g.fillRect(cx - bw / 2 - 1, by - 1, bw + 2, 3);
      g.fillStyle = PALETA.carmesi0; g.fillRect(cx - bw / 2, by, bw, 1);
      g.fillStyle = u.elite ? PALETA.oro2 : PALETA.carmesi2; g.fillRect(cx - bw / 2, by, Math.round(bw * Math.max(0, u.hp / u.mh)), 1);
    }
  }

  drawUnit(u, metaById) {
    if (u.kind === 'carroMina') { this.drawCarroMina(u); return; }
    if ((u.kind === 'butlerHenrik' || u.kind === 'dronHenrik') && this.dibujaUnidadHenrik(u)) return;
    if (u.kind === 'yetiAnya' && this.dibujaUnidadAnya(u)) return;   // Anya: Mini Yeti   // Henrik: Butler y el dron
    if (u.kind === 'muro') { this.drawMuro(u); return; }
    if (u.kind === 'muroRoca') { this.drawMuroRoca(u); return; }
    if (u.kind === 'enemigo') { this.drawEnemigo(u); return; }
    if (u.kind === 'jefeVolcan') { this.drawJefeVolcan(u); return; }
    if (u.kind === 'cajaAsedio') { this.drawCajaAsedio(u); return; }   // Seba (17-12): Asedio
    if (AS_TROPA[u.kind]) { this.drawTropaAsedio(u); return; }
    if (u.kind === 'parteParts' || u.kind === 'nucleoParts') { this.drawParteParts(u); return; }   // Parts: Rearmado   // Seba (19-12): bandidos del Asedio   // Seba (13-11)
    if (u.kind === 'cucko') { this.drawCucko(u); return; }
    if (u.kind === 'nubeTormenta') { this.drawNubeTormenta(u); return; }
    if (u.kind === 'arenaEstepa') {
      // Arena de la estepa: suelo azul tramado y borde de fuego azul (las ruinas con llamas verdes se dibujan aparte)
      const g = this.g, cx = this.gx(u.x), cy = this.gy(u.y), R = Math.round(HABILIDADES.llamaEstepa.radio * ESC), t = Math.floor(this.time * 6);
      this.discDither(cx, cy, R, PALETA.acero0, 4, t);
      // brasas azules que suben desde el suelo
      for (let i = 0; i < 10; i++) { const a = hash(i, 3, u.id) * TAU, d = R * hash(i, 5, u.id), ph = (this.time * 0.7 + hash(i, 7, u.id)) % 1;
        const x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d * 0.9 - ph * 14);
        if (ph < 0.85) { g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = ph < 0.4 ? PALETA.pergamino2 : PALETA.acero2; g.fillRect(x, y, 1, 1); } }
      this.ring(cx, cy, R, PALETA.tinta, 1, 4);
      this.ring(cx, cy, R, PALETA.acero1, 1, 2);
      // muro de fuego azul en el borde (se dibuja de atrás hacia adelante)
      const n = 16, ll = [];
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.2; ll.push([Math.round(cx + Math.cos(a) * R), Math.round(cy + Math.sin(a) * R), i]); }
      ll.sort((p, q) => p[1] - q[1]);
      for (const [x, y, i] of ll) this.llama(x, y + 2, 1.15 + 0.25 * Math.sin(this.time * 3 + i), 'azul', i * 1.7);
      if (u.resta > 0) { const s = texto(String(Math.ceil(u.resta)) + (u.elite > 1 ? '  x' + String(u.elite).replace('.', ',') : ''), u.elite > 1 ? PALETA.oro2 : PALETA.acero2); g.drawImage(s, cx - (s.width >> 1), cy - R - 10); }
      return;
    }
    if (u.kind === 'totemGaia') {
      // Tótem de Gaia: tronco tallado con cara y runas verdes; círculo de hojas en el piso
      const g = this.g, cx = this.gx(u.x), cy = this.gy(u.y), R = Math.round(HABILIDADES.totemGaia.radio * ESC), on = Math.floor(this.time * 4) % 2;
      if (this._piso) {
      this.discDither(cx, cy, R, PALETA.bosque1, 4, Math.floor(this.time * 3));
      this.ring(cx, cy, R, PALETA.tinta, 1, 3); this.ring(cx, cy, R, on ? PALETA.bosque2 : PALETA.oro2, 1, 1);
      for (let i = 0; i < 12; i++) { const a = this.time * 0.8 + i * (TAU / 12), x = Math.round(cx + Math.cos(a) * R), y = Math.round(cy + Math.sin(a) * R); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 1, 4, 3); g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.bosque1; g.fillRect(x - 1, y, 2, 1); }
      for (let i = 0; i < 5; i++) { const ph = (this.time * 0.9 + i * 0.2) % 1, x = Math.round(cx + (hash(i, 4, u.id) - 0.5) * R * 1.4), y = Math.round(cy + (hash(i, 6, u.id) - 0.5) * R - ph * 12); g.fillStyle = ph < 0.5 ? PALETA.oro2 : PALETA.bosque2; g.fillRect(x, y, 1, 1); }
      return; }
      // tronco
      // tronco chico (Seba 30-10)
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 4, cy - 15, 9, 17);
      g.fillStyle = PALETA.madera1; g.fillRect(cx - 3, cy - 14, 7, 15);
      g.fillStyle = PALETA.madera2; g.fillRect(cx - 3, cy - 14, 1, 15);
      g.fillStyle = PALETA.madera0; g.fillRect(cx + 3, cy - 14, 1, 15);
      g.fillStyle = PALETA.bosque1; g.fillRect(cx - 4, cy - 17, 9, 2); g.fillStyle = PALETA.bosque2; g.fillRect(cx - 2, cy - 18, 2, 1); g.fillRect(cx + 2, cy - 19, 1, 2);
      // cara tallada con ojos verdes y una runa
      g.fillStyle = PALETA.madera0; g.fillRect(cx - 2, cy - 11, 2, 2); g.fillRect(cx + 1, cy - 11, 2, 2); g.fillRect(cx - 1, cy - 7, 3, 1);
      g.fillStyle = on ? PALETA.bosque2 : PALETA.pergamino2; g.fillRect(cx - 1, cy - 11, 1, 1); g.fillRect(cx + 1, cy - 11, 1, 1);
      g.fillStyle = PALETA.bosque2; g.fillRect(cx, cy - 4, 1, 3); g.fillRect(cx - 1, cy - 3, 3, 1);
      return;
    }
    if (u.kind === 'almaErrante') {
      // Alma errante (Seba 30-10): fantasma de manto negro con cara de calavera negra, ojos verdes y estela de niebla
      const g = this.g, cx = this.gx(u.x), cy = this.gy(u.y) - 8 + Math.round(Math.sin(this.time * 6 + u.id) * 2);
      const ca = Math.cos(u.f), sa = Math.sin(u.f);
      for (let i = 1; i <= 6; i++) {
        const x = Math.round(cx - ca * i * 4 + Math.sin(this.time * 9 + i) * 1.5), y = Math.round(cy + 3 - sa * i * 4);
        g.globalAlpha = 1 - i / 7; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i < 3 ? PALETA.piedra1 : PALETA.noche; g.fillRect(x, y, 1, 1);
      }
      g.globalAlpha = 1;
      const s = otro('almaErrante', Math.floor(this.time * 6) % 2, ca < 0);
      g.drawImage(s, cx - s.width, cy - s.height, s.width * 2, s.height * 2);
      return;
    }
    if (u.kind === 'lanza') {
      // Lanza errante de Kazaro: vuela girada, clavada se ve con el área de curación que late
      const g = this.g, cx = this.gx(u.x), cy = this.gy(u.y);
      if (u.tipo === 'clavada') {
        const R = Math.round(HABILIDADES.lanzaErrante.radioCura * ESC), on = Math.floor(this.time * 6) % 2;
        this.ring(cx, cy, R, PALETA.tinta, 0.8, 3);
        this.ring(cx, cy, R, on ? PALETA.acero2 : PALETA.acero1, 0.8, 1);
        const s = armaRotada('lanzaKazaro', idxAng(-Math.PI / 2 + 0.3));
        g.drawImage(s, cx - 14, cy - 22);
        g.fillStyle = PALETA.tinta; g.fillRect(cx - 3, cy - 1, 7, 3); g.fillStyle = PALETA.madera0; g.fillRect(cx - 2, cy, 5, 1);
      } else {
        const s = armaRotada('lanzaKazaro', idxAng(u.f + (u.tipo === 'vuelve' ? Math.PI : 0)));
        g.drawImage(s, cx - 14, cy - 18);
        const ca = Math.cos(u.f), sa = Math.sin(u.f);
        for (let i = 1; i <= 4; i++) { const x = Math.round(cx - ca * (6 + i * 4)), y = Math.round(cy - 4 - sa * (6 + i * 4)); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = PALETA.acero2; g.fillRect(x, y, 1, 1); }
      }
      this.llamasAzules(cx, cy - 4, u.tipo === 'clavada' ? 4 : 3, u.tipo === 'clavada' ? 8 : 12);   // Seba (29-10): la lanza arde en azul
      return;
    }
    if (u.kind === 'tela') { this.telaAracnidaDibujo(u); return; }   // Aracnida (rework 12-12): telaraña guardada como imagen
    if (u.kind === 'tela_vieja') {
      // Tela de araña en el suelo: anillos y radios blancos
      const g = this.g, cx = this.gx(u.x), cy = this.gy(u.y), R = Math.round(HABILIDADES.tejer.radio * ESC);
      for (const k of [1, 0.66, 0.33]) this.ring(cx, cy, Math.round(R * k), PALETA.pergamino1, 0.9, 1);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.2; this.linea(cx, cy, Math.round(cx + Math.cos(a) * R), Math.round(cy + Math.sin(a) * R), PALETA.pergamino1); }
      g.fillStyle = PALETA.magia; g.fillRect(cx - 1, cy - 1, 3, 3);
      return;
    }
    if (u.kind === 'clonAzka') {   // Azka: Sombras de sakura — silueta rosada translúcida (Seba r2: que no se confunda con Azka)
      const g = this.g, cx = this.gx(u.x), cy = this.gy(u.y), izq = Math.cos(u.f) < -0.05, T = this.time;
      g.globalAlpha = 0.3 + 0.1 * Math.sin(T * 8 + u.id); this.discDither(cx, cy - 9, 12, PALETA.magenta2, 2, Math.floor(T * 10) + u.id); g.globalAlpha = 1;
      this.rosaAzka(0.8, () => this.dibujaAzka({ id: u.id, az: 0 }, cx, cy + Math.round(Math.sin(T * 4 + u.id)), izq, true, this.swing.get(u.id), 0, true), cx, cy);
      for (let i = 0; i < 2; i++) if (Math.floor(T * 6 + u.id + i * 3) % 4 === 0) { g.fillStyle = PALETA.magenta2; g.fillRect(cx - 7 + ((u.id * 7 + i * 5) % 14), cy - 20 + i * 8, 1, 1); }
      return;
    }
    if (u.kind === 'clonPippin') {   // Pippin: Doble de oro — igual a Pippin, se va volviendo estatua de oro de abajo hacia arriba
      const cx = this.gx(u.x), cy = this.gy(u.y), izq = Math.cos(u.f) < -0.05;
      if (!this.nacePippin) this.nacePippin = new Map();
      if (!this.nacePippin.has(u.id)) this.nacePippin.set(u.id, this.time);
      const k = Math.min(1, (this.time - this.nacePippin.get(u.id)) / (HABILIDADES.clonPippin.dur * 2));   // Seba (27-11 r3): se dora el doble de lento (al desaparecer, a los 5 s, va a medio camino)
      this.oroPippin(Math.min(1, 0.1 + k * 0.9), () => this.dibujaPippin({ id: 'c' + u.id, pp: 0 }, cx, cy, izq, false, null, 0, true), cx, cy);
      return;
    }
    if (u.kind === 'rataIkik') { this.dibujaRataIkik(u); return; }   // Ikik: Mil ratas
    if (u.kind === 'clonSmok') {   // Smok: clon idéntico (los aliados lo ven un poco translúcido), con barra de vida
      const cx = this.gx(u.x), cy = this.gy(u.y), izq = Math.cos(u.f) < -0.05, al = this.esAliadoDe(u.owner);
      this.dibujaSmok({ id: 'c' + u.id, sm: 0 }, cx, cy, izq, false, 0, al ? 0.7 : 1, 0, this.esAguaSmok(u.owner));   // skin Marea: clones de agua
      const g = this.g, bw = 20; g.fillStyle = PALETA.tinta; g.fillRect(cx - bw / 2 - 1, cy - 20, bw + 2, 3);
      g.fillStyle = al ? PALETA.bosque2 : PALETA.carmesi2; g.fillRect(cx - bw / 2, cy - 19, Math.round(bw * Math.max(0, u.hp / u.mh)), 1);
      return;
    }
    if (u.kind === 'clon') {
      // Clon de Takichi: su silueta en morado translúcido
      const izq = Math.cos(u.f) < -0.05;
      const tkB = takNinja, spr = (tkNuevo ? t1('takNinja', 'q0') : tkB ? takichiGrande(0) : t1('takichi', 'q0'))[izq ? 'izq' : 'der'], ejeT = tkNuevo ? 19 : tkB ? 10 : T2.takichi.eje;
      const cx = this.gx(u.x), cy = this.gy(u.y);
      this.g.globalAlpha = 0.55; this.g.drawImage(spr, cx - (izq ? spr.width - ejeT : ejeT), cy + 9 - spr.height); this.g.globalAlpha = 1;
      this.ring(cx, cy + 6, 7, PALETA.magia, 0.8);
      return;
    }
    if (u.kind === 'mina') {
      // El dueño (y sus aliados) ven la mina; los rivales solo un punto rojo que parpadea
      const cx = this.gx(u.x), cy = this.gy(u.y);
      const propia = u.owner === this.myId || (this.equipos && this.equipos[u.owner] && this.equipos[u.owner] === this.equipos[this.myId]);
      if (propia) {
        // Seba (29-10): más visibles para quien las pone, con su número de orden (la 1 es la primera en desaparecer)
        const g = this.g, on = Math.floor(this.time * 3) % 2;
        this.ring(cx, cy, 8, PALETA.tinta, 1, 3);
        this.ring(cx, cy, 8, u.flags & 2048 ? (on ? PALETA.carmesi2 : PALETA.oro2) : PALETA.piedra2, 1, 1);
        const s = otro('minaB');   // Seba (24-11, V10.4): mina nueva con foco que parpadea
        g.drawImage(s, cx - (s.width >> 1), cy - (s.height >> 1));
        if ((u.flags & 2048) && on) { g.fillStyle = PALETA.carmesi2; g.fillRect(cx - 1, cy - 3, 2, 1); g.globalAlpha = 0.35; g.fillRect(cx - 2, cy - 5, 4, 1); g.globalAlpha = 1; }
        const orden = this.unidadesVista ? this.unidadesVista.filter(m => m.kind === 'mina' && m.owner === u.owner && m.id <= u.id).length : 0;
        if (orden) { const n = texto(String(orden), PALETA.pergamino2); g.fillStyle = PALETA.tinta; g.fillRect(cx + 5, cy - 12, n.width + 2, n.height + 1); g.drawImage(n, cx + 6, cy - 12); }
      } else if (u.flags & 262144) {   // Zinro: el halcón la descubrió — se ve entera con un «!»
        const s = otro('minaB'); this.g.drawImage(s, cx - (s.width >> 1), cy - (s.height >> 1)); this.signoAlerta(cx, cy - 12);
      } else if ((u.flags & 2048) && Math.floor(this.time * 3 + u.id) % 2) {
        this.g.fillStyle = PALETA.carmesi2; this.g.fillRect(cx, cy, 1, 1);
      }
      return;
    }
    if (u.kind === 'trampaZinro') {   // Zinro: trampa de cepo — la ven Zinro y sus aliados; los rivales solo si un halcón la descubre
      const cx = this.gx(u.x), cy = this.gy(u.y), propia = this.esAliadoDe(u.owner), rev = u.flags & 262144;
      if (!propia && !rev) return;
      if (u.owner === this._myId) { this.g.globalAlpha = 0.45; this.ring(cx, cy, Math.round(HABILIDADES.trampasZinro.separacion * ESC), PALETA.carmesi1, 0.5, 1); this.g.globalAlpha = 1; }   // Seba (22-11 r3): Zinro ve dónde no puede plantar otra
      this.cepo(cx, cy, !!(u.flags & 2048), propia ? 1 : 0.9);
      if (rev && !propia) this.signoAlerta(cx, cy - 12);
      return;
    }
    if (u.kind === 'circuloVida') {
      // Seba (28-10): más notorio — relleno más denso, borde grueso con contorno, onda que late y cruz verde al centro
      const g = this.g, cx = this.gx(u.x), cy = this.gy(u.y), r = Math.round(108 * ESC);
      const t = Math.floor(this.time * 6);
      // Seba (28-10): el círculo (y su cruz) enemigo se ve rojo
      const enemigo = !this.esAliado(u.owner), c1 = enemigo ? PALETA.carmesi1 : PALETA.bosque1, c2 = enemigo ? PALETA.carmesi2 : PALETA.bosque2;
      this.discDither(cx, cy, r, c1, 3, t);
      this.ring(cx, cy, r, PALETA.tinta, 1, 4);
      this.ring(cx, cy, r, c2, 1, 2);
      const onda = Math.round(r * ((this.time * 0.9) % 1));
      if (onda > 4) this.ring(cx, cy, onda, c2, 0.6, 1);
      const L = 9, A = 2, late = Math.floor(this.time * 4) % 2;
      g.fillStyle = PALETA.tinta; g.fillRect(cx - L - 1, cy - A - 1, L * 2 + 3, A * 2 + 3); g.fillRect(cx - A - 1, cy - L - 1, A * 2 + 3, L * 2 + 3);
      g.fillStyle = late ? c2 : c1; g.fillRect(cx - L, cy - A, L * 2 + 1, A * 2 + 1); g.fillRect(cx - A, cy - L, A * 2 + 1, L * 2 + 1);
      g.fillStyle = PALETA.pergamino2; g.fillRect(cx - A + 1, cy - L + 1, 1, L - 1); g.fillRect(cx - L + 1, cy - A + 1, L - 1, 1);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + this.time * 0.8; this.px(Math.round(cx + Math.cos(a) * (r - 4)), Math.round(cy + Math.sin(a) * (r - 4)) - ((t + i) % 5), c2); }
      return;
    }
    if (u.kind === 'torretaBrasas') { this.torretaJurgen(u); return; }
    if (u.kind === 'orbeVida') {
      const propio = u.owner === this.myId || (this.equipos && this.equipos[u.owner] && this.equipos[u.owner] === this.equipos[this.myId]);
      const s = otro(propio ? 'orbeVida' : 'orbeVidaRojo');   // Seba (28-10): el orbe enemigo se ve rojo
      const cx = this.gx(u.x), cy = this.gy(u.y), b = Math.round(Math.sin(this.time * 8) * 1);
      this.g.drawImage(s, cx - s.width, cy - s.height - 8 + b, s.width * 2, s.height * 2);
      return;
    }
    if (u.kind === 'dragon') { this.dibujaDragon(u, metaById); return; }
    const g = this.g;
    const izq = Math.cos(u.f) < 0;
    const frame = u.kind === 'dragon' ? Math.floor(this.time * 6) % 2 : 0;   // Seba (30-10): el dragón aletea
    const s = otro(u.kind === 'torreta' ? 'ballesta' : u.kind, frame, izq);
    const cx = this.gx(u.x), cy = this.gy(u.y);
    const vuela = u.kind === 'dragon' ? Math.round(Math.sin(this.time * 6) * 2) - 8 : 0;
    // Gólem (Seba 29-10): al golpear se agacha, levanta los puños y se lanza hacia el objetivo
    const gp = u.kind === 'golem' && this.golpesGolem ? this.golpesGolem.get(u.id) : null;
    let lx = 0, ly = 0, estira = 0;
    if (gp) {
      const t = (this.time - gp.t) / 0.45;
      if (t >= 1) this.golpesGolem.delete(u.id);
      else {
        const k = t < 0.35 ? -t / 0.35 * 0.4 : t < 0.55 ? -0.4 + (t - 0.35) / 0.2 * 1.4 : 1 - (t - 0.55) / 0.45;   // carga, golpe, vuelve
        const a = Math.atan2(gp.y2 - u.y, gp.x2 - u.x);
        lx = Math.round(Math.cos(a) * 7 * k); ly = Math.round(Math.sin(a) * 4 * k); estira = t < 0.35 ? -2 : 0;
        if (t >= 0.35 && t < 0.7) {   // puño de piedra que cae y se agrietan el suelo
          const px = this.gx(gp.x2), py = this.gy(gp.y2);
          g.fillStyle = PALETA.tinta; g.fillRect(px - 5, py - 9, 11, 9); g.fillStyle = PALETA.piedra2; g.fillRect(px - 4, py - 8, 9, 7); g.fillStyle = PALETA.piedra3; g.fillRect(px - 4, py - 8, 9, 2);
          for (let i = 0; i < 6; i++) { const ca = i * 1.05 + 0.4, l = 6 + Math.round((t - 0.35) * 40); this.linea(px, py, Math.round(px + Math.cos(ca) * l), Math.round(py + Math.sin(ca) * l * 0.6), PALETA.tinta, 1, i, 1); }
        }
      }
    }
    if (estira) g.drawImage(s, cx - (s.width >> 1) + lx, cy - s.height + 6 + vuela + ly - estira, s.width, s.height + estira);
    else g.drawImage(s, cx - (s.width >> 1) + lx, cy - s.height + 6 + vuela + ly);
    if (u.kind === 'golem') {   // Seba (05-12): núcleo, runas y ojos verdes que laten
      const T = this.time, ox = cx - (s.width >> 1) + lx, oy = cy - s.height + 6 + vuela + ly - estira, W = s.width, G0 = (x) => izq ? W - 2 - x : x + 1;
      g.globalAlpha = 0.55 + 0.45 * Math.sin(T * 4); for (const [x, y] of GOLEM_VERDE) { g.fillStyle = (x + y + Math.floor(T * 5)) % 3 ? PALETA.espectro1 : PALETA.espectro2; g.fillRect(ox + G0(x), oy + 1 + y, 1, 1); }
      g.globalAlpha = 1; for (const [x, y] of GOLEM_OJOS) { g.fillStyle = Math.floor(T * 6 + x) % 5 ? PALETA.espectro2 : PALETA.pergamino2; g.fillRect(ox + G0(x), oy + 1 + y, 1, 1); }
      g.globalAlpha = 0.25 + 0.15 * Math.sin(T * 4); this.bolaPixel(ox + G0(12) + (izq ? -1 : 1) * 0, oy + 1 + 12, 4, PALETA.espectro1); g.globalAlpha = 1;
    }
    // marca del dueño
    const own = metaById.get(u.owner);
    if (own) {
      const col = COLOR_JUGADOR[own.colorIdx % 4];
      g.fillStyle = CHAR[col.X];
      g.fillRect(cx - 2, cy + 7, 5, 1);
    }
    if (u.vence) {
      // reloj de la invocación: puntos que se apagan
    }
    if (u.mh > 0) {
      const bw = 12, by = cy - s.height + 2 + vuela;
      g.fillStyle = PALETA.tinta; g.fillRect(cx - bw / 2 - 1, by - 1, bw + 2, 3);
      g.fillStyle = PALETA.carmesi0; g.fillRect(cx - bw / 2, by, bw, 1);
      g.fillStyle = this.esAliado(u.owner) ? PALETA.bosque2 : PALETA.carmesi2; g.fillRect(cx - bw / 2, by, Math.round(bw * Math.max(0, u.hp / u.mh)), 1);   // Seba (28-10): verde aliada, roja enemiga
    }
    if (u.flags & 256) { const t = Math.floor(this.time * 6) % 4; this.px(cx - 2 + t, cy - s.height - 1, PALETA.carmesi2); }
    if (u.flags & 4) this.calaveraMaldita(cx, cy - s.height - 12 + vuela);
    if (u.flags & 32768) this.estrellasAturdido(cx, cy - s.height - 4 + vuela);   // Seba (05-11): el gólem también queda aturdido
    if (u.flags & 65536) this.marcaOnda(cx, cy - s.height - 14 + vuela);   // Æthar: Onda Rúnica
    if (u.flags & 8192) this.llamasAzules(cx, cy - 6 + vuela, 3, 8);
    if (u.flags & 16) this.px(cx + (Math.floor(this.time * 10) % 5) - 2, cy - s.height + 4, PALETA.antorcha);
  }

  // Muro de roca de la Fisura (Tek'Tal): piedras grises oscuras apiladas a lo largo de la grieta, con magma entre ellas
  drawMuroRoca(u) {
    if (+u.tipo === 4999) return;   // Om: roca invisible del tótem (se dibuja con la zona totemOm)
    if (+u.tipo >= 5000) { this.drawMuroOm(u); return; }   // Om: Muralla del templo (dibujo propio)
    const g = this.g, aldor = +u.tipo < 0, esquina = +u.tipo < -1000, L = (esquina ? -u.tipo - 1000 : Math.abs(+u.tipo || 300)) / 2, ca = Math.cos(u.f), sa = Math.sin(u.f);   // Aldor: tipo negativo (< -1000: roca de esquina)
    const n = Math.max(3, Math.round(L * 2 / 22));
    const piedras = [];
    if (esquina) piedras.push([u.x + ca * L, u.y + sa * L, 7]);   // Aldor: solo la roca de la punta (la otra punta es la del muro)
    else for (let i = 0; i <= n; i++) { const k = -L + (L * 2) * i / n; piedras.push([u.x + ca * k, u.y + sa * k, i]); }
    piedras.sort((a, b) => a[1] - b[1]);
    const acaba = u.resta > 0 && u.resta < 1 && Math.floor(this.time * 8) % 2;   // parpadea antes de desaparecer
    for (const [x, y, i] of piedras) {
      const cx = this.gx(x), cy = this.gy(y), h = 9 + Math.round(hash(i, 3, u.id) * 4), w = 6 + Math.round(hash(i, 5, u.id) * 2);
      if (aldor) {
        // Aldor (Seba 09-11: «más textura de piedra»): sillares apilados — hiladas de piedras con juntas de mortero desfasadas,
        // luz arriba a la izquierda y sombra abajo en cada piedra, grietas, musgo en la cima y una runa de bronce cada dos bloques
        const H2 = 14 + Math.round(hash(i, 3, u.id % 8) * 3), W2 = 7, top = cy - H2;
        // Seba (07-12, rendimiento): cada sillar se guarda como imagen (antes ~60 rectángulos por piedra y por cuadro); 8 variantes de textura
        const vid = u.id % 8;
        this.formaEn(`muroAld|${vid}|${i}|${acaba ? 1 : 0}`, W2 * 2 + 5, H2 + 6, (g) => { const cx = W2 + 2, cy = H2 + 2, top = 2;
        g.fillStyle = PALETA.tinta; g.fillRect(cx - W2 - 1, top - 1, W2 * 2 + 3, H2 + 4);
        g.fillStyle = acaba ? PALETA.piedra2 : PALETA.piedra0; g.fillRect(cx - W2, top, W2 * 2 + 1, H2 + 2);   // mortero
        for (let fila = 0, yy = top; yy < cy; fila++, yy += 5) {
          const alto = Math.min(4, cy + 1 - yy), corte = (fila + i) % 2 ? 3 : -2;
          for (const [x0, x1] of [[cx - W2, cx + corte - 1], [cx + corte + 1, cx + W2]]) {
            if (x1 < x0) continue;
            const sh = hash(i * 7 + fila, x0 & 7, vid);
            g.fillStyle = sh > 0.66 ? PALETA.piedra2 : sh > 0.3 ? PALETA.piedra1 : PALETA.piedra1; g.fillRect(x0, yy, x1 - x0 + 1, alto);
            g.fillStyle = PALETA.piedra3; g.fillRect(x0, yy, x1 - x0, 1); g.fillRect(x0, yy, 1, alto - 1);   // luz
            g.fillStyle = PALETA.piedra0; g.fillRect(x0 + 1, yy + alto - 1, x1 - x0, 1);   // sombra
            if (sh > 0.8 && alto > 2) { g.fillStyle = PALETA.piedra0; g.fillRect(x0 + 2, yy + 1, 1, 1); g.fillRect(x0 + 3, yy + 2, 1, 1); }   // grieta
          }
        }
        g.fillStyle = PALETA.bosque1; g.fillRect(cx - W2, top, W2 * 2 + 1, 1); g.fillRect(cx - W2 + 1 + (i % 3) * 3, top + 1, 3, 1);
        g.fillStyle = PALETA.bosque0; g.fillRect(cx - W2 + 3 + (i % 2) * 6, top + 1, 2, 1); g.fillRect(cx - W2 + (i % 4) * 3, top + 2, 1, 1);
        }, cx - W2 - 2, cy - H2 - 2);
        if (i % 2 === 0) { g.fillStyle = (Math.floor(this.time * 3) + i) % 4 ? PALETA.oro1 : PALETA.oro2; g.fillRect(cx - 1, top + 7, 3, 1); g.fillRect(cx, top + 6, 1, 3); }
        continue;
      }
      g.fillStyle = PALETA.tinta; g.fillRect(cx - w - 1, cy - h - 1, w * 2 + 3, h + 4);
      g.fillStyle = acaba ? PALETA.piedra2 : PALETA.piedra0; g.fillRect(cx - w, cy - h, w * 2 + 1, h + 2);
      g.fillStyle = PALETA.piedra1; g.fillRect(cx - w, cy - h, w * 2 + 1, 3); g.fillRect(cx - w, cy - h, 2, h);
      g.fillStyle = PALETA.piedra2; g.fillRect(cx - w + 1, cy - h, w, 1);
      if (i % 2 === 0) { g.fillStyle = (Math.floor(this.time * 4) + i) % 3 ? PALETA.antorcha : PALETA.oro2; g.fillRect(cx - 1, cy - h + 4, 2, h - 5); g.fillStyle = PALETA.carmesi1; g.fillRect(cx - 1, cy, 2, 1); }
    }
  }

  // Lei (Seba 05-11): abanico de guerra abierto que gira — varillas negras y azul acero, nervios celestes, borde de luz y remache dorado
  abanicoGiro(cx, cy, R, a) {
    const g = this.g, a0 = a - 1.15, a1 = a + 1.15, N = 9;
    for (let i = 0; i <= N; i++) { const b = a0 + (a1 - a0) * i / N; this.linea(cx, cy, Math.round(cx + Math.cos(b) * (R + 1)), Math.round(cy + Math.sin(b) * (R + 1)), PALETA.tinta, 0, 0, 3); }
    for (let i = 0; i <= N * 2; i++) { const b = a0 + (a1 - a0) * i / (N * 2); this.linea(cx, cy, Math.round(cx + Math.cos(b) * R), Math.round(cy + Math.sin(b) * R), i % 4 === 0 ? PALETA.acero1 : i % 2 ? PALETA.noche : PALETA.acero0, 0, 0, 1); }
    this.arc(cx, cy, R, a0, a1, PALETA.acero2, 1);
    g.fillStyle = PALETA.oro1; g.fillRect(cx, cy, 1, 1);
  }
  abanicoProj(cx, cy, aMov, R) {
    const g = this.g, ca = Math.cos(aMov), sa = Math.sin(aMov), T = this.time;
    for (let i = 1; i <= 6; i++) {   // estela de viento
      if ((Math.floor(T * 24) + i) % 3 === 0) continue;
      const d = R + i * 3, off = Math.round(Math.sin(T * 20 + i) * 2);
      g.fillStyle = i < 3 ? PALETA.acero2 : PALETA.acero1; g.fillRect(Math.round(cx - ca * d - sa * off), Math.round(cy - sa * d + ca * off), i < 3 ? 2 : 1, 1);
    }
    this.abanicoGiro(cx, cy, R, T * 16 + cx * 0.05);
  }
  // Lei: rastro de viento que deja cada abanico de los Abanicos cruzados (se guarda la posición en el mundo y se desvanece)
  rastroAbanico(p) {
    const g = this.g, T = this.time, H = this.histAb || (this.histAb = new Map());
    let h = H.get(p.id); if (!h) { h = []; H.set(p.id, h); }
    const ult = h[h.length - 1];
    if (!ult || ult.x !== p.x || ult.y !== p.y) h.push({ x: p.x, y: p.y, t: T });
    while (h.length && T - h[0].t > 0.45) h.shift();
    if (!this._limpiaAb || T - this._limpiaAb > 1) { this._limpiaAb = T; for (const [k, v] of H) if (!v.length || T - v[v.length - 1].t > 1) H.delete(k); }
    for (let i = 1; i < h.length; i++) {
      const a = h[i - 1], b = h[i], vida = 1 - (T - b.t) / 0.45;
      if (vida <= 0) continue;
      const x0 = this.gx(a.x), y0 = this.gy(a.y) - 8, x1 = this.gx(b.x), y1 = this.gy(b.y) - 8;
      const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, w = Math.round(1 + vida * 3);
      g.globalAlpha = 0.35 * vida; this.linea(x0, y0, x1, y1, PALETA.acero1, 0, 0, w + 2);
      g.globalAlpha = 0.9 * vida;
      for (const s2 of [-1, 1]) { const o = s2 * w; this.linea(Math.round(x0 + nx * o), Math.round(y0 + ny * o), Math.round(x1 + nx * o), Math.round(y1 + ny * o), s2 > 0 ? PALETA.acero2 : PALETA.acero1, 0, 0, 1); }
      if (i % 4 === 0) { const cxr = Math.round(x1 + nx * (w + 3) * Math.sin(T * 12 + i)), cyr = Math.round(y1 + ny * (w + 3) * Math.sin(T * 12 + i)); this.arc(cxr, cyr, 2, T * 10 + i, T * 10 + i + 4, PALETA.pergamino2, 1); }   // rizos de viento
    }
    g.globalAlpha = 1;
  }
  // Lei (Seba 06-11): rueda del Ojo del vendaval — un gran abanico celeste abierto en círculo que gira como una sierra
  // (inspirada en el chakram de Timbersaw): sombra y área en el suelo, varillas que giran, borde dentado de luz, eje dorado
  // y cintas de viento alrededor. Avanzando deja estela; detenida, suelta chispas de viento.
  ruedaLei(p, cx, cy) {
    cx = Math.round(cx); cy = Math.round(cy);
    const g = this.g, T = this.time, R = Math.round(HABILIDADES.ojoVendaval.rueda * ESC), Y = 0.72, M = this.ruedasPrev || (this.ruedasPrev = new Map()), prev = M.get(p.id), mov = !prev || Math.abs(prev.x - p.x) + Math.abs(prev.y - p.y) > 0.5 || (prev.mov && T - prev.t < 0.1), rot = T * (mov ? 14 : 9);
    const P = (r, a) => [Math.round(cx + Math.cos(a) * r), Math.round(cy - 6 + Math.sin(a) * r * Y)];
    if (!prev || prev.x !== p.x || prev.y !== p.y) M.set(p.id, { x: p.x, y: p.y, t: T, mov: !!prev }); if (M.size > 20) M.clear();
    g.globalAlpha = 0.3; this.discDither(cx, cy + 2, R, PALETA.tinta, 2, 0); g.globalAlpha = 0.22; this.discDither(cx, cy, R, PALETA.acero1, 3, Math.floor(T * 8)); g.globalAlpha = 1;
    if (mov) for (let i = 1; i <= 4; i++) { const a = p.a + Math.PI, d = R * 0.5 + i * 6; g.globalAlpha = 0.6 - i * 0.12; const [x, y] = P(d, a); this.arc(x, y, R - i * 3, p.a + Math.PI - 0.9, p.a + Math.PI + 0.9, PALETA.acero2, 1); }
    g.globalAlpha = 1;
    // Seba (05-12, rendimiento): contorno, tela y borde de luz no cambian: se guardan como imagen (antes ~3.000 rectángulos por cuadro)
    const mR = R + 4, ladoR = mR * 2 + 1, Q = (r, a) => [Math.round(mR + Math.cos(a) * r), Math.round(mR + Math.sin(a) * r * Y)];
    this.formaEn(`rlei${R}a`, ladoR, ladoR, (cg) => {
      for (let i = 0; i < 72; i++) { const a = i * TAU / 72; const [x1, y1] = Q(R + 2, a); cg.fillStyle = PALETA.tinta; cg.fillRect(x1 - 1, y1 - 1, 3, 3); }   // contorno
      cg.fillStyle = PALETA.acero1; for (let r2 = R + 1; r2 > 0; r2--) for (let i = 0, n = Math.max(8, r2 * 6); i < n; i++) { const a = i * TAU / n; const [x, y] = Q(r2, a); cg.fillRect(x, y, 1, 1); }   // tela celeste del abanico
    }, cx - mR, cy - 6 - mR);
    for (let i = 0; i < 24; i++) {   // varillas: pliegues claros y oscuros que giran
      const a = rot + i * TAU / 24; const [x0, y0] = P(R * 0.2, a), [x1, y1] = P(R * 0.95, a);
      this.linea(x0, y0, x1, y1, i % 2 ? PALETA.acero2 : PALETA.acero0, 0, 0, 1);
    }
    this.formaEn(`rlei${R}b`, ladoR, ladoR, (cg) => { for (let i = 0; i < 72; i++) { const a = i * TAU / 72; const [x, y] = Q(R, a), [x2, y2] = Q(R - 1, a); cg.fillStyle = PALETA.acero2; cg.fillRect(x, y, 1, 1); cg.fillStyle = PALETA.pergamino2; if (i % 6 === 0) cg.fillRect(x2, y2, 1, 1); } }, cx - mR, cy - 6 - mR);   // borde de luz
    for (let i = 0; i < 12; i++) { const a = rot + i * TAU / 12; const [x, y] = P(R + 2, a); g.fillStyle = i % 2 ? PALETA.pergamino2 : PALETA.acero2; g.fillRect(x - 1, y - 1, 2, 2); }   // dientes
    for (let i = 0; i < 3; i++) { const a = -rot * 0.6 + i * TAU / 3; const [x, y] = P(R * 0.6, a); this.arc(x, y, Math.round(R * 0.3), a, a + 1.6, PALETA.pergamino2, 1); }   // remolinos interiores
    const [hx, hy] = P(0, 0);
    this.bolaPixel(hx, hy, 5, PALETA.tinta); this.bolaPixel(hx, hy, 4, PALETA.acero1); this.bolaPixel(hx, hy, 2, PALETA.oro1); g.fillStyle = PALETA.pergamino2; g.fillRect(hx - 1, hy - 1, 1, 1);
    for (let i = 0; i < 4; i++) { const a = rot * 0.5 + i * TAU / 4; this.arc(cx, cy - 6, R + 5 + (i % 2) * 3, a, a + 0.7, i % 2 ? PALETA.acero1 : PALETA.acero2, 1); }   // cintas de viento
    if (!mov) for (let i = 0; i < 5; i++) { const ph = (T * 2 + i / 5) % 1, a = i * 1.3 + Math.floor(T * 2 + i / 5) * 2.1, d = R + ph * 10; const [x, y] = P(d, a); g.globalAlpha = 1 - ph; g.fillStyle = PALETA.acero2; g.fillRect(x, y - Math.round(ph * 6), 1, 2); }
    g.globalAlpha = 1;
  }
  drawProj(p) {
    const cx = this.gx(p.x), cy = this.gy(p.y);
    if (p.spr === 'vaporMaya') { this.vaporMaya(p, cx, cy); return; }   // Maya (Seba 10-12)
    if (p.spr === 'humoSmok' && this.esAguaSmok(p.owner)) {   // skin Marea (Seba 07-12: distinto al de Ora): bola de agua con estela de bruma marina, espuma y los ojos de Smok adentro
      const g = this.g, T = this.time, ca = Math.cos(p.a), sa = Math.sin(p.a), y = cy - 4;
      this._agua = true;
      for (let i = 7; i >= 1; i--) {   // bruma marina espesa que queda atrás, se abre y sube
        const d = 2 + i * 4, w = Math.sin(T * 9 + i * 1.7 + p.id) * (1 + i * 0.5);
        g.globalAlpha = 1 - i * 0.1; this.nubeHumo(cx - ca * d - sa * w, y - sa * d + ca * w - i * 0.8, Math.max(2, 5 - (i >> 1)), i + (p.id % 5));
      }
      g.globalAlpha = 0.5; this.discDither(cx, y, 9, PALETA.marea1, 2, Math.floor(T * 10)); g.globalAlpha = 1;   // halo de bruma
      this._agua = false;
      for (let i = 0; i < 4; i++) {   // gotas de espuma que salpican
        const ph = (T * 3 + i / 4 + p.id * 0.13) % 1, b = p.a + Math.PI + (i - 1.5) * 0.5, d = 5 + ph * 12;
        g.globalAlpha = 1 - ph; g.fillStyle = i % 2 ? PALETA.pergamino2 : PALETA.marea2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(y + Math.sin(b) * d - ph * 3), 1, 1);
      }
      g.globalAlpha = 1;
      this.bolaPixel(cx, y, 6, PALETA.tinta); this.bolaPixel(cx, y, 5, PALETA.marea0); this.bolaPixel(cx, y, 4, PALETA.marea1);
      this.bolaPixel(cx - 1, y - 1, 2, PALETA.marea2);
      g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 3, y - 3, 2, 1); g.fillRect(cx - 4, y - 2, 1, 1);   // brillo
      const k = Math.floor(T * 6 + p.id) % 5 ? 1 : 0;   // ojos de Smok que parpadean adentro
      const ex = cx + Math.round(ca * 1), ey = y + Math.round(sa * 1);
      g.fillStyle = PALETA.marea0; g.fillRect(ex - 2, ey - 1, 6, 3);
      g.fillStyle = k ? PALETA.pergamino2 : PALETA.espectro2; g.fillRect(ex - 1, ey, 1, 1); g.fillRect(ex + 2, ey, 1, 1);
      return;
    }
    if (p.spr === 'perdigon') {   // Jürgen (Seba 05-11: 10% más grande): perdigón al rojo con estela de chispa
      const ca = Math.cos(p.a), sa = Math.sin(p.a), g = this.g, y = cy - 7;
      this.linea(cx - Math.round(ca * 8), y - Math.round(sa * 8), cx, y, PALETA.carmesi1, 0, 0, 1);
      this.linea(cx - Math.round(ca * 5), y - Math.round(sa * 5), cx, y, PALETA.antorcha, 0, 0, 2);
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, y - 2, 4, 4);
      g.fillStyle = PALETA.antorcha; g.fillRect(cx - 1, y - 1, 2, 2); g.fillStyle = PALETA.oro2; g.fillRect(cx, y - 1, 1, 2); g.fillStyle = PALETA.pergamino2; g.fillRect(cx, y - 1, 1, 1);
      if (Math.floor(this.time * 24 + cx) % 3 === 0) { g.fillStyle = PALETA.oro2; g.fillRect(cx - Math.round(ca * 10) + Math.round(sa * 2), y - Math.round(sa * 10) - 1, 1, 1); }
      return;
    }
    if (p.spr === 'brasa') {   // Jürgen: brasa de la torreta — bala encendida con estela de chispas
      const ca = Math.cos(p.a), sa = Math.sin(p.a), g = this.g, y = cy - 10;
      this.linea(cx - Math.round(ca * 9), y - Math.round(sa * 9), cx, y, PALETA.carmesi1, 0, 0, 2);
      this.linea(cx - Math.round(ca * 5), y - Math.round(sa * 5), cx, y, PALETA.antorcha, 0, 0, 2);
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, y - 2, 4, 4); g.fillStyle = PALETA.oro2; g.fillRect(cx - 1, y - 1, 2, 2); g.fillStyle = PALETA.pergamino2; g.fillRect(cx, y - 1, 1, 1);
      if (Math.floor(this.time * 20) % 2) { g.fillStyle = PALETA.antorcha; g.fillRect(cx - Math.round(ca * 12) + Math.round(sa * 2), y - Math.round(sa * 12) - 1, 1, 1); }
      return;
    }
    if (p.spr === 'fuegoVerde' || (p.spr && p.spr.startsWith('castigo'))) { this.fuegoVerdeProj(cx, cy, p.a, p.spr === 'fuegoVerde' ? 0 : +p.spr.slice(7) + 1); return; }
    if (p.spr === 'runaAethar') { this.runaProj(cx, cy, p.a); return; }
    if (p.spr === 'ruedaLei') { this.ruedaLei(p, cx, cy); return; }   // Lei: rueda de la ulti
    if (p.spr === 'abanicoLei' || p.spr === 'abanicoVuelo') { if (p.spr === 'abanicoLei') this.rastroAbanico(p); this.abanicoProj(cx, cy - 8, p.a, p.spr === 'abanicoLei' ? 9 : 6); return; }   // Lei
    if (p.spr === 'chispaXerxius') {   // Xerxius (23-11): esfera de luz dorada con anillo de hojas, ~75% más grande
      const g = this.g, ca = Math.cos(p.a), sa = Math.sin(p.a), y = cy - 9, T = this.time;
      for (let i = 1; i <= 5; i++) { g.globalAlpha = 0.55 - i * 0.09; this.discDither(Math.round(cx - ca * i * 5), Math.round(y - sa * i * 5), Math.max(1, 5 - i), i % 2 ? PALETA.bosque2 : PALETA.oro1, 1, i); }
      g.globalAlpha = 0.45; this.discDither(cx, y, 9, PALETA.oro2, 2, Math.floor(T * 10)); g.globalAlpha = 1;
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 4, y - 4, 9, 9); g.fillStyle = PALETA.bosque2; g.fillRect(cx - 3, y - 3, 7, 7); g.fillStyle = PALETA.oro2; g.fillRect(cx - 2, y - 2, 5, 5); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 1, y - 1, 2, 2);
      for (let i = 0; i < 4; i++) { const b = T * 9 + i * TAU / 4, x = Math.round(cx + Math.cos(b) * 7), yy = Math.round(y + Math.sin(b) * 5); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, yy - 1, 3, 3); g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.oro2; g.fillRect(x, yy, 1, 1); }
      return;
    }
    if (p.spr === 'fuegoTotemOm' || p.spr === 'fuegoMurallaOm') {   // Om: bola de fuego (tótem: chica; muralla: grande con chispas turquesa)
      const g = this.g, T = this.time, y = cy - 8, ca = Math.cos(p.a), sa = Math.sin(p.a), big = p.spr === 'fuegoMurallaOm', R = big ? 7 : 4;   // Seba (26-11 tarde): 40% más grandes
      for (let i = 1; i <= 5; i++) { g.globalAlpha = 0.6 - i * 0.1; this.bolaPixel(Math.round(cx - ca * i * 5 + Math.sin(T * 14 + i) * 1.2), Math.round(y - sa * i * 5), Math.max(1, R - (i >> 1)), i % 2 ? PALETA.carmesi2 : PALETA.antorcha); } g.globalAlpha = 1;
      g.globalAlpha = 0.4; this.discDither(cx, y, R + 4, PALETA.antorcha, 2, Math.floor(T * 16)); g.globalAlpha = 1;
      { const m = R + 1; this.formaEn(`omBola${R}`, 2 * m + 1, 2 * m + 1, (cg) => {   // Seba (07-12, rendimiento): las 4 capas del núcleo en una sola imagen
        const bola = (rr, col) => { cg.fillStyle = col; for (let dy = -rr; dy <= rr; dy++) { const w = Math.round(Math.sqrt(rr * rr - dy * dy)); cg.fillRect(m - w, m + dy, w * 2 + 1, 1); } };
        bola(R + 1, PALETA.tinta); bola(R, PALETA.carmesi1); bola(Math.max(1, R - 1), PALETA.antorcha); bola(Math.max(1, R - 2), PALETA.oro2); }, Math.round(cx) - m, Math.round(y) - m); }
      if (big && Math.floor(T * 12) % 2) { g.fillStyle = PALETA.marea2; g.fillRect(cx + 3, y - 3, 1, 1); g.fillRect(cx - 3, y + 2, 1, 1); }
      return;
    }
    if (p.spr === 'balaMiller') {   // Miller (Seba r2): balazo de revólver — bala dorada con halo y estela larga de luz
      const g = this.g, y = cy - 8, ca = Math.cos(p.a), sa = Math.sin(p.a);
      for (let i = 1; i <= 16; i++) { g.globalAlpha = Math.max(0, 0.9 - i * 0.055); g.fillStyle = i < 4 ? PALETA.pergamino2 : i < 9 ? PALETA.oro2 : PALETA.antorcha; const w = i < 6 ? 2 : 1; g.fillRect(Math.round(cx - ca * i * 1.6), Math.round(y - sa * i * 1.6), w, w); }
      g.globalAlpha = 0.45; this.bolaPixel(cx, y, 5, PALETA.oro2); g.globalAlpha = 1;
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 3, y - 2, 7, 5); g.fillRect(cx - 2, y - 3, 5, 7); g.fillStyle = PALETA.oro1; g.fillRect(cx - 2, y - 1, 5, 3); g.fillStyle = PALETA.oro2; g.fillRect(cx - 1, y - 2, 3, 5); g.fillStyle = PALETA.pergamino2; g.fillRect(cx + Math.round(ca), y - 1, 2, 2);
      return;
    }
    if (p.spr === 'mariposaNymora') {   // Nymora (Seba r4): mariposa de luz lila y blanca que bate las alas, con halo brillante (contrasta con el pasto)
      const g = this.g, T = this.time, y = cy - 9, ca = Math.cos(p.a), sa = Math.sin(p.a), ab = Math.floor(T * 14) % 3;   // 0 abiertas, 1 medio, 2 cerradas
      for (let i = 1; i <= 6; i++) { const x = Math.round(cx - ca * i * 4 + Math.sin(T * 18 + i) * 2), yy = Math.round(y - sa * i * 4 + Math.cos(T * 15 + i) * 2); g.globalAlpha = 0.85 - i * 0.12; g.fillStyle = i % 2 ? PALETA.magenta2 : PALETA.pergamino2; g.fillRect(x, yy, i < 3 ? 2 : 1, i < 3 ? 2 : 1); }   // estela de polvo de hada
      g.globalAlpha = 0.28 + 0.12 * Math.sin(T * 12); this.bolaPixel(cx, y, 12, PALETA.pergamino2); g.globalAlpha = 0.45; this.bolaPixel(cx, y, 8, PALETA.magenta2); g.globalAlpha = 1;   // halo
      const sw = ab === 0 ? 6 : ab === 1 ? 4 : 2, sh = ab === 2 ? 3 : 5;
      const ala = (dx, top, w, h) => { const x0 = dx < 0 ? cx - w : cx + 1; g.fillStyle = PALETA.tinta; g.fillRect(x0 - 1, top - 1, w + 2, h + 2); g.fillStyle = PALETA.vacio2; g.fillRect(x0, top, w, h); g.fillStyle = PALETA.magenta2; g.fillRect(dx < 0 ? x0 + 1 : x0 + w - 3, top + 1, 2, Math.max(1, h - 2)); g.fillStyle = PALETA.pergamino2; g.fillRect(dx < 0 ? x0 : x0 + w - 1, top, 1, 1); };
      ala(-1, y - sh, sw, sh); ala(1, y - sh, sw, sh);   // alas de arriba
      ala(-1, y + 1, Math.max(2, sw - 2), 3); ala(1, y + 1, Math.max(2, sw - 2), 3);   // alas de abajo
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 1, y - 4, 3, 9); g.fillStyle = PALETA.pergamino2; g.fillRect(cx, y - 3, 1, 7);   // cuerpo blanco
      g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 2, y - 6, 1, 2); g.fillRect(cx + 2, y - 6, 1, 2);   // antenas
      return;
    }
    if (p.spr === 'bolaFuegoZeek') {   // Zeek (Seba 01-12): bola de fuego con estela de llamas y humo
      const g = this.g, T = this.time, y = cy - 8, ca = Math.cos(p.a), sa = Math.sin(p.a);
      for (let i = 1; i <= 6; i++) { const ph = i / 6, x = Math.round(cx - ca * i * 4 + Math.sin(T * 20 + i) * 1.5), yy = Math.round(y - sa * i * 4 - ph * 2); g.globalAlpha = 1 - ph * 0.7; this.llamaZeek(x, yy, Math.max(1, 4 - (i >> 1)), ph); }
      g.globalAlpha = 0.45; this.bolaPixel(Math.round(cx - ca * 26), Math.round(y - sa * 26 - 3), 2, PALETA.piedra1); g.globalAlpha = 1;
      this.bolaPixel(cx, y, 7, PALETA.tinta); this.bolaPixel(cx, y, 6, PALETA.carmesi1); this.bolaPixel(cx, y, 5, PALETA.antorcha); this.bolaPixel(cx + Math.round(ca), y - 1, 3, PALETA.oro2); g.fillStyle = PALETA.pergamino2; g.fillRect(cx + Math.round(ca * 2) - 1, y - 2, 2, 1);
      return;
    }
    if (p.spr === 'escupitajoJuice') {   // Juice (Seba 29-11 r3): escupitajo envuelto en gas — bocanadas gris-moradas con borde oscuro que se arremolinan detrás, para que no se pierda en el pasto
      const g = this.g, T = this.time, y = cy - 8, ca = Math.cos(p.a), sa = Math.sin(p.a), nx = -sa, ny = ca;
      for (let i = 1; i <= 6; i++) {
        const w = Math.sin(T * 14 + i * 1.3) * (1 + i * 0.5), x = Math.round(cx - ca * i * 4 + nx * w), yy = Math.round(y - sa * i * 4 + ny * w), r = Math.max(1, 4 - (i >> 1));
        g.globalAlpha = 0.85 - i * 0.11; this.bolaPixel(x, yy, r + 1, PALETA.tinta); this.bolaPixel(x, yy, r, i % 2 ? PALETA.piedra2 : PALETA.piedra1); if (i < 4) { g.fillStyle = PALETA.bosque2; g.fillRect(x, yy - 1, 1, 1); }
      }
      g.globalAlpha = 1;
      for (let k = 0; k < 3; k++) { const b = T * 9 + k * TAU / 3, x = Math.round(cx + Math.cos(b) * 7), yy = Math.round(y + Math.sin(b) * 5); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, yy - 1, 3, 3); g.fillStyle = PALETA.piedra3; g.fillRect(x, yy, 1, 1); }   // gas que gira alrededor
      this.bolaPixel(cx, y, 7, PALETA.tinta); this.bolaPixel(cx, y, 6, PALETA.bosque1); this.bolaPixel(cx - 1, y - 1, 4, PALETA.bosque2); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 3, y - 3, 2, 1); g.fillRect(cx - 3, y - 2, 1, 1);
      g.fillStyle = PALETA.bosque0; g.fillRect(cx + 2, y + 3, 2, 1);
      return;
    }
    if (p.spr === 'orbePippin') {   // Pippin: orbe dorado con destellos morados
      const g = this.g, T = this.time, y = cy - 8, ca = Math.cos(p.a), sa = Math.sin(p.a);
      for (let i = 1; i <= 4; i++) { g.globalAlpha = 0.6 - i * 0.12; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.oro1; g.fillRect(Math.round(cx - ca * i * 4), Math.round(y - sa * i * 4 + Math.sin(T * 10 + i)), 2, 2); }
      g.globalAlpha = 0.35 + 0.15 * Math.sin(T * 18); this.discDither(cx, y, 8, PALETA.oro2, 2, Math.floor(T * 16)); g.globalAlpha = 1;   // Seba (27-11 r2): más brillo y 10% más grande
      this.bolaPixel(cx, y, 6, PALETA.tinta); this.bolaPixel(cx, y, 5, PALETA.oro1); this.bolaPixel(cx - 1, y - 1, 3, PALETA.oro2); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 2, y - 2, 2, 1); g.fillRect(cx - 2, y - 1, 1, 1);
      if (Math.floor(T * 12) % 2) { g.fillRect(cx + 5, y - 5, 1, 1); g.fillRect(cx + 4, y - 6, 3, 1); g.fillRect(cx + 5, y - 7, 1, 3); }
      return;
    }
    if (p.spr === 'ondaHazak') {   // Hazak: onda roja en media luna que sale del tajo
      const g = this.g, T = this.time, y = cy - 8, a = p.a, ca = Math.cos(a), sa = Math.sin(a);
      for (let i = -5; i <= 5; i++) { const b = a + i * 0.2, d = 7 - Math.abs(i) * 0.35, x = Math.round(cx + Math.cos(b) * d - ca * 3), yy = Math.round(y + Math.sin(b) * d - sa * 3); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, yy - 1, 3, 3); }
      for (let i = -5; i <= 5; i++) { const b = a + i * 0.2, d = 7 - Math.abs(i) * 0.35, x = Math.round(cx + Math.cos(b) * d - ca * 3), yy = Math.round(y + Math.sin(b) * d - sa * 3); g.fillStyle = Math.abs(i) < 2 ? PALETA.pergamino2 : Math.abs(i) < 4 ? PALETA.carmesi2 : PALETA.carmesi1; g.fillRect(x, yy, 1 + (Math.abs(i) < 3 ? 1 : 0), 1 + (Math.abs(i) < 3 ? 1 : 0)); }
      g.globalAlpha = 0.35; this.discDither(Math.round(cx - ca * 6), Math.round(y - sa * 6), 4, PALETA.carmesi2, 2, Math.floor(T * 16)); g.globalAlpha = 1;
      return;
    }
    if (p.spr === 'orbeEliza' || p.spr === 'estrellaEliza') {   // Eliza: orbe estelar (básico) / estrella de Noche estrellada
      const g = this.g, T = this.time, y = cy - 8, ca = Math.cos(p.a), sa = Math.sin(p.a), big = p.spr === 'estrellaEliza';
      for (let i = 1; i <= 4; i++) { g.globalAlpha = 0.6 - i * 0.13; g.fillStyle = i % 2 ? PALETA.vacio2 : PALETA.marea2; g.fillRect(Math.round(cx - ca * i * 4 + Math.sin(T * 9 + i) * 1.5), Math.round(y - sa * i * 4), 2, 2); } g.globalAlpha = 1;
      if (big) { g.globalAlpha = 0.5; this.discDither(cx, y, 8, PALETA.oro2, 2, Math.floor(T * 14)); g.globalAlpha = 1; this.estrellitaEliza(cx, y, 5 + (Math.floor(T * 12) % 2), PALETA.oro2); }
      else { this.orbeEliza(cx, y, 4, T); if (Math.floor(T * 10) % 3 === 0) this.estrellitaEliza(cx + 4, y - 4, 1, PALETA.pergamino2); }   // Seba (26-11): 25% más grande
      return;
    }
    if (p.spr === 'saetaHamsa') { this.saetaHamsa(cx, cy, p.a); return; }   // Hamsa
    if (p.spr === 'runaArgus' || p.spr === 'runaSaltoArgus') { this.runaProjArgus(cx, cy, p.a, p.spr === 'runaSaltoArgus'); return; }   // Argus
    if (p.spr === 'misilBipper') {   // Bipper (Seba 24-11: más detallado): cohete de hierro con aletas, banda oxidada, ojiva roja, llama que titila y humo
      const g = this.g, ca = Math.cos(p.a), sa = Math.sin(p.a), y = cy - 10, T = this.time, P = (d, o) => [Math.round(cx + ca * d - sa * o), Math.round(y + sa * d + ca * o)];
      for (let i = 1; i <= 7; i++) { const [x, yy] = P(-8 - i * 4, Math.sin(T * 9 + i) * 1.2); g.globalAlpha = 0.55 - i * 0.07; this.discDither(x, yy, 1 + (i >> 1), i < 3 ? PALETA.piedra2 : PALETA.piedra3, 2, 0); } g.globalAlpha = 1;
      const fl = 4 + (Math.floor(T * 24) % 3);   // llama
      { const [x1, y1] = P(-7, 0), [x2, y2] = P(-7 - fl, 0); this.linea(x1, y1, x2, y2, PALETA.carmesi1, 0, 0, 4); this.linea(x1, y1, x2, y2, PALETA.antorcha, 0, 0, 2); g.fillStyle = PALETA.oro2; g.fillRect(x1 - 1, y1, 2, 1); }
      for (const o of [-3, 3]) { const [x1, y1] = P(-6, 0), [x2, y2] = P(-8, o); this.linea(x1, y1, x2, y2, PALETA.tinta, 0, 0, 3); this.linea(x1, y1, x2, y2, PALETA.carmesi1, 0, 0, 1); }   // aletas
      { const [x1, y1] = P(-6, 0), [x2, y2] = P(4, 0); this.linea(x1, y1, x2, y2, PALETA.tinta, 0, 0, 6); this.linea(x1, y1, x2, y2, PALETA.piedra2, 0, 0, 4); const [x3, y3] = P(-5, -1), [x4, y4] = P(3, -1); this.linea(x3, y3, x4, y4, PALETA.piedra3, 0, 0, 1); }   // cuerpo
      { const [x, yy] = P(-1, 0); g.fillStyle = PALETA.madera1; g.fillRect(x - 1, yy - 1, 2, 3); g.fillStyle = PALETA.tinta; const [r1x, r1y] = P(-4, 1); g.fillRect(r1x, r1y, 1, 1); }   // banda oxidada y remache
      { const [x, yy] = P(5, 0); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, yy - 2, 5, 5); g.fillStyle = PALETA.carmesi2; g.fillRect(x - 1, yy - 1, 3, 3); const [hx, hy] = P(6, -1); g.fillStyle = PALETA.pergamino2; g.fillRect(hx, hy, 1, 1); }   // ojiva
      return;
    }
    if (p.spr === 'chispaBipper') {   // Bipper a pie: chispa dorada y celeste del bastón
      const g = this.g, ca = Math.cos(p.a), sa = Math.sin(p.a), y = cy - 6;
      this.linea(Math.round(cx - ca * 5), Math.round(y - sa * 5), cx, y, PALETA.marea1, 0, 0, 2);
      g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, y - 2, 4, 4); g.fillStyle = PALETA.oro2; g.fillRect(cx - 1, y - 1, 2, 2); g.fillStyle = PALETA.pergamino2; g.fillRect(cx, y - 1, 1, 1);
      return;
    }
    if (p.spr === 'laserAnn') {   // Ann: láser corto de la minigun (violeta con núcleo blanco)
      const ca = Math.cos(p.a), sa = Math.sin(p.a), y = cy - 8;
      this.linea(Math.round(cx - ca * 7), Math.round(y - sa * 7), cx, y, PALETA.vacio1, 0, 0, 3); this.linea(Math.round(cx - ca * 6), Math.round(y - sa * 6), cx, y, PALETA.vacio2, 0, 0, 1);
      this.g.fillStyle = PALETA.pergamino2; this.g.fillRect(cx, y, 1, 1);
      return;
    }
    if (p.spr === 'chispaAnn' || p.spr === 'chispaAnnG' || p.spr === 'rayoAnn') {   // Ann: chispas violeta del paraguas (la última más grande) / disparo de la Tormenta
      const g = this.g, ca = Math.cos(p.a), sa = Math.sin(p.a), y = cy - 8, gr = p.spr !== 'chispaAnn', rayo = p.spr === 'rayoAnn', R = rayo ? 11 : gr ? 4 : 3;   // Seba (24-11, V10.3): el disparo final 10% más grande y más claro   // Seba (23-11 r4): el disparo final 33% más grande
      for (let i = 1; i <= (rayo ? 8 : 4); i++) { g.globalAlpha = 0.6 - i * (rayo ? 0.06 : 0.12); this.discDither(Math.round(cx - ca * i * 4), Math.round(y - sa * i * 4), Math.max(1, R - (i >> 1)), rayo ? PALETA.magia : PALETA.vacio2, 1, i); }
      g.globalAlpha = 1; g.fillStyle = PALETA.tinta; g.fillRect(cx - R, y - R, R * 2, R * 2); g.fillStyle = PALETA.vacio1; g.fillRect(cx - R + 1, y - R + 1, R * 2 - 2, R * 2 - 2);
      g.fillStyle = rayo ? PALETA.magia : PALETA.vacio2; g.fillRect(cx - R + 2, y - R + 2, Math.max(1, R * 2 - 4), Math.max(1, R * 2 - 4)); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 1, y - 1, 2, 1);
      if (rayo) { g.fillStyle = PALETA.pergamino1; g.fillRect(cx - R + 4, y - R + 4, R * 2 - 8, R * 2 - 8); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - R + 6, y - R + 6, R * 2 - 12, R * 2 - 12); }
      return;
    }
    if (p.spr === 'kunaiZinro') {   // Zinro (Seba 22-11 r2): kunai — hoja de acero, anilla y cinta roja; levemente grande para que se vea
      const g = this.g, ca = Math.cos(p.a), sa = Math.sin(p.a), y = cy - 8;
      for (let i = 1; i <= 3; i++) { g.globalAlpha = 0.5 - i * 0.12; g.fillStyle = PALETA.piedra3; g.fillRect(Math.round(cx - ca * (8 + i * 4)), Math.round(y - sa * (8 + i * 4)), 1, 1); }
      g.globalAlpha = 1;
      const tx = Math.round(cx + ca * 7), ty = Math.round(y + sa * 7), bx = Math.round(cx - ca * 2), by = Math.round(y - sa * 2), hx = Math.round(cx - ca * 6), hy = Math.round(y - sa * 6);
      this.linea(bx, by, tx, ty, PALETA.tinta, 0, 0, 4); this.linea(bx, by, tx, ty, PALETA.piedra2, 0, 0, 2); this.linea(bx, by, tx, ty, PALETA.piedra3, 0, 0, 1);
      this.linea(hx, hy, bx, by, PALETA.tinta, 0, 0, 3); this.linea(hx, hy, bx, by, PALETA.madera1, 0, 0, 1);
      this.ring(Math.round(cx - ca * 8), Math.round(y - sa * 8), 2, PALETA.piedra2, 1, 1);
      const ox = Math.round(cx - ca * 11 + Math.sin(this.time * 30) * sa * 2), oy = Math.round(y - sa * 11 - Math.sin(this.time * 30) * ca * 2);
      g.fillStyle = PALETA.carmesi1; g.fillRect(ox - 1, oy, 2, 1); g.fillRect(ox, oy + 1, 1, 1);
      g.fillStyle = PALETA.pergamino2; g.fillRect(tx, ty, 1, 1);
      return;
    }
    if (p.spr === 'boleaZinro' || p.spr === 'voleaZinro') {   // Zinro: boleadora girando (la de la Volea, con energía azul)
      const gr = p.spr === 'voleaZinro', ca = Math.cos(p.a), sa = Math.sin(p.a);
      if (gr) for (let i = 1; i <= 4; i++) { this.g.globalAlpha = 0.5 - i * 0.1; this.g.fillStyle = PALETA.acero2; this.g.fillRect(Math.round(cx - ca * i * 5), Math.round(cy - 8 - sa * i * 5), 2, 2); }
      this.g.globalAlpha = 1; this.boleadora(cx, cy - 8, this.time * (gr ? 18.75 : 25), gr); return;   // Seba (22-11 r3): gira 25% más lento
    }
    if (p.spr === 'cartaVario') { this.cartaVarioProj(cx, cy, p.a); return; }
    if (p.spr === 'dagaUlti') {
      // Daga del Secreto Templario: empuñadura oscura, hoja color magenta (carmesí claro con filo magia), punta blanca y estela
      const g = this.g, ca = Math.cos(p.a), sa = Math.sin(p.a), y = cy - 6;
      for (let i = 1; i <= 4; i++) if ((i + Math.floor(this.time * 30)) % 2) { g.fillStyle = PALETA.magia; g.fillRect(Math.round(cx - ca * (12 + i * 4)), Math.round(y - sa * (12 + i * 4)), 1, 1); }
      const bx = Math.round(cx - ca * 12), by = Math.round(y - sa * 12), mx = Math.round(cx - ca * 8), my = Math.round(y - sa * 8);
      this.linea(bx, by, cx, y, PALETA.tinta, 0, 0, 5);
      this.linea(bx, by, mx, my, PALETA.noche, 0, 0, 2);
      this.linea(mx, my, cx, y, PALETA.carmesi2, 0, 0, 3);
      this.linea(mx, my, cx, y, PALETA.magia, 0, 0, 1);
      this.linea(Math.round(mx - sa * 3), Math.round(my + ca * 3), Math.round(mx + sa * 3), Math.round(my - ca * 3), PALETA.tinta, 0, 0, 2);
      g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 1, y - 1, 2, 2);
      return;
    }
    if (p.spr === 'esquirlaAnya') {   // Anya: halo helado que late
      const g = this.g, k = 0.5 + 0.5 * Math.sin(this.time * 16 + p.id), hx = cx - Math.round(Math.cos(p.a) * 3), hy = cy - 4 - Math.round(Math.sin(p.a) * 3);
      g.globalAlpha = 0.3 + 0.15 * k; this.bolaPixel(hx, hy, 8, PALETA.marea2); g.globalAlpha = 0.5 + 0.2 * k; this.bolaPixel(hx, hy, 4, PALETA.acero2); g.globalAlpha = 1;
    }
    if (p.spr === 'dardoSuenoBuki') {   // Buki (r2): halo verde-violeta que late y burbujitas de sueño
      const g = this.g, k = 0.5 + 0.5 * Math.sin(this.time * 16 + p.id), hx = cx - Math.round(Math.cos(p.a) * 3), hy = cy - 4 - Math.round(Math.sin(p.a) * 3);
      g.globalAlpha = 0.3 + 0.15 * k; this.bolaPixel(hx, hy, 9, PALETA.magia); g.globalAlpha = 0.5 + 0.2 * k; this.bolaPixel(hx, hy, 5, PALETA.espectro2); g.globalAlpha = 1;
    }
    if (p.spr === 'flechaElfica') {   // Seba (10-11, V5.7): flechas de la Ascensión élfica con halo dorado (como el estado), para que resalten en el mapa
      const g = this.g, k = 0.5 + 0.5 * Math.sin(this.time * 18 + p.id), hx = cx - Math.round(Math.cos(p.a) * 3), hy = cy - 4 - Math.round(Math.sin(p.a) * 3);
      g.globalAlpha = 0.28 + 0.14 * k; this.bolaPixel(hx, hy, 9, PALETA.oro1); g.globalAlpha = 0.45 + 0.2 * k; this.bolaPixel(hx, hy, 6, PALETA.oro2); g.globalAlpha = 1;
    }
    let s;
    if (p.spr === 'flecha') s = flechaRotada(idxAng(p.a));
    else if (p.spr === 'flechaElfica') s = flechaRotada(idxAng(p.a), _FLECHA_ELFICA);
    else if (p.spr === 'flechaOro') s = flechaRotada(idxAng(p.a), _FLECHA_ORO);
    else if (p.spr === 'virote') s = flechaRotada(idxAng(p.a), _FLECHA_VIROTE);
    else if (p.spr === 'flechaBosque') s = flechaRotada(idxAng(p.a), _FLECHA_BOSQUE);
    else if (p.spr === 'dardoBuki') s = flechaRotada(idxAng(p.a), { e: '4', W: 'O', 3: 'l' });   // Buki (r2): dardo de bambú con plumas de hoja
    else if (p.spr === 'esquirlaAnya' || p.spr === 'esquirlaBasicaAnya' || p.spr === 'fragmentoAnya') s = this.proyAnya(p, cx, cy);
    else if (p.spr === 'paginaClare') s = this.proyClare(p);   // Clare: página dorada del grimorio   // Anya (r2): esquirla dentada, gema y fragmentos
    else if (p.spr === 'dardoSuenoBuki') s = flechaRotada(idxAng(p.a), { e: 'u', W: 'D', 3: 'h' });   // Buki (r2): dardo de sueño
    else if (p.spr === 'corazonVarioChico') s = otro('corazonVario', Math.floor(this.time * 8));   // Seba (05-11): corazones laterales 20% más chicos
    else s = otro(p.spr, Math.floor(this.time * 8));
    // Estela: puntos detrás del proyectil, en el color de su tipo
    const col = { cartaVario: PALETA.magenta2, corazonVario: PALETA.magenta2, corazonVarioChico: PALETA.magenta2, flecha: PALETA.pergamino2, flechaBosque: PALETA.bosque2, flechaElfica: PALETA.oro2, virote: PALETA.pergamino1, sombra: PALETA.magia,
      humoSmok: PALETA.piedra0, orbeBambaa: PALETA.magia, orbeFuego: PALETA.antorcha, orbeSangre: PALETA.carmesi2, orbeAgua: PALETA.marea2, bolaFuego: PALETA.antorcha, piedra: PALETA.piedra3, rocaGrande: PALETA.piedra3, rayoBola: PALETA.acero2, rayoHenrik: PALETA.oro2, dardoBuki: PALETA.pergamino1, dardoSuenoBuki: PALETA.espectro2, chispaButler: PALETA.oro2, rayoBolaCargada: PALETA.oro2, trueno: PALETA.acero2, telaGancho: PALETA.pergamino2, petaloGaia: PALETA.magia, ganchoShai: PALETA.acero2, discoGaia: PALETA.carmesi2, grillete: PALETA.antorcha, esquirlaAnya: PALETA.acero2, esquirlaBasicaAnya: PALETA.marea2, fragmentoAnya: PALETA.acero2, paginaClare: PALETA.oro2 }[p.spr] || PALETA.pergamino2;
    const ca = Math.cos(p.a), sa = Math.sin(p.a);
    for (let i = 1; i <= 5; i++) {
      if (i > 3 && (Math.floor(this.time * 20) + i) % 2) continue;
      const tx = Math.round(cx - ca * (4 + i * 3)), ty = Math.round(cy - 4 - sa * (4 + i * 3));
      this.g.fillStyle = PALETA.tinta; this.g.fillRect(tx - 1, ty - 1, 3, 3);
      this.g.fillStyle = col; this.g.fillRect(tx, ty, i < 3 ? 2 : 1, i < 3 ? 2 : 1);
    }
    if (p.spr === 'rocaGrande') { this.g.fillStyle = PALETA.tinta; this.g.globalAlpha = 0.35; this.g.fillRect(cx - 6, cy + 6, 12, 3); this.g.globalAlpha = 1; }   // sombra en el suelo
    const esc = p.spr === 'corazonVarioChico' ? 1.6 : 2;
    this.g.drawImage(s, Math.round(cx - s.width * esc / 2), Math.round(cy - s.height * esc / 2 - 4), Math.round(s.width * esc), Math.round(s.height * esc));
  }

  drawFx(dt) {
    const g = this.g;
    for (const f of this.fx) {
      f.age += dt;
      const t = f.age / f.dur;
      if (t >= 1) continue;
      g.globalAlpha = 1;   // Seba (11-11, V6.1): ningún efecto deja su transparencia puesta para el siguiente
      if (f.k === 'slash' && f.id !== undefined && f.h !== 'trelgon') { const o = this.prevPos.get(f.id); if (o && Math.hypot(o.x - f.x, o.y - f.y) < 120) { f.x = o.x; f.y = o.y; } }   // el corte acompaña a quien lo da
      const cx = this.gx(f.x || 0), cy = this.gy(f.y || 0);
      const colJ = f.c === 'morado' ? PALETA.magia : f.c !== undefined && f.c >= 0 && COLOR_JUGADOR[f.c] ? CHAR[COLOR_JUGADOR[f.c].z] : PALETA.pergamino2;
      this._agua = !!f.agua;
      if (this.fxMaya(f, t, cx, cy)) continue;   
      if (this.fxHenrik(f, t, cx, cy)) continue;   // Henrik
      if (this.fxBuki(f, t, cx, cy)) continue;   // Buki
      if (this.fxAnya(f, t, cx, cy)) continue;   // Anya
      if (this.fxClare(f, t, cx, cy)) continue;   // Clare
      if (this.fxParts(f, t, cx, cy)) continue;   // Parts
      if (this.fxMop && this.fxMop(f, t, cx, cy)) continue;   // Mop
      if (this.fxRonin(f, t, cx, cy)) continue;   // Ronin
      if (this.fxAracnida(f, t, cx, cy)) continue;   // Aracnida: colmillos gigantes   // Maya (Seba 10-12)
      switch (f.k) {
        case 'slash': {
          // Golpes característicos por héroe (Seba 28-10)
          if (f.h === 'vatrius') {
            // Vatrius: estocada de rapiera — línea de plata que se estira y una media luna carmesí que la sigue
            const ca = Math.cos(f.a), sa = Math.sin(f.a), L = Math.round(f.r * ESC * Math.min(1, t * 3.5)) + 8, x0 = cx + Math.round(ca * 6), y0 = cy - 6 + Math.round(sa * 4);
            g.globalAlpha = t > 0.6 ? (1 - t) / 0.4 : 1;
            const R0 = Math.round(f.r * ESC * 0.8), e = Math.min(1, t * 2.5);
            this.arc(cx, cy - 4, R0, f.a - 0.9 + e * 0.5, f.a + 0.2 * e, PALETA.carmesi0, 3);
            this.arc(cx, cy - 4, R0, f.a - 0.6 + e * 0.5, f.a + 0.2 * e, PALETA.carmesi1, 2);
            this.arc(cx, cy - 4, R0 + 1, f.a - 0.2 + e * 0.4, f.a + 0.2 * e, PALETA.carmesi2, 1);
            this.linea(x0, y0, x0 + Math.round(ca * L), y0 + Math.round(sa * L * 0.8), PALETA.tinta, 0, 0, 3);
            this.linea(x0, y0, x0 + Math.round(ca * L), y0 + Math.round(sa * L * 0.8), PALETA.acero2, 0, 0, 1);
            g.fillStyle = PALETA.pergamino2; g.fillRect(x0 + Math.round(ca * L) - 1, y0 + Math.round(sa * L * 0.8) - 1, 2, 2);
            g.globalAlpha = 1;
            break;
          }
          if (f.h === 'om') {   // Om: martillazo — onda de polvo, piedritas y destello dorado donde pega
            const D = Math.round(f.r * ESC) + 2, x = cx + Math.round(Math.cos(f.a) * D), y = cy + Math.round(Math.sin(f.a) * D * 0.7);
            g.globalAlpha = 1 - t; this.ring(x, y, Math.round(3 + t * 12), PALETA.piedra3, 1, 2); if (t < 0.4) { this.bolaPixel(x, y - 2, 4, PALETA.oro2); }
            for (let i = 0; i < 6; i++) { const b = f.a + (i - 2.5) * 0.6, d = 4 + t * 12; g.fillStyle = i % 2 ? PALETA.piedra2 : PALETA.oro1; g.fillRect(Math.round(x + Math.cos(b) * d), Math.round(y - 3 + Math.sin(b) * d * 0.6 - Math.sin(Math.PI * t) * 5), 2, 2); }
            g.globalAlpha = 1; break;
          }
          if (f.h === 'kaio' || f.h === 'bipper') {   // Kaio: impacto de energía al final del puño / Bipper: onda de polvo del puñetazo del robot
            const D = Math.round(f.r * ESC) + 2, x = cx + Math.round(Math.cos(f.a) * D), y = cy - 8 + Math.round(Math.sin(f.a) * D * 0.7), kio = f.h === 'kaio';
            if (t > 0.25) { const k = (t - 0.25) / 0.75; g.globalAlpha = 1 - k; this.ring(x, y, 2 + Math.round(k * 6), kio ? PALETA.marea2 : PALETA.piedra3, 1, 1); for (let i = 0; i < 6; i++) { const b = f.a + (i - 2.5) * 0.5, d = 3 + k * 8; g.fillStyle = kio ? (i % 2 ? PALETA.oro2 : PALETA.marea2) : (i % 2 ? PALETA.piedra3 : PALETA.pergamino1); g.fillRect(Math.round(x + Math.cos(b) * d), Math.round(y + Math.sin(b) * d), 1, 1); } g.globalAlpha = 1; }
            break;
          }
          if (f.h === 'ann') {   // Ann: paraguazo — arco azul con borde de encaje
            const R = Math.round(f.r * ESC) + 2, e = Math.min(1, t * 3.5), a0 = f.a - 0.9, a1 = a0 + 1.8 * e, yc = cy - 8;
            g.globalAlpha = Math.min(1, (1 - t) * 2); this.arc(cx, yc, R, a0, a1, PALETA.tinta, 3); this.arc(cx, yc, R, a0, a1, PALETA.acero1, 1); this.arc(cx, yc, R + 2, a0, a1, PALETA.pergamino2, 1); g.globalAlpha = 1;
            break;
          }
          if (f.h === 'zinro') {   // Zinro: cuchillada corta
            const R = Math.round(f.r * ESC), e = Math.min(1, t * 4), a0 = f.a - 0.8, a1 = a0 + 1.6 * e, yc = cy - 8;
            g.globalAlpha = Math.min(1, (1 - t) * 2); this.arc(cx, yc, R, a0, a1, PALETA.tinta, 2); this.arc(cx, yc, R, a0, a1, PALETA.piedra3, 1); g.globalAlpha = 1;
            break;
          }
          if (f.h === 'rin') {   // Rin: estocada de rapiera (línea fina con brillo magenta)
            const L = Math.round(f.r * ESC) + 6, e = Math.min(1, t * 6), ca = Math.cos(f.a), sa = Math.sin(f.a), yc = cy - 8;
            g.globalAlpha = Math.min(1, (1 - t) * 1.6);
            this.linea(cx, yc, Math.round(cx + ca * L * e), Math.round(yc + sa * L * e), PALETA.magenta1, 0, 0, 2); this.linea(cx, yc, Math.round(cx + ca * L * e), Math.round(yc + sa * L * e), PALETA.pergamino2, 0, 0, 1);
            if (e >= 1 && t < 0.5) this.destelloLuz(cx + ca * L, yc + sa * L, 2);
            g.globalAlpha = 1;
            break;
          }
          if (f.h === 'golagore') {
            // Golagore (Seba 13-11): hachazo de arriba hacia abajo — el filo cae como una estela de magma y revienta el suelo frente a él
            const R = Math.round(f.r * ESC * 0.85), ix = Math.round(cx + Math.cos(f.a) * R), iy = Math.round(cy + Math.sin(f.a) * R * 0.8 + 2);
            if (t > 0.42 && t < 0.66) {   // la caída
              const e = Math.min(1, (t - 0.42) / 0.2), y0 = iy - 34, y1 = Math.round(y0 + 34 * e);
              this.linea(ix, y0, ix, y1, PALETA.tinta, 0, 0, 5); this.linea(ix, y0 + 6, ix, y1, PALETA.carmesi1, 0, 0, 3); this.linea(ix, Math.max(y0, y1 - 14), ix, y1, PALETA.antorcha, 0, 0, 3); this.linea(ix, Math.max(y0, y1 - 6), ix, y1, PALETA.oro2, 0, 0, 1);
            }
            if (t >= 0.6) {   // el impacto
              const e = (t - 0.6) / 0.4, a1 = 1 - e;
              if (e < 0.3) this.bolaPixel(ix, iy, Math.round(5 * (1 - e / 0.3)), PALETA.oro2);
              g.globalAlpha = a1;
              this.ring(ix, iy, Math.round(4 + 13 * Math.min(1, e * 1.6)), PALETA.tinta, 1, 3); this.ring(ix, iy, Math.round(4 + 13 * Math.min(1, e * 1.6)), PALETA.antorcha, 1, 1);
              for (let i = 0; i < 5; i++) { const b = i * TAU / 5 + 0.4, L = 12 * Math.min(1, e * 3); this.linea(ix, iy, Math.round(ix + Math.cos(b) * L), Math.round(iy + Math.sin(b) * L * 0.6), PALETA.antorcha, 2, i, 1); }
              for (let i = 0; i < 5; i++) { const b = Math.PI + i * Math.PI / 4, d = 5 + e * 12; this.bolaPixel(Math.round(ix + Math.cos(b) * d), Math.round(iy + Math.sin(b) * d * 0.4 - 1), 2 - (i % 2), PALETA.piedra2); }
              g.globalAlpha = 1;
              for (let i = 0; i < 3; i++) { const b = -Math.PI * (0.25 + i * 0.25), d = e * 14; this.rocaGol(ix + Math.cos(b) * d, iy - 3 + Math.sin(b) * d + e * e * 14, 1); }
            }
            break;
          }
          if (f.h === 'azka' || f.h === 'takichi') {   // Azka: tajo de katana — media luna rosada con filo blanco y un pétalo que salta (Takichi, Seba 09-12: la misma en morado)
            const tk = f.h === 'takichi', C1 = tk ? PALETA.vacio2 : PALETA.magenta1, C2 = tk ? PALETA.magia : PALETA.magenta2;
            const lado = f.lado ? -1 : 1, R = Math.round(f.r * ESC) + 3, yc = cy - 6, abre = Math.min(1, t * 3.2), sale = Math.max(0, (t - 0.45) / 0.55);
            const a0 = f.a - lado * 1.1, a1 = f.a + lado * 1.1, am = a0 + (a1 - a0) * abre;
            for (const [rr, col, gro] of [[R + 2, PALETA.tinta, 3], [R + 1, C1, 2], [R, C2, 2], [R - 1, PALETA.pergamino2, 1]]) {
              let px0 = null, py0 = null;
              for (let k = 0; k <= 12; k++) {
                const b = a0 + (am - a0) * k / 12, ww = Math.sin(Math.PI * k / 12), rad = rr - (1 - ww) * 4;
                if (k / 12 < sale) { px0 = null; continue; }
                const x = Math.round(cx + Math.cos(b) * rad), y = Math.round(yc + Math.sin(b) * rad * 0.85);
                if (px0 !== null) this.linea(px0, py0, x, y, col, 0, 0, Math.max(1, Math.round(gro * (0.5 + ww * 0.7))));
                px0 = x; py0 = y;
              }
            }
            g.fillStyle = C2; g.fillRect(Math.round(cx + Math.cos(am) * (R + 5 + t * 6)), Math.round(yc + Math.sin(am) * (R + 5) * 0.85 - t * 6), 2, 1);
            g.globalAlpha = 1; break;
          }
          if (f.h === 'kazaro') {   // Kazaro (Seba 28-11): media luna azul con filo blanco y chispas de fuego azul (como la de Hazak)
            const lado = f.lado ? -1 : 1, R = Math.round(f.r * ESC) + 4, yc = cy - 6, abre = Math.min(1, t * 3), sale = Math.max(0, (t - 0.45) / 0.55);
            const a0 = f.a - lado * 1.0, a1 = f.a + lado * 1.0, am = a0 + (a1 - a0) * abre;
            for (const [rr, col, gro] of [[R + 2, PALETA.tinta, 4], [R + 1, PALETA.acero0, 3], [R, PALETA.acero2, 3], [R - 1, PALETA.pergamino2, 1]]) {
              let px0 = null, py0 = null;
              for (let k = 0; k <= 12; k++) {
                const b = a0 + (am - a0) * k / 12, ww = Math.sin(Math.PI * k / 12), rad = rr - (1 - ww) * 4;
                if (k / 12 < sale) { px0 = null; continue; }
                const x = Math.round(cx + Math.cos(b) * rad), y = Math.round(yc + Math.sin(b) * rad * 0.85);
                if (px0 !== null) this.linea(px0, py0, x, y, col, 0, 0, Math.max(1, Math.round(gro * (0.5 + ww * 0.7))));
                px0 = x; py0 = y;
              }
            }
            for (let i = 0; i < 4; i++) { const b = am + (i - 1.5) * 0.25 * lado, d = R + 3 + t * 8; g.fillStyle = i % 2 ? PALETA.acero2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(yc + Math.sin(b) * d * 0.85), 1, 1); }
            g.globalAlpha = 1; break;
          }
          if (f.h === 'hazak') {   // Hazak (Seba 27-11 r2): tajo de cimitarra — media luna roja encendida con filo blanco y chispas
            const lado = f.lado ? -1 : 1, R = Math.round(f.r * ESC) + 4, yc = cy - 6, abre = Math.min(1, t * 3), sale = Math.max(0, (t - 0.45) / 0.55);
            const a0 = f.a - lado * 1.15, a1 = f.a + lado * 1.15, am = a0 + (a1 - a0) * abre;
            for (const [rr, col, gro] of [[R + 2, PALETA.tinta, 4], [R + 1, PALETA.carmesi0, 3], [R, PALETA.carmesi2, 3], [R - 1, PALETA.pergamino2, 1]]) {
              let px0 = null, py0 = null;
              for (let k = 0; k <= 12; k++) {
                const b = a0 + (am - a0) * k / 12, ww = Math.sin(Math.PI * k / 12), rad = rr - (1 - ww) * 4;
                if (k / 12 < sale) { px0 = null; continue; }
                const x = Math.round(cx + Math.cos(b) * rad), y = Math.round(yc + Math.sin(b) * rad * 0.85);
                if (px0 !== null) this.linea(px0, py0, x, y, col, 0, 0, Math.max(1, Math.round(gro * (0.5 + ww * 0.7))));
                px0 = x; py0 = y;
              }
            }
            for (let i = 0; i < 4; i++) { const b = am + (i - 1.5) * 0.25 * lado, d = R + 3 + t * 8; g.fillStyle = i % 2 ? PALETA.carmesi2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(yc + Math.sin(b) * d * 0.85), 1, 1); }
            g.globalAlpha = 1; break;
          }
          if (f.h === 'kiro') {
            // Kiro: tajo de cimitarra — media luna color arena (crema, blanco al filo, ocre atrás) con líneas de velocidad y granos de arena
            const lado = f.lado ? -1 : 1, R = Math.round(f.r * ESC) + 4, yc = cy - 6, abre = Math.min(1, t * 3), sale = Math.max(0, (t - 0.45) / 0.55);
            const a0 = f.a - lado * 1.15, a1 = f.a + lado * 1.15, am = a0 + (a1 - a0) * abre;
            const capas = [[R + 2, PALETA.tinta, 4], [R + 1, CHAR.m, 3], [R, CHAR.P, 3], [R - 1, CHAR.q, 1]];
            for (const [rr, col, gro] of capas) {
              let px0 = null, py0 = null;
              for (let k = 0; k <= 12; k++) {
                const b = a0 + (am - a0) * k / 12, ww = Math.sin(Math.PI * k / 12), rad = rr - (1 - ww) * 4;
                if (k / 12 < sale) { px0 = null; continue; }
                const x = Math.round(cx + Math.cos(b) * rad), y = Math.round(yc + Math.sin(b) * rad * 0.85);
                if (px0 !== null) this.linea(px0, py0, x, y, col, 0, 0, Math.max(1, Math.round(gro * (0.5 + ww * 0.7))));
                px0 = x; py0 = y;
              }
            }
            for (let i = 0; i < 6; i++) { const b = a0 + (am - a0) * hash(i, f.x | 0, 7), d = R + 3 + t * 10; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? CHAR.P : CHAR.p; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(yc + Math.sin(b) * d * 0.85), 1, 1); }
            g.globalAlpha = 1;
            break;
          }
          if (f.h === 'zel') {
            // Zel: zarpazo interdimensional — tres desgarros paralelos en el aire que abren el vacío (borde rosa, fondo morado oscuro),
            // con chispas que el desgarro se traga; se cierran al final. Alterna la diagonal en cada golpe.
            const lado = f.lado ? -1 : 1, R = Math.round(f.r * ESC), ca = Math.cos(f.a), sa = Math.sin(f.a), yc = cy - 6;
            const mx = cx + ca * R * 0.62, my = yc + sa * R * 0.62, L = R * 0.95;
            const da = f.a + Math.PI / 2 + lado * 0.55, dx = Math.cos(da), dy = Math.sin(da);
            const abre = Math.min(1, t * 3.2), cierra = t > 0.55 ? 1 - (t - 0.55) / 0.45 : 1;
            for (let i = 0; i < 3; i++) {
              const off = (i - 1) * 5, ox = mx + ca * off, oy = my + sa * off, Li = L * (i === 1 ? 1 : 0.78);
              const k = Math.max(0, Math.min(1, abre * 1.3 - i * 0.15));
              if (k <= 0) continue;
              const x0 = Math.round(ox - dx * Li / 2), y0 = Math.round(oy - dy * Li / 2), x1 = Math.round(ox - dx * Li / 2 + dx * Li * k), y1 = Math.round(oy - dy * Li / 2 + dy * Li * k);
              const w = Math.max(1, Math.round(4 * cierra));
              g.globalAlpha = Math.min(1, cierra * 1.4);
              this.linea(x0, y0, x1, y1, PALETA.tinta, 0, 0, w + 2);
              this.linea(x0, y0, x1, y1, PALETA.magenta1, 0, 0, w + 1);
              this.linea(x0, y0, x1, y1, PALETA.vacio0, 0, 0, Math.max(1, w - 1));
              if (cierra > 0.5) this.linea(Math.round((x0 + x1) / 2 - dx * 2), Math.round((y0 + y1) / 2 - dy * 2), Math.round((x0 + x1) / 2 + dx * 2), Math.round((y0 + y1) / 2 + dy * 2), PALETA.magenta2, 0, 0, 1);
              g.fillStyle = PALETA.pergamino2; g.fillRect(x1, y1, 1, 1);
            }
            g.globalAlpha = 1;
            for (let i = 0; i < 7; i++) {   // chispas que el desgarro se traga
              const b = hash(i, f.x | 0, f.y | 0) * TAU, d0 = 6 + hash(i, 3, f.y | 0) * 10, d = d0 * (1 - t);
              g.globalAlpha = 1 - t; g.fillStyle = i % 3 === 0 ? PALETA.magenta2 : i % 3 === 1 ? PALETA.vacio2 : PALETA.magia;
              g.fillRect(Math.round(mx + Math.cos(b) * d), Math.round(my + Math.sin(b) * d * 0.8), 1, 1);
            }
            g.globalAlpha = 1;
            break;
          }
          if (f.h === 'aldor') {
            // Aldor: martillazo pesado — media luna ancha de polvo y piedra que baja con fuerza, golpe seco al final con astillas de roca
            const lado = f.lado ? -1 : 1, R0 = Math.round(f.r * ESC) + 3, e = 1 - Math.pow(1 - Math.min(1, t * 2.2), 3), yc = cy - 6;
            const a0 = f.a - lado * 1.2, head = a0 + lado * 2.4 * e, cola = a0 + lado * Math.max(0, 2.4 * e - 1.3);
            const [lo, hi] = lado > 0 ? [cola, head] : [head, cola];
            g.globalAlpha = t > 0.6 ? (1 - t) / 0.4 : 1;
            this.arc(cx, yc, R0, lo, hi, PALETA.tinta, 6); this.arc(cx, yc, R0, lo, hi, PALETA.madera1, 4);
            this.arc(cx, yc, R0, lado > 0 ? Math.max(lo, head - 0.8) : head, lado > 0 ? head : Math.min(hi, head + 0.8), PALETA.piedra2, 3);
            this.arc(cx, yc, R0 + 2, lado > 0 ? Math.max(lo, head - 0.4) : head, lado > 0 ? head : Math.min(hi, head + 0.4), PALETA.pergamino1, 1);
            const hx2 = Math.round(cx + Math.cos(head) * R0), hy2 = Math.round(yc + Math.sin(head) * R0);
            g.fillStyle = PALETA.tinta; g.fillRect(hx2 - 4, hy2 - 4, 9, 9); g.fillStyle = PALETA.piedra2; g.fillRect(hx2 - 3, hy2 - 3, 7, 7); g.fillStyle = PALETA.piedra3; g.fillRect(hx2 - 3, hy2 - 3, 7, 1); g.fillStyle = PALETA.oro1; g.fillRect(hx2, hy2 - 1, 1, 3);
            if (t > 0.45) for (let i = 0; i < 6; i++) { const b = f.a + (i - 2.5) * 0.35, d = R0 + (t - 0.45) * 40, k2 = (t - 0.45) / 0.55; g.fillStyle = i % 2 ? PALETA.piedra2 : PALETA.madera2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(yc + Math.sin(b) * d - Math.sin(Math.PI * k2) * 8), 2, 2); }
            g.globalAlpha = 1;
            break;
          }
          if (f.h === 'lei') {
            // Lei: barrido del abanico abierto — una media luna de viento celeste que se abre, con la punta del abanico al frente
            // y rizos de viento que se sueltan al final. Alterna de lado en cada golpe.
            const lado = f.lado ? -1 : 1, R0 = Math.round(f.r * ESC * 0.9) + 2, e = 1 - Math.pow(1 - Math.min(1, t * 2.6), 3);
            const a0 = f.a - lado * 1.15, head = a0 + lado * 2.3 * e, cola = a0 + lado * Math.max(0, 2.3 * e - 1.5), yc = cy - 5;
            const [lo, hi] = lado > 0 ? [cola, head] : [head, cola];
            g.globalAlpha = t > 0.6 ? (1 - t) / 0.4 : 1;
            this.arc(cx, yc, R0, lo, hi, PALETA.tinta, 4);
            this.arc(cx, yc, R0, lo, hi, PALETA.acero0, 3);
            this.arc(cx, yc, R0 - 1, lado > 0 ? Math.max(lo, head - 0.9) : head, lado > 0 ? head : Math.min(hi, head + 0.9), PALETA.acero1, 2);
            this.arc(cx, yc, R0 + 1, lado > 0 ? Math.max(lo, head - 0.45) : head, lado > 0 ? head : Math.min(hi, head + 0.45), PALETA.acero2, 1);
            this.arc(cx, yc, R0 - 4, lado > 0 ? Math.max(lo, head - 0.6) : head, lado > 0 ? head : Math.min(hi, head + 0.6), PALETA.pergamino2, 1);
            const hx2 = Math.round(cx + Math.cos(head) * R0), hy2 = Math.round(yc + Math.sin(head) * R0);
            this.abanicoGiro(hx2, hy2, 4, head + lado * Math.PI / 2);
            if (t > 0.35) for (let i = 0; i < 3; i++) { const b = f.a + (i - 1) * 0.5, d = R0 + 3 + (t - 0.35) * 30; this.arc(Math.round(cx + Math.cos(b) * d), Math.round(yc + Math.sin(b) * d), 2, this.time * 12 + i, this.time * 12 + i + 4, PALETA.acero2, 1); }
            g.globalAlpha = 1;
            break;
          }
          if (f.h === 'ash') {
            // Ash: puñetazo con estela de fuego; cada 3er golpe, una patada en media luna baja
            const ca = Math.cos(f.a), sa = Math.sin(f.a);
            g.globalAlpha = t > 0.6 ? (1 - t) / 0.4 : 1;
            if (f.patada) {
              const R0 = Math.round(f.r * ESC * 0.85), e = 1 - Math.pow(1 - Math.min(1, t * 2.4), 3), a0 = f.a - 1.1, head = a0 + 2.2 * e;
              this.arc(cx, cy - 1, R0, Math.max(a0, head - 1.6), head, PALETA.tinta, 4);
              this.arc(cx, cy - 1, R0, Math.max(a0, head - 1.6), head, PALETA.carmesi1, 2);
              this.arc(cx, cy - 1, R0 - 1, Math.max(a0, head - 0.9), head, PALETA.antorcha, 2);
              this.arc(cx, cy - 1, R0, Math.max(a0, head - 0.4), head, PALETA.oro2, 1);
              const hx2 = Math.round(cx + Math.cos(head) * R0), hy2 = Math.round(cy - 1 + Math.sin(head) * R0);
              g.fillStyle = PALETA.tinta; g.fillRect(hx2 - 2, hy2 - 2, 5, 4); g.fillStyle = PALETA.pergamino1; g.fillRect(hx2 - 1, hy2 - 1, 3, 2);   // el pie
            } else {
              const L = Math.round((f.r + 8) * ESC * Math.min(1, t * 3.2)), y0 = cy - 7, x2 = Math.round(cx + ca * L), y2 = Math.round(y0 + sa * L);
              this.linea(cx, y0, x2, y2, PALETA.tinta, 0, 0, 4);
              this.linea(cx, y0, x2, y2, t < 0.3 ? PALETA.oro2 : PALETA.antorcha, 0, 0, 2);
              g.fillStyle = PALETA.tinta; g.fillRect(x2 - 2, y2 - 2, 5, 5); g.fillStyle = PALETA.pergamino1; g.fillRect(x2 - 1, y2 - 1, 3, 3);   // el puño
              if (t > 0.3) for (let i = 0; i < 4; i++) { const x = Math.round(x2 + (hash(i, f.x | 0, 7) - 0.5) * 9), y = Math.round(y2 + (hash(i, 3, f.y | 0) - 0.5) * 7 - t * 9); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(x, y, 1, 1); }
            }
            g.globalAlpha = 1;
            break;
          }
          if (f.h === 'ashFenix') {
            // Ash: destello de fénix — un ave de fuego que sale del puño y se abre al llegar
            const ca = Math.cos(f.a), sa = Math.sin(f.a), e = 1 - Math.pow(1 - Math.min(1, t * 2.6), 2), L = Math.round(f.r * ESC * e), y0 = cy - 7;
            const x2 = Math.round(cx + ca * L), y2 = Math.round(y0 + sa * L);
            g.globalAlpha = t > 0.65 ? (1 - t) / 0.35 : 1;
            this.linea(cx, y0, x2, y2, PALETA.tinta, 0, 0, 5);
            this.linea(cx, y0, x2, y2, PALETA.carmesi1, 0, 0, 3);
            this.linea(Math.round(cx + (x2 - cx) * 0.4), Math.round(y0 + (y2 - y0) * 0.4), x2, y2, PALETA.antorcha, 0, 0, 2);
            const ab = 6 + Math.round(4 * Math.sin(this.time * 30));
            for (const s2 of [-1, 1]) {   // alas en V
              const wa = f.a + Math.PI + s2 * 0.8, wx = Math.round(x2 + Math.cos(wa) * ab), wy = Math.round(y2 + Math.sin(wa) * ab);
              this.linea(x2, y2, wx, wy, PALETA.tinta, 0, 0, 4); this.linea(x2, y2, wx, wy, PALETA.oro2, 0, 0, 2);
            }
            g.fillStyle = PALETA.pergamino2; g.fillRect(x2 - 1, y2 - 1, 3, 3);
            for (let i = 0; i < 6; i++) { const d = L * hash(i, 4, f.x | 0), x = Math.round(cx + ca * d + (hash(i, 6, 2) - 0.5) * 6), y = Math.round(y0 + sa * d - t * 10 * hash(i, 1, 1)); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(x, y, 1, 1); }
            g.globalAlpha = 1;
            break;
          }
          if (f.h === 'nephilim') {
            // Nephilim: puñetazo con estelas verdes
            const ca = Math.cos(f.a), sa = Math.sin(f.a), L = Math.round(f.r * ESC * Math.min(1, t * 3)), y0 = cy - 8;
            g.globalAlpha = t > 0.6 ? (1 - t) / 0.4 : 1;
            for (const o of [-4, 0, 4]) {
              const ox = Math.round(-sa * o), oy = Math.round(ca * o), x2 = Math.round(cx + ox + ca * L), y2 = Math.round(y0 + oy + sa * L);
              this.linea(cx + ox, y0 + oy, x2, y2, PALETA.tinta, 0, 0, o ? 3 : 4);
              this.linea(cx + ox, y0 + oy, x2, y2, o ? PALETA.bosque1 : PALETA.bosque2, 0, 0, o ? 1 : 2);
              if (!o) { g.fillStyle = PALETA.pergamino2; g.fillRect(x2 - 1, y2 - 1, 3, 3); }
            }
            for (let i = 0; i < 4; i++) { const x = Math.round(cx + ca * L + (hash(i, f.x | 0, 2) - 0.5) * 10), y = Math.round(y0 + sa * L + (hash(i, 3, f.y | 0) - 0.5) * 10 - t * 8); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.bosque2; g.fillRect(x, y, 1, 1); }
            g.globalAlpha = 1;
            break;
          }
          if (f.h === 'tenebris' || f.h === 'driiar') {
            const dri = f.h === 'driiar', cOsc = dri ? PALETA.bosque1 : PALETA.bosque1, cMed = dri ? PALETA.oro1 : PALETA.acero1, cLuz = dri ? PALETA.bosque2 : PALETA.acero2;
            // Tenebris: media luna de guadaña — un tajo ancho que barre de un lado al otro (filo blanco adelante,
            // estela de acero que se afina y se vuelve niebla verde) y almas que se desprenden del corte
            const t2 = Math.max(0, (t - 0.12) / 0.88), e = 1 - Math.pow(1 - Math.min(1, t2 * 1.9), 3);
            const R0 = Math.round(f.r * 0.8 * ESC), y0 = cy - 6, W = f.w + 0.5, a0 = f.a - W / 2, head = a0 + W * e;
            if (t < 0.12) {   // anticipación: un destello en la hoja, atrás
              const x = Math.round(cx + Math.cos(a0) * R0), y = Math.round(y0 + Math.sin(a0) * R0);
              g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = PALETA.pergamino2; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3);
              break;
            }
            const fade = t2 > 0.6 ? 1 - (t2 - 0.6) / 0.4 : 1;
            g.globalAlpha = fade;
            const tail = Math.max(a0, head - 2.2);
            // media luna que se afina hacia atrás: gruesa en el filo, delgada en la cola
            this.arc(cx, y0, R0 - 1, tail, head, PALETA.tinta, 2);
            this.arc(cx, y0, R0 - 3, Math.max(tail, head - 1.5), head, PALETA.tinta, 3);
            this.arc(cx, y0, R0 - 5, Math.max(tail, head - 0.8), head, PALETA.tinta, 3);
            this.arc(cx, y0, R0, tail, head, PALETA.bosque1, 1);
            this.arc(cx, y0, R0 - 2, Math.max(tail, head - 1.5), head, cMed, 2);
            this.arc(cx, y0, R0 - 1, Math.max(tail, head - 1.0), head, cLuz, 2);
            this.arc(cx, y0, R0 - 4, Math.max(tail, head - 0.7), head, cLuz, 1);
            this.arc(cx, y0, R0, Math.max(tail, head - 0.5), head, PALETA.pergamino2, 1);
            // punta del filo
            const hx = Math.round(cx + Math.cos(head) * R0), hy = Math.round(y0 + Math.sin(head) * R0);
            if (e < 1) { g.fillStyle = PALETA.pergamino2; g.fillRect(hx - 1, hy - 1, 3, 3); }
            // almas que se desprenden del corte y suben
            for (let i = 0; i < 6; i++) {
              const aa = a0 + W * (0.1 + 0.16 * i); if (aa > head) break;
              const d = R0 + 2 + hash(i, f.x | 0, 7) * 6, sube = Math.round(t2 * (8 + i * 2));
              const x = Math.round(cx + Math.cos(aa) * d), y = Math.round(y0 + Math.sin(aa) * d) - sube;
              g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 4);
              g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.acero2; g.fillRect(x, y, 1, 2);
            }
            g.globalAlpha = 1;
            break;
          }
          if (f.h === 'shai') {
            // Shai (Seba 30-10): estocada de asesina — línea de acero que se clava al frente, imagen residual color magia y un tajo corto
            const ca = Math.cos(f.a), sa = Math.sin(f.a), L = Math.round((f.r + 12) * ESC * Math.min(1, t * 2.2)), y0 = cy - 6;
            const x2 = Math.round(cx + ca * L), y2 = Math.round(y0 + sa * L);
            if (t < 0.7) {
              this.linea(cx, y0, x2, y2, PALETA.tinta, 0, 0, 4);
              this.linea(cx, y0, x2, y2, t < 0.35 ? PALETA.pergamino2 : PALETA.acero2, 0, 0, 2);
              g.globalAlpha = 0.6; this.linea(Math.round(cx - sa * 3), Math.round(y0 + ca * 3), Math.round(x2 - sa * 3), Math.round(y2 + ca * 3), PALETA.magia, 0, 0, 1); g.globalAlpha = 1;
            }
            if (t > 0.25) {   // tajo corto en la punta
              const R0 = 6, a0 = f.a + Math.PI / 2;
              this.linea(Math.round(x2 + Math.cos(a0) * R0), Math.round(y2 + Math.sin(a0) * R0), Math.round(x2 - Math.cos(a0) * R0), Math.round(y2 - Math.sin(a0) * R0), PALETA.tinta, 0, 0, 3);
              this.linea(Math.round(x2 + Math.cos(a0) * R0), Math.round(y2 + Math.sin(a0) * R0), Math.round(x2 - Math.cos(a0) * R0), Math.round(y2 - Math.sin(a0) * R0), PALETA.carmesi2, 0, 0, 1);
              for (let i = 0; i < 3; i++) { const sx = Math.round(x2 + (hash(i, f.x | 0, 3) - 0.5) * 12), sy = Math.round(y2 + (hash(i, 5, f.y | 0) - 0.5) * 10 - t * 6); g.fillStyle = PALETA.tinta; g.fillRect(sx - 1, sy - 1, 3, 3); g.fillStyle = i % 2 ? PALETA.magia : PALETA.pergamino2; g.fillRect(sx, sy, 1, 1); }
            }
            break;
          }
          if (f.h === 'trelgon') {
            // Mazazo de Trelgon: el mazo cae desde arriba y deja un cráter con polvo donde pega
            const R0 = (f.r + CONFIG.RADIO_JUGADOR * 0.5) * ESC, ca = Math.cos(f.a), sa = Math.sin(f.a);
            const px = Math.round(cx + ca * R0 * 0.8), py = Math.round(cy + sa * R0 * 0.8);
            const prog = Math.min(1, t * 3), gr = f.gr ? 1.5 : 1;
            if (f.gr) {   // gigante: barrido de media vuelta bien visible
              const rr = Math.round((f.r + CONFIG.RADIO_JUGADOR * 0.6) * ESC), a0 = f.a - f.w / 2, pr = Math.min(1, t * 2.2);
              this.arc(cx, cy - 4, rr, a0, a0 + f.w * pr, PALETA.tinta, 5);
              this.arc(cx, cy - 4, rr, a0, a0 + f.w * pr, t < 0.5 ? PALETA.pergamino2 : PALETA.madera2, 3);
            }
            if (prog < 1) {
              const ax = Math.round(cx + ca * 4), ay = Math.round(cy - 18 * gr);
              const ex = Math.round(ax + (px - ax) * prog), ey = Math.round(ay + (py - ay) * prog);
              if (aBase('trelgon')) { this.linea(ax, ay, ex, ey, PALETA.tinta, 0, 0, Math.round(5 * gr)); this.linea(ax, ay, ex, ey, PALETA.madera2, 0, 0, Math.round(3 * gr)); }
            } else {
              const rr = Math.round((5 + t * 10) * gr);
              this.ring(px, py, rr, PALETA.piedra3, 1 - t, 2);
              for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, d = rr * (0.6 + hash(i, 3, 3) * 0.6); g.fillStyle = PALETA.tinta; g.fillRect(Math.round(px + Math.cos(a) * d) - 1, Math.round(py + Math.sin(a) * d * 0.6) - 1, 3, 3); g.fillStyle = i % 2 ? PALETA.madera2 : PALETA.piedra2; g.fillRect(Math.round(px + Math.cos(a) * d), Math.round(py + Math.sin(a) * d * 0.6), 1, 1); }
            }
            break;
          }
          if (f.h === 'beast' || f.h === 'takichi' || f.h === 'aracnida') {
            const R0 = (f.r + CONFIG.RADIO_JUGADOR * 0.5) * ESC, ca = Math.cos(f.a), sa = Math.sin(f.a);
            const px = Math.round(cx + ca * R0 * 0.75), py = Math.round(cy - 6 + sa * R0 * 0.75);
            const prog = Math.min(1, t * 2.5);
            if (f.h === 'beast') {
              // 3 zarpazos paralelos (rojo y blanco)
              for (let i = -1; i <= 1; i++) {
                const ox = Math.round(-sa * i * 4), oy = Math.round(ca * i * 4);
                const x1 = px + ox - Math.round((ca + sa) * 7), y1 = py + oy - Math.round((sa - ca) * 7);
                const x2 = Math.round(x1 + (ca + sa) * 14 * prog), y2 = Math.round(y1 + (sa - ca) * 14 * prog);
                this.linea(x1, y1, x2, y2, PALETA.tinta, 0, 0, 3); this.linea(x1, y1, x2, y2, i === 0 ? PALETA.pergamino2 : PALETA.carmesi2, 0, 0, 1);
              }
            } else if (f.h === 'takichi') {
              // tajo en X (dos sables), morado y plata
              for (const s of [-1, 1]) {
                const dx = Math.round((ca * 0.7 - sa * s * 0.7) * 11), dy = Math.round((sa * 0.7 + ca * s * 0.7) * 11);
                const x1 = px - dx, y1 = py - dy, x2 = Math.round(px - dx + dx * 2 * prog), y2 = Math.round(py - dy + dy * 2 * prog);
                this.linea(x1, y1, x2, y2, PALETA.tinta, 0, 0, 4); this.linea(x1, y1, x2, y2, s < 0 ? PALETA.magia : PALETA.piedra3, 0, 0, 2);
              }
            } else {
              // Aracnida: dos patas que pican desde los hombros
              for (const s of [-1, 1]) {
                const sx0 = Math.round(cx - sa * s * 7), sy0 = Math.round(cy - 14 + ca * s * 7);
                const ex = Math.round(sx0 + (px - sx0) * prog), ey = Math.round(sy0 + (py - sy0) * prog);
                this.linea(sx0, sy0, ex, ey, PALETA.tinta, 0, 0, 3); this.linea(sx0, sy0, ex, ey, PALETA.magia, 0, 0, 1);
                if (prog >= 1) { g.fillStyle = PALETA.pergamino2; g.fillRect(ex - 1, ey - 1, 2, 2); }
              }
            }
            break;
          }
          const r = Math.round((f.r + CONFIG.RADIO_JUGADOR * 0.6) * ESC);
          const prog = Math.min(1, t * 2.2);
          this.arc(cx, cy - 4, r, f.a - f.w / 2, f.a - f.w / 2 + f.w * prog, f.c === 'morado' ? PALETA.magia : PALETA.pergamino2, f.c === 'morado' ? 2 : 1);
          if (t < 0.6) this.arc(cx, cy - 4, r - 2, f.a - f.w / 2, f.a - f.w / 2 + f.w * prog, f.c === 'morado' ? PALETA.pergamino2 : colJ, 1);
          break;
        }
        case 'mazazo': {
          // Golpe al suelo de los Mazazos: onda de piedra del tamaño de la zona + grietas
          const r = Math.max(20, Math.round(f.r * ESC * (0.25 + Math.min(1, t * 1.6) * 0.75)));
          this.ring(cx, cy, r, PALETA.tinta, 1 - t * 0.5, 4);
          this.ring(cx, cy, r, t < 0.5 ? PALETA.pergamino2 : PALETA.piedra3, 1 - t * 0.6, 2);
          for (let i = 0; i < 8; i++) {
            const a = i * (TAU / 8) + 0.2, l0 = 18, l = l0 + Math.round(f.r * ESC * 0.5 * Math.min(1, t * 2.5));
            this.linea(Math.round(cx + Math.cos(a) * l0), Math.round(cy + Math.sin(a) * l0 * 0.7), Math.round(cx + Math.cos(a) * l), Math.round(cy + Math.sin(a) * l * 0.7), PALETA.tinta, 1, i, 2);
          }
          break;
        }
        case 'raiz': {
          this.jaulaTrelgon(f, t, cx, cy);
          break;
        }
        case 'escudoRoto': {
          for (let i = 0; i < 8; i++) {
            const a = i * (TAU / 8), d = 6 + t * 22;
            const x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy - 8 + Math.sin(a) * d * 0.7 + t * 8);
            g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 3); g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.pergamino2; g.fillRect(x, y, 2, 1);
          }
          break;
        }
        case 'cono': {
          const r = Math.round(f.r * ESC * (0.4 + t * 0.6));
          for (let k = 0; k < 3; k++) if (r - k * 6 > 4) this.arc(cx, cy - 4, r - k * 6, f.a - f.w / 2, f.a + f.w / 2, k === 0 ? PALETA.carmesi2 : PALETA.pergamino2, 1);
          break;
        }
        case 'spin':
          this.ring(cx, cy - 4, Math.round(f.r * ESC), t < 0.5 ? PALETA.pergamino2 : colJ, 0.5);
          break;
        case 'hit': case 'cura': {
          // Tipos: daño que haces (oro + espada), daño que recibes (rojo + corazón roto),
          // vida que ganas (verde + corazón), el resto en gris claro y sin ícono.
          const v = Number.isInteger(f.v) ? String(f.v) : f.v.toFixed(1);
          let s;
          if (f.k === 'cura') {
            s = f.id === this.myId ? etiqueta('+' + v, PALETA.bosque2, 'corazon', PALETA.bosque2) : etiqueta('+' + v, PALETA.bosque1, null);
          } else if (f.esc) {
            s = etiqueta(v, PALETA.acero2, null);   // daño que se comió un escudo
          } else if (f.t && f.t === this.myId) {
            s = etiqueta('-' + v, PALETA.carmesi2, 'roto', PALETA.carmesi2);
          } else if (f.s && f.s === this.myId) {
            s = etiqueta(v, PALETA.oro2, 'espada', PALETA.pergamino2);
          } else {
            s = etiqueta(v, PALETA.piedra3, null);
          }
          const sube = f.k === 'cura' ? 46 : 38;
          if (t < 0.85 || Math.floor(f.age * 20) % 2) g.drawImage(s, cx + f.ox - (s.width >> 1), cy - sube - Math.round(t * 12));
          break;
        }
        case 'killTakichi': {   // Seba (09-12): Contador de muertes de Takichi — número grande morado que sube + fuegos artificiales morados (2,1 s)
          const A = f.age;
          if (A < 0.55) this.ring(cx, cy, Math.round((10 + A / 0.55 * 50) * ESC * 1.8), PALETA.magia, 1 - A / 0.55, 2);
          const ty = cy - 58 - Math.round(Math.min(1, A / 1.6) * 22);
          {   // Seba (09-12): de fondo, la cabeza ninja de Takichi (4×) semitransparente, con los ojos brillando en morado
            const cara = caraTakichi().der, E3 = 4, fw = cara.width * E3, fh = cara.height * E3, fx = cx - (fw >> 1), fy = ty + 2 - 6 * E3 - fh / 2 | 0, oj = tkNuevo ? [9, 3.5, 8.5] : [6, 6, 10];
            const al = Math.min(1, A / 0.25) * (A > 1.6 ? Math.max(0, (2.1 - A) / 0.5) : 1);
            g.globalAlpha = 0.78 * al; g.drawImage(cara, fx, fy, fw, fh);
            const ojoY = fy + E3 * oj[0], brillo = 0.7 + 0.3 * Math.sin(A * 14);
            for (const ox of oj.slice(1)) { const ex = fx + E3 * (ox + 0.5 + (tkNuevo ? 1 : 0)) | 0; g.globalAlpha = 0.55 * al * brillo; g.fillStyle = PALETA.magia; g.fillRect(ex - 6, ojoY - 2, 12, E3 + 4); g.globalAlpha = al; g.fillStyle = PALETA.vacio0; g.fillRect(ex - 3, ojoY - 1, 6, E3 + 2); g.fillStyle = '#e8d4ff'; g.fillRect(ex - 2, ojoY, 4, E3); }
            g.globalAlpha = 1;
          }
          this.fuegosTakichi(cx, ty + 4, A, (f.x | 0) + (f.n | 0));
          const s = texto('KILLS ' + f.n, PALETA.magia), e2 = 2, w = s.width * e2, hh = s.height * e2;
          if (A < 1.75 || Math.floor(A * 16) % 2) g.drawImage(s, cx - (w >> 1), ty, w, hh);
          break;
        }
        case 'block': case 'txt': {
          if (f.id && f.id !== this.myId) break;
          const s = texto(f.k === 'block' ? 'BLOQUEO' : f.s, f.k === 'block' ? PALETA.acero2 : PALETA.oro2);
          g.drawImage(s, cx - (s.width >> 1), cy - 40 - Math.round(t * 8));
          break;
        }
        case 'golpeLava': { this.drawGolpeLava(f, t); break; }   // Seba (13-11): golpe del jefe del Volcán
        case 'boom': {
          const r = Math.round(f.r * ESC * (0.35 + t * 0.65));
          if (f.c === 'sangre') {   // Vatrius: salpicadura de sangre
            this.ring(cx, cy, r, PALETA.carmesi2, 1 - t, 1);
            for (let i = 0; i < 6; i++) { const a = hash(i, f.x | 0, 7) * TAU, d = r * (0.4 + t); this.gota(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * 0.7 - Math.sin(Math.PI * t) * 6), 1 - t); }
            break;
          }
          if (f.c === 'espectro') {   // Fatum: estallido de fuego verde con calaveras
            if (t < 0.6) this.discDither(cx, cy, r, PALETA.espectro1, t < 0.3 ? 2 : 3, Math.floor(f.age * 30));
            this.ring(cx, cy, r, PALETA.espectro2, 1 - t * 0.6, 2);
            for (let i = 0; i < 4; i++) { const a = hash(i, f.x | 0, 3) * TAU, d = r * (0.3 + hash(i, 2, f.y | 0) * 0.6); this.llama(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d), 0.7 * (1 - t), 'espectro', i * 2); }
            if (r > 30 && t < 0.7) this.calaveraVerde(cx, cy - 10 - Math.round(t * 16), 2);
            break;
          }
          if (f.c === 'runa') {   // Æthar: estallido rúnico azul
            if (t < 0.6) this.discDither(cx, cy, r, PALETA.acero1, t < 0.3 ? 2 : 3, Math.floor(f.age * 30));
            this.ring(cx, cy, r, PALETA.acero2, 1 - t * 0.6, 2);
            for (let i = 0; i < 4; i++) { const a = hash(i, f.x | 0, 3) * TAU, d = r * (0.4 + hash(i, 2, f.y | 0) * 0.6); this.rombo(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d - t * 8), 1); }
            break;
          }
          if (f.c === 'magenta') {   // Vario: estallido magenta con estrellas blancas
            if (t < 0.6) this.discDither(cx, cy, r, PALETA.magenta1, t < 0.3 ? 2 : 3, Math.floor(f.age * 30));
            this.ring(cx, cy, r, PALETA.magenta2, 1 - t * 0.6, 2);
            for (let i = 0; i < 5; i++) { const a = hash(i, f.x | 0, 3) * TAU, d = r * (0.5 + hash(i, 2, f.y | 0) * 0.7); this.estrella(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d - t * 6), t < 0.5 ? 2 : 1); }
            break;
          }
          if (f.c === 'gaia') { const r = Math.round(f.r * ESC * (0.35 + t * 0.65)); if (t < 0.6) this.discDither(cx, cy, r, PALETA.magia, t < 0.3 ? 2 : 3, Math.floor(f.age * 30)); this.ring(cx, cy, r, PALETA.carmesi2, 1 - t * 0.6, 2); break; }
          const colR = f.c === 'azul' ? PALETA.acero2 : f.c === 'verde' ? PALETA.bosque2 : f.c === 'piedra' ? PALETA.piedra3 : f.c === 'rayo' ? PALETA.pergamino2 : PALETA.oro2;
          const colD = f.c === 'azul' ? PALETA.acero1 : f.c === 'verde' ? PALETA.bosque1 : f.c === 'piedra' ? PALETA.piedra2 : f.c === 'rayo' ? PALETA.acero1 : PALETA.antorcha;
          if (t < 0.6) this.discDither(cx, cy, r, colD, t < 0.3 ? 2 : 3, Math.floor(f.age * 30));
          this.ring(cx, cy, r, colR, 1 - t * 0.6);
          break;
        }
        case 'ring': {
          const col = { gaia: PALETA.magia, fuego: PALETA.antorcha, acero: PALETA.acero2, runa: PALETA.acero2, espectro: PALETA.espectro2, grito: PALETA.carmesi2, oro: PALETA.oro2, magia: PALETA.magia, vida: PALETA.bosque2, rayo: PALETA.acero2, seda: PALETA.pergamino2, musgo: PALETA.bosque2 }[f.c] || PALETA.pergamino2;
          const r = Math.round(f.r * ESC * (0.3 + t * 0.7));
          this.ring(cx, cy, r, col, 1 - t * 0.7, f.c === 'fuego' ? 2 : 1);
          if (f.c === 'fuego' && t < 0.5) this.ring(cx, cy, Math.max(1, r - 3), PALETA.oro2, 0.5);
          break;
        }
        case 'seda': {
          const x1 = this.gx(f.x1), y1 = this.gy(f.y1) - 8, x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 8;
          this.linea(x1, y1, x2, y2, PALETA.tinta, 0, 0, 3); this.linea(x1, y1, x2, y2, PALETA.pergamino2, 0, 0, 1);
          break;
        }
        case 'blinkFalla': {
          // Salto del juicio fallado: marca gris que se desvanece donde apuntaste
          const r = Math.round(10 + t * 6);
          this.ring(cx, cy, r, PALETA.tinta, 1, 3); this.ring(cx, cy, r, PALETA.piedra2, 1 - t, 1);
          this.linea(cx - 4, cy - 4, cx + 4, cy + 4, PALETA.piedra2, 0, 0, 1); this.linea(cx - 4, cy + 4, cx + 4, cy - 4, PALETA.piedra2, 0, 0, 1);
          break;
        }
        case 'aliento': {
          // Dragón (Seba 30-10): chorro de fuego que sale de la boca y revienta donde pega
          const x1 = this.gx(f.x1), y1 = this.gy(f.y1), x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 4;
          const n = 7, k = Math.min(1, t * 2.2);
          for (let i = 0; i < n; i++) {
            const q = (i / (n - 1)) * k, x = Math.round(x1 + (x2 - x1) * q + Math.sin(f.age * 30 + i) * 1.5), y = Math.round(y1 + (y2 - y1) * q + Math.cos(f.age * 25 + i) * 1.5);
            const r = Math.max(1, Math.round(2 + q * 4 - t * 2));
            this.bolaPixel(x, y, r + 1, PALETA.tinta); this.bolaPixel(x, y, r, i % 2 ? PALETA.antorcha : PALETA.carmesi2); this.bolaPixel(x, y, Math.max(1, r - 2), PALETA.oro2);
          }
          if (k >= 1) {
            const r = Math.round(f.r * ESC * (0.5 + (t - 0.45) * 0.9));
            this.discDither(x2, y2 + 4, Math.max(2, r), PALETA.antorcha, t < 0.7 ? 2 : 3, Math.floor(f.age * 30));
            this.ring(x2, y2 + 4, Math.max(2, r), PALETA.oro2, 1 - t * 0.6);
            this.llamasAzules(x2, y2 + 6, 3, Math.max(6, r), 'magma');
          }
          break;
        }
        case 'estocada': {
          // Vatrius: estocada — estela carmesí recta con imágenes residuales que se desvanecen
          const x2 = this.gx(f.x2), y2 = this.gy(f.y2), k = Math.min(1, t * 2.7);
          const hx = Math.round(cx + (x2 - cx) * k), hy = Math.round(cy + (y2 - cy) * k);
          g.globalAlpha = 1 - t;
          this.linea(cx, cy - 6, hx, hy - 6, PALETA.carmesi0, 0, 0, 5); this.linea(cx, cy - 6, hx, hy - 6, f.v ? PALETA.carmesi2 : PALETA.carmesi1, 0, 0, 2);
          this.linea(cx, cy - 7, hx, hy - 7, PALETA.pergamino2, 0, 0, 1);
          for (let i = 1; i <= 3; i++) { const kk = k * i / 4, ax = Math.round(cx + (x2 - cx) * kk), ay = Math.round(cy + (y2 - cy) * kk); g.globalAlpha = (1 - t) * 0.35; this.discDither(ax, ay - 8, 6, PALETA.carmesi1, 2, i); }
          g.globalAlpha = 1;
          break;
        }
        case 'golpeSangre': {
          // Vatrius: golpe de sangre — estallido grande y gotas que saltan (más gotas, más grande)
          const r = 10 + f.n * 3 + Math.round(t * 14);
          if (t < 0.4) this.discDither(cx, cy - 6, r, PALETA.carmesi1, 2, Math.floor(f.age * 30));
          this.ring(cx, cy - 6, r, PALETA.carmesi2, 1 - t, 2);
          for (let i = 0; i < 6 + f.n * 2; i++) { const a = i * TAU / (6 + f.n * 2), d = r * (0.6 + t * 0.8); this.gota(Math.round(cx + Math.cos(a) * d), Math.round(cy - 6 + Math.sin(a) * d * 0.7 - Math.sin(Math.PI * t) * 10), 1 - t); }
          break;
        }
        case 'sedSangre': {
          // Vatrius: sed de sangre — un remolino de sangre sube y lo envuelve
          for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + t * 8, d = 18 * (1 - t * 0.6); g.globalAlpha = 1 - t; this.gota(Math.round(cx + Math.cos(a) * d), Math.round(cy - 4 + Math.sin(a) * d * 0.5 - t * 22 + i), 1); }
          g.globalAlpha = 1;
          break;
        }
        case 'danzaGolpe': {
          // Vatrius: Danza carmesí — rastro rojo entre saltos y un tajo en X sobre el objetivo (más grande en cada golpe)
          const x2 = this.gx(f.x2), y2 = this.gy(f.y2), tx = this.gx(f.tx), ty = this.gy(f.ty) - 8, L = 8 + f.i * 3, k = Math.min(1, t * 3);
          g.globalAlpha = (1 - t) * 0.8;
          this.linea(cx, cy - 8, x2, y2 - 8, PALETA.carmesi0, 0, 0, 4); this.linea(cx, cy - 8, x2, y2 - 8, PALETA.carmesi1, 0, 0, 1);
          g.globalAlpha = 1 - t;
          for (const s2 of [-1, 1]) { const ex = Math.round(L * k); this.linea(tx - L, ty - s2 * L, tx - L + ex * 2, ty - s2 * L + s2 * ex * 2, PALETA.tinta, 0, 0, 4); this.linea(tx - L, ty - s2 * L, tx - L + ex * 2, ty - s2 * L + s2 * ex * 2, s2 > 0 ? PALETA.carmesi2 : PALETA.pergamino2, 0, 0, 2); }
          if (f.i === 3) { this.ring(tx, ty + 8, Math.round(10 + t * 30), PALETA.carmesi2, 1 - t, 2); }
          g.globalAlpha = 1;
          break;
        }
        case 'escopetazo': {
          // Jürgen: fogonazo en la boca del trabuco, cono de chispas y humo
          const a = f.a, ca = Math.cos(a), sa = Math.sin(a), mx = cx + Math.round(ca * 21), my = cy - 8 + Math.round(sa * 16);
          if (t < 0.35) { this.bolaPixel(mx, my, f.d ? 6 : 5, PALETA.tinta); this.bolaPixel(mx, my, f.d ? 5 : 4, PALETA.antorcha); this.bolaPixel(mx + Math.round(ca), my + Math.round(sa), 2, PALETA.pergamino2); }
          for (let i = 0; i < 7; i++) { const b = a + (i - 3) * 0.13, d = 6 + t * (40 + (i * 13) % 20); g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(Math.round(mx + Math.cos(b) * d), Math.round(my + Math.sin(b) * d * 0.8), 2, 1); }
          for (let i = 0; i < 3; i++) { g.globalAlpha = (1 - t) * 0.7; const d = 4 + t * 14; g.fillStyle = PALETA.piedra2; g.fillRect(Math.round(mx + ca * d) - 2 + i * 2, Math.round(my + sa * d) - 3 - Math.round(t * 8) + i, 3, 3); }
          g.globalAlpha = 1;
          break;
        }
        case 'ascension': {   // Lire se imbuye de poder élfico: destello verde y dorado que sube en columna
          const r = Math.round(10 + t * 18);
          this.ring(cx, cy - 8, r, PALETA.tinta, 1 - t, 3); this.ring(cx, cy - 8, r, PALETA.bosque2, 1 - t, 1);
          if (t < 0.5) { const w = Math.round((1 - t * 2) * 5); g.globalAlpha = 0.8; g.fillStyle = PALETA.bosque2; g.fillRect(cx - w, cy - 60, w * 2 + 1, 60); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - Math.max(0, w - 2), cy - 60, Math.max(1, w * 2 - 3), 60); g.globalAlpha = 1; }
          g.globalAlpha = 1 - t; for (let i = 0; i < 10; i++) { const b = i * TAU / 10; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.bosque2; g.fillRect(Math.round(cx + Math.cos(b) * r), Math.round(cy - 8 + Math.sin(b) * r * 0.6 - t * 14), 1, 2); } g.globalAlpha = 1;
          break;
        }
        case 'rafagaElfica': {   // Lire ascendida dispara: chispas verdes en el arco
          const ca = Math.cos(f.a), sa = Math.sin(f.a);
          g.globalAlpha = 1 - t; for (let i = 0; i < 5; i++) { const d = 8 + t * 14 + i * 2, off = (i - 2) * 2; g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.pergamino2; g.fillRect(Math.round(cx + ca * d - sa * off), Math.round(cy - 10 + sa * d + ca * off), 1, 1); } g.globalAlpha = 1;
          break;
        }
        case 'giroMartillo': {   // Aldor: el martillo gira a su alrededor — cabeza de piedra que da la vuelta, estela de polvo y anillo de golpe
          const r = Math.round(f.r * ESC), a = t * TAU * 1.5;
          this.arc(cx, cy - 6, r - 2, a - 2.2, a, PALETA.tinta, 5); this.arc(cx, cy - 6, r - 2, a - 2.2, a, PALETA.madera1, 3); this.arc(cx, cy - 6, r - 1, a - 0.9, a, PALETA.piedra3, 1);
          const hx2 = Math.round(cx + Math.cos(a) * (r - 2)), hy2 = Math.round(cy - 6 + Math.sin(a) * (r - 2));
          g.fillStyle = PALETA.tinta; g.fillRect(hx2 - 5, hy2 - 5, 11, 11); g.fillStyle = PALETA.piedra2; g.fillRect(hx2 - 4, hy2 - 4, 9, 9); g.fillStyle = PALETA.piedra3; g.fillRect(hx2 - 4, hy2 - 4, 9, 2); g.fillStyle = PALETA.oro1; g.fillRect(hx2 - 1, hy2 - 1, 3, 3);
          this.ring(cx, cy, r, PALETA.tinta, 1 - t, 3); this.ring(cx, cy, r, PALETA.madera2, 1 - t, 1);
          g.globalAlpha = 1 - t; for (let i = 0; i < 10; i++) { const b = i * TAU / 10 + a * 0.3, d = r * (0.8 + t * 0.4); g.fillStyle = i % 2 ? PALETA.piedra2 : PALETA.madera2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.7), 2, 1); } g.globalAlpha = 1;
          break;
        }
        case 'pisoton': case 'martillazo': {   // Aldor: patada o martillazo al suelo — polvo que se abre y grietas
          const r = f.k === 'martillazo' ? 26 : 14;
          g.globalAlpha = 1 - t; this.discDither(cx, cy, Math.round(r * (0.4 + t)), PALETA.madera2, 2, Math.floor(f.age * 20));
          for (let i = 0; i < 5; i++) { const b = (f.a || 0) + (i - 2) * 0.7; this.linea(cx, cy, Math.round(cx + Math.cos(b) * r), Math.round(cy + Math.sin(b) * r * 0.7), PALETA.madera0, 1.5, i, 1); }
          g.globalAlpha = 1;
          if (f.k === 'martillazo' && t < 0.25) { g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 2, cy - 4, 5, 3); }
          break;
        }
        case 'muroAldor': {   // Aldor: el muro sale del suelo — rocas y polvo que saltan a lo largo
          const ca = Math.cos(f.a), sa = Math.sin(f.a), L = Math.round(HABILIDADES.muroAldor.largo * ESC / 2);
          g.globalAlpha = 1 - t;
          for (let i = 0; i < 9; i++) { const k2 = (i / 8) * 2 - 1, x = cx - sa * L * k2, y = cy + ca * L * k2, h2 = Math.sin(Math.PI * t) * (10 + (i % 3) * 4); g.fillStyle = PALETA.tinta; g.fillRect(Math.round(x) - 2, Math.round(y - h2) - 2, 5, 5); g.fillStyle = i % 2 ? PALETA.piedra2 : PALETA.madera2; g.fillRect(Math.round(x) - 1, Math.round(y - h2) - 1, 3, 3); }
          this.discDither(cx, cy, Math.round(L * (0.5 + t * 0.5)), PALETA.madera2, 3, 0);
          g.globalAlpha = 1;
          break;
        }
        case 'ecoAldor': {   // Aldor: golpe del eco — onda de tierra, rocas puntiagudas que salen y polvo
          const r = Math.round(f.r * ESC);
          if (t < 0.3) this.discDither(cx, cy, Math.round(r * (0.5 + t * 1.5)), PALETA.madera2, 2, Math.floor(f.age * 30));
          this.ring(cx, cy, Math.round(r * (0.7 + t * 0.5)), PALETA.tinta, 1 - t, 3); this.ring(cx, cy, Math.round(r * (0.7 + t * 0.5)), PALETA.pergamino1, 1 - t, 1);
          const sube2 = Math.sin(Math.PI * Math.min(1, t * 1.6));
          for (let i = 0; i < 9; i++) {   // púas de roca
            const b = i * TAU / 9 + (f.i || 0), d = r * 0.75, x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy + Math.sin(b) * d * 0.85), h2 = Math.round((6 + (i % 3) * 3) * sube2);
            if (h2 < 1) continue;
            g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - h2 - 1, 7, h2 + 2); g.fillStyle = PALETA.piedra1; g.fillRect(x - 2, y - h2, 5, h2); g.fillStyle = PALETA.piedra3; g.fillRect(x - 1, y - h2, 1, h2); g.fillStyle = PALETA.piedra2; g.fillRect(x, y - h2 - 1, 1, 1);
          }
          break;
        }
        case 'tajoKiro': {   // Kiro sale disparado (Seba 13-11): explosión de nubes de arena donde parte
          g.globalAlpha = 1 - t * 0.8;
          for (let i = 0; i < 6; i++) { const b = f.a + Math.PI + (i - 2.5) * 0.45, d = 4 + t * 18; this.nubeArena(cx + Math.cos(b) * d, cy + 4 + Math.sin(b) * d * 0.5 - t * 4, (4 - t * 3) * (i % 2 ? 1 : 0.8), i); }
          g.globalAlpha = 1;
          break;
        }
        case 'cortaKiro': {   // un enemigo cruzado por el tajo: corte en cruz color arena con filo blanco
          const ca = Math.cos(f.a), sa = Math.sin(f.a), L = 12 * (1 - t * 0.3);
          for (const s2 of [-1, 1]) { const px = -sa * s2 * 4, py = ca * s2 * 4; this.linea(Math.round(cx - ca * L + px), Math.round(cy - 8 - sa * L + py), Math.round(cx + ca * L - px), Math.round(cy - 8 + sa * L - py), PALETA.tinta, 0, 0, 3); this.linea(Math.round(cx - ca * L + px), Math.round(cy - 8 - sa * L + py), Math.round(cx + ca * L - px), Math.round(cy - 8 + sa * L - py), t < 0.4 ? CHAR.q : CHAR.P, 0, 0, 1); }
          break;
        }
        case 'chocaKiro': {   // el tajo choca con un muro: polvo
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? CHAR.P : CHAR.m; g.fillRect(Math.round(cx + Math.cos(b) * t * 12), Math.round(cy - 4 + Math.sin(b) * t * 8), 2, 2); }
          g.globalAlpha = 1;
          break;
        }
        case 'aturdeKiro': {   // 3 acumulaciones: estallido de arena
          this.ring(cx, cy - 8, Math.round(6 + t * 16), PALETA.tinta, 1 - t, 3); this.ring(cx, cy - 8, Math.round(6 + t * 16), CHAR.P, 1 - t, 1);
          for (let i = 0; i < 10; i++) { const b = i * TAU / 10; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? CHAR.q : CHAR.p; g.fillRect(Math.round(cx + Math.cos(b) * (6 + t * 18)), Math.round(cy - 8 + Math.sin(b) * (4 + t * 12)), 2, 2); }
          g.globalAlpha = 1;
          break;
        }
        case 'pozoArena': {   // se abre el pozo: la arena se hunde con un anillo
          const r = Math.round(f.r * ESC);
          this.ring(cx, cy, Math.round(r * t), PALETA.tinta, 1 - t, 3); this.ring(cx, cy, Math.round(r * t), CHAR.P, 1 - t, 1);
          break;
        }
        case 'kiroSeOculta': {   // Kiro se funde con la arena
          for (let i = 0; i < 10; i++) { const ph = t + i * 0.05; g.globalAlpha = Math.max(0, 1 - ph); g.fillStyle = i % 2 ? CHAR.P : CHAR.p; g.fillRect(cx - 8 + (i * 7) % 17, cy - 20 + Math.round(ph * 20), 1, 2); }
          g.globalAlpha = 1;
          break;
        }
        case 'tormentaArena': {   // Kiro activa la Tormenta: anillo de viento de arena que se abre y se cierra sobre él
          const k = t < 0.5 ? t * 2 : 2 - t * 2;
          this.ring(cx, cy - 6, Math.round(10 + k * 22), PALETA.tinta, 1, 3); this.ring(cx, cy - 6, Math.round(10 + k * 22), CHAR.P, 1, 1);
          for (let i = 0; i < 12; i++) { const b = i * TAU / 12 + t * 8, d = 10 + k * 22; g.fillStyle = i % 2 ? CHAR.q : CHAR.p; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 6 + Math.sin(b) * d * 0.6), 2, 1); }
          break;
        }
        case 'cargaGolagore': {   // arranca la Embestida: polvo y fuego que salen hacia atrás
          const ca = Math.cos(f.a), sa = Math.sin(f.a);
          g.globalAlpha = 1 - t;
          for (let i = 0; i < 7; i++) { const d = 6 + t * 22 + (i % 3) * 3, off = (i - 3) * 4; this.bolaPixel(Math.round(cx - ca * d - sa * off), Math.round(cy + 4 - sa * d * 0.5 + ca * off * 0.5), i % 2 ? 2 : 3, i % 3 === 0 ? PALETA.antorcha : i % 2 ? PALETA.piedra1 : PALETA.piedra2); }
          g.globalAlpha = 1;
          break;
        }
        case 'chocaGolagore': {   // choca contra un muro (o lo aturden): polvo y piedras
          this.ring(cx, cy + 2, Math.round(6 + t * 14), PALETA.piedra2, 1 - t, 2);
          for (let i = 0; i < 5; i++) { const b = -Math.PI * (0.15 + i * 0.17), d = t * 16; this.rocaGol(cx + Math.cos(b) * d, cy - 6 + Math.sin(b) * d + t * t * 14, 1, false); }
          break;
        }
        case 'impactoGolagore': {   // choque de la Embestida: onda de fuego del radio de aturdido, grietas, llamas y rocas que saltan
          const R = Math.round(f.r * ESC), e = 1 - Math.pow(1 - Math.min(1, t * 2.2), 3), rr = Math.round(6 + (R - 6) * e);
          g.globalAlpha = 1 - t;
          this.ring(cx, cy, rr, PALETA.tinta, 1, 3); this.ring(cx, cy, rr, PALETA.antorcha, 1, 1); this.ring(cx, cy, Math.max(2, rr - 3), PALETA.oro2, 0.5, 1);
          for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + 0.3, L = rr * 0.9; this.linea(cx, cy, Math.round(cx + Math.cos(b) * L), Math.round(cy + Math.sin(b) * L * 0.6), PALETA.antorcha, 2, i, 1); }
          for (let i = 0; i < 10; i++) { const b = i * TAU / 10, h = Math.round((1 - t) * (5 + (i % 3) * 3)), x = Math.round(cx + Math.cos(b) * rr), y = Math.round(cy + Math.sin(b) * rr * 0.9); if (h > 0) { g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - h - 1, 3, h + 2); g.fillStyle = PALETA.antorcha; g.fillRect(x, y - h, 1, h); g.fillStyle = PALETA.oro2; g.fillRect(x, y - h, 1, 2); } }
          g.globalAlpha = 1;
          for (let i = 0; i < 7; i++) { const b = -Math.PI * (0.1 + i * 0.12), d = t * 26; this.rocaGol(cx + Math.cos(b) * d, cy - 8 + Math.sin(b) * d + t * t * 30, 1 + (i % 2)); }
          if (t < 0.25) this.bolaPixel(cx, cy - 6, Math.round(8 * (1 - t * 4)), PALETA.oro2);
          break;
        }
        case 'alzaHachazo': {   // levanta el hacha: chispas de magma que suben
          for (let i = 0; i < 6; i++) { const x = cx - 10 + i * 4, y = cy - 20 - Math.round(t * 14) - (i % 2) * 3; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(x, y, 1, 2); }
          g.globalAlpha = 1;
          break;
        }
        case 'blastXerxius': {   // Xerxius (r2): estallido con más energía — destello, columna de luz, rayos, ondas dobles, runas que salen volando y hojas
          const R = Math.round(f.r * ESC), e = Math.min(1, t * 3);
          if (t < 0.12) { g.globalAlpha = 1 - t / 0.12; this.discDither(cx, cy, R + 4, PALETA.pergamino2, 1, 0); g.globalAlpha = 1; }   // destello blanco
          g.globalAlpha = (1 - t) * 0.85; this.discDither(cx, cy, Math.round(R * e), PALETA.bosque2, 2, Math.floor(t * 14)); this.discDither(cx, cy, Math.round(R * e * 0.6), PALETA.oro2, 2, Math.floor(t * 14) + 1);
          g.globalAlpha = 1 - t;
          this.ring(cx, cy, Math.round(R * (0.5 + t * 0.8)), PALETA.tinta, 1, 3); this.ring(cx, cy, Math.round(R * (0.5 + t * 0.8)), PALETA.oro2, 1, 2); this.ring(cx, cy, Math.round(R * (0.2 + t * 1.1)), PALETA.bosque2, 1, 1);
          for (let i = 0; i < 12; i++) { const b = i * TAU / 12 + 0.2, d0 = R * 0.2, d1 = R * (0.6 + t * 0.7); this.linea(Math.round(cx + Math.cos(b) * d0), Math.round(cy + Math.sin(b) * d0 * 0.8), Math.round(cx + Math.cos(b) * d1), Math.round(cy + Math.sin(b) * d1 * 0.8), i % 2 ? PALETA.oro2 : PALETA.bosque2, 2, i + Math.floor(t * 20), 1); }
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8, d = R * (0.4 + t * 0.9), x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy + Math.sin(b) * d * 0.7 - t * 18); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.bosque2; g.fillRect(x - 1, y - 1, 3, 1); g.fillRect(x, y - 1, 1, 3); }   // runas volando
          const hC = Math.round(20 + t * 40); g.fillStyle = PALETA.oro2; g.fillRect(cx - 3, cy - hC, 7, hC); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 1, cy - hC, 3, hC);   // columna de luz
          for (let i = 0; i < 10; i++) { const b = i * 2.4 + f.x, d = 6 + t * (R + 10); g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.bosque1; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.6 - t * 14), 2, 1); }
          g.globalAlpha = 1; break;
        }
        case 'brotanRaices': {
          const R = Math.round(f.r * ESC); g.globalAlpha = 1 - t;
          for (let i = 0; i < 12; i++) { const b = i * TAU / 12, d = R * 0.9; g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.madera2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.8 - t * 8), 2, 2); }
          g.globalAlpha = 1; break;
        }
        case 'raicesEstallan': {   // Xerxius (r2): el golpe final de las raíces — espinas que brotan hacia arriba, destello amarillo y onda
          const R = Math.round(f.r * ESC), up = Math.sin(Math.min(1, t * 2.5) * Math.PI / 2);
          if (t < 0.15) { g.globalAlpha = 0.8 * (1 - t / 0.15); this.discDither(cx, cy, R, PALETA.oro2, 1, 0); }
          g.globalAlpha = 1 - t;
          this.ring(cx, cy, Math.round(R * (0.7 + t * 0.5)), PALETA.tinta, 1, 3); this.ring(cx, cy, Math.round(R * (0.7 + t * 0.5)), PALETA.oro2, 1, 2);
          for (let i = 0; i < 14; i++) {   // espinas
            const b = i * TAU / 14 + 0.3, d = R * (0.25 + (i % 3) * 0.25), x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy + Math.sin(b) * d * 0.8), h = Math.round((10 + (i % 4) * 4) * up);
            g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - h, 4, h + 1); g.fillStyle = PALETA.madera2; g.fillRect(x - 1, y - h + 1, 2, h); g.fillStyle = PALETA.bosque2; g.fillRect(x - 1, y - h, 1, 2); g.fillStyle = PALETA.oro2; g.fillRect(x, y - h - 1, 1, 1);
          }
          for (let i = 0; i < 10; i++) { const b = i * TAU / 10, d = R * (0.5 + t); g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.oro2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.7 - t * 14), 2, 2); }
          g.globalAlpha = 1; break;
        }
        case 'enreda': case 'naturaToca': case 'naturaEscudo': case 'saviaXerxius': {
          g.globalAlpha = 1 - t;
          if (f.k === 'saviaXerxius') { const x2 = this.gx(f.x2), y2 = this.gy(f.y2); this.linea(x2, y2 - 10, cx, cy - 10, PALETA.bosque2, 2, Math.floor(t * 10), 1); g.fillStyle = PALETA.bosque2; g.fillRect(cx - 1, cy - 20 - Math.round(t * 6), 3, 1); g.fillRect(cx, cy - 21 - Math.round(t * 6), 1, 3); }
          else { const col = f.k === 'naturaEscudo' ? PALETA.oro2 : PALETA.bosque2; this.ring(cx, cy - 8, Math.round(5 + t * 10), col, 1, 2); for (let i = 0; i < 5; i++) { const b = i * TAU / 5; g.fillStyle = col; g.fillRect(Math.round(cx + Math.cos(b) * (4 + t * 12)), Math.round(cy - 8 + Math.sin(b) * (4 + t * 12) * 0.7), 2, 1); } }
          g.globalAlpha = 1; break;
        }
        case 'naturaSale': case 'abreParaguas': case 'saltaAnn': case 'aterrizaAnn': {
          const col = f.k === 'naturaSale' ? PALETA.bosque2 : PALETA.vacio2; g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(6 + t * 16), col, 1, 2);
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8, d = 5 + t * 16; g.fillStyle = i % 2 ? col : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.6 - 4), 2, 1); }
          g.globalAlpha = 1; break;
        }
        case 'paraguasBloquea': {   // el paraguas frena un proyectil
          g.globalAlpha = 1 - t; for (let i = 0; i < 6; i++) { const b = i * TAU / 6, d = 2 + t * 9; g.fillStyle = i % 2 ? PALETA.pergamino2 : PALETA.acero2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 8 + Math.sin(b) * d), 1, 1); } this.ring(cx, cy - 8, Math.round(2 + t * 6), PALETA.pergamino2, 1, 1); g.globalAlpha = 1; break;
        }
        case 'fisuraOmGolpe': { g.globalAlpha = 1 - t; for (let i = 0; i < 6; i++) { const b = -Math.PI / 2 + (i - 2.5) * 0.45, v = 8 + (i % 3) * 3, x = Math.round(cx + Math.cos(b) * v * t * 1.6), y = Math.round(cy - 4 + Math.sin(b) * v * t + 20 * t * t); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 4); g.fillStyle = i % 2 ? PALETA.madera1 : PALETA.piedra2; g.fillRect(x, y, 2, 2); } this.ring(cx, cy, Math.round(5 + t * 12), PALETA.madera2, 0.8, 2); g.globalAlpha = 1; break; }
        case 'bocaMurallaOm': { g.globalAlpha = 1 - t; this.discDither(cx, cy - 8, Math.round(4 + t * 6), PALETA.antorcha, 2, Math.floor(this.time * 20)); this.ring(cx, cy - 8, Math.round(3 + t * 8), PALETA.oro2, 1, 1); g.globalAlpha = 1; break; }
        case 'sacrificioOm': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(6 + t * 16), PALETA.carmesi2, 1, 2); const s2 = texto('-' + f.n, PALETA.carmesi2); g.drawImage(s2, cx - (s2.width >> 1), cy - 36 - Math.round(t * 8)); g.globalAlpha = 1; break; }
        case 'curaOm': {   // Sacrificio: hilo de energía roja y dorada de Om al aliado, y un sol de sangre que se abre sobre el aliado
          const x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 10; g.globalAlpha = 1 - t;
          if (t > 0.4) { this.ring(cx, cy - 10, Math.round(4 + (t - 0.4) * 20), PALETA.oro2, 1, 1); for (let i = 0; i < 6; i++) { const b = i * TAU / 6, d = 6 + (t - 0.4) * 14; g.fillStyle = i % 2 ? PALETA.carmesi2 : PALETA.oro2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 10 + Math.sin(b) * d), 2, 2); } }
          for (let i = 0; i < 6; i++) { const k = Math.min(1, t * 1.8 + i * 0.07), x = Math.round(x2 + (cx - x2) * k), y = Math.round(y2 + (cy - 10 - y2) * k - Math.sin(Math.PI * k) * 8); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.carmesi2; g.fillRect(x, y, 2, 2); }
          if (t > 0.45) { const s2 = texto('+' + f.n, PALETA.bosque2 || PALETA.oro2); g.drawImage(s2, cx - (s2.width >> 1), cy - 32 - Math.round(t * 6)); }
          g.globalAlpha = 1; break;
        }
        case 'totemOm': case 'murallaOm': { g.globalAlpha = (1 - t) * 0.8; for (let i = 0; i < 8; i++) { const b = i * TAU / 8, d = 6 + t * 18; this.discDither(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.6 - t * 6), 3, PALETA.piedra3, 2, 0); } g.globalAlpha = 1; break; }
        case 'martillazoOm': {   // Om golpea el piso para la ulti: onda dorada y piedras
          g.globalAlpha = 1 - t; this.ring(cx, cy + 2, Math.round(8 + t * 26), PALETA.oro2, 1, 2); this.ring(cx, cy + 2, Math.round(5 + t * 16), PALETA.piedra3, 0.8, 2);
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + 0.2, d = 6 + t * 20; g.fillStyle = i % 2 ? PALETA.piedra2 : PALETA.oro1; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.6 - Math.sin(Math.PI * t) * 10), 3, 3); }
          g.globalAlpha = 1; break;
        }
        case 'pozoJuice': case 'dardoJuiceGolpe': { g.globalAlpha = 1 - t; const R = f.r ? Math.round(f.r * ESC) : 10; this.ring(cx, cy - (f.r ? 0 : 8), Math.round(R * (0.4 + t * 0.8)), PALETA.bosque2, 1, 2); for (let i = 0; i < 8; i++) { const b = i * TAU / 8, d = 3 + t * R; g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.bosque1; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - (f.r ? 0 : 8) + Math.sin(b) * d * 0.7 - Math.sin(Math.PI * t) * 6), 2, 2); } g.globalAlpha = 1; break; }   // salpicadura verde
        case 'toxinaJuice': case 'nubeJuice': case 'lanzaFrascosJuice': case 'lanzaDardoJuice': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(3 + t * 10), PALETA.bosque2, 0.8, 1); g.globalAlpha = 1; break; }
        case 'petroleoZeek': { g.globalAlpha = 1 - t; for (let i = 0; i < 5; i++) { const b = i * TAU / 5; g.fillStyle = PALETA.tinta; g.fillRect(Math.round(cx + Math.cos(b) * (3 + t * 9)), Math.round(cy - 8 + Math.sin(b) * (3 + t * 9) * 0.7 + t * 6), 2, 2); } g.globalAlpha = 1; break; }   // Zeek: salpica petróleo
        case 'rodadaZeekGolpe': case 'columnaZeekSale': { g.globalAlpha = 1 - t; const R = f.r ? Math.round(f.r * ESC) : 12; this.ring(cx, cy - (f.r ? 0 : 8), Math.round(R * (0.5 + t * 0.7)), PALETA.antorcha, 1, 2); for (let i = 0; i < 8; i++) { const b = i * TAU / 8, d = 3 + t * R; this.llamaZeek(Math.round(cx + Math.cos(b) * d), Math.round(cy - (f.r ? 0 : 8) + Math.sin(b) * d * 0.7 - Math.sin(Math.PI * t) * 8), 2, t); } g.globalAlpha = 1; break; }   // Zeek: estallido de fuego
        case 'rodadaZeekChoca': { g.globalAlpha = 1 - t; const a = f.a || 0; for (let i = 0; i < 6; i++) { const b = a + Math.PI + (i - 2.5) * 0.4, d = 4 + t * 14; this.llamaZeek(Math.round(cx + Math.cos(a) * 8 + Math.cos(b) * d), Math.round(cy - 8 + Math.sin(b) * d * 0.7), 1 + (i % 2), t); } this.ring(cx + Math.round(Math.cos(a) * 10), cy - 8, Math.round(3 + t * 8), PALETA.pergamino2, 0.8, 1); g.globalAlpha = 1; break; }   // Zeek: choca y rebota
        case 'tiroMiller': case 'disparoMiller': {   // Miller: trazo del disparo y fogonazo
          const x2 = this.gx(f.x2 || 0), y2 = this.gy(f.y2 || 0), n = Math.max(1, Math.round(Math.hypot(x2 - cx, y2 - cy) / 2)), grueso = f.k === 'disparoMiller';
          g.globalAlpha = 1 - t; for (let i = 0; i <= n; i++) { const x = Math.round(cx + (x2 - cx) * i / n), y = Math.round(cy - 8 + (y2 - cy) * i / n); g.fillStyle = grueso ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(x, y, grueso ? 2 : 1, grueso ? 2 : 1); }
          this.bolaPixel(cx, cy - 8, grueso ? 4 : 2, PALETA.oro2); if (grueso && f.golpe) { this.ring(x2, y2 - 8, Math.round(3 + t * 10), PALETA.carmesi2, 1, 2); }
          g.globalAlpha = 1; break; }
        case 'saetaHamsaSale': case 'orbeHamsaSale': case 'rayoHamsaSale': { const a = f.a || 0, x = Math.round(cx + Math.cos(a) * 16), y = Math.round(cy - 8 + Math.sin(a) * 13); g.globalAlpha = 1 - t; this.ring(x, y, Math.round(2 + t * (f.k === 'saetaHamsaSale' ? 5 : 10)), PALETA.espectro1, 1, 1); if (f.k !== 'saetaHamsaSale') { g.fillStyle = PALETA.pergamino2; for (let i = 0; i < 4; i++) { const b = a + (i - 1.5) * 0.5; g.fillRect(Math.round(x + Math.cos(b) * t * 14), Math.round(y + Math.sin(b) * t * 14), 1, 1); } } g.globalAlpha = 1; break; }
        case 'orbeHamsaGolpe': case 'rayoHamsaGolpe': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(3 + t * 10), PALETA.espectro1, 1, 2); for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + 0.4, d = 3 + t * 10; g.fillStyle = i % 2 ? PALETA.pergamino2 : PALETA.oro2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 8 + Math.sin(b) * d), 1, 1); } g.globalAlpha = 1; break; }
        case 'saltoHamsa': {   // Hamsa: aparece en el orbe — destello en los dos puntos y un rastro de chispas
          const x1 = this.gx(f.x1), y1 = this.gy(f.y1), x2 = this.gx(f.x2), y2 = this.gy(f.y2);
          g.globalAlpha = 1 - t; for (let i = 1; i < 10; i++) { const q = i / 10; if ((i + Math.floor(t * 20)) % 2) continue; g.fillStyle = i % 3 ? PALETA.espectro1 : PALETA.oro2; g.fillRect(Math.round(x1 + (x2 - x1) * q), Math.round(y1 + (y2 - y1) * q) - 10, 2, 2); }
          this.ring(x1, y1 - 10, Math.round(4 + t * 10), PALETA.espectro2, 1, 1); if (t < 0.3) this.bolaPixel(x2, y2 - 10, Math.round(8 - t * 20), PALETA.pergamino2); this.ring(x2, y2 - 10, Math.round(6 + t * 16), PALETA.espectro1, 1, 2);
          g.globalAlpha = 1; break; }
        case 'impulsoHamsa': { g.globalAlpha = 1 - t; this.ring(cx, cy - 6, Math.round(6 + t * 24), PALETA.espectro1, 1, 2); this.ring(cx, cy - 6, Math.round(4 + t * 14), PALETA.oro2, 1, 1); g.globalAlpha = 1; break; }
        case 'botinHamsa': { g.globalAlpha = 1 - t; const y = cy - 30 - Math.round(t * 10); g.fillStyle = PALETA.tinta; g.fillRect(cx - 3, y - 3, 7, 7); g.fillStyle = PALETA.oro2; g.fillRect(cx - 2, y - 2, 5, 5); g.fillStyle = PALETA.oro1; g.fillRect(cx - 1, y - 1, 3, 3); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 2, y - 2, 1, 1); g.globalAlpha = 1; break; }
        case 'sentenciaReukIni': { g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(6 + t * 30), PALETA.carmesi2, 1, 2); g.globalAlpha = 1; break; }
        case 'sentenciaReukCierra': { const R = Math.round((f.r || 104) * ESC); g.globalAlpha = 1 - t; this.ring(cx, cy, R + Math.round(t * 8), PALETA.carmesi2, 1, 3); this.ring(cx, cy, R - 4, PALETA.magenta1, 0.8, 1); g.globalAlpha = 1; break; }   // Reuk: la Sentencia termina de abrirse (silencio)
        case 'sentenciaReukSilencia': { g.globalAlpha = 1 - t; const y = cy - 26 - Math.round(t * 6); g.fillStyle = PALETA.tinta; g.fillRect(cx - 3, y - 4, 7, 10); g.fillStyle = PALETA.carmesi2; g.fillRect(cx, y - 3, 1, 8); g.fillRect(cx - 2, y - 1, 5, 1); g.globalAlpha = 1; break; }
        case 'espadazoReuk': {   // Reuk: básico — media luna blanca grande donde cae la espada
          if (t < 0.45) break; const q = (t - 0.45) / 0.55, a = f.a || 0;
          this.medialunaReuk(cx, cy - 8, a - 1.3, a + 0.9, 30, 1 - q, 5);
          g.globalAlpha = 1 - q; for (let i = 0; i < 5; i++) { const b = a + (i - 2) * 0.3, d = 32 + q * 10; g.fillStyle = i % 2 ? PALETA.pergamino2 : PALETA.carmesi2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 8 + Math.sin(b) * d * 0.9), 1, 1); } g.globalAlpha = 1; break; }
        case 'avanceReuk': {   // Reuk (Seba r2): cortes rojos — 1.º un círculo completo, 2.º media luna horizontal al frente, 3.º corte vertical al frente
          const a = f.a || 0, n = f.n || 0, ca = Math.cos(a), sa = Math.sin(a);
          if (n === 0) this.medialunaReuk(cx, cy - 8, a, a + TAU - 0.01, 36, 1 - t, 6, true);
          else if (n === 1) this.medialunaReuk(cx, cy - 8, a - 1.5, a + 1.5, 40, 1 - t, 7, true);
          else {
            const x0 = Math.round(cx + ca * 10), y0 = Math.round(cy - 8 + sa * 8), x1 = Math.round(cx + ca * 100 * ESC), y1 = Math.round(cy - 8 + sa * 90 * ESC);
            g.globalAlpha = 1 - t; this.linea(x0, y0 - 18, x1, y1 + 4, PALETA.tinta, 0, 0, 7); this.linea(x0, y0 - 18, x1, y1 + 4, PALETA.carmesi2, 0, 0, 5); this.linea(x0, y0 - 18, x1, y1 + 4, PALETA.pergamino2, 0, 0, 1);
            this.ring(x1, y1 + 4, Math.round(4 + t * 12), PALETA.magenta2, 1, 2); g.globalAlpha = 1;
          }
          break; }
        case 'avanceReukIni': case 'parryReukIni': case 'corteReukIni': { g.globalAlpha = 1 - t; for (let i = 0; i < 6; i++) { const b = (f.a || 0) + Math.PI + (i - 2.5) * 0.35, d = 4 + t * 14; g.fillStyle = i % 2 ? PALETA.piedra2 : PALETA.pergamino0; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + 6 + Math.sin(b) * d * 0.4), 2, 1); } g.globalAlpha = 1; break; }
        case 'vulneraReuk': { g.globalAlpha = 1 - t; this.linea(cx - 8 + Math.round(t * 4), cy - 18, cx + 8 - Math.round(t * 4), cy - 2, PALETA.carmesi2, 0, 0, 2); g.globalAlpha = 1; break; }
        case 'parryReuk': {   // Reuk: bloqueo — chispas y destello metálico
          const a = f.a || 0, x = Math.round(cx + Math.cos(a) * 12), y = Math.round(cy - 10 + Math.sin(a) * 10);
          g.globalAlpha = 1 - t; if (t < 0.2) this.bolaPixel(x, y, 5, PALETA.pergamino2); this.ring(x, y, Math.round(3 + t * 12), PALETA.oro2, 1, 1);
          for (let i = 0; i < 8; i++) { const b = a + (i - 3.5) * 0.4, d = 3 + t * 16; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(Math.round(x + Math.cos(b) * d), Math.round(y + Math.sin(b) * d), 1, 1); }
          g.globalAlpha = 1; break; }
        case 'filoReukGolpe': { g.globalAlpha = 1 - t; this.ring(cx, cy - 6, Math.round(4 + t * 10), PALETA.marea2, 1, 1); g.globalAlpha = 1; break; }
        case 'corteReuk': {   // Reuk: cruza de un corte — línea blanca con borde carmesí, ecos del cuerpo y polvo; el 2.º, más largo (cámara lenta)
          {   // Seba r2: efecto blink — se deshace donde estaba y aparece de golpe donde termina
            const xa = this.gx(f.x1), ya = this.gy(f.y1), xb = this.gx(f.x2), yb = this.gy(f.y2);
            g.globalAlpha = Math.max(0, 1 - t * 1.6); for (let i = 0; i < 10; i++) { const b = i * 0.7, d = t * 18; g.fillStyle = i % 2 ? PALETA.carmesi2 : PALETA.vacio2; g.fillRect(Math.round(xa + Math.cos(b) * d), Math.round(ya - 10 + Math.sin(b) * d - t * 10), 2, 2); } g.fillStyle = PALETA.noche; g.fillRect(xa - 4, ya - 20 + Math.round(t * 8), 9, Math.max(1, 18 - Math.round(t * 20)));
            g.globalAlpha = Math.max(0, 1 - t * 1.4); if (t < 0.25) this.bolaPixel(xb, yb - 10, Math.round(9 - t * 20), PALETA.pergamino2); this.ring(xb, yb - 10, Math.round(6 + t * 22), PALETA.magenta2, 1, 2); this.ring(xb, yb - 10, Math.round(3 + t * 14), PALETA.carmesi2, 1, 1);
            for (let i = 0; i < 8; i++) { const b = i * TAU / 8, d0 = 6 + t * 10, d1 = d0 + 6; this.linea(Math.round(xb + Math.cos(b) * d0), Math.round(yb - 10 + Math.sin(b) * d0), Math.round(xb + Math.cos(b) * d1), Math.round(yb - 10 + Math.sin(b) * d1), i % 2 ? PALETA.carmesi2 : PALETA.pergamino2, 0, 0, 1); }
            g.globalAlpha = 1;
          }
          const x1 = this.gx(f.x1), y1 = this.gy(f.y1), x2 = this.gx(f.x2), y2 = this.gy(f.y2), lento = (f.n || 0) === 1, al = 1 - t;
          const ca = Math.cos(f.a || 0), sa = Math.sin(f.a || 0), nx = -sa, ny = ca;
          for (const [w, col] of [[7, PALETA.carmesi1], [4, PALETA.pergamino2], [1, PALETA.pergamino2]]) { g.globalAlpha = al * (w === 7 ? 0.6 : 1); this.linea(x1, y1 - 8, x2, y2 - 8, col, 0, 0, Math.max(1, Math.round(w * (1 - t * 0.6)))); }
          const n = lento ? 9 : 5; for (let i = 1; i <= n; i++) { const q = i / (n + 1), x = Math.round(x1 + (x2 - x1) * q), y = Math.round(y1 + (y2 - y1) * q); g.globalAlpha = al * (lento ? 0.35 : 0.22); g.fillStyle = lento ? PALETA.vacio2 : PALETA.piedra2; g.fillRect(x - 3, y - 18, 7, 16); g.fillStyle = PALETA.carmesi1; g.fillRect(x - 3, y - 12, 7, 2); }   // ecos del cuerpo
          for (let i = 0; i < 8; i++) { const q = (i + 0.5) / 8, s2 = (i % 2 ? 1 : -1) * (6 + t * 10), x = Math.round(x1 + (x2 - x1) * q + nx * s2), y = Math.round(y1 + (y2 - y1) * q + ny * s2 * 0.85 - 8); g.globalAlpha = al; g.fillStyle = PALETA.pergamino2; g.fillRect(x, y, 2, 1); }
          g.globalAlpha = 1; break; }
        case 'saltoReuk': { g.globalAlpha = 1 - t; this.ring(cx, cy + 6, Math.round(4 + t * 14), PALETA.piedra2, 1, 2); g.globalAlpha = 1; break; }
        case 'ondaReukSale': {   // Reuk (Seba r2): el gran corte — energía roja y magenta que baja desde el cielo hasta el piso, delante, y revienta
          const a = f.a || 0, xg = Math.round(cx + Math.cos(a) * 26), yg = Math.round(cy + Math.sin(a) * 20), k = Math.min(1, t / 0.35), ytop = cy - 130, yb2 = Math.round(ytop + (yg - ytop) * k);
          g.globalAlpha = 1 - Math.max(0, (t - 0.35) / 0.65);
          for (const [w, col] of [[16, PALETA.magenta1], [11, PALETA.carmesi2], [6, PALETA.magenta2], [2, PALETA.pergamino2]]) { g.globalAlpha = (1 - Math.max(0, (t - 0.35) / 0.65)) * (w === 16 ? 0.45 : 1); this.linea(xg - Math.round(Math.cos(a) * 18), ytop, xg, yb2, col, 0, 0, w); }
          if (t >= 0.3) { const q = (t - 0.3) / 0.7; g.globalAlpha = 1 - q; this.bolaPixel(xg, yg, Math.round(14 - q * 6), PALETA.magenta2); this.ring(xg, yg, Math.round(8 + q * 34), PALETA.carmesi2, 1, 3); this.ring(xg, yg, Math.round(4 + q * 22), PALETA.pergamino2, 1, 1); for (let i = 0; i < 12; i++) { const b = i * TAU / 12, d = 10 + q * 30; g.fillStyle = i % 2 ? PALETA.magenta2 : PALETA.carmesi2; g.fillRect(Math.round(xg + Math.cos(b) * d), Math.round(yg + Math.sin(b) * d * 0.6), 2, 2); } }
          g.globalAlpha = 1; break; }
        case 'caeReuk': { g.globalAlpha = 1 - t; this.ring(cx, cy + 6, Math.round(4 + t * 16), PALETA.piedra2, 1, 2); for (let i = 0; i < 6; i++) { const b = Math.PI + i * Math.PI / 5, d = 4 + t * 12; g.fillStyle = PALETA.pergamino0; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + 6 + Math.sin(b) * d * 0.4), 2, 1); } g.globalAlpha = 1; break; }
        case 'impulsoReuk': { g.globalAlpha = 1 - t; for (let i = 0; i < 4; i++) { g.fillStyle = PALETA.pergamino1; g.fillRect(cx - 9 + i * 5, cy + 6 - Math.round(t * 6), 2, 1); } g.globalAlpha = 1; break; }
        case 'bastonazoIkik': {   // Ikik: golpe de bastón — destello dorado donde pega
          const a = f.a || 0, x = Math.round(cx + Math.cos(a) * 24), y = Math.round(cy - 6 + Math.sin(a) * 20); if (t < 0.35) break; const q = (t - 0.35) / 0.65;
          g.globalAlpha = 1 - q; this.ring(x, y, Math.round(2 + q * 7), PALETA.oro2, 1, 1); for (let i = 0; i < 4; i++) { const b = a + (i - 1.5) * 0.7, d = 3 + q * 7; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(Math.round(x + Math.cos(b) * d), Math.round(y + Math.sin(b) * d), 1, 1); }
          g.globalAlpha = 1; break; }
        case 'martilloIkik': {   // Ikik: Martillazo real (Seba r2) — el bastón baja con estela, crece y revienta el piso: destello, ondas, grietas, polvo y piedras
          const a = f.a || 0, L = Math.round((f.l || 200) * ESC), ca = Math.cos(a), sa = Math.sin(a), TB = 0.3 / 0.6, k = Math.min(1, t / TB), sal = Math.max(0, (t - TB) / (1 - TB)), ke = k * k;
          const x0 = cx + Math.round(ca * 4), y0 = cy - 8, ex = (q) => Math.round(cx + ca * L * q), ey = (q, alto) => Math.round(cy + sa * L * q * 0.9 - alto);
          if (k < 1) for (let gh = 3; gh >= 0; gh--) { const q = Math.max(0, ke - gh * 0.12), alto = (1 - q) * 34; g.globalAlpha = gh ? 0.18 * (4 - gh) : 1; if (gh) { this.linea(x0, y0, ex(q), ey(q, alto), PALETA.oro2, 0, 0, 3); } else this.bastonIkik(x0, y0, ex(q), ey(q, alto), true); }   // estela del golpe
          if (sal > 0) {
            const xi = ex(1), yi = ey(1, 0);
            if (sal < 0.85) { g.globalAlpha = 1 - sal / 0.85; this.bastonIkik(x0, y0, xi, yi, sal < 0.2); }
            if (sal < 0.18) { g.globalAlpha = 0.8 * (1 - sal / 0.18); this.bolaPixel(xi, yi, 12, PALETA.pergamino2); this.bolaPixel(xi, yi, 8, PALETA.oro2); }   // destello del impacto
            g.globalAlpha = 1 - sal;
            this.ring(xi, yi + 2, Math.round(5 + sal * 22), PALETA.tinta, 1, 3); this.ring(xi, yi + 2, Math.round(5 + sal * 22), PALETA.oro2, 1, 1); this.ring(xi, yi + 2, Math.round(3 + sal * 13), PALETA.carmesi2, 1, 1);
            for (let s2 = -1; s2 <= 1; s2 += 2) { let px = cx, py = cy + 4; for (let i = 1; i <= 10; i++) { const q = i / 10, nx = Math.round(cx + ca * L * q - sa * s2 * ((i * 7) % 5 - 2)), ny = Math.round(cy + 4 + sa * L * q * 0.9 + ca * s2 * ((i * 5) % 4 - 1.5)); this.linea(px, py, nx, ny, PALETA.tinta, 0, 0, 1); px = nx; py = ny; } }   // grietas
            for (let i = 0; i < 9; i++) { const q = (i + 1) / 9, x = ex(q), y = ey(q, 0) + 4, h = Math.round(sal * (6 + (i % 3) * 3)), r2 = Math.max(1, Math.round(3 - sal * 2 + (i % 2))); this.bolaPixel(x, y - h, r2, i % 2 ? PALETA.piedra2 : PALETA.pergamino0); }   // polvo a lo largo
            for (let i = 0; i < 7; i++) { const b = -Math.PI / 2 + (i - 3) * 0.45, v = 18 + (i % 3) * 6, x = Math.round(xi + Math.cos(b) * v * sal), y = Math.round(yi + Math.sin(b) * v * sal + 30 * sal * sal); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 4); g.fillStyle = i % 2 ? PALETA.madera1 : PALETA.piedra2; g.fillRect(x, y, 2, 2); }   // piedras que saltan
            for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + 0.2, d = 6 + sal * 20; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.carmesi2; g.fillRect(Math.round(xi + Math.cos(b) * d), Math.round(yi + Math.sin(b) * d * 0.6), 1, 1); }   // chispas
          }
          g.globalAlpha = 1; break; }
        case 'escarbaIkik': { g.globalAlpha = 1 - t; this.ring(cx, cy + 6, Math.round(4 + t * 8), PALETA.madera2, 1, 1); g.globalAlpha = 1; break; }
        case 'entraTunelIkik': case 'saleTunelIkik': {   // Madriguera: estallido de tierra y hoyo
          const sale = f.k === 'saleTunelIkik';
          g.globalAlpha = 1 - t; g.fillStyle = PALETA.tinta; g.fillRect(cx - 7, cy + 2, 15, 5); g.fillStyle = PALETA.madera0; g.fillRect(cx - 6, cy + 3, 13, 3);
          for (let i = 0; i < 10; i++) { const b = -Math.PI / 2 + (i - 4.5) * 0.33, v = (sale ? 26 : 18) + (i % 3) * 5, x = Math.round(cx + Math.cos(b) * v * t), y = Math.round(cy + 2 + Math.sin(b) * v * t + 36 * t * t); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 4); g.fillStyle = i % 2 ? PALETA.madera1 : PALETA.madera2; g.fillRect(x, y, 2, 2); }
          g.globalAlpha = 1; break; }
        case 'coronaIkik': {   // Ikik: martillazo con 3 marcas — corona dorada que estalla
          g.globalAlpha = 1 - t; const y = cy - 30 - Math.round(t * 8);
          g.fillStyle = PALETA.tinta; g.fillRect(cx - 6, y - 4, 13, 8); g.fillStyle = PALETA.oro2; g.fillRect(cx - 5, y, 11, 3); for (const dx of [-5, 0, 5]) g.fillRect(cx + dx, y - 3, 1, 3); g.fillStyle = PALETA.carmesi2; g.fillRect(cx, y + 1, 1, 1);
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8, d = 6 + t * 14; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 10 + Math.sin(b) * d * 0.7), 1, 1); }
          g.globalAlpha = 1; break; }
        case 'saltaIkik': { g.globalAlpha = 1 - t; for (let i = 0; i < 5; i++) { const b = Math.PI + i * Math.PI / 4, d = 4 + t * 10; g.fillStyle = PALETA.piedra2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + 6 + Math.sin(b) * d * 0.4), 2, 1); } g.globalAlpha = 1; break; }
        case 'caeIkik': {   // Ikik: cae del salto — onda dorada y de polvo del radio; la última, más fuerte con estrellitas
          const R = Math.round((f.r || 80) * ESC), r = Math.round(R * (0.3 + 0.7 * Math.min(1, t * 2)));
          g.globalAlpha = (1 - t) * 0.25; this.discDither(cx, cy, r, PALETA.pergamino0, 2, 0); g.globalAlpha = 1 - t;
          this.ring(cx, cy, r, PALETA.tinta, 1, 3); this.ring(cx, cy, r, f.ultimo ? PALETA.oro2 : PALETA.pergamino1, 1, 1);
          for (let i = 0; i < 10; i++) { const b = i * TAU / 10, d = r * 0.9; g.fillStyle = i % 2 ? PALETA.piedra2 : PALETA.pergamino0; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d) - Math.round(t * 5), 2, 2); }
          if (f.ultimo) for (let i = 0; i < 5; i++) { const b = this.time * 4 + i * TAU / 5, x = Math.round(cx + Math.cos(b) * 10), y = Math.round(cy - 6 + Math.sin(b) * 4); g.fillStyle = PALETA.oro2; g.fillRect(x, y - 1, 1, 3); g.fillRect(x - 1, y, 3, 1); }
          g.globalAlpha = 1; break; }
        case 'marcaIkik': { g.globalAlpha = 1 - t; const y = cy - 14 - Math.round(t * 6); g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, y - 2, 5, 5); g.fillStyle = (f.n || 1) >= 3 ? PALETA.carmesi2 : PALETA.oro2; g.fillRect(cx - 1, y - 1, 3, 3); g.globalAlpha = 1; break; }
        case 'ratasIkik': {   // Ikik: se deshace en ratas — humo gris y la corona que cae
          g.globalAlpha = 1 - t; for (let i = 0; i < 10; i++) { const b = i * TAU / 10 + 0.3, d = 4 + t * 22; this.bolaPixel(Math.round(cx + Math.cos(b) * d), Math.round(cy - 6 + Math.sin(b) * d * 0.6), Math.max(1, Math.round(4 - t * 3)), i % 2 ? PALETA.piedra1 : PALETA.piedra2); }
          const y = cy - 26 + Math.round(t * t * 30); g.fillStyle = PALETA.tinta; g.fillRect(cx - 4, y - 3, 9, 6); g.fillStyle = PALETA.oro2; g.fillRect(cx - 3, y, 7, 2); for (const dx of [-3, 0, 3]) g.fillRect(cx + dx, y - 2, 1, 2);
          g.globalAlpha = 1; break; }
        case 'vuelveRataIkik': { const x2 = this.gx(f.x2), y2 = this.gy(f.y2), x = Math.round(cx + (x2 - cx) * t), y = Math.round(cy + (y2 - cy) * t); g.globalAlpha = 1 - t * 0.5; g.fillStyle = PALETA.piedra2; g.fillRect(x - 1, y - 1, 3, 2); g.fillStyle = PALETA.carmesi2; g.fillRect(x + 2, y, 1, 1); g.globalAlpha = 1; break; }
        case 'vuelveIkik': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(20 - t * 14), PALETA.oro2, 1, 2); for (let i = 0; i < 8; i++) { const b = i * TAU / 8, d = 22 * (1 - t); g.fillStyle = PALETA.piedra2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 4 + Math.sin(b) * d * 0.6), 2, 2); } g.globalAlpha = 1; break; }
        case 'mordidaIkik': { g.globalAlpha = 1 - t; g.fillStyle = PALETA.pergamino2; for (const dx of [-2, 0, 2]) { g.fillRect(cx + dx, cy - 10, 1, 2); g.fillRect(cx + dx, cy - 6, 1, 2); } g.globalAlpha = 1; break; }
        case 'alzaIkik': break;
        case 'bajaIkik': { g.globalAlpha = 1 - t; for (let i = 0; i < 4; i++) { g.fillStyle = PALETA.piedra2; g.fillRect(cx - 6 + i * 4, cy + 6 - Math.round(t * 3), 2, 1); } g.globalAlpha = 1; break; }
        case 'rayoArkion': {   // Arkion (Seba r3): rayo eléctrico rojo que cae del cielo sobre el objetivo
          const yb = cy - 6, yt = yb - 110, sem = Math.floor(f.x || 0) + Math.floor(f.y || 0), on = t < 0.55;
          if (on) {
            let px = cx + ((sem % 9) - 4) * 3, py = yt; const n = 9;
            for (let i = 1; i <= n; i++) { const x = i === n ? cx : Math.round(cx + ((((sem + i * 37) % 13) - 6) * 2) * (1 - i / n) + (Math.floor(this.time * 30 + i) % 2 ? 2 : -2) * (i < n ? 1 : 0)), y = Math.round(yt + (yb - yt) * i / n);
              const L = Math.max(1, Math.round(Math.hypot(x - px, y - py)));
              for (let k = 0; k <= L; k++) { const xx = Math.round(px + (x - px) * k / L), yy = Math.round(py + (y - py) * k / L); g.globalAlpha = 0.5 * (1 - t); g.fillStyle = PALETA.carmesi1; g.fillRect(xx - 2, yy - 1, 5, 3); g.globalAlpha = 1 - t; g.fillStyle = PALETA.carmesi2; g.fillRect(xx - 1, yy, 3, 1); g.fillStyle = PALETA.pergamino2; g.fillRect(xx, yy, 1, 1); }
              if (i === 4 || i === 6) { const bx = x + (i === 4 ? -7 : 6), by = y + 6; this.linea(x, y, bx, by, PALETA.carmesi2, 0, 0, 1); }   // ramitas
              px = x; py = y; }
          }
          g.globalAlpha = 1 - t; this.ring(cx, yb, Math.round(2 + t * 12), PALETA.carmesi2, 1, 2); this.ring(cx, yb, Math.round(1 + t * 7), PALETA.pergamino2, 1, 1);
          for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + sem, d = 3 + t * 12; g.fillStyle = i % 2 ? PALETA.carmesi2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(yb + Math.sin(b) * d * 0.6), 1, 1); }
          if (t < 0.15) { g.globalAlpha = 0.5; this.bolaPixel(cx, yb, 6, PALETA.carmesi2); }
          g.globalAlpha = 1; break; }
        case 'ondaArkion': { const R = Math.round((f.r || 230) * ESC); g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(R * (0.15 + t * 0.85)), PALETA.carmesi2, 1, 3); this.ring(cx, cy, Math.round(R * (0.1 + t * 0.8)), PALETA.oro2, 0.8, 1); g.globalAlpha = 0.25 * (1 - t); this.discDither(cx, cy, Math.round(R * (0.15 + t * 0.85)), PALETA.carmesi1, 2, 1); g.globalAlpha = 1; break; }   // Arkion: onda del llamado
        case 'escudoArkion': case 'escudoArkionRoto': { g.globalAlpha = 1 - t; for (let i = 0; i < 10; i++) { const b = i * TAU / 10, d = f.k === 'escudoArkionRoto' ? 10 + t * 16 : 22 - t * 6; g.fillStyle = i % 2 ? PALETA.carmesi1 : PALETA.oro2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 8 + Math.sin(b) * d), 2, 2); } g.globalAlpha = 1; break; }
        case 'punoArkion': { const a = f.a || 0, x = Math.round(cx + Math.cos(a) * 18), y = Math.round(cy - 8 + Math.sin(a) * 18); g.globalAlpha = 1 - t; this.ring(x, y, Math.round(3 + t * 8), PALETA.oro2, 1, 2); for (let i = 0; i < 6; i++) { const b = a - 1 + i * 0.4, d = 3 + t * 9; g.fillStyle = i % 2 ? PALETA.carmesi2 : PALETA.oro2; g.fillRect(Math.round(x + Math.cos(b) * d), Math.round(y + Math.sin(b) * d), 2, 2); } g.globalAlpha = 1; break; }   // Arkion: puñetazo
        case 'escudoArkionIni': case 'corrupcionArkionIni': case 'ondaArkionIni': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(3 + t * 12), PALETA.carmesi2, 0.9, 1); g.globalAlpha = 1; break; }
        case 'fogonazoMiller': {   // Seba r2: fogonazo fuerte del revólver con humo
          const a = f.a || 0, ca = Math.cos(a), sa = Math.sin(a), x = Math.round(cx + ca * 16), y = Math.round(cy - 8 + sa * 16), R = Math.round(7 * (1 - t) + 2);
          g.globalAlpha = 1 - t; this.bolaPixel(x, y, R + 2, PALETA.antorcha); this.bolaPixel(x, y, R, PALETA.oro2); this.bolaPixel(x, y, Math.max(1, R - 3), PALETA.pergamino2);
          for (let i = -1; i <= 1; i++) { const b = a + i * 0.5; for (let d = 0; d < 10 * (1 - t) + 3; d++) { g.fillStyle = PALETA.oro2; g.fillRect(Math.round(x + Math.cos(b) * d), Math.round(y + Math.sin(b) * d), 1, 1); } }
          g.globalAlpha = 0.5 * (1 - t); this.bolaPixel(Math.round(x - ca * 3), Math.round(y - 4 - t * 8), 3 + Math.round(t * 3), PALETA.piedra2); g.globalAlpha = 1; break; }
        case 'golpeTon': {   // Ton (Seba r3): salpicón de vino del tonelazo — gotas que saltan y caen, charquito y burbujas
          const R = Math.round((f.r || 60) * ESC), a = f.a || 0, x0 = Math.round(cx + Math.cos(a) * R * 0.7), y0 = Math.round(cy - 4 + Math.sin(a) * R * 0.7);
          g.globalAlpha = (1 - t) * 0.7; this.bolaPixel(x0, y0 + 6, Math.round(4 + t * 6), (f.simio ? PALETA.oro1 : PALETA.magenta1)); g.globalAlpha = (1 - t) * 0.6; this.bolaPixel(x0 - 1, y0 + 5, Math.round(2 + t * 4), (f.simio ? PALETA.oro2 : PALETA.magenta2));
          for (let i = 0; i < 12; i++) { const b = a - 1.4 + 2.8 * i / 11, v = 8 + (i % 3) * 5, x = Math.round(x0 + Math.cos(b) * v * t), y = Math.round(y0 + Math.sin(b) * v * t * 0.6 - Math.sin(Math.PI * t) * (8 + (i % 4) * 3) + t * t * 6); g.globalAlpha = 1 - t * 0.8; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i % 3 === 0 ? PALETA.pergamino2 : i % 2 ? (f.simio ? PALETA.oro2 : PALETA.magenta2) : (f.simio ? PALETA.oro1 : PALETA.magenta1); g.fillRect(x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2); }
          g.globalAlpha = 1 - t; this.ring(x0, y0, Math.round(3 + t * 9), (f.simio ? PALETA.oro2 : PALETA.magenta2), 1, 1); g.globalAlpha = 1; break; }
        case 'recargaMiller': { g.globalAlpha = 1 - t; const y = cy - 30 - Math.round(t * 8); g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, y - 1, 5, 8); g.fillStyle = PALETA.oro2; g.fillRect(cx - 1, y, 3, 6); g.globalAlpha = 1; break; }   // Miller: recarga una bala
        case 'granadaMillerBum': { const R = Math.round((f.r || 70) * ESC); g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(R * (0.4 + t * 0.6)), PALETA.pergamino2, 1, 3); this.discDither(cx, cy - Math.round(t * 6), Math.round(R * (0.3 + t * 0.6)), PALETA.piedra2, 2, 1); for (let i = 0; i < 8; i++) { const b = i * TAU / 8; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(Math.round(cx + Math.cos(b) * R * t), Math.round(cy + Math.sin(b) * R * t * 0.7), 2, 2); } g.globalAlpha = 1; break; }
        case 'eructoTon': { const R = Math.round((f.r || 95) * ESC); g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(R * (0.3 + t * 0.7)), (f.simio ? PALETA.oro2 : PALETA.magenta2), 1, 3); this.ring(cx, cy, Math.round(R * (0.2 + t * 0.6)), PALETA.pergamino2, 0.8, 1); g.globalAlpha = 1; break; }   // Ton: eructo que aturde
        case 'barrilTonBum': case 'botellaTonRompe': { const R = Math.round((f.r || 40) * ESC); g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(R * (0.4 + t * 0.6)), (f.simio ? PALETA.oro2 : PALETA.magenta2), 1, 2); for (let i = 0; i < 8; i++) { const b = i * TAU / 8; g.fillStyle = i % 2 ? (f.simio ? PALETA.oro2 : PALETA.magenta2) : PALETA.bosque2; g.fillRect(Math.round(cx + Math.cos(b) * R * t), Math.round(cy - 4 + Math.sin(b) * R * t * 0.7 - Math.sin(Math.PI * t) * 6), 2, 2); } g.globalAlpha = 1; break; }   // Ton: estalla el barril o la botella
        case 'resacaTon': case 'tragoTon': { g.globalAlpha = 1 - t; g.fillStyle = PALETA.bosque2; const y = cy - 22 - Math.round(t * 10); g.fillRect(cx - 1, y - 3, 3, 7); g.fillRect(cx - 3, y - 1, 7, 3); g.globalAlpha = 1; break; }   // Ton: se cura
        case 'pisaVinoTon': { g.globalAlpha = 1 - t; g.fillStyle = f.cura ? PALETA.bosque2 : (f.simio ? PALETA.oro2 : PALETA.magenta2); for (let i = 0; i < 4; i++) g.fillRect(cx - 5 + i * 3, cy + 2 - Math.round(t * 6) - (i % 2) * 2, 2, 2); g.globalAlpha = 1; break; }
        case 'rodadaMillerSale': case 'rodadaMillerFin': case 'granadaMillerLanza': case 'apuntaMillerIni': case 'barrilTonLanza': case 'canalTonIni': case 'tandaTon': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(3 + t * 10), PALETA.pergamino2, 0.8, 1); g.globalAlpha = 1; break; }
        case 'frenaMuroNymora': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(3 + t * 10), PALETA.vacio2, 0.9, 2); for (let i = 0; i < 5; i++) { const b = i * TAU / 5 + t * 3; g.fillStyle = i % 2 ? PALETA.bosque2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * (3 + t * 10)), Math.round(cy - 8 + Math.sin(b) * (3 + t * 8)), 2, 2); } g.globalAlpha = 1; break; }   // Nymora: algo se frenó en su muro
        case 'curaNymora': { g.globalAlpha = 1 - t; g.fillStyle = PALETA.bosque2; const y = cy - 18 - Math.round(t * 10); g.fillRect(cx - 1, y - 3, 3, 7); g.fillRect(cx - 3, y - 1, 7, 3); g.globalAlpha = 1; break; }   // Nymora: cura de la mariposa
        case 'truequeNymora': { for (const [x, y] of [[cx, cy], [this.gx(f.x2 || 0), this.gy(f.y2 || 0)]]) { g.globalAlpha = 1 - t; this.ring(x, y - 8, Math.round(4 + t * 14), PALETA.vacio2, 0.9, 2); for (let i = 0; i < 4; i++) { const b = i * TAU / 4 + t * 4; this.mariposaNymora(Math.round(x + Math.cos(b) * (4 + t * 12)), Math.round(y - 8 + Math.sin(b) * (4 + t * 8)), 1, t * 3 + i, i % 2 ? PALETA.vacio2 : PALETA.bosque2); } } g.globalAlpha = 1; break; }   // Nymora: trueque
        case 'unionNymora': case 'finUnionNymora': { const c = f.enemigo ? PALETA.vacio2 : PALETA.bosque2, R = f.r ? Math.round(f.r * ESC) : 18; g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(R * (0.3 + t * 0.7)), c, 1, 2); g.globalAlpha = 1; break; }
        case 'muroNymora': case 'lanzaTruequeNymora': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(3 + t * 12), PALETA.vacio2, 0.8, 1); g.globalAlpha = 1; break; }
        case 'rodadaZeekAturde': { g.globalAlpha = 1 - t; const R = Math.round((f.r || 55) * ESC); this.ring(cx, cy, Math.round(R * (0.4 + t * 0.6)), PALETA.oro2, 0.9, 2); for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + t * 3; this.llamaZeek(Math.round(cx + Math.cos(b) * R * (0.4 + t * 0.6)), Math.round(cy + Math.sin(b) * R * 0.5 * (0.4 + t * 0.6)), 2, t); } g.globalAlpha = 1; break; }   // Zeek: onda del mini aturdimiento
        case 'rodadaZeekSale': case 'columnasZeek': case 'alientoZeekIni': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(3 + t * 12), PALETA.antorcha, 0.8, 1); g.globalAlpha = 1; break; }
        case 'contagioJuice': { g.globalAlpha = 1 - t; const x2 = this.gx(f.x2), y2 = this.gy(f.y2); this.linea(x2, y2 - 8, cx, cy - 8, PALETA.bosque2, 1, Math.floor(this.time * 20), 1); this.ring(cx, cy - 8, Math.round(3 + t * 10), PALETA.bosque2, 1, 1); g.globalAlpha = 1; break; }   // el veneno salta a un aliado
        case 'corteAzka': case 'ilusionAzka': {   // Azka: sablazo en línea con estela de siluetas rosadas; la ilusión aparece, cruza y se va
          const x1 = this.gx(f.x1), y1 = this.gy(f.y1) - 6, x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 6, e = 1 - t, izq = x2 < x1;
          if (t < 0.55) {
            const n = f.k === 'ilusionAzka' ? 1 : 4;
            for (let i = 0; i < n; i++) {
              const k = f.k === 'ilusionAzka' ? Math.min(1, t * 3) : (i + 1) / (n + 1), al = f.k === 'ilusionAzka' ? 0.8 * (1 - t / 0.55) : (0.25 + 0.15 * i) * (1 - t / 0.55);
              this.rosaAzka(al, () => this.dibujaAzka({ id: 'e' + i, az: 0 }, Math.round(x1 + (x2 - x1) * k), Math.round(y1 + (y2 - y1) * k) + 6, izq, false, { t: 0.15, T: 0.3, tipo: 'tajoAzka' }, 0, true), Math.round(x1 + (x2 - x1) * k), Math.round(y1 + (y2 - y1) * k) + 6);
            }
          }
          g.globalAlpha = e; this.linea(x1, y1, x2, y2, PALETA.tinta, 0, 0, 6); this.linea(x1, y1, x2, y2, PALETA.magenta1, 0, 0, 4); this.linea(x1, y1, x2, y2, PALETA.magenta2, 0, 0, 2); this.linea(x1, y1, x2, y2, PALETA.pergamino2, 0, 0, 1);
          for (let i = 0; i < 10; i++) { const k = i / 9, x = Math.round(x1 + (x2 - x1) * k), y = Math.round(y1 + (y2 - y1) * k - t * 14 - (i % 3) * 3); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 3); g.fillStyle = i % 2 ? PALETA.magenta2 : PALETA.pergamino2; g.fillRect(x, y, 2, 1); }
          g.globalAlpha = 1; break;
        }
        case 'canalAzka': case 'desenvaineAzka': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(3 + t * 10), PALETA.magenta2, 1, 1); g.globalAlpha = 1; break; }
        case 'clonesAzka': case 'clonAzkaSeVa': case 'petalosAzka': { g.globalAlpha = 1 - t; const R = f.r ? Math.round(f.r * ESC * t) : Math.round(4 + t * 12); this.ring(cx, cy - (f.r ? 0 : 6), R, PALETA.magenta2, 0.8, 1); for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + t * 2; g.fillStyle = i % 2 ? PALETA.magenta2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * R), Math.round(cy - (f.r ? 0 : 6) + Math.sin(b) * R * 0.8), 2, 1); } g.globalAlpha = 1; break; }
        case 'selloAzka': { g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(f.r * ESC * (0.4 + t * 0.6)), PALETA.magenta2, 1, 2); for (let i = 0; i < 12; i++) { const b = i * TAU / 12, d = 3 + t * 22; g.fillStyle = PALETA.tinta; g.fillRect(Math.round(cx + Math.cos(b) * d) - 1, Math.round(cy - 8 + Math.sin(b) * d * 0.8 - Math.sin(Math.PI * t) * 8) - 1, 4, 3); g.fillStyle = i % 2 ? PALETA.magenta2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 8 + Math.sin(b) * d * 0.8 - Math.sin(Math.PI * t) * 8), 2, 1); } g.globalAlpha = 1; break; }   // la copia estalla en pétalos y queda el sello
        case 'bolsaPippinCae': {   // la bolsa revienta: monedas que saltan y anillo dorado
          const R = Math.round(f.r * ESC); g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(R * (0.5 + t * 0.5)), PALETA.oro2, 1, 2); this.discDither(cx, cy, Math.round(R * 0.6 * (1 - t)), PALETA.vacio2, 2, 3);
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + 0.3, d = 4 + t * R * 0.8; this.monedaGiraPippin(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.6 - Math.sin(Math.PI * t) * 10), this.time + i, 1); }
          g.globalAlpha = 1; break;
        }
        case 'aturdeBolsaPippin': { g.globalAlpha = 1 - t; for (let i = 0; i < 3; i++) { const b = this.time * 6 + i * TAU / 3; this.monedaGiraPippin(Math.round(cx + Math.cos(b) * 8), Math.round(cy - 28 + Math.sin(b) * 3), this.time + i, 1); } g.globalAlpha = 1; break; }
        case 'sueltaMonedaPippin': { g.globalAlpha = 1 - t; this.monedaGiraPippin(cx, Math.round(cy - 10 - Math.sin(Math.PI * t) * 12), this.time, 2); g.globalAlpha = 1; break; }
        case 'tomaMonedaPippin': { g.globalAlpha = 1 - t; this.ring(cx, cy - 4, Math.round(2 + t * 8), PALETA.oro2, 1, 1); g.fillStyle = PALETA.oro2; g.fillRect(cx - 1, Math.round(cy - 10 - t * 10), 3, 1); g.fillRect(cx, Math.round(cy - 11 - t * 10), 1, 3); g.globalAlpha = 1; break; }
        case 'preparaClonPippin': case 'clonPippin': case 'clonPippinSeVa': { g.globalAlpha = 1 - t; for (let i = 0; i < 5; i++) { const b = i * TAU / 5 + 0.5, d = 3 + t * 10; this.discDither(Math.round(cx + Math.cos(b) * d), Math.round(cy - 8 + Math.sin(b) * d * 0.7 - t * 4), 4, i % 2 ? PALETA.vacio1 : PALETA.noche, 2, i); } g.globalAlpha = 1; break; }
        case 'castigoClonPippin': {   // el doble estalla en oro y la estatua salta al que lo rompió
          g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(4 + t * 14), PALETA.oro2, 1, 2);
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8, d = 3 + t * 14; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.oro1; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 8 + Math.sin(b) * d), 2, 2); }
          if (Number.isFinite(f.x2)) { const x2 = this.gx(f.x2), y2 = this.gy(f.y2); this.linea(cx, cy - 8, x2, y2 - 8, PALETA.oro2, 1, 3, 1); }
          g.globalAlpha = 1; break;
        }
        case 'canalPippin': case 'lanzaNuggetPippin': { g.globalAlpha = 1 - t; this.ring(cx, cy - 4, Math.round(4 + t * 12), PALETA.oro2, 0.8, 1); g.globalAlpha = 1; break; }
        case 'nuggetPippinCae': {   // la pepita cae: destello dorado y onda que convierte en oro
          const R = Math.round(f.r * ESC); g.globalAlpha = 1 - t; this.discDither(cx, cy, Math.round(R * (0.3 + t * 0.7)), PALETA.oro2, 2, Math.floor(this.time * 20)); this.ring(cx, cy, Math.round(R * (0.4 + t * 0.6)), PALETA.oro2, 1, 2); this.ring(cx, cy, Math.round(R * t), PALETA.pergamino2, 1, 1);
          g.globalAlpha = 1; break;
        }
        case 'rompeOroPippin': {   // termina la parálisis: el oro se quiebra en pedazos
          const R = Math.round(f.r * ESC); g.globalAlpha = 1 - t;
          for (let i = 0; i < 14; i++) { const b = i * TAU / 14 + 0.2, d = R * (0.3 + 0.7 * hash(i, 5, 3)) * (0.6 + t * 0.5); g.fillStyle = i % 3 ? PALETA.oro1 : PALETA.oro2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.6 - Math.sin(Math.PI * t) * 8), 2, 2); }
          g.globalAlpha = 1; break;
        }
        case 'tajoGiroHazak': case 'golpeCimitarraHazak': { g.globalAlpha = 1 - t; const R = f.k === 'golpeCimitarraHazak' ? 14 : 9; this.ring(cx, cy - 8, Math.round(3 + t * R), PALETA.carmesi2, 1, 2); g.fillStyle = PALETA.pergamino2; for (let i = 0; i < 4; i++) { const b = i * 1.57 + 0.6, d = 3 + t * R; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 8 + Math.sin(b) * d), 1, 1); } g.globalAlpha = 1; break; }
        case 'giroHazakIni': { g.globalAlpha = 1 - t; this.ring(cx, cy - 6, Math.round(6 + t * HABILIDADES.giroHazak.radio * ESC), PALETA.carmesi2, 0.8, 2); g.globalAlpha = 1; break; }
        case 'furiaHazak': { g.globalAlpha = 1 - t; this.discDither(cx, cy - 10, Math.round(8 + t * 14), PALETA.carmesi2, 2, Math.floor(this.time * 16)); this.ring(cx, cy - 10, Math.round(6 + t * 18), PALETA.pergamino2, 0.6, 1); g.globalAlpha = 1; break; }
        case 'furiaListaHazak': { g.globalAlpha = 1 - t; this.ring(cx, cy - 10, Math.round(4 + t * 14), PALETA.carmesi2, 1, 2); g.globalAlpha = 1; break; }
        case 'ejecutaHazak': {   // ejecución: tajo en cruz rojo y destello
          g.globalAlpha = 1 - t; const R = Math.round(6 + t * 10), y = cy - 10;
          this.linea(cx - R, y - R, cx + R, y + R, PALETA.carmesi2, 0, 1, 2); this.linea(cx - R, y + R, cx + R, y - R, PALETA.carmesi2, 0, 2, 2); this.linea(cx - R + 1, y - R, cx + R - 1, y + R, PALETA.pergamino2, 0, 3, 1);
          this.discDither(cx, y, Math.round(4 + t * 8), PALETA.carmesi1, 2, 1); g.globalAlpha = 1; break;
        }
        case 'lanzaCimitarrasHazak': case 'atrapaHazak': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(4 + t * 10), PALETA.carmesi2, 1, 1); g.globalAlpha = 1; break; }
        case 'estallidoHazak': {   // Último aliento: los tatuajes estallan
          const R = Math.round(f.r * ESC); g.globalAlpha = 1 - t;
          this.discDither(cx, cy - 4, Math.round(R * (0.3 + t * 0.7)), PALETA.carmesi2, 2, Math.floor(this.time * 20)); this.ring(cx, cy - 4, Math.round(R * (0.4 + t * 0.6)), PALETA.carmesi2, 1, 2);
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8, d = 4 + t * R; this.linea(cx, cy - 4, Math.round(cx + Math.cos(b) * d), Math.round(cy - 4 + Math.sin(b) * d * 0.7), i % 2 ? PALETA.carmesi2 : PALETA.pergamino2, 0, i, 1); }
          g.globalAlpha = 1; break;
        }
        case 'caeEstrellaEliza': {   // impacto del orbe: destello, anillo y chispas estelares
          const R = Math.round(f.r * ESC); g.globalAlpha = 1 - t;
          this.discDither(cx, cy - 2, Math.round(R * (0.4 + t * 0.6)), PALETA.vacio2, 2, Math.floor(this.time * 20)); this.ring(cx, cy, Math.round(R * (0.5 + t * 0.6)), PALETA.marea2, 1, 2);
          for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + 0.3, d = 4 + t * R; this.estrellitaEliza(Math.round(cx + Math.cos(b) * d), Math.round(cy - 4 + Math.sin(b) * d * 0.7), t < 0.5 ? 2 : 1, i % 2 ? PALETA.marea2 : PALETA.vacio2); }
          g.globalAlpha = 1; break;
        }
        case 'golpeBumeranEliza': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(4 + t * 14), PALETA.vacio2, 1, 2); this.estrellitaEliza(cx, cy - 10, Math.round(5 * (1 - t)) + 1, PALETA.pergamino2); g.globalAlpha = 1; break; }
        case 'lanzaBumeranEliza': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(4 + t * 12), PALETA.marea2, 1, 1); g.globalAlpha = 1; break; }
        case 'nocheEliza': {   // Manto de la noche: cúpula oscura que se abre con estrellas
          const R = Math.round(f.r * ESC * (0.3 + t * 0.7)); g.globalAlpha = 0.5 * (1 - t); this.discDither(cx, cy, R, PALETA.noche, 2, 0); g.globalAlpha = 1 - t; this.ring(cx, cy, R, PALETA.vacio2, 0.8, 2);
          for (let i = 0; i < 10; i++) { const b = i * TAU / 10 + 0.4, d = R * (0.4 + 0.6 * hash(i, 3, 7)); this.estrellitaEliza(Math.round(cx + Math.cos(b) * d), Math.round(cy - 6 + Math.sin(b) * d * 0.7), (i + Math.floor(t * 8)) % 3 ? 1 : 2, i % 2 ? PALETA.pergamino2 : PALETA.marea2); }
          g.globalAlpha = 1; break;
        }
        case 'mantoEliza': { g.globalAlpha = 0.7 * (1 - t); this.discDither(cx, cy - 8, Math.round(8 + t * 6), PALETA.noche, 2, 1); g.globalAlpha = 1 - t; for (let i = 0; i < 4; i++) this.estrellitaEliza(cx - 6 + i * 4, cy - 14 - Math.round(t * 10) + (i % 2) * 4, 1, PALETA.vacio2); g.globalAlpha = 1; break; }
        case 'buffElizaGolpe': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(4 + t * 12), PALETA.vacio2, 1, 2); this.estrellitaEliza(cx, cy - 10, 4, PALETA.oro2); const s2 = texto('+' + HABILIDADES.nocheEliza.extra, PALETA.vacio2); g.drawImage(s2, cx - (s2.width >> 1), cy - 30 - Math.round(t * 8)); g.globalAlpha = 1; break; }
        case 'listaEliza': { g.globalAlpha = 1 - t; this.estrellitaEliza(cx, cy - 46, Math.round(2 + t * 6), PALETA.oro2); g.globalAlpha = 1; break; }
        case 'chispaRayoArgus': {   // el rayo de Argus sacude al enemigo: descarga con ramas eléctricas y destello
          const y = cy - 9, sd = Math.floor(this.time * 30); g.globalAlpha = 1 - t;
          this.discDither(cx, y, Math.round(6 + t * 6), PALETA.acero2, 2, sd); this.ring(cx, y, Math.round(5 + t * 10), PALETA.pergamino2, 1, 1);
          for (let i = 0; i < 5; i++) { const b = i * TAU / 5 + sd * 0.7; this.zigzagArgus(cx, y, Math.round(cx + Math.cos(b) * (10 + t * 8)), Math.round(y + Math.sin(b) * (9 + t * 6)), sd + i * 3, 3, 1); }
          g.globalAlpha = 1; break;
        }
        case 'tomaManaArgus': {   // Argus toma una recarga de maná: destello celeste y «+30» de maná
          g.globalAlpha = 1 - t; this.ring(cx, cy - 6, Math.round(4 + t * 16), PALETA.acero2, 1, 2);
          const s2 = texto('+' + f.n, PALETA.acero2); g.drawImage(s2, cx - (s2.width >> 1), cy - 24 - Math.round(t * 10)); g.globalAlpha = 1; break;
        }
        case 'saltoArgusSale': {   // al salir del salto: silueta de Argus que se desvanece en runas
          if (t < 0.6) { g.globalAlpha = 0.55 * (1 - t / 0.6); g.drawImage(argusGrande(0).der, cx - 9, cy + 8 - 23); g.globalAlpha = 1; } this.circuloArgus(cx, cy, Math.round(14 * (1 - t)) + 2, this.time * 4, 1 - t, 6); g.globalAlpha = 1 - t; for (let i = 0; i < 6; i++) { const b = i * TAU / 6, d = 4 + t * 10; g.fillStyle = PALETA.acero2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 8 - t * 10 + Math.sin(b) * d * 0.5), 1, 2); } g.globalAlpha = 1; break; }
        case 'saltoArgusLlega': { this.circuloArgus(cx, cy, Math.round(6 + t * 18), -this.time * 4, 1 - t, 8); g.globalAlpha = (1 - t) * 0.6; this.discDither(cx, cy - 8, Math.round(8 * (1 - t)) + 2, PALETA.acero2, 2, Math.floor(this.time * 20)); g.globalAlpha = 1; break; }
        case 'rayoArgusIni': { this.circuloArgus(cx, cy, Math.round(8 + t * 10), this.time * 3, 1 - t, 6); break; }
        case 'bolaArgusIni': case 'bolaArgusFin': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(4 + t * 18), PALETA.acero2, 1, 2); this.ring(cx, cy - 8, Math.round(2 + t * 10), PALETA.pergamino2, 0.7, 1); g.globalAlpha = 1; this.circuloArgus(cx, cy, Math.round(10 + t * 6), this.time * 5, 1 - t, 6); break; }
        case 'golpeBolaArgus': {   // la bola atraviesa a un enemigo: cruz de runas, anillo y descarga
          g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(4 + t * 14), PALETA.acero2, 1, 2);
          for (let i = 0; i < 4; i++) { const b = i * TAU / 4 + 0.3; this.zigzagArgus(cx, cy - 8, Math.round(cx + Math.cos(b) * (8 + t * 12)), Math.round(cy - 8 + Math.sin(b) * (8 + t * 10)), i + 11, 3, 1); }
          for (let i = 0; i < 4; i++) { const b = i * TAU / 4 + 0.785, d = 5 + t * 12; this.runitaArgus(Math.round(cx + Math.cos(b) * d), Math.round(cy - 8 + Math.sin(b) * d), PALETA.pergamino2, i + 1); }
          g.globalAlpha = 1; break;
        }
        case 'ecoArgus': {   // Eco rúnico: hilo de runas desde el enemigo que lanzó la habilidad hasta Argus
          const x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 10; g.globalAlpha = 1 - t;
          for (let i = 0; i < 5; i++) { const k = Math.min(1, t * 1.6 + i * 0.08), x = Math.round(x2 + (cx - x2) * k), y = Math.round(y2 + (cy - 10 - y2) * k); g.fillStyle = PALETA.acero2; g.fillRect(x, y, 2, 2); }
          if (t > 0.5) { const s2 = texto('+' + PASIVAS.ecoArgus.cura, PALETA.acero2); g.drawImage(s2, cx - (s2.width >> 1), cy - 30 - Math.round(t * 6)); }
          g.globalAlpha = 1; break;
        }
        case 'choqueKaio': {   // descarga al terminar Imbuir energía: doble anillo, fuego azul en el borde y muchos rayos
          const R = Math.round(f.r * ESC * (0.3 + t * 0.7)); g.globalAlpha = 1 - t * 0.8;
          g.globalAlpha = 0.35 * (1 - t); this.discDither(cx, cy - 4, R, PALETA.marea1, 2, Math.floor(this.time * 16)); g.globalAlpha = 1 - t * 0.8; this.ring(cx, cy - 4, R, PALETA.marea2, 1, 2); this.ring(cx, cy - 4, Math.max(1, R - 4), PALETA.pergamino2, 0.6, 1);
          for (let i = 0; i < 12; i++) { const b = i * TAU / 12 + 0.3; this.rayoKaio(Math.round(cx + Math.cos(b) * 8), Math.round(cy - 6 + Math.sin(b) * 8), Math.round(cx + Math.cos(b) * R), Math.round(cy - 4 + Math.sin(b) * R), i % 3 ? PALETA.marea2 : PALETA.oro2, i + 7 + Math.floor(t * 6)); }
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8; this.llama(Math.round(cx + Math.cos(b) * R), Math.round(cy - 2 + Math.sin(b) * R), 0.7 * (1 - t), 'azul', i); }
          g.globalAlpha = 1; break;
        }
        case 'rayoKaio': { g.globalAlpha = 1 - t; this.rayoKaio(cx, cy - 8, this.gx(f.x2), this.gy(f.y2) - 8, PALETA.marea2, Math.floor(this.time * 30)); g.globalAlpha = 1; break; }
        case 'estallaKaio': {   // Ráfaga de puños: estalla la energía acumulada en el enemigo (fuego azul, oro y rayos)
          const R = Math.round(5 + t * (10 + f.n * 4)); g.globalAlpha = 1 - t;
          this.discDither(cx, cy - 8, R, PALETA.oro2, 2, Math.floor(this.time * 20)); this.ring(cx, cy - 8, R + 2, PALETA.marea2, 1, 2); this.ring(cx, cy - 8, R + 5, PALETA.oro2, 0.6, 1);
          for (let i = 0; i < 4 + f.n * 2; i++) { const b = i * TAU / (4 + f.n * 2), d = R + 3; g.fillStyle = i % 2 ? PALETA.pergamino2 : PALETA.oro2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 8 + Math.sin(b) * d), 2, 2); }
          for (let i = 0; i < f.n + 2; i++) { const b = i * TAU / (f.n + 2) + 0.5; this.rayoKaio(cx, cy - 8, Math.round(cx + Math.cos(b) * (R + 8)), Math.round(cy - 8 + Math.sin(b) * (R + 8)), PALETA.marea2, i + 3); }
          for (let i = 0; i < 4; i++) this.llama(cx - 9 + i * 6, cy + 2, 0.7 * (1 - t), 'azul', i);
          g.globalAlpha = 1; break;
        }
        case 'aturdeKaio': { g.globalAlpha = 1 - t; for (let i = 0; i < 5; i++) { const b = i * TAU / 5 + t * 4, d = 4 + t * 8; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.marea2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 10 + Math.sin(b) * d * 0.6), 2, 1); } g.globalAlpha = 1; break; }
        case 'energiaKaio': case 'golpesKaio': { const col = f.k === 'energiaKaio' ? PALETA.marea2 : PALETA.oro2; g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(6 + t * 14), col, 1, 2); g.globalAlpha = 1; break; }
        case 'ganchoKaio': {   // gancho K.O. (Seba 24-11): fuego azul y rayos en toda la zona del golpe y una columna de energía azul donde pega
          const RR = Math.round(f.r * ESC), x = this.gx(f.cx ?? f.x), y = this.gy(f.cy ?? f.y), vida = Math.max(0, 1 - t);
          g.globalAlpha = 0.4 * vida; this.discDither(x, y, RR, PALETA.marea1, 2, Math.floor(this.time * 14)); g.globalAlpha = 1;
          for (let i = 0; i < 14; i++) { const b = TAU * hash(i, 3, 11), d = RR * Math.sqrt(hash(i, 5, 13)); this.llama(Math.round(x + Math.cos(b) * d), Math.round(y + 2 + Math.sin(b) * d * 0.8), (0.6 + 0.5 * hash(i, 9, 3)) * Math.min(1, vida * 1.6), 'azul', i * 1.3); }
          g.globalAlpha = Math.min(1, vida * 1.4);
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + t * 2; this.rayoKaio(x, y - 12, Math.round(x + Math.cos(b) * RR), Math.round(y + Math.sin(b) * RR * 0.8), i % 2 ? PALETA.oro2 : PALETA.marea2, i + Math.floor(t * 8) * 7); }
          this.ring(x, y, Math.round(RR * (0.4 + t * 0.8)), PALETA.oro2, 1, 2); this.ring(x, y, RR, PALETA.marea2, 0.8, 1);
          const hh = Math.round(64 * Math.min(1, t * 4)), w = Math.round(14 * (1 - t * 0.5));   // columna de energía azul
          g.globalAlpha = 0.6 * vida; this.discDither(x, y - (hh >> 1), w, PALETA.marea1, 2, Math.floor(this.time * 18));
          g.globalAlpha = 0.85 * vida; g.fillStyle = PALETA.marea1; g.fillRect(x - (w >> 1), y - hh, w, hh); g.fillStyle = PALETA.marea2; g.fillRect(x - (w >> 2), y - hh, (w >> 1) + 1, hh); g.fillStyle = PALETA.pergamino2; g.fillRect(x - 1, y - hh, 3, hh);
          for (let i = 0; i < 6; i++) { const ph = (t * 3 + i / 6) % 1; this.llama(x + Math.round(Math.sin(i * 2.3) * w * 0.5), y - Math.round(ph * hh), 0.7 * vida, 'azul', i * 2); }
          g.globalAlpha = 1; break;
        }
        case 'shockBipper': {   // antena de Bipper: rayo desde la esfera hasta el enemigo que lo dañó
          g.globalAlpha = 1 - t; const x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 8;
          this.rayoKaio(cx, cy - 28, x2, y2, PALETA.marea2, Math.floor(this.time * 30)); this.rayoKaio(cx, cy - 28, x2, y2, PALETA.oro2, Math.floor(this.time * 30) + 9);
          this.ring(x2, y2, Math.round(3 + t * 8), PALETA.marea2, 1, 1); g.globalAlpha = 1; break;
        }
        case 'koKaio': {   // «K.O.» sobre el enemigo con estrellas
          const s = texto('K.O.', PALETA.oro2), y = cy - 30 - Math.round(t * 10); if (t < 0.8 || Math.floor(f.age * 20) % 2) g.drawImage(s, cx - (s.width >> 1), y);
          g.globalAlpha = 1 - t; for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + t * 3, d = 6 + t * 16; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.marea2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 10 + Math.sin(b) * d * 0.7), 2, 2); } g.globalAlpha = 1; break;
        }
        case 'misilesBipper': case 'saltaBipper': { g.globalAlpha = (1 - t) * 0.8; for (let i = 0; i < 6; i++) { const b = i * TAU / 6, d = 4 + t * 12; this.discDither(Math.round(cx + Math.cos(b) * d), Math.round(cy - 4 + Math.sin(b) * d * 0.5 - t * 6), 2 + Math.round(t * 2), PALETA.piedra3, 2, 0); } g.globalAlpha = 1; break; }
        case 'antenaBipper': { g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(f.r * ESC * (0.2 + 0.8 * t)), PALETA.marea2, 1, 2); g.globalAlpha = 1; break; }
        case 'boomRobot': case 'boomPieza': {   // explosión del robot (grande) o de una pieza (chica): fuego, anillo y escombros
          const big = f.k === 'boomRobot', R = Math.round(f.r * ESC * (0.3 + t * 0.7));
          g.globalAlpha = 1 - t; this.discDither(cx, cy - 4, R, t < 0.3 ? PALETA.oro2 : PALETA.antorcha, 2, Math.floor(this.time * 20)); this.discDither(cx, cy - 4, Math.round(R * 0.6), t < 0.3 ? PALETA.pergamino2 : PALETA.carmesi2, 2, 1);
          this.ring(cx, cy, R + 2, PALETA.carmesi1, 1, big ? 2 : 1);
          for (let i = 0; i < (big ? 10 : 5); i++) { const b = i * TAU / (big ? 10 : 5) + 0.4, d = R * 0.6 + t * (big ? 24 : 12), y = Math.round(cy - 4 + Math.sin(b) * d * 0.7 - Math.sin(Math.PI * t) * 10); g.fillStyle = PALETA.tinta; g.fillRect(Math.round(cx + Math.cos(b) * d) - 1, y - 1, 4, 4); g.fillStyle = i % 3 ? PALETA.piedra2 : PALETA.madera1; g.fillRect(Math.round(cx + Math.cos(b) * d), y, 2, 2); }
          g.globalAlpha = 1; break;
        }
        case 'robotRoto': {   // el robot se rompe (sin explotar): se desarma en piedras y polvo
          g.globalAlpha = 1 - t * 0.8;
          for (let i = 0; i < 9; i++) { const b = -Math.PI / 2 + (i - 4) * 0.4, v = 10 + (i % 3) * 5, x = Math.round(cx + Math.cos(b) * v * t * 1.5), y = Math.round(cy - 12 + Math.sin(b) * v * t + 30 * t * t); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = i % 3 ? PALETA.piedra2 : PALETA.madera1; g.fillRect(x - 1, y - 1, 3, 3); }
          this.discDither(cx, cy + 2, Math.round(6 + t * 12), PALETA.piedra3, 2, 0); g.globalAlpha = 1; break;
        }
        case 'montaBipper': {   // las piezas del robot vuelan hacia Bipper
          for (let i = 0; i < 10; i++) { const b = i * TAU / 10 + 0.3, d = 34 * (1 - Math.min(1, t * 1.1)), x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy - 12 + Math.sin(b) * d * 0.8); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = i % 3 ? PALETA.piedra2 : PALETA.madera1; g.fillRect(x - 1, y - 1, 3, 3); }
          break;
        }
        case 'vuelveRobot': {   // el robot quedó armado: destello dorado, anillo y polvo
          g.globalAlpha = 1 - t; this.ring(cx, cy - 10, Math.round(10 + t * 26), PALETA.oro2, 1, 2); this.ring(cx, cy + 4, Math.round(8 + t * 16), PALETA.piedra3, 0.7, 1);
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8, d = 14 + t * 14; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 12 + Math.sin(b) * d * 0.7), 2, 2); }
          g.globalAlpha = 1; break;
        }
        case 'gotaAnn': {   // gota de la Tormenta: chispa violeta que cae y salpica
          if (t < 0.55) { const k = t / 0.55, y = cy - Math.round((1 - k) * 34); g.fillStyle = PALETA.tinta; g.fillRect(cx - 1, y - 1, 4, 7); g.fillStyle = PALETA.vacio2; g.fillRect(cx, y, 2, 5); g.fillStyle = PALETA.pergamino2; g.fillRect(cx, y + 4, 2, 1); }
          else { const k = (t - 0.55) / 0.45; g.globalAlpha = 1 - k; this.ring(cx, cy, Math.round(2 + k * 9), PALETA.vacio2, 1, 1); this.discDither(cx, cy, Math.round(2 + k * 3), PALETA.vacio1, 2, 0); g.globalAlpha = 1; }
          break;
        }
        case 'annGolpeFuerte': { g.globalAlpha = 1 - t; this.arc(cx, cy - 8, 18, f.a - 0.9, f.a + 0.9, PALETA.vacio2, 2); g.globalAlpha = 1; break; }
        case 'giroAnn': break;
        case 'estallidoAnn': break;   // Seba (23-11 r7): los estallidos se dibujan pegados al paraguas (dibujaAnn)
        case 'boleaToca': case 'boleaAta': {   // Zinro: la boleadora se enrolla
          g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(4 + t * 10), PALETA.madera2, 1, 2); this.ring(cx, cy - 8, Math.round(2 + t * 7), PALETA.acero2, 1, 1); g.globalAlpha = 1;
          if (f.k === 'boleaAta') { g.globalAlpha = 1 - t; const x2 = this.gx(f.x2), y2 = this.gy(f.y2); this.linea(cx, cy - 10, x2, y2 - 10, PALETA.acero2, 4, Math.floor(t * 20), 1); g.globalAlpha = 1; }
          break;
        }
        case 'lazoEstalla': {   // Zinro: descarga final del lazo
          g.globalAlpha = 1 - t; this.discDither(cx, cy - 8, Math.round(6 + t * 14), PALETA.acero2, 2, Math.floor(t * 10)); this.ring(cx, cy - 8, Math.round(8 + t * 16), PALETA.pergamino2, 1, 2);
          for (let i = 0; i < 6; i++) { const b = i * TAU / 6; this.linea(cx, cy - 8, Math.round(cx + Math.cos(b) * (8 + t * 18)), Math.round(cy - 8 + Math.sin(b) * (8 + t * 18) * 0.7), PALETA.acero2, 2, i, 1); }
          g.globalAlpha = 1; break;
        }
        case 'picadaHalcon': {   // Zinro: impacto de la picada — plumas y anillo
          g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(f.r * ESC * Math.min(1, t * 3)), PALETA.oro1, 1, 2);
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + 0.3, d = 4 + t * 18; g.fillStyle = i % 2 ? PALETA.madera2 : PALETA.pergamino1; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 10 + Math.sin(b) * d * 0.6 + t * 6), 2, 1); }
          g.globalAlpha = 1; break;
        }
        case 'chillido': { if (Math.floor(t * 8) % 2) this.signoAlerta(cx, cy - 34); break; }   // el halcón chilla al lanzarse
        case 'sueltaHalcon': {   // Zinro suelta al halcón: vuela del brazo al punto
          break;   // Seba (06-12): el vuelo de ida lo dibuja el propio halcón de la patrulla (un solo halcón)
        }
        case 'trampaZinro': case 'trampaSalta': {   // polvo al enterrar / chasquido de las mandíbulas
          g.globalAlpha = 1 - t; for (let i = 0; i < 6; i++) { const b = i * TAU / 6, d = 3 + t * 12; g.fillStyle = i % 2 ? PALETA.madera2 : PALETA.piedra2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.5 - t * 4), 2, 1); }
          if (f.k === 'trampaSalta') { this.cepo(cx, cy - Math.round((1 - t) * 4), false, 1 - t); this.ring(cx, cy, Math.round(6 + t * 12), PALETA.carmesi2, 1, 1); }
          g.globalAlpha = 1; break;
        }
        case 'tiraBolea': break;
        case 'estocadaRin': {   // Rin: estocada mágica — la hoja se ensancha en luz magenta hasta su alcance
          const L = Math.round(f.r * ESC) + 4, e = Math.min(1, t * 5), ca = Math.cos(f.a), sa = Math.sin(f.a), yc = cy - 8, x1 = Math.round(cx + ca * L * e), y1 = Math.round(yc + sa * L * e);
          g.globalAlpha = Math.min(1, (1 - t) * 1.5);
          this.linea(cx, yc, x1, y1, PALETA.tinta, 0, 0, 7); this.linea(cx, yc, x1, y1, PALETA.magenta1, 0, 0, 5); this.linea(cx, yc, x1, y1, PALETA.magenta2, 0, 0, 3); this.linea(cx, yc, x1, y1, PALETA.pergamino2, 0, 0, 1);
          for (let i = 0; i < 5; i++) { const d = L * e * (0.2 + i * 0.18); g.fillStyle = PALETA.magenta2; g.fillRect(Math.round(cx + ca * d - sa * (4 + i % 2 * 2)), Math.round(yc + sa * d + ca * (4 + i % 2 * 2)), 1, 1); g.fillRect(Math.round(cx + ca * d + sa * 4), Math.round(yc + sa * d - ca * 4), 1, 1); }
          this.destelloLuz(x1, y1, 3);
          g.globalAlpha = 1;
          break;
        }
        case 'saltoRin': {   // salto a la marca / espada: estela magenta
          const ca = Math.cos(f.a), sa = Math.sin(f.a); g.globalAlpha = 1 - t;
          for (let i = 0; i < 6; i++) { const d = i * 8 + t * 20; g.fillStyle = i % 2 ? PALETA.magenta2 : PALETA.magenta1; g.fillRect(Math.round(cx + ca * d) - 1, Math.round(cy - 8 + sa * d) - 1, 3, 3); }
          g.globalAlpha = 1;
          break;
        }
        case 'marcaRin': case 'espadaRinToca': case 'espadaRinDeja': { this.ring(cx, cy - 10, Math.round(3 + t * 10), PALETA.magenta2, 1 - t, 1); this.destelloLuz(cx, cy - 10, Math.round(4 * (1 - t)) + 1); break; }
        case 'marcaRinGasta': {   // se gasta la marca: estalla en rombos magenta
          g.globalAlpha = 1 - t; for (let i = 0; i < 6; i++) { const b = i * TAU / 6, d = 4 + t * 14; g.fillStyle = PALETA.magenta2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 12 + Math.sin(b) * d), 2, 2); } g.globalAlpha = 1;
          break;
        }
        case 'trapRin': {   // se levantan las espadas: anillo magenta que cae al radio
          const R = Math.round(f.r * ESC), rr = Math.round(R * (1.4 - 0.4 * Math.min(1, t * 3)));
          this.ring(cx, cy, rr, PALETA.tinta, 1 - t, 3); this.ring(cx, cy, rr, PALETA.magenta2, 1 - t, 1);
          if (t < 0.3) { g.globalAlpha = 0.4 * (1 - t / 0.3); this.discDither(cx, cy, R, PALETA.magenta1, 2, 0); g.globalAlpha = 1; }
          break;
        }
        case 'lanzaTrapRin': {   // Rin lanza la espada: destello magenta en la mano
          g.globalAlpha = 1 - t; this.ring(cx + Math.round(Math.cos(f.a) * 10), cy - 8, Math.round(2 + t * 8), PALETA.magenta2, 1, 1); this.destelloLuz(cx + Math.round(Math.cos(f.a) * 10), cy - 8, Math.round(4 * (1 - t)) + 1); g.globalAlpha = 1;
          break;
        }
        case 'danzaRinAbre': {   // el anillo se abre: onda magenta
          break;
        }
        case 'rachaRin': {   // racha de estocadas: +20, +40…
          const s = texto('+' + (f.n * HABILIDADES.estocadaRin.racha), PALETA.magenta2); g.globalAlpha = 1 - t; g.drawImage(s, cx - (s.width >> 1), cy - 40 - Math.round(t * 10)); g.globalAlpha = 1; break;
        }
        case 'danzaRin': case 'recargaRin': { this.ring(cx, cy - 8, Math.round(4 + t * 14), PALETA.magenta2, 1 - t, 1); break; }
        case 'danzaRinCerca': {   // golpe cercano de la danza: destello magenta del radio
          const R = Math.round(f.r * ESC); g.globalAlpha = (1 - t) * 0.5;
          this.discDither(cx, cy, R, PALETA.magenta1, 3, Math.floor(t * 10)); g.globalAlpha = 1 - t; this.ring(cx, cy, R, PALETA.magenta2, 1, 2);
          g.globalAlpha = 1;
          break;
        }
        case 'hundeSmok': case 'clonSmokSeVa': case 'nubeSmokFin': case 'clonPasivaSmok': {   // humo negro que se dispersa
          g.globalAlpha = 1 - t; for (let i = 0; i < 6; i++) { const b = i * TAU / 6, d = 3 + t * 12; this.humoNegro(cx + Math.cos(b) * d, cy - 4 + Math.sin(b) * d * 0.6 - t * 6, 3 - Math.round(t * 2)); } g.globalAlpha = 1;
          break;
        }
        case 'emergeSmok': {   // reaparece: onda de humo negro del radio y los ojos que se encienden
          const R = Math.round(f.r * ESC), e = 1 - Math.pow(1 - Math.min(1, t * 2.2), 3), rr = Math.round(6 + (R - 6) * e);
          g.globalAlpha = 1 - t;
          this.ring(cx, cy, rr, this.cAgua(PALETA.tinta), 1, 4); this.ring(cx, cy, Math.max(2, rr - 3), this.cAgua(PALETA.piedra0), 1, 1);
          for (let i = 0; i < 10; i++) { const b = i * TAU / 10 + t, d = rr; this.humoNegro(cx + Math.cos(b) * d, cy + Math.sin(b) * d * 0.9, 3); }
          for (let i = 0; i < 6; i++) { const ph = t, b = i * TAU / 6; this.humoNegro(cx + Math.cos(b) * 5, cy - 4 - ph * 18 + Math.sin(b) * 3, 4 - Math.round(t * 3)); }
          g.globalAlpha = 1;
          if (t < 0.3) { g.fillStyle = PALETA.espectro2; g.fillRect(cx - 3, cy - 18, 2, 1); g.fillRect(cx + 2, cy - 18, 2, 1); }
          break;
        }
        case 'esferaSmok': {   // la esfera vuela en arco hasta donde se abre la nube
          const e = Math.min(1, t / (f.t / 0.5)), x2 = this.gx(f.x2), y2 = this.gy(f.y2), x = cx + (x2 - cx) * e, y = cy + (y2 - cy) * e - 10 - Math.sin(Math.PI * e) * 24;
          if (e < 1) { this.humoNegro(x, y, 5); g.fillStyle = PALETA.espectro2; g.fillRect(Math.round(x), Math.round(y), 1, 1); for (let i = 1; i < 4; i++) { const q = Math.max(0, e - i * 0.06); g.globalAlpha = 0.6 - i * 0.15; this.humoNegro(cx + (x2 - cx) * q, cy + (y2 - cy) * q - 10 - Math.sin(Math.PI * q) * 24, 4 - i); } g.globalAlpha = 1; }
          break;
        }
        case 'ecoSmok': { g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(4 + t * 10), PALETA.espectro2, 1, 1); g.globalAlpha = 1; break; }
        case 'canalOcaso': { this.ring(cx, cy - 8, Math.round(4 + t * 16), PALETA.tinta, 1 - t, 2); break; }
        case 'ocasoCae': {   // cae el ocaso: onda de oscuridad que barre todo
          const rr = Math.round(10 + t * 260);
          g.globalAlpha = (1 - t) * 0.8; this.ring(cx, cy, rr, PALETA.tinta, 1, 6); this.ring(cx, cy, Math.max(2, rr - 6), PALETA.noche, 1, 3); g.globalAlpha = 1;
          break;
        }
        case 'munecoSale': case 'munecoSeVa': case 'calacaSeVa': {   // bocanada de humo morado
          g.globalAlpha = 1 - t; for (let i = 0; i < 5; i++) { const b = i * TAU / 5, d = 3 + t * 10; this.humoMorado(cx + Math.cos(b) * d, cy - 6 + Math.sin(b) * d * 0.6 - t * 6, 3 - Math.round(t * 2), i); } g.globalAlpha = 1;
          break;
        }
        case 'munecoPlanta': {   // el muñeco se planta (solo lo ven los aliados): se hunde un poco y suelta humo
          if (!this.esAliadoDe(f.id)) break;
          g.globalAlpha = 1 - t; for (let i = 0; i < 4; i++) { const b = i * TAU / 4 + 0.4; this.humoMorado(cx + Math.cos(b) * (4 + t * 8), cy + Math.sin(b) * 3, 2, i); } g.globalAlpha = 1;
          break;
        }
        case 'munecoMaldice': {   // el muñeco topa a alguien: se deshace en humo y le clava alfileres
          const x2 = this.gx(f.x2), y2 = this.gy(f.y2);
          g.globalAlpha = 1 - t;
          for (let i = 0; i < 5; i++) { const b = i * TAU / 5 + t * 3; this.humoMorado(x2 + Math.cos(b) * (6 + t * 6), y2 - 12 + Math.sin(b) * 4 - t * 8, 3, i); }
          for (let i = 0; i < 4; i++) { const b = -Math.PI / 2 + (i - 1.5) * 0.5, d = 14 - Math.min(1, t * 3) * 8, x = Math.round(x2 + Math.cos(b) * d), y = Math.round(y2 - 10 + Math.sin(b) * d); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 5); g.fillStyle = PALETA.piedra3; g.fillRect(x, y, 1, 3); g.fillStyle = PALETA.carmesi2; g.fillRect(x, y - 1, 1, 1); }
          g.globalAlpha = 1;
          break;
        }
        case 'munecoActiva': {   // la trampa se activa: el muñeco revienta en una onda morada del radio con alfileres y retazos que vuelan
          const R = Math.round(f.r * ESC), e = 1 - Math.pow(1 - Math.min(1, t * 2.2), 3), rr = Math.round(6 + (R - 6) * e);
          if (t < 0.25) { g.globalAlpha = 1 - t * 4; this.bolaPixel(cx, cy - 6, Math.round(10 * (1 - t)), PALETA.vacio2); this.bolaPixel(cx, cy - 6, Math.round(5 * (1 - t)), PALETA.magia); g.globalAlpha = 1; }
          g.globalAlpha = 1 - t;
          this.ring(cx, cy, rr, PALETA.tinta, 1, 3); this.ring(cx, cy, rr, PALETA.vacio2, 1, 1); this.ring(cx, cy, Math.max(2, rr - 4), PALETA.magia, 0.5, 1);
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + 0.2, d = 4 + e * R * 0.8; this.humoMorado(cx + Math.cos(b) * d, cy - 4 + Math.sin(b) * d * 0.8, 3 - Math.round(t * 2), i); }
          for (let i = 0; i < 6; i++) { const b = i * TAU / 6, d = t * 22, x = Math.round(cx + Math.cos(b) * d), y = Math.round(cy - 10 + Math.sin(b) * d - Math.sin(Math.PI * t) * 10); g.fillStyle = i % 2 ? PALETA.pergamino0 : PALETA.madera2; g.fillRect(x, y, 2, 2); }
          g.globalAlpha = 1;
          break;
        }
        case 'calacaSale': {   // sale la calaca: humo hacia adelante
          const ca = Math.cos(f.a), sa = Math.sin(f.a); g.globalAlpha = 1 - t;
          for (let i = 0; i < 4; i++) this.humoMorado(cx + ca * (4 + i * 4 + t * 8), cy - 10 + sa * (4 + i * 4), 3 - (i >> 1), i);
          g.globalAlpha = 1;
          break;
        }
        case 'calacaGolpe': {   // la calaca revienta sobre el enemigo: calavera que se agranda y se deshace en humo, y el silencio
          const s = sprBambaa('calaca'), k = 1 + t * 0.8; g.globalAlpha = 1 - t;
          g.drawImage(s, Math.round(cx - s.width * k / 2), Math.round(cy - 14 - s.height * k / 2 - t * 8), Math.round(s.width * k), Math.round(s.height * k));
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8, d = 6 + t * 16; this.humoMorado(cx + Math.cos(b) * d, cy - 12 + Math.sin(b) * d * 0.7, 3 - Math.round(t * 2), i); }
          g.globalAlpha = 1;
          break;
        }
        case 'canalAncestro': {   // empieza a invocar: destello morado
          this.ring(cx, cy - 10, Math.round(4 + t * 14), PALETA.magia, 1 - t, 1);
          break;
        }
        case 'totemSube': {   // sale el tótem: onda morada que recorre todo el radio y tierra que salta
          const R = Math.round(f.r * ESC), e = 1 - Math.pow(1 - Math.min(1, t * 1.5), 2), rr = Math.round(10 + (R - 10) * e);
          g.globalAlpha = 1 - t; this.ring(cx, cy, rr, PALETA.tinta, 1, 3); this.ring(cx, cy, rr, PALETA.vacio2, 1, 1); this.ring(cx, cy, Math.max(2, rr - 4), PALETA.magia, 0.6, 1); g.globalAlpha = 1;
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8, d = 10 + t * 18; g.fillStyle = i % 2 ? PALETA.madera1 : PALETA.madera0; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.6 - Math.sin(Math.PI * t) * 12), 2, 2); }
          break;
        }
        case 'rayoTotem': {   // rayo morado del tótem al enemigo: nunca falla — zigzag que llega y golpea
          const x0 = cx, y0 = cy - 44, x1 = this.gx(f.x2), y1 = this.gy(f.y2) - 10, e = Math.min(1, t * 5), xe = Math.round(x0 + (x1 - x0) * e), ye = Math.round(y0 + (y1 - y0) * e), sd = Math.floor(this.time * 30);
          g.globalAlpha = t < 0.6 ? 1 : (1 - t) / 0.4;
          this.linea(x0, y0, xe, ye, PALETA.tinta, 5, sd, 4); this.linea(x0, y0, xe, ye, PALETA.vacio2, 5, sd, 2); this.linea(x0, y0, xe, ye, PALETA.pergamino2, 5, sd, 1);
          this.bolaPixel(x0, y0, 3, PALETA.magia);
          if (e >= 1) { this.bolaPixel(x1, y1, Math.round(6 * (1 - t)) + 1, PALETA.vacio2); this.bolaPixel(x1, y1, Math.round(3 * (1 - t)) + 1, PALETA.pergamino2); for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + t * 4, d = 4 + t * 10; g.fillStyle = PALETA.magia; g.fillRect(Math.round(x1 + Math.cos(b) * d), Math.round(y1 + Math.sin(b) * d), 1, 1); } }
          g.globalAlpha = 1;
          break;
        }
        case 'saltaGolagore': {   // despega: polvo y piedras bajo los pies
          g.globalAlpha = 1 - t;
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8, d = 6 + t * 16; this.bolaPixel(Math.round(cx + Math.cos(b) * d), Math.round(cy + 6 + Math.sin(b) * d * 0.4), 2, i % 2 ? PALETA.piedra1 : PALETA.piedra2); }
          g.globalAlpha = 1;
          break;
        }
        case 'hachazoGolagore': {   // cae del salto con el hachazo: el radio revienta en grietas de magma, el centro arde (aturde) y saltan llamas y rocas
          const R = Math.round(f.r * ESC), Rc = Math.round(f.c * ESC), e = 1 - Math.pow(1 - Math.min(1, t * 2.5), 3), rr = Math.round(6 + (R - 6) * e), a1 = Math.min(1, (1 - t) * 1.6);
          if (t < 0.25) { g.globalAlpha = 1 - t * 4; this.bolaPixel(cx, cy - 4, Math.round(Rc * 1.1), PALETA.antorcha); this.bolaPixel(cx, cy - 4, Math.round(Rc * 0.6), PALETA.oro2); g.globalAlpha = 1; }
          g.globalAlpha = a1;
          this.discDither(cx, cy, Rc, PALETA.antorcha, 2, Math.floor(t * 20));
          this.ring(cx, cy, Rc, PALETA.tinta, 1, 3); this.ring(cx, cy, Rc, PALETA.oro2, 1, 1);
          this.ring(cx, cy, rr, PALETA.tinta, 1, 3); this.ring(cx, cy, rr, PALETA.antorcha, 1, 1); this.ring(cx, cy, Math.max(2, rr - 3), PALETA.carmesi1, 0.5, 1);
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + 0.2, L = rr * 0.95; this.linea(cx, cy, Math.round(cx + Math.cos(b) * L), Math.round(cy + Math.sin(b) * L), PALETA.tinta, 3, i + 3, 3); this.linea(cx, cy, Math.round(cx + Math.cos(b) * L), Math.round(cy + Math.sin(b) * L), i % 2 ? PALETA.antorcha : PALETA.oro2, 3, i + 3, 1); }
          for (let i = 0; i < 16; i++) { const b = i * TAU / 16, h = Math.round(Math.sin(Math.PI * Math.min(1, t * 1.5)) * (6 + (i % 3) * 3)), x = Math.round(cx + Math.cos(b) * rr), y = Math.round(cy + Math.sin(b) * rr);
            if (h > 0) { g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - h - 1, 3, h + 2); g.fillStyle = PALETA.antorcha; g.fillRect(x, y - h, 1, h); g.fillStyle = PALETA.oro2; g.fillRect(x, y - h, 1, Math.max(1, h >> 2)); } }
          g.globalAlpha = 1;
          for (let i = 0; i < 9; i++) { const b = i * TAU / 9 + 0.3, d = 6 + e * R * 0.8; this.rocaGol(cx + Math.cos(b) * d, cy - 4 + Math.sin(b) * d * 0.8 - Math.sin(Math.PI * t) * 16, 1 + (i % 2)); }
          break;
        }
        case 'nucleoGolagore': {   // se planta: anillo de fuego que cae desde afuera hasta el radio
          const R = Math.round(f.r * ESC), rr = Math.round(R * (1.3 - 0.3 * Math.min(1, t * 2)));
          this.ring(cx, cy, rr, PALETA.tinta, 1 - t, 3); this.ring(cx, cy, rr, PALETA.oro2, 1 - t, 1);
          g.globalAlpha = 1 - t; for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? PALETA.antorcha : PALETA.oro2; g.fillRect(cx - 4 + i * 2, cy - 30 - Math.round(t * 20), 1, 14); } g.globalAlpha = 1;
          break;
        }
        case 'explotaGolagore': {   // ¡explota el Núcleo! destello, onda de magma del radio, corona de llamas, rocas que vuelan y el daño hecho
          const R = Math.round(f.r * ESC), e = 1 - Math.pow(1 - Math.min(1, t * 2), 3), rr = Math.round(R * (0.25 + 0.75 * e)), a1 = Math.min(1, (1 - t) * 1.5);
          if (t < 0.3) { g.globalAlpha = 1 - t / 0.3; this.bolaPixel(cx, cy - 6, Math.round(R * 0.5 * (1 - t)), PALETA.antorcha); this.bolaPixel(cx, cy - 6, Math.round(R * 0.3 * (1 - t)), PALETA.oro2); this.bolaPixel(cx, cy - 6, Math.round(R * 0.15), PALETA.pergamino2); g.globalAlpha = 1; }
          g.globalAlpha = a1;
          this.ring(cx, cy, rr, PALETA.tinta, 1, 4); this.ring(cx, cy, rr, PALETA.carmesi1, 1, 3); this.ring(cx, cy, rr, PALETA.antorcha, 1, 1); this.ring(cx, cy, Math.max(2, rr - 5), PALETA.oro2, 0.4, 1);
          for (let i = 0; i < 22; i++) { const b = i * TAU / 22 + hash(i, 4, 1) * 0.2, h = Math.round(Math.sin(Math.PI * Math.min(1, t * 1.3)) * (8 + (i % 4) * 4)), x = Math.round(cx + Math.cos(b) * rr), y = Math.round(cy + Math.sin(b) * rr);
            if (h > 0) { g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - h - 1, 4, h + 2); g.fillStyle = PALETA.antorcha; g.fillRect(x - 1, y - h, 2, h); g.fillStyle = PALETA.oro2; g.fillRect(x - 1, y - h, 1, Math.max(1, h >> 1)); } }
          g.globalAlpha = 1;
          for (let i = 0; i < 12; i++) { const b = i * TAU / 12 + 0.2, d = 8 + e * R * 0.95; this.rocaGol(cx + Math.cos(b) * d, cy - 4 + Math.sin(b) * d * 0.8 - Math.sin(Math.PI * t) * 18, 1 + (i % 3 === 0 ? 1 : 0)); }
          if (f.v > 0) { const tx = texto(String(f.v), PALETA.oro2); g.globalAlpha = Math.min(1, (1 - t) * 2); g.drawImage(tx, cx - (tx.width >> 1), Math.round(cy - 44 - t * 10)); g.globalAlpha = 1; }
          break;
        }
        case 'corazaMagma': {   // Coraza de magma: rocas que se juntan sobre él
          for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + t * 2, d = 24 * (1 - t) + 10; this.rocaGol(cx + Math.cos(b) * d, cy - 10 + Math.sin(b) * d * 0.6, 1); }
          this.ring(cx, cy - 10, 12, PALETA.antorcha, 1 - t, 1);
          break;
        }
        case 'arenaGolpe': {   // golpe 1 o 2 de la Tormenta acierta: estallido de arena sobre el golpeado y aviso del efecto
          for (let i = 0; i < 5; i++) { const b = i * TAU / 5 + f.g, d = 4 + t * 12; this.nubeArena(cx + Math.cos(b) * d, cy - 8 + Math.sin(b) * d * 0.6 - t * 6, 3 - t * 2, i); }
          const tx = texto(f.g === 1 ? 'LENTO' : 'CONFUSO', CHAR.P); g.globalAlpha = 1 - t * t; g.drawImage(tx, cx - (tx.width >> 1), Math.round(cy - 52 - t * 8)); g.globalAlpha = 1;
          break;
        }
        case 'emboscadaKiro': {   // golpe desde las sombras del pozo: tajo de arena hacia adelante y «+10»
          const ca = Math.cos(f.a), sa = Math.sin(f.a);
          for (let i = 0; i < 4; i++) this.nubeArena(cx + ca * (10 + i * 7 + t * 10), cy - 6 + sa * (10 + i * 7 + t * 10), 3 - t * 2, i);
          const tx = texto('+10', CHAR.q); g.globalAlpha = 1 - t; g.drawImage(tx, cx - (tx.width >> 1), Math.round(cy - 50 - t * 8)); g.globalAlpha = 1;
          break;
        }
        case 'golpeTormenta': {   // golpe potenciado: ráfaga de arena hacia adelante (más grande en cada golpe)
          { const tx = texto(['', 'I', 'II', 'III'][Math.min(3, f.g)] || '', CHAR.q); if (tx.width) { g.globalAlpha = 1 - t; g.drawImage(tx, cx - (tx.width >> 1), Math.round(cy - 56 - t * 6)); g.globalAlpha = 1; } }   // número del golpe
          const ca = Math.cos(f.a), sa = Math.sin(f.a), L = 20 + f.g * 8;
          for (let i = 0; i < 6 + f.g * 3; i++) { const off = (i - 4) * 3, d = t * L + (i % 3) * 4; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? CHAR.P : CHAR.p; g.fillRect(Math.round(cx + ca * d - sa * off), Math.round(cy - 6 + sa * d + ca * off), 3, 1); }
          g.globalAlpha = 1;
          break;
        }
        case 'tornadoSale': case 'tornadoFin': {   // el tornado nace / se deshace: polvo en anillo
          this.ring(cx, cy, Math.round(10 + t * 30), PALETA.tinta, 1 - t, 2); this.ring(cx, cy, Math.round(10 + t * 30), CHAR.P, 1 - t, 1);
          break;
        }
        case 'esquivaKiro': {   // Paso en falso: se aparta en un borrón de arena y aparece «ESQUIVA»
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? CHAR.P : CHAR.p; g.fillRect(Math.round(cx + Math.cos(b) * (4 + t * 12)), Math.round(cy - 8 + Math.sin(b) * (3 + t * 8)), 2, 1); }
          const tx = texto('ESQUIVA', PALETA.oro2); g.globalAlpha = 1 - t; g.drawImage(tx, cx - (tx.width >> 1), cy - 40 - Math.round(t * 10)); g.globalAlpha = 1;
          break;
        }
        case 'olaMarca': {   // Ora marca dónde nace la ola: remolino de agua
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + t * 6, d = 4 + t * 10; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? PALETA.marea2 : CHAR.c; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.7), 2, 1); }
          g.globalAlpha = 1;
          break;
        }
        case 'olaSale': {   // la ola se levanta
          this.ring(cx, cy, Math.round(6 + t * 16), PALETA.tinta, 1 - t, 2); this.ring(cx, cy, Math.round(6 + t * 16), PALETA.marea2, 1 - t, 1);
          break;
        }
        case 'mojado': {   // un proyectil cruza la burbuja: salpica
          for (let i = 0; i < 6; i++) { const b = i * TAU / 6; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? CHAR.c : CHAR.q; g.fillRect(Math.round(cx + Math.cos(b) * t * 8), Math.round(cy + Math.sin(b) * t * 8), 1, 1); }
          g.globalAlpha = 1;
          break;
        }
        case 'burbujaSale': {   // se forma la burbuja: onda de agua
          const r = Math.round(f.r * ESC);
          // Seba (24-11, V10.3): se forma con un golpe de agua — destello, onda doble y gotas que saltan
          if (t < 0.25) { g.globalAlpha = 0.45 * (1 - t / 0.25); this.discDither(cx, cy, r, CHAR.q, 2, 1); g.globalAlpha = 1; }
          this.ring(cx, cy, Math.round(r * (0.6 + 0.55 * t)), PALETA.tinta, 1 - t, 4); this.ring(cx, cy, Math.round(r * (0.6 + 0.55 * t)), CHAR.q, 1 - t, 2);
          this.ring(cx, cy, Math.round(r * (0.3 + 0.6 * t)), PALETA.marea2, 1 - t, 2);
          for (let i = 0; i < 12; i++) { const b = i * TAU / 12, d = r * (0.9 + t * 0.4); g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? CHAR.c : CHAR.q; g.fillRect(Math.round(cx + Math.cos(b) * d) - 1, Math.round(cy + Math.sin(b) * d - Math.sin(t * Math.PI) * 8) - 1, 3, 3); }
          g.globalAlpha = 1;
          break;
        }
        case 'burbujaRevienta': {   // revienta: anillo que se abre y gotas que vuelan
          const r = Math.round(f.r * ESC);
          // Seba (24-11, V10.3): estallido más notorio — destello, dos ondas que se abren y más gotas
          if (t < 0.2) { g.globalAlpha = 0.55 * (1 - t / 0.2); this.discDither(cx, cy, r, CHAR.q, 2, 1); g.globalAlpha = 1; }
          this.ring(cx, cy, Math.round(r * (1 + t * 0.6)), PALETA.tinta, 1 - t, 4); this.ring(cx, cy, Math.round(r * (1 + t * 0.6)), PALETA.marea2, 1 - t, 2);
          this.ring(cx, cy, Math.round(r * (0.6 + t * 0.6)), CHAR.q, 1 - t, 1);
          for (let i = 0; i < 22; i++) { const b = i * TAU / 22, d = r * (0.8 + t * 0.7); g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? CHAR.c : CHAR.q; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d - Math.sin(Math.PI * t) * 8), 2, 2); }
          g.globalAlpha = 1;
          break;
        }
        case 'geiserCampo': {   // Ora lanza el Géiser: el radio se abre con una onda
          const r = Math.round(f.r * ESC);
          this.ring(cx, cy, Math.round(r * t), PALETA.tinta, 1 - t, 3); this.ring(cx, cy, Math.round(r * t), CHAR.c, 1 - t, 1);
          break;
        }
        case 'geiser': {   // Ora (Seba 12-11, mejorado y 25% más lento): chorro alto de agua que ondula, corona de espuma, charco y salpicaduras
          const sube = Math.sin(Math.PI * Math.min(1, t * 1.3)), alto = Math.round(sube * 50), C = CHAR;
          g.globalAlpha = 0.5 * (1 - t); this.discDither(cx, cy, 14, PALETA.marea1, 2, 4); g.globalAlpha = 1;   // charco
          this.ring(cx, cy, Math.round(8 + t * 14), PALETA.tinta, 1 - t, 2); this.ring(cx, cy, Math.round(8 + t * 14), PALETA.marea2, 1 - t, 1);
          if (alto > 0) {
            for (let yy = 0; yy < alto; yy++) {   // columna con bordes que ondulan
              const w = 4 + Math.round(Math.sin((yy + this.time * 40) * 0.35) * 1.2) - Math.floor(yy / 22), x0 = cx - w;
              g.fillStyle = PALETA.tinta; g.fillRect(x0 - 1, cy - yy, w * 2 + 3, 1);
              g.fillStyle = PALETA.marea1; g.fillRect(x0, cy - yy, w * 2 + 1, 1);
              g.fillStyle = PALETA.marea2; g.fillRect(x0 + 1, cy - yy, w * 2 - 1, 1);
              g.fillStyle = C.c; g.fillRect(cx - 1 + ((yy >> 2) % 2), cy - yy, 2, 1);
            }
            // corona de espuma
            g.fillStyle = PALETA.tinta; g.fillRect(cx - 7, cy - alto - 4, 15, 5);
            g.fillStyle = C.q; g.fillRect(cx - 6, cy - alto - 3, 13, 3); g.fillStyle = C.c; g.fillRect(cx - 4, cy - alto - 6, 9, 3); g.fillStyle = C.q; g.fillRect(cx - 2, cy - alto - 7, 5, 2);
          }
          for (let i = 0; i < 10; i++) {   // gotas que saltan desde la corona y caen
            const b = i * TAU / 10 + 0.3, d = 3 + t * 20, yb = cy - alto - 4 + Math.round((t * t) * 40);
            g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? C.c : C.q; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(yb + Math.sin(b) * d * 0.4), 1, 2);
          }
          for (let i = 0; i < 4; i++) { const ph = (t * 1.5 + i / 4) % 1; g.globalAlpha = (1 - ph) * 0.6 * (1 - t); g.fillStyle = C.c; g.fillRect(cx - 12 + i * 8, cy - 6 - Math.round(ph * 18), 2, 1); }   // bruma
          g.globalAlpha = 1;
          break;
        }
        case 'gotasOra': {   // Gotas suspendidas: las gotas vuelan de Ora al aliado
          const x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 8;
          for (let i = 0; i < 3; i++) { const ph = Math.min(1, t * 1.5 + i * 0.1), x = Math.round(cx + (x2 - cx) * ph), y = Math.round(cy - 14 + (y2 - cy + 14) * ph - Math.sin(Math.PI * ph) * 10); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 4); g.fillStyle = PALETA.marea2; g.fillRect(x, y, 2, 2); g.fillStyle = CHAR.q; g.fillRect(x, y, 1, 1); }
          break;
        }
        case 'cargaLegios': {   // Legios empieza la carga: el caballo levanta polvo dorado
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? PALETA.oro1 : PALETA.oro2; g.fillRect(Math.round(cx + Math.cos(b) * (6 + t * 18)), Math.round(cy + 4 + Math.sin(b) * (3 + t * 8)), 2, 1); }
          g.globalAlpha = 1;
          break;
        }
        case 'etapaLegios': {   // cada segundo de carga: anillo dorado que se abre
          this.ring(cx, cy - 8, Math.round(8 + t * 14), PALETA.tinta, 1 - t, 3); this.ring(cx, cy - 8, Math.round(8 + t * 14), f.s >= 2.5 ? PALETA.pergamino2 : PALETA.oro2, 1 - t, 1);
          break;
        }
        case 'golpeLegios': {   // golpe cargado: estallido dorado con rayos y el radio pequeño donde también silencia
          const R = Math.round(8 + f.s * 5), rr = Math.round((f.r || 60) * ESC);
          this.ring(cx, cy, Math.round(rr * Math.min(1, t * 2.2)), PALETA.tinta, 1 - t, 3); this.ring(cx, cy, Math.round(rr * Math.min(1, t * 2.2)), PALETA.oro2, 1 - t, 1);
          for (let i = 0; i < 10; i++) { const b = i * TAU / 10; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * rr * t), Math.round(cy + Math.sin(b) * rr * t * 0.9) - 2, 2, 2); } g.globalAlpha = 1;
          this.ring(cx, cy - 8, Math.round(R * t), PALETA.tinta, 1 - t, 3); this.ring(cx, cy - 8, Math.round(R * t), PALETA.oro2, 1 - t, 1);
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + 0.4; this.linea(cx, cy - 8, Math.round(cx + Math.cos(b) * R * (0.4 + t)), Math.round(cy - 8 + Math.sin(b) * R * (0.4 + t)), i % 2 ? PALETA.oro1 : PALETA.pergamino2, 0, 0, 1); }
          break;
        }
        case 'escudoLegios': {   // Escudo del juramento: columna de luz dorada, anillo que se cierra sobre él y el escudo que aparece
          const k = Math.min(1, t * 3);
          g.globalAlpha = (1 - t) * 0.7; g.fillStyle = PALETA.oro2; g.fillRect(cx - 3, cy - 60, 7, 60); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 1, cy - 60, 3, 60); g.globalAlpha = 1;
          this.ring(cx, cy - 10, Math.round(34 - 14 * k), PALETA.tinta, 1 - t, 3); this.ring(cx, cy - 10, Math.round(34 - 14 * k), PALETA.oro2, 1 - t, 1);
          const gl = otro('escudoLegios', 0); g.globalAlpha = 1 - Math.max(0, t - 0.6) * 2.5; g.drawImage(gl, cx - gl.width, cy - 52 - Math.round(k * 4), gl.width * 2, gl.height * 2); g.globalAlpha = 1;
          break;
        }
        case 'juramentoLegios': {   // el escudo se rompe a tiempo: estallido de luz dorada en su radio
          const r = Math.round(f.r * ESC);
          this.ring(cx, cy, Math.round(r * t), PALETA.tinta, 1 - t, 3); this.ring(cx, cy, Math.round(r * t), PALETA.oro2, 1 - t, 1); this.ring(cx, cy, Math.round(r * t * 0.7), PALETA.pergamino2, (1 - t) * 0.7, 1);
          for (let i = 0; i < 12; i++) { const b = i * TAU / 12; this.linea(Math.round(cx + Math.cos(b) * r * t * 0.5), Math.round(cy + Math.sin(b) * r * t * 0.5), Math.round(cx + Math.cos(b) * r * t), Math.round(cy + Math.sin(b) * r * t), PALETA.oro1, 0, 0, 1); }
          break;
        }
        case 'porElRey': {   // Por el Rey: destello y la paloma se abre en luz
          const r = Math.round(f.r * ESC);
          this.ring(cx, cy, Math.round(r * Math.min(1, t * 2)), PALETA.tinta, 1 - t, 3); this.ring(cx, cy, Math.round(r * Math.min(1, t * 2)), PALETA.pergamino2, 1 - t, 1);
          g.globalAlpha = 1 - t; g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 1, cy - 60, 3, 50); g.globalAlpha = 1;
          break;
        }
        case 'empujeAldor': {   // Aldor (Seba 12-11, V6.5): polvo y arco de fuerza en la dirección del empuje
          const a = f.a || 0;
          for (let i = 0; i < 5; i++) { const d = 4 + t * 16 + i * 2, b = a + Math.PI + (i - 2) * 0.35; g.globalAlpha = 0.7 * (1 - t); g.fillStyle = i % 2 ? PALETA.piedra2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.6), 2, 2); }
          g.globalAlpha = 1 - t;
          for (let i = -2; i <= 2; i++) { const b = a + i * 0.22, r = 10 + t * 10; g.fillStyle = PALETA.bosque2; g.fillRect(Math.round(cx + Math.cos(b) * r), Math.round(cy - 6 + Math.sin(b) * r * 0.7), 2, 2); }
          g.globalAlpha = 1;
          break;
        }
        case 'choqueAldor': {   // choque contra borde o muro: estrellas de aturdido y polvo de roca
          this.ring(cx, cy, Math.round(6 + t * 18), PALETA.tinta, 1 - t, 3); this.ring(cx, cy, Math.round(6 + t * 18), PALETA.piedra2, 1 - t, 1);
          for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + t * 4; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(b) * (8 + t * 10)), Math.round(cy - 10 + Math.sin(b) * (4 + t * 5)), 2, 2); }
          g.globalAlpha = 1;
          break;
        }
        case 'espadaRey': {   // Legios, Por el Rey (Seba 12-11, V6.5): espada dorada que cae (0,4 s) sobre donde estaba el enemigo
          const caida = 0.4 / 0.6, k = Math.min(1, t / caida), yTip = cy - 4 - Math.round((1 - k * k) * 50);
          if (t < caida) {
            g.globalAlpha = 0.3 + 0.4 * k; this.ring(cx, cy, Math.round(9 - 4 * k), PALETA.oro2, 1, 1); g.globalAlpha = 1;   // aviso en el suelo
            g.globalAlpha = 0.45; g.fillStyle = PALETA.oro2; g.fillRect(cx, yTip - 30, 1, 12); g.globalAlpha = 1;   // estela
            g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, yTip - 17, 5, 15); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 1, yTip - 16, 3, 13); g.fillStyle = PALETA.oro2; g.fillRect(cx, yTip - 16, 1, 13);   // hoja
            g.fillStyle = PALETA.tinta; g.fillRect(cx - 4, yTip - 20, 9, 3); g.fillStyle = PALETA.oro1; g.fillRect(cx - 3, yTip - 19, 7, 1);   // guarda
            g.fillStyle = PALETA.oro1; g.fillRect(cx - 1, yTip - 24, 3, 4); g.fillStyle = PALETA.oro2; g.fillRect(cx, yTip - 25, 1, 1);   // empuñadura
            g.fillStyle = PALETA.tinta; g.fillRect(cx - 1, yTip - 2, 3, 2); g.fillStyle = PALETA.pergamino2; g.fillRect(cx, yTip - 2, 1, 2);   // punta
          } else {
            const u = (t - caida) / (1 - caida);
            g.globalAlpha = 1 - u; g.fillStyle = PALETA.oro1; g.fillRect(cx - 1, cy - 18, 3, 14); g.globalAlpha = 1;   // queda clavada y se desvanece
            this.ring(cx, cy, Math.round(4 + u * 12), PALETA.oro2, 1 - u, 1);
          }
          break;
        }
        case 'juicioLegios': {   // Juicio Real (Seba 12-11): una lanza dorada grande cae del cielo (60% más lenta que antes) y se clava con estallido de luz
          const caida = 0.61, k = Math.min(1, t / caida), yTip = cy - 6 - Math.round((1 - k * k) * 70);   // cae acelerando
          if (t < caida) {
            g.globalAlpha = 0.35 * k; this.ring(cx, cy, Math.round(12 - 6 * k), PALETA.oro2, 1, 1); g.globalAlpha = 1;   // aviso en el suelo
            g.globalAlpha = 0.5; g.fillStyle = PALETA.oro2; g.fillRect(cx - 1, yTip - 44, 3, 18); g.fillStyle = PALETA.pergamino2; g.fillRect(cx, yTip - 40, 1, 12); g.globalAlpha = 1;   // estela de luz
            g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, yTip - 26, 5, 22);   // asta
            g.fillStyle = PALETA.oro1; g.fillRect(cx - 1, yTip - 25, 3, 20); g.fillStyle = PALETA.oro2; g.fillRect(cx - 1, yTip - 25, 1, 20);
            g.fillStyle = PALETA.tinta; g.fillRect(cx - 4, yTip - 8, 9, 3); g.fillStyle = PALETA.oro2; g.fillRect(cx - 3, yTip - 7, 7, 1);   // cruz de la guarda
            for (let i = 0; i < 6; i++) { const w = i < 3 ? i + 1 : 6 - i; g.fillStyle = PALETA.tinta; g.fillRect(cx - w - 1, yTip - 5 + i, w * 2 + 3, 1); g.fillStyle = i < 4 ? PALETA.pergamino2 : PALETA.oro2; g.fillRect(cx - w, yTip - 5 + i, w * 2 + 1, 1); }   // punta
            g.fillStyle = PALETA.pergamino2; g.fillRect(cx, yTip + 1, 1, 2);
          } else {
            const u = (t - caida) / (1 - caida);
            g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, cy - 28, 5, 22); g.globalAlpha = 1 - u; g.fillStyle = PALETA.oro2; g.fillRect(cx - 1, cy - 27, 3, 20); g.globalAlpha = 1;   // queda clavada y se desvanece
            this.ring(cx, cy, Math.round(6 + u * 22), PALETA.tinta, 1 - u, 3); this.ring(cx, cy, Math.round(6 + u * 22), PALETA.oro2, 1 - u, 1);
            for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + 0.2; this.linea(cx, cy - 4, Math.round(cx + Math.cos(b) * (6 + u * 16)), Math.round(cy - 4 + Math.sin(b) * (4 + u * 10)), i % 2 ? PALETA.oro2 : PALETA.pergamino2, 0, 0, 1); }
          }
          break;
        }
        case 'manoZeal': {   // Zeal: la mano brota del suelo — grieta roja y salpicaduras
          this.ring(cx, cy, Math.round(10 + t * 30), PALETA.tinta, 1 - t, 3); this.ring(cx, cy, Math.round(10 + t * 30), PALETA.carmesi2, 1 - t, 1);
          for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + 0.2, d = t * 26; g.globalAlpha = 1 - t; this.gota(Math.round(cx + Math.cos(b) * d), Math.round(cy - 6 + Math.sin(b) * d * 0.7 - Math.sin(Math.PI * t) * 10), 1); }
          g.globalAlpha = 1;
          break;
        }
        case 'garraZeal': {   // Zeal: un enemigo atrapado por la mano — marcas de uñas rojas
          for (let i = -1; i <= 1; i++) { const x0 = cx - 6 + i * 5, y0 = cy - 14; this.linea(x0, y0, x0 + 3, y0 + 12, PALETA.tinta, 0, 0, 3); this.linea(x0, y0, x0 + 3, y0 + 12, PALETA.carmesi2, 0, 0, 1); }
          g.globalAlpha = 1;   // Seba (11-11, V6.1): antes quedaba la transparencia puesta y pintaba de rojo toda la pantalla
          break;
        }
        case 'pozoZeal': {   // Zeal: se abre el pozo — onda roja y gotas que saltan
          const r = Math.round(f.r * ESC);
          this.ring(cx, cy, Math.round(r * t), PALETA.tinta, 1 - t, 3); this.ring(cx, cy, Math.round(r * t), PALETA.carmesi2, 1 - t, 1);
          for (let i = 0; i < 10; i++) { const b = i * TAU / 10, d = r * 0.6 * t; this.gota(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d * 0.8 - Math.sin(Math.PI * t) * 16), 1 - t); }
          break;
        }
        case 'gotaZeal': {   // Zeal: estalla una gota — salpicadura de sangre y anillo del contagio (más chico en cada nivel)
          const r = Math.round(f.r * ESC);
          if (f.n < 2) { this.ring(cx, cy, Math.round(r * t), PALETA.tinta, (1 - t) * 0.8, 3); this.ring(cx, cy, Math.round(r * t), PALETA.carmesi1, (1 - t) * 0.8, 1); }
          for (let i = 0; i < 8 - f.n * 2; i++) { const b = hash(i, f.x | 0, f.y | 0) * TAU, d = (8 + hash(i, 3, f.y | 0) * 12) * t; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? PALETA.carmesi2 : PALETA.carmesi1; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 8 + Math.sin(b) * d - Math.sin(Math.PI * t) * 8), 2, 2); }
          g.globalAlpha = 1;
          break;
        }
        case 'festinZeal': {   // Zeal lanza el Festín: anillo de sangre que se abre y murciélagos que salen volando
          const r = Math.round(f.r * ESC);
          this.ring(cx, cy, Math.round(r * t), PALETA.tinta, 1 - t, 3); this.ring(cx, cy, Math.round(r * t), PALETA.carmesi2, 1 - t, 1);
          for (let i = 0; i < 6; i++) { const b = i * TAU / 6, d = r * t; g.globalAlpha = 1 - t; this.murcielago(Math.round(cx + Math.cos(b) * d), Math.round(cy - 10 + Math.sin(b) * d * 0.6 - t * 20), Math.floor(f.age * 12 + i) % 2); }
          g.globalAlpha = 1;
          break;
        }
        case 'sedZeal': {   // Zeal: Sed arcana — gotas que suben hacia él (o chispas claras si ganó el escudo)
          for (let i = 0; i < 6; i++) { const x = cx - 8 + i * 3 + (i % 2) * 2, y = cy - 4 - Math.round(t * 22) + (i % 3) * 3; g.globalAlpha = 1 - t; if (f.esc) { g.fillStyle = PALETA.pergamino2; g.fillRect(x, y, 2, 2); } else this.gota(x, y, 1); }
          g.globalAlpha = 1;
          break;
        }
        case 'drenaZel': {   // Zel: Arrasar arranca vida — chorro de motas rosas del enemigo hacia Zel
          const x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 8;
          for (let i = 0; i < 6; i++) { const ph = Math.min(1, t * 1.3 + i * 0.08), x = Math.round(cx + (x2 - cx) * ph), y = Math.round(cy - 8 + (y2 - cy + 8) * ph - Math.sin(Math.PI * ph) * 6);
            g.globalAlpha = 1 - t * 0.7; g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i % 2 ? PALETA.magenta2 : PALETA.carmesi1; g.fillRect(x, y, 1 + (i % 2), 1 + (i % 2)); }
          g.globalAlpha = 1;
          break;
        }
        case 'templeAldor': {   // Aldor: se llena el Temple — destello de bronce y chispas que suben
          this.ring(cx, cy - 8, Math.round(10 + t * 12), PALETA.tinta, 1 - t, 3); this.ring(cx, cy - 8, Math.round(10 + t * 12), PALETA.oro2, 1 - t, 1);
          g.globalAlpha = 1 - t; for (let i = 0; i < 8; i++) { const b = i * TAU / 8; g.fillStyle = i % 2 ? PALETA.oro1 : PALETA.antorcha; g.fillRect(Math.round(cx + Math.cos(b) * 10), Math.round(cy - 8 - t * 18 + Math.sin(b) * 4), 1, 2); } g.globalAlpha = 1;
          break;
        }
        case 'abanicos': {   // Lei suelta los abanicos: soplo de viento hacia adelante
          const ca = Math.cos(f.a), sa = Math.sin(f.a);
          for (let i = 0; i < 5; i++) { const d = 8 + t * 30 + i * 3, off = (i - 2) * 4; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? PALETA.acero2 : PALETA.pergamino2; g.fillRect(Math.round(cx + ca * d - sa * off), Math.round(cy - 8 + sa * d + ca * off), 3, 1); }
          g.globalAlpha = 1;
          break;
        }
        case 'vendaval': {   // Lei se eleva: anillo de viento que se abre y columnas celestes que suben
          const r = Math.round(f.r * ESC * Math.min(1, 0.2 + t * 1.4));
          this.ring(cx, cy, r, PALETA.tinta, 1 - t, 3); this.ring(cx, cy, r, PALETA.acero2, 1 - t, 1);
          for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 3, d = 10 + t * 14; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? PALETA.acero1 : PALETA.acero2; g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy - 4 + Math.sin(a) * d * 0.5) - Math.round(t * 24), 1, 4); }
          g.globalAlpha = 1;
          break;
        }
        case 'dinamita': {
          // Jürgen: la mecha llega al final — estallido naranja, onda, astillas rojas y humo
          const r = Math.round(f.r * ESC);
          if (t < 0.4) this.discDither(cx, cy, Math.round(r * (0.5 + t * 1.2)), PALETA.antorcha, t < 0.2 ? 1 : 2, Math.floor(f.age * 30));
          this.ring(cx, cy, Math.round(r * Math.min(1, 0.3 + t * 1.5)), PALETA.tinta, 1 - t, 3); this.ring(cx, cy, Math.round(r * Math.min(1, 0.3 + t * 1.5)), PALETA.oro2, 1 - t, 1);
          for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.3, d = r * (0.2 + t * 0.9); this.llama(Math.round(cx + Math.cos(a) * d * 0.7), Math.round(cy + Math.sin(a) * d * 0.5), 0.9 * (1 - t), 'rojo', i * 2); }
          for (let i = 0; i < 6; i++) { const a = hash(i, 4, f.x | 0) * TAU, d = r * t * 1.1; g.fillStyle = PALETA.carmesi1; g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * 0.7 - Math.sin(Math.PI * t) * 14), 2, 3); }
          for (let i = 0; i < 4; i++) { g.globalAlpha = (1 - t) * 0.6; const a = i * TAU / 4; g.fillStyle = PALETA.piedra1; g.fillRect(Math.round(cx + Math.cos(a) * r * 0.4) - 3, Math.round(cy - 6 - t * 18 + Math.sin(a) * 4), 6, 5); }
          g.globalAlpha = 1;
          break;
        }
        case 'torretaCae': {
          // Jürgen: la torreta cae desde arriba y levanta polvo al plantarse
          this.ring(cx, cy, Math.round(6 + t * 22), PALETA.piedra3, 1 - t, 1);
          for (let i = 0; i < 6; i++) { const a = i * TAU / 6, d = 6 + t * 18; g.globalAlpha = 1 - t; g.fillStyle = PALETA.piedra2; g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * 0.6), 2, 2); }
          g.globalAlpha = 1;
          break;
        }
        case 'esqTurno': {
          // Karilthal (Seba 09-11): destello en los ojos del esqueleto al que le toca golpear
          const k = 1 - f.age / 0.18; g.globalAlpha = Math.max(0, k);
          g.fillStyle = PALETA.espectro2 || PALETA.pergamino2; g.fillRect(cx - 3, cy - 15, 2, 2); g.fillRect(cx + 1, cy - 15, 2, 2);
          g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 1, cy - 19, 2, 2); g.globalAlpha = 1;
          break;
        }
        case 'chispaT': {
          // Jürgen: fogonazo en el caño de la torreta
          (this.chispasT || (this.chispasT = new Map())).set(f.u || 0, { t: this.time - f.age, l: f.l });
          const ca = Math.cos(f.a), sa = Math.sin(f.a), l = f.l ? 1 : -1, mx = cx + Math.round(-sa * l * 2.5 + ca * 15), my = cy - 7 + Math.round(ca * l * 1.5 + sa * 12);
          this.bolaPixel(mx, my, 3, PALETA.antorcha); g.fillStyle = PALETA.pergamino2; g.fillRect(mx - 1, my - 1, 2, 2);
          break;
        }
        case 'chaosInicio': {
          // Fatum (Seba 05-11): la ulti sale — estallido de fuego verde, anillo que se abre y calavera grande que sube
          const r1 = Math.round(10 + t * 60);
          this.ring(cx, cy, r1, PALETA.tinta, 1 - t, 3); this.ring(cx, cy, r1, PALETA.espectro2, 1 - t, 1);
          if (t < 0.5) this.discDither(cx, cy, Math.round(r1 * 0.7), PALETA.espectro1, 2, Math.floor(f.age * 30));
          for (let i = 0; i < 8; i++) { const a = i * (TAU / 8); this.llama(Math.round(cx + Math.cos(a) * r1 * 0.8), Math.round(cy + Math.sin(a) * r1 * 0.6), 0.9 * (1 - t), 'espectro', i * 1.9); }
          g.globalAlpha = 1 - t; this.calaveraVerde(cx, cy - 22 - Math.round(t * 26), 2); g.globalAlpha = 1;
          break;
        }
        case 'chaosSale': {
          // Fatum: el proyectil del Chaos sale hacia el cielo desde su mano
          const yy = cy - 10 - Math.round(t * 60);
          this.linea(cx, cy - 10, cx + Math.round((f.x2 - f.x) * 0.05 * ESC), yy, PALETA.tinta, 0, 0, 6);
          this.linea(cx, cy - 10, cx + Math.round((f.x2 - f.x) * 0.05 * ESC), yy, PALETA.espectro1, 0, 0, 3);
          this.calaveraVerde(cx + Math.round((f.x2 - f.x) * 0.05 * ESC), yy, 2);
          break;
        }
        case 'levantamiento': {
          // Æthar: explosión y levantamiento rúnico azul
          const r = Math.round(f.r * ESC), e = Math.min(1, t * 3);
          g.globalAlpha = t > 0.5 ? (1 - t) / 0.5 : 1;
          this.discDither(cx, cy, Math.round(r * e), PALETA.acero1, t < 0.3 ? 2 : 3, Math.floor(f.age * 30));
          this.ring(cx, cy, Math.round(r * (0.6 + 0.4 * e)), PALETA.acero2, 1, 2);
          for (let i = 0; i < 9; i++) { const a = hash(i, f.x | 0, 1) * TAU, d = r * hash(i, 3, f.y | 0) * 0.9, x = Math.round(cx + Math.cos(a) * d), y0 = Math.round(cy + Math.sin(a) * d), h = Math.round(8 + 22 * e * hash(i, 5, 2));
            this.linea(x, y0, x, y0 - h, PALETA.tinta, 0, 0, 3); this.linea(x, y0, x, y0 - h, i % 2 ? PALETA.acero2 : PALETA.acero1, 0, 0, 1); this.rombo(x, y0 - h - 2, 1); }
          g.globalAlpha = 1;
          break;
        }
        case 'fuegoHit': {
          // Ash: el golpe de la patada enciende al enemigo
          for (let i = 0; i < 4; i++) this.llama(cx - 6 + i * 4, cy + 4 - Math.round(t * 6), (1 - t) * (0.8 + (i % 2) * 0.3), 'rojo', i * 1.7);
          break;
        }
        case 'ondaNat': {
          // Driiar Nephilim: onda de la naturaleza en cono, verde y dorada, con hojas
          const R0 = Math.round(f.r * ESC * (0.3 + 0.7 * Math.min(1, t * 2.5))), a0 = f.a - f.w / 2, a1 = f.a + f.w / 2;
          g.globalAlpha = t > 0.6 ? (1 - t) / 0.4 : 1;
          for (let k = 0; k < 3; k++) { const rr = R0 - k * 6; if (rr < 4) break; this.arc(cx, cy - 4, rr, a0, a1, PALETA.tinta, 3); this.arc(cx, cy - 4, rr, a0, a1, k === 0 ? PALETA.oro2 : k === 1 ? PALETA.bosque2 : PALETA.bosque1, 2); }
          for (let i = 0; i < 8; i++) { const aa = a0 + (a1 - a0) * hash(i, 2, f.x | 0), d = R0 * (0.4 + 0.6 * hash(i, 5, f.y | 0)); const x = Math.round(cx + Math.cos(aa) * d), y = Math.round(cy - 4 + Math.sin(aa) * d); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.bosque2; g.fillRect(x, y, 1, 1); }
          g.globalAlpha = 1;
          break;
        }
        case 'siega': {
          // Siega: gran media luna negra con filo blanco y almas que se escapan
          const R0 = Math.round(f.r * ESC), e = 1 - Math.pow(1 - Math.min(1, t * 3), 3), W = Math.PI, a0 = f.a - W / 2, head = a0 + W * e;
          g.globalAlpha = t > 0.6 ? (1 - t) / 0.4 : 1;
          for (let k = 0; k < R0 - 4; k += 3) this.arc(cx, cy - 4, R0 - k, Math.max(a0, head - 1.6), head, k < 4 ? PALETA.tinta : PALETA.noche, 2);
          this.arc(cx, cy - 4, R0 + 1, a0, head, PALETA.tinta, 3);
          this.arc(cx, cy - 4, R0, Math.max(a0, head - 2), head, PALETA.bosque2, 1);
          this.arc(cx, cy - 4, R0 - 2, Math.max(a0, head - 0.9), head, PALETA.pergamino2, 2);
          for (let i = 0; i < 9; i++) {
            const aa = a0 + W * hash(i, 4, f.x | 0), d = R0 * (0.4 + hash(i, 8, f.y | 0) * 0.6), ph = t * (14 + i * 2);
            const x = Math.round(cx + Math.cos(aa) * d + Math.sin(ph * 0.5) * 2), y = Math.round(cy - 4 + Math.sin(aa) * d - ph);
            g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 4); g.fillStyle = i % 3 ? PALETA.bosque2 : PALETA.pergamino2; g.fillRect(x, y, 1, 2);
          }
          g.globalAlpha = 1;
          break;
        }
        case 'blink': {
          // Salto del juicio: humo oscuro donde estaba y donde aparece, con una estela tenue entre ambos
          for (const [x, y] of [[f.x1, f.y1], [f.x2, f.y2]]) {
            const px = this.gx(x), py = this.gy(y) - 6, R = Math.round(4 + t * 8);
            for (let i = 0; i < 6; i++) { const a = i * (TAU / 6) + t * 3, xx = Math.round(px + Math.cos(a) * R), yy = Math.round(py + Math.sin(a) * R * 0.7); this.bolaPixel(xx, yy, 3, PALETA.tinta); this.bolaPixel(xx, yy, 2, i % 2 ? PALETA.noche : PALETA.acero0); }
          }
          if (t < 0.5) { const x1 = this.gx(f.x1), y1 = this.gy(f.y1) - 8, x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 8; for (let i = 1; i < 6; i++) { const k = i / 6; g.fillStyle = PALETA.acero2; g.fillRect(Math.round(x1 + (x2 - x1) * k), Math.round(y1 + (y2 - y1) * k), 1, 1); } }
          break;
        }
        case 'gancho': {
          // Salto del juicio: cadena celeste del punto de partida a la espalda del enemigo
          const x1 = this.gx(f.x1), y1 = this.gy(f.y1) - 8, x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 8;
          this.linea(x1, y1, x2, y2, PALETA.tinta, 0, 0, 4); this.linea(x1, y1, x2, y2, t < 0.5 ? PALETA.pergamino2 : PALETA.acero2, 0, 0, 2);
          break;
        }
        case 'backstab': {
          // Puñalada por la espalda: corte en X color magia y destello
          const r = Math.round(8 + t * 8), y0 = cy - 8;
          for (const s of [-1, 1]) { this.linea(cx - r, y0 - r * s, cx + r, y0 + r * s, PALETA.tinta, 0, 0, 5); this.linea(cx - r, y0 - r * s, cx + r, y0 + r * s, f.lejos ? PALETA.magia : PALETA.acero2, 0, 0, 3); if (t < 0.4) this.linea(cx - r, y0 - r * s, cx + r, y0 + r * s, PALETA.pergamino2, 0, 0, 1); }
          break;
        }
        case 'daga': case 'dagaVuelta': {
          // Secreto Templario: daga mágica (rayo color magia) que va al enemigo o vuelve a Shai
          const x1 = this.gx(f.x1), y1 = this.gy(f.y1) - 8, x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 8;
          const k = Math.min(1, t), x = Math.round(x1 + (x2 - x1) * k), y = Math.round(y1 + (y2 - y1) * k);
          const L0 = Math.hypot(x2 - x1, y2 - y1) || 1, ca = (x2 - x1) / L0, sa = (y2 - y1) / L0;
          // estela tenue
          for (let i = 1; i <= 4; i++) { const xx = Math.round(x - ca * (10 + i * 4)), yy = Math.round(y - sa * (10 + i * 4)); if ((i + Math.floor(f.age * 30)) % 2) { g.fillStyle = PALETA.magia; g.fillRect(xx, yy, 1, 1); } }
          // daga: empuñadura oscura, hoja color magenta (carmesí claro con filo magia) y punta blanca
          const bx = Math.round(x - ca * 12), by = Math.round(y - sa * 12), mx = Math.round(x - ca * 8), my = Math.round(y - sa * 8);
          this.linea(bx, by, x, y, PALETA.tinta, 0, 0, 5);
          this.linea(bx, by, mx, my, PALETA.noche, 0, 0, 2);
          this.linea(mx, my, x, y, PALETA.carmesi2, 0, 0, 3);
          this.linea(mx, my, x, y, PALETA.magia, 0, 0, 1);
          this.linea(Math.round(mx - sa * 3), Math.round(my + ca * 3), Math.round(mx + sa * 3), Math.round(my - ca * 3), PALETA.tinta, 0, 0, 2);
          g.fillStyle = PALETA.pergamino2; g.fillRect(x - 1, y - 1, 2, 2);
          if (k >= 1 && f.k === 'daga') { this.ring(x2, y2, 5, PALETA.carmesi2, 1, 1); }
          break;
        }
        case 'sello': {
          // Pacto de sangre: sello rojo que se enciende y explota
          const r = Math.round(6 + t * 12);
          this.ring(cx, cy - 6, r, PALETA.tinta, 1, 3); this.ring(cx, cy - 6, r, t < 0.5 ? PALETA.carmesi2 : PALETA.carmesi1, 1, 2);
          if (t < 0.5) { g.fillStyle = PALETA.carmesi2; g.fillRect(cx - 1, cy - 12, 3, 9); g.fillRect(cx - 4, cy - 8, 9, 3); }
          break;
        }
        case 'portal': {
          // Paso celestial: destello color magia en la entrada y en la salida, y chispas entre ambos
          for (const [x, y] of [[f.x1, f.y1], [f.x2, f.y2]]) {
            const px = this.gx(x), py = this.gy(y), r = Math.round(6 + t * 14);
            this.ring(px, py - 4, r, PALETA.tinta, 1, 3); this.ring(px, py - 4, r, t < 0.5 ? PALETA.pergamino2 : PALETA.magia, 1, 2);
          }
          for (let i = 0; i < 8; i++) { const k = (i + 0.5) / 8, x = Math.round(this.gx(f.x1 + (f.x2 - f.x1) * k)), y = Math.round(this.gy(f.y1 + (f.y2 - f.y1) * k) - 6 - Math.sin(k * Math.PI) * 10); if ((i + Math.floor(f.age * 20)) % 2) { g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 4); g.fillStyle = i % 2 ? PALETA.magia : PALETA.carmesi2; g.fillRect(x, y, 2, 2); } }
          break;
        }
        case 'fisura': {
          // Fisura: grieta de magma que se abre en el suelo y piedras que saltan
          const x1 = this.gx(f.x1), y1 = this.gy(f.y1), x2 = this.gx(f.x2), y2 = this.gy(f.y2);
          const k = Math.min(1, t * 4), xe = Math.round(x1 + (x2 - x1) * k), ye = Math.round(y1 + (y2 - y1) * k);
          this.linea(x1, y1, xe, ye, PALETA.tinta, 2, 7, 5);
          this.linea(x1, y1, xe, ye, t < 0.5 ? PALETA.oro2 : PALETA.antorcha, 2, 7, 2);
          for (let i = 0; i < 8; i++) { const kk = hash(i, 4, f.x1 | 0) * k, x = Math.round(x1 + (x2 - x1) * kk), y = Math.round(y1 + (y2 - y1) * kk - Math.sin(Math.min(1, t * 2) * Math.PI) * (6 + hash(i, 9, 2) * 10)); g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 5, 5); g.fillStyle = i % 2 ? PALETA.piedra2 : PALETA.piedra1; g.fillRect(x - 1, y - 1, 3, 3); }
          break;
        }
        case 'geiserMagma': {
          // Erupción: géiseres de magma que revientan a lo largo del anillo
          const R0 = Math.round(f.r * ESC), n = Math.max(6, Math.round(R0 / 5)), alto = Math.sin(Math.min(1, t * 1.4) * Math.PI);
          if (t < 0.5) this.ring(cx, cy, R0, PALETA.antorcha, 1, 2);
          const pts = [];
          for (let i = 0; i < n; i++) { const a = (i / n) * TAU + hash(i, 1, f.r) * 0.3; pts.push([Math.round(cx + Math.cos(a) * R0), Math.round(cy + Math.sin(a) * R0), i]); }
          pts.sort((a, b) => a[1] - b[1]);
          for (const [x, y, i] of pts) {
            const h = Math.round((8 + hash(i, 6, f.r) * 8) * alto);
            g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - h - 1, 7, h + 3);
            g.fillStyle = PALETA.carmesi1; g.fillRect(x - 2, y - h, 5, h + 1);
            g.fillStyle = PALETA.antorcha; g.fillRect(x - 1, y - h, 3, h);
            g.fillStyle = PALETA.oro2; g.fillRect(x, y - h, 1, Math.max(1, h - 3));
          }
          break;
        }
        case 'banoLuz': {
          // Seba (05-11): ulti de Monh — baño de luz dorada: disco tramado que se abre y rayos que bajan del cielo
          const rr = Math.round(f.r * ESC * Math.min(1, 0.3 + t * 1.4));
          if (t < 0.7) this.discDither(cx, cy, rr, t < 0.35 ? PALETA.oro2 : PALETA.pergamino2, t < 0.35 ? 2 : 3, Math.floor(f.age * 20));
          this.ring(cx, cy, rr, PALETA.tinta, 1, 3); this.ring(cx, cy, rr, PALETA.oro2, 1 - t * 0.6, 1);
          for (let i = 0; i < 9; i++) {
            const a = (i / 9) * TAU + 0.3, d = rr * (0.25 + hash(i, 7, 3) * 0.7), x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d * 0.6);
            const alto = Math.round(26 + hash(i, 2, 9) * 18), cae = Math.round((1 - t) * 10);
            g.globalAlpha = Math.max(0, 0.85 - t); g.fillStyle = PALETA.oro1; g.fillRect(x - 1, y - alto - cae, 3, alto); g.fillStyle = PALETA.oro2; g.fillRect(x, y - alto - cae, 1, alto); g.globalAlpha = 1;
          }
          break;
        }
        case 'meteoro': {
          // Impacto de la estrella: destello dorado y anillo color magia
          const r = Math.round(f.r * ESC * (0.4 + t * 0.6));
          if (t < 0.5) this.discDither(cx, cy, r, PALETA.oro2, t < 0.25 ? 2 : 3, Math.floor(f.age * 30));
          this.ring(cx, cy, r, PALETA.tinta, 1, 3);
          this.ring(cx, cy, r, PALETA.magia, 1 - t * 0.5, 2);
          for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU, d = r * 0.8; g.fillStyle = PALETA.pergamino2; g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d) - Math.round(t * 8), 2, 2); }
          break;
        }
        case 'mordida': {
          // Colmillos que se cierran + gotas de veneno
          const s = Math.round(10 * (1 - Math.min(1, t * 2)));
          for (const dx of [-4, 4]) { g.fillStyle = PALETA.tinta; g.fillRect(cx + dx - 2, cy - 22 - s, 5, 9); g.fillStyle = PALETA.pergamino2; g.fillRect(cx + dx - 1, cy - 21 - s, 3, 7); g.fillRect(cx + dx - 1, cy - 2 + s, 3, 7); }
          for (let i = 0; i < 6; i++) { g.fillStyle = PALETA.bosque2; g.fillRect(Math.round(cx + (hash(i, 4, 4) - 0.5) * 30), Math.round(cy - 6 + (hash(i, 5, 5) - 0.5) * 20 + t * 12), 2, 2); }
          break;
        }
        case 'tajo': {
          // Sablazo de Takichi: corte morado ancho a lo largo del recorrido
          const x1 = this.gx(f.x1), y1 = this.gy(f.y1) - 6, x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 6;
          const gr = Math.max(1, Math.round((f.c === 'verde' || f.c === 'fuego' ? 4 : 7) * (1 - t)));
          this.linea(x1, y1, x2, y2, PALETA.tinta, 0, 0, gr + 2);
          this.linea(x1, y1, x2, y2, f.c === 'verde' ? PALETA.bosque2 : f.c === 'fuego' ? PALETA.antorcha : PALETA.magia, 0, 0, gr);
          if (t < 0.5) this.linea(x1, y1, x2, y2, PALETA.pergamino2, 0, 0, Math.max(1, gr - 4));
          break;
        }
        case 'humo': {
          // Bomba de humo: nube gris que se expande y se disipa, con chispas moradas
          const n = f.chico ? 5 : 9, R = (f.chico ? 10 : 22) * (0.5 + t);
          for (let i = 0; i < n; i++) {
            const a = hash(i, f.x | 0, 5) * TAU, d = R * (0.4 + hash(i, 2, f.y | 0) * 0.6);
            const x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy - 6 + Math.sin(a) * d * 0.6);
            const rr = Math.max(1, Math.round((f.chico ? 4 : 7) * (1 - t * 0.7)));
            this.bolaPixel(x, y, rr + 1, PALETA.tinta); this.bolaPixel(x, y, rr, i % 3 ? PALETA.piedra2 : PALETA.piedra3);
          }
          if (t < 0.6) for (let i = 0; i < 4; i++) { g.fillStyle = PALETA.magia; g.fillRect(Math.round(cx + (hash(i, 7, 7) - 0.5) * R * 2), Math.round(cy - 6 + (hash(i, 8, 8) - 0.5) * R), 2, 2); }
          break;
        }
        case 'bolt': {
          const col = { rayo: PALETA.acero2, fuego: PALETA.antorcha, drenar: PALETA.bosque2, bosque: PALETA.bosque2, gaia: PALETA.magia }[f.c] || PALETA.pergamino2;
          if (f.c === 'gaia') { const x1 = this.gx(f.x1), y1 = this.gy(f.y1) - 6, x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 6; this.linea(x1, y1, x2, y2, PALETA.tinta, 0, 0, 5); this.linea(x1, y1, x2, y2, PALETA.magia, 0, 0, 3); if (t < 0.6) this.linea(x1, y1, x2, y2, PALETA.carmesi2, 0, 0, 1); break; }
          const x1 = this.gx(f.x1), y1 = this.gy(f.y1) - 6, x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 6;
          const seed = f.seed + Math.floor(f.age * 30);
          if (f.c === 'rayo') this.linea(x1, y1, x2, y2, PALETA.tinta, 3, seed, 4);   // borde negro: rayo bien visible
          this.linea(x1, y1, x2, y2, col, f.c === 'rayo' ? 3 : 1, seed, f.c === 'rayo' ? 2 : 1);
          if (f.c === 'rayo' && t < 0.5) this.linea(x1, y1, x2, y2, PALETA.pergamino2, 2, seed + 1);
          break;
        }
        case 'heal': case 'death': case 'poof': {
          const col = f.k === 'heal' ? PALETA.bosque2 : f.k === 'poof' ? (f.c === 'magia' ? PALETA.magia : f.c === 'hielo' ? PALETA.acero2 : PALETA.piedra3) : colJ;
          for (const p of f.parts) {
            const d = p.v * f.age * ESC;
            const y = f.k === 'heal' ? -Math.round(f.age * 24) : 0;
            if (hash(p.a * 100 | 0, Math.floor(f.age * 10), 2) < 1 - t * 0.5) this.px(Math.round(cx + Math.cos(p.a) * d), Math.round(cy - 6 + Math.sin(p.a) * d * (f.k === 'heal' ? 0.4 : 1) + y), col);
          }
          if (f.k === 'heal' && t < 0.7) { this.px(cx, cy - 22, PALETA.bosque2); this.px(cx - 1, cy - 21, PALETA.bosque2); this.px(cx + 1, cy - 21, PALETA.bosque2); this.px(cx, cy - 20, PALETA.bosque2); }
          break;
        }
        case 'trampa':
          this.ring(cx, cy, 6 + Math.round(t * 6), PALETA.piedra3, 1 - t);
          break;
      }
    }
    { const L = this.fx; let n = 0; for (let i = 0; i < L.length; i++) { const f = L[i]; if (f.age < f.dur) L[n++] = f; } L.length = n; }   // V18.4: se compacta en el mismo arreglo (antes filter creaba uno nuevo por cuadro)
    for (const [id, sw] of this.swing) { sw.t -= dt; if (sw.t <= -0.5) this.swing.delete(id); }
  }
}
