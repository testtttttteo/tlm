const tieneT4 = (h) => !MODELOS_BASE.includes(h) && !!TANDA1_ROWS['t4_' + h];
for (const [k, [x0, y0]] of Object.entries(T4_CARA)) {
  if (!tieneT4(k)) continue;
  const n = 'cuerpoT4_' + k;
  CAPAS[n] = L(Object.fromEntries(TANDA1_ROWS['t4_' + k].q0.map((r, i) => [i - y0, (r + '.'.repeat(20)).slice(x0, x0 + 20)]).filter(([i]) => i >= 0 && i < 22)));
  APARIENCIA[k] = { piel: OCULTO, back: [[], []], cuerpo: [[n], [n]], cabeza: [[], []] };
}
// El cuerpo de este cuadro: vieja() es el modelo anterior, que se usa si el héroe está en MODELOS_BASE
Renderer.prototype.cuerpoT4 = function (p, h, vieja, fr, lx, ly, izq, sw, canal) {
  if (!tieneT4(h)) { this.g.drawImage(vieja(), lx, ly); return; }
  const pose = canal ? 'x' : this.poseT3(p, h, sw), parp = pose === 'q' && !fr && TANDA1_ROWS['t4_' + h].p0 && (this.time + (p.x || 0) * 0.013) % 3.9 < 0.13;
  this.g.drawImage(t1('t4_' + h, parp ? 'p0' : pose + (fr || 0))[izq ? 'izq' : 'der'], lx - T4_PX, ly - T4_PY);
};
const menuT4 = (h, vieja) => tieneT4(h) ? t1('t4_' + h, 'q0') : vieja();
