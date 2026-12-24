// =====================================================================
//  TREELINE — INDICADOR DE LA PASIVA (Seba 22-12: «la pasiva de Maidas
//  no tiene indicador»). Todos los héroes muestran la suya en el mismo
//  lugar: ícono con borde dorado cuando está lista o activa, cuenta
//  (2/3) si se junta, y segundos si está en recarga.
//  Viaja en un solo número: cuenta (10 bits) · tope (7) · segundos (6) · activa (1)
// =====================================================================
{
  const f = (n = 0, de = 0, cd = 0, on = false) => Math.min(1023, Math.max(0, Math.floor(n))) + Math.min(127, de) * 1024 + Math.min(63, Math.max(0, Math.ceil(cd))) * 131072 + (on ? 8388608 : 0);
  Game.prototype.snapPasiva = function (p) {
    const k = HEROES[p.build?.heroe]?.pasiva, fx = p.fx || {}, T = this.combatTime, P = PASIVAS[k], falta = (t) => Math.max(0, (t || 0) - T);
    if (!P || !p.alive) return 0;
    switch (k) {
      case 'sangreReal': return f(p.maidasN, P.cada, 0, (p.maidasN || 0) === P.cada - 1);
      case 'brasasBiteroi': return f(p.bombasBiteroi, P.cada, 0, (p.bombasBiteroi || 0) === P.cada - 1);
      case 'ecosSmok': return f(p.smokN, P.cada, 0, (p.smokN || 0) === P.cada - 1);
      case 'flotar': return f(p.flotarN, 3, fx.flotar ? 0 : falta(p.flotarCd), !!fx.flotar);
      case 'estrelladaEliza': return p.elizaLista ? f(3, 3, 0, true) : f(p.elizaN, 3);
      case 'gotasOra': return f(p.gotasOra, 3, 0, (p.gotasOra || 0) === 2);
      case 'cartuchoDoble': return f((p.tirosEscopeta || 0) % 4, 4, 0, (p.tirosEscopeta || 0) % 4 === 3);
      case 'templeEnano': return f(p.golpesAldor, P.cada, 0, !!fx.templeAldor);
      case 'sedArcana': { const m = this.medidorSed(p); return f(m[0] < 0 ? 0 : m[0], 100, m[0] < 0 ? m[1] : 0); }
      case 'partesParts': return f(0, 0, falta(p.partsCd), falta(p.partsCd) <= 0);
      case 'ratasIkik': return f(0, 0, falta(p.ratasIkikCd), falta(p.ratasIkikCd) <= 0);
      case 'reservaMaya': return f(p.cargasMaya, P.cargas, falta(p.salvaMayaHasta), (p.cargasMaya || 0) >= P.cargas);
      case 'grimorioClare': return f(p.espiritusClare, HABILIDADES.espiritusClare.n, p.grimorioCdClare || 0, !(p.grimorioCdClare > 0));
      case 'yetiAnya': return f(p.golpesAnya, P.golpes, p.yetiCdAnya || 0, this.units.some(u => u.alive && u.kind === 'yetiAnya' && u.owner === p.id));
      case 'juicioDorado': return f(0, 0, falta(p.juicioCd), falta(p.juicioCd) <= 0);
      case 'pasoEnFalso': return f(0, 0, falta(p.pasoCd), falta(p.pasoCd) <= 0);
      case 'recargaMiller': return f(0, 0, falta(p.recargaMillerT), falta(p.recargaMillerT) <= 0);
      case 'resacaTon': return f(0, 0, falta(p.resacaCd), falta(p.resacaCd) <= 0);
      case 'impulsoReuk': return f(0, 0, 0, !!fx.impulsoReuk);
      case 'ritmoKaio': return f(0, 0, 0, this.kaioPas(p) > 0);
      case 'dosVidasBipper': return p.bp && p.bp.mago ? f(p.bp.n, HABILIDADES.robotBipper.golpesVolver, 0, p.bp.n >= HABILIDADES.robotBipper.golpesVolver) : f(0, 0, 0, true);
      case 'portalesHenrik': { const n = p.portalesH ? p.portalesH.quedan : 2; return f(n, 2, 0, n > 0); }
      case 'monedasPippin': return f(p.monedasPippin, 0, 0, (p.monedasPippin || 0) > 0);
      case 'ecoArgus': return f(this.manaArgus(p), 0, 0, this.manaArgus(p) >= 10);
      case 'desenvaineAzka': return f(0, 0, 0, T - (p.ultAtaqueAzka ?? -99) >= P.espera);
      case 'furiaRonin': return f(0, 0, 0, p.hp < p.st.vidaMax * P.umbral);
      case 'guardianOm': return f(0, 0, 0, this.desventajaOm(p));
      case 'duelo': return f(0, 0, 0, this.enDuelo(p));
      case 'corazaMagma': return f(0, 0, 0, !!p.magmaQuema);
      case 'resonancia': { const n = p.resonancia && T - p.resonancia.t <= 4 ? p.resonancia.n : 0; return f(n, 5, 0, n > 0); }
      case 'mantoSombras': return f(0, 0, 0, !!(this.bitsPasiva(p) & 524288) || [...this.players.values()].some(q => q.alive && this.teamOf(q.id) !== this.teamOf(p.id) && q.hp <= q.st.vidaMax * 0.25));
      case 'dueloBosque': return f(0, 0, 0, !!(this.bitsPasiva(p) & 262144));
      case 'regenBestial': return f(0, 0, 0, !!(this.bitsPasiva(p) & 1048576));
      case 'savia': return f(0, 0, 0, !!(this.bitsPasiva(p) & 2097152));
      case 'pasoSigiloso': return f(0, 0, 0, !!(this.bitsPasiva(p) & 4194304));
      case 'furiaBosque': return f(0, 0, 0, !!(this.bitsPasiva(p) & 8388608));
      case 'ultimoAliento': return f(0, 0, 0, !!(this.bitsPasiva(p) & 16777216));
      case 'pactoSangre': return f(0, 0, 0, !!fx.pacto);
      case 'nubeVoladora': return 0;   // se dibuja abajo con su propio porcentaje
      default: return f(0, 0, 0, true);   // siempre activa
    }
  };
}
// ---------------------------------------------------------------- reglas de Seba (22-12)
Object.assign(Game.prototype, {
  // Desarmado (Parts), hecho ratas (Ikik) o tragado: no captura, no disputa ni recoge la bandera
  fueraDeJuego(p) { const x = p.fx; return !!(x && (x.divParts || x.ratasIkik || x.engullidoParts)); },
  // Biteroi: cada 4.ª bomba del básico deja fuego
  cuentaBombaBiteroi(p) {
    const P = PASIVAS.brasasBiteroi;
    if (HEROES[p.build?.heroe]?.pasiva !== 'brasasBiteroi') return false;
    p.bombasBiteroi = (p.bombasBiteroi || 0) + 1;
    if (p.bombasBiteroi < P.cada) return false;
    p.bombasBiteroi = 0; return true;
  },
  brasasBiteroi(p, x, y, r) {   // 20 de daño repartido en 4 golpes de 5 mientras dura; dos fuegos a la vez no se suman
    const P = PASIVAS.brasasBiteroi, cada = P.dur / P.golpes, reloj = p.relojBrasas || (p.relojBrasas = new Map());
    this.zones.push({ id: this.nextId++, kind: 'brasasBiteroi', x, y, r, t: P.dur, total: P.dur, owner: p.id,
      tick: (z) => {
        for (const e of this.enemigos(p.id)) {
          if (!e.alive || e.kind === 'muro' || distA(e, z) > z.r + (e.esUnidad ? 8 : CONFIG.RADIO_JUGADOR * 0.6)) continue;
          if (this.combatTime - (reloj.get(e.id) ?? -9) < cada - 0.02) continue;
          reloj.set(e.id, this.combatTime); this.damage(e, P.dano / P.golpes, p, { tipo: 'mag', desde: z, tick: true });
        }
      } });
  },
  // Estados con ícono que antes no se veían al costado
  snapEstados(p) {
    const x = p.fx || {}; let b = 0;
    ESTADOS_NUEVOS.forEach((e, i) => { if (e.si(x)) b += 2 ** i; });
    return b;
  },
});
const ESTADOS_NUEVOS = [
  { si: (x) => x.confusoKiro, nombre: 'Confundido', glifo: 'estConfundido' },
  { si: (x) => x.dormidoBuki, nombre: 'Dormido', glifo: 'estDormido' },
  { si: (x) => x.oroPippin, nombre: 'Convertido en oro', glifo: 'monedasPippin' },
  { si: (x) => x.congeladoAnya, nombre: 'Congelado', glifo: 'hieloAnya' },
  { si: (x) => x.voleaZ, nombre: 'Atado', glifo: 'voleaZinro' },
  { si: (x) => x.enredado, nombre: 'Inmovilizado', glifo: 'enredoXerxius' },
  { si: (x) => x.trampaZ, nombre: 'A tierra: sin saltos ni cargas', glifo: 'trampasZinro' },
  { si: (x) => x.engullidoParts, nombre: 'Tragado por Parts', glifo: 'lenguaParts' },
  { si: (x) => x.provocadoArkion, nombre: 'Provocado por Arkion', glifo: 'ondaArkion' },
  { si: (x) => x.cableHenrik, nombre: 'Conectado al dron', glifo: 'grillete' },
  { si: (x) => x.venenoJuice || x.toxinaJuice, nombre: 'Intoxicado', glifo: 'toxinaJuice' },
  { si: (x) => x.petroleoZeek, nombre: 'Con petróleo', glifo: 'petroleoZeek' },
  { si: (x) => x.gotaZeal, nombre: 'Gota de sangre', glifo: 'pozoSangre' },
  { si: (x) => x.ocaso, nombre: 'En el ocaso', glifo: 'ocasoSmok' },
  { si: (x) => x.marcaPippin, nombre: 'Marcado por Pippin', glifo: 'bolsaPippin' },
  { si: (x) => x.vulneraReuk || x.vulnAntena || x.marcaMiller, nombre: 'Vulnerable', glifo: 'grito' },
];
Object.assign(GLIFOS, {
  estConfundido: ['..yyyy...', '.y....y..', 'y..yy..y.', 'y.y..y.y.', 'y.y.yy.y.', 'y..y...y.', '.y....y..', '..yyyy...', '.........'],
  estDormido:    ['ccccc....', '...c.....', '..c......', '.c...qqq.', 'ccccc..q.', '......q..', '.....qqq.', '.........', '.........'],
});
{
  // Quien remata la central (o la última rata) se lleva la kill
  const mataU = Game.prototype.killUnit;
  Game.prototype.killUnit = function (u, killer, matado) {
    if (u && u.alive && killer && (u.kind === 'nucleoParts' || u.kind === 'parteParts' || u.kind === 'rataIkik')) {
      const own = this.players.get(u.owner), k = killer.esUnidad ? killer.owner : killer.id, v = own && own.fx && (own.fx.divParts || own.fx.ratasIkik);
      if (v && k && this.teamOf(k) !== this.teamOf(own.id)) v.src = k;
    }
    return mataU.call(this, u, killer, matado);
  };
  // Al morir se pierde lo juntado para la pasiva (las recargas siguen corriendo)
  const mata = Game.prototype.kill, CUENTAS = ['maidasN', 'smokN', 'flotarN', 'elizaN', 'gotasOra', 'tirosEscopeta', 'golpesAldor', 'medidor', 'sedZeal', 'cargasMaya', 'espiritusClare', 'golpesAnya', 'medHazak', 'bombasBiteroi', 'monedasPippin'];
  Game.prototype.kill = function (p, src) {
    const r = mata.call(this, p, src);
    if (p && !p.esUnidad && !p.alive) { for (const k of CUENTAS) if (p[k]) p[k] = 0; p.elizaLista = false; p.resonancia = null; p.pactoN = null; }
    return r;
  };
}
// Casilla de la pasiva para el marcador lateral
function casillaPasiva(heroe, v) {
  const P = PASIVAS[HEROES[heroe]?.pasiva];
  if (!P) return '';
  const n = v % 1024, de = Math.floor(v / 1024) % 128, cd = Math.floor(v / 131072) % 64, on = v >= 8388608;
  return `<div class="est pas${cd > 0 ? ' cd' : on ? ' on' : ''}" title="${P.nombre}"><img alt="" src="${imgIcono(P.glifo, 'estBueno', 2)}"><span>${P.nombre}</span>${cd > 0 ? `<b class="seg">${cd}</b>` : de ? `<b>${de > 20 ? n : n + '/' + de}</b>` : n ? `<b>${n}</b>` : ''}</div>`;
}
// Vida y estados arriba a la derecha (Seba 22-12): qué te está pasando, en palabras; primero lo que te deja sin control
const tieneEstado = (me, e) => e.f4 ? ((me[36] || 0) & e.f4) : e.f3 ? ((me[23] || 0) & e.f3) : e.f2 ? (me[18] & e.f2) : (me[6] & e.bit);
const ESTADO_PRIMERO = ['Tragado por Parts', 'Convertido en oro', 'Congelado', 'Dormido', 'Aturdido', 'Confundido', 'Encantado', 'Provocado por Arkion', 'Inmovilizado', 'Atado', 'Silenciado'];
const ESTADO_ES_ATURDIDO = ['Tragado por Parts', 'Convertido en oro', 'Congelado', 'Dormido'];
function vidaArriba(me) {
  $('hv-hp').style.width = Math.max(0, Math.min(100, me[3] / me[4] * 100)) + '%';
  const t = `${Math.ceil(Math.max(0, me[3]))} / ${me[4]}` + (me[15] > 0 ? ` +${me[15]}` : ''); if ($('hv-t').textContent !== t) $('hv-t').textContent = t;
  const b = me[me.length - 2] || 0, orden = (n) => { const i = ESTADO_PRIMERO.indexOf(n); return i < 0 ? 99 : i; };
  let n = [...ESTADOS_NUEVOS.filter((e, i) => Math.floor(b / 2 ** i) % 2), ...ESTADOS.filter((e) => !e.bueno && tieneEstado(me, e))].map((e) => e.nombre.split(':')[0]);
  if (n.some((x) => ESTADO_ES_ATURDIDO.includes(x))) n = n.filter((x) => x !== 'Aturdido');
  n = [...new Set(n)].sort((a, c) => orden(a) - orden(c)).slice(0, 4);
  const h = n.map((x) => `<b${orden(x) < 99 ? ' class="ctl"' : ''}>${x}</b>`).join('');
  if (S.ultHv !== h) { $('hv-e').innerHTML = h; S.ultHv = h; }
}
function estadosNuevosHtml(b) {
  return b ? ESTADOS_NUEVOS.filter((e, i) => Math.floor(b / 2 ** i) % 2).map(e => `<div class="est malo" title="${e.nombre}"><img alt="${e.nombre}" src="${imgIcono(e.glifo, 'estMalo', 2)}"><span>${e.nombre}</span></div>`).join('') : '';
}
