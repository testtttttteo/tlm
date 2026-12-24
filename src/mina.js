// =====================================================================
//  TREELINE — MAPA «MINA» PARA ASEDIO (Seba 22-12). 10% más chico que la
//  Fortaleza. Un barranco parte la mina de lado a lado: se cruza por el
//  puente de los rieles (centro) o por el puente colgante (este); el
//  puente del oeste está cortado. Sin campamentos.
//  Objetivo: un carro con dinamita sobre los rieles. Avanza hacia la caja
//  rival si hay héroes de un solo equipo a su lado (1 lento, 2 más, 3 o
//  más rápido). Un rival en el radio lo frena. Si nadie lo empuja en 5 s,
//  vuelve al punto medio. Si llega a la caja, le quita 30% de su vida
//  total, sin importar la resistencia.
// =====================================================================
const MINA = {
  radio: 684,                                  // Seba: 10% menos que la Fortaleza (760)
  cajaY: -482, baseY: -596, baseR: 70,         // (C) misma proporción
  carro: { radio: 85, vel: [0, 20, 29, 38], espera: 5, vuelve: 24, dano: 0.3, meta: 436, entrada: 345, lanzado: 40, reaparece: 20 },   // Seba: 5 s y 30% · (C) radio, velocidades y 20 s para el siguiente carro
  // [x, y, r]: puerta de vigas, pared de roca y peñones. Se reflejan en x y en y
  muralla: [[72, -345, 22], [112, -341, 20], [146, -343, 21], [178, -346, 20], [308, -352, 34], [350, -372, 24]],
  arboles: [[250, -150], [470, -225]],         // hongos gigantes: tapan como los árboles
  // Barranco [x1, y1, x2, y2, medio ancho]: solo frena cuerpos; las balas pasan por encima
  barranco: [[-760, 0, -412, 0, 44], [-262, 0, -100, 0, 44], [100, 0, 262, 0, 44], [412, 0, 760, 0, 44]],
  puentes: { centro: 56, lado: [306, 368] },
};
function empujaBarranco(e, rad) { const R = ROCAS_MAPA; ROCAS_MAPA = []; vcEmpujar(e, rad); ROCAS_MAPA = R; }
const esAsedio = (m) => m === 'fortaleza' || m === 'mina';
const MINA_ROCAS = asEspY(asEspX(MINA.muralla)), MINA_HONGOS = asEspY(asEspX(MINA.arboles.map(([x, y]) => [x, y, 1]))).map(([x, y]) => [x, y]);
const MINA_NODOS = [...asEspY(asEspX([[0, -290, 1], [0, -400, 1], [240, -300, 1], [240, -410, 1], [430, -330, 1], [420, -440, 1], [150, -230, 1], [130, -470, 1], [0, -90, 1], [130, -90, 1], [337, -80, 1], [337, -190, 1]])).map(([x, y]) => [x, y]),
  [0, 0], [337, 0], [-337, 0]];
const AS_FORTALEZA = { radio: AS.radio, cajaY: AS.caja.y, baseY: AS.base.y, baseR: AS.base.r };
{
  NOMBRE_MAPA.mina = 'Mina';
  const usa = usarMapa;
  usarMapa = function (m) {
    const mina = m === 'mina', D = mina ? MINA : AS_FORTALEZA;
    AS.radio = D.radio; AS.caja.y = D.cajaY; AS.base.y = D.baseY; AS.base.r = D.baseR;
    usa(mina ? 'fortaleza' : m);
    AS_ROCAS_ACT = mina ? MINA_ROCAS : AS_ROCAS; AS_NODOS_ACT = mina ? MINA_NODOS : AS_NODOS; AS_BARRANCO = mina ? MINA.barranco : [];
    if (!mina) return;
    MAPA_ACTUAL = 'mina'; CONFIG.ARBOLES = MINA_HONGOS; ROCAS_MAPA = MINA_ROCAS; LAVA_MAPA = MINA.barranco;
  };
  const G = Game.prototype, ini = G.iniciarAsedio, choque = G.chocarRocas;
  // Seba (22-12): el barranco — Parts lo cruza mientras lo arrastra el gancho; el túnel de Ikik no pasa por debajo
  G.chocarRocas = function (e, rad) {
    if (this.mapa !== 'mina' || !e.fx || !e.fx.ganchoParts) return choque.call(this, e, rad);
    LAVA_MAPA = []; choque.call(this, e, rad); LAVA_MAPA = MINA.barranco;
  };
  // Seba (22-12): Takichi, Vatrius, Azka y Reuk van por el suelo: su corte llega hasta el borde del barranco. Acorta `fin` ahí
  G.frenaSuelo = function (p, fin) {
    if (this.mapa !== 'mina') return;
    const R = CONFIG.RADIO_JUGADOR - 2, x0 = p.x, y0 = p.y, dx = fin.x - x0, dy = fin.y - y0, n = Math.ceil(Math.hypot(dx, dy) / 4);
    for (let i = 1; i <= n; i++) {
      const x = x0 + dx * i / n, y = y0 + dy * i / n;
      if (MINA.barranco.some(([x1, , x2, , r]) => Math.hypot(x - Math.max(x1, Math.min(x2, x)), y) < r + R)) { fin.x = x0 + dx * (i - 1) / n; fin.y = y0 + dy * (i - 1) / n; return; }
    }
  };
  const tunel = G.tunelIkikTick;
  G.tunelIkikTick = function (p, dt) { if (this.mapa === 'mina') empujaBarranco(p, CONFIG.RADIO_JUGADOR); return tunel.call(this, p, dt); };
  G.iniciarAsedio = function () {
    ini.call(this);
    if (!this.as || this.mapa !== 'mina') return;
    this.as.campos = [];
    this.as.carro = { y: 0, eq: null, n: 0, frena: false, solo: 0, falta: 0 };
  };
  const tropas = G.asTropas;
  G.asTropas = function (dt) { tropas.call(this, dt); if (this.as && this.as.carro && !this.objGanador) this.carroMina(dt); };
  G.carroMina = function (dt) {
    const C = this.as.carro, K = MINA.carro;
    if (C.falta > 0) { C.falta -= dt; if (C.falta <= 0) { C.falta = 0; C.y = 0; C.solo = 0; C.lanzado = false; this.emit({ k: 'poof', x: 0, y: 0 }); this.emit({ k: 'anuncio', s: '¡HAY OTRO CARRO CON DINAMITA!', chico: true }); } return; }
    if (C.lanzado) {   // Seba (22-12): ya entró a la base enemiga — nadie lo frena ni lo empuja, sigue solo hasta la caja
      C.y += Math.sign(C.y) * K.lanzado * dt;
      if (Math.abs(C.y) >= K.meta) this.explotaCarroMina(C.y > 0 ? 'B' : 'A');
      return;
    }
    const hay = { A: 0, B: 0 };
    for (const p of this.players.values()) if (p.alive && !p.capaRonin && !this.fueraDeJuego(p) && Math.hypot(p.x, p.y - C.y) <= K.radio + CONFIG.RADIO_JUGADOR * 0.5) hay[this.teamOf(p.id)]++;
    C.frena = hay.A > 0 && hay.B > 0;
    const eq = C.frena ? null : hay.A ? 'A' : hay.B ? 'B' : null;
    C.n = eq ? Math.min(3, hay[eq]) : 0;
    if (eq !== C.eq) { C.eq = eq; if (eq && this.combatTime - (C.avisoT ?? -99) > 12) { C.avisoT = this.combatTime; this.emit({ k: 'anuncio', s: `EL ${eq === 'A' ? 'AZUL' : 'ROJO'} EMPUJA EL CARRO`, chico: true }); } }
    if (eq) {
      C.solo = 0; C.y += (eq === 'A' ? 1 : -1) * K.vel[C.n] * dt;   // el azul (norte) lo lleva al sur, y al revés
      if (Math.abs(C.y) >= K.entrada && Math.sign(C.y) === (eq === 'A' ? 1 : -1)) {
        C.lanzado = true; C.eq = eq; C.n = 0; C.frena = false; C.solo = 0;
        this.emit({ k: 'anuncio', s: `¡EL CARRO ENTRÓ A LA BASE ${eq === 'A' ? 'ROJA' : 'AZUL'}!` });
      }
      return;
    }
    if (C.frena) { C.solo = 0; return; }   // disputado: quieto
    C.solo += dt;
    if (C.solo >= K.espera && C.y) { const paso = K.vuelve * dt; C.y = Math.abs(C.y) <= paso ? 0 : C.y - Math.sign(C.y) * paso; }
  };
  G.explotaCarroMina = function (victima) {
    const C = this.as.carro, K = MINA.carro, u = this.as.cajas[victima];
    C.falta = K.reaparece; C.lanzado = false; C.eq = null; C.n = 0;
    this.emit({ k: 'explotaCarro', x: 0, y: (C.y | 0), y2: u.y | 0 });
    this.emit({ k: 'boom', x: u.x | 0, y: u.y | 0, r: 110 });
    if (!u.alive) return;
    const quita = Math.min(u.hp, u.maxHp * K.dano);   // directo: ni resistencia de caja crítica ni de habilidades
    u.hp -= quita; this.numero && this.numero(u, quita, null, false, false);
    this.emit({ k: 'anuncio', s: `¡EL CARRO REVIENTA LA CAJA ${victima === 'A' ? 'AZUL' : 'ROJA'}!` });
    if (u.hp <= 0.01) { u.hp = 0; this.killUnit(u, null, true); }
  };
  const snap = G.asSnap;
  G.asSnap = function () {
    const s = snap.call(this), C = this.as.carro;
    if (C) s.ca = [Math.round(C.y), C.eq === 'A' ? 1 : C.eq === 'B' ? 2 : 0, C.n, C.frena ? 1 : 0, C.falta > 0 ? Math.ceil(C.falta) : 0, C.y && C.solo > 0 ? Math.max(1, Math.ceil(MINA.carro.espera - C.solo)) * (C.solo < MINA.carro.espera ? 1 : -1) : 0, C.lanzado ? 1 : 0];
    return s;
  };
  // Bots: la mayoría empuja o frena el carro; uno queda libre para pelear y atacar la caja
  const bot = botAsedio;
  botAsedio = function (game, p, target, vida) {
    const S = game.as, C = S && S.carro;
    if (!C || C.falta > 0 || C.lanzado || vida < 0.3) return bot(game, p, target, vida);
    const eq = game.teamOf(p.id), inp = p.input, suya = S.cajas[eq === 'A' ? 'B' : 'A'];
    const mios = [...game.players.values()].filter(q => q.bot && game.teamOf(q.id) === eq).map(q => q.id).sort(), k = Math.max(0, mios.indexOf(p.id));
    const malo = (eq === 'A' ? -C.y : C.y) > 120;   // el carro viene hacia nuestra caja: van todos
    if (!malo && (k % 3 === 2 || (dist(suya, p) < 200 && vida > 0.5))) return bot(game, p, target, vida);
    const at = p.st.ataque, alcance = at.tipo === 'melee' || !at.alcance ? (at.rango || 40) + CONFIG.RADIO_JUGADOR - 8 : at.alcance - 25;
    const d = Math.hypot(p.x, p.y - C.y), ve = target && asLibre(p.x, p.y, target.x, target.y, 4), dt = target ? dist(target, p) : 1e9;
    inp.a = null;
    if (target && !target.esUnidad && ve && dt < 170 && d < 160) return false;   // rival encima, cerca del carro: pelea
    const lado = (k % 2 ? 1 : -1) * 34, gx = lado, gy = C.y + (eq === 'A' ? -22 : 22);
    p.asT = (p.asT || 0) - 1 / 30;
    if (p.asT <= 0 || !p.asWp || Math.hypot(p.asMeta[0] - gx, p.asMeta[1] - gy) > 60) { p.asWp = asRuta(p, gx, gy); p.asMeta = [gx, gy]; p.asT = 0.4; }
    const [wx, wy] = Math.hypot(p.asWp[0] - p.x, p.asWp[1] - p.y) < 20 ? [gx, gy] : p.asWp, dd = Math.hypot(wx - p.x, wy - p.y);
    if (dd > 10) { inp.mx = (wx - p.x) / dd; inp.my = (wy - p.y) / dd; } else inp.mx = inp.my = 0;
    inp.atk = !!target && dt < alcance && !!ve;
    return true;
  };
}
