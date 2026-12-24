// =====================================================================
//  LOLA — CONFIGURACIÓN
//  Todos los números viven aquí. Son valores de partida (ver la ficha
//  claude/lola/heroes-lola.md). Escala: ~200–300 de vida.
// =====================================================================

const CONFIG = {
  MAX_JUGADORES: 10,   // Seba (05-12): hasta 5v5 (antes 6, por el 3v3; todos contra todos sigue con 4 como máximo)
  MAX_FFA: 4,
  // Seba (09-11): flecha de rendimiento en los retratos del inicio, según el último parche (los cambios generales no cuentan)
  RENDIMIENTO: { parche: 'V6.5', sube: ['aldor', 'jurgen', 'vario'], baja: [], igual: ['legios', 'tenebris'] },
  // Seba (09-11): Arena de entrenamiento — 6 muñecos (3 juntos para probar rebotes) que cuentan como héroes
  ENTRENO: { vida: 1000, ventana: 10, muestra: 3, munecos: [[-260, -160], [0, -300], [260, -160], [200, 150], [250, 200], [200, 250]], heroeMuneco: 'biteroi' },

  // ---- Partida ----
  VIDAS_INICIALES: 5,           // demo: 5 vidas para partidas más cortas
  VIDAS_PERDIDAS_POR_POSICION: { 2: [0, 1], 3: [0, 0, 1], 4: [0, 0, 1, 1] },
  RONDAS_PARA_GANAR: 3,
  // Seba (29-10): draft con baneos. A = azul, B = rojo. 2v2: el orden de Seba; 1v1: versión recortada (cada uno banea 2 y elige 1).
  DRAFT_BAN: {
    turnos2v2: [['A', 'ban'], ['B', 'ban'], ['A', 'pick'], ['B', 'pick'], ['A', 'ban'], ['B', 'ban'], ['B', 'pick'], ['A', 'pick']],
    turnos3v3: [['A', 'ban'], ['B', 'ban'], ['B', 'ban'], ['A', 'pick'], ['B', 'pick'], ['A', 'ban'], ['A', 'ban'], ['B', 'ban'], ['B', 'pick'], ['A', 'pick'], ['A', 'pick'], ['B', 'pick']],   // Seba (10-11, V5.8): 6 baneos y 6 picks
    turnos5v5: [['A', 'ban'], ['B', 'ban'], ['A', 'ban'], ['B', 'ban'], ['A', 'pick'], ['B', 'pick'], ['B', 'pick'], ['A', 'pick'], ['A', 'pick'], ['B', 'ban'], ['A', 'ban'], ['B', 'pick'], ['B', 'pick'], ['A', 'pick'], ['A', 'pick'], ['B', 'pick']],   // (C) 6 baneos y 10 picks
    turnos1v1: [['A', 'ban'], ['B', 'ban'], ['A', 'pick'], ['B', 'ban'], ['A', 'ban'], ['B', 'pick']],
    porTurno: 30,     // segundos por turno (C); si se acaba, se elige o banea al azar
    esperaBot: 1.5,   // lo que tarda un bot en jugar su turno
  },
  REAPARECER: 5,                // todos contra todos
  REAPARECER_PASO: 2.5,         // 1v1 / 2v2 (Seba 29-10): 3 s la 1ª muerte, 6 s la 2ª…; (05-12): de a 2,5 s (2,5 · 5 · 7,5…); en pantalla se ve redondeado hacia arriba
  INVULNERABLE_REAPARECER: 1.5,   // Seba (28-10): al reaparecer, 1,5 s sin recibir daño (tampoco ataca ni lanza habilidades; sí se mueve)
  // 1v1 / 2v2 (Seba 28-10): una sola partida, sin rondas. Dos círculos al norte, uno en el lado de cada equipo.
  // Dos círculos neutrales (norte y sur): cualquier equipo toma cualquiera y se los roban. Se abren a los 25 s; 5 s solo dentro.
  // Gana quien, a la vez, tenga los dos círculos y lleve 10 kills (30 en 3v3). Tope de seguridad: 10 min (gana quien tenga más kills).
  OBJETIVOS: { puntos: [[0, -330, 'N'], [0, 330, 'S']],   // Seba (06-11, V5.1): dos círculos neutrales, norte y sur — ninguno es base de un equipo
                r: 70, apertura: 25, captura: 5, killsParaGanar: 10, killsParaGanar3v3: 30, killsParaGanar5v5: 50, duracionRonda: 600 },   // Seba (05-11, V4.8): 3v3 pide 30 kills
  // The Cucko (Seba 28-10): ave del terror encerrada en una cámara de piedra al sur. Quien da el último golpe
  // lleva a su equipo el status «Cucko»: +10% de daño a todo enemigo y -10% de daño recibido por 60 s (se pierde al morir).
  CUCKO: { activo: false,   // Seba (05-11, V4.7): The Cucko y los muros de su cámara quitados (true lo devuelve)
           x: 0, y: 330, camara: 112, abertura: 38, vida: 1200, dano: 60, cd: 2, aviso: 0.8, area: 60, alcance: 175, vel: 80,
           aparece: 60, reaparece: 90, buff: { dur: 60, dano: 1.1, recibe: 0.9 } },
  PUNTOS_POR_RONDA: 0,          // rework combate: sin puntos por ahora (todas las habilidades desde el inicio)
  // Seba (28-10): las ultis tienen recarga propia (cd en HABILIDADES) Y se llenan con daño; se necesitan las dos.
  // Al empezar la partida todas parten llenas pero con 45 s de espera.
  ULTI_INICIO: 35,   // Seba (28-10): 45 → 35
  CARGAS: 3,                    // cargas del ataque básico (todos los héroes)
  CADENCIA: 0.45,               // segundos mínimos entre dos disparos
  // Todos parten solo con el ataque básico. La ulti se aprende cuando ya tienes las otras dos.

  // ---- Tiempos (segundos) ----
  TIEMPO_MEJORAS: 25,
  TIEMPO_CUENTA_REGRESIVA: 3,
  TIEMPO_PICKS_LISTOS: 4,   // Seba (07-12): pausa con los picks a la vista antes de la partida
  TIEMPO_COMBATE: 90,
  TORMENTA_EMPIEZA: 50,
  TIEMPO_RESULTADOS: 6,

  // ---- Arena ----
  RADIO_ARENA: 520,
  RADIO_ARENA_MINIMO: 120,
  DANO_TORMENTA: 15,            // por segundo
  RADIO_JUGADOR: 18,            // 1 cuerpo = 36 unidades
  RADIO_COPA: 44,
  RADIO_ESCONDITE: 30,
  ARBOLES: [[0, -175], [-250, -70], [250, -90], [-150, 230], [170, 240], [0, 175]],
  // ---- Mapa «Volcán» (Seba 13-11): un segundo mapa de arena para 1v1 / 2v2 / 3v3, elegible en el menú y la sala.
  // Misma base del claro del bosque, 20% más amplio, con rocas (terreno sólido: frenan cuerpos y proyectiles, con las mismas
  // excepciones del muro de Aldor) y lava (no se cruza caminando ni con dash; los proyectiles, el jetpack, los parpadeos,
  // la 1.ª de Takichi y la vuelta de la estocada de Vatrius sí). Círculos al noroeste y al sureste; jefe neutral al centro.
  // Coordenadas de una mitad; la otra es el reflejo por el centro (x, y) → (−x, −y). Nombre y números (C).
  // ---- Mapa y modo «Cumbre» — captura la bandera (Seba 05-12). Montaña con borde de nubes, piso de tierra y arena,
  // mismo tamaño que el Volcán. La bandera nace al centro; mantenerla en tu base (tu círculo) llena tu medidor.
  // Lado A (azul) al oeste; B es el espejo x → −x. Números (C) salvo los de Seba.
  CUMBRE: {
    radio: 655,                          // Seba: del tamaño del Volcán; (05-12) 5% más amplio
    base: { x: -494, y: 0, r: 90 },      // Seba: la base es el círculo donde se aparece y donde se mantiene la bandera
    bandera: { abre: 25, zona: 50, primera: 2.5, recoger: 2, vuelve: 2, recogerR: 40, fuera: 20 },   /* Seba (07-12): 20 s con la bandera fuera de tu base → vuelve al centro */   // Seba: 25 s, 2,5 s la primera, 2 s del piso; (05-12) si nadie la pisa, en 2 s vuelve al centro
    medidor: 90,                         // Seba: 90 s con la bandera en tu base llenan el medidor (no baja)
    duracion: 600,                       // Seba: 10 min máx.: gana el medidor más lleno; (C) si empatan, quien tenga la bandera
    heleo: { puntos: [[0, -378], [0, 378]], r: 55, cura: 30, dura: [15, 30], recarga: 15 },   // Seba: curan 30/s a todos los que estén encima; (05-12) uno a la vez, norte o sur al azar, dura 15–30 s al azar y vuelve tras 15 s
    reaparecer: { base: 3, porMinuto: 1, max: 10 },
    // Muros de roca (círculos [x, y, r]; se reflejan en x y en y). Frenan cuerpos y proyectiles como las rocas del Volcán.
    anillo: { r: 158, roca: 24, angulos: [30, 45, 60, 120, 135, 150] },   // la cumbre: abierta al este y al oeste
    paso: { abre: 170, aviso: 3.75,   /* Seba (07-12): 40 s antes (3:30 → 2:50); tiemblan 25% menos (5 → 3,75 s) */   // Seba (05-12): las rocas tiemblan 5 s y explotan
      angulos: [75, 90, 105],   // Seba (05-12): 30 s antes (3:30) se derrumban las rocas norte y sur de la cumbre…
      crestas: [[-306, 186, 22], [-306, 223, 22], [-459, 274, 24], [-480, 310, 20]] },   // …y parte de las rocas junto a las bases: más entradas
    // Seba (05-12): todo 5% más amplio y los grupos de rocas un 4% más separados entre sí (mismo tamaño de roca)
    crestas: [[-306, 113, 22], [-306, 150, 22], [-306, 186, 22], [-306, 223, 22], [-306, 260, 22], [-327, 289, 20], [-186, 360, 26], [-218, 491, 30], [-459, 274, 24], [-480, 310, 20]],
    neblina: { primera: 90, cada: 90, dura: 25, ve: 120 },   // Seba (05-12): 30 s antes; norte, medio o sur al azar, sin aviso; dentro solo se ve de cerca
  },
  VOLCAN: {
    radio: 624,   // 520 × 1,2 (el borde es un mar de lava, no bosque)
    reaparecer: 0.85,   // Seba (13-11): reaparecer más atrás que en el Claro (0,68 del radio) para no calzar con una roca
    puntos: [[-330, -290, 'N'], [330, 290, 'S']],   // círculos: noroeste y sureste (por dentro siguen siendo N y S)
    rocas: [[-440, -110, 38], [-200, 75, 34], [-130, -210, 30], [-470, 250, 44], [-40, -440, 40], [170, -190, 30]],   // [x, y, radio]
    lava: [[-330, 420, -170, 500, 55], [-360, 40, -300, 150, 48]],   // [x1, y1, x2, y2, radio] (cápsulas)
    arboles: [[0, -210], [-290, -60], [-180, 290]],
    // Jefe del centro (Seba: «un objetivo al centro que dé un buff»). Pelea con quien lo ataca; si lo alejas, vuelve y se cura.
    // El equipo que da el último golpe gana el bufo (C: el mismo del Fantasma del modo Líneas, sin escudo).
    // Seba (13-11): golpea en área (golpe de lava con preparación visible).
    jefe: { x: 0, y: 0, primera: 60, reaparece: 90, aviso: 15, vida: 1500, dano: 40, cada: 1.6, carga: 0.55, area: 85, alcance: 40, vel: 110, radio: 22,
      correa: 260, regen: 0.15,
      bufo: { t: 60, cura: 5, dano: 0.05 } },   // Seba (13-11): +5 de vida por segundo a todo el equipo por 1 min y +5% de daño de todas las fuentes
  },

  // ---- Reglas comunes ----
  REGEN_VIDA: 10,               // por segundo   // Seba (05-11): 2 → 10, pero solo tras 1,5 s sin recibir daño
  REGEN_ESPERA: 1.5,
  ULTI_REQUISITO: 1.1,          // Seba (05-11): todas las ultis piden 10% más de daño
  MEJORA_NIVEL_2: 1.3,          // nivel 2 = +30% a los números principales
  CRECE_POR_NIVEL: 0.06,        // PvE: cada nivel del héroe sube 6% su vida y su daño
};

// Seba (29-10): dos casas para el draft (como Radiant y Dire). Nombres de Seba; descripción y emblema (C).
const CASAS = {
  aliados:   { nombre: 'Aliados', desc: 'Protectores del bosque y del reino.', glifo: 'escudoOro', fondo: 'caballero' },
  renegados: { nombre: 'Renegados', desc: 'Los que viven fuera de la ley y de la luz.', glifo: 'calavera', fondo: 'fuego' },
  errantes:  { nombre: 'Errantes', desc: 'Ni ley ni rebeldía: magos que no obedecen a nadie.', glifo: 'mascaraVario', fondo: 'errantes' },   // Seba (01-11): tercera casa
};

// ---------------------------------------------------------------------
//  HÉROES
//  ataque: tipo 'melee' (rango, arco) o 'proyectil' (alcance, vel, proj).
//  velAtaque = ataques por segundo. Básicos = daño físico.
//  habs: las 3 habilidades (la 3 es la ulti). Habilidades = daño mágico.
// ---------------------------------------------------------------------
const HEROES = {
  beast: {
    casa: 'aliados',
    nombre: "Su'rulfar", rol: 'Tanque / iniciador', fondo: 'beast', arma: 'garras',   // Seba (28-10): antes «The Beast»
    desc: 'Bestia de mucha vida: entra rodando y aturde a pedradas.',
    vida: 430, dano: 30, recarga: 1.2, ultiCarga: 354, velocidad: 168,   // Seba (29-10): daño 35 → 30 (la vida vuelve a 445)   // Seba (28-10): velocidad vuelve a 168
    ataque: { tipo: 'melee', rango: 60, arco: 120 },
    habs: ['lanzaPiedra', 'terremoto', 'mayhem'],
    pasiva: 'regenBestial',
  },
  lire: {
    casa: 'aliados',
    nombre: 'Lire', rol: 'Daño', fondo: 'lire', arma: aBase('lire') ? 'ninguna' : 'arco3',   // Seba (09-12): el arco (arco3) lo dibuja dibujaLire en la mano del modelo grande
    desc: 'Elfa arquera del bosque. Mucho daño a distancia; se cura bajo los árboles.',
    vida: 370, dano: 28, recarga: 1.0, ultiCarga: 287, velocidad: 165,   // Seba (05-11): vida 380 → 370   // Seba (29-10): vida 405 → 380
    ataque: { tipo: 'proyectil', proj: 'flecha', vel: 640, alcance: 440, radio: 5 },
    habs: ['torreta', 'fuga', 'ascensionElfica'],   // Seba (09-11): rework de la ulti (el Tiro del bosque queda sin uso)
    pasiva: 'savia',
  },
  nigromante: {
    casa: 'renegados',
    nombre: 'Karilthal', rol: 'Magia · invocador', fondo: 'nigromante', arma: 'baculoHueso',   // Seba (28-10): antes «Nigromante»
    desc: 'Brujo que revive a los muertos: esqueletos, maldiciones y un gólem.',
    vida: 385, dano: 25, recarga: 1.5, ultiCarga: 265, velocidad: 141,   // Seba (29-10): vida 395 → 385
    ataque: { tipo: 'proyectil', proj: 'sombra', vel: 460, alcance: 420, radio: 6 },
    habs: ['esqueletos', 'maldicion', 'golem'],
    pasiva: 'almas',
  },
  maidas: {
    casa: 'aliados',
    nombre: 'Maidas', rol: 'Magia · daño', fondo: 'maidas', arma: 'baston3',
    desc: 'Mago de la realeza: fuego, muros de hielo y un dragón que cobra su precio.',
    vida: 370, dano: 28, recarga: 1.4, ultiCarga: 287, velocidad: 141,
    ataque: { tipo: 'proyectil', proj: 'orbeFuego', vel: 440, alcance: 420, radio: 6 },
    habs: ['pulso', 'muro', 'dragon'],
    pasiva: 'sangreReal',
  },
  monh: {
    casa: 'aliados',
    nombre: 'Monh', rol: 'Sanador', fondo: 'monh', arma: 'bastonFarol',
    desc: 'Curandero vagabundo, un sacerdote sin religión. Sostiene al equipo con círculos y orbes de sanación.',
    vida: 359, dano: 18, recarga: 1.6, ultiCarga: 243, velocidad: 146,
    ataque: { tipo: 'proyectil', proj: 'orbe', vel: 440, alcance: 420, radio: 6 },
    habs: ['circulo', 'orbeVida', 'bendicion'],
    pasiva: 'eco',
  },
  biteroi: {
    casa: 'renegados',
    nombre: 'Biteroi', rol: 'Daño · control', fondo: 'biteroi', arma: 'bombaMano',
    desc: 'Científico calvo y quemado por sus propios inventos: bombas donde apunta, un jetpack que deja un pasillo de explosiones, minas escondidas y un bombazo que no perdona ni a él mismo.',
    vida: 370, dano: 41, recarga: 1.8,   // Seba (05-11): vida 375 → 370
    ultiCarga: 280, velocidad: 146,   // Seba (28-10): +15 al ataque y +25 a las habilidades
    ataque: { tipo: 'parabola', alcance: 380, area: 45, vuelo: 0.6 },
    habs: ['jetpack', 'mina', 'granBombazo'],   // Seba (28-10): el Jetpack reemplaza a la Bomba pegajosa
    pasiva: 'brasasBiteroi',   // Seba (22-12)
  },
  // Seba (28-10): dios del trueno que flota sobre una nube de tormenta
  rasho: {
    casa: 'aliados',
    nombre: 'Rasho', rol: 'Daño · magia', fondo: 'rasho', arma: 'rayoMano',
    desc: 'Dios del trueno que flota sobre una nube de tormenta. Frena con rayos que rebotan entre enemigos.',
    vida: 365, dano: 29, recarga: 1.24, ultiCarga: 280, velocidad: 141,   // Seba (29-10): daño 30 → 29; recarga de carga +0,3 s (1,25 → 1,55 en juego); velocidad igual a Maidas (108)
    ataque: { tipo: 'proyectil', proj: 'rayoBola', vel: 700, alcance: 420, radio: 6 },
    habs: ['trueno', 'manosRayo', 'tormenta'],
    pasiva: 'nubeVoladora',
  },
  // Seba (28-10): asesino silencioso, samurái errante y sombrío con dos sables
  takichi: {
    casa: 'renegados',
    nombre: 'Takichi', rol: 'Asesino', fondo: 'takichi', arma: aBase('takichi') ? 'ninguna' : 'sable1',   // Seba (09-12): las katanas las dibuja dibujaTakichi (antes 'sable1')
    desc: 'Samurái errante y sombrío de dos sables. Entra de un sablazo, desaparece en humo y castiga a los mal parados.',
    vida: 365, dano: 40, recarga: 1.0, ultiCarga: 300, velocidad: 170,
    ataque: { tipo: 'melee', rango: 55, arco: 100 },
    habs: ['sablazo', 'humo', 'danza'],
    dosArmas: !aBase('takichi'),   // Seba (28-10): un sable en cada mano; con el modelo de lola_123, una sola katana como Azka
    pasiva: 'pasoSigiloso',
  },
  // Seba (28-10): control, mujer araña que caza con seda y veneno
  aracnida: {
    casa: 'renegados',
    nombre: 'Aracnida', rol: 'Control', fondo: 'aracnida', arma: 'ninguna',
    desc: 'Mujer araña cazadora: atrapa a su presa con seda, la arrastra a sus pies y la remata con veneno.',
    vida: 380, dano: 30, recarga: 1.0, ultiCarga: 290, velocidad: 157,   // Seba (05-11): vida 395 → 380, velocidad 120 en juego
    ataque: { tipo: 'melee', rango: 55, arco: 110 },
    habs: ['atraparPresa', 'tejer', 'mordida'],
    pasiva: 'festin',   // Seba (28-10): reemplaza a Sentido arácnido
  },
  // Seba (29-10): lancero nómade renegado, daño y tanque (luchador). Números (C).
  kazaro: {
    casa: 'renegados',
    nombre: 'Kazaro', rol: 'Luchador', fondo: 'kazaro', arma: 'lanzaKazaro',
    desc: 'Lancero nómade de tatuajes azules. Arroja su lanza y salta tras ella, gira sin que nada lo detenga y encierra a sus presas en una arena de fuego azul.',
    vida: 385, dano: 35, recarga: 1.2, ultiCarga: 300, velocidad: 160,   // Seba (05-11): vida 385   // Seba (29-10): vida 410 → 365 → 385 → 375; daño 33 → 35
    ataque: { tipo: 'melee', rango: 61, arco: 100 },   // Seba (29-10): alcance 72 → 61 (−15%)
    habs: ['lanzaErrante', 'decimar', 'llamaEstepa'],
    pasiva: 'ultimoAliento',
  },
  // Seba (28-10): tanque y control (daño en la ulti), troll del bosque con un mazo. Números (C).
  trelgon: {
    casa: 'renegados',
    nombre: 'Trelgon', rol: 'Tanque · control', fondo: 'trelgon', arma: 'mazo',
    desc: 'Troll del bosque con un mazo de tronco. Aturde a mazazos, protege a los suyos con musgo y crece hasta volverse un gigante que echa raíces.',
    vida: 440, dano: 32, recarga: 1.3, ultiCarga: 330, velocidad: 155,
    ataque: { tipo: 'melee', rango: 60, arco: 130 },
    habs: ['mazazos', 'escudoMusgo', 'sobrecrecimiento'],
    pasiva: 'furiaBosque',
  },
  // Seba (29-10): control y daño, diosa de la naturaleza. Números de partida aprobados por Seba.
  gaia: {
    casa: 'aliados',
    nombre: 'Gaia', rol: 'Control · daño', fondo: 'gaia', arma: 'varitaGaia',   // Seba (29-10): usa una varita
    desc: 'Diosa de la naturaleza que flota sobre su vestido. Aturde en cadena con su disco, cruza entre planos y hace llover estrellas.',
    vida: 370, dano: 13, recarga: 1.3,   // Seba (05-11): 14 → 13
    ultiCarga: 290, velocidad: 144, cargas: 2,   // Seba: 2 cargas; Seba (29-10): 12 → 14 por proyectil (42 por ráfaga)
    ataque: { tipo: 'rafaga', proj: 'petaloGaia', vel: 560, alcance: 400, radio: 6, tiros: 3, cada: 0.1 },
    habs: ['discoGaia', 'pasoCeleste', 'lluviaEstrellas'],
    pasiva: 'curacionPlano',
  },
};

// Seba (05-11): Fatum, brujo necrófago de cripta con fuego verde (Renegados). Números (C) salvo los que fijó Seba.
Object.assign(HEROES, {
  // Vatrius (Seba 05-11): vampiro refinado con rapiera (inspirado en Raphael de Soul Calibur, diseño propio)
  vatrius: {
    casa: 'renegados',
    nombre: 'Vatrius', rol: 'Duelista · asesino', fondo: 'vatrius', arma: 'rapiera',
    desc: 'Espadachín vampiro de pelo blanco y rapiera de plata. Marca a sus presas con gotas de sangre y se alimenta de ellas.',
    vida: 370, dano: 28, recarga: 1.15, ultiCarga: 300, velocidad: 160,   // (C) bajado tras la simulación (32 / 1,0 / 165 daba 81%)
    ataque: { tipo: 'melee', rango: 70, arco: 60 },
    habs: ['estocada', 'sedSangre', 'danzaCarmesi'],
    pasiva: 'gotasSangre',
  },
  // Jürgen (Seba 05-11): enano constructor de barba roja, gafas en la frente y capa roja; escopetazo a corta distancia.
  jurgen: {
    casa: 'aliados',
    nombre: 'Jürgen', rol: 'Constructor · soporte', fondo: 'jurgen', arma: 'trabuco',
    desc: 'Enano ingeniero de barba roja y gafas de forja. Llena de perdigones al que se acerca, se escuda con dinamita, ilumina a los suyos con su lámpara y planta una torreta de brasas.',
    vida: 400, dano: 45, recarga: 1.75, ultiCarga: 320, velocidad: 148,   // Seba (12-11, V6.5): +3 de velocidad en juego (110 → 113)   // Seba (05-11): recarga como Tenebris; velocidad 110 en juego
    ataque: { tipo: 'escopeta', proj: 'perdigon', vel: 760, alcance: 200, radio: 4.4, perdigones: 5, abre: 0.11 },
    habs: ['mechaCorta', 'lamparaMina', 'torretaBrasas'],
    pasiva: 'cartuchoDoble',
  },
  fatum: {
    casa: 'renegados',
    nombre: 'Fatum', rol: 'Daño · control', fondo: 'fatum', arma: 'fuegoMano',
    desc: 'Brujo de cripta, de capucha morada y calavera al hombro. Castiga con almas de fuego verde, aturde con un pozo maldito y desata el Chaos.',
    vida: 360, dano: 30, recarga: 1.1, ultiCarga: 320, velocidad: 153,   // Seba (05-11): se probó 0,9 y se volvió a 1,1
    ataque: { tipo: 'proyectil', proj: 'fuegoVerde', vel: 520, alcance: 420, radio: 6 },
    habs: ['castigo', 'pozoMaldito', 'chaos'],
    pasiva: 'distanciaMaldita',
  },
});

// Seba (05-11): Æthar, mago invocador de runas celestes (Errantes). Números (C) salvo los que fijó Seba.
Object.assign(HEROES, {
  aethar: {
    casa: 'errantes',
    nombre: 'Æthar', rol: 'Control · daño', fondo: 'aethar', arma: 'runaMano',
    desc: 'Mago de capucha café rodeado de runas celestes. Tiende sellos invisibles, debilita con su onda y abre el Vacío sobre sus enemigos.',
    vida: 375, dano: 26, recarga: 1.1, ultiCarga: 320, velocidad: 150,   // Seba (05-11): vida 375, daño 26, velocidad 115 en juego
    ataque: { tipo: 'proyectil', proj: 'runaAethar', vel: 520, alcance: 400, radio: 6 },
    habs: ['impactoRunico', 'ondaRunica', 'vacio'],
    pasiva: 'resonancia',
  },
});

// Seba (02-11): Vario, ilusionista de la máscara de sol y luna (Errantes). Números (C) salvo los que fijó Seba.
Object.assign(HEROES, {
// Seba (27-11): Pippin (Errantes) — bandido mágico ilusionista; una sombra «toon» con ojos dorados brillantes, sin gorro, capa morada con ribetes de oro y bufanda roja; usa monedas
  pippin: {
    casa: 'errantes',
    nombre: 'Pippin', rol: 'Ilusionista · bandido', fondo: 'pippin', arma: 'ninguna',
    desc: 'Bandido mágico hecho de sombra, con ojos dorados que brillan. Marca a sus rivales con bolsas de monedas, deja copias que se vuelven estatuas de oro y junta monedas que hacen más fuerte cada golpe.',
    vida: 360, dano: 24, recarga: 1.0, ultiCarga: 300, velocidad: 158,   // (C) control/mago, parecido a Vario (380/26/1,1/150) pero más frágil y rápido
    ataque: { tipo: 'proyectil', proj: 'orbePippin', vel: 480, alcance: 300, radio: 8 },   // Seba: un orbe dorado (no monedas, para no confundir con la pasiva); (C) alcance 300
    habs: ['bolsaPippin', 'clonPippin', 'nuggetPippin'],
    pasiva: 'monedasPippin',
  },
  vario: {
    casa: 'errantes',
    nombre: 'Vario', rol: 'Control', fondo: 'vario', arma: 'cartaVario',
    desc: 'Ilusionista de máscara de sol y luna. Encanta con corazones, deja un rastro de polvo de estrellas y abre una caja mágica que se traga a sus rivales.',
    vida: 380, dano: 25, recarga: 1.1, ultiCarga: 330, velocidad: 150,   // Seba (05-11): daño 26 → 25
    ataque: { tipo: 'proyectil', proj: 'cartaVario', vel: 520, alcance: 300, radio: 6 },   // Seba: cartas, alcance menor que Lire y los demás tiradores
    habs: ['encanto', 'polvoEstrellas', 'armario'],
    pasiva: 'actoFinal',
  },
});

// Seba (13-11): Kiro, guerrero del desierto (Errantes). Asesino ágil de cimitarra y arena. Números (C) salvo los que fijó Seba.
Object.assign(HEROES, {
  kiro: {
    casa: 'errantes',
    nombre: 'Kiro', rol: 'Asesino', fondo: 'kiro', arma: 'cimitarraKiro',
    desc: 'Guerrero del desierto de cabello rojo y cimitarra curva. Se mueve como el viento entre tajos, se esconde en la arena y desata la tormenta.',
    vida: 365, dano: 30, recarga: 1.0, ultiCarga: 280, velocidad: 160,   // Seba: vida de Takichi, daño 30, velocidad de Shai; (C) recarga de Shai/Takichi
    ataque: { tipo: 'melee', rango: 60, arco: 110 },   // (C) cimitarra
    habs: ['tajoKiro', 'pozoArena', 'tormentaArena'],
    pasiva: 'pasoEnFalso',
  },
// Seba (13-11): Golagore, gólem berserker infernal (Renegados). Tanque pesado de hacha doble con magma dentro. Números (C) salvo los que fijó Seba.
  golagore: {
    casa: 'renegados',
    nombre: 'Golagore', rol: 'Tanque / berserker', fondo: 'golagore', arma: 'hachaGolagore',
    desc: 'Gólem berserker del infierno, de roca y armadura con magma dentro. Lento y pesadísimo: embiste, carga un hachazo que aturde y se planta como una fortaleza que devuelve el daño.',
    vida: 410, dano: 34, recarga: 1.4, ultiCarga: 300, velocidad: 155,   // Seba (13-11): vida 410 y velocidad de Trelgon; (C) daño 34, recarga 1,4, carga de ulti
    ataque: { tipo: 'melee', rango: 70, arco: 130 },   // (C) hacha doble
    habs: ['cargaGolagore', 'hachazoGolagore', 'fortalezaGolagore'],
    pasiva: 'corazaMagma',
  },
// Seba (13-11): Bambaa, bruja ancestral (Errantes): chamana y recolectora de maldiciones, entre Baba Yaga y una curandera de folklore. Números (C) salvo los que fijó Seba.
  bambaa: {
    casa: 'errantes',
    nombre: 'Bambaa', rol: 'Control · maldiciones', fondo: 'bambaa', arma: 'bastonBambaa',
    desc: 'Bruja ancestral y recolectora de maldiciones, con su cuervo y su bastón de huesos. Siembra muñecos vudú, suelta calacas de humo y levanta un tótem que castiga a quien use magia.',
    vida: 365, dano: 26, recarga: 1.4, ultiCarga: 300, velocidad: 141,   // (C) vida, daño, recarga; velocidad como Maidas
    ataque: { tipo: 'proyectil', proj: 'orbeBambaa', vel: 440, alcance: 420, radio: 6 },   // Seba (13-11): orbe maldito a distancia
    habs: ['munecoVudu', 'calacaBambaa', 'ancestroOlvidado'],
    pasiva: 'amuletosBambaa',
  },
// Seba (16-11): Smok (Errantes): sombra humanoide, mitad humo; solo se distinguen los ojos. Inspirado en un mito chileno. Números (C) salvo los que fijó Seba.
  smok: {
    casa: 'errantes',
    nombre: 'Smok', rol: 'Engaño · sombras', fondo: 'smok', arma: 'manoSmok',
    desc: 'Sombra humanoide hecha de humo; solo se le ven los ojos. Se hunde en la tierra dejando un clon, envuelve a sus enemigos en nubes que silencian y trae el ocaso, donde nadie ve más allá de sus manos.',
    vida: 370, dano: 28, recarga: 1.3, ultiCarga: 300, velocidad: 155,   // Seba (16-11, V9.2): daño 30 → 28; (C) el resto
    ataque: { tipo: 'proyectil', proj: 'humoSmok', vel: 420, alcance: 340, radio: 6 },   // Seba (16-11): bola de humo a distancia
    habs: ['hundidoSmok', 'esferaSmok', 'ocasoSmok'],
    pasiva: 'ecosSmok',
  },
// Seba (17-11): Rin (Aliados): esgrimista joven, rubia, ropas claras y luminosas, rapiera; habilidades de luz magenta; rápida, daño que se acumula. Números (C) salvo los que fijó Seba.
  rin: {
    casa: 'aliados',
    nombre: 'Rin', rol: 'Esgrimista · veloz', fondo: 'rin', arma: 'rapieraRin',
    desc: 'Esgrimista joven y luminosa, rápida como un destello. Su rapiera de luz magenta salta de marca en marca, levanta espadas espirituales y gira en una danza que estalla a su alrededor.',
    vida: 370, dano: 26, recarga: 0.85,   /* Seba (17-11, V9.6): daño 24 → 26 */ ultiCarga: 300, velocidad: 168,   // (C); Seba (17-11): vida +10
    ataque: { tipo: 'melee', rango: 66, arco: 90 },   // (C) rapiera
    habs: ['estocadaRin', 'trapRin', 'danzaRin'],
    pasiva: 'marcaRin',
  },
// Seba (22-11): Zinro (Errantes): cazador siberiano de las montañas, con su halcón. Números (C) salvo los que fijó Seba.
  zinro: {
    casa: 'errantes',
    nombre: 'Zinro', rol: 'Cazador · halconero', fondo: 'zinro', arma: 'cuchilloZinro',
    desc: 'Cazador de las montañas heladas. Ata a sus presas con boleadoras, manda a su halcón a vigilar desde el cielo y siembra el terreno de trampas.',
    vida: 380, dano: 28, recarga: 1.0, ultiCarga: 300, velocidad: 160,   // Seba: cuchillo 28; (C) vida, recarga, velocidad
    ataque: { tipo: 'dual', rango: 58, arco: 90, alcance: 330, vel: 494, danoDist: 25 },   // Seba (22-11 r2): a distancia lanza un kunai, 5% más lento (520 → 494)
      // Seba: cuchillo cuerpo a cuerpo (28) o boleadora a distancia (25); a distancia salvo que haya un enemigo en rango cuerpo a cuerpo; (C) rangos
    habs: ['voleaZinro', 'halconZinro', 'trampasZinro'],
    pasiva: 'presaZinro',
  },
// Seba (22-11): Xerxius (Aliados): mago druida del bosque con báculo de gema dorada. Números (C) salvo los que fijó Seba.
  xerxius: {
    casa: 'aliados',
    nombre: 'Xerxius', rol: 'Mago · naturaleza', fondo: 'xerxius', arma: 'baculoXerxius',
    desc: 'Viejo mago druida del bosque. Su báculo de gema dorada canaliza runas verdes que estallan, enredan y arrasan todo el mapa.',
    vida: 360, dano: 26, recarga: 1.3, ultiCarga: 320, velocidad: 144,   // (C); Seba (23-11): velocidad 110 en juego (144 × 0,765), recarga del básico más lenta (1,1 → 1,3; C)
    ataque: { tipo: 'proyectil', proj: 'chispaXerxius', vel: 520, alcance: 400, radio: 6 },   // Seba: chispa del báculo; (C) números
    habs: ['blastXerxius', 'enredoXerxius', 'naturaXerxius'],
    pasiva: 'saviaXerxius',
  },
// Seba (22-11): Ann (Renegados): joven de pelo negro y ojos morados, traje de servicio (no sexualizado) con paleta propia, paraguas como arma. Números (C) salvo los que fijó Seba.
  ann: {
    casa: 'renegados',
    nombre: 'Ann', rol: 'Duelista · paraguas', fondo: 'ann', arma: 'paraguasAnn',
    desc: 'Joven de mirada violeta que pelea con su paraguas: golpea, dispara ráfagas, se cubre de proyectiles y salta bajo una lluvia de chispas.',
    vida: 365, dano: 30, recarga: 0.95, ultiCarga: 300, velocidad: 165,   // (C); Seba (23-11): vida −5
    ataque: { tipo: 'melee', rango: 60, arco: 100 },   // Seba: golpe con el paraguas
    habs: ['rafagaAnn', 'paraguasAnn', 'tormentaAnn'],
    pasiva: 'duelo',
  },
// Seba (23-11): Kaio (Aliados): joven púgil sin guantes (mundo medieval-mágico), puños imbuidos de energía, rápido. Números (C) salvo los que fijó Seba.
  kaio: {
    casa: 'aliados',
    nombre: 'Kaio', rol: 'Púgil · veloz', fondo: 'kaio', arma: 'ninguna',
    desc: 'Joven púgil que pelea a puño limpio, con los puños envueltos en remolinos de energía celeste y dorada. Rápido, encadena golpes que aturden y remata con un gancho que noquea.',
    vida: 375, dano: 25, recarga: 0.85, ultiCarga: 300, velocidad: 172,   // Seba (24-11): daño +3 y la recarga del básico de Rin (0,6 → 0,85)
      // (C) más rápido y con básico más seguido que Rin (370, 24, 0,85, 168)
    ataque: { tipo: 'melee', rango: 50, arco: 90 },   // Seba: puñetazo; (C) rango corto
    habs: ['energiaKaio', 'golpesKaio', 'koKaio'],
    pasiva: 'ritmoKaio',
  },
// Seba (23-11): Bipper (Renegados): mago enano montado en un robot de piedra con toques de óxido. Dos vidas: robot (350) y mago (100). Números (C) salvo los que fijó Seba.
  bipper: {
    casa: 'renegados',
    nombre: 'Bipper', rol: 'Piloto · dos vidas', fondo: 'bipper', arma: 'ninguna',
    desc: 'Mago enano que pilota un robot de piedra oxidada. El robot golpea, lanza misiles y planta antenas; si se rompe, Bipper sigue a pie con ráfagas de chispas hasta recuperarlo.',
    vida: 405, dano: 26, recarga: 1.3, ultiCarga: 300, velocidad: 135,   // Seba (24-11): robot 350 → 405 (el mago sigue en 100)
      // Seba: robot 350; (C) puño 26, lento (23-11: 30 → 26 y 1,2 → 1,3 tras la primera prueba)
    ataque: { tipo: 'melee', rango: 58, arco: 100 },   // Seba: el robot pega con el puño
    mago: { vida: 100, montar: 0.2,   // Seba (24-11): 0,2 s de montaje al volver al robot
            dano: 7, recarga: 1.15, velocidad: 229,   // Seba (24-11): recarga a pie +0,5 s (0,65 → 1,15)
              // Seba (24-11): a pie 33% más rápido (172 → 229)
              // Seba: mago 100 de vida; (C) 7 por chispa, ráfagas de 3, rápido (23-11: 9 → 7 y 0,5 → 0,65 tras la primera prueba, ganaba 73%)
            ataque: { tipo: 'rafaga', proj: 'chispaBipper', efecto: 'chispaBipper', vel: 540, alcance: 340, radio: 5, tiros: 3, cada: 0.07 } },
    habs: ['misilesBipper', 'antenaBipper', 'robotBipper'],
    pasiva: 'dosVidasBipper',
  },
// Seba (25-11): Argus (Aliados) — mago joven y poderoso, de traje (sin gorro) y varita; poder rúnico celeste. Números (C) salvo los que fijó Seba.
  argus: {
    casa: 'aliados',
    nombre: 'Argus', rol: 'Mago · movilidad', fondo: 'argus', arma: 'ninguna',
    desc: 'Mago joven y poderoso, de traje negro con ribetes morados y dorados. Con su varita traza runas celestes: aparece de un salto rodeado de runas, canaliza un rayo y se vuelve una bola de energía que cruza el campo.',
    vida: 360, dano: 26, recarga: 1.0, ultiCarga: 300, velocidad: 160,   // (C) mago a distancia (25-11: 340 → 360 y 24 → 26 tras la primera prueba)
    ataque: { tipo: 'proyectil', proj: 'runaArgus', vel: 520, alcance: 320, radio: 8 },   // Seba (26-11): proyectil más grande   // (C) runa celeste de la varita
    habs: ['saltoArgus', 'rayoArgus', 'bolaArgus'],
    pasiva: 'ecoArgus',
  },
// Seba (27-11): Hazak (Renegados) — guerrero de torso descubierto con tatuajes rojos que se iluminan, bufanda roja, pantalón oscuro y dos cimitarras; números (C) salvo los de Seba
// Seba (28-11): Azka (Errantes) — espadachina de katana (iaido): pelirroja con cinta roja, chaqueta negra y falda roja bordada; corre con la katana envainada y la desenvaina para pegar; visuales rosados
// Seba (29-11): Juice (Renegados) — humanoide intoxicado: pálido, máscara de gas con filtro verde, tanque y tubos en la espalda, abrigo raído; suelta gas verde
  juice: {
    casa: 'renegados',
    nombre: 'Juice', rol: 'Veneno · zona', fondo: 'juice', arma: 'ninguna',
    desc: 'Humanoide pálido e intoxicado, con máscara de gas y tubos que gotean veneno verde. Camina envuelto en gas, revienta frascos donde estaban sus rivales y contagia a equipos enteros con un dardo.',
    vida: 370, dano: 24, recarga: 1.1, ultiCarga: 300, velocidad: 150,   // (C) mago de zona; parecido a Smok (370/30/1,3/155) con menos daño directo
    ataque: { tipo: 'proyectil', proj: 'escupitajoJuice', vel: 420, alcance: 280, radio: 7 },   // Seba: escupitajo tóxico; (C) alcance 280
    habs: ['nubeJuice', 'frascosJuice', 'dardoJuice'],
    pasiva: 'toxinaJuice',
  },
// Seba (01-12): Zeek (Renegados) — payaso que respira fuego: gorro de bufón morado y rojo con cascabeles, cara blanca, nariz roja, gorguera; se engorda al echar mucho fuego (ulti). Números (C) salvo los de Seba
  zeek: {
    casa: 'renegados',
    nombre: 'Zeek', rol: 'Fuego · bruiser', fondo: 'zeek', arma: 'ninguna',
    desc: 'Payaso de feria que respira fuego. Rueda envuelto en llamas, levanta columnas de fuego y, cuando se infla, escupe un chorro que no para durante tres segundos. Sus bolas de fuego dejan petróleo encima.',
    vida: 400, dano: 26, recarga: 1.1, ultiCarga: 300, velocidad: 155,   // (C) bruiser de fuego de media distancia; más vida que Juice (370) y menos que Hazak (380) con 26 de daño
    ataque: { tipo: 'proyectil', proj: 'bolaFuegoZeek', vel: 440, alcance: 290, radio: 7 },   // Seba: bola de fuego; (C) alcance 290
    habs: ['rodadaZeek', 'columnasZeek', 'alientoZeek'],
    pasiva: 'petroleoZeek',
  },// Seba (01-12): Nymora (Errantes) — hada ninfa del bosque maldito: alas de polilla pálidas con manchas, cuernos de rama, pelo verde largo, flor lila, vestido de hojas rasgado y descalza. Números (C) salvo los de Seba
  nymora: {
    casa: 'errantes',
    nombre: 'Nymora', rol: 'Apoyo · control', fondo: 'nymora', arma: 'ninguna',
    desc: 'Hada del bosque maldito. Cambia de lugar con quien alcanza su hechizo, se une a un héroe para curar o castigar a su alrededor y levanta un muro de energía que nada atraviesa.',
    vida: 360, dano: 22, recarga: 1.0, ultiCarga: 300, velocidad: 160,   // (C) apoyo frágil de media distancia
    ataque: { tipo: 'proyectil', proj: 'mariposaNymora', vel: 400, alcance: 300, radio: 7 },   // Seba: mariposa de luz que atraviesa aliados (los cura 5) y se detiene en el primer enemigo; (C) alcance 300
    habs: ['truequeNymora', 'unionNymora', 'muroNymora'],
    pasiva: 'savianNymora',
  },// Seba (02-12): Miller (Aliados) — sheriff pistolero: sombrero ancho con estrella, abrigo largo negro con ribetes blancos, camisa blanca, revólver plateado. Números (C) salvo los de Seba
  miller: {
    casa: 'aliados',
    nombre: 'Miller', rol: 'Tirador · control', fondo: 'miller', arma: 'ninguna',
    desc: 'Sheriff de abrigo negro y revólver plateado. Rueda disparando a todos los que tiene a tiro, aturde o confunde con su granada y, quieto, apunta tres tiros que no perdonan.',
    vida: 370, dano: 30, recarga: 1.0, ultiCarga: 300, velocidad: 140,   // (C) tirador de media distancia; Seba (02-12): 1 menos que Maidas (141)
    ataque: { tipo: 'proyectil', proj: 'balaMiller', vel: 640, alcance: 330, radio: 5 },   // Seba: revólver; (C) alcance 330
    habs: ['rodadaMiller', 'granadaMiller', 'disparosMiller'],
    pasiva: 'recargaMiller',
  },
// Seba (02-12): Ton (Errantes) — borracho gordo inspirado en Bo' Rai Cho: moño, barba, kimono verde abierto, panza, calabaza de vino a la espalda y botellas. Números (C) salvo los de Seba
  ton: {
    casa: 'errantes',
    nombre: 'Ton', rol: 'Pelea · apoyo', fondo: 'ton', arma: 'ninguna',
    desc: 'Maestro borracho. Bebe para curarse y salir disparado, rueda barriles que dejan vino por el suelo y llueve botellas sobre amigos y enemigos.',
    vida: 390, dano: 27, recarga: 1.15, ultiCarga: 300, velocidad: 145,   /* Seba (02-12): vida 440 → 400, daño 28 → 27; (05-12): vida 400 → 390 */   // (C) peleador cuerpo a cuerpo con apoyo; más vida que Hazak (380)
    ataque: { tipo: 'melee', rango: 60, arco: 110 },   // (C) golpe con la botella, cuerpo a cuerpo
    habs: ['tragoTon', 'barrilTon', 'botellasTon'],
    pasiva: 'resacaTon',
  },// Seba (03-12): Arkion (Renegados) — coloso de armadura negra con bordes dorados, yelmo con cuernos, ojos rojos y capa roja rasgada; pelea con los puños y magia. Números (C) salvo los de Seba
  arkion: {
    casa: 'renegados',
    nombre: 'Arkion', rol: 'Tanque · control', fondo: 'arkion', arma: 'ninguna',
    desc: 'Señor de la guerra infernal. Se cubre con un escudo, enciende el piso a su paso y obliga a sus enemigos a ir a pegarle mientras los rayos le devuelven cada golpe.',
    vida: 425, dano: 31, recarga: 1.45, ultiCarga: 300, velocidad: 145,   // Seba r6 (03-12): vida 5 menos que Trelgon (430); r7: velocidad 155 − 10 = 145
    ataque: { tipo: 'melee', rango: 60, arco: 110 },   // Seba: puños, cuerpo a cuerpo
    habs: ['escudoArkion', 'corrupcionArkion', 'ondaArkion'],
    pasiva: 'tormentaArkion',
  },// Seba (03-12): Ikik, el rey rata (Renegados) — rata gris con corona dorada, capa carmesí con armiño, túnica negra con cadenas de oro; pelea con un bastón de oro con gema roja. Números (C) salvo los de Seba
  ikik: {
    casa: 'renegados',
    nombre: 'Ikik', rol: 'Luchador · desgaste', fondo: 'ikik', arma: 'ninguna',
    desc: 'El rey rata. Marca a golpes de bastón a sus enemigos, los aplasta con un martillazo, escarba túneles que dejan ratas y salta sobre su cetro. Cuando cae, se deshace en ratas que pueden devolverle la vida.',
    vida: 365, dano: 25, recarga: 1.05, ultiCarga: 300, velocidad: 157,   /* Seba (03-12): velocidad +2 (155 → 157), recarga del básico −0,1 (1,15 → 1,05) */   // Seba r4: vida 390 → 365. (C) luchador: menos vida que Arkion (425), las marcas le suman hasta +6 de daño
    ataque: { tipo: 'melee', rango: 64, arco: 100 },   // Seba: bastón; (C) alcance un poco mayor que un puño
    habs: ['martilloIkik', 'tunelIkik', 'saltoIkik'],   // Seba r2: la marca pasa a la pasiva; la 2 es el Túnel
    pasiva: 'ratasIkik',
  },
  // Seba (05-12): Hamsa, el mago explorador (Errantes) — joven de pelo castaño con antiparras, bufanda turquesa, chaqueta azul petróleo con ribetes dorados, bolso y brújula; dispara saetas de energía turquesa con su guante. Números (C) salvo los de Seba
  hamsa: {
    casa: 'errantes',
    nombre: 'Hamsa', rol: 'Mago · explorador', fondo: 'hamsa', arma: 'ninguna',
    desc: 'Joven mago explorador. Dispara saetas rápidas con su guante, lanza un orbe al que puede saltar y un rayo que atraviesa todo el mapa.',
    vida: 355, dano: 25, recarga: 1.0, ultiCarga: 300, velocidad: 158,   // (C) mago tirador ágil: poca vida, ataques rápidos
    ataque: { tipo: 'proyectil', proj: 'saetaHamsa', vel: 720, alcance: 400, radio: 8 },   /* Seba r2: saeta más grande (radio 6 → 8) */   // Seba: proyectiles rápidos; (C) los más veloces junto a Lire
    habs: ['orbeHamsa', 'rayoHamsa', 'impulsoHamsa'],
    pasiva: 'botinHamsa',
  },
  // Seba (04-12): Reuk, el espadachín errante (Errantes) — pelo negro revuelto, bufanda roja, kimono gris oscuro con mangas blancas rotas, vendas; espada enorme, más grande que él. Números (C) salvo los de Seba
  reuk: {
    casa: 'errantes',
    nombre: 'Reuk', rol: 'Luchador · espadachín', fondo: 'reuk', arma: 'ninguna',
    desc: 'Espadachín errante con una espada más grande que él. Avanza a golpes pesados, encierra a sus rivales en un círculo que los silencia y encadena cortes que cruzan el campo.',
    vida: 400, dano: 32, recarga: 1.2, ultiCarga: 300, velocidad: 146,   // Seba r7: velocidad 152 → 147; daño 32 confirmado; Seba r9: 147 → 146   // (C) luchador pesado: golpe fuerte y algo lento
    ataque: { tipo: 'melee', rango: 82, arco: 130 },   // (C) la espada enorme alcanza más que un arma normal
    habs: ['avanceReuk', 'sentenciaReuk', 'corteReuk'],   // Seba (05-12): la 2 pasa a ser Sentencia (el Desvío queda fuera)
    pasiva: 'impulsoReuk',
  },




  azka: {
    casa: 'errantes',
    nombre: 'Azka', rol: 'Espadachina · iaido', fondo: 'azka', arma: 'ninguna',
    desc: 'Espadachina errante que corre con la katana envainada y la desenvaina en un parpadeo. Corta en línea y vuelve a cortar, deja copias que al caer plantan sellos, y llena el campo de pétalos que esconden sablazos.',
    vida: 360, dano: 29, recarga: 1.0, ultiCarga: 300, velocidad: 170,   // Seba (28-11 r3): daño 34 → 29. (C) asesina cuerpo a cuerpo, parecida a Takichi (365/40/1,0/170) con algo menos de daño por su pasiva
    ataque: { tipo: 'melee', rango: 58, arco: 100 },
    habs: ['iaiAzka', 'clonesAzka', 'petalosAzka'],
    pasiva: 'desenvaineAzka',
  },
  hazak: {
    casa: 'renegados',
    nombre: 'Hazak', rol: 'Guerrero · dos cimitarras', fondo: 'hazak', arma: 'ninguna',
    desc: 'Guerrero de las dunas con el torso cubierto de tatuajes rojos que se encienden al pelear. Gira con sus dos cimitarras, se niega a morir cuando la sangre le hierve y las lanza como ruedas que siempre vuelven a su mano.',
    vida: 380, dano: 26, recarga: 1.0, ultiCarga: 300, velocidad: 165,   // (C) entre Rin y Kaio: un poco más de vida, básico de alcance corto
    ataque: { tipo: 'melee', rango: 62, arco: 110 },   // Seba (27-11 r2): golpe cuerpo a cuerpo como los demás melee (antes onda corta); (C) rango 62, arco 110
    habs: ['giroHazak', 'furiaHazak', 'cimitarrasHazak'],
    pasiva: 'estallidoHazak',
  },
// Seba (26-11): Eliza (Renegados) — hechicera joven y elegante de la ciudad (fue del castillo); traje oscuro con dorado y morado, pelo largo índigo, estrella dorada en el pelo; poder de la noche y las estrellas. Números (C) salvo los que fijó Seba.
  eliza: {
    casa: 'renegados',
    nombre: 'Eliza', rol: 'Hechicera · control', fondo: 'eliza', arma: 'ninguna',
    desc: 'Hechicera joven y elegante que dejó el castillo y vive en la ciudad. Usa la noche y las estrellas: hace caer orbes del cielo, lanza un bumerán estelar que aturde y envuelve a su grupo en la oscuridad.',
    vida: 370, dano: 26, recarga: 1.0, ultiCarga: 300, velocidad: 162,   // (C) maga a distancia; Seba (26-11): vida 340 → 370, daño 24 → 26
    ataque: { tipo: 'proyectil', proj: 'orbeEliza', vel: 480, alcance: 320, radio: 9 },   // Seba (26-11): proyectil 25% más grande (7 → 9)   // Seba: orbe estelar a distancia; (C) 24, alcance 320
    habs: ['estrellasEliza', 'bumeranEliza', 'nocheEliza'],
    pasiva: 'estrelladaEliza',
  },
// Seba (26-11): Om (Aliados) — guardián de piedra de una pirámide (azteca/maya), penacho de plumas, adornos de oro y turquesa, martillo con gemas; sprite grande. Números (C) salvo los que fijó Seba.
  om: {
    casa: 'aliados',
    nombre: 'Om', rol: 'Guardián · tanque', fondo: 'om', arma: 'ninguna',
    desc: 'Guardián de piedra de una pirámide antigua, con penacho de plumas y adornos de oro y turquesa. Se sacrifica para curar a los suyos, planta un tótem que escupe fuego y encierra a sus enemigos entre murallas.',
    vida: 430, dano: 29, recarga: 1.25, ultiCarga: 300, velocidad: 155,   // Seba (26-11 r3): vida y velocidad de Trelgon, 3 menos de daño (32 → 29). Antes (C) tanque lento con el golpe más pesado (26-11: 470/34/1,4/135 → 500/40/1,25/140 tras la primera prueba, 6%)
    ataque: { tipo: 'melee', rango: 60, arco: 110 },   // Seba: martillazo
    habs: ['sacrificioOm', 'totemOm', 'murallaOm'],
    pasiva: 'guardianOm',
  },
});

// Seba (12-11): Ora, oráculo de las mareas (Errantes). Números (C) salvo los que fijó Seba.
Object.assign(HEROES, {
  ora: {
    casa: 'errantes',
    nombre: 'Ora', rol: 'Control · apoyo', fondo: 'ora', arma: 'ninguna',
    desc: 'Oráculo de las mareas: elegante, serena y poderosa. Controla el agua con las manos: olas que arrastran, burbujas que protegen y géiseres que levantan a sus enemigos.',
    vida: 360, dano: 26, recarga: 1.4, ultiCarga: 300, velocidad: 144,   // (C) vida 360, daño 26, 1,75 s y 110 en juego
    ataque: { tipo: 'proyectil', proj: 'orbeAgua', vel: 440, alcance: 380, radio: 6 },   // (C) esfera de agua
    habs: ['olaOra', 'burbujaOra', 'geiserOra'],
    pasiva: 'gotasOra',
  },
});

// Seba (11-11): Legios, caballero de armadura negra y dorada sobre un caballo café (Aliados). Números (C) salvo los que fijó Seba.
Object.assign(HEROES, {
  legios: {
    casa: 'aliados',
    nombre: 'Legios', rol: 'Tanque · apoyo', fondo: 'legios', arma: 'lanzaLegios',
    desc: 'Caballero del Rey de armadura negra y dorada, a caballo y con lanza. Carga contra el enemigo, aguanta con su escudo y bendice a los suyos con la luz dorada.',
    vida: 420, dano: 29, recarga: 1.3, ultiCarga: 320, velocidad: 155,   // Seba: vida menor que Su'rulfar (445), daño 1 menos que Su'rulfar, velocidad igual a Trelgon; (C) vida 420, recarga 1,63 s en juego
    ataque: { tipo: 'melee', rango: 85, arco: 110 },   // (C) lanza: más alcance que una espada
    habs: ['cargaLegios', 'escudoJuramento', 'porElRey'],
    pasiva: 'juicioDorado',
  },
});

// Seba (11-11): Zeal, mago vampírico (Renegados). Números (C) salvo los que fijó Seba.
Object.assign(HEROES, {
  zeal: {
    casa: 'renegados',
    nombre: 'Zeal', rol: 'Magia · daño', fondo: 'zeal', arma: 'ninguna',
    desc: 'Mago vampírico de capa roja y camisa blanca. Arrastra con una mano del infierno, siembra pozos de sangre y se alimenta de todo el daño que hace.',
    vida: 370, dano: 27, recarga: 1.4, ultiCarga: 287, velocidad: 141,   // Seba: vida 370, daño 1 menos que Maidas, velocidad igual a Maidas; (C) recarga de Maidas
    ataque: { tipo: 'proyectil', proj: 'orbeSangre', vel: 440, alcance: 400, radio: 6 },   // Seba: alcance 400
    habs: ['manoInfierno', 'pozoSangre', 'festinSangre'],
    pasiva: 'sedArcana',
  },
});

// Seba (09-11): Aldor, enano del martillo (Aliados), «hermano» de Jürgen. Tanque ofensivo: combate y hace daño, pero sin un básico
// demasiado fuerte. Números (C) salvo los que fijó Seba.
Object.assign(HEROES, {
  aldor: {
    casa: 'aliados',
    nombre: 'Aldor', rol: 'Tanque ofensivo', fondo: 'aldor', arma: 'martilloAldor',
    desc: 'Enano de barba trenzada con un martillo más alto que él. Lo hace girar, levanta muros de piedra y hace temblar la tierra con sus ecos.',
    vida: 395, dano: 29, recarga: 1.44, ultiCarga: 300, velocidad: 149,   // Seba (09-11): vida 395, daño 29, básico 1,8 s y velocidad 114 en juego
    ataque: { tipo: 'melee', rango: 75, arco: 140 },   // (C) el martillo llega un poco más lejos que un puño
    habs: ['giroMartillo', 'muroAldor', 'ecosMartillo'],
    pasiva: 'templeEnano',
  },
});

// Seba (05-11): Lei, guerrera de los abanicos (Aliados). Números (C) salvo los que fijó Seba.
Object.assign(HEROES, {
  lei: {
    casa: 'aliados',
    nombre: 'Lei', rol: 'Daño · combate', fondo: 'lei', arma: 'abanicoLei',
    desc: 'Guerrera de los abanicos, de coleta negra y máscara. Los lanza en curvas que se cruzan, frena de lejos a sus presas y se eleva en el ojo del vendaval.',
    vida: 370, dano: 31, recarga: 1.0, ultiCarga: 300, velocidad: 163,   // Seba (05-11): daño 31, velocidad 125 en juego
    ataque: { tipo: 'melee', rango: 65, arco: 120 },   // (C) abanicos: un poco más de alcance y arco que los puños de Ash
    habs: ['abanicosCruzados', 'abanicosViento', 'ojoVendaval'],
    dosArmas: true,   // un abanico en cada mano
    pasiva: 'flotar',
  },
});

// Seba (31-10): Ash, luchador del fénix (Aliados). Números (C) salvo los que fijó Seba.
Object.assign(HEROES, {
  ash: {
    casa: 'aliados',
    nombre: 'Ash', rol: 'Daño · luchador', fondo: 'ash', arma: 'puno',
    desc: 'Luchador de pelo en llamas que pelea con el poder del fénix: puños de fuego, una patada voladora y el espíritu del fénix a su lado.',
    vida: 380, dano: 30, recarga: 1.0, ultiCarga: 300, velocidad: 157,   // Seba (31-10): 120 en juego
    ataque: { tipo: 'melee', rango: 55, arco: 100 },
    habs: ['punosFenix', 'patadaFenix', 'espirituFenix'],
    pasiva: 'pielBrasa',
  },
});

// Seba (30-10): Driiar, druida feérico del bosque con halabarda (Aliados). Números (C) salvo los que fijó Seba.
Object.assign(HEROES, {
  driiar: {
    casa: 'aliados',
    nombre: 'Driiar', rol: 'Luchador · sustento', fondo: 'driiar', arma: 'halabarda',
    desc: 'Viejo druida feérico de halabarda y magia de la naturaleza. En la ulti se transforma en Nephilim, un semiángel de alas rojas.',
    vida: 390, dano: 30, recarga: 1.1, ultiCarga: 300, velocidad: 150,
    ataque: { tipo: 'melee', rango: 70, arco: 110 },
    habs: ['embate', 'totemGaia', 'nephilim'],
    pasiva: 'dueloBosque',
  },
});

// Seba (30-10): Tenebris, la parca (Renegados). Daño y control; vida de asesino, menos daño que Shai y Takichi, lento como Trelgon. Números (C).
Object.assign(HEROES, {
  tenebris: {
    casa: 'renegados',
    nombre: 'Tenebris', rol: 'Daño · control', fondo: 'tenebris', arma: 'guadana',
    desc: 'La parca: capucha negra, ojos que titilan y una guadaña. Maldice con almas errantes, siega la mitad de la vida y cae sobre sus presas en un pozo de almas.',
    vida: 370, dano: 38, recarga: 1.75,   // Seba (30-10): daño 33 → 38
    ultiCarga: 300, velocidad: 155,   // Seba (30-10): recarga +25% (1,4 → 1,75)   // Seba (30-10): daño 28 → 33, recarga más lenta (1,2 → 1,4 (C))
    ataque: { tipo: 'melee', rango: 64, arco: 140 },
    habs: ['almaErrante', 'siega', 'pozoMaldad'],
    pasiva: 'mantoSombras',
  },
});

// Seba (30-10): Shai, asesina templaria (Renegados desde el 30-10). Daño, asesinato y sigilo; balance cercano a Takichi. Números (C).
Object.assign(HEROES, {
  shai: {
    casa: 'renegados',   // Seba (30-10): pasa a Renegados
    nombre: 'Shai', rol: 'Asesina', fondo: 'shai', arma: 'dagaShai',
    desc: 'Asesina templaria de negro con una daga larga. Aparece a la espalda de su presa, se cubre con un manto de luz y la llena de dagas mágicas.',
    vida: 370, dano: 34, recarga: 1.0, ultiCarga: 300, velocidad: 160,   // Seba (10-11): daño 32 → 34
    ataque: { tipo: 'melee', rango: 55, arco: 100 },
    habs: ['saltoJuicio', 'mantoLuz', 'secretoTemplario'],
    pasiva: 'pactoSangre',
  },
});

// Seba (29-10): Tek'Tal queda fuera del juego por ahora (no aparece en el draft). Todo su código, habilidades y sprites
// se mantienen; para volver a activarlo basta con pasar esta ficha de vuelta a HEROES.
const HEROES_GUARDADOS = {
  // Seba (29-10): daño y tanque, monstruo de piedra tipo simio de roca. Números de partida aprobados por Seba.
  tektal: {
    casa: 'aliados',
    nombre: "Tek'Tal", rol: 'Tanque · daño', fondo: 'tektal', arma: 'punoRoca',
    desc: 'Simio de roca volcánica con magma en las grietas. Parte el suelo, encadena a su presa y la revienta con géiseres.',
    vida: 425, dano: 30, recarga: 1.2, ultiCarga: 330, velocidad: 155,
    ataque: { tipo: 'melee', rango: 60, arco: 110 },
    habs: ['fisura', 'grillete', 'erupcion'],
    pasiva: 'temblor',
  },
};

// ---------------------------------------------------------------------
//  Seba (28-10): +100 de vida a todos los héroes (daños iguales) · ultis 15% más baratas · The Beast daño 40→35 · esqueletos 45 vida / 2 daño · gólem 30 de daño.
//  HABILIDADES — cd en segundos. Sin mana: 1 y 2 se limitan por recarga; la ulti se carga haciendo daño.
//  n1 / n2 = números principales en nivel 1 y nivel 2 (nivel 2 = +30%).
//  Seba (28-10): el nivel 2 NO existe en el juego actual (todos juegan siempre con n1). Los n2 quedan guardados por si vuelve.
// ---------------------------------------------------------------------
// Seba (07-12): skins — solo cambian cómo se ve el héroe (mismas habilidades y números). 'base' es el aspecto normal
const SKINS = {
  ton: [{ k: 'base', nombre: 'Clásico' }, { k: 'simio', nombre: 'Simio', codigo: true }],   // Seba (07-12): Simio se desbloquea con código
  smok: [{ k: 'base', nombre: 'Clásico' }, { k: 'marea', nombre: 'Marea', codigo: true }],   // Seba (07-12): Smok de agua, se desbloquea con código
};
// Seba (07-12): códigos que desbloquean skins (se escriben exacto). Sin cuentas: lo desbloqueado dura hasta cerrar el juego
const CODIGOS_SKIN = { M0NKE: [['ton', 'simio']], MAREA: [['smok', 'marea']] };
const skinsLibres = new Set();
// Seba (08-12): cuenta del jugador (demo: se guarda en este dispositivo; luego irá al servidor). Héroes, skins y efectos se desbloquean
const HEROES_BASE = ['beast', 'lire', 'maidas', 'monh', 'nigromante', 'biteroi', 'takichi', 'aracnida', 'trelgon'];   // Seba: disponibles desde el principio
const PREMIO_TUTORIAL = 'rasho';   // Seba: terminar el tutorial regala a Rasho
const HEROE_TUTORIAL = 'lire';     // (C) con quién se juega el tutorial
const TUTO_ATAQUE = 'dispara flechas';   // Seba r4: cómo ataca el héroe del tutorial (texto del paso 2)
const PRECIOS = { heroe: 3, skin: 10, efecto: 50 };   // Seba (12-12): por defecto; skins 10, contador de Takichi 50
// Seba (12-12): héroes de 2 a 5 de oro (precio uno por uno). Con cuenta, manda el precio del servidor (CUENTA.precios, tabla precios); esto es solo el respaldo.
const PRECIOS_HEROE = { ronin: 5, hamsa: 5,
  maya: 4, reuk: 4, arkion: 4, azka: 4, juice: 4, argus: 4, bipper: 4, xerxius: 4, smok: 4, jurgen: 4, vario: 4,
  ikik: 3, zeek: 3, miller: 3, ton: 3, om: 3, bambaa: 3, golagore: 3, kiro: 3, zeal: 3, lei: 3, aethar: 3, fatum: 3,
  nymora: 2, hazak: 2, pippin: 2, eliza: 2, kaio: 2, ann: 2, zinro: 2, rin: 2, ora: 2, legios: 2, aldor: 2, vatrius: 2, ash: 2, driiar: 2, gaia: 2, kazaro: 2, shai: 2, tenebris: 2 };   // Rasho no se vende: es el premio del tutorial
function precioDe(tipo, item) {   // null = no se vende (Rasho)
  if (tipo === 'heroe' && item === PREMIO_TUTORIAL) return null;
  const s = CUENTA.precios && CUENTA.precios[tipo + ':' + item];
  if (s != null) return s;
  return tipo === 'heroe' ? (PRECIOS_HEROE[item] || PRECIOS.heroe) : PRECIOS[tipo];
}
const precioCompra = (d) => d.heroe ? precioDe('heroe', d.heroe) : d.skin ? precioDe('skin', d.skin) : precioDe('efecto', d.efecto);
// Seba (09-12): efectos de la tienda. Primero: contador de muertes con la habilidad 1 de Takichi (histórico)
const EFECTOS = {
  contadorTakichi: { nombre: 'Contador de muertes', heroe: 'takichi', hab: 'sablazo', desc: 'Cuenta tus kills con Sablazo y las muestra en morado.' },   // nombre (C)
};
const EFECTOS_TIENDA = Object.keys(EFECTOS);
const LOGROS = [   // Seba: logros (achievements)
  { id: 'partidas3', nombre: 'Completa 3 partidas', de: 'partidas', meta: 3, oro: 1 },
];
// Con cuenta de Supabase (lola_123, #scr-cuenta) CUENTA parte vacía y se llena desde el servidor.
const CUENTA = (() => { let c = null; try { if (!document.getElementById('scr-cuenta')) c = JSON.parse(localStorage.getItem('lola-cuenta-3') || 'null'); } catch (e) {} return Object.assign({ oro: 0, heroes: [], skins: [], efectos: [], equipados: {}, contadores: {}, stats: {}, partidas: 0, logros: {}, tutorial: null }, c || {}); })();
function guardarCuenta() { if (document.getElementById('scr-cuenta')) return; try { localStorage.setItem('lola-cuenta-3', JSON.stringify(CUENTA)); } catch (e) {} }   // con cuenta, lo guarda el servidor
// Seba (09-12): cuenta desde cero — sin oro de regalo ni datos de muestra (antes: demoTakichi, demoPerfil y 20 de oro)
// Seba (24-12): sin cuentas por ahora, todo queda liberado. Para volver a bloquear y vender en la tienda: false
const TODO_LIBRE = true;
const heroeLibre = (k) => TODO_LIBRE || HEROES_BASE.includes(k) || CUENTA.heroes.includes(k);
const efectoLibre = (id) => TODO_LIBRE || CUENTA.efectos.includes(id);
const skinLibre = (k, sk) => TODO_LIBRE || !sk || sk === 'base' || CUENTA.skins.includes(k + ':' + sk) || skinsLibres.has(k + ':' + sk);
const skinElegida = (k) => { const sk = (S.skinDraft || {})[k]; return skinLibre(k, sk) ? sk : undefined; };
const HABILIDADES = {
  // ---- The Beast
  // Seba (28-10): reemplaza al Rugido
  lanzaPiedra: { nombre: 'Lanzamiento de piedra', glifo: 'rocaLanzada', cd: 9, cdFijo: true, alcance: 220, vel: 520,   // Seba (29-10): 9 s exactos (antes 9,6)
                desc: (n) => `Lanzas una roca en línea recta: ${fmtN(n.dano)} de daño y ${fmtN(n.aturde)} s de aturdimiento al primer enemigo.`,
                n1: { dano: 60, aturde: 1 }, n2: { dano: 78, aturde: 1 } },   // Seba (05-11): aturde 1 s   // Seba (29-10): 56 → 60, aturde 0,8 s
  terremoto:  { nombre: 'Terremoto', glifo: 'roca', cd: 12,
                desc: (n) => `Durante ${n.dur} s, cada paso largo dispara 4 piedras a tu alrededor (alternan entre los cuatro lados y las diagonales): ${n.dano} de daño, ${n.danoInv} a invocaciones.`,
                n1: { dur: 5, dano: 23, danoInv: 46 }, n2: { dur: 5, dano: 32.5, danoInv: 65 }, paso: 45, alcancePiedra: 180 },   // Seba (28-10): menos piedras (antes cada 18 = medio cuerpo)
  mayhem:     { nombre: 'Mayhem', glifo: 'remolinoBestia', cd: 40, ulti: true,
                desc: (n) => `Te enrollas y ruedas ${n.dur} s con +30% de velocidad. Cada enemigo que pisas recibe ${n.dano} de daño, queda ${Math.round(n.lento * 100)}% más lento y aturdido ${fmtN(n.aturde)} s (puedes volver a dañarlo cada ${fmtN(n.cada)} s y aturdirlo una vez por segundo). Mientras ruedas no usas habilidades.`,
                n1: { dur: 5, dano: 50, cada: 0.5, lento: 0.1, aturde: 0.3, stunCada: 1 }, n2: { dur: 5, dano: 65, cada: 0.5, lento: 0.1, aturde: 0.3, stunCada: 1 } },   // Seba (31-10): aturde 0,3 s (1 por segundo por enemigo); sin empuje   // Seba (28-10): antes 47 cada 2 s, sin lento

  // ---- Lire
  torreta:    { nombre: 'Torreta', glifo: 'diana', cd: 15, cdFijo: true, cargas: 2, max: 2,   // Seba (29-10): 14 → 15 s   // Seba (31-10): arreglo, un comentario se había comido «cargas» y «máximo»   // Seba (28-10): 2 cargas, recarga 14 s al gastar la segunda, máximo 2 activas
                desc: (n) => `Montas a tus pies una torreta indestructible que dispara a tu ritmo durante ${n.dur} s: ${fmtN(n.dano)} de daño por flecha. Tienes 2 cargas, que vuelven juntas 15 s después de gastar la segunda. Máximo 2 torretas a la vez.`,
                n1: { dano: 21, dur: 5 }, n2: { dano: 27, dur: 5 } },   // Seba (05-11): duran 5 s   // Seba (28-10): 75% del daño de Lire (28 → 21), duran 6 s   // Seba (28-10): 4 → 25 → 20 por flecha
  fuga:       { nombre: 'Fuga', glifo: 'bota', cd: 14, cdFijo: true,   // Seba (29-10): 14 s exactos (antes 14,4), 25%
                desc: (n) => `Durante ${fmtN(n.dur)} s ganas ${Math.round(n.pct * 100)}% de velocidad de movimiento y de ataque (también tus torretas disparan más rápido).`,
                n1: { pct: 0.25, dur: 3 }, n2: { pct: 0.33, dur: 3 } },
  tiroBosque: { nombre: 'Tiro del bosque', glifo: 'flechaVerde', cd: 45, ulti: true,
                desc: (n) => `Flecha que persigue héroes (ignora invocaciones): ${n.dano} de daño y 3 rebotes, cada uno 25% más débil (${Math.round(n.dano * 0.75)}, ${Math.round(n.dano * 0.5625)}, ${Math.round(n.dano * 0.421875)}). Si no hay otro enemigo cerca, vuelve al mismo. Cada golpe deja la «Marca de Lire» ${n.marcaDur} s: recibe ${Math.round(n.marca * 100)}% más de daño de todas las fuentes.`,
                n1: { dano: 100, marca: 0.05, marcaDur: 5 }, n2: { dano: 130, marca: 0.05, marcaDur: 5 }, rebotes: 3, radioRebote: 320, baja: 0.75 },   // Seba (28-10): rework

  // ---- Nigromante
  esqueletos: { nombre: 'Invocar esqueletos', glifo: 'calavera', cd: 10,
                desc: (n) => `Invocas ${n.cant} esqueletos por ${n.dur} s (${n.vida} de vida, ${fmtN(n.dano)} de daño, 2,5 ataques por segundo). Máximo ${n.max} a la vez.`,
                // Nerf de Seba (27-10): -30% de vida y de daño (antes 50 de vida y 3 de daño)
                // Seba (27-10): menos esqueletos (antes 3 por invocación, máximo 6)
                n1: { cant: 3, dano: 2, vida: 45, dur: 15, max: 6 }, n2: { cant: 3, dano: 2.7, vida: 46, dur: 15, max: 5 } },
  maldicion:  { nombre: 'Maldición', glifo: 'espiral', cd: 18.8, cdFijo: true, expande: 1.5,   // Seba (31-10): nube que tarda 1,5 s en llegar a todo el alcance   // Seba (28-10): +2 s (16,8 → 18,8)
                desc: (n) => `Sueltas una nube que te acompaña y en ${fmtN(HABILIDADES.maldicion.expande)} s se abre hasta un radio ${RADIO(HABILIDADES.maldicion.radio)}. Los enemigos que toca quedan malditos: ${fmtN(n.dps)} de daño por segundo durante ${n.dur} s y silenciados ${fmtN(n.silencio)} s (el silencio corta canalizaciones).`,
                n1: { dps: 20, dur: 4, silencio: 1.5 }, n2: { dps: 26, dur: 4, silencio: 1.5 }, radio: 187 },   // Seba (29-10): radio 220 → 187 (−15%)   // Seba (28-10): daño 5 → 4 s, silencio 2 → 1,5 s   // Seba (28-10): 15 → 20 por segundo
  golem:      { nombre: 'Invocar gólem', glifo: 'calaveraPiedra', cd: 50, ulti: true,
                desc: (n) => `Invocas un gólem de ${n.vida} de vida por ${n.dur} s. Golpea en área cada 1,5 s (${fmtN(n.dano)} de daño) y te cura 25 por cada héroe que golpea.`,
                n1: { vida: 320, dano: 45, dur: 15 }, n2: { vida: 416, dano: 58.5, dur: 15 } },   // Seba (28-10): 280 → 320 de vida, 30 → 45 de daño, +20% de velocidad   // Seba (27-10): el gólem dura 12 s

  // ---- Maidas
  pulso:      { nombre: 'Pulso de fuego', glifo: 'llama', cd: 6.3, cdFijo: true,   // Seba (29-10): −10% (7 → 6,3)   // Seba (28-10): recarga 7 s exactos
                   desc: (n) => `Lanzas un orbe que quema a los enemigos que toca en su camino y estalla donde apuntas: ${fmtN(n.dano)} de daño en área y una quemadura de ${fmtN(n.dps)} por segundo durante ${n.quema} s (no se acumula).`,
                n1: { dano: 32.5, dps: 30, quema: 2 }, n2: { dano: 42.25, dps: 39, quema: 2 }, alcance: 420, radio: 70 },   // Seba (28-10): golpe -30%, quema 3 → 2 s
  muro:       { nombre: 'Muro de hielo', glifo: 'muroHielo', cd: 15.1, cdFijo: true,   // Seba (29-10): −10% (16,8 → 15,1)
                   desc: (n) => `Levantas un muro de hielo de 3,5 cuerpos, con ${n.vida} de vida, por ${n.dur} s. Frena a los enemigos y todos sus proyectiles; tus disparos lo atraviesan. Si lo rompen, su recarga se reinicia.`,
                n1: { vida: 100, dur: 6 }, n2: { vida: 130, dur: 6 } },
  dragon:     { nombre: 'Invocar dragón', glifo: 'dragon', cd: 40, ulti: true,
                   desc: (n) => `Invocas un dragón de ${n.vida} de vida que ataca solo durante 5 s (${fmtN(n.dano)} de daño en área, 1,5 ataques por segundo).`,
                n1: { vida: 150, dano: 50 }, n2: { vida: 195, dano: 65 } },
};

Object.assign(HABILIDADES, {
  // ---- Monh
  circulo:    { nombre: 'Círculo de sanación', glifo: 'circuloVida', cd: 15, cdFijo: true,   // Seba (29-10): 15 s exactos
                desc: (n) => `Plantas a tus pies un círculo de sanación fijo por ${n.dur} s. Cada segundo cura el ${fmtN(n.pct * 100)}% de la vida máxima a los aliados dentro, tú incluido. Puedes moverte y atacar.`,
                n1: { pct: 0.15, dur: 4 }, n2: { pct: 0.195, dur: 4 }, radio: 108, alcance: 200 },   // Seba (28-10): 25% → 15%
  // Seba (28-10): de 10 fijo a 10% de la vida actual; recarga menor que la del Círculo
  orbeVida:   { nombre: 'Orbe', glifo: 'orbeVida', cd: 6, cdFijo: true,   // Seba (29-10): 6 s exactos (antes 7,2)
                   desc: (n) => `Lanzas un orbe lento que avanza 4 s. Cada 0,5 s cura a los aliados cercanos el ${fmtN(n.pct * 100)}% de su vida actual y quita lo mismo a los enemigos cercanos (máximo ${n.topeInv} a invocaciones). Al final de su recorrido explota y repite el efecto.`,
                n1: { pct: 0.1, topeInv: 30 }, n2: { pct: 0.13, topeInv: 39 }, radio: 70, vel: 90, dur: 4 },
  bendicion:  { nombre: 'Bendición del camino', glifo: 'solVida', cd: 30, ulti: true, canal: 0.5, radio: 200,   // Seba (05-11): rework — canaliza 0,5 s, cura en área y escudo por exceso
                   desc: (n) => `Canalizas ${fmtN(HABILIDADES.bendicion.canal)} s (se corta si te aturden o silencian) y curas ${n.vida} de vida a ti y a los aliados en un radio ${RADIO(HABILIDADES.bendicion.radio)}. Quien pase su vida máxima con esta curación, aunque sea por 1 punto, gana un escudo de ${n.escudo} por ${n.escudoDur} s. La Siega lo rompe.`,
                n1: { vida: 200, escudo: 50, escudoDur: 5 }, n2: { vida: 200, escudo: 50, escudoDur: 5 } },   // Seba (28-10): cura 100 → 200, daño +10% (solo habilidades) → +25% (todo)
});

Object.assign(HABILIDADES, {
  // ---- Biteroi (Seba, 27-10)
  bombaPegajosa: { nombre: 'Bomba pegajosa', glifo: 'bomba', cd: 9, alcance: 420, area: 40, vuelo: 0.7,
                   desc: (n) => `Lanzas una bomba en parábola que cae donde apuntas. Si cae sobre un enemigo, se le queda pegada ${n.dur} s y lo enlentece 50%; al terminar, recibe ${n.dano} de daño.`,
                   n1: { dur: 2, dano: 106 }, n2: { dur: 2, dano: 155 } },
  // Seba (28-10): reemplaza a la Bomba pegajosa. Para reposicionarse y escapar de Trelgon o The Beast.
  jetpack:       { nombre: 'Jetpack', glifo: 'jetpack', cd: 12.5, canal: 0.5,   // Seba (28-10): 0,5 s de canalización
                   desc: (n) => `Canalizas 0,5 s quieto (se corta si te aturden o silencian) y saltas con el jetpack a distancia ${DIST(n.largo)}: ${n.dur} s en el aire sin recibir daño (sin apuntar, te alejas del enemigo más cercano). Dejas ${n.bombas} bombas en el camino que estallan una tras otra: ${n.dano} de daño cada una, y ${n.extra} más por cada bomba que ya golpeó a ese enemigo (${n.dano}, ${n.dano + n.extra}, ${n.dano + 2 * n.extra}…).`,
                   n1: { largo: 320, dur: 2, bombas: 5, cada: 0.56, dano: 70, extra: 15, radio: 60 }, n2: { largo: 320, dur: 2, bombas: 5, cada: 0.56, dano: 91, extra: 20, radio: 60 } },   // Seba (28-10): 100 → 70 (sube 15 por bomba al mismo héroe)
  mina:          { nombre: 'Mina antipersonal', glifo: 'mina', cd: 10, max: 2, armado: 1,
                   desc: (n) => `Plantas una mina que los rivales apenas ven: ${n.dano} de daño al enemigo que la pisa. Máximo 2.`,
                   n1: { dano: 106 }, n2: { dano: 155 } },
  // ---- Rasho (Seba, 28-10)
  trueno:        { nombre: 'Trueno', glifo: 'rayo', cd: 11, cdFijo: true, segundo: 1.5, alcance: 420, vel: 820, radioRebote: 150,
                   desc: (n) => `Lanzas un rayo en línea recta: ${n.dano} de daño y 50% más lento por ${n.dur} s. Rebota una vez a un enemigo cercano con la mitad: ${fmtN(n.dano / 2)} de daño y 25% más lento. ${fmtN(HABILIDADES.trueno.segundo)} s después, un trueno cae sobre el enemigo alcanzado y repite el daño, la lentitud y el rebote.`,
                   n1: { dano: 50, dur: 2 }, n2: { dano: 65, dur: 2 } },
  manosRayo:     { nombre: 'Manos de rayo', glifo: 'manoRayo', cd: 12, radioRebote: 150,
                   desc: (n) => `Disparas ${n.tiros} rayos seguidos, como metralleta, sin gastar cargas: ${n.rayo} de daño cada uno, y un rebote del ${Math.round(n.rebote * 100)}% al enemigo más cercano.`,
                   n1: { tiros: 4, cada: 0.1, rayo: 30, rebote: 0.5 }, n2: { tiros: 4, cada: 0.1, rayo: 39, rebote: 0.5 } },   // Seba (28-10): 30 por rayo, rebote 50%   // Seba (28-10): rework a ráfaga de 6
  tormenta:      { nombre: 'Tormenta eléctrica', glifo: 'nubeRayo', cd: 45, ulti: true, vel: 110, ancho: 180, cada: 0.9, descargas: 4,   // Seba (28-10): el doble de grande
                   desc: (n) => `Lanzas una nube de tormenta que avanza en línea recta y suelta ${n.descargas} descargas, una cada 0,9 s: ${n.dano} de daño a los enemigos que están debajo.`,
                   n1: { dano: 135, descargas: 4 }, n2: { dano: 175, descargas: 4 } },   // Seba (28-10): +35% (100 → 135)
  // ---- Takichi (Seba, 28-10)
  sablazo:       { nombre: 'Sablazo', glifo: 'sablazo', cd: 8, cdFijo: true, canal: 0.5, largo: 220, ancho: 24.3,   // Seba (05-11): canal 0,7 → 0,5 s; ancho −10%
                   bajaKill: 0.5,   // Seba (31-10): ancho 34 → 27 (−20%, también los tajos del ulti)   // Seba (28-10): recarga 10 → 9 → 8 s; si mata a un héroe, la recarga baja a la mitad
                   desc: (n) => `Canalizas ${fmtN(HABILIDADES.sablazo.canal)} s (se corta si te aturden o silencian) y cruzas de un sablazo: ${n.dano} de daño a todos los enemigos que atraviesas. Si matas a un héroe, la recarga baja a la mitad.`,
                   n1: { dano: 150 }, n2: { dano: 208 } },   // Seba (28-10): 150 → 160   // Seba (31-10): 160 → 150
  humo:          { nombre: 'Bomba de humo', glifo: 'humo', cd: 14.17, sinEnemigos: 250,
                   desc: (n) => `Te vuelves invisible hasta ${n.dur} s. Solo funciona sin enemigos a distancia media o menos, salvo bajo un árbol. Los rivales no te ven ni te apuntan, pero los tiros y las áreas sí te pegan. Atacar o usar habilidades te revela; recibir daño no.`,
                   n1: { dur: 6 }, n2: { dur: 7 } },
  danza:         { nombre: 'Danza silenciosa', glifo: 'clones', cd: 50, ulti: true, lado: 180,
                   desc: (n) => `Creas un cuadrado con 5 clones por ${n.dur} s, uno en cada esquina y uno al centro. Al aparecer, los de las esquinas cruzan en diagonal con un sablazo (${numerosHab('sablazo', 1).dano} de daño a quien atraviesan). Cada clon pega a tu ritmo con el ${Math.round(n.mult * 100)}% de tu daño, y los enemigos dentro van ${Math.round(n.lento * 100)}% más lentos. Prefieren atacar héroes.`,
                   n1: { dur: 6, mult: 0.5, lento: 0.35 }, n2: { dur: 6, mult: 0.65, lento: 0.35 } },
  // ---- Aracnida (Seba, 28-10)
  atraparPresa:  { nombre: 'Atrapar presa', glifo: 'gancho', cd: 17.5, cdFijo: true, stunDesde: 0.85,   // Seba (05-11): 17,5 s; aturde solo desde el 85% del alcance
                   alcance: 400, vel: 900,
                   desc: (n) => `Disparas un hilo de seda en línea recta. El primer enemigo, sea héroe o invocación, recibe ${n.dano} de daño y es arrastrado a tus pies; si lo alcanzas lejos (desde el ${Math.round(HABILIDADES.atraparPresa.stunDesde * 100)}% del alcance), además queda aturdido ${n.aturde} s.`,
                   n1: { dano: 100, aturde: 2 }, n2: { dano: 130, aturde: 2 } },
  tejer:         { nombre: 'Tejer', glifo: 'telarana', cd: 25, radio: 162,   // Seba (29-10): tela 25% más grande (130 → 162)
                   desc: (n) => `Tejes una telaraña donde estás por ${n.dur} s (solo una a la vez). Sobre ella ganas +${Math.round(n.buff * 100)}% de recarga de ataque y +${Math.round(n.vel * 100)}% de velocidad, y recibes ${Math.round(n.buff * 100)}% menos de daño. Los enemigos que la pisan van ${Math.round(n.lento * 100)}% más lentos.`,
                   n1: { dur: 25, buff: 0.15, vel: 0.15, lento: 0.15 },   /* Seba (30-10): todo parejo en 15% y lento 15% */ n2: { dur: 25, buff: 0.25, vel: 0.2, lento: 0.25 } },   // Seba (29-10): recarga y resistencia 15% → 20% (velocidad sigue 15%)
  mordida:       { nombre: 'Mordida venenosa', glifo: 'colmillos', cd: 35, ulti: true, alcance: 120, ventanaKill: 1.5, bajaKill: 0.5,   // Seba (28-10)
                   desc: (n) => `Saltas sobre el héroe enemigo más cercano, a corta distancia, y lo muerdes: ${n.dano} de daño y veneno de ${n.dps} por segundo durante ${n.dur} s. Sin nadie cerca, no se gasta. Si muere en los 1,5 s siguientes, la recarga baja a la mitad.`,
                   n1: { dano: 75, dps: 25, dur: 5 }, n2: { dano: 130, dps: 32.5, dur: 5 } },   // Seba (05-11): 100 → 75
  // ---- Trelgon (Seba, 28-10; nombres de las habilidades 1 y 2 y números propuestos por Claude)
  mazazos:       { nombre: 'Mazazos', glifo: 'mazazo', cd: 17, cdFijo: true, radio: 110,   // Seba (29-10): 17 s exactos (antes 15,6)
                   desc: (n) => `Durante ${n.pulsos} s golpeas el suelo una vez por segundo: ${fmtN(n.dano)} de daño y ${fmtN(n.aturde)} s de aturdimiento a los enemigos a tu alrededor.`,
                   n1: { dano: 25, aturde: 0.5, pulsos: 4, cada: 1 }, n2: { dano: 32.5, aturde: 0.5, pulsos: 4, cada: 1 } },
  escudoMusgo:   { nombre: 'Escudo de musgo', glifo: 'escudoMusgo', cd: 15, radio: 200,
                   desc: (n) => `Te cubres de musgo: un escudo de ${n.escudo} por ${n.dur} s. Los aliados cercanos reciben un escudo de ${n.aliado}.`,
                   n1: { escudo: 100, aliado: 50, dur: 10 },   // Seba (29-10): 140 / 53 → 100 / 50
                   n2: { escudo: 182, aliado: 68, dur: 10 } },   // Seba (28-10): -30% (antes 200 / 75)
  sobrecrecimiento: { nombre: 'Sobrecrecimiento', glifo: 'brote', cd: 55, ulti: true, radio: 130,
                   desc: (n) => `Creces durante ${n.dur} s: +${n.vida} de vida, +${Math.round(n.rango * 100)}% de alcance y +${Math.round(n.dano * 100)}% de daño de ataque, y tus golpes barren a todos los que tengas al frente. Quien pase más de ${n.raiz} s a tu lado queda atrapado por raíces y aturdido ${n.aturde} s (puede repetirse). Al terminar pierdes la vida extra que te quede.`,
                   n1: { dur: 8, vida: 250, rango: 0.5, dano: 0.45, raiz: 2, aturde: 1 }, n2: { dur: 8, vida: 325, rango: 0.5, dano: 0.55, raiz: 2, aturde: 1 } },   // Seba (28-10): daño 35% → 45%
  // ---- Kazaro (Seba, 29-10; números (C))
  lanzaErrante:  { nombre: 'Lanza errante', glifo: 'lanza', cd: 12, cdFijo: true,   // Seba (29-10): 10 → 12 s
                   alcance: 380, vel: 760, ancho: 26, clavada: 2, radioCura: 120,
                   desc: (n) => `Arrojas tu lanza en línea recta: ${n.dano} de daño a todos los enemigos que atraviesa. Queda clavada 2 s (si aprietas mientras vuela, la entierras ahí mismo): si vuelves a apretar, saltas hasta ella, aturdes ${fmtN(n.aturde)} s a los enemigos cercanos y recuperas ${n.cura} de vida por cada héroe enemigo cerca de la lanza. Si no, vuelve a tus manos y daña otra vez a quienes cruza. Los muros la frenan; si ya está al otro lado, puedes saltar por encima.`,
                   n1: { dano: 75, cura: 50, aturde: 1.5 }, n2: { dano: 97.5, cura: 65, aturde: 1.5 } },   // Seba (29-10): al caer aturde 1,5 s (antes 2)
  decimar:       { nombre: 'Decimar', glifo: 'decimar', cd: 18, cdFijo: true, radio: 110,
                   desc: (n) => `Giras la lanza durante ${fmtN(n.dur)} s: ${n.dano} de daño cada ${fmtN(n.cada)} s a los enemigos cercanos (${Math.round(n.dano * n.dur / n.cada)} en total). Mientras giras, ningún control te afecta. Puedes moverte, pero no atacar.`,
                   n1: { dur: 3.5, cada: 0.35, dano: 20 }, n2: { dur: 3.5, cada: 0.35, dano: 26 } },   // Seba (29-10): 25 → 20 por golpe
  // Seba (29-10): rework — arena de fuego azul que encierra (radio, canalización quieto y efectos (C))
  llamaEstepa:   { nombre: 'Llama de la estepa', glifo: 'llamaAzul', cd: 50, ulti: true, canal: 1, radio: 135,   // Seba (29-10): radio 150 → 135
                   desc: (n) => `Canalizas 1 s quieto (se corta si te aturden o silencian) y levantas a tu alrededor una arena de fuego por ${n.dur} s: los enemigos no pueden entrar ni salir. Dentro recuperas ${n.cura} de vida por segundo y los enemigos arden con «Fuego azul»: ${n.fuego} por segundo, +50% por cada héroe extra dentro (sin contarte a ti).`,
                   n1: { dur: 8, cura: 30, fuego: 30, extra: 0.5 }, n2: { dur: 8, cura: 39, fuego: 39, extra: 0.5 } },   // Seba (29-10): fuego y cura parejos, 30/s   // Seba (29-10): dura 8 s, fuego 20, +50% por héroe extra dentro
  granBombazo:   { nombre: 'Gran bombazo', glifo: 'bombazo', cd: 45, ulti: true, alcance: 420, radio: 108, aviso: 2,
                   desc: (n) => `Marcas una zona; a los 2 s cae un bombazo: ${n.dano} de daño a los enemigos dentro y también a ti (no a tus aliados). El último segundo aparece un «!» en el centro.`,
                   n1: { dano: 350 }, n2: { dano: 455 } },   // Seba (28-10): 191 → 350
  // ---- Gaia (Seba, 29-10)
  discoGaia:     { nombre: 'Disco de Gaia', glifo: 'discoGaia', cd: 18, cdFijo: true, alcance: 300, vel: 527, radioRebote: 96, rebote: 0.25,   // Seba (29-10): 15% más lento (620 → 527); rebote hasta 96 (20% menos que el radio de caída de Kazaro, 120)
                   desc: (n) => `Lanzas un disco que rebota al azar entre enemigos cercanos: ${n.danos[0]} de daño y ${fmtN(n.aturde[0])} s de aturdimiento al primero, ${n.danos[1]} y ${fmtN(n.aturde[1])} s al segundo, ${n.danos[2]} y ${fmtN(n.aturde[2])} s al último. No repite al mismo seguido; rebota también en invocaciones e ignora las torretas.`,
                   n1: { danos: [50, 100, 125], aturde: [1, 1.5, 2] },   /* Seba (30-10): aturdimientos 1,5/2/2,5 → 1/1,5/2 */ n2: { danos: [65, 130, 162], aturde: [1.5, 2, 2.5] } },
  pasoCeleste:   { nombre: 'Paso celestial', glifo: 'portalGaia', cd: 13, cdFijo: true,   /* Seba (30-10): 12 → 13 s */ canal: 0.4, largo: 300, radio: 130,
                   desc: (n) => `Canalizas ${fmtN(HABILIDADES.pasoCeleste.canal)} s (se corta si te aturden o silencian) y cruzas por un portal a distancia ${DIST(HABILIDADES.pasoCeleste.largo)}. Al salir, un pulso deja ${Math.round(n.lento * 100)}% más lentos por ${n.dur} s a los enemigos cercanos y les hace ${n.dano} de daño, +1 por cada punto de vida que te falte (máximo +${n.tope}).`,
                   n1: { dano: 25, tope: 75, lento: 0.25, dur: 4 },   /* Seba (30-10): tope 100 → 75, lento 40% → 25% */ n2: { dano: 32, tope: 130, lento: 0.4, dur: 4 } },
  lluviaEstrellas: { nombre: 'Lluvia de estrellas', glifo: 'estrellas', cd: 50, ulti: true, distancias: [120, 260, 400], radio: 80, cada: 0.805, aviso: 0.575,   // Seba (29-10): meteoros 15% más lentos (0,7 → 0,805 s; caída 0,5 → 0,575 s)
                   desc: (n) => `Canalizas quieta mientras caen 3 meteoros en línea, uno cada ${fmtN(HABILIDADES.lluviaEstrellas.cada)} s: cerca, a media distancia y lejos. Nada interrumpe la canalización, aunque sí recibes daño. Cada meteoro hace ${n.dano} de daño y aturde ${fmtN(n.aturde)} s.`,
                   n1: { dano: 125, aturde: 1 }, n2: { dano: 162, aturde: 1 } },
  // ---- Shai (Seba, 30-10; números (C))
  // Seba (30-10): rework 2 — blink apuntado como la bomba de Biteroi (a un punto, alcance corto-medio). Si no hay un héroe
  // enemigo en ese punto, no se teletransporta y la habilidad igual entra en recarga.
  saltoJuicio:   { nombre: 'Salto del juicio', glifo: 'ganchoShai', cd: 10, cdFijo: true, alcance: 137, area: 45, rangoMin: 60,   // Seba (05-11): daño 100 → 85; sin apuntar, rango mínimo hacia el joystick
                    // Seba (30-10): alcance −15% (230 → 196) y luego −30% (196 → 137)
                   desc: (n) => `Apuntas a distancia ${DIST(HABILIDADES.saltoJuicio.alcance)}: si hay un héroe enemigo (el de menos vida si hay varios), apareces a su espalda y lo apuñalas: ${n.dano} de daño. Si tocas sin apuntar, el punto queda a distancia ${DIST(HABILIDADES.saltoJuicio.rangoMin)} hacia donde mueves el joystick. Si no hay nadie, no te mueves y la habilidad igual se recarga. Si lo matas, quedas invisible y con +${Math.round(n.vel * 100)}% de velocidad por ${n.invis} s.`,
                   n1: { dano: 85, invis: 2, vel: 0.5 }, n2: { dano: 130, invis: 2, vel: 0.5 } },
  // ---- Fatum (Seba, 05-11)
  castigo:       { nombre: 'Castigo', glifo: 'castigo', cd: 12, cdFijo: true, alcance: 450, vel: 520, max: 3,   // Seba (05-11): recarga 12 s
                   desc: (n) => `Invocas un alma donde estás, mirando hacia donde apuntas; se carga mientras te mueves y atacas. Vuelve a apretar para soltarla en línea recta (sale sola a los ${HABILIDADES.castigo.max} s): ${n.base} de daño, +${n.porSeg} por segundo cargado (máximo ${n.base + n.porSeg * HABILIDADES.castigo.max}), a todos los enemigos que atraviesa.`,
                   n1: { base: 60, porSeg: 20 }, n2: { base: 60, porSeg: 20 } },   // Seba (05-11): 60 + 20 por segundo
  pozoMaldito:   { nombre: 'Pozo maldito', glifo: 'pozoMaldito', cd: 18, cdFijo: true, alcance: 300, radio: 90, max: 5,
                   desc: (n) => `Canalizas quieto un pozo maldito hasta ${HABILIDADES.pozoMaldito.max} s (lo cortas al volver a apretar, con la X o con cualquier control). Cada segundo dentro aturde ${fmtN(n.aturde)} s a los enemigos. Al terminar ganas +${n.bono} de daño de ataque por cada héroe aturdido durante ${n.bonoDur} s.`,
                   n1: { aturde: 0.5, bono: 10, bonoDur: 5 }, n2: { aturde: 0.5, bono: 10, bonoDur: 5 } },
  // Seba (09-11): rework — apunte tipo Rumble (punto de inicio y dirección), canaliza 0,5 s, 3 meteoros en línea uno cada 0,72 s (10% más rápido que la Lluvia de Gaia)
  chaos:         { nombre: 'Chaos', glifo: 'chaos', cd: 60, cdFijo: true, ulti: true, alcance: 600, radio: 66, cae: 0.6, fuego: 4, canal: 0.5, meteoros: 4, entre: 0.72, largo: 366,   // Seba (10-11): 4 meteoros, radio +10%, se tocan un poco (centros a 122 = 2r − 7,5%), llamas +1,5 s
                   desc: (n) => `Canalizas ${fmtN(HABILIDADES.chaos.canal)} s (cualquier control lo corta) y marcas una línea: eliges dónde empieza y hacia dónde va. Caen ${HABILIDADES.chaos.meteoros} meteoros a lo largo de ella, uno cada ${fmtN(HABILIDADES.chaos.entre)} s: ${n.dano} de daño a cada enemigo alcanzado y llamas en el suelo por ${fmtN(HABILIDADES.chaos.fuego)} s. Quien pasa 0,5 s en ellas se quema: ${n.quema} de daño por segundo durante ${n.quemaDur} s. Las llamas y la quemadura frenan ${Math.round(n.lento * 100)}%.`,
                   n1: { dano: 75, quema: 25, quemaDur: 2, lento: 0.10 }, n2: { dano: 75, quema: 25, quemaDur: 2, lento: 0.10 } },
  // ---- Vatrius (Seba, 05-11)
  estocada:      { nombre: 'Estocada', glifo: 'estocada', cd: 7, cdFijo: true, canal: 0.2, largo: 200, vuela: 0.15, ventana: 3,
                   desc: (n) => `Tras ${fmtN(HABILIDADES.estocada.canal)} s te lanzas en una estocada a distancia ${DIST(HABILIDADES.estocada.largo)} hacia donde apuntas: ${n.dano} de daño a cada enemigo que atraviesas y recuperas ${n.cura} de vida por cada héroe enemigo alcanzado. Durante ${HABILIDADES.estocada.ventana} s puedes volver a apretar para regresar con otra estocada: ${fmtN(n.dano / 2)} de daño, ${fmtN(n.cura / 2)} de vida por héroe y ${Math.round(n.lento * 100)}% más lentos por ${n.lentoDur} s.`,
                   n1: { dano: 50, lento: 0.25, lentoDur: 2, cura: 20 }, n2: { dano: 50, lento: 0.25, lentoDur: 2, cura: 20 } },   // Seba (05-11, V4.6): la primera estocada cura 20 si daña a un enemigo con gotas
  sedSangre:     { nombre: 'Sed de sangre', glifo: 'sedSangre', cd: 16, cdFijo: true, dur: 6, golpes: 3,   // Seba (05-11, V4.3): 3 cargas como los Puños de Ash
                   desc: (n) => `Tus próximos ${HABILIDADES.sedSangre.golpes} ataques básicos (en ${HABILIDADES.sedSangre.dur} s) hacen +${Math.round(n.pct * 100)}% de la vida actual del enemigo como daño extra. El tercero te cura lo mismo que el daño que hace.`,
                   n1: { pct: 0.05 }, n2: { pct: 0.05 } },
  danzaCarmesi:  { nombre: 'Danza carmesí', glifo: 'danzaCarmesi', cd: 60, cdFijo: true, ulti: true, alcance: 96, golpes: 4, cada: 0.25,   // Seba (05-11, V4.4): casi cuerpo a cuerpo — 30% menos que el Salto del juicio de Shai (137)
                  
                   desc: (n) => `Saltas sobre un héroe enemigo visible a distancia ${DIST(HABILIDADES.danzaCarmesi.alcance)} y das ${HABILIDADES.danzaCarmesi.golpes} golpes seguidos: ${n.danos.join(', ')} de daño, +${n.porGota} por gota en el objetivo. Te pegas al enemigo golpeado aunque se mueva; cada golpe elige al azar entre los héroes cerca de él. Nada te detiene ni te silencia (solo la cortas con la X), y recibes ${Math.round(n.red * 100)}% menos de daño.`,
                   n1: { danos: [20, 40, 60, 80], porGota: 5, red: 0.30 }, n2: { danos: [20, 40, 60, 80], porGota: 5, red: 0.30 } },
  // ---- Jürgen (Seba, 05-11)
  mechaCorta:    { nombre: 'Mecha corta', glifo: 'mechaCorta', cd: 14, cdFijo: true, dur: 3, radio: 110,
                   desc: (n) => `Te atas un cartucho de dinamita: escudo de ${n.escudo}. Si a los ${HABILIDADES.mechaCorta.dur} s el escudo sigue en pie, explota a tu alrededor: ${n.dano} de daño y ${Math.round(n.lento * 100)}% más lentos por ${n.lentoDur} s. Al activarla recargas al instante 1 cartucho de tu escopeta.`,
                   n1: { escudo: 50, dano: 50, lento: 0.25, lentoDur: 2 }, n2: { escudo: 50, dano: 50, lento: 0.25, lentoDur: 2 } },
  lamparaMina:   { nombre: 'Lámpara de mina', glifo: 'lamparaMina', cd: 18, cdFijo: true, radio: 140, dur: 7,   // Seba (05-11): 7 s
                   desc: (n) => `Dejas una lámpara de mina a tus pies por ${HABILIDADES.lamparaMina.dur} s. Tú y tus aliados en su luz ganan +${Math.round(n.vel * 100)}% de velocidad y reciben ${Math.round(n.red * 100)}% menos de daño.`,
                   n1: { vel: 0.25, red: 0.25 }, n2: { vel: 0.25, red: 0.25 } },   // Seba (09-11): 25% y 25%
  torretaBrasas: { nombre: 'Torreta de brasas', glifo: 'torretaBrasas', cd: 60, cdFijo: true, ulti: true, rango: 425, cada: 0.139,   // Seba (09-11): 25% más rápida (0,174 → 0,139)
                   dur: 7,   // Seba (05-11): a sus pies, rango +25%, cadencia +15%, duración fija 6,5 s
                   desc: (n) => `Despliegas a tus pies una torreta de disparo rápido por ${fmtN(HABILIDADES.torretaBrasas.dur)} s: ${n.dano} de daño por brasa al enemigo más cercano.`,
                   n1: { dano: 25 }, n2: { dano: 25 } },
  // ---- Æthar (Seba, 05-11)
  impactoRunico: { nombre: 'Impacto rúnico', glifo: 'impactoRunico', cd: 12, cdFijo: true, alcance: 300, radio: 70, oculto: 1.1, aviso: 0.5,   // Seba (05-11): sin canalización
                   desc: (n) => `Marcas al instante un sello rúnico a distancia ${DIST(HABILIDADES.impactoRunico.alcance)}. Tus aliados lo ven; el rival, solo ${fmtN(HABILIDADES.impactoRunico.aviso)} s antes de que explote. Al explotar aturde ${fmtN(n.aturde)} s y hace ${n.dano} de daño a los enemigos dentro.`,
                   n1: { aturde: 1.25, dano: 100 }, n2: { aturde: 1.25, dano: 100 } },   // Seba (05-11): una sola instancia de 100; recarga 12 s
  ondaRunica:    { nombre: 'Onda rúnica', glifo: 'ondaRunica', cd: 15, cdFijo: true, radio: 200, crece: 1.5,
                   desc: (n) => `Sueltas una onda rúnica que crece desde ti durante ${fmtN(HABILIDADES.ondaRunica.crece)} s hasta un radio ${RADIO(HABILIDADES.ondaRunica.radio)}. Los enemigos que alcanza quedan ${Math.round(n.lento * 100)}% más lentos y reciben ${Math.round(n.amp * 100)}% más de daño de tus habilidades y las de tus aliados durante ${n.dur} s.`,
                   n1: { lento: 0.25, amp: 0.25, dur: 3 }, n2: { lento: 0.25, amp: 0.25, dur: 3 } },
  vacio:         { nombre: 'Vacío', glifo: 'vacio', cd: 55, cdFijo: true, ulti: true, alcance: 380, radio: 132, previo: 0.5, cada: 0.182, rblast: 30, cae: 0.3,   // Seba (05-11): +10% de radio (120 → 132) y +10% de runas
                   desc: (n) => `Abres el Vacío a distancia ${DIST(HABILIDADES.vacio.alcance)}: su sello aparece ${fmtN(HABILIDADES.vacio.previo)} s antes y durante ${fmtN(n.dur)} s caen runas al azar en un radio ${RADIO(HABILIDADES.vacio.radio)}. Cada runa hace ${n.dano} de daño y frena ${Math.round(n.lento * 100)}%; cada runa extra sobre el mismo enemigo suma +${n.inc} de daño y +${Math.round(n.lentoInc * 100)}% de lentitud.`,
                   n1: { dur: 5, dano: 25, inc: 10, lento: 0.10, lentoInc: 0.03 }, n2: { dur: 5, dano: 25, inc: 10, lento: 0.10, lentoInc: 0.03 } },   // Seba (05-11): 3,5 → 5 s
  // ---- Vario (Seba, 02-11)
  encanto:       { nombre: 'Encanto', glifo: 'encanto', cd: 16, cdFijo: true, alcance: 320, vel: 285, abre: 25,   // Seba (02-11): corazones 25% más lentos
                   desc: (n) => `Lanzas 3 corazones en abanico; cada rival recibe solo uno (cuerpo a cuerpo, siempre el central). El central hace ${n.dano} de daño y encanta ${fmtN(n.dur)} s: el rival camina hacia ti ${Math.round(n.lento * 100)}% más lento, sin atacar ni usar habilidades. Los laterales tienen la mitad del efecto.`,
                   n1: { dano: 70, dur: 2, lento: 0.5 }, n2: { dano: 70, dur: 2, lento: 0.5 } },   // Seba (13-11, V7.8): encanto 1,5 → 2 s (laterales 1 s)
  polvoEstrellas: { nombre: 'Polvo de estrellas', glifo: 'polvoEstrellas', cd: 16, cdFijo: true, dur: 5, nube: 3.9, radio: 30, cada: 0.15,   // Seba (02-11): dura 5 s; el polvo queda 3,9 s en el piso
                   desc: (n) => `Durante ${HABILIDADES.polvoEstrellas.dur} s dejas un rastro de polvo de estrellas. Por cada 0,5 s que un enemigo sigue dentro, recibe más daño (de ${n.dps0} a ${n.dpsMax} por segundo) y más lentitud (de ${Math.round(n.lento0 * 100)}% a ${Math.round(n.lentoMax * 100)}%); si sale 0,5 s, vuelve a empezar. El polvo queda en el piso y afecta a invocaciones. Mientras lo sueltas no atacas ni usas otras habilidades, recibes ${Math.round(n.red * 100)}% menos de daño y vas ${Math.round(n.vel * 100)}% más rápido.`,
                   n1: { dps0: 10, inc: 10, dpsMax: 40, lento0: 0.1, lentoInc: 0.1, lentoMax: 0.5, red: 0.25, vel: 0.25 }, n2: { dps0: 10, inc: 10, dpsMax: 40, lento0: 0.1, lentoInc: 0.1, lentoMax: 0.5, red: 0.25, vel: 0.25 } },
  armario:       { nombre: 'Caja mágica', glifo: 'armario', cd: 70, cdFijo: true, ulti: true, alcance: 350, canal: 2, radio: 94, atrae: 55,   // Seba (02-11): radio +15% (82 → 94);   // Seba (02-11): canalización 2,5 → 2 s;   // Seba (02-11): pasa a ser una caja mágica con efecto en un radio (40% menor que el de la ulti de Shai, 137)   // Seba (02-11): arrastre el doble de lento   // Seba: la recarga de ulti más alta del juego
                   desc: (n) => `Canalizas ${fmtN(HABILIDADES.armario.canal)} s (se corta si te aturden o silencian) y aparece una caja mágica donde apuntas. Al abrirse, durante ${fmtN(n.dur)} s aturde a los enemigos en un radio ${RADIO(HABILIDADES.armario.radio)}, los atrae hacia ella y les hace ${n.dps} de daño por segundo.`,
                   n1: { dur: 4, dps: 40 }, n2: { dur: 4, dps: 40 } },   // Seba (02-11): 3 → 3,5 s
  // ---- Ash (Seba, 31-10)
  punosFenix:    { nombre: 'Puños del fénix', glifo: 'punosFenix', cd: 14, cdFijo: true, golpes: 3, rango: 110, arco: 50, dura: 8,
                   desc: (n) => `Tus próximos ${HABILIDADES.punosFenix.golpes} ataques básicos son destellos de fénix con más alcance: +${n.extra} de daño y una quemadura de ${n.quema} por segundo durante ${n.dur} s (no se acumula). Se pierden a los ${HABILIDADES.punosFenix.dura} s.`,
                   n1: { extra: 15, quema: 25, dur: 2 }, n2: { extra: 15, quema: 25, dur: 2 } },   // Seba (31-10): +20 y quema en 2 s
  patadaFenix:   { nombre: 'Patada del fénix', glifo: 'patadaFenix', cd: 15, cdFijo: true, lento: 0.25, lentoDur: 2, min: 80, max: 286, crece: 1.2, carga: 3, salto: 0.3,   // Seba (31-10): recarga 17 → 15; lento 25% por 2 s al acertar   // Seba (31-10): canaliza hasta 3 s; el alcance crece (+10%) solo hasta 1,2 s (C) y el resto se mantiene
                   desc: (n) => `Cargas una patada hasta ${HABILIDADES.patadaFenix.carga} s: su alcance crece de distancia ${DIST(HABILIDADES.patadaFenix.min)} a ${DIST(HABILIDADES.patadaFenix.max)} en ${fmtN(HABILIDADES.patadaFenix.crece)} s, y una marca en el suelo muestra dónde caerás. Vuelve a apretar para saltar (al final de la carga saltas solo). El primer enemigo que alcanzas recibe ${n.dano} de daño, se quema (${n.quema} por segundo durante ${n.dur} s) y queda ${Math.round(HABILIDADES.patadaFenix.lento * 100)}% más lento ${fmtN(HABILIDADES.patadaFenix.lentoDur)} s. La carga se corta si te aturden o silencian.`,
                   n1: { dano: 75, quema: 25, dur: 2 }, n2: { dano: 75, quema: 25, dur: 2 } },   // Seba (31-10): 75 y quema en 2 s
  espirituFenix: { nombre: 'Espíritu del fénix', glifo: 'espirituFenix', cd: 45, ulti: true, radio: 120, bajaKill: 3,   // Seba (31-10): sin recarga más rápida; −3 s a las habilidades por cada héroe enemigo que muere dentro
                   desc: (n) => `El espíritu del fénix te acompaña ${n.dur} s: ${n.dps} de daño por segundo a los enemigos en un radio ${RADIO(HABILIDADES.espirituFenix.radio)} (el doble a invocaciones) y +${Math.round(n.vel * 100)}% de velocidad. Cada héroe enemigo que muere en el radio baja ${HABILIDADES.espirituFenix.bajaKill} s la recarga de tus habilidades 1 y 2. La recarga de la ulti empieza al terminar.`,
                   n1: { dur: 6, dps: 30, vel: 0.4 }, n2: { dur: 6, dps: 30, vel: 0.4 } },   // Seba (31-10): 6 s, 30/s, doble a invocaciones
  // ---- Driiar (Seba, 30-10)
  // ---- Lei (Seba, 05-11; números (C) salvo los que fijó Seba)
  // ---- Boa (Seba, 06-11; números (C) salvo los que fijó Seba)
  // ---- Kiro (Seba, 13-11; números (C) salvo los que fijó Seba)
  tajoKiro:      { nombre: 'Tajo del viento', glifo: 'tajoKiro', cd: 12, cdFijo: true, alcance: 128,   // Seba (13-11): −15% (150 → 128)
                   vel: 900, ancho: 34, ventana: 2, acumDur: 3, aturde: 1, danoAturde: 25,   // Seba (13-11): el aturdido de las 3 acumulaciones hace +25
                     // Seba: hasta 3 veces, 2 s por tajo, dash físico (lo frenan los muros de Aldor y Maidas), 45 a todos los que cruza, 1 acumulación (3 s cada una), con 3 aturdido 1 s; (C) distancia 150, velocidad, ancho, recarga
                   desc: (n) => `Hasta 3 veces (${HABILIDADES.tajoKiro.ventana} s para cada una): corres a distancia ${DIST(HABILIDADES.tajoKiro.alcance)} con un tajo: ${n.dano} de daño a todos los que cruzas y una acumulación (${HABILIDADES.tajoKiro.acumDur} s). Con 3 acumulaciones, el enemigo queda aturdido ${HABILIDADES.tajoKiro.aturde} s y recibe ${HABILIDADES.tajoKiro.danoAturde} de daño extra. Los muros te frenan.`,
                   n1: { dano: 45 }, n2: { dano: 45 } },
  pozoArena:     { nombre: 'Pozo de arena', glifo: 'pozoArena', cd: 14, cdFijo: true, radio: 126, dur: 4.5,   // Seba (13-11): +0,5 s y +5% de radio
                   cada: 0.1, oculta: 0.75, emboscada: 10, embosMax: 3,   // Seba (13-11): al volverse invisible, el siguiente básico hace +10 (hasta 3 veces por pozo)
                     // Seba: bajo sus pies, radio medio, 4 s, 1 de daño cada 0,1 s, −10% cada 0,5 s dentro (tope 40%), invisible dentro tras 0,75 s; (C) radio 120, recarga
                   desc: (n) => `Abres a tus pies un pozo de arena de radio ${RADIO(HABILIDADES.pozoArena.radio)} por ${fmtN(HABILIDADES.pozoArena.dur)} s. Los enemigos dentro reciben ${n.dano} de daño cada ${fmtN(HABILIDADES.pozoArena.cada)} s y se frenan ${Math.round(n.lento * 100)}% más cada 0,5 s (hasta ${Math.round(n.tope * 100)}%). Si quedas quieto ${fmtN(HABILIDADES.pozoArena.oculta)} s dentro, te vuelves invisible; atacar, usar una habilidad o salir te revela. Cada vez que te vuelves invisible, tu siguiente ataque básico hace +${HABILIDADES.pozoArena.emboscada} de daño (hasta ${HABILIDADES.pozoArena.embosMax} veces por pozo).`,
                   n1: { dano: 1, lento: 0.10, tope: 0.40 }, n2: { dano: 1, lento: 0.10, tope: 0.40 } },
  tormentaArena: { nombre: 'Tormenta de arena', glifo: 'tormentaArena', cd: 50, cdFijo: true, ulti: true, dur: 10, largo: 380, vel: 144.4,   // Seba (13-11): tornado 5% más rápido (137,5 → 144,4)
                   ancho: 162, confusion: 2.5,   // Seba: 3 básicos potenciados en 10 s (se pueden fallar); tornado 10% menos ancho y 25% más rápido que la Tormenta de Rasho, largo, 50/s, arrastra, al final −33% 1,5 s; (C) largo 380, recarga
                   desc: (n) => `Tus próximos 3 ataques básicos (en ${HABILIDADES.tormentaArena.dur} s, aunque fallen) se potencian: el 1.º hace +${n.extra} de daño y frena ${Math.round(n.lento1 * 100)}% por 5 s; el 2.º confunde ${fmtN(HABILIDADES.tormentaArena.confusion)} s y frena ${Math.round(n.lento2 * 100)}%; el 3.º lanza un tornado que arrastra a los enemigos que atrapa, les hace ${n.dps} de daño por segundo y al soltarlos quedan ${Math.round(n.lento3 * 100)}% más lentos por 1,5 s.`,
                   n1: { extra: 10, lento1: 0.10, lento2: 0.10, dps: 50, lento3: 0.33 }, n2: { extra: 10, lento1: 0.10, lento2: 0.10, dps: 50, lento3: 0.33 } },
  // ---- Rin (Seba, 17-11; números (C) salvo los que fijó Seba)
  estocadaRin: { nombre: 'Estocada', glifo: 'estocadaRin', cd: 6, cdFijo: true, dash: 38, largo: 209, ancho: 34, velSalto: 1100,   // Seba (17-11, V9.4): largo 190 → 209 (+10%), igual que el indicador
                   // Seba (17-11 r10): sin mini dash previo; el golpe es en todo el rango al castear y Rin avanza 38 (−25%); si la estocada toca una marca o una espada, Rin va hasta ahí
                 racha: 20, rachaVentana: 5,   // Seba (17-11): cada estocada adicional al mismo enemigo dentro de 5 s hace +20 acumulable (+20, +40…). Seba: dash cortito y estocada mágica larga (rango medio), 50 de daño, la habilidad central; (C) recarga 6, dash 50, estocada 190, salto a marcas/espadas 320
                 desc: (n) => `Estocada instantánea a distancia ${DIST(HABILIDADES.estocadaRin.largo)}: ${n.dano} de daño a todo lo que atraviesa, y avanzas un poco. Si toca a un enemigo marcado o a una de tus espadas, saltas hasta ahí (gasta la marca o la espada) y se recarga al instante; al marcado le haces +${PASIVAS.marcaRin.extra}. Cada estocada repetida sobre el mismo enemigo en ${HABILIDADES.estocadaRin.rachaVentana} s hace +${HABILIDADES.estocadaRin.racha} más (se acumula).`,
                 n1: { dano: 50 }, n2: { dano: 50 } },
  trapRin:     { nombre: 'Espadas espirituales', glifo: 'trapRin', cd: 14, cdFijo: true, alcance: 240, vel: 700, radio: 100, espadas: 6, dur: 4.5 /* Seba (18-11, V9.7): 4 → 4,5 s */, choque: 16, lento: 0.25, lentoDur: 3,   // Seba (17-11): es un proyectil; alcance −25% (320 → 240); si alcanza a un enemigo, el anillo se abre con él al centro
                   // Seba: levanta espíritus de espadas magenta en un espacio (como la ulti de Irelia); impacto 50 y lento 25% 3 s; tocar una espada repite el efecto; (Seba 17-11) se cruzan; (C) alcance, radio, 6 espadas, 4 s, 1 vez por espada y enemigo
                 desc: (n) => `Lanzas una espada a distancia ${DIST(HABILIDADES.trapRin.alcance)}; donde cae, o sobre el primer enemigo que alcanza, se levanta un anillo de ${HABILIDADES.trapRin.espadas} espadas (radio ${RADIO(HABILIDADES.trapRin.radio)}) por ${fmtN(HABILIDADES.trapRin.dur)} s. Los enemigos dentro reciben ${n.dano} de daño y quedan ${Math.round(HABILIDADES.trapRin.lento * 100)}% más lentos por ${HABILIDADES.trapRin.lentoDur} s. Cada espada que tocan repite el efecto (una vez por espada).`,
                 n1: { dano: 50 }, n2: { dano: 50 } },
  danzaRin:    { nombre: 'Danza de espadas', glifo: 'danzaRin', cd: 60, cdFijo: true, ulti: true,
                 dur: 6, radio: 49, giro: 0.5, espadas: 8, largo: 31, grosor: 4,   // Seba (17-11 r6): sin expansión; siempre 35% más lejos de Rin (36 → 49); 20 por toque; (r7) 8 espadas   // Seba (17-11 r5): espadas radiales (mango hacia Rin, filo afuera), +10% largo, pegadas a Rin y luego +50%; sin límite de toques, hitbox = la espada dibujada
                 // Seba (17-11, rework): Rin se puede mover; el anillo la sigue y gira 6 s (3 s cerca, luego se expande y gira 3 s más); cada toque de espada: 40, se puede repetir
                 // (C) 0,5 vueltas/s, largo 31
                 desc: (n) => `Durante ${HABILIDADES.danzaRin.dur} s, ${HABILIDADES.danzaRin.espadas} espadas giran a tu alrededor y te siguen. Cada vez que una toca a un enemigo: ${n.dano} de daño. Cada ${HABILIDADES.danzaRin.espadaCada} s, dañar a un enemigo deja una espada donde fue dañado (${fmtN(HABILIDADES.danzaRin.espadaDur)} s; tu Estocada puede saltar hasta ella).`,
                 espadaCada: 1, espadaDur: 4.5, /* Seba (18-11, V9.7): 4 → 4,5 s */   // Seba (17-11, V9.4): cada 1 s, dañar a un enemigo deja una espada espiritual donde fue dañado (la Estocada salta hasta ella); (C) dura 4 s como las del anillo
                 n1: { dano: 20 }, n2: { dano: 20 } },
  // ---- Zinro (Seba, 22-11; números (C) salvo los que fijó Seba)
  voleaZinro:   { nombre: 'Volea', glifo: 'voleaZinro', cd: 12, cdFijo: true, alcance: 420, vel: 618,   // Seba (22-11 r3): vuela 5% más lento (650 → 618)
                  dano: 25, aturde: 0.75, enlace: 180, cono: 0.6, aturde2: 1.25, extra: 45,   // Seba: 25 y 0,75 s; si detrás hay otro enemigo, invocación enemiga o árbol: 1,25 s y +45 al terminar; distancia media (180) para empezar; (C) recarga 12, alcance 420
                  desc: (n) => `Lanzas una boleadora a distancia ${DIST(HABILIDADES.voleaZinro.alcance)}: ${HABILIDADES.voleaZinro.dano} de daño y aturde ${fmtN(HABILIDADES.voleaZinro.aturde)} s al primer enemigo. Si detrás de él (distancia ${DIST(HABILIDADES.voleaZinro.enlace)}) hay otro enemigo, una invocación enemiga o un árbol, los ata: aturde ${fmtN(HABILIDADES.voleaZinro.aturde2)} s a ambos y, al terminar, les hace ${HABILIDADES.voleaZinro.extra} de daño más.`,
                  n1: {}, n2: {} },
  halconZinro:  { nombre: 'Llamada al halcón', glifo: 'halconZinro', cd: 40, cdFijo: true, alcance: 450, radio: 320, dur: 35, velPicada: 900, dano: 50, aturde: 0.5, radioPicada: 50,   // Seba: patrulla 35 s; recarga = duración + 5; radio grande como la ulti de Bambaa; picada 50 y 0,5 s en un radio muy pequeño; (C) alcance 450, radio picada 50
                  desc: (n) => `Lanzas a tu halcón a distancia ${DIST(HABILIDADES.halconZinro.alcance)}: patrulla ${HABILIDADES.halconZinro.dur} s un radio ${RADIO(HABILIDADES.halconZinro.radio)} y te muestra a ti y a tus aliados lo invisible y lo escondido (marca al Smok verdadero, las minas y las trampas). Vuelve a apretar: cae en picada sobre el héroe enemigo más cercano del radio (${HABILIDADES.halconZinro.dano} de daño y aturde ${fmtN(HABILIDADES.halconZinro.aturde)} s alrededor de él) y termina.`,
                  n1: {}, n2: {} },
  trampasZinro: { nombre: 'Cazador maestro', glifo: 'trampasZinro', cd: 50, cdFijo: true, ulti: true, trampas: 3, ventana: 15, separacion: 80, armado: 1, radio: 31, dano: 100, lento: 0.8, lentoDur: 3, cerca: 200, prisa: 0.1,   // Seba: hasta 3 trampas, 15 s; 100 y −80% 3 s; radio de la mina +20%; +10% de velocidad cerca de un atrapado; invisibles; separadas entre sí; (C) recarga 50, separación 80, cerca 200
                  desc: (n) => `Dejas una trampa invisible a tus pies; puedes dejar hasta ${HABILIDADES.trampasZinro.trampas} (separadas entre sí) en ${HABILIDADES.trampasZinro.ventana} s antes de la recarga. El enemigo que la pisa recibe ${HABILIDADES.trampasZinro.dano} de daño y queda ${Math.round(HABILIDADES.trampasZinro.lento * 100)}% más lento ${HABILIDADES.trampasZinro.lentoDur} s (si ya está atrapado, solo el daño). Tú y tus aliados cerca de un atrapado ganan +${Math.round(HABILIDADES.trampasZinro.prisa * 100)}% de velocidad.`,
                  n1: {}, n2: {} },
  // ---- Xerxius (Seba, 22-11; números (C) salvo los que fijó Seba)
  blastXerxius:  { nombre: 'Estallido rúnico', glifo: 'blastXerxius', cd: 7.5,   // Seba (23-11): recarga +1,5 s
                   cdFijo: true, alcance: 380, canal: 0.75, radio: 81, dano: 80,   // Seba (22-11 r2): radio +15% (70 → 81)
                     // Seba: 80 mágico, recarga 6, canaliza 0,75 s caminando (sin atacar ni lanzar); (C) alcance 380, radio 70
                   desc: (n) => `Canalizas ${fmtN(HABILIDADES.blastXerxius.canal)} s sobre un punto a distancia ${DIST(HABILIDADES.blastXerxius.alcance)} (puedes caminar, pero no atacar ni usar otras habilidades; se corta si te aturden o silencian). Luego estalla: ${HABILIDADES.blastXerxius.dano} de daño en un radio ${RADIO(HABILIDADES.blastXerxius.radio)}.`,
                   n1: {}, n2: {} },
  enredoXerxius: { nombre: 'Raíces del bosque', glifo: 'enredoXerxius', cd: 12, cdFijo: true, alcance: 380, espera: 0.5, radio: 80, dur: 2, detiene: 1, dano: 75,   // Seba: 0,5 s, detiene 1 s (cada vez que entran), dura 2 s, 75 al terminar; (C) recarga 12, alcance 380, radio 80
                   desc: (n) => `Tras ${fmtN(HABILIDADES.enredoXerxius.espera)} s brotan raíces en un radio ${RADIO(HABILIDADES.enredoXerxius.radio)} por ${HABILIDADES.enredoXerxius.dur} s: los enemigos dentro, o que entran, quedan inmovilizados ${HABILIDADES.enredoXerxius.detiene} s (pueden atacar y usar habilidades). Al terminar, los que siguen dentro reciben ${HABILIDADES.enredoXerxius.dano} de daño.`,
                   n1: {}, n2: {} },
  naturaXerxius: { nombre: 'Fuerza de la naturaleza', glifo: 'naturaXerxius', cd: 60, cdFijo: true, ulti: true, canal: 1.5, vel: 234, alcance: 1200, radio: 69, dano: 160,   // Seba (23-11): 10% más lento (260 → 234) y 10% más grande (63 → 69)
                     // Seba (22-11 r2): proyectil 75% más grande (36 → 63), bola de fuego verde y amarilla
                   escudo: 50, escudoDur: 4,   // Seba: canaliza 1,5 s; cruza el mapa, lento, grande; 160 a enemigos y escudo 50 a aliados; (C) velocidad 260, radio 36, escudo 4 s
                   desc: (n) => `Canalizas ${fmtN(HABILIDADES.naturaXerxius.canal)} s (se corta si te aturden o silencian) y disparas una esfera lenta que cruza todo el mapa: ${HABILIDADES.naturaXerxius.dano} de daño a cada enemigo que atraviesa y un escudo de ${HABILIDADES.naturaXerxius.escudo} a cada aliado.`,
                   n1: {}, n2: {} },
  // ---- Ann (Seba, 22-11; números (C) salvo los que fijó Seba)
  rafagaAnn:     { nombre: 'Ráfaga de paraguas', glifo: 'rafagaAnn', cd: 5, cdFijo: true, dur: 1.2, punta: 44, largo: 126, ancho: 40,   // Seba (23-11 r8): el daño se calcula desde la punta del paraguas (44 delante de Ann) hasta el alcance, no desde Ann
                     // Seba (23-11 r5): +5% de rango (120 → 126), recto, sin abrir
                   cadIni: 4.4, cadFin: 14.3, golpe: 6.9, prisa: 0.33,   // Seba (23-11 r4): hacia donde apunta, en rango corto, daña en todo ese rango; +10% de estallidos (sube el total); estallidos con láseres; (C) largo 120, ancho 64, 6,9 por estallido
                     // Seba (23-11): el paraguas gira cada vez más rápido y suelta golpes simultáneos en un rango corto (cada vez más seguidos); recarga baja; +33% de velocidad; (C) 1,2 s, radio 62, de 4 a 13 golpes por segundo (~10), recarga 5; daño a ajustar
                   desc: (n) => `Tu paraguas gira durante ${fmtN(HABILIDADES.rafagaAnn.dur)} s y dispara estallidos cada vez más seguidos hacia donde apuntas (distancia ${DIST(HABILIDADES.rafagaAnn.largo)}): ${fmtN(HABILIDADES.rafagaAnn.golpe)} de daño por estallido a todo lo que esté en ese rango. Mientras gira, +${Math.round(HABILIDADES.rafagaAnn.prisa * 100)}% de velocidad, pero no puedes atacar ni usar otras habilidades.`,
                   n1: {}, n2: {} },
  paraguasAnn:   { nombre: 'Paraguas abierto', glifo: 'paraguasAnn', cd: 12, cdFijo: true, dur: 3, mango: 24, radio: 48, arco: 130, extra: 25, buff: 5, escudo: 75,   // Seba (23-11): escudo de 75 mientras dura; se pierde al terminar
                     // Seba (23-11): 10% más grande (44 → 48)
                     // Seba (22-11 r2): el paraguas sale desde Ann hacia adelante (con el largo del mango), 15% más grande; (C) mango 24, media cúpula 44 (antes 38)
                     // Seba: bloquea todo proyectil que no sea de ulti; 3 s, la sigue y gira hacia donde apuntas; al terminar el siguiente básico +25; (C) recarga 12, arco 130°
                   desc: (n) => `Abres el paraguas hacia donde apuntas por ${HABILIDADES.paraguasAnn.dur} s (gira contigo; mientras, no puedes atacar ni usar habilidades): bloquea los proyectiles enemigos que no sean de ultis y te da un escudo de ${HABILIDADES.paraguasAnn.escudo} mientras dura. Al cerrarlo, tu siguiente ataque básico (en ${HABILIDADES.paraguasAnn.buff} s) hace +${HABILIDADES.paraguasAnn.extra}.`,
                   n1: {}, n2: {} },
  tormentaAnn:   { nombre: 'Tormenta de seda', glifo: 'tormentaAnn', cd: 55, cdFijo: true, ulti: true, canal: 0.5, alcance: 420, vuelo: 1.2, gotaCada: 0.01, gotaRetraso: 0.3, estela: 0.6, sigue: 3, velFinal: 469,   // Seba (23-11 r4): la lluvia sigue 1,5 s más en cada tramo; disparo final 33% más grande y 33% más lento (700 → 469)
                     // Seba (23-11): vuelo 33% más lento (0,9 → 1,2), muchas más gotas que caen con retraso en la zona por donde pasó y siguen cayendo atrás; (C) retraso 0,3 s, estela 0,6 s
                   gotaRadio: 26, gotaDano: 4, lento: 0.02, lentoTope: 0.3, lentoDur: 2, area: 77, dano: 60, ancho: 35,   // Seba (23-11): lluvia +33% (58 → 77)
                     // Seba (22-11 r2): lluvia 25% más ancha (46 → 58) y muchas más gotas (cada 0,02 s); (C) 4 por gota mientras ajustamos el daño
                     // Seba: canaliza 0,5 s, salta bajo el paraguas con lluvia (daño mágico, lento 2% por gota hasta 30%), al aterrizar dispara de vuelta por el camino; (C) alcance 420, vuelo 0,9 s, 8 por gota, 60 el disparo final
                   desc: (n) => `Canalizas ${fmtN(HABILIDADES.tormentaAnn.canal)} s y saltas hasta un punto a distancia ${DIST(HABILIDADES.tormentaAnn.alcance)} bajo tu paraguas, con una lluvia debajo: ${HABILIDADES.tormentaAnn.gotaDano} de daño por gota y ${Math.round(HABILIDADES.tormentaAnn.lento * 100)}% más lento por gota (hasta ${Math.round(HABILIDADES.tormentaAnn.lentoTope * 100)}%). Al aterrizar disparas de vuelta por todo el camino del salto: ${HABILIDADES.tormentaAnn.dano} de daño.`,
                   n1: {}, n2: {} },
  // ---- Om (Seba 26-11; números (C) salvo los que fijó Seba)
  sacrificioOm:  { nombre: 'Sacrificio', glifo: 'sacrificioOm', cd: 0.3, cdFijo: true, pct: 0.15, cada: 1, radio: 176,   // Seba: se activa y desactiva, sin recarga; mientras está activo, cada 1 s Om pierde 15% de su vida actual y cada aliado cercano recibe esa cantidad como curación; (C) radio 220
                   desc: (n) => `Se activa y se desactiva, sin recarga. Mientras está activo, cada ${HABILIDADES.sacrificioOm.cada} s pierdes el ${Math.round(HABILIDADES.sacrificioOm.pct * 100)}% de tu vida actual y cada aliado cerca de ti (radio ${HABILIDADES.sacrificioOm.radio}) se cura esa misma cantidad.`,
                   n1: {}, n2: {} },
  totemOm:       { nombre: 'Tótem de fuego', glifo: 'totemOm', cd: 14, cdFijo: true, dur: 7, alcance: 144, cada: 0.4, giro: 1.28, dano: 14, vel: 363,   // Seba (26-11 r4): dura 1 s más (6 → 7), bolas llegan 5% más lejos (240 → 252), radio del Sacrificio −20% (220 → 176). Seba (26-11 r3): alcance −20% (180 → 144), bolas 10% más rápidas (330 → 363), 25% más bolas (cada 0,5 → 0,4 s)
                   alcanceFuego: 252, radioFuego: 8,   // Seba (26-11 tarde): tótem 40% más grande, fuego 40% más grande (radio 6 → 8), gira 20% más lento (1,6 → 1,28)
                     // Seba: tótem chato con caras de dragón o león que gira y dispara bolas de fuego en 4 direcciones desde sus caras; (C) 6 s, cada 0,5 s, 14 de daño, alcance 240
                   desc: (n) => `Plantas un tótem de piedra con 4 caras de dragón que gira por ${HABILIDADES.totemOm.dur} s. Cada ${fmtN(HABILIDADES.totemOm.cada)} s escupe una bola de fuego por cada cara (${HABILIDADES.totemOm.dano} de daño cada una); como gira, salen en distintas direcciones.`,
                   n1: {}, n2: {} },
  murallaOm:     { nombre: 'Muralla del templo', glifo: 'murallaOm', cd: 55, cdFijo: true, ulti: true, largo: 325, ancho: 132, inicio: 30, espera: 1.5, dur: 4, disparos: 12, cadaMin: 0.1, cadaMax: 0.35, dano: 40, vel: 342, fisuraVel: 600, aturde: 1.5, radioFuego: 10,   // Seba (26-11 r3): bolas 10% más lentas (380 → 342). Seba (26-11 tarde): 25% más largo (260 → 325), 20% más ancho (110 → 132), bolas en diferido (C: cada 0,1-0,35 s al azar), 40 c/u, fuego 40% más grande; la fisura aturde 1,5 s al que alcanza; (C) avanza a 600 por s
                     // Seba: martillazo al piso, fractura (como la de Aldor); a los 1,5 s se levantan 2 muros a los lados y uno al fondo (U); del muro del fondo salen 12 disparos de fuego en posiciones al azar; (C) largo 260, ancho 110, muros 4 s, 25 por disparo
                   desc: (n) => `Golpeas el piso con el martillo y abres una fisura de tierra hacia adelante que aturde ${fmtN(HABILIDADES.murallaOm.aturde)} s a los enemigos que alcanza. A los ${fmtN(HABILIDADES.murallaOm.espera)} s se levantan murallas a ambos lados y al fondo, formando un pasillo cerrado por ${HABILIDADES.murallaOm.dur} s. Desde la muralla del fondo salen ${HABILIDADES.murallaOm.disparos} bolas de fuego por el pasillo, desde lugares al azar (${HABILIDADES.murallaOm.dano} de daño cada una).`,
                   n1: {}, n2: {} },
  // ---- Juice (Seba 29-11; números (C) salvo los que fijó Seba)
  nubeJuice:    { nombre: 'Nube tóxica', glifo: 'nubeJuice', cd: 12, cdFijo: true, dur: 5.5, dps: 17,   /* Seba (01-12): la nube del ulti debe hacer al menos 90 a un héroe en 5,5 s sin pasiva → 17 por s (C) = 93,5; sube también la hab 1 */ r0: 55, crece: 5, pasos: 11, cada: 0.5, lento: 0.10, vel: 0.15,   /* Seba (29-11 r3): Juice va 15% más rápido con la nube */   // Seba: nube verde que siempre lo acompaña, 5,5 s, 15 de daño por s, crece (menos que la de Smok), lento 10%; no oculta ni silencia; (C) radio 55 → 110, recarga 12
                  desc: (n) => `Te rodea una nube de gas verde ${HABILIDADES.nubeJuice.dur} s que te sigue y crece: ${HABILIDADES.nubeJuice.dps} de daño por segundo y ${Math.round(HABILIDADES.nubeJuice.lento * 100)}% de lentitud a los enemigos dentro.` },
  frascosJuice: { nombre: 'Frascos de veneno', glifo: 'frascosJuice', cd: 10, cdFijo: true, alcance: 330, vuelo: 0.7, radio: 72,   /* Seba (01-12): pozos 10% más grandes (65 → 72) */ dur: 4, dps: 20, lento: 0.10,   /* Seba (29-11 r3): pozo más grande (radio 50 → 65) */   // Seba: lanza frascos en parábola a donde están los héroes enemigos (pueden fallar); pozo con daño por segundo y 10% de lentitud que se acumula; (C) alcance 330, vuela 0,7 s, pozo 4 s, radio 50, 20 por s, recarga 10
                  desc: (n) => `Lanza un frasco en parábola a cada héroe enemigo a ${HABILIDADES.frascosJuice.alcance} o menos (cae donde estaba: puede fallar). Deja un pozo ${HABILIDADES.frascosJuice.dur} s: ${HABILIDADES.frascosJuice.dps} de daño por segundo y ${Math.round(HABILIDADES.frascosJuice.lento * 100)}% de lentitud (los pozos se suman).` },
  dardoJuice:   { nombre: 'Dardo de contagio', glifo: 'dardoJuice', cd: 50, cdFijo: true, ulti: true, alcance: 500, vel: 552, radio: 10,   /* Seba (29-11 r3): dardo 15% más lento (650 → 552) */ dur: 5.5, contagio: 160, espera: 1,   /* Seba (29-11 r5): sin daño propio; al alcanzado le sale la nube de la hab 1 (15/s, crece, lento 10%) mientras dure el veneno; (C) 5,5 s como la nube */   // Seba: dardo que ignora invocaciones; envenena 25 por s 5 s; los aliados de ese héroe a 160 o menos por más de 1 s también se envenenan; quien muere envenenado deja un pozo; (C) alcance 500, recarga 50
                  desc: (n) => `Lanza un dardo que atraviesa invocaciones. Al héroe alcanzado le sale tu Nube tóxica y lo sigue ${HABILIDADES.dardoJuice.dur} s (${HABILIDADES.nubeJuice.dps} de daño por s a él y a sus aliados dentro). Sus aliados que pasen más de ${HABILIDADES.dardoJuice.espera} s a ${HABILIDADES.dardoJuice.contagio} o menos de un envenenado también se contagian. Quien muera envenenado deja un pozo de veneno.` },
  // ---- Zeek (Seba 01-12; números (C) salvo los que fijó Seba)
  rodadaZeek:   { nombre: 'Rodada de fuego', glifo: 'rodadaZeek', cd: 9, cdFijo: true, dist: 190, vel: 532, dano: 50, empuje: 120, retro: 26, aturde: 0.25, radioAturde: 55, estela: 1.0,   /* Seba r2: 5% más lento (560 → 532); al terminar, mini aturdimiento de 0,25 s a él y a los enemigos (C radio 55); más fuego y estela */   // Seba: se enrolla en fuego y rueda una distancia media; al terminar «choca», retrocede un poco y queda detenido un momento; si choca con un enemigo se corta: empujón y 50 de daño; (C) distancia 190, recarga 9, detenido 0,6 s
                  desc: (n) => `Te enrollas en fuego y ruedas ${HABILIDADES.rodadaZeek.dist} hacia donde apuntas. Si chocas con un enemigo, se corta: ${HABILIDADES.rodadaZeek.dano} de daño y lo empujas. Si no, al final chocas como contra una pared y retrocedes un poco. Al terminar, tú y los enemigos cerca quedan aturdidos ${fmtN(HABILIDADES.rodadaZeek.aturde)} s.` },
  columnasZeek: { nombre: 'Columnas de fuego', glifo: 'columnasZeek', cd: 8, cdFijo: true, alcance: 250, columnas: 3, radio: 37, dano: 45, aviso: 0.375, entre: 0.25, separa: 76, quema: 3, dps: 20,   /* Seba r2: 10% más anchas (34 → 37), 25% más lentas (aviso 0,375 y 0,25 entre columnas), 10% más juntas (85 → 76: a 45, 121 y 197); el fuego queda 3 s y quema a quien lo toque (C 20 por s) */   // Seba: 3 columnas de fuego en una dirección, una frente a Zeek y las siguientes más lejos; rango medio; (C) a 45, 130 y 215, radio 34, 45 de daño cada una, aviso 0,3 s, 0,2 s entre columnas, recarga 8
                  desc: (n) => `Levantas ${HABILIDADES.columnasZeek.columnas} columnas de fuego en línea hacia donde apuntas: la primera frente a ti y las siguientes más lejos, una tras otra. Cada una hace ${HABILIDADES.columnasZeek.dano} de daño y el fuego queda ${HABILIDADES.columnasZeek.quema} s quemando (${HABILIDADES.columnasZeek.dps} por s) a quien lo toque.` },
  alientoZeek:  { nombre: 'Aliento de dragón', glifo: 'alientoZeek', cd: 50, cdFijo: true, ulti: true, dur: 4, cada: 0.1, dano: 5, alcance: 260, ancho0: 22, ancho1: 96, giro: 1.34, quema: 2, quemaDps: 10, quemaEspera: 0.5,   /* Seba (01-12): quemadura de 2 s, 10 por s, 1 vez por enemigo por ulti; se adquiere al recibir daño del ulti y empieza a dañar 0,5 s después */   /* Seba r2: dura 1 s más (3 → 4) y gira 33% más lento (2,0 → 1,34); daño parejo en todo el chorro */   // Seba: 3 s respirando fuego sin moverse (se engorda), girando con el joystick como el rayo de Argus; empieza con un ancho y termina más ancho; daño por el tiempo dentro; (C) 50 por s, alcance 260, ancho 22 → 96, recarga 50
                  desc: (n) => `Te inflas y respiras fuego ${HABILIDADES.alientoZeek.dur} s sin moverte; giras el chorro con el joystick. El fuego se ensancha hacia la punta y hace ${HABILIDADES.alientoZeek.dano * 10} de daño por segundo a todos los enemigos dentro, igual cerca que en la punta. Al primer contacto quedan quemados: tras ${fmtN(HABILIDADES.alientoZeek.quemaEspera)} s reciben ${HABILIDADES.alientoZeek.quemaDps} por s durante ${HABILIDADES.alientoZeek.quema} s (una vez por ulti). Un aturdimiento o un silencio lo cortan.` },
  // ---- Nymora (Seba 01-12; números (C) salvo los que fijó Seba)
  truequeNymora: { nombre: 'Trueque del bosque', glifo: 'truequeNymora', cd: 10, cdFijo: true, alcance: 400, vel: 520, radio: 10, confunde: 2,   // Seba: proyectil místico; Nymora cambia de lugar con el primer héroe alcanzado (aliado o enemigo); si es enemigo, queda confundido 2 s; (C) alcance 400, recarga 10, sin daño
                  desc: (n) => `Lanzas un hechizo del bosque. Cambias de lugar con el primer héroe que alcanza, aliado o enemigo. Si es un enemigo, queda confundido ${fmtN(HABILIDADES.truequeNymora.confunde)} s.` },
  unionNymora:   { nombre: 'Unión de savia', glifo: 'unionNymora', cd: 14, cdFijo: true, busca: 193, dur: 3,   /* Seba r5: alcance −45% (350 → 193) */ radio: 90, dps: 20, hps: 20, confunde: 1.5, radioMitad: 0.5,   /* Seba r3: el héroe unido recibe el efecto completo; los demás en el radio, la mitad */   // Seba: se une (invulnerable) al héroe más cercano, aliado o enemigo; 20 de daño por s a enemigos y 20 de curación por s a aliados alrededor durante 3 s; al terminar, si se unió a un enemigo, confunde a los héroes enemigos; (C) busca a 350, radio 90, confusión 1,5 s, recarga 14
                  desc: (n) => `Te unes al héroe más cercano (aliado o enemigo) durante ${HABILIDADES.unionNymora.dur} s: no te pueden dañar. Ese héroe recibe ${HABILIDADES.unionNymora.dps} de daño por s si es enemigo o ${HABILIDADES.unionNymora.hps} de curación por s si es aliado; a su alrededor, los demás enemigos y aliados reciben la mitad. Si te uniste a un enemigo, al terminar los héroes enemigos cerca quedan confundidos ${fmtN(HABILIDADES.unionNymora.confunde)} s.` },
  muroNymora:    { nombre: 'Muro de los antiguos', glifo: 'muroNymora', cd: 45, cdFijo: true, ulti: true, dist: 100, largo: 220, dur: 8.5,   /* Seba r5: +1 s (7,5 → 8,5) */   /* Seba r3: +2,5 s (5 → 7,5) */   // Seba: muro de energía impenetrable para todos; frena incluso los proyectiles de ultis; (C) a 100 de Nymora, largo 220, dura 5 s, recarga 45
                  desc: (n) => `Levantas un muro de energía de ${HABILIDADES.muroNymora.dur} s frente a ti. Nadie lo cruza, ni aliados ni enemigos, y frena todos los proyectiles, incluso los de ultis.` },
  // ---- Miller (Seba 02-12; números (C) salvo los que fijó Seba)
  rodadaMiller:  { nombre: 'Rodada del sheriff', glifo: 'rodadaMiller', cd: 8, cdFijo: true, dist: 130, vel: 384, vel2: 0.10, dur2: 2, tiros: 3, alcanceExtra: 0.10,   /* Seba r6: a los 3 héroes más cercanos en cualquier dirección, con 10% más de alcance que el básico (330 → 363) */   /* Seba r2: rueda 20% más lento (480 → 384); dispara AL RODAR, a hasta 3 héroes enemigos hacia donde rueda ((C) cono de 120°), como básicos de verdad (las invocaciones los frenan) */   // Seba: rueda por el suelo hacia una dirección y acierta un básico a todos los enemigos a tiro; al terminar +10% de velocidad 2 s; (C) distancia 130, recarga 8
                  desc: (n) => `Ruedas por el suelo y, mientras ruedas, disparas un ataque básico a hasta ${HABILIDADES.rodadaMiller.tiros} héroes enemigos cerca, en cualquier dirección, con un poco más de alcance que tu básico. Al terminar vas ${Math.round(HABILIDADES.rodadaMiller.vel2 * 100)}% más rápido ${fmtN(HABILIDADES.rodadaMiller.dur2)} s.` },
  granadaMiller: { nombre: 'Granada de humo', glifo: 'granadaMiller', cd: 11, cdFijo: true, alcance: 200, vuelo: 0.45, mecha: 0.5, radio: 75, confunde: 1.5, aturde: 1, marca: 4, extra: 0.25,   // Seba: granada a corto alcance que explota tras 0,5 s; a cada enemigo lo confunde 1,5 s o lo aturde 1 s (al azar); recibe +25% de daño de básicos 4 s; (C) alcance 200, radio 75, recarga 11
                  desc: (n) => `Lanzas una granada que explota ${fmtN(HABILIDADES.granadaMiller.mecha)} s después de caer. Cada enemigo queda confundido ${fmtN(HABILIDADES.granadaMiller.confunde)} s o aturdido ${fmtN(HABILIDADES.granadaMiller.aturde)} s (al azar) y recibe ${Math.round(HABILIDADES.granadaMiller.extra * 100)}% más daño de ataques básicos durante ${HABILIDADES.granadaMiller.marca} s.` },
  disparosMiller: { nombre: 'Juicio del sheriff', glifo: 'disparosMiller', cd: 50, cdFijo: true, ulti: true, alcance: 360, cono: 1.26, giro: 2.0,   /* Seba r5: cono 10% más angosto (80° → 72°), mismo largo */ lento: 0.6,   /* Seba r3: apuntado más lento — gira a 2 rad/s (C; antes seguía al joystick al instante) */   /* Seba r2: cono 20% menos ancho (100° → 80°), en dirección fija; los disparos se apuntan dentro del cono */ disparos: 3, entre: 0.45, dano: 90, pct: 0.10, max: 6,   // Seba: quieto; en un cono amplio al frente lentea 60% a los enemigos; apunta con el joystick y dispara 3 veces con el botón (90 + 10% de la vida actual a héroes), con pausa entre disparos; termina al tercero; (C) alcance 360, cono 100°, 0,45 s entre disparos, máximo 6 s
                  desc: (n) => `Te plantas mirando hacia una dirección: los enemigos en un cono frente a ti van ${Math.round(HABILIDADES.disparosMiller.lento * 100)}% más lentos. Dentro de ese cono apuntas con el joystick y disparas ${HABILIDADES.disparosMiller.disparos} veces con el botón de la ulti: cada tiro hace ${HABILIDADES.disparosMiller.dano} de daño más ${Math.round(HABILIDADES.disparosMiller.pct * 100)}% de la vida actual del héroe alcanzado.` },
  // ---- Ton (Seba 02-12; números (C) salvo los que fijó Seba)
  tragoTon:      { nombre: 'Trago largo', glifo: 'tragoTon', cd: 12, cdFijo: true, cura: 50, vel: 0.25, dur: 3, bebe: 0.25, espera: 2.5,   /* Seba r4: bebe 0,25 s antes de que empiece el efecto */ radio: 95, aturde: 2, corte: 0.25,   /* Seba r2: 1 s más antes del aturdimiento (1,5 → 2,5); se puede adelantar volviendo a apretar, pero sus efectos quedan al 25% */   // Seba: bebe: recupera 50, +25% de velocidad pero queda confundido; luego, en un radio, aturde 2 s a los enemigos; (C) confundido y espera 1,5 s, velocidad 3 s, radio 95, recarga 12
                  desc: (n) => `Bebes de tu botella: recuperas ${HABILIDADES.tragoTon.cura} de vida y vas ${Math.round(HABILIDADES.tragoTon.vel * 100)}% más rápido, pero quedas confundido ${fmtN(HABILIDADES.tragoTon.espera)} s. Después sueltas un eructo que aturde ${HABILIDADES.tragoTon.aturde} s a los enemigos cerca. Si vuelves a apretar, eructas antes, pero aturde solo un ${Math.round(HABILIDADES.tragoTon.corte * 100)}%.` },
  barrilTon:     { nombre: 'Barril rodante', glifo: 'barrilTon', cd: 10, cdFijo: true, alcance: 288, vel: 225, radio: 70, dano: 50,   /* Seba r2: alcance −10% (320 → 288), 25% más lento (300 → 225); si choca con un enemigo revienta */ confunde: 2, lento: 0.33, lentoDur: 2, estela: 3, estelaRadio: 22, mitad: 0.5, cada: 0.5,   // Seba: barril que deja vino en su camino y explota al final (50, confunde y lentea 33% 2 s); la estela hace la mitad, cada 0,5 s; (C) alcance 320, radio 70, estela 3 s, recarga 10
                  desc: (n) => `Haces rodar un barril que deja vino por el camino y revienta al chocar con un enemigo o al final: ${HABILIDADES.barrilTon.dano} de daño y los enemigos quedan confundidos y ${Math.round(HABILIDADES.barrilTon.lento * 100)}% más lentos ${HABILIDADES.barrilTon.confunde} s. Pisar el vino hace la mitad.` },
  botellasTon:   { nombre: 'Ronda de la casa', glifo: 'botellasTon', cd: 55, cdFijo: true, ulti: true, canal: 2, tandas: [0.5, 1.5], busca: 450, vuelo: 1.2,   /* Seba r2: botellas 33% más lentas (0,8 → 1,2 s de vuelo), 1 s entre tandas */ sigue: 61.6, esperaPoza: 0.5,   /* Seba (05-12): sigue 20% peor (77 → 61,6); la poza de la ulti empieza a pegar 0,5 s después del golpe */ radioImpacto: 40, dano: 75, cura: 75, confunde: 2, poza: 4.5, radioPoza: 40, mitad: 0.5, cada: 0.5,   // Seba: canaliza 2 s; en 2 tandas lanza botellas a aliados y enemigos (siguen un poco al héroe); 75 de daño (confunde 2 s) o 75 de curación; la poza dura 4,5 s y hace la mitad cada 0,5 s; (C) radio 450, vuelo 0,8 s, sigue a 90 por s, radio 40
                  desc: (n) => `Durante ${HABILIDADES.botellasTon.canal} s lanzas botellas mientras caminas, en dos tandas, a cada héroe cerca: ${HABILIDADES.botellasTon.dano} de daño y confusión ${HABILIDADES.botellasTon.confunde} s a los enemigos, ${HABILIDADES.botellasTon.cura} de curación a los aliados. Dejan una poza de vino ${fmtN(HABILIDADES.botellasTon.poza)} s que hace la mitad al pisarla.` },
  // ---- Hamsa (Seba 05-12; números (C) salvo los que fijó Seba)
  orbeHamsa:     { nombre: 'Orbe errante', glifo: 'orbeHamsa', cd: 9, cdFijo: true, alcance: 336, vel: 336,   /* Seba (05-12): 5% más lento (408 → 387,6); después: dura 1 s exacto (alcance 336 a 336 por segundo) */ radio: 20, dano: 60,   /* Seba r2: 25% más grande (16 → 20), 15% más lento (480 → 408), 5% más alcance (320 → 336) */   // Seba: orbe que atraviesa (60 a cada enemigo) y desaparece; volver a apretar teletransporta a donde está el orbe (solo mientras vuela); (C) alcance 320, velocidad 480, recarga 9
                  desc: (n) => `Lanzas un orbe que atraviesa a los enemigos: ${HABILIDADES.orbeHamsa.dano} de daño a cada uno. Mientras vuela, vuelve a apretar para aparecer donde está.` },
  rayoHamsa:     { nombre: 'Rayo del horizonte', glifo: 'rayoHamsa', cd: 11, cdFijo: true, vel: 750, ancho: 30,   /* Seba r2: 25% más lento (1000 → 750) */ dano: 40, extra: 10, prisa: 0.05, prisaDur: 1,   // Seba: proyectil que cruza todo el mapa; 40 y +10 por cada enemigo (héroe o invocación) que ya alcanzó; +5% de velocidad 1 s por enemigo; (C) recarga 11, ancho 30
                  desc: (n) => `Disparas un rayo que cruza todo el mapa. Hace ${HABILIDADES.rayoHamsa.dano} de daño al primero que alcanza y ${HABILIDADES.rayoHamsa.extra} más a cada siguiente. Por cada enemigo alcanzado ganas ${Math.round(HABILIDADES.rayoHamsa.prisa * 100)}% de velocidad durante ${HABILIDADES.rayoHamsa.prisaDur} s.` },
  impulsoHamsa:  { nombre: 'Viento de aventura', glifo: 'impulsoHamsa', cd: 50, cdFijo: true, ulti: true, dur: 4, cdMax: 0.3, vel: 0.33,   /* Seba (06-12): recargas 0,5 → 0,3 s */   // Seba: 4 s con recargas de 0,5 s en sus habilidades y +33% de velocidad; (C) recarga 50
                  desc: (n) => `Durante ${HABILIDADES.impulsoHamsa.dur} s tus habilidades se recargan en ${fmtN(HABILIDADES.impulsoHamsa.cdMax)} s y vas ${Math.round(HABILIDADES.impulsoHamsa.vel * 100)}% más rápido.` },
  // ---- Reuk (Seba 04-12; números (C) salvo los que fijó Seba)
  avanceReuk:    { nombre: 'Avance de acero', glifo: 'avanceReuk', cd: 9, cdFijo: true, golpes: 3, cada: 0.35, largo: 165, rango: 85, arco: 150, dano: 35,   /* Seba r2: 1.º giro (alrededor), 2.º corte horizontal al frente, 3.º corte vertical (en línea); se traslada 5% más lento y 10% más lejos (150 → 165) */ vulnera: 0.05, vulneraDur: 3,   // Seba: avanza hacia una dirección dando 3 golpes sin poder controlarlo; 35 cada uno; el 3.º deja vulnerables (+5% de daño solo de Reuk, 3 s); (C) 0,3 s por golpe, recorre 150, alcance 85 en arco de 150°, recarga 9
                  desc: (n) => `Avanzas hacia donde apuntas (no puedes desviarte): giras con la espada, cortas de lado y bajas un corte vertical; ${HABILIDADES.avanceReuk.dano} de daño cada uno. El último deja vulnerables a los que alcanza: reciben ${Math.round(HABILIDADES.avanceReuk.vulnera * 100)}% más de tu daño durante ${HABILIDADES.avanceReuk.vulneraDur} s.` },
  parryReuk:     { nombre: 'Desvío', glifo: 'parryReuk', cd: 9, cdFijo: true, largo: 90, dashT: 0.165, ventana: 0.5, lento: 0.2, lentoDur: 2, reduce: 2,   /* Seba r2: 10% más lento; bloquea también proyectiles de habilidades; el primer bloqueo termina el efecto y baja 2 s la recarga */   // Seba: dash corto con parry; bloquea básicos (cuerpo a cuerpo y a distancia); si bloquea, recupera 1 carga y su siguiente básico ralentiza 20% 2 s; (C) 90 de dash, ventana 0,5 s, recarga 9
                  desc: (n) => `Das un paso rápido con la espada en guardia: durante ${HABILIDADES.parryReuk.ventana} s bloqueas el primer ataque básico o proyectil que te llegue. Si bloqueas, la recarga baja ${HABILIDADES.parryReuk.reduce} s, recuperas 1 carga y tu siguiente básico ralentiza ${Math.round(HABILIDADES.parryReuk.lento * 100)}% durante ${HABILIDADES.parryReuk.lentoDur} s.` },
  sentenciaReuk: { nombre: 'Sentencia', glifo: 'sentenciaReuk', cd: 12, cdFijo: true, radio: 104.5, expande: 1.5, dur: 3, lento: 0.2, dps: 10, silencio: 1.5,   // Seba (05-12) r2: como la Maldición de Karilthal: se abre en 1,5 s (igual que Karilthal) y silencia solo al terminar de abrirse; radio 110 −5%; 10 de daño por segundo y 20% de lentitud adentro; (C) silencio 1,5 s, recarga 12
                  desc: (n) => `Un círculo te rodea ${HABILIDADES.sentenciaReuk.dur} s y se abre en ${fmtN(HABILIDADES.sentenciaReuk.expande)} s. Adentro: ${HABILIDADES.sentenciaReuk.dps} de daño por segundo y ${Math.round(HABILIDADES.sentenciaReuk.lento * 100)}% de lentitud. Al terminar de abrirse silencia ${fmtN(HABILIDADES.sentenciaReuk.silencio)} s a quien esté dentro.` },
  corteReuk:     { nombre: 'Juicio errante', glifo: 'corteReuk', cd: 55, cdFijo: true, ulti: true, canal: 0.45, largo: 230, ancho: 34, scope: 25, dano: 80, extra: 15, ventana: 1.5, salto: 0.4, cae: 0.15,   /* Seba r5: tras acertar se queda quieto con un cono de 25° para apuntar (como Miller); el 3.º apunta igual, arriba en el aire; (C) 1,5 s por cono, si no aprieta sale solo */ ondaLargo: 320,   /* Seba r2: en el 3.º está muy alto (nada lo alcanza) y cae 0,15 s después de soltar la onda */ ondaAncho: 84, ondaVel: 576,   /* Seba r4: onda 50% más grande (56 → 84) y 10% más lenta (640 → 576) */   // Seba: 3 cortes que cruzan (como Azka) con animación pesada (media vuelta); el 2.º solo si el 1.º acierta (cámara lenta, hacia donde vino), el 3.º solo si el 2.º acierta (en el aire suelta una onda hacia donde vino); scope 25°; 80 / 95 / 110; (C) cargas 0,45 y 0,7 s, largo 230, 1,5 s para volver a apretar, onda de 320
                  desc: (n) => `Te das media vuelta y cruzas de un corte: ${HABILIDADES.corteReuk.dano} de daño. Si alcanzas a alguien, te quedas quieto apuntando en un cono hacia donde viniste; vuelve a apretar y cruzas de vuelta: ${HABILIDADES.corteReuk.dano + HABILIDADES.corteReuk.extra} de daño. Si vuelves a alcanzar, saltas y desde el aire lanzas en el mismo tipo de cono una onda de energía: ${HABILIDADES.corteReuk.dano + 2 * HABILIDADES.corteReuk.extra} de daño. Los cortes de vuelta solo pueden desviarse ${HABILIDADES.corteReuk.scope}°.` },
  // ---- Ikik (Seba 03-12; números (C) salvo los que fijó Seba)
  martilloIkik:  { nombre: 'Martillazo real', glifo: 'martilloIkik', cd: 8, cdFijo: true, canal: 0.19, cae: 0.23, largo: 230,   /* Seba (03-12): 15% más rápido (alza 0,22 → 0,19; el bastón baja 0,23 s y el daño cae al tocar el piso) y 15% más largo (200 → 230) */   /* Seba r4: 10% más rápida (alza 0,24 → 0,22) */   /* Seba r2: largo +33% (150 → 200) y el golpe 20% más lento (alza 0,2 → 0,24); lo frena y lo gira */ ancho: 34, dano: 50, extra: 25, aturde: 1,   // Seba: bastonazo de arriba abajo que estira su rango, 50; con 3 marcas +25 y aturde 1 s (y las marcas se gastan); (C) alza 0,2 s, largo 150, ancho 34, recarga 8
                  desc: (n) => `Alzas el bastón y lo dejas caer en línea: ${HABILIDADES.martilloIkik.dano} de daño. A quien tenga 3 marcas le haces ${HABILIDADES.martilloIkik.extra} más, lo aturdes ${HABILIDADES.martilloIkik.aturde} s y gastas sus marcas.` },
  tunelIkik:     { nombre: 'Madriguera', glifo: 'tunelIkik', cd: 10, cdFijo: true, escarba: 0.25, alcance: 270, dur: 2.5,   /* Seba (03-12): alcance −10% (300 → 270), sin velocidad extra, siempre avanza y pasa bajo los muros (no el de Nymora ni la arena de Kazaro) */   /* Seba r4: 0,25 s escarbando antes de meterse (un aturdido lo corta) */ vel: 0, ratas: 3, viveRata: 6,   // Seba r2: escarba un túnel (como el hundido de Smok) dejando un camino de tierra levantada; sale al llegar al alcance o al volver a apretar; donde entró salen 3 ratas como las de la pasiva (no cuentan para volver); (C) alcance 300, máx. 2,5 s, +15% de velocidad, ratas 6 s, recarga 10 al salir
                  desc: (n) => `Escarbas un túnel: bajo tierra nadie te alcanza, avanzas sin parar hacia donde te dirijas y pasas bajo los muros (no el de Nymora ni la arena de Kazaro). Sales al recorrer ${DIST(HABILIDADES.tunelIkik.alcance)} distancia, a los ${fmtN(HABILIDADES.tunelIkik.dur)} s o al volver a apretar. Donde entraste salen ${HABILIDADES.tunelIkik.ratas} ratas que muerden durante ${HABILIDADES.tunelIkik.viveRata} s.` },
  marcasIkik:    { nombre: 'Marca del rey', glifo: 'marcasIkik', cd: 0, cdFijo: true,   /* Seba r2: ahora es parte de la pasiva Mil ratas (estos números se usan desde ahí) */ max: 3, dano: 2,   /* Seba r5: +3 → +2 por marca */ lento: 0.04, cura: 20, dur: 5,   // Seba: pasiva en el botón 2: cada básico deja 1 marca (máx. 3); +3 de daño por marca y 4% de lento por marca; con 3, cada golpe le cura 20; (C) las marcas duran 5 s
                  desc: (n) => `Pasiva. Cada ataque básico deja una marca (máx. ${HABILIDADES.marcasIkik.max}, duran ${HABILIDADES.marcasIkik.dur} s). Por marca: +${HABILIDADES.marcasIkik.dano} de tu daño contra él y ${Math.round(HABILIDADES.marcasIkik.lento * 100)}% más lento. Si ya tiene 3, cada golpe tuyo te cura ${HABILIDADES.marcasIkik.cura}.` },
  saltoIkik:     { nombre: 'Cetro saltarín', glifo: 'saltoIkik', cd: 50, cdFijo: true, ulti: true, saltos: 3, salto: 0.45, largo: 110, radio: 80, dano: 65, aturde: 1, espera: 2,   /* Seba r3: el 1.º salto sale al castear; los otros hay que volver a apretar la ulti y se apuntan con el joystick; (C) 2 s para cada uno, montado y quieto */   // Seba: monta el bastón y salta 3 veces hacia donde apuntas; cada caída 65 en radio; la 3.ª aturde 1 s; inmune al control; (C) 0,45 s por salto, 110 de largo, radio 80, recarga 50
                  desc: (n) => `Montas tu bastón y saltas hacia donde apuntas. Vuelve a apretar para el 2.º y el 3.º salto (tienes ${HABILIDADES.saltoIkik.espera} s para cada uno). Cada caída hace ${HABILIDADES.saltoIkik.dano} de daño alrededor; la última aturde ${HABILIDADES.saltoIkik.aturde} s. No te afecta el control mientras saltas.` },
  // ---- Arkion (Seba 03-12; números (C) salvo los que fijó Seba)
  escudoArkion:  { nombre: 'Coraza del abismo', glifo: 'escudoArkion', cd: 13, cdFijo: true, canal: 0.25, escudo: 150, dur: 4, pesado: 2, lento: 0.2,   // Seba: 0,25 s y luego escudo de 150 (4 s o hasta romperse); 2 s sin básicos y 20% más lento; (C) recarga 12
                  desc: (n) => `Tras ${fmtN(HABILIDADES.escudoArkion.canal)} s te cubres con un escudo de ${HABILIDADES.escudoArkion.escudo} que dura ${HABILIDADES.escudoArkion.dur} s o hasta romperse. Durante ${HABILIDADES.escudoArkion.pesado} s no puedes atacar y vas ${Math.round(HABILIDADES.escudoArkion.lento * 100)}% más lento.` },
  corrupcionArkion: { nombre: 'Tierra corrupta', glifo: 'corrupcionArkion', cd: 13, cdFijo: true, dur: 5, radio: 158,   // Seba r7: +10% (144 → 158)
                   dps: 20, dano: 5, vel: 0.05,   // Seba r3 (03-12): radio +60% (90 → 144) y +1 s (4 → 5). Seba: zona de fuego que lo acompaña 4 s; 20 por s a enemigos; +5 de daño básico y +5% de velocidad por héroe enemigo dentro; (C) radio 90, recarga 12
                  desc: (n) => `El piso arde a tu alrededor durante ${HABILIDADES.corrupcionArkion.dur} s: ${HABILIDADES.corrupcionArkion.dps} de daño por segundo a los enemigos dentro. Por cada héroe enemigo dentro, tus básicos hacen +${HABILIDADES.corrupcionArkion.dano} y vas ${Math.round(HABILIDADES.corrupcionArkion.vel * 100)}% más rápido.` },
  ondaArkion:    { nombre: 'Llamado del tirano', glifo: 'ondaArkion', cd: 56, cdFijo: true, ulti: true, canal: 0.4, radio: 230, provoca: 6, viaje: 0.875, velProvocado: 0.25,   // Seba r7: los provocados van 25% más rápido hacia Arkion
                   reduce: 0.6,   // Seba r6 (03-12): provoca 5 → 6 s; la onda afecta al tocar (tarda 0,875 s en llegar al borde). Seba: onda; los enemigos alcanzados caminan hacia Arkion hasta cuerpo a cuerpo y le pegan con su básico a la fuerza 5 s; Arkion recibe 60% menos daño durante el casteo y el efecto, y su pasiva sube a 50%; (C) casteo 0,4 s, radio 230, recarga 55
                  desc: (n) => `Emanas una onda que se expande: los enemigos que toca quedan obligados ${HABILIDADES.ondaArkion.provoca} s a caminar hacia ti (25% más rápido) y pegarte con su básico. Mientras, recibes ${Math.round(HABILIDADES.ondaArkion.reduce * 100)}% menos daño y tu pasiva sube a 50%.` },
  // ---- Azka (Seba 28-11; números (C) salvo los que fijó Seba)
  iaiAzka:     { nombre: 'Iai', glifo: 'iaiAzka', cd: 8, cdFijo: true, canal: 0.45, largo: 220, ancho: 27, dano: 50, ventana: 2,   // Seba: como el Sablazo de Takichi con 0,25 s menos de canal; 50; si pega a un héroe, se vuelve a usar al instante hacia el joystick (otros 50, mismo largo) durante 2 s; (C) recarga 8
                 desc: (n) => `Canalizas ${HABILIDADES.iaiAzka.canal} s y cruzas de un sablazo: ${HABILIDADES.iaiAzka.dano} de daño a todos los enemigos que atraviesas. Si alcanzas a un héroe, durante ${HABILIDADES.iaiAzka.ventana} s puedes volver a cortar al instante hacia donde apunte el joystick (otros ${HABILIDADES.iaiAzka.dano}).` },
  clonesAzka:  { nombre: 'Sombras de sakura', glifo: 'clonesAzka', cd: 14, cdFijo: true, cant: 2, vida: 5, basico: 0.5, dur: 6, vel: 130, sello: 2.5, radioSello: 72,   /* Seba (28-11 r3): sello +0,5 s y radio +20% */ danoSello: 5, cadaSello: 0.1,   // Seba: 2 copias que van solas a enemigos distintos (prefieren héroes), pegan 50% menos y tienen 5 de vida; destruidas dejan un sello samurái (5 cada 0,1 s y confunde) 2 s; (C) duran 6 s, radio del sello 60, recarga 14
                 desc: (n) => `Invocas ${HABILIDADES.clonesAzka.cant} copias (${HABILIDADES.clonesAzka.vida} de vida) que corren solas hacia enemigos distintos, prefiriendo héroes, y pegan con tu básico a la mitad. Si las destruyen, dejan un sello samurái ${HABILIDADES.clonesAzka.sello} s: ${HABILIDADES.clonesAzka.danoSello} de daño cada ${HABILIDADES.clonesAzka.cadaSello} s y confunde a los enemigos que lo pisan.` },
  petalosAzka: { nombre: 'Campo de pétalos', glifo: 'petalosAzka', cd: 50, cdFijo: true, ulti: true, radio: 264, cant: 20, dur: 6, dano: 60, toca: 16, vel: 0.1,   /* Seba (28-11): Azka va 10% más rápido dentro */   /* Seba (28-11 r3): radio +20% (220 → 264) y 25% más pétalos (16 → 20) */   // Seba: en un gran radio levanta pétalos al azar; el enemigo que pisa uno recibe un sablazo de una ilusión de Azka que solo aparece para el corte; (C) radio 220, 16 pétalos, 6 s, 60 de daño
                 desc: (n) => `Levantas ${HABILIDADES.petalosAzka.cant} pétalos al azar a tu alrededor (${HABILIDADES.petalosAzka.dur} s). El enemigo que pisa uno recibe un sablazo de una ilusión tuya que aparece solo para cortar: ${HABILIDADES.petalosAzka.dano} de daño.` },
  // ---- Pippin (Seba 27-11; números (C) salvo los que fijó Seba)
  bolsaPippin:  { nombre: 'Bolsa de monedas', glifo: 'bolsaPippin', cd: 7, cdFijo: true, cargas: 2, entre: 2, alcance: 300, radio: 55, vuelo: 0.6,   // Seba (27-11 r2): 1 carga con 2 bolsas y 2 s entre una y otra; viaja 33% más lento (0,45 → 0,6 s); (C) recarga 7 s desde la 1.ª bolsa
                  dano: 50, extra: 20, aturde: 1.25, marca: 6,   // Seba (27-11 r3): sobre un marcado 70 de daño y 1,25 s de aturdido (antes +10 y 1 s). Seba: 2 cargas (2,5 s cada una), en parábola, 50 y marca; si ya estaba marcado: +10, 1 s de aturdido y suelta 1 moneda; (C) alcance 300, radio 55, marca 6 s
                  desc: (n) => `Tienes 2 bolsas (la 2.ª, ${HABILIDADES.bolsaPippin.entre} s después de la 1.ª; recarga ${HABILIDADES.bolsaPippin.cd} s desde la 1.ª). Lanza una bolsa de monedas en parábola: ${HABILIDADES.bolsaPippin.dano} de daño en un área y marca a los enemigos. A los ya marcados les hace +${HABILIDADES.bolsaPippin.extra}, los aturde ${HABILIDADES.bolsaPippin.aturde} s y les saca 1 moneda.` },
  clonPippin:   { nombre: 'Doble de oro', glifo: 'clonPippin', cd: 12, cdFijo: true, espera: 0.25, invis: 1.5, vida: 50, dur: 5,   // Seba (27-11 r2): el clon dura como máximo 5 s
                  castigo: 50, aturde: 1,   // Seba: tras 0,25 s deja un clon y Pippin se vuelve invisible 1,5 s; el clon (50 de vida) se va volviendo de oro; quien lo destruya recibe 50 y 1 s de aturdido (dorado); (C) clon 4 s, recarga 12
                  desc: (n) => `Tras ${HABILIDADES.clonPippin.espera} s deja una copia suya y se vuelve invisible ${HABILIDADES.clonPippin.invis} s. La copia (${HABILIDADES.clonPippin.vida} de vida) se va volviendo de oro: quien la destruya recibe ${HABILIDADES.clonPippin.castigo} de daño y queda ${HABILIDADES.clonPippin.aturde} s convertido en oro.` },
  nuggetPippin: { nombre: 'Pepita de oro', glifo: 'nuggetPippin', cd: 50, cdFijo: true, ulti: true, canal: 0.75, alcance: 380, radio: 110, vuelo: 0.5, para: 1.5,   // Seba (27-11 r2): canaliza 0,25 s menos (1 → 0,75) y paraliza 0,5 s más (1 → 1,5)
                  dano: 20, porMoneda: 20,   // Seba: canaliza 1 s, lanza una pepita que paraliza 1 s a TODOS en el radio (incluido Pippin, aliados, invocaciones y torretas); al terminar, 20 + 20 por moneda a los enemigos; (C) alcance 380, radio 110, vuela 0,5 s
                  desc: (n) => `Canaliza ${HABILIDADES.nuggetPippin.canal} s y lanza una pepita de oro: todo lo que esté en el área (también tú, tus aliados, invocaciones y torretas) queda ${HABILIDADES.nuggetPippin.para} s convertido en oro. Al terminar, los enemigos reciben ${HABILIDADES.nuggetPippin.dano} + ${HABILIDADES.nuggetPippin.porMoneda} por cada moneda que tengas.` },
  // ---- Hazak (Seba 27-11; números (C) salvo los que fijó Seba)
  giroHazak:       { nombre: 'Torbellino de cimitarras', glifo: 'giroHazak', cd: 9, cdFijo: true, dur: 1, cada: 0.5, dano: 20, radio: 70, extiende: 0.5, maxExtra: 2,   // Seba: 1 s, 20 cada 0,5 s; cada golpe a un enemigo alarga 0,5 s (máx. +2 s); se mueve, sin básicos (Seba); (C) radio 70, recarga 9
                     desc: (n) => `Gira con sus cimitarras ${HABILIDADES.giroHazak.dur} s: ${HABILIDADES.giroHazak.dano} de daño cada ${HABILIDADES.giroHazak.cada} s a su alrededor. Cada golpe a un enemigo alarga el giro ${HABILIDADES.giroHazak.extiende} s (hasta +${HABILIDADES.giroHazak.maxExtra} s). Puede moverse, pero no atacar.` },
  furiaHazak:      { nombre: 'Sangre que no cae', glifo: 'furiaHazak', cd: 14, cdFijo: true, medidor: 300,   // Seba (27-11 r2): pide el doble de daño (150 → 300) y recarga 14 s
                     dur: 3, espera: 3, baja: 30,   // Seba: se llena con 150 de daño; 3 s sin bajar de 1 de vida; (C) si pasa 3 s sin dañar, baja 30 por s
                     desc: (n) => `Dañar enemigos llena la furia (${HABILIDADES.furiaHazak.medidor}). Llena, se activa: por ${HABILIDADES.furiaHazak.dur} s Hazak no puede bajar de 1 de vida. Si pasa ${HABILIDADES.furiaHazak.espera} s sin dañar, la furia baja.` },
  cimitarrasHazak: { nombre: 'Ruedas de sangre', glifo: 'cimitarrasHazak', cd: 45, cdFijo: true, ulti: true, alcance: 520, vel: 600, vuelta: 700, sep: 22, radio: 20, pasa: 45, dano: 90, ejecuta: 0.33, bajaCd: 3,   // Seba: lanza las 2 cimitarras en paralelo (como 2 ruedas), van y vuelven a Hazak; 90 c/u; ejecuta bajo 33%; cada ejecución −3 s y furia llena; (C) alcance 520, separadas 44, siguen 45 tras un héroe, 1 golpe por enemigo y cimitarra
                     desc: (n) => `Lanza sus dos cimitarras en paralelo: viajan hasta ${HABILIDADES.cimitarrasHazak.alcance} (o un poco más allá del primer héroe que tocan) y vuelven a Hazak. Cada una hace ${HABILIDADES.cimitarrasHazak.dano} y ejecuta a quien quede bajo el ${Math.round(HABILIDADES.cimitarrasHazak.ejecuta * 100)}% de vida. Cada ejecución baja ${HABILIDADES.cimitarrasHazak.bajaCd} s la recarga y llena la furia.` },
  // ---- Eliza (Seba 26-11; números (C) salvo los que fijó Seba)
  estrellasEliza: { nombre: 'Lluvia de estrellas', glifo: 'estrellasEliza', cd: 8, cdFijo: true, n: 3, dano: 40, extra: 10, alcance: 173, sep: 45, radio: 40, caida: 0.625, cada: 0.25,   // Seba (26-11): alcance −25% (230 → 173), 10% más juntas (50 → 45), caen 25% más lento (0,5 → 0,625 s y cada 0,2 → 0,25 s)
                     // Seba: 3 orbes caen del cielo en línea, 40 c/u y +10 por cada orbe adicional al mismo enemigo; en fila hacia donde apuntas; (C) cd 8, separación 50, radio 40, caen a los 0,5 s, cada 0,2 s
                   desc: (n) => `Haces caer ${HABILIDADES.estrellasEliza.n} orbes de energía del cielo, en fila hacia donde apuntas. Cada uno hace ${HABILIDADES.estrellasEliza.dano} de daño, y cada orbe más que golpea al mismo enemigo hace +${HABILIDADES.estrellasEliza.extra} (${HABILIDADES.estrellasEliza.dano}, ${HABILIDADES.estrellasEliza.dano + HABILIDADES.estrellasEliza.extra}, ${HABILIDADES.estrellasEliza.dano + 2 * HABILIDADES.estrellasEliza.extra}).`,
                   n1: {}, n2: {} },
  bumeranEliza:   { nombre: 'Bumerán estelar', glifo: 'bumeranEliza', cd: 14, cdFijo: true, vel: 468, radio: 22, crece: 0.6, danoIni: 25,   // Seba (26-11): crece a medida que viaja; (C) hasta +60% (radio 22 → 35) al cruzar el mapa
                     // Seba (26-11): 40% más grande (radio 16 → 22) y 10% más lento (520 → 468)
                   danoFin: 100, aturdeIni: 0.75, aturdeFin: 2.5, escala: 1040,   // Seba: cruza todo el mapa, aturde a todos los que alcanza; empieza en 0,75 s y 25, escala con el viaje hasta 2,5 s y 100 al cruzar el mapa; (C) cd 14, velocidad 520, escala en 1040 (el ancho de la arena)
                   desc: (n) => `Lanzas un bumerán de energía estelar que cruza todo el mapa y desaparece al salir. Crece mientras viaja. Aturde y daña a todos los enemigos que atraviesa: al salir, ${fmtN(HABILIDADES.bumeranEliza.aturdeIni)} s y ${HABILIDADES.bumeranEliza.danoIni}; cuanto más lejos llega, más fuerte, hasta ${fmtN(HABILIDADES.bumeranEliza.aturdeFin)} s y ${HABILIDADES.bumeranEliza.danoFin} al otro lado del mapa.`,
                   n1: {}, n2: {} },
  nocheEliza:     { nombre: 'Manto de la noche', glifo: 'nocheEliza', cd: 50, cdFijo: true, ulti: true, radio: 160, invis: 4, extra: 25, buffDur: 8,   // Seba: invisibilidad para Eliza y aliados cercanos; su siguiente ataque o habilidad hace +25; (C) radio 160, 4 s, el +25 dura hasta 8 s
                   desc: (n) => `Tú y los aliados a tu alrededor (radio ${HABILIDADES.nocheEliza.radio}) se vuelven invisibles por ${HABILIDADES.nocheEliza.invis} s. El siguiente ataque o habilidad de cada uno (lo que use primero) hace +${HABILIDADES.nocheEliza.extra} de daño. Atacar o usar una habilidad rompe la invisibilidad.`,
                   n1: {}, n2: {} },
  // ---- Argus (Seba 25-11; números (C) salvo los que fijó Seba)
  saltoArgus:    { nombre: 'Salto rúnico', glifo: 'saltoArgus', cd: 9, cdFijo: true, cargas: 2, max: 2, dist: 150, runas: 6, dano: 30, vel: 420, alcance: 160,   // Seba: blink corto-medio hacia donde se mueve (joystick de movimiento), 2 cargas; (26-11) menos runas y 30 c/u → 6 runas (C); (C) distancia 150, recarga 9 s al gastar la 2.ª, alcance de las runas 160
                   desc: (n) => `Desapareces y apareces a distancia ${DIST(HABILIDADES.saltoArgus.dist)} más adelante, hacia donde te mueves (atraviesa muros). Al aparecer sueltas ${HABILIDADES.saltoArgus.runas} runas en todas las direcciones: ${HABILIDADES.saltoArgus.dano} de daño cada una. ${HABILIDADES.saltoArgus.cargas} cargas; la recarga empieza al gastar la segunda.`,
                   n1: {}, n2: {} },
  rayoArgus:     { nombre: 'Rayo rúnico', glifo: 'rayoArgus', cd: 6, cdFijo: true, dur: 60, cada: 0.1, dano: 2, alcance: 400, giro: 2.025, manaSeg: 15 * 0.95, minimo: 10,   // Seba (26-11): gasta 5% menos (14,25 por s)
                     // Seba (26-11): alcance +33% (300 → 400) y se gira con el joystick de movimiento; giro 6 → 4 → 2,7 → 2,025 rad/s (Seba: más pesado; 26-11 tarde: −33% y luego −25%); al lanzarlo apunta al héroe enemigo más cercano
                     // Seba: quieto, 2 de daño cada 0,1 s, se sigue apuntando, se puede cancelar, stun o silencio lo cortan; (26-11) dura mientras tenga maná y lo gasta; (C) 15 de maná por s (barra llena ≈ 6,7 s), mínimo 10, recarga 6 s, alcance 300, se frena en el primer enemigo
                   desc: (n) => `Te quedas quieto y lanzas un rayo eléctrico que sale hacia el héroe enemigo más cercano y luego giras con el joystick de movimiento: ${HABILIDADES.rayoArgus.dano} de daño cada ${fmtN(HABILIDADES.rayoArgus.cada)} s al primer enemigo que toca. Gasta ${fmtN(HABILIDADES.rayoArgus.manaSeg)} de maná por segundo y dura mientras tengas maná (mínimo ${HABILIDADES.rayoArgus.minimo} para lanzarlo). Vuelve a apretar para cortarlo. Un aturdimiento o un silencio lo cortan.`,
                   n1: {}, n2: {} },
  bolaArgus:     { nombre: 'Bola rúnica', glifo: 'bolaArgus', cd: 1.5, cdFijo: true, ulti: true, sinCarga: true, mana: 150, porDist: 7 / 0.95 / 0.95, regen: 5,   // Seba (26-11): maná total 100 → 150 (recarga +5/s igual); bola y rayo gastan 5% menos; la bola, otro 5% menos (26-11 tarde)
                   minimo: 15, vel: 558, giro: 5.75, danoBase: 40, danoCada: 0.25, danoSuma: 10,   // Seba (26-11 tarde): 10% más lenta (620 → 558); el daño crece con el tiempo de vuelo: +10 cada 0,25 s, sobre 40 de base (C), sin tope
                   alcance: 700, bloqueo: 6,   // Seba (26-11): sale hacia el joystick, se dirige con él y se corta al volver a apretar; giro 9 → 6,75 → 5,75 rad/s (Seba: −25% y luego −15%, más pesado)
                     // Seba: barra de maná que se gasta con la distancia; viaja a un punto como bola: rápida, inmune a daño y control; daña cada vez que atraviesa a un enemigo; (26-11) daño que crece con la distancia recorrida; stun o silencio fuera de la bola: recarga y maná a 0; (C) barra 100 = 700 de distancia, +5 por s, 40 → 90 a los 400 recorridos, mínimo 15, velocidad 620, bloqueo 6 s
                   desc: (n) => `Gasta maná (barra de ${HABILIDADES.bolaArgus.mana}, se llena sola a +${HABILIDADES.bolaArgus.regen} por segundo cuando no la usas). Te conviertes en una bola de energía que sale hacia donde mueves el joystick y se dirige con él: muy rápida y sin recibir daño ni control. Vuelve a apretar para salir; si se acaba el maná, sales solo. Cada vez que atraviesas a un enemigo le haces daño: ${HABILIDADES.bolaArgus.danoBase} al salir y +${HABILIDADES.bolaArgus.danoSuma} por cada ${fmtN(HABILIDADES.bolaArgus.danoCada)} s que llevas volando. La barra llena alcanza para ${Math.round(HABILIDADES.bolaArgus.mana * HABILIDADES.bolaArgus.porDist)} de distancia. Si te aturden o silencian fuera de la bola, pierdes todo el maná y la ulti queda en recarga ${HABILIDADES.bolaArgus.bloqueo} s.`,
                   n1: {}, n2: {} },
  // ---- Kaio (Seba, 23-11; números (C) salvo los que fijó Seba)
  energiaKaio:   { nombre: 'Imbuir energía', glifo: 'energiaKaio', cd: 10, cdFijo: true, dur: 2, vel: 0.33, ritmo: 0.5, radio: 85, lento: 0.33, lentoDur: 2, escudo: 50, escudoDur: 4.5, escudoCada: 0.25, escudoDano: 2.5,   // Seba (24-11): escudo tipo Ion Shell — absorbe 50 y quema a los enemigos en radio 85: 2,5 cada 0,25 s, hasta 45 por enemigo (4,5 s)
                     // Seba: 2 s, +33% vel, mejor recarga del básico; al final lento 33% 2 s en radio chico; (C) cd 10, recarga +50%, radio 85
                   desc: (n) => `Durante ${HABILIDADES.energiaKaio.dur} s: +${Math.round(HABILIDADES.energiaKaio.vel * 100)}% de velocidad y tus cargas de ataque se recargan ${Math.round(HABILIDADES.energiaKaio.ritmo * 100)}% más rápido. Al terminar, los enemigos cerca de ti quedan ${Math.round(HABILIDADES.energiaKaio.lento * 100)}% más lentos por ${HABILIDADES.energiaKaio.lentoDur} s. Además ganas un escudo de ${HABILIDADES.energiaKaio.escudo} por ${fmtN(HABILIDADES.energiaKaio.escudoDur)} s que quema a los enemigos cercanos: ${fmtN(HABILIDADES.energiaKaio.escudoDano)} cada ${fmtN(HABILIDADES.energiaKaio.escudoCada)} s (hasta ${Math.round(HABILIDADES.energiaKaio.escudoDano * HABILIDADES.energiaKaio.escudoDur / HABILIDADES.energiaKaio.escudoCada)}).`,
                   n1: {}, n2: {} },
  golpesKaio:    { nombre: 'Ráfaga de puños', glifo: 'golpesKaio', cd: 12, cdFijo: true, golpes: 4, aturde: 0.5, final: 20,   // Seba: 4 básicos que aturden 0,5 s; (24-11) estalla solo al usar el 4.º (sin límite de 5 s); 20 × golpes a cada enemigo; (C) cd 12
                   desc: (n) => `Potencias tus próximos ${HABILIDADES.golpesKaio.golpes} ataques básicos: cada uno aturde ${fmtN(HABILIDADES.golpesKaio.aturde)} s. Al usar el último, la energía acumulada estalla: ${HABILIDADES.golpesKaio.final} de daño por cada golpe potenciado que recibió cada enemigo.`,
                   n1: {}, n2: {} },
  koKaio:        { nombre: 'Gancho K.O.', glifo: 'koKaio', cd: 50, cdFijo: true, ulti: true, canal: 1.25, avance: 47, punto: 92, radioGolpe: 45,   // Seba (24-11): canalización −0,25 s; se apunta a un punto hasta 15% más lejos (alcance total 119 → 137): avanza hasta 47 hacia el punto y golpea en radio 45 (C)
                     // Seba (24-11): traslado +5%
                   alcance: 72, arco: 110, pct: 0.6,   // Seba: canaliza 1,5 s, gancho hacia adelante y arriba, avanza un poco, 60% de la vida total a todos los que alcanza; (C) avance 45, alcance 72
                   desc: (n) => `Canalizas ${fmtN(HABILIDADES.koKaio.canal)} s sobre un punto cercano (se corta si te aturden o silencian). Luego avanzas un poco y das un gancho: cada enemigo en la zona pierde el ${Math.round(HABILIDADES.koKaio.pct * 100)}% de su vida total.`,
                   n1: {}, n2: {} },
  // ---- Bipper (Seba, 23-11; números (C) salvo los que fijó Seba)
  misilesBipper: { nombre: 'Misiles buscadores', glifo: 'misilesBipper', cd: 9, cdFijo: true,   // Seba (24-11): 11 → 9
                   misiles: 2, dano: 50, cura: 50, vel: 300, giro: 5.5,   // Seba: 2 misiles, alcance infinito, 50 c/u, 1 por enemigo, el que sobra se va del mapa, cura 50 si mata; (C) cd 9
                   desc: (n) => `Lanzas ${HABILIDADES.misilesBipper.misiles} misiles que persiguen a enemigos distintos sin límite de alcance: ${HABILIDADES.misilesBipper.dano} de daño cada uno. Si los dos aciertan, la recarga baja a ${HABILIDADES.misilesBipper.recargaAcierto} s. Si un misil mata, recuperas ${HABILIDADES.misilesBipper.cura} de vida. Solo con el robot.`,
                   n1: {}, n2: {} },
  antenaBipper:  { nombre: 'Campo magnético', glifo: 'antenaBipper', cd: 14, cdFijo: true, dur: 6, radio: 130, ritmo: 0.33, shock: 20, shockLento: 0.2, shockDur: 2, shockCada: 2,   // Seba (24-11): el enemigo dentro que daña a Bipper recibe un shock de 20 y 20% de lentitud 2 s (1 vez cada 2 s)
                     // Seba (24-11): la antena se planta a los pies de Bipper
                   bajo: 0.33, vulnera: 0.10,   // Seba: +33% velocidad de ataque dentro; enemigos bajo 33% de vida +10% de daño de todas las fuentes; (C) cd 14, 6 s, radio 130
                   desc: (n) => `Plantas una antena a tus pies por ${HABILIDADES.antenaBipper.dur} s. Dentro de su campo: tus cargas de ataque se recargan ${Math.round(HABILIDADES.antenaBipper.ritmo * 100)}% más rápido; los enemigos con menos del ${Math.round(HABILIDADES.antenaBipper.bajo * 100)}% de vida reciben ${Math.round(HABILIDADES.antenaBipper.vulnera * 100)}% más de daño; y el enemigo que te daña recibe ${HABILIDADES.antenaBipper.shock} de daño y queda ${Math.round(HABILIDADES.antenaBipper.shockLento * 100)}% más lento ${HABILIDADES.antenaBipper.shockDur} s (una vez cada ${HABILIDADES.antenaBipper.shockCada} s). Solo con el robot.`,
                   n1: {}, n2: {} },
  robotBipper:   { nombre: 'Sobrecarga', glifo: 'robotBipper', cd: 40, cdFijo: true, ulti: true, sinCarga: true, pasos: 4, paso: 20, andar: 1, sobrecarga: 0.75, radio: 100, dano: 150,   // Seba (24-11): radio +5% (95 → 100)
                   lento: 0.33, lentoDur: 3,   // Seba: sin carga, recarga fija 40 s; el robot camina 4 pasos, 0,75 s de sobrecarga, 150 y lento 33% 3 s; (C) radio 95, paso 20
                   piezas: 4, piezaVuela: 61, piezaRetraso: 1.5, piezaRadio: 50, golpesVolver: 27,   // Seba: 4 piezas con la mitad del efecto; (24-11) caen 10% más lejos y esperan 1 s más en el piso (0,5 → 1,5 s); 27 chispas a héroes para recuperar el robot
                   desc: (n) => `Saltas del robot y camina ${HABILIDADES.robotBipper.pasos} pasos hacia adelante. Tras ${fmtN(HABILIDADES.robotBipper.sobrecarga)} s explota: ${HABILIDADES.robotBipper.dano} de daño y ${Math.round(HABILIDADES.robotBipper.lento * 100)}% más lento por ${HABILIDADES.robotBipper.lentoDur} s alrededor, y suelta ${HABILIDADES.robotBipper.piezas} piezas que estallan ${fmtN(HABILIDADES.robotBipper.piezaRetraso)} s después con la mitad del efecto. Recarga fija de ${HABILIDADES.robotBipper.cd} s (no usa carga). A pie, con ${HABILIDADES.robotBipper.golpesVolver} chispas acertadas a héroes, este botón recupera el robot con toda su vida.`,
                   n1: {}, n2: {} },
  // ---- Smok (Seba, 16-11; números (C) salvo los que fijó Seba)
  hundidoSmok:  { nombre: 'Hundido', glifo: 'hundidoSmok', cd: 16.5, cdFijo: true, dur: 4, vel: 0.15, radio: 90,   // Seba (16-11): +1 s de recarga a todo; hundido 4 s
                     // Seba (16-11): recarga 14 → 15,5
                   confusion: 2.5, clonDur: 6,   /* Seba (17-11, V9.6): clones 7 → 6 s */ clonRecibe: 0.30, clonHace: 0.5,   // Seba: desaparece (el enemigo ve un círculo negro), deja un clon quieto que solo hace básicos (+30% de daño recibido, −50% de daño), al terminar o cortarla reaparece con 50 en área y confusión 2,5 s; (Seba 16-11) clon con la vida actual de Smok, dura 7 s; (C) 3 s, +15% de velocidad, radio 90, no lo pueden golpear ni controlar hundido, recarga 14
                  desc: (n) => `Te hundes en la tierra hasta ${HABILIDADES.hundidoSmok.dur} s y te mueves ${Math.round(HABILIDADES.hundidoSmok.vel * 100)}% más rápido. Nada nuevo te alcanza, pero los efectos que ya tenías siguen, y te llegan curas y escudos aliados. Dejas un clon en tu lugar con tu vida actual por ${HABILIDADES.hundidoSmok.clonDur} s: no se mueve, ataca con tu básico, hace 50% menos de daño y recibe 30% más. Al terminar o si vuelves a apretar, reapareces y dejas otro clon: ${n.dano} de daño en un radio ${RADIO(HABILIDADES.hundidoSmok.radio)} y confusión ${fmtN(HABILIDADES.hundidoSmok.confusion)} s.`,
                  n1: { dano: 50 }, n2: { dano: 50 } },
  esferaSmok:   { nombre: 'Esfera de humo', glifo: 'esferaSmok', cd: 16, cdFijo: true, alcance: 280, vuelo: 0.35, dur: 8, r0: 45, crece: 15, pasos: 10, cada: 0.5, lento: 0.10, tope: 0.15,   // Seba (16-11): +1 s de recarga; nube 7 s; lento como la arena de Kiro (−10% cada 0,5 s dentro) con tope 15%; (C) deja de crecer en 195
                    // Seba: nube que se expande cada 0,5 s por 5 s; silencia, frena 20% y hace 1 cada 0,1 s; al terminar deja un clon en el centro; (C) alcance 280, radio 45 → 195, recarga 15
                  desc: (n) => `Lanzas una esfera a distancia ${DIST(HABILIDADES.esferaSmok.alcance)} que se abre en una nube por ${HABILIDADES.esferaSmok.dur} s y crece cada ${fmtN(HABILIDADES.esferaSmok.cada)} s. Los enemigos dentro quedan silenciados, se frenan ${Math.round(HABILIDADES.esferaSmok.lento * 100)}% más cada 0,5 s (hasta ${Math.round(HABILIDADES.esferaSmok.tope * 100)}%) y reciben ${n.tick} de daño cada 0,1 s. Al disiparse deja un clon tuyo en el centro.`,
                  n1: { tick: 1 }, n2: { tick: 1 } },
  ocasoSmok:    { nombre: 'Ocaso', glifo: 'ocasoSmok', cd: 61, cdFijo: true, ulti: true, canal: 1, dur: 6, vision: 123.5, cerca: 144,   // Seba (17-11, V9.5): visión 130 → 123,5 (−5%); daño aumentado a ≤144 (antes 160, −10%)
                   // Seba (16-11): +1 s de recarga
                    // Seba: canal 1 s; los héroes enemigos ven solo un radio pequeño; 25/s, 50/s si Smok está cerca (un poco más que la visión); (C) 6 s, visión 130, cerca 160, recarga 60
                  desc: (n) => `Canalizas ${HABILIDADES.ocasoSmok.canal} s y cae el ocaso por ${HABILIDADES.ocasoSmok.dur} s: los héroes enemigos solo ven un radio pequeño a su alrededor, aparece un clon tuyo en el borde de la visión de cada uno y reciben ${n.dps} de daño por segundo (${n.dpsCerca} si estás cerca).`,
                  n1: { dps: 25, dpsCerca: 50 }, n2: { dps: 25, dpsCerca: 50 } },
  // ---- Bambaa (Seba, 13-11; números (C) salvo los que fijó Seba)
  munecoVudu:       { nombre: 'Muñeco vudú', glifo: 'munecoVudu', cd: 16, cdFijo: true, cargas: 2, max: 2, alcance: 400, vel: 120, choque: 18, radio: 70, dur: 15,   // Seba (13-11, V8.8): dura 30 → 15 s
                     
                      cada: 0.1, lento: 0.5,
                      // Seba (13-11, V7.9): dos formas del muñeco — CAMINANDO (topa a un enemigo antes de plantarse) y PLANTADO (trampa invisible que alguien pisa)
                      formas: { caminando: { polvo: 3, encanto: 1 }, plantado: { polvo: 4, encanto: 2 } },   // Seba (13-11, V7.7): al activarse (pisado o al topar) deja un polvo vudú 4 s (3 cada 0,1 s) y encanta (2 s plantado, 1 s si topa caminando); sin confusión ni maldición
                      desc: (n) => `Sueltas un muñeco que camina hasta el punto (distancia ${DIST(HABILIDADES.munecoVudu.alcance)}) y se planta ahí, invisible para los enemigos, por ${HABILIDADES.munecoVudu.dur} s. Cuando un enemigo entra en su radio ${RADIO(HABILIDADES.munecoVudu.radio)}, estalla en un polvo que dura ${HABILIDADES.munecoVudu.formas.plantado.polvo} s: ${fmtN(n.dano)} de daño cada ${fmtN(HABILIDADES.munecoVudu.cada)} s a quien esté dentro, y los enemigos del radio quedan encantados ${HABILIDADES.munecoVudu.formas.plantado.encanto} s. Si toca a un enemigo mientras camina, estalla antes: polvo de ${HABILIDADES.munecoVudu.formas.caminando.polvo} s y encanto de ${HABILIDADES.munecoVudu.formas.caminando.encanto} s. Máximo ${HABILIDADES.munecoVudu.max} en el mapa; 2 cargas (la recarga empieza al usar la segunda).`,
                      n1: { dano: 1.5 }, n2: { dano: 1.5 } },   // Seba (13-11, V8.0): 3 → 1,5 cada 0,1 s (15 por segundo)
  calacaBambaa:     { nombre: 'Calaca de humo', glifo: 'calacaBambaa', cd: 13, cdFijo: true, dur: 3, choque: 16, giro: 3.2, silencio: 2, prisa: 0.25, prisaDur: 2,   // Seba: rastrea hasta 3 s, 100 y silencio 2 s, +25% de velocidad 2 s si alcanza a un héroe; velocidad del alma de Tenebris; (C) recarga, giro
                      desc: (n) => `Lanzas una calaca que persigue al enemigo más cercano a donde apuntas por hasta ${HABILIDADES.calacaBambaa.dur} s. Al alcanzarlo hace ${n.dano} de daño y lo silencia ${HABILIDADES.calacaBambaa.silencio} s. Si alcanza a un héroe, ganas +${Math.round(HABILIDADES.calacaBambaa.prisa * 100)}% de velocidad por ${HABILIDADES.calacaBambaa.prisaDur} s.`,
                      n1: { dano: 75 }, n2: { dano: 75 } },   // Seba (13-11, V8.7): 100 → 75
  // Seba (13-11, V8.3): radio del tótem 320 → 352 (+10%)
  ancestroOlvidado: { nombre: 'Ancestro olvidado', glifo: 'ancestroOlvidado', cd: 55, cdFijo: true, ulti: true, canal: 1, radio: 352, dur: 10,   // Seba: canal 1 s, tótem de radio muy amplio; castear dentro: 100, +75 por cada otra; alcanzado por habilidades aliadas: 25, +25 por instancia; el rayo nunca falla; (Seba 13-11) 10 s, indestructible, cuentan las habilidades de Bambaa y sus aliados; (C) radio 320, recarga 55
                      desc: (n) => `Canalizas ${HABILIDADES.ancestroOlvidado.canal} s y levantas un tótem por ${HABILIDADES.ancestroOlvidado.dur} s (radio ${RADIO(HABILIDADES.ancestroOlvidado.radio)}). Cada vez que un enemigo dentro lanza una habilidad, el tótem le dispara un rayo: ${n.casteo} de daño, +${n.casteoInc} por cada habilidad que ya lanzó. Cada habilidad tuya o de un aliado que alcanza a un enemigo dentro dispara otro rayo (una vez por habilidad y enemigo mientras dure el tótem): ${n.golpe} de daño, +${n.golpeInc} por cada rayo anterior. Los rayos nunca fallan. Los ataques básicos no cuentan.`,
                      n1: { casteo: 100, casteoInc: 75, golpe: 25, golpeInc: 25 }, n2: { casteo: 100, casteoInc: 75, golpe: 25, golpeInc: 25 } },
  // ---- Golagore (Seba, 13-11; números (C) salvo los que fijó Seba)
  cargaGolagore:     { nombre: 'Embestida ígnea', glifo: 'cargaGolagore', cd: 12, cdFijo: true, dur: 3.5, vel: 0.2, aturde: 0.5, radio: 70, fuegoDur: 3, fuegoDano: 25, fuegoCada: 1, fuegoR: 22, devuelve: 0.5,   // Seba (13-11, V7.5): rastro de fuego 3 s (25 por segundo pisándolo); aturdido en la carga → recupera 50% de la recarga   // Seba: +20% velocidad, en línea recta sin control, 50 y aturdido 0,5 s; (Seba 13-11) 3,5 s; el golpe sale en un radio al chocar, al terminar o al volver a apretar; (C) radio 70, recarga 12, los muros la terminan, un aturdido la corta sin golpe
                       desc: (n) => `Cargas en línea recta hasta ${fmtN(HABILIDADES.cargaGolagore.dur)} s con +${Math.round(HABILIDADES.cargaGolagore.vel * 100)}% de velocidad, sin poder girar. Al chocar con un enemigo o un muro, al terminar o si vuelves a apretar, golpeas en un radio ${RADIO(HABILIDADES.cargaGolagore.radio)}: ${n.dano} de daño y aturdido ${fmtN(HABILIDADES.cargaGolagore.aturde)} s. Si te aturden durante la carga, se corta sin golpe y recuperas la mitad de la recarga. Dejas un rastro de fuego por ${HABILIDADES.cargaGolagore.fuegoDur} s: ${HABILIDADES.cargaGolagore.fuegoDano} de daño por segundo a quien lo pise.`,
                       n1: { dano: 50 }, n2: { dano: 50 } },
  hachazoGolagore:   { nombre: 'Hachazo volcánico', glifo: 'hachazoGolagore', cd: 14, cdFijo: true, alcance: 220, salto: 0.8, radio: 90, centro: 40, aturde: 1.5, escudo: 50, escudoDur: 4,   // Seba (13-11, V7.5): +50 de escudo por enemigo aturdido con el centro (C: 4 s)   // Seba (13-11) rework: salto corto y pesado que termina en un hachazo: 100 en un radio; al centro 120 y aturdido 1,5 s; (C) alcance 220, 0,8 s en el aire, radio 90, centro 40, recarga 14, inmune al control en el aire
                       desc: (n) => `Saltas a un punto a distancia ${DIST(HABILIDADES.hachazoGolagore.alcance)} (${fmtN(HABILIDADES.hachazoGolagore.salto)} s en el aire; todos ven dónde caerás) y caes con un hachazo: ${n.dano} de daño en un radio ${RADIO(HABILIDADES.hachazoGolagore.radio)}; los del centro reciben ${n.centro} y quedan aturdidos ${fmtN(HABILIDADES.hachazoGolagore.aturde)} s. En el aire no te afecta el control. Por cada enemigo aturdido ganas ${HABILIDADES.hachazoGolagore.escudo} de escudo por ${HABILIDADES.hachazoGolagore.escudoDur} s (se suma al de tu pasiva).`,
                       n1: { dano: 100, centro: 120 }, n2: { dano: 100, centro: 120 } },
  fortalezaGolagore: { nombre: 'Núcleo de magma', glifo: 'fortalezaGolagore', cd: 60, cdFijo: true, ulti: true, canal: 4, radio: 150, lento: 0.5, red: 0.6, mueve: 0.5,   // Seba (13-11): puede moverse al 50% (el radio lo sigue (C))
                         // Seba: canal hasta 4 s, recast lo corta, −50% en el radio, −60% de daño recibido, explota 50 +50/s y el 100% del daño recibido (sin el −60%) repartido entre los enemigos dentro; (Seba 13-11) quieto y radio fijo; (C) radio 150, recarga, un aturdido o silencio lo hace explotar antes
                       desc: (n) => `Canalizas hasta ${HABILIDADES.fortalezaGolagore.canal} s caminando al ${Math.round(HABILIDADES.fortalezaGolagore.mueve * 100)}% de velocidad (vuelve a apretar para explotar antes). Los enemigos en un radio ${RADIO(HABILIDADES.fortalezaGolagore.radio)} van ${Math.round(HABILIDADES.fortalezaGolagore.lento * 100)}% más lentos y tú recibes ${Math.round(HABILIDADES.fortalezaGolagore.red * 100)}% menos de daño. Al terminar explota: ${n.dano} de daño, +${n.porSeg} por segundo canalizado, más todo el daño que recibiste (sin la reducción), repartido entre los enemigos dentro. Si te aturden o silencian, explota en ese momento.`,
                       n1: { dano: 50, porSeg: 25 }, n2: { dano: 50, porSeg: 25 } },   // Seba (13-11): +50 → +25 por segundo
  // ---- Ora (Seba, 12-11; números (C) salvo los que fijó Seba)
  olaOra:     { nombre: 'Invocar ola', glifo: 'olaOra', cd: 10, cdFijo: true, alcance: 280, largo: 300, ancho: 110, vel: 281,   // Seba (12-11): 33% más lenta (420 → 281)
                espera: 2, empuje: 40, lentoDur: 3, velDur: 3,   // Seba: 70, −33% 3 s, aliados +25%, arrastra levemente; dos arrastres (dónde nace y hacia dónde corre); (C) alcances, ancho, velocidad, empuje 40, espera 2 s, recarga
                desc: (n) => `Primero marcas dónde nace la ola (en ti o hasta distancia ${DIST(HABILIDADES.olaOra.alcance)}) y luego hacia dónde corre (si no eliges en ${HABILIDADES.olaOra.espera} s, corre alejándose de ti). Recorre distancia ${DIST(HABILIDADES.olaOra.largo)}: a los enemigos les hace ${n.dano} de daño, los arrastra un poco y quedan ${Math.round(n.lento * 100)}% más lentos por ${HABILIDADES.olaOra.lentoDur} s; los aliados que toca ganan +${Math.round(n.vel * 100)}% de velocidad por ${HABILIDADES.olaOra.velDur} s.`,
                n1: { dano: 70, lento: 0.33, vel: 0.25 }, n2: { dano: 70, lento: 0.33, vel: 0.25 } },
  burbujaOra: { nombre: 'Burbuja de marea', glifo: 'burbujaOra', cd: 14, cdFijo: true, alcance: 300, radio: 110, canal: 2, dur: 4.5, lentoDur: 2,   // Seba (12-11): radio +10% (100 → 110)
                  // Seba: canal 2 s visible y sin frenar, 4,5 s, −50% a proyectiles enemigos (no ultis), al reventar cura 75 / 40 y −33%; (C) alcance, radio, lento 2 s, recarga
                desc: (n) => `Marcas un punto a distancia ${DIST(HABILIDADES.burbujaOra.alcance)}: la burbuja se forma durante ${HABILIDADES.burbujaOra.canal} s a la vista de todos (puedes moverte) y dura ${fmtN(HABILIDADES.burbujaOra.dur)} s, radio ${RADIO(HABILIDADES.burbujaOra.radio)}. Los proyectiles enemigos que la cruzan o salen de dentro hacen ${Math.round(n.reduce * 100)}% menos de daño (no los de ultis). Al reventar, cura ${n.cura} a los aliados dentro y hace ${n.dano} de daño y ${Math.round(n.lento * 100)}% de lentitud a los enemigos dentro.`,
                n1: { reduce: 0.5, cura: 75, dano: 40, lento: 0.33 }, n2: { reduce: 0.5, cura: 75, dano: 40, lento: 0.33 } },
  geiserOra:  { nombre: 'Géiser', glifo: 'geiserOra', cd: 55, cdFijo: true, ulti: true, canal: 0.5, radio: 200, dur: 6, aviso: 0.44,   // Seba (12-11): 4,5 → 6 s
                rGeiser: 40, base: 1.5, sube: 0.75, apunta: 0.4,   // Seba (12-11): el radio va bajo Ora y la sigue; canal 0,5 s cortable; géiseres 25% más lentos (1,5/s +0,75 cada segundo, aviso 0,44 s)
                  // Seba: radio amplio, 50, levanta 1,5 s, luego −33% 2 s, la frecuencia sube cada segundo, 4,5 s; (C) alcance, radios, 2 géiseres/s +1 por segundo, aviso 0,35 s, 40% caen sobre un enemigo, recarga
                desc: (n) => `Canalizas ${fmtN(HABILIDADES.geiserOra.canal)} s (un aturdido o un silencio lo cortan). Luego, en un radio ${RADIO(HABILIDADES.geiserOra.radio)} que te acompaña, brotan géiseres durante ${fmtN(HABILIDADES.geiserOra.dur)} s, cada segundo más seguidos. Cada uno hace ${n.dano} de daño y levanta a los enemigos ${fmtN(n.aturde)} s (aturdidos); al caer quedan ${Math.round(n.lento * 100)}% más lentos por ${n.lentoDur} s.`,
                n1: { dano: 50, aturde: 1.5, lento: 0.33, lentoDur: 2 }, n2: { dano: 50, aturde: 1.5, lento: 0.33, lentoDur: 2 } },
  // ---- Legios (Seba, 11-11; números (C) salvo los que fijó Seba)
  cargaLegios:     { nombre: 'Carga de caballería', glifo: 'cargaLegios', cd: 12, cdFijo: true, dur: 3, espera: 4.5, lentoDur: 2, radio: 60,   // Seba (12-11): canal 3 s, hasta 3 veces (1 por segundo), el beneficio dura 4,5 s o hasta golpear a 1 enemigo, efecto en un radio pequeño alrededor del golpeado, recarga 12 s; +20% velocidad, +15, 1 s de silencio, −20% por segundo; (C) radio 60, lento 2 s
                     desc: (n) => `Cargas durante ${HABILIDADES.cargaLegios.dur} s sin detenerte (nada te corta). Cada segundo suma, hasta 3 veces: +${Math.round(n.vel * 100)}% de velocidad y tu siguiente básico hace +${n.dano} de daño, silencia ${n.silencio} s y frena ${Math.round(n.lento * 100)}% por ${HABILIDADES.cargaLegios.lentoDur} s, también a los enemigos en un radio ${RADIO(HABILIDADES.cargaLegios.radio)} alrededor del golpeado. Lo acumulado dura ${fmtN(HABILIDADES.cargaLegios.espera)} s o hasta que golpees a un enemigo; si golpeas durante la carga, gastas lo que llevas.`,
                     n1: { vel: 0.2, dano: 15, silencio: 1, lento: 0.2 }, n2: { vel: 0.2, dano: 15, silencio: 1, lento: 0.2 } },
  escudoJuramento: { nombre: 'Escudo del juramento', glifo: 'escudoJuramento', cd: 16, cdFijo: true, demora: 0.5, dur: 4, reduce: 0.4, escudoDur: 4,   // Seba (12-11, V6.5): rework; recarga +1 (15 → 16)
                     desc: (n) => `A los ${fmtN(HABILIDADES.escudoJuramento.demora)} s (sigues moviéndote y nada lo corta) te proteges por ${HABILIDADES.escudoJuramento.dur} s: recibes ${Math.round(HABILIDADES.escudoJuramento.reduce * 100)}% menos de daño de habilidades e invocaciones. Al terminar, ganas un escudo igual al daño que recibiste en ese rato (ya reducido) por ${HABILIDADES.escudoJuramento.escudoDur} s.`,
                     n1: {}, n2: {} },
  porElRey:        { nombre: 'Por el Rey', glifo: 'porElRey', cd: 56, cdFijo: true, ulti: true, canal: 0.5, dur: 8, radio: 180, espadaCada: 0.5, espadaCae: 0.4, espadaRadio: 14, espadaLentoDur: 2,   // Seba (12-11): 8 s y recarga 56
                       // Seba: canal 0,5 s visible para todos que no lo frena ni se corta (12-11), 7 s, escudo 50 una vez, +25% velocidad y daño a aliados, −25% de daño y +5% de daño recibido a enemigos (12-11), solo dentro del radio; (C) radio, recarga
                     desc: (n) => `A los ${fmtN(HABILIDADES.porElRey.canal)} s (nada lo corta) se abre un aura de radio ${RADIO(HABILIDADES.porElRey.radio)} que te sigue por ${HABILIDADES.porElRey.dur} s. Dentro, tú y tus aliados ganan +${Math.round(n.vel * 100)}% de velocidad, +${Math.round(n.dano * 100)}% de daño y un escudo de ${n.escudo} (una vez). Los enemigos dentro hacen ${Math.round(n.debil * 100)}% menos de daño, y cada ${fmtN(HABILIDADES.porElRey.espadaCada)} s cae una espada sobre cada uno: si no se movió, ${n.espada} de daño y ${Math.round(n.espadaLento * 100)}% más lento por ${HABILIDADES.porElRey.espadaLentoDur} s.`,
                     n1: { escudo: 50, vel: 0.25, dano: 0.25, debil: 0.25, vulnera: 0, espada: 25, espadaLento: 0.10 }, n2: { escudo: 50, vel: 0.25, dano: 0.25, debil: 0.25, vulnera: 0, espada: 25, espadaLento: 0.10 } },   // Seba (12-11, V6.5): sin el +5% recibido; espadas cada 0,5 s
  // ---- Zeal (Seba, 11-11; números (C) salvo los que fijó Seba)
  manoInfierno:  { nombre: 'Mano del infierno', glifo: 'manoInfierno', cd: 12, cdFijo: true, alcance: 280, ancho: 90, ida: 0.3, buffer: 0.25, vuelta: 0.6, arrastre: 100, lentoDur: 2,   // Seba (11-11): sale desde Zeal hacia adelante, espera, y daña/arrastra/frena solo a la vuelta, hacia el punto de casteo; (C) tiempos 0,3+0,25+0,6, alcance, ancho, arrastre 100, lento 2 s, recarga
                   desc: (n) => `Una mano del infierno brota a tus pies y avanza hasta distancia ${DIST(HABILIDADES.manoInfierno.alcance)}; tras una pausa vuelve barriendo el suelo: a cada enemigo que toca a la vuelta le hace ${n.dano} de daño, lo arrastra hacia donde la lanzaste y lo deja ${Math.round(n.lento * 100)}% más lento por ${HABILIDADES.manoInfierno.lentoDur} s.`,
                   n1: { dano: 75, lento: 0.25 }, n2: { dano: 75, lento: 0.25 } },
  pozoSangre:    { nombre: 'Pozo de sangre', glifo: 'pozoSangre', cd: 14, cdFijo: true, canal: 1.5, alcance: 280, radio: 110, dur: 4, gotaDur: 2, contagio: 110,   // Seba: canal 1,5 s visible, lento 25% dentro, gota 2 s → 50, contagio 25 y luego 10; (C) alcance, radio, duración del pozo, radio de contagio, recarga
                   desc: (n) => `Marcas el suelo a distancia ${DIST(HABILIDADES.pozoSangre.alcance)}; a los ${fmtN(HABILIDADES.pozoSangre.canal)} s se abre un pozo de radio ${RADIO(HABILIDADES.pozoSangre.radio)} por ${HABILIDADES.pozoSangre.dur} s. Los enemigos dentro van ${Math.round(n.lento * 100)}% más lentos y reciben una gota que estalla a los ${HABILIDADES.pozoSangre.gotaDur} s: ${n.danos[0]} de daño. Cada estallido contagia una gota a los enemigos cercanos (${n.danos[1]}), y esas otra más (${n.danos[2]}). Cada enemigo recibe cada gota una vez por pozo.`,
                   n1: { lento: 0.25, danos: [50, 25, 10] }, n2: { lento: 0.25, danos: [50, 25, 10] } },
  festinSangre:  { nombre: 'Festín de sangre', glifo: 'festinSangre', cd: 50, cdFijo: true, ulti: true, canal: 1, radio: 150, dur: 5, cada: 1, alcance: 90, escudoDur: 4,   // Seba: canal 1 s infrenable, escudo 75 y status 5 s a aliados y a él, 8%/s de la vida máxima, al final escudo del 25% de lo consumido; (C) radios, recarga, duración de los escudos
                   desc: (n) => `Canalizas ${HABILIDADES.festinSangre.canal} s sin que nada te detenga. Tú y los héroes aliados (no las invocaciones) en un radio ${RADIO(HABILIDADES.festinSangre.radio)} ganan un escudo de ${n.escudo} y, por ${HABILIDADES.festinSangre.dur} s, cada segundo le quitan el ${Math.round(n.pct * 100)}% de la vida máxima a los enemigos a distancia ${DIST(HABILIDADES.festinSangre.alcance)}. Al terminar, cada uno gana un escudo del ${Math.round(n.escudoFin * 100)}% de la vida que consumió.`,
                   n1: { escudo: 75, pct: 0.08, escudoFin: 0.25 }, n2: { escudo: 75, pct: 0.08, escudoFin: 0.25 } },
  // ---- Lire, rework de la ulti (Seba 09-11): se imbuye de poder élfico. Números (C) salvo los que fijó Seba
  ascensionElfica: { nombre: 'Ascensión élfica', glifo: 'ascensionElfica', cd: 45, ulti: true, rafagas: 5,   /* Seba (10-11): 4 → 5 */ flechas: 3, entre: 0.07,   // ojo: no se llama «cargas» (eso la volvía una habilidad de 4 usos sin recarga)
                   tope: 10, cola: 1, vel: 820,   // Seba: 4 cargas en ráfaga de 3 flechas, tope 10 s, termina 1 s después de la 4.ª; (C) daño, velocidades
                   desc: (n) => `Recargas al instante ${HABILIDADES.ascensionElfica.rafagas} cargas mejoradas: cada ataque básico es una ráfaga de ${HABILIDADES.ascensionElfica.flechas} flechas mágicas (${n.dano} de daño cada una) que atraviesan los muros y dejan la «Marca de Lire» ${n.marcaDur} s (+${Math.round(n.marca * 100)}% de daño recibido). Mientras dura ganas +${Math.round(n.ataque * 100)}% de velocidad de ataque y +${Math.round(n.vel * 100)}% de velocidad. Termina ${HABILIDADES.ascensionElfica.cola} s después de la última ráfaga, o a los ${HABILIDADES.ascensionElfica.tope} s.`,
                   n1: { dano: 22, ataque: 0.4, vel: 0.2, marca: 0.05, marcaDur: 5 }, n2: { dano: 22, ataque: 0.4, vel: 0.2, marca: 0.05, marcaDur: 5 } },   // Seba (09-11): 22 por flecha
  // ---- Aldor (Seba, 09-11; números (C) salvo los que fijó Seba)
  giroMartillo:  { nombre: 'Giro del martillo', glifo: 'giroMartillo', cd: 9,   // Seba (09-11): 9 s
                   cdFijo: true, radio: 90, escudoDur: 3,   // (C) radio y recarga; Seba: 75, escudo 25 por 3 s si golpea a 2+ héroes
                   desc: (n) => `Giras el martillo a tu alrededor: ${n.dano} de daño a los enemigos en un radio ${RADIO(HABILIDADES.giroMartillo.radio)}. Si golpeas a 2 o más, sean héroes o invocaciones, ganas un escudo de ${n.escudo} por ${HABILIDADES.giroMartillo.escudoDur} s.`,
                   n1: { dano: 75, escudo: 50 }, n2: { dano: 75, escudo: 50 } },   // Seba (09-11): escudo 50
  muroAldor:     { nombre: 'Muralla de piedra', glifo: 'muroAldor', cd: 14, cdFijo: true, canal: 1, alcance: 163, velOnda: 195, ancho: 160, esquina: 24,   // Seba (10-11): muro 25% más lejos (130 → 163); la onda abarca todo el largo del muro (130 + las 2 rocas de las esquinas ≈ 160)
                     // Seba (09-11): se mueve mientras canaliza; onda 25% más lenta (260 → 195 por s); alcance a la mitad (260 → 130)
                   largo: 130, dur: 5.5, lentoDur: 1.5,   // Seba (09-11): muro 5,5 s
                     // Seba: 1 s, 50, 25%; (C) alcance, ancho de la onda, largo y duración del muro, recarga
                   desc: (n) => `Canalizas ${HABILIDADES.muroAldor.canal} s sin dejar de moverte: una onda recorre el suelo hasta distancia ${DIST(HABILIDADES.muroAldor.alcance)} (${n.dano} de daño y ${Math.round(n.lento * 100)}% más lentos por ${fmtN(HABILIDADES.muroAldor.lentoDur)} s) y al final se levanta un muro de piedra por ${fmtN(HABILIDADES.muroAldor.dur)} s. Bloquea el paso y los proyectiles, salvo los de las ultis. Los saltos instantáneos lo cruzan.`,
                   n1: { dano: 30, lento: 0.25 }, n2: { dano: 30, lento: 0.25 } },   // Seba (09-11): onda 25
  ecosMartillo:  { nombre: 'Eco de la montaña', glifo: 'ecosMartillo', cd: 45, cdFijo: true, ulti: true, canal: 0.75, radio: 77,   // Seba (09-11, V5.5): canaliza 0,75 s
                   crece: 1.25, entre: 0.42, lentoDur: 2.5, empuje: 100, empujeDur: 0.25,   // Seba (12-11, V6.5): cada eco empuja 100 desde su centro   // Seba (09-11): canaliza 1 s; pulsos 20% más lentos (0,35 → 0,42 s)
                     // Seba (09-11): radios +10% (70 → 77), lento 40% por 2,5 s
                     // Seba: 3 ecos, 65, 33%, +25% de radio cada uno; (C) radio, tiempos, recarga
                   desc: (n) => `Canalizas ${fmtN(HABILIDADES.ecosMartillo.canal)} s (tú y tus aliados ven dónde caerán los ecos): nada te detiene, aunque recibes daño normal. Luego golpeas el suelo y salen 3 ecos en línea, uno cada ${fmtN(HABILIDADES.ecosMartillo.entre)} s y cada uno 25% más grande que el anterior: ${n.dano} de daño y ${Math.round(n.lento * 100)}% más lentos por ${fmtN(HABILIDADES.ecosMartillo.lentoDur)} s. Si un eco alcanza a varios héroes enemigos, cada uno recibe +${n.porHeroe} por cada héroe extra. Cada eco empuja a los enemigos hacia afuera (más fuerte que tu pasiva; si chocan contra el borde o un muro, 40 de daño y 1 s aturdidos).`,
                   n1: { dano: 85, lento: 0.40, porHeroe: 20 }, n2: { dano: 85, lento: 0.40, porHeroe: 20 } },   // Seba (09-11): +20 a cada uno por cada héroe enemigo extra en el mismo pulso   // Seba (09-11): 85
  abanicosCruzados: { nombre: 'Abanicos cruzados', glifo: 'abanicosCruzados', cd: 10, cdFijo: true, alcance: 308, curva: 70,   // Seba (05-11): alcance +10% (280 → 308)
                    ida: 0.55, vuelta: 0.55, radio: 16,   // Seba (05-11): 10% más lentos (0,5 → 0,55 s por tramo)   // (C) alcance, recarga, curva
                   desc: (n) => `Lanzas tus dos abanicos en curva, uno por cada lado, hasta donde apuntes (máximo distancia ${DIST(HABILIDADES.abanicosCruzados.alcance)}). Se cruzan en la punta y vuelven cruzados hasta ti, aunque te hayas movido. Cada abanico hace ${n.dano} de daño a la ida y a la vuelta (${n.dano * 2} en el cruce).`,
                   n1: { dano: 60 }, n2: { dano: 60 } },
  abanicosViento: { nombre: 'Abanicos al viento', glifo: 'abanicosViento', cd: 15, cdFijo: true, golpes: 5, dura: 10, alcance: 300, vel: 620, lentoDur: 2.5, lentoMax: 0.4,   // (C) recarga, alcance, duración del lento y tope
                   desc: (n) => `Tus próximos ${HABILIDADES.abanicosViento.golpes} ataques básicos son abanicos lanzados a distancia ${DIST(HABILIDADES.abanicosViento.alcance)}: +${n.extra} de daño y ${Math.round(n.lento * 100)}% más lento por cada abanico, hasta ${Math.round(HABILIDADES.abanicosViento.lentoMax * 100)}% (dura ${fmtN(HABILIDADES.abanicosViento.lentoDur)} s desde el último). Puedes seguir usando habilidades. Se pierden a los ${HABILIDADES.abanicosViento.dura} s.`,
                   n1: { extra: 10, lento: 0.10 }, n2: { extra: 10, lento: 0.10 } },   // Seba (05-11): +15 de daño y 10% por golpe
  // Seba (06-11): rework — apretar te eleva; durante la levitación, apretar otra vez suelta la rueda celeste donde apuntas (dentro del radio
  // del lento) y una tercera vez corta la levitación. La rueda recorre hasta ese punto y queda girando 5 s.
  ojoVendaval:   { nombre: 'Ojo del vendaval', glifo: 'ojoVendaval', cd: 50, cdFijo: true, ulti: true, dur: 3, radio: 150, vel: 960, rueda: 60, giro: 5, tick: 0.25, lentoRueda: 0.05, lentoRuedaDur: 1,   // Seba (06-11, V5.3): −5% por golpe de la rueda, acumulable sin tope; (C) dura 1 s desde el último golpe
                   minRecast: 0.15,   // Seba: velocidad +50% (640 → 960); (C) tamaño de la rueda
                   desc: (n) => `Te elevas ${HABILIDADES.ojoVendaval.dur} s: quieta, imparable y con ${Math.round(n.red * 100)}% menos de daño recibido (salvo el daño por porcentaje de vida). Los enemigos en un radio ${RADIO(HABILIDADES.ojoVendaval.radio)} van ${Math.round(n.lento * 100)}% más lentos. Vuelve a apretar para lanzar una rueda dentro de ese radio: ${n.dano} de daño a quien alcanza y luego gira ${HABILIDADES.ojoVendaval.giro} s en el lugar con ${n.dps} de daño por segundo; cada golpe frena ${Math.round(HABILIDADES.ojoVendaval.lentoRueda * 100)}% más (se acumula). Una tercera vez cortas la levitación.`,
                   n1: { dano: 125, dps: 25, lento: 0.33, red: 0.60 }, n2: { dano: 125, dps: 25, lento: 0.33, red: 0.60 } },   // Seba: lento 33%
  embate:        { nombre: 'Embate de halabarda', glifo: 'embate', cd: 10, cdFijo: true, ventana: 3, avance: 45, alcance: 35, radio: 45, giro: 0.4, cura: 25,   // Seba (31-10): recarga 9 → 10, cura 50 → 25 (una vez por giro que daña al menos a un héroe)   // Seba (30-10): físico, con vueltas en el aire; golpe en un radio chico al frente
                   desc: (n) => `Hasta 3 veces, con ${HABILIDADES.embate.ventana} s entre una y otra: avanzas girando y golpeas al frente (${n.dano} de daño); cada giro que acierta a un héroe te cura ${HABILIDADES.embate.cura}. El tercero además aturde ${fmtN(n.aturde)} s. Si te aturden o silencian, el giro en curso termina, pero no puedes seguir la serie.`,
                   n1: { dano: 50, aturde: 0.75 }, n2: { dano: 50, aturde: 0.75 } },
  totemGaia:     { nombre: 'Tótem de Gaia', glifo: 'totemGaia', cd: 16, cdFijo: true, radio: 90,
                   desc: (n) => `Plantas un tótem tallado a tus pies por ${n.dur} s. En un radio pequeño cura ${n.cura} por segundo a los aliados y hace ${n.dps} de daño por segundo a los enemigos.`,
                   n1: { cura: 25, dps: 25, dur: 4 }, n2: { cura: 25, dps: 25, dur: 4 } },   // Seba (30-10): 40 → 25
  nephilim:      { nombre: 'Nephilim', glifo: 'nephilim', cd: 50, ulti: true, onda: { alcance: 380, vel: 420, cd: 2.5 },   // Seba (31-10): la onda pasa a ser un orbe
                   desc: (n) => `Te transformas en Nephilim por ${n.dur} s: creces, dejas la halabarda y peleas a puños, regeneras ${n.regen} de vida por segundo y ganas ${Math.round(n.bono * 100)}% de daño de ataque, velocidad de ataque, velocidad y vida (sobre la vida que tienes al transformarte). Tu primera habilidad pasa a ser el Orbe de la naturaleza (${n.onda} de daño y ${Math.round(n.lento * 100)}% más lento por ${n.lentoDur} s, cada ${fmtN(HABILIDADES.nephilim.onda.cd)} s) y el tótem queda sellado.`,
                   n1: { dur: 8, bono: 0.25, regen: 10, onda: 50, lento: 0.25, lentoDur: 2 }, n2: { dur: 8, bono: 0.25, regen: 20, onda: 50, lento: 0.25, lentoDur: 2 } },   // Seba (31-10): +25% en todo y 20 de vida por segundo   // Seba (31-10): orbe 50, lento 25% 2 s
  // ---- Tenebris (Seba, 30-10; números (C))
  almaErrante:   { nombre: 'Alma errante', glifo: 'almaErrante', cd: 12, cdFijo: true, alcance: 0, vel: 150, velMax: 300, acelera: 400, radio: 14, curaKill: 25,   // Seba (30-10): sin límite de distancia (borde a borde); acelera hasta el doble
                   desc: (n) => `Sueltas un alma que cruza el mapa en línea recta, acelerando, y vuelve hasta el borde contrario. El primer héroe enemigo que toca queda maldito: ${n.dps} de daño por segundo y ${Math.round(n.lento * 100)}% más lento por ${n.dur} s, y silenciado los primeros ${fmtN(n.silencio)} s. Atraviesa invocaciones. Si el maldito muere con la maldición encima, recuperas ${HABILIDADES.almaErrante.curaKill} de vida y la habilidad se recarga al instante.`,
                   n1: { dps: 20, dur: 4, lento: 0.2, silencio: 1.5 }, n2: { dps: 20, dur: 4, lento: 0.2, silencio: 1.5 } },   // Seba (30-10): silencia 2 s   // Seba (31-10): 2 → 1,5 s
  siega:         { nombre: 'Siega', glifo: 'siega', cd: 14, cdFijo: true, canal: 1, rango: 80, arco: 180, cura: 75,   // Seba (30-10): +75 de vida por héroe golpeado
                   desc: (n) => `Canalizas ${fmtN(HABILIDADES.siega.canal)} s quieto (se corta si te aturden o silencian) y das un tajo en arco hacia donde apuntas: los enemigos pierden el ${Math.round(n.pct * 100)}% de su vida actual y se les rompen todos los escudos. Recuperas ${HABILIDADES.siega.cura} de vida por cada héroe golpeado. Mata a los esqueletos; al gólem y al dragón les quita el ${Math.round(n.pct * 100)}% de su vida.`,
                   n1: { pct: 0.5, silencio: 1 }, n2: { pct: 0.5, silencio: 1 } },
  pozoMaldad:    { nombre: 'Pozo de la maldad', glifo: 'pozoMaldad', cd: 45, ulti: true, canal: 1.5, alcance: 300, radio: 100, curaKill: 50,   // Seba (30-10): canal 2 → 1,5 s; +50 de vida si un enemigo muere dentro   // Seba (30-10): 50 → 45 s
                   desc: (n) => `Apuntas un punto a distancia ${DIST(HABILIDADES.pozoMaldad.alcance)} y canalizas ${fmtN(HABILIDADES.pozoMaldad.canal)} s quieto (se corta si te aturden o silencian). Apareces ahí y silencias ${fmtN(n.silencio)} s a los enemigos cercanos; el pozo te sigue bajo los pies ${n.dur} s: ${n.dps} de daño por segundo y ${Math.round(n.lento * 100)}% más lentos a los enemigos dentro. Si un héroe enemigo muere en el pozo, recuperas ${HABILIDADES.pozoMaldad.curaKill} de vida.`,
                   n1: { dps: 25, dur: 5, lento: 0.4, silencio: 0.5 }, n2: { dps: 25, dur: 5, lento: 0.4, silencio: 0.5 } },   // Seba (30-10): lento 25% → 40%
  mantoLuz:      { nombre: 'Manto de luz', glifo: 'mantoLuz', cd: 16, cdFijo: true,
                   desc: (n) => `Te cubres con una malla de luz por ${n.dur} s: recibes ${Math.round(n.reduce * 100)}% menos de daño de todas las fuentes y ganas +${Math.round(n.vel * 100)}% de velocidad.`,
                   n1: { dur: 4, reduce: 0.5, vel: 0.25 }, n2: { dur: 4, reduce: 0.5, vel: 0.25 } },
  // Seba (30-10): rework — 15 dagas de 15 que el jugador dirige mientras salen (siguen su apuntado); vuelven a los 2 s y repiten el daño
  // Seba (30-10): rework estilo Katarina — 45 cuchillas en todas direcciones dentro del radio del Salto del juicio (137); Shai se puede mover
  secretoTemplario: { nombre: 'Secreto templario', glifo: 'dagasShai', cd: 50, ulti: true, alcance: 137, vel: 1485, dagas: 55, cada: 0.03, vuelta: 2, regreso: 0.37,   // Seba (30-10): 45 → 55 cuchillas   // Seba (30-10): 50% más rápidas al salir, entre una y otra y al volver (990 → 1485, 0,045 → 0,03 s, 0,55 → 0,37 s); clavadas siguen 2 s
                   desc: (n) => `Durante ${fmtN(Math.round(HABILIDADES.secretoTemplario.dagas * HABILIDADES.secretoTemplario.cada * 10) / 10)} s lanzas ${HABILIDADES.secretoTemplario.dagas} cuchillas mágicas que giran en todas direcciones hasta distancia ${DIST(HABILIDADES.secretoTemplario.alcance)}; salen de donde estés y puedes moverte. Cada una hace ${n.dano} de daño al primer enemigo que toca y se le queda clavada, o se clava en el piso. A los ${HABILIDADES.secretoTemplario.vuelta} s vuelven hacia ti: repiten el daño a quien tenían clavado y dañan a todos los enemigos que cruzan.`,
                   n1: { dano: 18 }, n2: { dano: 23 } },   // Seba (30-10): 15 → 18
  // ---- Tek'Tal (Seba, 29-10)
  fisura:        { nombre: 'Fisura', glifo: 'fisura', cd: 14, cdFijo: true, largo: 320, ancho: 40, muro: 4,
                   desc: (n) => `Partes el suelo en línea recta: ${n.dano} de daño. Si golpea a un solo héroe enemigo, lo aturde ${fmtN(n.aturde1)} s; si golpea a 2 o más, solo ${fmtN(n.aturde2)} s. Deja un muro de roca por ${HABILIDADES.fisura.muro} s que bloquea a todos los cuerpos (también a ti y a tus aliados); los proyectiles lo atraviesan.`,
                   n1: { dano: 100, aturde1: 2, aturde2: 1 }, n2: { dano: 130, aturde1: 2, aturde2: 1 } },
  grillete:      { nombre: 'Grillete de roca', glifo: 'grillete', cd: 15, cdFijo: true, canal: 1, alcance: 380, vel: 640, tiron: 80,
                   desc: (n) => `Canalizas 1 s quieto (un aturdimiento o un silencio lo corta) y lanzas una roca en línea recta. El primer héroe que golpea queda encadenado a ti ${n.dur} s: te lo vas trayendo y queda lento ${Math.round(n.lento * 100)}%. Mientras dura, tú también quedas lento ${Math.round(n.lento * 100)}%. No hace daño.`,
                   n1: { dur: 4, lento: 0.5 }, n2: { dur: 4, lento: 0.5 } },
  erupcion:      { nombre: 'Erupción', glifo: 'erupcion', cd: 50, ulti: true, radios: [100, 180, 260], banda: 40, cada: 0.5, empuje: 150,
                   desc: (n) => `Géiseres salen de la tierra en 3 anillos, uno tras otro y cada vez más lejos de ti. Cada anillo hace ${n.dano} de daño a los enemigos que estén en él. El último empuja a los enemigos lejos.`,
                   n1: { dano: 100 }, n2: { dano: 130 } },
});

const PASIVAS = {
  regenBestial: { nombre: 'Regeneración bestial', glifo: 'corazonVerde', desc: 'Si no recibes daño en 3 s, regeneras 10 de vida por segundo.' },
  savia:        { nombre: 'Savia del bosque', glifo: 'nube', desc: 'Bajo un árbol recuperas 5 de vida por segundo.' },
  almas:        { nombre: 'Cosecha de almas', glifo: 'gotaVerde', desc: 'Cuando matan a una de tus invocaciones, recuperas 15 de vida.' },
  eco:          { nombre: 'Eco del camino', glifo: 'gotaAzul', desc: 'Curar a tus aliados también carga tu ulti.' },
  nubeVoladora: { nombre: 'Sobre la nube', glifo: 'nube', desc: 'Flotas sobre tu nube y pasas por encima de los obstáculos (muros de hielo). Cada golpe a un héroe enemigo te da +1% de velocidad (máximo +10%); tras 1 s sin dañar a un héroe, pierdes 1% por segundo.' },
  pasoSigiloso: { nombre: 'Paso sigiloso', glifo: 'bota', desc: '+10% de velocidad si no recibiste daño en los últimos 3 s.'   /* Seba (31-10): ya no baja recargas con los básicos */ },
  festin:       { nombre: 'Festín', glifo: 'colmillos', desc: 'Cuando muere un héroe enemigo al que dañaste en los últimos 1,5 s, recuperas 50 de vida.' },   // Seba (30-10): 100 → 50
  sentidoAracnido: { nombre: 'Sentido arácnido', glifo: 'ojoArana', desc: 'Los enemigos invisibles o escondidos que pisan tu tela quedan a la vista de todos.' },
  furiaBosque:  { nombre: 'Furia del bosque', glifo: 'huellaTroll', desc: '+3% de velocidad por cada héroe enemigo a distancia media o menos (máximo +30%).' },
  ultimoAliento: { nombre: 'Último aliento', glifo: 'corazonVerde', desc: 'Por debajo del 30% de vida, tus habilidades se recargan 25% más rápido.' },
  sangreReal:   { nombre: 'Sangre real', glifo: 'corona', cada: 3, cura: 25, desc: 'Cada 3 habilidades que usas, recuperas 25 de vida.' },   // Seba (24-11, V10.3): antes 25 por habilidad
  curacionPlano: { nombre: 'Curación del otro plano', glifo: 'corazonVerde', desc: 'Cada aturdimiento que provocas te cura 15 de vida.' },
  gotasSangre: { nombre: 'Gotas de sangre', glifo: 'gotasSangre', desc: 'Cada golpe de tus habilidades deja una gota de sangre en el enemigo (máximo 4; cada golpe las renueva por 2 s): 5 de daño por segundo por gota. Los ataques básicos no dejan gotas, salvo el 3.º golpe de la Sed de sangre.' },
  brasasBiteroi: { nombre: 'Mezcla inflamable', glifo: 'brasasBiteroi', cada: 4, dur: 2, dano: 20, golpes: 4,   // Seba (22-12): cada 4.ª bomba deja fuego 2 s que quema 20 · nombre (C)
    desc: 'Cada 4.ª bomba de tu ataque básico deja fuego en el piso por 2 s: quema 20 de daño a quien se quede en él.' },
  cartuchoDoble: { nombre: 'Cartucho doble', glifo: 'cartuchoDoble', desc: 'Cada 4.º escopetazo sale con 3 perdigones más.' },   // (C) Claude, por aprobar
  distanciaMaldita: { nombre: 'Distancia maldita', glifo: 'distanciaMaldita', desc: 'Tus ataques básicos hacen +5 de daño si golpean desde el borde de tu alcance (85% o más).' },
  resonancia: { nombre: 'Resonancia rúnica', glifo: 'resonancia', desc: 'Cada vez que tus habilidades dañan a un enemigo ganas una acumulación (máximo 5; duran 4 s y se renuevan al sumar otra): +3% de velocidad y 3% menos de daño recibido por cada una.' },
  actoFinal: { nombre: 'Acto final', glifo: 'actoFinal', desc: 'Cada vez que dañas a un enemigo le sumas una acumulación (se pierden tras 2 s sin sumar). Con 10, queda maldito: 20 de daño por segundo durante 2 s.' },
  marcaRin: { nombre: 'Marca de esgrima', glifo: 'marcaRin', dur: 5, cada: 10, extra: 10, desc: 'Tus habilidades marcan a los enemigos que alcanzan (cada habilidad puede marcar una vez cada 10 s). Tu Estocada salta hasta un marcado y le hace +10 (saltar gasta la marca); también salta hasta tus espadas espirituales.' },   // Seba (17-11); (C) la marca dura 5 s
  presaZinro: { nombre: 'Presa acorralada', glifo: 'presaZinro', extra: 0.02,   // Seba: +2% de daño a enemigos bajo cualquier control (de Zinro o de sus aliados), no se acumula
    desc: 'Los enemigos bajo cualquier efecto de control (aturdido, confusión, lentos, maldición, silencio…) reciben 2% más de daño de todas las fuentes mientras dure.' },
  saviaXerxius: { nombre: 'Savia compartida', glifo: 'savia', radio: 120, parte: 0.05,   // Seba: recupera el 5% de lo que se cure 1 héroe aliado en un radio pequeño; (C) radio 120
    desc: 'Cuando el héroe aliado más cercano dentro de un radio pequeño a tu alrededor recupera vida, tú recuperas el 5% de esa cantidad.' },
  duelo: { nombre: 'Uno contra uno', glifo: 'duelo', radio: 220, reduce: 0.05,   // Seba: −5% de daño si está 1 contra 1 en un radio pequeño; (C) radio 220
    desc: 'Si hay un solo héroe enemigo cerca de ti, recibes 5% menos de daño de todas las fuentes.' },
  guardianOm: { nombre: 'Guardián del templo', glifo: 'guardianOm', reduce: 0.10,   // Seba: Om y sus aliados reciben −10% de daño de todas las fuentes cuando pelean en desventaja (héroes aliados muertos y más héroes enemigos vivos)
    desc: 'Cuando tu equipo pelea en desventaja (tiene héroes muertos y hay más enemigos vivos que aliados), tú y tus aliados reciben 10% menos de daño de todas las fuentes.' },
  toxinaJuice:  { nombre: 'Toxina', glifo: 'toxinaJuice', expone: 2, dur: 3, tick: 1, cada: 0.1,   // Seba: si pasan un tiempo bajo sus habilidades, quedan envenenados con daño cada 0,1 s; (C) tras 2 s, 1 cada 0,1 s durante 3 s
                  desc: 'Los enemigos que pasan 2 s bajo sus habilidades (nube, pozos o dardo) quedan intoxicados 3 s: 1 de daño cada 0,1 s.' },
  petroleoZeek: { nombre: 'Petróleo', glifo: 'petroleoZeek', max: 3, extra: 5, dur: 5,   // Seba: los básicos dejan una carga de petróleo (hasta 3); cada carga suma 5 de daño a las habilidades de Zeek; se pierden con el tiempo; (C) 5 s desde la última carga; en la ulti suma una vez por enemigo
                  desc: 'Tus bolas de fuego dejan una carga de petróleo en el enemigo (hasta 3, duran 5 s). Cada carga suma 5 de daño a cada golpe de tus habilidades (en la ulti, una vez por enemigo).' },
  savianNymora:  { nombre: 'Savia errante', glifo: 'savianNymora', cura: 5, respawn: 0.1,   // Seba: los básicos que pasan sobre aliados los curan 5; reaparece 10% más rápido
                  desc: 'Tus mariposas atraviesan a tus aliados y les curan 5 al pasar. Reapareces un 10% más rápido.' },
  recargaMiller: { nombre: 'Mano rápida', glifo: 'recargaMiller', prob: 0.10, cd: 3, acortaRodada: 1,   /* Seba r9: espera de la pasiva 5 → 3 s */   /* Seba r8: también baja 1 s la espera de la Rodada */   // Seba: al disparar el básico, 10% de recargar 1 bala al instante (recarga de 5 s)
                  desc: 'Al disparar tu ataque básico tienes 10% de recargar 1 bala al instante y bajar 1 s la espera de tu Rodada (una vez cada 3 s).' },
  resacaTon:     { nombre: 'Resaca feliz', glifo: 'resacaTon', cura: 5, cd: 2,   /* Seba (05-12): 10 → 5, como máximo una vez cada 2 s */   // Seba: cada vez que un enemigo queda confundido, Ton recupera 10
                  desc: 'Cada vez que un héroe enemigo queda confundido, recuperas 5 de vida (como máximo una vez cada 2 s).' },
  botinHamsa:    { nombre: 'Botín', glifo: 'botinHamsa', cura: 10,   // Seba: matar a un héroe enemigo cura 10; Seba r2: solo si lo mata con una habilidad
                  desc: 'Matar a un héroe enemigo con una habilidad te cura 10 de vida.' },
  impulsoReuk:   { nombre: 'Impulso', glifo: 'impulsoReuk', vel: 0.2, dur: 2.5,   // Seba: al terminar una habilidad, +20% de velocidad 2,5 s
                  desc: 'Al terminar una habilidad, ganas 20% de velocidad de movimiento durante 2,5 s.' },
  ratasIkik:     { nombre: 'Mil ratas', glifo: 'ratasIkik', n: 15, vida: 10, dano: 1, pct: 0.05, dur: 6, cd: 40,   /* Seba r5: recarga 30 → 40 s */ vel: 150, ve: 140, cadencia: 0.6, rango: 18,   // Seba: al morir se divide en 15 ratas (10 de vida, 1 de daño, 5% de su vida cada una); a los 6 s vuelve donde la última rata viva con 5% por rata; solo es kill si no vuelve; recarga 30 s; (C) velocidad 150, ven a 140, muerden cada 0,6 s
                  desc: 'Cada básico deja una marca (máx. 3, duran 5 s): +2 de tu daño contra el marcado y 4% más lento por marca; con 3, cada golpe tuyo te cura 20. Al morir te divides en 15 ratas (10 de vida cada una) que corren sin rumbo por el mapa y muerden a quien se les cruce de frente. Si a los 6 s queda alguna, vuelves donde está con 5% de vida por rata viva. Solo cuenta como muerte si no vuelves. Una vez cada 40 s.' },
  tormentaArkion: { nombre: 'Tormenta contenida', glifo: 'tormentaArkion', prob: 0.2, probUlti: 0.5, dano: 20, radio: 90,   // Seba r3 (03-12): radio 90 (el de la Tierra corrupta antes de agrandarla); objetivo al azar dentro, cae del cielo. Seba: al recibir un básico, 20% de lanzar un rayo de 20 a un enemigo cerca, sin recarga; (C) radio 200
                  desc: 'Cuando recibes un ataque básico o el golpe de una invocación (no de torretas), tienes 20% de que un rayo haga 20 de daño a un enemigo o invocación al azar cerca de ti.' },
  desenvaineAzka: { nombre: 'Desenvaine', glifo: 'desenvaineAzka', espera: 2, extra: 0.25,   // Seba: el primer golpe tras 2 s sin atacar (katana envainada) hace +25%
                    desc: 'Corre con la katana envainada. El primer golpe después de 2 s sin atacar sale de un desenvaine y hace +25% de daño.' },
  monedasPippin: { nombre: 'Monedas robadas', glifo: 'monedasPippin', cada: 10, dura: 8, recoge: 24,   // Seba (27-11): las monedas duran 8 s en el suelo (antes 15)
                     // Seba: las habilidades marcan; dañar a un marcado suelta 1 moneda (1 cada 10 s por enemigo); morir marcado también; +1 de daño por moneda; (C) las monedas duran 15 s; solo Pippin las toma y las pierde todas al morir (Seba)
                   desc: 'Sus habilidades marcan a los enemigos. Si un marcado recibe daño de Pippin, suelta 1 moneda (una vez cada 10 s por enemigo), y si muere marcado también. Pippin las recoge pasando por encima: cada una suma +1 de daño a sus básicos y habilidades. Al morir las pierde todas.' },
  estallidoHazak: { nombre: 'Último aliento', glifo: 'estallidoHazak', dano: 25, radio: 60,   // Seba: al morir, 25 de daño en un radio pequeño; (C) radio 60
                    desc: 'Al morir, sus tatuajes estallan: 25 de daño a los enemigos a su alrededor (radio pequeño).' },
  estrelladaEliza: { nombre: 'Noche estrellada', glifo: 'estrelladaEliza', cada: 3, dano: 40, radio: 40, demora: 0.25,   // Seba (26-11): tras 3 aciertos, cuando acierta el 4.º básico, 0,25 s después cae una estrella (como la 1.ª habilidad) donde pegó; puede fallar; (C) 40 de daño, radio 40
    desc: 'Cada 3 ataques básicos que aciertan, cuando acierta el siguiente cae una estrella del cielo en ese lugar 0,25 s después: 40 de daño en un área pequeña (puede fallar si el enemigo se mueve).' },
  ecoArgus: { nombre: 'Restos de maná', glifo: 'ecoArgus', mana: 25, dura: 20, porBasico: 5,   // Seba (26-11 tarde): además, +5 de maná por cada básico que acierta
      // Seba (26-11 tarde): gota 30 → 25
      // Seba (26-11): rework — un enemigo que muere deja una recarga de maná; Argus la toma pasando por encima (caminando, con el salto o con la bola: no va en el texto); (C) +30, dura 20 s
    desc: 'Cada ataque básico que aciertas te da 5 de maná. Cuando un enemigo muere, deja en el suelo una recarga de maná (+25) por 20 s.' },
  ritmoKaio: { nombre: 'Ritmo de combate', glifo: 'ritmoKaio', cada: 5, vel: 0.05, dano: 0.05,   // Seba: se alternan +5% vel y +5% daño, cada uno dura 5 s, luego 5 s sin nada
    desc: 'Alternas dos impulsos: 5 s con +5% de velocidad, 5 s sin nada, 5 s con +5% de daño de ataque, 5 s sin nada, y vuelta a empezar.' },
  dosVidasBipper: { nombre: 'Dos vidas', glifo: 'dosVidasBipper',   // Seba: el robot (350) se rompe y Bipper sigue a pie (100); 9 golpes para recuperarlo con la ulti
    desc: '' },
  ecosSmok: { nombre: 'Ecos de humo', glifo: 'ecosSmok', reduce: 0.5, cada: 4, desc: 'Cada 4.º ataque básico tuyo que acierta deja un clon donde estás. Cuando los enemigos destruyen un clon tuyo, tus habilidades se recargan 0,5 s (no la ulti).' },   // Seba (16-11): ya no cuenta el golpe del clon   // Seba (16-11): + clon cada 4.º básico acertado   // Seba (16-11): 1 golpe por clon + destruido; no la ulti   // Seba (16-11); nombre (C)
  amuletosBambaa: { nombre: 'Amuletos viejos', glifo: 'amuletosBambaa', red: 0.05, desc: 'Los efectos de control enemigos (aturdido, silencio, lentos, confusión y demás) te duran un 5% menos.' },   // Seba (13-11); nombre (C)
  corazaMagma: { nombre: 'Coraza de magma', glifo: 'corazaMagma', escudo: 30, dur: 4,   /* Seba (13-11, V7.6): 20 → 30 */ quema: 25, quemaDur: 2, desc: 'Cada vez que alcanzas a 2 o más enemigos (héroes o invocaciones) con una habilidad, ganas un escudo de 30 por 4 s (no se acumula: se renueva) y tu siguiente habilidad quema a los enemigos que alcanza: 25 de daño en 2 s.' },   // Seba (13-11): + quemadura en la siguiente habilidad   // Seba (13-11); (C) duración 4 s, no se acumula
  pasoEnFalso: { nombre: 'Paso en falso', glifo: 'pasoEnFalso', chance: 0.05, cd: 3, desc: 'Tienes 5% de probabilidad de esquivar por completo un ataque básico enemigo (de héroes o invocaciones). Tras esquivar, 3 s sin poder volver a hacerlo.' },   // Seba (13-11)
  gotasOra: { nombre: 'Gotas suspendidas', glifo: 'gotasOra', cada: 3, cura: 15, radio: 200, desc: 'Cada 3 ataques básicos que aciertan, te curas 15 y curas 15 a un aliado cercano (hasta distancia media).' },   // Seba (12-11): solo un aliado cercano, radio corto a mediano (200)
  juicioDorado: { nombre: 'Juicio Real', glifo: 'juicioDorado', cd: 2.5, radio: 110, dano: 25,   // Seba (12-11): 50 → 25
                  lento: 0.10, lentoDur: 2.5, desc: 'Cuando te golpea una habilidad, una lanza cae sobre un enemigo al azar cerca de ti: 25 de daño y 10% más lento por 2,5 s. Una vez cada 2,5 s.' },   // Seba (11-11); nombre (C)
  sedArcana: { nombre: 'Sed arcana', glifo: 'sedArcana', cada: 100, cura: 50, escudo: 25, escudoDur: 4, ventana: 15, cd: 10,   // Seba (11-11, V6.1): 100 de daño en 15 s; recarga 10 s
    desc: 'Si haces 100 de daño con habilidades en 15 s (desde el primer golpe), recuperas 50 de vida. Si eso te pasa de tu vida máxima, aunque sea por 1, ganas un escudo de 25. Luego la pasiva se recarga 10 s. La barra bajo tus pies muestra cuánto llevas.' },   // Seba (11-11); nombre y 4 s (C)
  templeEnano: { nombre: 'Temple de enano', glifo: 'templeEnano', cada: 4, empuje: 40, empujeDur: 0.2, choque: 40, choqueAturde: 1,   // Seba (12-11, V6.5): + empuje cada 4.º golpe; choque contra borde o muros: 40 y 1 s aturdido
    desc: '' },   // Seba (09-11); nombre (C)
  flotar: { nombre: 'Flotar', glifo: 'flotar', desc: 'Cada 3 habilidades que usas ganas +5% de velocidad por 4 s (recarga de 8 s; mientras recarga, no cuentan).' },   // Seba (05-11)
  pielBrasa: { nombre: 'Piel de brasa', glifo: 'pielBrasa', desc: 'Recibes 10% menos de daño de ataques básicos.' },
  dueloBosque: { nombre: 'Duelo del bosque', glifo: 'dueloBosque', desc: 'Por cada héroe aliado muerto regeneras 5 de vida por segundo, hasta que reaparece.' },
  mantoSombras: { nombre: 'Manto de sombras', glifo: 'mantoSombras', desc: 'Mientras canalizas la Siega o el Pozo de la maldad recibes 10% menos de daño. Además, ganas +10% de velocidad por cada héroe enemigo con 25% de su vida o menos.' },   // Seba (05-11): antes +5% por maldito
  pactoSangre:  { nombre: 'Pacto de sangre', glifo: 'selloShai', desc: 'Cada 3 ataques al mismo enemigo en 3 s explota un sello: 10 de daño y +5% de velocidad por 3 s.' },
  temblor:      { nombre: 'Temblor', glifo: 'roca', desc: 'Cada tercer puñetazo al mismo enemigo lo deja lento 10% por 4 s.' },
};

// Invocaciones y estructuras
const UNIDADES = {
  esqueleto: { vida: 45,  vel: 170, cd: 0.4, rango: 30, sprite: 'esqueleto' },
  golem:     { vel: 132, cd: 1.5, rango: 44, area: 60, sprite: 'golem' },
  dragon:    { vel: 170, cd: 1 / 1.5, rango: 260, area: 60, duracion: 5, sprite: 'dragon' },
  torreta:   { vel: 0, sprite: 'ballesta', invulnerable: true },
  muro:      { vel: 0, largo: 124, grosor: 14,   // Seba (05-11): +15% (108 → 124)
              sprite: 'muro' },
  torretaBrasas: { vel: 0, invulnerable: true },   // Jürgen (C): no se puede destruir; vive por tiempo
  cucko:     { vel: 80, sprite: 'cucko' },
  nubeTormenta: { vel: 0, invulnerable: true },
  clon:      { vel: 0, invulnerable: true },
  clonSmok:  { vel: 0 },   // Smok: clon quieto que ataca con su básico
  clonAzka: { vel: 130 },   // Azka: Sombras de sakura
  clonPippin: { vel: 0 },   // Pippin: Doble de oro (quieto)
  rataIkik: { vel: 150 },   // Ikik: rata de la pasiva (se mueve en su propio bucle)
  trampaZinro: { vel: 0, invulnerable: true },   // Zinro: trampa del Cazador maestro
  tela:      { vel: 0, invulnerable: true },
  orbeVida:  { vel: 0, invulnerable: true },
  circuloVida: { vel: 0, invulnerable: true },
  mina: { vel: 0, invulnerable: true },
  lanza: { vel: 0, invulnerable: true },
  arenaEstepa: { vel: 0, invulnerable: true },
  muroRoca: { vel: 0, invulnerable: true, grosor: 18 },
  almaErrante: { vel: 0, invulnerable: true },
  totemGaia: { vel: 0, invulnerable: true },
  enemigo:   { vel: 0 },
  jefeVolcan: { vel: 0 },   // Seba (13-11): jefe del centro del Volcán (lo mueve mapas.js)
};

// Distancias y radios en palabras para los textos (Seba 09-11: «corta, media, larga» en vez de números)
const DIST = (d) => d <= 110 ? 'muy corta' : d <= 200 ? 'corta' : d <= 320 ? 'media' : 'larga';
const RADIO = (r) => r <= 95 ? 'pequeño' : r <= 140 ? 'mediano' : 'grande';
const fmtN = (v) => { if (Number.isInteger(v)) return String(v); const c = Math.round(v * 100); return String(c % 10 === 5 || c % 10 === -5 ? c / 100 : Math.round(v * 10) / 10).replace('.', ','); };   // Seba (28-11, V11.8): 0,25 / 0,75 / 0,35 exactos (antes 0,3 / 0,8 / 0,4); el resto a 1 decimal

// Guía de apuntado de cada habilidad (lo que se dibuja al arrastrar el botón o con el mouse)
//   linea: dirección y alcance · punto: círculo donde cae · cono · propio: alrededor del héroe
// Status: efectos con nombre que se ven sobre el personaje y en tu panel (Seba 28-10:
// las fortalezas y resistencias se manejan como status, no como stats fijos).
const ESTADOS = [
  // Seba (31-10): las pasivas y transformaciones también muestran su estado (f2 = índice 18 del snapshot)
  { f2: 65536,   nombre: 'Nephilim: +25% de daño, velocidad de ataque, velocidad y vida; +10 de vida/s', glifo: 'nephilim', bueno: true },
  { f2: 131072,  nombre: 'Tótem sellado (Nephilim)', glifo: 'espiral', bueno: false },
  { f2: 33554432, nombre: 'Puños del fénix', glifo: 'punosFenix', bueno: true },
  { f3: 1, nombre: 'Encantado: camina hacia Vario', glifo: 'encanto', bueno: false },
  { f3: 2, nombre: 'Polvo de estrellas: +25% de velocidad y 25% menos de daño recibido', glifo: 'polvoEstrellas', bueno: true },
  { f3: 4, nombre: 'En el polvo de estrellas', glifo: 'polvoEstrellas', bueno: false },
  { f3: 8, nombre: 'Atrapado por la caja mágica', glifo: 'armario', bueno: false },
  { f3: 16, nombre: 'Acto final: acumulaciones de Vario', glifo: 'actoFinal', bueno: false },
  { f3: 64, nombre: 'Levantado por el Impacto rúnico', glifo: 'impactoRunico', bueno: false },
  { f3: 128, nombre: 'Vacío: cada runa golpea más fuerte', glifo: 'vacio', bueno: false },
  { f3: 256, nombre: 'Resonancia rúnica: +3% de velocidad y −3% de daño recibido por acumulación', glifo: 'resonancia', bueno: true },
  { f3: 16777216, nombre: 'Manto de sombras: +10% de velocidad por enemigo con poca vida', glifo: 'mantoSombras', bueno: true },
  { f3: 512, nombre: 'Onda rúnica: −25% de velocidad y +25% de daño de habilidades recibido', glifo: 'ondaRunica', bueno: false },
  { f3: 2048, nombre: 'Cargando Castigo', glifo: 'castigo', bueno: true },
  { f3: 16384, nombre: 'Pozo maldito: más daño de ataque', glifo: 'pozoMaldito', bueno: true },
  { f3: 32768, nombre: 'Quemadura verde: −10% de velocidad', glifo: 'chaos', bueno: false },
  { f3: 262144, nombre: 'Estocada: puedes volver al punto de partida', glifo: 'estocada', bueno: true },
  { f3: 524288, nombre: 'Sed de sangre: +6% de la vida máxima del enemigo; el 3.º golpe cura', glifo: 'sedSangre', bueno: true },
  { f3: 2097152, nombre: 'Danza carmesí: imparable, −30% de daño recibido', glifo: 'danzaCarmesi', bueno: true },
  { f3: 4194304, nombre: 'Gotas de sangre', glifo: 'gotasSangre', bueno: false },
  { f3: 65536, nombre: 'Mecha corta: escudo que explota a los 3 s', glifo: 'mechaCorta', bueno: true },
  { f3: 33554432, nombre: 'Abanicos al viento: ataques a distancia', glifo: 'abanicosViento', bueno: true },
  { f3: 67108864, nombre: 'Ojo del vendaval: imparable, −60% de daño recibido', glifo: 'ojoVendaval', bueno: true },
  { f3: 134217728, nombre: 'Flotar: +5% de velocidad', glifo: 'flotar', bueno: true },
  { f3: 1073741824, nombre: 'Eco de la montaña: canalizando', glifo: 'ecosMartillo', bueno: true },
  { f3: 536870912, nombre: 'Temple de enano: +5% de velocidad, daño y resistencia al control', glifo: 'templeEnano', bueno: true },
  { f3: 268435456, nombre: 'Frenado por los abanicos de Lei', glifo: 'abanicosViento', bueno: false },
  { f4: 2, nombre: 'Cartucho doble: el próximo escopetazo sale con 8 perdigones', glifo: 'cartuchoDoble', bueno: true },   // Seba (09-11)
  { f4: 1, nombre: 'Ascensión élfica: +40% de velocidad de ataque y +20% de velocidad', glifo: 'ascensionElfica', bueno: true },   // f3 está lleno: los estados nuevos van en f4 (índice 36)
  { f3: 131072, nombre: 'Lámpara de mina: +25% de velocidad y −25% de daño recibido', glifo: 'lamparaMina', bueno: true },
  { f2: 536870912, nombre: 'Espíritu del fénix: +40% de velocidad', glifo: 'espirituFenix', bueno: true },
  { f2: 262144,  nombre: 'Duelo del bosque: +5 de vida/s por aliado caído', glifo: 'dueloBosque', bueno: true },
  { f2: 524288,  nombre: 'Manto de sombras: −10% de daño recibido', glifo: 'mantoSombras', bueno: true },
  { f2: 1048576, nombre: 'Regeneración bestial: +7 de vida/s', glifo: 'corazonVerde', bueno: true },
  { f2: 2097152, nombre: 'Savia del bosque: +5 de vida/s', glifo: 'nube', bueno: true },
  { f2: 4194304, nombre: 'Paso sigiloso: +10% de velocidad', glifo: 'bota', bueno: true },
  { f2: 8388608, nombre: 'Furia del bosque: más velocidad', glifo: 'huellaTroll', bueno: true },
  { f2: 16777216, nombre: 'Último aliento: habilidades 25% más rápidas', glifo: 'corazonVerde', bueno: true },
  { f2: 67108864, nombre: 'Pacto de sangre: +5% de velocidad', glifo: 'selloShai', bueno: true },
  { bit: 1073741824, nombre: 'En el aire', glifo: 'jetpack', bueno: true },
  { bit: 134217728, nombre: 'Sobrecrecimiento', glifo: 'brote', bueno: true },
  { bit: 67108864, nombre: 'Escudo', glifo: 'escudoMusgo', bueno: true },
  { bit: 268435456, nombre: 'Echando raíces', glifo: 'brote', bueno: false },
  { bit: 1048576, nombre: 'Cucko', glifo: 'corona', bueno: true },
  { bit: 8388608, nombre: 'Invisible', glifo: 'humo', bueno: true },
  { bit: 33554432, nombre: 'En su tela', glifo: 'telarana', bueno: true },
  { bit: 4194304, nombre: 'Canalizando', glifo: 'sablazo', bueno: true },
  { bit: 131072, nombre: 'Encendiendo el jetpack', glifo: 'jetpack', bueno: true },
  { bit: 2097152, nombre: 'Ráfaga', glifo: 'manoRayo', bueno: true },
  { bit: 32768,  nombre: 'Carga eléctrica', glifo: 'rayo', bueno: true },
  { bit: 262144, nombre: 'Bendecido', glifo: 'solVida', bueno: true },
  { bit: 16384,  nombre: 'Fuga', glifo: 'bota', bueno: true },
  { bit: 8192,   nombre: 'Terremoto', glifo: 'roca', bueno: true },
  { bit: 4096,   nombre: 'Mayhem', glifo: 'remolinoBestia', bueno: true },
  { bit: 8,      nombre: 'Camuflado', glifo: 'nube', bueno: true },
  { bit: 2048,   nombre: 'Aturdido', glifo: 'rocaLanzada', bueno: false },
  { bit: 16777216, nombre: 'Envenenado', glifo: 'colmillos', bueno: false },
  { bit: 65536,  nombre: 'Marca de Lire: +5% de daño recibido', glifo: 'diana', bueno: false },
  { bit: 524288, nombre: 'Bomba pegada', glifo: 'bomba', bueno: false },
  { bit: 256,    nombre: 'Vulnerable', glifo: 'grito', bueno: false },
  { bit: 512,    nombre: 'Levantando la arena', glifo: 'llamaAzul', bueno: true },
  { bit: 128,    nombre: 'Decimar: inmune al control', glifo: 'decimar', bueno: true },
  { bit: 1024,   nombre: 'Fuego azul', glifo: 'llamaAzul', bueno: false },
  { bit: 64,     nombre: 'Silenciado', glifo: 'espiral', bueno: false },
  { bit: 4,      nombre: 'Maldito', glifo: 'calavera', bueno: false },
  { bit: 2,      nombre: 'Invulnerable', glifo: 'solVida', bueno: true },
  { bit: 32,     nombre: 'Lento', glifo: 'telarana', bueno: false },
  { bit: 16,     nombre: 'Quemado', glifo: 'llama', bueno: false },
];

const GUIAS = {
  lanzaPiedra: { tipo: 'linea', alcance: 220, ancho: 28 }, terremoto: { tipo: 'propio', r: 180 }, mayhem: { tipo: 'propio', r: 40 },
  torreta: { tipo: 'propio', r: 30 }, fuga: { tipo: 'propio', r: 30 }, tiroBosque: { tipo: 'linea', alcance: 440, ancho: 7 }, ascensionElfica: { tipo: 'propio', r: 40 },
  esqueletos: { tipo: 'propio', r: 50 }, maldicion: { tipo: 'propio', r: 187 }, golem: { tipo: 'propio', r: 50 },
  pulso: { tipo: 'punto', alcance: 420, r: 70 }, muro: { tipo: 'muro', alcance: 70, largo: 124 }, dragon: { tipo: 'propio', r: 50 },
  circulo: { tipo: 'propio', r: 108 },
  bombaPegajosa: { tipo: 'punto', alcance: 420, r: 40 }, jetpack: { tipo: 'linea', alcance: 320, ancho: 60 }, mina: { tipo: 'propio', r: 20 }, granBombazo: { tipo: 'punto', alcance: 420, r: 108 }, orbeVida: { tipo: 'linea', alcance: 360, ancho: 70 },
  trueno: { tipo: 'linea', alcance: 420, ancho: 20 }, sablazo: { tipo: 'linea', alcance: 220, ancho: 24 }, humo: { tipo: 'propio', r: 250 }, danza: { tipo: 'propio', r: 90 },
  atraparPresa: { tipo: 'linea', alcance: 400, ancho: 20 }, tejer: { tipo: 'propio', r: 162 }, mordida: { tipo: 'propio', r: 120 }, manosRayo: { tipo: 'linea', alcance: 420, ancho: 6 }, tormenta: { tipo: 'linea', alcance: 400, ancho: 180 }, bendicion: { tipo: 'propio', r: 200 },
  lanzaErrante: { tipo: 'linea', alcance: 380, ancho: 26 }, decimar: { tipo: 'propio', r: 110 }, llamaEstepa: { tipo: 'propio', r: 135 },
  mazazos: { tipo: 'propio', r: 110 }, escudoMusgo: { tipo: 'propio', r: 200 }, sobrecrecimiento: { tipo: 'propio', r: 130 },
  discoGaia: { tipo: 'linea', alcance: 300, ancho: 20 }, pasoCeleste: { tipo: 'linea', alcance: 300, ancho: 30 }, lluviaEstrellas: { tipo: 'linea', alcance: 480, ancho: 160 },
  estocada: { tipo: 'linea', alcance: 200, ancho: 16 }, sedSangre: { tipo: 'propio', r: 30 }, danzaCarmesi: { tipo: 'propio', r: 96 },
  mechaCorta: { tipo: 'propio', r: 110 }, lamparaMina: { tipo: 'propio', r: 140 }, torretaBrasas: { tipo: 'propio', r: 425 },
  castigo: { tipo: 'linea', alcance: 450, ancho: 24 }, pozoMaldito: { tipo: 'punto', alcance: 300, r: 90 }, chaos: { tipo: 'rumble', alcance: 600, largo: 366, r: 66 },
  impactoRunico: { tipo: 'punto', alcance: 300, r: 70 }, ondaRunica: { tipo: 'propio', r: 200 }, vacio: { tipo: 'punto', alcance: 380, r: 132 },
  encanto: { tipo: 'cono', alcance: 320, arco: 50 }, polvoEstrellas: { tipo: 'propio', r: 30 }, armario: { tipo: 'punto', alcance: 350, r: 94 },
  tajoKiro: { tipo: 'linea', alcance: 128, ancho: 34 }, pozoArena: { tipo: 'propio', r: 126 }, tormentaArena: { tipo: 'propio', r: 30 },
  cargaGolagore: { tipo: 'linea', alcance: 370, ancho: 40 }, hachazoGolagore: { tipo: 'punto', alcance: 220, r: 90 }, fortalezaGolagore: { tipo: 'propio', r: 150 },
  munecoVudu: { tipo: 'punto', alcance: 400, r: 70 }, calacaBambaa: { tipo: 'linea', alcance: 300, ancho: 24 }, ancestroOlvidado: { tipo: 'propio', r: 352 },
  hundidoSmok: { tipo: 'propio', r: 90 }, esferaSmok: { tipo: 'punto', alcance: 280, r: 45 }, ocasoSmok: { tipo: 'propio', r: 160 },
  estocadaRin: { tipo: 'linea', alcance: 209, ancho: 34 }, trapRin: { tipo: 'linea', alcance: 240, ancho: 24 }, danzaRin: { tipo: 'propio', r: 70 },
  voleaZinro: { tipo: 'linea', alcance: 420, ancho: 16 }, halconZinro: { tipo: 'punto', alcance: 450, r: 320 }, trampasZinro: { tipo: 'propio', r: 31 },
  blastXerxius: { tipo: 'punto', alcance: 380, r: 81 }, enredoXerxius: { tipo: 'punto', alcance: 380, r: 80 }, naturaXerxius: { tipo: 'linea', alcance: 900, ancho: 126 },
  sacrificioOm: { tipo: 'propio', r: 176 }, totemOm: { tipo: 'punto', alcance: 144, r: 30 }, murallaOm: { tipo: 'linea', alcance: 355, ancho: 132 },
  nubeJuice: { tipo: 'propio', r: 55 }, frascosJuice: { tipo: 'propio', r: 330 }, dardoJuice: { tipo: 'linea', alcance: 500, ancho: 20 },
  rodadaZeek: { tipo: 'linea', alcance: 190, ancho: 28 }, columnasZeek: { tipo: 'linea', alcance: 235, ancho: 74 }, alientoZeek: { tipo: 'linea', alcance: 260, ancho: 60 },
  truequeNymora: { tipo: 'linea', alcance: 400, ancho: 20 }, unionNymora: { tipo: 'propio', r: 193 }, muroNymora: { tipo: 'linea', alcance: 100, ancho: 220 },
  rodadaMiller: { tipo: 'linea', alcance: 130, ancho: 24 }, granadaMiller: { tipo: 'punto', alcance: 200, r: 75 }, disparosMiller: { tipo: 'cono', alcance: 360, arco: 36 },
  orbeHamsa: { tipo: 'linea', alcance: 336, ancho: 40 }, rayoHamsa: { tipo: 'linea', alcance: 900, ancho: 30 }, impulsoHamsa: { tipo: 'propio', r: 30 },
  avanceReuk: { tipo: 'linea', alcance: 150, ancho: 60 }, parryReuk: { tipo: 'linea', alcance: 90, ancho: 24 }, sentenciaReuk: { tipo: 'propio', r: 105 }, corteReuk: { tipo: 'cono', alcance: 230, arco: 25 },   // Seba r2: el apuntado ya muestra el cono de 25°
  martilloIkik: { tipo: 'linea', alcance: 200, ancho: 34 }, tunelIkik: { tipo: 'linea', alcance: 300, ancho: 24 }, marcasIkik: { tipo: 'propio', r: 24 }, saltoIkik: { tipo: 'linea', alcance: 110, ancho: 40 },
  escudoArkion: { tipo: 'propio', r: 30 }, corrupcionArkion: { tipo: 'propio', r: 158 }, ondaArkion: { tipo: 'propio', r: 230 },
  tragoTon: { tipo: 'propio', r: 95 }, barrilTon: { tipo: 'linea', alcance: 288, ancho: 40 }, botellasTon: { tipo: 'propio', r: 450 },
  iaiAzka: { tipo: 'linea', alcance: 220, ancho: 27 }, clonesAzka: { tipo: 'propio', r: 24 }, petalosAzka: { tipo: 'propio', r: 264 },
  bolsaPippin: { tipo: 'punto', alcance: 300, r: 55 }, clonPippin: { tipo: 'propio', r: 20 }, nuggetPippin: { tipo: 'punto', alcance: 380, r: 110 },
  giroHazak: { tipo: 'propio', r: 70 }, furiaHazak: { tipo: 'propio', r: 24 }, cimitarrasHazak: { tipo: 'linea', alcance: 520, ancho: 84 },
  estrellasEliza: { tipo: 'punto', alcance: 173, r: 40 }, bumeranEliza: { tipo: 'linea', alcance: 1040, ancho: 44 }, nocheEliza: { tipo: 'propio', r: 160 },
  saltoArgus: { tipo: 'linea', alcance: 150, ancho: 20 }, rayoArgus: { tipo: 'linea', alcance: 400, ancho: 14 }, bolaArgus: { tipo: 'propio', r: 24 },
  energiaKaio: { tipo: 'propio', r: 85 }, golpesKaio: { tipo: 'propio', r: 30 }, koKaio: { tipo: 'punto', alcance: 92, r: 45 },
  misilesBipper: { tipo: 'propio', r: 30 }, antenaBipper: { tipo: 'propio', r: 130 }, robotBipper: { tipo: 'linea', alcance: 180, ancho: 40 },
  rafagaAnn: { tipo: 'linea', alcance: 126, ancho: 40 }, paraguasAnn: { tipo: 'linea', alcance: 40, ancho: 50 }, tormentaAnn: { tipo: 'punto', alcance: 420, r: 77 },
  olaOra: { tipo: 'punto', alcance: 280, r: 24 }, olaOraLinea: { tipo: 'linea', alcance: 300, ancho: 110 }, burbujaOra: { tipo: 'punto', alcance: 300, r: 100 }, geiserOra: { tipo: 'propio', r: 200 },
  cargaLegios: { tipo: 'propio', r: 30 }, escudoJuramento: { tipo: 'propio', r: 110 }, porElRey: { tipo: 'propio', r: 180 },
  manoInfierno: { tipo: 'linea', alcance: 280, ancho: 90 }, pozoSangre: { tipo: 'punto', alcance: 280, r: 110 }, festinSangre: { tipo: 'propio', r: 150 },
  giroMartillo: { tipo: 'propio', r: 90 }, muroAldor: { tipo: 'muro', alcance: 163, largo: 160 }, ecosMartillo: { tipo: 'linea', alcance: 380, ancho: 140 },
  abanicosCruzados: { tipo: 'linea', alcance: 308, ancho: 60, variable: true }, abanicosViento: { tipo: 'propio', r: 300 }, ojoVendaval: { tipo: 'propio', r: 150 }, ojoVendavalRueda: { tipo: 'punto', alcance: 150, r: 60 },
  punosFenix: { tipo: 'propio', r: 110 }, patadaFenix: { tipo: 'linea', alcance: 286, ancho: 24 }, espirituFenix: { tipo: 'propio', r: 120 },
  embate: { tipo: 'cono', alcance: 85, arco: 90 }, totemGaia: { tipo: 'propio', r: 90 }, nephilim: { tipo: 'linea', alcance: 380, ancho: 20 },
  almaErrante: { tipo: 'linea', alcance: 600, ancho: 28 }, siega: { tipo: 'cono', alcance: 80, arco: 180 }, pozoMaldad: { tipo: 'punto', alcance: 300, r: 100 },
  saltoJuicio: { tipo: 'punto', alcance: 137, r: 45 }, mantoLuz: { tipo: 'propio', r: 30 }, secretoTemplario: { tipo: 'propio', r: 137 },
  fisura: { tipo: 'linea', alcance: 320, ancho: 40 }, grillete: { tipo: 'linea', alcance: 380, ancho: 22 }, erupcion: { tipo: 'propio', r: 300 },
};

// ---------------------------------------------------------------------
// RITMO GLOBAL (Seba 28-10: "todo va muy rápido, que las decisiones pesen más").
// Se aplica una sola vez sobre los números de arriba, así las fichas muestran los valores reales.
const RITMO = {
  // Seba (28-10, 2ª vez): movimiento y todo lo que vuela un 10% más lento. La recarga de los ataques y de las habilidades no cambia.
  movimiento: 0.765,  // héroes e invocaciones: -15% y luego -10%
  proyectil: 0.675,   // proyectiles: -25% y luego -10%; las parábolas tardan más en caer
  recarga: 1.25,      // cargas del ataque: +25% (Seba: no tocar más)
  enfriamiento: 1.2,  // habilidades 1 y 2: 20% más de enfriamiento
};
for (const h of Object.values(HEROES)) {
  h.velocidad = Math.round(h.velocidad * RITMO.movimiento);
  h.recarga = Math.round(h.recarga * RITMO.recarga * 100) / 100;
  h.ultiCarga = Math.round(h.ultiCarga * CONFIG.ULTI_REQUISITO);
  if (h.ataque.vuelo) h.ataque.vuelo = Math.round(h.ataque.vuelo / RITMO.proyectil * 100) / 100;
}
for (const hb of Object.values(HABILIDADES)) {
  if (!hb.ulti && hb.cd && !hb.cdFijo) hb.cd = Math.round(hb.cd * RITMO.enfriamiento * 10) / 10;   // cdFijo: Seba fijó la recarga exacta
  if (hb.vuelo) hb.vuelo = Math.round(hb.vuelo / RITMO.proyectil * 100) / 100;
}
for (const u of Object.values(UNIDADES)) if (u.vel) u.vel = Math.round(u.vel * RITMO.movimiento);
// ---------------------------------------------------------------------
// PARCHE 09-11 (Seba): se aplica sobre los valores ya en juego (después del RITMO), en segundos reales.
HABILIDADES.escudoMusgo.cd += 4;   // Trelgon: Escudo de musgo +4 s
HABILIDADES.mantoLuz.cd -= 2;      // Shai: Manto de luz −2 s
// Generales (al final, sobre los demás cambios): +0,2 s a la recarga de todos los ataques básicos y +1 s a todas las recargas, ultis incluidas
for (const h of Object.values(HEROES)) h.recarga = Math.round((h.recarga + 0.2) * 100) / 100;
for (const hb of Object.values(HABILIDADES)) if (hb.cd) hb.cd = Math.round((hb.cd + 1) * 10) / 10;
// PARCHE 24-11 (Seba, V10.3): sobre los valores ya en juego
HEROES.beast.vida -= 5; HABILIDADES.mayhem.cd += 10;   // Su'rulfar: 430 → 425; Mayhem 41 → 51 s
HEROES.ann.velocidad = 123;   // Ann: 126 → 123
HABILIDADES.tormentaAnn.ancho = Math.round(HABILIDADES.tormentaAnn.ancho * 1.1 * 10) / 10;   // Ann: disparo final 10% más grande
HEROES.xerxius.velocidad = 108; HEROES.xerxius.dano -= 1;   // Xerxius: 110 → 108; daño 26 → 25
HABILIDADES.blastXerxius.canal = Math.round((HABILIDADES.blastXerxius.canal + 0.3) * 100) / 100;   // Xerxius: +0,3 s antes de estallar
HABILIDADES.blastXerxius.radio = Math.round(HABILIDADES.blastXerxius.radio * 0.95);   // radio −5%
HABILIDADES.blastXerxius.cd = Math.round((HABILIDADES.blastXerxius.cd + 0.5) * 10) / 10;   // recarga +0,5 s
HEROES.vatrius.dano += 1;   // Vatrius: daño +1
HEROES.lei.dano -= 2;       // Lei: daño −2
for (const k of HEROES.bambaa.habs) HABILIDADES[k].cd = Math.round((HABILIDADES[k].cd + 1) * 10) / 10;   // Bambaa: +1 s a todas
HABILIDADES.fuga.n1.dur = HABILIDADES.fuga.n2.dur = 3.5;   // Lire: Fuga 3 → 3,5 s
HABILIDADES.burbujaOra.canal = 1; HABILIDADES.burbujaOra.dur = 4;   // Ora: burbuja lista en 1 s y dura 4 s
// PARCHE 25-11 (Seba, V10.5)
HEROES.bipper.velocidad = 106;   // Seba (25-11, V10.9): 109 → 106. Bipper: velocidad en el robot (a pie no cambia)
HABILIDADES.misilesBipper.recargaAcierto = 1;   // si los 2 cohetes alcanzan a su objetivo, la recarga baja a 1 s
PASIVAS.dosVidasBipper.desc = 'Peleas montado en el robot (' + HEROES.bipper.vida + ' de vida). Si se rompe, sigues a pie (' + HEROES.bipper.mago.vida + ' de vida): más chico y rápido, atacas con ráfagas de chispas a distancia y solo puedes usar la ulti. Con ' + HABILIDADES.robotBipper.golpesVolver + ' chispas acertadas a héroes, la ulti recupera el robot.';   // V10.7: redacción simple (valores al día)
PASIVAS.templeEnano.desc = 'Cada 100 de daño que recibes (sin contar escudos) llena tu medidor. Lleno, durante 3 s ganas +5% de velocidad, +5% de daño y 5% de resistencia al control; luego se recarga 5 s. Además, cada 4.º básico que golpea empuja al enemigo (no puede moverse mientras vuela y se le cortan las canalizaciones); si choca contra el borde o un muro, recibe 40 de daño y queda aturdido 1 s.';   // V10.7: redacción simple (valores al día)
// Seba (25-11, V11.1)
HABILIDADES.blastXerxius.canal = Math.round((HABILIDADES.blastXerxius.canal - 0.2) * 100) / 100;   // Xerxius: −0,2 s antes de estallar (1,05 → 0,85)
HABILIDADES.robotBipper.piezaVuela = Math.round(HABILIDADES.robotBipper.piezaVuela * 1.33);   // Bipper: piezas 33% más lejos del centro (61 → 81)

// =====================================================================
//  PARCHE 28-11 (Seba, V11.7) — parche grande
// =====================================================================
HABILIDADES.koKaio.canal = 1;                                          // Kaio: Gancho K.O. canaliza 1 s (antes 1,25)
HABILIDADES.discoGaia.n1.danos = [40, 80, 120];                        // Gaia: Disco 50/100/125 → 40/80/120
HABILIDADES.discoGaia.n1.aturde = [0.75, 1, 1.25];                     //       aturde 1/1,5/2 → 0,75/1/1,25 s
HABILIDADES.saltoArgus.cargas = 1; HABILIDADES.saltoArgus.max = 1;     // Argus: Salto rúnico con 1 sola carga
PASIVAS.regenBestial.regen = 7;                                        // Beast: regenera 7 por segundo (antes 10)
PASIVAS.regenBestial.desc = 'Si no recibes daño en 3 s, regeneras 7 de vida por segundo.';
HABILIDADES.bolsaPippin.cd = 9;                                        // Pippin: Bolsa recarga 9 s (antes 8)
HABILIDADES.misilesBipper.recargaAcierto = 1.5;                        // Bipper: si los dos misiles aciertan, recarga 1,5 s (antes 1)
HABILIDADES.misilesBipper.cura = 0;                                    //         ya no cura al matar
HABILIDADES.hundidoSmok.dur = 2.5;                                     // Smok: Hundido hasta 2,5 s (antes 4)
HABILIDADES.armario.cd = 66;                                           // Vario: Caja mágica recarga 66 s (antes 71)
HABILIDADES.armario.n1.dur = 4.5; HABILIDADES.armario.n2.dur = 4.5;    //        dura 4,5 s (antes 4)
HEROES.vatrius.dano += 1;                                              // Vatrius: básico +1
HABILIDADES.sedSangre.n1.pct = 0.06; HABILIDADES.sedSangre.n2.pct = 0.06;   // Vatrius: Sed de sangre 6% de la vida MÁXIMA (antes 5% de la actual)
HABILIDADES.saltoJuicio.n1.dano = 90;                                  // Shai: Salto del juicio 90 (antes 85)
PASIVAS.furiaBosque.pct = 0.05;                                        // Trelgon: +5% de velocidad por enemigo cerca (antes 3%)
PASIVAS.furiaBosque.desc = '+5% de velocidad por cada héroe enemigo a distancia media o menos (máximo +30%).';
HABILIDADES.sobrecrecimiento.n1.raiz = 1.5; HABILIDADES.sobrecrecimiento.n2.raiz = 1.5;   // Trelgon: raíces a los 1,5 s a su lado (antes 2)
HABILIDADES.estrellasEliza.cd = 11;                                    // Eliza: Lluvia de estrellas recarga 11 s (antes 9)
HABILIDADES.ecosMartillo.aturde = 1;                                   // Aldor: cada eco aturde 1 s
HABILIDADES.almaErrante.ventanaTp = 2;                                // Tenebris: 2 s para teletransportarse a la espalda del maldito
HABILIDADES.tejer.cargasTela = 2; HABILIDADES.tejer.sepTela = 1.5;      // Arácnida: 2 telas, vuelven de a una; separadas al menos 1,5 telas
// Textos del parche 28-11 (decimales con coma; hasta 2 decimales donde hace falta)
{
  const D = HABILIDADES.discoGaia;
  D.desc = (n) => `Lanzas un disco que rebota al azar entre enemigos cercanos: ${n.danos[0]} de daño y ${fmtN(n.aturde[0])} s de aturdimiento al primero, ${n.danos[1]} y ${fmtN(n.aturde[1])} s al segundo, ${n.danos[2]} y ${fmtN(n.aturde[2])} s al último. No repite al mismo seguido; rebota también en invocaciones e ignora las torretas.`;
  HABILIDADES.saltoArgus.desc = () => `Desapareces y apareces a distancia ${DIST(HABILIDADES.saltoArgus.dist)} más adelante, hacia donde te mueves (atraviesa muros). Al aparecer sueltas ${HABILIDADES.saltoArgus.runas} runas en todas las direcciones: ${HABILIDADES.saltoArgus.dano} de daño cada una.`;
  HABILIDADES.misilesBipper.desc = () => { const H = HABILIDADES.misilesBipper; return `Lanzas ${H.misiles} misiles que persiguen a enemigos distintos sin límite de alcance: ${H.dano} de daño cada uno. Si los dos aciertan, la recarga baja a ${fmtN(H.recargaAcierto)} s. Solo con el robot.`; };
  const sedOld = HABILIDADES.sedSangre;
  sedOld.desc = (n) => `Tus próximos ${sedOld.golpes} ataques básicos (en ${sedOld.dur} s) hacen +${Math.round(n.pct * 100)}% de la vida máxima del enemigo como daño extra. El tercero te cura lo mismo que el daño que hace.`;
  const hs = HABILIDADES.hundidoSmok, hundOld = hs.desc;
  hs.desc = (n) => hundOld(n).replace(/hasta [\d.,]+ s/, `hasta ${fmtN(hs.dur)} s`);
  const oc = HABILIDADES.ocasoSmok, ocOld = oc.desc;
  oc.desc = (n) => ocOld(n).replace(/ y reciben \d+ de daño por segundo \(\d+ si estás cerca\)\./, `. Los que están cerca de ti reciben ${n.dpsCerca} de daño por segundo; los demás, ninguno.`);
  const al = HABILIDADES.almaErrante, alOld = al.desc;
  al.desc = (n) => alOld(n) + ` Si alcanza a un enemigo, durante ${al.ventanaTp} s puedes volver a apretar para aparecer a su espalda.`;
  const tj = HABILIDADES.tejer, tjOld = tj.desc;
  tj.desc = (n) => tjOld(n).replace('(solo una a la vez)', `(${tj.cargasTela} cargas, que vuelven de a una cada ${tj.cd} s; hasta ${tj.cargasTela} telas a la vez, sin tocarse)`);
  const dc = HABILIDADES.decimar, dcOld = dc.desc;
  dc.desc = (n) => dcOld(n).replace('Puedes moverte, pero no atacar.', 'Puedes moverte y usar tus otras habilidades, pero no atacar.');
  const ec = HABILIDADES.ecosMartillo, ecOld = ec.desc;
  ec.desc = (n) => ecOld(n).replace(`${n.dano} de daño y `, `${n.dano} de daño, ${ec.aturde} s aturdidos y `);
  const sc = HABILIDADES.sobrecrecimiento, scOld = sc.desc;
  sc.desc = (n) => scOld(n).replace(/más de [\d.,]+ s a tu lado/, `más de ${fmtN(n.raiz)} s a tu lado`);
}
// =====================================================================
//  TEXTOS V11.8 (Seba 28-11): redacción en segunda persona, sin descripciones visuales, decimales con coma
// =====================================================================
{
  const H = HABILIDADES, P = PASIVAS;
  const quita = (k, ...partes) => { const o = H[k] || P[k], v = o.desc; o.desc = (n) => partes.reduce((t, [a, b]) => t.replace(a, b), typeof v === 'function' ? v(n) : v); };
  // Hazak
  P.estallidoHazak.desc = `Al morir estallas: ${P.estallidoHazak.dano} de daño a los enemigos a tu alrededor (radio pequeño).`;
  H.giroHazak.desc = () => { const h = H.giroHazak; return `Giras con tus cimitarras ${fmtN(h.dur)} s: ${h.dano} de daño cada ${fmtN(h.cada)} s a tu alrededor. Cada golpe a un enemigo alarga el giro ${fmtN(h.extiende)} s (hasta +${fmtN(h.maxExtra)} s). Puedes moverte, pero no atacar.`; };
  H.furiaHazak.desc = () => { const h = H.furiaHazak; return `Dañar a héroes enemigos llena tu furia (${h.medidor}). Con la furia llena, actívala: por ${fmtN(h.dur)} s no puedes bajar de 1 de vida. Si pasas ${fmtN(h.espera)} s sin dañar, la furia baja.`; };
  H.cimitarrasHazak.desc = () => { const h = H.cimitarrasHazak; return `Lanzas tus dos cimitarras en paralelo: llegan a distancia larga (o un poco más allá del primer héroe que tocan) y vuelven a ti. Cada una hace ${h.dano} de daño y ejecuta a quien quede bajo el ${Math.round(h.ejecuta * 100)}% de vida. Cada ejecución baja ${fmtN(h.bajaCd)} s la recarga y llena tu furia.`; };
  // Pippin
  P.monedasPippin.desc = `Tus habilidades marcan a los enemigos. Un marcado que recibe tu daño suelta 1 moneda (una vez cada ${P.monedasPippin.cada} s por enemigo), y también si muere marcado. Las monedas duran ${P.monedasPippin.dura} s en el suelo; recógelas pasando por encima: cada una suma +1 de daño a tus básicos y habilidades. Al morir las pierdes todas.`;
  H.bolsaPippin.desc = () => { const h = H.bolsaPippin; return `Lanzas una bolsa de monedas en parábola: ${h.dano} de daño en un área y marca a los enemigos. A los ya marcados les hace +${h.extra}, los aturde ${fmtN(h.aturde)} s y les saca 1 moneda. Tienes 2 bolsas: la 2.ª se habilita ${fmtN(h.entre)} s después de la 1.ª, y la recarga de ${fmtN(h.cd)} s corre desde la 1.ª.`; };
  H.clonPippin.desc = () => { const h = H.clonPippin; return `Tras ${fmtN(h.espera)} s dejas una copia tuya y te vuelves invisible ${fmtN(h.invis)} s. La copia (${h.vida} de vida, ${fmtN(h.dur)} s) se va volviendo de oro: quien la destruya recibe ${h.castigo} de daño y queda ${fmtN(h.aturde)} s convertido en oro, sin poder actuar.`; };
  H.nuggetPippin.desc = () => { const h = H.nuggetPippin; return `Canalizas ${fmtN(h.canal)} s y lanzas una pepita de oro: todo lo que esté en el área (también tú, tus aliados, invocaciones y torretas) queda ${fmtN(h.para)} s convertido en oro, sin poder actuar. Al terminar, los enemigos reciben ${h.dano} de daño, +${h.porMoneda} por cada moneda que tengas.`; };
  // Argus
  H.bolaArgus.desc = () => { const h = H.bolaArgus; return `Te conviertes en una bola de energía que sale hacia donde mueves el joystick y se dirige con él: muy rápida y sin recibir daño ni control. Gasta maná mientras vuela (barra de ${h.mana}; se llena sola a +${h.regen} por segundo cuando no la usas). Vuelve a apretar para salir; si se acaba el maná, sales solo. Cada vez que atraviesas a un enemigo le haces ${h.danoBase} de daño, +${h.danoSuma} por cada ${fmtN(h.danoCada)} s que llevas volando. Si te aturden o silencian fuera de la bola, pierdes todo el maná y la ulti queda en recarga ${fmtN(h.bloqueo)} s.`; };
  quita('rayoArgus', [/lanzas un rayo eléctrico que sale hacia el héroe enemigo más cercano y luego giras con el joystick de movimiento: /, 'lanzas un rayo hacia el héroe enemigo más cercano; luego lo giras con el joystick de movimiento. Hace '], [/al primer enemigo que toca\./, 'al primer enemigo que toca (los muros lo cortan).']);
  // Om
  H.sacrificioOm.desc = () => { const h = H.sacrificioOm; return `Actívalo o desactívalo cuando quieras. Mientras está activo, cada ${fmtN(h.cada)} s pierdes el ${Math.round(h.pct * 100)}% de tu vida actual y cada aliado cerca de ti (radio mediano) se cura esa misma cantidad.`; };
  H.totemOm.desc = () => { const h = H.totemOm; return `Plantas un tótem que gira por ${fmtN(h.dur)} s y bloquea el paso como un muro. Cada ${fmtN(h.cada)} s dispara 4 bolas de fuego en distintas direcciones: ${h.dano} de daño cada una.`; };
  H.murallaOm.desc = () => { const h = H.murallaOm; return `Abres una fisura hacia adelante que aturde ${fmtN(h.aturde)} s a los enemigos que alcanza. A los ${fmtN(h.espera)} s se levantan murallas a ambos lados y al fondo, formando un pasillo cerrado por ${fmtN(h.dur)} s. Desde la muralla del fondo salen ${h.disparos} bolas de fuego por el pasillo: ${h.dano} de daño cada una.`; };
  // Eliza
  P.estrelladaEliza.desc = `Cada ${P.estrelladaEliza.cada} ataques básicos que aciertan, el siguiente que acierta hace caer una estrella en ese lugar ${fmtN(P.estrelladaEliza.demora)} s después: ${P.estrelladaEliza.dano} de daño en un área pequeña (puede fallar si el enemigo se mueve).`;
  H.estrellasEliza.desc = () => { const h = H.estrellasEliza; return `Haces caer ${h.n} estrellas en fila hacia donde apuntas. Cada una hace ${h.dano} de daño, y cada estrella más que golpea al mismo enemigo hace +${h.extra} (${h.dano}, ${h.dano + h.extra}, ${h.dano + 2 * h.extra}).`; };
  H.bumeranEliza.desc = () => { const h = H.bumeranEliza; return `Lanzas un bumerán que cruza todo el mapa y desaparece al salir. Crece mientras viaja. Aturde y daña a todos los enemigos que atraviesa: cerca de ti, ${fmtN(h.aturdeIni)} s y ${h.danoIni} de daño; cuanto más lejos llega, más fuerte, hasta ${fmtN(h.aturdeFin)} s y ${h.danoFin} al otro lado del mapa. Los muros lo frenan.`; };
  quita('nocheEliza', [/\(radio \d+\)/, '(radio mediano)']);
  // Limpieza de descripciones visuales y redacción
  quita('terremoto', [' (alternan entre los cuatro lados y las diagonales)', '']);
  quita('bendicion', [' La Siega lo rompe.', '']);
  quita('granBombazo', [/ El último segundo aparece un «!» en el centro\./, '']);
  quita('manosRayo', [', como metralleta,', '']);
  quita('sedArcana', [' La barra bajo tus pies muestra cuánto llevas.', '']);
  quita('patadaFenix', [', y una marca en el suelo muestra dónde caerás', '']);
  quita('nephilim', ['creces, dejas la halabarda y peleas a puños, ', '']);
  quita('robotBipper', [/Saltas del robot y camina (\d+) pasos hacia adelante\. Tras ([\d,]+) s explota:/, 'Saltas del robot: este camina $1 pasos hacia adelante y, tras $2 s, explota:']);
  quita('tormentaAnn', [' bajo tu paraguas, con una lluvia debajo:', '; mientras vuelas, cae una lluvia debajo de ti:']);
}

// Azka (Seba 28-11): dónde cae cada pétalo del Campo de pétalos (lo usan sim y render; mismo resultado en los dos)
function petaloAzka(id, i, r, edad = 0) {
  const h1 = Math.sin(id * 12.9898 + i * 78.233) * 43758.5453, h2 = Math.sin(id * 39.346 + i * 11.135) * 24634.6345;
  const u = h1 - Math.floor(h1), v = h2 - Math.floor(h2), ang = (i + u * 0.8) / HABILIDADES.petalosAzka.cant * Math.PI * 2, d = (0.25 + 0.72 * Math.sqrt(v)) * r;
  // Seba (28-11, V12.0): vuelan como si soplara viento dentro — giran en remolino a ritmos distintos, con ráfagas y vaivén irregular (mismo resultado en sim y render)
  const s = id * 0.37 + i * 1.91, a = ang + edad * (0.35 + 0.3 * Math.sin(s)) + 0.4 * Math.sin(edad * 1.7 + s * 3) + 0.2 * Math.sin(edad * 3.1 + s);
  const k = Math.max(0.15, Math.min(0.95, d / r + 0.14 * Math.sin(edad * 2.3 + s * 5) + 0.07 * Math.sin(edad * 5.3 + s)));
  return [Math.cos(a) * k * r, Math.sin(a) * k * r * 0.9];
}
HABILIDADES.petalosAzka.dur += 1;   // Azka (Seba 28-11, V12.0): Campo de pétalos dura 1 s más (6 → 7)
// Textos de Azka (V12.0): decimales con coma, segunda persona y pétalos que vuelan
{
  const coma = (t) => t.replace(/(\d)\.(\d)/g, '$1,$2');
  for (const k of ['iaiAzka', 'clonesAzka']) { const o = HABILIDADES[k], v = o.desc; o.desc = (n) => coma(v(n)); }
  const pz = HABILIDADES.petalosAzka;
  pz.desc = () => `Levantas ${pz.cant} pétalos que vuelan a tu alrededor, llevados por el viento, durante ${fmtN(pz.dur)} s. Al enemigo que toca uno, una ilusión tuya le da un sablazo: ${pz.dano} de daño. Dentro del campo vas ${Math.round(pz.vel * 100)}% más rápido.`;
  PASIVAS.desenvaineAzka.desc = 'Corres con la katana envainada. Tu primer golpe después de ' + fmtN(PASIVAS.desenvaineAzka.espera) + ' s sin atacar sale de un desenvaine y hace +25% de daño.';
}
// Textos de Juice y Zeek (V12.2): segunda persona, coma decimal, sin descripciones visuales, distancias en palabras
{
  const coma = (t) => t.replace(/(\d)\.(\d)/g, '$1,$2');
  PASIVAS.toxinaJuice.desc = 'Los enemigos que pasan 2 s bajo tus habilidades (nube, pozos o dardo) quedan intoxicados 3 s: 1 de daño cada 0,1 s.';
  const wrap = (k, ...rep) => { const o = HABILIDADES[k], v = o.desc; o.desc = (n) => rep.reduce((t, [a, b]) => t.replace(a, b), coma(v(n))); };
  wrap('nubeJuice', ['nube de gas verde', 'nube de gas']);
  wrap('frascosJuice', ['Lanza un frasco', 'Lanzas un frasco'], [/a \d+ o menos/, 'a distancia media o menos']);
  wrap('dardoJuice', ['Lanza un dardo', 'Lanzas un dardo'], [/a \d+ o menos de un envenenado/, 'cerca de un envenenado'], ['17 de daño por s', '17 de daño por segundo']);
  wrap('rodadaZeek', ['Te enrollas en fuego y ruedas 190', 'Ruedas envuelto en fuego a distancia media']);
  wrap('columnasZeek', ['(20 por s)', '(20 de daño por segundo)']);
  wrap('alientoZeek', ['reciben 10 por s durante', 'reciben 10 de daño por segundo durante']);
}
// =====================================================================
//  PARCHE 01-12 (Seba, V12.3)
// =====================================================================
HABILIDADES.rayoArgus.alcance = Math.round(HABILIDADES.rayoArgus.alcance * 1.15);   // Argus: Rayo rúnico 400 → 460
HABILIDADES.rayoArgus.danoIni = 10; HABILIDADES.rayoArgus.iniCd = 5;               //        10 al tocar a cada enemigo (una vez por activación, 5 s por enemigo)
{ const R = HABILIDADES.rayoArgus;
  R.desc = () => `Te quedas quieto y lanzas un rayo de alcance largo hacia el héroe enemigo más cercano; luego lo giras con el joystick de movimiento. Atraviesa a los enemigos (los muros lo cortan): a cada uno le hace ${R.danoIni} de daño al tocarlo (una vez por activación y como mucho cada ${R.iniCd} s por enemigo) y ${Math.round(R.dano / R.cada)} de daño por segundo mientras sigue dentro. Gasta ${fmtN(R.manaSeg)} de maná por segundo y dura mientras tengas maná (mínimo ${R.minimo} para lanzarlo). Vuelve a apretar para cortarlo. Un aturdimiento o un silencio lo cortan.`; }
{ const T = HABILIDADES.trampasZinro, v = T.desc;
  T.desc = (n) => v(n).replace(' (si ya está atrapado, solo el daño).', ' y queda a tierra: no puede usar saltos, cargas, embestidas ni teletransportes, y si estaba en medio de uno se corta (si ya está atrapado, solo el daño).'); }
// Redacción (V12.3): «tajo» → «corte» en todos los textos que ve el jugador (nombres, habilidades, pasivas y biografías)
{
  const corte = (t) => typeof t === 'string' ? t.replace(/\btajos\b/g, 'cortes').replace(/\bTajos\b/g, 'Cortes').replace(/\btajo\b/g, 'corte').replace(/\bTajo\b/g, 'Corte') : t;
  const envolver = (o) => { if (!o) return; if (typeof o.nombre === 'string') o.nombre = corte(o.nombre); const v = o.desc; if (typeof v === 'function') o.desc = (...a) => corte(v(...a)); else if (typeof v === 'string') o.desc = corte(v); };
  for (const o of Object.values(HABILIDADES)) envolver(o);
  for (const o of Object.values(PASIVAS)) envolver(o);
  for (const o of Object.values(HEROES)) envolver(o);
}
// Textos de Nymora (V12.5)
{
  const coma = (t) => t.replace(/(\d)\.(\d)/g, '$1,$2');
  const wrap = (k, ...rep) => { const o = HABILIDADES[k], v = o.desc; o.desc = (n) => rep.reduce((t, [a, b]) => t.replace(a, b), coma(v(n))); };
  wrap('truequeNymora', ['Lanzas un hechizo del bosque. Cambias', 'Lanzas un hechizo en línea: cambias']);
  wrap('unionNymora', ['20 de daño por s', '20 de daño por segundo'], [/de curación por s\b/, 'de curación por segundo'], ['Te unes al héroe más cercano', 'Te unes al héroe más cercano a distancia ' + DIST(HABILIDADES.unionNymora.busca)]);
  wrap('muroNymora', ['un muro de energía de ', 'un muro que dura '], [' s frente a ti.', ' s frente a ti.'], ['frena todos los proyectiles, incluso los de ultis.', 'frena todos los proyectiles y habilidades, incluso los de ultis: nada daña ni cura a través de él (salvo las áreas que lo tocan).']);
}
// Nymora (Seba 01-12, V12.7): Muro de los antiguos dibujado al caminar
HABILIDADES.muroNymora.tinta = 1.5;   // tinta = 1,5 × el largo del muro anterior (220 → 330)
HABILIDADES.muroNymora.tramo = 22;    // largo de cada tramo
HABILIDADES.muroNymora.trazo = 4;     // segundos para dibujarlo
{ const M = HABILIDADES.muroNymora;
  M.desc = () => `Durante ${fmtN(M.trazo)} s dejas un muro detrás de ti a medida que caminas, hasta que se te acaba la tinta (un largo de distancia ${DIST(M.largo * M.tinta)}; vuelve a apretar para terminarlo antes). El muro dura ${fmtN(M.dur)} s: nadie lo cruza, ni aliados ni enemigos, y frena todos los proyectiles y habilidades, incluso los de ultis; nada daña ni cura a través de él (salvo las áreas que lo tocan).`; }
HABILIDADES.unionNymora.hps = 35;   // Nymora (Seba 01-12, V12.8): la Unión cura 35 por segundo al aliado (el daño a enemigos sigue en 20)

// Seba (11-12): categorías de los héroes (las usa el modo competitivo de las salas)
const CATEGORIAS = { lire: 'dano', maidas: 'dano', rasho: 'dano', xerxius: 'dano', argus: 'dano', miller: 'dano', lei: 'dano', biteroi: 'dano', takichi: 'dano', fatum: 'dano', shai: 'dano', kiro: 'dano', smok: 'dano', hamsa: 'dano', azka: 'dano', beast: 'tanque', trelgon: 'tanque', golagore: 'tanque', arkion: 'tanque', ton: 'tanque', monh: 'soporte', om: 'soporte', legios: 'soporte', maya: 'soporte', pippin: 'soporte', nymora: 'soporte', jurgen: 'zona', aldor: 'zona', gaia: 'zona', nigromante: 'zona', aracnida: 'zona', bipper: 'zona', juice: 'zona', eliza: 'zona', zeal: 'zona', aethar: 'zona', vario: 'zona', bambaa: 'zona', zinro: 'zona', ora: 'zona', rin: 'combate', kaio: 'combate', ash: 'combate', driiar: 'combate', kazaro: 'combate', vatrius: 'combate', ann: 'combate', zeek: 'combate', ikik: 'combate', hazak: 'combate', tenebris: 'combate', ronin: 'combate', reuk: 'combate' };
const NOM_CATEGORIA = { dano: 'Daño', tanque: 'Tanque', soporte: 'Soporte', zona: 'Control de zonas', combate: 'Combate' };
const CAT_BAN_UNA = ['tanque', 'soporte'];   // Seba (12-12): las categorías más chicas; en competitivo cada equipo banea como máximo 1 de cada una
// Seba (12-12): reglas del competitivo. picksEq / bansEq: héroes ya elegidos / baneados por ese equipo. Devuelve el motivo si no se puede (o null).
function reglaCompetitiva(acc, heroe, picksEq, bansEq, picksRival) {
  const c = CATEGORIAS[heroe];
  if (!c) return null;
  if (acc === 'ban' && picksRival && picksRival.some(k => CATEGORIAS[k] === c)) return `El rival ya tiene ${NOM_CATEGORIA[c]}`;   // Seba (13-12): banear esa categoría ya no sirve
  if (acc === 'ban') return CAT_BAN_UNA.includes(c) && bansEq.some(k => CATEGORIAS[k] === c) ? `Tu equipo ya baneó un ${NOM_CATEGORIA[c]}` : null;
  return picksEq.some(k => CATEGORIAS[k] === c) ? `Tu equipo ya tiene ${NOM_CATEGORIA[c]}` : null;
}
// Seba (12-12): roles de la sala competitiva — cada jugador define rol principal y secundario
const ROLES_EN_SALA = false;   // Seba (22-12): apagado — en competitivo basta con no repetir una categoría que ya tomó un aliado. true = vuelve el botón de roles
const ROLES_CAT = ['dano', 'tanque', 'soporte', 'zona', 'combate'];
// ¿Se le puede dar a cada jugador pendiente uno de sus roles, todos distintos y sin las categorías ya usadas?
function hayAsignacionRoles(listas, usadas) {
  const rec = (i, us) => i >= listas.length || listas[i].some(c => !us.has(c) && rec(i + 1, new Set([...us, c])));
  return rec(0, new Set(usadas));
}
// Motivo por el que un jugador con roles no puede elegir ese héroe (o null). pendientes: roles de sus aliados que aún no eligen; usadas: categorías ya elegidas por su equipo
function reglaRol(heroe, misRoles, pendientes, usadas) {
  const c = CATEGORIAS[heroe];
  if (!c || !misRoles) return null;
  if (!misRoles.includes(c)) return `Solo puedes elegir ${misRoles.map(r => NOM_CATEGORIA[r]).join(' o ')}`;
  if (!hayAsignacionRoles(pendientes, [...usadas, c])) return 'Ese rol lo necesita tu equipo';
  return null;
}
