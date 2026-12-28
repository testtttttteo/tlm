// node herramientas/calibrar.js [rolls por ronda] -> calcula 'pasa' y POR_CASCADAS para que se cumplan las chances de js/niveles.js
const { AJUSTES, objetivo, POR_CASCADAS } = require('../js/niveles.js');
const { jugar, nuevaRun } = require('../js/motor.js');
const N = +process.argv[2] || 500, RAROS = ['multi', 'extra', 'cofre', 'moneda'];
for (const [punta, k] of [[0, 1], [1, AJUSTES.objetivoTope]]) {
  AJUSTES.pasa[punta] = AJUSTES.pasa[punta].map(v => v === 1 ? .3 : v); let nivel; const prom = AJUSTES.pasa[punta].map(() => 0); let promCas = 0;
  for (let ronda = 0; ronda < 14; ronda++) {
    nivel = objetivo(k); const salio = nivel.frutas.map(() => 0); let raros = 0;
    for (let i = 0; i < N; i++) {
      const vistos = new Set(jugar(nivel, nuevaRun(), Math.random).pasos.flatMap(p => p.grupos.map(g => g.simbolo)));
      nivel.frutas.forEach((_, j) => { if (vistos.has(j)) salio[j]++; }); for (const s of vistos) if (RAROS.includes(nivel.simbolos[s].dibujo)) raros++;
    }
    const fuerza = ronda < 6 ? 1 : .4, L = p => -Math.log(1 - Math.min(.998, Math.max(.002, p)));
    AJUSTES.pasa[punta] = AJUSTES.pasa[punta].map((v, j) => Math.max(.005, Math.min(1, v * (L(AJUSTES.chanceFruta[j]) / L(salio[j] / N)) ** fuerza)));
    POR_CASCADAS[punta] *= (raros / N / RAROS.reduce((a, d) => a + AJUSTES.raros[d][punta], 0)) ** (fuerza * .7);
    if (ronda > 7) { AJUSTES.pasa[punta].forEach((v, j) => prom[j] += v / 6); promCas += POR_CASCADAS[punta] / 6; }
  }
  console.log(`objetivo ${k}: pasa [${prom.map(v => v.toFixed(3)).join(', ')}]  POR_CASCADAS ${promCas.toFixed(2)}`);
}
