// =====================================================================
//  TREELINE — AJUSTES (Seba 22-12): volumen de la música y de los
//  efectos por separado, sensibilidad al apuntar, lado de los botones y
//  su tamaño. Se guardan en el teléfono.
// =====================================================================
(() => {
  const BASE = { ...AJUSTES, teclas: { ...AJUSTES.teclas } }, NUM = { musica: [0, 100], efectos: [0, 100], sens: [50, 200], botones: [70, 140] };
  try {
    const g = JSON.parse(localStorage.getItem('treeline-ajustes') || 'null');
    if (g) { for (const k in NUM) if (Number.isFinite(g[k])) AJUSTES[k] = Math.max(NUM[k][0], Math.min(NUM[k][1], g[k])); if (g.lado === 'izq') AJUSTES.lado = 'izq'; if (g.estado === 0) AJUSTES.estado = 0; if (g.lanzar === 1) AJUSTES.lanzar = 1; if (g.teclas) { const T = AJUSTES.teclas; for (const a in T) if (typeof g.teclas[a] === 'string' && g.teclas[a]) T[a] = g.teclas[a]; } }
    else { if (!musica.on) AJUSTES.musica = 0; if (!sonido.on) AJUSTES.efectos = 0; }   // venía con el botón antiguo apagado
  } catch (e) { /* sin storage */ }
  const curva = (v) => Math.pow(v / 70, 1.6);   // 70 = como sonaba antes; el oído no es lineal
  const aplica = () => {
    if ((AJUSTES.musica > 0) !== musica.on) musica.setOn(AJUSTES.musica > 0);
    musica.setNivel(curva(AJUSTES.musica));
    sonido.vol = 0.55 * curva(AJUSTES.efectos); sonido.setOn(AJUSTES.efectos > 0);
    document.body.classList.toggle('zurdo', AJUSTES.lado === 'izq');
    $('hud-vida').classList.toggle('no', !AJUSTES.estado);
    for (let i = 0; i < 4; i++) $('b-h' + i).querySelector('.key').textContent = nombreTecla(AJUSTES.teclas['h' + i]);
    document.documentElement.style.setProperty('--tam-bot', AJUSTES.botones / 100);
  };
  const pinta = () => {
    for (const k in NUM) { const i = $('aj-' + k); i.value = AJUSTES[k]; i.style.setProperty('--v', (AJUSTES[k] - NUM[k][0]) / (NUM[k][1] - NUM[k][0]) * 100 + '%'); $('aj-v-' + k).textContent = AJUSTES[k] + '%'; }
    document.querySelectorAll('.aj-lado .sel-op').forEach(b => { b.classList.toggle('on', b.dataset.l === AJUSTES.lado); b.setAttribute('aria-pressed', b.dataset.l === AJUSTES.lado); });
    document.querySelectorAll('.aj-estado .sel-op').forEach(b => { b.classList.toggle('on', +b.dataset.v === AJUSTES.estado); b.setAttribute('aria-pressed', +b.dataset.v === AJUSTES.estado); });
    document.querySelectorAll('.aj-lanzar .sel-op').forEach(b => { b.classList.toggle('on', +b.dataset.v === AJUSTES.lanzar); b.setAttribute('aria-pressed', +b.dataset.v === AJUSTES.lanzar); });
    document.querySelectorAll('#aj-teclas button').forEach(b => { const a = b.dataset.a; b.classList.toggle('on', a === espera); b.querySelector('b').textContent = a === espera ? '...' : nombreTecla(AJUSTES.teclas[a]); });
    $('aj-prev').classList.toggle('zurdo', AJUSTES.lado === 'izq');
  };
  // Teclas (PC): se toca la acción y luego la tecla; si ya la usaba otra acción, se intercambian
  let espera = null;
  const NOMBRES = { arriba: 'Arriba', abajo: 'Abajo', izq: 'Izquierda', der: 'Derecha', atacar: 'Atacar', cancelar: 'Cancelar', h0: 'Habilidad 1', h1: 'Habilidad 2', h2: 'Ulti', h3: 'Habilidad 4' };
  $('aj-teclas').innerHTML = Object.keys(NOMBRES).map(a => `<button data-a="${a}"><span>${NOMBRES[a]}</span><b></b></button>`).join('');
  document.querySelectorAll('#aj-teclas button').forEach(b => { b.onclick = () => { espera = espera === b.dataset.a ? null : b.dataset.a; pinta(); }; });
  window.addEventListener('keydown', (e) => {
    if (!espera || $('scr-ajustes').classList.contains('hidden')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const k = e.key.toLowerCase(), T = AJUSTES.teclas;
    if (['shift', 'control', 'alt', 'altgraph', 'meta', 'capslock', 'dead'].includes(k)) return;
    if (k !== 'escape') { for (const a in T) if (T[a] === k) T[a] = T[espera]; T[espera] = k; }
    espera = null; guarda();
  }, true);
  const guarda = () => { try { localStorage.setItem('treeline-ajustes', JSON.stringify(AJUSTES)); } catch (e) { /* sin storage */ } aplica(); pinta(); };
  for (const k in NUM) {
    $('aj-' + k).addEventListener('input', (e) => { AJUSTES[k] = +e.target.value; guarda(); });
    if (k === 'efectos') $('aj-' + k).addEventListener('change', () => sonido.play('golpe', {}));
  }
  document.querySelectorAll('.aj-lado .sel-op').forEach(b => { b.onclick = () => { AJUSTES.lado = b.dataset.l; guarda(); }; });
  document.querySelectorAll('.aj-estado .sel-op').forEach(b => { b.onclick = () => { AJUSTES.estado = +b.dataset.v; guarda(); }; });
  document.querySelectorAll('.aj-lanzar .sel-op').forEach(b => { b.onclick = () => { AJUSTES.lanzar = +b.dataset.v; guarda(); }; });
  $('aj-reset').onclick = () => { Object.assign(AJUSTES, BASE); AJUSTES.teclas = { ...BASE.teclas }; espera = null; guarda(); };
  const abre = (v) => { $('scr-ajustes').classList.toggle('hidden', !v); espera = null; if (v) pinta(); };
  $('b-ajustes').onclick = $('b-ajustes-p').onclick = $('b-ajustes-j').onclick = () => abre(true);
  $('aj-ok').onclick = () => abre(false);
  $('scr-ajustes').addEventListener('click', (e) => { if (e.target === $('scr-ajustes')) abre(false); });
  $('b-ajustes-j').addEventListener('pointerdown', (e) => e.stopPropagation());
  window.addEventListener('keydown', (e) => { if ((e.key === 'm' || e.key === 'M') && !teclaPropia('m') && e.target.tagName !== 'INPUT') { AJUSTES.efectos = sonido.on ? AJUSTES.efectos || BASE.efectos : 0; guarda(); } });
  const cog = aURL(spriteSimple(['....qq....', '.q.qqqq.q.', '.qqqqqqqq.', '..qqppqq..', 'qqqp..pqqq', 'qqqp..pqqq', '..qqppqq..', '.qqqqqqqq.', '.q.qqqq.q.', '....qq....']), 2);
  document.querySelectorAll('img.cog').forEach(i => { i.src = cog; });
  // Botones de abajo del inicio (Seba 22-12): tabla de madera con veta, dibujada una vez, y un ícono por botón
  const tabla = document.createElement('canvas'); tabla.width = 48; tabla.height = 20;
  { const g = tabla.getContext('2d'), C = [PALETA.madera1, PALETA.madera2, PALETA.madera0];
    for (let y = 0; y < 20; y++) for (let x = 0; x < 48; x++) {
      const v = Math.sin((y + Math.sin(x / 48 * Math.PI * 2 + y * 0.35) * 1.6) * 1.25), n = hash(x, y, 77), corte = y % 10 === 9;
      g.fillStyle = corte ? PALETA.tinta : y % 10 === 0 ? PALETA.madera2 : v > 0.72 ? C[2] : v < -0.55 && n > 0.25 ? C[1] : n > 0.965 ? C[2] : C[0]; g.fillRect(x, y, 1, 1);
    }
    for (const [x, y] of [[13, 4], [35, 14]]) { g.fillStyle = PALETA.madera0; g.fillRect(x - 2, y - 1, 5, 3); g.fillStyle = PALETA.madera2; g.fillRect(x - 1, y, 3, 1); }   // nudos
  }
  document.documentElement.style.setProperty('--tabla', `url(${tabla.toDataURL()})`);
  const MI = {
    heroes: ['...33333..', '..3444443.', '..3444443.', '..3kkkkk3.', '..34k4k43.', '..3344433.', '...33433..', '..RR333RR.', '.RRRRRRRRR', '.RRReeeRRR'],
    codigo: ['..yyy.....', '.yy.yy....', '.y...y....', '.yy.yy....', '..yyy.....', '...y......', '...y......', '...yyy....', '...y......', '...yy.....'],
    parche: ['.qqqqqqqq.', 'pqqqqqqqqp', '.qkkkkkqq.', '.qqqqqqqq.', '.qkkkkkkq.', '.qqqqqqqq.', '.qkkkkqqq.', '.qqqqqRRq.', 'pqqqqqRRqp', '.pppppppp.'],
  };
  document.querySelectorAll('img.mi').forEach(i => { i.src = aURL(spriteSimple(MI[i.dataset.i]), 2); });
  aplica();
})();
