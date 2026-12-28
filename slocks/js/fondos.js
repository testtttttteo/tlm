// Fondos de cada nivel, dibujados una sola vez por tamano de pantalla.
const BAYER = [0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const FONDOS = {
  huerto(f) {
    f.cielo(P.acero2, P.acero1); f.sol(f.W - 34, 30, 13, P.oro2);
    f.nube(14, 26); f.nube(f.W >> 1, 58); f.nube(-8, 96);
    f.colina(f.H * .5, 14, 46, P.bosque2); f.colina(f.H * .62, 10, 31, P.bosque1);
    for (let x = 6; x < f.W; x += 38) f.arbol(x, f.H * .66 + (x * 7 % 13), P.bosque0, P.bosque1, P.carmesi2);
    f.colina(f.H * .82, 5, 25, P.bosque0); f.puntos(0, f.H * .85, f.W, f.H, P.bosque1, 90);
  },
  mercado(f) {
    f.tablas(P.madera2, P.madera1, P.pergamino0);
    for (let x = 0; x < f.W; x += 16) {
      const c = (x / 16) % 2 ? P.pergamino2 : P.carmesi1, s = (x / 16) % 2 ? P.pergamino0 : P.carmesi0;
      f.r(x, 0, 16, 26, c); f.r(x + 2, 26, 12, 3, c); f.r(x + 4, 29, 8, 2, c); f.r(x, 23, 16, 1, s);
    }
    const y = f.H - 30;
    for (let x = -4, i = 0; x < f.W; x += 44, i++) {
      for (let k = 0; k < 3; k++) f.g.drawImage(sprite(['limon','sandia','uva','manzana','cereza'][i % 5]), x + k * 13 - 1, y - 11);
      f.caja(x, y, 40, 30);
    }
  },
  noche(f) {
    f.cielo(P.noche, P.acero0); f.estrellas(70); f.sol(28, 40, 12, P.pergamino2); f.sol(33, 37, 10, P.noche);
    f.colina(f.H * .55, 16, 52, P.piedra0); f.colina(f.H * .7, 10, 33, P.tinta);
    for (const y0 of [8, 60, f.H * .78]) for (let x = 0; x < f.W; x++) {
      const y = y0 + Math.abs(Math.sin(x / 28)) * 14; f.r(x, y, 1, 1, P.tinta);
      if (x % 14 === 7) f.r(x - 1, y + 1, 3, 4, [P.oro2, P.carmesi2, P.bosque2, P.antorcha][(x / 14 | 0) % 4]);
    }
  },
  sietes(f) {
    f.r(0, 0, f.W, f.H, P.carmesi0);
    for (let y = -12; y < f.H; y += 24) for (let x = -12; x < f.W + 12; x += 24)
      for (let k = 0; k < 9; k++) { f.r(x + 12 - k, y + k + 3, k * 2 + 1, 1, P.carmesi1); f.r(x + 12 - k, y + 20 - k, k * 2 + 1, 1, P.carmesi1); }
    for (const x of [0, f.W - 8]) { f.r(x, 0, 8, f.H, P.oro0); for (let y = 4; y < f.H; y += 12) { f.r(x + 2, y, 4, 4, P.oro2); f.r(x + 2, y, 2, 2, P.pergamino2); } }
    f.r(0, f.H - 22, f.W, 22, P.oro0); f.r(0, f.H - 22, f.W, 2, P.oro1);
    for (let x = 6; x < f.W; x += 14) f.r(x, f.H - 14, 6, 6, P.oro2);
  },
  taberna(f) {
    f.tablas(P.madera1, P.madera0, P.madera2); f.r(0, 0, f.W, 12, P.madera0); f.r(0, 12, f.W, 2, P.tinta);
    for (let x = 12; x < f.W; x += 58) f.r(x, 0, 10, f.H, P.madera0), f.r(x, 0, 2, f.H, P.madera2);
    f.r(0, f.H - 12, f.W, 12, P.madera0);
    for (let x = 4; x < f.W; x += 46) f.barril(x, f.H - 40);
    f.antorcha(f.x0 + 5, 56); f.antorcha(f.x0 + 172, 56);
  },
  bosque(f) {
    f.cielo(P.acero0, P.bosque0); f.sol(f.W - 36, 44, 14, P.pergamino1);
    for (let i = 0, x = -4; x < f.W; x += 23, i++) f.r(x, 0, 8, f.H, P.noche), f.r(x + 1, 0, 1, f.H, P.piedra0);
    for (let i = 0, x = 8; x < f.W; x += 47, i++) { f.r(x, 0, 14, f.H, P.madera0); f.r(x, 0, 3, f.H, P.madera1); f.r(x + 5, 40 + i * 50 % 90, 4, 9, P.tinta); }
    f.copas(20, P.bosque0); f.copas(8, P.bosque1); f.colina(f.H - 26, 5, 19, P.bosque0); f.puntos(0, f.H - 18, f.W, f.H, P.bosque1, 80);
    for (let x = 10; x < f.W; x += 52) f.g.drawImage(sprite('hongo'), x, f.H - 28);
  },
  herreria(f) {
    f.ladrillos(P.piedra0, P.noche, P.piedra1); f.brillo(P.antorcha, .32); f.brillo(P.oro2, .1);
    f.antorcha(f.x0 + 5, 56); f.antorcha(f.x0 + 172, 56);
    for (let x = 0; x < f.W; x += 60) f.g.drawImage(sprite(x / 60 % 2 ? 'escudo' : 'espada', 2), x + 6, 14);
    for (let x = 0; x < f.W; x += 5) f.r(x, f.H - 5 - (x * 13 % 7), 5, 14, x % 3 ? P.tinta : P.piedra0);
  },
  cripta(f) {
    f.ladrillos(P.noche, P.tinta, P.piedra0);
    for (let x = f.x0 - 180; x < f.W; x += 60) {
      f.r(x + 12, 34, 36, f.H, P.tinta); f.r(x + 16, 28, 28, 6, P.tinta); f.r(x + 22, 24, 16, 4, P.tinta);
      f.r(x, 40, 7, f.H, P.piedra0); f.r(x, 40, 2, f.H, P.piedra1); f.r(x - 3, 34, 13, 6, P.piedra1);
      f.g.drawImage(sprite('calavera'), x + 22, f.H - 24);
    }
    f.brillo(P.acero0, .3); for (let x = f.x0 - 180; x < f.W; x += 60) f.antorcha(x + 4, 30);
  },
  torre(f) {
    f.cielo(P.tinta, P.noche); f.estrellas(110); f.sol(f.W - 42, 48, 22, P.pergamino1); f.sol(f.W - 48, 43, 4, P.pergamino0); f.sol(f.W - 35, 56, 3, P.pergamino0);
    f.brillo(P.magia, .45);
    for (let x = 0; x < f.W; x += 24) f.r(x, f.H - 34, 14, 12, P.piedra0), f.r(x, f.H - 34, 14, 2, P.piedra1);
    f.ladrillos(P.piedra0, P.noche, P.piedra1, f.H - 24);
  },
  dragon(f) {
    f.r(0, 0, f.W, f.H, P.tinta); f.brillo(P.carmesi0, 1.2); f.brillo(P.carmesi1, .45);
    for (let x = 0; x < f.W; x += 11) { const h = 14 + x * 37 % 34; for (let k = 0; k < h; k++) f.r(x + k * 5 / h, k, 11 - k * 10 / h, 1, P.noche); }
    f.colina(f.H - 34, 9, 27, P.oro0); f.colina(f.H - 28, 8, 22, P.oro1); f.puntos(0, f.H - 22, f.W, f.H, P.oro2, 130); f.puntos(0, f.H - 20, f.W, f.H, P.pergamino2, 20);
    f.g.drawImage(sprite('corona'), f.x0 + 14, f.H - 36); f.g.drawImage(sprite('gema'), f.x0 + 140, f.H - 30);
  },
  mapa0(f) { FONDOS.huerto(f); },
  mapa1(f) {
    f.cielo(P.acero0, P.acero1); f.nube(20, 40); f.nube(f.W - 60, 70); f.colina(f.H * .42, 18, 40, P.piedra1); f.colina(f.H * .5, 14, 29, P.piedra0);
    const cx = f.W - 62, cy = f.H * .42 - 30 | 0;
    for (const [x, w, h] of [[0, 14, 60], [40, 14, 60], [12, 30, 44]]) { f.r(cx + x, cy + 60 - h, w, h, P.piedra2); f.r(cx + x, cy + 60 - h, 2, h, P.piedra3); for (let k = 0; k < w; k += 4) f.r(cx + x + k, cy + 57 - h, 2, 3, P.piedra2); }
    f.r(cx + 21, cy + 44, 12, 16, P.tinta); f.r(cx + 5, cy + 14, 3, 6, P.tinta); f.r(cx + 45, cy + 14, 3, 6, P.tinta);
    f.colina(f.H * .58, 9, 34, P.bosque1); f.colina(f.H * .75, 8, 27, P.bosque0); f.puntos(0, f.H * .8, f.W, f.H, P.bosque1, 80);
  },
};

const cacheFondos = {};
function fondo(tipo, W, H) {
  const id = tipo + W + 'x' + H;
  if (cacheFondos[id]) return cacheFondos[id];
  const c = lienzo(W, H), g = c.getContext('2d'), llamas = [];
  let semilla = 7; const az = n => (semilla = (semilla * 16807) % 2147483647) % n;
  const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h)); };
  const f = { W, H, g, r, x0: (W - 180) >> 1,
    trama(col, dens) { g.fillStyle = col; for (let y = 0; y < H; y++) { const d = dens(y / H) * 16; for (let x = 0; x < W; x++) if (BAYER[(y & 3) * 4 + (x & 3)] < d) g.fillRect(x, y, 1, 1); } },
    cielo(a, b) { r(0, 0, W, H, a); f.trama(b, y => y * 1.5); },
    brillo(col, alto) { f.trama(col, y => Math.max(0, (y - 1 + alto) / alto) * .8); },
    sol(cx, cy, rad, col) { for (let y = -rad; y <= rad; y++) { const m = Math.floor(Math.sqrt(rad * rad - y * y + rad * .6)); r(cx - m, cy + y, m * 2 + 1, 1, col); } },
    nube(x, y) { r(x + 8, y, 16, 5, P.pergamino2); r(x + 3, y + 4, 30, 6, P.pergamino2); r(x, y + 8, 38, 4, P.pergamino2); r(x + 2, y + 12, 34, 1, P.piedra3); },
    colina(y, amp, lar, col) { for (let x = 0; x < W; x++) { const yy = y + Math.sin(x / lar + lar) * amp + Math.sin(x / lar * 2.3) * amp * .3; r(x, yy, 1, H, col); } },
    puntos(x, y, x2, y2, col, n) { for (let i = 0; i < n * W / 180; i++) r(x + az(x2 - x), y + az(Math.max(1, Math.floor(y2 - y))), 1 + az(2), 1, col); },
    estrellas(n) { for (let i = 0; i < n * W / 180; i++) { const x = az(W), y = az(Math.floor(H * .7)); r(x, y, 1, 1, i % 3 ? P.piedra2 : P.pergamino2); if (i % 13 === 0) { r(x - 1, y, 3, 1, P.pergamino2); r(x, y - 1, 1, 3, P.pergamino2); } } },
    arbol(x, y, a, b, fruta) { r(x + 10, y + 16, 5, 18, P.madera0); f.sol(x + 12, y + 8, 12, a); f.sol(x + 10, y + 5, 9, b); for (const [dx, dy] of [[5, 4], [13, 1], [16, 10], [8, 12]]) r(x + dx, y + dy, 3, 3, fruta); },
    copas(y, col) { for (let x = -6; x < W; x += 13) f.sol(x + 6, y - 8 + x * 7 % 9, 12, col); r(0, 0, W, y - 6, col); },
    tablas(base, linea, luz) { r(0, 0, W, H, base); for (let y = 0; y < H; y += 14) { r(0, y, W, 1, linea); r(0, y + 1, W, 1, luz); const o = y / 14 % 3 * 27; for (let x = o - 60; x < W; x += 80) { r(x, y, 1, 14, linea); r(x + 3, y + 4, 1, 1, linea); r(x - 3, y + 4, 1, 1, linea); } for (let k = 0; k < W / 40; k++) r(az(W), y + 5 + az(7), 6 + az(14), 1, linea); } },
    ladrillos(base, junta, luz, desde = 0) { r(0, desde, W, H, base); for (let y = desde, i = 0; y < H; y += 10, i++) { r(0, y, W, 1, junta); for (let x = i % 2 * -10; x < W; x += 20) { r(x, y, 1, 10, junta); if (az(3)) r(x + 1, y + 1, 12, 1, luz); if (!az(6)) r(x + 5 + az(8), y + 4, 3, 2, junta); } } },
    caja(x, y, w, h) { r(x, y, w, h, P.tinta); for (let k = 0; k < 3; k++) { r(x + 1, y + 1 + k * 10, w - 2, 9, P.madera1); r(x + 1, y + 1 + k * 10, w - 2, 1, P.pergamino0); } r(x + 3, y + 1, 4, h, P.madera0); r(x + w - 7, y + 1, 4, h, P.madera0); },
    barril(x, y) { r(x + 2, y, 24, 30, P.tinta); r(x, y + 5, 28, 20, P.tinta); for (let k = 0; k < 6; k++) r(x + 3 + k * 4, y + 1, 3, 28, k < 2 ? P.madera2 : k < 5 ? P.madera1 : P.madera0); r(x + 1, y + 6, 26, 3, P.piedra1); r(x + 1, y + 21, 26, 3, P.piedra1); r(x + 1, y + 6, 26, 1, P.piedra3); },
    antorcha(x, y) { r(x - 1, y + 8, 5, 12, P.tinta); r(x, y + 9, 3, 10, P.madera2); r(x - 2, y + 6, 7, 3, P.piedra1); llamas.push([x + 1, y]); },
  };
  FONDOS[tipo](f);
  return cacheFondos[id] = { c, llamas };
}
