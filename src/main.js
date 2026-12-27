// =====================================================================
//  LOLA — MAIN: pantallas, simulación local contra bots, dibujo y controles.
// =====================================================================

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NOMBRES_BOT = ['Bot Hierro', 'Bot Brasa', 'Bot Niebla', 'Bot Trueno'];
const fmt = (v) => Number.isInteger(v) ? String(v) : String(Math.round(v * 10) / 10).replace('.', ',');

const S = {
  mode: null, myId: null, meta: null, metaById: new Map(),
  game: null, host: null, client: null, code: null, buf: new StateBuffer(),
  tickTimer: null, tickCount: 0, phase: null, lastCount: null, hudT: 0, botN: 0,
  netEvents: [], seq: 0, hist: [], base: null, off: { x: 0, y: 0 }, lastSnap: null, lastInputSend: 0, ultEnvio: null,
};
const isAuth = () => S.mode === 'host' || S.mode === 'local';

// Mi jugador visto desde este celular: en el anfitrión sale de la simulación; en un invitado, de la última foto + meta
function miJugador() {
  if (S.game) {   // V18.4: apuntado y guía desde la posición que se ve (interpolada), no desde la de la simulación
    const p = S.game.players.get(S.myId); if (!p) return null;
    const q = posPropiaInterp(p);
    return q.x === p.x && q.y === p.y ? p : Object.assign(Object.create(p), q);
  }
  const latest = S.buf.latest(), meta = S.metaById.get(S.myId);
  if (!latest || !meta || !latest.p) return null;
  const r = latest.p.find(p => p[0] === S.myId);
  if (!r) return null;
  const pos = S.predPos || { x: r[1], y: r[2] };
  return { x: pos.x, y: pos.y, alive: !!(r[6] & 1), st: meta.st, build: meta.build, lev: !!(r[23] & 67108864), om: r[51] ? { x: r[52], y: r[53] } : null };   // om: marca de la ola de Ora   // lev: Lei levitando (online)
}

const renderer = new Renderer($('cv'));
const BTN_HAB = [0, 1, 2, 3].map(i => $('b-h' + i));
const controls = new Controls($('zone'), $('joy'), $('knob'), $('b-atk'), BTN_HAB);
// Pantalla -> mundo, para apuntar con el mouse
controls.aimFn = (sx, sy) => {
  const p = miJugador();
  if (!p || renderer.ox === undefined) return null;
  const wx = ((sx - renderer.bx) / renderer.S - renderer.ox) / ESC, wy = ((sy - renderer.by) / renderer.S - renderer.oy) / ESC + 8;
  return { a: Math.atan2(wy - p.y, wx - p.x), d: Math.hypot(wx - p.x, wy - p.y) };
};

// Qué guía de apuntado dibujar este cuadro
function guiaActual() {
  if (S.phase !== 'combat') return null;
  const p = miJugador();
  if (!p || !p.alive || !p.build || !p.build.heroe || !p.st) return null;
  const ap0 = controls.apuntando, mr = ap0 && ap0.raton ? controls.apunteMouse() : null, ap = mr ? { slot: ap0.slot, a: mr.a, frac: 1 } : ap0;   // mr: apuntando con el mouse (PC)
  const at = p.st.ataque;
  const basica = (a, debil, d = 1) => at.tipo === 'melee'
    ? { x: p.x, y: p.y, tipo: 'cono', a, alcance: at.rango + 10, arco: at.arco, debil }
    : at.tipo === 'escopeta'
      ? { x: p.x, y: p.y, tipo: 'cono', a, alcance: at.alcance, arco: Math.round(at.abre * (at.perdigones - 1) * 180 / Math.PI) + 8, debil }
    : at.tipo === 'parabola'
      ? { x: p.x, y: p.y, tipo: 'punto', a, alcance: at.alcance, r: at.area, d: d > 1 ? Math.min(d, at.alcance) : at.alcance * Math.max(0.15, d), debil }
      : { x: p.x, y: p.y, tipo: 'linea', a, alcance: at.alcance, ancho: 0, debil };
  if (ap) {
    if (ap.slot < 0) return ap.a === null ? null : basica(ap.a, false, ap.frac);
    if (ap.slot === 3) return p.build.heroe === 'henrik' ? { ...GUIAS.portalHenrik, x: p.x, y: p.y, a: ap.a, d: mr ? Math.min(mr.d, GUIAS.portalHenrik.alcance) : GUIAS.portalHenrik.alcance * Math.max(0.1, ap.frac || 0) } : null;   // Henrik: portales
    const k = habilidadesDe(p.build)[ap.slot];
    if (!k || p.build.niv[ap.slot] < 1) return null;
    const lev = p.fx ? !!p.fx.vendaval : !!p.lev;   // Lei levitando: la guía pasa a ser el punto de la rueda dentro del radio
    const om = k === 'olaOra' ? (p.fx ? p.fx.olaMarca : p.om) : null;   // Ora: con la marca puesta, la guía es la ola que sale desde ella
    if (om) return { ...GUIAS.olaOraLinea, x: om.x, y: om.y, a: ap.a, d: GUIAS.olaOraLinea.alcance };
    const G = (k === 'ojoVendaval' && lev ? GUIAS.ojoVendavalRueda : GUIAS[k]) || { tipo: 'linea', alcance: 400 };
    if (k === 'impactoRunico' && ap.a === null) return { tipo: 'propio', r: G.r, x: p.x, y: p.y };   // Seba (05-11): tocar sin apuntar = sello bajo Æthar
    return { ...G, x: p.x, y: p.y, a: ap.a, d: mr ? Math.min(mr.d, G.alcance || 0) : (G.alcance || 0) * Math.max(0.1, ap.frac || 0) };
  }
  if (controls.usaMouse) {
    // Seba (09-11): en PC no se ve el cono de alcance falso. Cuerpo a cuerpo: solo una flecha chica hacia donde mira.
    // De rango: la línea de alcance aparece al atacar y se borra a los 0,6 s.
    const am = controls.apunteMouse(); if (!am) return null;
    const rango = at.tipo !== 'melee' && at.tipo !== 'escopeta';
    if (rango && performance.now() - (controls.ultimoDisparo || -1e9) < 600) return basica(am.a, true, am.d);
    return { x: p.x, y: p.y, tipo: 'mira', a: am.a };
  }
  return null;
}

// ------------------------------------------------------------ imágenes pixel (cacheadas como URL)
const urls = new Map();
function url(key, fn, escala = 2) {
  if (!urls.has(key)) urls.set(key, aURL(fn(), escala));
  return urls.get(key);
}
const imgIcono = (glifo, fondo, escala = 2) => url(`i:${glifo}:${fondo}:${escala}`, () => icono(glifo, fondo), escala);
const imgArma = (key, escala = 2) => url(`a:${key}:${escala}`, () => iconoArma(key), escala);
const imgCara = (heroe, color = 0, escala = 2) => url(`c:${heroe}:${color}:${escala}`, () => caraHeroe(heroe, color), escala);
const imgRetrato = (look, arma, escala = 3) => url(`r:${JSON.stringify(look)}:${arma}:${escala}`, () => retrato(look, arma), escala);
const retratoDe = (p, escala = 3) => imgRetrato(lookDe(p.build, p.colorIdx), armaSprite(p.build), escala);
const retratoHeroe = (k, color, escala = 3, skin) => imgRetrato(lookDe({ heroe: k, niv: [1, 1, 1], skin }, color), HEROES[k].arma, escala);
const nombreHeroe = (b) => b.heroe ? HEROES[b.heroe].nombre : 'Sin héroe';

// ------------------------------------------------------------ utilidades UI
let toastT = null;
function toast(text, ok = false) {
  const t = $('toast');
  t.textContent = text;
  t.classList.toggle('ok', ok);
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 2400);
}
const SCREENS = ['scr-home', 'scr-perfil', 'scr-tienda', 'scr-coleccion', 'scr-patch', 'scr-lobby', 'scr-draft', 'scr-shop', 'scr-results', 'scr-over'];
// V18.5: transiciones entre pantallas.
//   Nivel 1 (entra): menús (inicio, perfil, tienda, colección, notas, sala). La pantalla nueva aparece en 4 saltos.
//   Nivel 2 (cortina): cambios de contexto (draft, combate, mejoras, resultados, y salir de la cuenta al menú).
//   Bloques oscuros tapan la pantalla en diagonal con tramado de Bayer, el cambio se hace tapado y se destapa.
// Solo DOM y un canvas propio: no toca la simulación ni la red. El cambio de pantalla se programa con
// setTimeout (no con requestAnimationFrame) para que ocurra aunque la pestaña esté en segundo plano.
const TRANS = (() => {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];   // orden de tramado 4x4
  const BLOQUE = 24, PASOS = 8, MITAD = 160, PAUSA = 40;   // px, saltos por mitad, ms
  let cv = null, ctx = null, t0 = 0, raf = 0, cambios = null, tFin = 0;
  const reducir = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  function pintar(avance) {   // avance 0..1 ya cuantizado
    const cols = Math.ceil(cv.width / BLOQUE), filas = Math.ceil(cv.height / BLOQUE), diag = Math.max(1, cols + filas - 2);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (avance <= 0) return;
    ctx.fillStyle = '#1a1424';   // --tinta
    for (let y = 0; y < filas; y++) for (let x = 0; x < cols; x++) {
      const umbral = ((x + y) / diag) * 0.75 + (BAYER[(y & 3) * 4 + (x & 3)] / 16) * 0.25;   // diagonal granulada
      if (umbral < avance) ctx.fillRect(x * BLOQUE, y * BLOQUE, BLOQUE, BLOQUE);
    }
  }
  function cuadro(t) {
    const dt = t - t0;
    const a = dt < MITAD ? dt / MITAD : dt < MITAD + PAUSA ? 1 : 1 - (dt - MITAD - PAUSA) / MITAD;
    const q = Math.ceil(Math.max(0, Math.min(1, a)) * PASOS) / PASOS;   // en saltos, no continuo
    pintar(q >= 1 ? 1.01 : q);
    if (q >= 1 && cambios) aplicar();   // el cambio se hace con la pantalla ya tapada del todo
    raf = dt < MITAD * 2 + PAUSA ? requestAnimationFrame(cuadro) : 0;
  }
  function aplicar() { const l = cambios; cambios = null; if (l) for (const f of l) f(); }
  function terminar() { cancelAnimationFrame(raf); raf = 0; tFin = 0; if (cv) { ctx.clearRect(0, 0, cv.width, cv.height); cv.classList.remove('bloquea'); } }
  // Ejecuta fn con la pantalla tapada. bloquea: evita clics dobles mientras corre (no se usa al entrar al combate).
  function cortina(fn, bloquea = true) {
    if (reducir() || document.hidden) { fn(); return; }
    if (cambios) { cambios.push(fn); return; }   // aún tapando: se suma al mismo cambio
    if (tFin) { fn(); return; }                  // ya destapando: se aplica directo
    if (!cv) { cv = document.createElement('canvas'); cv.id = 'cortina'; cv.setAttribute('aria-hidden', 'true'); document.body.appendChild(cv); ctx = cv.getContext('2d'); }
    cv.width = innerWidth; cv.height = innerHeight;
    cv.classList.toggle('bloquea', bloquea);
    cambios = [fn]; t0 = performance.now();
    raf = requestAnimationFrame(cuadro);
    setTimeout(aplicar, MITAD + PAUSA);   // respaldo si no hubo cuadros (pestaña en segundo plano, equipo muy lento)
    tFin = setTimeout(terminar, MITAD * 2 + PAUSA + 20);
  }
  function entra(el) {
    if (!el || reducir()) return;
    el.classList.remove('entra'); void el.offsetWidth;   // reinicia la animación
    el.classList.add('entra');
  }
  return { cortina, entra, tapando: () => !!cambios };
})();
const CTX_PARTIDA = new Set(['scr-draft', 'scr-shop', 'scr-results', 'scr-over', null]);   // null = combate (sin pantalla)
let pantallaActual = 'scr-home';
function aplicarPantalla(id) { for (const s of SCREENS) { const el = $(s); el.classList.toggle('hidden', s !== id); el.inert = false; } }
function showScreen(id) {
  const de = pantallaActual; pantallaActual = id;
  if (de === id) { if (!TRANS.tapando()) aplicarPantalla(id); return; }   // durante la cortina, el cambio pendiente ya usa la última pantalla
  if (CTX_PARTIDA.has(de) || CTX_PARTIDA.has(id)) {
    if (de) $(de).inert = true;   // la que se va no recibe clics ni teclas mientras la cortina la tapa (p. ej. «Subir» al empezar la ronda)
    TRANS.cortina(() => aplicarPantalla(pantallaActual), id !== null);
  }
  else { aplicarPantalla(id); TRANS.entra(id && $(id)); }
}
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }

// ------------------------------------------------------------ estado general
function applyMeta(m) {
  S.meta = m;
  if (m.partidaSrv && srvListo()) {   // V18.2; V18.4: en combate no se llama al servidor (J1): el id queda pendiente y la unión se hace en los resultados
    if (m.phase === 'countdown') unirmePartidaSrv(m.partidaSrv);
    else if (m.phase === 'combat' && !(S.partidasVistas && S.partidasVistas.has(m.partidaSrv))) S.partidaPend = m.partidaSrv;
  }
  usarMapa(m.mapa);   // Seba (13-11): Claro o Volcán
  renderer.mapa = m.modo === 'pve' && m.pve ? m.pve.mapa : m.mapa === 'volcan' || m.mapa === 'cumbre' || m.mapa === 'santuario' || esAsedio(m.mapa) ? m.mapa : 'bosque';
  renderer.equipos = m.modo === 'equipos' ? m.equipos : null;
  S.metaById = new Map(m.players.map(p => [p.id, p]));
  if (m.phase !== S.phase) onPhase(m.phase);
  refreshScreen();
  pintarPausa();
}

// ------------------------------------------------------------ pausa (Seba 29-10)
// Contra bots pausa tu partida; online solo el anfitrión puede pausar (se detiene para todos) y reiniciar.
function pintarPausa() {
  const enJuego = S.phase === 'combat' || S.phase === 'countdown';
  const pausado = !!(S.meta && S.meta.pausa) && enJuego;
  $('b-pausa').classList.toggle('hidden', !enJuego || !isAuth());
  $('scr-pausa').classList.toggle('hidden', !pausado);
  $('b-seguir').classList.toggle('hidden', !isAuth());
  $('b-reiniciar').classList.toggle('hidden', !isAuth());
  const cog = $('b-ajustes-j'); if (cog) cog.classList.toggle('hidden', !enJuego || isAuth());   // el anfitrión llega a los ajustes desde la pausa
  $('pausa-msg').textContent = isAuth() ? (S.mode === 'host' ? 'La partida está detenida para todos.' : 'La partida está detenida.') : 'El anfitrión pausó la partida.';
}
function pausar(v) {
  const g = S.game;
  if (!g || !isAuth() || !(g.phase === 'combat' || g.phase === 'countdown')) return;
  g.pausa = v; g.metaDirty = true;
}
function reiniciarPartida() {
  const g = S.game;
  if (!g || !isAuth()) return;
  g.pausa = false;
  if (S.meta && S.meta.modo === 'pve') { leave(); return; }
  const modo = g.modo, eq = g.equipos ? { ...g.equipos } : null;
  g.resetToLobby();
  if (modo === 'equipos' && eq) g.startEquipos(eq, g.mapa); else g.start();
}

function onPhase(ph) {
  S.phase = ph;
  const combate = ph === 'countdown' || ph === 'combat';
  $('zone').classList.toggle('hidden', !combate);
  controls.setEnabled(ph === 'combat');
  if (ph === 'countdown') { S.lastCount = null; sonido.reiniciar(); renderer.reiniciarEfectos(); }
  if (ph === 'results' || ph === 'gameover') sonido.fin = true; else sonido.fin = false;
  if (ph === 'countdown') { S.partidaContada = false; S.killsEfecto = 0; S.unirSrv = null; S.partidaPend = null; S.partidaEsperada = false; S.sinContar = false; S.miToken = null; S.tokPartida = null; S.tokPeers = null; S.soloHumanos = !!S.meta && S.meta.players.every(p => !p.bot && !p.muneco) && S.meta.players.length > 1; }   // Seba (09-12): estadísticas solo si empezó entre humanos
  if (ph === 'countdown' && usaServidor() && isAuth() && partidaContable()) {   // V18.2: el anfitrión crea la partida en el servidor
    if (srvListo()) iniciarPartidaSrv(); else S.sinContar = true;   // V18.4: sin progreso cargado no se reporta nada (ni se cae al modo local)
  }
  if ((ph === 'results' || ph === 'gameover') && usaServidor() && !S.partidaContada && (S.unirSrv || S.partidaPend || S.partidaEsperada || S.sinContar || (S.meta && S.meta.partidaSrv))) {   // V18.2: el anfitrión reporta; cada uno cierra la suya
    S.partidaContada = true; const unir = S.unirSrv; S.unirSrv = null;
    const pend = S.partidaPend || (S.meta && S.meta.partidaSrv) || null; S.partidaPend = null;
    terminarPartidaSrv(unir, pend, resultadoPartida(), isAuth() ? datosReporte() : null);
  }
  if ((ph === 'results' || ph === 'gameover') && S.soloHumanos && !S.tutorial && !usaServidor()) { S.soloHumanos = false; statsPartida(); }
  if ((ph === 'results' || ph === 'gameover') && !usaServidor() && !S.partidaContada && !S.tutorial && !(S.game && S.game.modo === 'entreno') && S.meta?.modo !== 'entreno') { S.partidaContada = true; CUENTA.partidas++; revisarLogros(); guardarCuenta(); }   // Seba (08-12): partida completa (logros)
  if (ph === 'lobby') showScreen('scr-lobby');
  else if (ph === 'draft') { cerrarDrModal(); S.casaDraft = null; S.verDraft = null; S.verDraftPick = null; $('dr-card').dataset.h = ''; S.ultFirmaDraft = undefined; S.ultPicks = {}; S.ultNBans = 0; S.ordenCompPend = true; showScreen('scr-draft'); }
  if (ph !== 'draft' && fichaAbierta) cerrarFicha();
  else if (ph === 'mejoras') showScreen('scr-shop');
  else if (combate) showScreen(null);
  else if (ph === 'results') showScreen('scr-results');
  else if (ph === 'gameover') showScreen('scr-over');
}

function refreshScreen() {
  switch (S.phase) {
    case 'lobby': renderLobby(); break;
    case 'draft': renderDraft(); break;
    case 'mejoras': renderMejoras(); break;
    case 'countdown': case 'combat': setupActionButtons(); break;
    case 'results': renderResults(); break;
    case 'gameover': renderOver(); break;
  }
}

// ------------------------------------------------------------ simulación local
function startAuthority() {
  const STEP = 1 / 30;
  let last = performance.now(), acc = 0;
  clearInterval(S.tickTimer);
  S.tickTimer = setInterval(() => {
    const now = performance.now();
    acc += Math.min(0.25, (now - last) / 1000);
    last = now;
    while (acc >= STEP) { acc -= STEP; tick(STEP); }
    S.simAcc = acc; S.simAt = now;   // V18.4: resto del paso fijo, para interpolar al jugador propio entre ticks
  }, 1000 / 60);
}

// V18.4: posición propia dibujada = interpolación entre el tick anterior y el actual (la sim va a 30 Hz, el dibujo a 60 Hz).
// Si saltó mucho (teletransporte, blink, reaparición) o no coincide con la posición viva, se dibuja la real.
function posPropiaInterp(p) {
  const ip = S.ip;
  if (!ip || ip.g !== S.game || !ip.ok || Math.abs(ip.cx - p.x) > 0.01 || Math.abs(ip.cy - p.y) > 0.01) return { x: p.x, y: p.y };
  const dx = ip.cx - ip.px, dy = ip.cy - ip.py;
  if (dx * dx + dy * dy > 120 * 120) return { x: p.x, y: p.y };
  const STEP = 1 / 30, a = Math.min(1, Math.max(0, ((S.simAcc || 0) + (performance.now() - (S.simAt || 0)) / 1000) / STEP));
  return { x: ip.px + dx * a, y: ip.py + dy * a };
}

function tick(dt) {
  const g = S.game;
  if (g.phase === 'combat') g.setInput(S.myId, controls.read());
  // V18.4: posición propia antes y después del tick (solo visual; la simulación no se toca)
  const m0 = g.players.get(S.myId), vivo0 = !!m0 && m0.alive, px0 = vivo0 ? m0.x : 0, py0 = vivo0 ? m0.y : 0;
  g.update(dt);
  { const m1 = g.players.get(S.myId), ip = S.ip || (S.ip = {});
    ip.g = g; ip.ok = !!m1 && m1.alive;
    if (ip.ok) { ip.cx = m1.x; ip.cy = m1.y; ip.px = vivo0 ? px0 : m1.x; ip.py = vivo0 ? py0 : m1.y; } }
  const evs = g.flushEvents();
  S.tickCount++;
  // V18.4: sello de tiempo lógico (t0 + ticks × paso) en vez de performance.now(): el setInterval da 28-53 ms de jitter y las fotos llegaban con tiempos desparejos
  { const ahora = performance.now();
    S.tsLog = S.tsLog == null ? ahora : S.tsLog + dt * 1000;
    if (S.tsLog < ahora - 100) S.tsLog = ahora;   // atrasado más de 100 ms (pestaña dormida): se resincroniza hacia adelante
    else if (S.tsLog > ahora + 100) S.tsLog -= dt * 1000;   // adelantado (ráfaga de ticks): no avanza este tick; el ts nunca retrocede
    g.tsLogico = S.tsLog; }
  const snap = g.snapshot(evs);   // V18.4: una sola vez por tick (lleva ts = g.tsLogico)
  S.buf.push(snap, S.tsLog);
  if (S.mode === 'host') {
    for (const e of evs) S.netEvents.push(e);
    const rapido = g.phase === 'combat' || g.phase === 'countdown';
    // V18.4: el snapshot se arma una sola vez; el que se envía solo cambia `ev` (mismo orden de claves, mismos bytes)
    if (S.tickCount % (rapido ? 2 : 6) === 0) { S.host.broadcast({ ...snap, ev: S.netEvents }); S.netEvents = []; }
  }
  if (g.metaDirty) {
    const m = g.meta();
    if (S.mode === 'host') S.host.broadcast(m);
    applyMeta(m);
  }
}

// Mensajes de los invitados (solo en el anfitrión)
function handleRemote(peerId, msg) {
  const g = S.game;
  let err = null;
  switch (msg.t) {
    case 'in': if (g.phase === 'combat' || g.phase === 'countdown') g.setInput(peerId, msg); break;
    case 'pick': err = g.pick(peerId, msg.key, msg.skin, msg.ef, msg.efn); break;
    case 'ban': err = g.ban(peerId, msg.key); break;
    case 'subir': err = g.subir(peerId, msg.slot); break;
    case 'ready': g.setReady(peerId, msg.v); break;
    case 'tok': if (typeof msg.tok === 'string' && TOKEN_RE.test(msg.tok) && typeof msg.p === 'string') (S.tokPeers = S.tokPeers || {})[peerId] = { p: msg.p, tok: msg.tok }; break;   // V18.4: token de cuenta de este invitado para la partida `p`
    case 'rol': err = ponerRol(peerId, msg.v); break;
  }
  if (err) S.host.sendTo(peerId, { t: 'err', text: err });
}

function act(msg) {
  if (msg.t === 'pick' && CUENTA.equipados[msg.key]) { msg.ef = CUENTA.equipados[msg.key]; msg.efn = CUENTA.contadores[msg.ef] || 0; }   // Seba (09-12): efecto equipado (contador histórico)
  if (!isAuth()) { if (S.client) S.client.send(msg); return; }
  const g = S.game;
  let err = null;
  if (msg.t === 'pick') err = g.pick(S.myId, msg.key, msg.skin, msg.ef, msg.efn);
  if (msg.t === 'ban') err = g.ban(S.myId, msg.key);
  if (msg.t === 'subir') err = g.subir(S.myId, msg.slot);
  if (msg.t === 'ready') g.setReady(S.myId, msg.v);
  if (msg.t === 'rol') err = ponerRol(S.myId, msg.v);
  if (err) toast(err);
}


let bannerT = null;
// Marcador compacto 1v1 / 2v2: kills de cada equipo con barra hacia 10, reloj, círculos y The Cucko
// Seba (05-12, rendimiento): el HUD se escribe solo si cambia (antes se reescribía en cada cuadro)
const _hudCache = new Map();
function txt(id, v) { v = String(v); if (_hudCache.get(id) !== v) { _hudCache.set(id, v); $(id).textContent = v; } }
function ancho(id, v) { v = String(v); const k = id + '@w'; if (_hudCache.get(k) !== v) { _hudCache.set(k, v); $(id).style.width = v; } }
function actualizarMarcador(latest) {
  const K = S.meta.killsMeta || CONFIG.OBJETIVOS.killsParaGanar, mk = S.meta.marcador, miEq = S.meta.equipos ? S.meta.equipos[S.myId] : null;
  txt('mc-a', mk.A); txt('mc-b', mk.B);
  const bd = latest.bd || latest.sa || latest.as;   // Seba (17-12): y en el Asedio, la vida de las cajas   // Seba (05-12): Cumbre — las barras son los medidores de la bandera   // Seba (13-12): y en el Santuario, los de los altares
  ancho('mc-ab', (bd ? bd.m[0] * 100 : Math.min(100, mk.A / K * 100)) + '%');
  ancho('mc-bb', (bd ? bd.m[1] * 100 : Math.min(100, mk.B / K * 100)) + '%');
  $('mc-eqa').classList.toggle('mio', miEq === 'A'); $('mc-eqb').classList.toggle('mio', miEq === 'B');
  const s = latest.ph === 'combat' ? Math.ceil(latest.tm) : bd ? CONFIG.CUMBRE.duracion : CONFIG.OBJETIVOS.duracionRonda;
  txt('mc-t', `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
  const zo = latest.zo;
  let html = '';
  // Seba (22-12): sin mensajes bajo el reloj; los contadores van en el piso de cada mapa. En muerte súbita el reloj se pone rojo
  $('marcador').classList.toggle('subita', !!((latest.sa && latest.sa.ms) || (latest.as && latest.as.ms)));
  $('marcador').classList.toggle('cm', !!bd);   // Seba (05-12): Cumbre — el avance de la bandera manda; las kills van chicas
  if (bd) {
    txt('mc-pa', Math.floor(bd.m[0] * 100) + '%'); txt('mc-pb', Math.floor(bd.m[1] * 100) + '%');
    $('mc-eqa').classList.toggle('carga', bd.cg === 'A'); $('mc-eqb').classList.toggle('carga', bd.cg === 'B');
    $('mc-fla').classList.toggle('on', bd.e === 2 && bd.eq === 'A'); $('mc-flb').classList.toggle('on', bd.e === 2 && bd.eq === 'B');   // banderita en quien la tiene
  }
  $('marcador').classList.toggle('sa', !!latest.sa);
  if (latest.sa) {   // Seba (13-12): Santuario — un cuadrito por altar con el color del dueño; muerte súbita al tope
    const sa = latest.sa;
    if (!sa.ms && !(sa.ab > 0)) for (const a of sa.a) html += `<span class="mc-c ${a[0] ? 'tomado ' + (a[0] === 'A' ? 'a' : 'b') : 'libre'}${a[1] && a[2] > 0 ? ' flash' : ''}"></span>`;   // Seba (13-12): el borde flashea en dorado mientras alguien lo captura
  }
  $('marcador').classList.toggle('fo', !!latest.as);
  if (zo) {
    if (!(zo.ab > 0)) for (const o of zo.o) {
      // o = [x, y, colDueño, colCaptura, progreso, disputado, dueño, lado]
      const cls = o[6] ? 'tomado ' + (o[6] === 'A' ? 'a' : 'b') : (o[4] > 0 ? 'capt' : 'libre');
      html += `<span class="mc-c ${cls}" title="Círculo ${o[7] === 'N' ? 'norte' : 'sur'}"></span>`;
    }
    html += zo.ck > 0 ? `<span class="mc-ck">${zo.ck}</span>` : zo.ck < 0 ? '<span class="mc-ck vivo">!</span>' : '';
  }
  if ($('mc-obj').innerHTML !== html) $('mc-obj').innerHTML = html;
}

// Boletín: avisos de la partida en el centro, semitransparentes, se apilan y se borran solos
// Seba (05-12): en 5v5 no hay mensajes al medio de la pantalla (ultis, muertes, rachas, mapa); quedan los avisos de kill arriba a la izquierda
function es5v5() {
  const eq = S.meta && S.meta.modo === 'equipos' && S.meta.equipos;
  if (!eq) return false;
  const v = Object.values(eq);
  return Math.max(v.filter(x => x === 'A').length, v.filter(x => x === 'B').length) >= 5;
}
function boletin(text, tipo = '') {
  const f = $('feed');
  const el = document.createElement('div');
  el.className = 'fi ' + tipo;
  el.textContent = text;
  f.prepend(el);
  while (f.children.length > 4) f.lastChild.remove();
  const cel = matchMedia('(hover: none) and (pointer: coarse)').matches;   // Seba (31-10): en celular dura 10% menos
  setTimeout(() => el.classList.add('fuera'), cel ? 2880 : 3200);
  setTimeout(() => el.remove(), cel ? 3420 : 3800);
}

// Seba (18-11, V9.8): aviso de kill chico arriba a la izquierda — retrato del que mata, espada y retrato del que muere (en gris)
const ESPADA_KF = `<svg class="kf-esp" viewBox="0 0 11 11" shape-rendering="crispEdges" aria-hidden="true"><path fill="#1a1424" d="M7 0h4v4h-1v1h-1v1h-1v1h-1v1h-1v-1h-1v-1h1v-1h1v-1h1v-1h1zM1 6h2v1h1v1h1v1h-1v1h-1v1h-2v-2h-1v-1h1z"/><path fill="#e8e0c8" d="M8 1h2v2h-1v1h-1v1h-1v1h-1v-1h1v-1h1z"/><path fill="#c89a3a" d="M2 7h1v1h1v1h-1v1h-1v-1h-1v-1h1z"/></svg>`;
function avisoKill(ev) {
  const a = S.metaById.get(ev.ka), b = S.metaById.get(ev.kb);
  if (!a || !b || !a.build.heroe || !b.build.heroe) return;   // Seba (07-12): sin mensajes al centro
  const eqs = S.meta && S.meta.modo === 'equipos' ? S.meta.equipos : null;
  const colJ = (m) => eqs ? (eqs[m.id] === 'A' ? 'az' : 'ro') : 'c' + (m.colorIdx % 4);
  const caraC = (m) => eqs ? (eqs[m.id] === 'A' ? 1 : 0) : m.colorIdx;
  const pj = (m, muere) => `<img class="kf-cara ${colJ(m)}${muere ? ' muere' : ''}${m.id === S.myId ? ' yo' : ''}" alt="${esc(HEROES[m.build.heroe].nombre)}" title="${esc(m.name)} · ${esc(HEROES[m.build.heroe].nombre)}" src="${imgCara(m.build.heroe, caraC(m), 2)}">`;
  const f = $('killfeed'), el = document.createElement('div');
  el.className = 'kf2' + (ev.ka === S.myId ? ' mia' : ev.kb === S.myId ? ' yo' : '');
  el.innerHTML = `${pj(a)}${ESPADA_KF}${pj(b, true)}`;
  f.prepend(el);
  while (f.children.length > 5) f.lastChild.remove();
  setTimeout(() => el.classList.add('fuera'), 4200);
  setTimeout(() => el.remove(), 4800);
}

function banner(text, chico = false) {
  const b = $('banner');
  b.textContent = text;
  b.classList.toggle('chico', !!chico);
  b.classList.remove('hidden', 'pop'); void b.offsetWidth; b.classList.add('pop');
  clearTimeout(bannerT);
  bannerT = setTimeout(() => b.classList.add('hidden'), 1800);
}

// Seba (07-12): retrato del héroe en las tablas finales
function caraTabla(p, color) {
  if (!p.build || !p.build.heroe || !HEROES[p.build.heroe]) return '';
  try { return `<img class="tb-cara" alt="" src="${imgCara(p.build.heroe, color || 0, 2)}">`; } catch (e) { return ''; }
}
// Tabla final 1v1 / 2v2 (Seba 28-10): daño, kills, muertes y curación por jugador
function tablaPvp(list) {
  if (!list || !list.length) return '';
  const filas = list.map(x => {
    const p = S.metaById.get(x.id);
    if (!p) return '';
    return `<tr class="${x.id === S.myId ? 'me' : ''}"><td class="nm"><span class="eqm ${x.equipo === 'A' ? 'az' : 'ro'}"></span>${caraTabla(p, x.equipo ? (x.equipo === 'A' ? 1 : 0) : p.colorIdx)}${esc(p.name)} <small>${esc(nombreHeroe(p.build))}</small></td>
      <td>${x.dmg || 0}</td><td>${x.kills || 0}</td><td>${x.muertes || 0}</td><td>${x.cura || 0}</td></tr>`;
  }).join('');
  return `<div class="tabla-wrap"><table class="desglose"><tr><th>Jugador</th><th>Daño</th><th>Kills</th><th>Muertes</th><th>Curación</th></tr>${filas}</table></div>`;
}

// Tabla de resumen por jugador (PvE): kills, daño, curación propia y a aliados
function tablaResumen(clave) {
  const filas = S.meta.players.map(p => {
    const st = p[clave] || { kills: 0, dano: 0, curaPropia: 0, curaAliados: 0 };
    return `<tr class="${p.id === S.myId ? 'me' : ''}"><td class="nm">${caraTabla(p, p.colorIdx)}${esc(p.name)}</td><td>${esc(nombreHeroe(p.build))}</td><td>${p.build.nivelH || 1}</td>
      <td>${st.kills}</td><td>${Math.round(st.dano)}</td><td>${Math.round(st.curaPropia)}</td><td>${Math.round(st.curaAliados)}</td></tr>`;
  }).join('');
  return `<div class="tabla-wrap"><table class="desglose"><thead><tr><th>Jugador</th><th>Héroe</th><th>Nv</th><th>Kills</th><th>Daño</th><th>Cura propia</th><th>Cura a aliados</th></tr></thead><tbody>${filas}</tbody></table></div>`;
}


function startPractice() {
  const name = nombreJugador();
  lsSet('lola-nombre', name);
  S.mode = 'local';
  S.game = new Game(); S.game.hostId = 'host'; S.myId = 'host';
  S.game.addPlayer('host', name);
  for (let i = 0; i < 3; i++) S.game.addPlayer('bot-' + (++S.botN), NOMBRES_BOT[i], true);
  S.phase = null;
  S.game.start();
  startAuthority();
}

// 1v1: tú contra un bot · 2v2: tú + un bot aliado contra dos bots
// Seba (09-11): Arena de entrenamiento en solitario — eliges héroe y practicas con 6 muñecos
function startEntreno() {
  const name = nombreJugador();
  lsSet('lola-nombre', name);
  S.mode = 'local';
  S.game = new Game(); S.game.hostId = 'host'; S.myId = 'host';
  S.game.addPlayer('host', name);
  S.phase = null;
  S.game.modo = 'entreno'; S.game.draftModo = 'libre';
  S.game.players.get('host').colorIdx = 1;
  S.game.start();
  startAuthority();
}
function startEquipos(tam) {
  const name = nombreJugador();
  lsSet('lola-nombre', name);
  S.mode = 'local';
  S.game = new Game(); S.game.hostId = 'host'; S.myId = 'host';
  S.game.addPlayer('host', name);
  const eq = { host: 'A' };
  const nombres = tam === 1 ? ['Bot Rival'] : tam === 2 ? ['Bot Aliado', 'Bot Rival 1', 'Bot Rival 2'] : [...Array.from({ length: tam - 1 }, (_, i) => 'Bot Aliado ' + (i + 1)), ...Array.from({ length: tam }, (_, i) => 'Bot Rival ' + (i + 1))];   // Seba (05-12): hasta 5v5
  nombres.forEach((nm, i) => {
    const id = 'bot-' + (++S.botN);
    S.game.addPlayer(id, nm, true);
    eq[id] = i < tam - 1 ? 'A' : 'B';
  });
  S.phase = null;
  S.game.draftModo = S.draftModo;   // Seba (29-10): draft libre o con baneos
  S.game.competitivo = S.compBots === 'comp'; S.game.rolesSala = null;   // Seba (12-12): Casual o Competitivo (salas y Jugar con bots)
  S.game.startEquipos(eq, ['volcan', 'cumbre', 'santuario', 'fortaleza', 'mina'].includes(S.mapaArena) ? S.mapaArena : null);   // Seba (13-11): mapa elegido en el menú
  startAuthority();
}

function leave() {
  clearInterval(S.tickTimer);
  S.host?.close();
  S.client?.close();
  Object.assign(S, { mode: null, game: null, host: null, client: null, code: null, meta: null, myId: null, phase: null, predPos: null, miToken: null, tokPeers: null, tokPartida: null, tokOk: false, partidaPend: null, partidasVistas: null });
  S.metaById = new Map();
  S.buf.clear(); RELOJ.reset(); S.tsLog = null;   // V18.4
  setTimeout(() => precargarMapas(), 2500);   // V18.4: de vuelta en el menú, suelta pisos de otros mapas
  controls.setEnabled(false);
  $('zone').classList.add('hidden');
  showScreen('scr-home');
}

// ------------------------------------------------------------ online: crear sala / unirse
function loading(on, txt) {
  $('loading').classList.toggle('hidden', !on);
  if (txt) $('loading-txt').textContent = txt;
}
// V18.4: con cuenta, el nombre que ven los demás es siempre el del perfil (perfiles.nombre), nunca el texto del campo.
function nombreJugador() {
  const c = window.LolaCuenta && window.LolaCuenta.cuenta;
  if (c && c.nombre) return c.nombre;
  if (typeof CON_SERVIDOR !== 'undefined' && CON_SERVIDOR) return 'Jugador';
  return $('in-name').value.trim() || 'Jugador';
}
function getName() {
  const n = nombreJugador();
  lsSet('lola-nombre', n);
  return n;
}

async function createRoom() {
  const name = getName();
  loading(true, 'Creando sala…');
  const host = new HostSession({
    onJoin: (peerId, nm) => { const err = S.game.addPlayer(peerId, nm); if (!err) asignarEquipos(); return err; },
    onMessage: handleRemote,
    onLeave: (peerId) => {
      const p = S.game.players.get(peerId);
      S.game.removePlayer(peerId);
      asignarEquipos();
      if (p) toast(`${p.name} salió de la sala`);
    },
    onError: (txt) => toast(txt),
  });
  try { await host.open(); } catch (e) { loading(false); toast(e.message); return; }
  loading(false);
  S.mode = 'host'; S.host = host; S.code = host.code;
  S.game = new Game(); S.game.hostId = 'host'; S.myId = 'host';
  S.game.sala = { modo: '2v2', equipos: {}, draft: S.draftModo, mapa: S.mapaArena };
  S.game.addPlayer('host', name);
  asignarEquipos();
  S.phase = null;
  startAuthority();
  keepAwake();
}

async function joinRoom() {
  const code = $('in-code').value.trim().toUpperCase();
  if (code.length !== 4) { toast('El código tiene 4 letras'); return; }
  const name = getName();
  loading(true, 'Entrando a la sala…');
  RELOJ.reset();   // V18.4
  const client = new ClientSession({
    onMessage: (msg) => {
      if (msg.t === 's') { const llegada = performance.now(); S.buf.push(msg, RELOJ.estampar(msg, llegada)); }   // V18.4: tiempo lógico del anfitrión si lo trae
      else if (msg.t === 'm') applyMeta(msg);
      else if (msg.t === 'err') toast(msg.text);
    },
    onClose: (txt) => { leave(); toast(txt); },
  });
  try {
    const w = await client.connect(code, name);
    S.tokOk = !!w.tok;   // V18.4: solo con anfitrión nuevo se usa token; con uno viejo, camino legado (por peer)
    S.mode = 'client'; S.client = client; S.myId = w.id; S.code = code; S.phase = null;
    keepAwake();
  } catch (e) { toast(e.message); }
  loading(false);
}

// Sala: el anfitrión elige el modo y reparte equipos (azul / rojo)
function asignarEquipos() {
  const g = S.game;
  if (!g || !g.sala) return;
  const eq = g.sala.equipos;
  for (const id of Object.keys(eq)) if (!g.players.has(id)) delete eq[id];
  for (const p of g.players.values()) {
    if (eq[p.id]) continue;
    const a = Object.values(eq).filter(x => x === 'A').length, b = Object.values(eq).filter(x => x === 'B').length;
    eq[p.id] = a <= b ? 'A' : 'B';
  }
  g.metaDirty = true;
}

function addBot() {
  const g = S.game;
  const id = 'bot-' + (++S.botN);
  const usados = new Set([...g.players.values()].map(p => p.name));
  const nombre = NOMBRES_BOT.find(n => !usados.has(n)) || ('Bot ' + S.botN);
  const err = g.addPlayer(id, nombre, true);
  if (err) toast(err);
  asignarEquipos();
}

const NOMBRE_MODO = { '1v1': '1v1', '2v2': '2v2', '3v3': '3v3', '5v5': '5v5', ffa: 'Todos contra todos', entreno: 'Arena de entrenamiento' };
// Seba (05-12): miniatura del mapa (global: la usan el panel de bots y la sala)
// V18.4: caché global del piso por mapa ('bosque', 'pueblo', 'volcan', 'cumbre'). La generación es determinista y el
// dibujo solo lee el canvas (drawImage), así que miniatura() y Renderer.ensureAssets comparten el mismo objeto.
// Hay que llamarla con usarMapa() ya puesto en ese mapa (igual que antes con los generadores sueltos).
const ARENAS_GEN = {};
function arenaDeMapa(mapa) {
  return ARENAS_GEN[mapa] || (ARENAS_GEN[mapa] = mapa === 'pueblo' ? generarPueblo() : mapa === 'volcan' ? generarVolcan() : mapa === 'cumbre' ? generarCumbre() : mapa === 'santuario' ? generarSantuario() : mapa === 'fortaleza' ? generarFortaleza() : mapa === 'mina' ? generarMina() : generarArena());
}
const MINIATURAS = {};
function miniatura(m) {   // mapa en chico, hecho una sola vez con el mismo generador del juego
  if (!MINIATURAS[m]) {
    try {
      usarMapa(['volcan', 'cumbre', 'santuario', 'fortaleza', 'mina'].includes(m) ? m : null);
      const A = arenaDeMapa(['volcan', 'cumbre', 'santuario', 'fortaleza', 'mina'].includes(m) ? m : 'bosque'), c = document.createElement('canvas'); c.width = c.height = 76;
      const R = (CONFIG.RADIO_ARENA * ESC + 30) * 2, cg = c.getContext('2d'); cg.imageSmoothingEnabled = true;
      cg.drawImage(A.canvas, A.C - R / 2, A.C - R / 2, R, R, 0, 0, 76, 76);
      MINIATURAS[m] = c;
    } catch (e) { MINIATURAS[m] = document.createElement('canvas'); }
    finally { usarMapa(S.meta && S.meta.mapa ? S.meta.mapa : null); }
  }
  const c = document.createElement('canvas'); c.width = c.height = 76; c.getContext('2d').drawImage(MINIATURAS[m], 0, 0);
  return c;
}
// V18.4: los pisos y miniaturas se arman en ratos libres del menú (uno por vez), no de golpe al empezar la partida
function precargarMapas() {   // V18.4: en el menú solo el mapa por defecto (claro); el elegido se genera en el draft
  if (S.game || S.phase) return;   // solo en el menú, sin partida ni sala
  for (const k of Object.keys(ARENAS_GEN)) if (k !== 'bosque') delete ARENAS_GEN[k];   // suelta pisos de otros mapas (varios MB cada uno)
  try { miniatura('claro'); } catch (e) {}
}
setTimeout(() => precargarMapas(), 2500);
// Seba (05-12): selector por pasos. Primero el modo de juego (Duelo o Captura la bandera; en la sala también la Arena),
// después los mapas de ese modo, los equipos y el draft. st = { modo: '1v1'…'5v5' | 'ffa' | 'entreno', mapa, draft }.
const JUEGOS = {
  duelo: { nom: 'Duelo', mapas: ['claro', 'volcan'], equipos: ['1v1', '2v2', '3v3', '5v5', 'ffa'] },
  bandera: { nom: 'Captura la bandera', mapas: ['cumbre', 'santuario'], equipos: ['3v3', '5v5'] },   // Seba (13-12): Santuario (altares) es otro mapa de este modo
  asedio: { nom: 'Asedio', mapas: ['fortaleza', 'mina'], equipos: ['3v3', '5v5'] },   // Seba (17-12): romper la caja rival (reemplaza a Atraco)
  entreno: { nom: 'Arena', mapas: [], equipos: [] },
};
const juegoDe = (st) => st.modo === 'entreno' ? 'entreno' : st.mapa === 'cumbre' || st.mapa === 'santuario' ? 'bandera' : esAsedio(st.mapa) ? 'asedio' : 'duelo';
// Lleva un estado a uno válido (al cambiar de modo de juego o de mapa)
// Seba (12-12): «Con baneos» y «Competitivo» quedan desactivados hasta resolver cómo una cuenta nueva junta héroes suficientes para jugarlos
const DRAFT_BANEOS_ON = true, COMPETITIVO_ON = true;   // Seba (24-12): con todo liberado vuelven los baneos y Competitivo
function normalizarSel(st, juego) {
  const J = JUEGOS[juego];
  if (juego === 'entreno') return { ...st, modo: 'entreno' };
  let { modo, mapa, draft } = st;
  if (!J.mapas.includes(mapa)) mapa = J.mapas[0];
  if (!J.equipos.includes(modo)) modo = juego === 'bandera' || juego === 'asedio' ? '3v3' : '2v2';
  if (modo === 'ffa' && mapa !== 'claro') modo = '2v2';   // todos contra todos se juega en el Claro
  return { modo, mapa, draft: DRAFT_BANEOS_ON ? draft || 'libre' : 'libre', ...(st.comp !== undefined ? { comp: COMPETITIVO_ON ? st.comp : 'casual' } : {}) };
}
function pintarSelector(cont, st, editable, conArena, cambiar) {
  const juego = juegoDe(st), J = JUEGOS[juego];
  const op = (cls, on, txt, dato, dis) => `<button class="sel-op ${cls}${on ? ' on' : ''}" data-k="${dato}" aria-pressed="${on}"${!editable || dis ? ' disabled' : ''}>${txt}</button>`;
  const paso = (n, t, html) => `<div class="sel-paso sp-p${n}"><div class="sel-t"><i>${n}</i>${t}</div><div class="sel-fila">${html}</div></div>`;
  let html = paso(1, 'Modo de juego', Object.entries(JUEGOS).filter(([k]) => k !== 'entreno' || conArena).map(([k, v]) => op('juego', k === juego, v.nom, 'j:' + k)).join(''));
  if (juego !== 'entreno') {
    html += paso(2, 'Mapa', J.mapas.map(m => op('mapa', m === st.mapa, `<span class="mm" data-m="${m}"></span>${NOMBRE_MAPA[m]}`, 'm:' + m)).join(''));
    html += paso(3, 'Equipos', J.equipos.map(e => op('chico', e === st.modo, e === 'ffa' ? 'Todos' : e, 'e:' + e, e === 'ffa' && st.mapa !== 'claro')).join(''));
    if (st.modo !== 'ffa') html += paso(4, 'Draft', op('chico', st.draft !== 'ban', 'Libre', 'd:libre') + op('chico', DRAFT_BANEOS_ON && st.draft === 'ban', 'Con baneos', 'd:ban', !DRAFT_BANEOS_ON));
    if (st.modo !== 'ffa' && st.comp !== undefined) html += paso(5, 'Partida', op('chico', st.comp !== 'comp', 'Casual', 'c:casual') + op('chico', COMPETITIVO_ON && st.comp === 'comp', 'Competitivo', 'c:comp', !COMPETITIVO_ON));   // Seba (12-12): salas y Jugar con bots
  }
  cont.innerHTML = html;
  cont.querySelectorAll('.mm').forEach(sp => sp.replaceWith(miniatura(sp.dataset.m)));
  cont.querySelectorAll('.sel-op').forEach(b => { b.onclick = () => {
    const [k, v] = b.dataset.k.split(':');
    let n = { ...st };
    if (k === 'j') n = normalizarSel(v === 'entreno' ? n : { ...n, modo: n.modo === 'entreno' ? '' : n.modo, mapa: v === 'bandera' ? 'cumbre' : v === 'asedio' ? 'fortaleza' : (n.mapa === 'cumbre' || n.mapa === 'santuario' || esAsedio(n.mapa) ? 'claro' : n.mapa) }, v);
    if (k === 'm') n = normalizarSel({ ...n, mapa: v }, juegoDe({ ...n, mapa: v }));
    if (k === 'e') n.modo = v;
    if (k === 'd') n.draft = v;
    if (k === 'c') n.comp = v;
    cambiar(n);
  }; });
}

function faltaParaEmpezar(m) {
  const n = m.players.length, sala = m.sala || { modo: 'ffa', equipos: {} };
  if (sala.modo === 'entreno') return n > CONFIG.MAX_FFA ? `Sobran ${n - CONFIG.MAX_FFA} para la arena (máximo ${CONFIG.MAX_FFA})` : null;   // Seba (09-11): la arena se puede abrir solo
  if (sala.modo === 'ffa') return n < 2 ? 'Faltan jugadores (mínimo 2)' : n > CONFIG.MAX_FFA ? `Sobran ${n - CONFIG.MAX_FFA} para todos contra todos (máximo ${CONFIG.MAX_FFA})` : null;
  const tam = sala.modo === '1v1' ? 1 : sala.modo === '3v3' ? 3 : sala.modo === '5v5' ? 5 : 2;
  const a = m.players.filter(p => sala.equipos[p.id] === 'A').length, b = m.players.filter(p => sala.equipos[p.id] === 'B').length;
  if (n < tam * 2) return `Faltan ${tam * 2 - n} jugador${tam * 2 - n > 1 ? 'es' : ''} o bots`;
  if (n > tam * 2) return `Sobran ${n - tam * 2} para ${sala.modo}`;
  if (a !== tam || b !== tam) return 'Equipos disparejos: toca a un jugador para cambiarlo de equipo';
  if (ROLES_EN_SALA && sala.comp === 'comp') {   // Seba (12-12): en competitivo cada uno define sus roles y el equipo tiene que poder cubrir uno distinto por jugador
    const roles = sala.roles || {}, sin = m.players.find(p => !p.bot && !(roles[p.id] && roles[p.id].length === 2));
    if (sin) return `Falta que ${sin.id === S.myId ? 'elijas tus roles' : sin.name + ' elija sus roles'}`;
    for (const eq of ['A', 'B']) {
      const l = m.players.filter(p => sala.equipos[p.id] === eq).map(p => roles[p.id] || ROLES_CAT);
      if (!hayAsignacionRoles(l, [])) return `Equipo ${eq === 'A' ? 'Azul' : 'Rojo'}: faltan roles distintos`;
    }
  }
  return null;
}
// Seba (12-12): rol principal y secundario de un jugador en la sala competitiva (lo guarda el anfitrión)
function ponerRol(id, v) {
  const g = S.game;
  if (!g || !g.sala || g.phase !== 'lobby') return null;
  if (!Array.isArray(v) || v.length !== 2 || v[0] === v[1] || !v.every(r => ROLES_CAT.includes(r))) return 'Elige un rol principal y uno secundario distintos';
  g.sala.roles = { ...(g.sala.roles || {}), [id]: [v[0], v[1]] };
  g.metaDirty = true;
  return null;
}
// Los bots completan los roles que les faltan a sus equipos (solo el anfitrión)
function rolesBots() {
  const g = S.game, sala = g && g.sala;
  if (!sala || sala.comp !== 'comp') return;
  const roles = { ...(sala.roles || {}) }; let cambio = false;
  for (const eq of ['A', 'B']) {
    const js = [...g.players.values()].filter(p => sala.equipos[p.id] === eq), bots = js.filter(p => p.bot);
    if (!bots.length) continue;
    const ok = hayAsignacionRoles(js.map(p => roles[p.id] || ROLES_CAT), []) && bots.every(b => roles[b.id]);
    if (ok) continue;
    const cub = new Set(js.filter(p => !p.bot).flatMap(p => roles[p.id] ? [roles[p.id][0]] : []));
    const libres = ROLES_CAT.filter(r => !cub.has(r));
    bots.forEach((b, i) => { const r1 = libres[i % libres.length] || ROLES_CAT[i % 5], r2 = libres[(i + 1) % libres.length] !== r1 ? libres[(i + 1) % libres.length] : ROLES_CAT.find(r => r !== r1); roles[b.id] = [r1, r2]; });
    cambio = true;
  }
  if (cambio) { sala.roles = roles; g.metaDirty = true; }
}
const ICONOS_ROL = {   // íconos de los roles (se dibujan una vez y quedan como imagen)
  dano:    ['......4', '.....43', '....43.', '.O.43..', '..O3...', '.wO.O..', 'w......'],
  tanque:  ['.kkkkk.', 'k33433k', 'k34443k', 'k33433k', '.k343k.', '..k3k..', '...k...'],
  soporte: ['..kkk..', '..kGk..', 'kkkGkkk', 'kGGGGGk', 'kkkGkkk', '..kGk..', '..kkk..'],
  zona:    ['..kkk..', '.kJJJk.', 'kJkkkJk', 'kJkukJk', 'kJkkkJk', '.kJJJk.', '..kkk..'],
  combate: ['3.....3', '.3...3.', '..3.3..', '...3...', '..O.O..', '.w...w.', 'w.....w'],
};
const _iconoRol = {};
function iconoRol(r) { return _iconoRol[r] || (_iconoRol[r] = aURL(spriteSimple(ICONOS_ROL[r]), 2)); }
function abrirRoles(actual) {   // selector de rol principal y secundario
  let v = actual ? [...actual] : [null, null];
  let caja = $('rol-pick');
  if (!caja) { caja = document.createElement('div'); caja.id = 'rol-pick'; document.body.appendChild(caja); }
  const pinta = () => {
    const fila = (i, t) => `<div class="rp-t">${t}</div><div class="rp-f">` + ROLES_CAT.map(r => `<button class="btn rp-o${v[i] === r ? ' on' : ''}" data-i="${i}" data-r="${r}"${i === 1 && v[0] === r ? ' disabled' : ''}><img alt="" src="${iconoRol(r)}">${NOM_CATEGORIA[r]}</button>`).join('') + '</div>';
    caja.innerHTML = `<div class="rp-caja">${fila(0, 'Rol principal')}${fila(1, 'Rol secundario')}<div class="rp-acc"><button class="btn rp-x">Cancelar</button><button class="btn rp-ok gold"${v[0] && v[1] ? '' : ' disabled'}>Listo</button></div></div>`;
    caja.querySelectorAll('.rp-o').forEach(b => { b.onclick = () => { const i = +b.dataset.i; v[i] = b.dataset.r; if (i === 0 && v[1] === v[0]) v[1] = null; pinta(); }; });
    caja.querySelector('.rp-x').onclick = () => caja.remove();
    caja.querySelector('.rp-ok').onclick = () => { act({ t: 'rol', v }); caja.remove(); };
  };
  pinta();
}

function renderLobby() {
  const m = S.meta;
  if (!m) return;
  const sala = m.sala || { modo: 'ffa', equipos: {} };
  $('lobby-lbl').textContent = 'Código de sala';
  $('lobby-code').textContent = S.code || '····';
  $('b-share').classList.remove('hidden');
  const conEquipos = sala.modo !== 'ffa' && sala.modo !== 'entreno';
  const ul = $('lobby-list');
  ul.innerHTML = '';
  const cupos = Math.max(m.players.length, conEquipos ? parseInt(sala.modo, 10) * 2 || 4 : sala.modo === 'ffa' || sala.modo === 'entreno' ? CONFIG.MAX_FFA : CONFIG.MAX_JUGADORES);
  for (let i = 0; i < cupos; i++) {
    const p = m.players[i];
    const li = document.createElement('li');
    if (!p) { li.className = 'empty'; li.textContent = 'Libre'; ul.appendChild(li); continue; }
    const eq = sala.equipos[p.id];
    const tag = p.id === m.hostId ? 'Anfitrión' : p.bot ? 'Bot' : '';
    if (conEquipos) li.style.gridColumn = eq === 'A' ? 1 : 2;   // azules a la izquierda, rojos a la derecha
    li.className = conEquipos ? (eq === 'A' ? 'eq-a' : 'eq-b') : '';
    li.innerHTML = `${conEquipos ? `<span class="eqtag">${eq === 'A' ? 'AZUL' : 'ROJO'}</span>` : ''}<span class="lnom">${esc(p.name)}${p.id === S.myId ? ' (tú)' : ''}</span><span class="tagc${p.bot && isAuth() ? ' hidden' : ''}">${tag}</span>`;
    if (isAuth() && conEquipos) {
      li.style.cursor = 'pointer';
      li.title = 'Cambiar de equipo';
      li.onclick = () => { S.game.sala.equipos[p.id] = eq === 'A' ? 'B' : 'A'; S.game.metaDirty = true; };
    }
    if (ROLES_EN_SALA && sala.comp === 'comp' && conEquipos) {   // Seba (12-12): botón café de roles a la derecha del nombre
      const r = (sala.roles || {})[p.id], b = document.createElement('button');
      b.className = 'rolbtn' + (r ? '' : ' falta');
      b.innerHTML = r ? `<img alt="" src="${iconoRol(r[0])}"><img class="sec" alt="" src="${iconoRol(r[1])}">` : '?';
      b.title = r ? `Roles: ${NOM_CATEGORIA[r[0]]} y ${NOM_CATEGORIA[r[1]]}` : 'Elegir roles';
      b.disabled = p.id !== S.myId;
      b.onclick = (e) => { e.stopPropagation(); abrirRoles(r); };
      li.appendChild(b);
    }
    if (isAuth() && p.bot) {
      const x = document.createElement('button');
      x.className = 'x'; x.textContent = 'X'; x.title = 'Quitar bot';
      x.onclick = (e) => { e.stopPropagation(); S.game.removePlayer(p.id); asignarEquipos(); };
      li.appendChild(x);
    }
    ul.appendChild(li);
  }
  // Seba (05-12): desplegables (solo el anfitrión los cambia)
  const clave = [sala.modo, sala.mapa, sala.draft, sala.comp, isAuth()].join();
  if ($('sel-sala').dataset.k !== clave) {   // se repinta solo si cambió algo
    $('sel-sala').dataset.k = clave;
    pintarSelector($('sel-sala'), { modo: sala.modo, mapa: sala.mapa || 'claro', draft: sala.draft || 'libre', comp: sala.comp || 'casual' }, isAuth(), true, (n) => {
      if (!isAuth() || !S.game.sala) return;
      S.game.sala.modo = n.modo; S.game.sala.mapa = n.mapa; S.game.sala.draft = n.draft; S.game.sala.comp = n.comp || 'casual'; S.game.metaDirty = true;
    });
  }
  $('lobby-host').classList.toggle('hidden', !isAuth());
  $('lobby-wait').classList.toggle('hidden', isAuth());
  $('b-addbot').disabled = m.players.length >= CONFIG.MAX_JUGADORES;
  if (ROLES_EN_SALA && isAuth()) rolesBots();
  const falta = faltaParaEmpezar(m);
  $('b-start').disabled = !!falta;
  $('b-start').textContent = falta || 'Empezar partida';
}

function empezarSala() {
  const g = S.game;
  if (!g || !isAuth()) return;
  const falta = faltaParaEmpezar(g.meta());
  g.metaDirty = true;
  if (falta) { toast(falta); return; }
  if (g.sala.modo === 'entreno') { g.modo = 'entreno'; g.equipos = null; [...g.players.values()].forEach((p, i) => { p.colorIdx = i; }); g.start(); }
  else if (g.sala.modo === 'ffa') { g.modo = 'pvp'; g.equipos = null; [...g.players.values()].forEach((p, i) => { p.colorIdx = i; }); g.start(); }
  g.competitivo = g.sala.modo !== 'entreno' && g.sala.modo !== 'ffa' && g.sala.comp === 'comp';   // Seba (12-12)
  g.rolesSala = ROLES_EN_SALA && g.competitivo ? { ...(g.sala.roles || {}) } : null;   // Seba (12-12): roles de cada jugador
  if (g.sala.modo !== 'entreno' && g.sala.modo !== 'ffa') { g.draftModo = g.sala.draft || 'libre'; g.startEquipos({ ...g.sala.equipos }, ['volcan', 'cumbre', 'santuario', 'fortaleza', 'mina'].includes(g.sala.mapa) ? g.sala.mapa : null); }
}

async function share() {
  const q = new URLSearchParams(location.search);
  q.set('sala', S.code);
  const link = location.origin + location.pathname + '?' + q.toString();
  const text = `¡Únete a mi sala de TREELINE! Código: ${S.code}`;
  try { if (navigator.share) { await navigator.share({ title: 'TREELINE', text, url: link }); return; } }
  catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(link); toast('Enlace copiado', true); }
  catch (e) { toast('Código: ' + S.code, true); }
}

// Pantalla encendida mientras juegas (celular)
let wakeLock = null;
async function keepAwake() {
  try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => { wakeLock = null; }); } }
  catch (e) { /* no disponible */ }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.mode) keepAwake(); });

// Predicción del propio movimiento en el invitado (para que moverse no se sienta con retraso)
function predictClient(dt, latest) {
  const me = latest.p.find(p => p[0] === S.myId);
  if (!me || !(me[6] & 1) || latest.ph !== 'combat') { S.base = null; S.hist = []; return null; }
  const st = S.metaById.get(S.myId)?.st;
  if (!st) return null;
  const inp = controls.read();
  let v = st.velocidad;
  if (typeof me[me.length - 3] === 'number') v = me[me.length - 3];   // V18.4: velocidad efectiva del anfitrión (velocidadDe: ~40 modificadores, 0 en dashes/saltos/canales); con 0 no se predice movimiento
  else {                                          // anfitrión viejo: cálculo aproximado de antes
    if (me[6] & 2048) v = 0;                 // aturdido
    if (me[6] & 32) v *= 0.5;                // lento
    if (me[6] & 4096) v *= 1.3;              // Mayhem
  }
  const dx = inp.mx * v * dt, dy = inp.my * v * dt;
  S.hist.push({ q: S.seq + 1, dx, dy });
  if (S.hist.length > 240) S.hist.splice(0, S.hist.length - 240);
  const clampWall = (p) => {
    const d = Math.hypot(p.x, p.y), wall = CONFIG.RADIO_ARENA - CONFIG.RADIO_JUGADOR;
    if (d > wall) { p.x *= wall / d; p.y *= wall / d; }
  };
  const shown = S.base ? { x: S.base.x + S.off.x, y: S.base.y + S.off.y } : null;
  if (latest !== S.lastSnap || !S.base) {
    S.lastSnap = latest;
    S.hist = S.hist.filter(h => h.q > me[12]);
    const nb = { x: me[1], y: me[2] };
    for (const h of S.hist) { nb.x += h.dx; nb.y += h.dy; }
    clampWall(nb);
    S.base = nb;
    S.off = shown ? { x: shown.x - nb.x, y: shown.y - nb.y } : { x: 0, y: 0 };
  } else {
    S.base.x += dx; S.base.y += dy;
    clampWall(S.base);
  }
  const decay = Math.exp(-dt * 10);
  S.off.x *= decay; S.off.y *= decay;
  if (Math.hypot(S.off.x, S.off.y) > 160) S.off = { x: 0, y: 0 };
  return { x: S.base.x + S.off.x, y: S.base.y + S.off.y };
}

// Envío de controles del invitado: 20 veces por segundo, y al instante si disparó o lanzó algo
function enviarInput(now) {
  const st = controls.read();
  const firma = st.d + ',' + st.s.join(',') + ',' + st.cx;
  // V18.4: la dirección de movimiento cuantizada (16 rumbos × 3 magnitudes) también dispara el envío, con tope de ~30 Hz; botones y apuntado siguen yendo al instante
  const mag = Math.hypot(st.mx, st.my);
  const firmaMov = mag < 0.1 ? '0' : Math.round(Math.atan2(st.my, st.mx) / (Math.PI / 8)) + '/' + Math.min(3, Math.ceil(mag * 3 - 0.01));
  const mismaFirma = firma === S.ultEnvio;
  if (mismaFirma && firmaMov === S.ultMov && now - S.lastInputSend < 50) return;
  if (mismaFirma && now - S.lastInputSend < 33) return;
  S.seq++;
  S.client.send({ t: 'in', mx: st.mx, my: st.my, atk: false, s: st.s.slice(), sa: st.sa.slice(), sd: st.sd.slice(),
    d: st.d, da: st.da, dd: st.dd, a: st.a, cx: st.cx, q: S.seq });
  S.lastInputSend = now; S.ultEnvio = firma; S.ultMov = firmaMov;
}

// ------------------------------------------------------------ inicio
function renderParade() {
  const RD = CONFIG.RENDIMIENTO || {};
  const flecha = (k) => RD.sube?.includes(k) ? ['sube', 'Mejorado en ' + RD.parche] : RD.baja?.includes(k) ? ['baja', 'Debilitado en ' + RD.parche] : RD.igual?.includes(k) ? ['igual', 'Cambios en ' + RD.parche + ' (sin subir ni bajar)'] : null;
  $('parade').innerHTML = Object.keys(HEROES).map((k, i) => { const f = flecha(k);   // Seba (09-11): flecha de rendimiento según el último parche
    return `<span class="pr-h" title="${HEROES[k].nombre}${f ? ' · ' + f[1] : ''}"><img alt="${HEROES[k].nombre}" src="${retratoHeroe(k, i, 2)}">${f ? `<i class="rend ${f[0]}"></i>` : ''}</span>`; }).join('');
}

// ------------------------------------------------------------ fichas de héroe (draft y mejoras)
// Seba (10-12, desde lola_123): íconos en la ficha para que se entienda cada número (se dibujan una vez y quedan como imagen)
const ICONOS_STAT = {
  vida:      ['.RR.RR.', 'ReRRRRR', 'RRRRRRR', 'RRRRRRr', '.RRRRr.', '..RRr..', '...r...'],
  dano:      ['......4', '.....43', '....43.', '.O.43..', '..O3...', '.wO.O..', 'w......'],
  recarga:   ['wwwwwww', '.qyyyq.', '..qyq..', '...y...', '..qyq..', '.qyyyq.', 'wwwwwww'],
  velocidad: ['...WW..', '...WW..', '...WW..', 'F..WWW.', '.F.WWWW', 'F..mmmm', '.......'],
  melee:     ['3.....3', '.3...3.', '..3.3..', '...3...', '..O.O..', '.w...w.', 'w.....w'],
  distancia: ['....ww...', '...4..w..', '...4...w.', 'OOOOOOOOy', '...4...w.', '...4..w..', '....ww...'],   // arco con flecha
};
const _iconoStat = {};
function iconoStat(k) { return _iconoStat[k] || (_iconoStat[k] = aURL(spriteSimple(ICONOS_STAT[k]), 2)); }
function statsHtml(h) {
  const c = (ic, v, n, cls = '') => `<div class="${cls}"><img alt="" src="${iconoStat(ic)}"><span><b>${v}</b><small>${n}</small></span></div>`;
  const melee = h.ataque.tipo === 'melee';
  return `<div class="hst">${c('vida', h.vida, 'Vida')}${c('dano', h.dano, 'Daño')}${c('recarga', fmt(h.recarga) + ' s', 'Recarga')}
    ${c('velocidad', h.velocidad, 'Velocidad')}${c(melee ? 'melee' : 'distancia', melee ? 'Melee' : 'Distancia', 'Rango', 'rango')}</div>`;
}

// Seba (29-10): draft con baneos — turno actual, cuál es mi equipo y qué puedo hacer
function estadoBan() {
  const d = S.meta && S.meta.draft;
  if (!d) return null;
  const miEq = S.meta.equipos ? S.meta.equipos[S.myId] : null;
  const t = d.turnos[d.paso];
  const me = S.metaById.get(S.myId);
  const tr = t ? { eq: t[0], acc: t[1] } : null;
  return { d, miEq, tr, puedoBanear: !!tr && tr.acc === 'ban' && tr.eq === miEq, puedoElegir: !!tr && tr.acc === 'pick' && tr.eq === miEq && !!me && !me.build.heroe };
}
const NOM_EQ = { A: 'AZUL', B: 'ROJO' };

function renderDraft() {
  const me = S.metaById.get(S.myId);
  if (!me) return;
  if (S.ordenCompPend) { S.ordenCompPend = false; if (S.meta.comp) { S.ordenHeroes = 'cat'; const bo = $('b-orden'); if (bo) bo.textContent = textoOrden(); } }   // Seba (13-12): en Competitivo los picks parten ordenados por categoría
  const duenos = new Map(S.meta.players.filter(p => p.build.heroe).map(p => [p.build.heroe, p]));
  const EB = estadoBan();
  const baneados = new Map((S.meta.bans || []).map(b => [b.heroe, b.eq]));
  $('dr-turnos').classList.toggle('hidden', !EB);
  $('dr-bans').classList.toggle('hidden', !baneados.size || !!S.meta.equipos);   // V9.8: con equipos, los bans van en la columna de cada equipo
  document.querySelector('#scr-draft .draft-head h2').textContent = EB && EB.tr ? (EB.tr.eq === EB.miEq ? (EB.tr.acc === 'ban' ? '¡Tu equipo banea!' : EB.puedoElegir ? '¡Elige tu héroe!' : 'Tu aliado elige') : `${NOM_EQ[EB.tr.eq]} ${EB.tr.acc === 'ban' ? 'banea' : 'elige'}…`) : 'Elige tu héroe';
  if (EB) {   // V9.8: fichas de turno; un ban hecho muestra el retrato baneado, un pick hecho un ✓
    const nB = { A: 0, B: 0 }, bansEq = { A: (S.meta.bans || []).filter(b => b.eq === 'A'), B: (S.meta.bans || []).filter(b => b.eq === 'B') };
    $('dr-turnos').innerHTML = EB.d.turnos.map(([eq, acc], i) => {
      const hecho = i < EB.d.paso, ahora = i === EB.d.paso, bn = acc === 'ban' ? bansEq[eq][nB[eq]++] : null;
      const dentro = hecho && bn ? `<img alt="" src="${retratoHeroe(bn.heroe, 0, 2)}">` : `<b>${acc === 'ban' ? '✕' : hecho ? '✓' : i + 1}</b>`;
      return `<span class="dt ${eq === 'A' ? 'az' : 'ro'} ${acc}${ahora ? ' ahora' : hecho ? ' hecho' : ''}" title="${NOM_EQ[eq]} ${acc === 'ban' ? 'banea' : 'elige'}">${dentro}<small>${acc === 'ban' ? 'BAN' : 'PICK'}</small></span>`;
    }).join('');
  }
  // Seba (07-12): todos eligieron — se muestran los picks unos segundos y se preparan los sprites
  $('scr-draft').classList.toggle('listo', !!S.meta.listo);
  if (S.meta.listo) {
    document.querySelector('#scr-draft .draft-head h2').textContent = '¡Todos eligieron! La partida empieza…';
    cerrarDrModal();
    if (!S.precargado) {
      S.precargado = true;
      { const mp = renderer.mapa, mu = mp === 'volcan' || mp === 'cumbre' ? mp : null;   // V18.4: el piso del mapa se arma ahora, no en el primer cuadro del combate
        const f = () => { if (renderer.mapa === mp && MAPA_ACTUAL === mu && !ARENAS_GEN[mp]) { try { arenaDeMapa(mp); } catch (e) {} } };
        typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 3000 }) : setTimeout(f, 200); }
      for (const p of S.meta.players) {
        if (!p.build.heroe || !HEROES[p.build.heroe]) continue;
        try { const lk = lookDe(p.build, p.colorIdx); personaje(lk, 0); personaje(lk, 1); } catch (e) {}
        const eq = S.meta.equipos ? (S.meta.equipos[p.id] === 'A' ? 1 : 0) : p.colorIdx;
        try { imgCara(p.build.heroe, eq, 2); imgCara(p.build.heroe, p.colorIdx, 2); } catch (e) {}
      }
    }
  } else S.precargado = false;
  // Seba (29-10): lo elegido, bien visible — dos columnas (Azul / Rojo) con un casillero por jugador
  const eqs = S.meta.equipos;
  $('dr-picks').classList.remove('hidden');
  if (!eqs) $('dr-picks').innerHTML = '<div class="dp-col todos"><div class="dp-t">Jugadores</div><div class="dp-fila">' + S.meta.players.map(p => { const h = p.build.heroe ? HEROES[p.build.heroe] : null; return `<div ${h ? `data-h="${p.build.heroe}" role="button" tabindex="0" ` : ''}class="dp-slot${h ? ' lleno' : ''}${p.id === S.myId ? ' yo' : ''}">${h ? `<img alt="" src="${retratoHeroe(p.build.heroe, p.colorIdx, 3)}">` : '<span class="dp-q">?</span>'}<div class="dp-n"><b>${h ? esc(h.nombre) : 'Sin elegir'}</b><small>${esc(p.name)}${p.id === S.myId ? ' (tú)' : ''}</small></div></div>`; }).join('') + '</div></div>';
  if (eqs) {
    const col = (eq) => {
      const js = S.meta.players.filter(p => eqs[p.id] === eq);
      const turnoAqui = EB && EB.tr && EB.tr.acc === 'pick' && EB.tr.eq === eq;
      let marcado = false;
      return `<div class="dp-col ${eq === 'A' ? 'az' : 'ro'}"><div class="dp-t">${NOM_EQ[eq]}${eq === EB?.miEq || (!EB && eqs[S.myId] === eq) ? ' · tu equipo' : ''}</div><div class="dp-fila">` + js.map(p => {
        const h = p.build.heroe ? HEROES[p.build.heroe] : null;
        const toca = !h && turnoAqui && !marcado; if (toca) marcado = true;
        return `<div ${h ? `data-h="${p.build.heroe}" role="button" tabindex="0" title="Ver ficha de ${esc(h.nombre)}" ` : ''}class="dp-slot${h ? ' lleno' : ''}${toca ? ' toca' : ''}${p.id === S.myId ? ' yo' : ''}">${h ? `<img alt="" src="${retratoHeroe(p.build.heroe, p.colorIdx, 3)}">` : '<span class="dp-q">?</span>'}<div class="dp-n"><b>${h ? esc(h.nombre) : toca ? 'Eligiendo…' : 'Sin elegir'}</b><small>${esc(p.name)}${p.id === S.myId ? ' (tú)' : ''}</small></div></div>`;
      }).join('') + '</div>' + ((S.meta.bans || []).some(b => b.eq === eq) ? '<div class="dp-bans"><span>BANS</span>' + S.meta.bans.filter(b => b.eq === eq).map(b => `<span data-h="${b.heroe}" role="button" tabindex="0" class="db" title="${esc(HEROES[b.heroe]?.nombre || b.heroe)}"><img alt="${esc(HEROES[b.heroe]?.nombre || b.heroe)}" src="${retratoHeroe(b.heroe, 0, 2)}"></span>`).join('') + '</div>' : '') + '</div>';
    };
    $('dr-picks').innerHTML = col('A') + '<div class="dp-vs">VS</div>' + col('B');
  }
  // Aviso grande cuando alguien elige o banea
  const firma = S.meta.players.map(p => p.build.heroe || '').join(',') + '|' + (S.meta.bans || []).length;
  if (S.ultFirmaDraft !== undefined && firma !== S.ultFirmaDraft) {
    const nuevo = S.meta.players.find(p => p.build.heroe && !(S.ultPicks || {})[p.id]);
    const nb = (S.meta.bans || []).length > (S.ultNBans || 0) ? S.meta.bans[S.meta.bans.length - 1] : null;
    const txt = nuevo ? `${esc(nuevo.name)} elige <b>${esc(HEROES[nuevo.build.heroe].nombre)}</b>` : nb ? `${NOM_EQ[nb.eq]} banea <b>${esc(HEROES[nb.heroe].nombre)}</b>` : '';
    const img = nuevo ? retratoHeroe(nuevo.build.heroe, nuevo.colorIdx, 4) : nb ? retratoHeroe(nb.heroe, 0, 4) : null;
    if (txt) {
      const f = $('dr-flash');
      const eq = nuevo ? (eqs ? eqs[nuevo.id] : null) : nb.eq;
      f.className = 'dr-flash ' + (nb && !nuevo ? 'ban ' : '') + (eq === 'A' ? 'az' : eq === 'B' ? 'ro' : '');
      f.innerHTML = `<img alt="" src="${img}"><span>${txt}</span>`;
      clearTimeout(S.flashT); S.flashT = setTimeout(() => f.classList.add('hidden'), 1800);
    }
  }
  S.ultFirmaDraft = firma; S.ultPicks = Object.fromEntries(S.meta.players.filter(p => p.build.heroe).map(p => [p.id, 1])); S.ultNBans = (S.meta.bans || []).length;
  if (baneados.size) $('dr-bans').innerHTML = '<span class="db-t">Baneados</span>' + [...baneados].map(([k, eq]) => `<span data-h="${k}" role="button" tabindex="0" class="db ${eq === 'A' ? 'az' : 'ro'}" title="${esc(HEROES[k]?.nombre || k)}"><img alt="${esc(HEROES[k]?.nombre || k)}" src="${retratoHeroe(k, 0, 2)}"></span>`).join('');
  // Seba (30-10): una sola pantalla. Izquierda: retratos por casa (como el roster de Dota 2). Derecha: la ficha del héroe tocado
  // y el botón para fijar el pick (o banear). Abajo: los jugadores.
  const ac0 = (k) => accionDraft(HEROES[k]);
  if (!S.verDraft || !HEROES[S.verDraft]) S.verDraft = me.build.heroe || Object.keys(HEROES).find(k => !duenos.has(k) && !baneados.has(k)) || Object.keys(HEROES)[0];
  if (me.build.heroe && S.verDraftPick !== me.build.heroe) { S.verDraft = me.build.heroe; S.verDraftPick = me.build.heroe; }
  $('dr-roster').innerHTML = gruposHeroes().map(gr => {   // Seba (12-12): por casa o por categoría
    const hs = gr.hs;
    return `<div class="ro-casa ${gr.cls}" style="--n:${hs.length}"><div class="ro-t">${gr.icono ? `<img alt="" src="${gr.icono}">` : ''}${esc(gr.nombre)}</div><div class="ro-fila">` + hs.map(k => {
      const d = duenos.get(k), bn = baneados.get(k);
      const cls = (k === S.verDraft ? ' ver' : '') + (d ? (d.id === S.myId ? ' mio' : ' tomado') : bn ? ' baneado' : !heroeLibre(k) ? ' bloqueado' : '') + (!d && !bn && ac0(k).off && motivoCompetitivo(k, ac0(k).ban ? 'ban' : 'pick') ? ' bloq' : '');   // Seba (08-12): sin desbloquear
      const marca = d ? `<i class="ro-m ${eqs ? (eqs[d.id] === 'A' ? 'az' : 'ro') : ''}">${d.id === S.myId ? 'TÚ' : esc(d.name.slice(0, 6))}</i>` : '';
      return `<button class="ro-h${cls}" data-h="${k}" title="${esc(HEROES[k].nombre)}" aria-label="${esc(HEROES[k].nombre)}" aria-pressed="${k === S.verDraft}"><img alt="" src="${retratoHeroe(k, d ? d.colorIdx : me.colorIdx, 2)}">${marca}</button>`;   // V9.8: solo el retrato
    }).join('') + '</div></div>';
  }).join('');
  // Ficha (solo se reconstruye si cambia el héroe que miras: así no se pierde lo que estabas leyendo)
  const kv = S.verDraft;
  const dkv = duenos.get(kv), skinVer = (dkv ? dkv.build.skin : skinElegida(kv)) || 'base';   // Seba (07-12): skin que se está mirando
  if ($('dr-card').dataset.h !== kv || $('dr-card').dataset.c !== String(me.colorIdx) || $('dr-card').dataset.s !== skinVer) {
    const mismo = $('dr-card').dataset.h === kv, sc = $('dr-card').scrollTop;
    $('dr-card').innerHTML = fichaHtml(kv, me.colorIdx, false, skinVer);
    $('dr-card').dataset.h = kv; $('dr-card').dataset.c = String(me.colorIdx); $('dr-card').dataset.s = skinVer; $('dr-card').scrollTop = mismo ? sc : 0;
    if (SKINS[kv] && !dkv) botonSkins($('dr-card'), kv, me.colorIdx);   // botoncito «Skins» al lado del retrato
  }
  const dk = duenos.get(kv), bk = baneados.get(kv), ak = ac0(kv);
  for (const lock of [$('dr-lock'), $('drm-lock')]) {
    const bloq = !dk && !bk && !ak.ban && !heroeLibre(kv);   // Seba (08-12): héroe sin desbloquear
    lock.disabled = !!dk || !!bk || ak.off || !!S.meta.listo || bloq;
    lock.classList.toggle('ban', !dk && !bk && ak.ban);
    lock.classList.toggle('gold', !(!dk && !bk && ak.ban));
    lock.dataset.ban = ak.ban ? '1' : '';
    lock.textContent = bloq ? 'Bloqueado' : dk ? (dk.id === S.myId ? `${HEROES[kv].nombre} · Tu héroe` : `Tomado por ${dk.name}`) : bk ? `Baneado por ${NOM_EQ[bk]}` : ak.ban ? `Banear ${HEROES[kv].nombre}` : ak.off ? ak.texto : `Fijar ${HEROES[kv].nombre}`;
  }
  // V9.8: ventana del celular — misma ficha y mismo botón
  if (!$('dr-modal').classList.contains('hidden') && ($('drm-cuerpo').dataset.h !== kv || $('drm-cuerpo').dataset.c !== String(me.colorIdx) || $('drm-cuerpo').dataset.s !== skinVer)) {
    const mismo = $('drm-cuerpo').dataset.h === kv, sc = $('drm-cuerpo').scrollTop;
    $('drm-cuerpo').innerHTML = fichaHtml(kv, me.colorIdx, false, skinVer); $('drm-cuerpo').dataset.h = kv; $('drm-cuerpo').dataset.c = String(me.colorIdx); $('drm-cuerpo').dataset.s = skinVer; $('drm-cuerpo').scrollTop = mismo ? sc : 0;
    if (SKINS[kv] && !dkv) botonSkins($('drm-cuerpo'), kv, me.colorIdx);   // Seba (07-12): también en la ventana del celular
  }
}
const selVentana = () => matchMedia('(max-width: 899px), (hover: none) and (pointer: coarse)').matches;   // V9.8: en celular la ficha va en una ventana
function cerrarDrModal() { $('dr-modal').classList.add('hidden'); $('drm-cuerpo').dataset.h = ''; }

// Seba (09-12): en la tarjeta, entre el nombre y «Skins»: estadísticas del héroe (solo partidas entre humanos) y sus efectos con la cuenta
const numCorto = (n) => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' M' : Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const SKINS_DEMO = ['takichi'];   // héroes sin skins que muestran el botón de muestra
function cajasCuenta(cont, k) {
  const top = cont.querySelector('.fi-top'); if (!top) return;
  const st = (CUENTA.stats || {})[k] || { p: 0, g: 0, dano: 0, cura: 0 };
  const celda = (n, t) => `<div class="fc-c"><b>${numCorto(n)}</b><span>${t}</span></div>`;
  let html = `<div class="fc-caja fc-stats" title="Solo partidas entre jugadores humanos"><div class="fc-t">Estadísticas</div><div class="fc-g">${celda(st.p, 'Partidas')}${celda(st.g, 'Ganadas')}${celda(st.dano, 'Daño')}${celda(st.cura, 'Curación')}</div></div>`;
  const efs = Object.keys(EFECTOS).filter(id => EFECTOS[id].heroe === k && efectoLibre(id));
  if (efs.length) html += `<div class="fc-caja fc-efectos"><div class="fc-t">Efectos</div>${efs.map(id => `<div class="fc-ef${CUENTA.equipados[k] === id ? ' eq' : ''}"><span>${esc(EFECTOS[id].nombre)}</span><b>${numCorto(CUENTA.contadores[id] || 0)}</b></div>`).join('')}</div>`;
  if (!SKINS[k] && SKINS_DEMO.includes(k)) html += `<button class="btn small fi-skins" data-demo="1">Skins</button>`;   // Seba (09-12): solo en el demo, para ver cómo cabe
  const d = document.createElement('div'); d.className = 'fc-cuenta'; d.innerHTML = html;
  const bd = d.querySelector('[data-demo]'); if (bd) bd.onclick = () => avisoCuenta(`${HEROES[k].nombre} aún no tiene skins`);
  top.appendChild(d);
}
function botonSkins(cont, k, colorIdx, alElegir) {
  const top = cont.querySelector('.fi-top'); if (!top) return;
  const bt = document.createElement('button');
  bt.className = 'btn small fi-skins'; bt.textContent = 'Skins'; bt.onclick = () => abrirSkins(k, colorIdx, alElegir);
  (top.querySelector('.fc-cuenta') || top).appendChild(bt);   // Seba (09-12): va a la derecha de los cuadros de estadísticas y efectos
}
// Seba (07-12): ventana de skins — muestra las disponibles; al tocar una se elige y se cierra
function abrirSkins(k, colorIdx, alElegir) {
  let ov = $('skin-ov');
  if (!ov) { ov = document.createElement('div'); ov.id = 'skin-ov'; ov.className = 'skin-ov'; document.body.appendChild(ov); ov.onclick = (e) => { if (e.target === ov) ov.hidden = true; }; }
  const sel = skinElegida(k) || 'base';
  ov.innerHTML = `<div class="skin-caja panel"><div class="skin-t">Skins · ${esc(HEROES[k].nombre)}</div><div class="skin-lista">` +
    SKINS[k].map(s => skinLibre(k, s.k) ? `<button class="skin-op${s.k === sel ? ' sel' : ''}" data-sk="${s.k}"><img alt="" src="${retratoHeroe(k, colorIdx, 4, s.k)}"><span>${esc(s.nombre)}</span></button>`
      : `<div class="skin-op bloq"><img alt="" src="${retratoHeroe(k, colorIdx, 4, s.k)}"><span>${esc(s.nombre)}</span><span class="sk-bl">Bloqueada</span></div>`).join('') +
    `</div><button class="btn small skin-x">Cerrar</button></div>`;
  ov.querySelectorAll('.skin-op[data-sk]').forEach(b => { b.onclick = () => { S.skinDraft = Object.assign({}, S.skinDraft, { [k]: b.dataset.sk }); ov.hidden = true; if (alElegir) alElegir(b.dataset.sk); else renderDraft(); }; });
  ov.querySelector('.skin-x').onclick = () => { ov.hidden = true; };
  ov.hidden = false;
}

// ------------------------------------------------------------ ficha detallada y matchups
function textoAtaque(h) {
  const a = h.ataque, carga = `${h.cargas || CONFIG.CARGAS} cargas; cada una se recupera en ${fmt(h.recarga)} s.`;
  if (a.tipo === 'rafaga') return `Ráfaga de ${a.tiros} proyectiles seguidos a distancia ${DIST(a.alcance)}: ${h.dano} de daño cada uno. Si mueves el apuntado durante la ráfaga, se abren en abanico. ${carga}`;
  if (a.tipo === 'escopeta') return `Escopetazo a distancia ${DIST(a.alcance)}: ${a.perdigones} perdigones en abanico, ${fmt(h.dano / a.perdigones)} de daño cada uno (${h.dano} si dan todos). ${carga}`;
  if (a.tipo === 'melee') return `Golpe cuerpo a cuerpo en abanico frente a ti: ${h.dano} de daño. ${carga}`;
  if (a.tipo === 'parabola') return `Bomba que cae donde apuntas, a distancia ${DIST(a.alcance)} (pasa por encima de todo), y explota en un radio pequeño: ${h.dano} de daño. ${carga}`;
  return `Disparo a distancia ${DIST(a.alcance)}: ${h.dano} de daño por impacto. ${carga}`;
}

// Botón de la carta / ficha: banear, elegir o esperar el turno
function motivoCompetitivo(k, acc) {   // Seba (12-12): por qué mi equipo no puede tomar/banear este héroe en competitivo (o null)
  if (!S.meta || !S.meta.comp || !S.meta.equipos) return null;
  const eq = S.meta.equipos[S.myId];
  const al = S.meta.players.filter(p => p.id !== S.myId && S.meta.equipos[p.id] === eq);
  const picks = al.filter(p => p.build.heroe).map(p => p.build.heroe);
  const bans = (S.meta.bans || []).filter(b => b.eq === eq).map(b => b.heroe);
  const rival = S.meta.players.filter(p => S.meta.equipos[p.id] && S.meta.equipos[p.id] !== eq && p.build.heroe).map(p => p.build.heroe);   // Seba (13-12)
  const m = reglaCompetitiva(acc, k, picks, bans, rival);
  if (m || acc !== 'pick' || !S.meta.roles || !S.meta.roles[S.myId]) return m;
  const R = S.meta.roles;
  return reglaRol(k, R[S.myId], al.filter(p => !p.build.heroe && R[p.id]).map(p => R[p.id]), picks.map(h => CATEGORIAS[h]).filter(Boolean));
}
function accionDraft(h) {
  const me = S.metaById.get(S.myId), EB = estadoBan();
  const k = Object.keys(HEROES).find(x => HEROES[x] === h), mc = (acc) => k ? motivoCompetitivo(k, acc) : null;
  if (!EB) { const m = mc('pick'); if (m && !(me && me.build.heroe)) return { ban: false, texto: m, off: true }; }
  else if (EB.puedoBanear) { const m = mc('ban'); if (m) return { ban: true, texto: m, off: true }; }
  else if (EB.puedoElegir) { const m = mc('pick'); if (m) return { ban: false, texto: m, off: true }; }
  if (!EB) return { ban: false, texto: `Elegir ${h.nombre}`, off: !!(me && me.build.heroe) };
  if (EB.puedoBanear) return { ban: true, texto: `Banear ${h.nombre}`, off: false };
  if (EB.puedoElegir) return { ban: false, texto: `Elegir ${h.nombre}`, off: false };
  if (!(me && me.build.heroe)) {   // Seba (13-12): fuera de mi turno igual veo bloqueado lo que mi equipo ya no puede tomar (o banear, si viene un ban nuestro)
    const acc = EB.tr && EB.tr.eq === EB.miEq && EB.tr.acc === 'ban' ? 'ban' : 'pick', m = mc(acc);
    if (m) return { ban: acc === 'ban', texto: m, off: true };
  }
  return { ban: false, texto: me && me.build.heroe ? 'Ya elegiste' : EB.tr ? `Turno de ${NOM_EQ[EB.tr.eq]}` : 'Esperando', off: true };
}

// ------------------------------------------------------------ espectar al morir (Seba 30-10)
// Muerto en combate: la cámara sigue a un aliado vivo (◀ ▶ para cambiar) o se arrastra libre por el mapa.
S.spec = null;
function aliadosVivos(view) {
  const eqs = S.meta && S.meta.modo === 'equipos' ? S.meta.equipos : null;
  return view.players.filter(p => p.id !== S.myId && (p.flags & 1) && (!eqs || eqs[p.id] === eqs[S.myId])).map(p => p.id);
}
function espectar(view, latest) {
  const muerto = !!(view && latest && latest.ph === 'combat' && !view.players.some(p => p.id === S.myId && (p.flags & (1 | 32768))));
  $('spec').classList.toggle('hidden', !muerto);
  if (!muerto) { S.spec = null; renderer.spec = null; return; }
  const al = aliadosVivos(view); S.ultAliados = al;
  if (!S.spec || (S.spec.id && !al.includes(S.spec.id))) S.spec = al.length ? { id: al[0] } : { libre: true, x: renderer.cam.x, y: renderer.cam.y };
  renderer.spec = S.spec;
  $('spec-ant').disabled = $('spec-sig').disabled = !al.length;
  const nom = S.spec.id ? `Mirando a ${S.metaById.get(S.spec.id)?.name || ''}` : 'Cámara libre';
  if ($('spec-n').textContent !== nom) $('spec-n').textContent = nom;
}
function cambiarSpec(paso) {
  const al = S.ultAliados || [];
  if (!al.length) return;
  const i = S.spec && S.spec.id ? al.indexOf(S.spec.id) : -1;
  S.spec = { id: al[(i + paso + al.length) % al.length] };
}
{
  const capa = $('spec-capa');
  let arr = null;
  capa.addEventListener('pointerdown', (e) => { e.stopPropagation(); arr = { x: e.clientX, y: e.clientY, cx: renderer.cam.x, cy: renderer.cam.y, id: e.pointerId }; capa.setPointerCapture(e.pointerId); });
  capa.addEventListener('pointermove', (e) => {
    if (!arr || e.pointerId !== arr.id) return;
    const cv = $('cv'), f = (cv.width / cv.clientWidth) / ESC, lim = CONFIG.RADIO_ARENA + 60;
    const x = arr.cx - (e.clientX - arr.x) * f, y = arr.cy - (e.clientY - arr.y) * f;
    if (Math.hypot(e.clientX - arr.x, e.clientY - arr.y) < 6 && !(S.spec && S.spec.libre)) return;
    const d = Math.hypot(x, y), s = d > lim ? lim / d : 1;
    S.spec = { libre: true, x: x * s, y: y * s };
  });
  const fin = () => { arr = null; };
  capa.addEventListener('pointerup', fin); capa.addEventListener('pointercancel', fin);
  $('spec-ant').onclick = () => cambiarSpec(-1);
  $('spec-sig').onclick = () => cambiarSpec(1);
}

let fichaAbierta = null;
// Seba (30-10): tocar un héroe ya elegido (o baneado) abre su ficha
for (const id of ['dr-picks', 'dr-bans']) {
  const el = $(id);
  el.addEventListener('click', (e) => { const s = e.target.closest('[data-h]'); if (s) abrirFicha(s.dataset.h); });
  el.addEventListener('keydown', (e) => { const s = e.target.closest('[data-h]'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirFicha(s.dataset.h); } });
}
// Contenido de la ficha de un héroe (ventana de la ficha y panel derecho de la selección)
function fichaHtml(k, colorIdx = 0, conId = true, skin) {
  const h = HEROES[k];
  const P = PASIVAS[h.pasiva];
  const habs = h.habs.map((hk, i) => {
    const H = HABILIDADES[hk];
    const meta = H.ulti ? `Ulti · recarga ${fmt(H.cd)} s y se llena con ${h.ultiCarga} de daño${h.pasiva === 'eco' ? ' (o curación a aliados)' : ''} · la primera, a los ${CONFIG.ULTI_INICIO} s` : `Habilidad ${i + 1} · recarga ${fmt(H.cd)} s`;
    return `<div class="fi-hab"><img alt="" src="${imgIcono(H.glifo, k, 3)}"><div><div class="fi-hn">${i + 1}. ${esc(H.nombre)}</div><div class="fi-meta">${meta}</div><p>${esc(H.desc(H.n1))}</p></div></div>`;
  }).join('');
  // Seba (05-11): dos columnas (en el celular apaisado se ven lado a lado: datos a la izquierda, habilidades a la derecha)
  return `<div class="fi-cols"><div class="fi-izq"><div class="fi-top"><img alt="" src="${retratoHeroe(k, colorIdx, 4, skin)}">
      <div><h3 ${conId ? 'id="fi-nombre"' : ''}>${esc(h.nombre)}</h3><div class="hr">${esc(CATEGORIAS[k] ? NOM_CATEGORIA[CATEGORIAS[k]] : h.rol)}</div>${MOSTRAR_DESC_HEROE ? `<p class="fi-desc">${esc(h.desc)}</p>` : ''}</div></div>
    <div class="heroe fi-stats">${statsHtml(h)}</div>
    <div class="fi-sec">Ataque básico</div><p class="fi-at">${esc(textoAtaque(h))}</p>
    <div class="fi-sec">Pasiva</div>
    ${P ? `<div class="fi-hab"><img alt="" src="${imgIcono(P.glifo, k, 3)}"><div><div class="fi-hn">${esc(P.nombre)}</div><p>${esc(P.desc)}</p></div></div>` : '<p class="fi-at">Sin pasiva.</p>'}
    </div><div class="fi-der"><div class="fi-sec">Habilidades</div>${habs}</div></div>`;
}

function abrirFicha(k) {
  const h = HEROES[k], me = S.metaById.get(S.myId) || { colorIdx: 0 };   // Seba (30-10): también desde la Colección (sin partida)
  if (!h) return;
  fichaAbierta = k;
  if (S.mode === 'local' && S.game) S.game.draftPausa = true;   // contra bots, el reloj del draft se detiene mientras lees
  $('fi-cuerpo').innerHTML = fichaHtml(k, me.colorIdx);
  // Seba (07-12): en la Colección también se ven las skins
  if (S.phase !== 'draft' && SKINS[k]) {
    const verSkin = (sk) => { $('fi-cuerpo').innerHTML = fichaHtml(k, me.colorIdx, true, sk); cajasCuenta($('fi-cuerpo'), k); botonSkins($('fi-cuerpo'), k, me.colorIdx, verSkin); };
    verSkin(skinElegida(k));
  } else cajasCuenta($('fi-cuerpo'), k);
  const tomado = S.meta ? S.meta.players.find(p => p.build.heroe === k) : null;
  const baneo = S.meta ? (S.meta.bans || []).find(b => b.heroe === k) : null;
  const be = $('fi-elegir'), ac = accionDraft(h);
  be.classList.toggle('hidden', S.phase !== 'draft');
  const bloq = !tomado && !baneo && !ac.ban && !heroeLibre(k);   // Seba (08-12)
  be.disabled = !!tomado || !!baneo || ac.off || bloq;
  be.classList.toggle('ban', !tomado && !baneo && ac.ban);
  be.dataset.ban = ac.ban ? '1' : '';
  be.textContent = bloq ? 'Bloqueado' : tomado ? (tomado.id === S.myId ? 'Tu héroe' : `Tomado por ${tomado.name}`) : baneo ? `Baneado por ${NOM_EQ[baneo.eq]}` : ac.texto;
  $('ficha').classList.remove('hidden');
  $('fi-cerrar').focus();
}

function cerrarFicha() {
  fichaAbierta = null;
  if (S.mode === 'local' && S.game) S.game.draftPausa = false;
  $('ficha').classList.add('hidden');
}

// Seba (12-12): se quitó la tabla de matchups (ahora se ordena por casa o por categoría)

function renderMejoras() {
  const m = S.meta;
  const me = S.metaById.get(S.myId);
  if (!me || !me.build.heroe) return;
  const h = HEROES[me.build.heroe];
  const out = me.lives <= 0;
  const pve = m.modo === 'pve' && m.pve;
  $('sh-round').textContent = pve ? `Nivel ${m.pve.nivel + 1} completado` : `Ronda ${m.round}`;
  $('sh-gold').innerHTML = `<span class="puntos">Puntos: ${me.puntos}</span>`;
  $('sh-lives').innerHTML = pve ? `Héroe nivel ${me.build.nivelH || 1}` : `<img alt="" src="${imgIcono('corazon', 'stat', 1)}">${me.lives}`;
  $('sh-special').classList.add('hidden');

  const P = PASIVAS[h.pasiva] || { glifo: 'candado', nombre: 'Sin pasiva', desc: '' };
  $('sh-hoja').innerHTML = `<div class="hoja-top"><img class="retrato" alt="" src="${retratoDe(me, 4)}">
      <div class="ht"><div class="hn1">${esc(me.name)}</div><div class="hc">${esc(h.nombre)} · ${esc(NOM_CATEGORIA[CATEGORIAS[me.build.heroe]] || h.rol)}</div>${MOSTRAR_DESC_HEROE ? `<div class="hd">${esc(h.desc)}</div>` : ''}</div></div>
    <div class="heroe" style="padding:6px">${statsHtml(h)}
      <div class="hab"><img alt="" src="${imgIcono(P.glifo, me.build.heroe)}"><div><b>Pasiva: ${esc(P.nombre)}</b><br>${esc(P.desc)}</div></div></div>`;

  if (pve) {
    const sig = m.pve.niveles[m.pve.nivel + 1];
    $('sh-rivals').innerHTML = `<div class="panel" style="grid-column:1/-1"><div class="hs" style="margin:0 0 6px">Resumen del nivel: ${esc(m.pve.nombreNivel)}</div>${tablaResumen('stN')}
      <p class="seed">Siguiente: ${esc(sig || '')} · seed ${m.pve.seed}</p></div>`;
    $('sh-rivals').style.gridTemplateColumns = '1fr';
  } else $('sh-rivals').innerHTML = m.players.filter(p => p.id !== S.myId).map(p =>
    `<div class="rival ${p.ready ? 'ready' : ''} ${p.lives <= 0 || !p.connected ? 'out' : ''}" title="${esc(nombreHeroe(p.build))}">
       <img alt="" src="${retratoDe(p, 3)}">
       <div class="ri"><span class="rn">${esc(p.name)}</span>
       <span class="rs">${p.lives > 0 ? `${p.lives} vidas` : 'Eliminado'}</span></div>
     </div>`).join('');

  $('sh-tabs').innerHTML = '<button class="tab on">Habilidades</button>';
  const body = $('sh-body');
  body.innerHTML = `<div class="guia">Tu ataque tiene <b>3 cargas</b> que se recuperan solas. Las habilidades 1 y 2 solo tienen recarga. La <b>ulti</b> se llena haciendo daño${me.build.heroe === 'monh' ? ' y curando a tus aliados' : ''}.${pve ? ' Matar bandidos da experiencia: cada nivel de héroe sube tu vida y tu daño.' : ''}</div>`;
  const lista = document.createElement('div');
  lista.className = 'habs3';
  h.habs.forEach((k, i) => {
    const H = HABILIDADES[k];
    const niv = me.build.niv[i];
    const el = document.createElement('div');
    const ultiBloq = i === 2 && niv === 0 && (me.build.niv[0] < 1 || me.build.niv[1] < 1);
    el.className = 'mej' + (niv >= 2 ? ' n2' : niv === 0 ? ' n0' : '');
    el.innerHTML = `<img alt="" src="${imgIcono(niv === 0 ? 'candado' : H.glifo, niv === 0 ? 'bloqueado' : me.build.heroe, 3)}">
      <div><div class="nm">${i + 1}. ${esc(H.nombre)}${H.ulti ? ' · ULTI' : ''}</div>
      <div class="lv">${H.ulti ? `recarga ${H.cd} s y ${h.ultiCarga} de daño` : `recarga ${H.cd} s`} · tecla ${nombreTecla(AJUSTES.teclas['h' + i])}</div>
      <div class="ds">${esc(H.desc(niv >= 2 ? H.n2 : H.n1))}</div>

      ${ultiBloq ? '<div class="req">Se aprende cuando ya tienes las habilidades 1 y 2.</div>' : ''}</div>`;
    if (CONFIG.PUNTOS_POR_RONDA && niv < 2) {
      const b = document.createElement('button');
      b.className = 'btn gold';
      b.textContent = niv === 0 ? 'Aprender · 1 punto' : 'Subir a nivel 2 · 1 punto';
      b.disabled = out || me.puntos < 1 || ultiBloq;
      b.onclick = () => act({ t: 'subir', slot: i });
      el.appendChild(b);
    }
    lista.appendChild(el);
  });
  body.appendChild(lista);

  const rb = $('b-ready');
  rb.classList.toggle('hidden', out);
  rb.classList.toggle('ok', me.ready);
  rb.classList.toggle('gold', !me.ready);
  rb.textContent = me.ready ? 'Listo — esperando a los demás' : (pve ? 'Siguiente nivel' : '¡A pelear!');
  $('sh-out').classList.toggle('hidden', !out);
}

// ------------------------------------------------------------ resultados / fin
function renderResults() {
  const r = S.meta.results;
  if (!r) return;
  if (S.meta.modo === 'equipos' && r.marcador) {
    const miEq = S.meta.equipos[S.myId];
    $('rs-title').textContent = r.ganador ? (r.ganador === miEq ? '¡Ganó tu equipo!' : 'Ganaron los rivales') : 'Empate';
    if (S.sonoFin !== r) { S.sonoFin = r; sonido.play(r.ganador === miEq ? 'victoria' : 'derrota'); }
    $('rs-mult').classList.remove('hidden');
    if (S.meta && esAsedio(S.meta.mapa)) { $('rs-mult').textContent = `${r.ganador ? ({ caja: 'Caja rota', tiempo: 'Se acabó el tiempo: más caja', subita: 'Muerte súbita: 1% de ventaja', barrida: 'Muerte súbita: rivales barridos' }[r.motivo] || 'Caja rota') : 'Empate'} · Kills: Azul ${r.marcador.A} – ${r.marcador.B} Rojo`; $('rs-list').innerHTML = ''; $('rs-list').insertAdjacentHTML('beforeend', `<li class="tabla-li">${tablaPvp(r.list)}</li>`); return; }   // Seba (17-12): Asedio
    if (S.meta && S.meta.mapa === 'santuario') { $('rs-mult').textContent = `${r.ganador ? ({ lleno: 'Medidor lleno', tiempo: 'Se acabó el tiempo: más medidor', subita: 'Muerte súbita: 1% de ventaja', barrida: 'Muerte súbita: rivales barridos' }[r.motivo] || 'Medidor lleno') : 'Empate'} · Kills: Azul ${r.marcador.A} – ${r.marcador.B} Rojo`; $('rs-list').innerHTML = ''; $('rs-list').insertAdjacentHTML('beforeend', `<li class="tabla-li">${tablaPvp(r.list)}</li>`); return; }   // Seba (13-12): Santuario
    $('rs-mult').textContent = S.meta && S.meta.mapa === 'cumbre' ? `${r.ganador ? (r.porObjetivos ? 'Medidor lleno' : 'Se acabó el tiempo: más medidor') : 'Tiempo agotado, igualados'} · Kills: Azul ${r.marcador.A} – ${r.marcador.B} Rojo` : `${r.ganador ? (r.porObjetivos ? `Los dos círculos y ${r.meta} kills` : 'Se acabó el tiempo: más kills') + ' · ' : 'Tiempo agotado, igualados · '}Kills: Azul ${r.marcador.A} – ${r.marcador.B} Rojo`;
    $('rs-list').innerHTML = '';
    $('rs-list').insertAdjacentHTML('beforeend', `<li class="tabla-li">${tablaPvp(r.list)}</li>`);
    return;
  }
  $('rs-title').textContent = `Ronda ${r.round}`;
  { const yo = r.list.find(x => x.id === S.myId); if (S.sonoFin !== r && yo) { S.sonoFin = r; sonido.play(yo.place === 1 ? 'victoria' : 'derrota'); } }
  $('rs-mult').classList.add('hidden');
  const cab = `<li class="cab"><span class="pl">#</span><span class="nm">Jugador</span><span class="k">Kills</span><span class="d">Daño</span><span class="g">Héroe</span><span class="l">Vidas</span></li>`;
  $('rs-list').innerHTML = cab + r.list.map(x => {
    const p = S.metaById.get(x.id);
    if (!p) return '';
    return `<li class="${x.id === S.myId ? 'me' : ''}">
      <span class="pl">${x.place}°</span>
      <span class="nm"><img class="pt" alt="" src="${retratoDe(p, 2)}">${esc(p.name)}</span>
      <span class="k">${x.kills || 0}</span>
      <span class="d${x.top ? ' top' : ''}">${x.dmg || 0}</span>
      <span class="g" style="font-size:10px">${esc(nombreHeroe(p.build))}</span>
      <span class="l">${x.lost ? '-' + x.lost : ''}<small>${p.lives}</small></span>
    </li>`;
  }).join('') + `<li class="pie">Pierden 1 vida el 3° y el 4° de cada ronda · todos ganan 1 punto de mejora</li>`;
}

function renderOver() {
  if (S.meta.modo === 'pve' && S.meta.pve) {
    const me = S.metaById.get(S.myId);
    $('ov-portrait').classList.remove('hidden');
    if (me) $('ov-portrait').src = retratoDe(me, 4);
    $('ov-name').textContent = '¡Mundo completado!';
    $('ov-sub').textContent = `${S.meta.pve.mundo} · el Caudillo cayó. Reinicios de nivel: ${S.meta.pve.reinicios}. Seed ${S.meta.pve.seed} (escríbela al empezar para repetir esta partida).`;
    $('ov-tabla').innerHTML = tablaResumen('stT');
    $('b-rematch').classList.add('hidden');
    return;
  }
  $('ov-tabla').innerHTML = '';
  $('b-rematch').classList.remove('hidden');
  if (S.meta.modo === 'equipos') {
    const miEq = S.meta.equipos[S.myId], gano = S.meta.equipoGanador === miEq;
    const me = S.metaById.get(S.myId);
    $('ov-portrait').classList.remove('hidden');
    if (me) $('ov-portrait').src = retratoDe(me, 4);
    $('ov-name').textContent = S.meta.equipoGanador === 'empate' ? 'Empate' : gano ? '¡Ganó tu equipo!' : 'Ganaron los rivales';
    $('ov-sub').textContent = `Kills: Azul ${S.meta.marcador.A} – ${S.meta.marcador.B} Rojo`;
    $('ov-tabla').innerHTML = S.meta.results ? tablaPvp(S.meta.results.list) : '';
    $('b-rematch').textContent = 'Revancha';
    return;
  }
  const w = S.meta.winner ? S.metaById.get(S.meta.winner) : null;
  $('ov-portrait').classList.toggle('hidden', !w);
  if (w) $('ov-portrait').src = retratoDe(w, 4);
  $('ov-name').textContent = w ? (w.id === S.myId ? '¡Ganaste!' : `¡Ganó ${w.name}!`) : 'Sin ganador';
  $('ov-sub').textContent = w ? `${nombreHeroe(w.build)} · terminó con ${w.lives} ${w.lives === 1 ? 'vida' : 'vidas'} en la ronda ${S.meta.round}.` : '';
  $('b-rematch').textContent = 'Jugar otra vez';
}

// ------------------------------------------------------------ combate: botones y HUD
function setupActionButtons() {
  const me = S.metaById.get(S.myId);
  if (!me || !me.build.heroe) return;
  $('b-atk').querySelector('.ic').src = imgArma('sable', 3);   // Seba (06-12): el mismo ícono para todos — una espada = ataque básico
  BTN_HAB[3].classList.add('hidden');
  if (me.build.heroe === 'henrik') {   // Henrik: 4.º botón, los portales (una vez por partida)
    const b3 = BTN_HAB[3]; b3.classList.remove('hidden', 'ulti', 'bloq', 'auto');
    b3.querySelector('.key').textContent = nombreTecla(AJUSTES.teclas.h3); b3.querySelector('.ic').src = imgIcono('portalHenrik', 'henrik', 3);
  }
  habilidadesDe(me.build).forEach((k, i) => {
    const btn = BTN_HAB[i];
    const H = HABILIDADES[k];
    const aprendida = me.build.niv[i] >= 1;
    btn.classList.remove('hidden', 'auto');
    btn.classList.toggle('ulti', !!H.ulti);
    btn.classList.toggle('bloq', !aprendida);
    btn.querySelector('.key').textContent = nombreTecla(AJUSTES.teclas['h' + i]);
    btn.querySelector('.ic').src = aprendida ? imgIcono(H.glifo, me.build.heroe, 3) : imgIcono('candado', 'bloqueado', 3);
    if (!btn.querySelector('.cdn')) { const s = document.createElement('span'); s.className = 'cdn'; btn.appendChild(s); }
    if (!btn.querySelector('.mn')) { const s = document.createElement('span'); s.className = 'mn'; btn.appendChild(s); }
    if (!btn.querySelector('.lvl')) { const s = document.createElement('span'); s.className = 'lvl'; btn.appendChild(s); }
    btn.querySelector('.mn').textContent = '';
    btn.querySelector('.lvl').textContent = CONFIG.PUNTOS_POR_RONDA ? ['', 'I', 'II'][me.build.niv[i]] : '';
    btn.querySelector('.mn').textContent = '';
    let up = btn.querySelector('.up');
    if (!up) {
      up = document.createElement('span'); up.className = 'up'; up.textContent = '+';
      up.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); act({ t: 'subir', slot: i }); });
      btn.appendChild(up);
    }
    const niv = me.build.niv;
    const puede = S.meta.modo === 'pve' && me.puntos > 0 && niv[i] < 2 && !(i === 2 && niv[2] === 0 && (niv[0] < 1 || niv[1] < 1));
    up.classList.toggle('hidden', !puede);
  });
  $('me-n').textContent = `${me.name} · ${HEROES[me.build.heroe].nombre}`;
}

function updateHud(latest, now) {
  if (!latest || (latest.ph !== 'combat' && latest.ph !== 'countdown')) return;
  const cdEl = $('countdown');
  if (latest.ph === 'countdown') {
    const n = Math.max(1, Math.ceil(latest.tm));
    cdEl.classList.remove('hidden');
    if (S.lastCount !== n) {
      S.lastCount = n;
      sonido.play('cuenta');
      cdEl.textContent = n;
      cdEl.classList.remove('pop'); void cdEl.offsetWidth; cdEl.classList.add('pop');
    }
  } else if (S.lastCount !== 0 && S.lastCount !== null) {
    S.lastCount = 0;
    sonido.play('pelear');
    cdEl.textContent = '¡A pelear!';
    cdEl.classList.remove('pop'); void cdEl.offsetWidth; cdEl.classList.add('pop');
    setTimeout(() => { if (S.lastCount === 0) cdEl.classList.add('hidden'); }, 700);
  }
  if (now - S.hudT < 100) return;
  S.hudT = now;
  const pv = latest.pv;
  if (pv) {
    txt('hud-round', `Nivel ${pv.nv} · ${pv.nn}`);
    txt('hud-timer', `${pv.et}/${pv.ne}`);
    const st = $('hud-storm');
    st.classList.remove('hidden');
    st.textContent = pv.est === 'respiro' ? `Respiro ${pv.esp}` : pv.est !== 'oleada' ? `Reintento en ${pv.esp}`
      : `${NOMBRE_ETAPA[pv.tipo]} · quedan ${pv.q}${pv.reloj ? ` · llegan más en ${pv.reloj}` : ''}${pv.fallos ? ` · intento ${pv.fallos + 1}/${PVE.INTENTOS}` : ''}`;
    $('hud-jefe').classList.toggle('hidden', !pv.jefe);
    if (pv.jefe) { txt('jefe-n', `${pv.jefe[2]} · ${Math.max(0, Math.ceil(pv.jefe[0]))} / ${pv.jefe[1]}`); ancho('jefe-hp', Math.max(0, pv.jefe[0] / pv.jefe[1] * 100) + '%'); }
  } else {
    $('hud-jefe').classList.add('hidden');
    const eqs = S.meta && S.meta.modo === 'equipos' && S.meta.marcador;
    $('marcador').classList.toggle('hidden', !eqs);
    $('hud-top').classList.toggle('hidden', !!eqs);
    if (eqs) actualizarMarcador(latest);
    txt('hud-round', eqs ? `Azul ${S.meta.marcador.A} – ${S.meta.marcador.B} Rojo /${S.meta.killsMeta || CONFIG.OBJETIVOS.killsParaGanar}` : `Ronda ${S.meta ? S.meta.round : ''}`);
    const reloj = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    txt('hud-timer', latest.ph === 'combat' ? (eqs ? reloj(Math.ceil(latest.tm)) : Math.ceil(latest.tm)) : (eqs ? reloj(CONFIG.OBJETIVOS.duracionRonda) : CONFIG.TIEMPO_COMBATE));
    if (latest.zo) {
      // o[6] = quién lo tiene capturado (null = libre), o[7] = lado al que pertenece
      const est = (o) => `${o[7] === 'N' ? 'Norte' : 'Sur'} ${o[6] ? (o[6] === 'A' ? 'de AZUL' : 'de ROJO') : 'libre'}`;
      const ck = latest.zo.ck > 0 ? ` · Cucko ${latest.zo.ck}` : latest.zo.ck < 0 ? ' · ¡Cucko!' : '';
      txt('hud-storm', latest.zo.ab > 0 ? `Círculos en ${latest.zo.ab}${ck}` : `${est(latest.zo.o[0])} · ${est(latest.zo.o[1])}${ck}`);
      $('hud-storm').classList.remove('hidden');
    } else {
      txt('hud-storm', 'Tormenta');
      $('hud-storm').classList.toggle('hidden', !(latest.ar < CONFIG.RADIO_ARENA - 1));
    }
  }
  const hpHtml = latest.p.map(p => {
    const meta = S.metaById.get(p[0]);
    if (!meta) return '';
    const vivo = p[6] & 1;
    const pct = Math.max(0, Math.min(100, p[3] / p[4] * 100));
    const col = CHAR[COLOR_JUGADOR[meta.colorIdx % 4].X];
    const extra = pv ? ` nv${meta.build.nivelH || 1}` : '';
    const caido = p[6] & 32768;
    const vuelve = !vivo && p[11] < 0 ? `vuelve en ${Math.ceil(-p[11])}` : '';
    return `<div class="hp-row ${vivo ? '' : 'dead'}"><span class="dot" style="background:${col}"></span><span class="bar"><i style="width:${pct}%"></i></span>${esc(meta.name)}${extra} ${vivo ? Math.ceil(Math.max(0, p[3])) : caido ? 'CAÍDO' : vuelve}</div>`;
  }).join('');
  if (hpHtml !== S._hpHtml) { S._hpHtml = hpHtml; $('hud-players').innerHTML = hpHtml; }   // Seba (05-12, rendimiento): solo se rehace la lista si cambió algo (con 10 jugadores se rehacía en cada cuadro)
  const me = latest.p.find(p => p[0] === S.myId);
  const vivo = me && (me[6] & 1);
  // Seba (28-10): cuenta grande al centro para el que espera reaparecer (1v1 / 2v2)
  const esperando = !vivo && latest.ph === 'combat' && !pv && me && me[11] < 0;
  $('reaparece').classList.toggle('hidden', !esperando);
  if (esperando) { const n = String(Math.ceil(-me[11])); if ($('re-n').textContent !== n) { $('re-n').textContent = n; $('re-n').classList.remove('pop'); void $('re-n').offsetWidth; $('re-n').classList.add('pop'); } }
  // Fichitas bajo el marcador: quién está muerto y en cuánto vuelve (todos las ven)
  const eqsM = S.meta && S.meta.modo === 'equipos' ? S.meta.equipos : null;
  const fichas = !eqsM || latest.ph !== 'combat' ? '' : latest.p.filter(p => !(p[6] & 1) && p[11] < 0).map(p => {
    const m = S.metaById.get(p[0]); if (!m) return '';
    const h = HEROES[m.build.heroe];
    return `<span class="mu ${eqsM[p[0]] === 'A' ? 'az' : 'ro'}${p[0] === S.myId ? ' yo' : ''}">${esc(h ? h.nombre : m.name)} <b>${Math.ceil(-p[11])}</b></span>`;
  }).join('');
  if ($('muertos').innerHTML !== fichas) $('muertos').innerHTML = fichas;
  $('hud-spect').classList.toggle('hidden', !!vivo || latest.ph !== 'combat' || esperando);
  $('hud-spect').textContent = pv ? 'Caído · un aliado puede revivirte quedándose a tu lado 3 s'
    : me && me[11] < 0 ? `Reapareces en ${Math.ceil(-me[11])}` : 'Eliminado · mirando la pelea';
  $('actions').classList.toggle('hidden', !vivo);
  $('hud-me').classList.toggle('hidden', !vivo); $('hud-vida').classList.toggle('hidden', !vivo);
  if (!me) return;
  $('me-hp').style.width = Math.max(0, Math.min(100, me[3] / me[4] * 100)) + '%';
  $('me-hpt').textContent = `${Math.ceil(Math.max(0, me[3]))} / ${me[4]}` + (me[15] > 0 ? ` +${me[15]}` : '');
  if (AJUSTES.estado) vidaArriba(me);
  // Barra de ulti y cargas del ataque
  $('me-mn').style.width = Math.max(0, Math.min(100, me[14] * 100)) + '%';
  const ultiCd = me[10] || 0, ultiOk = me[14] >= 1 && ultiCd <= 0;   // ulti: carga Y recarga
  $('me-mnt').textContent = ultiOk ? '¡ULTI LISTA!' : `Ulti ${Math.floor(Math.min(1, me[14]) * 100)}%` + (ultiCd > 0 ? ` · ${Math.ceil(ultiCd)} s` : '');
  $('hud-me').classList.toggle('ulti-lista', ultiOk);
  // Status activos: cuadritos con ícono a la izquierda (Seba 28-10: menos recuadros, más combate)
  const miH = S.metaById.get(S.myId)?.build?.heroe, gp = PASIVAS[HEROES[miH]?.pasiva]?.glifo;
  const st = casillaPasiva(miH, me[me.length - 1] || 0) + ESTADOS.filter((e) => e.glifo !== gp || !e.bueno).filter((e) => tieneEstado(me, e)).map((e) => `<div class="est ${e.bueno ? 'bueno' : 'malo'}" title="${e.nombre}"><img alt="${e.nombre}" src="${imgIcono(e.glifo, e.bueno ? 'estBueno' : 'estMalo', 2)}"><span>${e.nombre}</span></div>`).join('') + estadosNuevosHtml(me[me.length - 2] || 0);
  if (S.ultSt !== st) { $('hud-status').innerHTML = st; S.ultSt = st; }
  { const cn = !!((me[23] || 0) & 8388608); if (S.canalUI !== cn) { S.canalUI = cn; $('b-cancel').classList.toggle('canal', cn); } }   // Seba (05-11): X para cancelar la canalización
  // Driiar (Seba 31-10): en forma Nephilim la 1ra habilidad muestra el Orbe y el Tótem queda sellado
  if (S.metaById.get(S.myId)?.build?.heroe === 'driiar') {
    const n = !!(me[18] & 65536);
    if (S.nephUI !== n) { S.nephUI = n; BTN_HAB[0].querySelector('.ic').src = imgIcono(n ? 'orbeNeph' : 'embate', 'driiar', 3); BTN_HAB[1].classList.toggle('bloq', n); }
  }
  const ca = $('b-atk');
  ca.style.setProperty('--carga', Math.floor(me[13]));
  const maxC = HEROES[S.metaById.get(S.myId)?.build?.heroe]?.cargas || CONFIG.CARGAS;   // Gaia: 2 cargas
  ca.querySelector('.key').textContent = '●'.repeat(Math.floor(me[13])) + '○'.repeat(Math.max(0, maxC - Math.floor(me[13])));
  ca.classList.toggle('vacio', me[13] < 1);
  const meta = S.metaById.get(S.myId);
  $('me-xpb').classList.toggle('hidden', !pv);
  if (pv && meta) {
    $('me-xp').style.width = Math.min(100, (meta.xp / Math.max(1, meta.xpSig)) * 100) + '%';
    $('me-xpt').textContent = `Nivel ${meta.build.nivelH || 1}${meta.puntos ? ` · ${meta.puntos} punto${meta.puntos > 1 ? 's' : ''}` : ''}`;
  }
  const habs = habilidadesDe(meta?.build || {});
  if (meta && meta.build.heroe === 'henrik') {   // Henrik: puntos de portales que quedan; sin portales, el botón queda apagado
    const b3 = BTN_HAB[3], q = ((me[106] || 0) >> 2) & 3;
    let cg = b3.querySelector('.cg'); if (!cg) { cg = document.createElement('span'); cg.className = 'cg'; b3.appendChild(cg); }
    const txt = '●'.repeat(q) + '○'.repeat(2 - q); if (cg.textContent !== txt) cg.textContent = txt;
    b3.classList.toggle('hidden', q <= 0);   // Seba (r5): con los dos portales puestos, el botón desaparece
  }
  for (let i = 0; i < 3; i++) {
    BTN_HAB[i].classList.toggle('silenciado', !!(me[6] & 64));   // Seba (28-10): silenciado = nube negra sobre las habilidades
    const k = habs[i];
    if (!k || meta.build.niv[i] < 1) continue;
    const H = HABILIDADES[k];
    const btn = BTN_HAB[i];
    // Seba (28-10): habilidad con cargas (Torreta de Lire): puntos arriba a la izquierda
    if (H.cargas) {
      let cg = btn.querySelector('.cg');
      if (!cg) { cg = document.createElement('span'); cg.className = 'cg'; btn.appendChild(cg); }
      const c = Math.max(0, me[16] ?? H.cargas), txt = '●'.repeat(c) + '○'.repeat(Math.max(0, H.cargas - c));
      if (cg.textContent !== txt) cg.textContent = txt;
    }
    const restante = me[8 + i];
    const cd = btn.querySelector('.cd'), cdn = btn.querySelector('.cdn');
    // Hazak (Seba 27-11): barrita de furia (150 de daño) justo encima del botón de la 2.ª habilidad; brilla al llenarse
    if (i === 1) {
      let fb = btn.querySelector('.furiaHazak');
      if (meta.build.heroe === 'hazak') {
        if (!fb) { fb = document.createElement('div'); fb.className = 'furiaHazak'; fb.style.cssText = 'position:absolute;left:-3px;right:-3px;top:-11px;height:6px;z-index:5;background:#1a1424;border:1px solid #000;border-radius:2px;overflow:hidden;pointer-events:none'; fb.innerHTML = '<div style="height:100%;width:0;background:linear-gradient(#ff8a9a,#a8233a);transition:width .1s"></div>'; if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative'; btn.appendChild(fb); }
        const med = (me[80] || 0) >> 2, Hf = HABILIDADES.furiaHazak, lleno = med >= Hf.medidor;
        fb.firstChild.style.width = Math.round(Math.min(1, med / Hf.medidor) * 100) + '%';
        fb.style.boxShadow = lleno ? '0 0 6px 2px #ffd34d' : 'none';
        btn.classList.toggle('bloq', !lleno && !((me[80] || 0) & 1));
      } else if (fb) fb.remove();
    }
    // Argus (Seba 26-11): barrita de maná justo encima del botón de la ulti (mismo largo); el botón muestra solo su recarga real
    if (i === 2) {
      let mb = btn.querySelector('.manaArgus');
      if (meta.build.heroe === 'argus') {
        if (!mb) { mb = document.createElement('div'); mb.className = 'manaArgus'; mb.style.cssText = 'position:absolute;left:-3px;right:-3px;top:-11px;height:6px;z-index:5;background:#10131c;border:1px solid #000;border-radius:2px;overflow:hidden;pointer-events:none'; mb.innerHTML = '<div style="height:100%;width:0;background:linear-gradient(#bfefff,#3fa9e6);transition:width .1s"></div>'; if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative'; btn.appendChild(mb); }
        const mana = ((me[76] || 0) >> 2) & 255, Hm = HABILIDADES.bolaArgus;
        mb.firstChild.style.width = Math.round(Math.min(1, mana / Hm.mana) * 100) + '%';
        mb.firstChild.style.opacity = mana >= Hm.minimo ? '1' : '0.5';
      } else if (mb) mb.remove();
    }
    // Bipper (Seba 23-11): a pie, las habilidades 1 y 2 quedan bloqueadas y la ulti muestra los golpes que faltan para recuperar el robot (9)
    if (meta.build.heroe === 'bipper') {
      const mago = !!((me[73] || 0) & 1);
      if (i < 2) btn.classList.toggle('bloq', mago);
      if (mago && i === 2 && !((me[69] || 0) & 4)) {
        const n = ((me[73] || 0) >> 9) & 31, Hn = HABILIDADES.robotBipper.golpesVolver;
        btn.classList.remove('recast', 'lista'); cd.style.setProperty('--p', Math.round((1 - n / Hn) * 100) + '%'); if (cdn) cdn.textContent = n + '/' + Hn;
        continue;
      }
    }
    // Seba (22-11): se puede volver a apretar (halcón de Zinro, trampas, Smok hundido, etc.): sin recarga a la vista y con brillo ↻
    const recast = !!((me[69] || 0) & (1 << i));
    btn.classList.toggle('recast', recast);
    if (recast) {
      cd.style.setProperty('--p', '0%');
      if (cdn) cdn.textContent = k === 'trampasZinro' ? '×' + (((me[68] || 0) >> 5) & 3) : '↻';
      if (H.ulti) btn.classList.remove('lista');
      continue;
    }
    if (H.ulti) {
      // La ulti se llena desde abajo a medida que haces daño
      // y además tiene recarga propia: mientras corre, se muestran los segundos
      const falta = 1 - Math.min(1, me[14]);
      cd.style.setProperty('--p', Math.round(Math.max(falta, restante > 0 ? 1 : 0) * 16) / 16 * 100 + '%');
      btn.classList.toggle('lista', me[14] >= 1 && !(restante > 0));
      if (cdn) cdn.textContent = restante > 0 ? Math.ceil(restante) + ' s' : me[14] >= 1 ? '' : Math.floor(me[14] * 100) + '%';
      continue;
    }
    // Ora: con la marca de la ola puesta, el botón queda listo para el 2.º arrastre (hacia dónde corre)
    const ola2 = k === 'olaOra' && !!me[51];   // Ora: marca de la ola (snapshot 51)
    btn.classList.toggle('lista', ola2);
    if (ola2) { cd.style.setProperty('--p', '0%'); if (cdn) cdn.textContent = '➜'; continue; }
    if (restante > 0) {
      cd.style.setProperty('--p', Math.round(restante / H.cd * 8) / 8 * 100 + '%');
      if (cdn) cdn.textContent = Math.ceil(restante);
    } else {
      cd.style.setProperty('--p', '0%');
      if (cdn) cdn.textContent = (me[6] & 64) ? '...' : '';
    }
  }
}

// ------------------------------------------------------------ bucle de dibujo
let lastFrame = performance.now();
function frame(now) {
  requestAnimationFrame(frame);   // primero: si un dibujo falla, se pierde ese cuadro y no la partida entera (Seba 22-12)
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const latest = S.buf.latest();
  renderer.myId = S.myId;
  const view = S.buf.sample(now - (isAuth() ? 40 : RELOJ.retraso(dt * 1000)), (ev) => { if (ev.k === 'anuncio') { /* Seba (07-12): sin mensajes al centro durante la partida (rachas, etc.); se mejorará más adelante */ sonido.anuncio(ev.s, ev.chico ? 'racha' : ''); } else if (ev.k === 'killTakichi' && ev.id === S.myId && !S.tutorial) { S.killsEfecto = (S.killsEfecto || 0) + 1; CUENTA.contadores[ev.ef] = Math.max(CUENTA.contadores[ev.ef] || 0, ev.n); guardarCuenta(); renderer.addEvent(ev); } else if (ev.k === 'feedKill') { avisoKill(ev); sonido.anuncio(ev.s, 'kill'); } else { renderer.addEvent(ev); sonido.evento(ev); } }, !isAuth() && RELOJ.conTs);   // V18.4: el invitado extrapola si falta la siguiente foto (solo con anfitrión que manda ts)
  sonido.lx = renderer.cam.x; sonido.ly = renderer.cam.y;
  { const mm = S.metaById && S.metaById.get(S.myId); sonido.nombre = mm ? mm.name : ''; }
  if (view && latest && (latest.ph === 'combat' || latest.ph === 'countdown')) sonido.vista(view, S.myId);
  let pred = null;
  S.predPos = null;
  if (latest && (latest.ph === 'combat' || latest.ph === 'countdown')) {
    if (isAuth() && S.game) {
      const p = S.game.players.get(S.myId);
      if (p && p.alive) pred = posPropiaInterp(p);
    } else if (S.client) {
      pred = predictClient(dt, latest);
      S.predPos = pred;
      if (latest.ph === 'combat') enviarInput(now);
    }
  }
  const enCombate = latest && (latest.ph === 'combat' || latest.ph === 'countdown' || latest.ph === 'results');
  renderer.guia = guiaActual();
  espectar(view, latest);
  renderer.draw(S.mode && enCombate ? view : null, { metaById: S.metaById, myId: S.myId, pred }, dt);
  updateHud(latest, now);
  if (latest && S.phase === 'mejoras' && latest.ph === 'mejoras') {
    const t = Math.ceil(latest.tm);
    const el = $('sh-timer');
    if (el.textContent !== String(t)) { el.textContent = t; el.classList.toggle('low', t <= 5); }
  }
  if (latest && S.phase === 'draft' && latest.ph === 'draft') $('dr-timer').textContent = Math.max(0, Math.ceil(latest.tm));
  if (latest && S.phase === 'results' && latest.ph === 'results') $('rs-next').textContent = (S.meta && S.meta.modo === 'equipos' ? `Resumen final en ${Math.ceil(latest.tm)}…` : `Siguiente fase en ${Math.ceil(latest.tm)}…`);
}
requestAnimationFrame(frame);

// ------------------------------------------------------------ eventos
$('b-practice').onclick = startPractice;
$('fi-cerrar').onclick = cerrarFicha;
$('ficha').addEventListener('click', (e) => { if (e.target.id === 'ficha') cerrarFicha(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && fichaAbierta) cerrarFicha(); });
$('fi-elegir').onclick = () => { if (fichaAbierta && HEROES[fichaAbierta]) { act({ t: $('fi-elegir').dataset.ban ? 'ban' : 'pick', key: fichaAbierta, skin: skinElegida(fichaAbierta) }); cerrarFicha(); } };
// Seba (29-10): draft libre o con baneos (contra bots se recuerda; en la sala lo elige el anfitrión)
S.draftModo = DRAFT_BANEOS_ON && lsGet('lola-draft') === 'ban' ? 'ban' : 'libre';
// Seba (12-12): se quitó la tabla de matchups; el botón ahora agrupa los héroes por casa o por categoría
S.ordenHeroes = lsGet('lola-orden') === 'cat' ? 'cat' : 'casa';
function gruposHeroes() {
  const ks = Object.keys(HEROES);
  if (S.ordenHeroes === 'cat') {
    const g = ROLES_CAT.map(c => ({ k: c, cls: 'cat-' + c, nombre: NOM_CATEGORIA[c], icono: iconoRol(c), hs: ks.filter(h => CATEGORIAS[h] === c) }));
    const otros = ks.filter(h => !CATEGORIAS[h]);
    if (otros.length) g.push({ k: 'otros', cls: 'cat-otros', nombre: 'Otros', icono: null, hs: otros });
    return g.filter(x => x.hs.length);
  }
  return Object.entries(CASAS).map(([ck, c]) => ({ k: ck, cls: ck, nombre: c.nombre, icono: imgIcono(c.glifo, c.fondo, 2), hs: ks.filter(h => HEROES[h].casa === ck) }));
}
function grupoDe(k) { return S.ordenHeroes === 'cat' ? (CATEGORIAS[k] || 'otros') : HEROES[k].casa; }
function textoOrden() { return S.ordenHeroes === 'cat' ? 'Ordenar por casa' : 'Ordenar por categoría'; }
function cambiarOrden() {
  S.ordenHeroes = S.ordenHeroes === 'cat' ? 'casa' : 'cat'; lsSet('lola-orden', S.ordenHeroes);
  for (const id of ['b-orden', 'b-col-orden']) { const b = $(id); if (b) b.textContent = textoOrden(); }
  if (S.phase === 'draft' && S.meta) renderDraft();
  if (!$('scr-coleccion').classList.contains('hidden')) repintarColeccion();
}
S.compBots = COMPETITIVO_ON && lsGet('lola-comp') === 'comp' ? 'comp' : 'casual';   // Seba (12-12)
const pintarDraftModo = () => { const b = $('b-draftmodo'); b.textContent = S.draftModo === 'ban' ? 'Draft: con baneos' : 'Draft: libre'; b.classList.toggle('gold', S.draftModo === 'ban'); b.setAttribute('aria-pressed', S.draftModo === 'ban'); };
pintarDraftModo();
// Seba (13-11): mapa de la arena para 1v1 / 2v2 / 3v3
S.mapaArena = ['volcan', 'cumbre', 'santuario', 'fortaleza', 'mina'].includes(lsGet('lola-mapa')) ? lsGet('lola-mapa') : 'claro';
const pintarMapa = () => { const b = $('b-mapa'); b.textContent = 'Mapa: ' + NOMBRE_MAPA[S.mapaArena]; b.classList.toggle('gold', S.mapaArena !== 'claro'); };
pintarMapa();
$('b-mapa').onclick = () => { S.mapaArena = { claro: 'volcan', volcan: 'cumbre', cumbre: 'santuario', santuario: 'fortaleza', fortaleza: 'mina', mina: 'claro' }[S.mapaArena] || 'claro'; lsSet('lola-mapa', S.mapaArena); pintarMapa(); };

$('b-draftmodo').disabled = !DRAFT_BANEOS_ON;   // Seba (12-12)
$('b-draftmodo').onclick = () => { if (!DRAFT_BANEOS_ON) return; S.draftModo = S.draftModo === 'ban' ? 'libre' : 'ban'; lsSet('lola-draft', S.draftModo); pintarDraftModo(); };
// Seba (13-11, V7.2): menú inicial con puertas (online, bots, entrenamiento, aventura) y paneles con opciones
{
  S.modoBots = ['1v1', '2v2', '3v3', '5v5', 'ffa'].includes(lsGet('lola-modo')) ? lsGet('lola-modo') : '2v2';
  const abrir = (cual) => {
    $('puertas').classList.toggle('hidden', !!cual);
    for (const k of ['online', 'bots']) $('sp-' + k).classList.toggle('hidden', k !== cual);
    if (cual === 'bots') pintarBots();
  };
  document.querySelectorAll('#puertas [data-p]').forEach(b => { b.onclick = () => abrir(b.dataset.p); });
  document.querySelectorAll('.sp-volver').forEach(b => { b.onclick = () => abrir(null); });
  $('b-entreno-h').onclick = () => $('b-entreno').click();
  const pintarBots = () => {   // Seba (05-12): selector por pasos (modo de juego → mapa → equipos → draft)
    const st = normalizarSel({ modo: S.modoBots, mapa: S.modoBots === 'ffa' ? 'claro' : S.mapaArena, draft: S.draftModo, comp: S.compBots }, (S.mapaArena === 'cumbre' || S.mapaArena === 'santuario') && S.modoBots !== 'ffa' ? 'bandera' : esAsedio(S.mapaArena) && S.modoBots !== 'ffa' ? 'asedio' : 'duelo');
    pintarSelector($('sel-bots'), st, true, false, (n) => {
      S.modoBots = n.modo; S.mapaArena = n.mapa; S.draftModo = n.draft; S.compBots = n.comp || 'casual';
      lsSet('lola-modo', n.modo); lsSet('lola-mapa', n.mapa); lsSet('lola-draft', n.draft); lsSet('lola-comp', S.compBots);
      pintarMapa(); pintarDraftModo(); pintarBots();
    });
  };
  const ir = () => { const m = S.modoBots; $(m === 'ffa' ? 'b-practice' : 'b-' + m).click(); };
  $('b-bots-ir').onclick = ir;
}

$('b-orden').onclick = cambiarOrden; $('b-orden').textContent = textoOrden();
$('dr-roster').addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (b) { S.verDraft = b.dataset.h; if (selVentana()) $('dr-modal').classList.remove('hidden'); renderDraft(); } });
$('drm-x').onclick = cerrarDrModal;
$('dr-modal').addEventListener('click', (e) => { if (e.target === $('dr-modal')) cerrarDrModal(); });
$('drm-lock').onclick = () => { const k = S.verDraft; if (k && HEROES[k]) { act({ t: $('drm-lock').dataset.ban ? 'ban' : 'pick', key: k, skin: skinElegida(k) }); cerrarDrModal(); } };
$('dr-lock').onclick = () => { const k = S.verDraft; if (k && HEROES[k]) act({ t: $('dr-lock').dataset.ban ? 'ban' : 'pick', key: k, skin: skinElegida(k) }); };
$('b-1v1').onclick = () => startEquipos(1);
$('b-2v2').onclick = () => startEquipos(2);
$('b-3v3').onclick = () => startEquipos(3);
$('b-5v5').onclick = () => startEquipos(5);
$('b-entreno').onclick = () => startEntreno();
// Shift + 1, 2, 3: aprender o subir habilidades en combate (PvE)
window.addEventListener('keydown', (e) => {
  if (!e.shiftKey || !S.mode || e.target.tagName === 'INPUT') return;
  const i = ['Digit1', 'Digit2', 'Digit3'].indexOf(e.code);
  if (i >= 0) { e.preventDefault(); act({ t: 'subir', slot: i }); }
});
$('b-ready').onclick = () => { const me = S.metaById.get(S.myId); act({ t: 'ready', v: !(me && me.ready) }); };
$('b-rematch').onclick = () => {
  if (S.meta && S.meta.modo === 'pve') { leave(); return; }
  if (S.mode === 'host') { S.game.resetToLobby(); asignarEquipos(); return; }   // online: volver a la sala
  if (S.mode === 'local' && S.game) { S.game.resetToLobby(); S.game.start(); }
};
$('b-pausa').addEventListener('pointerdown', (e) => e.stopPropagation());
$('b-pausa').onclick = () => pausar(true);
$('b-seguir').onclick = () => pausar(false);
$('b-reiniciar').onclick = reiniciarPartida;
// Seba (30-10): desde la pausa se puede volver al menú inicial
$('b-inicio').onclick = () => { if (S.game) S.game.pausa = false; $('scr-pausa').classList.add('hidden'); $('b-pausa').classList.add('hidden'); if (S.tutorial) { salirTutorial(); return; } leave(); setTimeout(guiaMenu, 250); };   // Seba r5: si el tutorial ya está hecho, la guía a la Colección sale al volver
// Seba (30-10): Colección — botones chicos con el retrato de cada héroe, agrupados por casa; al tocar se abre su ficha
// Seba (09-12): Colección en una sola pantalla con 3 casas; al tocar una se abre esa casa
let colCasa = null;
function renderColeccion() {   // Seba (12-12): las puertas y la lista se agrupan por casa o por categoría
  const G = gruposHeroes(), grupo = (k) => G.find(g => g.k === k);
  const boton = (k) => `<button class="col-h${heroeLibre(k) ? '' : ' bloqueado'}" data-h="${k}" aria-label="Ficha de ${esc(HEROES[k].nombre)}"><img alt="" src="${retratoHeroe(k, HEROES[k].casa === 'aliados' ? 1 : 0, 3)}"><span>${esc(HEROES[k].nombre)}</span></button>`;
  if (colCasa && !grupo(colCasa)) colCasa = null;
  if (!colCasa) {
    $('col-grid').innerHTML = '<div class="col-casas">' + G.map(g => { const hs = g.hs;
      return `<button class="col-casa col-portal ${g.cls}" data-casa="${g.k}"><span class="col-t">${esc(g.nombre)}</span><span class="col-mini">${hs.map(k => `<img alt="" class="${heroeLibre(k) ? '' : 'bloq'}" src="${retratoHeroe(k, HEROES[k].casa === 'aliados' ? 1 : 0, 2)}">`).join('')}</span><span class="col-n">${hs.filter(heroeLibre).length}/${hs.length}</span></button>`;
    }).join('') + '</div>';
  } else {
    const g = grupo(colCasa);
    $('col-grid').innerHTML = `<div class="col-casa ${g.cls}"><div class="col-cab"><button class="btn small col-volver" data-volver="1">${S.ordenHeroes === 'cat' ? '‹ Categorías' : '‹ Casas'}</button><div class="col-t">${esc(g.nombre)}</div></div><div class="col-fila">` + g.hs.map(k => boton(k)).join('') + '</div></div>';
  }
}
function repintarColeccion() { colCasa = null; renderColeccion(); }
function abrirColeccion() {
  colDesdePerfil = false;
  colCasa = null; renderColeccion();
  colTab('heroes');
  showScreen('scr-coleccion');
  if ($('guia-ov')) cerrarGuia();   // Seba (08-12): fin de la guía del menú
}
$('b-coleccion').onclick = abrirColeccion;
// Seba (08-12): Colección con dos pestañas — Héroes y Logros
function colTab(t) {
  document.querySelectorAll('.col-tab').forEach(b => { b.classList.toggle('sel', b.dataset.tab === t); b.setAttribute('aria-selected', b.dataset.tab === t); });
  $('col-grid').classList.toggle('hidden', t !== 'heroes'); $('col-acc-heroes').classList.toggle('hidden', t !== 'heroes'); $('col-logros').classList.toggle('hidden', t !== 'logros');
  if (t === 'logros') renderLogros();
}
document.querySelectorAll('.col-tab').forEach(b => { b.onclick = () => colTab(b.dataset.tab); });
// ---- V18.2: partidas reportadas por el anfitrión (solo con cuenta de servidor) ----
function partidaContable() { return !S.tutorial && !(S.game && S.game.modo === 'entreno') && S.meta?.modo !== 'entreno'; }
const TOKEN_RE = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
function nuevoUuid() {
  try { if (crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) { /* sin crypto.randomUUID */ }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
}
const esperar = (ms) => new Promise(res => setTimeout(res, ms));
const reintentable = (e) => !!e && (e.codigo === 'servidor_no_disponible' || e.codigo === 'desconocido');
const fueraDeCombate = () => S.phase !== 'combat';   // J1: ninguna llamada al servidor durante el combate
async function sinCombate() { for (let i = 0; i < 600 && !fueraDeCombate(); i++) await esperar(1000); }   // si ya empezó otra partida, lo pendiente espera a que termine
function iniciarPartidaSrv() {   // anfitrión, al empezar la cuenta regresiva
  const g = S.game, m = S.meta;
  if (!g || !m) return;
  S.efInicio = {}; S.humanosInicio = new Set();
  for (const p of m.players) { S.efInicio[p.id] = (p.build && p.build.efN) || 0; if (!p.bot && !p.muneco) S.humanosInicio.add(p.id); }
  const total = m.players.length, bots = m.players.filter(p => p.bot || p.muneco).length;
  S.partidaEsperada = true;
  const datos = { modo: m.modo, mapa: m.mapa, total, bots, bans: (m.bans || []).map(b => b.heroe), clave: nuevoUuid() };   // la clave hace seguro reintentar (no da muy_seguido)
  (async () => {
    for (let i = 0; i < 3; i++) {
      if (i) await esperar(i === 1 ? 1000 : 2000);
      if (S.game !== g || g.phase !== 'countdown') return;   // los reintentos solo ocurren en la cuenta regresiva, nunca en combate
      try {
        const id = await window.LolaProgreso.crearPartida(datos);
        if (S.game === g && (g.phase === 'countdown' || g.phase === 'combat')) { g.partidaSrv = id; g.metaDirty = true; S.partidaEsperada = false; }
        return;
      } catch (e) {
        console.warn('LOLA: no se creó la partida en el servidor', e);
        if (!reintentable(e)) { errorSrv(e); return; }
      }
    }
  })();
}
// Une al jugador a la partida (también el anfitrión). Se reintenta un par de veces, pero nunca en combate.
function unirmePartidaSrv(id) {
  S.partidasVistas = S.partidasVistas || new Set();
  if (S.partidasVistas.has(id) || !srvListo()) return null;
  S.partidasVistas.add(id);
  S.unirSrv = unirConReintentos(id);
  return S.unirSrv;
}
async function unirConReintentos(id) {
  // Token nuevo por partida. Anfitrión (o partida local): lo usa en su propio reporte. Invitado: solo si el anfitrión
  // dijo `tok` en el welcome; se lo manda por PeerJS (mensaje opcional {t:'tok'}) antes de llamar al servidor.
  let tok = null;
  if (S.mode !== 'client' || S.tokOk) {
    if (!S.tokPartida || S.tokPartida.id !== id) S.tokPartida = { id, tok: nuevoUuid() };
    tok = S.miToken = S.tokPartida.tok;
    if (S.mode === 'client' && S.client) S.client.send({ t: 'tok', p: id, tok });
  } else S.miToken = null;
  for (let i = 0; i < 3; i++) {
    if (i) await esperar(i === 1 ? 700 : 1500);
    if (!fueraDeCombate()) { S.partidaPend = id; if (S.partidasVistas) S.partidasVistas.delete(id); return null; }   // la unión espera a los resultados
    try { await window.LolaProgreso.unirmePartida(id, S.myId, tok); return id; }
    catch (e) {
      console.warn('LOLA: no se confirmó la partida', e);
      if (!reintentable(e)) { if (e.codigo !== 'partida_invalida') errorSrv(e); return null; }
    }
  }
  return null;
}
function tokenDe(peer) {   // token que mandó ese invitado para ESTA partida (si no coincide la partida, se ignora)
  const t = (S.tokPeers || {})[peer];
  return t && S.game && t.p === S.game.partidaSrv ? t.tok : undefined;
}
function datosReporte() {   // lo que ve el anfitrión de cada jugador que empezó como humano
  const m = S.meta, r = m && m.results;
  if (!m) return null;
  const hum = S.humanosInicio || new Set();
  const jugadores = m.players.filter(p => hum.has(p.id) && p.build && p.build.heroe).map(p => {
    const yo = r && r.list ? r.list.find(x => x.id === p.id) : null;
    return {
      peer: p.id, token: p.id === S.myId ? S.miToken : tokenDe(p.id), heroe: p.build.heroe, equipo: m.equipos ? m.equipos[p.id] : null,
      gano: m.equipos ? m.equipoGanador === m.equipos[p.id] : !!(yo && yo.place === 1),
      dano: yo ? yo.dmg || 0 : 0, cura: yo ? yo.cura || 0 : 0, kills: yo ? yo.kills || 0 : 0, muertes: yo ? yo.muertes || 0 : 0,
      killsEfecto: Math.max(0, ((p.build && p.build.efN) || 0) - ((S.efInicio || {})[p.id] || 0)),
    };
  });
  return { ganador: m.equipos ? m.equipoGanador : null, porObjetivos: !!(r && r.porObjetivos), jugadores };
}
const AVISO_SIN_CONTAR = 'Esta partida no se contará';
async function reportarConReintentos(id, datos) {   // anfitrión: 3 intentos con espera; el servidor acepta repetir el mismo reporte
  let previo = null;
  for (let i = 0; i < 3; i++) {
    if (i) await esperar(i === 1 ? 1500 : 4000);
    await sinCombate();
    try { await window.LolaProgreso.reportarPartida(id, datos); return true; }
    catch (e) {
      console.warn('LOLA: no se reportó la partida', e);
      // servidor sin la versión idempotente: si el intento anterior pudo llegar, "ya reportada" cuenta como éxito
      if (i > 0 && e.codigo === 'partida_invalida' && previo === 'servidor_no_disponible') return true;
      previo = e.codigo;
      if (!reintentable(e)) { errorSrv(e); return false; }
    }
  }
  return false;
}
async function terminarPartidaSrv(unir, pend, r, datos) {
  if (!srvListo()) { avisoCuenta(AVISO_SIN_CONTAR); return; }
  let id = unir ? await unir : null;
  if (!id && pend) { await sinCombate(); id = await unirConReintentos(pend); }   // unión diferida: el id llegó en combate
  if (!id) { if (S.partidaEsperada || S.sinContar || pend) avisoCuenta(AVISO_SIN_CONTAR); return; }
  if (datos) {
    // el anfitrión espera ~3 s a que los invitados se unan (los que recibieron el id en combate lo hacen ahora); no bloquea la interfaz
    if (datos.jugadores.length > 1) await esperar(3000);
    if (!(await reportarConReintentos(id, datos))) { avisoCuenta(AVISO_SIN_CONTAR); return; }
  }
  if (!r) return;
  for (let i = 0; i < 5; i++) {   // si el anfitrión aún no reporta, reintenta unos segundos (si no, se cobra al volver a entrar)
    let x;
    await sinCombate();
    try { x = await window.LolaProgreso.cerrarPartida(id, r.gano); }
    catch (e) {
      console.warn('LOLA: no se cerró la partida', e);
      if (!reintentable(e)) { if (e.codigo === 'no_estas') avisoCuenta(AVISO_SIN_CONTAR); else errorSrv(e); return; }
      await esperar(2500 + i * 1500);
      continue;
    }
    if (x.estado !== 'pendiente') {
      aplicarProgreso(x.progreso);
      for (const lid of x.logros_nuevos || []) { const l = LOGROS.find(q => q.id === lid); if (l) avisoCuenta(`Logro: ${l.nombre} · +${l.oro} oro`); }
      return;
    }
    await esperar(2500 + i * 1500);
  }
  await sinCombate();
  await reconciliarProgreso();   // no se pudo cerrar: una lectura del progreso cobra lo pendiente en el servidor
}
function resultadoPartida() {   // héroe, si ganó, daño y curación de esta partida (para el servidor)
  const me = S.meta && S.meta.players.find(p => p.id === S.myId), r = S.meta && S.meta.results, k = me && me.build.heroe;
  if (!k) return null;
  const yo = r && r.list ? r.list.find(x => x.id === S.myId) : null;
  const gano = S.meta.equipos ? S.meta.equipoGanador === S.meta.equipos[S.myId] : !!(yo && yo.place === 1);
  return { heroe: k, gano, dano: yo ? yo.dmg || 0 : 0, cura: yo ? yo.cura || 0 : 0 };
}
function statsPartida() {   // suma la partida al héroe que jugaste (partidas, ganadas, daño y curación)
  const me = S.meta && S.meta.players.find(p => p.id === S.myId), r = S.meta && S.meta.results, k = me && me.build.heroe;
  if (!k) return;
  const yo = r && r.list ? r.list.find(x => x.id === S.myId) : null;
  const gano = S.meta.equipos ? S.meta.equipoGanador === S.meta.equipos[S.myId] : !!(yo && yo.place === 1);
  const st = (CUENTA.stats = CUENTA.stats || {})[k] = CUENTA.stats[k] || { p: 0, g: 0, dano: 0, cura: 0 };
  st.p++; if (gano) st.g++; st.dano += yo ? yo.dmg || 0 : 0; st.cura += yo ? yo.cura || 0 : 0;
  guardarCuenta();
}
function progresoLogro(l) { return Math.min(l.meta, l.de === 'partidas' ? CUENTA.partidas : 0); }
function revisarLogros() {   // da el premio de cada logro completo (una sola vez)
  for (const l of LOGROS) if (!CUENTA.logros[l.id] && progresoLogro(l) >= l.meta) { CUENTA.logros[l.id] = 1; CUENTA.oro += l.oro; avisoCuenta(`Logro: ${l.nombre} · +${l.oro} oro`); }
  guardarCuenta();
}
function renderLogros() {
  $('col-logros').innerHTML = LOGROS.map(l => { const n = progresoLogro(l), ok = !!CUENTA.logros[l.id];
    return `<div class="lg${ok ? ' ok' : ''}"><div class="lg-t"><b>${esc(l.nombre)}</b><span class="lg-p">${ok ? '✓' : `${n}/${l.meta}`}</span></div><div class="lg-bar"><i style="width:${Math.round(n / l.meta * 100)}%"></i></div><div class="lg-oro">${l.oro} oro</div></div>`; }).join('') +
    '<button class="btn small reiniciar-cuenta" id="b-reiniciar-cuenta">Reiniciar progreso</button>';   // solo en el demo: vuelve a empezar como la primera vez
  $('b-reiniciar-cuenta').onclick = () => { try { localStorage.removeItem('lola-cuenta-3'); } catch (e) {} location.reload(); };
  if (CON_SERVIDOR) $('b-reiniciar-cuenta').remove();   // con cuenta, el progreso es del servidor
}
function avisoCuenta(txt) {   // aviso corto arriba (oro, logros, desbloqueos)
  let a = $('aviso-cuenta'); if (!a) { a = document.createElement('div'); a.id = 'aviso-cuenta'; a.className = 'aviso-cuenta'; document.body.appendChild(a); }
  a.textContent = txt; a.classList.remove('hidden'); clearTimeout(a._t); a._t = setTimeout(() => a.classList.add('hidden'), 2600);
}
// Seba (09-12): Perfil de la cuenta — nombre, héroes más jugados con su estadística, y su colección (héroes que tienes y logros)
let pfTabSel = 'resumen';
function abrirPerfil() { pfTab('resumen'); showScreen('scr-perfil'); }
function pfTab(t) {
  pfTabSel = t;
  document.querySelectorAll('.pf-tab').forEach(b => { b.classList.toggle('sel', b.dataset.tab === t); b.setAttribute('aria-selected', b.dataset.tab === t); });
  const nombre = nombreJugador() !== 'Jugador' ? nombreJugador() : (($('in-name') && $('in-name').value.trim()) || lsGet('lola-nombre') || 'Jugador');
  const st = CUENTA.stats || {}, ks = Object.keys(st).filter(k => HEROES[k] && st[k].p > 0).sort((a, b) => st[b].p - st[a].p || st[b].g - st[a].g);
  const tot = ks.reduce((t, k) => ({ p: t.p + st[k].p, g: t.g + st[k].g, dano: t.dano + st[k].dano, cura: t.cura + st[k].cura }), { p: 0, g: 0, dano: 0, cura: 0 });
  const pct = (g, p) => p ? Math.round(g / p * 100) + '%' : '—';
  const libres = Object.keys(HEROES).filter(k => HEROES[k].casa !== 'prueba' && heroeLibre(k));
  const cab = `<div class="pf-cab"><img alt="" src="${retratoHeroe(ks[0] || HEROE_TUTORIAL, 0, 3)}"><div class="pf-id"><h2>${esc(nombre)}</h2><div class="pf-sub"><span><i class="moneda"></i>${CUENTA.oro}</span><span>${libres.length} héroes</span><span>${Object.keys(CUENTA.logros).length}/${LOGROS.length} logros</span></div></div></div>`;
  let html = cab;
  if (t === 'resumen') {
    html += `<div class="pf-tot">${[['Partidas', tot.p], ['Ganadas', tot.g], ['Victorias', pct(tot.g, tot.p)], ['Daño', numCorto(tot.dano)], ['Curación', numCorto(tot.cura)]].map(([n, v]) => `<div><b>${typeof v === 'number' ? numCorto(v) : v}</b><span>${n}</span></div>`).join('')}</div>`;
    html += '<h3 class="pf-h">Héroes más jugados</h3>';
    if (!ks.length) html += '<p class="pf-vacio">Aún no juegas partidas entre jugadores humanos.</p>';
    else {
      html += `<div class="pf-top">${ks.slice(0, 3).map((k, i) => `<button class="pf-card" data-h="${k}"><span class="pf-pos">${i + 1}</span><img alt="" src="${retratoHeroe(k, 0, 3)}"><b>${esc(HEROES[k].nombre)}</b><span>${st[k].p} partidas · ${pct(st[k].g, st[k].p)}</span></button>`).join('')}</div>`;
      html += `<div class="pf-tabla-w"><table class="pf-tabla"><thead><tr><th>Héroe</th><th>Partidas</th><th>Ganadas</th><th>%</th><th>Daño</th><th>Curación</th></tr></thead><tbody>${ks.map(k => `<tr data-h="${k}"><td><img alt="" src="${retratoHeroe(k, 0, 1)}">${esc(HEROES[k].nombre)}</td><td>${st[k].p}</td><td>${st[k].g}</td><td>${pct(st[k].g, st[k].p)}</td><td>${numCorto(st[k].dano)}</td><td>${numCorto(st[k].cura)}</td></tr>`).join('')}</tbody></table></div>`;
    }
    html += '<p class="pf-nota">Solo cuentan las partidas que empiezan entre jugadores humanos.</p>';
  } else {
    html += `<h3 class="pf-h">Héroes que tienes · ${libres.length}</h3><div class="pf-heroes">${libres.sort((a, b) => HEROES[a].nombre.localeCompare(HEROES[b].nombre, 'es')).map(k => `<button class="pf-h1" data-h="${k}" title="${esc(HEROES[k].nombre)}"><img alt="" src="${retratoHeroe(k, 0, 2)}"><span>${esc(HEROES[k].nombre)}</span></button>`).join('')}</div>`;
    html += `<h3 class="pf-h">Logros</h3><div class="pf-logros">${LOGROS.map(l => { const n = progresoLogro(l), ok = !!CUENTA.logros[l.id];
      return `<div class="lg${ok ? ' ok' : ''}"><div class="lg-t"><b>${esc(l.nombre)}</b><span class="lg-p">${ok ? '✓' : `${n}/${l.meta}`}</span></div><div class="lg-bar"><i style="width:${Math.round(n / l.meta * 100)}%"></i></div><div class="lg-oro">${l.oro} oro</div></div>`; }).join('')}</div>`;
  }
  $('pf-main').innerHTML = html;
}
$('pf-main').addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (b) abrirFicha(b.dataset.h); });
let colDesdePerfil = false;   // Seba (09-12): Colección del Perfil = la misma pantalla de Colección (casas lado a lado y logros); Volver regresa al Perfil
document.querySelectorAll('.pf-tab').forEach(b => { b.onclick = () => { if (b.dataset.tab === 'coleccion') { abrirColeccion(); colDesdePerfil = true; } else pfTab(b.dataset.tab); }; });
$('b-perfil-juego').onclick = abrirPerfil;
$('b-perfil-volver').onclick = () => showScreen('scr-home');
// Seba (09-12, rama cuentas-servidor): con la cuenta de Supabase (lola_123), el progreso vive en el servidor.
// window.LolaProgreso lo expone src/cuenta (RPC que validan todo); sin él (demo) todo sigue en el dispositivo.
const CON_SERVIDOR = !!document.getElementById('scr-cuenta');
// V18.4: estado explícito del progreso del servidor: 'cargando' | 'listo' | 'error'.
// Con cuenta de servidor NUNCA se cae a las ramas locales: mientras no esté 'listo' la tienda, los códigos
// y los reportes de partida se bloquean, y la capa de cuenta (src/cuenta) muestra "Cargando…" o el reintento.
const SRV = { estado: 'cargando', legado: null, turno: 0, cargando: false };
try { SRV.legado = localStorage.getItem('lola-cuenta-3-importada') ? null : JSON.parse(localStorage.getItem('lola-cuenta-3') || 'null'); } catch (e) {}
const TXT_ERR_SRV = { sin_oro: 'No te alcanza el oro', ya_lo_tienes: 'Ya lo tienes', item_invalido: 'Ese ítem no está a la venta', no_lo_tienes: 'No lo tienes',
  codigo_invalido: 'Código inválido', codigo_ya_canjeado: 'Ya usaste ese código', codigo_vencido: 'Ese código venció', codigo_agotado: 'Ese código se agotó', servidor_no_disponible: 'Sin conexión con el servidor', sin_sesion: 'Tu sesión venció: vuelve a entrar',
  muy_seguido: 'Vas muy rápido: espera unos segundos', demasiados_intentos: 'Demasiados intentos: espera un momento', perfil_inexistente: 'No encontramos tu cuenta: vuelve a entrar',
  datos_invalidos: 'Datos no válidos: intenta de nuevo', estado_invalido: 'Opción no válida', no_estas: 'No estabas en esa partida', partida_invalida: 'Esta partida no se contará',
  no_anfitrion: 'Solo el anfitrión reporta la partida', muy_corta: 'La partida fue muy corta para contarse', peer_ocupado: 'Ese lugar de la sala ya lo ocupa otra cuenta',
  sin_permiso: 'No tienes permiso para eso', skin_bloqueada: 'Esa skin está bloqueada', skin_inexistente: 'Esa skin no existe', ya_importado: 'Tu progreso del dispositivo ya estaba en la cuenta',
  preferencia_invalida: 'Preferencia no válida', rol_invalido: 'Rol no válido', cargando: 'Cargando tu cuenta…' };
const errSrv = (e) => TXT_ERR_SRV[e && e.codigo] || 'No se pudo guardar. Intenta de nuevo.';
// Muestra el error y, si la sesión venció, lleva al jugador al login.
function errorSrv(e) {
  const c = e && e.codigo;
  avisoCuenta(errSrv(e));
  if (c === 'sin_sesion' || c === 'perfil_inexistente') {
    SRV.turno++; SRV.estado = 'cargando'; SRV.cargando = false;
    if (window.LolaCuenta && window.LolaCuenta.volverALogin) window.LolaCuenta.volverALogin(c);
  }
}
function aplicarProgreso(pr) {
  if (!pr) return;
  for (const k of ['oro', 'tutorial', 'guia', 'partidas', 'heroes', 'skins', 'efectos', 'equipados', 'contadores', 'logros', 'stats', 'precios']) if (pr[k] !== undefined) CUENTA[k] = pr[k];
  for (const sk of CUENTA.skins) skinsLibres.add(sk);
  refrescarCuentaUI();
}
function refrescarCuentaUI() {
  const vis = (id) => $(id) && !$(id).classList.contains('hidden');
  if (vis('scr-tienda')) tiTab(tiTabSel);
  if (vis('scr-perfil')) pfTab(pfTabSel);
  if (vis('scr-coleccion')) { renderColeccion(); if (!$('col-logros').classList.contains('hidden')) renderLogros(); }
  if (typeof botonTutorial === 'function') botonTutorial();
}
// Escrituras en serie: una cola evita que dos RPC viajen a la vez y se pisen las respuestas.
// Si una no tuvo respuesta (timeout o red caída) pudo haberse aplicado igual: se vuelve a leer el progreso real.
let colaSrv = Promise.resolve();
async function reconciliarProgreso() { await sinCombate(); try { aplicarProgreso(await window.LolaProgreso.miProgreso()); } catch (e) { console.warn('LOLA: no se pudo reconciliar el progreso', e); } }
function srv(fn, ...args) {   // llama a una RPC y aplica el progreso que devuelve; lanza el error con su código
  const tarea = colaSrv.then(async () => {
    try {
      const r = await window.LolaProgreso[fn](...args);
      aplicarProgreso(r && r.progreso ? r.progreso : r);
      return r;
    } catch (e) {
      if (e && e.codigo === 'servidor_no_disponible') await reconciliarProgreso();
      throw e;
    }
  });
  colaSrv = tarea.catch(() => {});
  return tarea;
}
const usaServidor = () => CON_SERVIDOR && !!window.LolaProgreso;   // modo cuenta de servidor (nunca cae a lo local)
const srvListo = () => usaServidor() && SRV.estado === 'listo';
const ESPERAS_PROGRESO = [1000, 3000, 8000];   // reintentos al cargar el progreso
function estadoCapaCuenta(estado, codigo) { if (window.LolaCuenta && window.LolaCuenta.progreso) window.LolaCuenta.progreso(estado, codigo); }
async function cargarProgresoServidor(yo) {
  if (!window.LolaProgreso) return;
  SRV.estado = 'cargando'; estadoCapaCuenta('cargando');
  for (let i = 0; ; i++) {
    try {
      let pr = await window.LolaProgreso.miProgreso();
      const L = SRV.legado;
      if (!pr.importado && L && (L.oro || L.partidas || L.tutorial || (L.heroes || []).length || (L.skins || []).length || (L.efectos || []).length || Object.keys(L.stats || {}).length)) {
        const compras = (L.heroes || []).filter(k => !HEROES_BASE.includes(k) && k !== PREMIO_TUTORIAL).length + (L.skins || []).length + (L.efectos || []).length;
        try { pr = await window.LolaProgreso.importarLocal({ oro_equivalente: (L.oro || 0) + compras, partidas: L.partidas || 0, tutorial: L.tutorial, guia: L.guia, stats: L.stats || {} }); } catch (e) { if (!(e && e.codigo === 'ya_importado')) throw e; }
        try { localStorage.setItem('lola-cuenta-3-importada', '1'); } catch (e) {}
        SRV.legado = null;
        avisoCuenta('Trajimos tu progreso de este dispositivo a tu cuenta');
      }
      if (yo !== SRV.turno) return;
      SRV.estado = 'listo'; aplicarProgreso(pr);
      estadoCapaCuenta('listo');
      if (!CUENTA.tutorial) preguntarTutorial(); else if (CUENTA.guia === 'coleccion') guiaMenu();
      return;
    } catch (e) {
      console.warn('LOLA: no se pudo cargar el progreso', e);
      if (yo !== SRV.turno) return;
      if (e && (e.codigo === 'sin_sesion' || e.codigo === 'perfil_inexistente')) { errorSrv(e); return; }
      if (i >= ESPERAS_PROGRESO.length) { SRV.estado = 'error'; estadoCapaCuenta('error', e && e.codigo); return; }
      await esperar(ESPERAS_PROGRESO[i]);
      if (yo !== SRV.turno) return;
    }
  }
}
function iniciarCargaProgreso(forzar) {
  if (!forzar && (SRV.estado === 'listo' || SRV.cargando)) return;
  SRV.cargando = true; const yo = ++SRV.turno;
  cargarProgresoServidor(yo).finally(() => { if (SRV.turno === yo) SRV.cargando = false; });
}
if (CON_SERVIDOR) {
  window.addEventListener('lola:cuenta', (e) => {
    const d = e.detail || {};
    if (d.estado === 'lista') iniciarCargaProgreso(false);
    else { SRV.turno++; SRV.estado = 'cargando'; SRV.cargando = false; }   // sin sesión, cargando o sin servidor: se descarta lo que estaba en curso
  });
  window.addEventListener('lola:reintentar-progreso', () => { if (SRV.estado === 'error') iniciarCargaProgreso(true); });
  setTimeout(() => { if (window.LolaCuenta && window.LolaCuenta.estado === 'lista') iniciarCargaProgreso(false); }, 0);
}
// Seba (08-12): Tienda — héroes, skins y efectos; se paga con oro (todo vale 1 por ahora)
let tiTabSel = 'heroes';
const COMPRANDO = new Set();   // V18.4: compras en curso ('heroe:x', 'skin:h:s', 'efecto:id')
const claveCompra = (data) => { const m = /data-(heroe|skin|efecto)="([^"]+)"/.exec(data); return m ? m[1] + ':' + m[2] : ''; };
function abrirTienda() { tiTab(tiTabSel); showScreen('scr-tienda'); }
function tiTab(t) {
  tiTabSel = t;
  document.querySelectorAll('.ti-tab').forEach(b => { b.classList.toggle('sel', b.dataset.tab === t); b.setAttribute('aria-selected', b.dataset.tab === t); });
  $('ti-oro').innerHTML = `<i class="moneda"></i>${CUENTA.oro}`;
  // Seba (09-12): tocar el héroe abre su ficha; comprar pide confirmar
  // V18.4: mientras el servidor responde, el ítem muestra «Comprando…» y no se puede tocar; el oro no se toca hasta tener la respuesta
  const item = (img, nombre, tiene, precio, data, hk, extra = '') => { const ocupado = COMPRANDO.has(claveCompra(data)); return `<div class="ti-it${tiene ? ' tiene' : ''}"><button class="ti-ver" data-ver="${hk}" aria-label="Ficha de ${esc(HEROES[hk].nombre)}"><img alt="" src="${img}"><span class="ti-n">${esc(nombre)}</span></button>${extra}${tiene ? '<span class="ti-ok">Tienes</span>' : precio == null ? '<span class="ti-ok ti-tuto">Tutorial</span>' : ocupado ? `<button class="btn small gold ti-comprar" ${data} disabled aria-busy="true">Comprando…</button>` : `<button class="btn small gold ti-comprar" ${data}${CUENTA.oro < precio ? ' disabled' : ''}><i class="moneda"></i>${precio}</button>`}</div>`; };
  let html = '';
  if (t === 'heroes') {
    const ks = Object.keys(HEROES).filter(k => HEROES[k].casa !== 'prueba');
    const az = (a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' });   // Seba (09-12): todo en orden alfabético en la tienda
    ks.sort((a, b) => az(HEROES[a].nombre, HEROES[b].nombre));
    html = ks.map(k => item(retratoHeroe(k, 0, 3), HEROES[k].nombre, heroeLibre(k), precioDe('heroe', k), `data-heroe="${k}"`, k)).join('');
  } else if (t === 'skins') {
    const az = (a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' });
    html = Object.entries(SKINS).filter(([k]) => HEROES[k]).sort((a, b) => az(HEROES[a[0]].nombre, HEROES[b[0]].nombre)).flatMap(([k, l]) => l.filter(s => s.k !== 'base').sort((a, b) => az(a.nombre, b.nombre)).map(s => item(retratoHeroe(k, 0, 3, s.k), `${HEROES[k].nombre} ${s.nombre}`, skinLibre(k, s.k), precioDe('skin', k + ':' + s.k), `data-skin="${k}:${s.k}"`, k))).join('');
  } else {
    const az = (a, b) => a.localeCompare(b, 'es', { sensitivity: 'base' });
    html = [...EFECTOS_TIENDA].sort((a, b) => az(HEROES[EFECTOS[a].heroe].nombre, HEROES[EFECTOS[b].heroe].nombre) || az(EFECTOS[a].nombre, EFECTOS[b].nombre)).map(id => { const e = EFECTOS[id], tiene = efectoLibre(id), eq = CUENTA.equipados[e.heroe] === id, n = CUENTA.contadores[id] || 0;
      const extra = `<span class="ti-ef">${esc(e.nombre)}${tiene ? ` · <b>${n}</b>` : ''}</span>` + (tiene ? `<button class="btn small ti-equipar${eq ? ' sel' : ''}" data-equipar="${id}">${eq ? 'Equipado' : 'Equipar'}</button>` : '');
      return item(retratoHeroe(e.heroe, 0, 3), HEROES[e.heroe].nombre, tiene, precioDe('efecto', id), `data-efecto="${id}"`, e.heroe, extra).replace('<span class="ti-ok">Tienes</span>', '');
    }).join('') || '<p class="ti-vacio">Próximamente</p>';
  }
  $('ti-grid').innerHTML = `<div class="ti-lista">${html}</div>`;
  $('ti-grid').querySelectorAll('.ti-comprar').forEach(b => { b.onclick = () => confirmarCompra(b.dataset); });
  $('ti-grid').querySelectorAll('.ti-ver').forEach(b => { b.onclick = () => abrirFicha(b.dataset.ver); });
  $('ti-grid').querySelectorAll('.ti-equipar').forEach(b => { b.onclick = () => { const id = b.dataset.equipar, h = EFECTOS[id].heroe;
    if (usaServidor()) { if (!srvListo()) { avisoCuenta(TXT_ERR_SRV.cargando); return; } srv('equiparEfecto', id, CUENTA.equipados[h] !== id).catch(e => errorSrv(e)); return; }
    if (CUENTA.equipados[h] === id) delete CUENTA.equipados[h]; else CUENTA.equipados[h] = id;
    guardarCuenta(); tiTab(tiTabSel); }; });
}
function nombreCompra(d) {
  if (d.heroe) return HEROES[d.heroe].nombre;
  if (d.skin) { const [k, sk] = d.skin.split(':'); return `${HEROES[k].nombre} ${SKINS[k].find(s => s.k === sk).nombre}`; }
  return `${EFECTOS[d.efecto].nombre} (${HEROES[EFECTOS[d.efecto].heroe].nombre})`;
}
function confirmarCompra(d) {
  const dd = { heroe: d.heroe, skin: d.skin, efecto: d.efecto }, precio = precioCompra(dd);
  ventanaCuenta(`<div class="skin-t">¿Comprar ${esc(nombreCompra(dd))}?</div><div class="ti-precio"><i class="moneda"></i>${precio}</div>`, [
    { t: 'Cancelar', fn: () => {} },
    { t: 'Comprar', gold: true, fn: () => comprar(dd) },
  ]);
}
function comprar(d) {
  if (usaServidor()) {   // el servidor revisa el oro, lo descuenta y entrega el ítem
    if (!srvListo()) { avisoCuenta(TXT_ERR_SRV.cargando); return; }
    const [tipo, item] = d.heroe ? ['heroe', d.heroe] : d.skin ? ['skin', d.skin] : ['efecto', d.efecto];
    const clave = tipo + ':' + item;
    if (COMPRANDO.has(clave)) return;   // doble clic: ya hay una compra de este ítem en curso
    COMPRANDO.add(clave); refrescarCuentaUI();
    srv('comprar', tipo, item).then(() => avisoCuenta(`Desbloqueaste ${nombreCompra(d)}`)).catch(e => errorSrv(e)).finally(() => { COMPRANDO.delete(clave); refrescarCuentaUI(); });
    return;
  }
  const precio = precioCompra(d);
  if (CUENTA.oro < precio) return;
  CUENTA.oro -= precio;
  if (d.heroe && !CUENTA.heroes.includes(d.heroe)) CUENTA.heroes.push(d.heroe);
  if (d.skin && !CUENTA.skins.includes(d.skin)) CUENTA.skins.push(d.skin);
  if (d.efecto && !CUENTA.efectos.includes(d.efecto)) { CUENTA.efectos.push(d.efecto); CUENTA.equipados[EFECTOS[d.efecto].heroe] = d.efecto; }   // se equipa solo al comprarlo (C)
  avisoCuenta(`Desbloqueaste ${nombreCompra(d)}`);
  guardarCuenta(); tiTab(tiTabSel);
}
$('b-tienda').onclick = abrirTienda;
$('b-tienda-volver').onclick = () => showScreen('scr-home');
document.querySelectorAll('.ti-tab').forEach(b => { b.onclick = () => tiTab(b.dataset.tab); });
// Seba (30-10): Patch Notes — historial de cambios de cada versión oficial (la más nueva arriba).
// Al publicar una versión nueva en GitHub, agregar su entrada al principio de PATCH_NOTES.
// Seba (31-10): la descripción del héroe (HEROES.x.desc) se oculta en las fichas mientras la reescribe; queda en config.js
const MOSTRAR_DESC_HEROE = false;
const PATCH_NOTES = [
  { v: 'V23.5', f: '27-12-2026', n: [
    'PC: la ulti de Miller, el Corte de Reuk, el Aliento de Zeek y el Rayo de Argus se apuntan con el mouse. La Bola de Argus sigue al mouse o a WASD.',
    'PC: en Ajustes puedes elegir ver el alcance de una habilidad mientras mantienes la tecla y lanzarla al soltar.',
    'Reuk: su segundo y tercer corte ahora se pueden apuntar hacia los dos lados del cono.',
    'Todos los jugadores ven la misma parte del mapa, en cualquier pantalla.',
    'Henrik y Ronin se ven más nítidos.',
  ] },
  { v: 'V23.4', f: '24-12-2026', n: [
    'Modelos nuevos sobre su base original: Vario, Gaia, Pippin, Bambaa, Anya y Fatum.',
    'Henrik, Ronin y Lei: cara corregida.',
    'Jürgen: trabuco y torreta nuevos.',
    'Argus: la Bola rúnica ahora es de rayos.',
  ] },
  { v: 'V23.3', f: '24-12-2026', n: [
    'Los héroes ya no abren las piernas al atacar ni suben los brazos al usar habilidades.',
  ] },
  { v: 'V23.1', f: '24-12-2026', n: [
    'Takichi: modelo nuevo con una sola katana y animaciones propias de ataque, Sablazo, Bomba de humo y Danza.',
  ] },
  { v: 'V23.0', f: '24-12-2026', n: [
    'Todos los héroes, skins y efectos están liberados.',
    'Tienda, Perfil, Logros y Tutorial.',
    'Contador de muertes de Takichi: cuenta tus kills con Sablazo.',
    'Todo el juego en inglés.',
    'El movimiento online es más fluido.',
  ] },
  { v: 'V22.7', f: '23-12-2026', n: [
    'Modelos nuevos, con animación de ataque y de habilidades: Lire, Takichi, Jürgen, Vario, Lei, Æthar, Pippin, Bambaa, Kazaro, Ora, Eliza, Azka, Shai, Ann y Aldor.',
    'Mismos diseños con más detalle y animación de ataque y habilidades: Karilthal, Aracnida, Golagore, Smok, Zinro, Juice, Zeek, Nymora, Miller, Ton, Arkion, Ikik, Hamsa, Reuk, Hazak, Om, Legios, Maya, Ronin, Henrik, Buki, Anya y Clare.',
  ] },
  { v: 'V22.4', f: '22-12-2026', n: [
    'Modelos nuevos con animación de golpe y de habilidades: Vatrius, Gaia, Zeal, Kaio, Bipper con su robot y Rin.',
    'Rasho, Kiro, Tenebris y Trelgon: mismos diseños con más detalle y animación.',
    'Trelgon: animación nueva de Sobrecrecimiento.',
    'Todos los héroes miran hacia donde atacan, aunque caminen hacia el otro lado.',
  ] },
  { v: 'V22.1', f: '22-12-2026', n: [
    'Ash, Driiar (también como Nephilim), Monh, Biteroi, Parts y el Yeti de Anya: nuevos colores, con más sombra y detalle.',
  ] },
  { v: 'V22.0', f: '22-12-2026', n: [
    'Asedio: el cuerpo de la caja es 10% más chico, así puedes pisarle el borde. Se ve igual.',
    'Vario: el Polvo de estrellas ahora daña la caja.',
  ] },
  { v: 'V21.9', f: '22-12-2026', n: [
    'Salas en Competitivo: ya no se eligen roles. En el draft no puedes tomar una categoría que ya eligió un aliado.',
    'Mina: Takichi, Vatrius, Azka y Reuk ya no cruzan el barranco con sus embestidas; se frenan en el borde.',
  ] },
  { v: 'V21.8', f: '22-12-2026', n: [
    'Mina: ahora están los dos puentes colgantes, el del este y el del oeste.',
    'Mina: un contador en el piso, al centro, muestra cuánto falta para el siguiente carro.',
    'Mina: Parts cruza el barranco con el Gancho. El túnel de Ikik ya no lo cruza.',
    'Sin mensajes bajo el reloj de la partida.',
    'El juego dibuja con menos trabajo y no se pone más pesado en partidas largas.',
  ] },
  { v: 'V21.7', f: '22-12-2026', n: [
    'La mina: cuando el carro entra a la base enemiga ya nadie lo frena ni lo empuja; sigue solo hasta la caja.',
    'Parts, Gancho: al llegar aturde 0,75 s a los enemigos cercanos.',
    'Parts tiene una animación nueva de ataque básico.',
    'Ajustes: vida y estados de tu héroe arriba a la derecha.',
    'Ajustes: en PC puedes cambiar las teclas.',
  ] },
  { v: 'V21.6', f: '22-12-2026', n: [
    'Asedio: mapa nuevo, Mina. Un barranco la parte en dos: se cruza por el puente del centro o por los de los lados. Las balas pasan por encima.',
    'Mina: empuja el carro con dinamita hasta la caja rival y le quitarás 30% de su vida. Mientras más héroes lo empujan, más rápido va; un rival a su lado lo frena. Si nadie lo empuja por 5 segundos, vuelve al medio.',
  ] },
  { v: 'V21.5', f: '22-12-2026', n: [
    'Aturdir, silenciar o encantar varias veces seguidas al mismo héroe vuelve a durar completo.',
  ] },
  { v: 'V21.4', f: '22-12-2026', n: [
    'Biteroi tiene pasiva: cada 4.ª bomba de su ataque básico deja fuego por 2 s que quema 20 de daño.',
    'Parts desarmado e Ikik hecho ratas no capturan ni disputan, y si llevaban la bandera la botan.',
    'Un héroe tragado por Parts no captura ni disputa. Si lleva la bandera la conserva, pero no suma.',
    'La kill de Parts desarmado y de las ratas de Ikik es de quien remata.',
    'Al morir se pierde lo que llevabas juntado para tu pasiva.',
    'Confundido, dormido, congelado, atado, tragado y otros estados ahora tienen ícono.',
    'La selección de héroe se ve completa en horizontal, también en 5v5.',
    'La ficha del héroe muestra solo su categoría y ya no trae la tabla de duelos.',
  ] },
  { v: 'V21.3', f: '22-12-2026', n: [
    'Todos los héroes muestran su pasiva a un costado: cuánto llevas, si está lista o cuánto le falta.',
    'Parts: arreglado que corría muy rápido al llevar a alguien adentro.',
    'Parts: arreglado que la X cancelaba su Rearmado y que el héroe tragado podía salir con ella.',
    'Parts: modelo nuevo.',
    'Driiar: el Nephilim es más grande y tiene aura.',
    'Colección, fichas y sala online aprovechan toda la pantalla en horizontal.',
  ] },
  { v: 'V21.2', f: '22-12-2026', n: [
    'Maidas, Monh, Ash, Biteroi y Driiar vuelven al tamaño de los demás héroes.',
    'Maidas: ahora es un mago viejo, de barba y pelo blancos.',
    'Maidas: nuevo dragón, más grande.',
  ] },
  { v: 'V21.1', f: '22-12-2026', n: [
    'Asedio: la caja ya no tiene escudos. Con 33% de vida o menos resiste 25% del daño; si las dos cajas están así, ninguna resiste.',
    'El equipo que va perdiendo ya no reaparece antes.',
    "Modelos nuevos: Su'rulfar, Maidas, Monh, Biteroi, Ash, Driiar y su Nephilim, y el Yeti de Anya.",
    'Ajustes: volumen de la música y de los efectos, sensibilidad al apuntar, botones a la izquierda o a la derecha y su tamaño.',
    'Crear partida y la sala caben en una sola pantalla.',
  ] },
  { v: 'V21.0', f: '22-12-2026', n: [
    'Todos los héroes tienen 10% más de vida.',
    'Aturdir, silenciar o encantar otra vez al mismo héroe dentro de 5 segundos dura la mitad.',
    'El equipo que va perdiendo reaparece 25% antes.',
    'Asedio: sale un solo campamento de bandidos a la vez, alternando entre oeste y este. El primero a los 45 segundos; el siguiente, 75 segundos después de que lo toman.',
    'Asedio: la caja tiene 4500 de vida y se protege con un escudo al bajar de 66% y de 33%.',
    'Mapa nuevo del Claro.',
    'Música en el menú, la selección y el combate.',
  ] },
  { v: 'V20.5', f: '20-12-2026', n: [
    'Parts: sus escudos se ven en la barra de vida (verde contra básicos, morado contra habilidades).',
    'Parts: muestra el retrato del héroe que lleva adentro.',
  ] },
  { v: 'V20.4', f: '20-12-2026', n: [
    'Nuevo héroe: Parts (Renegados · Tanque). Se cubre con dos escudos que estallan al romperse, se arrastra con su gancho y se traga a un héroe para curarlo o exprimirlo. Al morir se desarma en 5 partes que intentan volver a juntarse.',
  ] },
  { v: 'V20.3', f: '20-12-2026', n: [
    'Fortaleza: sin piedras sueltas en el mapa.',
    'Asedio: los bots se acercan al alcance real de su básico para pegarle a los campamentos y a la caja.',
  ] },
  { v: 'V20.2', f: '20-12-2026', n: [
    'Asedio: la caja está 3% más atrás.',
    'Asedio: quienes atraviesan muros (ulti de Argus y otros) también atraviesan la caja.',
  ] },
  { v: 'V20.1', f: '19-12-2026', n: [
    'Asedio: la caja recibe daño de todo. Las habilidades, invocaciones y torretas le hacen 10% menos. Las habilidades de % de vida le hacen 90.',
    'Asedio: la caja toma quemaduras, venenos y marcas, pero no control.',
    'Asedio: el dardo de Juice envenena la caja; su nube daña y contagia a los rivales cerca de ella.',
    'Asedio: a la 1:30 aparecen campamentos de bandidos al oeste y al este (2 bandidos, 1 arquero y 1 catapulta). Quien los destruye se los gana y marchan contra la caja rival. Vuelven 2 minutos después.',
    'Fortaleza: sin la estatua del centro ni piedras dentro del castillo; portón, brechas y pasos de los costados 15% más anchos.',
    'Fortaleza: cámara 5% más lejos.',
  ] },
  { v: 'V20.0', f: '17-12-2026', n: [
    'Nuevo modo: Asedio, en el mapa Fortaleza (3v3 y 5v5). Rompe la caja del equipo rival.',
    'A la caja solo le hacen daño los ataques básicos y las invocaciones.',
    'Tope de 10 minutos: gana la caja con más vida. Si empatan, muerte súbita.',
  ] },
  { v: 'V19.9', f: '16-12-2026', n: [
    'Arreglo: las partidas largas ya no se ponen lentas con el tiempo.',
    'Clare: sus espíritus son 5 (antes 6), canalizarlos dura 1,2 s (antes 1) y salen solo contra enemigos más cerca (radio 50% menor).',
    'Mop deja de estar disponible por ahora.',
  ] },
  { v: 'V19.8', f: '16-12-2026', n: [
    'Nuevo héroe: Mop (Errantes · Daño). Muñeco de cabeza cosida que alterna katana y dos dagas: con la katana cruza de un corte que quita un cuarto de la vida actual; con las dagas salta a la espalda del rival y lo envenena. Su ulti lo descose: pierde toda su vida y hace el 75% como daño a su alrededor. Sus básicos ralentizan un poco más con cada golpe.',
  ] },
  { v: 'V19.7', f: '15-12-2026', n: [
    'Fichas de héroe con íconos: vida, daño, recarga, velocidad y rango (Melee o Distancia).',
  ] },
  { v: 'V19.6', f: '15-12-2026', n: [
    'Rendimiento: los rayos de Clare y de Henrik se dibujan más livianos.',
  ] },
  { v: 'V19.5', f: '15-12-2026', n: [
    'Clare: el radio en que salen sus espíritus es 10% menor.',
  ] },
  { v: 'V19.4', f: '15-12-2026', n: [
    'Clare: el estallido de la Esfera arcana queda 1,5 s; quien lo toque recibe el daño y el aturdimiento (una vez).',
    'Clare: la Esfera arcana atrae menos en su borde y más fuerte cerca del centro.',
    'Clare: sus espíritus salen 10% más lento.',
    'Anya: el primer hielo de los Picos sale 50% antes; las crecidas siguientes son 25% más lentas.',
    'Anya: el Mini Yeti ralentiza en un radio 15% menor.',
  ] },
  { v: 'V19.3', f: '15-12-2026', n: [
    'Clare: el estallido de la Esfera arcana es 5% más grande.',
  ] },
  { v: 'V19.2', f: '14-12-2026', n: [
    'Clare: el Rayo arcano hace 95 de daño (antes 80).',
    'Clare: la Esfera arcana hace 60 al arrastrar (antes 50) y 155 al estallar (antes 120).',
  ] },
  { v: 'V19.1', f: '14-12-2026', n: [
    'Nuevo héroe: Clare (Aliados · Daño). Maga del grimorio: libera espíritus que persiguen a los enemigos que se acercan, hace caer rayos mágicos que ralentizan y lanza una esfera que arrastra a todos hacia su centro antes de estallar y aturdir. Cuando una habilidad enemiga la daña, gana un espíritu.',
  ] },
  { v: 'V19.0', f: '14-12-2026', n: [
    'Anya: la Ventisca ahora se canaliza (Anya queda quieta). Los enemigos congelados siguen congelados hasta que termina.',
    'Anya: los Picos de hielo crecen 25% más lento.',
    'Anya: el Mini Yeti tiene 200 de vida (antes 220) y solo puede haber uno en la partida a la vez.',
  ] },
  { v: 'V18.9', f: '14-12-2026', n: [
    'Nuevo héroe: Anya (Errantes · Control de zonas). Maga del hielo: sus esquirlas marcan al rival y su básico las hace estallar; levanta picos de hielo que crecen y aturden; su ventisca congela a quien se quede dentro. Al acertar 10 habilidades aparece su Mini Yeti.',
  ] },
  { v: 'V18.8', f: '14-12-2026', n: [
    'Buki: su primera habilidad ahora es Ronda de hojas: giran 10 hojas a su alrededor por 5 s. Cada hoja que toca a un enemigo le hace 10 y lo ralentiza 25% por 2 s; a un aliado le cura 20 y le da +10% de velocidad por 2 s. La hoja se gasta al tocar. Ya no gana velocidad propia.',
    'Buki: los árboles duran toda la partida y botan manzanas sus primeros 10 s. Puede plantar 2 seguidos y luego tiene 30 s de recarga; si planta un tercero, desaparece el primero.',
    'Buki: las manzanas duran 4,5 s en el piso.',
    'Buki: lo que curan sus hojas y manzanas ahora cuenta en su resumen de partida.',
    'Bots: toman las manzanas y hojas de Buki de su equipo.',
    'Bots: a ratos salen libres a buscar pelea; cuando van a un objetivo, se quedan en él hasta tomarlo y no sueltan tan rápido una pelea.',
  ] },
  { v: 'V18.7', f: '13-12-2026', n: [
    'Nuevo mapa en Captura la bandera: Santuario (3v3 o 5v5). Santuario nocturno con tres altares, uno al norte y dos al sur. El equipo que domina 2 altares llena su medidor en 2 min; con los 3, en 1 min 30 s. Con 1 o ninguno no carga. Parado en tu base te curas 5 de vida por segundo.',
    'Santuario: un altar se toma quedándose 3 s dentro sin rivales (más rápido con aliados). Al tomarlo, cura 50 una sola vez a los aliados que estén dentro.',
    'Santuario: dos portales, uno al medio del camino de abajo y otro arriba del altar norte. Quédate 1,25 s en uno y apareces en el otro; lo pueden usar todos a la vez, aliados y enemigos.',
    'Nuevo héroe: Buki (Errantes · Soporte). Tanuki con sombrero de arroz: su remolino arrastra y frena a los enemigos, su árbol esconde a los aliados y bota manzanas que curan, y sus dardos de sueño duermen al rival. Deja hojas que curan a sus aliados.',
    'Nuevo héroe: Henrik (Aliados · Control de zonas). Inventor con brazo robótico y rayos amarillos: invoca a Butler, su robot ayudante; planta un dron que encadena a los rivales (+10% de daño recibido; si se alejan, 40 y aturdidos); su ulti es una tormenta que crece y lo acelera. Una vez por partida pone 2 portales para su equipo (botón 4).',
    'Competitivo: en los picks, los héroes parten ordenados por categoría.',
    'Competitivo: no se puede banear una categoría que el rival ya eligió (ya no puede repetirla).',
    'Santuario: tope de 10 min; gana el medidor más lleno. Si están iguales, muerte súbita: gana quien saque 1% de ventaja o deje sin héroes en pie al rival.',
  ] },
  { v: 'V18.8', f: '12-12-2026', n: [
    'Draft «Con baneos» y partida «Competitivo» desactivados por ahora: todas las partidas son con draft libre y casuales.',
  ] },
  { v: 'V18.7', f: '12-12-2026', n: [
    'Tienda con precios nuevos: los héroes cuestan entre 2 y 5 de oro, las skins 10 y el Contador de kills de Takichi 50.',
    'Rasho ya no se vende: se consigue terminando el tutorial.',
  ] },
  { v: 'V18.6', f: '12-12-2026', n: [
    'Se quitó la tabla de matchups. En su lugar, un botón ordena los héroes por casa o por categoría (en el draft y en Héroes).',
  ] },
  { v: 'V18.5', f: '12-12-2026', n: [
    'Salas y Jugar con bots: nuevo paso «Partida», Casual o Competitivo (el draft sigue siendo Libre o Con baneos).',
    'Competitivo: un equipo no puede repetir categoría (Daño, Tanque, Soporte, Control de zonas, Combate). Con baneos, cada equipo puede banear como máximo 1 Tanque y 1 Soporte.',
    'Salas en Competitivo: cada jugador elige su rol principal y secundario (botón al lado de su nombre). La partida empieza cuando el equipo tiene roles distintos suficientes, y en el draft cada uno elige héroes de sus 2 roles.',
    'Ficha de héroe más clara: íconos al lado de cada número, la categoría del héroe y el rango como Melee o Distancia (se quitó el daño de ulti).',
    'Captura la bandera: el medidor ya no muestra 100% antes de ganar; al llegar al 100% el equipo gana de inmediato.',
    'Aracnida: nuevo aspecto (viuda negra con patas de araña), telarañas nuevas y colmillos gigantes en la Mordida venenosa.',
    'Ronin: espada dentada y dibujo más nítido. Reuk: pelo con mechones plateados y pañuelo claro.',
  ] },
  { v: 'V18.4', f: '10-12-2026', n: [
    'Movimiento más fluido: tu héroe y la cámara ya no avanzan a tirones (contra bots y como anfitrión).',
    'Menos tirones al empezar la partida: el mapa se prepara antes, durante el draft.',
    'Online: los demás jugadores se mueven más parejo cuando la red va despareja, y tu movimiento se corrige menos con lentos, dashes y canalizaciones.',
    'Cuenta: si el progreso no carga, se muestra Reintentar en vez de una cuenta vacía; la tienda avisa mientras compra; mensajes de error más claros.',
    'Partidas online: se registran aunque la red falle un momento, y nadie puede quedarse con la partida de otro jugador.',
    'Transiciones entre pantallas: los menús aparecen en pocos pasos y, al entrar o salir de una partida o de la cuenta, una cortina de bloques tapa y destapa la pantalla. Sin animación si tu sistema pide reducir el movimiento.',
  ] },
  { v: 'V18.3', f: '10-12-2026', n: [
    'Héroe nuevo: Maya (Aliados), maga aventurera de apoyo. Ataca con vapor de té. Se desbloquea en la tienda.',
    'Maya · Copia fantasmal: su copia sigue a un aliado (prefiere a otro antes que a Maya; si ya tiene la vida llena, busca a otro herido) y lo cura 25 por segundo durante 5 s. Nada la daña ni la frena.',
    'Maya · Tetera rota: tetera en parábola que hace 50 de daño y se rompe en 3 pedazos hacia adelante; cada uno aturde 0,75 s al primer enemigo que toca.',
    'Maya · Jarrones encantados (ulti): fila de jarrones hasta el borde del mapa que aparecen de a uno. El enemigo que pasa por uno lo rompe y queda 33% más lento 2 s; de cada jarrón salen un fantasma que cura 45 a un aliado y otro que persigue a otro enemigo (45 de daño y el mismo lento).',
    'Maya · Reserva de té (pasiva): cada curación a un aliado le da 1 carga; con 10, un golpe que la mataría la deja con 100 de vida (10 s de recarga). Una taza al costado de Maya muestra las cargas.',
    'Héroe nuevo: Ronin (Renegados), soldado infernal. Levanta púas del infierno que aturden, arrastra con su látigo y se lleva a un enemigo a su arena demoníaca para un duelo. Se desbloquea en la tienda.',
    'Maya y Ronin tienen sus textos en inglés.',
  ] },
  { v: 'V16.9', f: '07-12-2026', n: [
    'Si un jugador sale de una partida online (en el draft o jugando), un bot toma su lugar con su héroe.',
  ] },
  { v: 'V16.2', f: '07-12-2026', n: [
    'Cumbre: las rocas del paso tiemblan 3,75 s antes de explotar (antes 5 s).',
  ] },
  { v: 'V16.1', f: '07-12-2026', n: [
    'Cumbre: las rocas del paso se derrumban a los 2:50 (antes 3:30).',
    'Cumbre: los dos puntos de Heleo se ven siempre; el apagado queda café hasta que se enciende.',
    'Cumbre: si quien lleva la bandera pasa 20 s fuera de su base, la bandera vuelve al centro.',
    'Bots en la Cumbre: rodean las rocas en vez de quedarse pegando a través de ellas, usan los caminos que abre el paso, persiguen al portador rival y defienden su base cuando tienen la bandera.',
  ] },
  { v: 'V15.7', f: '06-12-2026', n: [
    'Hamsa · Viento de aventura: durante la ulti sus habilidades se recargan en 0,3 s (antes 0,5 s).',
  ] },
  { v: 'V15.0', f: '05-12-2026', n: [
    'Hamsa · Orbe errante: dura 1 s en vuelo (viaja más lento, mismo alcance) y ya no atraviesa ningún muro (tampoco el de Maidas).',
  ] },
  { v: 'V14.9', f: '05-12-2026', n: [
    'Hamsa · Orbe errante: viaja 5% más lento.',
  ] },
  { v: 'V14.7', f: '05-12-2026', n: [
    'Zinro: la trampa ahora bloquea el Orbe de Hamsa (lanzarlo y saltar a él) y ya no bloquea la ulti de Reuk.',
  ] },
  { v: 'V14.6', f: '05-12-2026', n: [
    'Nuevo héroe: Reuk (Errantes), luchador · espadachín. Avanza dando tres golpes que dejan vulnerable al último alcanzado, abre a su alrededor un círculo que daña, ralentiza y silencia, y en su ulti encadena hasta tres cortes que cruzan el campo.',
    'Nuevo héroe: Hamsa (Errantes), mago · explorador. Lanza un orbe al que puede saltar, dispara un rayo que cruza todo el mapa y en su ulti recarga sus habilidades casi al instante.',
    'La trampa de Zinro también bloquea el Avance y la ulti de Reuk.',
  ] },
  { v: 'V14.5', f: '05-12-2026', n: [
    'Duelos por equipos: el tiempo para reaparecer sube de a 2,5 s por muerte (antes de a 3 s).',
  ] },
  { v: 'V14.4', f: '05-12-2026', n: [
    'Ton: vida 400 → 390.',
    'Ton · Ronda de la casa: las botellas siguen 20% menos al objetivo, y la poza de vino empieza a pegar 0,5 s después del golpe de la botella (antes pegaba al mismo tiempo).',
    'Ton · Resaca feliz: recupera 5 de vida (antes 10) cuando un héroe enemigo queda confundido, como máximo una vez cada 2 s.',
  ] },
  { v: 'V14.1', f: '05-12-2026', n: [
    'Nuevo modo: Captura la bandera, en el mapa nuevo Cumbre (3v3 o 5v5). La bandera aparece al centro y se puede tomar desde los 25 s; mantenerla en tu base llena tu medidor (90 s) y gana quien lo llena, o quien lo tenga más lleno a los 10 min.',
    'Cumbre: un punto de Heleo cura 30 de vida por segundo a quien esté encima (se enciende al norte o al sur, al azar); desde la 1:30 baja neblina que oculta a los que están lejos, y a los 3:30 se derrumban rocas que abren nuevas entradas.',
    'Nuevo: partidas 5v5 contra bots y online (en duelo, 50 kills para ganar).',
    'Nuevo menú para elegir partida: primero el modo de juego, después el mapa, los equipos y el draft.',
    'Se quitó el modo Aventura.',
  ] },
  { v: 'V14.0', f: '03-12-2026', n: [
    'Tenebris · Siega: rompe todos los escudos, también la Coraza del abismo de Arkion.',
  ] },
  { v: 'V13.9', f: '03-12-2026', n: [
    'Arkion · Tormenta contenida: los golpes de invocaciones (esqueletos, gólems, ratas, clones e ilusiones; no torretas) también pueden hacer caer el rayo, y el rayo puede caer sobre invocaciones enemigas cercanas.',
  ] },
  { v: 'V13.7', f: '03-12-2026', n: [
    'Ikik: velocidad 155 → 157 y recarga del básico 1,15 → 1,05.',
    'Ikik · Martillazo real: 15% más rápido y 15% más largo (200 → 230). El daño ahora cae justo cuando el bastón toca el piso.',
    'Ikik · Cetro saltarín: cada caída deja 1 marca de la pasiva.',
  ] },
  { v: 'V13.6', f: '03-12-2026', n: [
    'Ikik · Madriguera: ya no da velocidad extra y su alcance baja 10% (300 → 270). Bajo tierra avanza siempre (no puede quedarse quieto) y lo diriges con el movimiento. Pasa bajo los muros, salvo el muro de Nymora y la arena de Kazaro.',
  ] },
  { v: 'V13.5', f: '03-12-2026', n: [
    'Nuevo héroe: Ikik (Renegados), luchador · desgaste. Sus básicos marcan a los enemigos, aplasta en línea con un martillazo, escarba un túnel que deja ratas y en su ulti salta tres veces sobre su cetro. Al morir se deshace en ratas que pueden devolverle la vida.',
    'La trampa de Zinro también bloquea la Madriguera y el Cetro saltarín de Ikik.',
  ] },
  { v: 'V13.4', f: '03-12-2026', n: [
    'Ton: las botellas de su ulti siguen 10% menos al objetivo.',
  ] },
  { v: 'V13.3', f: '03-12-2026', n: [
    'Ton: las botellas de su ulti siguen un poco menos al objetivo (5% menos).',
  ] },
  { v: 'V13.1', f: '03-12-2026', n: [
    'Nuevo héroe: Arkion (Renegados), tanque · control. Se cubre con un escudo, enciende el piso a su alrededor (más daño y velocidad por cada enemigo dentro) y su ulti obliga a los enemigos que toca a ir a pegarle mientras recibe menos daño.',
    'Ton: cegado por el Ocaso de Smok, su ulti igual lanza botellas a los héroes en rango y ahora las ve salir.',
  ] },
  { v: 'V12.9', f: '02-12-2026', n: [
    'Nuevo héroe: Miller (Aliados), tirador · control. Rueda disparando a los enemigos cerca, lanza una granada que confunde o aturde y, en su ulti, se planta a apuntar tres tiros que hacen daño según la vida actual.',
    'Nuevo héroe: Ton (Errantes), pelea · apoyo. Bebe para curarse y correr antes de eructar un aturdimiento, rueda barriles que dejan vino y en su ulti lanza botellas que dañan a enemigos y curan a aliados.',
    'La trampa de Zinro también bloquea la Rodada de Miller.',
  ] },
  { v: 'V12.8', f: '01-12-2026', n: [
    'Nymora: la Unión de savia cura 35 por segundo a un aliado (antes 20); el daño a enemigos sigue en 20 por segundo.',
    'Nymora: el Muro de los antiguos se ve mucho más (más alto, más brillante y con la base marcada).',
  ] },
  { v: 'V12.7', f: '01-12-2026', n: [
    'Nymora: Muro de los antiguos rehecho — durante 4 s dejas el muro detrás de ti mientras caminas, con la forma que quieras, hasta un largo 50% mayor que el muro anterior (vuelve a apretar para terminarlo antes).',
    'Nymora: arreglado que la Unión de savia hacía correr muy rápido al héroe unido.',
  ] },
  { v: 'V12.6', f: '01-12-2026', n: [
    'Zinro: las trampas también bloquean la Unión de savia de Nymora mientras dura el efecto.',
  ] },
  { v: 'V12.5', f: '01-12-2026', n: [
    'Héroe nuevo: Nymora (Errantes), hada del bosque que cura con sus mariposas: Trueque del bosque (cambia de lugar con un héroe), Unión de savia (se une a un héroe y lo cura o lo daña sin poder ser dañada) y Muro de los antiguos (ulti: muro que nada cruza, ni proyectiles de ulti).',
  ] },
  { v: 'V12.4', f: '01-12-2026', n: [
    'Zinro: la Bola rúnica de Argus pasa por encima de las trampas sin activarlas; si Argus ya está atrapado, no puede usarla.',
  ] },
  { v: 'V12.3', f: '01-12-2026', n: [
    'Argus: el Rayo rúnico llega 15% más lejos (400 → 460) y atraviesa a los enemigos (los muros lo siguen cortando): 20 de daño por segundo a cada uno, y 10 al tocar a cada enemigo (una vez por activación, cada 5 s como mucho por enemigo).',
    'Zinro: las trampas de la ulti dejan a tierra al atrapado mientras dura el efecto (3 s): no puede usar saltos, cargas, embestidas ni teletransportes, y si estaba en medio de uno se corta.',
  ] },
  { v: 'V12.2', f: '01-12-2026', n: [
    'Héroes nuevos: Juice (Renegados), envenenador con nube de gas, frascos y un dardo que contagia; y Zeek (Renegados), payaso que rueda en fuego, levanta columnas y respira llamas.',
  ] },
  { v: 'V12.0', f: '28-11-2026', n: [
    'Azka: los pétalos del Campo de pétalos ahora son pétalos de sakura que vuelan con el viento (giran, se dan vuelta y se mueven en remolino); el campo dura 7 s (antes 6).',
  ] },
  { v: 'V11.9', f: '28-11-2026', n: [
    'Héroe nuevo: Azka (Errantes), espadachina que corre con la katana envainada: Iai (corte en línea con un 2.º corte), Sombras de sakura (2 copias) y Campo de pétalos (ulti).',
  ] },
  { v: 'V11.7', f: '28-11-2026', n: [
    'Kaio: Gancho K.O. canaliza 1 s (antes 1,25).',
    'Gaia: Disco 40/80/120 de daño (antes 50/100/125) y aturde 0,75/1/1,25 s (antes 1/1,5/2).',
    'Argus: Salto rúnico con 1 sola carga.',
    'Beast: la pasiva regenera 7 por segundo (antes 10).',
    'Pippin: Bolsa recarga 9 s (antes 8).',
    'Bipper: si los dos misiles aciertan, la recarga baja a 1,5 s (antes 1); ya no cura al matar.',
    'Smok: Hundido dura hasta 2,5 s (antes 4). Ocaso: solo daña a los enemigos cerca de Smok (50 por segundo); lejos, nada.',
    'Vario: Caja mágica recarga 66 s (antes 71) y dura 4,5 s (antes 4).',
    'Vatrius: básico +1. Sed de sangre: +6% de la vida máxima del enemigo (antes 5% de la actual); el 3.º golpe sigue curando lo que hace.',
    'Tenebris: si el Alma errante maldice a un enemigo, durante 2 s puedes volver a apretar para aparecer a su espalda.',
    'Shai: Salto del juicio 90 de daño (antes 85).',
    'Arácnida: Tejer con 2 cargas que vuelven de a una; hasta 2 telas a la vez, separadas entre sí.',
    'Kazaro: mientras gira (Decimar) puede usar sus otras habilidades; el círculo del giro se ve mucho más.',
    'Trelgon: pasiva +5% de velocidad por enemigo cerca (antes 3%); la ulti atrapa con raíces a los 1,5 s (antes 2).',
    'Aldor: cada eco de la ulti aturde 1 s (aparte del choque contra un muro).',
    'Eliza: Lluvia de estrellas recarga 11 s (antes 9).',
    'Celular: se quitó el recuadro de vida y ulti de arriba a la derecha.',
  ] },
  { v: 'V11.6', f: '28-11-2026', n: [
    'Inicio: botón «Actualizar a la última versión». Si hay una versión más nueva en el servidor, el botón lo avisa y late.',
  ] },
  { v: 'V11.5', f: '28-11-2026', n: [
    'Kazaro, rework visual: modelo nuevo de guerrero de las dunas, hermano de Hazak (pelo largo, bufanda, tatuajes y ojos azules que brillan), corte de lanza en media luna azul que alterna de lado y giro de lanza con estelas azules.',
  ] },
  { v: 'V11.4', f: '27-11-2026', n: [
    'Héroes nuevos: Hazak (Renegados), guerrero de las dunas con dos cimitarras y furia de sangre; Pippin (Errantes), bandido de sombra que roba monedas y deja dobles de oro.',
    'Om: el Sacrificio marca en verde el radio en que cura a los aliados.',
  ] },
  { v: 'V11.3', f: '26-11-2026', n: [
    'Héroes nuevos: Argus (Aliados), mago de runas con maná; Eliza (Renegados), hechicera de la noche y las estrellas; Om (Aliados), guardián de piedra con tótem y murallas.',
    'Argus: el Rayo rúnico se corta en los muros (no es de ulti); la Bola rúnica y el Salto los cruzan.',
  ] },
  { v: 'V11.1', f: '25-11-2026', n: [
    'Xerxius: Estallido rúnico estalla 0,2 s antes (1,05 → 0,85 s).',
    'Bipper: tras la explosión del robot, las piezas caen un 33% más lejos del centro.',
  ] },
  { v: 'V10.9', f: '25-11-2026', n: [
    'Bipper: velocidad en el robot 109 → 106.',
  ] },
  { v: 'V10.8', f: '25-11-2026', n: [
    'Kazaro: la Lanza errante choca con los muros (Maidas y Aldor) y queda clavada antes del muro; al volver, si un muro la corta, cae ahí. Si la lanza ya está al otro lado de un muro, Kazaro sí puede saltar por encima.',
  ] },
  { v: 'V10.7', f: '25-11-2026', n: [
    'Muros (Maidas y Aldor): son un freno total para todo proyectil que no sea de ulti, sea físico o mágico (los disparos de la torreta de ulti de Jürgen pasan; los de las torretas de Lire no). Los misiles de Bipper y la daga que vuelve de Shai también se frenan.',
    'Ann, Ráfaga: no daña a través de los muros.',
    'Tenebris, Siega: rompe todos los escudos y ya no bloquea las habilidades de escudo.',
  ] },
  { v: 'V10.6', f: '25-11-2026', n: [
    'Arreglo: la Erupción mostraba el chorro de agua del géiser de Ora en vez de sus géiseres de magma (los dos efectos tenían el mismo nombre interno).',
    'Arreglo: el muro de Aldor ahora también frena los misiles de Bipper, como al resto de los proyectiles que no son de ulti.',
  ] },
  { v: 'V10.5', f: '25-11-2026', n: [
    'Kaio, Ráfaga de puños: arreglado — los golpes potenciados no se contaban, así que no aturdían ni estallaba la energía. Ahora cada golpe aturde 0,5 s y al usar el 4.º estalla: 20 de daño por cada golpe potenciado que recibió cada enemigo (80 si le diste los 4).',
    'Bipper: velocidad en el robot 109. Misiles: si los dos alcanzan a su objetivo, la recarga baja a 1 s.',
    'Biteroi: vuelve a tener el mismo tamaño que su modelo anterior (mismas proporciones).',
    'Trelgon: modelo 10% más grande.',
  ] },
  { v: 'V10.4', f: '24-11-2026', n: [
    'Biteroi: nuevo aspecto, más oscuro — científico calvo y dañado, con gafas rajadas, un ojo quemado que brilla y bata manchada. Conserva su bomba con mecha.',
    'Biteroi: minas con un diseño nuevo (carcasa remachada con foco rojo que parpadea).',
    'Biteroi, Gran bombazo: ya no daña a los aliados (a Biteroi sí). El último segundo aparece un «!» grande en el centro de la zona.',
  ] },
  { v: 'V10.3', f: '24-11-2026', n: [
    'Nuevo héroe: Kaio (Aliados), peleador eléctrico de puños. Nuevo héroe: Bipper (Renegados), enano en su robot de combate: si el robot cae, sigue a pie y puede recuperarlo.',
    'Maidas, Sangre real: ahora recupera 25 de vida cada 3 habilidades (antes, con cada habilidad).',
    "Su'rulfar: vida 430 → 425. Mayhem: recarga 41 → 51 s.",
    'Ann: velocidad 126 → 123 y modelo 15% más chico. Paraguas abierto: mientras dura no puede atacar ni usar habilidades. Tormenta de seda: el disparo final es más claro y 10% más grande.',
    'Xerxius: velocidad 110 → 108, daño básico 26 → 25. Estallido rúnico: tarda 0,3 s más en estallar, radio −5% y recarga +0,5 s.',
    'Vatrius: daño básico +1. Lei: daño básico −2.',
    'Bambaa: +1 s de recarga en todas sus habilidades.',
    'Lire: vuelve su pasiva Savia del bosque (se había cambiado por error por la de Xerxius). Fuga dura 3,5 s. Las torretas disparan al ritmo de ataque actual de Lire: aprovechan cualquier aumento de velocidad de ataque mientras dure.',
    'Ora, Burbuja de marea: lista en 1 s (antes 2) y dura 4 s (antes 4,5). Se ve mucho más al formarse, mientras funciona y al reventar.',
  ] },
  { v: 'V10.1', f: '23-11-2026', n: [
    'Nuevo héroe: Xerxius, guardián del bosque con báculo. Estallido: carga un sello y explota (puede caminar mientras carga). Raíces: enreda a los enemigos en una zona. Ulti Natura: un orbe que cruza el mapa. Pasiva Savia: potencia las curas.',
    'Nueva heroína: Ann, con su paraguas. Ráfaga: el paraguas gira y suelta estallidos al frente. Paraguas: lo abre, bloquea proyectiles por delante y da 75 de escudo. Ulti Tormenta: salta bajo el paraguas con lluvia y al caer dispara de vuelta por el camino. Pasiva Duelo: −5% de daño recibido en 1 contra 1.',
  ] },
  { v: 'V10.0', f: '22-11-2026', n: [
    'Nuevo héroe: Zinro (Errantes), cazador de las montañas con su halcón. Básico doble: cuchillo cuerpo a cuerpo o kunai a distancia. Volea: boleadora que aturde y ata al enemigo con lo que tenga detrás. Llamada al halcón: patrulla una gran zona, revela lo invisible y las trampas, y con un segundo toque cae en picada. Ulti Cazador maestro: hasta 3 trampas invisibles en 15 s.',
    'Zinro, Presa acorralada: los enemigos bajo cualquier control reciben 2% más de daño.',
    'Habilidades que se pueden volver a apretar (halcón y trampas de Zinro, Hundido de Smok, carga de Golagore, etc.): el botón ya no muestra la recarga mientras se pueda usar de nuevo; brilla en dorado con ↻ (o ×n con las trampas que quedan).',
  ] },
  { v: 'V9.9', f: '19-11-2026', n: [
    'Arena de entrenamiento: el tótem de Bambaa ahora se activa al dañar a los muñecos (antes no lanzaba rayos ahí; en partidas sí funcionaba).',
  ] },
  { v: 'V9.8', f: '18-11-2026', n: [
    'Avisos de kill: ahora son chicos y van arriba a la izquierda (PC y celular): retrato del que mata, una espada y el retrato del que muere en gris, con el color de su equipo.',
    'Selección de héroe (libre y draft): solo retratos agrupados por casa. En PC la ficha sigue a la derecha; en celular, tocar un retrato abre una ventana con la ficha y el botón para elegir o banear.',
    'Draft con baneos: los turnos se ven como fichas BAN / PICK (el baneado aparece en su ficha) y los bans de cada equipo van en su columna, abajo.',
  ] },
  { v: 'V9.7', f: '18-11-2026', n: [
    'Rin: el anillo de Espadas espirituales y las espadas que deja la Danza de espadas duran 4,5 s (antes 4).',
  ] },
  { v: 'V9.6', f: '17-11-2026', n: [
    'Smok: los clones duran 6 s (antes 7).',
    'Rin: el básico hace 26 de daño (antes 24).',
  ] },
  { v: 'V9.5', f: '17-11-2026', n: [
    'Smok, Ocaso: los enemigos ven un 5% menos (130 → 123,5) y el daño aumentado empieza más cerca (160 → 144).',
    'Smok, Ocaso: indicador de daño para el cegado — el borde de su visión late en rojo con cada golpe; con Smok cerca (50/s) late el doble de rápido, más grueso y con un segundo anillo.',
  ] },
  { v: 'V9.4', f: '17-11-2026', n: [
    'Rin, Estocada: alcanza un 10% más (190 → 209) y el indicador de apuntado llega justo hasta donde llega la estocada.',
    'Rin, Estocada: sin apuntar a mano, apunta primero al enemigo marcado o a la espada propia más cercana a su alcance (los bots también la usan así).',
    'Rin, Danza de espadas: cada 1 s, dañar a un enemigo deja una espada espiritual donde fue dañado (hasta 6 por ulti, duran 4 s); la Estocada puede saltar hasta ellas.',
  ] },
  { v: 'V9.3', f: '17-11-2026', n: [
    'Nuevo héroe: Rin (Aliados), esgrimista veloz con rapiera de luz. Estocada: golpe en línea instantáneo; si toca a un marcado o a una de sus espadas, salta hasta ahí y se recarga, y repetirla sobre el mismo enemigo hace más daño. Espadas espirituales: lanza una espada que levanta un anillo de espadas que dañan, frenan y marcan. Ulti Danza de espadas: un anillo de espadas gira a su alrededor por 6 s y corta a quien toca.',
    'Rin, Marca de esgrima: sus habilidades marcan a los enemigos; la Estocada salta hasta un marcado y le hace +10.',
  ] },
  { v: 'V9.2', f: '16-11-2026', n: [
    'Smok, Hundido: las quemaduras, venenos y maldiciones que ya tenía siguen haciéndole daño estando hundido, por el tiempo que les quedaba. Nada nuevo lo alcanza, pero sí le llegan curas y escudos aliados.',
    'Smok: el daño del básico baja de 30 a 28.',
  ] },
  { v: 'V9.1', f: '16-11-2026', n: [
    'Nuevo héroe: Smok (Errantes), sombra de humo. Hundido: se hunde hasta 4 s dejando un clon y reaparece con 50 de daño y confusión. Esfera de humo: nube que crece, silencia, frena y deja un clon. Ulti Ocaso: los enemigos solo ven a su alrededor y reciben 25/s (50/s con Smok cerca).',
    'Smok, Ecos de humo: cada 4.º básico que acierta deja un clon; si los enemigos destruyen un clon, sus habilidades (menos la ulti) se recargan 0,5 s.',
  ] },
  { v: 'V9.0', f: '14-11-2026', n: [
    'Salas online: se quitan los servidores públicos de retransmisión de la V8.9; la conexión vuelve a ser como en la V8.8.',
  ] },
  { v: 'V8.8', f: '13-11-2026', n: [
    'Bambaa, Muñeco vudú: dura 15 s en vez de 30 (sigue invisible y con 2 cargas).',
  ] },
  { v: 'V8.7', f: '13-11-2026', n: [
    'Bambaa, Calaca de humo: el daño baja de 100 a 75.',
  ] },
  { v: 'V8.6', f: '13-11-2026', n: [
    'Bambaa: recupera la cara. Sigue igual de chica, pero ahora se achica quitando filas y columnas lejos de la cara, la olla y el cuervo, en vez de escalar parejo.',
  ] },
  { v: 'V8.5', f: '13-11-2026', n: [
    'Bambaa: el modelo se achica un poco más (×0,75 → ×0,7), apenas más alta que Karilthal.',
  ] },
  { v: 'V8.4', f: '13-11-2026', n: [
    'Bambaa: el modelo se ve más pequeño (tamaño de Vatrius o Maidas); el diseño no cambia.',
    'Trelgon: el modelo se ve más grande (×1,15 → ×1,35).',
  ] },
  { v: 'V8.3', f: '13-11-2026', n: [
    'Bambaa, Ancestro olvidado: el radio del tótem crece un 10% (320 → 352).',
  ] },
  { v: 'V8.2', f: '13-11-2026', n: [
    'Bambaa, Ancestro olvidado: cada habilidad aliada activa el tótem una sola vez por enemigo mientras el tótem dure. Volver a lanzar la misma habilidad (o sus golpes siguientes: giros de Driiar, polvo de Vario, corazones…) no lo activa de nuevo; hace falta un tótem nuevo. Del lado enemigo no cambia: cada habilidad que lancen dentro del radio dispara su rayo.',
  ] },
  { v: 'V8.1', f: '13-11-2026', n: [
    'Bambaa, Ancestro olvidado: el daño continuo de habilidades (polvo del muñeco vudú, arena de Kiro, polvo de estrellas de Vario, rastro de fuego de Golagore…) ahora también activa el tótem, pero cada lanzamiento de una habilidad aliada lo activa una sola vez por enemigo. Antes los polvos y la arena no lo activaban, y el polvo de Vario lo activaba cada 0,5 s.',
  ] },
  { v: 'V8.0', f: '13-11-2026', n: [
    'Bambaa, Muñeco vudú: el polvo hace 1,5 de daño cada 0,1 s (antes 3): 15 por segundo, hasta 45 caminando y 60 plantado.',
  ] },
  { v: 'V7.9', f: '13-11-2026', n: [
    'Bambaa, Muñeco vudú: dos formas bien separadas. Caminando (topa a un enemigo, o llega a su punto con un enemigo ya en el radio): polvo 3 s y encanto 1 s. Plantado (trampa invisible que alguien pisa después): polvo 4 s y encanto 2 s. Antes, un muñeco tirado encima de un enemigo se plantaba y estallaba al instante con el encanto de 2 s.',
    'Arreglado: el círculo de runas de Æthar (sello y ulti) se dibujaba con el pentagrama del tótem de Bambaa.',
  ] },
  { v: 'V7.8', f: '13-11-2026', n: [
    'Vario, Encanto: el corazón central encanta 2 s (antes 1,5) y los laterales 1 s (antes 0,75).',
  ] },
  { v: 'V7.7', f: '13-11-2026', n: [
    'Bambaa, Muñeco vudú (rework): ya no confunde ni maldice. Al activarse deja un polvo vudú por 4 s que hace 3 de daño cada 0,1 s (30 por segundo) a quien esté dentro, y encanta a los héroes enemigos del radio: caminan al 50% hacia el muñeco. Plantado y pisado: encanto de 2 s. Si topa a un enemigo mientras camina, estalla igual, pero el encanto dura 1 s. Siguen siendo 2 muñecos como máximo y la recarga empieza con el segundo.',
  ] },
  { v: 'V7.6', f: '13-11-2026', n: [
    'Golagore, Coraza de magma: el escudo de la pasiva sube de 20 a 30.',
  ] },
  { v: 'V7.5', f: '13-11-2026', n: [
    'Nuevo héroe: Bambaa (Errantes), bruja del vudú con su olla, su cuervo y su bastón.',
    'Bambaa — Amuletos viejos (pasiva): los efectos de control enemigos le duran 5% menos.',
    'Bambaa — Muñeco vudú: camina hasta el punto elegido; si topa a un enemigo, lo maldice (30 por segundo por 2 s). Si no, se planta invisible por 30 s: el primer enemigo que entra confunde y maldice a todos los del radio por 3 s. 2 cargas, máximo 2 en el mapa.',
    'Bambaa — Calaca de humo: persigue al enemigo más cercano a donde apuntas hasta 3 s; 100 de daño y 2 s de silencio. Si alcanza a un héroe, Bambaa gana +25% de velocidad por 2 s.',
    'Bambaa — Ancestro olvidado (ulti): tras 1 s levanta un tótem por 10 s con un radio enorme. Cada habilidad que lance un enemigo dentro recibe un rayo (100, +75 por cada habilidad anterior); cada habilidad aliada que alcanza a un enemigo dentro, otro rayo (25, +25 por vez).',
    'Golagore: nueva cabeza.',
    'Golagore, Embestida ígnea: deja un rastro de fuego que dura 3 s; cada segundo que un enemigo lo pisa recibe 25. Si lo aturden durante la carga, recupera la mitad de la recarga.',
    'Golagore, Hachazo volcánico: por cada enemigo aturdido con el centro gana 50 de escudo por 4 s (se suma al de su pasiva).',
  ] },
  { v: 'V7.4', f: '13-11-2026', n: [
    'Kiro, Pozo de arena: se quitan las 4 líneas del remolino que se juntaban en el centro.',
  ] },
  { v: 'V7.3', f: '13-11-2026', n: [
    'Menú: se quita el botón Sorpréndeme de Jugar con bots.',
  ] },
  { v: 'V7.2', f: '13-11-2026', n: [
    'Nuevo héroe: Golagore (Renegados), gigante de roca y magma con un hacha a dos manos.',
    'Golagore — Coraza de magma (pasiva): si golpea a 2 o más enemigos a la vez, gana un escudo de 20 por 4 s (se renueva, no se acumula) y su siguiente habilidad quema 25 en 2 s a cada enemigo que alcanza.',
    'Golagore — Embestida: corre en línea recta hasta 3,5 s, 20% más rápido; al chocar con un enemigo o un muro (o al volver a apretar) golpea delante: 50 de daño y 0,5 s aturdido a todos. Un aturdido la corta.',
    'Golagore — Hachazo: salta hacia un punto (no le afecta el control en el aire) y cae: 100 de daño en el área y 120 + 1,5 s aturdido en el centro.',
    'Golagore — Núcleo de magma (ulti): camina al 50%, recibe 60% menos de daño y frena 50% a los enemigos cerca; al volver a apretar (o si lo aturden o silencian) explota: 50 + 25 por segundo + el daño que guardó, repartido entre los enemigos dentro.',
    'Nuevo mapa: Volcán (1v1, 2v2 y 3v3). Un 20% más amplio, con rocas que frenan cuerpos y disparos (como el muro de Aldor), ríos de lava que no se cruzan caminando, círculos al noroeste y al sureste, y un jefe de lava al centro: el equipo que lo derrota gana +5 de vida por segundo y +5% de daño por 1 minuto.',
    'Menú inicial nuevo: cuatro puertas (Jugar online, Jugar con bots, Arena de entrenamiento y Aventura). En Jugar con bots eliges modo, mapa y draft con botones que se marcan al elegir, con una vista del mapa; Sorpréndeme elige modo y mapa al azar. En la sala online se elige el mapa.',
  ] },
  { v: 'V7.0', f: '13-11-2026', n: [
    'Nuevo héroe: Kiro (Errantes, asesino), espadachín del desierto con cimitarra y máscara.',
    'Kiro — Paso en falso (pasiva): 5% de esquivar por completo un ataque básico enemigo; tras esquivar, 3 s sin poder volver a hacerlo.',
    'Kiro — Corte del viento: hasta 3 carreras cortas (2 s para cada una) que hacen 45 a todos los que cruza y suman una acumulación; con 3, aturdido 1 s y 25 de daño extra. Los muros lo frenan.',
    'Kiro — Pozo de arena: arena movediza a sus pies por 4,5 s que daña y frena cada vez más (hasta 40%). Dentro, tras 0,8 s quieto se vuelve invisible; cada vez que se oculta, su siguiente básico hace +10 (hasta 3 por pozo).',
    'Kiro — Tormenta de arena (ulti): sus próximos 3 básicos (en 10 s) se potencian: +10 y lento; confusión 2,5 s (controles al revés); y un tornado de arena que arrastra, daña y al soltar deja 33% más lento.',
  ] },
  { v: 'V6.9', f: '12-11-2026', n: [
    'Aldor, Muralla de piedra: frena los disparos de las torretas, tanto las brasas de la torreta de Jürgen (aunque sea ulti) como los virotes de la torreta de Lire.',
  ] },
  { v: 'V6.8', f: '12-11-2026', n: [
    'Ora, Burbuja de marea: los disparos de invocaciones de ultis (las brasas de la torreta de Jürgen) ya no se reducen, como el resto de lo que viene de ultis. Las invocaciones que no son de ulti (la torreta de Lire, por ejemplo) sí se reducen. Lo que se dispara desde dentro de la burbuja también se reduce.',
    'Por la misma regla, las brasas de la torreta de Jürgen ahora atraviesan el muro de Aldor (todo lo de ultis lo atraviesa).',
  ] },
  { v: 'V6.7', f: '12-11-2026', n: [
    'Nuevo héroe: Ora (Errantes, control · apoyo), oráculo de las mareas. Básico: orbe de agua a distancia.',
    'Ora — Gotas suspendidas (pasiva): cada 3 básicos que aciertan, se cura 15 y cura 15 a un aliado cercano.',
    'Ora — Invocar ola: primero marcas dónde nace la ola y luego hacia dónde corre (2 s para elegir). A los enemigos: 70 de daño, los arrastra un poco y 33% más lentos por 3 s; a los aliados que toca: +25% de velocidad por 3 s.',
    'Ora — Burbuja de marea: se forma en 2 s a la vista de todos y dura 4,5 s. Los proyectiles enemigos que la cruzan hacen 50% menos de daño (no los de ultis). Al reventar cura 75 a los aliados dentro y hace 40 y 33% de lentitud a los enemigos dentro.',
    'Ora — Géiser (ulti): canaliza 0,5 s; luego, alrededor de Ora brotan géiseres por 6 s, cada vez más seguidos: 50 de daño, levantan 1,5 s y al caer 33% más lentos por 2 s.',
  ] },
  { v: 'V6.6', f: '12-11-2026', n: [
    'Aldor: indicador del empuje. Bajo el medidor del Temple hay 3 marcas que se llenan con cada básico que acierta (los golpes al aire no cuentan). Con las 3 llenas, el próximo básico que acierte empuja: las marcas laten y la cabeza del martillo brilla en verde.',
  ] },
  { v: 'V6.5', f: '12-11-2026', n: [
    'Aldor, Temple de enano: además del medidor, cada 4.º básico que golpea empuja un poco al enemigo (40). Mientras vuela no puede moverse y se le cortan las canalizaciones que se pueden cortar; no aturde, no silencia ni frena.',
    'Aldor: un enemigo empujado por Aldor que choca contra el borde del mapa o un muro (muro de Aldor, muro de Maidas, Arena de la estepa de Kazaro…) recibe 40 de daño y queda aturdido 1 s.',
    'Aldor, Eco de la montaña: cada eco empuja hacia afuera desde su centro a los enemigos que alcanza (100). Si dos ecos alcanzan a alguien, recibe los dos empujes.',
    'Legios, Escudo del juramento (rework): a los 0,5 s (nada lo corta ni frena) recibe 40% menos de daño de habilidades e invocaciones por 4 s; al terminar gana un escudo igual al daño que recibió en ese rato, ya reducido, por 4 s. Recarga +1 s.',
    'Legios, Por el Rey: los enemigos dentro ya no reciben +5% de daño. Ahora, cada 0,5 s cae una espada dorada donde está cada enemigo dentro del radio (héroes e invocaciones que se pueden dañar): si no se movió, 25 de daño y 10% más lento por 2 s (no se acumula, se renueva). El daño de las espadas también gana el +25% de la ulti.',
    'Tenebris, Siega: sigue rompiendo todos los escudos, también los de Zeal y Legios, y ahora también corta el Escudo del juramento.',
    'Jürgen: +3 de velocidad (110 → 113). Torreta de brasas: dura 7 s (antes 6,5).',
    'Vario, Armario: la atracción dura 4 s (antes 3,5).',
  ] },
  { v: 'V6.4', f: '12-11-2026', n: [
    'Zeal, Pozo de sangre: en un grupo, todos reciben las tres gotas (50, después 25 y después 10), una de cada una por pozo. Antes, si un enemigo ya llevaba gota cuando estallaba la de un vecino, se quedaba sin la de 25 o la de 10; ahora la gota nueva espera su turno y se pone cuando estalla la que lleva.',
  ] },
  { v: 'V6.3', f: '12-11-2026', n: [
    'Nuevo héroe: Legios (Aliados, tanque · apoyo), caballero de armadura negra y oro montado a caballo, con lanza (cuerpo a cuerpo).',
    'Legios — Juicio Real (pasiva): cuando lo golpea directamente una habilidad, cae una lanza de luz dorada sobre un enemigo al azar cerca: 25 de daño y 10% más lento por 2,5 s. Una vez cada 2,5 s.',
    'Legios — Carga de caballería: carga 3 s mientras se mueve y ataca; cada segundo suma +20% de velocidad y su siguiente básico gana +15 de daño, 1 s de silencio y −20% de velocidad (hasta 3 veces). El golpe cargado afecta también a los enemigos pegados al golpeado.',
    'Legios — Escudo del juramento: escudo de 75 por 4 s; si se rompe antes, estalla (50 de daño alrededor) y Legios recupera 50.',
    'Legios — Por el Rey (ulti): tras un aviso de 0,5 s, por 8 s los aliados en un gran radio alrededor de Legios ganan un escudo de 50, +25% de velocidad y +25% de daño; los enemigos dentro hacen 25% menos de daño y reciben 5% más.',
  ] },
  { v: 'V6.2', f: '11-11-2026', n: [
    'Zeal: la barra de la Sed arcana es más chica, va unos píxeles más abajo de los pies y con fondo tenue (ya no parece un hoyo negro bajo el modelo).',
  ] },
  { v: 'V6.1', f: '11-11-2026', n: [
    'Zeal, Sed arcana: hay que hacer los 100 de daño con habilidades en 15 s desde el primer golpe (si no, el conteo vuelve a cero). Tras curar o dar escudo, la pasiva se recarga 10 s. Nueva barra bajo los pies de Zeal: se llena en rojo con el daño hecho (parpadea en los últimos 3 s) y en gris mientras recarga.',
    'Zeal, Mano del infierno: la garra se dibuja aún más chica, al tamaño de la zona que golpea.',
    'Arreglado: al arrastrar con la Mano del infierno se teñía de rojo toda la pantalla (un efecto dejaba su transparencia puesta). Ningún efecto puede dejarla ya.',
    'Ash, Patada del fénix: el alcance y la apuntada mientras carga solo los ven Ash y sus aliados.',
  ] },
  { v: 'V6.0', f: '11-11-2026', n: [
    'Zeal, Pozo de sangre: cada pozo le pone la gota de 50 una sola vez a cada enemigo (antes, al estallar, quien seguía dentro recibía otra). Los contagios de otras gotas sí se pueden repetir.',
    'Zeal, Mano del infierno: la garra se dibuja más chica para que calce con la zona que golpea (el golpe no cambia).',
  ] },
  { v: 'V5.9', f: '11-11-2026', n: [
    'Nuevo héroe: Zeal (Renegados, magia · daño), mago vampírico. Básico: orbe de sangre a distancia 400.',
    'Zeal — Sed arcana (pasiva): cada 100 de daño con habilidades recupera 50 de vida; si eso lo pasa de su vida máxima, gana un escudo de 25.',
    'Zeal — Mano del infierno: una garra avanza hasta distancia media, espera y vuelve barriendo hacia donde la lanzaste: 75 de daño, arrastra y frena 25% por 2 s.',
    'Zeal — Pozo de sangre: marca el suelo, se llena 1,5 s a la vista de todos y se abre 4 s: frena 25% y pone gotas que estallan a los 2 s (50) y contagian a los cercanos (25, luego 10).',
    'Zeal — Festín de sangre (ulti): canaliza 1 s sin que nada lo detenga; él y los aliados cerca ganan escudo de 75 y por 5 s le quitan 8% de la vida máxima por segundo a los enemigos pegados. Al final, escudo del 25% de lo consumido.',
    'Aldor, Muralla de piedra: el muro sale 25% más lejos (130 → 163), con una roca más en cada punta curvada hacia Aldor; la onda abarca todo el largo del muro y hace 30 de daño (antes 25).',
  ] },
  { v: 'V5.8', f: '10-11-2026', n: [
    'Draft 3v3 con baneos: nuevo orden de 6 baneos y 6 picks — Azul ban, Rojo ban, Rojo ban, Azul pick, Rojo pick, Azul ban, Azul ban, Rojo ban, Rojo pick, Azul pick, Azul pick, Rojo pick.',
  ] },
  { v: 'V5.7', f: '10-11-2026', n: [
    'Fatum: ya no se dibuja el alcance verde de 600 mientras canaliza el Chaos. Jürgen: el rango de la torreta se ve solo con su borde (sin la grilla de relleno).',
    'Revancha: la partida nueva parte de cero. Se borran las cargas de pasivas, los efectos, los fuegos, las dagas en el piso y los contadores de la partida anterior.',
    'Shai: daño básico +2 (32 → 34).',
    'Fatum, Chaos: 4 meteoros (antes 3), radio +10% (60 → 66), caen más juntos (los círculos se tocan un poco) y las llamas duran 1,5 s más (2,5 → 4 s).',
    'Lire, Ascensión élfica: +1 carga (4 → 5 ráfagas). Las flechas de la ulti tienen un halo dorado para que resalten en el mapa.',
    'Aldor, Muro: ahora frena el disco de Gaia y las bolas de la 1.ª y 2.ª habilidad de Rasho (Trueno y Manos de rayo). Los rebotes no cruzan el muro, quien está pegado detrás ya no recibe golpes a través de la roca y un proyectil disparado pegado al muro no nace del otro lado.',
  ] },
  { v: 'V5.6', f: '09-11-2026', n: [
    'General: +0,2 s a la recarga de todos los ataques básicos y +1 s a la recarga de todas las habilidades, ultis incluidas (sobre los demás cambios).',
    'Nuevo: Arena de entrenamiento (sola o en sala). 6 muñecos que cuentan como héroes (3 juntos para probar rebotes) y muestran el daño de 10 s desde el primer golpe. Sin recargas; los jugadores no reciben daño pero sí control.',
    'Inicio: los retratos muestran una flecha de rendimiento según este parche (▲ mejorado, ▼ debilitado, = cambiado).',
    'PC: los cuerpo a cuerpo ya no ven el cono de alcance, solo una flecha hacia donde miran. Los de rango ven la línea de alcance al atacar.',
    'Vatrius: +5 de vida (370). Danza carmesí: se pega al enemigo golpeado aunque se mueva y siempre da los 4 golpes; solo se corta con la X. Estocada: cura 20 por héroe alcanzado (10 a la vuelta), sin necesitar gotas.',
    'Lei: Abanicos cruzados se apuntan hasta su alcance y vuelven hasta Lei. Abanicos al viento: +10 por básico (antes +15).',
    "Su'rulfar: vida 430. Maidas: vida 370. Trelgon: vida 440 y Escudo de musgo +4 s.",
    'Lire: nueva ulti, Ascensión élfica (4 ráfagas de 3 flechas que atraviesan muros y marcan).',
    'Monh: el símbolo del pecho ahora es una cruz suiza dorada.',
    'Jürgen: Mecha corta explica que recarga 1 cartucho. Torreta 25% más rápida. Marca sobre la cabeza cuando el próximo escopetazo es el potenciado. Lámpara: 25% de velocidad y 25% menos de daño.',
    'Aldor: el muro frena todo lo físico (básicos cuerpo a cuerpo, flechas, perdigones, abanicos, cartas, rocas, el hilo de Arácnida, todo lo de Gaia salvo el parpadeo y la ulti, la patada de Ash, la primera estocada de Vatrius); la magia, lo que vuela, los parpadeos y las ultis pasan. El orbe de Maidas estalla en el muro y el alma de Tenebris rebota. Ulti: +20 de daño a cada héroe por cada héroe enemigo extra en el mismo eco.',
    'Ash: Puños del fénix +15 (antes +20).',
    'Karilthal: esqueletos duran 15 s y cada trío ataca por turnos. Gólem dura 15 s.',
    'Fatum: nueva ulti Chaos. Se apunta como una línea (dónde empieza y hacia dónde va), canaliza 0,5 s y caen 3 meteoros, uno cada 0,72 s: 75 de daño, llamas 2,5 s, quemadura de 25 por segundo y 10% más lento.',
    'Shai: Manto de luz −2 s de recarga.' ] },
  { v: 'V5.5', f: '09-11-2026', n: [
    'Aldor — Eco de la montaña: canaliza 0,75 s (antes 1 s). Mientras canaliza, Aldor y sus aliados ven dónde caerán los 3 ecos; el rival no.' ] },
  { v: 'V5.4', f: '09-11-2026', n: [
    'Nuevo héroe: Aldor (Aliados), enano del martillo y «hermano» de Jürgen. Giro del martillo, Muralla de piedra, Eco de la montaña (ulti) y pasiva Temple de enano.',
  ] },
  { v: 'V5.3', f: '06-11-2026', n: [
    'Lei — Ojo del vendaval: cada golpe de la rueda (el impacto y cada uno de los 4 golpes por segundo mientras gira) frena 5% más al enemigo, acumulable sin tope propio. Se pierde 1 s después del último golpe. Sigue el tope general: nadie baja de 25% de su velocidad.' ] },
  { v: 'V5.2', f: '06-11-2026', n: [
    'Lei — Ojo del vendaval (rework): 1.ª vez se eleva 3 s quieta, nada la detiene, recibe 60% menos de daño y frena 33% a los enemigos a 150. 2.ª vez suelta una rueda celeste hacia donde apuntas, dentro del radio del lento: 125 de daño a cada enemigo que alcanza y queda girando 5 s haciendo 25 por segundo. 3.ª vez corta la levitación. Si no la sueltas, sale sola hacia el enemigo más cercano en el radio.' ] },
  { v: 'V5.1', f: '06-11-2026', n: [
    'Círculos neutrales: el Norte y el Sur ya no son la base de ningún equipo (borde dorado, sin color de equipo). Se tiñen del color de quien los toma.',
    'Para ganar hay que tener los dos círculos y 10 kills a la vez (30 en 3v3). Los bots van a los dos y defienden los que tienen.' ] },
  { v: 'V5.0', f: '05-11-2026', n: [
    'Círculos: los dos empiezan libres y cualquier equipo puede tomar cualquiera (o robárselo al otro). Para ganar hay que tener los dos tomados por tu equipo a la vez, junto con 10 kills (30 en 3v3). Antes el tuyo contaba como tuyo desde el inicio y bastaba con tomar el rival.' ] },
  { v: 'V4.8', f: '05-11-2026', n: [
    '3v3: para ganar se necesitan 30 kills (1v1 y 2v2 siguen con 10).',
    'Victoria por objetivo: hay que controlar los dos círculos a la vez (tomar el rival y no tener el tuyo en manos del enemigo) junto con las kills.' ] },
  { v: 'V4.7', f: '05-11-2026', n: [
    'Mapa: se quitó a The Cucko y los muros de su cámara.',
    'Círculos de captura: ahora están al norte (Azul) y al sur (Rojo) del mapa.',
    'Nuevo modo 3v3: contra bots (botón 3v3 en el inicio) y en salas online. Draft con baneos para 3v3: 4 baneos y 3 elecciones por equipo. Todos contra todos sigue con un máximo de 4.' ] },
  { v: 'V4.6', f: '05-11-2026', n: [
    'Vatrius — Estocada: la primera estocada recupera 20 de vida si daña a un enemigo con al menos una gota de sangre (una vez por estocada).',
    'Vatrius — Gotas de sangre: descripción corregida; solo las habilidades dejan gotas (de los básicos, solo el 3.º golpe de la Sed de sangre).' ] },
  { v: 'V4.5', f: '05-11-2026', n: [
    'Nueva heroína: Lei (Aliados). Abanicos cruzados, Abanicos al viento, Ojo del vendaval (ulti) y pasiva Flotar.',
    'Vatrius — Danza carmesí: ahora tiene alcance casi cuerpo a cuerpo (96, antes 450).',
    'Vatrius — Gotas de sangre: los ataques básicos ya no ponen gotas. Ponen una gota cada golpe de la Estocada (ida y vuelta), cada golpe de la Danza carmesí y solo el 3.º golpe de la Sed de sangre.' ] },
  { v: 'V4.4', f: '05-11-2026', n: [
    'Ataques básicos cuerpo a cuerpo: ahora golpean a un solo objetivo, el enemigo más cerca de donde apuntas (antes dañaban a todos en el arco). Incluye los Puños del fénix de Ash. Trelgon gigante sigue barriendo media vuelta.' ] },
  { v: 'V4.3', f: '05-11-2026', n: [
    'Vatrius — Gotas de sangre: cada instancia de daño de sus golpes y habilidades deja una gota (máx. 4). Las gotas siguen haciendo daño, pero ya no curan a Vatrius.',
    'Vatrius — Sed de sangre: 3 cargas (se ven sobre él) para sus próximos 3 ataques básicos en 6 s. Cada uno hace +5% de la vida actual del enemigo como daño adicional; el tercero cura a Vatrius lo mismo que el daño que hace. Ya no roba vida ni da golpe de sangre.',
    'Jürgen — Mecha corta: al activarla recupera al instante 1 carga del escopetazo.',
    'Jürgen — Torreta de brasas: Jürgen y sus aliados ven el rango de la torreta.' ] },
  { v: 'V4.2', f: '05-11-2026', n: [
    'Regeneración base: 10 de vida por segundo, pero solo tras 1,5 s sin recibir daño. Todas las ultis piden 10% más de daño para cargarse.',
    'Canalizaciones: mientras canalizas aparece la X; tocarla (o X / Esc en PC) cancela la canalización.',
    'Invisibles y en árboles: tus aliados te ven como te ves tú; el rival no ve tus números de daño ni de curación.',
    '1v1 por rondas: el mapa se limpia al empezar cada ronda (dagas clavadas, zonas, sellos).',
    'Selección de héroe: en el celular, las 3 casas en una sola franja y la ficha en dos columnas (habilidades a la derecha).',
    'Shai: Salto del juicio 85 de daño; tocando sin apuntar va al rango mínimo hacia el joystick (ya no busca al de menos vida). Pacto de sangre 10 de daño.',
    'Tenebris: Manto de sombras ahora da +10% de velocidad por cada héroe enemigo con 25% de vida o menos (con su status).',
    'Kazaro: 385 de vida; con la lanza en el aire, volver a presionar la entierra ahí (y luego puedes saltar).',
    'Arácnida: 380 de vida, velocidad 120; Atrapar presa aturde solo desde el 85% del alcance y recarga 17,5 s; Mordida 75 de daño inicial.',
    'Takichi: Sablazo canaliza 0,5 s y es 10% más angosto (también en la ulti).',
    'Driiar: el Embate ya no da inmunidad a control; el control no corta el giro en curso pero no deja volver a usarlo.',
    'Rasho: el Trueno vuelve a caer del cielo 1,5 s después sobre el mismo enemigo (mismo daño, lentitud y rebote). Recarga 11 s.',
    'Monh: Círculo dura 4 s; el Orbe explota al final de su recorrido; nueva ulti: canaliza 0,5 s, cura 200 en un radio y da 50 de escudo por 5 s a quien sobrepase su vida (la Siega lo rompe).',
    'Maidas: el Pulso de fuego quema en su trayecto; el Muro de hielo es 15% más largo y frena todos los proyectiles enemigos; el dragón ya no quita vida.',
    "Lire: 370 de vida; torretas duran 5 s. Su'rulfar: Lanzamiento de piedra aturde 1 s; Terremoto dura 5 s. Biteroi: 370 de vida.",
    'Vario: corazones laterales 20% más chicos; cada rival recibe un solo corazón (cuerpo a cuerpo, siempre el central); básico 25. Gaia: básico 13.',
    'Æthar: tocar el Impacto Rúnico sin apuntar pone el sello justo debajo de él.',
    'Nuevo héroe: Fatum (Renegados). Castigo (alma de fuego verde que carga y atraviesa), Pozo Maldito, Chaos (ulti) y pasiva Distancia maldita.',
    'Nuevo héroe: Jürgen (Aliados). Escopeta de perdigones, Mecha corta, Lámpara de mina, Torreta de brasas (ulti) y pasiva Cartucho doble.',
    'Nuevo héroe: Vatrius (Renegados). Estocada (con regreso), Sed de sangre, Danza carmesí (ulti) y pasiva Gotas de sangre.',
    'Gráficos: Biteroi bombardero loco con bomba en la mano, Lire con su pelo de elfa, Monh sanador de blanco con bordes rojos, sombrero de Maidas más grande, meteoros de Gaia más grandes, Pulso de fuego distinto al básico y baño de luz en la ulti de Monh.' ] },
  { v: 'V4.1', f: '05-11-2026', n: [
    'Nueva casa: Errantes (magos que no obedecen a nadie), con color magenta en el draft y la colección.',
    'Nuevo héroe: Vario, ilusionista de la máscara de sol y luna (Errantes · control). Encanto (corazones que atraen), Polvo de estrellas, Caja mágica (ulti) y pasiva Acto final.',
    'Nuevo héroe: Æthar, mago de runas celestes (Errantes · control y daño). Impacto Rúnico (sello oculto que aturde), Onda Rúnica, Vacío (ulti) y pasiva Resonancia rúnica.',
    'Todos los aturdimientos afectan al Gólem de Karilthal; las unidades aturdidas muestran estrellitas.' ] },
  { v: 'V4.0', f: '31-10-2026', n: [
    'Daño y curación «por segundo»: ahora es un golpe del total cada 1 s (antes se descontaba de a poquito como un medidor). Ej.: 25 por segundo durante 4 s = 4 golpes de 25.',
    'Aplica a quemaduras, maldiciones, veneno, Tótem de Gaia, Espíritu del Fénix, Pozo de la maldad y la arena de Kazaro. Cada fuente lleva su propio reloj y se suman entre sí.' ] },
  { v: 'V3.9', f: '31-10-2026', n: [
    'Sin empuje en los golpes del Gólem, la Torreta y el Mayhem (los choques entre cuerpos siguen igual).',
    'Su\'rulfar: cada golpe del Mayhem aturde 0,3 s (máximo 1 aturdimiento por segundo a cada enemigo). Quien juega Su\'rulfar ve sobre cada enemigo dos cuadritos que se rellenan: cuándo puede volver a golpearlo (rojo) y a aturdirlo (dorado).',
    'Lire: arreglo — la Torreta vuelve a tener 2 cargas (la recarga parte al poner la segunda) y máximo 2 activas.',
    'Driiar: vida 400 → 390.',
    'Tenebris: el Alma errante silencia 1,5 s (antes 2). Manto de sombras: +5% de velocidad por cada héroe enemigo maldito (por cualquier maldición).' ] },
  { v: 'V3.8', f: '31-10-2026', n: [
    'Kazaro: arreglo — durante la Llama de la estepa ya no gana +50% de daño en básicos y habilidades (otro resto de la ulti antigua). El fuego de la arena, los básicos y las habilidades se suman entre sí.' ] },
  { v: 'V3.7', f: '31-10-2026', n: [
    'Kazaro: arreglo — durante la Llama de la estepa, la Lanza y el Decimar ya no dejan Fuego azul (era un resto de la ulti antigua). El fuego azul de sus habilidades es solo visual; el daño de fuego azul viene solo de la arena.' ] },
  { v: 'V3.6', f: '31-10-2026', n: [
    'Los estados ahora corren todos a la vez: un silencio o aturdimiento más corto ya no acorta a uno más largo que ya estaba.',
    'Los daños en el tiempo de fuentes distintas se suman, cada uno con su duración (ej. Maldición + Alma errante, Puños + Patada de Ash). La misma fuente no se suma: se renueva (Puños del fénix, Pulso de fuego).' ] },
  { v: 'V3.5', f: '31-10-2026', n: [
    'Karilthal: la Maldición ahora es una nube morada y negra que avanza con él y tarda 1,5 s en llegar a todo su alcance. Maldice y silencia a cada enemigo que toca (una vez).' ] },
  { v: 'V3.4', f: '31-10-2026', n: [
    'Takichi: Sablazo 160 → 150 y 20% más angosto (también los cortes del ulti). La pasiva ya no baja recargas con los básicos (se mantiene la recarga a la mitad si el Sablazo mata).',
    'Driiar: Embate recarga 9 → 10 s y cura 25 una vez por giro que daña a un héroe. Nephilim regenera 10 de vida por segundo (antes 20).',
    'Ash: Patada del fénix recarga 15 s y deja 25% más lento por 2 s. Espíritu del Fénix ya no acelera recargas: cada héroe enemigo que muere dentro baja 3 s las habilidades 1 y 2.' ] },
  { v: 'V3.3', f: '31-10-2026', n: [
    'Celular: los avisos de muerte con caras son 20% más chicos y duran 10% menos.',
    'Celular: el selector para mirar a otro jugador al morir es 20% más chico.' ] },
  { v: 'V3.1', f: '31-10-2026', n: [
    'Nuevo héroe: Driiar (Aliados). Embate en 3 pasos, Tótem de Gaia, Nephilim (ulti) y pasiva Duelo del bosque.',
    'Nuevo héroe: Ash, luchador del fénix (Aliados). Puños del fénix, Patada del fénix (carga y salta), Espíritu del Fénix (ulti) y pasiva Piel de brasa (−10% de daño de ataques básicos).' ] },
  { v: 'V3.0', f: '30-10-2026', n: [
    'Los ataques básicos ya no empujan (cuerpo a cuerpo, proyectiles y bombas de Biteroi). Los choques entre personajes y los empujes de habilidades siguen igual.' ] },
  { v: 'V2.9', f: '30-10-2026', n: [
    'Tenebris: mientras canaliza la Siega, el corte gira hacia donde apuntas o hacia donde mueves el joystick (se puede pegar en cualquier dirección).',
    'Tenebris: la maldición del Alma errante también silencia los primeros 2 s.' ] },
  { v: 'V2.8', f: '30-10-2026', n: [
    'Tenebris: ataque básico 38 de daño (antes 33).' ] },
  { v: 'V2.7', f: '30-10-2026', n: [
    'Lentos: ahora se suman entre fuentes distintas (ej. Alma errante 20% + Pozo 25% = 45%). La misma fuente no se suma consigo misma. Cada lento corre su propia duración. Nadie baja del 25% de su velocidad.',
    'Tenebris: Pozo de la maldad deja 40% más lentos (antes 25%) y se canaliza en 1,5 s (antes 2).',
    'Tenebris: si un héroe enemigo muere dentro del Pozo, recupera 50 de vida.',
    'Tenebris: el ataque básico recarga 25% más lento.' ] },
  { v: 'V2.6', f: '30-10-2026', n: [
    'Nuevo héroe: Tenebris, la parca (Renegados · daño y control). 370 de vida, guadaña cuerpo a cuerpo.',
    'Manto de sombras (pasiva): 10% menos de daño mientras canaliza la Siega o el Pozo.',
    'Alma errante: un alma lenta que acelera y cruza el mapa de borde a borde; maldice al primer héroe que toca (20 por segundo y 20% más lento por 4 s). Si muere maldito, Tenebris recupera 25 de vida y el Alma vuelve a estar lista.',
    'Siega: canaliza 1 s y quita el 50% de la vida actual a los enemigos al frente; rompe escudos y recupera 75 de vida por héroe golpeado.',
    'Pozo de la maldad (ulti): canaliza 2 s, aparece en el punto apuntado y silencia 0,5 s; el pozo lo sigue 5 s (25 por segundo y 25% más lentos).',
  ] },
  { v: 'V2.5', f: '30-10-2026', n: [
    'Celular: el joystick ahora solo marca la dirección; apenas lo mueves corres al 100% (antes la velocidad dependía de cuánto alejabas el dedo y al atacar se perdía velocidad sin querer).' ] },
  { v: 'V2.4', f: '30-10-2026', n: [
    'Nueva letra general del juego: Jersey 10, pixelada y más clara (el 5 ya no parece una S).',
    'La letra viene dentro del juego: carga al instante, sin depender de internet.' ] },
  { v: 'V2.3', f: '30-10-2026', n: [
    'Las habilidades ya no tienen nivel 2: todas juegan siempre con sus números base.',
    'Fichas y Patch Notes muestran un solo valor por habilidad.' ] },
  { v: 'V2.2', f: '30-10-2026', n: [
    'Shai — rework del Secreto Templario: durante 1,7 s lanza 55 cuchillas mágicas en todas las direcciones, girando, hasta 137 de distancia.',
    'Puede moverse mientras lo usa: las cuchillas salen de donde esté.',
    'Cada cuchilla hace 18 de daño al primer enemigo que toca y se le queda clavada, o se clava en el piso al llegar al borde.',
    'A los 2 s vuelven volando hasta Shai (la siguen): repiten el daño al héroe donde estaban y dañan a los enemigos que cruzan.',
    'Mientras lo lanza, todos ven el alcance como un círculo rojizo que sigue a Shai.' ] },
  { v: 'V2.1', f: '30-10-2026', n: [
    'Nueva pantalla de selección: todo en una sola pantalla, sin bajar.',
    'A la izquierda, los retratos de los héroes separados por casa; a la derecha, la ficha completa del héroe que tocas.',
    'Botón «Fijar» (o «Banear» en el draft con baneos) para confirmar tu héroe después de leer su ficha.',
    'Abajo, los jugadores de cada equipo con lo que eligió cada uno.' ] },
  { v: 'V2.0 · ajuste de balance', f: '30-10-2026', n: [
    'Gaia: el Disco aturde 1 / 1,5 / 2 s (antes 1,5 / 2 / 2,5); el daño no cambia.',
    'Gaia: Paso celestial recarga 13 s (antes 12), deja lento 25% (antes 40%) y hace como máximo 100 de daño (antes 125).',
    'Aracnida: Festín cura 50 (antes 100).',
    'Aracnida: sobre su tela gana 15% de recarga, 15% menos de daño y 15% de velocidad (antes 20 / 20 / 15); la tela deja lentos 15% (antes 20%).',
    'Nuevo: botón Patch Notes en el inicio.' ] },
  { v: 'V2.0', f: '30-10-2026', n: [
    'Avisos de kill con la cara de cada héroe y los nombres en el color de su equipo.',
    'Shai: el alcance de su ulti ahora es un cono que ven todos los jugadores; las dagas vuelan 10% más rápido.',
    'Celular: el joystick solo funciona en la mitad izquierda de la pantalla.',
    'Celular: el botón para cancelar el apuntado está más lejos de los otros y los botones de ataque y habilidades son 5% más grandes.' ] },
  { v: 'V1.2 A', f: '30-10-2026', n: [
    'Shai pasa a la casa Renegados.',
    'Shai: solo su jugador ve el alcance del Salto del juicio.',
    'Colección con el color de cada casa y botón para ver la tabla de matchups.' ] },
  { v: 'V1.1 A', f: '30-10-2026', n: [
    'Nuevo héroe: Shai, asesina templaria (Salto del juicio, Manto de luz y Secreto Templario).',
    'Draft con baneos para 1v1 y 2v2, con lo elegido bien visible.',
    'Al morir puedes mirar la partida: sigue a un aliado o arrastra la cámara.',
    'Colección de héroes en el inicio y fichas de los héroes ya elegidos en el draft.',
    'La pausa permite salir al menú inicial. Reaparición más corta: 3, 6, 9 s.',
    'Arreglos: Rasho ya no queda tirado al morir y los botones apretados estando muerto ya no se disparan solos.' ] },
  { v: 'V1.0 A', f: '29-10-2026', n: [
    'Nuevo héroe: Gaia, diosa de la naturaleza (ráfaga, Disco que rebota, Paso celestial y Lluvia de estrellas).',
    'Draft por casas: Aliados y Renegados, con 3 minutos para elegir.',
    'Pausa y reinicio en partida.',
    'Guías de apuntado más transparentes y botón para cancelar el apuntado en el celular.' ] },
];
function abrirPatch() {
  $('patch-lista').innerHTML = PATCH_NOTES.map((p, i) => `<div class="pn${i === 0 ? ' nuevo' : ''}"><div class="pn-t"><b>${esc(p.v)}</b><small>${esc(p.f)}</small></div><ul>${p.n.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('');
  showScreen('scr-patch');
}
$('b-patch').onclick = abrirPatch;
$('b-patch-volver').onclick = () => showScreen('scr-home');
$('b-col-orden').onclick = cambiarOrden; $('b-col-orden').textContent = textoOrden();
// Seba (07-12): Redimir código (en Héroes) — desbloquea skins hasta cerrar el juego
$('b-col-codigo').onclick = () => {
  let ov = $('cod-ov');
  if (!ov) { ov = document.createElement('div'); ov.id = 'cod-ov'; ov.className = 'skin-ov'; document.body.appendChild(ov); ov.onclick = (e) => { if (e.target === ov) ov.hidden = true; }; }
  ov.innerHTML = `<div class="skin-caja panel"><div class="skin-t">Redimir código</div><div class="cod-fila"><input id="cod-in" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="20" placeholder="Código"><button class="btn small gold" id="cod-ok">Redimir</button></div><div class="cod-msg" id="cod-msg"></div><button class="btn small skin-x">Cerrar</button></div>`;
  const ir = () => {
    const c = $('cod-in').value.trim(), m = $('cod-msg'), lista = Object.prototype.hasOwnProperty.call(CODIGOS_SKIN, c) ? CODIGOS_SKIN[c] : null;
    if (usaServidor()) {   // cuentas-servidor: el código lo valida el servidor y la skin queda en la cuenta
      if (!srvListo()) { m.className = 'cod-msg mal'; m.textContent = TXT_ERR_SRV.cargando; return; }
      m.className = 'cod-msg'; m.textContent = '…';
      srv('canjearCodigo', c).then(x => { m.className = 'cod-msg ok'; const pr = x.premios || [], oro = pr.filter(p => p.tipo === 'oro').reduce((t, p) => t + (p.oro || 0), 0), otros = pr.filter(p => p.tipo !== 'oro'); m.textContent = [otros.length ? 'Desbloqueaste: ' + otros.map(p => p.tipo === 'skin' ? `${HEROES[p.heroe].nombre} ${(SKINS[p.heroe] || []).find(q => q.k === p.skin)?.nombre || p.skin}` : HEROES[p.heroe].nombre).join(', ') : '', oro ? `+${oro} de oro` : ''].filter(Boolean).join(' · '); if (oro) avisoCuenta(`+${oro} oro`); })   // V18.7: códigos de oro
        .catch(e => { m.className = 'cod-msg mal'; m.textContent = errSrv(e); if (e && e.codigo === 'sin_sesion') errorSrv(e); });
      return;
    }
    if (!lista) { m.className = 'cod-msg mal'; m.textContent = 'Código inválido'; return; }
    for (const [h, sk] of lista) { skinsLibres.add(h + ':' + sk); if (!CUENTA.skins.includes(h + ':' + sk)) CUENTA.skins.push(h + ':' + sk); } guardarCuenta();   // Seba (08-12): queda en la cuenta
    m.className = 'cod-msg ok'; m.textContent = 'Desbloqueaste: ' + lista.map(([h, sk]) => `${HEROES[h].nombre} ${SKINS[h].find(x => x.k === sk).nombre}`).join(', ');
  };
  $('cod-ok').onclick = ir; $('cod-in').onkeydown = (e) => { if (e.key === 'Enter') ir(); };
  ov.querySelector('.skin-x').onclick = () => { ov.hidden = true; };
  ov.hidden = false; setTimeout(() => $('cod-in').focus(), 30);
};
$('b-col-volver').onclick = () => { if (colDesdePerfil) { colDesdePerfil = false; abrirPerfil(); } else showScreen('scr-home'); };
$('col-grid').addEventListener('click', (e) => { const b = e.target.closest('[data-h]'); if (b) return abrirFicha(b.dataset.h); const c = e.target.closest('[data-casa]'); if (c) { colCasa = c.dataset.casa; renderColeccion(); return; } if (e.target.closest('[data-volver]')) { colCasa = null; renderColeccion(); } });
window.addEventListener('keydown', (e) => {
  if ((e.key === 'Escape' || ((e.key === 'p' || e.key === 'P') && !teclaPropia('p'))) && e.target.tagName !== 'INPUT' && S.game && isAuth()) pausar(!S.game.pausa);
});
$('b-create').onclick = createRoom;
$('b-join').onclick = joinRoom;
$('in-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') joinRoom(); });
$('in-code').addEventListener('input', (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, ''); });
$('b-share').onclick = share;
$('b-addbot').onclick = addBot;
$('b-start').onclick = empezarSala;

$('b-exit').onclick = leave;
$('b-leave').onclick = leave;
$('b-dr-salir').onclick = leave;   // Seba (07-12): salir desde el draft (online, tu lugar lo toma un bot)

$('in-name').value = lsGet('lola-nombre') || '';
const salaURL = new URLSearchParams(location.search).get('sala');
if (salaURL) {
  $('in-code').value = salaURL.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  toast('Escribe tu nombre y toca "Unirse"', true);
}
// renderParade();   // overhaul: el inicio ya no muestra la fila de retratos (están en Héroes)

if (document.fonts && document.fonts.load) {
  Promise.all([document.fonts.load('8px Silkscreen'), document.fonts.load('16px "Jersey LOLA"')])
    .then(() => { limpiarCacheTexto(); }).catch(() => {});
}

window.__lola = S;

// ------------------------------------------------------------ sonido (rama sonido, 28-10)
(() => {
  const desbloquear = () => sonido.desbloquear();
  for (const ev of ['pointerdown', 'touchend', 'keydown']) document.addEventListener(ev, desbloquear, { capture: true, passive: true });
  // Clic de botones de menú (los botones de combate tienen sus propios sonidos)
  document.addEventListener('pointerdown', (e) => {
    const b = e.target.closest && e.target.closest('button, .heroe, select');
    if (b && !b.classList.contains('act')) { sonido.desbloquear(); sonido.play(b.classList.contains('gold') ? 'uiOk' : 'ui'); }
  }, { capture: true });
  const btn = $('b-sonido');
  const pintar = () => { if (btn) btn.textContent = sonido.on ? 'Sonido: sí' : 'Sonido: no'; };
  if (btn) btn.onclick = () => { sonido.setOn(!sonido.on); pintar(); };
  pintar();
  window.addEventListener('keydown', (e) => {
    if ((e.key === 'm' || e.key === 'M') && !teclaPropia('m') && !e.shiftKey && e.target.tagName !== 'INPUT') { sonido.setOn(!sonido.on); pintar(); }
  });
})();

// Seba (28-11, V11.6): botón del inicio para traer la versión más reciente (salta la caché del navegador).
// Al abrir el inicio revisa en silencio si en el servidor hay una versión más nueva y lo avisa en el botón.
(function botonActualizar() {
  const b = document.getElementById('b-actualizar'); if (!b) return;
  const local = ((document.querySelector('.version') || {}).textContent || '').trim();
  const base = location.href.split('#')[0].split('?')[0];
  const enLinea = /^https?:/.test(location.protocol);
  if (enLinea) fetch(base + '?v=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => {
    const m = t.match(/class="sub version">(TREELINE V\d+(?:\.\d+)?)/); if (m && m[1] !== local) { b.textContent = 'Hay versión nueva'; b.classList.add('nueva'); }
  }).catch(() => {});
  b.addEventListener('click', async () => {
    b.disabled = true; b.textContent = 'Actualizando…';
    try { if ('caches' in window) for (const k of await caches.keys()) await caches.delete(k); } catch (e) {}
    try { if (navigator.serviceWorker) for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); } catch (e) {}
    if (enLinea) location.replace(base + '?v=' + Date.now()); else location.reload();
  });
})();



// ------------------------------------------------------------ Seba (08-12): Tutorial — al entrar por primera vez te pregunta si quieres probarlo; terminarlo regala a Rasho
const esPC = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
const nomHab = (i) => { const k = HEROES[HEROE_TUTORIAL].habs[i]; return (HABILIDADES[k] && HABILIDADES[k].nombre) || ''; };
const PASOS_TUTO = [   // Seba r4: un control a la vez, con texto que explica y una línea que va del cuadro al control
  { t: () => 'Moverse', x: () => esPC() ? 'Usa W A S D para moverte.' : 'A la izquierda encontrarás el joystick. Mantén el dedo y deslízalo para moverte.', el: 'joy', ok: (T, p) => T.x0 && Math.hypot(p.x - T.x0.x, p.y - T.x0.y) > 120 },
  { t: () => 'Ataque básico', x: () => `Este es tu ataque básico. ${HEROES[HEROE_TUTORIAL].nombre} ${TUTO_ATAQUE}. ${esPC() ? 'Haz clic' : 'Tócalo'} para atacar a un muñeco.`, el: 'b-atk', ok: (T) => T.basicos >= 2 },
  { t: () => 'Habilidad 1 · ' + nomHab(0), x: () => `Esta es tu habilidad 1. ${esPC() ? 'Apriétala' : 'Tócala'} para usarla.`, el: 'b-h0', ok: (T) => T.usados.has(0) },
  { t: () => 'Habilidad 2 · ' + nomHab(1), x: () => `Esta es tu habilidad 2. ${esPC() ? 'Apriétala' : 'Tócala'} para usarla.`, el: 'b-h1', ok: (T) => T.usados.has(1) },
  { t: () => 'Ulti · ' + nomHab(2), x: (T) => T.usados.has(2) ? `¡Ulti activa! Tus ataques básicos son ráfagas de flechas. Ataca 3 veces (${Math.min(3, T.basicosUlti || 0)}/3).` : `Esta es tu ulti, tu habilidad más fuerte. Se carga peleando; ahora está lista. ${esPC() ? 'Apriétala' : 'Tócala'} y después ataca 3 veces.`,
    el: (T) => T.usados.has(2) ? 'b-atk' : 'b-h2', ini: (T, p) => { p.ulti = 1; }, ok: (T) => T.usados.has(2) && (T.basicosUlti || 0) >= 3 },   // Seba r6: con la ulti activa hay que atacar 3 veces
];
function ventanaCuenta(html, botones) {   // ventana chica centrada (tutorial)
  let ov = $('cuenta-ov'); if (!ov) { ov = document.createElement('div'); ov.id = 'cuenta-ov'; ov.className = 'skin-ov'; document.body.appendChild(ov); }
  ov.innerHTML = `<div class="skin-caja panel cuenta-caja">${html}<div class="cuenta-bts">${botones.map((b, i) => `<button class="btn small${b.gold ? ' gold' : ''}" data-i="${i}">${esc(b.t)}</button>`).join('')}</div></div>`;
  ov.querySelectorAll('button[data-i]').forEach(b => { b.onclick = () => { ov.hidden = true; botones[+b.dataset.i].fn(); }; });
  ov.hidden = false;
}
function preguntarTutorial() {
  if (CUENTA.tutorial || S.phase) return;
  ventanaCuenta('<div class="skin-t">¿Quieres probar el tutorial?</div>', [
    { t: 'Ahora no', fn: () => { CUENTA.tutorial = 'saltado'; guardarCuenta(); botonTutorial(); if (usaServidor()) srv('marcarTutorial', 'saltado').catch(e => errorSrv(e)); } },
    { t: 'Empezar', gold: true, fn: startTutorial },
  ]);
}
function botonTutorial() {   // mientras no lo termines, queda un botón «Tutorial» abajo en el menú
  let b = $('b-tutorial');
  if (CUENTA.tutorial === 'hecho') { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('button'); b.className = 'btn small'; b.id = 'b-tutorial'; b.textContent = 'Tutorial'; b.onclick = startTutorial; const pie = document.querySelector('.menu-pie'); if (pie) pie.insertBefore(b, pie.firstChild); }
}
function startTutorial() {
  S.tutorial = { paso: 0, x0: null, basicos: 0, usados: new Set(), hecho: false }; document.body.classList.add('en-tutorial');   // Seba r6: en la pausa no se puede volver a elegir héroe
  startEntreno();
  const g = S.game, T = S.tutorial;
  const b0 = g.basicAttack.bind(g); g.basicAttack = (p, ...r) => { if (p && p.id === S.myId && S.tutorial === T && g.phase === 'combat') { T.basicos++; if (p.fx && p.fx.ascension && (p.cargas || 0) >= 1) T.basicosUlti = (T.basicosUlti || 0) + 1; } return b0(p, ...r); };
  const c0 = g.castAbility.bind(g); g.castAbility = (p, slot, ...r) => { const listo = p && p.cd && !(p.cd[slot + 1] > 0) && g.phase === 'combat'; const out = c0(p, slot, ...r); if (p && p.id === S.myId && S.tutorial === T && listo) T.usados.add(slot); return out; };   // cuenta si la apretó lista
  setTimeout(() => { if (S.tutorial === T && S.game === g && g.phase === 'draft') { act({ t: 'pick', key: HEROE_TUTORIAL }); } }, 300);
  clearInterval(S.tutoT); S.tutoT = setInterval(tutoTick, 150);
}
function limpiarTuto() { for (const id of ['tuto', 'tuto-linea', 'tuto-joy']) { const e = $(id); if (e) e.remove(); } document.body.classList.remove('en-tutorial', 'tuto-on', 'tp0', 'tp1', 'tp2', 'tp3', 'tp4'); }
function tutoTick() {
  const T = S.tutorial; let o = $('tuto');
  if (!T) { clearInterval(S.tutoT); limpiarTuto(); return; }
  if (!S.game || S.phase !== 'combat') { if (o) o.classList.add('hidden'); if ($('tuto-linea')) $('tuto-linea').style.display = 'none'; if ($('tuto-joy')) $('tuto-joy').hidden = true; if (!S.game) { S.tutorial = null; limpiarTuto(); } return; }
  const p = S.game.players.get(S.myId); if (!p) return;
  if (!o) {
    o = document.createElement('div'); o.id = 'tuto'; o.className = 'tuto panel';
    o.innerHTML = '<div class="tuto-cab"><span class="tuto-n"></span><b class="tuto-t"></b><button class="btn small" id="tuto-salir">Salir</button></div><p class="tuto-x"></p>';
    document.body.appendChild(o);
    $('tuto-salir').onclick = (e) => { e.stopPropagation(); salirTutorial(); };
    o.onclick = () => { T.manual = true; o.classList.toggle('abajo'); };   // Seba r6: tocar el cuadro lo achica o lo agranda
  }
  if (T.fin) {   // terminado y se quedó: apunta a la pausa, que es por donde se sale
    if (!T.vePausa || !$('scr-pausa').classList.contains('hidden')) { o.classList.add('hidden'); if ($('tuto-linea')) $('tuto-linea').style.display = 'none'; return; }
    $('b-pausa').classList.remove('hidden');
    mostrarPaso(o, T, 'pausa', '✓', 'Salir de la partida', 'Cuando quieras salir, toca la pausa.', 'b-pausa');
    return;
  }
  if (!T.x0) T.x0 = { x: p.x, y: p.y };
  const P = PASOS_TUTO[T.paso];
  if (P && !T.iniciado) { T.iniciado = true; if (P.ini) P.ini(T, p); }
  if (P && P.ok(T, p)) { T.paso++; T.iniciado = false; o.classList.add('bien'); setTimeout(() => o.classList.remove('bien'), 400); }
  if (T.paso >= PASOS_TUTO.length && !T.hecho) { T.hecho = true; terminarTutorial(); return; }
  const Q = PASOS_TUTO[Math.min(T.paso, PASOS_TUTO.length - 1)];
  document.body.classList.add('tuto-on'); for (let i = 0; i < 5; i++) document.body.classList.toggle('tp' + i, i === T.paso);   // solo se ven los controles ya explicados
  if (!$('scr-pausa').classList.contains('hidden')) { o.classList.add('hidden'); if ($('tuto-linea')) $('tuto-linea').style.display = 'none'; return; }   // con la pausa abierta no se muestra
  const elQ = typeof Q.el === 'function' ? Q.el(T) : Q.el;
  mostrarPaso(o, T, T.paso + '-' + elQ, `${Math.min(T.paso + 1, PASOS_TUTO.length)}/${PASOS_TUTO.length}`, Q.t(T), Q.x(T), elQ);   // al activar la ulti el cuadro se agranda de nuevo
}
function mostrarPaso(o, T, clave, n, titulo, texto, el) {   // Seba r5: cada paso aparece grande arriba unos segundos y después baja y se achica, para ver más
  if (T.clave !== clave) { T.clave = clave; T.desde = performance.now(); T.manual = false; o.classList.remove('abajo'); }
  if (!T.manual && performance.now() - T.desde > 2800) o.classList.add('abajo');   // Seba r6: grande 2,8 s (20% menos) y después se achica solo
  o.classList.remove('hidden');
  o.querySelector('.tuto-n').textContent = n; o.querySelector('.tuto-t').textContent = titulo; o.querySelector('.tuto-x').textContent = texto;
  lineaTuto(el);
}
function lineaTuto(id) {   // línea punteada que sale del cuadro y llega al control, con punta de flecha y un marco que late en el control
  let sv = $('tuto-linea');
  if (!sv) { sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.id = 'tuto-linea'; sv.setAttribute('class', 'tuto-linea'); sv.innerHTML = '<defs><marker id="tuto-punta" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L6 3L0 6z" fill="#ffd34d" stroke="#1a1424" stroke-width=".8"/></marker></defs><path class="tl-sombra"/><path class="tl"/><rect class="tl-marco"/>'; document.body.appendChild(sv); }
  let cj = $('tuto-joy');
  const el = id && $(id), joyEnUso = id === 'joy' && el && el.classList.contains('on');
  let r = el ? el.getBoundingClientRect() : null;
  if (id === 'joy' && !joyEnUso) {   // joystick de muestra (el de verdad aparece donde tocas)
    if (!cj) { cj = document.createElement('div'); cj.id = 'tuto-joy'; cj.className = 'tuto-joy'; cj.innerHTML = '<i></i>'; document.body.appendChild(cj); }
    cj.hidden = esPC(); r = { left: window.innerWidth * 0.2 - 56, top: window.innerHeight * 0.68 - 56, width: 112, height: 112 };
    Object.assign(cj.style, { left: r.left + 'px', top: r.top + 'px' });
  } else if (cj) cj.hidden = true;
  if (id === 'joy' && esPC()) { sv.style.display = 'none'; return; }
  if (!r || !r.width) { sv.style.display = 'none'; return; }
  sv.style.display = '';
  const box = $('tuto').getBoundingClientRect(), abajo = $('tuto').classList.contains('abajo'), x0 = box.left + box.width / 2, y0 = abajo ? box.top - 2 : box.bottom + 2;
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2, ang = Math.atan2(cy - y0, cx - x0), rad = Math.max(r.width, r.height) / 2 + 12;
  const x1 = cx - Math.cos(ang) * rad, y1 = cy - Math.sin(ang) * rad, mx = (x0 + x1) / 2, my = abajo ? Math.min(y0, y1) - 40 : Math.max(y0, (y0 + y1) / 2 - 30);
  const d = `M${x0} ${y0} Q${mx} ${my} ${x1} ${y1}`;
  sv.querySelector('.tl').setAttribute('d', d); sv.querySelector('.tl-sombra').setAttribute('d', d);
  const m = sv.querySelector('.tl-marco'); m.setAttribute('x', r.left - 6); m.setAttribute('y', r.top - 6); m.setAttribute('width', r.width + 12); m.setAttribute('height', r.height + 12);
}
function terminarTutorial() {   // Seba r5: al terminar pregunta si quieres salir o quedarte en la arena; la guía a la Colección sale al volver al menú
  const nuevo = !CUENTA.heroes.includes(PREMIO_TUTORIAL) && !HEROES_BASE.includes(PREMIO_TUTORIAL);
  if (nuevo) CUENTA.heroes.push(PREMIO_TUTORIAL);
  CUENTA.tutorial = 'hecho'; if (!TODO_LIBRE) CUENTA.guia = 'coleccion'; guardarCuenta(); botonTutorial();
  if (usaServidor()) srv('marcarTutorial', 'hecho').catch(e => errorSrv(e));   // el servidor entrega a Rasho
  const T = S.tutorial; if (T) T.fin = true;
  document.body.classList.remove('tuto-on', 'tp0', 'tp1', 'tp2', 'tp3', 'tp4');   // ya se ven todos los controles (también la pausa)
  if ($('tuto')) $('tuto').classList.add('hidden'); if ($('tuto-linea')) $('tuto-linea').style.display = 'none';
  if (S.game) S.game.pausa = true;
  ventanaCuenta('<div class="skin-t">¡Terminaste el tutorial!</div><div>¿Quieres salir o quedarte aquí?<br>Puedes salir cuando quieras.</div>', [
    { t: 'Quedarme', fn: () => { if (S.game) S.game.pausa = false; if (T) T.vePausa = true; } },
    { t: 'Salir', gold: true, fn: () => { if (S.game) S.game.pausa = false; salirTutorial(); } },
  ]);
}
function salirTutorial() { clearInterval(S.tutoT); limpiarTuto(); S.tutorial = null; $('scr-pausa').classList.add('hidden'); $('b-pausa').classList.add('hidden'); leave(); setTimeout(guiaMenu, 250); }
// Seba (08-12): guía del menú — después del tutorial te lleva a la Colección (hay que apretarla; lo demás queda bloqueado)
function guiaMenu() {   // Seba r3: se puede deslizar la pantalla; solo los toques fuera de Colección se frenan
  if (CUENTA.guia !== 'coleccion') return;
  const bt = $('b-coleccion'); if (!bt || $('scr-home').classList.contains('hidden')) return;
  let ov = $('guia-ov');
  if (!ov) {
    ov = document.createElement('div'); ov.id = 'guia-ov'; ov.className = 'guia-ov';
    ov.innerHTML = `<div class="guia-hueco"></div><div class="guia-msg panel"><img alt="" src="${retratoHeroe(PREMIO_TUTORIAL, 0, 4)}"><div><b>¡Gracias por completar el tutorial!</b><span>Desbloqueaste a ${esc(HEROES[PREMIO_TUTORIAL].nombre)}</span><span>Encuéntralo en Colección</span></div></div><div class="guia-flecha"></div>`;
    document.body.appendChild(ov);
    document.addEventListener('click', frenaGuia, true);
    window.addEventListener('resize', ubicarGuia); window.addEventListener('scroll', ubicarGuia, true);
  }
  bt.scrollIntoView({ block: 'center' });
  ubicarGuia(); setTimeout(ubicarGuia, 120);
}
function frenaGuia(e) { if (!$('guia-ov')) return; if (e.target.closest && e.target.closest('#b-coleccion')) return; e.stopPropagation(); e.preventDefault(); }
function ubicarGuia() {
  const ov = $('guia-ov'), bt = $('b-coleccion'); if (!ov || !bt) return;
  const r = bt.getBoundingClientRect(), h = ov.querySelector('.guia-hueco'), f = ov.querySelector('.guia-flecha'), msg = ov.querySelector('.guia-msg');
  Object.assign(h.style, { left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' });
  Object.assign(f.style, { left: r.left + r.width / 2 - 14 + 'px', top: r.top - 44 + 'px' });
  const mh = msg.offsetHeight || 90, arriba = r.top - 60 - mh;
  msg.style.top = (arriba >= 8 ? arriba : Math.min(window.innerHeight - mh - 8, r.bottom + 16)) + 'px';   // si no cabe arriba, va abajo
}
function cerrarGuia() {
  const ov = $('guia-ov'); if (!ov) return;
  ov.remove(); window.removeEventListener('resize', ubicarGuia); window.removeEventListener('scroll', ubicarGuia, true); document.removeEventListener('click', frenaGuia, true);
  CUENTA.guia = 'hecho'; guardarCuenta();
  if (usaServidor()) srv('marcarGuia', 'hecho').catch(e => console.warn(e));
  setTimeout(() => { colCasa = grupoDe(PREMIO_TUTORIAL); renderColeccion(); const b = document.querySelector(`#col-grid [data-h="${PREMIO_TUTORIAL}"]`); if (b) { b.classList.add('nuevo'); b.scrollIntoView({ block: 'center' }); setTimeout(() => b.classList.remove('nuevo'), 4000); } }, 50);   // Rasho brilla un momento
}
setTimeout(() => { botonTutorial(); if (CON_SERVIDOR) return; if (!CUENTA.tutorial) preguntarTutorial(); else if (CUENTA.guia === 'coleccion') guiaMenu(); }, 700);   // con cuenta: espera a cargar el progreso   // si cerró el juego a mitad de la guía, sigue
</script>

<script>
// Seba (09-12): textos de héroes en inglés (generado; ver docs/traduccion.md).
// TEXTOS_EN: rol y descripción por héroe (H.), nombre y descripción por habilidad (A.) y pasiva (P.); las descripciones usan los mismos números del juego.
// PLANTILLAS_EN: descripciones que el juego arma con parches; se traducen tomando los números del texto en español (si el texto cambia, queda en español).
const fmtNE = (v) => fmtN(v).replace(',', '.');
const DISTE = (d) => ({ 'muy corta': 'very short range', corta: 'short range', media: 'medium range', larga: 'long range' })[DIST(d)] || DIST(d);
const RADIOE = (r) => ({ 'pequeño': 'small', mediano: 'medium', grande: 'large' })[RADIO(r)] || RADIO(r);
const TEXTOS_EN = {
  // Seba (24-12): los héroes que venían solo en LOLASAVE (traducción de Claude)
  'H.henrik': { rol: `Control · inventor`, desc: `Inventor with a robotic arm that fires yellow bolts. Sends out Butler, his robot helper, plants drones that chain his rivals and wraps himself in an electric storm.` },
  'H.buki': { rol: `Support · tanuki`, desc: `Traveling tanuki with a rice hat. Spins leaves around him, plants trees that hide his allies and drop apples, and puts rivals to sleep with poisoned darts.` },
  'H.anya': { rol: `Control · ice`, desc: `Ice mage. Cuts with shards, raises ice spikes and freezes anyone who stays in her blizzard. A Mini Yeti fights by her side.` },
  'H.clare': { rol: `Magic · grimoire`, desc: `Grimoire mage. Releases spirits that chase her enemies, calls down magic bolts and throws a sphere that drags everyone toward its center.` },
  'H.parts': { rol: `Tank · stitched parts`, desc: `A tank stitched together from all kinds of parts. Covers himself with two shields that burst when broken, drags himself with his hook and swallows a hero to heal or squeeze them.` },
  'A.butlerHenrik': { nombre: `Butler`, desc: () => { const h = HABILIDADES.butlerHenrik; return `You summon Butler, your robot helper (${h.vida} health, ${fmtNE(h.dur)} s). He chases nearby enemies and shoots them (${h.dano} damage); every ${fmtNE(h.rayoCada)} s he fires a bolt at one: ${h.rayo} damage and ${Math.round(h.lento * 100)}% slower for ${fmtNE(h.lentoDur)} s.`; } },
  'A.dronHenrik': { nombre: `Anchor Drone`, desc: () => { const h = HABILIDADES.dronHenrik; return `You plant a drone (${DISTE(h.alcance)}) that arms in ${fmtNE(h.arma)} s. Enemies in its ${RADIOE(h.radio)} radius are linked by a cable for ${fmtNE(h.dur)} s and take ${Math.round(h.amp * 100)}% more damage. If they leave the radius: ${h.dano} damage and stunned for ${fmtNE(h.aturde)} s.`; } },
  'A.tormentaHenrik': { nombre: `Storm`, desc: () => { const h = HABILIDADES.tormentaHenrik; return `You surround yourself with an electric storm for ${fmtNE(h.dur)} s that grows every second up to a ${RADIOE(h.r1)} radius. Every ${fmtNE(h.cada)} s it deals ${fmtNE(h.dano0)} damage to enemies inside (+${fmtNE(h.danoMas)} per second) and gives you ${Math.round(h.vel0 * 100)}% speed (+${Math.round(h.velMas * 100)}% per second).`; } },
  'A.vientoBuki': { nombre: `Leaf Dance`, desc: () => { const h = HABILIDADES.vientoBuki; return `${h.hojas} leaves spin around you for ${fmtNE(h.dur)} s. Each leaf that touches an enemy deals ${h.dano} damage and makes them ${Math.round(h.lento * 100)}% slower for ${fmtNE(h.lentoDur)} s; an ally is healed ${h.cura} and gains +${Math.round(h.vel * 100)}% speed. The leaf is spent on touch.`; } },
  'A.arbolBuki': { nombre: `Fruit Tree`, desc: () => { const h = HABILIDADES.arbolBuki; return `You plant a tree (${DISTE(h.alcance)}) that lasts the whole match (2 in a row, then ${h.cd} s cooldown): under it your allies are invisible. For its first ${h.frutos} s it drops an apple every ${fmtNE(h.cada)} s (${fmtNE(h.manzanaDur)} s on the ground): it heals ${h.cura} and your next basic attack deals +${h.extra} (they stack). An enemy who steps on it for ${fmtNE(h.pisar)} s breaks it.`; } },
  'A.suenoBuki': { nombre: `Sleep Darts`, desc: () => { const h = HABILIDADES.suenoBuki; return `You load ${h.dardos} poisoned darts into your next basic attacks (${h.dura} s to use them). The enemy hero hit falls asleep for ${fmtNE(h.sueno)} s and takes ${h.dps} damage per second for ${fmtNE(h.venenoDur)} s. If another ally damages them, they wake up and take ${h.despierta} more damage.`; } },
  'A.esquirlasAnya': { nombre: `Ice Shards`, desc: () => { const h = HABILIDADES.esquirlasAnya; return `You fire ${h.n} ice shards in a fan (${DISTE(h.alcance)}): ${h.dano} damage each. They mark the enemy for ${h.marca} s: if you hit them with a basic attack, they are ${Math.round(h.lento * 100)}% slower for ${fmtNE(h.lentoDur)} s and ${h.fragmentos} ice fragments fly out, dealing ${h.fragDano} damage to nearby enemies.`; } },
  'A.hieloAnya': { nombre: `Ice Spikes`, desc: () => { const h = HABILIDADES.hieloAnya; return `You mark a zone with a ${RADIOE(h.radio)} radius (${DISTE(h.alcance)}). After ${fmtNE(h.espera)} s ice rises and grows twice, once every ${fmtNE(h.entre)} s: ${h.dano} damage each time, and the last one stuns for ${fmtNE(h.aturde)} s.`; } },
  'A.ventiscaAnya': { nombre: `Blizzard`, desc: () => { const h = HABILIDADES.ventiscaAnya; return `Standing still, you channel for up to ${h.dur} s a blizzard with a ${RADIOE(h.radio)} radius (${DISTE(h.alcance)}); it is cut short if you are stunned or silenced. Enemies inside take ${h.dano * 10} damage per second and are ${Math.round(h.lento * 100)}% slower. Whoever spends ${fmtNE(h.congela)} s inside is frozen until it ends and takes ${h.danoCongelado * 10} damage per second.`; } },
  'A.espiritusClare': { nombre: `Grimoire Spirits`, desc: () => { const h = HABILIDADES.espiritusClare; return `You channel for ${fmtNE(h.canal)} s standing still (cut short if you are stunned or silenced) and ${h.n} spirits come out and stay with you until used. When an enemy comes within ${DISTE(h.radio)}, they go out one at a time: ${h.dano} damage. If a spirit kills, one returns.`; } },
  'A.rayoClare': { nombre: `Arcane Bolt`, desc: () => { const h = HABILIDADES.rayoClare; return `You mark a zone with a ${RADIOE(h.radio)} radius (${DISTE(h.alcance)}). After ${fmtNE(h.espera)} s a magic bolt falls: ${h.dano} damage and ${Math.round(h.lento * 100)}% slower for ${fmtNE(h.lentoDur)} s.`; } },
  'A.esferaClare': { nombre: `Arcane Sphere`, desc: () => { const h = HABILIDADES.esferaClare; return `You channel for ${fmtNE(h.canal)} s standing still (cut short if you are stunned or silenced) and throw a slow sphere (${DISTE(h.alcance)}). It drags nearby enemies toward its center, harder the closer they are: ${h.danoArrastre} damage the first time. At the end it bursts in a ${RADIOE(h.radio)} radius: ${h.dano} damage and a ${fmtNE(h.aturde)} s stun. The burst stays for ${fmtNE(h.queda)} s and hits anyone who touches it.`; } },
  'A.escudosParts': { nombre: `Double Patch`, desc: () => { const h = HABILIDADES.escudosParts; return `You channel for ${fmtNE(h.canal)} s and cover yourself with 2 shields of ${h.escudo} for ${h.dur} s: one stops basic attacks and summons, the other stops abilities. Each shield that gets broken bursts: ${h.dano} damage around you (${RADIOE(h.radio)} radius).`; } },
  'A.ganchoParts': { nombre: `Hook`, desc: () => { const h = HABILIDADES.ganchoParts; return `You throw a hook (${DISTE(h.alcance)}). If it catches a hero, a summon, a rock or a tree, you drag yourself there. Enemies you hook or pass through take ${h.dano} damage and are ${Math.round(h.lento * 100)}% slower for ${fmtNE(h.lentoDur)} s. On arrival you stun enemies in a ${RADIOE(h.radio)} radius for ${fmtNE(h.aturde)} s.`; } },
  'A.lenguaParts': { nombre: `Swallow`, desc: () => { const h = HABILIDADES.lenguaParts; return `You shoot out your tongue (${DISTE(h.alcance)}) and swallow the first hero you touch for ${fmtNE(h.dur)} s (press again to spit them out sooner). An ally heals ${h.cura} per second; an enemy loses ${h.drena} per second and you heal the same. Spitting them out deals ${h.escupe} damage where they land (to the enemy too) and makes enemies ${Math.round(h.lento * 100)}% slower for ${fmtNE(h.lentoDur)} s. If you spit before ${fmtNE(h.temprano)} s: ${h.escupeT} damage and ${Math.round(h.lentoT * 100)}%.`; } },
  'P.yetiAnya': { nombre: `Mini Yeti` }, 'P.partesParts': { nombre: `Reassembly` },
  'P.portalesHenrik': { nombre: `Portals`, desc: `Button 4 (once per match): you place 2 portals, at most long range from each other. Your allies stand in one for 1.25 s and all appear together in the other. After each trip they stop working for 8 s.` },
  'P.hojasBuki': { nombre: `Healing Leaves`, desc: `Whenever you hit an enemy with an ability you leave a leaf on the ground. Your allies (not you) recover 10 health when they step on it.` },
  'P.brasasBiteroi': { nombre: `Flammable Mix`, desc: `Every 4th bomb of your basic attack leaves fire on the ground for 2 s: it burns anyone who stays in it for 20 damage.` },
  'P.grimorioClare': { nombre: `Living Grimoire`, desc: `When an enemy ability damages you, you gain 1 spirit (5 at most). Once every 15 s.` },
  'H.beast': { rol: `Tank / initiator`, desc: `A beast with lots of health: rolls in and stuns with rocks.` },
  'H.lire': { rol: `Damage`, desc: `Elven archer of the forest. High ranged damage; heals under the trees.` },
  'H.nigromante': { rol: `Magic · summoner`, desc: `A warlock who raises the dead: skeletons, curses and a golem.` },
  'H.maidas': { rol: `Magic · damage`, desc: `Royal mage: fire, ice walls and a dragon that comes at a price.` },
  'H.monh': { rol: `Healer`, desc: `Wandering healer, a priest without a religion. Keeps the team alive with healing circles and orbs.` },
  'H.biteroi': { rol: `Damage · control`, desc: `A bald scientist scorched by his own inventions: bombs wherever he aims, a jetpack that leaves a trail of explosions, hidden mines and a blast that doesn't even spare himself.` },
  'H.rasho': { rol: `Damage · magic`, desc: `God of thunder floating on a storm cloud. Slows with lightning that bounces between enemies.` },
  'H.takichi': { rol: `Assassin`, desc: `A grim wandering samurai. Strikes in with a slash, vanishes in smoke and punishes the badly positioned.` },
  'H.aracnida': { rol: `Control`, desc: `Spider-woman huntress: catches her prey with silk, drags it to her feet and finishes it with venom.` },
  'H.kazaro': { rol: `Fighter`, desc: `Nomad lancer with blue tattoos. Throws his spear and leaps after it, spins unstoppably and traps his prey in an arena of blue fire.` },
  'H.trelgon': { rol: `Tank · control`, desc: `Forest troll with a tree-trunk club. Stuns with his club, shields his allies with moss and grows into a giant that takes root.` },
  'H.gaia': { rol: `Control · damage`, desc: `Goddess of nature floating on her dress. Chains stuns with her disc, crosses between planes and makes stars rain down.` },
  'H.vatrius': { rol: `Duelist · assassin`, desc: `White-haired vampire swordsman with a silver rapier. Marks his prey with drops of blood and feeds on them.` },
  'H.jurgen': { rol: `Builder · support`, desc: `Red-bearded dwarf engineer with forge goggles. Fills anyone who gets close with buckshot, shields himself with dynamite, lights up his allies with his lamp and plants an ember turret.` },
  'H.fatum': { rol: `Damage · control`, desc: `Crypt warlock with a purple hood and a skull on his shoulder. Punishes with green-fire souls, stuns with a cursed pit and unleashes Chaos.` },
  'H.aethar': { rol: `Control · damage`, desc: `Brown-hooded mage surrounded by sky-blue runes. Lays invisible seals, weakens with his wave and opens the Void over his enemies.` },
  'H.pippin': { rol: `Illusionist · bandit`, desc: `A magical bandit made of shadow, with glowing golden eyes. Marks his rivals with coin bags, leaves copies that turn into golden statues and gathers coins that make every hit stronger.` },
  'H.vario': { rol: `Control`, desc: `Illusionist with a sun-and-moon mask. Charms with hearts, leaves a trail of stardust and opens a magic box that swallows his rivals.` },
  'H.kiro': { rol: `Assassin`, desc: `Red-haired desert warrior with a curved scimitar. Moves like the wind between slashes, hides in the sand and unleashes the storm.` },
  'H.golagore': { rol: `Tank / berserker`, desc: `Berserker golem from hell, made of rock and armor with magma inside. Slow and very heavy: charges, winds up an axe blow that stuns and plants himself like a fortress that returns damage.` },
  'H.bambaa': { rol: `Control · curses`, desc: `Ancestral witch and curse collector, with her crow and her bone staff. Sows voodoo dolls, releases smoke skulls and raises a totem that punishes anyone who uses magic.` },
  'H.smok': { rol: `Trickery · shadows`, desc: `A humanoid shadow made of smoke; only his eyes can be seen. Sinks into the ground leaving a clone, wraps his enemies in silencing clouds and brings the dusk, where no one sees past their own hands.` },
  'H.rin': { rol: `Fencer · fast`, desc: `A young, radiant fencer, quick as a flash. Her magenta light rapier jumps from mark to mark, raises spirit swords and spins in a dance that bursts around her.` },
  'H.zinro': { rol: `Hunter · falconer`, desc: `Hunter of the frozen mountains. Ties up his prey with bolas, sends his falcon to watch from the sky and fills the ground with traps.` },
  'H.xerxius': { rol: `Mage · nature`, desc: `Old druid mage of the forest. His golden-gem staff channels green runes that burst, entangle and sweep the whole map.` },
  'H.ann': { rol: `Duelist · umbrella`, desc: `A violet-eyed girl who fights with her umbrella: strikes, fires bursts, shields herself from projectiles and leaps under a rain of sparks.` },
  'H.kaio': { rol: `Brawler · fast`, desc: `A young brawler who fights bare-fisted, his fists wrapped in swirls of sky-blue and golden energy. Fast, he chains stunning blows and finishes with a knockout hook.` },
  'H.bipper': { rol: `Pilot · two lives`, desc: `A dwarf mage piloting a rusty stone robot. The robot punches, fires missiles and plants antennas; if it breaks, Bipper keeps going on foot with bursts of sparks until he gets it back.` },
  'H.argus': { rol: `Mage · mobility`, desc: `A young, powerful mage in a black suit trimmed with purple and gold. His wand draws sky-blue runes: he leaps in surrounded by runes, channels a beam and becomes an energy ball that crosses the field.` },
  'H.juice': { rol: `Poison · zone`, desc: `A pale, intoxicated humanoid with a gas mask and tubes dripping green poison. Walks wrapped in gas, bursts flasks where his rivals stood and infects whole teams with a dart.` },
  'H.zeek': { rol: `Fire · bruiser`, desc: `A fire-breathing carnival clown. Rolls wrapped in flames, raises fire columns and, when he puffs up, spits a stream that doesn't stop for three seconds. His fireballs leave oil behind.` },
  'H.nymora': { rol: `Support · control`, desc: `Fairy of the cursed forest. Swaps places with whoever her spell reaches, bonds with a hero to heal or punish around them and raises an energy wall that nothing gets through.` },
  'H.miller': { rol: `Marksman · control`, desc: `A sheriff in a black coat with a silver revolver. Rolls while shooting everyone in range, stuns or confuses with his grenade and, standing still, aims three shots that don't forgive.` },
  'H.ton': { rol: `Fighter · support`, desc: `Drunken master. Drinks to heal and shoot off, rolls barrels that spill wine on the ground and rains bottles on friends and foes.` },
  'H.arkion': { rol: `Tank · control`, desc: `Infernal warlord. Covers himself with a shield, sets the ground on fire as he walks and forces his enemies to come hit him while lightning returns every blow.` },
  'H.ikik': { rol: `Fighter · attrition`, desc: `The rat king. Marks his enemies with staff blows, crushes them with a hammer strike, digs tunnels that leave rats and leaps on his scepter. When he falls, he breaks into rats that can bring him back to life.` },
  'H.hamsa': { rol: `Mage · explorer`, desc: `Young explorer mage. Fires quick bolts from his glove, throws an orb he can jump to and a beam that crosses the whole map.` },
  'H.maya': { rol: `Support · control`, desc: `Adventurer mage with very long sleeves. Sends her ghostly copy to heal an ally, stuns with the shards of her teapot and fills the map with enchanted vases.` },
  'H.ronin': { rol: `Fighter · duelist`, desc: `Infernal soldier. Raises hellish spikes, drags with his whip and locks an enemy in a duel inside his demonic arena.` },
  'H.reuk': { rol: `Fighter · swordsman`, desc: `Wandering swordsman with a sword bigger than himself. Advances with heavy blows, traps his rivals in a circle that silences them and chains cuts that cross the field.` },
  'H.azka': { rol: `Swordswoman · iaido`, desc: `Wandering swordswoman who runs with her katana sheathed and draws it in the blink of an eye. Cuts in a line and cuts again, leaves copies that plant seals when they fall, and fills the field with petals that hide slashes.` },
  'H.hazak': { rol: `Warrior · two scimitars`, desc: `Dune warrior whose torso is covered in red tattoos that light up in battle. Spins with his two scimitars, refuses to die when his blood boils and throws them like wheels that always return to his hand.` },
  'H.eliza': { rol: `Sorceress · control`, desc: `A young, elegant sorceress who left the castle and lives in the city. She uses the night and the stars: drops orbs from the sky, throws a stunning star boomerang and wraps her group in darkness.` },
  'H.om': { rol: `Guardian · tank`, desc: `Stone guardian of an ancient pyramid, with a feather crest and gold and turquoise ornaments. Sacrifices himself to heal his allies, plants a fire-spitting totem and traps his enemies between walls.` },
  'H.ora': { rol: `Control · support`, desc: `Oracle of the tides: elegant, serene and powerful. Controls water with her hands: waves that drag, bubbles that protect and geysers that lift her enemies.` },
  'H.legios': { rol: `Tank · support`, desc: `The King's knight in black and gold armor, on horseback with a lance. Charges the enemy, holds with his shield and blesses his allies with golden light.` },
  'H.zeal': { rol: `Magic · damage`, desc: `Vampiric mage with a red cape and a white shirt. Drags with a hand from hell, sows pools of blood and feeds on all the damage he deals.` },
  'H.aldor': { rol: `Offensive tank`, desc: `A braided-beard dwarf with a hammer taller than himself. Spins it, raises stone walls and makes the ground shake with its echoes.` },
  'H.lei': { rol: `Damage · combat`, desc: `Fan warrior with a black ponytail and a mask. Throws them in crossing curves, slows her prey from afar and rises into the eye of the gale.` },
  'H.ash': { rol: `Damage · fighter`, desc: `A fighter with flaming hair who fights with the power of the phoenix: fire fists, a flying kick and the phoenix spirit at his side.` },
  'H.driiar': { rol: `Fighter · sustain`, desc: `Old fey druid with a halberd and nature magic. In his ult he transforms into Nephilim, a red-winged half-angel.` },
  'H.tenebris': { rol: `Damage · control`, desc: `The reaper: black hood, flickering eyes and a scythe. Curses with wandering souls, reaps half of a life and falls on his prey in a pit of souls.` },
  'H.shai': { rol: `Assassin`, desc: `Templar assassin in black with a long dagger. Appears behind her prey, covers herself with a mantle of light and fills it with magic daggers.` },
  'A.lanzaPiedra': { nombre: `Rock Throw`, desc: (n) => `You throw a rock in a straight line: ${fmtNE(n.dano)} damage and ${fmtNE(n.aturde)} s of stun to the first enemy.` },
  'A.terremoto': { nombre: `Earthquake`, desc: (n) => `For ${n.dur} s, every long stride fires 4 rocks around you (alternating between the four sides and the diagonals): ${n.dano} damage, ${n.danoInv} to summons.` },
  'A.mayhem': { nombre: `Mayhem`, desc: (n) => `You curl up and roll for ${n.dur} s with +30% speed. Every enemy you run over takes ${n.dano} damage, is ${Math.round(n.lento * 100)}% slower and stunned for ${fmtNE(n.aturde)} s (you can damage them again every ${fmtNE(n.cada)} s and stun them once per second). While rolling you can't use abilities.` },
  'A.torreta': { nombre: `Turret`, desc: (n) => `You set up an indestructible turret at your feet that shoots at your pace for ${n.dur} s: ${fmtNE(n.dano)} per arrow. You have 2 charges, which come back together 15 s after spending the second one. Up to 2 turrets at a time.` },
  'A.fuga': { nombre: `Escape`, desc: (n) => `For ${fmtNE(n.dur)} s you gain ${Math.round(n.pct * 100)}% movement and attack speed (your turrets also shoot faster).` },
  'A.tiroBosque': { nombre: `Forest Shot`, desc: (n) => `An arrow that chases heroes (ignores summons): ${n.dano} damage and 3 bounces, each 25% weaker (${Math.round(n.dano * 0.75)}, ${Math.round(n.dano * 0.5625)}, ${Math.round(n.dano * 0.421875)}). If no other enemy is nearby, it returns to the same one. Each hit leaves «Lire's Mark» for ${n.marcaDur} s: the target takes ${Math.round(n.marca * 100)}% more damage from all sources.` },
  'A.esqueletos': { nombre: `Summon Skeletons`, desc: (n) => `You summon ${n.cant} skeletons for ${n.dur} s (${n.vida} health, ${fmtNE(n.dano)} damage, 2.5 attacks per second). Up to ${n.max} at a time.` },
  'A.maldicion': { nombre: `Curse`, desc: (n) => `You release a cloud that follows you and opens over ${fmtNE(HABILIDADES.maldicion.expande)} s up to a ${RADIOE(HABILIDADES.maldicion.radio)} radius. Enemies it touches are cursed: ${fmtNE(n.dps)} damage per second for ${n.dur} s and silenced for ${fmtNE(n.silencio)} s (silence interrupts channels).` },
  'A.golem': { nombre: `Summon Golem`, desc: (n) => `You summon a golem with ${n.vida} health for ${n.dur} s. It strikes an area every 1.5 s (${fmtNE(n.dano)} damage) and heals you 25 for each hero it hits.` },
  'A.pulso': { nombre: `Fire Pulse`, desc: (n) => `You throw an orb that burns the enemies it touches on its way and bursts where you aim: ${fmtNE(n.dano)} area damage and a burn of ${fmtNE(n.dps)} per second for ${n.quema} s (doesn't stack).` },
  'A.muro': { nombre: `Ice Wall`, desc: (n) => `You raise an ice wall 3.5 bodies long, with ${n.vida} health, for ${n.dur} s. It stops enemies and all their projectiles; your shots go through it. If it's broken, its cooldown resets.` },
  'A.dragon': { nombre: `Summon Dragon`, desc: (n) => `You summon a dragon with ${n.vida} health that attacks on its own for 5 s (${fmtNE(n.dano)} area damage, 1.5 attacks per second).` },
  'A.circulo': { nombre: `Healing Circle`, desc: (n) => `You plant a fixed healing circle at your feet for ${n.dur} s. Every second it heals ${fmtNE(n.pct * 100)}% of max health to allies inside, yourself included. You can move and attack.` },
  'A.orbeVida': { nombre: `Orb`, desc: (n) => `You throw a slow orb that travels for 4 s. Every 0.5 s it heals nearby allies ${fmtNE(n.pct * 100)}% of their current health and takes the same from nearby enemies (up to ${n.topeInv} to summons). At the end of its path it explodes and repeats the effect.` },
  'A.bendicion': { nombre: `Blessing of the Road`, desc: (n) => `You channel for ${fmtNE(HABILIDADES.bendicion.canal)} s (interrupted if you're stunned or silenced) and heal ${n.vida} health to yourself and allies within a ${RADIOE(HABILIDADES.bendicion.radio)} radius. Anyone whose health goes over max with this heal, even by 1 point, gains a ${n.escudo} shield for ${n.escudoDur} s. Reap breaks it.` },
  'A.bombaPegajosa': { nombre: `Sticky Bomb`, desc: (n) => `You lob a bomb that lands where you aim. If it lands on an enemy, it sticks to them for ${n.dur} s and slows them 50%; when it ends, they take ${n.dano} damage.` },
  'A.jetpack': { nombre: `Jetpack`, desc: (n) => `You channel for 0.5 s standing still (interrupted if you're stunned or silenced) and jump with the jetpack up to ${DISTE(n.largo)}: ${n.dur} s in the air without taking damage (without aiming, you move away from the nearest enemy). You leave ${n.bombas} bombs along the way that blow up one after another: ${n.dano} damage each, plus ${n.extra} for every bomb that already hit that enemy (${n.dano}, ${n.dano + n.extra}, ${n.dano + 2 * n.extra}…).` },
  'A.mina': { nombre: `Landmine`, desc: (n) => `You plant a mine that rivals can barely see: ${n.dano} damage to the enemy who steps on it. Up to 2.` },
  'A.trueno': { nombre: `Thunder`, desc: (n) => `You fire a bolt in a straight line: ${n.dano} damage and 50% slow for ${n.dur} s. It bounces once to a nearby enemy at half: ${fmtNE(n.dano / 2)} damage and 25% slow. ${fmtNE(HABILIDADES.trueno.segundo)} s later, thunder strikes the hit enemy and repeats the damage, the slow and the bounce.` },
  'A.manosRayo': { nombre: `Lightning Hands`, desc: (n) => `You fire ${n.tiros} bolts in a row, like a machine gun, without spending charges: ${n.rayo} damage each, and a ${Math.round(n.rebote * 100)}% bounce to the nearest enemy.` },
  'A.tormenta': { nombre: `Thunderstorm`, desc: (n) => `You send a storm cloud that moves in a straight line and drops ${n.descargas} strikes, one every 0.9 s: ${n.dano} damage to enemies below.` },
  'A.sablazo': { nombre: `Slash`, desc: (n) => `You channel for ${fmtNE(HABILIDADES.sablazo.canal)} s (interrupted if you're stunned or silenced) and dash through with a slash: ${n.dano} damage to every enemy you cross. If you kill a hero, the cooldown drops by half.` },
  'A.humo': { nombre: `Smoke Bomb`, desc: (n) => `You turn invisible for up to ${n.dur} s. Only works with no enemies at medium range or closer, unless you're under a tree. Rivals can't see or target you, but shots and areas still hit you. Attacking or using abilities reveals you; taking damage doesn't.` },
  'A.danza': { nombre: `Silent Dance`, desc: (n) => `You create a square of 5 clones for ${n.dur} s, one at each corner and one in the middle. When they appear, the corner ones cross diagonally with a slash (${numerosHab('sablazo', 1).dano} damage to anyone they cross). Each clone hits at your pace with ${Math.round(n.mult * 100)}% of your damage, and enemies inside are ${Math.round(n.lento * 100)}% slower. They prefer to attack heroes.` },
  'A.atraparPresa': { nombre: `Catch Prey`, desc: (n) => `You shoot a silk thread in a straight line. The first enemy, hero or summon, takes ${n.dano} damage and is dragged to your feet; if you hit them far away (from ${Math.round(HABILIDADES.atraparPresa.stunDesde * 100)}% of the range), they're also stunned for ${n.aturde} s.` },
  'A.tejer': { nombre: `Weave`, desc: (n) => `You weave a web where you stand for ${n.dur} s (only one at a time). On it you gain +${Math.round(n.buff * 100)}% attack recharge and +${Math.round(n.vel * 100)}% speed, and take ${Math.round(n.buff * 100)}% less damage. Enemies who step on it are ${Math.round(n.lento * 100)}% slower.` },
  'A.mordida': { nombre: `Venomous Bite`, desc: (n) => `You leap onto the nearest enemy hero, at short range, and bite them: ${n.dano} damage and ${n.dps} poison per second for ${n.dur} s. With no one nearby, it isn't spent. If they die within the next 1.5 s, the cooldown drops by half.` },
  'A.mazazos': { nombre: `Club Slams`, desc: (n) => `For ${n.pulsos} s you pound the ground once per second: ${fmtNE(n.dano)} damage and ${fmtNE(n.aturde)} s of stun to enemies around you.` },
  'A.escudoMusgo': { nombre: `Moss Shield`, desc: (n) => `You cover yourself in moss: a ${n.escudo} shield for ${n.dur} s. Nearby allies get a ${n.aliado} shield.` },
  'A.sobrecrecimiento': { nombre: `Overgrowth`, desc: (n) => `You grow for ${n.dur} s: +${n.vida} health, +${Math.round(n.rango * 100)}% range and +${Math.round(n.dano * 100)}% attack damage, and your blows sweep everyone in front of you. Anyone who spends more than ${n.raiz} s next to you is caught by roots and stunned for ${n.aturde} s (can repeat). When it ends you lose any extra health left.` },
  'A.lanzaErrante': { nombre: `Wandering Spear`, desc: (n) => `You throw your spear in a straight line: ${n.dano} damage to every enemy it crosses. It stays stuck for 2 s (if you press while it flies, you bury it right there): if you press again, you leap to it, stun nearby enemies for ${fmtNE(n.aturde)} s and recover ${n.cura} health for each enemy hero near the spear. If not, it returns to your hands and damages whoever it crosses again. Walls stop it; if it's already on the other side, you can jump over.` },
  'A.decimar': { nombre: `Decimate`, desc: (n) => `You spin your spear for ${fmtNE(n.dur)} s: ${n.dano} damage every ${fmtNE(n.cada)} s to nearby enemies (${Math.round(n.dano * n.dur / n.cada)} in total). While spinning, no crowd control affects you. You can move, but not attack.` },
  'A.llamaEstepa': { nombre: `Steppe Flame`, desc: (n) => `You channel for 1 s standing still (interrupted if you're stunned or silenced) and raise an arena of fire around you for ${n.dur} s: enemies can't get in or out. Inside you recover ${n.cura} health per second and enemies burn with «Blue Fire»: ${n.fuego} per second, +50% for each extra hero inside (not counting you).` },
  'A.granBombazo': { nombre: `Big Blast`, desc: (n) => `You mark an area; after 2 s a blast falls: ${n.dano} damage to enemies inside and to you as well (not to your allies). In the last second a «!» appears in the center.` },
  'A.discoGaia': { nombre: `Gaia's Disc`, desc: (n) => `You throw a disc that bounces randomly between nearby enemies: ${n.danos[0]} damage and ${fmtNE(n.aturde[0])} s of stun to the first, ${n.danos[1]} and ${fmtNE(n.aturde[1])} s to the second, ${n.danos[2]} and ${fmtNE(n.aturde[2])} s to the last. It doesn't hit the same one twice in a row; it also bounces off summons and ignores turrets.` },
  'A.pasoCeleste': { nombre: `Celestial Step`, desc: (n) => `You channel for ${fmtNE(HABILIDADES.pasoCeleste.canal)} s (interrupted if you're stunned or silenced) and cross through a portal up to ${DISTE(HABILIDADES.pasoCeleste.largo)}. When you come out, a pulse slows nearby enemies ${Math.round(n.lento * 100)}% for ${n.dur} s and deals ${n.dano} damage, +1 for each point of health you're missing (up to +${n.tope}).` },
  'A.lluviaEstrellas': { nombre: `Starfall`, desc: (n) => `You channel standing still while 3 meteors fall in a line, one every ${fmtNE(HABILIDADES.lluviaEstrellas.cada)} s: close, mid range and far. Nothing interrupts the channel, though you still take damage. Each meteor deals ${n.dano} damage and stuns for ${fmtNE(n.aturde)} s.` },
  'A.saltoJuicio': { nombre: `Judgment Leap`, desc: (n) => `You aim up to ${DISTE(HABILIDADES.saltoJuicio.alcance)}: if there's an enemy hero (the one with the least health if there are several), you appear behind them and stab them: ${n.dano} damage. If you tap without aiming, the point is at ${DISTE(HABILIDADES.saltoJuicio.rangoMin)} in the direction you move the joystick. If there's no one, you don't move and the ability still goes on cooldown. If you kill them, you turn invisible with +${Math.round(n.vel * 100)}% speed for ${n.invis} s.` },
  'A.castigo': { nombre: `Punishment`, desc: (n) => `You summon a soul where you stand, facing where you aim; it charges while you move and attack. Press again to release it in a straight line (it goes on its own after ${HABILIDADES.castigo.max} s): ${n.base} damage, +${n.porSeg} per second charged (up to ${n.base + n.porSeg * HABILIDADES.castigo.max}), to every enemy it crosses.` },
  'A.pozoMaldito': { nombre: `Cursed Pit`, desc: (n) => `You channel a cursed pit standing still for up to ${HABILIDADES.pozoMaldito.max} s (cancel it by pressing again, with the X or with any crowd control). Every second inside stuns enemies for ${fmtNE(n.aturde)} s. When it ends you gain +${n.bono} attack damage for each stunned hero for ${n.bonoDur} s.` },
  'A.chaos': { nombre: `Chaos`, desc: (n) => `You channel for ${fmtNE(HABILIDADES.chaos.canal)} s (any crowd control interrupts it) and mark a line: you choose where it starts and where it goes. ${HABILIDADES.chaos.meteoros} meteors fall along it, one every ${fmtNE(HABILIDADES.chaos.entre)} s: ${n.dano} damage to each enemy hit and flames on the ground for ${fmtNE(HABILIDADES.chaos.fuego)} s. Anyone who spends 0.5 s in them burns: ${n.quema} damage per second for ${n.quemaDur} s. The flames and the burn slow ${Math.round(n.lento * 100)}%.` },
  'A.estocada': { nombre: `Lunge`, desc: (n) => `After ${fmtNE(HABILIDADES.estocada.canal)} s you lunge up to ${DISTE(HABILIDADES.estocada.largo)} toward where you aim: ${n.dano} damage to each enemy you cross and you recover ${n.cura} health for each enemy hero hit. For ${HABILIDADES.estocada.ventana} s you can press again to come back with another lunge: ${fmtNE(n.dano / 2)} damage, ${fmtNE(n.cura / 2)} health per hero and ${Math.round(n.lento * 100)}% slower for ${n.lentoDur} s.` },
  'A.sedSangre': { nombre: `Bloodthirst`, desc: (n) => `Your next ${HABILIDADES.sedSangre.golpes} basic attacks (within ${HABILIDADES.sedSangre.dur} s) deal +${Math.round(n.pct * 100)}% of the enemy's current health as extra damage. The third heals you as much as the damage it deals.` },
  'A.danzaCarmesi': { nombre: `Crimson Dance`, desc: (n) => `You leap onto a visible enemy hero up to ${DISTE(HABILIDADES.danzaCarmesi.alcance)} and strike ${HABILIDADES.danzaCarmesi.golpes} times in a row: ${n.danos.join(', ')} damage, +${n.porGota} per drop on the target. You stick to the struck enemy even if they move; each strike picks randomly among the heroes near them. Nothing stops or silences you (you can only cancel it with the X), and you take ${Math.round(n.red * 100)}% less damage.` },
  'A.mechaCorta': { nombre: `Short Fuse`, desc: (n) => `You strap on a stick of dynamite: a ${n.escudo} shield. If the shield is still up after ${HABILIDADES.mechaCorta.dur} s, it explodes around you: ${n.dano} damage and ${Math.round(n.lento * 100)}% slow for ${n.lentoDur} s. Activating it instantly reloads 1 shell of your shotgun.` },
  'A.lamparaMina': { nombre: `Miner's Lamp`, desc: (n) => `You leave a miner's lamp at your feet for ${HABILIDADES.lamparaMina.dur} s. You and your allies in its light gain +${Math.round(n.vel * 100)}% speed and take ${Math.round(n.red * 100)}% less damage.` },
  'A.torretaBrasas': { nombre: `Ember Turret`, desc: (n) => `You deploy a rapid-fire turret at your feet for ${fmtNE(HABILIDADES.torretaBrasas.dur)} s: ${n.dano} damage per ember to the nearest enemy.` },
  'A.impactoRunico': { nombre: `Runic Impact`, desc: (n) => `You instantly mark a runic seal up to ${DISTE(HABILIDADES.impactoRunico.alcance)}. Your allies see it; the rival only ${fmtNE(HABILIDADES.impactoRunico.aviso)} s before it explodes. When it explodes it stuns for ${fmtNE(n.aturde)} s and deals ${n.dano} damage to enemies inside.` },
  'A.ondaRunica': { nombre: `Runic Wave`, desc: (n) => `You release a runic wave that grows from you for ${fmtNE(HABILIDADES.ondaRunica.crece)} s up to a ${RADIOE(HABILIDADES.ondaRunica.radio)} radius. Enemies it reaches are ${Math.round(n.lento * 100)}% slower and take ${Math.round(n.amp * 100)}% more damage from your and your allies' abilities for ${n.dur} s.` },
  'A.vacio': { nombre: `Void`, desc: (n) => `You open the Void up to ${DISTE(HABILIDADES.vacio.alcance)}: its seal appears ${fmtNE(HABILIDADES.vacio.previo)} s before and for ${fmtNE(n.dur)} s runes fall randomly within a ${RADIOE(HABILIDADES.vacio.radio)} radius. Each rune deals ${n.dano} damage and slows ${Math.round(n.lento * 100)}%; each extra rune on the same enemy adds +${n.inc} damage and +${Math.round(n.lentoInc * 100)}% slow.` },
  'A.encanto': { nombre: `Charm`, desc: (n) => `You throw 3 hearts in a fan; each rival gets only one (in melee, always the middle one). The middle one deals ${n.dano} damage and charms for ${fmtNE(n.dur)} s: the rival walks toward you ${Math.round(n.lento * 100)}% slower, without attacking or using abilities. The side ones have half the effect.` },
  'A.polvoEstrellas': { nombre: `Stardust`, desc: (n) => `For ${HABILIDADES.polvoEstrellas.dur} s you leave a trail of stardust. For every 0.5 s an enemy stays in it, they take more damage (from ${n.dps0} to ${n.dpsMax} per second) and more slow (from ${Math.round(n.lento0 * 100)}% to ${Math.round(n.lentoMax * 100)}%); if they leave for 0.5 s, it starts over. The dust stays on the ground and affects summons. While you release it you don't attack or use other abilities, take ${Math.round(n.red * 100)}% less damage and are ${Math.round(n.vel * 100)}% faster.` },
  'A.armario': { nombre: `Magic Box`, desc: (n) => `You channel for ${fmtNE(HABILIDADES.armario.canal)} s (interrupted if you're stunned or silenced) and a magic box appears where you aim. When it opens, for ${fmtNE(n.dur)} s it stuns enemies within a ${RADIOE(HABILIDADES.armario.radio)} radius, pulls them toward it and deals ${n.dps} damage per second.` },
  'A.punosFenix': { nombre: `Phoenix Fists`, desc: (n) => `Your next ${HABILIDADES.punosFenix.golpes} basic attacks are phoenix flashes with more range: +${n.extra} damage and a burn of ${n.quema} per second for ${n.dur} s (doesn't stack). They're lost after ${HABILIDADES.punosFenix.dura} s.` },
  'A.patadaFenix': { nombre: `Phoenix Kick`, desc: (n) => `You charge a kick for up to ${HABILIDADES.patadaFenix.carga} s: its range grows from ${DISTE(HABILIDADES.patadaFenix.min)} to ${DISTE(HABILIDADES.patadaFenix.max)} over ${fmtNE(HABILIDADES.patadaFenix.crece)} s, and a mark on the ground shows where you'll land. Press again to jump (at the end of the charge you jump on your own). The first enemy you reach takes ${n.dano} damage, burns (${n.quema} per second for ${n.dur} s) and is ${Math.round(HABILIDADES.patadaFenix.lento * 100)}% slower for ${fmtNE(HABILIDADES.patadaFenix.lentoDur)} s. The charge is interrupted if you're stunned or silenced.` },
  'A.espirituFenix': { nombre: `Phoenix Spirit`, desc: (n) => `The phoenix spirit joins you for ${n.dur} s: ${n.dps} damage per second to enemies within a ${RADIOE(HABILIDADES.espirituFenix.radio)} radius (double to summons) and +${Math.round(n.vel * 100)}% speed. Each enemy hero who dies in the radius lowers the cooldown of your abilities 1 and 2 by ${HABILIDADES.espirituFenix.bajaKill} s. The ult cooldown starts when it ends.` },
  'A.tajoKiro': { nombre: `Wind Cut`, desc: (n) => `Up to 3 times (${HABILIDADES.tajoKiro.ventana} s for each): you dash up to ${DISTE(HABILIDADES.tajoKiro.alcance)} with a cut: ${n.dano} damage to everyone you cross and one stack (${HABILIDADES.tajoKiro.acumDur} s). At 3 stacks, the enemy is stunned for ${HABILIDADES.tajoKiro.aturde} s and takes ${HABILIDADES.tajoKiro.danoAturde} extra damage. Walls stop you.` },
  'A.pozoArena': { nombre: `Sand Pit`, desc: (n) => `You open a sand pit at your feet with a ${RADIOE(HABILIDADES.pozoArena.radio)} radius for ${fmtNE(HABILIDADES.pozoArena.dur)} s. Enemies inside take ${n.dano} damage every ${fmtNE(HABILIDADES.pozoArena.cada)} s and slow down ${Math.round(n.lento * 100)}% more every 0.5 s (up to ${Math.round(n.tope * 100)}%). If you stand still ${fmtNE(HABILIDADES.pozoArena.oculta)} s inside, you turn invisible; attacking, using an ability or leaving reveals you. Each time you turn invisible, your next basic attack deals +${HABILIDADES.pozoArena.emboscada} damage (up to ${HABILIDADES.pozoArena.embosMax} times per pit).` },
  'A.tormentaArena': { nombre: `Sandstorm`, desc: (n) => `Your next 3 basic attacks (within ${HABILIDADES.tormentaArena.dur} s, even if they miss) are empowered: the 1st deals +${n.extra} damage and slows ${Math.round(n.lento1 * 100)}% for 5 s; the 2nd confuses for ${fmtNE(HABILIDADES.tormentaArena.confusion)} s and slows ${Math.round(n.lento2 * 100)}%; the 3rd releases a tornado that drags the enemies it catches, deals ${n.dps} damage per second and, when released, they're ${Math.round(n.lento3 * 100)}% slower for 1.5 s.` },
  'A.estocadaRin': { nombre: `Thrust`, desc: (n) => `An instant thrust up to ${DISTE(HABILIDADES.estocadaRin.largo)}: ${n.dano} damage to everything it crosses, and you move forward a bit. If it touches a marked enemy or one of your swords, you jump there (spending the mark or the sword) and it recharges instantly; the marked one takes +${PASIVAS.marcaRin.extra}. Each repeated thrust on the same enemy within ${HABILIDADES.estocadaRin.rachaVentana} s deals +${HABILIDADES.estocadaRin.racha} more (stacks).` },
  'A.trapRin': { nombre: `Spirit Swords`, desc: (n) => `You throw a sword up to ${DISTE(HABILIDADES.trapRin.alcance)}; where it lands, or on the first enemy it reaches, a ring of ${HABILIDADES.trapRin.espadas} swords rises (${RADIOE(HABILIDADES.trapRin.radio)} radius) for ${fmtNE(HABILIDADES.trapRin.dur)} s. Enemies inside take ${n.dano} damage and are ${Math.round(HABILIDADES.trapRin.lento * 100)}% slower for ${HABILIDADES.trapRin.lentoDur} s. Each sword they touch repeats the effect (once per sword).` },
  'A.danzaRin': { nombre: `Sword Dance`, desc: (n) => `For ${HABILIDADES.danzaRin.dur} s, ${HABILIDADES.danzaRin.espadas} swords spin around you and follow you. Each time one touches an enemy: ${n.dano} damage. Every ${HABILIDADES.danzaRin.espadaCada} s, damaging an enemy leaves a sword where they were hit (${fmtNE(HABILIDADES.danzaRin.espadaDur)} s; your Thrust can jump to it).` },
  'A.voleaZinro': { nombre: `Volley`, desc: (n) => `You throw bolas up to ${DISTE(HABILIDADES.voleaZinro.alcance)}: ${HABILIDADES.voleaZinro.dano} damage and ${fmtNE(HABILIDADES.voleaZinro.aturde)} s of stun to the first enemy. If behind them (within ${DISTE(HABILIDADES.voleaZinro.enlace)}) there's another enemy, an enemy summon or a tree, it ties them together: stuns both for ${fmtNE(HABILIDADES.voleaZinro.aturde2)} s and, when it ends, deals ${HABILIDADES.voleaZinro.extra} more damage.` },
  'A.halconZinro': { nombre: `Falcon Call`, desc: (n) => `You send your falcon up to ${DISTE(HABILIDADES.halconZinro.alcance)}: it patrols a ${RADIOE(HABILIDADES.halconZinro.radio)} radius for ${HABILIDADES.halconZinro.dur} s and shows you and your allies what's invisible or hidden (it marks the real Smok, mines and traps). Press again: it dives on the nearest enemy hero in the radius (${HABILIDADES.halconZinro.dano} damage and ${fmtNE(HABILIDADES.halconZinro.aturde)} s of stun around them) and ends.` },
  'A.trampasZinro': { nombre: `Master Hunter`, desc: (n) => `You leave an invisible trap at your feet; you can leave up to ${HABILIDADES.trampasZinro.trampas} (apart from each other) within ${HABILIDADES.trampasZinro.ventana} s before the cooldown. The enemy who steps on it takes ${HABILIDADES.trampasZinro.dano} damage and is ${Math.round(HABILIDADES.trampasZinro.lento * 100)}% slower for ${HABILIDADES.trampasZinro.lentoDur} s (if already trapped, only the damage). You and your allies near a trapped enemy gain +${Math.round(HABILIDADES.trampasZinro.prisa * 100)}% speed.` },
  'A.blastXerxius': { nombre: `Runic Burst`, desc: (n) => `You channel for ${fmtNE(HABILIDADES.blastXerxius.canal)} s over a point up to ${DISTE(HABILIDADES.blastXerxius.alcance)} (you can walk, but not attack or use other abilities; interrupted if you're stunned or silenced). Then it bursts: ${HABILIDADES.blastXerxius.dano} damage within a ${RADIOE(HABILIDADES.blastXerxius.radio)} radius.` },
  'A.enredoXerxius': { nombre: `Forest Roots`, desc: (n) => `After ${fmtNE(HABILIDADES.enredoXerxius.espera)} s, roots sprout within a ${RADIOE(HABILIDADES.enredoXerxius.radio)} radius for ${HABILIDADES.enredoXerxius.dur} s: enemies inside, or who enter, are rooted for ${HABILIDADES.enredoXerxius.detiene} s (they can attack and use abilities). When it ends, those still inside take ${HABILIDADES.enredoXerxius.dano} damage.` },
  'A.naturaXerxius': { nombre: `Force of Nature`, desc: (n) => `You channel for ${fmtNE(HABILIDADES.naturaXerxius.canal)} s (interrupted if you're stunned or silenced) and fire a slow sphere that crosses the whole map: ${HABILIDADES.naturaXerxius.dano} damage to each enemy it crosses and a ${HABILIDADES.naturaXerxius.escudo} shield to each ally.` },
  'A.rafagaAnn': { nombre: `Umbrella Burst`, desc: (n) => `Your umbrella spins for ${fmtNE(HABILIDADES.rafagaAnn.dur)} s and fires bursts faster and faster toward where you aim (range ${DISTE(HABILIDADES.rafagaAnn.largo)}): ${fmtNE(HABILIDADES.rafagaAnn.golpe)} damage per burst to everything in that range. While it spins, +${Math.round(HABILIDADES.rafagaAnn.prisa * 100)}% speed, but you can't attack or use other abilities.` },
  'A.paraguasAnn': { nombre: `Open Umbrella`, desc: (n) => `You open your umbrella toward where you aim for ${HABILIDADES.paraguasAnn.dur} s (it turns with you; meanwhile you can't attack or use abilities): it blocks enemy projectiles that aren't from ults and gives you a ${HABILIDADES.paraguasAnn.escudo} shield while it lasts. When you close it, your next basic attack (within ${HABILIDADES.paraguasAnn.buff} s) deals +${HABILIDADES.paraguasAnn.extra}.` },
  'A.tormentaAnn': { nombre: `Silk Storm`, desc: (n) => `You channel for ${fmtNE(HABILIDADES.tormentaAnn.canal)} s and jump to a point up to ${DISTE(HABILIDADES.tormentaAnn.alcance)} under your umbrella, with rain below: ${HABILIDADES.tormentaAnn.gotaDano} damage per drop and ${Math.round(HABILIDADES.tormentaAnn.lento * 100)}% slower per drop (up to ${Math.round(HABILIDADES.tormentaAnn.lentoTope * 100)}%). When you land you fire back along the whole jump path: ${HABILIDADES.tormentaAnn.dano} damage.` },
  'A.sacrificioOm': { nombre: `Sacrifice`, desc: (n) => `Toggles on and off, with no cooldown. While active, every ${HABILIDADES.sacrificioOm.cada} s you lose ${Math.round(HABILIDADES.sacrificioOm.pct * 100)}% of your current health and each ally near you (radius ${HABILIDADES.sacrificioOm.radio}) heals that same amount.` },
  'A.totemOm': { nombre: `Fire Totem`, desc: (n) => `You plant a stone totem with 4 dragon faces that spins for ${HABILIDADES.totemOm.dur} s. Every ${fmtNE(HABILIDADES.totemOm.cada)} s it spits a fireball from each face (${HABILIDADES.totemOm.dano} damage each); since it spins, they fly in different directions.` },
  'A.murallaOm': { nombre: `Temple Wall`, desc: (n) => `You strike the ground with your hammer and open an earth fissure forward that stuns the enemies it reaches for ${fmtNE(HABILIDADES.murallaOm.aturde)} s. After ${fmtNE(HABILIDADES.murallaOm.espera)} s, walls rise on both sides and at the far end, forming a closed corridor for ${HABILIDADES.murallaOm.dur} s. From the far wall, ${HABILIDADES.murallaOm.disparos} fireballs shoot down the corridor from random spots (${HABILIDADES.murallaOm.dano} damage each).` },
  'A.nubeJuice': { nombre: `Toxic Cloud`, desc: (n) => `A cloud of green gas surrounds you for ${HABILIDADES.nubeJuice.dur} s, following you and growing: ${HABILIDADES.nubeJuice.dps} damage per second and ${Math.round(HABILIDADES.nubeJuice.lento * 100)}% slow to enemies inside.` },
  'A.frascosJuice': { nombre: `Poison Flasks`, desc: (n) => `Lobs a flask at each enemy hero within ${HABILIDADES.frascosJuice.alcance} (it lands where they were: it can miss). Leaves a pool for ${HABILIDADES.frascosJuice.dur} s: ${HABILIDADES.frascosJuice.dps} damage per second and ${Math.round(HABILIDADES.frascosJuice.lento * 100)}% slow (pools stack).` },
  'A.dardoJuice': { nombre: `Contagion Dart`, desc: (n) => `Throws a dart that goes through summons. Your Toxic Cloud sprouts on the hero hit and follows them for ${HABILIDADES.dardoJuice.dur} s (${HABILIDADES.nubeJuice.dps} damage per second to them and their allies inside). Their allies who spend more than ${HABILIDADES.dardoJuice.espera} s within ${HABILIDADES.dardoJuice.contagio} of a poisoned one also get infected. Anyone who dies poisoned leaves a pool of poison.` },
  'A.rodadaZeek': { nombre: `Fire Roll`, desc: (n) => `You curl up in fire and roll ${HABILIDADES.rodadaZeek.dist} toward where you aim. If you hit an enemy, it stops: ${HABILIDADES.rodadaZeek.dano} damage and you push them. If not, at the end you crash as if into a wall and bounce back a bit. When it ends, you and nearby enemies are stunned for ${fmtNE(HABILIDADES.rodadaZeek.aturde)} s.` },
  'A.columnasZeek': { nombre: `Fire Columns`, desc: (n) => `You raise ${HABILIDADES.columnasZeek.columnas} fire columns in a line toward where you aim: the first in front of you and the next ones farther, one after another. Each deals ${HABILIDADES.columnasZeek.dano} damage and the fire keeps burning for ${HABILIDADES.columnasZeek.quema} s (${HABILIDADES.columnasZeek.dps} per s) for anyone who touches it.` },
  'A.alientoZeek': { nombre: `Dragon Breath`, desc: (n) => `You puff up and breathe fire for ${HABILIDADES.alientoZeek.dur} s without moving; you turn the stream with the joystick. The fire widens toward the tip and deals ${HABILIDADES.alientoZeek.dano * 10} damage per second to all enemies inside, the same up close as at the tip. On first contact they're scorched: after ${fmtNE(HABILIDADES.alientoZeek.quemaEspera)} s they take ${HABILIDADES.alientoZeek.quemaDps} per s for ${HABILIDADES.alientoZeek.quema} s (once per ult). A stun or a silence interrupts it.` },
  'A.truequeNymora': { nombre: `Forest Swap`, desc: (n) => `You cast a forest spell. You swap places with the first hero it reaches, ally or enemy. If it's an enemy, they're confused for ${fmtNE(HABILIDADES.truequeNymora.confunde)} s.` },
  'A.unionNymora': { nombre: `Sap Bond`, desc: (n) => `You bond with the nearest hero (ally or enemy) for ${HABILIDADES.unionNymora.dur} s: you can't be damaged. That hero takes ${HABILIDADES.unionNymora.dps} damage per s if they're an enemy or ${HABILIDADES.unionNymora.hps} healing per s if they're an ally; around them, other enemies and allies get half. If you bonded with an enemy, when it ends nearby enemy heroes are confused for ${fmtNE(HABILIDADES.unionNymora.confunde)} s.` },
  'A.muroNymora': { nombre: `Wall of the Ancients`, desc: (n) => `You raise an energy wall in front of you for ${HABILIDADES.muroNymora.dur} s. No one crosses it, neither allies nor enemies, and it stops all projectiles, even those from ults.` },
  'A.rodadaMiller': { nombre: `Sheriff's Roll`, desc: (n) => `You roll on the ground and, while rolling, fire a basic attack at up to ${HABILIDADES.rodadaMiller.tiros} nearby enemy heroes, in any direction, with a bit more range than your basic. When it ends you're ${Math.round(HABILIDADES.rodadaMiller.vel2 * 100)}% faster for ${fmtNE(HABILIDADES.rodadaMiller.dur2)} s.` },
  'A.granadaMiller': { nombre: `Smoke Grenade`, desc: (n) => `You throw a grenade that explodes ${fmtNE(HABILIDADES.granadaMiller.mecha)} s after landing. Each enemy is confused for ${fmtNE(HABILIDADES.granadaMiller.confunde)} s or stunned for ${fmtNE(HABILIDADES.granadaMiller.aturde)} s (at random) and takes ${Math.round(HABILIDADES.granadaMiller.extra * 100)}% more damage from basic attacks for ${HABILIDADES.granadaMiller.marca} s.` },
  'A.disparosMiller': { nombre: `Sheriff's Judgment`, desc: (n) => `You plant yourself facing one direction: enemies in a cone in front of you are ${Math.round(HABILIDADES.disparosMiller.lento * 100)}% slower. Within that cone you aim with the joystick and fire ${HABILIDADES.disparosMiller.disparos} times with the ult button: each shot deals ${HABILIDADES.disparosMiller.dano} damage plus ${Math.round(HABILIDADES.disparosMiller.pct * 100)}% of the current health of the hero hit.` },
  'A.tragoTon': { nombre: `Long Swig`, desc: (n) => `You drink from your bottle: you recover ${HABILIDADES.tragoTon.cura} health and are ${Math.round(HABILIDADES.tragoTon.vel * 100)}% faster, but you're confused for ${fmtNE(HABILIDADES.tragoTon.espera)} s. Then you let out a burp that stuns nearby enemies for ${HABILIDADES.tragoTon.aturde} s. If you press again, you burp sooner, but it only stuns ${Math.round(HABILIDADES.tragoTon.corte * 100)}%.` },
  'A.barrilTon': { nombre: `Rolling Barrel`, desc: (n) => `You roll a barrel that leaves wine along the way and bursts when it hits an enemy or at the end: ${HABILIDADES.barrilTon.dano} damage and enemies are confused and ${Math.round(HABILIDADES.barrilTon.lento * 100)}% slower for ${HABILIDADES.barrilTon.confunde} s. Stepping on the wine deals half.` },
  'A.botellasTon': { nombre: `On the House`, desc: (n) => `For ${HABILIDADES.botellasTon.canal} s you throw bottles while walking, in two rounds, at every nearby hero: ${HABILIDADES.botellasTon.dano} damage and ${HABILIDADES.botellasTon.confunde} s of confusion to enemies, ${HABILIDADES.botellasTon.cura} healing to allies. They leave a wine puddle for ${fmtNE(HABILIDADES.botellasTon.poza)} s that deals half when stepped on.` },
  'A.orbeHamsa': { nombre: `Wandering Orb`, desc: (n) => `You throw an orb that goes through enemies (${HABILIDADES.orbeHamsa.dano} to each). While it flies, press again to appear where it is.` },
  'A.rayoHamsa': { nombre: `Horizon Beam`, desc: (n) => `You fire a beam that crosses the whole map. It deals ${HABILIDADES.rayoHamsa.dano} to the first one it reaches and ${HABILIDADES.rayoHamsa.extra} more to each next one. For each enemy hit you gain ${Math.round(HABILIDADES.rayoHamsa.prisa * 100)}% speed for ${HABILIDADES.rayoHamsa.prisaDur} s.` },
  'A.impulsoHamsa': { nombre: `Wind of Adventure`, desc: (n) => `For ${HABILIDADES.impulsoHamsa.dur} s your abilities recharge in ${fmtNE(HABILIDADES.impulsoHamsa.cdMax)} s and you're ${Math.round(HABILIDADES.impulsoHamsa.vel * 100)}% faster.` },
  'A.copiaMaya': { nombre: `Ghostly Copy`, desc: (n) => `Your ghostly copy appears and follows an ally, someone other than you if there is one (${DISTE(HABILIDADES.copiaMaya.busca)}). For ${HABILIDADES.copiaMaya.dur} s it throws steam that heals them ${HABILIDADES.copiaMaya.cura} per second. Nothing damages or stops it.` },
  'A.teteraMaya': { nombre: `Broken Teapot`, desc: (n) => `You throw a teapot in an arc. On landing it deals ${HABILIDADES.teteraMaya.dano} damage and breaks into ${HABILIDADES.teteraMaya.pedazos} shards flying forward: each stuns the first enemy it touches for ${fmtNE(HABILIDADES.teteraMaya.aturde)} s.` },
  'A.jarronesMaya': { nombre: `Enchanted Vases`, desc: (n) => `You raise a row of vases toward where you aim, up to the edge of the map, that push a little as they appear. An enemy who steps on one breaks it and is ${Math.round(HABILIDADES.jarronesMaya.lento * 100)}% slower for ${HABILIDADES.jarronesMaya.lentoT} s. Each broken vase releases two ghosts: one heals an ally ${HABILIDADES.jarronesMaya.curaFantasma} and the other chases another enemy, dealing ${HABILIDADES.jarronesMaya.danoFantasma} damage and the same slow. They last ${HABILIDADES.jarronesMaya.dur} s.` },
  'A.puasRonin': { nombre: `Hell Spikes`, desc: (n) => `You raise ${HABILIDADES.puasRonin.puas} spikes in a line, one after another: ${HABILIDADES.puasRonin.dano} damage and a ${fmtNE(HABILIDADES.puasRonin.aturde)} s stun.` },
  'A.latigoRonin': { nombre: `Infernal Whip`, desc: (n) => `You lash out a whip. If it hits an enemy, you both get dragged to the midpoint: they are ${Math.round(HABILIDADES.latigoRonin.lento * 100)}% slower for ${HABILIDADES.latigoRonin.lentoDur} s and you gain a ${HABILIDADES.latigoRonin.escudo} shield.` },
  'A.arenaRonin': { nombre: `Demonic Arena`, desc: (n) => `Standing still, you cast rays in a cone. An enemy who stays in them for ${HABILIDADES.arenaRonin.umbral} s vanishes with you into your arena for ${HABILIDADES.arenaRonin.dur} s (or until one of you dies). There your basic attacks heal you ${Math.round(HABILIDADES.arenaRonin.robo * 100)}% of their damage, you have ${HABILIDADES.arenaRonin.cargasArena} charges and ${Math.round(HABILIDADES.arenaRonin.vel * 100)}% more speed; the enemy is ${Math.round(HABILIDADES.arenaRonin.lentoRival * 100)}% slower and recharges their basic attack ${Math.round(HABILIDADES.arenaRonin.recargaRival * 100)}% slower.` },
  'A.avanceReuk': { nombre: `Steel Advance`, desc: (n) => `You advance toward where you aim (you can't veer off): you spin with your sword, cut sideways and bring down a vertical cut; ${HABILIDADES.avanceReuk.dano} damage each. The last one leaves those it reaches vulnerable: they take ${Math.round(HABILIDADES.avanceReuk.vulnera * 100)}% more of your damage for ${HABILIDADES.avanceReuk.vulneraDur} s.` },
  'A.parryReuk': { nombre: `Parry`, desc: (n) => `You take a quick step with your sword on guard: for ${HABILIDADES.parryReuk.ventana} s you block the first basic attack or projectile that reaches you. If you block, the cooldown drops by ${HABILIDADES.parryReuk.reduce} s, you recover 1 charge and your next basic slows ${Math.round(HABILIDADES.parryReuk.lento * 100)}% for ${HABILIDADES.parryReuk.lentoDur} s.` },
  'A.sentenciaReuk': { nombre: `Sentence`, desc: (n) => `A circle surrounds you for ${HABILIDADES.sentenciaReuk.dur} s and opens over ${fmtNE(HABILIDADES.sentenciaReuk.expande)} s. Inside: ${HABILIDADES.sentenciaReuk.dps} damage per second and ${Math.round(HABILIDADES.sentenciaReuk.lento * 100)}% slow. When it finishes opening it silences anyone inside for ${fmtNE(HABILIDADES.sentenciaReuk.silencio)} s.` },
  'A.corteReuk': { nombre: `Wandering Judgment`, desc: (n) => `You turn around and dash through with a cut (${HABILIDADES.corteReuk.dano}). If you hit someone, you stay still aiming in a cone toward where you came from; press again and you dash back (${HABILIDADES.corteReuk.dano + HABILIDADES.corteReuk.extra}). If you hit again, you leap and from the air aim the energy wave in the same kind of cone (${HABILIDADES.corteReuk.dano + 2 * HABILIDADES.corteReuk.extra}). The return cuts can only veer ${HABILIDADES.corteReuk.scope}°.` },
  'A.martilloIkik': { nombre: `Royal Hammer`, desc: (n) => `You raise your staff and bring it down in a line: ${HABILIDADES.martilloIkik.dano} damage. Anyone with 3 marks takes ${HABILIDADES.martilloIkik.extra} more, is stunned for ${HABILIDADES.martilloIkik.aturde} s and their marks are spent.` },
  'A.tunelIkik': { nombre: `Burrow`, desc: (n) => `You dig a tunnel: underground no one can reach you, you keep moving toward where you steer and pass under walls (not Nymora's or Kazaro's arena). You come out after traveling ${DISTE(HABILIDADES.tunelIkik.alcance)}, after ${fmtNE(HABILIDADES.tunelIkik.dur)} s or when you press again. Where you went in, ${HABILIDADES.tunelIkik.ratas} rats come out and bite for ${HABILIDADES.tunelIkik.viveRata} s.` },
  'A.marcasIkik': { nombre: `King's Mark`, desc: (n) => `Passive. Each basic attack leaves a mark (max ${HABILIDADES.marcasIkik.max}, they last ${HABILIDADES.marcasIkik.dur} s). Per mark: +${HABILIDADES.marcasIkik.dano} of your damage against them and ${Math.round(HABILIDADES.marcasIkik.lento * 100)}% slower. If they already have 3, each of your hits heals you ${HABILIDADES.marcasIkik.cura}.` },
  'A.saltoIkik': { nombre: `Bouncing Scepter`, desc: (n) => `You ride your staff and jump toward where you aim. Press again for the 2nd and 3rd jump (you have ${HABILIDADES.saltoIkik.espera} s for each). Each landing deals ${HABILIDADES.saltoIkik.dano} damage around you; the last one stuns for ${HABILIDADES.saltoIkik.aturde} s. Crowd control doesn't affect you while jumping.` },
  'A.escudoArkion': { nombre: `Abyssal Armor`, desc: (n) => `After ${fmtNE(HABILIDADES.escudoArkion.canal)} s you cover yourself with a ${HABILIDADES.escudoArkion.escudo} shield that lasts ${HABILIDADES.escudoArkion.dur} s or until it breaks. For ${HABILIDADES.escudoArkion.pesado} s you can't attack and are ${Math.round(HABILIDADES.escudoArkion.lento * 100)}% slower.` },
  'A.corrupcionArkion': { nombre: `Corrupted Ground`, desc: (n) => `The ground burns around you for ${HABILIDADES.corrupcionArkion.dur} s: ${HABILIDADES.corrupcionArkion.dps} damage per second to enemies inside. For each enemy hero inside, your basics deal +${HABILIDADES.corrupcionArkion.dano} and you're ${Math.round(HABILIDADES.corrupcionArkion.vel * 100)}% faster.` },
  'A.ondaArkion': { nombre: `Tyrant's Call`, desc: (n) => `You emit an expanding wave: enemies it touches are forced for ${HABILIDADES.ondaArkion.provoca} s to walk toward you (25% faster) and hit you with their basic. Meanwhile, you take ${Math.round(HABILIDADES.ondaArkion.reduce * 100)}% less damage and your passive goes up to 50%.` },
  'A.iaiAzka': { nombre: `Iai`, desc: (n) => `You channel for ${HABILIDADES.iaiAzka.canal} s and dash through with a slash: ${HABILIDADES.iaiAzka.dano} damage to every enemy you cross. If you hit a hero, for ${HABILIDADES.iaiAzka.ventana} s you can cut again instantly toward where the joystick points (another ${HABILIDADES.iaiAzka.dano}).` },
  'A.clonesAzka': { nombre: `Sakura Shadows`, desc: (n) => `You summon ${HABILIDADES.clonesAzka.cant} copies (${HABILIDADES.clonesAzka.vida} health) that run on their own toward different enemies, preferring heroes, and hit with your basic at half power. If they're destroyed, they leave a samurai seal for ${HABILIDADES.clonesAzka.sello} s: ${HABILIDADES.clonesAzka.danoSello} damage every ${HABILIDADES.clonesAzka.cadaSello} s and confuses enemies who step on it.` },
  'A.petalosAzka': { nombre: `Field of Petals`, desc: (n) => `You raise ${HABILIDADES.petalosAzka.cant} petals randomly around you (${HABILIDADES.petalosAzka.dur} s). An enemy who steps on one gets slashed by an illusion of you that appears just to cut: ${HABILIDADES.petalosAzka.dano} damage.` },
  'A.bolsaPippin': { nombre: `Coin Bag`, desc: (n) => `You have 2 bags (the 2nd, ${HABILIDADES.bolsaPippin.entre} s after the 1st; ${HABILIDADES.bolsaPippin.cd} s cooldown from the 1st). Lobs a coin bag: ${HABILIDADES.bolsaPippin.dano} damage in an area and marks enemies. Already marked ones take +${HABILIDADES.bolsaPippin.extra}, are stunned for ${HABILIDADES.bolsaPippin.aturde} s and lose 1 coin.` },
  'A.clonPippin': { nombre: `Golden Double`, desc: (n) => `After ${HABILIDADES.clonPippin.espera} s he leaves a copy of himself and turns invisible for ${HABILIDADES.clonPippin.invis} s. The copy (${HABILIDADES.clonPippin.vida} health) slowly turns to gold: whoever destroys it takes ${HABILIDADES.clonPippin.castigo} damage and is turned to gold for ${HABILIDADES.clonPippin.aturde} s.` },
  'A.nuggetPippin': { nombre: `Gold Nugget`, desc: (n) => `Channels for ${HABILIDADES.nuggetPippin.canal} s and throws a gold nugget: everything in the area (including you, your allies, summons and turrets) is turned to gold for ${HABILIDADES.nuggetPippin.para} s. When it ends, enemies take ${HABILIDADES.nuggetPippin.dano} + ${HABILIDADES.nuggetPippin.porMoneda} for each coin you have.` },
  'A.giroHazak': { nombre: `Scimitar Whirlwind`, desc: (n) => `Spins with his scimitars for ${HABILIDADES.giroHazak.dur} s: ${HABILIDADES.giroHazak.dano} damage every ${HABILIDADES.giroHazak.cada} s around him. Each hit on an enemy extends the spin by ${HABILIDADES.giroHazak.extiende} s (up to +${HABILIDADES.giroHazak.maxExtra} s). He can move, but not attack.` },
  'A.furiaHazak': { nombre: `Blood That Won't Fall`, desc: (n) => `Damaging enemies fills the fury (${HABILIDADES.furiaHazak.medidor}). When full, it activates: for ${HABILIDADES.furiaHazak.dur} s Hazak can't go below 1 health. If he goes ${HABILIDADES.furiaHazak.espera} s without dealing damage, the fury drains.` },
  'A.cimitarrasHazak': { nombre: `Blood Wheels`, desc: (n) => `Throws his two scimitars side by side: they travel up to ${HABILIDADES.cimitarrasHazak.alcance} (or a bit past the first hero they touch) and come back to Hazak. Each deals ${HABILIDADES.cimitarrasHazak.dano} and executes anyone left below ${Math.round(HABILIDADES.cimitarrasHazak.ejecuta * 100)}% health. Each execution lowers the cooldown by ${HABILIDADES.cimitarrasHazak.bajaCd} s and fills the fury.` },
  'A.estrellasEliza': { nombre: `Starfall`, desc: (n) => `You drop ${HABILIDADES.estrellasEliza.n} energy orbs from the sky, in a row toward where you aim. Each deals ${HABILIDADES.estrellasEliza.dano} damage, and each extra orb that hits the same enemy deals +${HABILIDADES.estrellasEliza.extra} (${HABILIDADES.estrellasEliza.dano}, ${HABILIDADES.estrellasEliza.dano + HABILIDADES.estrellasEliza.extra}, ${HABILIDADES.estrellasEliza.dano + 2 * HABILIDADES.estrellasEliza.extra}).` },
  'A.bumeranEliza': { nombre: `Star Boomerang`, desc: (n) => `You throw a boomerang of star energy that crosses the whole map and vanishes when it leaves. It grows as it travels. It stuns and damages every enemy it crosses: at the start, ${fmtNE(HABILIDADES.bumeranEliza.aturdeIni)} s and ${HABILIDADES.bumeranEliza.danoIni}; the farther it gets, the stronger, up to ${fmtNE(HABILIDADES.bumeranEliza.aturdeFin)} s and ${HABILIDADES.bumeranEliza.danoFin} on the other side of the map.` },
  'A.nocheEliza': { nombre: `Mantle of Night`, desc: (n) => `You and the allies around you (radius ${HABILIDADES.nocheEliza.radio}) turn invisible for ${HABILIDADES.nocheEliza.invis} s. Each one's next attack or ability (whichever comes first) deals +${HABILIDADES.nocheEliza.extra} damage. Attacking or using an ability breaks the invisibility.` },
  'A.saltoArgus': { nombre: `Runic Leap`, desc: (n) => `You vanish and reappear ${HABILIDADES.saltoArgus.dist} ahead, toward where you move (goes through walls). When you appear you release ${HABILIDADES.saltoArgus.runas} runes in all directions: ${HABILIDADES.saltoArgus.dano} damage each. ${HABILIDADES.saltoArgus.cargas} charges; the cooldown starts when you spend the second.` },
  'A.rayoArgus': { nombre: `Runic Beam`, desc: (n) => `You stand still and cast an electric beam that heads toward the nearest enemy hero, and then you turn it with the movement joystick: ${HABILIDADES.rayoArgus.dano} damage every ${fmtNE(HABILIDADES.rayoArgus.cada)} s to the first enemy it touches. It costs ${fmtNE(HABILIDADES.rayoArgus.manaSeg)} mana per second and lasts while you have mana (minimum ${HABILIDADES.rayoArgus.minimo} to cast it). Press again to stop it. A stun or a silence interrupts it.` },
  'A.bolaArgus': { nombre: `Runic Ball`, desc: (n) => `Uses mana (a bar of ${HABILIDADES.bolaArgus.mana}, refills on its own at +${HABILIDADES.bolaArgus.regen} per second when not in use). You turn into an energy ball that goes where you move the joystick and is steered with it: very fast and immune to damage and crowd control. Press again to come out; if mana runs out, you come out on your own. Each time you go through an enemy you damage them: ${HABILIDADES.bolaArgus.danoBase} at the start and +${HABILIDADES.bolaArgus.danoSuma} for every ${fmtNE(HABILIDADES.bolaArgus.danoCada)} s you've been flying. A full bar is enough for ${Math.round(HABILIDADES.bolaArgus.mana * HABILIDADES.bolaArgus.porDist)} of distance. If you're stunned or silenced outside the ball, you lose all your mana and the ult goes on cooldown for ${HABILIDADES.bolaArgus.bloqueo} s.` },
  'A.energiaKaio': { nombre: `Infuse Energy`, desc: (n) => `For ${HABILIDADES.energiaKaio.dur} s: +${Math.round(HABILIDADES.energiaKaio.vel * 100)}% speed and your attack charges recharge ${Math.round(HABILIDADES.energiaKaio.ritmo * 100)}% faster. When it ends, enemies near you are ${Math.round(HABILIDADES.energiaKaio.lento * 100)}% slower for ${HABILIDADES.energiaKaio.lentoDur} s. You also gain a ${HABILIDADES.energiaKaio.escudo} shield for ${fmtNE(HABILIDADES.energiaKaio.escudoDur)} s that burns nearby enemies: ${fmtNE(HABILIDADES.energiaKaio.escudoDano)} every ${fmtNE(HABILIDADES.energiaKaio.escudoCada)} s (up to ${Math.round(HABILIDADES.energiaKaio.escudoDano * HABILIDADES.energiaKaio.escudoDur / HABILIDADES.energiaKaio.escudoCada)}).` },
  'A.golpesKaio': { nombre: `Flurry of Fists`, desc: (n) => `You empower your next ${HABILIDADES.golpesKaio.golpes} basic attacks: each one stuns for ${fmtNE(HABILIDADES.golpesKaio.aturde)} s. When you use the last one, the stored energy bursts: ${HABILIDADES.golpesKaio.final} damage for each empowered hit each enemy took.` },
  'A.koKaio': { nombre: `K.O. Hook`, desc: (n) => `You channel for ${fmtNE(HABILIDADES.koKaio.canal)} s over a nearby point (interrupted if you're stunned or silenced). Then you step forward a bit and throw a hook: each enemy in the area loses ${Math.round(HABILIDADES.koKaio.pct * 100)}% of their max health.` },
  'A.misilesBipper': { nombre: `Homing Missiles`, desc: (n) => `You fire ${HABILIDADES.misilesBipper.misiles} missiles that chase different enemies with unlimited range: ${HABILIDADES.misilesBipper.dano} damage each. If both hit, the cooldown drops to ${HABILIDADES.misilesBipper.recargaAcierto} s. If a missile kills, you recover ${HABILIDADES.misilesBipper.cura} health. Only with the robot.` },
  'A.antenaBipper': { nombre: `Magnetic Field`, desc: (n) => `You plant an antenna at your feet for ${HABILIDADES.antenaBipper.dur} s. Within its field: your attack charges recharge ${Math.round(HABILIDADES.antenaBipper.ritmo * 100)}% faster; enemies below ${Math.round(HABILIDADES.antenaBipper.bajo * 100)}% health take ${Math.round(HABILIDADES.antenaBipper.vulnera * 100)}% more damage; and the enemy who damages you takes ${HABILIDADES.antenaBipper.shock} damage and is ${Math.round(HABILIDADES.antenaBipper.shockLento * 100)}% slower for ${HABILIDADES.antenaBipper.shockDur} s (once every ${HABILIDADES.antenaBipper.shockCada} s). Only with the robot.` },
  'A.robotBipper': { nombre: `Overload`, desc: (n) => `You jump out of the robot and it walks ${HABILIDADES.robotBipper.pasos} steps forward. After ${fmtNE(HABILIDADES.robotBipper.sobrecarga)} s it explodes: ${HABILIDADES.robotBipper.dano} damage and ${Math.round(HABILIDADES.robotBipper.lento * 100)}% slow for ${HABILIDADES.robotBipper.lentoDur} s around it, and drops ${HABILIDADES.robotBipper.piezas} parts that burst ${fmtNE(HABILIDADES.robotBipper.piezaRetraso)} s later with half the effect. Fixed ${HABILIDADES.robotBipper.cd} s cooldown (doesn't use a charge). On foot, after landing ${HABILIDADES.robotBipper.golpesVolver} sparks on heroes, this button brings the robot back at full health.` },
  'A.hundidoSmok': { nombre: `Sunken`, desc: (n) => `You sink into the ground for up to ${HABILIDADES.hundidoSmok.dur} s and move ${Math.round(HABILIDADES.hundidoSmok.vel * 100)}% faster. Nothing new can reach you, but effects you already had continue, and ally heals and shields still reach you. You leave a clone in your place with your current health for ${HABILIDADES.hundidoSmok.clonDur} s: it doesn't move, attacks with your basic, deals 50% less damage and takes 30% more. When it ends or if you press again, you reappear and leave another clone: ${n.dano} damage within a ${RADIOE(HABILIDADES.hundidoSmok.radio)} radius and ${fmtNE(HABILIDADES.hundidoSmok.confusion)} s of confusion.` },
  'A.esferaSmok': { nombre: `Smoke Sphere`, desc: (n) => `You throw a sphere up to ${DISTE(HABILIDADES.esferaSmok.alcance)} that opens into a cloud for ${HABILIDADES.esferaSmok.dur} s and grows every ${fmtNE(HABILIDADES.esferaSmok.cada)} s. Enemies inside are silenced, slow down ${Math.round(HABILIDADES.esferaSmok.lento * 100)}% more every 0.5 s (up to ${Math.round(HABILIDADES.esferaSmok.tope * 100)}%) and take ${n.tick} damage every 0.1 s. When it fades it leaves a clone of you in the center.` },
  'A.ocasoSmok': { nombre: `Dusk`, desc: (n) => `You channel for ${HABILIDADES.ocasoSmok.canal} s and dusk falls for ${HABILIDADES.ocasoSmok.dur} s: enemy heroes only see a small radius around them, a clone of you appears at the edge of each one's vision and they take ${n.dps} damage per second (${n.dpsCerca} if you're close).` },
  'A.munecoVudu': { nombre: `Voodoo Doll`, desc: (n) => `You release a doll that walks to the point (up to ${DISTE(HABILIDADES.munecoVudu.alcance)}) and plants itself there, invisible to enemies, for ${HABILIDADES.munecoVudu.dur} s. When an enemy enters its ${RADIOE(HABILIDADES.munecoVudu.radio)} radius, it bursts into a dust that lasts ${HABILIDADES.munecoVudu.formas.plantado.polvo} s: ${fmtNE(n.dano)} damage every ${fmtNE(HABILIDADES.munecoVudu.cada)} s to anyone inside, and enemies in the radius are charmed for ${HABILIDADES.munecoVudu.formas.plantado.encanto} s. If it touches an enemy while walking, it bursts early: ${HABILIDADES.munecoVudu.formas.caminando.polvo} s of dust and ${HABILIDADES.munecoVudu.formas.caminando.encanto} s of charm. Up to ${HABILIDADES.munecoVudu.max} on the map; 2 charges (the cooldown starts when you use the second).` },
  'A.calacaBambaa': { nombre: `Smoke Skull`, desc: (n) => `You release a skull that chases the enemy closest to where you aim for up to ${HABILIDADES.calacaBambaa.dur} s. When it reaches them it deals ${n.dano} damage and silences them for ${HABILIDADES.calacaBambaa.silencio} s. If it reaches a hero, you gain +${Math.round(HABILIDADES.calacaBambaa.prisa * 100)}% speed for ${HABILIDADES.calacaBambaa.prisaDur} s.` },
  'A.ancestroOlvidado': { nombre: `Forgotten Ancestor`, desc: (n) => `You channel for ${HABILIDADES.ancestroOlvidado.canal} s and raise a totem for ${HABILIDADES.ancestroOlvidado.dur} s (${RADIOE(HABILIDADES.ancestroOlvidado.radio)} radius). Each time an enemy inside casts an ability, the totem shoots a bolt at them: ${n.casteo} damage, +${n.casteoInc} for each ability they've already cast. Each ability of yours or an ally's that hits an enemy inside fires another bolt (once per ability and enemy while the totem lasts): ${n.golpe} damage, +${n.golpeInc} for each previous bolt. The bolts never miss. Basic attacks don't count.` },
  'A.cargaGolagore': { nombre: `Igneous Charge`, desc: (n) => `You charge in a straight line for up to ${fmtNE(HABILIDADES.cargaGolagore.dur)} s with +${Math.round(HABILIDADES.cargaGolagore.vel * 100)}% speed, unable to turn. When you hit an enemy or a wall, when it ends or if you press again, you strike within a ${RADIOE(HABILIDADES.cargaGolagore.radio)} radius: ${n.dano} damage and ${fmtNE(HABILIDADES.cargaGolagore.aturde)} s of stun. If you're stunned during the charge, it stops without a strike and you recover half the cooldown. You leave a trail of fire for ${HABILIDADES.cargaGolagore.fuegoDur} s: ${HABILIDADES.cargaGolagore.fuegoDano} damage per second to anyone who steps on it.` },
  'A.hachazoGolagore': { nombre: `Volcanic Axe`, desc: (n) => `You leap to a point up to ${DISTE(HABILIDADES.hachazoGolagore.alcance)} (${fmtNE(HABILIDADES.hachazoGolagore.salto)} s in the air; everyone sees where you'll land) and land with an axe blow: ${n.dano} damage within a ${RADIOE(HABILIDADES.hachazoGolagore.radio)} radius; those in the center take ${n.centro} and are stunned for ${fmtNE(HABILIDADES.hachazoGolagore.aturde)} s. In the air crowd control doesn't affect you. For each enemy stunned you gain ${HABILIDADES.hachazoGolagore.escudo} shield for ${HABILIDADES.hachazoGolagore.escudoDur} s (adds to your passive's).` },
  'A.fortalezaGolagore': { nombre: `Magma Core`, desc: (n) => `You channel for up to ${HABILIDADES.fortalezaGolagore.canal} s walking at ${Math.round(HABILIDADES.fortalezaGolagore.mueve * 100)}% speed (press again to explode sooner). Enemies within a ${RADIOE(HABILIDADES.fortalezaGolagore.radio)} radius are ${Math.round(HABILIDADES.fortalezaGolagore.lento * 100)}% slower and you take ${Math.round(HABILIDADES.fortalezaGolagore.red * 100)}% less damage. When it ends it explodes: ${n.dano} damage, +${n.porSeg} per second channeled, plus all the damage you took (before reduction), split among the enemies inside. If you're stunned or silenced, it explodes at that moment.` },
  'A.olaOra': { nombre: `Summon Wave`, desc: (n) => `First you mark where the wave starts (on you or up to ${DISTE(HABILIDADES.olaOra.alcance)}) and then where it runs (if you don't choose within ${HABILIDADES.olaOra.espera} s, it runs away from you). It travels ${DISTE(HABILIDADES.olaOra.largo)}: it deals ${n.dano} damage to enemies, drags them a bit and they're ${Math.round(n.lento * 100)}% slower for ${HABILIDADES.olaOra.lentoDur} s; allies it touches gain +${Math.round(n.vel * 100)}% speed for ${HABILIDADES.olaOra.velDur} s.` },
  'A.burbujaOra': { nombre: `Tide Bubble`, desc: (n) => `You mark a point up to ${DISTE(HABILIDADES.burbujaOra.alcance)}: the bubble forms over ${HABILIDADES.burbujaOra.canal} s in plain sight (you can move) and lasts ${fmtNE(HABILIDADES.burbujaOra.dur)} s, ${RADIOE(HABILIDADES.burbujaOra.radio)} radius. Enemy projectiles that cross it or come from inside deal ${Math.round(n.reduce * 100)}% less damage (not those from ults). When it pops, it heals allies inside ${n.cura} and deals ${n.dano} damage and ${Math.round(n.lento * 100)}% slow to enemies inside.` },
  'A.geiserOra': { nombre: `Geyser`, desc: (n) => `You channel for ${fmtNE(HABILIDADES.geiserOra.canal)} s (a stun or a silence interrupts it). Then, within a ${RADIOE(HABILIDADES.geiserOra.radio)} radius that follows you, geysers erupt for ${fmtNE(HABILIDADES.geiserOra.dur)} s, faster every second. Each deals ${n.dano} damage and lifts enemies for ${fmtNE(n.aturde)} s (stunned); when they land they're ${Math.round(n.lento * 100)}% slower for ${n.lentoDur} s.` },
  'A.cargaLegios': { nombre: `Cavalry Charge`, desc: (n) => `You charge for ${HABILIDADES.cargaLegios.dur} s without stopping (nothing interrupts it). Each second adds, up to 3 times: +${Math.round(n.vel * 100)}% speed and your next basic deals +${n.dano} damage, silences for ${n.silencio} s and slows ${Math.round(n.lento * 100)}% for ${HABILIDADES.cargaLegios.lentoDur} s, also to enemies within a ${RADIOE(HABILIDADES.cargaLegios.radio)} radius around the one hit. The stacks last ${fmtNE(HABILIDADES.cargaLegios.espera)} s or until you hit an enemy; if you hit during the charge, you spend what you have.` },
  'A.escudoJuramento': { nombre: `Shield of the Oath`, desc: (n) => `After ${fmtNE(HABILIDADES.escudoJuramento.demora)} s (you keep moving and nothing interrupts it) you guard yourself for ${HABILIDADES.escudoJuramento.dur} s: you take ${Math.round(HABILIDADES.escudoJuramento.reduce * 100)}% less damage from abilities and summons. When it ends, you gain a shield equal to the damage you took during that time (already reduced) for ${HABILIDADES.escudoJuramento.escudoDur} s.` },
  'A.porElRey': { nombre: `For the King`, desc: (n) => `After ${fmtNE(HABILIDADES.porElRey.canal)} s (nothing interrupts it) an aura with a ${RADIOE(HABILIDADES.porElRey.radio)} radius opens and follows you for ${HABILIDADES.porElRey.dur} s. Inside, you and your allies gain +${Math.round(n.vel * 100)}% speed, +${Math.round(n.dano * 100)}% damage and a ${n.escudo} shield (once). Enemies inside deal ${Math.round(n.debil * 100)}% less damage, and every ${fmtNE(HABILIDADES.porElRey.espadaCada)} s a sword falls on each of them: if they didn't move, ${n.espada} damage and ${Math.round(n.espadaLento * 100)}% slower for ${HABILIDADES.porElRey.espadaLentoDur} s.` },
  'A.manoInfierno': { nombre: `Hand of Hell`, desc: (n) => `A hand from hell sprouts at your feet and travels up to ${DISTE(HABILIDADES.manoInfierno.alcance)}; after a pause it comes back sweeping the ground: each enemy it touches on the way back takes ${n.dano} damage, is dragged toward where you cast it and left ${Math.round(n.lento * 100)}% slower for ${HABILIDADES.manoInfierno.lentoDur} s.` },
  'A.pozoSangre': { nombre: `Blood Pool`, desc: (n) => `You mark the ground up to ${DISTE(HABILIDADES.pozoSangre.alcance)}; after ${fmtNE(HABILIDADES.pozoSangre.canal)} s a pool with a ${RADIOE(HABILIDADES.pozoSangre.radio)} radius opens for ${HABILIDADES.pozoSangre.dur} s. Enemies inside are ${Math.round(n.lento * 100)}% slower and get a drop that bursts after ${HABILIDADES.pozoSangre.gotaDur} s: ${n.danos[0]} damage. Each burst spreads a drop to nearby enemies (${n.danos[1]}), and those to more (${n.danos[2]}). Each enemy gets each drop once per pool.` },
  'A.festinSangre': { nombre: `Blood Feast`, desc: (n) => `You channel for ${HABILIDADES.festinSangre.canal} s and nothing can stop you. You and allied heroes (not summons) within a ${RADIOE(HABILIDADES.festinSangre.radio)} radius gain a ${n.escudo} shield and, for ${HABILIDADES.festinSangre.dur} s, every second drain ${Math.round(n.pct * 100)}% of max health from enemies within ${DISTE(HABILIDADES.festinSangre.alcance)}. When it ends, each one gains a shield equal to ${Math.round(n.escudoFin * 100)}% of the health they consumed.` },
  'A.ascensionElfica': { nombre: `Elven Ascension`, desc: (n) => `You instantly reload ${HABILIDADES.ascensionElfica.rafagas} empowered charges: each basic attack is a volley of ${HABILIDADES.ascensionElfica.flechas} magic arrows (${n.dano} damage each) that go through walls and leave «Lire's Mark» for ${n.marcaDur} s (+${Math.round(n.marca * 100)}% damage taken). While it lasts you gain +${Math.round(n.ataque * 100)}% attack speed and +${Math.round(n.vel * 100)}% speed. It ends ${HABILIDADES.ascensionElfica.cola} s after the last volley, or after ${HABILIDADES.ascensionElfica.tope} s.` },
  'A.giroMartillo': { nombre: `Hammer Spin`, desc: (n) => `You spin your hammer around you: ${n.dano} damage to enemies within a ${RADIOE(HABILIDADES.giroMartillo.radio)} radius. If you hit 2 or more, heroes or summons, you gain a ${n.escudo} shield for ${HABILIDADES.giroMartillo.escudoDur} s.` },
  'A.muroAldor': { nombre: `Stone Wall`, desc: (n) => `You channel for ${HABILIDADES.muroAldor.canal} s while still moving: a wave travels along the ground up to ${DISTE(HABILIDADES.muroAldor.alcance)} (${n.dano} damage and ${Math.round(n.lento * 100)}% slower for ${fmtNE(HABILIDADES.muroAldor.lentoDur)} s) and at the end a stone wall rises for ${fmtNE(HABILIDADES.muroAldor.dur)} s. It blocks movement and projectiles, except those from ults. Instant leaps cross it.` },
  'A.ecosMartillo': { nombre: `Mountain Echo`, desc: (n) => `You channel for ${fmtNE(HABILIDADES.ecosMartillo.canal)} s (you and your allies see where the echoes will land): nothing stops you, though you take normal damage. Then you strike the ground and 3 echoes come out in a line, one every ${fmtNE(HABILIDADES.ecosMartillo.entre)} s, each 25% bigger than the last: ${n.dano} damage and ${Math.round(n.lento * 100)}% slower for ${fmtNE(HABILIDADES.ecosMartillo.lentoDur)} s. If an echo hits several enemy heroes, each takes +${n.porHeroe} for each extra hero. Each echo pushes enemies outward (stronger than your passive; if they hit the edge or a wall, 40 damage and 1 s of stun).` },
  'A.abanicosCruzados': { nombre: `Crossed Fans`, desc: (n) => `You throw your two fans in a curve, one on each side, to where you aim (up to ${DISTE(HABILIDADES.abanicosCruzados.alcance)}). They cross at the tip and come back crossed to you, even if you've moved. Each fan deals ${n.dano} damage on the way out and on the way back (${n.dano * 2} at the crossing).` },
  'A.abanicosViento': { nombre: `Fans to the Wind`, desc: (n) => `Your next ${HABILIDADES.abanicosViento.golpes} basic attacks are fans thrown up to ${DISTE(HABILIDADES.abanicosViento.alcance)}: +${n.extra} damage and ${Math.round(n.lento * 100)}% slower per fan, up to ${Math.round(HABILIDADES.abanicosViento.lentoMax * 100)}% (lasts ${fmtNE(HABILIDADES.abanicosViento.lentoDur)} s from the last one). You can keep using abilities. They're lost after ${HABILIDADES.abanicosViento.dura} s.` },
  'A.ojoVendaval': { nombre: `Eye of the Gale`, desc: (n) => `You rise for ${HABILIDADES.ojoVendaval.dur} s: still, unstoppable and taking ${Math.round(n.red * 100)}% less damage (except damage based on health percentage). Enemies within a ${RADIOE(HABILIDADES.ojoVendaval.radio)} radius are ${Math.round(n.lento * 100)}% slower. Press again to throw a wheel within that radius: ${n.dano} damage to whoever it reaches and then it spins in place for ${HABILIDADES.ojoVendaval.giro} s with ${n.dps} damage per second; each hit slows ${Math.round(HABILIDADES.ojoVendaval.lentoRueda * 100)}% more (stacks). A third press ends the levitation.` },
  'A.embate': { nombre: `Halberd Onslaught`, desc: (n) => `Up to 3 times, with ${HABILIDADES.embate.ventana} s between each: you advance spinning and strike ahead (${n.dano} damage); each spin that hits a hero heals you ${HABILIDADES.embate.cura}. The third also stuns for ${fmtNE(n.aturde)} s. If you're stunned or silenced, the current spin ends, but you can't continue the series.` },
  'A.totemGaia': { nombre: `Gaia's Totem`, desc: (n) => `You plant a carved totem at your feet for ${n.dur} s. In a small radius it heals allies ${n.cura} per second and deals ${n.dps} damage per second to enemies.` },
  'A.nephilim': { nombre: `Nephilim`, desc: (n) => `You transform into Nephilim for ${n.dur} s: you grow, drop your halberd and fight with your fists, regenerate ${n.regen} health per second and gain ${Math.round(n.bono * 100)}% attack damage, attack speed, speed and health (on top of the health you have when you transform). Your first ability becomes the Orb of Nature (${n.onda} damage and ${Math.round(n.lento * 100)}% slower for ${n.lentoDur} s, every ${fmtNE(HABILIDADES.nephilim.onda.cd)} s) and the totem is sealed.` },
  'A.almaErrante': { nombre: `Wandering Soul`, desc: (n) => `You release a soul that crosses the map in a straight line, speeding up, and comes back to the opposite edge. The first enemy hero it touches is cursed: ${n.dps} damage per second and ${Math.round(n.lento * 100)}% slower for ${n.dur} s, and silenced for the first ${fmtNE(n.silencio)} s. It goes through summons. If the cursed one dies with the curse on, you recover ${HABILIDADES.almaErrante.curaKill} health and the ability recharges instantly.` },
  'A.siega': { nombre: `Reap`, desc: (n) => `You channel for ${fmtNE(HABILIDADES.siega.canal)} s standing still (interrupted if you're stunned or silenced) and swing an arcing cut toward where you aim: enemies lose ${Math.round(n.pct * 100)}% of their current health and all their shields break. You recover ${HABILIDADES.siega.cura} health for each hero hit. It kills skeletons; it takes ${Math.round(n.pct * 100)}% of the golem's and the dragon's health.` },
  'A.pozoMaldad': { nombre: `Pit of Malice`, desc: (n) => `You aim at a point up to ${DISTE(HABILIDADES.pozoMaldad.alcance)} and channel for ${fmtNE(HABILIDADES.pozoMaldad.canal)} s standing still (interrupted if you're stunned or silenced). You appear there and silence nearby enemies for ${fmtNE(n.silencio)} s; the pit follows under your feet for ${n.dur} s: ${n.dps} damage per second and ${Math.round(n.lento * 100)}% slow to enemies inside. If an enemy hero dies in the pit, you recover ${HABILIDADES.pozoMaldad.curaKill} health.` },
  'A.mantoLuz': { nombre: `Mantle of Light`, desc: (n) => `You cover yourself with a mesh of light for ${n.dur} s: you take ${Math.round(n.reduce * 100)}% less damage from all sources and gain +${Math.round(n.vel * 100)}% speed.` },
  'A.secretoTemplario': { nombre: `Templar Secret`, desc: (n) => `For ${fmtNE(Math.round(HABILIDADES.secretoTemplario.dagas * HABILIDADES.secretoTemplario.cada * 10) / 10)} s you throw ${HABILIDADES.secretoTemplario.dagas} magic blades that spin in all directions up to ${DISTE(HABILIDADES.secretoTemplario.alcance)}; they come out from wherever you are and you can move. Each deals ${n.dano} damage to the first enemy it touches and sticks in them, or sticks in the ground. After ${HABILIDADES.secretoTemplario.vuelta} s they come back to you: they repeat the damage on whoever they were stuck in and damage every enemy they cross.` },
  'A.fisura': { nombre: `Fissure`, desc: (n) => `You split the ground in a straight line: ${n.dano} damage. If it hits a single enemy hero, it stuns them for ${fmtNE(n.aturde1)} s; if it hits 2 or more, only ${fmtNE(n.aturde2)} s. It leaves a rock wall for ${HABILIDADES.fisura.muro} s that blocks all bodies (including you and your allies); projectiles go through it.` },
  'A.grillete': { nombre: `Rock Shackle`, desc: (n) => `You channel for 1 s standing still (a stun or a silence interrupts it) and throw a rock in a straight line. The first hero it hits is chained to you for ${n.dur} s: you drag them toward you and they're ${Math.round(n.lento * 100)}% slower. While it lasts, you're also ${Math.round(n.lento * 100)}% slower. It deals no damage.` },
  'A.erupcion': { nombre: `Eruption`, desc: (n) => `Geysers burst from the ground in 3 rings, one after another and each farther from you. Each ring deals ${n.dano} damage to enemies in it. The last one pushes enemies away.` },
  'P.regenBestial': { nombre: `Beastly Regeneration`, desc: `If you take no damage for 3 s, you regenerate 10 health per second.` },
  'P.savia': { nombre: `Forest Sap`, desc: `Under a tree you recover 5 health per second.` },
  'P.almas': { nombre: `Soul Harvest`, desc: `When one of your summons is killed, you recover 15 health.` },
  'P.eco': { nombre: `Echo of the Road`, desc: `Healing your allies also charges your ult.` },
  'P.nubeVoladora': { nombre: `On the Cloud`, desc: `You float on your cloud and pass over obstacles (ice walls). Each hit on an enemy hero gives you +1% speed (up to +10%); after 1 s without damaging a hero, you lose 1% per second.` },
  'P.pasoSigiloso': { nombre: `Stealthy Step`, desc: `+10% speed if you haven't taken damage in the last 3 s.` },
  'P.festin': { nombre: `Feast`, desc: `When an enemy hero you damaged in the last 1.5 s dies, you recover 50 health.` },
  'P.sentidoAracnido': { nombre: `Spider Sense`, desc: `Invisible or hidden enemies who step on your web become visible to everyone.` },
  'P.furiaBosque': { nombre: `Forest Fury`, desc: `+3% speed for each enemy hero at medium range or closer (up to +30%).` },
  'P.ultimoAliento': { nombre: `Last Breath`, desc: `Below 30% health, your abilities recharge 25% faster.` },
  'P.sangreReal': { nombre: `Royal Blood`, desc: `Every 3 abilities you use, you recover 25 health.` },
  'P.curacionPlano': { nombre: `Healing from Beyond`, desc: `Every stun you cause heals you 15 health.` },
  'P.gotasSangre': { nombre: `Blood Drops`, desc: `Each hit of your abilities leaves a drop of blood on the enemy (up to 4; each hit refreshes them for 2 s): 5 damage per second per drop. Basic attacks don't leave drops, except the 3rd hit of Bloodthirst.` },
  'P.cartuchoDoble': { nombre: `Double Shell`, desc: `Every 4th shotgun blast comes out with 3 more pellets.` },
  'P.distanciaMaldita': { nombre: `Cursed Distance`, desc: `Your basic attacks deal +5 damage if they hit from the edge of your range (85% or more).` },
  'P.resonancia': { nombre: `Runic Resonance`, desc: `Each time your abilities damage an enemy you gain a stack (up to 5; they last 4 s and refresh when you add another): +3% speed and 3% less damage taken per stack.` },
  'P.actoFinal': { nombre: `Final Act`, desc: `Each time you damage an enemy you add a stack to them (lost after 2 s without adding one). At 10, they're cursed: 20 damage per second for 2 s.` },
  'P.marcaRin': { nombre: `Fencing Mark`, desc: `Your abilities mark the enemies they hit (each ability can mark once every 10 s). Your Thrust jumps to a marked enemy and deals +10 (jumping spends the mark); it also jumps to your spirit swords.` },
  'P.presaZinro': { nombre: `Cornered Prey`, desc: `Enemies under any crowd control effect (stun, confusion, slow, curse, silence…) take 2% more damage from all sources while it lasts.` },
  'P.saviaXerxius': { nombre: `Shared Sap`, desc: `When the nearest allied hero within a small radius around you recovers health, you recover 5% of that amount.` },
  'P.duelo': { nombre: `One on One`, desc: `If there's only one enemy hero near you, you take 5% less damage from all sources.` },
  'P.guardianOm': { nombre: `Temple Guardian`, desc: `When your team fights at a disadvantage (it has dead heroes and there are more enemies alive than allies), you and your allies take 10% less damage from all sources.` },
  'P.toxinaJuice': { nombre: `Toxin`, desc: `Enemies who spend 2 s under his abilities (cloud, pools or dart) are intoxicated for 3 s: 1 damage every 0.1 s.` },
  'P.petroleoZeek': { nombre: `Oil`, desc: `Your fireballs leave an oil charge on the enemy (up to 3, they last 5 s). Each charge adds 5 damage to every hit of your abilities (in the ult, once per enemy).` },
  'P.savianNymora': { nombre: `Wandering Sap`, desc: `Your butterflies go through your allies and heal them 5 as they pass. You respawn 10% faster.` },
  'P.recargaMiller': { nombre: `Quick Hand`, desc: `When you fire your basic attack you have a 10% chance to instantly reload 1 bullet and lower your Roll's wait by 1 s (once every 3 s).` },
  'P.resacaTon': { nombre: `Happy Hangover`, desc: `Each time an enemy hero gets confused, you recover 5 health (at most once every 2 s).` },
  'P.botinHamsa': { nombre: `Loot`, desc: `Killing an enemy hero with an ability heals you 10 health.` },
  'P.reservaMaya': { nombre: `Tea Reserve`, desc: `Each time you heal an ally you gain 1 charge. With 10 charges, a hit that would kill you leaves you at 100 health and spends the charges (10 s cooldown).` },
  'P.furiaRonin': { nombre: `Infernal Fury`, desc: `Below 20% of your health, you deal 10% more damage.` },
  'P.impulsoReuk': { nombre: `Momentum`, desc: `When you finish an ability, you gain 20% movement speed for 2.5 s.` },
  'P.ratasIkik': { nombre: `A Thousand Rats`, desc: `Each basic leaves a mark (max 3, they last 5 s): +2 of your damage against the marked one and 4% slower per mark; at 3, each of your hits heals you 20. When you die you split into 15 rats (10 health each) that run aimlessly around the map and bite anyone who crosses them head-on. If any are left after 6 s, you come back where one is with 5% health per living rat. It only counts as a death if you don't come back. Once every 40 s.` },
  'P.tormentaArkion': { nombre: `Contained Storm`, desc: `When you're hit by a basic attack or a summon's blow (not turrets), you have a 20% chance that a bolt deals 20 damage to a random enemy or summon near you.` },
  'P.desenvaineAzka': { nombre: `Quick Draw`, desc: `Runs with her katana sheathed. The first hit after 2 s without attacking comes from a quick draw and deals +25% damage.` },
  'P.monedasPippin': { nombre: `Stolen Coins`, desc: `His abilities mark enemies. If a marked enemy takes damage from Pippin, they drop 1 coin (once every 10 s per enemy), and also if they die marked. Pippin picks them up by walking over them: each one adds +1 damage to his basics and abilities. When he dies he loses them all.` },
  'P.estallidoHazak': { nombre: `Last Breath`, desc: `When he dies, his tattoos burst: 25 damage to enemies around him (small radius).` },
  'P.estrelladaEliza': { nombre: `Starry Night`, desc: `Every 3 basic attacks that hit, when the next one hits a star falls from the sky on that spot 0.25 s later: 40 damage in a small area (it can miss if the enemy moves).` },
  'P.ecoArgus': { nombre: `Mana Remnants`, desc: `Each basic attack that hits gives you 5 mana. When an enemy dies, it leaves a mana refill (+25) on the ground for 20 s.` },
  'P.ritmoKaio': { nombre: `Combat Rhythm`, desc: `You alternate two boosts: 5 s with +5% speed, 5 s with nothing, 5 s with +5% attack damage, 5 s with nothing, and it starts over.` },
  'P.dosVidasBipper': { nombre: `Two Lives`, desc: `` },
  'P.ecosSmok': { nombre: `Smoke Echoes`, desc: `Every 4th basic attack of yours that hits leaves a clone where you are. When enemies destroy one of your clones, your abilities recharge 0.5 s (not the ult).` },
  'P.amuletosBambaa': { nombre: `Old Amulets`, desc: `Enemy crowd control effects (stun, silence, slow, confusion and others) last 5% less on you.` },
  'P.corazaMagma': { nombre: `Magma Armor`, desc: `Each time you hit 2 or more enemies (heroes or summons) with an ability, you gain a 30 shield for 4 s (doesn't stack: it refreshes) and your next ability burns the enemies it hits: 25 damage over 2 s.` },
  'P.pasoEnFalso': { nombre: `Misstep`, desc: `You have a 5% chance to fully dodge an enemy basic attack (from heroes or summons). After dodging, 3 s without being able to do it again.` },
  'P.gotasOra': { nombre: `Suspended Drops`, desc: `Every 3 basic attacks that hit, you heal 15 and heal a nearby ally 15 (up to medium range).` },
  'P.juicioDorado': { nombre: `Royal Judgment`, desc: `When an ability hits you, a spear falls on a random enemy near you: 25 damage and 10% slower for 2.5 s. Once every 2.5 s.` },
  'P.sedArcana': { nombre: `Arcane Thirst`, desc: `If you deal 100 damage with abilities within 15 s (from the first hit), you recover 50 health. If that takes you over your max health, even by 1, you gain a 25 shield. Then the passive recharges for 10 s. The bar under your feet shows how far along you are.` },
  'P.templeEnano': { nombre: `Dwarven Temper`, desc: `` },
  'P.flotar': { nombre: `Float`, desc: `Every 3 abilities you use you gain +5% speed for 4 s (8 s recharge; while recharging, they don't count).` },
  'P.pielBrasa': { nombre: `Ember Skin`, desc: `You take 10% less damage from basic attacks.` },
  'P.dueloBosque': { nombre: `Forest Mourning`, desc: `For each dead allied hero you regenerate 5 health per second, until they respawn.` },
  'P.mantoSombras': { nombre: `Mantle of Shadows`, desc: `While channeling Reap or Pit of Malice you take 10% less damage. You also gain +10% speed for each enemy hero at 25% health or less.` },
  'P.pactoSangre': { nombre: `Blood Pact`, desc: `Every 3 attacks on the same enemy within 3 s a seal explodes: 10 damage and +5% speed for 3 s.` },
  'P.temblor': { nombre: `Tremor`, desc: `Every third punch on the same enemy slows them 10% for 4 s.` },
};
const PLANTILLAS_EN = {
  'P.yetiAnya': ['Al alcanzar {0} veces a enemigos con tus habilidades aparece un Mini Yeti ({1} de vida) que pega cuerpo a cuerpo: {2} de daño. Los enemigos en su radio pequeño van {3}% más lentos. Recibe {4}% menos de daño de habilidades. Queda hasta que lo maten; después, {5} s de espera.', 'After hitting enemies {0} times with your abilities a Mini Yeti appears ({1} health) and fights up close: {2} damage. Enemies in its small radius are {3}% slower. It takes {4}% less ability damage. It stays until killed; then there is a {5} s wait.'],
  'P.partesParts': ['Al morir te desarmas en {0} partes de {1} de vida: {2} caminan hacia la central. Si la central sobrevive, vuelves con {3}% de vida, {4}% menos por cada parte que no llegue. Si no llega ninguna, mueres. Una vez cada {5} s.', 'When you die you fall apart into {0} parts with {1} health: {2} walk toward the central one. If the central part survives, you come back with {3}% health, {4}% less for each part that does not arrive. If none arrive, you die. Once every {5} s.'],
"A.terremoto": [
"Durante {0} s, cada paso largo dispara {1} piedras a tu alrededor: {2} de daño, {3} a invocaciones.",
"For {0} s, every long stride fires {1} rocks around you: {2} damage, {3} to summons."
],
"A.bendicion": [
"Canalizas {0} s (se corta si te aturden o silencian) y curas {1} de vida a ti y a los aliados en un radio grande. Quien pase su vida máxima con esta curación, aunque sea por {2} punto, gana un escudo de {3} por {4} s.",
"You channel for {0} s (interrupted if you're stunned or silenced) and heal {1} health to yourself and allies in a large radius. Anyone whose health goes over max with this heal, even by {2} point, gains a {3} shield for {4} s."
],
"A.manosRayo": [
"Disparas {0} rayos seguidos sin gastar cargas: {1} de daño cada uno, y un rebote del {2}% al enemigo más cercano.",
"You fire {0} bolts in a row without spending charges: {1} damage each, and a {2}% bounce to the nearest enemy."
],
"A.tejer": [
"Tejes una telaraña donde estás por {0} s ({1} cargas, que vuelven de a una cada {2} s; hasta {3} telas a la vez, sin tocarse). Sobre ella ganas +{4}% de recarga de ataque y +{5}% de velocidad, y recibes {6}% menos de daño. Los enemigos que la pisan van {7}% más lentos.",
"You weave a web where you stand for {0} s ({1} charges, which come back one at a time every {2} s; up to {3} webs at once, not touching). On it you gain +{4}% attack recharge and +{5}% speed, and take {6}% less damage. Enemies who step on it are {7}% slower."
],
"A.decimar": [
"Giras la lanza durante {0} s: {1} de daño cada {2} s a los enemigos cercanos ({3} en total). Mientras giras, ningún control te afecta. Puedes moverte y usar tus otras habilidades, pero no atacar.",
"You spin your spear for {0} s: {1} damage every {2} s to nearby enemies ({3} in total). While spinning, no crowd control affects you. You can move and use your other abilities, but not attack."
],
"A.granBombazo": [
"Marcas una zona; a los {0} s cae un bombazo: {1} de daño a los enemigos dentro y también a ti (no a tus aliados).",
"You mark an area; after {0} s a blast falls: {1} damage to enemies inside and to you as well (not to your allies)."
],
"A.sedSangre": [
"Tus próximos {0} ataques básicos (en {1} s) hacen +{2}% de la vida máxima del enemigo como daño extra. El tercero te cura lo mismo que el daño que hace.",
"Your next {0} basic attacks (within {1} s) deal +{2}% of the enemy's max health as extra damage. The third heals you as much as the damage it deals."
],
"A.patadaFenix": [
"Cargas una patada hasta {0} s: su alcance crece de distancia muy corta a media en {1} s. Vuelve a apretar para saltar (al final de la carga saltas solo). El primer enemigo que alcanzas recibe {2} de daño, se quema ({3} por segundo durante {4} s) y queda {5}% más lento {6} s. La carga se corta si te aturden o silencian.",
"You charge a kick for up to {0} s: its range grows from very short to medium over {1} s. Press again to jump (at the end of the charge you jump on your own). The first enemy you reach takes {2} damage, burns ({3} per second for {4} s) and is {5}% slower for {6} s. The charge is interrupted if you're stunned or silenced."
],
"A.trampasZinro": [
"Dejas una trampa invisible a tus pies; puedes dejar hasta {0} (separadas entre sí) en {1} s antes de la recarga. El enemigo que la pisa recibe {2} de daño y queda {3}% más lento {4} s y queda a tierra: no puede usar saltos, cargas, embestidas ni teletransportes, y si estaba en medio de uno se corta (si ya está atrapado, solo el daño). Tú y tus aliados cerca de un atrapado ganan +{5}% de velocidad.",
"You leave an invisible trap at your feet; you can leave up to {0} (apart from each other) within {1} s before the cooldown. The enemy who steps on it takes {2} damage, is {3}% slower for {4} s and is grounded: they can't use leaps, charges, dashes or teleports, and if they were in the middle of one it's interrupted (if already trapped, only the damage). You and your allies near a trapped enemy gain +{5}% speed."
],
"A.tormentaAnn": [
"Canalizas {0} s y saltas hasta un punto a distancia larga; mientras vuelas, cae una lluvia debajo de ti: {1} de daño por gota y {2}% más lento por gota (hasta {3}%). Al aterrizar disparas de vuelta por todo el camino del salto: {4} de daño.",
"You channel for {0} s and jump to a point at long range; while you fly, rain falls below you: {1} damage per drop and {2}% slower per drop (up to {3}%). When you land you fire back along the whole jump path: {4} damage."
],
"A.sacrificioOm": [
"Actívalo o desactívalo cuando quieras. Mientras está activo, cada {0} s pierdes el {1}% de tu vida actual y cada aliado cerca de ti (radio mediano) se cura esa misma cantidad.",
"Turn it on or off whenever you want. While active, every {0} s you lose {1}% of your current health and each ally near you (medium radius) heals that same amount."
],
"A.totemOm": [
"Plantas un tótem que gira por {0} s y bloquea el paso como un muro. Cada {1} s dispara {2} bolas de fuego en distintas direcciones: {3} de daño cada una.",
"You plant a totem that spins for {0} s and blocks the way like a wall. Every {1} s it fires {2} fireballs in different directions: {3} damage each."
],
"A.murallaOm": [
"Abres una fisura hacia adelante que aturde {0} s a los enemigos que alcanza. A los {1} s se levantan murallas a ambos lados y al fondo, formando un pasillo cerrado por {2} s. Desde la muralla del fondo salen {3} bolas de fuego por el pasillo: {4} de daño cada una.",
"You open a fissure forward that stuns the enemies it reaches for {0} s. After {1} s, walls rise on both sides and at the far end, forming a closed corridor for {2} s. From the far wall, {3} fireballs shoot down the corridor: {4} damage each."
],
"A.nubeJuice": [
"Te rodea una nube de gas {0} s que te sigue y crece: {1} de daño por segundo y {2}% de lentitud a los enemigos dentro.",
"A cloud of gas surrounds you for {0} s, following you and growing: {1} damage per second and {2}% slow to enemies inside."
],
"A.frascosJuice": [
"Lanzas un frasco en parábola a cada héroe enemigo a distancia media o menos (cae donde estaba: puede fallar). Deja un pozo {0} s: {1} de daño por segundo y {2}% de lentitud (los pozos se suman).",
"You lob a flask at each enemy hero at medium range or closer (it lands where they were: it can miss). It leaves a pool for {0} s: {1} damage per second and {2}% slow (pools stack)."
],
"A.dardoJuice": [
"Lanzas un dardo que atraviesa invocaciones. Al héroe alcanzado le sale tu Nube tóxica y lo sigue {0} s ({1} de daño por segundo a él y a sus aliados dentro). Sus aliados que pasen más de {2} s cerca de un envenenado también se contagian. Quien muera envenenado deja un pozo de veneno.",
"You throw a dart that goes through summons. Your Toxic Cloud sprouts on the hero hit and follows them for {0} s ({1} damage per second to them and their allies inside). Their allies who spend more than {2} s near a poisoned one also get infected. Anyone who dies poisoned leaves a pool of poison."
],
"A.rodadaZeek": [
"Ruedas envuelto en fuego a distancia media hacia donde apuntas. Si chocas con un enemigo, se corta: {0} de daño y lo empujas. Si no, al final chocas como contra una pared y retrocedes un poco. Al terminar, tú y los enemigos cerca quedan aturdidos {1} s.",
"You roll wrapped in fire up to medium range toward where you aim. If you hit an enemy, it stops: {0} damage and you push them. If not, at the end you crash as if into a wall and bounce back a bit. When it ends, you and nearby enemies are stunned for {1} s."
],
"A.columnasZeek": [
"Levantas {0} columnas de fuego en línea hacia donde apuntas: la primera frente a ti y las siguientes más lejos, una tras otra. Cada una hace {1} de daño y el fuego queda {2} s quemando ({3} de daño por segundo) a quien lo toque.",
"You raise {0} fire columns in a line toward where you aim: the first in front of you and the next ones farther, one after another. Each deals {1} damage and the fire keeps burning for {2} s ({3} damage per second) for anyone who touches it."
],
"A.alientoZeek": [
"Te inflas y respiras fuego {0} s sin moverte; giras el chorro con el joystick. El fuego se ensancha hacia la punta y hace {1} de daño por segundo a todos los enemigos dentro, igual cerca que en la punta. Al primer contacto quedan quemados: tras {2} s reciben {3} de daño por segundo durante {4} s (una vez por ulti). Un aturdimiento o un silencio lo cortan.",
"You puff up and breathe fire for {0} s without moving; you turn the stream with the joystick. The fire widens toward the tip and deals {1} damage per second to all enemies inside, the same up close as at the tip. On first contact they're scorched: after {2} s they take {3} damage per second for {4} s (once per ult). A stun or a silence interrupts it."
],
"A.truequeNymora": [
"Lanzas un hechizo en línea: cambias de lugar con el primer héroe que alcanza, aliado o enemigo. Si es un enemigo, queda confundido {0} s.",
"You cast a spell in a line: you swap places with the first hero it reaches, ally or enemy. If it's an enemy, they're confused for {0} s."
],
"A.unionNymora": [
"Te unes al héroe más cercano a distancia corta (aliado o enemigo) durante {0} s: no te pueden dañar. Ese héroe recibe {1} de daño por segundo si es enemigo o {2} de curación por segundo si es aliado; a su alrededor, los demás enemigos y aliados reciben la mitad. Si te uniste a un enemigo, al terminar los héroes enemigos cerca quedan confundidos {3} s.",
"You bond with the nearest hero at short range (ally or enemy) for {0} s: you can't be damaged. That hero takes {1} damage per second if they're an enemy or {2} healing per second if they're an ally; around them, other enemies and allies get half. If you bonded with an enemy, when it ends nearby enemy heroes are confused for {3} s."
],
"A.muroNymora": [
"Durante {0} s dejas un muro detrás de ti a medida que caminas, hasta que se te acaba la tinta (un largo de distancia larga; vuelve a apretar para terminarlo antes). El muro dura {1} s: nadie lo cruza, ni aliados ni enemigos, y frena todos los proyectiles y habilidades, incluso los de ultis; nada daña ni cura a través de él (salvo las áreas que lo tocan).",
"For {0} s you leave a wall behind you as you walk, until your ink runs out (long range in length; press again to finish it sooner). The wall lasts {1} s: no one crosses it, neither allies nor enemies, and it stops all projectiles and abilities, even those from ults; nothing damages or heals through it (except areas that touch it)."
],
"A.petalosAzka": [
"Levantas {0} pétalos que vuelan a tu alrededor, llevados por el viento, durante {1} s. Al enemigo que toca uno, una ilusión tuya le da un sablazo: {2} de daño. Dentro del campo vas {3}% más rápido.",
"You raise {0} petals that fly around you, carried by the wind, for {1} s. An enemy who touches one gets slashed by an illusion of you: {2} damage. Inside the field you're {3}% faster."
],
"A.bolsaPippin": [
"Lanzas una bolsa de monedas en parábola: {0} de daño en un área y marca a los enemigos. A los ya marcados les hace +{1}, los aturde {2} s y les saca {3} moneda. Tienes {4} bolsas: la {5}.ª se habilita {6} s después de la {7}.ª, y la recarga de {8} s corre desde la {9}.ª.",
"You lob a coin bag: {0} damage in an area and marks enemies. Already marked ones take +{1}, are stunned for {2} s and lose {3} coin. You have {4} bags: the {5}nd becomes available {6} s after the {7}st, and the {8} s cooldown runs from the {9}st."
],
"A.clonPippin": [
"Tras {0} s dejas una copia tuya y te vuelves invisible {1} s. La copia ({2} de vida, {3} s) se va volviendo de oro: quien la destruya recibe {4} de daño y queda {5} s convertido en oro, sin poder actuar.",
"After {0} s you leave a copy of yourself and turn invisible for {1} s. The copy ({2} health, {3} s) slowly turns to gold: whoever destroys it takes {4} damage and is turned to gold for {5} s, unable to act."
],
"A.nuggetPippin": [
"Canalizas {0} s y lanzas una pepita de oro: todo lo que esté en el área (también tú, tus aliados, invocaciones y torretas) queda {1} s convertido en oro, sin poder actuar. Al terminar, los enemigos reciben {2} de daño, +{3} por cada moneda que tengas.",
"You channel for {0} s and throw a gold nugget: everything in the area (including you, your allies, summons and turrets) is turned to gold for {1} s, unable to act. When it ends, enemies take {2} damage, +{3} for each coin you have."
],
"A.giroHazak": [
"Giras con tus cimitarras {0} s: {1} de daño cada {2} s a tu alrededor. Cada golpe a un enemigo alarga el giro {3} s (hasta +{4} s). Puedes moverte, pero no atacar.",
"You spin with your scimitars for {0} s: {1} damage every {2} s around you. Each hit on an enemy extends the spin by {3} s (up to +{4} s). You can move, but not attack."
],
"A.furiaHazak": [
"Dañar a héroes enemigos llena tu furia ({0}). Con la furia llena, actívala: por {1} s no puedes bajar de {2} de vida. Si pasas {3} s sin dañar, la furia baja.",
"Damaging enemy heroes fills your fury ({0}). With full fury, activate it: for {1} s you can't go below {2} health. If you go {3} s without dealing damage, the fury drains."
],
"A.cimitarrasHazak": [
"Lanzas tus dos cimitarras en paralelo: llegan a distancia larga (o un poco más allá del primer héroe que tocan) y vuelven a ti. Cada una hace {0} de daño y ejecuta a quien quede bajo el {1}% de vida. Cada ejecución baja {2} s la recarga y llena tu furia.",
"You throw your two scimitars side by side: they reach long range (or a bit past the first hero they touch) and come back to you. Each deals {0} damage and executes anyone left below {1}% health. Each execution lowers the cooldown by {2} s and fills your fury."
],
"A.estrellasEliza": [
"Haces caer {0} estrellas en fila hacia donde apuntas. Cada una hace {1} de daño, y cada estrella más que golpea al mismo enemigo hace +{2} ({3}, {4}, {5}).",
"You drop {0} stars in a row toward where you aim. Each deals {1} damage, and each extra star that hits the same enemy deals +{2} ({3}, {4}, {5})."
],
"A.bumeranEliza": [
"Lanzas un bumerán que cruza todo el mapa y desaparece al salir. Crece mientras viaja. Aturde y daña a todos los enemigos que atraviesa: cerca de ti, {0} s y {1} de daño; cuanto más lejos llega, más fuerte, hasta {2} s y {3} al otro lado del mapa. Los muros lo frenan.",
"You throw a boomerang that crosses the whole map and vanishes when it leaves. It grows as it travels. It stuns and damages every enemy it crosses: near you, {0} s and {1} damage; the farther it gets, the stronger, up to {2} s and {3} on the other side of the map. Walls stop it."
],
"A.nocheEliza": [
"Tú y los aliados a tu alrededor (radio mediano) se vuelven invisibles por {0} s. El siguiente ataque o habilidad de cada uno (lo que use primero) hace +{1} de daño. Atacar o usar una habilidad rompe la invisibilidad.",
"You and the allies around you (medium radius) turn invisible for {0} s. Each one's next attack or ability (whichever comes first) deals +{1} damage. Attacking or using an ability breaks the invisibility."
],
"A.saltoArgus": [
"Desapareces y apareces {0} más adelante, hacia donde te mueves (atraviesa muros). Al aparecer sueltas {1} runas en todas las direcciones: {2} de daño cada una.",
"You vanish and reappear {0} ahead, toward where you move (goes through walls). When you appear you release {1} runes in all directions: {2} damage each."
],
"A.rayoArgus": [
"Te quedas quieto y lanzas un rayo de alcance largo hacia el héroe enemigo más cercano; luego lo giras con el joystick de movimiento. Atraviesa a los enemigos (los muros lo cortan): a cada uno le hace {0} de daño al tocarlo (una vez por activación y como mucho cada {1} s por enemigo) y {2} de daño por segundo mientras sigue dentro. Gasta {3} de maná por segundo y dura mientras tengas maná (mínimo {4} para lanzarlo). Vuelve a apretar para cortarlo. Un aturdimiento o un silencio lo cortan.",
"You stand still and cast a long-range beam toward the nearest enemy hero; then you turn it with the movement joystick. It goes through enemies (walls cut it): each one takes {0} damage when touched (once per activation and at most every {1} s per enemy) and {2} damage per second while they stay in it. It costs {3} mana per second and lasts while you have mana (minimum {4} to cast it). Press again to stop it. A stun or a silence interrupts it."
],
"A.bolaArgus": [
"Te conviertes en una bola de energía que sale hacia donde mueves el joystick y se dirige con él: muy rápida y sin recibir daño ni control. Gasta maná mientras vuela (barra de {0}; se llena sola a +{1} por segundo cuando no la usas). Vuelve a apretar para salir; si se acaba el maná, sales solo. Cada vez que atraviesas a un enemigo le haces {2} de daño, +{3} por cada {4} s que llevas volando. Si te aturden o silencian fuera de la bola, pierdes todo el maná y la ulti queda en recarga {5} s.",
"You turn into an energy ball that goes where you move the joystick and is steered with it: very fast and immune to damage and crowd control. It uses mana while flying (a bar of {0}; refills on its own at +{1} per second when not in use). Press again to come out; if mana runs out, you come out on your own. Each time you go through an enemy you deal {2} damage, +{3} for every {4} s you've been flying. If you're stunned or silenced outside the ball, you lose all your mana and the ult goes on cooldown for {5} s."
],
"A.misilesBipper": [
"Lanzas {0} misiles que persiguen a enemigos distintos sin límite de alcance: {1} de daño cada uno. Si los dos aciertan, la recarga baja a {2} s. Solo con el robot.",
"You fire {0} missiles that chase different enemies with unlimited range: {1} damage each. If both hit, the cooldown drops to {2} s. Only with the robot."
],
"A.robotBipper": [
"Saltas del robot: este camina {0} pasos hacia adelante y, tras {1} s, explota: {2} de daño y {3}% más lento por {4} s alrededor, y suelta {5} piezas que estallan {6} s después con la mitad del efecto. Recarga fija de {7} s (no usa carga). A pie, con {8} chispas acertadas a héroes, este botón recupera el robot con toda su vida.",
"You jump out of the robot: it walks {0} steps forward and, after {1} s, explodes: {2} damage and {3}% slow for {4} s around it, and drops {5} parts that burst {6} s later with half the effect. Fixed {7} s cooldown (doesn't use a charge). On foot, after landing {8} sparks on heroes, this button brings the robot back at full health."
],
"A.ocasoSmok": [
"Canalizas {0} s y cae el ocaso por {1} s: los héroes enemigos solo ven un radio pequeño a su alrededor, aparece un clon tuyo en el borde de la visión de cada uno. Los que están cerca de ti reciben {2} de daño por segundo; los demás, ninguno.",
"You channel for {0} s and dusk falls for {1} s: enemy heroes only see a small radius around them, and a clone of you appears at the edge of each one's vision. Those near you take {2} damage per second; the rest, none."
],
"A.ecosMartillo": [
"Canalizas {0} s (tú y tus aliados ven dónde caerán los ecos): nada te detiene, aunque recibes daño normal. Luego golpeas el suelo y salen {1} ecos en línea, uno cada {2} s y cada uno {3}% más grande que el anterior: {4} de daño, {5} s aturdidos y {6}% más lentos por {7} s. Si un eco alcanza a varios héroes enemigos, cada uno recibe +{8} por cada héroe extra. Cada eco empuja a los enemigos hacia afuera (más fuerte que tu pasiva; si chocan contra el borde o un muro, {9} de daño y {10} s aturdidos).",
"You channel for {0} s (you and your allies see where the echoes will land): nothing stops you, though you take normal damage. Then you strike the ground and {1} echoes come out in a line, one every {2} s, each {3}% bigger than the last: {4} damage, {5} s of stun and {6}% slower for {7} s. If an echo hits several enemy heroes, each takes +{8} for each extra hero. Each echo pushes enemies outward (stronger than your passive; if they hit the edge or a wall, {9} damage and {10} s of stun)."
],
"A.nephilim": [
"Te transformas en Nephilim por {0} s: regeneras {1} de vida por segundo y ganas {2}% de daño de ataque, velocidad de ataque, velocidad y vida (sobre la vida que tienes al transformarte). Tu primera habilidad pasa a ser el Orbe de la naturaleza ({3} de daño y {4}% más lento por {5} s, cada {6} s) y el tótem queda sellado.",
"You transform into Nephilim for {0} s: you regenerate {1} health per second and gain {2}% attack damage, attack speed, speed and health (on top of the health you have when you transform). Your first ability becomes the Orb of Nature ({3} damage and {4}% slower for {5} s, every {6} s) and the totem is sealed."
],
"A.almaErrante": [
"Sueltas un alma que cruza el mapa en línea recta, acelerando, y vuelve hasta el borde contrario. El primer héroe enemigo que toca queda maldito: {0} de daño por segundo y {1}% más lento por {2} s, y silenciado los primeros {3} s. Atraviesa invocaciones. Si el maldito muere con la maldición encima, recuperas {4} de vida y la habilidad se recarga al instante. Si alcanza a un enemigo, durante {5} s puedes volver a apretar para aparecer a su espalda.",
"You release a soul that crosses the map in a straight line, speeding up, and comes back to the opposite edge. The first enemy hero it touches is cursed: {0} damage per second and {1}% slower for {2} s, and silenced for the first {3} s. It goes through summons. If the cursed one dies with the curse on, you recover {4} health and the ability recharges instantly. If it hits an enemy, for {5} s you can press again to appear behind them."
],
"P.regenBestial": [
"Si no recibes daño en {0} s, regeneras {1} de vida por segundo.",
"If you take no damage for {0} s, you regenerate {1} health per second."
],
"P.furiaBosque": [
"+{0}% de velocidad por cada héroe enemigo a distancia media o menos (máximo +{1}%).",
"+{0}% speed for each enemy hero at medium range or closer (up to +{1}%)."
],
"P.toxinaJuice": [
"Los enemigos que pasan {0} s bajo tus habilidades (nube, pozos o dardo) quedan intoxicados {1} s: {2} de daño cada {3} s.",
"Enemies who spend {0} s under your abilities (cloud, pools or dart) are intoxicated for {1} s: {2} damage every {3} s."
],
"P.desenvaineAzka": [
"Corres con la katana envainada. Tu primer golpe después de {0} s sin atacar sale de un desenvaine y hace +{1}% de daño.",
"You run with your katana sheathed. Your first hit after {0} s without attacking comes from a quick draw and deals +{1}% damage."
],
"P.monedasPippin": [
"Tus habilidades marcan a los enemigos. Un marcado que recibe tu daño suelta {0} moneda (una vez cada {1} s por enemigo), y también si muere marcado. Las monedas duran {2} s en el suelo; recógelas pasando por encima: cada una suma +{3} de daño a tus básicos y habilidades. Al morir las pierdes todas.",
"Your abilities mark enemies. A marked enemy who takes your damage drops {0} coin (once every {1} s per enemy), and also if they die marked. Coins last {2} s on the ground; pick them up by walking over them: each one adds +{3} damage to your basics and abilities. When you die you lose them all."
],
"P.estallidoHazak": [
"Al morir estallas: {0} de daño a los enemigos a tu alrededor (radio pequeño).",
"When you die you burst: {0} damage to enemies around you (small radius)."
],
"P.estrelladaEliza": [
"Cada {0} ataques básicos que aciertan, el siguiente que acierta hace caer una estrella en ese lugar {1} s después: {2} de daño en un área pequeña (puede fallar si el enemigo se mueve).",
"Every {0} basic attacks that hit, the next one that hits makes a star fall on that spot {1} s later: {2} damage in a small area (it can miss if the enemy moves)."
],
"P.dosVidasBipper": [
"Peleas montado en el robot ({0} de vida). Si se rompe, sigues a pie ({1} de vida): más chico y rápido, atacas con ráfagas de chispas a distancia y solo puedes usar la ulti. Con {2} chispas acertadas a héroes, la ulti recupera el robot.",
"You fight riding the robot ({0} health). If it breaks, you keep going on foot ({1} health): smaller and faster, you attack with ranged bursts of sparks and can only use the ult. After {2} sparks on heroes, the ult brings the robot back."
],
"P.sedArcana": [
"Si haces {0} de daño con habilidades en {1} s (desde el primer golpe), recuperas {2} de vida. Si eso te pasa de tu vida máxima, aunque sea por {3}, ganas un escudo de {4}. Luego la pasiva se recarga {5} s.",
"If you deal {0} damage with abilities within {1} s (from the first hit), you recover {2} health. If that takes you over your max health, even by {3}, you gain a {4} shield. Then the passive recharges for {5} s."
],
"P.templeEnano": [
"Cada {0} de daño que recibes (sin contar escudos) llena tu medidor. Lleno, durante {1} s ganas +{2}% de velocidad, +{3}% de daño y {4}% de resistencia al control; luego se recarga {5} s. Además, cada {6}.º básico que golpea empuja al enemigo (no puede moverse mientras vuela y se le cortan las canalizaciones); si choca contra el borde o un muro, recibe {7} de daño y queda aturdido {8} s.",
"Every {0} damage you take (not counting shields) fills your meter. When full, for {1} s you gain +{2}% speed, +{3}% damage and {4}% crowd control resistance; then it recharges for {5} s. Also, every {6}th basic that hits pushes the enemy (they can't move while flying and their channels are interrupted); if they hit the edge or a wall, they take {7} damage and are stunned for {8} s."
]
};
// Seba (07-12): idioma español / inglés — traduce la interfaz (menús, botones, draft, pausa, resultados).
// Los textos de héroes (habilidades, pasivas) y las notas del parche quedan en español por ahora.
const IDIOMA = (() => { try { return localStorage.getItem('lola-idioma') || 'es'; } catch (e) { return 'es'; } })();
const TXT_EN = {
  // Seba (24-12): estados, Asedio y sus mapas (traducción de Claude)
  "Nephilim: +25% de daño, velocidad de ataque, velocidad y vida; +10 de vida/s": "Nephilim: +25% damage, attack speed, speed and health; +10 health/s", "Tótem sellado (Nephilim)": "Sealed totem (Nephilim)", "Puños del fénix": "Phoenix fists", "Encantado": "Charmed", "Encantado: camina hacia Vario": "Charmed: walks toward Vario", "Polvo de estrellas: +25% de velocidad y 25% menos de daño recibido": "Stardust: +25% speed and 25% less damage taken", "En el polvo de estrellas": "In the stardust", "Atrapado por la caja mágica": "Trapped by the magic box", "Acto final: acumulaciones de Vario": "Final act: Vario stacks", "Levantado por el Impacto rúnico": "Lifted by the Runic Impact", "Vacío: cada runa golpea más fuerte": "Void: each rune hits harder", "Resonancia rúnica: +3% de velocidad y −3% de daño recibido por acumulación": "Runic Resonance: +3% speed and −3% damage taken per stack", "Manto de sombras: +10% de velocidad por enemigo con poca vida": "Cloak of shadows: +10% speed per low-health enemy", "Onda rúnica: −25% de velocidad y +25% de daño de habilidades recibido": "Runic wave: −25% speed and +25% ability damage taken", "Cargando Castigo": "Charging Punishment", "Pozo maldito: más daño de ataque": "Cursed well: more attack damage", "Quemadura verde: −10% de velocidad": "Green burn: −10% speed", "Estocada: puedes volver al punto de partida": "Thrust: you can return to where you started", "Sed de sangre: +6% de la vida máxima del enemigo; el 3.º golpe cura": "Bloodthirst: +6% of the enemy max health; the 3rd hit heals", "Danza carmesí: imparable, −30% de daño recibido": "Crimson dance: unstoppable, −30% damage taken", "Gotas de sangre": "Blood drops", "Mecha corta: escudo que explota a los 3 s": "Short fuse: shield that explodes after 3 s", "Abanicos al viento: ataques a distancia": "Fans to the wind: ranged attacks", "Ojo del vendaval: imparable, −60% de daño recibido": "Eye of the gale: unstoppable, −60% damage taken", "Flotar: +5% de velocidad": "Float: +5% speed", "Eco de la montaña: canalizando": "Mountain echo: channeling", "Temple de enano: +5% de velocidad, daño y resistencia al control": "Dwarven temper: +5% speed, damage and control resistance", "Frenado por los abanicos de Lei": "Slowed by Lei’s fans", "Cartucho doble: el próximo escopetazo sale con 8 perdigones": "Double shell: the next blast fires 8 pellets", "Ascensión élfica: +40% de velocidad de ataque y +20% de velocidad": "Elven ascension: +40% attack speed and +20% speed", "Lámpara de mina: +25% de velocidad y −25% de daño recibido": "Mining lamp: +25% speed and −25% damage taken", "Espíritu del fénix: +40% de velocidad": "Phoenix spirit: +40% speed", "Duelo del bosque: +5 de vida/s por aliado caído": "Mourning of the forest: +5 health/s per fallen ally", "Manto de sombras: −10% de daño recibido": "Cloak of shadows: −10% damage taken", "Regeneración bestial: +7 de vida/s": "Beastly regeneration: +7 health/s", "Savia del bosque: +5 de vida/s": "Forest sap: +5 health/s", "Paso sigiloso: +10% de velocidad": "Stealthy step: +10% speed", "Furia del bosque: más velocidad": "Forest fury: more speed", "Último aliento: habilidades 25% más rápidas": "Last breath: abilities 25% faster", "Pacto de sangre: +5% de velocidad": "Blood pact: +5% speed", "En el aire": "In the air", "Sobrecrecimiento": "Overgrowth", "Echando raíces": "Taking root", "Invisible": "Invisible", "En su tela": "On her web", "Canalizando": "Channeling", "Encendiendo el jetpack": "Starting the jetpack", "Ráfaga": "Burst", "Carga eléctrica": "Electric charge", "Bendecido": "Blessed", "Fuga": "Escape", "Terremoto": "Earthquake", "Camuflado": "Camouflaged", "Aturdido": "Stunned", "Envenenado": "Poisoned", "Marca de Lire: +5% de daño recibido": "Lire’s mark: +5% damage taken", "Marca de Lire": "Lire’s mark", "Bomba pegada": "Bomb attached", "Vulnerable": "Vulnerable", "Levantando la arena": "Raising the arena", "Decimar: inmune al control": "Decimate: immune to control", "Fuego azul": "Blue fire", "Silenciado": "Silenced", "Maldito": "Cursed", "Invulnerable": "Invulnerable", "Lento": "Slowed", "Quemado": "Burned", "Confundido": "Confused", "Dormido": "Asleep", "Convertido en oro": "Turned to gold", "Congelado": "Frozen", "Atado": "Tied", "Inmovilizado": "Rooted", "A tierra: sin saltos ni cargas": "Grounded: no jumps or charges", "A tierra": "Grounded", "Tragado por Parts": "Swallowed by Parts", "Provocado por Arkion": "Taunted by Arkion", "Conectado al dron": "Linked to the drone", "Intoxicado": "Intoxicated", "Con petróleo": "Oiled", "Gota de sangre": "Blood drop", "En el ocaso": "In the dusk", "Marcado por Pippin": "Marked by Pippin", "Quemadura verde": "Green burn", "Onda rúnica": "Runic wave", "Vacío": "Void", "Asedio": "Siege", "Fortaleza": "Fortress", "Mina": "Mine", "Habilidad": "Ability",
  'Ordenar por categoría': 'Sort by role', 'Ordenar por casa': 'Sort by house', 'Otros': 'Others', '‹ Categorías': '‹ Roles',   // Seba (12-12)
  // Seba (12-12): casual/competitivo, categorías, roles y ficha con íconos (traducción de Claude)
  'Velocidad': 'Speed', 'Rango': 'Range', 'Distancia': 'Ranged', 'Melee': 'Melee', 'Tanque': 'Tank', 'Soporte': 'Support', 'Combate': 'Fighter', 'Control de zonas': 'Zone control',
  'Rol principal': 'Main role', 'Rol secundario': 'Secondary role', 'Elegir roles': 'Choose roles', 'Listo': 'Done', 'Ese rol lo necesita tu equipo': 'Your team needs that role',
  'Falta que elijas tus roles': 'Choose your roles first', 'Elige un rol principal y uno secundario distintos': 'Pick two different roles',
  'Tienda': 'Shop', 'Colección': 'Collection', 'Logros': 'Achievements', 'Skins': 'Skins', 'Efectos': 'Effects', 'Comprar': 'Buy', 'Tienes': 'Owned', 'Bloqueado': 'Locked', 'Próximamente': 'Coming soon', 'Tutorial': 'Tutorial', 'Ahora no': 'Not now', 'Empezar': 'Start', 'Volver al menú': 'Back to menu', '¿Quieres probar el tutorial?': 'Want to try the tutorial?', 'Jugar online': 'Play online', 'Jugar con bots': 'Play vs bots', 'Arena de entrenamiento': 'Training arena', 'Héroes': 'Heroes', 'Parche': 'Patch',
  'Redimir código': 'Redeem code', 'Sonido: sí': 'Sound: on', 'Sonido: no': 'Sound: off', 'Jugar': 'Play', 'Volver': 'Back', 'Salir': 'Exit', 'Continuar': 'Continue',
  'Vida y estados arriba': 'Health and status on top', 'Lanzar habilidades': 'Cast abilities', 'Al instante': 'On press', 'Al soltar': 'On release', 'Sí': 'Yes', 'No': 'No', 'Teclas': 'Keys', 'Arriba': 'Up', 'Abajo': 'Down', 'Atacar': 'Attack', 'Cancelar': 'Cancel', 'Habilidad 1': 'Ability 1', 'Habilidad 2': 'Ability 2', 'Habilidad 4': 'Ability 4', 'Espacio': 'Space',
  'Ajustes': 'Settings', 'Música': 'Music', 'Efectos': 'Effects', 'Sensibilidad al apuntar': 'Aim sensitivity', 'Botones de ataque': 'Attack buttons', 'Izquierda': 'Left', 'Derecha': 'Right', 'Tamaño de los botones': 'Button size', 'Volver a los valores de fábrica': 'Restore defaults', 'Listo': 'Done',
  'Jugar online': 'Play online', 'Jugar con bots': 'Play vs bots', 'Arena de entrenamiento': 'Training arena', 'Héroes': 'Heroes', 'Parche': 'Patch',
  'Redimir código': 'Redeem code', 'Sonido: sí': 'Sound: on', 'Sonido: no': 'Sound: off', 'Música: sí': 'Music: on', 'Música: no': 'Music: off', 'Actualizar': 'Update', 'Hay versión nueva': 'New version', 'Jugar': 'Play', 'Volver': 'Back', 'Salir': 'Exit', 'Continuar': 'Continue',
  'Modo de juego': 'Game mode', 'Mapa': 'Map', 'Equipos': 'Teams', 'Draft': 'Draft', 'Duelo': 'Duel', 'Captura la bandera': 'Capture the flag',
  'Claro': 'Glade', 'Volcán': 'Volcano', 'Cumbre': 'Summit', 'Santuario': 'Sanctuary', 'Libre': 'Free', 'Con baneos': 'With bans', 'Casual': 'Casual', 'Competitivo': 'Ranked', 'Partida': 'Match', 'Draft: libre': 'Draft: free', 'Mapa: Claro': 'Map: Glade',
  'Crear sala': 'Create room', 'Unirse': 'Join', 'Código de sala': 'Room code', 'Tu nombre': 'Your name', 'Compartir enlace': 'Share link', 'Conectando…': 'Connecting…',
  'Esperando al anfitrión': 'Waiting for the host', 'Empezar partida': 'Start match', '+ Agregar bot': '+ Add bot', 'CÓDIGO': 'CODE', 'Anfitrión': 'Host', 'Bot': 'Bot',
  'Elige tu héroe': 'Choose your hero', 'Elegir': 'Pick', 'Matchups': 'Matchups', 'Sin elegir': 'Not picked', 'Skins': 'Skins', 'Cerrar': 'Close', 'Bloqueada': 'Locked',
  'Clásico': 'Classic', 'Simio': 'Ape', 'Marea': 'Tide', 'Redimir': 'Redeem', 'Código': 'Code', 'Código inválido': 'Invalid code',
  '¡Todos eligieron! La partida empieza…': 'Everyone picked! The match is starting…', '¡A pelear!': 'Fight!', 'Salir de la partida': 'Leave match',
  'Ataque básico': 'Basic attack', 'Pasiva': 'Passive', 'Habilidades': 'Abilities', 'Vida': 'Health', 'Alcance': 'Range', 'Veloc.': 'Speed', 'Recarga': 'Cooldown',
  'Daño/disp.': 'Dmg/shot', 'Daño ulti': 'Ult dmg', 'Le gana a': 'Beats', 'Pierde con': 'Loses to', 'Parejo con': 'Even with', 'Cerca': 'Melee',
  'Tanque / iniciador': 'Tank / initiator', 'Colección': 'Collection', 'Ver tabla de matchups': 'View matchup table', 'Errantes': 'Wanderers', 'Renegados': 'Renegades',
  'Pausa': 'Pause', 'La partida está detenida.': 'The match is paused.', 'Reiniciar y volver a elegir héroe': 'Restart and pick a hero again', 'Salir al menú inicial': 'Exit to main menu',
  'Salir al inicio': 'Exit to menu', 'Revancha': 'Rematch', 'Jugar otra vez': 'Play again', '¡Ganador!': 'Winner!', '¡Ganaste!': 'You won!', '¡Listo!': 'Ready!', 'Empate': 'Draw',
  'Jugador': 'Player', 'Héroe': 'Hero', 'Daño': 'Damage', 'Kills': 'Kills', 'Muertes': 'Deaths', 'Curación': 'Healing', 'Cura propia': 'Self heal', 'Cura a aliados': 'Ally heal', 'Nv': 'Lv',
  'REAPARECES EN': 'RESPAWN IN', 'Eliminado · mirando la pelea': 'Eliminated · spectating', 'Te quedaste sin vidas. Mirando cómo termina la partida…': 'You are out of lives. Watching the end of the match…',
  'Siguiente fase en…': 'Next phase in…', 'Cámara libre': 'Free camera', 'Arrastra para mirar el mapa': 'Drag to look around the map', 'Aliados': 'Allies', 'Todos': 'All',
  'Contra quién (duelos 1 contra 1)': 'Against whom (1v1 duels)', 'Jugador (tú)': 'Player (you)', 'Bot Rival': 'Rival Bot', 'Bot Aliado': 'Ally Bot', 'AZUL · tu equipo': 'BLUE · your team', 'ROJO': 'RED', 'AZUL': 'BLUE',
  'Actualizar a la última versión': 'Update to the latest version', 'Actualizar': 'Update', 'Perfil': 'Profile', 'Cuenta': 'Account', '¡Nueva versión!': 'New version!', 'Actualizar a la versión más reciente': 'Update to the latest version', 'Actualizando…': 'Updating…',
  'Patch Notes': 'Patch Notes', 'Mouse': 'Mouse', 'WASD': 'WASD', 'moverse ·': 'move ·', 'apuntar ·': 'aim ·', 'atacar ·': 'attack ·', 'habilidades ·': 'abilities ·', 'ulti': 'ult',
  'Clic / Espacio': 'Click / Space', 'Tormenta': 'Storm', 'Enlace copiado': 'Link copied', 'El código tiene 4 letras': 'The code has 4 letters', 'Escribe tu nombre y toca "Unirse"': 'Type your name and tap "Join"',
  'Escudo': 'Shield', 'Ronda': 'Round', 'VUELVE EN': 'RETURNS IN',
  // Seba (09-12): traducción completa — cuenta, tienda, perfil, tutorial, fichas, avisos y textos del mapa
  'Ficha del héroe': 'Hero card', 'Aliado anterior': 'Previous ally', 'Aliado siguiente': 'Next ally', 'Cancelar apuntado': 'Cancel aim', 'Pausar partida': 'Pause match',
  'Cambiar de equipo': 'Switch team', 'Cancelar': 'Cancel', 'Caído · un aliado puede revivirte quedándose a tu lado 3 s': 'Down · an ally can revive you by staying next to you for 3 s',
  'Cuando quieras salir, toca la pausa.': 'When you want to leave, tap pause.', 'Draft: con baneos': 'Draft: with bans', 'El anfitrión pausó la partida.': 'The host paused the match.',
  'Entrando a la sala…': 'Joining the room…', 'Equipos disparejos: toca a un jugador para cambiarlo de equipo': 'Uneven teams: tap a player to switch their team',
  'Faltan jugadores (mínimo 2)': 'Not enough players (minimum 2)', 'Ganaron los rivales': 'The rivals won', 'La partida está detenida para todos.': 'The match is paused for everyone.',
  'Listo — esperando a los demás': 'Ready — waiting for the others', 'Sin héroe': 'No hero', 'Tu héroe': 'Your hero', 'Sin pasiva.': 'No passive.', 'Sin pasiva': 'No passive',
  'Comprando…': 'Buying…', 'Cargando tu cuenta…': 'Loading your account…', 'Esta partida no se contará': "This match won't count",
  'Vas muy rápido: espera unos segundos': 'You are going too fast: wait a few seconds', 'Demasiados intentos: espera un momento': 'Too many attempts: wait a moment',
  'No encontramos tu cuenta: vuelve a entrar': 'We could not find your account: log in again', 'Datos no válidos: intenta de nuevo': 'Invalid data: try again', 'Opción no válida': 'Invalid option',
  'No estabas en esa partida': 'You were not in that match', 'Solo el anfitrión reporta la partida': 'Only the host reports the match', 'La partida fue muy corta para contarse': 'The match was too short to count',
  'Ese lugar de la sala ya lo ocupa otra cuenta': 'That spot in the room is already taken by another account', 'No tienes permiso para eso': "You don't have permission for that",
  'Esa skin está bloqueada': 'That skin is locked', 'Esa skin no existe': 'That skin does not exist', 'Tu progreso del dispositivo ya estaba en la cuenta': 'The progress from this device was already in your account',
  'Preferencia no válida': 'Invalid preference', 'Rol no válido': 'Invalid role', 'No se pudo guardar. Intenta de nuevo.': 'Could not save. Try again.', 'Sin conexión con el servidor': 'No connection to the server',
  'Tu sesión venció: vuelve a entrar': 'Your session expired: log in again', 'Ese código venció': 'That code has expired', 'Ya usaste ese código': 'You already used that code', 'Ese código se agotó': 'That code has run out',
  'Trajimos tu progreso de este dispositivo a tu cuenta': 'We brought the progress from this device to your account',
  'Eligiendo…': 'Picking…', 'No te alcanza el oro': "You don't have enough gold", 'Ya lo tienes': 'You already have it', 'Ese ítem no está a la venta': 'That item is not for sale', 'No lo tienes': "You don't have it", 'Ya usaste ese código': 'You already used that code', 'Ese código venció': 'That code expired', 'Ese código se agotó': 'That code ran out', 'Sin conexión con el servidor': 'No connection to the server', 'Tu sesión venció: vuelve a entrar': 'Your session expired: sign in again', 'No se pudo guardar. Intenta de nuevo.': "Couldn't save. Try again.", 'Trajimos tu progreso de este dispositivo a tu cuenta': 'We brought your progress from this device to your account', 'TÚ': 'YOU', 'Jugadores': 'Players', 'JUGADORES': 'PLAYERS', '(tú)': '(you)', ' · tu equipo': ' · your team', 'Usa W A S D para moverte.': 'Use W A S D to move.',
  'A la izquierda encontrarás el joystick. Mantén el dedo y deslízalo para moverte.': "On the left you'll find the joystick. Hold your finger down and slide it to move.",
  'Moverse': 'Move', 'Quedarme': 'Stay', '¡Terminaste el tutorial!': 'You finished the tutorial!', '¿Quieres salir o quedarte aquí?': 'Do you want to leave or stay here?', 'Puedes salir cuando quieras.': 'You can leave whenever you want.',
  '¡Gracias por completar el tutorial!': 'Thanks for completing the tutorial!', 'Encuéntralo en Colección': 'Find it in Collection', 'Salir de la partida': 'Leave match',
  '¡Elige tu héroe!': 'Choose your hero!', '¡Ganó tu equipo!': 'Your team won!', '¡Mundo completado!': 'World completed!', '¡Tu equipo banea!': 'Your team bans!', '¡ULTI LISTA!': 'ULT READY!',
  'Estadísticas': 'Stats', 'Partidas': 'Matches', 'Ganadas': 'Wins', 'Victorias': 'Win rate', 'Héroes más jugados': 'Most played heroes', 'Héroes': 'Heroes', 'Perfil': 'Profile',
  'Aún no juegas partidas entre jugadores humanos.': "You haven't played any matches between human players yet.", 'Solo cuentan las partidas que empiezan entre jugadores humanos.': 'Only matches that start between human players count.',
  'Solo partidas entre jugadores humanos': 'Only matches between human players', 'Contador de muertes': 'Kill Counter', 'Cuenta tus kills con Sablazo y las muestra en morado.': 'Counts your kills with Slash and shows them in purple.',
  'Completa 3 partidas': 'Complete 3 matches', 'Reiniciar progreso': 'Reset progress', 'Equipar': 'Equip', 'Equipado': 'Equipped', '‹ Casas': '‹ Houses', 'Tienes': 'Owned',
  'Tabla de matchups': 'Matchup table', 'Arena de entrenamiento': 'Training arena', 'Jugar con bots': 'Play vs bots', 'Parche': 'Patch', 'Héroe': 'Hero', 'Vidas': 'Lives',
  '% de duelos que gana, medido con bots (4 por pareja). Es una guía: un jugador que apunta bien cambia los números.': '% of duels won, measured with bots (4 per pair). It\'s a guide: a player who aims well changes the numbers.',
  'Cada casilla es el % de duelos 1 contra 1 que gana el héroe de la fila contra el de la columna. Verde: le gana (60% o más). Rojo: pierde (40% o menos).': 'Each cell is the % of 1v1 duels the row hero wins against the column hero. Green: wins (60% or more). Red: loses (40% or less).',
  'Pierden 1 vida el 3° y el 4° de cada ronda · todos ganan 1 punto de mejora': '3rd and 4th place lose 1 life each round · everyone gains 1 upgrade point',
  'Se aprende cuando ya tienes las habilidades 1 y 2.': 'Learned once you have abilities 1 and 2.', 'Todos contra todos': 'Free for all',
  'Error de conexión': 'Connection error', 'Este navegador no soporta el modo online.': "This browser doesn't support online mode.", 'La conexión tardó demasiado. Revisa el código e inténtalo de nuevo.': 'The connection took too long. Check the code and try again.',
  'No existe una sala con ese código.': "There's no room with that code.", 'No se pudo cargar el modo online. Revisa tu internet y recarga.': "Couldn't load online mode. Check your internet and reload.",
  'No se pudo conectar al servidor de salas. Revisa tu internet.': "Couldn't connect to the room server. Check your internet.", 'No se pudo entrar a la sala.': "Couldn't join the room.", 'Se perdió la conexión con el anfitrión.': 'Lost connection to the host.',
  'Ese héroe está baneado': 'That hero is banned', 'Ese héroe no se puede banear': "That hero can't be banned", 'Ese héroe ya lo tomó otro jugador': 'Another player already took that hero',
  'La partida ya empezó': 'The match already started', 'La sala está llena': 'The room is full', 'La ulti se aprende cuando ya tienes las otras dos': 'The ult is learned once you have the other two',
  'No es tu turno de banear': "It's not your turn to ban", 'No es tu turno de elegir': "It's not your turn to pick", 'No te quedan puntos': 'You have no points left', 'Ya está en nivel 2': 'Already at level 2',
  // textos del mapa (avisos flotantes)
  'A TIERRA': 'GROUNDED', 'ACTO FINAL': 'FINAL ACT', 'ALMA LISTA': 'SOUL READY', 'ATURDIDO': 'STUNNED', 'CAJA MAGICA': 'MAGIC BOX', 'CANCELADO': 'CANCELED', 'CORTADO': 'INTERRUPTED', 'RESERVA DE TÉ': 'TEA RESERVE',
  'DANZA CARMESÍ': 'CRIMSON DANCE', 'DANZA SILENCIOSA': 'SILENT DANCE', 'DE VUELTA': 'BACK', 'DECIMAR': 'DECIMATE', 'DESVÍO': 'PARRY', 'EL DRAGON COBRA': 'THE DRAGON TAKES ITS TOLL',
  'EN EL POLVO': 'IN THE DUST', 'ENCANTADO': 'CHARMED', 'ENEMIGOS CERCA': 'ENEMIES NEARBY', 'ENVENENADO': 'POISONED', 'ERUPCION': 'ERUPTION', 'ESCUDO': 'SHIELD', 'ESCUDO DE LUZ': 'SHIELD OF LIGHT',
  'ESCUDO SILENCIADO': 'SHIELD SILENCED', 'ESPIRITU DEL FENIX': 'PHOENIX SPIRIT', 'FALLASTE': 'MISSED', 'FESTIN +50': 'FEAST +50', 'FESTÍN': 'FEAST', 'FLOTAR': 'FLOAT', 'FURIA SIN LLENAR': 'FURY NOT FULL',
  'LENTO': 'SLOWED', 'LEVANTADO': 'LIFTED', 'LLAMA DE LA ESTEPA': 'STEPPE FLAME', 'MALDITO': 'CURSED', 'MANOS DE RAYO': 'LIGHTNING HANDS', 'MANTO DE LUZ': 'MANTLE OF LIGHT', 'MARCADO': 'MARKED',
  'MAXIMO DE ESQUELETOS': 'MAX SKELETONS', 'MAXIMO DE TORRETAS': 'MAX TURRETS', 'MIL RATAS': 'A THOUSAND RATS', 'MURO DE VUELTA': 'WALL BACK', 'MUY CERCA DE OTRA TRAMPA': 'TOO CLOSE TO ANOTHER TRAP',
  'MUY CERCA DE TU TELA': 'TOO CLOSE TO YOUR WEB', 'NADIE CERCA': 'NO ONE NEARBY', 'NO MIENTRAS CRECE': 'NOT WHILE GROWING', 'ONDA RUNICA': 'RUNIC WAVE', 'OTRO CORTE': 'ANOTHER CUT', 'PACTO DE SANGRE': 'BLOOD PACT',
  'PASO CELESTIAL': 'CELESTIAL STEP', 'POZO DE LA MALDAD': 'PIT OF MALICE', 'RECARGA -50%': 'COOLDOWN -50%', 'ROBOT LISTO': 'ROBOT READY', 'SACRIFICIO OFF': 'SACRIFICE OFF', 'SACRIFICIO': 'SACRIFICE',
  'SEGADO': 'REAPED', 'SELLADA': 'SEALED', 'SILENCIO': 'SILENCED', 'SIN CARGAS': 'NO CHARGES', 'SIN MANA': 'NO MANA', 'SIN OBJETIVO': 'NO TARGET', 'SIN PRESA CERCA': 'NO PREY NEARBY', 'SIN PRESA EN EL RADIO': 'NO PREY IN RANGE',
  'SIN ROBOT': 'NO ROBOT', 'SOBRECRECIMIENTO': 'OVERGROWTH', 'TEMBLOR': 'TREMOR', 'TEMPLE': 'TEMPER', 'TORMENTA': 'STORM', 'ULTI LISTA': 'ULT READY', 'VACIO': 'VOID', '¡ATRAPADO!': 'TRAPPED!',
  '¡BOMBA PEGADA!': 'BOMB STUCK!', '¡ENCADENADO!': 'CHAINED!', '¡MINA!': 'MINE!', '¡TRAMPA!': 'TRAP!', 'ÚLTIMO': 'LAST', 'THE CUCKO CAYÓ': 'THE CUCKO FELL', '¡ARENA DE LA ESTEPA!': 'STEPPE ARENA!',
  '¡BOMBAZO!': 'BIG BLAST!', '¡CÍRCULOS ABIERTOS!': 'CIRCLES OPEN!', '¡LLUVIA DE ESTRELLAS!': 'STARFALL!', '¡SECRETO TEMPLARIO!': 'TEMPLAR SECRET!', '¡THE CUCKO DESPERTÓ!': 'THE CUCKO AWOKE!',
  'LA BANDERA VUELVE AL CENTRO': 'THE FLAG RETURNS TO THE CENTER', '¡LA BANDERA CAYÓ!': 'THE FLAG FELL!', '¡LA BANDERA SE PUEDE CAPTURAR!': 'THE FLAG CAN BE CAPTURED!', 'BENDICIÓN DEL VOLCÁN': 'BLESSING OF THE VOLCANO',
  '¡EL JEFE DEL VOLCÁN HA APARECIDO!': 'THE VOLCANO BOSS HAS APPEARED!', 'JEFE DEL VOLCÁN': 'VOLCANO BOSS', 'JEFE': 'BOSS', 'AYUDA': 'HELP', 'ESQUIVA': 'DODGE', 'OCULTO': 'HIDDEN',
};
const PATRONES_EN = [
  [/^Tu equipo ya tiene (.+)$/, (m, a) => 'Your team already has a ' + (TXT_EN[a] || a)], [/^Tu equipo ya baneó un (.+)$/, (m, a) => 'Your team already banned a ' + (TXT_EN[a] || a)],   // Seba (12-12): competitivo
  [/^Solo puedes elegir (.+) o (.+)$/, (m, a, b) => `You can only pick ${TXT_EN[a] || a} or ${TXT_EN[b] || b}`], [/^Falta que (.+) elija sus roles$/, '$1 still has to choose roles'],
  [/^Equipo Azul: faltan roles distintos$/, 'Blue team: not enough different roles'], [/^Equipo Rojo: faltan roles distintos$/, 'Red team: not enough different roles'],
  [/^Roles: (.+) y (.+)$/, (m, a, b) => `Roles: ${TXT_EN[a] || a} and ${TXT_EN[b] || b}`], [/^(Daño|Tanque|Soporte|Control de zonas|Combate) · (.+)$/, (m, a, b) => `${TXT_EN[a] || a} · ${TXT_EN[b] || b}`],
  [/^Fijar (.+)$/, 'Lock $1'], [/^Banear (.+)$/, 'Ban $1'], [/^(.+) · Tu héroe$/, '$1 · Your hero'], [/^Tomado por (.+)$/, 'Taken by $1'], [/^Baneado por (.+)$/, 'Banned by $1'],
  [/^Ronda (\d+)$/, 'Round $1'], [/^Mapa: (.+)$/, (m, a) => 'Map: ' + (TXT_EN[a] || a)], [/^Desbloqueaste: (.+)$/, 'Unlocked: $1'], [/^(.+) salió de la sala$/, '$1 left the room'],
  [/^¡Ganó (.+)!$/, '$1 wins!'], [/^Kills: Azul (\d+) – (\d+) Rojo$/, 'Kills: Blue $1 – $2 Red'], [/^Nivel (\d+)(.*)$/, 'Level $1$2'], [/^Código: (.+)$/, 'Code: $1'],
  [/^Habilidad (\d) · recarga (.+) s$/, (m, a, b) => `Ability ${a} · cooldown ${b.replace(',', '.')} s`], [/^Ulti · recarga (.+) s y se llena con (.+) de daño · la primera, a los (.+) s$/, 'Ult · cooldown $1 s, charges with $2 damage · first one at $3 s'],
  [/^(.+) · Mejorado en (V[\d.]+)$/, '$1 · Buffed in $2'], [/^(.+) · Cambios en (V[\d.]+) \(sin subir ni bajar\)$/, '$1 · Changes in $2 (no buff or nerf)'],
  [/^(.+) · Empeorado en (V[\d.]+)$/, '$1 · Nerfed in $2'], [/^Ulti (\d+)% · (.+)$/, 'Ult $1% · $2'], [/^(\d+) bot(s?)$/, '$1 bot$2'], [/^VUELVE EN (\d+)$/, 'RETURNS IN $1'], [/^REAPARECES EN (\d+)$/, 'RESPAWN IN $1'],
  // Seba (09-12): patrones nuevos
  [/^No se pudo cargar tu progreso: (.+)$/, (m, a) => "Couldn't load your progress: " + (TXT_EN[a] || a)],
  [/^(.+) elige$/, '$1 picks'], [/^Círculos en (\d+)(.*)$/, 'Circles in $1$2'], [/^círculos (\d+)$/, 'circles $1'], [/^Azul (\d+) – (\d+) Rojo(.*)$/, 'Blue $1 – $2 Red$3'],
  [/^Bot Aliado( \d+)?(.*)$/, (m, a, b) => 'Ally Bot' + (a || '') + b], [/^Bot Rival( \d+)?(.*)$/, (m, a, b) => 'Rival Bot' + (a || '') + b], [/^([\d,]+) s$/, (m, a) => a.replace(',', '.') + ' s'],
  [/^(\d+) héroes$/, '$1 heroes'], [/^(\d+)\/(\d+) logros$/, '$1/$2 achievements'], [/^Héroes que tienes · (\d+)$/, 'Heroes you own · $1'], [/^(\d+) oro$/, '$1 gold'],
  [/^Ficha de (.+)$/, "$1's card"], [/^Ver ficha de (.+)$/, "View $1's card"], [/^Elegir (.+)$/, 'Pick $1'], [/^¿Comprar (.+)\?$/, 'Buy $1?'], [/^Desbloqueaste a (.+)$/, 'You unlocked $1'], [/^Desbloqueaste (.+)$/, 'Unlocked $1'],
  [/^\+(\d+) (?:de )?oro$/, '+$1 gold'],   // V18.7: códigos de oro
  [/^(.+) aún no tiene skins$/, '$1 has no skins yet'], [/^Logro: (.+) · \+(\d+) oro$/, (m, a, b) => 'Achievement: ' + (TXT_EN[a] || a) + ' · +' + b + ' gold'],
  [/^Turno de (.+)$/, "$1's turn"], [/^Héroe nivel (\d+)$/, 'Hero level $1'], [/^¡Únete a mi sala de LOLA! Código: (.+)$/, 'Join my LOLA room! Code: $1'],
  [/^Sobran (\d+) para la arena \(máximo (\d+)\)$/, '$1 too many for the arena (max $2)'], [/^Sobran (\d+) para todos contra todos \(máximo (\d+)\)$/, '$1 too many for free for all (max $2)'], [/^Sobran (\d+) para (.+)$/, '$1 too many for $2'],
  [/^(.+) · terminó con (\d+) vidas? en la ronda (\d+)\.$/, (m, a, b, c) => `${a} · finished with ${b} ${b === '1' ? 'life' : 'lives'} in round ${c}.`],
  [/^Esta es tu habilidad (\d)\. (Apriétala|Tócala) para usarla\.$/, (m, a, b) => `This is your ability ${a}. ${b === 'Apriétala' ? 'Press' : 'Tap'} it to use it.`],
  [/^Este es tu ataque básico\. (.+) dispara flechas\. (Haz clic|Tócalo) para atacar a un muñeco\.$/, (m, a, b) => `This is your basic attack. ${a} shoots arrows. ${b === 'Haz clic' ? 'Click' : 'Tap it'} to attack a dummy.`],
  [/^Esta es tu ulti, tu habilidad más fuerte\. Se carga peleando; ahora está lista\. (Apriétala|Tócala) y después ataca 3 veces\.$/, (m, a) => `This is your ult, your strongest ability. It charges while fighting; it's ready now. ${a === 'Apriétala' ? 'Press' : 'Tap'} it and then attack 3 times.`],
  [/^¡Ulti activa! Tus ataques básicos son ráfagas de flechas\. Ataca 3 veces \((\d)\/3\)\.$/, 'Ult active! Your basic attacks are volleys of arrows. Attack 3 times ($1/3).'],
  [/^Golpe cuerpo a cuerpo en abanico frente a ti: (\d+) de daño\. (.+)$/, (m, a, b) => `Melee strike in a fan in front of you: ${a} damage. ${trEN(b) || b}`],
  [/^Disparo a distancia: (\d+) de daño por impacto\. Alcance (\d+)\. (.+)$/, (m, a, b, c) => `Ranged shot: ${a} damage per hit. Range ${b}. ${trEN(c) || c}`],
  [/^Bomba que cae donde apuntas \(pasa por encima de todo\) y explota en un área chica: (\d+) de daño\. Alcance (\d+)\. (.+)$/, (m, a, b, c) => `A bomb that lands where you aim (flies over everything) and explodes in a small area: ${a} damage. Range ${b}. ${trEN(c) || c}`],
  [/^Escopetazo a corta distancia: (\d+) perdigones en abanico, ([\d,]+) de daño cada uno \((\d+) si dan todos\)\. Alcance (\d+)\. (.+)$/, (m, a, b, c, d, e) => `Short-range shotgun blast: ${a} pellets in a fan, ${b.replace(',', '.')} damage each (${c} if all hit). Range ${d}. ${trEN(e) || e}`],
  [/^Ráfaga de (\d+) proyectiles seguidos: (\d+) de daño cada uno\. Si mueves el apuntado durante la ráfaga, se abren en abanico\. Alcance (\d+)\. (.+)$/, (m, a, b, c, d) => `A burst of ${a} projectiles in a row: ${b} damage each. If you move your aim during the burst, they spread in a fan. Range ${c}. ${trEN(d) || d}`],
  [/^(\d+) cargas; cada una se recupera en ([\d,]+) s\.$/, (m, a, b) => `${a} charges; each one recovers in ${b.replace(',', '.')} s.`],
  [/^Ulti · recarga (.+) s y se llena con (.+) de daño \(o curación a aliados\) · la primera, a los (.+) s$/, (m, a, b, c) => `Ult · cooldown ${a.replace(',', '.')} s, charges with ${b} damage (or ally healing) · first one at ${c} s`],
  [/^Habilidad (\d) · recarga ([\d,]+) s$/, (m, a, b) => `Ability ${a} · cooldown ${b.replace(',', '.')} s`],
  [/^Habilidad (\d) · (.+)$/, 'Ability $1 · $2'], [/^Ulti · ([^·]+)$/, 'Ult · $1'],
  [/^(.+) derrotó a (.+)$/, '$1 defeated $2'], [/^(.+) ha matado (\d+) enemigos sin morir$/, '$1 has killed $2 enemies without dying'], [/^Cortaron la racha de (.+)$/, "$1's streak was ended"],
  [/^FALTAN (\d+) GOLPES$/, '$1 HITS LEFT'], [/^FÉNIX −(\d+) S$/, 'PHOENIX −$1 S'], [/^POZO \+(\d+)$/, 'PIT +$1'], [/^VUELVE (\d+)%$/, 'BACK $1%'], [/^\+(\d+) ESTEPA$/, '+$1 STEPPE'],
  [/^(AZUL|ROJO) (ROBA|TOMA) EL CÍRCULO (NORTE|SUR)$/, (m, a, b, c) => `${a === 'AZUL' ? 'BLUE' : 'RED'} ${b === 'ROBA' ? 'STEALS' : 'TAKES'} THE ${c === 'NORTE' ? 'NORTH' : 'SOUTH'} CIRCLE`],
  [/^(AZUL|ROJO) DERROTÓ A THE CUCKO$/, (m, a) => `${a === 'AZUL' ? 'BLUE' : 'RED'} DEFEATED THE CUCKO`], [/^(AZUL|ROJO) BANEA A (.+)$/, (m, a, b) => `${a === 'AZUL' ? 'BLUE' : 'RED'} BANS ${b}`],
  [/^¡(.+) TOMA LA BANDERA PARA EL (AZUL|ROJO)!$/, (m, a, b) => `${a} TAKES THE FLAG FOR ${b === 'AZUL' ? 'BLUE' : 'RED'}!`], [/^¡EL EQUIPO (AZUL|ROJO) LLENA SU MEDIDOR!$/, (m, a) => `${a === 'AZUL' ? 'BLUE' : 'RED'} TEAM FILLS ITS METER!`],
  [/^EL JEFE DEL VOLCÁN APARECE EN (\d+) S$/, 'THE VOLCANO BOSS APPEARS IN $1 S'], [/^¡(AZUL|ROJO) DERROTA AL JEFE! \+(\d+) VIDA\/S Y \+(\d+)% DAÑO$/, (m, a, b, c) => `${a === 'AZUL' ? 'BLUE' : 'RED'} DEFEATS THE BOSS! +${b} HP/S AND +${c}% DAMAGE`],
  [/^ESCUDO \+?(\d+)$/, 'SHIELD $1'], [/^EJECUCION -(.*)$/, 'EXECUTION -$1'], [/^Muñeco (.+)$/, 'Dummy $1'],
  [/^Se acabó el tiempo: más kills · (.+)$/, (m, a) => 'Time is up: most kills · ' + (trEN(a) || a)], [/^Tiempo agotado, igualados · (.+)$/, (m, a) => 'Time is up, tied · ' + (trEN(a) || a)],
  [/^Medidor lleno · (.+)$/, (m, a) => 'Meter full · ' + (trEN(a) || a)], [/^Se acabó el tiempo: más medidor · (.+)$/, (m, a) => 'Time is up: most meter · ' + (trEN(a) || a)],
];
function trEN(t) {
  if (Object.prototype.hasOwnProperty.call(TXT_EN, t)) return TXT_EN[t];
  for (const [re, r] of PATRONES_EN) if (re.test(t)) return t.replace(re, r);
  return null;
}
function traducirNodo(n) {
  if (n.nodeType === 3) {
    const v = n.nodeValue, t = v.trim(); if (!t || n.parentElement?.closest('script,style')) return;
    const e = trEN(t); if (e !== null && e !== t) n.nodeValue = v.replace(t, e);
  } else if (n.nodeType === 1) {
    for (const a of ['placeholder', 'title', 'aria-label']) { const v = n.getAttribute && n.getAttribute(a); if (v) { const e = trEN(v.trim()); if (e) n.setAttribute(a, e); } }
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let x;
    while ((x = w.nextNode())) { if (x.nodeType === 3) traducirNodo(x); else for (const a of ['placeholder', 'title', 'aria-label']) { const v = x.getAttribute(a); if (v) { const e = trEN(v.trim()); if (e) x.setAttribute(a, e); } } }
  }
}
// Seba (09-12): héroes, habilidades y pasivas en inglés (TEXTOS_EN y PLANTILLAS_EN están en textos-en.js)
function traducirDatosEN() {
  const O = { H: typeof HEROES !== 'undefined' ? HEROES : {}, A: typeof HABILIDADES !== 'undefined' ? HABILIDADES : {}, P: typeof PASIVAS !== 'undefined' ? PASIVAS : {} };
  const num = /\d+(?:,\d+)?/g, punto = (x) => x.replace(',', '.');
  for (const [k, e] of Object.entries(TEXTOS_EN)) {
    const [t, key] = k.split('.'), o = O[t][key]; if (!o) continue;
    for (const [f, v] of Object.entries(e)) {
      if (f === 'desc' && PLANTILLAS_EN[k]) continue;
      if (f === 'desc' && typeof v === 'function') { const es = o.desc; o.desc = (...a) => { try { return v(...a); } catch (err) { return typeof es === 'function' ? es(...a) : es; } }; }
      else if (v !== '') o[f] = v;
    }
  }
  for (const [k, [esT, enT]] of Object.entries(PLANTILLAS_EN)) {   // el texto en español trae los números; si su forma coincide, se rellena la plantilla en inglés
    const [t, key] = k.split('.'), o = O[t][key]; if (!o) continue;
    const es = o.desc;
    const traduce = (s) => { const ns = s.match(num) || []; if (s.replace(num, '{' + '}') !== esT.replace(/\{\d+\}/g, '{' + '}')) return s; return enT.replace(/\{(\d+)\}/g, (m, j) => punto(ns[+j] ?? '')); };
    o.desc = typeof es === 'function' ? (...a) => traduce(es(...a)) : traduce(es);
  }
  if (typeof LOGROS !== 'undefined') for (const l of LOGROS) if (TXT_EN[l.nombre]) l.nombre = TXT_EN[l.nombre];
  if (typeof EFECTOS !== 'undefined') for (const e of Object.values(EFECTOS)) { if (TXT_EN[e.nombre]) e.nombre = TXT_EN[e.nombre]; if (TXT_EN[e.desc]) e.desc = TXT_EN[e.desc]; }
}
function iniciarIdioma() {
  const pie = document.querySelector('.menu-pie');
  if (pie) { const b = document.createElement('button'); b.className = 'btn small'; b.id = 'b-idioma'; b.textContent = IDIOMA === 'en' ? 'ES' : 'EN'; b.title = IDIOMA === 'en' ? 'Español' : 'English';
    b.onclick = () => { try { localStorage.setItem('lola-idioma', IDIOMA === 'en' ? 'es' : 'en'); } catch (e) {} location.reload(); }; pie.appendChild(b); }
  if (IDIOMA !== 'en') return;
  document.documentElement.lang = 'en';
  traducirDatosEN();
  try { const t0 = texto; texto = (str, ...r) => t0(typeof str === 'string' ? (trEN(str) ?? str) : str, ...r); } catch (e) {}   // textos dibujados en el mapa
  traducirNodo(document.body);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') traducirNodo(m.target); else for (const n of m.addedNodes) traducirNodo(n); } })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
}
iniciarIdioma();
</script>
</html>
