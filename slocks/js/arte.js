// Dibujos de la grilla. Se describen con formas en un lienzo de 32x32 y se convierten a pixeles del tamano justo:
// cada pixel toma el color de la paleta que mas lo cubre, asi quedan nitidos (sin suavizado) en cualquier pantalla.
const FORMAS = {};
{
  const TAU = Math.PI * 2;
  const camino = d => typeof d === 'string' ? new Path2D(d) : d;
  const elipse = (x, y, a, b = a, giro = 0) => { const c = new Path2D(); c.ellipse(x, y, a, b, giro, 0, TAU); return c; };
  const caja = (x, y, w, h) => { const c = new Path2D(); c.rect(x, y, w, h); return c; };
  const pinta = (q, d, col) => { q.fillStyle = col; q.fill(camino(d)); };
  const linea = (q, d, col, w) => { q.strokeStyle = col; q.lineWidth = w; q.lineCap = 'butt'; q.stroke(camino(d)); };
  const dentro = (q, d, fn) => { q.save(); q.clip(camino(d)); fn(); q.restore(); };
  // Volumen con luz desde arriba a la izquierda: sombra, base y luz dentro de la misma silueta.
  const bulto = (q, d, [sombra, base, luz], [x, y, r], alto = 1) => {
    pinta(q, d, sombra);
    dentro(q, d, () => { pinta(q, elipse(x - r * .16, y - r * .16, r * 1.02, r * 1.02 * alto), base); if (luz) pinta(q, elipse(x - r * .3, y - r * .32, r * .64, r * .62 * alto), luz); });
  };
  const brillo = (q, x, y, a, b = a * .6, col = P.pergamino2) => pinta(q, elipse(x, y, a, b, -.7), col);
  const hoja = (q, x, y, e = 1, giro = 0) => {
    q.save(); q.translate(x, y); q.rotate(giro); q.scale(e, e);
    pinta(q, 'M0 0C1 -6 7 -8 13 -6C11 0 6 3 0 0Z', P.bosque2); pinta(q, 'M0 0C5 -1 9 -3 13 -6C11 0 6 3 0 0Z', P.bosque1); q.restore();
  };

  // ----- Frutas -----
  FORMAS.manzana = q => {
    const d = 'M16 10C12 6 3 7 2.5 17C2.5 25 8 30 12.5 30C14.5 30 15 29 16 29C17 29 17.5 30 19.5 30C24 30 29.5 25 29.5 17C29 7 20 6 16 10Z';
    bulto(q, d, [P.carmesi1, P.carmesi2, null], [15, 17, 13.5]);
    dentro(q, d, () => { pinta(q, elipse(16, 9, 6, 2.6), P.carmesi1); pinta(q, elipse(27, 27, 5, 6), P.carmesi0); });
    brillo(q, 8.5, 14.5, 3.6, 2); linea(q, 'M16 11C15.5 8 16 5 18 2', P.madera1, 2.6); hoja(q, 18, 8, .85);
  };
  FORMAS.limon = q => {
    const d = 'M2 22C3 21 4 19 5 16C8 9 16 5.5 23 8C25 7.5 27.5 6.5 30 7C30.5 9.5 29.5 12 29 14C30 21 23.5 28.5 15 28.5C11.5 28.5 8.5 27.5 6.5 26C4.5 26 2.5 24.5 2 22Z';
    bulto(q, d, [P.oro1, P.oro2, null], [16, 16, 13]);
    dentro(q, d, () => pinta(q, 'M8 29C17 29 27 24 29 13L33 13L31 31Z', P.oro0));
    dentro(q, d, () => pinta(q, 'M10 27C18 27 25 22 28 13L30 13L27 26L16 30Z', P.oro1));
    brillo(q, 11, 13.5, 4.4, 1.9); for (const [x, y] of [[17, 13], [20, 18], [14, 20], [10, 21]]) pinta(q, caja(x, y, 1.3, 1.3), P.oro1);
    hoja(q, 17, 8, .8, -.35);
  };
  FORMAS.naranja = q => {
    const d = elipse(16, 18, 13, 12.3);
    pinta(q, d, P.madera2);
    dentro(q, d, () => { pinta(q, elipse(14.5, 16.5, 13, 12.2), P.antorcha); });
    brillo(q, 9.6, 12.8, 3.4, 1.8); for (const [x, y] of [[17, 16], [21, 20], [14, 22], [19, 25], [23, 15], [9, 20]]) pinta(q, caja(x, y, 1.4, 1.4), P.madera2);
    pinta(q, 'M12 8L16 5L20 8L16 10Z', P.bosque1); hoja(q, 16, 7.5, 1, -.05);
  };
  FORMAS.uva = q => {
    linea(q, 'M16 9C16 6 15 4 13 2', P.madera1, 2.4);
    for (const [x, y] of [[7.5, 12.5], [24.5, 12.5], [16, 11.5], [11.8, 18.6], [20.2, 18.6], [16, 25]]) {
      pinta(q, elipse(x, y, 5.6), P.noche); pinta(q, elipse(x - .5, y - .5, 4.6), P.magia); pinta(q, elipse(x - 1.7, y - 1.8, 1.5), P.pergamino2);
    }
    hoja(q, 16, 8, 1, .1);
  };
  FORMAS.arandano = q => {
    hoja(q, 20, 8, .85, -.1);
    const d = elipse(16, 18, 12.8, 12); bulto(q, d, [P.acero0, P.acero1, null], [15.5, 17.5, 12.5]);
    dentro(q, d, () => pinta(q, elipse(8, 20, 3, 5), P.acero2));
    dentro(q, d, () => pinta(q, elipse(10, 20, 3, 5.5), P.acero1));
    pinta(q, 'M16 6L18.5 10L23.5 9.5L21.5 13.5L24 17L19 16.8L16 20L13 16.8L8 17L10.5 13.5L8.5 9.5L13.5 10Z', P.acero0);
    pinta(q, elipse(16, 13, 3), P.tinta); brillo(q, 7, 15, 1.9, 1.3);
  };
  FORMAS.trebol = q => {
    linea(q, 'M16 16C16 22 18 27 23 30', P.bosque0, 3); linea(q, 'M16 16C16 22 18 27 22.4 29.4', P.bosque1, 1.3);
    for (let i = 0; i < 4; i++) {
      q.save(); q.translate(16, 14.5); q.rotate(i * TAU / 4 + TAU / 8);
      const h = 'M0 -.6C-5 -4 -8.4 -8 -6.4 -11.6C-4.6 -14 -1.2 -13.4 0 -10.4C1.2 -13.4 4.6 -14 6.4 -11.6C8.4 -8 5 -4 0 -.6Z';
      linea(q, h, P.bosque0, 1.6);
      pinta(q, h, i === 1 || i === 2 ? P.bosque1 : P.bosque2); if (i === 0) dentro(q, h, () => pinta(q, elipse(5, -5, 4, 7), P.bosque1));
      linea(q, 'M0 -1L0 -8', i === 1 || i === 2 ? P.bosque0 : P.bosque1, 1.2); q.restore();
    }
    brillo(q, 7, 7, 2.2, 1.2);
  };
  FORMAS.cereza = q => {
    linea(q, 'M9 18C9 11 13 6 21 3', P.madera1, 2.2); linea(q, 'M22 19C23 13 23 8 21 3', P.madera1, 2.2);
    hoja(q, 18, 5.5, .95, .25);
    for (const [x, y, r] of [[9.6, 21.3, 7.7], [22.4, 22.6, 7.4]]) {
      const d = elipse(x, y, r); bulto(q, d, [P.carmesi0, P.carmesi1, null], [x, y, r]);
      dentro(q, d, () => pinta(q, elipse(x - 2.4, y - 2.6, 3.4), P.carmesi2)); brillo(q, x - 3, y - 3.2, 1.9, 1.2);
    }
  };
  FORMAS.sandia = q => {
    q.translate(16, 16); q.rotate(-.22); q.translate(-16, -16);
    const s = r => `M${16 - r} 9.5H${16 + r}C${16 + r} ${9.5 + r * .72} ${16 + r * .55} ${9.5 + r * 1.28} 16 ${9.5 + r * 1.28}C${16 - r * .55} ${9.5 + r * 1.28} ${16 - r} ${9.5 + r * .72} ${16 - r} 9.5Z`;
    pinta(q, s(14), P.bosque1); pinta(q, s(12), P.bosque2); pinta(q, s(10.8), P.pergamino2); pinta(q, s(9.6), P.carmesi1);
    dentro(q, s(9.6), () => pinta(q, elipse(12.5, 11, 9.5, 8), P.carmesi2)); pinta(q, caja(7.5, 9.5, 8, 1.4), P.pergamino1);
    for (const [x, y] of [[10.5, 13.5], [16, 13], [21.2, 13.5], [13.2, 17], [18.7, 17]]) pinta(q, elipse(x, y, 1, 1.5), P.tinta);
  };

  // ----- Bonus: contorno de tinta y colores de joya para que resalten sin recuadro -----
  const estrella = (n, r1, r2, x = 16, y = 16) => { const c = new Path2D(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? r2 : r1; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); return c; };
  FORMAS.multi = q => {
    pinta(q, estrella(10, 15, 12), P.oro0); pinta(q, estrella(10, 14.6, 11.6, 15.6, 15.6), P.oro2);
    pinta(q, elipse(16, 16, 11.4), P.carmesi0); pinta(q, elipse(15.6, 15.6, 10.8), P.carmesi1);
  };
  FORMAS.extra = q => {
    const d = 'M2 7H30V13A3.2 3.2 0 0 0 30 19.4V25H2V19.4A3.2 3.2 0 0 0 2 13Z';
    pinta(q, d, P.bosque1); dentro(q, d, () => { pinta(q, caja(2, 7, 28, 2.6), P.bosque2); pinta(q, caja(2, 22.6, 28, 3), P.bosque0); });
    for (const x of [5, 25.6]) for (const y of [10.6, 14.4, 18.2]) pinta(q, caja(x, y, 1.4, 1.8), P.oro2);
  };
  FORMAS.cofre = q => {
    pinta(q, 'M3 16V11C3 6 7 4 11 4H21C25 4 29 6 29 11V16Z', P.madera2); dentro(q, 'M3 16V11C3 6 7 4 11 4H21C25 4 29 6 29 11V16Z', () => { pinta(q, caja(3, 11, 26, 5), P.madera1); pinta(q, caja(9, 5.4, 13, 1.6), P.pergamino0); });
    pinta(q, caja(3, 16, 26, 12), P.madera1); pinta(q, caja(3, 24.5, 26, 3.5), P.madera0); pinta(q, caja(11, 19.5, 11, 1.2), P.madera2);
    for (const x of [5.5, 23]) { pinta(q, caja(x, 4.6, 3.6, 23.4), P.oro1); pinta(q, caja(x, 4.6, 1.3, 23.4), P.oro2); }
    pinta(q, caja(3, 14, 26, 3.2), P.oro2); pinta(q, caja(3, 16.2, 26, 1.2), P.oro0);
    pinta(q, caja(12.4, 12, 7.4, 8.4), P.oro2); pinta(q, caja(17.8, 12, 2, 8.4), P.oro1); pinta(q, caja(15, 14.4, 2.2, 3.8), P.tinta);
  };
  FORMAS.siete = q => {
    const d = 'M4 3H29V10.5C24 16 21 22 20 30H9.5C10.5 23 13 17 17.5 12.5H4Z', i = 'M6.2 5.2H26.8V9.8C22 15.2 19.2 21 18.2 27.8H12C13.3 21 16.5 15 21.3 10.3H6.2Z';
    pinta(q, d, P.oro1); dentro(q, d, () => pinta(q, 'M3 2H29V4.6H5.6V12H3ZM8 31C9 23 12 17 17.5 12.5L18.6 12.5C14 17 11.5 23 11 31Z', P.oro2));
    pinta(q, i, P.carmesi1); dentro(q, i, () => { pinta(q, caja(6, 5, 21, 3), P.carmesi2); pinta(q, 'M11 29C12.5 20 16.5 14 22 9.5L24 10C19 15 16.5 21 15.5 29Z', P.carmesi2); });
    pinta(q, caja(8, 5.8, 8, 1.5), P.pergamino2);
  };
  FORMAS.vida = q => {
    const d = 'M16 29.5C6 21.5 2 16.5 2 10.8C2 6 5 3 9 3C12 3 15 5 16 8C17 5 20 3 23 3C27 3 30 6 30 10.8C30 16.5 26 21.5 16 29.5Z';
    bulto(q, d, [P.carmesi0, P.carmesi1, null], [15.5, 13.5, 13.4]); dentro(q, d, () => pinta(q, 'M16 26C6 19 3 15 3 10C3 6 6 4 9 4C13 4 15.5 7 16 10C17 6 19 4 23 4C25 4 27 5 28 7C26 16 22 21 16 26Z', P.carmesi2));
    brillo(q, 8, 8.5, 2.8, 1.7); pinta(q, 'M14.4 12H17.6V15H20.6V18.2H17.6V21.2H14.4V18.2H11.4V15H14.4Z', P.pergamino2);
  };
  FORMAS.moneda = q => {
    pinta(q, elipse(16, 16, 14), P.oro0); pinta(q, elipse(15.3, 15.3, 13), P.oro2); pinta(q, elipse(16, 16, 10.6), P.oro0); pinta(q, elipse(16.4, 16.4, 9.8), P.oro1);
    pinta(q, 'M8 11.5L12 15L16 8.6L20 15L24 11.5L22.6 22H9.4Z', P.pergamino2); pinta(q, caja(9.4, 20, 13.2, 2.4), P.oro2); // corona
    brillo(q, 6.6, 9.4, 2.6, 1.2);
  };
  FORMAS.payaso = q => {
    for (const x of [5.6, 26.4]) { pinta(q, elipse(x, 14, 4.2, 4.6), P.carmesi1); pinta(q, elipse(x, 19.4, 3.8, 4.2), P.carmesi1); pinta(q, elipse(x - .7, 13, 2.8, 3), P.carmesi2); }
    pinta(q, elipse(16, 19, 10.4, 10.8), P.pergamino1); pinta(q, elipse(15.2, 18.2, 9.6, 10), P.pergamino2);
    pinta(q, 'M9 10.8L16.5 1.6L23 10.8C19 8.8 13 8.8 9 10.8Z', P.acero1); pinta(q, 'M16.5 1.6L23 10.8L18.6 9.4Z', P.acero0); pinta(q, elipse(16.5, 3.2, 2.2), P.oro2);
    for (const x of [11.4, 20.6]) { pinta(q, elipse(x, 15.6, 2.7, 3.8), P.acero2); pinta(q, elipse(x, 16, 1.4, 2.3), P.tinta); }
    pinta(q, 'M8 21.6C11 24 21 24 24 21.6C23 28 19.5 29.4 16 29.4C12.5 29.4 9 28 8 21.6Z', P.carmesi1); pinta(q, 'M10.6 23.4C13 24.6 19 24.6 21.4 23.4L20.6 25.4H11.4Z', P.pergamino2);
    pinta(q, elipse(16, 20, 3.1), P.carmesi2); pinta(q, caja(14.4, 18.2, 1.5, 1.4), P.pergamino2);
  };
  FORMAS.rayo = q => {
    const d = 'M18.5 2H27L20.6 12.4H28L10 30.4L14.6 18.6H5Z';
    pinta(q, d, P.oro1); pinta(q, 'M18.5 2H25L18.4 13.6H24.6L13 26L16.6 17.4H5.4Z', P.oro2); pinta(q, 'M18.5 2H20.6L9.4 17.4H5.4Z', P.pergamino2);
  };
  FORMAS.gema = q => {
    pinta(q, 'M8 5H24L30.4 12.6L16 29.4L1.6 12.6Z', P.acero1);
    pinta(q, 'M8 5H16L10.6 12.6H1.6Z', P.acero2); pinta(q, 'M16 5L21.4 12.6H10.6Z', P.pergamino2); pinta(q, 'M16 5H24L21.4 12.6Z', P.acero2); pinta(q, 'M24 5L30.4 12.6H21.4Z', P.acero1);
    pinta(q, 'M1.6 12.6H10.6L16 29.4Z', P.acero1); pinta(q, 'M10.6 12.6H21.4L16 29.4Z', P.acero2); pinta(q, 'M21.4 12.6H30.4L16 29.4Z', P.acero0);
    pinta(q, 'M12.6 14L15 14L15.4 22Z', P.pergamino2);
  };
  FORMAS.bomba = q => {
    linea(q, 'M19.5 9C20 5 23 3.6 26 6', P.madera2, 2.4); pinta(q, estrella(6, 5, 2.4, 26, 6), P.antorcha); pinta(q, elipse(26, 6, 2), P.oro2);
    q.save(); q.translate(18.6, 9.4); q.rotate(.45); pinta(q, caja(-4, -2, 8, 5), P.piedra2); pinta(q, caja(-4, -2, 3, 5), P.piedra3); q.restore();
    const d = elipse(14.2, 19, 11.4); bulto(q, d, [P.noche, P.piedra0, P.piedra1], [14.2, 19, 11.4]); brillo(q, 9, 14, 3.2, 1.8);
    for (const x of [10.6, 16.4]) pinta(q, elipse(x, 20, 1.6, 2.1), P.antorcha); linea(q, 'M9.6 24.4C12 26.4 15.6 26.4 18 24.4', P.antorcha, 1.6);
  };
  FORMAS.carta = q => {
    pinta(q, elipse(16, 17, 13.4), P.oro0); pinta(q, elipse(15.6, 16.6, 12.9), P.oro2);
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 - TAU / 16, c = new Path2D(); c.moveTo(16, 17); c.arc(16, 17, 10.8, a, a + TAU / 8); c.closePath(); pinta(q, c, [P.carmesi2, P.pergamino2, P.acero1, P.pergamino2][i % 4]); }
    pinta(q, elipse(16, 17, 3.8), P.oro0); pinta(q, elipse(15.7, 16.7, 2.9), P.oro2); pinta(q, 'M11.6 1.6H20.4L16 9.4Z', P.carmesi1); pinta(q, 'M11.6 1.6H16V9.4Z', P.carmesi2);
  };
  FORMAS.dragon = q => {
    for (const d of ['M25 9L30.4 8L27 14Z', 'M27 15L31 16L27.4 21Z', 'M27 21L30.4 24L26 26Z']) pinta(q, d, P.carmesi1);
    pinta(q, 'M15 9L15.6 1.6L21 7.6Z', P.pergamino0); pinta(q, 'M20 8.6L25.4 1.6L26 10Z', P.pergamino1);
    const d = 'M28 30H12.6C13.6 27.6 12.6 26 10 26C5 26 2 23.6 2 20C2 16.4 4.6 15.4 8 14.6C10 9.4 14 6.6 19 6.6C25 6.6 28.6 11 28.6 18Z';
    pinta(q, d, P.bosque1); dentro(q, d, () => { pinta(q, 'M2 20C2 16.4 4.6 15.4 8 14.6C10 9.4 14 6.6 19 6.6C22 6.6 24 8 25 10C20 11 18 14 17 18C12 19 7 19.6 2 20Z', P.bosque2); pinta(q, 'M19 31C22 26 24 21 24 15L30 14V31Z', P.bosque0); });
    linea(q, 'M2 21.4H15.6', P.tinta, 1.5); pinta(q, 'M4.4 21.4L5.8 24.4L7.2 21.4ZM9 21.4L10.4 24.4L11.8 21.4Z', P.pergamino2);
    pinta(q, elipse(15, 13.4, 3, 2.7), P.oro2); pinta(q, caja(14.4, 11.2, 1.7, 4.4), P.tinta); pinta(q, elipse(5, 17.6, 1.1), P.bosque0);
    pinta(q, 'M9 26.4C5 26.4 4.6 29 2 30.4C6 31 11 30.4 11.6 26.6Z', P.antorcha); pinta(q, 'M9.6 27C7.4 27 6.6 28.6 5.4 29.4C8 29.6 10 29 10.4 27Z', P.oro2);
  };
  FORMAS.oro = q => {
    const barra = (x, y) => { pinta(q, `M${x + 3} ${y}H${x + 12}L${x + 15} ${y + 10}H${x}Z`, P.oro1); pinta(q, `M${x + 3} ${y}H${x + 12}L${x + 13} ${y + 3.4}H${x + 2}Z`, P.oro2); pinta(q, caja(x + 3.6, y + .8, 4.6, 1.4), P.pergamino2); pinta(q, `M${x + 12} ${y}L${x + 15} ${y + 10}H${x + 12.6}L${x + 11} ${y + 3.4}Z`, P.oro0); };
    barra(1.6, 18); barra(15.6, 18); barra(8.6, 7.4);
  };
  FORMAS.iman = q => {
    const u = 'M8 4V17A8 8 0 0 0 24 17V4';
    linea(q, u, P.carmesi1, 8.4); linea(q, 'M6 4V17A10 10 0 0 0 13 26', P.carmesi2, 3.4); linea(q, 'M22 4V17', P.carmesi2, 2.4); linea(q, 'M27.4 6V17A11 11 0 0 1 16 28.4', P.carmesi0, 1.8);
    for (const x of [3.8, 19.8]) { pinta(q, caja(x, 3, 8.4, 6.6), P.piedra3); pinta(q, caja(x, 3, 3, 6.6), P.pergamino2); pinta(q, caja(x + 6.2, 3, 2.2, 6.6), P.piedra2); }
  };
}
// Contorno de las frutas: el tono mas oscuro de su propio color. Los bonus llevan tinta.
const CONTORNO = { manzana: 'carmesi0', limon: 'madera1', naranja: 'madera0', uva: 'noche', arandano: 'noche', trebol: 'bosque0', cereza: 'tinta', sandia: 'bosque0' };
const cacheArte = new Map();
// arte('manzana', 24) entrega un lienzo de 24x24 pixeles. texto: numero que va encima (X2, +5).
function arte(nombre, n, texto) {
  const id = nombre + n + (texto || ''); let c = cacheArte.get(id); if (c) return c;
  const F = 6, G = n * F, b = lienzo(G, G), q = b.getContext('2d', { willReadFrequently: true });
  q.scale(G / 32, G / 32); FORMAS[nombre](q);
  const datos = q.getImageData(0, 0, G, G).data, colores = arte.colores ??= new Map(Object.values(P).map(h => [parseInt(h.slice(1), 16), h])), m = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const votos = new Map(); let lleno = 0;
    for (let j = 0; j < F; j++) for (let i = 0; i < F; i++) {
      const o = ((y * F + j) * G + x * F + i) * 4; if (datos[o + 3] < 128) continue; lleno++;
      const h = colores.get(datos[o] << 16 | datos[o + 1] << 8 | datos[o + 2]); if (h) votos.set(h, (votos.get(h) || 0) + 1);
    }
    m.push(lleno * 2 >= F * F && votos.size ? [...votos].reduce((a, v) => v[1] > a[1] ? v : a)[0] : null);
  }
  c = lienzo(n, n); const s = c.getContext('2d'), en = (x, y) => x >= 0 && y >= 0 && x < n && y < n && m[y * n + x], borde = P[CONTORNO[nombre] || 'tinta'];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const col = m[y * n + x] || ((en(x - 1, y) || en(x + 1, y) || en(x, y - 1) || en(x, y + 1)) && borde); if (col) { s.fillStyle = col; s.fillRect(x, y, 1, 1); }
  }
  if (texto) { const antes = g, f0 = fino, e = Math.max(1, Math.round(n / 17)); g = s; fino = 0; T(texto, n / 2 + .5, Math.round((n - 7 * e) / 2), P.pergamino2, { al: 1, e, borde: P.tinta }); g = antes; fino = f0; }
  cacheArte.set(id, c); return c;
}
