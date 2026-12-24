// =====================================================================
//  LOLA — BOTS: suben habilidades entre rondas y pelean solos.
// =====================================================================

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function botMejoras(game, p) {
  // Primero aprenden las dos habilidades, después la ulti, después suben a nivel 2
  const niv = p.build.niv;
  for (let guard = 0; guard < 6 && p.puntos > 0; guard++) {
    let slot;
    const sinAprender = [0, 1].filter(i => niv[i] === 0);
    if (sinAprender.length) slot = pick(sinAprender);
    else if (niv[2] === 0) slot = 2;
    else {
      const libres = [0, 1, 2].filter(i => niv[i] < 2);
      if (!libres.length) break;
      slot = libres.includes(2) ? 2 : pick(libres);
    }
    if (game.subir(p.id, slot)) break;
  }
}

// Seba (14-12): bots un poco más libres. Cada tanto cada bot decide si va al objetivo (y se compromete con él) o anda libre peleando.
function botLibre(game, p) {
  if (!p.botPlanT || game.t >= p.botPlanT || p.botPlanT - game.t > 20) {   // (lo último: partida nueva)
    p.botLibre = Math.random() < 0.3;
    p.botPlanT = game.t + (p.botLibre ? 6 + Math.random() * 5 : 10 + Math.random() * 6);
  }
  return p.botLibre;
}
// Pelea con memoria: entra a pelear bajo «entra» y no suelta al rival hasta que se aleje más de «sale» (no cambia de idea a cada rato)
function botPelea(p, target, entra, sale) {
  if (!target || target.esUnidad || !target.alive) { p.botPeleaId = null; return false; }
  const d = Math.hypot(target.x - p.x, target.y - p.y);
  if (p.botPeleaId === target.id && d < sale) return true;
  if (d < entra) { p.botPeleaId = target.id; return true; }
  if (p.botPeleaId === target.id) p.botPeleaId = null;
  return false;
}
// Buki: los bots toman las manzanas y hojas de su equipo que tengan cerca
function botFrutaBuki(game, p, vida, target) {
  const eq = game.teamOf(p.id);
  let mejor = null, bd = Infinity;
  for (const z of game.zones) {
    if (z.t <= 0 || (z.kind !== 'manzanaBuki' && z.kind !== 'hojaBuki') || game.teamOf(z.owner) !== eq) continue;
    if (z.kind === 'hojaBuki' && (z.owner === p.id || vida > 0.95)) continue;   // las hojas: Buki no las toma, y solo si falta vida
    const d = Math.hypot(z.x - p.x, z.y - p.y);
    if (d < (z.kind === 'manzanaBuki' ? 260 : 200) && d < bd) { bd = d; mejor = z; }
  }
  if (!mejor) return false;
  if (target && !target.esUnidad && Math.hypot(target.x - p.x, target.y - p.y) < 110 && vida > 0.5) return false;   // con un rival encima, primero pelea
  const inp = p.input, alc = p.st.ataque.alcance || (p.st.ataque.rango + 40);
  inp.mx = (mejor.x - p.x) / (bd || 1); inp.my = (mejor.y - p.y) / (bd || 1);
  inp.atk = !!target && Math.hypot(target.x - p.x, target.y - p.y) < alc * 0.85;
  return true;
}
function botThink(game, p, dt) {
  p.botT -= dt;
  if (p.botT > 0) return;
  p.botT = 0.12 + Math.random() * 0.1;
  const inp = p.input;
  const target = game.target(p, 900);
  const distCentro = Math.hypot(p.x, p.y);
  const vida = p.hp / p.st.vidaMax;
  const heroe = p.build.heroe;

  // ---- PvE: salir de los avisos del suelo, revivir aliados, gastar puntos
  if (game.modo === 'pve') {
    if (p.puntos > 0) botMejoras(game, p);
    for (const z of game.zones) {
      const dz = Math.hypot(p.x - z.x, p.y - z.y);
      const dentro = (z.kind === 'circulo' || z.kind === 'circuloBomba') ? dz < z.r + 22 : z.kind === 'cono' ? dz < z.r + 22 && dz > 0 && Math.abs(((Math.atan2(p.y - z.y, p.x - z.x) - z.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < z.w / 2 + 0.3 : false;
      if (dentro && Math.random() < 0.85) {
        const ex = (p.x - z.x) / (dz || 1), ey = (p.y - z.y) / (dz || 1);
        inp.mx = ex || 1; inp.my = ey; inp.atk = true;
        return;
      }
    }
    let caido = null, bc = 600;
    for (const q of game.players.values()) if (q.caido) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bc) { bc = d; caido = q; } }
    if (caido) {
      const cerca = game.target(p, 140);
      if (!cerca || vida > 0.5) {
        if (bc > 25) { inp.mx = (caido.x - p.x) / bc; inp.my = (caido.y - p.y) / bc; } else { inp.mx = inp.my = 0; }
        inp.atk = !!cerca;
        return;
      }
    }
  }

  if (!(game.cm && game.cm.portador === p) && botFrutaBuki(game, p, vida, target)) return;   // Seba (14-12): aprovechar manzanas y hojas de Buki
  if (game.mapa === 'cumbre') { if (botCumbre(game, p, target, vida)) return; }   // Seba (05-12): Cumbre
  else if (game.mapa === 'santuario') { if (botSantuario(game, p, target, vida)) return; }
  else if (esAsedio(game.mapa)) { if (botAsedio(game, p, target, vida)) return; }   // Seba (17-12): Asedio   // Seba (13-12): Santuario
  else if (distCentro > game.arenaR - 40) {
    inp.mx = -p.x / distCentro; inp.my = -p.y / distCentro;
    inp.atk = !!target;
    return;
  }

  // Lire con poca vida busca un árbol para curarse
  if (heroe === 'lire' && vida < 0.4) {
    let mejor = null, bd = Infinity;
    for (const [x, y] of CONFIG.ARBOLES) { const d = Math.hypot(x - p.x, y - p.y); if (d < bd) { bd = d; mejor = [x, y]; } }
    if (mejor && bd > 10) { inp.mx = (mejor[0] - p.x) / bd; inp.my = (mejor[1] - p.y) / bd; inp.atk = false; return; }
    if (mejor) { inp.mx = inp.my = 0; inp.atk = false; return; }
  }

  // 1v1 / 2v2: esquivar el picotazo de The Cucko
  if (game.modo === 'equipos') {
    for (const z of game.zones) {
      if (z.kind !== 'circulo' && z.kind !== 'circuloBomba') continue;
      const dz = Math.hypot(p.x - z.x, p.y - z.y);
      if (dz < z.r + 22 && Math.random() < 0.8) { inp.mx = (p.x - z.x) / (dz || 1) || 1; inp.my = (p.y - z.y) / (dz || 1); inp.atk = !!target; return; }
    }
  }

  // Equipos: tomar los dos círculos neutrales y defender los propios
  if (game.modo === 'equipos' && game.objetivos && game.combatTime >= CONFIG.OBJETIVOS.apertura && !p.fx.mayhem && !(botLibre(game, p) && target && !target.esUnidad)) {
    const eq = game.teamOf(p.id), O = CONFIG.OBJETIVOS;
    const orden = [...game.players.values()].filter(q => game.teamOf(q.id) === eq).indexOf(p);
    // V5.0: hay que tomar los dos; defiende el que el rival esté capturando, si no va a los que falten (repartidos por orden)
    const peligro = game.objetivos.find(o => o.dueno === eq && o.equipo && o.equipo !== eq && o.prog > 1);
    const faltan = game.objetivos.filter(o => o.dueno !== eq);
    let obj = null;
    if (peligro) obj = peligro;
    else if (faltan.length > 1) {   // V5.1: círculos neutrales — solo va al más cercano; en equipo se reparten norte y sur
      const cerca = faltan.slice().sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
      const nEq = [...game.players.values()].filter(q => game.teamOf(q.id) === eq).length;
      obj = nEq === 1 ? cerca[0] : faltan[orden % 2];
    }
    else if (faltan.length === 1) obj = faltan[0];
    // The Cucko: el segundo de cada equipo (o el único, si está sano y no hay rivales cerca)
    const ck = game.cucko;
    const cercano = target && !target.esUnidad ? Math.hypot(target.x - p.x, target.y - p.y) : Infinity;
    if (ck && ck.alive && vida > 0.6 && cercano > 300 && (orden === 1 || !obj)) obj = { x: ck.x, y: ck.y - 60, cucko: ck };
    if (obj) {
      const dz = Math.hypot(p.x - obj.x, p.y - obj.y);
      const alcance = p.st.ataque.alcance || (p.st.ataque.rango + 40);
      if (obj.cucko) {
        const dc = Math.hypot(p.x - obj.cucko.x, p.y - obj.cucko.y);
        if (dc > alcance * 0.7) { inp.mx = (obj.x - p.x) / (dz || 1); inp.my = (obj.y - p.y) / (dz || 1); }
        else { inp.mx = inp.my = 0; }
        inp.atk = dc < alcance * 0.85;
        return;
      }
      // Si un rival está muy encima, pelear; si no, avanzar al círculo disparando
      if (!botPelea(p, target, 140, 230) || dz > O.r * 2.5) {
        if (dz > O.r * 0.5) { inp.mx = (obj.x - p.x) / dz; inp.my = (obj.y - p.y) / dz; }
        else { const s = p.id.length % 2 ? 1 : -1; inp.mx = -Math.sin(game.t * 2) * s * 0.4; inp.my = Math.cos(game.t * 2) * 0.4; }
        inp.atk = !!target && cercano < alcance * 0.85;
        if (inp.atk) usarHabilidadesBot(game, p, target, cercano, vida);
        return;
      }
    }
  }
  if (!target) { inp.mx = inp.my = 0; inp.atk = false; return; }
  const dx = target.x - p.x, dy = target.y - p.y;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d;
  const at = p.st.ataque;
  const ranged = at.tipo !== 'melee' || !!p.fx.abanicosViento;   // proyectil o bomba en parábola (Lei: con los abanicos al viento)
  const alcAt = p.fx.abanicosViento ? HABILIDADES.abanicosViento.alcance : at.alcance;
  if (!p.strafe || Math.random() < 0.05) p.strafe = Math.random() < 0.5 ? 1 : -1;
  if (p.fx.mayhem) {
    // Rodando: pasar por encima del objetivo, con un poco de zigzag
    inp.mx = ux + (-uy * p.strafe) * 0.4; inp.my = uy + (ux * p.strafe) * 0.4; inp.atk = false;
  } else if (ranged) {
    if (d > 360) { inp.mx = ux; inp.my = uy; }
    else if (d < 200) { inp.mx = -ux; inp.my = -uy; }
    else { inp.mx = -uy * p.strafe; inp.my = ux * p.strafe; }
    inp.atk = d < alcAt * 0.85;
  } else {
    inp.mx = ux + (-uy * p.strafe) * 0.3;
    inp.my = uy + (ux * p.strafe) * 0.3;
    inp.atk = d < at.rango + 40;
  }

  usarHabilidadesBot(game, p, target, d, vida, ux, uy);
}

function usarHabilidadesBot(game, p, target, d, vida, ux = 0, uy = 0) {
  const inp = p.input;
  // Kazaro: con la lanza clavada, salta si hay un rival cerca de ella o si va perdiendo vida
  const lanza = game.units.find(u => u.alive && u.kind === 'lanza' && u.owner === p.id && u.estado === 'clavada');
  if (lanza && target && (Math.hypot(target.x - lanza.x, target.y - lanza.y) < 140 || vida < 0.4) && Math.random() < 0.15) {
    const s = habilidadesDe(p.build).indexOf('lanzaErrante');
    if (s >= 0) { inp.sa = inp.sa || []; inp.sa[s] = null; inp.s[s] = (inp.s[s] || 0) + 1; }
  }
  // Tenebris (Seba 28-11, V11.7): con un maldito por el alma, a veces se teletransporta a su espalda si tiene vida para pelear
  if (p.almaTp && game.combatTime <= p.almaTp.hasta && vida > 0.45 && Math.random() < 0.08) {
    const s = habilidadesDe(p.build).indexOf('almaErrante');
    if (s >= 0) { inp.sa = inp.sa || []; inp.sa[s] = null; inp.s[s] = (inp.s[s] || 0) + 1; }
  }
  habilidadesDe(p.build).forEach((h, s) => {
    if (!h || p.build.niv[s] < 1 || (p.cd[s + 1] > 0 && !(h === 'robotBipper' && p.bp && p.bp.mago) && !(h === 'rayoArgus' && p.fx.rayoArgus) && !(h === 'bolaArgus' && p.fx.bolaArgus))) return;
    if (HABILIDADES[h].ulti && p.ulti < 1) return;
    let si = false;
    switch (h) {
      case 'lanzaPiedra': si = d < 200; break;
      case 'trueno': si = d < 440; break;
      case 'sablazo': si = d < 210 && d > 40; break;
      case 'atraparPresa': si = d < 430 && d > 90; break;
      case 'tejer': si = d < 320; break;
      case 'mazazos': si = d < 105; break;
      case 'lanzaErrante': si = d < 400 && d > 50; break;
      case 'decimar': si = d < 120 || (d < 200 && (p.fx.aturdido || p.fx.slow)); break;
      case 'llamaEstepa': si = d < 110; break;
      case 'escudoMusgo': si = !p.fx.sobre && (d < 300 || vida < 0.7); break;
      case 'sobrecrecimiento': si = d < 200; break;
      case 'mordida': si = d < 130; break;
      case 'humo': si = d > 260; break;
      case 'danza': si = d < 70; break;
      case 'manosRayo': si = d < 400; break;
      case 'tormenta': si = d < 360; break;
      case 'terremoto': si = d < 220; break;
      case 'mayhem': si = d < 320 && !p.fx.terremoto; break;
      case 'torreta': si = d < 480; break;
      case 'fuga': si = d < 160 || (vida < 0.5 && d < 300); if (si && d < 160) { inp.mx = -ux; inp.my = -uy; } break;
      case 'tiroBosque': si = d < 560; break;
      case 'ascensionElfica': si = d < 430 && !target.esUnidad; break;
      case 'esqueletos': si = d < 450 && game.units.filter(u => u.alive && u.owner === p.id && u.kind === 'esqueleto').length < numerosHab(h, 1).max; break;
      case 'maldicion': si = d < 210; break;
      case 'golem': si = d < 400; break;
      case 'pulso': si = d < 420; break;
      case 'muro': si = d < 200 && vida < 0.7; break;
      case 'dragon': si = d < 260 && vida > 0.45; break;
      case 'circulo': {
        const aliados = [...game.players.values()].filter(q => q.alive && game.teamOf(q.id) === game.teamOf(p.id) && Math.hypot(q.x - p.x, q.y - p.y) < 120);
        const herido = aliados.some(q => q.hp / q.st.vidaMax < 0.75);
        si = herido;
        break;
      }
      case 'orbeVida': si = d < 450; break;
      case 'bombaPegajosa': si = d < 400; break;
      case 'jetpack': si = d < 150 || (vida < 0.4 && d < 300); break;
      case 'mina': si = d < 260 || (game.objetivos && game.objetivos.some(o => o.dueno === game.teamOf(p.id) && Math.hypot(o.x - p.x, o.y - p.y) < 80)); break;
      case 'granBombazo': si = d > 150 && d < 480; break;
      case 'discoGaia': si = d < 300; break;
      case 'saltoJuicio': si = d < HABILIDADES.saltoJuicio.alcance + 20 && (!target.esUnidad); break;
      case 'mantoLuz': si = d < 140 || vida < 0.5; break;
      case 'secretoTemplario': si = d < 110; break;
      case 'estocada': si = d < 220 && !target.esUnidad; break;
      case 'sedSangre': si = d < 90; break;
      case 'danzaCarmesi': si = d < 90 && !target.esUnidad; break;
      case 'mechaCorta': si = d < 150; break;
      case 'lamparaMina': si = d < 320; break;
      case 'torretaBrasas': si = d < 400 && !target.esUnidad; break;
      case 'castigo': si = d < 430 && !target.esUnidad; break;
      case 'pozoMaldito': si = d < 260 && !target.esUnidad; break;
      case 'chaos': si = d < 560 && !target.esUnidad; break;
      case 'impactoRunico': si = d < 280 && !target.esUnidad; break;
      case 'ondaRunica': si = d < 170; break;
      case 'vacio': si = d < 360 && !target.esUnidad; break;
      case 'encanto': si = d < 300 && !target.esUnidad; break;
      case 'polvoEstrellas': si = d < 140; break;
      case 'armario': si = d < 340 && !target.esUnidad; break;
      case 'tajoKiro': si = d < 200; break;
      case 'pozoArena': si = d < 120; break;
      case 'tormentaArena': si = d < 90 && !target.esUnidad; break;
      case 'cargaGolagore': si = d < 300 && d > 60; break;
      case 'munecoVudu': si = d < 380; break;
      case 'hundidoSmok': si = d < 140; break;
      case 'estocadaRin': { const L = HABILIDADES.estocadaRin.largo; si = d < L || game.espadasRin(p).some(q => Math.hypot(q.x - p.x, q.y - p.y) <= L) || game.jugadoresEnemigos(p.id).some(e => e.alive && e.fx && e.fx.marcaRin && e.fx.marcaRin.src === p.id && Math.hypot(e.x - p.x, e.y - p.y) <= L); break; }   // V9.4: también si hay marca o espada a su alcance
      case 'trapRin': si = d < 240; break;
      case 'danzaRin': si = d < 70 && !target.esUnidad; break;
      case 'voleaZinro': si = d < 400; break;
      case 'blastXerxius': si = d < 380; break;
      case 'enredoXerxius': si = d < 380 && !target.esUnidad; break;
      case 'naturaXerxius': si = d < 700 && !target.esUnidad; break;
      case 'rafagaAnn': si = d < 120; break;
      case 'sacrificioOm': { const herido = [...game.players.values()].some(q => q !== p && q.alive && game.teamOf(q.id) === game.teamOf(p.id) && q.hp < q.st.vidaMax * 0.6 && dist(q, p) < HABILIDADES.sacrificioOm.radio); si = p.fx.sacrificioOm ? (!herido || vida < 0.35) : herido && vida > 0.5; break; }
      case 'totemOm': si = d < 200; break;
      case 'murallaOm': si = d < 240 && !target.esUnidad; break;
      case 'nubeJuice': si = d < 110; break;   // Juice
      case 'frascosJuice': si = d < 320; break;
      case 'dardoJuice': si = d < 460 && !target.esUnidad; break;
      case 'rodadaZeek': si = d < 200 && d > 60; break;   // Zeek
      case 'columnasZeek': si = d < 230; break;
      case 'alientoZeek': si = d < 230 && !target.esUnidad; break;
      case 'truequeNymora': si = d < 380 && !target.esUnidad; break;   // Nymora
      case 'copiaMaya': si = [...game.players.values()].some(q => q.alive && q !== p && game.teamOf(q.id) === game.teamOf(p.id) && q.hp < q.st.vidaMax * 0.8 && dist(q, p) < 400) || p.hp < p.st.vidaMax * 0.6; break;   // Maya
      case 'teteraMaya': si = d < 300 && !target.esUnidad; break;
      case 'puasRonin': si = d < 220; break;   // Ronin
      case 'butlerHenrik': si = d < 350; break;   // Henrik
      case 'vientoBuki': si = d < 90; break;   // Buki
      case 'arbolBuki': si = d < 320; break;
      case 'suenoBuki': si = d < 300 && !target.esUnidad; break;
      case 'esquirlasAnya': si = d < 340; break;   // Anya
      case 'hieloAnya': si = d < 290; break;
      case 'ventiscaAnya': si = d < 300 && !target.esUnidad; break;
      case 'espiritusClare': si = d < 320 && !(p.espiritusClare > 2); break;   // Clare
      case 'rayoClare': si = d < 260; break;
      case 'esferaClare': si = d < 360 && !target.esUnidad; break;
      case 'escudosParts': si = d < 200; break;   // Parts
      case 'ganchoParts': si = d > 110 && d < 320 && !target.esUnidad; break;
      case 'lenguaParts': si = d < 230 && !target.esUnidad && !p.fx.engulleParts; break;
      case 'armaMop': si = (p.armaMop === 'dagas') !== (d < 110 && !target.esUnidad); break;   // Mop: dagas de cerca, katana el resto
      case 'tecnicaMop': si = d < 220; break;
      case 'finalMop': si = d < 110 && !target.esUnidad && p.hp > 120 && p.hp < p.st.vidaMax * 0.5; break;
      case 'dronHenrik': si = d < 240 && !target.esUnidad; break;
      case 'tormentaHenrik': si = d < 140 && !target.esUnidad; break;
      case 'latigoRonin': si = d > 90 && d < 250 && !target.esUnidad; break;
      case 'arenaRonin': si = d < 170 && !target.esUnidad; break;
      case 'jarronesMaya': si = d < 320 && !target.esUnidad; break;
      case 'unionNymora': si = d < 300; break;
      case 'muroNymora': si = d < 260 && !target.esUnidad && p.hp < p.st.vidaMax * 0.6; break;
      case 'rodadaMiller': si = d < 330; break;   // Miller
      case 'granadaMiller': si = d < 200 && !target.esUnidad; break;
      case 'disparosMiller': si = d < 340 && !target.esUnidad; break;
      case 'tragoTon': si = d < 110 || p.hp < p.st.vidaMax * 0.5; break;   // Ton
      case 'barrilTon': si = d < 300; break;
      case 'botellasTon': si = d < 400 && !target.esUnidad; break;
      case 'orbeHamsa': si = d < 300; break;   // Hamsa
      case 'rayoHamsa': si = d < 600 && !target.esUnidad; break;
      case 'impulsoHamsa': si = d < 350; break;
      case 'avanceReuk': si = d < 95; break;   // Reuk
      case 'parryReuk': si = d < 160 && !target.esUnidad; break;
      case 'sentenciaReuk': si = d < 95; break;
      case 'corteReuk': si = d < 230; break;
      case 'martilloIkik': si = d < 150; break;   // Ikik
      case 'tunelIkik': si = d < 90 && p.hp < p.st.vidaMax * 0.5 || d > 250 && d < 450; break;   // escapar o acercarse
      case 'saltoIkik': si = d < 220 && !target.esUnidad; break;
      case 'escudoArkion': si = d < 200 || p.hp < p.st.vidaMax * 0.6; break;   // Arkion
      case 'corrupcionArkion': si = d < 120; break;
      case 'ondaArkion': si = d < 220 && !target.esUnidad; break;
      case 'iaiAzka': si = d < 240 || !!p.fx.recastAzka; break;   // Azka
      case 'clonesAzka': si = d < 320; break;
      case 'petalosAzka': si = d < 180 && !target.esUnidad; break;
      case 'bolsaPippin': si = d < 300; break;   // Pippin
      case 'clonPippin': si = d < 160 && vida < 0.7; break;
      case 'nuggetPippin': si = d < 360 && !target.esUnidad; break;
      case 'giroHazak': si = d < 85; break;   // Hazak
      case 'furiaHazak': si = vida < 0.45 && (p.medHazak || 0) >= HABILIDADES.furiaHazak.medidor; break;
      case 'cimitarrasHazak': si = d < 460 && !target.esUnidad; break;
      case 'estrellasEliza': si = d < 190; break;
      case 'bumeranEliza': si = d < 600 && !target.esUnidad; break;
      case 'nocheEliza': si = d < 300 && vida < 0.7; break;
      case 'saltoArgus': si = d < 110; break;   // Argus: se escapa (o cruza) cuando lo alcanzan
      case 'rayoArgus': si = p.fx.rayoArgus ? d < 110 || (p.argusMana || 0) < 25 : d > 150 && d < HABILIDADES.rayoArgus.alcance * 0.72 && (p.argusMana || 0) >= 45; break;   // Argus: corta el rayo si se le acercan
      case 'bolaArgus': si = p.fx.bolaArgus ? ((p.fx.bolaArgus.golpes || 0) > 0 && p.fx.bolaArgus.toca.size === 0) || p.fx.bolaArgus.rec > 500 || (p.argusMana || 0) < 15 : (p.argusMana || 0) >= 40 && d < 380 && !target.esUnidad; break;   // Argus: sale cuando ya cruzó al rival
      case 'energiaKaio': si = d < 160; break;
      case 'golpesKaio': si = d < 90; break;
      case 'koKaio': si = d < 120 && !target.esUnidad; break;
      case 'misilesBipper': si = !(p.bp && p.bp.mago) && d < 700; break;
      case 'antenaBipper': si = !(p.bp && p.bp.mago) && d < 120; break;
      case 'robotBipper': si = (p.bp && p.bp.mago) ? p.bp.n >= HABILIDADES.robotBipper.golpesVolver : d < 170 && !target.esUnidad && vida < 0.6; break;
      case 'paraguasAnn': si = d < 400 && !target.esUnidad; break;
      case 'tormentaAnn': si = d < 420 && d > 120 && !target.esUnidad; break;
      case 'halconZinro': si = d < 450 && !target.esUnidad; break;
      case 'trampasZinro': si = d < 220 && !target.esUnidad; break;
      case 'esferaSmok': si = d < 300; break;
      case 'ocasoSmok': si = d < 260 && !target.esUnidad; break;
      case 'bladeDance': si = d < 110 || (p.athPaso === 2 && d < 150); break;
      case 'calacaBambaa': si = d < 600 && !target.esUnidad; break;
      case 'ancestroOlvidado': si = d < 280 && !target.esUnidad; break;
      case 'hachazoGolagore': si = d < 230 && d > 30; break;
      case 'fortalezaGolagore': si = d < 110 && !target.esUnidad; break;
      case 'olaOra': si = d < 320; break;
      case 'burbujaOra': si = d < 360; break;
      case 'geiserOra': si = d < 150 && !target.esUnidad; break;
      case 'cargaLegios': si = d < 420 && d > 120; break;
      case 'escudoJuramento': si = d < 120; break;
      case 'porElRey': si = d < 220 && !target.esUnidad; break;
      case 'manoInfierno': si = d < 270 && d > 60; break;
      case 'pozoSangre': si = d < 300 && !target.esUnidad; break;
      case 'festinSangre': si = d < 120 && !target.esUnidad; break;
      case 'giroMartillo': si = d < 100; break;
      case 'muroAldor': si = d < 150 && d > 30 && !target.esUnidad; break;   // el muro queda detrás del enemigo
      case 'ecosMartillo': si = d < 300 && !target.esUnidad; break;
      case 'abanicosCruzados': si = d < 315 && d > 40; break;
      case 'abanicosViento': si = d < 320 && (d > 110 || target.esUnidad === undefined && target.st && target.st.ataque.tipo !== 'melee'); break;
      case 'ojoVendaval': si = d < 170 && !target.esUnidad; break;
      case 'punosFenix': si = d < 140; break;
      case 'patadaFenix': si = d < 250 && !target.esUnidad; break;
      case 'espirituFenix': si = d < 160; break;
      case 'embate': si = p.fx.nephilim ? d < 360 : d < 85; break;
      case 'totemGaia': si = d < 90 || vida < 0.6; break;
      case 'nephilim': si = !p.fx.nephilim && d < 220; break;
      case 'almaErrante': si = d < 500 && !target.esUnidad; break;
      case 'siega': si = d < 95; break;
      case 'pozoMaldad': si = d < 290 && !target.esUnidad; break;
      case 'pasoCeleste': si = (vida < 0.45 && d < 220) || (d > 200 && d < 330 && vida > 0.6); if (si && vida >= 0.45) { inp.sa = inp.sa || []; inp.sa[s] = Math.atan2(target.y - p.y, target.x - p.x); inp.sd = inp.sd || []; inp.sd[s] = Math.max(60, d - 40); inp.s[s] = (inp.s[s] || 0) + 1; si = false; } break;
      case 'lluviaEstrellas': si = d < 420; break;
      case 'fisura': si = d < 300; break;
      case 'grillete': si = d < 360 && d > 90 && !p.fx.encadenando; break;
      case 'erupcion': si = d < 200; break;
      case 'bendicion': si = [...game.players.values()].some(q => q.alive && game.teamOf(q.id) === game.teamOf(p.id) && q.hp / q.st.vidaMax < 0.5 && Math.hypot(q.x - p.x, q.y - p.y) < HABILIDADES.bendicion.radio); break;
    }
    if (si && Math.random() < 0.7) { inp.sa = inp.sa || []; inp.sa[s] = null; inp.s[s] = (inp.s[s] || 0) + 1; }
  });}
