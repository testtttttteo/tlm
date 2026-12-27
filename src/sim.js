// =====================================================================
//  LOLA — SIMULACIÓN AUTORITATIVA (corre en el anfitrión / modo práctica)
// =====================================================================

const TAU = Math.PI * 2;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const r1 = (v) => Math.round(v * 10) / 10;

const DOTS = new Set(['burn', 'dot', 'veneno', 'fuegoAzul']);   // daño en el tiempo: cada fuente es una instancia propia (Seba 31-10)
const NEGATIVOS = new Set(['vulneraReuk', 'marcaIkik', 'provocadoArkion', 'marcaMiller', 'quemaZeek', 'petroleoZeek', 'venenoJuice', 'toxinaJuice', 'encantado', 'aturdido', 'slow', 'silence', 'arrastre', 'burn', 'dot', 'veneno', 'marcado', 'bombaPegada', 'vuln', 'enraizando', 'fuegoAzul', 'marcaLire', 'encadenado', 'gotaZeal']);
// Kazaro (Seba 29-10): durante Decimar es inmune a todo control
const LENTO_MINIMO = 0.25;   // Seba (30-10): con todos los lentos juntos, nadie baja del 25% de su velocidad
const CONTROL = new Set(['provocadoArkion', 'encantado', 'aturdido', 'silence', 'slow', 'arrastre', 'enraizando', 'encadenado']);
// Cargas del ataque básico: 3 para todos, salvo los héroes que definen otras (Gaia: 2)
const cargasMax = (p) => (p && p.armaMop === 'dagas' && HABILIDADES.armaMop.dagasCargas) || (p && p.fx && p.fx.arenaRonin && HABILIDADES.arenaRonin.cargasArena) || (p && p.build && HEROES[p.build.heroe]?.cargas) || CONFIG.CARGAS;   // Ronin: 4 cargas en su arena
// Canalizaciones (quieto, se cortan con aturdimiento o silencio)
const CANALES = ['canalEscudosParts', 'ganchoParts', 'engullidoParts', 'divParts', 'canalMop', 'canalFinalMop', 'canalEspiritusClare', 'canalEsferaClare', 'ventiscaAnya', 'canalArenaRonin', 'avanceReuk', 'canalCorteReuk', 'canalMartilloIkik', 'canalTunelIkik', 'canalEscudoArkion', 'canalOndaArkion', 'rodadaMiller', 'apuntaMiller', 'unidaNymora', 'rodadaZeek', 'alientoZeek', 'canalAzka', 'canalPippin', 'canalSablazo', 'canalJet', 'canalArena', 'canalGrillete', 'canalPortal', 'canalSiega', 'canalPozo', 'embateGiro', 'canalPatada', 'canalArmario', 'canalImpacto', 'canalPozoM', 'canalMuroAldor', 'canalEcosAldor', 'canalFestin', 'canalChaos', 'canalEstocada', 'canalBendicion', 'canalGeiser', 'canalAncestro', 'canalOcaso', 'canalDanza', 'canalNatura', 'canalAnn', 'canalKO', 'rayoArgus'];
// Seba (05-11): las que el jugador puede cancelar con la X (el giro del Embate no es canalización)
// Seba (09-11): proyectiles que atraviesan el muro de Aldor (magia y lo que vuela). Todo lo demás (físico) se frena.
// Fatum entero, sombra de Karilthal, orbes de Monh, Rasho, runas de Æthar, orbe de Driiar, corazones de Vario (C) y lo de las ultis.
const PASA_MURO_ALDOR = new Set(['fuegoVerde', 'castigo', 'sombra', 'orbe', 'rayoBola', 'runaAethar', 'orbeNeph', 'corazonVario', 'corazonVarioChico', 'dagaUlti', 'ruedaLei', 'flechaBosque', 'flechaElfica']);
// Seba (29-11 y 01-12, V12.3): trampas de Zinro «a tierra» — mientras dura el atrapado no puede usar habilidades que lo muevan, y si estaba en medio de una se corta
const ESCUDOS = ['escudo', 'escudoArkion', 'escudoKaio', 'manto', 'juramento'];   // Seba (03-12): todo lo que cuenta como escudo (para lo que rompe escudos); al agregar un escudo nuevo, sumarlo aquí
const MOVILIDAD = new Set(['avanceReuk', 'orbeHamsa', 'tunelIkik', 'saltoIkik', 'unionNymora', 'saltoArgus', 'bolaArgus', 'sablazo', 'saltoJuicio', 'pasoCeleste', 'tajoKiro', 'estocada', 'danzaCarmesi', 'hachazoGolagore', 'cargaGolagore', 'tormentaAnn', 'jetpack', 'patadaFenix', 'iaiAzka', 'pozoMaldad', 'estocadaRin', 'embate', 'hundidoSmok', 'rodadaZeek', 'rodadaMiller']);
const MOV_EN_CURSO = ['rodadaZeek', 'cargaGolagore', 'saltoGol', 'canalAnn', 'saltoAnn', 'canalJet', 'jetpack', 'hundidoSmok', 'embateGiro', 'canalEstocada', 'estocadaV', 'danzaCarmesi', 'dashRin', 'dashKiro', 'canalPatada', 'saltoPatada', 'canalPortal', 'canalAzka', 'recastAzka', 'canalPozo', 'canalSablazo', 'saltoLanza', 'rodadaMiller'];
const CANCELABLES = CANALES.filter(k => !['embateGiro', 'engullidoParts', 'divParts'].includes(k)).concat(['canalLluvia', 'danzaCarmesi']);
const canalizando = (fx) => CANALES.some(k => fx[k]);

function nuevaBuild() { return { heroe: null, niv: [1, 1, 1] }; }   // rework: todas las habilidades desde el inicio

function statsDe(b) {
  const h = HEROES[b.heroe];
  if (!h) return { vidaMax: 100, dano: 5, recarga: 1.5, ultiCarga: 300, velocidad: 150, ataque: { tipo: 'melee', rango: 40, arco: 90 } };
  const crece = 1 + (CONFIG.CRECE_POR_NIVEL || 0) * ((b.nivelH || 1) - 1);   // PvE: cada nivel del héroe sube vida y daño
  return { vidaMax: Math.round(h.vida * crece), dano: Math.round(h.dano * crece * 10) / 10, recarga: h.recarga, ultiCarga: h.ultiCarga, velocidad: h.velocidad, ataque: h.ataque };
}

function habilidadesDe(b) { return b.heroe ? HEROES[b.heroe].habs : [null, null, null]; }
function armaSprite(b) { return b.heroe ? HEROES[b.heroe].arma : 'puno'; }
function numerosHab(key, nivel) { const h = HABILIDADES[key]; return nivel >= 2 ? h.n2 : h.n1; }

function angDiff(a, b) {
  let d = (a - b) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return Math.abs(d);
}

// Extremos del segmento de un muro
function extremosMuro(u) {
  const L = UNIDADES.muro.largo / 2, ca = Math.cos(u.facing), sa = Math.sin(u.facing);
  return [u.x - ca * L, u.y - sa * L, u.x + ca * L, u.y + sa * L];
}
// Punto de "e" más cercano a "p" (los muros son segmentos; el resto, puntos)
function puntoDe(e, p) {
  if (!e.esUnidad || e.kind !== 'muro') return e;
  const [x1, y1, x2, y2] = extremosMuro(e);
  const dx = x2 - x1, dy = y2 - y1;
  const t = Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.y - y1) * dy) / (dx * dx + dy * dy)));
  return { x: x1 + dx * t, y: y1 + dy * t };
}
const distA = (e, p) => dist(puntoDe(e, p), p);

class Game {
  constructor() {
    this.players = new Map();
    this.units = [];
    this.projectiles = []; this.gotasAnn = [];
    this.events = [];
    this.phase = 'lobby';
    this.timer = 0;
    this.round = 0;
    this.metaDirty = true;
    this.nextId = 1;
    this.deathOrder = [];
    this.results = null;
    this.winner = null;
    this.arenaR = CONFIG.RADIO_ARENA;
    this.combatTime = 0;
    this.hostId = null;
    this.t = 0;
    this.modo = 'pvp';
    this.zones = [];
    this.pve = null;
  }

  // Equipos: en PvP cada jugador es su propio equipo; en PvE todos los héroes son 'H' y los enemigos 'E'.
  teamOf(id) {
    if (id === 'E') return 'E';
    if (this.modo === 'pve') return 'H';
    if (this.modo === 'equipos') return (this.equipos && this.equipos[id]) || id;
    return id;
  }

  // ================================================================ 1v1 / 2v2
  // equipos: { idJugador: 'A' | 'B' }. Gana la partida el primer equipo con RONDAS_PARA_GANAR.
  startEquipos(equipos, mapa = null) {
    if (this.players.size < 2) return false;
    this.modo = 'equipos';
    this.mapa = mapa === 'volcan' || mapa === 'cumbre' || mapa === 'santuario' || esAsedio(mapa) ? mapa : null;   // Seba (13-11): mapa de la arena (Claro o Volcán)
    this.equipos = equipos;
    this.marcador = { A: 0, B: 0 };
    for (const p of this.players.values()) p.colorIdx = equipos[p.id] === 'A' ? 1 : 0;   // azul vs rojo
    return this.start();
  }

  // Seba (05-11, V4.8): kills para ganar según el tamaño de los equipos (3v3: 30)
  killsMeta() {
    const O = CONFIG.OBJETIVOS;
    if (this.modo !== 'equipos' || !this.equipos) return O.killsParaGanar;
    const a = Object.values(this.equipos).filter(e => e === 'A').length, b = Object.values(this.equipos).filter(e => e === 'B').length;
    return Math.max(a, b) >= 5 ? O.killsParaGanar5v5 : Math.max(a, b) >= 3 ? O.killsParaGanar3v3 : O.killsParaGanar;
  }

  equiposVivos() {
    return new Set([...this.players.values()].filter(p => p.alive).map(p => this.teamOf(p.id)));
  }

  // ================================================================ sala
  addPlayer(id, name, bot = false) {
    if (this.phase !== 'lobby') return 'La partida ya empezó';
    if (this.players.size >= CONFIG.MAX_JUGADORES) return 'La sala está llena';
    const used = new Set([...this.players.values()].map(p => p.colorIdx));
    let colorIdx = 0;
    while (used.has(colorIdx)) colorIdx++;
    const b = nuevaBuild();
    this.players.set(id, {
      id, name: (name || 'Jugador').slice(0, 14), bot, colorIdx,
      lives: CONFIG.VIDAS_INICIALES, puntos: 0, ready: false,
      build: b, st: statsDe(b), connected: true,
      x: 0, y: 0, hp: 100, cargas: 3, ulti: 0, alive: false, facing: 0, moveX: 1, moveY: 0,
      cd: [0, 0, 0, 0, 0], input: { mx: 0, my: 0, atk: false, s: [0, 0, 0, 0] }, seen: [0, 0, 0, 0],
      kbx: 0, kby: 0, fx: {}, hidden: false, botT: 0, dmgRound: 0, killsRound: 0, muertes: 0, curaHecha: 0, racha: 0, ack: 0,
    });
    this.metaDirty = true;
    return null;
  }

  removePlayer(id) {
    const p = this.players.get(id);
    if (!p) return;
    if (this.phase === 'lobby') this.players.delete(id);
    else { p.bot = true; p.botT = 0; p.input = { mx: 0, my: 0, atk: false, s: [0, 0, 0, 0] }; if (!/ \(bot\)$/.test(p.name)) p.name = p.name.slice(0, 14) + ' (bot)'; if (this.phase === 'mejoras' && !p.ready && p.lives > 0) { botMejoras(this, p); p.ready = true; } }   // Seba (07-12): quien sale (draft o partida) lo reemplaza un bot con su héroe
    this.metaDirty = true;
  }

  activePlayers() { return [...this.players.values()].filter(p => p.lives > 0); }

  start() {
    if (this.players.size < (this.modo === 'entreno' ? 1 : 2)) return false;
    if (this.modo !== 'equipos') this.mapa = null;
    usarMapa(this.mapa);
    for (const p of this.players.values()) {
      p.lives = CONFIG.VIDAS_INICIALES; p.puntos = 0; p.build = nuevaBuild(); p.st = statsDe(p.build); p.ready = false;
    }
    this.round = 0; this.winner = null; this.results = null;
    this.phase = 'draft';
    this.timer = 180;   // Seba (29-10): 3 minutos para elegir héroe
    // Seba (29-10): draft con baneos (1v1 y 2v2): turnos alternados de banear y elegir, con reloj por turno
    this.bans = [];
    this.draft = null;
    if (this.modo === 'equipos' && this.draftModo === 'ban') {
      const n = [...this.players.values()].length;
      this.draft = { turnos: n > 6 ? CONFIG.DRAFT_BAN.turnos5v5 : n > 4 ? CONFIG.DRAFT_BAN.turnos3v3 : n > 2 ? CONFIG.DRAFT_BAN.turnos2v2 : CONFIG.DRAFT_BAN.turnos1v1, paso: 0, botT: CONFIG.DRAFT_BAN.esperaBot };
      this.timer = CONFIG.DRAFT_BAN.porTurno;
    }
    this.metaDirty = true;
    return true;
  }

  resetToLobby() {
    for (const [id, p] of this.players) if (!p.connected || p.esMuneco) this.players.delete(id);
    this.phase = 'lobby'; this.winner = null; this.results = null; this.pausa = false;
    if (this.marcador) this.marcador = { A: 0, B: 0 };
    this.equipoGanador = null;
    this.projectiles = []; this.units = []; this.gotasAnn = []; this.zones = []; this.events = [];
    // Seba (10-11, V5.7): la revancha parte de cero — se borra todo lo que quedó de la partida anterior (cargas de pasivas, efectos, fuegos, dagas, contadores)
    const BASE = ['id', 'name', 'bot', 'colorIdx', 'connected', 'ack', 'input', 'seen', 'seenD', 'lives', 'puntos', 'build', 'st'];
    for (const p of this.players.values()) {
      for (const k of Object.keys(p)) if (!BASE.includes(k)) delete p[k];
      Object.assign(p, { ready: false, x: 0, y: 0, hp: 100, cargas: 3, ulti: 0, alive: false, facing: 0, moveX: 1, moveY: 0, cd: [0, 0, 0, 0, 0],
        kbx: 0, kby: 0, fx: {}, hidden: false, botT: 0, dmgRound: 0, killsRound: 0, muertes: 0, curaHecha: 0, racha: 0 });
    }
    this.deathOrder = []; this.objetivos = null; this.sa = null; this.as = null; this.objGanador = null; this.cucko = null; this.combatTime = 0; this.round = 0;
    this.metaDirty = true;
  }

  // ================================================================ draft
  heroesLibres() {
    const tomados = new Set([...this.players.values()].map(p => p.build.heroe).filter(Boolean));
    for (const b of this.bans || []) tomados.add(b.heroe);
    return Object.keys(HEROES).filter(k => !tomados.has(k));
  }

  // Seba (12-12): competitivo — héroes elegidos / baneados por un equipo, y los que todavía puede tomar
  picksEq(eq, sin) { return [...this.players.values()].filter(q => q.id !== sin && this.teamOf(q.id) === eq && q.build.heroe).map(q => q.build.heroe); }
  bansEq(eq) { return (this.bans || []).filter(b => b.eq === eq).map(b => b.heroe); }
  libresPara(eq, acc, id) {
    const l = this.heroesLibres();
    if (!this.competitivo) return l;
    const ok = l.filter(k => !reglaCompetitiva(acc, k, this.picksEq(eq), this.bansEq(eq), this.picksEq(eq === 'A' ? 'B' : 'A')) && !(acc === 'pick' && id && this.motivoRol(id, k)));
    return ok.length ? ok : l;   // nunca trabar el draft
  }
  motivoRol(id, heroe) {   // Seba (12-12): en la sala competitiva cada jugador elige solo de sus 2 roles, sin dejar a un aliado sin rol
    const R = this.rolesSala; if (!R || !R[id]) return null;
    const eq = this.teamOf(id), al = [...this.players.values()].filter(q => q.id !== id && this.teamOf(q.id) === eq);
    return reglaRol(heroe, R[id], al.filter(q => !q.build.heroe && R[q.id]).map(q => R[q.id]), al.filter(q => q.build.heroe).map(q => CATEGORIAS[q.build.heroe]).filter(Boolean));
  }

  // Draft con baneos: turno actual { eq: 'A'|'B', acc: 'ban'|'pick' } o null
  turnoDraft() {
    const d = this.draft;
    if (!d || d.paso >= d.turnos.length) return null;
    const [eq, acc] = d.turnos[d.paso];
    return { eq, acc };
  }
  avanzarDraft() {
    this.draft.paso++;
    this.draft.botT = CONFIG.DRAFT_BAN.esperaBot;
    this.timer = CONFIG.DRAFT_BAN.porTurno;
    this.metaDirty = true;
  }

  ban(id, heroe) {
    const p = this.players.get(id), tr = this.turnoDraft();
    if (!p || this.phase !== 'draft' || !tr) return 'No hay baneos ahora';
    if (tr.acc !== 'ban' || this.teamOf(id) !== tr.eq) return 'No es tu turno de banear';
    if (!HEROES[heroe] || !this.heroesLibres().includes(heroe)) return 'Ese héroe no se puede banear';
    if (this.competitivo) { const m = reglaCompetitiva('ban', heroe, this.picksEq(tr.eq), this.bansEq(tr.eq), this.picksEq(tr.eq === 'A' ? 'B' : 'A')); if (m && this.libresPara(tr.eq, 'ban').length < this.heroesLibres().length) return m; }   // Seba (12-12)
    this.bans.push({ heroe, eq: tr.eq });
    this.emit({ k: 'anuncio', s: `${tr.eq === 'A' ? 'AZUL' : 'ROJO'} BANEA A ${HEROES[heroe].nombre.toUpperCase()}`, chico: true });
    this.avanzarDraft();
    return null;
  }

  pick(id, heroe, skin, ef, efn) {
    const p = this.players.get(id);
    if (!p || this.phase !== 'draft') return 'No puedes elegir ahora';
    if (p.build.heroe) return 'Ya elegiste';
    if (!HEROES[heroe]) return 'No existe';
    const tr = this.turnoDraft();
    if (this.draft && (!tr || tr.acc !== 'pick' || this.teamOf(id) !== tr.eq)) return 'No es tu turno de elegir';
    if (!this.heroesLibres().includes(heroe)) return (this.bans || []).some(b => b.heroe === heroe) ? 'Ese héroe está baneado' : 'Ese héroe ya lo tomó otro jugador';
    if (this.competitivo) { const eq = this.teamOf(id), m = reglaCompetitiva('pick', heroe, this.picksEq(eq, id), this.bansEq(eq)); if (m && this.libresPara(eq, 'pick').length < this.heroesLibres().length) return m; const r = this.motivoRol(id, heroe); if (r && this.libresPara(eq, 'pick', id).length < this.heroesLibres().length) return r; }   // Seba (12-12): no se repiten categorías y cada uno juega su rol
    p.build.heroe = heroe;
    if (skin && skin !== 'base' && (SKINS[heroe] || []).some(s => s.k === skin)) p.build.skin = skin; else delete p.build.skin;   // Seba (07-12): skins (solo se ven distinto; juegan igual)
    if (ef && typeof EFECTOS !== 'undefined' && EFECTOS[ef] && EFECTOS[ef].heroe === heroe) { p.build.efecto = ef; p.build.efN = Math.max(0, Math.min(1e6, efn | 0)); } else { delete p.build.efecto; delete p.build.efN; }   // Seba (09-12): efectos de la tienda
    p.st = statsDe(p.build);
    this.metaDirty = true;
    if (this.draft) this.avanzarDraft();
    return null;
  }

  // Draft con baneos: los bots (y el reloj) juegan su turno
  updateDraftBan(dt) {
    const tr = this.turnoDraft();
    if (!tr) return;
    if (!this.draftPausa) this.timer -= dt;
    const equipo = [...this.players.values()].filter(p => this.teamOf(p.id) === tr.eq);
    const candidatos = tr.acc === 'pick' ? equipo.filter(p => !p.build.heroe) : equipo;
    const hayHumano = candidatos.some(p => !p.bot && p.connected);
    this.draft.botT -= dt;
    if ((!hayHumano && this.draft.botT <= 0) || this.timer <= 0) {
      const quien = tr.acc === 'pick' ? (candidatos.find(p => p.bot || !p.connected) || candidatos[0]) : null;
      const libres = this.libresPara(tr.eq, tr.acc, quien && quien.id);
      if (!libres.length) { this.avanzarDraft(); return; }
      const k = libres[Math.floor(Math.random() * libres.length)];
      if (tr.acc === 'ban') this.ban(candidatos[0].id, k);
      else if (quien) this.pick(quien.id, k); else this.avanzarDraft();
    }
  }

  updateDraft(dt) {
    if (this.draft) {
      this.updateDraftBan(dt);
      if (this.turnoDraft()) return;
      // Terminó el draft con baneos: si alguien quedó sin héroe (alguien salió), se le asigna uno libre
      for (const p of this.players.values()) if (!p.build.heroe) { const l = this.libresPara(this.teamOf(p.id), 'pick', p.id); if (l.length) { p.build.heroe = l[0]; p.st = statsDe(p.build); } }
      this.draft = null;
    }
    if (!this.draftPausa || this.draftListo) this.timer -= dt;   // la ficha detallada pausa el reloj (solo contra bots)
    const humanos = [...this.players.values()].filter(p => !p.bot && p.connected);
    const humanosListos = humanos.every(p => p.build.heroe);
    // Los bots eligen después de los humanos (o al acabarse el tiempo)
    if (humanosListos || this.timer <= 0) {
      for (const p of this.players.values()) {
        if (p.build.heroe) continue;
        const libres = this.libresPara(this.teamOf(p.id), 'pick', p.id);
        if (!libres.length) break;
        this.pick(p.id, libres[Math.floor(Math.random() * libres.length)]);
      }
    }
    if ([...this.players.values()].every(p => p.build.heroe || !p.connected)) {
      // Seba (07-12): todos eligieron — 4 s mostrando los picks antes de la partida (y se cargan los sprites)
      if (this.draftListo === undefined) { this.draftListo = true; this.timer = CONFIG.TIEMPO_PICKS_LISTOS; this.metaDirty = true; return; }
      if (this.timer > 0) return;
      delete this.draftListo;
      if (this.modo === 'pve') { for (const p of this.players.values()) p.st = statsDe(p.build); this.iniciarNivel(0); return; }
      this.round = 1;
      this.startCountdown();
    }
  }

  // ================================================================ mejoras (entre rondas)
  startMejoras() {
    if (this.modo !== 'pve' && !CONFIG.PUNTOS_POR_RONDA) { this.round++; this.startCountdown(); return; }
    this.round++;
    this.phase = 'mejoras';
    this.timer = CONFIG.TIEMPO_MEJORAS;
    this.projectiles = []; this.units = []; this.gotasAnn = []; this.zones = [];
    for (const p of this.activePlayers()) {
      p.ready = false; p.alive = false;
      if (p.bot) { botMejoras(this, p); p.ready = true; }
    }
    this.metaDirty = true;
  }

  subir(id, slot) {
    const p = this.players.get(id);
    const enPve = this.modo === 'pve' && (this.phase === 'combat' || this.phase === 'countdown');
    if (!p || (this.phase !== 'mejoras' && !enPve) || p.lives <= 0) return 'No puedes mejorar ahora';
    if (!(slot >= 0 && slot < 3)) return 'No existe';
    const niv = p.build.niv;
    if (niv[slot] >= 2) return 'Ya está en nivel 2';
    if (p.puntos < 1) return 'No te quedan puntos';
    if (slot === 2 && niv[2] === 0 && (niv[0] < 1 || niv[1] < 1)) return 'La ulti se aprende cuando ya tienes las otras dos';
    p.puntos--;
    niv[slot]++;
    this.metaDirty = true;
    return null;
  }

  setReady(id, ready) {
    const p = this.players.get(id);
    if (!p || this.phase !== 'mejoras') return;
    p.ready = !!ready;
    this.metaDirty = true;
  }

  // ================================================================ combate: inicio
  startCountdown() {
    const act = this.activePlayers();
    const n = act.length;
    const R = this.modo === 'pve' ? 70 : CONFIG.RADIO_ARENA * 0.72;
    const off = Math.random() * TAU;
    const idxEq = { A: 0, B: 0 };
    act.forEach((p, i) => {
      const a = off + (i / n) * TAU;
      p.x = Math.cos(a) * R; p.y = Math.sin(a) * R + (this.modo === 'pve' ? -140 : 0);   // PvE: en la plaza, lejos del árbol central
      p.facing = a + Math.PI;
      if (this.modo === 'equipos') {
        // Cada equipo parte en un lado del claro
        const eq = this.teamOf(p.id), k = idxEq[eq]++;
        const lado = eq === 'A' ? -1 : 1;
        const m = act.filter(q => this.teamOf(q.id) === eq).length;
        p.x = lado * R * 0.95; p.y = (k - (m - 1) / 2) * 110;   // 1, 2 o 3 por lado
        if (this.mapa === 'cumbre') { const b = this.cmBase(eq); p.x = b.x; p.y = b.y + (k - (m - 1) / 2) * 34; }
        if (this.mapa === 'santuario') { const b = this.saBase(eq); p.x = b.x; p.y = b.y + (k - (m - 1) / 2) * 30; }
        if (esAsedio(this.mapa)) { const b = this.asBase(eq); p.x = b.x + (k - (m - 1) / 2) * 30; p.y = b.y; }   // Seba (17-12): Asedio   // Seba (13-12): Santuario
        p.facing = eq === 'A' ? 0 : Math.PI;
      }
      p.moveX = Math.cos(p.facing); p.moveY = Math.sin(p.facing);
      p.st = statsDe(p.build);
      p.hp = p.st.vidaMax; p.cargas = cargasMax(p); p.ulti = 1;   // cargas llenas; ulti llena pero con 45 s de espera (ver abajo)
      p.alive = true;
      p.cd = [0, 0, 0, CONFIG.ULTI_INICIO || 0, 0];   // Seba (28-10): ulti en espera 45 s al empezar
      p.ultiAvisada = false;
      p.habCargas = {};   // Torreta: parte con sus 2 cargas
      p.halconZ = null; p.picadaZ = null; p.trampasZ = null; p.annBuff = 0;   // Zinro: nada pendiente al empezar
      p.bp = null; p.kaioT = 0; p.maidasN = 0; p.argusMana = HABILIDADES.bolaArgus.mana; p.elizaN = 0; p.elizaLista = false; p.medHazak = 0; p.medHazakT = 99; p.ladoHazak = 0; p.monedasPippin = 0; p.almaTp = null; p.argusIniT = {}; p.telaN = NaN; p.bolsaN = HABILIDADES.bolsaPippin.cargas; p.bolsaIni = 0;   // Bipper: arranca en el robot; Kaio: reloj de la pasiva
      p.fx = {}; p.sedZeal = 0; p.sedCd = 0; p.gotasZeal = null; p.colaGota = null; p.golpesAldor = 0; p.relojFuegoGol = null;   // Zeal: la Sed arcana parte de cero cada ronda
      p.kbx = p.kby = 0;
      p.hidden = false; p.revelado = 0;
      p.dmgRound = 0; p.killsRound = 0; p.muertes = 0; p.curaHecha = 0; p.racha = 0; p.caido = false; p.revive = 0; p.respawn = 0;
      p.ultimoDano = -99; p.embatePaso = 0; p.embateVence = 0;
      p.acum = {}; p.curaAcum = 0; p.acumT = 0;
      p.input = { mx: 0, my: 0, atk: false, s: p.input.s.slice(), d: p.input.d, da: null };
      p.seen = p.input.s.slice();
      p.seenD = p.input.d; p.disparo = null;
      p.sincronizar = true;   // el primer input de la partida solo fija los contadores (no dispara ni lanza nada)
    });
    this.projectiles = []; this.units = []; this.gotasAnn = []; this.zones = []; this.events = [];   // Seba (05-11): el mapa se limpia cada ronda (dagas clavadas, zonas, sellos...)
    this.iniciarVolcan();   // Seba (13-11): jefe del centro del Volcán
    if (this.modo === 'entreno') this.crearMunecos();
    this.deathOrder = [];
    // 1v1 / 2v2: objetivos norte y sur (se abren a los 25 s)
    this.objetivos = this.modo === 'equipos' ? CONFIG.OBJETIVOS.puntos.map(([x, y, lado], i) => ({ i, x, y, lado, dueno: null, prog: 0, equipo: null, disputado: false })) : null;
    this.objGanador = null;
    this.iniciarCumbre();   // Seba (05-12): Cumbre — captura la bandera
    this.iniciarSantuario();
    this.iniciarAsedio();   // Seba (17-12): Asedio — cajas   // Seba (13-12): Santuario — altares
    this.portalesH = []; for (const q of this.players.values()) q.portalesH = null;   // Henrik: portales nuevos cada partida
    for (const q of this.players.values()) { q.golpesAnya = 0; q.yetiCdAnya = 0; q.yetiIdAnya = null; q.espiritusClare = 0; q.grimorioCdClare = 0; q.hiloMop = null; if (q.armaMop && this.esMop) { q.armaMop = 'katana'; if (this.esMop(q)) this.aplicaArmaMop(q); } }   // Clare: sin espíritus al empezar   // Anya: cuenta del yeti desde cero
    if (this.modo === 'equipos') { this.marcador = { A: 0, B: 0 }; this.cuckoT = CONFIG.CUCKO.aparece; this.cucko = null; }   // marcador = kills por equipo
    this.arenaR = CONFIG.RADIO_ARENA;
    this.combatTime = 0;
    this.startingCount = n;
    this.phase = 'countdown'; this.partidaSrv = null;   // V18.2: id de la partida en el servidor (lo pone el anfitrión)
    this.timer = CONFIG.TIEMPO_CUENTA_REGRESIVA;
    this.metaDirty = true;
  }

  // ================================================================ Arena de entrenamiento (Seba 09-11)
  // Los muñecos son jugadores quietos (cuentan como héroes), no atacan ni mueren, y cuentan el daño de 10 s desde el primer golpe.
  crearMunecos() {
    for (const [id, p] of this.players) if (p.esMuneco) this.players.delete(id);
    const E = CONFIG.ENTRENO;
    const humanos = [...this.players.values()];
    humanos.forEach((p, i) => { p.x = -60 + i * 40; p.y = 40; p.facing = -Math.PI / 2; });
    E.munecos.forEach(([x, y], i) => {
      const id = 'muneco' + (i + 1);
      const b = nuevaBuild(); b.heroe = E.heroeMuneco;
      const st = statsDe(b); st.vidaMax = E.vida;
      const m = { id, name: 'Muñeco ' + (i + 1), bot: null, esBot: false, esMuneco: true, connected: true, lives: 99, puntos: 0, colorIdx: 0, build: b, st,
        x, y, casa: { x, y }, facing: Math.PI / 2, hp: E.vida, alive: true, cargas: 0, ulti: 0, cd: [0, 0, 0, 0, 0], habCargas: {}, fx: {}, kbx: 0, kby: 0, hidden: false, revelado: 0,
        dmgRound: 0, killsRound: 0, muertes: 0, curaHecha: 0, racha: 0, caido: false, revive: 0, respawn: 0, ultimoDano: -99, acum: {}, curaAcum: 0, acumT: 0,
        moveX: 0, moveY: 0, input: { mx: 0, my: 0, atk: false, s: [0, 0, 0, 0], d: 0, da: null }, seen: [0, 0, 0, 0], seenD: 0, disparo: null, cuenta: 0, cuentaDesde: null, cuentaFinal: null, cuentaFinalT: -99 };
      this.players.set(id, m);
    });
    this.metaDirty = true;
  }
  updateEntreno(dt) {
    const E = CONFIG.ENTRENO, t = this.combatTime;
    for (const p of this.players.values()) {
      if (p.esMuneco) {
        p.hp = E.vida; p.alive = true; p.input.mx = p.input.my = 0; p.moveX = p.moveY = 0;
        if (!p.fx.arrastre && !p.fx.knock) {   // vuelve solo a su lugar si lo mueven
          const dx = p.casa.x - p.x, dy = p.casa.y - p.y, d = Math.hypot(dx, dy);
          if (d > 1) { const m = Math.min(d, 90 * dt); p.x += dx / d * m; p.y += dy / d * m; }
        }
        if (p.cuentaDesde !== null && t - p.cuentaDesde >= E.ventana) { p.cuentaFinal = Math.round(p.cuenta); p.cuentaFinalT = t; p.cuenta = 0; p.cuentaDesde = null; }
      } else if (p.alive) {
        // sin recargas: habilidades y ulti siempre listas (los ataques básicos siguen con sus cargas)
        for (let i = 0; i < p.cd.length; i++) p.cd[i] = 0;
        p.ulti = 1; if (p.habCargas) for (const k of Object.keys(p.habCargas)) if (p.habCargas[k] && typeof p.habCargas[k] === 'object' && 'n' in p.habCargas[k]) p.habCargas[k].n = Math.max(p.habCargas[k].n, 2);
        p.hp = p.st.vidaMax;
      }
    }
  }
  setInput(id, inp) {
    const p = this.players.get(id);
    if (!p) return;
    let mx = +inp.mx || 0, my = +inp.my || 0;
    const len = Math.hypot(mx, my);
    if (len > 1) { mx /= len; my /= len; }
    p.input.mx = mx; p.input.my = my;
    p.input.atk = !!inp.atk;
    if (Array.isArray(inp.s)) for (let i = 0; i < 4; i++) if (Number.isFinite(inp.s[i])) p.input.s[i] = inp.s[i];
    if (Number.isFinite(inp.q)) p.ack = inp.q;
    if (Number.isFinite(inp.cx)) p.input.cx = inp.cx;   // Seba (05-11): X para cancelar una canalización
    // Disparo del ataque básico (contador + ángulo; null = apuntado automático)
    if (Number.isFinite(inp.d)) { p.input.d = inp.d; p.input.da = Number.isFinite(inp.da) ? inp.da : null; p.input.dd = Number.isFinite(inp.dd) ? inp.dd : null; }
    // Bug (Seba 28-10): los contadores del control vienen de la partida anterior; al empezar, se toman como punto de partida
    // Bug (Seba 29-10): muerto o fuera del combate (cuenta atrás, resultados), los botones no se acumulan para después
    if (p.sincronizar || !p.alive || this.phase !== 'combat') { p.sincronizar = false; p.seen = p.input.s.slice(); p.seenD = p.input.d; p.seenCx = p.input.cx; }
    // Apuntado manual (mouse o arrastre): a = ataque básico; sa/sd = habilidades
    p.input.a = Number.isFinite(inp.a) ? inp.a : null;
    if (Array.isArray(inp.sa)) p.input.sa = inp.sa.map(v => Number.isFinite(v) ? v : null);
    if (Array.isArray(inp.sd)) p.input.sd = inp.sd.map(v => Number.isFinite(v) ? v : null);
  }

  emit(ev) { this.events.push(ev); }

  // ================================================================ objetivos
  // Seba (25-11, V10.7): ¿un muro corta el camino de A a B? (muro de Aldor de cualquier equipo, o muro de Maidas enemigo del dueño)
  muroEntre(owner, ax, ay, bx, by) {
    if (this.frenaMuroAldor({ x: ax, y: ay, owner }, bx, by)) return true;
    const team = this.teamOf(owner), dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'muro' || this.teamOf(u.owner) === team) continue;
      const t = Math.max(0, Math.min(1, ((u.x - ax) * dx + (u.y - ay) * dy) / L2));
      if (Math.hypot(ax + dx * t - u.x, ay + dy * t - u.y) <= UNIDADES.muro.grosor / 2) return true;
    }
    return false;
  }
  // Último punto libre del tramo (x,y)+(sx,sy) antes de un muro
  puntoAntesMuro(owner, x, y, sx, sy) {
    let lo = 0, hi = 1;
    for (let i = 0; i < 8; i++) { const m = (lo + hi) / 2; if (this.muroEntre(owner, x, y, x + sx * m, y + sy * m)) hi = m; else lo = m; }
    return { x: x + sx * lo + Math.sign(sx) * 2, y: y + sy * lo + Math.sign(sy) * 2 };
  }
  muroEnemigoEn(pr) {
    const team = this.teamOf(pr.owner);
    for (const u of this.units) if (u.alive && u.kind === 'muro' && this.teamOf(u.owner) !== team && distA(u, pr) <= UNIDADES.muro.grosor / 2 + pr.radio) return u;
    return null;
  }

  // Todo lo que un jugador puede golpear: rivales visibles y sus invocaciones (las torretas no se pueden dañar).
  enemigos(ownerId, conMuros = true, capa = this.capaRonin(ownerId)) {   // Ronin: en su arena solo existen él y su rival (capa = id de la arena; 0 = el mapa)
    const out = [];
    const team = this.teamOf(ownerId);
    for (const q of this.players.values()) if (q.alive && this.teamOf(q.id) !== team && (q.capaRonin || 0) === capa && !(q.fx && (q.fx.hundidoSmok || q.fx.unidaNymora || q.fx.ratasIkik || q.fx.divParts || q.fx.engullidoParts || q.fx.tunelIkik || q.fx.saltoReuk))) out.push(q);   // Ikik hecho ratas: nada lo alcanza (se alcanzan las ratas)   // Nymora unida: nada la alcanza   // Seba (28-10): en un árbol igual recibe daño y proyectiles (Smok hundido: no)
    for (const u of this.units) {
      if (capa) break;   // Ronin: en la arena no hay invocaciones
      if (!u.alive || this.teamOf(u.owner) === team || u.kind === 'torreta' || u.kind === 'torretaBrasas' || u.sinCuerpo) continue;
      if (u.kind === 'muro' && !conMuros) continue;
      out.push(u);
    }
    return out;
  }

  // Objetivos principales: jugadores rivales y, en PvE, los enemigos (no son invocaciones).
  jugadoresEnemigos(ownerId) {
    const team = this.teamOf(ownerId);
    const capa = this.capaRonin(ownerId);
    const out = [...this.players.values()].filter(q => q.alive && this.teamOf(q.id) !== team && (q.capaRonin || 0) === capa && !(q.fx && (q.fx.hundidoSmok || q.fx.unidaNymora || q.fx.ratasIkik || q.fx.divParts || q.fx.engullidoParts || q.fx.tunelIkik || q.fx.saltoReuk)));
    for (const u of this.units) if (u.alive && u.enemigo && this.teamOf(u.owner) !== team) out.push(u);
    return out;
  }

  provocadorArkion(u) { const v = u && u.esUnidad && u.fx && u.fx.provocadoArkion, a = v && this.players.get(v.src); return a && a.alive ? a : null; }
  nearestEnemy(p, maxDist = Infinity, from = p) {
    let best = null, bd = maxDist;
    const owner = p.esUnidad ? p.owner : p.id;
    const prov = this.provocadorArkion(p); if (prov && dist(prov, from) <= maxDist) return prov;   // Arkion: la invocación provocada solo lo ataca a él
    for (const q of this.enemigos(owner, false, p.esUnidad ? 0 : this.capaRonin(owner))) {   // Ronin: las invocaciones se quedan en el mapa
      if ((q.hidden || (q.fx && q.fx.invisible)) && !(q.fx && q.fx.expuesto)) continue;   // invisible o en un árbol: nadie lo apunta solo
      const d = dist(q, from);
      if (d < bd) { bd = d; best = q; }
    }
    return best;
  }

  // Auto-apuntado: prefiere jugadores, si no hay, invocaciones.
  target(p, range) {
    let best = null, bd = range;
    for (const q of this.jugadoresEnemigos(p.id)) { if ((q.hidden || (q.fx && q.fx.invisible)) && !(q.fx && q.fx.expuesto)) continue; const d = dist(q, p); if (d < bd) { bd = d; best = q; } }
    return best || this.nearestEnemy(p, range);
  }

  aim(p, range) {
    if (this._apunte) return { a: this._apunte.a, t: null };   // skill shot apuntado a mano
    const t = this.target(p, range);
    if (t) return { a: Math.atan2(t.y - p.y, t.x - p.x), t };
    return { a: Math.atan2(p.moveY, p.moveX), t: null };
  }

  // ================================================================ daño
  // o.tipo: 'fis' (básicos), 'mag' (habilidades), 'puro' (tormenta). Sin armadura ni RM desde el 28-10 (Seba)
  damage(target, amount, src, o = {}) {
    this._oUltimoGolpe = o;   // Hamsa: la pasiva necesita saber si el golpe que mata es una habilidad
    if (!target.alive || amount <= 0) return 0;
    if (this.modo === 'entreno' && !target.esUnidad && !target.esMuneco) return 0;   // Arena de entrenamiento: los jugadores no reciben daño (sí control)
    const esJugador = !target.esUnidad;
    if (src && ((src.esUnidad ? 0 : src.capaRonin || 0) !== (esJugador ? target.capaRonin || 0 : 0))) return 0;   // Ronin: nada cruza entre su arena y el mapa
    if (esJugador && target.fx && target.fx.renacer) return 0;   // Seba (28-10): 1,5 s invulnerable al reaparecer
    if (esJugador && target.fx && target.fx.bolaArgus) return 0;   // Argus: la Bola rúnica no recibe daño
    if (!esJugador && UNIDADES[target.kind].invulnerable) return 0;

    if (esJugador && target.fx && target.fx.jetpack) return 0;   // Biteroi en el aire: nada lo daña (Seba)
    if (esJugador && target.fx && target.fx.hundidoSmok && !o.dotPropio) return 0;   // Smok hundido: nada nuevo lo alcanza; Seba (16-11, V9.2): las quemaduras, venenos y maldiciones que ya traía siguen haciéndole daño
    if (esJugador && target.fx && target.fx.unidaNymora) return 0;   // Nymora unida a un héroe: invulnerable (Seba)
    if (esJugador && target.fx && (target.fx.ratasIkik || target.fx.divParts || (target.fx.engullidoParts && !o.engulle) || target.fx.tunelIkik || target.fx.saltoReuk)) return 0;   // Parts: desarmado (se pegan las partes) o engullido (solo lo daña Parts)   // Reuk: en el 3.er corte está muy alto
    if (esJugador && o.basico && target.fx && target.fx.parryReuk && src) { const at = src.esUnidad ? (this.players.get(src.owner) || src) : src; if (this.teamOf(at.id) !== this.teamOf(target.id)) { this.parryReukBloquea(target, src); return 0; } }   // Reuk: Desvío bloquea básicos   // Ikik bajo tierra: nada lo alcanza   // Ikik hecho ratas: el daño va a las ratas
    if (o.desde && Number.isFinite(o.desde.x) && this.hayMuroNymora()) {   // Nymora (Seba 01-12): nada le pega a través de su muro (las zonas de área que lo tocan sí)
      const D = o.desde, esArea = !this.players.has(D.id) && Number.isFinite(D.r) && D.r > 24 && dist(D, target) <= D.r + 24;
      if (!esArea && this.cruzaMuroNymora(D.x, D.y, target.x, target.y)) return 0;
    }
    if (esJugador && o.basico && src && src !== target && HEROES[target.build?.heroe]?.pasiva === 'pasoEnFalso' && this.combatTime >= (target.pasoCd || 0) && Math.random() < PASIVAS.pasoEnFalso.chance) {
      target.pasoCd = this.combatTime + PASIVAS.pasoEnFalso.cd;   // Kiro: Paso en falso — esquiva el básico entero
      this.emit({ k: 'esquivaKiro', x: target.x | 0, y: target.y | 0, id: target.id });
      return 0;
    }
    if (esJugador && !o.basico && !o.tick && !o.silencioso && !o.juicio && src && src !== target && HEROES[target.build?.heroe]?.pasiva === 'juicioDorado') this.juicioLegios(target);   // Legios: Juicio dorado
    // Escudo frontal (escudero): bloquea lo que viene de frente
    if (target.escudo && o.tipo !== 'puro' && !o.silencioso) {
      const d = o.desde || src;
      if (d && d !== target && Math.hypot(d.x - target.x, d.y - target.y) > 4 &&
          angDiff(Math.atan2(d.y - target.y, d.x - target.x), target.facing) < target.escudo) {
        this.emit({ k: 'block', x: target.x | 0, y: target.y | 0 });
        return 0;
      }
    }
    let amt = amount;
    if (target.asU) { amt = this.asDanoCaja(target, amt, src, o); if (amt <= 0) return 0; }   // Seba (19-12): Asedio — caja (−10% de habilidades) y tropas de los campamentos
    if (src && !src.esUnidad && target.fx && target.fx.vulneraReuk && target.fx.vulneraReuk.de === src.id) amt *= 1 + HABILIDADES.avanceReuk.vulnera;   // Reuk: vulnerable (+5% solo de Reuk)
    if ((o.basico || o.martilloIkik) && src && !src.esUnidad && target.fx && target.fx.marcaIkik && target.fx.marcaIkik.de === src.id) amt += HABILIDADES.marcasIkik.dano * target.fx.marcaIkik.n;   // Ikik: +3 por marca
    if (o.basico && src && !src.esUnidad && src.fx && src.fx.corrupcionArkion && this.esArkion(src)) amt += HABILIDADES.corrupcionArkion.dano * (src.fx.corrupcionArkion.n || 0);   // Arkion: +5 de básico por héroe enemigo en su zona
    const golpeInvocacion = !!(src && src.esUnidad && src.kind !== 'muro' && src.kind !== 'torreta' && src.kind !== 'torretaBrasas' && !o.tick && !o.silencioso && !o.pct);   // Seba (03-12): los golpes de invocaciones (esqueleto, gólem, ratas, clones e ilusiones) cuentan para la pasiva de Arkion; los de torretas no
    if ((o.basico || golpeInvocacion) && esJugador && src && src !== target && this.esArkion(target) && target.alive && this.teamOf(src.esUnidad ? src.owner : src.id) !== this.teamOf(target.id)) this.rayoArkion(target, src.esUnidad ? this.players.get(src.owner) : src);   // Arkion: pasiva
    if (o.basico && target.fx && target.fx.marcaMiller) amt *= 1 + HABILIDADES.granadaMiller.extra;   // Miller (Seba 02-12): +25% de daño de básicos tras la granada
    if (src && !src.esUnidad && src.desenvAzka === this.combatTime && this.esAzka(src) && !o.tick) amt *= 1 + PASIVAS.desenvaineAzka.extra;   // Azka: Desenvaine (+25%)
    if (src && !src.esUnidad && this.esPippin(src) && src !== target && (src.monedasPippin || 0) > 0 && !o.tick) amt += src.monedasPippin;   // Pippin: +1 de daño por moneda
    if (target.fx && target.fx.vuln) amt *= target.fx.vuln.mult;
    if (target.fx && target.fx.marcado && src && src.enemigo) amt *= target.fx.marcado.mult;
    if (target.fx && target.fx.marcaLire && o.tipo !== 'puro') amt *= target.fx.marcaLire.mult;
    if (target.fx && target.fx.auraReyEnemiga && !o.pct) amt *= 1 + (target.fx.auraReyEnemiga.vulnera || 0);   // Legios (12-11): +5% de daño recibido dentro del radio   // Marca de Lire: +5% de todas las fuentes
    { const at = src ? (src.esUnidad ? this.players.get(src.owner) : src) : null;
      if (o.tipo !== 'puro' && at && at.fx && at.fx.bendecido) amt *= 1 + (at.fx.bendecido.dano || 0);   // Seba (28-10): +25% a habilidades y ataques
      if (at && at.fx && at.fx.cucko) amt *= CONFIG.CUCKO.buff.dano;
      if (at && at.fx && at.fx.auraRey && !o.pct) amt *= 1 + at.fx.auraRey.dano;          // Legios: Por el Rey (+25% a sus aliados dentro del radio)
      if (at && at.fx && at.fx.auraReyEnemiga && !o.pct) amt *= 1 - at.fx.auraReyEnemiga.debil;   // Legios: los enemigos dentro hacen 25% menos
    }   // Seba (31-10): se quitó el +50% de daño de Kazaro durante la Llama (resto de la ulti antigua; `extra` ahora es el +50% de fuego por héroe extra en la arena)
    if (esJugador && target.fx && target.fx.cucko) amt *= CONFIG.CUCKO.buff.recibe;
    if (esJugador && target.fx && this.presaZinro(target)) amt *= 1 + PASIVAS.presaZinro.extra;   // Zinro: presa acorralada (+2% bajo control, no se acumula)   // Zizzer: cerca de un espantapájaros, +20% de todas las fuentes
    if (esJugador && this.desventajaOm(target)) amt *= 1 - PASIVAS.guardianOm.reduce;   // Om: Guardián del templo (−10% en desventaja)
    if (src && src.fx && src.fx.buffEliza && src !== target && amt > 0) { delete src.fx.buffEliza; amt += HABILIDADES.nocheEliza.extra; this.emit({ k: 'buffElizaGolpe', x: target.x | 0, y: target.y | 0 }); }   // Eliza: Manto de la noche (+25 a lo primero que pegue)
    if (this.danoBuki) amt = this.danoBuki(target, amt, src, o);   // Buki: manzanas, despertar del sueño y hojas
    if (this.danoAnya) amt = this.danoAnya(target, amt, src, o);
    if (this.danoClare) amt = this.danoClare(target, amt, src, o);
    if (this.danoParts) amt = this.danoParts(target, amt, src, o);   // Parts: escudos de básicos y de habilidades
    if (this.danoMop) amt = this.danoMop(target, amt, src, o);   // Mop: pasiva (lentitud por básico)   // Clare: pasiva (espíritu al recibir daño de habilidad)   // Anya: yeti (−10% de habilidades) y básico sobre la marca
    if (target.fx && target.fx.cableHenrik) amt *= 1 + HABILIDADES.dronHenrik.amp;   // Henrik: conectado al dron (+10% de todas las fuentes)
    if (target.fx && target.fx.vulnAntena) amt *= 1 + HABILIDADES.antenaBipper.vulnera;   // Bipper: campo magnético (+10% bajo el 33% de vida)
    if (esJugador && HEROES[target.build?.heroe]?.pasiva === 'duelo' && this.enDuelo(target)) amt *= 1 - PASIVAS.duelo.reduce;   // Ann: 1 contra 1, −5%   // Zinro: presa acorralada (+2% bajo control, no se acumula)   // Zizzer: cerca de un espantapájaros, +20% de todas las fuentes
    if (esJugador && target.fx && target.fx.enTela) amt *= 1 - target.fx.enTela.buff;   // Aracnida sobre su tela
    if (o.basico && src && !src.esUnidad && src.fx) {   // Fatum: Distancia maldita (+5 desde el 85% del alcance) y furia del Pozo Maldito
      const hf = HEROES[src.build?.heroe];
      if (hf?.pasiva === 'distanciaMaldita' && dist(src, target) >= hf.ataque.alcance * 0.85) amt += 5;
      if (src.fx.furiaPozo) amt += src.fx.furiaPozo.extra;
    }
    if (esJugador && o.basico && HEROES[target.build?.heroe]?.pasiva === 'pielBrasa') amt *= 0.9;   // Ash: Piel de brasa
    if (target.fx && target.fx.ampRunico && !o.basico && src && this.teamOf(src.esUnidad ? src.owner : src.id) === target.fx.ampRunico.eq) amt *= 1 + target.fx.ampRunico.amp;   // Æthar: Onda Rúnica
    if (esJugador && target.resonancia && this.combatTime - target.resonancia.t <= 4) amt *= 1 - 0.03 * target.resonancia.n;   // Æthar: Resonancia rúnica
    if (esJugador && target.fx && target.fx.polvo) amt *= 1 - target.fx.polvo.n.red;
    if (esJugador && target.fx && target.fx.luzMina) amt *= 1 - target.fx.luzMina.red;
    if (esJugador && target.fx && target.fx.danzaCarmesi) amt *= 1 - target.fx.danzaCarmesi.n.red;   // Vatrius: −30% en la ulti   // Jürgen: Lámpara de mina   // Vario: Polvo de estrellas
    if (esJugador && target.fx && target.fx.vendaval && !o.pct) amt *= 1 - target.fx.vendaval.n.red;   // Lei: Ojo del vendaval (Seba 05-11: el daño por % de vida mantiene su efecto)
    if (esJugador && target.fx && target.fx.canalGolagore) { target.fx.canalGolagore.recibido += amt; amt *= 1 - HABILIDADES.fortalezaGolagore.red; }   // Golagore: Núcleo de magma — guarda el daño crudo (sin el −60%) y recibe 60% menos
    if (esJugador && target.fx && target.fx.bastionArkion) amt *= 1 - HABILIDADES.ondaArkion.reduce;   // Arkion: 60% menos daño durante la ulti
    if (esJugador && target.fx && target.fx.manto) amt *= 1 - target.fx.manto.reduce;   // Shai: Manto de luz (todas las fuentes)
    if (esJugador && target.fx && target.fx.juramento && (!o.basico || (src && src.esUnidad))) {   // Legios (Seba 12-11, V6.5): −40% al daño de habilidades e invocaciones; guarda lo recibido para el escudo final
      amt *= 1 - HABILIDADES.escudoJuramento.reduce; target.fx.juramento.rec += amt;
    }
    if (esJugador && target.fx && (target.fx.canalSiega || target.fx.canalPozo) && HEROES[target.build?.heroe]?.pasiva === 'mantoSombras') amt *= 0.9;   // Tenebris: Manto de sombras
    if (amt <= 0) return 0;

    const atacante = src ? (src.esUnidad ? this.players.get(src.owner) : src) : null;
    if (this.vc) {   // Seba (13-11): Volcán — el jefe persigue a quien lo ataca; bendición del jefe (+5% de daño de todas las fuentes)
      if (atacante) { this.vcAgro(target, atacante); if (this.vcBufo(atacante) && this.teamOf(atacante.id) !== this.teamOf(target.esUnidad ? target.owner : target.id)) amt *= 1 + VC.jefe.bufo.dano; }
    }
    if (atacante && this.esRonin(atacante) && atacante.alive && atacante.hp < atacante.st.vidaMax * PASIVAS.furiaRonin.umbral) amt *= 1 + PASIVAS.furiaRonin.dano;   // Ronin: Furia infernal (bajo el 20%, +10% de todo)
    if (atacante && atacante.fx && atacante.fx.templeAldor && !o.pct) amt *= 1.05;   // Aldor: Temple de enano, +5% de daño

    // Escudo de musgo (Trelgon): absorbe el daño antes que la vida (la tormenta lo atraviesa)
    let absorbido = 0;
    if (esJugador && target.fx && target.fx.escudoArkion && o.tipo !== 'puro') {   // Arkion: Coraza del abismo
      const e = target.fx.escudoArkion, ab = Math.min(e.v, amt); e.v -= ab; amt -= ab; absorbido += ab;
      if (e.v <= 0.01) { delete target.fx.escudoArkion; this.emit({ k: 'escudoArkionRoto', x: target.x | 0, y: target.y | 0 }); }
      if (ab > 0 && !o.silencioso) this.emit({ k: 'hit', x: target.x | 0, y: target.y | 0, v: Math.round(ab), s: atacante ? atacante.id : null, t: target.id, esc: 1 });
      if (amt <= 0) { target.ultimoDano = this.combatTime; return absorbido; }
    }
    if (esJugador && target.fx && target.fx.escudo && o.tipo !== 'puro') {
      const e = target.fx.escudo;
      absorbido = Math.min(e.v, amt);
      e.v -= absorbido; amt -= absorbido;
      if (e.v <= 0.01) { delete target.fx.escudo; this.emit({ k: 'escudoRoto', x: target.x | 0, y: target.y | 0 }); }   // Legios: roto dentro de los 4 s
      target.ultimoDano = this.combatTime;
      if (absorbido > 0) {
        if (!o.silencioso) this.emit({ k: 'hit', x: target.x | 0, y: target.y | 0, v: Math.round(absorbido), s: atacante ? atacante.id : null, t: target.id, esc: 1 });
        if (atacante && atacante !== target && this.teamOf(atacante.id) !== this.teamOf(target.id)) this.cargarUlti(atacante, absorbido, src, o);
      }
      if (amt <= 0) return absorbido;
    }
    if (esJugador && amt > 0 && HEROES[target.build?.heroe]?.pasiva === 'templeEnano') this.medidorAldor(target, amt);   // sin contar escudos

    if (!esJugador && target.kind === 'clonSmok') amt *= 1 + HABILIDADES.hundidoSmok.clonRecibe;   // Smok: el clon recibe 30% más
    if (!esJugador) {
      this.actoFinal(atacante, target, o); this.resonar(atacante, target, o); this.gotear(atacante, target, o);
      if (atacante && target.enemigo) this.sumarStat(atacante, 'dano', Math.min(amt, Math.max(0, target.hp)));
      this.sedZeal(atacante, Math.min(amt, Math.max(0, target.hp)), o);
      if (o.basico && atacante && HEROES[atacante.build?.heroe]?.pasiva === 'gotasOra') this.gotasOra(atacante);
      if (atacante && this.teamOf(atacante.id) !== this.teamOf(target.owner) && target.kind !== 'muro') this.cargarUlti(atacante, Math.min(amt, Math.max(0, target.hp)), src, o);
      if (atacante && atacante.fx && atacante.fx.llama && this.teamOf(atacante.id) !== this.teamOf(target.owner)) atacante.fx.llama.dano += Math.min(amt, Math.max(0, target.hp));
      target.hp -= amt;
      this.numero(target, amt, src, o.silencioso && !o.tick, !!o.tick);
      if (target.hp <= 0 && target.kind === 'clonAzka' && target.alive && atacante && this.teamOf(atacante.id) !== this.teamOf(target.owner)) { const own = this.players.get(target.owner); if (own) this.selloAzka(own, target.x, target.y); }   // Azka: la copia destruida deja un sello samurái
      if (target.hp <= 0 && target.kind === 'clonPippin' && atacante && !atacante.esUnidad && this.teamOf(atacante.id) !== this.teamOf(target.owner)) this.castigoClonPippin(target, atacante);   // Pippin: quien destruye el doble queda de oro
      if (target.hp <= 0) { this.killUnit(target, atacante, true); if (target.kind === 'clonSmok' && atacante && this.teamOf(atacante.id) !== this.teamOf(target.owner)) this.ecosSmok(target.owner, target); }   // Smok: destruyeron un clon
      return amt;
    }

    this.actoFinal(atacante, target, o); this.resonar(atacante, target, o); this.gotear(atacante, target, o);
    if (target.fx && target.fx.furiaHazak && amt > 0) amt = Math.min(amt, Math.max(0, target.hp - 1));   // Hazak: Sangre que no cae — no baja de 1 de vida
    const real = Math.min(amt, Math.max(0, target.hp));
    if (o.basico && atacante && atacante === src && real > 0 && HEROES[atacante.build?.heroe]?.pasiva === 'ecosSmok') { atacante.smokN = (atacante.smokN || 0) + 1; if (atacante.smokN >= PASIVAS.ecosSmok.cada) { atacante.smokN = 0; this.clonSmok(atacante, atacante.x, atacante.y); this.emit({ k: 'clonPasivaSmok', o: atacante.id, x: atacante.x | 0, y: atacante.y | 0 }); } }   // Seba (16-11): cada 4.º básico acertado (a héroes) deja un clon
    if (atacante !== target) this.sedZeal(atacante, real, o);
    if (o.basico && atacante && atacante !== target && real > 0 && HEROES[atacante.build?.heroe]?.pasiva === 'gotasOra') this.gotasOra(atacante);   // Ora: Gotas suspendidas
    // Festín (Aracnida): recuerda quién la dañó hace poco
    if (atacante && atacante !== target && HEROES[atacante.build?.heroe]?.pasiva === 'festin') (target.golpesFestin = target.golpesFestin || {})[atacante.id] = this.combatTime;
    if (target.esMuneco) {   // Arena de entrenamiento: el muñeco no pierde vida; cuenta el daño de 10 s desde el primer golpe
      if (target.cuentaDesde === null) target.cuentaDesde = this.combatTime;
      target.cuenta += amt; target.ultimoDano = this.combatTime;
      this.numero(target, amt, src, o.silencioso && !o.tick, !!o.tick);
      if (atacante && atacante !== target) { atacante.dmgRound += amt; this.cargarUlti(atacante, amt, src, o); }
      if (!o.basico && !o.rayoTotem && atacante && atacante !== target && amt > 0) {   // Seba (19-11, V9.9): el tótem de Bambaa también se activa con los muñecos de la arena
        const d = o.desde, inst = o.inst || (d && d !== atacante && typeof d === 'object' ? (d.inst || d) : null) || this._castInst || null;
        if (inst || !o.tick) this.totemGolpe(atacante, target, inst);
      }
      return amt;
    }
    target.hp -= amt;
    target.ultimoDano = this.combatTime;
    this.numero(target, amt, src, o.silencioso && !o.tick, !!o.tick);
    // Rasho (Seba 29-10): cada golpe que daña a un héroe enemigo suma +1% de velocidad (máx. 10); se pierde tras 1 s sin dañar
    if (atacante && atacante.alive && atacante !== target && real > 0 && !o.silencioso && HEROES[atacante.build?.heroe]?.pasiva === 'nubeVoladora' && this.teamOf(atacante.id) !== this.teamOf(target.id)) {
      const c = atacante.fx.carga || (atacante.fx.carga = { t: 1, n: 0 });
      c.n = Math.min(10, c.n + 1); c.t = 1;
    }
    if (atacante && atacante !== target && real > 0 && this.esPippin(atacante) && target.fx && target.fx.marcaPippin && !o.sinMonedaPippin && this.teamOf(atacante.id) !== this.teamOf(target.id) && this.combatTime >= (target.monedaPippinT || -99)) { target.monedaPippinT = this.combatTime + PASIVAS.monedasPippin.cada; this.monedaPippin(atacante, target.x, target.y); }   // Pippin: el marcado suelta 1 moneda (1 cada 10 s)
    if (atacante && atacante !== target && real > 0 && this.esHazak(atacante) && this.teamOf(atacante.id) !== this.teamOf(target.id)) this.furiaSumaHazak(atacante, real);   // Hazak: el daño a héroes enemigos llena la furia
    if (atacante && atacante !== target && this.teamOf(atacante.id) !== this.teamOf(target.id)) { atacante.dmgRound += real; this.cargarUlti(atacante, real, src, o); if (atacante.fx && atacante.fx.llama) atacante.fx.llama.dano += real; }
    // Bambaa: Ancestro olvidado — Seba (13-11, V8.1): también el daño continuo (polvos, arena), pero cada lanzamiento de habilidad activa el tótem una sola vez por enemigo
    if (!o.basico && !o.rayoTotem && atacante && atacante !== target && real > 0) {
      const d = o.desde, inst = o.inst || (d && d !== atacante && typeof d === 'object' ? (d.inst || d) : null) || this._castInst || null;
      if (inst || !o.tick) this.totemGolpe(atacante, target, inst);
    }
    if (amt > 0 && src && src !== target && src.alive && src.st && src.fx && !src.fx.shockBipper && target.build?.heroe === 'bipper') {   // Bipper (Seba 24-11): el enemigo dentro de la antena que lo daña recibe un shock
      const H = HABILIDADES.antenaBipper, z = this.zones.find(z => z.kind === 'antenaBipper' && z.owner === target.id && dist(src, z) <= H.radio + CONFIG.RADIO_JUGADOR);
      if (z) {
        src.fx.shockBipper = { t: H.shockCada };
        this.emit({ k: 'shockBipper', x: z.x | 0, y: z.y | 0, x2: src.x | 0, y2: src.y | 0 });
        this.damage(src, H.shock, target, { tipo: 'mag', desde: z });
        if (src.alive) { this.aplicarEfecto(src, 'slow', { t: H.shockDur, mult: 1 - H.shockLento, k: 'shockBipper' }); src.fx.chocadoKaio = { t: H.shockDur }; }
      }
    }
    if (o.basico && atacante && atacante === src && real > 0 && atacante.fx && atacante.fx.arenaRonin && atacante.alive) this.heal(atacante, real * HABILIDADES.arenaRonin.robo, atacante);   // Ronin: robo de vida en su arena
    if (o.basico && atacante && atacante === src && real > 0 && atacante.fx && atacante.fx.filoReuk && this.teamOf(atacante.id) !== this.teamOf(target.id) && target.alive) { delete atacante.fx.filoReuk; this.aplicarEfecto(target, 'slow', { t: HABILIDADES.parryReuk.lentoDur, mult: 1 - HABILIDADES.parryReuk.lento, k: 'filoReuk' }); this.emit({ k: 'filoReukGolpe', x: target.x | 0, y: target.y | 0 }); }   // Reuk: básico tras un parry ralentiza
    if (o.basico && atacante && atacante === src && real > 0 && (esJugador || target.enemigo) && this.esIkik(atacante) && this.teamOf(atacante.id) !== this.teamOf(target.id) && target.alive) this.marcaIkik(atacante, target);   // Ikik: cada básico deja una marca
    if (target.hp <= 0 && !target.esUnidad && this.salvaMaya(target)) return amt;   // Maya (Seba 10-12): Reserva de té
    if (target.hp <= 0 && HEROES[target.build?.heroe]?.pasiva === 'dosVidasBipper' && !(target.bp && target.bp.mago)) { this.rompeRobot(target); return amt; }   // Bipper: el robot se rompe, sigue a pie
    if (target.hp <= 0) this.kill(target, src);
    return amt;
  }

  // sanador: quién cura (para el resumen). Sin sanador = regeneración base, no se cuenta.
  heal(p, amt, sanador = null) {
    if (sanador && sanador !== p && !p.esUnidad && (sanador.esUnidad ? 0 : sanador.capaRonin || 0) !== (p.capaRonin || 0)) return 0;   // Ronin: no se cura entre la arena y el mapa
    if (sanador && sanador !== p && !sanador.esUnidad && Number.isFinite(sanador.x) && this.hayMuroNymora() && this.cruzaMuroNymora(sanador.x, sanador.y, p.x, p.y)) return 0;   // Nymora (Seba 01-12): las curas que cruzarían su muro no llegan
    if (!p.alive || amt <= 0) return;
    const max = p.esUnidad ? p.maxHp : p.st.vidaMax;
    if (p.hp >= max) return;
    const antes = p.hp;
    p.hp = Math.min(max, p.hp + amt);
    if (p.esUnidad) return;
    p.curaAcum = (p.curaAcum || 0) + (p.hp - antes);
    if (!this._savia) this.saviaXerxius(p, p.hp - antes);   // Xerxius: recupera el 5% de lo que se cure su aliado más cercano
    if (sanador && !sanador.esUnidad) { this.sumarStat(sanador, sanador === p ? 'curaPropia' : 'curaAliados', p.hp - antes); sanador.curaHecha = (sanador.curaHecha || 0) + (p.hp - antes); }
  }

  curarAliado(sanador, q, amt, esUlti = false) {
    const antes = q.hp;
    this.heal(q, amt, sanador);
    if (!esUlti && q !== sanador && q.hp > antes && HEROES[sanador.build.heroe]?.pasiva === 'eco') this.cargarUlti(sanador, q.hp - antes, null);
  }

  sumarStat(p, k, v) {
    if (!p.stN) return;
    p.stN[k] += v; p.stT[k] += v;
  }

  numero(target, amt, src, acumular, dot = false) {
    const sid = src ? (src.esUnidad ? src.owner : src.id) : null;
    if (acumular) {
      target.acum = target.acum || {};
      const k = sid || '_';
      target.acum[k] = (target.acum[k] || 0) + amt;
      return;
    }
    this.emit({ k: 'hit', x: target.x | 0, y: target.y | 0, v: Math.round(amt), s: sid, t: target.esUnidad ? null : target.id, ...(dot ? { dot: true } : {}) });
  }

  vaciarNumeros(e, dt) {
    e.acumT = (e.acumT || 0) + dt;
    if (e.acumT < 1) return;
    e.acumT = 0;
    if (e.acum) {
      for (const [k, v] of Object.entries(e.acum)) {
        if (v >= 0.5) this.emit({ k: 'hit', x: e.x | 0, y: e.y | 0, v: Math.round(v), s: k === '_' ? null : k, t: e.esUnidad ? null : e.id, dot: true });
      }
      e.acum = {};
    }
    if (!e.esUnidad && e.curaAcum >= 1) {
      this.emit({ k: 'cura', x: e.x | 0, y: e.y | 0, v: Math.round(e.curaAcum), id: e.id });
      e.curaAcum = 0;
    }
  }

  // Seba (05-11): el jugador cancela su canalización con la X (la recarga ya quedó gastada, como al cortarla un aturdimiento)
  cancelarCanal(p) {
    const k = CANCELABLES.find(k => p.fx[k]);
    if (!k) return;
    const z = p.fx[k].zona; if (z) { z.cancelado = true; z.t = 0; }
    if (k === 'canalLluvia') this.zones = this.zones.filter(z => !(z.kind === 'meteoro' && z.dueno === p.id));   // Gaia: los meteoros que faltan no caen
    delete p.fx[k];
    this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'CANCELADO', id: p.id });
  }

  aplicarEfecto(t, key, val) {
    if (!t.fx) t.fx = {};
    if (t.cajaAsedio && !AS_FX_CAJA.has(key)) return;   // Seba (19-12): la caja del Asedio toma daño en el tiempo y marcas, nada de control
    if ((t.fx.jetpack || t.fx.renacer) && NEGATIVOS.has(key)) return;
    if (t.fx.bolaArgus && NEGATIVOS.has(key)) return;
    if ((key === 'aturdido' || key === 'silence') && t.fx.giroHazak) delete t.fx.giroHazak;   // Hazak (C): aturdido o silenciado corta el giro   // Argus: la Bola rúnica es inmune al control
    if ((key === 'aturdido' || key === 'silence') && this.esArgus(t) && t.alive) {   // Argus (Seba 25-11): aturdido o silenciado fuera de la bola pierde el maná y la ulti queda en recarga
      t.argusMana = 0; t.cd[3] = Math.max(t.cd[3] || 0, HABILIDADES.bolaArgus.bloqueo);
      this.emit({ k: 'txt', x: t.x | 0, y: t.y | 0, s: 'SIN MANA', id: t.id });
    }
    // Zeal (Seba 11-11): el Festín tampoco se corta
    // Vatrius: imparable en la Danza carmesí;
    // Seba (05-11): el Embate de Driiar ya no es inmune a control (el control no corta el giro en curso)
    // Driiar (Seba 31-10): inmune a control mientras gira
    // Kazaro girando
    // en el aire (o recién reaparecido) no le afecta nada
    // Lei: nada la detiene en el Ojo del vendaval
    // Aldor (Seba 09-11): la ulti es infrenable
    if ((t.fx.decimar || t.fx.danzaCarmesi || t.fx.vendaval || t.fx.canalEcosAldor || t.fx.canalFestin) && CONTROL.has(key)) return;
    // Aldor (Seba 09-11): Temple de enano — 5% de resistencia al control (dura 5% menos y los lentos frenan 5% menos)
    if (t.fx.templeAldor && val && CONTROL.has(key)) { val = Object.assign({}, val); if (Number.isFinite(val.t)) val.t *= 0.95; if (key === 'slow' && Number.isFinite(val.mult)) val.mult = 1 - (1 - val.mult) * 0.95; }
    // Un aturdimiento corta la canalización del Sablazo
    // Seba (28-10): aturdimiento y silencio cortan las canalizaciones (Sablazo y Jetpack)
    if ((key === 'aturdido' || key === 'silence') && t.fx.canalGolagore) this.explotaGolagore(t);   // Golagore (C): aturdido o silencio hacen explotar el Núcleo antes
    if (key === 'aturdido' && t.fx.cargaGolagore) { const sl = (HEROES[t.build?.heroe]?.habs || []).indexOf('cargaGolagore'); if (sl >= 0 && t.cd) t.cd[sl + 1] *= 1 - HABILIDADES.cargaGolagore.devuelve; delete t.fx.cargaGolagore;   /* Seba (13-11, V7.5): aturdido en la carga → recupera 50% de la recarga */ this.emit({ k: 'chocaGolagore', x: t.x | 0, y: t.y | 0 }); }   // Golagore (C): un aturdido corta la Embestida (sin golpe)
    if (t.fx.saltoGol && CONTROL.has(key)) return;   // Golagore (C): en el aire no le afecta el control
    if ((key === 'aturdido' || key === 'silence' || key === 'encantado') && t.fx.canalBlast) { const z = t.fx.canalBlast.zona; if (z) { z.cancelado = true; z.t = 0; } delete t.fx.canalBlast; }   // Xerxius: se corta el Estallido   // Golagore (C): aturdido o silencio hacen explotar el Núcleo antes
    if (t.fx && (t.fx.ratasIkik || t.fx.divParts || t.fx.engullidoParts)) return;   // Parts: desarmado o engullido, no le afecta nada   // Ikik hecho ratas: no le afecta nada
    if (t.fx && t.fx.saltoReuk && key !== 'impulsoReuk' && key !== 'conoReuk') return;   // Reuk: muy alto en el 3.er corte
    if (t.fx && t.fx.tunelIkik && (CONTROL.has(key) || key === 'dot' || key === 'burn' || key === 'confusoKiro')) return;   // Ikik bajo tierra (C)
    if (t.fx && (t.fx.saltoIkik || t.fx.montaIkik) && (CONTROL.has(key) || key === 'confusoKiro')) return;   // Ikik (Seba): sobre el bastón es inmune al control
    if (t.fx && t.fx.unidaNymora && (CONTROL.has(key) || key === 'dot' || key === 'burn' || key === 'confusoKiro' || key === 'slow')) return;   // Nymora unida: no le afecta nada
    if (t.fx && t.fx.hundidoSmok && (CONTROL.has(key) || key === 'dot' || key === 'burn' || key === 'confusoKiro')) return;   // Smok hundido (C)   // Golagore (C): en el aire no le afecta el control
    if ((CONTROL.has(key) || key === 'confusoKiro') && val && val.t && !t.esUnidad && HEROES[t.build?.heroe]?.pasiva === 'amuletosBambaa') val = { ...val, t: val.t * (1 - PASIVAS.amuletosBambaa.red) };   // Bambaa: Amuletos viejos, −5% de control
    const canal = (key === 'aturdido' || key === 'silence' || key === 'encantado' || key === 'provocadoArkion') && (CANALES.find(k => k !== 'embateGiro' && t.fx[k]) || null);
    if (canal) {
      const z = t.fx[canal].zona; if (z) { z.cancelado = true; z.t = 0; }
      delete t.fx[canal];
      this.emit({ k: 'txt', x: t.x | 0, y: t.y | 0, s: 'CORTADO' });
    }
    if (key === 'slow') { this.sumarLento(t, val); return; }
    if (DOTS.has(key)) { this.sumarDot(t, key, val); return; }
    // Seba (31-10): los estados de solo duración (silencio, aturdido, etc.) corren todos a la vez: uno más corto no acorta al que ya está
    const ant = t.fx[key];
    if (ant && Number.isFinite(ant.t) && val && Object.keys(val).length === 1 && Number.isFinite(val.t) && ant.t >= val.t) return;
    t.fx[key] = val;
    if (key === 'confusoKiro' && !t.esUnidad && t.alive) this.resacaTon(t);   // Ton (Seba 02-12): recupera vida cuando un enemigo queda confundido
  }

  // Seba (30-10): los lentos de fuentes distintas se suman (Alma 20% + Pozo 25% = 45%); la misma fuente no se suma consigo misma
  // (se queda la más fuerte y se renueva). Tope: nadie baja de 25% de su velocidad. val = { t, mult, k: fuente }
  sumarLento(t, val) {
    const L = t.fx.lentos || (t.fx.lentos = {}), k = val.k || 'otro', ant = L[k], pct = 1 - val.mult;
    if (!ant || pct >= ant.pct) L[k] = { t: Math.max(val.t, ant && ant.pct === pct ? ant.t : 0), pct };
    else ant.t = Math.max(ant.t, val.t);
    this.recalcLento(t);
  }
  // Seba (31-10): los daños en el tiempo de fuentes distintas se suman, cada uno con su duración.
  // La misma fuente (val.k + quien lo lanza) es una sola instancia: se renueva, no se suma (ej. Puños del fénix, Pulso de fuego).
  sumarDot(t, key, val) {
    const I = t.fx.dotsInst || (t.fx.dotsInst = {});
    const id = key + ':' + (val.k || 'otro') + ':' + (val.src ?? ''), prev = I[id];
    I[id] = { key, t: val.t, dps: val.dps, src: val.src, alma: !!val.alma, maldicion: !!val.maldicion, acc: prev ? prev.acc : 0 };   // al renovarse conserva su reloj
    this.recalcDots(t);
  }
  recalcDots(t) {
    const I = t.fx.dotsInst;
    for (const key of DOTS) delete t.fx[key];
    if (!I) return;
    for (const d of Object.values(I)) {
      const f = t.fx[d.key] || (t.fx[d.key] = { t: 0, dps: 0, src: d.src });
      f.t = Math.max(f.t, d.t); f.dps += d.dps;
      if (d.alma) { f.alma = true; f.src = d.src; }
      if (d.maldicion) f.maldito = true;   // Seba (31-10): cualquier maldición (Karilthal, Tenebris y las que vengan) marca «maldito»
    }
    if (!Object.keys(I).length) delete t.fx.dotsInst;
  }
  timersMayhem(p) {
    const f = p.fx.mayhem; if (!f || !f.golpes) return 0;
    const out = [], ahora = this.combatTime;
    for (const [id, t] of Object.entries(f.golpes)) {
      const g = Math.max(0, 1 - (ahora - t) / f.n.cada), st = f.stuns && f.stuns[id] !== undefined ? Math.max(0, 1 - (ahora - f.stuns[id]) / f.n.stunCada) : 0;
      if (g > 0 || st > 0) out.push([isNaN(+id) ? id : +id, +g.toFixed(2), +st.toFixed(2)]);
    }
    return out.length ? out : 0;
  }
  // Seba (31-10): «X por segundo» = un golpe de X cada 1 s (no se descuenta de a poquito). Cuenta el tiempo de cada fuente con cada objetivo.
  porSegundo(store, key, dt) {
    store[key] = (store[key] || 0) + dt;
    if (store[key] >= 0.999) { store[key] -= 1; return true; }
    return false;
  }
  presasTenebris(p) { let m = 0; for (const q of this.players.values()) if (q.alive && q.st && this.teamOf(q.id) !== this.teamOf(p.id) && q.hp <= q.st.vidaMax * 0.25) m++; return m; }
  esMaldito(q) { return !!(q.fx && Object.values(q.fx).some(f => f && f.maldito)); }
  recalcLento(t) {
    const L = t.fx.lentos;
    let total = 0, dur = 0;
    if (L) for (const f of Object.values(L)) { total += f.pct; dur = Math.max(dur, f.t); }
    if (total > 0) t.fx.slow = { t: dur, mult: Math.max(LENTO_MINIMO, 1 - total) };
    else { delete t.fx.slow; delete t.fx.lentos; }
  }

  kill(p, src) {
    { const k = src ? (src.esUnidad ? this.players.get(src.owner) : src) : null; if (k && k.alive && k !== p && this.esHamsa(k) && !p.esUnidad && !(this._oUltimoGolpe && this._oUltimoGolpe.basico) && this.teamOf(k.id) !== this.teamOf(p.id) && !(this.esIkik(p) && !p._muerteIkik && this.combatTime >= (p.ratasIkikCd || 0)) && !(this.esParts && this.esParts(p) && !p._muerteParts && this.combatTime >= (p.partsCd || 0))) { this.heal(k, PASIVAS.botinHamsa.cura, k); this.emit({ k: 'botinHamsa', id: k.id, x: k.x | 0, y: k.y | 0 }); } }   // Hamsa: Botín
    if (!p._muerteIkik && this.esIkik(p) && this.ratasIkik(p, src)) return;
    if (!p._muerteParts && this.esParts && this.esParts(p) && this.divideParts(p, src)) return;   // Parts: Rearmado — en vez de morir se desarma
    if (p.fx && p.fx.engulleParts && this.escupeParts) this.escupeParts(p, false);   // Parts muere con alguien adentro: lo suelta   // Ikik: Mil ratas — en vez de morir se divide en ratas
    this.quitarSobre(p);
    this.quitarNephilim(p); if (p.fx) delete p.fx.nephilim;
    this.dejaManaArgus(p);   // Argus: Restos de maná
    if (this.esHazak(p)) this.estallidoHazak(p);   // Hazak: Último aliento
    if (p.fx && p.fx.venenoJuice) { const ju = this.players.get(p.fx.venenoJuice.de); if (ju) this.pozoJuice(ju, p.x, p.y); }   // Juice: quien muere envenenado por el dardo deja un pozo
    if (p.fx && p.fx.marcaPippin) { const pi = this.players.get(p.fx.marcaPippin.de); if (pi) this.monedaPippin(pi, p.x, p.y); }   // Pippin: muere marcado → suelta 1 moneda
    if (this.esPippin(p)) p.monedasPippin = 0;   // Pippin: al morir pierde todas sus monedas (Seba)
    // Tenebris (Seba 30-10): si muere con la maldición del Alma errante encima, el Alma vuelve a 0 de recarga
    if (p.fx && p.fx.dot && p.fx.dot.alma) {
      const ten = this.players.get(p.fx.dot.src), slot = ten ? HEROES[ten.build.heroe]?.habs.indexOf('almaErrante') : -1;
      if (ten && slot >= 0) { ten.cd[slot + 1] = 0; if (ten.alive) this.heal(ten, HABILIDADES.almaErrante.curaKill, ten); this.emit({ k: 'txt', x: ten.x | 0, y: ten.y | 0, s: 'ALMA LISTA', id: ten.id }); }
    }
    // Aracnida (Seba 28-10): si el mordido muere hasta 1,5 s después de la Mordida, su recarga baja a la mitad
    if (p.mordidaDe && this.combatTime - p.mordidaDe.t <= HABILIDADES.mordida.ventanaKill) {
      const ar = this.players.get(p.mordidaDe.id);
      if (ar && ar.alive) {
        ar.cd[3] = Math.max(0, ar.cd[3] - HABILIDADES.mordida.cd * HABILIDADES.mordida.bajaKill);
        this.emit({ k: 'ring', x: ar.x | 0, y: ar.y | 0, r: 34, c: 'magia' });
        this.emit({ k: 'txt', x: ar.x | 0, y: ar.y | 0, s: 'RECARGA -50%', id: ar.id });
      }
    }
    p.mordidaDe = null;
    // Festín (Seba 28-10): Aracnida recupera 100 si este héroe recibió su daño en los últimos 1,5 s
    if (p.golpesFestin) {
      for (const [id, t] of Object.entries(p.golpesFestin)) {
        const ar = this.players.get(id);
        if (!ar || !ar.alive || this.combatTime - t > HABILIDADES.mordida.ventanaKill) continue;
        this.heal(ar, 50, ar);   // Seba (30-10): 100 → 50
        this.emit({ k: 'heal', x: ar.x | 0, y: ar.y | 0 });
        this.emit({ k: 'txt', x: ar.x | 0, y: ar.y | 0, s: 'FESTIN +50', id: ar.id });
      }
      p.golpesFestin = null;
    }
    // Tenebris (Seba 30-10): si un héroe enemigo muere dentro de su Pozo de la maldad, recupera 50 de vida
    for (const q of this.players.values()) {
      if (!q.alive || !q.fx.pozo || this.teamOf(q.id) === this.teamOf(p.id) || dist(q, p) > HABILIDADES.pozoMaldad.radio + CONFIG.RADIO_JUGADOR) continue;
      this.heal(q, HABILIDADES.pozoMaldad.curaKill, q); this.emit({ k: 'heal', x: q.x | 0, y: q.y | 0 });
      this.emit({ k: 'txt', x: q.x | 0, y: q.y | 0, s: `POZO +${HABILIDADES.pozoMaldad.curaKill}`, id: q.id });
    }
    // Ash (Seba 31-10): si un héroe enemigo muere dentro de su Espíritu del Fenix, sus habilidades 1 y 2 bajan 3 s
    for (const q of this.players.values()) {
      if (!q.alive || !q.fx.espirituFenix || this.teamOf(q.id) === this.teamOf(p.id) || dist(q, p) > HABILIDADES.espirituFenix.radio + CONFIG.RADIO_JUGADOR) continue;
      const b = HABILIDADES.espirituFenix.bajaKill;
      q.cd[1] = Math.max(0, q.cd[1] - b); q.cd[2] = Math.max(0, q.cd[2] - b);
      this.emit({ k: 'txt', x: q.x | 0, y: q.y | 0, s: `FÉNIX −${b} S`, id: q.id });
    }
    if (this.modo === 'pve') { this.caer(p); return; }
    p.hp = 0; p.alive = false; p.hidden = false;
    p.muertes = (p.muertes || 0) + 1;
    if (this.modo === 'equipos') { p.respawn = this.mapa === 'cumbre' || this.mapa === 'santuario' || esAsedio(this.mapa) ? this.cmReaparecer() : CONFIG.REAPARECER_PASO * p.muertes; p.fx = {}; }   // 3, 6, 9... s
    if (p.respawn > 0 && this.esNymora(p)) p.respawn *= 1 - PASIVAS.savianNymora.respawn;   // Nymora: reaparece 10% más rápido (Seba)
    p.input.atk = false; p.disparo = null; p.seen = p.input.s.slice(); p.seenD = p.input.d;   // Bug (Seba 29-10): lo que se apretó antes de morir no sale al reaparecer
    { const i = this.deathOrder.indexOf(p.id); if (i >= 0) this.deathOrder.splice(i, 1); }   // una por jugador: en partidas con reaparición crecía sin parar
    this.deathOrder.push(p.id);
    this.emit({ k: 'death', x: p.x | 0, y: p.y | 0, c: p.colorIdx });
    if (p.racha >= 2) this.emit({ k: 'anuncio', s: `Cortaron la racha de ${p.name}`, chico: true });
    p.racha = 0;
    const killer = src ? (src.esUnidad ? this.players.get(src.owner) : src) : null;
    if (killer && killer !== p && this.teamOf(killer.id) !== this.teamOf(p.id)) {
      killer.killsRound++;
      killer.racha = (killer.racha || 0) + 1;
      this.emit({ k: 'feedKill', s: `${killer.name} derrotó a ${p.name}`, ka: killer.id, kb: p.id });   // Seba (30-10): con ids para el aviso con caras
      // Racha (Seba 28-10): mensaje desde 2 kills seguidas sin morir
      if (killer.racha >= 2) this.emit({ k: 'anuncio', s: `${killer.name} ha matado ${killer.racha} enemigos sin morir`, chico: true });
      if (this.modo === 'equipos') { this.marcador[this.teamOf(killer.id)]++; this.metaDirty = true; }
    }
  }

  // matado = true si lo mató un enemigo (no si expiró)
  killUnit(u, killer, matado) {
    if (!u.alive) return;
    u.alive = false;
    this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0, c: u.kind === 'muro' ? 'hielo' : undefined });
    if (u.enemigo) { this.alMatarEnemigo(u, killer); return; }
    if (u.kind === 'cucko') { this.alMatarCucko(u, killer); return; }
    if (u.mapaU) { if (u.asU) this.asMuere(u, killer); else this.vcMuere(u, killer); return; }
    const own = this.players.get(u.owner);
    if (!own || !matado) return;
    // Cosecha de almas (Nigromante)
    if (HEROES[own.build.heroe]?.pasiva === 'almas' && own.alive && u.kind !== 'muro') {
      this.heal(own, 15, own);
      this.emit({ k: 'heal', x: own.x | 0, y: own.y | 0 });
    }
    // Muro de hielo roto por un enemigo: se reinicia su recarga
    if (u.kind === 'muro' && own.alive) {
      const slot = habilidadesDe(own.build).indexOf('muro');
      if (slot >= 0) own.cd[slot + 1] = 0;
      this.emit({ k: 'txt', x: own.x | 0, y: own.y | 0, s: 'MURO DE VUELTA' });
    }
    // Dragón muerto antes de tiempo: Maidas no paga el costo
  }

  knock(t, fromX, fromY, force) {
    if (t.esUnidad && (t.mapaU || t.kind === 'torreta' || t.kind === 'torretaBrasas' || t.kind === 'muro' || t.kind === 'golem' || t.kind === 'cucko')) return;
    if (t.fx && (t.fx.saltoIkik || t.fx.montaIkik || t.fx.ratasIkik || t.fx.divParts || t.fx.engullidoParts || t.fx.ganchoParts || t.fx.dashReuk || t.fx.saltoReuk)) return;   // Ikik: saltando o hecho ratas no lo empujan
    if (t.fx && (t.fx.vendaval || t.fx.canalEcosAldor || t.fx.canalFestin || t.fx.bolaArgus)) return;   // Lei: no la mueve nada mientras levita; Aldor: tampoco mientras canaliza la ulti
    const dx = t.x - fromX, dy = t.y - fromY, d = Math.hypot(dx, dy) || 1;
    t.kbx = (t.kbx || 0) + dx / d * force;
    t.kby = (t.kby || 0) + dy / d * force;
  }

  // Gaia (Seba 29-10): aturde y, por su pasiva, se cura 15 por cada aturdimiento que provoca
  aturdirGaia(p, e, t) {
    if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) return;
    const antes = e.fx && e.fx.aturdido;
    this.aplicarEfecto(e, 'aturdido', { t });
    if (!e.esUnidad) this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'ATURDIDO' });
    if (e.fx.aturdido && e.fx.aturdido !== antes && p.alive && HEROES[p.build?.heroe]?.pasiva === 'curacionPlano') { this.heal(p, 15, p); this.emit({ k: 'heal', x: p.x | 0, y: p.y | 0 }); }
  }
  // Shai (Seba 30-10): blink a la espalda del enemigo y backstab; si lo mata, invisible y +50% de velocidad
  tpTenebris(p, q) {
    const x0 = p.x, y0 = p.y, atras = Number.isFinite(q.facing) ? q.facing + Math.PI : Math.atan2(q.y - y0, q.x - x0);
    p.x = q.x + Math.cos(atras) * (CONFIG.RADIO_JUGADOR * 2 + 2); p.y = q.y + Math.sin(atras) * (CONFIG.RADIO_JUGADOR * 2 + 2);
    this.clampWall(p); if (this.modo === 'equipos') this.chocarCamara(p); this.chocarRocas(p, CONFIG.RADIO_JUGADOR);
    p.kbx = p.kby = 0; p.facing = Math.atan2(q.y - p.y, q.x - p.x); p.disparo = null;
    this.emit({ k: 'blink', x1: x0 | 0, y1: y0 | 0, x2: p.x | 0, y2: p.y | 0 });
    this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: 22, c: 'gaia' });
  }
  backstabShai(p, q, n) {
    const x0 = p.x, y0 = p.y;
    const atras = Number.isFinite(q.facing) ? q.facing + Math.PI : Math.atan2(q.y - y0, q.x - x0);
    p.x = q.x + Math.cos(atras) * (CONFIG.RADIO_JUGADOR * 2 + 2); p.y = q.y + Math.sin(atras) * (CONFIG.RADIO_JUGADOR * 2 + 2);
    this.clampWall(p); if (this.modo === 'equipos') this.chocarCamara(p); this.chocarRocas(p, CONFIG.RADIO_JUGADOR);
    p.kbx = p.kby = 0; p.facing = Math.atan2(q.y - p.y, q.x - p.x); p.disparo = null;
    this.emit({ k: 'blink', x1: x0 | 0, y1: y0 | 0, x2: p.x | 0, y2: p.y | 0 });
    this.emit({ k: 'backstab', x: q.x | 0, y: q.y | 0, lejos: 1 });
    this.emit({ k: 'txt', x: q.x | 0, y: q.y | 0, s: 'BACKSTAB' });
    const vivo = q.alive;
    this.damage(q, n.dano, p, { tipo: 'mag', desde: p });
    if (vivo && !q.alive) {
      this.aplicarEfecto(p, 'invisible', { t: n.invis });
      this.aplicarEfecto(p, 'impulsoShai', { t: n.invis, vel: n.vel });
      this.emit({ k: 'humo', x: p.x | 0, y: p.y | 0, chico: true });
    }
  }

  // Muros de roca de la Fisura (Tek'Tal): segmentos que bloquean a todos los cuerpos
  extremosRoca(u) { const L = u.largo / 2, ca = Math.cos(u.facing), sa = Math.sin(u.facing); return [u.x - ca * L, u.y - sa * L, u.x + ca * L, u.y + sa * L]; }
  chocarRocas(e, rad) {
    if (e.capaRonin) return;   // Ronin: en la arena no hay rocas
    for (const m of this.units) {
      if (!m.alive || m.kind !== 'muroRoca') continue;
      const [x1, y1, x2, y2] = this.extremosRoca(m), dx = x2 - x1, dy = y2 - y1;
      const t = Math.max(0, Math.min(1, ((e.x - x1) * dx + (e.y - y1) * dy) / (dx * dx + dy * dy || 1)));
      const px = x1 + dx * t, py = y1 + dy * t, r = rad + UNIDADES.muroRoca.grosor / 2;
      const ex = e.x - px, ey = e.y - py, d = Math.hypot(ex, ey);
      if (d < r) {
        // fuera hacia el lado más cercano (si está justo encima, hacia el lado del que venía)
        let nx, ny;
        if (d > 0.01) { nx = ex / d; ny = ey / d; } else { nx = -Math.sin(m.facing); ny = Math.cos(m.facing); }
        e.x = px + nx * r; e.y = py + ny * r;
      }
    }
  }
  // ¿El segmento (a→b) cruza algún muro de roca? Devuelve el punto de choque o null
  cruzaRoca(ax, ay, bx, by) {
    for (const m of this.units) {
      if (!m.alive || m.kind !== 'muroRoca') continue;
      const [x1, y1, x2, y2] = this.extremosRoca(m);
      const d = (bx - ax) * (y2 - y1) - (by - ay) * (x2 - x1);
      if (Math.abs(d) < 1e-6) continue;
      const t = ((x1 - ax) * (y2 - y1) - (y1 - ay) * (x2 - x1)) / d, u = ((x1 - ax) * (by - ay) - (y1 - ay) * (bx - ax)) / d;
      if (t >= 0 && t <= 1 && u >= -0.05 && u <= 1.05) return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t };
    }
    return null;
  }

  // Nymora (Seba 01-12): su muro frena TODO — cuerpos (también los que vuelan), proyectiles, zonas que viajan, rayos y golpes que lo cruzan
  chocarMuroNymora(e, rad) {   // como chocarRocas, pero solo con los muros de Nymora (para los que vuelan o saltan)
    if (!this.hayMuroNymora()) return;
    const prev = this.units; this.units = prev.filter(m => m.alive && m.frenaUltiNymora); try { this.chocarRocas(e, rad); } finally { this.units = prev; }
  }
  frenaUnidadNymora(u, x0, y0) {   // invocaciones que viajan (almas, nubes, orbes): se deshacen contra el muro de Nymora
    if (!this.hayMuroNymora()) return false;
    const c = this.cruzaMuroNymora(x0, y0, u.x, u.y); if (!c) return false;
    u.x = c.x; u.y = c.y; u.alive = false; this.emit({ k: 'frenaMuroNymora', x: c.x | 0, y: c.y | 0 }); return true;
  }
  saltosMuroNymora() {   // Seba (01-12): saltos, blinks, teletransportes y cambios de lugar no cruzan el muro de Nymora (se quedan de su lado)
    const hay = this.hayMuroNymora();
    for (const p of this.players.values()) {
      if (hay) this.saltoMuroNymoraDe(p);
      p._nyx = p.x; p._nyy = p.y; p._vivoNy = p.alive;
    }
  }
  saltoMuroNymoraDe(p) {   // devuelve a su lado a quien cruzó el muro de Nymora desde el último cuadro
    if (!p || p.esUnidad || !p.alive || !p._vivoNy || !Number.isFinite(p._nyx)) return;
    const c = this.cruzaMuroNymora(p._nyx, p._nyy, p.x, p.y); if (!c) return;
    const dx = p._nyx - c.x, dy = p._nyy - c.y, d = Math.hypot(dx, dy) || 1, sep = Math.min(d, CONFIG.RADIO_JUGADOR + UNIDADES.muroRoca.grosor / 2 + 1);
    p.x = c.x + dx / d * sep; p.y = c.y + dy / d * sep; p.kbx = p.kby = 0; this.emit({ k: 'frenaMuroNymora', x: c.x | 0, y: c.y | 0 });
  }
  pantallaNymora(hay) {   // Seba (01-12 r5): el muro es una pantalla alta — zonas e invocaciones creadas al otro lado de quien las lanzó se anulan (sin efecto final)
    const lado = (o, x, y) => { const q = this.players.get(o); return q && Number.isFinite(q.x) && this.cruzaMuroNymora(q.x, q.y, x, y); };
    for (const z of this.zones) {
      if (z._nyVisto) continue; z._nyVisto = true;
      if (!hay || z.done || z.sigue || z.kind === 'muroNymora' || !Number.isFinite(z.x)) continue;
      const desdeX = Number.isFinite(z.ox) ? z.ox : null, desdeY = Number.isFinite(z.oy) ? z.oy + (z.kind === 'frascoJuice' ? 10 : 0) : null;
      const cruza = desdeX !== null ? this.cruzaMuroNymora(desdeX, desdeY, z.x, z.y) : lado(z.owner, z.x, z.y);
      if (cruza) { z.done = true; this.emit({ k: 'frenaMuroNymora', x: cruza.x | 0, y: cruza.y | 0 }); }
    }
    for (const u of this.units) {
      if (u._nyVisto) continue; u._nyVisto = true;
      if (!hay || !u.alive || u.kind === 'muroRoca' || u.kind === 'muro' || !u.owner || !Number.isFinite(u.x)) continue;
      const c = lado(u.owner, u.x, u.y);
      if (c) { u.alive = false; this.emit({ k: 'frenaMuroNymora', x: c.x | 0, y: c.y | 0 }); }
    }
  }
  hayMuroNymora() { return this.units.some(m => m.alive && m.frenaUltiNymora); }
  cruzaMuroNymora(ax, ay, bx, by) {   // ¿el segmento a→b cruza un muro de Nymora? (con su grosor) → punto de choque o null
    let mejor = null, mt = 2;
    for (const m of this.units) {
      if (!m.alive || !m.frenaUltiNymora) continue;
      const [x1, y1, x2, y2] = this.extremosRoca(m), nx = -(y2 - y1), ny = x2 - x1, nl = Math.hypot(nx, ny) || 1, g = UNIDADES.muroRoca.grosor / 2;
      for (const off of [-g, 0, g]) {
        const ox = nx / nl * off, oy = ny / nl * off, X1 = x1 + ox, Y1 = y1 + oy, X2 = x2 + ox, Y2 = y2 + oy;
        const d = (bx - ax) * (Y2 - Y1) - (by - ay) * (X2 - X1); if (Math.abs(d) < 1e-6) continue;
        const t = ((X1 - ax) * (Y2 - Y1) - (Y1 - ay) * (X2 - X1)) / d, u = ((X1 - ax) * (by - ay) - (Y1 - ay) * (bx - ax)) / d;
        if (t >= 0 && t <= 1 && u >= -0.04 && u <= 1.04 && t < mt) { mt = t; mejor = { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, t }; }
      }
    }
    return mejor;
  }
  largoHastaMuroNymora(x, y, a, L) {   // rayos: hasta dónde llegan antes del muro
    const c = this.cruzaMuroNymora(x, y, x + Math.cos(a) * L, y + Math.sin(a) * L); return c ? Math.max(0, L * c.t - 4) : L;
  }

  // ================================================================ ataques básicos (daño físico)
  // Ritmo de recarga de las cargas (Fuga y Bendición lo aceleran)
  // Seba (05-11, V4.3): los básicos cuerpo a cuerpo golpean a 1 solo objetivo — el enemigo en el arco más cerca de donde apuntas (si empatan, el más cercano)
  objetivoMelee(p, a, rango, half) {
    let mejor = null, ms = Infinity;
    for (const q of this.enemigos(p.id)) {
      const pt = puntoDe(q, p), d = dist(pt, p);
      if (d > rango + CONFIG.RADIO_JUGADOR) continue;
      const da = d > CONFIG.RADIO_JUGADOR ? angDiff(Math.atan2(pt.y - p.y, pt.x - p.x), a) : 0;
      if (da > half + 0.25) continue;
      if (q.kind !== 'muroRoca' && this.cruzaRoca(p.x, p.y, pt.x, pt.y)) continue;   // Seba (09-11): el muro de Aldor frena los golpes cuerpo a cuerpo
      const sc = da * 60 + d * 0.5 + (q.kind === 'muro' ? 1000 : 0);   // los muros solo si no hay otra cosa
      if (sc < ms) { ms = sc; mejor = q; }
    }
    return mejor ? [mejor] : [];
  }
  // Ash: destello de fénix (más alcance, +50 de daño y quema)
  golpeFenix(p, a) {
    const H = HABILIDADES.punosFenix, f = p.fx.punosFenix, half = H.arco * Math.PI / 360;
    this.emit({ k: 'slash', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2), r: H.rango, w: +(half * 2).toFixed(2), c: p.colorIdx, h: 'ashFenix' });
    for (const q of this.objetivoMelee(p, a, H.rango, half)) {
      this.damage(q, p.st.dano * (p.fx.espirituFenix ? 1 : 1) + f.n.extra, p, { tipo: 'fis', basico: true });
      if (q.alive && q.kind !== 'muro') this.aplicarEfecto(q, 'burn', { t: f.n.dur, dps: f.n.quema, src: p.id, k: 'punosFenix' });
    }
    if (--f.n2 <= 0) delete p.fx.punosFenix;
  }
  // Ash: Patada del fénix — salta según lo cargado; el primer enemigo que alcanza recibe 100 y se quema
  soltarPatada(p) {
    const c = p.fx.canalPatada; if (!c) return;
    const H = HABILIDADES.patadaFenix, carga = Math.min(1, (H.carga + 0.1 - c.t) / H.crece);
    delete p.fx.canalPatada; if (c.zona) { c.zona.cancelado = true; c.zona.t = 0; }
    let a = c.a;
    if (this._apunte) a = this._apunte.a; else if (p.moveX || p.moveY) a = Math.atan2(p.moveY, p.moveX);
    const d = H.min + (H.max - H.min) * carga;
    p.facing = a;
    this.aplicarEfecto(p, 'saltoPatada', { t: H.salto, vx: Math.cos(a) * d / H.salto, vy: Math.sin(a) * d / H.salto, n: c.n, x0: p.x, y0: p.y });
  }
  // Vatrius: gotas de sangre en el objetivo (vigentes)
  gotasDe(q) { const g = q.gotas; return g && this.combatTime - g.t <= 2 ? g.n : 0; }
  gotear(at, target, o) {
    if (!at || at.esUnidad || o.gota || at === target || !target.alive || target.kind === 'muro') return;
    if (o.basico && !o.gotaSed) return;   // Seba (05-11, V4.4): solo habilidades; de los básicos, solo el 3.º de la Sed de sangre
    if (HEROES[at.build?.heroe]?.pasiva !== 'gotasSangre') return;
    if (target.esUnidad && UNIDADES[target.kind]?.invulnerable) return;
    const n = this.gotasDe(target);
    target.gotas = { n: Math.min(4, n + 1), t: this.combatTime, src: at.id, prox: n ? target.gotas.prox : this.combatTime + 1 };   // cada golpe renueva todas
  }
  // Vatrius: estocada en línea hasta (x, y); daña una vez a cada enemigo que atraviesa
  frenaSuelo() {}   // la Mina la cambia: las embestidas por el suelo se frenan en el borde del barranco
  lanzarEstocada(p, x, y, dano, lentoN) {
    const H = HABILIDADES.estocada; { const f = { x, y }; this.frenaSuelo(p, f); x = f.x; y = f.y; }
    p.facing = Math.atan2(y - p.y, x - p.x);
    this.aplicarEfecto(p, 'estocadaV', { t: H.vuela + 0.1, x0: p.x, y0: p.y, x1: x, y1: y, el: 0, golpes: new Set(), dano, lento: lentoN });
    this.emit({ k: 'estocada', x: p.x | 0, y: p.y | 0, x2: x | 0, y2: y | 0, v: lentoN ? 1 : 0 });
  }
  // Vatrius: héroes enemigos visibles al alcance de la Danza (si está encerrado en una arena, solo los de adentro)
  objetivosDanza(p, desde = null) {
    const H = HABILIDADES.danzaCarmesi;
    if (desde) return this.jugadoresEnemigos(p.id).filter(q => q.alive && !q.esUnidad && !((q.hidden || (q.fx && q.fx.invisible)) && !(q.fx && q.fx.expuesto)) && dist(q, desde) <= H.alcance + CONFIG.RADIO_JUGADOR * 2);   // desde el último golpeado
    const arena = this.units.find(u => u.alive && u.kind === 'arenaEstepa' && u.dentro && u.dentro.has(p.id) && dist(p, u) < u.r);
    return this.jugadoresEnemigos(p.id).filter(q => q.alive && !q.esUnidad && !((q.hidden || (q.fx && q.fx.invisible)) && !(q.fx && q.fx.expuesto)) && dist(q, p) <= H.alcance + CONFIG.RADIO_JUGADOR && (!arena || dist(q, arena) < arena.r));
  }
  // Aldor: Temple de enano — cada 100 de daño recibido llena el medidor; lleno da 3 s de buff y 5 s de recarga (C: desde que se activa)
  // Aldor (Seba 12-11, V6.5): empuje desde (ox, oy) hacia afuera. No aturde ni frena: solo impide moverse mientras vuela y corta las canalizaciones cortables
  empujeAldor(p, e, ox, oy, dist, dur) {
    if (!e.alive || e.kind === 'muro' || (e.esUnidad && (UNIDADES[e.kind]?.invulnerable || ['torreta', 'torretaBrasas', 'golem', 'cucko'].includes(e.kind)))) return;
    if (e.fx && (e.fx.vendaval || e.fx.canalEcosAldor || e.fx.canalFestin || e.fx.decimar || e.fx.danzaCarmesi || e.fx.jetpack || e.fx.renacer)) return;   // imparables
    let dx = e.x - ox, dy = e.y - oy, d = Math.hypot(dx, dy);
    if (d < 0.5) { dx = e.x - p.x; dy = e.y - p.y; d = Math.hypot(dx, dy) || 1; }
    if (!e.fx) e.fx = {};
    const canal = CANCELABLES.find(k => e.fx[k]);
    if (canal) { const z = e.fx[canal].zona; if (z) { z.cancelado = true; z.t = 0; } delete e.fx[canal]; this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'CORTADO' }); }
    e.fx.empujeAldor = { t: dur, vx: dx / d * dist / dur, vy: dy / d * dist / dur, de: p.id };
    e.kbx = e.kby = 0;
    this.emit({ k: 'empujeAldor', x: e.x | 0, y: e.y | 0, a: +Math.atan2(dy, dx).toFixed(2) });
  }
  pasoEmpuje(e, f, dt) {
    const paso = Math.min(dt, Math.max(0, f.t + dt)), x0 = e.x, y0 = e.y, rad = e.esUnidad ? 12 : CONFIG.RADIO_JUGADOR;
    const tx = x0 + f.vx * paso, ty = y0 + f.vy * paso;
    e.x = tx; e.y = ty;
    let choca = !!this.cruzaRoca(x0, y0, tx, ty);
    if (choca) { e.x = x0; e.y = y0; }
    this.clampWall(e); this.chocarMuros(e, e.esUnidad ? e.owner : e.id); this.chocarRocas(e, rad);
    for (const u of this.units) {   // Kazaro: Arena de la estepa — choca contra su borde desde dentro o desde fuera
      if (!u.alive || u.kind !== 'arenaEstepa') continue;
      const d0 = Math.hypot(x0 - u.x, y0 - u.y), d1 = Math.hypot(e.x - u.x, e.y - u.y);
      if ((d0 <= u.r && d1 > u.r - rad) || (d0 > u.r && d1 < u.r + rad)) { choca = true; e.x = x0; e.y = y0; }
    }
    if (!choca && Math.hypot(e.x - tx, e.y - ty) > 0.5) choca = true;
    if (!choca) return;
    delete e.fx.empujeAldor;
    const P = PASIVAS.templeEnano, p = this.players.get(f.de);
    this.emit({ k: 'choqueAldor', x: e.x | 0, y: e.y | 0 });
    if (p) this.damage(e, P.choque, p, { tipo: 'fis', desde: { x: x0, y: y0 } });
    if (e.alive) { this.aplicarEfecto(e, 'aturdido', { t: P.choqueAturde }); if (!e.esUnidad) this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'ATURDIDO', id: e.id }); }
  }
  // Kiro: usar una habilidad lo revela (y vuelve a esperar 0,75 s en el pozo)
  revelarKiro(p) { p.kiroOculto = 0; if (p.fx.invisible && p.fx.invisible.kiro) { delete p.fx.invisible; this.emit({ k: 'humo', x: p.x | 0, y: p.y | 0, chico: true }); } }
  // Kiro: suma una acumulación (cada una dura 3 s); con 3, aturdido 1 s y se limpian
  // Rin: marca de esgrima (cada habilidad puede marcar una vez cada 10 s)
  marcaRinPuede(p, key) { p.rinMarcaCd = p.rinMarcaCd || {}; return HEROES[p.build?.heroe]?.pasiva === 'marcaRin' && this.combatTime >= (p.rinMarcaCd[key] || 0); }
  marcarRin(p, lista, key) {
    if (!lista.length || !this.marcaRinPuede(p, key)) return;
    let n = 0;
    for (const e of lista) if (e.alive && !e.esUnidad && e.fx) { e.fx.marcaRin = { t: PASIVAS.marcaRin.dur, src: p.id }; n++; this.emit({ k: 'marcaRin', x: e.x | 0, y: e.y | 0 }); }
    if (n) p.rinMarcaCd[key] = this.combatTime + PASIVAS.marcaRin.cada;
  }
  // Rin: abre el anillo de espadas espirituales en c (impacto en el radio y espadas que repiten el efecto)
  // Rin: espadas propias sin usar (las del anillo de Espadas espirituales y las sueltas que deja la ulti)
  espadasRin(p) {
    const out = [];
    for (const z of this.zones) {
      if (z.owner !== p.id || z.done) continue;
      if (z.kind === 'trapRin') { for (let i = 0; i < z.nEsp; i++) if (!(z.w & (1 << i))) { const b = z.a + i * TAU / z.nEsp; out.push({ x: z.x + Math.cos(b) * z.r, y: z.y + Math.sin(b) * z.r, z, i }); } }
      else if (z.kind === 'espadaRin' && !(z.w & 1)) out.push({ x: z.x, y: z.y, z, i: 0 });
    }
    return out;
  }
  abrirTrapRin(p, c, n) {
    const h = HABILIDADES.trapRin; c = { x: c.x, y: c.y }; this.clampWall(c);
    const efecto = (e) => { this.damage(e, n.dano, p, { tipo: 'mag', desde: c }); if (e.alive) this.aplicarEfecto(e, 'slow', { t: h.lentoDur, mult: 1 - h.lento, k: 'trapRin' }); };
    const dentro = [];
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
      if (dist(e, c) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
      efecto(e); dentro.push(e);
    }
    this.marcarRin(p, dentro, 'trapRin');
    const toc = {};
    this.zones.push({ id: this.nextId++, kind: 'trapRin', x: c.x, y: c.y, r: h.radio, t: h.dur, total: h.dur, owner: p.id, a: Math.random() * TAU, w: 0, nEsp: h.espadas,
      tick: (z) => {
        for (const e of this.enemigos(p.id, false)) {
          if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          const rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR;
          for (let i = 0; i < z.nEsp; i++) {
            if (z.w & (1 << i)) continue;
            const k = e.id + ':' + i; if (toc[k]) continue;
            const b = z.a + i * TAU / z.nEsp, bx = z.x + Math.cos(b) * z.r, by = z.y + Math.sin(b) * z.r;
            if (Math.hypot(e.x - bx, e.y - by) > h.choque + rr) continue;
            toc[k] = true; efecto(e); this.emit({ k: 'espadaRinToca', x: bx | 0, y: by | 0 });
            if (!e.esUnidad) this.marcarRin(p, [e], 'trapRin');
          }
        }
      } });
    this.emit({ k: 'trapRin', x: c.x | 0, y: c.y | 0, r: h.radio });
  }
  // Rin: la estocada (línea frente a ella); devuelve si gastó una marca
  estocadaRinGolpe(p, a, largo, n, objetivo = 0) {
    const H = HABILIDADES.estocadaRin, ca = Math.cos(a), sa = Math.sin(a), golpeados = []; let gasto = false;
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
      const rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR, dx = e.x - p.x, dy = e.y - p.y, u = dx * ca + dy * sa, w = Math.abs(-dx * sa + dy * ca);
      if (u < -rr || u > largo + rr || w > H.ancho / 2 + rr) continue;
      let dano = n.dano;
      // Seba (17-11): racha — cada estocada adicional al mismo enemigo dentro de 5 s suma +20 (acumulable)
      const ra = e.rachaRin && e.rachaRin.src === p.id && this.combatTime - e.rachaRin.t <= H.rachaVentana ? e.rachaRin.n + 1 : 0;
      e.rachaRin = { src: p.id, n: ra, t: this.combatTime }; dano += H.racha * ra;
      if (ra > 0) this.emit({ k: 'rachaRin', x: e.x | 0, y: e.y | 0, n: ra });
      if (e.fx && e.fx.marcaRin && e.fx.marcaRin.src === p.id) { dano += PASIVAS.marcaRin.extra; delete e.fx.marcaRin; gasto = true; this.emit({ k: 'marcaRinGasta', x: e.x | 0, y: e.y | 0 }); }
      this.damage(e, dano, p, { tipo: 'fis', desde: p });
      golpeados.push(e);
    }
    this.emit({ k: 'estocadaRin', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2), r: largo });
    this.marcarRin(p, golpeados.filter(e => !e.esUnidad && e.id !== objetivo), 'estocadaRin');   // marca a todos los que alcanza, menos al objetivo del salto (su marca ya se gastó)
    return gasto;
  }
  // Smok: Ecos de humo — un clon daña a un héroe o lo destruyen: −0,5 s a sus recargas
  ecosSmok(ownerId, clon) {
    const p = this.players.get(ownerId);
    if (!p || HEROES[p.build?.heroe]?.pasiva !== 'ecosSmok') return;
    const habs = HEROES[p.build.heroe].habs;
    for (let i = 1; i < p.cd.length; i++) if (p.cd[i] > 0 && !HABILIDADES[habs[i - 1]]?.ulti) p.cd[i] = Math.max(0, p.cd[i] - PASIVAS.ecosSmok.reduce);   // Seba (16-11): no la ulti
    this.emit({ k: 'ecoSmok', x: clon.x | 0, y: clon.y | 0, id: p.id });
  }
  // Ann: ¿hay un solo héroe enemigo cerca? (pasiva 1 contra 1)
  enDuelo(p) {
    let n = 0; for (const q of this.jugadoresEnemigos(p.id)) if (q.alive && dist(q, p) <= PASIVAS.duelo.radio) n++;
    return n === 1;
  }
  // Xerxius: savia compartida — si el aliado más cercano (dentro del radio) se cura, Xerxius recupera el 5%
  saviaXerxius(t, curado) {
    if (t.esUnidad || curado <= 0) return;
    for (const x of this.players.values()) {
      if (x === t || !x.alive || HEROES[x.build?.heroe]?.pasiva !== 'saviaXerxius' || this.teamOf(x.id) !== this.teamOf(t.id)) continue;
      let cerca = null, bd = PASIVAS.saviaXerxius.radio + CONFIG.RADIO_JUGADOR;
      for (const q of this.players.values()) if (q !== x && q.alive && this.teamOf(q.id) === this.teamOf(x.id)) { const d = dist(q, x); if (d <= bd) { bd = d; cerca = q; } }
      if (cerca !== t) continue;
      this._savia = true; this.heal(x, curado * PASIVAS.saviaXerxius.parte, x); this._savia = false;
      this.emit({ k: 'saviaXerxius', x: x.x | 0, y: x.y | 0, x2: t.x | 0, y2: t.y | 0 });
    }
  }
  // ---- Om (Seba 26-11) — todo con nombre propio («Om») para no mezclarse con otros héroes
  esOm(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'om'); }
  // Pasiva: ¿el equipo de p pelea en desventaja con un Om vivo? (aliados muertos y más enemigos vivos que aliados)
  desventajaOm(p) {
    if (!p || p.esUnidad) return false;
    const eq = this.teamOf(p.id); let om = false, muertos = 0, vivos = 0, enemigos = 0;
    for (const q of this.players.values()) {
      if (this.teamOf(q.id) === eq) { if (q.alive) { vivos++; if (this.esOm(q)) om = true; } else muertos++; }
      else if (q.alive) enemigos++;
    }
    return om && muertos > 0 && enemigos > vivos;
  }
  // bola de fuego de Om que sale desde un punto (tótem o muralla)
  fuegoOm(p, x, y, a, o) {
    this.spawnProj(p, a, o);
    const pr = this.projectiles[this.projectiles.length - 1]; pr.x = x + Math.cos(a) * 8; pr.y = y + Math.sin(a) * 8;
  }
  // Sacrificio: cada 1 s pierde 15% de la vida actual y cura esa cantidad a cada aliado cercano
  sacrificioOmTick(p, dt) {
    const f = p.fx.sacrificioOm, H = HABILIDADES.sacrificioOm; f.acc = (f.acc || 0) + dt;
    if (f.acc < H.cada) return;
    f.acc -= H.cada;
    const cant = Math.floor(p.hp * H.pct); if (cant <= 0) return;
    p.hp -= cant;
    this.emit({ k: 'sacrificioOm', id: p.id, x: p.x | 0, y: p.y | 0, n: cant });
    for (const q of this.players.values()) {
      if (q === p || !q.alive || this.teamOf(q.id) !== this.teamOf(p.id) || dist(q, p) > H.radio + CONFIG.RADIO_JUGADOR) continue;
      this.heal(q, cant, p);
      this.emit({ k: 'curaOm', x: q.x | 0, y: q.y | 0, x2: p.x | 0, y2: p.y | 0, n: cant });
    }
  }
  // Tótem de fuego: gira y dispara por sus 4 caras
  totemOm(p, h) {
    const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a, t0 = this._apunte ? null : this.target(p, h.alcance);
    const d = this._apunte ? this.distApunte(h.alcance) : t0 ? Math.min(h.alcance, dist(t0, p)) : 60;
    const c = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; this.clampWall(c);
    const own = p.id;
    this.zones.push({ id: this.nextId++, kind: 'totemOm', x: c.x, y: c.y, r: 14, t: h.dur, total: h.dur, owner: own, a: 0, acc: 0,
      tick: (z, dt) => {
        dt = dt || 1 / 30; z.a = (z.a + h.giro * dt) % TAU; z.acc += dt;
        const q = this.players.get(own);
        if (z.acc >= h.cada && q) { z.acc -= h.cada; for (let i = 0; i < 4; i++) { const b = z.a + i * Math.PI / 2; this.fuegoOm(q, z.x + Math.cos(b) * 22, z.y + Math.sin(b) * 14, b, { vel: h.vel, alcance: h.alcanceFuego, radio: h.radioFuego, dmg: h.dano, tipo: 'mag', spr: 'fuegoTotemOm' }); } }   // salen de la boca de cada cara
      } });
    // Seba (26-11 r4): el tótem cuenta como terreno/muro — 2 rocas cruzadas invisibles (tipo 4999, el dibujo es el de la zona) que frenan cuerpos, empujones (Aldor, etc.) y proyectiles como un muro de roca
    const baseT = { owner: own, esUnidad: true, alive: true, sinCuerpo: true, bloqueaProy: true, kind: 'muroRoca', hp: 1, maxHp: 0, cd: 0, t: 0, dur: h.dur, fx: {}, tipo: 4999, totemOm: true };
    this.units.push({ ...baseT, id: this.nextId++, x: c.x, y: c.y, facing: 0, largo: 30 }, { ...baseT, id: this.nextId++, x: c.x, y: c.y, facing: Math.PI / 2, largo: 14 });
    for (const q of this.players.values()) if (q.alive) this.chocarRocas(q, CONFIG.RADIO_JUGADOR);
    this.emit({ k: 'totemOm', x: c.x | 0, y: c.y | 0 });
  }
  // Muralla del templo: fractura hacia adelante; a los 1,5 s, murallas en U y 12 disparos de fuego desde el fondo
  murallaOm(p, h) {
    const a = this._apunte ? this._apunte.a : this.aim(p, h.largo).a, own = p.id, ox = p.x, oy = p.y;
    p.facing = a;
    this.emit({ k: 'martillazoOm', id: own, x: ox | 0, y: oy | 0, a: +a.toFixed(2) });
    const aturdidos = new Set();
    this.zones.push({ id: this.nextId++, kind: 'grietaOm', x: ox, y: oy, ox, oy, r: h.ancho / 2, t: h.espera, total: h.espera, a, owner: own,
      tick: (z) => {   // Seba (26-11 tarde): la fisura de tierra avanza y aturde 1,5 s a quien alcanza
        const d = Math.min(h.inicio + h.largo, h.fisuraVel * (z.total - z.t)), ca = Math.cos(a), sa = Math.sin(a);
        z.x = ox + ca * d; z.y = oy + sa * d;
        for (const e of this.enemigos(own, false)) {
          if (aturdidos.has(e) || !e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          const ex = e.x - ox, ey = e.y - oy, along = ex * ca + ey * sa, lat = Math.abs(-ex * sa + ey * ca);
          if (along < 0 || along > d + 8 || lat > 22 + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          aturdidos.add(e); this.aplicarEfecto(e, 'aturdido', { t: h.aturde }); this.emit({ k: 'fisuraOmGolpe', x: e.x | 0, y: e.y | 0 });
        }
      },
      fin: () => {
        const q = this.players.get(own) || p, ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca, W = h.ancho / 2;
        const base = { owner: own, esUnidad: true, alive: true, sinCuerpo: true, bloqueaProy: true, kind: 'muroRoca', hp: 1, maxHp: 0, cd: 0, t: 0, dur: h.dur, fx: {} };
        const mid = h.inicio + h.largo / 2, fondo = h.inicio + h.largo;
        for (const s of [-1, 1]) this.units.push({ ...base, id: this.nextId++, x: ox + ca * mid + nx * W * s, y: oy + sa * mid + ny * W * s, facing: a, largo: h.largo, tipo: 5000 + h.largo });   // tipo ≥ 5000 = muralla de Om (dibujo propio)
        const fx = ox + ca * fondo, fy = oy + sa * fondo;
        this.units.push({ ...base, id: this.nextId++, x: fx, y: fy, facing: a + Math.PI / 2, largo: h.ancho + 18, tipo: 5000 + h.ancho + 18 });
        for (const e of this.players.values()) if (e.alive) this.chocarRocas(e, CONFIG.RADIO_JUGADOR);
        this.emit({ k: 'murallaOm', x: fx | 0, y: fy | 0, a: +a.toFixed(2) });
        let n = 0, prox = 0.15;   // Seba (26-11 tarde): las bolas salen en diferido (intervalos al azar)
        this.zones.push({ id: this.nextId++, kind: 'fuegoMurallaOm', x: fx, y: fy, r: 1, t: h.dur, total: h.dur, owner: own, acc: 0,
          tick: (z, dt) => {
            z.acc += dt || 1 / 30;
            if (n < h.disparos && z.acc >= prox) {
              z.acc = 0; n++; prox = h.cadaMin + Math.random() * (h.cadaMax - h.cadaMin);
              const off = (Math.random() * 2 - 1) * (W - 14), sx = fx + nx * off - ca * 12, sy = fy + ny * off - sa * 12;
              this.emit({ k: 'bocaMurallaOm', x: (sx + ca * 6) | 0, y: (sy + sa * 6) | 0 });
              this.fuegoOm(q, sx, sy, a + Math.PI, { vel: h.vel, alcance: h.largo + 20, radio: h.radioFuego, dmg: h.dano, tipo: 'mag', spr: 'fuegoMurallaOm', deUlti: true });
            }
            if (n >= h.disparos) z.t = 0;
          } });
      } });
  }
  // ---- Juice (Seba 29-11) — todo con nombre propio («Juice») para no mezclarse con otros héroes
  esJuice(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'juice'); }
  exponeJuice(e, ju, dt) {   // pasiva: tiempo bajo sus habilidades → toxina
    if (!e || e.esUnidad || !e.alive || !ju) return;
    const P = PASIVAS.toxinaJuice; e.expJuice = e.expJuice || {};
    const v = (e.expJuice[ju.id] || 0) + dt; e.expJuice[ju.id] = v; e.expJuiceT = this.combatTime;
    if (v >= P.expone) { e.expJuice[ju.id] = 0; this.aplicarEfecto(e, 'toxinaJuice', { t: P.dur, de: ju.id, prox: 0 }); this.emit({ k: 'toxinaJuice', x: e.x | 0, y: e.y | 0 }); }
  }
  venenosJuice(p, dt) {   // cada jugador: daño del veneno del dardo, contagio a sus aliados y toxina
    if (!p.alive) return;
    if (p.expJuice && this.combatTime - (p.expJuiceT || 0) > 0.2) for (const k in p.expJuice) p.expJuice[k] = Math.max(0, p.expJuice[k] - dt * 0.5);   // fuera de sus efectos, la exposición baja
    const v = p.fx.venenoJuice;
    if (v) {
      const ju = this.players.get(v.de), H = HABILIDADES.dardoJuice;
      // Seba (29-11 r5): el veneno ya no hace daño propio; el daño lo hace la nube que le sale al envenenado
      for (const q of this.players.values()) {   // contagio: aliados de este héroe a 160 o menos por más de 1 s
        if (q === p || !q.alive || q.fx.venenoJuice || this.teamOf(q.id) !== this.teamOf(p.id)) continue;
        q.contagioJuice = q.contagioJuice || {};
        if (dist(q, p) <= H.contagio) { q.contagioJuice[p.id] = (q.contagioJuice[p.id] || 0) + dt; if (q.contagioJuice[p.id] >= H.espera) { q.contagioJuice = {}; this.envenenaJuice(q, v.de); this.emit({ k: 'contagioJuice', x: q.x | 0, y: q.y | 0, x2: p.x | 0, y2: p.y | 0 }); } }
        else delete q.contagioJuice[p.id];
      }
    }
    const t = p.fx.toxinaJuice;
    if (t) { const P = PASIVAS.toxinaJuice, ju = this.players.get(t.de); t.prox = (t.prox || 0) - dt; while (t.prox <= 0) { t.prox += P.cada; if (ju) this.damage(p, P.tick, ju, { tipo: 'mag', tick: true, silencioso: true }); } }
  }
  nubeJuice(p, h) {
    this.aplicarEfecto(p, 'nubeJuice', { t: h.dur });
    this.zonaNubeJuice(p.id, p.id, h.dur);
    this.emit({ k: 'nubeJuice', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  envenenaJuice(e, own) {   // Seba (29-11 r5): ulti — el envenenado queda con la misma nube de la hab 1 encima (lo sigue); contagia a sus aliados
    const H = HABILIDADES.dardoJuice, v = e.fx && e.fx.venenoJuice;
    this.aplicarEfecto(e, 'venenoJuice', { t: H.dur, de: own });
    if (!(v && v.de === own)) this.zonaNubeJuice(own, e.id, H.dur, true);   // si el mismo Juice lo re-envenena, se renueva el veneno y su nube sigue
  }
  zonaNubeJuice(own, sigueId, dur, deVeneno) {   // nube tóxica que sigue a «sigueId» (Juice o el envenenado) y daña a los enemigos de Juice; cada nube con su clave: se suman entre sí
    const h = HABILIDADES.nubeJuice, cuerpo = (id) => this.players.get(id) || (this.as ? Object.values(this.as.cajas).find(c => c.id === id) : null), sigue = cuerpo(sigueId);   // Seba (19-12): también la caja del Asedio
    const z = { id: this.nextId++, kind: 'nubeJuice', x: sigue.x, y: sigue.y, r: h.r0, t: dur, total: dur, owner: own, e: 0, prox: 0,
      tick: (z, dt) => {
        const q = this.players.get(own), f = cuerpo(sigueId);
        if (!q || !f || !f.alive || (deVeneno && !(f.fx.venenoJuice && f.fx.venenoJuice.de === own))) { z.t = 0; return; }
        if (deVeneno) z.t = Math.max(z.t, f.fx.venenoJuice.t || 0);   // dura lo que dura el veneno
        dt = dt || 1 / 30;
        z.mov = (z.mov || 0) + Math.hypot(f.x - z.x, f.y - z.y); if (z.mov >= 22) { z.mov = 0; this.zones.push({ id: this.nextId++, kind: 'estelaNubeJuice', x: z.x, y: z.y, r: z.r * 0.7, t: 0.9, total: 0.9, owner: own }); }   // Seba (01-12): leve estela de gas que queda atrás con retraso (solo visual)
        z.x = f.x; z.y = f.y; z.e += dt; z.r = h.r0 + h.crece * Math.min(h.pasos, Math.floor(z.e / h.cada));   // lo sigue y crece
        z.prox -= dt; const pega = z.prox <= 0; if (pega) z.prox += 0.1;
        for (const e of this.enemigos(own, false)) {
          if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, z) > z.r + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          this.aplicarEfecto(e, 'slow', { t: 0.2, mult: 1 - h.lento, k: 'nubeJuice' + z.id });
          if (pega) this.damage(e, h.dps * 0.1, q, { tipo: 'mag', tick: true, silencioso: true, desde: z });
          this.exponeJuice(e, q, dt);
        }
      } };
    this.zones.push(z); return z;
  }
  frascosJuice(p, h) {
    const own = p.id, objs = [...this.players.values()].filter(e => e.alive && this.teamOf(e.id) !== this.teamOf(own) && !(e.hidden && !(e.fx && e.fx.expuesto)) && !(e.fx && e.fx.invisible) && dist(e, p) <= h.alcance);
    const puntos = objs.length ? objs.map(e => ({ x: e.x, y: e.y })) : [(() => { const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a, d = this._apunte && Number.isFinite(this._apunte.d) ? this.distApunte(h.alcance) : h.alcance * 0.7; return { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; })()];
    for (const c of puntos) {
      this.clampWall(c);
      this.zones.push({ id: this.nextId++, kind: 'frascoJuice', x: c.x, y: c.y, ox: p.x, oy: p.y - 10, r: h.radio, t: h.vuelo, total: h.vuelo, owner: own,
        fin: () => { const q = this.players.get(own) || p; this.pozoJuice(q, c.x, c.y); } });
    }
    this.emit({ k: 'lanzaFrascosJuice', id: own, x: p.x | 0, y: p.y | 0, n: puntos.length });
  }
  pozoJuice(p, x, y) {   // pozo de veneno: daño por segundo y 10% de lentitud que se suma con otros pozos
    const h = HABILIDADES.frascosJuice, own = p.id, c = { x, y }; this.clampWall(c);
    const z = { id: this.nextId++, kind: 'pozoJuice', x: c.x, y: c.y, r: h.radio, t: h.dur, total: h.dur, owner: own, prox: 0,
      tick: (z, dt) => {
        dt = dt || 1 / 30; const q = this.players.get(own) || p; z.prox -= dt; const pega = z.prox <= 0; if (pega) z.prox += 0.1;
        for (const e of this.enemigos(own, false)) {
          if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, z) > z.r + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR * 0.6)) continue;
          this.aplicarEfecto(e, 'slow', { t: 0.2, mult: 1 - h.lento, k: 'pozoJuice' + z.id });   // cada pozo con su clave: se acumulan
          if (pega) this.damage(e, h.dps * 0.1, q, { tipo: 'mag', tick: true, silencioso: true, desde: z });
          this.exponeJuice(e, q, dt);
        }
      } };
    this.zones.push(z);
    this.emit({ k: 'pozoJuice', x: c.x | 0, y: c.y | 0, r: h.radio });
  }
  // ---- Arkion (Seba 03-12) — todo con nombre propio («Arkion») para no mezclarse con otros héroes
  // ---- Hamsa (Seba 05-12): el mago explorador
  esHamsa(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'hamsa'); }
  orbeHamsa(p, a) {   // orbe que atraviesa a los enemigos y desaparece al final; mientras vuela, Hamsa puede aparecer en él
    const H = HABILIDADES.orbeHamsa, own = p.id, tocados = new Set();
    const z = { id: this.nextId++, kind: 'orbeHamsa', x: p.x + Math.cos(a) * 10, y: p.y + Math.sin(a) * 10, r: H.radio, a, t: H.alcance / H.vel, total: H.alcance / H.vel, owner: own };
    z.tick = (z, dt) => {
      const pa = H.vel * (dt || 1 / 30), nx = z.x + Math.cos(a) * pa, ny = z.y + Math.sin(a) * pa;
      if (this.cruzaRoca(z.x, z.y, nx, ny) || (this.hayMuroNymora() && this.cruzaMuroNymora(z.x, z.y, nx, ny))) { z.t = 0; return; }
      const q = { x: nx, y: ny }; this.clampWall(q); if (q.x !== nx || q.y !== ny) { z.x = q.x; z.y = q.y; z.t = 0; return; }
      for (const u of this.units) if (u.alive && u.kind === 'muro' && distA(u, q) <= UNIDADES.muro.grosor / 2 + 8) { z.t = 0; return; }   // Seba (05-12): tampoco atraviesa el muro de Maidas (de ningún equipo)
      z.x = nx; z.y = ny;
      const pj = this.players.get(own) || p;
      for (const e of this.enemigos(own, false)) {
        const key = e.id + (e.esUnidad ? 'u' : ''); if (!e.alive || tocados.has(key) || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
        if (dist(e, z) > H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
        tocados.add(key); this.damage(e, H.dano, pj, { tipo: 'mag', desde: z }); this.emit({ k: 'orbeHamsaGolpe', x: e.x | 0, y: e.y | 0 });
      }
    };
    this.zones.push(z); p.orbeHamsa = z;
    this.emit({ k: 'orbeHamsaSale', id: own, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
  }
  saltoOrbeHamsa(p) {   // aparece donde está el orbe (el orbe se gasta)
    const z = p.orbeHamsa; if (!z) return; p.orbeHamsa = null;
    if (p.fx.aturdido || p.fx.raiz || p.fx.atrapadoZinro) return;
    const x0 = p.x, y0 = p.y; p.x = z.x; p.y = z.y; this.clampWall(p); z.t = 0;
    this.emit({ k: 'saltoHamsa', id: p.id, x1: x0 | 0, y1: y0 | 0, x2: p.x | 0, y2: p.y | 0 });
  }
  rayoHamsa(p, a) {   // rayo que cruza todo el mapa: 40 al primero, +10 a cada siguiente; +5% de velocidad 1 s por enemigo
    const H = HABILIDADES.rayoHamsa, own = p.id, tocados = new Set(), largo = CONFIG.RADIO_ARENA * 2.2;
    let golpes = 0;
    const z = { id: this.nextId++, kind: 'rayoHamsa', x: p.x, y: p.y, r: H.ancho / 2, a, t: largo / H.vel, total: largo / H.vel, owner: own };
    z.tick = (z, dt) => {
      const pa = H.vel * (dt || 1 / 30), nx = z.x + Math.cos(a) * pa, ny = z.y + Math.sin(a) * pa;
      if (this.hayMuroNymora() && this.cruzaMuroNymora(z.x, z.y, nx, ny)) { z.t = 0; return; }
      const pj = this.players.get(own) || p;
      for (const e of this.enemigos(own, false)) {
        const key = e.id + (e.esUnidad ? 'u' : ''); if (!e.alive || tocados.has(key) || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
        const rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR, dx = e.x - z.x, dy = e.y - z.y, along = dx * Math.cos(a) + dy * Math.sin(a), perp = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));
        if (along < -rr || along > pa + rr || perp > H.ancho / 2 + rr) continue;
        tocados.add(key); this.damage(e, H.dano + H.extra * golpes, pj, { tipo: 'mag', desde: z }); golpes++;
        this.emit({ k: 'rayoHamsaGolpe', x: e.x | 0, y: e.y | 0, n: golpes });
        if (pj.alive) { const v = pj.fx.prisaHamsa; this.aplicarEfecto(pj, 'prisaHamsa', { t: H.prisaDur, n: (v ? v.n : 0) + 1 }); }
      }
      const q = { x: nx, y: ny }; this.clampWall(q); z.x = q.x; z.y = q.y; if (q.x !== nx || q.y !== ny) z.t = 0;   // llega al borde del mapa
    };
    this.zones.push(z);
    this.emit({ k: 'rayoHamsaSale', id: own, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
  }
  // ---- Reuk (Seba 04-12): el espadachín errante
  esReuk(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'reuk'); }
  impulsoReuk(p) { if (!p.alive) return; this.aplicarEfecto(p, 'impulsoReuk', { t: PASIVAS.impulsoReuk.dur }); this.emit({ k: 'impulsoReuk', id: p.id, x: p.x | 0, y: p.y | 0 }); }   // pasiva: al terminar una habilidad
  avanceReukTick(p, dt) {   // Avance de acero: avanza sin control y pega 3 veces; el 3.º deja vulnerables
    const v = p.fx.avanceReuk, H = HABILIDADES.avanceReuk, T = H.golpes * H.cada; v.e += dt; p.facing = v.a; p.kbx = p.kby = 0;
    const paso = H.largo / T * dt, q = { x: p.x + Math.cos(v.a) * paso, y: p.y + Math.sin(v.a) * paso }; this.clampWall(q);
    if (!this.cruzaRoca(p.x, p.y, q.x, q.y) && !(this.hayMuroNymora() && this.cruzaMuroNymora(p.x, p.y, q.x, q.y))) { p.x = q.x; p.y = q.y; }
    while (v.n < H.golpes && v.e >= (v.n + 0.5) * H.cada) {   // Seba r2: 1.º giro (todo alrededor), 2.º corte horizontal al frente (arco), 3.º corte vertical (línea al frente)
      const ultimo = v.n === H.golpes - 1, ca = Math.cos(v.a), sa = Math.sin(v.a);
      for (const e of this.enemigos(p.id, false)) {
        if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
        const rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR, d = dist(e, p), dx = e.x - p.x, dy = e.y - p.y;
        if (v.n === 0) { if (d > H.rango + rr) continue; }
        else if (v.n === 1) { if (d > H.rango + rr || (d > rr && Math.abs(angDiff(Math.atan2(dy, dx), v.a)) > (H.arco / 2) * Math.PI / 180)) continue; }
        else { const along = dx * ca + dy * sa, perp = Math.abs(-dx * sa + dy * ca); if (along < -rr || along > H.rango + 15 + rr || perp > 20 + rr) continue; }
        this.damage(e, H.dano, p, { tipo: 'fis', desde: p });
        if (ultimo && e.alive) { this.aplicarEfecto(e, 'vulneraReuk', { t: H.vulneraDur, de: p.id }); this.emit({ k: 'vulneraReuk', x: e.x | 0, y: e.y | 0 }); }
      }
      this.emit({ k: 'avanceReuk', id: p.id, x: p.x | 0, y: p.y | 0, a: +v.a.toFixed(2), n: v.n }); v.n++;
    }
    if (v.e >= T) { delete p.fx.avanceReuk; this.impulsoReuk(p); }
  }
  dashReukTick(p, dt) {   // Desvío: paso rápido
    const v = p.fx.dashReuk; v.e += dt; const k = Math.min(1, v.e / v.T);
    p.x = v.x0 + (v.x1 - v.x0) * k; p.y = v.y0 + (v.y1 - v.y0) * k; p.kbx = p.kby = 0;
    if (k >= 1) { delete p.fx.dashReuk; this.impulsoReuk(p); }
  }
  parryReukBloquea(p, atacante) {   // Seba r2: bloquea 1 básico o proyectil y termina; baja 2 s la recarga, devuelve 1 carga y afila el siguiente básico
    const H = HABILIDADES.parryReuk;
    this.emit({ k: 'parryReuk', id: p.id, x: p.x | 0, y: p.y | 0, a: +Math.atan2(atacante.y - p.y, atacante.x - p.x).toFixed(2) });
    delete p.fx.parryReuk;
    p.cargas = Math.min(cargasMax(p), p.cargas + 1);
    const sl = HEROES[p.build.heroe]?.habs.indexOf('parryReuk'); if (sl >= 0) p.cd[sl + 1] = Math.max(0, p.cd[sl + 1] - H.reduce);
    this.aplicarEfecto(p, 'filoReuk', { t: 5 });
    this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'DESVÍO', id: p.id });
  }
  canalCorteReukTick(p, dt) {   // Juicio errante: media vuelta (carga) y cruza
    const v = p.fx.canalCorteReuk; p.facing = v.a; v.resta -= dt; if (v.resta > 0) return;
    delete p.fx.canalCorteReuk; this.corteReuk(p, v.a, v.n);
  }
  corteReuk(p, a, n) {   // cruza de un corte: 80 / 95 (+15 por corte encadenado); si alcanza a alguien, puede seguir
    const H = HABILIDADES.corteReuk, x0 = p.x, y0 = p.y, fin = { x: x0 + Math.cos(a) * H.largo, y: y0 + Math.sin(a) * H.largo }; this.clampWall(fin); this.frenaSuelo(p, fin);
    if (this.hayMuroNymora()) { const c = this.cortaMuroNymora ? this.cortaMuroNymora(x0, y0, fin.x, fin.y) : null; if (c) { fin.x = c.x; fin.y = c.y; } }
    const dx = fin.x - x0, dy = fin.y - y0, L2 = dx * dx + dy * dy || 1;
    let alguno = false;
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
      const t = Math.max(0, Math.min(1, ((e.x - x0) * dx + (e.y - y0) * dy) / L2));
      if (Math.hypot(e.x - (x0 + dx * t), e.y - (y0 + dy * t)) > H.ancho / 2 + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
      this.damage(e, H.dano + H.extra * n, p, { tipo: 'fis', ulti: true, desde: { x: x0, y: y0 } }); alguno = true;
    }
    p.x = fin.x; p.y = fin.y; p.kbx = p.kby = 0; p.facing = a;
    if (this.modo === 'equipos' && this.chocarCamara) this.chocarCamara(p);
    this.emit({ k: 'corteReuk', id: p.id, x1: x0 | 0, y1: y0 | 0, x2: p.x | 0, y2: p.y | 0, a: +a.toFixed(2), n });
    if (alguno && n === 0) { this.aplicarEfecto(p, 'conoReuk', { t: H.ventana + 1, resta: H.ventana, n: 1, a0: a + Math.PI, a: a + Math.PI }); this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'OTRO CORTE', id: p.id }); }   // Seba r5: se queda quieto con el cono
    else if (alguno && n === 1) { this.aplicarEfecto(p, 'saltoReuk', { t: 99, e: 0, fase: 'sube', a0: a + Math.PI }); this.emit({ k: 'saltoReuk', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) }); this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'ÚLTIMO', id: p.id }); }   // salta; arriba apunta con el cono
    else this.impulsoReuk(p);
  }
  sentenciaReuk(p, h) {   // Seba (05-12) r2: Sentencia como la Maldición de Karilthal — círculo que lo acompaña y se abre hasta su radio en 1,5 s; 10 de daño por segundo y 20% de lentitud adentro; silencia solo a quien está dentro cuando termina de abrirse
    const own = p.id;
    this.aplicarEfecto(p, 'sentenciaReuk', { t: h.dur });
    this.zones.push({ id: this.nextId++, kind: 'sentenciaReuk', x: p.x, y: p.y, r: 8, t: h.dur, total: h.dur, owner: own, w: h.radio, abierta: false, prox: 0,
      tick: (z, dt) => {
        const q = this.players.get(own); if (!q || !q.alive) { z.t = 0; return; }
        z.x = q.x; z.y = q.y; dt = dt || 1 / 30;
        const vivo = z.total - Math.max(0, z.t);
        z.r = Math.max(8, h.radio * Math.min(1, vivo / h.expande));
        const cierra = !z.abierta && vivo >= h.expande; if (cierra) { z.abierta = true; z.r = h.radio; this.emit({ k: 'sentenciaReukCierra', id: own, x: z.x | 0, y: z.y | 0, r: h.radio }); }
        z.prox -= dt; const pega = z.prox <= 0; if (pega) z.prox += 0.25;
        for (const e of this.enemigos(own, false)) {
          if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, z) > z.r + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          this.aplicarEfecto(e, 'slow', { t: 0.2, mult: 1 - h.lento, k: 'sentenciaReuk' });
          if (pega) this.damage(e, h.dps * 0.25, q, { tipo: 'mag', tick: true, silencioso: true, desde: z });
          if (cierra && !e.esUnidad && e.alive) { this.aplicarEfecto(e, 'silence', { t: h.silencio }); this.emit({ k: 'sentenciaReukSilencia', x: e.x | 0, y: e.y | 0 }); }
        }
      },
      fin: () => { const q = this.players.get(own); if (q) { delete q.fx.sentenciaReuk; this.impulsoReuk(q); } } });
    this.emit({ k: 'sentenciaReukIni', id: own, x: p.x | 0, y: p.y | 0 });
  }

  // Seba (27-12): hacia dónde apunta quien está canalizando — en PC el mouse; en el celular, el joystick
  apunteVivo(p) {
    const i = p.input || {};
    if (Number.isFinite(i.a)) return i.a;
    return Math.hypot(i.mx || 0, i.my || 0) > 0.2 ? Math.atan2(i.my, i.mx) : null;
  }
  conoReukTick(p, dt) {   // Seba r5: quieto (en el piso o arriba en el aire) apuntando dentro del cono de 25°; si no aprieta a tiempo, sale solo (C)
    const f = p.fx.conoReuk, H = HABILIDADES.corteReuk, lim = (H.scope / 2) * Math.PI / 180, i = p.input || {};
    let quiere = f.a;
    if (p.bot) { const e = this.target(p, 600); if (e) quiere = Math.atan2(e.y - p.y, e.x - p.x); }
    else { const q = this.apunteVivo(p); if (q !== null) quiere = q; }
    let d = quiere - f.a0; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;   // con signo (27-12): angDiff da siempre positivo y el cono solo giraba hacia un lado
    f.a = f.a0 + Math.max(-lim, Math.min(lim, d)); p.facing = f.a; p.kbx = p.kby = 0;
    f.resta -= dt;
    if (f.resta <= 0 || (p.bot && f.resta < H.ventana - 0.35)) this.disparaConoReuk(p);
  }
  disparaConoReuk(p) {
    const f = p.fx.conoReuk; if (!f) return; delete p.fx.conoReuk;
    if (f.n === 1) this.corteReuk(p, f.a, 1);   // 2.º corte: cruza de vuelta
    else { const v = p.fx.saltoReuk; this.ondaReuk(p, f.a); if (v) { v.fase = 'cae'; v.e = 0; } }   // 3.º: la onda desde el aire, y cae
  }
  saltoReukTick(p, dt) {   // 3.er corte: sube (nada lo alcanza), apunta arriba con el cono, suelta la onda y cae 0,15 s después
    const v = p.fx.saltoReuk, H = HABILIDADES.corteReuk; v.e += dt; p.kbx = p.kby = 0;
    if (v.fase === 'sube' && v.e >= H.salto) { v.fase = 'apunta'; this.aplicarEfecto(p, 'conoReuk', { t: H.ventana + 1, resta: H.ventana, n: 2, a0: v.a0, a: v.a0 }); }
    else if (v.fase === 'cae' && v.e >= H.cae) { delete p.fx.saltoReuk; this.emit({ k: 'caeReuk', id: p.id, x: p.x | 0, y: p.y | 0 }); this.impulsoReuk(p); }
  }
  ondaReuk(p, a) {   // onda de energía que atraviesa: 110 a cada enemigo una vez
    const H = HABILIDADES.corteReuk, dano = H.dano + 2 * H.extra, own = p.id, tocados = new Set(), x0 = p.x, y0 = p.y;
    const z = { id: this.nextId++, kind: 'ondaReuk', x: x0, y: y0, r: H.ondaAncho / 2, a, w: H.ondaAncho, t: H.ondaLargo / H.ondaVel, total: H.ondaLargo / H.ondaVel, owner: own, recorrido: 0 };
    z.tick = (z, dt) => {
      const pa = H.ondaVel * (dt || 1 / 30), nx = z.x + Math.cos(a) * pa, ny = z.y + Math.sin(a) * pa;
      if (this.cruzaRoca(z.x, z.y, nx, ny) || (this.hayMuroNymora() && this.cruzaMuroNymora(z.x, z.y, nx, ny))) { z.t = 0; return; }
      z.x = nx; z.y = ny;
      const pj = this.players.get(own) || p;
      for (const e of this.enemigos(own, false)) {
        if (!e.alive || tocados.has(e.id + (e.esUnidad ? 'u' : '')) || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
        const rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR, dx = e.x - z.x, dy = e.y - z.y, along = dx * Math.cos(a) + dy * Math.sin(a), perp = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a));
        if (Math.abs(along) > pa + rr || perp > H.ondaAncho / 2 + rr) continue;
        tocados.add(e.id + (e.esUnidad ? 'u' : '')); this.damage(e, dano, pj, { tipo: 'fis', ulti: true, desde: z });
      }
    };
    this.zones.push(z);
    this.emit({ k: 'ondaReukSale', id: own, x: x0 | 0, y: y0 | 0, a: +a.toFixed(2) });
  }
  // ---- Ikik (Seba 03-12): el rey rata
  esIkik(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'ikik'); }
  marcaIkik(p, t) {   // hab 2 (pasiva): cada básico deja una marca (máx. 3); con 3 ya puestas, el golpe le cura 20
    const H = HABILIDADES.marcasIkik, m = t.fx.marcaIkik && t.fx.marcaIkik.de === p.id ? t.fx.marcaIkik : null;
    if (m && m.n >= H.max) this.curaIkik(p);
    const n = Math.min(H.max, (m ? m.n : 0) + 1);
    this.aplicarEfecto(t, 'marcaIkik', { t: H.dur, n, de: p.id });
    if (t.fx.marcaIkik) this.aplicarEfecto(t, 'slow', { t: H.dur, mult: 1 - H.lento * n, k: 'marcaIkik' });
    this.emit({ k: 'marcaIkik', x: t.x | 0, y: t.y | 0, n });
  }
  quitaMarcaIkik(t) { delete t.fx.marcaIkik; if (t.fx.lentos) { delete t.fx.lentos.marcaIkik; this.recalcLento(t); } }
  curaIkik(p) { const H = HABILIDADES.marcasIkik; this.heal(p, H.cura, p); this.emit({ k: 'heal', x: p.x | 0, y: p.y | 0 }); this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: `+${H.cura}`, id: p.id }); }
  canalMartilloIkikTick(p, dt) {
    const v = p.fx.canalMartilloIkik; p.facing = v.a; p.kbx = p.kby = 0; v.resta -= dt; if (v.resta > 0) return;   // Seba r2: queda mirando hacia donde castea
    delete p.fx.canalMartilloIkik;
    // Seba (03-12): el daño cae cuando el bastón toca el piso — primero baja (H.cae s) y recién ahí golpea, desde donde lo alzó
    const H = HABILIDADES.martilloIkik, o = { x: p.x, y: p.y }, a = v.a;
    this.emit({ k: 'martilloIkik', id: p.id, x: o.x | 0, y: o.y | 0, a: +a.toFixed(2), l: H.largo });
    this.zones.push({ id: this.nextId++, kind: 'nada', x: o.x, y: o.y, r: 0, t: H.cae, total: H.cae, fin: () => { if (p.alive && !p.fx.ratasIkik) this.golpeMartilloIkik(p, a, o); } });
  }
  golpeMartilloIkik(p, a, o = p) {   // hab 1: el bastón cae en línea; con 3 marcas: +25, aturde 1 s, gasta las marcas y cura 20
    const H = HABILIDADES.martilloIkik, ca = Math.cos(a), sa = Math.sin(a);
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
      const rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR, dx = e.x - o.x, dy = e.y - o.y, along = dx * ca + dy * sa, perp = Math.abs(-dx * sa + dy * ca);
      if (along < -rr || along > H.largo + rr || perp > H.ancho / 2 + rr) continue;
      if (this.hayMuroNymora() && this.cruzaMuroNymora(o.x, o.y, e.x, e.y)) continue;
      const m = e.fx && e.fx.marcaIkik && e.fx.marcaIkik.de === p.id ? e.fx.marcaIkik.n : 0;
      const hizo = this.damage(e, H.dano + (m >= HABILIDADES.marcasIkik.max ? H.extra : 0), p, { tipo: 'fis', martilloIkik: true, desde: o });
      if (m >= HABILIDADES.marcasIkik.max) {
        if (e.alive) { this.aplicarEfecto(e, 'aturdido', { t: H.aturde }); this.quitaMarcaIkik(e); }
        if (hizo > 0) this.curaIkik(p);
        this.emit({ k: 'coronaIkik', x: e.x | 0, y: e.y | 0 });
      }
    }
  }
  canalTunelIkikTick(p, dt) {
    const v = p.fx.canalTunelIkik, h = HABILIDADES.tunelIkik; p.kbx = p.kby = 0; v.resta -= dt; if (v.resta > 0) return;
    delete p.fx.canalTunelIkik;
    this.aplicarEfecto(p, 'tunelIkik', { t: h.dur + 1, inicio: this.combatTime, x0: p.x, y0: p.y, lx: p.x, ly: p.y, recorrido: 0, prox: 0 });
    for (let i = 0; i < h.ratas; i++) this.rataIkikNueva(p, p.x, p.y, true);
    this.emit({ k: 'entraTunelIkik', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  tunelIkikTick(p, dt) {   // Madriguera: cuenta lo recorrido; deja tierra levantada; sale al llegar al alcance o a los 2,5 s
    const v = p.fx.tunelIkik, H = HABILIDADES.tunelIkik;
    v.recorrido += Math.hypot(p.x - v.lx, p.y - v.ly); v.lx = p.x; v.ly = p.y;
    v.prox -= dt; if (v.prox <= 0) { v.prox = 0.07; this.emit({ k: 'tierraIkik', x: p.x | 0, y: p.y | 0 }); }
    if (v.recorrido >= H.alcance || this.combatTime - v.inicio >= H.dur) this.saleTunelIkik(p);
  }
  saleTunelIkik(p) {
    const v = p.fx.tunelIkik; if (!v) return;
    delete p.fx.tunelIkik;
    const sl = HEROES[p.build.heroe]?.habs.indexOf('tunelIkik'); if (sl >= 0) p.cd[sl + 1] = HABILIDADES.tunelIkik.cd;
    this.emit({ k: 'saleTunelIkik', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  rataIkikNueva(p, x, y, tunel) {   // una rata (pasiva o Madriguera); las de la Madriguera viven aparte y no cuentan para volver
    const P = PASIVAS.ratasIkik, a = Math.random() * TAU;
    const u = { id: this.nextId++, kind: 'rataIkik', owner: p.id, esUnidad: true, alive: true, x: x + Math.cos(a) * 6, y: y + Math.sin(a) * 6, hp: P.vida, maxHp: P.vida, cd: Math.random() * P.cadencia, t: 0, dur: 0, dano: P.dano, dir: a, giro: 0.4 + Math.random() * 0.8, facing: a, fx: {}, kbx: 0, kby: 0, tunel: !!tunel };
    this.units.push(u); return u;
  }
  siguienteSaltoIkik(p) {   // Seba r3: el 2.º y 3.º salto se apuntan con el joystick de la ulti (o hacia donde camina)
    const v = p.fx.montaIkik; if (!v) return;
    delete p.fx.montaIkik;
    let a = this._apunte ? this._apunte.a : null;
    if (a === null) { const mx = p.input ? p.input.mx || 0 : 0, my = p.input ? p.input.my || 0 : 0; a = Math.hypot(mx, my) > 0.2 ? Math.atan2(my, mx) : p.facing; }
    this.saltoIkikInicia(p, a, v.n);
  }
  montaIkikTick(p, dt) {   // montado esperando el siguiente salto; si no aprieta a tiempo, se baja
    const v = p.fx.montaIkik; v.resta -= dt; p.kbx = p.kby = 0;
    if (p.bot && v.resta < HABILIDADES.saltoIkik.espera - 0.35) { const t = this.target(p, 400); this._apunte = t ? { a: Math.atan2(t.y - p.y, t.x - p.x) } : null; this.siguienteSaltoIkik(p); this._apunte = null; return; }
    if (v.resta <= 0) { delete p.fx.montaIkik; this.emit({ k: 'bajaIkik', id: p.id, x: p.x | 0, y: p.y | 0 }); }
  }
  saltoIkikInicia(p, a, n) {   // ulti: un salto sobre el bastón (el 1.º hacia donde apuntó; los siguientes, hacia donde mueve el joystick)
    const H = HABILIDADES.saltoIkik, d = a === null ? 0 : H.largo;
    const ang = a === null ? p.facing : a, fin = { x: p.x + Math.cos(ang) * d, y: p.y + Math.sin(ang) * d }; this.clampWall(fin);
    if (this.cruzaRoca(p.x, p.y, fin.x, fin.y) || (this.hayMuroNymora() && this.cruzaMuroNymora(p.x, p.y, fin.x, fin.y))) { fin.x = p.x; fin.y = p.y; }
    if (a !== null) p.facing = a;
    this.aplicarEfecto(p, 'saltoIkik', { t: H.salto + 5, T: H.salto, e: 0, n, x0: p.x, y0: p.y, x1: fin.x, y1: fin.y });
    this.emit({ k: 'saltaIkik', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  saltoIkikTick(p, dt) {
    const v = p.fx.saltoIkik, H = HABILIDADES.saltoIkik; v.e += dt;
    const k = Math.min(1, v.e / v.T); p.x = v.x0 + (v.x1 - v.x0) * k; p.y = v.y0 + (v.y1 - v.y0) * k; p.kbx = p.kby = 0;
    if (k < 1) return;
    delete p.fx.saltoIkik; p.x = v.x1; p.y = v.y1;
    const ultimo = v.n >= H.saltos - 1;
    for (const e of this.enemigos(p.id, false)) {   // cae: 65 en el radio; la 3.ª aturde
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, p) > H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
      const hizo = this.damage(e, H.dano, p, { tipo: 'fis', ulti: true, desde: p });
      if (hizo > 0 && e.alive && e.fx && (!e.esUnidad || e.enemigo)) this.marcaIkik(p, e);   // Seba (03-12): cada caída deja 1 marca de la pasiva
      if (ultimo && e.alive) this.aplicarEfecto(e, 'aturdido', { t: H.aturde });
    }
    this.emit({ k: 'caeIkik', id: p.id, x: p.x | 0, y: p.y | 0, r: H.radio, ultimo });
    if (ultimo || !p.alive) return;
    this.aplicarEfecto(p, 'montaIkik', { t: H.espera + 1, resta: H.espera, n: v.n + 1 });   // Seba r3: espera montado a que vuelva a apretar
  }
  ratasIkik(p, src) {   // pasiva: al morir se divide en 15 ratas; si queda alguna a los 6 s, vuelve
    const P = PASIVAS.ratasIkik;
    if (this.combatTime < (p.ratasIkikCd || 0) || this.phase !== 'combat') return false;
    p.ratasIkikCd = this.combatTime + P.cd;
    p.fx = {}; p.hp = 1; p.kbx = p.kby = 0; p.disparo = null; p.input.atk = false;
    p.fx.ratasIkik = { t: P.dur + 30, resta: P.dur, src: src ? (src.esUnidad ? src.owner : src.id) : null };
    const a0 = Math.random() * TAU;
    for (let i = 0; i < P.n; i++) { const a = a0 + i * TAU / P.n + (Math.random() - 0.5) * 1.2, u = this.rataIkikNueva(p, p.x, p.y, false); u.dir = a; u.facing = a; u.x = p.x + Math.cos(a) * 10; u.y = p.y + Math.sin(a) * 10; }   // Seba r3: cada una hacia un lado
    this.emit({ k: 'ratasIkik', id: p.id, x: p.x | 0, y: p.y | 0 });
    this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'MIL RATAS', id: p.id });
    return true;
  }
  ratasIkikTick(p, dt) {
    const v = p.fx.ratasIkik, P = PASIVAS.ratasIkik; v.resta -= dt;
    const ratas = this.units.filter(u => u.alive && u.kind === 'rataIkik' && u.owner === p.id && !u.tunel);   // las de la Madriguera no cuentan
    if (!ratas.length) {   // mataron a todas: ahora sí muere (y cuenta como kill)
      delete p.fx.ratasIkik; p._muerteIkik = true;
      try { this.kill(p, v.src ? this.players.get(v.src) || null : null); } finally { p._muerteIkik = false; }
      return;
    }
    const sig = ratas.find(u => u.id === v.sigue) || ratas[0]; v.sigue = sig.id; p.x = sig.x; p.y = sig.y;   // la cámara sigue a una rata
    if (v.resta > 0) return;
    const r = ratas.length === 1 ? ratas[0] : ratas[Math.floor(Math.random() * ratas.length)];
    delete p.fx.ratasIkik;
    p.x = r.x; p.y = r.y; this.clampWall(p);
    p.hp = Math.max(1, Math.round(p.st.vidaMax * P.pct * ratas.length));
    for (const u of ratas) { u.alive = false; this.emit({ k: 'vuelveRataIkik', x: u.x | 0, y: u.y | 0, x2: p.x | 0, y2: p.y | 0 }); }
    this.emit({ k: 'vuelveIkik', id: p.id, x: p.x | 0, y: p.y | 0, n: ratas.length });
    this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: `VUELVE ${Math.round(P.pct * ratas.length * 100)}%`, id: p.id });
  }
  ratasIkikUnidades(dt) {   // las ratas: corren al azar; si ven a un enemigo cerca, lo persiguen y lo muerden
    const P = PASIVAS.ratasIkik, vel = UNIDADES.rataIkik.vel;
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'rataIkik') continue;
      const own = this.players.get(u.owner);
      u.t += dt; u.cd -= dt; this.tickEfectos(u, dt);
      if (!own || (u.tunel ? u.t >= HABILIDADES.tunelIkik.viveRata : !own.fx.ratasIkik)) { u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0 }); continue; }
      if (!u.alive || u.fx.aturdido) continue;
      const slow = u.fx.slow ? u.fx.slow.mult : 1;
      if (!u.tunel) {   // Seba r4: las de la pasiva corren sin rumbo (giros bruscos, cambios de velocidad y frenadas); solo muerden a quien se les cruce de frente
        let presa = u.presa ? this.enemigos(own.id, false).find(q => q === u.presa || (q.id === u.presa.id && q.esUnidad === u.presa.esUnidad)) : null;
        if (presa && (!presa.alive || dist(presa, u) > (presa.esUnidad ? 10 : CONFIG.RADIO_JUGADOR) + P.rango + 12)) presa = null;
        if (!presa) for (const q of this.enemigos(own.id, false)) {   // ¿alguien justo delante?
          if (!q.alive || q.kind === 'muro' || (q.esUnidad && UNIDADES[q.kind]?.invulnerable) || (q.hidden && !(q.fx && q.fx.expuesto)) || (q.fx && q.fx.invisible)) continue;
          const rr = q.esUnidad ? 10 : CONFIG.RADIO_JUGADOR, d = dist(q, u);
          if (d <= rr + P.rango + 6 && Math.abs(angDiff(Math.atan2(q.y - u.y, q.x - u.x), u.dir)) < 1.0) { presa = q; break; }
        }
        u.presa = presa || null;
        if (presa) {
          const a = Math.atan2(presa.y - u.y, presa.x - u.x); u.facing = a;
          if (u.cd <= 0) { u.cd = P.cadencia; this.damage(presa, u.dano, u, { tipo: 'fis' }); this.emit({ k: 'mordidaIkik', x: presa.x | 0, y: presa.y | 0 }); }
          continue;
        }
        u.giro -= dt;
        if (u.giro <= 0) {
          u.giro = 0.12 + Math.random() * 0.4;
          if (Math.random() < 0.12) { u.para = 0.15 + Math.random() * 0.3; }   // frenada
          else { u.dir += (Math.random() - 0.5) * (Math.random() < 0.3 ? 3.2 : 1.6); u.vf = 0.6 + Math.random() * 0.9; }
        }
        if (u.para > 0) { u.para -= dt; u.facing = u.dir; continue; }
        const na = u.dir, sp = vel * (u.vf || 1) * slow * dt;
        const q = { x: u.x + Math.cos(na) * sp, y: u.y + Math.sin(na) * sp }, qx = q.x, qy = q.y; this.clampWall(q);
        if (q.x !== qx || q.y !== qy || this.cruzaRoca(u.x, u.y, q.x, q.y)) u.dir = na + Math.PI * (0.5 + Math.random()); else { u.x = q.x; u.y = q.y; }
        u.facing = u.dir; this.clampWall(u); this.chocarRocas(u, 6); this.chocarMuroNymora(u, 6);
        continue;
      }
      let obj = null, bd = P.ve;
      for (const q of this.enemigos(own.id, false)) {
        if (!q.alive || q.kind === 'muro' || (q.esUnidad && UNIDADES[q.kind]?.invulnerable) || (q.hidden && !(q.fx && q.fx.expuesto)) || (q.fx && q.fx.invisible)) continue;
        const d = dist(q, u); if (d < bd) { bd = d; obj = q; }
      }
      if (obj) {
        const a = Math.atan2(obj.y - u.y, obj.x - u.x), rr = obj.esUnidad ? 10 : CONFIG.RADIO_JUGADOR; u.facing = a; u.dir = a;
        if (bd > rr + P.rango - 4) { u.x += Math.cos(a) * vel * slow * dt; u.y += Math.sin(a) * vel * slow * dt; }
        if (bd <= rr + P.rango && u.cd <= 0) { u.cd = P.cadencia; this.damage(obj, u.dano, u, { tipo: 'fis' }); this.emit({ k: 'mordidaIkik', x: obj.x | 0, y: obj.y | 0 }); }
      } else {
        u.giro -= dt; if (u.giro <= 0) { u.giro = 0.4 + Math.random() * 0.8; u.dir += (Math.random() - 0.5) * 1.6; }   // zigzag de rata
        const q = { x: u.x + Math.cos(u.dir) * vel * slow * dt, y: u.y + Math.sin(u.dir) * vel * slow * dt }, qx = q.x, qy = q.y; this.clampWall(q);
        if (q.x !== qx || q.y !== qy || this.cruzaRoca(u.x, u.y, q.x, q.y)) u.dir = Math.random() * TAU; else { u.x = q.x; u.y = q.y; }
        u.facing = u.dir;
      }
      this.clampWall(u); this.chocarRocas(u, 6); this.chocarMuroNymora(u, 6);
    }
  }
  esArkion(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'arkion'); }
  rayoArkion(t, atacante) {   // pasiva: al recibir un básico, 20% (50% en la ulti) de lanzar un rayo de 20 a un enemigo cerca
    const P = PASIVAS.tormentaArkion, prob = t.fx.bastionArkion ? P.probUlti : P.prob;
    if (Math.random() >= prob) return;
    const cerca = this.enemigos(t.id, false).filter(e => e.alive && e.kind !== 'muro' && !(e.esUnidad && UNIDADES[e.kind]?.invulnerable) && dist(e, t) <= P.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR) && !((e.hidden || (e.fx && e.fx.invisible)) && !(e.fx && e.fx.expuesto)));
    if (!cerca.length) return;
    const e = cerca[Math.floor(Math.random() * cerca.length)];   // Seba r3: al azar dentro del radio (el atacante puede estar lejos, p. ej. un clon)
    this.damage(e, P.dano, t, { tipo: 'mag', desde: t, rayoArkion: true });
    this.emit({ k: 'rayoArkion', x: e.x | 0, y: e.y | 0 });   // cae del cielo sobre el objetivo
  }
  escudoArkion(p, h) {   // hab 1: 0,25 s y luego escudo de 150; sin básicos y 20% más lento 2 s
    this.aplicarEfecto(p, 'canalEscudoArkion', { t: h.canal + 0.5, resta: h.canal });
    this.emit({ k: 'escudoArkionIni', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  canalEscudoArkionTick(p, dt) {
    const v = p.fx.canalEscudoArkion, h = HABILIDADES.escudoArkion; v.resta -= dt; if (v.resta > 0) return;
    delete p.fx.canalEscudoArkion;
    this.aplicarEfecto(p, 'escudoArkion', { t: h.dur, v: h.escudo, max: h.escudo });
    this.aplicarEfecto(p, 'pesadoArkion', { t: h.pesado });
    this.emit({ k: 'escudoArkion', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  corrupcionArkion(p, h) {   // hab 2: zona de fuego que lo acompaña; daña y le da +5 de daño básico y +5% de velocidad por héroe enemigo dentro
    const own = p.id;
    this.aplicarEfecto(p, 'corrupcionArkion', { t: h.dur, n: 0 });
    this.zones.push({ id: this.nextId++, kind: 'corrupcionArkion', x: p.x, y: p.y, r: h.radio, t: h.dur, total: h.dur, owner: own, prox: 0, w: 0,
      tick: (z, dt) => {
        const q = this.players.get(own); if (!q || !q.alive) { z.t = 0; return; }
        z.x = q.x; z.y = q.y; dt = dt || 1 / 30;
        let n = 0; z.prox -= dt; const pega = z.prox <= 0; if (pega) z.prox += 0.25;
        for (const e of this.enemigos(own, false)) {
          if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, z) > z.r + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          if (!e.esUnidad) n++;
          if (pega) this.damage(e, h.dps * 0.25, q, { tipo: 'mag', tick: true, silencioso: true, desde: z });
        }
        z.w = n; if (q.fx.corrupcionArkion) q.fx.corrupcionArkion.n = n;
      } });
    this.emit({ k: 'corrupcionArkionIni', id: own, x: p.x | 0, y: p.y | 0, r: h.radio });
  }
  ondaArkion(p, h) {   // ulti: se planta un instante y emana una onda que obliga a los enemigos a venir y pegarle; 60% menos daño mientras
    this.aplicarEfecto(p, 'canalOndaArkion', { t: h.canal + 0.5, resta: h.canal });
    this.aplicarEfecto(p, 'bastionArkion', { t: h.canal + h.viaje + h.provoca });   // (C) cubre hasta que se le pasa al último que toca la onda
    this.emit({ k: 'ondaArkionIni', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  canalOndaArkionTick(p, dt) {
    const v = p.fx.canalOndaArkion, h = HABILIDADES.ondaArkion; v.resta -= dt; if (v.resta > 0) return;
    delete p.fx.canalOndaArkion;
    this.aplicarEfecto(p, 'ondaViajeArkion', { t: h.viaje + 0.2, e: 0, x: p.x, y: p.y, tocados: new Set() });   // Seba r6: la onda afecta a cada uno cuando lo toca
    this.emit({ k: 'ondaArkion', x: p.x | 0, y: p.y | 0, r: h.radio });
  }
  ondaViajeArkionTick(p, dt) {   // Arkion: el frente de la onda crece desde donde la lanzó; provoca a lo que toca (todo, aunque esté oculto; menos la torreta de la ulti de Jürgen)
    const v = p.fx.ondaViajeArkion, h = HABILIDADES.ondaArkion; v.e += dt;
    const R = h.radio * (0.15 + 0.85 * Math.min(1, v.e / h.viaje)), team = this.teamOf(p.id), o = { x: v.x, y: v.y };
    for (const e of this.jugadoresEnemigos(p.id)) {
      if (!e.alive || v.tocados.has(e.id) || dist(e, o) > R + CONFIG.RADIO_JUGADOR) continue;
      v.tocados.add(e.id); this.aplicarEfecto(e, 'provocadoArkion', { t: h.provoca, src: p.id });
    }
    for (const u of this.units) {
      if (!u.alive || u.enemigo || v.tocados.has(u.id) || this.teamOf(u.owner) === team || u.kind === 'torretaBrasas' || u.kind === 'muro' || u.kind === 'muroRoca' || u.kind === 'cucko' || dist(u, o) > R + 10) continue;
      v.tocados.add(u.id); this.aplicarEfecto(u, 'provocadoArkion', { t: h.provoca, src: p.id });
    }
    if (v.e >= h.viaje) delete p.fx.ondaViajeArkion;
  }
  provocadoArkionTick(p) {   // el provocado camina hacia Arkion (hasta cuerpo a cuerpo) y le pega con su básico sí o sí
    const v = p.fx.provocadoArkion, a = this.players.get(v.src);
    if (!a || !a.alive) { delete p.fx.provocadoArkion; return; }
    if (p.fx.aturdido || p.cargas <= 0 || p.cd[0] > 0 || dist(a, p) > Math.min(p.st.ataque.alcance || p.st.ataque.rango || 60, CONFIG.RADIO_JUGADOR * 2 + 40)) return;
    this._forzadoArkion = true;
    try { this.basicAttack(p, Math.atan2(a.y - p.y, a.x - p.x), dist(a, p)); } finally { this._forzadoArkion = false; }
  }
  // ---- Miller (Seba 02-12) — todo con nombre propio («Miller») para no mezclarse con otros héroes
  esMiller(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'miller'); }
  visibleMiller(e) { return !((e.hidden || (e.fx && e.fx.invisible)) && !(e.fx && e.fx.expuesto)); }
  recargaMillerTry(p) {   // pasiva: 10% de recargar 1 bala al disparar (una vez cada 5 s)
    const P = PASIVAS.recargaMiller;
    if (this.combatTime < (p.recargaMillerT ?? -99) || Math.random() >= P.prob) return;
    p.recargaMillerT = this.combatTime + P.cd; p.cargas = Math.min(cargasMax(p), p.cargas + 1);
    p.cd[1] = Math.max(0, (p.cd[1] || 0) - P.acortaRodada);   // Seba r8: además le baja 1 s a la espera de la Rodada
    this.emit({ k: 'recargaMiller', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  rodadaMiller(p, h) {   // hab 1: rueda por el suelo; al terminar dispara un básico a cada enemigo a tiro
    const a = this._apunte ? this._apunte.a : this.aim(p, h.dist).a; p.facing = a;
    this.aplicarEfecto(p, 'rodadaMiller', { t: h.dist / h.vel + 0.4, a, recorre: 0 });
    this.emit({ k: 'rodadaMillerSale', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  rodadaMillerTick(p, dt) {
    const v = p.fx.rodadaMiller, H = HABILIDADES.rodadaMiller, R = CONFIG.RADIO_JUGADOR, ca = Math.cos(v.a), sa = Math.sin(v.a);
    const paso = Math.min(H.vel * dt, H.dist - v.recorre), nx = p.x + ca * paso, ny = p.y + sa * paso;
    const pared = this.cruzaRoca(p.x, p.y, nx + ca * R, ny + sa * R);
    if (!pared) { p.x = nx; p.y = ny; this.clampWall(p); }
    v.recorre += paso; p.kbx = p.kby = 0;
    if (!v.disparo && v.recorre >= H.dist * 0.35) { v.disparo = true; this.tirosRodadaMiller(p, v.a); }   // Seba r2: dispara AL RODAR
    if (pared || v.recorre >= H.dist - 0.5) { if (!v.disparo) this.tirosRodadaMiller(p, v.a); delete p.fx.rodadaMiller; this.finRodadaMiller(p); }
  }
  tirosRodadaMiller(p, a) {   // Seba r6: hasta 3 balas básicas de verdad a los héroes enemigos más cercanos en TODAS las direcciones (atrás y a los lados también), con 10% más de alcance que el básico; las invocaciones las frenan
    const H = HABILIDADES.rodadaMiller, at = p.st.ataque, alc = at.alcance * (1 + H.alcanceExtra);
    const objs = this.jugadoresEnemigos(p.id).filter(e => e.alive && this.visibleMiller(e) && dist(e, p) <= alc + CONFIG.RADIO_JUGADOR)
      .sort((x, y) => dist(x, p) - dist(y, p)).slice(0, H.tiros);
    const angs = objs.length ? objs.map(e => Math.atan2(e.y - p.y, e.x - p.x)) : [a];
    for (const b of angs) { this.spawnProj(p, b, { vel: at.vel, alcance: alc, radio: at.radio, dmg: p.st.dano, tipo: 'fis', basico: true, spr: at.proj }); this.recargaMillerTry(p); }
  }
  finRodadaMiller(p) {
    this.aplicarEfecto(p, 'prisaMiller', { t: HABILIDADES.rodadaMiller.dur2 });
    this.emit({ k: 'rodadaMillerFin', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  granadaMiller(p, h) {   // hab 2: granada a corto alcance; explota 0,5 s después de caer
    const am = this.aim(p, h.alcance), a = this._apunte ? this._apunte.a : am.a;
    const d = this._apunte && Number.isFinite(this._apunte.d) ? this.distApunte(h.alcance) : am.t ? Math.max(40, Math.min(h.alcance, dist(am.t, p))) : h.alcance;
    const c = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }, own = p.id; this.clampWall(c); p.facing = a;
    const tot = h.vuelo + h.mecha;
    this.zones.push({ id: this.nextId++, kind: 'granadaMiller', x: c.x, y: c.y, ox: p.x, oy: p.y, r: h.radio, t: tot, total: tot, owner: own, w: h.vuelo / tot, e: 0,
      tick: (z, dt) => {
        z.e += dt || 1 / 30; if (z.hecho || z.e < tot - 0.01) return;
        z.hecho = true; z.t = 0;
        for (const e of this.enemigos(own, false)) {
          if (!e.alive || e.esUnidad || dist(e, z) > h.radio + CONFIG.RADIO_JUGADOR) continue;
          if (Math.random() < 0.5) this.aplicarEfecto(e, 'confusoKiro', { t: h.confunde, mi: true }); else this.aplicarEfecto(e, 'aturdido', { t: h.aturde });
          this.aplicarEfecto(e, 'marcaMiller', { t: h.marca, de: own });
        }
        this.emit({ k: 'granadaMillerBum', x: z.x | 0, y: z.y | 0, r: h.radio });
      } });
    this.emit({ k: 'granadaMillerLanza', id: own, x: p.x | 0, y: p.y | 0 });
  }
  disparosMiller(p, h) {   // ulti: se planta; cono que lentea; 3 disparos con el botón
    const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a; p.facing = a;
    this.aplicarEfecto(p, 'apuntaMiller', { t: h.max, a, a0: a, quedan: h.disparos, prox: 0.15, fin: -1 });   // a0: dirección fija del cono
    this.emit({ k: 'apuntaMillerIni', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  apuntaMillerTick(p, dt) {
    const f = p.fx.apuntaMiller, H = HABILIDADES.disparosMiller;
    const i = p.input || {};
    let quiere = f.a;
    if (p.bot) { const e = this.jugadoresEnemigos(p.id).filter(q => q.alive && this.visibleMiller(q)).sort((x, y) => dist(x, p) - dist(y, p))[0]; if (e) quiere = Math.atan2(e.y - p.y, e.x - p.x); }
    else { const q = this.apunteVivo(p); if (q !== null) quiere = q; }
    { let d = quiere - f.a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; const gmax = H.giro * dt; f.a += Math.max(-gmax, Math.min(gmax, d)); }   // Seba r3: gira a velocidad limitada
    { let d = f.a - f.a0; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; f.a = f.a0 + Math.max(-H.cono / 2, Math.min(H.cono / 2, d)); }   // Seba r2: solo dentro del cono
    p.facing = f.a; f.prox -= dt;
    const ca = Math.cos(f.a0), sa = Math.sin(f.a0);
    for (const e of this.enemigos(p.id, false)) {   // cono que lentea
      if (!e.alive || e.kind === 'muro') continue;
      const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy); if (d > H.alcance) continue;
      if (d > 8 && Math.acos(Math.max(-1, Math.min(1, (dx * ca + dy * sa) / d))) > H.cono / 2) continue;
      this.aplicarEfecto(e, 'slow', { t: 0.2, mult: 1 - H.lento, k: 'conoMiller' });
    }
    if ((p.bot || f.cola) && f.quedan > 0 && f.prox <= 0) this.disparoMiller(p);
    if (f.quedan <= 0 && f.prox <= 0) delete p.fx.apuntaMiller;   // termina al tercer disparo
  }
  disparoMiller(p) {
    const f = p.fx.apuntaMiller, H = HABILIDADES.disparosMiller; if (!f || f.quedan <= 0) return;
    if (f.prox > 0) { f.cola = true; return; }   // si aprieta durante la pausa, el disparo sale apenas se pueda
    f.cola = false;
    f.quedan--; f.prox = H.entre;
    const ca = Math.cos(f.a), sa = Math.sin(f.a), L = H.alcance + 40;
    let obj = null, bt = L;
    const roca = this.cruzaRoca(p.x, p.y, p.x + ca * L, p.y + sa * L);
    if (roca) bt = Math.min(bt, Math.hypot(roca.x - p.x, roca.y - p.y));
    bt = Math.min(bt, this.largoHastaMuroNymora(p.x, p.y, f.a, L));
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || !this.visibleMiller(e)) continue;
      const rr = (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR) + 4, dx = e.x - p.x, dy = e.y - p.y, t = dx * ca + dy * sa;
      if (t < 0 || t - rr > bt || Math.abs(-dx * sa + dy * ca) > rr) continue;
      if (t < bt) { bt = t; obj = e; }
    }
    if (obj) {
      const extra = obj.esUnidad ? 0 : H.pct * obj.hp;
      this.damage(obj, H.dano + extra, p, { tipo: 'fis', desde: p, ulti: true });
    }
    this.emit({ k: 'disparoMiller', x: p.x | 0, y: p.y | 0, x2: (p.x + ca * bt) | 0, y2: (p.y + sa * bt) | 0, golpe: !!obj, n: f.quedan });
  }
  // ---- Ton (Seba 02-12) — todo con nombre propio («Ton») para no mezclarse con otros héroes
  esTon(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'ton'); }
  resacaTon(e) {   // pasiva: cada vez que un enemigo queda confundido, Ton recupera 10
    for (const q of this.players.values()) {
      if (!q.alive || !this.esTon(q) || this.teamOf(q.id) === this.teamOf(e.id)) continue;
      { const r = q.resacaCd; if (r != null && r > this.combatTime && r - this.combatTime <= PASIVAS.resacaTon.cd) continue; }   // Seba (05-12): como máximo una vez cada 2 s (si el reloj se reinició en otra ronda, no bloquea)
      q.resacaCd = this.combatTime + PASIVAS.resacaTon.cd;
      this.heal(q, PASIVAS.resacaTon.cura, q); this.emit({ k: 'resacaTon', o: q.id, x: q.x | 0, y: q.y | 0 });
    }
  }
  tragoTon(p, h) {   // hab 1: primero bebe (0,25 s); después se cura, corre más pero queda confundido; al final eructa y aturde alrededor
    this.aplicarEfecto(p, 'bebeTon', { t: h.bebe + 0.35, resta: h.bebe });
    this.emit({ k: 'tragoTon', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  bebeTonTick(p, dt) {
    const v = p.fx.bebeTon, h = HABILIDADES.tragoTon; if (v.hecho) return;
    v.resta -= dt; if (v.resta > 0) return; v.hecho = true;
    this.heal(p, h.cura, p);
    this.aplicarEfecto(p, 'tragoTon', { t: h.dur });
    this.aplicarEfecto(p, 'confusoKiro', { t: h.espera, ton: true });
    this.aplicarEfecto(p, 'eructoTon', { t: h.espera + 1, resta: h.espera });
  }
  eructoTonTick(p, dt) {
    const v = p.fx.eructoTon; v.resta -= dt; if (v.resta <= 0) this.eructoTon(p, 1);
  }
  eructoTon(p, k) {   // k = 1 completo; 0,25 si lo adelanta
    const H = HABILIDADES.tragoTon; delete p.fx.eructoTon;
    if (k < 1 && p.fx.confusoKiro && p.fx.confusoKiro.ton) delete p.fx.confusoKiro;   // al adelantarlo se le pasa la confusión
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.esUnidad || dist(e, p) > H.radio + CONFIG.RADIO_JUGADOR) continue;
      this.aplicarEfecto(e, 'aturdido', { t: H.aturde * k });
    }
    this.emit({ k: 'eructoTon', o: p.id, x: p.x | 0, y: p.y | 0, r: H.radio, c: k < 1 ? 1 : 0 });
  }
  vinoTon(own, x, y, r, dur, cds, efecto, kind, espera = 0) {   // poza de vino: al pisarla, cada 0,5 s por héroe (cds compartidos entre las pozas de un mismo lanzamiento)
    const desde = this.combatTime + espera;   // Seba (05-12): la poza de la ulti espera 0,5 s antes de pegar (antes pegaba junto con la botella)
    this.zones.push({ id: this.nextId++, kind, x, y, r, t: dur, total: dur, owner: own,
      tick: (z) => {
        const q = this.players.get(own) || null, ahora = this.combatTime;
        if (ahora < desde) return;
        for (const e of this.players.values()) {
          if (!e.alive || dist(e, z) > z.r + CONFIG.RADIO_JUGADOR || (cds[e.id] ?? -99) > ahora) continue;
          const enemigo = this.teamOf(e.id) !== this.teamOf(own);
          if (!enemigo && !efecto.cura) continue;
          cds[e.id] = ahora + efecto.cada;
          if (enemigo) efecto.enemigo(e, q, z); else this.heal(e, efecto.cura, q);
          this.emit({ k: 'pisaVinoTon', o: own, x: e.x | 0, y: e.y | 0, cura: !enemigo });
        }
      } });
  }
  barrilTon(p, h) {   // hab 2: barril que rueda dejando vino y explota al final
    const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a, own = p.id, cds = {}; p.facing = a;
    const mitad = { cada: h.cada, cura: 0, enemigo: (e, q, z) => { this.damage(e, h.dano * h.mitad, q, { tipo: 'mag', desde: z }); if (!e.esUnidad) { this.aplicarEfecto(e, 'confusoKiro', { t: h.confunde * h.mitad, ton: true }); this.aplicarEfecto(e, 'slow', { t: h.lentoDur * h.mitad, mult: 1 - h.lento, k: 'vinoTon' }); } } };
    const explota = (z) => {
      for (const e of this.enemigos(own, false)) {
        if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, z) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
        this.damage(e, h.dano, this.players.get(own) || p, { tipo: 'mag', desde: z });
        if (!e.esUnidad) { this.aplicarEfecto(e, 'confusoKiro', { t: h.confunde, ton: true }); this.aplicarEfecto(e, 'slow', { t: h.lentoDur, mult: 1 - h.lento, k: 'barrilTon' }); }
      }
      this.emit({ k: 'barrilTonBum', o: own, x: z.x | 0, y: z.y | 0, r: h.radio });
    };
    this.zones.push({ id: this.nextId++, kind: 'barrilTon', x: p.x, y: p.y, r: 12, a, t: 5, total: 5, owner: own, recorre: 0, deja: 0,
      tick: (z, dt) => {
        dt = dt || 1 / 30; if (z.hecho) return;
        const paso = h.vel * dt, nx = z.x + Math.cos(a) * paso, ny = z.y + Math.sin(a) * paso;
        const pared = this.cruzaRoca(z.x, z.y, nx, ny) || Math.hypot(nx, ny) > CONFIG.RADIO_ARENA - 10;
        if (!pared) { z.x = nx; z.y = ny; z.recorre += paso; z.deja += paso; }
        if (z.deja >= 20) { z.deja = 0; this.vinoTon(own, z.x, z.y, h.estelaRadio, h.estela, cds, mitad, 'vinoBarrilTon'); }
        const choca = this.enemigos(own, false).some(e => e.alive && e.kind !== 'muro' && !(e.esUnidad && UNIDADES[e.kind]?.invulnerable) && dist(e, z) <= 12 + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR));   // Seba r2: si choca con un enemigo, revienta
        if (pared || choca || z.recorre >= h.alcance) { z.hecho = true; z.t = 0; explota(z); }
      } });
    this.emit({ k: 'barrilTonLanza', id: own, x: p.x | 0, y: p.y | 0 });
  }
  botellasTon(p, h) {   // ulti: canaliza 2 s y lanza botellas en 2 tandas a los héroes cerca
    this.aplicarEfecto(p, 'canalTon', { t: h.canal, e: 0, tanda: 0 });
    this.emit({ k: 'canalTonIni', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  canalTonTick(p, dt) {
    const f = p.fx.canalTon, H = HABILIDADES.botellasTon;
    if (p.fx.aturdido || p.fx.silence) { delete p.fx.canalTon; return; }   // ya no es canal (camina), pero aturdir o silenciar lo cortan
    f.e += dt;
    while (f.tanda < H.tandas.length && f.e >= H.tandas[f.tanda]) { f.tanda++; this.tandaBotellasTon(p); }
  }
  tandaBotellasTon(p) {
    const H = HABILIDADES.botellasTon, own = p.id, cds = {};
    const efPoza = { cada: H.cada, cura: H.cura * H.mitad, enemigo: (e, q, z) => this.damage(e, H.dano * H.mitad, q, { tipo: 'mag', desde: z }) };
    for (const e of this.players.values()) {
      if (!e.alive || e.id === own || dist(e, p) > H.busca) continue;
      if (this.teamOf(e.id) !== this.teamOf(own) && !this.visibleMiller(e)) continue;
      const objId = e.id, vuelo = H.vuelo * (0.85 + Math.random() * 0.3);
      this.zones.push({ id: this.nextId++, kind: 'botellaTon', x: e.x, y: e.y, ox: p.x, oy: p.y, r: H.radioImpacto, t: vuelo, total: vuelo, owner: own, e: 0,
        tick: (z, dt) => {
          dt = dt || 1 / 30; z.e += dt; if (z.hecho) return;
          const o = this.players.get(objId);   // la botella sigue un poco al héroe (cae más cerca de donde está ahora)
          if (o && o.alive) { const dx = o.x - z.x, dy = o.y - z.y, d = Math.hypot(dx, dy), m = Math.min(d, H.sigue * dt); if (d > 0.5) { z.x += dx / d * m; z.y += dy / d * m; } }
          if (z.e < vuelo - 0.01) return;
          z.hecho = true; z.t = 0; const q = this.players.get(own) || p;
          for (const t of this.players.values()) {
            if (!t.alive || dist(t, z) > H.radioImpacto + CONFIG.RADIO_JUGADOR) continue;
            if (this.teamOf(t.id) === this.teamOf(own)) this.heal(t, H.cura, q);
            else { this.damage(t, H.dano, q, { tipo: 'mag', desde: z, ulti: true }); this.aplicarEfecto(t, 'confusoKiro', { t: H.confunde, ton: true }); }
          }
          this.vinoTon(own, z.x, z.y, H.radioPoza, H.poza, cds, efPoza, 'pozaTon', H.esperaPoza);
          this.emit({ k: 'botellaTonRompe', o: own, x: z.x | 0, y: z.y | 0, r: H.radioImpacto });
        } });
    }
    this.emit({ k: 'tandaTon', id: own, x: p.x | 0, y: p.y | 0 });
  }
  // ---- Nymora (Seba 01-12) — todo con nombre propio («Nymora») para no mezclarse con otros héroes
  esNymora(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'nymora'); }
  mariposaNymoraCura(pr) {   // pasiva: la mariposa atraviesa aliados y les cura 5 (una vez por aliado)
    const own = this.players.get(pr.owner); if (!own) return;
    pr.curadosNymora = pr.curadosNymora || new Set();
    for (const q of this.players.values()) {
      if (!q.alive || q.id === own.id || pr.curadosNymora.has(q.id) || this.teamOf(q.id) !== this.teamOf(own.id) || dist(q, pr) > pr.radio + CONFIG.RADIO_JUGADOR) continue;
      pr.curadosNymora.add(q.id); this.heal(q, PASIVAS.savianNymora.cura, own);
      this.emit({ k: 'curaNymora', x: q.x | 0, y: q.y | 0 });
    }
  }
  truequeNymora(p, h) {   // hab 1: hechizo que viaja; cambia de lugar con el primer héroe alcanzado
    const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a, own = p.id; p.facing = a;
    this.zones.push({ id: this.nextId++, kind: 'truequeNymora', x: p.x, y: p.y, r: h.radio, a, t: 5, total: 5, owner: own, recorre: 0,
      tick: (z, dt) => {
        dt = dt || 1 / 30; const paso = h.vel * RITMO.proyectil * dt, q = this.players.get(own);
        if (!q || !q.alive) { z.t = 0; return; }
        const nx = z.x + Math.cos(a) * paso, ny = z.y + Math.sin(a) * paso;
        if (this.cruzaRoca(z.x, z.y, nx, ny)) { z.t = 0; this.emit({ k: 'poof', x: z.x | 0, y: z.y | 0, c: 'magia' }); return; }
        z.x = nx; z.y = ny; z.recorre += paso;
        if (z.recorre > h.alcance || Math.hypot(z.x, z.y) > CONFIG.RADIO_ARENA + 20) { z.t = 0; this.emit({ k: 'poof', x: z.x | 0, y: z.y | 0, c: 'magia' }); return; }
        for (const e of this.players.values()) {
          if (!e.alive || e.id === own || (e.fx && (e.fx.unidaNymora || e.fx.hundidoSmok)) || dist(e, z) > h.radio + CONFIG.RADIO_JUGADOR) continue;
          const enemigo = this.teamOf(e.id) !== this.teamOf(own);
          if (enemigo && (e.fx && e.fx.invisible) && !(e.fx && e.fx.expuesto)) continue;
          const x0 = q.x, y0 = q.y; q.x = e.x; q.y = e.y; e.x = x0; e.y = y0; q.kbx = q.kby = e.kbx = e.kby = 0;   // cambian de lugar
          this.clampWall(q); this.clampWall(e); this.chocarRocas(q, CONFIG.RADIO_JUGADOR); this.chocarRocas(e, CONFIG.RADIO_JUGADOR);
          if (enemigo) this.aplicarEfecto(e, 'confusoKiro', { t: h.confunde, ny: true });
          this.emit({ k: 'truequeNymora', x: e.x | 0, y: e.y | 0, x2: q.x | 0, y2: q.y | 0 });
          z.t = 0; return;
        }
      } });
    this.emit({ k: 'lanzaTruequeNymora', id: own, x: p.x | 0, y: p.y | 0 });
  }
  unionNymora(p, h, slot) {   // hab 2: se une al héroe más cercano (aliado o enemigo), invulnerable
    let obj = null, mejor = h.busca + CONFIG.RADIO_JUGADOR;
    for (const e of this.players.values()) {
      if (!e.alive || e.id === p.id || (e.fx && (e.fx.unidaNymora || e.fx.hundidoSmok))) continue;
      if (this.teamOf(e.id) !== this.teamOf(p.id) && e.fx && e.fx.invisible && !e.fx.expuesto) continue;
      if (this.hayMuroNymora() && this.cruzaMuroNymora(p.x, p.y, e.x, e.y)) continue;   // no se une a alguien del otro lado de un muro de Nymora
      const d = dist(e, p); if (d < mejor) { mejor = d; obj = e; }
    }
    if (!obj) { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'NADIE CERCA', id: p.id }); if (slot != null) p.cd[slot] = 0.5; return; }   // (C) sin nadie cerca no se gasta
    const enemigo = this.teamOf(obj.id) !== this.teamOf(p.id);
    this.aplicarEfecto(p, 'unidaNymora', { t: h.dur + 1, resta: h.dur, obj: obj.id, enemigo, prox: 0 });
    this.aplicarEfecto(obj, 'conNymora', { t: h.dur, de: p.id, enemigo });
    p.x = obj.x; p.y = obj.y;
    this.emit({ k: 'unionNymora', x: obj.x | 0, y: obj.y | 0, enemigo });
  }
  unionNymoraTick(p, dt) {
    const v = p.fx.unidaNymora, H = HABILIDADES.unionNymora, obj = this.players.get(v.obj);
    v.resta -= dt;
    if (!p.alive || !obj || !obj.alive || v.resta <= 0) { this.finUnionNymora(p, v, obj); return; }
    p.x = obj.x; p.y = obj.y; p.kbx = p.kby = 0;
    v.prox -= dt; if (v.prox > 0) return; v.prox += 0.25;
    for (const q of this.players.values()) {
      if (!q.alive || q.id === p.id || dist(q, obj) > H.radio + CONFIG.RADIO_JUGADOR) continue;
      const k = q.id === obj.id ? 1 : H.radioMitad;   // Seba r3: el unido recibe todo; los demás en el radio, la mitad
      if (this.teamOf(q.id) === this.teamOf(p.id)) this.heal(q, H.hps * 0.25 * k, p);
      else this.damage(q, H.dps * 0.25 * k, p, { tipo: 'mag', tick: true, silencioso: true, desde: obj });
    }
    for (const u of this.units) {   // también daña a las invocaciones enemigas dentro
      if (!u.alive || u.sinCuerpo || u.kind === 'muro' || this.teamOf(u.owner) === this.teamOf(p.id) || UNIDADES[u.kind]?.invulnerable || dist(u, obj) > H.radio + 10) continue;
      this.damage(u, H.dps * 0.25 * H.radioMitad, p, { tipo: 'mag', tick: true, silencioso: true, desde: obj });
    }
  }
  finUnionNymora(p, v, obj) {
    delete p.fx.unidaNymora;
    const H = HABILIDADES.unionNymora;
    if (obj) { delete obj.fx.conNymora; const a = Math.random() * TAU; p.x = obj.x + Math.cos(a) * 26; p.y = obj.y + Math.sin(a) * 26; this.clampWall(p); this.chocarRocas(p, CONFIG.RADIO_JUGADOR); }
    if (v.enemigo && obj) for (const q of this.players.values()) {   // si se unió a un enemigo: confunde a los héroes enemigos cerca
      if (!q.alive || this.teamOf(q.id) === this.teamOf(p.id) || dist(q, obj) > H.radio + CONFIG.RADIO_JUGADOR) continue;
      this.aplicarEfecto(q, 'confusoKiro', { t: H.confunde, ny: true });
    }
    this.emit({ k: 'finUnionNymora', x: p.x | 0, y: p.y | 0, enemigo: !!v.enemigo, r: H.radio });
  }
  // Ulti (Seba 01-12, V12.7): Nymora dibuja el muro mientras camina. Tiene «tinta» para 1,5 veces el largo del muro anterior; el muro sale detrás de ella
  // en tramos cortos (cada tramo es un muro de roca que nadie cruza y que frena hasta ultis). Termina al gastar la tinta, al pasar el tiempo o al volver a apretar.
  muroNymora(p, h) {
    if (p.fx.trazoNymora) { this.finTrazoNymora(p); return; }
    this.aplicarEfecto(p, 'trazoNymora', { t: h.trazo, tinta: h.largo * h.tinta, lx: p.x, ly: p.y });
    this.emit({ k: 'muroNymora', x: p.x | 0, y: p.y | 0, a: +(p.facing || 0).toFixed(2) });
  }
  tramoMuroNymora(p, x1, y1, x2, y2) {
    const h = HABILIDADES.muroNymora, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2, a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1);
    this.units.push({ id: this.nextId++, owner: p.id, esUnidad: true, alive: true, sinCuerpo: true, bloqueaProy: true, frenaUltiNymora: true, kind: 'muroRoca', hp: 1, maxHp: 0, cd: 0, t: 0, dur: h.dur, fx: {}, tipo: 4999, x: cx, y: cy, facing: a, largo: L + 2 });
    this.zones.push({ id: this.nextId++, kind: 'muroNymora', x: cx, y: cy, r: L / 2 + 1, a, w: 1, t: h.dur, total: h.dur, owner: p.id });   // w = 1: tramo dibujado (para el render)
    for (const q of this.players.values()) if (q.alive && q.id !== p.id) this.chocarRocas(q, CONFIG.RADIO_JUGADOR);
  }
  trazoNymoraTick(p) {
    const f = p.fx.trazoNymora, h = HABILIDADES.muroNymora, lag = CONFIG.RADIO_JUGADOR + 8;   // el muro queda un poco detrás de Nymora para no encerrarla
    let dx = p.x - f.lx, dy = p.y - f.ly, d = Math.hypot(dx, dy);
    while (d >= h.tramo + lag && f.tinta > 0) {
      const L = Math.min(h.tramo, f.tinta), x2 = f.lx + dx / d * L, y2 = f.ly + dy / d * L;
      this.tramoMuroNymora(p, f.lx, f.ly, x2, y2);
      f.lx = x2; f.ly = y2; f.tinta -= L;
      dx = p.x - f.lx; dy = p.y - f.ly; d = Math.hypot(dx, dy);
    }
    if (f.tinta <= 0 || f.t <= 0.02) this.finTrazoNymora(p);
  }
  finTrazoNymora(p) {
    const f = p.fx.trazoNymora; if (!f) return;
    delete p.fx.trazoNymora;
    this.emit({ k: 'finTrazoNymora', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  // ---- Zeek (Seba 01-12) — todo con nombre propio («Zeek») para no mezclarse con otros héroes
  esZeek(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'zeek'); }
  petroleoZeekDe(e) { const v = e && e.fx && e.fx.petroleoZeek; return v ? v.n : 0; }
  danoZeek(e, base, p, o) {   // golpe de habilidad de Zeek: suma 5 por carga de petróleo
    return this.damage(e, base + PASIVAS.petroleoZeek.extra * this.petroleoZeekDe(e), p, Object.assign({ tipo: 'mag' }, o || {}));
  }
  cargaPetroleoZeek(e, p) {   // pasiva: cada bola de fuego que acierta deja una carga (hasta 3)
    const P = PASIVAS.petroleoZeek, v = e.fx && e.fx.petroleoZeek, n = Math.min(P.max, (v ? v.n : 0) + 1);
    this.aplicarEfecto(e, 'petroleoZeek', { t: P.dur, n, de: p.id });
    this.emit({ k: 'petroleoZeek', x: e.x | 0, y: e.y | 0, n });
  }
  rodadaZeek(p, h) {   // hab 1: rueda envuelto en fuego hacia donde apunta
    const a = this._apunte ? this._apunte.a : this.aim(p, h.dist).a; p.facing = a;
    this.aplicarEfecto(p, 'rodadaZeek', { t: h.dist / h.vel + 0.5, a, recorre: 0 });
    this.emit({ k: 'rodadaZeekSale', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
  }
  rodadaZeekTick(p, dt) {
    const v = p.fx.rodadaZeek; if (!v) return;
    const H = HABILIDADES.rodadaZeek, R = CONFIG.RADIO_JUGADOR, ca = Math.cos(v.a), sa = Math.sin(v.a);
    const paso = Math.min(H.vel * dt, H.dist - v.recorre);
    for (const e of this.enemigos(p.id, false)) {   // choca con un enemigo: se corta, empujón y daño
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || ((e.hidden || (e.fx && e.fx.invisible)) && !(e.fx && e.fx.expuesto))) continue;
      const rr = e.esUnidad ? 10 : R, dx = e.x - p.x, dy = e.y - p.y;
      if (Math.hypot(dx, dy) <= R + rr + 6 && dx * ca + dy * sa >= -4) {
        delete p.fx.rodadaZeek;
        this.danoZeek(e, H.dano, p, { desde: p, sinEmpuje: true });
        if (e.alive) this.knock(e, p.x, p.y, H.empuje);
        this.emit({ k: 'rodadaZeekGolpe', x: e.x | 0, y: e.y | 0, a: +v.a.toFixed(2) });
        this.finRodadaZeek(p, v.a);
        return;
      }
    }
    const nx = p.x + ca * paso, ny = p.y + sa * paso, x0 = p.x, y0 = p.y;
    const pared = this.cruzaRoca(p.x, p.y, nx + ca * R, ny + sa * R);
    if (!pared) { p.x = nx; p.y = ny; this.clampWall(p); }
    v.recorre += paso; p.kbx = p.kby = 0;
    v.est = (v.est || 0) + paso; if (v.est >= 16) { v.est = 0; this.zones.push({ id: this.nextId++, kind: 'estelaZeek', x: p.x, y: p.y, r: 12, t: H.estela, total: H.estela, owner: p.id, a: v.a }); }   // Seba r2: estela de fuego (solo visual)
    if (pared || v.recorre >= H.dist - 0.5 || Math.hypot(p.x - x0, p.y - y0) < paso * 0.3) {   // fin: «choca» como contra una pared, retrocede un poco y queda detenido
      delete p.fx.rodadaZeek;
      const bx = p.x - ca * H.retro, by = p.y - sa * H.retro;
      if (!this.cruzaRoca(p.x, p.y, bx, by)) { p.x = bx; p.y = by; this.clampWall(p); }
      this.emit({ k: 'rodadaZeekChoca', id: p.id, x: p.x | 0, y: p.y | 0, a: +v.a.toFixed(2) });
      this.finRodadaZeek(p, v.a);
    }
  }
  finRodadaZeek(p, a) {   // Seba r2: al terminar la rodada, mini aturdimiento a Zeek y a los enemigos cerca
    const H = HABILIDADES.rodadaZeek;
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, p) > H.radioAturde + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
      this.aplicarEfecto(e, 'aturdido', { t: H.aturde });
    }
    this.aplicarEfecto(p, 'aturdido', { t: H.aturde });
    this.emit({ k: 'rodadaZeekAturde', x: p.x | 0, y: p.y | 0, r: H.radioAturde });
  }
  quemaZeekTick(p, dt) {   // quemadura del ulti: espera 0,5 s y luego 10 por s durante 2 s (2,5 cada 0,25 s)
    const v = p.fx.quemaZeek, H = HABILIDADES.alientoZeek; if (!v || !p.alive) return;
    if (v.espera > 0) { v.espera -= dt; return; }
    v.prox -= dt; if (v.prox > 0) return; v.prox += 0.25;
    const q = this.players.get(v.de); this.damage(p, H.quemaDps * 0.25, q || null, { tipo: 'mag', tick: true, silencioso: true, desde: p });
  }
  columnasZeek(p, h) {   // hab 2: 3 columnas de fuego en línea, una tras otra (cerca → lejos)
    const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a, own = p.id; p.facing = a;
    for (let i = 0; i < h.columnas; i++) {
      const d = 45 + i * h.separa, c = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; this.clampWall(c);
      const T = h.aviso + i * h.entre;
      const tot = T + h.quema;
      this.zones.push({ id: this.nextId++, kind: 'columnaZeek', x: c.x, y: c.y, r: h.radio, t: tot, total: tot, owner: own, sale: T, n: i, hecho: false, w: T / tot, a: i, prox: 0,   /* w: cuándo sale (para el dibujo) */
        tick: (z, dt) => {
          if (z.total - z.t < z.sale) return;
          if (z.hecho) {   // Seba r2: el fuego queda 3 s y quema a quien cruce o toque las llamas
            z.prox -= dt || 1 / 30; if (z.prox > 0) return; z.prox += 0.25; const q = this.players.get(own) || p;
            for (const e of this.enemigos(own, false)) {
              if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, z) > z.r + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
              this.damage(e, h.dps * 0.25, q, { tipo: 'mag', tick: true, silencioso: true, desde: z });
            }
            return;
          }
          z.hecho = true; z.prox = 0.25; const q = this.players.get(own) || p;
          for (const e of this.enemigos(own, false)) {
            if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, z) > z.r + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
            this.danoZeek(e, h.dano, q, { desde: z });
          }
          this.emit({ k: 'columnaZeekSale', x: z.x | 0, y: z.y | 0, r: z.r });
        } });
    }
    this.emit({ k: 'columnasZeek', id: own, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
  }
  alientoZeek(p, h) {   // ulti: se infla y respira fuego 3 s plantado; gira con el joystick
    const cerca = this.jugadoresEnemigos(p.id).filter(e => e.alive && dist(e, p) <= h.alcance + 60 && !((e.hidden || (e.fx && e.fx.invisible)) && !(e.fx && e.fx.expuesto))).sort((x, y) => dist(x, p) - dist(y, p))[0];
    const a = this._apunte ? this._apunte.a : cerca ? Math.atan2(cerca.y - p.y, cerca.x - p.x) : this.aim(p, h.alcance).a;
    p.facing = a;
    this.aplicarEfecto(p, 'alientoZeek', { t: h.dur, a, acc: 0, extra: new Set() });
    this.emit({ k: 'alientoZeekIni', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  alientoZeekTick(p, dt) {
    const f = p.fx.alientoZeek; if (!f) return;
    const H = HABILIDADES.alientoZeek, qz = this.apunteVivo(p);
    if (p.bot) { const e = this.jugadoresEnemigos(p.id).filter(e => e.alive).sort((x, y) => dist(x, p) - dist(y, p))[0]; if (e) { let d = Math.atan2(e.y - p.y, e.x - p.x) - f.a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; f.a += Math.max(-H.giro * dt, Math.min(H.giro * dt, d)); } }
    else if (qz !== null) { let d = qz - f.a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; const g = H.giro * dt; f.a += Math.max(-g, Math.min(g, d)); }
    p.facing = f.a; f.acc += dt;
    const ca = Math.cos(f.a), sa = Math.sin(f.a);
    while (f.acc >= H.cada) {
      f.acc -= H.cada;
      for (const e of this.enemigos(p.id, false)) {
        if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
        const rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR, dx = e.x - p.x, dy = e.y - p.y, t = dx * ca + dy * sa;
        if (t < 0 || t - rr > H.alcance) continue;
        const ancho = (H.ancho0 + (H.ancho1 - H.ancho0) * Math.min(1, t / H.alcance)) / 2;
        if (this.hayMuroNymora() && this.cruzaMuroNymora(p.x, p.y, e.x, e.y)) continue;   // Nymora: su muro corta el chorro (tampoco quema ni suma petróleo)
        if (Math.abs(-dx * sa + dy * ca) > ancho + rr) continue;
        const nuevo = !f.extra.has(e.id), pet = nuevo ? PASIVAS.petroleoZeek.extra * this.petroleoZeekDe(e) : 0; f.extra.add(e.id);
        if (nuevo && !e.esUnidad) this.aplicarEfecto(e, 'quemaZeek', { t: H.quema + H.quemaEspera, espera: H.quemaEspera, prox: 0, de: p.id });   // Seba (01-12): quemadura, 1 vez por enemigo por ulti   // (C) el petróleo suma una vez por enemigo en la ulti
        this.damage(e, H.dano + pet, p, { tipo: 'mag', tick: true, silencioso: true, desde: p, ulti: true });
      }
    }
  }
  dardoJuice(p, h) {   // dardo: atraviesa invocaciones; al primer héroe enemigo lo envenena
    const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a, own = p.id; p.facing = a;
    this.zones.push({ id: this.nextId++, kind: 'dardoJuice', x: p.x, y: p.y, r: h.radio, a, t: 5, total: 5, owner: own, recorre: 0, deUlti: true,
      tick: (z, dt) => {
        dt = dt || 1 / 30; const paso = h.vel * RITMO.proyectil * dt, q = this.players.get(own) || p;
        z.x += Math.cos(a) * paso; z.y += Math.sin(a) * paso; z.recorre += paso;
        if (z.recorre > h.alcance || Math.hypot(z.x, z.y) > CONFIG.RADIO_ARENA + 20) { z.t = 0; return; }
        for (const e of this.players.values()) {
          if (!e.alive || this.teamOf(e.id) === this.teamOf(own) || (e.fx && e.fx.invisible) || dist(e, z) > h.radio + CONFIG.RADIO_JUGADOR) continue;
          this.envenenaJuice(e, own);
          this.emit({ k: 'dardoJuiceGolpe', x: e.x | 0, y: e.y | 0 });
          z.t = 0; return;
        }
        if (this.as) for (const c of Object.values(this.as.cajas)) {   // Seba (19-12): la caja del Asedio recibe el dardo y le sale la nube
          if (!c.alive || c.owner === this.teamOf(own) || dist(c, z) > h.radio + CONFIG.ASEDIO.caja.r) continue;
          this.envenenaJuice(c, own); this.emit({ k: 'dardoJuiceGolpe', x: c.x | 0, y: c.y | 0 }); z.t = 0; return;
        }
      } });
    this.emit({ k: 'lanzaDardoJuice', id: own, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
  }
  // ---- Azka (Seba 28-11) — todo con nombre propio («Azka») para no mezclarse con otros héroes
  esAzka(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'azka'); }
  desenvaineAzka(p) {   // marca si este golpe sale de un desenvaine (+25%): 2 s sin atacar
    const listo = this.combatTime - (p.ultAtaqueAzka ?? -99) >= PASIVAS.desenvaineAzka.espera;
    p.desenvAzka = listo ? this.combatTime : -1; p.ultAtaqueAzka = this.combatTime;
    if (listo) this.emit({ k: 'desenvaineAzka', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  dirJoystickAzka(p) {   // hacia dónde apunta el joystick de movimiento (si está quieto: hacia donde mira)
    const i = p.input || {};
    if (Math.hypot(i.mx || 0, i.my || 0) > 0.2) return Math.atan2(i.my, i.mx);
    if (this._apunte) return this._apunte.a;
    return p.facing || 0;
  }
  corteAzka(p, a, primero) {
    const h = HABILIDADES.iaiAzka, x0 = p.x, y0 = p.y, fin = { x: x0 + Math.cos(a) * h.largo, y: y0 + Math.sin(a) * h.largo }; this.clampWall(fin); this.frenaSuelo(p, fin);
    const dx = fin.x - x0, dy = fin.y - y0, L2 = dx * dx + dy * dy || 1;
    this.desenvaineAzka(p); p.facing = a;
    let heroe = false;
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
      const t = Math.max(0, Math.min(1, ((e.x - x0) * dx + (e.y - y0) * dy) / L2));
      if (Math.hypot(e.x - (x0 + dx * t), e.y - (y0 + dy * t)) > h.ancho / 2 + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
      this.damage(e, h.dano, p, { tipo: 'fis', desde: { x: x0, y: y0 } });
      if (!e.esUnidad) { heroe = true; if (primero && e.alive) this.aplicarEfecto(e, 'brilloAzka', { t: h.ventana }); }
    }
    p.x = fin.x; p.y = fin.y; p.kbx = p.kby = 0;
    if (this.modo === 'equipos') this.chocarCamara(p);
    this.emit({ k: 'corteAzka', id: p.id, x1: x0 | 0, y1: y0 | 0, x2: p.x | 0, y2: p.y | 0, a: +a.toFixed(2), n: primero ? 1 : 2 });
    if (primero && heroe) { this.aplicarEfecto(p, 'recastAzka', { t: h.ventana }); this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'OTRO CORTE', id: p.id }); }
    if (!primero) { delete p.fx.recastAzka; for (const q of this.players.values()) if (q.fx && q.fx.brilloAzka) delete q.fx.brilloAzka; }
  }
  clonesAzka(p, h) {
    for (let k = 0; k < h.cant; k++) {
      const b = (p.facing || 0) + (k ? -1 : 1) * 1.2, q = { x: p.x + Math.cos(b) * 26, y: p.y + Math.sin(b) * 26 }; this.clampWall(q);
      const u = this.invocar(p, 'clonAzka', q.x, q.y, { vida: h.vida, dano: p.st.dano * h.basico, facing: p.facing });
      u.cd = 0.3; u.obj = null; u.t = 0;
    }
    this.emit({ k: 'clonesAzka', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  selloAzka(p, x, y) {   // sello samurái: 5 de daño cada 0,1 s y confunde, 2 s
    const H = HABILIDADES.clonesAzka, c = { x, y }, own = p.id; this.clampWall(c);
    this.zones.push({ id: this.nextId++, kind: 'selloAzka', x: c.x, y: c.y, r: H.radioSello, t: H.sello, total: H.sello, owner: own, acc: 0,
      tick: (z, dt) => {
        z.acc += dt || 1 / 30;
        const q = this.players.get(own) || p, pega = z.acc >= H.cadaSello; if (pega) z.acc -= H.cadaSello;
        for (const e of this.enemigos(own, false)) {
          if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, z) > z.r + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          if (!e.esUnidad) this.aplicarEfecto(e, 'confusoKiro', { t: 0.25, az: true });
          if (pega) this.damage(e, H.danoSello, q, { tipo: 'mag', desde: z, tick: true });
        }
      } });
    this.emit({ k: 'selloAzka', x: c.x | 0, y: c.y | 0, r: H.radioSello });
  }
  petalosAzka(p, h) {   // Campo de pétalos: pisar un pétalo trae una ilusión que corta
    const own = p.id, c = { x: p.x, y: p.y };
    const z = { id: this.nextId++, kind: 'petalosAzka', x: c.x, y: c.y, r: h.radio, t: h.dur, total: h.dur, owner: own, w: 0, deUlti: true,
      tick: (z) => {
        const q = this.players.get(own) || p;
        for (let i = 0; i < h.cant; i++) {
          if (z.w & (1 << i)) continue;
          const [ox, oy] = petaloAzka(z.id, i, z.r, z.total - z.t), px = z.x + ox, py = z.y + oy;
          for (const e of this.enemigos(own, false)) {
            if (!e.alive || e.esUnidad || Math.hypot(e.x - px, e.y - py) > h.toca + CONFIG.RADIO_JUGADOR * 0.6) continue;
            z.w |= (1 << i);
            const b = Math.atan2(e.y - py, e.x - px) || 0, x1 = e.x - Math.cos(b) * 55, y1 = e.y - Math.sin(b) * 55, x2 = e.x + Math.cos(b) * 45, y2 = e.y + Math.sin(b) * 45;
            this.emit({ k: 'ilusionAzka', x: e.x | 0, y: e.y | 0, x1: x1 | 0, y1: y1 | 0, x2: x2 | 0, y2: y2 | 0, a: +b.toFixed(2) });
            this.damage(e, h.dano, q, { tipo: 'fis', desde: { x: x1, y: y1 } });
            break;
          }
        }
      } };
    this.zones.push(z);
    this.emit({ k: 'petalosAzka', id: own, x: c.x | 0, y: c.y | 0, r: h.radio });
  }
  // ---- Pippin (Seba 27-11) — todo con nombre propio («Pippin») para no mezclarse con otros héroes
  esPippin(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'pippin'); }
  distPippin(p, alcance) {   // a dónde cae lo que lanza: el punto apuntado, o el objetivo más cercano en alcance
    if (this._apunte && Number.isFinite(this._apunte.d)) return this.distApunte(alcance);
    const am = this.aim(p, alcance); return am.t ? Math.max(40, Math.min(alcance, dist(am.t, p))) : alcance;
  }
  marcaPippin(e, p, t) { if (e && e.alive && !e.esUnidad && e.fx) this.aplicarEfecto(e, 'marcaPippin', { t, de: p.id }); }
  // Una moneda en el suelo: solo la toma su Pippin, pasando por encima
  monedaPippin(p, x, y) {
    const P = PASIVAS.monedasPippin, c = { x: x + (Math.random() - 0.5) * 24, y: y + (Math.random() - 0.5) * 16 }, own = p.id; this.clampWall(c);
    this.zones.push({ id: this.nextId++, kind: 'monedaPippin', x: c.x, y: c.y, r: 8, t: P.dura, total: P.dura, owner: own, ox: x, oy: y,
      tick: (z) => {
        const q = this.players.get(own);
        if (q && q.alive && this.esPippin(q) && dist(q, z) <= P.recoge) { q.monedasPippin = (q.monedasPippin || 0) + 1; z.t = 0; this.emit({ k: 'tomaMonedaPippin', id: own, x: z.x | 0, y: z.y | 0, n: q.monedasPippin }); }
      } });
    this.emit({ k: 'sueltaMonedaPippin', x: x | 0, y: y | 0 });
  }
  pippinTick(p, dt) {
    const H = HABILIDADES.bolsaPippin, slot = HEROES.pippin.habs.indexOf('bolsaPippin') + 1;
    if (!Number.isFinite(p.bolsaN)) p.bolsaN = H.cargas;
    if (p.bolsaN < H.cargas) {
      const pasa = this.combatTime - (p.bolsaIni || 0);
      if (pasa >= H.cd) { p.bolsaN = H.cargas; p.cd[slot] = 0; }   // vuelven las 2 bolsas (si no tiró la 2.ª, se pierde)
      else p.cd[slot] = p.bolsaN > 0 ? Math.max(0, H.entre - pasa) : Math.max(0.05, H.cd - pasa);
    }
    p.habCargas = p.habCargas || {}; p.habCargas.bolsaPippin = p.bolsaN;
    for (const u of this.units) if (u.alive && u.kind === 'clonPippin' && u.owner === p.id) {   // el Doble dura como máximo 5 s
      u.t = (u.t || 0) + dt;
      if (u.t >= u.dur || !p.alive && false) { u.alive = false; this.emit({ k: 'clonPippinSeVa', x: u.x | 0, y: u.y | 0 }); }
    }
    if (!p.alive) return;
    const e = p.fx.esperaPippin;
    if (e && e.t <= dt + 1e-6) { delete p.fx.esperaPippin; this.clonPippin(p); }
    const c = p.fx.canalPippin;
    if (c && c.t <= dt + 0.021) { delete p.fx.canalPippin; this.nuggetPippin(p, c.x, c.y); }
  }
  // Bolsa de monedas: parábola; 50 y marca; a los marcados +10, 1 s de aturdido y 1 moneda
  bolsaPippin(p, h) {
    const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a;
    const d = this.distPippin(p, h.alcance);
    const fin = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }, own = p.id; this.clampWall(fin); p.facing = a;
    this.zones.push({ id: this.nextId++, kind: 'bolsaPippin', x: fin.x, y: fin.y, ox: p.x, oy: p.y - 10, r: h.radio, t: h.vuelo, total: h.vuelo, owner: own,
      fin: (z) => {
        const q = this.players.get(own) || p;
        this.emit({ k: 'bolsaPippinCae', x: fin.x | 0, y: fin.y | 0, r: h.radio });
        for (const e of this.enemigos(own, false)) {
          if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          if (dist(e, fin) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          const marcado = !e.esUnidad && e.fx && e.fx.marcaPippin;
          this.damage(e, h.dano + (marcado ? h.extra : 0), q, { tipo: 'mag', desde: fin, sinMonedaPippin: !!marcado });
          if (marcado && e.alive) { this.aplicarEfecto(e, 'aturdido', { t: h.aturde }); this.emit({ k: 'aturdeBolsaPippin', x: e.x | 0, y: e.y | 0 }); }
          if (marcado) this.monedaPippin(q, e.x, e.y);
          this.marcaPippin(e, q, h.marca);
        }
      } });
    this.emit({ k: 'lanzaBolsaPippin', id: own, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
  }
  // Doble de oro: copia quieta (50 de vida) y Pippin invisible 1,5 s
  clonPippin(p) {
    const H = HABILIDADES.clonPippin, q = { x: p.x, y: p.y }; this.clampWall(q);
    this.invocar(p, 'clonPippin', q.x, q.y, { vida: H.vida, dur: H.dur, facing: p.facing });
    this.aplicarEfecto(p, 'invisible', { t: H.invis });
    this.emit({ k: 'clonPippin', id: p.id, x: q.x | 0, y: q.y | 0 });
  }
  castigoClonPippin(u, e) {
    const H = HABILIDADES.clonPippin, p = this.players.get(u.owner);
    this.emit({ k: 'castigoClonPippin', x: u.x | 0, y: u.y | 0, x2: e.x | 0, y2: e.y | 0 });
    if (!p) return;
    this.damage(e, H.castigo, p, { tipo: 'mag', desde: u });
    if (e.alive) { this.aplicarEfecto(e, 'aturdido', { t: H.aturde }); this.aplicarEfecto(e, 'oroPippin', { t: H.aturde }); }
    this.marcaPippin(e, p, HABILIDADES.bolsaPippin.marca);
  }
  // Pepita de oro: vuela al punto; 1 s de parálisis dorada a todo lo que esté dentro; al terminar, daño a los enemigos
  nuggetPippin(p, x, y) {
    const H = HABILIDADES.nuggetPippin, fin = { x, y }, own = p.id; this.clampWall(fin);
    this.zones.push({ id: this.nextId++, kind: 'nuggetPippin', x: fin.x, y: fin.y, ox: p.x, oy: p.y - 10, r: H.radio, t: H.vuelo, total: H.vuelo, owner: own, deUlti: true,
      fin: () => {
        const q = this.players.get(own) || p, presos = [];
        this.emit({ k: 'nuggetPippinCae', x: fin.x | 0, y: fin.y | 0, r: H.radio });
        for (const e of this.players.values()) {   // Seba: todos, incluido Pippin y sus aliados
          if (!e.alive || dist(e, fin) > H.radio + CONFIG.RADIO_JUGADOR) continue;
          this.aplicarEfecto(e, 'aturdido', { t: H.para }); this.aplicarEfecto(e, 'oroPippin', { t: H.para });
          if (this.teamOf(e.id) !== this.teamOf(own)) presos.push(e);
        }
        for (const u of this.units) {   // invocaciones, torretas, etc.
          if (!u.alive || u.kind === 'muroRoca' || u.kind === 'muro' || u.kind === 'arenaEstepa' || u.kind === 'monedaPippin' || dist(u, fin) > H.radio + 10) continue;
          this.aplicarEfecto(u, 'aturdido', { t: H.para }); u.oroPippin = this.combatTime + H.para;
          if (this.teamOf(u.owner) !== this.teamOf(own) && !UNIDADES[u.kind]?.invulnerable) presos.push(u);
        }
        this.zones.push({ id: this.nextId++, kind: 'paraPippin', x: fin.x, y: fin.y, r: H.radio, t: H.para, total: H.para, owner: own,
          fin: () => {
            const q2 = this.players.get(own) || q, dn = H.dano + H.porMoneda * (q2.monedasPippin || 0);
            this.emit({ k: 'rompeOroPippin', x: fin.x | 0, y: fin.y | 0, r: H.radio, n: Math.round(dn) });
            for (const e of presos) if (e.alive) { this.damage(e, dn, q2, { tipo: 'mag', desde: fin }); this.marcaPippin(e, q2, HABILIDADES.bolsaPippin.marca); }   // (además, damage suma el +1 por moneda de la pasiva)
          } });
      } });
    this.emit({ k: 'lanzaNuggetPippin', id: own, x: p.x | 0, y: p.y | 0 });
  }
  // ---- Hazak (Seba 27-11) — todo con nombre propio («Hazak») para no mezclarse con otros héroes
  esHazak(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'hazak'); }
  furiaSumaHazak(p, n) {
    const H = HABILIDADES.furiaHazak, antes = p.medHazak || 0;
    p.medHazak = Math.min(H.medidor, antes + n); p.medHazakT = 0;
    if (antes < H.medidor && p.medHazak >= H.medidor) this.emit({ k: 'furiaListaHazak', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  hazakTick(p, dt) {
    const H = HABILIDADES.furiaHazak;
    p.medHazakT = (p.medHazakT || 0) + dt;
    if (p.medHazakT > H.espera && (p.medHazak || 0) < H.medidor) p.medHazak = Math.max(0, (p.medHazak || 0) - H.baja * dt);   // (C) baja si no daña; llena, se queda lista
    const f = p.fx.giroHazak;
    if (f) {
      const G = HABILIDADES.giroHazak;
      f.prox -= dt;
      if (f.prox <= 0) {
        f.prox += G.cada;
        let n = 0;
        for (const e of this.enemigos(p.id, false)) {
          if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          if (dist(e, p) > G.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          this.damage(e, G.dano, p, { tipo: 'fis', desde: p }); n++;
          this.emit({ k: 'tajoGiroHazak', x: e.x | 0, y: e.y | 0 });
        }
        const sube = Math.min(n * G.extiende, G.maxExtra - f.extra);   // Seba: cada golpe a un enemigo alarga 0,5 s, hasta +2 s
        if (sube > 0) { f.extra += sube; f.t += sube; }
      }
    }
  }
  // Ruedas de sangre: dos cimitarras en paralelo que van y vuelven a Hazak
  cimitarrasHazak(p, h) {
    const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a, own = p.id, x0 = p.x, y0 = p.y;
    const dIda = this._apunte && Number.isFinite(this._apunte.d) ? this.distApunte(h.alcance) : h.alcance;
    p.facing = a;
    for (const lado of [-1, 1]) {
      const ox = Math.cos(a + Math.PI / 2) * h.sep * lado, oy = Math.sin(a + Math.PI / 2) * h.sep * lado, ya = new Set();
      const z = { id: this.nextId++, kind: 'cimitarraHazak', x: x0 + ox, y: y0 + oy, r: h.radio, t: 8, total: 8, a, owner: own, w: lado, ox: x0, oy: y0, ida: true, recorre: 0, tope: dIda, deUlti: true,
        tick: (z, dt) => {
          const q = this.players.get(own);
          if (!q || !q.alive) { z.t = 0; return; }
          dt = dt || 1 / 30;
          if (z.ida) {
            const paso = h.vel * RITMO.proyectil * dt;
            z.x += Math.cos(a) * paso; z.y += Math.sin(a) * paso; z.recorre += paso;
            if (z.recorre >= z.tope || Math.hypot(z.x, z.y) > CONFIG.RADIO_ARENA + 30) { z.ida = false; z.w = lado * 2; }
          } else {
            const dx = q.x + Math.cos(a + Math.PI / 2) * h.sep * lado * 0.4 - z.x, dy = q.y + Math.sin(a + Math.PI / 2) * h.sep * lado * 0.4 - z.y, d = Math.hypot(dx, dy), paso = h.vuelta * RITMO.proyectil * dt;
            z.a = Math.atan2(dy, dx);
            if (d <= paso + 8) { z.t = 0; this.emit({ k: 'atrapaHazak', id: own, x: q.x | 0, y: q.y | 0 }); return; }   // vuelve a la mano
            z.x += dx / d * paso; z.y += dy / d * paso;
          }
          for (const e of this.enemigos(own, false)) {
            if (ya.has(e) || !e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
            if (dist(e, z) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
            ya.add(e);   // (C) cada cimitarra golpea una vez a cada enemigo
            if (z.ida && !e.esUnidad) z.tope = Math.min(z.tope, z.recorre + h.pasa);   // Seba: tras tocar a un héroe sigue un poco y vuelve
            this.emit({ k: 'golpeCimitarraHazak', x: e.x | 0, y: e.y | 0 });
            this.damage(e, h.dano, q, { tipo: 'fis', desde: z });
            if (e.alive && !e.esUnidad && e.hp < e.st.vidaMax * h.ejecuta && !(e.fx && e.fx.furiaHazak)) {   // Seba: ejecuta bajo el 33% (C: después del golpe)
              this.emit({ k: 'ejecutaHazak', id: own, x: e.x | 0, y: e.y | 0 });
              this.damage(e, e.hp + 999, q, { tipo: 'fis', desde: z, ejecucion: true });
            }
            if (!e.esUnidad && !e.alive) {   // cada ejecución (o muerte por la cimitarra): −3 s de recarga y furia llena
              const slot = HEROES.hazak.habs.indexOf('cimitarrasHazak') + 1;
              q.cd[slot] = Math.max(0, (q.cd[slot] || 0) - h.bajaCd);
              this.furiaSumaHazak(q, HABILIDADES.furiaHazak.medidor);
              this.emit({ k: 'txt', x: q.x | 0, y: q.y | 0, s: 'EJECUCION -' + h.bajaCd + ' S', id: q.id });
            }
          }
        } };
      this.zones.push(z);
    }
    this.emit({ k: 'lanzaCimitarrasHazak', id: own, x: x0 | 0, y: y0 | 0, a: +a.toFixed(2) });
  }
  // Último aliento: al morir, 25 de daño alrededor
  estallidoHazak(p) {
    const P = PASIVAS.estallidoHazak;
    this.emit({ k: 'estallidoHazak', x: p.x | 0, y: p.y | 0, r: P.radio });
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
      if (dist(e, p) <= P.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) this.damage(e, P.dano, p, { tipo: 'fis', desde: p });
    }
  }
  // ---- Eliza (Seba 26-11) — todo con nombre propio («Eliza») para no mezclarse con otros héroes
  esEliza(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'eliza'); }
  // Lluvia de estrellas: 3 orbes en fila; el mismo enemigo recibe 40, 50, 60
  estrellasEliza(p, h) {
    const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a, t0 = this._apunte ? null : this.target(p, h.alcance);
    const d = Math.max(h.sep, Math.min(h.alcance, this._apunte ? this.distApunte(h.alcance) : t0 ? dist(t0, p) : h.alcance * 0.7));
    const golpes = new Map(), own = p.id;
    for (let i = 0; i < h.n; i++) {
      const dd = d + (i - 1) * h.sep, pt = { x: p.x + Math.cos(a) * dd, y: p.y + Math.sin(a) * dd }; this.clampWall(pt);
      const t = h.caida + i * h.cada;
      this.zones.push({ id: this.nextId++, kind: 'estrellaEliza', x: pt.x, y: pt.y, r: h.radio, t, total: t, owner: own, w: i,
        fin: (z) => {
          const q = this.players.get(own) || p;
          this.emit({ k: 'caeEstrellaEliza', x: z.x | 0, y: z.y | 0, r: h.radio });
          for (const e of this.enemigos(own, false)) {
            if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
            if (dist(e, z) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
            const n = golpes.get(e) || 0; golpes.set(e, n + 1);
            this.damage(e, h.dano + h.extra * n, q, { tipo: 'mag', desde: z });
          }
        } });
    }
  }
  // Noche estrellada: estrella que cae donde acertó el 4.º básico (puede fallar)
  estrellaPasivaEliza(p, x, y) {
    const P = PASIVAS.estrelladaEliza, own = p.id, c = { x, y }; this.clampWall(c);
    this.zones.push({ id: this.nextId++, kind: 'estrellaEliza', x: c.x, y: c.y, r: P.radio, t: P.demora, total: P.demora, owner: own, w: 9,
      fin: (z) => {
        const q = this.players.get(own) || p;
        this.emit({ k: 'caeEstrellaEliza', x: z.x | 0, y: z.y | 0, r: P.radio });
        for (const e of this.enemigos(own, false)) {
          if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          if (dist(e, z) > P.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          this.damage(e, P.dano, q, { tipo: 'mag', desde: z });
        }
      } });
  }
  // Bumerán estelar: cruza el mapa; aturde y daña a cada enemigo una vez, más fuerte cuanto más lejos
  bumeranEliza(p, h) {
    const a = this._apunte ? this._apunte.a : this.aim(p, 600).a, own = p.id, x0 = p.x, y0 = p.y, ya = new Set();
    const v = h.vel * RITMO.proyectil;
    const z = { id: this.nextId++, kind: 'bumeranEliza', x: x0, y: y0, r: h.radio, t: 30, total: 30, a, owner: own, w: 0, ox: x0, oy: y0,
      tick: (z, dt) => {
        const paso = v * (dt || 1 / 30), nx = z.x + Math.cos(a) * paso, ny = z.y + Math.sin(a) * paso;
        // Seba (26-11): el bumerán se frena en los muros (Aldor: cualquier muro; Maidas: muro enemigo, que recibe el golpe)
        const fa = this.frenaMuroAldor({ x: z.x, y: z.y }, nx, ny);
        if (fa) { z.x = fa.x; z.y = fa.y; z.t = 0; this.emit({ k: 'golpeBumeranEliza', x: fa.x | 0, y: fa.y | 0, n: 0 }); return; }
        const mm = this.enemigos(own, true).find(m => m.alive && m.kind === 'muro' && dist(m, { x: nx, y: ny }) <= h.radio + 12);
        if (mm) { const k0 = Math.min(1, Math.hypot(z.x - x0, z.y - y0) / h.escala); this.damage(mm, h.danoIni + (h.danoFin - h.danoIni) * k0, this.players.get(own) || p, { tipo: 'mag', desde: z }); z.t = 0; this.emit({ k: 'golpeBumeranEliza', x: mm.x | 0, y: mm.y | 0, n: 0 }); return; }
        z.x = nx; z.y = ny;
        const viaje = Math.hypot(z.x - x0, z.y - y0), k = Math.min(1, viaje / h.escala); z.w = +k.toFixed(2); z.r = h.radio * (1 + h.crece * k);
        const q = this.players.get(own) || p;
        for (const e of this.enemigos(own, false)) {
          if (ya.has(e) || !e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          if (dist(e, z) > h.radio * (1 + h.crece * z.w) + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;   // Seba (26-11): crece a medida que viaja
          ya.add(e);
          const dn = h.danoIni + (h.danoFin - h.danoIni) * k, st = h.aturdeIni + (h.aturdeFin - h.aturdeIni) * k;
          this.emit({ k: 'golpeBumeranEliza', x: e.x | 0, y: e.y | 0, n: Math.round(dn) });
          this.damage(e, dn, q, { tipo: 'mag', desde: z });
          if (e.alive) this.aplicarEfecto(e, 'aturdido', { t: +st.toFixed(2) });
        }
        if (Math.hypot(z.x, z.y) > CONFIG.RADIO_ARENA + 40) z.t = 0;   // al cruzar el mapa desaparece
      } };
    this.zones.push(z);
    this.emit({ k: 'lanzaBumeranEliza', id: own, x: x0 | 0, y: y0 | 0, a: +a.toFixed(2) });
  }
  // Manto de la noche: invisibilidad y +25 al siguiente ataque o habilidad, para Eliza y aliados cercanos
  nocheEliza(p, h) {
    const lista = [...this.players.values()].filter(q => q.alive && (q === p || (this.teamOf(q.id) === this.teamOf(p.id) && dist(q, p) <= h.radio + CONFIG.RADIO_JUGADOR)));
    for (const q of lista) {
      this.aplicarEfecto(q, 'invisible', { t: h.invis });
      this.aplicarEfecto(q, 'buffEliza', { t: h.buffDur });
      this.emit({ k: 'mantoEliza', x: q.x | 0, y: q.y | 0 });
    }
    this.emit({ k: 'nocheEliza', x: p.x | 0, y: p.y | 0, r: h.radio });
  }
  // ---- Argus (Seba 25-11) — todo con nombre propio («Argus») para no mezclarse con otros héroes
  esArgus(p) { return !!(p && !p.esUnidad && p.build && p.build.heroe === 'argus'); }
  manaArgus(p) { if (!Number.isFinite(p.argusMana)) p.argusMana = HABILIDADES.bolaArgus.mana; return p.argusMana; }
  // Salto rúnico: blink hacia donde se mueve (joystick de movimiento) y 10 runas en todas las direcciones
  saltoArgus(p, h) {
    const mx = p.input?.mx || 0, my = p.input?.my || 0, a = Math.hypot(mx, my) > 0.1 ? Math.atan2(my, mx) : p.facing;
    const x0 = p.x, y0 = p.y;
    p.x += Math.cos(a) * h.dist; p.y += Math.sin(a) * h.dist; this.clampWall(p);   // blink: atraviesa muros
    p.facing = a;
    this.emit({ k: 'saltoArgusSale', x: x0 | 0, y: y0 | 0 });
    this.emit({ k: 'saltoArgusLlega', id: p.id, x: p.x | 0, y: p.y | 0 });
    for (let i = 0; i < h.runas; i++) this.spawnProj(p, a + i * TAU / h.runas, { vel: h.vel, alcance: h.alcance, radio: 5, dmg: h.dano, tipo: 'mag', spr: 'runaSaltoArgus' });
  }
  // Rayo rúnico: sigue el apuntado, se frena en el primer enemigo, 2 de daño cada 0,1 s
  rayoArgusTick(p, dt) {
    const f = p.fx.rayoArgus, H = HABILIDADES.rayoArgus;
    // Seba (26-11): el rayo se gira con el joystick de movimiento (izquierdo), a 6 rad/s; los bots apuntan directo
    const qr = this.apunteVivo(p);   // Seba (27-12): en PC, con el mouse
    if (p.bot) { if (Number.isFinite(p.input?.a)) f.a = p.input.a; }
    else if (qr !== null) {
      let d = qr - f.a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      const gmax = H.giro * dt; f.a += Math.max(-gmax, Math.min(gmax, d));
    }
    p.facing = f.a;
    const ca = Math.cos(f.a), sa = Math.sin(f.a);
    // Seba (01-12, V12.3): el rayo atraviesa enemigos (no muros) y daña a todos los que toca; 10 al tocar a cada uno por primera vez en cada activación (5 s por enemigo)
    let bt = H.alcance;
    if (this.muroEntre(p.id, p.x, p.y, p.x + ca * H.alcance, p.y + sa * H.alcance)) { const w = this.puntoAntesMuro(p.id, p.x, p.y, ca * H.alcance, sa * H.alcance); bt = Math.max(0, Math.hypot(w.x - p.x, w.y - p.y) - 2); }
    bt = Math.min(bt, this.largoHastaMuroNymora(p.x, p.y, f.a, H.alcance));   // Nymora: el rayo se corta en su muro
    const tocados = [];
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
      if ((e.hidden || (e.fx && e.fx.invisible)) && !(e.fx && e.fx.expuesto)) continue;
      const rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR, dx = e.x - p.x, dy = e.y - p.y, t = dx * ca + dy * sa;
      if (t < 0 || t - rr > bt) continue;
      if (Math.abs(-dx * sa + dy * ca) > rr + 4) continue;
      tocados.push(e);
    }
    f.len = bt;
    if (!f.ini) f.ini = new Set();
    if (!p.argusIniT) p.argusIniT = {};
    for (const e of tocados) {
      if (f.ini.has(e.id)) continue;
      f.ini.add(e.id);   // una vez por activación, aunque el rayo siga encima más de 5 s
      if (this.combatTime >= (p.argusIniT[e.id] ?? -99)) { p.argusIniT[e.id] = this.combatTime + (H.iniCd || 5); this.damage(e, H.danoIni || 10, p, { tipo: 'mag', desde: p }); this.emit({ k: 'chispaRayoArgus', x: e.x | 0, y: e.y | 0 }); }
    }
    f.acc += dt; f.chispa = (f.chispa || 0) + dt;
    while (f.acc >= H.cada) { f.acc -= H.cada; for (const e of tocados) if (e.alive) this.damage(e, H.dano, p, { tipo: 'mag', desde: p }); }
    if (tocados.length && f.chispa >= 0.3) { f.chispa = 0; for (const e of tocados.slice(0, 3)) this.emit({ k: 'chispaRayoArgus', x: e.x | 0, y: e.y | 0 }); }   // descarga visible en los enemigos
    p.argusMana = Math.max(0, this.manaArgus(p) - H.manaSeg * dt);   // Seba (26-11): el rayo gasta maná
    if (p.argusMana <= 0) { delete p.fx.rayoArgus; this.emit({ k: 'rayoArgusFin', id: p.id }); this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'SIN MANA', id: p.id }); }
  }
  // Bola rúnica: viaja al punto gastando maná por distancia; daña a cada enemigo cada vez que lo atraviesa
  bolaArgusTick(p, dt) {
    const f = p.fx.bolaArgus, H = HABILIDADES.bolaArgus;
    // Seba (26-11): la bola se dirige con el joystick de movimiento (gira a H.giro rad/s); sin joystick sigue derecho. Los bots usan input.a
    const mx = p.input?.mx || 0, my = p.input?.my || 0;
    const quiere = p.bot ? (Number.isFinite(p.input?.a) ? p.input.a : null) : Math.hypot(mx, my) > 0.2 ? Math.atan2(my, mx) : this.apunteVivo(p);   // Seba (27-12): en PC también sigue al mouse; WASD manda si está apretado
    if (quiere !== null) { let d = quiere - f.a; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; const gm = H.giro * dt; f.a += Math.max(-gm, Math.min(gm, d)); }
    const paso = Math.min(H.vel * RITMO.movimiento * dt, this.manaArgus(p) * H.porDist);
    p.x += Math.cos(f.a) * paso; p.y += Math.sin(f.a) * paso; this.clampWall(p); p.facing = f.a; f.vuelo = (f.vuelo || 0) + dt;
    p.argusMana = Math.max(0, p.argusMana - paso / H.porDist); f.rec = (f.rec || 0) + paso;
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
      const toca = dist(e, p) <= (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR) + 14;
      if (toca && !f.toca.has(e)) { f.toca.add(e); f.golpes = (f.golpes || 0) + 1; const dn = H.danoBase + H.danoSuma * Math.floor((f.vuelo || 0) / H.danoCada + 1e-6); /* Seba (26-11 tarde): por tiempo de vuelo */ this.emit({ k: 'golpeBolaArgus', x: e.x | 0, y: e.y | 0, n: Math.round(dn) }); this.damage(e, dn, p, { tipo: 'mag', ulti: true, desde: p }); }   // Seba (26-11): crece con la distancia recorrida
      else if (!toca) f.toca.delete(e);
    }
    if (p.argusMana <= 0.01) { delete p.fx.bolaArgus; this.emit({ k: 'bolaArgusFin', id: p.id, x: p.x | 0, y: p.y | 0 }); }
  }
  // Restos de maná (Seba 26-11): el héroe enemigo que muere deja una recarga de maná para cada Argus rival
  dejaManaArgus(p) {
    if (!p || p.esUnidad) return;
    const P = PASIVAS.ecoArgus;
    for (const q of this.players.values()) {
      if (!this.esArgus(q) || q === p || this.teamOf(q.id) === this.teamOf(p.id)) continue;
      this.zones.push({ id: this.nextId++, kind: 'manaArgus', x: p.x, y: p.y, r: 12, t: P.dura, total: P.dura, owner: q.id, mana: P.mana });
    }
  }
  // Argus toma la recarga al pasar por encima (caminando, saltando o en la bola): se revisa el tramo recorrido desde el último cuadro
  tomaManaArgus(p) {
    const x0 = Number.isFinite(p._argX) ? p._argX : p.x, y0 = Number.isFinite(p._argY) ? p._argY : p.y;
    p._argX = p.x; p._argY = p.y;
    for (const z of this.zones) {
      if (z.kind !== 'manaArgus' || z.owner !== p.id || z.t <= 0) continue;
      const dx = p.x - x0, dy = p.y - y0, L2 = dx * dx + dy * dy, k = L2 > 0 ? Math.max(0, Math.min(1, ((z.x - x0) * dx + (z.y - y0) * dy) / L2)) : 0;
      if (Math.hypot(z.x - (x0 + dx * k), z.y - (y0 + dy * k)) > CONFIG.RADIO_JUGADOR + 10) continue;
      z.t = 0; p.argusMana = Math.min(HABILIDADES.bolaArgus.mana, this.manaArgus(p) + z.mana);
      this.emit({ k: 'tomaManaArgus', x: z.x | 0, y: z.y | 0, id: p.id, n: z.mana });
    }
  }
  // ---- Kaio (Seba 23-11)
  // Pasiva: ciclo de 20 s — 5 s +5% vel, 5 s nada, 5 s +5% daño, 5 s nada. 0 = nada, 1 = velocidad, 2 = daño
  kaioPas(p) {
    if (HEROES[p.build?.heroe]?.pasiva !== 'ritmoKaio' || !p.alive) return 0;
    const f = Math.floor((p.kaioT || 0) / PASIVAS.ritmoKaio.cada) % 4;
    return f === 0 ? 1 : f === 2 ? 2 : 0;
  }
  // Imbuir energía: al terminar, descarga que frena a los enemigos cercanos
  choqueKaio(p) {
    const H = HABILIDADES.energiaKaio;
    this.emit({ k: 'choqueKaio', x: p.x | 0, y: p.y | 0, r: H.radio });
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
      if (dist(e, p) > H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
      this.aplicarEfecto(e, 'slow', { t: H.lentoDur, mult: 1 - H.lento, k: 'choqueKaio' });
      if (e.fx) e.fx.chocadoKaio = { t: H.lentoDur };
      this.emit({ k: 'rayoKaio', x: p.x | 0, y: p.y | 0, x2: e.x | 0, y2: e.y | 0 });
    }
  }
  // Ráfaga de puños: estalla la energía acumulada (20 × golpes potenciados recibidos)
  detonaKaio(p, f) {
    if (!f || f.hecho) return; f.hecho = true;
    const H = HABILIDADES.golpesKaio;
    for (const [e, n] of f.hits) {
      if (!e.alive || n <= 0) continue;
      this.emit({ k: 'estallaKaio', x: e.x | 0, y: e.y | 0, n });
      this.damage(e, H.final * n, p, { tipo: 'mag', desde: e });
    }
  }
  // Gancho K.O.: tras canalizar, avanza un poco y suelta el gancho hacia adelante y arriba
  ganchoKaio(p, f) {
    const H = HABILIDADES.koKaio, a = f.a, c = { x: f.px, y: f.py }; this.clampWall(c);   // Seba (24-11): el golpe cae en el punto apuntado
    const p0 = { x: p.x, y: p.y }, av = Math.min(H.avance, Math.max(0, f.d - H.radioGolpe));
    p.x += Math.cos(a) * av; p.y += Math.sin(a) * av; this.clampWall(p);
    p.facing = a;
    this.aplicarEfecto(p, 'ganchoKaio', { t: 0.5, a, d: dist(p, c) });
    this.emit({ k: 'ganchoKaio', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2), r: H.radioGolpe, d: Math.round(dist(p, c)), cx: c.x | 0, cy: c.y | 0, x0: p0.x | 0, y0: p0.y | 0 });
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
      const rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR;
      if (dist(e, c) > H.radioGolpe + rr) continue;
      const max = e.esUnidad ? e.maxHp : e.st.vidaMax;
      this.damage(e, max * H.pct, p, { tipo: 'mag', pct: true, ulti: true, desde: p });
      if (e.alive) this.knock(e, p.x, p.y, 60);
      this.emit({ k: 'koKaio', x: e.x | 0, y: e.y | 0 });
    }
  }
  // ---- Bipper (Seba 23-11)
  // Cambia de forma: mago = true (a pie, 100 de vida) / false (robot con toda su vida)
  formaBipper(p, mago) {
    const base = statsDe(p.build), h = HEROES.bipper;
    if (mago) {
      const m = h.mago, k = base.vidaMax / h.vida;
      p.st = { ...base, vidaMax: Math.round(m.vida * k), dano: m.dano * k, recarga: Math.round(m.recarga * RITMO.recarga * 100) / 100, velocidad: Math.round(m.velocidad * RITMO.movimiento), ataque: m.ataque };
      p.bp = { mago: true, n: 0 };
      p.hp = p.st.vidaMax;
      p.cargas = Math.min(p.cargas, cargasMax(p));
    } else {
      p.st = base; p.bp = null; p.hp = p.st.vidaMax;
    }
    this.metaDirty = true;
  }
  // El robot se rompe (sin explotar): Bipper sigue a pie
  rompeRobot(p) {
    this.emit({ k: 'robotRoto', id: p.id, x: p.x | 0, y: p.y | 0, a: +p.facing.toFixed(2) });
    this.formaBipper(p, true);
    this.aplicarEfecto(p, 'saltoBipper', { t: 0.4 });
  }
  // A pie: cada chispa que acierta suma un golpe (9 = robot listo)
  golpeMagoBipper(p) {
    if (!p || !p.bp || !p.bp.mago) return;
    const H = HABILIDADES.robotBipper;
    if (p.bp.n < H.golpesVolver) { p.bp.n++; if (p.bp.n === H.golpesVolver) this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'ROBOT LISTO', id: p.id }); }
  }
  recuperaRobot(p) {
    this.formaBipper(p, false);
    this.emit({ k: 'vuelveRobot', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  // Misiles buscadores: uno por enemigo (los más cercanos); el que sobra sale recto y se pierde fuera del mapa
  lanzarMisiles(p) {
    const H = HABILIDADES.misilesBipper;
    const vis = (e) => e.alive && e.kind !== 'muro' && !(e.esUnidad && UNIDADES[e.kind]?.invulnerable) && !((e.hidden || (e.fx && e.fx.invisible)) && !(e.fx && e.fx.expuesto));
    let obj = this.jugadoresEnemigos(p.id).filter(vis).sort((a, b) => dist(a, p) - dist(b, p));
    if (!obj.length) obj = this.enemigos(p.id, false).filter(e => e.esUnidad && vis(e)).sort((a, b) => dist(a, p) - dist(b, p));
    const a0 = this._apunte ? this._apunte.a : obj.length ? Math.atan2(obj[0].y - p.y, obj[0].x - p.x) : p.facing;
    const salva = { n: 0 };   // Seba (25-11, V10.5): si los 2 cohetes alcanzan a su objetivo, la recarga baja a 1 s
    for (let i = 0; i < H.misiles; i++) {
      const t = obj[i] || null, lado = i % 2 ? 1 : -1;
      const a = t ? Math.atan2(t.y - p.y, t.x - p.x) + lado * 1.1 : a0 + lado * 0.15;   // salen abiertos y giran hacia su presa
      this.spawnProj(p, a, { vel: H.vel, alcance: 1e9, radio: 6, dmg: H.dano, tipo: 'mag', spr: 'misilBipper' });
      const pr = this.projectiles[this.projectiles.length - 1];
      pr.misil = { obj: t, e: 0, salva };
    }
    this.emit({ k: 'misilesBipper', id: p.id, x: p.x | 0, y: p.y | 0 });
  }
  misilBipper(pr, dt) {
    const M = pr.misil, H = HABILIDADES.misilesBipper, own = this.players.get(pr.owner), t = M.obj;
    M.e += dt;
    const v = Math.hypot(pr.vx, pr.vy) * (M.e < 0.6 ? 1 + dt * 0.8 : 1);
    let cur = Math.atan2(pr.vy, pr.vx);
    if (t && t.alive) {
      const quiere = Math.atan2(t.y - pr.y, t.x - pr.x);
      let d = quiere - cur; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
      const g = H.giro * (1 + M.e) * dt; cur += Math.max(-g, Math.min(g, d));
    }
    pr.vx = Math.cos(cur) * v; pr.vy = Math.sin(cur) * v;
    if (this.muroEntre(pr.owner, pr.x, pr.y, pr.x + pr.vx * dt, pr.y + pr.vy * dt)) { pr.dead = true; this.emit({ k: 'boom', x: pr.x | 0, y: pr.y | 0, r: 14, c: 'fuego' }); return; }   // V10.7: los muros lo frenan
    pr.x += pr.vx * dt; pr.y += pr.vy * dt;
    if (t && t.alive && dist(t, pr) <= (t.esUnidad ? 12 : CONFIG.RADIO_JUGADOR) + pr.radio) {
      pr.dead = true;
      this.emit({ k: 'boom', x: pr.x | 0, y: pr.y | 0, r: 18, c: 'fuego' });
      this.damage(t, pr.dmg, own || null, { tipo: 'mag', desde: pr });
      if (M.salva && ++M.salva.n >= H.misiles && own) {   // los dos acertaron: recarga a 1 s
        const sl = HEROES.bipper.habs.indexOf('misilesBipper') + 1;
        if (sl > 0 && own.cd[sl] > H.recargaAcierto) { own.cd[sl] = H.recargaAcierto; this.emit({ k: 'txt', x: own.x | 0, y: own.y | 0, s: '↻', id: own.id }); }
      }
      if (H.cura > 0 && !t.alive && !t.esUnidad && own && own.alive) { this.heal(own, H.cura, own); this.emit({ k: 'heal', x: own.x | 0, y: own.y | 0 }); this.emit({ k: 'txt', x: own.x | 0, y: own.y | 0, s: `+${H.cura}`, id: own.id }); }
      return;
    }
    if (t && !t.alive) M.obj = null;
    if (Math.hypot(pr.x, pr.y) > CONFIG.RADIO_ARENA + 160 || M.e > 12) pr.dead = true;   // se va del mapa
  }
  // Sobrecarga: el robot camina 4 pasos, se sobrecarga y explota; suelta 4 piezas que estallan después
  robotSobrecarga(p, a) {
    const H = HABILIDADES.robotBipper, x0 = p.x, y0 = p.y, total = H.andar + H.sobrecarga, own = p.id;
    const z = { id: this.nextId++, kind: 'robotBipper', x: x0, y: y0, r: H.radio, t: total, total, a, owner: own, ox: x0, oy: y0, w: 0,
      tick: (z) => {
        const el = total - z.t, k = Math.min(1, el / H.andar);
        const pt = { x: x0 + Math.cos(a) * H.pasos * H.paso * k, y: y0 + Math.sin(a) * H.pasos * H.paso * k }; this.clampWall(pt);
        z.x = pt.x; z.y = pt.y; z.w = el >= H.andar ? 1 : 0;
      },
      fin: (z) => {
        const q = this.players.get(own) || p;
        this.emit({ k: 'boomRobot', x: z.x | 0, y: z.y | 0, r: H.radio });
        this.estallaBipper(q, z.x, z.y, H.radio, H.dano, H.lento, H.lentoDur);
        for (let i = 0; i < H.piezas; i++) {
          const b = a + Math.PI / 4 + i * Math.PI / 2, px = { x: z.x + Math.cos(b) * H.piezaVuela, y: z.y + Math.sin(b) * H.piezaVuela }; this.clampWall(px);
          this.zones.push({ id: this.nextId++, kind: 'piezaBipper', x: px.x, y: px.y, r: H.piezaRadio, t: H.piezaRetraso, total: H.piezaRetraso, a: b, w: i, owner: own, ox: z.x, oy: z.y,
            fin: (zz) => { this.emit({ k: 'boomPieza', x: zz.x | 0, y: zz.y | 0, r: H.piezaRadio }); this.estallaBipper(q, zz.x, zz.y, H.piezaRadio, H.dano / 2, H.lento, H.lentoDur / 2); } });
        }
      } };
    this.zones.push(z);
  }
  estallaBipper(p, x, y, r, dano, lento, dur) {
    const c = { x, y };
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
      if (dist(e, c) > r + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
      this.damage(e, dano, p, { tipo: 'mag', ulti: true, desde: c });
      if (e.alive) this.aplicarEfecto(e, 'slow', { t: dur, mult: 1 - lento, k: 'robotBipper' });
    }
  }
  // Antena: buff de recarga para Bipper dentro y +10% de daño recibido a enemigos bajo el 33%
  antenaBipper(p, x, y) {
    const H = HABILIDADES.antenaBipper, own = p.id;
    for (const z of this.zones) if (z.kind === 'antenaBipper' && z.owner === own) z.t = Math.min(z.t, 0.01);   // una antena a la vez
    this.zones.push({ id: this.nextId++, kind: 'antenaBipper', x, y, r: H.radio, t: H.dur, total: H.dur, owner: own,
      tick: (z) => {
        const q = this.players.get(own);
        if (q && q.alive && dist(q, z) <= H.radio) this.aplicarEfecto(q, 'antenaBuff', { t: 0.2 });
        for (const e of this.enemigos(own, false)) {
          if (!e.alive || e.kind === 'muro' || !e.fx) continue;
          if (dist(e, z) > H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          const max = e.esUnidad ? e.maxHp : e.st.vidaMax;
          if (e.hp < max * H.bajo) this.aplicarEfecto(e, 'vulnAntena', { t: 0.2 });
        }
      } });
    this.emit({ k: 'antenaBipper', x: x | 0, y: y | 0, r: H.radio });
  }
  // Ann: ¿el paraguas abierto de un enemigo frena este proyectil? (los de ultis pasan)
  paraguasBloquea(pr) {
    if (pr.deUlti) return false;
    const H = HABILIDADES.paraguasAnn;
    for (const q of this.players.values()) {
      const f = q.fx && q.fx.paraguasAnn; if (!f || !q.alive || this.teamOf(q.id) === this.teamOf(pr.owner)) continue;
      // la cúpula está delante de Ann, al final del mango
      const dx = pr.x - q.x, dy = pr.y - q.y, ca = Math.cos(f.a), sa = Math.sin(f.a), u = dx * ca + dy * sa, v = -dx * sa + dy * ca, r = pr.radio || 4;
      if (u < H.mango * 0.5 - r || u > H.mango + H.radio * 0.7 + r || Math.abs(v) > H.radio + r) continue;
      return true;
    }
    return false;
  }
  // Seba (22-11): habilidades que se pueden volver a apretar (no se muestran en recarga hasta que ya no se pueda)
  recastMask(p) {
    if (!p.build) return 0;
    const habs = habilidadesDe(p.build), f = p.fx || {};
    let m = 0;
    for (let i = 0; i < 3; i++) {
      const k = habs[i]; let si = false;
      if (k === 'halconZinro') si = !!(p.halconZ && !p.halconZ.done);
      else if (k === 'trampasZinro') si = !!(p.trampasZ && p.trampasZ.quedan > 0);
      else if (k === 'hundidoSmok') si = !!f.hundidoSmok;
      else if (k === 'tunelIkik') si = !!f.tunelIkik;
      else if (k === 'corteReuk') si = !!f.conoReuk;
      else if (k === 'orbeHamsa') si = !!(p.orbeHamsa && this.zones.includes(p.orbeHamsa));   // Hamsa: aparecer en el orbe   // Reuk: siguiente corte
      else if (k === 'saltoIkik') si = !!f.montaIkik;   // Ikik: siguiente salto   // Ikik: salir del túnel
      else if (k === 'escudoAthena') si = !!f.canalEscudo;
      else if (k === 'cargaGolagore') si = !!f.cargaGolagore;
      else if (k === 'patadaFenix') si = !!f.canalPatada;
      else if (k === 'castigo') si = !!f.cargaCastigo;
      else if (k === 'chaos') si = !!f.canalChaos;
      else if (k === 'ojoVendaval') si = !!f.vendaval;
      else if (k === 'pozoMaldito') si = !!f.canalPozoM;
      else if (k === 'sacrificioOm') si = !!f.sacrificioOm;
      else if (k === 'muroNymora') si = !!f.trazoNymora;   // Nymora: terminar el muro
      else if (k === 'disparosMiller') si = !!f.apuntaMiller;   // Miller: disparos de la ulti
      else if (k === 'tragoTon') si = !!f.eructoTon;   // Ton: eructar antes
      else if (k === 'iaiAzka') si = !!f.recastAzka;   // Azka: 2.º corte disponible   // Om: Sacrificio activo
      else if (k === 'rayoArgus') si = !!f.rayoArgus;
      else if (k === 'bolaArgus') si = !!f.bolaArgus;   // Argus: volver a apretar corta la bola   // Argus: volver a apretar corta el rayo
      else if (k === 'robotBipper') si = !!(p.bp && p.bp.mago && p.bp.n >= HABILIDADES.robotBipper.golpesVolver);   // Bipper: a pie con 9 golpes
      else if (k === 'almaErrante') si = !!(p.almaTp && this.combatTime <= p.almaTp.hasta);   // Tenebris: ir a la espalda del maldito
      else if (k === 'lanzaErrante') si = this.units.some(u => u.alive && u.kind === 'lanza' && u.owner === p.id && u.estado === 'clavada');
      // Seba (07-12): todo lo que se puede volver a apretar muestra el brillo ↻
      else if (k === 'fortalezaGolagore') si = !!f.canalGolagore;   // Golagore: soltar el núcleo
      else if (k === 'estocada') si = !!(p.vueltaVat && this.combatTime < p.vueltaVat.hasta && !f.estocadaV && !f.canalEstocada);   // Vatrius: estocada de vuelta
      else if (k === 'tajoKiro') si = !!(p.kiroVence && this.combatTime <= p.kiroVence && p.cd[i + 1] <= 0);   // Kiro: 2.º y 3.er tajo
      else if (k === 'embate') si = !!(p.embateVence && this.combatTime <= p.embateVence && p.cd[i + 1] <= 0 && !f.nephilim);   // Driiar: 2.º y 3.er embate
      else if (k === 'olaOra') si = !!f.olaMarca;
      else if (k === 'lenguaParts') si = !!f.engulleParts;   // Parts: escupir   // Ora: 2.º arrastre
      else if (k === 'tejer') { const N = HABILIDADES.tejer.cargasTela || 2; si = Number.isFinite(p.telaN) && p.telaN > 0 && p.telaN < N && p.cd[i + 1] <= 0; }   // Arácnida: 2.ª tela
      else if (k === 'bolsaPippin') si = Number.isFinite(p.bolsaN) && p.bolsaN > 0 && p.bolsaN < HABILIDADES.bolsaPippin.cargas && p.cd[i + 1] <= 0;   // Pippin: 2.ª bolsa
      else if (HABILIDADES[k] && HABILIDADES[k].cargas > 1) { const c = p.habCargas && p.habCargas[k]; si = c > 0 && c < HABILIDADES[k].cargas && p.cd[i + 1] <= 0; }   // cargas (Torreta, Muñeco vudú…)
      if (si) m |= 1 << i;
    }
    return m;
  }
  // Zinro: ¿el objetivo está bajo algún control y hay un Zinro enemigo vivo? (pasiva, +2%)
  presaZinro(t) {
    const f = t.fx;
    if (!(f.aturdido || f.silence || f.slow || f.lentos || f.encantado || f.confusoKiro || f.arrastre || f.enraizando || f.encadenado || f.polvo || (f.dot && f.dot.maldicion))) return false;
    for (const q of this.players.values()) if (q.alive && HEROES[q.build?.heroe]?.pasiva === 'presaZinro' && this.teamOf(q.id) !== this.teamOf(t.id)) return true;
    return false;
  }
  // Zinro: la Volea alcanzó a hit; si detrás hay otro enemigo, invocación enemiga o árbol, los ata
  voleaAtar(p, hit, pr) {
    const H = HABILIDADES.voleaZinro, a = Math.atan2(pr.vy, pr.vx);
    const valido = (e) => e !== hit && e.alive && e.kind !== 'muro' && !(e.esUnidad && (UNIDADES[e.kind]?.invulnerable || e.sinCuerpo));
    let otro = null, bd = 1e9;
    const prueba = (x, y, ref, arbol) => {
      const d = Math.hypot(x - hit.x, y - hit.y); if (d > H.enlace + (arbol ? CONFIG.RADIO_COPA * 0.5 : 0) || d < 1) return;
      if (angDiff(Math.atan2(y - hit.y, x - hit.x), a) > H.cono) return;
      if (d < bd) { bd = d; otro = { x, y, ref, arbol }; }
    };
    for (const e of this.enemigos(p.id, false)) if (valido(e)) prueba(e.x, e.y, e, false);
    for (const [tx, ty] of CONFIG.ARBOLES) prueba(tx, ty, null, true);
    const golpe = (e, t) => { this.damage(e, H.dano, p, { tipo: 'fis', desde: pr }); if (e.alive) this.aplicarEfecto(e, 'aturdido', { t }); };
    if (!otro) { golpe(hit, H.aturde); this.emit({ k: 'boleaToca', x: hit.x | 0, y: hit.y | 0 }); return; }
    const atados = [hit]; if (otro.ref) atados.push(otro.ref);
    for (const e of atados) { golpe(e, H.aturde2); if (e.alive && e.fx) this.aplicarEfecto(e, 'voleaZ', { t: H.aturde2 }); }
    this.zones.push({ id: this.nextId++, kind: 'voleaLazo', x: hit.x, y: hit.y, ox: otro.x, oy: otro.y, r: 10, t: H.aturde2, total: H.aturde2, owner: p.id, a: otro.arbol ? 1 : 0,
      tick: (z) => { if (hit.alive) { z.x = hit.x; z.y = hit.y; } if (otro.ref && otro.ref.alive) { z.ox = otro.ref.x; z.oy = otro.ref.y; } },
      fin: () => { for (const e of atados) if (e.alive) { this.damage(e, H.extra, p, { tipo: 'mag' }); this.emit({ k: 'lazoEstalla', x: e.x | 0, y: e.y | 0 }); } } });
    this.emit({ k: 'boleaAta', x: hit.x | 0, y: hit.y | 0, x2: otro.x | 0, y2: otro.y | 0 });
  }
  // Zinro: el halcón se lanza en picada contra el héroe enemigo más cercano del radio
  picadaHalcon(p) {
    const z = p.halconZ, H = HABILIDADES.halconZinro;
    let presa = null, bd = 1e9;
    for (const q of this.jugadoresEnemigos(p.id)) { if (!q.alive) continue; const d = dist(q, z); if (d <= z.r + CONFIG.RADIO_JUGADOR && d < bd) { bd = d; presa = q; } }
    if (!presa) { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'SIN PRESA EN EL RADIO', id: p.id }); return; }
    const R = z.r * 0.45 * z.llega, fx = z.x + Math.cos(z.a) * R, fy = z.y + Math.sin(z.a) * R * 0.6;
    z.done = true; p.halconZ = null;
    const pz = { id: this.nextId++, kind: 'picadaHalcon', x: fx, y: fy, r: 8, t: 3, total: 3, owner: p.id, a: Math.atan2(presa.y - fy, presa.x - fx),
      tick: (q, dt) => {
        if (!presa.alive) { q.done = true; p.picadaZ = null; return; }
        const d = Math.hypot(presa.x - q.x, presa.y - q.y), st = H.velPicada * dt;
        q.a = Math.atan2(presa.y - q.y, presa.x - q.x);
        if (d > st + 10) { q.x += Math.cos(q.a) * st; q.y += Math.sin(q.a) * st; return; }
        q.x = presa.x; q.y = presa.y; q.done = true; p.picadaZ = null;
        for (const e of this.enemigos(p.id, false)) {
          if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          if (e !== presa && dist(e, presa) > H.radioPicada + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          this.damage(e, H.dano, p, { tipo: 'fis' }); if (e.alive) this.aplicarEfecto(e, 'aturdido', { t: H.aturde });
        }
        this.emit({ k: 'picadaHalcon', x: presa.x | 0, y: presa.y | 0, r: H.radioPicada });
      },
      fin: () => { p.picadaZ = null; } };
    this.zones.push(pz); p.picadaZ = pz;
    this.emit({ k: 'chillido', x: fx | 0, y: fy | 0 });
  }
  trampaMuyCerca(p) { return this.units.some(u => u.alive && u.kind === 'trampaZinro' && u.owner === p.id && dist(u, p) < HABILIDADES.trampasZinro.separacion); }
  // Zinro: deja una trampa a sus pies (separada de las demás; máximo 3 vivas)
  ponerTrampa(p, slot) {
    const H = HABILIDADES.trampasZinro;
    if (this.trampaMuyCerca(p)) { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'MUY CERCA DE OTRA TRAMPA', id: p.id }); return; }
    const mias = this.units.filter(u => u.alive && u.kind === 'trampaZinro' && u.owner === p.id);
    if (mias.length >= H.trampas) mias[0].alive = false;
    this.units.push({ id: this.nextId++, kind: 'trampaZinro', owner: p.id, esUnidad: true, alive: true, sinCuerpo: true, x: p.x, y: p.y + 6, hp: 1, maxHp: 0, cd: 0, t: 0, dur: 0, facing: 0, fx: {}, armada: false });
    this.emit({ k: 'trampaZinro', id: p.id, x: p.x | 0, y: (p.y + 6) | 0 });
    if (p.trampasZ && --p.trampasZ.quedan <= 0) { p.trampasZ = null; p.cd[slot + 1] = H.cd; }
  }
  clonSmok(p, x, y) {
    const H = HABILIDADES.hundidoSmok, q = { x, y }; this.clampWall(q);
    const u = this.invocar(p, 'clonSmok', q.x, q.y, { vida: Math.max(1, p.hp), dur: H.clonDur, dano: p.st.dano * (1 - H.clonHace), facing: p.facing });
    u.maxHp = p.st.vidaMax; u.cd = 0.6;
    return u;
  }
  emergeSmok(p) {
    const v = p.fx.hundidoSmok; if (!v) return;
    delete p.fx.hundidoSmok;
    const H = HABILIDADES.hundidoSmok;
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
      if (dist(e, p) > H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
      this.damage(e, v.n.dano, p, { tipo: 'mag', desde: p });
      if (e.alive && !e.esUnidad) this.aplicarEfecto(e, 'confusoKiro', { t: H.confusion, smok: true });
    }
    const sl = HEROES[p.build.heroe]?.habs.indexOf('hundidoSmok'); if (sl >= 0) p.cd[sl + 1] = H.cd;
    this.emit({ k: 'emergeSmok', o: p.id, x: p.x | 0, y: p.y | 0, r: H.radio });
    this.clonSmok(p, p.x - Math.cos(p.facing) * 24, p.y - Math.sin(p.facing) * 24);   // Seba (16-11): al reaparecer también deja un clon (C: a su espalda)
  }
  // Bambaa: rayo del tótem (nunca falla; no cuenta para su propio conteo)
  rayoTotem(z, e, dano) {
    const own = this.players.get(z.owner);
    this.emit({ k: 'rayoTotem', x: z.x | 0, y: z.y | 0, x2: e.x | 0, y2: e.y | 0, v: Math.round(dano) });
    this.damage(e, dano, own || null, { tipo: 'mag', rayoTotem: true, desde: z });
  }
  totemesContra(id) { const eq = this.teamOf(id); return this.zones.filter(z => z.kind === 'totemBambaa' && !z.done && this.teamOf(z.owner) !== eq); }
  // un enemigo lanza una habilidad dentro del radio: 100, +75 por cada una que ya lanzó (por tótem)
  totemCasteo(p) {
    for (const z of this.totemesContra(p.id)) {
      if (dist(p, z) > z.r + CONFIG.RADIO_JUGADOR) continue;
      const c = z.casteos[p.id] || 0; z.casteos[p.id] = c + 1;
      this.rayoTotem(z, p, z.n.casteo + z.n.casteoInc * c);
    }
  }
  // una habilidad de Bambaa o un aliado alcanza a un enemigo dentro del radio: 25, +25 por cada vez anterior
  totemGolpe(atacante, target, inst = null) {
    if (target.esUnidad || !target.alive) return;
    const eqA = this.teamOf(atacante.esUnidad ? atacante.owner : atacante.id);
    for (const z of this.zones) {
      if (z.kind !== 'totemBambaa' || z.done || this.teamOf(z.owner) !== eqA || this.teamOf(target.id) === eqA) continue;
      if (dist(target, z) > z.r + CONFIG.RADIO_JUGADOR) continue;
      // Seba (13-11, V8.2): cada habilidad ALIADA activa este tótem una sola vez por enemigo mientras el tótem dure (volver a lanzarla no lo activa de nuevo)
      if (inst) {
        const clave = inst.k ? inst.owner + '|' + inst.k : 'o' + (inst.id ?? '?');
        const V = z.vistos || (z.vistos = new Map()); let w = V.get(target.id); if (!w) V.set(target.id, w = new Set());
        if (w.has(clave)) continue; w.add(clave);
      }
      const c = z.golpes[target.id] || 0; z.golpes[target.id] = c + 1;
      this.rayoTotem(z, target, z.n.golpe + z.n.golpeInc * c);
    }
  }
  // Golagore: Coraza de magma — alcanzar a 2 o más enemigos con una habilidad da un escudo de 20 por 4 s (no se acumula: se renueva)
  // Bambaa (Seba 13-11, V7.7): el muñeco estalla en un polvo vudú (4 s, 3 de daño cada 0,1 s a quien esté dentro) y encanta a los héroes enemigos del radio (caminan lento hacia el muñeco)
  // forma: 'caminando' (topó a un enemigo antes de plantarse: polvo 3 s, encanto 1 s) o 'plantado' (trampa pisada: polvo 4 s, encanto 2 s)
  polvoVudu(p, z, forma, n) {
    const h = HABILIDADES.munecoVudu, F = h.formas[forma], encanto = F.encanto, c = { x: z.x, y: z.y };
    for (const e of this.enemigos(p.id, false)) {
      if (!e.alive || e.esUnidad || dist(e, c) > h.radio + CONFIG.RADIO_JUGADOR) continue;
      this.aplicarEfecto(e, 'encantado', { t: encanto, src: p.id, px: c.x, py: c.y, lento: h.lento, vudu: true });
      if (e.fx.encantado) this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'ENCANTADO' });
    }
    this.emit({ k: 'munecoActiva', x: c.x | 0, y: c.y | 0, r: h.radio });
    let acc = 0;
    this.zones.push({ id: this.nextId++, kind: 'polvoVudu', x: c.x, y: c.y, r: h.radio, t: F.polvo, total: F.polvo, owner: p.id, forma, inst: z.inst || z,
      tick: (zz, dt) => {
        acc += dt;
        while (acc >= h.cada) {
          acc -= h.cada;
          for (const e of this.enemigos(p.id, false)) {
            if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
            if (dist(e, zz) > zz.r + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
            this.damage(e, n.dano, p, { tipo: 'mag', desde: zz, tick: true, silencioso: true });
            if (e.alive) e.enPolvoVudu = this.combatTime;
          }
        }
      } });
  }
  // Golagore (Seba 13-11, V7.5): llama del rastro de la Embestida. Cada enemigo recibe 25 por cada segundo que pisa el fuego (un solo reloj por enemigo aunque pise varias llamas)
  fuegoGolagore(p, x, y, inst = null) {
    const H = HABILIDADES.cargaGolagore;
    if (!p.relojFuegoGol) p.relojFuegoGol = new Map();
    this.zones.push({ id: this.nextId++, kind: 'fuegoGolagore', x, y, r: H.fuegoR, t: H.fuegoDur, total: H.fuegoDur, owner: p.id, inst,
      tick: (z, dt) => {
        for (const e of this.enemigosGol(p)) {
          if (Math.hypot(e.x - z.x, e.y - z.y) > z.r + (e.esUnidad ? 8 : CONFIG.RADIO_JUGADOR * 0.6)) continue;
          const R = p.relojFuegoGol, ahora = this.combatTime, ult = R.get(e.id);
          if (ult !== undefined && ahora - ult < H.fuegoCada) continue;
          R.set(e.id, ahora); this.damage(e, H.fuegoDano, p, { tipo: 'mag', desde: z, tick: true });
        }
      } });
  }
  corazaMagma(p, n) {
    if (n < 2 || HEROES[p.build?.heroe]?.pasiva !== 'corazaMagma') return;
    const P = PASIVAS.corazaMagma, e = p.fx.escudo;
    if (e && e.magma) { e.v = Math.max(e.v, P.escudo); e.max = Math.max(e.max || 0, e.v); e.t = Math.max(e.t, P.dur); }
    else if (e && e.v > 0) { e.v += P.escudo; e.max = (e.max || 0) + P.escudo; e.t = Math.max(e.t, P.dur); e.magma = true; }
    else this.aplicarEfecto(p, 'escudo', { t: P.dur, v: P.escudo, max: P.escudo, de: p.id, magma: true });
    p.magmaQuema = true;   // Seba (13-11): la siguiente habilidad quema
    this.emit({ k: 'corazaMagma', x: p.x | 0, y: p.y | 0, id: p.id });
  }
  quemaMagma(p, e, q) { if (q && e.alive && e.kind !== 'muro') this.aplicarEfecto(e, 'burn', { t: PASIVAS.corazaMagma.quemaDur, dps: PASIVAS.corazaMagma.quema / PASIVAS.corazaMagma.quemaDur, src: p.id, k: 'corazaMagma' }); }
  enemigosGol(p) { return this.enemigos(p.id, false).filter(e => e.alive && e.kind !== 'muro' && !(e.esUnidad && UNIDADES[e.kind]?.invulnerable)); }
  // Golagore: golpe de la Embestida en un radio frente a él (al chocar, al terminar o al volver a apretar)
  golpeEmbestida(p) {
    const v = p.fx.cargaGolagore; if (!v) return;
    delete p.fx.cargaGolagore;
    const H = HABILIDADES.cargaGolagore, c = { x: p.x + Math.cos(v.a) * 16, y: p.y + Math.sin(v.a) * 16 };
    let n = 0;
    for (const e of this.enemigosGol(p)) if (dist(e, c) <= H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) { this.damage(e, v.n.dano, p, { tipo: 'fis', desde: p }); if (e.alive) this.aplicarEfecto(e, 'aturdido', { t: H.aturde }); this.quemaMagma(p, e, v.quema); n++; }
    p.kbx = p.kby = 0;
    this.emit({ k: 'impactoGolagore', x: c.x | 0, y: c.y | 0, r: H.radio, a: +v.a.toFixed(2) });
    this.corazaMagma(p, n);
  }
  // Golagore: cae del salto con el hachazo — 100 en el radio; en el centro 120 y aturdido 1,5 s
  caeSaltoGol(p) {
    const v = p.fx.saltoGol; if (!v) return;
    delete p.fx.saltoGol;
    p.x = v.x1; p.y = v.y1; this.clampWall(p);
    const H = HABILIDADES.hachazoGolagore; let n = 0, aturdidos = 0;
    for (const e of this.enemigosGol(p)) {
      const d = dist(e, p), rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR;
      if (d > H.radio + rr) continue;
      if (d <= H.centro + rr * 0.5) { this.damage(e, v.n.centro, p, { tipo: 'fis', desde: p }); if (e.alive) { this.aplicarEfecto(e, 'aturdido', { t: H.aturde }); if (!e.esUnidad && e.fx.aturdido) aturdidos++; } }
      else this.damage(e, v.n.dano, p, { tipo: 'fis', desde: p });
      this.quemaMagma(p, e, v.quema);
      n++;
    }
    this.emit({ k: 'hachazoGolagore', x: p.x | 0, y: p.y | 0, r: H.radio, c: H.centro, a: +v.a.toFixed(2) });
    this.corazaMagma(p, n);
    if (aturdidos > 0 && p.alive) {   // Seba (13-11, V7.5): +50 de escudo por enemigo aturdido con el centro; se suma al de la pasiva
      const v2 = H.escudo * aturdidos, es = p.fx.escudo;
      if (es && es.v > 0) { es.v += v2; es.max = (es.max || 0) + v2; es.t = Math.max(es.t, H.escudoDur); }
      else this.aplicarEfecto(p, 'escudo', { t: H.escudoDur, v: v2, max: v2, de: p.id });
      this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'ESCUDO +' + v2, id: p.id });
    }
  }
  // Golagore: explota el Núcleo de magma — 50 +50 por segundo y todo el daño crudo recibido repartido entre los enemigos dentro
  explotaGolagore(p) {
    const c = p.fx.canalGolagore; if (!c) return;
    delete p.fx.canalGolagore; if (c.zona) { c.zona.cancelado = true; c.zona.t = 0; }
    c.x = p.x; c.y = p.y;   // Seba (13-11): se mueve con el radio; explota donde está
    const H = HABILIDADES.fortalezaGolagore, seg = Math.min(H.canal, this.combatTime - c.inicio), base = c.n.dano + c.n.porSeg * seg;
    const dentro = this.enemigosGol(p).filter(e => dist(e, c) <= H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR));
    const extra = dentro.length ? c.recibido / dentro.length : 0;
    for (const e of dentro) { this.damage(e, base + extra, p, { tipo: 'mag', desde: c }); this.quemaMagma(p, e, c.quema); }
    const sl = HEROES[p.build.heroe]?.habs.indexOf('fortalezaGolagore'); if (sl >= 0) p.cd[sl + 1] = H.cd;
    this.emit({ k: 'explotaGolagore', x: c.x | 0, y: c.y | 0, r: H.radio, v: Math.round(base + extra) });
    this.corazaMagma(p, dentro.length);
  }
  acumKiro(e, p) {
    const H = HABILIDADES.tajoKiro, now = this.combatTime;
    e.kiroAc = (e.kiroAc || []).filter(t => t > now); e.kiroAc.push(now + H.acumDur);
    if (e.kiroAc.length >= 3) { e.kiroAc = []; this.aplicarEfecto(e, 'aturdido', { t: H.aturde }); if (p) this.damage(e, H.danoAturde, p, { tipo: 'mag', desde: p }); this.emit({ k: 'aturdeKiro', x: e.x | 0, y: e.y | 0 }); }   // Seba (13-11): el aturdido hace +25
  }
  // Kiro: tornado de arena del 3.er golpe — avanza recto; atrapa a los enemigos que toca y los lleva consigo (50/s); al soltarlos, −33% 1,5 s
  tornadoKiro(p, a, n) {
    const H = HABILIDADES.tormentaArena, v = H.vel * RITMO.movimiento, T = H.largo / v, ca = Math.cos(a), sa = Math.sin(a);
    const atrap = new Map(), r = H.ancho / 2, inmune = (e) => e.fx && (e.fx.decimar || e.fx.embateGiro || e.fx.danzaCarmesi || e.fx.vendaval || e.fx.canalEcosAldor || e.fx.canalFestin);
    let prev = T, prox = 0.5;
    this.emit({ k: 'tornadoSale', x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
    this.zones.push({ id: this.nextId++, kind: 'tornadoKiro', x: p.x + ca * 20, y: p.y + sa * 20, a, r, t: T, total: T, owner: p.id,
      tick: (z) => {
        const dt = Math.max(0, prev - z.t); prev = z.t;
        const nx = z.x + ca * v * dt, ny = z.y + sa * v * dt, dx = nx - z.x, dy = ny - z.y;
        z.x = nx; z.y = ny;
        for (const e of this.enemigos(p.id, false)) {
          if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          if (!atrap.has(e.id) && dist(e, z) <= r + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR) && !inmune(e)) atrap.set(e.id, e);
        }
        for (const e of atrap.values()) {   // los lleva: avanzan con el tornado y giran hacia su centro
          if (!e.alive) continue;
          if (inmune(e)) { atrap.delete(e.id); continue; }
          e.x += dx; e.y += dy;
          const ex = z.x - e.x, ey = z.y - e.y, d = Math.hypot(ex, ey);
          if (d > 12) { e.x += ex / d * Math.min(d - 12, 90 * dt); e.y += ey / d * Math.min(d - 12, 90 * dt); }
          if (e.fx) e.fx.tornadoKiro = { t: 0.15 };
          if (e.kbx !== undefined) { e.kbx = 0; e.kby = 0; }
        }
        prox -= dt;
        if (prox <= 0) { prox += 0.5; for (const e of atrap.values()) if (e.alive) this.damage(e, n.dps * 0.5, p, { tipo: 'mag', ulti: true, desde: z }); }   // 50 por segundo en 2 golpes
      },
      fin: (z) => {
        this.emit({ k: 'tornadoFin', x: z.x | 0, y: z.y | 0, r });
        for (const e of atrap.values()) if (e.alive) this.aplicarEfecto(e, 'slow', { t: 1.5, mult: 1 - n.lento3, k: 'tormentaKiro3' });
      } });
  }
  // Ora: Gotas suspendidas — cada 3 básicos que aciertan, 15 a ella y al aliado más cercano
  gotasOra(p) {
    if (!p.alive) return;
    const P = PASIVAS.gotasOra;
    p.gotasOra = (p.gotasOra || 0) + 1;
    if (p.gotasOra < P.cada) return;
    p.gotasOra = 0;
    this.heal(p, P.cura, p);
    let al = null, bd = P.radio;
    for (const q of this.players.values()) { if (q === p || !q.alive || this.teamOf(q.id) !== this.teamOf(p.id)) continue; const d = dist(q, p); if (d < bd) { bd = d; al = q; } }
    if (al) this.heal(al, P.cura, p);
    this.emit({ k: 'gotasOra', x: p.x | 0, y: p.y | 0, x2: al ? al.x | 0 : p.x | 0, y2: al ? al.y | 0 : p.y | 0 });
  }
  // Ora: suelta la ola desde la marca (S) hacia el ángulo a (si no hay, alejándose de Ora; si nació en Ora, hacia donde mira)
  lanzarOla(p, a) {
    const v = p.fx.olaMarca; if (!v) return;
    delete p.fx.olaMarca;
    const h = HABILIDADES.olaOra, n = v.n, sx = v.x, sy = v.y;
    if (a == null) { const dx = sx - p.x, dy = sy - p.y; a = Math.hypot(dx, dy) > 20 ? Math.atan2(dy, dx) : p.facing; }
    const ca = Math.cos(a), sa = Math.sin(a), T = h.largo / h.vel, golpes = new Set(), eq = this.teamOf(p.id);
    p.facing = a;
    this.emit({ k: 'olaSale', x: sx | 0, y: sy | 0, a: +a.toFixed(2) });
    this.zones.push({ id: this.nextId++, kind: 'olaOra', x: sx, y: sy, ox: sx, oy: sy, a, r: h.ancho / 2, t: T, total: T, owner: p.id,
      tick: (z) => {
        const d = h.largo * Math.min(1, (z.total - z.t) / z.total);
        z.x = sx + ca * d; z.y = sy + sa * d;
        const banda = (e, rr) => { const ex = e.x - sx, ey = e.y - sy, al = ex * ca + ey * sa, lat = Math.abs(-ex * sa + ey * ca); return al > d - 30 - rr && al < d + 12 + rr && lat < h.ancho / 2 + rr; };
        for (const e of this.enemigos(p.id, false)) {
          if (golpes.has(e.id) || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          if (!banda(e, e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          golpes.add(e.id);
          this.damage(e, n.dano, p, { tipo: 'mag', desde: z });
          if (!e.alive) continue;
          this.aplicarEfecto(e, 'slow', { t: h.lentoDur, mult: 1 - n.lento, k: 'olaOra' });
          this.aplicarEfecto(e, 'arrastre', { t: 0.3, tx: e.x + ca * h.empuje, ty: e.y + sa * h.empuje });
        }
        for (const q of this.players.values()) {
          if (!q.alive || golpes.has(q.id) || this.teamOf(q.id) !== eq || !banda(q, CONFIG.RADIO_JUGADOR)) continue;
          golpes.add(q.id);
          q.fx.olaVel = { t: h.velDur, v: n.vel };
        }
      } });
  }
  // Ora: burbuja enemiga — un proyectil que la cruza (o sale de dentro) hace 50% menos (no los de ultis)
  // Ora: ¿el tramo (x0,y0)→(x1,y1) cruza una burbuja enemiga del dueño? Devuelve cuánto reduce (0 si no)
  cruzaBurbuja(owner, x0, y0, x1, y1) {
    const eq = this.teamOf(owner);
    for (const z of this.zones) {
      if (z.kind !== 'burbujaOra' || z.done || this.teamOf(z.owner) === eq) continue;
      const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((z.x - x0) * dx + (z.y - y0) * dy) / L2));
      if (Math.hypot(x0 + dx * k - z.x, y0 + dy * k - z.y) <= z.r) return z.reduce;
    }
    return 0;
  }
  mojaBurbuja(pr) {
    if (pr.deUlti || pr.mojado) return;
    const eq = this.teamOf(pr.owner);
    for (const z of this.zones) {
      if (z.kind !== 'burbujaOra' || z.done || this.teamOf(z.owner) === eq) continue;
      if (Math.hypot(pr.x - z.x, pr.y - z.y) > z.r) continue;
      pr.mojado = true; pr.dmg *= 1 - z.reduce;
      this.emit({ k: 'mojado', x: pr.x | 0, y: pr.y | 0 });
      return;
    }
  }
  // Ora: campo de géiseres bajo Ora, que la sigue (Seba 12-11); 1,5 géiseres/s y +0,75 cada segundo (25% más lento)
  campoGeiser(p, h, n) {
    let acum = 0;
    this.emit({ k: 'geiserCampo', x: p.x | 0, y: p.y | 0, r: h.radio });
    this.zones.push({ id: this.nextId++, kind: 'geiserCampo', x: p.x, y: p.y, r: h.radio, t: h.dur, total: h.dur, owner: p.id, sigue: p,
      tick: (z, dt) => {
        if (!p.alive) { z.t = 0; return; }
        const el = z.total - z.t, ritmo = h.base + h.sube * Math.floor(el);
        acum += ritmo * (dt || 1 / 30);
        while (acum >= 1) {
          acum -= 1;
          let gx, gy;
          const dentro = this.enemigos(p.id, false).filter(e => e.alive && e.kind !== 'muro' && !(e.fx && e.fx.geiserOra) && dist(e, z) <= h.radio);
          if (dentro.length && Math.random() < h.apunta) { const e = dentro[Math.floor(Math.random() * dentro.length)]; gx = e.x + (Math.random() - 0.5) * 30; gy = e.y + (Math.random() - 0.5) * 30; }
          else { const b = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * h.radio; gx = z.x + Math.cos(b) * rr; gy = z.y + Math.sin(b) * rr; }
          this.geiserOra(p, gx, gy, n);
        }
      } });
    p.geiserHasta = this.combatTime + h.dur;
  }
  // Ora: un géiser — aviso corto y chorro: 50, levanta 1,5 s y luego frena 33% 2 s (no levanta a quien ya está en el aire)
  geiserOra(p, x, y, n) {
    const H = HABILIDADES.geiserOra, c = { x, y };
    this.zones.push({ id: this.nextId++, kind: 'geiserAviso', x, y, r: H.rGeiser, t: H.aviso, total: H.aviso, owner: p.id,
      fin: () => {
        this.emit({ k: 'geiser', x: x | 0, y: y | 0, r: H.rGeiser });
        for (const e of this.enemigos(p.id, false)) {
          if (e.kind === 'muro' || !e.alive || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || (e.fx && e.fx.geiserOra)) continue;
          if (dist(e, c) > H.rGeiser + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          this.damage(e, n.dano, p, { tipo: 'mag', ulti: true, desde: c });
          if (!e.alive) continue;
          this.aplicarEfecto(e, 'aturdido', { t: n.aturde });
          if (e.fx) { if (e.fx.aturdido) e.fx.levantado = { t: n.aturde }; e.fx.geiserOra = { t: n.aturde }; }
          this.aplicarEfecto(e, 'slow', { t: n.aturde + n.lentoDur, mult: 1 - n.lento, k: 'geiserOra' });   // frena 2 s al caer (mientras está en el aire no se mueve igual)
        }
      } });
  }
  // Legios: etapa de la Carga de caballería — 1 por segundo cumplido y 0,5 por los 0,5 s finales (0, 1, 2, 2,5)
  etapaCarga(c) { return Math.min(3, Math.floor((c.el || 0) + 1e-6)); }   // Seba (12-11): 1 por segundo cumplido, hasta 3
  // Legios: Escudo del juramento roto antes de 4 s — estalla (50 en radio) y cura 50
  estallaJuramento(p) {
    const H = HABILIDADES.escudoJuramento, n = H.n1;
    this.emit({ k: 'juramentoLegios', x: p.x | 0, y: p.y | 0, r: H.radio });
    for (const e of this.enemigos(p.id, false)) {
      if (e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
      if (dist(e, p) > H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
      this.damage(e, n.dano, p, { tipo: 'mag', desde: p, juicio: true });
    }
    this.heal(p, n.cura, p);
  }
  // Legios: Juicio dorado (Seba 11-11) — al recibir un golpe directo de habilidad, lanza dorada a un enemigo al azar cerca (cada 2,5 s)
  juicioLegios(p) {
    const P = PASIVAS.juicioDorado;
    if (!p.alive || this.combatTime < (p.juicioCd || 0)) return;
    const cand = this.enemigos(p.id, false).filter(e => e.alive && e.kind !== 'muro' && !(e.esUnidad && UNIDADES[e.kind]?.invulnerable) && dist(e, p) <= P.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR));
    if (!cand.length) return;
    p.juicioCd = this.combatTime + P.cd;
    const e = cand[Math.floor(Math.random() * cand.length)];
    this.emit({ k: 'juicioLegios', x: e.x | 0, y: e.y | 0, x2: p.x | 0, y2: p.y | 0 });
    this.damage(e, P.dano, p, { tipo: 'mag', desde: p, juicio: true });
    if (e.alive) this.aplicarEfecto(e, 'slow', { t: P.lentoDur, mult: 1 - P.lento, k: 'juicioDorado' });
  }
  // Zeal: Sed arcana (Seba 11-11) — cada 100 de daño con habilidades cura 50; si se pasa de la vida máxima, escudo de 25
  sedZeal(atacante, real, o) {
    if (!atacante || !atacante.alive || o.basico || !(real > 0) || HEROES[atacante.build?.heroe]?.pasiva !== 'sedArcana') return;
    const P = PASIVAS.sedArcana, ahora = this.combatTime;
    // Seba (11-11, V6.1): hay que llegar a 100 en 15 s desde el primer golpe; tras el efecto, 10 s de recarga (lo de ese rato no cuenta)
    if (ahora < (atacante.sedCd || 0)) return;
    if (!(atacante.sedZeal > 0) || ahora - (atacante.sedIni || 0) > P.ventana) { atacante.sedZeal = 0; atacante.sedIni = ahora; }
    atacante.sedZeal += real;
    if (atacante.sedZeal < P.cada) return;
    atacante.sedZeal = 0; atacante.sedCd = ahora + P.cd;
    const falta = atacante.st.vidaMax - atacante.hp;
    if (falta < P.cura) {
      if (falta > 0) this.heal(atacante, falta, atacante);
      this.sumaEscudoZel(atacante, P.escudo, P.escudoDur, true);
      this.emit({ k: 'sedZeal', x: atacante.x | 0, y: atacante.y | 0, esc: 1 }); this.emit({ k: 'txt', x: atacante.x | 0, y: atacante.y | 0, s: 'ESCUDO', id: atacante.id });
    } else { this.heal(atacante, P.cura, atacante); this.emit({ k: 'sedZeal', x: atacante.x | 0, y: atacante.y | 0, esc: 0 }); this.emit({ k: 'txt', x: atacante.x | 0, y: atacante.y | 0, s: '+' + P.cura, id: atacante.id }); }
  }
  // Seba (11-11, V6.1): medidor de la Sed arcana para el snapshot: −1 en recarga; si no, lo acumulado (0 si venció la ventana)
  medidorSed(p) {
    if (HEROES[p.build?.heroe]?.pasiva !== 'sedArcana') return [0, 0];
    const P = PASIVAS.sedArcana, ahora = this.combatTime;
    if (ahora < (p.sedCd || 0)) return [-1, Math.ceil(p.sedCd - ahora)];
    if (!(p.sedZeal > 0) || ahora - (p.sedIni || 0) > P.ventana) return [0, 0];
    return [Math.round(p.sedZeal), Math.ceil(P.ventana - (ahora - p.sedIni))];
  }
  // Zeal: estalla una gota de sangre (Seba 11-11): daño y contagio a los enemigos cercanos (50 → 25 → 10); un enemigo lleva una gota a la vez
  // Seba (12-11, V6.4): cada enemigo recibe cada gota (50, 25, 10) una vez por pozo. Si ya lleva una, la nueva espera su turno (cola) y se pone cuando estalla la que tiene.
  ponerGota(q, nivel, f) {
    const clave = f.cadena + ':' + nivel;
    if (!q.gotasZeal) q.gotasZeal = new Set();
    if (q.gotasZeal.has(clave)) return;
    q.gotasZeal.add(clave);
    const g = { t: HABILIDADES.pozoSangre.gotaDur, nivel, n: f.n, src: f.src, cadena: f.cadena };
    if (q.fx.gotaZeal) (q.colaGota || (q.colaGota = [])).push(g);
    else this.aplicarEfecto(q, 'gotaZeal', g);
  }
  estallaGota(e, f) {
    const H = HABILIDADES.pozoSangre, p = this.players.get(f.src), danos = f.n.danos;
    this.emit({ k: 'gotaZeal', x: e.x | 0, y: e.y | 0, r: H.contagio, n: f.nivel });
    if (e.alive) this.damage(e, danos[f.nivel], p, { tipo: 'mag', desde: e });
    if (e.alive && e.colaGota && e.colaGota.length) { e.colaGota.sort((x, y) => x.nivel - y.nivel); this.aplicarEfecto(e, 'gotaZeal', e.colaGota.shift()); }
    if (f.nivel >= danos.length - 1 || !p) return;
    for (const q of this.enemigos(p.id, false)) {
      if (q === e || !q.alive || (q.esUnidad && UNIDADES[q.kind]?.invulnerable)) continue;
      if (dist(q, e) > H.contagio + (q.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
      this.ponerGota(q, f.nivel + 1, f);
    }
  }
  sumaEscudoZel(p, v, dur, sangre = false) {   // los escudos de Zel y Zeal se suman al que ya tiene; sangre = burbuja visible de Zeal
    const e = p.fx.escudo;
    if (e && e.de === p.id && e.v > 0) { e.v += v; e.max = Math.max(e.max || 0, e.v); e.t = Math.max(e.t, dur); if (sangre) e.sangre = true; }
    else this.aplicarEfecto(p, 'escudo', { t: dur, v, max: v, de: p.id, sangre });
  }
  medidorAldor(p, amt) {
    if (p.fx.templeAldor || this.combatTime < (p.templeCd || 0)) return;
    p.medidor = (p.medidor || 0) + amt;
    if (p.medidor >= 100) {
      p.medidor = 0; p.templeCd = this.combatTime + 5;
      this.aplicarEfecto(p, 'templeAldor', { t: 3 });
      this.emit({ k: 'templeAldor', x: p.x | 0, y: p.y | 0, id: p.id });
      this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'TEMPLE', id: p.id });
    }
  }
  // Aldor: muro de piedra (muroRoca que además frena proyectiles; la Fisura de Tek'Tal no)
  muroDeAldor(p, x, y, a) {
    const H = HABILIDADES.muroAldor, c = { x, y }; this.clampWall(c);
    const base = { owner: p.id, esUnidad: true, alive: true, sinCuerpo: true, bloqueaProy: true, kind: 'muroRoca', hp: 1, maxHp: 0, cd: 0, t: 0, dur: H.dur, fx: {} };
    this.units.push({ ...base, id: this.nextId++, x: c.x, y: c.y, facing: a + Math.PI / 2, largo: H.largo, tipo: -H.largo });   // tipo negativo = muro de Aldor (dibujo)
    // Seba (10-11): una roca más en cada punta, en diagonal hacia Aldor, para curvar el muro ((C) hacia Aldor, como un escudo)
    const ux = Math.cos(a + Math.PI / 2), uy = Math.sin(a + Math.PI / 2), fx = Math.cos(a), fy = Math.sin(a), L = H.largo / 2, d = H.esquina;
    for (const s of [-1, 1]) {
      const ex = c.x + ux * L * s, ey = c.y + uy * L * s, sx = ex + (ux * s - fx) * d * 0.7071, sy = ey + (uy * s - fy) * d * 0.7071;
      this.units.push({ ...base, id: this.nextId++, x: (ex + sx) / 2, y: (ey + sy) / 2, facing: Math.atan2(sy - ey, sx - ex), largo: d, tipo: -(1000 + d) });   // tipo < -1000: roca de esquina (se dibuja solo la de la punta)
    }
    this.emit({ k: 'muroAldor', x: c.x | 0, y: c.y | 0, a: +a.toFixed(2) });
    for (const q of this.players.values()) if (q.alive) this.chocarRocas(q, CONFIG.RADIO_JUGADOR);
  }
  // ¿Un proyectil choca con un muro de Aldor? (los de las ultis lo atraviesan, salvo la flecha del Tiro del bosque de Lire)
  frenaMuroAldor(pr, bx, by) {
    if (!this.units.some(m => m.alive && m.bloqueaProy)) return null;
    if (pr.deUlti && !this.units.some(m => m.alive && m.frenaUltiNymora)) return null;   // Seba (25-11, V10.7): los muros son un «hard stop» para todo proyectil que no sea de ulti (las torretas de ulti pasan; las de Lire no)
    for (const m of this.units) {
      if (!m.alive || !m.bloqueaProy || (pr.deUlti && !m.frenaUltiNymora)) continue;   // el muro de Nymora frena incluso ultis (Seba)
      const [x1, y1, x2, y2] = this.extremosRoca(m), ax = pr.x, ay = pr.y;
      const d = (bx - ax) * (y2 - y1) - (by - ay) * (x2 - x1);
      if (Math.abs(d) < 1e-6) continue;
      const t = ((x1 - ax) * (y2 - y1) - (y1 - ay) * (x2 - x1)) / d, u = ((x1 - ax) * (by - ay) - (y1 - ay) * (bx - ax)) / d;
      if (t >= 0 && t <= 1 && u >= -0.08 && u <= 1.08) return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t };
    }
    return null;
  }
  // Aldor: un eco del martillazo (marca en el suelo y golpe al terminar)
  ecoAldor(p, x, y, r, demora, n, i) {
    const H = HABILIDADES.ecosMartillo, c = { x, y }; this.clampWall(c);
    this.zones.push({ id: this.nextId++, kind: 'ecoAldor', x: c.x, y: c.y, r, t: demora, total: Math.max(demora, 0.01), owner: p.id,
      fin: () => {
        this.emit({ k: 'ecoAldor', x: c.x | 0, y: c.y | 0, r, i });
        const dentro = this.enemigos(p.id, false).filter(e => !(e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) && distA(e, c) <= r + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR));
        const heroes = dentro.filter(e => !e.esUnidad || e.esMuneco).length;   // Seba (09-11): +20 a cada uno por cada héroe enemigo extra en el mismo pulso
        const extra = Math.max(0, heroes - 1) * (n.porHeroe || 0);
        for (const e of dentro) {
          this.damage(e, n.dano + (!e.esUnidad || e.esMuneco ? extra : 0), p, { tipo: 'mag', ulti: true, desde: c });
          if (e.alive) this.aplicarEfecto(e, 'slow', { t: H.lentoDur, mult: 1 - n.lento, k: 'ecoAldor' + i });
          if (e.alive && H.aturde) this.aplicarEfecto(e, 'aturdido', { t: H.aturde });   // Seba (28-11, V11.7): cada eco aturde 1 s (aparte del choque contra un muro)
          if (e.alive) this.empujeAldor(p, e, c.x, c.y, H.empuje, H.empujeDur);   // Seba (12-11, V6.5): cada eco empuja desde su centro
        }
      } });
  }
  // Lei: Ojo del vendaval — suelta la rueda en la dirección que apuntó al lanzar la ulti
  // Seba (06-11): la rueda va al punto apuntado dentro del radio del lento (150). auto: al enemigo más cercano en el radio, o se pierde
  // Seba (06-11, V5.3): cada golpe de la rueda de Lei frena 5% más, sin tope propio (el tope general de 25% de velocidad sigue). (C) se pierde 1 s después del último golpe
  lentoRueda(e) {
    if (!e.alive || !e.fx || e.kind === 'muro') return;
    const H = HABILIDADES.ojoVendaval, st = e.ruedaLento;
    const k = st && this.combatTime - st.t <= H.lentoRuedaDur ? st.n + 1 : 1;
    e.ruedaLento = { n: k, t: this.combatTime };
    this.aplicarEfecto(e, 'slow', { t: H.lentoRuedaDur, mult: Math.max(0, 1 - H.lentoRueda * k), k: 'ruedaLei' });
  }
  ruedaLei(p, auto = false) {
    const v = p.fx.vendaval, H = HABILIDADES.ojoVendaval;
    let a, d;
    if (this._apunte && !auto) { a = this._apunte.a; d = this.distApunte(H.radio); }
    else {
      const t = this.target(p, H.radio + CONFIG.RADIO_JUGADOR);
      if (t) { a = Math.atan2(t.y - p.y, t.x - p.x); d = Math.min(H.radio, Math.hypot(t.x - p.x, t.y - p.y)); }
      else if (auto) { v.lanzada = true; return; }
      else { a = p.facing; d = H.radio * 0.6; }
    }
    v.lanzada = true; v.lanzadaT = this.combatTime; p.facing = a;
    const fin = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; this.clampWall(fin);
    this.projectiles.push({ id: this.nextId++, owner: p.id, colorIdx: p.colorIdx, x: p.x, y: p.y, vx: Math.cos(a), vy: Math.sin(a), left: 1, radio: H.rueda, dmg: v.n.dano, tipo: 'mag', spr: 'ruedaLei',
      rueda: { ox: p.x, oy: p.y, a, d: 0, max: Math.hypot(fin.x - p.x, fin.y - p.y), t: 0, tick: 0, golpes: new Set(), n: v.n } });
    this.emit({ k: 'abanicos', x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
  }
  // Fatum: Castigo — suelta el alma cargada (40 + 15 por segundo, máx. 3 s)
  soltarCastigo(p) {
    const f = p.fx.cargaCastigo; if (!f) return;
    delete p.fx.cargaCastigo;
    const H = HABILIDADES.castigo, carga = Math.min(H.max, this.combatTime - f.inicio);
    const z = f.zona, a = f.a, st = CONFIG.RADIO_JUGADOR + 4;   // sale desde donde quedó el alma, hacia la dirección del primer apuntado
    if (z) z.t = 0;
    const nivel = Math.min(3, Math.floor(carga));
    const ox = z ? z.x : p.x, oy = z ? z.y : p.y;
    this.spawnProj({ x: ox - Math.cos(a) * st, y: oy - Math.sin(a) * st, id: p.id }, a, { vel: H.vel, alcance: H.alcance, radio: Math.round((9 + nivel * 3) * 1.15), dmg: f.n.base + f.n.porSeg * carga, tipo: 'mag', spr: 'castigo' + nivel });   // Seba (05-11): 15% más grande
    const pc = this.projectiles[this.projectiles.length - 1]; pc.perfora = new Set();
    this.emit({ k: 'boom', x: ox | 0, y: oy | 0, r: 16 + nivel * 6, c: 'espectro' });
  }
  // Fatum (Seba 09-11): un meteoro del Chaos — cae en c tras «demora»; 75 de daño y deja llamas verdes
  meteoroChaos(p, c, demora, n) {
    const H = HABILIDADES.chaos;
    this.zones.push({ id: this.nextId++, kind: 'chaosCae', x: c.x, y: c.y, r: H.radio, t: demora, total: demora, ox: p.x, oy: p.y, owner: p.id,
      fin: () => {
        this.emit({ k: 'boom', x: c.x | 0, y: c.y | 0, r: H.radio, c: 'espectro' });
        for (const e of this.enemigos(p.id)) {
          if (e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          if (Math.hypot(e.x - c.x, e.y - c.y) <= H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) this.damage(e, n.dano, p, { tipo: 'mag', desde: p, ulti: true });
        }
        const dentro = {};
        this.zones.push({ id: this.nextId++, kind: 'fuegoVerde', x: c.x, y: c.y, r: H.radio, t: H.fuego, total: H.fuego,
          tick: (z, dt) => {
            for (const e of this.enemigos(p.id)) {
              if (e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || !e.alive) continue;
              if (Math.hypot(e.x - c.x, e.y - c.y) > H.radio + (e.esUnidad ? 8 : CONFIG.RADIO_JUGADOR)) { dentro[e.id] = 0; continue; }
              if (e.fx) this.aplicarEfecto(e, 'slow', { t: 0.2, mult: 1 - n.lento, k: 'chaos' });   // Seba (09-11): 10% más lento mientras pisa las llamas
              dentro[e.id] = (dentro[e.id] || 0) + dt;
              if (dentro[e.id] >= 0.5) {   // cada 0,5 s en el fuego: 1 instancia de quemadura verde (y el lento sigue mientras dura)
                dentro[e.id] = 0;
                this.aplicarEfecto(e, 'burn', { t: n.quemaDur, dps: n.quema, src: p.id, k: 'chaos' });
                if (e.fx) { this.aplicarEfecto(e, 'slow', { t: n.quemaDur, mult: 1 - n.lento, k: 'chaos' }); e.quemaVerde = this.combatTime; }
              }
            }
          } });
      } });
  }
  // Æthar: Resonancia rúnica — cada daño de sus habilidades da 1 acumulación (máx. 5, 4 s, se renuevan todas)
  resonar(at, target, o) {
    if (!at || at.esUnidad || !at.alive || o.basico || at === target) return;
    if (HEROES[at.build?.heroe]?.pasiva !== 'resonancia' || target.kind === 'muro') return;
    const r = at.resonancia && this.combatTime - at.resonancia.t <= 4 ? at.resonancia.n : 0;
    at.resonancia = { n: Math.min(5, r + 1), t: this.combatTime };
  }
  // Æthar: sello del Impacto Rúnico — invisible para el rival hasta 0,5 s antes de explotar
  selloRunico(p, c, n) {
    const H = HABILIDADES.impactoRunico, T = H.oculto + H.aviso;
    this.zones.push({ id: this.nextId++, kind: 'selloRunico', x: c.x, y: c.y, r: H.radio, t: T, total: T, owner: p.id, oculto: H.oculto / T,
      fin: () => {
        this.emit({ k: 'levantamiento', x: c.x | 0, y: c.y | 0, r: H.radio });
        for (const e of this.enemigos(p.id)) {
          if (e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          if (Math.hypot(e.x - c.x, e.y - c.y) > H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          if (!e.esUnidad || e.kind === 'golem') { this.aplicarEfecto(e, 'aturdido', { t: n.aturde }); if (e.fx && e.fx.aturdido) e.fx.levantado = { t: n.aturde }; }   // Seba (05-11): también al gólem
          this.damage(e, n.dano, p, { tipo: 'mag', desde: p });   // Seba (05-11): una sola instancia
          if (!e.esUnidad) this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'LEVANTADO' });
        }
      } });
  }
  // Æthar: el Vacío abierto — runas que caen al azar en el radio; cada nueva runa al mismo enemigo pega más fuerte
  abrirVacio(p, c, n) {
    const H = HABILIDADES.vacio, golpes = new Map();
    this.zones.push({ id: this.nextId++, kind: 'vacio', x: c.x, y: c.y, r: H.radio, t: n.dur, total: n.dur, acc: H.cada,
      tick: (z, dt) => {
        z.acc += dt;
        while (z.acc >= H.cada) {
          z.acc -= H.cada;
          const a = Math.random() * TAU, d = Math.sqrt(Math.random()) * (H.radio - 8), bx = c.x + Math.cos(a) * d, by = c.y + Math.sin(a) * d;
          this.zones.push({ id: this.nextId++, kind: 'runaCae', x: bx, y: by, r: H.rblast, t: H.cae, total: H.cae,
            fin: () => {
              this.emit({ k: 'boom', x: bx | 0, y: by | 0, r: H.rblast, c: 'runa' });
              for (const e of this.enemigos(p.id)) {
                if (e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
                if (Math.hypot(e.x - bx, e.y - by) > H.rblast + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
                const k = golpes.get(e.id) || 0; golpes.set(e.id, k + 1);
                this.damage(e, n.dano + n.inc * k, p, { tipo: 'mag', desde: p, ulti: true });
                if (e.alive && e.fx) { this.aplicarEfecto(e, 'slow', { t: 1, mult: 1 - Math.min(0.6, n.lento + n.lentoInc * k), k: 'vacio' }); e.vacioN = k + 1; e.vacioT = this.combatTime; }
              }
            } });
        }
      } });
  }
  // Vario: pasiva Acto final — cada daño suma 1 acumulación en el enemigo (se pierden a los 2 s sin una nueva); con 10, maldición 20/s por 2 s
  actoFinal(at, target, o) {
    if (!at || at.esUnidad || !at.alive || o.tick || at === target || this.teamOf(at.id) === this.teamOf(target.esUnidad ? target.owner : target.id)) return;
    if (HEROES[at.build?.heroe]?.pasiva !== 'actoFinal' || target.kind === 'muro') return;
    const A = target.actoVario || (target.actoVario = {}), c = A[at.id];
    const n = c && this.combatTime - c.t <= 2 ? c.n + 1 : 1;
    if (n >= 10) {
      A[at.id] = { n: 0, t: this.combatTime };
      this.aplicarEfecto(target, 'dot', { t: 2, dps: 20, src: at.id, k: 'actoFinal', maldicion: true });
      this.emit({ k: 'boom', x: target.x | 0, y: target.y | 0, r: 26, c: 'magenta' });
      if (!target.esUnidad) this.emit({ k: 'txt', x: target.x | 0, y: target.y | 0, s: 'ACTO FINAL' });
    } else A[at.id] = { n, t: this.combatTime };
  }
  actoVarioDe(p) { let m = 0; if (p.actoVario) for (const c of Object.values(p.actoVario)) if (this.combatTime - c.t <= 2) m = Math.max(m, c.n); return m; }
  // Vario: el armario abierto (3 s): aturde, atrae y daña (40 por segundo, en golpes de 1 s) a los enemigos en su cono
  abrirArmario(p, c, a, n) {
    const H = HABILIDADES.armario;
    this.emit({ k: 'boom', x: c.x | 0, y: c.y | 0, r: 40, c: 'magenta' });
    const dentro = (e) => Math.hypot(e.x - c.x, e.y - c.y) <= H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR);
    this.zones.push({ id: this.nextId++, kind: 'armario', x: c.x, y: c.y, r: H.radio, a, w: 0, t: n.dur, total: n.dur, acc: 0.999,
      tick: (z, dt) => {
        z.acc += dt; const golpe = z.acc >= 1; if (golpe) z.acc -= 1;
        for (const e of this.enemigos(p.id)) {
          if (e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || !dentro(e)) continue;
          if (!e.esUnidad || e.kind === 'golem') this.aplicarEfecto(e, 'aturdido', { t: 0.2 }); else e.fx = e.fx || {};
          e.armarioT = this.combatTime;
          const dx = c.x - e.x, dy = c.y - e.y, dd = Math.hypot(dx, dy);
          if (dd > 16) { const k = Math.min(dd - 16, H.atrae * dt) / dd; e.x += dx * k; e.y += dy * k; this.clampWall(e); }
          if (golpe) this.damage(e, n.dps, p, { tipo: 'mag', desde: p, ulti: true });
        }
      },
      fin: () => this.emit({ k: 'boom', x: c.x | 0, y: c.y | 0, r: 30, c: 'magenta' }) });
  }
  // Seba (31-10): estado visible de pasivas y transformaciones (f2)
  bitsPasiva(p) {
    if (!p.alive || !p.build || !p.fx) return 0;
    const fx = p.fx, pas = HEROES[p.build.heroe]?.pasiva, sinDano = this.combatTime - (p.ultimoDano ?? -99) >= 3;
    let b = 0;
    if (fx.nephilim) b |= 65536 | 131072;
    if (fx.punosFenix) b |= 33554432;
    if (fx.canalPatada) b |= 134217728;
    if (fx.saltoPatada) b |= 268435456;
    if (fx.espirituFenix) b |= 536870912;
    if (pas === 'dueloBosque') for (const q of this.players.values()) if (q !== p && !q.alive && this.teamOf(q.id) === this.teamOf(p.id)) { b |= 262144; break; }
    if (pas === 'mantoSombras' && (fx.canalSiega || fx.canalPozo)) b |= 524288;
    if (pas === 'regenBestial' && sinDano && p.hp < p.st.vidaMax) b |= 1048576;
    if (pas === 'savia' && this.bajoArbol(p, CONFIG.RADIO_COPA)) b |= 2097152;
    if (pas === 'pasoSigiloso' && sinDano) b |= 4194304;
    if (pas === 'furiaBosque') for (const q of this.players.values()) if (q.alive && this.teamOf(q.id) !== this.teamOf(p.id) && dist(q, p) < 250) { b |= 8388608; break; }
    if (pas === 'ultimoAliento' && p.hp < p.st.vidaMax * 0.3) b |= 16777216;
    if (pas === 'pactoSangre' && fx.pacto) b |= 67108864;
    return b;
  }
  // Driiar: al terminar el Nephilim (o al morir) pierde la vida extra
  quitarNephilim(p) {
    if (p.nephVida) { p.st = { ...p.st, vidaMax: p.st.vidaMax - p.nephVida }; p.hp = Math.min(p.hp, p.st.vidaMax); p.nephVida = 0; }
  }
  // Driiar: Onda de la naturaleza (cono verde y dorado que frena)
  ondaNaturaleza(p, n) {
    // Seba (31-10): Orbe de la naturaleza (verde y dorado): 50 de daño y lento 25% por 2 s
    const O = HABILIDADES.nephilim.onda, { a } = this.aim(p, O.alcance);
    p.facing = a;
    this.spawnProj(p, a, { vel: O.vel, alcance: O.alcance, radio: 9, dmg: n.onda, tipo: 'mag', spr: 'orbeNeph', efecto: 'orbeNeph', extra: n });
  }


  // Trelgon: al terminar el Sobrecrecimiento (o al morir) pierde lo que quede de la vida extra
  quitarSobre(p) {
    if (p.sobreVida) {
      p.st = { ...p.st, vidaMax: p.st.vidaMax - p.sobreVida };
      p.hp = Math.min(p.hp, p.st.vidaMax);
      p.sobreVida = 0;
    }
    if (p.fx) delete p.fx.sobre;
  }

  // Kazaro: con la Llama de la estepa, sus habilidades dejan «Fuego azul»
  fuegoAzulEn(p, e) {
    return;   // Seba (31-10): el fuego azul de la Lanza y el Decimar es solo estético; el daño de fuego azul viene únicamente de la arena
  }
  // Kazaro: salta hasta su lanza clavada (0,2 s) y se cura por cada héroe enemigo cerca de ella
  saltarALanza(p, l) {
    l.estado = 'saltando';
    this.aplicarEfecto(p, 'saltoLanza', { t: 99, el: 0, total: 0.45, x0: p.x, y0: p.y, x1: l.x, y1: l.y, lanza: l });
    p.disparo = null;
    this.emit({ k: 'humo', x: p.x | 0, y: p.y | 0, chico: true });
  }

  // Cargas que le quedan a la habilidad con cargas (Torreta); -1 si el héroe no tiene ninguna
  cargasHab(p) {
    const habs = habilidadesDe(p.build);
    for (let s = 0; s < 3; s++) {
      const h = HABILIDADES[habs[s]];
      if (!h || !(h.cargas || h.cargasTela)) continue;
      if (habs[s] === 'tejer') return Number.isFinite(p.telaN) ? p.telaN : h.cargasTela;   // Arácnida (V11.7): telas que quedan
      const c = p.habCargas && p.habCargas[habs[s]];
      return p.cd[s + 1] > 0 ? 0 : c > 0 ? c : h.cargas;
    }
    return -1;
  }

  ritmoRecarga(p) { return (p.fx.arenaRoninRival ? 1 / (1 + HABILIDADES.arenaRonin.recargaRival) : 1) * (p.fx.ascension ? 1 + p.fx.ascension.n.ataque : 1) * (p.fx.nephilim ? 1 + p.fx.nephilim.n.bono : 1) * (p.fx.fuga ? 1 + p.fx.fuga.pct : 1) * (p.fx.bendecido ? 1.1 : 1) * (p.fx.enTela ? 1 + p.fx.enTela.buff : 1) * (p.fx.energiaKaio ? 1 + HABILIDADES.energiaKaio.ritmo : 1) * (p.fx.antenaBuff ? 1 + HABILIDADES.antenaBipper.ritmo : 1); }

  // Carga de la ulti: daño hecho (y en Monh también curación a aliados). Lo que hace la propia ulti no la carga.
  cargarUlti(p, cant, src, o = {}) {
    if (!p || p.esUnidad || !p.alive || !p.st || cant <= 0) return;
    if (o.ulti || (src && src.deUlti)) return;
    const antes = p.ulti;
    p.ulti = Math.min(1, p.ulti + cant / p.st.ultiCarga);
  }
  velocidadDe(p) {
    if (!p.fx.aturdido && p.fx.cargaGolagore) return this.velocidadBase(p) * (1 + HABILIDADES.cargaGolagore.vel);   // Golagore: Embestida +20%
    if (p.fx.saltoGol) return 0;   // Golagore: en el aire lo mueve el salto
    if (p.fx.canalArenaRonin || p.fx.tironRonin || p.fx.lanzaLatigoRonin) return 0;   // Ronin: quieto con los rayos / lanzando el látigo / arrastrado
    if (p.fx.saltoIkik || p.fx.montaIkik || p.fx.ratasIkik || p.fx.canalMartilloIkik || p.fx.canalTunelIkik) return 0;   // Ikik: lo mueve el salto / hecho ratas / Seba r2: frenado al alzar el bastón
    if (p.fx.avanceReuk || p.fx.dashReuk || p.fx.canalCorteReuk || p.fx.saltoReuk || p.fx.conoReuk) return 0;   // Reuk: lo mueve la habilidad / quieto cargando el corte
    if (!p.fx.aturdido && p.fx.tunelIkik) return this.velocidadBase(p) * (1 + (HABILIDADES.tunelIkik.vel || 0));   // Ikik: Madriguera (Seba 03-12: sin velocidad extra)
    if (p.fx.enredado || p.fx.saltoAnn) return 0;   // Xerxius: enredado en las raíces   // Ann: en el aire la mueve el salto
    if (!p.fx.aturdido && p.fx.rafagaAnn) return this.velocidadBase(p) * (1 + HABILIDADES.rafagaAnn.prisa);   // Ann: +33% en la ráfaga
    if (p.fx.canalOcaso) return 0;
    if (p.fx.saltoBipper || p.fx.ganchoKaio || p.fx.montaBipper || p.fx.bolaArgus) return 0;   // Bipper saltando del robot / Kaio en el gancho
    if (p.fx.dashRin) return 0;   // Rin: la mueve el dash
    if (!p.fx.aturdido && p.fx.hundidoSmok) return this.velocidadBase(p) * (1 + HABILIDADES.hundidoSmok.vel);   // Smok hundido: +15%
    if (!p.fx.aturdido && p.fx.canalGolagore) return this.velocidadBase(p) * HABILIDADES.fortalezaGolagore.mueve;   // Golagore (Seba 13-11): camina al 50% en el Núcleo
    if (p.esMuneco) return 0;
    if (p.fx.aturdido || p.fx.empujeAldor || p.fx.dashKiro || p.fx.saltoGol || canalizando(p.fx) || p.fx.canalLluvia || p.fx.jetpack || p.fx.saltoLanza || p.fx.saltoPatada || p.fx.estocadaV || p.fx.danzaCarmesi || p.fx.vendaval) return 0;   // Lei: quieta en el aire
    if (p.build && HEROES[p.build.heroe]?.pasiva === 'pasoSigiloso' && this.combatTime - (p.ultimoDano ?? -99) >= 3) return this.velocidadBase(p) * 1.1;   // Takichi
    return this.velocidadBase(p);
  }
  velocidadBase(p) {
    let v = p.st.velocidad;
    if (p.fx.enTela) v *= 1 + (p.fx.enTela.vel ?? p.fx.enTela.buff);   // Aracnida sobre su tela
    if (p.fx.carga) v *= 1 + 0.01 * p.fx.carga.n;
    if (p.fx.tormentaHenrik) v *= 1 + (p.fx.tormentaHenrik.vel || 0);
    if (p.fx.velBuki) v *= 1 + HABILIDADES.vientoBuki.vel;   // Buki (r5): hoja de la ronda, +10% (no se acumula)
    if (p.fx.fuga) v *= 1 + p.fx.fuga.pct;
    if (p.fx.mayhem) v *= 1.3;
    if (p.fx.manto) v *= 1 + p.fx.manto.vel;          // Shai: Manto de luz
    if (p.fx.impulsoShai) v *= 1 + p.fx.impulsoShai.vel;   // Shai: tras matar con el backstab
    if (p.fx.pacto) v *= 1.05;                         // Shai: Pacto de sangre
    if (p.fx.espirituFenix) v *= 1 + p.fx.espirituFenix.n.vel;   // Ash
    if (p.fx.polvo) v *= 1 + p.fx.polvo.n.vel;
    if (p.fx.flotar) v *= 1.05;   // Lei: Flotar
    if (p.fx.energiaKaio) v *= 1 + HABILIDADES.energiaKaio.vel;   // Kaio: Imbuir energía
    if (p.fx.nubeJuice && this.esJuice(p)) v *= 1 + HABILIDADES.nubeJuice.vel;
    if (p.fx.prisaMiller && this.esMiller(p)) v *= 1 + HABILIDADES.rodadaMiller.vel2;   // Miller: +10% tras la rodada
    if (p.fx.tragoTon && this.esTon(p)) v *= 1 + HABILIDADES.tragoTon.vel;
    if (p.fx.provocadoArkion && !p.esUnidad) v *= 1 + HABILIDADES.ondaArkion.velProvocado;   // Arkion (Seba r7): el provocado va 25% más rápido hacia él
    if (p.fx.arenaRonin) v *= 1 + HABILIDADES.arenaRonin.vel; if (p.fx.arenaRoninRival) v *= 1 - HABILIDADES.arenaRonin.lentoRival;   // Ronin: en su arena
    if (p.fx.impulsoReuk) v *= 1 + PASIVAS.impulsoReuk.vel;   // Reuk: Impulso
    if (p.fx.impulsoHamsa) v *= 1 + HABILIDADES.impulsoHamsa.vel;   // Hamsa: ulti
    if (p.fx.prisaHamsa) v *= 1 + HABILIDADES.rayoHamsa.prisa * p.fx.prisaHamsa.n;   // Hamsa: rayo
    if (p.fx.pesadoArkion) v *= 1 - HABILIDADES.escudoArkion.lento;   // Arkion: pesado con la coraza
    if (p.fx.corrupcionArkion && this.esArkion(p)) v *= 1 + HABILIDADES.corrupcionArkion.vel * (p.fx.corrupcionArkion.n || 0);   // Arkion: +5% por héroe enemigo en su zona   // Ton: +25% tras el trago   // Juice (Seba 29-11): +15% de velocidad con la Nube tóxica
    if (this.esAzka(p) && this.zones.some(z => z.kind === 'petalosAzka' && z.owner === p.id && Math.hypot(p.x - z.x, p.y - z.y) <= z.r)) v *= 1 + HABILIDADES.petalosAzka.vel;   // Azka (Seba 28-11): +10% de velocidad dentro de su Campo de pétalos
    if (p.kaioT !== undefined && this.kaioPas(p) === 1) v *= 1 + PASIVAS.ritmoKaio.vel;   // Kaio: Ritmo de combate
    if (p.fx.cargaLegios) v *= 1 + HABILIDADES.cargaLegios.n1.vel * this.etapaCarga(p.fx.cargaLegios);   // Legios: +20% por segundo de carga
    if (p.fx.auraRey) v *= 1 + p.fx.auraRey.vel;   // Legios: Por el Rey
    if (p.fx.olaVel) v *= 1 + p.fx.olaVel.v;   // Ora: la ola acelera a los aliados
    if (p.fx.prisaBambaa) v *= 1 + HABILIDADES.calacaBambaa.prisa;   // Bambaa: la calaca alcanzó a un héroe
    if (p.fx.cazaZinro) v *= 1 + HABILIDADES.trampasZinro.prisa;   // Zinro: cerca de un enemigo atrapado, +10%
    if (p.fx.templeAldor) v *= 1.05;   // Aldor: Temple de enano
    if (p.fx.ascension) v *= 1 + p.fx.ascension.n.vel;   // Lire: Ascensión élfica
    if (p.fx.luzMina) v *= 1 + p.fx.luzMina.vel;   // Jürgen: Lámpara de mina   // Vario: Polvo de estrellas
    if (p.resonancia && this.combatTime - p.resonancia.t <= 4) v *= 1 + 0.03 * p.resonancia.n;   // Æthar: Resonancia rúnica
    if (p.build && HEROES[p.build.heroe]?.pasiva === 'furiaBosque') {   // Trelgon: +3% por héroe enemigo cerca (máx. 30%)
      let n = 0;
      for (const q of this.players.values()) if (q.alive && q !== p && this.teamOf(q.id) !== this.teamOf(p.id) && dist(q, p) < 250) n++;
      v *= 1 + Math.min(0.3, (PASIVAS.furiaBosque.pct || 0.03) * n);
    }
    if (p.fx.nephilim) v *= 1 + p.fx.nephilim.n.bono;   // Driiar
    if (HEROES[p.build?.heroe]?.pasiva === 'mantoSombras') v *= 1 + 0.1 * this.presasTenebris(p);   // Tenebris (Seba 05-11): +10% por héroe enemigo con 25% de vida o menos
    let lento = p.fx.slow ? 1 - p.fx.slow.mult : 0;   // Seba (30-10): todos los lentos se suman, con tope (mínimo 25% de velocidad)
    if (p.fx.encadenado) lento += p.fx.encadenado.lento;   // Grillete de roca (Tek'Tal)
    if (p.fx.encadenando) lento += p.fx.encadenando.lento;   // Tek'Tal también queda lento
    return v * Math.max(LENTO_MINIMO, 1 - lento);
  }

  revelar(p) {
    p.revelado = 1.5; p.hidden = false;
    if (p.fx && p.fx.invisible) { delete p.fx.invisible; this.emit({ k: 'humo', x: p.x | 0, y: p.y | 0, chico: true }); }   // Takichi: atacar lo revela
  }

  basicAttack(p, ang = null, dd = null) {
    if (p.fx.canalArenaRonin || p.fx.tironRonin || p.fx.lanzaLatigoRonin) return;   // Ronin: ocupado
    if (p.fx.avanceReuk || p.fx.dashReuk || p.fx.canalCorteReuk || p.fx.saltoReuk || p.fx.conoReuk) return;   // Reuk: ocupado con una habilidad
    if (p.fx.saltoIkik || p.fx.montaIkik || p.fx.ratasIkik || p.fx.canalMartilloIkik || p.fx.canalTunelIkik || p.fx.tunelIkik) return;   // Ikik: saltando, hecho ratas, alzando el bastón o bajo tierra no ataca
    if (p.fx.pesadoArkion || p.fx.canalEscudoArkion || p.fx.canalOndaArkion || (p.fx.provocadoArkion && !this._forzadoArkion)) return;   // Arkion: con la coraza no ataca; provocado solo le pega a Arkion
    if (p.fx.canalBlast || p.fx.rafagaAnn || p.fx.saltoAnn || p.fx.paraguasAnn || p.fx.saltoBipper || p.fx.ganchoKaio || p.fx.montaBipper || p.fx.rayoArgus || p.fx.bolaArgus || p.fx.giroHazak || p.fx.canalTon || p.fx.bebeTon) return;   // Xerxius canalizando / Ann en la ráfaga o saltando: sin básicos
    if (p.esMuneco) return;
    if (p.fx.encantado || p.fx.polvo || p.fx.estocadaV || p.fx.danzaCarmesi || p.fx.vendaval || p.fx.dashKiro || p.fx.cargaGolagore || p.fx.canalGolagore || p.fx.saltoGol || p.fx.hundidoSmok || p.fx.dashRin) return;   // Lei: no ataca mientras levita   // Vatrius: no ataca mientras se lanza o danza   // Vario: encantado no ataca; con el polvo tampoco (Seba 02-11)   // Vario: encantado no ataca
    const at = p.st.ataque;
    if (this.esAzka(p)) this.desenvaineAzka(p);   // Azka: ¿sale desenvainando?
    p.cd[0] = CONFIG.CADENCIA;
    p.cargas = Math.max(0, p.cargas - 1);
    if (this.esMiller(p)) this.recargaMillerTry(p);   // Miller: Mano rápida
    this.revelar(p);
    if (Number.isFinite(ang)) this._apunte = { a: ang, d: dd };
    else if (Number.isFinite(p.input.a)) this._apunte = { a: p.input.a };
    if (this.disparoBuki && this.disparoBuki(p)) return;   // Buki: dardo de sueño
    if (p.fx.ascension && p.fx.ascension.quedan > 0) {   // Lire: Ascensión élfica — cada carga mejorada es una ráfaga de flechas verdes
      const H = HABILIDADES.ascensionElfica, f = p.fx.ascension;
      const { a } = this.aim(p, at.alcance);
      p.facing = a;
      for (let i = 0; i < H.flechas; i++) {   // salen escalonadas: las siguientes parten un poco atrás, así se ven una tras otra
        this.spawnProj(p, a, { vel: H.vel, alcance: at.alcance + i * H.vel * H.entre, radio: 6, dmg: f.n.dano, tipo: 'fis', basico: true, spr: 'flechaElfica', efecto: 'flechaElfica', extra: f.n, deUlti: true });
        const pr = this.projectiles[this.projectiles.length - 1];
        if (pr && i) { pr.x -= Math.cos(a) * H.vel * H.entre * i; pr.y -= Math.sin(a) * H.vel * H.entre * i; }
      }
      if (--f.quedan <= 0) f.t = Math.min(f.t, H.cola);
      this.emit({ k: 'rafagaElfica', x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
      this._apunte = null;
      return;
    }
    if (p.fx.abanicosViento) {   // Lei: Abanicos al viento — el básico pasa a ser un abanico lanzado
      const H = HABILIDADES.abanicosViento, f = p.fx.abanicosViento;
      const { a } = this.aim(p, H.alcance);
      p.facing = a;
      this.spawnProj(p, a, { vel: H.vel, alcance: H.alcance, radio: 7, dmg: p.st.dano + f.n.extra, tipo: 'fis', basico: true, spr: 'abanicoVuelo', efecto: 'abanicoViento', extra: f.n });
      if (--f.quedan <= 0) delete p.fx.abanicosViento;
      this._apunte = null;
      return;
    }
    if (at.tipo === 'dual') {   // Zinro (Seba 22-11): cuchillo si hay un enemigo en rango cuerpo a cuerpo; si no, boleadora a distancia
      let cerca = null, bd = 1e9;
      for (const e of this.enemigos(p.id, false)) {
        if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || ((e.hidden || (e.fx && e.fx.invisible)) && !(e.fx && e.fx.expuesto))) continue;
        const d = dist(e, p) - (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR); if (d <= at.rango && d < bd) { bd = d; cerca = e; }
      }
      if (cerca) { const a = Math.atan2(cerca.y - p.y, cerca.x - p.x); p.facing = a; this.meleeArc(p, a, at.rango + CONFIG.RADIO_JUGADOR, at.arco, p.st.dano); }
      else {
        const { a } = this.aim(p, at.alcance); p.facing = a;
        this.spawnProj(p, a, { vel: at.vel, alcance: at.alcance, radio: 6, dmg: at.danoDist * p.st.dano / HEROES.zinro.dano, tipo: 'fis', basico: true, spr: 'kunaiZinro' });
        this.emit({ k: 'tiraBolea', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
      }
      this._apunte = null;
      return;
    }
    if (at.tipo === 'melee') {
      const so = p.fx.sobre;   // Trelgon gigante: más alcance y más daño
      const rango = so ? at.rango * (1 + so.n.rango) : at.rango;
      const { a } = this.aim(p, rango + 150);
      p.facing = a;
      if (p.fx.punosFenix) { this.golpeFenix(p, a); return; }   // Ash: destello de fénix
      this.meleeArc(p, a, rango, so ? 180 : at.arco, p.st.dano * (so ? 1 + so.n.dano : 1) * (p.fx.nephilim ? 1 + p.fx.nephilim.n.bono : 1));   // Seba (28-10): gigante barre media vuelta
    } else if (at.tipo === 'parabola') {
      // Biteroi: bomba que cae en el punto apuntado (pasa por encima de todo) y explota en área chica
      let a, largo;
      if (this._apunte) { a = this._apunte.a; largo = this.distApunte(at.alcance); }
      else {
        // Apuntado automático: anticipa dónde va a estar el rival cuando caiga la bomba
        const t = this.target(p, at.alcance);
        if (t) {
          const v = t.esUnidad ? 0 : this.velocidadDe(t);
          const fx = t.x + (t.input ? t.input.mx * v : 0) * at.vuelo, fy = t.y + (t.input ? t.input.my * v : 0) * at.vuelo;
          a = Math.atan2(fy - p.y, fx - p.x); largo = Math.min(at.alcance, Math.hypot(fx - p.x, fy - p.y));
        } else { a = p.facing; largo = at.alcance; }
      }
      p.facing = a;
      this.lanzarParabola(p, p.x + Math.cos(a) * largo, p.y + Math.sin(a) * largo, at.vuelo, at.area, p.st.dano, 'fis', this.cuentaBombaBiteroi ? { brasas: this.cuentaBombaBiteroi(p) } : {});
    } else if (at.tipo === 'escopeta') {
      // Jürgen (Seba 05-11): escopetazo a corta distancia — perdigones en abanico; cada 4.º sale con 3 más (Cartucho doble)
      const { a } = this.aim(p, at.alcance);
      p.facing = a;
      p.tirosEscopeta = (p.tirosEscopeta || 0) + 1;
      const doble = HEROES[p.build?.heroe]?.pasiva === 'cartuchoDoble' && p.tirosEscopeta % 4 === 0;
      const n = at.perdigones + (doble ? 3 : 0), dmg = p.st.dano / at.perdigones;
      for (let i = 0; i < n; i++) {
        const off = (i - (n - 1) / 2) * at.abre * (doble ? 0.8 : 1);
        this.spawnProj(p, a + off, { vel: at.vel * (0.94 + 0.12 * ((i * 7) % 5) / 4), alcance: at.alcance * (0.9 + 0.1 * ((i * 3) % 4) / 3), radio: at.radio, dmg, tipo: 'fis', basico: true, spr: at.proj });
      }
      this.emit({ k: 'escopetazo', x: p.x | 0, y: p.y | 0, a: +a.toFixed(2), d: doble ? 1 : 0 });
    } else if (at.tipo === 'rafaga') {
      // Gaia (Seba 29-10): cada carga suelta 3 proyectiles seguidos; cada uno sale hacia donde apuntas en ese momento
      const manual = this._apunte ? this._apunte.a : null;
      const { a } = this.aim(p, at.alcance);
      p.facing = a;
      this.aplicarEfecto(p, 'rafagaGaia', { t: at.tiros * at.cada + 0.1, restan: at.tiros, prox: 0, a0: manual });
    } else {
      const { a } = this.aim(p, at.alcance);
      p.facing = a;
      const mr = p.fx.manosRayo;   // Rasho: Manos de rayo
      if (this.esArgus(p)) this.emit({ k: 'trazoArgus', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });   // Argus: traza la runa con la varita
      if (this.esPippin(p)) this.emit({ k: 'lanzaOrbePippin', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });   // Pippin: destello en la mano
      if (this.esHazak(p)) { p.ladoHazak = (p.ladoHazak || 0) ? 0 : 1; this.emit({ k: 'tajoHazak', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2), l: p.ladoHazak }); }   // Hazak: tajo con onda, alterna la cimitarra
      const estE = this.esEliza(p) && p.elizaLista;   // Eliza: Noche estrellada (el 4.º básico se ve dorado; si acierta, cae una estrella)
      this.spawnProj(p, a, { vel: at.vel, alcance: at.alcance, radio: at.radio, dmg: p.st.dano * (mr ? 1 + mr.n.dano : 1), tipo: 'fis', basico: true, spr: mr ? 'rayoBolaCargada' : estE ? 'estrellaEliza' : at.proj,
        efecto: mr ? 'manosRayo' : null, extra: mr ? mr.n : null });
    }
    this._apunte = null;
  }

  // Bomba en parábola: se ve volando y su sombra en el suelo; explota al caer
  lanzarParabola(p, x, y, t, r, dmg, tipo, extra = {}) {
    const fin = { x, y };
    this.clampWall(fin);
    const ox = p.x, oy = p.y, owner = p.esUnidad ? p.owner : p.id;
    this.zones.push({ id: this.nextId++, kind: 'bomba', x: fin.x, y: fin.y, ox: p.x, oy: p.y - 10, r, t, total: t,
      fin: () => {
        // Ora (12-11): una bomba en parábola que cruza o cae en una burbuja enemiga también se debilita (no las de ultis)
        const red = extra.ulti ? 0 : this.cruzaBurbuja(owner, ox, oy, fin.x, fin.y);
        if (red) this.emit({ k: 'mojado', x: fin.x | 0, y: fin.y | 0 });
        this.explotar(p, fin.x, fin.y, r, dmg * (1 - red), tipo, extra);
        if (extra.brasas) this.brasasBiteroi(p, fin.x, fin.y, r);
      } });
  }

  explotar(p, x, y, r, dmg, tipo, o = {}) {
    this.emit({ k: 'boom', x: x | 0, y: y | 0, r });
    const centro = { x, y };
    // Objetivos: enemigos (con sus invocaciones). Con fuegoAmigo también aliados y el propio lanzador.
    const lista = o.fuegoAmigo ? [...this.players.values()].filter(q => q.alive).concat(this.units.filter(u => u.alive && u.enemigo)) : this.enemigos(p.id);
    if (o.propio && p.alive && !p.esUnidad) lista.push(p);   // Biteroi: el bombazo también lo daña a él
    for (const e of lista) {
      if (distA(e, centro) > r + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
      this.damage(e, dmg, p, { tipo, desde: centro, ulti: !!o.ulti });
      if (tipo !== 'fis' || o.empuje) this.knock(e, x, y, o.empuje || 70);   // Seba (30-10): los ataques básicos no empujan
    }
  }

  meleeArc(p, a, rango, arcoDeg, dmg) {
    // Kiro: atacar lo revela en el pozo (vuelve a esperar 0,75 s) y gasta un golpe de la Tormenta de arena (aunque falle)
    p.kiroOculto = 0;
    p._kiroUlti = 0;
    if (p.annBuff && this.combatTime >= p.annBuff && this.combatTime <= p.annBuff + HABILIDADES.paraguasAnn.buff) { p.annBuff = 0; dmg += HABILIDADES.paraguasAnn.extra; this.emit({ k: 'annGolpeFuerte', x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) }); }   // Ann: tras el paraguas, +25
    // Kaio: +5% de daño en la fase de daño de la pasiva; Ráfaga de puños gasta un golpe potenciado (aturde 0,5 s)
    p._kaioG = null;
    if (p.kaioT !== undefined && this.kaioPas(p) === 2) dmg *= 1 + PASIVAS.ritmoKaio.dano;
    if (p.fx && p.fx.golpesKaio && p.fx.golpesKaio.n > 0) { const g = p.fx.golpesKaio; g.n--; p._kaioG = g; this.emit({ k: 'punoKaio', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2), n: g.n }); }
    if (p.kiroEmbos) { p.kiroEmbos = false; dmg += HABILIDADES.pozoArena.emboscada; this.emit({ k: 'emboscadaKiro', x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) }); }   // Kiro: emboscada desde el pozo (se gasta aunque falle)
    if (p.fx && p.fx.tormentaKiro) {
      const v = p.fx.tormentaKiro; v.golpe++; p._kiroUlti = v.golpe;
      if (v.golpe === 1) dmg += v.n.extra;
      if (v.golpe >= 3) { delete p.fx.tormentaKiro; this.tornadoKiro(p, a, v.n); }
      this.emit({ k: 'golpeTormenta', x: p.x | 0, y: p.y | 0, a: +a.toFixed(2), g: v.golpe });
    }
    // Legios: el básico gasta la carga acumulada (si ataca durante la carga, gasta lo que lleva)
    // Seba (12-11): solo se gasta si el básico golpea a un enemigo
    p._golpeCarga = null;
    if (p.fx && p.fx.cargaLegios) { const s = this.etapaCarga(p.fx.cargaLegios), n = HABILIDADES.cargaLegios.n1; if (s > 0) p._golpeCarga = { s, dano: Math.round(n.dano * s), silencio: n.silencio * s, lento: n.lento * s }; }
    const half = (arcoDeg * Math.PI / 180) / 2;
    let reducido = false, golpeoVat = false, danoSed = 0;
    this.emit({ k: 'slash', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2), r: rango, w: +(half * 2).toFixed(2), c: p.colorIdx, h: p.fx.nephilim ? 'nephilim' : p.build.heroe, gr: p.fx.sobre ? 1 : 0 });
    const lista = p.fx.sobre ? this.enemigos(p.id).filter(q => { const pt = puntoDe(q, p), d = dist(pt, p); return d <= rango + CONFIG.RADIO_JUGADOR && (d <= CONFIG.RADIO_JUGADOR || angDiff(Math.atan2(pt.y - p.y, pt.x - p.x), a) <= half + 0.25) && !this.cruzaRoca(p.x, p.y, pt.x, pt.y); }) : this.objetivoMelee(p, a, rango, half);   // Trelgon gigante sigue barriendo media vuelta
    for (const q of lista) {
      const vat = HEROES[p.build?.heroe]?.pasiva === 'gotasSangre', sed = vat && p.fx.sedSangre;
      const extraSed = sed && q.kind !== 'muro' ? Math.max(0, q.st ? q.st.vidaMax : (q.maxHp || q.hp)) * sed.n.pct : 0;   // Sed de sangre (Seba 28-11, V11.7): +6% de la vida MÁXIMA del enemigo
      const cg = p._golpeCarga;   // Legios: golpe cargado de la Carga de caballería
      const hizo = this.damage(q, dmg + extraSed + (cg ? cg.dano : 0), p, { tipo: 'fis', basico: true, gotaSed: !!(sed && sed.quedan === 1) });
      if (hizo > 0 && HEROES[p.build?.heroe]?.pasiva === 'templeEnano') {   // Aldor (Seba 12-11, V6.5): cada 4.º básico que golpea empuja
        const P = PASIVAS.templeEnano; p.golpesAldor = (p.golpesAldor || 0) + 1;
        if (p.golpesAldor >= P.cada) { p.golpesAldor = 0; if (q.alive) this.empujeAldor(p, q, p.x, p.y, P.empuje, P.empujeDur); }
      }
      if (p._kaioG && hizo > 0) {   // Kaio: golpe potenciado — aturde y suma para el estallido (V10.5: estaba dentro del bloque de Aldor y nunca contaba)
        const g = p._kaioG; g.hits.set(q, (g.hits.get(q) || 0) + 1);
        if (q.alive) this.aplicarEfecto(q, 'aturdido', { t: HABILIDADES.golpesKaio.aturde });
        this.emit({ k: 'aturdeKaio', x: q.x | 0, y: q.y | 0 });
      }
      if (p._kiroUlti && hizo > 0 && q.alive) {   // Kiro: efectos de los golpes 1 y 2 de la Tormenta de arena
        const N = HABILIDADES.tormentaArena.n1;
        this.emit({ k: 'arenaGolpe', x: q.x | 0, y: q.y | 0, g: p._kiroUlti });
        if (p._kiroUlti === 1) { this.aplicarEfecto(q, 'slow', { t: 5, mult: 1 - N.lento1, k: 'tormentaKiro1' }); this.aplicarEfecto(q, 'arenadoKiro', { t: 5 }); }
        if (p._kiroUlti === 2) { if (!q.esUnidad) this.aplicarEfecto(q, 'confusoKiro', { t: HABILIDADES.tormentaArena.confusion }); this.aplicarEfecto(q, 'slow', { t: HABILIDADES.tormentaArena.confusion, mult: 1 - N.lento2, k: 'tormentaKiro2' }); }
      }
      if (cg && hizo > 0) {   // Legios: golpe cargado — silencio y lento al golpeado y a los enemigos en un radio pequeño alrededor (+daño a esos también)
        p._golpeCarga = null; delete p.fx.cargaLegios;
        const H = HABILIDADES.cargaLegios, centro = { x: q.x, y: q.y };
        this.emit({ k: 'golpeLegios', x: q.x | 0, y: q.y | 0, s: cg.s, r: H.radio });
        for (const e of this.enemigos(p.id, false)) {
          if (e.kind === 'muro' || !e.alive || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          if (e !== q && dist(e, centro) > H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          if (e !== q) this.damage(e, cg.dano, p, { tipo: 'mag', desde: centro, juicio: true });
          if (!e.alive) continue;
          if (!e.esUnidad) this.aplicarEfecto(e, 'silence', { t: cg.silencio });
          this.aplicarEfecto(e, 'slow', { t: H.lentoDur, mult: 1 - cg.lento, k: 'cargaLegios' });
          e.fx.selloLegios = { t: Math.max(cg.silencio, H.lentoDur), s: cg.s };   // status visible
        }
      }
      if (vat && hizo > 0) {
        if (sed) { golpeoVat = true; danoSed += hizo; if (sed.quedan === 1) this.emit({ k: 'golpeSangre', x: q.x | 0, y: q.y | 0, n: this.gotasDe(q) }); }
      }
      // Takichi (Seba 29-10): cada básico que daña baja 0,25 s la recarga de sus habilidades 1 y 2
      // Shai (Seba 30-10): Pacto de sangre — cada 3 ataques al mismo enemigo en 3 s explota un sello (15 de daño y +5% de velocidad 3 s)
      if (hizo > 0 && HEROES[p.build?.heroe]?.pasiva === 'pactoSangre') {
        const c = p.pactoN || (p.pactoN = {}), r = c[q.id];
        if (!r || this.combatTime - r.t > 3) c[q.id] = { n: 1, t: this.combatTime };
        else r.n++;
        if (c[q.id].n >= 3) {
          c[q.id] = null;
          this.emit({ k: 'sello', x: q.x | 0, y: q.y | 0 });
          if (q.alive) this.damage(q, 10, p, { tipo: 'mag', desde: p });   // Seba (05-11): 15 → 10
          this.aplicarEfecto(p, 'pacto', { t: 3 });
          if (!q.esUnidad) this.emit({ k: 'txt', x: q.x | 0, y: q.y | 0, s: 'PACTO DE SANGRE' });
        }
      }
      // Tek'Tal (Seba 29-10): cada tercer puñetazo al mismo enemigo lo deja lento 10% por 4 s
      if (hizo > 0 && q.alive && HEROES[p.build?.heroe]?.pasiva === 'temblor') {
        const c = p.temblor || (p.temblor = {});
        c[q.id] = (c[q.id] || 0) + 1;
        if (c[q.id] >= 3) {
          c[q.id] = 0;
          this.aplicarEfecto(q, 'slow', { t: 4, mult: 0.9, k: 'temblor' });
          this.emit({ k: 'boom', x: q.x | 0, y: q.y | 0, r: 26, c: 'piedra' });
          if (!q.esUnidad) this.emit({ k: 'txt', x: q.x | 0, y: q.y | 0, s: 'TEMBLOR' });
        }
      }
    }
    // Vatrius: el golpe de sangre se gasta; la Sed de sangre cuenta golpes que dieron
    // Vatrius (Seba 05-11, V4.3): cada golpe de la Sed de sangre gasta una carga; el 3.º cura lo mismo que el daño que hizo
    if (golpeoVat && p.fx.sedSangre) { const f = p.fx.sedSangre; if (f.quedan === 1) this.heal(p, danoSed, p); if (--f.quedan <= 0) delete p.fx.sedSangre; }
    if (p._kaioG && p._kaioG.n <= 0) { const g = p._kaioG; if (p.fx.golpesKaio === g) delete p.fx.golpesKaio; this.detonaKaio(p, g); }   // Kaio: el 4.º golpe hace estallar la energía
    p._kaioG = null;
  }

  spawnProj(p, a, o) {
    if (o && o.spr === 'balaMiller') this.emit({ k: 'fogonazoMiller', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
    if (o && (o.spr === 'dardoBuki' || o.spr === 'dardoSuenoBuki')) this.emit({ k: 'soplaBuki', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });   // Buki: sopla la cerbatana
    if (o && o.spr === 'paginaClare') this.emit({ k: 'lanzaClare', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });   // Clare: el grimorio brilla al lanzar
    if (o && o.spr === 'esquirlaBasicaAnya') this.emit({ k: 'lanzaAnya', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });   // Anya: estira la mano al lanzar
    if (o && o.spr === 'rayoHenrik') this.emit({ k: 'disparoHenrik', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });   // Henrik (r3): dispara con la palma del brazo robótico
    if (o && o.spr === 'saetaHamsa') this.emit({ k: 'saetaHamsaSale', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });   // Hamsa: el guante brilla al disparar   // Miller: fogonazo del revólver
    if (this.hayMuroNymora()) this.saltoMuroNymoraDe(p);   // Nymora: si saltó a través de su muro, dispara desde su lado
    o = { ...o, vel: o.vel * RITMO.proyectil };   // ritmo global (config.js)
    const start = p.esUnidad ? 10 : CONFIG.RADIO_JUGADOR + 4;
    const owner = p.esUnidad ? p.owner : p.id;
    const own = this.players.get(owner);
    this.projectiles.push({
      id: this.nextId++, owner, colorIdx: own ? own.colorIdx : 0,
      x: p.x + Math.cos(a) * start, y: p.y + Math.sin(a) * start,
      vx: Math.cos(a) * o.vel, vy: Math.sin(a) * o.vel,
      left: o.alcance, radio: o.radio || 5, dmg: o.dmg, dmgInv: o.dmgInv, tipo: o.tipo || 'fis', spr: o.spr,
      efecto: o.efecto || null, basico: !!o.basico, deUlti: !!(o.deUlti || this._enUlti || (p.esUnidad && p.deUlti)), inst: o.inst || this._castInst || null,   /* Seba (12-11, V6.8): lo que disparan las invocaciones de ultis (torreta de Jürgen, dragón de Maidas…) cuenta como de ulti */ soloJugadores: !!o.soloJugadores, atraviesa: !!o.atraviesa, sinEmpuje: !!o.sinEmpuje, extra: o.extra, src: p.esUnidad ? p : null,
    });
    // Seba (10-11, V5.7): si se dispara pegado al muro de Aldor, el proyectil nace del lado del tirador (no del otro lado de la roca)
    const pr = this.projectiles[this.projectiles.length - 1], f = this.frenaMuroAldor({ ...pr, x: p.x, y: p.y }, pr.x, pr.y);
    if (f) { pr.x = p.x; pr.y = p.y; }
  }

  // Maidas: daño y quemadura del Pulso de fuego
  golpePulso(pr, e, owner) {
    this.damage(e, pr.dmg, owner, { tipo: 'mag', desde: pr });
    if (e.alive && e.kind !== 'muro') this.aplicarEfecto(e, 'burn', { t: HABILIDADES.pulso.n1.quema || 3, dps: pr.extra, src: pr.owner, k: 'pulso' });
  }

  impacto(pr, hit) {
    const owner = this.players.get(pr.owner);
    const src = pr.src && pr.src.alive ? pr.src : owner || null;
    switch (pr.efecto) {
      case 'dardoSuenoBuki': { this.impactoSuenoBuki(pr, hit, src); return; }   // Buki
      case 'esquirlaAnya': { this.impactoEsquirlaAnya(pr, hit, src); return; }   // Anya
      case 'brasaTorreta': {   // Jürgen: brasa de la torreta
        if (!hit) return;
        this.damage(hit, pr.dmg, owner, { tipo: 'mag', ulti: true, desde: pr });
        const u = pr.extra;
        return;
      }
      case 'pulso': {
        const R = HABILIDADES.pulso.radio;
        this.emit({ k: 'boom', x: pr.x | 0, y: pr.y | 0, r: R });
        for (const e of this.enemigos(pr.owner)) {
          if (distA(e, pr) > R + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          if (pr.tocados && pr.tocados.has(e.id)) continue;   // ya lo alcanzó en el trayecto
          if (pr.ladoMuro && this.cruzaRoca(pr.x, pr.y, e.x, e.y)) continue;   // Seba (09-11): al otro lado del muro de Aldor no llega
          this.golpePulso(pr, e, owner);
        }
        return;
      }
      case 'piedra':
        if (!hit) return;
        this.damage(hit, hit.esUnidad ? pr.dmgInv : pr.dmg, owner, { tipo: 'mag' });
        this.knock(hit, pr.x - pr.vx * 0.05, pr.y - pr.vy * 0.05, 60);
        return;
      case 'tiroBosque': {
        // Seba (28-10): 125 al primero; 3 rebotes de 25% menos cada uno; si no hay otro enemigo cerca, vuelve al mismo
        if (!hit) return;
        const n = pr.extra, H = HABILIDADES.tiroBosque;
        this.damage(hit, n.dano, owner, { tipo: 'mag', ulti: true });
        if (hit.alive) this.aplicarEfecto(hit, 'marcaLire', { t: n.marcaDur, mult: 1 + n.marca });   // Seba (29-10)
        const rebote = (i, actual, dmg) => {
          if (i > H.rebotes || !actual) return;
          let sig = null, bd = H.radioRebote;
          for (const e of this.jugadoresEnemigos(pr.owner)) { if (e === actual || e.esUnidad || e.hidden) continue; const d = dist(e, actual); if (d < bd) { bd = d; sig = e; } }
          if (!sig) sig = actual.alive ? actual : null;
          if (!sig) return;
          this.zones.push({ id: this.nextId++, kind: 'nada', x: sig.x, y: sig.y, r: 0, t: 0.2, total: 0.2, fin: () => {
            if (!sig.alive) return;
            if (sig === actual) this.emit({ k: 'ring', x: sig.x | 0, y: sig.y | 0, r: 26, c: 'vida' });
            else this.emit({ k: 'bolt', x1: actual.x | 0, y1: actual.y | 0, x2: sig.x | 0, y2: sig.y | 0, c: 'bosque' });
            this.damage(sig, dmg, owner, { tipo: 'mag', ulti: true });
            if (sig.alive) this.aplicarEfecto(sig, 'marcaLire', { t: n.marcaDur, mult: 1 + n.marca });
            rebote(i + 1, sig, dmg * H.baja);
          } });
        };
        rebote(1, hit, n.dano * H.baja);
        return;
      }
    }
    if (pr.efecto === 'discoGaia') {
      // Gaia (Seba 29-10): 3 golpes que suben (50/100/125 y 1,5/2/2,5 s); rebota al azar, sin repetir al mismo seguido
      if (!hit || hit.kind === 'muro') return;
      const n = pr.extra, H = HABILIDADES.discoGaia;
      const golpe = (i, e) => {
        if (!owner || !e.alive) return;
        this.damage(e, n.danos[i], owner, { tipo: 'mag', desde: pr });
        this.emit({ k: 'boom', x: e.x | 0, y: e.y | 0, r: 22, c: 'gaia' });
        if (e.alive) this.aturdirGaia(owner, e, n.aturde[i]);
        if (i + 1 >= n.danos.length) return;
        const cand = this.enemigos(pr.owner, false).filter(q => q !== e && q.alive && dist(q, e) <= H.radioRebote + (q.esUnidad ? 10 : CONFIG.RADIO_JUGADOR) && !(q.esUnidad && UNIDADES[q.kind]?.invulnerable) && !this.cruzaRoca(e.x, e.y, q.x, q.y));   // Seba (10-11): el rebote no cruza el muro de Aldor
        if (!cand.length) return;
        const sig = cand[Math.floor(Math.random() * cand.length)];
        this.zones.push({ id: this.nextId++, kind: 'nada', x: sig.x, y: sig.y, r: 0, t: H.rebote, total: H.rebote, fin: () => {
          if (!sig.alive) return;
          this.emit({ k: 'bolt', x1: e.x | 0, y1: e.y | 0, x2: sig.x | 0, y2: sig.y | 0, c: 'gaia' });
          golpe(i + 1, sig);
        } });
      };
      golpe(0, hit);
      return;
    }
    if (pr.efecto === 'dagaUlti') {
      // Shai (Seba 30-10): la cuchilla daña al primero que toca y se le clava (si es héroe) o se clava en el piso donde quedó;
      // a los 2 s vuelve a Shai: repite el daño al héroe donde estaba y daña a los enemigos que cruza
      if (!owner) return;
      const n = pr.extra, H = HABILIDADES.secretoTemplario;
      let clavado = null;
      if (hit && hit.kind !== 'muro') {
        this.damage(hit, n.dano, owner, { tipo: 'mag', ulti: true, desde: pr });
        this.emit({ k: 'boom', x: hit.x | 0, y: hit.y | 0, r: 12, c: 'gaia' });
        if (!hit.esUnidad && hit.alive) { clavado = hit; this.aplicarEfecto(hit, 'dagasShai', { t: H.vuelta + 1, n: (hit.fx.dagasShai ? hit.fx.dagasShai.n : 0) + 1 }); }
      }
      const ang = Math.atan2(pr.vy, pr.vx);
      const piso = clavado ? null : { id: this.nextId++, kind: 'dagaPiso', x: pr.x, y: pr.y, r: 6, a: ang, t: H.vuelta, total: H.vuelta };
      const vuelta = () => {
        if (!owner.alive) return;
        const q = clavado, x0 = q ? q.x : piso.x, y0 = q ? q.y : piso.y;
        if (q && q.alive) {
          this.damage(q, n.dano, owner, { tipo: 'mag', ulti: true, desde: owner });
          if (q.fx.dagasShai) { q.fx.dagasShai.n--; if (q.fx.dagasShai.n <= 0) delete q.fx.dagasShai; }
        }
        // Seba (30-10): la daga vuela de vuelta HASTA Shai (la persigue si se mueve) y daña a cada enemigo que cruza
        const a = Math.atan2(owner.y - y0, owner.x - x0), v = H.vel * RITMO.proyectil;
        this.projectiles.push({ id: this.nextId++, owner: owner.id, colorIdx: owner.colorIdx, x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          left: 9999, radio: 7, dmg: n.dano, tipo: 'mag', spr: 'dagaUlti', efecto: 'dagaVuelve', atraviesa: true, extra: n, vuelve: { golpes: new Set(q ? [q.id] : []), t: 0 } });
      };
      if (piso) { piso.fin = vuelta; this.zones.push(piso); }
      else this.zones.push({ id: this.nextId++, kind: 'nada', x: pr.x, y: pr.y, r: 0, t: H.vuelta, total: H.vuelta, fin: vuelta });
      return;
    }
    if (pr.efecto === 'corazon') {
      // Vario: cada rival recibe un solo corazón por lanzamiento; el central manda (si llega después de un lateral, completa el efecto)
      if (!hit || hit.esUnidad || !hit.alive || !owner) return;
      const L = pr.extra.lanz, ant = L.golpeados.get(hit.id);
      if (ant) return;   // Seba (05-11): cada rival recibe un solo corazón en total
      const n = pr.extra.n, mitad = !pr.extra.central && dist(hit, owner) > 80;   // Seba (05-11): cuerpo a cuerpo siempre cuenta como el principal
      const dano = n.dano * (mitad ? 0.5 : 1);
      L.golpeados.set(hit.id, pr.extra.central ? 'central' : 'lateral');
      this.damage(hit, dano, owner, { tipo: 'mag', desde: pr });
      if (hit.alive) { this.aplicarEfecto(hit, 'encantado', { t: n.dur * (mitad ? 0.5 : 1), src: owner.id, lento: n.lento }); this.emit({ k: 'txt', x: hit.x | 0, y: hit.y | 0, s: 'ENCANTADO' }); }
      this.emit({ k: 'boom', x: pr.x | 0, y: pr.y | 0, r: 22, c: 'magenta' });
      return;
    }
    if (pr.efecto === 'orbeNeph') {
      if (hit && hit.alive) this.damage(hit, pr.dmg, owner, { tipo: 'mag', desde: pr, ulti: true });
      if (hit && hit.alive && hit.fx && (!hit.fx.slow || hit.fx.slow.mult >= 1 - pr.extra.lento)) this.aplicarEfecto(hit, 'slow', { t: pr.extra.lentoDur, mult: 1 - pr.extra.lento, k: 'orbeNeph' });
      this.emit({ k: 'boom', x: pr.x | 0, y: pr.y | 0, r: 26, c: 'verde' });
      return;
    }
    if (pr.efecto === 'grillete') {
      // Tek'Tal (Seba 29-10): el primer héroe que golpea queda encadenado 4 s (sin daño)
      if (!hit || !owner || !owner.alive || hit.esUnidad) return;
      const n = pr.extra;
      this.aplicarEfecto(hit, 'encadenado', { t: n.dur, de: owner.id, lento: n.lento });
      if (hit.fx.encadenado) {
        owner.fx.encadenando = { t: n.dur, presa: hit.id, lento: n.lento };
        this.emit({ k: 'txt', x: hit.x | 0, y: hit.y | 0, s: '¡ENCADENADO!' });
        this.emit({ k: 'boom', x: hit.x | 0, y: hit.y | 0, r: 24, c: 'piedra' });
      }
      return;
    }
    if (pr.efecto === 'pegajosa') {
      if (!hit) return;
      this.aplicarEfecto(hit, 'bombaPegada', { t: pr.extra.dur, dano: pr.extra.dano, src: pr.owner });
      this.aplicarEfecto(hit, 'slow', { t: pr.extra.dur, mult: 0.5, k: 'pegajosa' });
      if (!hit.esUnidad) this.emit({ k: 'txt', x: hit.x | 0, y: hit.y | 0, s: '¡BOMBA PEGADA!' });
      return;
    }
    if (!hit) return;
    if (pr.efecto === 'gancho') {
      const own = this.players.get(pr.owner);
      this.damage(hit, pr.dmg, src, { tipo: pr.tipo, desde: pr });
      if (!hit.alive) return;
      // Seba (05-11): solo aturde si alcanza al enemigo desde el 85% del alcance máximo
      const lejos = Math.hypot(hit.x - pr.extra.x0, hit.y - pr.extra.y0) >= HABILIDADES.atraparPresa.alcance * HABILIDADES.atraparPresa.stunDesde - CONFIG.RADIO_JUGADOR;
      if (lejos) this.aplicarEfecto(hit, 'aturdido', { t: pr.extra.aturde });
      if (own && !(hit.esUnidad && (hit.kind === 'cucko' || UNIDADES[hit.kind]?.invulnerable || hit.kind === 'muro'))) {
        const a = Math.atan2(hit.y - own.y, hit.x - own.x), d0 = CONFIG.RADIO_JUGADOR * 2 + 4;
        this.aplicarEfecto(hit, 'arrastre', { t: 0.35, tx: own.x + Math.cos(a) * d0, ty: own.y + Math.sin(a) * d0 });
        this.emit({ k: 'seda', x1: own.x | 0, y1: own.y | 0, x2: hit.x | 0, y2: hit.y | 0 });
      }
      this.emit({ k: 'txt', x: hit.x | 0, y: hit.y | 0, s: '¡ATRAPADO!' });
      return;
    }
    if (pr.efecto === 'trueno' && !hit.esUnidad) {
      // Seba (05-11): 1,5 s después cae un rayo del cielo sobre el mismo enemigo: repite daño, lentitud y rebote
      const q = hit, dmg = pr.dmg, n = pr.extra, tipo = pr.tipo;
      this.zones.push({ id: this.nextId++, kind: 'nada', x: q.x, y: q.y, r: 0, t: HABILIDADES.trueno.segundo, total: HABILIDADES.trueno.segundo, sigue: q,
        fin: () => {
          if (!q.alive || !src || !src.alive) return;
          this.emit({ k: 'bolt', x1: q.x | 0, y1: (q.y - 140) | 0, x2: q.x | 0, y2: q.y | 0, c: 'rayo' });
          this.impacto({ ...pr, efecto: 'truenoCielo', x: q.x, y: q.y, vx: 0, vy: 0, dmg, extra: n, tipo }, q);
        } });
    }
    if (pr.efecto === 'trueno' || pr.efecto === 'truenoCielo' || pr.efecto === 'manosRayo') {
      const n = pr.extra;
      this.damage(hit, pr.dmg, src, { tipo: pr.tipo, desde: pr });
      if (pr.efecto !== 'manosRayo') { this.aplicarEfecto(hit, 'slow', { t: n.dur, mult: 0.5, k: 'trueno' }); this.emit({ k: 'txt', x: hit.x | 0, y: hit.y | 0, s: 'LENTO' }); }
      this.emit({ k: 'boom', x: hit.x | 0, y: hit.y | 0, r: 22, c: 'rayo' });
      // Rebote: al enemigo más cercano al golpeado (1 vez)
      const R = pr.efecto !== 'manosRayo' ? HABILIDADES.trueno.radioRebote : HABILIDADES.manosRayo.radioRebote;
      let sig = null, bd = R + CONFIG.RADIO_JUGADOR;
      for (const e of this.enemigos(pr.owner, false)) { if (e === hit || this.cruzaRoca(hit.x, hit.y, e.x, e.y)) continue; const d = dist(e, hit); if (d < bd) { bd = d; sig = e; } }   // Seba (10-11): el rebote no cruza el muro de Aldor
      if (sig) {
        this.emit({ k: 'bolt', x1: hit.x | 0, y1: hit.y | 0, x2: sig.x | 0, y2: sig.y | 0, c: 'rayo' });
        const mult = pr.efecto !== 'manosRayo' ? 0.5 : n.rebote;
        this.damage(sig, pr.dmg * mult, src, { tipo: pr.tipo, desde: pr });
        if (pr.efecto !== 'manosRayo') this.aplicarEfecto(sig, 'slow', { t: n.dur, mult: 0.75, k: 'trueno' });   // Seba: el rebote hace la mitad de todo
      }
      return;
    }
    if (pr.efecto === 'voleaZinro') { if (hit && owner) this.voleaAtar(owner, hit, pr); return; }   // Zinro: Volea
    if (pr.efecto === 'aturde') {
      this.aplicarEfecto(hit, 'aturdido', { t: pr.extra.t });
      this.emit({ k: 'txt', x: hit.x | 0, y: hit.y | 0, s: 'ATURDIDO' });
      this.emit({ k: 'boom', x: hit.x | 0, y: hit.y | 0, r: 26, c: 'piedra' });
    }
    if (pr.efecto === 'flechaElfica' && !hit.esUnidad && hit.alive) this.aplicarEfecto(hit, 'marcaLire', { t: pr.extra.marcaDur, mult: 1 + pr.extra.marca });   // Lire: Marca de Lire
    if (pr.efecto === 'abanicoViento' && hit.fx && hit.kind !== 'muro') {   // Lei: −10% por abanico recibido, se acumula (tope (C) 40%)
      const H = HABILIDADES.abanicosViento, n = pr.extra, st = hit.leiLento;
      const k = st && this.combatTime - st.t <= H.lentoDur ? Math.min(Math.round(H.lentoMax / n.lento), st.n + 1) : 1;
      hit.leiLento = { n: k, t: this.combatTime };
      this.aplicarEfecto(hit, 'slow', { t: H.lentoDur, mult: 1 - n.lento * k, k: 'abanicoLei' });
    }
    if (pr.efecto === 'marca' && !hit.esUnidad) {
      this.aplicarEfecto(hit, 'marcado', { t: pr.extra.t, mult: pr.extra.mult });
      this.emit({ k: 'txt', x: hit.x | 0, y: hit.y | 0, s: 'MARCADO' });
    }
    const hizoPr = this.damage(hit, pr.dmg, src, { tipo: pr.tipo, desde: pr, basico: pr.basico });
    if (pr.spr === 'bolaFuegoZeek' && hizoPr > 0 && owner && this.esZeek(owner) && hit.alive && hit.fx && hit.kind !== 'muro') this.cargaPetroleoZeek(hit, owner);   // Zeek: Petróleo
    if (pr.efecto === 'chispaBipper' && hizoPr > 0 && owner && !hit.esUnidad) this.golpeMagoBipper(owner);
    if ((pr.spr === 'orbeEliza' || pr.spr === 'estrellaEliza') && hizoPr > 0 && owner && this.esEliza(owner)) {   // Eliza: Noche estrellada
      if (owner.elizaLista) { owner.elizaLista = false; owner.elizaN = 0; this.estrellaPasivaEliza(owner, hit.x, hit.y); }   // el 4.º acierto: cae una estrella ahí 0,25 s después
      else if (++owner.elizaN >= PASIVAS.estrelladaEliza.cada) { owner.elizaN = 0; owner.elizaLista = true; this.emit({ k: 'listaEliza', id: owner.id, x: owner.x | 0, y: owner.y | 0 }); }
    }
    if (pr.spr === 'runaArgus' && hizoPr > 0 && owner && this.esArgus(owner)) owner.argusMana = Math.min(HABILIDADES.bolaArgus.mana, this.manaArgus(owner) + PASIVAS.ecoArgus.porBasico);   // Argus: +5 de maná por básico que acierta   // Seba (24-11): solo cuentan los héroes   // Bipper: golpes para recuperar el robot
    if (pr.tipo !== 'fis' && !pr.sinEmpuje) this.knock(hit, pr.x - pr.vx * 0.05, pr.y - pr.vy * 0.05, 50);   // Seba (30-10): los ataques básicos no empujan
  }

  // ================================================================ habilidades
  // Karilthal (Seba 09-11): turnos del trío de esqueletos — ataca el que le toca; si ese no puede (muerto o lejos), pasa el turno
  turnoEsqueleto(u) {
    const G = u.grupo; if (!G) return true;
    const t = this.combatTime, paso = UNIDADES.esqueleto.cd / Math.max(1, G.ids.length);
    if (t < G.prox) return false;
    const vivos = G.ids.filter(id => this.units.some(v => v.id === id && v.alive));
    const tocaId = G.ids[G.turno % G.ids.length];
    if (tocaId !== u.id && vivos.includes(tocaId) && t - G.prox < paso) return false;
    G.prox = t + paso; G.turno = (G.ids.indexOf(u.id) + 1) % G.ids.length;
    return true;
  }
  invocar(p, kind, x, y, extra = {}) {
    const d = UNIDADES[kind];
    const vida = extra.vida || d.vida || 1;
    const u = {
      id: this.nextId++, kind, owner: p.id, esUnidad: true, alive: true,
      x, y, hp: vida, maxHp: vida, cd: 0.4, t: 0, dur: extra.dur || d.duracion || 0,
      facing: p.facing, fx: {}, kbx: 0, kby: 0, ...extra,
    };
    if (this._enUlti) u.deUlti = true;   // Seba (12-11, V6.8): invocación de una ulti (sus disparos no los reduce la burbuja de Ora ni los frena el muro de Aldor)
    this.units.push(u);
    this.emit({ k: 'poof', x: x | 0, y: y | 0, c: kind === 'muro' ? 'hielo' : 'magia' });
    return u;
  }

  limitar(p, kind, max) {
    const mias = this.units.filter(u => u.alive && u.owner === p.id && u.kind === kind);
    while (mias.length > max) { const u = mias.shift(); u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0 }); }
  }

  // apunte = { a, d }: a = ángulo; d > 0 distancia en el mundo, d < 0 fracción del alcance. Sin apunte = automático.
  castAbility(p, slot, apunte = null) {
    this._apunte = apunte && Number.isFinite(apunte.a) ? apunte : null;
    this._cancela = !!(apunte && apunte.d === -99);   // botón X de cancelar (Fatum: Pozo Maldito)
    // Seba (13-11, V8.1): cada lanzamiento es una «instancia» (para que el tótem de Bambaa se active una sola vez por habilidad); lo que nace en el lanzamiento la hereda
    const inst = { id: this.nextId++, owner: p.id, k: (HEROES[p.build?.heroe]?.habs || [])[slot] || ('s' + slot) }, z0 = this.zones.length, u0 = this.units.length;
    this._castInst = inst;
    const cdA = p.cd[slot + 1], miraA = p.facing, apA = this._apunte;
    try { this._castAbility(p, slot); } finally {
      // Seba (22-12): al lanzar hacia un lado mientras camina al otro, el cuerpo mira un momento hacia donde lanza
      if (apA && p.facing === miraA && p.cd[slot + 1] > cdA && (GUIAS[inst.k] || {}).tipo !== 'propio') p.facing = apA.a;
      if (p.facing !== miraA) p.miraT = 0.3;
      this._apunte = null; this._cancela = false; this._enUlti = false; this._castInst = null;
      for (let i = z0; i < this.zones.length; i++) if (this.zones[i] && !this.zones[i].inst) this.zones[i].inst = inst;
      for (let i = u0; i < this.units.length; i++) if (this.units[i] && !this.units[i].inst) this.units[i].inst = inst;
    }
  }

  // Distancia elegida al apuntar (para habilidades que caen en un punto)
  distApunte(alcance) {
    const d = this._apunte && this._apunte.d;
    if (!Number.isFinite(d)) return alcance;
    return Math.max(40, Math.min(alcance, d < 0 ? -d * alcance : d));
  }

  _castAbility(p, slot) {
    const habs = habilidadesDe(p.build);
    const key = habs[slot];
    if (!key || p.build.niv[slot] < 1) return;
    const h = HABILIDADES[key];
    if (key === 'pozoMaldito' && p.fx.canalPozoM && !this._cancela) { const z = p.fx.canalPozoM.zona; if (z) z.t = 0; delete p.fx.canalPozoM; return; }   // Seba (05-11): volver a apretar también lo corta
    if (this._cancela) {   // Seba (05-11): el Pozo Maldito se corta con el botón X
      if (key === 'pozoMaldito' && p.fx.canalPozoM) { const z = p.fx.canalPozoM.zona; if (z) z.t = 0; delete p.fx.canalPozoM; }
      if (p.fx.danzaCarmesi) delete p.fx.danzaCarmesi;   // Seba (09-11): la Danza solo se corta con la X
      return;
    }
    if (key === 'muroNymora' && p.fx.trazoNymora) { this.finTrazoNymora(p); return; }   // Nymora: volver a apretar termina el muro
    if (p.fx.trampaZ) {   // Zinro: a tierra
      const saltoLanza = key === 'lanzaErrante' && this.units.some(u => u.alive && u.kind === 'lanza' && u.owner === p.id && u.estado !== 'vuela');
      if (MOVILIDAD.has(key) || saltoLanza || (key === 'almaErrante' && p.almaTp)) { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'A TIERRA', id: p.id }); return; }
    }
    // Tenebris (Seba 28-11, V11.7): con un enemigo maldito por el alma, volver a apretar te lleva a su espalda (blink: cruza muros)
    if (key === 'almaErrante' && p.almaTp) {
      const at = p.almaTp, q = this.players.get(at.id) || this.units.find(u => u.id === at.id);
      if (this.combatTime <= at.hasta && q && q.alive) {
        if (!p.fx.silence && !p.fx.aturdido && !p.fx.renacer) { delete p.almaTp; this.tpTenebris(p, q); }
        return;
      }
      delete p.almaTp;
    }
    // Kazaro: con la lanza clavada, volver a presionar salta hasta ella (no mira la recarga)
    if (key === 'lanzaErrante') {
      const l = this.units.find(u => u.alive && u.kind === 'lanza' && u.owner === p.id && u.estado === 'clavada');
      if (l) { if (!p.fx.silence && !p.fx.aturdido && !p.fx.renacer && !p.fx.saltoLanza) this.saltarALanza(p, l); return; }
      // Seba (05-11): con la lanza en el aire, volver a presionar la entierra ahí mismo (después aún puedes saltar)
      const lv = this.units.find(u => u.alive && u.kind === 'lanza' && u.owner === p.id && u.estado === 'vuela');
      if (lv) { if (lv.recorrido > 20) { this.clampWall(lv); lv.estado = 'clavada'; lv.t = 0; this.emit({ k: 'boom', x: lv.x | 0, y: lv.y | 0, r: 16, c: 'piedra' }); } return; }
    }
    // Driiar (Seba 30-10): en forma Nephilim el botón de la ulti lanza la Onda de la naturaleza
    if (key === 'ojoVendaval' && p.fx.vendaval) {   // Lei: 2.ª vez suelta la rueda; 3.ª vez corta la levitación
      const v = p.fx.vendaval;
      if (this.combatTime - v.inicio < HABILIDADES.ojoVendaval.minRecast) return;
      if (!v.lanzada) this.ruedaLei(p); else if (this.combatTime - v.lanzadaT >= HABILIDADES.ojoVendaval.minRecast) delete p.fx.vendaval;
      return;
    }
    if (key === 'tragoTon' && p.fx.eructoTon) { this.eructoTon(p, HABILIDADES.tragoTon.corte); return; }   // Ton: eructar antes (al 25%)
    if (key === 'disparosMiller' && p.fx.apuntaMiller) { if (!p.fx.aturdido && !p.fx.silence) this.disparoMiller(p); return; }   // Miller: cada toque del botón de la ulti es un disparo
    if (key === 'iaiAzka' && p.fx.recastAzka) { if (!p.fx.aturdido && !p.fx.silence && !p.fx.canalAzka) this.corteAzka(p, this.dirJoystickAzka(p), false); return; }   // Azka: 2.º corte al instante, hacia el joystick
    if (key === 'olaOra' && p.fx.olaMarca) { if (!p.fx.aturdido && !p.fx.silence) this.lanzarOla(p, this._apunte ? this._apunte.a : null); return; }   // Ora: 2.º arrastre = hacia dónde corre la ola
    if (p.fx.vendaval) return;   // Lei (C): mientras levita no usa otras habilidades
    if (p.fx.canalTon || p.fx.bebeTon) return;   // Ton: mientras lanza botellas o bebe no usa otras habilidades
    if (p.fx.saltoZel || p.fx.dashKiro) return;   // Zel (C): en el aire no usa habilidades; Kiro: durante el tajo tampoco
    if (p.fx.encantado) return;   // Vario: encantado no usa habilidades
    if (p.fx.provocadoArkion) return;   // Arkion: provocado no usa habilidades
    if (p.fx.polvo) { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'EN EL POLVO', id: p.id }); return; }   // Vario: con el polvo no usa otras habilidades
    if (key === 'patadaFenix' && p.fx.canalPatada) { this.soltarPatada(p); return; }   // Ash: segunda apretada = saltar
    if (key === 'hundidoSmok' && p.fx.hundidoSmok) { if (this.combatTime - p.fx.hundidoSmok.inicio >= 0.3) this.emergeSmok(p); return; }   // Smok: segunda apretada = reaparecer
    if (p.fx.hundidoSmok) return;   // hundido no usa otras habilidades
    if (p.fx.dashRin) return;   // Rin: en pleno dash
    if (key === 'halconZinro' && p.halconZ && !p.halconZ.done) { if (!p.fx.aturdido && !p.fx.silence) this.picadaHalcon(p); return; }   // Zinro: segunda apretada = picada
    if (key === 'trampasZinro' && p.trampasZ && p.trampasZ.quedan > 0) { if (!p.fx.aturdido && !p.fx.silence && !canalizando(p.fx)) this.ponerTrampa(p, slot); return; }   // Zinro: las trampas que quedan en la ventana
    if (key === 'cargaGolagore' && p.fx.cargaGolagore) { if (p.fx.cargaGolagore.edad >= 0.2) this.golpeEmbestida(p); return; }   // Golagore (Seba 13-11): segunda apretada = golpe anticipado
    if (key === 'fortalezaGolagore' && p.fx.canalGolagore) { if (this.combatTime - p.fx.canalGolagore.inicio >= 0.3) this.explotaGolagore(p); return; }   // Golagore: segunda apretada = explotar antes
    if (key === 'orbeHamsa' && p.orbeHamsa && this.zones.includes(p.orbeHamsa)) { this.saltoOrbeHamsa(p); return; }   // Hamsa: volver a apretar = aparecer en el orbe
    if (key === 'corteReuk' && p.fx.conoReuk) { if (!p.fx.aturdido && !p.fx.silence) this.disparaConoReuk(p); return; }   // Reuk: suelta el corte o la onda del cono
    if (p.fx.avanceReuk || p.fx.dashReuk || p.fx.canalCorteReuk || p.fx.saltoReuk || p.fx.conoReuk) return;   // Reuk: ocupado
    if (p.fx.canalArenaRonin || p.fx.tironRonin || p.fx.lanzaLatigoRonin) return;   // Ronin: ocupado
    if (key === 'saltoIkik' && p.fx.montaIkik) { this.siguienteSaltoIkik(p); return; }   // Ikik (Seba r3): volver a apretar = siguiente salto
    if (p.fx.saltoIkik || p.fx.montaIkik || p.fx.ratasIkik || p.fx.canalMartilloIkik || p.fx.canalTunelIkik) return;   // Ikik: saltando, montado, hecho ratas o alzando el bastón no usa habilidades
    if (key === 'tunelIkik' && p.fx.tunelIkik) { if (this.combatTime - p.fx.tunelIkik.inicio >= 0.25) this.saleTunelIkik(p); return; }   // Ikik: volver a apretar = salir
    if (p.fx.tunelIkik) return;   // Ikik: bajo tierra no usa otras habilidades
    if (p.fx.cargaGolagore || p.fx.canalGolagore || p.fx.saltoGol) return;   // Golagore: embistiendo, saltando o en el Núcleo no usa otras habilidades
    if (key === 'estocada' && p.vueltaVat && this.combatTime < p.vueltaVat.hasta) {   // Vatrius: segunda apretada = estocada de regreso
      if (!p.fx.aturdido && !p.fx.silence && !p.fx.estocadaV && !canalizando(p.fx)) { const v = p.vueltaVat; p.vueltaVat = null; this.lanzarEstocada(p, v.x, v.y, v.n.dano / 2, v.n); }
      return;
    }
    if (key === 'castigo' && p.fx.cargaCastigo) { this.soltarCastigo(p); return; }   // Fatum: segunda apretada = lanzar
    // Seba (31-10): en forma Nephilim la 1ra habilidad pasa a ser el Orbe (usa la recarga del slot 1); el Tótem queda sellado
    if (p.fx.nephilim) {
      if (key === 'embate') {
        if (p.cd[1] > 0 || p.fx.silence || p.fx.aturdido) return;
        p.cd[1] = HABILIDADES.nephilim.onda.cd; this.ondaNaturaleza(p, p.fx.nephilim.n); return;
      }
      if (key !== 'nephilim') this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'SELLADA', id: p.id });
      return;
    }
    // Bipper (Seba 23-11): a pie solo tiene el botón de la ulti, que recupera el robot tras 9 golpes (aparte de la recarga)
    if (p.bp && p.bp.mago) {
      if (key !== 'robotBipper') { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'SIN ROBOT', id: p.id }); return; }
      if (p.fx.silence || p.fx.aturdido || p.fx.renacer || p.fx.saltoBipper) return;
      if (p.fx.montaBipper) return;
      if (p.bp.n >= h.golpesVolver) { this.aplicarEfecto(p, 'montaBipper', { t: HEROES.bipper.mago.montar }); this.emit({ k: 'montaBipper', id: p.id, x: p.x | 0, y: p.y | 0 }); }   // Seba (24-11): 0,2 s de montaje y luego vuelve el robot
      else this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: `FALTAN ${h.golpesVolver - p.bp.n} GOLPES`, id: p.id });
      return;
    }
    if (key === 'rayoArgus' && p.fx.rayoArgus) { delete p.fx.rayoArgus; this.emit({ k: 'rayoArgusFin', id: p.id }); return; }   // Argus: volver a apretar corta el rayo
    if (key === 'bolaArgus' && p.fx.bolaArgus) { delete p.fx.bolaArgus; this.emit({ k: 'bolaArgusFin', id: p.id, x: p.x | 0, y: p.y | 0 }); return; }   // Argus: volver a apretar corta la bola
    if (p.fx.bolaArgus) return;   // Argus: en la bola no lanza nada
    if (key === 'lenguaParts' && p.fx.engulleParts) { this.escupeParts(p); return; }   // Parts: volver a apretar lo escupe
    if (p.cd[slot + 1] > 0 || p.fx.silence || p.fx.aturdido || canalizando(p.fx) || p.fx.canalLluvia || p.fx.renacer || p.fx.canalBlast || p.fx.rafagaAnn || p.fx.saltoAnn || p.fx.paraguasAnn || p.fx.saltoBipper || p.fx.ganchoKaio) return;
    // Aracnida: la mordida necesita un héroe enemigo cerca (si no, no se gasta)
    if (key === 'mordida') {
      if (p.ulti < 1) return;
      let presa = null, bd = h.alcance + CONFIG.RADIO_JUGADOR * 2;
      for (const q of this.players.values()) {
        if (!q.alive || this.teamOf(q.id) === this.teamOf(p.id) || ((q.hidden || (q.fx && q.fx.invisible)) && !(q.fx && q.fx.expuesto))) continue;
        const d = dist(q, p); if (d < bd) { bd = d; presa = q; }
      }
      if (!presa) { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'SIN PRESA CERCA', id: p.id }); return; }
      this._presa = presa;
    }
    // Shai (Seba 30-10): blink a un punto. Apuntado: el héroe enemigo en ese punto; sin apuntar: el más cercano al alcance. Si falla, igual recarga.
    if (key === 'saltoJuicio') {
      const vis = (q) => q.alive && this.teamOf(q.id) !== this.teamOf(p.id) && !((q.hidden || (q.fx && q.fx.invisible)) && !(q.fx && q.fx.expuesto));
      let presa = null, punto;
      if (this._apunte) {
        const d = this.distApunte(h.alcance); punto = { x: p.x + Math.cos(this._apunte.a) * d, y: p.y + Math.sin(this._apunte.a) * d };
        // Seba (30-10): siempre prioriza al héroe enemigo con menos vida
        for (const q of this.players.values()) if (vis(q) && dist(q, punto) < h.area + CONFIG.RADIO_JUGADOR && (!presa || q.hp < presa.hp)) presa = q;
      } else if (p.bot) {   // bots: al enemigo más cercano a su alcance
        let bd = h.alcance + CONFIG.RADIO_JUGADOR;
        for (const q of this.players.values()) if (vis(q) && dist(q, p) < bd) { bd = dist(q, p); presa = q; }
        punto = presa ? { x: presa.x, y: presa.y } : { x: p.x + Math.cos(p.facing) * h.alcance, y: p.y + Math.sin(p.facing) * h.alcance };
      } else {
        // Seba (05-11): sin apuntar ya no busca al de menos vida: va al rango mínimo hacia donde mueves el joystick (o miras)
        const { mx: jx, my: jy } = p.input, a = Math.hypot(jx, jy) > 0.1 ? Math.atan2(jy, jx) : p.facing;
        punto = { x: p.x + Math.cos(a) * h.rangoMin, y: p.y + Math.sin(a) * h.rangoMin };
        let bd = h.area + CONFIG.RADIO_JUGADOR;
        for (const q of this.players.values()) if (vis(q) && dist(q, punto) < bd) { bd = dist(q, punto); presa = q; }
      }
      this._presaShai = presa; this._puntoShai = punto;
    }
    // Vatrius: la Danza carmesí necesita un héroe enemigo visible en rango (si no, no se gasta)
    if (key === 'danzaCarmesi' && p.ulti >= 1 && !p.fx.estocadaV && !this.objetivosDanza(p).length) { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'SIN OBJETIVO', id: p.id }); return; }
    // Takichi: la bomba de humo solo funciona sin enemigos cerca (no gasta la recarga si no se puede)
    if (key === 'humo' && !this.bajoArbol(p) && [...this.players.values()].some(q => q.alive && this.teamOf(q.id) !== this.teamOf(p.id) && dist(q, p) < h.sinEnemigos)) {
      this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'ENEMIGOS CERCA', id: p.id });
      return;
    }
    if (p.fx.mayhem || p.fx.jetpack) return;   // Seba (28-10): rodando (o volando) no lanza nada
    // Karilthal (Seba 28-10): con el máximo de esqueletos vivos no se puede invocar más
    if (key === 'esqueletos' && this.units.filter(u => u.alive && u.owner === p.id && u.kind === 'esqueleto').length >= numerosHab(key, p.build.niv[slot]).max) {
      this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'MAXIMO DE ESQUELETOS', id: p.id });
      return;
    }
    if ((key === 'escudoMusgo' || key === 'mantoLuz') && p.fx.silencioEscudo) { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'ESCUDO SILENCIADO', id: p.id }); return; }   // Siega de Tenebris
    if (key === 'escudoMusgo' && p.fx.sobre) { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'NO MIENTRAS CRECE', id: p.id }); return; }   // Seba (28-10)
    if (key === 'furiaHazak' && (p.medHazak || 0) < h.medidor) { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'FURIA SIN LLENAR', id: p.id }); return; }   // Hazak: necesita la furia llena
    if ((key === 'bolaArgus' || key === 'rayoArgus') && this.manaArgus(p) < h.minimo) { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'SIN MANA', id: p.id }); return; }   // Argus: necesita un mínimo de maná
    if (h.ulti && !h.sinCarga && p.ulti < 1) return;   // la ulti necesita la carga completa (Bipper: sin carga)
    if (key === 'trampasZinro' && this.trampaMuyCerca(p)) { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'MUY CERCA DE OTRA TRAMPA', id: p.id }); return; }
    const n = numerosHab(key, p.build.niv[slot]);
    // Torreta de Lire (Seba 28-10): con el máximo activas no deja poner otra y no gasta la carga
    if (key === 'torreta' && this.units.filter(u => u.alive && u.owner === p.id && u.kind === 'torreta').length >= h.max) {
      this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'MAXIMO DE TORRETAS', id: p.id });
      return;
    }
    // Habilidades con cargas (Torreta): la recarga parte recién al gastar la última; al terminar vuelven todas
    if (key === 'tejer') {   // Arácnida (Seba 28-11, V11.7): 2 telas; las cargas vuelven de a una (cada recarga completa)
      const N = h.cargasTela || 2, hay = this.units.find(u => u.alive && u.owner === p.id && u.kind === 'tela' && Math.hypot(u.x - p.x, u.y - p.y) < h.radio * (h.sepTela || 1.5));
      if (hay) { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'MUY CERCA DE TU TELA', id: p.id }); return; }
      if (!Number.isFinite(p.telaN)) p.telaN = N;
      if (p.telaN >= N) p.telaProx = this.combatTime + h.cd;
      p.telaN--; p.habCargas = p.habCargas || {}; p.habCargas.tejer = p.telaN;
      p.cd[slot + 1] = p.telaN > 0 ? 0.5 : Math.max(0.05, p.telaProx - this.combatTime);
    } else if (key === 'bolsaPippin') {   // Pippin (Seba 27-11 r2): 1 carga de 2 bolsas, 2 s entre una y otra; la recarga corre desde la 1.ª
      const quedan = Number.isFinite(p.bolsaN) ? p.bolsaN : h.cargas;
      if (quedan >= h.cargas) p.bolsaIni = this.combatTime;
      p.bolsaN = quedan - 1; p.habCargas = p.habCargas || {}; p.habCargas[key] = p.bolsaN;
      p.cd[slot + 1] = p.bolsaN > 0 ? h.entre : Math.max(0.05, h.cd - (this.combatTime - p.bolsaIni));
    } else if (h.cargas) {
      p.habCargas = p.habCargas || {};
      if (!(p.habCargas[key] > 0)) p.habCargas[key] = h.cargas;
      p.habCargas[key]--;
      p.cd[slot + 1] = p.habCargas[key] > 0 ? 0 : h.cd;
    } else p.cd[slot + 1] = h.cd;
    if (h.ulti && !h.sinCarga) p.ulti = 0;
    this.revelar(p);
    this.totemCasteo(p);   // Bambaa: el tótem castiga a los enemigos que lanzan habilidades en su radio
    this._enUlti = !!h.ulti;   // Aldor: los proyectiles de ultis atraviesan su muro
    // Lei (Seba 05-11): Flotar — cada 3 habilidades, +5% de velocidad por 4 s (recarga 8 s; mientras recarga no cuentan)
    if (HEROES[p.build.heroe].pasiva === 'flotar' && this.combatTime >= (p.flotarCd || 0)) {
      p.flotarN = (p.flotarN || 0) + 1;
      if (p.flotarN >= 3) { p.flotarN = 0; p.flotarCd = this.combatTime + 8; this.aplicarEfecto(p, 'flotar', { t: 4 }); this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'FLOTAR', id: p.id }); }
    }
    // Sangre real (Maidas): cura al lanzar hechizos
    if (HEROES[p.build.heroe].pasiva === 'sangreReal' && (p.maidasN = (p.maidasN || 0) + 1) >= PASIVAS.sangreReal.cada) { p.maidasN = 0; this.heal(p, PASIVAS.sangreReal.cura, p); }   // Seba (24-11, V10.3): cada 3 habilidades, 25 de vida

    switch (key) {
      // ---------------------------------------------------------- The Beast
      // ---------------------------------------------------------- Rasho
      case 'trueno': {
        const { a } = this.aim(p, h.alcance + 40);
        p.facing = a;
        this.spawnProj(p, a, { vel: h.vel, alcance: h.alcance, radio: 8, dmg: n.dano, tipo: 'mag', spr: 'trueno', efecto: 'trueno', extra: n });
        this.emit({ k: 'ring', x: p.x | 0, y: p.y | 0, r: 26, c: 'rayo' });
        break;
      }
      case 'manosRayo':
        // Seba (28-10): una ráfaga de 6 disparos seguidos, como metralleta (no gastan cargas)
        this.aplicarEfecto(p, 'rafaga', { t: n.tiros * n.cada + 0.15, n, restan: n.tiros, prox: 0, apunte: this._apunte ? { ...this._apunte } : null });
        this.emit({ k: 'ring', x: p.x | 0, y: p.y | 0, r: 34, c: 'rayo' });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'MANOS DE RAYO' });
        break;
      case 'tormenta': {
        const { a } = this.aim(p, 400);
        p.facing = a;
        const v = h.vel * RITMO.movimiento;
        this.units.push({ id: this.nextId++, kind: 'nubeTormenta', owner: p.id, esUnidad: true, alive: true, sinCuerpo: true,
          x: p.x + Math.cos(a) * 30, y: p.y + Math.sin(a) * 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          hp: 1, maxHp: 0, cd: h.cada, t: 0, dur: h.cada * n.descargas + 0.2, facing: a, fx: {}, n, descargas: 0, deUlti: true });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'TORMENTA' });
        break;
      }
      // ---------------------------------------------------------- Kazaro
      case 'lanzaErrante': {
        const { a } = this.aim(p, h.alcance + 40);
        p.facing = a;
        const v = h.vel * RITMO.proyectil;
        this.units.push({ id: this.nextId++, kind: 'lanza', owner: p.id, esUnidad: true, alive: true, sinCuerpo: true,
          x: p.x + Math.cos(a) * 20, y: p.y + Math.sin(a) * 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, recorrido: 0,
          hp: 1, maxHp: 0, cd: 0, t: 0, dur: 0, facing: a, fx: {}, n, estado: 'vuela', golpes: {}, fuego: !!p.fx.llama });
        break;
      }
      case 'decimar':
        this.aplicarEfecto(p, 'decimar', { t: n.dur, prox: 0, n });
        for (const k of CONTROL) delete p.fx[k]; delete p.fx.lentos;   // al empezar a girar se suelta de todo control
        this.emit({ k: 'ring', x: p.x | 0, y: p.y | 0, r: h.radio, c: 'acero' });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'DECIMAR' });
        break;
      case 'llamaEstepa': {
        // Seba (29-10): 1 s de canalización quieto (se corta con aturdimiento o silencio); luego la arena
        p.disparo = null;
        const zona = { id: this.nextId++, kind: 'nada', x: p.x, y: p.y, r: 0, t: h.canal, total: h.canal,
          fin: (z) => {
            if (z.cancelado || !p.alive || !p.fx.canalArena) return;
            delete p.fx.canalArena;
            this.limitar(p, 'arenaEstepa', 0);
            const u = { id: this.nextId++, kind: 'arenaEstepa', owner: p.id, esUnidad: true, alive: true, sinCuerpo: true, deUlti: true,
              x: p.x, y: p.y, hp: 1, maxHp: 0, cd: 0, t: 0, dur: n.dur, facing: 0, fx: {}, n, r: h.radio, dentro: new Set() };
            // Quién quedó encerrado y quién afuera (los enemigos no pueden cruzar el borde)
            for (const q of this.players.values()) if (q.alive && this.teamOf(q.id) !== this.teamOf(p.id) && dist(q, u) < u.r) u.dentro.add(q.id);
            for (const q of this.units) if (q.alive && !q.sinCuerpo && q.kind !== 'muro' && q.kind !== 'cucko' && this.teamOf(q.owner) !== this.teamOf(p.id) && dist(q, u) < u.r) u.dentro.add('u' + q.id);
            this.units.push(u);
            this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: h.radio, c: 'azul' });
            this.emit({ k: 'anuncio', s: '¡ARENA DE LA ESTEPA!', chico: true });
          } };
        this.zones.push(zona);
        this.aplicarEfecto(p, 'canalArena', { t: h.canal + 0.1, zona });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'LLAMA DE LA ESTEPA' });
        break;
      }
      // ---------------------------------------------------------- Gaia (Seba 29-10)
      case 'discoGaia': {
        const { a } = this.aim(p, h.alcance + 40);
        p.facing = a;
        this.spawnProj(p, a, { vel: h.vel, alcance: h.alcance, radio: 10, dmg: n.danos[0], tipo: 'mag', spr: 'discoGaia', efecto: 'discoGaia', extra: n });
        this.emit({ k: 'ring', x: p.x | 0, y: p.y | 0, r: 26, c: 'gaia' });
        break;
      }
      case 'pasoCeleste': {
        let a;
        if (this._apunte) a = this._apunte.a;
        else { const q = this.nearestEnemy(p, 400); a = q ? Math.atan2(p.y - q.y, p.x - q.x) : p.facing; }   // sin apuntar: se aleja del enemigo más cercano
        const largo = this._apunte ? this.distApunte(h.largo) : h.largo;
        p.facing = a; p.disparo = null;
        const zona = { id: this.nextId++, kind: 'portal', x: p.x + Math.cos(a) * largo, y: p.y + Math.sin(a) * largo, ox: p.x, oy: p.y, r: 22, t: h.canal, total: h.canal,
          fin: (z) => {
            if (z.cancelado || !p.alive || !p.fx.canalPortal) return;
            delete p.fx.canalPortal;
            const x0 = p.x, y0 = p.y, fin = { x: z.x, y: z.y };
            this.clampWall(fin);
            p.x = fin.x; p.y = fin.y; p.kbx = p.kby = 0;
            if (this.modo === 'equipos') this.chocarCamara(p);
            this.chocarRocas(p, CONFIG.RADIO_JUGADOR);
            this.emit({ k: 'portal', x1: x0 | 0, y1: y0 | 0, x2: p.x | 0, y2: p.y | 0 });
            this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: h.radio, c: 'gaia' });
            const dano = n.dano + Math.min(n.tope, Math.max(0, p.st.vidaMax - p.hp));
            for (const e of this.enemigos(p.id, false)) {
              if (dist(e, p) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
              this.damage(e, dano, p, { tipo: 'mag', desde: p });
              if (e.alive && !(e.esUnidad && UNIDADES[e.kind]?.invulnerable)) this.aplicarEfecto(e, 'slow', { t: n.dur, mult: 1 - n.lento, k: 'pasoCeleste' });
            }
          } };
        this.zones.push(zona);
        this.aplicarEfecto(p, 'canalPortal', { t: h.canal + 0.1, zona });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'PASO CELESTIAL' });
        break;
      }
      case 'lluviaEstrellas': {
        const { a } = this.aim(p, 480);
        p.facing = a;
        h.distancias.forEach((d0, i) => {
          const c = { x: p.x + Math.cos(a) * d0, y: p.y + Math.sin(a) * d0 }; this.clampWall(c);
          const t = h.aviso + i * h.cada;
          this.zones.push({ id: this.nextId++, kind: 'meteoro', dueno: p.id, x: c.x, y: c.y, r: h.radio, t, total: t,
            fin: () => {
              this.emit({ k: 'meteoro', x: c.x | 0, y: c.y | 0, r: h.radio });
              for (const e of this.enemigos(p.id, false)) {
                if (distA(e, c) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
                this.damage(e, n.dano, p, { tipo: 'mag', ulti: true, desde: c });
                if (e.alive) this.aturdirGaia(p, e, n.aturde);
              }
            } });
        });
        // Seba (29-10): Gaia se queda quieta canalizando hasta que cae el último meteoro; nada la interrumpe, pero sí recibe daño
        p.disparo = null; delete p.fx.rafagaGaia;
        p.fx.canalLluvia = { t: h.aviso + (h.distancias.length - 1) * h.cada + 0.1 };
        this.emit({ k: 'anuncio', s: '¡LLUVIA DE ESTRELLAS!', chico: true });
        break;
      }
      // ---------------------------------------------------------- Shai (Seba 30-10)
      case 'saltoJuicio': {
        const q = this._presaShai, pt = this._puntoShai; this._presaShai = null; this._puntoShai = null;
        if (q) this.backstabShai(p, q, n);
        else { this.emit({ k: 'blinkFalla', x: pt.x | 0, y: pt.y | 0 }); this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'FALLASTE', id: p.id }); }
        break;
      }
      // ---------------------------------------------------------- Ash (Seba 31-10)
      // ---------------------------------------------------------- Vario (Seba 02-11)
      // ---------------------------------------------------------- Æthar (Seba 05-11)
      // ---------------------------------------------------------- Vatrius (Seba 05-11)
      case 'estocada': {
        let a;
        if (this._apunte) a = this._apunte.a; else if (p.moveX || p.moveY) a = Math.atan2(p.moveY, p.moveX); else a = this.aim(p, h.largo + 40).a;   // joystick de movimiento (como el Embate)
        p.facing = a; p.disparo = null;
        const zona = { id: this.nextId++, kind: 'nada', x: p.x, y: p.y, r: 0, t: h.canal, total: h.canal,
          fin: (z) => {
            if (z.cancelado || !p.alive || !p.fx.canalEstocada) return;
            delete p.fx.canalEstocada;
            const fin = { x: p.x + Math.cos(a) * h.largo, y: p.y + Math.sin(a) * h.largo }; this.clampWall(fin);
            p.vueltaVat = { x: p.x, y: p.y, hasta: this.combatTime + h.vuela + h.ventana, n };
            this.lanzarEstocada(p, fin.x, fin.y, n.dano, null);
          } };
        this.zones.push(zona);
        this.aplicarEfecto(p, 'canalEstocada', { t: h.canal + 0.1, zona });
        break;
      }
      case 'sedSangre': {
        this.aplicarEfecto(p, 'sedSangre', { t: h.dur, n, quedan: h.golpes, fin: this.combatTime + h.dur });
        p.cargas = Math.max(p.cargas, 1); p.cd[0] = 0;   // como los Puños de Ash: listo para golpear
        this.emit({ k: 'sedSangre', x: p.x | 0, y: p.y | 0 });
        break;
      }
      case 'danzaCarmesi': {
        this.aplicarEfecto(p, 'danzaCarmesi', { t: h.golpes * h.cada + 0.4, n, golpe: 0, prox: this.combatTime + 0.05 });
        for (const c of CANALES) if (p.fx[c] && p.fx[c].zona) { p.fx[c].zona.cancelado = true; p.fx[c].zona.t = 0; delete p.fx[c]; }
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'DANZA CARMESÍ' });
        break;
      }
      // ---------------------------------------------------------- Jürgen (Seba 05-11)
      case 'mechaCorta': {
        this.aplicarEfecto(p, 'escudo', { t: h.dur + 0.1, v: n.escudo, max: n.escudo, de: p.id, mecha: true });
        this.aplicarEfecto(p, 'mecha', { t: h.dur + 0.2, inicio: this.combatTime, n });
        p.cargas = Math.min(cargasMax(p), p.cargas + 1);   // Seba (05-11, V4.3): recupera al tiro 1 carga del escopetazo
        break;
      }
      case 'lamparaMina': {   // Seba (05-11): siempre a los pies de Jürgen
        const c = { x: p.x, y: p.y + 2 };
        const eq = this.teamOf(p.id);
        this.zones.push({ id: this.nextId++, kind: 'lamparaMina', x: c.x, y: c.y, r: h.radio, t: h.dur, total: h.dur, owner: p.id,
          tick: () => { for (const q of this.players.values()) if (q.alive && this.teamOf(q.id) === eq && Math.hypot(q.x - c.x, q.y - c.y) <= h.radio + CONFIG.RADIO_JUGADOR) this.aplicarEfecto(q, 'luzMina', { t: 0.25, vel: n.vel, red: n.red }); } });
        this.emit({ k: 'poof', x: c.x | 0, y: c.y | 0 });
        break;
      }
      case 'torretaBrasas': {   // Seba (05-11): siempre a los pies de Jürgen
        const c = { x: p.x, y: p.y + 2 };
        this.limitar(p, 'torretaBrasas', 0);
        this.invocar(p, 'torretaBrasas', c.x, c.y, { dur: h.dur, n, cd: 0.6 });
        this.emit({ k: 'torretaCae', x: c.x | 0, y: c.y | 0 });
        break;
      }
      // ---------------------------------------------------------- Fatum (Seba 05-11)
      case 'castigo': {
        // Seba (05-11): el alma queda en el lugar donde se lanzó, mirando hacia donde apuntaste (como la Iluminación de Keeper of the Light)
        let a;
        if (this._apunte) a = this._apunte.a; else if (p.moveX || p.moveY) { const t = this.target(p, h.alcance); a = t ? Math.atan2(t.y - p.y, t.x - p.x) : Math.atan2(p.moveY, p.moveX); } else a = this.aim(p, h.alcance).a;
        p.facing = a;
        const zona = { id: this.nextId++, kind: 'castigoOrbe', x: p.x + Math.cos(a) * 22, y: p.y + Math.sin(a) * 22, a, r: 12, t: h.max + 0.5, total: h.max + 0.5, owner: p.id,
          tick: (z) => { if (!p.alive || !p.fx.cargaCastigo) { z.t = 0; delete p.fx.cargaCastigo; } } };
        this.zones.push(zona);
        this.aplicarEfecto(p, 'cargaCastigo', { t: h.max + 0.5, inicio: this.combatTime, n, zona, a });
        break;
      }
      case 'pozoMaldito': {
        let x, y;
        if (this._apunte) { const d = this.distApunte(h.alcance); x = p.x + Math.cos(this._apunte.a) * d; y = p.y + Math.sin(this._apunte.a) * d; }
        else { const t = this.target(p, h.alcance); x = t ? t.x : p.x + Math.cos(p.facing) * h.alcance * 0.6; y = t ? t.y : p.y + Math.sin(p.facing) * h.alcance * 0.6; }
        const c = { x, y }; this.clampWall(c);
        p.facing = Math.atan2(c.y - p.y, c.x - p.x); p.disparo = null;
        const ult = {}, eq = this.teamOf(p.id);
        const zona = { id: this.nextId++, kind: 'pozoMaldito', x: c.x, y: c.y, r: h.radio, t: h.max, total: h.max, owner: p.id, heroes: 0,
          tick: (z) => {
            for (const e of this.enemigos(p.id)) {
              if (e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || !e.alive) continue;
              if (Math.hypot(e.x - c.x, e.y - c.y) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
              if (ult[e.id] !== undefined && this.combatTime - ult[e.id] < 1) continue;   // un aturdido por cada segundo dentro (el primero al entrar)
              ult[e.id] = this.combatTime;
              this.aplicarEfecto(e, 'aturdido', { t: n.aturde });
              this.emit({ k: 'boom', x: e.x | 0, y: e.y | 0, r: 18, c: 'espectro' });
              if (!e.esUnidad) z.heroes++;   // Seba: aturdir invocaciones no da el bono
            }
          },
          fin: (z) => {
            if (p.fx.canalPozoM) delete p.fx.canalPozoM;
            if (z.heroes > 0 && p.alive) { this.aplicarEfecto(p, 'furiaPozo', { t: n.bonoDur, extra: n.bono * z.heroes }); this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: '+' + n.bono * z.heroes + ' DAÑO', id: p.id }); }
          } };
        this.zones.push(zona);
        this.aplicarEfecto(p, 'canalPozoM', { t: h.max + 0.1, zona });
        break;
      }
      case 'chaos': {
        // Seba (09-11): apunte tipo Rumble — la línea empieza donde apuntas y sigue en esa dirección. Sin apuntar (bots), se centra en el enemigo más cercano
        let a, d0;
        if (this._apunte && Number.isFinite(this._apunte.a)) { a = this._apunte.a; d0 = this.distApunte(h.alcance); }
        else { const t = this.target(p, h.alcance + h.largo / 2); a = t ? Math.atan2(t.y - p.y, t.x - p.x) : p.facing; d0 = t ? Math.max(40, dist(t, p) - h.largo / 2) : 200; }
        p.facing = a; p.disparo = null;
        const puntos = [];
        for (let i = 0; i < h.meteoros; i++) { const c = { x: p.x + Math.cos(a) * (d0 + i * h.largo / (h.meteoros - 1)), y: p.y + Math.sin(a) * (d0 + i * h.largo / (h.meteoros - 1)) }; this.clampWall(c); puntos.push(c); }
        const zc = { id: this.nextId++, kind: 'chaosLinea', x: puntos[0].x, y: puntos[0].y, ox: puntos[puntos.length - 1].x, oy: puntos[puntos.length - 1].y, r: h.radio, t: h.canal, total: h.canal, owner: p.id,
          fin: (z) => {
            if (z.cancelado || !p.alive) return;
            this.emit({ k: 'chaosSale', x: p.x | 0, y: p.y | 0, x2: puntos[0].x | 0, y2: puntos[0].y | 0 });
            puntos.forEach((c, i) => this.meteoroChaos(p, c, h.cae + i * h.entre, n));
          } };
        this.zones.push(zc);
        this.aplicarEfecto(p, 'canalChaos', { t: h.canal, zona: zc, n });
        this.emit({ k: 'chaosInicio', x: p.x | 0, y: p.y | 0, id: p.id });   // Seba (05-11): que se note que la ulti salió
        break;
      }
      case 'impactoRunico': {
        let x, y;
        if (this._apunte) { const d = this.distApunte(h.alcance); x = p.x + Math.cos(this._apunte.a) * d; y = p.y + Math.sin(this._apunte.a) * d; }
        else if (!p.bot) { x = p.x; y = p.y; }   // Seba (05-11): tocar sin apuntar = el sello justo bajo Æthar
        else { const t = this.target(p, h.alcance); x = t ? t.x : p.x + Math.cos(p.facing) * h.alcance * 0.6; y = t ? t.y : p.y + Math.sin(p.facing) * h.alcance * 0.6; }
        const c = { x, y }; this.clampWall(c);
        if (c.x !== p.x || c.y !== p.y) p.facing = Math.atan2(c.y - p.y, c.x - p.x);
        this.selloRunico(p, c, n);   // Seba (05-11): sin canalización; el sello conserva su espera (invisible y luego visible)
        break;
      }
      case 'ondaRunica': {
        const H = h, eq = this.teamOf(p.id), cx = p.x, cy = p.y, tocados = new Set();
        this.zones.push({ id: this.nextId++, kind: 'ondaRunica', x: cx, y: cy, r: H.radio, t: H.crece, total: H.crece,
          tick: (z) => {
            const rr = H.radio * (1 - z.t / z.total) + 10;
            for (const e of this.enemigos(p.id)) {
              if (tocados.has(e.id) || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
              if (Math.hypot(e.x - cx, e.y - cy) > rr + (e.esUnidad ? 8 : CONFIG.RADIO_JUGADOR)) continue;
              tocados.add(e.id);
              if (!e.fx) e.fx = {};
              this.aplicarEfecto(e, 'slow', { t: n.dur, mult: 1 - n.lento, k: 'ondaRunica' });
              this.aplicarEfecto(e, 'ampRunico', { t: n.dur, amp: n.amp, eq });
              this.emit({ k: 'ring', x: e.x | 0, y: e.y | 0, r: 18, c: 'runa' });
            }
          } });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'ONDA RUNICA' });
        break;
      }
      case 'vacio': {
        let x, y;
        if (this._apunte) { const d = this.distApunte(h.alcance); x = p.x + Math.cos(this._apunte.a) * d; y = p.y + Math.sin(this._apunte.a) * d; }
        else { const t = this.target(p, h.alcance); x = t ? t.x : p.x + Math.cos(p.facing) * h.alcance * 0.6; y = t ? t.y : p.y + Math.sin(p.facing) * h.alcance * 0.6; }
        const c = { x, y }; this.clampWall(c);
        p.facing = Math.atan2(c.y - p.y, c.x - p.x);
        this.zones.push({ id: this.nextId++, kind: 'vacioAviso', x: c.x, y: c.y, r: h.radio, t: h.previo, total: h.previo, owner: p.id, fin: () => this.abrirVacio(p, c, n) });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'VACIO' });
        break;
      }
      case 'encanto': {
        const { a } = this.aim(p, h.alcance);
        p.facing = a;
        const lanz = { golpeados: new Map() };
        for (const [da, central] of [[0, true], [-h.abre, false], [h.abre, false]])
          this.spawnProj(p, a + da * Math.PI / 180, { vel: h.vel, alcance: h.alcance, radio: central ? 10 : 8, dmg: 0, tipo: 'mag', spr: central ? 'corazonVario' : 'corazonVarioChico', efecto: 'corazon', soloJugadores: true, extra: { n, central, lanz } });
        break;
      }
      case 'polvoEstrellas': {
        this.aplicarEfecto(p, 'polvo', { t: h.dur, n, prox: 0 });   // (arreglo 02-11: la duración está en la habilidad, no en n1)
        p.polvoInst = this._castInst;   // Seba (13-11, V8.1): todo este polvo cuenta como un solo lanzamiento para el tótem de Bambaa
        this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: 34, c: 'magenta' });
        break;
      }
      case 'armario': {
        let x, y;
        if (this._apunte) { const d = this.distApunte(h.alcance); x = p.x + Math.cos(this._apunte.a) * d; y = p.y + Math.sin(this._apunte.a) * d; }
        else { const t = this.target(p, h.alcance); x = t ? t.x : p.x + Math.cos(p.facing) * h.alcance * 0.6; y = t ? t.y : p.y + Math.sin(p.facing) * h.alcance * 0.6; }
        const c = { x, y }; this.clampWall(c);
        const a = Math.atan2(c.y - p.y, c.x - p.x);   // el armario se abre hacia el frente: la dirección del apuntado
        p.facing = a; p.disparo = null;
        const zona = { id: this.nextId++, kind: 'armarioAviso', x: c.x, y: c.y, r: h.radio, a, w: 0, t: h.canal, total: h.canal,
          fin: (z) => { if (z.cancelado || !p.alive || !p.fx.canalArmario) return; delete p.fx.canalArmario; this.abrirArmario(p, c, a, n); } };
        this.zones.push(zona);
        this.aplicarEfecto(p, 'canalArmario', { t: h.canal + 0.1, zona });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'CAJA MAGICA' });
        break;
      }
      // ---------------------------------------------------------- Kiro (Seba 13-11)
      case 'tajoKiro': {
        // Seba: dash físico rapidísimo (no blink), hasta 3 veces con 2 s de plazo para cada una; los muros lo frenan
        let { a } = this.aim(p, h.alcance + 60);
        if (!this._apunte && (p.moveX || p.moveY) && !this.target(p, h.alcance + 60)) a = Math.atan2(p.moveY, p.moveX);
        p.facing = a; p.disparo = null;
        this.revelarKiro(p);
        const paso = (p.kiroPaso || 0) + 1, T = h.alcance / h.vel;
        this.aplicarEfecto(p, 'dashKiro', { t: T, a, ox: p.x, oy: p.y, n, golpes: new Set(), paso });
        this.emit({ k: 'tajoKiro', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2), paso });
        if (paso < 3) { p.kiroPaso = paso; p.kiroVence = this.combatTime + T + h.ventana; p.cd[slot + 1] = T + 0.12; }
        else { p.kiroPaso = 0; p.kiroVence = 0; }
        break;
      }
      case 'estocadaRin': {   // Rin (Seba 17-11 r10): golpe instantáneo en todo el rango; si toca una marca o una espada propia, salta hasta ahí; si no, avanza un poco
        let { a } = this.aim(p, h.largo);
        if (!this._apunte) {   // Seba (17-11, V9.4): sin apuntar a mano, prioriza al marcado o la espada propia más cercana a su alcance
          let mejor = null;
          const prueba = (x, y) => { const d = Math.hypot(x - p.x, y - p.y); if (d <= h.largo + 8 && (!mejor || d < mejor.d)) mejor = { d, a: Math.atan2(y - p.y, x - p.x) }; };
          for (const e of this.jugadoresEnemigos(p.id)) if (e.alive && e.fx && e.fx.marcaRin && e.fx.marcaRin.src === p.id) prueba(e.x, e.y);
          for (const q of this.espadasRin(p)) prueba(q.x, q.y);
          if (mejor) a = mejor.a;
        }
        p.facing = a; p.disparo = null;
        const ca = Math.cos(a), sa = Math.sin(a);
        const enLinea = (x, y, rr) => { const dx = x - p.x, dy = y - p.y, u = dx * ca + dy * sa, w = Math.abs(-dx * sa + dy * ca); return u >= -rr && u <= h.largo + rr && w <= h.ancho / 2 + rr ? u : -1; };
        // ¿la estocada toca un marcado o una espada propia? (el más cercano en la línea)
        let obj = null;
        for (const e of this.jugadoresEnemigos(p.id)) if (e.alive && e.fx && e.fx.marcaRin && e.fx.marcaRin.src === p.id) { const u = enLinea(e.x, e.y, CONFIG.RADIO_JUGADOR); if (u >= 0 && (!obj || u < obj.u)) obj = { u, x: e.x, y: e.y, tipo: 'marca', ref: e }; }
        for (const q of this.espadasRin(p)) { const u = enLinea(q.x, q.y, 8); if (u >= 0 && (!obj || u < obj.u)) obj = { u, x: q.x, y: q.y, tipo: 'espada', ref: { z: q.z, i: q.i } }; }
        this.estocadaRinGolpe(p, a, h.largo, n, obj && obj.tipo === 'marca' ? obj.ref.id : 0);   // golpe en todo el rango (gasta las marcas que atraviesa)
        if (obj) {
          if (obj.tipo === 'espada') obj.ref.z.w |= (1 << obj.ref.i);   // la espada se gasta
          const d = Math.hypot(obj.x - p.x, obj.y - p.y), b = Math.atan2(obj.y - p.y, obj.x - p.x), lejos = Math.max(0, d - (obj.tipo === 'marca' ? 34 : 0));
          p.facing = b;
          this.aplicarEfecto(p, 'dashRin', { t: 2, x0: p.x, y0: p.y, x1: p.x + Math.cos(b) * lejos, y1: p.y + Math.sin(b) * lejos, T: Math.max(0.08, lejos / h.velSalto), e: 0, a: b, salto: true, recarga: true });
          this.emit({ k: 'saltoRin', x: p.x | 0, y: p.y | 0, a: +b.toFixed(2) });
        } else {
          this.aplicarEfecto(p, 'dashRin', { t: 2, x0: p.x, y0: p.y, x1: p.x + ca * h.dash, y1: p.y + sa * h.dash, T: 0.1, e: 0, a, salto: false });
        }
        break;
      }
      case 'trapRin': {   // Rin: lanza una espada de luz; al caer (o al alcanzar a un enemigo, que queda al centro) se abre el anillo
        const { a } = this.aim(p, h.alcance);
        p.facing = a; p.disparo = null;
        const ca = Math.cos(a), sa = Math.sin(a);
        this.zones.push({ id: this.nextId++, kind: 'trapRinProj', x: p.x + ca * 14, y: p.y + sa * 14, r: 10, t: h.alcance / h.vel + 0.2, total: h.alcance / h.vel + 0.2, owner: p.id, a, rec: 0,
          tick: (z, dt) => {
            const st = h.vel * dt, nx = z.x + ca * st, ny = z.y + sa * st, q = { x: nx, y: ny }; this.clampWall(q);
            let fin = null;
            if (this.cruzaRoca(z.x, z.y, nx, ny) || Math.hypot(q.x - nx, q.y - ny) > 0.5) fin = { x: z.x, y: z.y };
            else { z.x = nx; z.y = ny; z.rec += st; if (z.rec >= h.alcance) fin = { x: z.x, y: z.y }; }
            if (!fin) for (const e of this.enemigos(p.id, false)) {
              if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
              if (dist(e, z) > 12 + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
              fin = { x: e.x, y: e.y }; break;
            }
            if (fin) { z.done = true; this.abrirTrapRin(p, fin, n); }
          },
          fin: (z) => this.abrirTrapRin(p, { x: z.x, y: z.y }, n) });
        this.emit({ k: 'lanzaTrapRin', x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
        break;
      }
      case 'danzaRin': {   // Rin (rework 17-11): el anillo de espadas la sigue y gira 6 s (cerca y luego abierto); cada toque de espada hace daño y se repite
        const w = TAU * h.giro, ult = {};
        const z = { id: this.nextId++, kind: 'danzaRin', x: p.x, y: p.y, r: h.radio, a: p.facing || 0, w: 0, t: h.dur, total: h.dur, owner: p.id, sigue: p, e: 0,
          tick: (z, dt) => {
            if (!p.alive) { z.done = true; return; }
            z.x = p.x; z.y = p.y; z.e += dt; z.a += w * dt;
            const marcados = [], L = h.largo / 2;
            for (const e of this.enemigos(p.id, false)) {
              if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
              const q = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR, dx = e.x - z.x, dy = e.y - z.y;
              for (let i = 0; i < h.espadas; i++) {
                // la espada es un segmento radial: del mango (z.r − L) a la punta (z.r + L); toca si el cuerpo del enemigo la cruza
                const b = z.a + i * TAU / h.espadas, cb = Math.cos(b), sb = Math.sin(b);
                const u = Math.max(z.r - L, Math.min(z.r + L, dx * cb + dy * sb)), px = dx - cb * u, py = dy - sb * u;
                const toca = Math.hypot(px, py) <= q + h.grosor / 2, k = e.id + ':' + i;
                if (!toca) { ult[k] = false; continue; }
                if (ult[k]) continue;   // sigue tocando la misma espada: no repite hasta que la espada salga y vuelva a entrar
                ult[k] = true; this.damage(e, n.dano, p, { tipo: 'mag', desde: z });
                if (this.combatTime - (z.ultEsp ?? -99) >= h.espadaCada) {   // Seba (17-11, V9.4): cada 1 s, una espada donde fue dañado
                  z.ultEsp = this.combatTime; const c = { x: e.x, y: e.y }; this.clampWall(c);
                  this.zones.push({ id: this.nextId++, kind: 'espadaRin', x: c.x, y: c.y, r: 8, t: h.espadaDur, total: h.espadaDur, owner: p.id, w: 0, a: 0 });
                  this.emit({ k: 'espadaRinDeja', x: c.x | 0, y: c.y | 0 });
                }
                this.emit({ k: 'espadaRinToca', x: (z.x + cb * u) | 0, y: (z.y + sb * u) | 0 });
                if (!e.esUnidad && !marcados.includes(e)) marcados.push(e);
                if (!e.alive) break;
              }
            }
            if (marcados.length) this.marcarRin(p, marcados, 'danzaRin');
          } };
        this.zones.push(z);
        this.emit({ k: 'danzaRin', x: p.x | 0, y: p.y | 0 });
        break;
      }
      case 'blastXerxius': {   // Xerxius: canaliza 0,75 s caminando (báculo en alto) y estalla en el punto
        let c;
        if (this._apunte) { const d = this.distApunte(h.alcance); c = { x: p.x + Math.cos(this._apunte.a) * d, y: p.y + Math.sin(this._apunte.a) * d }; }
        else { const t = this.target(p, h.alcance); c = t ? { x: t.x, y: t.y } : { x: p.x + Math.cos(p.facing) * h.alcance * 0.6, y: p.y + Math.sin(p.facing) * h.alcance * 0.6 }; }
        this.clampWall(c); p.facing = Math.atan2(c.y - p.y, c.x - p.x);
        const z = { id: this.nextId++, kind: 'blastXerxius', x: c.x, y: c.y, r: h.radio, t: h.canal, total: h.canal, owner: p.id,
          tick: (z) => { if (!p.alive) { z.cancelado = true; z.done = true; } },
          fin: (z) => {
            delete p.fx.canalBlast; if (z.cancelado) return;
            for (const e of this.enemigos(p.id, false)) {
              if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
              if (dist(e, z) <= h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) this.damage(e, h.dano, p, { tipo: 'mag', desde: z });
            }
            this.emit({ k: 'blastXerxius', x: z.x | 0, y: z.y | 0, r: h.radio });
          } };
        this.zones.push(z); this.aplicarEfecto(p, 'canalBlast', { t: h.canal + 0.05, zona: z });
        break;
      }
      case 'enredoXerxius': {   // Xerxius: raíces — tras 0,5 s detienen 1 s a quien está o entra; 75 al terminar
        let c;
        if (this._apunte) { const d = this.distApunte(h.alcance); c = { x: p.x + Math.cos(this._apunte.a) * d, y: p.y + Math.sin(this._apunte.a) * d }; }
        else { const t = this.target(p, h.alcance); c = t ? { x: t.x, y: t.y } : { x: p.x + Math.cos(p.facing) * h.alcance * 0.6, y: p.y + Math.sin(p.facing) * h.alcance * 0.6 }; }
        this.clampWall(c);
        const dentro = new Set();
        this.zones.push({ id: this.nextId++, kind: 'enredoXerxius', x: c.x, y: c.y, r: h.radio, t: h.espera + h.dur, total: h.espera + h.dur, owner: p.id, w: 0, e: 0,
          tick: (z, dt) => {
            z.e += dt; if (z.e < h.espera) return;
            if (!z.w) { z.w = 1; this.emit({ k: 'brotanRaices', x: z.x | 0, y: z.y | 0, r: h.radio }); }
            for (const e of this.jugadoresEnemigos(p.id)) {
              if (!e.alive) continue;
              const ins = dist(e, z) <= h.radio + CONFIG.RADIO_JUGADOR * 0.5;
              if (ins && !dentro.has(e.id)) { dentro.add(e.id); this.aplicarEfecto(e, 'enredado', { t: h.detiene }); this.emit({ k: 'enreda', x: e.x | 0, y: e.y | 0 }); }
              if (!ins) dentro.delete(e.id);
            }
          },
          fin: (z) => {
            for (const e of this.enemigos(p.id, false)) {
              if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
              if (dist(e, z) <= h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR) * 0.5) this.damage(e, h.dano, p, { tipo: 'mag', desde: z });
            }
            this.emit({ k: 'raicesEstallan', x: z.x | 0, y: z.y | 0, r: h.radio });
          } });
        break;
      }
      case 'naturaXerxius': {   // Xerxius: canaliza 1,5 s (sello vertical) y dispara la esfera que cruza el mapa
        const { a } = this.aim(p, h.alcance); p.facing = a; p.disparo = null;
        const z = { id: this.nextId++, kind: 'naturaCanal', x: p.x, y: p.y, r: 20, t: h.canal, total: h.canal, owner: p.id, a, sigue: p,
          fin: (z) => {
            if (z.cancelado || !p.alive) return;
            const ca = Math.cos(z.a), sa = Math.sin(z.a), tocados = new Set();
            this.zones.push({ id: this.nextId++, kind: 'naturaOrbe', x: p.x + ca * 20, y: p.y + sa * 20, r: h.radio, t: h.alcance / h.vel, total: h.alcance / h.vel, owner: p.id, a: z.a,
              tick: (o, dt) => {
                o.x += ca * h.vel * dt; o.y += sa * h.vel * dt;
                if (Math.hypot(o.x, o.y) > CONFIG.RADIO_ARENA + 60) { o.done = true; return; }   // cruza todo el mapa
                for (const e of this.enemigos(p.id, false)) {
                  if (tocados.has(e.id) || !e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
                  if (dist(e, o) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
                  tocados.add(e.id); this.damage(e, h.dano, p, { tipo: 'mag', ulti: true, desde: o }); this.emit({ k: 'naturaToca', x: e.x | 0, y: e.y | 0 });
                }
                for (const q of this.players.values()) {
                  if (q === p || tocados.has(q.id) || !q.alive || this.teamOf(q.id) !== this.teamOf(p.id)) continue;   // (C) no se escuda a sí mismo
                  if (dist(q, o) > h.radio + CONFIG.RADIO_JUGADOR) continue;
                  tocados.add(q.id); this.sumaEscudoZel(q, h.escudo, h.escudoDur); this.emit({ k: 'naturaEscudo', x: q.x | 0, y: q.y | 0 });
                }
              } });
            this.emit({ k: 'naturaSale', x: p.x | 0, y: p.y | 0, a: +z.a.toFixed(2) });
          } };
        this.zones.push(z); this.aplicarEfecto(p, 'canalNatura', { t: h.canal + 0.05, zona: z });
        break;
      }
      case 'sacrificioOm': {   // Om: Sacrificio (se activa y se desactiva)
        if (p.fx.sacrificioOm) { delete p.fx.sacrificioOm; this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'SACRIFICIO OFF', id: p.id }); }
        else { this.aplicarEfecto(p, 'sacrificioOm', { t: 1e6, acc: 0 }); this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'SACRIFICIO', id: p.id }); }
        break;
      }
      case 'totemOm': { this.totemOm(p, h); break; }   // Om: Tótem de fuego
      case 'murallaOm': { this.murallaOm(p, h); break; }   // Om: Muralla del templo
      case 'estrellasEliza': { this.estrellasEliza(p, h); break; }   // Eliza: Lluvia de estrellas
      case 'bumeranEliza': { this.bumeranEliza(p, h); break; }   // Eliza: Bumerán estelar
      case 'nocheEliza': { this.nocheEliza(p, h); break; }   // Eliza: Manto de la noche
      case 'nubeJuice': { this.nubeJuice(p, h); break; }   // Juice: Nube tóxica
      case 'frascosJuice': { this.frascosJuice(p, h); break; }   // Juice: Frascos de veneno
      case 'dardoJuice': { this.dardoJuice(p, h); break; }   // Juice: Dardo de contagio
      case 'rodadaZeek': { this.rodadaZeek(p, h); break; }   // Zeek: Rodada de fuego
      case 'columnasZeek': { this.columnasZeek(p, h); break; }   // Zeek: Columnas de fuego
      case 'alientoZeek': { this.alientoZeek(p, h); break; }   // Zeek: Aliento de dragón (ulti)
      case 'truequeNymora': { this.truequeNymora(p, h); break; }   // Nymora: Trueque del bosque
      case 'copiaMaya': { this.copiaMaya(p, h); break; }   // Maya (Seba 10-12): Copia fantasmal
      case 'teteraMaya': { this.teteraMaya(p, h); break; }   // Maya: Tetera rota
      case 'jarronesMaya': { this.jarronesMaya(p, h); break; }   // Maya: Jarrones encantados (ulti)
      case 'puasRonin': { this.puasRonin(p, h); break; }   // Ronin
      case 'butlerHenrik': { this.butlerHenrik(p, h); break; }   // Henrik
      case 'vientoBuki': { this.vientoBuki(p, h); break; }   // Buki
      case 'arbolBuki': { this.arbolBuki(p, h); break; }
      case 'suenoBuki': { this.suenoBuki(p, h); break; }
      case 'esquirlasAnya': { this.esquirlasAnya(p, h); break; }   // Anya
      case 'hieloAnya': { this.hieloAnya(p, h); break; }
      case 'ventiscaAnya': { this.ventiscaAnya(p, h); break; }
      case 'espiritusClare': { this.espiritusClare(p, h); break; }   // Clare
      case 'rayoClare': { this.rayoClare(p, h); break; }
      case 'esferaClare': { this.esferaClare(p, h); break; }
      case 'escudosParts': { this.escudosParts(p, h); break; }   // Parts
      case 'ganchoParts': { this.ganchoParts(p, h); break; }
      case 'lenguaParts': { this.lenguaParts(p, h); break; }
      case 'armaMop': { this.armaMop(p, h); break; }   // Mop
      case 'tecnicaMop': { this.tecnicaMop(p, h); break; }
      case 'finalMop': { this.finalMop(p, h); break; }
      case 'dronHenrik': { this.dronHenrik(p, h); break; }
      case 'tormentaHenrik': { this.tormentaHenrik(p, h); break; }
      case 'latigoRonin': { this.latigoRonin(p, h); break; }
      case 'arenaRonin': { const a = this._apunte ? this._apunte.a : this.aim(p, h.largo).a; p.facing = a; p.disparo = null; this.aplicarEfecto(p, 'canalArenaRonin', { t: h.canal + 0.2, resta: h.canal, a, acc: {}, k: 0 }); this.emit({ k: 'canalArenaRoninIni', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) }); break; }
      case 'unionNymora': { this.unionNymora(p, h, slot + 1); break; }   // Nymora: Unión de savia
      case 'muroNymora': { this.muroNymora(p, h); break; }   // Nymora: Muro de los antiguos (ulti)
      case 'rodadaMiller': { this.rodadaMiller(p, h); break; }   // Miller
      case 'granadaMiller': { this.granadaMiller(p, h); break; }
      case 'disparosMiller': { this.disparosMiller(p, h); break; }
      case 'tragoTon': { this.tragoTon(p, h); break; }   // Ton
      case 'barrilTon': { this.barrilTon(p, h); break; }
      case 'botellasTon': { this.botellasTon(p, h); break; }
      case 'martilloIkik': { const a = this._apunte ? this._apunte.a : this.aim(p, h.largo + 40).a; p.facing = a; this.aplicarEfecto(p, 'canalMartilloIkik', { t: h.canal + 0.5, resta: h.canal, a }); this.emit({ k: 'alzaIkik', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) }); break; }   // Ikik
      case 'orbeHamsa': { const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a; p.facing = a; this.orbeHamsa(p, a); this.aplicarEfecto(p, 'lanzaHamsa', { t: 0.25, a }); break; }   // Hamsa
      case 'rayoHamsa': { const a = this._apunte ? this._apunte.a : this.aim(p, 600).a; p.facing = a; this.rayoHamsa(p, a); this.aplicarEfecto(p, 'lanzaHamsa', { t: 0.3, a }); break; }
      case 'impulsoHamsa': { this.aplicarEfecto(p, 'impulsoHamsa', { t: h.dur }); for (let i = 1; i <= 2; i++) p.cd[i] = Math.min(p.cd[i], h.cdMax); this.emit({ k: 'impulsoHamsa', id: p.id, x: p.x | 0, y: p.y | 0 }); break; }
      case 'avanceReuk': { const a = this._apunte ? this._apunte.a : this.aim(p, h.largo).a; p.facing = a; p.disparo = null; this.aplicarEfecto(p, 'avanceReuk', { t: h.golpes * h.cada + 0.5, e: 0, n: 0, a }); this.emit({ k: 'avanceReukIni', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) }); break; }   // Reuk
      case 'sentenciaReuk': { this.sentenciaReuk(p, h); break; }   // Reuk: Sentencia
      case 'parryReuk': { const a = this._apunte ? this._apunte.a : this.dirJoystickAzka(p); const fin = { x: p.x + Math.cos(a) * h.largo, y: p.y + Math.sin(a) * h.largo }; this.clampWall(fin); if (this.cruzaRoca(p.x, p.y, fin.x, fin.y)) { fin.x = p.x; fin.y = p.y; } p.facing = a; p.disparo = null; this.aplicarEfecto(p, 'dashReuk', { t: h.dashT + 0.5, e: 0, T: h.dashT, x0: p.x, y0: p.y, x1: fin.x, y1: fin.y }); this.aplicarEfecto(p, 'parryReuk', { t: h.ventana, ok: false }); this.emit({ k: 'parryReukIni', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) }); break; }
      case 'corteReuk': { const a = this._apunte ? this._apunte.a : this.aim(p, h.largo + 40).a; p.facing = a; p.disparo = null; this.aplicarEfecto(p, 'canalCorteReuk', { t: h.canal + 0.5, resta: h.canal, T: h.canal, a, n: 0 }); this.emit({ k: 'corteReukIni', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2), n: 0 }); break; }
      case 'tunelIkik': {   // Ikik: Madriguera — escarba 0,25 s (Seba r4) y se mete bajo tierra; donde entra salen 3 ratas
        this.aplicarEfecto(p, 'canalTunelIkik', { t: h.escarba + 0.5, resta: h.escarba });
        p.disparo = null; p.cd[slot + 1] = h.cd + h.escarba + h.dur;
        this.emit({ k: 'escarbaIkik', id: p.id, x: p.x | 0, y: p.y | 0 });
        break;
      }
      case 'saltoIkik': { const a = this._apunte ? this._apunte.a : this.aim(p, h.largo + 60).a; p.facing = a; p.disparo = null; this.saltoIkikInicia(p, a, 0); break; }
      case 'escudoArkion': { this.escudoArkion(p, h); break; }   // Arkion
      case 'corrupcionArkion': { this.corrupcionArkion(p, h); break; }
      case 'ondaArkion': { this.ondaArkion(p, h); break; }
      case 'iaiAzka': {   // Azka: Iai — canal corto y sablazo en línea
        const a = this._apunte ? this._apunte.a : this.aim(p, h.largo + 60).a; p.facing = a;
        const zona = { id: this.nextId++, kind: 'iaiAzka', x: p.x, y: p.y, r: h.largo, a, w: h.ancho, t: h.canal, total: h.canal, owner: p.id,
          fin: (z) => { if (z.cancelado || !p.alive || !p.fx.canalAzka) return; delete p.fx.canalAzka; this.corteAzka(p, a, true); } };
        this.zones.push(zona); this.aplicarEfecto(p, 'canalAzka', { t: h.canal + 0.1, zona });
        this.emit({ k: 'canalAzka', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
        break;
      }
      case 'clonesAzka': { this.clonesAzka(p, h); break; }   // Azka: Sombras de sakura
      case 'petalosAzka': { this.petalosAzka(p, h); break; }   // Azka: Campo de pétalos
      case 'bolsaPippin': { this.bolsaPippin(p, h); break; }   // Pippin: Bolsa de monedas
      case 'clonPippin': { this.aplicarEfecto(p, 'esperaPippin', { t: h.espera }); this.emit({ k: 'preparaClonPippin', id: p.id, x: p.x | 0, y: p.y | 0 }); break; }   // Pippin: Doble de oro (tras 0,25 s)
      case 'nuggetPippin': {   // Pippin: Pepita de oro — canaliza 1 s y la lanza al punto elegido
        const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a, d = this.distPippin(p, h.alcance);
        p.facing = a; this.aplicarEfecto(p, 'canalPippin', { t: h.canal + 0.02, x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, zona: null });
        this.emit({ k: 'canalPippin', id: p.id, x: p.x | 0, y: p.y | 0 }); break;
      }
      case 'giroHazak': { this.aplicarEfecto(p, 'giroHazak', { t: h.dur, prox: 0, extra: 0 }); this.emit({ k: 'giroHazakIni', id: p.id, x: p.x | 0, y: p.y | 0 }); break; }   // Hazak: Torbellino
      case 'furiaHazak': { p.medHazak = 0; this.aplicarEfecto(p, 'furiaHazak', { t: h.dur }); this.emit({ k: 'furiaHazak', id: p.id, x: p.x | 0, y: p.y | 0 }); break; }   // Hazak: Sangre que no cae
      case 'cimitarrasHazak': { this.cimitarrasHazak(p, h); break; }   // Hazak: Ruedas de sangre   // Eliza: Manto de la noche
      case 'saltoArgus': { this.saltoArgus(p, h); break; }   // Argus: Salto rúnico
      case 'rayoArgus': {   // Argus: Rayo rúnico (canaliza quieto, se gira con el joystick)
        // Seba (26-11 tarde): al lanzarlo apunta al héroe enemigo visible más cercano; si no hay, al apuntado
        const cerca = this.jugadoresEnemigos(p.id).filter(e => e.alive && !((e.hidden || (e.fx && e.fx.invisible)) && !(e.fx && e.fx.expuesto))).sort((x, y) => dist(x, p) - dist(y, p))[0];
        const a = cerca ? Math.atan2(cerca.y - p.y, cerca.x - p.x) : this._apunte ? this._apunte.a : this.aim(p, h.alcance).a;
        p.facing = a;
        this.aplicarEfecto(p, 'rayoArgus', { t: h.dur, a, acc: 0, len: h.alcance, zona: null });
        this.emit({ k: 'rayoArgusIni', id: p.id, x: p.x | 0, y: p.y | 0 });
        break;
      }
      case 'bolaArgus': {   // Argus: Bola rúnica (viaje a un punto)
        // Seba (26-11): sale hacia el joystick de movimiento (si no, hacia donde apuntó o mira) y sigue hasta que vuelvas a apretar o se acabe el maná
        const mx = p.input?.mx || 0, my = p.input?.my || 0;
        const a = Math.hypot(mx, my) > 0.2 && !p.bot ? Math.atan2(my, mx) : this._apunte ? this._apunte.a : this.aim(p, h.alcance).a;
        delete p.fx.rayoArgus;
        this.aplicarEfecto(p, 'bolaArgus', { t: 999, a, rec: 0, toca: new Set() });
        this.emit({ k: 'bolaArgusIni', id: p.id, x: p.x | 0, y: p.y | 0 });
        break;
      }
      case 'energiaKaio': {   // Kaio: Imbuir energía — 2 s más rápido y con mejor recarga; al final, descarga que frena
        this.aplicarEfecto(p, 'energiaKaio', { t: h.dur });
        this.aplicarEfecto(p, 'escudoKaio', { t: h.escudoDur + 0.02, acc: 0 }); this.sumaEscudoZel(p, h.escudo, h.escudoDur);   // Seba (24-11): escudo eléctrico tipo Ion Shell
        this.emit({ k: 'energiaKaio', id: p.id, x: p.x | 0, y: p.y | 0 });
        break;
      }
      case 'golpesKaio': {   // Kaio: 4 básicos potenciados (aturden); al 4.º o a los 5 s estalla 20 × golpes
        if (p.fx.golpesKaio) this.detonaKaio(p, p.fx.golpesKaio);
        this.aplicarEfecto(p, 'golpesKaio', { t: 1e6, n: h.golpes, hits: new Map() });   // Seba (24-11): sin límite de tiempo, estalla al usar el 4.º
        this.emit({ k: 'golpesKaio', id: p.id, x: p.x | 0, y: p.y | 0 });
        break;
      }
      case 'koKaio': {   // Kaio: apunta un punto, canaliza y suelta el gancho K.O.
        const a = this._apunte ? this._apunte.a : this.aim(p, h.punto + 40).a, t0 = this._apunte ? null : this.target(p, h.punto + 60);
        const d = Math.max(h.radioGolpe, Math.min(h.punto, this._apunte ? this.distApunte(h.punto) : t0 ? dist(t0, p) : h.punto));
        p.facing = a;
        this.aplicarEfecto(p, 'canalKO', { t: h.canal, a, d, px: p.x + Math.cos(a) * d, py: p.y + Math.sin(a) * d, zona: null });
        this.emit({ k: 'canalKO', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
        break;
      }
      case 'misilesBipper': { this.lanzarMisiles(p); break; }   // Bipper: misiles buscadores
      case 'antenaBipper': {   // Bipper: planta la antena en el punto
        this.antenaBipper(p, p.x, p.y);   // Seba (24-11): a los pies de Bipper
        break;
      }
      case 'robotBipper': {   // Bipper: salta del robot y lo manda a caminar y explotar
        const a = this._apunte ? this._apunte.a : this.aim(p, 200).a;
        this.emit({ k: 'saltaBipper', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
        this.robotSobrecarga(p, a);
        this.formaBipper(p, true);
        this.aplicarEfecto(p, 'saltoBipper', { t: 0.4 });
        p.x -= Math.cos(a) * 26; p.y -= Math.sin(a) * 26; this.clampWall(p);   // (C) cae un poco atrás
        break;
      }
      case 'rafagaAnn': {   // Ann: ráfaga en línea hacia donde apunta; +33% de velocidad
        const { a } = this.aim(p, h.alcance); p.facing = a; p.disparo = null;
        this.aplicarEfecto(p, 'rafagaAnn', { t: h.dur, e: 0, acc: 0.6, a });
        this.emit({ k: 'giroAnn', id: p.id, x: p.x | 0, y: p.y | 0 });
        break;
      }
      case 'paraguasAnn': {   // Ann: paraguas grande 3 s que la sigue y gira hacia donde apunta; al terminar, el siguiente básico +25
        const { a } = this.aim(p, 60); p.facing = a;
        this.aplicarEfecto(p, 'paraguasAnn', { t: h.dur, a });
        this.sumaEscudoZel(p, h.escudo, h.dur);   // escudo de 75 que se pierde al terminar
        p.annBuff = this.combatTime + h.dur;
        this.emit({ k: 'abreParaguas', id: p.id, x: p.x | 0, y: p.y | 0 });
        break;
      }
      case 'tormentaAnn': {   // Ann: canaliza 0,5 s y salta bajo el paraguas con lluvia
        let c;
        if (this._apunte) { const d = this.distApunte(h.alcance); c = { x: p.x + Math.cos(this._apunte.a) * d, y: p.y + Math.sin(this._apunte.a) * d }; }
        else { const t = this.target(p, h.alcance); c = t ? { x: t.x, y: t.y } : { x: p.x + Math.cos(p.facing) * h.alcance, y: p.y + Math.sin(p.facing) * h.alcance }; }
        this.clampWall(c);
        const z = { id: this.nextId++, kind: 'tormentaCanal', x: p.x, y: p.y, r: 30, t: h.canal, total: h.canal, owner: p.id, ox: c.x, oy: c.y,
          fin: (z) => {
            if (z.cancelado || !p.alive) return;
            this.aplicarEfecto(p, 'saltoAnn', { t: h.vuelo + 1, x0: p.x, y0: p.y, x1: z.ox, y1: z.oy, T: h.vuelo, e: 0, gota: 0 });
            // Seba (23-11): las gotas caen con retraso por donde pasó; (r4) cada tramo sigue lloviendo 1,5 s más
            const camino = []; let gota = 0;
            this.zones.push({ id: this.nextId++, kind: 'lluviaAnn', x: p.x, y: p.y, r: h.area, t: h.vuelo + h.estela + h.sigue + 0.5, total: h.vuelo + h.estela + h.sigue + 0.5, owner: p.id,
              tick: (zl, dt) => {
                if (p.fx.saltoAnn) camino.push({ x: p.x, y: p.y, t: this.combatTime });
                const vivos = camino.filter(c => this.combatTime - c.t <= h.estela + h.sigue);
                if (!vivos.length) { if (!p.fx.saltoAnn) zl.done = true; return; }
                zl.x = vivos[0].x; zl.y = vivos[0].y; zl.ox = vivos[vivos.length - 1].x; zl.oy = vivos[vivos.length - 1].y;   // tramo donde llueve (para el aura)
                const largo = Math.hypot(vivos[0].x - vivos[vivos.length - 1].x, vivos[0].y - vivos[vivos.length - 1].y);
                gota -= dt * Math.max(1, largo / 150);
                while (gota <= 0) {
                  gota += h.gotaCada;
                  const c = vivos[Math.floor(Math.random() * vivos.length)], b = Math.random() * TAU, d = Math.sqrt(Math.random()) * h.area;
                  const gx = c.x + Math.cos(b) * d, gy = c.y + Math.sin(b) * d;
                  this.gotasAnn.push({ owner: p.id, x: gx, y: gy, cae: this.combatTime + h.gotaRetraso });
                  this.emit({ k: 'gotaAnn', x: gx | 0, y: gy | 0 });
                }
              } });
            this.emit({ k: 'saltaAnn', id: p.id, x: p.x | 0, y: p.y | 0, x2: z.ox | 0, y2: z.oy | 0 });
          } };
        this.zones.push(z); this.aplicarEfecto(p, 'canalAnn', { t: h.canal + 0.05, zona: z });
        break;
      }
      case 'voleaZinro': {   // Zinro: boleadora
        const { a } = this.aim(p, h.alcance); p.facing = a; p.disparo = null;
        this.spawnProj(p, a, { vel: h.vel, alcance: h.alcance, radio: 8, dmg: h.dano, tipo: 'fis', spr: 'voleaZinro', efecto: 'voleaZinro', extra: {} });
        this.emit({ k: 'tiraBolea', id: p.id, x: p.x | 0, y: p.y | 0, a: +a.toFixed(2), grande: 1 });
        break;
      }
      case 'halconZinro': {   // Zinro: el halcón vuela hasta el punto y patrulla
        let c;
        if (this._apunte) { const d = this.distApunte(h.alcance); c = { x: p.x + Math.cos(this._apunte.a) * d, y: p.y + Math.sin(this._apunte.a) * d }; }
        else { const t = this.target(p, h.alcance); c = t ? { x: t.x, y: t.y } : { x: p.x + Math.cos(p.facing) * h.alcance * 0.5, y: p.y + Math.sin(p.facing) * h.alcance * 0.5 }; }
        this.clampWall(c);
        const z = { id: this.nextId++, kind: 'halconZinro', x: c.x, y: c.y, r: h.radio, t: h.dur, total: h.dur, owner: p.id, a: Math.atan2(p.y - c.y, p.x - c.x), llega: 0,
          tick: (z, dt) => {
            if (!p.alive) { z.done = true; return; }
            z.a += dt * 0.9; z.llega = Math.min(1, z.llega + dt * 1.5);
            for (const q of this.jugadoresEnemigos(p.id)) {
              if (!q.alive || dist(q, z) > z.r + CONFIG.RADIO_JUGADOR) continue;
              if (q.fx.invisible || q.hidden) { this.aplicarEfecto(q, 'expuesto', { t: 0.3 }); q.vistoHalcon = this.combatTime + 0.3; }   // Seba (22-11 r4): visibles y con «!»
              if (q.build?.heroe === 'smok') q.vistoHalcon = this.combatTime + 0.3;   // ¡! sobre el Smok verdadero
            }
            for (const q of this.zones) if (q.kind === 'munecoVudu' && !q.done && q.w && this.teamOf(q.owner) !== this.teamOf(p.id) && dist(q, z) <= z.r) q.revelada = this.combatTime + 0.3;   // Seba (22-11 r4): muñecos de Bambaa plantados
            for (const u of this.units) if (u.alive && (u.kind === 'mina' || u.kind === 'trampaZinro' || u.kind === 'trampa') && this.teamOf(u.owner) !== this.teamOf(p.id) && dist(u, z) <= z.r) u.revelada = this.combatTime + 0.3;
          },
          fin: (z) => { if (p.halconZ === z) p.halconZ = null; } };
        this.zones.push(z); p.halconZ = z;
        this.emit({ k: 'sueltaHalcon', id: p.id, x: p.x | 0, y: p.y | 0, x2: c.x | 0, y2: c.y | 0 });
        break;
      }
      case 'trampasZinro': {   // Zinro: primera trampa; quedan 2 durante 15 s
        p.trampasZ = { quedan: h.trampas, hasta: this.combatTime + h.ventana, slot };
        p.cd[slot + 1] = h.ventana + h.cd;   // la recarga real parte al terminar la ventana (o al dejar la 3.ª)
        this.ponerTrampa(p, slot);
        break;
      }
      case 'hundidoSmok': {   // Smok: se hunde, deja un clon con su vida actual y viaja como un círculo negro
        this.clonSmok(p, p.x, p.y);
        this.aplicarEfecto(p, 'hundidoSmok', { t: h.dur + 1, inicio: this.combatTime, n });
        p.disparo = null; p.cd[slot + 1] = h.cd + h.dur;
        this.emit({ k: 'hundeSmok', o: p.id, x: p.x | 0, y: p.y | 0 });
        break;
      }
      case 'esferaSmok': {   // Smok: esfera de humo que se abre en una nube creciente; al disiparse deja un clon en el centro
        const { a, t: ob } = this.aim(p, h.alcance);
        const d = this._apunte ? this.distApunte(h.alcance) : ob ? Math.min(h.alcance, dist(ob, p)) : h.alcance;
        const c = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; this.clampWall(c);
        p.facing = a; p.disparo = null;
        this.emit({ k: 'esferaSmok', o: p.id, x: p.x | 0, y: p.y | 0, x2: c.x | 0, y2: c.y | 0, t: h.vuelo });
        const tk = {};
        this.zones.push({ id: this.nextId++, kind: 'nubeSmok', x: c.x, y: c.y, r: h.r0, t: h.dur + h.vuelo, total: h.dur + h.vuelo, owner: p.id, e: 0, prox: 0,
          tick: (z, dt) => {
            z.e += dt; if (z.e < h.vuelo) { z.r = 0; return; }
            const k = z.e - h.vuelo; z.r = h.r0 + h.crece * Math.min(h.pasos, Math.floor(k / h.cada));
            z.dentro = z.dentro || new Map();
            z.prox -= dt; const pega = z.prox <= 0; if (pega) z.prox += 0.1;
            for (const e of this.enemigos(p.id, false)) {
              if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
              if (dist(e, z) > z.r + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) { z.dentro.delete(e.id); continue; }
              const td = (z.dentro.get(e.id) || 0) + dt; z.dentro.set(e.id, td);
              this.aplicarEfecto(e, 'slow', { t: 0.2, mult: 1 - Math.min(h.tope, h.lento * (1 + Math.floor(td / 0.5))), k: 'nubeSmok' });   // Seba (16-11): como la arena de Kiro, tope 15%
              if (!e.esUnidad) this.aplicarEfecto(e, 'silence', { t: 0.2 });
              if (pega) this.damage(e, n.tick, p, { tipo: 'mag', tick: true, silencioso: true, desde: z });
            }
          },
          fin: (z) => { if (p.alive || true) this.clonSmok(p, z.x, z.y); this.emit({ k: 'nubeSmokFin', o: z.owner, x: z.x | 0, y: z.y | 0 }); } });
        break;
      }
      case 'ocasoSmok': {   // Smok: canaliza 1 s y cae el ocaso sobre los héroes enemigos
        this.aplicarEfecto(p, 'canalOcaso', { t: h.canal });
        const zc = { id: this.nextId++, kind: 'canalOcaso', x: p.x, y: p.y, r: 30, t: h.canal, total: h.canal, owner: p.id, sigue: p,
          fin: (zz) => {
            if (zz.cancelado || !p.alive) return;
            this.aplicarEfecto(p, 'ocasoSmok', { t: h.dur });
            for (const e of this.players.values()) if (e.alive && this.teamOf(e.id) !== this.teamOf(p.id)) {
              e.fx.ocaso = { t: h.dur, src: p.id, n, tk: {} };
              const b = Math.atan2(p.y - e.y, p.x - e.x) + (Math.random() - 0.5) * 1.2;   // Seba (16-11): un clon en el borde de su visión (C: hacia el lado de Smok)
              this.clonSmok(p, e.x + Math.cos(b) * h.vision, e.y + Math.sin(b) * h.vision);
            }
            this.emit({ k: 'ocasoCae', x: p.x | 0, y: p.y | 0 });
          } };
        this.zones.push(zc); p.fx.canalOcaso.zona = zc;
        this.emit({ k: 'canalOcaso', x: p.x | 0, y: p.y | 0 });
        break;
      }
      case 'munecoVudu': {   // Bambaa: muñeco vudú que camina; maldice al primero que topa o se planta invisible como trampa
        const { a, t: ob } = this.aim(p, h.alcance);
        const lejos = Math.max(18, (this._apunte ? this.distApunte(h.alcance) : ob ? Math.min(h.alcance, dist(ob, p)) : h.alcance) - 12);   // (sale 12 adelante)   // Seba (13-11): la distancia se mide con el arrastre
        p.facing = a; p.disparo = null;
        const mios = this.zones.filter(z => z.kind === 'munecoVudu' && z.owner === p.id && !z.done);
        if (mios.length >= h.max) { const v = mios[0]; v.done = true; this.emit({ k: 'munecoSeVa', x: v.x | 0, y: v.y | 0 }); }
        const enemigosV = () => this.enemigos(p.id, false).filter(e => e.alive && e.kind !== 'muro' && !(e.esUnidad && UNIDADES[e.kind]?.invulnerable));
        const z = { id: this.nextId++, kind: 'munecoVudu', x: p.x + Math.cos(a) * 12, y: p.y + Math.sin(a) * 12, r: h.radio, t: h.dur + h.alcance / h.vel + 1, total: h.dur + h.alcance / h.vel + 1, owner: p.id, a, w: 0, rec: 0, oculto: 0,
          tick: (z, dt) => {
            if (z.w === 0) {   // ---- forma CAMINANDO (z.w = 0): avanza hasta el punto elegido
              const st = Math.min(h.vel * dt, lejos - z.rec), nx = z.x + Math.cos(a) * st, ny = z.y + Math.sin(a) * st, q = { x: nx, y: ny };
              this.clampWall(q);
              const trabado = Math.hypot(q.x - nx, q.y - ny) > 0.5 || this.cruzaRoca(z.x, z.y, nx, ny);
              if (!trabado) { z.x = nx; z.y = ny; z.rec += st; }
              for (const e of enemigosV()) if (dist(e, z) <= h.choque + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) {   // forma CAMINANDO: topa a un enemigo → polvo 3 s + encanto 1 s
                this.polvoVudu(p, z, 'caminando', n); z.done = true; return;
              }
              if (trabado || z.rec >= lejos - 0.5) {
                // llegó: si ya hay un héroe enemigo en el radio, sigue siendo la forma CAMINANDO (estalla con polvo 3 s y encanto 1 s); si no, pasa a PLANTADO
                if (enemigosV().some(e => !e.esUnidad && dist(e, z) <= h.radio + CONFIG.RADIO_JUGADOR)) { this.polvoVudu(p, z, 'caminando', n); z.done = true; return; }
                z.w = 1; z.oculto = 1; z.t = h.dur; z.total = h.dur; this.emit({ k: 'munecoPlanta', x: z.x | 0, y: z.y | 0, id: p.id });
              }
            } else {   // ---- forma PLANTADO (z.w = 1): invisible para los enemigos; si un héroe enemigo entra en el radio, estalla
              const dentro = enemigosV().filter(e => dist(e, z) <= h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR));
              if (!dentro.some(e => !e.esUnidad)) return;
              this.polvoVudu(p, z, 'plantado', n); z.done = true;   // forma PLANTADO: polvo 4 s + encanto 2 s
            }
          },
          fin: (z) => this.emit({ k: 'munecoSeVa', x: z.x | 0, y: z.y | 0 }) };
        this.zones.push(z);
        this.emit({ k: 'munecoSale', x: z.x | 0, y: z.y | 0 });
        break;
      }
      case 'calacaBambaa': {   // Bambaa: calaca de humo que persigue (como el alma de Tenebris: arranca lenta y acelera)
        const { a } = this.aim(p, 600);
        p.facing = a; p.disparo = null;
        const A = HABILIDADES.almaErrante;
        const cand = this.enemigos(p.id, false).filter(e => e.alive && e.kind !== 'muro' && !(e.esUnidad && UNIDADES[e.kind]?.invulnerable) && !(e.fx && e.fx.invisible) && dist(e, p) < 800);
        const puntaje = (e) => (e.esUnidad ? 1000 : 0) + angDiff(Math.atan2(e.y - p.y, e.x - p.x), a) * 200 + dist(e, p) * 0.3;
        cand.sort((u, v) => puntaje(u) - puntaje(v));
        const obj = cand[0] || null;
        const z = { id: this.nextId++, kind: 'calacaBambaa', x: p.x + Math.cos(a) * 14, y: p.y + Math.sin(a) * 14, r: h.choque, t: h.dur, total: h.dur, owner: p.id, a, v: A.vel,
          tick: (z, dt) => {
            if (obj && obj.alive && !(obj.fx && obj.fx.invisible)) {
              const des = Math.atan2(obj.y - z.y, obj.x - z.x); let d = des - z.a;
              while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
              z.a += Math.max(-h.giro * dt, Math.min(h.giro * dt, d));
            }
            z.v = Math.min(A.velMax, z.v + A.acelera * dt);
            const nx = z.x + Math.cos(z.a) * z.v * dt, ny = z.y + Math.sin(z.a) * z.v * dt;
            if (this.cruzaRoca(z.x, z.y, nx, ny)) { z.done = true; this.emit({ k: 'calacaSeVa', x: z.x | 0, y: z.y | 0 }); return; }
            z.x = nx; z.y = ny;
            for (const e of this.enemigos(p.id, false)) {
              if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
              if (dist(e, z) > h.choque + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
              this.damage(e, n.dano, p, { tipo: 'mag', desde: z });
              if (e.alive) this.aplicarEfecto(e, 'silence', { t: h.silencio });
              if (!e.esUnidad && p.alive) this.aplicarEfecto(p, 'prisaBambaa', { t: h.prisaDur });
              this.emit({ k: 'calacaGolpe', x: e.x | 0, y: e.y | 0, id: p.id, h: e.esUnidad ? 0 : 1 });
              z.done = true; return;
            }
          },
          fin: (z) => this.emit({ k: 'calacaSeVa', x: z.x | 0, y: z.y | 0 }) };
        this.zones.push(z);
        this.emit({ k: 'calacaSale', x: z.x | 0, y: z.y | 0, a: +a.toFixed(2) });
        break;
      }
      case 'ancestroOlvidado': {   // Bambaa: canaliza 1 s (aturdido o silencio lo cortan) y levanta el tótem
        const a0 = this.aim(p, 100).a;
        this.aplicarEfecto(p, 'canalAncestro', { t: h.canal });
        const zc = { id: this.nextId++, kind: 'canalAncestro', x: p.x, y: p.y, r: 30, t: h.canal, total: h.canal, owner: p.id, sigue: p,
          fin: (zz) => {
            if (zz.cancelado || !p.alive) return;
            const tp = { x: p.x + Math.cos(a0) * 46, y: p.y + Math.sin(a0) * 46 }; this.clampWall(tp);   // (C) el tótem sale un poco adelante de ella
            this.zones.push({ id: this.nextId++, kind: 'totemBambaa', x: tp.x, y: tp.y, r: h.radio, t: h.dur, total: h.dur, owner: p.id, n, casteos: {}, golpes: {} });
            this.emit({ k: 'totemSube', x: tp.x | 0, y: tp.y | 0, r: h.radio });
          } };
        this.zones.push(zc); p.fx.canalAncestro.zona = zc;
        this.emit({ k: 'canalAncestro', x: p.x | 0, y: p.y | 0 });
        break;
      }
      case 'cargaGolagore': {
        const { a } = this.aim(p, 370);
        p.facing = a; p.disparo = null;
        this.aplicarEfecto(p, 'cargaGolagore', { t: h.dur + 1, a, n, px: p.x, py: p.y, edad: 0, quema: !!p.magmaQuema, inst: this._castInst }); p.magmaQuema = false;   // la duración la cuenta edad
        this.emit({ k: 'cargaGolagore', x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
        break;
      }
      case 'hachazoGolagore': {   // Seba (13-11): salto pesado que termina en un hachazo en radio
        const { a, t } = this.aim(p, h.alcance);
        const d = this._apunte ? this.distApunte(h.alcance) : t ? Math.min(h.alcance, Math.max(0, dist(t, p) - 10)) : h.alcance;
        const fin = { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d }; this.clampWall(fin);
        p.facing = a; p.disparo = null;
        this.aplicarEfecto(p, 'saltoGol', { t: h.salto + 1, T: h.salto, e: 0, a, n, x0: p.x, y0: p.y, x1: fin.x, y1: fin.y, quema: !!p.magmaQuema }); p.magmaQuema = false;
        this.zones.push({ id: this.nextId++, kind: 'marcaSaltoGol', x: fin.x, y: fin.y, r: h.radio, w: h.centro, t: h.salto, total: h.salto, owner: p.id });
        this.emit({ k: 'saltaGolagore', x: p.x | 0, y: p.y | 0 });
        break;
      }
      case 'fortalezaGolagore': {
        const c = { x: p.x, y: p.y };
        const zona = { id: this.nextId++, kind: 'nucleoGolagore', x: c.x, y: c.y, r: h.radio, t: h.canal, total: h.canal, owner: p.id, sigue: p,
          tick: (z) => { for (const e of this.enemigos(p.id, false)) if (e.alive && e.kind !== 'muro' && dist(e, z) <= h.radio) this.aplicarEfecto(e, 'slow', { t: 0.3, mult: 1 - h.lento, k: 'nucleoGolagore' }); },
          fin: (z) => { if (!z.cancelado && p.fx.canalGolagore) this.explotaGolagore(p); } };
        this.zones.push(zona);
        this.aplicarEfecto(p, 'canalGolagore', { t: h.canal + 0.3, n, zona, inicio: this.combatTime, recibido: 0, x: c.x, y: c.y, quema: !!p.magmaQuema }); p.magmaQuema = false;
        p.cd[slot + 1] = h.cd + h.canal;
        this.emit({ k: 'nucleoGolagore', x: c.x | 0, y: c.y | 0, r: h.radio });
        break;
      }
      case 'pozoArena': {
        this.revelarKiro(p);
        const c = { x: p.x, y: p.y };
        const dentro = new Map();   // tiempo dentro de cada enemigo
        let prox = 0, embos = 0;   // emboscadas dadas por este pozo
        this.emit({ k: 'pozoArena', x: c.x | 0, y: c.y | 0, r: h.radio });
        this.zones.push({ id: this.nextId++, kind: 'pozoArena', x: c.x, y: c.y, r: h.radio, t: h.dur, total: h.dur, owner: p.id, prevT: h.dur,
          tick: (z) => {
            const dt = Math.max(0, z.prevT - z.t); z.prevT = z.t; prox -= dt;
            const golpe = prox <= 0; if (golpe) prox += h.cada;
            for (const e of this.enemigos(p.id, false)) {
              if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
              if (dist(e, c) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) { dentro.delete(e.id); continue; }
              const td = (dentro.get(e.id) || 0) + dt; dentro.set(e.id, td);
              if (golpe) this.damage(e, n.dano, p, { tipo: 'mag', tick: true, silencioso: true, desde: c });
              const lento = Math.min(n.tope, n.lento * (1 + Math.floor(td / 0.5)));
              if (e.alive) { this.aplicarEfecto(e, 'slow', { t: 0.2, mult: 1 - lento, k: 'pozoArena' }); if (e.fx) e.fx.arenaKiro = { t: 0.2, n: Math.round(lento * 10) }; }
            }
            // Kiro dentro: tras 0,75 s sin atacar ni usar habilidades, invisible para el rival
            if (p.alive && dist(p, c) <= h.radio) {
              p.kiroOculto = (p.kiroOculto || 0) + dt;
              if (p.kiroOculto >= h.oculta) { if (!p.fx.invisible) { this.emit({ k: 'kiroSeOculta', x: p.x | 0, y: p.y | 0 }); if (!p.kiroEmbos && embos < h.embosMax) { embos++; p.kiroEmbos = true; } } p.fx.invisible = { t: 0.15, kiro: true }; }   // Seba (13-11): emboscada, +10 al siguiente básico
            } else if (p.kiroOculto) { p.kiroOculto = 0; if (p.fx.invisible && p.fx.invisible.kiro) { delete p.fx.invisible; this.emit({ k: 'humo', x: p.x | 0, y: p.y | 0, chico: true }); } }
          },
          fin: () => { if (p.fx.invisible && p.fx.invisible.kiro) delete p.fx.invisible; p.kiroOculto = 0; } });
        break;
      }
      case 'tormentaArena': {
        this.revelarKiro(p);
        this.aplicarEfecto(p, 'tormentaKiro', { t: h.dur, golpe: 0, n });
        this.emit({ k: 'tormentaArena', x: p.x | 0, y: p.y | 0 });
        break;
      }
      // ---------------------------------------------------------- Ora (Seba 12-11)
      case 'olaOra': {
        // 1.er arrastre: dónde nace (en Ora si casi no se arrastra); queda la marca 2 s esperando el 2.º arrastre
        let x = p.x, y = p.y;
        if (this._apunte) { const d = this.distApunte(h.alcance); if (d > 30) { x = p.x + Math.cos(this._apunte.a) * d; y = p.y + Math.sin(this._apunte.a) * d; } }
        const c = { x, y }; this.clampWall(c);
        this.aplicarEfecto(p, 'olaMarca', { t: h.espera, x: c.x, y: c.y, n });
        this.emit({ k: 'olaMarca', x: c.x | 0, y: c.y | 0 });
        if (!this._apunte) { const t = this.target(p, h.largo + 40); this.lanzarOla(p, t ? Math.atan2(t.y - p.y, t.x - p.x) : null); }   // bots / sin apuntar: sale al tiro
        break;
      }
      case 'burbujaOra': {
        let x, y;
        if (this._apunte) { const d = this.distApunte(h.alcance); x = p.x + Math.cos(this._apunte.a) * d; y = p.y + Math.sin(this._apunte.a) * d; }
        else { const t = this.target(p, h.alcance + 50); if (t) { const d = Math.min(h.alcance, Math.hypot(t.x - p.x, t.y - p.y) * 0.6), a = Math.atan2(t.y - p.y, t.x - p.x); x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d; } else { x = p.x; y = p.y; } }
        const c = { x, y }; this.clampWall(c);
        // Seba: se canaliza como el sello de Æthar (Ora se mueve) pero la ven todos; a los 2 s se forma la burbuja
        this.zones.push({ id: this.nextId++, kind: 'canalBurbuja', x: c.x, y: c.y, r: h.radio, t: h.canal, total: h.canal, owner: p.id,
          fin: () => {
            if (!p.alive) return;
            this.emit({ k: 'burbujaSale', x: c.x | 0, y: c.y | 0, r: h.radio });
            this.zones.push({ id: this.nextId++, kind: 'burbujaOra', x: c.x, y: c.y, r: h.radio, t: h.dur, total: h.dur, owner: p.id, reduce: n.reduce,
              fin: () => {   // revienta
                this.emit({ k: 'burbujaRevienta', x: c.x | 0, y: c.y | 0, r: h.radio });
                const eq = this.teamOf(p.id);
                for (const q of this.players.values()) if (q.alive && this.teamOf(q.id) === eq && dist(q, c) <= h.radio + CONFIG.RADIO_JUGADOR) this.heal(q, n.cura, p);
                for (const e of this.enemigos(p.id, false)) {
                  if (e.kind === 'muro' || !e.alive || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
                  if (dist(e, c) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
                  this.damage(e, n.dano, p, { tipo: 'mag', desde: c });
                  if (e.alive) this.aplicarEfecto(e, 'slow', { t: h.lentoDur, mult: 1 - n.lento, k: 'burbujaOra' });
                }
              } });
          } });
        break;
      }
      case 'geiserOra': {
        // Seba (12-11): canaliza 0,5 s (aturdido o silencio lo cortan); el radio va bajo Ora y la sigue
        this.aplicarEfecto(p, 'canalGeiser', { t: h.canal });
        const zc = { id: this.nextId++, kind: 'canalGeiser', x: p.x, y: p.y, r: h.radio, t: h.canal, total: h.canal, owner: p.id, sigue: p,
          fin: (zz) => { if (!zz.cancelado && p.alive) this.campoGeiser(p, h, n); } };
        this.zones.push(zc); p.fx.canalGeiser.zona = zc;
        break;
      }
      // ---------------------------------------------------------- Legios (Seba 11-11)
      case 'cargaLegios': {
        // Canaliza «pasivamente»: se mueve, ataca y no lo cortan aturdidos ni silencios (no está en CANALES)
        this.aplicarEfecto(p, 'cargaLegios', { t: h.dur + h.espera, el: 0, etapa: 0 });
        this.emit({ k: 'cargaLegios', x: p.x | 0, y: p.y | 0, id: p.id });
        break;
      }
      case 'escudoJuramento': {   // Seba (12-11, V6.5): a los 0,5 s (no se corta ni frena) −40% al daño de habilidades e invocaciones por 4 s; al final, escudo = lo recibido
        p.fx.juramentoPre = { t: h.demora };
        this.emit({ k: 'escudoLegios', x: p.x | 0, y: p.y | 0 });
        break;
      }
      case 'porElRey': {
        // Seba (12-11): el «canal» es solo un aviso visible para todos: no lo frena ni se corta
        p.fx.canalRey = { t: h.canal };
        const zc = { id: this.nextId++, kind: 'canalRey', x: p.x, y: p.y, r: h.radio, t: h.canal, total: h.canal, owner: p.id, sigue: p,
          fin: (z) => {
            if (!p.alive) return;
            this.aplicarEfecto(p, 'porElRey', { t: h.dur, n, escudados: new Set() });
            this.emit({ k: 'porElRey', x: p.x | 0, y: p.y | 0, r: h.radio });
          } };
        this.zones.push(zc);
        break;
      }
      // ---------------------------------------------------------- Zeal (Seba 11-11)
      case 'manoInfierno': {
        const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a;
        p.facing = a; p.disparo = null;
        const ox = p.x, oy = p.y, golpes = new Set(), ca = Math.cos(a), sa = Math.sin(a);
        // Seba (11-11): la mano brota junto a Zeal y avanza hasta el alcance (ida, sin daño); espera un buffer; y vuelve barriendo
        // hacia el punto de casteo (no sigue a Zeal): a cada enemigo que toca a la VUELTA lo golpea, lo arrastra hacia ese punto y lo frena
        const T = h.ida + h.buffer + h.vuelta;
        this.zones.push({ id: this.nextId++, kind: 'manoZeal', x: ox + ca * 50, y: oy + sa * 50, ox, oy, a, r: h.ancho / 2, t: T, total: T, owner: p.id,
          tick: (z) => {
            const el = z.total - z.t;
            let d, vuelta = false;
            if (el < h.ida) d = 50 + (h.alcance - 50) * (el / h.ida);
            else if (el < h.ida + h.buffer) d = h.alcance;
            else { vuelta = true; d = h.alcance - (h.alcance - 50) * Math.min(1, (el - h.ida - h.buffer) / h.vuelta); }
            z.x = ox + ca * d; z.y = oy + sa * d;
            if (!vuelta) return;
            for (const e of this.enemigos(p.id, false)) {
              if (golpes.has(e.id) || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
              const ex = e.x - ox, ey = e.y - oy, along = ex * ca + ey * sa, lat = Math.abs(-ex * sa + ey * ca), rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR;
              if (along < d - 12 - rr || along > h.alcance + rr || lat > h.ancho / 2 + rr) continue;
              golpes.add(e.id);
              this.damage(e, n.dano, p, { tipo: 'mag', desde: z });
              if (!e.alive) continue;
              const dd = Math.max(1, Math.hypot(e.x - ox, e.y - oy)), mov = Math.min(h.arrastre, Math.max(0, dd - 30));
              this.aplicarEfecto(e, 'arrastre', { t: 0.35, tx: e.x + (ox - e.x) / dd * mov, ty: e.y + (oy - e.y) / dd * mov });
              this.aplicarEfecto(e, 'slow', { t: h.lentoDur, mult: 1 - n.lento, k: 'manoZeal' });
              this.emit({ k: 'garraZeal', x: e.x | 0, y: e.y | 0 });
            }
          } });
        this.emit({ k: 'manoZeal', x: (ox + ca * 50) | 0, y: (oy + sa * 50) | 0, a: +a.toFixed(2) });
        break;
      }
      case 'pozoSangre': {
        let x, y;
        if (this._apunte) { const d = this.distApunte(h.alcance); x = p.x + Math.cos(this._apunte.a) * d; y = p.y + Math.sin(this._apunte.a) * d; }
        else { const t = this.target(p, h.alcance + h.radio * 0.5); if (t) { const d = Math.min(h.alcance, Math.hypot(t.x - p.x, t.y - p.y)), a = Math.atan2(t.y - p.y, t.x - p.x); x = p.x + Math.cos(a) * d; y = p.y + Math.sin(a) * d; } else { x = p.x + Math.cos(p.facing) * h.alcance * 0.6; y = p.y + Math.sin(p.facing) * h.alcance * 0.6; } }
        const c = { x, y }; this.clampWall(c);
        p.facing = Math.atan2(c.y - p.y, c.x - p.x); p.disparo = null;
        // Seba (11-11): como el sello de Æthar pero siempre visible: la marca se llena 1,5 s a la vista de todos y Zeal sigue moviéndose
        const zc = { id: this.nextId++, kind: 'canalPozoZeal', x: c.x, y: c.y, r: h.radio, t: h.canal, total: h.canal, owner: p.id,
          fin: (z) => {
            if (z.cancelado || !p.alive) return;
            this.emit({ k: 'pozoZeal', x: c.x | 0, y: c.y | 0, r: h.radio });
            const yaGota = new Set(), cadena = this.nextId++;   // Seba (11-11, V6.0): cada pozo le pone la gota de 50 una sola vez a cada enemigo (los contagios sí se repiten)
            this.zones.push({ id: this.nextId++, kind: 'pozoZeal', x: c.x, y: c.y, r: h.radio, t: h.dur, total: h.dur, owner: p.id,
              tick: (zp) => {
                for (const e of this.enemigos(p.id, false)) {
                  if (e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
                  if (dist(e, c) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
                  this.aplicarEfecto(e, 'slow', { t: 0.3, mult: 1 - n.lento, k: 'pozoZeal' });
                  if (!yaGota.has(e.id)) { yaGota.add(e.id); this.ponerGota(e, 0, { n, src: p.id, cadena }); }
                }
              } });
          } };
        this.zones.push(zc);
        break;
      }
      case 'festinSangre': {
        this.aplicarEfecto(p, 'canalFestin', { t: h.canal });
        const zc = { id: this.nextId++, kind: 'canalFestin', x: p.x, y: p.y, r: h.radio, t: h.canal, total: h.canal, owner: p.id, sigue: p,
          fin: (z) => {
            if (!p.alive) return;
            this.emit({ k: 'festinZeal', x: p.x | 0, y: p.y | 0, r: h.radio });
            for (const q of this.players.values()) {
              if (!q.alive || this.teamOf(q.id) !== this.teamOf(p.id) || (q !== p && dist(q, p) > h.radio + CONFIG.RADIO_JUGADOR)) continue;
              this.sumaEscudoZel(q, n.escudo, h.escudoDur, true);
              this.aplicarEfecto(q, 'festinZeal', { t: h.dur, n, prox: this.combatTime + h.cada, consumido: 0, src: p.id });
              this.emit({ k: 'txt', x: q.x | 0, y: q.y | 0, s: 'FESTÍN', id: q.id });
            }
          } };
        this.zones.push(zc); p.fx.canalFestin.zona = zc;
        break;
      }
      // ---------------------------------------------------------- Lire: Ascensión élfica (Seba 09-11)
      case 'ascensionElfica': {
        this.aplicarEfecto(p, 'ascension', { t: h.tope, quedan: h.rafagas, n });
        p.cargas = Math.max(p.cargas, h.rafagas);   // 4 cargas al instante
        this.emit({ k: 'ascension', x: p.x | 0, y: p.y | 0, id: p.id });
        break;
      }
      // ---------------------------------------------------------- Aldor (Seba 09-11)
      case 'giroMartillo': {
        let heroes = 0;
        for (const e of this.enemigos(p.id, false)) {
          if (e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          if (dist(e, p) > h.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          this.damage(e, n.dano, p, { tipo: 'mag', desde: p });
          heroes++;   // Seba (09-11): cuenta cualquier enemigo (héroes e invocaciones)
        }
        this.emit({ k: 'giroMartillo', x: p.x | 0, y: p.y | 0, r: h.radio, id: p.id });
        if (heroes >= 2) { this.aplicarEfecto(p, 'escudo', { t: h.escudoDur, v: n.escudo, max: n.escudo, de: p.id }); this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'ESCUDO', id: p.id }); }
        break;
      }
      case 'muroAldor': {
        const a = this._apunte ? this._apunte.a : this.aim(p, h.alcance).a;
        p.facing = a;   // Seba (09-11): Aldor puede moverse mientras la onda avanza
        const ox = p.x, oy = p.y, golpes = new Set();
        this.zones.push({ id: this.nextId++, kind: 'ondaAldor', x: ox, y: oy, ox, oy, a, r: h.ancho / 2, t: h.canal, total: h.canal, owner: p.id,
          tick: (z) => {   // la onda avanza por el suelo hasta el alcance durante la canalización
            const d = Math.min(h.alcance, h.velOnda * (z.total - z.t));   // la onda llega al alcance y espera el final de la canalización
            z.x = ox + Math.cos(a) * d; z.y = oy + Math.sin(a) * d;
            for (const e of this.enemigos(p.id, false)) {
              if (golpes.has(e.id) || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
              const ex = e.x - ox, ey = e.y - oy, along = ex * Math.cos(a) + ey * Math.sin(a), lat = Math.abs(-ex * Math.sin(a) + ey * Math.cos(a));
              if (along < 0 || along > d + 10 || lat > h.ancho / 2 + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
              golpes.add(e.id);
              this.damage(e, n.dano, p, { tipo: 'mag', desde: z });
              if (e.alive) this.aplicarEfecto(e, 'slow', { t: h.lentoDur, mult: 1 - n.lento, k: 'ondaAldor' });
            }
          },
          fin: (z) => { if (!z.cancelado && p.alive) this.muroDeAldor(p, ox + Math.cos(a) * h.alcance, oy + Math.sin(a) * h.alcance, a); } });
        this.emit({ k: 'pisoton', x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
        break;
      }
      case 'ecosMartillo': {
        const a = this._apunte ? this._apunte.a : this.aim(p, 380).a;
        p.facing = a; p.disparo = null;
        // Seba (09-11): canaliza (0,75 s desde V5.5, aura verde) y después da el martillazo; un aturdimiento, silencio o encanto lo corta
        const r1 = h.radio, r2 = r1 * h.crece, r3 = r2 * h.crece, d1 = r1 * 0.6, d2 = d1 + (r1 + r2) * 0.85, d3 = d2 + (r2 + r3) * 0.85;
        const ecos = [[d1, r1], [d2, r2], [d3, r3]];
        this.aplicarEfecto(p, 'canalEcosAldor', { t: h.canal });
        const zc = { id: this.nextId++, kind: 'canalEcosAldor', x: p.x, y: p.y, r: 0, t: h.canal, total: h.canal, owner: p.id, sigue: p,
          fin: (z) => {
            if (z.cancelado || !p.alive) return;
            ecos.forEach(([d, r], i) => this.ecoAldor(p, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, Math.round(r), 0.05 + i * h.entre, n, i));
            this.emit({ k: 'martillazo', x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
          } };
        this.zones.push(zc); p.fx.canalEcosAldor.zona = zc;
        // Seba (09-11, V5.5): mientras canaliza, Aldor y sus aliados ven dónde caerán los 3 ecos (el rival no)
        ecos.forEach(([d, r], i) => this.zones.push({ id: this.nextId++, kind: 'ecoAviso', x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, r: Math.round(r), t: h.canal, total: h.canal, owner: p.id,
          tick: (z) => { if (!p.alive || !p.fx.canalEcosAldor) { z.t = 0; return; } z.x = p.x + Math.cos(a) * d; z.y = p.y + Math.sin(a) * d; } }));
        break;
      }
      // ---------------------------------------------------------- Lei (Seba 05-11)
      case 'abanicosCruzados': {
        let a;
        if (this._apunte) a = this._apunte.a; else a = this.aim(p, h.alcance).a;
        p.facing = a;
        const comun = { golpes: {}, L: this.distApunte(h.alcance) };   // cada enemigo recibe como máximo 2 golpes por lanzamiento (120). Seba (09-11): la distancia se apunta
        for (const lado of [1, -1]) {
          this.projectiles.push({ id: this.nextId++, owner: p.id, colorIdx: p.colorIdx, x: p.x, y: p.y, vx: Math.cos(a), vy: Math.sin(a), left: 1, radio: h.radio, dmg: n.dano, tipo: 'mag', spr: 'abanicoLei',
            abanico: { ox: p.x, oy: p.y, a, lado, t: 0, ida: new Set(), vuelta: new Set(), comun } });
        }
        this.emit({ k: 'abanicos', x: p.x | 0, y: p.y | 0, a: +a.toFixed(2) });
        break;
      }
      case 'abanicosViento': {
        this.aplicarEfecto(p, 'abanicosViento', { t: h.dura, n, quedan: h.golpes });
        this.emit({ k: 'ring', x: p.x | 0, y: p.y | 0, r: 30, c: 'rayo' });
        break;
      }
      case 'ojoVendaval': {
        p.disparo = null;
        this.aplicarEfecto(p, 'vendaval', { t: h.dur, inicio: this.combatTime, n, lanzada: false });   // Seba (06-11): apretar solo la eleva
        this.emit({ k: 'vendaval', x: p.x | 0, y: p.y | 0, r: h.radio });
        break;
      }
      case 'punosFenix': {
        this.aplicarEfecto(p, 'punosFenix', { t: h.dura, n, n2: h.golpes });
        p.cargas = Math.max(p.cargas, 1); p.cd[0] = 0;
        this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: 30, c: 'fuego' });
        break;
      }
      case 'patadaFenix': {
        const { a } = this.aim(p, h.max);
        p.facing = a; p.disparo = null;
        const zona = { id: this.nextId++, kind: 'nada', x: p.x, y: p.y, r: 0, t: h.carga, total: h.carga, fin: (z) => { if (!z.cancelado && p.alive && p.fx.canalPatada) this.soltarPatada(p); } };
        this.zones.push(zona);
        this.aplicarEfecto(p, 'canalPatada', { t: h.carga + 0.1, a, n, zona });
        break;
      }
      case 'espirituFenix': {
        this.aplicarEfecto(p, 'espirituFenix', { t: n.dur, n });
        p.cd[slot + 1] = h.cd + n.dur;   // la recarga empieza al terminar
        this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: h.radio, c: 'fuego' });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'ESPIRITU DEL FENIX' });
        break;
      }
      // ---------------------------------------------------------- Driiar (Seba 30-10)
      case 'embate': {
        // Seba (30-10): leve canalización, vueltas en el aire avanzando un poco y golpe en un radio chico al frente (físico, sin teletransporte)
        let { a } = this.aim(p, h.alcance + h.radio + 60);
        // Seba (31-10): sin apuntado manual (celular) va hacia donde empujas el joystick
        if (!this._apunte && (p.moveX || p.moveY)) a = Math.atan2(p.moveY, p.moveX);
        p.facing = a; p.disparo = null;
        const paso = (p.embatePaso || 0) + 1;
        this.aplicarEfecto(p, 'embateGiro', { t: h.giro, a, paso, golpe: false, n });
        if (paso < 3) { p.embatePaso = paso; p.embateVence = this.combatTime + h.ventana + h.giro; p.cd[slot + 1] = h.giro + 0.15; }
        else { p.embatePaso = 0; p.embateVence = 0; }
        break;
      }
      case 'totemGaia': {
        const c = { x: p.x, y: p.y };   // Seba (30-10): justo bajo Driiar
        this.units.push({ id: this.nextId++, kind: 'totemGaia', owner: p.id, esUnidad: true, alive: true, sinCuerpo: true,
          x: c.x, y: c.y, hp: 1, maxHp: 0, cd: 0, t: 0, dur: n.dur, facing: 0, fx: {}, n });
        this.emit({ k: 'ring', x: c.x | 0, y: c.y | 0, r: h.radio, c: 'vida' });
        break;
      }
      case 'nephilim': {
        const bono = Math.round(p.hp * n.bono);
        this.quitarNephilim(p);
        p.nephVida = bono; p.st = { ...p.st, vidaMax: p.st.vidaMax + bono }; p.hp += bono;
        // la 1ra habilidad pasa a ser el Orbe: se guarda la recarga del Embate para devolverla al terminar
        p.embateCdG = { cd: p.cd[1], t: this.combatTime }; p.cd[1] = 0; p.embatePaso = 0; p.embateVence = 0;
        this.aplicarEfecto(p, 'nephilim', { t: n.dur, n });
        p.ondaCd = 0;
        this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: 70, c: 'verde' }); this.emit({ k: 'poof', x: p.x | 0, y: p.y | 0 }); this.emit({ k: 'ring', x: p.x | 0, y: p.y | 0, r: 50, c: 'vida' });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'NEPHILIM' });
        break;
      }
      // ---------------------------------------------------------- Tenebris (Seba 30-10)
      case 'almaErrante': {
        const { a } = this.aim(p, h.alcance + 40);
        p.facing = a;
        const v = h.vel * RITMO.proyectil;
        this.units.push({ id: this.nextId++, kind: 'almaErrante', owner: p.id, esUnidad: true, alive: true, sinCuerpo: true,
          x: p.x + Math.cos(a) * 22, y: p.y + Math.sin(a) * 22, vx: Math.cos(a) * v, vy: Math.sin(a) * v, recorrido: 0, vuelve: false,
          hp: 1, maxHp: 0, cd: 0, t: 0, dur: 0, facing: a, fx: {}, n });
        break;
      }
      case 'siega': {
        const { a } = this.aim(p, h.rango + 60);
        p.facing = a; p.disparo = null;
        const zona = { id: this.nextId++, kind: 'siegaAviso', x: p.x, y: p.y, r: h.rango, a, w: h.arco * Math.PI / 180, t: h.canal, total: h.canal, sigue: p,
          fin: (z) => {
            if (z.cancelado || !p.alive || !p.fx.canalSiega) return;
            delete p.fx.canalSiega;
            const a = z.a;   // Seba (30-10): la dirección final es la que quedó apuntada al terminar de canalizar
            p.facing = a;
            const mitad = h.arco * Math.PI / 360;
            this.emit({ k: 'siega', x: p.x | 0, y: p.y | 0, a: +a.toFixed(2), r: h.rango });
            for (const e of this.enemigos(p.id, false)) {
              if (e.esUnidad && !e.enemigo && !e.cajaAsedio && !['esqueleto', 'golem', 'dragon'].includes(e.kind)) continue;
              const d = dist(e, p);
              if (d > h.rango + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
              if (d > CONFIG.RADIO_JUGADOR && angDiff(Math.atan2(e.y - p.y, e.x - p.x), a) > mitad + 0.2) continue;
              if (e.esUnidad) { this.damage(e, e.kind === 'esqueleto' ? e.hp + 1 : e.hp * n.pct, p, { tipo: 'puro', desde: p, pct: !!e.cajaAsedio }); continue; }
              // rompe escudos y los silencia 1 s; después quita la mitad de la vida actual
              if (ESCUDOS.some(k => e.fx[k])) { for (const k of ESCUDOS) delete e.fx[k];   /* Seba (03-12): la Siega rompe todos los escudos (también la Coraza de Arkion), salvo que se diga lo contrario */ this.emit({ k: 'escudoRoto', x: e.x | 0, y: e.y | 0 }); }
              /* Seba (25-11, V10.7): ya no bloquea las habilidades de escudo */
              this.damage(e, e.hp * n.pct, p, { tipo: 'puro', desde: p, pct: true });
              this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'SEGADO' });
              this.heal(p, h.cura, p);   // Seba (30-10): +75 por héroe golpeado
            }
          } };
        this.zones.push(zona);
        this.aplicarEfecto(p, 'canalSiega', { t: h.canal + 0.1, zona });
        break;
      }
      case 'pozoMaldad': {
        let x, y;
        if (this._apunte) { const d = this.distApunte(h.alcance); x = p.x + Math.cos(this._apunte.a) * d; y = p.y + Math.sin(this._apunte.a) * d; }
        else { const t = this.target(p, h.alcance); x = t ? t.x : p.x + Math.cos(p.facing) * h.alcance * 0.6; y = t ? t.y : p.y + Math.sin(p.facing) * h.alcance * 0.6; }
        const c = { x, y }; this.clampWall(c);
        p.disparo = null;
        const zona = { id: this.nextId++, kind: 'pozoAviso', x: c.x, y: c.y, r: h.radio, t: h.canal, total: h.canal,
          fin: (z) => {
            if (z.cancelado || !p.alive || !p.fx.canalPozo) return;
            delete p.fx.canalPozo;
            const x0 = p.x, y0 = p.y;
            p.x = c.x; p.y = c.y; p.kbx = p.kby = 0;
            if (this.modo === 'equipos') this.chocarCamara(p);
            this.chocarRocas(p, CONFIG.RADIO_JUGADOR);
            this.emit({ k: 'blink', x1: x0 | 0, y1: y0 | 0, x2: p.x | 0, y2: p.y | 0 });
            this.aplicarEfecto(p, 'pozo', { t: n.dur, n });
            for (const e of this.jugadoresEnemigos(p.id)) if (dist(e, p) <= h.radio + CONFIG.RADIO_JUGADOR) this.aplicarEfecto(e, 'silence', { t: n.silencio });
            this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: h.radio, c: 'gaia' });
          } };
        this.zones.push(zona);
        this.aplicarEfecto(p, 'canalPozo', { t: h.canal + 0.1, zona });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'POZO DE LA MALDAD' });
        break;
      }
      case 'mantoLuz':
        this.aplicarEfecto(p, 'manto', { t: n.dur, reduce: n.reduce, vel: n.vel });
        this.emit({ k: 'ring', x: p.x | 0, y: p.y | 0, r: 30, c: 'gaia' });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'MANTO DE LUZ' });
        break;
      case 'secretoTemplario': {
        // Seba (30-10): rework estilo Katarina — las cuchillas salen girando en todas direcciones
        const a0 = p.facing;
        p.facing = a0; p.disparo = null;
        this.aplicarEfecto(p, 'rafagaShai', { t: h.dagas * h.cada + 0.2, restan: h.dagas, prox: 0, a0, n });
        this.emit({ k: 'anuncio', s: '¡SECRETO TEMPLARIO!', chico: true });
        break;
      }
      // ---------------------------------------------------------- Tek'Tal (Seba 29-10)
      case 'fisura': {
        const { a } = this.aim(p, h.largo + 40);
        p.facing = a;
        const x0 = p.x + Math.cos(a) * 26, y0 = p.y + Math.sin(a) * 26;
        const fin = { x: p.x + Math.cos(a) * h.largo, y: p.y + Math.sin(a) * h.largo }; this.clampWall(fin);
        const dx = fin.x - x0, dy = fin.y - y0, L2 = dx * dx + dy * dy || 1;
        const golpeados = [];
        for (const e of this.enemigos(p.id, false)) {
          const t = Math.max(0, Math.min(1, ((e.x - x0) * dx + (e.y - y0) * dy) / L2));
          if (Math.hypot(e.x - (x0 + dx * t), e.y - (y0 + dy * t)) <= h.ancho / 2 + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) golpeados.push(e);
        }
        const heroes = golpeados.filter(e => !e.esUnidad).length;
        const aturde = heroes >= 2 ? n.aturde2 : n.aturde1;   // Seba: 1 solo héroe = 2 s; 2 o más = 1 s
        for (const e of golpeados) {
          this.damage(e, n.dano, p, { tipo: 'mag', desde: { x: x0, y: y0 } });
          if (e.alive && !(e.esUnidad && UNIDADES[e.kind]?.invulnerable)) { this.aplicarEfecto(e, 'aturdido', { t: aturde }); if (!e.esUnidad) this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'ATURDIDO' }); }
        }
        // Muro de roca a lo largo de la grieta (4 s): bloquea a todos los cuerpos; los proyectiles lo atraviesan
        const largo = Math.hypot(dx, dy);
        this.units.push({ id: this.nextId++, kind: 'muroRoca', owner: p.id, esUnidad: true, alive: true, sinCuerpo: true,
          x: (x0 + fin.x) / 2, y: (y0 + fin.y) / 2, hp: 1, maxHp: 0, cd: 0, t: 0, dur: h.muro, facing: a, fx: {}, largo, tipo: Math.round(largo) });
        this.emit({ k: 'fisura', x1: x0 | 0, y1: y0 | 0, x2: fin.x | 0, y2: fin.y | 0 });
        // los cuerpos que quedaron encima del muro salen al lado más cercano
        for (const q of this.players.values()) if (q.alive) this.chocarRocas(q, CONFIG.RADIO_JUGADOR);
        break;
      }
      case 'grillete': {
        const { a } = this.aim(p, h.alcance + 30);
        p.facing = a; p.disparo = null;
        const zona = { id: this.nextId++, kind: 'grillete', x: p.x, y: p.y, r: h.alcance, a, w: 22, t: h.canal, total: h.canal,
          fin: (z) => {
            if (z.cancelado || !p.alive || !p.fx.canalGrillete) return;
            delete p.fx.canalGrillete;
            const re = z.manual ? null : this.aim(p, h.alcance + 30);   // automático: al soltar apunta de nuevo (el rival pudo moverse)
            const af = re && re.t ? re.a : a;
            p.facing = af;
            this.spawnProj(p, af, { vel: h.vel, alcance: h.alcance, radio: 10, dmg: 0, tipo: 'mag', spr: 'grillete', efecto: 'grillete', soloJugadores: true, extra: n });
            this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: 20, c: 'piedra' });
          } };
        zona.manual = !!this._apunte;
        this.zones.push(zona);
        this.aplicarEfecto(p, 'canalGrillete', { t: h.canal + 0.1, zona });
        break;
      }
      case 'erupcion': {
        const cx0 = p.x, cy0 = p.y;
        h.radios.forEach((R0, i) => {
          const t = 0.3 + i * h.cada, ultimo = i === h.radios.length - 1;
          this.zones.push({ id: this.nextId++, kind: 'erupcion', x: cx0, y: cy0, r: R0, w: h.banda, t, total: t, fin: () => {
            this.emit({ k: 'geiserMagma', x: cx0 | 0, y: cy0 | 0, r: R0, w: h.banda });   // V10.6: antes 'geiser' (chocaba con el de Ora y no se veía)
            for (const e of this.enemigos(p.id, false)) {
              const d = dist(e, { x: cx0, y: cy0 }), rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR;
              // (C) el primer géiser estalla también bajo Tek'Tal (círculo lleno); los otros dos, solo en su anillo
              const dentro = i === 0 ? d <= R0 + h.banda + rr : d >= R0 - h.banda - rr && d <= R0 + h.banda + rr;
              if (!dentro) continue;
              this.damage(e, n.dano, p, { tipo: 'mag', ulti: true, desde: { x: cx0, y: cy0 } });
              if (ultimo && e.alive) this.knock(e, cx0, cy0, h.empuje * 7);
            }
          } });
        });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'ERUPCION' });
        break;
      }
      // ---------------------------------------------------------- Trelgon
      case 'mazazos':
        this.aplicarEfecto(p, 'mazazos', { t: n.pulsos * n.cada + 0.05, prox: 0, restan: n.pulsos, n });
        break;
      case 'escudoMusgo': {
        this.aplicarEfecto(p, 'escudo', { t: n.dur, v: n.escudo, max: n.escudo, de: p.id });
        this.emit({ k: 'ring', x: p.x | 0, y: p.y | 0, r: h.radio, c: 'musgo' });
        for (const q of this.players.values()) {
          if (q === p || !q.alive || this.teamOf(q.id) !== this.teamOf(p.id) || dist(q, p) > h.radio) continue;
          if (!(q.fx.escudo && q.fx.escudo.v > n.aliado)) this.aplicarEfecto(q, 'escudo', { t: n.dur, v: n.aliado, max: n.aliado, de: p.id });
          this.emit({ k: 'bolt', x1: p.x | 0, y1: p.y | 0, x2: q.x | 0, y2: q.y | 0, c: 'bosque' });
        }
        break;
      }
      case 'sobrecrecimiento':
        this.quitarSobre(p);
        p.sobreVida = n.vida;
        p.st = { ...p.st, vidaMax: p.st.vidaMax + n.vida };
        p.hp += n.vida;
        this.aplicarEfecto(p, 'sobre', { t: n.dur, n, raiz: {} });
        this.emit({ k: 'ring', x: p.x | 0, y: p.y | 0, r: h.radio, c: 'musgo' });
        this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: 60, c: 'piedra', oc: 1 });   // solo sonido: el dibujo es de render-tanda2
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'SOBRECRECIMIENTO' });
        break;
      // ---------------------------------------------------------- Aracnida
      case 'atraparPresa': {
        const { a } = this.aim(p, h.alcance + 30);
        p.facing = a;
        this.spawnProj(p, a, { vel: h.vel, alcance: h.alcance, radio: 9, dmg: n.dano, tipo: 'mag', spr: 'telaGancho', efecto: 'gancho', extra: { ...n, x0: p.x, y0: p.y } });
        break;
      }
      case 'tejer': {
        this.limitar(p, 'tela', (h.cargasTela || 2) - 1);   // V11.7: hasta 2 telas a la vez
        this.units.push({ id: this.nextId++, kind: 'tela', owner: p.id, esUnidad: true, alive: true, sinCuerpo: true,
          x: p.x, y: p.y, hp: 1, maxHp: 0, cd: 0, t: 0, dur: n.dur, facing: 0, fx: {}, n, r: h.radio });
        this.emit({ k: 'ring', x: p.x | 0, y: p.y | 0, r: h.radio, c: 'seda' });
        break;
      }
      case 'mordida': {
        const q = this._presa; this._presa = null;
        if (!q) break;
        const a = Math.atan2(q.y - p.y, q.x - p.x);
        p.x = q.x - Math.cos(a) * (CONFIG.RADIO_JUGADOR * 2 + 2); p.y = q.y - Math.sin(a) * (CONFIG.RADIO_JUGADOR * 2 + 2); p.facing = a;
        this.clampWall(p);
        q.mordidaDe = { id: p.id, t: this.combatTime };   // Seba (28-10): si muere en 1,5 s, la ulti recarga a la mitad
        this.damage(q, n.dano, p, { tipo: 'mag', ulti: true });
        this.aplicarEfecto(q, 'veneno', { t: n.dur, dps: n.dps, src: p.id, k: 'mordida' });
        this.emit({ k: 'mordida', x: q.x | 0, y: q.y | 0 });
        this.emit({ k: 'txt', x: q.x | 0, y: q.y | 0, s: 'ENVENENADO' });
        break;
      }
      // ---------------------------------------------------------- Takichi
      case 'sablazo': {
        const { a } = this.aim(p, h.largo + 60);
        p.facing = a;
        const zona = { id: this.nextId++, kind: 'tajo', x: p.x, y: p.y, r: h.largo, a, w: h.ancho, t: h.canal, total: h.canal,
          fin: (z) => {
            if (z.cancelado || !p.alive || !p.fx.canalSablazo) return;
            delete p.fx.canalSablazo;
            const x0 = p.x, y0 = p.y;
            const fin = { x: x0 + Math.cos(a) * h.largo, y: y0 + Math.sin(a) * h.largo }; this.clampWall(fin); this.frenaSuelo(p, fin);
            const dx = fin.x - x0, dy = fin.y - y0, L2 = dx * dx + dy * dy || 1;
            let mato = false;
            for (const e of this.enemigos(p.id, false)) {
              const t = Math.max(0, Math.min(1, ((e.x - x0) * dx + (e.y - y0) * dy) / L2));
              if (Math.hypot(e.x - (x0 + dx * t), e.y - (y0 + dy * t)) <= h.ancho / 2 + CONFIG.RADIO_JUGADOR) {
                const vivo = e.alive;
                this.damage(e, n.dano, p, { tipo: 'mag', desde: { x: x0, y: y0 } });
                if (vivo && !e.alive && !e.esUnidad && !e.esMuneco && p.build.efecto === 'contadorTakichi') {   // Seba (09-12): efecto Contador de muertes (histórico)
                  p.build.efN = (p.build.efN || 0) + 1; this.metaDirty = true;
                  this.emit({ k: 'killTakichi', x: fin.x | 0, y: (fin.y | 0) - 26 * (z.efKills = (z.efKills || 0) + 1) + 26, id: p.id, ef: p.build.efecto, n: p.build.efN });   // Seba (09-12): sale donde Takichi termina el Sablazo (siempre en su pantalla); si mata a varios, se apilan hacia arriba
                }
                // Seba (28-10): si el tajo mata a un héroe, la recarga del Sablazo baja a la mitad
                if (vivo && !e.alive && !e.esUnidad && !mato) {
                  mato = true;
                  p.cd[slot + 1] = Math.max(0, p.cd[slot + 1] - h.cd * h.bajaKill);
                  this.emit({ k: 'ring', x: p.x | 0, y: p.y | 0, r: 34, c: 'magia' });
                  this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'RECARGA -50%', id: p.id });
                }
              }
            }
            p.x = fin.x; p.y = fin.y; p.kbx = p.kby = 0;
            if (this.modo === 'equipos') this.chocarCamara(p);
            this.emit({ k: 'tajo', x1: x0 | 0, y1: y0 | 0, x2: p.x | 0, y2: p.y | 0, id: p.id });   // id: Takichi desenvaina la katana en el sablazo (Seba 09-12)
          } };
        this.zones.push(zona);
        this.aplicarEfecto(p, 'canalSablazo', { t: h.canal + 0.1, zona });
        break;
      }
      case 'humo':
        this.aplicarEfecto(p, 'invisible', { t: n.dur });
        this.emit({ k: 'humo', x: p.x | 0, y: p.y | 0 });
        break;
      case 'danza': {
        const L = h.lado / 2, cada = p.st.recarga / this.ritmoRecarga(p);   // mismo ritmo que Takichi al ultear
        this.zones.push({ id: this.nextId++, kind: 'cuadro', x: p.x, y: p.y, r: L, t: n.dur, total: n.dur });
        const SB = HABILIDADES.sablazo, nSab = numerosHab('sablazo', 1), cx0 = p.x, cy0 = p.y;
        [[-L, -L], [L, -L], [-L, L], [L, L], [0, 0]].forEach(([ox, oy], i) => {
          const u = { id: this.nextId++, kind: 'clon', owner: p.id, esUnidad: true, alive: true, sinCuerpo: true, deUlti: true,
            x: cx0 + ox, y: cy0 + oy, hp: 1, maxHp: 0, cd: i < 4 ? 0.7 : 0.2, t: 0, dur: n.dur, facing: p.facing, fx: {},
            cx: cx0, cy: cy0, L, cada, dano: p.st.dano * n.mult, centro: i === 4, lento: n.lento };
          this.units.push(u);
          if (i === 4) return;
          // Seba (28-10): los clones de las esquinas canalizan 0,5 s y cruzan en diagonal con un Sablazo hasta la esquina opuesta
          const x0 = u.x, y0 = u.y, x1 = cx0 - ox, y1 = cy0 - oy, a = Math.atan2(y1 - y0, x1 - x0), largo = Math.hypot(x1 - x0, y1 - y0);
          u.facing = a;
          this.zones.push({ id: this.nextId++, kind: 'tajo', x: x0, y: y0, r: largo, a, w: SB.ancho, t: 0.5, total: 0.5, fin: () => {
            if (!u.alive) return;
            const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
            for (const e of this.enemigos(p.id, false)) {
              const t = Math.max(0, Math.min(1, ((e.x - x0) * dx + (e.y - y0) * dy) / L2));
              if (Math.hypot(e.x - (x0 + dx * t), e.y - (y0 + dy * t)) <= SB.ancho / 2 + CONFIG.RADIO_JUGADOR) this.damage(e, nSab.dano, u, { tipo: 'mag', ulti: true, desde: { x: x0, y: y0 } });
            }
            u.x = x1; u.y = y1;
            this.emit({ k: 'tajo', x1: x0 | 0, y1: y0 | 0, x2: x1 | 0, y2: y1 | 0 });
          } });
        });
        this.emit({ k: 'humo', x: p.x | 0, y: p.y | 0 });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'DANZA SILENCIOSA' });
        break;
      }
      case 'lanzaPiedra': {
        const { a } = this.aim(p, h.alcance + 40);
        p.facing = a;
        this.spawnProj(p, a, { vel: h.vel, alcance: h.alcance, radio: 9, dmg: n.dano, tipo: 'mag', spr: 'rocaGrande', efecto: 'aturde', extra: { t: n.aturde } });
        this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: 20, c: 'piedra' });
        break;
      }
      case 'terremoto':
        this.aplicarEfecto(p, 'terremoto', { t: n.dur, acc: 0, alt: false, n });
        this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: 40, c: 'piedra' });
        break;
      case 'mayhem':
        this.aplicarEfecto(p, 'mayhem', { t: n.dur, golpes: {}, n });
        this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'MAYHEM' });
        break;
      // ---------------------------------------------------------- Lire
      case 'torreta':
        this.invocar(p, 'torreta', p.x, p.y + 4, { dur: n.dur, dano: n.dano, maxHp: 0, hp: 1 });
        this.limitar(p, 'torreta', h.max);   // Seba (28-10): máximo 2 (no deja poner una tercera: ver arriba)
        break;
      case 'fuga':
        this.aplicarEfecto(p, 'fuga', { t: n.dur, pct: n.pct });
        this.emit({ k: 'poof', x: p.x | 0, y: p.y | 0 });
        break;
      case 'tiroBosque': {
        const { a } = this.aim(p, 600);
        p.facing = a;
        this.spawnProj(p, a, { vel: 760, alcance: 440, radio: 7, dmg: n.dano, tipo: 'mag', spr: 'flechaBosque', efecto: 'tiroBosque', soloJugadores: true, extra: n });
        break;
      }
      // ---------------------------------------------------------- Nigromante
      case 'esqueletos': {
        const vivos = this.units.filter(u => u.alive && u.owner === p.id && u.kind === 'esqueleto').length;
        const cant = Math.min(n.cant, n.max - vivos);
        const grupo = { turno: 0, prox: 0, ids: [] };   // Seba (09-11): el trío ataca por turnos, uno tras otro (0,13 s entre cada uno)
        for (let i = 0; i < cant; i++) {
          const a = p.facing + (i - (cant - 1) / 2) * 0.9;
          const u = this.invocar(p, 'esqueleto', p.x + Math.cos(a) * 40, p.y + Math.sin(a) * 40, { dano: n.dano, dur: n.dur, vida: n.vida, grupo, orden: i });
          if (u) grupo.ids.push(u.id);
        }
        this.limitar(p, 'esqueleto', n.max);
        break;
      }
      case 'maldicion': {
        // Seba (31-10): nube morada y negra que tarda 1,5 s en llegar a todo su alcance; maldice al enemigo que toca (una vez)
        const tocados = new Set();   // Seba (31-10): la nube avanza con Karilthal
        this.zones.push({ id: this.nextId++, kind: 'nubeMald', x: p.x, y: p.y, sigue: p, r: h.radio, t: h.expande, total: h.expande, tick: (z) => {
          const rr = h.radio * (1 - Math.max(0, z.t) / z.total);
          for (const e of this.enemigos(p.id, false)) {
            if (tocados.has(e.id) || Math.hypot(e.x - z.x, e.y - z.y) > rr + CONFIG.RADIO_JUGADOR) continue;
            tocados.add(e.id);
            this.aplicarEfecto(e, 'dot', { t: n.dur, dps: n.dps, src: p.id, k: 'maldicion', maldicion: true });
            if (!e.esUnidad) {
              this.aplicarEfecto(e, 'silence', { t: n.silencio });
              this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'SILENCIO' });
            }
          }
        } });
        break;
      }
      case 'golem':
        this.limitar(p, 'golem', 0);
        this.invocar(p, 'golem', p.x + Math.cos(p.facing) * 44, p.y + Math.sin(p.facing) * 44, { vida: n.vida, dano: n.dano, deUlti: true, dur: n.dur });
        break;
      // ---------------------------------------------------------- Monh
      case 'circulo': {
        const x = p.x, y = p.y;   // Seba (28-10): se planta bajo Monh y queda fijo ahí
        this.limitar(p, 'circuloVida', 0);
        const u = { id: this.nextId++, kind: 'circuloVida', owner: p.id, esUnidad: true, alive: true, sinCuerpo: true,
          x, y, hp: 1, maxHp: 0, cd: 0, t: 0, dur: n.dur, facing: 0, fx: {}, n, r: h.radio };
        this.clampWall(u);
        this.units.push(u);
        this.emit({ k: 'ring', x: x | 0, y: y | 0, r: h.radio, c: 'vida' });
        break;
      }
      case 'orbeVida': {
        const { a } = this.aim(p, 500);
        p.facing = a;
        this.units.push({ id: this.nextId++, kind: 'orbeVida', owner: p.id, esUnidad: true, alive: true, sinCuerpo: true,
          x: p.x + Math.cos(a) * 24, y: p.y + Math.sin(a) * 24, vx: Math.cos(a) * h.vel, vy: Math.sin(a) * h.vel,
          hp: 1, maxHp: 0, cd: 0, t: 0, dur: h.dur, facing: a, fx: {}, n });
        break;
      }
      case 'bendicion': {
        // Seba (05-11): rework — canaliza 0,5 s y cura en un radio; lo que sobrepase la vida máxima da un escudo de luz
        p.disparo = null;
        const zona = { id: this.nextId++, kind: 'nada', x: p.x, y: p.y, r: 0, t: h.canal, total: h.canal, sigue: p,
          fin: (z) => {
            if (z.cancelado || !p.alive || !p.fx.canalBendicion) return;
            delete p.fx.canalBendicion;
            for (const q of this.players.values()) {
              if (!q.alive || this.teamOf(q.id) !== this.teamOf(p.id) || dist(q, p) > h.radio + CONFIG.RADIO_JUGADOR) continue;
              const falta = q.st.vidaMax - q.hp;
              this.curarAliado(p, q, n.vida, true);
              if (n.vida > falta) { const e0 = q.fx.escudo; if (e0) { e0.v += n.escudo; e0.max = (e0.max || 0) + n.escudo; e0.t = Math.max(e0.t, n.escudoDur); } else this.aplicarEfecto(q, 'escudo', { t: n.escudoDur, v: n.escudo, max: n.escudo, de: p.id }); this.emit({ k: 'txt', x: q.x | 0, y: q.y | 0, s: 'ESCUDO DE LUZ' }); }
              this.emit({ k: 'heal', x: q.x | 0, y: q.y | 0 });
            }
            this.emit({ k: 'banoLuz', x: p.x | 0, y: p.y | 0, r: h.radio });
            this.emit({ k: 'ring', x: p.x | 0, y: p.y | 0, r: h.radio, c: 'oro' });
          } };
        this.zones.push(zona);
        this.aplicarEfecto(p, 'canalBendicion', { t: h.canal + 0.1, zona });
        break;
      }
      // ---------------------------------------------------------- Maidas
      case 'pulso': {
        let a, largo;
        if (this._apunte) { a = this._apunte.a; largo = this.distApunte(h.alcance) + CONFIG.RADIO_JUGADOR + 4; }
        else {
          const t = this.target(p, h.alcance);
          if (t) { a = Math.atan2(t.y - p.y, t.x - p.x); largo = Math.min(h.alcance, dist(t, p)); }
          else { a = p.facing; largo = h.alcance; }
        }
        p.facing = a;
        this.spawnProj(p, a, { vel: 480, alcance: Math.max(30, largo - CONFIG.RADIO_JUGADOR - 4), radio: 8, dmg: n.dano, extra: n.dps, tipo: 'mag', spr: 'bolaFuego', efecto: 'pulso', atraviesa: true });
        break;
      }
      case 'muro': {
        const t = this._apunte ? null : this.target(p, 500);
        const a = this._apunte ? this._apunte.a : t ? Math.atan2(t.y - p.y, t.x - p.x) : p.facing;
        p.facing = a;
        const x = p.x + Math.cos(a) * 70, y = p.y + Math.sin(a) * 70;
        this.limitar(p, 'muro', 0);
        this.invocar(p, 'muro', x, y, { vida: n.vida, dur: n.dur, facing: a + Math.PI / 2 });
        break;
      }
      // ---------------------------------------------------------- Biteroi
      case 'jetpack': {
        let a;
        if (this._apunte) a = this._apunte.a;
        else {   // sin apuntar: se aleja del enemigo más cercano
          const q = this.nearestEnemy(p, 400);
          a = q ? Math.atan2(p.y - q.y, p.x - q.x) : p.facing;
        }
        p.facing = a;
        p.disparo = null;
        // Seba (28-10): 0,5 s de canalización quieto y sin inmunidad; un aturdimiento o un silencio la corta (gasta la recarga)
        const zona = { id: this.nextId++, kind: 'nada', x: p.x, y: p.y, r: 0, t: h.canal, total: h.canal,
          fin: (z) => {
            if (z.cancelado || !p.alive || !p.fx.canalJet) return;
            delete p.fx.canalJet;
            const fin = { x: p.x + Math.cos(a) * n.largo, y: p.y + Math.sin(a) * n.largo };
            this.clampWall(fin);
            this.aplicarEfecto(p, 'jetpack', { t: n.dur, n, x0: p.x, y0: p.y, x1: fin.x, y1: fin.y, soltadas: 0, cast: { golpes: {} } });
            this.emit({ k: 'humo', x: p.x | 0, y: p.y | 0, chico: true });
            this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'JETPACK' });
          } };
        this.zones.push(zona);
        this.aplicarEfecto(p, 'canalJet', { t: h.canal + 0.1, zona });
        break;
      }
      case 'bombaPegajosa': {
        // Seba (27-10): tiro en parábola, como el ataque básico
        let a, largo;
        if (this._apunte) { a = this._apunte.a; largo = this.distApunte(h.alcance); }
        else {
          const t = this.target(p, h.alcance);
          if (t) {
            const v = t.esUnidad ? 0 : this.velocidadDe(t);
            const fx = t.x + (t.input ? t.input.mx * v : 0) * h.vuelo, fy = t.y + (t.input ? t.input.my * v : 0) * h.vuelo;
            a = Math.atan2(fy - p.y, fx - p.x); largo = Math.min(h.alcance, Math.hypot(fx - p.x, fy - p.y));
          } else { a = p.facing; largo = h.alcance * 0.6; }
        }
        p.facing = a;
        const fin = { x: p.x + Math.cos(a) * largo, y: p.y + Math.sin(a) * largo };
        this.clampWall(fin);
        this.zones.push({ id: this.nextId++, kind: 'bomba', x: fin.x, y: fin.y, ox: p.x, oy: p.y - 10, r: h.area, t: h.vuelo, total: h.vuelo,
          fin: () => {
            // Se pega al enemigo más cercano que esté donde cae
            let hit = null, bd = h.area + CONFIG.RADIO_JUGADOR;
            for (const e of this.jugadoresEnemigos(p.id)) { const d = dist(e, fin); if (d < bd) { bd = d; hit = e; } }
            if (!hit) { this.emit({ k: 'poof', x: fin.x | 0, y: fin.y | 0 }); return; }
            const red = this.cruzaBurbuja(p.id, p.x, p.y, fin.x, fin.y);   // Ora: también se moja
            this.aplicarEfecto(hit, 'bombaPegada', { t: n.dur, dano: n.dano * (1 - red), src: p.id });
            this.aplicarEfecto(hit, 'slow', { t: n.dur, mult: 0.5, k: 'pegajosa' });
            if (!hit.esUnidad) this.emit({ k: 'txt', x: hit.x | 0, y: hit.y | 0, s: '¡BOMBA PEGADA!' });
          } });
        break;
      }
      case 'mina': {
        this.limitar(p, 'mina', h.max - 1);
        this.units.push({ id: this.nextId++, kind: 'mina', owner: p.id, esUnidad: true, alive: true, sinCuerpo: true,
          x: p.x, y: p.y + 6, hp: 1, maxHp: 0, cd: 0, t: 0, dur: 0, facing: 0, fx: {}, n, armada: false });
        break;
      }
      case 'granBombazo': {
        let x, y;
        if (this._apunte) { const d = this.distApunte(h.alcance); x = p.x + Math.cos(this._apunte.a) * d; y = p.y + Math.sin(this._apunte.a) * d; }
        else { const t = this.target(p, h.alcance); x = t ? t.x : p.x + Math.cos(p.facing) * h.alcance * 0.6; y = t ? t.y : p.y + Math.sin(p.facing) * h.alcance * 0.6; }
        const c = { x, y }; this.clampWall(c);
        // Aviso visible para todos y, a los 2 s, el bombazo (también daña a aliados y al propio Biteroi)
        // Seba (24-11, V10.4): ya no daña a los aliados; al propio Biteroi sí. «!» grande el último segundo (render)
        this.zones.push({ id: this.nextId++, kind: 'circuloBomba', x: c.x, y: c.y, r: h.radio, t: h.aviso, total: h.aviso,
          fin: () => this.explotar(p, c.x, c.y, h.radio, n.dano, 'mag', { propio: true, ulti: true, empuje: 200 }) });
        this.emit({ k: 'anuncio', s: '¡BOMBAZO!' });
        break;
      }
      case 'dragon':
        this.limitar(p, 'dragon', 0);
        this.invocar(p, 'dragon', p.x - Math.cos(p.facing) * 40, p.y - 30, { vida: n.vida, dano: n.dano, dur: UNIDADES.dragon.duracion, deUlti: true });
        break;
    }
  }

  clampWall(e) {
    if (e.capaRonin) { const z = this.zonaArenaRonin(e.capaRonin); if (z) { const dx = e.x - z.x, dy = e.y - z.y, d = Math.hypot(dx, dy), w = z.r - CONFIG.RADIO_JUGADOR; if (d > w) { e.x = z.x + dx / d * w; e.y = z.y + dy / d * w; } return; } }   // Ronin: encerrado en su arena
    const d = Math.hypot(e.x, e.y), wall = CONFIG.RADIO_ARENA - CONFIG.RADIO_JUGADOR;
    if (d > wall) { e.x *= wall / d; e.y *= wall / d; }
  }

  // Empuja fuera de los muros de hielo a todo lo que no sea del dueño
  chocarMuros(e, ownerId) {
    for (const m of this.units) {
      if (!m.alive || m.kind !== 'muro' || m.owner === ownerId) continue;
      const pt = puntoDe(m, e);
      const r = (e.esUnidad ? 12 : CONFIG.RADIO_JUGADOR) + UNIDADES.muro.grosor / 2;
      const dx = e.x - pt.x, dy = e.y - pt.y, d = Math.hypot(dx, dy);
      if (d < r) {
        const nx = d > 0.01 ? dx / d : -Math.sin(m.facing), ny = d > 0.01 ? dy / d : Math.cos(m.facing);
        e.x = pt.x + nx * r; e.y = pt.y + ny * r;
      }
    }
  }

  bajoArbol(e, radio = CONFIG.RADIO_ESCONDITE) {
    return CONFIG.ARBOLES.some(([x, y]) => Math.hypot(e.x - x, e.y - y) < radio) || (!!this.bajoArbolBuki && !e.esUnidad && this.bajoArbolBuki(e));   // Buki: su árbol esconde a sus aliados
  }

  // ================================================================ efectos con tiempo
  tickEfectos(e, dt) {
    const fx = e.fx;
    for (const k of Object.keys(fx)) {
      const f = fx[k];
      if (!f) continue;   // se borró en esta misma vuelta (ej. murió y perdió el Sobrecrecimiento)
      if (k === 'slow') continue;   // es la suma de fx.lentos (se recalcula abajo)
      if (k === 'lentos') { for (const [q, l] of Object.entries(f)) { l.t -= dt; if (l.t <= 0) delete f[q]; } this.recalcLento(e); continue; }
      if (DOTS.has(k)) continue;   // es la suma de fx.dotsInst (se recalcula abajo)
      if (k === 'dotsInst') {
        for (const [q, d] of Object.entries(f)) {
          d.t -= dt; d.acc = (d.acc || 0) + dt;
          if (d.acc >= 0.999) { d.acc -= 1; if (e.alive) this.damage(e, d.dps, this.players.get(d.src), { tipo: 'mag', silencioso: true, tick: true, dotPropio: true, ulti: d.key === 'veneno' || d.key === 'fuegoAzul', fuegoAzul: d.key === 'fuegoAzul' }); }   // un golpe por segundo
          if (e.fx !== fx || !fx.dotsInst) break;   // murió y se limpiaron sus efectos
          if (d.t <= 1e-6) delete f[q];
        }
        if (e.fx === fx) this.recalcDots(e);
        continue;
      }
      f.t -= dt;
      // Aldor (Seba 12-11, V6.5): empuje — vuela en línea recta; si choca contra el borde o un muro, 40 de daño y 1 s aturdido
      if (k === 'empujeAldor' && e.alive) this.pasoEmpuje(e, f, dt);
      // Atrapar presa: arrastre hasta los pies de Aracnida
      if (k === 'arrastre' && e.alive) {
        const q = Math.min(1, dt / Math.max(dt, f.t + dt));
        e.x += (f.tx - e.x) * q; e.y += (f.ty - e.y) * q;
        this.clampWall(e);
      }
      if (k === 'carga' && f.t <= 0 && f.n > 1) { f.n--; f.t = 1; continue; }   // Rasho (Seba 29-10): pierde la carga de a una, 1 por segundo
      if (f.t <= 0) {
        delete fx[k];
        if (k === 'sobre') { this.quitarSobre(e); this.emit({ k: 'poof', x: e.x | 0, y: e.y | 0, c: 'vida' }); }
        if (k === 'llama' && e.alive && !e.esUnidad) {   // Kazaro: al apagarse, recupera el 50% del daño hecho
          const cura = f.dano * f.n.cura;
          if (cura >= 1) { this.heal(e, cura, e); this.emit({ k: 'heal', x: e.x | 0, y: e.y | 0 }); this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: `+${Math.round(cura)} ESTEPA`, id: e.id }); }
        }
        if (k === 'gotaZeal') this.estallaGota(e, f);
        if (k === 'juramentoPre' && e.alive) { e.fx.juramento = { t: HABILIDADES.escudoJuramento.dur, rec: 0 }; this.emit({ k: 'juramentoLegios', x: e.x | 0, y: e.y | 0, r: 40 }); }
        if (k === 'juramento' && e.alive && f.rec >= 1) {   // escudo igual a lo recibido (ya reducido)
          const H = HABILIDADES.escudoJuramento, v = Math.round(f.rec), es = e.fx.escudo;
          if (es && es.v > 0) { es.v += v; es.max = Math.max(es.max || 0, es.v); es.t = Math.max(es.t, H.escudoDur); es.juramento = true; }
          else this.aplicarEfecto(e, 'escudo', { t: H.escudoDur, v, max: v, de: e.id, juramento: true });
          this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'ESCUDO ' + v, id: e.id });
        }
        if (k === 'energiaKaio' && e.alive) this.choqueKaio(e);   // Kaio: descarga al terminar
        if (k === 'golpesKaio' && e.alive) this.detonaKaio(e, f);   // Kaio: a los 5 s estalla con lo acumulado
        if (k === 'canalKO' && e.alive) this.ganchoKaio(e, f);   // Kaio: el gancho K.O.
        if (k === 'montaBipper' && e.alive && e.bp && e.bp.mago) this.recuperaRobot(e);   // Bipper: termina el montaje
        if (k === 'bombaPegada' && e.alive) {
          this.emit({ k: 'boom', x: e.x | 0, y: e.y | 0, r: 40 });
          this.damage(e, f.dano, this.players.get(f.src), { tipo: 'mag' });
        }
      }
    }
  }

  // ================================================================ unidades
  updateUnits(dt) {
    // Ann: gotas de la Tormenta que caen con retraso
    if (this.gotasAnn && this.gotasAnn.length) {
      const H = HABILIDADES.tormentaAnn, quedan = [];
      for (const gt of this.gotasAnn) {
        if (gt.cae > this.combatTime) { quedan.push(gt); continue; }
        const p = this.players.get(gt.owner); if (!p) continue;
        for (const e of this.enemigos(p.id, false)) {
          if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          if (Math.hypot(e.x - gt.x, e.y - gt.y) > H.gotaRadio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR) * 0.5) continue;
          this.damage(e, H.gotaDano, p, { tipo: 'mag', ulti: true });
          if (e.alive && !e.esUnidad) {
            const L = e.lluviaAnn && this.combatTime - e.lluviaAnn.t < H.lentoDur ? e.lluviaAnn.n + 1 : 1; e.lluviaAnn = { n: L, t: this.combatTime };
            this.aplicarEfecto(e, 'slow', { t: H.lentoDur, mult: 1 - Math.min(H.lentoTope, L * H.lento), k: 'tormentaAnn' });
          }
        }
      }
      this.gotasAnn = quedan;
    }
    // Zinro: trampas del Cazador maestro
    for (const p of this.players.values()) if (p.trampasZ && this.combatTime >= p.trampasZ.hasta) { const sl = p.trampasZ.slot; p.trampasZ = null; p.cd[sl + 1] = Math.min(p.cd[sl + 1], HABILIDADES.trampasZinro.cd); }
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'trampaZinro') continue;
      const H = HABILIDADES.trampasZinro;
      u.t += dt; if (!u.armada && u.t >= H.armado) u.armada = true;
      if (!u.armada) continue;
      const own = this.players.get(u.owner);
      for (const e of this.jugadoresEnemigos(u.owner)) {
        if (!e.alive || dist(e, u) > H.radio) continue;
        if (e.fx.bolaArgus) continue;   // Seba (01-12): la Bola rúnica le gana a la trampa (pasa por encima sin activarla)
        u.alive = false;
        this.damage(e, H.dano, own || null, { tipo: 'fis', ulti: true, desde: u });
        if (e.alive && !e.fx.trampaZ) {
          this.aplicarEfecto(e, 'slow', { t: H.lentoDur, mult: 1 - H.lento, k: 'trampaZinro' }); this.aplicarEfecto(e, 'trampaZ', { t: H.lentoDur, owner: u.owner });
          let corto = false;   // a tierra: corta el movimiento que estaba haciendo (queda donde pisó la trampa)
          for (const k of MOV_EN_CURSO) if (e.fx[k]) { delete e.fx[k]; corto = true; }
          if (corto) { e.kbx = e.kby = 0; this.chocarRocas(e, CONFIG.RADIO_JUGADOR); }
          delete e.almaTp;
        }
        this.emit({ k: 'trampaSalta', x: u.x | 0, y: u.y | 0 });
        this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: '¡TRAMPA!' });
        break;
      }
    }
    for (const e of this.players.values()) {   // Zinro: +10% de velocidad a sus aliados cerca de un atrapado
      if (!e.alive || !e.fx.trampaZ) continue;
      const H = HABILIDADES.trampasZinro, ow = e.fx.trampaZ.owner;
      for (const q of this.players.values()) if (q.alive && this.teamOf(q.id) === this.teamOf(ow) && dist(q, e) <= H.cerca) this.aplicarEfecto(q, 'cazaZinro', { t: 0.25 });
    }
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'mina') continue;
      u.t += dt;
      if (!u.armada && u.t >= HABILIDADES.mina.armado) u.armada = true;
      if (!u.armada) continue;
      const own = this.players.get(u.owner);
      for (const e of this.jugadoresEnemigos(u.owner)) {
        if (dist(e, u) > CONFIG.RADIO_JUGADOR + 8) continue;
        u.alive = false;
        this.emit({ k: 'boom', x: u.x | 0, y: u.y | 0, r: 50 });
        if (own) this.damage(e, u.n.dano, own, { tipo: 'mag', desde: u });
        else this.damage(e, u.n.dano, null, { tipo: 'mag' });
        if (!e.esUnidad) this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: '¡MINA!' });
        break;
      }
    }
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'circuloVida') continue;
      u.t += dt; u.cd -= dt;
      const own = this.players.get(u.owner);
      if (u.cd <= 0 && own) {
        u.cd = 1;
        for (const q of this.players.values()) {
          if (!q.alive || this.teamOf(q.id) !== this.teamOf(own.id) || dist(q, u) > u.r + CONFIG.RADIO_JUGADOR) continue;
          this.curarAliado(own, q, q.st.vidaMax * u.n.pct);
          this.emit({ k: 'heal', x: q.x | 0, y: q.y | 0 });
        }
      }
      if (u.t >= u.dur) { u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0, c: 'vida' }); }
    }
    // Driiar: Tótem de Gaia (cura aliados y daña enemigos en un radio pequeño)
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'totemGaia') continue;
      u.t += dt;
      const own = this.players.get(u.owner), H = HABILIDADES.totemGaia;
      if (!own) { u.alive = false; continue; }
      const tk = u.tk || (u.tk = {});   // Seba (31-10): un golpe/curación por cada segundo dentro
      for (const q of this.players.values()) if (q.alive && this.teamOf(q.id) === this.teamOf(own.id) && dist(q, u) <= H.radio + CONFIG.RADIO_JUGADOR && this.porSegundo(tk, 'c' + q.id, dt)) this.heal(q, u.n.cura, own);
      for (const e of this.enemigos(own.id, false)) {
        if (e.esUnidad && UNIDADES[e.kind]?.invulnerable) continue;
        if (dist(e, u) <= H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR) && this.porSegundo(tk, 'd' + e.id, dt)) this.damage(e, u.n.dps, own, { tipo: 'mag', silencioso: true, tick: true });
      }
      if (u.t >= u.dur - 1e-6) { u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0 }); continue; }
    }
    // Tenebris: Alma errante (lenta; va y vuelve por el mismo camino; maldice al primer héroe que toca)
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'almaErrante') continue;
      const own = this.players.get(u.owner), H = HABILIDADES.almaErrante;
      if (!own) { u.alive = false; continue; }
      // Seba (30-10): acelera con lo recorrido hasta el doble (vel → velMax en «acelera» de distancia)
      u.total = u.total || 0;
      const vel = (H.vel + (H.velMax - H.vel) * Math.min(1, u.total / H.acelera)) * RITMO.proyectil, va = Math.atan2(u.vy, u.vx);
      u.vx = Math.cos(va) * vel; u.vy = Math.sin(va) * vel;
      const sx = u.vx * dt, sy = u.vy * dt;
      // Seba (09-11): el muro de Aldor la frena como el borde del mapa: la primera vez se da vuelta; la segunda, desaparece
      const choqueM = (this.units.some(m => m.alive && m.bloqueaProy) || ROCAS_MAPA.length > 0) && this.cruzaRoca(u.x, u.y, u.x + sx, u.y + sy);
      if (choqueM) {
        if (!u.vuelve) { u.vuelve = true; u.vx = -u.vx; u.vy = -u.vy; u.recorrido = 0; u.facing += Math.PI; this.emit({ k: 'boom', x: choqueM.x | 0, y: choqueM.y | 0, r: 12, c: 'magia' }); }
        else { u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0, c: 'magia' }); }
        continue;
      }
      { const x0 = u.x, y0 = u.y; u.x += sx; u.y += sy; u.recorrido += Math.hypot(sx, sy); u.total += Math.hypot(sx, sy); u.t += dt; if (this.frenaUnidadNymora(u, x0, y0)) continue; }
      let presa = null;
      for (const q of this.jugadoresEnemigos(own.id)) { if (q.esUnidad && !q.enemigo) continue; if (dist(q, u) <= H.radio + CONFIG.RADIO_JUGADOR) { presa = q; break; } }
      if (presa) {
        u.alive = false;
        this.aplicarEfecto(presa, 'dot', { t: u.n.dur, dps: u.n.dps, src: own.id, alma: true, k: 'alma', maldicion: true });
        this.aplicarEfecto(presa, 'slow', { t: u.n.dur, mult: 1 - u.n.lento, k: 'alma' });
        this.emit({ k: 'boom', x: presa.x | 0, y: presa.y | 0, r: 26, c: 'gaia' });
        if (!presa.esUnidad) { this.aplicarEfecto(presa, 'silence', { t: u.n.silencio }); this.emit({ k: 'txt', x: presa.x | 0, y: presa.y | 0, s: 'MALDITO' }); }
        if (!presa.esUnidad || presa.esMuneco) own.almaTp = { id: presa.id, hasta: this.combatTime + (H.ventanaTp || 2) };   // Seba (28-11, V11.7): 2 s para volver a apretar y aparecer a su espalda   // Seba (30-10): silencia los primeros 2 s
        continue;
      }
      // Seba (30-10): sin límite de distancia — llega al borde del mapa, vuelve y desaparece en el borde contrario
      const fuera = Math.hypot(u.x, u.y) > CONFIG.RADIO_ARENA - 10 && (u.x * u.vx + u.y * u.vy) > 0;
      if (fuera && !u.vuelve) { u.vuelve = true; u.vx = -u.vx; u.vy = -u.vy; u.recorrido = 0; u.facing += Math.PI; }
      else if (fuera || u.t > 20) { u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0, c: 'magia' }); }
    }
    // Tek'Tal: muros de roca de la Fisura (duran 4 s)
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'muroRoca') continue;
      u.t += dt;
      if (u.t >= u.dur) { u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0 }); }
    }
    // Kazaro: Arena de la estepa (encierra a los enemigos: no entran ni salen; cura a Kazaro y quema a los de dentro)
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'arenaEstepa') continue;
      u.t += dt;
      const own = this.players.get(u.owner);
      if (u.t >= u.dur || !own) { u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0, c: 'magia' }); continue; }
      const borde = (e, clave, rad) => {
        const dx = e.x - u.x, dy = e.y - u.y, d = Math.hypot(dx, dy) || 0.01;
        if (u.dentro.has(clave)) { if (d > u.r - rad) { e.x = u.x + dx / d * (u.r - rad); e.y = u.y + dy / d * (u.r - rad); e.kbx = e.kby = 0; } }
        else if (d < u.r + rad) { e.x = u.x + dx / d * (u.r + rad); e.y = u.y + dy / d * (u.r + rad); e.kbx = e.kby = 0; }
      };
      // Seba (29-10): +50% de fuego y de curación por cada héroe dentro (aliado o enemigo, sin contar a Kazaro) más allá del primero
      let heroesDentro = 0;
      for (const q of this.players.values()) if (q.alive && q.id !== u.owner && dist(q, u) < u.r) heroesDentro++;
      const mult = 1 + u.n.extra * Math.max(0, heroesDentro - 1);
      u.mult = mult;
      for (const q of this.players.values()) {
        if (!q.alive) { u.dentro.delete(q.id); continue; }   // Seba (09-12) bug: quien muere dentro ya no queda encerrado (antes reaparecía dentro de la arena)
        if (this.teamOf(q.id) === this.teamOf(u.owner)) continue;
        if (q.fx && (q.fx.jetpack || q.fx.saltoLanza)) { /* en el aire no lo frena el borde */ } else borde(q, q.id, CONFIG.RADIO_JUGADOR);
        if (u.dentro.has(q.id) && dist(q, u) < u.r) this.aplicarEfecto(q, 'fuegoAzul', { t: 0.25, dps: u.n.fuego * mult, src: u.owner, k: 'arena' });
      }
      for (const q of this.units) {
        if (!q.alive || q.sinCuerpo || q.kind === 'muro' || q.kind === 'cucko' || this.teamOf(q.owner) === this.teamOf(u.owner)) continue;
        borde(q, 'u' + q.id, 10);
        if (u.dentro.has('u' + q.id)) this.aplicarEfecto(q, 'fuegoAzul', { t: 0.25, dps: u.n.fuego * mult, src: u.owner, k: 'arena' });
      }
      if (own.alive && dist(own, u) < u.r && this.porSegundo(u.tk || (u.tk = {}), 'c', dt)) this.heal(own, u.n.cura * mult, own);
    }
    // Kazaro: Lanza errante (vuela, queda clavada 2 s y, si no salta, vuelve a sus manos dañando)
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'lanza') continue;
      const own = this.players.get(u.owner), H = HABILIDADES.lanzaErrante;
      if (!own || !own.alive) { u.alive = false; continue; }
      if (u.estado === 'saltando') continue;
      const golpear = () => {
        for (const e of this.enemigos(own.id, false)) {
          if (u.golpes[e.id] || dist(e, u) > H.ancho / 2 + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
          u.golpes[e.id] = 1;
          this.damage(e, u.n.dano, own, { tipo: 'mag', desde: u });
          this.fuegoAzulEn(own, e);
          this.emit({ k: 'boom', x: e.x | 0, y: e.y | 0, r: 18, c: 'azul' });
        }
      };
      if (u.estado === 'vuela') {
        const sx = u.vx * dt, sy = u.vy * dt;
        // Seba (29-10): la lanza choca con el muro de roca de Tek'Tal y queda clavada ahí
        let choque = this.cruzaRoca(u.x, u.y, u.x + sx, u.y + sy);
        // Seba (25-11, V10.8): también choca con el muro de Maidas / Aldor (queda clavada antes del muro)
        if (!choque && this.muroEntre(own.id, u.x, u.y, u.x + sx, u.y + sy)) choque = this.puntoAntesMuro(own.id, u.x, u.y, sx, sy);
        if (choque) { u.x = choque.x - Math.sign(sx) * 2; u.y = choque.y - Math.sign(sy) * 2; u.recorrido = H.alcance; }
        else { u.x += sx; u.y += sy; u.recorrido += Math.hypot(sx, sy); }
        golpear();
        let fuera = Math.hypot(u.x, u.y) > CONFIG.RADIO_ARENA - 20 || (this.modo === 'equipos' && this.enMuroCamara(u.x, u.y, 6));
        // Seba (29-10): lanzada desde dentro de su propia arena, choca con el borde y no lo traspasa
        for (const ar of this.units) {
          if (!ar.alive || ar.kind !== 'arenaEstepa' || ar.owner !== own.id) continue;
          const d0 = Math.hypot(u.x - sx - ar.x, u.y - sy - ar.y), d1 = Math.hypot(u.x - ar.x, u.y - ar.y), lim = ar.r - 8;
          if (d0 <= lim && d1 > lim) { u.x = ar.x + (u.x - ar.x) / d1 * lim; u.y = ar.y + (u.y - ar.y) / d1 * lim; fuera = true; }
        }
        if (u.recorrido >= H.alcance || fuera) { this.clampWall(u); u.estado = 'clavada'; u.t = 0; this.emit({ k: 'boom', x: u.x | 0, y: u.y | 0, r: 16, c: 'piedra' }); }
      } else if (u.estado === 'clavada') {
        u.t += dt;
        if (u.t >= H.clavada) { u.estado = 'vuelve'; u.golpes = {}; }
      } else if (u.estado === 'vuelve') {
        const dx = own.x - u.x, dy = own.y - u.y, d = Math.hypot(dx, dy), v = H.vel * RITMO.proyectil;
        u.facing = Math.atan2(dy, dx);
        if (d < 22) { u.alive = false; continue; }
        const paso = Math.min(d, v * dt);
        // Seba (25-11, V10.8): al volver choca con los muros y cae ahí (vuelve a sus manos sin cruzar)
        if (this.cruzaRoca(u.x, u.y, u.x + dx / d * paso, u.y + dy / d * paso) || this.muroEntre(own.id, u.x, u.y, u.x + dx / d * paso, u.y + dy / d * paso)) {
          u.alive = false; this.emit({ k: 'boom', x: u.x | 0, y: u.y | 0, r: 16, c: 'piedra' }); continue;
        }
        u.x += dx / d * paso; u.y += dy / d * paso;
        golpear();
      }
    }
    // Aracnida: tela de araña (potencia a Aracnida, enlentece y expone a enemigos)
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'tela') continue;
      u.t += dt;
      const own = this.players.get(u.owner);
      if (u.t >= u.dur || !own) { u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0 }); continue; }
      if (own.alive && dist(own, u) < u.r) this.aplicarEfecto(own, 'enTela', { t: 0.25, buff: u.n.buff, vel: u.n.vel });
      for (const q of this.players.values()) {
        if (!q.alive || this.teamOf(q.id) === this.teamOf(own.id) || dist(q, u) > u.r) continue;
        this.aplicarEfecto(q, 'slow', { t: 0.25, mult: 1 - u.n.lento, k: 'tela' });
        if (HEROES[own.build.heroe]?.pasiva === 'sentidoAracnido') this.aplicarEfecto(q, 'expuesto', { t: 0.25 });
      }
    }
    this.ratasIkikUnidades(dt);   // Ikik: Mil ratas
    // Azka: Sombras de sakura — corren solas a enemigos distintos (prefieren héroes) y pegan con el básico a la mitad
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'clonAzka') continue;
      const own = this.players.get(u.owner), H = HABILIDADES.clonesAzka, A = HEROES.azka.ataque;
      u.t += dt; u.cd -= dt; this.tickEfectos(u, dt);
      if (!own || !own.alive || u.t >= H.dur) { u.alive = false; this.emit({ k: 'clonAzkaSeVa', x: u.x | 0, y: u.y | 0 }); continue; }
      if (u.fx.aturdido) continue;
      const ocupados = new Set(this.units.filter(v => v !== u && v.alive && v.kind === 'clonAzka' && v.owner === u.owner && v.obj).map(v => v.obj));
      if (this.provocadorArkion(u)) u.obj = this.provocadorArkion(u).id;   // Arkion: clon provocado
      let obj = u.obj ? (this.players.get(u.obj) || this.units.find(v => v.id === u.obj)) : null;
      const valido = (q) => q && q.alive && q.kind !== 'muro' && !(q.esUnidad && UNIDADES[q.kind]?.invulnerable) && !(q.hidden && !(q.fx && q.fx.expuesto)) && !(q.fx && q.fx.invisible);
      if (!valido(obj)) {
        obj = null; let bd = 1e9;
        for (const q of this.enemigos(own.id, false)) { if (!valido(q)) continue; const d = dist(q, u) + (q.esUnidad ? 400 : 0) + (ocupados.has(q.id) ? 250 : 0); if (d < bd) { bd = d; obj = q; } }
        u.obj = obj ? obj.id : null;
      }
      if (!obj) continue;
      const d = dist(obj, u), alc = A.rango + (obj.esUnidad ? 10 : CONFIG.RADIO_JUGADOR) - 4;
      u.facing = Math.atan2(obj.y - u.y, obj.x - u.x);
      if (d > alc) { const st = Math.min(H.vel * dt, d - alc + 1), q = { x: u.x + Math.cos(u.facing) * st, y: u.y + Math.sin(u.facing) * st }; this.clampWall(q); if (!this.cruzaRoca(u.x, u.y, q.x, q.y)) { u.x = q.x; u.y = q.y; } u.mueve = true; continue; }
      u.mueve = false;
      if (u.cd > 0) continue;
      u.cd = HEROES.azka.recarga * 1.25;
      this.damage(obj, u.dano, u, { tipo: 'fis', basico: true });
      this.emit({ k: 'tajoClonAzka', id: u.id, x: u.x | 0, y: u.y | 0, a: +u.facing.toFixed(2) });
    }
    // Smok: clones (quietos; atacan con el básico de Smok a la mitad de daño)
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'clonSmok') continue;
      const own = this.players.get(u.owner), A = HEROES.smok.ataque;
      u.t += dt; u.cd -= dt; this.tickEfectos(u, dt);
      if (!own || u.t >= u.dur) { u.alive = false; this.emit({ k: 'clonSmokSeVa', o: u.owner, x: u.x | 0, y: u.y | 0 }); continue; }
      if (u.fx.aturdido || u.cd > 0) continue;
      let obj = null, bd = A.alcance;
      for (const q of this.enemigos(own.id, false)) { if (q.kind === 'muro' || (q.esUnidad && UNIDADES[q.kind]?.invulnerable) || (q.hidden && !(q.fx && q.fx.expuesto)) || (q.fx && q.fx.invisible)) continue; const d = dist(q, u) + (q.esUnidad ? 200 : 0); if (d < bd) { bd = d; obj = q; } }
      if (!obj) continue;
      u.facing = Math.atan2(obj.y - u.y, obj.x - u.x);
      u.cd = HEROES.smok.recarga;
      this.spawnProj(u, u.facing, { vel: A.vel, alcance: A.alcance, radio: A.radio, dmg: u.dano, tipo: 'fis', basico: true, spr: A.proj });
      this.emit({ k: 'tiroClonSmok', id: u.id, x: u.x | 0, y: u.y | 0, a: +u.facing.toFixed(2) });
    }
    // Takichi: clones de la Danza silenciosa (quietos; golpean a quien esté pegado a ellos)
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'clon') continue;
      u.t += dt; u.cd -= dt;
      const own = this.players.get(u.owner);
      if (u.t >= u.dur || !own) { u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0, c: 'magia' }); continue; }
      const alcance = (HEROES.takichi.ataque.rango * 0.75) + CONFIG.RADIO_JUGADOR;
      // el clon del centro deja lentos 25% a los enemigos dentro del cuadrado
      if (u.centro) for (const e of this.enemigos(own.id, false)) {
        if (Math.abs(e.x - u.cx) > u.L || Math.abs(e.y - u.cy) > u.L) continue;
        this.aplicarEfecto(e, 'slow', { t: 0.25, mult: 1 - u.lento, k: 'danza' });
      }
      if (u.cd > 0) continue;
      let obj = null, bd = alcance;
      for (const q of this.jugadoresEnemigos(own.id)) { if (q.esUnidad || q.hidden || (q.fx && q.fx.invisible)) continue; const d = dist(q, u); if (d < bd) { bd = d; obj = q; } }
      if (!obj) for (const q of this.enemigos(own.id, false)) { if (!q.esUnidad) continue; const d = dist(q, u); if (d < bd) { bd = d; obj = q; } }
      if (!obj) continue;
      u.cd = u.cada;
      u.facing = Math.atan2(obj.y - u.y, obj.x - u.x);
      this.emit({ k: 'slash', x: u.x | 0, y: u.y | 0, a: +u.facing.toFixed(2), r: alcance - CONFIG.RADIO_JUGADOR, w: 1.8, c: 'morado' });
      this.damage(obj, u.dano, u, { tipo: 'fis', ulti: true });
    }
    // Vatrius: gotas de sangre — 5 de daño por segundo por gota (2 s desde el último golpe)
    for (const e of [...this.players.values(), ...this.units]) {
      const g = e.gotas; if (!g) continue;
      if (!e.alive || this.combatTime - g.t > 2) { e.gotas = null; continue; }
      if (this.combatTime >= g.prox) { g.prox += 1; this.damage(e, 5 * g.n, this.players.get(g.src) || null, { tipo: 'mag', gota: true, desde: e }); }
    }
    // Jürgen: Torreta de brasas — dispara rápido al enemigo más cercano en su rango; los impactos y los héroes en rango la alargan
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'torretaBrasas') continue;
      const own = this.players.get(u.owner), H = HABILIDADES.torretaBrasas;
      u.t += dt; u.cd -= dt; this.tickEfectos(u, dt);
      if (!own) { u.alive = false; continue; }
      let obj = null, bd = H.rango;
      for (const q of this.enemigos(own.id, false)) { if (q.kind === 'muro' || (q.hidden && !(q.fx && q.fx.expuesto)) || (q.fx && q.fx.invisible)) continue; const d = dist(q, u); if (d < bd) { bd = d; obj = q; } }
      if (u.t >= u.dur) { u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0 }); continue; }
      if (!obj || u.fx.aturdido) continue;
      u.facing = Math.atan2(obj.y - u.y, obj.x - u.x);
      if (u.cd > 0) continue;
      u.cd = H.cada; u.lado = !u.lado;
      const ca = Math.cos(u.facing), sa = Math.sin(u.facing), ld = u.lado ? 4 : -4;
      this.emit({ k: 'chispaT', x: u.x | 0, y: u.y | 0, a: +u.facing.toFixed(2), l: u.lado ? 1 : 0, u: u.id });
      this.spawnProj({ x: u.x - sa * ld, y: u.y + ca * ld - 10, id: own.id }, u.facing + (u.lado ? 0.03 : -0.03), { vel: 620, alcance: H.rango + 20, radio: 5, dmg: u.n.dano, tipo: 'mag', spr: 'brasa', sinEmpuje: true, deUlti: true, efecto: 'brasaTorreta', extra: u });
    }
    // Rasho: nube de tormenta que avanza y descarga cada 0,9 s (solo a enemigos)
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'nubeTormenta') continue;
      u.t += dt; u.cd -= dt;
      { const x0 = u.x, y0 = u.y; u.x += u.vx * dt; u.y += u.vy * dt; if (this.frenaUnidadNymora(u, x0, y0)) continue; }
      this.clampWall(u);
      if (u.cd <= 0 && u.descargas < u.n.descargas) {
        u.cd = HABILIDADES.tormenta.cada; u.descargas++;
        const own = this.players.get(u.owner), R = HABILIDADES.tormenta.ancho / 2;
        this.emit({ k: 'bolt', x1: u.x | 0, y1: (u.y - 70) | 0, x2: u.x | 0, y2: u.y | 0, c: 'rayo' });
        this.emit({ k: 'boom', x: u.x | 0, y: u.y | 0, r: R, c: 'rayo' });
        if (own) for (const e of this.enemigos(own.id, false)) if (dist(e, u) < R + CONFIG.RADIO_JUGADOR) this.damage(e, u.n.dano, own, { tipo: 'mag', ulti: true, desde: u });
      }
      if (u.t >= u.dur) { u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0, c: 'magia' }); }
    }
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'orbeVida') continue;
      u.t += dt; u.cd -= dt;
      { const x0 = u.x, y0 = u.y; u.x += u.vx * dt; u.y += u.vy * dt; if (this.frenaUnidadNymora(u, x0, y0)) continue; }
      this.clampWall(u);
      const explota = u.t >= u.dur;   // Seba (05-11): al final de su recorrido explota y repite el efecto en el mismo radio
      if (u.cd <= 0 || explota) {
        u.cd = 0.5;
        const own = this.players.get(u.owner);
        const R = HABILIDADES.orbeVida.radio;
        this.emit({ k: 'ring', x: u.x | 0, y: u.y | 0, r: R, c: 'vida' });
        if (explota) { this.emit({ k: 'boom', x: u.x | 0, y: u.y | 0, r: R, c: 'oro' }); this.emit({ k: 'heal', x: u.x | 0, y: u.y | 0 }); }
        if (own) {
          // Seba (28-10): 10% de la vida actual (cura y daño)
          for (const q of this.players.values()) if (q.alive && this.teamOf(q.id) === this.teamOf(own.id) && dist(q, u) < R + CONFIG.RADIO_JUGADOR) this.curarAliado(own, q, q.hp * u.n.pct);
          for (const e of this.enemigos(own.id, false)) if (dist(e, u) < R + CONFIG.RADIO_JUGADOR) {
            const d = e.esUnidad ? Math.min(u.n.topeInv, e.hp * u.n.pct) : e.hp * u.n.pct;
            this.damage(e, d, own, { tipo: 'mag', desde: u, pct: true });
          }
        }
      }
      if (u.t >= u.dur) { u.alive = false; this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0, c: 'magia' }); }
    }
    for (const u of this.units) {
      if (u.alive && u.kind === 'butlerHenrik') { this.updateButlerHenrik(u, dt); continue; }   // Henrik: Butler se mueve y ataca a su manera
      if (u.kind === 'dronHenrik') continue;   // Henrik: el dron lo maneja su zona
      if (u.alive && u.kind === 'yetiAnya') { this.updateYetiAnya(u, dt); continue; }
      if (u.alive && (u.kind === 'parteParts' || u.kind === 'nucleoParts')) { this.updateParteParts(u, dt); continue; }   // Parts: partes del Rearmado   // Anya: Mini Yeti
      if (!u.alive || u.enemigo || u.mapaU || u.kind === 'orbeVida' || u.kind === 'circuloVida' || u.kind === 'mina' || u.kind === 'nubeTormenta' || u.kind === 'clon' || u.kind === 'trampaZinro' || u.kind === 'clonSmok' || u.kind === 'rataIkik' || u.kind === 'clonPippin' || u.kind === 'clonAzka' || u.kind === 'tela' || u.kind === 'lanza' || u.kind === 'arenaEstepa' || u.kind === 'muroRoca' || u.kind === 'almaErrante' || u.kind === 'totemGaia' || u.kind === 'torretaBrasas') continue;
      const d = UNIDADES[u.kind];
      const own = this.players.get(u.owner);
      if (u.kind === 'cucko') { this.tickEfectos(u, dt); continue; }   // se mueve en updateCucko
      u.t += dt;
      u.cd -= dt;
      this.tickEfectos(u, dt);
      if (!u.alive) continue;
      if (u.fx.aturdido || u.fx.empujeAldor) { u.cd = Math.max(u.cd, 0.1); continue; }   // aturdido o empujado por Aldor: quieto
      if (u.dur && u.t > u.dur) {
        u.alive = false;
        this.emit({ k: 'poof', x: u.x | 0, y: u.y | 0, c: u.kind === 'muro' ? 'hielo' : undefined });
        // El dragón decae: Maidas pierde 50% de su vida actual
        if (false && u.kind === 'dragon' && own && own.alive) {   // Seba (05-11): el dragón ya no cobra vida
          const costo = own.hp * 0.5;
          own.hp -= costo;
          this.emit({ k: 'hit', x: own.x | 0, y: own.y | 0, v: Math.round(costo), s: null, t: own.id });
          this.emit({ k: 'txt', x: own.x | 0, y: own.y | 0, s: 'EL DRAGON COBRA' });
        }
        continue;
      }
      if (u.kind === 'muro') continue;

      if (u.kind === 'torreta') {
        const obj = this.nearestEnemy(u, 440);
        if (obj) {
          u.facing = Math.atan2(obj.y - u.y, obj.x - u.x);
          if (u.cd <= 0 && own) {
            const L = this.players.get(u.owner); u.cd = HEROES.lire.recarga / (L && L.alive && L.fx ? this.ritmoRecarga(L) : 1);   // Seba (24-11, V10.3): dispara al ritmo de ataque actual de Lire (cualquier buff mientras dure)   // Claude (28-10): con 25 por flecha, dispara al ritmo de Lire (antes cada 0,45 s)
            this.spawnProj(u, u.facing, { vel: 640, alcance: 440, radio: 5, dmg: u.dano, tipo: 'mag', spr: 'virote', sinEmpuje: true });   // Seba (31-10): la torreta no empuja
          }
        }
        continue;
      }

      const objetivo = this.nearestEnemy(u, u.kind === 'dragon' ? d.rango : 600);
      // Moverse
      let tx, ty;
      if (u.kind === 'dragon') {
        if (own && own.alive) { tx = own.x - Math.cos(own.facing) * 50; ty = own.y - 40; } else { tx = u.x; ty = u.y; }
      } else if (objetivo) { tx = objetivo.x; ty = objetivo.y; }
      else if (own && own.alive) { tx = own.x; ty = own.y; }
      const slow = u.fx.slow ? u.fx.slow.mult : 1;
      if (tx !== undefined) {
        const dx = tx - u.x, dy = ty - u.y, dd = Math.hypot(dx, dy);
        const parar = objetivo && u.kind !== 'dragon' ? d.rango + CONFIG.RADIO_JUGADOR - 4 : 40;
        if (dd > parar) {
          u.x += dx / dd * d.vel * slow * dt;
          u.y += dy / dd * d.vel * slow * dt;
          if (Math.abs(dx) > 2) u.facing = dx > 0 ? 0 : Math.PI;
        }
      }
      u.x += (u.kbx || 0) * dt; u.y += (u.kby || 0) * dt;
      const dec = Math.exp(-7 * dt); u.kbx *= dec; u.kby *= dec;
      this.clampWall(u);
      if (u.kind !== 'dragon') { this.chocarMuros(u, u.owner); this.chocarRocas(u, 12); } else this.chocarMuroNymora(u, 12);   // Nymora: el dragón tampoco lo cruza

      // Atacar (las invocaciones salen de hechizos: daño mágico)
      if (!objetivo || u.cd > 0) continue;
      const dd = dist(objetivo, u);
      if (u.kind === 'dragon' && dd < d.rango) {
        u.cd = d.cd;
        u.facing = objetivo.x > u.x ? 0 : Math.PI;
        this.emit({ k: 'aliento', x1: (u.x + (objetivo.x > u.x ? 14 : -14)) | 0, y1: (u.y - 18) | 0, x2: objetivo.x | 0, y2: objetivo.y | 0, r: d.area });   // Seba (30-10): aliento de fuego
        for (const e of this.enemigos(u.owner)) if (distA(e, objetivo) < d.area + 10) this.damage(e, u.dano, u, { tipo: 'mag' });
      } else if (u.kind === 'golem' && dd < d.rango + CONFIG.RADIO_JUGADOR + 6) {
        u.cd = d.cd;
        this.emit({ k: 'golemGolpe', id: u.id, x: u.x | 0, y: u.y | 0, x2: objetivo.x | 0, y2: objetivo.y | 0, r: d.area });   // Seba (29-10): animación del puñetazo
        this.emit({ k: 'boom', x: objetivo.x | 0, y: objetivo.y | 0, r: d.area, c: 'piedra' });
        let jugadores = 0;
        for (const e of this.enemigos(u.owner)) if (distA(e, objetivo) < d.area + 10) {
          const hizo = this.damage(e, u.dano, u, { tipo: 'mag' });
          if (hizo > 0 && !e.esUnidad) jugadores++;   // Seba (31-10): el gólem ya no empuja
        }
        if (jugadores && own && own.alive) { this.heal(own, 25 * jugadores, own); this.emit({ k: 'heal', x: own.x | 0, y: own.y | 0 }); }
      } else if (u.kind === 'esqueleto' && distA(objetivo, u) < d.rango + CONFIG.RADIO_JUGADOR + 6 && this.turnoEsqueleto(u)) {
        u.cd = d.cd;
        this.emit({ k: 'esqTurno', x: u.x | 0, y: u.y | 0 });
        this.emit({ k: 'slash', id: u.id, x: u.x | 0, y: u.y | 0, a: +Math.atan2(objetivo.y - u.y, objetivo.x - u.x).toFixed(2), r: 22, w: 1.4, c: own ? own.colorIdx : 0 });
        this.damage(objetivo, u.dano, u, { tipo: 'mag' });
      }
    }
    // Los esqueletos también le pegan a los muros que los bloquean
    for (const u of this.units) {
      if (!u.alive || u.kind !== 'esqueleto' || u.cd > 0) continue;
      for (const m of this.units) {
        if (!m.alive || m.kind !== 'muro' || m.owner === u.owner) continue;
        if (distA(m, u) < 22) { u.cd = UNIDADES.esqueleto.cd; this.damage(m, u.dano, u, { tipo: 'mag' }); break; }
      }
    }
    this.units = this.units.filter(u => u.alive);
  }

  // ================================================================ bucle de combate
  updateCombat(dt) {
    this.combatTime += dt;
    this.timer = Math.max(0, this.tiempoRonda() - this.combatTime);
    if (this.modo === 'entreno') this.updateEntreno(dt);
    if (this.modo !== 'pve' && this.modo !== 'equipos' && this.modo !== 'entreno' && this.combatTime > CONFIG.TORMENTA_EMPIEZA) {
      const span = this.tiempoRonda() - CONFIG.TORMENTA_EMPIEZA;
      const t = Math.min(1, (this.combatTime - CONFIG.TORMENTA_EMPIEZA) / span);
      this.arenaR = CONFIG.RADIO_ARENA + (CONFIG.RADIO_ARENA_MINIMO - CONFIG.RADIO_ARENA) * t;
    }
    const R = CONFIG.RADIO_JUGADOR;
    // 1v1 / 2v2: reaparecer en el lado de tu equipo (si tu equipo sigue con alguien en pie)
    if (this.modo === 'equipos') {
      for (const p of this.players.values()) {
        if (p.alive || !(p.respawn > 0) || p.lives <= 0) continue;
        p.respawn -= dt;
        if (p.respawn <= 0) {
          p.respawn = 0;
          const lado = this.teamOf(p.id) === 'A' ? -1 : 1;
          p.x = lado * CONFIG.RADIO_ARENA * (MAPA_ACTUAL === 'volcan' ? CONFIG.VOLCAN.reaparecer : 0.68); p.y = (Math.random() - 0.5) * 120;
          if (this.mapa === 'cumbre') { const b = this.cmBase(this.teamOf(p.id)); p.x = b.x + (Math.random() - 0.5) * 50; p.y = b.y + (Math.random() - 0.5) * 80; }
          if (this.mapa === 'santuario') { const b = this.saBase(this.teamOf(p.id)); p.x = b.x + (Math.random() - 0.5) * 50; p.y = b.y + (Math.random() - 0.5) * 70; }
          if (esAsedio(this.mapa)) { const b = this.asBase(this.teamOf(p.id)); p.x = b.x + (Math.random() - 0.5) * 80; p.y = b.y + (Math.random() - 0.5) * 40; }
          this.clampWall(p);
          if (p.bp) { p.st = statsDe(p.build); p.bp = null; this.metaDirty = true; }   // Bipper: reaparece con el robot
          if (this.esArgus(p)) p.argusMana = HABILIDADES.bolaArgus.mana;   // Argus: reaparece con el maná lleno
          p.alive = true; p.hp = p.st.vidaMax; p.cargas = cargasMax(p); p.fx = { renacer: { t: CONFIG.INVULNERABLE_REAPARECER } }; p.kbx = p.kby = 0;
          p.disparo = null; p.seen = p.input.s.slice(); p.seenD = p.input.d;
          this.emit({ k: 'poof', x: p.x | 0, y: p.y | 0, c: 'magia' });
          this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'DE VUELTA' });
        }
      }
    }
    const alive = [...this.players.values()].filter(p => p.alive);

    for (const p of alive) {
      if (p.bot) botThink(this, p, dt);
      const aliento = HEROES[p.build.heroe]?.pasiva === 'ultimoAliento' && p.hp < p.st.vidaMax * 0.3 ? 1 / 0.75 : 1;   // Kazaro: 25% menos de recarga bajo 30% de vida
      for (let i = 0; i < 5; i++) p.cd[i] = Math.max(0, p.cd[i] - dt * (i > 0 ? aliento : 1) );
      // Ulti lista = carga llena Y recarga terminada (Seba 28-10)
      const ultiLista = p.ulti >= 1 && p.cd[3] <= 0;
      if (ultiLista && !p.ultiAvisada) this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'ULTI LISTA', id: p.id });
      p.ultiAvisada = ultiLista;
      this.tickEfectos(p, dt);
      if (!p.alive) continue;
      const heroe = HEROES[p.build.heroe];

      // Cargas del ataque
      if (p.cargas < cargasMax(p)) p.cargas = Math.min(cargasMax(p), p.cargas + dt * this.ritmoRecarga(p) / p.st.recarga);
      // Regeneración base y pasivas
      if (this.combatTime - (p.ultimoDano ?? -99) >= CONFIG.REGEN_ESPERA) this.heal(p, CONFIG.REGEN_VIDA * dt);   // Seba (05-11): 10/s tras 1,5 s sin daño
      if (heroe.pasiva === 'regenBestial' && this.combatTime - p.ultimoDano >= 3) this.heal(p, (PASIVAS.regenBestial.regen || 10) * dt, p);
      if (heroe.pasiva === 'savia' && this.bajoArbol(p, CONFIG.RADIO_COPA)) this.heal(p, 5 * dt, p);

      // Movimiento
      let { mx, my } = p.input;
      if (p.fx.encantado) {   // Vario: el encantado camina hacia Vario (más lento) sin control propio
        const en = p.fx.encantado, v0 = en.px !== undefined ? { x: en.px, y: en.py } : this.players.get(en.src), dx = v0 ? v0.x - p.x : 0, dy = v0 ? v0.y - p.y : 0, dd = Math.hypot(dx, dy);   // Bambaa: el encanto del muñeco lleva hacia el muñeco
        if (dd > CONFIG.RADIO_JUGADOR * 2 + 4) { mx = dx / dd * (1 - p.fx.encantado.lento); my = dy / dd * (1 - p.fx.encantado.lento); } else { mx = 0; my = 0; }
      }
      if (p.fx.provocadoArkion) {   // Arkion: el provocado camina hacia él hasta cuerpo a cuerpo, sin control propio
        const a0 = this.players.get(p.fx.provocadoArkion.src), dx = a0 ? a0.x - p.x : 0, dy = a0 ? a0.y - p.y : 0, dd = Math.hypot(dx, dy);
        if (dd > CONFIG.RADIO_JUGADOR * 2 + 6) { mx = dx / dd; my = dy / dd; } else { mx = 0; my = 0; }
      }
      if (p.fx.confusoKiro) { mx = -mx; my = -my; }   // Kiro: confundido, los controles van al revés
      if (p.fx.cargaGolagore && !p.fx.aturdido) { mx = Math.cos(p.fx.cargaGolagore.a); my = Math.sin(p.fx.cargaGolagore.a); }   // Golagore: la Embestida va recta, sin control
      if (p.fx.tunelIkik) {   // Seba (03-12): en la Madriguera siempre avanza (no puede quedarse quieto); el joystick solo lo dirige
        const m = Math.hypot(mx, my);
        if (m > 0.1) { mx /= m; my /= m; }
        else { const a = (p.moveX || p.moveY) ? Math.atan2(p.moveY, p.moveX) : p.facing; mx = Math.cos(a); my = Math.sin(a); }
      }
      if (Math.hypot(mx, my) > 0.1) { p.moveX = mx; p.moveY = my; }
      const v = this.velocidadDe(p);
      if (p.miraT > 0) p.miraT -= dt;
      const x0 = p.x, y0 = p.y;
      p.x += (mx * v + p.kbx) * dt;
      p.y += (my * v + p.kby) * dt;
      if (Math.hypot(mx, my) > 0.1 && p.cd[0] <= 0.15 && !(p.miraT > 0) && !p.fx.rafagaAnn && !p.fx.canalKO && !p.fx.ganchoKaio) p.facing = Math.atan2(my, mx);   // Ann: en la ráfaga mira fijo hacia donde apuntó
      const decay = Math.exp(-7 * dt);
      p.kbx *= decay; p.kby *= decay;
      this.clampWall(p);
      // Biteroi en el jetpack: sigue la trayectoria y suelta las bombas
      if (p.fx.jetpack) {
        const f = p.fx.jetpack, n = f.n;
        const prog = Math.min(1, 1 - Math.max(0, f.t) / n.dur);
        const e = prog < 0.5 ? 2 * prog * prog : 1 - Math.pow(-2 * prog + 2, 2) / 2;   // sale suave y aterriza suave
        p.x = f.x0 + (f.x1 - f.x0) * e; p.y = f.y0 + (f.y1 - f.y0) * e;
        p.kbx = p.kby = 0;
        while (f.soltadas < n.bombas && prog >= (f.soltadas + 0.5) / n.bombas) {
          f.soltadas++;
          const i = f.soltadas, bx = p.x, by = p.y, cast = f.cast;
          const espera = Math.max(0.15, n.cada * i - (n.dur - f.t));
          this.zones.push({ id: this.nextId++, kind: 'bombaJet', x: bx, y: by, r: n.radio, t: espera, total: espera, fin: () => {
            this.emit({ k: 'boom', x: bx | 0, y: by | 0, r: n.radio });
            for (const q of this.enemigos(p.id)) {
              if (distA(q, { x: bx, y: by }) > n.radio + (q.esUnidad ? 10 : R)) continue;
              const veces = cast.golpes[q.id] || 0;
              this.damage(q, n.dano + n.extra * veces, p, { tipo: 'mag', desde: { x: bx, y: by } });
              if (!q.esUnidad) cast.golpes[q.id] = veces + 1;
              this.knock(q, bx, by, 60);
            }
          } });
        }
      }
      const vuela = HEROES[p.build.heroe]?.pasiva === 'nubeVoladora' || !!p.fx.jetpack || !!p.fx.bolaArgus || !!p.fx.tunelIkik;   // Seba (03-12): Ikik pasa bajo los muros en la Madriguera (salvo el de Nymora y la arena de Kazaro, que se chequean aparte)   // Rasho flota; Biteroi vuela con el jetpack; Argus: la Bola cruza muros (Seba 26-11)
      if (!vuela) this.chocarMuros(p, p.id);
      if (!vuela && !p.fx.saltoLanza && !(p.fx.estocadaV && p.fx.estocadaV.lento)) this.chocarRocas(p, R);   // Seba (09-11): la estocada de vuelta de Vatrius cruza el muro de Aldor   // Fisura de Tek'Tal: bloquea a todos (Rasho y el Jetpack pasan por encima)
      else this.chocarMuroNymora(p, R);   // Nymora: su muro tampoco se pasa volando ni saltando
      if (this.modo === 'equipos' && !vuela) this.chocarCamara(p);
      const avance = Math.hypot(p.x - x0, p.y - y0);

      // Terremoto: piedras cada medio cuerpo de avance
      if (p.fx.terremoto) {
        const f = p.fx.terremoto;
        f.acc += avance;
        const H = HABILIDADES.terremoto;
        while (f.acc >= H.paso) {
          f.acc -= H.paso;
          const base = f.alt ? Math.PI / 4 : 0;
          f.alt = !f.alt;
          for (let i = 0; i < 4; i++) this.spawnProj(p, base + i * Math.PI / 2, { vel: 420, alcance: H.alcancePiedra, radio: 6, dmg: f.n.dano, dmgInv: f.n.danoInv, tipo: 'mag', spr: 'piedra', efecto: 'piedra' });
        }
      }

      // Kazaro: salto a la lanza
      if (p.fx.saltoLanza) {
        const f = p.fx.saltoLanza; f.el += dt;
        const k = Math.min(1, f.el / f.total);
        p.x = f.x0 + (f.x1 - f.x0) * k; p.y = f.y0 + (f.y1 - f.y0) * k; p.kbx = p.kby = 0;
        if (k >= 1) {
          delete p.fx.saltoLanza;
          p.x = f.x1; p.y = f.y1;
          const l = f.lanza; if (l) l.alive = false;
          let n = 0;
          const RA = HABILIDADES.lanzaErrante.radioCura;
          for (const q of this.players.values()) if (q.alive && this.teamOf(q.id) !== this.teamOf(p.id) && dist(q, p) <= RA) n++;
          // Seba (29-10): al caer aturde 2 s a los enemigos cerca de la lanza
          for (const e of this.enemigos(p.id, false)) {
            if (e.kind === 'cucko' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, { x: f.x1, y: f.y1 }) > RA) continue;   // Seba (29-10): solo los que están dentro del círculo de la lanza
            this.aplicarEfecto(e, 'aturdido', { t: l.n.aturde });
            if (!e.esUnidad) this.emit({ k: 'txt', x: e.x | 0, y: e.y | 0, s: 'ATURDIDO' });
          }
          this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: RA, c: 'azul' });
          this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: 50, c: 'piedra' });
          if (n) { this.heal(p, l.n.cura * n, p); this.emit({ k: 'heal', x: p.x | 0, y: p.y | 0 }); this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: `+${l.n.cura * n}`, id: p.id }); }
        }
      }
      // Kazaro: Decimar (golpe cada 0,35 s a los enemigos cerca)
      if (p.fx.decimar) {
        const f = p.fx.decimar, H = HABILIDADES.decimar;
        f.prox -= dt;
        while (f.prox <= 0) {
          f.prox += f.n.cada;
          for (const e of this.enemigos(p.id, false)) {
            if (dist(e, p) > H.radio + (e.esUnidad ? 10 : R)) continue;
            this.damage(e, f.n.dano, p, { tipo: 'mag', desde: p });
            this.fuegoAzulEn(p, e);
          }
        }
      }
      // Rasho: ráfaga de Manos de rayo (6 disparos seguidos; cada uno +25% de daño y rebota con el daño completo)
      if (p.fx.rafaga && !p.fx.aturdido) {
        const f = p.fx.rafaga, at = p.st.ataque;
        f.prox -= dt;
        while (f.prox <= 0 && f.restan > 0) {
          f.prox += f.n.cada; f.restan--;
          this._apunte = f.apunte;
          const { a } = this.aim(p, at.alcance);
          this._apunte = null;
          p.facing = a;
          this.spawnProj(p, a, { vel: at.vel, alcance: at.alcance, radio: at.radio, dmg: f.n.rayo, tipo: 'fis', spr: 'rayoBolaCargada', efecto: 'manosRayo', extra: f.n });
        }
      }

      // Shai: Secreto Templario — cuchillas girando en todas direcciones (3 vueltas de 15 direcciones, cada vuelta corrida un tercio)
      if (p.fx.rafagaShai && !p.fx.aturdido) {
        const f = p.fx.rafagaShai, H = HABILIDADES.secretoTemplario;
        f.prox -= dt;
        while (f.prox <= 0 && f.restan > 0) {
          f.prox += H.cada; f.restan--;
          const k = H.dagas - f.restan - 1, a = f.a0 + k * (TAU / 15) + Math.floor(k / 15) * (TAU / 45);
          this.spawnProj(p, a, { vel: H.vel, alcance: H.alcance - CONFIG.RADIO_JUGADOR - 4, radio: 7, dmg: f.n.dano, tipo: 'mag', spr: 'dagaUlti', efecto: 'dagaUlti', extra: f.n });   // sale desde el borde del cuerpo: llega justo al borde del círculo
        }
        if (f.restan <= 0) delete p.fx.rafagaShai;
      }
      // Gaia: ráfaga del ataque básico (3 proyectiles; si cambias el apuntado durante la ráfaga, se dispersan)
      if (p.fx.rafagaGaia && !p.fx.aturdido) {
        const f = p.fx.rafagaGaia, at = p.st.ataque;
        f.prox -= dt;
        while (f.prox <= 0 && f.restan > 0) {
          f.prox += at.cada; f.restan--;
          let a;
          if (Number.isFinite(p.input.a)) a = p.input.a;   // apuntado vivo (mouse o arrastre)
          else if (Number.isFinite(f.a0)) a = f.a0;
          else a = this.aim(p, at.alcance).a;
          p.facing = a;
          this.spawnProj(p, a, { vel: at.vel, alcance: at.alcance, radio: at.radio, dmg: p.st.dano, tipo: 'fis', spr: at.proj, ...(at.efecto ? { efecto: at.efecto, basico: true } : {}) });   // Bipper a pie: cada chispa cuenta
        }
        if (f.restan <= 0) delete p.fx.rafagaGaia;
      }
      // Tenebris (Seba 30-10): mientras canaliza la Siega, el tajo gira hacia donde apunta (mouse o arrastre) o hacia donde mueve el joystick
      if (p.fx.canalSiega && p.fx.canalSiega.zona) {
        const z = p.fx.canalSiega.zona, { mx: jx, my: jy } = p.input;
        const na = Number.isFinite(p.input.a) ? p.input.a : Math.hypot(jx, jy) > 0.1 ? Math.atan2(jy, jx) : null;
        if (na !== null) { z.a = na; p.facing = na; }
      }
      // Driiar: ventana del Embate, Onda, fin del Nephilim y pasiva Duelo del bosque
      if (p.embateVence && this.combatTime > p.embateVence) { p.embateVence = 0; p.embatePaso = 0; const sl = HEROES[p.build.heroe]?.habs.indexOf('embate'); if (sl >= 0) p.cd[sl + 1] = HABILIDADES.embate.cd; }
      if (p.embatePaso === 2 && !p.embateVence) p.embatePaso = 0;
      if (p.ondaCd > 0) p.ondaCd -= dt;
      if (p.fx.canalPatada && (p.moveX || p.moveY)) { p.fx.canalPatada.a = Math.atan2(p.moveY, p.moveX); p.facing = p.fx.canalPatada.a; }   // Ash: apunta la patada con el joystick mientras carga
      if (p.fx.saltoPatada) {
        const f = p.fx.saltoPatada;
        const choqueP = this.cruzaRoca(p.x, p.y, p.x + f.vx * dt, p.y + f.vy * dt);   // Seba (09-11): la patada de Ash no cruza el muro de Aldor
        if (choqueP) { const sp = Math.hypot(f.vx, f.vy) || 1; p.x = choqueP.x - f.vx / sp * (R + 4); p.y = choqueP.y - f.vy / sp * (R + 4); f.vx = f.vy = 0; }
        else { p.x += f.vx * dt; p.y += f.vy * dt; }
        this.clampWall(p); if (this.modo === 'equipos') this.chocarCamara(p);
        for (const e of this.enemigos(p.id)) {
          if (e.esUnidad && UNIDADES[e.kind]?.invulnerable) continue;
          if (dist(e, p) > R + (e.esUnidad ? 12 : R)) continue;
          this.damage(e, f.n.dano, p, { tipo: 'fis', desde: p });
          if (e.alive && e.kind !== 'muro') this.aplicarEfecto(e, 'burn', { t: f.n.dur, dps: f.n.quema, src: p.id, k: 'patadaFenix' });
          if (e.alive && e.kind !== 'muro') this.aplicarEfecto(e, 'slow', { t: HABILIDADES.patadaFenix.lentoDur, mult: 1 - HABILIDADES.patadaFenix.lento, k: 'patadaFenix' });   // Seba (31-10)
          this.emit({ k: 'boom', x: e.x | 0, y: e.y | 0, r: 40, c: 'fuego' }); this.emit({ k: 'fuegoHit', x: e.x | 0, y: e.y | 0 });
          this.emit({ k: 'tajo', x1: f.x0 | 0, y1: f.y0 | 0, x2: p.x | 0, y2: p.y | 0, c: 'fuego' });
          delete p.fx.saltoPatada; break;
        }
        if (p.fx.saltoPatada && f.t <= dt) this.emit({ k: 'tajo', x1: f.x0 | 0, y1: f.y0 | 0, x2: p.x | 0, y2: p.y | 0, c: 'fuego' });
      }
      if (p.fx.espirituFenix) {
        const f = p.fx.espirituFenix, Rr = HABILIDADES.espirituFenix.radio;
        for (const e of this.enemigos(p.id, false)) {
          if (e.esUnidad && UNIDADES[e.kind]?.invulnerable) continue;
          if (dist(e, p) <= Rr + (e.esUnidad ? 10 : R) && this.porSegundo(f.tk || (f.tk = {}), e.id, dt)) this.damage(e, f.n.dps * (e.esUnidad && !e.enemigo ? 2 : 1), p, { tipo: 'mag', silencioso: true, tick: true, ulti: true });   // doble a invocaciones
        }
      }
      if (p.fx.embateGiro) {
        const f = p.fx.embateGiro, H = HABILIDADES.embate, e0 = H.giro - f.t;   // tiempo transcurrido
        if (e0 > 0.08 && !f.golpe) {   // avanza mientras gira en el aire
          const k = dt / (H.giro - 0.14);
          p.x += Math.cos(f.a) * H.avance * k; p.y += Math.sin(f.a) * H.avance * k;
          this.clampWall(p); this.chocarRocas(p, R); if (this.modo === 'equipos') this.chocarCamara(p);
        }
        if (e0 >= H.giro - 0.06 && !f.golpe) {
          f.golpe = true;
          const cx = p.x + Math.cos(f.a) * H.alcance, cy = p.y + Math.sin(f.a) * H.alcance;
          if (f.paso >= 3) { this.emit({ k: 'boom', x: cx | 0, y: cy | 0, r: H.radio, c: 'verde' }); this.emit({ k: 'ring', x: cx | 0, y: cy | 0, r: H.radio, c: 'oro' }); }
          this.emit({ k: 'slash', id: p.id, x: p.x | 0, y: p.y | 0, a: +f.a.toFixed(2), r: H.alcance + H.radio * 0.6, w: 2.2, c: p.colorIdx, h: f.paso >= 3 ? 'driiarPiso' : 'driiar' });
          for (const e of this.enemigos(p.id)) {
            if (e.esUnidad && UNIDADES[e.kind]?.invulnerable) continue;
            if (dist(e, { x: cx, y: cy }) > H.radio + (e.esUnidad ? 10 : R)) continue;
            this.damage(e, f.n.dano, p, { tipo: 'fis', desde: p });
            if (!e.esUnidad) f.acerto = true;
            if (f.paso >= 3 && e.alive) this.aplicarEfecto(e, 'aturdido', { t: f.n.aturde });
          }
          if (f.acerto) this.heal(p, H.cura, p);   // Seba (31-10): cada giro que acierta a un héroe cura 50
        }
      }
      if (p.fx.nephilim) this.heal(p, p.fx.nephilim.n.regen * dt, p);   // Seba (31-10): +20 de vida por segundo
      if (p.nephVida && !p.fx.nephilim) { if (p.embateCdG) { p.cd[1] = Math.max(0, p.embateCdG.cd - (this.combatTime - p.embateCdG.t)); p.embateCdG = null; } this.quitarNephilim(p); this.emit({ k: 'boom', x: p.x | 0, y: p.y | 0, r: 50, c: 'verde' }); this.emit({ k: 'poof', x: p.x | 0, y: p.y | 0 }); }
      if (HEROES[p.build?.heroe]?.pasiva === 'dueloBosque') {
        let muertos = 0;
        for (const q of this.players.values()) if (q !== p && !q.alive && this.teamOf(q.id) === this.teamOf(p.id)) muertos++;
        if (muertos) this.heal(p, 5 * muertos * dt, p);
      }
      // Vatrius: estocada en vuelo, Danza carmesí, Sed de sangre → golpe de sangre
      if (p.fx.estocadaV) {
        const f = p.fx.estocadaV, H = HABILIDADES.estocada; f.el += dt;
        let k = Math.min(1, f.el / H.vuela);
        const nx0 = f.x0 + (f.x1 - f.x0) * k, ny0 = f.y0 + (f.y1 - f.y0) * k;
        // Seba (09-11): la primera estocada se frena en el muro de Aldor; la de vuelta lo cruza
        const choqueE = !f.lento && this.cruzaRoca(p.x, p.y, nx0, ny0);
        if (choqueE) { const dd = Math.hypot(nx0 - p.x, ny0 - p.y) || 1; p.x = choqueE.x - (nx0 - p.x) / dd * (R + 4); p.y = choqueE.y - (ny0 - p.y) / dd * (R + 4); k = 1; }
        else { p.x = nx0; p.y = ny0; }
        p.kbx = p.kby = 0;
        for (const e of this.enemigos(p.id)) {
          if (f.golpes.has(e.id) || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          if (dist(e, p) > CONFIG.RADIO_JUGADOR + (e.esUnidad ? 12 : CONFIG.RADIO_JUGADOR) + 4) continue;
          f.golpes.add(e.id);
          // Seba (09-11): cada estocada cura por cada héroe enemigo alcanzado (ida 20, vuelta 10), tenga gotas o no
          if (this.damage(e, f.dano, p, { tipo: 'mag', desde: p }) > 0 && (!e.esUnidad || e.esMuneco)) this.heal(p, f.lento ? HABILIDADES.estocada.n1.cura / 2 : HABILIDADES.estocada.n1.cura, p);
          if (f.lento && e.alive && e.fx) this.aplicarEfecto(e, 'slow', { t: f.lento.lentoDur, mult: 1 - f.lento.lento, k: 'estocada' });
          this.emit({ k: 'boom', x: e.x | 0, y: e.y | 0, r: 16, c: 'sangre' });
        }
        if (k >= 1) delete p.fx.estocadaV;
      }
      if (p.vueltaVat && this.combatTime >= p.vueltaVat.hasta) p.vueltaVat = null;
      if (p.fx.danzaCarmesi) {
        const f = p.fx.danzaCarmesi, H = HABILIDADES.danzaCarmesi;
        if (f.golpe < H.golpes && this.combatTime >= f.prox) {
          // Seba (09-11): Vatrius se pega al enemigo golpeado; el siguiente golpe se busca desde donde está ese enemigo (al azar entre los héroes en rango)
          let lista = f.ult && f.ult.alive ? this.objetivosDanza(p, f.ult) : [];
          if (!lista.length) lista = this.objetivosDanza(p);
          if (!lista.length) { delete p.fx.danzaCarmesi; }
          else {
            const q = lista[Math.floor(Math.random() * lista.length)];
            const a = Math.atan2(q.y - p.y, q.x - p.x), x0 = p.x, y0 = p.y;
            p.x = q.x - Math.cos(a) * (CONFIG.RADIO_JUGADOR * 2 + 2); p.y = q.y - Math.sin(a) * (CONFIG.RADIO_JUGADOR * 2 + 2); this.clampWall(p);
            p.facing = a; p.kbx = p.kby = 0;
            for (const u of this.units) if (u.alive && u.kind === 'arenaEstepa' && u.dentro && dist(p, u) < u.r && this.teamOf(u.owner) !== this.teamOf(p.id)) u.dentro.add(p.id);   // Seba: si entra a la arena de Kazaro, no puede salir
            const gotas = this.gotasDe(q); f.ult = q;
            this.damage(q, f.n.danos[f.golpe] + f.n.porGota * gotas, p, { tipo: 'fis', ulti: true, desde: p });
            this.emit({ k: 'danzaGolpe', x: x0 | 0, y: y0 | 0, x2: p.x | 0, y2: p.y | 0, tx: q.x | 0, ty: q.y | 0, i: f.golpe });
            f.golpe++; f.prox = this.combatTime + H.cada;
            if (f.golpe >= H.golpes) f.t = 0.15;
          }
        }
      }
      if (p.fx.sedSangre && (p.fx.sedSangre.quedan <= 0 || this.combatTime >= p.fx.sedSangre.fin)) delete p.fx.sedSangre;
      // Jürgen: si la mecha llega al final con el escudo en pie, explota
      if (p.fx.mecha && this.combatTime - p.fx.mecha.inicio >= HABILIDADES.mechaCorta.dur) {
        const n = p.fx.mecha.n, H = HABILIDADES.mechaCorta; delete p.fx.mecha;
        if (p.fx.escudo && p.fx.escudo.mecha) {
          delete p.fx.escudo;
          this.emit({ k: 'dinamita', x: p.x | 0, y: p.y | 0, r: H.radio });
          for (const e of this.enemigos(p.id)) {
            if (e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
            if (Math.hypot(e.x - p.x, e.y - p.y) > H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
            this.damage(e, n.dano, p, { tipo: 'mag', desde: p });
            if (e.alive && e.fx) this.aplicarEfecto(e, 'slow', { t: n.lentoDur, mult: 1 - n.lento, k: 'mecha' });
          }
        }
      }
      if (p.fx.sacrificioOm && p.alive) this.sacrificioOmTick(p, dt);   // Om: Sacrificio
      if (this.esArgus(p) && p.alive) {   // Argus: maná que se llena solo, rayo y bola
        p.ulti = 1;   // la ulti no usa carga (usa maná)
        if (!p.fx.bolaArgus && !p.fx.rayoArgus) p.argusMana = Math.min(HABILIDADES.bolaArgus.mana, this.manaArgus(p) + HABILIDADES.bolaArgus.regen * dt);
        if (p.fx.rayoArgus) this.rayoArgusTick(p, dt);
        if (p.fx.bolaArgus) this.bolaArgusTick(p, dt);
        this.tomaManaArgus(p);
      }
      if (p.dardosBuki) this.tickBuki(p, dt);   // Buki: los dardos de sueño vencen
      if (p.yetiIdAnya || p.yetiCdAnya > 0) this.tickAnya(p, dt);
      if (p.espiritusClare > 0 || p.grimorioCdClare > 0) this.tickClare(p, dt);
      if (this.esParts && this.esParts(p)) this.tickParts(p, dt);   // Parts: engullido, escudos y desarmado
      if (p.alive && this.esMop && this.esMop(p)) this.tickMop(p, dt);   // Mop: arma y pasiva   // Clare: espíritus que salen solos   // Anya: muerte y recarga del yeti
      if (this.esHazak(p) && p.alive) this.hazakTick(p, dt);
      if (Number.isFinite(p.telaN) && p.telaN < (HABILIDADES.tejer.cargasTela || 2) && this.combatTime >= p.telaProx) {   // Arácnida: vuelve una tela
        p.telaN++; p.habCargas = p.habCargas || {}; p.habCargas.tejer = p.telaN;
        if (p.telaN < (HABILIDADES.tejer.cargasTela || 2)) p.telaProx = this.combatTime + HABILIDADES.tejer.cd;
        const sl = habilidadesDe(p.build).indexOf('tejer') + 1; if (sl > 0 && p.cd[sl] > 0.5) p.cd[sl] = 0;
      }
      if (this.esPippin(p)) this.pippinTick(p, dt);   // Pippin: cargas de la bolsa, doble y canal de la ulti   // Hazak: giro y furia
      if (p.fx.rodadaZeek) this.rodadaZeekTick(p, dt); if (p.fx.alientoZeek) this.alientoZeekTick(p, dt); if (p.fx.quemaZeek) this.quemaZeekTick(p, dt);   // Zeek: rodada y aliento
      if (p.fx.unidaNymora) this.unionNymoraTick(p, dt);   // Nymora: unión
      if (p.fx.trazoNymora) this.trazoNymoraTick(p);   // Nymora: dibuja el muro al caminar
      if (p.fx.rodadaMiller) this.rodadaMillerTick(p, dt); if (p.fx.apuntaMiller) this.apuntaMillerTick(p, dt); if (p.fx.bebeTon) this.bebeTonTick(p, dt); if (p.fx.eructoTon) this.eructoTonTick(p, dt); if (p.fx.canalTon) this.canalTonTick(p, dt);   // Miller y Ton   // Nymora: unida   // Zeek: rodada y aliento
      if (p.fx.canalArenaRonin) this.canalArenaRoninTick(p, dt); if (p.fx.tironRonin) this.tironRoninTick(p, dt); if (p.fx.canalEscudoArkion) this.canalEscudoArkionTick(p, dt); if (p.fx.canalOndaArkion) this.canalOndaArkionTick(p, dt); if (p.fx.ondaViajeArkion) this.ondaViajeArkionTick(p, dt); if (p.fx.provocadoArkion) this.provocadoArkionTick(p);   // Arkion
      if (p.fx.canalMartilloIkik) this.canalMartilloIkikTick(p, dt); if (p.fx.canalTunelIkik) this.canalTunelIkikTick(p, dt); if (p.fx.tunelIkik) this.tunelIkikTick(p, dt); if (p.fx.saltoIkik) this.saltoIkikTick(p, dt); if (p.fx.montaIkik) this.montaIkikTick(p, dt); if (p.fx.ratasIkik) this.ratasIkikTick(p, dt);   // Ikik
      if (p.fx.impulsoHamsa) { for (let i = 1; i <= 2; i++) p.cd[i] = Math.min(p.cd[i], HABILIDADES.impulsoHamsa.cdMax); } if (p.fx.avanceReuk) this.avanceReukTick(p, dt); if (p.fx.dashReuk) this.dashReukTick(p, dt); if (p.fx.canalCorteReuk) this.canalCorteReukTick(p, dt); if (p.fx.saltoReuk) this.saltoReukTick(p, dt); if (p.fx.conoReuk) this.conoReukTick(p, dt);   // Hamsa (ulti) y Reuk
      this.venenosJuice(p, dt);   // Juice: veneno del dardo (y contagio) y toxina de la pasiva
      if (this.esAzka(p) && p.bot && p.alive && p.fx.recastAzka && p.fx.recastAzka.t < HABILIDADES.iaiAzka.ventana - 0.35 && !p.fx.aturdido && !p.fx.silence) this.corteAzka(p, this.aim(p, HABILIDADES.iaiAzka.largo + 60).a, false);   // Azka (bots): usan el 2.º corte hacia su objetivo   // Pippin: cargas de la bolsa, doble y canal de la ulti   // Hazak: giro y furia
      if (HEROES[p.build?.heroe]?.pasiva === 'ritmoKaio') p.kaioT = (p.kaioT || 0) + dt;   // Kaio: reloj de la pasiva
      if (p.fx.escudoKaio && p.alive) {   // Kaio: el escudo eléctrico quema a los enemigos cercanos (2,5 cada 0,25 s)
        const E = p.fx.escudoKaio, H = HABILIDADES.energiaKaio; E.acc += dt;
        while (E.acc >= H.escudoCada) {
          E.acc -= H.escudoCada;
          for (const e of this.enemigos(p.id, false)) {
            if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
            if (dist(e, p) > H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
            this.damage(e, H.escudoDano, p, { tipo: 'mag', desde: p, sinNumero: true });
            if (Math.random() < 0.35) this.emit({ k: 'rayoKaio', x: p.x | 0, y: p.y | 0, x2: e.x | 0, y2: e.y | 0 });
          }
        }
      }
      if (HEROES[p.build?.heroe]?.pasiva === 'dosVidasBipper') p.ulti = 1;   // Bipper: la ulti no usa carga
      if (p.fx.paraguasAnn && Number.isFinite(p.input?.a)) p.fx.paraguasAnn.a = p.input.a;   // Ann: el paraguas gira hacia donde apunta
      if (p.fx.rafagaAnn) {   // Ann (r4): el paraguas gira al frente cada vez más rápido y suelta estallidos (con láseres) hacia donde apunta; cada uno daña todo el rango
        const v = p.fx.rafagaAnn, H = HABILIDADES.rafagaAnn; v.e += dt;
        p.facing = v.a;   // Seba (23-11 r6): el paraguas manda — la dirección queda fija desde el casteo hasta el final (aunque camine)
        const k = Math.min(1, v.e / H.dur), cad = H.cadIni + (H.cadFin - H.cadIni) * k;
        v.acc += cad * dt;
        while (v.acc >= 1) {
          v.acc -= 1;
          const ca = Math.cos(v.a), sa = Math.sin(v.a);
          for (const e of this.enemigos(p.id, false)) {
            if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
            const rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR, dx = e.x - p.x, dy = e.y - p.y, u = dx * ca + dy * sa, w = Math.abs(-dx * sa + dy * ca);
            if (u < H.punta - rr || u > H.largo + rr || w > H.ancho / 2 + rr) continue;   // franja desde la punta del paraguas
            if (this.muroEntre(p.id, p.x + ca * H.punta, p.y + sa * H.punta, e.x, e.y)) continue;   // Seba (25-11, V10.7): no daña a través de muros
            this.damage(e, H.golpe, p, { tipo: 'mag', desde: { x: p.x + ca * H.punta, y: p.y + sa * H.punta } });
          }
          this.emit({ k: 'estallidoAnn', x: p.x | 0, y: p.y | 0, a: +v.a.toFixed(2), n: 1 + Math.round(k * 4), r: H.largo, w: H.ancho });
        }
      }
      if (p.fx.saltoAnn) {   // Ann: salto bajo el paraguas con lluvia; al caer dispara de vuelta por el camino
        const v = p.fx.saltoAnn, H = HABILIDADES.tormentaAnn; v.e += dt; const k = Math.min(1, v.e / v.T);
        const q = { x: v.x0 + (v.x1 - v.x0) * k, y: v.y0 + (v.y1 - v.y0) * k }; this.clampWall(q); p.x = q.x; p.y = q.y; p.kbx = p.kby = 0;
        if (v.e >= v.T) {
          delete p.fx.saltoAnn;
          const dx = v.x0 - p.x, dy = v.y0 - p.y, L = Math.hypot(dx, dy);
          if (L > 10) {
            this._enUlti = true;
            this.spawnProj(p, Math.atan2(dy, dx), { vel: H.velFinal, alcance: L, radio: H.ancho / 2, dmg: H.dano, tipo: 'mag', spr: 'rayoAnn', deUlti: true });
            this._enUlti = false;
            const pr = this.projectiles[this.projectiles.length - 1]; pr.perfora = new Set();
          }
          this.emit({ k: 'aterrizaAnn', x: p.x | 0, y: p.y | 0 });
        }
      }
      if (p.fx.dashRin) {   // Rin: avance corto o salto hasta la marca / espada (la estocada ya golpeó al castear)
        const v = p.fx.dashRin; v.e += dt; const k = Math.min(1, v.e / v.T);
        const q = { x: v.x0 + (v.x1 - v.x0) * k, y: v.y0 + (v.y1 - v.y0) * k }; this.clampWall(q);
        if (!this.cruzaRoca(p.x, p.y, q.x, q.y)) { p.x = q.x; p.y = q.y; } else v.e = v.T;
        p.kbx = p.kby = 0;
        if (v.e >= v.T) {
          delete p.fx.dashRin;
          if (v.recarga) { const sl = HEROES[p.build.heroe]?.habs.indexOf('estocadaRin'); if (sl >= 0) p.cd[sl + 1] = 0.25; this.emit({ k: 'recargaRin', x: p.x | 0, y: p.y | 0 }); }   // (C) gastar una marca o saltar a una espada recarga la estocada
        }
      }
      if (p.fx.hundidoSmok && this.combatTime - p.fx.hundidoSmok.inicio >= HABILIDADES.hundidoSmok.dur) this.emergeSmok(p);   // Smok: se acabó el tiempo hundido
      if (p.fx.ocaso && p.alive) {   // Smok: Ocaso — 25/s, 50/s con Smok cerca
        const o = p.fx.ocaso, s = this.players.get(o.src);
        o.cerca = !!(s && s.alive && dist(s, p) <= HABILIDADES.ocasoSmok.cerca);   // V9.5: se manda al cliente para el indicador
        if (this.porSegundo(o.tk, 'd', dt)) { if (o.cerca) { o.tg = this.combatTime; this.damage(p, o.n.dpsCerca, s || null, { tipo: 'mag', tick: true, desde: p }); } }   // Seba (28-11, V11.7): solo daña si Smok está cerca
      }
      if (p.kiroVence && this.combatTime > p.kiroVence) { p.kiroVence = 0; p.kiroPaso = 0; const sl = HEROES[p.build.heroe]?.habs.indexOf('tajoKiro'); if (sl >= 0) p.cd[sl + 1] = HABILIDADES.tajoKiro.cd; }   // Kiro: no usó el siguiente tajo a tiempo
      if (p.fx.dashKiro) {   // Kiro: el tajo avanza a 900/s; los muros de Aldor (roca) y de Maidas lo frenan; golpea a todos los que cruza
        const v = p.fx.dashKiro, H = HABILIDADES.tajoKiro, ca = Math.cos(v.a), sa = Math.sin(v.a);
        const x0 = p.x, y0 = p.y; let x1 = p.x + ca * H.vel * dt, y1 = p.y + sa * H.vel * dt, choca = false;
        const roca = this.cruzaRoca(x0, y0, x1 + ca * CONFIG.RADIO_JUGADOR, y1 + sa * CONFIG.RADIO_JUGADOR);
        if (roca) { x1 = roca.x - ca * (CONFIG.RADIO_JUGADOR + 2); y1 = roca.y - sa * (CONFIG.RADIO_JUGADOR + 2); choca = true; }
        for (const u of this.units) {   // muro de hielo de Maidas: segmento largo 108, grosor 14
          if (!u.alive || u.kind !== 'muro' || choca) continue;
          const L = (u.largo || UNIDADES.muro.largo) / 2, fa = u.facing || 0, mx1 = u.x - Math.cos(fa) * L, my1 = u.y - Math.sin(fa) * L, mx2 = u.x + Math.cos(fa) * L, my2 = u.y + Math.sin(fa) * L;
          const bx = x1 + ca * (CONFIG.RADIO_JUGADOR + 7), by = y1 + sa * (CONFIG.RADIO_JUGADOR + 7), d = (bx - x0) * (my2 - my1) - (by - y0) * (mx2 - mx1);
          if (Math.abs(d) < 1e-6) continue;
          const t = ((mx1 - x0) * (my2 - my1) - (my1 - y0) * (mx2 - mx1)) / d, w = ((mx1 - x0) * (by - y0) - (my1 - y0) * (bx - x0)) / d;
          if (t >= 0 && t <= 1 && w >= -0.1 && w <= 1.1) { const px = x0 + (bx - x0) * t, py = y0 + (by - y0) * t; x1 = px - ca * (CONFIG.RADIO_JUGADOR + 8); y1 = py - sa * (CONFIG.RADIO_JUGADOR + 8); choca = true; }
        }
        const c = { x: x1, y: y1 }; this.clampWall(c); p.x = c.x; p.y = c.y;
        for (const e of this.enemigos(p.id, false)) {
          if (v.golpes.has(e.id) || !e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          const ex = e.x - v.ox, ey = e.y - v.oy, al = ex * ca + ey * sa, lat = Math.abs(-ex * sa + ey * ca), rr = e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR;
          const hecho = (p.x - v.ox) * ca + (p.y - v.oy) * sa;
          if (al < -rr || al > hecho + rr || lat > H.ancho / 2 + rr) continue;
          v.golpes.add(e.id);
          this.damage(e, v.n.dano, p, { tipo: 'mag', desde: p });
          if (e.alive) this.acumKiro(e, p);
          this.emit({ k: 'cortaKiro', x: e.x | 0, y: e.y | 0, a: +v.a.toFixed(2) });
        }
        if (choca) { delete p.fx.dashKiro; this.emit({ k: 'chocaKiro', x: p.x | 0, y: p.y | 0 }); }
      }
      if (p.fx.cargaGolagore) {   // Golagore: Embestida — al chocar con un enemigo o un muro, o al terminar, golpea en un radio
        const v = p.fx.cargaGolagore, H = HABILIDADES.cargaGolagore, ca = Math.cos(v.a), sa = Math.sin(v.a), R = CONFIG.RADIO_JUGADOR;
        const movio = Math.hypot(p.x - v.px, p.y - v.py), esperado = this.velocidadDe(p) * dt; v.px = p.x; v.py = p.y; v.edad += dt;
        // Seba (13-11, V7.5): rastro de fuego cada ~18 de recorrido
        v.rastro = (v.rastro || 0) + movio;
        if (v.rastro >= 18 || !v.fuegos) { v.rastro = 0; v.fuegos = (v.fuegos || 0) + 1; this.fuegoGolagore(p, p.x, p.y, v.inst || v); }
        let fin = v.edad >= H.dur || this.cruzaRoca(p.x, p.y, p.x + ca * (R + 8), p.y + sa * (R + 8)) || (v.edad > 0.15 && movio < esperado * 0.3);
        if (!fin) for (const e of this.enemigosGol(p)) {
          const rr = e.esUnidad ? 10 : R, dx = e.x - p.x, dy = e.y - p.y;
          if (Math.hypot(dx, dy) <= R + rr + 8 && dx * ca + dy * sa >= -4) { fin = true; break; }
        }
        if (fin) this.golpeEmbestida(p);
      }
      if (p.fx.saltoGol) {   // Golagore: salto pesado (sube y baja en arco; avanza parejo)
        const v = p.fx.saltoGol; v.e += dt;
        const k = Math.min(1, v.e / v.T); p.x = v.x0 + (v.x1 - v.x0) * k; p.y = v.y0 + (v.y1 - v.y0) * k; p.kbx = p.kby = 0;
        if (k >= 1) this.caeSaltoGol(p);
      }
      if (p.fx.olaMarca && p.fx.olaMarca.t <= dt * 1.5) this.lanzarOla(p, null);   // Ora: sin 2.º arrastre, la ola corre alejándose de ella
      // Legios: Carga de caballería (sube la etapa por segundo) y Por el Rey (aura que lo acompaña)
      if (p.fx.cargaLegios) {
        const c = p.fx.cargaLegios, H = HABILIDADES.cargaLegios;
        c.el = Math.min(H.dur, (c.el || 0) + dt);
        const s = this.etapaCarga(c);
        if (s !== c.etapa) { c.etapa = s; this.emit({ k: 'etapaLegios', x: p.x | 0, y: p.y | 0, s, id: p.id }); }
      }
      if (p.fx.porElRey) {
        const v = p.fx.porElRey, H = HABILIDADES.porElRey, eq = this.teamOf(p.id);
        for (const q of this.players.values()) {
          if (!q.alive || dist(q, p) > H.radio + CONFIG.RADIO_JUGADOR) continue;
          if (this.teamOf(q.id) === eq) {
            q.fx.auraRey = { t: 0.2, vel: v.n.vel, dano: v.n.dano };
            if (!v.escudados.has(q.id)) {   // Seba: un solo escudo de 50 por aliado (también Legios)
              v.escudados.add(q.id);
              const e = q.fx.escudo;
              if (e && e.v > 0) { e.v += v.n.escudo; e.max = Math.max(e.max || 0, e.v); e.t = Math.max(e.t, v.t); e.rey = true; }
              else this.aplicarEfecto(q, 'escudo', { t: v.t, v: v.n.escudo, max: v.n.escudo, de: p.id, rey: true });
            }
          } else q.fx.auraReyEnemiga = { t: 0.2, debil: v.n.debil, vulnera: v.n.vulnera };
        }
        // Seba (12-11, V6.5): cada 0,5 s cae una espada dorada donde está cada enemigo (héroes e invocaciones que se pueden dañar) dentro del radio
        v.espadaT = (v.espadaT ?? H.espadaCada) - dt;
        if (v.espadaT <= 0) {
          v.espadaT += H.espadaCada;
          for (const e of this.enemigos(p.id, false)) {
            if (!e.alive || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
            if (dist(e, p) > H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
            const c = { x: e.x, y: e.y };
            this.emit({ k: 'espadaRey', x: c.x | 0, y: c.y | 0 });
            this.zones.push({ id: this.nextId++, kind: 'nada', x: c.x, y: c.y, r: 1, t: H.espadaCae, total: H.espadaCae, owner: p.id,
              fin: () => {
                for (const q of this.enemigos(p.id, false)) {
                  if (!q.alive || q.kind === 'muro' || (q.esUnidad && UNIDADES[q.kind]?.invulnerable)) continue;
                  if (distA(q, c) > H.espadaRadio + (q.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
                  this.damage(q, v.n.espada, p, { tipo: 'mag', ulti: true, desde: c });
                  if (q.alive) this.aplicarEfecto(q, 'slow', { t: H.espadaLentoDur, mult: 1 - v.n.espadaLento, k: 'espadaRey' });
                }
              } });
          }
        }
      }
      // Zeal: Festín de sangre en cada aliado — cada segundo 8% de la vida máxima a los enemigos cercanos; al terminar, escudo del 25% de lo consumido
      if (p.fx.festinZeal) {
        const v = p.fx.festinZeal, H = HABILIDADES.festinSangre;
        if (this.combatTime >= v.prox) {
          v.prox += H.cada;
          for (const e of this.enemigos(p.id, false)) {
            if (e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || !(e.hp > 0)) continue;
            if (dist(e, p) > H.alcance + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) continue;
            const max = e.esUnidad ? e.maxHp : e.st.vidaMax, amt = Math.min(e.hp, max * v.n.pct);
            v.consumido += amt;
            this.damage(e, amt, p, { tipo: 'mag', ulti: true, pct: true, desde: p });
            this.emit({ k: 'drenaZel', x: e.x | 0, y: e.y | 0, x2: p.x | 0, y2: p.y | 0 });
          }
        }
        if (!v.hecho && v.t <= dt * 1.5) {
          v.hecho = true;
          const esc = Math.round(v.consumido * v.n.escudoFin);
          if (esc > 0) { this.sumaEscudoZel(p, esc, H.escudoDur, true); this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'ESCUDO ' + esc, id: p.id }); }
        }
      }
      // Aldor: el medidor del Temple baja 1 punto cada 0,5 s si no se llena
      if (p.medidor > 0 && !p.fx.templeAldor) p.medidor = Math.max(0, p.medidor - 2 * dt);
      // Lei: Ojo del vendaval — lento alrededor mientras levita; a los 0,5 s suelta la rueda
      if (p.fx.vendaval) {
        const v = p.fx.vendaval, H = HABILIDADES.ojoVendaval, el = this.combatTime - v.inicio;
        for (const e of this.enemigos(p.id, false)) {
          if (!e.fx || e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          if (dist(e, p) <= H.radio + (e.esUnidad ? 10 : CONFIG.RADIO_JUGADOR)) this.aplicarEfecto(e, 'slow', { t: 0.3, mult: 1 - v.n.lento, k: 'vendaval' });
        }
        if (p.bot && !v.lanzada && el >= 0.3 && this.target(p, H.radio + CONFIG.RADIO_JUGADOR)) { this._apunte = null; this.ruedaLei(p); }
        if (!v.lanzada && v.t <= dt * 1.5) { this._apunte = null; this.ruedaLei(p, true); }   // (C) si no la soltó, sale sola al final hacia el enemigo más cercano en el radio
      }
      // Fatum: Castigo sale solo a los 3 s; los bots disparan el Chaos solos (el Pozo se corta solo con el botón X o con control)
      if (p.fx.cargaCastigo && this.combatTime - p.fx.cargaCastigo.inicio >= HABILIDADES.castigo.max) this.soltarCastigo(p);
      // Vario: Polvo de estrellas — suelta nubes mientras dura; cada enemigo dentro sube de nivel cada 0,5 s (se reinicia con 0,5 s fuera)
      if (p.fx.polvo) {
        const f = p.fx.polvo, H = HABILIDADES.polvoEstrellas;
        f.prox -= dt;
        if (f.prox <= 0) { f.prox = H.cada; this.zones.push({ id: this.nextId++, kind: 'polvoNube', owner: p.id, x: p.x, y: p.y, r: H.radio, t: H.nube, total: H.nube }); }
      }
      if (HEROES[p.build?.heroe]?.habs.includes('polvoEstrellas')) {
        const H = HABILIDADES.polvoEstrellas, n = numerosHab('polvoEstrellas', 1), nubes = this.zones.filter(z => z.kind === 'polvoNube' && z.owner === p.id);
        const E = p.polvoE || (p.polvoE = new Map());
        if (nubes.length || E.size) for (const e of this.enemigos(p.id)) {
          if (e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable)) continue;
          const st = E.get(e.id) || { dentro: 0, fuera: 0, acc: 0 };
          const esta = nubes.some(z => Math.hypot(z.x - e.x, z.y - e.y) <= z.r + (e.cajaAsedio ? 12 : e.esUnidad ? 8 : R));   // la caja es más grande: el polvo la alcanza desde su borde
          if (esta) {
            st.fuera = 0; st.dentro += dt; st.acc += dt; e.enPolvo = this.combatTime;
            if (st.acc >= 0.5) {
              st.acc -= 0.5;
              const nivel = Math.max(0, Math.floor(st.dentro / 0.5) - 1);
              const dps = Math.min(n.dpsMax, n.dps0 + n.inc * nivel), lento = Math.min(n.lentoMax, n.lento0 + n.lentoInc * nivel);
              this.damage(e, dps * 0.5, p, { tipo: 'mag', desde: p, inst: p.polvoInst || p });   // cada golpe de 0,5 s es una instancia (cuenta para Acto final); para el tótem de Bambaa, todo el polvo es un lanzamiento
              if (e.alive && e.fx) this.aplicarEfecto(e, 'slow', { t: 0.6, mult: 1 - lento, k: 'polvoVario' });
            }
            E.set(e.id, st);
          } else if (E.has(e.id)) { st.fuera += dt; if (st.fuera >= 0.5) E.delete(e.id); }
        }
      }
      // Tenebris: Pozo de la maldad (lo sigue bajo los pies)
      if (p.fx.pozo) {
        const f = p.fx.pozo, Rp = HABILIDADES.pozoMaldad.radio;
        for (const e of this.enemigos(p.id, false)) {
          if (e.kind === 'muro' || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || dist(e, p) > Rp + (e.esUnidad ? 10 : R)) continue;
          if (this.porSegundo(f.tk || (f.tk = {}), e.id, dt)) this.damage(e, f.n.dps, p, { tipo: 'mag', silencioso: true, tick: true, ulti: true });
          if (e.alive) this.aplicarEfecto(e, 'slow', { t: 0.25, mult: 1 - f.n.lento, k: 'pozo' });
        }
      }
      // Tek'Tal: la cadena del Grillete trae a su presa
      if (p.fx.encadenado) {
        const f = p.fx.encadenado, tk = this.players.get(f.de);
        if (!tk || !tk.alive || !tk.fx.encadenando) delete p.fx.encadenado;
        else if (!p.fx.jetpack && !p.fx.saltoLanza) {
          const dx = tk.x - p.x, dy = tk.y - p.y, d = Math.hypot(dx, dy) || 1, cerca = R * 2 + 4;
          if (d > cerca) { const paso = Math.min(d - cerca, HABILIDADES.grillete.tiron * dt); p.x += dx / d * paso; p.y += dy / d * paso; }
        }
      }
      if (p.fx.encadenando) {
        const q = this.players.get(p.fx.encadenando.presa);
        if (!q || !q.alive || !q.fx.encadenado) delete p.fx.encadenando;
      }

      // Mayhem: daño por contacto
      if (p.fx.mayhem) {
        const f = p.fx.mayhem;
        for (const e of this.enemigos(p.id, false)) {
          if (dist(e, p) > R * 2 + 6) continue;
          const ult = f.golpes[e.id];
          if (ult !== undefined && this.combatTime - ult < f.n.cada) continue;   // Seba (28-10): cada 0,5 s (antes 2 s)
          f.golpes[e.id] = this.combatTime;
          this.damage(e, f.n.dano, p, { tipo: 'mag', ulti: true });
          if (e.alive) this.aplicarEfecto(e, 'slow', { t: f.n.cada, mult: 1 - f.n.lento, k: 'mayhem' });   // Seba (28-10): lento 10% por 0,5 s
          // Seba (31-10): el golpe ya no empuja (los cuerpos sí siguen chocando); aturde 0,3 s, máximo 1 aturdimiento por segundo a cada enemigo
          const st = f.stuns || (f.stuns = {});
          if (e.alive && (st[e.id] === undefined || this.combatTime - st[e.id] >= f.n.stunCada)) { st[e.id] = this.combatTime; this.aplicarEfecto(e, 'aturdido', { t: f.n.aturde }); }
          this.emit({ k: 'boom', x: e.x | 0, y: e.y | 0, r: 30, c: 'piedra' });
        }
      }

      // Trelgon: Mazazos (un golpe al suelo por segundo, la zona lo sigue)
      if (p.fx.mazazos) {
        const f = p.fx.mazazos, H = HABILIDADES.mazazos;
        f.prox -= dt;
        if (f.prox <= 0 && f.restan > 0) {
          f.prox += f.n.cada; f.restan--;
          this.emit({ k: 'mazazo', x: p.x | 0, y: p.y | 0, r: H.radio });
          for (const e of this.enemigos(p.id, false)) {
            if (e.kind === 'cucko' || dist(e, p) > H.radio + (e.esUnidad ? 10 : R)) continue;
            this.damage(e, f.n.dano, p, { tipo: 'mag' });
            if (e.alive && !(e.esUnidad && UNIDADES[e.kind]?.invulnerable)) this.aplicarEfecto(e, 'aturdido', { t: f.n.aturde });
          }
        }
      }
      // Trelgon: Sobrecrecimiento (raíces a quien se queda cerca más de 2 s)
      if (p.fx.sobre) {
        const f = p.fx.sobre, H = HABILIDADES.sobrecrecimiento;
        for (const q of [...this.players.values(), ...this.units.filter(u => u.alive && u.kind === 'golem')]) {   // Seba (05-11): todos los aturdimientos afectan al gólem
          if (q === p || !q.alive || this.teamOf(q.esUnidad ? q.owner : q.id) === this.teamOf(p.id)) continue;
          if (dist(q, p) > H.radio + R) { f.raiz[q.id] = 0; continue; }
          if (q.fx.aturdido) continue;   // cuenta de nuevo cuando se suelta
          f.raiz[q.id] = (f.raiz[q.id] || 0) + dt;
          if (f.raiz[q.id] >= f.n.raiz) {
            f.raiz[q.id] = 0;
            this.aplicarEfecto(q, 'aturdido', { t: f.n.aturde });
            this.emit({ k: 'raiz', x: q.x | 0, y: q.y | 0 });
          } else if (f.raiz[q.id] >= f.n.raiz * 0.4) {
            this.aplicarEfecto(q, 'enraizando', { t: 0.12 });
          }
        }
      }

      // Camuflaje (todos): bajo un árbol eres invisible, salvo que ataques o un enemigo esté bajo el mismo árbol
      p.revelado = Math.max(0, (p.revelado || 0) - dt);
      let oculto = this.bajoArbol(p) && p.revelado <= 0;
      if (oculto) for (const q of this.players.values()) if (q.alive && q !== p && dist(q, p) < CONFIG.RADIO_COPA) { oculto = false; break; }
      if (p.fx.expuesto) oculto = false;   // pisando la tela de Aracnida
      p.hidden = oculto && !p.capaRonin;   // Ronin: en la arena no hay árboles

      // Acciones
      if (p.input.atk && p.cd[0] <= 0 && p.cargas >= 1 && !p.fx.mayhem && !p.fx.aturdido && !canalizando(p.fx) && !p.fx.canalLluvia && !p.fx.jetpack && !p.fx.renacer && !p.fx.decimar && !p.fx.saltoLanza && !p.fx.rafagaGaia && !p.fx.rafagaShai) this.basicAttack(p);   // bots
      // Jugadores: un disparo por toque o clic; si llega durante la cadencia, se guarda un instante
      if (p.input.cx !== undefined && p.input.cx !== p.seenCx) { p.seenCx = p.input.cx; this.cancelarCanal(p); }
      if (p.input.d !== undefined && p.input.d !== p.seenD) { p.seenD = p.input.d; p.disparo = { a: p.input.da, d: p.input.dd, t: 0.4 }; }
      if (p.disparo) {
        p.disparo.t -= dt;
        if (p.disparo.t <= 0 || p.fx.mayhem || p.fx.aturdido || canalizando(p.fx) || p.fx.canalLluvia || p.fx.jetpack || p.fx.renacer || p.fx.decimar || p.fx.saltoLanza) p.disparo = null;
        else if (p.cd[0] <= 0 && p.cargas >= 1 && !p.fx.rafagaGaia && !p.fx.rafagaShai) { this.basicAttack(p, p.disparo.a, p.disparo.d); p.disparo = null; }
        else if (p.cargas < 1 && p.cd[0] <= 0) { this.emit({ k: 'txt', x: p.x | 0, y: p.y | 0, s: 'SIN CARGAS', id: p.id }); p.disparo = null; }
      }
      for (let s = 0; s < 3; s++) {
        const seq = p.input.s[s];
        if (seq !== p.seen[s]) { p.seen[s] = seq; this.castAbility(p, s, { a: p.input.sa ? p.input.sa[s] : null, d: p.input.sd ? p.input.sd[s] : null }); }
      }
      if (p.input.s[3] !== undefined && p.input.s[3] !== p.seen[3]) { p.seen[3] = p.input.s[3]; if (this.esHenrik(p)) this.portalHenrik(p, { a: p.input.sa ? p.input.sa[3] : null, d: p.input.sd ? p.input.sd[3] : null }); }   // Henrik: botón 4 (portales)
    }

    // Separación entre jugadores
    for (let i = 0; i < alive.length; i++) for (let j = i + 1; j < alive.length; j++) {
      const a = alive[i], b = alive[j];
      if (!a.alive || !b.alive) continue;
      if ((a.fx && (a.fx.dashKiro || a.fx.tornadoKiro)) || (b.fx && (b.fx.dashKiro || b.fx.tornadoKiro))) continue;   // Kiro: el tajo atraviesa cuerpos; el tornado lleva a los atrapados juntos
      if ((a.fx && a.fx.bolaArgus) || (b.fx && b.fx.bolaArgus)) continue;   // Argus: la bola atraviesa los cuerpos
      if ((a.fx && (a.fx.engullidoParts || a.fx.divParts)) || (b.fx && (b.fx.engullidoParts || b.fx.divParts))) continue;   // Parts (Seba 22-12): el tragado va adentro y no empuja (hacía correr a Parts); desarmado tampoco tiene cuerpo
      if ((a.fx && a.fx.unidaNymora) || (b.fx && b.fx.unidaNymora)) continue;   // Nymora unida: va pegada al héroe sin empujarlo (Seba 01-12: hacía correr al unido)
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d > 0 && d < R * 2) {
        const push = (R * 2 - d) / 2;
        a.x -= dx / d * push; a.y -= dy / d * push;
        b.x += dx / d * push; b.y += dy / d * push;
      }
    }

    this.updateUnits(dt);

    // Proyectiles
    for (const pr of this.projectiles) {
      if (!pr.mojado && !pr.deUlti) this.mojaBurbuja(pr);   // Ora: burbuja enemiga (todos los proyectiles que no son de ultis, también los abanicos de Lei)
      // Lei: rueda del Ojo del vendaval — avanza hasta su alcance (125 a cada enemigo que alcanza) y queda girando 5 s (25 por segundo a quien siga dentro)
      if (pr.rueda) {
        const W = pr.rueda, H = HABILIDADES.ojoVendaval, own = this.players.get(pr.owner);
        const enRueda = (e) => !(e.esUnidad && UNIDADES[e.kind]?.invulnerable) && e.kind !== 'muro' && distA(e, pr) <= pr.radio + (e.esUnidad ? 10 : R);
        if (W.d < W.max) {
          W.d = Math.min(W.max, W.d + H.vel * dt);
          pr.x = W.ox + Math.cos(W.a) * W.d; pr.y = W.oy + Math.sin(W.a) * W.d;
          for (const e of this.enemigos(pr.owner, false)) {
            if (W.golpes.has(e.id) || !enRueda(e)) continue;
            W.golpes.add(e.id);
            this.damage(e, W.n.dano, own || null, { tipo: 'mag', ulti: true, desde: pr }); this.lentoRueda(e);
            this.emit({ k: 'boom', x: e.x | 0, y: e.y | 0, r: 22, c: 'rayo' });
          }
          if (W.d >= W.max) { pr.vx = 0; pr.vy = 0; }
        } else {
          W.t += dt; W.tick += dt;
          if (W.tick >= H.tick) {
            W.tick -= H.tick;
            for (const e of this.enemigos(pr.owner, false)) if (enRueda(e)) { this.damage(e, W.n.dps * H.tick, own || null, { tipo: 'mag', ulti: true, desde: pr }); this.lentoRueda(e); }
          }
          if (W.t >= H.giro) pr.dead = true;
        }
        continue;
      }
      // Lei: abanico en curva — sale por su lado, llega a la punta (donde se cruza con el otro) y vuelve por el camino del otro
      if (pr.abanico) {
        const A = pr.abanico, H = HABILIDADES.abanicosCruzados;
        A.t += dt;
        const ida = A.t < H.ida, u = ida ? A.t / H.ida : Math.min(1, (A.t - H.ida) / H.vuelta);
        // Seba (09-11): la distancia se apunta (hasta el alcance) y a la vuelta los abanicos van hasta donde esté Lei, como la ulti de Shai
        const L = A.comun.L || H.alcance, esc = L / H.alcance, ca = Math.cos(A.a), sa = Math.sin(A.a);
        const tx = A.ox + ca * L, ty = A.oy + sa * L;
        const lei = this.players.get(pr.owner), fx2 = ida || !lei || !lei.alive ? A.ox : lei.x, fy2 = ida || !lei || !lei.alive ? A.oy : lei.y;
        // curva cuadrática: O → C → T (ida) y T → C' → Lei (vuelta); el control va de costado respecto al tramo
        const [p0x, p0y, p2x, p2y] = ida ? [A.ox, A.oy, tx, ty] : [tx, ty, fx2, fy2];
        const dx = p2x - p0x, dy = p2y - p0y, dl = Math.hypot(dx, dy) || 1, W = 2 * H.curva * esc * (ida ? A.lado : A.lado) * (ida ? 1 : 1);
        const cx = (p0x + p2x) / 2 - dy / dl * W * (ida ? 1 : 1), cy = (p0y + p2y) / 2 + dx / dl * W * (ida ? 1 : 1);
        const nx = (1 - u) * (1 - u) * p0x + 2 * u * (1 - u) * cx + u * u * p2x, ny = (1 - u) * (1 - u) * p0y + 2 * u * (1 - u) * cy + u * u * p2y;
        const frenaA = this.frenaMuroAldor(pr, nx, ny);
        if (frenaA) { pr.dead = true; this.emit({ k: 'boom', x: frenaA.x | 0, y: frenaA.y | 0, r: 10, c: 'piedra' }); continue; }
        if (!pr.deUlti && this.muroEnemigoEn(pr)) { pr.dead = true; this.emit({ k: 'block', x: pr.x | 0, y: pr.y | 0 }); continue; }   // V10.7: también el muro de Maidas
        pr.vx = nx - pr.x; pr.vy = ny - pr.y; pr.x = nx; pr.y = ny;
        const own = this.players.get(pr.owner), set = ida ? A.ida : A.vuelta;
        for (const e of this.enemigos(pr.owner, false)) {
          if (set.has(e.id) || (A.comun.golpes[e.id] || 0) >= 2) continue;
          if (e.esUnidad && UNIDADES[e.kind]?.invulnerable) continue;
          if (distA(e, pr) > pr.radio + (e.esUnidad ? 12 : R)) continue;
          set.add(e.id); A.comun.golpes[e.id] = (A.comun.golpes[e.id] || 0) + 1;
          this.damage(e, pr.dmg, own || null, { tipo: 'mag', desde: pr });
          this.emit({ k: 'boom', x: e.x | 0, y: e.y | 0, r: 16, c: 'rayo' });
        }
        if (!ida && u >= 1) pr.dead = true;
        continue;
      }
      // Shai: daga que vuelve — persigue a Shai, daña una vez a cada enemigo que cruza y desaparece al llegar
      if (pr.vuelve) {
        const own = this.players.get(pr.owner), V = pr.vuelve;
        V.t += dt;
        if (!own || !own.alive || V.t > 3) { pr.dead = true; continue; }
        const dx = own.x - pr.x, dy = own.y - pr.y, d = Math.hypot(dx, dy) || 1, v = Math.hypot(pr.vx, pr.vy);
        pr.vx = dx / d * v; pr.vy = dy / d * v;
        const paso = Math.min(d, v * dt);
        pr.x += dx / d * paso; pr.y += dy / d * paso;
        if (!pr.deUlti && (this.muroEnemigoEn(pr) || this.frenaMuroAldor(pr, pr.x, pr.y))) { pr.dead = true; this.emit({ k: 'block', x: pr.x | 0, y: pr.y | 0 }); continue; }   // Seba (05-11 / 25-11): los muros de Maidas y Aldor las frenan
        for (const e of this.enemigos(pr.owner, false)) {
          if (V.golpes.has(e.id) || dist(e, pr) > pr.radio + (e.esUnidad ? 10 : R)) continue;
          V.golpes.add(e.id);
          this.damage(e, pr.dmg, own, { tipo: 'mag', ulti: true, desde: pr });
        }
        if (d <= paso + 4) pr.dead = true;
        continue;
      }
      const step = Math.hypot(pr.vx, pr.vy) * dt;
      const frena = this.frenaMuroAldor(pr, pr.x + pr.vx * dt, pr.y + pr.vy * dt);   // Aldor: su muro frena los proyectiles
      if (this.paraguasBloquea(pr)) { pr.dead = true; this.emit({ k: 'paraguasBloquea', x: pr.x | 0, y: pr.y | 0 }); continue; }   // Ann: el paraguas abierto
      if (frena) {
        pr.dead = true;
        if (pr.efecto === 'pulso') {   // Seba (09-11): el orbe de Maidas estalla en el muro; los del otro lado no reciben la explosión
          const sp = Math.hypot(pr.vx, pr.vy) || 1; pr.x = frena.x - pr.vx / sp * 4; pr.y = frena.y - pr.vy / sp * 4; pr.ladoMuro = true; this.impacto(pr, null);
        } else this.emit({ k: 'boom', x: frena.x | 0, y: frena.y | 0, r: 10, c: 'piedra' });
        continue;
      }
      if (!pr.deUlti) {   // Seba (25-11, V10.7): el muro de Maidas frena todo proyectil que no sea de ulti (y recibe el golpe)
        const m = this.muroEnemigoEn(pr);
        if (m) { pr.dead = true; const own = this.players.get(pr.owner); if (own && pr.dmg > 0) this.damage(m, pr.dmg, own, { tipo: pr.tipo || 'mag', desde: pr }); this.emit({ k: 'block', x: pr.x | 0, y: pr.y | 0 }); continue; }
      }
      if (pr.misil) { this.misilBipper(pr, dt); continue; }   // Bipper: misil buscador (V10.6: después del muro de Aldor, que también lo frena)
      pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.left -= step;
      if (pr.spr === 'mariposaNymora') this.mariposaNymoraCura(pr);   // Nymora: la mariposa cura a los aliados que atraviesa
      let hit = null;
      if (pr.efecto === 'pulso') {
        // Seba (05-11): el orbe también quema a los enemigos que alcanza en su trayecto; un muro enemigo lo hace estallar ahí
        const own = this.players.get(pr.owner), T = pr.tocados || (pr.tocados = new Set());
        if (own) for (const e of this.enemigos(pr.owner, false)) {
          if (T.has(e.id) || (e.esUnidad && UNIDADES[e.kind]?.invulnerable) || distA(e, pr) > pr.radio + (e.esUnidad ? 10 : R)) continue;
          T.add(e.id); this.golpePulso(pr, e, own); this.emit({ k: 'boom', x: e.x | 0, y: e.y | 0, r: 14 });
        }
        if (this.muroEnemigoEn(pr)) pr.left = 0;
      }
      if (pr.perfora) {   // Fatum (Seba 05-11): el Castigo atraviesa — daña una vez a cada enemigo que toca hasta su alcance máximo
        for (const q of this.enemigos(pr.owner)) {
          if (pr.perfora.has(q.id)) continue;
          const rq = q.esUnidad ? (q.kind === 'muro' ? UNIDADES.muro.grosor / 2 : q.kind === 'cucko' ? 26 : q.kind === 'golem' ? 22 : 16) : R;
          if (distA(q, pr) > rq + pr.radio) continue;
          if (q.kind === 'muro') { if (pr.deUlti) continue; hit = q; break; }
          pr.perfora.add(q.id); this.impacto(pr, q);
          this.emit({ k: 'boom', x: q.x | 0, y: q.y | 0, r: 18, c: 'espectro' });
        }
      } else if (!pr.atraviesa) {
        const lista = pr.soloJugadores ? this.jugadoresEnemigos(pr.owner) : this.enemigos(pr.owner);
        for (const q of lista) {
          const rq = q.esUnidad ? (q.kind === 'muro' ? UNIDADES.muro.grosor / 2 : q.kind === 'cucko' ? 26 : q.kind === 'golem' ? 22 : 16) : R;
          if (distA(q, pr) <= rq + pr.radio) {
            if (pr.deUlti && q.kind === 'muro') continue;   // V10.7: lo de ulti atraviesa el muro de Maidas
            if (this.frenaMuroAldor(pr, q.x, q.y)) continue;   // Seba (10-11, V5.7): quien está pegado detrás del muro de Aldor no recibe el golpe a través de la roca
            hit = q; break;
          }
        }
        // Seba (05-11): el Muro de hielo frena todos los proyectiles enemigos (también los que solo buscan héroes: corazones de Vario, Tiro del bosque...)
        if (!hit && pr.soloJugadores) { const m = this.muroEnemigoEn(pr); if (m) { pr.dead = true; const own = this.players.get(pr.owner); if (own && pr.dmg > 0) this.damage(m, pr.dmg, own, { tipo: pr.tipo || 'mag', desde: pr }); this.emit({ k: 'block', x: pr.x | 0, y: pr.y | 0 }); continue; } }
      }
      if (hit && !hit.esUnidad && hit.fx && hit.fx.parryReuk) { pr.dead = true; this.parryReukBloquea(hit, pr); continue; }   // Reuk: Desvío bloquea el proyectil
      const fuera = Math.hypot(pr.x, pr.y) > CONFIG.RADIO_ARENA || (this.modo === 'equipos' && this.enMuroCamara(pr.x, pr.y, pr.radio));
      if (hit || pr.left <= 0 || fuera) {
        pr.dead = true;
        if (hit || pr.efecto === 'pulso' || pr.efecto === 'dagaUlti') this.impacto(pr, hit);
      }
    }
    this.projectiles = this.projectiles.filter(p => !p.dead);

    // Círculo central (PvP): un equipo solo dentro por 5 s llena la ulti de todo su equipo
    if (this.modo === 'equipos' && this.objetivos) this.updateObjetivos(dt);
    if (this.cm) this.updateCumbre(dt);
    if (this.sa) this.updateSantuario(dt);
    if (this.as) this.updateAsedio(dt);
    if (this.portalesH && this.portalesH.length) this.updatePortalesHenrik(dt);   // Henrik: portales
    if (this.vc) this.updateVolcan(dt);
    // Avisos y bombas en el aire (en PvE los maneja updateEnemigos)
    const muroNy = this.hayMuroNymora();
    this.pantallaNymora(muroNy);   // Nymora: lo que se lanza o aparece al otro lado de su muro (parábolas, golpes desde arriba) no llega
    for (const z of this.zones) {
      z.t -= dt;
      if (z.sigue) { z.x = z.sigue.x; z.y = z.sigue.y; }
      const zx = z.x, zy = z.y;
      if (z.tick && !z.done) z.tick(z, dt);
      if (muroNy && !z.done && z.kind !== 'muroNymora' && z.kind !== 'copiaMaya' && !z.sigue && Number.isFinite(zx) && (z.x !== zx || z.y !== zy)) {   // Nymora (Seba 01-12): lo que viaja (proyectiles-zona de ultis incluidos) se frena en su muro
        const c = this.cruzaMuroNymora(zx, zy, z.x, z.y);
        if (c) { z.x = c.x; z.y = c.y; z.t = 0; this.emit({ k: 'frenaMuroNymora', x: c.x | 0, y: c.y | 0 }); }
      }
      if (z.t <= 0 && !z.done) { z.done = true; if (z.fin) z.fin(z); }
    }
    this.zones = this.zones.filter(z => !z.done);
    this.saltosMuroNymora();   // Nymora: nadie cruza su muro, tampoco saltando o teletransportándose

    // Tormenta (solo PvP)
    if (this.modo === 'pve') {
      this.updateEnemigos(dt);
      for (const p of this.players.values()) this.vaciarNumeros(p, dt);
      for (const u of this.units) this.vaciarNumeros(u, dt);
      this.updatePve(dt);
      return;
    }
    for (const p of this.players.values()) {
      if (p.alive && Math.hypot(p.x, p.y) > this.arenaR) { p.hidden = false; this.damage(p, CONFIG.DANO_TORMENTA * dt, null, { tipo: 'puro', silencioso: true }); }
    }
    for (const p of this.players.values()) this.vaciarNumeros(p, dt);
    for (const u of this.units) this.vaciarNumeros(u, dt);

    if (this.modo === 'equipos') {
      if (this.objGanador || (this.combatTime >= this.tiempoRonda() && !this.sa && !this.as)) this.endRoundEquipos();   // Santuario: el tope lo resuelve updateSantuario (muerte súbita)
      return;
    }
    if (this.modo === 'entreno') return;   // la arena no termina sola
    const vivos = [...this.players.values()].filter(p => p.alive).length;
    if (vivos <= 1 || this.combatTime >= this.tiempoRonda()) this.endRound();
  }

  // Objetivos: cerrados los primeros 25 s. Un equipo solo dentro por 5 s lo captura (el rival lo puede robar).
  // El equipo que tiene los dos a la vez gana la ronda.
  updateObjetivos(dt) {
    const O = CONFIG.OBJETIVOS;
    this.updateCucko(dt);
    if (!this.objetivos || this.combatTime < O.apertura) return;
    if (!this.objAbiertos) { this.objAbiertos = true; this.emit({ k: 'anuncio', s: '¡CÍRCULOS ABIERTOS!' }); }
    const NOM = { A: 'AZUL', B: 'ROJO' };
    for (const o of this.objetivos) {
      const dentro = new Set();
      for (const p of this.players.values()) if (p.alive && !p.capaRonin && !this.fueraDeJuego(p) && Math.hypot(p.x - o.x, p.y - o.y) < O.r + CONFIG.RADIO_JUGADOR * 0.5) dentro.add(this.teamOf(p.id));
      o.disputado = dentro.size > 1;
      if (dentro.size === 1) {
        const eq = [...dentro][0];
        // Seba (05-11, V5.0): los dos círculos empiezan libres; cualquier equipo puede tomar cualquiera (y robárselo al otro)
        const nada = o.dueno === eq;
        if (nada) { o.prog = 0; o.equipo = null; continue; }
        if (o.equipo !== eq) { o.equipo = eq; o.prog = 0; }
        o.prog += dt;
        if (o.prog >= O.captura) {
          const robo = o.dueno && o.dueno !== eq;
          o.dueno = eq; o.prog = 0; o.equipo = null;
          this.emit({ k: 'anuncio', s: `${NOM[eq]} ${robo ? 'ROBA' : 'TOMA'} EL CÍRCULO ${o.lado === 'N' ? 'NORTE' : 'SUR'}` });
          this.emit({ k: 'ring', x: o.x, y: o.y, r: O.r, c: eq === 'A' ? 'acero' : 'grito' });
        }
      } else if (dentro.size === 0) {
        o.prog = Math.max(0, o.prog - dt * 0.5);
        if (o.prog === 0) o.equipo = null;
      }
    }
    // Victoria (Seba 05-11, V5.0): los dos círculos tomados por tu equipo + 10 kills (30 en 3v3), al mismo tiempo
    for (const eq of ['A', 'B']) {
      if (this.objetivos.every(o => o.dueno === eq) && this.marcador[eq] >= this.killsMeta()) { this.objGanador = eq; break; }
    }
  }

  // ---------------------------------------------------------------- The Cucko
  // Muro de la cámara: anillo de radio C.camara con una abertura hacia el norte (±abertura grados)
  enMuroCamara(x, y, rad = 0) {
    if (!CONFIG.CUCKO.activo) return false;   // Seba (05-11, V4.7): sin The Cucko ni su cámara
    const C = CONFIG.CUCKO, dx = x - C.x, dy = y - C.y, d = Math.hypot(dx, dy);
    if (Math.abs(d - C.camara) > 7 + rad) return false;
    return angDiff(Math.atan2(dy, dx), -Math.PI / 2) > C.abertura * Math.PI / 180;
  }
  chocarCamara(p) {
    if (p.capaRonin) return;   // Ronin: en la arena no hay muros del mapa
    const C = CONFIG.CUCKO, R = CONFIG.RADIO_JUGADOR;
    if (!this.enMuroCamara(p.x, p.y, R)) return;
    const dx = p.x - C.x, dy = p.y - C.y, d = Math.hypot(dx, dy) || 1;
    const nd = d < C.camara ? C.camara - 7 - R : C.camara + 7 + R;
    p.x = C.x + dx / d * nd; p.y = C.y + dy / d * nd;
  }
  updateCucko(dt) {
    if (!CONFIG.CUCKO.activo) { this.cucko = null; return; }   // Seba (05-11, V4.7): The Cucko quitado del mapa
    const C = CONFIG.CUCKO;
    let u = this.cucko;
    if (!u || !u.alive) {
      this.cucko = null;
      this.cuckoT -= dt;
      if (this.cuckoT <= 0) {
        u = this.cucko = { id: this.nextId++, kind: 'cucko', owner: 'N', esUnidad: true, alive: true, x: C.x, y: C.y + 20, hp: C.vida, maxHp: C.vida,
          cd: 1.5, t: 0, dur: 0, facing: -Math.PI / 2, fx: {}, kbx: 0, kby: 0, solo: 0 };
        this.units.push(u);
        this.emit({ k: 'anuncio', s: '¡THE CUCKO DESPERTÓ!' });
        this.emit({ k: 'boom', x: C.x, y: C.y, r: 60, c: 'piedra' });
      }
      return;
    }
    if (u.fx.aturdido) return;
    // Objetivo: el jugador vivo más cercano dentro de su territorio
    let obj = null, best = 1e9;
    for (const p of this.players.values()) {
      if (!p.alive || p.hidden || p.fx.invisible) continue;
      const dc = Math.hypot(p.x - C.x, p.y - C.y);
      if (dc > C.alcance) continue;
      const d = dist(p, u);
      if (d < best) { best = d; obj = p; }
    }
    // Sin nadie cerca: vuelve al centro y se cura
    if (!obj) {
      u.solo += dt;
      if (u.solo > 4) u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.1 * dt);
      const dx = C.x - u.x, dy = C.y + 20 - u.y, d = Math.hypot(dx, dy);
      if (d > 4) { u.x += dx / d * C.vel * dt; u.y += dy / d * C.vel * dt; u.facing = Math.atan2(dy, dx); }
      return;
    }
    u.solo = 0;
    u.facing = Math.atan2(obj.y - u.y, obj.x - u.x);
    if (best > 50) {
      u.x += Math.cos(u.facing) * C.vel * dt; u.y += Math.sin(u.facing) * C.vel * dt;
      const dx = u.x - C.x, dy = u.y - C.y, d = Math.hypot(dx, dy), lim = C.camara - 30;
      if (d > lim) { u.x = C.x + dx / d * lim; u.y = C.y + dy / d * lim; }
    }
    u.cd -= dt;
    if (u.cd <= 0) {
      u.cd = C.cd;
      // Picotazo: aviso en el suelo donde está el objetivo, golpea a todos los que sigan dentro
      const zx = obj.x, zy = obj.y;
      u.carga = C.aviso;
      this.zones.push({ id: this.nextId++, kind: 'circulo', x: zx, y: zy, r: C.area, t: C.aviso, total: C.aviso,
        fin: () => {
          u.carga = 0;
          if (!u.alive) return;
          this.emit({ k: 'boom', x: zx | 0, y: zy | 0, r: C.area, c: 'piedra' });
          for (const p of this.players.values()) if (p.alive && Math.hypot(p.x - zx, p.y - zy) < C.area + CONFIG.RADIO_JUGADOR * 0.5) {
            this.damage(p, C.dano, u, { tipo: 'fis' });
            this.knock(p, zx, zy, 160);
          }
        } });
    }
    if (u.carga > 0) u.carga -= dt;
  }
  alMatarCucko(u, killer) {
    const C = CONFIG.CUCKO;
    this.cucko = null; this.cuckoT = C.reaparece;
    this.emit({ k: 'boom', x: u.x | 0, y: u.y | 0, r: 80, c: 'oro' });
    if (!killer) { this.emit({ k: 'anuncio', s: 'THE CUCKO CAYÓ' }); return; }
    const eq = this.teamOf(killer.id);
    this.emit({ k: 'anuncio', s: `${eq === 'A' ? 'AZUL' : 'ROJO'} DERROTÓ A THE CUCKO` });
    for (const p of this.players.values()) if (p.alive && this.teamOf(p.id) === eq) {
      this.aplicarEfecto(p, 'cucko', { t: C.buff.dur });
      this.emit({ k: 'ring', x: p.x | 0, y: p.y | 0, r: 40, c: 'oro' });
    }
  }

  tiempoRonda() { return this.modo === 'entreno' ? 99999 : this.mapa === 'cumbre' ? CONFIG.CUMBRE.duracion : this.mapa === 'santuario' ? CONFIG.SANTUARIO.duracion : esAsedio(this.mapa) ? CONFIG.ASEDIO.duracion : this.modo === 'equipos' ? CONFIG.OBJETIVOS.duracionRonda : CONFIG.TIEMPO_COMBATE; }

  colorDeEquipo(eq) {
    if (eq === null || eq === undefined) return -1;
    if (this.modo === 'equipos') return eq === 'A' ? 1 : 0;
    const p = this.players.get(eq);
    return p ? p.colorIdx : -1;
  }

  // 1v1 / 2v2: una sola partida. Termina por objetivo (círculo rival + 10 kills) o por el tope de tiempo.
  endRoundEquipos() {
    let ganador = this.objGanador;
    if (!ganador && this.cm) ganador = this.cmGanadorFinal();   // Cumbre: al tope gana el medidor más lleno
    if (!ganador && !this.cm) ganador = this.marcador.A > this.marcador.B ? 'A' : this.marcador.B > this.marcador.A ? 'B' : null;
    this.objAbiertos = false;
    const list = [...this.players.values()].sort((p, q) => (this.teamOf(p.id) === ganador ? -1 : 0) - (this.teamOf(q.id) === ganador ? -1 : 0) || (q.dmgRound || 0) - (p.dmgRound || 0))
      .map((p, i) => ({ id: p.id, place: i + 1, equipo: this.teamOf(p.id), kills: p.killsRound || 0, muertes: p.muertes || 0, dmg: Math.round(p.dmgRound || 0), cura: Math.round(p.curaHecha || 0), lost: 0 }));
    this.results = { round: this.round, list, ganador, marcador: { ...this.marcador }, meta: this.killsMeta(), porObjetivos: !!this.objGanador, motivo: this.sa ? this.sa.motivo : this.as ? this.as.motivo : null };
    this.resumenFinal = list;
    for (const p of this.players.values()) { p.alive = false; p.hidden = false; }
    this.projectiles = []; this.units = []; this.gotasAnn = []; this.zones = []; this.cucko = null;
    this.equipoGanador = ganador || 'empate';
    for (const p of this.players.values()) if (this.teamOf(p.id) !== this.equipoGanador) p.lives = 0;
    this.phase = 'results';
    this.timer = CONFIG.TIEMPO_RESULTADOS;
    this.metaDirty = true;
  }

  endRound() {
    const part = [...this.players.values()].filter(p => p.alive || this.deathOrder.includes(p.id));
    const vivos = part.filter(p => p.alive).sort((a, b) => b.hp / b.st.vidaMax - a.hp / a.st.vidaMax);
    const muertos = this.deathOrder.slice().reverse().map(id => this.players.get(id)).filter(Boolean);
    const ranking = [...vivos, ...muertos];
    const n = Math.max(2, Math.min(4, this.startingCount || ranking.length));
    const vidT = CONFIG.VIDAS_PERDIDAS_POR_POSICION[n];
    const topDano = Math.max(0, ...ranking.map(p => p.dmgRound || 0));
    this.results = {
      round: this.round,
      list: ranking.map((p, i) => {
        const idx = Math.min(i, vidT.length - 1);
        const lost = p.connected ? Math.min(p.lives, vidT[idx]) : 0;
        p.lives -= lost;
        if (p.lives > 0) p.puntos += CONFIG.PUNTOS_POR_RONDA;
        const esTop = topDano > 0 && Math.abs((p.dmgRound || 0) - topDano) < 0.001;
        return { id: p.id, place: i + 1, lost, kills: p.killsRound || 0, dmg: Math.round(p.dmgRound || 0), top: esTop };
      }),
    };
    for (const p of this.players.values()) { p.alive = false; p.hidden = false; }
    this.projectiles = []; this.units = []; this.gotasAnn = [];
    this.phase = 'results';
    this.timer = CONFIG.TIEMPO_RESULTADOS;
    this.checkGameOver();
    this.metaDirty = true;
  }

  checkGameOver() {
    if (this.phase === 'lobby' || this.phase === 'gameover') return;
    const quedan = this.activePlayers().filter(p => p.connected);
    if (quedan.length <= 1 && this.phase !== 'results') {
      this.winner = quedan[0] ? quedan[0].id : null;
      this.phase = 'gameover';
      for (const p of this.players.values()) p.alive = false;
      this.metaDirty = true;
    }
  }

  update(dt) {
    if (this.pausa && (this.phase === 'combat' || this.phase === 'countdown')) return;   // Seba (29-10): partida en pausa
    this.t += dt;
    switch (this.phase) {
      case 'draft': this.updateDraft(dt); break;
      case 'mejoras': {
        this.timer -= dt;
        const act = this.activePlayers().filter(p => p.connected);
        if (this.timer <= 0 || (act.length && act.every(p => p.ready))) {
          if (this.modo === 'pve') this.siguienteNivel(); else this.startCountdown();
        }
        break;
      }
      case 'countdown':
        this.timer -= dt;
        if (this.timer <= 0) { this.phase = 'combat'; this.timer = this.tiempoRonda(); this.metaDirty = true; }
        break;
      case 'combat':
        this.updateCombat(dt);
        break;
      case 'results':
        this.timer -= dt;
        if (this.timer <= 0) {
          const quedan = this.activePlayers().filter(p => p.connected);
          if (this.modo === 'equipos' && this.equipoGanador) {
            this.winner = quedan.find(p => this.teamOf(p.id) === this.equipoGanador)?.id || null;
            this.phase = 'gameover';
            this.metaDirty = true;
          } else if (this.modo === 'equipos') this.startMejoras();
          else if (quedan.length <= 1) {
            this.winner = quedan[0] ? quedan[0].id : null;
            this.phase = 'gameover';
            this.metaDirty = true;
          } else this.startMejoras();
        }
        break;
    }
  }

  flushEvents() { const e = this.events; this.events = []; return e; }

  // Foto rápida — se envía muchas veces por segundo.
  snapshot(events) {
    const ps = [];
    const enCombate = this.phase === 'combat' || this.phase === 'countdown';
    for (const p of this.players.values()) {
      if (!enCombate) continue;
      const fx = p.fx;
      const flags = (p.alive ? 1 : 0) | (p.hidden ? 8 : 0)
        | (fx.renacer ? 2 : 0) | (fx.canalJet ? 131072 : 0) | (fx.decimar ? 128 : 0) | (fx.canalArena ? 512 : 0) | (fx.fuegoAzul ? 1024 : 0) | (fx.dot ? 4 : 0) | (fx.burn ? 16 : 0) | (fx.slow || fx.encadenado || fx.encadenando ? 32 : 0) | (fx.silence ? 64 : 0) | (fx.aturdido ? 2048 : 0)
        | (fx.vuln ? 256 : 0) | (fx.mayhem ? 4096 : 0) | (fx.terremoto ? 8192 : 0) | (fx.fuga ? 16384 : 0)
        | (p.caido || (fx.carga && p.alive) ? 32768 : 0) | (fx.marcado || fx.marcaLire ? 65536 : 0) | 0 | (fx.bendecido ? 262144 : 0) | (fx.bombaPegada ? 524288 : 0) | (fx.cucko ? 1048576 : 0) | (fx.rafaga ? 2097152 : 0) | (fx.canalSablazo ? 4194304 : 0) | (fx.invisible && !fx.expuesto ? 8388608 : 0) | (fx.veneno ? 16777216 : 0) | (fx.enTela ? 33554432 : 0)
        | (fx.escudo ? 67108864 : 0) | (fx.sobre ? 134217728 : 0) | (fx.enraizando ? 268435456 : 0) | (fx.mazazos ? 536870912 : 0) | (fx.jetpack ? 1073741824 : 0);
      ps.push([p.id, Math.round(p.x), Math.round(p.y), r1(p.hp), p.st.vidaMax, +p.facing.toFixed(2), flags,
        +p.cd[0].toFixed(1), +p.cd[1].toFixed(1), +p.cd[2].toFixed(1), +p.cd[3].toFixed(1), p.caido ? +(p.revive / PVE.REVIVIR_T).toFixed(2) : (p.respawn > 0 ? -+p.respawn.toFixed(1) : 0), p.ack || 0, +p.cargas.toFixed(2), +p.ulti.toFixed(3), (fx.escudo ? Math.ceil(fx.escudo.v) : 0) + (fx.escudoArkion ? Math.ceil(fx.escudoArkion.v) : 0),   /* Arkion r3: su coraza también se ve en la barra (verde) */ this.cargasHab(p), fx.saltoLanza ? +Math.min(1, fx.saltoLanza.el / fx.saltoLanza.total).toFixed(2) : 0,
        (fx.canalGrillete ? 1 : 0) | (fx.canalPortal ? 2 : 0) | (fx.encadenado ? 4 : 0) | (fx.encadenando ? 8 : 0) | (fx.rafagaGaia ? 16 : 0) | (fx.canalLluvia ? 32 : 0) | (fx.rafagaShai ? 64 : 0) | (fx.manto ? 128 : 0) | (fx.dagasShai ? 256 : 0) | (fx.pacto || fx.impulsoShai ? 512 : 0) | (fx.canalSiega ? 1024 : 0) | (fx.canalPozo ? 2048 : 0) | (fx.pozo ? 4096 : 0) | (fx.nephilim ? 8192 : 0) | (fx.embateGiro ? (fx.embateGiro.paso >= 3 ? 32768 : 16384) : 0) | this.bitsPasiva(p), fx.rafagaShai ? +fx.rafagaShai.a0.toFixed(2) : 0,
        fx.punosFenix ? fx.punosFenix.n2 : fx.sedSangre ? fx.sedSangre.quedan : 0, fx.canalPatada ? +Math.min(1, (HABILIDADES.patadaFenix.carga + 0.1 - fx.canalPatada.t) / HABILIDADES.patadaFenix.crece).toFixed(2) : 0, this.timersMayhem(p),
        (fx.encantado ? 1 : 0) | (fx.polvo ? 2 : 0) | (p.enPolvo && this.combatTime - p.enPolvo < 0.3 ? 4 : 0) | (p.armarioT && this.combatTime - p.armarioT < 0.3 ? 8 : 0) | (this.actoVarioDe(p) > 0 ? 16 : 0) | (fx.canalArmario ? 32 : 0) | (fx.levantado ? 64 : 0) | (p.vacioT && this.combatTime - p.vacioT < 1.2 ? 128 : 0) | (p.resonancia && this.combatTime - p.resonancia.t <= 4 ? 256 : 0) | (fx.ampRunico ? 512 : 0) | (fx.canalImpacto ? 1024 : 0) | (fx.cargaCastigo ? 2048 : 0) | (fx.canalPozoM ? 4096 : 0) | (fx.canalChaos ? 8192 : 0) | (fx.furiaPozo ? 16384 : 0) | (p.quemaVerde && this.combatTime - p.quemaVerde < 2 ? 32768 : 0) | (fx.mecha ? 65536 : 0) | (fx.luzMina ? 131072 : 0) | (p.vueltaVat ? 262144 : 0) | (fx.sedSangre ? 524288 : 0) | (fx.golpeSangre ? 1048576 : 0) | (fx.danzaCarmesi ? 2097152 : 0) | (this.gotasDe(p) ? 4194304 : 0) | (CANCELABLES.some(k => fx[k]) ? 8388608 : 0) | (HEROES[p.build?.heroe]?.pasiva === 'mantoSombras' && this.presasTenebris(p) > 0 ? 16777216 : 0) | (fx.abanicosViento ? 33554432 : 0) | (fx.vendaval ? 67108864 : 0) | (fx.flotar ? 134217728 : 0) | (fx.lentos && fx.lentos.abanicoLei ? 268435456 : 0) | (fx.templeAldor ? 536870912 : 0) | (fx.canalEcosAldor ? 1073741824 : 0),
        this.actoVarioDe(p),
        (p.vacioT && this.combatTime - p.vacioT < 1.2 ? p.vacioN : 0), (p.resonancia && this.combatTime - p.resonancia.t <= 4 ? p.resonancia.n : 0),
        fx.cargaCastigo ? +Math.min(1, (this.combatTime - fx.cargaCastigo.inicio) / HABILIDADES.castigo.max).toFixed(2) : 0, 0, fx.furiaPozo ? fx.furiaPozo.extra : 0, fx.mecha ? +Math.min(1, (this.combatTime - fx.mecha.inicio) / HABILIDADES.mechaCorta.dur).toFixed(2) : 0, this.gotasDe(p), p.vueltaVat ? Math.round(p.vueltaVat.x) : 0, p.vueltaVat ? Math.round(p.vueltaVat.y) : 0, fx.vendaval ? 0 : fx.abanicosViento ? fx.abanicosViento.quedan : fx.ascension ? fx.ascension.quedan : 0, HEROES[p.build.heroe]?.pasiva === 'templeEnano' ? (fx.templeAldor || this.combatTime < (p.templeCd || 0) ? -1 : Math.round(p.medidor || 0)) : 0, (fx.ascension ? 1 : 0) | (HEROES[p.build.heroe]?.pasiva === 'cartuchoDoble' && ((p.tirosEscopeta || 0) + 1) % 4 === 0 ? 2 : 0),
        p.esMuneco ? Math.round(p.cuenta) : 0, p.esMuneco && p.cuentaDesde !== null ? Math.ceil(CONFIG.ENTRENO.ventana - (this.combatTime - p.cuentaDesde)) : 0, p.esMuneco && this.combatTime - p.cuentaFinalT < CONFIG.ENTRENO.muestra ? p.cuentaFinal : -1,
        fx.canalFestin ? 2 : 0, fx.festinZeal ? Math.ceil(fx.festinZeal.t * 10) : 0, fx.gotaZeal ? (fx.gotaZeal.nivel + 1) * 100 + Math.round(100 * (1 - fx.gotaZeal.t / HABILIDADES.pozoSangre.gotaDur)) : 0, fx.escudo && fx.escudo.sangre && fx.escudo.v > 0 ? 1 : 0, ...this.medidorSed(p),
        fx.cargaLegios ? 1 + Math.round((fx.cargaLegios.el || 0) * 10) : 0, fx.canalRey ? 1 : fx.porElRey ? 2 + Math.ceil(fx.porElRey.t * 10) : 0, (fx.auraRey ? 1 : 0) | (fx.auraReyEnemiga ? 2 : 0) | (fx.selloLegios ? 4 * Math.min(3, fx.selloLegios.s || 1) : 0), (fx.juramento || fx.juramentoPre ? 1 : 0) | (fx.escudo && fx.escudo.v > 0 && fx.escudo.rey ? 2 : 0), p.golpesAldor || 0,
        fx.olaMarca ? 1 : 0, fx.olaMarca ? fx.olaMarca.x | 0 : 0, fx.olaMarca ? fx.olaMarca.y | 0 : 0, (fx.olaVel ? 1 : 0) | (fx.geiserOra ? 2 : 0) | (fx.canalGeiser ? 4 : 0) | (this.combatTime < (p.geiserHasta || 0) ? 8 : 0), p.gotasOra || 0,
        p.kiroVence ? 3 - (p.kiroPaso || 0) : 0, (p.kiroAc || []).filter(t => t > this.combatTime).length, (fx.confusoKiro && !fx.confusoKiro.bruja && !fx.confusoKiro.smok ? 1 : 0) | (fx.tornadoKiro ? 2 : 0) | (fx.dashKiro ? 4 : 0) | (fx.arenaKiro ? 8 * Math.min(4, fx.arenaKiro.n) : 0) | (p.kiroEmbos ? 64 : 0) | (fx.arenadoKiro ? 128 : 0), fx.tormentaKiro ? 3 - fx.tormentaKiro.golpe : 0, (p.kiroOculto || 0) > 0 && !fx.invisible ? Math.min(100, Math.round(p.kiroOculto / HABILIDADES.pozoArena.oculta * 100)) : 0,
        (fx.cargaGolagore ? 1 : 0) | (fx.saltoGol ? 2 : 0) | (fx.canalGolagore ? 4 : 0) | (fx.escudo && fx.escudo.magma ? 8 : 0) | (p.magmaQuema ? 16 : 0), fx.saltoGol ? Math.round(Math.min(1, fx.saltoGol.e / fx.saltoGol.T) * 100) : 0, fx.canalGolagore ? Math.round((this.combatTime - fx.canalGolagore.inicio) * 10) : 0, fx.canalGolagore ? Math.round(fx.canalGolagore.recibido) : 0,
        // 65: Bambaa (1 confundido por el muñeco, 2 prisa, 4 canalizando la ulti, 8 maldito)
        // 61: Golagore bits (1 embiste, 2 salto, 4 núcleo, 8 coraza, 16 quema), 62: salto ×100, 63: núcleo ×10, 64: daño guardado
        // 56: tajos de Kiro que quedan, 57: acumulaciones, 58: bits (1 confuso, 2 tornado, 4 dash, 8×arena, 64 emboscada, 128 arenado), 59: golpes de tormenta, 60: ocultamiento
        // 51–53: marca de la ola de Ora (flag, x, y), 54: acelerado por la ola (1) / levantado (2) / canal (4) / ulti activa (8), 55: gotas de la pasiva
        // 50: Aldor, básicos acertados hacia el empuje (0–3)
        // 46–49: Legios (carga, Rey, aura/sello, escudos)
        // 44–45: Sed arcana (lo acumulado o −1 en recarga, segundos que quedan)
        // 40: Zeal canalizando el Festín (2), 41: Festín restante ×10, 42: gota de Zeal (nivel×100 + progreso), 43: escudo de sangre de Zeal
        // 37–39: muñeco (daño en curso, segundos que faltan, total final)
        // 36: f4 (estados nuevos: 1 Ascensión élfica de Lire)
        // 35: Aldor — medidor del Temple (−1 = activo o en recarga)
        // 34: Lei — impactos que quedan (+10 canalizando) o abanicos que quedan
        // 31: gotas de Vatrius; 32–33: punto de regreso de la Estocada
        // 30: mecha de Jürgen 0–1
        // 27: carga del Castigo 0–1; 28: proyectiles de Chaos que quedan; 29: daño extra del Pozo (Fatum)
        // 25: (Seba 05-11) golpes del Vacío recibidos; 26: acumulaciones de Resonancia rúnica (Æthar)
        // 23: (Seba 02-11) f3 — 1 encantado, 2 polvo (Vario), 4 en el polvo, 8 en el armario, 16 acumulaciones de Vario, 32 canalizando el armario; 24: acumulaciones de Vario
        // 22: (Seba 31-10) timers del Mayhem por enemigo [id, golpe 0–1, aturdir 0–1]
        // 20: puños del fénix que quedan; 21: carga de la patada (Ash)
        // 19: hacia dónde salen las dagas de Shai
        (fx.encantado && fx.encantado.vudu ? 1 : 0) | (fx.prisaBambaa ? 2 : 0) | (fx.canalAncestro ? 4 : 0) | (p.enPolvoVudu && this.combatTime - p.enPolvoVudu < 0.25 ? 8 : 0),
        // Smok: 66 bits (hundido 1, en el ocaso 2, canalizando 4, ocaso activo 8, confundido por Smok 16)
        // Athena: 61 bits (escudo volando 1, cargando 2, grito 4, 8×golpes potenciados), 62 carga del escudo ×10, 63 cortes hechos
        // Bambaa: 60 bits (confundido por el muñeco 1, prisa 2, canalizando 4, maldito por el vudú 8)
        // Golagore: 56 bits (embiste 1, salto 2, núcleo 4, coraza 8, siguiente habilidad quema 16), 57 progreso del salto ×100, 58 núcleo ×10, 59 daño guardado
        // 51 tajos que quedan, 52 acumulaciones de Kiro, 53 bits (confuso 1, tornado 2, dash 4, arena 8×nivel), 54 golpes de tormenta que quedan, 55 progreso del ocultamiento
        // 46–48: marca de la ola de Ora (x, y), 49: acelerado por la ola / levantado por un géiser, 50: gotas de la pasiva
        // 36: Zel en el aire (1–101), 37: Arrasar activo; 38: Zeal canalizando el Festín (2), 39: Festín restante ×10, 40: gota de Zeal (nivel×100 + progreso), 41: escudo de sangre de Zeal
        // 35: Aldor — medidor del Temple (−1 = activo o en recarga)
        // 34: Lei — impactos que quedan (+10 canalizando) o abanicos que quedan
        // 31: gotas de Vatrius; 32–33: punto de regreso de la Estocada
        // 30: mecha de Jürgen 0–1
        // 27: carga del Castigo 0–1; 28: proyectiles de Chaos que quedan; 29: daño extra del Pozo (Fatum)
        // 25: (Seba 05-11) golpes del Vacío recibidos; 26: acumulaciones de Resonancia rúnica (Æthar)
        // 23: (Seba 02-11) f3 — 1 encantado, 2 polvo (Vario), 4 en el polvo, 8 en el armario, 16 acumulaciones de Vario, 32 canalizando el armario; 24: acumulaciones de Vario
        // 22: (Seba 31-10) timers del Mayhem por enemigo [id, golpe 0–1, aturdir 0–1]
        // 20: puños del fénix que quedan; 21: carga de la patada (Ash)
        // 19: hacia dónde salen las dagas de Shai
        (fx.hundidoSmok ? 1 : 0) | (fx.ocaso ? 2 : 0) | (fx.ocaso && fx.ocaso.cerca ? 32 : 0) | (fx.ocaso && this.combatTime - (fx.ocaso.tg ?? -9) < 0.35 ? 64 : 0) | (fx.canalOcaso ? 4 : 0) | (fx.ocasoSmok ? 8 : 0) | (fx.confusoKiro && fx.confusoKiro.smok ? 16 : 0),
        // Rin: 67 bits (dash 1, canalizando 2, marcado por Rin 4, salto largo 8)
        // Smok: 64 bits (hundido 1, en el ocaso 2, canalizando 4, ocaso activo 8, confundido por Smok 16)
        // Athena: 61 bits (escudo volando 1, cargando 2, grito 4, 8×golpes potenciados), 62 carga del escudo ×10, 63 cortes hechos
        // Bambaa: 60 bits (confundido por el muñeco 1, prisa 2, canalizando 4, maldito por el vudú 8)
        // Golagore: 56 bits (embiste 1, salto 2, núcleo 4, coraza 8, siguiente habilidad quema 16), 57 progreso del salto ×100, 58 núcleo ×10, 59 daño guardado
        // 51 tajos que quedan, 52 acumulaciones de Kiro, 53 bits (confuso 1, tornado 2, dash 4, arena 8×nivel), 54 golpes de tormenta que quedan, 55 progreso del ocultamiento
        // 46–48: marca de la ola de Ora (x, y), 49: acelerado por la ola / levantado por un géiser, 50: gotas de la pasiva
        // 36: Zel en el aire (1–101), 37: Arrasar activo; 38: Zeal canalizando el Festín (2), 39: Festín restante ×10, 40: gota de Zeal (nivel×100 + progreso), 41: escudo de sangre de Zeal
        // 35: Aldor — medidor del Temple (−1 = activo o en recarga)
        // 34: Lei — impactos que quedan (+10 canalizando) o abanicos que quedan
        // 31: gotas de Vatrius; 32–33: punto de regreso de la Estocada
        // 30: mecha de Jürgen 0–1
        // 27: carga del Castigo 0–1; 28: proyectiles de Chaos que quedan; 29: daño extra del Pozo (Fatum)
        // 25: (Seba 05-11) golpes del Vacío recibidos; 26: acumulaciones de Resonancia rúnica (Æthar)
        // 23: (Seba 02-11) f3 — 1 encantado, 2 polvo (Vario), 4 en el polvo, 8 en el armario, 16 acumulaciones de Vario, 32 canalizando el armario; 24: acumulaciones de Vario
        // 22: (Seba 31-10) timers del Mayhem por enemigo [id, golpe 0–1, aturdir 0–1]
        // 20: puños del fénix que quedan; 21: carga de la patada (Ash)
        // 19: hacia dónde salen las dagas de Shai
        (fx.dashRin ? 1 : 0) | (fx.canalDanza ? 2 : 0) | (fx.marcaRin ? 4 : 0) | (fx.dashRin && fx.dashRin.salto ? 8 : 0),
        (p.vistoHalcon > this.combatTime ? 1 : 0) | (fx.trampaZ ? 2 : 0) | (fx.voleaZ ? 4 : 0) | ((p.halconZ && !p.halconZ.done) || p.picadaZ ? 8 : 0) | (fx.cazaZinro ? 16 : 0) | ((p.trampasZ ? p.trampasZ.quedan : 0) << 5),
        // 69: habilidades que se pueden volver a apretar ahora (bit por slot) — el HUD no las muestra en recarga
        // Zinro: 68 bits (visto por el halcón 1, atrapado 2, atado 4, halcón fuera 8, +10% de caza 16)
        // Zizzer: 66 bits (golpe de sombra listo 1, confundido por Zizzer 2, vulnerable por espantapájaros 4)
        // Rin: 65 bits (dash 1, canalizando 2, marcado por Rin 4, salto largo 8)
        // Smok: 64 bits (hundido 1, en el ocaso 2, canalizando 4, ocaso activo 8, confundido por Smok 16)
        // Athena: 61 bits (escudo volando 1, cargando 2, grito 4, 8×golpes potenciados), 62 carga del escudo ×10, 63 cortes hechos
        // Bambaa: 60 bits (confundido por el muñeco 1, prisa 2, canalizando 4, maldito por el vudú 8)
        // Golagore: 56 bits (embiste 1, salto 2, núcleo 4, coraza 8, siguiente habilidad quema 16), 57 progreso del salto ×100, 58 núcleo ×10, 59 daño guardado
        // 51 tajos que quedan, 52 acumulaciones de Kiro, 53 bits (confuso 1, tornado 2, dash 4, arena 8×nivel), 54 golpes de tormenta que quedan, 55 progreso del ocultamiento
        // 46–48: marca de la ola de Ora (x, y), 49: acelerado por la ola / levantado por un géiser, 50: gotas de la pasiva
        // 36: Zel en el aire (1–101), 37: Arrasar activo; 38: Zeal canalizando el Festín (2), 39: Festín restante ×10, 40: gota de Zeal (nivel×100 + progreso), 41: escudo de sangre de Zeal
        // 35: Aldor — medidor del Temple (−1 = activo o en recarga)
        // 34: Lei — impactos que quedan (+10 canalizando) o abanicos que quedan
        // 31: gotas de Vatrius; 32–33: punto de regreso de la Estocada
        // 30: mecha de Jürgen 0–1
        // 27: carga del Castigo 0–1; 28: proyectiles de Chaos que quedan; 29: daño extra del Pozo (Fatum)
        // 25: (Seba 05-11) golpes del Vacío recibidos; 26: acumulaciones de Resonancia rúnica (Æthar)
        // 23: (Seba 02-11) f3 — 1 encantado, 2 polvo (Vario), 4 en el polvo, 8 en el armario, 16 acumulaciones de Vario, 32 canalizando el armario; 24: acumulaciones de Vario
        // 22: (Seba 31-10) timers del Mayhem por enemigo [id, golpe 0–1, aturdir 0–1]
        // 20: puños del fénix que quedan; 21: carga de la patada (Ash)
        // 19: hacia dónde salen las dagas de Shai
        this.recastMask(p),
        (fx.canalBlast ? 1 : 0) | (fx.canalNatura ? 2 : 0) | (fx.enredado ? 4 : 0) | (fx.rafagaAnn ? 8 : 0) | (fx.paraguasAnn ? 16 : 0) | (fx.saltoAnn ? 32 : 0) | (p.annBuff && this.combatTime >= p.annBuff && this.combatTime <= p.annBuff + 5 ? 64 : 0) | (fx.canalAnn ? 128 : 0) | (HEROES[p.build?.heroe]?.pasiva === 'duelo' && this.enDuelo(p) ? 256 : 0),   // 69: Xerxius / Ann
        fx.paraguasAnn ? +fx.paraguasAnn.a.toFixed(2) : fx.rafagaAnn ? +fx.rafagaAnn.a.toFixed(2) : fx.saltoAnn ? +(fx.saltoAnn.e / fx.saltoAnn.T).toFixed(2) : fx.canalAnn ? +(1 - fx.canalAnn.t / (HABILIDADES.tormentaAnn.canal + 0.05)).toFixed(2) : 0,
        (fx.energiaKaio ? 1 : 0) | (fx.golpesKaio ? 2 + 4 * fx.golpesKaio.n : 0) | (fx.canalKO ? 32 : 0) | (fx.ganchoKaio ? 64 : 0) | (this.kaioPas(p) === 1 ? 128 : this.kaioPas(p) === 2 ? 256 : 0) | (fx.chocadoKaio ? 512 : 0) | (fx.escudoKaio ? 1024 : 0),   // 71: Kaio
        (p.bp && p.bp.mago ? 1 : 0) | (p.bp && p.bp.mago && p.bp.n >= HABILIDADES.robotBipper.golpesVolver ? 2 : 0) | ((p.bp ? Math.min(31, p.bp.n) : 0) << 9) | (fx.antenaBuff ? 64 : 0) | (fx.vulnAntena ? 128 : 0) | (fx.saltoBipper ? 256 : 0) | (fx.montaBipper ? 4 : 0),   // 72: Bipper (4 = montando)
        fx.canalKO ? +(1 - fx.canalKO.t / HABILIDADES.koKaio.canal).toFixed(2) : fx.ganchoKaio ? +fx.ganchoKaio.a.toFixed(2) : 0,
        fx.canalKO ? Math.round(fx.canalKO.d) : 0,
        this.esArgus(p) ? ((fx.rayoArgus ? 1 : 0) | (fx.bolaArgus ? 2 : 0) | (Math.round(this.manaArgus(p)) << 2)) : 0,   // 76: Argus (1 rayo, 2 bola, maná <<2, 8 bits)
        fx.rayoArgus ? Math.round(fx.rayoArgus.len) : 0,   // 77: largo del rayo de Argus
        (this.esEliza(p) ? ((p.elizaLista ? 1 : 0) | ((p.elizaN || 0) << 1)) : 0) | (fx.buffEliza ? 16 : 0),
        (fx.sacrificioOm ? 1 : 0) | (p.alive && this.desventajaOm(p) ? 2 : 0),
        this.esHazak(p) ? ((fx.furiaHazak ? 1 : 0) | (fx.giroHazak ? 2 : 0) | (Math.round(Math.min(HABILIDADES.furiaHazak.medidor, p.medHazak || 0)) << 2)) : 0,
        // 81: Pippin (1 de oro, 2 marcado, 4 canal de la ulti, monedas <<3; oro y marca valen para cualquiera)
        // 80: Hazak (1 furia, 2 giro, medidor <<2)
        // 79: Om (1 Sacrificio activo, 2 −10% de la pasiva)
        // 78: Eliza (1 estrella lista, cuenta <<1) · 16 = buff del Manto (cualquiera)
        // 74: distancia del punto del gancho K.O.
        // 73: avance de la canalización K.O. / ángulo del gancho
        // 70: ángulo del paraguas / avance del salto
        // 68: habilidades que se pueden volver a apretar ahora (bit por slot) — el HUD no las muestra en recarga
        // Zinro: 67 bits (visto por el halcón 1, atrapado 2, atado 4, halcón fuera 8, +10% de caza 16)
        // Zizzer: 66 bits (golpe de sombra listo 1, confundido por Zizzer 2, vulnerable por espantapájaros 4)
        // Rin: 65 bits (dash 1, canalizando 2, marcado por Rin 4, salto largo 8)
        // Smok: 64 bits (hundido 1, en el ocaso 2, canalizando 4, ocaso activo 8, confundido por Smok 16)
        // Athena: 61 bits (escudo volando 1, cargando 2, grito 4, 8×golpes potenciados), 62 carga del escudo ×10, 63 cortes hechos
        // Bambaa: 60 bits (confundido por el muñeco 1, prisa 2, canalizando 4, maldito por el vudú 8)
        // Golagore: 56 bits (embiste 1, salto 2, núcleo 4, coraza 8, siguiente habilidad quema 16), 57 progreso del salto ×100, 58 núcleo ×10, 59 daño guardado
        // 51 tajos que quedan, 52 acumulaciones de Kiro, 53 bits (confuso 1, tornado 2, dash 4, arena 8×nivel), 54 golpes de tormenta que quedan, 55 progreso del ocultamiento
        // 46–48: marca de la ola de Ora (x, y), 49: acelerado por la ola / levantado por un géiser, 50: gotas de la pasiva
        // 36: Zel en el aire (1–101), 37: Arrasar activo; 38: Zeal canalizando el Festín (2), 39: Festín restante ×10, 40: gota de Zeal (nivel×100 + progreso), 41: escudo de sangre de Zeal
        // 35: Aldor — medidor del Temple (−1 = activo o en recarga)
        // 34: Lei — impactos que quedan (+10 canalizando) o abanicos que quedan
        // 31: gotas de Vatrius; 32–33: punto de regreso de la Estocada
        // 30: mecha de Jürgen 0–1
        // 27: carga del Castigo 0–1; 28: proyectiles de Chaos que quedan; 29: daño extra del Pozo (Fatum)
        // 25: (Seba 05-11) golpes del Vacío recibidos; 26: acumulaciones de Resonancia rúnica (Æthar)
        // 23: (Seba 02-11) f3 — 1 encantado, 2 polvo (Vario), 4 en el polvo, 8 en el armario, 16 acumulaciones de Vario, 32 canalizando el armario; 24: acumulaciones de Vario
        // 22: (Seba 31-10) timers del Mayhem por enemigo [id, golpe 0–1, aturdir 0–1]
        // 20: puños del fénix que quedan; 21: carga de la patada (Ash)
        // 19: hacia dónde salen las dagas de Shai
        (fx.oroPippin ? 1 : 0) | (fx.marcaPippin ? 2 : 0) | (fx.canalPippin ? 4 : 0) | (this.esPippin(p) ? Math.min(999, p.monedasPippin || 0) << 3 : 0),
        // 82: Azka (1 recast, 2 brillo de alcanzado, 4 canal, 8 desenvaine listo)
        // 80: Pippin (1 de oro, 2 marcado, 4 canal de la ulti, monedas <<3; el de oro y la marca valen para cualquiera)
        // 79: Hazak (1 furia, 2 giro, furia <<2)
        // 78: Om (1 Sacrificio activo, 2 −10% de la pasiva)
        // 77: Eliza (1 estrella lista, cuenta <<1) · 16 = buff del Manto (cualquiera)
        // 74: distancia del punto del gancho K.O.
        // 73: avance de la canalización K.O. / ángulo del gancho
        // 70: ángulo del paraguas / avance del salto
        // 68: habilidades que se pueden volver a apretar ahora (bit por slot) — el HUD no las muestra en recarga
        // Zinro: 67 bits (visto por el halcón 1, atrapado 2, atado 4, halcón fuera 8, +10% de caza 16)
        // Zizzer: 66 bits (golpe de sombra listo 1, confundido por Zizzer 2, vulnerable por espantapájaros 4)
        // Rin: 65 bits (dash 1, canalizando 2, marcado por Rin 4, salto largo 8)
        // Smok: 64 bits (hundido 1, en el ocaso 2, canalizando 4, ocaso activo 8, confundido por Smok 16)
        // Athena: 61 bits (escudo volando 1, cargando 2, grito 4, 8×golpes potenciados), 62 carga del escudo ×10, 63 cortes hechos
        // Bambaa: 60 bits (confundido por el muñeco 1, prisa 2, canalizando 4, maldito por el vudú 8)
        // Golagore: 56 bits (embiste 1, salto 2, núcleo 4, coraza 8, siguiente habilidad quema 16), 57 progreso del salto ×100, 58 núcleo ×10, 59 daño guardado
        // 51 tajos que quedan, 52 acumulaciones de Kiro, 53 bits (confuso 1, tornado 2, dash 4, arena 8×nivel), 54 golpes de tormenta que quedan, 55 progreso del ocultamiento
        // 46–48: marca de la ola de Ora (x, y), 49: acelerado por la ola / levantado por un géiser, 50: gotas de la pasiva
        // 36: Zel en el aire (1–101), 37: Arrasar activo; 38: Zeal canalizando el Festín (2), 39: Festín restante ×10, 40: gota de Zeal (nivel×100 + progreso), 41: escudo de sangre de Zeal
        // 35: Aldor — medidor del Temple (−1 = activo o en recarga)
        // 34: Lei — impactos que quedan (+10 canalizando) o abanicos que quedan
        // 31: gotas de Vatrius; 32–33: punto de regreso de la Estocada
        // 30: mecha de Jürgen 0–1
        // 27: carga del Castigo 0–1; 28: proyectiles de Chaos que quedan; 29: daño extra del Pozo (Fatum)
        // 25: (Seba 05-11) golpes del Vacío recibidos; 26: acumulaciones de Resonancia rúnica (Æthar)
        // 23: (Seba 02-11) f3 — 1 encantado, 2 polvo (Vario), 4 en el polvo, 8 en el armario, 16 acumulaciones de Vario, 32 canalizando el armario; 24: acumulaciones de Vario
        // 22: (Seba 31-10) timers del Mayhem por enemigo [id, golpe 0–1, aturdir 0–1]
        // 20: puños del fénix que quedan; 21: carga de la patada (Ash)
        // 19: hacia dónde salen las dagas de Shai
        (fx.recastAzka ? 1 : 0) | (fx.brilloAzka ? 2 : 0) | (fx.canalAzka ? 4 : 0) | (this.esAzka(p) && this.combatTime - (p.ultAtaqueAzka ?? -99) >= PASIVAS.desenvaineAzka.espera ? 8 : 0) | (fx.confusoKiro && fx.confusoKiro.az ? 16 : 0),
        (fx.venenoJuice ? 1 : 0) | (fx.toxinaJuice ? 2 : 0) | (fx.nubeJuice ? 4 : 0),   // 83: Juice (1 veneno del dardo, 2 toxina, 4 nube)
        // 84: Zeek (petróleo 0–3, 4 rodando, 8 detenido, 16 respirando fuego)
        // 82: Juice (1 envenenado por el dardo, 2 intoxicado por la pasiva, 4 Juice con la nube)
        // 81: Azka (1 recast, 2 brillo de alcanzado, 4 canal, 8 desenvaine listo)
        // 80: Pippin (1 de oro, 2 marcado, 4 canal de la ulti, monedas <<3; el de oro y la marca valen para cualquiera)
        // 79: Hazak (1 furia, 2 giro, furia <<2)
        // 78: Om (1 Sacrificio activo, 2 −10% de la pasiva)
        // 77: Eliza (1 estrella lista, cuenta <<1) · 16 = buff del Manto (cualquiera)
        // 74: distancia del punto del gancho K.O.
        // 73: avance de la canalización K.O. / ángulo del gancho
        // 70: ángulo del paraguas / avance del salto
        // 68: habilidades que se pueden volver a apretar ahora (bit por slot) — el HUD no las muestra en recarga
        // Zinro: 67 bits (visto por el halcón 1, atrapado 2, atado 4, halcón fuera 8, +10% de caza 16)
        // Zizzer: 66 bits (golpe de sombra listo 1, confundido por Zizzer 2, vulnerable por espantapájaros 4)
        // Rin: 65 bits (dash 1, canalizando 2, marcado por Rin 4, salto largo 8)
        // Smok: 64 bits (hundido 1, en el ocaso 2, canalizando 4, ocaso activo 8, confundido por Smok 16)
        // Athena: 61 bits (escudo volando 1, cargando 2, grito 4, 8×golpes potenciados), 62 carga del escudo ×10, 63 cortes hechos
        // Bambaa: 60 bits (confundido por el muñeco 1, prisa 2, canalizando 4, maldito por el vudú 8)
        // Golagore: 56 bits (embiste 1, salto 2, núcleo 4, coraza 8, siguiente habilidad quema 16), 57 progreso del salto ×100, 58 núcleo ×10, 59 daño guardado
        // 51 tajos que quedan, 52 acumulaciones de Kiro, 53 bits (confuso 1, tornado 2, dash 4, arena 8×nivel), 54 golpes de tormenta que quedan, 55 progreso del ocultamiento
        // 46–48: marca de la ola de Ora (x, y), 49: acelerado por la ola / levantado por un géiser, 50: gotas de la pasiva
        // 36: Zel en el aire (1–101), 37: Arrasar activo; 38: Zeal canalizando el Festín (2), 39: Festín restante ×10, 40: gota de Zeal (nivel×100 + progreso), 41: escudo de sangre de Zeal
        // 35: Aldor — medidor del Temple (−1 = activo o en recarga)
        // 34: Lei — impactos que quedan (+10 canalizando) o abanicos que quedan
        // 31: gotas de Vatrius; 32–33: punto de regreso de la Estocada
        // 30: mecha de Jürgen 0–1
        // 27: carga del Castigo 0–1; 28: proyectiles de Chaos que quedan; 29: daño extra del Pozo (Fatum)
        // 25: (Seba 05-11) golpes del Vacío recibidos; 26: acumulaciones de Resonancia rúnica (Æthar)
        // 23: (Seba 02-11) f3 — 1 encantado, 2 polvo (Vario), 4 en el polvo, 8 en el armario, 16 acumulaciones de Vario, 32 canalizando el armario; 24: acumulaciones de Vario
        // 22: (Seba 31-10) timers del Mayhem por enemigo [id, golpe 0–1, aturdir 0–1]
        // 20: puños del fénix que quedan; 21: carga de la patada (Ash)
        // 19: hacia dónde salen las dagas de Shai
        (fx.petroleoZeek ? fx.petroleoZeek.n : 0) | (fx.rodadaZeek ? 4 : 0) | (fx.choqueZeek ? 8 : 0) | (fx.alientoZeek ? 16 : 0) | (fx.quemaZeek ? (fx.quemaZeek.espera > 0 ? 32 : 64) : 0),
        // 85: Nymora (1 unida, 2 con Nymora curando, 4 con Nymora dañando, 8 confundido por Nymora)
        // 83: Zeek (petróleo 0–3, 4 rodando, 8 detenido, 16 respirando fuego)
        // 82: Juice (1 envenenado por el dardo, 2 intoxicado por la pasiva, 4 Juice con la nube)
        // 81: Azka (1 recast, 2 brillo de alcanzado, 4 canal, 8 desenvaine listo)
        // 80: Pippin (1 de oro, 2 marcado, 4 canal de la ulti, monedas <<3; el de oro y la marca valen para cualquiera)
        // 79: Hazak (1 furia, 2 giro, furia <<2)
        // 78: Om (1 Sacrificio activo, 2 −10% de la pasiva)
        // 77: Eliza (1 estrella lista, cuenta <<1) · 16 = buff del Manto (cualquiera)
        // 74: distancia del punto del gancho K.O.
        // 73: avance de la canalización K.O. / ángulo del gancho
        // 70: ángulo del paraguas / avance del salto
        // 68: habilidades que se pueden volver a apretar ahora (bit por slot) — el HUD no las muestra en recarga
        // Zinro: 67 bits (visto por el halcón 1, atrapado 2, atado 4, halcón fuera 8, +10% de caza 16)
        // Zizzer: 66 bits (golpe de sombra listo 1, confundido por Zizzer 2, vulnerable por espantapájaros 4)
        // Rin: 65 bits (dash 1, canalizando 2, marcado por Rin 4, salto largo 8)
        // Smok: 64 bits (hundido 1, en el ocaso 2, canalizando 4, ocaso activo 8, confundido por Smok 16)
        // Athena: 61 bits (escudo volando 1, cargando 2, grito 4, 8×golpes potenciados), 62 carga del escudo ×10, 63 cortes hechos
        // Bambaa: 60 bits (confundido por el muñeco 1, prisa 2, canalizando 4, maldito por el vudú 8)
        // Golagore: 56 bits (embiste 1, salto 2, núcleo 4, coraza 8, siguiente habilidad quema 16), 57 progreso del salto ×100, 58 núcleo ×10, 59 daño guardado
        // 51 tajos que quedan, 52 acumulaciones de Kiro, 53 bits (confuso 1, tornado 2, dash 4, arena 8×nivel), 54 golpes de tormenta que quedan, 55 progreso del ocultamiento
        // 46–48: marca de la ola de Ora (x, y), 49: acelerado por la ola / levantado por un géiser, 50: gotas de la pasiva
        // 36: Zel en el aire (1–101), 37: Arrasar activo; 38: Zeal canalizando el Festín (2), 39: Festín restante ×10, 40: gota de Zeal (nivel×100 + progreso), 41: escudo de sangre de Zeal
        // 35: Aldor — medidor del Temple (−1 = activo o en recarga)
        // 34: Lei — impactos que quedan (+10 canalizando) o abanicos que quedan
        // 31: gotas de Vatrius; 32–33: punto de regreso de la Estocada
        // 30: mecha de Jürgen 0–1
        // 27: carga del Castigo 0–1; 28: proyectiles de Chaos que quedan; 29: daño extra del Pozo (Fatum)
        // 25: (Seba 05-11) golpes del Vacío recibidos; 26: acumulaciones de Resonancia rúnica (Æthar)
        // 23: (Seba 02-11) f3 — 1 encantado, 2 polvo (Vario), 4 en el polvo, 8 en el armario, 16 acumulaciones de Vario, 32 canalizando el armario; 24: acumulaciones de Vario
        // 22: (Seba 31-10) timers del Mayhem por enemigo [id, golpe 0–1, aturdir 0–1]
        // 20: puños del fénix que quedan; 21: carga de la patada (Ash)
        // 19: hacia dónde salen las dagas de Shai
        (fx.unidaNymora ? 1 : 0) | (fx.conNymora ? (fx.conNymora.enemigo ? 4 : 2) : 0) | (fx.confusoKiro && fx.confusoKiro.ny ? 8 : 0),
        (fx.rodadaMiller ? 1 : 0) | (fx.apuntaMiller ? 2 : 0) | (fx.marcaMiller ? 4 : 0) | (fx.prisaMiller ? 8 : 0) | ((fx.apuntaMiller ? fx.apuntaMiller.quedan : 0) << 4),   // 86: Miller (1 rodando, 2 apuntando, 4 marcado, 8 prisa, 16·n disparos que quedan)
        (fx.eructoTon ? 1 : 0) | (fx.tragoTon ? 2 : 0) | (fx.canalTon ? 4 : 0) | (fx.confusoKiro && fx.confusoKiro.ton ? 8 : 0) | (fx.bebeTon ? 16 : 0),
        // 89: Miller, hacia dónde apunta (ya limitado al cono)
        // 88: Miller, dirección fija del cono de la ulti
        // 87: Ton (1 por eructar, 2 trago, 4 lanzando botellas, 8 borracho por Ton)
        // 84: Nymora (1 unida, 2 con Nymora curando, 4 con Nymora dañando, 8 confundido por Nymora)
        // 83: Zeek (petróleo 0–3, 4 rodando, 8 detenido, 16 respirando fuego)
        // 82: Juice (1 envenenado por el dardo, 2 intoxicado por la pasiva, 4 Juice con la nube)
        // 81: Azka (1 recast, 2 brillo de alcanzado, 4 canal, 8 desenvaine listo)
        // 80: Pippin (1 de oro, 2 marcado, 4 canal de la ulti, monedas <<3; el de oro y la marca valen para cualquiera)
        // 79: Hazak (1 furia, 2 giro, furia <<2)
        // 78: Om (1 Sacrificio activo, 2 −10% de la pasiva)
        // 77: Eliza (1 estrella lista, cuenta <<1) · 16 = buff del Manto (cualquiera)
        // 74: distancia del punto del gancho K.O.
        // 73: avance de la canalización K.O. / ángulo del gancho
        // 70: ángulo del paraguas / avance del salto
        // 68: habilidades que se pueden volver a apretar ahora (bit por slot) — el HUD no las muestra en recarga
        // Zinro: 67 bits (visto por el halcón 1, atrapado 2, atado 4, halcón fuera 8, +10% de caza 16)
        // Zizzer: 66 bits (golpe de sombra listo 1, confundido por Zizzer 2, vulnerable por espantapájaros 4)
        // Rin: 65 bits (dash 1, canalizando 2, marcado por Rin 4, salto largo 8)
        // Smok: 64 bits (hundido 1, en el ocaso 2, canalizando 4, ocaso activo 8, confundido por Smok 16)
        // Athena: 61 bits (escudo volando 1, cargando 2, grito 4, 8×golpes potenciados), 62 carga del escudo ×10, 63 cortes hechos
        // Bambaa: 60 bits (confundido por el muñeco 1, prisa 2, canalizando 4, maldito por el vudú 8)
        // Golagore: 56 bits (embiste 1, salto 2, núcleo 4, coraza 8, siguiente habilidad quema 16), 57 progreso del salto ×100, 58 núcleo ×10, 59 daño guardado
        // 51 tajos que quedan, 52 acumulaciones de Kiro, 53 bits (confuso 1, tornado 2, dash 4, arena 8×nivel), 54 golpes de tormenta que quedan, 55 progreso del ocultamiento
        // 46–48: marca de la ola de Ora (x, y), 49: acelerado por la ola / levantado por un géiser, 50: gotas de la pasiva
        // 36: Zel en el aire (1–101), 37: Arrasar activo; 38: Zeal canalizando el Festín (2), 39: Festín restante ×10, 40: gota de Zeal (nivel×100 + progreso), 41: escudo de sangre de Zeal
        // 35: Aldor — medidor del Temple (−1 = activo o en recarga)
        // 34: Lei — impactos que quedan (+10 canalizando) o abanicos que quedan
        // 31: gotas de Vatrius; 32–33: punto de regreso de la Estocada
        // 30: mecha de Jürgen 0–1
        // 27: carga del Castigo 0–1; 28: proyectiles de Chaos que quedan; 29: daño extra del Pozo (Fatum)
        // 25: (Seba 05-11) golpes del Vacío recibidos; 26: acumulaciones de Resonancia rúnica (Æthar)
        // 23: (Seba 02-11) f3 — 1 encantado, 2 polvo (Vario), 4 en el polvo, 8 en el armario, 16 acumulaciones de Vario, 32 canalizando el armario; 24: acumulaciones de Vario
        // 22: (Seba 31-10) timers del Mayhem por enemigo [id, golpe 0–1, aturdir 0–1]
        // 20: puños del fénix que quedan; 21: carga de la patada (Ash)
        // 19: hacia dónde salen las dagas de Shai
        fx.apuntaMiller ? +fx.apuntaMiller.a0.toFixed(2) : 0, fx.apuntaMiller ? +fx.apuntaMiller.a.toFixed(2) : 0,
        // 90: Arkion (1 escudo, 2 pesado, 4 zona, 8 ulti, 16 provocado por Arkion, 32 casteando, 64·n enemigos en la zona)
        // 88: Miller, hacia dónde apunta (ya limitado al cono)
        // 87: Miller, dirección fija del cono de la ulti
        // 86: Ton (1 por eructar, 2 trago, 4 lanzando botellas, 8 borracho por Ton)
        // 84: Nymora (1 unida, 2 con Nymora curando, 4 con Nymora dañando, 8 confundido por Nymora)
        // 83: Zeek (petróleo 0–3, 4 rodando, 8 detenido, 16 respirando fuego)
        // 82: Juice (1 envenenado por el dardo, 2 intoxicado por la pasiva, 4 Juice con la nube)
        // 81: Azka (1 recast, 2 brillo de alcanzado, 4 canal, 8 desenvaine listo)
        // 80: Pippin (1 de oro, 2 marcado, 4 canal de la ulti, monedas <<3; el de oro y la marca valen para cualquiera)
        // 79: Hazak (1 furia, 2 giro, furia <<2)
        // 78: Om (1 Sacrificio activo, 2 −10% de la pasiva)
        // 77: Eliza (1 estrella lista, cuenta <<1) · 16 = buff del Manto (cualquiera)
        // 74: distancia del punto del gancho K.O.
        // 73: avance de la canalización K.O. / ángulo del gancho
        // 70: ángulo del paraguas / avance del salto
        // 68: habilidades que se pueden volver a apretar ahora (bit por slot) — el HUD no las muestra en recarga
        // Zinro: 67 bits (visto por el halcón 1, atrapado 2, atado 4, halcón fuera 8, +10% de caza 16)
        // Zizzer: 66 bits (golpe de sombra listo 1, confundido por Zizzer 2, vulnerable por espantapájaros 4)
        // Rin: 65 bits (dash 1, canalizando 2, marcado por Rin 4, salto largo 8)
        // Smok: 64 bits (hundido 1, en el ocaso 2, canalizando 4, ocaso activo 8, confundido por Smok 16)
        // Athena: 61 bits (escudo volando 1, cargando 2, grito 4, 8×golpes potenciados), 62 carga del escudo ×10, 63 cortes hechos
        // Bambaa: 60 bits (confundido por el muñeco 1, prisa 2, canalizando 4, maldito por el vudú 8)
        // Golagore: 56 bits (embiste 1, salto 2, núcleo 4, coraza 8, siguiente habilidad quema 16), 57 progreso del salto ×100, 58 núcleo ×10, 59 daño guardado
        // 51 tajos que quedan, 52 acumulaciones de Kiro, 53 bits (confuso 1, tornado 2, dash 4, arena 8×nivel), 54 golpes de tormenta que quedan, 55 progreso del ocultamiento
        // 46–48: marca de la ola de Ora (x, y), 49: acelerado por la ola / levantado por un géiser, 50: gotas de la pasiva
        // 36: Zel en el aire (1–101), 37: Arrasar activo; 38: Zeal canalizando el Festín (2), 39: Festín restante ×10, 40: gota de Zeal (nivel×100 + progreso), 41: escudo de sangre de Zeal
        // 35: Aldor — medidor del Temple (−1 = activo o en recarga)
        // 34: Lei — impactos que quedan (+10 canalizando) o abanicos que quedan
        // 31: gotas de Vatrius; 32–33: punto de regreso de la Estocada
        // 30: mecha de Jürgen 0–1
        // 27: carga del Castigo 0–1; 28: proyectiles de Chaos que quedan; 29: daño extra del Pozo (Fatum)
        // 25: (Seba 05-11) golpes del Vacío recibidos; 26: acumulaciones de Resonancia rúnica (Æthar)
        // 23: (Seba 02-11) f3 — 1 encantado, 2 polvo (Vario), 4 en el polvo, 8 en el armario, 16 acumulaciones de Vario, 32 canalizando el armario; 24: acumulaciones de Vario
        // 22: (Seba 31-10) timers del Mayhem por enemigo [id, golpe 0–1, aturdir 0–1]
        // 20: puños del fénix que quedan; 21: carga de la patada (Ash)
        // 19: hacia dónde salen las dagas de Shai
        (fx.escudoArkion ? 1 : 0) | (fx.pesadoArkion ? 2 : 0) | (fx.corrupcionArkion ? 4 : 0) | (fx.bastionArkion ? 8 : 0) | (fx.provocadoArkion ? 16 : 0) | (fx.canalEscudoArkion || fx.canalOndaArkion ? 32 : 0) | (fx.canalEscudoArkion ? 256 : 0) | ((fx.corrupcionArkion ? Math.min(3, fx.corrupcionArkion.n || 0) : 0) << 6),
        (fx.ratasIkik ? 1 : 0) | (fx.canalMartilloIkik ? 2 : 0) | (fx.saltoIkik ? 4 : 0) | (fx.tunelIkik ? 8 : 0) | (fx.montaIkik ? 64 : 0) | (fx.canalTunelIkik ? 128 : 0) | ((fx.marcaIkik ? fx.marcaIkik.n : 0) << 4), fx.saltoIkik ? +Math.min(1, fx.saltoIkik.e / fx.saltoIkik.T).toFixed(2) : fx.canalMartilloIkik ? +Math.min(1, 1 - fx.canalMartilloIkik.resta / HABILIDADES.martilloIkik.canal).toFixed(2) : 0,   // 91: Ikik (1 ratas, 2 alza el bastón, 4 saltando, 8 bajo tierra, 64 montado, 128 escarbando, 16·n marcas que tiene); 92: Ikik, avance del salto o del alzado (0–1)
        (fx.avanceReuk ? 1 : 0) | (fx.dashReuk ? 2 : 0) | (fx.parryReuk ? 4 : 0) | (fx.canalCorteReuk ? 8 : 0) | (fx.conoReuk && fx.conoReuk.n === 1 ? 16 : 0) | (fx.conoReuk ? 32 : 0) | (fx.saltoReuk ? 64 : 0) | (fx.filoReuk ? 128 : 0) | (fx.impulsoReuk ? 256 : 0) | (fx.vulneraReuk ? 512 : 0),
        fx.avanceReuk ? +Math.min(1, fx.avanceReuk.e / (HABILIDADES.avanceReuk.golpes * HABILIDADES.avanceReuk.cada)).toFixed(2) : fx.canalCorteReuk ? +Math.min(1, 1 - fx.canalCorteReuk.resta / fx.canalCorteReuk.T).toFixed(2) : fx.saltoReuk ? +(fx.saltoReuk.fase === 'sube' ? Math.min(1, fx.saltoReuk.e / HABILIDADES.corteReuk.salto) : fx.saltoReuk.fase === 'cae' ? Math.max(0, 1 - fx.saltoReuk.e / HABILIDADES.corteReuk.cae) : 1).toFixed(2) : 0,
        fx.conoReuk ? +fx.conoReuk.a0.toFixed(2) : 0, fx.conoReuk ? +fx.conoReuk.a.toFixed(2) : 0,
        (fx.impulsoHamsa ? 1 : 0) | (fx.prisaHamsa ? 2 : 0) | (p.orbeHamsa && this.zones.includes(p.orbeHamsa) ? 4 : 0) | (fx.lanzaHamsa ? 8 : 0), fx.lanzaHamsa ? +fx.lanzaHamsa.a.toFixed(2) : 0, fx.prisaHamsa ? fx.prisaHamsa.n : 0, this.snapMaya(p), ...this.snapRonin(p), this.snapAnya(p), this.snapHenrik(p), this.snapBuki(p), this.snapClare(p), this.snapMop ? this.snapMop(p) : 0, this.snapParts ? this.snapParts(p) : 0, this.esParts && this.esParts(p) ? (Math.ceil(p.fx.escudoBasParts ? p.fx.escudoBasParts.hp : 0) | (Math.ceil(p.fx.escudoHabParts ? p.fx.escudoHabParts.hp : 0) << 7)) : 0, Math.round(this.velocidadDe(p)), this.snapEstados ? this.snapEstados(p) : 0, this.snapPasiva ? this.snapPasiva(p) : 0]);   // tercero desde el final: velocidad efectiva del anfitrión (red V18.4 de lola_123)   // último: pasiva (pasivas.js)   // 111: escudos de Parts   // 110: Parts   // 109: Mop   // 108: Clare   // 105: Anya; 106: Henrik   // 100: Maya (cargas de la pasiva 0–10, 64 en recarga)   // 98: cuántas veces se sumó la prisa del rayo   // 97: ángulo del brazo al lanzar   // 96: Hamsa (1 ulti, 2 prisa del rayo, 4 orbe en vuelo)   // 92: Reuk (1 avanza, 2 dash, 4 parry, 8 carga el corte, 16 cono del 2.º en el piso, 32 con cono, 64 en el aire, 128 filo listo, 256 impulso, 512 vulnerable a un Reuk); 93: Reuk, avance (0–1) o altura del salto (0–1); 94: centro del cono; 95: apunte dentro del cono   // 90: Ikik (1 ratas, 2 alza el bastón, 4 saltando, 8 bajo tierra, 16·n marcas que tiene); 91: Ikik, avance del salto o del alzado (0–1)   // 89: Arkion (1 escudo, 2 pesado, 4 zona, 8 ulti, 16 provocado por Arkion, 32 casteando, 64·n enemigos en la zona)   // 88: Miller, hacia dónde apunta (ya limitado al cono)   // 87: Miller, dirección fija del cono de la ulti   // 86: Ton (1 por eructar, 2 trago, 4 lanzando botellas, 8 borracho por Ton)   // 84: Nymora (1 unida, 2 con Nymora curando, 4 con Nymora dañando, 8 confundido por Nymora)   // 83: Zeek (petróleo 0–3, 4 rodando, 8 detenido, 16 respirando fuego)   // 82: Juice (1 envenenado por el dardo, 2 intoxicado por la pasiva, 4 Juice con la nube)   // 81: Azka (1 recast, 2 brillo de alcanzado, 4 canal, 8 desenvaine listo)   // 80: Pippin (1 de oro, 2 marcado, 4 canal de la ulti, monedas <<3; el de oro y la marca valen para cualquiera)   // 79: Hazak (1 furia, 2 giro, furia <<2)   // 78: Om (1 Sacrificio activo, 2 −10% de la pasiva)   // 77: Eliza (1 estrella lista, cuenta <<1) · 16 = buff del Manto (cualquiera)   // 74: distancia del punto del gancho K.O.   // 73: avance de la canalización K.O. / ángulo del gancho   // 70: ángulo del paraguas / avance del salto   // 68: habilidades que se pueden volver a apretar ahora (bit por slot) — el HUD no las muestra en recarga   // Zinro: 67 bits (visto por el halcón 1, atrapado 2, atado 4, halcón fuera 8, +10% de caza 16)   // Zizzer: 66 bits (golpe de sombra listo 1, confundido por Zizzer 2, vulnerable por espantapájaros 4)   // Rin: 65 bits (dash 1, canalizando 2, marcado por Rin 4, salto largo 8)   // Smok: 64 bits (hundido 1, en el ocaso 2, canalizando 4, ocaso activo 8, confundido por Smok 16)   // Athena: 61 bits (escudo volando 1, cargando 2, grito 4, 8×golpes potenciados), 62 carga del escudo ×10, 63 cortes hechos   // Bambaa: 60 bits (confundido por el muñeco 1, prisa 2, canalizando 4, maldito por el vudú 8)   // Golagore: 56 bits (embiste 1, salto 2, núcleo 4, coraza 8, siguiente habilidad quema 16), 57 progreso del salto ×100, 58 núcleo ×10, 59 daño guardado   // 51 tajos que quedan, 52 acumulaciones de Kiro, 53 bits (confuso 1, tornado 2, dash 4, arena 8×nivel), 54 golpes de tormenta que quedan, 55 progreso del ocultamiento   // 46–48: marca de la ola de Ora (x, y), 49: acelerado por la ola / levantado por un géiser, 50: gotas de la pasiva   // 36: Zel en el aire (1–101), 37: Arrasar activo; 38: Zeal canalizando el Festín (2), 39: Festín restante ×10, 40: gota de Zeal (nivel×100 + progreso), 41: escudo de sangre de Zeal   // 35: Aldor — medidor del Temple (−1 = activo o en recarga)   // 34: Lei — impactos que quedan (+10 canalizando) o abanicos que quedan   // 31: gotas de Vatrius; 32–33: punto de regreso de la Estocada   // 30: mecha de Jürgen 0–1   // 27: carga del Castigo 0–1; 28: proyectiles de Chaos que quedan; 29: daño extra del Pozo (Fatum)   // 25: (Seba 05-11) golpes del Vacío recibidos; 26: acumulaciones de Resonancia rúnica (Æthar)   // 23: (Seba 02-11) f3 — 1 encantado, 2 polvo (Vario), 4 en el polvo, 8 en el armario, 16 acumulaciones de Vario, 32 canalizando el armario; 24: acumulaciones de Vario   // 22: (Seba 31-10) timers del Mayhem por enemigo [id, golpe 0–1, aturdir 0–1]   // 20: puños del fénix que quedan; 21: carga de la patada (Ash)   // 19: hacia dónde salen las dagas de Shai   // 93: Reuk (bits), 94: Reuk avance/altura, 95–96: Reuk cono (centro, apunte), 97: Hamsa (bits), 98: Hamsa brazo, 99: Hamsa prisa
    }
    return {
      t: 's', ph: this.phase, tm: +Math.max(0, this.timer).toFixed(1), ar: Math.round(this.arenaR),
      ts: this.tsLogico === undefined ? undefined : Math.round(this.tsLogico),   // V18.4: tiempo lógico del anfitrión en ms (opcional: un invitado viejo lo ignora, y sin él se usa la hora de llegada)
      p: ps,
      u: this.units.map(u => [u.id, u.kind, Math.round(u.x), Math.round(u.y), r1(u.hp), u.maxHp, u.owner, +u.facing.toFixed(2),
        (u.fx.dot ? 4 : 0) | (u.fx.fuegoAzul ? 8192 : 0) | (u.fuego || (u.kind === 'lanza' && this.players.get(u.owner)?.fx.llama) ? 16384 : 0) | (u.fx.burn ? 16 : 0) | (u.fx.vuln ? 256 : 0) | (u.carga > 0 ? 512 : 0) | (u.fx.bombaPegada ? 1024 : 0) | (u.armada ? 2048 : 0) | (u.revelada > this.combatTime ? 262144 : 0) | (u.fx.aturdido ? 32768 : 0) | (u.fx.ampRunico ? 65536 : 0), u.dur ? +Math.max(0, u.dur - u.t).toFixed(1) : 0,
        u.kind === 'lanza' ? u.estado : (u.tipo || null), u.kind === 'arenaEstepa' ? +(u.mult || 1).toFixed(1) : u.elite ? 1 : 0]),
      pr: this.projectiles.map(q => [q.id, Math.round(q.x), Math.round(q.y), q.spr, q.colorIdx, +Math.atan2(q.vy, q.vx).toFixed(2), q.owner]),
      z: this.zones.map(z => [z.id, Math.round(z.x), Math.round(z.y), z.r, z.kind, +(1 - z.t / z.total).toFixed(2), +(z.a || 0).toFixed(2), +(z.w || 0).toFixed(2), Math.round(z.ox || 0), Math.round(z.oy || 0), z.owner || 0, +(z.oculto || 0).toFixed(2), z.revelada > this.combatTime ? 1 : 0]),
      pv: this.modo === 'pve' && this.pve ? this.pveSnap() : null,
      vc: this.vc ? this.vcSnap() : null,
      bd: this.cm ? this.cmSnap() : null,
      sa: this.sa ? this.saSnap() : null,
      as: this.as ? this.asSnap() : null,
      hpt: this.snapPortalesHenrik ? this.snapPortalesHenrik() : null,
      zo: this.objetivos ? { ab: Math.max(0, Math.ceil(CONFIG.OBJETIVOS.apertura - this.combatTime)), o: this.objetivos.map(o => [o.x, o.y, this.colorDeEquipo(o.dueno), this.colorDeEquipo(o.equipo), +(o.prog / CONFIG.OBJETIVOS.captura).toFixed(2), o.disputado ? 1 : 0, o.dueno, o.lado]), ck: !CONFIG.CUCKO.activo ? 0 : this.cucko ? -1 : Math.max(0, Math.ceil(this.cuckoT || 0)) } : null,
      ev: events,
    };
  }

  meta() {
    this.metaDirty = false;
    return {
      t: 'm', phase: this.phase, round: this.round, hostId: this.hostId, timer: this.timer, modo: this.modo, mapa: this.mapa || null, pausa: !!this.pausa,
      draft: this.draft ? { turnos: this.draft.turnos, paso: this.draft.paso } : null, bans: this.bans || [], listo: !!this.draftListo, comp: !!this.competitivo, roles: this.rolesSala || null,
      equipos: this.modo === 'equipos' ? this.equipos : null, marcador: this.marcador || null, killsMeta: this.killsMeta(), equipoGanador: this.equipoGanador || null,
      pve: this.modo === 'pve' && this.pve ? this.pveMeta() : null,
      players: [...this.players.values()].map(p => ({
        id: p.id, name: p.name, bot: p.bot, muneco: !!p.esMuneco, colorIdx: p.colorIdx, lives: p.lives, puntos: p.puntos,
        ready: p.ready, connected: p.connected, build: p.build, st: p.st,
        xp: Math.floor(p.xp || 0), xpSig: this.modo === 'pve' ? PVE.XP_SIG(p.build.nivelH || 1) : 0, stN: p.stN, stT: p.stT,
      })),
      results: this.results, winner: this.winner, sala: this.sala || null, partidaSrv: this.partidaSrv || null,
    };
  }
}
