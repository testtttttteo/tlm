// Busca choques de nombres en LOLA: claves repetidas en objetos literales, claves que se pisan en Object.assign
// sobre el mismo objeto, métodos de clase repetidos y claves de caché de sprites (grandeDe / formaEn / forma) que se repiten.
const fs = require('fs'), acorn = require('acorn'), walk = require('acorn-walk');
const html = fs.readFileSync(process.argv[2], 'utf8');
const i = html.indexOf('"use strict";'), a = html.lastIndexOf('<script>', i) + 8, b = html.indexOf('</script>', i);
const src = html.slice(a, b), lineaDe = (pos) => src.slice(0, pos).split('\n').length;
const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script' });
const nombre = (k) => k.type === 'Identifier' ? k.name : k.type === 'Literal' ? String(k.value) : null;
const problemas = [];
walk.full(ast, (n) => {
  if (n.type === 'ObjectExpression') { const vistos = new Map(); for (const p of n.properties) { if (p.type !== 'Property' || p.computed) continue; const k = nombre(p.key); if (k == null) continue; if (vistos.has(k)) problemas.push(`clave repetida «${k}» en un objeto (líneas ${vistos.get(k)} y ${lineaDe(p.start)})`); else vistos.set(k, lineaDe(p.start)); } }
  if (n.type === 'ClassBody') { const vistos = new Map(); for (const m of n.body) { if (m.type !== 'MethodDefinition' || m.computed || m.static) continue; const k = nombre(m.key); if (vistos.has(k)) problemas.push(`método repetido «${k}» (líneas ${vistos.get(k)} y ${lineaDe(m.start)})`); else vistos.set(k, lineaDe(m.start)); } }
});
// Object.assign(OBJ, {...}) y OBJ.clave = ... sobre los diccionarios grandes
const dic = new Map(), IGNORA = new Set(['S']), anota = (obj, k, l) => { const key = obj + '.' + k; if (!dic.has(key)) dic.set(key, []); dic.get(key).push(l); };
walk.full(ast, (n) => {
  if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.init && n.init.type === 'ObjectExpression' && /^[A-Z_]+$/.test(n.id.name)) for (const p of n.init.properties) if (p.type === 'Property' && !p.computed) anota(n.id.name, nombre(p.key), lineaDe(p.start));
  if (n.type === 'CallExpression' && n.callee.type === 'MemberExpression' && n.callee.object.name === 'Object' && n.callee.property.name === 'assign' && n.arguments[0] && n.arguments[0].type === 'Identifier' && /^[A-Z_]+$/.test(n.arguments[0].name))
    for (const arg of n.arguments.slice(1)) if (arg.type === 'ObjectExpression') for (const p of arg.properties) if (p.type === 'Property' && !p.computed) anota(n.arguments[0].name, nombre(p.key), lineaDe(p.start));
});
for (const [k, ls] of dic) if (ls.length > 1 && !IGNORA.has(k.split('.')[0])) problemas.push(`«${k}» se define ${ls.length} veces (líneas ${ls.join(', ')})`);
// claves de caché
const cache = new Map();
const re = /\b(grandeDe|formaEn|forma)\(\s*(['`])([^'`]*)\2(\s*\+\s*frame)?/g; let m;
while ((m = re.exec(src))) { const pref = m[3].replace(/\$\{[^}]*\}/g, '${…}') + (m[4] ? '+frame' : ''); const fn = m[1] === 'grandeDe' ? 'grandeDe' : 'forma'; const key = fn + ':' + pref; if (!cache.has(key)) cache.set(key, []); cache.get(key).push(lineaDe(m.index)); }
for (const [k, ls] of cache) if (ls.length > 1) problemas.push(`clave de caché ${k} usada en ${ls.length} lugares (líneas ${ls.join(', ')})`);
// prefijos de grandeDe que generan la misma clave (p. ej. 'rk' + frame vs 'rk1')
const gen = new Map();
for (const [k] of cache) { if (!k.startsWith('grandeDe:')) continue; const p = k.slice(9); const ks = p.endsWith('+frame') ? [0, 1, 2, 3, 4, 5].map(i => p.slice(0, -6) + i) : [p]; for (const x of ks) { if (!gen.has(x)) gen.set(x, new Set()); gen.get(x).add(p); } }
for (const [x, s] of gen) if (s.size > 1) problemas.push(`grandeDe genera la clave «${x}» desde ${[...s].join(' y ')}`);
// glifos compartidos entre habilidades o pasivas de héroes distintos
const glifo = new Map(); const rg = /^  (\w+):\s*\{[^\n]*?glifo: '(\w+)'/gm; let g2;
while ((g2 = rg.exec(src))) { if (!glifo.has(g2[2])) glifo.set(g2[2], new Set()); glifo.get(g2[2]).add(g2[1]); }
const avisos = []; for (const [k, s2] of glifo) if (s2.size > 1) avisos.push(`(aviso) el glifo «${k}» lo comparten ${[...s2].join(', ')}`);
console.log(problemas.length ? problemas.join('\n') : 'Sin choques de nombres.'); if (process.argv[3] === '-v') console.log(avisos.join('\n'));
process.exitCode = problemas.length ? 1 : 0;
