// node herramientas/calibrar.js [rolls por ronda] -> calcula 'pega' y POR_CASCADAS para que se cumplan las chances de js/niveles.js
const { AJUSTES: A, objetivo, POR_CASCADAS } = require('../js/niveles.js');
const { jugar, nuevaRun } = require('../js/motor.js');
const N = +process.argv[2] || 500, RAROS = ['multi', 'extra', 'cofre', 'moneda'], L = p => -Math.log(1 - Math.min(.998, Math.max(.002, p)));
const prom = A.pega.map(() => 0); let promCas = 0;
for (let ronda = 0; ronda < 16; ronda++) {
  const nivel = objetivo(1), salio = A.pega.map(() => 0); let raros = 0;
  for (let i = 0; i < N; i++) {
    const vistos = new Set(jugar(nivel, nuevaRun(), Math.random).pasos.flatMap(p => p.grupos.map(g => g.simbolo)));
    for (const s of vistos) if (nivel.simbolos[s].valor) salio[s]++; else if (RAROS.includes(nivel.simbolos[s].dibujo)) raros++;
  }
  const fuerza = ronda < 8 ? .6 : .25;
  A.pega = A.pega.map((v, j) => Math.min(6, v * (L(A.chanceFruta[j]) / L(salio[j] / N)) ** fuerza));
  POR_CASCADAS[0] *= (raros / N / RAROS.reduce((a, d) => a + A.raros[d][0], 0)) ** fuerza; POR_CASCADAS[1] = POR_CASCADAS[0];
  if (ronda > 9) { A.pega.forEach((v, j) => prom[j] += v / 6); promCas += POR_CASCADAS[0] / 6; }
  if (ronda === 15) console.log('ultima ronda:', salio.map(v => (100 * v / N).toFixed(1) + '%').join(' '));
}
console.log(`pega: [${prom.map(v => v.toFixed(3)).join(', ')}]  POR_CASCADAS ${promCas.toFixed(2)}`);
