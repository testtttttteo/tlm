// =====================================================================
//  LOLA — DIBUJO DE MOP (Seba 16-12). Muñeco de cabeza blanca cosida, ojos
//  negros y cara neutra; camisa, chaleco, corbata y abrigo largo, en blanco
//  y negro. Katana o dos dagas. Todo se guarda como imagen.
// =====================================================================

const MOP_CUERPO = [   // 20×26 + pies; mira a la derecha
  '.......kkkkkk.......',
  '.....kkqqkqqkk......',
  '....kqqqk4kqqqk.....',
  '...kqqqqqkqqqqqk....',
  '...kqqqqk4kqqqqk....',
  '..kqqqqqqqqqqqqqk...',
  '..kqqqqqqnnnqqnnk...',
  '..kqqqqqnnnnnqnnk...',
  '..k4qqqqnnnnnqnnk...',
  '..k4qqqqqnnnqqq4k...',
  '...k4qqqqqqqq34k....',
  '....k44qqqqqq44k....',
  '.....kk444444kk.....',
  '......kqqkkqqk......',
  '.....k1nqqkqqn1k....',
  '....k11nnqkqnn1qk...',
  '....k1nnnqkqnnkqqk..',
  '....k1nn1qkqnnkq4k..',
  '....k1nn1nknnkkk4k..',
  '....k1kn1n1nnk.kk...',
  '...k11k1n1n1kk......',
  '...k11k1nnnn1k......',
  '..k111k.k1k.11k.....',
  '..k11k..k1k..1k.....',
  '..kkk...k1k..kk.....',
  '........k1k.k1k.....',
];
const MOP_PARPADEO = MOP_CUERPO.map((r, i) => i === 7 ? '..kqqqqqqqqqqqqqk...' : i === 8 ? '..k4qqqqnnnnnqnnk...' : r);   // los ojos «se cierran» (cambia la forma del hueco)
const MOP_PIES = [
  ['.......kn3k.kn3k....', '.......kkkk.kkkk....'],
  ['......kn3k...kn3k...', '......kkkk...kkkk...'],
  ['.........kn3kn3k....', '.........kkkkkkk....'],
];
const MOP_KATANA = ['..k..............', 'nnnk4qqqqqqqqqqq4', '..k..............'];
const MOP_DAGA = ['.k.....', 'nk4qqq4', '.k.....'];
const MOP_PUNTADA = ['k.k', '.k.', 'k.k'];

function mopCuerpo(fr, parp) { return grandeDe('mop1' + fr + (parp ? 'p' : ''), 20, 28, [...(parp ? MOP_PARPADEO : MOP_CUERPO), ...MOP_PIES[fr]]); }
function mopImg(F, k) { return grandeDe('mopI_' + k, F[0].length, F.length, F).der; }
Object.assign(CAPAS, { cuerpoMop: L(Object.fromEntries([...MOP_CUERPO].slice(0, 24).map((r, i) => [i, r.slice(0, 20)]))) });
Object.assign(APARIENCIA, { mop: { piel: OCULTO, back: [[], []], cuerpo: [['cuerpoMop'], ['cuerpoMop']], cabeza: [[], []] } });
Object.assign(FONDOS, { mop: ['k', '4'] });
Object.assign(GLIFOS, {
  armaMop:    ['q.......4', '.q.....4.', '..q...4..', '...q.4...', '....k....', '...n.n...', '..n...k..', '.n.....k.', 'n.......k'],
  tecnicaMop: ['........q', '.......q4', '......q4.', '.....q4..', '..k.q4...', '..kq4....', '.kn4.....', 'nk.......', 'k........'],
  finalMop:   ['..kkkkk..', '.kqqkqqk.', 'kqqk4kqqk', 'kqnnqnnqk', 'kqnnqnnqk', 'k.qqqqq.k', '.k.k.k.k.', 'k.k...k.k', '.........'],
  hiloMop:    ['......k..', '.....k4k.', '....k4k..', '...k4k...', '..q4k....', '.q.k.....', 'q.q......', '.q.q.....', '..q.q....'],
});

class MopRender {
  dibujaMop(p, cx, cy, izq, moviendo, sw, sube) {   // el cuerpo no se mueve: solo los pies, los ojos y el arma
    const g = this.g, T = this.time, b = p.mop || 0, dagas = !!(b & 1), canal = !!(b & 6), fr = moviendo && !canal ? 1 + (Math.floor(T * 6) % 2) : 0;
    const lx = Math.round(cx) - 10, ly = Math.round(cy) + 8 - 28 - sube, X = (x) => lx + (izq ? 19 - x : x), dir = izq ? -1 : 1;
    const parp = !canal && (T + (p.x || 0) * 0.017) % 4.6 < 0.12;
    if (b & 4) {   // ulti: se descose — aura oscura, hilos que se sueltan y puntadas que saltan
      const k = ((b >> 3) & 31) / 31;
      g.globalAlpha = 0.25 + 0.3 * k; this.bolaPixel(Math.round(cx), Math.round(cy) - 12, 14 + Math.round(k * 6), PALETA.tinta); g.globalAlpha = 1;
      const pt = mopImg(MOP_PUNTADA, 'puntada');
      for (let i = 0; i < 6; i++) { const q = (T * 1.3 + i / 6) % 1, a = i * 1.05 + T; g.globalAlpha = (1 - q) * (0.4 + k * 0.6); g.drawImage(pt, Math.round(cx + Math.cos(a) * (8 + q * 14)) - 2, Math.round(cy - 14 + Math.sin(a) * (6 + q * 10)) - 2); }
      g.fillStyle = PALETA.pergamino2;
      for (let i = 0; i < 5; i++) { const q = (T * 0.9 + i / 5) % 1; g.globalAlpha = (1 - q) * 0.8; g.fillRect(Math.round(cx - 8 + i * 4 + Math.sin(T * 3 + i) * 2), Math.round(ly + 10 - q * 16), 1, 3); }
      g.globalAlpha = 1;
    }
    if (dagas) this.armaDeMop(p, X(4), ly + 18, izq, MOP_DAGA, 'daga', null, true);   // la daga de la mano de atrás va detrás del cuerpo
    g.drawImage(mopCuerpo(fr, parp)[izq ? 'izq' : 'der'], lx, ly);
    const corte = sw && sw.tipo === 'corteMop' && sw.t > 0 ? sw : null;
    this.armaDeMop(p, X(15), ly + 17, izq, dagas ? MOP_DAGA : MOP_KATANA, dagas ? 'daga' : 'katana', corte, false, canal && (b & 2));
    if (canal) {   // barra de canalización bajo los pies
      const prog = ((b >> 3) & 31) / 31, bw = 22, bx = Math.round(cx) - (bw >> 1), by = Math.round(cy) + 12;
      g.fillStyle = PALETA.tinta; g.fillRect(bx - 1, by - 1, bw + 2, 5);
      g.fillStyle = PALETA.piedra1; g.fillRect(bx, by, bw, 3);
      g.fillStyle = PALETA.pergamino2; g.fillRect(bx, by, Math.round(bw * prog), 3);
    }
  }
  armaDeMop(p, hx, hy, izq, F, key, corte, atras, lista) {   // katana o daga en la mano, girada (imagen guardada)
    const g = this.g, img = grandeDe('mopArma_' + key, F[0].length, F.length, F).der;
    let a;
    if (corte) {   // barre en arco hacia donde golpea
      const k = 1 - corte.t / (corte.T || 0.25), lado = corte.lado ? -1 : 1;
      a = (corte.a || 0) + lado * (-1.2 + 2.4 * k);
    } else if (lista) a = izq ? Math.PI + 0.35 : -0.35;   // en guardia mientras canaliza
    else a = izq ? Math.PI - (atras ? 2.2 : 1.1) : (atras ? 2.2 : 1.1);   // apunta hacia abajo, en reposo
    g.save(); g.translate(hx, hy); g.rotate(a); g.drawImage(img, -3, -(img.height >> 1)); g.restore();
    if (corte) { const k = 1 - corte.t / (corte.T || 0.25), L = key === 'katana' ? 18 : 9; g.globalAlpha = 0.5 * (1 - k); this.rayoImg(hx, hy, hx + Math.cos(a) * L, hy + Math.sin(a) * L, 0, null, PALETA.pergamino2, 1, 0); g.globalAlpha = 1; }
  }
  zonaMop(z, cx, cy) {
    const g = this.g, T = this.time;
    if (z.kind === 'canalMop') {   // al canalizar: anillo blanco y negro a sus pies (la ulti, más grande y oscuro)
      const ul = Math.round(z.w || 0) === 2, R = ul ? 22 : 14, k = Math.min(1, (z.prog || 0) * 1.3 + 0.2);
      g.globalAlpha = 0.35 * k; this.ring(cx, cy + 2, R, ul ? PALETA.tinta : PALETA.pergamino2, 1, 2); this.ring(cx, cy + 2, R - 4, PALETA.piedra2, 0.5, 1); g.globalAlpha = 1;
      if (!ul) {   // hacia dónde va
        const a = z.a || 0; g.fillStyle = PALETA.pergamino2;
        for (let i = 0; i < 8; i++) { const d = 18 + i * 10 + ((T * 30) % 10); g.globalAlpha = 0.55 - i * 0.06; g.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy - 6 + Math.sin(a) * d), 2, 2); }
        g.globalAlpha = 1;
      }
      return true;
    }
    if (z.kind === 'venenoMop') {   // veneno de las dagas: burbujitas sobre el apuñalado
      g.fillStyle = PALETA.bosque2;
      for (let i = 0; i < 4; i++) { const q = (T * 1.4 + i / 4) % 1; g.globalAlpha = 1 - q; g.fillRect(Math.round(cx - 6 + i * 4 + Math.sin(T * 4 + i) * 1.5), Math.round(cy - 18 - q * 10), 2, 2); }
      g.globalAlpha = 1;
      return true;
    }
    return false;
  }
  fxMop(f, t, cx, cy) {
    const g = this.g;
    switch (f.k) {
      case 'corteMop': {   // corte que cruza: línea blanca con borde negro y sombras del muñeco
        const x2 = this.gx(f.x2), y2 = this.gy(f.y2);
        g.globalAlpha = 1 - t; this.rayoImg(cx, cy - 10, x2, y2 - 10, 0, PALETA.tinta, PALETA.pergamino2, 2, 0);
        const img = mopCuerpo(0, false).der;
        for (let i = 1; i <= 3; i++) { const q = i / 4; g.globalAlpha = (1 - t) * 0.25; g.drawImage(img, Math.round(cx + (x2 - cx) * q) - 10, Math.round(cy + (y2 - cy) * q) - 20); }
        g.globalAlpha = 1; return true;
      }
      case 'saltoMop': { const x2 = this.gx(f.x2), y2 = this.gy(f.y2); g.globalAlpha = 0.6 * (1 - t); this.rayoImg(cx, cy - 8, x2, y2 - 8, 0, null, PALETA.piedra3, 1, 0); g.globalAlpha = 1; return true; }
      case 'apunalaMop': {   // dos puñaladas cruzadas
        g.globalAlpha = 1 - t; const L = 8 + Math.round(t * 4);
        this.rayoImg(cx - L, cy - 8 - L, cx + L, cy - 8 + L, 0, PALETA.tinta, PALETA.pergamino2, 1, 0);
        this.rayoImg(cx + L, cy - 8 - L, cx - L, cy - 8 + L, 0, PALETA.tinta, PALETA.pergamino2, 1, 0);
        g.globalAlpha = 1; return true;
      }
      case 'cambiaArmaMop': { g.globalAlpha = 1 - t; this.ring(cx, cy - 10, 6 + Math.round(t * 10), PALETA.pergamino2, 1, 1); g.globalAlpha = 1; return true; }
      case 'descoseMop': {   // se deshace: destello blanco, onda negra, hilos y puntadas que salen volando
        const R = Math.round((f.r || 130) * ESC), oy = cy - 8, pt = mopImg(MOP_PUNTADA, 'puntada');
        if (t < 0.15) { g.globalAlpha = 0.9 - t * 6; this.bolaPixel(cx, oy, Math.round(R * 0.9), PALETA.pergamino2); }
        g.globalAlpha = Math.max(0, 0.6 - t * 0.7); this.bolaPixel(cx, oy, Math.round(R * (0.4 + t * 0.6)), PALETA.tinta);
        g.globalAlpha = 1 - t; this.ring(cx, oy, Math.round(R * (0.5 + t * 0.55)), PALETA.pergamino2, 1, 2); this.ring(cx, oy, Math.round(R * (0.3 + t * 0.6)), PALETA.piedra2, 0.6, 1);
        for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + 0.2, d = R * (0.2 + t * 1.1); g.drawImage(pt, Math.round(cx + Math.cos(a) * d) - 2, Math.round(oy + Math.sin(a) * d * 0.85) - 2); }
        for (let i = 0; i < 8; i++) { const a = i * TAU / 8, d0 = R * 0.15, d1 = R * (0.35 + t * 0.7); this.rayoImg(cx + Math.cos(a) * d0, oy + Math.sin(a) * d0, cx + Math.cos(a) * d1, oy + Math.sin(a) * d1 * 0.85, i, null, PALETA.pergamino2, 1, 3); }
        g.globalAlpha = 1; return true;
      }
    }
    return false;
  }
}
for (const k of Object.getOwnPropertyNames(MopRender.prototype)) if (k !== 'constructor') Renderer.prototype[k] = MopRender.prototype[k];
