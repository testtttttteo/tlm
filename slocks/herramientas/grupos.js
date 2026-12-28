// node herramientas/grupos.js [rolls] [objetivo] -> cada cuantos rolls sale un grupo grande y cuanto paga
const { objetivo } = require('../js/niveles.js');
const { jugar, nuevaRun } = require('../js/motor.js');
const N = +process.argv[2] || 20000, n = objetivo(+process.argv[3] || 1), CORTES = [6, 8, 10, 12, 20, 50, 100, 200, 320];
const pagos = CORTES.map(() => []), todos = [], cas = []; let nada = 0, primera = 0;
for (let i = 0; i < N; i++) {
  const r = jugar(n, nuevaRun(), Math.random), t = r.pasos.flatMap(p => p.grupos).filter(g => !g.raro).map(g => g.casillas.length), m = Math.max(0, ...t);
  if (!r.pasos.length || !r.pasos[0].grupos.length) nada++;
  todos.push(r.oneShot ? 0 : r.total / n.meta); cas.push(r.pasos.length); CORTES.forEach((c, j) => { if (m >= c) pagos[j].push(r.total / n.meta); });
}
const med = (a, q = .5) => a.sort((x, y) => x - y)[Math.floor(q * a.length)] || 0;
console.log(`sin conectar nada: 1 de cada ${(N / nada).toFixed(1)}`);
CORTES.forEach((c, j) => console.log(`${c}+: 1 de cada ${(N / pagos[j].length).toFixed(1)} (${(100 * pagos[j].length / N).toFixed(2)}%), paga ${med(pagos[j]).toFixed(2)} metas (90%: ${med(pagos[j], .9).toFixed(2)})`));
const suma = todos.reduce((a, b) => a + b, 0); med(todos);
console.log(`pago por roll en metas: medio ${(suma / N).toFixed(3)}, mediana ${med(todos).toFixed(3)}, 90% ${med(todos, .9).toFixed(3)}, 99% ${med(todos, .99).toFixed(3)}; el 1% mejor aporta ${(100 * todos.slice(-N / 100 | 0).reduce((a, b) => a + b, 0) / suma).toFixed(0)}%; cascadas ${(cas.reduce((a, b) => a + b, 0) / N).toFixed(1)}, max ${med(cas, .9999)}`);
