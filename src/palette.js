// =====================================================================
//  PALETA OFICIAL — ningún color fuera de esta lista.
// =====================================================================

const PALETA = {
  tinta: '#1a1424', noche: '#2b2340',
  piedra0: '#3d3a4f', piedra1: '#5b5872', piedra2: '#8a87a0', piedra3: '#c2bfd1',
  madera0: '#3e2416', madera1: '#6b3f22', madera2: '#9c6334',
  pergamino0: '#c9a46a', pergamino1: '#ead7a4', pergamino2: '#fff4d6',
  oro0: '#8a5a12', oro1: '#d99a1e', oro2: '#ffd34d',
  carmesi0: '#5e1424', carmesi1: '#a8233a', carmesi2: '#e3485a',
  bosque0: '#1f3d2a', bosque1: '#3f7a3a', bosque2: '#7fbf4f',
  acero0: '#2c4766', acero1: '#4f7fb0', acero2: '#9cc8e8',
  antorcha: '#ff8a2b', magia: '#b66cff',
  magenta0: '#5a1650', magenta1: '#b3288f', magenta2: '#ff5fd2',   // Seba (02-11): Vario (Errantes)
  espectro0: '#1e5248', espectro1: '#3fae8a', espectro2: '#9cf2c8',   // Seba (05-11): fuego verde fantasmal de Fatum
  vacio0: '#241044', vacio1: '#4a2590', vacio2: '#7e48d8',
  marea0: '#151a3c', marea1: '#24357a', marea2: '#4aa8e8',   // Seba (12-11): Ora, oráculo de las mareas (azul marino, azul, celeste agua)   // Seba (10-11): Zel, bestia del vacío (morados; magia hace de brillo)
};

// Un carácter por color, para escribir sprites como texto.
const CHAR = {
  k: PALETA.tinta, n: PALETA.noche,
  1: PALETA.piedra0, 2: PALETA.piedra1, 3: PALETA.piedra2, 4: PALETA.piedra3,
  w: PALETA.madera0, W: PALETA.madera1, m: PALETA.madera2,
  p: PALETA.pergamino0, P: PALETA.pergamino1, q: PALETA.pergamino2,
  o: PALETA.oro0, O: PALETA.oro1, y: PALETA.oro2,
  r: PALETA.carmesi0, R: PALETA.carmesi1, e: PALETA.carmesi2,
  g: PALETA.bosque0, G: PALETA.bosque1, l: PALETA.bosque2,
  b: PALETA.acero0, B: PALETA.acero1, c: PALETA.acero2,
  f: PALETA.antorcha, v: PALETA.magia,
  N: PALETA.magenta0, M: PALETA.magenta1, h: PALETA.magenta2,
  j: PALETA.espectro0, J: PALETA.espectro1, u: PALETA.espectro2,
  A: PALETA.vacio0, D: PALETA.vacio1, I: PALETA.vacio2,
  E: PALETA.marea0, F: PALETA.marea1, H: PALETA.marea2,
};

// Colores de jugador (x = sombra, X = base, z = luz), en orden de asiento.
const COLOR_JUGADOR = [
  { x: 'r', X: 'R', z: 'e', nombre: 'carmesí', hex: PALETA.carmesi1 },
  { x: 'b', X: 'B', z: 'c', nombre: 'acero', hex: PALETA.acero1 },
  { x: 'o', X: 'O', z: 'y', nombre: 'oro', hex: PALETA.oro1 },
  { x: 'g', X: 'G', z: 'l', nombre: 'bosque', hex: PALETA.bosque1 },
  { x: 'w', X: 'W', z: 'm', nombre: 'bandido', hex: PALETA.madera1 },   // enemigos del mundo 1
];
