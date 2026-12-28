// Reglas del slot, sin graficos. Cada roll se sortea por separado y no depende de los anteriores.
// La grilla es un arreglo de LADO x LADO con indices de nivel.simbolos: casilla = fila * LADO + columna.
const LADO = 20, GRUPO_MIN = 3;

const bolsa = new Uint32Array(1024); let quedan = 0;
function azar() {
  if (!quedan) { globalThis.crypto.getRandomValues(bolsa); quedan = bolsa.length; }
  return bolsa[--quedan] / 4294967296;
}
function sortearSimbolo(nivel, rnd = azar) {
  let r = rnd();
  for (let i = 0; i < nivel.simbolos.length; i++) if ((r -= nivel.simbolos[i].peso) < 0) return i;
  return 0;
}
const sortearGrilla = (nivel, rnd = azar) => ralear(nivel, Array.from({ length: LADO * LADO }, () => sortearSimbolo(nivel, rnd)), null, rnd);

// Deshace parte de los grupos de fruta para que cada una conecte con su chance. Solo cambia piezas nuevas (null = todas).
function ralear(nivel, g, nuevas, rnd) {
  const vecinas = k => { const x = k % LADO; return [x > 0 ? k - 1 : -1, x < LADO - 1 ? k + 1 : -1, k - LADO, k + LADO].filter(v => v >= 0 && v < g.length); };
  for (const q of agrupar(g)) {
    const f = nivel.simbolos[q.simbolo]; if (!f.valor || rnd() < f.pasa) continue;
    const cambia = nuevas ? q.casillas.filter(k => nuevas.has(k)) : q.casillas.slice();
    // mientras alguna casilla del grupo siga tocando a dos o mas iguales en cadena, cambia una por otra fruta que no conecte
    const sigue = () => q.casillas.some(k => g[k] === q.simbolo && (n => n.length > 1 || n.length === 1 && vecinas(n[0]).filter(v => g[v] === q.simbolo).length > 1)(vecinas(k).filter(v => g[v] === q.simbolo)));
    while (cambia.length && sigue()) {
      const k = cambia.splice(Math.floor(rnd() * cambia.length), 1)[0], toca = vecinas(k).map(v => g[v]);
      const sirven = nivel.frutas.map((_, i) => i).filter(i => i !== q.simbolo && !toca.includes(i));
      let r = rnd() * sirven.reduce((a, i) => a + nivel.frutas[i].peso, 0); g[k] = sirven.find(i => (r -= nivel.frutas[i].peso) < 0) ?? sirven[0];
    }
  }
  return g;
}

// Con 3 conectadas paga el valor; la 4a suma 1 valor, la 5a suma 2, la 6a suma 3...
const pagoGrupo = (valor, n) => { const e = n - GRUPO_MIN; return valor * (1 + e * (e + 1) / 2); };

// Grupos de 3 o mas iguales que se tocan por un lado (en diagonal no cuenta).
function agrupar(grilla) {
  const visto = new Uint8Array(grilla.length), grupos = [];
  for (let i = 0; i < grilla.length; i++) {
    if (visto[i]) continue;
    const s = grilla[i], casillas = [i]; visto[i] = 1;
    const ver = v => { if (!visto[v] && grilla[v] === s) { visto[v] = 1; casillas.push(v); } };
    for (let k = 0; k < casillas.length; k++) {
      const c = casillas[k], x = c % LADO;
      if (x > 0) ver(c - 1); if (x < LADO - 1) ver(c + 1); if (c >= LADO) ver(c - LADO); if (c < LADO * (LADO - 1)) ver(c + LADO);
    }
    if (casillas.length >= GRUPO_MIN) grupos.push({ simbolo: s, casillas });
  }
  return grupos;
}
// Quita los grupos, baja lo de arriba y rellena. Devuelve la grilla nueva y cuantas casillas cayo cada pieza.
function caer(nivel, grilla, grupos, rnd, A) {
  const g = grilla.slice(), alto = new Array(g.length).fill(0);
  for (const q of grupos) for (const k of q.casillas) g[k] = -1;
  for (let c = 0; c < LADO; c++) {
    let destino = LADO - 1;
    for (let f = LADO - 1; f >= 0; f--) {
      const v = g[f * LADO + c]; if (v < 0) continue;
      g[f * LADO + c] = -1; g[destino * LADO + c] = v; alto[destino * LADO + c] = destino - f; destino--;
    }
    for (let f = destino; f >= 0; f--) alto[f * LADO + c] = destino + 1;
  }
  const nuevas = new Set();
  for (let k = g.length - 1; k >= 0; k--) if (g[k] < 0) {
    nuevas.add(k);
    const c = k % LADO, toca = [k + LADO < g.length ? g[k + LADO] : -1, c > 0 ? g[k - 1] : -1, c < LADO - 1 ? g[k + 1] : -1];
    const peso = i => nivel.simbolos[i].peso * (toca.includes(i) ? 1 - A.menosRepetidas : 1);
    let total = 0; for (let i = 0; i < nivel.simbolos.length; i++) total += peso(i);
    let r = rnd() * total; g[k] = 0;
    for (let i = 0; i < nivel.simbolos.length; i++) if ((r -= peso(i)) < 0) { g[k] = i; break; }
  }
  return { grilla: ralear(nivel, g, nuevas, rnd), alto };
}
// La run completa: k es el objetivo actual y compras lo que se compro en la tienda.
const nuevaRun = (A = AJUSTES) => ({ balance: 2, k: 1, creditos: 0, rolls: A.rollsInicio, usados: 0, gratis: 0, monedas: 0, compras: {}, bomba: null, turbo: 0, turboQueda: 0 });
// Si ya junto la meta pasa de objetivo: lo que sobra de creditos y rolls se conserva. Devuelve cuantos cumplio.
function pasarObjetivos(p, A = AJUSTES) {
  let n = 0;
  for (let m; p.creditos >= (m = objetivo(p.k, p.compras, A).meta); n++) { p.creditos -= m; p.k++; p.rolls += A.rollsPorObjetivo; p.monedas += A.monedasObjetivo; }
  return n;
}
const terminoRun = p => p.rolls <= 0 && p.gratis <= 0;


const elegir = (tabla, rnd) => { let x = rnd(); const e = Object.entries(tabla); return (e.find(q => (x -= q[1]) < 0) || e[0])[0]; };
const distancia = (a, b) => Math.hypot(a % LADO - b % LADO, (a / LADO | 0) - (b / LADO | 0));

// Los eventos comprados no compiten con las frutas: con su chance exacta, aparece un trio ya conectado.
function ponerTrio(grilla, s, rnd, usadas) {
  for (let i = 0; i < 60; i++) {
    const x = 1 + Math.floor(rnd() * (LADO - 2)), y = 1 + Math.floor(rnd() * (LADO - 2)), k = y * LADO + x;
    const trio = [k, rnd() < .5 ? k - 1 : k + 1, rnd() < .5 ? k - LADO : k + LADO];
    if (trio.some(q => usadas.has(q))) continue;
    for (const q of trio) { usadas.add(q); grilla[q] = s; }
    return;
  }
}
// Que hace un evento al conectarse. Cambia g (la grilla) si mueve piezas y anota en `fuera` las que saca.
function lanzarEvento(nivel, g, tipo, origen, fuera, rnd, A, p) {
  const E = A.eventos[tipo], ev = { tipo, origen, casillas: [], pago: 0 };
  const fruta = k => !fuera.has(k) && nivel.simbolos[g[k]].valor;
  const saca = k => { if (!fruta(k)) return; fuera.add(k); ev.casillas.push(k); ev.pago += nivel.simbolos[g[k]].valor; };
  const libres = g.map((_, k) => k).filter(fruta);
  if (tipo === 'payaso') ev.cajas = Array.from({ length: E.cajas }, () => elegir(E.dentro, rnd));
  if (tipo === 'rayo') { ev.fruta = Math.floor(rnd() * nivel.frutas.length); libres.filter(k => g[k] === ev.fruta).forEach(saca); }
  if (tipo === 'gema') libres.map(k => [k, nivel.simbolos[g[k]].valor + rnd() * .5]).sort((a, b) => b[1] - a[1]).slice(0, E.come).forEach(q => saca(q[0]));
  if (tipo === 'bomba') { if (p.bomba) p.bomba.grupos += E.crece; else p.bomba = { k: origen, cuenta: E.cuenta, grupos: 0, nueva: true }; }
  if (tipo === 'carta') ev.por = +elegir(E.ruleta, rnd);
  if (tipo === 'dragon') {
    ev.fila = Math.floor(rnd() * LADO); const fila = libres.filter(k => (k / LADO | 0) === ev.fila);
    ev.deja = fila[Math.floor(rnd() * fila.length)]; fila.filter(k => k !== ev.deja).forEach(saca);
    if (ev.deja !== undefined) { ev.pago += nivel.simbolos[g[ev.deja]].valor; g[ev.deja] = nivel.simbolos.findIndex(x => x.dibujo === 'multi'); }
  }
  if (tipo === 'iman') {
    ev.fruta = Math.floor(rnd() * nivel.frutas.length);
    const de = libres.filter(k => g[k] === ev.fruta), centro = 10 * LADO + 10;
    ev.a = [...libres].sort((a, b) => distancia(a, centro) - distancia(b, centro)).slice(0, de.length); ev.de = de;
    const van = new Set(de), llegan = new Set(ev.a), otras = ev.a.filter(k => !van.has(k)), huecos = de.filter(k => !llegan.has(k));
    otras.forEach((k, i) => { g[huecos[i]] = g[k]; }); ev.a.forEach(k => { g[k] = ev.fruta; fuera.add(k); ev.casillas.push(k); });
    if (de.length >= GRUPO_MIN) ev.pago = pagoGrupo(nivel.simbolos[ev.fruta].valor, de.length);
  }
  ev.pago = Math.round(ev.pago * nivel.potencia);
  return ev;
}

// Juega un roll completo, con sus cascadas, y devuelve lo que paso en cada una.
// forzar es el dibujo de un elemento raro que se pone conectado: es solo para probar la animacion.
const pagoCombo = (i, A = AJUSTES) => A.combo[i] ?? A.combo.at(-1) + (i - A.combo.length + 1) * A.comboSigue;
function jugar(nivel, p, rnd = azar, A = AJUSTES, forzar = null) {
  const r = { inicial: sortearGrilla(nivel, rnd), pasos: [], eraGratis: p.gratis > 0, antes: p.creditos, base: 0, por: 1, gratis: 0, vidas: 0, ruleta: 1, monedas: 0, rolls: 0, bomba: null, oneShot: false, total: 0 };
  if (r.eraGratis) p.gratis--; else { p.rolls--; p.usados++; }
  const usadas = new Set();
  nivel.simbolos.forEach((x, i) => { if (x.dibujo === forzar || (x.evento && x.chance && rnd() < x.chance)) ponerTrio(r.inicial, i, rnd, usadas); });
  let grilla = r.inicial, triple = 1;
  while (r.pasos.length < 40) {
    const grupos = agrupar(grilla);
    // La bomba explota cuando termina de asentarse la grilla del ultimo roll de su cuenta.
    let explota = null;
    if (!grupos.length) {
      if (!p.bomba || p.bomba.nueva || p.bomba.cuenta > 1) break;
      explota = p.bomba; p.bomba = null;
    }
    const paso = { grilla, grupos, base: 0, por: 0, gratis: 0, vidas: 0, monedas: 0, siete: false, eventos: [], triple, combo: pagoCombo(r.pasos.length, A) };
    const fuera = new Set(grupos.flatMap(q => q.casillas)), g2 = grilla.slice(), dorado = triple; triple = 1;
    for (const g of grupos) {
      const s = nivel.simbolos[g.simbolo], mas = g.casillas.length - GRUPO_MIN;
      g.pago = 0; g.raro = !s.valor;
      if (s.valor) g.pago = pagoGrupo(s.valor, g.casillas.length) * dorado;
      else if (s.dibujo === 'cofre') g.pago = Math.round(nivel.meta * (A.cofrePaga + A.cofreExtra * mas) / 10) * 10;
      else if (s.dibujo === 'multi') paso.por += 1 + mas + nivel.multiBase;
      else if (s.dibujo === 'extra') paso.gratis += A.rollsGratis + mas;
      else if (s.dibujo === 'vida') paso.vidas++;
      else if (s.dibujo === 'moneda') paso.monedas++;
      else if (s.dibujo === 'siete') paso.siete = true;
      g.pago = Math.round(g.pago * paso.combo); paso.base += g.pago;
    }
    if (p.bomba) p.bomba.grupos += grupos.length;
    if (!paso.siete) for (const g of grupos) {
      const tipo = nivel.simbolos[g.simbolo].dibujo; if (!nivel.simbolos[g.simbolo].evento) continue;
      const ev = lanzarEvento(nivel, g2, tipo, g.casillas[0], fuera, rnd, A, p); ev.pago = Math.round(ev.pago * paso.combo);
      paso.eventos.push(ev); paso.base += ev.pago;
      if (tipo === 'oro') triple = A.eventos.oro.por;
      if (tipo === 'carta') r.ruleta = r.ruleta === 1 ? ev.por : Math.max(r.ruleta, ev.por);
      for (const c of ev.cajas || []) { if (c === 'multi') paso.por++; if (c === 'rolls') r.rolls += A.eventos.payaso.rolls; if (c === 'moneda') r.monedas++; }
    }
    if (explota) {
      const E = A.eventos.bomba, ev = { tipo: 'explosion', origen: explota.k, radio: Math.min(E.tope, E.radio + Math.floor(explota.grupos / E.crece)), casillas: [], pago: 0 };
      grilla.forEach((s, k) => { if (nivel.simbolos[s].valor && distancia(k, explota.k) <= ev.radio) { ev.casillas.push(k); ev.pago += nivel.simbolos[s].valor; } });
      ev.pago = Math.round(ev.pago * nivel.potencia * paso.combo);
      paso.eventos.push(ev); paso.base += ev.pago;
    }
    r.pasos.push(paso); r.base += paso.base; r.por += paso.por; r.gratis += paso.gratis; r.vidas += paso.vidas; r.monedas += paso.monedas;
    if (paso.siete) { r.oneShot = true; break; }
    const c = caer(nivel, g2, [...grupos, ...paso.eventos], rnd, A); paso.alto = c.alto; paso.sigue = grilla = c.grilla;
  }
  r.grilla = grilla;
  if (p.bomba) { if (p.bomba.nueva) delete p.bomba.nueva; else p.bomba.cuenta--; }
  r.total = Math.round(r.base * r.por * r.ruleta);
  if (r.oneShot) r.total = Math.max(nivel.meta - p.creditos, r.total);
  if (r.oneShot) p.monedas += A.monedasOneShot;
  // Turbo: en cuanto se llena queda activo, y solo se vuelve a llenar si tenia duracion.
  if (p.turboQueda > 0) p.turboQueda--;
  if (p.turbo < 1) p.turbo = Math.min(1, p.turbo + r.total / (A.turboFactor * nivel.meta));
  if (p.turbo >= 1 && !p.turboActivo) { p.turboActivo = r.turboNuevo = true; p.turboQueda = A.turboRolls; }
  else if (p.turboActivo && A.turboRolls && !p.turboQueda) { p.turboActivo = false; p.turbo = 0; }
  p.creditos += r.total; p.gratis += r.gratis; p.rolls += r.rolls; p.monedas += r.monedas;
  return r;
}
if (typeof module !== 'undefined') {
  Object.assign(globalThis, require('./niveles.js'));
  module.exports = { LADO, jugar, nuevaRun, pasarObjetivos, terminoRun };
}
