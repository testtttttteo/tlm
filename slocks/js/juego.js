// ---------- Reglas de la cuenta ----------
const VIDAS_MAX = 5, MINUTOS_POR_VIDA = 30;

// ---------- Pantalla ----------
const cv = document.getElementById('juego'); let g = cv.getContext('2d');
let W = 180, H = 320, escala = 2, x0 = 0;
// det: pixeles reales por pixel fino. fino: dentro de la grilla, pixeles reales por unidad de dibujo (cada casilla mide 16); afuera, 0.
let det = 1, fino = 0, CEL = 8, VENTANA = 160, ANCHO = 170;
function medir() {
  const d = window.devicePixelRatio || 1, w = innerWidth * d, h = innerHeight * d;
  escala = Math.max(1, Math.floor(Math.min(w / 360, h / 600)));
  W = Math.ceil(w / escala / 2); H = Math.ceil(h / escala / 2); x0 = (W - 180) >> 1;
  det = escala <= 3 || escala % 2 && escala % 3 ? escala : escala % 2 ? 3 : escala / 2;
  // La grilla crece todo lo que quepa, siempre en pixeles enteros.
  CEL = [16, 14, 12, 10].find(c => H >= 312 + 20 * (c - 8) && W >= 20 * c + 24) || 8; VENTANA = CEL * 20; ANCHO = VENTANA + 10;
  cv.width = W * 2 * det; cv.height = H * 2 * det; cv.style.width = W * 2 * escala / d + 'px'; cv.style.height = H * 2 * escala / d + 'px';
  g.setTransform(2 * det, 0, 0, 2 * det, 0, 0); // la interfaz se dibuja en pixeles dobles; la grilla, en pixeles finos
  g.imageSmoothingEnabled = false;
}
addEventListener('resize', medir);

const R = (x, y, w, h, c) => { g.fillStyle = c;
  if (fino) { const a = Math.round(x * fino), b = Math.round(y * fino); g.fillRect(a / fino, b / fino, Math.max(1, Math.round((x + w) * fino) - a) / fino, Math.max(1, Math.round((y + h) * fino) - b) / fino); return; }
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const TILDE = { 'Á':'A', 'É':'E', 'Í':'I', 'Ó':'O', 'Ú':'U', 'Ñ':'N' };
const cacheTexto = new Map();
// Texto de pixeles. al: 0 izquierda, 1 centro, 2 derecha. borde: color de contorno.
function T(s, x, y, color, { e = 1, al = 0, borde, grueso = 1 } = {}) {
  s = String(s).toUpperCase();
  const f = fino || 1, e0 = e; if (fino) { e = Math.max(1, Math.round(e * fino)); grueso = Math.max(1, Math.round(grueso * e / e0)); }
  const id = s + color + e + borde + grueso;
  let c = cacheTexto.get(id);
  if (!c) {
    if (cacheTexto.size > 400) cacheTexto.clear();
    c = lienzo((s.length * 6 + 1) * e, 11 * e);
    const q = c.getContext('2d');
    const pinta = (dx, dy, col) => {
      q.fillStyle = col;
      [...s].forEach((ch, i) => {
        const p = (a, b) => q.fillRect((i * 6 + 1 + a) * e + dx, (b + 3) * e + dy, e, e);
        (LETRAS[TILDE[ch] || ch] || []).forEach((bits, a) => { for (let b = 0; b < 8; b++) if (bits >> b & 1) p(a, b); });
        if (ch === 'Ñ') [[0, -2], [1, -3], [2, -3], [3, -2], [4, -3]].forEach(v => p(...v)); else if (TILDE[ch]) p(3, -3), p(2, -2);
      });
    };
    if (borde) for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1],[1,-1],[-1,-1]]) pinta(dx * grueso, dy * grueso, borde);
    pinta(0, 0, color);
    cacheTexto.set(id, c);
  }
  const an = (s.length * 6 - 1) * e;
  g.drawImage(c, (Math.round(x * f - (al === 1 ? an / 2 : al === 2 ? an : 0)) - e) / f, (Math.round(y * f) - 3 * e) / f, c.width / f, c.height / f);
}
const S = (n, x, y, e = 1) => FORMAS[n] ? icono(n, x, y, 16 * e) : g.drawImage(sprite(n, e), Math.round(x), Math.round(y));
const ROTULO = n => n === 'multi' ? 'X' + (2 + (N?.multiBase || 0)) : n === 'extra' ? '+' + AJUSTES.rollsGratis : '';
const icono = (n, x, y, u) => g.drawImage(arte(n, u * 2, ROTULO(n)), Math.round(x), Math.round(y), u, u);
// Dibujo grande y centrado dentro de la grilla. e: 1 equivale a una casilla.
function grande(n, cx, cy, e) {
  if (!FORMAS[n]) { const im = sprite(n); g.drawImage(im, Math.round(cx - im.width * e / 2), Math.round(cy - im.height * e / 2), im.width * e, im.height * e); return; }
  const px = Math.max(1, Math.round(fino)) * (e > 2 ? 2 : 1), n2 = Math.max(16, Math.min(64, Math.round(16 * e * fino / px))), t = n2 * px / fino;
  g.drawImage(arte(n, n2, ROTULO(n)), Math.round((cx - t / 2) * fino) / fino, Math.round((cy - t / 2) * fino) / fino, t, t);
}

// ---------- Sonido ----------
let audio;
function nota(f, dur = .08, cuando = 0, tipo = 'square', vol = .05, f2) {
  if (!cuenta.sonido) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime + cuando, o = audio.createOscillator(), v = audio.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(v).connect(audio.destination); o.start(t); o.stop(t + dur);
  } catch { /* sin audio se juega igual */ }
}
const SON = {
  boton: () => nota(520, .05), palanca: () => { nota(180, .12, 0, 'square', .07, 70); nota(90, .08, .08, 'triangle', .1); },
  giro: () => nota(300, .02, 0, 'square', .015), freno: c => nota(140 + c * 8, .06, 0, 'triangle', .14, 80),
  premio: () => [523, 659, 784].forEach((f, i) => nota(f, .1, i * .07)),
  grande: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, .13, i * .08, 'square', .06)),
  bonus: () => [660, 880, 1320].forEach((f, i) => nota(f, .09, i * .06, 'triangle', .12)),
  multi: () => [330, 494, 659, 988].forEach((f, i) => nota(f, .12, i * .05, 'square', .07)),
  // una nota por grupo, cada una mas aguda, y cada cascada parte mas arriba
  cascada: (i, n) => { for (let k = 0; k < Math.min(n, 9); k++) nota(392 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19][k] / 12) * 1.06 ** Math.min(i * 2, 12), .09, k * .045); },
  hit: i => { nota(260 * 1.06 ** Math.min(i, 26), .1, 0, 'square', .06); nota(80, .07, 0, 'triangle', .14, 45); },
  objetivo: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, .14, i * .08, 'square', .06)), no: () => nota(150, .12, 0, 'square', .05, 90),
  compra: () => [880, 1175, 1568].forEach((f, i) => nota(f, .08, i * .06)),
  ganar: () => [523, 523, 523, 698, 880, 784, 698, 880, 1047].forEach((f, i) => nota(f, .16, i * .11, 'square', .06)),
  perder: () => [392, 349, 311, 262].forEach((f, i) => nota(f, .22, i * .2, 'triangle', .12)),
};
const vibrar = p => { if (cuenta.sonido) try { navigator.vibrate?.(p); } catch { /* no disponible */ } };

// Musica: dos voces en bucle de 64 pasos. Se programa un poco por adelantado y se acelera con el turbo.
const BAJO = [131, 131, 98, 98, 110, 110, 87, 98], ACORDES = [[523, 659, 784], [494, 587, 784], [440, 523, 659], [440, 523, 698]];
const MELODIA = '0.1.2.1.0.2.1...1.2.1.0.2...1...0.2.1.0.1.2.2...2.1.0.1.0...2...';
const musica = { paso: 0, sigue: 0 };
function tocarMusica() {
  if (!audio || audio.state !== 'running' || !cuenta.sonido || document.hidden || pantalla !== 'nivel' || fase === 'oneshot' || fase === 'fin') { musica.sigue = 0; return; }
  const turbo = turboAhora().activo, dur = turbo ? .085 : .145, ya = audio.currentTime;
  if (musica.sigue < ya) musica.sigue = ya + .03;
  while (musica.sigue < ya + .15) {
    const i = musica.paso++ % 64, en = musica.sigue - ya, ac = ACORDES[i >> 4], m = MELODIA[i], sube = turbo ? 1.122 : 1;
    if (i % 4 === 0) nota(BAJO[i >> 3] * sube, dur * 2.4, en, 'triangle', .07);
    if (turbo && i % 4 === 2) nota(BAJO[i >> 3] * 2 * sube, dur, en, 'triangle', .05);
    if (m !== '.') nota(ac[m] * sube, dur * 1.6, en, 'square', .014);
    musica.sigue += dur;
  }
}

// ---------- Cuenta guardada ----------
// Subir VERSION borra lo guardado en todos los dispositivos y parte de cero.
const VERSION = 5;
const cuentaNueva = () => ({ version: VERSION, record: 1, vidas: VIDAS_MAX, desde: 0, sonido: true, run: null, diamantes: 0, avatares: ['mago'], avatar: 'mago' });
const cuenta = cuentaNueva();
const guardar = () => { try { localStorage.setItem('slocks', JSON.stringify(cuenta)); } catch { /* modo privado */ } };
function vidasAlDia() {
  const paso = MINUTOS_POR_VIDA * 60000, ahora = Date.now();
  while (cuenta.vidas < VIDAS_MAX && ahora - cuenta.desde >= paso) { cuenta.vidas++; cuenta.desde += paso; guardar(); }
  return cuenta.vidas;
}
function proximaVida() {
  const s = Math.max(0, Math.ceil((cuenta.desde + MINUTOS_POR_VIDA * 60000 - Date.now()) / 1000));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function quitarVida() {
  if (cuenta.vidas >= VIDAS_MAX) cuenta.desde = Date.now();
  cuenta.vidas = Math.max(0, cuenta.vidas - 1);
}

// ---------- Estado del juego ----------
let pantalla = 'inicio', panel = null, tPanel = 0;
let N = objetivo(1), fase = 'listo', reloj = 0, tFase = 0;
let grilla = [], giro = null, paso = null, nPaso = 0, show = null, forzar = null, transicion = null, nEvento = 0, signo = null, animo = { cara: 'normal', hasta: 0, frase: '' }, ultimo = null, auto = false, visibles = 0, sacudida = 0;
let particulas = [], flotantes = [], rayos = [], chispas = [], bastonEn = { x: 0, y: 0 };
const pal = { v: 0, vel: 0, tomada: false, y: 0, v0: 0, sola: false, movio: false };
const calma = matchMedia('(prefers-reduced-motion: reduce)');
const partida = () => cuenta.run;
const decir = s => { document.getElementById('aviso').textContent = s; };

function abrirPanel(tipo) { panel = tipo; tPanel = reloj; }
function empezar() {
  if (vidasAlDia() < 1) return abrirPanel('vidas');
  cuenta.run = { ...nuevaRun(), recordAntes: cuenta.record }; guardar(); montar();
}
function montar() {
  const p = partida();
  p.turbo ??= 0; p.turboQueda ??= 0; if (p.compras.barato) { p.compras.manzana = p.compras.barato; delete p.compras.barato; } // runs guardadas antes
  if (p.balance !== 3) { // run guardada con la tienda anterior: devuelve lo gastado en mejoras de eventos que ya no existen
    for (const id of Object.keys(AJUSTES.eventos)) { const n = p.compras[id] || 0; p.monedas += n * (n + 1) / 2; delete p.compras[id]; }
    p.balance = 3;
  }
  pasarObjetivos(p);
  N = objetivo(p.k, p.compras); pantalla = 'nivel'; panel = null; fase = 'listo'; tFase = reloj; giro = ultimo = paso = show = transicion = forzar = signo = null; auto = false;
  visibles = p.creditos; particulas = []; flotantes = []; rayos = []; pal.v = pal.vel = 0; pal.tomada = pal.sola = false;
  grilla = sortearGrilla(N);
  hablar('normal', '¡VAMOS!', 2500);
  decir(`Objetivo ${N.k}. Meta ${N.meta} créditos, ${p.rolls} rolls.`);
  if (terminoRun(p)) terminar();
}
// Pasa al siguiente objetivo sin detener el juego: cambia el escenario mientras ya se puede volver a tirar.
function cambiarObjetivo(n) {
  const p = partida();
  transicion = { t0: reloj, de: N.fondo };
  N = objetivo(p.k, p.compras); visibles = 0; cuenta.record = Math.max(cuenta.record, p.k);
  [['OBJETIVO ' + p.k, P.pergamino2], [`+${n * AJUSTES.rollsPorObjetivo} ROLLS`, P.bosque2], [`+${n * AJUSTES.monedasObjetivo} MONEDA${n * AJUSTES.monedasObjetivo > 1 ? 'S' : ''}`, P.oro2]]
    .forEach(([t, color], fila) => flotantes.push({ t0: reloj, s: t, color, bonus: true, fila, dura: 1700 }));
  hablar('feliz', Object.keys(AJUSTES.tienda).some(id => { const v = precio(id, p.compras); return v !== null && v <= p.monedas; }) ? '¡A LA TIENDA!' : '¡SIGAMOS!', 1600); SON.objetivo(); vibrar([30, 40, 80]); monedas(25);
  decir(`Objetivo ${p.k}. Meta ${N.meta}. Tienes ${p.rolls} rolls y ${p.monedas} monedas.`);
}
function hablar(cara, frase, ms = 1400) { animo = { cara, frase, hasta: reloj + ms }; }
// El roll ya esta resuelto cuando empieza a girar: hasta que termina, la pantalla usa el turbo de antes.
let turboAntes = null;
const turboAhora = () => { const p = partida(); return turboAntes && ['girando', 'pago', 'evento', 'caida', 'oneshot'].includes(fase) ? turboAntes : { activo: !!p?.turboActivo, lleno: p?.turbo || 0, queda: p?.turboQueda || 0 }; };
// DEMO: truco para probar. 50 toques seguidos al mago dejan el one shot en 50% por roll. Al salir el one shot (o terminar la run) vuelve a la chance normal.
// Para quitarlo: borrar TRUCO, tocarMago y las tres lineas marcadas DEMO que los usan.
const TRUCO = { toques: 50, pausa: 1500, chance: .5 };
let toques = 0, ultimoToque = 0;
function tocarMago() {
  const p = partida(), ya = performance.now(); if (!p || p.truco || panel) return;
  toques = ya - ultimoToque < TRUCO.pausa ? toques + 1 : 1; ultimoToque = ya;
  if (toques < TRUCO.toques) { if (toques % 10 === 0) { nota(300 + toques * 12, .08); hablar('feliz', String(TRUCO.toques - toques), 900); } return; }
  toques = 0; p.truco = true; guardar(); SON.ganar(); vibrar([60, 40, 60, 40, 200]); monedas(60);
  hablar('feliz', '¡50%!', 3500); flotantes.push({ t0: reloj, s: '¡TRUCO 50%!', color: P.oro2, bonus: true, fila: 1, dura: 2200 });
}
const pausado = () => panel && panel !== 'tienda' && panel !== 'menu'; // el menu y la tienda no frenan el auto roll
function tirar() {
  const p = partida();
  if (fase !== 'listo' || pausado() || pantalla !== 'nivel' || terminoRun(p)) return false;
  const vieja = grilla, rapido = auto || p.gratis > 0 || calma.matches;
  // El resultado queda guardado al tirar: recargar la pagina no permite repetir el roll.
 { const p = partida(); turboAntes = { activo: !!p.turboActivo, lleno: p.turbo, queda: p.turboQueda }; }
   if (p.truco && !forzar && azar() < TRUCO.chance) forzar = 'siete'; // DEMO
  ultimo = jugar(N, p, azar, AJUSTES, forzar); if (ultimo.oneShot) p.truco = false; /* DEMO */ forzar = null; paso = null; grilla = ultimo.inicial;
  if (ultimo.vidas) cuenta.vidas = Math.min(VIDAS_MAX, vidasAlDia() + ultimo.vidas);
  guardar();
  // Los grupos aparecen de menor a mayor; los raros al final.
  for (const q of ultimo.pasos) q.grupos.sort((a, b) => a.raro - b.raro || a.pago - b.pago);
  const dur = Array.from({ length: LADO }, (_, c) => rapido ? 260 + c * 16 : 500 + c * 42);
  giro = { t0: reloj, dur, frenado: dur.map(() => false), tiras: dur.map((d, c) => {
    const col = g => Array.from({ length: LADO }, (_, f) => g[f * LADO + c]);
    return [sortearPieza(N, { frio: 1 }, [], azar), ...col(grilla), ...Array.from({ length: Math.round(d / 22) }, () => sortearPieza(N, { frio: 1 }, [], azar)), ...col(vieja)];
  }) };
  fase = 'girando'; tFase = reloj; SON.palanca(); vibrar(25);
  return true;
}
const veloz = () => auto || ultimo.eraGratis;
// Muestra los grupos de una cascada. La primera (0) es la grilla tal como cayo.
function mostrarPaso(i) {
  nPaso = i; paso = ultimo.pasos[i]; grilla = paso.grilla; fase = 'pago'; tFase = reloj;
  const m = maquina(), aviso = [], cofres = paso.grupos.some(q => N.simbolos[q.simbolo].dibujo === 'cofre');
  if (paso.siete) return iniciarOneShot();
  const sube = paso.por - paso.eventos.reduce((a, e) => a + (e.cajas || []).filter(c => c === 'multi').length, 0);
  if (sube) anunciar((signo?.por ?? 1) + sube, signo?.ruleta ?? 1);
  if (paso.gratis) aviso.push([`¡+${paso.gratis} GRATIS!`, P.bosque2]);
  if (cofres) aviso.push(['¡COFRE!', P.antorcha]);
  if (paso.vidas) aviso.push(['¡+1 VIDA!', P.carmesi2]);
  if (paso.monedas) { aviso.push([`¡+${paso.monedas} MONEDA${paso.monedas > 1 ? 'S' : ''}!`, P.oro2]); SON.compra(); }
  paso.especial = aviso.length > 0 || sube > 0;
  // El mago lanza un hechizo a cada grupo raro.
  if (!calma.matches) paso.grupos.filter(q => q.raro).forEach((q, j) => {
    const k = q.casillas[0]; rayos.push({ t0: reloj + j * 90, x: m.x + 5 + (k % LADO + .5) * CEL, y: m.y + 18 + ((k / LADO | 0) + .5) * CEL });
  });
  if (aviso.length) flotantes = flotantes.filter(f => !f.bonus); // que no se monten sobre los avisos anteriores
  aviso.forEach(([t, color], fila) => flotantes.push({ t0: reloj, s: t, color, bonus: true, fila }));
  const deGrupos = paso.grupos.reduce((a, q) => a + q.pago, 0);
  if (deGrupos && !signo) flotantes.push({ t0: reloj, s: '+' + deGrupos, color: P.oro2, fila: 0 });
  if (i) vibrar(Math.min(60, 10 + i * 8));
  if (aviso.length) { SON.bonus(); vibrar([30, 30, 30]); hablar('feliz', '¡HECHIZO!', 1800); }
  else { SON.cascada(i, paso.grupos.length); if (i > 2) hablar('feliz', '¡SIGUE!', 900); }
  monedas(aviso.length ? 20 : 5);
}
// Anuncio del multiplicador: se actualiza cuando conecta un X2, un payaso trae uno o para la ruleta.
function anunciar(por, ruleta) { signo = { por, ruleta, t0: reloj, puntos: signo?.puntos ?? 0 }; SON.multi(); vibrar([50, 30, 80]); if (!calma.matches) sacudida = 260; }
function monedas(n) {
  if (calma.matches) return;
  const m = maquina();
  for (let i = 0; i < n; i++) particulas.push({ x: m.x + 20 + Math.random() * (ANCHO - 40), y: m.y + VENTANA * .75, vx: (Math.random() - .5) * .13, vy: -.08 - Math.random() * .16, t: 0 });
}
const dejarCaer = () => {
  if (!calma.matches) { const m = maquina(); for (const q of paso.grupos) for (const k of q.casillas) if (chispas.length < 160) { const a = Math.random() * 6.3; chispas.push({ x: m.x + 5 + (k % LADO + .5) * CEL, y: m.y + 18 + ((k / LADO | 0) + .5) * CEL, vx: Math.cos(a) * .05, vy: Math.sin(a) * .05, t: 0, c: q.raro ? P.magia : LUZ_FRUTA[N.simbolos[q.simbolo].dibujo] }); } } fase = 'caida'; tFase = reloj; grilla = paso.sigue; };
function lanzar(i) { nEvento = i; fase = 'evento'; tFase = reloj; const ev = paso.eventos[i]; ev.pasos = {}; hablar(ev.tipo === 'payaso' ? 'normal' : 'feliz', GRITOS[ev.tipo] || '', 2200); vibrar(40); }

// Termino el roll: se suma el multiplicador y se anuncia el total.
function cerrarRoll() {
  const { total, por, vidas } = ultimo; if (signo) signo.cierre = reloj;
  const grande = por > 1 || ultimo.ruleta !== 1 || total >= N.meta * .2;
  fase = 'cierre'; tFase = reloj; paso = null; grilla = ultimo.grilla;
  if (!total) hablar('triste', '¿NADA?');
  else if (grande) { if (!signo) flotantes.push({ t0: reloj, s: '+' + total, grande, color: P.oro2, fila: 0 }); SON.grande(); vibrar([40, 40, 90]); sacudida = calma.matches ? 0 : 350; monedas(40); hablar('feliz', '¡ESO!', 1800); }
  decir(`Ganaste ${total}${por > 1 ? ' con multiplicador por ' + por : ''}${vidas ? ' y una vida' : ''}, con ${ultimo.pasos.length - 1} cascadas. Llevas ${partida().creditos} de ${N.meta}. Quedan ${partida().rolls} rolls.`);
}

// ---------- Eventos ----------
const TITULOS = { payaso: '¡PAYASOS!', rayo: '¡RAYOS!', bomba: '¡BOMBA!', carta: '¡LA RULETA!', dragon: '¡DRAGÓN!', oro: '¡LLUVIA DE ORO!', iman: '¡IMÁN!', explosion: '¡EXPLOSIÓN!' };
const GRITOS = { payaso: '¿PAYASOS?', rayo: '¡TRUENOS!', bomba: '¡CUIDADO!', carta: '¡APUESTO!', dragon: '¡FUEGO!', oro: '¡RICOS!', iman: '¡JÚNTENSE!', explosion: '¡BOOM!' };
const DURACION = { payaso: 3400, rayo: 2000, gema: 2600, bomba: 1100, carta: 3300, dragon: 2200, oro: 1600, iman: 2600, explosion: 1700 };
const durEvento = ev => DURACION[ev.tipo] * (veloz() ? .7 : 1);
// Ejecuta algo una sola vez cuando la animacion pasa por el momento m (0 a 1).
const alPasar = (ev, id, t, m, fn) => { if (t >= m && !ev.pasos[id]) { ev.pasos[id] = 1; fn(); } };
function sonidoEvento(ev, t) {
  const tiembla = ms => { if (!calma.matches) sacudida = ms; }, tipo = ev.tipo;
  alPasar(ev, 'ini', t, 0, () => SON.bonus());
  if (tipo === 'payaso') ev.cajas.forEach((c, i) => alPasar(ev, i, t, .4 + i * .15, () => { if (c === 'pastel') nota(300, .35, 0, 'sawtooth', .05, 90); else { SON.premio(); monedas(12); } }));
  if (tipo === 'rayo') for (let i = 0; i < 6; i++) alPasar(ev, i, t, .2 + i * .1, () => { nota(90, .18, 0, 'sawtooth', .09, 40); tiembla(110); });
  if (tipo === 'gema') for (let i = 0; i < 10; i++) alPasar(ev, i, t, .12 + i * .07, () => { nota(300 + i * 50, .07, 0, 'square', .06, 180); vibrar(10); });
  if (tipo === 'carta') { for (let i = 0; i < 14; i++) alPasar(ev, i, t, 1 - (1 - i / 14) ** 1.6 * 1 - .22, () => nota(700, .03, 0, 'square', .04)); alPasar(ev, 'fin', t, .78, () => { if (ev.por < 1) SON.no(); else { SON.grande(); monedas(ev.por * 8); } }); }
  if (tipo === 'dragon') alPasar(ev, 'f', t, .15, () => { nota(120, 1, 0, 'sawtooth', .07, 50); tiembla(700); });
  if (tipo === 'oro') for (let i = 0; i < 8; i++) alPasar(ev, i, t, i * .1, () => nota(900 + (i % 3) * 200, .06, 0, 'triangle', .1));
  if (tipo === 'iman') { alPasar(ev, 'a', t, .15, () => nota(110, 1, 0, 'triangle', .14, 330)); alPasar(ev, 'b', t, .7, () => { SON.grande(); tiembla(300); monedas(40); }); }
  if (tipo === 'explosion') alPasar(ev, 'b', t, .3, () => { nota(70, .7, 0, 'sawtooth', .14, 25); SON.grande(); tiembla(700); monedas(50); vibrar([200, 40, 100]); });
  if (ev.pago) alPasar(ev, 'pago', t, .75, () => { if (tipo !== 'explosion' && tipo !== 'iman') SON.premio(); });
}
// Franja oscura detras de los textos grandes, para que se lean sobre las frutas.
const suave = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
function disco(cx, cy, rad, col) { for (let y = -rad; y < rad; y += 4) { const a = Math.round(Math.sqrt(Math.max(0, rad * rad - y * y)) / 4) * 4; R(cx - a, cy + y, a * 2, 4, col); } }
function rayoZigzag(x, y, sem) {
  let ax = x + ((sem * 37) % 50) - 25, ay = 0; const n = 7;
  for (let i = 1; i <= n; i++) {
    const bx = i === n ? x : x + ((sem * 53 + i * 71 + Math.floor(reloj / 60) * 17) % 44) - 22, by = y * i / n, pasos = Math.max(2, Math.ceil((by - ay) / 2));
    for (let k = 0; k <= pasos; k++) { const qx = ax + (bx - ax) * k / pasos, qy = ay + (by - ay) * k / pasos; R(qx - 3, qy, 7, 3, P.oro2); R(qx - 1, qy, 3, 3, P.pergamino2); }
    ax = bx; ay = by;
  }
}
// Se dibuja en pixeles finos sobre la grilla (V x V).
// Rueda de la ruleta, calculada pixel a pixel para que gire nitida: aro dorado con ampolletas, gajos con sombra y eje con gema.
const GAJOS = { '0.5': [P.piedra2, P.piedra1, P.piedra0], 2: [P.acero2, P.acero1, P.acero0], 5: [P.carmesi2, P.carmesi1, P.carmesi0], 10: [P.pergamino2, P.magia, P.noche] };
let rueda;
function dibujarRueda(cx, cy, orden, ang, gana) {
  const px = Math.max(1, Math.round(fino)), D = Math.round(248 * fino / px), S8 = Math.PI / 4;
  if (rueda?.D !== D) {
    const c = lienzo(D, D), q = c.getContext('2d'), polar = new Float32Array(D * D * 2);
    for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) { const a = (x + .5) / D * 248 - 124, b = (y + .5) / D * 248 - 124; polar[(y * D + x) * 2] = Math.hypot(a, b); polar[(y * D + x) * 2 + 1] = Math.atan2(b, a); }
    rueda = { D, c, q, polar, img: q.createImageData(D, D) };
  }
  const pinta = new Uint32Array(rueda.img.data.buffer), { polar } = rueda, col = dibujarRueda.col ??= Object.fromEntries(Object.values(P).map(h => { const n = parseInt(h.slice(1), 16); return [h, (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0]; }));
  const TAU = Math.PI * 2, luces = Math.floor(reloj / (gana < 0 ? 110 : 70)), destello = gana >= 0 && reloj % 240 < 120;
  for (let k = 0; k < D * D; k++) {
    const d = polar[k * 2], a = polar[k * 2 + 1]; let c = null;
    if (d > 122) { pinta[k] = 0; continue; }
    const luz = Math.cos(a + 2.36); // 1 arriba a la izquierda, -1 abajo a la derecha
    if (d > 119) c = P.tinta;
    else if (d > 101) {
      const n = Math.round(a / TAU * 24), da = (a - n * TAU / 24) * 110, dr = d - 110, b2 = da * da + dr * dr;
      if (b2 < 20) c = ((n % 24 + 24 + luces) % 3 === 0) === destello && gana >= 0 || gana < 0 && (n + 24 + luces) % 3 === 0 ? (b2 < 7 ? P.pergamino2 : P.oro2) : (b2 < 7 ? P.antorcha : P.carmesi1);
      else if (b2 < 34) c = P.madera0;
      else c = d > 116 ? (luz > 0 ? P.oro2 : P.oro0) : d < 104 ? (luz > 0 ? P.oro0 : P.oro2) : luz > .55 ? P.oro2 : luz > -.55 ? P.oro1 : P.oro0;
    } else if (d > 99) c = P.tinta;
    else if (gana >= 0 && d < 54) c = d > 52 ? P.tinta : d > 45 ? (luz > .3 ? P.pergamino2 : luz > -.4 ? P.oro2 : P.oro1) : d > 43 ? P.tinta : GAJOS[orden[gana]][d > 38 || orden[gana] === '10' && !destello ? 2 : 1]; // medalla con el premio
    else if (d > 27) {
      const u = (((a - ang) / S8) % 8 + 8) % 8, i = Math.floor(u), f = u - i, borde = Math.min(f, 1 - f) * S8 * d, [claro, medio, oscuro] = GAJOS[orden[i]];
      if (borde < 1.6) c = d > 92 ? P.pergamino2 : P.oro2;
      else if (borde < 2.8) c = P.tinta;
      else if (i === gana) c = destello ? claro : medio;
      else if (gana >= 0) c = oscuro;
      else c = d > 93 || d < 36 ? oscuro : d > 88 && d < 91 || borde < 5 && f < .5 ? claro : medio;
    } else if (d > 25) c = P.tinta;
    else if (d > 14) c = luz > .5 ? P.pergamino2 : luz > -.1 ? P.oro2 : luz > -.7 ? P.oro1 : P.oro0;
    else if (d > 12.5) c = P.tinta;
    else c = d < 5 && luz > .3 ? P.pergamino2 : luz * d > -3 ? P.carmesi2 : P.carmesi1;
    pinta[k] = col[c];
  }
  rueda.q.putImageData(rueda.img, 0, 0); const t = D * px / fino;
  g.drawImage(rueda.c, Math.round((cx - t / 2) * fino) / fino, Math.round((cy - t / 2) * fino) / fino, t, t);
}
function dibujarEvento(ev, C) {
  const t = Math.min(1, (reloj - tFase) / durEvento(ev)), V = C * LADO, M = V / 2, tipo = ev.tipo, pos = k => [(k % LADO) * C, (k / LADO | 0) * C];
  const letra = (txt, y, col, e = 4) => { T(txt, M, y, col, { al: 1, e, borde: P.tinta, grueso: e / 2 }); };
  const oscuro = () => g.drawImage(trama(V * fino, fino * 2, 13), 0, 0, V, V);
  const paga = desde => { if (t > desde && ev.pago) letra('+' + ev.pago, M + 60, P.oro2, 5); };
  if (tipo === 'payaso') {
    oscuro();
    const entra = t < .15 ? 1 - Math.pow(1 - t / .15, 2) : 1, rie = Math.floor(reloj / 120) % 2 * 4;
    [[M - 100, 4], [M + 100, 4], [M, 7]].forEach(([x, e], i) => grande('payaso', x, V + 80 - entra * (V + (i === 2 ? 0 : -20)) + (i % 2 ? rie : 4 - rie), e));
    letra(TITULOS.payaso, 14, P.carmesi2);
    ev.cajas.forEach((c, i) => {
      const x = M + (i - 1) * 96, y = 218, ab = t > .4 + i * .15, tiembla = !ab && t > .3 + i * .15 ? Math.floor(reloj / 50) % 2 * 4 - 2 : 0;
      R(x - 36 + tiembla, y - 26, 72, 64, P.tinta); R(x - 33 + tiembla, y - 23, 66, 58, [P.carmesi1, P.acero1, P.bosque1][i]); R(x - 6 + tiembla, y - 23, 12, 58, P.oro2);
      if (!ab) { R(x - 40 + tiembla, y - 32, 80, 16, P.tinta); R(x - 37 + tiembla, y - 29, 74, 10, P.oro1); T('?', x + tiembla, y - 2, P.pergamino2, { al: 1, e: 4, borde: P.tinta }); return; }
      R(x - 33, y - 23, 66, 58, P.pergamino1); R(x - 33, y - 23, 66, 5, P.pergamino0);
      if (c === 'pastel') grande('pastel', x, y + 6, 3);
      else if (c === 'moneda') grande('monedita', x, y + 6, 6);
      else if (c === 'multi') T('X+1', x, y - 6, P.magia, { al: 1, e: 3, borde: P.tinta });
      else T('+' + AJUSTES.eventos.payaso.rolls, x, y - 6, P.bosque2, { al: 1, e: 4, borde: P.tinta });
      T({ pastel: 'PASTELAZO', moneda: 'MONEDA', multi: 'MULTI', rolls: 'ROLL' }[c], x, y + 48, c === 'pastel' ? P.pergamino1 : P.oro2, { al: 1, e: c === 'pastel' ? 1 : 2, borde: P.tinta });
    });
    if (t > .8 && ev.cajas.every(c => c === 'pastel')) letra('JA JA JA', 150, P.pergamino2, 5);
  } else if (tipo === 'rayo') {
    oscuro();
    ev.casillas.forEach((k, i) => { const [x, y] = pos(k), golpe = t > .2 + (i % 6) * .1; R(x, y, C, C, golpe ? (reloj % 160 < 80 ? P.oro2 : P.pergamino2) : P.pergamino1); pieza(N.simbolos[ev.fruta].dibujo, x, y); });
    if (t > .2 && t < .82 && ev.casillas.length) for (let i = 0; i < 3; i++) { const k = ev.casillas[(Math.floor(t * 14) * 7 + i * 11) % ev.casillas.length], [x, y] = pos(k); rayoZigzag(x + 8, y + 8, k + i); }
    letra(TITULOS.rayo, 14, P.oro2); paga(.72);
  } else if (tipo === 'gema') {
    const n = ev.casillas.length, u = Math.max(0, (t - .12) / .07), i = Math.min(n, Math.floor(u));
    ev.casillas.slice(0, i).forEach(k => { vacia(k); });
    const a = i ? pos(ev.casillas[Math.min(n - 1, i - 1)]) : pos(ev.origen), b = pos(ev.casillas[Math.min(n - 1, i)] ?? ev.origen), f = suave(u - i);
    const crece = 3 + Math.floor(i / 4), x = Math.max(40, Math.min(V - 40, a[0] + (b[0] - a[0]) * f + 8)), y = Math.max(40, Math.min(V - 40, a[1] + (b[1] - a[1]) * f + 8)), boca = f > .4 && i < n ? 3 : 1;
    if (t > .05) { grande('gema', x, y, crece); const e = crece; for (const ox of [-3, 2]) { R(x + ox * e, y - 3 * e, 2 * e, 2 * e, P.pergamino2); R(x + (ox + 1) * e, y - 2 * e, e, e, P.tinta); } R(x - 3 * e, y + e, 6 * e, boca * e, P.tinta); if (boca > 1) { R(x - 2 * e, y + e, e, e, P.pergamino2); R(x + e, y + e, e, e, P.pergamino2); } }
    paga(.84);
  } else if (tipo === 'bomba') {
    const [x, y] = pos(ev.origen), cae = Math.min(1, t / .5); grande('bomba', x + 8, -50 + (y + 58) * cae * cae, 4);
    letra(TITULOS.bomba, 14, P.antorcha); if (t > .5) letra(`EXPLOTA EN ${AJUSTES.eventos.bomba.cuenta}`, M, P.pergamino2, 3);
  } else if (tipo === 'explosion') {
    const [x, y] = pos(ev.origen), u = Math.max(0, (t - .3) / .7), rad = (ev.radio + .6) * C * Math.min(1, u * 3);
    if (t < .3) grande('bomba', x + 8, y + 8, 4 + Math.floor(t * 20) % 3);
    else { ev.casillas.forEach(k => { vacia(k); const [ax, ay] = pos(k), v = (reloj / 600 + k * .37) % 1; R(ax + 4 + k % 7, ay + 13 - v * 10, 2, 2, v < .5 ? P.oro2 : P.antorcha); }); if (u < .15) disco(x + 8, y + 8, rad, P.pergamino2); if (u < .75) { disco(x + 8, y + 8, rad * (1 - u * .3), P.carmesi1); disco(x + 8, y + 8, rad * (.85 - u * .5), P.antorcha); disco(x + 8, y + 8, rad * Math.max(0, .6 - u * .7), P.oro2); } }
    if (t > .3) letra('¡BOOM!', 40, P.oro2, 6); paga(.5);
  } else if (tipo === 'carta') {
    oscuro();
    const orden = ['0.5', '2', '0.5', '5', '2', '0.5', '2', '10'], cy = M + 18, S8 = Math.PI / 4;
    const gana = orden.indexOf(String(ev.por)), final = -(gana + .5) * S8 - Math.PI / 2 + Math.PI * 10, ang = final * (1 - Math.pow(1 - Math.min(1, t / .78), 3)), listo = t > .78, premio = listo && ev.por > 1;
    // al ganar, rayos de luz giran detras de la ruleta
    if (premio && !calma.matches) for (let y = 0; y < V; y += 4) for (let x = (y / 4 % 2) * 4; x < V; x += 8) if (Math.hypot(x - M, y - cy) > 122 && Math.floor((Math.atan2(y - cy, x - M) + reloj / 900) / (Math.PI / 8)) & 1) R(x, y, 4, 4, P.oro1);
    // pie
    R(M - 58, V - 26, 116, 26, P.tinta); R(M - 55, V - 23, 110, 23, P.madera1); R(M - 55, V - 23, 110, 3, P.madera2); R(M - 55, V - 8, 110, 8, P.madera0);
    dibujarRueda(M, cy, orden, ang, listo ? gana : -1);
    orden.forEach((v, i) => {
      const a = ang + (i + .5) * S8, e = v.length > 2 ? 2 : 3, brilla = listo && i === gana;
      T('X' + v.replace('.', ','), M + Math.cos(a) * (listo ? 77 : 73), cy + Math.sin(a) * (listo ? 77 : 73) - e * 3.5, brilla ? P.oro2 : listo ? P.piedra3 : P.pergamino2, { al: 1, e: e + (brilla && reloj % 240 < 120 ? 1 : 0), borde: P.tinta, grueso: e / 2 });
    });
    // flecha: salta con cada clavija mientras gira
    const golpe = !listo && t > .02 && ((-ang / S8) % 1 + 1) % 1 < .3 ? 4 : 0;
    for (let i = 0; i < 17; i++) { const w = 34 - i * 2, x = M - w / 2 + golpe * i / 17; R(x - 2, cy - 138 + i * 2, w + 4, 4, P.tinta); }
    for (let i = 0; i < 15; i++) { const w = 30 - i * 2, x = M - w / 2 + golpe * i / 17; R(x, cy - 136 + i * 2, w, 2, P.carmesi1); R(x, cy - 136 + i * 2, w / 2, 2, P.carmesi2); if (i < 2) R(x, cy - 136 + i * 2, w, 2, P.oro2); }
    if (listo) { const x = 'X' + String(ev.por).replace('.', ','), e = x.length > 3 ? 4 : 5; letra(x, cy - e * 3.5, ev.por < 1 ? P.pergamino2 : P.oro2, e + (t < .82 ? 1 : 0)); } else letra(TITULOS.carta, 3, P.oro2, 3);
  } else if (tipo === 'dragon') {
    const y = ev.fila * C, x = V + 60 - (V + 150) * Math.min(1, t / .75);
    for (let c = 0; c < LADO; c++) if (c * C > x + 20) {
      const k = ev.fila * LADO + c, deja = k === ev.deja; if (!deja && !ev.casillas.includes(k)) continue;
      vacia(k);
      if (deja) pieza('multi', c * C, y); else {
        // el fuego es alto junto al dragon y se apaga detras: la casilla queda limpia, con alguna brasa
        const lejos = (c * C - x) / V, vivo = Math.max(0, 1 - lejos * 1.7), h = Math.round((8 + (c * 7 + Math.floor(reloj / 70) * 5) % 9) * vivo);
        if (h > 3) { R(c * C + 1, y + C - h, 14, h, P.carmesi2); R(c * C + 3, y + C - h - 2, 4, h, P.antorcha); R(c * C + 9, y + C - h + 1, 4, h - 1, P.antorcha); R(c * C + 5, y + C - h * .6, 6, h * .6, P.oro2); }
        for (let i = 0; i < 3; i++) { const v = (reloj / 700 + i * .37 + c * .21) % 1; if (lejos < 1.1) R(c * C + 3 + (i * 5 + c * 3) % 10, y + C - 3 - v * 14, 2, 2, v < .5 ? P.oro2 : P.antorcha); }
      }
    }
    const cy = Math.max(40, Math.min(V - 40, y + 8)); grande('dragon', x, cy + Math.round(Math.sin(reloj / 90) * 4), 5);
    for (const [col, q] of [[P.carmesi2, 1], [P.antorcha, .7], [P.oro2, .4]]) for (let i = 0; i < 11; i++) { const h = (6 + i * 2.4) * q, v = Math.sin(reloj / 45 + i * 1.7) * (1 + i * .3); R(x - 40 - i * 7 * (q + 1) / 2, y + 12 + v - h / 2, 8, h, col); }
    letra(TITULOS.dragon, ev.fila < 6 ? V - 44 : 14, P.antorcha); paga(.72);
  } else if (tipo === 'oro') {
    for (let k = 0; k < LADO * LADO; k++) { const [x, y] = pos(k); if (N.simbolos[grilla[k]].valor && y < t * V * 1.3) { R(x, y, C, C, (k + Math.floor(reloj / 90)) % 7 ? P.oro2 : P.pergamino2); pieza(N.simbolos[grilla[k]].dibujo, x, y); } }
    for (let i = 0; i < 34; i++) grande(i % 3 ? 'monedita' : 'oro', (i * 73) % V, ((i * 97 + reloj * .45) % (V + 60)) - 30, 2);
    letra('¡LLUVIA', 30, P.oro2, 5); letra('DE ORO!', 78, P.oro2, 5); if (t > .4) letra('PRÓXIMA CASCADA X' + AJUSTES.eventos.oro.por, V - 60, P.pergamino2, 2);
  } else if (tipo === 'iman') {
    oscuro();
    const u = suave((t - .15) / .5);
    ev.de.forEach((k, i) => { const [ax, ay] = pos(k), [bx, by] = pos(ev.a[i]), x = ax + (bx - ax) * u, y = ay + (by - ay) * u; R(x, y, C, C, u >= 1 && reloj % 200 < 100 ? P.oro2 : P.pergamino2); pieza(N.simbolos[ev.fruta].dibujo, Math.round(x), Math.round(y)); });
    if (t < .7) { grande('iman', M, M, 5); for (let i = 0; i < 3; i++) { const d = 120 - (reloj / 6 + i * 40) % 120; for (let a = 0; a < 16; a++) R(M + Math.cos(a * .393) * d, M + Math.sin(a * .393) * d, 4, 4, P.acero2); } }
    letra(TITULOS.iman, 14, P.carmesi2); if (t > .7) { letra(ev.de.length + ' JUNTAS', M - 30, P.pergamino2, 4); letra('+' + ev.pago, M + 10, P.oro2, 6); }
  }
}
// Bomba esperando sobre la grilla, con los rolls que le quedan.
function dibujarBomba(C) {
  const b = partida()?.bomba; if (!b || fase === 'oneshot') return;
  if (fase === 'evento' && paso.eventos[nEvento].tipo !== 'payaso' && paso.eventos[nEvento].tipo !== 'rayo' && paso.eventos[nEvento].tipo !== 'iman') return;
  if (ultimo?.pasos.some(q => q.eventos.some(e => e.tipo === 'bomba')) && ['girando', 'pago'].includes(fase)) return;
  const x = Math.max(24, Math.min(C * LADO - 24, (b.k % LADO) * C + 8)), y = Math.max(24, Math.min(C * LADO - 24, (b.k / LADO | 0) * C + 8)), e = 3 + (reloj % 500 < 120 && b.cuenta < 2 ? 1 : 0);
  grande('bomba', x, y, e); T(b.cuenta, x - 2, y + 1, P.pergamino2, { al: 1, e: 2, borde: P.carmesi0, grueso: 2 });
}

// ---------- One shot ----------
// Los sietes contagian a toda la grilla en ondas, con un HIT por golpe, y despues explota el premio.
const ONDA = 3200, FINAL = 7000;
function iniciarOneShot() {
  fase = 'oneshot'; tFase = reloj; signo = null;
  const k0 = paso.grupos.find(q => N.simbolos[q.simbolo].dibujo === 'siete').casillas[0], ox = k0 % LADO, oy = k0 / LADO | 0;
  const d = grilla.map((_, k) => Math.hypot(k % LADO - ox, (k / LADO | 0) - oy) + Math.random() * 1.5), max = Math.max(...d);
  show = { ox, oy, cuando: d.map(x => 500 + (x / max) * (ONDA - 500)), hits: 0, sig: 500, exploto: false };
  hablar('feliz', EFECTOS[cuenta.avatar].grito, FINAL);
  SON.palanca(); vibrar([60, 40, 60]);
  decir('One shot. Se conecta toda la grilla y cumples el objetivo.');
}
function avanzarOneShot(t, dt) {
  const m = maquina(), nervio = !calma.matches;
  if (t >= show.sig && t < ONDA) {
    show.hits++; show.sig += Math.max(70, 230 - show.hits * 9);
    SON.hit(show.hits); vibrar(20); if (nervio) sacudida = 90;
    flotantes.push({ t0: reloj, s: show.hits % 6 === 0 ? ['¡BOOM!', '¡WOW!', '¡MÁS!', '¡DALE!'][(show.hits / 6 - 1) % 4] : '¡HIT!', color: [P.oro2, P.carmesi2, P.magia, P.acero2, P.bosque2][show.hits % 5], hit: true, x: m.x + 28 + Math.random() * (ANCHO - 56), y: m.y + 32 + Math.random() * (VENTANA - 40) });
    if (nervio) { const a = Math.random() * LADO | 0, b = Math.random() * LADO | 0; rayos.push({ t0: reloj, x: m.x + 5 + a * CEL, y: m.y + 18 + b * CEL }); monedas(3); }
  }
  if (t >= ONDA && !show.exploto) { show.exploto = true; flotantes = []; SON.ganar(); SON.grande(); vibrar([80, 40, 80, 40, 200]); if (nervio) sacudida = 900; monedas(110); }
  if (show.exploto && t < FINAL - 900 && Math.floor(t / 260) !== Math.floor((t - dt) / 260)) { monedas(14); SON.hit(8 + Math.floor(t / 260) % 8); }
}
function dibujarOneShot(C) {
  const t = reloj - tFase, V = C * LADO;
  for (let k = 0; k < LADO * LADO; k++) {
    const dt = t - show.cuando[k]; if (dt < 0) continue;
    const c = k % LADO, f = k / LADO | 0, cx = c * C, cy = f * C, onda = Math.floor((t / 110 - Math.hypot(c - show.ox, f - show.oy)) % 6);
    R(cx, cy, C, C, dt < 110 ? P.pergamino2 : onda === 0 ? P.oro2 : onda === 1 ? P.oro1 : (c + f) % 2 ? P.pergamino1 : P.pergamino2);
    pieza('siete', cx, cy - (dt < 220 ? Math.round(Math.sin(dt / 70) * 5) : 0));
  }
  if (t < 500) { const q = paso.grupos.find(x => N.simbolos[x.simbolo].dibujo === 'siete'); for (const k of q.casillas) { const cx = (k % LADO) * C, cy = (k / LADO | 0) * C; R(cx - 2, cy - 2, C + 4, C + 4, t % 160 < 80 ? P.oro2 : P.magia); pieza('siete', cx, cy); } }
  // rayos de luz girando detras del texto
  if (t > ONDA) for (let y = 0; y < V; y += 4) for (let x = 0; x < V; x += 4) {
    const a = Math.atan2(y - V / 2, x - V / 2) + (calma.matches ? 0 : t / 1400), s = Math.floor(a / (Math.PI / 8)) & 1;
    if (s && (x + y) % 8 === 0) { R(x, y, 4, 4, P.oro2); }
  }
}
function textoOneShot(m) {
  const t = reloj - tFase, cx = m.x + ANCHO / 2;
  if (t < ONDA) { if (show.hits) T('HIT X' + show.hits, cx, m.y + VENTANA + 4 - (reloj % 160 < 80 ? 1 : 0), P.oro2, { al: 1, e: 2, borde: P.tinta }); return; }
  const u = t - ONDA, my = m.y + (VENTANA - 160) / 2, e = u < 120 ? 7 : 6, col = [P.oro2, P.pergamino2, P.antorcha][Math.floor(t / 220) % 3];
  T('ONE', cx, my + 36, col, { al: 1, e, borde: P.carmesi0, grueso: 2 });
  if (u > 250) T('SHOT', cx, my + 86, col, { al: 1, e: u < 370 ? 7 : 6, borde: P.carmesi0, grueso: 2 });
  if (u > 600) { T('¡TODO CONECTADO!', cx, my + 143, P.pergamino2, { al: 1, borde: P.tinta }); T('+' + Math.round(ultimo.total * Math.min(1, (u - 600) / 1400)), cx, my + 157, P.oro2, { al: 1, e: 2, borde: P.tinta, grueso: 2 }); }
}
function terminar() {
  const p = partida(), nuevo = p.k > (p.recordAntes ?? 1); auto = false; fase = 'fin';
  fin = { k: p.k, nuevo, usados: p.usados, sobran: p.monedas };
  hablar('triste', 'OTRA VEZ...', 1e9); vidasAlDia(); quitarVida(); SON.perder(); vibrar(200);
  decir(`Fin de la run. Llegaste al objetivo ${p.k}. Pierdes una vida, te quedan ${cuenta.vidas}.`);
  cuenta.run = null; guardar(); abrirPanel('fin');
}
let fin = null;
function salir() {
  if (fase !== 'listo') return;
  const p = partida();
  if (p && p.usados) return abrirPanel('salir');
  cuenta.run = null; guardar(); irAlInicio();
}
function irAlInicio() { pantalla = 'inicio'; panel = null; auto = false; hablar('normal', '', 0); }

// ---------- Piezas de interfaz ----------
let zonas = [];
function boton(x, y, w, h, texto, fn, { color = 'madera', e = 1 } = {}) {
  const [b, l, s, t] = { madera: [P.madera1, P.madera2, P.madera0, P.pergamino2], oro: [P.oro1, P.oro2, P.oro0, P.tinta], rojo: [P.carmesi1, P.carmesi2, P.carmesi0, P.pergamino2], verde: [P.bosque1, P.bosque2, P.bosque0, P.pergamino2] }[color];
  const ap = dedo && dentro(dedo, x, y, w, h) ? 1 : 0;
  R(x + 1, y, w - 2, h + 1, P.tinta); R(x, y + 1, w, h - 1, P.tinta);
  R(x + 1, y + 1 + ap, w - 2, h - 2 - ap, b); R(x + 1, y + 1 + ap, w - 2, 1, l); R(x + 1, y + 1 + ap, 1, h - 3, l); R(x + 1, y + h - 3, w - 2, 2, s);
  if (texto) T(texto, x + w / 2, y + (h - 7 * e) / 2 + ap, t, { al: 1, e });
  zonas.push({ x, y, w, h, fn });
}
function marco(x, y, w, h) {
  R(x + 1, y, w - 2, h, P.tinta); R(x, y + 1, w, h - 2, P.tinta);
  R(x + 1, y + 1, w - 2, h - 2, P.madera1); R(x + 1, y + 1, w - 2, 1, P.madera2); R(x + 1, y + h - 3, w - 2, 2, P.madera0);
  R(x + 5, y + 5, w - 10, h - 10, P.tinta); R(x + 6, y + 6, w - 12, h - 12, P.pergamino1); R(x + 6, y + h - 8, w - 12, 2, P.pergamino0);
  for (const [a, b] of [[2, 2], [w - 5, 2], [2, h - 5], [w - 5, h - 5]]) R(x + a, y + b, 3, 3, P.piedra3), R(x + a + 1, y + b + 1, 2, 2, P.piedra1);
}
function corazones(x, y) {
  const v = vidasAlDia();
  for (let i = 0; i < VIDAS_MAX; i++) { S(i < v ? 'corazon' : 'corazonVacio', x + i * 12, y); }
}
function velo() {
  g.fillStyle = P.tinta;
  if (!velo.p || velo.p.width !== W || velo.p.height !== H) { velo.p = lienzo(W, H); const q = velo.p.getContext('2d'); q.fillStyle = P.tinta; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (BAYER[(y & 3) * 4 + (x & 3)] < 11) q.fillRect(x, y, 1, 1); }
  g.drawImage(velo.p, 0, 0);
}
// Trama oscura que apaga lo de abajo: cubre nivel/16 de los puntos.
const tramas = {};
function trama(lado, punto, nivel) {
  lado = Math.round(lado); punto = Math.max(1, Math.round(punto));
  return tramas[[lado, punto, nivel]] ??= (() => { const c = lienzo(lado, lado), q = c.getContext('2d'); q.fillStyle = P.tinta; for (let y = 0; y * punto < lado; y++) for (let x = 0; x * punto < lado; x++) if (BAYER[(y & 3) * 4 + (x & 3)] < nivel) q.fillRect(x * punto, y * punto, punto, punto); return c; })();
}
// Fondo de la grilla: casillas de pergamino con borde redondeado, dibujadas una sola vez.
let tableroGuardado;
function tablero() {
  const n = Math.round(16 * fino); if (tableroGuardado?.width === n * LADO) return tableroGuardado;
  const c = lienzo(n * LADO, n * LADO), q = c.getContext('2d'), u = Math.max(1, Math.round(fino / 1.5)); q.fillStyle = P.pergamino0; q.fillRect(0, 0, c.width, c.height);
  for (let k = 0; k < LADO * LADO; k++) {
    const x = k % LADO * n, y = (k / LADO | 0) * n; q.fillStyle = (k % LADO + (k / LADO | 0)) % 2 ? P.pergamino1 : P.pergamino2;
    q.fillRect(x + u, y, n - u, n - u); q.fillStyle = P.pergamino0; for (const [a, b] of [[u, 0], [n - u, 0], [u, n - 2 * u], [n - u, n - 2 * u]]) q.fillRect(x + a, y + b, u, u);
  }
  return tableroGuardado = c;
}
const vacia = k => { const n = 16 * fino, x = k % LADO, y = k / LADO | 0; g.drawImage(tablero(), x * n, y * n, n, n, x * 16, y * 16, 16, 16); };
function pintarFondo(tipo) {
  const f = fondo(tipo, W, H); g.drawImage(f.c, 0, 0);
  for (const [x, y] of f.llamas) {
    const k = Math.floor(reloj / 110 + x) % 3;
    R(x - 2, y + 1, 5, 6, P.carmesi1); R(x - 2 + (k === 1), y, 4, 6, P.antorcha); R(x - (k === 2), y - 2 - (k === 0), 2, 6, P.antorcha); R(x - 1, y + 3, 3, 3, P.oro2); R(x, y + 4, 1, 2, P.pergamino2);
  }
}

// ---------- Nivel ----------
const CAIDA = 260, ANG = 1.6;
// Reparte el alto sobrante para que se vea bien en cualquier telefono.
// Con espacio al costado, los carteles van a la derecha de la maquina. En telefono van sobre ella, y por eso baja un poco.
const margen = () => (W - ANCHO - 10) >> 1, hayLado = () => margen() >= 60;
function maquina() {
  const s = Math.max(0, H - 140 - VENTANA), y = 39 + Math.floor(s * .36) + (hayLado() ? 0 : 8 + Math.floor(s * .1)), base = y + VENTANA + 35, libre = H - base;
  return { x: margen() + 1, y, cab: 1 + Math.floor(s * .2), base, libre, brazo: Math.min(50, Math.floor((libre - 30) * .9)) };
}
function palancaPos(m) {
  const a = .32 + pal.v * ANG, px = x0 + 152, py = m.base + 14 + m.brazo;
  return { px, py, kx: px + 6 + Math.sin(a) * 5, ky: py - Math.cos(a) * m.brazo };
}
// Casilla lista para dibujar, con el texto de los elementos raros ya puesto.
function casilla(dibujo) {
  const px = 2 * CEL * det; let n = px; while (n > 40 && n % 2 === 0) n /= 2; // el dibujo mide lo mismo que la casilla, o una division exacta
  return arte(dibujo, n, ROTULO(dibujo));
}
const pieza = (dibujo, x, y) => g.drawImage(casilla(dibujo), Math.round(x * fino) / fino, Math.round(y * fino) / fino, 16, 16);

// Color de las luces segun lo que esta pasando.
const LUZ_EVENTO = { payaso: 'carmesi2', rayo: 'oro2', gema: 'acero2', bomba: 'antorcha', explosion: 'antorcha', carta: 'magia', dragon: 'antorcha', oro: 'oro2', iman: 'carmesi2' };
function colorLuz() {
  if (fase === 'evento') return P[LUZ_EVENTO[paso.eventos[nEvento].tipo]];
  if (signo) return P.magia;
  return turboAhora().activo ? P.antorcha : fase === 'pago' && nPaso % 2 ? P.carmesi2 : P.oro2;
}
// Ampolletas alrededor de la grilla, que corren mas rapido mientras gira.
function marquesina(vx, vy) {
  const n = 20, paso8 = VENTANA / n, col = colorLuz(), vel = fase === 'listo' ? 220 : fase === 'girando' ? 45 : 80, corre = Math.floor(reloj / vel), todas = fase === 'pago' || fase === 'evento' || fase === 'oneshot' || fase === 'cierre' && signo;
  const luz = (x, y, i) => {
    const on = todas ? Math.floor(reloj / 130 + i) % 2 : (i + corre) % 5 < 2;
    R(x - 1, y - 1, 3, 3, P.tinta); R(x, y, 2, 2, on ? col : P.oro0); if (on) R(x, y, 1, 1, P.pergamino2);
  };
  for (let i = 0; i < n; i++) { const d = i * paso8 + 3; luz(vx + d, vy - 4, i); luz(vx + VENTANA + 2, vy + d, n + i); luz(vx + VENTANA - d - 2, vy + VENTANA + 1, 2 * n + i); luz(vx - 4, vy + VENTANA - d - 2, 3 * n + i); }
}
// Medidor turbo, a la derecha de la grilla.
let turboVisto = 0;
function dibujarTurbo(x, y) {
  const p = turboAhora(), lleno = p.activo, an = Math.min(14, W - x - 1), h = VENTANA; turboVisto += ((lleno ? (AJUSTES.turboRolls ? (p.queda || 1) / AJUSTES.turboRolls : 1) : p.lleno) - turboVisto) * .08;
  R(x, y - 11, an, h + 13, P.tinta); R(x + 1, y, an - 2, h, P.noche);
  const v = Math.round(h * Math.min(1, turboVisto)), brillo = lleno && Math.floor(reloj / 120) % 2;
  R(x + 1, y + h - v, an - 2, v, brillo ? P.oro2 : lleno ? P.antorcha : P.acero1); R(x + 1, y + h - v, 1, v, lleno ? P.pergamino2 : P.acero2);
  if (v) R(x + 1, y + h - v, an - 2, 1, P.pergamino2);
  if (lleno) for (let i = 0; i < 6; i++) R(x + 2, y + (i * 28 + h - Math.floor(reloj / 8) % 28) % h, an - 4, 6, P.carmesi1);
  for (let i = 1; i < 8; i++) R(x + 1, y + i * h / 8, 2, 1, P.piedra2);
  const cx = x + (an >> 1), c = lleno ? (brillo ? P.pergamino2 : P.oro2) : P.piedra2; // rayo
  for (const [dx, dy, w] of [[0, -9, 2], [-1, -7, 2], [-2, -5, 4], [0, -4, 2], [-1, -3, 2], [-2, -2, 2]]) R(cx + dx, y + dy, w, dy === -9 || dy === -7 ? 2 : 1, c);
  const letras = 'TURBO'; [...letras].forEach((l, i) => T(l, cx, y + h / 2 - 24 + i * 10, P.pergamino2, { al: 1, borde: P.tinta }));
}
// Carteles fuera de la grilla, a la derecha: MULTI, los puntos que multiplica y el combo.
function dibujarCarteles(m) {
  const combo = paso && nPaso && ['pago', 'evento', 'caida'].includes(fase) ? 'X' + String(paso.combo).replace('.', ',') : '';
  const colC = nPaso > 4 ? P.carmesi2 : nPaso > 1 ? P.antorcha : P.oro2, salto = combo && fase === 'pago' && reloj - tFase < 120 ? 1 : 0, bordeado = { borde: P.tinta, grueso: 1 };
  let multi = '', puntos = '', fin = false, golpe = 0;
  if (signo) {
    fin = fase === 'cierre' && signo.cierre;
    const meta = fin ? ultimo.total : ultimo.pasos.slice(0, nPaso + 1).reduce((a, q) => a + q.base, 0);
    signo.puntos = signo.puntos < meta ? Math.min(meta, signo.puntos + Math.max(3, (meta - signo.puntos) * .12)) : meta;
    multi = 'X' + String(signo.por * signo.ruleta).replace('.', ','); puntos = '+' + Math.round(signo.puntos);
    golpe = reloj - signo.t0 < 160 || fin && reloj - signo.cierre < 160 ? 1 : 0;
  }
  const cabe = (t, an, al, max) => Math.max(1, Math.min(max, Math.floor(an / (t.length * 6)), Math.floor(al / 7))), colP = fin ? P.oro2 : P.pergamino2;
  if (hayLado()) {
    const ini = m.x + ANCHO + 13, an = Math.min(W - ini - 4, 130), cx = ini + an / 2, vy = m.y + 18;
    if (combo) { const e = cabe(combo, an - 4, 99, nPaso > 4 ? 5 : nPaso > 1 ? 4 : 3); T('COMBO', cx, vy + 4, P.pergamino2, { al: 1, e: an > 66 ? 2 : 1, ...bordeado }); T(combo, cx, vy + 25 - salto * 3, salto ? P.pergamino2 : colC, { al: 1, e, borde: P.tinta, grueso: 2 }); }
    if (multi) { const e = cabe(multi, an - 16, 99, 6), h = 7 * (e + golpe) + 14; placaMulti(multi, cx, vy + 92, e + golpe); T(puntos, cx, vy + 98 + (h >> 1), colP, { al: 1, e: cabe(puntos, an - 4, 99, 3), borde: P.tinta, grueso: 2 }); }
    return;
  }
  // Telefono: franja entre la barra del objetivo y la grilla, ordenada de derecha a izquierda.
  const arriba = m.cab + 37, piso = m.y + 12, fila = m.y - arriba; const izq = m.x - 1; let der = m.x + ANCHO + 7;
  if (multi) {
    const e = cabe(multi, 62, piso - arriba - 10, 5), w = multi.length * 6 * e + 9;
    placaMulti(multi, der - w / 2, (arriba + piso) / 2, e + (e > 2 ? golpe : 0)); der -= w + 5;
    const ep = cabe(puntos, der - izq - (combo ? 42 : 4), fila - 1, 2); T(puntos, der, arriba + (fila - 7 * ep) / 2, colP, { al: 2, e: ep, ...bordeado }); der -= puntos.length * 6 * ep + 6;
  }
  if (combo) {
    if (fila >= 28) { const e = cabe(combo, der - izq - 4, fila - 12, multi ? 2 : 3), w = Math.max(30, combo.length * 6 * e); T('COMBO', der - w / 2, arriba + 1, P.pergamino2, { al: 1, ...bordeado }); T(combo, der - w / 2, arriba + 12 - salto, salto ? P.pergamino2 : colC, { al: 1, e, ...bordeado }); }
    else { const t = der - izq > 66 ? 'COMBO ' + combo : combo; T(t, der, arriba + (fila - 7) / 2 - salto, salto ? P.pergamino2 : colC, { al: 2, ...bordeado }); }
  }
}
function placaMulti(t, cx, cy, e) {
  const w = t.length * 6 * e + 9, h = 7 * e + 10, x = Math.round(cx - w / 2), y = Math.round(cy - h / 2), menos = signo.por * signo.ruleta < 1;
  R(x - 1, y - 1, w + 2, h + 2, P.tinta); R(x, y, w, h, menos ? P.piedra1 : P.oro2); R(x + 2, y + 2, w - 4, h - 4, menos ? P.piedra0 : Math.floor(reloj / 160) % 2 ? P.carmesi1 : P.carmesi0);
  if (!menos) { let i = 0; for (let k = 0; k < w - 2; k += 6, i++) for (const yy of [y, y + h - 2]) R(x + 1 + k, yy, 2, 2, (i + Math.floor(reloj / 90)) % 2 ? P.pergamino2 : P.antorcha); }
  T(t, x + w / 2 + .5, y + 5, menos ? P.piedra3 : P.oro2, { al: 1, e, borde: P.tinta });
}
function dibujarMaquina(m) {
  const { x, y } = m, an = ANCHO, al = VENTANA + 35, p = partida(), gratis = p?.gratis || 0;
  const [b, l, s, t] = [[P.carmesi1, P.carmesi2, P.carmesi0, P.oro1], [P.madera1, P.madera2, P.madera0, P.piedra2], [P.acero0, P.acero1, P.noche, P.oro1]][(N.k - 1) % 3];
  // cuerpo
  R(x - 1, y + 9, an + 2, al - 8, P.tinta); R(x + 23, y - 1, an - 46, 12, P.tinta); R(x + 9, y + 4, an - 18, 8, P.tinta);
  R(x + 24, y, an - 48, 11, b); R(x + 10, y + 5, an - 20, 7, b); R(x + 24, y, an - 48, 1, l); R(x + 10, y + 5, 14, 1, l);
  R(x, y + 10, an, al - 10, b); R(x, y + 10, 1, al - 12, l); R(x + an - 1, y + 10, 1, al - 10, s); R(x, y + al - 3, an, 3, s);
  // placa de rolls
  const r = p?.rolls ?? 0, poco = !gratis && r <= 3, cx0 = x + an / 2, lado = hayLado(), pw = lado ? 86 : 66, px = lado ? cx0 - 43 : x + 5;
  R(px, y + 2, pw, 13, P.tinta); R(px + 1, y + 3, pw - 2, 11, poco && reloj % 600 < 300 ? P.carmesi1 : P.noche);
  T('ROLLS', px + 6, y + 5, P.pergamino1); T(r, px + pw - 6, y + 5, poco ? P.pergamino2 : P.oro2, { al: 2 });
  // ventana: desde aqui, pixeles finos (la mitad de los de la interfaz)
  const vx = x + 5, vy = y + 18, C = 16, V = C * LADO;
  R(vx - 2, vy - 2, VENTANA + 4, VENTANA + 4, P.tinta); R(vx - 1, vy - 1, VENTANA + 2, VENTANA + 2, t);
  marquesina(vx, vy);
  g.save(); g.translate(vx, vy); g.scale(CEL / 16, CEL / 16); fino = det * CEL / 8; g.beginPath(); g.rect(0, 0, V, V); g.clip();
  g.drawImage(tablero(), 0, 0, V, V);
  for (let c = 0; c < LADO; c++) {
    const frena = giro?.frenado[c] && reloj - giro.t0 < giro.dur[c] + 120;
    if (frena) R(c * C, 0, C, V, reloj % 100 < 50 ? P.oro2 : P.pergamino2);
    let des = 0, tira = null;
    if (giro) {
      const u = Math.min(1, (reloj - giro.t0) / giro.dur[c]) - 1, av = 1 + 1.3 * u * u * u + .3 * u * u;
      tira = giro.tiras[c]; des = 1 + (tira.length - LADO - 1) * (1 - av);
    }
    const u2 = fase === 'caida' ? Math.min(1, (reloj - tFase) / CAIDA) : 1;
    const base = Math.floor(des), fr = (des - base) * C;
    for (let k = 0; k <= LADO; k++) {
      const q = tira ? tira[base + k] : grilla[k * LADO + c]; if (q === undefined) continue;
      const sim = N.simbolos[q], yq = k * C - fr - (u2 < 1 && k < LADO ? Math.round(paso.alto[k * LADO + c] * C * (1 - u2 * u2)) : 0);
      if (fase === 'listo' && !calma.matches && k < LADO && Math.abs((c + k) * 1 - (reloj / 28) % 110) < 2) R(c * C, yq, C, C, P.oro2);
      if (sim.valor && !giro && fase === 'pago' && paso.triple > 1) R(c * C, yq, C, C, P.oro2);
      pieza(sim.dibujo, c * C, yq);
      // los bonus sueltan un destello de vez en cuando
      if (!sim.valor && !giro && k < LADO && !calma.matches) { const w = (reloj / 90 + (k * LADO + c) * 7.3) % 34; if (w < 3) { const a = w < 1 || w > 2 ? 1 : 2, x = c * C + 12, y = yq + 3; R(x - a, y, a * 2 + 1, 1, P.pergamino2); R(x, y - a, 1, a * 2 + 1, P.pergamino2); R(x, y, 1, 1, P.oro2); } }
    }
  }
  if (fase === 'pago') dibujarGrupos(C); else if (fase === 'oneshot') dibujarOneShot(C); else if (fase === 'evento') dibujarEvento(paso.eventos[nEvento], C);
  dibujarBomba(C);
  g.restore(); fino = 0;
  dibujarTurbo(x + an + 1, vy);
  // los rolls gratis van en su propio cartel, sin tapar los normales
  if (gratis) {
    const t = lado || !signo ? `+${gratis} GRATIS` : '+' + gratis, w = t.length * 6 + 5, gx = lado ? x + an - w - 2 : px + pw + 2, gy = lado ? y - 9 - (reloj % 600 < 300 ? 1 : 0) : y + 3;
    R(gx - 1, gy - 1, w + 2, 13, P.tinta); R(gx, gy, w, 11, P.bosque1); R(gx, gy, w, 1, P.bosque2); T(t, gx + w / 2, gy + 2, P.pergamino2, { al: 1 });
  }
  // mensaje
  const my = vy + VENTANA + 3, u = ultimo;
  R(x + 4, my, an - 8, 11, P.tinta); R(x + 5, my + 1, an - 10, 9, P.noche);
  const msj = fase === 'girando' ? (u.eraGratis ? 'ROLL GRATIS...' : 'GIRANDO...')
    : fase === 'oneshot' ? '¡HIT! ¡HIT! ¡HIT!'
    : fase === 'evento' && paso.eventos[nEvento].tipo !== 'gema' ? TITULOS[paso.eventos[nEvento].tipo]
    : fase === 'pago' || fase === 'caida' || fase === 'evento' ? (!paso.grupos.length ? `EXPLOSIÓN +${paso.base}` : nPaso ? `CASCADA ${nPaso}  +${paso.base}${paso.triple > 1 ? ' X3' : ''}` : `${paso.grupos.length} GRUPO${paso.grupos.length === 1 ? '' : 'S'}  +${paso.base}`)
    : fase === 'cierre' || fase === 'fin' ? (!u ? '' : u.por * u.ruleta !== 1 && !u.oneShot ? `${u.base} X ${String(u.por * u.ruleta).replace('.', ',')} = ${u.total}` : 'TOTAL +' + u.total)
    : auto || gratis ? 'AUTO' : 'BAJA LA PALANCA';
  T(msj, cx0, my + 2, fase !== 'listo' && fase !== 'girando' ? P.oro2 : P.bosque2, { al: 1 });
}
// Destaca los grupos conectados uno por uno y apaga lo demas.
function dibujarGrupos(C) {
  const dt = reloj - tFase, de = new Map(), ver = paso.grupos.filter((q, i) => dt > i * 22);
  ver.forEach((q, i) => q.casillas.forEach(k => de.set(k, i)));
  if (dt > 40) for (let k = 0; k < LADO * LADO; k++) if (!de.has(k)) g.drawImage(trama(C * fino, fino, 11), (k % LADO) * C, (k / LADO | 0) * C, C, C);
  ver.forEach((q, i) => {
    const s = N.simbolos[q.simbolo], edad = dt - i * 22, nace = edad < 130, col = q.raro ? (reloj % 200 < 100 ? P.magia : P.carmesi2) : LUZ_FRUTA[s.dibujo], tiene = k => de.get(k) === i;
    // losa encendida
    q.casillas.forEach((k, j) => {
      const c = k % LADO, cx = c * C, cy = (k / LADO | 0) * C;
      R(cx, cy, C, C, nace ? P.pergamino2 : (Math.floor(reloj / 90) + j) % 6 === 0 ? P.oro2 : col); R(cx + 2, cy + 2, C - 4, C - 4, nace ? P.oro2 : P.pergamino2);
      // puente de luz entre piezas conectadas
      if (c < LADO - 1 && tiene(k + 1)) R(cx + C - 4, cy + 4, 8, 8, nace ? P.oro2 : P.pergamino2);
      if (tiene(k + LADO)) R(cx + 4, cy + C - 4, 8, 8, nace ? P.oro2 : P.pergamino2);
    });
    q.casillas.forEach((k, j) => {
      const c = k % LADO, cx = c * C, cy = (k / LADO | 0) * C, salta = calma.matches ? 0 : nace ? -4 : Math.round(Math.sin(reloj / 90 + j) * 1.4);
      const otro = (dc, df) => c + dc < 0 || c + dc >= LADO || de.get(k + dc + df * LADO) !== i;
      if (otro(0, -1)) R(cx - 1, cy - 1, C + 2, 2, P.oro2); if (otro(0, 1)) R(cx - 1, cy + C - 1, C + 2, 2, P.oro2);
      if (otro(-1, 0)) R(cx - 1, cy - 1, 2, C + 2, P.oro2); if (otro(1, 0)) R(cx + C - 1, cy - 1, 2, C + 2, P.oro2);
      pieza(s.dibujo, cx, cy + salta);
    });
  });
  for (const q of ver) if (q.pago && (q.casillas.length > 3 || q.raro)) {
    const med = f => q.casillas.reduce((a, k) => a + f(k), 0) / q.casillas.length, e = q.casillas.length > 5 || q.raro ? 2 : 1, an = String(q.pago).length * 3 * e + 8;
    T('+' + q.pago, Math.max(an, Math.min(LADO * C - an, (med(k => k % LADO) + .5) * C)), (med(k => k / LADO | 0) + .5) * C - 3 * e, q.raro ? P.pergamino2 : P.oro2, { al: 1, e, borde: P.tinta });
  }
}
const LUZ_FRUTA = { manzana: P.carmesi2, limon: P.oro1, uva: P.magia, naranja: P.antorcha, arandano: P.acero1, trebol: P.bosque2, cereza: P.carmesi1, sandia: P.bosque1 };
function dibujarPalanca(m) {
  const { px, py, kx, ky } = palancaPos(m), pasos = 26;
  R(px - 8, py - 6, 16, 12, P.tinta); R(px - 7, py - 5, 14, 10, P.piedra1); R(px - 7, py - 5, 14, 1, P.piedra3); R(px - 3, py - 3, 6, 6, P.tinta);
  for (const [gr, col, d] of [[6, P.tinta, -3], [4, P.piedra1, -2], [2, P.piedra3, -2]])
    for (let i = 0; i <= pasos; i++) R(px + (kx - px) * i / pasos + d, py + (ky - py) * i / pasos + d, gr, gr, col);
  const bola = (rad, col, dx, dy) => { for (let y = -rad; y <= rad; y++) { const a = Math.floor(Math.sqrt(rad * rad - y * y + rad * .7)); R(kx + dx - a, ky + dy + y, a * 2 + 1, 1, col); } };
  bola(9, P.tinta, 0, 0); bola(8, P.carmesi0, 0, 0); bola(7, P.carmesi1, -1, -1); bola(4, P.carmesi2, -2, -2); R(kx - 5, ky - 5, 3, 2, P.pergamino2);
  if (fase === 'listo' && !auto && !partida()?.gratis && !panel && !pal.tomada && !pal.sola && reloj - tFase > 1800) {
    const o = Math.floor(reloj / 160) % 6;
    for (const [q, c] of [[1, P.tinta], [0, P.oro2]]) for (let i = 0; i < 5; i++) R(kx - 4 + i - q, ky + 13 + i + o - q, 9 - i * 2 + q * 2, 1 + q * 2, c);
  }
}
// El mago mide 28x30 sin escalar. (x, y) es la base, al centro.
const EFECTOS = {
  mago: { col: [P.magia, P.oro2], grito: '¡ABRACADABRA!' }, fuego: { col: [P.antorcha, P.carmesi2], grito: '¡ARDE TODO!' },
  gato: { col: [P.carmesi2, P.pergamino2], grito: '¡MIAUUU!' }, dorado: { col: [P.oro2, P.acero2], grito: '¡PURO ORO!' },
};
function dibujarMago(x, y, e, quien = cuenta.avatar) {
  const ef = EFECTOS[quien], esGato = quien === 'gato';
  const cara = reloj < animo.hasta ? animo.cara : 'normal', feliz = cara === 'feliz', triste = cara === 'triste', gira = fase === 'girando' && pantalla === 'nivel';
  const salto = feliz && !calma.matches ? Math.round(Math.abs(Math.sin(reloj / 150)) * 3) : 0;
  const X = Math.round(x - 14 * e), Y = Math.round(y - 30 * e - salto * e);
  const D = (n, dx, dy) => { const im = sprite(n); g.drawImage(im, X + dx * e, Y + dy * e, im.width * e, im.height * e); };
  const Q = (dx, dy, w, h, c) => R(X + dx * e, Y + dy * e, w * e, h * e, c);
  D(quien, 0, 0);
  if (esGato) {
    const pata = feliz ? 1 + Math.floor(reloj / 110) % 2 * 4 : triste ? 15 : 8 + (Math.floor(reloj / 450) % 2) * 2;
    D('pata', 21, pata); bastonEn = { x: X + 25 * e, y: Y + (pata + 3) * e };
    for (const ox of [6, 18]) {
      if (feliz) { Q(ox, 9, 1, 2, P.tinta); Q(ox + 1, 8, 2, 1, P.tinta); Q(ox + 3, 9, 1, 2, P.tinta); }
      else if (triste || reloj % 3400 < 130) Q(ox, 10, 4, 1, P.tinta);
      else { Q(ox, 8, 4, 4, P.tinta); Q(ox + 1 + (gira ? Math.floor(reloj / 90) % 3 - 1 : 0), 8, 1, 2, P.pergamino2); }
    }
    Q(11, 13, 2, 1, P.tinta); Q(14, 13, 2, 1, P.tinta); Q(13, 14, 1, 1, feliz ? P.carmesi2 : P.tinta);
  } else {
    const alto = feliz ? 0 : triste ? 9 : 6 + (Math.floor(reloj / 600) % 2);
    D('baston_' + quien, 19, alto); Q(22, alto < 3 ? 21 : 23, 4, 2, P.pergamino1);
    bastonEn = { x: X + 23.5 * e, y: Y + (alto + 3) * e };
    // cejas, ojos y boca
    for (const ox of [9, 15]) {
      Q(ox, triste ? 14 : 13, 3, 1, P.pergamino2);
      if (feliz) { Q(ox, 15, 1, 1, P.tinta); Q(ox + 1, 14, 1, 1, P.tinta); Q(ox + 2, 15, 1, 1, P.tinta); }
      else if (triste || reloj % 3400 < 130) Q(ox, 15, 3, 1, P.tinta);
      else { Q(ox, 14, 3, 2, P.tinta); Q(ox + 1 + (gira ? Math.floor(reloj / 90) % 3 - 1 : 0), 14, 1, 1, P.pergamino2); }
    }
    if (feliz) Q(12, 19, 4, 2, P.carmesi1); else if (triste) Q(12, 19, 3, 1, P.carmesi0); else Q(12, 19, 4, 1, P.carmesi0);
  }
  // destellos del baston
  for (let i = 0; i < (feliz || gira ? 6 : 2); i++) {
    const a = i * 1.05 + reloj / (feliz ? 160 : 500), d = (feliz ? 7 : 5) * e;
    R(bastonEn.x + Math.cos(a) * d, bastonEn.y + Math.sin(a) * d, 1 + (e > 1), 1 + (e > 1), ef.col[i % 2]);
  }
  const f = reloj < animo.hasta && animo.frase;
  if (f && y - 30 * e - 22 > maquina().base - 4 || f && e > 2) {
    const w = f.length * 6 + 7, gx = Math.max(2, Math.round(x - w / 2)), gy = Math.round(y - 30 * e - 20);
    R(gx, gy + 1, w, 13, P.tinta); R(gx + 1, gy, w - 2, 15, P.tinta); R(gx + 1, gy + 1, w - 2, 13, P.pergamino2); R(x - 2, gy + 14, 5, 2, P.tinta); R(x - 1, gy + 14, 3, 1, P.pergamino2);
    T(f, gx + w / 2, gy + 4, P.tinta, { al: 1 });
  }
}
function dibujarNivel() {
  const m = maquina();
  pintarFondo(N.fondo);
  if (transicion) {
    // El escenario viejo se retira hacia la izquierda.
    const u = (reloj - transicion.t0) / 700, corteX = Math.round(W * (1 - u));
    if (u >= 1) transicion = null;
    else { g.save(); g.beginPath(); g.rect(0, 0, corteX, H); g.clip(); pintarFondo(transicion.de); g.restore(); R(corteX, 0, 3, H, P.oro2); R(corteX + 3, 0, 1, H, P.pergamino2); }
  }
  // cabecera
  const L = m.x - 1;
  boton(L + 6, m.cab, 22, 16, '', salir); R(L + 13, m.cab + 7, 9, 2, P.pergamino2); for (let i = 0; i < 4; i++) R(L + 13 + i, m.cab + 7 - i, 1, 2 + i * 2, P.pergamino2);
  boton(L + ANCHO - 18, m.cab, 22, 16, '', () => { cuenta.sonido = !cuenta.sonido; guardar(); SON.boton(); }); iconoSonido(L + ANCHO - 13, m.cab + 3);
  T('OBJETIVO ' + N.k, L + ANCHO / 2 + 5, m.cab + 5, P.pergamino2, { al: 1, borde: P.tinta });
  const by = m.cab + 19;
  R(L + 5, by, ANCHO, 15, P.tinta); R(L + 6, by + 1, ANCHO - 2, 13, P.piedra1); R(L + 7, by + 2, (ANCHO - 4), 11, P.noche);
  const w = Math.min((ANCHO - 4), Math.round((ANCHO - 4) * visibles / N.meta));
  if (w > 0) { R(L + 7, by + 2, w, 11, P.oro1); R(L + 7, by + 2, w, 2, P.oro2); R(L + 7, by + 11, w, 2, P.oro0); }
  T(`${Math.round(visibles)} / ${N.meta}`, L + ANCHO / 2 + 5, by + 4, P.pergamino2, { al: 1, borde: P.tinta });
  g.save(); if (sacudida > 0) g.translate(Math.round(Math.random() * 4 - 2), Math.round(Math.random() * 2 - 1));
  dibujarMaquina(m); dibujarCarteles(m); g.restore();
  // abajo: mago, botones y palanca. En pantallas anchas el mago va al lado de la maquina.
  const al = Math.min(m.libre, m.brazo + 34), ancho = margen() >= 85, e = m.libre > 84 ? 2 : 1.5;
  if (ancho) dibujarMago(m.x - 49, m.base - 10, 3); else dibujarMago(x0 + 34, m.base + al - 3, e);
  zonas.push(ancho ? { x: m.x - 95, y: m.base - 100, w: 88, h: 92, fn: tocarMago } : { x: x0 + 2, y: m.base + 4, w: 62, h: al, fn: tocarMago }); // DEMO
  const bx = ancho ? x0 + 30 : x0 + 68, bw = ancho ? 100 : 66, bh = Math.min(36, Math.floor((al - 12) / 2)), b0 = m.base + 4 + Math.floor((al - 10 - bh * 2) / 2);
  boton(bx, b0, bw, bh, auto ? 'PARAR' : 'AUTO ROLL', () => { auto = !auto; SON.boton(); }, { color: auto ? 'rojo' : 'verde' });
  boton(bx, b0 + bh + 3, bw, bh, '', () => { abrirPanel('menu'); SON.boton(); }, { color: 'oro' });
  rotuloMonedas('MENÚ', bx, b0 + bh + 3, bw, bh);
  dibujarPalanca(m);
  zonas.push({ x: x0 + 136, y: m.base, w: 44, h: H - m.base, palanca: true });
  for (const r of rayos) {
    const u = (reloj - r.t0) / 420; if (u < 0) continue;
    for (let i = 0; i < 8; i++) {
      const v = u - i * .06; if (v < 0 || v > 1) continue;
      R(bastonEn.x + (r.x - bastonEn.x) * v - 1, bastonEn.y + (r.y - bastonEn.y) * v - Math.sin(v * Math.PI) * 24 - 1, 4 - i / 3, 4 - i / 3, i < 2 ? P.pergamino2 : EFECTOS[cuenta.avatar].col[i % 2]);
    }
    if (u > .9) for (let i = 0; i < 8; i++) R(r.x + Math.cos(i * .785) * (u - .9) * 26, r.y + Math.sin(i * .785) * (u - .9) * 26, 2, 2, EFECTOS[cuenta.avatar].col[i % 2]);
  }
  for (const q of chispas) R(q.x, q.y, q.t < 200 ? 2 : 1, q.t < 200 ? 2 : 1, q.t < 90 ? P.pergamino2 : q.c);
  for (const q of particulas) S('monedita', q.x, q.y);
  if (fase === 'oneshot') textoOneShot(m);
  for (const f of flotantes) {
    const u = (reloj - f.t0) / 1000;
    if (f.hit) T(f.s, f.x, f.y - u * 14, f.color, { al: 1, e: u < .08 ? 3 : 2, borde: P.tinta });
    else {
      const e = f.grande && f.s.length < 8 ? 3 : 2, y = m.y + (f.bonus ? 40 + f.fila * 22 : 18 + Math.round(VENTANA * .69)) - Math.min(1, u * 3) * 10;
      T(f.s, m.x + ANCHO / 2, y, f.color, { al: 1, e, borde: P.tinta, grueso: 2 });
    }
  }
}
function iconoSonido(x, y) {
  const c = P.pergamino2; R(x, y + 3, 3, 4, c); R(x + 3, y + 2, 1, 6, c); R(x + 4, y + 1, 1, 8, c); R(x + 5, y, 1, 10, c);
  if (cuenta.sonido) { R(x + 7, y + 3, 1, 4, c); R(x + 9, y + 1, 1, 8, c); R(x + 11, y, 1, 10, c); } else for (let i = 0; i < 5; i++) R(x + 7 + i, y + 3 + i, 1, 1, c), R(x + 11 - i, y + 3 + i, 1, 1, c);
}

// ---------- Inicio ----------
function dibujarInicio() {
  const cy = H >> 1;
  pintarFondo(objetivo(cuenta.record).fondo);
  R(0, 0, W, 21, P.tinta); R(0, 0, W, 19, P.madera0); R(0, 18, W, 1, P.madera2);
  corazones(x0 + 6, 3);
  T(cuenta.vidas < VIDAS_MAX ? '+1 EN ' + proximaVida() : 'VIDAS', x0 + 72, 6, P.pergamino1);
  boton(x0 + 152, 0, 22, 17, '+', () => { abrirPanel('vidas'); SON.boton(); }, { color: 'verde' });
  const ty = Math.max(30, cy - 120);
  R(x0 + 14, ty, 152, 38, P.tinta); R(x0 + 15, ty + 1, 150, 36, P.carmesi1); R(x0 + 15, ty + 1, 150, 2, P.carmesi2); R(x0 + 15, ty + 33, 150, 4, P.carmesi0);
  for (let i = 0; i < 12; i++) for (const yy of [ty + 4, ty + 30]) R(x0 + 20 + i * 12, yy, 3, 3, Math.floor(reloj / 300 + i) % 3 ? P.oro0 : P.oro2);
  T('SLOCKS', x0 + 90, ty + 10, P.oro2, { al: 1, e: 3, borde: P.tinta });
  dibujarMago(x0 + 90, cy + 34, 3);
  const y = cy + 38; marco(x0 + 14, y, 152, 72);
  T('RÉCORD: OBJETIVO ' + cuenta.record, x0 + 90, y + 12, P.carmesi1, { al: 1 });
  boton(x0 + 24, y + 24, 132, 22, 'JUGAR', () => { SON.boton(); empezar(); }, { color: 'verde' });
  boton(x0 + 24, y + 48, 132, 17, 'AVATARES', () => { SON.boton(); abrirPanel('avatares'); });
  const seguro = reloj < borrarHasta; // pide un segundo toque antes de borrar
  boton(x0 + 24, y + 78, 132, 17, seguro ? '¿SEGURO? OTRA VEZ' : 'DEMO: EMPEZAR DE 0', () => {
    if (!seguro) { borrarHasta = reloj + 3000; SON.boton(); return; }
    borrarHasta = 0; Object.assign(cuenta, cuentaNueva()); guardar(); SON.perder();
  }, { color: 'rojo' });
}
let borrarHasta = 0;

// ---------- Paneles ----------
// La compra con dinero real es simulada: aqui se conectaran las tiendas de Apple y Google.
const comprarDiamantes = () => { cuenta.diamantes += AJUSTES.diamantesPaquete; guardar(); SON.compra(); };
const cerrar = () => { panel = null; SON.boton(); };
function botonPrecio(x, y, w, h, precio, icono, tengo, fn) {
  const puede = precio !== null && tengo >= precio;
  boton(x, y, w, h, precio === null ? 'MÁX' : '', () => { if (puede) { fn(); guardar(); SON.compra(); } else SON.no(); }, { color: puede ? 'verde' : 'madera' });
  if (precio === null) return;
  const an = String(precio).length * 6 + 9, bx = Math.round(x + (w - an) / 2);
  T(precio, bx, y + (h - 7 >> 1), puede ? P.pergamino2 : P.pergamino0); S(icono, bx + an - 8, y + (h - 7 >> 1) - (icono === 'monedita' ? 0 : 0));
}
// Texto y monedas de la run, centrados sobre un boton.
function rotuloMonedas(t, x, y, w, h, e = 1) {
  const mon = partida()?.monedas ?? 0, an = (t.length * 6 + 11 + String(mon).length * 6) * e, tx = Math.round(x + (w - an) / 2), ty = Math.round(y + (h - 7 * e) / 2);
  T(t, tx, ty, P.tinta, { e }); S('monedita', tx + (t.length * 6 + 2) * e, ty, e); T(mon, tx + (t.length * 6 + 11) * e, ty, P.tinta, { e });
}
const NOMBRES_FRUTAS = { manzana: 'MANZANA', limon: 'LIMÓN', uva: 'UVA', naranja: 'NARANJA', arandano: 'ARÁNDANO', trebol: 'TRÉBOL', cereza: 'CEREZA', sandia: 'SANDÍA' };
const TEXTOS_EVENTOS = { payaso: ['PAYASOS', '3 CAJAS'], rayo: ['RAYOS', 'BORRA 1 FRUTA'], gema: ['GEMA', 'COME 10'], bomba: ['BOMBA', 'EXPLOTA EN 3'],
  carta: ['RULETA', 'X0,5 A X10'], dragon: ['DRAGÓN', 'QUEMA 1 FILA'], oro: ['LLUVIA', 'PAGA TRIPLE'], iman: ['IMÁN', 'JUNTA 1 FRUTA'] };
const num = (v, dec = 2) => String(+v.toFixed(dec)).replace('.', ','), porc = v => num(v * 100);
// Tarjeta de la tienda: toda la tarjeta es el boton de compra.
function tarjeta(x, y, w, h, { id, dibujo, nombre, cambio }, p) {
  const c = p.compras, cuesta = precio(id, c), puede = cuesta !== null && p.monedas >= cuesta, alta = h >= 48, ap = dedo && dentro(dedo, x, y, w, h) ? 1 : 0, u = alta ? 26 : 20, hb = alta ? 15 : 12;
  R(x + 1, y, w - 2, h, P.tinta); R(x, y + 1, w, h - 2, P.tinta); R(x + 1, y + 1 + ap, w - 2, h - 2 - ap, P.pergamino2);
  icono(dibujo, x + 2, y + 2 + ap, u); const tx = x + u + 3;
  T(nombre, tx, y + (alta ? 5 : 4) + ap, c[id] ? P.bosque1 : P.carmesi1); T(cambio, tx, y + (alta ? 16 : 14) + ap, P.tinta);
  const by = y + h - hb - 1, junto = by - (y + u) < 9, xb = junto ? x + w - 33 : x + 1, wb = junto ? 32 : w - 2, max = AJUSTES.tienda[id].max, van = c[id] || 0, y0 = y + u + 1, hp = junto ? 7 : Math.min(7, by - y0 - 2), ancho = junto ? w - 40 : w - 8, yp = junto ? by + 2 : by - hp - 1 - (by - y0 - 2 - hp >> 1) + ap;
  // Barra de progreso: un tramo por compra. Si la tarjeta es baja, va en la misma linea que el precio.
  R(x + 4, yp, ancho, hp, P.tinta);
  for (let i = 0; i < max; i++) { const a = x + 5 + Math.round(i * (ancho - 1) / max), b = x + 4 + Math.round((i + 1) * (ancho - 1) / max); R(a, yp + 1, b - a, hp - 2, i < van ? P.oro1 : P.pergamino0); if (i < van) R(a, yp + 1, b - a, 1, P.oro2); }
  R(xb, by, wb, hb, puede ? P.bosque1 : P.piedra1); R(xb, by, wb, 1, puede ? P.bosque2 : P.piedra2);
  const t = cuesta === null ? junto ? 'MÁX' : 'MÁXIMO' : String(cuesta), an = t.length * 6 + (cuesta === null ? 0 : 8), px = Math.round(xb + (wb - an) / 2), py = by + (hb - 7 >> 1) + 1;
  T(t, px, py, puede ? P.pergamino2 : P.piedra3); if (cuesta !== null) S('monedita', px + an - 6, py);
  zonas.push({ x, y, w, h, fn: () => { if (!puede) return SON.no(); p.monedas -= cuesta; c[id] = (c[id] || 0) + 1; N = objetivo(p.k, c); guardar(); SON.compra(); vibrar(15); } });
}
function equis(x, y, w, h) { boton(x, y, w, h, '', cerrar, { color: 'rojo' }); const cx = x + (w >> 1), cy = y + (h >> 1) - 1; for (let i = -4; i <= 4; i++) { R(cx + i - 1, cy + i, 3, 1, P.pergamino2); R(cx - i - 1, cy + i, 3, 1, P.pergamino2); } }
const PANELES = {
  menu(cy) {
    const w = Math.min(W - 6, 210), h = Math.min(H - 8, 300), x = (W - w) >> 1, y = cy - (h >> 1), a = Math.floor((h - 62) / 5) - 4;
    marco(x, y, w, h); T('MENÚ', x + 14, y + 15, P.carmesi1, { e: 2 }); equis(x + w - 40, y + 10, 30, 26);
    const ir = tipo => () => { SON.boton(); abrirPanel(tipo); };
    [['', ir('tienda'), 'oro'], ['PREMIOS', ir('premios')], ['AVATARES', ir('avatares')], ['SONIDO: ' + (cuenta.sonido ? 'SÍ' : 'NO'), () => { cuenta.sonido = !cuenta.sonido; guardar(); SON.boton(); }], ['SALIR DE LA RUN', () => { SON.boton(); panel = null; salir(); }, 'rojo']]
      .forEach(([t, fn, color], i) => boton(x + 12, y + 44 + i * (a + 4), w - 24, a, t, fn, { color }));
    rotuloMonedas('TIENDA', x + 12, y + 44, w - 24, a, 2);
  },
  // Una sola pantalla con todo: arriba las frutas, abajo el resto.
  tienda(cy) {
    const w = Math.min(W - 4, 250), h = Math.min(H - 4, 440), x = (W - w) >> 1, y = cy - (h >> 1), p = partida(), c = p.compras, a = Math.floor((h - 94) / 6) - 2, an = Math.floor((w - 18) / 2);
    marco(x, y, w, h);
    T('TIENDA', x + 11, y + 13, P.carmesi1, { e: 2 }); S('monedita', x + 90, y + 13, 2); T(p.monedas, x + 104, y + 13, P.tinta, { e: 2 }); equis(x + w - 38, y + 8, 30, 24);
    const sig = f => objetivo(p.k, { ...c, [f]: (c[f] || 0) + 1 }), rara = (n, d) => n.raros.find(q => q.dibujo === d).chance;
    const frutas = N.frutas.map((f, i) => [f.dibujo, f.dibujo, NOMBRES_FRUTAS[f.dibujo], f.valor, sig(f.dibujo).frutas[i].valor, '']);
    const mejoras = [['multi', 'multi', 'MULTI', 'X' + (2 + N.multiBase), 'X' + (2 + sig('multi').multiBase), ''], ['masmulti', 'multi', 'MÁS MULTI', porc(rara(N, 'multi')), porc(rara(sig('masmulti'), 'multi')), '%'],
      ['potencia', 'dragon', 'EVENTOS', 'X' + num(N.potencia), 'X' + num(sig('potencia').potencia), ''], ['oneshot', 'siete', 'ONE SHOT', porc(rara(N, 'siete')), porc(rara(sig('oneshot'), 'siete')), '%']];
    let yy = y + 36;
    for (const [titulo, lista] of [['FRUTAS: MÁS PUNTOS', frutas], ['MULTI Y EVENTOS', mejoras]]) {
      T(titulo, W / 2, yy, P.madera1, { al: 1 }); yy += 10;
      lista.forEach(([id, dibujo, nombre, hoy, luego, fin], i) => tarjeta(x + 8 + (i % 2) * (an + 2), yy + (i >> 1) * (a + 2), an, a, { id, dibujo, nombre, cambio: precio(id, c) === null ? hoy + fin : `${hoy}>${luego}${fin}` }, p));
      yy += lista.length / 2 * (a + 2) + 1;
    }
    const b = y + h - 35; boton(x + 8, b, 46, 26, 'DEMO +5', () => { p.monedas += 5; guardar(); SON.compra(); }, { color: 'rojo' }); boton(x + 57, b, w - 65, 26, 'VOLVER A JUGAR', cerrar, { color: 'oro' });
  },
  avatares(cy) {
    const h = 256, y = cy - h / 2; marco(x0 + 3, y, 174, h);
    T('AVATARES', x0 + 14, y + 13, P.carmesi1, { e: 2 }); S('diamantito', x0 + 128, y + 15); T(cuenta.diamantes, x0 + 140, y + 13, P.tinta, { e: 2 });
    AVATARES.forEach((a, i) => {
      const yy = y + 34 + i * 41, mio = cuenta.avatares.includes(a.id), uso = cuenta.avatar === a.id;
      R(x0 + 10, yy, 160, 39, P.pergamino2); R(x0 + 10, yy + 38, 160, 1, P.pergamino0);
      dibujarMago(x0 + 29, yy + 36, 1, a.id); T(a.nombre, x0 + 50, yy + 9, P.carmesi1); T(a.efecto, x0 + 50, yy + 22, P.madera1);
      if (mio) boton(x0 + 126, yy + 9, 42, 20, uso ? 'EN USO' : 'USAR', () => { cuenta.avatar = a.id; guardar(); SON.boton(); }, { color: uso ? 'madera' : 'oro' });
      else botonPrecio(x0 + 126, yy + 9, 42, 20, a.precio, 'diamantito', cuenta.diamantes, () => { cuenta.diamantes -= a.precio; cuenta.avatares.push(a.id); cuenta.avatar = a.id; });
    });
    boton(x0 + 14, y + 201, 152, 18, `DEMO: COMPRAR ${AJUSTES.diamantesPaquete}`, comprarDiamantes, { color: 'rojo' }); S('diamantito', x0 + 150, y + 206);
    boton(x0 + 50, y + h - 34, 80, 20, 'VOLVER', cerrar, { color: 'oro' });
  },
  premios(cy) {
    const h = 294, y = cy - h / 2; marco(x0 + 3, y, 174, h);
    T('CONECTA 3 O MÁS', x0 + 90, y + 11, P.carmesi1, { al: 1 }); T('SOLO POR LOS LADOS', x0 + 90, y + 21, P.tinta, { al: 1 });
    N.frutas.forEach((q, i) => {
      const cx = x0 + 12 + (i % 2) * 80, yy = y + 33 + (i / 2 | 0) * 18;
      R(cx - 1, yy - 1, 77, 17, i % 4 === 0 || i % 4 === 3 ? P.pergamino2 : P.pergamino1); S(q.dibujo, cx, yy - 1); T(q.valor, cx + 20, yy + 4, P.tinta); T(Math.round(q.chance * 100) + '%', cx + 73, yy + 4, P.madera1, { al: 2 });
    });
    T('4 PAGAN X2, 5 X4, 6 X7', x0 + 90, y + 108, P.madera1, { al: 1 }); T('% = CHANCE POR ROLL', x0 + 90, y + 122, P.carmesi1, { al: 1 });
    const A = AJUSTES, txt = { siete: 'ONE SHOT', multi: 'TODO X2', extra: A.rollsGratis + ' GRATIS', cofre: Math.round(A.cofrePaga * 100) + '% DE META', vida: '1 VIDA', moneda: '1 MONEDA' };
    N.raros.filter(q => txt[q.dibujo]).forEach((q, k) => {
      const yy = y + 132 + k * 18, v = (q.chance * 100).toFixed(q.chance < .01 ? 2 : 0).replace('.', ',') + '%';
      if (k % 2 === 0) R(x0 + 9, yy, 162, 17, P.pergamino2);
      S(q.dibujo, x0 + 13, yy + 1); T(txt[q.dibujo], x0 + 34, yy + 6, k ? P.tinta : P.carmesi1); T(v, x0 + 167, yy + 6, P.madera1, { al: 2 });
    });
    boton(x0 + 12, y + h - 47, 156, 18, 'DEMO: PROBAR EVENTOS', () => { SON.boton(); abrirPanel('probar'); }, { color: 'rojo' });
    boton(x0 + 50, y + h - 28, 80, 18, 'VOLVER', cerrar, { color: 'oro' });
  },
  probar(cy) {
    const h = 268, y = cy - h / 2; marco(x0 + 10, y, 160, h); T('PROBAR UN EVENTO', x0 + 90, y + 13, P.carmesi1, { al: 1 });
    [['siete', ['ONE SHOT']], ...Object.entries(TEXTOS_EVENTOS)].forEach(([id, [nombre]], i) => {
      const yy = y + 26 + i * 23; boton(x0 + 20, yy, 140, 21, nombre, () => { cerrar(); forzar = id; if (fase === 'listo') pal.sola = true; }); S(id, x0 + 24, yy + 2);
    });
    boton(x0 + 50, y + h - 32, 80, 20, 'VOLVER', cerrar, { color: 'oro' });
  },
  vidas(cy) {
    const h = 164, y = cy - h / 2; marco(x0 + 10, y, 160, h);
    T(cuenta.vidas ? 'TUS VIDAS' : 'SIN VIDAS', x0 + 90, y + 14, P.carmesi1, { al: 1, e: 2 }); corazones(x0 + 60, y + 38);
    T(cuenta.vidas < VIDAS_MAX ? 'PRÓXIMA EN ' + proximaVida() : 'ESTÁN COMPLETAS', x0 + 90, y + 58, P.tinta, { al: 1 });
    T('TIENES ' + cuenta.diamantes, x0 + 90, y + 72, P.madera1, { al: 1 }); S('diamantito', x0 + 128, y + 71);
    if (cuenta.vidas < VIDAS_MAX) { T('5 VIDAS', x0 + 28, y + 90, P.tinta); botonPrecio(x0 + 90, y + 83, 62, 20, AJUSTES.diamantesVidas, 'diamantito', cuenta.diamantes, () => { cuenta.diamantes -= AJUSTES.diamantesVidas; cuenta.vidas = VIDAS_MAX; }); }
    boton(x0 + 20, y + 108, 140, 18, `DEMO: COMPRAR ${AJUSTES.diamantesPaquete}`, comprarDiamantes, { color: 'rojo' }); S('diamantito', x0 + 146, y + 113);
    boton(x0 + 50, y + h - 28, 80, 18, 'CERRAR', () => { cerrar(); if (!partida()) irAlInicio(); });
  },
  salir(cy) {
    const h = 104, y = cy - h / 2; marco(x0 + 10, y, 160, h);
    T('¿ABANDONAR?', x0 + 90, y + 16, P.carmesi1, { al: 1 }); S('corazon', x0 + 46, y + 28); T('PIERDES LA RUN', x0 + 62, y + 32, P.tinta);
    boton(x0 + 24, y + 48, 132, 20, 'SEGUIR JUGANDO', cerrar, { color: 'verde' });
    boton(x0 + 24, y + 74, 132, 18, 'SALIR', () => { vidasAlDia(); quitarVida(); cuenta.run = null; guardar(); irAlInicio(); }, { color: 'rojo' });
  },
  fin(cy) {
    const h = 140, y = cy - h / 2; marco(x0 + 10, y, 160, h);
    T('SIN ROLLS', x0 + 90, y + 14, P.carmesi1, { al: 1, e: 2 }); T('LLEGASTE AL OBJETIVO ' + fin.k, x0 + 90, y + 36, P.tinta, { al: 1 });
    T(fin.nuevo ? '¡NUEVO RÉCORD!' : 'RÉCORD: ' + cuenta.record, x0 + 90, y + 48, fin.nuevo ? P.bosque1 : P.madera1, { al: 1 });
    corazones(x0 + 60, y + 60);
    boton(x0 + 24, y + 77, 132, 24, 'NUEVA RUN', () => { SON.boton(); empezar(); }, { color: 'verde' });
    boton(x0 + 50, y + h - 34, 80, 20, 'INICIO', () => { SON.boton(); irAlInicio(); });
  },
};

// ---------- Dedo, mouse y teclado ----------
let dedo = null, zonaDedo = null;
const dentro = (p, x, y, w, h) => p.x >= x && p.x < x + w && p.y >= y && p.y < y + h;
const punto = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
cv.addEventListener('pointerdown', e => {
  dedo = punto(e); zonaDedo = zonas.findLast(z => dentro(dedo, z.x, z.y, z.w, z.h)) || null;
  try { cv.setPointerCapture(e.pointerId); } catch { /* puntero sintetico */ }
  if (zonaDedo?.palanca && fase === 'listo' && !auto && !partida().gratis && !pal.sola) Object.assign(pal, { tomada: true, y: dedo.y, v0: pal.v, vel: 0, movio: false });
});
cv.addEventListener('pointermove', e => {
  if (!dedo) return; dedo = punto(e);
  if (!pal.tomada) return;
  const dy = dedo.y - pal.y; if (Math.abs(dy) > 3) pal.movio = true;
  // La bola sigue al dedo: se despeja el angulo a partir de lo que bajo.
  const c = Math.cos(.32 + pal.v0 * ANG) - dy / maquina().brazo;
  pal.v = Math.max(0, Math.min(1, (Math.acos(Math.max(-1, Math.min(1, c))) - .32) / ANG));
  if (pal.v >= .92) { pal.tomada = false; pal.vel = 0; tirar(); }
});
function soltar(e) {
  if (e.type === 'pointerup' && zonaDedo?.fn && dedo && dentro(dedo, zonaDedo.x, zonaDedo.y, zonaDedo.w, zonaDedo.h)) zonaDedo.fn();
  if (pal.tomada) { pal.tomada = false; pal.vel = 0; if (e.type === 'pointerup' && !pal.movio) pal.sola = true; }
  dedo = zonaDedo = null;
}
cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar);
addEventListener('keydown', e => {
  if (e.repeat || e.metaKey || e.ctrlKey) return;
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); if (pantalla === 'nivel' && !panel && fase === 'listo' && !auto) pal.sola = true; }
  else if (k === 'escape') { if (panel && panel !== 'fin') cerrar(); else if (pantalla === 'nivel' && !panel) salir(); }
  else if (pantalla === 'nivel' && !panel && k === 'a') auto = !auto;
  else if (pantalla === 'nivel' && !panel && k === 'p') abrirPanel('menu');
});

// ---------- Ciclo ----------
function avanzar(dt) {
  reloj += dt; sacudida -= dt;
  if (pal.sola) { pal.v += dt / (auto ? 130 : 220); if (pal.v >= 1) { pal.v = 1; pal.sola = false; pal.vel = 0; tirar(); } }
  else if (!pal.tomada) { pal.vel += (-pal.v * .00022 - pal.vel * .011) * dt; pal.v += pal.vel * dt; if (Math.abs(pal.v) < .003 && Math.abs(pal.vel) < .0002) pal.v = pal.vel = 0; }
  if (pantalla === 'nivel') {
    if (fase === 'girando') {
      const t = reloj - giro.t0;
      if (Math.floor(t / 70) !== Math.floor((t - dt) / 70)) SON.giro();
      giro.dur.forEach((d, c) => { if (t >= d * .8 && !giro.frenado[c]) { giro.frenado[c] = true; if (c % 3 === 1) { SON.freno(c); vibrar(8); } } });
      if (t >= giro.dur[LADO - 1]) { giro = null; if (ultimo.pasos.length) mostrarPaso(0); else cerrarRoll(); }
    } else if (fase === 'pago') {
      const espera = !paso.grupos.length ? 0 : paso.especial ? 1400 : veloz() ? (nPaso ? 330 : 480) : nPaso ? 560 : 800;
      if (reloj - tFase >= espera) { if (paso.eventos.length) lanzar(0); else dejarCaer(); }
    } else if (fase === 'evento') {
      const ev = paso.eventos[nEvento], t = (reloj - tFase) / durEvento(ev);
      sonidoEvento(ev, t, dt / durEvento(ev));
      if (t >= 1) {
        const multis = (ev.cajas || []).filter(c => c === 'multi').length, ru = signo?.ruleta ?? 1;
        if (multis) anunciar((signo?.por ?? 1) + multis, ru);
        if (ev.tipo === 'carta') anunciar(signo?.por ?? 1, ru === 1 ? ev.por : Math.max(ru, ev.por));
        if (nEvento + 1 < paso.eventos.length) lanzar(nEvento + 1); else dejarCaer(); }
    } else if (fase === 'caida') {
      if (reloj - tFase >= CAIDA) { SON.freno(nPaso * 3); if (nPaso + 1 < ultimo.pasos.length) mostrarPaso(nPaso + 1); else cerrarRoll(); }
    } else if (fase === 'oneshot') {
      avanzarOneShot(reloj - tFase, dt);
      if (reloj - tFase >= FINAL) { fase = 'cierre'; tFase = reloj - 5000; paso = null; ultimo.oneShot = true; flotantes.push({ t0: reloj, s: `+${AJUSTES.monedasOneShot} MONEDAS`, color: P.oro2, bonus: true, fila: 3, dura: 1700 }); }
    } else if (fase === 'cierre') {
      if (reloj - tFase >= (ultimo.por > 1 || ultimo.ruleta !== 1 || ultimo.total >= N.meta * .2 ? 1500 : veloz() ? 150 : 300)) { const p = partida(), n = pasarObjetivos(p); signo = null;
        if (ultimo.turboNuevo) { flotantes.push({ t0: reloj, s: `¡TURBO X${AJUSTES.turboVelocidad}!`, color: P.antorcha, bonus: true, fila: 3, dura: 2600 }); SON.objetivo(); hablar('feliz', '¡A VOLAR!', 2500); }
        if (n) { cambiarObjetivo(n); guardar(); }
        fase = 'listo'; tFase = reloj;
      }
    } else if (fase === 'listo' && !pausado() && terminoRun(partida())) terminar();
    else if (fase === 'listo' && (auto || partida()?.gratis > 0) && !pausado() && !pal.sola && pal.v < .4) pal.sola = true;
    const meta = fase === 'girando' || !partida() ? visibles : ['pago', 'evento', 'caida'].includes(fase) ? Math.min(ultimo.antes + ultimo.pasos.slice(0, nPaso + 1).reduce((a, q) => a + q.base, 0), partida().creditos) : fase === 'oneshot' && !show.exploto ? visibles : partida().creditos;
    if (visibles < meta) visibles = Math.min(meta, visibles + Math.max(1, N.meta / 900) * dt);
  }
  for (const q of particulas) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += .00045 * dt; }
  for (const q of chispas) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; }
  chispas = chispas.filter(q => q.t < 380);
  rayos = rayos.filter(r => reloj - r.t0 < 620);
  particulas = particulas.filter(q => q.y < H); flotantes = flotantes.filter(f => reloj - f.t0 < (f.dura ? f.dura : f.hit ? 480 : f.grande || f.bonus ? 1300 : 650));
}
function dibujar() {
  zonas = [];
  if (pantalla === 'inicio') dibujarInicio(); else dibujarNivel();
  if (panel) { zonas = []; velo(); PANELES[panel](H >> 1); }
}
let antes = 0;
function ciclo(t) { const dt = Math.min(50, t - antes); antes = t;
  // El turbo acelera los rolls y las cascadas; los eventos van al doble, para alcanzar a verlos, y el one shot a su ritmo.
  const veces = turboAhora().activo && pantalla === 'nivel' && !pausado() && fase !== 'oneshot' && fase !== 'fin' ? fase === 'evento' ? 2 : AJUSTES.turboVelocidad : 1;
  // Sin turbo, todo el roll y sus eventos corren un 20% mas rapido.
  const ritmo = !turboAhora().activo && ['girando', 'pago', 'caida', 'evento', 'cierre'].includes(fase) ? AJUSTES.ritmo : 1;
  for (let i = 0; i < veces; i++) avanzar(dt * ritmo);
  tocarMusica(); dibujar(); requestAnimationFrame(ciclo); }

function iniciar(previo) {
  let s = previo?.cuenta;
  try { s ??= JSON.parse(localStorage.getItem('slocks')); } catch { /* cuenta nueva */ }
  if (s?.version === VERSION) Object.assign(cuenta, s);
  medir(); vidasAlDia(); if (cuenta.run) montar();
  requestAnimationFrame(t => { antes = t; ciclo(t); });
}
window.claude?.hot?.snapshot?.(() => ({ cuenta }));
if (window.claude?.hot?.ready) window.claude.hot.ready(iniciar); else iniciar(window.claude?.hot?.data);
