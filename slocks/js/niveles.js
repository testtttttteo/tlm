// Aqui se ajusta todo el balance. Despues de cambiar algo: node herramientas/simular.js
const AJUSTES = {
  // La run
  rollsInicio: 20,      // rolls al empezar
  rollsPorObjetivo: 10, // rolls que suma cada objetivo cumplido; los que sobran se conservan
  metaInicial: 7800,    // creditos del objetivo 1
  metaSube: 0.012,      // cuanto mas dificil es la meta en cada objetivo (1,2% de la inicial)...
  metaAcelera: 0.006,   // ...y cuanto se acelera, para que ninguna run sea eterna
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
  // De cada grupo de fruta que se forma solo, que parte se deja conectar para cumplir esa chance: al inicio y en el objetivo tope.
  // No se toca a mano: despues de cambiar chances o pesos, correr node herramientas/calibrar.js y copiar lo que entrega.
  pasa: [[0.151, 0.222, 0.284, 0.419, 0.548, 0.656, 0.475, 0.430],
    [0.151, 0.215, 0.279, 0.415, 0.539, 0.653, 0.479, 0.416]],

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

  // Eventos: salen por azar en cualquier run. chance = por roll; cada compra en la tienda le suma 'sube' (0.002 = +0,2%).
  // Cada fruta que un evento saca de la grilla paga su valor (el de 3 conectadas).
  eventos: {
    payaso: { chance: 0.01, sube: 0.002, cajas: 3, dentro: { multi: 0.15, rolls: 0.12, moneda: 0.05, pastel: 0.68 }, rolls: 1 },
    rayo:   { chance: 0.008, sube: 0.002 },                       // borra y paga todas las de una fruta al azar
    gema:   { chance: 0.01, sube: 0.002, come: 10 },             // se come las 10 piezas mas valiosas
    bomba:  { chance: 0.006, sube: 0.001, cuenta: 3, radio: 3, crece: 14, tope: 8 },  // radio +1 por cada 14 grupos conectados antes de explotar
    carta:  { chance: 0.006, sube: 0.001, ruleta: { 0.5: 0.40, 2: 0.38, 5: 0.17, 10: 0.05 } }, // multiplica el roll completo
    dragon: { chance: 0.012, sube: 0.002 },                       // quema una fila y deja un X2 suelto
    oro:    { chance: 0.012, sube: 0.002, por: 3 },               // la siguiente cascada paga el triple
    iman:   { chance: 0.001, sube: 0.0005 },                      // junta todas las de una fruta en un solo grupo gigante
  },
  eventoSuelto: 0.0035, // piezas de evento sueltas que se ven en la grilla (0.0035 = 1 o 2 de cada tipo)

  // Cascadas: lo conectado desaparece, lo de arriba baja y caen piezas nuevas.
  // Una pieza que cae tiene este % menos de chance de ser del mismo tipo que las que va a tocar (0 = sin freno, 1 = nunca).
  menosRepetidas: 0.7,

  // Tienda de la run: precio de la primera compra, cuanto sube en cada una y maximo.
  tienda: {
    manzana: { precio: 3, sube: 2, max: 20, da: 10 },      // la manzana paga 10 mas
    potencia: { precio: 2, sube: 1, max: 10, da: 0.1 },    // los puntos de todos los eventos suben 10%
    multi:   { precio: 4, sube: 3, max: 3, da: 1 },        // el multiplicador parte 1 mas arriba (x3, x4...)
    oneshot: { precio: 6, sube: 3, max: 10, da: 0.0001 },  // +0,01% de chance de one shot
    payaso: { precio: 1, sube: 1, max: 10 }, rayo: { precio: 1, sube: 1, max: 10 }, gema: { precio: 1, sube: 1, max: 10 }, bomba: { precio: 1, sube: 1, max: 10 },
    carta: { precio: 2, sube: 1, max: 10 }, dragon: { precio: 1, sube: 1, max: 10 }, oro: { precio: 1, sube: 1, max: 10 }, iman: { precio: 2, sube: 1, max: 10 },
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
// Lo calcula herramientas/calibrar.js, junto con 'pasa'.
const POR_CASCADAS = [1.48, 1.45];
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
    const chance = entre(a, b) + (dibujo === 'siete' ? A.tienda.oneshot.da * (compras.oneshot || 0) : 0);
    return { dibujo, chance, peso: pesoPara(chance, cas) };
  });
  for (const [dibujo, e] of Object.entries(A.eventos)) { raros.push({ dibujo, evento: true, chance: e.chance + e.sube * (compras[dibujo] || 0), peso: A.eventoSuelto }); }
  const libre = 1 - raros.reduce((s, r) => s + r.peso, 0);
  const pesos = A.frutas.map(f => entre(f[2], f[3])), suma = pesos.reduce((a, b) => a + b, 0);
  const base = A.frutas.map(f => f[1] + (f[0] === 'manzana' ? A.tienda.manzana.da * (compras.manzana || 0) : 0));
  const frutas = A.frutas.map(([dibujo], i) => ({ dibujo, base: base[i], valor: Math.round(base[i] * poder), peso: pesos[i] / suma * libre, chance: A.chanceFruta[i], pasa: entre(A.pasa[0][i], A.pasa[1][i]) }));
  return { k, poder, meta: Math.round(A.metaInicial * (1 + A.metaSube * (k - 1) + A.metaAcelera * (k - 1) ** 2) * poder / 100) * 100,
    fondo: FONDOS_OBJETIVO[(k - 1) % FONDOS_OBJETIVO.length], multiBase: compras.multi || 0, potencia: 1 + A.tienda.potencia.da * (compras.potencia || 0), frutas, raros, simbolos: [...frutas, ...raros] };
}
function precio(item, compras, A = AJUSTES) { const t = A.tienda[item], n = compras[item] || 0; return n >= t.max ? null : t.precio + t.sube * n; }
if (typeof module !== 'undefined') module.exports = { AJUSTES, objetivo, precio, POR_CASCADAS };
