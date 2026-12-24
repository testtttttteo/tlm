// =====================================================================
//  TREELINE — MÚSICA 8 BIT (overhaul, 22-12). Canciones originales
//  tocadas en vivo con Web Audio, sin archivos: 2 pulsos, bajo
//  triangular y ruido, como una consola de 8 bits.
//  · menu: la canción del claro al anochecer (re menor)
//  · eleccion: tensa y con aire, mientras se eligen héroes
//  · combate: rápida (mi menor); en el último minuto se acelera
//  Notas: «A4:6» = la4 por 6 semicorcheas; «-:2» = silencio. Cada
//  cadena es un compás de 16.
// =====================================================================

const MUS_SEMI = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
function musMidi(n) { const m = /^([A-G][#b]?)(-?\d)$/.exec(n); return MUS_SEMI[m[1]] + (parseInt(m[2], 10) + 1) * 12; }
const musHz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const MUS_ACORDES = {
  Dm: ['D3', 'F3', 'A3', 'D4'], Bb: ['Bb2', 'D3', 'F3', 'Bb3'], F: ['F2', 'A3', 'C4', 'F4'], C: ['C3', 'E3', 'G3', 'C4'], Gm: ['G2', 'Bb3', 'D4', 'G4'], A: ['A2', 'C#4', 'E4', 'A4'],
  Em: ['E2', 'G3', 'B3', 'E4'], D: ['D2', 'F#3', 'A3', 'D4'], B: ['B2', 'D#3', 'F#3', 'B3'], Am: ['A2', 'C4', 'E4', 'A4'], G: ['G2', 'B3', 'D4', 'G4'], E: ['E2', 'G#3', 'B3', 'E4'],
};
// bajo y arpegio: 16 pasos; número = nota del acorde (0 = fundamental), «.» = nada. bat: K bombo, S caja, h platillo
const MUS_PAT = {
  bajoNana: '0.......0.......', bajoPaso: '0...0...2...0...', bajoTrote: '0.0.0.2.0.0.2.3.', bajoGalope: '0.000.000.000.22', bajoLatido: '0.....0.........',
  arpLento: '0.1.2.3.2.1.2.3.', arpRapido: '0123210123213210', arpEco: '..1...2...3...2.', arpNada: '................',
  batNada: '................', batSuave: 'h...h...h...h.h.', batCamino: 'K...h...S...h.h.', batPelea: 'K.h.S.hKK.h.S.hh', batRedoble: 'K.h.S.h.K.SSSSSS', batPulso: 'K.......h.......',
};
const CANCIONES = {
  menu: {
    bpm: 104, vol: 0.5,
    partes: {
      intro: { ac: 'Dm Bb F A', mel: ['-:16', '-:16', '-:16', '-:12 A4:2 C#5:2'], bajo: 'bajoNana', arp: 'arpLento', bat: 'batNada' },
      a: { ac: 'Dm Bb F C Dm Bb Gm A', bajo: 'bajoPaso', arp: 'arpLento', bat: 'batSuave',
        mel: ['D5:6 E5:2 F5:4 E5:4', 'D5:8 -:2 C5:2 D5:4', 'A4:6 C5:2 F5:4 G5:4', 'E5:10 -:2 G4:2 C5:2', 'F5:6 E5:2 D5:4 A4:4', 'Bb4:6 D5:2 F5:4 D5:4', 'G5:4 F5:4 D5:4 Bb4:4', 'C#5:8 E5:4 A5:4'] },
      a2: { ac: 'Dm Bb F C Dm Bb A Dm', bajo: 'bajoPaso', arp: 'arpLento', bat: 'batCamino',
        mel: ['D5:6 E5:2 F5:4 E5:4', 'D5:8 -:2 C5:2 D5:4', 'A4:6 C5:2 F5:4 G5:4', 'E5:10 -:2 G4:2 C5:2', 'F5:6 E5:2 D5:4 A4:4', 'Bb4:4 D5:4 G5:6 F5:2', 'E5:6 F5:2 E5:4 C#5:4', 'D5:12 -:4'] },
      b: { ac: 'Gm C F Bb Gm A Dm A', bajo: 'bajoTrote', arp: 'arpRapido', bat: 'batCamino',
        mel: ['Bb5:4 A5:4 G5:4 D5:4', 'G5:4 E5:4 C5:8', 'A5:4 G5:4 F5:4 C5:4', 'F5:4 D5:4 Bb4:8', 'G5:6 A5:2 Bb5:4 G5:4', 'A5:8 E5:4 C#5:4', 'D5:4 F5:4 A5:4 D6:4', 'C#6:6 A5:2 E5:8'] },
      c: { ac: 'Dm Bb Gm A', bajo: 'bajoNana', arp: 'arpEco', bat: 'batNada', mel: ['D5:4 A4:4 F4:8', 'Bb4:4 F4:4 D4:8', 'G4:4 Bb4:4 D5:8', 'E5:4 C#5:4 A4:8'] },
    },
    orden: ['intro', 'a', 'a2', 'b', 'a2', 'c'], vuelve: 1,
  },
  eleccion: {
    bpm: 116, vol: 0.42,
    partes: {
      a: { ac: 'Am Am F E', bajo: 'bajoLatido', arp: 'arpEco', bat: 'batPulso', mel: ['-:16', '-:8 E5:4 C5:4', 'A4:12 -:4', 'G#4:8 B4:8'] },
      b: { ac: 'Am G F E', bajo: 'bajoPaso', arp: 'arpLento', bat: 'batSuave', mel: ['A4:4 C5:4 E5:8', 'D5:4 B4:4 G4:8', 'A4:4 C5:4 F5:8', 'E5:6 D5:2 B4:4 G#4:4'] },
    },
    orden: ['a', 'a', 'b', 'a', 'b', 'b'], vuelve: 0,
  },
  combate: {
    bpm: 146, vol: 0.27,
    partes: {
      intro: { ac: 'Em Em C B', bajo: 'bajoGalope', arp: 'arpNada', bat: 'batPelea', mel: ['-:16', '-:16', '-:16', '-:8 F#4:4 B4:4'] },
      a: { ac: 'Em Em C D Em Em C B', bajo: 'bajoGalope', arp: 'arpRapido', bat: 'batPelea',
        mel: ['E4:2 E4:1 G4:1 B4:2 A4:2 G4:2 E4:2 G4:2 A4:2', 'B4:4 -:2 B4:2 D5:2 B4:2 A4:4', 'C5:2 C5:1 B4:1 G4:2 E4:2 G4:4 C5:4', 'A4:2 D5:2 F#5:4 E5:2 D5:2 A4:4',
          'E5:2 E5:1 D5:1 B4:2 G4:2 A4:2 B4:2 D5:2 B4:2', 'E5:6 D5:2 B4:4 G4:4', 'C5:2 E5:2 G5:4 E5:2 C5:2 G4:4', 'B4:4 D#5:4 F#5:8'] },
      b: { ac: 'Am G C B Am G B B', bajo: 'bajoTrote', arp: 'arpLento', bat: 'batPelea',
        mel: ['C5:4 A4:4 E4:4 A4:4', 'B4:4 G4:4 D4:4 G4:4', 'E4:4 G4:4 C5:4 E5:4', 'D#5:8 B4:8', 'E5:4 C5:4 A4:8', 'D5:4 B4:4 G4:8', 'F#4:4 B4:4 D#5:4 F#5:4', 'B4:4 A4:4 G4:4 F#4:4'] },
      c: { ac: 'Em C Am B', bajo: 'bajoLatido', arp: 'arpEco', bat: 'batRedoble', mel: ['E5:16', 'G5:16', 'A5:8 G5:8', 'F#5:8 D#5:8'] },
    },
    orden: ['intro', 'a', 'b', 'a', 'c'], vuelve: 1,
  },
};
// Deja cada canción como una lista plana de compases (una sola vez)
function musArma(c) {
  if (c.lista) return c;
  c.lista = []; c.inicio = [];
  for (const n of c.orden) {
    const P = c.partes[n], ac = P.ac.split(' ');
    c.inicio.push(c.lista.length);
    ac.forEach((a, i) => {
      let t = 0; const mel = [];
      for (const x of P.mel[i].split(' ')) { const [no, d] = x.split(':'); if (no !== '-') mel.push([t, musHz(musMidi(no)), +d]); t += +d; }
      c.lista.push({ ac: MUS_ACORDES[a].map(x => musHz(musMidi(x))), mel, largo: t, bajo: MUS_PAT[P.bajo], arp: MUS_PAT[P.arp], bat: MUS_PAT[P.bat] });
    });
  }
  return c;
}

class Musica {
  constructor() {
    this.on = true; this.nivel = 1; this.cual = null; this.quiere = null; this.rapido = 1;
    try { this.on = localStorage.getItem('lola-musica') !== '0'; } catch (e) { /* sin storage */ }
  }
  setOn(v) {
    this.on = v;
    try { localStorage.setItem('lola-musica', v ? '1' : '0'); } catch (e) { /* sin storage */ }
    if (!v) this.corta();
  }
  setNivel(v) { this.nivel = v; if (this.sal && this.can && sonido.ctx) { const g = this.sal.gain, t = sonido.ctx.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(this.can.vol * v, t, 0.03); } }
  pon(nombre, rapido = 1) { this.quiere = nombre; this.rapido = rapido; }
  corta() {
    if (this.sal && sonido.ctx) { const g = this.sal, t = sonido.ctx.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.12); setTimeout(() => { try { g.disconnect(); } catch (e) { /* ya estaba suelto */ } }, 900); }
    this.sal = null; this.cual = null;
  }
  ondas(c) {
    if (this.p25) return;
    const pulso = (d) => { const n = 24, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) { re[i] = Math.sin(2 * Math.PI * i * d) / (i * Math.PI); im[i] = (1 - Math.cos(2 * Math.PI * i * d)) / (i * Math.PI); } return c.createPeriodicWave(re, im); };
    this.p25 = pulso(0.25); this.p12 = pulso(0.125);
  }
  // Se llama varias veces por segundo: programa lo que suena en los próximos 0,45 s
  tick() {
    const c = sonido.ctx;
    if (!c || c.state !== 'running' || !this.on || document.hidden) { if (this.cual && (!this.on || document.hidden)) this.corta(); return; }
    if (this.quiere !== this.cual) {
      this.corta();
      if (!this.quiere) return;
      this.ondas(c); this.cual = this.quiere; this.can = musArma(CANCIONES[this.cual]);
      this.sal = c.createGain(); this.sal.gain.setValueAtTime(0.0001, c.currentTime); this.sal.gain.linearRampToValueAtTime(this.can.vol * this.nivel, c.currentTime + 0.6); this.sal.connect(sonido.comp);
      this.compas = 0; this.paso = 0; this.t = c.currentTime + 0.1;
    }
    if (!this.cual) return;
    if (this.t < c.currentTime - 0.3) this.t = c.currentTime + 0.05;   // la pestaña estuvo dormida: retoma sin amontonar notas
    while (this.t < c.currentTime + 0.45) {
      const s = 60 / (this.can.bpm * this.rapido) / 4, m = this.can.lista[this.compas];
      this.toca(m, this.paso, this.t, s);
      this.t += s;
      if (++this.paso >= 16) { this.paso = 0; if (++this.compas >= this.can.lista.length) this.compas = this.can.inicio[this.can.vuelve]; }
    }
  }
  nota(f, t, d, onda, vol, vib) {
    const c = sonido.ctx, o = c.createOscillator(), g = c.createGain();
    if (typeof onda === 'string') o.type = onda; else o.setPeriodicWave(onda);
    o.frequency.setValueAtTime(f, t);
    if (vib && d > 0.35) for (let i = 1; i < Math.min(12, (d - 0.2) / 0.06); i++) o.frequency.setValueAtTime(f * (i & 1 ? 1.006 : 0.994), t + 0.2 + i * 0.06);   // vibrato a escalones, como en los chips
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.linearRampToValueAtTime(vol * 0.6, t + Math.min(0.12, d * 0.5)); g.gain.setValueAtTime(vol * 0.6, t + d * 0.8); g.gain.linearRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(this.sal); o.start(t); o.stop(t + d + 0.02);
  }
  golpe(k, t) {
    const c = sonido.ctx;
    if (k === 'K') { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.11); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14); o.connect(g); g.connect(this.sal); o.start(t); o.stop(t + 0.16); return; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), d = k === 'S' ? 0.13 : 0.04;
    s.buffer = sonido.ruidoBuf; f.type = 'highpass'; f.frequency.value = k === 'S' ? 1500 : 6500;
    g.gain.setValueAtTime(k === 'S' ? 0.22 : 0.09, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f); f.connect(g); g.connect(this.sal); s.start(t, (t * 7) % 0.8); s.stop(t + d + 0.02);
  }
  toca(m, i, t, s) {
    for (const [p, f, d] of m.mel) if (p === i) { this.nota(f, t, d * s * 0.95, this.p25, 0.2, true); this.nota(f * 1.003, t + s * 3, d * s * 0.7, this.p12, 0.055); }   // melodía y su eco
    const b = m.bajo[i]; if (b !== '.') this.nota(m.ac[+b] / (m.ac[+b] > 190 ? 2 : 1), t, s * 1.8, 'triangle', 0.34);
    const a = m.arp[i]; if (a !== '.') this.nota(m.ac[+a] * 2, t, s * 0.9, this.p12, 0.055);
    const k = m.bat[i]; if (k !== '.') this.golpe(k, t);
  }
}
const musica = new Musica();
