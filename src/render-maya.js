// =====================================================================
//  LOLA — DIBUJO DE MAYA (Seba 10-12). Basado en su referencia: sombrero
//  verde caído con banda clara, borla y flor blanca; pelo azul marino con
//  mechón arriba; ojos turquesa; capa azul con rombos verdes y ribete
//  crema, broche dorado, mangas larguísimas con borlas; bolso café,
//  frasco turquesa, falda crema con ribete verde y botas azul marino.
//  El cuerpo y las mangas no se mueven al caminar: solo los pies.
// =====================================================================

// Seba (10-12 r2): más niña y tierna, del tamaño de Azka (18×25): piel cálida, ojos grandes turquesa con brillo, mejillas rosadas
const MAYA_CUERPO = [
  '........kkk.......',
  '......kkJJJk......',
  '....kkJJJJJJk.....',
  '..kkJJuJJJJJJk....',
  '.kPkjJJJJJJJJJk...',
  '.kPkkuququququk...',
  '..kkqqkEEEEEEEEk..',
  '...kqyqEFEEFEEFEk.',
  '...kkqkEEFPPFPPEEk',
  '....kEEPPPPPPPPPEk',
  '....kEPkkPPPPkkPEk',
  '....kEPHcPPPPHcPEk',
  '....kEhPPPPkPPPhEk',
  '....kEkkPPPPPPkkEk',
  '...kGEkkJJOJJkkEGk',
  '...kFFJlFFOFFlJFFk',
  '..kFFlGlFFFFFlGlFk',
  '..kFFFlFkqqqkFlFFk',
  '..kFlGlFkmWqukGlFk',
  '..kGqGqGkqqqqkqGqk',
  '..kPkkPkkGqGqkkPkk',
  '...k..k.kkkkkk.k..',
];
const MAYA_PIES = [   // Seba: solo se mueven los pies (quieta · paso izquierdo · paso derecho)
  ['........kEk.kEk...', '.......kEOk.kEOk..', '.......kkkk.kkkk..'],
  ['.......kEk...kEk..', '......kEOk...kEOk.', '......kkkk....kkk.'],
  ['.........kEk.kEk..', '........kEOk.kEOk.', '........kkkk.kkkk.'],
];
const MAYA_GRANDE = MAYA_PIES.map(pies => [...MAYA_CUERPO, ...pies].map(r => r.padEnd(18, '.').slice(0, 18)));
const MAYA_OJOS = [[8, 11], [14, 11]], MAYA_FRASCO = [12, 18];   // brillo de los ojos y del frasco
// Tetera-lámpara de porcelana, jarrones de porcelana (2 formas) y pedazo de porcelana (Seba r2: más diseño)
const MAYA_TETERA = [
  '.......kk........',
  '......kyyk.......',
  '....kkOOOOkk.....',
  '...kqqqqqqqqk....',
  '.kkqFqHqqHqFqk.kk',
  'kqkqqFqqqqFqqqkqk',
  'kqkqqqFHHFqqqqqqk',
  '.kkqpqqqqqqqqqkk.',
  '...kkppppppppkk..',
  '.....kkOOOOkk....',
  '......kkkkkk.....',
];
// Seba r3: jarrones más altos y 10% más anchos; pedazo 20% más grande con detalles turquesa y verdes
const MAYA_JARRONES = [[
  '.....kkkkkkk......',
  '....kOyyyyyOk.....',
  '.....kqqqqqk......',
  '.....kqHHHqk......',
  '.....kqqqqqk......',
  '...kkqqqqqqqkk....',
  '..kqqqFqqqFqqqk...',
  '.kqqqFHFqFHFqqqk..',
  'kqqqqqFqqqFqqqqqk.',
  'kqqJqqqqqqqqqJqqk.',
  'kOOOOOOOOOOOOOOOk.',
  'kqqHqqHqqHqqHqqpk.',
  'kqHqHqHqHqHqHqHpk.',
  'kqqqqqqqqqqqqqqpk.',
  'kqqqFqqqJqqqFqqpk.',
  '.kqqqqqqqqqqqqpk..',
  '.kqqqqqqqqqqqqpk..',
  '..kqqFqqqqqFqpk...',
  '...kqqqqqqqqpk....',
  '....kkOOOOOkk.....',
  '.....kkkkkkk......',
], [
  '....kkkkkkkk......',
  '...kOyyyyyyOk.....',
  '....kqqqqqqk......',
  '....kqJJJJqk......',
  '...kkqqqqqqkk.....',
  '..kqqqqqqqqqqk....',
  '.kqqqJJJJJJqqqk...',
  'kqqJJuJqqJuJJqqk..',
  'kqJqqJJJJJJqqJqk..',
  'kqJqqqJuuJqqqJqk..',
  'kqqJJuJqqJuJJqqk..',
  'kqqqqJJJJJJqqqpk..',
  'kOOOOOOOOOOOOOOk..',
  'kqqFqFqFqFqFqFpk..',
  'kqqqqqqqqqqqqqpk..',
  '.kqqqqqqqqqqqpk...',
  '..kqqqqqqqqqpk....',
  '...kqqqqqqqpk.....',
  '....kkOOOOOk......',
  '.....kkkkkk.......',
]];
const MAYA_PEDAZO = [
  '..kkk...',
  '.kqqqk..',
  'kqHqJqk.',
  'kqqFquk.',
  'kJqqqqk.',
  '.kquqk..',
  '..kkk...',
];
function mayaGrande(frame) { return grandeDe('maya' + frame, 18, 25, MAYA_GRANDE[frame]); }

Object.assign(CAPAS, { cuerpoMaya: L(Object.fromEntries(MAYA_GRANDE[0].slice(5, 25).map((r, i) => [i, r.slice(0, 18)]))) });
Object.assign(APARIENCIA, { maya: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoMaya'], ['cuerpoMaya']], cabeza: [[], []] } });
Object.assign(FONDOS, { maya: ['F', 'J'] });
Object.assign(GLIFOS, {
  copiaMaya:    ['..kkkkk..', '.kJuuuJk.', 'kJuEuEuJk', 'kJuuuuuJk', 'kJuJuJuJk', '.kJ.J.Jk.', '..k.k.k..', '.........', '.........'],
  teteraMaya:   ['...kk....', '..kyyk...', '.kJJJJk.k', 'kJuJJJJkk', 'kJJJJJJk.', 'kJJJJJJk.', '.kJJJJk..', '..kkkk...', '.........'],
  jarronesMaya: ['..kk..kk.', '.kOOk.kOk', '.kJJk.kJk', 'kJuJJkJuk', 'kJJJJkJJk', 'kJJJJkJJk', '.kJJk.kJk', '..kk...k.', '.........'],
  reservaMaya:  ['.........', 'kkkkkkk..', 'kqJJJqkk.', 'kJuuuJk.k', 'kJuuuJkk.', 'kJJJJJk..', '.kJJJk...', 'kkkkkkk..', '.........'],
});

Object.assign(Renderer.prototype, {
  statusMarcaMaya(cx, cy, verde) {   // Maya (V17.9): fantasmita tachado sobre la cabeza — por ahora no le llega ningún fantasma de jarrón
    const g = this.g, T = this.time, x = cx + 12, y = cy - 42 + Math.round(Math.sin(T * 4));
    const c1 = verde ? PALETA.espectro2 : PALETA.carmesi2, c0 = verde ? PALETA.espectro1 : PALETA.carmesi1;
    g.fillStyle = PALETA.tinta; g.fillRect(x - 4, y - 5, 9, 11);
    g.fillStyle = c1; g.fillRect(x - 3, y - 4, 7, 7); g.fillRect(x - 2, y - 5, 5, 1);
    g.fillStyle = c0; g.fillRect(x - 3, y + 3, 2, 2); g.fillRect(x, y + 3, 1, 2); g.fillRect(x + 2, y + 3, 2, 2);
    g.fillStyle = PALETA.tinta; g.fillRect(x - 2, y - 2, 1, 2); g.fillRect(x + 1, y - 2, 1, 2);   // ojitos
    g.fillStyle = PALETA.pergamino2; for (let i = -4; i <= 4; i++) g.fillRect(x + i, y - i, 1, 1);   // tachado
  },
  dibujaMaya(p, cx, cy, izq, moviendo, sw, sube) {
    const g = this.g, T = this.time, fr = moviendo ? 1 + (Math.floor(T * 7) % 2) : 0;
    const W = 18, lx = cx - 9, ly = cy + 8 - 25 - sube, X = (x) => lx + (izq ? W - 1 - x : x);
    this.cuerpoT4(p, 'maya', () => mayaGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw);
    for (const [x, y] of MAYA_OJOS) if (Math.floor(T * 0.7 + x) % 5) { g.fillStyle = PALETA.pergamino2; g.fillRect(X(x), ly + 1 + y, 1, 1); }   // brillo de los ojos (parpadea)
    if (Math.floor(T * 3) % 2) { g.fillStyle = PALETA.espectro2; g.fillRect(X(MAYA_FRASCO[0]), ly + 1 + MAYA_FRASCO[1], 1, 1); }   // el frasco brilla
    // Pasiva (Seba r6: antes quedaba tapada por el nombre): tacita al costado de Maya que se llena de té con las cargas;
    // con 10 brilla y echa vapor; en recarga se ve vacía y gris
    const my = p.mya || 0, n = Math.min(10, my & 15), P = PASIVAS.reservaMaya, tx = cx + (izq ? -15 : 15), ty = cy - 10;
    const llena = n >= P.cargas, recarga = !!(my & 64);
    if (llena) { g.globalAlpha = 0.3 + 0.2 * Math.sin(T * 6); this.bolaPixel(tx, ty, 9, PALETA.espectro2); g.globalAlpha = 1; }
    g.fillStyle = PALETA.tinta; g.fillRect(tx - 5, ty - 5, 11, 10); g.fillRect(tx + 5, ty - 3, 3, 5);   // contorno y asa
    g.fillStyle = recarga ? PALETA.piedra2 : PALETA.pergamino2; g.fillRect(tx - 4, ty - 4, 9, 8); g.fillRect(tx + 6, ty - 2, 1, 3);
    g.fillStyle = PALETA.tinta; g.fillRect(tx - 3, ty - 3, 7, 6);
    const alto = Math.round(6 * n / P.cargas);
    if (alto > 0 && !recarga) { g.fillStyle = llena ? PALETA.espectro2 : PALETA.espectro1; g.fillRect(tx - 3, ty + 3 - alto, 7, alto); if (!llena) { g.fillStyle = PALETA.espectro2; g.fillRect(tx - 3, ty + 3 - alto, 7, 1); } }
    g.fillStyle = PALETA.marea1; if (!recarga) g.fillRect(tx - 4, ty + 1, 9, 1);   // dibujo azul de la taza
    if (llena) for (let i = 0; i < 3; i++) { const ph = (T * 1.3 + i / 3) % 1; g.globalAlpha = 1 - ph; g.fillStyle = PALETA.pergamino2; g.fillRect(tx - 2 + i * 2 + Math.round(Math.sin(T * 6 + i) * 1), ty - 6 - Math.round(ph * 8), 1, 2); }
    g.globalAlpha = 1;
    if (!llena && !recarga && n > 0) { const t = texto(String(n), PALETA.pergamino2); g.drawImage(t, tx - (t.width >> 1), ty + 6); }
  },
  tazaMaya(x, y, s, brilla) {   // tacita de té (pasiva y fantasmas)
    const g = this.g;
    g.fillStyle = PALETA.tinta; g.fillRect(x - 3 * s, y - 2 * s, 6 * s + 1, 4 * s + 1); g.fillRect(x + 3 * s, y - s, 2 * s, 2 * s);
    g.fillStyle = brilla ? PALETA.espectro2 : PALETA.espectro1; g.fillRect(x - 3 * s + 1, y - 2 * s + 1, 6 * s - 1, 4 * s - 1);
    g.fillStyle = PALETA.pergamino2; g.fillRect(x - 3 * s + 1, y - 2 * s + 1, 6 * s - 1, s);
  },
  // Básico: nube de vapor de té turquesa que deja una estela rizada
  vaporMaya(p, cx, cy) {
    const g = this.g, T = this.time, y = cy - 8, ca = Math.cos(p.a), sa = Math.sin(p.a);
    for (let i = 1; i <= 6; i++) { const x = Math.round(cx - ca * i * 4 + Math.sin(T * 16 + i) * 2), yy = Math.round(y - sa * i * 4 - i * 0.6); g.globalAlpha = 0.85 - i * 0.12; this.bolaPixel(x, yy, Math.max(1, 3 - (i >> 1)), i % 2 ? PALETA.espectro2 : PALETA.pergamino2); }
    g.globalAlpha = 0.35; this.bolaPixel(cx, y, 8, PALETA.espectro2); g.globalAlpha = 1;
    this.bolaPixel(cx, y, 5, PALETA.tinta); this.bolaPixel(cx, y, 4, PALETA.espectro1); this.bolaPixel(cx - 1, y - 1, 2, PALETA.espectro2);
    g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 2, y - 2, 1, 1);
  },
  // Zonas de Maya (capa sobre el suelo). Devuelve true si la dibujó.
  zonaMaya(z, cx, cy) {
    const g = this.g, T = this.time;
    if (z.kind === 'copiaMaya') {   // copia fantasmal: Maya traslúcida turquesa que flota; alza los brazos al lanzar vapor
      const izq = Math.cos(z.a) < 0, alza = z.w > 0 ? 2 : 0, flota = Math.round(Math.sin(T * 3 + z.id) * 1) - 2, fin = z.prog > 0.85 && Math.floor(T * 10) % 2;
      g.globalAlpha = 0.3; this.discDither(cx, cy + 6, 9, PALETA.espectro2, 2, Math.floor(T * 6)); g.globalAlpha = fin ? 0.3 : 0.62;
      g.drawImage(this.copiaMayaSpr()[izq ? 'izq' : 'der'], cx - 9, cy + 8 - 25 + flota - alza);
      g.globalAlpha = 1;
      for (let i = 0; i < 3; i++) { const ph = (T * 1.2 + i / 3) % 1; g.globalAlpha = 0.7 * (1 - ph); g.fillStyle = PALETA.espectro2; g.fillRect(cx - 6 + i * 6, Math.round(cy + 2 - ph * 14), 1, 2); }   // vapor que sube
      g.globalAlpha = 1; return true;
    }
    if (z.kind === 'teteraMaya') {   // tetera en parábola que gira, con aviso donde cae
      const k = z.prog, ox = this.gx(z.ox), oy = this.gy(z.oy), x = Math.round(ox + (cx - ox) * k), y = Math.round(oy + (cy - oy) * k - Math.sin(Math.PI * k) * 40) - 6, R = Math.round(z.r * ESC);
      g.globalAlpha = 0.25 + 0.45 * k; this.ring(cx, cy, R, PALETA.espectro2, 0.6, 1); this.discDither(cx, cy, R, PALETA.espectro1, 3, 0); g.globalAlpha = 1;
      g.globalAlpha = 0.4; this.bolaPixel(Math.round(ox + (cx - ox) * k), Math.round(oy + (cy - oy) * k) + 8, 4, PALETA.tinta); g.globalAlpha = 1;
      this.vientoMaya(x, y, Math.atan2((cy - oy), (cx - ox)), T, 2); this.teteraMayaDibujo(x, y, Math.floor(T * 6) % 4);
      return true;
    }
    if (z.kind === 'pedazoMaya') {   // pedazo de porcelana que gira, con rizos de aire (Seba r2)
      const y = cy - 6;
      this.vientoMaya(cx, y, z.a, T + z.id, 3);
      g.globalAlpha = 0.3; this.bolaPixel(cx, cy + 3, 3, PALETA.tinta); g.globalAlpha = 1;
      this.pedazoMayaDibujo(cx, y, Math.floor(T * 14 + z.id) % 4);
      return true;
    }
    if (z.kind === 'jarronMaya') {   // jarrón de cerámica turquesa con banda dorada; sube del suelo al aparecer y tiembla antes de irse
      const sube = Math.min(1, z.prog * HABILIDADES.jarronesMaya.dur / 0.35), alto = Math.round(16 * sube);   // la altura real la recorta el dibujo
      const fin = z.prog > 0.88, temb = fin ? (Math.floor(T * 20) % 2 ? 1 : -1) : 0;
      g.globalAlpha = 0.35; this.bolaPixel(cx, cy + 4, 10, PALETA.tinta); g.globalAlpha = 1;
      if (sube < 1) { g.globalAlpha = 0.6 * (1 - sube); this.ring(cx, cy + 2, 10, PALETA.espectro2, 0.6, 1); g.globalAlpha = 1; }
      this.jarronMayaDibujo(cx + temb, cy + 6, Math.round(z.w), 30 * sube);
      return true;
    }
    if (z.kind === 'fantasmaMaya') {   // fantasma: verde con una cruz si cura, morado con ojos si daña
      const cura = z.w > 0.5, c1 = cura ? PALETA.espectro2 : PALETA.carmesi2, c0 = cura ? PALETA.espectro1 : PALETA.carmesi1, y = cy - 12 + Math.round(Math.sin(T * 6 + z.id) * 2);
      const izq = Math.cos(z.a) < 0, ca = Math.cos(z.a), sa = Math.sin(z.a);
      for (let i = 1; i <= 5; i++) { g.globalAlpha = 0.55 - i * 0.1; this.bolaPixel(Math.round(cx - ca * i * 4), Math.round(y + 3 - sa * i * 4), Math.max(1, 4 - i), c1); }
      g.globalAlpha = 0.35; this.bolaPixel(cx, y, 10, c1); g.globalAlpha = 1;
      this.bolaPixel(cx, y, 6, PALETA.tinta); this.bolaPixel(cx, y, 5, c0); this.bolaPixel(cx, y - 1, 4, c1);
      g.fillStyle = PALETA.tinta; for (let i = -4; i <= 4; i += 2) g.fillRect(cx + i, y + 5 + ((i + Math.floor(T * 8)) & 1), 2, 2);   // borde ondulado
      g.fillStyle = c0; for (let i = -4; i <= 4; i += 2) g.fillRect(cx + i, y + 4, 2, 2);
      if (cura) { g.fillStyle = PALETA.tinta; g.fillRect(cx - 2, y - 12, 5, 5); g.fillStyle = PALETA.pergamino2; g.fillRect(cx - 1, y - 11, 3, 3); g.fillRect(cx, y - 12, 1, 5); g.fillRect(cx - 2, y - 10, 5, 1); g.fillStyle = PALETA.espectro2; g.fillRect(cx, y - 10, 1, 1); }   // cruz chica encima
      { /* Seba r4: los dos fantasmas tienen los mismos ojitos */ g.fillStyle = PALETA.tinta; g.fillRect(cx - 3 + (izq ? -1 : 1), y - 2, 2, 3); g.fillRect(cx + 1 + (izq ? -1 : 1), y - 2, 2, 3); g.fillStyle = PALETA.oro2; g.fillRect(cx - 3 + (izq ? -1 : 1), y - 2, 1, 1); g.fillRect(cx + 1 + (izq ? -1 : 1), y - 2, 1, 1); }
      return true;
    }
    return false;
  },
  copiaMayaSpr() {   // la copia: Maya en tonos de espectro (una sola vez)
    const M = { E: 'j', F: 'J', q: 'u', P: 'u', p: 'J', H: 'q', c: 'q', e: 'J', h: 'J', O: 'u', y: 'u', W: 'j', m: 'J', G: 'J', l: 'u', J: 'u', u: 'q', j: 'J' };
    const filas = MAYA_GRANDE[0].map(r => r.split('').map(ch => M[ch] || ch).join(''));
    return grandeDe('mayaCopia', 18, 25, filas);
  },
  teteraMayaDibujo(x, y, giro) {   // tetera-lámpara de porcelana (Seba r2): gira dándose vuelta y se balancea
    const g = this.g, spr = grandeDe('mayaTetera', 17, 11, MAYA_TETERA), izq = giro >= 2, sube = giro % 2;
    g.drawImage(spr[izq ? 'izq' : 'der'], x - 9, y - 6 - sube);
    if (Math.floor(this.time * 8) % 2) { g.fillStyle = PALETA.pergamino2; g.fillRect(x + (izq ? 2 : -3), y - 4 - sube, 1, 1); }   // brillo de la porcelana
  },
  jarronMayaDibujo(x, base, tipo, alto) {   // jarrón de porcelana (Seba r2: 25% más grande y con dibujo); sube desde el suelo
    const g = this.g, F = MAYA_JARRONES[tipo % 2], spr = grandeDe('mayaJarronB' + (tipo % 2), F[0].length, F.length, F).der, H = spr.height, h = Math.max(1, Math.min(H, Math.round(alto)));
    g.drawImage(spr, 0, 0, spr.width, h, x - (spr.width >> 1), base - h, spr.width, h);
  },
  pedazoMayaDibujo(x, y, k) {   // pedazo de porcelana que gira (4 posiciones)
    const g = this.g, spr = grandeDe('mayaPedazo2', 8, 7, MAYA_PEDAZO);
    g.save(); g.translate(x, y); g.scale(k & 1 ? -1 : 1, k & 2 ? -1 : 1); g.drawImage(spr.der, -4, -4); g.restore();
  },
  vientoMaya(x, y, a, t, n = 2) {   // rizos de aire detrás de lo que vuela
    const g = this.g, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
    for (let i = 0; i < n; i++) {
      const lado = i % 2 ? 1 : -1, d = 7 + i * 4 + ((t * 30 + i * 5) % 6);
      for (let j = 0; j < 4; j++) { const u = d + j * 2, ond = Math.sin(t * 20 + j + i) * 2 * lado; g.globalAlpha = 0.6 - j * 0.12; g.fillStyle = j < 2 ? PALETA.pergamino2 : PALETA.piedra3; g.fillRect(Math.round(x - ca * u + px * (ond + lado * 3)), Math.round(y - sa * u + py * (ond + lado * 3)), 1, 1); }
    }
    g.globalAlpha = 1;
  },
  // Efectos de Maya. Devuelve true si lo dibujó.
  fxMaya(f, t, cx, cy) {
    const g = this.g;
    switch (f.k) {
      case 'curaCopiaMaya': {   // chorro de vapor de la copia al aliado y una cruz que sube
        const x2 = this.gx(f.x2), y2 = this.gy(f.y2) - 8, x1 = cx, y1 = cy - 12, k = Math.min(1, t * 2.5);
        for (let i = 0; i < 6; i++) { const u = Math.max(0, k - i * 0.06), x = Math.round(x1 + (x2 - x1) * u), y = Math.round(y1 + (y2 - y1) * u - Math.sin(Math.PI * u) * 8); g.globalAlpha = (1 - t) * (1 - i * 0.14); this.bolaPixel(x, y, i ? 2 : 3, i % 2 ? PALETA.pergamino2 : PALETA.espectro2); }
        if (k >= 1) { g.globalAlpha = 1 - t; g.fillStyle = PALETA.espectro2; const y = y2 - 10 - Math.round(t * 10); g.fillRect(x2 - 1, y - 3, 3, 7); g.fillRect(x2 - 3, y - 1, 7, 3); }
        g.globalAlpha = 1; return true;
      }
      case 'copiaMayaSale': case 'jarronesMayaSuben': { g.globalAlpha = 1 - t; this.ring(cx, cy, Math.round(10 + t * 22), PALETA.espectro2, 0.9, 2); g.globalAlpha = 1; return true; }
      case 'lanzaTeteraMaya': return true;
      case 'jarronMayaSale': { g.globalAlpha = (1 - t) * 0.8; this.discDither(cx, cy + 4, Math.round(6 + t * 10), PALETA.piedra3, 2, Math.floor(t * 10)); this.ring(cx, cy + 4, Math.round(6 + t * 12), PALETA.espectro2, 0.6, 1); g.globalAlpha = 1; return true; }   // polvo al salir cada jarrón
      case 'rompeTeteraMaya': {   // la tetera estalla: anillo, té que salpica y pedazos
        const R = Math.round(f.r * ESC * (0.4 + t * 0.6));
        g.globalAlpha = 1 - t; this.ring(cx, cy, R, PALETA.espectro2, 1, 2); this.discDither(cx, cy, R, PALETA.espectro1, 2, Math.floor(t * 10));
        for (let i = 0; i < 10; i++) { const b = i * TAU / 10 + 0.3, d = R * (0.4 + 0.6 * t), y = cy - 4 + Math.round(Math.sin(b) * d * 0.7) - Math.round(Math.sin(Math.PI * t) * 10); g.fillStyle = i % 3 ? PALETA.pergamino2 : PALETA.marea1; g.fillRect(Math.round(cx + Math.cos(b) * d), y, 2, 2); }
        for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + t * 2, d = 6 + t * R * 1.2; g.globalAlpha = (1 - t) * 0.8; g.fillStyle = PALETA.pergamino2; for (let j = 0; j < 3; j++) g.fillRect(Math.round(cx + Math.cos(b + j * 0.18) * d), Math.round(cy - 6 + Math.sin(b + j * 0.18) * d * 0.6), 1, 1); }
        g.globalAlpha = 1; return true;
      }
      case 'pedazoMayaPega': { g.globalAlpha = 1 - t; for (let i = 0; i < 4; i++) { const b = i * TAU / 4 + t * 3; this.estrellaChica ? this.estrellaChica(cx + Math.round(Math.cos(b) * 8), cy - 22 + Math.round(Math.sin(b) * 3), PALETA.oro2) : (g.fillStyle = PALETA.oro2, g.fillRect(cx + Math.round(Math.cos(b) * 8), cy - 22 + Math.round(Math.sin(b) * 3), 2, 2)); } g.globalAlpha = 1; return true; }
      case 'rompeJarronMaya': {   // Seba r3: más animación — destello, polvo, porcelana que salta y cae, y los dos fantasmas que salen
        const tt = Math.min(1, t * 1.2);
        if (t < 0.15) { g.globalAlpha = 1 - t / 0.15; this.bolaPixel(cx, cy - 10, 14, PALETA.pergamino2); }   // destello
        g.globalAlpha = (1 - t) * 0.6; this.discDither(cx, cy + 2, Math.round(8 + tt * 18), PALETA.piedra3, 2, Math.floor(t * 12));   // polvo
        g.globalAlpha = 1 - t; this.ring(cx, cy - 4, Math.round(6 + tt * 22), PALETA.pergamino2, 0.8, 1);
        for (let i = 0; i < 12; i++) {   // porcelana que salta en arco y cae
          const b = i * TAU / 12 + (i % 2) * 0.2, v = 14 + (i % 4) * 6, x = Math.round(cx + Math.cos(b) * v * tt), y = Math.round(cy - 10 + Math.sin(b) * v * 0.5 * tt - Math.sin(Math.PI * tt) * (12 + (i % 3) * 5) + tt * tt * 10);
          g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 4, 4); g.fillStyle = i % 4 === 0 ? PALETA.marea1 : i % 4 === 1 ? PALETA.espectro1 : i % 4 === 2 ? PALETA.oro1 : PALETA.pergamino2; g.fillRect(x, y, 2, 2);
        }
        for (const [c, dx] of [[PALETA.espectro2, -6], [PALETA.carmesi2, 6]]) { const y = cy - 10 - Math.round(tt * 16); g.globalAlpha = (1 - t) * 0.8; this.bolaPixel(cx + dx, y, 4, c); g.globalAlpha = (1 - t) * 0.5; this.bolaPixel(cx + dx, y + 5, 2, c); }   // salen los dos fantasmas
        g.globalAlpha = 1; return true;
      }
      case 'fantasmaMayaCura': { g.globalAlpha = 1 - t; this.ring(cx, cy - 6, Math.round(6 + t * 16), PALETA.espectro2, 0.9, 2); g.fillStyle = PALETA.espectro2; const y = cy - 22 - Math.round(t * 12); g.fillRect(cx - 1, y - 4, 3, 9); g.fillRect(cx - 4, y - 1, 9, 3); g.globalAlpha = 1; return true; }
      case 'fantasmaMayaPega': { g.globalAlpha = 1 - t; this.ring(cx, cy - 6, Math.round(6 + t * 16), PALETA.carmesi2, 0.9, 2); this.discDither(cx, cy - 6, 10, PALETA.carmesi1, 2, Math.floor(t * 10)); g.globalAlpha = 1; return true; }
      case 'salvaMaya': {   // la reserva de té la salva: tetera grande que se vacía sobre ella
        g.globalAlpha = 1 - t; this.ring(cx, cy - 8, Math.round(10 + t * 30), PALETA.espectro2, 1, 3);
        this.discDither(cx, cy - 8, Math.round(14 + t * 10), PALETA.espectro2, 2, Math.floor(t * 12));
        this.teteraMayaDibujo(cx, cy - 40 + Math.round(t * 6), 0);
        for (let i = 0; i < 5; i++) { g.fillStyle = PALETA.espectro2; g.fillRect(cx - 4 + i * 2, cy - 32 + Math.round(((t * 3 + i * 0.2) % 1) * 22), 1, 3); }
        g.globalAlpha = 1; return true;
      }
      case 'reservaMayaLista': { g.globalAlpha = 1 - t; this.ring(cx, cy - 30, Math.round(4 + t * 10), PALETA.espectro2, 1, 1); g.globalAlpha = 1; return true; }
    }
    return false;
  },
});
