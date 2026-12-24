// =====================================================================
//  TREELINE — DIBUJOS QUE SE HACEN UNA SOLA VEZ (Seba 22-12). Armas y
//  adornos que se pintaban punto por punto en cada cuadro: la primera vez
//  se dibujan en un lienzo y después solo se pega la imagen. Los que giran
//  usan 64 ángulos. Todo vive en `_formas` (render.js), que tiene tope y
//  suelta lo más viejo. Un dibujo nuevo que no cambia va aquí.
// =====================================================================
{
  const P = Renderer.prototype, N = 64, ang = (a) => ((Math.round(a / TAU * N) % N) + N) % N, deAng = (k) => k / N * TAU;
  // prepara(args, renderer) → [clave, args con que se dibuja, reloj fijo] o null si ese caso se pinta directo
  const unaVez = (nombre, R, prepara) => {
    const orig = P[nombre];
    P[nombre] = function (x, y, ...a) {
      const q = prepara(a, this); if (!q) return orig.call(this, x, y, ...a);
      const dibuja = (cg) => {
        const g = this.g, T = this.time; this.g = cg; if (q[2] !== undefined) this.time = q[2];
        cg.save(); cg.translate(R, R); orig.call(this, 0, 0, ...q[1]); cg.restore(); this.g = g; this.time = T;
      };
      this.formaEn('1v:' + nombre + '|' + q[0], R * 2 + 1, R * 2 + 1, dibuja, Math.round(x) - R, Math.round(y) - R);
    };
  };
  unaVez('estrella', 5, ([k = 1]) => k > 3 ? null : [k, [k]]);
  unaVez('hueso', 14, ([o, l = 7]) => l > 22 ? null : [o + ',' + l, [o, l]]);
  unaVez('romboG', 12, ([r]) => r > 10 || r !== Math.round(r) ? null : [r, [r]]);
  unaVez('tonelTon', 16, ([a, s]) => s > 2 ? null : [ang(a) + ',' + s, [deAng(ang(a)), s]]);
  unaVez('botellaTon', 16, ([giro, s]) => s > 2 ? null : [(((Math.floor(giro) % 4) + 4) % 4) + ',' + s, [((Math.floor(giro) % 4) + 4) % 4, s]]);
  unaVez('revolverMiller', 24, ([a]) => [ang(a), [deAng(ang(a))]]);
  unaVez('lanzaLegios', 56, ([a, ext, golpe, carga]) => golpe > 0 || carga ? null : [ang(a) + ',' + Math.round(ext), [deAng(ang(a)), Math.round(ext), 0, false]]);
  unaVez('espadaReuk', 64, ([a, L, brillo], r) => { const f = Math.floor(r.time * 7 / TAU * 6) % 6, l = Math.round(L); return l > 50 ? null : [`${ang(a)},${l},${brillo ? 1 : 0},${f}`, [deAng(ang(a)), l, brillo], f * TAU / 42]; });
  // Vida sobre la cabeza: se arma pegando cifra por cifra (antes cada valor de vida creaba su propia imagen)
  P.cifra = function (str, col, cx, y) {
    let w = 1; for (const ch of str) w += texto(ch, col).width - 1;
    let x = Math.round(cx - w / 2); for (const ch of str) { const im = texto(ch, col); this.g.drawImage(im, x, y); x += im.width - 1; }
  };
  // Calavera de la Maldición: sube y baja, pero el dibujo es siempre uno de dos
  P.calaveraMaldita = function (cx, cy) {
    const F = ['..OOOOOOO..', '.OnnnnnnnO.', 'OnnnnnnnnnO', 'OnMMnnnMMnO', 'OnMMnnnMMnO', 'OnnnnOnnnnO', '.OnnnnnnnO.', '..OnOnOnO..', '...OOOOO...'], on = Math.floor(this.time * 6) % 2;
    this.formaEn('1v:calavera|' + on, 11, 9, (cg) => {
      const col = { O: PALETA.piedra3, n: PALETA.tinta, M: on ? PALETA.magia : PALETA.carmesi2 };
      F.forEach((f, y) => { for (let x = 0; x < 11; x++) if (col[f[x]]) { cg.fillStyle = col[f[x]]; cg.fillRect(x, y, 1, 1); } });
    }, Math.round(cx) - 5, Math.round(cy + Math.sin(this.time * 4) * 1.5));
  };
  // Íconos de estado sobre la cabeza: la fila completa es una imagen
  P.iconosStatus = function (flags, cx, y) {
    const I = ICONOS_STATUS.filter((s) => flags & s.bit).slice(0, 4); if (!I.length) return;
    const w = I.length * 6 - 1, g = this.g;
    g.globalAlpha = 0.85;
    this.formaEn('1v:estados|' + I.map((s) => s.bit).join(), w, 5, (cg) => {
      const pal = { k: PALETA.tinta, a: PALETA.acero2, A: PALETA.acero1, f: PALETA.antorcha, y: PALETA.oro2, v: PALETA.magia, l: PALETA.bosque2, q: PALETA.pergamino2, e: PALETA.carmesi2 };
      I.forEach((s, i) => { for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if (s.f[r][c] !== '.') { cg.fillStyle = pal[s.f[r][c]]; cg.fillRect(i * 6 + c, r, 1, 1); } });
    }, Math.round(cx - w / 2), Math.round(y));
    g.globalAlpha = this.alphaPj || 1;
  };
  // Memoria de invocaciones que ya no existen (posición y golpes): se limpia cada 5 s
  const dib = P.draw;
  P.draw = function (view, info, dt) {
    if (view && view.units && !(Math.abs(this.time - (this._limpio || 0)) < 5)) {
      this._limpio = this.time; const vivas = new Set(view.units.map((u) => String(u.id)));
      for (const k of this.prevPos.keys()) if (/^[uthac]\d+$/.test(k) && !vivas.has(k.slice(1))) this.prevPos.delete(k);
    }
    return dib.call(this, view, info, dt);
  };
}
