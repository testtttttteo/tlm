// node herramientas/simular.js [estrategia] -> hasta donde llega una run y chances medidas por roll
// Estrategias de compra: nada, frutas, multis, bien, todo, o el nombre de una mejora
const { objetivo, precio } = require('../js/niveles.js');
const { jugar, nuevaRun, pasarObjetivos, terminoRun } = require('../js/motor.js');
const N = +process.argv[3] || 400, pct = x => (100 * x).toFixed(1) + '%';
const FRUTAS = ['sandia', 'cereza', 'trebol', 'arandano', 'naranja', 'uva', 'limon', 'manzana'];
const LISTAS = { nada: [], frutas: FRUTAS, multis: ['multi', 'masmulti'], bien: ['multi', ...FRUTAS], todo: [...FRUTAS, 'multi', 'masmulti', 'potencia', 'oneshot'] };
let turbos = 0, conTurbo = 0;
const estr = process.argv[2] || 'nada', fines = [], cuenta = {}, usados = []; let tiros = 0, cascadas = 0;
for (let j = 0; j < N; j++) {
  const p = nuevaRun(); let n = objetivo(1);
  while (!terminoRun(p) && p.k < 100) {
    for (let algo = true; algo;) { algo = false;
      const op = (LISTAS[estr] || [estr]).map(i => [i, precio(i, p.compras)]).filter(x => x[1]).sort((a, b) => a[1] - b[1])[0];
      if (op && op[1] <= p.monedas) { p.monedas -= op[1]; p.compras[op[0]] = (p.compras[op[0]] || 0) + 1; n = objetivo(p.k, p.compras); algo = true; } }
    const e = jugar(n, p, Math.random); tiros++; if (p.turboActivo) conTurbo++; if (e.turboNuevo) turbos++; cascadas += Math.max(0, e.pasos.length - 1);
    for (const d of new Set(e.pasos.flatMap(q => q.grupos).filter(g => g.raro).map(g => n.simbolos[g.simbolo].dibujo))) cuenta[d] = (cuenta[d] || 0) + 1;
    if (pasarObjetivos(p)) n = objetivo(p.k, p.compras);
  }
  fines.push(p.k - 1); usados.push(p.usados);
}
fines.sort((a, b) => a - b); usados.sort((a, b) => a - b);
console.log(estr.padEnd(8), 'objetivos cumplidos p10/25/50/75/90/max:', [.1, .25, .5, .75, .9].map(q => fines[Math.floor(q * N)]).join(' '), fines[N - 1], '| cero', pct(fines.filter(x => !x).length / N), '| rolls por run', usados[N >> 1], '| turbos por run', (turbos / N).toFixed(1), '| cascadas', (cascadas / tiros).toFixed(1),
  '\n   chances:', Object.entries(cuenta).map(([d, c]) => `${d} ${pct(c / tiros)}`).join(', '));
