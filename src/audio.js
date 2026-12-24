// =====================================================================
//  SONIDO — efectos simples generados con Web Audio (sin archivos).
//  Estilo chiptune, para que calce con el pixel art. Los sonidos del
//  mundo se oyen más bajo cuanto más lejos de la cámara, y a la izquierda
//  o derecha según dónde pasan. Se apaga y prende con el botón del menú
//  (o la tecla M en PC). Rama "sonido", 28-10 (Claude).
// =====================================================================

class Sonido {
  constructor() {
    this.ctx = null;
    this.on = true;
    try { this.on = localStorage.getItem('lola-sonido') !== '0'; } catch (e) { /* sin storage */ }
    this.vol = 0.55;
    this.ultimo = new Map();      // clave -> ms del último sonido (para no saturar)
    this.lx = 0; this.ly = 0;     // oyente (cámara)
    this.myId = null;
    this.nombre = '';
    this.vistosP = new Set(); this.vistosZ = new Set();
    this.prevHp = null; this.latido = 0; this.prevVivo = null;
  }

  // El navegador solo deja sonar después de un toque o tecla del jugador.
  desbloquear() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) {
      this.ctx = new AC();
      this.comp = this.ctx.createDynamicsCompressor();
      this.comp.threshold.value = -14; this.comp.ratio.value = 6;
      this.master = this.ctx.createGain();
      this.master.gain.value = this.on ? this.vol : 0;
      this.master.connect(this.comp); this.comp.connect(this.ctx.destination);
      const n = this.ctx.sampleRate;
      this.ruidoBuf = this.ctx.createBuffer(1, n, n);
      const d = this.ruidoBuf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setOn(v) {
    this.on = v;
    try { localStorage.setItem('lola-sonido', v ? '1' : '0'); } catch (e) { /* sin storage */ }
    if (this.master) this.master.gain.setTargetAtTime(v ? this.vol : 0, this.ctx.currentTime, 0.02);
  }

  listo() { return this.on && this.ctx && this.ctx.state === 'running'; }

  // ---------------------------------------------------------- piezas básicas
  _salida(vol, pan, t0, dur) {
    const g = this.ctx.createGain();
    g.gain.value = 0;
    let nodo = g;
    if (pan && this.ctx.createStereoPanner) {
      const p = this.ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(p); nodo = p;
    }
    nodo.connect(this.master);
    return g;
  }

  _env(g, t0, vol, at, dur) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + at);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  }

  tono({ f = 440, f2 = null, dur = 0.1, tipo = 'square', vol = 0.2, at = 0.004, pan = 0, d = 0 }) {
    const c = this.ctx, t0 = c.currentTime + d;
    const o = c.createOscillator(); o.type = tipo;
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur);
    const g = this._salida(vol, pan, t0, dur);
    this._env(g, t0, vol, at, dur);
    o.connect(g); o.start(t0); o.stop(t0 + dur + 0.02);
  }

  ruido({ dur = 0.1, vol = 0.2, filtro = 'bandpass', f = 1200, f2 = null, q = 1, at = 0.003, pan = 0, d = 0 }) {
    const c = this.ctx, t0 = c.currentTime + d;
    const s = c.createBufferSource(); s.buffer = this.ruidoBuf;
    s.playbackRate.value = 0.8 + Math.random() * 0.4;
    const fl = c.createBiquadFilter(); fl.type = filtro; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t0);
    if (f2) fl.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t0 + dur);
    const g = this._salida(vol, pan, t0, dur);
    this._env(g, t0, vol, at, dur);
    s.connect(fl); fl.connect(g);
    s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02);
  }

  notas(lista, { tipo = 'square', vol = 0.12, paso = 0.07, dur = 0.09, pan = 0 } = {}) {
    lista.forEach((f, i) => this.tono({ f, dur, tipo, vol, pan, d: i * paso }));
  }

  // ---------------------------------------------------------- reproducir
  // o: { x, y } para sonidos del mundo; sin x, suena al centro y fuerte.
  play(nombre, o = {}) {
    if (!this.listo()) return;
    const rec = RECETAS[nombre];
    if (!rec) return;
    const ahora = performance.now();
    const clave = nombre + (o.clave || '');
    const min = rec.min !== undefined ? rec.min : 40;
    if (ahora - (this.ultimo.get(clave) || 0) < min) return;
    let vol = 1, pan = 0;
    if (o.x !== undefined) {
      const dx = o.x - this.lx, dy = o.y - this.ly, dist = Math.hypot(dx, dy);
      vol = dist < 260 ? 1 : Math.max(0, 1 - (dist - 260) / 640);
      if (vol < 0.06) return;
      pan = Math.max(-1, Math.min(1, dx / 520)) * 0.7;
    }
    this.ultimo.set(clave, ahora);
    try { rec.fn(this, { v: vol * (o.vol || 1), pan, ...o }); } catch (e) { /* nunca romper el juego por un sonido */ }
  }

  // ---------------------------------------------------------- eventos de la simulación
  evento(ev) {
    if (!this.listo()) return;
    const yo = this.myId;
    const pos = { x: ev.x, y: ev.y };
    switch (ev.k) {
      case 'slash': {
        const h = ev.h;
        this.play(h === 'beast' ? 'zarpazo' : h === 'takichi' ? 'tajoX' : h === 'aracnida' ? 'patas' : h === 'trelgon' ? 'mazo' : 'golpe', { ...pos, vol: ev.id === yo ? 1 : 0.8 });
        break;
      }
      case 'hit':
        if (ev.esc) { this.play('escudoGolpe', pos); break; }
        if (ev.t && ev.t === yo) this.play('dolor');
        else if (ev.s && ev.s === yo) this.play('acierto', pos);
        else this.play('impacto', pos);
        break;
      case 'cura': if (ev.id === yo && ev.v >= 15) this.play('cura'); break;   // la regeneración chica no suena
      case 'heal': this.play('sanar', pos); break;
      case 'boom': {
        const r = ev.r || 40, gr = Math.min(1.3, 0.6 + r / 120);
        const c = ev.c;
        this.play(c === 'piedra' ? 'golpeTierra' : c === 'rayo' ? 'chasquido' : c === 'verde' ? 'blop' : c === 'oro' ? 'boomOro' : 'explosion', { ...pos, vol: gr, clave: c || 'f' });
        break;
      }
      case 'ring': {
        const m = { musgo: 'escudo', vida: 'campanita', magia: 'brillo', rayo: 'zap', oro: 'poder', seda: 'hilo', fuego: 'fuego', acero: 'captura', grito: 'captura' };
        this.play(m[ev.c] || 'brillo', { ...pos, clave: ev.c });
        break;
      }
      case 'bolt': this.play(ev.c === 'rayo' || !ev.c ? 'rayo' : 'zap', { x: ev.x2, y: ev.y2 }); break;
      case 'tajo': this.play('sablazo', { x: ev.x1, y: ev.y1 }); break;
      case 'humo': this.play('humo', { ...pos, vol: ev.chico ? 0.5 : 1 }); break;
      case 'seda': this.play('hilo', { x: ev.x1, y: ev.y1 }); break;
      case 'mordida': this.play('mordida', pos); break;
      case 'poof': this.play(ev.c === 'hielo' ? 'hielo' : 'puf', { ...pos, clave: ev.c || '' }); break;
      case 'death': this.play('muerte', pos); break;
      case 'block': this.play('bloqueo', pos); break;
      // Trelgon (rama trelgon, 28-10)
      case 'mazazo': this.play('golpeTierra', { ...pos, vol: 1.3 }); break;
      case 'raiz': this.play('raices', pos); break;
      case 'escudoRoto': this.play('escudoRoto', pos); break;
      case 'txt': this.texto(ev); break;
    }
  }

  texto(ev) {
    const s = ev.s || '', pos = { x: ev.x, y: ev.y };
    if (ev.id && ev.id !== this.myId) return;
    if (s === 'ULTI LISTA') return this.play('ultiLista');
    if (s === 'SIN CARGAS' || s === 'SIN PRESA CERCA' || s === 'ENEMIGOS CERCA' || s === 'NO MIENTRAS CRECE' || s === 'MAXIMO DE ESQUELETOS' || s === 'MAXIMO DE TORRETAS') return this.play('error');
    if (s === 'ATURDIDO') return this.play('aturdido', pos);
    if (s === 'LENTO') return this.play('lento', pos);
    if (s === 'SILENCIO') return this.play('silencio', pos);
    if (s === '¡MINA!') return this.play('mina', pos);
    if (s === '¡BOMBA PEGADA!') return this.play('pegada', pos);
    if (s === '¡ATRAPADO!') return this.play('atrapado', pos);
    if (s === 'ENVENENADO') return this.play('veneno', pos);
    if (s === 'CORTADO') return this.play('error', pos);
    if (s === 'MARCADO') return this.play('marca', pos);
    if (s === 'SOBRECRECIMIENTO') return this.play('crecer', pos);
    if (s === 'JETPACK') return this.play('jet', pos);
    if (s === 'RECARGA -50%') return this.play('poder', pos);
    if (s === 'FESTIN +100') return this.play('sanar', pos);
    if (s === 'MAYHEM' || s === 'TORMENTA' || s === 'DANZA SILENCIOSA' || s === 'MANOS DE RAYO') return this.play('ulti', pos);
    this.play('blip', pos);
  }

  anuncio(s, tipo) {
    if (!this.listo()) return;
    const txt = String(s || '');
    if (/CUCKO/i.test(txt)) return this.play('cucko');
    if (tipo === 'kill') return this.play(this.nombre && txt.startsWith(this.nombre) ? 'miKill' : 'kill');
    this.play('fanfarria');
  }

  // ---------------------------------------------------------- lo que se ve en pantalla
  // Proyectiles y zonas nuevas, vida baja, morir y reaparecer.
  vista(view, myId) {
    this.myId = myId;
    if (!view || !this.ctx) return;
    const nuevosP = new Set();
    for (const p of view.projs) {
      const id = p.id !== undefined ? p.id : null;
      if (id === null) continue;
      nuevosP.add(id);
      if (!this.vistosP.has(id)) this.play('d_' + (p.spr || 'x'), { x: p.x, y: p.y, vol: p.owner === myId ? 1 : 0.75, clave: p.spr });
    }
    this.vistosP = nuevosP;
    const nuevosZ = new Set();
    for (const z of view.zones) {
      if (z.id === undefined) continue;
      nuevosZ.add(z.id);
      if (!this.vistosZ.has(z.id) && this.iniciado) this.play('z_' + z.kind, { x: z.x, y: z.y, clave: z.kind });
    }
    this.vistosZ = nuevosZ;
    this.iniciado = true;
    const me = view.players.find(p => p.id === myId);
    if (me) {
      const vivo = !!(me.flags & 1);
      if (this.prevVivo === false && vivo) this.play('reaparecer');
      this.prevVivo = vivo;
      const ahora = performance.now();
      if (vivo && me.mh && me.hp / me.mh < 0.25 && ahora - this.latido > 850) { this.latido = ahora; this.play('latido'); }
    }
  }

  reiniciar() { this.vistosP = new Set(); this.vistosZ = new Set(); this.iniciado = false; this.prevVivo = null; }
}

// ---------------------------------------------------------- recetas
// Cada receta recibe (s, o): s = Sonido, o.v = volumen 0..1, o.pan = izquierda/derecha.
const RECETAS = {
  // Interfaz
  ui:        { min: 30, fn: (s, o) => s.tono({ f: 880, dur: 0.045, vol: 0.08 * o.v }) },
  uiOk:      { fn: (s, o) => s.notas([660, 990], { vol: 0.09 * o.v, paso: 0.06, dur: 0.07 }) },
  cuenta:    { fn: (s, o) => s.tono({ f: 520, dur: 0.12, vol: 0.13 * o.v }) },
  pelear:    { fn: (s, o) => { s.notas([523, 659, 784], { vol: 0.12, paso: 0.06 }); s.tono({ f: 1047, dur: 0.3, vol: 0.12, d: 0.18 }); } },
  victoria:  { fn: (s) => { s.notas([523, 659, 784, 1047], { vol: 0.13, paso: 0.11, dur: 0.14 }); s.notas([784, 1047], { vol: 0.1, paso: 0.0, dur: 0.5, tipo: 'triangle' }); } },
  derrota:   { fn: (s) => s.notas([392, 330, 262, 196], { vol: 0.12, paso: 0.16, dur: 0.2, tipo: 'triangle' }) },
  error:     { min: 150, fn: (s, o) => { s.tono({ f: 140, dur: 0.12, vol: 0.12 * o.v, pan: o.pan }); s.tono({ f: 110, dur: 0.1, vol: 0.1 * o.v, pan: o.pan, d: 0.08 }); } },
  blip:      { min: 80, fn: (s, o) => s.tono({ f: 760, f2: 980, dur: 0.06, vol: 0.06 * o.v, pan: o.pan }) },

  // Golpes cuerpo a cuerpo
  golpe:     { min: 50, fn: (s, o) => s.ruido({ dur: 0.12, f: 2600, f2: 700, q: 1.2, vol: 0.22 * o.v, pan: o.pan }) },
  zarpazo:   { min: 60, fn: (s, o) => {
    for (let i = 0; i < 3; i++) s.ruido({ dur: 0.09, f: 1800, f2: 500, q: 1.5, vol: 0.2 * o.v, pan: o.pan, d: i * 0.03 });
    s.tono({ f: 120, f2: 70, dur: 0.14, tipo: 'sawtooth', vol: 0.07 * o.v, pan: o.pan });
  } },
  tajoX:     { min: 60, fn: (s, o) => {
    s.ruido({ dur: 0.1, filtro: 'highpass', f: 4000, vol: 0.14 * o.v, pan: o.pan });
    s.tono({ f: 2400, f2: 1600, dur: 0.08, vol: 0.05 * o.v, pan: o.pan });
    s.ruido({ dur: 0.1, filtro: 'highpass', f: 3500, vol: 0.12 * o.v, pan: o.pan, d: 0.05 });
  } },
  patas:     { min: 60, fn: (s, o) => { s.ruido({ dur: 0.035, f: 3200, q: 6, vol: 0.3 * o.v, pan: o.pan }); s.ruido({ dur: 0.035, f: 2600, q: 6, vol: 0.3 * o.v, pan: o.pan, d: 0.07 }); } },

  // Impactos
  impacto:   { min: 45, fn: (s, o) => s.ruido({ dur: 0.05, f: 1400, q: 2, vol: 0.1 * o.v, pan: o.pan }) },
  acierto:   { min: 45, fn: (s, o) => { s.tono({ f: 900, f2: 600, dur: 0.05, vol: 0.1 * o.v, pan: o.pan }); s.ruido({ dur: 0.04, f: 1800, q: 2, vol: 0.12 * o.v, pan: o.pan }); } },
  dolor:     { min: 90, fn: (s) => { s.tono({ f: 240, f2: 110, dur: 0.12, vol: 0.16 }); s.ruido({ dur: 0.08, filtro: 'lowpass', f: 900, vol: 0.18 }); } },
  bloqueo:   { fn: (s, o) => { s.tono({ f: 1500, dur: 0.06, vol: 0.1 * o.v, pan: o.pan }); s.tono({ f: 2300, dur: 0.08, vol: 0.07 * o.v, pan: o.pan, d: 0.02 }); } },
  muerte:    { min: 100, fn: (s, o) => { s.tono({ f: 330, f2: 60, dur: 0.5, tipo: 'sawtooth', vol: 0.12 * o.v, pan: o.pan }); s.ruido({ dur: 0.4, filtro: 'lowpass', f: 1200, f2: 150, vol: 0.2 * o.v, pan: o.pan }); } },
  latido:    { min: 500, fn: (s) => { s.tono({ f: 70, f2: 45, dur: 0.12, tipo: 'sine', vol: 0.35 }); s.tono({ f: 65, f2: 42, dur: 0.12, tipo: 'sine', vol: 0.25, d: 0.17 }); } },
  reaparecer:{ fn: (s) => s.notas([392, 523, 659, 784], { vol: 0.1, paso: 0.06, tipo: 'triangle' }) },

  // Curas y buffs
  cura:      { min: 250, fn: (s) => s.notas([784, 1047], { vol: 0.07, paso: 0.07, tipo: 'sine', dur: 0.15 }) },
  sanar:     { min: 200, fn: (s, o) => s.notas([523, 659, 784], { vol: 0.08 * o.v, paso: 0.06, tipo: 'sine', dur: 0.18, pan: o.pan }) },
  // Pulso de curación (orbe y círculo de Monh): suave porque se repite seguido
  campanita: { min: 400, fn: (s, o) => s.tono({ f: 1047, dur: 0.18, tipo: 'sine', vol: 0.045 * o.v, pan: o.pan }) },
  brillo:    { min: 150, fn: (s, o) => { s.tono({ f: 600, f2: 1300, dur: 0.3, tipo: 'sine', vol: 0.1 * o.v, pan: o.pan }); s.tono({ f: 900, f2: 1900, dur: 0.3, tipo: 'triangle', vol: 0.06 * o.v, pan: o.pan, d: 0.04 }); } },
  poder:     { fn: (s, o) => s.notas([392, 523, 659, 1047], { vol: 0.1 * o.v, paso: 0.05, pan: o.pan }) },
  ulti:      { min: 200, fn: (s, o) => {
    s.ruido({ dur: 0.5, f: 300, f2: 3000, q: 1.5, vol: 0.18 * o.v, pan: o.pan });
    s.tono({ f: 110, f2: 220, dur: 0.45, tipo: 'sawtooth', vol: 0.1 * o.v, pan: o.pan });
    s.tono({ f: 165, f2: 330, dur: 0.45, tipo: 'square', vol: 0.06 * o.v, pan: o.pan });
  } },
  ultiLista: { min: 500, fn: (s) => s.notas([523, 659, 784, 1047], { vol: 0.1, paso: 0.07, dur: 0.1 }) },

  // Estados
  aturdido:  { fn: (s, o) => { s.tono({ f: 300, f2: 120, dur: 0.1, vol: 0.12 * o.v, pan: o.pan }); s.notas([1400, 1700, 1400, 1700], { tipo: 'sine', vol: 0.05 * o.v, paso: 0.08, dur: 0.07, pan: o.pan }); } },
  lento:     { fn: (s, o) => s.tono({ f: 500, f2: 180, dur: 0.3, tipo: 'triangle', vol: 0.08 * o.v, pan: o.pan }) },
  silencio:  { fn: (s, o) => s.ruido({ dur: 0.35, filtro: 'lowpass', f: 700, f2: 150, vol: 0.15 * o.v, pan: o.pan }) },
  veneno:    { fn: (s, o) => { for (let i = 0; i < 3; i++) s.tono({ f: 300 + i * 120, f2: 600 + i * 150, dur: 0.06, tipo: 'sine', vol: 0.08 * o.v, pan: o.pan, d: i * 0.07 }); } },
  marca:     { fn: (s, o) => s.tono({ f: 1320, dur: 0.15, tipo: 'triangle', vol: 0.08 * o.v, pan: o.pan }) },

  // Áreas y explosiones
  explosion: { min: 70, fn: (s, o) => { s.ruido({ dur: 0.45, filtro: 'lowpass', f: 1600, f2: 120, vol: 0.32 * o.v, pan: o.pan }); s.tono({ f: 80, f2: 30, dur: 0.35, tipo: 'sine', vol: 0.3 * o.v, pan: o.pan }); } },
  golpeTierra:{ min: 60, fn: (s, o) => { s.ruido({ dur: 0.22, filtro: 'lowpass', f: 500, f2: 120, vol: 0.3 * o.v, pan: o.pan }); s.tono({ f: 90, f2: 45, dur: 0.18, tipo: 'sine', vol: 0.25 * o.v, pan: o.pan }); } },
  chasquido: { min: 60, fn: (s, o) => { s.ruido({ dur: 0.18, filtro: 'highpass', f: 2200, vol: 0.2 * o.v, pan: o.pan }); s.ruido({ dur: 0.3, filtro: 'lowpass', f: 400, vol: 0.15 * o.v, pan: o.pan, d: 0.03 }); } },
  blop:      { min: 60, fn: (s, o) => s.tono({ f: 320, f2: 90, dur: 0.16, tipo: 'sine', vol: 0.2 * o.v, pan: o.pan }) },
  boomOro:   { fn: (s, o) => { s.ruido({ dur: 0.3, filtro: 'lowpass', f: 1400, f2: 200, vol: 0.25 * o.v, pan: o.pan }); s.tono({ f: 784, dur: 0.4, tipo: 'triangle', vol: 0.08 * o.v, pan: o.pan }); } },
  zap:       { min: 60, fn: (s, o) => { s.tono({ f: 1300, f2: 300, dur: 0.12, vol: 0.09 * o.v, pan: o.pan }); s.ruido({ dur: 0.1, f: 3000, q: 2, vol: 0.12 * o.v, pan: o.pan }); } },
  rayo:      { min: 70, fn: (s, o) => {
    for (let i = 0; i < 3; i++) s.ruido({ dur: 0.06, filtro: 'highpass', f: 1800, vol: 0.22 * o.v, pan: o.pan, d: i * 0.045 });
    s.ruido({ dur: 0.5, filtro: 'lowpass', f: 300, f2: 60, vol: 0.2 * o.v, pan: o.pan, d: 0.05 });
  } },
  sablazo:   { fn: (s, o) => { s.ruido({ dur: 0.28, filtro: 'highpass', f: 3000, vol: 0.2 * o.v, pan: o.pan }); s.tono({ f: 2200, f2: 500, dur: 0.22, vol: 0.07 * o.v, pan: o.pan }); } },
  humo:      { fn: (s, o) => s.ruido({ dur: 0.55, filtro: 'lowpass', f: 900, f2: 150, vol: 0.25 * o.v, pan: o.pan }) },
  hilo:      { min: 80, fn: (s, o) => s.tono({ f: 400, f2: 1700, dur: 0.12, tipo: 'sine', vol: 0.12 * o.v, pan: o.pan }) },
  mordida:   { fn: (s, o) => { s.ruido({ dur: 0.07, f: 700, q: 2, vol: 0.3 * o.v, pan: o.pan }); s.ruido({ dur: 0.07, f: 500, q: 2, vol: 0.3 * o.v, pan: o.pan, d: 0.09 }); s.tono({ f: 160, f2: 90, dur: 0.15, tipo: 'sawtooth', vol: 0.08 * o.v, pan: o.pan }); } },
  puf:       { min: 60, fn: (s, o) => s.ruido({ dur: 0.18, filtro: 'lowpass', f: 1200, f2: 200, vol: 0.16 * o.v, pan: o.pan }) },
  hielo:     { fn: (s, o) => { s.ruido({ dur: 0.3, filtro: 'highpass', f: 5000, vol: 0.18 * o.v, pan: o.pan }); s.notas([2093, 1760, 2349], { tipo: 'triangle', vol: 0.05 * o.v, paso: 0.04, dur: 0.12, pan: o.pan }); } },
  fuego:     { fn: (s, o) => s.ruido({ dur: 0.4, filtro: 'lowpass', f: 500, f2: 2000, vol: 0.2 * o.v, pan: o.pan }) },
  captura:   { min: 400, fn: (s, o) => s.notas([659, 880], { tipo: 'triangle', vol: 0.08 * o.v, paso: 0.08, pan: o.pan }) },
  mina:      { fn: (s, o) => { s.tono({ f: 1200, dur: 0.05, vol: 0.12 * o.v, pan: o.pan }); s.tono({ f: 1200, dur: 0.05, vol: 0.12 * o.v, pan: o.pan, d: 0.09 }); } },
  pegada:    { fn: (s, o) => { for (let i = 0; i < 4; i++) s.tono({ f: 1000, dur: 0.03, vol: 0.1 * o.v, pan: o.pan, d: i * 0.12 }); } },
  atrapado:  { fn: (s, o) => { s.tono({ f: 1600, f2: 300, dur: 0.18, tipo: 'sine', vol: 0.14 * o.v, pan: o.pan }); s.ruido({ dur: 0.08, filtro: 'lowpass', f: 600, vol: 0.2 * o.v, pan: o.pan, d: 0.15 }); } },
  kill:      { min: 200, fn: (s) => s.notas([880, 1175], { vol: 0.07, paso: 0.07 }) },
  miKill:    { min: 200, fn: (s) => s.notas([784, 988, 1319], { vol: 0.11, paso: 0.07, dur: 0.11 }) },
  fanfarria: { min: 400, fn: (s) => s.notas([523, 784, 1047], { vol: 0.1, paso: 0.09, dur: 0.14, tipo: 'triangle' }) },
  cucko:     { min: 1000, fn: (s) => {
    s.tono({ f: 1500, f2: 900, dur: 0.3, tipo: 'sawtooth', vol: 0.12 });
    s.tono({ f: 1700, f2: 800, dur: 0.4, tipo: 'square', vol: 0.08, d: 0.25 });
    s.ruido({ dur: 0.6, filtro: 'lowpass', f: 400, vol: 0.2, d: 0.1 });
  } },

  // Biteroi: jetpack
  jet:         { fn: (s, o) => { s.ruido({ dur: 2, filtro: 'bandpass', f: 500, f2: 1600, q: 0.8, vol: 0.18 * o.v, pan: o.pan, at: 0.08 }); s.tono({ f: 90, f2: 160, dur: 1.8, tipo: 'sawtooth', vol: 0.05 * o.v, pan: o.pan }); } },
  z_bombaJet:  { min: 60, fn: (s, o) => s.tono({ f: 900, f2: 400, dur: 0.18, tipo: 'square', vol: 0.06 * o.v, pan: o.pan }) },
  // Trelgon
  mazo:        { min: 60, fn: (s, o) => { s.ruido({ dur: 0.14, f: 900, f2: 300, q: 1, vol: 0.2 * o.v, pan: o.pan }); s.tono({ f: 110, f2: 50, dur: 0.16, tipo: 'sine', vol: 0.28 * o.v, pan: o.pan, d: 0.05 }); } },
  escudo:      { fn: (s, o) => { s.notas([392, 523, 659], { tipo: 'triangle', vol: 0.09 * o.v, paso: 0.05, dur: 0.18, pan: o.pan }); s.ruido({ dur: 0.3, filtro: 'lowpass', f: 700, vol: 0.12 * o.v, pan: o.pan }); } },
  escudoGolpe: { min: 60, fn: (s, o) => s.tono({ f: 300, f2: 220, dur: 0.07, tipo: 'triangle', vol: 0.1 * o.v, pan: o.pan }) },
  escudoRoto:  { fn: (s, o) => { s.ruido({ dur: 0.25, filtro: 'highpass', f: 1800, vol: 0.18 * o.v, pan: o.pan }); s.tono({ f: 500, f2: 150, dur: 0.25, tipo: 'triangle', vol: 0.1 * o.v, pan: o.pan }); } },
  raices:      { fn: (s, o) => { for (let i = 0; i < 3; i++) s.ruido({ dur: 0.08, f: 400 + i * 150, q: 4, vol: 0.25 * o.v, pan: o.pan, d: i * 0.06 }); s.tono({ f: 90, f2: 60, dur: 0.3, tipo: 'sawtooth', vol: 0.08 * o.v, pan: o.pan }); } },
  crecer:      { fn: (s, o) => { s.tono({ f: 60, f2: 140, dur: 0.7, tipo: 'sawtooth', vol: 0.14 * o.v, pan: o.pan }); s.ruido({ dur: 0.7, filtro: 'lowpass', f: 200, f2: 900, vol: 0.2 * o.v, pan: o.pan }); s.notas([196, 262, 392], { tipo: 'square', vol: 0.06 * o.v, paso: 0.15, dur: 0.2, pan: o.pan }); } },

  // Disparos (al aparecer un proyectil), por sprite
  d_flecha:        { min: 50, fn: (s, o) => { s.tono({ f: 900, f2: 320, dur: 0.08, tipo: 'triangle', vol: 0.14 * o.v, pan: o.pan }); s.ruido({ dur: 0.05, filtro: 'highpass', f: 3000, vol: 0.06 * o.v, pan: o.pan }); } },
  d_virote:        { min: 50, fn: (s, o) => s.tono({ f: 1100, f2: 450, dur: 0.07, tipo: 'triangle', vol: 0.1 * o.v, pan: o.pan }) },
  d_flechaBosque:  { fn: (s, o) => { s.tono({ f: 600, f2: 1500, dur: 0.22, tipo: 'triangle', vol: 0.16 * o.v, pan: o.pan }); s.tono({ f: 1200, f2: 2400, dur: 0.2, tipo: 'sine', vol: 0.06 * o.v, pan: o.pan, d: 0.03 }); } },
  d_sombra:        { min: 50, fn: (s, o) => { s.tono({ f: 320, f2: 160, dur: 0.18, tipo: 'sine', vol: 0.14 * o.v, pan: o.pan }); s.tono({ f: 330, f2: 170, dur: 0.18, tipo: 'triangle', vol: 0.06 * o.v, pan: o.pan }); } },
  d_orbe:          { min: 50, fn: (s, o) => s.tono({ f: 520, f2: 780, dur: 0.12, tipo: 'sine', vol: 0.12 * o.v, pan: o.pan }) },
  d_orbeFuego:     { min: 50, fn: (s, o) => { s.ruido({ dur: 0.2, filtro: 'lowpass', f: 600, f2: 1600, vol: 0.18 * o.v, pan: o.pan }); s.tono({ f: 140, f2: 90, dur: 0.15, tipo: 'sine', vol: 0.1 * o.v, pan: o.pan }); } },
  d_bolaFuego:     { fn: (s, o) => { s.ruido({ dur: 0.35, filtro: 'lowpass', f: 400, f2: 2000, vol: 0.26 * o.v, pan: o.pan }); s.tono({ f: 110, f2: 70, dur: 0.3, tipo: 'sawtooth', vol: 0.08 * o.v, pan: o.pan }); } },
  d_rayoBola:      { min: 50, fn: (s, o) => { s.tono({ f: 1400, f2: 500, dur: 0.09, vol: 0.08 * o.v, pan: o.pan }); s.ruido({ dur: 0.06, f: 3500, q: 3, vol: 0.1 * o.v, pan: o.pan }); } },
  d_rayoBolaCargada:{ min: 50, fn: (s, o) => { s.tono({ f: 1800, f2: 400, dur: 0.12, vol: 0.1 * o.v, pan: o.pan }); s.ruido({ dur: 0.1, filtro: 'highpass', f: 2500, vol: 0.14 * o.v, pan: o.pan }); } },
  d_trueno:        { fn: (s, o) => { s.ruido({ dur: 0.25, f: 2800, q: 1, vol: 0.22 * o.v, pan: o.pan }); s.tono({ f: 90, f2: 50, dur: 0.25, tipo: 'square', vol: 0.08 * o.v, pan: o.pan }); } },
  d_piedra:        { min: 60, fn: (s, o) => s.ruido({ dur: 0.1, filtro: 'lowpass', f: 500, vol: 0.15 * o.v, pan: o.pan }) },
  d_rocaGrande:    { fn: (s, o) => { s.ruido({ dur: 0.2, filtro: 'lowpass', f: 400, f2: 900, vol: 0.22 * o.v, pan: o.pan }); s.tono({ f: 90, f2: 55, dur: 0.2, tipo: 'sine', vol: 0.2 * o.v, pan: o.pan }); } },
  d_telaGancho:    { fn: (s, o) => s.tono({ f: 350, f2: 1800, dur: 0.15, tipo: 'sine', vol: 0.14 * o.v, pan: o.pan }) },
  d_x:             { min: 60, fn: (s, o) => s.ruido({ dur: 0.07, f: 1500, q: 1.5, vol: 0.1 * o.v, pan: o.pan }) },

  // Zonas que aparecen
  z_bomba:       { min: 60, fn: (s, o) => s.tono({ f: 300, f2: 800, dur: 0.18, tipo: 'square', vol: 0.07 * o.v, pan: o.pan }) },
  z_mina:        { fn: (s, o) => s.tono({ f: 900, dur: 0.05, vol: 0.08 * o.v, pan: o.pan }) },
  z_circuloVida: { fn: (s, o) => s.notas([523, 784], { tipo: 'sine', vol: 0.08 * o.v, paso: 0.08, dur: 0.2, pan: o.pan }) },
  z_orbeVida:    { fn: (s, o) => s.tono({ f: 660, f2: 990, dur: 0.25, tipo: 'sine', vol: 0.1 * o.v, pan: o.pan }) },
  z_nubeTormenta:{ fn: (s, o) => s.ruido({ dur: 1.0, filtro: 'lowpass', f: 250, vol: 0.25 * o.v, pan: o.pan, at: 0.15 }) },
  z_tela:        { fn: (s, o) => { s.tono({ f: 300, f2: 1200, dur: 0.15, tipo: 'sine', vol: 0.1 * o.v, pan: o.pan }); s.tono({ f: 400, f2: 1500, dur: 0.15, tipo: 'sine', vol: 0.08 * o.v, pan: o.pan, d: 0.1 }); } },
  z_clon:        { min: 150, fn: (s, o) => s.tono({ f: 900, f2: 300, dur: 0.15, tipo: 'triangle', vol: 0.06 * o.v, pan: o.pan }) },
  z_tajo:        { fn: (s, o) => s.tono({ f: 250, f2: 900, dur: 0.6, tipo: 'sawtooth', vol: 0.06 * o.v, pan: o.pan }) },
};

const sonido = new Sonido();
