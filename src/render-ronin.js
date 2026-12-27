// =====================================================================
//  LOLA — RONIN: sprites y dibujos (Seba 06-12, r2). Recuperado del demo
//  de diseño (10-12). Todo con nombre «Ronin».
// =====================================================================

// Seba (06-12): Ronin, el soldado infernal (Renegados) — armadura infernal negra con hombrera de púas, capa y bufanda carmesí rasgadas, pelo negro revuelto, sin casco. 24×30 (r2); la espada y el brazo de adelante se dibujan aparte. Al caminar solo se mueven los pies
const RONIN_GRANDE = [   // Seba r2 (06-12): más detalle infernal — gola de acero (sin bufanda), hombrera grande con púas encendidas, peto con grieta de lava, hebilla de calavera, rodilleras y grebas con vetas de fuego, capa rasgada con brasas. El brazo de adelante se dibuja aparte (anima el golpe)
  [
    '..........k..k.k........',
    '.......k.knkknnkk.......',
    '......kkknnnnnnnnk......',
    '.....knnnnnnnnnnnnk.....',
    '....knn1nnnnnn1nnnnk....',
    '.....knnnnnnnnnnnnnk....',
    '....knnnnnnnnnnkPPnk....',
    '.....knnnnnnnkPPekPk....',
    '......knnnnnkPPPPPpk....',
    '.......knnnkkkPPPpk.....',
    '.......k21k1kkpkk.kk....',
    '......kR212n112kkkek....',
    '.....kRk1nn3nn1kk3ekk...',
    '....kRRk2n1fn12k34433k..',
    '....kRk121nefn1k234432k.',
    '...kRRk212nfe21kk23332k.',
    '...kRrk2121ef12k.kkkkk..',
    '..kRrRk1n2n1n2n1k.......',
    '..kRrRkk2e1n1e2kk.......',
    '..kRrrk2kk34k3kk2k......',
    '.kRRrRk1kn1ee1nk1k......',
    '.kRrRrkkk21kk12kkk......',
    '.kRrrRk.k3n1k1n3k.......',
    'kRrRrRk.k1fnk1fnk.......',
    'kRrkrRk.kn2nkn2nk.......',
    '.kRfkRfk.k21k12k........',
    '.kk..kk..k1nkn1k........',
    '........k21nkk21nk......',
    '.......k1nnnnkk1nnnk....',
    '.......kkkkkkkkkkkkk....',
  ],
  [
    '..........k..k.k........',
    '.......k.knkknnkk.......',
    '......kkknnnnnnnnk......',
    '.....knnnnnnnnnnnnk.....',
    '....knn1nnnnnn1nnnnk....',
    '.....knnnnnnnnnnnnnk....',
    '....knnnnnnnnnnkPPnk....',
    '.....knnnnnnnkPPekPk....',
    '......knnnnnkPPPPPpk....',
    '.......knnnkkkPPPpk.....',
    '.......k21k1kkpkk.kk....',
    '......kR212n112kkkek....',
    '.....kRk1nn3nn1kk3ekk...',
    '....kRRk2n1fn12k34433k..',
    '....kRk121nefn1k234432k.',
    '...kRRk212nfe21kk23332k.',
    '...kRrk2121ef12k.kkkkk..',
    '..kRrRk1n2n1n2n1k.......',
    '..kRrRkk2e1n1e2kk.......',
    '..kRrrk2kk34k3kk2k......',
    '.kRRrRk1kn1ee1nk1k......',
    '.kRrRrkkk21kk12kkk......',
    '.kRrrRk.k3n1k1n3k.......',
    'kRrRrRk.k1fnk1fnk.......',
    'kRrkrRk.kn2nkn2nk.......',
    '.kRfkRfk.k21k12k........',
    '.kk..kk..k1nkn1k........',
    '........k21nk.k21nk.....',
    '.......k1nnnnk.k1nnnk...',
    '.......kkkkkk..kkkkkk...',
  ],
  [
    '..........k..k.k........',
    '.......k.knkknnkk.......',
    '......kkknnnnnnnnk......',
    '.....knnnnnnnnnnnnk.....',
    '....knn1nnnnnn1nnnnk....',
    '.....knnnnnnnnnnnnnk....',
    '....knnnnnnnnnnkPPnk....',
    '.....knnnnnnnkPPekPk....',
    '......knnnnnkPPPPPpk....',
    '.......knnnkkkPPPpk.....',
    '.......k21k1kkpkk.kk....',
    '......kR212n112kkkek....',
    '.....kRk1nn3nn1kk3ekk...',
    '....kRRk2n1fn12k34433k..',
    '....kRk121nefn1k234432k.',
    '...kRRk212nfe21kk23332k.',
    '...kRrk2121ef12k.kkkkk..',
    '..kRrRk1n2n1n2n1k.......',
    '..kRrRkk2e1n1e2kk.......',
    '..kRrrk2kk34k3kk2k......',
    '.kRRrRk1kn1ee1nk1k......',
    '.kRrRrkkk21kk12kkk......',
    '.kRrrRk.k3n1k1n3k.......',
    'kRrRrRk.k1fnk1fnk.......',
    'kRrkrRk.kn2nkn2nk.......',
    '.kRfkRfk.k21k12k........',
    '.kk..kk..k1nkn1k........',
    '.......k21nk..k21nk.....',
    '......k1nnnnk.k1nnnk....',
    '......kkkkkk..kkkkkk....',
  ],
];
const RONIN_HOMBRO = [18, 16], RONIN_OJO = [16, 7], RONIN_LAVA = [[18,11],[18,12],[11,13],[11,14],[12,14],[11,15],[12,15],[11,16],[12,16],[9,18],[13,18],[11,20],[12,20],[10,23],[14,23]];
function roninGrande(frame) { return grandeDe('rn2' + frame, 24, 30, RONIN_GRANDE[frame]); }
function roninSilueta(frame) { return grandeDe('rnS2' + frame, 24, 30, RONIN_GRANDE[frame].map(r => r.replace(/[^.]/g, 'e'))); }   // Ronin: silueta roja (furia y arena)

Object.assign(CAPAS, { cuerpoRonin: L(Object.fromEntries(RONIN_GRANDE[0].slice(2, 28).map((r, i) => [i, r.slice(0, 23)]))) });
Object.assign(APARIENCIA, { ronin: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoRonin'], ['cuerpoRonin']], cabeza: [[], []] } });
Object.assign(FONDOS, { ronin: ['n', 'R'] });
Object.assign(GLIFOS, {
  puasRonin:       ['.........', '.........', '......k..', '..k..kek.', '.kek.kek.', '.kek.kek.', 'keeekeeek', 'kRRRkRRRk', 'kkkkkkkkk'],
  latigoRonin:     ['kk.......', 'kRk......', '.kRk.kk..', '..kRkeRk.', '...kRk.ek', '......kek', '.....kek.', '....kek..', '...kk....'],
  arenaRonin:      ['..kkkkk..', '.kRrrrRk.', 'kRr.e.rRk', 'kr.kek.rk', 'kre.k.erk', 'kr.kek.rk', 'kRr.e.rRk', '.kRrrrRk.', '..kkkkk..'],
  furiaRonin:      ['....k....', '...kek...', '..keRek..', '.keRRRek.', '.kRRrRRk.', 'kRRrkrRRk', 'kRrk.krRk', '.kRk.kRk.', '..kk.kk..'],
});

class RoninRender {   // métodos de Ronin (se copian a Renderer.prototype)
  // Seba (10-12): todo lo de Ronin se guarda como imagen y se pega de una vez (no píxel por píxel en cada cuadro), para que no se trabe el juego.
  // fn dibuja con los ayudantes de siempre (this.g apunta al lienzo de la imagen) en coordenadas locales (0,0 = esquina de la imagen).
  ringRonin(cx, cy, r, col, dens = 1, gros = 1) {   // anillo que crece (efectos): radio de a 2 px y guardado como imagen desde la primera vez
    r = Math.max(1, Math.round(r / 2) * 2); const m = r + gros + 1, lado = m * 2 + 1;
    const img = this.forma(`ron|ring|${r}|${col}|${dens}|${gros}`, lado, lado, (cg) => { const g0 = this.g; this.g = cg; try { this.ring(m, m, r, col, dens, gros); } finally { this.g = g0; } });
    this.g.drawImage(img, Math.round(cx) - m, Math.round(cy) - m);
  }
  formaRonin(key, w, h, x, y, fn) {
    this.formaEn('ron|' + key, w, h, (cg) => { const g0 = this.g; this.g = cg; try { fn(); } finally { this.g = g0; } }, Math.round(x), Math.round(y));
  }
  // ---- Ronin (Seba 06-12): dibujos propios, con nombre «Ronin», para no mezclarse con otros héroes
  filtraCapaRonin(view, myId) {   // Ronin: cada jugador está en el mapa (capa 0) o en una arena demoníaca (capa = id de la arena)
    const capas = new Map(); for (const p of view.players) if (p.ronCp) capas.set(p.id, p.ronCp);
    const yo = view.players.find(p => p.id === myId), L = (yo && yo.ronCp) || 0;
    this.capaRoninVista = L; this.capasRoninVista = capas;
    this.arenaRoninVista = L ? view.zones.find(z => z.kind === 'arenaRonin' && z.id === L) || null : null;
    if (!capas.size && !L) return view;
    const de = (id) => capas.get(id) || 0;
    return Object.assign({}, view, {
      players: view.players.filter(p => (p.ronCp || 0) === L),
      units: L ? [] : view.units,
      projs: view.projs.filter(q => de(q.owner) === L),
      zones: view.zones.filter(z => z.kind === 'arenaRonin' || de(z.owner) === L),
    });
  }
  ocultaEvRonin(ev) {
    if (ev.k === 'arenaRoninSeVa' || ev.k === 'arenaRoninCierra' || ev.k === 'anuncio') return false;   // se van y vuelven a la vista de todos
    const L = this.capaRoninVista || 0, C = this.capasRoninVista;
    if (ev.k === 'arenaRoninAbre' && !L) return true;   // desde el mapa no se ve la arena
    if (L) { const z = this.arenaRoninVista; return !!(z && Number.isFinite(ev.x) && Number.isFinite(ev.y) && Math.hypot(ev.x - z.x, ev.y - z.y) > z.r + 30); }
    if (!C || !C.size) return false;
    return [ev.id, ev.s, ev.t].some(id => id !== undefined && id !== null && C.has(id));
  }
  dibujaArenaRonin(zonas) {   // la arena demoníaca: piso de piedra negra con grietas de lava, anillo de runas y púas en el borde
    const g = this.g, T = this.time;
    for (const z of zonas) {
      if (z.kind !== 'arenaRonin') continue;
      const cx = this.gx(z.x), cy = this.gy(z.y);
      if (this.capaRoninVista !== z.id) {   // desde el mapa: solo la grieta por donde se fueron
        if (this.capaRoninVista) continue;
        const lat = 0.5 + 0.5 * Math.sin(T * 5);
        g.globalAlpha = 0.5; this.bolaPixel(cx, cy, 6, PALETA.tinta); g.globalAlpha = 0.5 + 0.4 * lat; this.ring(cx, cy, 6, PALETA.carmesi1, 0.8, 1);
        for (let i = 0; i < 3; i++) { const b = T * 3 + i * TAU / 3; g.fillStyle = PALETA.carmesi2; g.fillRect(Math.round(cx + Math.cos(b) * 3), Math.round(cy + Math.sin(b) * 3), 1, 1); }
        g.globalAlpha = 1; continue;
      }
      const R = Math.round(z.r * ESC), lat = 0.5 + 0.5 * Math.sin(T * 3), M = R + 9, lado = M * 2 + 1;
      this.formaRonin(`arena|${R}`, lado, lado, cx - M, cy - M, () => {   // piso, grietas, anillos y púas del borde: una sola imagen
        const g = this.g, cx = M, cy = M;
        this.bolaPixel(cx, cy, R + 2, PALETA.tinta); this.bolaPixel(cx, cy, R, PALETA.noche);
        this.discDither(cx, cy, R - 1, PALETA.piedra0, 3, 0); this.discDither(cx, cy, R - 1, PALETA.carmesi0, 5, 1);
        for (let i = 0; i < 9; i++) { const b = i * TAU / 9 + 0.3, r0 = R * 0.18, r1 = R * (0.62 + ((i * 37) % 10) / 40); this.linea(Math.round(cx + Math.cos(b) * r0), Math.round(cy + Math.sin(b) * r0), Math.round(cx + Math.cos(b) * r1), Math.round(cy + Math.sin(b) * r1), PALETA.carmesi0, 3, i, 2); }
        this.ring(cx, cy, Math.round(R * 0.18), PALETA.carmesi1, 1, 1);
        this.ring(cx, cy, R - 7, PALETA.carmesi0, 1, 1); this.ring(cx, cy, R - 1, PALETA.carmesi1, 1, 2);
        for (let i = 0; i < 20; i++) {   // púas del borde
          const b = i * TAU / 20, x = Math.round(cx + Math.cos(b) * (R + 1)), y = Math.round(cy + Math.sin(b) * (R + 1)), h = i % 2 ? 4 : 6;
          for (let k = 0; k < h; k++) { const w = Math.max(0, Math.round((h - k) / 3)); g.fillStyle = PALETA.tinta; g.fillRect(x - w - 1, y - k, w * 2 + 3, 1); g.fillStyle = k > h - 3 ? PALETA.carmesi2 : PALETA.piedra1; g.fillRect(x - w, y - k, w * 2 + 1, 1); }
        }
      });
      g.globalAlpha = 0.55 + 0.45 * lat;
      this.formaRonin(`arenaLava|${R}`, lado, lado, cx - M, cy - M, () => {   // la lava de las grietas (late con la opacidad)
        const cx = M, cy = M;
        for (let i = 0; i < 9; i++) { const b = i * TAU / 9 + 0.3, r0 = R * 0.18, r1 = R * (0.62 + ((i * 37) % 10) / 40); this.linea(Math.round(cx + Math.cos(b) * r0), Math.round(cy + Math.sin(b) * r0), Math.round(cx + Math.cos(b) * r1), Math.round(cy + Math.sin(b) * r1), i % 3 ? PALETA.carmesi1 : PALETA.antorcha, 3, i, 1); }
      });
      g.globalAlpha = 0.5 + 0.5 * lat; this.bolaPixel(cx, cy, 3, PALETA.carmesi2); g.globalAlpha = 1;   // sello del centro
      for (let i = 0; i < 16; i++) {   // runas que giran lento entre los anillos
        const b = i * TAU / 16 + T * 0.2, x = Math.round(cx + Math.cos(b) * (R - 4)), y = Math.round(cy + Math.sin(b) * (R - 4));
        g.fillStyle = i % 2 ? PALETA.carmesi2 : PALETA.magenta1; g.fillRect(x, y - 1, 1, 3); if (i % 2) g.fillRect(x - 1, y, 3, 1);
      }
      for (let i = 0; i < 14; i++) { const ph = (T * 0.6 + i / 14) % 1, b = i * 2.4, d = R * (0.2 + 0.75 * ((i * 53) % 10) / 10); g.globalAlpha = (1 - ph) * 0.8; g.fillStyle = i % 3 ? PALETA.carmesi2 : PALETA.antorcha; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d - ph * 14), 1, 2); }   // brasas que suben
      g.globalAlpha = 1;
    }
  }
  latigoRoninDibujo(z) {   // Látigo infernal: cadena negra con púas carmesí que ondea y punta en llamas
    const g = this.g, T = this.time, a = z.a || 0, x0 = this.gx(z.ox) + Math.round(Math.cos(a) * 8), y0 = this.gy(z.oy) - 12 + Math.round(Math.sin(a) * 6), x1 = this.gx(z.x), y1 = this.gy(z.y) - 10;
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / 3)), nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1), pts = [];
    for (let i = 0; i <= n; i++) { const q = i / n, o = Math.sin(q * Math.PI * 2.5 - T * 30) * 3 * Math.sin(q * Math.PI); pts.push([Math.round(x0 + (x1 - x0) * q + nx * o), Math.round(y0 + (y1 - y0) * q + ny * o)]); }
    for (let i = 1; i < pts.length; i++) this.linea(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], PALETA.tinta, 0, 0, 3);
    for (let i = 1; i < pts.length; i++) { this.linea(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], i % 2 ? PALETA.carmesi0 : PALETA.carmesi1, 0, 0, 1); if (i % 3 === 0) { g.fillStyle = PALETA.carmesi2; g.fillRect(pts[i][0] + Math.round(nx * 2), pts[i][1] + Math.round(ny * 2), 1, 1); } }
    const f = Math.floor(T * 20) % 2; g.fillStyle = PALETA.tinta; g.fillRect(x1 - 2, y1 - 2, 5, 5); g.fillStyle = f ? PALETA.antorcha : PALETA.carmesi2; g.fillRect(x1 - 1, y1 - 1, 3, 3); g.fillStyle = PALETA.pergamino2; g.fillRect(x1, y1, 1, 1);   // punta en llamas
  }
  rayosRonin(x0, y0, a, k) {   // ulti: rayos demoníacos que salen de la mano en un cono (más fuertes mientras alguien aguanta dentro)
    const g = this.g, T = this.time, H = HABILIDADES.arenaRonin, L = Math.round(H.largo * ESC), cono = (H.arco / 2) * Math.PI / 180, sd = Math.floor(T * 14);
    g.globalAlpha = 0.5; for (const s of [-1, 1]) this.linea(x0, y0, Math.round(x0 + Math.cos(a + s * cono) * L), Math.round(y0 + Math.sin(a + s * cono) * L), PALETA.carmesi0, 0, 0, 1); g.globalAlpha = 1;   // bordes del cono
    for (let i = 0; i < 5; i++) {
      const b = a + (i - 2) / 2 * cono * 0.85 + Math.sin(T * 9 + i * 2) * 0.05, x1 = Math.round(x0 + Math.cos(b) * L), y1 = Math.round(y0 + Math.sin(b) * L);
      g.globalAlpha = 0.45 + 0.55 * Math.min(1, k + 0.2); this.linea(x0, y0, x1, y1, PALETA.tinta, 4, sd + i, 3); this.linea(x0, y0, x1, y1, i % 2 ? PALETA.magenta1 : PALETA.carmesi2, 4, sd + i, 1);
      g.fillStyle = PALETA.magenta2; g.fillRect(x1 - 1, y1 - 1, 2, 2);
    }
    g.globalAlpha = 0.5 + 0.4 * Math.sin(T * 20); this.bolaPixel(x0, y0, 3 + Math.round(k * 2), PALETA.carmesi2); g.globalAlpha = 1;
  }
  oscuridadArenaRonin(z) {   // dentro de la arena: fuera del círculo no se ve nada; el borde muestra cuánto queda (se consume en sentido horario)
    const g = this.g, cx = this.gx(z.x), cy = this.gy(z.y), R = Math.round(z.r * ESC) + 2, queda = Math.max(0, 1 - (z.prog || 0));
    g.save(); g.beginPath(); g.rect(0, 0, this.W, this.H); g.arc(cx, cy, R, 0, TAU, true); g.fillStyle = PALETA.tinta; g.fill('evenodd'); g.restore();
    this.ring(cx, cy, R, PALETA.carmesi0, 1, 2);
    const lat = queda < 0.2 && Math.floor(this.time * 8) % 2 ? 1 : 0, M = R + 3, lado = M * 2 + 1;
    if (queda <= 0) return;
    // tiempo que queda: el anillo completo es una imagen; se muestra solo la parte que queda (recorte en abanico)
    g.save(); g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, M + 2, -Math.PI / 2, -Math.PI / 2 + queda * TAU); g.closePath(); g.clip();
    this.formaRonin(`tiempo|${R}|${lat}`, lado, lado, cx - M, cy - M, () => {
      const g = this.g, pasos = Math.ceil(TAU * R * 1.2);
      for (let i = 0; i < pasos; i++) { const a = -Math.PI / 2 + (i / pasos) * TAU; g.fillStyle = lat ? PALETA.pergamino2 : i % 6 < 3 ? PALETA.antorcha : PALETA.carmesi2; g.fillRect(Math.round(M + Math.cos(a) * R) - 1, Math.round(M + Math.sin(a) * R) - 1, 2, 2); }
    });
    g.restore();
  }
  puasRoninDibujo(z) {   // Púas del infierno (Seba r2): cada púa sale más grande que la anterior, con el piso agrietado y núcleo de lava
    const g = this.g, T = this.time, H = HABILIDADES.puasRonin, total = H.gesto + H.cada * (H.puas - 1) + 0.55, el = (z.prog || 0) * total, a = z.a || 0;
    for (let i = 0; i < (z.w || 0); i++) {
      const age = el - (H.gesto + i * H.cada); if (age < 0) continue;
      const esc = 1 + 0.3 * i, sube = Math.min(1, age / 0.07), salto = age < 0.12 ? 1 + 0.25 * Math.sin(age / 0.12 * Math.PI) : 1, baja = el > total - 0.2 ? Math.max(0, (total - el) / 0.2) : 1, k = sube * baja * salto;
      const d = H.paso * (i + 1), cx = this.gx(z.x + Math.cos(a) * d), cy = this.gy(z.y + Math.sin(a) * d), R = Math.round(H.radio * (1 + H.crece * i) * ESC);
      g.globalAlpha = 0.6 * baja; this.discDither(cx, cy, R, PALETA.carmesi0, 2, i); g.globalAlpha = 0.35 * baja; this.ring(cx, cy, R, PALETA.carmesi2, 0.6, 1); g.globalAlpha = 1;
      g.globalAlpha = baja; this.formaRonin(`grietas|${i}|${R}`, R * 2 + 5, R * 2 + 5, cx - R - 2, cy - R - 2, () => { for (let j = 0; j < 6; j++) { const b = j * TAU / 6 + i, c = R + 2; this.linea(c, c, Math.round(c + Math.cos(b) * R), Math.round(c + Math.sin(b) * R), j % 2 ? PALETA.carmesi1 : PALETA.antorcha, 2, i * 7 + j, 1); } }); g.globalAlpha = 1;   // grietas con lava
      const vf = Math.floor(T * 12) % 4;
      for (const [ox, hh] of [[-7, 0.55], [7, 0.65], [-3, 0.8], [0, 1]]) {   // cuatro púas: cada una es una imagen (su altura completa); al salir se ve solo la punta que asoma del piso
        const H0 = Math.round(16 * esc * hh), bw = 3 * esc * (hh > 0.9 ? 1 : 0.75), cw = Math.ceil(bw) + 1, W = cw * 2 + 2, h = Math.round(H0 * k); if (h < 1 || H0 < 1) continue;
        const x0 = cx + Math.round(ox * esc);
        const img = this.forma(`ron|pua|${H0}|${bw}|${vf}`, W, H0, (cg) => {
          for (let y = 0; y < H0; y++) {
            const w = Math.max(0, Math.round((H0 - y) / H0 * bw)), yy = H0 - 1 - y;
            cg.fillStyle = PALETA.tinta; cg.fillRect(cw - w - 1, yy, w * 2 + 3, 1);
            cg.fillStyle = y > H0 - 3 ? PALETA.carmesi2 : PALETA.piedra1; cg.fillRect(cw - w, yy, w * 2 + 1, 1);
            if (w > 0 && y < H0 - 3) { cg.fillStyle = PALETA.noche; cg.fillRect(cw + w, yy, 1, 1); cg.fillStyle = PALETA.piedra2; cg.fillRect(cw - w, yy, 1, 1); cg.fillStyle = (y + vf) % 4 === 0 ? PALETA.oro2 : y % 2 ? PALETA.antorcha : PALETA.carmesi1; cg.fillRect(cw, yy, 1, 1); }   // luz, sombra y vena de lava que sube
          } });
        const vis = Math.min(h, H0), extra = Math.max(0, h - H0);
        g.drawImage(img, 0, 0, W, vis, x0 - cw, cy + 3 - vis - extra, W, vis);
      }
      for (let j = 0; j < 4; j++) { const ph = (T * 2 + j / 4 + i * 0.3) % 1; g.globalAlpha = (1 - ph) * baja; g.fillStyle = j % 2 ? PALETA.antorcha : PALETA.carmesi2; g.fillRect(cx - 6 + j * 4, cy - Math.round(16 * esc * k) - Math.round(ph * 10), 1, 2); } g.globalAlpha = 1;   // brasas
    }
  }
  espadaRonin(hx, hy, a, L, fuego) {   // Ronin: la espada se guarda como imagen por ángulo (48) y por paso de la lava (6); encima solo van el brillo del pomo y de la gema y las llamas
    const g = this.g, T = this.time, N = 48, ai = ((Math.round(a / TAU * N) % N) + N) % N, aq = ai * TAU / N, fase = Math.floor(T * 18) % 6, M = L + 10;
    this.formaRonin(`esp|${ai}|${fase}|${L}`, M * 2 + 1, M * 2 + 1, hx - M, hy - M, () => this.espadaRoninFija(M, M, aq, L, fase));
    const ca = Math.cos(aq), sa = Math.sin(aq), nx = -sa, ny = ca, P = (d, s2) => [Math.round(hx + ca * d + nx * s2), Math.round(hy + sa * d + ny * s2)];
    { const [x, y] = P(-6, 0); g.fillStyle = Math.floor(T * 6) % 2 ? PALETA.carmesi2 : PALETA.antorcha; g.fillRect(x, y, 1, 1); }   // pomo
    { const [x, y] = P(1, 0); g.fillStyle = Math.floor(T * 5) % 2 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(x, y, 1, 1); }   // gema encendida
    const n = fuego ? 6 : 3;
    for (let i = 0; i < n; i++) { const ph = (T * 3 + i / n) % 1, d = Math.round(L * (0.45 + 0.5 * ((i * 37) % 10) / 10)), [x, y] = P(d, -6); g.globalAlpha = 1 - ph; g.fillStyle = ph < 0.3 ? PALETA.oro2 : ph < 0.6 ? PALETA.antorcha : PALETA.carmesi2; g.fillRect(x, y - Math.round(ph * (fuego ? 7 : 4)), 1, fuego ? 2 : 1); }   // llamas del filo
    g.globalAlpha = 1;
  }
  espadaRoninFija(hx, hy, a, L, fase) {   // dibujo de la espada para la imagen (se hace una sola vez por ángulo y paso de lava)   // Ronin (Seba r2): espada infernal — pomo con gema, guarda con cuernos, hoja aserrada con canal de lava que fluye y llamas en el filo
    const g = this.g, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
    const P = (d, s2) => [Math.round(hx + ca * d + nx * s2), Math.round(hy + sa * d + ny * s2)];
    const px = (d, s2, col) => { const [x, y] = P(d, s2); g.fillStyle = col; g.fillRect(x, y, 1, 1); };
    { const [x, y] = P(-6, 0); g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 3, 3); g.fillStyle = PALETA.carmesi2; g.fillRect(x, y, 1, 1); }   // pomo
    { const [x0, y0] = P(-5, 0), [x1, y1] = P(0, 0); this.linea(x0, y0, x1, y1, PALETA.tinta, 0, 0, 3); this.linea(x0, y0, x1, y1, PALETA.carmesi0, 0, 0, 1); px(-3, 0, PALETA.carmesi1); px(-1, 0, PALETA.carmesi1); }   // mango con tiras
    for (let s2 = -4; s2 <= 4; s2++) for (let d = 1; d <= 2; d++) px(d, s2, Math.abs(s2) === 4 || (d === 2 && Math.abs(s2) > 1) ? PALETA.tinta : PALETA.piedra1);   // guarda
    for (const s of [-1, 1]) { px(0, s * 5, PALETA.tinta); px(-1, s * 6, PALETA.tinta); px(-2, s * 6, PALETA.carmesi2); }   // cuernos de la guarda
    px(1, 0, PALETA.antorcha); px(2, 0, PALETA.carmesi1);   // gema encendida
    { const [x0, y0] = P(3, 0), [x1, y1] = P(L - 3, 0); this.linea(x0, y0, x1, y1, PALETA.tinta, 0, 0, 5); this.linea(x0, y0, x1, y1, PALETA.piedra2, 0, 0, 3); }   // hoja maciza debajo: en diagonal, los píxeles sueltos dejaban huecos y la espada se veía traslúcida
    for (let d = 3; d <= L - 3; d++) {
      for (let s2 = -2; s2 <= 2; s2++) {
        let col = Math.abs(s2) === 2 ? PALETA.tinta : s2 === -1 ? PALETA.piedra3 : s2 === 1 ? PALETA.piedra1 : null;
        if (s2 === 0) { const f = ((d - fase) % 6 + 6) % 6; col = f < 1 ? PALETA.oro2 : f < 3 ? PALETA.antorcha : PALETA.carmesi1; }   // canal de lava que fluye hacia la punta
        px(d, s2, col);
      }
      if (d < L - 4) {   // Seba (10-12): espada dentada — dientes de sierra en los dos filos (más grandes en el filo de corte)
        const f = d % 4;
        if (f === 0) { px(d, -3, PALETA.piedra3); px(d, -4, PALETA.tinta); px(d - 1, -3, PALETA.tinta); }   // diente del filo: punta de acero
        else if (f === 1) { px(d, -3, PALETA.piedra2); px(d, -4, PALETA.piedra3); px(d, -5, PALETA.tinta); px(d + 1, -4, PALETA.tinta); }
        else if (f === 2) px(d, -3, PALETA.tinta);
        if (d % 3 === 0) { px(d, 3, PALETA.piedra1); px(d, 4, PALETA.tinta); px(d + 1, 3, PALETA.tinta); }   // dientes del lomo
      }
    }
    for (let k = 1; k <= 3; k++) { const d = L - 3 + k, w = 2 - Math.ceil(k * 0.7); for (let s2 = -w - 1; s2 <= w + 1; s2++) px(d, s2, Math.abs(s2) === w + 1 || k === 3 ? PALETA.tinta : PALETA.carmesi2); }   // punta al rojo
  }
  brazoRonin(sx, sy, hx, hy, dirX, abierta) {   // brazo de adelante con guantelete (aparte del cuerpo, para animar el golpe)
    const g = this.g, mx = (sx + hx) / 2, my = (sy + hy) / 2, ex = Math.round(mx - dirX * 2), ey = Math.round(my + 2);
    this.linea(sx, sy, ex, ey, PALETA.tinta, 0, 0, 5); this.linea(ex, ey, hx, hy, PALETA.tinta, 0, 0, 5);
    this.linea(sx, sy, ex, ey, PALETA.piedra0, 0, 0, 3); this.linea(ex, ey, hx, hy, PALETA.piedra1, 0, 0, 3);
    this.linea(sx, sy - 1, ex, ey - 1, PALETA.piedra2, 0, 0, 1);
    g.fillStyle = PALETA.tinta; g.fillRect(ex - 2, ey - 2, 4, 4); g.fillStyle = PALETA.piedra2; g.fillRect(ex - 1, ey - 1, 2, 2); g.fillStyle = PALETA.carmesi2; g.fillRect(ex - dirX * 2, ey + 1, 1, 1);   // codera con púa
    g.fillStyle = PALETA.tinta; g.fillRect(hx - 2, hy - 2, 5, 5); g.fillStyle = abierta ? PALETA.carmesi2 : PALETA.piedra2; g.fillRect(hx - 1, hy - 1, 3, 3); g.fillStyle = PALETA.antorcha; g.fillRect(hx, hy, 1, 1);   // guantelete
  }
  dibujaRonin(p, cx, cy, izq, moviendo, sw, sube) {   // Seba r3 (10-12): 5% más chico, con las mismas proporciones (todo escalado junto desde los pies)
    // Se dibuja a tamaño real en un lienzo aparte y se copia desde los pies
    const g = this.g, S = 240, ox = Math.round(cx) - S / 2, oy = Math.round(cy) - S / 2;
    if (!this._lienzoRonin) { const c = document.createElement('canvas'); c.width = c.height = S; this._lienzoRonin = c.getContext('2d'); }
    const og = this._lienzoRonin;
    og.setTransform(1, 0, 0, 1, 0, 0); og.clearRect(0, 0, S, S); og.imageSmoothingEnabled = false; og.globalAlpha = 1; og.globalCompositeOperation = 'source-over';
    og.translate(-ox, -oy);
    this.g = og;
    try { this.dibujaRoninCuerpo(p, cx, cy, izq, moviendo, sw, sube); } finally { this.g = g; }
    const px = Math.round(cx), py = Math.round(cy) + 8, a0 = g.globalAlpha, s0 = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = false;
    { const F = [4, 22], C = tieneT4('ronin') ? [13] : [9], fx = px - ox, fy = py - oy; this.pegaCortado(og.canvas, F.map(v => fy - 29 - sube + v), C.map(v => fx - 12 + (izq ? 24 - v : 1 + v)), fx, fy, px, py); }   // Seba (27-12): más chico quitando filas y columnas lejos de la cara; antes se encogía y se veía borroso
    g.imageSmoothingEnabled = s0; g.globalAlpha = a0;
  }
  dibujaRoninCuerpo(p, cx, cy, izq, moviendo, sw, sube) {   // Seba r2 (06-12): Ronin — cuerpo con vetas de lava que laten, brazo y espada aparte; golpe en tres tiempos (alza, corta, vuelve)
    const g = this.g, T = this.time, rn = p.ron || 0, k = p.ronk || 0, dirX = izq ? -1 : 1;
    let fr = 0; if (moviendo && !(rn & 25)) fr = [1, 0, 2, 0][Math.floor(T * 7) % 4];
    const lx = cx - 12, ly = cy + 8 - 30 - sube, X = (x) => lx + 1 + (izq ? 23 - x : x), Y = (y) => ly + 1 + y;
    const sx = X(RONIN_HOMBRO[0]), sy = Y(RONIN_HOMBRO[1]), reposo = Math.atan2(0.62, dirX * 0.78), L = 21;
    const furia = (rn & 32) !== 0, arena = (rn & 2) !== 0, fuego = furia || arena;
    if (fuego) for (let i = 0; i < 8; i++) { const ph = (T * 1.6 + i / 8) % 1, x = Math.round(cx - 8 + ((i * 5) % 17)), y = Math.round(cy + 6 - ph * 12); g.globalAlpha = (1 - ph) * 0.8; g.fillStyle = i % 2 ? PALETA.carmesi1 : PALETA.antorcha; g.fillRect(x, y, 1, 3); } g.globalAlpha = 1;   // llamas a los pies
    const ang0 = (a, b, e) => { let d = b - a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return a + d * e; };
    let hx = X(20), hy = Y(21), ang = reposo, atras = false, estela = null, abierta = false, rayos = null;
    const pu = sw && sw.tipo === 'espadaRonin' && sw.t > 0 ? sw : null, ge = (sw && sw.tipo === 'gestoRonin' && sw.t > 0) || (rn & 64), la = (sw && sw.tipo === 'latigoRonin' && sw.t > 0) || (rn & 8);
    if (pu) {   // golpe: alza la espada sobre la cabeza, corta en arco hacia el objetivo y vuelve
      const q = 1 - pu.t / (pu.T || 0.34), arriba = -Math.PI / 2 - dirX * 0.85, fin = pu.a || 0;
      const rx = X(14), ry = Y(3), fx = X(23), fy = Y(17);
      if (q < 0.3) { const e = 1 - (1 - q / 0.3) ** 2; hx = Math.round(X(20) + (rx - X(20)) * e); hy = Math.round(Y(21) + (ry - Y(21)) * e); ang = ang0(reposo, arriba, e); }
      else if (q < 0.62) {
        const e = ((q - 0.3) / 0.32) ** 1.4, cxq = X(23), cyq = Y(5);   // la mano pasa por arriba y adelante
        hx = Math.round((1 - e) ** 2 * rx + 2 * (1 - e) * e * cxq + e * e * fx); hy = Math.round((1 - e) ** 2 * ry + 2 * (1 - e) * e * cyq + e * e * fy);
        let d = fin - arriba; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; if (Math.sin(arriba + d / 2) > 0.2) d += d > 0 ? -TAU : TAU;   // siempre por arriba
        ang = arriba + d * e; estela = [arriba + d * Math.max(0, e - 0.65), ang, 1];
      } else { const e = (q - 0.62) / 0.38; hx = Math.round(fx + (X(20) - fx) * e); hy = Math.round(fy + (Y(21) - fy) * e); ang = ang0(fin, reposo, e); if (e < 0.4) estela = [fin - dirX * 0.6, fin, 1 - e / 0.4]; }
    } else if (rn & 1) { const a = p.ronA || 0; hx = Math.round(sx + Math.cos(a) * 10); hy = Math.round(sy - 2 + Math.sin(a) * 7); ang = Math.PI / 2 + dirX * 0.25; abierta = true; rayos = a; }   // rayos: brazo estirado hacia el apunte
    else if (la) { hx = X(24); hy = Y(13); ang = Math.atan2(0.9, dirX * 0.45); }   // látigo: brazo al frente
    else if (ge) { hx = X(24); hy = Y(19); ang = Math.PI / 2 + dirX * 0.1; abierta = true; }   // gesto: mano abierta hacia el piso
    if (atras) this.espadaRonin(hx, hy, ang, L, fuego || !!pu);
    if (fuego) { const sil = roninSilueta(fr)[izq ? 'izq' : 'der'], lat = (furia ? 0.55 : 0.35) + 0.3 * Math.sin(T * 12); g.globalAlpha = lat; for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(sil, lx + ox, ly + oy); g.globalAlpha = 1; }   // contorno rojo que late
    this.cuerpoT4(p, 'ronin', () => roninGrande(fr)[izq ? 'izq' : 'der'], fr, lx, ly, izq, sw, !!(la || ge));
    for (const [x, y] of RONIN_LAVA) { if (y < 13 && tieneT4('ronin')) continue; const ph = Math.sin(T * 4 + x * 0.7 + y * 0.5); g.fillStyle = ph > 0.6 ? PALETA.oro2 : ph > -0.2 ? PALETA.antorcha : PALETA.carmesi2; g.fillRect(X(x), Y(y), 1, 1); }   // vetas de lava que laten
    { const on = Math.floor(T * 3 + p.id.length) % 5; g.fillStyle = on ? PALETA.carmesi2 : PALETA.antorcha; for (const [x, y] of tieneT4('ronin') ? [[13, 9], [17, 9]] : [RONIN_OJO]) g.fillRect(X(x), Y(y), 1, 1); }   // ojo encendido
    for (let i = 0; i < 2; i++) { const x = X(2 + i * 3), y = Y(25), f = Math.floor(T * 10 + i * 3) % 3; g.fillStyle = f === 0 ? PALETA.oro2 : f === 1 ? PALETA.antorcha : PALETA.carmesi2; g.fillRect(x, y - (f === 0 ? 1 : 0), 1, 1 + (f === 0 ? 1 : 0)); }   // la capa arde en la punta
    for (let i = 0; i < (fuego ? 6 : 3); i++) { const ph = (T * 0.9 + i / (fuego ? 6 : 3)) % 1, bx = i % 2 ? X(19) : X(3 + (i % 3)), by = i % 2 ? Y(10) : Y(24); g.globalAlpha = (1 - ph) * 0.9; g.fillStyle = ph < 0.3 ? PALETA.oro2 : PALETA.antorcha; g.fillRect(Math.round(bx + Math.sin(T * 3 + i) * 2), Math.round(by - ph * 14), 1, 1); } g.globalAlpha = 1;   // brasas que suben de la hombrera y la capa
    if (!atras) this.espadaRonin(hx, hy, ang, L, fuego || !!pu);
    this.brazoRonin(sx, sy, hx, hy, dirX, abierta);
    if (estela) this.medialunaRonin(sx, sy, estela[0], estela[1], L + 6, estela[2]);
    if (abierta && !rayos) { g.globalAlpha = 0.5 + 0.4 * Math.sin(T * 30); this.bolaPixel(hx, hy + 3, 3, PALETA.carmesi2); g.globalAlpha = 1; for (let i = 0; i < 4; i++) { const ph = (T * 4 + i / 4) % 1; g.globalAlpha = 1 - ph; g.fillStyle = PALETA.antorcha; g.fillRect(hx - 2 + i, hy + 5 + Math.round(ph * 6), 1, 1); } g.globalAlpha = 1; }   // gesto: la mano encendida
    if (rayos !== null) this.rayosRonin(hx, hy, rayos, k);
  }
  medialunaRonin(cx, cy, a0, a1, R, al) {   // estela del corte (Seba r2): media luna de fuego — centro amarillo, borde naranja y carmesí, con brasas
    const g = this.g; let d = a1 - a0; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
    const n = Math.max(6, Math.round(Math.abs(d) * R / 2));
    for (let i = 0; i <= n; i++) { const q = i / n, b = a0 + d * q, w = Math.max(1, Math.round(5 * Math.sin(Math.PI * q))), x = Math.round(cx + Math.cos(b) * R), y = Math.round(cy + Math.sin(b) * R * 0.9);
      g.globalAlpha = al * (0.3 + 0.7 * q); g.fillStyle = PALETA.carmesi2; g.fillRect(x - (w >> 1) - 1, y - (w >> 1) - 1, w + 2, w + 2); g.fillStyle = PALETA.antorcha; g.fillRect(x - (w >> 1), y - (w >> 1), w, w); if (w > 2) { g.fillStyle = PALETA.oro2; g.fillRect(x, y, 1, 1); }
      if (i % 3 === 0 && q > 0.3) { g.fillStyle = PALETA.antorcha; g.fillRect(Math.round(cx + Math.cos(b) * (R + w + 2)), Math.round(cy + Math.sin(b) * (R + w + 2) * 0.9), 1, 1); } }
    g.globalAlpha = 1;
  }
  statusRonin(p, cx, cy) {   // Ronin (Seba r2): indicadores sobre la cabeza
    const g = this.g, T = this.time, rn = p.ron || 0;
    if (rn & 128) {   // en los rayos: anillo que se llena hasta que se lo lleva
      const x = cx, y = cy - 44, k = p.ronk || 0, R = 6, pasos = 40;
      g.fillStyle = PALETA.tinta; g.fillRect(x - 4, y - 3, 9, 7); this.ring(x, y, R, PALETA.carmesi0, 1, 2);
      for (let i = 0; i < Math.round(pasos * k); i++) { const a = -Math.PI / 2 + i / pasos * TAU; g.fillStyle = k > 0.75 && Math.floor(T * 12) % 2 ? PALETA.pergamino2 : PALETA.magenta2; g.fillRect(Math.round(x + Math.cos(a) * R), Math.round(y + Math.sin(a) * R), 2, 2); }
      g.fillStyle = PALETA.carmesi2; g.fillRect(x - 2, y, 5, 1); g.fillStyle = PALETA.magenta2; g.fillRect(x, y - 1, 1, 3);   // ojo demoníaco
    }
    if (rn & 6) {   // en la arena: sello rojo (Ronin en naranja)
      const x = cx - 13, y = cy - 36, c = rn & 2 ? PALETA.antorcha : PALETA.carmesi2;
      g.fillStyle = PALETA.tinta; g.fillRect(x - 4, y - 4, 9, 9); this.ring(x, y, 3, c, 1, 1);
      for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + T * 2; g.fillStyle = c; g.fillRect(Math.round(x + Math.cos(a) * 4), Math.round(y + Math.sin(a) * 4), 1, 1); }
      g.fillStyle = PALETA.pergamino2; g.fillRect(x, y, 1, 1);
    }
    if (rn & 256) {   // lento por el látigo: eslabones carmesí
      const x = cx + 9, y = cy - 36;
      g.fillStyle = PALETA.tinta; g.fillRect(x - 1, y - 1, 9, 6);
      for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? PALETA.carmesi2 : PALETA.carmesi1; g.fillRect(x + i * 2 + (i > 0 ? 1 : 0), y + (i % 2), 2, 2); g.fillStyle = PALETA.tinta; g.fillRect(x + i * 2 + (i > 0 ? 1 : 0), y + (i % 2), 1, 1); }
    }
    if (rn & 32) {   // furia: llama sobre la cabeza
      const x = cx, y = cy - 46 - (Math.floor(T * 8) % 2);
      g.fillStyle = PALETA.tinta; g.fillRect(x - 3, y - 4, 7, 8); g.fillStyle = PALETA.carmesi2; g.fillRect(x - 2, y - 1, 5, 4); g.fillStyle = PALETA.antorcha; g.fillRect(x - 1, y - 3, 3, 5); g.fillStyle = PALETA.oro2; g.fillRect(x, y, 1, 2);
    }
  }
  fxRonin(f, t, cx, cy) {   // efectos de Ronin; devuelve true si lo dibujó
    const g = this.g, T = this.time;
    switch (f.k) {
        case 'gestoRonin': { g.globalAlpha = 1 - t; for (let i = 0; i < 5; i++) { const b = (f.a || 0) + (i - 2) * 0.35, d = 6 + t * 14; g.fillStyle = i % 2 ? PALETA.carmesi2 : PALETA.antorcha; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy - 10 + Math.sin(b) * d), 2, 2); } g.globalAlpha = 1; break; }   // Ronin: gesto de la mano
        case 'puaRonin': { g.globalAlpha = 1 - t; this.ringRonin(cx, cy, Math.round(6 + t * 16), PALETA.carmesi2, 0.8, 2); for (let i = 0; i < 6; i++) { const b = i * TAU / 6 + (f.n || 0), d = 4 + t * 18; g.fillStyle = i % 2 ? PALETA.piedra1 : PALETA.tinta; g.fillRect(Math.round(cx + Math.cos(b) * d), Math.round(cy + Math.sin(b) * d - t * 10), 2, 2); } g.globalAlpha = 1; break; }   // Ronin: la púa revienta el piso
        case 'latigoRoninGolpe': { g.globalAlpha = 1 - t; this.ringRonin(cx, cy - 8, Math.round(4 + t * 12), PALETA.carmesi2, 1, 2); this.ringRonin(cx, cy - 8, Math.round(2 + t * 7), PALETA.antorcha, 0.7, 1); g.globalAlpha = 1; break; }   // Ronin: el látigo engancha
        case 'canalArenaRoninIni': { g.globalAlpha = 1 - t; this.ringRonin(cx, cy - 8, Math.round(4 + t * 14), PALETA.magenta1, 0.8, 1); g.globalAlpha = 1; break; }
        case 'arenaRoninSeVa': case 'arenaRoninCierra': {   // Ronin: se deshace (o vuelve) en un remolino rojo y negro
          const k = f.k === 'arenaRoninSeVa' ? t : 1 - t; g.globalAlpha = 1 - (f.k === 'arenaRoninSeVa' ? t : t * t);
          for (let i = 0; i < 12; i++) { const b = i * TAU / 12 + t * 7, d = 4 + k * 16, y = cy - 10 - Math.round(k * 10) + Math.round(Math.sin(b) * d * 0.5); g.fillStyle = i % 3 ? PALETA.carmesi1 : PALETA.tinta; g.fillRect(Math.round(cx + Math.cos(b) * d), y, 2, 3); }
          this.ringRonin(cx, cy, Math.round(6 + k * 10), PALETA.carmesi2, 0.7, 1); g.globalAlpha = 1; break; }
        case 'arenaRoninAbre': { const R = Math.round((f.r || 160) * ESC); g.globalAlpha = 1 - t; this.ringRonin(cx, cy, Math.round(R * (0.3 + 0.7 * t)), PALETA.carmesi2, 1, 3); this.ringRonin(cx, cy, Math.round(R * (0.2 + 0.8 * t)) - 4, PALETA.magenta1, 0.7, 1); g.globalAlpha = 1; break; }
        case 'espadazoRonin': {   // Ronin (Seba r2): golpe — chispazo de fuego donde cae la espada (la estela la dibuja el brazo)
          if (t < 0.4) break; const q = (t - 0.4) / 0.6, a = f.a || 0, x = Math.round(cx + Math.cos(a) * 26), y = Math.round(cy - 8 + Math.sin(a) * 22);
          g.globalAlpha = 1 - q; this.ringRonin(x, y, Math.round(2 + q * 8), PALETA.antorcha, 0.8, 1);
          for (let i = 0; i < 7; i++) { const b = a + (i - 3) * 0.45, d = 2 + q * 12; g.fillStyle = i % 2 ? PALETA.oro2 : PALETA.carmesi2; g.fillRect(Math.round(x + Math.cos(b) * d), Math.round(y + Math.sin(b) * d - q * 4), 1, 1); }
          g.globalAlpha = 1; break; }
      default: return false;
    }
    return true;
  }
}
for (const k of Object.getOwnPropertyNames(RoninRender.prototype)) if (k !== 'constructor') Renderer.prototype[k] = RoninRender.prototype[k];
