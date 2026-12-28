// Aqui se ajusta todo el balance. Despues de cambiar algo: node herramientas/simular.js
const AJUSTES = {
  // La run
  rollsInicio: 20,      // rolls al empezar
  rollsPorObjetivo: 10, // rolls que suma cada objetivo cumplido; los que sobran se conservan
  metaInicial: 10000,   // creditos del objetivo 1
  metaSalto: 1.6,       // salto de dificultad al entrar al objetivo 3
  metaSube: 1.25,       // desde el objetivo 3 cada meta es 25% mas dificil que la anterior: sin mejoras te estancas
  metaTope: 12, metaDespues: 1.08, // desde este objetivo sube solo 8% cada vez
  poderSube: 0.10,      // en cada objetivo todo paga 10% mas; la meta sube igual, asi que solo crecen los numeros
  objetivoTope: 40,     // desde aqui las chances dejan de cambiar

  // Medidor turbo: se llena con los mismos puntos que el objetivo, pero necesita 2,5 veces la meta.
  ritmo: 1.2,           // velocidad de las animaciones fuera del turbo (1 = original)
  turboFactor: 2.5, turboVelocidad: 3,
  turboRolls: 10,       // cuantos rolls dura; despues el medidor vuelve a cero (0 = hasta el final de la run)

  // Combo: cuanto paga cada cascada seguida dentro del mismo roll. Despues de la ultima, suma comboSigue cada vez.
  combo: [1, 1.2, 1.5, 2, 2.5, 3], comboSigue: 0.5,

  // Monedas de la run: compran mejoras y se pierden cuando termina.
  monedasObjetivo: 1, monedasOneShot: 5,
  // Diamantes: se compran con dinero real (simulado por ahora). Solo cosmeticos y vidas, nunca mejoras.
  diamantesPaquete: 10, diamantesVidas: 3,

  // Frutas: [dibujo, valor de 3 conectadas, peso al inicio, peso en el objetivo tope].
  // Mas peso = sale mas. Con pesos parejos cuesta mas formar grupos grandes.
  frutas: [
    ['manzana', 10, 24, 24], ['limon', 15, 19, 19], ['uva', 20, 15, 15], ['naranja', 30, 12, 12],
    ['arandano', 40, 10, 10], ['trebol', 60, 8.5, 8.5], ['cereza', 80, 8, 8], ['sandia', 120, 7, 7],
  ],

  // Chance POR ROLL de conectar cada fruta al menos una vez (cascadas incluidas). Manzana y limon los eligio Seba.
  chanceFruta: [0.90, 0.85, 0.75, 0.65, 0.55, 0.45, 0.35, 0.25],
  // Cuanto se pega cada fruta a una igual al sortear una casilla en un roll normal (1 = le da lo mismo, 0 = nunca).
  // Con esto se cumplen las chances de arriba. No se toca a mano: lo calcula herramientas/calibrar.js.
  pega: [0.471, 0.512, 0.510, 0.594, 0.648, 0.692, 0.569, 0.534],

  // Temperatura: cada roll sortea la suya y despues cada casilla se sortea por separado. Nada se corrige al final.
  clima: {
    congelado: 0.05,        // 5% de los rolls: ninguna fruta sale al lado de una igual
    normal: [0.3, 1.7],     // el resto: cuanto se multiplica 'pega', al azar entre estos dos
    // Rolls con una fruta dominante: chance por roll y que parte de las frutas ocupa, al azar entre los dos valores.
    // Pasado el 60% de la grilla casi todas quedan conectadas en una sola mancha.
    dominante: [{ chance: 0.03, parte: [0.36, 0.55] }, { chance: 0.005, parte: [0.58, 0.72] }, { chance: 0.001, parte: [0.85, 0.98] }],
  },
  // Pago por tamano: hasta 'curva' piezas cada extra suma mas que la anterior; desde ahi cada extra suma 'recta' veces el valor.
  pagoGrande: { curva: 12, recta: 2 },

  // Elementos dificiles: chance POR ROLL de conectar 3 o mas (cascadas incluidas), al inicio y en el objetivo tope.
  // El juego calcula solo cuantos tienen que aparecer en la grilla para que se cumpla.
  raros: {
    siete: [0.001, 0.0002],  // one shot: cumples el objetivo al instante
    multi: [0.08, 0.08],     // x2 a todo el roll; cada extra suma 1 (x3, x4...)
    extra: [0.04, 0.04],     // 5 rolls gratis automaticos; cada extra suma 1
    cofre: [0.05, 0.05],     // 15% de la meta; cada extra suma 5% mas
    vida:  [0.0005, 0.0005],     // 1 vida
    moneda: [0.04, 0.04],    // 1 moneda de la run, sin importar cuantas se conecten (4% elegido por Seba)
  },
  rollsGratis: 5, cofrePaga: 0.15, cofreExtra: 0.05,

  // Eventos: salen por azar en cualquier run. chance = por roll. La tienda solo sube sus puntos ('potencia').
  // Cada fruta que un evento saca de la grilla paga su valor (el de 3 conectadas).
  eventos: {
    payaso: { chance: 0.01, cajas: 3, dentro: { multi: 0.15, rolls: 0.12, moneda: 0.05, pastel: 0.68 }, rolls: 1 },
    rayo:   { chance: 0.008 },                       // borra y paga todas las de una fruta al azar
    gema:   { chance: 0.01, come: 10 },             // se come las 10 piezas mas valiosas
    bomba:  { chance: 0.006, cuenta: 3, radio: 3, crece: 14, tope: 8 },  // radio +1 por cada 14 grupos conectados antes de explotar
    carta:  { chance: 0.006, ruleta: { 0.5: 0.40, 2: 0.38, 5: 0.17, 10: 0.05 } }, // multiplica el roll completo
    dragon: { chance: 0.012 },                       // quema una fila y deja un X2 suelto
    oro:    { chance: 0.012, por: 3 },               // la siguiente cascada paga el triple
    iman:   { chance: 0.001 },                      // junta todas las de una fruta en un solo grupo gigante
  },
  eventoSuelto: 0.0035, // piezas de evento sueltas que se ven en la grilla (0.0035 = 1 o 2 de cada tipo)

  // Cascadas: lo conectado desaparece, lo de arriba baja y caen piezas nuevas.
  // Una pieza que cae tiene este % menos de chance de ser del mismo tipo que las que va a tocar (0 = sin freno, 1 = nunca).
  menosRepetidas: 0.7,

  // Tienda de la run: precio de la primera compra, cuanto sube en cada una y maximo (los tramos de la barra de progreso).
  tienda: {
    // Cada fruta suma en cada compra su propio valor inicial por 'da' (2 = la manzana va 10, 30, 50...).
    ...Object.fromEntries(['manzana', 'limon', 'uva', 'naranja', 'arandano', 'trebol', 'cereza', 'sandia'].map(f => [f, { precio: 1, sube: 1, max: 10, da: 2 }])),
    multi:   { precio: 1, sube: 1, max: 8, da: 2 },        // el multiplicador parte 2 mas arriba (x4, x6...)
    masmulti: { precio: 1, sube: 1, max: 6, da: 0.02 },    // +2% de chance de MULTI por roll
    potencia: { precio: 1, sube: 1, max: 10, da: 0.25 },   // los puntos de todos los eventos suben 25%
    oneshot: { precio: 6, sube: 3, max: 10, da: 0.0001 },  // +0,01% de chance de one shot
  },
};
// Avatares: solo cosmeticos y permanentes. Precio en diamantes.
const AVATARES = [
  { id:'mago', nombre:'MAGO', precio:0, efecto:'MAGIA' }, { id:'fuego', nombre:'PIROMANTE', precio:5, efecto:'FUEGO' },
  { id:'gato', nombre:'GATO', precio:8, efecto:'CORAZONES' }, { id:'dorado', nombre:'ARCHIMAGO', precio:12, efecto:'ORO' },
];
const FONDOS_OBJETIVO = ['huerto', 'mercado', 'noche', 'sietes', 'taberna', 'bosque', 'herreria', 'cripta', 'torre', 'dragon'];

// Formas de poner 3 casillas conectadas en una grilla de 20x20: 720 rectas + 1444 en L.
// Cuantas veces mas se conectan los raros gracias a las cascadas, al inicio y en el objetivo tope.
// Lo calcula herramientas/calibrar.js, junto con 'pega'.
const POR_CASCADAS = [2.05, 2.05];
const TRIOS = 2 * 20 * 18 + 4 * 19 * 19;
// Peso por casilla para que la chance de conectar 3 o mas sea la pedida. El (1 + 4w) corrige que los trios vecinos salen juntos.
function pesoPara(chance, cascadas) {
  let w = 0;
  for (let i = 0; i < 12; i++) w = Math.cbrt(-Math.log(1 - chance) * (1 + 4 * w) / TRIOS / cascadas);
  return w;
}

// Arma el objetivo numero k (1, 2, 3...).
function objetivo(k, compras = {}, A = AJUSTES) {
  const t = Math.min(1, (k - 1) / (A.objetivoTope - 1)), entre = (a, b) => a + (b - a) * t, cas = entre(...POR_CASCADAS);
  const poder = 1 + A.poderSube * (k - 1);
  const raros = Object.entries(A.raros).map(([dibujo, [a, b]]) => {
    const chance = entre(a, b) + (dibujo === 'siete' ? A.tienda.oneshot.da * (compras.oneshot || 0) : dibujo === 'multi' ? A.tienda.masmulti.da * (compras.masmulti || 0) : 0);
    return { dibujo, chance, peso: pesoPara(chance, cas) };
  });
  for (const [dibujo, e] of Object.entries(A.eventos)) { raros.push({ dibujo, evento: true, chance: e.chance, peso: A.eventoSuelto }); }
  const libre = 1 - raros.reduce((s, r) => s + r.peso, 0);
  const pesos = A.frutas.map(f => entre(f[2], f[3])), suma = pesos.reduce((a, b) => a + b, 0);
  const base = A.frutas.map(([dibujo, valor]) => valor * (1 + A.tienda[dibujo].da * (compras[dibujo] || 0)));
  const frutas = A.frutas.map(([dibujo], i) => ({ dibujo, base: base[i], valor: Math.round(base[i] * poder), peso: pesos[i] / suma * libre, chance: A.chanceFruta[i], pega: A.pega[i] }));
  return { k, poder, meta: Math.round(A.metaInicial * (k > 2 ? A.metaSalto : 1) * A.metaSube ** Math.max(0, Math.min(k, A.metaTope) - 2) * A.metaDespues ** Math.max(0, k - A.metaTope) * poder / 100) * 100,
    fondo: FONDOS_OBJETIVO[(k - 1) % FONDOS_OBJETIVO.length], multiBase: A.tienda.multi.da * (compras.multi || 0), potencia: 1 + A.tienda.potencia.da * (compras.potencia || 0), frutas, raros, simbolos: [...frutas, ...raros] };
}
function precio(item, compras, A = AJUSTES) { const t = A.tienda[item], n = compras[item] || 0; return n >= t.max ? null : t.precio + t.sube * n; }
if (typeof module !== 'undefined') module.exports = { AJUSTES, objetivo, precio, POR_CASCADAS };
