// node herramientas/validar.js -> revisa medidas de sprites, colores fuera de paleta y emojis
const fs = require('fs'), path = require('path');
const { PALETA, CLAVE, SPRITES, LETRAS, filas } = require('../js/sprites.js');
const { objetivo } = require('../js/niveles.js');
const err = [];
for (const [n, s] of Object.entries(SPRITES)) {
  const f = filas(s);
  f.forEach((l, i) => {
    if (l.length !== f[0].length) err.push(`${n} fila ${i + 1}: ${l.length} en vez de ${f[0].length}`);
    for (const c of l) if (c !== '.' && !CLAVE[c]) err.push(`${n}: caracter ${c}`);
  });
}
const formas = fs.readFileSync(path.join(__dirname, '../js/arte.js'), 'utf8');
for (const s of objetivo(1).simbolos) if (!formas.includes(`FORMAS.${s.dibujo} =`)) err.push('falta sprite ' + s.dibujo);
const ok = new Set(Object.values(PALETA));
for (const a of ['index.html', 'js/juego.js', 'js/sprites.js', 'js/arte.js', 'js/fondos.js', 'js/niveles.js']) {
  const t = fs.readFileSync(path.join(__dirname, '..', a), 'utf8');
  for (const m of t.matchAll(/#[0-9a-f]{6}\b/gi)) if (!ok.has(m[0].toLowerCase())) err.push(`${a}: color ${m[0]}`);
  if (/\p{Extended_Pictographic}/u.test(t)) err.push(a + ': emoji');
}
console.log(err.length ? err.join('\n') : 'todo bien'); process.exit(err.length ? 1 : 0);
